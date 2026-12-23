import {
  CHUTE_PRESETS,
  ChuteState,
  DebrisItem,
  DropConfig,
  DropOutcome,
  DropResult,
  HULL_UPGRADES,
  MASS_PRESETS,
  THRUSTER_UPGRADES,
  WORLDS,
} from './types';

export const START_ALTITUDE = 360; // meters
export const AUTO_CHUTE_ALTITUDE = 210; // meters
export const CORRIDOR_HALF_WIDTH = 135; // meters
const POD_BASE_AREA = 0.6; // m^2
const DRAG_COEFF = 1.4;

export interface ControlInput {
  left: boolean;
  right: boolean;
  thrust: boolean;
  deployChute: boolean;
}

export interface SimEvent {
  type: 'chute_deploy' | 'chute_vacuum' | 'debris_hit' | 'debris_graze' | 'impact_soft' | 'impact_hard' | 'finished';
  impactSpeed?: number;
}

export function computeTerminalVelocity(config: DropConfig, chuteOpen: boolean, chuteDamaged = false): number {
  const world = WORLDS[config.worldId];
  if (world.airDensity <= 0) return Infinity;
  const mass = MASS_PRESETS[config.massPreset].kg;
  const chuteArea = chuteOpen ? CHUTE_PRESETS[config.chutePreset].area * (chuteDamaged ? 0.55 : 1) : 0;
  const area = POD_BASE_AREA + chuteArea;
  return Math.sqrt((2 * mass * world.gravity) / (world.airDensity * DRAG_COEFF * area));
}

export function getHullLimit(hullLevel: number): number {
  const idx = Math.min(HULL_UPGRADES.length - 1, Math.max(0, hullLevel - 1));
  return HULL_UPGRADES[idx].maxImpactSpeed;
}

export function getThrusterStats(thrusterLevel: number): { thrustN: number; fuelSeconds: number } {
  const idx = Math.min(THRUSTER_UPGRADES.length - 1, Math.max(0, thrusterLevel - 1));
  return THRUSTER_UPGRADES[idx];
}

export class DropSim {
  public config: DropConfig;
  public altitude = START_ALTITUDE;
  public x = 0; // meters, 0 is center of landing pad
  public vx = 0; // m/s
  public vy = 0; // m/s downward positive
  public angle = 0; // radians
  public angularVel = 0;
  public fuel = 1; // 0..1
  public chuteState: ChuteState = 'stowed';
  public chuteDeployProgress = 0; // 0..1
  public elapsedTime = 0;
  public outcome: DropOutcome = 'flying';
  public impactSpeed = 0;
  public bounces = 0;
  public settleTimer = 0;
  public debris: DebrisItem[] = [];
  public thrusting = false;
  public lateralDir = 0; // -1, 0, 1
  public result: DropResult | null = null;
  private rngSeed: number;

  constructor(config: DropConfig, seed = 1337) {
    this.config = { ...config };
    this.rngSeed = seed;
    this.reset(config, seed);
  }

  private nextRand(): number {
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 4294967296;
  }

  public reset(config: DropConfig, seed?: number): void {
    this.config = { ...config };
    if (seed !== undefined) this.rngSeed = seed >>> 0;
    this.altitude = START_ALTITUDE;
    this.x = (this.nextRand() - 0.5) * 44; // slight orbital entry offset
    this.vx = 0;
    this.vy = 2.0; // initial ejection velocity
    this.angle = 0;
    this.angularVel = 0;
    this.fuel = 1.0;
    this.chuteState = 'stowed';
    this.chuteDeployProgress = 0;
    this.elapsedTime = 0;
    this.outcome = 'flying';
    this.impactSpeed = 0;
    this.bounces = 0;
    this.settleTimer = 0;
    this.thrusting = false;
    this.lateralDir = 0;
    this.result = null;
    this.spawnDebris();
  }

  private spawnDebris(): void {
    const world = WORLDS[this.config.worldId];
    this.debris = [];
    const bands = world.debrisCount;
    for (let i = 0; i < bands; i++) {
      const fromLeft = i % 2 === 0;
      const alt = 75 + ((START_ALTITUDE - 130) * (i + 0.5)) / bands + (this.nextRand() - 0.5) * 24;
      const speedX = (14 + this.nextRand() * 14) * (fromLeft ? 1 : -1);
      const startX = fromLeft
        ? -CORRIDOR_HALF_WIDTH - 20 - this.nextRand() * 60
        : CORRIDOR_HALF_WIDTH + 20 + this.nextRand() * 60;
      this.debris.push({
        id: i + 1,
        x: startX,
        altitude: alt,
        vx: speedX,
        vy: 1.5 + this.nextRand() * 3.0,
        radius: 9.5,
        angle: this.nextRand() * Math.PI * 2,
        spin: (this.nextRand() - 0.5) * 3.6,
        hit: false,
      });
    }
  }

