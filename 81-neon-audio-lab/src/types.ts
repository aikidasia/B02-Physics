export type MediumId = 'air' | 'water' | 'steel' | 'vacuum';

export type ScreenMode = 'title' | 'playing' | 'level_complete' | 'library' | 'gameover';

export type SampleCategory = 'wildlife' | 'instrument';

export type TimbreKind =
  | 'owl'
  | 'cello'
  | 'whale'
  | 'flute'
  | 'glass_harp'
  | 'frog'
  | 'synth_bass'
  | 'wolf';

export interface MediumConfig {
  id: MediumId;
  label: string;
  shortLabel: string;
  speedMs: number; // Real-world speed of sound in m/s
  visualSpeedPx: number; // Normalized pulse speed across chamber
  colorHex: number;
  colorCss: string;
  description: string;
}

export interface LevelSpec {
  id: number;
  sampleKey: string;
  name: string;
  category: SampleCategory;
  iconFrame: number; // Frame index in sample_icons_4x2 (0..7)
  timbre: TimbreKind;
  targetFreq: number; // Hz (110..880)
  targetAmp: number; // 10..100 (dB display / % amplitude)
  targetMedium: MediumId; // Never 'vacuum' for solvable levels
  freqTolerance: number; // Hz tolerance
  ampTolerance: number; // % tolerance
  hiddenMedium: boolean; // True on Odd Echo levels (5..8)
  harmonic2: number; // Secondary harmonic ratio for wave shape
  harmonic3: number; // Tertiary harmonic ratio for wave shape
  startFreq: number;
  startAmp: number;
  startMedium: MediumId;
  brief: string;
  scienceFact: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedSamples: string[];
  highestLevel: number;
  highScore: number;
}

export interface PlayerControlState {
  frequency: number;
  amplitude: number;
  medium: MediumId;
  monitorOn: boolean;
  matchPercent: number;
  wrongAttempts: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  level: number;
  totalLevels: number;
  unlockedCount: number;
  player: PlayerControlState;
  target: {
    name: string;
    frequency: number;
    amplitude: number;
    medium: MediumId;
    hiddenMedium: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  setControls?: (freq?: number, amp?: number, medium?: MediumId) => void;
  submitMatch?: () => void;
  openLibrary?: (open: boolean) => void;
  nextLevel?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
