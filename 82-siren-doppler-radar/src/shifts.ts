import type { ShiftConfig } from './types';

const BASE_SHIFTS: ShiftConfig[] = [
  {
    shiftNumber: 1,
    name: 'NIGHT WATCH',
    subtitle: 'Subsonic corridors · Read wavefront compression',
    quota: 5,
    baseWaveSpeed: 340,
    corridorLimits: [170, 200, 180],
    spawnInterval: 5.2,
    maxActive: 2,
    smogCount: 1,
    supersonicChance: 0.0,
    stormChance: 0.15,
    stormSurgeEnabled: false,
    speederChance: 0.68,
  },
  {
    shiftNumber: 2,
    name: 'SMOG FRONT',
    subtitle: 'Heavy atmospheric smog · Fire Pulse Burst [SPACE]',
    quota: 6,
    baseWaveSpeed: 340,
    corridorLimits: [180, 210, 170],
    spawnInterval: 4.5,
    maxActive: 3,
    smogCount: 3,
    supersonicChance: 0.18,
    stormChance: 0.25,
    stormSurgeEnabled: false,
    speederChance: 0.72,
  },
  {
    shiftNumber: 3,
    name: 'STORM SURGE',
    subtitle: 'Erratic storm surges shift medium wave speed c',
    quota: 7,
    baseWaveSpeed: 340,
    corridorLimits: [190, 220, 180],
    spawnInterval: 4.1,
    maxActive: 3,
    smogCount: 3,
    supersonicChance: 0.32,
    stormChance: 0.35,
    stormSurgeEnabled: true,
    speederChance: 0.75,
  },
  {
    shiftNumber: 4,
    name: 'MACH CORRIDOR',
    subtitle: 'Supersonic interceptors · Track V-shaped Mach cones',
    quota: 8,
    baseWaveSpeed: 340,
    corridorLimits: [200, 240, 190],
    spawnInterval: 3.7,
    maxActive: 4,
    smogCount: 4,
    supersonicChance: 0.45,
    stormChance: 0.3,
    stormSurgeEnabled: true,
    speederChance: 0.78,
  },
];

export function getShiftConfig(shiftNumber: number): ShiftConfig {
  if (shiftNumber <= BASE_SHIFTS.length) {
    return BASE_SHIFTS[shiftNumber - 1];
  }
  const extra = shiftNumber - BASE_SHIFTS.length;
  return {
    shiftNumber,
    name: `OVERDRIVE SHIFT ${shiftNumber}`,
    subtitle: 'High-density supersonic corridors & storm surges',
    quota: 8 + extra * 2,
    baseWaveSpeed: 340,
    corridorLimits: [200, 240, 190],
    spawnInterval: Math.max(2.6, 3.6 - extra * 0.2),
    maxActive: Math.min(5, 4 + Math.floor(extra / 2)),
    smogCount: Math.min(5, 4 + Math.floor(extra / 2)),
    supersonicChance: Math.min(0.6, 0.45 + extra * 0.04),
    stormChance: 0.32,
    stormSurgeEnabled: true,
    speederChance: 0.8,
  };
}
