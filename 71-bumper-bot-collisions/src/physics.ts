import {
  CollectionBay,
  CollisionEvent,
  OilSlick,
  PhysicsBody,
  WallRect,
} from './types';

export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;
export const WALL_THICKNESS = 24;

/** Conversion factor: 50 px/s = 1.0 m/s for crisp HS physics readouts */
export const PX_PER_METER = 50;

/** Normal polished air-track factory floor rolling drag (per second exponential factor) */
const FLOOR_FRICTION_DECAY = 0.24;
/** Low-friction oil slick drag (unpredictable sliding!) */
const OIL_FRICTION_DECAY = 0.03;
/** High-Traction Treads drag on oil slicks (grips firmly to prevent overshoot) */
const TREADS_OIL_FRICTION_DECAY = 0.34;
/** Linear stopping friction so bodies come to a crisp halt */
const FLOOR_LINEAR_DECEL = 16;
const OIL_LINEAR_DECEL = 2;
const TREADS_OIL_LINEAR_DECEL = 22;
/** Minimum speed below which a body snaps cleanly to rest */
const STOP_SPEED_EPS = 6.5;

export interface ClusterInfo {
  id: string;
  members: PhysicsBody[];
  totalMass: number;
  vx: number;
  vy: number;
  hasMagnetic: boolean;
  hasTreads: boolean;
}

export class PhysicsWorld {
  public bodies: PhysicsBody[] = [];
  public bays: CollectionBay[] = [];
  public oils: OilSlick[] = [];
  public walls: WallRect[] = [];
  private clusterCounter = 0;

  public reset(
    bodies: PhysicsBody[],
    bays: CollectionBay[],
    oils: OilSlick[],
    walls: WallRect[]
  ): void {
    this.bodies = bodies;
    this.bays = bays;
    this.oils = oils;
    this.walls = walls;
    this.clusterCounter = 0;
  }

  public getClusterGroups(): ClusterInfo[] {
    const map = new Map<string, PhysicsBody[]>();
    const singles: ClusterInfo[] = [];

    for (const b of this.bodies) {
      if (b.collected) continue;
      if (b.clusterId) {
        let list = map.get(b.clusterId);
        if (!list) {
          list = [];
          map.set(b.clusterId, list);
        }
        list.push(b);
      } else {
        singles.push({
          id: `single_${b.id}`,
          members: [b],
          totalMass: b.mass,
          vx: b.vx,
          vy: b.vy,
          hasMagnetic: b.mode === 'magnetic',
          hasTreads: b.treads,
        });
      }
    }

    const groups: ClusterInfo[] = [...singles];
    for (const [cid, members] of map.entries()) {
      let totalMass = 0;
      let hasMagnetic = false;
      let hasTreads = false;
      for (const m of members) {
        totalMass += m.mass;
        if (m.mode === 'magnetic') hasMagnetic = true;
        if (m.treads) hasTreads = true;
      }
      groups.push({
        id: cid,
        members,
        totalMass,
        vx: members[0].vx,
        vy: members[0].vy,
        hasMagnetic,
        hasTreads,
      });
    }
    return groups;
  }

  public isAnyMoving(): boolean {
    for (const b of this.bodies) {
      if (b.collected) continue;
      if (Math.hypot(b.vx, b.vy) > STOP_SPEED_EPS) return true;
    }
    return false;
  }

  public getTotalMomentum(): { px: number; py: number; mag: number } {
    let px = 0;
    let py = 0;
    for (const b of this.bodies) {
      if (b.collected) continue;
      px += b.mass * (b.vx / PX_PER_METER);
      py += b.mass * (b.vy / PX_PER_METER);
    }
    return { px, py, mag: Math.hypot(px, py) };
  }

  public getTotalKE(): number {
    let ke = 0;
    for (const b of this.bodies) {
      if (b.collected) continue;
      const v = Math.hypot(b.vx, b.vy) / PX_PER_METER;
      ke += 0.5 * b.mass * v * v;
    }
    return ke;
  }

  private isPointInOil(x: number, y: number): OilSlick | null {
    for (const oil of this.oils) {
      const dx = x - oil.x;
      const dy = y - oil.y;
      const c = Math.cos(-oil.rotation);
      const s = Math.sin(-oil.rotation);
      const lx = dx * c - dy * s;
      const ly = dx * s + dy * c;
      const norm = (lx * lx) / (oil.rx * oil.rx) + (ly * ly) / (oil.ry * oil.ry);
      if (norm <= 1.0) return oil;
    }
    return null;
  }

