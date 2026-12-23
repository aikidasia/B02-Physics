import { MagnetRuntime, Vec2 } from './types';

export const MAGNET_HALF_LENGTH = 34;

export interface PolePositions {
  nx: number;
  ny: number;
  sx: number;
  sy: number;
}

export interface BridgeLink {
  a: MagnetRuntime;
  b: MagnetRuntime;
  /** Pole on A (either N or S) */
  ax: number;
  ay: number;
  /** Opposite pole on B */
  bx: number;
  by: number;
  strength: number;
}

export interface MagneticForceResult {
  fx: number;
  fy: number;
  /** Closest active pole causing strong attraction/repulsion for spark VFX */
  sparkSource: { x: number; y: number; pole: 'N' | 'S'; intensity: number } | null;
  repelImpulse: number;
}

/**
 * Returns world coordinates of the North (Red, +cos/+sin) and South (Blue, -cos/-sin) poles.
 */
export function getMagnetPoles(m: MagnetRuntime): PolePositions {
  const c = Math.cos(m.angle);
  const s = Math.sin(m.angle);
  return {
    nx: m.x + c * MAGNET_HALF_LENGTH,
    ny: m.y + s * MAGNET_HALF_LENGTH,
    sx: m.x - c * MAGNET_HALF_LENGTH,
    sy: m.y - s * MAGNET_HALF_LENGTH,
  };
}

/**
 * Computes the real 2D magnetic dipole field vector B(x, y) from all magnets.
 * Field lines emanate from North (Red) poles and terminate into South (Blue) poles.
 */
export function computeMagneticField(
  x: number,
  y: number,
  magnets: MagnetRuntime[],
  rangeScale = 1
): Vec2 {
  let bx = 0;
  let by = 0;
  const softSq = 28 * 28;

  for (const m of magnets) {
    const dxCenter = x - m.x;
    const dyCenter = y - m.y;
    const maxR = m.radius * rangeScale * 1.45;
    if (dxCenter * dxCenter + dyCenter * dyCenter > maxR * maxR) continue;

    const p = getMagnetPoles(m);

    // North pole (+1 source)
    const dnx = x - p.nx;
    const dny = y - p.ny;
    const rn2 = dnx * dnx + dny * dny + softSq;
    const rn3 = rn2 * Math.sqrt(rn2);

    // South pole (-1 sink)
    const dsx = x - p.sx;
    const dsy = y - p.sy;
    const rs2 = dsx * dsx + dsy * dsy + softSq;
    const rs3 = rs2 * Math.sqrt(rs2);

    const k = m.strength * 26000;
    bx += k * (dnx / rn3 - dsx / rs3);
    by += k * (dny / rn3 - dsy / rs3);
  }

  return { x: bx, y: by };
}

/**
 * Detects pairs of magnets with opposite poles facing each other across a gap,
 * forming a reinforced magnetic bridge corridor.
 */
export function detectMagneticBridges(
  magnets: MagnetRuntime[],
  rangeScale = 1
): BridgeLink[] {
  const links: BridgeLink[] = [];
  const maxBridgeDist = 290 * rangeScale;

  for (let i = 0; i < magnets.length; i++) {
    const a = magnets[i];
    const pa = getMagnetPoles(a);
    const aDirX = Math.cos(a.angle);
    const aDirY = Math.sin(a.angle);

    for (let j = i + 1; j < magnets.length; j++) {
      const b = magnets[j];
      const pb = getMagnetPoles(b);
      const bDirX = Math.cos(b.angle);
      const bDirY = Math.sin(b.angle);

      // Check A's North facing B's South
      const checkPair = (
        ax: number,
        ay: number,
        aOutX: number,
        aOutY: number,
        bx: number,
        by: number,
        bOutX: number,
        bOutY: number
      ) => {
        const dx = bx - ax;
        const dy = by - ay;
        const dist = Math.hypot(dx, dy);
        if (dist < 40 || dist > maxBridgeDist) return;
        const ux = dx / dist;
        const uy = dy / dist;
        const alignA = aOutX * ux + aOutY * uy;
        const alignB = bOutX * -ux + bOutY * -uy;
        if (alignA > 0.62 && alignB > 0.62) {
          const strength = ((alignA + alignB) * 0.5) * (1 - dist / (maxBridgeDist * 1.15));
          links.push({ a, b, ax, ay, bx, by, strength: Math.max(0.25, strength) });
        }
      };

      // A.North (+dir) facing B.South (-dir)
      checkPair(pa.nx, pa.ny, aDirX, aDirY, pb.sx, pb.sy, -bDirX, -bDirY);
      // A.South (-dir) facing B.North (+dir)
      checkPair(pa.sx, pa.sy, -aDirX, -aDirY, pb.nx, pb.ny, bDirX, bDirY);
    }
  }
  return links;
}

