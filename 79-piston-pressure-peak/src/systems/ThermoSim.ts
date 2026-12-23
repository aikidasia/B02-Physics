import { EngineMode, ModeConfig, PVPoint, ThermoSnapshot } from '../types';

export const MODE_CONFIGS: Record<EngineMode, ModeConfig> = {
  locomotive: {
    id: 'locomotive',
    name: 'Vintage Locomotive',
    shortName: 'LOCOMOTIVE',
    subtitle: '1889 Coal-Fired Brass Steam Engine',
    fuelLabel: 'Coal',
    fuelActionLabel: 'SHOVEL COAL',
    bgKey: 'bg_locomotive',
    accentColor: 0xf59e0b,
    accentHex: '#f59e0b',
    tHotMin: 340,
    tHotMax: 760,
    tHotOptimalMin: 570,
    tHotOptimalMax: 690,
    tHotStart: 560,
    tColdMin: 290,
    tColdMax: 445,
    tColdStart: 318,
    tColdLock: 408,
    tColdRecover: 372,
    maxSafePressure: 14.0,
    blowoffPressure: 16.2,
    optimalPressureMin: 7.5,
    optimalPressureMax: 12.2,
    fuelHeatBoost: 54,
    fuelPressureBoost: 2.35,
    ambientHotDecay: 12.5,
    wasteHeatRate: 13.5,
    coolPumpPower: 46,
    ventPressureDrop: 3.6,
    ventRpmFactor: 0.62,
    baseCycleWorkScale: 1.0,
    maxRpm: 135,
    shiftDuration: 90,
  },
  geothermal: {
    id: 'geothermal',
    name: 'Geothermal Turbine',
    shortName: 'GEOTHERMAL',
    subtitle: 'Modern Deep-Earth Rankine Power Plant',
    fuelLabel: 'Charge',
    fuelActionLabel: 'BOOST HEAT',
    bgKey: 'bg_geothermal',
    accentColor: 0x38bdf8,
    accentHex: '#38bdf8',
    tHotMin: 370,
    tHotMax: 840,
    tHotOptimalMin: 640,
    tHotOptimalMax: 775,
    tHotStart: 625,
    tColdMin: 285,
    tColdMax: 455,
    tColdStart: 315,
    tColdLock: 418,
    tColdRecover: 380,
    maxSafePressure: 17.5,
    blowoffPressure: 20.0,
    optimalPressureMin: 10.0,
    optimalPressureMax: 15.6,
    fuelHeatBoost: 62,
    fuelPressureBoost: 2.75,
    ambientHotDecay: 14.0,
    wasteHeatRate: 16.2,
    coolPumpPower: 52,
    ventPressureDrop: 4.3,
    ventRpmFactor: 0.65,
    baseCycleWorkScale: 1.24,
    maxRpm: 165,
    shiftDuration: 90,
  },
};

const PV_SAMPLES = 48;
const V_MIN = 0.16;
const V_MAX = 1.0;

export class ThermoSim {
  public config: ModeConfig;
  public mode: EngineMode;

  public timeRemaining = 90;
  public elapsed = 0;
  public tHot = 560;
  public tCold = 318;
  public pressure = 8.4;
  public rpm = 62;
  public crankAngle = 0;

  public carnotEfficiency = 0;
  public actualEfficiency = 0;
  public cycleWorkKJ = 0;
  public powerKW = 0;
  public totalWorkKJ = 0;
  public fuelUnits = 1; // Initial firebox charge so work/fuel is immediately meaningful
  public score = 0;

  public thermalLock = false;
  public overpressure = false;
  public coolingFlow = 0;
  public ventingAmount = 0;
  public fireIntensity = 0.5;
  public cycleCount = 0;
  public ventCount = 0;
  public lockCount = 0;

  public pvLoop: PVPoint[] = [];
  public currentPV: PVPoint = { v: V_MIN, p: 1.5 };

  // Callbacks for audio/VFX events triggered during simulation steps
  public onCycleStroke?: () => void;
  public onThermalLockStart?: () => void;
  public onThermalLockClear?: () => void;
  public onEmergencyBlowoff?: () => void;

  private coolingBuffer = 0;
  private ventPenaltyTimer = 0;

  constructor(mode: EngineMode = 'locomotive') {
    this.mode = mode;
    this.config = MODE_CONFIGS[mode];
    this.reset(mode);
  }

