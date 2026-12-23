export type GameScreen = 'title' | 'playing' | 'shop' | 'gameover' | 'victory';

export type UpgradeKey = 'boiler' | 'condenser' | 'rudder';

export interface UpgradeState {
  boiler: number;    // 0..4 — Top boat thrust speed
  condenser: number; // 0..4 — Fuel efficiency
  rudder: number;    // 0..4 — Helm turn rate & debris stability
}

export interface SaveData {
  gold: number;
  score: number;
  bestScore: number;
  highestLevel: number;
  upgrades: UpgradeState;
  muted: boolean;
}

export interface WindCorridor {
  xMin: number;
  xMax: number;
  vx: number;
  vy: number;
  label: string;
}

export interface WhirlpoolSpec {
  x: number;
  y: number;
  radius: number;
  swirlSpeed: number;
  pullSpeed: number;
  clockwise: boolean;
}

export interface RockSpec {
  x: number;
  y: number;
  scale: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  currentVx: number;
  currentVy: number;        // Positive = flowing downward (North to South)
  startY: number;           // Normalized 0..1 of river height
  targetY: number;          // Normalized 0..1 of river height
  dockTolerance: number;    // Vertical half-height of rescue pier landing zone
  fuelBudget: number;
  logSpawnRate: number;     // Logs per second
  debrisRatio: number;      // 0..1 fraction that are larger driftwood crates
  windCorridors: WindCorridor[];
  whirlpools: WhirlpoolSpec[];
  rocks: RockSpec[];
  baseReward: number;
}

export interface FerryTelemetry {
  x: number;
  y: number;
  headingDeg: number;
  throttle: number;
  fuel: number;
  maxFuel: number;
  boatSpeed: number;
  currentSpeed: number;
  resultantSpeed: number;
  inWind: boolean;
  inWhirlpool: boolean;
  hullHits: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    levelIndex: number;
    levelName: string;
    score: number;
    gold: number;
    lives: number;
    fuel: number;
    player: {
      x: number;
      y: number;
      heading: number;
      throttle: number;
      vx: number;
      vy: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCrossing?(levelIndex?: number): void;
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
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}
