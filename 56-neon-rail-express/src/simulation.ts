import {
  ActiveCommuter,
  ActiveFreight,
  EtaProjection,
  FloatingPopup,
  GameScreen,
  ShiftDef,
  SparkBurst,
  StationDef,
  TrackBoostWave,
  TrackSegmentDef,
  Vec2,
  WorkZoneDef,
} from './types';
import { formatClock, SHIFTS } from './shifts';

/** Simulated minutes per real second at 1x speed */
export const SIM_MIN_PER_REAL_SEC = 3.0;

/** Minimum safe separation along the same track segment (km) */
const SAFE_HEADWAY_KM = 9.0;

/** Maximum collisions before shift failure */
export const MAX_INCIDENTS = 3;

export interface SimCallbacks {
  onAlert(message: string, tone: 'info' | 'good' | 'warn' | 'danger'): void;
  onDispatch(): void;
  onStationBell(): void;
  onBoost(): void;
  onWarning(): void;
  onPenalty(): void;
  onCollision(): void;
  onShiftEnd(won: boolean, goldEarned: boolean): void;
}

export interface RoutePoint {
  pos: Vec2;
  angle: number;
  segmentId: string;
  segmentRatio: number;
}

export class RailSimulation {
  public screen: GameScreen = 'title';
  public shiftIndex = 0;
  public shift: ShiftDef = SHIFTS[0];
  public clockMin = SHIFTS[0].startTimeMin;
  public score = 1000;
  public speedMultiplier = 1;
  public paused = false;
  public incidents = 0;
  public delays = 0;
  public missedFerries = 0;
  public workZoneViolations = 0;
  public boostCount = 0;
  public selectedTrainId: string | null = null;

  public commuters: ActiveCommuter[] = [];
  public freights: ActiveFreight[] = [];
  public boostWaves: TrackBoostWave[] = [];
  public popups: FloatingPopup[] = [];
  public sparks: SparkBurst[] = [];

  private stationMap = new Map<string, StationDef>();
  private segmentMap = new Map<string, TrackSegmentDef>();
  private segmentPolylines = new Map<string, { pts: Vec2[]; cumLens: number[]; totalLen: number }>();
  private callbacks: SimCallbacks;
  private collisionCooldowns = new Map<string, number>();
  private backupPointAccumulator = 0;
  private demoTime = 0;

  constructor(callbacks: SimCallbacks) {
    this.callbacks = callbacks;
    this.loadShift(0, 'title');
  }

  public isGoldEligible(): boolean {
    return (
      this.incidents === 0 &&
      this.delays === 0 &&
      this.missedFerries === 0 &&
      this.workZoneViolations === 0
    );
  }

