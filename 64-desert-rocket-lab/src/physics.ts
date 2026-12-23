import { GRAVITY_MS2, getCargoById, getFrameById, getThrusterById } from './data';
import { GhostSample, PhysicsSummary, RunResult, SledConfig, TrialSpec } from './types';

export function computePhysicsSummary(config: SledConfig, trial: TrialSpec): PhysicsSummary {
  const frame = getFrameById(config.frameId);
  let totalForceN = 0;
  for (let i = 0; i < frame.thrusterSlots; i++) {
    const tid = config.thrusterIds[i];
    if (tid) {
      const spec = getThrusterById(tid);
      if (spec) totalForceN += spec.forceN;
    }
  }

  let totalMassKg = frame.baseMassKg + trial.sensorMassKg;
  for (let i = 0; i < frame.cargoSlots; i++) {
    const cid = config.cargoIds[i];
    if (cid) {
      const spec = getCargoById(cid);
      if (spec) totalMassKg += spec.massKg;
    }
  }

  const accelMs2 = totalMassKg > 0 ? totalForceN / totalMassKg : 0;
  const gForce = accelMs2 / GRAVITY_MS2;
  const maxAccelMs2 = trial.maxGLimit * GRAVITY_MS2;
  const overGLimit = accelMs2 > maxAccelMs2 + 0.001;
  const inTargetWindow =
    !overGLimit &&
    totalForceN > 0 &&
    Math.abs(accelMs2 - trial.targetAccelMs2) <= trial.toleranceMs2 + 0.001;
  const meetsMinMass = !trial.minTotalMassKg || totalMassKg >= trial.minTotalMassKg;

  return {
    totalForceN,
    totalMassKg,
    accelMs2,
    gForce,
    maxAccelMs2,
    overGLimit,
    inTargetWindow,
    meetsMinMass,
  };
}

export function interpolateGhostX(ghost: GhostSample[] | undefined, t: number): number | null {
  if (!ghost || ghost.length === 0) return null;
  if (t <= ghost[0].t) return ghost[0].xM;
  const last = ghost[ghost.length - 1];
  if (t >= last.t) return last.xM;
  for (let i = 0; i < ghost.length - 1; i++) {
    const a = ghost[i];
    const b = ghost[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(0.0001, b.t - a.t);
      const frac = (t - a.t) / span;
      return a.xM + (b.xM - a.xM) * frac;
    }
  }
  return last.xM;
}

export function gradeRun(
  trial: TrialSpec,
  measuredAccelMs2: number,
  peakG: number,
  finalMassKg: number,
  totalForceN: number,
  runTimeSec: number,
  cratesLost: number,
  sensorSnappedAt: 'none' | 'launch' | 'midrun'
): RunResult {
  if (sensorSnappedAt === 'launch') {
    return {
      passed: false,
      reason: 'sensor_snapped_launch',
      stars: 0,
      measuredAccelMs2,
      peakG,
      finalMassKg,
      totalForceN,
      runTimeSec,
      cratesLost,
    };
  }
  if (sensorSnappedAt === 'midrun') {
    return {
      passed: false,
      reason: 'sensor_snapped_midrun',
      stars: 0,
      measuredAccelMs2,
      peakG,
      finalMassKg,
      totalForceN,
      runTimeSec,
      cratesLost,
    };
  }
  if (trial.minTotalMassKg && finalMassKg < trial.minTotalMassKg) {
    return {
      passed: false,
      reason: 'min_mass',
      stars: 0,
      measuredAccelMs2,
      peakG,
      finalMassKg,
      totalForceN,
      runTimeSec,
      cratesLost,
    };
  }

  const diff = measuredAccelMs2 - trial.targetAccelMs2;
  if (Math.abs(diff) <= trial.toleranceMs2 + 0.01) {
    const absErr = Math.abs(diff);
    let stars = 1;
    if (absErr <= trial.toleranceMs2 * 0.25 && cratesLost === 0) {
      stars = 3;
    } else if (absErr <= trial.toleranceMs2 * 0.6) {
      stars = 2;
    }
    return {
      passed: true,
      reason: 'pass',
      stars,
      measuredAccelMs2,
      peakG,
      finalMassKg,
      totalForceN,
      runTimeSec,
      cratesLost,
    };
  }

  return {
    passed: false,
    reason: diff < 0 ? 'too_slow' : 'too_fast',
    stars: 0,
    measuredAccelMs2,
    peakG,
    finalMassKg,
    totalForceN,
    runTimeSec,
    cratesLost,
  };
}
