import type {
  BreakerId,
  BreakerState,
  GameScreen,
  GridTelemetry,
  LogObstacle,
  MagnetLevel,
  TurbineState,
} from '../types';

export const STEP_UP_RATIOS = [1, 5, 10, 20, 30] as const;
export const STEP_DOWN_DENOMS = [5, 10, 20, 30, 40] as const;
export const MAGNET_TESLA: Record<MagnetLevel, number> = {
  0: 0.0,
  1: 1.0,
  2: 1.55,
};

const LINE_RESISTANCE_OHM = 12.0;
const SHIFT_DURATION_SEC = 120;

export interface SimCallbacks {
  onBreakerTrip?: (breaker: BreakerState) => void;
  onLogJam?: (turbineId: 0 | 1) => void;
  onBlackoutWarning?: () => void;
  onShiftEnd?: (victory: boolean) => void;
}

export class GridSimulation {
  public screen: GameScreen = 'title';
  public paused = false;

  public turbines: [TurbineState, TurbineState];
  public logs: LogObstacle[] = [];
  public breakers: Record<BreakerId, BreakerState>;

  public stepUpIndex = 1; // 5x default
  public stepDownIndex = 0; // 1/5 default

  public telemetry: GridTelemetry;
  public statusBanner = '';
  public statusBannerTimer = 0;

  private nextLogId = 1;
  private logSpawnTimer = 5.5;
  private surgeEventTimer = 28;
  private efficiencyAccum = 0;
  private efficiencySamples = 0;
  private callbacks: SimCallbacks;

  constructor(callbacks: SimCallbacks = {}) {
    this.callbacks = callbacks;
    this.turbines = this.createInitialTurbines();
    this.breakers = this.createInitialBreakers();
    this.telemetry = this.createInitialTelemetry();
    this.recomputeElectrical(0);
  }

  private createInitialTurbines(): [TurbineState, TurbineState] {
    return [
      {
        id: 0,
        label: 'TURBINE A',
        rpm: 300,
        targetRpm: 300,
        angle: 0,
        magnetLevel: 1,
        magneticFieldT: 1.0,
        fluxRateWbS: 12.0,
        inducedKv: 12.0,
        powerMw: 58,
        jammedByLogId: null,
      },
      {
        id: 1,
        label: 'TURBINE B',
        rpm: 300,
        targetRpm: 300,
        angle: 0.8,
        magnetLevel: 1,
        magneticFieldT: 1.0,
        fluxRateWbS: 12.0,
        inducedKv: 12.0,
        powerMw: 58,
        jammedByLogId: null,
      },
    ];
  }

  private createInitialBreakers(): Record<BreakerId, BreakerState> {
    return {
      gen: { id: 'gen', label: 'GEN', tripped: false, reason: '', warningProgress: 0 },
      line: { id: 'line', label: 'LINE', tripped: false, reason: '', warningProgress: 0 },
      town: { id: 'town', label: 'TOWN', tripped: false, reason: '', warningProgress: 0 },
    };
  }

  private createInitialTelemetry(): GridTelemetry {
    return {
      shiftDuration: SHIFT_DURATION_SEC,
      shiftElapsed: 0,
      shiftRemaining: SHIFT_DURATION_SEC,
      clockText: '18:00',
      demandMw: 48,
      generatedMw: 116,
      lineLossMw: 44.8,
      deliveredMw: 71.2,
      efficiencyPct: 61,
      genVoltageKv: 12.0,
      lineVoltageKv: 60.0,
      lineCurrentA: 1933,
      townVoltageKv: 12.0,
      townVoltageStatus: 'ok',
      stepUpRatio: STEP_UP_RATIOS[1],
      stepDownDenom: STEP_DOWN_DENOMS[0],
      stability: 100,
      isDeficit: false,
      heatRatio: 0.65,
      score: 0,
      logsCleared: 0,
      breakersReset: 0,
      avgEfficiencyPct: 0,
      peakDeliveredMw: 0,
    };
  }

