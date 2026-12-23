export type ScreenState = 'title' | 'playing' | 'gameover';
export type PlayMode = 'edit' | 'riding' | 'stalled' | 'victory';
export type PieceType = 'hill' | 'dip' | 'loop' | 'double_dip' | 'steep_drop';

export interface TrackNode {
  id: string;
  x: number;
  y: number;
  /** Optional vertical loop radius in pixels (0 or undefined = standard spline node) */
  loopRadius?: number;
  /** True for start crest or finish station anchor nodes that cannot be deleted */
  locked?: boolean;
}

export interface TrackSample {
  x: number;
  y: number;
  /** Cumulative arc length in pixels from start of track */
  s: number;
  /** Unit tangent vector */
  dx: number;
  dy: number;
  /** Track angle in radians (atan2(dy, dx)) */
  angle: number;
  /** True when sample belongs to a vertical loop */
  isLoop: boolean;
  loopRadius: number;
  /** Normalized angle inside loop [0..2PI] if isLoop */
  loopPhase: number;
}

export interface DinoPlacement {
  id: string;
  kind: 'bronto' | 'trike';
  x: number;
  /** Boost speed in m/s applied when train passes nearby */
  boostSpeed: number;
  /** Trigger radius in world pixels */
  radius: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  tip: string;
  /** Height of initial lift hill in meters (10px = 1m) */
  liftHeightM: number;
  /** Friction coefficient (subtle realistic thermal loss) */
  friction: number;
  /** Initial editable control nodes between lift crest and finish station */
  initialNodes: Array<{ x: number; yOffsetM: number; loopRadius?: number }>;
  /** Friendly dinosaurs placed in the valley */
  dinos: DinoPlacement[];
  /** Piece unlocked upon beating this level (optional) */
  unlockPiece?: PieceType;
  /** Whether a loop is required to earn 3 stars */
  requireLoop?: boolean;
  /** Target thrill score for 3 stars */
  targetThrill: number;
}

export interface EnergySnapshot {
  heightM: number;
  speedMs: number;
  peKJ: number;
  keKJ: number;
  thermalKJ: number;
  dinoBoostKJ: number;
  totalMechanicalKJ: number;
  initialEnergyKJ: number;
  maxBarKJ: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  unlockedPieces: PieceType[];
  bestScores: Record<number, number>;
  bestStars: Record<number, number>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: PlayMode;
    level: number;
    score: number;
    lives: number;
    peKJ: number;
    keKJ: number;
    thermalKJ: number;
    speedMs: number;
    heightM: number;
    stalledReason: string;
    unlockedPieces: PieceType[];
    player: { x: number; y: number; vx: number; vy: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startRide?(): void;
  resetTrack?(): void;
  selectLevel?(levelId: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