/**
 * Computes the net magnetic force acting on the magnetized tugboat / steel marble.
 * The tugboat's steel-marble bow acts as a North-polarized probe:
 * - South (Blue) poles ATTRACT the boat smoothly along the field lines.
 * - North (Red) poles REPEL the boat briskly (enabling bumper launches!).
 * - Active opposite-pole bridges create a strong guided current along the bridge axis.
 */
export function computeMagneticForceOnBoat(
  boatX: number,
  boatY: number,
  magnets: MagnetRuntime[],
  bridges: BridgeLink[],
  coilBonus = 1
): MagneticForceResult {
  let fx = 0;
  let fy = 0;
  let bestSpark: { x: number; y: number; pole: 'N' | 'S'; intensity: number } | null = null;
  let repelImpulse = 0;

  const softSq = 55 * 55;

  for (const m of magnets) {
    const dxC = boatX - m.x;
    const dyC = boatY - m.y;
    const effectiveRadius = m.radius * coilBonus;
    const distC = Math.hypot(dxC, dyC);
    if (distC > effectiveRadius) continue;

    // Smooth falloff near outer edge of magnet influence
    const edgeFalloff = Math.max(0, 1 - Math.pow(distC / effectiveRadius, 2.4));
    const p = getMagnetPoles(m);

    // 1. South pole (Blue) ATTRACTS the tugboat
    const dsx = p.sx - boatX;
    const dsy = p.sy - boatY;
    const dsDist = Math.hypot(dsx, dsy);
    const dsFactor = (m.strength * coilBonus * 14500000 * edgeFalloff) / (dsDist * dsDist + softSq);
    if (dsDist > 12) {
      // Gentle capture slowdown when very close to the South pole so it doesn't jitter
      const closeDamp = dsDist < 52 ? dsDist / 52 : 1;
      fx += (dsx / dsDist) * dsFactor * closeDamp;
      fy += (dsy / dsDist) * dsFactor * closeDamp;
    }

    // 2. North pole (Red) REPELS the tugboat
    const dnx = boatX - p.nx;
    const dny = boatY - p.ny;
    const dnDist = Math.hypot(dnx, dny);
    const dnFactor = (m.strength * coilBonus * 16500000 * edgeFalloff) / (dnDist * dnDist + softSq);
    if (dnDist > 4) {
      fx += (dnx / dnDist) * dnFactor;
      fy += (dny / dnDist) * dnFactor;
      if (dnDist < 140) {
        repelImpulse = Math.max(repelImpulse, dnFactor * 0.0025);
      }
    }

    // Track strongest close magnetic interaction for glowing sparks
    if (dsDist < 210) {
      const intensity = Math.min(1, (1 - dsDist / 210) * edgeFalloff * 2.1);
      if (!bestSpark || intensity > bestSpark.intensity) {
        bestSpark = { x: p.sx, y: p.sy, pole: 'S', intensity };
      }
    }
    if (dnDist < 180) {
      const intensity = Math.min(1, (1 - dnDist / 180) * edgeFalloff * 2.0);
      if (!bestSpark || intensity > bestSpark.intensity) {
        bestSpark = { x: p.nx, y: p.ny, pole: 'N', intensity };
      }
    }
  }

  // 3. Opposite-pole magnetic bridge corridor boost
  for (const br of bridges) {
    const abx = br.bx - br.ax;
    const aby = br.by - br.ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1) continue;
    const t = Math.max(0, Math.min(1, ((boatX - br.ax) * abx + (boatY - br.ay) * aby) / lenSq));
    const projX = br.ax + abx * t;
    const projY = br.ay + aby * t;
    const perpDist = Math.hypot(boatX - projX, boatY - projY);
    const corridorWidth = 78;
    if (perpDist < corridorWidth) {
      const weight = (1 - perpDist / corridorWidth) * br.strength;
      const len = Math.sqrt(lenSq);
      const ux = abx / len;
      const uy = aby / len;
      // Pulls smoothly from North pole toward South pole + centers into the magnetic stream
      fx += ux * 230 * weight * coilBonus + (projX - boatX) * 2.4 * weight;
      fy += uy * 230 * weight * coilBonus + (projY - boatY) * 2.4 * weight;
    }
  }

  // Clamp max acceleration for smooth, controllable nautical physics
  const mag = Math.hypot(fx, fy);
  const maxForce = 460 * coilBonus;
  if (mag > maxForce) {
    fx = (fx / mag) * maxForce;
    fy = (fy / mag) * maxForce;
  }

  return { fx, fy, sparkSource: bestSpark, repelImpulse };
}