  public step(dt: number): CollisionEvent[] {
    const events: CollisionEvent[] = [];
    const substeps = 4;
    const subDt = dt / substeps;

    for (let s = 0; s < substeps; s++) {
      this.stepSub(subDt, events);
    }
    return events;
  }

  private stepSub(dt: number, events: CollisionEvent[]): void {
    const groups = this.getClusterGroups();

    // 1. Integrate cluster velocities and apply floor/oil friction
    for (const g of groups) {
      let anyOnOil = false;
      let oilRef: OilSlick | null = null;
      for (const m of g.members) {
        const hitOil = this.isPointInOil(m.x, m.y);
        const wasOnOil = m.onOil;
        m.onOil = hitOil !== null;
        if (hitOil) {
          anyOnOil = true;
          oilRef = hitOil;
          if (!wasOnOil && Math.hypot(g.vx, g.vy) > 45) {
            events.push({
              type: 'oil',
              x: m.x,
              y: m.y,
              impulse: Math.hypot(g.vx, g.vy),
              bodyAId: m.id,
              summary: g.hasTreads
                ? 'TREADS ENGAGED: Oil traction stabilized'
                : 'OIL SLICK: Low friction — skidding!',
            });
          }
        }
      }

      let vx = g.vx;
      let vy = g.vy;
      let speed = Math.hypot(vx, vy);

      if (speed > 0.001) {
        // Oil slick hydrodynamic lateral slip when treads are NOT equipped
        if (anyOnOil && !g.hasTreads && oilRef && speed > 30) {
          const slipStrength = 135 * dt;
          vx += Math.cos(oilRef.driftAngle) * slipStrength;
          vy += Math.sin(oilRef.driftAngle) * slipStrength;
          speed = Math.hypot(vx, vy);
        }

        const decay = anyOnOil
          ? g.hasTreads
            ? TREADS_OIL_FRICTION_DECAY
            : OIL_FRICTION_DECAY
          : FLOOR_FRICTION_DECAY;
        const linDecel = anyOnOil
          ? g.hasTreads
            ? TREADS_OIL_LINEAR_DECEL
            : OIL_LINEAR_DECEL
          : FLOOR_LINEAR_DECEL;

        const expFactor = Math.exp(-decay * dt);
        const newSpeed = Math.max(0, speed * expFactor - linDecel * dt);
        if (newSpeed <= STOP_SPEED_EPS) {
          vx = 0;
          vy = 0;
        } else {
          const ratio = newSpeed / speed;
          vx *= ratio;
          vy *= ratio;
        }
      } else {
        vx = 0;
        vy = 0;
      }

      g.vx = vx;
      g.vy = vy;
      for (const m of g.members) {
        m.vx = vx;
        m.vy = vy;
        m.x += vx * dt;
        m.y += vy * dt;
        if (Math.hypot(vx, vy) > 12) {
          m.angle = Math.atan2(vy, vx);
        }
      }
    }

    // 2. Resolve Arena Boundary & Interior Wall Collisions per cluster
    this.resolveWallCollisions(events);

    // 3. Resolve Body-Body Collisions (Strict Momentum Conservation: Elastic vs Magnetic Coupler)
    this.resolveBodyCollisions(events);

    // 4. Check Collection Bays
    this.checkCollectionBays(events);
  }

  private setClusterVelocity(body: PhysicsBody, vx: number, vy: number): void {
    if (!body.clusterId) {
      body.vx = vx;
      body.vy = vy;
      return;
    }
    for (const b of this.bodies) {
      if (b.clusterId === body.clusterId && !b.collected) {
        b.vx = vx;
        b.vy = vy;
      }
    }
  }

  private translateCluster(body: PhysicsBody, dx: number, dy: number): void {
    if (!body.clusterId) {
      body.x += dx;
      body.y += dy;
      return;
    }
    for (const b of this.bodies) {
      if (b.clusterId === body.clusterId && !b.collected) {
        b.x += dx;
        b.y += dy;
      }
    }
  }

  private getClusterMass(body: PhysicsBody): number {
    if (!body.clusterId) return body.mass;
    let total = 0;
    for (const b of this.bodies) {
      if (b.clusterId === body.clusterId && !b.collected) total += b.mass;
    }
    return total;
  }

  private clusterHasMagnetic(body: PhysicsBody): boolean {
    if (!body.clusterId) return body.mode === 'magnetic';
    for (const b of this.bodies) {
      if (b.clusterId === body.clusterId && !b.collected && b.mode === 'magnetic') {
        return true;
      }
    }
    return false;
  }

