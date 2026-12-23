import { BOARD_H, BOARD_W } from '../levels/levels';
import {
  CogState,
  CrateState,
  DominoState,
  ForceArrow,
  GadgetType,
  LevelDef,
  PlacedGadget,
  SimEvent,
} from '../types';

export const CRATE_RADIUS = 26;
export const PAD_RADIUS = 36;
export const DOMINO_RADIUS = 16;
export const GADGET_RADIUS = 30;
export const WALL_MARGIN = 46;

export const FAN_RANGE = 350;
export const FAN_HALF_WIDTH = 62;
export const FAN_FORCE = 420;

export const MAGNET_RANGE = 270;
export const MAGNET_FORCE = 380;

export const SPRING_IMPULSE = 425;
export const SPRING_COOLDOWN = 0.85;

export const FLOOR_FRICTION = 128;
export const AIR_DRAG = 18;
export const GRAVITY_Z = 560;
export const LAUNCH_VZ = 310;
export const LAUNCH_BOOST = 165;

export class WorkshopSim {
  level: LevelDef;
  gadgets: PlacedGadget[] = [];
  crates: CrateState[] = [];
  dominoes: DominoState[] = [];
  cogs: CogState[] = [];

  simTime = 0;
  running = false;
  won = false;
  failed = false;
  dominoesToppledCount = 0;

  private nextGadgetUid = 1;
  private eventQueue: SimEvent[] = [];

  constructor(level: LevelDef) {
    this.level = level;
    this.loadLevel(level);
  }

  loadLevel(level: LevelDef): void {
    this.level = level;
    this.gadgets = [];
    this.nextGadgetUid = 1;

    if (level.fixedGadgets) {
      for (const fg of level.fixedGadgets) {
        this.gadgets.push({
          id: `fixed_${this.nextGadgetUid++}`,
          type: fg.type,
          x: fg.x,
          y: fg.y,
          angle: (fg.angleDeg * Math.PI) / 180,
          fixed: true,
          cooldown: 0,
          pulsePhase: 0,
          triggerAnim: 0,
        });
      }
    }

    this.resetSimulation();
  }

  resetSimulation(): void {
    this.running = false;
    this.won = false;
    this.failed = false;
    this.simTime = 0;
    this.dominoesToppledCount = 0;
    this.eventQueue = [];

    for (const g of this.gadgets) {
      g.cooldown = 0;
      g.triggerAnim = 0;
    }

    this.crates = this.level.crates.map((pos, idx) => ({
      id: `crate_${idx}`,
      startX: pos.x,
      startY: pos.y,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      z: 0,
      vz: 0,
      rotation: 0,
      settled: false,
      settledPadId: null,
      forces: [],
      netFx: 0,
      netFy: 0,
    }));

    this.dominoes = this.level.dominoes.map((pos, idx) => ({
      id: `dom_${idx}`,
      startX: pos.x,
      startY: pos.y,
      x: pos.x,
      y: pos.y,
      vx: 0,
      vy: 0,
      angle: 0,
      vAngle: 0,
      toppled: false,
      toppleTime: 0,
    }));

    this.cogs = this.level.cogs.map((c) => {
      const s = 0.5 + 0.5 * Math.sin(c.phaseOffset);
      return {
        ...c,
        x: c.x1 + (c.x2 - c.x1) * s,
        y: c.y1 + (c.y2 - c.y1) * s,
        spinAngle: 0,
      };
    });
  }

  getRemainingInventory(type: GadgetType): number {
    const total = this.level.inventory[type] ?? 0;
    const placed = this.gadgets.filter((g) => !g.fixed && g.type === type).length;
    return Math.max(0, total - placed);
  }

  canPlaceAt(x: number, y: number, ignoreId?: string): boolean {
    if (
      x < WALL_MARGIN + 18 ||
      x > BOARD_W - WALL_MARGIN - 18 ||
      y < WALL_MARGIN + 18 ||
      y > BOARD_H - WALL_MARGIN - 18
    ) {
      return false;
    }
    // Keep clear of delivery pads
    for (const pad of this.level.pads) {
      if (Math.hypot(x - pad.x, y - pad.y) < 54) return false;
    }
    // Keep clear of dominoes
    for (const dom of this.level.dominoes) {
      if (Math.hypot(x - dom.x, y - dom.y) < 38) return false;
    }
    // Keep clear of other gadgets
    for (const g of this.gadgets) {
      if (g.id === ignoreId) continue;
      if (Math.hypot(x - g.x, y - g.y) < 50) return false;
    }
    return true;
  }

