import { CargoSpec, FrameSpec, ThrusterSpec, TrialSpec } from './types';

export const GRAVITY_MS2 = 9.8;

export const FRAMES: FrameSpec[] = [
  {
    id: 'mk1_aluminum',
    name: 'Mk-I Aluminum Sled',
    shortName: 'MK-I ALUM',
    baseMassKg: 100,
    thrusterSlots: 2,
    cargoSlots: 3,
    dustResistance: 0,
    textureKey: 'rocket_sled',
    unlockTrialIndex: 0,
    description: '100 kg base • 2 Thrusters • 3 Cargo',
  },
  {
    id: 'mk2_alloy',
    name: 'Mk-II Reinforced Alloy',
    shortName: 'MK-II ALLOY',
    baseMassKg: 150,
    thrusterSlots: 3,
    cargoSlots: 3,
    dustResistance: 0.55,
    textureKey: 'rocket_sled_alloy',
    unlockTrialIndex: 2,
    description: '150 kg base • 3 Thrusters • Clamped Deck',
  },
  {
    id: 'mk3_titanium',
    name: 'Mk-III Heavy Titanium',
    shortName: 'MK-III TI',
    baseMassKg: 200,
    thrusterSlots: 3,
    cargoSlots: 4,
    dustResistance: 0.9,
    textureKey: 'rocket_sled_alloy',
    unlockTrialIndex: 4,
    description: '200 kg base • 3 Thrusters • Max Clamps',
  },
];

export const THRUSTERS: ThrusterSpec[] = [
  {
    id: 'std_500',
    name: 'Standard Thruster',
    shortName: '+500 N',
    forceN: 500,
    textureKey: 'thruster_std',
    unlockTrialIndex: 0,
    description: 'Reliable 500 N solid-fuel booster',
  },
  {
    id: 'high_1000',
    name: 'High-Output Nozzle',
    shortName: '+1000 N',
    forceN: 1000,
    textureKey: 'thruster_high',
    unlockTrialIndex: 1,
    description: 'Twin-bell 1000 N aerospace nozzle',
  },
  {
    id: 'afterburner_1500',
    name: 'Afterburner Nozzle',
    shortName: '+1500 N',
    forceN: 1500,
    textureKey: 'thruster_high',
    tint: 0xffaa66,
    unlockTrialIndex: 3,
    description: 'High-thrust 1500 N desert burner',
  },
  {
    id: 'vernier_250',
    name: 'Micro-Vernier',
    shortName: '+250 N',
    forceN: 250,
    textureKey: 'thruster_std',
    tint: 0x99ddff,
    unlockTrialIndex: 5,
    description: 'Precision 250 N trim thruster',
  },
];

export const CARGOS: CargoSpec[] = [
  {
    id: 'crate_50',
    name: '50 kg Ballast',
    shortName: '50 kg',
    massKg: 50,
    textureKey: 'cargo_crate',
    scale: 0.86,
  },
  {
    id: 'crate_100',
    name: '100 kg Crate',
    shortName: '100 kg',
    massKg: 100,
    textureKey: 'cargo_crate',
    tint: 0xe6d3a3,
    scale: 0.98,
  },
  {
    id: 'crate_200',
    name: '200 kg Steel Block',
    shortName: '200 kg',
    massKg: 200,
    textureKey: 'cargo_crate',
    tint: 0xb0bec5,
    scale: 1.08,
  },
];

