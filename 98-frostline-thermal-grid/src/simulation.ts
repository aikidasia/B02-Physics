import {
  CottageState,
  GridCoord,
  PipeJoint,
  RobotState,
  RockType,
  ScreenState,
  SimEvent,
  SimSnapshot,
  ThermalRegime,
  ValveLevel,
} from './types';

export const GRID_COLS = 12;
export const GRID_ROWS = 5;
export const DAY_DURATION_SEC = 36;
export const MAX_DAYS = 5;

const VALVE_WEIGHTS: Record<ValveLevel, number> = {
  eco: 0.55,
  normal: 1.0,
  boost: 1.55,
};

const VALVE_ORDER: ValveLevel[] = ['eco', 'normal', 'boost'];

interface DaySchedule {
  baseTempC: number;
  snapTempC: number;
  label: string;
  snapLabel: string;
  windBonusKW: number;
}

const DAY_SCHEDULE: DaySchedule[] = [
  { baseTempC: -6, snapTempC: -13, label: 'CALM SNOW', snapLabel: 'FROST GUST', windBonusKW: 0 },
  { baseTempC: -11, snapTempC: -20, label: 'BRISK WIND', snapLabel: 'COLD SNAP', windBonusKW: 1.5 },
  { baseTempC: -15, snapTempC: -25, label: 'SNOW SQUALL', snapLabel: 'BLIZZARD', windBonusKW: 2.8 },
  { baseTempC: -19, snapTempC: -30, label: 'ARCTIC FRONT', snapLabel: 'POLAR VORTEX', windBonusKW: 3.5 },
  { baseTempC: -22, snapTempC: -34, label: 'DEEP WINTER', snapLabel: 'DEEP FREEZE', windBonusKW: 4.0 },
];

export class ThermalSimulation {
  public screen: ScreenState = 'title';
  public day = 1;
  public dayProgress = 0;
  public elapsed = 0;
  public ambientTempC = -6;
  public weatherLabel = 'CALM SNOW';
  public coldSnapActive = false;

  public pumpFlow = 0.78; // 0.45 .. 1.0
  public overclock = false;
  public pressure = 1.0; // 0.25 .. 1.0
  public cop = 4.3;
  public regime: ThermalRegime = 'latent';

  public gridLoadKW = 13.5;
  public renewableCapKW = 20.5;
  public gridStress = 0; // 0 .. 1 (1 = brownout fail)
  public wear = 0; // 0 .. 100

  public score = 0;
  public leaksRepaired = 0;
  public failReason = '';
  public avgCopAccum = 4.2;
  private copSamples = 0;

  public cottages: CottageState[] = [];
  public joints: PipeJoint[] = [];
  public rockGrid: RockType[][] = [];
  public robot!: RobotState;

  private tremorTimer = 11.5;
  private alertCooldown = 0;
  private coldSnapNotifiedDay = 0;
  private rngState = 1337;

  constructor() {
    this.reset('title');
  }

  private nextRand(): number {
    this.rngState = (this.rngState * 1664525 + 1013904223) >>> 0;
    return this.rngState / 4294967296;
  }