  public loadShift(index: number, nextScreen: GameScreen = 'playing'): void {
    const clamped = Math.max(0, Math.min(SHIFTS.length - 1, index));
    this.shiftIndex = clamped;
    this.shift = SHIFTS[clamped];
    this.screen = nextScreen;
    this.clockMin = this.shift.startTimeMin;
    this.score = 1000;
    this.incidents = 0;
    this.delays = 0;
    this.missedFerries = 0;
    this.workZoneViolations = 0;
    this.boostCount = 0;
    this.paused = false;
    this.boostWaves = [];
    this.popups = [];
    this.sparks = [];
    this.collisionCooldowns.clear();
    this.backupPointAccumulator = 0;

    this.stationMap.clear();
    for (const s of this.shift.stations) {
      this.stationMap.set(s.id, s);
    }

    this.segmentMap.clear();
    this.segmentPolylines.clear();
    for (const seg of this.shift.segments) {
      this.segmentMap.set(seg.id, seg);
      const from = this.stationMap.get(seg.from)!;
      const to = this.stationMap.get(seg.to)!;
      const pts: Vec2[] = [
        { x: from.x, y: from.y },
        ...(seg.waypoints ?? []),
        { x: to.x, y: to.y },
      ];
      const cumLens: number[] = [0];
      let totalLen = 0;
      for (let i = 1; i < pts.length; i++) {
        const dx = pts[i].x - pts[i - 1].x;
        const dy = pts[i].y - pts[i - 1].y;
        totalLen += Math.hypot(dx, dy);
        cumLens.push(totalLen);
      }
      this.segmentPolylines.set(seg.id, { pts, cumLens, totalLen: Math.max(0.0001, totalLen) });
    }

    this.commuters = this.shift.commuters.map((spec) => {
      const totalDist = this.getRouteDistanceKm(spec.routeSegmentIds);
      const scheduledDepMin = this.shift.startTimeMin + spec.initialDelayMin;
      const c: ActiveCommuter = {
        spec,
        totalDistanceKm: totalDist,
        distKm: 0,
        speedKmh: spec.initialSpeedKmh,
        actualSpeedKmh: 0,
        delayMin: spec.initialDelayMin,
        scheduledDepMin,
        actualDepMin: null,
        status: 'holding',
        outcome: 'pending',
        arrivalMin: null,
        isBehindSchedule: false,
        isOverspeedingZone: false,
        incidentPauseMin: 0,
        backupSec: 0,
        zoneViolations: 0,
        trail: [],
      };
      this.updateBehindFlag(c);
      return c;
    });

    this.freights = this.shift.freights.map((spec) => ({
      spec,
      totalDistanceKm: this.getRouteDistanceKm(spec.routeSegmentIds),
      distKm: spec.initialDistKm,
      active: spec.startOffsetMin <= 0,
      finished: false,
    }));

    this.selectedTrainId = this.commuters[0]?.spec.id ?? null;
  }

  public getStation(id: string): StationDef | undefined {
    return this.stationMap.get(id);
  }

  public getSegment(id: string): TrackSegmentDef | undefined {
    return this.segmentMap.get(id);
  }

  public getSegmentPolyline(id: string): Vec2[] {
    return this.segmentPolylines.get(id)?.pts ?? [];
  }

  public getRouteDistanceKm(segmentIds: string[]): number {
    let sum = 0;
    for (const id of segmentIds) {
      sum += this.segmentMap.get(id)?.distanceKm ?? 0;
    }
    return sum;
  }

  public getSelectedTrain(): ActiveCommuter | null {
    if (!this.selectedTrainId) return this.commuters[0] ?? null;
    return this.commuters.find((c) => c.spec.id === this.selectedTrainId) ?? this.commuters[0] ?? null;
  }

  public selectTrain(id: string): void {
    if (this.commuters.some((c) => c.spec.id === id)) {
      this.selectedTrainId = id;
    }
  }

  public setTrainSpeed(id: string, speedKmh: number): void {
    const train = this.commuters.find((c) => c.spec.id === id);
    if (!train || train.status === 'arrived') return;
    train.speedKmh = Math.max(60, Math.min(240, Math.round(speedKmh / 10) * 10));
    this.updateBehindFlag(train);
  }

  public setTrainDelay(id: string, delayMin: number): void {
    const train = this.commuters.find((c) => c.spec.id === id);
    if (!train || train.status !== 'holding') return;
    const clamped = Math.max(0, Math.min(45, Math.round(delayMin / 5) * 5));
    train.delayMin = clamped;
    train.scheduledDepMin = Math.max(this.clockMin, this.shift.startTimeMin + clamped);
    this.updateBehindFlag(train);
  }

  public dispatchTrainNow(id: string): boolean {
    const train = this.commuters.find((c) => c.spec.id === id);
    if (!train || train.status !== 'holding') return false;
    train.status = 'en_route';
    train.actualDepMin = this.clockMin;
    train.scheduledDepMin = this.clockMin;
    train.actualSpeedKmh = train.speedKmh;
    this.callbacks.onDispatch();
    this.callbacks.onAlert(
      `${train.spec.id} dispatched at ${train.speedKmh} km/h!`,
      'info'
    );
    return true;
  }

