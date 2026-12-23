export type WorldId = 'moon' | 'mars' | 'earth';
export type MassPreset = 'light' | 'medium' | 'heavy';
export type ChutePreset = 'none' | 'small' | 'medium' | 'large';
export type GameScreen = 'title' | 'prep' | 'playing' | 'result';
export type DropOutcome = 'flying' | 'bouncing' | 'success' | 'off_target' | 'crashed';
export type ChuteState = 'stowed' | 'deploying' | 'open' | 'limp_vacuum' | 'damaged';

export interface WorldConfig {
  id: WorldId;
  name: string;
  subtitle: string;
  gravity: number; // m/s^2
  airDensity: number; // kg/m^3 effective drag density
  bgKey: string;
  brief: string;
  padHalfWidth: number; // meters
  debrisCount: number;
  skyTopColor: number;
  dustColor: number;
  windStrength: number; // m/s^2 subtle crosswind
}

export const WORLDS: Record<WorldId, WorldConfig> = {
  moon: {
    id: 'moon',
    name: 'MOON',
    subtitle: 'Lunar Craters',
    gravity: 1.62,
    airDensity: 0.0,
    bgKey: 'bg_moon',
    brief: 'VACUUM (ρ = 0.00): Zero air drag! Feathers & boulders fall identically — parachutes do nothing. Rely on retro-thrusters!',
    padHalfWidth: 26,
    debrisCount: 3,
    skyTopColor: 0x05070e,
    dustColor: 0xcbd5e1,
    windStrength: 0,
  },
  mars: {
    id: 'mars',
    name: 'MARS',
    subtitle: 'Martian Canyons',
    gravity: 3.71,
    airDensity: 0.22,
    bgKey: 'bg_mars',
    brief: 'THIN ATMOSPHERE (ρ = 0.22): Low air drag. Use a large canopy plus a final retro-thruster burn for safe touchdown.',
    padHalfWidth: 24,
    debrisCount: 4,
    skyTopColor: 0x2a1d3d,
    dustColor: 0xd97746,
    windStrength: 0.25,
  },
  earth: {
    id: 'earth',
    name: 'EARTH',
    subtitle: 'Alpine Mountain Base',
    gravity: 9.81,
    airDensity: 1.22,
    bgKey: 'bg_earth',
    brief: 'DENSE ATMOSPHERE (ρ = 1.22): Strong air drag! Match canopy area to pod mass to hit safe terminal velocity quickly.',
    padHalfWidth: 22,
    debrisCount: 4,
    skyTopColor: 0x0b2a5b,
    dustColor: 0x94a3b8,
    windStrength: 0.45,
  },
};

export const MASS_PRESETS: Record<MassPreset, { label: string; kg: number }> = {
  light: { label: 'LIGHT', kg: 120 },
  medium: { label: 'MEDIUM', kg: 220 },
  heavy: { label: 'HEAVY', kg: 360 },
};

export const CHUTE_PRESETS: Record<ChutePreset, { label: string; area: number; scale: number }> = {
  none: { label: 'NONE', area: 0, scale: 0 },
  small: { label: 'SMALL', area: 18, scale: 0.72 },
  medium: { label: 'MEDIUM', area: 42, scale: 0.96 },
  large: { label: 'LARGE', area: 80, scale: 1.22 },
};

export const HULL_UPGRADES = [
  { level: 1, maxImpactSpeed: 8.0, cost: 0 },
  { level: 2, maxImpactSpeed: 10.5, cost: 120 },
  { level: 3, maxImpactSpeed: 13.0, cost: 260 },
  { level: 4, maxImpactSpeed: 16.0, cost: 450 },
];

export const THRUSTER_UPGRADES = [
  { level: 1, thrustN: 2000, fuelSeconds: 8.5, cost: 0 },
  { level: 2, thrustN: 2600, fuelSeconds: 11.0, cost: 120 },
  { level: 3, thrustN: 3300, fuelSeconds: 13.5, cost: 260 },
  { level: 4, thrustN: 4200, fuelSeconds: 16.5, cost: 450 },
];

export interface AgencyRank {
  minStreak: number;
  title: string;
}

export const AGENCY_RANKS: AgencyRank[] = [
  { minStreak: 0, title: 'ORBITAL INTERN' },
  { minStreak: 1, title: 'DROP TECHNICIAN' },
  { minStreak: 3, title: 'TRAJECTORY SPECIALIST' },
  { minStreak: 5, title: 'ATMOSPHERIC PILOT' },
  { minStreak: 8, title: 'MASTER DROP ENGINEER' },
  { minStreak: 12, title: 'GALACTIC AGENCY DIRECTOR' },
];

export function getAgencyRank(streak: number): string {
  let title = AGENCY_RANKS[0].title;
  for (const r of AGENCY_RANKS) {
    if (streak >= r.minStreak) title = r.title;
  }
  return title;
}

export interface SaveData {
  schemaVersion: number;
  credits: number;
  highScore: number;
  bestStreak: number;
  hullLevel: number;
  thrusterLevel: number;
  completedWorlds: WorldId[];
  muted: boolean;
}

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  credits: 0,
  highScore: 0,
  bestStreak: 0,
  hullLevel: 1,
  thrusterLevel: 1,
  completedWorlds: [],
  muted: false,
};

export interface DropConfig {
  worldId: WorldId;
  massPreset: MassPreset;
  chutePreset: ChutePreset;
  hullLevel: number;
  thrusterLevel: number;
}

export interface DebrisItem {
  id: number;
  x: number; // meters
  altitude: number; // meters
  vx: number; // m/s
  vy: number; // m/s downward
  radius: number; // meters
  angle: number;
  spin: number;
  hit: boolean;
}

export interface DropResult {
  outcome: 'success' | 'off_target' | 'crashed';
  impactSpeed: number;
  hullLimit: number;
  distanceFromCenter: number;
  elapsedTime: number;
  fuelRemainingPct: number;
  baseScore: number;
  accuracyBonus: number;
  speedBonus: number;
  fuelBonus: number;
  multiplier: number;
  totalScore: number;
  creditsEarned: number;
  tip: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    streak: number;
    credits: number;
    world: WorldId;
    player: {
      x: number;
      altitude: number;
      vx: number;
      vy: number;
      fuel: number;
      chuteState: ChuteState;
      outcome: DropOutcome;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  launchDrop(): void;
  selectWorld(world: WorldId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string },
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
