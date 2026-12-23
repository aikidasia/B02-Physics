import {
  BeamRuntimeState,
  LevelConfig,
  PlacedWeight,
  WeightMass,
} from '../types';

export const GRAVITY = 10; // 10 m/s^2 for clean HS Physics torque math (τ = r * m * 10)
export const CRITICAL_ANGLE_RAD = 0.56; // ~32 degrees
export const EQUILIBRIUM_TORQUE_EPS = 0.5; // N*m
export const EQUILIBRIUM_ANGLE_EPS = 0.065; // ~3.7 deg
export const EQUILIBRIUM_VEL_EPS = 0.09; // rad/s
export const HOLD_TO_CLEAR_SEC = 1.6;

export interface SlotWorldPosition {
  beamId: string;
  slot: number;
  x: number;
  y: number;
}

export interface SimulationEvents {
  onBeamSettled?: (beamId: string, balancedCount: number, totalBeams: number) => void;
  onWindGustStart?: (direction: 1 | -1) => void;
  onAllBalanced?: () => void;
  onToppled?: (beamId: string) => void;
}

export class MobileSimulation {
  public level: LevelConfig;
  public beams: BeamRuntimeState[] = [];
  public weights: PlacedWeight[] = [];
  public availableTray: WeightMass[] = [];
  public windTimer = 0;
  public windActive = false;
  public windIntensity = 0; // 0..1 smooth envelope
  public windDirection: 1 | -1 = 1;
  public windCountdown = 0;
  public allBalancedHold = 0;
  public cleared = false;
  public toppled = false;
  public toppleStress = 0; // 0..1
  public elapsedSec = 0;

  private weightCounter = 1;
  private events: SimulationEvents;

  constructor(level: LevelConfig, events: SimulationEvents = {}) {
    this.level = level;
    this.events = events;
    this.reset(level);
  }

  public reset(level: LevelConfig): void {
    this.level = level;
    this.beams = level.beams.map((cfg) => ({
      config: cfg,
      angle: 0,
      angularVelocity: 0,
      netTorqueNm: 0,
      windTorqueNm: 0,
      subtreeMassKg: 0,
      balanced: false,
      settledTime: 0,
      wasBalanced: false,
      pivotX: 0,
      pivotY: 0,
      anchorX: 0,
      anchorY: 0,
      unitPx: 54,
      maxTensionRatio: 0,
    }));

    this.weights = [];
    this.weightCounter = 1;
    for (const cfg of level.beams) {
      for (const fw of cfg.fixedWeights) {
        this.weights.push({
          id: `fixed_${this.weightCounter++}`,
          beamId: cfg.id,
          slot: fw.slot,
          mass: fw.mass,
          locked: true,
          swingAngle: 0,
          swingVel: 0,
        });
      }
    }

    this.availableTray = [...level.trayWeights];
    this.windTimer = level.wind.enabled ? level.wind.intervalSec * 0.55 : 0;
    this.windActive = false;
    this.windIntensity = 0;
    this.windDirection = 1;
    this.windCountdown = level.wind.enabled ? level.wind.intervalSec * 0.45 : 0;
    this.allBalancedHold = 0;
    this.cleared = false;
    this.toppled = false;
    this.toppleStress = 0;
    this.elapsedSec = 0;

    // Initialize torque & initial gentle tilt so player immediately sees imbalance
    this.computeHierarchyMetrics();
    for (const b of this.beams) {
      if (Math.abs(b.netTorqueNm) > EQUILIBRIUM_TORQUE_EPS) {
        b.angle = Phaser.Math.Clamp(b.netTorqueNm * 0.0022, -0.26, 0.26);
      }
    }
  }

  public getBeam(beamId: string): BeamRuntimeState | undefined {
    return this.beams.find((b) => b.config.id === beamId);
  }

  public getWeightsOnBeam(beamId: string): PlacedWeight[] {
    return this.weights.filter((w) => w.beamId === beamId);
  }

