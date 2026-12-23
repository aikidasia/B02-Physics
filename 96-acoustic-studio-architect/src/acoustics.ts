import { MATERIALS } from './levels';
import type {
  AcousticSimResult,
  FreqBand,
  LevelDef,
  RaySegment,
  ResonanceStatus,
  WallSlotState,
} from './types';

const BANDS: FreqBand[] = ['low', 'mid', 'high'];

/** Diffuser angular tilts in radians relative to wall inward normal */
export const DIFFUSER_ANGLES_RAD = [-0.66, -0.26, 0.26, 0.66];
export const DIFFUSER_ANGLE_LABELS = ['-38°', '-15°', '+15°', '+38°'];

export function createLevelSlots(level: LevelDef): WallSlotState[] {
  const cols = level.studioCols;
  const rows = level.studioRows;
  const slots: WallSlotState[] = [];

  // Back-Left Wall: u = 0, v = 0..rows (inward normal +u = (1, 0))
  for (let i = 0; i < rows; i++) {
    slots.push({
      id: `backLeft_${i}`,
      side: 'backLeft',
      index: i,
      u1: 0,
      v1: i,
      u2: 0,
      v2: i + 1,
      nx: 1,
      ny: 0,
      material: 'tile',
      angleIndex: 1,
    });
  }

  // Back-Right Wall: v = rows, u = 0..cols (inward normal -v = (0, -1))
  for (let i = 0; i < cols; i++) {
    slots.push({
      id: `backRight_${i}`,
      side: 'backRight',
      index: i,
      u1: i,
      v1: rows,
      u2: i + 1,
      v2: rows,
      nx: 0,
      ny: -1,
      material: 'tile',
      angleIndex: 1,
    });
  }

  // Shared Library Wall: u = cols, v = 0..rows (inward normal -u = (-1, 0))
  for (let i = 0; i < rows; i++) {
    slots.push({
      id: `shared_${i}`,
      side: 'shared',
      index: i,
      u1: cols,
      v1: i,
      u2: cols,
      v2: i + 1,
      nx: -1,
      ny: 0,
      material: 'tile',
      angleIndex: 2,
    });
  }

  // Front-Left Wall: v = 0, u = 0..cols (inward normal +v = (0, 1))
  for (let i = 0; i < cols; i++) {
    slots.push({
      id: `frontLeft_${i}`,
      side: 'frontLeft',
      index: i,
      u1: i,
      v1: 0,
      u2: i + 1,
      v2: 0,
      nx: 0,
      ny: 1,
      material: 'tile',
      angleIndex: 2,
    });
  }

  if (level.presetSlots) {
    for (const slot of slots) {
      const preset = level.presetSlots[slot.id];
      if (preset) {
        slot.material = preset.material;
        if (preset.angleIndex !== undefined) slot.angleIndex = preset.angleIndex;
        if (preset.locked) slot.locked = true;
      }
    }
  }

  return slots;
}

function intersectRaySegment(
  ou: number,
  ov: number,
  du: number,
  dv: number,
  u1: number,
  v1: number,
  u2: number,
  v2: number
): number | null {
  const su = u2 - u1;
  const sv = v2 - v1;
  const denom = du * sv - dv * su;
  if (Math.abs(denom) < 1e-7) return null;
  const qpx = u1 - ou;
  const qpy = v1 - ov;
  const t = (qpx * sv - qpy * su) / denom;
  const s = (qpx * dv - qpy * du) / denom;
  if (t > 1e-4 && s >= -1e-4 && s <= 1 + 1e-4) {
    return t;
  }
  return null;
}

function rotateVec(x: number, y: number, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - y * s, x * s + y * c];
}

export interface UpgradeBonuses {
  extraFoamAbsorb: number; // e.g. 0.06
  extraBudget: number; // e.g. 40
  floorDbReduction: number; // e.g. 2.0
}

export function getUpgradeBonuses(metronomeCount: number): UpgradeBonuses {
  return {
    extraFoamAbsorb: metronomeCount >= 3 ? 0.06 : 0,
    extraBudget: metronomeCount >= 6 ? 40 : 0,
    floorDbReduction: metronomeCount >= 9 ? 2.0 : 0,
  };
}