  public getCurrentTerminalVelocity(): number {
    const open = this.chuteState === 'open' || this.chuteState === 'deploying' || this.chuteState === 'damaged';
    return computeTerminalVelocity(this.config, open, this.chuteState === 'damaged');
  }

  public step(dt: number, input: ControlInput, currentStreak: number): SimEvent[] {
    const events: SimEvent[] = [];
    if (this.outcome === 'success' || this.outcome === 'off_target' || this.outcome === 'crashed') {
      return events;
    }

    const world = WORLDS[this.config.worldId];
    const mass = MASS_PRESETS[this.config.massPreset].kg;
    const chuteInfo = CHUTE_PRESETS[this.config.chutePreset];
    const thruster = getThrusterStats(this.config.thrusterLevel);
    const hullLimit = getHullLimit(this.config.hullLevel);

    this.elapsedTime += dt;

    // Parachute deployment check (manual or automatic at AUTO_CHUTE_ALTITUDE)
    if (
      this.outcome === 'flying' &&
      this.chuteState === 'stowed' &&
      chuteInfo.area > 0 &&
      ((input.deployChute && this.altitude < START_ALTITUDE - 15) || this.altitude <= AUTO_CHUTE_ALTITUDE)
    ) {
      if (world.airDensity <= 0) {
        this.chuteState = 'limp_vacuum';
        this.chuteDeployProgress = 0.01;
        events.push({ type: 'chute_vacuum' });
      } else {
        this.chuteState = 'deploying';
        this.chuteDeployProgress = 0.01;
        events.push({ type: 'chute_deploy' });
      }
    }

    if (this.chuteState === 'deploying' || this.chuteState === 'limp_vacuum') {
      this.chuteDeployProgress = Math.min(1, this.chuteDeployProgress + dt * 2.4);
      if (this.chuteState === 'deploying' && this.chuteDeployProgress >= 1) {
        this.chuteState = 'open';
      }
    }

    // Forces
    let ay = world.gravity;
    let ax = 0;

    // Air drag (quadratic)
    if (world.airDensity > 0) {
      let activeChuteArea = 0;
      if (this.chuteState === 'deploying') {
        activeChuteArea = chuteInfo.area * this.chuteDeployProgress;
      } else if (this.chuteState === 'open') {
        activeChuteArea = chuteInfo.area;
      } else if (this.chuteState === 'damaged') {
        activeChuteArea = chuteInfo.area * 0.55;
      }
      const effArea = POD_BASE_AREA + activeChuteArea;
      const dragAccelY = (0.5 * world.airDensity * DRAG_COEFF * effArea * this.vy * Math.abs(this.vy)) / mass;
      ay -= dragAccelY;

      // Subtle lateral air damping + light breeze
      ax -= this.vx * (0.25 + 0.15 * world.airDensity);
      if (this.outcome === 'flying') {
        ax += Math.sin(this.elapsedTime * 0.7) * world.windStrength;
      }
    } else {
      // Tiny RCS damping in vacuum so steering feels crisp
      ax -= this.vx * 0.18;
    }

    // Retro-thruster (upward)
    this.thrusting = false;
    if (this.outcome === 'flying' && input.thrust && this.fuel > 0) {
      this.thrusting = true;
      const fuelUse = dt / thruster.fuelSeconds;
      this.fuel = Math.max(0, this.fuel - fuelUse);
      ay -= thruster.thrustN / mass;
    }

    // Lateral micro-thrusters
    this.lateralDir = 0;
    if (this.outcome === 'flying') {
      if (input.left && !input.right) this.lateralDir = -1;
      else if (input.right && !input.left) this.lateralDir = 1;
      const latAccel = (7200 / mass) * 0.45; // snappy lateral dodge regardless of world
      ax += this.lateralDir * latAccel;
    }

    // Integrate pod velocity & position
    this.vx += ax * dt;
    this.vy += ay * dt;
    this.vx = Math.max(-45, Math.min(45, this.vx));
    this.vy = Math.max(-28, Math.min(110, this.vy));

    this.x += this.vx * dt;
    this.altitude -= this.vy * dt;

    // Keep inside cross-section walls
    if (this.x < -CORRIDOR_HALF_WIDTH) {
      this.x = -CORRIDOR_HALF_WIDTH;
      this.vx = Math.abs(this.vx) * 0.4;
    } else if (this.x > CORRIDOR_HALF_WIDTH) {
      this.x = CORRIDOR_HALF_WIDTH;
      this.vx = -Math.abs(this.vx) * 0.4;
    }

    // Pod tilt / rotation
    if (this.outcome === 'flying') {
      const targetAngle = Math.max(-0.35, Math.min(0.35, this.vx * 0.016));
      this.angle += (targetAngle - this.angle) * Math.min(1, dt * 6);
    } else if (this.outcome === 'bouncing') {
      this.angle += this.angularVel * dt;
    }

    // Update falling space debris & check collisions
    for (const d of this.debris) {
      d.x += d.vx * dt;
      d.altitude -= d.vy * dt;
      d.angle += d.spin * dt;

      // Wrap horizontally so corridor stays lively
      if (d.vx > 0 && d.x > CORRIDOR_HALF_WIDTH + 60) {
        d.x = -CORRIDOR_HALF_WIDTH - 40;
      } else if (d.vx < 0 && d.x < -CORRIDOR_HALF_WIDTH - 60) {
        d.x = CORRIDOR_HALF_WIDTH + 40;
      }

      if (!d.hit && this.outcome === 'flying') {
        const dx = d.x - this.x;
        const dy = d.altitude - this.altitude;
        const dist = Math.hypot(dx, dy);
        if (dist < d.radius + 9.0) {
          d.hit = true;
          this.vx += Math.sign(d.vx || 1) * 14;
          this.vy += 4.2;
          this.angularVel += (d.vx > 0 ? 1 : -1) * 2.5;
          if (this.chuteState === 'open') {
            this.chuteState = 'damaged';
          }
          events.push({ type: 'debris_hit' });
        } else if (dist < d.radius + 20 && Math.abs(dy) < 12) {
          // Near-miss whoosh handled visually/audibly once
          if (d.id > 0) {
            d.id = -d.id;
            events.push({ type: 'debris_graze' });
          }
        }
      }
    }

    // Ground impact check
    if (this.altitude <= 0) {
      this.altitude = 0;
      const hitSpeed = Math.abs(this.vy);

      if (this.outcome === 'flying') {
        this.impactSpeed = hitSpeed;
        const onPad = Math.abs(this.x) <= world.padHalfWidth;

        if (hitSpeed <= hullLimit && onPad) {
          // Pinpoint safe touchdown!
          this.vy = 0;
          this.vx *= 0.2;
          this.angle = 0;
          this.outcome = 'success';
          this.result = this.buildResult('success', currentStreak);
          events.push({ type: 'impact_soft', impactSpeed: hitSpeed });
          events.push({ type: 'finished' });
        } else if (hitSpeed <= hullLimit && !onPad) {
          // Safe speed but missed target zone
          this.vy = 0;
          this.vx *= 0.25;
          this.outcome = 'off_target';
          this.result = this.buildResult('off_target', currentStreak);
          events.push({ type: 'impact_soft', impactSpeed: hitSpeed });
          events.push({ type: 'finished' });
        } else {
          // Exceeded hull impact limit -> bounce physics!
          this.outcome = 'bouncing';
          this.bounces = 1;
          this.vy = -Math.min(26, hitSpeed * 0.48);
          this.vx += (this.x >= 0 ? 1 : -1) * (8 + hitSpeed * 0.35);
          this.angularVel = (this.vx >= 0 ? 1 : -1) * (4.5 + hitSpeed * 0.12);
          this.chuteState = 'stowed';
          events.push({ type: 'impact_hard', impactSpeed: hitSpeed });
        }
      } else if (this.outcome === 'bouncing') {
        if (this.vy > 4.5 && this.bounces < 3) {
          this.bounces++;
          this.vy = -this.vy * 0.42;
          this.vx *= 0.72;
          this.angularVel *= 0.7;
          events.push({ type: 'impact_hard', impactSpeed: hitSpeed });
        } else {
          this.vy = 0;
          this.vx *= 0.85;
          this.angularVel *= 0.85;
          this.settleTimer += dt;
          if (this.settleTimer >= 0.45) {
            this.outcome = 'crashed';
            this.result = this.buildResult('crashed', currentStreak);
            events.push({ type: 'finished' });
          }
        }
      }
    }

    return events;
  }

