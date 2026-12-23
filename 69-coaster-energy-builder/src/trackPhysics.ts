import { GROUND_Y, LIFT_START_X, LIFT_TOP_X, PX_PER_METER, STATION_HEIGHT_M, STATION_X } from './levels';
import { DinoPlacement, EnergySnapshot, LevelConfig, TrackNode, TrackSample } from './types';

export const GRAVITY = 9.81; // m/s^2
export const TRAIN_MASS = 1000; // kg (makes PE/KE in kJ intuitive: 1m height = 9.81 kJ)
export const AIR_DRAG_COEFF = 0.00042; // subtle quadratic air drag

export function yToMeters(y: number): number {
  return Math.max(0, (GROUND_Y - y) / PX_PER_METER);
}

export function metersToY(m: number): number {
  return GROUND_Y - m * PX_PER_METER;
}

/**
 * Evaluates a centripetal Catmull-Rom spline at t in [0, 1] between p1 and p2.
 */
function catmullRom(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number
): { x: number; y: number } {
  const t2 = t * t;
  const t3 = t2 * t;
  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * t +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
  return { x, y };
}

/**
 * Builds the complete ordered TrackNode list (Lift start -> Lift crest -> user nodes -> Station entry -> Station end)
 * and generates a smooth arc-length-parameterized array of TrackSamples including vertical loops.
 */
export function buildTrackSamples(liftHeightM: number, userNodes: TrackNode[]): TrackSample[] {
  const sortedUser = [...userNodes].sort((a, b) => a.x - b.x);
  const liftStart = { x: LIFT_START_X, y: metersToY(4.5), loopRadius: 0 };
  const liftCrest = { x: LIFT_TOP_X, y: metersToY(liftHeightM), loopRadius: 0 };
  const stationEntry = { x: STATION_X - 95, y: metersToY(STATION_HEIGHT_M), loopRadius: 0 };
  const stationEnd = { x: STATION_X + 65, y: metersToY(STATION_HEIGHT_M), loopRadius: 0 };

  const anchors: Array<{ x: number; y: number; loopRadius: number }> = [
    liftStart,
    liftCrest,
    ...sortedUser.map((n) => ({ x: n.x, y: n.y, loopRadius: n.loopRadius ?? 0 })),
    stationEntry,
    stationEnd,
  ];

  const rawPoints: Array<{ x: number; y: number; isLoop: boolean; loopRadius: number; loopPhase: number }> = [];

  // 1. Linear lift hill climb from liftStart to liftCrest (so chain lift is straight & realistic)
  const liftSteps = 22;
  for (let i = 0; i <= liftSteps; i++) {
    const t = i / liftSteps;
    rawPoints.push({
      x: liftStart.x + (liftCrest.x - liftStart.x) * t,
      y: liftStart.y + (liftCrest.y - liftStart.y) * t,
      isLoop: false,
      loopRadius: 0,
      loopPhase: 0,
    });
  }

  // 2. Spline from liftCrest (index 1) through user nodes to stationEntry (index anchors.length - 2)
  const splineNodes = anchors.slice(1, anchors.length - 1);
  for (let i = 0; i < splineNodes.length - 1; i++) {
    const p0 = splineNodes[Math.max(0, i - 1)];
    const p1 = splineNodes[i];
    const p2 = splineNodes[i + 1];
    const p3 = splineNodes[Math.min(splineNodes.length - 1, i + 2)];

    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.max(18, Math.min(56, Math.round(dist / 7)));

    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const pt = catmullRom(p0, p1, p2, p3, t);
      // Clamp slightly above ground so track never buries underground
      const clampedY = Math.min(GROUND_Y - 22, Math.max(55, pt.y));
      rawPoints.push({
        x: pt.x,
        y: clampedY,
        isLoop: false,
        loopRadius: 0,
        loopPhase: 0,
      });
    }

    // If p2 has a vertical loop, insert a smooth 360-degree clothoid-style circle right at p2
    if (p2.loopRadius && p2.loopRadius >= 40) {
      const R = p2.loopRadius;
      const cx = p2.x;
      const cy = Math.max(55 + R, Math.min(GROUND_Y - 24, p2.y) - R);
      const loopSteps = 64;
      for (let k = 1; k <= loopSteps; k++) {
        const phase = (k / loopSteps) * Math.PI * 2;
        // Start at bottom (angle = PI/2 in screen coords), go counter-clockwise (right -> up -> left -> bottom)
        // Slight horizontal offset (clothoid-like entry/exit) so the loop visually reads cleanly
        const theta = Math.PI / 2 - phase;
        const lx = cx + Math.cos(theta) * R + Math.sin(phase) * 4;
        const ly = cy + Math.sin(theta) * R;
        rawPoints.push({
          x: lx,
          y: Math.max(48, Math.min(GROUND_Y - 20, ly)),
          isLoop: true,
          loopRadius: R,
          loopPhase: phase,
        });
      }
    }
  }

  // 3. Flat station brake run
  const stationSteps = 16;
  for (let i = 1; i <= stationSteps; i++) {
    const t = i / stationSteps;
    rawPoints.push({
      x: stationEntry.x + (stationEnd.x - stationEntry.x) * t,
      y: stationEntry.y,
      isLoop: false,
      loopRadius: 0,
      loopPhase: 0,
    });
  }

  // Compute cumulative arc length and smooth unit tangents
  const samples: TrackSample[] = [];
  let cumS = 0;

  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    if (i > 0) {
      const prev = rawPoints[i - 1];
      const seg = Math.hypot(p.x - prev.x, p.y - prev.y);
      if (seg < 0.05) continue;
      cumS += seg;
    }
    samples.push({
      x: p.x,
      y: p.y,
      s: cumS,
      dx: 1,
      dy: 0,
      angle: 0,
      isLoop: p.isLoop,
      loopRadius: p.loopRadius,
      loopPhase: p.loopPhase,
    });
  }

  for (let i = 0; i < samples.length; i++) {
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(samples.length - 1, i + 1)];
    const vx = next.x - prev.x;
    const vy = next.y - prev.y;
    const len = Math.hypot(vx, vy) || 1;
    samples[i].dx = vx / len;
    samples[i].dy = vy / len;
    samples[i].angle = Math.atan2(samples[i].dy, samples[i].dx);
  }

  return samples;
}

