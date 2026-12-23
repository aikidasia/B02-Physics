import { ElevatorConfig, KinematicsPreview, SteamVentConfig } from './types';
import { GRAVITY } from './levels';

export function computePreview(v0: number, aBoost: number, g: number = GRAVITY): KinematicsPreview {
  const aNet = aBoost - g; // strictly negative since aBoost <= 6.2 < 9.8
  const decel = Math.max(0.5, -aNet);
  const tApex = v0 / decel;
  const apexHeightM = (v0 * v0) / (2 * decel);
  return {
    v0,
    aBoost,
    aNet,
    tApex,
    apexHeightM,
  };
}

export function sampleKinematics(v0: number, aNet: number, t: number): { yM: number; v: number } {
  const yM = v0 * t + 0.5 * aNet * t * t;
  const v = v0 + aNet * t;
  return { yM, v };
}

export function getElevatorOffsetPx(elevator: ElevatorConfig, worldTimeS: number): number {
  if (elevator.amplitudePx <= 0 || elevator.periodS <= 0) return 0;
  return Math.sin((2 * Math.PI * worldTimeS) / elevator.periodS + elevator.phaseOffsetRad) * elevator.amplitudePx;
}

export interface VentCycleState {
  phase: 'idle' | 'telegraph' | 'puff';
  progress: number; // 0..1 within current phase
  cycleTime: number;
}

export function getVentState(vent: SteamVentConfig, worldTimeS: number): VentCycleState {
  const t = ((worldTimeS + vent.phaseOffsetS) % vent.periodS + vent.periodS) % vent.periodS;
  const idleS = Math.max(0.1, vent.periodS - vent.telegraphS - vent.puffS);
  if (t < idleS) {
    return { phase: 'idle', progress: t / idleS, cycleTime: t };
  }
  if (t < idleS + vent.telegraphS) {
    return { phase: 'telegraph', progress: (t - idleS) / vent.telegraphS, cycleTime: t };
  }
  return {
    phase: 'puff',
    progress: (t - idleS - vent.telegraphS) / Math.max(0.05, vent.puffS),
    cycleTime: t,
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function round1(val: number): number {
  return Math.round(val * 10) / 10;
}
