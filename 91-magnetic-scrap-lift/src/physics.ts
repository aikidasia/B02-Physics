import { CoreMaterial, MagnetState, ScrapKind, ScrapSpec } from './types';

export const CORE_PERMEABILITY: Record<CoreMaterial, number> = {
  air: 1.0,
  iron: 4.5,
};

export const TURNS_MIN = 10;
export const TURNS_MAX = 100;
export const TURNS_STEP = 10;

export const CURRENT_MIN = 1;
export const CURRENT_MAX = 10;
export const CURRENT_STEP = 1;

export const OVERHEAT_COOLDOWN_SEC = 3.2;

export const SCRAP_SPECS: Record<ScrapKind, ScrapSpec> = {
  steel_bolt: {
    kind: 'steel_bolt',
    label: 'Steel Cog',
    materialLabel: 'STEEL',
    texture: 'steel_bolt',
    isMagnetic: true,
    requiredForce: 150,
    points: 100,
    spriteScale: 0.28,
    hitWidth: 64,
    hitHeight: 62,
    weightClass: 'light',
  },
  steel_plate: {
    kind: 'steel_plate',
    label: 'Steel Plate',
    materialLabel: 'STEEL',
    texture: 'steel_plate',
    isMagnetic: true,
    requiredForce: 620,
    points: 200,
    spriteScale: 0.31,
    hitWidth: 74,
    hitHeight: 72,
    weightClass: 'medium',
  },
  steel_girder: {
    kind: 'steel_girder',
    label: 'Steel Girder',
    materialLabel: 'HEAVY STEEL',
    texture: 'steel_girder',
    isMagnetic: true,
    requiredForce: 1800,
    points: 400,
    spriteScale: 0.43,
    hitWidth: 162,
    hitHeight: 66,
    weightClass: 'heavy',
  },
  aluminum_scrap: {
    kind: 'aluminum_scrap',
    label: 'Aluminum Cans',
    materialLabel: 'ALUMINUM',
    texture: 'aluminum_scrap',
    isMagnetic: false,
    requiredForce: 0,
    points: -150,
    spriteScale: 0.30,
    hitWidth: 70,
    hitHeight: 68,
    weightClass: 'light',
  },
  aluminum_frame: {
    kind: 'aluminum_frame',
    label: 'Alloy Tubing',
    materialLabel: 'ALUMINUM',
    texture: 'aluminum_frame',
    isMagnetic: false,
    requiredForce: 0,
    points: -150,
    spriteScale: 0.30,
    hitWidth: 92,
    hitHeight: 72,
    weightClass: 'medium',
  },
};

export function computeMagneticForce(turns: number, current: number, core: CoreMaterial): number {
  return Math.round(turns * current * CORE_PERMEABILITY[core]);
}

export function createInitialMagnetState(): MagnetState {
  const turns = 40;
  const current = 4;
  const core: CoreMaterial = 'iron';
  return {
    turns,
    current,
    core,
    powerOn: false,
    forceNewtons: computeMagneticForce(turns, current, core),
    battery: 100,
    heat: 0,
    overheated: false,
    cooldownRemaining: 0,
  };
}

/**
 * Steps battery drain, Joule heating (scales with I^2 * R(N)), and recharge/cooldown.
 * Returns true on the exact tick that an overheat trip occurs.
 */
export function stepMagnetThermal(magnet: MagnetState, dt: number): boolean {
  magnet.forceNewtons = computeMagneticForce(magnet.turns, magnet.current, magnet.core);

  if (magnet.overheated) {
    magnet.powerOn = false;
    magnet.cooldownRemaining = Math.max(0, magnet.cooldownRemaining - dt);
    magnet.heat = Math.max(0, magnet.heat - 32 * dt);
    magnet.battery = Math.min(100, magnet.battery + 30 * dt);
    if (magnet.cooldownRemaining <= 0) {
      magnet.overheated = false;
      magnet.heat = Math.min(magnet.heat, 18);
      magnet.battery = Math.max(magnet.battery, 65);
    }
    return false;
  }

  if (magnet.powerOn) {
    // Resistive heating scales strongly with I^2 and moderately with coil length N
    // High current heats fast; soft iron core boosts lift without extra Joule heat!
    const currentFactor = (magnet.current / 10) * (magnet.current / 10); // 0.01 .. 1.0
    const turnsFactor = 0.45 + 0.55 * (magnet.turns / 100);
    const heatRate = (4.0 + 28.0 * currentFactor) * turnsFactor;
    const drainRate = (2.8 + 15.5 * (magnet.current / 10)) * turnsFactor;

    magnet.heat = Math.min(100, magnet.heat + heatRate * dt);
    magnet.battery = Math.max(0, magnet.battery - drainRate * dt);

    if (magnet.heat >= 100 || magnet.battery <= 0) {
      magnet.overheated = true;
      magnet.powerOn = false;
      magnet.cooldownRemaining = OVERHEAT_COOLDOWN_SEC;
      return true;
    }
  } else {
    // Rapid cooling & recharge while contactor is open
    magnet.heat = Math.max(0, magnet.heat - 24 * dt);
    magnet.battery = Math.min(100, magnet.battery + 22 * dt);
  }

  return false;
}
