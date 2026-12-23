import {
  MedalTier,
  RunOutcome,
  RunSummary,
  StageConfig,
  TelemetrySample,
  TrajectoryPlan,
  TuningParams,
} from './types';
import { getUpgradeBonuses } from './stages';

export function getEffectiveLimits(stage: StageConfig, purchasedUpgrades: string[]): {
  maxBrake: number;
  friction: number;
  rampTau: number;
  scoreMult: number;
} {
  const bonuses = getUpgradeBonuses(purchasedUpgrades);
  const friction = stage.wet
    ? Math.min(0.95, stage.frictionMultiplier + bonuses.wetGripBonus)
    : 1.0;
  const maxBrake = Number(((stage.baseMaxBrake + bonuses.regenBonus) * friction).toFixed(2));
  const rampTau = bonuses.jerkSmoothBonus > 0 ? 0.34 : 0.22;
  const scoreMult = 1 + bonuses.jerkSmoothBonus;
  return { maxBrake, friction, rampTau, scoreMult };
}

/**
 * Computes the optimal braking start time t_b so that the triangular v(t) area
 * x = 0.5 * a_acc * t_b^2 * (1 + a_acc / a_dec) equals stage.targetDistance.
 */
export function computeOptimalBrakeTime(
  targetDistance: number,
  accel: number,
  effectiveBrakeDecel: number
): number {
  const a1 = Math.max(0.5, accel);
  const a2 = Math.max(0.5, effectiveBrakeDecel);
  const denom = 0.5 * a1 * (1 + a1 / a2);
  return Math.sqrt(Math.max(0, targetDistance) / denom);
}

/**
 * Generates a high-resolution velocity-time trajectory with smooth finite-jerk
 * transitions so both v(t) integral area and da/dt jerk derivative are physically exact.
 */
export function simulateTrajectory(
  stage: StageConfig,
  tuning: TuningParams,
  purchasedUpgrades: string[],
  dt = 0.02
): TrajectoryPlan {
  const { maxBrake, rampTau } = getEffectiveLimits(stage, purchasedUpgrades);
  const aAccel = Math.max(1.0, tuning.accel);
  const aBrake = Math.min(Math.max(1.0, tuning.brakeDecel), maxBrake);
  const tBrake = Math.max(0.6, tuning.brakeTime);

  const samples: TelemetrySample[] = [];
  let t = 0;
  let v = 0;
  let a = 0;
  let x = 0;
  let peakVelocity = 0;
  let peakJerk = 0;

  const maxTime = Math.max(stage.maxGraphTime * 1.6, tBrake + (aAccel * tBrake) / aBrake + 3.0);

  samples.push({ t: 0, v: 0, a: 0, j: 0, x: 0, braking: false });

  while (t < maxTime) {
    const braking = t >= tBrake;
    const targetA = braking ? -aBrake : aAccel;

    // First-order torque actuator response for smooth, physically realistic jerk da/dt
    const prevA = a;
    const prevV = v;
    const alpha = Math.min(1, dt / rampTau);
    a = prevA + (targetA - prevA) * alpha;
    const j = (a - prevA) / dt;

    // Trapezoidal velocity & displacement integration
    let nextV = prevV + 0.5 * (prevA + a) * dt;
    let stepDt = dt;

    if (braking && nextV <= 0) {
      // Exact zero crossing for clean stop
      if (prevV > 0 && Math.abs(prevV - nextV) > 1e-6) {
        const frac = prevV / (prevV - nextV);
        stepDt = dt * Math.max(0, Math.min(1, frac));
      } else {
        stepDt = 0;
      }
      nextV = 0;
      const dx = 0.5 * prevV * stepDt;
      x += dx;
      t += stepDt;
      const stopJerk = -a / Math.max(rampTau * 0.75, 0.16);
      peakJerk = Math.max(peakJerk, Math.abs(stopJerk));
      samples.push({ t, v: 0, a: 0, j: stopJerk, x, braking: true });
      break;
    }

    const dx = 0.5 * (prevV + nextV) * stepDt;
    v = nextV;
    x += dx;
    t += stepDt;

    if (v > peakVelocity) peakVelocity = v;
    if (Math.abs(j) > peakJerk) peakJerk = Math.abs(j);

    samples.push({ t, v, a, j, x, braking });
  }

  const optimalBrakeTime = computeOptimalBrakeTime(stage.targetDistance, aAccel, aBrake);

  return {
    samples,
    effectiveBrakeDecel: aBrake,
    peakVelocity,
    stopTime: t,
    totalDistance: x,
    peakJerk,
    optimalBrakeTime,
  };
}