export const TRIALS: TrialSpec[] = [
  {
    index: 0,
    id: 'trial_1',
    title: 'TRIAL 1: SALT-FLAT CALIBRATION',
    subtitle: 'Tune F_net and m to hit 5.0 m/s²',
    targetAccelMs2: 5.0,
    toleranceMs2: 0.5,
    maxGLimit: 0.75, // 7.35 m/s²
    sensorMassKg: 50,
    trackLengthM: 320,
    mirages: [],
    dustDevils: [],
    rewardText: 'BLUEPRINT UNLOCKED: HIGH-OUTPUT NOZZLE (+1000 N)',
    unlocksThrusterId: 'high_1000',
    hint: 'Base (100 kg) + Sensor (50 kg) + 50 kg Crate = 200 kg. Try 1000 N ÷ 200 kg = 5.0 m/s²!',
  },
  {
    index: 1,
    id: 'trial_2',
    title: 'TRIAL 2: DOUBLE MASS, HALF ACCEL',
    subtitle: 'Halve acceleration to 2.5 m/s² — watch the mirage!',
    targetAccelMs2: 2.5,
    toleranceMs2: 0.3,
    maxGLimit: 0.42, // 4.11 m/s²
    sensorMassKg: 50,
    trackLengthM: 280,
    mirages: [{ startM: 100, endM: 210, opticalFactor: 1.55 }],
    dustDevils: [],
    rewardText: 'FRAME UNLOCKED: MK-II REINFORCED ALLOY',
    unlocksFrameId: 'mk2_alloy',
    hint: 'Doubling mass halves acceleration! Try 500 N ÷ 200 kg or 1000 N ÷ 400 kg = 2.5 m/s².',
  },
  {
    index: 2,
    id: 'trial_3',
    title: 'TRIAL 3: DUST DEVIL CORRIDOR',
    subtitle: 'Hit 8.0 m/s² under 0.95 G — stabilize through gusts!',
    targetAccelMs2: 8.0,
    toleranceMs2: 0.6,
    maxGLimit: 0.95, // 9.31 m/s²
    sensorMassKg: 50,
    trackLengthM: 460,
    mirages: [{ startM: 120, endM: 220, opticalFactor: 0.68 }],
    dustDevils: [{ positionM: 280, widthM: 55, intensity: 0.85 }],
    rewardText: 'BLUEPRINT UNLOCKED: AFTERBURNER NOZZLE (+1500 N)',
    unlocksThrusterId: 'afterburner_1500',
    hint: '2000 N ÷ 250 kg = 8.0 m/s². Hold STABILIZE (Space / Touch) in dust devils so cargo stays put!',
  },
  {
    index: 3,
    id: 'trial_4',
    title: 'TRIAL 4: HEAVY PAYLOAD HAUL',
    subtitle: 'Carry at least 400 kg total at 5.0 m/s²',
    targetAccelMs2: 5.0,
    toleranceMs2: 0.45,
    maxGLimit: 0.65, // 6.37 m/s²
    sensorMassKg: 50,
    minTotalMassKg: 400,
    trackLengthM: 440,
    mirages: [{ startM: 170, endM: 270, opticalFactor: 1.48 }],
    dustDevils: [
      { positionM: 130, widthM: 50, intensity: 0.8 },
      { positionM: 330, widthM: 55, intensity: 0.9 },
    ],
    rewardText: 'FRAME UNLOCKED: MK-III HEAVY TITANIUM',
    unlocksFrameId: 'mk3_titanium',
    hint: 'With 400 kg total mass, you need F = m·a = 400 × 5.0 = 2000 N!',
  },
  {
    index: 4,
    id: 'trial_5',
    title: 'TRIAL 5: MIRAGE PRECISION RUN',
    subtitle: 'Thread 6.25 m/s² through twin heat mirages',
    targetAccelMs2: 6.25,
    toleranceMs2: 0.4,
    maxGLimit: 0.78, // 7.64 m/s²
    sensorMassKg: 50,
    trackLengthM: 520,
    mirages: [
      { startM: 90, endM: 190, opticalFactor: 1.55 },
      { startM: 320, endM: 430, opticalFactor: 0.62 },
    ],
    dustDevils: [
      { positionM: 240, widthM: 55, intensity: 0.9 },
      { positionM: 440, widthM: 55, intensity: 0.95 },
    ],
    rewardText: 'BLUEPRINT UNLOCKED: MICRO-VERNIER (+250 N)',
    unlocksThrusterId: 'vernier_250',
    hint: 'Try 2500 N ÷ 400 kg = 6.25 m/s² using Afterburner + High-Output Nozzle!',
  },
  {
    index: 5,
    id: 'trial_6',
    title: 'TRIAL 6: MACH SALT-FLAT FINALE',
    subtitle: 'Hit 10.0 m/s² with >= 300 kg under 1.15 G!',
    targetAccelMs2: 10.0,
    toleranceMs2: 0.5,
    maxGLimit: 1.15, // 11.27 m/s²
    sensorMassKg: 50,
    minTotalMassKg: 300,
    trackLengthM: 660,
    mirages: [
      { startM: 140, endM: 250, opticalFactor: 1.5 },
      { startM: 420, endM: 540, opticalFactor: 0.65 },
    ],
    dustDevils: [
      { positionM: 180, widthM: 55, intensity: 0.9 },
      { positionM: 350, widthM: 60, intensity: 0.95 },
      { positionM: 540, widthM: 60, intensity: 1.0 },
    ],
    rewardText: 'CERTIFIED MASTER SALT-FLAT ENGINEER!',
    hint: '3000 N ÷ 300 kg = 10.0 m/s². Equip Mk-II or Mk-III frame + dual Afterburners!',
  },
];

export function getFrameById(id: string): FrameSpec {
  return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
}

export function getThrusterById(id: string): ThrusterSpec | undefined {
  return THRUSTERS.find((t) => t.id === id);
}

export function getCargoById(id: string): CargoSpec | undefined {
  return CARGOS.find((c) => c.id === id);
}