  /**
   * Sample normalized position, tangent angle, and active segment along a route at `distKm`.
   */
  public sampleRoute(routeSegmentIds: string[], distKm: number): RoutePoint {
    let remaining = Math.max(0, distKm);
    for (let i = 0; i < routeSegmentIds.length; i++) {
      const segId = routeSegmentIds[i];
      const seg = this.segmentMap.get(segId);
      if (!seg) continue;
      if (remaining <= seg.distanceKm || i === routeSegmentIds.length - 1) {
        const ratio = Math.max(0, Math.min(1, remaining / Math.max(1, seg.distanceKm)));
        const { pos, angle } = this.sampleSegment(segId, ratio);
        return { pos, angle, segmentId: segId, segmentRatio: ratio };
      }
      remaining -= seg.distanceKm;
    }
    return { pos: { x: 0.5, y: 0.5 }, angle: 0, segmentId: '', segmentRatio: 0 };
  }

  public sampleSegment(segmentId: string, ratio: number): { pos: Vec2; angle: number } {
    const poly = this.segmentPolylines.get(segmentId);
    if (!poly || poly.pts.length < 2) {
      return { pos: { x: 0.5, y: 0.5 }, angle: 0 };
    }
    const targetLen = Math.max(0, Math.min(1, ratio)) * poly.totalLen;
    for (let i = 1; i < poly.pts.length; i++) {
      if (targetLen <= poly.cumLens[i] || i === poly.pts.length - 1) {
        const segStart = poly.cumLens[i - 1];
        const segLen = Math.max(0.0001, poly.cumLens[i] - segStart);
        const t = Math.max(0, Math.min(1, (targetLen - segStart) / segLen));
        const a = poly.pts[i - 1];
        const b = poly.pts[i];
        return {
          pos: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
          angle: Math.atan2(b.y - a.y, b.x - a.x),
        };
      }
    }
    const last = poly.pts[poly.pts.length - 1];
    return { pos: { ...last }, angle: 0 };
  }

  /**
   * Computes live d = v * t projection for a commuter train, including any maintenance work zones ahead.
   */
  public computeEtaProjection(train: ActiveCommuter): EtaProjection {
    const remainingDistKm = Math.max(0, train.totalDistanceKm - train.distKm);
    const v = Math.max(10, train.speedKmh);

    // Check if any work zone lies ahead along the train's route
    let workZoneAhead: WorkZoneDef | null = null;
    let zoneDistAheadKm = 0;
    let cursorKm = 0;

    for (const segId of train.spec.routeSegmentIds) {
      const seg = this.segmentMap.get(segId);
      if (!seg) continue;
      const segStart = cursorKm;
      const segEnd = cursorKm + seg.distanceKm;

      for (const wz of this.shift.workZones) {
        if (wz.segmentId === segId) {
          const wzStart = segStart + wz.startRatio * seg.distanceKm;
          const wzEnd = segStart + wz.endRatio * seg.distanceKm;
          if (wzEnd > train.distKm) {
            const overlapStart = Math.max(train.distKm, wzStart);
            zoneDistAheadKm += Math.max(0, wzEnd - overlapStart);
            if (!workZoneAhead || wz.speedLimitKmh < workZoneAhead.speedLimitKmh) {
              workZoneAhead = wz;
            }
          }
        }
      }
      cursorKm = segEnd;
    }

    const baseTimeHr = remainingDistKm / v;
    const travelTimeMin = baseTimeHr * 60;
    const depBaseMin =
      train.status === 'holding'
        ? Math.max(this.clockMin, train.scheduledDepMin)
        : this.clockMin;
    const etaMin = depBaseMin + travelTimeMin + train.incidentPauseMin;

    const remDisplay = Math.round(remainingDistKm);
    const hrsStr = baseTimeHr.toFixed(2);
    const minStr = Math.round(travelTimeMin);

    let formulaText = `${remDisplay} km ÷ ${v} km/h = ${hrsStr} h (${minStr}m)`;
    let status: EtaProjection['status'] = 'ok';
    let note = '';

    if (workZoneAhead && v > workZoneAhead.speedLimitKmh) {
      status = 'zone_warn';
      const normalDist = Math.max(0, remainingDistKm - zoneDistAheadKm);
      const safeMin = Math.round((normalDist / v + zoneDistAheadKm / workZoneAhead.speedLimitKmh) * 60);
      note = `Work Zone ahead (${Math.round(zoneDistAheadKm)} km): MAX ${workZoneAhead.speedLimitKmh} km/h (safe t ≈ ${safeMin}m)`;
    } else if (etaMin > train.spec.windowEndMin + 0.5) {
      status = 'late';
      const lateBy = Math.ceil(etaMin - train.spec.windowEndMin);
      note = train.spec.ferryDepMin
        ? `Behind by ${lateBy}m — misses ${formatClock(train.spec.ferryDepMin)} ferry! Increase v.`
        : `Behind schedule by ${lateBy}m! Increase cruising speed v.`;
    } else if (etaMin < train.spec.windowStartMin - 0.5) {
      status = 'early';
      const earlyBy = Math.ceil(train.spec.windowStartMin - etaMin);
      note = `Arrives ${earlyBy}m early — platform backup risk! Lower v or add delay.`;
    } else {
      status = 'ok';
      if (workZoneAhead) {
        note = `Safe for Work Zone (≤ ${workZoneAhead.speedLimitKmh} km/h). Target locked!`;
      } else {
        note = 'On target for flawless arrival & Neon Track Boost!';
      }
    }

    return {
      remainingDistKm,
      travelTimeMin,
      etaMin,
      hasWorkZoneAhead: Boolean(workZoneAhead),
      workZoneLimitKmh: workZoneAhead?.speedLimitKmh ?? null,
      formulaText,
      status,
      note,
    };
  }