  public reset(mode: EngineMode = this.mode): void {
    this.mode = mode;
    this.config = MODE_CONFIGS[mode];
    this.timeRemaining = this.config.shiftDuration;
    this.elapsed = 0;
    this.tHot = this.config.tHotStart;
    this.tCold = this.config.tColdStart;
    this.pressure =
      (this.config.optimalPressureMin + this.config.optimalPressureMax) * 0.48;
    this.rpm = this.config.maxRpm * 0.45;
    this.crankAngle = 0;

    this.totalWorkKJ = 0;
    this.fuelUnits = 1;
    this.score = 0;
    this.thermalLock = false;
    this.overpressure = false;
    this.coolingFlow = 0;
    this.coolingBuffer = 0;
    this.ventingAmount = 0;
    this.ventPenaltyTimer = 0;
    this.fireIntensity = 0.55;
    this.cycleCount = 0;
    this.ventCount = 0;
    this.lockCount = 0;

    this.recomputeThermodynamics();
  }

  public shovelCoal(): boolean {
    const c = this.config;
    this.fuelUnits += 1;
    // Diminishing thermal boost as we near tHotMax
    const headroom = Math.max(0.25, (c.tHotMax - this.tHot) / (c.tHotMax - c.tHotMin));
    this.tHot = Math.min(c.tHotMax, this.tHot + c.fuelHeatBoost * (0.55 + 0.55 * headroom));
    this.pressure = Math.min(
      c.blowoffPressure + 0.6,
      this.pressure + c.fuelPressureBoost
    );
    this.fireIntensity = Math.min(1, this.fireIntensity + 0.42);
    this.recomputeThermodynamics();
    return true;
  }

  public pumpCoolant(): boolean {
    this.coolingBuffer = Math.min(2.2, this.coolingBuffer + 0.95);
    this.coolingFlow = 1.0;
    return true;
  }

  public ventSteam(): boolean {
    const c = this.config;
    if (this.pressure <= 1.8) return false;
    this.pressure = Math.max(1.5, this.pressure - c.ventPressureDrop);
    // Venting releases pressure safely at the cost of immediate momentum & work tempo
    this.rpm = Math.max(0, this.rpm * c.ventRpmFactor);
    this.tHot = Math.max(c.tHotMin, this.tHot - 14);
    this.ventingAmount = 1.0;
    this.ventPenaltyTimer = 1.6;
    this.ventCount += 1;
    this.recomputeThermodynamics();
    return true;
  }

  public step(dt: number, advanceTimer = true): boolean {
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);
    if (clampedDt <= 0) return false;

    const c = this.config;
    if (advanceTimer) {
      this.elapsed += clampedDt;
      this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
    }

    // Visual & action decay timers
    this.fireIntensity = Math.max(
      Math.max(0.15, (this.tHot - c.tHotMin) / (c.tHotMax - c.tHotMin) * 0.72),
      this.fireIntensity - clampedDt * 0.38
    );
    this.ventingAmount = Math.max(0, this.ventingAmount - clampedDt * 1.6);
    this.ventPenaltyTimer = Math.max(0, this.ventPenaltyTimer - clampedDt);

    // Cooling water circulation
    if (this.coolingBuffer > 0) {
      const activeCool = Math.min(this.coolingBuffer, clampedDt);
      this.coolingBuffer = Math.max(0, this.coolingBuffer - clampedDt);
      this.coolingFlow = Math.min(1, 0.35 + this.coolingBuffer * 0.65);
      // Stronger cooling effect when condenser is warmer than cold river intake
      const coolDelta = Math.max(0.35, (this.tCold - c.tColdMin) / 90);
      this.tCold = Math.max(c.tColdMin, this.tCold - c.coolPumpPower * coolDelta * activeCool);
    } else {
      this.coolingFlow = Math.max(0, this.coolingFlow - clampedDt * 2.5);
    }

    // Check Thermal Lock threshold
    if (!this.thermalLock && this.tCold >= c.tColdLock) {
      this.thermalLock = true;
      this.lockCount += 1;
      this.onThermalLockStart?.();
    } else if (this.thermalLock && this.tCold <= c.tColdRecover) {
      this.thermalLock = false;
      this.onThermalLockClear?.();
    }

    // Hot boiler thermal loss (ambient + steam extraction when running)
    const runningFactor = this.thermalLock ? 0.15 : Math.max(0.25, this.rpm / c.maxRpm);
    const hotDrain = c.ambientHotDecay * (0.45 + 0.75 * runningFactor);
    this.tHot = Math.max(c.tHotMin, this.tHot - hotDrain * clampedDt);

    // Boiler pressure equilibrium driven by T_hot minus steam consumed by piston
    const targetPressure =
      1.6 +
      ((this.tHot - c.tHotMin) / (c.tHotMax - c.tHotMin)) * (c.maxSafePressure * 1.12);
    const pressureRate = this.thermalLock ? 0.55 : 0.75;
    this.pressure += (targetPressure - this.pressure) * pressureRate * clampedDt;
    if (this.thermalLock && this.tHot > c.tHotMin + 60) {
      // Trapped steam builds pressure slightly when stalled and hot
      this.pressure += 0.38 * clampedDt;
    }

