export type TerrainId = 'ice' | 'mud' | 'gravel' | 'rubber';
export type LegId = TerrainId | 'endurance';
export type TireId = 'smooth' | 'allterrain' | 'knobby' | 'studded';
export type WeightId = 'light' | 'medium' | 'heavy';

export interface TerrainConfig {
  id: TerrainId;
  name: string;
  shortName: string;
  baseMu: number;
  rollingDrag: number;
  roughness: number;
  hillAmp: number;
  lengthMeters: number;
  starTimes: [number, number, number]; // [1-star, 2-star, 3-star] in seconds
  bgKey: string;
  texKey: string;
  accentColor: number;
  crustColor: string;
  crustBorderColor: string;
  particleColors: number[];
  badgeHex: string;
  scienceTip: string;
}

export interface TireConfig {
  id: TireId;
  name: string;
  shortName: string;
  frameIndex: number; // 0..3 in wheels_sheet_4x1
  muByTerrain: Record<TerrainId, number>;
  rollingDrag: number; // extra rolling resistance
  maxSpeedBonus: number;
  accentHex: string;
  desc: string;
}

export interface WeightConfig {
  id: WeightId;
  name: string;
  frameIndex: number; // 0..2 in cargo_sheet_4x1
  mass: number; // 1.0, 1.35, 1.75
  slipperyGripBonus: number; // normal-force traction bonus on low-mu surfaces
  bounceMultiplier: number;
  desc: string;
}

export interface ShockUpgradeTier {
  level: number;
  name: string;
  cost: number;
  damping: number; // 0.35 -> 0.88 bump absorption
  contactRetention: number; // keeps wheels planted over bumps
  desc: string;
}

export interface OilPatch {
  xMeters: number;
  widthMeters: number;
  triggered: boolean;
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  shockLevel: number; // 1..4
  selectedLeg: LegId;
  selectedTire: TireId;
  selectedWeight: WeightId;
  starsByLeg: Record<LegId, number>;
  bestTimeByLeg: Partial<Record<LegId, number>>;
  muted: boolean;
}

export interface RunSummary {
  legId: LegId;
  tireId: TireId;
  weightId: WeightId;
  timeSeconds: number;
  stars: number;
  coinsEarned: number;
  isNewBest: boolean;
  avgMu: number;
  maxSpeedKmh: number;
  oilHits: number;
  airTimeSeconds: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'garage' | 'playing' | 'gameover';
    score: number;
    lives: number;
    leg: LegId;
    terrain: TerrainId;
    speedKmh: number;
    mu: number;
    progress: number;
    time: number;
    coins: number;
    shockLevel: number;
    tire: TireId;
    weight: WeightId;
    onOil: boolean;
    player: { x: number; y: number; vx: number; vy: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setConfig?(tire: TireId, weight: WeightId, leg?: LegId): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void | Promise<Record<string, unknown> | unknown | void>,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown | null): void;
      };
    };
  }
}
