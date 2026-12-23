export type ScreenMode = 'title' | 'playing' | 'gameover';

export type FbdDisplayMode = 'values' | 'symbols' | 'off';

export type SimPhase =
  | 'ready'
  | 'lifting'
  | 'stalled'
  | 'snapped'
  | 'runaway_down'
  | 'runaway_up'
  | 'success';

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  slabMassKg: number;
  initialAngleDeg: number;
  angleAdjustable: boolean;
  minAngleDeg: number;
  maxAngleDeg: number;
  muLower: number;
  muUpper: number; // Same as muLower unless upper track is wet
  wetLower: boolean;
  wetUpper: boolean;
  initialCounterweightKg: number;
  maxSafeAccel: number; // m/s^2 upper bound for smooth lift
  rewardCredits: number;
  hint: string;
}

export interface WinchTier {
  tier: number;
  name: string;
  shortName: string;
  maxTensionN: number;
  cost: number;
  description: string;
}

export interface PhysicsSnapshot {
  g: number;
  slabMassKg: number;
  counterweightKg: number;
  angleDeg: number;
  angleRad: number;
  mu: number;
  gravityN: number; // mg
  gravityParallelN: number; // mg sin(theta)
  normalN: number; // mg cos(theta)
  maxFrictionN: number; // mu * N
  frictionN: number; // signed: positive uphill, negative downhill
  counterweightN: number; // M_c * g
  tensionN: number; // cable tension T
  netForceN: number; // net driving force along incline (+ uphill, - downhill)
  accelMs2: number; // signed acceleration along incline (+ uphill, - downhill)
  motionIntent: 'uphill' | 'downhill' | 'static';
  exceedsWinch: boolean;
  overspeed: boolean;
  safeLift: boolean;
}

export interface SaveData {
  schemaVersion: number;
  credits: number;
  winchTier: number;
  currentLevelIndex: number;
  highestUnlockedLevel: number;
  totalCompleted: number;
  muted: boolean;
  fbdMode: FbdDisplayMode;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    level: number;
    phase: SimPhase;
    credits: number;
    winchTier: number;
    counterweightKg: number;
    angleDeg: number;
    tensionN: number;
    maxTensionN: number;
    netForceN: number;
    accelMs2: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setCounterweight(kg: number): void;
  setAngle(deg: number): void;
  releaseBrake(): void;
  resetAttempt(): void;
  loadLevel(index: number): void;
  buyWinch(tier: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          provider: () => Record<string, unknown> | null,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
