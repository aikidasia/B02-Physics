import { GRID_SIZE, MATERIALS } from '../levels';
import type {
  LevelConfig,
  MaterialType,
  SnapEvent,
  TruckState,
  TrussBeam,
  TrussNode,
} from '../types';

const GRAVITY = 480; // px/s^2
const SUBSTEPS = 10;
const CONSTRAINT_ITERS = 16;
const DAMPING = 0.9982;
const FORCE_SCALE = 8200; // Converts per-substep axial correction into axial force units

export interface StepResult {
  snaps: SnapEvent[];
  peakStress: number;
  splashedNow: boolean;
  pierErodedNow: boolean;
}

export class TrussSolver {
  public nodes: TrussNode[] = [];
  public beams: TrussBeam[] = [];
  public truck: TruckState;
  public waterY = 0;
  public simTime = 0;
  public peakStress = 0;
  public snappedCount = 0;

  private level!: LevelConfig;
  private originX = 0;
  private deckY = 0;
  private leftRoadX = 0;
  private rightRoadX = 0;
  private wheelbase = 82;
  private nextNodeId = 1;
  private nextBeamId = 1;
  private nodeMap = new Map<number, TrussNode>();

  constructor() {
    this.truck = this.createDefaultTruck(0, 0);
  }

  private createDefaultTruck(x: number, y: number): TruckState {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      angle: 0,
      wheelAngle: 0,
      rearWheelX: x - this.wheelbase * 0.5,
      rearWheelY: y,
      frontWheelX: x + this.wheelbase * 0.5,
      frontWheelY: y,
      onRoad: true,
      inWater: false,
      splashed: false,
      reachedGoal: false,
      suspensionOffset: 0,
    };
  }

  public initLevel(level: LevelConfig, originX: number, deckY: number): void {
    this.level = level;
    this.originX = originX;
    this.deckY = deckY;
    this.leftRoadX = originX;
    this.rightRoadX = originX + level.spanUnits * GRID_SIZE;
    this.wheelbase = level.truckType === 'heavy' ? 96 : 80;
    this.nodes = [];
    this.beams = [];
    this.nodeMap.clear();
    this.nextNodeId = 1;
    this.nextBeamId = 1;
    this.simTime = 0;
    this.peakStress = 0;
    this.snappedCount = 0;
    this.waterY = deckY + level.waterBaseGy * GRID_SIZE;

    for (const a of level.anchors) {
      this.addNodeGrid(a.gx, a.gy, true, true, Boolean(a.isPier), a.pierIntegrityMax ?? 100);
    }

    this.resetSimulationState();
  }

  public gridToWorld(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.originX + gx * GRID_SIZE,
      y: this.deckY + gy * GRID_SIZE,
    };
  }

  public worldToGrid(wx: number, wy: number): { gx: number; gy: number } {
    const gx = Math.round((wx - this.originX) / GRID_SIZE);
    const gy = Math.round((wy - this.deckY) / GRID_SIZE);
    return { gx, gy };
  }

  public findNodeAtGrid(gx: number, gy: number): TrussNode | undefined {
    return this.nodes.find((n) => n.gx === gx && n.gy === gy);
  }

  public findNodeNear(wx: number, wy: number, radius: number): TrussNode | undefined {
    let best: TrussNode | undefined;
    let bestDist = radius;
    for (const n of this.nodes) {
      const d = Math.hypot(n.x - wx, n.y - wy);
      if (d <= bestDist) {
        bestDist = d;
        best = n;
      }
    }
    return best;
  }

  public addNodeGrid(
    gx: number,
    gy: number,
    pinned = false,
    isAnchor = false,
    isPier = false,
    pierIntegrityMax = 100
  ): TrussNode {
    const existing = this.findNodeAtGrid(gx, gy);
    if (existing) return existing;
    const pos = this.gridToWorld(gx, gy);
    const node: TrussNode = {
      id: this.nextNodeId++,
      x: pos.x,
      y: pos.y,
      oldX: pos.x,
      oldY: pos.y,
      initX: pos.x,
      initY: pos.y,
      gx,
      gy,
      pinned,
      isAnchor,
      isPier,
      pierIntegrity: pierIntegrityMax,
      pierIntegrityMax,
      eroded: false,
      mass: 1,
      invMass: pinned ? 0 : 1,
    };
    this.nodes.push(node);
    this.nodeMap.set(node.id, node);
    return node;
  }

  public findBeamBetween(idA: number, idB: number): TrussBeam | undefined {
    return this.beams.find(
      (b) => (b.nodeA === idA && b.nodeB === idB) || (b.nodeA === idB && b.nodeB === idA)
    );
  }

  public addBeam(nodeAId: number, nodeBId: number, material: MaterialType): TrussBeam | null {
    if (nodeAId === nodeBId) return null;
    if (this.findBeamBetween(nodeAId, nodeBId)) return null;
    const a = this.nodeMap.get(nodeAId);
    const b = this.nodeMap.get(nodeBId);
    if (!a || !b) return null;

    const restLength = Math.hypot(b.initX - a.initX, b.initY - a.initY);
    const lengthUnits = restLength / GRID_SIZE;
    const spec = MATERIALS[material];
    if (lengthUnits > spec.maxLengthUnits + 0.08) return null;

    const beam: TrussBeam = {
      id: this.nextBeamId++,
      nodeA: nodeAId,
      nodeB: nodeBId,
      material,
      restLength,
      lengthUnits,
      cost: Math.round(lengthUnits * spec.costPerUnit),
      weightKg: Math.round(lengthUnits * spec.weightPerUnit),
      stiffness: spec.stiffness,
      maxTension: spec.maxTension,
      maxCompression: spec.maxCompression,
      broken: false,
      stress: 0,
      peakStress: 0,
      snapTime: 0,
    };
    this.beams.push(beam);
    this.recomputeMasses();
    return beam;
  }

  public removeBeam(beamId: number): TrussBeam | null {
    const idx = this.beams.findIndex((b) => b.id === beamId);
    if (idx === -1) return null;
    const [removed] = this.beams.splice(idx, 1);
    this.pruneOrphanNodes();
    this.recomputeMasses();
    return removed;
  }

  public removeNode(nodeId: number): boolean {
    const node = this.nodeMap.get(nodeId);
    if (!node || node.isAnchor) return false;
    this.beams = this.beams.filter((b) => b.nodeA !== nodeId && b.nodeB !== nodeId);
    this.pruneOrphanNodes();
    this.recomputeMasses();
    return true;
  }

  public clearNonAnchorStructure(): void {
    this.beams = [];
    this.nodes = this.nodes.filter((n) => n.isAnchor);
    this.nodeMap.clear();
    for (const n of this.nodes) this.nodeMap.set(n.id, n);
    this.recomputeMasses();
  }

  public pruneOrphanNodes(): void {
    const used = new Set<number>();
    for (const b of this.beams) {
      used.add(b.nodeA);
      used.add(b.nodeB);
    }
    this.nodes = this.nodes.filter((n) => n.isAnchor || used.has(n.id));
    this.nodeMap.clear();
    for (const n of this.nodes) this.nodeMap.set(n.id, n);
  }

  public getBudgetUsed(): number {
    let total = 0;
    for (const b of this.beams) total += b.cost;
    return total;
  }

  public getWeightUsedKg(): number {
    let total = 0;
    for (const b of this.beams) total += b.weightKg;
    return total;
  }

  public recomputeMasses(): void {
    for (const n of this.nodes) {
      n.mass = 0.55;
    }
    for (const b of this.beams) {
      const a = this.nodeMap.get(b.nodeA);
      const bn = this.nodeMap.get(b.nodeB);
      const halfMass = (b.weightKg / 120) * 0.5;
      if (a) a.mass += halfMass;
      if (bn) bn.mass += halfMass;
    }
    for (const n of this.nodes) {
      const isPinned = n.pinned && !n.eroded;
      n.invMass = isPinned ? 0 : 1 / Math.max(0.5, n.mass);
    }
  }

  public resetSimulationState(): void {
    this.simTime = 0;
    this.peakStress = 0;
    this.snappedCount = 0;
    this.waterY = this.deckY + this.level.waterBaseGy * GRID_SIZE;

    for (const n of this.nodes) {
      n.x = n.initX;
      n.y = n.initY;
      n.oldX = n.initX;
      n.oldY = n.initY;
      n.eroded = false;
      n.pierIntegrity = n.pierIntegrityMax;
    }
    for (const b of this.beams) {
      b.broken = false;
      b.stress = 0;
      b.peakStress = 0;
      b.snapTime = 0;
    }
    this.recomputeMasses();

    const startX = this.leftRoadX - 96;
    this.truck = this.createDefaultTruck(startX, this.deckY);
  }

  public getNode(id: number): TrussNode | undefined {
    return this.nodeMap.get(id);
  }

  /** Find road surface Y at a given world X, plus the supporting beam (if on bridge) and barycentric t. */
  private sampleRoadSurface(
    wx: number,
    refY: number
  ): { y: number; beam: TrussBeam | null; t: number } | null {
    // Left cliff approach
    if (wx <= this.leftRoadX + 4) {
      if (refY <= this.deckY + 34) {
        return { y: this.deckY, beam: null, t: 0 };
      }
    }
    // Right cliff landing
    if (wx >= this.rightRoadX - 4) {
      if (refY <= this.deckY + 38) {
        return { y: this.deckY, beam: null, t: 1 };
      }
    }

    let best: { y: number; beam: TrussBeam; t: number } | null = null;
    let bestDist = 42; // generous snap window for deformed deck

    for (const b of this.beams) {
      if (b.broken || b.material !== 'road') continue;
      const a = this.nodeMap.get(b.nodeA);
      const bn = this.nodeMap.get(b.nodeB);
      if (!a || !bn) continue;

      const minX = Math.min(a.x, bn.x) - 3;
      const maxX = Math.max(a.x, bn.x) + 3;
      if (wx < minX || wx > maxX) continue;

      const dx = bn.x - a.x;
      if (Math.abs(dx) < 1e-3) continue;
      const rawT = (wx - a.x) / dx;
      const t = Math.max(0, Math.min(1, rawT));
      const surfY = a.y + (bn.y - a.y) * t;
      const dy = surfY - refY;
      // Wheel can ride on surface slightly above or below its previous height
      if (dy >= -28 && dy <= bestDist) {
        bestDist = dy;
        best = { y: surfY, beam: b, t };
      }
    }
    return best;
  }

  public step(dt: number): StepResult {
    const clampedDt = Math.min(dt, 1 / 30);
    const subDt = clampedDt / SUBSTEPS;
    const subDtSq = subDt * subDt;
    const snaps: SnapEvent[] = [];
    let splashedNow = false;
    let pierErodedNow = false;

    this.simTime += clampedDt;

    // 1. Rising floodwaters during Load Test
    const minWaterY = this.deckY + this.level.waterMaxGy * GRID_SIZE;
    if (this.waterY > minWaterY) {
      this.waterY = Math.max(
        minWaterY,
        this.waterY - this.level.waterRiseRate * GRID_SIZE * clampedDt
      );
    }

    // Track per-beam accumulated axial correction across substeps
    const beamAccum = new Float32Array(this.beams.length);

    for (let s = 0; s < SUBSTEPS; s++) {
      // A. Verlet integration for nodes
      for (const n of this.nodes) {
        if (n.isPier && !n.eroded) {
          // If floodwater rises near or over the pier cap, rushing currents erode it!
          if (this.waterY <= n.y + 32) {
            const depthFactor = Math.min(2.2, 0.7 + (n.y + 32 - this.waterY) / 48);
            n.pierIntegrity = Math.max(0, n.pierIntegrity - 18 * depthFactor * subDt);
            if (n.pierIntegrity <= 0) {
              n.eroded = true;
              n.invMass = 1 / Math.max(0.6, n.mass);
              pierErodedNow = true;
            }
          }
        }

        if (n.invMass === 0) {
          n.x = n.initX;
          n.y = n.initY;
          n.oldX = n.initX;
          n.oldY = n.initY;
          continue;
        }

        const vx = (n.x - n.oldX) * DAMPING;
        const vy = (n.y - n.oldY) * DAMPING;
        n.oldX = n.x;
        n.oldY = n.y;

        let ax = 0;
        let ay = GRAVITY;

        // Hydrodynamic current & drag if submerged in river
        if (n.y > this.waterY) {
          const subDepth = Math.min(1, (n.y - this.waterY) / 40);
          ax += this.level.riverCurrentSpeed * 4.5 * subDepth;
          ay -= GRAVITY * 0.45 * subDepth; // partial buoyancy
          // Heavy water drag
          n.x += vx * 0.88 + ax * subDtSq;
          n.y += vy * 0.86 + ay * subDtSq;
        } else {
          n.x += vx + ax * subDtSq;
          n.y += vy + ay * subDtSq;
        }
      }

      // B. Advance truck & apply wheel loads to road deck
      this.stepTruckSubstep(subDt, subDtSq);

      // C. Iterative axial constraint solver
      for (let iter = 0; iter < CONSTRAINT_ITERS; iter++) {
        for (let i = 0; i < this.beams.length; i++) {
          const b = this.beams[i];
          if (b.broken) continue;
          const a = this.nodeMap.get(b.nodeA);
          const bn = this.nodeMap.get(b.nodeB);
          if (!a || !bn) continue;

          const invSum = a.invMass + bn.invMass;
          if (invSum === 0) continue;

          const dx = bn.x - a.x;
          const dy = bn.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 1e-5) continue;

          const stretch = dist - b.restLength; // >0 tension, <0 compression
          const correction = (stretch / dist) * b.stiffness;
          const corrX = dx * correction;
          const corrY = dy * correction;

          const wA = a.invMass / invSum;
          const wB = bn.invMass / invSum;

          a.x += corrX * wA;
          a.y += corrY * wA;
          bn.x -= corrX * wB;
          bn.y -= corrY * wB;

          // Accumulate true elastic load proportional to displacement correction
          beamAccum[i] += stretch * b.stiffness;
        }
      }
    }

    // D. Compute smoothed signed stress & trigger instantaneous snapping if overloaded
    let framePeak = 0;
    for (let i = 0; i < this.beams.length; i++) {
      const b = this.beams[i];
      if (b.broken) continue;

      const avgCorrection = beamAccum[i] / SUBSTEPS;
      const axialForce = avgCorrection * FORCE_SCALE;
      const rawStress =
        axialForce >= 0
          ? axialForce / b.maxTension
          : axialForce / b.maxCompression; // negative for compression

      // Smooth heatmap slightly while keeping overload responsive
      b.stress = b.stress * 0.65 + rawStress * 0.35;
      const absStress = Math.abs(b.stress);
      if (absStress > b.peakStress) b.peakStress = absStress;
      if (absStress > framePeak) framePeak = absStress;
      if (absStress > this.peakStress) this.peakStress = absStress;

      // Grace period of 0.12s for initial static settle before snapping
      if (this.simTime > 0.12 && absStress >= 1.0) {
        b.broken = true;
        b.snapTime = this.simTime;
        this.snappedCount++;
        const a = this.nodeMap.get(b.nodeA);
        const bn = this.nodeMap.get(b.nodeB);
        if (a && bn) {
          snaps.push({
            beamId: b.id,
            material: b.material,
            x: (a.x + bn.x) * 0.5,
            y: (a.y + bn.y) * 0.5,
            ax: a.x,
            ay: a.y,
            bx: bn.x,
            by: bn.y,
            mode: b.stress >= 0 ? 'tension' : 'compression',
          });
        }
      }
    }

    // E. Check truck water splash
    if (!this.truck.splashed && this.truck.y > this.waterY + 12) {
      this.truck.splashed = true;
      this.truck.inWater = true;
      splashedNow = true;
    }

    return {
      snaps,
      peakStress: framePeak,
      splashedNow,
      pierErodedNow,
    };
  }

  private stepTruckSubstep(subDt: number, subDtSq: number): void {
    const tr = this.truck;
    if (tr.reachedGoal) {
      tr.vx *= 0.96;
      tr.x += tr.vx * subDt;
      return;
    }

    const halfBase = this.wheelbase * 0.5;
    const cosA = Math.cos(tr.angle);
    const sinA = Math.sin(tr.angle);

    // Current wheel world positions
    const rearX = tr.x - halfBase * cosA;
    const rearY = tr.y - halfBase * sinA;
    const frontX = tr.x + halfBase * cosA;
    const frontY = tr.y + halfBase * sinA;

    const rearHit = this.sampleRoadSurface(rearX, rearY);
    const frontHit = this.sampleRoadSurface(frontX, frontY);

    const hasSupport = Boolean(rearHit || frontHit);
    tr.onRoad = hasSupport;

    // Drive forward when wheels have traction
    if (hasSupport && !tr.inWater) {
      const targetSpeed = this.level.truckSpeed;
      tr.vx += (targetSpeed - tr.vx) * Math.min(1, 5.5 * subDt);
    } else if (tr.inWater) {
      tr.vx *= 0.985;
    }

    tr.x += tr.vx * subDt;
    tr.wheelAngle += (tr.vx * subDt) / 14;

    // Re-sample after horizontal move
    const nextRearX = tr.x - halfBase * Math.cos(tr.angle);
    const nextFrontX = tr.x + halfBase * Math.cos(tr.angle);
    const rHit2 = this.sampleRoadSurface(nextRearX, tr.y - halfBase * Math.sin(tr.angle));
    const fHit2 = this.sampleRoadSurface(nextFrontX, tr.y + halfBase * Math.sin(tr.angle));

    const axleLoad = this.level.truckMass * GRAVITY * 0.5;

    if (rHit2 && fHit2) {
      const midY = (rHit2.y + fHit2.y) * 0.5;
      const targetAngle = Math.atan2(fHit2.y - rHit2.y, Math.max(20, nextFrontX - nextRearX));
      tr.vy = (midY - tr.y) / Math.max(subDt, 1e-4) * 0.2;
      tr.y = tr.y * 0.4 + midY * 0.6;
      tr.angle = tr.angle * 0.7 + targetAngle * 0.3;
      tr.suspensionOffset = Math.sin(this.simTime * 18) * 1.1;

      this.applyWheelLoad(rHit2.beam, rHit2.t, axleLoad, subDtSq);
      this.applyWheelLoad(fHit2.beam, fHit2.t, axleLoad, subDtSq);
    } else if (rHit2 || fHit2) {
      // Only one axle supported — truck begins tipping into the gap!
      const hit = (rHit2 || fHit2)!;
      tr.vy += GRAVITY * 0.65 * subDt;
      tr.y += tr.vy * subDt;
      if (tr.y > hit.y + 8) tr.y = hit.y + 8;
      tr.angle += (rHit2 ? 1.45 : -1.45) * subDt;
      this.applyWheelLoad(hit.beam, hit.t, axleLoad * 1.15, subDtSq);
    } else {
      // Freefall into the river gorge
      if (tr.y > this.waterY) {
        tr.vy += GRAVITY * 0.25 * subDt;
        tr.vy *= 0.96;
        tr.vx += (this.level.riverCurrentSpeed * 0.5 - tr.vx) * subDt;
      } else {
        tr.vy += GRAVITY * subDt;
      }
      tr.y += tr.vy * subDt;
      tr.angle += 0.45 * subDt;
    }

    tr.rearWheelX = tr.x - halfBase * Math.cos(tr.angle);
    tr.rearWheelY = tr.y - halfBase * Math.sin(tr.angle);
    tr.frontWheelX = tr.x + halfBase * Math.cos(tr.angle);
    tr.frontWheelY = tr.y + halfBase * Math.sin(tr.angle);

    // Goal check: rear wheel safely onto right cliff road
    if (!tr.inWater && tr.rearWheelX >= this.rightRoadX + 28) {
      tr.reachedGoal = true;
    }
  }

  private applyWheelLoad(
    beam: TrussBeam | null,
    t: number,
    loadForce: number,
    subDtSq: number
  ): void {
    if (!beam || beam.broken) return;
    const a = this.nodeMap.get(beam.nodeA);
    const b = this.nodeMap.get(beam.nodeB);
    if (!a || !b) return;
    const wA = 1 - t;
    const wB = t;
    if (a.invMass > 0) a.y += loadForce * wA * a.invMass * subDtSq;
    if (b.invMass > 0) b.y += loadForce * wB * b.invMass * subDtSq;
  }
}
