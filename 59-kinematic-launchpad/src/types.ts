export type GameScreen = 'title' | 'playing' | 'gameover';

export type FlightPhase = 'aiming' | 'launched' | 'docked' | 'falling_miss';

export interface SteamVentConfig {
  id: string;
  heightM: number;
  side: 'left' | 'right';
  periodS: number;
  phaseOffsetS: number;
  telegraphS: number;
  puffS: number;
  gustDv: number; // vertical velocity perturbation (m/s)
  gustDx: number; // horizontal push (pixels)
}

export interface ElevatorConfig {
  amplitudePx: number;
  periodS: number;
  phaseOffsetRad: number;
  widthPx: number;
  showGhost: boolean;
}

export interface ShaftLevel {
  index: number;
  code: string;
  name: string;
  targetHeightM: number;
  defaultV0: number;
  defaultABoost: number;
  elevator: ElevatorConfig;
  vents: SteamVentConfig[];
  hint: string;
}

export interface LaunchParams {
  v0: number;
  aBoost: number;
}

export interface KinematicsPreview {
  v0: number;
  aBoost: number;
  aNet: number;
  tApex: number;
  apexHeightM: number;
}

export interface DockResult {
  rank: 'APEX PERFECT' | 'GREAT DOCK' | 'GOOD DOCK';
  multiplier: number;
  impactSpeed: number;
  baseScore: number;
  totalAward: number;
  stars: 1 | 2 | 3;
  isFinalShaft: boolean;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  bestScore: number;
  levelBest: Record<number, { score: number; stars: number; bestMult: number }>;
  muted: boolean;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  levelIndex: number;
  phase: FlightPhase;
  v0: number;
  aBoost: number;
  apexHeightM: number;
  targetHeightM: number;
  player: {
    yM: number;
    v: number;
    xOffsetPx: number;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setParams(v0: number, aBoost: number): void;
  launch(): void;
  retry(): void;
  selectLevel(index: number): void;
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
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