  public reset(screen: ScreenState = 'playing'): void {
    this.screen = screen;
    this.day = 1;
    this.dayProgress = 0;
    this.elapsed = 0;
    this.ambientTempC = -6;
    this.weatherLabel = 'CALM SNOW';
    this.coldSnapActive = false;

    this.pumpFlow = 0.78;
    this.overclock = false;
    this.pressure = 1.0;
    this.cop = 4.35;
    this.regime = 'latent';

    this.gridLoadKW = 13.2;
    this.renewableCapKW = 20.5;
    this.gridStress = 0;
    this.wear = 0;

    this.score = 0;
    this.leaksRepaired = 0;
    this.failReason = '';
    this.avgCopAccum = 4.3;
    this.copSamples = 1;

    this.tremorTimer = 11.5;
    this.alertCooldown = 0;
    this.coldSnapNotifiedDay = 0;
    this.rngState = 1337;

    this.cottages = [
      { id: 0, name: 'Birch', normX: 0.20, tempC: 20.8, targetC: 20, valve: 'normal', heatInKW: 14, freezeTimer: 0 },
      { id: 1, name: 'Pine', normX: 0.39, tempC: 21.1, targetC: 20, valve: 'normal', heatInKW: 14, freezeTimer: 0 },
      { id: 2, name: 'Fjord', normX: 0.61, tempC: 20.6, targetC: 20, valve: 'normal', heatInKW: 14, freezeTimer: 0 },
      { id: 3, name: 'Aurora', normX: 0.80, tempC: 20.4, targetC: 20, valve: 'normal', heatInKW: 14, freezeTimer: 0 },
    ];

    this.joints = [
      { id: 0, label: 'Birch Riser', col: 2, row: 0.55, branchCottage: 0, leaking: false, repairProgress: 0 },
      { id: 1, label: 'Pine Riser', col: 4, row: 0.55, branchCottage: 1, leaking: false, repairProgress: 0 },
      { id: 2, label: 'Fjord Riser', col: 7, row: 0.55, branchCottage: 2, leaking: false, repairProgress: 0 },
      { id: 3, label: 'Aurora Riser', col: 9, row: 0.55, branchCottage: 3, leaking: false, repairProgress: 0 },
      { id: 4, label: 'West Evap', col: 3, row: 3, branchCottage: -1, leaking: false, repairProgress: 0 },
      { id: 5, label: 'East Evap', col: 8, row: 3, branchCottage: -1, leaking: false, repairProgress: 0 },
    ];

    this.buildRockGrid();

    this.robot = {
      col: 4.35,
      row: 2.0,
      targetCol: null,
      targetRow: null,
      facing: 1,
      clampingJointId: null,
      sonarCooldown: 0,
      sonarRevealTimer: 0,
      sonarWaveRadius: 0,
      sonarPath: [],
    };
  }

