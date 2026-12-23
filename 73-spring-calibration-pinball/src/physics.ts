import { BumperSpec, CupTarget, MarbleState, SpringSpec } from './types';

export const MARBLE_MASS_KG = 0.25;
export const GRAVITY_MS2 = 9.8;
export const LAUNCH_ANGLE_DEG = 58;
export const LAUNCH_ANGLE_RAD = (LAUNCH_ANGLE_DEG * Math.PI) / 180;
export const MIN_STRETCH_M = 0.08;
export const MAX_STRETCH_M = 0.50;

/** Playfield bounds in world meters (chute exit is at x=0, y=0) */
export const WORLD_MIN_X = -1.6;
export const WORLD_MAX_X = 11.2;
export const WORLD_MIN_Y = -0.8;
export const WORLD_MAX_Y = 5.8;

export const SPRINGS: readonly SpringSpec[] = [
  {
    id: 0,
    name: 'Soft',
    k: 40,
    colorHex: '#22d3ee',
    colorNum: 0x22d3ee,
    coilThickness: 3,
    coilTurns: 9,
  },
  {
    id: 1,
    name: 'Medium',
    k: 80,
    colorHex: '#4ade80',
    colorNum: 0x4ade80,
    coilThickness: 4.2,
    coilTurns: 10,
  },
  {
    id: 2,
    name: 'Stiff',
    k: 120,
    colorHex: '#fbbf24',
    colorNum: 0xfbbf24,
    coilThickness: 5.4,
    coilTurns: 11,
  },
  {
    id: 3,
    name: 'Heavy',
    k: 180,
    colorHex: '#f472b6',
    colorNum: 0xf472b6,
    coilThickness: 6.6,
    coilTurns: 12,
  },
];

export function clampStretch(x: number): number {
  return Math.round(Math.max(MIN_STRETCH_M, Math.min(MAX_STRETCH_M, x)) * 100) / 100;
}

/** Restoring force magnitude |F| = k * x (Newtons) */
export function computeForce(k: number, x: number): number {
  return k * x;
}

/** Elastic potential energy PE_s = 0.5 * k * x^2 (Joules) */
export function computeElasticPE(k: number, x: number): number {
  return 0.5 * k * x * x;
}

/** Launch speed v0 = x * sqrt(k / m) (m/s) from 0.5 m v^2 = 0.5 k x^2 */
export function computeLaunchSpeed(k: number, x: number, mass = MARBLE_MASS_KG): number {
  return x * Math.sqrt(k / mass);
}

/** Analytical projectile position at time t (seconds) after exiting chute at (0, 0) */
export function sampleTrajectory(k: number, xStretch: number, t: number): { x: number; y: number; vx: number; vy: number } {
  const v0 = computeLaunchSpeed(k, xStretch);
  const vx = v0 * Math.cos(LAUNCH_ANGLE_RAD);
  const vy0 = v0 * Math.sin(LAUNCH_ANGLE_RAD);
  const x = vx * t;
  const y = vy0 * t - 0.5 * GRAVITY_MS2 * t * t;
  const vy = vy0 - GRAVITY_MS2 * t;
  return { x, y, vx, vy };
}

/**
 * Generates 3 guaranteed-reachable elevated scoring cups across distinct energy bands
 * plus 2 glowing bumper posts clear of the primary cup's clean parabolic arc.
 */
