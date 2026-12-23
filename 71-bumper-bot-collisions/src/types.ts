export type BumperMode = 'elastic' | 'magnetic';

export type BodyKind = 'player' | 'relay' | 'crate' | 'heavy_crate';

export interface Vec2 {
  x: number;
  y: number;
}

export interface PhysicsBody {
  id: string;
  kind: BodyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mass: number;
  radius: number;
  mode: BumperMode;
  treads: boolean;
  /** Cluster ID: bodies with the same non-null clusterId are magnetically locked */
  clusterId: string | null;
  /** Collected into a bay */
  collected: boolean;
  collectedBayId: string | null;
  /** Whether currently overlapping an oil slick */
  onOil: boolean;
  /** Heading angle in radians */
  angle: number;
  /** Visual scale multiplier */
  visualRadius: number;
}

export interface OilSlick {
  id: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  rotation: number;
  /** Subtle cross-drift direction when sliding without treads */
  driftAngle: number;
}

export interface CollectionBay {
  id: string;
  x: number;
  y: number;
  size: number;
  occupiedBy: string | null;
}

export interface WallRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollisionEvent {
  type: 'elastic' | 'magnetic' | 'wall' | 'bay' | 'oil';
  x: number;
  y: number;
  impulse: number;
  bodyAId: string;
  bodyBId?: string;
  /** Physics telemetry string for HUD */
  summary: string;
  vCm?: number;
}

export interface LevelBodyDef {
  id: string;
  kind: BodyKind;
  x: number;
  y: number;
  mass: number;
  radius: number;
  mode?: BumperMode;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  hint: string;
  maxShots: number;
  defaultMode: BumperMode;
  defaultTreads: boolean;
  defaultAim: Vec2;
  bodies: LevelBodyDef[];
  bays: Array<{ id: string; x: number; y: number; size: number }>;
  oils: OilSlick[];
  walls: WallRect[];
}

export interface SaveData {
  schemaVersion: number;
  highestUnlocked: number;
  completedLevels: number[];
  bestScore: number;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    level: number;
    totalLevels: number;
    phase: 'aiming' | 'simulating' | 'won' | 'failed';
    mode: BumperMode;
    treads: boolean;
    shotsLeft: number;
    cratesCollected: number;
    totalCrates: number;
    totalMomentum: number;
    totalKE: number;
    player: { x: number; y: number; vx: number; vy: number; mass: number } | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setAim?(vx: number, vy: number): void;
  launch?(): void;
  resetLevel?(): void;
  loadLevel?(index: number): void;
  setMode?(mode: BumperMode): void;
  setTreads?(enabled: boolean): void;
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
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
