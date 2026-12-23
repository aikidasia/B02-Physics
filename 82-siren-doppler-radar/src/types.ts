export type GamePhase = 'title' | 'playing' | 'gameover';

export type EmitterKind = 'ambulance' | 'speeder' | 'storm';

export type TargetStatus = 'active' | 'cited' | 'cleared' | 'breached' | 'passed';

export interface CorridorConfig {
  id: number;
  label: string;
  yNorm: number; // Normalized Y position within the radar playfield (0..1)
  speedLimit: number; // m/s
}

export interface WavefrontRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  vRatio: number; // v_s / c at emission time
  isStorm: boolean;
}

export interface DopplerReadout {
  f0: number;
  c: number;
  fFront: number | null; // null when supersonic (v_s >= c)
  fBack: number;
  mach: number;
  isSupersonic: boolean;
  machAngleDeg: number | null;
  compressionRatio: number; // fFront / fBack (or Infinity if supersonic)
  smogLevel: number; // 0..1
  displayFFront: string;
  displayFBack: string;
}

export interface RadarTarget {
  id: number;
  callsign: string;
  kind: EmitterKind;
  corridorId: number;
  x: number;
  y: number;
  trueSpeed: number; // m/s
  speedLimit: number; // m/s
  f0: number; // Source rest frequency (Hz)
  status: TargetStatus;
  emitAccum: number;
  rings: WavefrontRing[];
  smogInterference: number; // 0..1
  noiseSeed: number;
  machBoomPlayed: boolean;
  resolvedTimer: number;
  isSpeeder: boolean;
  sprite?: Phaser.GameObjects.Image;
}

export interface SmogPatch {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  density: number; // 0..1
  clearedTimer: number; // > 0 while dispersed by pulse burst
  phase: number;
}

export interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface CitationBeam {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: number;
  timer: number;
  duration: number;
}

export interface FloatingCallout {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  timer: number;
  duration: number;
}

export interface CitationRecord {
  id: number;
  callsign: string;
  kind: EmitterKind;
  trueSpeed: number;
  estSpeed: number;
  fine: number;
  verdict: 'cited' | 'cleared' | 'wrong' | 'breach';
  accuracyPct: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  name: string;
  subtitle: string;
  quota: number; // targets to resolve to finish shift
  baseWaveSpeed: number; // m/s (normally 340)
  corridorLimits: [number, number, number];
  spawnInterval: number; // seconds
  maxActive: number;
  smogCount: number;
  supersonicChance: number;
  stormChance: number;
  stormSurgeEnabled: boolean;
  speederChance: number;
}

export interface GameStats {
  score: number;
  finesTotal: number;
  shift: number;
  shiftName: string;
  shiftProgress: number;
  shiftQuota: number;
  streak: number;
  bestStreak: number;
  integrity: number;
  maxIntegrity: number;
  correctCount: number;
  totalAttempts: number;
  machCaught: number;
  waveSpeed: number;
  stormSurgeActive: boolean;
  stormSurgeTimer: number;
  pulseCooldown: number;
  pulseMaxCooldown: number;
  highScore: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  stats: GameStats;
  selectedTarget: {
    id: number;
    callsign: string;
    kind: EmitterKind;
    corridorLabel: string;
    speedLimit: number;
    trueSpeed: number;
    readout: DopplerReadout;
    gateProgress: number; // 0..1 proximity to radar gate
    isUrgent: boolean;
  } | null;
  recentCitations: CitationRecord[];
  banner: {
    title: string;
    subtitle: string;
    tone: 'cyan' | 'amber' | 'red' | 'green';
  } | null;
  lastFeedback: {
    text: string;
    tone: 'good' | 'bad' | 'info';
    seq: number;
  } | null;
}

export interface GameHandle {
  state: {
    screen: GamePhase;
    score: number;
    lives: number;
    shift: number;
    streak: number;
    activeTargets: number;
    selectedTargetId: number | null;
    waveSpeed: number;
    pulseReady: boolean;
    player: {
      x: number;
      y: number;
      integrity: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectFirstTarget?: () => boolean;
  triggerPulse?: () => boolean;
  submitAction?: (action: 'cite' | 'clear', estSpeed?: number) => boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete?(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
