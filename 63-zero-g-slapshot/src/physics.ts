import { ARENA_HEIGHT, ARENA_WIDTH, WALL_THICKNESS } from './levels';
import {
  BayDef,
  BodyEntity,
  BumperDef,
  PhysicsEvent,
  UpgradeLevels,
  WallDef,
} from './types';

export const BOT_RADIUS = 22;
export const PUCK_RADIUS = 20;
export const MAX_SPEED = 560;
export const BASE_SAFE_DOCK_SPEED = 118;

export function getSafeDockSpeed(upgrades: UpgradeLevels): number {
  return BASE_SAFE_DOCK_SPEED * (1 + upgrades.stabilizers * 0.35);
}

export function getPulseDeltaV(upgrades: UpgradeLevels): number {
  return 118 * (1 + upgrades.nozzles * 0.2);
}

export function getBrakeDeltaV(upgrades: UpgradeLevels): number {
  return 135 * (1 + upgrades.nozzles * 0.16);
}

export function getPulseCooldown(upgrades: UpgradeLevels): number {
  return Math.max(0.08, 0.17 * Math.pow(0.82, upgrades.gyros));
}

export function getGyroTurnSpeed(upgrades: UpgradeLevels): number {
  return 9.5 + upgrades.gyros * 7.5;
}

export function applyDirectionalPulse(
  body: BodyEntity,
  dirX: number,
  dirY: number,
  deltaV: number,
): void {
  const len = Math.hypot(dirX, dirY);
  if (len < 1e-4) return;
  const nx = dirX / len;
  const ny = dirY / len;
  body.vx += nx * deltaV;
  body.vy += ny * deltaV;
  clampSpeed(body, MAX_SPEED);
  body.targetAngle = Math.atan2(ny, nx) + Math.PI / 2;
}

export function applyRetroBrake(body: BodyEntity, brakeDeltaV: number): {
  dirX: number;
  dirY: number;
  applied: boolean;
} {
  const speed = Math.hypot(body.vx, body.vy);
  if (speed < 4) {
    body.vx = 0;
    body.vy = 0;
    return { dirX: 0, dirY: 0, applied: false };
  }
  const oppX = -body.vx / speed;
  const oppY = -body.vy / speed;
  if (speed <= brakeDeltaV) {
    body.vx = 0;
    body.vy = 0;
  } else {
    body.vx += oppX * brakeDeltaV;
    body.vy += oppY * brakeDeltaV;
  }
  return { dirX: oppX, dirY: oppY, applied: true };
}

function clampSpeed(body: BodyEntity, maxSpeed: number): void {
  const spd = Math.hypot(body.vx, body.vy);
  if (spd > maxSpeed) {
    const scale = maxSpeed / spd;
    body.vx *= scale;
    body.vy *= scale;
  }
}

