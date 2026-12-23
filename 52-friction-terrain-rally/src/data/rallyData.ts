import {
  LegId,
  ShockUpgradeTier,
  TerrainConfig,
  TerrainId,
  TireConfig,
  TireId,
  WeightConfig,
  WeightId,
} from '../types';

export const TERRAIN_ORDER: TerrainId[] = ['ice', 'mud', 'gravel', 'rubber'];
export const LEG_ORDER: LegId[] = ['ice', 'mud', 'gravel', 'rubber', 'endurance'];

export const TERRAINS: Record<TerrainId, TerrainConfig> = {
  ice: {
    id: 'ice',
    name: 'Ice Sheets',
    shortName: 'Ice',
    baseMu: 0.22,
    rollingDrag: 0.025,
    roughness: 0.28,
    hillAmp: 34,
    lengthMeters: 900,
    starTimes: [44, 34, 27],
    bgKey: 'bg_ice',
    texKey: 'tex_ice',
    accentColor: 0x38bdf8,
    crustColor: '#e0f7ff',
    crustBorderColor: '#0284c7',
    particleColors: [0xffffff, 0xbae6fd, 0x7dd3fc],
    badgeHex: '#0284c7',
    scienceTip: 'Ice has super low friction! Studded tires bite in, and extra weight boosts grip.',
  },
  mud: {
    id: 'mud',
    name: 'Wet Mud',
    shortName: 'Mud',
    baseMu: 0.36,
    rollingDrag: 0.145,
    roughness: 0.62,
    hillAmp: 46,
    lengthMeters: 900,
    starTimes: [48, 38, 30],
    bgKey: 'bg_mud',
    texKey: 'tex_mud',
    accentColor: 0xa16207,
    crustColor: '#784421',
    crustBorderColor: '#3f220e',
    particleColors: [0x6b3e1e, 0x4a2912, 0x8c562c],
    badgeHex: '#854d0e',
    scienceTip: 'Wet mud clogs slick tires and adds heavy drag. Knobby treads dig right through!',
  },
  gravel: {
    id: 'gravel',
    name: 'Gravel Roads',
    shortName: 'Gravel',
    baseMu: 0.58,
    rollingDrag: 0.085,
    roughness: 0.85,
    hillAmp: 56,
    lengthMeters: 950,
    starTimes: [45, 35, 28],
    bgKey: 'bg_gravel',
    texKey: 'tex_gravel',
    accentColor: 0xd97706,
    crustColor: '#e6c28b',
    crustBorderColor: '#8c5a2b',
    particleColors: [0xd6b27c, 0xa87d48, 0xf3e1c0],
    badgeHex: '#c2410c',
    scienceTip: 'Loose gravel kicks pebbles and bounces hard. Upgrade shocks to keep tires planted!',
  },
  rubber: {
    id: 'rubber',
    name: 'Rubber Tracks',
    shortName: 'Rubber',
    baseMu: 0.92,
    rollingDrag: 0.03,
    roughness: 0.16,
    hillAmp: 24,
    lengthMeters: 1050,
    starTimes: [40, 31, 24],
    bgKey: 'bg_rubber',
    texKey: 'tex_rubber',
    accentColor: 0xef4444,
    crustColor: '#374151',
    crustBorderColor: '#ef4444',
    particleColors: [0x1f2937, 0x4b5563, 0x9ca3af],
    badgeHex: '#dc2626',
    scienceTip: 'High-grip rubber rewards Smooth tires and Light cargo for maximum top speed!',
  },
};

export const ENDURANCE_CONFIG = {
  id: 'endurance' as const,
  name: 'Endurance Rally',
  shortName: 'Endurance',
  segmentMeters: 550, // 4 x 550 = 2200m nonstop across all 4 terrains!
  lengthMeters: 2200,
  starTimes: [105, 84, 68] as [number, number, number],
  badgeHex: '#7c3aed',
  scienceTip: 'All 4 terrains nonstop! Balance traction & rolling resistance for every surface.',
};

