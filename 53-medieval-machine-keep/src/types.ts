export type MachineMode =
  | 'lever'
  | 'pulley'
  | 'ramp_wedge'
  | 'compound_lever_pulley'
  | 'grand_keep';

export interface LevelConfig {
  id: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  machineMode: MachineMode;
  blockWeight: number; // Output force required (Units)
  crewCount: number; // Builders available (1 Unit input force each)
  timeLimit: number; // Shifting foundation timer in seconds
  targetHeightRatio: number; // Visual height on the castle keep wall (0..1)
  // Initial settings
  initialFulcrumIndex?: number; // 0..6 (for lever modes)
  initialPulleyLevel?: number; // 0 = 1x fixed, 1 = 2x, 2 = 4x, 3 = 6x
  initialRampIndex?: number; // 0..3 => MA 1.5, 2.0, 3.0, 4.0
  needsWedge?: boolean;
  // Optimal hint targets for Master Blueprint powerup
  optimalFulcrumIndex?: number;
  optimalPulleyLevel?: number;
  optimalRampIndex?: number;
  optimalWedge?: boolean;
  hintText: string;
}

export interface ContraptionMetrics {
  ma: number;
  leverMA: number;
  pulleyMA: number;
  rampMA: number;
  wedgeBonus: number;
  requiredEffort: number;
  availableCrew: number;
  distanceMultiplier: number;
  canLift: boolean;
  wedgeMissing: boolean;
  formulaText: string;
}

export interface SaveData {
  unlockedLevel: number;
  bestScore: number;
  starsByLevel: Record<number, number>;
  muted: boolean;
}

export interface GameHandleState {
  screen: 'title' | 'playing' | 'levelcomplete' | 'victory' | 'gameover';
  level: number;
  score: number;
  lives: number;
  timeRemaining: number;
  ma: number;
  canLift: boolean;
  isSimulating: boolean;
  blueprintsLeft: number;
  player: {
    x: number;
    y: number;
    crewCount: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  triggerHeave?(): void;
  useBlueprint?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