    // Emergency overpressure blowoff safeguard
    this.overpressure = this.pressure >= c.maxSafePressure * 0.88;
    if (this.pressure >= c.blowoffPressure) {
      this.pressure = c.maxSafePressure * 0.78;
      this.rpm *= 0.45;
      this.ventingAmount = 1.0;
      this.ventPenaltyTimer = 2.0;
      this.onEmergencyBlowoff?.();
    }

    // Compute efficiency & target RPM
    this.recomputeThermodynamics();

    const deltaT = Math.max(0, this.tHot - this.tCold);
    if (this.thermalLock || deltaT < 45 || this.pressure < 2.0) {
      // Stalled!
      this.rpm = Math.max(0, this.rpm - 140 * clampedDt);
    } else {
      const pressureDrive = Math.min(1.15, (this.pressure - 1.5) / (c.optimalPressureMax - 1.5));
      const thermalDrive = Math.min(1.0, deltaT / 320);
      const ventDrag = this.ventPenaltyTimer > 0 ? 0.76 : 1.0;
      const targetRpm = c.maxRpm * pressureDrive * thermalDrive * ventDrag;
      const accel = targetRpm > this.rpm ? 1.8 : 2.6;
      this.rpm += (targetRpm - this.rpm) * accel * clampedDt;
    }

    // Advance crank angle and harvest mechanical work
    const prevAngle = this.crankAngle;
    const radPerSec = (this.rpm / 60) * Math.PI * 2;
    this.crankAngle = (this.crankAngle + radPerSec * clampedDt) % (Math.PI * 2);

    // Detect top-dead-center power stroke crossing
    if (!this.thermalLock && this.rpm > 12 && this.crankAngle < prevAngle) {
      this.cycleCount += 1;
      this.onCycleStroke?.();
    }

    // Continuous work integration proportional to RPM * enclosed P-V loop area
    const cyclesPerSec = this.rpm / 60;
    if (!this.thermalLock && cyclesPerSec > 0.05) {
      const workDelta = this.cycleWorkKJ * cyclesPerSec * clampedDt;
      this.powerKW = this.cycleWorkKJ * cyclesPerSec;
      this.totalWorkKJ += workDelta;

      // Second Law: Rejected waste heat Q_out = W * (1 - eta) / eta warms the cold condenser!
      const eff = Math.max(0.08, this.actualEfficiency);
      const wasteRatio = Math.min(4.5, (1 - eff) / eff);
      const wasteHeat =
        c.wasteHeatRate * (0.35 + 0.65 * (this.rpm / c.maxRpm)) * (0.65 + 0.14 * wasteRatio);
      this.tCold = Math.min(c.tColdMax, this.tCold + wasteHeat * clampedDt);
    } else {
      this.powerKW = 0;
      // Even when stalled, residual hot steam slowly creeps heat into condenser unless cooled
      if (this.tHot > this.tCold + 80 && this.coolingBuffer <= 0) {
        this.tCold = Math.min(c.tColdMax, this.tCold + 1.8 * clampedDt);
      }
    }

    // Update score: rewards total mechanical work AND high work-per-fuel efficiency
    const wpf = this.getWorkPerFuel();
    this.score = Math.round(this.totalWorkKJ * 10 + wpf * 18);

    // Refresh current P-V point on loop
    this.currentPV = this.samplePVPoint(this.crankAngle);

