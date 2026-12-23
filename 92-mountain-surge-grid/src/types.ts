export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type MagnetLevel = 0 | 1 | 2;

export interface TurbineState {
  id: 0 | 1;
  label: string;
  rpm: number;
  targetRpm: number;
  angle: number;
  magnetLevel: MagnetLevel;
  magneticFieldT: number; // Tesla (0, 1.0, 1.55)
  fluxRateWbS: number; // ΔΦ/Δt in Wb/s
  inducedKv: number; // ε = -N ΔΦ/Δt in kV
  powerMw: number;
  jammedByLogId: number | null;
}

export interface LogObstacle {
  id: number;
  lane: 0 | 1; // 0 = upper intake, 1 = lower intake
  x: number; // normalized 0..1 across reservoir approach
  yOffset: number;
  bobPhase: number;
  jammed: boolean;
  cleared: boolean;
}

export type BreakerId = 'gen' | 'line' | 'town';

export interface BreakerState {
  id: BreakerId;
  label: string;
  tripped: boolean;
  reason: string;
  warningProgress: number; // 0..1 before tripping
}

export interface GridTelemetry {
  shiftDuration: number;
  shiftElapsed: number;
  shiftRemaining: number;
  clockText: string; // e.g. "18:45"
  demandMw: number;
  generatedMw: number;
  lineLossMw: number;
  deliveredMw: number;
  efficiencyPct: number;
  genVoltageKv: number;
  lineVoltageKv: number;
  lineCurrentA: number;
  townVoltageKv: number;
  townVoltageStatus: 'ok' | 'low' | 'high';
  stepUpRatio: number;
  stepDownDenom: number;
  stability: number; // 0..100
  isDeficit: boolean;
  heatRatio: number; // 0..1 visual thermal glow on transmission lines
  score: number;
  logsCleared: number;
  breakersReset: number;
  avgEfficiencyPct: number;
  peakDeliveredMw: number;
}

export interface SavedProgress {
  bestScore: number;
  bestEfficiency: number;
  shiftsCompleted: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    player: {
      stability: number;
      deliveredMw: number;
      demandMw: number;
      stepUpRatio: number;
      stepDownDenom: number;
      lineLossMw: number;
      shiftRemaining: number;
    };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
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
        setControls?: (config: unknown) => void;
      };
    };
  }
}
