import { DiveConfig } from './types';

export const DIVES: DiveConfig[] = [
  {
    diveNumber: 1,
    title: 'Sunlit Shelf',
    depthLabel: '40m Depth',
    worldWidth: 1680,
    worldHeight: 920,
    surfaceY: 165,
    seabedY: 825,
    oxygenDrainRate: 1.75,
    artifacts: [
      {
        id: 'd1_a1',
        kind: 'amphora',
        name: 'Terracotta Amphora',
        x: 520,
        massKg: 205, // V_eq = 0.200 m³
        points: 250,
      },
      {
        id: 'd1_a2',
        kind: 'amphora',
        name: 'Barnacled Amphora',
        x: 920,
        massKg: 256, // V_eq = 0.250 m³
        points: 300,
      },
      {
        id: 'd1_a3',
        kind: 'chest',
        name: 'Ironbound Chest',
        x: 1320,
        massKg: 359, // V_eq = 0.350 m³
        points: 450,
      },
    ],
    vents: [
      { x: 310, strength: 250 },
      { x: 1120, strength: 260 },
    ],
    corals: [
      { x: 720, scale: 0.42 },
    ],
    currents: [
      { x: 640, y: 460, width: 420, height: 110, vx: 58, vy: -8 },
    ],
  },
  {
    diveNumber: 2,
    title: 'Coral Canyon',
    depthLabel: '75m Depth',
    worldWidth: 1920,
    worldHeight: 1020,
    surfaceY: 165,
    seabedY: 920,
    oxygenDrainRate: 2.15,
    artifacts: [
      {
        id: 'd2_a1',
        kind: 'amphora',
        name: 'Gilded Amphora',
        x: 420,
        massKg: 246, // V_eq = 0.240 m³
        points: 300,
      },
      {
        id: 'd2_a2',
        kind: 'chest',
        name: 'Merchant Chest',
        x: 860,
        massKg: 390, // V_eq = 0.380 m³
        points: 450,
      },
      {
        id: 'd2_a3',
        kind: 'statue',
        name: 'Seafarer Statue',
        x: 1260,
        massKg: 513, // V_eq = 0.500 m³
        points: 600,
      },
      {
        id: 'd2_a4',
        kind: 'chest',
        name: 'Captain Strongbox',
        x: 1620,
        massKg: 451, // V_eq = 0.440 m³
        points: 520,
      },
    ],
    vents: [
      { x: 250, strength: 270 },
      { x: 1050, strength: 280 },
      { x: 1470, strength: 260 },
    ],
    corals: [
      { x: 630, scale: 0.48 },
      { x: 1120, scale: 0.45 },
      { x: 1420, scale: 0.44 },
    ],
    currents: [
      { x: 460, y: 420, width: 460, height: 115, vx: 82, vy: 10 },
      { x: 1180, y: 600, width: 480, height: 115, vx: -88, vy: -12 },
    ],
  },
  {
    diveNumber: 3,
    title: 'Abyssal Trench',
    depthLabel: '110m Depth',
    worldWidth: 2140,
    worldHeight: 1120,
    surfaceY: 165,
    seabedY: 1015,
    oxygenDrainRate: 2.5,
    artifacts: [
      {
        id: 'd3_a1',
        kind: 'chest',
        name: 'Sunken Coffer',
        x: 380,
        massKg: 430, // V_eq = 0.420 m³
        points: 500,
      },
      {
        id: 'd3_a2',
        kind: 'statue',
        name: 'Navigator Bust',
        x: 780,
        massKg: 574, // V_eq = 0.560 m³
        points: 680,
      },
      {
        id: 'd3_a3',
        kind: 'statue',
        name: 'Marble Colossus',
        x: 1160,
        massKg: 656, // V_eq = 0.640 m³
        points: 800,
      },
      {
        id: 'd3_a4',
        kind: 'chest',
        name: 'Royal Bullion Chest',
        x: 1560,
        massKg: 533, // V_eq = 0.520 m³
        points: 650,
      },
      {
        id: 'd3_a5',
        kind: 'statue',
        name: 'Oracle of the Deep',
        x: 1880,
        massKg: 718, // V_eq = 0.700 m³
        points: 950,
      },
    ],
    vents: [
      { x: 220, strength: 280 },
      { x: 960, strength: 300 },
      { x: 1720, strength: 290 },
    ],
    corals: [
      { x: 560, scale: 0.50 },
      { x: 920, scale: 0.46 },
      { x: 1360, scale: 0.50 },
      { x: 1760, scale: 0.46 },
    ],
    currents: [
      { x: 360, y: 390, width: 500, height: 115, vx: 102, vy: 12 },
      { x: 960, y: 570, width: 540, height: 120, vx: -112, vy: -14 },
      { x: 1520, y: 740, width: 500, height: 115, vx: 96, vy: 10 },
    ],
  },
];
