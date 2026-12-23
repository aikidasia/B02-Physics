import { getTerrainSlopeRad, getTerrainY } from './stages';
import { ControlInput, RoverPhysicsState, RoverUpgrades, StageConfig } from './types';

export const G_MARS = 3.72; // m/s^2
export const BASE_MASS_KG = 180;
export const CAP_MASS_KG = 35;
export const BASE_ENERGY_WH = 120;
export const CAP_ENERGY_WH = 65;
export const PX_PER_METER = 10;

export function createInitialRoverState(
  stage: StageConfig,
  upgrades: RoverUpgrades
): RoverPhysicsState {
  const massKg = BASE_MASS_KG + upgrades.capacitorTier * CAP_MASS_KG;
  const maxEnergyWh = BASE_ENERGY_WH + upgrades.capacitorTier * CAP_ENERGY_WH;
  const startY = getTerrainY(stage.id, stage.startX);
  const slopeRad = getTerrainSlopeRad(stage.id, stage.startX);

  return {
    x: stage.startX,
    y: startY,
    vx: 0,
    wheelAngle: 0,
    slopeRad,
    slopeDeg: (slopeRad * 180) / Math.PI,
    tiltDeg: 0,
    gear: 'high',
    heaterOn: stage.id === 1, // Pre-warm in Stage 2
    energyWh: maxEnergyWh,
    maxEnergyWh,
    coreTempC: stage.id === 1 ? 8 : 18,
    ambientTempC: stage.dayTempC,
    solarWatts: 85,
    drawWatts: 12,
    netWatts: 73,
    massKg,
    slopeForceN: 0,
    driveForceN: 0,
    windForceN: 0,
    timeOfDay: stage.startTimeOfDay,
    sunElevDeg: 45,
    sunIntensity: 1,
    solarAlignPct: 80,
    dustLevel: stage.baseDust,
    windSpeedMs: 0,
    thermalFaultActive: false,
    thermalFaultResolved: false,
    thermalFaultCharge: 0,
    nearSampleRock: false,
    optics: {
      active: false,
      mirrorDeg: 0,
      focalPct: 45,
      convergencePct: 0,
      scanProgressPct: 0,
      completed: false,
    },
    bumpTimer: 0,
    stageElapsed: 0,
  };
}

export interface PhysicsEvents {
  boulderBump: boolean;
  thermalFaultTriggered: boolean;
  thermalFaultCleared: boolean;
  scanCompleted: boolean;
  failReason: string | null;
}

