export type GamePhase =
  | 'title'
  | 'design'
  | 'countdown'
  | 'running'
  | 'impact'
  | 'result';

export type BumperId = 'steel' | 'honeycomb' | 'carbon';
export type AirbagId = 'none' | 'standard' | 'dual';
export type BarrierId = 'concrete' | 'medium_foam' | 'deep_foam';

export interface BumperConfig {
  id: BumperId;
  name: string;
  shortName: string;
  frame: number;
  cost: number;
  massKg: number;
  strokeM: number;       // Crushable stroke length in meters
  plateauN: number;      // Target crush force plateau in Newtons
  stiffness: number;     // Elastic stiffness N/m
  damping: number;       // Damping N·s/m
  tag: string;
}

export interface AirbagConfig {
  id: AirbagId;
  name: string;
  shortName: string;
  cost: number;
  massKg: number;
  cushionMs: number;     // Extra effective deceleration spread on egg (ms)
  peakReduction: number; // Fractional smoothing of high-frequency spikes (0..0.38)
  overrideBonus: number; // Extra peak reduction if player nails mid-run override
  tag: string;
}

export interface BarrierConfig {
  id: BarrierId;
  name: string;
  shortName: string;
  frame: number;
  flipX: boolean;
  cost: number;
  strokeM: number;
  plateauN: number;
  stiffness: number;
  damping: number;
  tag: string;
}

export interface ScenarioConfig {
  id: string;
  index: number;
  name: string;
  shortName: string;
  speedMs: number;
  baseMassKg: number;
  fractureLimitN: number;
  budget: number;
  barrierShift: boolean;
  shiftType: 'none' | 'advance' | 'stiffen' | 'both';
  description: string;
  isSandbox?: boolean;
}

export interface LoadoutState {
  bumper: BumperId;
  airbag: AirbagId;
  barrier: BarrierId;
}

export interface SandboxParams {
  speedMs: number;
  baseMassKg: number;
  fractureLimitN: number;
  barrierShift: boolean;
}

export interface TelemetrySample {
  tMs: number;
  forceN: number;
  speedMs: number;
  compressionRatio: number;
}

export interface ImpactSummary {
  passed: boolean;
  peakForceN: number;
  fractureLimitN: number;
  durationMs: number;
  impulseNs: number;
  avgForceN: number;
  launchSpeedMs: number;
  totalMassKg: number;
  overrideSuccess: boolean;
  barrierShifted: boolean;
  bottomedOut: boolean;
  eggState: 0 | 1 | 2; // 0 = intact, 1 = stressed hairline, 2 = shattered
  insight: string;
  samples: TelemetrySample[];
}

export interface SaveData {
  completedLevels: string[];
  bestMargins: Record<string, number>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    score: number;
    lives: number;
    levelIndex: number;
    passed: boolean | null;
    peakForceN: number;
    durationMs: number;
    impulseNs: number;
    player: { x: number; y: number; vx: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  launchTest(): void;
  selectLoadout(loadout: Partial<LoadoutState>): void;
  selectScenario(index: number): void;
  triggerOverride(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete?(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
        clearControls?(): void;
      };
    };
  }
}
