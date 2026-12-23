import { LevelConfig, UpgradeKey, UpgradeState } from './types';

export const WORLD_W = 1280;
export const WORLD_H = 720;
export const LEFT_BANK_X = 152;
export const RIGHT_BANK_X = 1128;

export const BASE_FERRY_SPEED = 235;     // px/s at 100% throttle, tier 0
export const BASE_FUEL_BURN = 9.2;       // fuel units/sec at 100% throttle
export const IDLE_FUEL_BURN = 1.6;       // fuel units/sec when idling on river
export const BASE_TURN_RATE = 2.45;      // rad/s

export interface UpgradeSpec {
  key: UpgradeKey;
  title: string;
  desc: string;
  maxTier: number;
  costs: number[];
  statLabel: (tier: number) => string;
}

export const UPGRADE_CATALOG: UpgradeSpec[] = [
  {
    key: 'boiler',
    title: 'Steam Boiler',
    desc: 'Boosts max engine thrust (+16% per tier) to cut across heavy rapids.',
    maxTier: 4,
    costs: [45, 75, 115, 165],
    statLabel: (tier) => `${Math.round(getMaxFerrySpeed(tier))} kn`,
  },
  {
    key: 'condenser',
    title: 'Fuel Condenser',
    desc: 'Recovers steam pressure (-14% fuel burn per tier) for longer crossings.',
    maxTier: 4,
    costs: [40, 65, 100, 145],
    statLabel: (tier) => `${Math.round((1 - getFuelBurnMultiplier(tier)) * 100)}% saved`,
  },
  {
    key: 'rudder',
    title: 'Oak Rudder',
    desc: 'Sharpens helm turn rate (+18%) and reduces debris knockback.',
    maxTier: 4,
    costs: [35, 60, 95, 135],
    statLabel: (tier) => `${Math.round((1 + tier * 0.18) * 100)}% helm`,
  },
];

export function getMaxFerrySpeed(boilerTier: number): number {
  return BASE_FERRY_SPEED * (1 + boilerTier * 0.16);
}

export function getFuelBurnMultiplier(condenserTier: number): number {
  return Math.pow(0.86, condenserTier);
}

export function getTurnRate(rudderTier: number): number {
  return BASE_TURN_RATE * (1 + rudderTier * 0.18);
}

export function getDebrisResistance(rudderTier: number): number {
  return Math.pow(0.84, rudderTier);
}

export function getDefaultUpgrades(): UpgradeState {
  return { boiler: 0, condenser: 0, rudder: 0 };
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Willow Bend',
    subtitle: 'Steady southward current. Aim upstream to align your green Resultant arrow with the pier.',
    currentVx: 0,
    currentVy: 105,
    startY: 0.52,
    targetY: 0.52,
    dockTolerance: 58,
    fuelBudget: 100,
    logSpawnRate: 0.45,
    debrisRatio: 0.2,
    windCorridors: [],
    whirlpools: [],
    rocks: [
      { x: 640, y: 230, scale: 0.32 },
    ],
    baseReward: 55,
  },
  {
    id: 2,
    name: 'Timber Rapids',
    subtitle: 'Brisk current with drifting timber and a mid-channel whirlpool vortex.',
    currentVx: 0,
    currentVy: 145,
    startY: 0.56,
    targetY: 0.44,
    dockTolerance: 54,
    fuelBudget: 100,
    logSpawnRate: 0.72,
    debrisRatio: 0.35,
    windCorridors: [],
    whirlpools: [
      { x: 650, y: 390, radius: 112, swirlSpeed: 92, pullSpeed: 38, clockwise: true },
    ],
    rocks: [
      { x: 460, y: 210, scale: 0.30 },
      { x: 830, y: 520, scale: 0.33 },
    ],
    baseReward: 75,
  },
  {
    id: 3,
    name: 'Gale Narrows',
    subtitle: 'A crosswind air corridor cuts through mid-river, adding an extra southward gust vector!',
    currentVx: 0,
    currentVy: 155,
    startY: 0.50,
    targetY: 0.42,
    dockTolerance: 52,
    fuelBudget: 105,
    logSpawnRate: 0.68,
    debrisRatio: 0.35,
    windCorridors: [
      { xMin: 500, xMax: 780, vx: -32, vy: 85, label: 'CROSSWIND CORRIDOR' },
    ],
    whirlpools: [],
    rocks: [
      { x: 390, y: 470, scale: 0.30 },
      { x: 890, y: 250, scale: 0.32 },
    ],
    baseReward: 95,
  },
  {
    id: 4,
    name: 'Vortex Gorge',
    subtitle: 'Twin counter-rotating whirlpools bend the local water vectors mid-crossing.',
    currentVx: 0,
    currentVy: 180,
    startY: 0.58,
    targetY: 0.38,
    dockTolerance: 50,
    fuelBudget: 108,
    logSpawnRate: 0.82,
    debrisRatio: 0.42,
    windCorridors: [],
    whirlpools: [
      { x: 520, y: 310, radius: 115, swirlSpeed: 108, pullSpeed: 42, clockwise: true },
      { x: 775, y: 445, radius: 118, swirlSpeed: 112, pullSpeed: 44, clockwise: false },
    ],
    rocks: [
      { x: 645, y: 575, scale: 0.32 },
      { x: 650, y: 155, scale: 0.30 },
    ],
    baseReward: 115,
  },
  {
    id: 5,
    name: 'Tempest Strait',
    subtitle: 'Heavy rapids, shifting crosswind corridor, and swirling debris. Upgrade your boiler!',
    currentVx: 0,
    currentVy: 205,
    startY: 0.62,
    targetY: 0.36,
    dockTolerance: 48,
    fuelBudget: 112,
    logSpawnRate: 0.95,
    debrisRatio: 0.48,
    windCorridors: [
      { xMin: 430, xMax: 670, vx: -42, vy: 95, label: 'GALE CORRIDOR' },
    ],
    whirlpools: [
      { x: 820, y: 340, radius: 120, swirlSpeed: 118, pullSpeed: 46, clockwise: true },
    ],
    rocks: [
      { x: 360, y: 270, scale: 0.31 },
      { x: 700, y: 540, scale: 0.33 },
    ],
    baseReward: 140,
  },
  {
    id: 6,
    name: 'Grand Cataract',
    subtitle: 'Raging cataract current with dual vortexes and a headwind air corridor. Master the vectors!',
    currentVx: 0,
    currentVy: 235,
    startY: 0.64,
    targetY: 0.34,
    dockTolerance: 46,
    fuelBudget: 116,
    logSpawnRate: 1.08,
    debrisRatio: 0.5,
    windCorridors: [
      { xMin: 560, xMax: 830, vx: -52, vy: 100, label: 'CATARACT GALE' },
    ],
    whirlpools: [
      { x: 460, y: 380, radius: 116, swirlSpeed: 125, pullSpeed: 48, clockwise: false },
      { x: 880, y: 290, radius: 116, swirlSpeed: 125, pullSpeed: 48, clockwise: true },
    ],
    rocks: [
      { x: 660, y: 210, scale: 0.31 },
      { x: 640, y: 530, scale: 0.32 },
    ],
    baseReward: 180,
  },
];
