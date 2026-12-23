import { LevelDef } from './types';

export const ARENA_WIDTH = 1120;
export const ARENA_HEIGHT = 640;
export const WALL_THICKNESS = 40;

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'SECTOR 01 · FIRST LAW',
    tip: 'Zero friction! Tap thrusters to glide, then fire opposite pulses (or SPACE) to brake.',
    timeLimit: 55,
    parPulses: 12,
    playerStart: { x: 180, y: 320 },
    walls: [
      // Gentle divider creating an S-path
      { x: 520, y: 40, w: 40, h: 240 },
      { x: 520, y: 420, w: 40, h: 180 },
    ],
    bumpers: [
      { x: 540, y: 350, radius: 28 },
    ],
    bays: [
      { x: 920, y: 320, radius: 44 },
    ],
    pucks: [
      { x: 340, y: 320 },
    ],
  },
  {
    id: 2,
    name: 'SECTOR 02 · RICOCHET ALLEY',
    tip: 'Coral bumpers rebound wildly! Keep approach speed low near elastic walls.',
    timeLimit: 65,
    parPulses: 20,
    playerStart: { x: 140, y: 320 },
    walls: [
      { x: 360, y: 40, w: 40, h: 200 },
      { x: 360, y: 400, w: 40, h: 200 },
      { x: 700, y: 180, w: 40, h: 280 },
      // Elastic bumper wall segments
      { x: 500, y: 120, w: 120, h: 32, isBumper: true },
      { x: 500, y: 488, w: 120, h: 32, isBumper: true },
    ],
    bumpers: [
      { x: 560, y: 320, radius: 30 },
    ],
    bays: [
      { x: 940, y: 170, radius: 44 },
      { x: 940, y: 470, radius: 44 },
    ],
    pucks: [
      { x: 250, y: 210 },
      { x: 250, y: 430 },
    ],
  },
  {
    id: 3,
    name: 'SECTOR 03 · REFERENCE FRAME',
    tip: 'Pucks glide forever until acted on — bank gently off cryo-ice walls or brake at the dock!',
    timeLimit: 72,
    parPulses: 24,
    playerStart: { x: 140, y: 500 },
    walls: [
      { x: 320, y: 200, w: 40, h: 400 },
      { x: 580, y: 40, w: 40, h: 380 },
      { x: 820, y: 220, w: 40, h: 380 },
    ],
    bumpers: [
      { x: 200, y: 160, radius: 28 },
      { x: 460, y: 460, radius: 30 },
      { x: 720, y: 150, radius: 28 },
    ],
    bays: [
      { x: 980, y: 140, radius: 44 },
      { x: 980, y: 500, radius: 44 },
    ],
    pucks: [
      { x: 210, y: 340 },
      { x: 460, y: 220 },
    ],
  },
  {
    id: 4,
    name: 'SECTOR 04 · CRYO SLALOM',
    tip: 'Three cargo pucks! Use short braking bursts so pucks settle below safe dock speed.',
    timeLimit: 85,
    parPulses: 32,
    playerStart: { x: 140, y: 320 },
    walls: [
      { x: 300, y: 160, w: 40, h: 320 },
      { x: 540, y: 40, w: 40, h: 200 },
      { x: 540, y: 400, w: 40, h: 200 },
      { x: 780, y: 160, w: 40, h: 320 },
      { x: 340, y: 304, w: 120, h: 32, isBumper: true },
    ],
    bumpers: [
      { x: 670, y: 210, radius: 26 },
      { x: 670, y: 430, radius: 26 },
    ],
    bays: [
      { x: 960, y: 150, radius: 44 },
      { x: 960, y: 320, radius: 44 },
      { x: 960, y: 490, radius: 44 },
    ],
    pucks: [
      { x: 210, y: 130 },
      { x: 210, y: 510 },
      { x: 440, y: 160 },
    ],
  },
  {
    id: 5,
    name: 'SECTOR 05 · ZERO-G CROSSFIRE',
    tip: 'Central elastic core! Loop around the perimeter and match velocity before pushing.',
    timeLimit: 90,
    parPulses: 36,
    playerStart: { x: 150, y: 320 },
    walls: [
      { x: 460, y: 220, w: 200, h: 32, isBumper: true },
      { x: 460, y: 388, w: 200, h: 32, isBumper: true },
      { x: 280, y: 40, w: 40, h: 160 },
      { x: 280, y: 440, w: 40, h: 160 },
      { x: 800, y: 40, w: 40, h: 160 },
      { x: 800, y: 440, w: 40, h: 160 },
    ],
    bumpers: [
      { x: 560, y: 320, radius: 34 },
      { x: 410, y: 140, radius: 24 },
      { x: 710, y: 500, radius: 24 },
    ],
    bays: [
      { x: 960, y: 150, radius: 44 },
      { x: 960, y: 320, radius: 44 },
      { x: 960, y: 490, radius: 44 },
    ],
    pucks: [
      { x: 170, y: 140 },
      { x: 170, y: 500 },
      { x: 380, y: 320 },
    ],
  },
  {
    id: 6,
    name: 'SECTOR 06 · ORBITAL GAUNTLET',
    tip: 'Final cryo-shift! Master equal-and-opposite bursts to clear all 4 cargo bays.',
    timeLimit: 105,
    parPulses: 46,
    playerStart: { x: 130, y: 320 },
    walls: [
      { x: 280, y: 120, w: 40, h: 180 },
      { x: 280, y: 360, w: 40, h: 160 },
      { x: 520, y: 40, w: 40, h: 190 },
      { x: 520, y: 410, w: 40, h: 190 },
      { x: 760, y: 140, w: 40, h: 360 },
      { x: 360, y: 304, w: 120, h: 32, isBumper: true },
      { x: 600, y: 200, w: 120, h: 32, isBumper: true },
      { x: 600, y: 408, w: 120, h: 32, isBumper: true },
    ],
    bumpers: [
      { x: 420, y: 130, radius: 26 },
      { x: 420, y: 510, radius: 26 },
      { x: 660, y: 320, radius: 28 },
    ],
    bays: [
      { x: 950, y: 130, radius: 44 },
      { x: 950, y: 260, radius: 44 },
      { x: 950, y: 385, radius: 44 },
      { x: 950, y: 510, radius: 44 },
    ],
    pucks: [
      { x: 170, y: 140 },
      { x: 170, y: 500 },
      { x: 410, y: 230 },
      { x: 410, y: 410 },
    ],
  },
];