/**
 * Binary-searches and linearly interpolates TrackSample at arc length s (pixels).
 */
export function sampleTrackAtS(samples: TrackSample[], s: number): TrackSample {
  if (samples.length === 0) {
    return { x: LIFT_TOP_X, y: GROUND_Y - 200, s: 0, dx: 1, dy: 0, angle: 0, isLoop: false, loopRadius: 0, loopPhase: 0 };
  }
  if (s <= 0) return samples[0];
  const last = samples[samples.length - 1];
  if (s >= last.s) return last;

  let lo = 0;
  let hi = samples.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (samples[mid].s <= s) lo = mid;
    else hi = mid;
  }

  const a = samples[lo];
  const b = samples[hi];
  const span = Math.max(0.0001, b.s - a.s);
  const t = (s - a.s) / span;

  // Interpolate angle along shortest arc
  let dAngle = b.angle - a.angle;
  while (dAngle > Math.PI) dAngle -= Math.PI * 2;
  while (dAngle < -Math.PI) dAngle += Math.PI * 2;

  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    s,
    dx: a.dx + (b.dx - a.dx) * t,
    dy: a.dy + (b.dy - a.dy) * t,
    angle: a.angle + dAngle * t,
    isLoop: a.isLoop || b.isLoop,
    loopRadius: a.isLoop ? a.loopRadius : b.loopRadius,
    loopPhase: a.loopPhase + (b.loopPhase - a.loopPhase) * t,
  };
}

export interface PhysicsCallbacks {
  onDinoBoost: (dino: DinoPlacement, boostSpeed: number) => void;
  onLoopApex: () => void;
  onStallStart: (reason: string, isLoopStall: boolean) => void;
  onStallTipOver: (reason: string, isLoopStall: boolean) => void;
  onFinish: (thrillScore: number, stars: number) => void;
}

/**
 * Real-time Conservation of Energy roller-coaster physics simulation.
 */
export class CoasterPhysics {
  public samples: TrackSample[] = [];
  public s = 0; // current arc-length in pixels
  public speedMs = 0; // tangential speed in m/s (can go negative when rolling backward)
  public liftEndS = 0;
  public totalLengthS = 0;
  public inLiftPhase = true;
  public rollingBack = false;
  public rollBackTimer = 0;
  public tippedOver = false;
  public finished = false;
  public stallReason = '';
  public isLoopStall = false;

  // Energy tracking (kJ)
  public initialEnergyKJ = 320;
  public thermalKJ = 0;
  public dinoBoostKJ = 0;

  // Thrill metrics
  public peakSpeedMs = 0;
  public maxHeightM = 0;
  public loopsCleared = 0;
  public dinoCheersCount = 0;
  public hillCrestsCount = 0;

  private friction = 0.012;
  private dinos: DinoPlacement[] = [];
  private triggeredDinos = new Set<string>();
  private loopWhooshed = false;
  private lastDy = 0;
  private level: LevelConfig | null = null;

