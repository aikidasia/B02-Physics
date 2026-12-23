export type MediumType = 'water' | 'rope';
export type GateKind = 'crest' | 'trough';
export type Grade = 'S' | 'A' | 'B' | 'C';

export interface BuoyGateDef {
  id: string;
  /** Horizontal position in tank coordinates (0..TANK_LENGTH) */
  x: number;
  /** Whether a wave crest (+A) or trough (-A) must pass through this gate */
  kind: GateKind;
  /** Minimum required amplitude (px) */
  minA: number;
  /** Maximum allowed amplitude (px) */
  maxA: number;
}

export interface HurdleDef {
  /** Horizontal position in tank coordinates */
  x: number;
  /** Height above equilibrium waterline (+y) that crests must vault over */
  topY: number;
  /** Visual width in tank units */
  width: number;
}

export interface BeamDef {
  /** Horizontal position in tank coordinates */
  x: number;
  /** Bottom edge height above equilibrium waterline (+y) that crests must duck under */
  bottomY: number;
  /** Visual width in tank units */
  width: number;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  medium: MediumType;
  /** Constant wave propagation speed in tank units per second (v = f * lambda) */
  waveSpeed: number;
  /** Top rim overflow threshold (+y above equilibrium) */
  rimLimit: number;
  /** Initial slider values when starting the level */
  initialFrequency: number;
  initialAmplitude: number;
  /** Phase alignment tolerance in radians for multi-gate wavelength sync */
  phaseToleranceRad: number;
  /** Short educational hint displayed on the lab console */
  hint: string;
  /** Physics takeaway shown on victory */
  takeaway: string;
  gates: BuoyGateDef[];
  hurdles: HurdleDef[];
  beams: BeamDef[];
}

export interface GateEval {
  id: string;
  ampOk: boolean;
  phaseOk: boolean;
  satisfied: boolean;
  phaseErrorRad: number;
  /** -1 = wavelength too short (f too high), +1 = wavelength too long (f too low), 0 = aligned */
  wavelengthHint: -1 | 0 | 1;
}

export interface TankEvaluation {
  wavelength: number;
  energy: number;
  gateResults: GateEval[];
  gatesSatisfied: number;
  totalGates: number;
  hurdleColliding: boolean;
  collidingHurdleIndices: number[];
  beamColliding: boolean;
  collidingBeamIndices: number[];
  overflowing: boolean;
  allSatisfied: boolean;
  statusMessage: string;
  statusSeverity: 'ok' | 'warn' | 'error' | 'info';
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  bestGrades: Record<number, Grade>;
  bestScores: Record<number, number>;
  muted: boolean;
}

export interface GameDebugState {
  screen: 'title' | 'playing' | 'gameover' | 'victory';
  score: number;
  lives: number;
  level: number;
  totalLevels: number;
  frequency: number;
  amplitude: number;
  wavelength: number;
  waveSpeed: number;
  energy: number;
  gatesSatisfied: number;
  totalGates: number;
  lockProgress: number;
  overflowing: boolean;
  energyIntegrity: number;
  grade: Grade | null;
  player: {
    x: number;
    y: number;
    frequency: number;
    amplitude: number;
  };
}

export interface GameHandle {
  state: GameDebugState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelIndex: number): void;
  setWaveParams?(frequency: number, amplitude: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete?(key: string): Promise<void>;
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
