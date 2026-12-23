import { LevelConfig, PieceType } from './types';

export const WORLD_WIDTH = 1860;
export const GROUND_Y = 610;
export const PX_PER_METER = 10;
export const LIFT_START_X = 95;
export const LIFT_TOP_X = 270;
export const STATION_X = 1670;
export const STATION_HEIGHT_M = 4.5;

export const PIECE_LABELS: Record<PieceType, { label: string; short: string; desc: string; color: number }> = {
  hill: {
    label: 'Camel Hill',
    short: 'Hill',
    desc: 'Smooth hill: converts KE back into PE',
    color: 0x3b82f6,
  },
  dip: {
    label: 'Speed Dip',
    short: 'Dip',
    desc: 'Deep trough: converts PE into high KE',
    color: 0xf59e0b,
  },
  loop: {
    label: 'Vertical Loop',
    short: 'Loop',
    desc: '360° loop! Needs high KE to stay on track',
    color: 0xef4444,
  },
  double_dip: {
    label: 'Double Dip',
    short: '2× Dip',
    desc: 'Twin airtime humps for huge thrill points',
    color: 0x8b5cf6,
  },
  steep_drop: {
    label: 'Steep Drop',
    short: 'Drop',
    desc: 'Plunging drop for maximum kinetic surge',
    color: 0x10b981,
  },
};

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: '1. Valley Warm-Up',
    subtitle: 'Trade PE = mgh into KE = ½mv²',
    tip: 'Drag glowing handles! Keep hills below the golden energy line so the train reaches the station.',
    liftHeightM: 32,
    friction: 0.012,
    initialNodes: [
      { x: 560, yOffsetM: 7 },
      { x: 920, yOffsetM: 22 },
      { x: 1290, yOffsetM: 9 },
    ],
    dinos: [
      { id: 'd1', kind: 'bronto', x: 740, boostSpeed: 5.5, radius: 135 },
    ],
    unlockPiece: 'loop',
    targetThrill: 450,
  },
  {
    id: 2,
    name: '2. Dino Boost Ridge',
    subtitle: 'Use Dino Cheer Speed Boosts!',
    tip: 'Dip low near the friendly dinosaurs! Their roar cheer adds Kinetic Energy to clear taller hills.',
    liftHeightM: 30,
    friction: 0.014,
    initialNodes: [
      { x: 520, yOffsetM: 6 },
      { x: 840, yOffsetM: 28 },
      { x: 1160, yOffsetM: 8 },
      { x: 1410, yOffsetM: 18 },
    ],
    dinos: [
      { id: 'd1', kind: 'trike', x: 530, boostSpeed: 7.5, radius: 145 },
      { id: 'd2', kind: 'bronto', x: 1170, boostSpeed: 6.5, radius: 145 },
    ],
    unlockPiece: 'double_dip',
    targetThrill: 650,
  },
  {
    id: 3,
    name: '3. Loop-the-Loop!',
    subtitle: 'Master Centripetal Kinetic Energy',
    tip: 'Place a Vertical Loop in a low valley where KE = ½mv² is highest so the train never stalls upside-down!',
    liftHeightM: 38,
    friction: 0.013,
    initialNodes: [
      { x: 540, yOffsetM: 6 },
      { x: 860, yOffsetM: 7, loopRadius: 86 },
      { x: 1230, yOffsetM: 19 },
      { x: 1450, yOffsetM: 8 },
    ],
    dinos: [
      { id: 'd1', kind: 'bronto', x: 550, boostSpeed: 6.0, radius: 140 },
    ],
    unlockPiece: 'steep_drop',
    requireLoop: true,
    targetThrill: 950,
  },
  {
    id: 4,
    name: '4. Volcanic Plunge',
    subtitle: 'High PE Drop & Friction Balance',
    tip: 'Longer tracks lose more energy to thermal friction. Drop steeply into the loop and catch the Triceratops cheer!',
    liftHeightM: 42,
    friction: 0.016,
    initialNodes: [
      { x: 490, yOffsetM: 6 },
      { x: 780, yOffsetM: 6, loopRadius: 96 },
      { x: 1100, yOffsetM: 24 },
      { x: 1360, yOffsetM: 6 },
    ],
    dinos: [
      { id: 'd1', kind: 'trike', x: 1080, boostSpeed: 6.5, radius: 145 },
      { id: 'd2', kind: 'bronto', x: 1370, boostSpeed: 6.0, radius: 140 },
    ],
    requireLoop: true,
    targetThrill: 1200,
  },
  {
    id: 5,
    name: '5. Grand Dino Coaster',
    subtitle: 'Ultimate Energy Architect Challenge',
    tip: 'Sculpt your dream mega-coaster! Combine drops, loops, and dino cheers for a record Thrill Score!',
    liftHeightM: 46,
    friction: 0.015,
    initialNodes: [
      { x: 470, yOffsetM: 6 },
      { x: 740, yOffsetM: 6, loopRadius: 98 },
      { x: 1040, yOffsetM: 23 },
      { x: 1270, yOffsetM: 6, loopRadius: 78 },
      { x: 1490, yOffsetM: 13 },
    ],
    dinos: [
      { id: 'd1', kind: 'bronto', x: 490, boostSpeed: 6.5, radius: 145 },
      { id: 'd2', kind: 'trike', x: 1050, boostSpeed: 7.5, radius: 145 },
    ],
    requireLoop: true,
    targetThrill: 1600,
  },
];
