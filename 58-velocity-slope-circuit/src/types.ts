export type ScreenState = 'title' | 'playing' | 'gameover';
export type RunStatus = 'planning' | 'running' | 'finished';
export type MedalTier = 'GOLD' | 'SILVER' | 'BRONZE' | 'NONE';
export type RunOutcome = 'clean_stop' | 'overshoot' | 'undershoot';

export interface StageConfig {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  targetDistance: number;       // meters to center of finish pad
  padHalfWidth: number;         // +- meters tolerance for clean stop
  barrierDistance: number;      // meters where foam barrier sits
  targetAccel: number;          // target positive acceleration slope (m/s^2)
  accelTolerance: number;       // +- m/s^2 for full slope credit
  baseMaxBrake: number;         // base max regenerative braking magnitude (m/s^2)
  wet: boolean;                 // Wet Tarmac rain condition
  frictionMultiplier: number;   // 1.0 dry, ~0.55-0.65 wet
  maxGraphTime: number;         // x-axis range on v(t) graph (s)
  maxGraphVel: number;          // y-axis range on v(t) graph (m/s)
  goldTimeLimit: number;        // fast stop bonus threshold (s)
  initialTuning: TuningParams;
}

export interface TuningParams {
  accel: number;       // positive slope a+ (m/s^2)
  brakeTime: number;   // time when regen braking begins (s)
  brakeDecel: number;  // desired braking magnitude |a-| (m/s^2)
}

export interface TelemetrySample {
  t: number;     // time (s)
  v: number;     // velocity (m/s)
  a: number;     // acceleration (m/s^2)
  j: number;     // jerk da/dt (m/s^3)
  x: number;     // displacement integral (m)
  braking: boolean;
}

export interface TrajectoryPlan {
  samples: TelemetrySample[];
  effectiveBrakeDecel: number;
  peakVelocity: number;
  stopTime: number;
  totalDistance: number;
  peakJerk: number;
  optimalBrakeTime: number; // optimal t_b for current accel & effective brake decel
}

export interface RunSummary {
  outcome: RunOutcome;
  medal: MedalTier;
  finalDistance: number;
  distanceError: number;
  accelSlope: number;
  slopeError: number;
  stopTime: number;
  peakVelocity: number;
  peakJerk: number;
  score: number;
  telemetryDataEarned: number;
  note: string;
}

export interface UpgradeDef {
  id: string;
  name: string;
  description: string;
  cost: number;
  regenBonus: number;       // +m/s^2 max regen braking
  wetGripBonus: number;     // +friction multiplier on wet tarmac
  jerkSmoothBonus: number;  // smoother torque ramp & stability score bonus
}

export interface SaveData {
  schemaVersion: number;
  telemetryData: number;
  totalScore: number;
  unlockedStage: number;
  stageMedals: Record<number, MedalTier>;
  purchasedUpgrades: string[];
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    stageId: number;
    runStatus: RunStatus;
    telemetryData: number;
    player: {
      x: number;
      v: number;
      a: number;
      j: number;
      t: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startFromTitle(): void;
  launchRun(): void;
  resetRun(): void;
  selectStage(stageId: number): void;
  setTuning(partial: Partial<TuningParams>): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: <T>(key: string, defaultValue?: T) => Promise<T>;
        set: (key: string, value: unknown) => Promise<void>;
        delete?: (key: string) => Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
