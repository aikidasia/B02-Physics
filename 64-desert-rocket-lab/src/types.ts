export type GamePhase = 'title' | 'assembly' | 'running' | 'result';

export interface FrameSpec {
  id: string;
  name: string;
  shortName: string;
  baseMassKg: number;
  thrusterSlots: number;
  cargoSlots: number;
  dustResistance: number; // 0 = unsecured, 0.5 = partial clamps, 0.85 = heavy clamps
  textureKey: string;
  unlockTrialIndex: number; // 0 = unlocked from start
  description: string;
}

export interface ThrusterSpec {
  id: string;
  name: string;
  shortName: string;
  forceN: number;
  textureKey: string;
  tint?: number;
  unlockTrialIndex: number; // 0 = unlocked from start
  description: string;
}

export interface CargoSpec {
  id: string;
  name: string;
  shortName: string;
  massKg: number;
  textureKey: string;
  tint?: number;
  scale?: number;
}

export interface MirageZone {
  startM: number;
  endM: number;
  opticalFactor: number; // e.g., 1.45 looks faster, 0.65 looks slower
}

export interface DustDevilZone {
  positionM: number;
  widthM: number;
  intensity: number; // 0.5..1.0
}

export interface TrialSpec {
  index: number;
  id: string;
  title: string;
  subtitle: string;
  targetAccelMs2: number;
  toleranceMs2: number;
  maxGLimit: number; // G's (1 G = 9.8 m/s^2)
  sensorMassKg: number;
  minTotalMassKg?: number;
  trackLengthM: number;
  mirages: MirageZone[];
  dustDevils: DustDevilZone[];
  rewardText?: string;
  unlocksFrameId?: string;
  unlocksThrusterId?: string;
  hint: string;
}

export interface GhostSample {
  t: number; // seconds
  xM: number; // meters
}

export interface TrialBestRecord {
  stars: number;
  bestErrorMs2: number;
  bestAccelMs2: number;
  ghost: GhostSample[];
}

export interface SaveData {
  schemaVersion: number;
  unlockedTrialMax: number;
  unlockedFrames: string[];
  unlockedThrusters: string[];
  records: Record<string, TrialBestRecord>;
  muted: boolean;
}

export interface SledConfig {
  frameId: string;
  thrusterIds: (string | null)[];
  cargoIds: (string | null)[]; // cargo slots excluding locked sensor slot
}

export interface PhysicsSummary {
  totalForceN: number;
  totalMassKg: number;
  accelMs2: number;
  gForce: number;
  maxAccelMs2: number;
  overGLimit: boolean;
  inTargetWindow: boolean;
  meetsMinMass: boolean;
}

export interface RunResult {
  passed: boolean;
  reason: 'pass' | 'sensor_snapped_launch' | 'sensor_snapped_midrun' | 'too_slow' | 'too_fast' | 'min_mass';
  stars: number;
  measuredAccelMs2: number;
  peakG: number;
  finalMassKg: number;
  totalForceN: number;
  runTimeSec: number;
  cratesLost: number;
  newUnlockText?: string;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    phase: GamePhase;
    score: number;
    lives: number;
    trialIndex: number;
    forceN: number;
    massKg: number;
    accelMs2: number;
    gForce: number;
    distanceM: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  launch?(): void;
  selectTrial?(index: number): void;
  startLab?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls(controls: unknown): void;
      };
    };
  }
}