    return advanceTimer && this.timeRemaining <= 0;
  }

  public getWorkPerFuel(): number {
    return this.totalWorkKJ / Math.max(1, this.fuelUnits);
  }

  private samplePVPoint(angle: number): PVPoint {
    const c = this.config;
    const normV = 0.5 * (1 - Math.cos(angle)); // 0 at TDC (0), 1 at BDC (pi)
    const v = V_MIN + (V_MAX - V_MIN) * normV;

    // Condenser back-pressure rises sharply with T_cold
    const coldNorm = Math.max(0, (this.tCold - c.tColdMin) / (c.tColdMax - c.tColdMin));
    const pLow = 1.0 + coldNorm * (this.thermalLock ? 4.8 : 3.2);

    // Peak intake pressure driven by boiler pressure, collapsed during thermal lock
    const effectiveHigh = this.thermalLock
      ? pLow + 0.35
      : Math.max(pLow + 0.4, this.pressure);

    const gamma = 1.32;
    let p: number;

    if (angle <= Math.PI) {
      // Expansion stroke (0 -> pi): isobaric steam admission up to cutoff, then polytropic expansion
      const cutoff = 0.32;
      if (normV <= cutoff) {
        // Admission from boiler at high pressure (smooth shoulder)
        p = effectiveHigh - 0.15 * (normV / cutoff);
      } else {
        // Polytropic expansion P * V^gamma = const, tapering toward exhaust
        const vCutoff = V_MIN + (V_MAX - V_MIN) * cutoff;
        const expanded = effectiveHigh * Math.pow(vCutoff / v, gamma);
        const exhaustBlend = Math.max(0, (normV - 0.82) / 0.18);
        p = expanded * (1 - exhaustBlend) + (pLow + 0.55) * exhaustBlend;
      }
    } else {
      // Exhaust & compression return stroke (pi -> 2pi): near condenser pressure, slight compression near TDC
      const compressionT = Math.max(0, (0.22 - normV) / 0.22);
      p = pLow + Math.pow(compressionT, 2.2) * (effectiveHigh - pLow) * 0.72;
    }

    return {
      v,
      p: Math.max(0.6, Math.min(c.blowoffPressure + 0.5, p)),
    };
  }

  private recomputeThermodynamics(): void {
    const c = this.config;

    // Carnot limit: eta_Carnot = 1 - T_cold / T_hot
    const rawCarnot = this.tHot > this.tCold ? 1 - this.tCold / this.tHot : 0;
    this.carnotEfficiency = Math.max(0, Math.min(0.85, rawCarnot));

    // Mechanical & cycle quality factor (strictly < 1 so actualEfficiency < carnotEfficiency ALWAYS)
    let mechFactor = 0.84;

    // Pressure sweet-spot bonus/penalty
    if (this.pressure > c.maxSafePressure) {
      const excess = (this.pressure - c.maxSafePressure) / (c.blowoffPressure - c.maxSafePressure);
      mechFactor -= 0.22 * Math.min(1, excess);
    } else if (this.pressure < c.optimalPressureMin) {
      const deficit = (c.optimalPressureMin - this.pressure) / c.optimalPressureMin;
      mechFactor -= 0.18 * Math.min(1, deficit);
    }

    // Venting temporarily lowers cycle efficiency
    if (this.ventPenaltyTimer > 0) {
      mechFactor -= 0.12 * (this.ventPenaltyTimer / 1.6);
    }

    if (this.thermalLock) {
      mechFactor = 0;
    }

    mechFactor = Math.max(0, Math.min(0.88, mechFactor));
    // Guarantee actual efficiency NEVER exceeds Carnot limit
    this.actualEfficiency = Math.min(
      this.carnotEfficiency * 0.9,
      this.carnotEfficiency * mechFactor
    );

    // Build closed P-V loop and compute exact enclosed area via shoelace formula
    const pts: PVPoint[] = [];
    for (let i = 0; i < PV_SAMPLES; i++) {
      const theta = (i / PV_SAMPLES) * Math.PI * 2;
      pts.push(this.samplePVPoint(theta));
    }
    this.pvLoop = pts;

    let area = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      area += (a.v * b.p - b.v * a.p);
    }
    // Clockwise P-V loop has negative signed area in standard (V, P) coordinates -> take abs
    const rawBarLiters = Math.abs(area) * 0.5;
    // Scale to kJ per cycle (1 bar*L = 0.1 kJ, scaled for full locomotive/turbine cylinder bank)
    this.cycleWorkKJ = this.thermalLock
      ? 0
      : rawBarLiters * 1.45 * c.baseCycleWorkScale;

    this.currentPV = this.samplePVPoint(this.crankAngle);
  }

  public getSnapshot(): ThermoSnapshot {
    return {
      mode: this.mode,
      timeRemaining: this.timeRemaining,
      elapsed: this.elapsed,
      tHot: this.tHot,
      tCold: this.tCold,
      pressure: this.pressure,
      rpm: this.rpm,
      crankAngle: this.crankAngle,
      pistonNorm: 0.5 * (1 - Math.cos(this.crankAngle)),
      carnotEfficiency: this.carnotEfficiency,
      actualEfficiency: this.actualEfficiency,
      cycleWorkKJ: this.cycleWorkKJ,
      powerKW: this.powerKW,
      totalWorkKJ: this.totalWorkKJ,
      fuelUnits: this.fuelUnits,
      workPerFuel: this.getWorkPerFuel(),
      score: this.score,
      thermalLock: this.thermalLock,
      overpressure: this.overpressure,
      coolingFlow: this.coolingFlow,
      ventingAmount: this.ventingAmount,
      fireIntensity: this.fireIntensity,
      cycleCount: this.cycleCount,
      ventCount: this.ventCount,
      lockCount: this.lockCount,
      currentPV: { ...this.currentPV },
      pvLoop: this.pvLoop,
    };
  }
}
