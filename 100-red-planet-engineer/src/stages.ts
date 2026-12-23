import { StageConfig } from './types';

export const STAGES: StageConfig[] = [
  {
    id: 0,
    name: 'Stage 1: Canyon Approach',
    shortName: 'STG 1: CANYON APPROACH',
    lengthPx: 3000,
    startX: 180,
    sampleRockX: 2740,
    boulders: [
      { x: 1120, radius: 22, scale: 0.24 },
      { x: 1960, radius: 26, scale: 0.28 },
    ],
    baseDust: 0.14,
    windShearMax: 0,
    dayTempC: 12,
    nightTempC: -42,
    dayCycleRate: 0.0045,
    startTimeOfDay: 0.22,
    targetMirrorDeg: 14,
    targetFocalPct: 68,
    hasThermalFaultEvent: false,
    briefing: 'Test wheel torque on canyon slopes, monitor solar power, and focus the laser spectrometer on Target Rock #1.',
  },
  {
    id: 1,
    name: 'Stage 2: Freezing Night Basin',
    shortName: 'STG 2: FREEZING NIGHT BASIN',
    lengthPx: 3400,
    startX: 180,
    sampleRockX: 3120,
    boulders: [
      { x: 960, radius: 24, scale: 0.26 },
      { x: 2280, radius: 28, scale: 0.30 },
    ],
    baseDust: 0.24,
    windShearMax: 45,
    dayTempC: -8,
    nightTempC: -88,
    dayCycleRate: 0.0085,
    startTimeOfDay: 0.56, // Dusk descending into freezing Martian night
    targetMirrorDeg: -18,
    targetFocalPct: 76,
    hasThermalFaultEvent: true,
    briefing: 'Survive −88°C night temperatures using thermal heaters. Prepare for emergency chassis tilt if heater bus faults!',
  },
  {
    id: 2,
    name: 'Stage 3: Crater Ridge & Boulder Field',
    shortName: 'STG 3: CRATER RIDGE',
    lengthPx: 3800,
    startX: 180,
    sampleRockX: 3500,
    boulders: [
      { x: 820, radius: 28, scale: 0.30 },
      { x: 1310, radius: 34, scale: 0.36 },
      { x: 1790, radius: 32, scale: 0.34 },
      { x: 2240, radius: 36, scale: 0.38 },
      { x: 2740, radius: 33, scale: 0.35 },
      { x: 3100, radius: 30, scale: 0.32 },
    ],
    baseDust: 0.42,
    windShearMax: 210,
    dayTempC: -18,
    nightTempC: -72,
    dayCycleRate: 0.0055,
    startTimeOfDay: 0.30,
    targetMirrorDeg: 22,
    targetFocalPct: 84,
    hasThermalFaultEvent: false,
    briefing: 'Engage LOW GEAR to crawl steep crater ramps, clear the boulder field, and overcome high-altitude wind shear.',
  },
];

/**
 * Deterministic continuous Martian terrain heightfield y(x) in world pixels.
 * Larger y is lower on screen (Phaser screen coords, baseline around 520).
 */
export function getTerrainY(stageId: number, x: number): number {
  const base = 520;
  // Flat launchpad near start and flat scan pad near sample rock
  const stg = STAGES[stageId] ?? STAGES[0];
  const sampleDist = Math.abs(x - stg.sampleRockX);
  const sampleFlat = sampleDist < 180 ? Math.max(0, 1 - sampleDist / 180) : 0;
  const startFlat = x < 280 ? Math.max(0, 1 - Math.max(0, x - 120) / 160) : 0;

  let rawY = base;

  if (stageId === 0) {
    // Stage 1: Canyon Approach — gentle rolling canyon slopes (up to ~16 deg)
    rawY =
      base -
      x * 0.055 +
      Math.sin(x * 0.0042) * 38 +
      Math.sin(x * 0.0095 + 1.1) * 18 +
      Math.cos(x * 0.0021) * 24;
  } else if (stageId === 1) {
    // Stage 2: Freezing Night Basin — descends into a deep crater basin then climbs out
    const basin = Math.exp(-Math.pow((x - 1650) / 680, 2)) * 175;
    rawY =
      base -
      40 +
      basin +
      Math.sin(x * 0.0055) * 32 +
      Math.sin(x * 0.012 + 0.5) * 14;
  } else {
    // Stage 3: Crater Ridge & Boulder Field — steep ascents up to ~26 deg
    const ridgeClimb = -Math.max(0, x - 350) * 0.145;
    const steps =
      Math.sin(x * 0.0068) * 52 +
      Math.sin(x * 0.0155 + 0.7) * 22 +
      Math.cos(x * 0.0034) * 34;
    rawY = base + 90 + ridgeClimb + steps;
  }

  // Smoothly flatten launch area and target rock pad
  if (startFlat > 0) {
    const startTarget = base;
    rawY = rawY * (1 - startFlat) + startTarget * startFlat;
  }
  if (sampleFlat > 0) {
    const rockAnchor = getRawAnchorY(stageId, stg.sampleRockX);
    rawY = rawY * (1 - sampleFlat * 0.85) + rockAnchor * (sampleFlat * 0.85);
  }

  return rawY;
}

function getRawAnchorY(stageId: number, x: number): number {
  const base = 520;
  if (stageId === 0) return base - x * 0.055;
  if (stageId === 1) return base - 40;
  return base + 90 - Math.max(0, x - 350) * 0.145;
}

/**
 * Analytical terrain slope angle theta in radians.
 * Positive theta means UPHILL when driving right (dy/dx < 0 in screen Y).
 */
export function getTerrainSlopeRad(stageId: number, x: number): number {
  const dx = 4;
  const y1 = getTerrainY(stageId, x - dx);
  const y2 = getTerrainY(stageId, x + dx);
  // Uphill to the right means y2 < y1 => -(y2 - y1) / (2*dx) > 0
  return Math.atan2(-(y2 - y1), 2 * dx);
}
