export type GadgetType = 'spring' | 'fan' | 'magnet' | 'ramp' | 'slope';
export type ToolType = GadgetType | 'chalk';

export interface Vec2 {
  x: number;
  y: number;
}

export interface ForceArrow {
  kind: 'push' | 'pull' | 'net' | 'launch';
  fx: number;
  fy: number;
}

export interface PlacedGadget {
  id: string;
  type: GadgetType;
  x: number;
  y: number;
  angle: number; // radians, 0 = right
  fixed?: boolean; // built-in workshop gadget that cannot be moved/deleted
  // Runtime simulation fields
  cooldown: number; // spring rewind timer (0 = fully wound)
  pulsePhase: number;
  triggerAnim: number; // 0..1 squash/kick feedback
}

export interface CrateState {
  id: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  rotation: number;
  settled: boolean;
  settledPadId: string | null;
  forces: ForceArrow[];
  netFx: number;
  netFy: number;
}

export interface PadDef {
  id: string;
  x: number;
  y: number;
}

export interface DominoState {
  id: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  toppled: boolean;
  toppleTime: number;
}

export interface CogDef {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  speed: number; // radians/sec for sweep oscillation
  phaseOffset: number;
  radius: number;
}

export interface CogState extends CogDef {
  x: number;
  y: number;
  spinAngle: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  conceptTag: string;
  hint: string;
  victoryLesson: string;
  unlocksSlopeAfter?: boolean;
  crates: Vec2[];
  pads: PadDef[];
  dominoes: Vec2[];
  cogs: CogDef[];
  fixedGadgets?: Array<{
    type: GadgetType;
    x: number;
    y: number;
    angleDeg: number;
  }>;
  inventory: Partial<Record<GadgetType, number>>;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  completedLevels: number[];
  slopeUnlocked: boolean;
  muted: boolean;
}

export interface SimEvent {
  type:
    | 'spring'
    | 'wind'
    | 'magnet'
    | 'ramp'
    | 'launch'
    | 'cog'
    | 'domino'
    | 'settle'
    | 'wall'
    | 'win';
  x: number;
  y: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    mode: 'build' | 'running' | 'won' | 'failed';
    level: number;
    levelName: string;
    score: number;
    lives: number;
    cratesSettled: number;
    totalCrates: number;
    dominoesToppled: number;
    gadgetsPlaced: number;
    slopeUnlocked: boolean;
    chalkDrawn: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  triggerPlay?(): void;
  triggerReset?(): void;
  placeGadget?(type: GadgetType, x: number, y: number, angleDeg?: number): string | null;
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
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
