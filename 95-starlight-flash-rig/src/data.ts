import type { DielectricId, DielectricSpec, JournalCoverSpec, SpecimenSpec, WeatherId, WeatherSpec } from './types';

export const SUPPLY_VOLTAGE_V = 400; // 400V photoflash capacitor bank
export const BASE_CAP_PER_CM2_UF = 50; // 50 uF per cm^2 effective foil stack
export const OVERRIDE_FLASH_ENERGY_J = 120; // Full-power emergency fuse-blow burst
export const FUSE_BURNOUT_DURATION_SEC = 4.5; // Blackout penalty after blowing fuse

export const DIELECTRICS: Record<DielectricId, DielectricSpec> = {
  air: {
    id: 'air',
    name: 'Dry Air Gap',
    shortName: 'Air (κ=1)',
    kappa: 1.0,
    leakSensitivity: 0.35,
    driftSensitivity: 0.25,
    colorHex: '#66d9ff',
    colorInt: 0x66d9ff,
    description: 'Lowest capacitance (κ=1.0) for ultra-fast τ=RC recharge, minimal weather drift.',
  },
  glass: {
    id: 'glass',
    name: 'Borosilicate Glass',
    shortName: 'Glass (κ=2.5)',
    kappa: 2.5,
    leakSensitivity: 0.75,
    driftSensitivity: 0.65,
    colorHex: '#52f2b8',
    colorInt: 0x52f2b8,
    description: 'Balanced dielectric (κ=2.5) storing 2.5× charge Q=CV with moderate recharge speed.',
  },
  ceramic: {
    id: 'ceramic',
    name: 'Barium Titanate',
    shortName: 'Ceramic (κ=5)',
    kappa: 5.0,
    leakSensitivity: 1.35,
    driftSensitivity: 1.25,
    colorHex: '#ffb84d',
    colorInt: 0xffb84d,
    description: 'High-permittivity ceramic (κ=5.0) for massive sprite bursts, but leaks more in humid storms.',
  },
};

export const DIELECTRIC_LIST: DielectricSpec[] = [
  DIELECTRICS.air,
  DIELECTRICS.glass,
  DIELECTRICS.ceramic,
];

export const WEATHERS: Record<WeatherId, WeatherSpec> = {
  clear: {
    id: 'clear',
    name: 'Clear Alpine',
    humidityPct: 22,
    baseLeakRate: 0.015,
    driftAmplitude: 0.01,
    glareAlpha: 0.14,
    badgeColor: '#52f2b8',
  },
  mist: {
    id: 'mist',
    name: 'Coastal Mist',
    humidityPct: 68,
    baseLeakRate: 0.11,
    driftAmplitude: 0.055,
    glareAlpha: 0.32,
    badgeColor: '#66d9ff',
  },
  storm: {
    id: 'storm',
    name: 'Ionized Storm',
    humidityPct: 92,
    baseLeakRate: 0.24,
    driftAmplitude: 0.10,
    glareAlpha: 0.48,
    badgeColor: '#ff7b54',
  },
};

export const WEATHER_CYCLE: WeatherId[] = ['clear', 'mist', 'storm'];

