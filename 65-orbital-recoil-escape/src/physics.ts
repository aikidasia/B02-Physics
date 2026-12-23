import {
  DebrisWarning,
  ForcePairVisual,
  LevelDefinition,
  MASS_PACKS,
  MassPackId,
  MeteoroidBody,
  PhysicsBody,
  PropKind,
  SolarPanelBody,
} from './types';

export const REACH_SURFACE_DISTANCE = 135; // Max surface-to-surface reach to push off a floating object
export const MAX_SPEED = 520;
export const TOSS_WRENCH_MASS = 12;
export const TOSS_COOLDOWN_SEC = 0.28;

export interface PushImpulseResult {
  success: boolean;
  targetKind: PropKind | 'toss';
  contactX: number;
  contactY: number;
  actionNx: number;
  actionNy: number;
  impulse: number;
  astroDv: number;
  objDv: number;
  spawnedWrench?: PhysicsBody;
}

export interface PhysicsEvents {
  onSolarBounce: (x: number, y: number, nx: number, ny: number, speed: number) => void;
  onPropCollision: (x: number, y: number, intensity: number) => void;
  onDebrisWarningStart: (warnings: DebrisWarning[]) => void;
  onMeteorHitCover: (x: number, y: number) => void;
  onMeteorHitAstronaut: (x: number, y: number, remainingLives: number) => void;
  onAirlockReached: () => void;
}

/** Impulse magnitude (kg * px/s) generated when pushing off each object type */
export function getPushImpulse(kind: PropKind | 'toss'): number {
  switch (kind) {
    case 'satellite':
      return 27000; // Heavy anchor -> huge recoil on astronaut, tiny nudge on 420kg satellite
    case 'crate':
      return 19000; // Medium crate -> balanced action-reaction split
    case 'wrench':
      return 5600; // Tiny floating wrench -> small nudge on astronaut, fast launch on wrench
    case 'toss':
      return 5200; // Tossed tool-belt wrench -> small corrective nudge
  }
}

export class OrbitalPhysicsWorld {
  public level: LevelDefinition;
  public astronaut: PhysicsBody;
  public props: PhysicsBody[] = [];
  public solarPanels: SolarPanelBody[] = [];
  public meteoroids: MeteoroidBody[] = [];
  public warnings: DebrisWarning[] = [];
  public forcePairs: ForcePairVisual[] = [];

  public massPack: MassPackId = 'standard';
  public pushes = 0;
  public lives = 3;
  public maxLives = 3;
  public elapsedSec = 0;
  public pushCooldownSec = 0;
  public invulnerableSec = 0;
  public airlockTriggered = false;

  private debrisTimerSec = 0;
  private debrisWaveIndex = 0;
  private nextEntityId = 1;
  private events: PhysicsEvents;

  constructor(level: LevelDefinition, events: PhysicsEvents, initialMassPack: MassPackId = 'standard') {
    this.level = level;
    this.events = events;
    this.massPack = initialMassPack;

    this.astronaut = {
      id: 'astronaut',
      kind: 'astronaut',
      x: level.spawn.x,
      y: level.spawn.y,
      vx: 0,
      vy: 0,
      massKg: MASS_PACKS[initialMassPack].massKg,
      radius: 28,
      angle: 0,
      angularVelocity: 0,
    };

    for (const p of level.props) {
      this.props.push({
        id: `prop_${this.nextEntityId++}`,
        kind: p.kind,
        x: p.x,
        y: p.y,
        vx: p.vx ?? 0,
        vy: p.vy ?? 0,
        massKg: p.massKg,
        radius: p.radius,
        angle: p.kind === 'satellite' ? (this.nextEntityId % 2 === 0 ? 0.08 : -0.08) : (this.nextEntityId * 0.7) % (Math.PI * 2),
        angularVelocity: p.angularVelocity ?? 0.05,
      });
    }

    for (const sp of level.solarPanels) {
      this.solarPanels.push({
        id: `panel_${this.nextEntityId++}`,
        baseX: sp.x,
        baseY: sp.y,
        x: sp.x,
        y: sp.y,
        halfW: sp.width * 0.5,
        halfH: sp.height * 0.5,
        angle: (sp.angleDeg * Math.PI) / 180,
        angularVelocity: sp.angularVelocity,
        patrolAmpX: sp.patrolAmpX ?? 0,
        patrolAmpY: sp.patrolAmpY ?? 0,
        patrolSpeed: sp.patrolSpeed ?? 0,
        patrolPhase: sp.patrolPhase ?? 0,
        time: 0,
      });
    }

    this.debrisTimerSec = level.debris.enabled ? level.debris.firstWaveDelaySec : 9999;
  }

