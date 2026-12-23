export type GameScreen = 'title' | 'playing' | 'focus' | 'spectra' | 'upgrade' | 'gameover';

export interface UpgradeLevels {
  gyro: number;      // Precision Gyros: faster reaction wheel torque & max RPM
  actuators: number; // Wing Actuators: faster wing extend/retract speed
  shield: number;    // Glare Shielding: narrower solar glare cone & faster recovery
}

export interface ExoplanetSpec {
  id: string;
  name: string;
  classification: string;
  angle: number;          // radians in XZ plane (0 = -Z, clockwise positive or standard)
  orbitRadius: number;
  radius: number;
  colorA: string;
  colorB: string;
  atmosphereColor: string;
  hasRing: boolean;
  chemicals: ChemicalBand[];
  scanned: boolean;
}

export interface ChemicalBand {
  formula: string;
  label: string;
  position: number; // 0..1 along wavelength axis
  captured: boolean;
}

export interface DebrisObject {
  id: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  variant: number;
  rotSpeedX: number;
  rotSpeedY: number;
  active: boolean;
  hitCooldown: number;
}

export interface PhysicsState {
  hullAngle: number;       // radians, 0 points along -Z
  hullOmega: number;       // rad/s
  wheelAngle: number;      // radians (visual)
  wheelOmega: number;      // rad/s (internal flywheel)
  wingExtension: number;   // 0 (retracted, low I) .. 1 (extended, high I)
  momentOfInertia: number; // kg*m^2
  totalAngularMomentum: number; // L_total
  externalMomentum: number;     // temporary disturbance from debris hit
  glareIntensity: number;       // 0..1 (1 = blinded)
  sunAngle: number;             // radians where the star's glare originates
  sunConeHalfAngle: number;     // radians
  lockProgress: number;         // 0..1
  isAligned: boolean;
}

export interface InputState {
  wheelCCW: boolean;
  wheelCW: boolean;
  wingRetract: boolean;
  wingExtend: boolean;
  brake: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    researchPoints: number;
    lives: number;
    maxLives: number;
    sector: number;
    catalogedTotal: number;
    sectorCataloged: number;
    sectorTargetCount: number;
    player: {
      hullAngle: number;
      hullOmega: number;
      wheelRPM: number;
      momentOfInertia: number;
      wingExtension: number;
      lockProgress: number;
      glareIntensity: number;
    };
    upgrades: UpgradeLevels;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  aimAtCurrentTarget(): void;
  completeCurrentSpectra(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
      };
      gamepad?: {
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
