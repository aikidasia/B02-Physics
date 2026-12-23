export type EngineMode = 'locomotive' | 'geothermal';

export interface ModeConfig {
  id: EngineMode;
  name: string;
  shortName: string;
  subtitle: string;
  fuelLabel: string;
  fuelActionLabel: string;
  bgKey: string;
  accentColor: number;
  accentHex: string;
  tHotMin: number;
  tHotMax: number;
  tHotOptimalMin: number;
  tHotOptimalMax: number;
  tHotStart: number;
  tColdMin: number;
  tColdMax: number;
  tColdStart: number;
  tColdLock: number;
  tColdRecover: number;
  maxSafePressure: number;
  blowoffPressure: number;
  optimalPressureMin: number;
  optimalPressureMax: number;
  fuelHeatBoost: number;
  fuelPressureBoost: number;
  ambientHotDecay: number;
  wasteHeatRate: number;
  coolPumpPower: number;
  ventPressureDrop: number;
  ventRpmFactor: number;
  baseCycleWorkScale: number;
  maxRpm: number;
  shiftDuration: number;
}

export interface PVPoint {
  v: number; // Volume in Liters [0.15 .. 1.00]
  p: number; // Pressure in bar [0.5 .. blowoffPressure]
}

export interface ThermoSnapshot {
  mode: EngineMode;
  timeRemaining: number;
  elapsed: number;
  tHot: number;
  tCold: number;
  pressure: number;
  rpm: number;
  crankAngle: number;
  pistonNorm: number; // 0 (TDC) to 1 (BDC)
  carnotEfficiency: number; // 0..1
  actualEfficiency: number; // 0..1, always < carnotEfficiency
  cycleWorkKJ: number; // Enclosed P-V loop area in kJ
  powerKW: number; // Instantaneous mechanical power
  totalWorkKJ: number;
  fuelUnits: number;
  workPerFuel: number;
  score: number;
  thermalLock: boolean;
  overpressure: boolean;
  coolingFlow: number; // 0..1 active cooling pulse
  ventingAmount: number; // 0..1 active steam vent visual
  fireIntensity: number; // 0..1 firebox glow
  cycleCount: number;
  ventCount: number;
  lockCount: number;
  currentPV: PVPoint;
  pvLoop: PVPoint[];
}

export interface SaveData {
  schemaVersion: number;
  bestScoreLocomotive: number;
  bestScoreGeothermal: number;
  bestWorkPerFuelLocomotive: number;
  bestWorkPerFuelGeothermal: number;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    mode: EngineMode;
    score: number;
    lives: number;
    tHot: number;
    tCold: number;
    pressure: number;
    rpm: number;
    carnotEfficiency: number;
    actualEfficiency: number;
    workPerFuel: number;
    totalWorkKJ: number;
    fuelUnits: number;
    thermalLock: boolean;
    timeRemaining: number;
    player: { x: number; y: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  shovelCoal?(): void;
  pumpCoolant?(): void;
  ventSteam?(): void;
  switchMode?(mode: EngineMode): void;
  startGame?(mode?: EngineMode): void;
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
        setControls?: (config: unknown) => void;
        hide?: () => void;
      };
    };
  }
}