  public resetForNewShift(startPlaying: boolean): void {
    this.screen = startPlaying ? 'playing' : 'title';
    this.paused = false;
    this.turbines = this.createInitialTurbines();
    this.breakers = this.createInitialBreakers();
    this.logs = [];
    this.stepUpIndex = 1; // 5x
    this.stepDownIndex = 0; // 1/5
    this.nextLogId = 1;
    this.logSpawnTimer = 5.5;
    this.surgeEventTimer = 30;
    this.efficiencyAccum = 0;
    this.efficiencySamples = 0;
    this.statusBanner = startPlaying
      ? 'EVENING SHIFT STARTED — STEP UP VOLTAGE TO CUT I²R LINE LOSS'
      : '';
    this.statusBannerTimer = startPlaying ? 5.0 : 0;
    this.telemetry = this.createInitialTelemetry();
    this.recomputeElectrical(0);
  }

  public sampleDemandCurve(elapsedSec: number): number {
    const t = Math.max(0, Math.min(SHIFT_DURATION_SEC, elapsedSec));
    const norm = t / SHIFT_DURATION_SEC;
    // Evening peak curve: 18:00 (48 MW) -> 20:15 peak (132 MW) -> 22:00 (78 MW)
    if (norm < 0.18) {
      const k = norm / 0.18;
      return 48 + k * 20; // 48 -> 68
    }
    if (norm < 0.5) {
      const k = (norm - 0.18) / 0.32;
      return 68 + k * 44; // 68 -> 112
    }
    if (norm < 0.72) {
      const k = (norm - 0.5) / 0.22;
      return 112 + Math.sin(k * Math.PI * 0.65) * 22; // peaks at ~134 MW
    }
    const k = (norm - 0.72) / 0.28;
    return 131 - k * 53; // 131 -> 78 MW wind-down
  }

  public cycleMagnet(turbineId: 0 | 1): MagnetLevel {
    const t = this.turbines[turbineId];
    const next = ((t.magnetLevel + 1) % 3) as MagnetLevel;
    t.magnetLevel = next;
    t.magneticFieldT = MAGNET_TESLA[next];
    this.recomputeElectrical(0);
    return next;
  }

  public adjustStepUp(delta: -1 | 1): boolean {
    const next = Math.max(0, Math.min(STEP_UP_RATIOS.length - 1, this.stepUpIndex + delta));
    if (next === this.stepUpIndex) return false;
    this.stepUpIndex = next;
    this.recomputeElectrical(0);
    return true;
  }

  public adjustStepDown(delta: -1 | 1): boolean {
    const next = Math.max(0, Math.min(STEP_DOWN_DENOMS.length - 1, this.stepDownIndex + delta));
    if (next === this.stepDownIndex) return false;
    this.stepDownIndex = next;
    this.recomputeElectrical(0);
    return true;
  }

  public clearLog(logId: number): boolean {
    const idx = this.logs.findIndex((l) => l.id === logId && !l.cleared);
    if (idx === -1) return false;
    const log = this.logs[idx];
    log.cleared = true;
    const turbine = this.turbines[log.lane];
    if (turbine.jammedByLogId === log.id) {
      turbine.jammedByLogId = null;
      turbine.targetRpm = 300;
    }
    this.logs.splice(idx, 1);
    this.telemetry.logsCleared += 1;
    this.telemetry.score += log.jammed ? 35 : 50;
    return true;
  }

  public resetBreaker(id: BreakerId): boolean {
    const b = this.breakers[id];
    if (!b.tripped) return false;
    b.tripped = false;
    b.reason = '';
    b.warningProgress = 0;
    this.telemetry.breakersReset += 1;
    this.telemetry.score += 25;
    this.recomputeElectrical(0);
    return true;
  }

  public quickAction(): { kind: 'breaker' | 'log' | 'none'; id?: string | number } {
    for (const id of ['gen', 'line', 'town'] as BreakerId[]) {
      if (this.breakers[id].tripped) {
        this.resetBreaker(id);
        return { kind: 'breaker', id };
      }
    }
    // Clear jammed log first, else rightmost floating log
    const jammed = this.logs.find((l) => l.jammed);
    if (jammed) {
      this.clearLog(jammed.id);
      return { kind: 'log', id: jammed.id };
    }
    if (this.logs.length > 0) {
      const nearest = this.logs.reduce((a, b) => (a.x > b.x ? a : b));
      this.clearLog(nearest.id);
      return { kind: 'log', id: nearest.id };
    }
    return { kind: 'none' };
  }

