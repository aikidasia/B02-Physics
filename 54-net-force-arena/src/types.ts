export type Side = 'left' | 'right';

export type BotTypeId = 'bot_10n' | 'bot_20n' | 'bot_30n' | 'bot_50n';

export interface BotCatalogEntry {
  id: BotTypeId;
  name: string;
  force: number; // Newtons
  mass: number;
  textureKey: string;
  animKey: string;
  color: number;
  badgeHex: string;
  displayHeightRatio: number; // relative to arena reference scale
}

export interface DeployedBot {
  uid: number;
  typeId: BotTypeId;
  side: Side;
  force: number;
  locked: boolean; // pre-placed by level challenge
  slotIndex: number;
}

export type RoundGoalType = 'balance' | 'pull_right' | 'pull_left';

export interface RoundConfig {
  id: number;
  title: string;
  subtitle: string;
  goalType: RoundGoalType;
  goalLabel: string;
  hint: string;
  /** Pre-placed locked bots on the rope */
  lockedLeft: BotTypeId[];
  lockedRight: BotTypeId[];
  /** Starting knot offset in meters (-targetDist..+targetDist) */
  initialKnotMeters: number;
  /** Starting knot velocity in m/s (demonstrates Newton's 1st law!) */
  initialVelocity: number;
  /** Distance from center (0) to either target line in meters */
  targetDistanceMeters: number;
  /** Max safe |F_net| in Newtons before weakened center segment frays & snaps */
  maxSafeNetForce: number;
  /** Seconds required to hold equilibrium for 'balance' goals */
  holdSeconds: number;
  /** Round time limit during pull phase in seconds */
  timeLimitSeconds: number;
  /** Base rope/sled mass in kg */
  baseMass: number;
  /** Points reward for clearing */
  rewardPoints: number;
}

export interface TurboUpgradeTier {
  level: number;
  name: string;
  bonusNewtons: number;
  chargeSeconds: number;
  durationSeconds: number;
  cost: number;
  description: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  highestRound: number;
  turboLevel: number; // 0 = locked, 1..3 = Mk I..III
  sparks: number;
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'shop' | 'gameover' | 'victory';
export type RoundPhase = 'setup' | 'pulling' | 'snapped' | 'won' | 'failed' | 'tie';

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: RoundPhase;
  score: number;
  lives: number;
  round: number;
  totalRounds: number;
  sparks: number;
  turboLevel: number;
  turboCharge: number; // 0..1
  turboActive: boolean;
  leftForce: number;
  rightForce: number;
  netForce: number;
  maxSafeNetForce: number;
  ropeIntegrity: number; // 0..100
  knotMeters: number;
  velocity: number;
  acceleration: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  deployBot(side: Side, typeId: BotTypeId): boolean;
  triggerWhistle(): void;
  triggerTurbo(): boolean;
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
        setControls(controls: unknown | null): void;
      };
    };
  }
}
