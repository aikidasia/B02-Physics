import { MATERIALS } from './materials';
import {
  CellKind,
  IrRaySegment,
  LevelDef,
  MaterialType,
  SimCell,
  ZoneStatus,
} from './types';

const TEMP_COLD = -25;
const TEMP_HOT = 45;
const TEMP_HEATER = 45;
const COND_SCALE = 1.65;
const CONV_SCALE = 1.55;
const BASE_IR_POWER = 64;
const FLARE_MULTIPLIER = 2.6;

export class ThermalSim {
  public level: LevelDef;
  public cells: SimCell[][] = [];
  public irRays: IrRaySegment[] = [];
  public creditsSpent: number = 0;
  public simTime: number = 0;
  public flareActive: boolean = false;
  public flareIntensity: number = 0; // 0..1 smooth blend
  public testRunning: boolean = false;
  public testElapsed: number = 0;
  public testDuration: number = 6.0;
  public stableHoldTime: number = 0;
  public won: boolean = false;

  constructor(level: LevelDef) {
    this.level = level;
    this.reset(level);
  }

  public reset(level?: LevelDef): void {
    if (level) this.level = level;
    this.cells = [];
    this.irRays = [];
    this.creditsSpent = 0;
    this.simTime = 0;
    this.flareActive = false;
    this.flareIntensity = 0;
    this.testRunning = false;
    this.testElapsed = 0;
    this.stableHoldTime = 0;
    this.won = false;

    const startRoomTemp =
      this.level.biome === 'arctic'
        ? 12
        : this.level.biome === 'desert'
        ? 42
        : 20;

    for (let r = 0; r < this.level.rows; r++) {
      const rowArr: SimCell[] = [];
      const line = this.level.layout[r] || '';
      for (let c = 0; c < this.level.cols; c++) {
        const ch = line[c] || 'C';
        let kind: CellKind = 'OUTSIDE_COLD';
        let material: MaterialType = 'EMPTY';
        let zoneId: string | null = null;
        let absorber = false;
        let temp = startRoomTemp;

        switch (ch) {
          case 'C':
            kind = 'OUTSIDE_COLD';
            temp = TEMP_COLD;
            break;
          case 'H':
            kind = 'OUTSIDE_HOT';
            temp = TEMP_HOT;
            break;
          case '#':
            kind = 'WOOD_FRAME';
            temp = startRoomTemp;
            break;
          case 'G':
            kind = 'GLASS';
            temp = TEMP_HOT;
            break;
          case 'S':
            kind = 'HEATER';
            zoneId = 'A';
            temp = TEMP_HEATER;
            break;
          case 'A':
            kind = 'ROOM';
            zoneId = 'A';
            temp = startRoomTemp;
            break;
          case 'B':
            kind = 'ROOM';
            zoneId = 'B';
            temp = startRoomTemp;
            break;
          case 'K':
            kind = 'ROOM';
            zoneId = 'A';
            absorber = true;
            temp = 65;
            break;
          case 'Q':
            kind = 'ROOM';
            zoneId = 'B';
            absorber = true;
            temp = 65;
            break;
          case '.':
            kind = 'SLOT';
            material = 'EMPTY';
            break;
          case 'm':
            kind = 'SLOT';
            material = 'METAL';
            break;
          case 'i':
            kind = 'SLOT';
            material = 'INSULATION';
            break;
          case 'v':
            kind = 'SLOT';
            material = 'VENT';
            break;
          case 'f':
            kind = 'SLOT';
            material = 'FOIL';
            break;
          default:
            kind = 'OUTSIDE_COLD';
            temp = TEMP_COLD;
        }

        if (kind === 'SLOT') {
          this.creditsSpent += MATERIALS[material].cost;
        }

        rowArr.push({
          col: c,
          row: r,
          kind,
          material,
          zoneId,
          absorber,
          temp,
          prevTemp: temp,
          condFluxX: 0,
          condFluxY: 0,
          convFluxY: 0,
          irHit: 0,
          irReflected: false,
        });
      }
      this.cells.push(rowArr);
    }

    // Warm-up a little so initial heat leaks are immediately visible on frame 1
    this.step(1.5, false);
  }

  public getCreditsLeft(): number {
    return this.level.budget - this.creditsSpent;
  }

  public canPlace(col: number, row: number, mat: MaterialType): boolean {
    const cell = this.getCell(col, row);
    if (!cell || cell.kind !== 'SLOT') return false;
    if (cell.material === mat) return false;
    const delta = MATERIALS[mat].cost - MATERIALS[cell.material].cost;
    return this.creditsSpent + delta <= this.level.budget;
  }

