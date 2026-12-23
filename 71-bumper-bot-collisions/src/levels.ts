import { LevelDef } from './types';

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'Elastic Transfer',
    subtitle: 'Equal-Mass Momentum Conservation',
    hint: 'Elastic Ring: A head-on hit between equal masses transfers 100% of velocity!',
    maxShots: 3,
    defaultMode: 'elastic',
    defaultTreads: false,
    defaultAim: { x: 250, y: 0 },
    bodies: [
      { id: 'bot_1', kind: 'player', x: 185, y: 270, mass: 2, radius: 28, mode: 'elastic' },
      { id: 'crate_1', kind: 'crate', x: 470, y: 270, mass: 2, radius: 28 },
    ],
    bays: [
      { id: 'Bay A', x: 755, y: 270, size: 78 },
    ],
    oils: [],
    walls: [
      { x: 420, y: 115, w: 110, h: 22 },
      { x: 420, y: 403, w: 110, h: 22 },
    ],
  },
  {
    id: 2,
    name: 'Magnetic Coupler',
    subtitle: 'Perfectly Inelastic Center-of-Mass Lock',
    hint: 'Heavy bot (4kg) + Elastic launches crate too fast over oil! Switch to Magnetic Coupler.',
    maxShots: 3,
    defaultMode: 'magnetic',
    defaultTreads: false,
    defaultAim: { x: 310, y: 0 },
    bodies: [
      { id: 'bot_1', kind: 'player', x: 165, y: 270, mass: 4, radius: 31, mode: 'magnetic' },
      { id: 'crate_1', kind: 'crate', x: 405, y: 270, mass: 2, radius: 27 },
    ],
    bays: [
      { id: 'Bay A', x: 645, y: 270, size: 80 },
    ],
    oils: [
      { id: 'oil_1', x: 775, y: 270, rx: 95, ry: 68, rotation: 0.1, driftAngle: 0.25 },
    ],
    walls: [
      { x: 24, y: 110, w: 912, h: 18 },
      { x: 24, y: 412, w: 912, h: 18 },
    ],
  },
  {
    id: 3,
    name: 'Relay Ricochet',
    subtitle: 'Two-Stage Elastic Chain Reaction',
    hint: 'Use Elastic mode to strike the Relay Bot at an angle and bank the crate into Bay A.',
    maxShots: 3,
    defaultMode: 'elastic',
    defaultTreads: false,
    defaultAim: { x: 320, y: -105 },
    bodies: [
      { id: 'bot_1', kind: 'player', x: 155, y: 375, mass: 2, radius: 28, mode: 'elastic' },
      { id: 'relay_1', kind: 'relay', x: 445, y: 275, mass: 2, radius: 28, mode: 'elastic' },
      { id: 'crate_1', kind: 'crate', x: 600, y: 180, mass: 2, radius: 28 },
    ],
    bays: [
      { id: 'Bay A', x: 785, y: 155, size: 80 },
    ],
    oils: [
      { id: 'oil_1', x: 540, y: 395, rx: 105, ry: 55, rotation: -0.18, driftAngle: 1.4 },
    ],
    walls: [
      { x: 300, y: 24, w: 26, h: 205 },
      { x: 625, y: 290, w: 26, h: 226 },
    ],
  },
  {
    id: 4,
    name: 'Oil Slick Calibration',
    subtitle: 'High-Traction Treads & Heavy Cargo',
    hint: 'Equip High-Traction Treads to cross the oil slick cleanly and push the 5kg Heavy Crate!',
    maxShots: 3,
    defaultMode: 'elastic',
    defaultTreads: true,
    defaultAim: { x: 420, y: 0 },
    bodies: [
      { id: 'bot_1', kind: 'player', x: 140, y: 270, mass: 4, radius: 31, mode: 'elastic' },
      { id: 'crate_heavy_1', kind: 'heavy_crate', x: 555, y: 270, mass: 5, radius: 32 },
    ],
    bays: [
      { id: 'Bay A', x: 805, y: 270, size: 82 },
    ],
    oils: [
      { id: 'oil_1', x: 350, y: 270, rx: 120, ry: 78, rotation: 0.08, driftAngle: 1.55 },
    ],
    walls: [
      { x: 240, y: 115, w: 220, h: 20 },
      { x: 240, y: 405, w: 220, h: 20 },
    ],
  },
  {
    id: 5,
    name: 'Dual Bay Automation',
    subtitle: 'Full Warehouse Calibration',
    hint: 'Dock both crates! Use Elastic hits or Magnetic Coupler + Treads across multiple launches.',
    maxShots: 4,
    defaultMode: 'elastic',
    defaultTreads: true,
    defaultAim: { x: 310, y: -115 },
    bodies: [
      { id: 'bot_1', kind: 'player', x: 155, y: 270, mass: 3, radius: 29, mode: 'elastic' },
      { id: 'crate_1', kind: 'crate', x: 430, y: 165, mass: 2, radius: 27 },
      { id: 'crate_heavy_2', kind: 'heavy_crate', x: 450, y: 375, mass: 4, radius: 31 },
    ],
    bays: [
      { id: 'Bay A', x: 775, y: 145, size: 80 },
      { id: 'Bay B', x: 775, y: 395, size: 82 },
    ],
    oils: [
      { id: 'oil_1', x: 615, y: 155, rx: 88, ry: 55, rotation: 0.12, driftAngle: -1.35 },
      { id: 'oil_2', x: 310, y: 355, rx: 85, ry: 52, rotation: -0.15, driftAngle: 1.45 },
    ],
    walls: [
      { x: 480, y: 256, w: 240, h: 28 },
    ],
  },
];