  public isSlotOccupied(beamId: string, slot: number, excludeWeightId?: string): boolean {
    if (slot === 0) return true;
    const hasChild = this.beams.some(
      (b) => b.config.parentBeamId === beamId && b.config.parentSlot === slot
    );
    if (hasChild) return true;
    return this.weights.some(
      (w) => w.beamId === beamId && w.slot === slot && w.id !== excludeWeightId
    );
  }

  public placeWeightFromTray(beamId: string, slot: number, mass: WeightMass): PlacedWeight | null {
    const beam = this.getBeam(beamId);
    if (!beam) return null;
    if (slot < beam.config.leftUnits || slot > beam.config.rightUnits || slot === 0) return null;
    if (this.isSlotOccupied(beamId, slot)) return null;

    if (this.level.mode === 'workshop') {
      const idx = this.availableTray.indexOf(mass);
      if (idx === -1) return null;
      this.availableTray.splice(idx, 1);
    }

    const w: PlacedWeight = {
      id: `w_${this.weightCounter++}`,
      beamId,
      slot,
      mass,
      locked: false,
      swingAngle: 0,
      swingVel: (Math.random() - 0.5) * 0.8,
    };
    this.weights.push(w);
    // Gentle impulse on placement for tactile feel
    beam.angularVelocity += Math.sign(slot) * mass * 0.04;
    this.computeHierarchyMetrics();
    return w;
  }

  public moveWeight(weightId: string, targetBeamId: string, targetSlot: number): boolean {
    const w = this.weights.find((item) => item.id === weightId);
    if (!w || w.locked) return false;
    const beam = this.getBeam(targetBeamId);
    if (!beam) return false;
    if (targetSlot < beam.config.leftUnits || targetSlot > beam.config.rightUnits || targetSlot === 0) {
      return false;
    }
    if (this.isSlotOccupied(targetBeamId, targetSlot, weightId)) return false;

    w.beamId = targetBeamId;
    w.slot = targetSlot;
    w.swingVel += (Math.random() - 0.5) * 0.7;
    beam.angularVelocity += Math.sign(targetSlot) * w.mass * 0.035;
    this.computeHierarchyMetrics();
    return true;
  }

  public removeWeightToTray(weightId: string): WeightMass | null {
    const idx = this.weights.findIndex((item) => item.id === weightId);
    if (idx === -1) return null;
    const w = this.weights[idx];
    if (w.locked) return null;
    this.weights.splice(idx, 1);
    if (this.level.mode === 'workshop') {
      this.availableTray.push(w.mass);
      this.availableTray.sort((a, b) => a - b);
    }
    this.computeHierarchyMetrics();
    return w.mass;
  }

  public computeHierarchyMetrics(): void {
    // Bottom-up pass: children before parents (beams are ordered parent-first in levelData, so iterate reverse)
    const massMap = new Map<string, number>();

    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      let totalMass = 0;
      let netTorque = 0;
      let maxWeightTorque = 0;

      for (const w of this.weights) {
        if (w.beamId === b.config.id) {
          totalMass += w.mass;
          const t = w.slot * w.mass * GRAVITY;
          netTorque += t;
          maxWeightTorque = Math.max(maxWeightTorque, Math.abs(t));
        }
      }

      for (const child of this.beams) {
        if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
          const childMass = massMap.get(child.config.id) ?? 0;
          totalMass += childMass;
          const t = child.config.parentSlot * childMass * GRAVITY;
          netTorque += t;
          maxWeightTorque = Math.max(maxWeightTorque, Math.abs(t));
        }
      }

