import { LevelConfig } from './types';

export const WORLD_W = 1400;
export const WORLD_H = 760;
export const LAUNCH_X = 195;
export const LAUNCH_Y = 530;
export const CLIFF_TOP_Y = 612;
export const CLIFF_END_X = 285;
export const PX_PER_M = 12; // 1 meter = 12 world pixels
export const GRAVITY = 9.81; // m/s^2

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Canyon Wall',
    subtitle: 'Complementary Angles & Flat Range',
    hint: '30° hits the wall! Try its complementary angle 60° (90° − 30°) — same speed & flat range, taller arc.',
    insight:
      'Complementary angles (like 30° and 60°) produce the exact same flat horizontal range R = v² sin(2θ) / g, while the steeper angle trades horizontal speed vx for greater vertical speed vy and longer flight time to clear tall obstacles!',
    defaultAngle: 30,
    defaultSpeed: 28,
    waterY: 556,
    waterStartX: 645,
    walls: [
      {
        x: 565,
        width: 82,
        topY: 325,
        bottomY: WORLD_H,
        hasBattlements: true,
      },
    ],
    raft: {
      startX: 1025, // 830px = 69.2m from LAUNCH_X (exact flat range for v=28 at 30° and 60°!)
      minX: 1025,
      maxX: 1025,
      deckY: 530, // Exact same elevation as LAUNCH_Y for pure complementary-angle range!
      speed: 0,
      width: 146,
    },
  },
  {
    id: 2,
    name: 'Castle Moat',
    subtitle: 'Leading a Moving Raft',
    hint: 'Watch the flight time t and constant vx — launch early so the moving raft meets your bundle!',
    insight:
      'Because horizontal velocity vx = v cos θ stays constant throughout flight (no horizontal acceleration), you can predict exactly where a moving raft will be after flight time t!',
    defaultAngle: 52,
    defaultSpeed: 29,
    waterY: 608,
    waterStartX: 612,
    walls: [
      {
        x: 520,
        width: 92,
        topY: 355,
        bottomY: WORLD_H,
        hasBattlements: true,
      },
    ],
    raft: {
      startX: 960,
      minX: 770,
      maxX: 1185,
      deckY: 582,
      speed: 78,
      width: 142,
    },
  },
  {
    id: 3,
    name: 'Rising Elevator',
    subtitle: 'Timing Over Moving Barriers',
    hint: 'The siege elevator raises and lowers the wall height. Time your shot or choose a higher vy arc!',
    insight:
      'Increasing launch angle θ raises vertical velocity vy = v sin θ, giving higher peak altitude H = vy² / (2g) and longer flight time to arc safely over moving vertical barriers.',
    defaultAngle: 58,
    defaultSpeed: 30,
    waterY: 608,
    waterStartX: 695,
    walls: [
      {
        x: 602,
        width: 94,
        topY: 505,
        bottomY: WORLD_H,
        hasBattlements: false,
      },
    ],
    elevator: {
      x: 610,
      width: 78,
      minTopY: 225,
      maxTopY: 460,
      periodSec: 5.2,
      phaseOffset: 0.4,
    },
    raft: {
      startX: 1045,
      minX: 930,
      maxX: 1170,
      deckY: 582,
      speed: 55,
      width: 140,
    },
  },
  {
    id: 4,
    name: 'Rockfall Gorge',
    subtitle: 'Dodging Falling Boulders',
    hint: 'Falling boulders knock bundles off course! Adjust flight time or launch between rockfalls.',
    insight:
      'Lower launch angles have larger vx and shorter flight time t, letting your bundle dart through tight timing windows before hazards arrive!',
    defaultAngle: 50,
    defaultSpeed: 31,
    waterY: 608,
    waterStartX: 575,
    walls: [
      {
        x: 492,
        width: 84,
        topY: 385,
        bottomY: WORLD_H,
        hasBattlements: true,
      },
    ],
    rockSpawners: [
      {
        x: 745,
        intervalSec: 3.1,
        initialDelaySec: 0.6,
        fallSpeed: 125,
        radius: 28,
      },
      {
        x: 920,
        intervalSec: 3.7,
        initialDelaySec: 2.0,
        fallSpeed: 135,
        radius: 26,
      },
    ],
    raft: {
      startX: 1060,
      minX: 910,
      maxX: 1210,
      deckY: 582,
      speed: 72,
      width: 138,
    },
  },
  {
    id: 5,
    name: 'Grand Siege',
    subtitle: 'Master of the Trebuchet',
    hint: 'Combine angle mastery and timing to clear the castle wall, rising elevator, and falling boulders!',
    insight:
      'You mastered 2D projectile motion! By decomposing launch velocity into independent horizontal (vx = v cos θ) and vertical (vy = v sin θ − gt) components, every obstacle can be solved.',
    defaultAngle: 62,
    defaultSpeed: 32,
    waterY: 608,
    waterStartX: 540,
    walls: [
      {
        x: 455,
        width: 85,
        topY: 360,
        bottomY: WORLD_H,
        hasBattlements: true,
      },
      {
        x: 702,
        width: 84,
        topY: 515,
        bottomY: WORLD_H,
        hasBattlements: false,
      },
    ],
    elevator: {
      x: 708,
      width: 72,
      minTopY: 235,
      maxTopY: 465,
      periodSec: 4.8,
      phaseOffset: 1.1,
    },
    rockSpawners: [
      {
        x: 885,
        intervalSec: 3.0,
        initialDelaySec: 1.0,
        fallSpeed: 140,
        radius: 27,
      },
    ],
    raft: {
      startX: 1095,
      minX: 965,
      maxX: 1235,
      deckY: 582,
      speed: 86,
      width: 136,
    },
  },
];
