import { LevelConfig } from '../types';

export const SANDBOX_LEVEL: LevelConfig = {
  id: 'sandbox',
  index: 0,
  title: 'Warmup Studio',
  subtitle: 'Calm two-tier practice stand — experiment freely with torque',
  hint: 'Hang weights at different distances (r). Notice how τ = r × F balances each brass rod!',
  theme: 'gallery',
  mode: 'sandbox',
  calipersIncluded: true,
  wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
  trayWeights: [1, 2, 3, 5],
  beams: [
    {
      id: 'main',
      label: 'Upper Rod',
      parentBeamId: null,
      parentSlot: null,
      cableLength: 92,
      leftUnits: -4,
      rightUnits: 4,
      fixedWeights: [{ slot: 3, mass: 2 }], // +60 N·m
    },
    {
      id: 'sub_left',
      label: 'Lower Tier',
      parentBeamId: 'main',
      parentSlot: -2,
      cableLength: 106,
      leftUnits: -3,
      rightUnits: 3,
      fixedWeights: [{ slot: -2, mass: 1 }], // -20 N·m
    },
  ],
};

export const WORKSHOP_LEVELS: LevelConfig[] = [
  {
    id: 'level_1',
    index: 1,
    title: '01 · Gallery Cantilever',
    subtitle: 'Balance a single brass rod in rotational equilibrium',
    hint: 'Torque τ = r × F. A 3 kg exhibit at +2 m (+60 N·m) balances with 2 kg at −3 m (−60 N·m).',
    theme: 'gallery',
    mode: 'workshop',
    wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
    trayWeights: [2, 1, 3],
    beams: [
      {
        id: 'main',
        label: 'Gallery Rod',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 120,
        leftUnits: -4,
        rightUnits: 4,
        fixedWeights: [{ slot: 2, mass: 3 }], // +60 N·m
      },
    ],
  },
  {
    id: 'level_2',
    index: 2,
    title: '02 · Dual-Tier Mobile',
    subtitle: 'Balance the lower tier first — its total mass pulls on the upper rod!',
    hint: 'Lower tier needs +60 N·m (3 kg at +2 m). Its 5 kg total pulls −100 N·m on the upper rod!',
    theme: 'gallery',
    mode: 'workshop',
    wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
    trayWeights: [3, 2, 1, 1],
    beams: [
      {
        id: 'main',
        label: 'Upper Rod',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 92,
        leftUnits: -4,
        rightUnits: 4,
        fixedWeights: [{ slot: 4, mass: 3 }], // +120 N·m
      },
      {
        id: 'sub_left',
        label: 'Lower Tier',
        parentBeamId: 'main',
        parentSlot: -2,
        cableLength: 106,
        leftUnits: -3,
        rightUnits: 3,
        fixedWeights: [{ slot: -3, mass: 2 }], // -60 N·m
      },
    ],
  },
  {
    id: 'level_3',
    index: 3,
    title: '03 · Atrium Breeze',
    subtitle: 'Periodic gallery drafts sway the mobile — balance swiftly!',
    hint: 'Balance the right tier first (3 kg at −1 m), then counter its 4 kg pull at +3 m (+120 N·m).',
    theme: 'gallery',
    mode: 'workshop',
    wind: { enabled: true, intervalSec: 8.5, durationSec: 3.0, strength: 22 },
    trayWeights: [3, 3, 2, 1],
    beams: [
      {
        id: 'main',
        label: 'Main Rod',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 90,
        leftUnits: -4,
        rightUnits: 4,
        fixedWeights: [],
      },
      {
        id: 'sub_right',
        label: 'Right Tier',
        parentBeamId: 'main',
        parentSlot: 3,
        cableLength: 108,
        leftUnits: -3,
        rightUnits: 3,
        fixedWeights: [{ slot: 3, mass: 1 }], // +30 N·m
      },
    ],
  },
  {
    id: 'level_4',
    index: 4,
    title: '04 · Nordic Harbor Crane',
    subtitle: 'Counterbalance an asymmetric waterfront crane jib against coastal gusts',
    hint: 'Cargo torque is +120 N·m (2 kg at +5 m & 1 kg at +2 m). Place heavy counterweights on the short left jib!',
    theme: 'harbor',
    mode: 'workshop',
    wind: { enabled: true, intervalSec: 8.0, durationSec: 3.2, strength: 26 },
    trayWeights: [5, 3, 2, 1, 1],
    beams: [
      {
        id: 'main',
        label: 'Crane Jib',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 120,
        leftUnits: -3,
        rightUnits: 5,
        isCrane: true,
        fixedWeights: [
          { slot: 5, mass: 2 }, // +100 N·m
          { slot: 2, mass: 1 }, // +20 N·m
        ],
      },
    ],
  },
  {
    id: 'level_5',
    index: 5,
    title: '05 · Three-Tier Sculpture',
    subtitle: 'Simultaneous rotational equilibrium across three coupled brass pivots',
    hint: 'Balance both sub-tiers (4 kg left at −3 m = −120; 5 kg right at +2 m = +100), then add +20 N·m!',
    theme: 'gallery',
    mode: 'workshop',
    wind: { enabled: true, intervalSec: 9.0, durationSec: 3.0, strength: 24 },
    trayWeights: [2, 2, 1, 2, 3],
    beams: [
      {
        id: 'main',
        label: 'Crown Rod',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 82,
        leftUnits: -4,
        rightUnits: 4,
        fixedWeights: [],
      },
      {
        id: 'sub_left',
        label: 'West Tier',
        parentBeamId: 'main',
        parentSlot: -3,
        cableLength: 108,
        leftUnits: -3,
        rightUnits: 3,
        fixedWeights: [{ slot: -2, mass: 2 }], // -40 N·m -> balance with 2kg @ +2m (total 4kg)
      },
      {
        id: 'sub_right',
        label: 'East Tier',
        parentBeamId: 'main',
        parentSlot: 2,
        cableLength: 118,
        leftUnits: -3,
        rightUnits: 3,
        fixedWeights: [{ slot: 2, mass: 3 }], // +60 N·m -> balance with 2kg @ -3m (total 5kg)
      },
    ],
  },
  {
    id: 'level_6',
    index: 6,
    title: '06 · Fjord Spreader Crane',
    subtitle: 'Stabilize a harbor crane boom and suspended spreader bar in fjord gusts',
    hint: 'Balance the spreader bar (2 kg at −2 m → 4 kg total at +4 m = +160 N·m), then counter with −160 N·m!',
    theme: 'harbor',
    mode: 'workshop',
    wind: { enabled: true, intervalSec: 7.5, durationSec: 3.2, strength: 28 },
    trayWeights: [5, 2, 2, 1, 3],
    beams: [
      {
        id: 'main',
        label: 'Harbor Boom',
        parentBeamId: null,
        parentSlot: null,
        cableLength: 108,
        leftUnits: -3,
        rightUnits: 5,
        isCrane: true,
        fixedWeights: [],
      },
      {
        id: 'spreader',
        label: 'Spreader Bar',
        parentBeamId: 'main',
        parentSlot: 4,
        cableLength: 112,
        leftUnits: -2,
        rightUnits: 2,
        fixedWeights: [{ slot: 2, mass: 2 }], // +40 N·m -> balance 2kg @ -2m (4kg total -> +160 N·m)
      },
    ],
  },
];

export function getLevelConfig(mode: 'sandbox' | 'workshop', levelIndex: number): LevelConfig {
  if (mode === 'sandbox') return SANDBOX_LEVEL;
  const idx = Math.max(1, Math.min(WORKSHOP_LEVELS.length, levelIndex)) - 1;
  return WORKSHOP_LEVELS[idx];
}
