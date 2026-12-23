export type FreqBand = 'low' | 'mid' | 'high';

export type MaterialId = 'tile' | 'foam' | 'drywall' | 'airgap' | 'diffuser';

export type WallSide = 'backLeft' | 'backRight' | 'shared' | 'frontLeft';

export interface BandCoefficients {
  /** Fraction of wave energy reflected back into the studio (0..1) */
  reflect: number;
  /** Fraction of wave energy transmitted through the wall (0..1) */
  transmit: number;
  /** Fraction of wave energy absorbed as heat (0..1) */
  absorb: number;
}

export interface MaterialSpec {
  id: MaterialId;
  name: string;
  shortName: string;
  cost: number;
  color: number;
  accentColor: number;
  description: string;
  bestFor: string;
  rotatable?: boolean;
  coeffs: Record<FreqBand, BandCoefficients>;
}

export interface WallSlotDef {
  id: string;
  side: WallSide;
  /** Grid coordinate along the wall (integer 0..4) */
  index: number;
  /** Endpoints in logical room coordinates (u, v) */
  u1: number;
  v1: number;
  u2: number;
  v2: number;
  /** Inward normal pointing into the studio */
  nx: number;
  ny: number;
  /** Whether this slot is locked (cannot be changed) */
  locked?: boolean;
  initialMaterial?: MaterialId;
  initialAngle?: number;
}

export interface WallSlotState extends WallSlotDef {
  material: MaterialId;
  /** Diffuser rotation index: 0, 1, 2, 3 (maps to -38°, -15°, +15°, +38° tilt relative to wall normal) */
  angleIndex: number;
}

export interface SoundSourceDef {
  id: string;
  name: string;
  spriteKey: string;
  u: number;
  v: number;
  /** Base acoustic power in dB at source */
  powerDb: number;
  /** Relative energy weight per frequency band */
  bands: Record<FreqBand, number>;
  /** Number of rays emitted per active band */
  rayCount: number;
}

export interface ResonanceTrapDef {
  id: string;
  label: string;
  /** Corner position in logical (u, v) */
  u: number;
  v: number;
  /** Harmonic frequency band that triggers this corner trap */
  band: FreqBand;
  /** Extra dB amplification when active */
  boostDb: number;
  /** Adjacent slot IDs where a properly angled diffuser clears this trap */
  adjacentSlotIds: string[];
  /** Preferred angle indices on adjacent slots that deflect standing waves */
  clearingAngles: Record<string, number[]>;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  briefing: string;
  targetDb: number;
  budget: number;
  timeLimitSec: number;
  studioCols: number;
  studioRows: number;
  libraryCols: number;
  sources: SoundSourceDef[];
  traps: ResonanceTrapDef[];
  /** Optional pre-installed materials on specific slot IDs */
  presetSlots?: Record<string, { material: MaterialId; angleIndex?: number; locked?: boolean }>;
  /** Thresholds for 2 and 3 Golden Metronomes */
  twoStarDb: number;
  threeStarDb: number;
}

export interface RaySegment {
  u1: number;
  v1: number;
  u2: number;
  v2: number;
  band: FreqBand;
  /** Normalized amplitude 0..1 */
  amplitude: number;
  /** True if this segment is transmitted into the library */
  transmitted: boolean;
  /** Depth index for pulse timing */
  bounceIndex: number;
}

export interface ResonanceStatus {
  trap: ResonanceTrapDef;
  active: boolean;
  clearedByDiffuser: boolean;
  intensity: number; // 0..1
}

export interface AcousticSimResult {
  segments: RaySegment[];
  /** Heatmap dB values indexed [u][v] across studio + library */
  heatmap: number[][];
  gridU: number;
  gridV: number;
  /** Overall dB measured at the Library Decibel Sensor */
  libraryDb: number;
  /** Per-band dB contribution at the Library Sensor */
  libraryBandDb: Record<FreqBand, number>;
  /** Peak dB inside the studio */
  studioDb: number;
  resonances: ResonanceStatus[];
  activeResonanceCount: number;
}

export interface MetronomeUpgrade {
  id: string;
  name: string;
  requiredMetronomes: number;
  description: string;
}

export interface SaveData {
  schemaVersion: number;
  muted: boolean;
  unlockedLevel: number;
  /** Best Golden Metronomes (0..3) per level id */
  levelStars: Record<number, number>;
  /** Best (lowest) library dB per level id */
  bestDb: Record<number, number>;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    level: number;
    libraryDb: number;
    targetDb: number;
    budgetLeft: number;
    timeLeft: number;
    activeResonances: number;
    metronomes: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  runTest?: () => void;
  selectLevel?: (id: number) => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
