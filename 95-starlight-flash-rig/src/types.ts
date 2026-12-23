export type DielectricId = 'air' | 'glass' | 'ceramic';

export type WeatherId = 'clear' | 'mist' | 'storm';

export type TargetCategory = 'wildlife' | 'sprite' | 'plasma' | 'meteor_chain';

export interface DielectricSpec {
  id: DielectricId;
  name: string;
  shortName: string;
  kappa: number;          // Relative permittivity (dielectric constant)
  leakSensitivity: number; // Multiplier for humidity-induced charge leakage
  driftSensitivity: number; // Multiplier for humidity-induced kappa drift
  colorHex: string;
  colorInt: number;
  description: string;
}

export interface WeatherSpec {
  id: WeatherId;
  name: string;
  humidityPct: number;
  baseLeakRate: number;   // 1/s base leakage rate
  driftAmplitude: number; // Fractional drift on dielectric constant
  glareAlpha: number;     // Atmospheric glare opacity (cut by polarized filter)
  badgeColor: string;
}

export interface SpecimenSpec {
  id: string;
  name: string;
  scientificName: string;
  category: TargetCategory;
  spriteKey: string;
  spritePath: string;
  energyRequiredJ: number; // Minimum flash energy E = 0.5*C*V^2 in Joules
  durationSec: number;     // Base time window in viewfinder
  requiresPolarizer: boolean;
  scoreValue: number;
  renownValue: number;
  altitudeBand: 'high' | 'mid' | 'ridge';
  motionStyle: 'glide' | 'perch' | 'flutter' | 'flicker' | 'filament' | 'pulse';
  fieldNotes: string;
  physicsTip: string;
}

export interface JournalCoverSpec {
  id: string;
  issueNumber: string;
  publication: string;
  headline: string;
  subheadline: string;
  renownThreshold: number;
  featuredSpecimenId: string;
  accentColor: string;
}

export interface ActiveTarget {
  uid: number;
  spec: SpecimenSpec;
  normX: number;         // 0.14 .. 0.86 across viewfinder width
  normY: number;         // 0.16 .. 0.78 across viewfinder height
  vx: number;            // Normalized velocity X per second
  vy: number;
  age: number;           // Seconds alive
  maxAge: number;        // Seconds before vanishing
  captured: boolean;
  missed: boolean;
  fadeOut: number;       // 0..1 fade after capture/miss
  chainIndex: number;    // >0 when part of a meteor shower chain reaction
}

export interface CircuitSnapshot {
  plateAreaCm2: number;      // 1.0 .. 10.0
  dielectricId: DielectricId;
  resistanceKOhm: number;    // 0.5 .. 10.0
  capacitanceUF: number;     // Effective C in microfarads
  nominalCapacitanceUF: number;
  tauSec: number;            // Time constant tau = R * C in seconds
  supplyVoltageV: number;    // V0 = 400 V
  voltageV: number;          // Current V(t)
  chargeRatio: number;       // V(t) / V0 (0..1)
  chargeMC: number;          // Q = C * V in millicoulombs
  energyJ: number;           // E = 0.5 * C * V^2 in Joules
  maxEnergyJ: number;        // E_max = 0.5 * C * V0^2 in Joules
  leakageRate: number;       // Current leakage 1/s
  dielectricDriftPct: number;// Current drift percentage
  isSparking: boolean;       // True when V/V0 > 0.78
  isDischarging: boolean;    // True during brief flash discharge
  fuseBurnoutSec: number;    // > 0 while fuse is blown (blackout penalty)
  polarizerOn: boolean;
  weatherId: WeatherId;
  humidityPct: number;
}

export interface CaptureFeedback {
  outcome: 'capture' | 'underexposed' | 'glare_blocked' | 'no_target' | 'override_capture' | 'fuse_blackout';
  title: string;
  detail: string;
  energyDeliveredJ: number;
  energyRequiredJ: number;
  specimenId?: string;
  isNewDiscovery?: boolean;
  scoreDelta: number;
  renownDelta: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestRenown: number;
  discoveredIds: string[];
  captureCounts: Record<string, number>;
  unlockedJournalIds: string[];
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    renown: number;
    captures: number;
    lives: number;
    circuit: CircuitSnapshot;
    activeTargetCount: number;
    activeTargetName: string | null;
    meteorShowerActive: boolean;
    discoveredCount: number;
    totalSpecimens: number;
    player: {
      plateAreaCm2: number;
      dielectricId: DielectricId;
      resistanceKOhm: number;
      polarizerOn: boolean;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerFlash(): CaptureFeedback | null;
  triggerOverride(): CaptureFeedback | null;
  setCircuit(params: { plateAreaCm2?: number; dielectricId?: DielectricId; resistanceKOhm?: number; polarizerOn?: boolean }): void;
  spawnSpecimen(specimenId?: string): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
