export type ScreenState = 'title' | 'playing' | 'bay' | 'gameover' | 'victory';
export type GearMode = 'high' | 'low';

export interface BoulderDef {
  x: number;
  radius: number;
  scale: number;
}

export interface StageConfig {
  id: number;
  name: string;
  shortName: string;
  lengthPx: number;
  startX: number;
  sampleRockX: number;
  boulders: BoulderDef[];
  /** Base dust opacity 0..1 */
  baseDust: number;
  /** Peak wind shear force (N) in Stage 3 */
  windShearMax: number;
  /** Ambient day/night temps in °C */
  dayTempC: number;
  nightTempC: number;
  /** Daylight speed multiplier */
  dayCycleRate: number;
  /** Initial time of day 0..1 (0.25 = noon, 0.75 = midnight, 0.9 = dawn) */
  startTimeOfDay: number;
  /** Target optics parameters for the rock scan */
  targetMirrorDeg: number;
  targetFocalPct: number;
  /** Does this stage trigger the Stage 2 mid-mission thermal relay fault? */
  hasThermalFaultEvent: boolean;
  briefing: string;
}

export interface RoverUpgrades {
  /** Number of high-capacity supercapacitor packs installed (0..2) */
  capacitorTier: number;
  /** Thermal insulation upgrade */
  thermalInsulation: boolean;
  /** High-torque planetary gearbox tuning */
  torqueGearbox: boolean;
}

export interface OpticsState {
  active: boolean;
  mirrorDeg: number;
  focalPct: number;
  convergencePct: number;
  scanProgressPct: number;
  completed: boolean;
}

export interface RoverPhysicsState {
  x: number;
  y: number;
  vx: number; // world px/s (10 px = 1 meter)
  wheelAngle: number;
  slopeRad: number;
  slopeDeg: number;
  tiltDeg: number; // Emergency chassis pitch tilt (-25..+25 deg)
  gear: GearMode;
  heaterOn: boolean;
  /** Battery energy in Watt-hours (Wh) */
  energyWh: number;
  maxEnergyWh: number;
  /** Core electronics temperature in °C */
  coreTempC: number;
  ambientTempC: number;
  /** Live power flows in Watts */
  solarWatts: number;
  drawWatts: number;
  netWatts: number;
  /** Coupled force telemetry in Newtons */
  massKg: number;
  slopeForceN: number;
  driveForceN: number;
  windForceN: number;
  /** Sun & weather state */
  timeOfDay: number; // 0..1
  sunElevDeg: number; // -30..90
  sunIntensity: number; // 0..1
  solarAlignPct: number; // 0..100
  dustLevel: number; // 0..1
  windSpeedMs: number;
  /** Stage 2 mid-mission thermal failure event */
  thermalFaultActive: boolean;
  thermalFaultResolved: boolean;
  thermalFaultCharge: number; // 0..100 recovery progress
  /** Proximity to sample rock */
  nearSampleRock: boolean;
  /** Optics state */
  optics: OpticsState;
  /** Bump cooldown for boulder impact feedback */
  bumpTimer: number;
  /** Stage timer */
  stageElapsed: number;
}

export interface ControlInput {
  throttle: number; // -1, 0, +1
  tiltDir: number;  // -1, 0, +1
}

export interface MissionSnapshot {
  screen: ScreenState;
  stageIndex: number;
  score: number;
  lives: number;
  failReason: string;
  player: {
    x: number;
    y: number;
    vx: number;
    batteryPct: number;
    coreTempC: number;
    gear: GearMode;
    heaterOn: boolean;
    tiltDeg: number;
    scanPct: number;
  };
}

export interface GameHandle {
  state: MissionSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission(): void;
  jumpToStage(stageIndex: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem(key: string): Promise<string | null>;
        setItem(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
