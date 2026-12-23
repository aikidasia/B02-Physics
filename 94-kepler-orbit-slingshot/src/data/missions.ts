import { MissionDef, UpgradeLevels } from '../types';

export interface UpgradeCatalogItem {
  key: keyof UpgradeLevels;
  name: string;
  desc: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
}

export const UPGRADE_CATALOG: UpgradeCatalogItem[] = [
  {
    key: 'efficiency',
    name: 'Ion-Pulse Nozzles',
    desc: 'Reduces propellant burned per Δv impulse by 15% per tier for longer orbital maneuvering.',
    baseCost: 120,
    costStep: 110,
    maxLevel: 3,
  },
  {
    key: 'flareShield',
    name: 'Mag-Flare Stabilizers',
    desc: 'Cuts solar flare gust deflection by 22% per tier and speeds burn recovery.',
    baseCost: 110,
    costStep: 100,
    maxLevel: 3,
  },
  {
    key: 'opticsTank',
    name: 'Wide-Field Optics & Tank',
    desc: '+15 max propellant and +12% moon photography capture radius per tier.',
    baseCost: 130,
    costStep: 120,
    maxLevel: 3,
  },
];

export function getUpgradeCost(item: UpgradeCatalogItem, currentLevel: number): number {
  return item.baseCost + currentLevel * item.costStep;
}

export const MISSIONS: MissionDef[] = [
  {
    index: 0,
    code: 'MISSION 01',
    title: 'Elliptical Insertion & Equal Areas',
    planetName: 'Aurelia Prime',
    planetKey: 'planet_cyan',
    planetRadius: 46,
    mu: 2_200_000,
    maxFuel: 100,
    // Starts on a high circular orbit (r = 250, vc = sqrt(2200000/250) = 93.81)
    initialPos: { x: 250, y: 0 },
    initialVel: { x: 0, y: -93.8 },
    moons: [
      {
        id: 'vesper',
        name: 'Vesper',
        spriteKey: 'moon_ice',
        orbitRadius: 145,
        initialAngle: 2.35,
        radius: 17,
        captureRadius: 48,
      },
      {
        id: 'lyra',
        name: 'Lyra',
        spriteKey: 'moon_amber',
        orbitRadius: 275,
        initialAngle: -1.15,
        radius: 19,
        captureRadius: 50,
      },
    ],
    flare: {
      enabled: false,
      interval: 999,
      warningDuration: 3,
      gustDuration: 2,
      acceleration: 0,
    },
    briefing: 'Burn retrograde to drop periapsis near Vesper, watch equal-area wedges widen at periapsis, then swing out to photograph Lyra.',
    rewardCredits: 160,
  },
  {
    index: 1,
    code: 'MISSION 02',
    title: 'Hohmann Transfer Window',
    planetName: 'Helios Minor',
    planetKey: 'planet_gold',
    planetRadius: 50,
    mu: 2_400_000,
    maxFuel: 110,
    // Low parking orbit (r = 132, vc = sqrt(2400000/132) = 134.84)
    initialPos: { x: 132, y: 0 },
    initialVel: { x: 0, y: -134.8 },
    moons: [
      {
        id: 'nyx',
        name: 'Nyx',
        spriteKey: 'moon_ice',
        orbitRadius: 215,
        initialAngle: 1.9,
        radius: 17,
        captureRadius: 46,
      },
      {
        id: 'caelum',
        name: 'Caelum',
        spriteKey: 'moon_amber',
        orbitRadius: 315,
        initialAngle: -0.65,
        radius: 20,
        captureRadius: 50,
      },
    ],
    flare: {
      enabled: true,
      interval: 15.0,
      warningDuration: 3.0,
      gustDuration: 2.6,
      acceleration: 18,
    },
    briefing: 'Use Kepler\'s 3rd Law (T ∝ a^3/2) to time prograde Hohmann transfers to Nyx and Caelum while correcting for mild solar flare gusts.',
    rewardCredits: 210,
  },
  {
    index: 2,
    code: 'MISSION 03',
    title: 'Solar Flare Gauntlet',
    planetName: 'Obsidian IV',
    planetKey: 'planet_cyan',
    planetRadius: 46,
    mu: 2_500_000,
    maxFuel: 120,
    // Mid circular orbit (r = 200, vc = sqrt(2500000/200) = 111.8)
    initialPos: { x: 200, y: 0 },
    initialVel: { x: 0, y: -111.8 },
    moons: [
      {
        id: 'io-prime',
        name: 'Io-Prime',
        spriteKey: 'moon_amber',
        orbitRadius: 132,
        initialAngle: 3.0,
        radius: 16,
        captureRadius: 45,
      },
      {
        id: 'tethys-b',
        name: 'Tethys-B',
        spriteKey: 'moon_ice',
        orbitRadius: 225,
        initialAngle: -1.6,
        radius: 18,
        captureRadius: 46,
      },
      {
        id: 'aether',
        name: 'Aether',
        spriteKey: 'moon_amber',
        orbitRadius: 310,
        initialAngle: 0.85,
        radius: 19,
        captureRadius: 48,
      },
    ],
    flare: {
      enabled: true,
      interval: 10.5,
      warningDuration: 2.8,
      gustDuration: 2.8,
      acceleration: 28,
    },
    briefing: 'Frequent solar flare gusts will push your probe off course. Fire crisp correction burns to photograph all three moons.',
    rewardCredits: 260,
  },
  {
    index: 3,
    code: 'MISSION 04',
    title: 'Multi-Moon Resonance',
    planetName: 'Sovereign IX',
    planetKey: 'planet_violet',
    planetRadius: 52,
    mu: 2_800_000,
    maxFuel: 130,
    // Starts on an exciting elliptical transfer orbit (r=150, v=150 -> ap ~ 275)
    initialPos: { x: 150, y: 0 },
    initialVel: { x: 0, y: -152.0 },
    moons: [
      // 1 : 2 : 4 Keplerian period resonance (a2 = a1 * 2^(2/3), a3 = a1 * 4^(2/3))
      {
        id: 'echo-1',
        name: 'Echo-I',
        spriteKey: 'moon_ice',
        orbitRadius: 130,
        initialAngle: 2.1,
        radius: 16,
        captureRadius: 45,
      },
      {
        id: 'echo-2',
        name: 'Echo-II',
        spriteKey: 'moon_amber',
        orbitRadius: 206,
        initialAngle: -0.9,
        radius: 18,
        captureRadius: 47,
      },
      {
        id: 'echo-3',
        name: 'Echo-III',
        spriteKey: 'moon_ice',
        orbitRadius: 327,
        initialAngle: 0.45,
        radius: 20,
        captureRadius: 50,
      },
    ],
    flare: {
      enabled: true,
      interval: 12.0,
      warningDuration: 2.8,
      gustDuration: 2.8,
      acceleration: 25,
    },
    briefing: 'Three moons locked in 1:2:4 Keplerian resonance! Ride elliptical transfers through solar flares to photograph every moon.',
    rewardCredits: 320,
  },
];
