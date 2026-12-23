import { ContraptionMetrics, LevelConfig } from './types';

// Lever fulcrum notches: 0..6 along an 8-segment beam (load at segment 8, builders at segment 0)
// Notch index i places fulcrum at segment (i + 1):
// Effort Arm = i + 1, Load Arm = 7 - i
// Index 0: 1/7 = 0.14x | Index 1: 2/6 = 0.33x | Index 2: 3/5 = 0.6x
// Index 3: 4/4 = 1.0x  | Index 4: 5/3 = 1.67x | Index 5: 6/2 = 3.0x | Index 6: 7/1 = 7.0x
// Wait: let's make notches clean, intuitive whole/half ratios!
export interface LeverNotchSpec {
  effortArm: number;
  loadArm: number;
  ma: number;
  normX: number; // 0..1 along beam (0 = left builder end, 1 = right load end)
}

export const LEVER_NOTCHES: LeverNotchSpec[] = [
  { effortArm: 2, loadArm: 6, ma: 0.33, normX: 0.25 },
  { effortArm: 3, loadArm: 5, ma: 0.6, normX: 0.375 },
  { effortArm: 4, loadArm: 4, ma: 1.0, normX: 0.5 },
  { effortArm: 5, loadArm: 3, ma: 1.67, normX: 0.625 },
  { effortArm: 6, loadArm: 3, ma: 2.0, normX: 0.67 },
  { effortArm: 6, loadArm: 2, ma: 3.0, normX: 0.75 },
  { effortArm: 8, loadArm: 2, ma: 4.0, normX: 0.82 },
];

export interface PulleyTierSpec {
  level: number;
  label: string;
  movableCount: number;
  supportingStrands: number;
  ma: number;
}

export const PULLEY_TIERS: PulleyTierSpec[] = [
  { level: 0, label: 'Fixed Pulley (1×)', movableCount: 0, supportingStrands: 1, ma: 1.0 },
  { level: 1, label: '1 Movable Loop (2×)', movableCount: 1, supportingStrands: 2, ma: 2.0 },
  { level: 2, label: '2 Movable Loops (4×)', movableCount: 2, supportingStrands: 4, ma: 4.0 },
  { level: 3, label: '3 Movable Loops (6×)', movableCount: 3, supportingStrands: 6, ma: 6.0 },
];

export interface RampTierSpec {
  index: number;
  label: string;
  lengthUnits: number;
  heightUnits: number;
  ma: number;
  footX: number; // World X of ramp bottom foot (top meets keep at x=870)
}

export const RAMP_TIERS: RampTierSpec[] = [
  { index: 0, label: 'Steep (1.5×)', lengthUnits: 1.5, heightUnits: 1, ma: 1.5, footX: 670 },
  { index: 1, label: 'Medium (2.0×)', lengthUnits: 2.0, heightUnits: 1, ma: 2.0, footX: 575 },
  { index: 2, label: 'Gentle (3.0×)', lengthUnits: 3.0, heightUnits: 1, ma: 3.0, footX: 455 },
  { index: 3, label: 'Long (4.0×)', lengthUnits: 4.0, heightUnits: 1, ma: 4.0, footX: 335 },
];

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'I. The Great Lever',
    shortTitle: 'Lv 1: Lever',
    subtitle: 'Slide the fulcrum closer to the stone to multiply builder force.',
    machineMode: 'lever',
    blockWeight: 6,
    crewCount: 2,
    timeLimit: 75,
    targetHeightRatio: 0.36,
    initialFulcrumIndex: 2, // MA 1.0x
    optimalFulcrumIndex: 5, // MA 3.0x (6/2)
    hintText: 'Move the fulcrum right to Notch 6 (Effort 6 / Load 2 = 3.0× MA).',
  },
  {
    id: 2,
    title: 'II. Pulley Rigging',
    shortTitle: 'Lv 2: Pulleys',
    subtitle: 'Add movable pulley loops to halve effort & double rope pulled.',
    machineMode: 'pulley',
    blockWeight: 8,
    crewCount: 2,
    timeLimit: 75,
    targetHeightRatio: 0.56,
    initialPulleyLevel: 0, // Fixed 1x
    optimalPulleyLevel: 2, // 4x (2 movable loops)
    hintText: 'Rig 2 Movable Pulley Loops (4 supporting strands = 4.0× MA).',
  },
  {
    id: 3,
    title: 'III. Ramp & Wedge',
    shortTitle: 'Lv 3: Ramp',
    subtitle: 'Extend the wooden ramp for a gentler slope and drive the wedge.',
    machineMode: 'ramp_wedge',
    blockWeight: 9,
    crewCount: 3,
    timeLimit: 80,
    targetHeightRatio: 0.44,
    initialRampIndex: 0, // 1.5x
    needsWedge: true,
    optimalRampIndex: 2, // 3.0x
    optimalWedge: true,
    hintText: 'Extend the ramp to 3.0× length and set the Lifting Wedge under the stone.',
  },
  {
    id: 4,
    title: 'IV. Compound Contraption',
    shortTitle: 'Lv 4: Compound',
    subtitle: 'Combine Lever + Pulley! Mechanical Advantages multiply together.',
    machineMode: 'compound_lever_pulley',
    blockWeight: 16,
    crewCount: 2,
    timeLimit: 90,
    targetHeightRatio: 0.62,
    initialFulcrumIndex: 2, // 1.0x
    initialPulleyLevel: 0, // 1.0x
    optimalFulcrumIndex: 4, // 2.0x
    optimalPulleyLevel: 2, // 4.0x => 2 * 4 = 8.0x
    hintText: 'Multiply MA: set Lever to 2.0× and Pulleys to 4.0× (2 × 4 = 8.0× MA).',
  },
  {
    id: 5,
    title: 'V. Grand Keep Keystone',
    shortTitle: 'Lv 5: Keystone',
    subtitle: 'Hoist the giant keystone using Ramp, Pulleys, and Keystone Wedge!',
    machineMode: 'grand_keep',
    blockWeight: 24,
    crewCount: 3,
    timeLimit: 100,
    targetHeightRatio: 0.72,
    initialRampIndex: 0, // 1.5x
    initialPulleyLevel: 0, // 1.0x
    needsWedge: true,
    optimalRampIndex: 1, // 2.0x
    optimalPulleyLevel: 2, // 4.0x
    optimalWedge: true, // x1.25 => 10.0x
    hintText: 'Set Ramp to 2.0×+, Pulleys to 4.0×, and place the Keystone Wedge!',
  },
];