export function stepZeroGPhysics(
  dt: number,
  player: BodyEntity,
  pucks: BodyEntity[],
  walls: WallDef[],
  bumpers: BumperDef[],
  bays: BayDef[],
  upgrades: UpgradeLevels,
): PhysicsEvent[] {
  const events: PhysicsEvent[] = [];
  const substeps = 3;
  const subDt = dt / substeps;
  const safeDockSpeed = getSafeDockSpeed(upgrades);
  const botBumperRestitution = Math.max(1.08, 1.48 - upgrades.nozzles * 0.14);
  const puckBumperRestitution = 1.44;
  const wallRestitution = 0.8;

  // Smoothly slew player heading toward targetAngle (Precision Gyros upgrade!)
  const turnSpeed = getGyroTurnSpeed(upgrades);
  const angleDiff = normalizeAngle(player.targetAngle - player.angle);
  player.angle += angleDiff * Math.min(1, turnSpeed * dt);

  const allBodies: BodyEntity[] = [player, ...pucks];

  for (let s = 0; s < substeps; s++) {
    // 1. Pure Newton's First Law: constant velocity glide (zero passive drag!)
    for (const b of allBodies) {
      if (b.locked) continue;
      b.x += b.vx * subDt;
      b.y += b.vy * subDt;
    }

    // 2. Arena outer ice boundaries
    const minX = WALL_THICKNESS;
    const maxX = ARENA_WIDTH - WALL_THICKNESS;
    const minY = WALL_THICKNESS;
    const maxY = ARENA_HEIGHT - WALL_THICKNESS;

    for (const b of allBodies) {
      if (b.locked) continue;
      let hitWall = false;
      let hitX = b.x;
      let hitY = b.y;
      let impact = 0;

      if (b.x - b.radius < minX) {
        b.x = minX + b.radius;
        impact = Math.abs(b.vx);
        b.vx = Math.abs(b.vx) * wallRestitution;
        hitWall = true;
        hitX = minX;
      } else if (b.x + b.radius > maxX) {
        b.x = maxX - b.radius;
        impact = Math.abs(b.vx);
        b.vx = -Math.abs(b.vx) * wallRestitution;
        hitWall = true;
        hitX = maxX;
      }

      if (b.y - b.radius < minY) {
        b.y = minY + b.radius;
        impact = Math.max(impact, Math.abs(b.vy));
        b.vy = Math.abs(b.vy) * wallRestitution;
        hitWall = true;
        hitY = minY;
      } else if (b.y + b.radius > maxY) {
        b.y = maxY - b.radius;
        impact = Math.max(impact, Math.abs(b.vy));
        b.vy = -Math.abs(b.vy) * wallRestitution;
        hitWall = true;
        hitY = maxY;
      }

      if (hitWall && impact > 28) {
        events.push({
          type: 'wall',
          x: hitX,
          y: hitY,
          intensity: Math.min(1, impact / 320),
          entityId: b.id,
        });
      }
    }

    // 3. Interior walls & elastic bumper walls
    for (const b of allBodies) {
      if (b.locked) continue;
      for (const w of walls) {
        const closestX = Math.max(w.x, Math.min(b.x, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(b.y, w.y + w.h));
        const dx = b.x - closestX;
        const dy = b.y - closestY;
        const distSq = dx * dx + dy * dy;

        if (distSq < b.radius * b.radius) {
          let nx = 0;
          let ny = 0;
          let dist = Math.sqrt(distSq);
          if (dist < 1e-4) {
            // Center inside AABB — push out along shallowest axis
            const dLeft = Math.abs(b.x - w.x);
            const dRight = Math.abs(w.x + w.w - b.x);
            const dTop = Math.abs(b.y - w.y);
            const dBottom = Math.abs(w.y + w.h - b.y);
            const m = Math.min(dLeft, dRight, dTop, dBottom);
            if (m === dLeft) nx = -1;
            else if (m === dRight) nx = 1;
            else if (m === dTop) ny = -1;
            else ny = 1;
            dist = 0;
          } else {
            nx = dx / dist;
            ny = dy / dist;
          }

          const overlap = b.radius - dist;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            const isPlayer = b.id === 'player';
            const e = w.isBumper
              ? isPlayer
                ? botBumperRestitution
                : puckBumperRestitution
              : wallRestitution;
            b.vx -= (1 + e) * vn * nx;
            b.vy -= (1 + e) * vn * ny;

            if (w.isBumper) {
              // Extra elastic kick so bumpers feel snappy even on light taps
              const kick = isPlayer ? Math.max(65, 115 - upgrades.nozzles * 18) : 95;
              b.vx += nx * kick;
              b.vy += ny * kick;
              clampSpeed(b, MAX_SPEED);
              events.push({
                type: 'bumper',
                x: closestX,
                y: closestY,
                intensity: Math.min(1, (Math.abs(vn) + kick) / 360),
                entityId: b.id,
              });
            } else if (Math.abs(vn) > 25) {
              events.push({
                type: 'wall',
                x: closestX,
                y: closestY,
                intensity: Math.min(1, Math.abs(vn) / 320),
                entityId: b.id,
              });
            }
          }
        }
      }
    }

    // 4. Circular elastic hazard bumpers
    for (const b of allBodies) {
      if (b.locked) continue;
      for (const bp of bumpers) {
        const dx = b.x - bp.x;
        const dy = b.y - bp.y;
        const minDist = b.radius + bp.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.max(0.001, Math.sqrt(distSq));
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            const isPlayer = b.id === 'player';
            const e = isPlayer ? botBumperRestitution : puckBumperRestitution;
            b.vx -= (1 + e) * vn * nx;
            b.vy -= (1 + e) * vn * ny;
            const kick = isPlayer ? Math.max(70, 125 - upgrades.nozzles * 18) : 105;
            b.vx += nx * kick;
            b.vy += ny * kick;
            clampSpeed(b, MAX_SPEED);
            events.push({
              type: 'bumper',
              x: bp.x + nx * bp.radius,
              y: bp.y + ny * bp.radius,
              intensity: Math.min(1, (Math.abs(vn) + kick) / 350),
              entityId: b.id,
            });
          }
        }
      }
    }

    // 5. Circle-vs-circle collisions (player vs pucks, puck vs puck)
    for (let i = 0; i < allBodies.length; i++) {
      const a = allBodies[i];
      if (a.locked) continue;
      for (let j = i + 1; j < allBodies.length; j++) {
        const b = allBodies[j];
        if (b.locked) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.max(0.001, Math.sqrt(distSq));
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;

          const invMassA = 1 / a.mass;
          const invMassB = 1 / b.mass;
          const invSum = invMassA + invMassB;
          a.x -= nx * overlap * (invMassA / invSum);
          a.y -= ny * overlap * (invMassA / invSum);
          b.x += nx * overlap * (invMassB / invSum);
          b.y += ny * overlap * (invMassB / invSum);

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal < 0) {
            const restitution = 0.94;
            const jImpulse = (-(1 + restitution) * velAlongNormal) / invSum;
            const ix = jImpulse * nx;
            const iy = jImpulse * ny;
            a.vx -= ix * invMassA;
            a.vy -= iy * invMassA;
            b.vx += ix * invMassB;
            b.vy += iy * invMassB;
            clampSpeed(a, MAX_SPEED);
            clampSpeed(b, MAX_SPEED);

            if (Math.abs(velAlongNormal) > 20) {
              events.push({
                type: 'puck_hit',
                x: (a.x + b.x) * 0.5,
                y: (a.y + b.y) * 0.5,
                intensity: Math.min(1, Math.abs(velAlongNormal) / 300),
              });
            }
          }
        }
      }
    }
  }

  // 6. Loading Bay Capture & Cryo-Magnetic Stabilizers
  for (const puck of pucks) {
    if (puck.tooFastCooldown > 0) {
      puck.tooFastCooldown = Math.max(0, puck.tooFastCooldown - dt);
    }
    if (puck.locked) continue;

    for (let bi = 0; bi < bays.length; bi++) {
      // Check if bay is already occupied
      const occupied = pucks.some((p) => p.locked && p.lockedBayIndex === bi);
      if (occupied) continue;

      const bay = bays[bi];
      const dx = puck.x - bay.x;
      const dy = puck.y - bay.y;
      const dist = Math.hypot(dx, dy);

      if (dist <= bay.radius * 0.95) {
        const speed = Math.hypot(puck.vx, puck.vy);

        // Magnetic Stabilizers upgrade gently dampens pucks inside bay
        if (upgrades.stabilizers > 0 && speed < safeDockSpeed * 1.45) {
          const damp = Math.max(0, 1 - (1.8 + upgrades.stabilizers * 1.1) * dt);
          puck.vx *= damp;
          puck.vy *= damp;
          // Gentle centering pull
          puck.vx -= dx * (1.8 * upgrades.stabilizers) * dt;
          puck.vy -= dy * (1.8 * upgrades.stabilizers) * dt;
        }

        const finalSpeed = Math.hypot(puck.vx, puck.vy);
        if (dist <= bay.radius * 0.78 && finalSpeed <= safeDockSpeed) {
          puck.locked = true;
          puck.lockedBayIndex = bi;
          puck.x = bay.x;
          puck.y = bay.y;
          puck.vx = 0;
          puck.vy = 0;
          events.push({
            type: 'deliver',
            x: bay.x,
            y: bay.y,
            intensity: 1,
            entityId: puck.id,
            bayIndex: bi,
          });
          break;
        } else if (finalSpeed > safeDockSpeed && puck.tooFastCooldown <= 0) {
          puck.tooFastCooldown = 0.85;
          events.push({
            type: 'too_fast',
            x: bay.x,
            y: bay.y - 36,
            intensity: 0.8,
            entityId: puck.id,
            bayIndex: bi,
          });
        }
      }
    }
  }

  // 7. Update glide trails
  for (const b of allBodies) {
    const speed = Math.hypot(b.vx, b.vy);
    for (let i = b.trail.length - 1; i >= 0; i--) {
      b.trail[i].age += dt;
      if (b.trail[i].age > 0.55) {
        b.trail.splice(i, 1);
      }
    }
    if (!b.locked && speed > 18) {
      const last = b.trail[b.trail.length - 1];
      if (!last || Math.hypot(b.x - last.x, b.y - last.y) > 7) {
        b.trail.push({ x: b.x, y: b.y, age: 0 });
        if (b.trail.length > 26) {
          b.trail.shift();
        }
      }
    }
  }

  return events;
}

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}