  public setMassPack(pack: MassPackId): void {
    this.massPack = pack;
    this.astronaut.massKg = MASS_PACKS[pack].massKg;
  }

  /** Find best reachable floating object aligned with aim point, or null to toss a tool-belt wrench */
  public findTargetObject(aimWorldX: number, aimWorldY: number): PhysicsBody | null {
    const ax = this.astronaut.x;
    const ay = this.astronaut.y;
    const aimDx = aimWorldX - ax;
    const aimDy = aimWorldY - ay;
    const aimLen = Math.hypot(aimDx, aimDy);
    const aimNx = aimLen > 1 ? aimDx / aimLen : 1;
    const aimNy = aimLen > 1 ? aimDy / aimLen : 0;

    let best: PhysicsBody | null = null;
    let bestScore = -Infinity;

    for (const obj of this.props) {
      if (obj.isTossedWrench) continue;
      const dx = obj.x - ax;
      const dy = obj.y - ay;
      const dist = Math.hypot(dx, dy);
      const surfaceDist = dist - this.astronaut.radius - obj.radius;
      if (surfaceDist > REACH_SURFACE_DISTANCE) continue;

      const nx = dist > 0.001 ? dx / dist : 1;
      const ny = dist > 0.001 ? dy / dist : 0;
      const align = nx * aimNx + ny * aimNy;

      // Also allow direct click/hover on the object even if slightly off-axis
      const pointerDist = Math.hypot(aimWorldX - obj.x, aimWorldY - obj.y);
      const directHover = pointerDist <= obj.radius + 36;

      if (align < 0.42 && !directHover) continue;

      const score = align * 120 - surfaceDist * 0.45 + (directHover ? 90 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = obj;
      }
    }

    return best;
  }

  /** Execute a Newton's 3rd Law push off a reachable object OR toss a tool-belt wrench */
  public performPush(aimWorldX: number, aimWorldY: number): PushImpulseResult {
    if (this.pushCooldownSec > 0 || this.airlockTriggered) {
      return {
        success: false,
        targetKind: 'toss',
        contactX: this.astronaut.x,
        contactY: this.astronaut.y,
        actionNx: 1,
        actionNy: 0,
        impulse: 0,
        astroDv: 0,
        objDv: 0,
      };
    }

    const target = this.findTargetObject(aimWorldX, aimWorldY);
    this.pushCooldownSec = TOSS_COOLDOWN_SEC;
    this.pushes++;

    if (target && target.kind !== 'astronaut') {
      const targetKind = target.kind;
      const dx = target.x - this.astronaut.x;
      const dy = target.y - this.astronaut.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const nx = dx / dist; // Action direction: astronaut pushes object along +n
      const ny = dy / dist;

      const J = getPushImpulse(targetKind);
      const astroDv = J / this.astronaut.massKg;
      const objDv = J / target.massKg;

      // Newton's 3rd Law: Equal and opposite impulse!
      this.astronaut.vx -= nx * astroDv;
      this.astronaut.vy -= ny * astroDv;
      target.vx += nx * objDv;
      target.vy += ny * objDv;
      target.angularVelocity += (Math.random() - 0.5) * (targetKind === 'wrench' ? 4.5 : 1.2);

      this.clampVelocity(this.astronaut);
      this.clampVelocity(target);

      const contactX = this.astronaut.x + nx * (this.astronaut.radius + Math.max(8, (dist - this.astronaut.radius - target.radius) * 0.5));
      const contactY = this.astronaut.y + ny * (this.astronaut.radius + Math.max(8, (dist - this.astronaut.radius - target.radius) * 0.5));

      const label = targetKind === 'satellite' ? 'SATELLITE 420kg' : targetKind === 'crate' ? 'CRATE 120kg' : 'WRENCH 12kg';
      this.forcePairs.push({
        x: contactX,
        y: contactY,
        nx,
        ny,
        impulse: J,
        astroDv,
        objDv,
        objLabel: label,
        age: 0,
        duration: 1.15,
      });

      return {
        success: true,
        targetKind,
        contactX,
        contactY,
        actionNx: nx,
        actionNy: ny,
        impulse: J,
        astroDv,
        objDv,
      };
    }

    // No object in reach along aim direction -> toss a tiny spare wrench from the tool belt!
    const dx = aimWorldX - this.astronaut.x;
    const dy = aimWorldY - this.astronaut.y;
    const dist = Math.hypot(dx, dy);
    const nx = dist > 1 ? dx / dist : 1;
    const ny = dist > 1 ? dy / dist : 0;

    const J = getPushImpulse('toss');
    const astroDv = J / this.astronaut.massKg;
    const wrenchDv = J / TOSS_WRENCH_MASS;

    this.astronaut.vx -= nx * astroDv;
    this.astronaut.vy -= ny * astroDv;
    this.clampVelocity(this.astronaut);

    const contactX = this.astronaut.x + nx * (this.astronaut.radius + 14);
    const contactY = this.astronaut.y + ny * (this.astronaut.radius + 14);

    const tossed: PhysicsBody = {
      id: `tossed_${this.nextEntityId++}`,
      kind: 'wrench',
      x: contactX,
      y: contactY,
      vx: this.astronaut.vx + nx * wrenchDv,
      vy: this.astronaut.vy + ny * wrenchDv,
      massKg: TOSS_WRENCH_MASS,
      radius: 18,
      angle: Math.atan2(ny, nx),
      angularVelocity: 9.5,
      isTossedWrench: true,
      lifeSec: 4.0,
    };
    this.props.push(tossed);

    this.forcePairs.push({
      x: contactX,
      y: contactY,
      nx,
      ny,
      impulse: J,
      astroDv,
      objDv: wrenchDv,
      objLabel: 'WRENCH 12kg',
      age: 0,
      duration: 1.0,
    });

    return {
      success: true,
      targetKind: 'toss',
      contactX,
      contactY,
      actionNx: nx,
      actionNy: ny,
      impulse: J,
      astroDv,
      objDv: wrenchDv,
      spawnedWrench: tossed,
    };
  }

