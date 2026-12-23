import { BOT_CATALOG, TURBO_TIERS } from './levels';
import { DeployedBot, RoundConfig, RoundPhase, Side } from './types';

export interface SimEvents {
  snapped: boolean;
  snapPenaltySide: Side | null;
  creaking: boolean;
  won: boolean;
  failed: boolean;
  tieShockwave: boolean;
  turboExpired: boolean;
  turboReadyChime: boolean;
}

export class TugPhysicsSim {
  public round!: RoundConfig;
  public phase: RoundPhase = 'setup';
  public bots: DeployedBot[] = [];
  public knotMeters = 0;
  public velocity = 0;
  public acceleration = 0;
  public ropeIntegrity = 100; // 0..100
  public holdTimer = 0;
  public elapsedPullTime = 0;

  // Turbo Actuator state
  public turboLevel = 0;
  public turboCharge = 0; // 0..1
  public turboActive = false;
  public turboActiveTimer = 0;
  public turboSide: Side = 'right';
  private turboWasReady = false;

  private nextUid = 1;

  public loadRound(config: RoundConfig, turboLevel: number): void {
    this.round = config;
    this.phase = 'setup';
    this.bots = [];
    this.knotMeters = config.initialKnotMeters;
    this.velocity = config.initialVelocity;
    this.acceleration = 0;
    this.ropeIntegrity = 100;
    this.holdTimer = 0;
    this.elapsedPullTime = 0;
    this.turboLevel = turboLevel;
    this.turboCharge = turboLevel > 0 ? 1.0 : 0; // starts charged at round start when unlocked!
    this.turboActive = false;
    this.turboActiveTimer = 0;
    this.turboSide = config.goalType === 'pull_left' ? 'left' : 'right';
    this.turboWasReady = turboLevel > 0;

    config.lockedLeft.forEach((typeId, idx) => {
      this.bots.push({
        uid: this.nextUid++,
        typeId,
        side: 'left',
        force: BOT_CATALOG[typeId].force,
        locked: true,
        slotIndex: idx,
      });
    });

    config.lockedRight.forEach((typeId, idx) => {
      this.bots.push({
        uid: this.nextUid++,
        typeId,
        side: 'right',
        force: BOT_CATALOG[typeId].force,
        locked: true,
        slotIndex: idx,
      });
    });
  }

  public getSideBots(side: Side): DeployedBot[] {
    return this.bots.filter((b) => b.side === side);
  }

  public deployBot(side: Side, typeId: keyof typeof BOT_CATALOG): DeployedBot | null {
    if (this.phase === 'won' || this.phase === 'failed' || this.phase === 'snapped' || this.phase === 'tie') {
      return null;
    }
    const existing = this.getSideBots(side);
    if (existing.length >= 5) return null; // max 5 bots per side for clean visual spacing

    const bot: DeployedBot = {
      uid: this.nextUid++,
      typeId,
      side,
      force: BOT_CATALOG[typeId].force,
      locked: false,
      slotIndex: existing.length,
    };
    this.bots.push(bot);
    return bot;
  }

  public removeBot(uid: number): boolean {
    if (this.phase === 'won' || this.phase === 'failed' || this.phase === 'snapped' || this.phase === 'tie') {
      return false;
    }
    const idx = this.bots.findIndex((b) => b.uid === uid);
    if (idx < 0 || this.bots[idx].locked) return false;
    const side = this.bots[idx].side;
    this.bots.splice(idx, 1);
    // Re-index slots on that side
    let slot = 0;
    for (const b of this.bots) {
      if (b.side === side) b.slotIndex = slot++;
    }
    return true;
  }

  public clearUnlockedBots(): number {
    if (this.phase !== 'setup' && this.phase !== 'pulling') return 0;
    const before = this.bots.length;
    this.bots = this.bots.filter((b) => b.locked);
    for (const side of ['left', 'right'] as Side[]) {
      let slot = 0;
      for (const b of this.bots) {
        if (b.side === side) b.slotIndex = slot++;
      }
    }
    return before - this.bots.length;
  }

  public getTurboBonus(side: Side): number {
    if (!this.turboActive || this.turboLevel <= 0) return 0;
    if (this.turboSide !== side) return 0;
    return TURBO_TIERS[this.turboLevel]?.bonusNewtons ?? 0;
  }

  public getForces(): { leftForce: number; rightForce: number; netForce: number } {
    let leftForce = 0;
    let rightForce = 0;
    for (const b of this.bots) {
      if (b.side === 'left') leftForce += b.force;
      else rightForce += b.force;
    }
    leftForce += this.getTurboBonus('left');
    rightForce += this.getTurboBonus('right');
    return {
      leftForce,
      rightForce,
      netForce: rightForce - leftForce,
    };
  }

  public getTotalMass(): number {
    let mass = this.round.baseMass;
    for (const b of this.bots) {
      mass += BOT_CATALOG[b.typeId].mass;
    }
    return Math.max(8, mass);
  }

  public startPull(): boolean {
    if (this.phase !== 'setup') return false;
    this.phase = 'pulling';
    this.elapsedPullTime = 0;
    this.holdTimer = 0;
    return true;
  }