  private buildRockGrid(): void {
    this.rockGrid = [];
    for (let r = 0; r < GRID_ROWS; r++) {
      const row: RockType[] = [];
      for (let c = 0; c < GRID_COLS; c++) {
        row.push('soft');
      }
      this.rockGrid.push(row);
    }

    // Mark pipe corridors as fast maintenance tunnels
    for (let c = 2; c <= 9; c++) {
      this.rockGrid[0][c] = 'pipe';
      this.rockGrid[3][c] = 'pipe';
      this.rockGrid[4][c] = 'pipe';
    }
    for (const c of [2, 4, 5, 6, 7, 9]) {
      this.rockGrid[1][c] = 'pipe';
    }
    for (const c of [3, 5, 6, 8]) {
      this.rockGrid[2][c] = 'pipe';
    }

    // Place dense granite veins off the main pipe corridors
    const graniteCells: [number, number][] = [
      [1, 0], [1, 1], [2, 1], [2, 2], [1, 3],
      [2, 4], [2, 7], [1, 8], [2, 9], [2, 10],
      [1, 10], [1, 11], [3, 1], [3, 10], [4, 1],
    ];
    for (const [r, c] of graniteCells) {
      if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
        this.rockGrid[r][c] = 'granite';
      }
    }
  }

  public cycleValve(cottageId: number): ValveLevel {
    const cottage = this.cottages[cottageId];
    if (!cottage) return 'normal';
    const idx = VALVE_ORDER.indexOf(cottage.valve);
    cottage.valve = VALVE_ORDER[(idx + 1) % VALVE_ORDER.length];
    return cottage.valve;
  }

  public adjustPumpFlow(delta: number): number {
    this.pumpFlow = Math.max(0.45, Math.min(1.0, Math.round((this.pumpFlow + delta) * 100) / 100));
    return this.pumpFlow;
  }

  public toggleOverclock(): boolean {
    this.overclock = !this.overclock;
    return this.overclock;
  }

  public setRobotTarget(col: number, row: number): void {
    this.robot.targetCol = Math.max(0.4, Math.min(GRID_COLS - 0.4, col));
    this.robot.targetRow = Math.max(0.3, Math.min(GRID_ROWS - 0.3, row));
  }

  public triggerSonar(): boolean {
    if (this.robot.sonarCooldown > 0) return false;
    this.robot.sonarCooldown = 3.2;
    this.robot.sonarRevealTimer = 14.0;
    this.robot.sonarWaveRadius = 0.25;
    this.recomputeSonarPath();
    return true;
  }

  public recomputeSonarPath(): void {
    const startCol = Math.max(0, Math.min(GRID_COLS - 1, Math.round(this.robot.col)));
    const startRow = Math.max(0, Math.min(GRID_ROWS - 1, Math.round(this.robot.row)));

    const leaking = this.joints.filter((j) => j.leaking);
    let target: GridCoord;
    if (leaking.length > 0) {
      leaking.sort(
        (a, b) =>
          Math.hypot(a.col - this.robot.col, a.row - this.robot.row) -
          Math.hypot(b.col - this.robot.col, b.row - this.robot.row),
      );
      target = { col: leaking[0].col, row: leaking[0].row };
    } else {
      target = { col: 5, row: 2 };
    }

    this.robot.sonarPath = this.findOptimalPath({ col: startCol, row: startRow }, target);
  }

  private findOptimalPath(start: GridCoord, goal: GridCoord): GridCoord[] {
    const key = (c: number, r: number) => `${c},${r}`;
    const dist = new Map<string, number>();
    const prev = new Map<string, GridCoord>();
    const visited = new Set<string>();
    const queue: { col: number; row: number; cost: number }[] = [{ col: start.col, row: start.row, cost: 0 }];
    dist.set(key(start.col, start.row), 0);

    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];

    while (queue.length > 0) {
      queue.sort((a, b) => a.cost - b.cost);
      const curr = queue.shift()!;
      const ck = key(curr.col, curr.row);
      if (visited.has(ck)) continue;
      visited.add(ck);

      if (curr.col === goal.col && curr.row === goal.row) break;

      for (const [dc, dr] of dirs) {
        const nc = curr.col + dc;
        const nr = curr.row + dr;
        if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
        const nk = key(nc, nr);
        if (visited.has(nk)) continue;
        const rock = this.rockGrid[nr][nc];
        const stepCost = rock === 'pipe' ? 1.0 : rock === 'soft' ? 1.35 : 3.5;
        const nextCost = curr.cost + stepCost;
        if (nextCost < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, nextCost);
          prev.set(nk, { col: curr.col, row: curr.row });
          queue.push({ col: nc, row: nr, cost: nextCost });
        }
      }
    }

    const path: GridCoord[] = [];
    let cur: GridCoord | undefined = goal;
    while (cur) {
      path.push(cur);
      if (cur.col === start.col && cur.row === start.row) break;
      cur = prev.get(key(cur.col, cur.row));
    }
    return path.reverse();
  }

  public triggerTremor(count = 1): PipeJoint[] {
    const intact = this.joints.filter((j) => !j.leaking);
    const fractured: PipeJoint[] = [];
    for (let i = 0; i < count && intact.length > 0; i++) {
      const idx = Math.floor(this.nextRand() * intact.length);
      const chosen = intact.splice(idx, 1)[0];
      chosen.leaking = true;
      chosen.repairProgress = 0;
      fractured.push(chosen);
    }
    if (this.robot.sonarRevealTimer > 0) {
      this.recomputeSonarPath();
    }
    return fractured;
  }

  public step(dt: number, inputX: number, inputY: number): SimEvent[] {
    const events: SimEvent[] = [];
    const clampedDt = Math.min(Math.max(dt, 0), 0.1);

    // Update sonar visual ring even on title screen for ambient feel
    if (this.robot.sonarWaveRadius > 0) {
      this.robot.sonarWaveRadius += clampedDt * 8.5;
      if (this.robot.sonarWaveRadius > 14) {
        this.robot.sonarWaveRadius = 0;
      }
    }
    if (this.robot.sonarCooldown > 0) {
      this.robot.sonarCooldown = Math.max(0, this.robot.sonarCooldown - clampedDt);
    }
    if (this.robot.sonarRevealTimer > 0) {
      this.robot.sonarRevealTimer = Math.max(0, this.robot.sonarRevealTimer - clampedDt);
      if (this.robot.sonarRevealTimer === 0) {
        this.robot.sonarPath = [];
      }
    }

    if (this.screen !== 'playing') {
      return events;
    }

    this.elapsed += clampedDt;
    if (this.alertCooldown > 0) this.alertCooldown -= clampedDt;

    // 1. Day progression & Cold Snap weather curve
    const totalDayFloat = this.elapsed / DAY_DURATION_SEC;
    const newDay = Math.min(MAX_DAYS, Math.floor(totalDayFloat) + 1);
    if (newDay > this.day) {
      this.day = newDay;
      events.push({ type: 'day_advance', message: `DAY ${this.day} BEGINS` });
    }
    this.dayProgress = Math.min(1, totalDayFloat - (this.day - 1));

    if (totalDayFloat >= MAX_DAYS) {
      this.screen = 'victory';
      this.score += 1000;
      events.push({ type: 'victory', message: 'WINTER SHIFT COMPLETE!' });
      return events;
    }

    const sched = DAY_SCHEDULE[this.day - 1];
    // Cold snap hits between 45% and 80% of each day
    const snapWindow = this.dayProgress >= 0.45 && this.dayProgress <= 0.80;
    const snapEnvelope = snapWindow
      ? Math.sin(((this.dayProgress - 0.45) / 0.35) * Math.PI)
      : 0;
    this.coldSnapActive = snapEnvelope > 0.25;
    if (this.coldSnapActive && this.coldSnapNotifiedDay < this.day) {
      this.coldSnapNotifiedDay = this.day;
      events.push({ type: 'cold_snap', message: `${sched.snapLabel}! ${sched.snapTempC}°C` });
    }

    const wave = Math.sin(this.elapsed * 0.28) * 1.4;
    this.ambientTempC =
      sched.baseTempC + (sched.snapTempC - sched.baseTempC) * snapEnvelope + wave;
    this.weatherLabel = this.coldSnapActive ? sched.snapLabel : sched.label;

    // 2. Renewable electrical capacity (wind + hydro)
    const windFluct = Math.sin(this.elapsed * 0.45) * 2.1 + Math.cos(this.elapsed * 0.19) * 1.2;
    this.renewableCapKW = Math.max(
      14.5,
      Math.min(27.0, 19.2 + sched.windBonusKW + (this.coldSnapActive ? 2.2 : 0) + windFluct),
    );

    // 3. Seismic tremors
    this.tremorTimer -= clampedDt;
    if (this.tremorTimer <= 0) {
      const leakCount = this.day >= 4 && this.nextRand() < 0.35 ? 2 : 1;
      const fractured = this.triggerTremor(leakCount);
      if (fractured.length > 0) {
        events.push({
          type: 'tremor',
          message: `TREMOR! ${fractured.map((f) => f.label).join(' & ')} FRACTURED`,
          jointId: fractured[0].id,
        });
      }
      this.tremorTimer = Math.max(15, 24 - this.day * 1.8) + this.nextRand() * 6;
    }

    // 4. Refrigerant pressure & Phase-Change Latent Heat vs Sensible COP
    const activeLeaks = this.joints.filter((j) => j.leaking).length;
    if (activeLeaks > 0) {
      const dropRate = 0.045 * activeLeaks;
      this.pressure = Math.max(0.28, this.pressure - dropRate * clampedDt);
    } else {
      this.pressure = Math.min(1.0, this.pressure + 0.14 * clampedDt);
    }

    const effectiveFlow = this.pumpFlow + (this.overclock ? 0.45 : 0);
    // Latent phase-change regime requires healthy pressure (>= 0.62) and circulation
    const inPhaseChange = this.pressure >= 0.62 && effectiveFlow >= 0.5;
    this.regime = inPhaseChange ? 'latent' : 'sensible';

    // Carnot-inspired COP: Latent vaporization/condensation carries far more energy per liter
    const outdoorPenalty = Math.max(0, (-this.ambientTempC - 6) * 0.018);
    if (inPhaseChange) {
      const latentBoost = 1.65 * ((this.pressure - 0.55) / 0.45);
      this.cop = Math.max(2.9, Math.min(4.8, 3.15 + latentBoost - outdoorPenalty));
    } else {
      // Sensible-only heat transfer moves far less energy per liter
      this.cop = Math.max(1.05, Math.min(1.85, 1.15 + this.pressure * 0.85 - outdoorPenalty * 0.4));
    }

    this.avgCopAccum = (this.avgCopAccum * this.copSamples + this.cop) / (this.copSamples + 1);
    this.copSamples++;

    // 5. Electrical Grid Load & Overclocker Wear
    const valveBoostCount = this.cottages.filter((c) => c.valve === 'boost').length;
    const baseLoad = 5.2 + this.pumpFlow * 10.2 + valveBoostCount * 0.7;
    this.gridLoadKW = this.overclock ? baseLoad * 1.38 : baseLoad;

    if (this.gridLoadKW > this.renewableCapKW) {
      const overloadRatio = (this.gridLoadKW - this.renewableCapKW) / 6.0;
      this.gridStress = Math.min(1, this.gridStress + (0.09 + overloadRatio * 0.08) * clampedDt);
      if (this.alertCooldown <= 0) {
        this.alertCooldown = 3.5;
        events.push({ type: 'alert', message: 'GRID OVERLOAD! REDUCE FLOW OR OVERCLOCK' });
      }
      if (this.gridStress >= 1) {
        this.screen = 'gameover';
        this.failReason = 'Electrical grid tripped from sustained overload above renewable capacity.';
        events.push({ type: 'gameover', message: this.failReason });
        return events;
      }
    } else {
      this.gridStress = Math.max(0, this.gridStress - 0.16 * clampedDt);
    }

    // Equipment Wear
    if (this.overclock) {
      this.wear = Math.min(100, this.wear + 2.55 * clampedDt);
    } else {
      this.wear = Math.min(100, this.wear + 0.12 * this.pumpFlow * clampedDt);
    }

    if (this.wear >= 100) {
      this.wear = 68;
      this.overclock = false;
      this.pressure = Math.max(0.35, this.pressure - 0.35);
      this.triggerTremor(2);
      events.push({ type: 'rupture', message: 'OVERCLOCK RUPTURE! 2 PIPE JOINTS BLOWN' });
    }

    // 6. Thermal Distribution to 4 Nordic Cottages
    const totalHeatKW = this.gridLoadKW * this.cop;
    let totalWeight = 0;
    for (const c of this.cottages) {
      totalWeight += VALVE_WEIGHTS[c.valve];
    }

    let sumTemp = 0;
    let frozenCottage: CottageState | null = null;

    for (const c of this.cottages) {
      const share = totalWeight > 0 ? VALVE_WEIGHTS[c.valve] / totalWeight : 0.25;
      const branchLeak = this.joints.some((j) => j.leaking && j.branchCottage === c.id);
      const deliveryEff = branchLeak ? 0.48 : 1.0;
      c.heatInKW = totalHeatKW * share * deliveryEff;

      // Heat loss scales with (T_inside - T_outside)
      const deltaT = Math.max(0, c.tempC - this.ambientTempC);
      const heatLossKW = deltaT * 0.44;
      const netKW = c.heatInKW - heatLossKW;

      // Thermal inertia of Nordic timber cottage
      c.tempC = Math.max(-5, Math.min(28, c.tempC + netKW * 0.055 * clampedDt));
      sumTemp += c.tempC;

      if (c.tempC < 3.5) {
        c.freezeTimer += clampedDt;
        if (c.freezeTimer >= 6.5) {
          frozenCottage = c;
        }
      } else {
        c.freezeTimer = Math.max(0, c.freezeTimer - clampedDt * 1.5);
      }
    }

    const avgTemp = sumTemp / this.cottages.length;
    if (frozenCottage || avgTemp < 2.0) {
      this.screen = 'gameover';
      this.failReason = frozenCottage
        ? `${frozenCottage.name} Cottage froze out! Route valves & repair leaks faster.`
        : 'Village temperature dropped below freezing!';
      events.push({ type: 'gameover', message: this.failReason });
      return events;
    }

    // Score accrual for cozy cottages + high COP efficiency
    const warmCount = this.cottages.filter((c) => c.tempC >= 17.5).length;
    const copBonus = this.regime === 'latent' ? 1.5 : 0.5;
    this.score += (warmCount * 4.5 * copBonus) * clampedDt;

    // 7. Maintenance Robot Movement & Joint Clamping
    this.updateRobot(clampedDt, inputX, inputY, events);

    return events;
  }

  private updateRobot(dt: number, inputX: number, inputY: number, events: SimEvent[]): void {
    let vx = inputX;
    let vy = inputY;

    if (Math.hypot(vx, vy) > 0.05) {
      // Manual keyboard/gamepad cancels click target
      this.robot.targetCol = null;
      this.robot.targetRow = null;
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
    } else if (this.robot.targetCol !== null && this.robot.targetRow !== null) {
      const dx = this.robot.targetCol - this.robot.col;
      const dy = this.robot.targetRow - this.robot.row;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.14) {
        this.robot.col = this.robot.targetCol;
        this.robot.row = this.robot.targetRow;
        this.robot.targetCol = null;
        this.robot.targetRow = null;
      } else {
        vx = dx / dist;
        vy = dy / dist;
      }
    }

    const cellC = Math.max(0, Math.min(GRID_COLS - 1, Math.round(this.robot.col)));
    const cellR = Math.max(0, Math.min(GRID_ROWS - 1, Math.round(this.robot.row)));
    const rock = this.rockGrid[cellR][cellC];
    const speedMult = rock === 'pipe' ? 1.18 : rock === 'soft' ? 0.95 : 0.42;
    const baseSpeed = 3.6; // grid cells per second

    if (Math.abs(vx) > 0.05) {
      this.robot.facing = vx >= 0 ? 1 : -1;
    }

    this.robot.col = Math.max(0.35, Math.min(GRID_COLS - 0.35, this.robot.col + vx * baseSpeed * speedMult * dt));
    this.robot.row = Math.max(0.25, Math.min(GRID_ROWS - 0.25, this.robot.row + vy * baseSpeed * speedMult * dt));

    // Check proximity to leaking joints for automatic clamping
    let clampingId: number | null = null;
    for (const j of this.joints) {
      if (!j.leaking) continue;
      const dist = Math.hypot(this.robot.col - j.col, this.robot.row - j.row);
      if (dist < 0.85) {
        clampingId = j.id;
        j.repairProgress += dt / 1.15;
        if (j.repairProgress >= 1) {
          j.leaking = false;
          j.repairProgress = 0;
          this.leaksRepaired++;
          this.score += 250;
          this.wear = Math.max(0, this.wear - 8);
          this.pressure = Math.min(1.0, this.pressure + 0.18);
          events.push({
            type: 'repair',
            message: `${j.label} CLAMPED! +250`,
            jointId: j.id,
          });
          if (this.robot.sonarRevealTimer > 0) {
            this.recomputeSonarPath();
          }
        }
        break;
      }
    }
    this.robot.clampingJointId = clampingId;
  }

  public getSnapshot(): SimSnapshot {
    const avgCottageTempC =
      this.cottages.reduce((acc, c) => acc + c.tempC, 0) / Math.max(1, this.cottages.length);
    return {
      screen: this.screen,
      day: this.day,
      maxDays: MAX_DAYS,
      dayProgress: this.dayProgress,
      elapsed: this.elapsed,
      ambientTempC: this.ambientTempC,
      weatherLabel: this.weatherLabel,
      coldSnapActive: this.coldSnapActive,
      pumpFlow: this.pumpFlow,
      overclock: this.overclock,
      pressure: this.pressure,
      cop: this.cop,
      regime: this.regime,
      gridLoadKW: this.gridLoadKW,
      renewableCapKW: this.renewableCapKW,
      gridStress: this.gridStress,
      wear: this.wear,
      avgCottageTempC,
      score: Math.round(this.score),
      leaksRepaired: this.leaksRepaired,
      activeLeaks: this.joints.filter((j) => j.leaking).length,
      failReason: this.failReason,
      avgCopAccum: this.avgCopAccum,
    };
  }
}
