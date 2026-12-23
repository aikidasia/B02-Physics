export type ScreenState = 'title' | 'playing' | 'outfitting' | 'victory' | 'gameover';

export type EmblemTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface Vec2 {
  x: number;
  y: number;
}

export interface MagnetDef {
  id: string;
  x: number;
  y: number;
  /** Initial angle in radians. 0 = North (Red) right, South (Blue) left. */
  angle: number;
  strength?: number;
  radius?: number;
  locked?: boolean;
  label?: string;
}

export interface MagnetRuntime extends MagnetDef {
  strength: number;
  radius: number;
  targetAngle: number;
  glowIntensity: number;
}

export interface DockRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CrateDef {
  id: string;
  x: number;
  y: number;
  kind: 'aluminum' | 'plastic';
  size?: number;
  /** If true, tugboat with Alloy Hull Plating can slip/push through this aluminum crate */
  breakableByAlloy?: boolean;
}

export interface BumperDef {
  x: number;
  y: number;
  angle: number;
  length: number;
  /** Minimum speed required to vault/hop over the low bumper when repelled */
  hopSpeed?: number;
}

export interface TideZoneDef {
  x: number;
  y: number;
  w: number;
  h: number;
  fx: number;
  fy: number;
}

export interface CompassNeedleDef {
  x: number;
  y: number;
}

export interface BuoyDef {
  x: number;
  y: number;
  isStart?: boolean;
}

export interface HintDef {
  x: number;
  y: number;
  text: string;
  maxWidth?: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  start: Vec2;
  goal: Vec2;
  goalRadius: number;
  parTimeGold: number;
  parTimeSilver: number;
  parFuelGold: number;
  parFuelSilver: number;
  hasFog: boolean;
  fogIntervalSec?: number;
  fogDurationSec?: number;
  docks: DockRect[];
  magnets: MagnetDef[];
  crates: CrateDef[];
  bumpers: BumperDef[];
  tideZones: TideZoneDef[];
  compasses: CompassNeedleDef[];
  buoys: BuoyDef[];
  hints: HintDef[];
}

export interface UpgradesState {
  alloyHull: boolean;
  highTorqueCoil: boolean;
  auxFuelTank: boolean;
}

export interface LevelResult {
  levelId: number;
  levelName: string;
  timeSec: number;
  fuelRemaining: number;
  maxFuel: number;
  emblem: EmblemTier;
  tokensEarned: number;
  score: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  tokens: number;
  upgrades: UpgradesState;
  bestEmblems: Record<number, EmblemTier>;
  bestScores: Record<number, number>;
  muted: boolean;
}

export interface GameHandleState {
  screen: ScreenState;
  levelId: number;
  levelName: string;
  score: number;
  lives: number;
  fuel: number;
  maxFuel: number;
  elapsedSec: number;
  fogAlpha: number;
  alloyHull: boolean;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    vaulting: boolean;
  };
  magnetCount: number;
  activeBridges: number;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  triggerBuoy?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: (key: string, defaultValue?: unknown) => Promise<unknown>;
        set: (key: string, value: unknown) => Promise<void>;
        delete: (key: string) => Promise<void>;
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
