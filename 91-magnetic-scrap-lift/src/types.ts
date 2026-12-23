export type GameScreen = 'title' | 'playing' | 'gameover';
export type CoreMaterial = 'air' | 'iron';

export type ScrapKind =
  | 'steel_bolt'
  | 'steel_plate'
  | 'steel_girder'
  | 'aluminum_scrap'
  | 'aluminum_frame';

export interface ScrapSpec {
  kind: ScrapKind;
  label: string;
  materialLabel: string;
  texture: string;
  isMagnetic: boolean;
  requiredForce: number; // Newtons needed to lift (0 for non-magnetic)
  points: number;
  spriteScale: number;
  hitWidth: number;
  hitHeight: number;
  weightClass: 'light' | 'medium' | 'heavy';
}

export interface MagnetState {
  turns: number;          // N: 10..100 (step 10)
  current: number;        // I: 1..10 A (step 1)
  core: CoreMaterial;     // 'air' (1.0x) or 'iron' (4.5x)
  powerOn: boolean;
  forceNewtons: number;   // Computed N * I * mu
  battery: number;        // 0..100
  heat: number;           // 0..100
  overheated: boolean;
  cooldownRemaining: number; // seconds
}

export interface PlayerSnapshot {
  trolleyX: number;
  cableLength: number;
  magnetX: number;
  magnetY: number;
  powerOn: boolean;
  turns: number;
  current: number;
  core: CoreMaterial;
  forceNewtons: number;
  battery: number;
  heat: number;
  overheated: boolean;
  holdingCount: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  shift: number;
  sortedCount: number;
  quota: number;
  timeRemaining: number;
  rustBotsSwatted: number;
  scrapCount: number;
  activeRustBots: number;
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  setMagnetParams?: (params: Partial<{ turns: number; current: number; core: CoreMaterial; powerOn: boolean }>) => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get: (key: string, defaultValue?: unknown) => Promise<unknown>;
        set: (key: string, value: unknown) => Promise<void>;
        delete?: (key: string) => Promise<void>;
        onAutoSave?: (
          callback: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