export function stepRoverPhysics(
  state: RoverPhysicsState,
  stage: StageConfig,
  upgrades: RoverUpgrades,
  input: ControlInput,
  dt: number
): PhysicsEvents {
  const events: PhysicsEvents = {
    boulderBump: false,
    thermalFaultTriggered: false,
    thermalFaultCleared: false,
    scanCompleted: false,
    failReason: null,
  };

  state.stageElapsed += dt;
  if (state.bumpTimer > 0) state.bumpTimer = Math.max(0, state.bumpTimer - dt);

  // 1. Mass & Energy Capacity (Coupled with capacitor upgrades)
  state.massKg = BASE_MASS_KG + upgrades.capacitorTier * CAP_MASS_KG;
  state.maxEnergyWh = BASE_ENERGY_WH + upgrades.capacitorTier * CAP_ENERGY_WH;

  // 2. Day-Night Cycle, Sun Elevation, Dust & Stage 2 Mid-Mission Thermal Failure
  if (
    stage.hasThermalFaultEvent &&
    !state.thermalFaultResolved &&
    !state.thermalFaultActive &&
    state.x > 1320
  ) {
    state.thermalFaultActive = true;
    state.heaterOn = false; // Heater relay trips!
    state.thermalFaultCharge = 0;
    events.thermalFaultTriggered = true;
  }

  if (state.thermalFaultActive) {
    // Hold at freezing early dawn with weak low-angle eastern sunbeams (~20 deg)
    state.timeOfDay = 0.06;
    state.sunElevDeg = 20;
    state.sunIntensity = 0.72;
    state.ambientTempC = -86;
  } else {
    state.timeOfDay = (state.timeOfDay + stage.dayCycleRate * dt) % 1;
    // timeOfDay: 0 = sunrise, 0.25 = noon, 0.5 = sunset, 0.75 = midnight
    const sunSin = Math.sin(state.timeOfDay * Math.PI * 2);
    state.sunElevDeg = sunSin * 82;
    state.sunIntensity = Math.max(0, Math.min(1, (sunSin + 0.08) / 0.85));
    const dayFactor = Math.max(0, Math.min(1, (sunSin + 0.25) / 1.25));
    state.ambientTempC =
      stage.nightTempC + (stage.dayTempC - stage.nightTempC) * dayFactor;
  }

  // Dynamic dust & Stage 3 high-altitude wind shear gusts
  const gustWave =
    0.55 +
    0.45 * Math.sin(state.stageElapsed * 0.65 + state.x * 0.002) *
      Math.cos(state.stageElapsed * 0.27);
  state.windForceN = stage.windShearMax * Math.max(0, gustWave);
  state.windSpeedMs =
    stage.windShearMax > 0 ? 6 + (state.windForceN / Math.max(1, stage.windShearMax)) * 26 : 2;
  state.dustLevel = Math.min(
    0.85,
    stage.baseDust + (stage.windShearMax > 0 ? (state.windForceN / 220) * 0.28 : 0)
  );

  // 3. Emergency Chassis Tilt Control (-28..+28 deg)
  if (input.tiltDir !== 0) {
    state.tiltDeg = Math.max(-28, Math.min(28, state.tiltDeg + input.tiltDir * 36 * dt));
  }

  // 4. Terrain Slope & Coupled Kinematics / Forces
  state.slopeRad = getTerrainSlopeRad(stage.id, state.x);
  state.slopeDeg = (state.slopeRad * 180) / Math.PI;

  const isScanning = state.optics.active;
  const effectiveThrottle = isScanning || state.energyWh <= 0.1 ? 0 : input.throttle;

  const torqueMult = upgrades.torqueGearbox ? 1.18 : 1.0;
  const maxDriveForce = (state.gear === 'low' ? 560 : 255) * torqueMult;
  const maxSpeedPx = state.gear === 'low' ? 84 : 168;

  state.driveForceN = effectiveThrottle * maxDriveForce;
  state.slopeForceN = state.massKg * G_MARS * Math.sin(state.slopeRad);

  const rollingFrictionN = 0.085 * state.massKg * G_MARS * Math.cos(state.slopeRad);
  const vMeters = state.vx / PX_PER_METER;
  const frictionSign = Math.abs(vMeters) > 0.05 ? Math.sign(vMeters) : 0;

  // Net force along slope: Drive - Uphill Gravity - Wind Shear Headwind - Rolling Friction
  let netForceN =
    state.driveForceN -
    state.slopeForceN -
    state.windForceN -
    frictionSign * rollingFrictionN;

  // Static friction hold when parked on moderate slopes with no throttle
  if (effectiveThrottle === 0 && Math.abs(vMeters) < 0.35) {
    const holdLimit = 220 + (state.gear === 'low' ? 180 : 0);
    if (Math.abs(state.slopeForceN + state.windForceN) < holdLimit) {
      netForceN = 0;
      state.vx *= Math.pow(0.05, dt);
    }
  }

  // Acceleration a = F / m (scaled slightly for responsive game feel)
  const accelMs2 = (netForceN / state.massKg) * 3.2;
  state.vx += accelMs2 * PX_PER_METER * dt;

  // Speed governor / aerodynamic & drivetrain damping
  if (effectiveThrottle === 0) {
    state.vx *= Math.pow(0.18, dt);
  }
  if (Math.abs(state.vx) > maxSpeedPx) {
    state.vx = Math.sign(state.vx) * (maxSpeedPx + (Math.abs(state.vx) - maxSpeedPx) * Math.pow(0.08, dt));
  }

  // Boulder field physics: High gear at speed bumps/stalls; Low gear crawls over cleanly
  for (const b of stage.boulders) {
    const dist = Math.abs(state.x - b.x);
    if (dist < b.radius + 14) {
      if (state.gear === 'high' && Math.abs(state.vx) > 62 && state.bumpTimer <= 0) {
        state.vx *= 0.25;
        state.bumpTimer = 0.7;
        state.energyWh = Math.max(0, state.energyWh - 2.2);
        events.boulderBump = true;
      } else if (state.gear === 'high' && effectiveThrottle > 0) {
        // High gear struggles to climb large boulders
        state.vx = Math.min(state.vx, 28);
      } else if (state.gear === 'low') {
        // Low gear high torque crawls steadily over boulders
        state.vx = Math.max(-52, Math.min(58, state.vx));
      }
    }
  }

  // Integrate position
  state.x += state.vx * dt;
  const minX = 95;
  const maxX = stage.sampleRockX - 88;
  if (state.x < minX) {
    state.x = minX;
    state.vx = Math.max(0, state.vx);
  } else if (state.x > maxX) {
    state.x = maxX;
    state.vx = Math.min(0, state.vx);
  }

  state.y = getTerrainY(stage.id, state.x);
  state.wheelAngle += (state.vx * dt) / 22;
  state.nearSampleRock = Math.abs(state.x - stage.sampleRockX) < 175;

  // 5. Solar-Circuit Power Budget
  // Sun is to the east (+X) at elevation sunElevDeg.
  // Panel pitch psi = slopeDeg + tiltDeg (positive = nose up, negative = nose down toward east horizon)
  // Incidence alignment = sin(sunElevDeg - psi)
  const panelPitchDeg = state.slopeDeg + state.tiltDeg;
  const incidenceRad = ((state.sunElevDeg - panelPitchDeg) * Math.PI) / 180;
  const rawAlign = state.sunIntensity > 0 ? Math.max(0, Math.sin(incidenceRad)) : 0;
  state.solarAlignPct = Math.round(rawAlign * 100);

  const maxSolarW = 145;
  const dustAtten = 1 - 0.62 * state.dustLevel;
  state.solarWatts = maxSolarW * rawAlign * state.sunIntensity * dustAtten;

  // Stage 2 Emergency Chassis Tilt recovery during Thermal Failure
  if (state.thermalFaultActive) {
    // Player needs to tilt chassis nose-down toward the eastern dawn rays (solarAlignPct >= 62%)
    if (state.solarAlignPct >= 62) {
      state.thermalFaultCharge = Math.min(100, state.thermalFaultCharge + 30 * dt);
      if (state.thermalFaultCharge >= 100) {
        state.thermalFaultActive = false;
        state.thermalFaultResolved = true;
        state.heaterOn = true;
        state.coreTempC = Math.min(12, state.coreTempC + 18);
        state.energyWh = Math.min(state.maxEnergyWh, state.energyWh + 15);
        events.thermalFaultCleared = true;
      }
    } else {
      state.thermalFaultCharge = Math.max(0, state.thermalFaultCharge - 8 * dt);
    }
  }

  // Power Draws (Watts)
  const avionicsW = 12;
  const driveW =
    Math.abs(effectiveThrottle) > 0
      ? (state.gear === 'low' ? 68 : 44) + Math.max(0, state.slopeForceN) * 0.08
      : 0;
  const heaterW = state.heaterOn && !state.thermalFaultActive ? 54 : 0;
  const laserW = state.optics.active ? 55 : 0;

  state.drawWatts = avionicsW + driveW + heaterW + laserW;
  state.netWatts = state.solarWatts - state.drawWatts;

  // Energy integration (scaled so 1 mission minute feels like a real multi-hour sol traverse)
  const timeScaleHours = 1 / 42; // 42s of real play ≈ 1 simulated hour of Wh draw
  state.energyWh = Math.max(
    0,
    Math.min(state.maxEnergyWh, state.energyWh + state.netWatts * timeScaleHours * dt)
  );

  // 6. Thermal Control Dynamics
  const insulationFactor = upgrades.thermalInsulation ? 0.65 : 1.0;
  const heatLossRate = 0.042 * insulationFactor * (state.coreTempC - state.ambientTempC);
  const heaterGain = state.heaterOn && !state.thermalFaultActive && state.energyWh > 0 ? 5.6 : 0;
  const faultExtraCool = state.thermalFaultActive ? 1.8 : 0;
  const solarWarming = state.solarWatts * 0.012;
  state.coreTempC += (heaterGain + solarWarming - heatLossRate - faultExtraCool) * dt;
  state.coreTempC = Math.max(-90, Math.min(48, state.coreTempC));

  // 7. Optics & Laser Spectrometer Convergence
  if (state.optics.active) {
    if (!state.nearSampleRock) {
      state.optics.active = false;
    } else {
      const mirrorErr = Math.abs(state.optics.mirrorDeg - stage.targetMirrorDeg);
      const focalErr = Math.abs(state.optics.focalPct - stage.targetFocalPct);
      const mirrorScore = Math.max(0, 1 - mirrorErr / 26);
      const focalScore = Math.max(0, 1 - focalErr / 42);
      state.optics.convergencePct = Math.round(mirrorScore * focalScore * 100);

      if (state.optics.convergencePct >= 88 && state.energyWh > 0.2) {
        state.optics.scanProgressPct = Math.min(100, state.optics.scanProgressPct + 42 * dt);
        if (state.optics.scanProgressPct >= 100 && !state.optics.completed) {
          state.optics.completed = true;
          state.optics.active = false;
          events.scanCompleted = true;
        }
      } else {
        state.optics.scanProgressPct = Math.max(0, state.optics.scanProgressPct - 8 * dt);
      }
    }
  }

  // 8. Failure Conditions
  if (state.energyWh <= 0.01) {
    events.failReason = 'BATTERY DEPLETED — Solar reserves exhausted. Balance motor torque, heater draw, and supercapacitor capacity.';
  } else if (state.coreTempC <= -48) {
    events.failReason = 'THERMAL FREEZE — Core avionics froze below −48°C. Run thermal heaters at night and tilt the chassis during dawn faults.';
  }

  return events;
}
