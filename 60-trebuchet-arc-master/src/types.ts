export type ScreenState = 'title' | 'playing' | 'level_complete' | 'gameover';

export interface WallConfig {
  x: number;
  width: number;
  topY: number;
  bottomY: number;
  hasBattlements?: boolean;
}

export interface ElevatorConfig {
  x: number;
  width: number;
  minTopY: number; // highest point (smaller Y in screen coords)
  maxTopY: number; // lowest point (larger Y in screen coords)
  periodSec: number;
  phaseOffset?: number;
}

export interface RockSpawnerConfig {
  x: number;
  intervalSec: number;
  initialDelaySec: number;
  fallSpeed: number; // px/s initial downward speed
  radius: number;
}

export interface RaftConfig {
  startX: number;
  minX: number;
  maxX: number;
  deckY: number; // Y coordinate of the flat landing deck
  speed: number; // px/s (0 = stationary)
  width: number; // landing deck width in px
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  hint: string;
  insight: string;
  defaultAngle: number;
  defaultSpeed: number;
  waterY: number;
  waterStartX: number;
  walls: WallConfig[];
  elevator?: ElevatorConfig;
  rockSpawners?: RockSpawnerConfig[];
  raft: RaftConfig;
}

export interface ProjectileSnapshot {
  active: boolean;
  x: number;
  y: number;
  vx: number; // m/s
  vy: number; // m/s (positive = upward)
  flightTime: number; // seconds
  deflected: boolean;
}

export interface TelemetryData {
  levelIndex: number;
  levelCount: number;
  levelName: string;
  hint: string;
  score: number;
  shots: number;
  angleDeg: number;
  speed: number;
  vx: number;
  vy: number;
  flightTime: number;
  inFlight: boolean;
  showLiveVectors: boolean;
  showCompArc: boolean;
  releaseToLaunch: boolean;
}

export interface LevelResultData {
  levelIndex: number;
  isFinalLevel: boolean;
  levelScore: number;
  totalScore: number;
  flightTime: number;
  insight: string;
  angleDeg: number;
  speed: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    level: number;
    shots: number;
    angle: number;
    speed: number;
    vx: number;
    vy: number;
    inFlight: boolean;
    player: { x: number; y: number };
    raft: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  launch(): void;
  resetShot(): void;
  setAngle(deg: number): void;
  setSpeed(speed: number): void;
  loadLevel(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null>;
        setItem?(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