export function generateCupLayout(roundIndex: number, existingCups?: CupTarget[]): { cups: CupTarget[]; bumpers: BumperSpec[] } {
  // Deterministic-yet-varied pseudo-random helper seeded by roundIndex + jitter
  const rand = (min: number, max: number) => min + Math.random() * (max - min);

  // Pick a spring band for the primary target so players practice all 4 springs!
  const springRotation = [1, 2, 0, 3, 2, 1, 3, 0];
  const primarySpringIdx = springRotation[roundIndex % springRotation.length];
  const primaryK = SPRINGS[primarySpringIdx].k;

  const makePointForSpring = (k: number, xMin: number, xMax: number, descendFracMin: number, descendFracMax: number) => {
    const xStretch = rand(xMin, xMax);
    const v0 = computeLaunchSpeed(k, xStretch);
    const vy0 = v0 * Math.sin(LAUNCH_ANGLE_RAD);
    const tApex = vy0 / GRAVITY_MS2;
    // Choose a point on the descending arc past apex so the marble drops cleanly into the cup funnel
    const t = tApex * rand(descendFracMin, descendFracMax);
    const pt = sampleTrajectory(k, xStretch, t);
    const clampedX = Math.max(2.1, Math.min(9.6, pt.x));
    const clampedY = Math.max(0.75, Math.min(4.35, pt.y));
    return {
      x: clampedX,
      y: clampedY,
      idealPE: computeElasticPE(k, xStretch),
    };
  };

  const primaryPt = makePointForSpring(primaryK, 0.26, 0.44, 1.18, 1.52);

  // High-energy bonus cup (uses Stiff or Heavy spring)
  let highPt = makePointForSpring(primaryK >= 120 ? 180 : 120, 0.34, 0.46, 1.12, 1.42);
  for (let tries = 0; tries < 10; tries++) {
    const d = Math.hypot(highPt.x - primaryPt.x, highPt.y - primaryPt.y);
    if (d > 2.0) break;
    highPt = makePointForSpring(180, 0.32, 0.45, 1.12, 1.48);
  }

  // Lower-energy quick bonus cup (uses Soft or Medium spring)
  let lowPt = makePointForSpring(primaryK <= 80 ? 40 : 80, 0.26, 0.43, 1.22, 1.56);
  for (let tries = 0; tries < 10; tries++) {
    const d1 = Math.hypot(lowPt.x - primaryPt.x, lowPt.y - primaryPt.y);
    const d2 = Math.hypot(lowPt.x - highPt.x, lowPt.y - highPt.y);
    if (d1 > 1.9 && d2 > 1.9) break;
    lowPt = makePointForSpring(40, 0.28, 0.48, 1.2, 1.55);
  }

  const cupSpecs: Array<{
    id: number;
    role: CupTarget['role'];
    label: string;
    points: number;
    pt: { x: number; y: number; idealPE: number };
    colorHex: string;
    colorNum: number;
  }> = [
    {
      id: 0,
      role: 'primary',
      label: 'TARGET',
      points: 100,
      pt: primaryPt,
      colorHex: '#fbbf24',
      colorNum: 0xfbbf24,
    },
    {
      id: 1,
      role: 'bonus_high',
      label: 'HIGH +150',
      points: 150,
      pt: highPt,
      colorHex: '#f472b6',
      colorNum: 0xf472b6,
    },
    {
      id: 2,
      role: 'bonus_low',
      label: 'QUICK +75',
      points: 75,
      pt: lowPt,
      colorHex: '#22d3ee',
      colorNum: 0x22d3ee,
    },
  ];

  const cups: CupTarget[] = cupSpecs.map((spec, idx) => {
    const prev = existingCups?.[idx];
    return {
      id: spec.id,
      role: spec.role,
      label: spec.label,
      points: spec.points,
      x: prev ? prev.x : spec.pt.x,
      y: prev ? prev.y : spec.pt.y,
      targetX: spec.pt.x,
      targetY: spec.pt.y,
      rimRadiusM: 0.58,
      colorHex: spec.colorHex,
      colorNum: spec.colorNum,
      idealPE: spec.pt.idealPE,
    };
  });

  // Place 2 neon pinball bumpers in open playfield spots away from cup rims & launch chute
  const bumpers: BumperSpec[] = [];
  const candidates = [
    { x: 3.4 + rand(-0.4, 0.5), y: 0.7 + rand(0, 0.5) },
    { x: 7.4 + rand(-0.6, 0.6), y: 1.0 + rand(0, 0.8) },
    { x: 5.5 + rand(-0.6, 0.6), y: 0.55 + rand(0, 0.4) },
  ];
  for (let i = 0; i < candidates.length && bumpers.length < 2; i++) {
    const c = candidates[i];
    const clearOfCups = cups.every((cup) => Math.hypot(c.x - cup.targetX, c.y - cup.targetY) > 1.55);
    if (clearOfCups) {
      bumpers.push({
        id: bumpers.length,
        x: c.x,
        y: c.y,
        radiusM: 0.42,
        hitFlash: 0,
      });
    }
  }

  return { cups, bumpers };
}