      massMap.set(b.config.id, totalMass);
      b.subtreeMassKg = totalMass;
      b.netTorqueNm = netTorque;
      const tensionNorm = Math.min(1, Math.abs(netTorque) / 90);
      b.maxTensionRatio = tensionNorm;
    }
  }

  public step(dt: number): void {
    if (dt <= 0) return;
    const clampedDt = Math.min(dt, 0.05);
    this.elapsedSec += clampedDt;

    // Wind gust cycle
    if (this.level.wind.enabled && !this.cleared && !this.toppled) {
      this.windTimer += clampedDt;
      const cycle = this.level.wind.intervalSec;
      const dur = this.level.wind.durationSec;
      const phase = this.windTimer % cycle;
      const inGust = phase >= cycle - dur;

      if (inGust && !this.windActive) {
        this.windActive = true;
        this.windDirection = Math.sin(this.windTimer * 1.7) >= 0 ? 1 : -1;
        this.events.onWindGustStart?.(this.windDirection);
      } else if (!inGust && this.windActive) {
        this.windActive = false;
      }

      if (inGust) {
        const u = (phase - (cycle - dur)) / Math.max(0.1, dur);
        this.windIntensity = Math.sin(u * Math.PI);
        this.windCountdown = 0;
      } else {
        this.windIntensity = Math.max(0, this.windIntensity - clampedDt * 2.5);
        this.windCountdown = Math.max(0, cycle - dur - phase);
      }
    } else {
      this.windActive = false;
      this.windIntensity = 0;
      this.windCountdown = 0;
    }

    this.computeHierarchyMetrics();

    let balancedCount = 0;
    let maxAngleRatio = 0;
    let worstBeamId = '';

    for (const b of this.beams) {
      // Moment of inertia I = I_rod + sum(m * r^2)
      let inertia = 26;
      for (const w of this.weights) {
        if (w.beamId === b.config.id) {
          inertia += w.mass * w.slot * w.slot * 2.2;
        }
      }
      for (const child of this.beams) {
        if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
          inertia += child.subtreeMassKg * child.config.parentSlot * child.config.parentSlot * 2.2;
        }
      }

      // Wind torque: pushes more strongly if beam is unbalanced; small realistic sway when balanced
      const imbalanceFactor = Math.abs(b.netTorqueNm) < EQUILIBRIUM_TORQUE_EPS ? 0.25 : 1.0;
      const windTorque =
        this.windIntensity *
        this.level.wind.strength *
        this.windDirection *
        imbalanceFactor;
      b.windTorqueNm = windTorque;

      // Exact rotational physics: tau = r * F * sin(theta) where sin(theta) = cos(phi)
      const gravityTorque = b.netTorqueNm * Math.cos(b.angle);

      // Gentle pendulum restoring torque (pivot slightly above beam CoM)
      const restoringStiffness = 135 + b.subtreeMassKg * 14;
      const restoringTorque = -restoringStiffness * Math.sin(b.angle);

      // Smooth viscous damping
      const damping = -2.85 * inertia * b.angularVelocity;

      const alpha = (gravityTorque + windTorque + restoringTorque + damping) / inertia;
      b.angularVelocity += alpha * clampedDt;
      b.angle += b.angularVelocity * clampedDt;

      // Soft physical stop at ±(CRITICAL_ANGLE_RAD + 0.08)
      const hardLimit = CRITICAL_ANGLE_RAD + 0.08;
      if (b.angle > hardLimit) {
        b.angle = hardLimit;
        if (b.angularVelocity > 0) b.angularVelocity *= -0.25;
      } else if (b.angle < -hardLimit) {
        b.angle = -hardLimit;
        if (b.angularVelocity < 0) b.angularVelocity *= -0.25;
      }

      const angleRatio = Math.abs(b.angle) / CRITICAL_ANGLE_RAD;
      if (angleRatio > maxAngleRatio) {
        maxAngleRatio = angleRatio;
        worstBeamId = b.config.id;
      }

      const isBalancedNow =
        Math.abs(b.netTorqueNm) <= EQUILIBRIUM_TORQUE_EPS &&
        Math.abs(b.angle) <= EQUILIBRIUM_ANGLE_EPS &&
        Math.abs(b.angularVelocity) <= EQUILIBRIUM_VEL_EPS;

      if (isBalancedNow) {
        b.settledTime += clampedDt;
        b.balanced = true;
        balancedCount++;
        if (!b.wasBalanced) {
          b.wasBalanced = true;
          this.events.onBeamSettled?.(b.config.id, balancedCount, this.beams.length);
        }
      } else {
        b.settledTime = 0;
        b.balanced = false;
        if (Math.abs(b.netTorqueNm) > EQUILIBRIUM_TORQUE_EPS || Math.abs(b.angle) > 0.12) {
          b.wasBalanced = false;
        }
      }
    }

    // Secondary pendulum sway on hanging weights
    for (const w of this.weights) {
      const parentBeam = this.getBeam(w.beamId);
      const beamDrive = parentBeam ? -parentBeam.angularVelocity * 0.45 : 0;
      const windDrive = this.windIntensity * this.windDirection * 0.55;
      const swayAccel = -14 * w.swingAngle - 3.6 * w.swingVel + beamDrive + windDrive;
      w.swingVel += swayAccel * clampedDt;
      w.swingAngle = Phaser.Math.Clamp(w.swingAngle + w.swingVel * clampedDt, -0.42, 0.42);
    }

    // Topple detection (only in active wind workshop levels if critically tilted past limit)
    if (this.level.mode === 'workshop' && this.level.wind.enabled && !this.cleared && !this.toppled) {
      if (maxAngleRatio >= 0.96) {
        this.toppleStress = Math.min(1, this.toppleStress + clampedDt * 0.72);
        if (this.toppleStress >= 1) {
          this.toppled = true;
          this.events.onToppled?.(worstBeamId);
        }
      } else {
        this.toppleStress = Math.max(0, this.toppleStress - clampedDt * 0.55);
      }
    } else {
      this.toppleStress = 0;
    }

    // Level equilibrium clear check
    if (!this.cleared && !this.toppled) {
      const allBalanced =
        this.beams.length > 0 &&
        this.beams.every((b) => b.balanced) &&
        this.weights.length > 0;
      if (allBalanced) {
        this.allBalancedHold += clampedDt;
        if (this.level.mode === 'workshop' && this.allBalancedHold >= HOLD_TO_CLEAR_SEC) {
          this.cleared = true;
          this.events.onAllBalanced?.();
        }
      } else {
        this.allBalancedHold = Math.max(0, this.allBalancedHold - clampedDt * 2);
      }
    }
  }

  public updateWorldTransforms(
    originX: number,
    ceilingY: number,
    scale: number
  ): void {
    const baseUnitPx = 56 * scale;
    const beamMap = new Map<string, BeamRuntimeState>();
    for (const b of this.beams) {
      beamMap.set(b.config.id, b);
    }

    for (const b of this.beams) {
      const isChild = b.config.parentBeamId !== null;
      b.unitPx = isChild ? baseUnitPx * 0.82 : baseUnitPx;

      if (!b.config.parentBeamId) {
        b.anchorX = originX;
        b.anchorY = ceilingY;
        b.pivotX = originX;
        b.pivotY = ceilingY + b.config.cableLength * scale;
      } else {
        const parent = beamMap.get(b.config.parentBeamId);
        if (parent && b.config.parentSlot !== null) {
          const dist = b.config.parentSlot * parent.unitPx;
          b.anchorX = parent.pivotX + Math.cos(parent.angle) * dist;
          b.anchorY = parent.pivotY + Math.sin(parent.angle) * dist;
          b.pivotX = b.anchorX;
          b.pivotY = b.anchorY + b.config.cableLength * scale;
        }
      }
    }
  }

  public getSlotWorldPosition(beamId: string, slot: number): { x: number; y: number } | null {
    const b = this.getBeam(beamId);
    if (!b) return null;
    const dist = slot * b.unitPx;
    return {
      x: b.pivotX + Math.cos(b.angle) * dist,
      y: b.pivotY + Math.sin(b.angle) * dist,
    };
  }

  public getAllAvailableSlots(excludeWeightId?: string): SlotWorldPosition[] {
    const result: SlotWorldPosition[] = [];
    for (const b of this.beams) {
      for (let s = b.config.leftUnits; s <= b.config.rightUnits; s++) {
        if (s === 0) continue;
        if (this.isSlotOccupied(b.config.id, s, excludeWeightId)) continue;
        const pos = this.getSlotWorldPosition(b.config.id, s);
        if (pos) {
          result.push({ beamId: b.config.id, slot: s, x: pos.x, y: pos.y });
        }
      }
    }
    return result;
  }

  public getBalancedCount(): number {
    return this.beams.filter((b) => b.balanced).length;
  }
}