export function evaluateContraption(
  level: LevelConfig,
  fulcrumIndex: number,
  pulleyLevel: number,
  rampIndex: number,
  wedgePlaced: boolean
): ContraptionMetrics {
  let leverMA = 1.0;
  let pulleyMA = 1.0;
  let rampMA = 1.0;
  let wedgeBonus = 1.0;
  let formulaText = '';

  const notch = LEVER_NOTCHES[Math.max(0, Math.min(LEVER_NOTCHES.length - 1, fulcrumIndex))];
  const pulley = PULLEY_TIERS[Math.max(0, Math.min(PULLEY_TIERS.length - 1, pulleyLevel))];
  const ramp = RAMP_TIERS[Math.max(0, Math.min(RAMP_TIERS.length - 1, rampIndex))];

  switch (level.machineMode) {
    case 'lever':
      leverMA = notch.ma;
      formulaText = `Effort ${notch.effortArm} ÷ Load ${notch.loadArm} = ${leverMA.toFixed(1)}×`;
      break;
    case 'pulley':
      pulleyMA = pulley.ma;
      formulaText = `${pulley.supportingStrands} Rope Strand${pulley.supportingStrands > 1 ? 's' : ''} = ${pulleyMA.toFixed(1)}×`;
      break;
    case 'ramp_wedge':
      rampMA = ramp.ma;
      wedgeBonus = wedgePlaced ? 1.2 : 1.0;
      formulaText = wedgePlaced
        ? `Ramp ${ramp.lengthUnits.toFixed(1)}× × Wedge 1.2× = ${(rampMA * wedgeBonus).toFixed(1)}×`
        : `Ramp ${ramp.lengthUnits.toFixed(1)}÷1 = ${rampMA.toFixed(1)}× (No Wedge)`;
      break;
    case 'compound_lever_pulley':
      leverMA = notch.ma;
      pulleyMA = pulley.ma;
      formulaText = `Lever ${leverMA.toFixed(1)}× × Pulley ${pulleyMA.toFixed(1)}× = ${(leverMA * pulleyMA).toFixed(1)}×`;
      break;
    case 'grand_keep':
      rampMA = ramp.ma;
      pulleyMA = pulley.ma;
      wedgeBonus = wedgePlaced ? 1.25 : 1.0;
      formulaText = `Ramp ${rampMA.toFixed(1)}× × Pulley ${pulleyMA.toFixed(1)}×${wedgePlaced ? ' × Wedge' : ''} = ${(rampMA * pulleyMA * wedgeBonus).toFixed(1)}×`;
      break;
  }

  const ma = Math.round(leverMA * pulleyMA * rampMA * wedgeBonus * 100) / 100;
  const requiredEffort = level.blockWeight / ma;
  const wedgeMissing = Boolean(level.needsWedge && !wedgePlaced);
  const canLift = !wedgeMissing && level.crewCount * ma >= level.blockWeight - 0.01;
  const distanceMultiplier = Math.max(1, Math.round(ma * 10) / 10);

  return {
    ma,
    leverMA,
    pulleyMA,
    rampMA,
    wedgeBonus,
    requiredEffort,
    availableCrew: level.crewCount,
    distanceMultiplier,
    canLift,
    wedgeMissing,
    formulaText,
  };
}
