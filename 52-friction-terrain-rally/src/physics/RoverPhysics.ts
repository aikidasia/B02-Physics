import {
  ENDURANCE_CONFIG,
  TERRAINS,
  TIRES,
  WEIGHTS,
  computeEffectiveMu,
  computeRollingResistance,
  getLegLength,
  getShockTier,
  getTerrainAtDistance,
} from '../data/rallyData';
import { LegId, OilPatch, TerrainId, TireId, WeightId } from '../types';

export interface RoverInput {
  throttle: boolean;
  brake: boolean;
  boost: boolean;
}

export interface PhysicsEvents {
  hitOil: boolean;
  landedHard: boolean;
  terrainChanged: TerrainId | null;
  finished: boolean;
}

export const PIXELS_PER_METER = 18;

/**
 * Deterministic side-scrolling vehicle physics simulation focused on
 * Friction Coefficient (mu), Rolling Resistance, Weight Normal Force,
 * Oil Patch grip override, and Shock Absorber bump damping.
 */
export class RoverPhysics {
  public readonly legId: LegId;
  public readonly tireId: TireId;
  public readonly weightId: WeightId;
  public readonly shockLevel: number;
  public readonly lengthMeters: number;

  // Position & motion in meters and m/s
  public xMeters = 0;
  public speed = 0; // m/s (1 m/s = 3.6 km/h)
  public wheelSpeed = 0; // m/s equivalent tangential wheel speed
  public wheelAngle = 0; // radians

  // Vertical suspension & airborne state (pixels relative to terrain height)
  public yOffsetPx = 0; // <= 0 means airborne above ground
  public vyPx = 0;
  public pitchRad = 0;
  public pitchVel = 0;
  public suspensionCompression = 0; // -1..+1
  public grounded = true;

  // Live friction & telemetry
  public currentTerrain: TerrainId;
  public effectiveMu = 0.5;
  public wheelSlip = 0; // 0..1
  public onOilTimer = 0;
  public oilWobblePhase = 0;
  public boostCharge = 0.5; // 0..1
  public boostActive = false;

  // Run stats
  public elapsedTime = 0;
  public finished = false;
  public maxSpeed = 0;
  public muSamples = 0;
  public muSum = 0;
  public oilHits = 0;
  public airTime = 0;

  public oilPatches: OilPatch[] = [];

  constructor(legId: LegId, tireId: TireId, weightId: WeightId, shockLevel: number) {
    this.legId = legId;
    this.tireId = tireId;
    this.weightId = weightId;
    this.shockLevel = shockLevel;
    this.lengthMeters = getLegLength(legId);
    this.currentTerrain = getTerrainAtDistance(legId, 0);
    this.effectiveMu = computeEffectiveMu(this.currentTerrain, tireId, weightId, false);
    this.oilPatches = this.generateOilPatches();
  }

  private generateOilPatches(): OilPatch[] {
    const patches: OilPatch[] = [];
    // Deterministic oil patches placed across the track (avoiding start/finish)
    const count = this.legId === 'endurance' ? 9 : 4;
    const usableStart = 135;
    const usableEnd = this.lengthMeters - 120;
    const step = (usableEnd - usableStart) / count;
    for (let i = 0; i < count; i++) {
      const jitter = Math.sin((i + 1) * 3.7 + this.legId.length * 1.9) * (step * 0.22);
      const x = Math.round(usableStart + step * (i + 0.45) + jitter);
      patches.push({
        xMeters: x,
        widthMeters: 16,
        triggered: false,
      });
    }
    return patches;
  }