  private updateBehindFlag(train: ActiveCommuter): void {
    if (train.status === 'arrived') {
      train.isBehindSchedule = false;
      return;
    }
    const proj = this.computeEtaProjection(train);
    train.isBehindSchedule = proj.etaMin > train.spec.windowEndMin + 0.5;
  }

  public getDemoTime(): number {
    return this.demoTime;
  }

  public step(realDtSec: number): void {
    const dt = Math.max(0, Math.min(0.1, realDtSec));
    this.demoTime += dt;

    // Update visual effects even during summary/title
    this.updateVisualEffects(dt);

    if (this.screen !== 'playing' || this.paused) {
      return;
    }

    const simDtMin = dt * SIM_MIN_PER_REAL_SEC * this.speedMultiplier;
    this.clockMin += simDtMin;

    // Decay collision cooldowns
    for (const [k, v] of this.collisionCooldowns.entries()) {
      if (v - dt <= 0) this.collisionCooldowns.delete(k);
      else this.collisionCooldowns.set(k, v - dt);
    }

    // 1. Update Freight Trains
    for (const f of this.freights) {
      if (f.finished) continue;
      const elapsedFromShiftStart = this.clockMin - this.shift.startTimeMin;
      if (!f.active && elapsedFromShiftStart >= f.spec.startOffsetMin) {
        f.active = true;
      }
      if (f.active) {
        f.distKm += (f.spec.speedKmh / 60) * simDtMin;
        if (f.distKm >= f.totalDistanceKm) {
          f.distKm = f.totalDistanceKm;
          f.finished = true;
        }
      }
    }

    // 2. Update Commuter Trains
    let backupActive = false;
    for (const c of this.commuters) {
      if (c.status === 'arrived') continue;

      if (c.status === 'holding') {
        // Auto-dispatch if delay timer expires (when player set a delay > 0)
        if (c.delayMin > 0 && this.clockMin >= c.scheduledDepMin) {
          c.status = 'en_route';
          c.actualDepMin = this.clockMin;
          c.actualSpeedKmh = c.speedKmh;
          this.callbacks.onDispatch();
          this.callbacks.onAlert(`${c.spec.id} auto-dispatched on schedule!`, 'info');
        } else if (this.clockMin > c.spec.backupGraceMin) {
          // Network backup at origin!
          backupActive = true;
          c.backupSec += dt;
        }
        this.updateBehindFlag(c);
        continue;
      }

      if (c.status === 'stopped_incident') {
        c.actualSpeedKmh = 0;
        c.incidentPauseMin -= simDtMin;
        if (c.incidentPauseMin <= 0) {
          c.incidentPauseMin = 0;
          c.status = 'en_route';
          c.actualSpeedKmh = c.speedKmh;
        }
        this.updateBehindFlag(c);
        continue;
      }

      if (c.status === 'holding_platform') {
        c.actualSpeedKmh = 0;
        backupActive = true;
        c.backupSec += dt;
        if (this.clockMin >= c.spec.windowStartMin) {
          this.completeArrival(c, 'early_backup');
        }
        continue;
      }

      // en_route movement
      c.actualSpeedKmh = c.speedKmh;
      const deltaKm = (c.actualSpeedKmh / 60) * simDtMin;
      c.distKm += deltaKm;

      // Record trail point
      const pt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);
      c.trail.push(pt.pos);
      if (c.trail.length > 26) c.trail.shift();

      // Check Maintenance Work Zones
      c.isOverspeedingZone = false;
      for (const wz of this.shift.workZones) {
        if (
          wz.segmentId === pt.segmentId &&
          pt.segmentRatio >= wz.startRatio &&
          pt.segmentRatio <= wz.endRatio
        ) {
          if (c.speedKmh > wz.speedLimitKmh) {
            c.isOverspeedingZone = true;
            const cdKey = `wz_${c.spec.id}_${wz.id}`;
            if (!this.collisionCooldowns.has(cdKey)) {
              this.collisionCooldowns.set(cdKey, 5.0);
              this.workZoneViolations++;
              c.zoneViolations++;
              c.status = 'stopped_incident';
              c.incidentPauseMin = 6; // emergency brake penalty
              this.score = Math.max(0, this.score - 120);
              this.sparks.push({ x: pt.pos.x, y: pt.pos.y, color: '#ffae00', life: 0.7, maxLife: 0.7 });
              this.popups.push({
                x: pt.pos.x,
                y: pt.pos.y - 0.03,
                text: `WORK ZONE OVERSPEED -120`,
                color: '#ffae00',
                life: 2.0,
                maxLife: 2.0,
              });
              this.callbacks.onPenalty();
              this.callbacks.onAlert(
                `${c.spec.id} exceeded ${wz.speedLimitKmh} km/h Work Zone limit! Emergency braking!`,
                'warn'
              );
            }
          }
        }
      }

      // Check Arrival
      if (c.distKm >= c.totalDistanceKm) {
        c.distKm = c.totalDistanceKm;
        if (this.clockMin < c.spec.windowStartMin - 1) {
          // Arrived too early — platform occupied backup!
          c.status = 'holding_platform';
          this.delays++;
          this.callbacks.onWarning();
          this.callbacks.onAlert(
            `${c.spec.id} arrived early — platform occupied! Network backup active.`,
            'warn'
          );
        } else if (this.clockMin <= c.spec.windowEndMin + 0.5) {
          this.completeArrival(c, 'on_time');
        } else if (c.spec.ferryDepMin && this.clockMin > c.spec.ferryDepMin + 0.5) {
          this.completeArrival(c, 'missed_ferry');
        } else {
          this.completeArrival(c, 'late');
        }
      }

      const wasBehind = c.isBehindSchedule;
      this.updateBehindFlag(c);
      if (!wasBehind && c.isBehindSchedule && c.status === 'en_route') {
        this.callbacks.onWarning();
      }
    }

