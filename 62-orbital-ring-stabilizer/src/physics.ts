import type { GravityStatus, MissionConfig, SpeedMultiplier } from './types';

export const POD_MASS_KG = 1000; // 1 metric ton per pod => T (kN) == ac (m/s^2)
export const MIN_V = 4.0;
export const MAX_V = 55.0;
export const MIN_R = 15.0;
export const MAX_R = 110.0;
export const CRITICAL_AC = 21.5; // High-G overload threshold leading to tether snap
export const GAUGE_MAX_AC = 25.0;

export const MISSIONS: MissionConfig[] = [
  {
    id: 1,
    code: 'MISSION 01 // EARTH STANDARD',
    name: 'Earth Artificial Gravity (9.8 m/s²)',
    targetAc: 9.8,
    stabilizeSeconds: 11,
    shuttleInterval: 8.5,
    breachChance: 0.35,
  },
  {
    id: 2,
    code: 'MISSION 02 // LUNAR LAB',
    name: 'Lunar Research Ring (1.6 m/s²)',
    targetAc: 1.6,
    stabilizeSeconds: 10,
    shuttleInterval: 8.0,
    breachChance: 0.45,
  },
  {
    id: 3,
    code: 'MISSION 03 // MARTIAN HABITAT',
    name: 'Mars Gravity Adaptation (3.7 m/s²)',
    targetAc: 3.7,
    stabilizeSeconds: 11,
    shuttleInterval: 7.2,
    breachChance: 0.55,
  },
  {
    id: 4,
    code: 'MISSION 04 // HEAVY CENTRIFUGE',
    name: '1.5G Structural Test (14.7 m/s²)',
    targetAc: 14.7,
    stabilizeSeconds: 12,
    shuttleInterval: 6.8,
    breachChance: 0.65,
  },
  {
    id: 5,
    code: 'MISSION 05 // PEAK TRAFFIC',
    name: 'Earth Standard — Heavy Docking (9.8 m/s²)',
    targetAc: 9.8,
    stabilizeSeconds: 14,
    shuttleInterval: 5.5,
    breachChance: 0.75,
  },
];

export function getMissionForIndex(index: number): MissionConfig {
  if (index < MISSIONS.length) {
    return MISSIONS[index];
  }
  const cycleTargets = [9.8, 6.2, 12.5, 3.7, 15.2];
  const targetAc = cycleTargets[(index - MISSIONS.length) % cycleTargets.length];
  const tier = index + 1;
  return {
    id: tier,
    code: `MISSION ${String(tier).padStart(2, '0')} // ENDLESS OPS`,
    name: `Orbital Calibration (${targetAc.toFixed(1)} m/s²)`,
    targetAc,
    stabilizeSeconds: 13,
    shuttleInterval: Math.max(4.2, 6.2 - (index - MISSIONS.length) * 0.25),
    breachChance: 0.8,
  };
}

export function getToleranceForSpeed(mult: SpeedMultiplier): number {
  if (mult === 1) return 0.8;
  if (mult === 2) return 0.55;
  return 0.35;
}

export function getDockingRateForSpeed(mult: SpeedMultiplier): number {
  if (mult === 1) return 1.0;
  if (mult === 2) return 1.55;
  return 2.15;
}

export function computeCentripetalAccel(v: number, r: number): number {
  const safeR = Math.max(1, r);
  return (v * v) / safeR;
}

export function computeAngularVelocity(v: number, r: number): number {
  const safeR = Math.max(1, r);
  return v / safeR;
}

export function computeTetherTensionKN(ac: number, massKg = POD_MASS_KG): number {
  return (massKg * ac) / 1000;
}

export function classifyGravity(ac: number, targetAc: number, tolerance: number): GravityStatus {
  if (ac >= CRITICAL_AC) return 'critical_high_g';
  if (ac > targetAc + tolerance) return 'high_g';
  if (ac < targetAc - tolerance) return 'low_g';
  return 'nominal';
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
