export type MaterialType = 'road' | 'wood' | 'steel';
export type ToolType = MaterialType | 'delete';
export type GameScreen = 'title' | 'playing' | 'testing' | 'gameover';

export interface MaterialSpec {
  id: MaterialType;
  label: string;
  costPerUnit: number;     // Cost per grid unit (60px)
  weightPerUnit: number;   // Mass in kg per grid unit
  maxLengthUnits: number;  // Maximum span length in grid units
  stiffness: number;       // Axial stiffness coefficient
  maxTension: number;      // Breaking axial tension force
  maxCompression: number;  // Buckling axial compression force
  thickness: number;       // Visual beam thickness in px
  baseColor: number;
  highlightColor: number;
}

export interface AnchorDef {
  gx: number;
  gy: number;
  isPier?: boolean;
  pierIntegrityMax?: number;
}

export interface BlueprintEdgeHint {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  material: MaterialType;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  spanUnits: number;       // Gorge width in grid units (each unit = 60px)
  gridCols: number;        // Total columns across gorge (left cliff anchor = 0, right = spanUnits)
  deckGy: number;          // Grid row of the road deck (0 = deck line, negative = above, positive = below)
  minGy: number;           // Highest buildable row (negative)
  maxGy: number;           // Lowest buildable row (positive)
  anchors: AnchorDef[];
  budget: number;
  weightLimitKg: number;
  truckType: 'cargo' | 'heavy';
  truckMass: number;       // Physics load weight
  truckSpeed: number;      // World px/sec
  waterBaseGy: number;     // Starting river surface in grid rows below deck
  waterRiseRate: number;   // Grid units per second during Load Test
  waterMaxGy: number;      // Highest floodwater crest (smaller = higher up)
  riverCurrentSpeed: number;
  engineerTip: string;
  hintEdges: BlueprintEdgeHint[];
}

export interface TrussNode {
  id: number;
  x: number;
  y: number;
  oldX: number;
  oldY: number;
  initX: number;
  initY: number;
  gx: number;
  gy: number;
  pinned: boolean;
  isAnchor: boolean;
  isPier: boolean;
  pierIntegrity: number;
  pierIntegrityMax: number;
  eroded: boolean;
  mass: number;
  invMass: number;
}

export interface TrussBeam {
  id: number;
  nodeA: number;
  nodeB: number;
  material: MaterialType;
  restLength: number;
  lengthUnits: number;
  cost: number;
  weightKg: number;
  stiffness: number;
  maxTension: number;
  maxCompression: number;
  broken: boolean;
  /** Signed normalized stress: > 0 is tension, < 0 is compression. |stress| >= 1 breaks. */
  stress: number;
  peakStress: number;
  snapTime: number;
}

export interface SnapEvent {
  beamId: number;
  material: MaterialType;
  x: number;
  y: number;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  mode: 'tension' | 'compression';
}

export interface TruckState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  wheelAngle: number;
  rearWheelX: number;
  rearWheelY: number;
  frontWheelX: number;
  frontWheelY: number;
  onRoad: boolean;
  inWater: boolean;
  splashed: boolean;
  reachedGoal: boolean;
  suspensionOffset: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestCost: number;
  bestWeight: number;
}

export interface SaveData {
  unlockedLevel: number;
  totalFundsEarned: number;
  levels: Record<number, LevelProgress>;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    levelIndex: number;
    levelName: string;
    budgetUsed: number;
    budgetMax: number;
    weightUsed: number;
    weightLimit: number;
    beamCount: number;
    nodeCount: number;
    peakStress: number;
    snappedCount: number;
    waterLevelY: number;
    player: { x: number; y: number; reachedGoal: boolean; inWater: boolean };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(index: number): void;
  loadHintBridge(): void;
  startTest(): void;
  stopTest(): void;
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
        hide?: () => void;
      };
    };
  }
}
