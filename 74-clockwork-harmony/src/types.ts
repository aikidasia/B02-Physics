export type ScreenName = 'title' | 'playing' | 'levelselect' | 'gameover';

export interface BobOption {
  id: number;
  name: string;
  shortLabel: string;
  massKg: number;
  frameIndex: number;
  scale: number;
  accentColor: number;
  timbreDetune: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  colony: string;
  gravity: number;        // m/s^2
  minLength: number;      // meters
  maxLength: number;      // meters
  initialLength: number;  // meters (deliberately out of tune)
  initialBobId: number;   // 0, 1, or 2
  toleranceSec: number;   // |T - 1.000| <= toleranceSec counts as in-sync
  jamThresholdSec: number;// |T - 1.000| > jamThresholdSec during test triggers Gear Lockup
  hasBlackout: boolean;
  blackoutIntervalSec: number;
  blackoutDurationSec: number;
  windowTint: number;     // Subtle tint on sky/atmosphere cues
  ambientBadgeColor: number;
  horologistNote: string;
}

export interface LevelRecord {
  stars: number;
  bestErrorMs: number;
  bestScore: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  totalScore: number;
  muted: boolean;
  records: Record<number, LevelRecord>;
}

export interface GameRuntimeState {
  screen: ScreenName;
  score: number;
  lives: number;
  levelIndex: number;
  levelName: string;
  gravity: number;
  rodLength: number;
  targetLength: number;
  bobMassKg: number;
  periodSec: number;
  periodErrorSec: number;
  calibrating: boolean;
  beatsLocked: number;
  gearLockedUp: boolean;
  blackoutActive: boolean;
  levelComplete: boolean;
  player: {
    x: number;
    y: number;
    bobId: number;
  };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setLength?(meters: number): void;
  setBob?(bobId: number): void;
  engageCalibration?(): void;
  startLevel?(index: number): void;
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
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
