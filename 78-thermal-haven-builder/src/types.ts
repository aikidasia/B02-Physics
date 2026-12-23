export type MaterialType = 'EMPTY' | 'METAL' | 'INSULATION' | 'VENT' | 'FOIL';

export type CellKind =
  | 'OUTSIDE_COLD'
  | 'OUTSIDE_HOT'
  | 'WOOD_FRAME'
  | 'GLASS'
  | 'HEATER'
  | 'ROOM'
  | 'SLOT';

export type BiomeType = 'arctic' | 'desert' | 'haven';

export interface MaterialSpec {
  id: MaterialType;
  label: string;
  shortTag: string;
  cost: number;
  frame: number; // -1 for EMPTY
  conductivity: number;
  convectionUp: number;
  convectionSide: number;
  irReflect: number;
  irAbsorb: number;
  irTransmit: number;
  hotkey: string;
  accentHex: number;
}

export interface ZoneTarget {
  id: string;
  label: string;
  minTemp: number | null; // null means no lower bound
  maxTemp: number | null; // null means no upper bound
  icon: 'cabin' | 'cooker' | 'sensor';
}

export interface AppliancePlacement {
  col: number;
  row: number;
  frame: number; // 0 = stove, 1 = solar pot, 2 = sensor console
}

export interface IrEmitter {
  col: number;
  row: number;
  dx: number;
  dy: number;
}

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  biome: BiomeType;
  scienceTopic: string;
  hint: string;
  winInsight: string;
  budget: number;
  threeStarBudgetLeft: number;
  twoStarBudgetLeft: number;
  hasSolarFlare: boolean;
  cols: number;
  rows: number;
  /**
   * Legend for layout strings:
   * 'C' = OUTSIDE_COLD (-25C)
   * 'H' = OUTSIDE_HOT (+45C, desert sun)
   * '#' = WOOD_FRAME (structural insulated timber)
   * 'G' = GLASS (transparent solar lid: transmits IR, blocks wind)
   * 'S' = HEATER (potbelly stove, warm source)
   * '.' = SLOT (buildable, starts EMPTY)
   * 'm' = SLOT pre-filled with METAL (refundable/editable)
   * 'i' = SLOT pre-filled with INSULATION
   * 'v' = SLOT pre-filled with VENT
   * 'f' = SLOT pre-filled with FOIL
   * 'A' = ROOM zone A (first target)
   * 'B' = ROOM zone B (second target)
   * 'K' = ROOM zone A with high IR absorber (Solar Cooker / Kiln)
   * 'Q' = ROOM zone B with high IR absorber (Solar Collector / Kiln)
   */
  layout: string[];
  zones: ZoneTarget[];
  appliances: AppliancePlacement[];
  irEmitters: IrEmitter[];
}

export interface SimCell {
  col: number;
  row: number;
  kind: CellKind;
  material: MaterialType;
  zoneId: string | null;
  absorber: boolean;
  temp: number;
  prevTemp: number;
  condFluxX: number; // positive = heat flowing right
  condFluxY: number; // positive = heat flowing down
  convFluxY: number; // positive = warm air rising upward
  irHit: number;
  irReflected: boolean;
}

export interface IrRaySegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  reflected: boolean;
  intensity: number;
}

export interface ZoneStatus {
  id: string;
  label: string;
  avgTemp: number;
  minTemp: number | null;
  maxTemp: number | null;
  inRange: boolean;
  tooCold: boolean;
  tooHot: boolean;
}

export interface SaveData {
  schemaVersion: number;
  unlockedLevel: number;
  starsByLevel: Record<number, number>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    level: number;
    creditsLeft: number;
    budget: number;
    selectedTool: MaterialType;
    flareActive: boolean;
    testProgress: number;
    zones: ZoneStatus[];
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  placeMaterial?(col: number, row: number, mat: MaterialType): boolean;
  triggerTest?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, fallback: T): Promise<T>;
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
