import { GRAVITY, MIN_LIFT_ACCEL } from './levels';
import { PhysicsSnapshot } from './types';

export function computePhysics(
  slabMassKg: number,
  counterweightKg: number,
  angleDeg: number,
  mu: number,
  maxTensionN: number,
  maxSafeAccel: number
): PhysicsSnapshot {
  const g = GRAVITY;
  const angleRad = (angleDeg * Math.PI) / 180;
  const gravityN = slabMassKg * g;
  const gravityParallelN = gravityN * Math.sin(angleRad);
  const normalN = gravityN * Math.cos(angleRad);
  const maxFrictionN = mu * normalN;
  const counterweightN = counterweightKg * g;

  const totalMass = slabMassKg + counterweightKg;

  let motionIntent: 'uphill' | 'downhill' | 'static' = 'static';
  let frictionN = 0; // signed: + uphill, - downhill
  let netForceN = 0; // + uphill, - downhill
  let accelMs2 = 0;
  let tensionN = counterweightN;

  if (counterweightN > gravityParallelN + maxFrictionN) {
    // Moves uphill
    motionIntent = 'uphill';
    frictionN = -maxFrictionN; // opposes uphill motion -> points downhill
    netForceN = counterweightN - gravityParallelN - maxFrictionN;
    accelMs2 = netForceN / totalMass;
    tensionN = counterweightKg * (g - accelMs2);
  } else if (counterweightN < gravityParallelN - maxFrictionN) {
    // Slides downhill (runaway)
    motionIntent = 'downhill';
    frictionN = maxFrictionN; // opposes downhill motion -> points uphill
    netForceN = counterweightN - gravityParallelN + maxFrictionN; // negative
    accelMs2 = netForceN / totalMass; // negative
    tensionN = counterweightKg * (g - accelMs2); // > M_c * g since a < 0
  } else {
    // Static equilibrium (friction balances the difference)
    motionIntent = 'static';
    frictionN = gravityParallelN - counterweightN;
    netForceN = 0;
    accelMs2 = 0;
    tensionN = counterweightN;
  }

  const exceedsWinch = tensionN > maxTensionN;
  const overspeed = accelMs2 > maxSafeAccel;
  const safeLift =
    !exceedsWinch && !overspeed && accelMs2 >= MIN_LIFT_ACCEL;

  return {
    g,
    slabMassKg,
    counterweightKg,
    angleDeg,
    angleRad,
    mu,
    gravityN,
    gravityParallelN,
    normalN,
    maxFrictionN,
    frictionN,
    counterweightN,
    tensionN,
    netForceN,
    accelMs2,
    motionIntent,
    exceedsWinch,
    overspeed,
    safeLift,
  };
}