export const SPECIMENS: SpecimenSpec[] = [
  {
    id: 'moth',
    name: 'Luna Moth',
    scientificName: 'Actias luna',
    category: 'wildlife',
    spriteKey: 'spr_moth',
    spritePath: 'assets/sprites/moth.png',
    energyRequiredJ: 12,
    durationSec: 4.8,
    requiresPolarizer: false,
    scoreValue: 120,
    renownValue: 15,
    altitudeBand: 'mid',
    motionStyle: 'flutter',
    fieldNotes:
      'Translucent jade wings flutter briefly near the observatory deck. Its swift erratic flight rewards a nimble, low-τ circuit.',
    physicsTip: 'Low energy (12 J): use Air or Glass dielectric with low R for rapid τ = RC recharge.',
  },
  {
    id: 'owl',
    name: 'Alpine Barn Owl',
    scientificName: 'Tyto alba',
    category: 'wildlife',
    spriteKey: 'spr_owl',
    spritePath: 'assets/sprites/owl.png',
    energyRequiredJ: 24,
    durationSec: 6.2,
    requiresPolarizer: false,
    scoreValue: 160,
    renownValue: 20,
    altitudeBand: 'mid',
    motionStyle: 'glide',
    fieldNotes:
      'Glides silently over the pine canopy on serrated flight feathers. Requires a steady mid-energy xenon strobe to freeze wingtip motion.',
    physicsTip: 'Medium energy (24 J): ~300–500 µF charged near 400 V delivers crisp plumage detail.',
  },
  {
    id: 'fox',
    name: 'Silver Ridge Fox',
    scientificName: 'Vulpes vulpes',
    category: 'wildlife',
    spriteKey: 'spr_fox',
    spritePath: 'assets/sprites/fox.png',
    energyRequiredJ: 34,
    durationSec: 5.8,
    requiresPolarizer: false,
    scoreValue: 200,
    renownValue: 25,
    altitudeBand: 'ridge',
    motionStyle: 'perch',
    fieldNotes:
      'Pauses alert along the dark granite ridge. Distant ridge illumination demands higher stored charge Q = CV.',
    physicsTip: '34 J threshold: increase Plate Area A or step up to Glass (κ=2.5) dielectric.',
  },
  {
    id: 'plasma_blue',
    name: 'Blue Jet Filament',
    scientificName: 'Stratospheric Blue Jet',
    category: 'plasma',
    spriteKey: 'spr_plasma_blue',
    spritePath: 'assets/sprites/plasma_blue.png',
    energyRequiredJ: 44,
    durationSec: 5.5,
    requiresPolarizer: true,
    scoreValue: 280,
    renownValue: 35,
    altitudeBand: 'high',
    motionStyle: 'filament',
    fieldNotes:
      'An elusive upward cone of ionized nitrogen shooting from thunderhead tops. Hidden by atmospheric glare until the Polarized Quartz Filter is engaged.',
    physicsTip: 'Engage Quartz Polarizer + store ≥44 J (Glass or Ceramic plates).',
  },
  {
    id: 'sprite_red',
    name: 'Crimson Lightning Sprite',
    scientificName: 'Mesospheric Red Sprite',
    category: 'sprite',
    spriteKey: 'spr_sprite_red',
    spritePath: 'assets/sprites/sprite_red.png',
    energyRequiredJ: 68,
    durationSec: 5.0,
    requiresPolarizer: false,
    scoreValue: 360,
    renownValue: 45,
    altitudeBand: 'high',
    motionStyle: 'flicker',
    fieldNotes:
      'A towering jellyfish of mesospheric plasma 75 km above storm clouds. Capturing its tendrils demands a high-capacitance Ceramic bank or an emergency Fuse Override.',
    physicsTip: 'High energy (68 J): Ceramic (κ=5) + large Plate Area A, or risk Manual Fuse Override!',
  },
  {
    id: 'meteor_elve',
    name: 'Meteor-Chain Elve Ring',
    scientificName: 'Ionospheric ELVE Halo',
    category: 'meteor_chain',
    spriteKey: 'spr_meteor_elve',
    spritePath: 'assets/sprites/meteor_elve.png',
    energyRequiredJ: 38,
    durationSec: 4.2,
    requiresPolarizer: false,
    scoreValue: 320,
    renownValue: 40,
    altitudeBand: 'high',
    motionStyle: 'pulse',
    fieldNotes:
      'Triggered in rapid chains when falling meteoroids ionize the upper atmosphere. Oversized charging resistors (large τ = RC) recharge too slowly to catch consecutive rings.',
    physicsTip: 'Chain event (38 J, fast window): minimize R to shrink τ = RC while keeping C ≥ 500 µF!',
  },
];

export const SPECIMEN_MAP: Record<string, SpecimenSpec> = Object.fromEntries(
  SPECIMENS.map((s) => [s.id, s])
);

export const JOURNAL_COVERS: JournalCoverSpec[] = [
  {
    id: 'cover_nocturne',
    issueNumber: 'VOL. 42 · NO. 01',
    publication: 'ALPINE FIELD NATURALIST',
    headline: 'SILENT WINGS AT 400 VOLTS',
    subheadline: 'High-speed xenon strobe studies of nocturnal ridge fauna using custom RC flash banks.',
    renownThreshold: 40,
    featuredSpecimenId: 'owl',
    accentColor: '#52f2b8',
  },
  {
    id: 'cover_polar',
    issueNumber: 'VOL. 18 · NO. 07',
    publication: 'OPTICS & ATMOSPHERE',
    headline: 'THROUGH THE GLARE: BLUE JETS',
    subheadline: 'Polarized quartz filtration reveals stratospheric nitrogen filaments above midnight storms.',
    renownThreshold: 110,
    featuredSpecimenId: 'plasma_blue',
    accentColor: '#66d9ff',
  },
  {
    id: 'cover_sprites',
    issueNumber: 'VOL. 94 · NO. 12',
    publication: 'JOURNAL OF GEOPHYSICS',
    headline: 'MESOSPHERIC JELLYFISH CAPTURED',
    subheadline: 'Barium titanate capacitor arrays unlock high-energy imaging of crimson lightning sprites.',
    renownThreshold: 210,
    featuredSpecimenId: 'sprite_red',
    accentColor: '#ff6b6b',
  },
  {
    id: 'cover_meteor',
    issueNumber: 'SPECIAL EDITION',
    publication: 'GLOBAL ASTRO-DISPATCH',
    headline: 'CHAIN-REACTION METEOR ELVES',
    subheadline: 'Low-τ RC tuning achieves rapid-fire broadcast captures during peak Perseid debris showers.',
    renownThreshold: 340,
    featuredSpecimenId: 'meteor_elve',
    accentColor: '#ffb84d',
  },
];
