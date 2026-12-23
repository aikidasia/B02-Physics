import { INPUT_AREA_A1_CM2 } from './levels';
import { HydraulicState, LevelDef } from './types';

export interface StepEvents {
  pumpedFluid: boolean;
  insufficientForce: boolean;
  slamDamage: number;
  overheatTriggered: boolean;
  heatWarning: boolean;
  vented: boolean;
  released: boolean;
  lockedIn: boolean;
  failedIntegrity: boolean;
}

export const LOCK_HOLD_SECONDS = 1.35;
export const STROKE_PER_FULL_PULL_M = 1.6; // 1.6 m fluid displacement stroke per lever pull

export function createInitialHydraulicState(areaA2: number, initialF1: number): HydraulicState {
  const pressureMPa = initialF1 / INPUT_AREA_A1_CM2;
  const forceF2 = initialF1 * (areaA2 / INPUT_AREA_A1_CM2);
  return {
    areaA1: INPUT_AREA_A1_CM2,
    areaA2,
    forceF1: initialF1,
    pressureMPa,
    displayedPressureMPa: pressureMPa,
    forceF2,
    inputStrokeM: 0,
    leverAngle: 0,
    outputHeightM: 0,
    outputVelocity: 0,
    fluidFlow: 0,
    heat: 0,
    integrity: 100,
    lockTimer: 0,
    isOverheated: false,
    overheatTimer: 0,
    isPumping: false,
    isReleasing: false,
    isVenting: false,
    statusMessage: 'MATCH F2 TO LOAD WEIGHT, THEN PULL LEVER',
    statusTone: 'info',
  };
}

export function recalcPascal(state: HydraulicState): void {
  state.pressureMPa = state.forceF1 / state.areaA1;
  state.forceF2 = state.forceF1 * (state.areaA2 / state.areaA1);
}