export function runAcousticSimulation(
  level: LevelDef,
  slots: WallSlotState[],
  bonuses: UpgradeBonuses
): AcousticSimResult {
  const studioCols = level.studioCols;
  const studioRows = level.studioRows;
  const totalU = studioCols + level.libraryCols;
  const totalV = studioRows;

  // Initialize energy grid (linear acoustic energy per tile)
  const gridEnergy: number[][] = Array.from({ length: totalU }, () =>
    Array.from({ length: totalV }, () => 0)
  );
  const libBandEnergy: Record<FreqBand, number> = { low: 0, mid: 0, high: 0 };

  const segments: RaySegment[] = [];
  const slotMap = new Map<string, WallSlotState>();
  for (const s of slots) slotMap.set(s.id, s);

  // Evaluate corner resonance traps first so we know which ones amplify sound
  const resonances: ResonanceStatus[] = level.traps.map((trap) => {
    let clearedByDiffuser = false;
    for (const slotId of trap.adjacentSlotIds) {
      const slot = slotMap.get(slotId);
      if (slot && slot.material === 'diffuser') {
        const validAngles = trap.clearingAngles[slotId] ?? [0, 1, 2, 3];
        if (validAngles.includes(slot.angleIndex)) {
          clearedByDiffuser = true;
          break;
        }
      }
    }
    return {
      trap,
      active: !clearedByDiffuser,
      clearedByDiffuser,
      intensity: clearedByDiffuser ? 0 : 1,
    };
  });

  const depositSegmentEnergy = (
    u1: number,
    v1: number,
    u2: number,
    v2: number,
    energy: number,
    band: FreqBand,
    transmitted: boolean
  ) => {
    const dist = Math.hypot(u2 - u1, v2 - v1);
    const steps = Math.max(2, Math.ceil(dist * 3));
    const perStep = energy / (steps + 1);
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const u = u1 + (u2 - u1) * f;
      const v = v1 + (v2 - v1) * f;
      const iu = transmitted
        ? Math.max(studioCols, Math.min(totalU - 1, Math.floor(u)))
        : Math.max(0, Math.min(studioCols - 1, Math.floor(u)));
      const iv = Math.max(0, Math.min(totalV - 1, Math.floor(v)));
      gridEnergy[iu][iv] += perStep * (transmitted ? 1.8 : 3.2);
      if (transmitted) {
        libBandEnergy[band] += perStep * 3.5;
      }
    }
  };

  // Trace rays from each sound source
  const MAX_BOUNCES = 3;

  for (const src of level.sources) {
    // Convert source powerDb into relative linear power scale
    const baseLinear = Math.pow(10, (src.powerDb - 40) / 10);

    for (const band of BANDS) {
      const weight = src.bands[band];
      if (weight < 0.08) continue;

      const count = src.rayCount;
      const rayEnergyInit = (baseLinear * weight) / count;

      for (let r = 0; r < count; r++) {
        // Deterministic angular spread slightly offset per band so rays don't overlap identically
        const bandOffset = band === 'low' ? 0.07 : band === 'mid' ? 0.19 : 0.31;
        const angle = (r / count) * Math.PI * 2 + bandOffset;
        let ou = src.u;
        let ov = src.v;
        let du = Math.cos(angle);
        let dv = Math.sin(angle);
        let energy = rayEnergyInit;
        let amp = Math.min(1, weight);

        for (let bounce = 0; bounce <= MAX_BOUNCES; bounce++) {
          if (amp < 0.04 || energy < 1e-4) break;

          // Find nearest wall slot hit inside the studio
          let bestT = Infinity;
          let hitSlot: WallSlotState | null = null;
          for (const slot of slots) {
            // Only collide with walls facing against the ray direction
            const dot = du * slot.nx + dv * slot.ny;
            if (dot >= -1e-4) continue;
            const t = intersectRaySegment(ou, ov, du, dv, slot.u1, slot.v1, slot.u2, slot.v2);
            if (t !== null && t < bestT) {
              bestT = t;
              hitSlot = slot;
            }
          }

          if (!hitSlot || !Number.isFinite(bestT)) break;

          const hu = ou + du * bestT;
          const hv = ov + dv * bestT;

          // Distance attenuation inside studio
          const distFactor = 1 / (1 + 0.12 * bestT);
          const segEnergy = energy * distFactor;

          // Store representative visual segments (every 2nd ray for clean readability, plus all strong shared-wall hits)
          const isShared = hitSlot.side === 'shared';
          if (r % 2 === 0 || (isShared && bounce <= 1)) {
            segments.push({
              u1: ou,
              v1: ov,
              u2: hu,
              v2: hv,
              band,
              amplitude: Math.min(1, amp),
              transmitted: false,
              bounceIndex: bounce,
            });
          }

          depositSegmentEnergy(ou, ov, hu, hv, segEnergy, band, false);

          const mat = MATERIALS[hitSlot.material];
          const baseCoeff = mat.coeffs[band];
          const absorbBonus = hitSlot.material === 'foam' ? bonuses.extraFoamAbsorb : 0;
          const reflectCoeff = Math.max(0.03, baseCoeff.reflect - absorbBonus * 0.5);
          const transmitCoeff = Math.max(0.02, baseCoeff.transmit - absorbBonus * 0.5);

          // Transmission through the Shared Wall into the Library!
          if (isShared) {
            const transAmp = amp * Math.sqrt(transmitCoeff);
            const transEnergy = segEnergy * transmitCoeff;

            // Compute exit segment inside the library (stops at far library wall u = totalU or v = 0/rows)
            const libLen = Math.min(level.libraryCols - 0.15, (totalU - hu) / Math.max(0.25, du));
            const lu = Math.min(totalU - 0.08, hu + du * libLen);
            const lv = Math.max(0.1, Math.min(totalV - 0.1, hv + dv * libLen));

            if (transAmp > 0.045) {
              segments.push({
                u1: hu,
                v1: hv,
                u2: lu,
                v2: lv,
                band,
                amplitude: Math.min(1, transAmp),
                transmitted: true,
                bounceIndex: bounce + 1,
              });
            }

            depositSegmentEnergy(hu, hv, lu, lv, transEnergy * 1.45, band, true);
          }

          // Reflection back into studio
          let nx = hitSlot.nx;
          let ny = hitSlot.ny;

          if (hitSlot.material === 'diffuser') {
            const tilt = DIFFUSER_ANGLES_RAD[hitSlot.angleIndex % DIFFUSER_ANGLES_RAD.length];
            [nx, ny] = rotateVec(nx, ny, tilt);
          }

          const dotN = du * nx + dv * ny;
          let rdu = du - 2 * dotN * nx;
          let rdv = dv - 2 * dotN * ny;
          const rLen = Math.hypot(rdu, rdv) || 1;
          rdu /= rLen;
          rdv /= rLen;

          // Ensure reflected ray stays directed into studio
          if (rdu * hitSlot.nx + rdv * hitSlot.ny <= 0.05) {
            rdu = hitSlot.nx * 0.75 + rdu * 0.25;
            rdv = hitSlot.ny * 0.75 + rdv * 0.25;
            const l2 = Math.hypot(rdu, rdv) || 1;
            rdu /= l2;
            rdv /= l2;
          }

          ou = hu + hitSlot.nx * 0.02;
          ov = hv + hitSlot.ny * 0.02;
          du = rdu;
          dv = rdv;
          energy = segEnergy * reflectCoeff;
          amp = amp * Math.sqrt(reflectCoeff);
        }
      }
    }
  }

  // Apply active Corner Resonance Trap standing-wave amplification
  let resonanceBoostDbTotal = 0;
  for (const res of resonances) {
    if (!res.active) continue;
    resonanceBoostDbTotal += res.trap.boostDb;
    // Inject localized standing-wave energy into the corner and adjacent library tiles
    const cu = Math.min(totalU - 1, Math.max(0, Math.floor(res.trap.u - 0.1)));
    const cv = Math.min(totalV - 1, Math.max(0, Math.floor(res.trap.v - 0.1)));
    const boostEnergy = Math.pow(10, (res.trap.boostDb + 20) / 10);
    gridEnergy[cu][cv] += boostEnergy * 1.8;
    if (cu + 1 < totalU) {
      gridEnergy[cu + 1][cv] += boostEnergy * 0.85;
    }
    libBandEnergy[res.trap.band] += boostEnergy * 1.1;
  }

  // Convert linear energy grid to dB heatmap (ambient floor = 18 dB)
  const heatmap: number[][] = Array.from({ length: totalU }, () =>
    Array.from({ length: totalV }, () => 18)
  );

  let studioPeakDb = 20;
  let libEnergySum = 0;
  let libCells = 0;

  for (let u = 0; u < totalU; u++) {
    for (let v = 0; v < totalV; v++) {
      const e = gridEnergy[u][v];
      let db = 16 + 10 * Math.log10(1 + e * 0.85);
      if (u >= studioCols) {
        db = Math.max(18, db - bonuses.floorDbReduction);
        libEnergySum += Math.pow(10, db / 10);
        libCells++;
      } else {
        studioPeakDb = Math.max(studioPeakDb, db);
      }
      heatmap[u][v] = Math.min(92, Math.max(18, db));
    }
  }

  // Library Decibel Meter reading: energetic average across library + resonance boost
  const avgLibEnergy = libCells > 0 ? libEnergySum / libCells : 100;
  let libraryDb = 10 * Math.log10(Math.max(1, avgLibEnergy));
  if (resonanceBoostDbTotal > 0) {
    libraryDb += resonanceBoostDbTotal * 0.72;
  }
  libraryDb = Math.max(19.0, Math.min(88.0, Number(libraryDb.toFixed(1))));

  const libraryBandDb: Record<FreqBand, number> = {
    low: Math.max(
      18,
      Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.low * 0.25) - bonuses.floorDbReduction)
    ),
    mid: Math.max(
      18,
      Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.mid * 0.25) - bonuses.floorDbReduction)
    ),
    high: Math.max(
      18,
      Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.high * 0.25) - bonuses.floorDbReduction)
    ),
  };

  return {
    segments,
    heatmap,
    gridU: totalU,
    gridV: totalV,
    libraryDb,
    libraryBandDb,
    studioDb: Number(studioPeakDb.toFixed(1)),
    resonances,
    activeResonanceCount: resonances.filter((r) => r.active).length,
  };
}

export function calculateBudgetSpent(slots: WallSlotState[]): number {
  let spent = 0;
  for (const s of slots) {
    if (!s.locked) {
      spent += MATERIALS[s.material].cost;
    }
  }
  return spent;
}
