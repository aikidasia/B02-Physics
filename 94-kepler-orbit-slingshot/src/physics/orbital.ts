import { MoonDef, OrbitalElements, Vec2 } from '../types';

/**
 * Inverse-square gravitational acceleration: a = -mu * r_vec / |r|^3 + externalAccel
 */
export function gravityAccel(x: number, y: number, mu: number, extX = 0, extY = 0): Vec2 {
  const r2 = x * x + y * y;
  const r = Math.sqrt(Math.max(r2, 1e-4));
  const invR3 = 1 / (r * r * r);
  return {
    x: -mu * x * invR3 + extX,
    y: -mu * y * invR3 + extY,
  };
}

/**
 * 4th-Order Runge-Kutta (RK4) step for high-precision energy & angular momentum conservation.
 */
export function stepRK4(
  pos: Vec2,
  vel: Vec2,
  mu: number,
  dt: number,
  extAccel: Vec2 = { x: 0, y: 0 }
): { pos: Vec2; vel: Vec2 } {
  const a1 = gravityAccel(pos.x, pos.y, mu, extAccel.x, extAccel.y);
  const k1x = vel.x;
  const k1y = vel.y;
  const k1vx = a1.x;
  const k1vy = a1.y;

  const x2 = pos.x + 0.5 * dt * k1x;
  const y2 = pos.y + 0.5 * dt * k1y;
  const vx2 = vel.x + 0.5 * dt * k1vx;
  const vy2 = vel.y + 0.5 * dt * k1vy;
  const a2 = gravityAccel(x2, y2, mu, extAccel.x, extAccel.y);
  const k2x = vx2;
  const k2y = vy2;
  const k2vx = a2.x;
  const k2vy = a2.y;

  const x3 = pos.x + 0.5 * dt * k2x;
  const y3 = pos.y + 0.5 * dt * k2y;
  const vx3 = vel.x + 0.5 * dt * k2vx;
  const vy3 = vel.y + 0.5 * dt * k2vy;
  const a3 = gravityAccel(x3, y3, mu, extAccel.x, extAccel.y);
  const k3x = vx3;
  const k3y = vy3;
  const k3vx = a3.x;
  const k3vy = a3.y;

  const x4 = pos.x + dt * k3x;
  const y4 = pos.y + dt * k3y;
  const vx4 = vel.x + dt * k3vx;
  const vy4 = vel.y + dt * k3vy;
  const a4 = gravityAccel(x4, y4, mu, extAccel.x, extAccel.y);
  const k4x = vx4;
  const k4y = vy4;
  const k4vx = a4.x;
  const k4vy = a4.y;

  return {
    pos: {
      x: pos.x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
      y: pos.y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y),
    },
    vel: {
      x: vel.x + (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx),
      y: vel.y + (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy),
    },
  };
}

/**
 * Analytic Keplerian orbital elements from state vectors (r, v) around central body mu.
 */
export function computeOrbitalElements(pos: Vec2, vel: Vec2, mu: number): OrbitalElements {
  const r = Math.hypot(pos.x, pos.y);
  const v2 = vel.x * vel.x + vel.y * vel.y;
  const speed = Math.sqrt(v2);

  // Specific orbital energy: eps = v^2 / 2 - mu / r
  const energy = 0.5 * v2 - mu / Math.max(r, 1e-3);

  // Specific angular momentum scalar (z-component): h = x*vy - y*vx
  const h = pos.x * vel.y - pos.y * vel.x;

  // Eccentricity vector: e_vec = (v x h_vec) / mu - r_vec / r
  // In 2D with h_vec = (0, 0, h): v x h_vec = (vy * h, -vx * h)
  const ex = (vel.y * h) / mu - pos.x / Math.max(r, 1e-3);
  const ey = (-vel.x * h) / mu - pos.y / Math.max(r, 1e-3);
  const e = Math.hypot(ex, ey);

  const isBound = energy < -1e-3 && e < 0.995;
  const a = Math.abs(energy) > 1e-5 ? -mu / (2 * energy) : Infinity;

  // Semi-latus rectum p = h^2 / mu -> accurate periapsis even for near-parabolic
  const p = (h * h) / mu;
  const periapsis = p / (1 + e);
  const apoapsis = isBound ? a * (1 + e) : Infinity;

  // Kepler's 3rd Law: T = 2 * pi * sqrt(a^3 / mu)
  const period = isBound && a > 0 ? 2 * Math.PI * Math.sqrt((a * a * a) / mu) : Infinity;
  const argPeriapsis = Math.atan2(ey, ex);

  return {
    r,
    speed,
    energy,
    angularMomentum: h,
    eccentricity: e,
    eccVec: { x: ex, y: ey },
    semiMajorAxis: a,
    periapsis,
    apoapsis,
    period,
    argPeriapsis,
    isBound,
    sweepRate: Math.abs(h) * 0.5,
  };
}