export function stepHydraulicPhysics(
  state: HydraulicState,
  level: LevelDef,
  dt: number,
  elapsedSec: number,
  coolingLevel: number,
  manualLeverDelta = 0
): StepEvents {
  const events: StepEvents = {
    pumpedFluid: false,
    insufficientForce: false,
    slamDamage: 0,
    overheatTriggered: false,
    heatWarning: false,
    vented: false,
    released: false,
    lockedIn: false,
    failedIntegrity: false,
  };

  recalcPascal(state);

  // Live pressure gauge fluctuation (increases with pressure & heat)
  const noiseAmp = level.pressureNoise * (0.4 + 0.6 * (state.heat / 100));
  const wave =
    Math.sin(elapsedSec * 7.3) * 0.6 +
    Math.sin(elapsedSec * 16.9) * 0.4;
  const activePressure = state.isPumping || manualLeverDelta > 0.001
    ? state.pressureMPa * 1.06
    : state.pressureMPa * 0.96;
  state.displayedPressureMPa = Math.max(0, activePressure + wave * noiseAmp);

  // Cooling factor from garage upgrades
  const coolingMult = 1 - coolingLevel * 0.22; // 1.0, 0.78, 0.56

  // Handle overheat venting recovery
  if (state.isOverheated) {
    state.overheatTimer -= dt;
    state.heat = Math.max(25, state.heat - 32 * dt);
    state.fluidFlow = -0.7;
    state.leverAngle = Math.max(0, state.leverAngle - 2.4 * dt);
    state.inputStrokeM = state.leverAngle * STROKE_PER_FULL_PULL_M;
    state.outputVelocity = 0;
    state.lockTimer = 0;
    state.statusMessage = 'OVERHEAT! SYSTEM VENTING PRESSURE...';
    state.statusTone = 'danger';
    if (state.overheatTimer <= 0) {
      state.isOverheated = false;
      state.heat = Math.min(state.heat, 38);
      state.statusMessage = 'PRESSURE STABILIZED — RESUME LIFT';
      state.statusTone = 'warn';
    }
    return events;
  }

  // Active manual vent valve
  if (state.isVenting) {
    if (state.heat > 2) {
      state.heat = Math.max(0, state.heat - 46 * dt);
      // Controlled tiny bleed drop so venting has tactile weight
      if (state.outputHeightM > 0) {
        state.outputHeightM = Math.max(0, state.outputHeightM - 0.05 * dt);
      }
      state.fluidFlow = -0.35;
      events.vented = true;
      state.statusMessage = 'VENTING EXCESS HEAT & PRESSURE...';
      state.statusTone = 'info';
    }
  }

  // Active release valve (lowering load if overshot)
  if (state.isReleasing && state.outputHeightM > 0) {
    const lowerSpeed = 0.42;
    state.outputHeightM = Math.max(0, state.outputHeightM - lowerSpeed * dt);
    state.outputVelocity = -lowerSpeed;
    state.fluidFlow = -0.65;
    state.heat = Math.max(0, state.heat - 14 * dt);
    state.lockTimer = 0;
    events.released = true;
    state.statusMessage = 'BLEEDING RETURN VALVE — LOWERING LOAD';
    state.statusTone = 'info';
    return events;
  }

  // Compute lever stroke delta (either from button hold auto-cycle or direct drag)
  let strokeDeltaM = 0;
  if (manualLeverDelta > 0) {
    const nextAngle = Math.min(1, state.leverAngle + manualLeverDelta);
    strokeDeltaM = (nextAngle - state.leverAngle) * STROKE_PER_FULL_PULL_M;
    state.leverAngle = nextAngle;
  } else if (state.isPumping) {
    const pullSpeed = 1.15; // full lever pulls per second
    const nextAngle = state.leverAngle + pullSpeed * dt;
    if (nextAngle >= 1.0) {
      strokeDeltaM = (1.0 - state.leverAngle) * STROKE_PER_FULL_PULL_M;
      // Check valve resets lever smoothly for next stroke
      state.leverAngle = 0.04;
    } else {
      strokeDeltaM = (nextAngle - state.leverAngle) * STROKE_PER_FULL_PULL_M;
      state.leverAngle = nextAngle;
    }
  } else {
    // Spring return lever when released (one-way check valve holds output height)
    state.leverAngle = Math.max(0, state.leverAngle - 2.8 * dt);
  }
  state.inputStrokeM = state.leverAngle * STROKE_PER_FULL_PULL_M;

  // Apply Pascal's Principle if lever is moving downward
  if (strokeDeltaM > 0.0001) {
    const canLift = state.forceF2 >= level.loadWeightKN;
    const pressureStress = Math.max(0, state.pressureMPa - 1.5);
    const heatGain = (12 + pressureStress * 16) * level.heatRateMult * coolingMult * dt;
    state.heat = Math.min(100, state.heat + heatGain);

    if (!canLift) {
      events.insufficientForce = true;
      state.fluidFlow = 0.12;
      state.outputVelocity = 0;
      state.heat = Math.min(100, state.heat + 10 * level.heatRateMult * coolingMult * dt);
      state.statusMessage = `F2 (${state.forceF2.toFixed(0)} kN) < LOAD (${level.loadWeightKN} kN) — RAISE F1 OR SWAP WIDER A2!`;
      state.statusTone = 'warn';
    } else {
      // Conservation of fluid volume: d2 = d1 * (A1 / A2)
      const areaRatio = state.areaA1 / state.areaA2;
      // Excess force speeds up lift slightly, but too much excess slams delicate structures
      const excessKN = state.forceF2 - level.loadWeightKN;
      const excessFactor = Math.min(1.65, 1 + (excessKN / Math.max(20, level.loadWeightKN)) * 0.65);
      const dd2 = strokeDeltaM * areaRatio * excessFactor;

      const prevH = state.outputHeightM;
      state.outputHeightM = Math.min(level.maxHeightM, state.outputHeightM + dd2);
      state.outputVelocity = (state.outputHeightM - prevH) / Math.max(dt, 0.001);
      state.fluidFlow = Math.min(1, 0.35 + excessFactor * 0.45);
      events.pumpedFluid = true;

      // Delicate structure slam/stress check
      if (state.forceF2 > level.safeMaxForceKN) {
        const overRatio = (state.forceF2 - level.safeMaxForceKN) / 25;
        const dmg = (level.isDelicate ? 26 : 10) * Math.min(2.5, 0.5 + overRatio) * dt;
        state.integrity = Math.max(0, state.integrity - dmg);
        events.slamDamage = dmg;
        state.statusMessage = `EXCESS FORCE! F2 (${state.forceF2.toFixed(0)} kN) > SAFE LIMIT (${level.safeMaxForceKN} kN)!`;
        state.statusTone = 'danger';
      } else if (state.outputHeightM >= level.maxHeightM - 0.01) {
        state.statusMessage = 'MAX LIFT REACHED — USE RELEASE VALVE TO LOWER';
        state.statusTone = 'warn';
      } else {
        state.statusMessage = `LIFTING SMOOTHLY • d2 = d1 × (${state.areaA1}/${state.areaA2})`;
        state.statusTone = 'good';
      }
    }
  } else {
    state.outputVelocity *= Math.max(0, 1 - 12 * dt);
    state.fluidFlow *= Math.max(0, 1 - 7 * dt);
    // Passive cooling when not pumping
    const passiveCool = (9.5 + coolingLevel * 4.5) * dt;
    state.heat = Math.max(0, state.heat - passiveCool);
  }

  // Heat warnings and overheat trigger
  if (state.heat >= 100) {
    state.isOverheated = true;
    state.overheatTimer = 2.0;
    state.outputHeightM = Math.max(0, state.outputHeightM - 0.32);
    if (level.isDelicate) {
      state.integrity = Math.max(0, state.integrity - 18);
      events.slamDamage += 18;
    }
    state.lockTimer = 0;
    events.overheatTriggered = true;
  } else if (state.heat >= 75) {
    events.heatWarning = true;
    if (state.statusTone !== 'danger') {
      state.statusMessage = 'HIGH TEMP! TAP VENT VALVE [V] TO BLEED HEAT!';
      state.statusTone = 'danger';
    }
  }

  // Structural failure check
  if (state.integrity <= 0) {
    state.integrity = 0;
    events.failedIntegrity = true;
    state.statusMessage = 'STRUCTURAL FAILURE! GIRDER DAMAGED.';
    state.statusTone = 'danger';
    return events;
  }

  // Target clearance zone check
  const distToTarget = Math.abs(state.outputHeightM - level.targetHeightM);
  const inZone = distToTarget <= level.toleranceM;
  if (inZone && !state.isPumping && !state.isReleasing && Math.abs(state.outputVelocity) < 0.15) {
    state.lockTimer = Math.min(LOCK_HOLD_SECONDS, state.lockTimer + dt);
    state.statusMessage = `CLEARANCE ALIGNED — LOCKING SAFETY CHOCKS (${Math.round((state.lockTimer / LOCK_HOLD_SECONDS) * 100)}%)`;
    state.statusTone = 'good';
    if (state.lockTimer >= LOCK_HOLD_SECONDS) {
      events.lockedIn = true;
    }
  } else if (inZone) {
    state.lockTimer = Math.max(0, state.lockTimer - dt * 0.35);
    if (state.statusTone !== 'danger') {
      state.statusMessage = 'IN TARGET ZONE — RELEASE LEVER TO LOCK CHOCKS!';
      state.statusTone = 'good';
    }
  } else {
    state.lockTimer = Math.max(0, state.lockTimer - dt * 1.4);
    if (state.outputHeightM > level.targetHeightM + level.toleranceM && !state.isPumping && state.statusTone !== 'danger') {
      state.statusMessage = 'OVERSHOT TARGET — HOLD LOWER VALVE [R] TO ALIGN';
      state.statusTone = 'warn';
    } else if (!state.isPumping && !state.isVenting && state.statusTone !== 'danger') {
      if (state.forceF2 < level.loadWeightKN) {
        state.statusMessage = `NEED F2 ≥ ${level.loadWeightKN} kN (CURRENT: ${state.forceF2.toFixed(0)} kN)`;
        state.statusTone = 'warn';
      } else if (state.forceF2 > level.safeMaxForceKN) {
        state.statusMessage = `CAUTION: F2 (${state.forceF2.toFixed(0)} kN) EXCEEDS SAFE LIMIT (${level.safeMaxForceKN} kN)`;
        state.statusTone = 'danger';
      } else {
        state.statusMessage = `READY: P = ${state.pressureMPa.toFixed(2)} MPa → F2 = ${state.forceF2.toFixed(0)} kN. PULL LEVER!`;
        state.statusTone = 'info';
      }
    }
  }

  return events;
}
