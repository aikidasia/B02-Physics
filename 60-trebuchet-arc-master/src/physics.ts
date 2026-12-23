import { GRAVITY, PX_PER_M, WORLD_H, WORLD_W } from './levels';

export interface VelocityComponents {
  vx: number; // m/s
  vy: number; // m/s (positive upward)
}

export interface TrajectoryPoint {
  x: number; // world px
  y: number; // world px
  t: number; // seconds
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Decomposes launch speed v (m/s) and angle (degrees) into independent
 * horizontal (vx = v cos θ) and vertical (vy = v sin θ) components.
 */
export function decomposeVelocity(speed: number, angleDeg: number): VelocityComponents {
  const rad = degToRad(angleDeg);
  return {
    vx: speed * Math.cos(rad),
    vy: speed * Math.sin(rad),
  };
}

export function complementaryAngle(angleDeg: number): number {
  return Math.max(5, Math.min(85, 90 - angleDeg));
}

/**
 * Flight time to return to launch elevation (Δy = 0): T = 2 * v * sin(θ) / g.
 */
export function flatFlightTime(speed: number, angleDeg: number): number {
  const { vy } = decomposeVelocity(speed, angleDeg);
  return Math.max(0, (2 * vy) / GRAVITY);
}

/**
 * Flight time to reach a target Y (screen coordinates, Y-down).
 * Returns the descending-branch root if reachable, otherwise flat flight time.
 */
export function flightTimeToElevation(
  speed: number,
  angleDeg: number,
  launchY: number,
  targetY: number
): number {
  const { vy } = decomposeVelocity(speed, angleDeg);
  // In Y-up meters: deltaY = (launchY - targetY) / PX_PER_M
  // Solve: vy * t - 0.5 * g * t^2 = deltaY  =>  0.5*g*t^2 - vy*t + deltaY = 0
  const deltaY = (launchY - targetY) / PX_PER_M;
  const disc = vy * vy - 2 * GRAVITY * deltaY;
  if (disc < 0) return flatFlightTime(speed, angleDeg);
  return (vy + Math.sqrt(disc)) / GRAVITY;
}

/**
 * Horizontal flat range in pixels at launch elevation: R = v^2 * sin(2θ) / g.
 */
export function flatRangePx(speed: number, angleDeg: number): number {
  const rad = degToRad(angleDeg);
  const rangeM = (speed * speed * Math.sin(2 * rad)) / GRAVITY;
  return rangeM * PX_PER_M;
}

/**
 * Samples evenly spaced time points along the parabolic trajectory
 * for dotted arc previews.
 */
export function sampleTrajectory(
  launchX: number,
  launchY: number,
  speed: number,
  angleDeg: number,
  dtStep = 0.12,
  maxTime = 9.0
): TrajectoryPoint[] {
  const { vx, vy } = decomposeVelocity(speed, angleDeg);
  const pts: TrajectoryPoint[] = [];
  for (let t = dtStep; t <= maxTime; t += dtStep) {
    const x = launchX + vx * t * PX_PER_M;
    const y = launchY - (vy * t - 0.5 * GRAVITY * t * t) * PX_PER_M;
    pts.push({ x, y, t });
    if (x > WORLD_W + 60 || y > WORLD_H + 40) break;
  }
  return pts;
}

export function circleIntersectsRect(
  cx: number,
  cy: number,
  radius: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}
