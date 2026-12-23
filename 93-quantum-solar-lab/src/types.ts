export type MetalId = 'Na' | 'Zn' | 'Cu' | 'Pt';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type FlareState = 'calm' | 'warning' | 'active';

export interface MetalSpec {
  id: MetalId;
  name: string;
  workFunctionEv: number;
  thresholdNm: number;
  plateColor: number;
  plateAccent: number;
  chargeMultiplier: number;
  heatRate: number;
}

export interface LabSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  cleared: number;
  combo: number;
  metal: MetalId;
  wavelengthNm: number;
  intensityPct: number;
  photonEnergyEv: number;
  workFunctionEv: number;
  kineticEnergyEv: number;
  aboveThreshold: boolean;
  photocurrentUa: number;
  chargePct: number;
  plateTempPct: number;
  overheated: boolean;
  flareState: FlareState;
  flareTimer: number;
  debrisCount: number;
  muted: boolean;
  player: {
    metal: MetalId;
    wavelengthNm: number;
    intensityPct: number;
    chargePct: number;
  };
}

export interface GameHandle {
  state: LabSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  setMetal(id: MetalId): void;
  setWavelength(nm: number): void;
  setIntensity(pct: number): void;
  fireLaser(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<unknown>;
        set?: (key: string, value: unknown) => Promise<void>;
      };
      gamepad?: {
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
