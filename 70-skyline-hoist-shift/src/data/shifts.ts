import { MotorGear, ShiftConfig, UpgradeDef } from '../types';

export const GRAVITY = 9.8; // m/s^2

export const MOTOR_GEARS: Record<MotorGear['id'], MotorGear> = {
  eco: {
    id: 'eco',
    keyNum: 1,
    label: 'ECO',
    baseRatedKw: 10,
    hoistSpeedMps: 2.0,
    efficiencyMult: 1.25,
    ambientHeatPerSec: 0,
    color: 0x38d9a9,
    hexColor: '#38d9a9',
  },
  std: {
    id: 'std',
    keyNum: 2,
    label: 'STD',
    baseRatedKw: 22,
    hoistSpeedMps: 2.7,
    efficiencyMult: 1.0,
    ambientHeatPerSec: 1.5,
    color: 0xffb703,
    hexColor: '#ffb703',
  },
  turbo: {
    id: 'turbo',
    keyNum: 3,
    label: 'TURBO',
    baseRatedKw: 42,
    hoistSpeedMps: 3.6,
    efficiencyMult: 0.82,
    ambientHeatPerSec: 4.5,
    color: 0xff595e,
    hexColor: '#ff595e',
  },
};

export const GEAR_ORDER: MotorGear['id'][] = ['eco', 'std', 'turbo'];

export const UPGRADES: UpgradeDef[] = [
  {
    key: 'wattage',
    name: 'Copper Coil Rewind',
    desc: '+20% motor wattage ceiling across all gears',
    costs: [120, 220, 360],
    maxLevel: 3,
  },
  {
    key: 'cooling',
    name: 'Liquid Thermal Cooler',
    desc: '+35% heat dissipation & faster breaker reset',
    costs: [100, 190, 320],
    maxLevel: 3,
  },
  {
    key: 'trolley',
    name: 'High-Speed Trolley',
    desc: '+25% horizontal trolley speed (0 J gravity work!)',
    costs: [90, 170, 290],
    maxLevel: 3,
  },
];

export const SHIFTS: ShiftConfig[] = [
  {
    shiftNumber: 1,
    name: 'Golden Hour Framing',
    subtitle: 'Match wattage to beam mass. Horizontal carry = 0 J gravity work!',
    maxFloors: 3,
    metersPerFloor: 10,
    timeLimitSec: 95,
    parEfficiency: 80,
    girders: [
      { id: 's1-1', massKg: 450, targetFloor: 1, rusted: false, label: 'Light I-Beam' },
      { id: 's1-2', massKg: 750, targetFloor: 2, rusted: false, label: 'Core Girder' },
      { id: 's1-3', massKg: 950, targetFloor: 3, rusted: false, label: 'Heavy Truss' },
    ],
  },
  {
    shiftNumber: 2,
    name: 'Mid-Rise Rush',
    subtitle: 'Watch for rusted steel — its effective mass surges mid-lift!',
    maxFloors: 4,
    metersPerFloor: 10,
    timeLimitSec: 115,
    parEfficiency: 80,
    girders: [
      { id: 's2-1', massKg: 500, targetFloor: 2, rusted: false, label: 'Floor Beam' },
      { id: 's2-2', massKg: 820, targetFloor: 3, rusted: true, label: 'Rusted Girder' },
      { id: 's2-3', massKg: 1100, targetFloor: 4, rusted: false, label: 'Heavy Spine' },
      { id: 's2-4', massKg: 420, targetFloor: 1, rusted: false, label: 'Cross Brace' },
    ],
  },
  {
    shiftNumber: 3,
    name: 'Salvage Steel',
    subtitle: 'High floors multiply Work (W = mgh). Keep E-Brake [E] ready!',
    maxFloors: 5,
    metersPerFloor: 10,
    timeLimitSec: 130,
    parEfficiency: 78,
    girders: [
      { id: 's3-1', massKg: 780, targetFloor: 3, rusted: false, label: 'Std Girder' },
      { id: 's3-2', massKg: 1050, targetFloor: 4, rusted: true, label: 'Rusted Beam' },
      { id: 's3-3', massKg: 480, targetFloor: 2, rusted: false, label: 'Light Rib' },
      { id: 's3-4', massKg: 1200, targetFloor: 5, rusted: true, label: 'Rusted Spine' },
    ],
  },
  {
    shiftNumber: 4,
    name: 'Skyline Spire',
    subtitle: 'Tight sunset margins! Upgrade coils & coolers between shifts.',
    maxFloors: 5,
    metersPerFloor: 12,
    timeLimitSec: 135,
    parEfficiency: 78,
    girders: [
      { id: 's4-1', massKg: 850, targetFloor: 3, rusted: true, label: 'Rusted Core' },
      { id: 's4-2', massKg: 1250, targetFloor: 4, rusted: false, label: 'Box Girder' },
      { id: 's4-3', massKg: 1150, targetFloor: 5, rusted: true, label: 'Rusted Crown' },
      { id: 's4-4', massKg: 750, targetFloor: 2, rusted: false, label: 'Deck Beam' },
      { id: 's4-5', massKg: 1300, targetFloor: 5, rusted: false, label: 'Spire Cap' },
    ],
  },
  {
    shiftNumber: 5,
    name: 'Sunset Finale',
    subtitle: 'Maximum height & heavy rusted steel before nightfall!',
    maxFloors: 6,
    metersPerFloor: 10,
    timeLimitSec: 145,
    parEfficiency: 75,
    girders: [
      { id: 's5-1', massKg: 900, targetFloor: 3, rusted: true, label: 'Rusted Truss' },
      { id: 's5-2', massKg: 1350, targetFloor: 5, rusted: false, label: 'Mega Girder' },
      { id: 's5-3', massKg: 1100, targetFloor: 4, rusted: true, label: 'Rusted Spine' },
      { id: 's5-4', massKg: 1450, targetFloor: 6, rusted: true, label: 'Rusted Crown' },
      { id: 's5-5', massKg: 800, targetFloor: 2, rusted: false, label: 'Brace Beam' },
    ],
  },
];

export function getShiftConfig(shiftNum: number): ShiftConfig {
  const idx = Math.max(0, Math.min(SHIFTS.length - 1, shiftNum - 1));
  return SHIFTS[idx];
}
