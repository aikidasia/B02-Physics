export type ScreenState = 'title' | 'playing' | 'levelclear' | 'gameover';

export type ThrottleTier = -2 | -1 | 0 | 1 | 2;

export interface Waypoint {
  t: number; // seconds
  x: number; // meters (0..20)
  hint?: string;
}

export interface BoostSpawn {
  id: string;
  x: number; // meters along track
  tStart: number; // when it appears on track
  tEnd: number; // when it expires
  collected?: boolean;
}

export interface LevelConfig {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  duration: number; // total graph seconds
  tolerance: number; // meters (+/-)
  startBoostCharges: number;
  waypoints: Waypoint[];
  boostSpawns: BoostSpawn[];
  showSlopeHints: boolean;
}

export interface SavedProgress {
  unlockedLevel: number;
  highScore: number;
  bestAccuracy: Record<number, number>;
  bestRank: Record<number, string>;
}

export interface PlayerSnapshot {
  x: number;
  velocity: number;
  throttleTier: ThrottleTier;
  boostCharges: number;
  boostTimer: number;
  onTrack: boolean;
  deviation: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  level: number;
  levelTitle: string;
  time: number;
  duration: number;
  accuracy: number;
  glitchIntensity: number;
  vertexHits: number;
  vertexTotal: number;
  player: PlayerSnapshot;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelIndex?: number): void;
  setThrottle?(tier: ThrottleTier): void;
  triggerBoost?(): void;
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
          cb: (reason: string) => unknown,
          options?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls(controls: Record<string, unknown> | null): void;
      };
    };
  }
}