  public step(dt: number): void {
    this.elapsedSec += dt;
    if (this.pushCooldownSec > 0) this.pushCooldownSec = Math.max(0, this.pushCooldownSec - dt);
    if (this.invulnerableSec > 0) this.invulnerableSec = Math.max(0, this.invulnerableSec - dt);

    // Update force pair visuals
    for (let i = this.forcePairs.length - 1; i >= 0; i--) {
      this.forcePairs[i].age += dt;
      if (this.forcePairs[i].age >= this.forcePairs[i].duration) {
        this.forcePairs.splice(i, 1);
      }
    }

    // Update drifting solar panels
    for (const sp of this.solarPanels) {
      sp.time += dt;
      sp.angle += sp.angularVelocity * dt;
      sp.x = sp.baseX + Math.sin(sp.time * sp.patrolSpeed + sp.patrolPhase) * sp.patrolAmpX;
      sp.y = sp.baseY + Math.cos(sp.time * sp.patrolSpeed + sp.patrolPhase) * sp.patrolAmpY;
    }

    // Integrate astronaut & props
    const bodies: PhysicsBody[] = [this.astronaut, ...this.props];
    for (const b of bodies) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      // Micro zero-g space-drag so tiny drifts feel controllable without violating momentum
      const damp = Math.pow(0.9985, dt * 60);
      b.vx *= damp;
      b.vy *= damp;
      b.angle += b.angularVelocity * dt;

      if (b.isTossedWrench && b.lifeSec !== undefined) {
        b.lifeSec -= dt;
      }

      // World orbital tether boundary cushion
      const margin = b.radius + 18;
      if (b.x < margin) {
        b.x = margin;
        if (b.vx < 0) b.vx = -b.vx * 0.72;
      } else if (b.x > this.level.worldWidth - margin) {
        b.x = this.level.worldWidth - margin;
        if (b.vx > 0) b.vx = -b.vx * 0.72;
      }
      if (b.y < margin) {
        b.y = margin;
        if (b.vy < 0) b.vy = -b.vy * 0.72;
      } else if (b.y > this.level.worldHeight - margin) {
        b.y = this.level.worldHeight - margin;
        if (b.vy > 0) b.vy = -b.vy * 0.72;
      }
    }

    // Remove expired tossed wrenches
    for (let i = this.props.length - 1; i >= 0; i--) {
      const p = this.props[i];
      if (p.isTossedWrench && (p.lifeSec ?? 0) <= 0) {
        this.props.splice(i, 1);
      }
    }