  public placeMaterial(col: number, row: number, mat: MaterialType): boolean {
    const cell = this.getCell(col, row);
    if (!cell || cell.kind !== 'SLOT') return false;
    if (cell.material === mat) return false;
    const delta = MATERIALS[mat].cost - MATERIALS[cell.material].cost;
    if (this.creditsSpent + delta > this.level.budget) return false;

    cell.material = mat;
    this.creditsSpent += delta;
    this.stableHoldTime = 0;
    return true;
  }

  public getCell(col: number, row: number): SimCell | null {
    if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) {
      return null;
    }
    return this.cells[row][col];
  }

  public startTest(): void {
    this.testRunning = true;
    this.testElapsed = 0;
    this.stableHoldTime = 0;
  }

  public stopTest(): void {
    this.testRunning = false;
    this.testElapsed = 0;
    this.flareActive = false;
  }

  public step(dtSeconds: number, allowWinCheck: boolean = true): void {
    const subSteps = Math.max(1, Math.ceil(dtSeconds / 0.04));
    const subDt = dtSeconds / subSteps;

    for (let s = 0; s < subSteps; s++) {
      this.simTime += subDt;
      this.updateFlare(subDt);
      this.subStepPhysics(subDt);

      if (allowWinCheck && !this.won) {
        const statuses = this.getZoneStatuses();
        const allOk = statuses.every((z) => z.inRange);

        if (this.testRunning) {
          this.testElapsed += subDt;
          if (allOk) {
            this.stableHoldTime += subDt;
          } else {
            this.stableHoldTime = Math.max(0, this.stableHoldTime - subDt * 0.5);
          }
          if (this.testElapsed >= this.testDuration) {
            if (allOk && this.stableHoldTime >= this.testDuration * 0.65) {
              this.won = true;
              this.testRunning = false;
            } else {
              // Keep test finished without winning so player sees what failed
              this.testRunning = false;
              this.testElapsed = 0;
              this.flareActive = false;
            }
          }
        } else if (!this.level.hasSolarFlare) {
          // Non-flare levels can also auto-complete after 3.2s of steady in-range stability
          if (allOk) {
            this.stableHoldTime += subDt;
            if (this.stableHoldTime >= 3.2) {
              this.won = true;
            }
          } else {
            this.stableHoldTime = 0;
          }
        }
      }
    }
  }

  private updateFlare(dt: number): void {
    if (!this.level.hasSolarFlare) {
      this.flareActive = false;
      this.flareIntensity = 0;
      return;
    }

    if (this.testRunning) {
      // During test on flare levels, trigger a guaranteed Solar Flare from t=1.5s to t=4.8s
      this.flareActive = this.testElapsed >= 1.5 && this.testElapsed <= 4.8;
    } else {
      // Periodic ambient solar flare every 14s (active for 4.5s)
      const phase = this.simTime % 14.0;
      this.flareActive = phase >= 7.5 && phase <= 12.0;
    }

    const target = this.flareActive ? 1 : 0;
    this.flareIntensity += (target - this.flareIntensity) * Math.min(1, dt * 4.5);
  }

  private getConductivity(c: SimCell): number {
    switch (c.kind) {
      case 'OUTSIDE_COLD':
      case 'OUTSIDE_HOT':
        return 0.85;
      case 'WOOD_FRAME':
        return 0.032;
      case 'GLASS':
        return 0.055;
      case 'HEATER':
        return 0.55;
      case 'ROOM':
        return 0.34;
      case 'SLOT':
        return MATERIALS[c.material].conductivity;
    }
  }

  private isAirPermeable(c: SimCell): boolean {
    if (c.kind === 'ROOM' || c.kind === 'HEATER') return true;
    if (c.kind === 'SLOT') {
      return c.material === 'EMPTY' || c.material === 'VENT';
    }
    return false;
  }

  private isExterior(c: SimCell): boolean {
    return c.kind === 'OUTSIDE_COLD' || c.kind === 'OUTSIDE_HOT';
  }

  private subStepPhysics(dt: number): void {
    const rows = this.level.rows;
    const cols = this.level.cols;
    const deltaT: number[][] = Array.from({ length: rows }, () =>
      new Array(cols).fill(0)
    );

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this.cells[r][c];
        cell.prevTemp = cell.temp;
        cell.condFluxX = 0;
        cell.condFluxY = 0;
        cell.convFluxY = 0;
        cell.irHit = 0;
        cell.irReflected = false;
      }
    }

    // 1. Conduction & Convection between adjacent cells
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = this.cells[r][c];

        // Right neighbor (c + 1, r)
        if (c + 1 < cols) {
          const b = this.cells[r][c + 1];
          const kA = this.getConductivity(a);
          const kB = this.getConductivity(b);
          const kEff = (2 * kA * kB) / (kA + kB + 1e-6);
          let flux = kEff * (a.temp - b.temp) * COND_SCALE;

          // Horizontal air circulation / exterior drafts
          const airA = this.isAirPermeable(a);
          const airB = this.isAirPermeable(b);
          if (airA && airB) {
            const sideCoeff =
              (a.kind === 'SLOT' && a.material === 'VENT') ||
              (b.kind === 'SLOT' && b.material === 'VENT')
                ? 0.65
                : 0.55;
            flux += sideCoeff * (a.temp - b.temp);
          } else if (
            (this.isExterior(a) && b.kind === 'SLOT' && (b.material === 'EMPTY' || b.material === 'VENT')) ||
            (this.isExterior(b) && a.kind === 'SLOT' && (a.material === 'EMPTY' || a.material === 'VENT'))
          ) {
            // Freezing or hot wind blowing straight through an unsealed hole/vent!
            flux += 1.45 * (a.temp - b.temp);
          }

          a.condFluxX = flux;
          deltaT[r][c] -= flux * dt;
          deltaT[r][c + 1] += flux * dt;
        }

        // Bottom neighbor (c, r + 1)
        if (r + 1 < rows) {
          const b = this.cells[r + 1][c]; // b is BELOW a
          const kA = this.getConductivity(a);
          const kB = this.getConductivity(b);
          const kEff = (2 * kA * kB) / (kA + kB + 1e-6);
          const condFlux = kEff * (a.temp - b.temp) * COND_SCALE;

          a.condFluxY = condFlux;
          deltaT[r][c] -= condFlux * dt;
          deltaT[r + 1][c] += condFlux * dt;

          // Buoyant Convection: warm air rises from b (below) into a (above)!
          const airA = this.isAirPermeable(a);
          const airB = this.isAirPermeable(b);
          if (airA && airB) {
            const isVent =
              (a.kind === 'SLOT' && a.material === 'VENT') ||
              (b.kind === 'SLOT' && b.material === 'VENT');
            const diffUp = b.temp - a.temp;
            if (diffUp > 0) {
              const upCoeff = isVent ? 2.1 : 1.05;
              const convFlux = upCoeff * diffUp * CONV_SCALE;
              a.convFluxY += convFlux;
              b.convFluxY += convFlux;
              deltaT[r][c] += convFlux * dt;
              deltaT[r + 1][c] -= convFlux * dt;
            } else {
              // Gentle mixing downward
              const mixFlux = (isVent ? 0.35 : 0.25) * diffUp;
              deltaT[r][c] += mixFlux * dt;
              deltaT[r + 1][c] -= mixFlux * dt;
            }
          } else if (
            (this.isExterior(a) && b.kind === 'SLOT' && (b.material === 'EMPTY' || b.material === 'VENT')) ||
            (this.isExterior(b) && a.kind === 'SLOT' && (a.material === 'EMPTY' || a.material === 'VENT'))
          ) {
            const draft = 1.35 * (a.temp - b.temp);
            deltaT[r][c] -= draft * dt;
            deltaT[r + 1][c] += draft * dt;
          }
        }
      }
    }

    // 2. Infrared Radiation Raycasting
    this.irRays = [];
    const irMult = 1 + this.flareIntensity * (FLARE_MULTIPLIER - 1);
    const baseRayEnergy = BASE_IR_POWER * irMult;

    for (const emitter of this.level.irEmitters) {
      let cx = emitter.col;
      let cy = emitter.row;
      let energy = baseRayEnergy;
      let steps = 0;

      while (steps < 16 && energy > 2) {
        const nx = cx + emitter.dx;
        const ny = cy + emitter.dy;
        const target = this.getCell(nx, ny);
        if (!target) break;

        if (target.kind === 'OUTSIDE_HOT' || target.kind === 'OUTSIDE_COLD') {
          this.irRays.push({
            x0: cx,
            y0: cy,
            x1: nx,
            y1: ny,
            reflected: false,
            intensity: energy / BASE_IR_POWER,
          });
          cx = nx;
          cy = ny;
          steps++;
          continue;
        }

        if (target.kind === 'GLASS') {
          this.irRays.push({
            x0: cx,
            y0: cy,
            x1: nx,
            y1: ny,
            reflected: false,
            intensity: energy / BASE_IR_POWER,
          });
          deltaT[ny][nx] += energy * 0.06 * dt;
          energy *= 0.92;
          cx = nx;
          cy = ny;
          steps++;
          continue;
        }

        if (target.kind === 'ROOM') {
          this.irRays.push({
            x0: cx,
            y0: cy,
            x1: nx,
            y1: ny,
            reflected: false,
            intensity: energy / BASE_IR_POWER,
          });
          const absFrac = target.absorber ? 0.58 : 0.42;
          deltaT[ny][nx] += energy * absFrac * dt;
          target.irHit += energy * absFrac;
          energy *= 1 - absFrac * 0.65;
          cx = nx;
          cy = ny;
          steps++;
          continue;
        }

        if (target.kind === 'SLOT') {
          const spec = MATERIALS[target.material];
          this.irRays.push({
            x0: cx,
            y0: cy,
            x1: nx,
            y1: ny,
            reflected: false,
            intensity: energy / BASE_IR_POWER,
          });

          if (target.material === 'FOIL') {
            // Bounce IR beam right back!
            target.irReflected = true;
            deltaT[ny][nx] += energy * spec.irAbsorb * dt;
            this.irRays.push({
              x0: nx,
              y0: ny,
              x1: cx,
              y1: cy,
              reflected: true,
              intensity: (energy * spec.irReflect) / BASE_IR_POWER,
            });
            break;
          }

          deltaT[ny][nx] += energy * spec.irAbsorb * dt;
          target.irHit += energy * spec.irAbsorb;

          if (spec.irTransmit > 0.1) {
            energy *= spec.irTransmit;
            cx = nx;
            cy = ny;
            steps++;
            continue;
          }
          break;
        }

        // WOOD_FRAME or HEATER stops beam
        this.irRays.push({
          x0: cx,
          y0: cy,
          x1: nx,
          y1: ny,
          reflected: false,
          intensity: energy / BASE_IR_POWER,
        });
        deltaT[ny][nx] += energy * 0.16 * dt;
        break;
      }
    }

    // 3. Apply temperature updates, heaters, and radiative heat-trapping bonus for Foil
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = this.cells[r][c];
        if (cell.kind === 'OUTSIDE_COLD') {
          cell.temp = TEMP_COLD;
          continue;
        }
        if (cell.kind === 'OUTSIDE_HOT') {
          cell.temp = TEMP_HOT;
          continue;
        }

        let nextT = cell.temp + deltaT[r][c];

        if (cell.kind === 'HEATER') {
          // Steady cozy stove output
          nextT += (TEMP_HEATER - nextT) * Math.min(1, 5.5 * dt);
        }

        // Passive radiative loss on very hot solar absorbers (reduced strongly if neighboring Foil reflects IR back!)
        if (cell.absorber && nextT > 48) {
          let foilNeighbors = 0;
          const dirs = [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ];
          for (const [dc, dr] of dirs) {
            const nb = this.getCell(c + dc, r + dr);
            if (nb && nb.kind === 'SLOT' && nb.material === 'FOIL') {
              foilNeighbors++;
            }
          }
          const trapFactor = Math.max(0.28, 1.0 - foilNeighbors * 0.36);
          nextT -= (nextT - 45) * 0.14 * trapFactor * dt;
        }

        // Gentle ambient stabilization for normal desert shaded rooms (represents thermal mass / shade)
        if (this.level.biome === 'desert' && cell.kind === 'ROOM' && !cell.absorber) {
          nextT += (32 - nextT) * 0.22 * dt;
        }

        cell.temp = Math.max(-35, Math.min(220, nextT));
      }
    }
  }

  public getZoneStatuses(): ZoneStatus[] {
    return this.level.zones.map((z) => {
      let sum = 0;
      let count = 0;
      for (let r = 0; r < this.level.rows; r++) {
        for (let c = 0; c < this.level.cols; c++) {
          const cell = this.cells[r][c];
          if (cell.zoneId === z.id && cell.kind === 'ROOM') {
            sum += cell.temp;
            count++;
          }
        }
      }
      const avg = count > 0 ? sum / count : 20;
      const tooCold = z.minTemp !== null && avg < z.minTemp;
      const tooHot = z.maxTemp !== null && avg > z.maxTemp;
      return {
        id: z.id,
        label: z.label,
        avgTemp: avg,
        minTemp: z.minTemp,
        maxTemp: z.maxTemp,
        inRange: !tooCold && !tooHot,
        tooCold,
        tooHot,
      };
    });
  }

  public computeStars(): number {
    const left = this.getCreditsLeft();
    if (left >= this.level.threeStarBudgetLeft) return 3;
    if (left >= this.level.twoStarBudgetLeft) return 2;
    return 1;
  }
}