    // 3. Network Backup overtime point deduction
    if (backupActive) {
      this.backupPointAccumulator += dt * 12; // -12 pts/sec while backed up
      if (this.backupPointAccumulator >= 1) {
        const deduct = Math.floor(this.backupPointAccumulator);
        this.backupPointAccumulator -= deduct;
        this.score = Math.max(0, this.score - deduct);
      }
    }

    // 4. Freight Rear-End & Junction Collision Checks
    this.checkCollisions();

    // 5. Check Shift End Conditions
    if (this.incidents >= MAX_INCIDENTS) {
      this.screen = 'gameover';
      this.callbacks.onShiftEnd(false, false);
      return;
    }

    const allArrived = this.commuters.every((c) => c.status === 'arrived');
    const timedOut = this.clockMin >= this.shift.startTimeMin + this.shift.maxDurationMin;
    if (allArrived || timedOut) {
      if (timedOut) {
        for (const c of this.commuters) {
          if (c.status !== 'arrived') {
            c.status = 'arrived';
            c.arrivalMin = this.clockMin;
            c.outcome = c.spec.ferryDepMin ? 'missed_ferry' : 'late';
            this.delays++;
            if (c.spec.ferryDepMin) this.missedFerries++;
          }
        }
      }
      const gold = this.isGoldEligible();
      if (gold) {
        this.score += 500;
      }
      this.screen = 'summary';
      this.callbacks.onShiftEnd(true, gold);
    }
  }

  private completeArrival(c: ActiveCommuter, outcome: ActiveCommuter['outcome']): void {
    c.status = 'arrived';
    c.outcome = outcome;
    c.arrivalMin = this.clockMin;
    c.isBehindSchedule = false;
    c.actualSpeedKmh = 0;

    const pt = this.sampleRoute(c.spec.routeSegmentIds, c.totalDistanceKm);

    if (outcome === 'on_time') {
      const bonus = 250 + this.boostCount * 25;
      this.score += bonus;
      this.boostCount++;
      this.boostWaves.push({
        routeSegmentIds: [...c.spec.routeSegmentIds],
        color: c.spec.color,
        progress: 0,
        life: 1.4,
      });
      this.popups.push({
        x: pt.pos.x - 0.04,
        y: pt.pos.y - 0.04,
        text: `FLAWLESS +${bonus}`,
        color: '#10ff98',
        life: 2.2,
        maxLife: 2.2,
      });
      this.callbacks.onStationBell();
      this.callbacks.onBoost();
      this.callbacks.onAlert(
        `${c.spec.id} arrived ON TIME (${formatClock(this.clockMin)})! Neon Track Boost activated!`,
        'good'
      );
    } else if (outcome === 'early_backup') {
      this.score += 100;
      this.popups.push({
        x: pt.pos.x - 0.04,
        y: pt.pos.y - 0.04,
        text: `PLATFORM HOLD +100`,
        color: '#ffae00',
        life: 2.0,
        maxLife: 2.0,
      });
      this.callbacks.onStationBell();
    } else if (outcome === 'missed_ferry') {
      this.delays++;
      this.missedFerries++;
      this.score = Math.max(0, this.score - 150);
      this.popups.push({
        x: pt.pos.x - 0.05,
        y: pt.pos.y - 0.04,
        text: `MISSED FERRY -150`,
        color: '#ff3b5c',
        life: 2.4,
        maxLife: 2.4,
      });
      this.callbacks.onPenalty();
      this.callbacks.onAlert(
        `${c.spec.id} missed the Harbor Ferry (${formatClock(c.spec.ferryDepMin ?? 0)})!`,
        'danger'
      );
    } else {
      this.delays++;
      this.score = Math.max(0, this.score - 80);
      this.popups.push({
        x: pt.pos.x - 0.04,
        y: pt.pos.y - 0.04,
        text: `LATE -80`,
        color: '#ffae00',
        life: 2.0,
        maxLife: 2.0,
      });
      this.callbacks.onPenalty();
      this.callbacks.onAlert(`${c.spec.id} arrived late at ${formatClock(this.clockMin)}.`, 'warn');
    }

    // Auto-select next unarrived train for smooth dispatch flow
    const nextPending = this.commuters.find((t) => t.status === 'holding') ??
      this.commuters.find((t) => t.status !== 'arrived');
    if (nextPending) {
      this.selectedTrainId = nextPending.spec.id;
    }
  }

  private checkCollisions(): void {
    // A. Commuter vs Freight on same segment
    for (const c of this.commuters) {
      if (c.status !== 'en_route') continue;
      const cPt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);

      for (const f of this.freights) {
        if (!f.active || f.finished) continue;
        const fPt = this.sampleRoute(f.spec.routeSegmentIds, f.distKm);
        if (cPt.segmentId === fPt.segmentId) {
          const seg = this.segmentMap.get(cPt.segmentId);
          if (!seg) continue;
          const distBetweenKm = Math.abs(cPt.segmentRatio - fPt.segmentRatio) * seg.distanceKm;
          if (distBetweenKm < SAFE_HEADWAY_KM) {
            const key = `cf_${c.spec.id}_${f.spec.id}`;
            if (!this.collisionCooldowns.has(key)) {
              this.collisionCooldowns.set(key, 6.0);
              this.triggerCollision(c, cPt.pos, `${c.spec.id} caught up to Freight ${f.spec.id}!`);
            }
          }
        }
      }
    }

    // B. Commuter vs Commuter junction/headway collision
    for (let i = 0; i < this.commuters.length; i++) {
      const a = this.commuters[i];
      if (a.status !== 'en_route') continue;
      const aPt = this.sampleRoute(a.spec.routeSegmentIds, a.distKm);

      for (let j = i + 1; j < this.commuters.length; j++) {
        const b = this.commuters[j];
        if (b.status !== 'en_route') continue;
        const bPt = this.sampleRoute(b.spec.routeSegmentIds, b.distKm);

        const sameSeg = aPt.segmentId === bPt.segmentId;
        const dx = aPt.pos.x - bPt.pos.x;
        const dy = aPt.pos.y - bPt.pos.y;
        const screenDist = Math.hypot(dx, dy);

        // Collision if dangerously close on same segment OR converging at junction while overspeeding (>130 km/h)
        let collided = false;
        if (sameSeg) {
          const seg = this.segmentMap.get(aPt.segmentId);
          if (seg && Math.abs(aPt.segmentRatio - bPt.segmentRatio) * seg.distanceKm < SAFE_HEADWAY_KM * 0.85) {
            collided = true;
          }
        } else if (screenDist < 0.032 && (a.speedKmh >= 130 || b.speedKmh >= 130)) {
          collided = true;
        }

        if (collided) {
          const key = `cc_${a.spec.id}_${b.spec.id}`;
          if (!this.collisionCooldowns.has(key)) {
            this.collisionCooldowns.set(key, 6.0);
            this.triggerCollision(
              b,
              bPt.pos,
              `Junction collision between ${a.spec.id} and ${b.spec.id}!`
            );
          }
        }
      }
    }
  }

  private triggerCollision(train: ActiveCommuter, pos: Vec2, reason: string): void {
    this.incidents++;
    train.status = 'stopped_incident';
    train.incidentPauseMin = 10;
    train.actualSpeedKmh = 0;
    this.score = Math.max(0, this.score - 200);
    this.sparks.push({ x: pos.x, y: pos.y, color: '#ff3b5c', life: 0.9, maxLife: 0.9 });
    this.popups.push({
      x: pos.x,
      y: pos.y - 0.04,
      text: `COLLISION -200`,
      color: '#ff3b5c',
      life: 2.3,
      maxLife: 2.3,
    });
    this.callbacks.onCollision();
    this.callbacks.onAlert(reason, 'danger');
  }

  private updateVisualEffects(dt: number): void {
    for (let i = this.boostWaves.length - 1; i >= 0; i--) {
      const w = this.boostWaves[i];
      w.progress += dt * 1.1;
      w.life -= dt;
      if (w.life <= 0) this.boostWaves.splice(i, 1);
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.y -= dt * 0.03;
      p.life -= dt;
      if (p.life <= 0) this.popups.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
  }

  /**
   * Hit-test normalized board coordinates [0..1] to select a commuter train pip by clicking/tapping the map.
   */
  public hitTestTrain(normX: number, normY: number): string | null {
    let bestId: string | null = null;
    let bestDist = 0.065;

    for (const c of this.commuters) {
      const pt = this.sampleRoute(c.spec.routeSegmentIds, c.distKm);
      const d = Math.hypot(pt.pos.x - normX, pt.pos.y - normY);
      if (d < bestDist) {
        bestDist = d;
        bestId = c.spec.id;
      }
    }
    return bestId;
  }
}
