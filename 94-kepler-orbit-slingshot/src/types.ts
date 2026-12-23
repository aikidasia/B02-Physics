export interface Vec2 {
  x: number;
  y: number;
}

export interface OrbitalElements {
  r: number;
  speed: number;
  energy: number;
  angularMomentum: number; // h = x*vy - y*vx (signed)
  eccentricity: number;
  eccVec: Vec2;
  semiMajorAxis: number; // a (positive for ellipse, negative for hyperbola)
  periapsis: number; // r_p
  apoapsis: number; // r_a (Infinity if unbound)
  period: number; // T = 2*pi*sqrt(a^3/mu) (Infinity if unbound)
  argPeriapsis: number; // angle of periapsis in radians
  isBound: boolean;
  sweepRate: number; // |h| / 2 = dA/dt
}

export interface MoonDef {
  id: string;
  name: string;
  spriteKey: 'moon_ice' | 'moon_amber';
  orbitRadius: number; // circular Keplerian semi-major axis
  initialAngle: number;
  radius: number; // visual moon radius
  captureRadius: number; // photography window radius
}

export interface MoonRuntime extends MoonDef {
  x: number;
  y: number;
  angle: number;
  period: number;
  photographed: boolean;
  lockProgress: number; // 0..1
  flashAlpha: number;
}

export interface FlareConfig {
  enabled: boolean;
  interval: number; // sim seconds between flares
  warningDuration: number; // sim seconds of warning
  gustDuration: number; // sim seconds of active gust
  acceleration: number; // world units / s^2
}

export interface MissionDef {
  index: number;
  code: string;
  title: string;
  planetName: string;
  planetKey: 'planet_cyan' | 'planet_gold' | 'planet_violet';
  planetRadius: number;
  mu: number; // G*M
  maxFuel: number;
  initialPos: Vec2;
  initialVel: Vec2;
  moons: MoonDef[];
  flare: FlareConfig;
  briefing: string;
  rewardCredits: number;
}

export interface UpgradeLevels {
  efficiency: number; // 0..3 reduces fuel cost per delta-v
  flareShield: number; // 0..3 reduces flare push & speeds recovery
  opticsTank: number; // 0..3 increases fuel cap & capture window
}

export interface SaveData {
  schemaVersion: number;
  unlockedMission: number;
  credits: number;
  highScore: number;
  upgrades: UpgradeLevels;
  muted: boolean;
}

export interface EqualAreaWedge {
  points: Vec2[];
  area: number;
  duration: number;
  colorIndex: number;
}

export interface TelemetrySnapshot {
  screen: 'title' | 'playing' | 'debrief' | 'gameover';
  missionIndex: number;
  missionCode: string;
  missionTitle: string;
  score: number;
  fuel: number;
  maxFuel: number;
  timeWarp: number;
  elements: OrbitalElements;
  moons: Array<{ id: string; name: string; photographed: boolean }>;
  flarePhase: 'idle' | 'warning' | 'active';
  flareCountdown: number;
  quickBurnFuelCostPct: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    mission: number;
    fuel: number;
    moonsCaptured: number;
    moonsTotal: number;
    player: { x: number; y: number; vx: number; vy: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMission?(index: number): void;
  applyQuickBurn?(dir: 'prograde' | 'retrograde' | 'radialOut' | 'radialIn'): void;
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
        setControls?: (config: unknown) => void;
      };
    };
  }
}
