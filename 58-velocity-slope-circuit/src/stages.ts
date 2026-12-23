import { StageConfig, UpgradeDef } from './types';

export const STAGES: StageConfig[] = [
  {
    id: 1,
    code: 'RUN 01',
    name: 'DRY CALIBRATION',
    subtitle: 'Match the +6.0 m/s² slope and brake so ∫v(t) dt lands on 180 m.',
    targetDistance: 180,
    padHalfWidth: 12,
    barrierDistance: 225,
    targetAccel: 6.0,
    accelTolerance: 1.0,
    baseMaxBrake: 8.0,
    wet: false,
    frictionMultiplier: 1.0,
    maxGraphTime: 14,
    maxGraphVel: 50,
    goldTimeLimit: 11.5,
    initialTuning: { accel: 5.0, brakeTime: 4.0, brakeDecel: 6.0 },
  },
  {
    id: 2,
    code: 'RUN 02',
    name: 'HIGH-SPEED SPRINT',
    subtitle: 'Steeper launch slope (+9.0 m/s²). Control the larger area under v(t).',
    targetDistance: 320,
    padHalfWidth: 12,
    barrierDistance: 375,
    targetAccel: 9.0,
    accelTolerance: 1.2,
    baseMaxBrake: 8.5,
    wet: false,
    frictionMultiplier: 1.0,
    maxGraphTime: 16,
    maxGraphVel: 75,
    goldTimeLimit: 12.2,
    initialTuning: { accel: 7.4, brakeTime: 4.8, brakeDecel: 7.0 },
  },
  {
    id: 3,
    code: 'RUN 03',
    name: 'WET TARMAC',
    subtitle: 'Rain reduces grip (0.62×). Use the pulsing amber optimal brake bracket!',
    targetDistance: 260,
    padHalfWidth: 12,
    barrierDistance: 318,
    targetAccel: 6.5,
    accelTolerance: 1.0,
    baseMaxBrake: 8.5,
    wet: true,
    frictionMultiplier: 0.62,
    maxGraphTime: 18,
    maxGraphVel: 60,
    goldTimeLimit: 15.0,
    initialTuning: { accel: 6.5, brakeTime: 6.4, brakeDecel: 8.5 },
  },
  {
    id: 4,
    code: 'RUN 04',
    name: 'PRECISION STOP',
    subtitle: 'Narrow ±6 m finish pad. Fine-tune throttle slope and regen braking.',
    targetDistance: 220,
    padHalfWidth: 6,
    barrierDistance: 262,
    targetAccel: 8.0,
    accelTolerance: 0.8,
    baseMaxBrake: 9.0,
    wet: false,
    frictionMultiplier: 1.0,
    maxGraphTime: 14,
    maxGraphVel: 65,
    goldTimeLimit: 10.6,
    initialTuning: { accel: 6.8, brakeTime: 4.2, brakeDecel: 7.6 },
  },
  {
    id: 5,
    code: 'RUN 05',
    name: 'MONSOON DRAG',
    subtitle: 'Heavy downpour (0.55× grip). Regen Boost upgrades sharpen stopping slopes.',
    targetDistance: 360,
    padHalfWidth: 10,
    barrierDistance: 425,
    targetAccel: 7.5,
    accelTolerance: 1.0,
    baseMaxBrake: 9.0,
    wet: true,
    frictionMultiplier: 0.55,
    maxGraphTime: 20,
    maxGraphVel: 75,
    goldTimeLimit: 16.2,
    initialTuning: { accel: 7.5, brakeTime: 6.8, brakeDecel: 9.0 },
  },
  {
    id: 6,
    code: 'RUN 06',
    name: 'APEX TELEMETRY FINAL',
    subtitle: 'Max-velocity EV sprint into wet braking zone. Hit +10.5 m/s² & stick 420 m.',
    targetDistance: 420,
    padHalfWidth: 8,
    barrierDistance: 480,
    targetAccel: 10.5,
    accelTolerance: 1.0,
    baseMaxBrake: 9.5,
    wet: true,
    frictionMultiplier: 0.68,
    maxGraphTime: 18,
    maxGraphVel: 90,
    goldTimeLimit: 14.0,
    initialTuning: { accel: 9.0, brakeTime: 5.5, brakeDecel: 9.5 },
  },
];

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'regen_mk2',
    name: 'Regen Torque Mk II',
    description: '+2.0 m/s² max regenerative braking slope for steeper deceleration curves.',
    cost: 80,
    regenBonus: 2.0,
    wetGripBonus: 0,
    jerkSmoothBonus: 0,
  },
  {
    id: 'wet_grip',
    name: 'Wet-Grip Inverter',
    description: '+14% tire traction on Wet Tarmac rain stages, shortening stopping area.',
    cost: 110,
    regenBonus: 0.5,
    wetGripBonus: 0.14,
    jerkSmoothBonus: 0,
  },
  {
    id: 'regen_mk3',
    name: 'Regen Torque Mk III',
    description: '+2.5 m/s² additional regenerative braking torque for aggressive late braking.',
    cost: 160,
    regenBonus: 2.5,
    wetGripBonus: 0,
    jerkSmoothBonus: 0,
  },
  {
    id: 'jerk_dampener',
    name: 'Active Jerk Dampener',
    description: 'Smooths da/dt torque transitions for cleaner curves & +10% precision score.',
    cost: 140,
    regenBonus: 0.5,
    wetGripBonus: 0,
    jerkSmoothBonus: 0.1,
  },
];

export function getUpgradeBonuses(purchased: string[]): {
  regenBonus: number;
  wetGripBonus: number;
  jerkSmoothBonus: number;
} {
  let regenBonus = 0;
  let wetGripBonus = 0;
  let jerkSmoothBonus = 0;
  for (const upg of UPGRADES) {
    if (purchased.includes(upg.id)) {
      regenBonus += upg.regenBonus;
      wetGripBonus += upg.wetGripBonus;
      jerkSmoothBonus += upg.jerkSmoothBonus;
    }
  }
  return { regenBonus, wetGripBonus, jerkSmoothBonus };
}