  public reset(samples: TrackSample[], level: LevelConfig): void {
    this.samples = samples;
    this.level = level;
    this.friction = level.friction;
    this.dinos = level.dinos;
    this.triggeredDinos.clear();
    this.loopWhooshed = false;

    this.totalLengthS = samples.length > 0 ? samples[samples.length - 1].s : 1;
    // Find arc length at lift hill crest (x >= LIFT_TOP_X)
    const crestIdx = samples.findIndex((pt) => pt.x >= LIFT_TOP_X - 2);
    this.liftEndS = crestIdx >= 0 ? samples[crestIdx].s : 0;

    // Start partway up the lift hill for immediate exciting climb to the crest
    this.s = Math.max(0, this.liftEndS * 0.45);
    this.speedMs = 13.5; // chain-lift climb speed (brisk and fun)
    this.inLiftPhase = true;
    this.rollingBack = false;
    this.rollBackTimer = 0;
    this.tippedOver = false;
    this.finished = false;
    this.stallReason = '';
    this.isLoopStall = false;

    const crestY = crestIdx >= 0 ? samples[crestIdx].y : metersToY(level.liftHeightM);
    const crestH = yToMeters(crestY);
    const releaseSpeed = 4.2;
    this.initialEnergyKJ = (TRAIN_MASS * GRAVITY * crestH + 0.5 * TRAIN_MASS * releaseSpeed * releaseSpeed) / 1000;
    this.thermalKJ = 0;
    this.dinoBoostKJ = 0;

    this.peakSpeedMs = releaseSpeed;
    this.maxHeightM = crestH;
    this.loopsCleared = 0;
    this.dinoCheersCount = 0;
    this.hillCrestsCount = 0;
    this.lastDy = 0;
  }

  public getEnergySnapshot(): EnergySnapshot {
    const sample = sampleTrackAtS(this.samples, this.s);
    const h = yToMeters(sample.y);
    const v = Math.abs(this.speedMs);
    const peKJ = (TRAIN_MASS * GRAVITY * h) / 1000;
    const keKJ = (0.5 * TRAIN_MASS * v * v) / 1000;
    const totalMechanicalKJ = peKJ + keKJ;
    const maxBarKJ = Math.max(this.initialEnergyKJ * 1.25, totalMechanicalKJ + this.thermalKJ, 350);

    return {
      heightM: h,
      speedMs: this.speedMs,
      peKJ,
      keKJ,
      thermalKJ: this.thermalKJ,
      dinoBoostKJ: this.dinoBoostKJ,
      totalMechanicalKJ,
      initialEnergyKJ: this.initialEnergyKJ,
      maxBarKJ,
    };
  }

  public step(dt: number, cb: PhysicsCallbacks): void {
    if (this.tippedOver || this.finished || this.samples.length < 2) return;

    // Substep at 120Hz for crisp energy conservation
    const substeps = Math.max(1, Math.ceil(dt * 120));
    const hdt = dt / substeps;

    for (let i = 0; i < substeps; i++) {
      if (this.tippedOver || this.finished) break;
      this.substep(hdt, cb);
    }
  }

