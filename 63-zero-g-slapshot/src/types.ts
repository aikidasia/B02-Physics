export type GameScreen = 'title' | 'playing' | 'upgrade' | 'gameover' | 'victory';

export type UpgradeId = 'gyros' | 'stabilizers' | 'nozzles';

export interface UpgradeLevels {
  gyros: number;
  stabilizers: number;
  nozzles: number;
}

export interface WallDef {
  x: number;
  y: number;
  w: number;
  h: number;
  isBumper?: boolean;
}

export interface BumperDef {
  x: number;
  y: number;
  radius: number;
}

export interface BayDef {
  x: number;
  y: number;
  radius: number;
}

export interface PuckDef {
  x: number;
  y: number;
}

export interface LevelDef {
  id: number;
  name: string;
  tip: string;
  timeLimit: number;
  parPulses: number;
  playerStart: { x: number; y: number };
  walls: WallDef[];
  bumpers: BumperDef[];
  bays: BayDef[];
  pucks: PuckDef[];
}

export interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface BodyEntity {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  angle: number;
  targetAngle: number;
  locked: boolean;
  lockedBayIndex: number;
  tooFastCooldown: number;
  trail: TrailPoint[];
}

export interface PhysicsEvent {
  type: 'wall' | 'bumper' | 'puck_hit' | 'deliver' | 'too_fast';
  x: number;
  y: number;
  intensity: number;
  entityId?: string;
  bayIndex?: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  level: number;
  totalLevels: number;
  score: number;
  highScore: number;
  lives: number;
  timeLeft: number;
  scrambleActive: boolean;
  pucksDelivered: number;
  pucksTotal: number;
  pulsesUsed: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    speed: number;
    angle: number;
  };
  upgrades: UpgradeLevels;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  restartLevel?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
