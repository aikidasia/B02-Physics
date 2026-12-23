export const RHO_SEAWATER = 1025; // kg/m³
export const GRAVITY = 9.8; // m/s²

export type GameScreen = 'title' | 'playing' | 'dive_clear' | 'victory' | 'gameover';

export type ArtifactKind = 'amphora' | 'chest' | 'statue';

export type ArtifactState =
  | 'seabed'
  | 'bag_attached'
  | 'rising'
  | 'captured'
  | 'smashed';

export interface ArtifactConfig {
  id: string;
  kind: ArtifactKind;
  name: string;
  x: number; // world X
  massKg: number; // kg
  points: number;
}

export interface VentConfig {
  x: number;
  strength: number; // bubble height in px
}

export interface CoralConfig {
  x: number;
  scale: number;
}

export interface CurrentConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number; // horizontal push px/s
  vy: number; // slight vertical swirl px/s
}

export interface DiveConfig {
  diveNumber: number;
  title: string;
  depthLabel: string;
  worldWidth: number;
  worldHeight: number;
  surfaceY: number;
  seabedY: number;
  oxygenDrainRate: number; // % per second
  artifacts: ArtifactConfig[];
  vents: VentConfig[];
  corals: CoralConfig[];
  currents: CurrentConfig[];
}

export interface PlayerSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  oxygen: number;
  snagged: boolean;
  nearArtifactId: string | null;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  dive: number;
  recoveredCount: number;
  totalArtifacts: number;
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get(key: string): Promise<string | null>;
        set(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