  public activateTurbo(preferredSide?: Side): boolean {
    if (this.turboLevel <= 0 || this.turboActive || this.turboCharge < 1.0) return false;
    if (this.phase !== 'pulling' && this.phase !== 'setup') return false;
    const tier = TURBO_TIERS[this.turboLevel];
    if (!tier || tier.bonusNewtons <= 0) return false;

    this.turboSide =
      preferredSide ??
      (this.round.goalType === 'pull_left' ? 'left' : 'right');
    this.turboActive = true;
    this.turboActiveTimer = tier.durationSeconds;
    this.turboCharge = 0;
    this.turboWasReady = false;
    return true;
  }

  public step(dt: number): SimEvents {
    const events: SimEvents = {
      snapped: false,
      snapPenaltySide: null,
      creaking: false,
      won: false,
      failed: false,
      tieShockwave: false,
      turboExpired: false,
      turboReadyChime: false,
    };

    const clampedDt = Math.min(Math.max(dt, 0), 0.05);

    if (this.phase !== 'pulling') {
      const { netForce } = this.getForces();
      this.acceleration = netForce / this.getTotalMass();
      return events;
    }

    this.elapsedPullTime += clampedDt;

    // Turbo actuator recharge / active countdown
    if (this.turboLevel > 0) {
      const tier = TURBO_TIERS[this.turboLevel];
      if (this.turboActive) {
        this.turboActiveTimer -= clampedDt;
        if (this.turboActiveTimer <= 0) {
          this.turboActive = false;
          this.turboActiveTimer = 0;
          events.turboExpired = true;
        }
      } else if (this.turboCharge < 1.0) {
        this.turboCharge = Math.min(1.0, this.turboCharge + clampedDt / tier.chargeSeconds);
        if (this.turboCharge >= 1.0 && !this.turboWasReady) {
          this.turboWasReady = true;
          events.turboReadyChime = true;
        }
      }
    }

    // Exact Newton's Second Law: F_net = F_right - F_left, a = F_net / m
    const { leftForce, rightForce, netForce } = this.getForces();
    const totalMass = this.getTotalMass();
    this.acceleration = netForce / totalMass;

    // Exact Newton's First Law: when F_net === 0, velocity remains strictly constant!
    this.velocity += this.acceleration * clampedDt;
    this.knotMeters += this.velocity * clampedDt;

    // Weakened center rope fraying & snapping check when |F_net| > maxSafeNetForce
    const absNet = Math.abs(netForce);
    if (absNet > this.round.maxSafeNetForce) {
      const excess = absNet - this.round.maxSafeNetForce;
      // Drain integrity faster the more excess tension is applied
      const drainRate = 38 + excess * 2.4;
      this.ropeIntegrity = Math.max(0, this.ropeIntegrity - drainRate * clampedDt);
      events.creaking = true;

      if (this.ropeIntegrity <= 0) {
        this.phase = 'snapped';
        events.snapped = true;
        events.snapPenaltySide = rightForce >= leftForce ? 'right' : 'left';
        return events;
      }
    } else if (this.ropeIntegrity < 100) {
      // Slight recovery if tension brought back into safe zone
      this.ropeIntegrity = Math.min(100, this.ropeIntegrity + 12 * clampedDt);
    }

    const target = this.round.targetDistanceMeters;

    // Evaluate round goals
    if (this.round.goalType === 'balance') {
      const inCenterZone = Math.abs(this.knotMeters) <= 0.75;
      const isBalanced = netForce === 0 && Math.abs(this.velocity) < 0.08;
      if (inCenterZone && isBalanced) {
        this.holdTimer += clampedDt;
        if (this.holdTimer >= this.round.holdSeconds) {
          this.phase = 'won';
          events.won = true;
          events.tieShockwave = true; // Exact equilibrium tie shockwave!
          return events;
        }
      } else {
        this.holdTimer = Math.max(0, this.holdTimer - clampedDt * 0.8);
      }

      if (Math.abs(this.knotMeters) >= target) {
        this.phase = 'failed';
        events.failed = true;
        return events;
      }
    } else if (this.round.goalType === 'pull_right') {
      if (this.knotMeters >= target) {
        this.phase = 'won';
        events.won = true;
        return events;
      }
      if (this.knotMeters <= -target) {
        this.phase = 'failed';
        events.failed = true;
        return events;
      }
    } else if (this.round.goalType === 'pull_left') {
      if (this.knotMeters <= -target) {
        this.phase = 'won';
        events.won = true;
        return events;
      }
      if (this.knotMeters >= target) {
        this.phase = 'failed';
        events.failed = true;
        return events;
      }
    }

    // Time limit check: if time expires with knot near dead center, trigger Tie Shockwave!
    if (this.elapsedPullTime >= this.round.timeLimitSeconds) {
      if (Math.abs(this.knotMeters) <= 0.6) {
        this.phase = 'tie';
        events.tieShockwave = true;
        if (this.round.goalType === 'balance') {
          this.phase = 'won';
          events.won = true;
        }
      } else {
        this.phase = 'failed';
        events.failed = true;
      }
    }

    return events;
  }
}
