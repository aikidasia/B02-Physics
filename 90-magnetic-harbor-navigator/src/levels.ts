import { LevelConfig } from './types';

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const LEVELS: LevelConfig[] = [
  // =========================================================================
  // LEVEL 1: CALM COVE — Tranquil, tide-free tutorial cove
  // Teaches: Blue(S) attracts, Red(N) repels over bumper, opposite poles bridge gaps
  // =========================================================================
  {
    id: 1,
    name: 'Calm Cove',
    subtitle: 'Tranquil waters — learn attraction, repulsion & magnetic bridges',
    start: { x: 140, y: 420 },
    goal: { x: 1120, y: 300 },
    goalRadius: 56,
    parTimeGold: 22,
    parTimeSilver: 40,
    parFuelGold: 75,
    parFuelSilver: 45,
    hasFog: false,
    docks: [
      // Outer harbor borders (wooden breakwaters)
      { x: 0, y: 0, w: 1280, h: 72 },
      { x: 0, y: 656, w: 1280, h: 64 },
      { x: 0, y: 72, w: 48, h: 584 },
      { x: 1232, y: 72, w: 48, h: 584 },
      // Gentle cove piers framing the channel
      { x: 350, y: 72, w: 72, h: 165 },
      { x: 710, y: 465, w: 72, h: 191 },
    ],
    magnets: [
      // M1: Starts facing wrong way (Red facing boat) so player rotates/clicks it to Blue(S) to pull boat in!
      {
        id: 'm1',
        x: 345,
        y: 410,
        angle: Math.PI, // Red points left toward boat initially -> click/drag to flip Blue left!
        strength: 1.2,
        radius: 295,
      },
      // M2: Right next to the rubber bumper — attract with Blue, then flip to Red(N) to repel over bumper!
      {
        id: 'm2',
        x: 545,
        y: 355,
        angle: 0.2,
        strength: 1.25,
        radius: 255,
      },
      // M3 & M4: Opposite-pole bridge pair guiding boat across the cove to the Lighthouse
      {
        id: 'm3',
        x: 815,
        y: 320,
        angle: Math.PI * 0.65,
        strength: 1.15,
        radius: 245,
      },
      {
        id: 'm4',
        x: 1005,
        y: 295,
        angle: -Math.PI * 0.35,
        strength: 1.15,
        radius: 245,
      },
    ],
    crates: [
      // Non-magnetic plastic crate off to the side to demonstrate magnets ignore it
      { id: 'c1_p1', x: 470, y: 550, kind: 'plastic', size: 54 },
      { id: 'c1_a1', x: 890, y: 525, kind: 'aluminum', size: 54, breakableByAlloy: true },
    ],
    bumpers: [
      // Low rubber bumper between M2 and M3 — flip M2 to Red(N) to repel right over it!
      { x: 648, y: 342, angle: Math.PI / 2, length: 120, hopSpeed: 115 },
    ],
    tideZones: [],
    compasses: [
      { x: 240, y: 240 },
      { x: 650, y: 175 },
      { x: 925, y: 180 },
    ],
    buoys: [
      { x: 140, y: 420, isStart: true },
      { x: 520, y: 470 },
    ],
    hints: [
      {
        x: 285,
        y: 548,
        text: 'BLUE (S) attracts • RED (N) repels\nDrag or Click magnets to rotate / flip!',
        maxWidth: 280,
      },
      {
        x: 648,
        y: 230,
        text: 'Flip magnet to RED (N)\nto launch over bumper!',
        maxWidth: 220,
      },
      {
        x: 915,
        y: 418,
        text: 'Point opposite poles (N <-> S)\ntogether to build a Bridge!',
        maxWidth: 230,
      },
    ],
  },

  // =========================================================================
  // LEVEL 2: RIPTIDE CHANNEL — Strong Tide Currents & Non-Magnetic Crates
  // =========================================================================
  {
    id: 2,
    name: 'Riptide Channel',
    subtitle: 'Battle strong tide currents & non-magnetic cargo crates',
    start: { x: 135, y: 340 },
    goal: { x: 1125, y: 240 },
    goalRadius: 56,
    parTimeGold: 26,
    parTimeSilver: 45,
    parFuelGold: 65,
    parFuelSilver: 35,
    hasFog: false,
    docks: [
      { x: 0, y: 0, w: 1280, h: 72 },
      { x: 0, y: 656, w: 1280, h: 64 },
      { x: 0, y: 72, w: 48, h: 584 },
      { x: 1232, y: 72, w: 48, h: 584 },
      // Central breakwater island splitting upper shortcut & lower channel
      { x: 540, y: 270, w: 190, h: 74 },
      { x: 890, y: 455, w: 76, h: 201 },
    ],
    magnets: [
      { id: 'm2_1', x: 315, y: 310, angle: Math.PI * 0.85, strength: 1.2, radius: 245 },
      { id: 'm2_2', x: 465, y: 475, angle: -0.4, strength: 1.25, radius: 250 },
      { id: 'm2_3', x: 720, y: 470, angle: 0.3, strength: 1.25, radius: 255 },
      { id: 'm2_4', x: 770, y: 195, angle: Math.PI * 0.5, strength: 1.2, radius: 245 },
      { id: 'm2_5', x: 995, y: 255, angle: -Math.PI * 0.7, strength: 1.25, radius: 250 },
    ],
    crates: [
      // Aluminum crate roadblock guarding the fast upper shortcut (Alloy Hull slips through!)
      { id: 'c2_a1', x: 615, y: 155, kind: 'aluminum', size: 58, breakableByAlloy: true },
      { id: 'c2_a2', x: 615, y: 222, kind: 'aluminum', size: 58, breakableByAlloy: true },
      // Plastic non-magnetic crates bordering the lower riptide
      { id: 'c2_p1', x: 380, y: 575, kind: 'plastic', size: 56 },
      { id: 'c2_p2', x: 815, y: 585, kind: 'plastic', size: 56 },
    ],
    bumpers: [
      { x: 845, y: 350, angle: 0.25, length: 115, hopSpeed: 115 },
    ],
    tideZones: [
      // Strong downward tide across the central channel
      { x: 290, y: 350, w: 220, h: 260, fx: 0, fy: 98 },
      // East-to-south cross-tide before the lighthouse
      { x: 745, y: 240, w: 210, h: 205, fx: -42, fy: 88 },
    ],
    compasses: [
      { x: 220, y: 175 },
      { x: 565, y: 575 },
      { x: 990, y: 405 },
    ],
    buoys: [
      { x: 135, y: 340, isStart: true },
      { x: 585, y: 475 },
    ],
    hints: [
      {
        x: 615,
        y: 102,
        text: 'Aluminum crates ignore magnets!\nOutfit Alloy Hull to slip past.',
        maxWidth: 245,
      },
      {
        x: 400,
        y: 200,
        text: 'Swept by tide? Press SPACE or BUOY\nto snap back to safety!',
        maxWidth: 250,
      },
    ],
  },

  // =========================================================================
  // LEVEL 3: FOGBOUND SHOALS — Rolling Fog Banks & Compass Needle Navigation
  // =========================================================================
  {
    id: 3,
    name: 'Fogbound Shoals',
    subtitle: 'Follow glowing compass needles when dense harbor fog rolls in',
    start: { x: 135, y: 540 },
    goal: { x: 1120, y: 185 },
    goalRadius: 56,
    parTimeGold: 28,
    parTimeSilver: 48,
    parFuelGold: 60,
    parFuelSilver: 30,
    hasFog: true,
    fogIntervalSec: 11,
    fogDurationSec: 5.5,
    docks: [
      { x: 0, y: 0, w: 1280, h: 72 },
      { x: 0, y: 656, w: 1280, h: 64 },
      { x: 0, y: 72, w: 48, h: 584 },
      { x: 1232, y: 72, w: 48, h: 584 },
      // Zig-zag shoal piers
      { x: 300, y: 72, w: 74, h: 310 },
      { x: 630, y: 350, w: 74, h: 306 },
      { x: 920, y: 72, w: 74, h: 250 },
    ],
    magnets: [
      { id: 'm3_1', x: 265, y: 525, angle: 0.4, strength: 1.2, radius: 245 },
      { id: 'm3_2', x: 485, y: 465, angle: -Math.PI * 0.6, strength: 1.25, radius: 255 },
      { id: 'm3_3', x: 510, y: 225, angle: 0.1, strength: 1.25, radius: 255 },
      { id: 'm3_4', x: 795, y: 265, angle: Math.PI * 0.75, strength: 1.25, radius: 250 },
      { id: 'm3_5', x: 830, y: 485, angle: -0.5, strength: 1.2, radius: 245 },
      { id: 'm3_6', x: 1065, y: 375, angle: -Math.PI * 0.5, strength: 1.25, radius: 255 },
    ],
    crates: [
      { id: 'c3_a1', x: 775, y: 145, kind: 'aluminum', size: 56, breakableByAlloy: true },
      { id: 'c3_p1', x: 435, y: 585, kind: 'plastic', size: 54 },
      { id: 'c3_a2', x: 960, y: 490, kind: 'aluminum', size: 56, breakableByAlloy: true },
    ],
    bumpers: [
      { x: 500, y: 345, angle: 0, length: 115, hopSpeed: 115 },
      { x: 955, y: 380, angle: Math.PI / 2, length: 110, hopSpeed: 115 },
    ],
    tideZones: [
      { x: 390, y: 120, w: 230, h: 170, fx: -70, fy: 32 },
      { x: 720, y: 360, w: 190, h: 240, fx: 20, fy: 85 },
    ],
    compasses: [
      { x: 200, y: 410 },
      { x: 475, y: 345 },
      { x: 685, y: 185 },
      { x: 835, y: 375 },
      { x: 1065, y: 275 },
    ],
    buoys: [
      { x: 135, y: 540, isStart: true },
      { x: 505, y: 220 },
      { x: 830, y: 495 },
    ],
    hints: [
      {
        x: 205,
        y: 315,
        text: 'Fog dims the harbor!\nWatch glowing Compass Needles.',
        maxWidth: 230,
      },
    ],
  },

  // =========================================================================
  // LEVEL 4: GRAND BEACON STRAIT — Full Mastery Finale
  // =========================================================================
  {
    id: 4,
    name: 'Grand Beacon Strait',
    subtitle: 'Master tides, fog, crates & dipole chains to light the Grand Beacon',
    start: { x: 130, y: 185 },
    goal: { x: 1135, y: 530 },
    goalRadius: 58,
    parTimeGold: 32,
    parTimeSilver: 55,
    parFuelGold: 55,
    parFuelSilver: 25,
    hasFog: true,
    fogIntervalSec: 10,
    fogDurationSec: 5.5,
    docks: [
      { x: 0, y: 0, w: 1280, h: 72 },
      { x: 0, y: 656, w: 1280, h: 64 },
      { x: 0, y: 72, w: 48, h: 584 },
      { x: 1232, y: 72, w: 48, h: 584 },
      { x: 320, y: 245, w: 76, h: 240 },
      { x: 645, y: 72, w: 74, h: 240 },
      { x: 645, y: 455, w: 74, h: 201 },
      { x: 930, y: 230, w: 74, h: 230 },
    ],
    magnets: [
      { id: 'm4_1', x: 245, y: 180, angle: Math.PI * 0.9, strength: 1.25, radius: 245 },
      { id: 'm4_2', x: 485, y: 195, angle: 0.5, strength: 1.25, radius: 255 },
      { id: 'm4_3', x: 495, y: 490, angle: -0.25, strength: 1.3, radius: 255 },
      { id: 'm4_4', x: 805, y: 375, angle: Math.PI * 0.4, strength: 1.3, radius: 260 },
      { id: 'm4_5', x: 820, y: 165, angle: -0.4, strength: 1.2, radius: 245 },
      { id: 'm4_6', x: 1075, y: 295, angle: Math.PI * 0.5, strength: 1.25, radius: 255 },
      { id: 'm4_7', x: 1030, y: 525, angle: Math.PI, strength: 1.25, radius: 250 },
    ],
    crates: [
      // Aluminum crate blockade in the central strait gate (Alloy Hull shines!)
      { id: 'c4_a1', x: 682, y: 350, kind: 'aluminum', size: 56, breakableByAlloy: true },
      { id: 'c4_a2', x: 682, y: 412, kind: 'aluminum', size: 56, breakableByAlloy: true },
      // Plastic non-magnetic crates
      { id: 'c4_p1', x: 215, y: 555, kind: 'plastic', size: 54 },
      { id: 'c4_p2', x: 870, y: 565, kind: 'plastic', size: 54 },
    ],
    bumpers: [
      { x: 495, y: 340, angle: 0, length: 120, hopSpeed: 115 },
      { x: 1065, y: 410, angle: 0, length: 115, hopSpeed: 115 },
    ],
    tideZones: [
      { x: 396, y: 120, w: 240, h: 160, fx: -65, fy: 65 },
      { x: 720, y: 260, w: 205, h: 220, fx: -50, fy: -80 },
      { x: 1005, y: 140, w: 210, h: 210, fx: -55, fy: 55 },
    ],
    compasses: [
      { x: 210, y: 345 },
      { x: 520, y: 340 },
      { x: 795, y: 265 },
      { x: 830, y: 500 },
      { x: 1110, y: 390 },
    ],
    buoys: [
      { x: 130, y: 185, isStart: true },
      { x: 495, y: 545 },
      { x: 810, y: 375 },
    ],
    hints: [],
  },
];