  public setBanner(msg: string, duration = 3.2): void {
    this.statusBanner = msg;
    this.statusBannerTimer = duration;
  }

  public step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);

    // Even on title screen, spin turbines gently for a living scenic backdrop
    if (this.screen !== 'playing') {
      for (const t of this.turbines) {
        t.angle = (t.angle + (t.rpm / 60) * Math.PI * 2 * clampedDt * 0.45) % (Math.PI * 2);
      }
      return;
    }

    if (this.statusBannerTimer > 0) {
      this.statusBannerTimer = Math.max(0, this.statusBannerTimer - clampedDt);
      if (this.statusBannerTimer === 0) {
        this.statusBanner = '';
      }
    }

    // 1. Advance shift clock & demand curve
    this.telemetry.shiftElapsed = Math.min(
      SHIFT_DURATION_SEC,
      this.telemetry.shiftElapsed + clampedDt
    );
    this.telemetry.shiftRemaining = Math.max(
      0,
      SHIFT_DURATION_SEC - this.telemetry.shiftElapsed
    );
    const totalMinutes = Math.floor((this.telemetry.shiftElapsed / SHIFT_DURATION_SEC) * 240); // 18:00 -> 22:00
    const hh = 18 + Math.floor(totalMinutes / 60);
    const mm = totalMinutes % 60;
    this.telemetry.clockText = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    this.telemetry.demandMw = this.sampleDemandCurve(this.telemetry.shiftElapsed);

    // 2. Spawn & drift floating logs in reservoir
    this.logSpawnTimer -= clampedDt;
    if (this.logSpawnTimer <= 0 && this.logs.length < 4) {
      const lane = (Math.random() < 0.5 ? 0 : 1) as 0 | 1;
      this.logs.push({
        id: this.nextLogId++,
        lane,
        x: 0.04,
        yOffset: (Math.random() - 0.5) * 14,
        bobPhase: Math.random() * Math.PI * 2,
        jammed: false,
        cleared: false,
      });
      // Spawn slightly faster during peak evening
      const progress = this.telemetry.shiftElapsed / SHIFT_DURATION_SEC;
      this.logSpawnTimer = Math.max(5.5, 10.5 - progress * 3.8) + Math.random() * 2.5;
    }

    for (const log of this.logs) {
      log.bobPhase += clampedDt * 2.8;
      if (!log.jammed) {
        log.x += clampedDt * 0.115;
        if (log.x >= 0.96) {
          log.x = 0.96;
          const turbine = this.turbines[log.lane];
          if (turbine.jammedByLogId === null) {
            log.jammed = true;
            turbine.jammedByLogId = log.id;
            turbine.targetRpm = 0;
            this.setBanner(`INTAKE ${log.lane === 0 ? 'A' : 'B'} JAMMED! CLICK LOG TO CLEAR`, 3.5);
            this.callbacks.onLogJam?.(log.lane);
          } else {
            // Queue just behind the jammed log
            log.x = 0.82;
          }
        }
      }
    }

    // 3. Update turbine RPM & rotor angle
    for (const t of this.turbines) {
      t.targetRpm = t.jammedByLogId !== null ? 0 : 300;
      const accelRate = t.jammedByLogId !== null ? 150 : 195;
      if (t.rpm < t.targetRpm) {
        t.rpm = Math.min(t.targetRpm, t.rpm + accelRate * clampedDt);
      } else if (t.rpm > t.targetRpm) {
        t.rpm = Math.max(t.targetRpm, t.rpm - accelRate * clampedDt);
      }
      t.angle = (t.angle + (t.rpm / 60) * Math.PI * 2 * clampedDt * 0.55) % (Math.PI * 2);
    }

    // 4. Recompute Faraday's Law, Transformer ratios, I²R losses, and breaker trips
    this.recomputeElectrical(clampedDt);

    // Occasional valley storm surge event during peak hours (if no breakers tripped)
    this.surgeEventTimer -= clampedDt;
    if (
      this.surgeEventTimer <= 0 &&
      this.telemetry.shiftElapsed > 25 &&
      this.telemetry.shiftElapsed < 105
    ) {
      this.surgeEventTimer = 34 + Math.random() * 14;
      if (!this.breakers.gen.tripped && !this.breakers.line.tripped) {
        // Trip GEN breaker if both magnets are maxed, else warn/trip line
        const targetId: BreakerId =
          this.turbines[0].magnetLevel === 2 && this.turbines[1].magnetLevel === 2 ? 'gen' : 'line';
        this.tripBreaker(targetId, 'GRID SURGE');
      }
    }

    // 5. Update Grid Stability & Score
    const deficit = this.telemetry.demandMw - this.telemetry.deliveredMw;
    this.telemetry.isDeficit = deficit > 1.5;

    if (this.telemetry.isDeficit) {
      // Drains faster when deficit is huge, forgiving on tiny deficits
      const drainRate = 4.5 + Math.min(13.5, (deficit / Math.max(40, this.telemetry.demandMw)) * 15.0);
      this.telemetry.stability = Math.max(0, this.telemetry.stability - drainRate * clampedDt);
      if (this.telemetry.stability < 38) {
        this.callbacks.onBlackoutWarning?.();
      }
    } else if (this.telemetry.townVoltageStatus === 'ok') {
      this.telemetry.stability = Math.min(100, this.telemetry.stability + 4.8 * clampedDt);
    }

    // Track score & efficiency
    if (this.telemetry.deliveredMw > 0) {
      const efficiencyBonus = this.telemetry.efficiencyPct / 100;
      this.telemetry.score += this.telemetry.deliveredMw * efficiencyBonus * clampedDt * 0.45;
      this.efficiencyAccum += this.telemetry.efficiencyPct * clampedDt;
      this.efficiencySamples += clampedDt;
      this.telemetry.avgEfficiencyPct = Math.round(
        this.efficiencyAccum / Math.max(0.01, this.efficiencySamples)
      );
      if (this.telemetry.deliveredMw > this.telemetry.peakDeliveredMw) {
        this.telemetry.peakDeliveredMw = Math.round(this.telemetry.deliveredMw);
      }
    }

    // 6. Check Win / Loss conditions
    if (this.telemetry.stability <= 0) {
      this.screen = 'gameover';
      this.setBanner('TOTAL GRID BLACKOUT!', 6);
      this.callbacks.onShiftEnd?.(false);
    } else if (this.telemetry.shiftRemaining <= 0) {
      this.screen = 'victory';
      this.telemetry.score += Math.round(this.telemetry.stability * 5);
      this.setBanner('SHIFT COMPLETE — VALLEY ELECTRIFIED!', 6);
      this.callbacks.onShiftEnd?.(true);
    }
  }

  private tripBreaker(id: BreakerId, reason: string): void {
    const b = this.breakers[id];
    if (b.tripped) return;
    b.tripped = true;
    b.reason = reason;
    b.warningProgress = 0;
    this.setBanner(`${b.label} BREAKER TRIPPED (${reason}) — CLICK TO RESET!`, 4.0);
    this.callbacks.onBreakerTrip?.(b);
  }

  private recomputeElectrical(dt: number): void {
    // Faraday's Law: ε = -N ΔΦ/Δt
    let totalGenMw = 0;
    let activeVoltageSum = 0;
    let activeUnits = 0;

    for (const t of this.turbines) {
      t.magneticFieldT = MAGNET_TESLA[t.magnetLevel];
      const rpmNorm = t.rpm / 300;
      t.fluxRateWbS = Number((t.magneticFieldT * rpmNorm * 12.0).toFixed(1));
      t.inducedKv = Number((t.fluxRateWbS * 1.0).toFixed(1)); // N = 1000 turns -> kV
      t.powerMw = Number((t.magneticFieldT * rpmNorm * 58.0).toFixed(1));
      totalGenMw += t.powerMw;
      if (t.inducedKv > 0.2) {
        activeVoltageSum += t.inducedKv;
        activeUnits += 1;
      }
    }

    const genVoltageKv = activeUnits > 0 ? activeVoltageSum / activeUnits : 0;
    const stepUpRatio = STEP_UP_RATIOS[this.stepUpIndex];
    const stepDownDenom = STEP_DOWN_DENOMS[this.stepDownIndex];

    const lineVoltageKv = genVoltageKv * stepUpRatio;
    const townVoltageKv = lineVoltageKv / stepDownDenom;

    let townVoltageStatus: 'ok' | 'low' | 'high' = 'ok';
    if (genVoltageKv > 0.5) {
      if (townVoltageKv > 16.8) townVoltageStatus = 'high';
      else if (townVoltageKv < 7.2) townVoltageStatus = 'low';
    }

    // I²R Line Loss physics
    let lineCurrentA = 0;
    let lineLossMw = 0;
    if (totalGenMw > 0.1 && lineVoltageKv > 0.5) {
      lineCurrentA = (totalGenMw * 1000) / lineVoltageKv;
      lineLossMw = Math.min(
        totalGenMw * 0.92,
        (lineCurrentA * lineCurrentA * LINE_RESISTANCE_OHM) / 1_000_000
      );
    }

    const anyBreakerTripped =
      this.breakers.gen.tripped || this.breakers.line.tripped || this.breakers.town.tripped;

    const deliveredMw = anyBreakerTripped ? 0 : Math.max(0, totalGenMw - lineLossMw);
    const efficiencyPct =
      totalGenMw > 0.5 && !anyBreakerTripped
        ? Math.max(0, Math.min(100, Math.round((deliveredMw / totalGenMw) * 100)))
        : 0;

    // Breaker overload / over-voltage checks during active play
    if (dt > 0 && this.screen === 'playing') {
      // 1. LINE breaker: trips on insulation over-voltage (> 430 kV) or extreme I²R heat (> 46 MW)
      if (!this.breakers.line.tripped) {
        if (lineVoltageKv > 430) {
          this.breakers.line.warningProgress += dt / 2.2;
          if (this.breakers.line.warningProgress >= 1) {
            this.tripBreaker('line', 'OVER-VOLTAGE');
          }
        } else if (lineLossMw > 46 && !this.breakers.gen.tripped) {
          this.breakers.line.warningProgress += dt / 4.8;
          if (this.breakers.line.warningProgress >= 1) {
            this.tripBreaker('line', 'I²R THERMAL');
          }
        } else {
          this.breakers.line.warningProgress = Math.max(
            0,
            this.breakers.line.warningProgress - dt * 0.7
          );
        }
      }

      // 2. TOWN breaker: trips on over-voltage (> 17.5 kV) or severe under-voltage (< 5.2 kV)
      if (!this.breakers.town.tripped && !this.breakers.gen.tripped && !this.breakers.line.tripped) {
        if (genVoltageKv > 1 && townVoltageKv > 17.5) {
          this.breakers.town.warningProgress += dt / 2.4;
          if (this.breakers.town.warningProgress >= 1) {
            this.tripBreaker('town', 'HIGH VOLTS');
          }
        } else if (genVoltageKv > 1 && townVoltageKv < 5.2 && totalGenMw > 30) {
          this.breakers.town.warningProgress += dt / 4.5;
          if (this.breakers.town.warningProgress >= 1) {
            this.tripBreaker('town', 'LOW VOLTS');
          }
        } else {
          this.breakers.town.warningProgress = Math.max(
            0,
            this.breakers.town.warningProgress - dt * 0.75
          );
        }
      }

      // 3. GEN breaker: cools down when not tripped
      if (!this.breakers.gen.tripped) {
        this.breakers.gen.warningProgress = Math.max(
          0,
          this.breakers.gen.warningProgress - dt * 0.5
        );
      }
    }

    this.telemetry.generatedMw = totalGenMw;
    this.telemetry.lineLossMw = anyBreakerTripped ? 0 : lineLossMw;
    this.telemetry.deliveredMw = deliveredMw;
    this.telemetry.efficiencyPct = efficiencyPct;
    this.telemetry.genVoltageKv = genVoltageKv;
    this.telemetry.lineVoltageKv = lineVoltageKv;
    this.telemetry.lineCurrentA = anyBreakerTripped ? 0 : lineCurrentA;
    this.telemetry.townVoltageKv = anyBreakerTripped ? 0 : townVoltageKv;
    this.telemetry.townVoltageStatus = townVoltageStatus;
    this.telemetry.stepUpRatio = stepUpRatio;
    this.telemetry.stepDownDenom = stepDownDenom;
    this.telemetry.heatRatio = anyBreakerTripped
      ? 0
      : Math.max(0, Math.min(1, lineLossMw / 42.0));
  }
}
