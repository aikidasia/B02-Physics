export type ChallengeId = 'glider' | 'spoiler' | 'gauntlet' | 'sandbox';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface ChallengeConfig {
  id: ChallengeId;
  name: string;
  shortName: string;
  tag: string;
  description: string;
  mode: 'lift' | 'downforce' | 'sandbox';
  targetDistanceM: number;
  baseWindSpeed: number;
  targetForceKN: number; // positive for lift, negative for downforce, 0 for sandbox
  initialCamber: number;
  initialAoa: number;
  pocketIntervalSec: number;
  pocketStrength: number; // 0 to 1
  allowWindSlider: boolean;
}

export interface AeroState {
  camber: number; // -10 to +12 (%)
  aoaDeg: number; // -22 to +22 (deg)
  windSpeed: number; // m/s
  densityFactor: number; // 1.0 normal, < 1.0 inside low-pressure pocket
  cl: number;
  cd: number;
  liftN: number;
  dragN: number;
  stallFactor: number; // 0 (laminar) to 1 (deep stall)
  isStalling: boolean;
  vTop: number; // m/s
  vBot: number; // m/s
  pTopKpa: number;
  pBotKpa: number;
  deltaPKpa: number; // pBot - pTop (positive = upward lift pressure diff)
  upperCp: number[]; // chordwise pressure coefficient on upper surface
  lowerCp: number[]; // chordwise pressure coefficient on lower surface
}

export interface RunResult {
  passed: boolean;
  reason: string;
  distanceM: number;
  targetDistanceM: number;
  peakForceKN: number;
  score: number;
  challengeId: ChallengeId;
}

export interface SaveData {
  completed: ChallengeId[];
  bestScores: Partial<Record<ChallengeId, number>>;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    challengeId: ChallengeId;
    distanceM: number;
    targetDistanceM: number;
    camber: number;
    aoaDeg: number;
    windSpeed: number;
    liftKN: number;
    dragKN: number;
    stallFactor: number;
    inPocket: boolean;
    player: { x: number; y: number; yNorm: number; vy: number };
    [key: string]: unknown;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startChallenge(id: ChallengeId): void;
  setControls(camber?: number, aoaDeg?: number, windSpeed?: number): void;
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
        setControls(config: unknown): void;
      };
    };
  }
}