  addGadget(type: GadgetType, x: number, y: number, angle = 0): PlacedGadget | null {
    if (this.running) return null;
    if (this.getRemainingInventory(type) <= 0) return null;
    const clampedX = Math.max(WALL_MARGIN + 22, Math.min(BOARD_W - WALL_MARGIN - 22, x));
    const clampedY = Math.max(WALL_MARGIN + 22, Math.min(BOARD_H - WALL_MARGIN - 22, y));
    if (!this.canPlaceAt(clampedX, clampedY)) return null;

    const gadget: PlacedGadget = {
      id: `g_${this.nextGadgetUid++}`,
      type,
      x: clampedX,
      y: clampedY,
      angle,
      cooldown: 0,
      pulsePhase: Math.random() * Math.PI * 2,
      triggerAnim: 0,
    };
    this.gadgets.push(gadget);
    return gadget;
  }

  moveGadget(id: string, x: number, y: number): boolean {
    if (this.running) return false;
    const g = this.gadgets.find((item) => item.id === id);
    if (!g || g.fixed) return false;
    const clampedX = Math.max(WALL_MARGIN + 22, Math.min(BOARD_W - WALL_MARGIN - 22, x));
    const clampedY = Math.max(WALL_MARGIN + 22, Math.min(BOARD_H - WALL_MARGIN - 22, y));
    if (!this.canPlaceAt(clampedX, clampedY, id)) return false;
    g.x = clampedX;
    g.y = clampedY;
    return true;
  }

  rotateGadget(id: string, deltaRad = Math.PI / 4): boolean {
    if (this.running) return false;
    const g = this.gadgets.find((item) => item.id === id);
    if (!g || g.fixed) return false;
    g.angle = (g.angle + deltaRad + Math.PI * 2) % (Math.PI * 2);
    return true;
  }

  removeGadget(id: string): boolean {
    if (this.running) return false;
    const idx = this.gadgets.findIndex((item) => item.id === id && !item.fixed);
    if (idx === -1) return false;
    this.gadgets.splice(idx, 1);
    return true;
  }

  clearPlacedGadgets(): void {
    if (this.running) return;
    this.gadgets = this.gadgets.filter((g) => g.fixed);
  }

  start(): void {
    this.resetSimulation();
    this.running = true;
  }

  drainEvents(): SimEvent[] {
    const out = this.eventQueue;
    this.eventQueue = [];
    return out;
  }

  private emit(type: SimEvent['type'], x: number, y: number): void {
    this.eventQueue.push({ type, x, y });
  }