export const TIRES: Record<TireId, TireConfig> = {
  smooth: {
    id: 'smooth',
    name: 'Smooth Slick',
    shortName: 'Smooth',
    frameIndex: 0,
    muByTerrain: { ice: 0.14, mud: 0.22, gravel: 0.52, rubber: 1.06 },
    rollingDrag: 0.015,
    maxSpeedBonus: 1.16,
    accentHex: '#ef4444',
    desc: 'Fastest on Rubber; slides wildly on Ice & Mud!',
  },
  allterrain: {
    id: 'allterrain',
    name: 'All-Terrain',
    shortName: 'All-Terrain',
    frameIndex: 1,
    muByTerrain: { ice: 0.52, mud: 0.64, gravel: 0.80, rubber: 0.88 },
    rollingDrag: 0.048,
    maxSpeedBonus: 1.0,
    accentHex: '#64748b',
    desc: 'Balanced grip & speed across all 4 terrains.',
  },
  knobby: {
    id: 'knobby',
    name: 'Knobby Mud',
    shortName: 'Knobby',
    frameIndex: 2,
    muByTerrain: { ice: 0.44, mud: 0.92, gravel: 0.94, rubber: 0.72 },
    rollingDrag: 0.095,
    maxSpeedBonus: 0.91,
    accentHex: '#f97316',
    desc: 'Deep lugs grip Mud & Gravel; higher drag.',
  },
  studded: {
    id: 'studded',
    name: 'Studded Ice',
    shortName: 'Studded',
    frameIndex: 3,
    muByTerrain: { ice: 0.92, mud: 0.58, gravel: 0.74, rubber: 0.64 },
    rollingDrag: 0.088,
    maxSpeedBonus: 0.90,
    accentHex: '#0ea5e9',
    desc: 'Metal studs bite into Ice; noisy on Rubber.',
  },
};

export const TIRE_ORDER: TireId[] = ['smooth', 'allterrain', 'knobby', 'studded'];

export const WEIGHTS: Record<WeightId, WeightConfig> = {
  light: {
    id: 'light',
    name: 'Light Load',
    frameIndex: 0,
    mass: 1.0,
    slipperyGripBonus: 0.0,
    bounceMultiplier: 1.12,
    desc: 'Fastest accel, lighter grip on slick ice.',
  },
  medium: {
    id: 'medium',
    name: 'Medium Crate',
    frameIndex: 1,
    mass: 1.26,
    slipperyGripBonus: 0.14,
    bounceMultiplier: 1.0,
    desc: 'Steady balance of traction & acceleration.',
  },
  heavy: {
    id: 'heavy',
    name: 'Heavy Ballast',
    frameIndex: 2,
    mass: 1.56,
    slipperyGripBonus: 0.28,
    bounceMultiplier: 0.90,
    desc: 'High normal-force grip; slower climb & accel.',
  },
};

export const WEIGHT_ORDER: WeightId[] = ['light', 'medium', 'heavy'];

export const SHOCK_TIERS: ShockUpgradeTier[] = [
  {
    level: 1,
    name: 'Stock Springs',
    cost: 0,
    damping: 0.35,
    contactRetention: 0.62,
    desc: 'Basic springs. Bounces on rough gravel & mud.',
  },
  {
    level: 2,
    name: 'Twin-Tube Shocks',
    cost: 40,
    damping: 0.54,
    contactRetention: 0.76,
    desc: '+25% bump damping for steadier traction.',
  },
  {
    level: 3,
    name: 'Gas Coilovers',
    cost: 90,
    damping: 0.72,
    contactRetention: 0.88,
    desc: '+50% bump absorption & crisp crest landings.',
  },
  {
    level: 4,
    name: 'Pro Hydraulic Boosters',
    cost: 160,
    damping: 0.88,
    contactRetention: 0.96,
    desc: 'Max suspension! Tires stay glued over bumps.',
  },
];

export function getShockTier(level: number): ShockUpgradeTier {
  const idx = Math.max(0, Math.min(SHOCK_TIERS.length - 1, Math.floor(level) - 1));
  return SHOCK_TIERS[idx];
}

