export type MotorGearId = 'eco' | 'std' | 'turbo';

export interface MotorGear {
  id: MotorGearId;
  keyNum: 1 | 2 | 3;
  label: string;
  baseRatedKw: number;
  hoistSpeedMps: number;
  efficiencyMult: number;
  ambientHeatPerSec: number;
  color: number;
  hexColor: string;
}

export interface GirderSpec {
  id: string;
  massKg: number;
  targetFloor: number; // 1-indexed floor
  rusted: boolean;
  label: string;
}

export interface ShiftConfig {
  shiftNumber: number;
  name: string;
  subtitle: string;
  maxFloors: number;
  metersPerFloor: number;
  timeLimitSec: number;
  girders: GirderSpec[];
  parEfficiency: number; // 0..100
}

export type UpgradeKey = 'wattage' | 'cooling' | 'trolley';

export interface UpgradeLevels {
  wattage: number; // 0..3: +20% rated kW per level
  cooling: number; // 0..3: +35% cooling & breaker reset speed per level
  trolley: number; // 0..3: +25% horizontal trolley speed per level
}

export interface UpgradeDef {
  key: UpgradeKey;
  name: string;
  desc: string;
  costs: [number, number, number];
  maxLevel: number;
}

export interface SaveData {
  schemaVersion: number;
  highestShift: number;
  credits: number;
  bestScore: number;
  muted: boolean;
  upgrades: UpgradeLevels;
}

export interface ShiftResult {
  shiftNumber: number;
  shiftName: string;
  won: boolean;
  reason: string;
  delivered: number;
  totalGirders: number;
  timeRemainingSec: number;
  timeLimitSec: number;
  totalWorkKj: number;
  peakPowerKw: number;
  efficiencyPct: number;
  brakeSaves: number;
  drops: number;
  stars: 0 | 1 | 2 | 3;
  creditsEarned: number;
  scoreEarned: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'summary' | 'gameover';
  shift: number;
  score: number;
  lives: number;
  credits: number;
  delivered: number;
  totalGirders: number;
  timeRemaining: number;
  thermalPct: number;
  breakerTripped: boolean;
  brakeEngaged: boolean;
  activeGear: MotorGearId;
  requiredPowerKw: number;
  ratedPowerKw: number;
  workDoneKj: number;
  carryingGirder: boolean;
  player: {
    x: number;
    y: number;
    heightMeters: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(shiftNum?: number): void;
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
        setControls?: (controls: unknown) => void;
      };
    };
  }
}