  step(dt: number): void {
    // Update idle visual timers even in build mode
    for (const g of this.gadgets) {
      g.pulsePhase += dt * 3.6;
      if (g.triggerAnim > 0) {
        g.triggerAnim = Math.max(0, g.triggerAnim - dt * 3.2);
      }
    }

    if (!this.running) return;

    this.simTime += dt;

    // 1. Update spinning cogs along tracks
    for (const cog of this.cogs) {
      const s = 0.5 + 0.5 * Math.sin(this.simTime * cog.speed + cog.phaseOffset);
      cog.x = cog.x1 + (cog.x2 - cog.x1) * s;
      cog.y = cog.y1 + (cog.y2 - cog.y1) * s;
      cog.spinAngle += dt * 2.8;
    }

    // 2. Update spring cooldowns
    for (const g of this.gadgets) {
      if (g.cooldown > 0) {
        g.cooldown = Math.max(0, g.cooldown - dt);
      }
    }

    // 3. Step each crate
    for (const crate of this.crates) {
      crate.forces = [];
      crate.netFx = 0;
      crate.netFy = 0;

      if (crate.settled) {
        // Gently ease onto pad center
        const pad = this.level.pads.find((p) => p.id === crate.settledPadId);
        if (pad) {
          crate.x += (pad.x - crate.x) * Math.min(1, dt * 8);
          crate.y += (pad.y - crate.y) * Math.min(1, dt * 8);
        }
        crate.vx = 0;
        crate.vy = 0;
        continue;
      }

      let fx = 0;
      let fy = 0;

      // Apply continuous gadget forces (Fans & Magnets) and contact impulses (Springs, Ramps, Slopes)
      for (const g of this.gadgets) {
        const dx = crate.x - g.x;
        const dy = crate.y - g.y;
        const dist = Math.hypot(dx, dy);
        const dirX = Math.cos(g.angle);
        const dirY = Math.sin(g.angle);

        if (g.type === 'fan') {
          // Project crate relative to fan nozzle direction
          const along = dx * dirX + dy * dirY;
          const perp = Math.abs(-dx * dirY + dy * dirX);
          if (along > -12 && along < FAN_RANGE && perp < FAN_HALF_WIDTH + along * 0.08) {
            const distFactor = Math.max(0.28, 1 - (along / FAN_RANGE) * 0.65);
            const perpFactor = Math.max(0.35, 1 - perp / (FAN_HALF_WIDTH + along * 0.08 + 1));
            const mag = FAN_FORCE * distFactor * perpFactor;
            const pushX = dirX * mag;
            const pushY = dirY * mag;
            fx += pushX;
            fy += pushY;
            crate.forces.push({ kind: 'push', fx: pushX, fy: pushY });
            if (Math.hypot(crate.vx, crate.vy) > 25) {
              this.emit('wind', crate.x, crate.y);
            }
          }
        } else if (g.type === 'magnet') {
          if (dist > 28 && dist < MAGNET_RANGE) {
            // Pulls strongly in front of open horseshoe poles (±85°), gently all around within 115px
            const dot = (dx / dist) * dirX + (dy / dist) * dirY;
            if (dot > 0.05 || dist < 115) {
              const falloff = 0.45 + 0.55 * (1 - dist / MAGNET_RANGE);
              const coneBoost = dot > 0.05 ? 1.0 : 0.62;
              const mag = MAGNET_FORCE * falloff * coneBoost;
              const pullX = (-dx / dist) * mag;
              const pullY = (-dy / dist) * mag;
              fx += pullX;
              fy += pullY;
              crate.forces.push({ kind: 'pull', fx: pullX, fy: pullY });
              this.emit('magnet', g.x, g.y);
            }
          }
        } else if (g.type === 'spring') {
          // Spring fires when crate is grounded and within trigger zone (near base or striker)
          if (crate.z < 18 && g.cooldown <= 0 && dist < CRATE_RADIUS + 42) {
            const dot = dist > 1 ? (dx / dist) * dirX + (dy / dist) * dirY : 1;
            // Trigger if crate is in front/beside the spring or overlapping its bumper
            if (dot > -0.35 || dist < CRATE_RADIUS + 26) {
              // Preserve perpendicular speed slightly, launch strongly along spring direction
              const perpDot = -crate.vx * dirY + crate.vy * dirX;
              crate.vx = dirX * SPRING_IMPULSE + -dirY * perpDot * 0.45;
              crate.vy = dirY * SPRING_IMPULSE + dirX * perpDot * 0.45;
              g.cooldown = SPRING_COOLDOWN;
              g.triggerAnim = 1;
              crate.forces.push({
                kind: 'push',
                fx: dirX * SPRING_IMPULSE * 1.1,
                fy: dirY * SPRING_IMPULSE * 1.1,
              });
              this.emit('spring', g.x, g.y);
            }
          }
        } else if (g.type === 'ramp') {
          // Angled wooden deflector bar oriented along angle
          if (crate.z < 18) {
            const localX = dx * dirX + dy * dirY;
            const localY = -dx * dirY + dy * dirX;
            const halfLen = 46;
            const halfThick = 15;
            const closestX = Math.max(-halfLen, Math.min(halfLen, localX));
            const closestY = Math.max(-halfThick, Math.min(halfThick, localY));
            const diffX = localX - closestX;
            const diffY = localY - closestY;
            const d = Math.hypot(diffX, diffY);
            if (d < CRATE_RADIUS && d > 0.0001) {
              // Normal in local space
              const nLocalX = diffX / d;
              const nLocalY = diffY / d;
              // Rotate normal back to world space
              const nx = nLocalX * dirX - nLocalY * dirY;
              const ny = nLocalX * dirY + nLocalY * dirX;

              // Push crate out of penetration
              const pen = CRATE_RADIUS - d;
              crate.x += nx * pen;
              crate.y += ny * pen;

              // Reflect velocity with crisp elasticity + slight slide boost
              const vn = crate.vx * nx + crate.vy * ny;
              if (vn < 0) {
                const restitution = 0.94;
                crate.vx -= (1 + restitution) * vn * nx;
                crate.vy -= (1 + restitution) * vn * ny;
                const spd = Math.hypot(crate.vx, crate.vy);
                if (spd > 10 && spd < 340) {
                  crate.vx += (crate.vx / spd) * 42;
                  crate.vy += (crate.vy / spd) * 42;
                }
                g.triggerAnim = 0.85;
                this.emit('ramp', g.x, g.y);
              }
            }
          }
        } else if (g.type === 'slope') {
          // Sturdy Launch Slope: launches moving grounded crates into a 3D arc over obstacles!
          if (crate.z <= 4 && crate.vz <= 0) {
            const localX = dx * dirX + dy * dirY;
            const localY = -dx * dirY + dy * dirX;
            if (Math.abs(localX) < 38 && Math.abs(localY) < 32) {
              const vAlong = crate.vx * dirX + crate.vy * dirY;
              const speed = Math.hypot(crate.vx, crate.vy);
              if (vAlong > 35 || speed > 55) {
                const launchSpeed = Math.max(330, Math.min(480, speed + LAUNCH_BOOST));
                crate.vx = dirX * launchSpeed;
                crate.vy = dirY * launchSpeed;
                crate.vz = LAUNCH_VZ;
                crate.z = 5;
                g.triggerAnim = 1;
                crate.forces.push({
                  kind: 'launch',
                  fx: dirX * 420,
                  fy: dirY * 420,
                });
                this.emit('launch', g.x, g.y);
              }
            }
          }
        }
      }

      // Record net force for visualization
      crate.netFx = fx;
      crate.netFy = fy;

      // Integrate velocity
      crate.vx += fx * dt;
      crate.vy += fy * dt;

      // Apply wood floor friction or gentle air drag
      const speed = Math.hypot(crate.vx, crate.vy);
      if (speed > 0.01) {
        const drag = crate.z > 2 ? AIR_DRAG : FLOOR_FRICTION;
        const drop = drag * dt;
        const newSpeed = Math.max(0, speed - drop);
        const scale = newSpeed / speed;
        crate.vx *= scale;
        crate.vy *= scale;
      }

      // Clamp max speed for readable physics
      const curSpeed = Math.hypot(crate.vx, crate.vy);
      if (curSpeed > 560) {
        crate.vx = (crate.vx / curSpeed) * 560;
        crate.vy = (crate.vy / curSpeed) * 560;
      }

      // Integrate position
      crate.x += crate.vx * dt;
      crate.y += crate.vy * dt;

      // Vertical arc physics (z)
      if (crate.z > 0 || crate.vz > 0) {
        crate.vz -= GRAVITY_Z * dt;
        crate.z += crate.vz * dt;
        if (crate.z <= 0) {
          crate.z = 0;
          crate.vz = 0;
          this.emit('wall', crate.x, crate.y);
        }
      }

      // Subtle crate wobble/rotation when sliding
      if (curSpeed > 20) {
        crate.rotation += (crate.vx * 0.00055) * dt * 60;
        crate.rotation = Math.max(-0.22, Math.min(0.22, crate.rotation));
      } else {
        crate.rotation *= 0.9;
      }

      // Wall bounce inside wooden workshop frame
      const minX = WALL_MARGIN + CRATE_RADIUS;
      const maxX = BOARD_W - WALL_MARGIN - CRATE_RADIUS;
      const minY = WALL_MARGIN + CRATE_RADIUS;
      const maxY = BOARD_H - WALL_MARGIN - CRATE_RADIUS;

      if (crate.x < minX) {
        crate.x = minX;
        crate.vx = Math.abs(crate.vx) * 0.72;
        this.emit('wall', crate.x, crate.y);
      } else if (crate.x > maxX) {
        crate.x = maxX;
        crate.vx = -Math.abs(crate.vx) * 0.72;
        this.emit('wall', crate.x, crate.y);
      }
      if (crate.y < minY) {
        crate.y = minY;
        crate.vy = Math.abs(crate.vy) * 0.72;
        this.emit('wall', crate.x, crate.y);
      } else if (crate.y > maxY) {
        crate.y = maxY;
        crate.vy = -Math.abs(crate.vy) * 0.72;
        this.emit('wall', crate.x, crate.y);
      }

      // Spinning cog collision (only if grounded / low)
      if (crate.z < 24) {
        for (const cog of this.cogs) {
          const dx = crate.x - cog.x;
          const dy = crate.y - cog.y;
          const d = Math.hypot(dx, dy);
          const minDist = CRATE_RADIUS + cog.radius;
          if (d < minDist && d > 0.001) {
            const nx = dx / d;
            const ny = dy / d;
            crate.x = cog.x + nx * minDist;
            crate.y = cog.y + ny * minDist;
            // Bounce + tangential cog spin kick
            const tx = -ny;
            const ty = nx;
            const vn = crate.vx * nx + crate.vy * ny;
            if (vn < 0) {
              crate.vx -= 1.75 * vn * nx;
              crate.vy -= 1.75 * vn * ny;
            }
            crate.vx += nx * 95 + tx * 75;
            crate.vy += ny * 95 + ty * 75;
            this.emit('cog', cog.x, cog.y);
          }
        }
      }

      // Domino collision (only if grounded / low!)
      if (crate.z < 22) {
        for (const dom of this.dominoes) {
          if (dom.toppled) continue;
          const dx = dom.x - crate.x;
          const dy = dom.y - crate.y;
          const d = Math.hypot(dx, dy);
          if (d < CRATE_RADIUS + DOMINO_RADIUS) {
            const nx = d > 0.01 ? dx / d : 1;
            const ny = d > 0.01 ? dy / d : 0;
            this.toppleDomino(dom, nx * 170 + crate.vx * 0.35, ny * 170 + crate.vy * 0.35);
          }
        }
      }

      // Delivery pad cushion & settle detection
      if (crate.z < 8) {
        for (const pad of this.level.pads) {
          // Ensure pad isn't already claimed by another crate
          const claimed = this.crates.some(
            (other) => other.id !== crate.id && other.settledPadId === pad.id
          );
          if (claimed) continue;

          const dx = pad.x - crate.x;
          const dy = pad.y - crate.y;
          const d = Math.hypot(dx, dy);
          if (d < PAD_RADIUS + 20) {
            // Soft felt cushion slows and guides the crate cleanly onto the star pad
            crate.vx *= Math.pow(0.06, dt);
            crate.vy *= Math.pow(0.06, dt);
            crate.vx += dx * 4.5 * dt;
            crate.vy += dy * 4.5 * dt;

            const spd = Math.hypot(crate.vx, crate.vy);
            if (d < PAD_RADIUS + 4 && spd < 240) {
              crate.settled = true;
              crate.settledPadId = pad.id;
              crate.vx = 0;
              crate.vy = 0;
              crate.rotation = 0;
              this.emit('settle', pad.x, pad.y);
              break;
            }
          }
        }
      }
    }

    // 4. Crate-to-crate gentle elastic bump (for multi-crate levels)
    for (let i = 0; i < this.crates.length; i++) {
      for (let j = i + 1; j < this.crates.length; j++) {
        const a = this.crates[i];
        const b = this.crates[j];
        if (Math.abs(a.z - b.z) > 22) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const minDist = CRATE_RADIUS * 2;
        if (d < minDist && d > 0.001) {
          const nx = dx / d;
          const ny = dy / d;
          const overlap = (minDist - d) * 0.5;
          if (!a.settled) {
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          }
          if (!b.settled) {
            b.x += nx * overlap;
            b.y += ny * overlap;
          }
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const imp = -0.85 * vn;
            if (!a.settled) {
              a.vx -= imp * nx;
              a.vy -= imp * ny;
            }
            if (!b.settled) {
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
            this.emit('wall', (a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
          }
        }
      }
    }

    // 5. Step toppled domino scatter & cascading chain reaction
    for (const dom of this.dominoes) {
      if (!dom.toppled) continue;
      dom.toppleTime += dt;
      dom.x += dom.vx * dt;
      dom.y += dom.vy * dt;
      dom.vx *= Math.pow(0.08, dt);
      dom.vy *= Math.pow(0.08, dt);
      dom.angle += dom.vAngle * dt;
      dom.vAngle *= Math.pow(0.12, dt);

      // Cascade to adjacent upright dominoes during early tumble
      if (dom.toppleTime > 0.05 && dom.toppleTime < 0.35) {
        for (const other of this.dominoes) {
          if (other.toppled) continue;
          const dx = other.x - dom.x;
          const dy = other.y - dom.y;
          const d = Math.hypot(dx, dy);
          if (d < 58) {
            const nx = d > 0.01 ? dx / d : 0;
            const ny = d > 0.01 ? dy / d : 1;
            this.toppleDomino(other, nx * 130, ny * 130);
          }
        }
      }
    }

    // 6. Check win condition (all crates settled & zero dominoes toppled)
    if (!this.won && !this.failed) {
      const allSettled =
        this.crates.length > 0 && this.crates.every((c) => c.settled);
      if (allSettled && this.dominoesToppledCount === 0) {
        this.won = true;
        this.emit('win', BOARD_W * 0.5, BOARD_H * 0.5);
      }
    }
  }

  private toppleDomino(dom: DominoState, vx: number, vy: number): void {
    if (dom.toppled) return;
    dom.toppled = true;
    dom.toppleTime = 0;
    dom.vx = vx + (Math.random() - 0.5) * 45;
    dom.vy = vy + (Math.random() - 0.5) * 45;
    dom.vAngle = (Math.random() < 0.5 ? -1 : 1) * (4.5 + Math.random() * 4.0);
    this.dominoesToppledCount++;
    this.failed = true;
    this.emit('domino', dom.x, dom.y);
  }
}
