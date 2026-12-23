export type GameMode = 'sandbox' | 'workshop';
export type StageTheme = 'gallery' | 'harbor';
export type ScreenState = 'title' | 'playing' | 'level_clear' | 'toppled' | 'gameover';

export type WeightMass = 1 | 2 | 3 | 5;

export interface WeightSpec {
  mass: WeightMass;
  textureKey: string;
  label: string;
  colorHex: string;
  colorInt: number;
  displayHeight: number;
}

export const WEIGHT_SPECS: Record<WeightMass, WeightSpec> = {
  1: {
    mass: 1,
    textureKey: 'weight_1kg',
    label: '1 kg',
    colorHex: '#C9963B',
    colorInt: 0xc9963b,
    displayHeight: 42,
  },
  2: {
    mass: 2,
    textureKey: 'weight_2kg',
    label: '2 kg',
    colorHex: '#C86D51',
    colorInt: 0xc86d51,
    displayHeight: 48,
  },
  3: {
    mass: 3,
    textureKey: 'weight_3kg',
    label: '3 kg',
    colorHex: '#2F4D7A',
    colorInt: 0x2f4d7a,
    displayHeight: 56,
  },
  5: {
    mass: 5,
    textureKey: 'weight_5kg',
    label: '5 kg',
    colorHex: '#466B5A',
    colorInt: 0x466b5a,
    displayHeight: 58,
  },
};

export interface PlacedWeight {
  id: string;
  beamId: string;
  slot: number; // lever-arm r in meters (negative = left, positive = right)
  mass: WeightMass;
  locked: boolean;
  swingAngle: number;
  swingVel: number;
}

export interface BeamConfig {
  id: string;
  label: string;
  parentBeamId: string | null;
  parentSlot: number | null;
  cableLength: number; // normalized vertical drop in design units
  leftUnits: number; // e.g. -4
  rightUnits: number; // e.g. 4
  isCrane?: boolean;
  fixedWeights: Array<{ slot: number; mass: WeightMass }>;
}

export interface WindConfig {
  enabled: boolean;
  intervalSec: number;
  durationSec: number;
  strength: number; // torque perturbation factor
}

export interface LevelConfig {
  id: string;
  index: number; // 0 for sandbox, 1..6 for workshop
  title: string;
  subtitle: string;
  hint: string;
  theme: StageTheme;
  mode: GameMode;
  beams: BeamConfig[];
  trayWeights: WeightMass[]; // finite pool in workshop; infinite palette in sandbox
  wind: WindConfig;
  calipersIncluded?: boolean;
}

export interface BeamRuntimeState {
  config: BeamConfig;
  angle: number; // radians, 0 = horizontal
  angularVelocity: number;
  netTorqueNm: number; // N*m (using g = 10 m/s^2 for crisp HS physics mental math)
  windTorqueNm: number;
  subtreeMassKg: number;
  balanced: boolean;
  settledTime: number;
  wasBalanced: boolean;
  pivotX: number;
  pivotY: number;
  anchorX: number;
  anchorY: number;
  unitPx: number;
  maxTensionRatio: number; // 0..1 for stretchy dotted tension lines
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number; // 1..6
  completedLevels: number[];
  calipersUnlocked: boolean;
  muted: boolean;
  bestScore: number;
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    mode: GameMode;
    levelIndex: number;
    score: number;
    lives: number;
    balancedBeams: number;
    totalBeams: number;
    calipersOn: boolean;
    calipersUnlocked: boolean;
    windActive: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode?(mode: GameMode, levelIndex?: number): void;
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
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
