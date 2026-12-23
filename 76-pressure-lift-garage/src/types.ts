export type ScreenState = 'title' | 'playing' | 'shop' | 'victory' | 'gameover';

export interface CylinderDef {
  id: string;
  name: string;
  areaCm2: number;      // A2 in cm^2 (A1 is always 10 cm^2)
  cost: number;
  widthScale: number;   // visual width factor for cutaway cylinder
  desc: string;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  spriteKey: string;
  loadWeightKN: number;       // Required F2 to lift (in kN)
  safeMaxForceKN: number;     // Above this F2, delicate loads take slam/stress damage
  targetHeightM: number;      // Target lift clearance in meters
  toleranceM: number;         // +/- tolerance band around targetHeightM
  maxHeightM: number;         // Upper ceiling of lift bay
  isDelicate: boolean;        // Whether excess force/vent drops cause structural damage
  pressureNoise: number;      // Fluctuation amplitude (MPa) on gauge
  heatRateMult: number;       // Heat generation multiplier
  rewardCredits: number;
  hint: string;
}

export interface SaveData {
  credits: number;
  ownedCylinders: string[];
  coolingLevel: number;       // 0..2 (reduces heat buildup)
  bestScore: number;
  highestLevel: number;
}

export interface HydraulicState {
  areaA1: number;             // cm^2 (10 cm^2)
  areaA2: number;             // cm^2 (20..120 cm^2)
  forceF1: number;            // kN (input force)
  pressureMPa: number;        // P = F1 / A1 (1 kN / 10 cm^2 = 1.0 MPa)
  displayedPressureMPa: number; // Includes live fluctuation
  forceF2: number;            // F2 = F1 * (A2 / A1) in kN
  inputStrokeM: number;       // Current input piston depression (0..1.0 m)
  leverAngle: number;         // 0 (up) to 1 (fully pulled down)
  outputHeightM: number;      // Current lift height d2 in meters
  outputVelocity: number;     // m/s
  fluidFlow: number;          // Animated fluid velocity (-1..1)
  heat: number;               // 0..100
  integrity: number;          // 0..100 structural integrity
  lockTimer: number;          // 0..1.5s hold in target zone
  isOverheated: boolean;      // Venting cooldown state
  overheatTimer: number;
  isPumping: boolean;
  isReleasing: boolean;
  isVenting: boolean;
  statusMessage: string;
  statusTone: 'info' | 'good' | 'warn' | 'danger';
}

export interface GameHandle {
  state: {
    screen: ScreenState;
    score: number;
    lives: number;
    level: number;
    credits: number;
    player: {
      forceF1: number;
      areaA1: number;
      areaA2: number;
      forceF2: number;
      pressureMPa: number;
      outputHeightM: number;
      heat: number;
      integrity: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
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
        onAutoSave?(cb: (reason: string) => unknown, options?: { intervalMs?: number; key?: string }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        clearControls?(): void;
      };
    };
  }
}
