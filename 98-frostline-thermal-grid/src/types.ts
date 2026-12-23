export type ScreenState = 'title' | 'playing' | 'victory' | 'gameover';

export type ValveLevel = 'eco' | 'normal' | 'boost';

export type ThermalRegime = 'latent' | 'sensible';

export interface CottageState {
  id: number;
  name: string;
  /** Normalized X coordinate in [0..1] across the village playfield */
  normX: number;
  /** Indoor temperature in °C */
  tempC: number;
  /** Target comfort temperature in °C */
  targetC: number;
  /** Valve setting controlling refrigerant allocation to this cottage */
  valve: ValveLevel;
  /** Current thermal power delivered to this cottage in kW */
  heatInKW: number;
  /** Seconds spent critically below 3°C */
  freezeTimer: number;
}

export interface PipeJoint {
  id: number;
  label: string;
  /** Grid column [0..GRID_COLS-1] */
  col: number;
  /** Grid row [0..GRID_ROWS-1] */
  row: number;
  /** Which cottage branch this affects (-1 for main/evaporator loop) */
  branchCottage: number;
  /** Whether the joint is fractured and leaking refrigerant */
  leaking: boolean;
  /** Repair progress [0..1] while robot clamps it */
  repairProgress: number;
}

export interface GridCoord {
  col: number;
  row: number;
}

export type RockType = 'pipe' | 'soft' | 'granite';

export interface RobotState {
  /** Continuous position in underground grid space: col in [0..GRID_COLS-1], row in [0..GRID_ROWS-1] */
  col: number;
  row: number;
  /** Target position if click-to-move is active */
  targetCol: number | null;
  targetRow: number | null;
  /** Facing direction: -1 left, 1 right */
  facing: number;
  /** True while actively clamping a leaking joint */
  clampingJointId: number | null;
  /** Sonar cooldown remaining in seconds */
  sonarCooldown: number;
  /** Active sonar reveal timer in seconds */
  sonarRevealTimer: number;
  /** Expanding sonar ring radius in normalized grid units (0 when inactive) */
  sonarWaveRadius: number;
  /** Computed optimal path to nearest leaking joint */
  sonarPath: GridCoord[];
}

export interface SimEvent {
  type: 'tremor' | 'repair' | 'rupture' | 'cold_snap' | 'alert' | 'day_advance' | 'victory' | 'gameover';
  message?: string;
  jointId?: number;
}

export interface SimSnapshot {
  screen: ScreenState;
  day: number;
  maxDays: number;
  dayProgress: number;
  elapsed: number;
  ambientTempC: number;
  weatherLabel: string;
  coldSnapActive: boolean;
  pumpFlow: number;
  overclock: boolean;
  pressure: number;
  cop: number;
  regime: ThermalRegime;
  gridLoadKW: number;
  renewableCapKW: number;
  gridStress: number;
  wear: number;
  avgCottageTempC: number;
  score: number;
  leaksRepaired: number;
  activeLeaks: number;
  failReason: string;
  avgCopAccum: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    day: number;
    cop: number;
    regime: ThermalRegime;
    avgTempC: number;
    gridLoadKW: number;
    renewableCapKW: number;
    wear: number;
    overclock: boolean;
    activeLeaks: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerSonar(): void;
  toggleOverclock(): void;
  triggerTremorForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set?<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
