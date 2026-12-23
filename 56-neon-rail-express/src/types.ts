export type GameScreen = 'title' | 'playing' | 'summary' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface StationDef {
  id: string;
  name: string;
  shortName: string;
  /** Normalized board coordinates [0..1] */
  x: number;
  y: number;
  isTerminal?: boolean;
  isJunction?: boolean;
  color: string;
}

export interface TrackSegmentDef {
  id: string;
  from: string;
  to: string;
  /** Distance of this segment in km */
  distanceKm: number;
  /** Visual transit line color */
  color: string;
  /** Optional intermediate bend points in normalized [0..1] coords for crisp metro-map 45/90 geometry */
  waypoints?: Vec2[];
}

export interface WorkZoneDef {
  id: string;
  segmentId: string;
  /** Normalized [0..1] start and end along the segment */
  startRatio: number;
  endRatio: number;
  /** Max safe speed in km/h */
  speedLimitKmh: number;
}

export interface CommuterTrainSpec {
  id: string;
  name: string;
  color: string;
  /** Ordered list of segment IDs from origin to destination */
  routeSegmentIds: string[];
  /** Starting speed dial in km/h */
  initialSpeedKmh: number;
  /** Starting departure delay in minutes from shift start */
  initialDelayMin: number;
  /** Earliest acceptable arrival time (minutes from midnight) */
  windowStartMin: number;
  /** Latest acceptable arrival time (minutes from midnight) */
  windowEndMin: number;
  /** Timed ferry departure at terminal (minutes from midnight), if terminal route */
  ferryDepMin?: number;
  /** Origin station must be cleared by this minute before backup penalties begin */
  backupGraceMin: number;
}

export interface FreightTrainSpec {
  id: string;
  name: string;
  routeSegmentIds: string[];
  speedKmh: number;
  /** Initial distance already traveled along its route at shift start (km) */
  initialDistKm: number;
  /** Departure offset in minutes from shift start (0 = already moving at start) */
  startOffsetMin: number;
}

export interface ShiftDef {
  index: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  /** Shift start time in minutes from midnight (e.g. 480 = 08:00) */
  startTimeMin: number;
  /** Max shift duration in minutes before forced wrap */
  maxDurationMin: number;
  stations: StationDef[];
  segments: TrackSegmentDef[];
  workZones: WorkZoneDef[];
  commuters: CommuterTrainSpec[];
  freights: FreightTrainSpec[];
}

export type TrainStatus =
  | 'holding'
  | 'en_route'
  | 'holding_platform'
  | 'stopped_incident'
  | 'arrived';

export type ArrivalOutcome =
  | 'pending'
  | 'on_time'
  | 'early_backup'
  | 'late'
  | 'missed_ferry';

export interface ActiveCommuter {
  spec: CommuterTrainSpec;
  totalDistanceKm: number;
  /** Distance traveled along route in km */
  distKm: number;
  /** Dialed cruising speed in km/h */
  speedKmh: number;
  /** Current actual speed in km/h (may drop during incident recovery or platform hold) */
  actualSpeedKmh: number;
  /** Dialed departure delay in minutes from shift start */
  delayMin: number;
  /** Scheduled departure minute (shiftStart + delayMin) */
  scheduledDepMin: number;
  /** Actual departure minute once launched */
  actualDepMin: number | null;
  status: TrainStatus;
  outcome: ArrivalOutcome;
  arrivalMin: number | null;
  /** True when projected ETA > windowEndMin */
  isBehindSchedule: boolean;
  /** True when currently inside a work zone above limit */
  isOverspeedingZone: boolean;
  /** Remaining recovery time in simulated minutes after collision/overspeed */
  incidentPauseMin: number;
  /** Accumulated backup seconds */
  backupSec: number;
  /** Whether a work-zone violation already occurred on this train */
  zoneViolations: number;
  /** Recent trail positions in normalized coords */
  trail: Vec2[];
}

export interface ActiveFreight {
  spec: FreightTrainSpec;
  totalDistanceKm: number;
  distKm: number;
  active: boolean;
  finished: boolean;
}

export interface TrackBoostWave {
  routeSegmentIds: string[];
  color: string;
  /** Progress 0..1 */
  progress: number;
  life: number;
}

export interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface SparkBurst {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedShift: number;
  goldBadges: number[];
  muted: boolean;
}

export interface EtaProjection {
  remainingDistKm: number;
  travelTimeMin: number;
  etaMin: number;
  hasWorkZoneAhead: boolean;
  workZoneLimitKmh: number | null;
  formulaText: string;
  status: 'ok' | 'early' | 'late' | 'zone_warn';
  note: string;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    shiftIndex: number;
    clockMin: number;
    selectedTrainId: string | null;
    goldEligible: boolean;
    player: {
      arrivedCount: number;
      totalTrains: number;
      incidents: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(index: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