  private resolveWallCollisions(events: CollisionEvent[]): void {
    const minX = WALL_THICKNESS;
    const maxX = ARENA_WIDTH - WALL_THICKNESS;
    const minY = WALL_THICKNESS;
    const maxY = ARENA_HEIGHT - WALL_THICKNESS;

    for (const b of this.bodies) {
      if (b.collected) continue;

      // Outer arena bounds
      if (b.x - b.radius < minX) {
        const pen = minX - (b.x - b.radius);
        this.translateCluster(b, pen, 0);
        if (b.vx < 0) {
          const imp = Math.abs(b.vx) * this.getClusterMass(b);
          this.setClusterVelocity(b, -b.vx * 0.94, b.vy);
          if (imp > 40) {
            events.push({
              type: 'wall',
              x: minX,
              y: b.y,
              impulse: imp,
              bodyAId: b.id,
              summary: 'WALL REBOUND',
            });
          }
        }
      } else if (b.x + b.radius > maxX) {
        const pen = b.x + b.radius - maxX;
        this.translateCluster(b, -pen, 0);
        if (b.vx > 0) {
          const imp = Math.abs(b.vx) * this.getClusterMass(b);
          this.setClusterVelocity(b, -b.vx * 0.94, b.vy);
          if (imp > 40) {
            events.push({
              type: 'wall',
              x: maxX,
              y: b.y,
              impulse: imp,
              bodyAId: b.id,
              summary: 'WALL REBOUND',
            });
          }
        }
      }

      if (b.y - b.radius < minY) {
        const pen = minY - (b.y - b.radius);
        this.translateCluster(b, 0, pen);
        if (b.vy < 0) {
          const imp = Math.abs(b.vy) * this.getClusterMass(b);
          this.setClusterVelocity(b, b.vx, -b.vy * 0.94);
          if (imp > 40) {
            events.push({
              type: 'wall',
              x: b.x,
              y: minY,
              impulse: imp,
              bodyAId: b.id,
              summary: 'WALL REBOUND',
            });
          }
        }
      } else if (b.y + b.radius > maxY) {
        const pen = b.y + b.radius - maxY;
        this.translateCluster(b, 0, -pen);
        if (b.vy > 0) {
          const imp = Math.abs(b.vy) * this.getClusterMass(b);
          this.setClusterVelocity(b, b.vx, -b.vy * 0.94);
          if (imp > 40) {
            events.push({
              type: 'wall',
              x: b.x,
              y: maxY,
              impulse: imp,
              bodyAId: b.id,
              summary: 'WALL REBOUND',
            });
          }
        }
      }

      // Interior steel barrier walls (circle vs AABB)
      for (const w of this.walls) {
        const closestX = Math.max(w.x, Math.min(b.x, w.x + w.w));
        const closestY = Math.max(w.y, Math.min(b.y, w.y + w.h));
        const dx = b.x - closestX;
        const dy = b.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < b.radius * b.radius) {
          const dist = Math.sqrt(distSq);
          let nx = 0;
          let ny = 0;
          let pen = 0;
          if (dist > 0.0001) {
            nx = dx / dist;
            ny = dy / dist;
            pen = b.radius - dist;
          } else {
            // Center inside rect fallback
            const dl = Math.abs(b.x - w.x);
            const dr = Math.abs(w.x + w.w - b.x);
            const dt2 = Math.abs(b.y - w.y);
            const db = Math.abs(w.y + w.h - b.y);
            const m = Math.min(dl, dr, dt2, db);
            if (m === dl) { nx = -1; pen = b.radius + dl; }
            else if (m === dr) { nx = 1; pen = b.radius + dr; }
            else if (m === dt2) { ny = -1; pen = b.radius + dt2; }
            else { ny = 1; pen = b.radius + db; }
          }

          this.translateCluster(b, nx * pen, ny * pen);
          const vn = b.vx * nx + b.vy * ny;
          if (vn < 0) {
            const imp = Math.abs(vn) * this.getClusterMass(b);
            const nvx = b.vx - 1.94 * vn * nx;
            const nvy = b.vy - 1.94 * vn * ny;
            this.setClusterVelocity(b, nvx, nvy);
            if (imp > 40) {
              events.push({
                type: 'wall',
                x: closestX,
                y: closestY,
                impulse: imp,
                bodyAId: b.id,
                summary: 'BARRIER DEFLECTION',
              });
            }
          }
        }
      }
    }
  }

  private resolveBodyCollisions(events: CollisionEvent[]): void {
    const n = this.bodies.length;
    for (let i = 0; i < n; i++) {
      const a = this.bodies[i];
      if (a.collected) continue;

      for (let j = i + 1; j < n; j++) {
        const b = this.bodies[j];
        if (b.collected) continue;

        // Already magnetically locked in same cluster
        if (a.clusterId && a.clusterId === b.clusterId) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;

        if (distSq >= minDist * minDist) continue;

        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        const overlap = minDist - dist;

        const mA = this.getClusterMass(a);
        const mB = this.getClusterMass(b);
        const totalM = mA + mB;

        // Separate penetration proportionally to inverse mass
        const sepA = overlap * (mB / totalM);
        const sepB = overlap * (mA / totalM);
        this.translateCluster(a, -nx * sepA, -ny * sepA);
        this.translateCluster(b, nx * sepB, ny * sepB);

        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const velAlongNormal = rvx * nx + rvy * ny;

        // Only resolve if approaching
        if (velAlongNormal > 0) continue;

        const contactX = a.x + nx * a.radius;
        const contactY = a.y + ny * a.radius;

        const isMagnetic = this.clusterHasMagnetic(a) || this.clusterHasMagnetic(b);

        if (isMagnetic) {
          // PERFECTLY INELASTIC COLLISION (MAGNETIC COUPLER)
          // Strict Conservation of Momentum: v_cm = (mA*vA + mB*vB) / (mA + mB)
          const vcmX = (mA * a.vx + mB * b.vx) / totalM;
          const vcmY = (mA * a.vy + mB * b.vy) / totalM;
          const vcmMag = Math.hypot(vcmX, vcmY) / PX_PER_METER;

          const imp = Math.abs(velAlongNormal) * ((mA * mB) / totalM);

          // Merge clusters
          const newClusterId = a.clusterId || b.clusterId || `cluster_${++this.clusterCounter}`;
          const oldA = a.clusterId;
          const oldB = b.clusterId;
          a.clusterId = newClusterId;
          b.clusterId = newClusterId;
          for (const body of this.bodies) {
            if ((oldA && body.clusterId === oldA) || (oldB && body.clusterId === oldB)) {
              body.clusterId = newClusterId;
            }
          }
          this.setClusterVelocity(a, vcmX, vcmY);

          events.push({
            type: 'magnetic',
            x: contactX,
            y: contactY,
            impulse: imp,
            bodyAId: a.id,
            bodyBId: b.id,
            vCm: vcmMag,
            summary: `MAGNETIC LOCK (${mA}+${mB}=${totalM}kg) → v_cm = ${vcmMag.toFixed(1)} m/s`,
          });
        } else {
          // ELASTIC COLLISION (RUBBER RING)
          // Strict Conservation of Momentum AND Kinetic Energy (e = 1.0)
          const e = 1.0;
          const jImp = (-(1 + e) * velAlongNormal) / (1 / mA + 1 / mB);
          const impX = jImp * nx;
          const impY = jImp * ny;

          this.setClusterVelocity(a, a.vx - impX / mA, a.vy - impY / mA);
          this.setClusterVelocity(b, b.vx + impX / mB, b.vy + impY / mB);

          const vAMag = Math.hypot(a.vx, a.vy) / PX_PER_METER;
          const vBMag = Math.hypot(b.vx, b.vy) / PX_PER_METER;

          events.push({
            type: 'elastic',
            x: contactX,
            y: contactY,
            impulse: Math.abs(jImp),
            bodyAId: a.id,
            bodyBId: b.id,
            summary: `ELASTIC HIT (p & KE conserved) → v₁=${vAMag.toFixed(1)}, v₂=${vBMag.toFixed(1)} m/s`,
          });
        }
      }
    }
  }

  private checkCollectionBays(events: CollisionEvent[]): void {
    for (const bay of this.bays) {
      if (bay.occupiedBy) continue;
      for (const b of this.bodies) {
        if (b.collected) continue;
        if (b.kind !== 'crate' && b.kind !== 'heavy_crate') continue;

        const dist = Math.hypot(b.x - bay.x, b.y - bay.y);
        const speed = Math.hypot(b.vx, b.vy);
        const captureRadius = bay.size * 0.44;
        // Must be inside bay and not blasting through at high speed (e.g. oil overshoot)
        const maxCaptureSpeed = 195;
        if (dist <= captureRadius && speed <= maxCaptureSpeed) {
          b.collected = true;
          b.collectedBayId = bay.id;
          b.x = bay.x;
          b.y = bay.y;
          b.vx = 0;
          b.vy = 0;
          // Detach from any magnetic cluster so remaining bot can still move cleanly
          b.clusterId = null;
          bay.occupiedBy = b.id;

          events.push({
            type: 'bay',
            x: bay.x,
            y: bay.y,
            impulse: 350,
            bodyAId: b.id,
            summary: `CRATE DOCKED IN ${bay.id.toUpperCase()}!`,
          });
          break;
        }
      }
    }
  }
}
