export type ScreenMode = 'title' | 'playing' | 'gameover';

export type SpeedMultiplier = 1 | 2 | 3;

export type GravityStatus = 'nominal' | 'low_g' | 'high_g' | 'critical_high_g';

export interface MissionConfig {
  id: number;
  code: string;
  name: string;
  targetAc: number; // m/s^2
  stabilizeSeconds: number;
  shuttleInterval: number; // base seconds at 1x
  breachChance: number;
}

export interface PodRuntime {
  index: number;
  baseAngle: number; // 0, PI/2, PI, 3*PI/2
  detached: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  trail: Array<{ x: number; y: number }>;
}

export interface BulkheadRuntime {
  index: number;
  baseAngle: number;
  breached: boolean;
  breachTimer: number;
}

export interface ShuttleRuntime {
  id: number;
  targetPodIndex: number;
  phase: 'approaching' | 'docked' | 'departing';
  progress: number;
  startAngle: number;
  startDist: number;
  x: number;
  y: number;
  rotation: number;
  deltaV: number;
  deltaR: number;
  dwellTimer: number;
}

export interface TelemetrySnapshot {
  screen: ScreenMode;
  missionIndex: number;
  missionCode: string;
  missionName: string;
  targetAc: number;
  tolerance: number;
  v: number;
  r: number;
  ac: number;
  tensionKN: number;
  omega: number;
  gravityStatus: GravityStatus;
  speedMultiplier: SpeedMultiplier;
  progress: number; // 0..1
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  missionsCleared: number;
  detachedCount: number;
  breachedCount: number;
  alarmActive: boolean;
  alertText: string;
  alertLevel: 'info' | 'warn' | 'danger' | '';
  gameoverReason: string;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    v: number;
    r: number;
    ac: number;
    targetAc: number;
    missionIndex: number;
    missionsCleared: number;
    speedMultiplier: SpeedMultiplier;
    detachedCount: number;
    breachedCount: number;
    player: { v: number; r: number; ac: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
  setParams(v: number, r: number): void;
  setSpeedMultiplier(mult: SpeedMultiplier): void;
  cutTether(): void;
  reconnectPods(): void;
  sealAllBulkheads(): void;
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
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string },
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