  private buildResult(outcome: 'success' | 'off_target' | 'crashed', currentStreak: number): DropResult {
    const world = WORLDS[this.config.worldId];
    const hullLimit = getHullLimit(this.config.hullLevel);
    const dist = Math.abs(this.x);
    const fuelPct = Math.round(this.fuel * 100);

    if (outcome === 'success') {
      const baseScore = 500;
      const accuracyRatio = Math.max(0, 1 - dist / world.padHalfWidth);
      const accuracyBonus = Math.round(accuracyRatio * 300);
      // Faster descent earns higher speed bonus (target <= 28s)
      const speedRatio = Math.max(0, Math.min(1, (32 - this.elapsedTime) / 18));
      const speedBonus = Math.round(speedRatio * 300);
      const fuelBonus = Math.round(this.fuel * 150);
      const multiplier = Number((1 + Math.min(2.0, currentStreak * 0.25)).toFixed(2));
      const totalScore = Math.round((baseScore + accuracyBonus + speedBonus + fuelBonus) * multiplier);
      const creditsEarned = Math.max(40, Math.round(totalScore * 0.22));

      let tip = 'Clean telemetry! Try reducing canopy area or firing a late retro-burn for a faster Speed Bonus.';
      if (this.config.worldId === 'moon') {
        tip = 'Vacuum mastery! Without air resistance, only your retro-thrusters counter lunar gravity (1.62 m/s²).';
      } else if (this.config.worldId === 'mars') {
        tip = 'Great Martian entry! Thin air slows you partway, and precision thrust seals the touchdown.';
      }

      return {
        outcome,
        impactSpeed: this.impactSpeed,
        hullLimit,
        distanceFromCenter: dist,
        elapsedTime: this.elapsedTime,
        fuelRemainingPct: fuelPct,
        baseScore,
        accuracyBonus,
        speedBonus,
        fuelBonus,
        multiplier,
        totalScore,
        creditsEarned,
        tip,
      };
    }

    if (outcome === 'off_target') {
      const totalScore = 150;
      const creditsEarned = 35;
      return {
        outcome,
        impactSpeed: this.impactSpeed,
        hullLimit,
        distanceFromCenter: dist,
        elapsedTime: this.elapsedTime,
        fuelRemainingPct: fuelPct,
        baseScore: 150,
        accuracyBonus: 0,
        speedBonus: 0,
        fuelBonus: 0,
        multiplier: 1,
        totalScore,
        creditsEarned,
        tip: 'Safe touchdown speed, but you missed the illuminated landing pad! Use lateral micro-thrusters (A/D or ◀/▶) to center your pod.',
      };
    }

    // Crashed / bounced
    let tip = `Impact velocity (${this.impactSpeed.toFixed(1)} m/s) exceeded your hull limit (${hullLimit.toFixed(1)} m/s), causing a hard bounce.`;
    if (world.airDensity === 0) {
      tip = `Lunar vacuum has zero air drag — parachutes cannot slow you down! Hold RETRO THRUST before touchdown to drop below ${hullLimit.toFixed(1)} m/s.`;
    } else if (this.config.chutePreset === 'none' || this.config.chutePreset === 'small') {
      tip = `Increase parachute canopy surface area to lower terminal velocity, or fire retro-thrusters right before impact!`;
    } else {
      tip = `Impact (${this.impactSpeed.toFixed(1)} m/s) exceeded hull limit (${hullLimit.toFixed(1)} m/s). Lighten pod mass, use a larger canopy, fire retro-thrusters, or upgrade Reinforced Hull!`;
    }

    return {
      outcome: 'crashed',
      impactSpeed: this.impactSpeed,
      hullLimit,
      distanceFromCenter: dist,
      elapsedTime: this.elapsedTime,
      fuelRemainingPct: fuelPct,
      baseScore: 0,
      accuracyBonus: 0,
      speedBonus: 0,
      fuelBonus: 0,
      multiplier: 1,
      totalScore: 0,
      creditsEarned: 15, // small salvage credit so player never gets stuck
      tip,
    };
  }
}