  private substep(dt: number, cb: PhysicsCallbacks): void {
    // 1. Chain-lift phase up to the lift crest
    if (this.inLiftPhase) {
      const liftSpeedMs = 15.0;
      this.speedMs = liftSpeedMs;
      this.s += liftSpeedMs * PX_PER_METER * dt;
      if (this.s >= this.liftEndS) {
        this.s = this.liftEndS;
        this.inLiftPhase = false;
        this.speedMs = 4.2; // smooth crest release speed
        const sample = sampleTrackAtS(this.samples, this.s);
        const h = yToMeters(sample.y);
        this.initialEnergyKJ = (TRAIN_MASS * GRAVITY * h + 0.5 * TRAIN_MASS * this.speedMs * this.speedMs) / 1000;
      }
      return;
    }

    const sample = sampleTrackAtS(this.samples, this.s);

    // 2. Check finish station entry
    if (sample.x >= STATION_X - 60 && !sample.isLoop && !this.rollingBack) {
      // Smoothly brake inside station
      this.speedMs = Math.max(0, this.speedMs - 24 * dt);
      this.s += this.speedMs * PX_PER_METER * dt;
      if (sample.x >= STATION_X + 18 || this.speedMs <= 0.5) {
        this.finished = true;
        this.speedMs = 0;
        const { thrill, stars } = this.computeThrillScore();
        cb.onFinish(thrill, stars);
      }
      return;
    }

    // 3. Check friendly dinosaur cheer boost!
    if (!this.rollingBack) {
      for (const dino of this.dinos) {
        if (this.triggeredDinos.has(dino.id)) continue;
        const dinoY = GROUND_Y - 58;
        const dist = Math.hypot(sample.x - dino.x, sample.y - dinoY);
        if (dist <= dino.radius) {
          this.triggeredDinos.add(dino.id);
          const vBefore = this.speedMs;
          const vAfter = Math.max(vBefore, 0) + dino.boostSpeed;
          const addedKJ = (0.5 * TRAIN_MASS * (vAfter * vAfter - vBefore * vBefore)) / 1000;
          this.dinoBoostKJ += Math.max(0, addedKJ);
          this.speedMs = vAfter;
          this.dinoCheersCount += 1;
          cb.onDinoBoost(dino, dino.boostSpeed);
        }
      }
    }

    // 4. Loop centripetal force check near the top of a vertical loop
    if (sample.isLoop && !this.rollingBack) {
      const nearTop = sample.loopPhase > Math.PI * 0.72 && sample.loopPhase < Math.PI * 1.28;
      if (nearTop) {
        const radiusM = Math.max(3.5, sample.loopRadius / PX_PER_METER);
        const minSpeedTop = Math.sqrt(GRAVITY * radiusM * 0.72);
        if (this.speedMs < minSpeedTop) {
          this.rollingBack = true;
          this.isLoopStall = true;
          this.stallReason =
            'Too slow at the top of the loop! Build a taller drop or smaller loop so KE = ½mv² keeps you on the track.';
          this.speedMs = -2.8;
          cb.onStallStart(this.stallReason, true);
          return;
        } else if (!this.loopWhooshed && sample.loopPhase >= Math.PI * 0.95) {
          this.loopWhooshed = true;
          this.loopsCleared += 1;
          cb.onLoopApex();
        }
      }
    } else {
      this.loopWhooshed = false;
    }

    // 5. Conservation of Energy tangential dynamics:
    // In screen coordinates, +y is downward, so sample.dy = +sin(downward slope).
    // Gravitational tangential acceleration = +g * dy.
    const aGrav = GRAVITY * sample.dy;
    const speedSign = this.speedMs >= 0 ? 1 : -1;
    const cosSlope = Math.abs(sample.dx);
    const aFriction = -speedSign * (this.friction * GRAVITY * cosSlope + AIR_DRAG_COEFF * this.speedMs * this.speedMs);

    const oldV = this.speedMs;
    let newV = oldV + (aGrav + aFriction) * dt;

    // Accumulate thermal work done by friction & drag (always positive kJ)
    const dsMeters = Math.abs(oldV) * dt;
    const lossKJ = (TRAIN_MASS * Math.abs(aFriction) * dsMeters) / 1000;
    this.thermalKJ += lossKJ;

    // Track hill crests for thrill score
    if (!sample.isLoop && this.lastDy < -0.15 && sample.dy >= -0.05 && newV > 3) {
      this.hillCrestsCount += 1;
    }
    this.lastDy = sample.dy;

    // 6. Detect uphill stall -> rollback -> humorous tip-over
    if (!this.rollingBack && newV <= 0.15 && sample.dy < -0.08) {
      this.rollingBack = true;
      this.isLoopStall = false;
      this.stallReason =
        'Not enough Kinetic Energy to clear that hill! When PE = mgh exceeds remaining energy, the train stalls and rolls back.';
      newV = -0.6;
      cb.onStallStart(this.stallReason, false);
    }

    this.speedMs = newV;
    this.s = Math.max(this.liftEndS, Math.min(this.totalLengthS, this.s + this.speedMs * PX_PER_METER * dt));

    if (this.speedMs > this.peakSpeedMs) this.peakSpeedMs = this.speedMs;
    const curH = yToMeters(sample.y);
    if (curH > this.maxHeightM) this.maxHeightM = curH;

    if (this.rollingBack) {
      this.rollBackTimer += dt;
      if (this.rollBackTimer >= 0.85 || this.s <= this.liftEndS + 10) {
        this.tippedOver = true;
        this.speedMs = 0;
        cb.onStallTipOver(this.stallReason, this.isLoopStall);
      }
    }
  }

  private computeThrillScore(): { thrill: number; stars: number } {
    const speedPts = Math.round(this.peakSpeedMs * 16);
    const loopPts = this.loopsCleared * 280;
    const crestPts = this.hillCrestsCount * 95;
    const dinoPts = this.dinoCheersCount * 140;
    const thrill = speedPts + loopPts + crestPts + dinoPts;

    const target = this.level?.targetThrill ?? 500;
    let stars = 1;
    if (thrill >= target * 0.72) stars = 2;
    if (thrill >= target && (!this.level?.requireLoop || this.loopsCleared >= 1)) {
      stars = 3;
    }
    return { thrill, stars };
  }
}