    // Circle-circle elastic collisions (momentum conserved!)
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i];
        const b = bodies[j];
        if (a.isTossedWrench || b.isTossedWrench) continue;
        this.resolveCircleCollision(a, b);
      }
    }

    // Solar panel OBB ricochet collisions
    for (const sp of this.solarPanels) {
      this.resolveSolarPanelCollision(this.astronaut, sp, true);
      for (const p of this.props) {
        if (!p.isTossedWrench) {
          this.resolveSolarPanelCollision(p, sp, false);
        }
      }
    }

    // Debris showers
    if (this.level.debris.enabled && !this.airlockTriggered) {
      this.updateDebris(dt);
    }

    // Check airlock goal
    if (!this.airlockTriggered) {
      const distToAirlock = Math.hypot(
        this.astronaut.x - this.level.airlock.x,
        this.astronaut.y - this.level.airlock.y
      );
      if (distToAirlock <= this.level.airlock.radius + this.astronaut.radius * 0.55) {
        this.airlockTriggered = true;
        this.events.onAirlockReached();
      }
    }
  }

  private resolveCircleCollision(a: PhysicsBody, b: PhysicsBody): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const minDist = a.radius + b.radius;
    if (dist <= 0.0001 || dist >= minDist) return;

    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;

    const invMa = 1 / a.massKg;
    const invMb = 1 / b.massKg;
    const invSum = invMa + invMb;

    // Positional separation weighted by inverse mass
    a.x -= nx * overlap * (invMa / invSum);
    a.y -= ny * overlap * (invMa / invSum);
    b.x += nx * overlap * (invMb / invSum);
    b.y += ny * overlap * (invMb / invSum);

    const rvx = b.vx - a.vx;
    const rvy = b.vy - a.vy;
    const velAlongNormal = rvx * nx + rvy * ny;
    if (velAlongNormal > 0) return;

    const restitution = 0.72;
    const j = (-(1 + restitution) * velAlongNormal) / invSum;
    a.vx -= j * invMa * nx;
    a.vy -= j * invMa * ny;
    b.vx += j * invMb * nx;
    b.vy += j * invMb * ny;

    const impactSpeed = Math.abs(velAlongNormal);
    if (impactSpeed > 45) {
      this.events.onPropCollision(a.x + nx * a.radius, a.y + ny * a.radius, Math.min(1, impactSpeed / 260));
    }
  }

  private resolveSolarPanelCollision(body: PhysicsBody, panel: SolarPanelBody, isAstronaut: boolean): void {
    const cos = Math.cos(-panel.angle);
    const sin = Math.sin(-panel.angle);
    const relX = body.x - panel.x;
    const relY = body.y - panel.y;

    const localX = relX * cos - relY * sin;
    const localY = relX * sin + relY * cos;

    const clampedX = Math.max(-panel.halfW, Math.min(panel.halfW, localX));
    const clampedY = Math.max(-panel.halfH, Math.min(panel.halfH, localY));

    const diffX = localX - clampedX;
    const diffY = localY - clampedY;
    const distSq = diffX * diffX + diffY * diffY;
    if (distSq >= body.radius * body.radius) return;

    let localNx = 0;
    let localNy = 0;
    let penetration = 0;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      localNx = diffX / dist;
      localNy = diffY / dist;
      penetration = body.radius - dist;
    } else {
      // Center is inside box; push out along shortest axis
      const overlapX = panel.halfW - Math.abs(localX);
      const overlapY = panel.halfH - Math.abs(localY);
      if (overlapX < overlapY) {
        localNx = localX >= 0 ? 1 : -1;
        penetration = overlapX + body.radius;
      } else {
        localNy = localY >= 0 ? 1 : -1;
        penetration = overlapY + body.radius;
      }
    }

    // Transform normal back to world space
    const wCos = Math.cos(panel.angle);
    const wSin = Math.sin(panel.angle);
    const nx = localNx * wCos - localNy * wSin;
    const ny = localNx * wSin + localNy * wCos;

    body.x += nx * (penetration + 1.5);
    body.y += ny * (penetration + 1.5);

    const vn = body.vx * nx + body.vy * ny;
    if (vn < 0) {
      // High-energy bouncy ricochet off solar panel!
      const bounceFactor = isAstronaut ? 1.32 : 1.05;
      const minKick = isAstronaut ? 185 : 80;
      const impulseSpeed = Math.max(minKick, -vn * (1 + bounceFactor));
      // Add slight unpredictable angular deflection from panel rotation
      const tangentX = -ny;
      const tangentY = nx;
      const spinKick = panel.angularVelocity * 110;
      body.vx += nx * impulseSpeed + tangentX * spinKick;
      body.vy += ny * impulseSpeed + tangentY * spinKick;
      this.clampVelocity(body);

      if (isAstronaut) {
        this.events.onSolarBounce(body.x - nx * body.radius, body.y - ny * body.radius, nx, ny, impulseSpeed);
      }
    }
  }

  private updateDebris(dt: number): void {
    const cfg = this.level.debris;
    this.debrisTimerSec -= dt;

    if (this.debrisTimerSec <= 0) {
      this.debrisTimerSec = cfg.intervalSec;
      const edge = cfg.directions[this.debrisWaveIndex % cfg.directions.length];
      this.debrisWaveIndex++;

      const newWarnings: DebrisWarning[] = [];
      for (let i = 0; i < cfg.meteorCount; i++) {
        const frac = (i + 0.5) / cfg.meteorCount;
        let worldX = 0;
        let worldY = 0;
        let dirX = 0;
        let dirY = 1;

        if (edge === 'top') {
          worldX = 280 + frac * (this.level.worldWidth - 520) + (Math.random() - 0.5) * 90;
          worldY = 16;
          dirX = -0.18 + (Math.random() - 0.5) * 0.14;
          dirY = 1;
        } else if (edge === 'right') {
          worldX = this.level.worldWidth - 16;
          worldY = 140 + frac * (this.level.worldHeight - 280) + (Math.random() - 0.5) * 60;
          dirX = -1;
          dirY = (Math.random() - 0.5) * 0.22;
        } else {
          worldX = 16;
          worldY = 140 + frac * (this.level.worldHeight - 280) + (Math.random() - 0.5) * 60;
          dirX = 1;
          dirY = (Math.random() - 0.5) * 0.22;
        }

        const len = Math.hypot(dirX, dirY);
        newWarnings.push({
          id: `warn_${this.nextEntityId++}`,
          edge,
          worldX,
          worldY,
          dirX: dirX / len,
          dirY: dirY / len,
          timeLeft: cfg.warningDurationSec,
          totalTime: cfg.warningDurationSec,
          spawned: false,
        });
      }

      this.warnings.push(...newWarnings);
      this.events.onDebrisWarningStart(newWarnings);
    }

    // Countdown warnings and spawn meteoroids
    for (let i = this.warnings.length - 1; i >= 0; i--) {
      const w = this.warnings[i];
      w.timeLeft -= dt;
      if (w.timeLeft <= 0) {
        this.meteoroids.push({
          id: `meteor_${this.nextEntityId++}`,
          x: w.worldX - w.dirX * 36,
          y: w.worldY - w.dirY * 36,
          vx: w.dirX * cfg.meteorSpeed,
          vy: w.dirY * cfg.meteorSpeed,
          radius: 17,
          angle: Math.random() * Math.PI * 2,
          angularVelocity: (Math.random() - 0.5) * 7,
          active: true,
        });
        this.warnings.splice(i, 1);
      }
    }

    // Move meteoroids & check collisions with cover (satellites/crates) and astronaut
    for (let i = this.meteoroids.length - 1; i >= 0; i--) {
      const m = this.meteoroids[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.angle += m.angularVelocity * dt;

      if (
        m.x < -120 ||
        m.x > this.level.worldWidth + 120 ||
        m.y < -120 ||
        m.y > this.level.worldHeight + 120
      ) {
        this.meteoroids.splice(i, 1);
        continue;
      }

      // Satellites and cargo crates act as physical cover!
      let blocked = false;
      for (const p of this.props) {
        if (p.kind === 'wrench') continue;
        const dist = Math.hypot(m.x - p.x, m.y - p.y);
        if (dist <= m.radius + p.radius) {
          // Small nudge to crate/satellite on impact
          p.vx += (m.vx * 18) / p.massKg;
          p.vy += (m.vy * 18) / p.massKg;
          this.events.onMeteorHitCover(m.x, m.y);
          this.meteoroids.splice(i, 1);
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      // Check hit on astronaut
      const distAstro = Math.hypot(m.x - this.astronaut.x, m.y - this.astronaut.y);
      if (distAstro <= m.radius + this.astronaut.radius * 0.9) {
        if (this.invulnerableSec <= 0) {
          this.lives = Math.max(0, this.lives - 1);
          this.invulnerableSec = 1.1;
          this.astronaut.vx += m.vx * 0.52;
          this.astronaut.vy += m.vy * 0.52;
          this.clampVelocity(this.astronaut);
          this.events.onMeteorHitAstronaut(m.x, m.y, this.lives);
        }
        this.meteoroids.splice(i, 1);
      }
    }
  }

  private clampVelocity(b: PhysicsBody): void {
    const speed = Math.hypot(b.vx, b.vy);
    if (speed > MAX_SPEED) {
      const s = MAX_SPEED / speed;
      b.vx *= s;
      b.vy *= s;
    }
  }
}
