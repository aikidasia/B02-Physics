export type ScreenMode = 'title' | 'playing';

export type MarblePhase = 'ready' | 'launching' | 'airborne' | 'scored' | 'missed';

export interface SpringSpec {
  id: number;
  name: string;
  k: number; // N/m
  colorHex: string;
  colorNum: number;
  coilThickness: number;
  coilTurns: number;
}

export interface CupTarget {
  id: number;
  role: 'primary' | 'bonus_high' | 'bonus_low';
  label: string;
  points: number;
  /** World coordinates in meters relative to chute exit (0, 0) */
  x: number;
  y: number;
  /** Target coordinates when shifting to a new position */
  targetX: number;
  targetY: number;
  rimRadiusM: number;
  colorHex: string;
  colorNum: number;
  /** Ideal elastic potential energy (J) to reach this cup cleanly */
  idealPE: number;
}

export interface BumperSpec {
  id: number;
  x: number;
  y: number;
  radiusM: number;
  hitFlash: number;
}

export interface MarbleState {
  phase: MarblePhase;
  /** Position in meters (chute mouth is at 0, 0) */
  x: number;
  y: number;
  /** Velocity in m/s */
  vx: number;
  vy: number;
  /** Gravity brake charge 0..1 */
  brakeCharge: number;
  braking: boolean;
  usedBrakeThisShot: boolean;
  bumperHitsThisShot: number;
  flightTime: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  highScore: number;
  launches: number;
  hits: number;
  streak: number;
  bestStreak: number;
  accuracy: number;
  selectedSpringIndex: number;
  springK: number;
  pullBackX: number;
  forceN: number;
  elasticPE: number;
  launchSpeed: number;
  targetPE: number;
  phase: MarblePhase;
  brakeCharge: number;
  braking: boolean;
  muted: boolean;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectSpring(index: number): void;
  setPullBack(xMeters: number): void;
  launch(): void;
  setGravityBrake(active: boolean): void;
  resetMarble(): void;
  toggleMute(): void;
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
          provider: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