export interface PhysicsStepEvents {
  scoredCup: CupTarget | null;
  hitBumper: BumperSpec | null;
  bouncedWall: boolean;
  missed: boolean;
}

/**
 * Advances airborne marble physics by dt seconds with Gravity Brake support,
 * bumper ricochets, wall bounces, and cup capture checks.
 */
export function stepMarblePhysics(
  marble: MarbleState,
  cups: CupTarget[],
  bumpers: BumperSpec[],
  dt: number
): PhysicsStepEvents {
  const events: PhysicsStepEvents = {
    scoredCup: null,
    hitBumper: null,
    bouncedWall: false,
    missed: false,
  };

  if (marble.phase !== 'airborne') return events;

  marble.flightTime += dt;

  // Gravity Brake effect: slows marble down mid-air with electric drag + reduced gravity
  let effectiveGravity = GRAVITY_MS2;
  if (marble.braking && marble.brakeCharge > 0) {
    marble.usedBrakeThisShot = true;
    marble.brakeCharge = Math.max(0, marble.brakeCharge - dt * 1.15);
    const drag = Math.exp(-3.4 * dt);
    marble.vx *= drag;
    marble.vy *= Math.exp(-2.6 * dt);
    effectiveGravity = GRAVITY_MS2 * 0.45;
    if (marble.brakeCharge <= 0) {
      marble.braking = false;
    }
  }

  marble.vy -= effectiveGravity * dt;
  marble.x += marble.vx * dt;
  marble.y += marble.vy * dt;

  // Ceiling & right-wall arcade cabinet bounces
  if (marble.y > WORLD_MAX_Y - 0.22) {
    marble.y = WORLD_MAX_Y - 0.22;
    marble.vy = -Math.abs(marble.vy) * 0.65;
    events.bouncedWall = true;
  }
  if (marble.x > WORLD_MAX_X - 0.25) {
    marble.x = WORLD_MAX_X - 0.25;
    marble.vx = -Math.abs(marble.vx) * 0.68;
    events.bouncedWall = true;
  }
  if (marble.x < WORLD_MIN_X + 0.25) {
    marble.x = WORLD_MIN_X + 0.25;
    marble.vx = Math.abs(marble.vx) * 0.68;
    events.bouncedWall = true;
  }

  // Pinball bumper collisions
  const marbleRadiusM = 0.21;
  for (const b of bumpers) {
    const dx = marble.x - b.x;
    const dy = marble.y - b.y;
    const dist = Math.hypot(dx, dy);
    const minDist = marbleRadiusM + b.radiusM;
    if (dist < minDist && dist > 0.0001) {
      const nx = dx / dist;
      const ny = dy / dist;
      marble.x = b.x + nx * minDist;
      marble.y = b.y + ny * minDist;
      const dot = marble.vx * nx + marble.vy * ny;
      if (dot < 0) {
        const restitution = 1.12; // snappy arcade bumper kick
        marble.vx -= (1 + restitution) * dot * nx;
        marble.vy -= (1 + restitution) * dot * ny;
        // Clamp post-bumper speed
        const spd = Math.hypot(marble.vx, marble.vy);
        if (spd > 13.5) {
          marble.vx = (marble.vx / spd) * 13.5;
          marble.vy = (marble.vy / spd) * 13.5;
        }
        b.hitFlash = 1.0;
        marble.bumperHitsThisShot += 1;
        events.hitBumper = b;
      }
    }
  }

  // Cup funnel capture detection (marble enters top rim while descending or slow)
  for (const cup of cups) {
    const dx = Math.abs(marble.x - cup.x);
    const dy = marble.y - cup.y;
    // Generous open funnel mouth: within rimRadiusM horizontally and near rim vertically
    if (dx <= cup.rimRadiusM * 0.92 && dy <= 0.42 && dy >= -0.35 && marble.vy <= 1.2) {
      marble.phase = 'scored';
      marble.x = cup.x;
      marble.y = cup.y + 0.05;
      marble.vx = 0;
      marble.vy = 0;
      marble.braking = false;
      events.scoredCup = cup;
      return events;
    }
  }

  // Floor drain miss
  if (marble.y < WORLD_MIN_Y) {
    marble.phase = 'missed';
    marble.braking = false;
    events.missed = true;
  }

  return events;
}
