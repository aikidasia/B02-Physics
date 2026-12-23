export type MassPackId = 'light' | 'standard' | 'heavy';

export interface MassPackConfig {
  id: MassPackId;
  label: string;
  shortLabel: string;
  massKg: number;
  color: number;
  hex: string;
  description: string;
}

export const MASS_PACKS: Record<MassPackId, MassPackConfig> = {
  light: {
    id: 'light',
    label: 'LIGHT',
    shortLabel: '60 kg',
    massKg: 60,
    color: 0x38e8ff,
    hex: '#38e8ff',
    description: 'High recoil',
  },
  standard: {
    id: 'standard',
    label: 'STD',
    shortLabel: '100 kg',
    massKg: 100,
    color: 0xffc857,
    hex: '#ffc857',
    description: 'Balanced',
  },
  heavy: {
    id: 'heavy',
    label: 'HEAVY',
    shortLabel: '180 kg',
    massKg: 180,
    color: 0xff7b3a,
    hex: '#ff7b3a',
    description: 'Low recoil',
  },
};

export const MASS_PACK_ORDER: MassPackId[] = ['light', 'standard', 'heavy'];

export type PropKind = 'wrench' | 'crate' | 'satellite';

export interface PropSpec {
  kind: PropKind;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  massKg: number;
  radius: number;
  displaySize: number;
  angularVelocity?: number;
}

export interface SolarPanelSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  angleDeg: number;
  angularVelocity: number;
  driftVx?: number;
  driftVy?: number;
  patrolAmpX?: number;
  patrolAmpY?: number;
  patrolSpeed?: number;
  patrolPhase?: number;
}

export interface DebrisShowerConfig {
  enabled: boolean;
  intervalSec: number;
  firstWaveDelaySec: number;
  warningDurationSec: number;
  meteorCount: number;
  meteorSpeed: number;
  directions: Array<'top' | 'right' | 'left'>;
}

export interface LevelDefinition {
  id: number;
  title: string;
  subtitle: string;
  hintDesktop: string;
  hintTouch: string;
  worldWidth: number;
  worldHeight: number;
  spawn: { x: number; y: number };
  airlock: { x: number; y: number; radius: number };
  props: PropSpec[];
  solarPanels: SolarPanelSpec[];
  debris: DebrisShowerConfig;
  parPushes: number;
}

export interface PhysicsBody {
  id: string;
  kind: 'astronaut' | PropKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  massKg: number;
  radius: number;
  angle: number;
  angularVelocity: number;
  isTossedWrench?: boolean;
  lifeSec?: number;
}

export interface SolarPanelBody {
  id: string;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  halfW: number;
  halfH: number;
  angle: number;
  angularVelocity: number;
  patrolAmpX: number;
  patrolAmpY: number;
  patrolSpeed: number;
  patrolPhase: number;
  time: number;
}

export interface MeteoroidBody {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  angularVelocity: number;
  active: boolean;
}

export interface DebrisWarning {
  id: string;
  edge: 'top' | 'right' | 'left';
  worldX: number;
  worldY: number;
  dirX: number;
  dirY: number;
  timeLeft: number;
  totalTime: number;
  spawned: boolean;
}

export interface ForcePairVisual {
  x: number;
  y: number;
  nx: number; // unit vector from astronaut toward object (Action direction)
  ny: number;
  impulse: number;
  astroDv: number;
  objDv: number;
  objLabel: string;
  age: number;
  duration: number;
}

export type GameScreen = 'title' | 'playing' | 'depressurizing' | 'victory' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  levelIndex: number;
  levelTitle: string;
  score: number;
  lives: number;
  maxLives: number;
  pushes: number;
  massPack: MassPackId;
  astronautMassKg: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    speed: number;
  };
  airlock: {
    x: number;
    y: number;
    distance: number;
  };
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
  setMassPack(pack: MassPackId): void;
  triggerPush(aimWorldX: number, aimWorldY: number): boolean;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<string | null>;
        set?: (key: string, value: string) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