export function samplePlanAtTime(plan: TrajectoryPlan, t: number): TelemetrySample {
  const arr = plan.samples;
  if (arr.length === 0) {
    return { t: 0, v: 0, a: 0, j: 0, x: 0, braking: false };
  }
  if (t <= 0) return arr[0];
  const last = arr[arr.length - 1];
  if (t >= last.t) return last;

  // Binary search for fast O(log N) lookup
  let lo = 0;
  let hi = arr.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const s0 = arr[lo];
  const s1 = arr[hi];
  const span = Math.max(1e-6, s1.t - s0.t);
  const f = (t - s0.t) / span;
  return {
    t,
    v: s0.v + (s1.v - s0.v) * f,
    a: s0.a + (s1.a - s0.a) * f,
    j: s0.j + (s1.j - s0.j) * f,
    x: s0.x + (s1.x - s0.x) * f,
    braking: f < 0.5 ? s0.braking : s1.braking,
  };
}

export function evaluateRun(
  stage: StageConfig,
  tuning: TuningParams,
  plan: TrajectoryPlan,
  purchasedUpgrades: string[],
  impactedBarrier: boolean,
  finalDistOverride?: number
): RunSummary {
  const { scoreMult } = getEffectiveLimits(stage, purchasedUpgrades);
  const finalDistance = finalDistOverride ?? plan.totalDistance;
  const distanceError = finalDistance - stage.targetDistance;
  const absErr = Math.abs(distanceError);
  const slopeError = tuning.accel - stage.targetAccel;
  const absSlopeErr = Math.abs(slopeError);

  let outcome: RunOutcome = 'clean_stop';
  if (impactedBarrier || finalDistance > stage.targetDistance + stage.padHalfWidth) {
    outcome = 'overshoot';
  } else if (finalDistance < stage.targetDistance - stage.padHalfWidth) {
    outcome = 'undershoot';
  }

  let medal: MedalTier = 'NONE';
  let score = 0;
  let telemetryDataEarned = 0;
  let note = '';

  if (outcome === 'overshoot') {
    note = impactedBarrier
      ? `Excess integral area (+${distanceError.toFixed(1)} m) sent the dragster into the foam barrier! Brake earlier or increase Regen Brake.`
      : `Braked too late—area under v(t) exceeded the finish pad by +${distanceError.toFixed(1)} m.`;
    telemetryDataEarned = 10;
  } else if (outcome === 'undershoot') {
    note = `Stopped ${Math.abs(distanceError).toFixed(1)} m short of the finish pad. Extend your brake point t_b to add displacement area.`;
    telemetryDataEarned = 10;
  } else {
    const distPrecision = Math.max(0, 1 - absErr / stage.padHalfWidth);
    const slopePrecision = Math.max(0, 1 - absSlopeErr / (stage.accelTolerance * 2));
    const speedBonus = plan.stopTime <= stage.goldTimeLimit ? 1 : 0.75;

    const rawScore = (500 * distPrecision + 350 * slopePrecision + 150 * speedBonus) * scoreMult;
    score = Math.round(rawScore);

    if (absErr <= stage.padHalfWidth * 0.38 && absSlopeErr <= stage.accelTolerance && plan.stopTime <= stage.goldTimeLimit + 1.0) {
      medal = 'GOLD';
      telemetryDataEarned = 120;
      note = `Precision Gold! Area ∫v(t) dt hit ${finalDistance.toFixed(1)} m with target slope mastery.`;
    } else if (absErr <= stage.padHalfWidth * 0.72 && absSlopeErr <= stage.accelTolerance * 1.6) {
      medal = 'SILVER';
      telemetryDataEarned = 75;
      note = `Clean Silver stop on the pad! Tighten your acceleration slope toward +${stage.targetAccel.toFixed(1)} m/s² for Gold.`;
    } else {
      medal = 'BRONZE';
      telemetryDataEarned = 45;
      note = `Bronze Pad Lock! Stopped safely on the pad—refine slope (+${stage.targetAccel.toFixed(1)} m/s²) and center distance for higher medals.`;
    }
  }

  return {
    outcome,
    medal,
    finalDistance,
    distanceError,
    accelSlope: tuning.accel,
    slopeError,
    stopTime: plan.stopTime,
    peakVelocity: plan.peakVelocity,
    peakJerk: plan.peakJerk,
    score,
    telemetryDataEarned,
    note,
  };
}