  /**
   * Returns vertical terrain height offset in pixels (positive = lower on screen, negative = higher hill).
   */
  public getTerrainHeightPx(meters: number): number {
    if (meters <= 25) return 0; // flat starting pad
    if (meters >= this.lengthMeters - 30) return 0; // flat finish pad

    const fadeIn = Math.min(1, (meters - 25) / 40);
    const fadeOut = Math.min(1, (this.lengthMeters - 30 - meters) / 45);
    const env = fadeIn * fadeOut;

    const tId = getTerrainAtDistance(this.legId, meters);
    const cfg = TERRAINS[tId];

    // Smooth rolling hills + terrain-specific roughness bumps
    const hill1 = Math.sin(meters * 0.032) * cfg.hillAmp;
    const hill2 = Math.sin(meters * 0.078 + 1.4) * (cfg.hillAmp * 0.42);
    const bumps =
      Math.sin(meters * 0.36) * (7.5 * cfg.roughness) +
      Math.sin(meters * 0.67 + 0.9) * (4.2 * cfg.roughness);

    return -(hill1 + hill2 + bumps) * env;
  }

  /**
   * Returns terrain slope dy/dx (in pixels per pixel, negative = uphill going right).
   */
  public getTerrainSlope(meters: number): number {
    const dm = 0.8;
    const h1 = this.getTerrainHeightPx(meters - dm);
    const h2 = this.getTerrainHeightPx(meters + dm);
    return (h2 - h1) / (2 * dm * PIXELS_PER_METER);
  }

  /**
   * Returns local terrain bump curvature (second derivative) to trigger suspension impulses.
   */
  private getTerrainCurvature(meters: number): number {
    const dm = 1.2;
    const h0 = this.getTerrainHeightPx(meters - dm);
    const h1 = this.getTerrainHeightPx(meters);
    const h2 = this.getTerrainHeightPx(meters + dm);
    return (h2 - 2 * h1 + h0) / (dm * dm);
  }