export function getLegLength(legId: LegId): number {
  return legId === 'endurance' ? ENDURANCE_CONFIG.lengthMeters : TERRAINS[legId].lengthMeters;
}

export function getLegName(legId: LegId): string {
  return legId === 'endurance' ? ENDURANCE_CONFIG.name : TERRAINS[legId].name;
}

export function getLegStarTimes(legId: LegId): [number, number, number] {
  return legId === 'endurance' ? ENDURANCE_CONFIG.starTimes : TERRAINS[legId].starTimes;
}

export function getLegScienceTip(legId: LegId): string {
  return legId === 'endurance' ? ENDURANCE_CONFIG.scienceTip : TERRAINS[legId].scienceTip;
}

export function getTerrainAtDistance(legId: LegId, meters: number): TerrainId {
  if (legId !== 'endurance') return legId;
  const idx = Math.min(
    TERRAIN_ORDER.length - 1,
    Math.max(0, Math.floor(meters / ENDURANCE_CONFIG.segmentMeters))
  );
  return TERRAIN_ORDER[idx];
}

/**
 * Compute effective friction coefficient (mu) for a given tire + weight + terrain.
 * Shows the physics of surface-tire pairing + weight normal-force assistance on slippery surfaces.
 */
export function computeEffectiveMu(
  terrainId: TerrainId,
  tireId: TireId,
  weightId: WeightId,
  onOil: boolean
): number {
  if (onOil) return 0.06;
  const tire = TIRES[tireId];
  const weight = WEIGHTS[weightId];
  const basePairMu = tire.muByTerrain[terrainId];
  // Extra weight increases normal force (N = mg), helping bite on low-friction surfaces
  const slipperiness = Math.max(0, 1 - basePairMu);
  const weightBonus = weight.slipperyGripBonus * (0.45 + 0.55 * slipperiness);
  return Math.min(1.08, Math.max(0.10, basePairMu + weightBonus));
}

/**
 * Compute effective rolling resistance for a tire + terrain + weight combo.
 */
export function computeRollingResistance(
  terrainId: TerrainId,
  tireId: TireId,
  weightId: WeightId
): number {
  const terrain = TERRAINS[terrainId];
  const tire = TIRES[tireId];
  const weight = WEIGHTS[weightId];
  // Studded tires drag extra on rubber; knobby tires drag less in mud than smooth tires bogging down
  let extra = 0;
  if (tireId === 'studded' && terrainId === 'rubber') extra = 0.055;
  if (tireId === 'smooth' && terrainId === 'mud') extra = 0.06;
  return (terrain.rollingDrag + tire.rollingDrag + extra) * (0.85 + 0.15 * weight.mass);
}

/**
 * Preview stats (0..1) for the Garage UI bars.
 */
export function computePreviewStats(
  legId: LegId,
  tireId: TireId,
  weightId: WeightId,
  shockLevel: number
): { traction: number; speed: number; stability: number; avgMu: number } {
  const terrains: TerrainId[] = legId === 'endurance' ? TERRAIN_ORDER : [legId];
  let sumMu = 0;
  let sumDrag = 0;
  for (const t of terrains) {
    sumMu += computeEffectiveMu(t, tireId, weightId, false);
    sumDrag += computeRollingResistance(t, tireId, weightId);
  }
  const avgMu = sumMu / terrains.length;
  const avgDrag = sumDrag / terrains.length;
  const tire = TIRES[tireId];
  const weight = WEIGHTS[weightId];
  const shock = getShockTier(shockLevel);

  const traction = Math.min(1, Math.max(0.08, avgMu / 1.05));
  const rawSpeed = (tire.maxSpeedBonus / (0.82 + 0.18 * weight.mass)) - avgDrag * 2.1;
  const speed = Math.min(1, Math.max(0.15, (rawSpeed - 0.35) / 0.80));
  const stability = Math.min(1, Math.max(0.2, shock.contactRetention * (0.92 + 0.08 * weight.mass)));

  return { traction, speed, stability, avgMu };
}