/**
 * Sample closed ellipse points analytically for crisp, zero-jitter orbital rendering.
 */
export function sampleBoundEllipse(el: OrbitalElements, segments = 128): Vec2[] {
  if (!el.isBound || !Number.isFinite(el.semiMajorAxis) || el.semiMajorAxis <= 0) {
    return [];
  }
  const a = el.semiMajorAxis;
  const e = Math.min(el.eccentricity, 0.985);
  const b = a * Math.sqrt(Math.max(1 - e * e, 1e-5));
  const c = a * e; // focus offset from center
  const cosW = Math.cos(el.argPeriapsis);
  const sinW = Math.sin(el.argPeriapsis);

  // Center of ellipse relative to focus at (0,0) is at -c along periapsis direction
  const cx = -c * cosW;
  const cy = -c * sinW;

  const pts: Vec2[] = [];
  for (let i = 0; i <= segments; i++) {
    const E = (i / segments) * Math.PI * 2;
    const lx = a * Math.cos(E);
    const ly = b * Math.sin(E);
    pts.push({
      x: cx + lx * cosW - ly * sinW,
      y: cy + lx * sinW + ly * cosW,
    });
  }
  return pts;
}

/**
 * Forward RK4 trajectory preview for unbound/hyperbolic or planet-impact paths.
 */
export function predictTrajectoryPoints(
  pos: Vec2,
  vel: Vec2,
  mu: number,
  planetRadius: number,
  maxSteps = 160,
  stepDt = 0.08
): { points: Vec2[]; impactsPlanet: boolean } {
  const pts: Vec2[] = [{ x: pos.x, y: pos.y }];
  let p = { x: pos.x, y: pos.y };
  let v = { x: vel.x, y: vel.y };
  let impactsPlanet = false;

  for (let i = 0; i < maxSteps; i++) {
    const next = stepRK4(p, v, mu, stepDt);
    p = next.pos;
    v = next.vel;
    pts.push(p);
    const r = Math.hypot(p.x, p.y);
    if (r <= planetRadius + 6) {
      impactsPlanet = true;
      break;
    }
    if (r > 900) break;
  }
  return { points: pts, impactsPlanet };
}

/**
 * Exact Keplerian moon motion: angular speed = sqrt(mu / r^3) -> T = 2*pi*sqrt(r^3 / mu).
 * Counter-clockwise in screen space (negative angle rate because +Y is down).
 */
export function computeMoonState(moon: MoonDef, simTime: number, mu: number): { x: number; y: number; angle: number; period: number } {
  const r = moon.orbitRadius;
  const omega = Math.sqrt(mu / (r * r * r));
  const period = (2 * Math.PI) / omega;
  const angle = moon.initialAngle - omega * simTime;
  return {
    x: r * Math.cos(angle),
    y: r * Math.sin(angle),
    angle,
    period,
  };
}

/**
 * Computes exact swept triangle-fan area from the planet origin (0,0) across a polyline.
 * Demonstrates Kepler's 2nd Law: equal areas in equal time intervals.
 */
export function computeWedgeArea(points: Vec2[]): number {
  if (points.length < 2) return 0;
  let area = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    area += Math.abs(p0.x * p1.y - p0.y * p1.x) * 0.5;
  }
  return area;
}