  public step(dt: number, input: RoverInput): PhysicsEvents {
    const events: PhysicsEvents = {
      hitOil: false,
      landedHard: false,
      terrainChanged: null,
      finished: false,
    };

    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    if (!this.finished) {
      this.elapsedTime += clampedDt;
    }

    const prevTerrain = this.currentTerrain;
    this.currentTerrain = getTerrainAtDistance(this.legId, this.xMeters);
    if (this.currentTerrain !== prevTerrain) {
      events.terrainChanged = this.currentTerrain;
    }

    // Check oil patches
    for (const patch of this.oilPatches) {
      if (this.xMeters >= patch.xMeters - 2 && this.xMeters <= patch.xMeters + patch.widthMeters) {
        if (!patch.triggered) {
          patch.triggered = true;
          this.oilHits += 1;
          events.hitOil = true;
        }
        this.onOilTimer = Math.max(this.onOilTimer, 0.72);
      }
    }
    if (this.onOilTimer > 0) {
      this.onOilTimer = Math.max(0, this.onOilTimer - clampedDt);
      this.oilWobblePhase += clampedDt * 18;
    }

    const onOil = this.onOilTimer > 0;
    const tire = TIRES[this.tireId];
    const weight = WEIGHTS[this.weightId];
    const shock = getShockTier(this.shockLevel);
    const terrainCfg = TERRAINS[this.currentTerrain];

    // Effective friction coefficient mu
    const baseMu = computeEffectiveMu(this.currentTerrain, this.tireId, this.weightId, onOil);
    const contactFactor = this.grounded ? shock.contactRetention + (1 - shock.contactRetention) * (1 - Math.abs(this.suspensionCompression) * 0.5) : 0.0;
    this.effectiveMu = baseMu * contactFactor;

    // Rolling resistance & aero drag
    const rollingC = computeRollingResistance(this.currentTerrain, this.tireId, this.weightId);
    const g = 9.81;

    // Boost mechanic: charges when driving with good grip (>0.45), activates on Space/Boost button
    if (input.boost && this.boostCharge > 0.12 && this.grounded && !onOil && !this.finished) {
      this.boostActive = true;
      this.boostCharge = Math.max(0, this.boostCharge - clampedDt * 0.58);
    } else {
      this.boostActive = false;
      if (this.grounded && this.speed > 5 && this.effectiveMu > 0.42 && !onOil) {
        this.boostCharge = Math.min(1, this.boostCharge + clampedDt * 0.14 * this.effectiveMu);
      }
    }

    // Slope gravity along track (slope < 0 means uphill to the right, so gravity pulls backward)
    const slope = this.getTerrainSlope(this.xMeters);
    const slopeAngle = Math.atan(slope);
    const gravityAccel = Math.sin(slopeAngle) * g * 1.35; // positive when downhill, negative when uphill

    // Engine drive & braking force capped by traction (F_max = mu * N = mu * m * g)
    const maxTractionAccel = this.effectiveMu * g * 2.15;
    const maxSpeed = 38 * tire.maxSpeedBonus * (this.boostActive ? 1.24 : 1.0);
    const enginePowerAccel = (26.5 / weight.mass) * (this.boostActive ? 1.48 : 1.0);
    const brakePowerAccel = 28.0 / Math.sqrt(weight.mass);

    let desiredAccel = 0;
    let targetWheelSpeed = this.speed;

    if (!this.finished) {
      if (input.throttle) {
        const speedFalloff = Math.max(0.12, 1 - Math.max(0, this.speed) / (maxSpeed * 1.15));
        desiredAccel += enginePowerAccel * speedFalloff;
        targetWheelSpeed = Math.min(maxSpeed * 1.3, this.speed + enginePowerAccel * 0.45);
      }
      if (input.brake) {
        if (this.speed > 0.8) {
          desiredAccel -= brakePowerAccel;
          targetWheelSpeed = Math.max(0, this.speed * 0.25);
        } else {
          // Gentle reverse
          desiredAccel -= enginePowerAccel * 0.42;
          targetWheelSpeed = -6;
        }
      }
    } else {
      // Gently coast to a stop after crossing finish
      desiredAccel -= Math.sign(this.speed) * Math.min(Math.abs(this.speed) * 2.2, 14);
      targetWheelSpeed = this.speed * 0.8;
    }

    // Apply traction limit (friction physics!)
    let appliedDriveAccel = 0;
    let slipNow = 0;
    if (this.grounded) {
      if (Math.abs(desiredAccel) > maxTractionAccel) {
        // Tire exceeds static friction limit -> kinetic slip!
        // On oil or ice, excess throttle causes noticeable wheelspin & reduced effective thrust
        const excessRatio = (Math.abs(desiredAccel) - maxTractionAccel) / Math.max(1, Math.abs(desiredAccel));
        slipNow = Math.min(1, excessRatio * 1.35 + (onOil ? 0.65 : 0));
        const kineticEfficiency = onOil ? 0.45 : 0.78;
        appliedDriveAccel = Math.sign(desiredAccel) * maxTractionAccel * kineticEfficiency;
      } else {
        appliedDriveAccel = desiredAccel;
        slipNow = onOil && Math.abs(this.speed) > 4 ? 0.6 : 0;
      }
    } else {
      // Airborne: no tire traction
      appliedDriveAccel = 0;
      slipNow = input.throttle ? 0.5 : 0;
    }

    // Rolling resistance + aerodynamic drag
    const rollingDecel = this.grounded && Math.abs(this.speed) > 0.05 ? Math.sign(this.speed) * rollingC * g * 2.4 : 0;
    const aeroDecel = 0.0085 * this.speed * Math.abs(this.speed);

    // Oil slick destabilization: slamming throttle/brake on oil bleeds speed slightly and pitches rover
    const oilPenalty = onOil && (input.throttle || input.brake) ? -Math.sign(this.speed) * 3.2 : 0;

    const totalAccel = appliedDriveAccel + gravityAccel - rollingDecel - aeroDecel + oilPenalty;
    this.speed += totalAccel * clampedDt;

    // Clamp reverse & stop tiny crawl
    if (this.speed < -7) this.speed = -7;
    if (!input.throttle && !input.brake && Math.abs(this.speed) < 0.15 && Math.abs(gravityAccel) < 0.8) {
      this.speed = 0;
    }

    // Advance world position
    this.xMeters = Math.max(0, this.xMeters + this.speed * clampedDt);
    this.wheelSpeed += (targetWheelSpeed - this.wheelSpeed) * Math.min(1, clampedDt * 9);
    this.wheelAngle += (this.wheelSpeed * PIXELS_PER_METER * clampedDt) / 28;
    this.wheelSlip += (slipNow - this.wheelSlip) * Math.min(1, clampedDt * 12);

    // Vertical suspension & bump launch physics
    const curvature = this.getTerrainCurvature(this.xMeters);
    if (this.grounded) {
      // Cresting a bump at high speed creates upward launch impulse; upgraded shocks damp it!
      const bumpImpulse = curvature * this.speed * this.speed * 0.022 * weight.bounceMultiplier * (1 - shock.damping * 0.78);
      if (bumpImpulse < -75 && this.speed > 14 && terrainCfg.roughness > 0.22) {
        this.grounded = false;
        this.vyPx = Math.max(-290, bumpImpulse);
        this.pitchVel = -0.8;
      } else {
        // Spring-damper compression from bumps
        const targetComp = Math.max(-0.8, Math.min(0.9, curvature * this.speed * 0.04 * (1 - shock.damping * 0.55)));
        this.suspensionCompression += (targetComp - this.suspensionCompression) * Math.min(1, clampedDt * 14);
        this.yOffsetPx = 0;
        this.vyPx = 0;
      }
    } else {
      this.airTime += clampedDt;
      this.vyPx += 780 * clampedDt; // gravity in px/s^2
      this.yOffsetPx += this.vyPx * clampedDt;
      if (this.yOffsetPx >= 0) {
        const impactVy = this.vyPx;
        this.yOffsetPx = 0;
        this.vyPx = 0;
        this.grounded = true;
        this.suspensionCompression = Math.min(1, impactVy / 320);
        // Hard landings with weak shocks scrub a little momentum
        if (impactVy > 155) {
          events.landedHard = true;
          const speedScrub = (1 - shock.damping) * 0.16;
          this.speed *= 1 - speedScrub;
        }
      }
    }

    // Smooth pitch alignment to terrain slope + oil wobble + acceleration squat
    const squatPitch = (input.throttle ? -0.055 : 0) + (input.brake && this.speed > 2 ? 0.065 : 0);
    const oilWobble = onOil ? Math.sin(this.oilWobblePhase) * 0.08 : 0;
    const targetPitch = (this.grounded ? slopeAngle : slopeAngle * 0.55) + squatPitch + oilWobble;
    const pitchStiffness = this.grounded ? 16 : 4;
    this.pitchVel += (targetPitch - this.pitchRad) * pitchStiffness * clampedDt;
    this.pitchVel *= Math.exp(-8.5 * clampedDt);
    this.pitchRad += this.pitchVel * clampedDt;

    // Track telemetry stats
    if (!this.finished) {
      if (this.speed > this.maxSpeed) this.maxSpeed = this.speed;
      this.muSum += this.effectiveMu;
      this.muSamples += 1;

      if (this.xMeters >= this.lengthMeters) {
        this.finished = true;
        events.finished = true;
      }
    }

    return events;
  }

  public getSpeedKmh(): number {
    return Math.max(0, Math.round(this.speed * 3.6));
  }

  public getProgress(): number {
    return Math.min(1, Math.max(0, this.xMeters / this.lengthMeters));
  }

  public getAvgMu(): number {
    return this.muSamples > 0 ? this.muSum / this.muSamples : this.effectiveMu;
  }

  public getEnduranceSegmentIndex(): number {
    if (this.legId !== 'endurance') return 0;
    return Math.min(3, Math.floor(this.xMeters / ENDURANCE_CONFIG.segmentMeters));
  }
}
