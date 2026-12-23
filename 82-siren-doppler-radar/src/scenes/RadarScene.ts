import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { computeDopplerReadout, evaluateTargetAction } from '../doppler';
import { getShiftConfig } from '../shifts';
import type { RadarAudio } from '../audio';
import { saveHighScore } from '../platform';
import type {
  CitationBeam,
  CitationRecord,
  CorridorConfig,
  EmitterKind,
  FloatingCallout,
  GamePhase,
  GameStats,
  HudSnapshot,
  PulseWave,
  RadarTarget,
  ShiftConfig,
  SmogPatch,
} from '../types';

const CALLSIGN_PREFIX: Record<EmitterKind, string[]> = {
  ambulance: ['MED', 'EMS', 'AMB', 'SRN'],
  speeder: ['VEX', 'KAI', 'NVA', 'ZET'],
  storm: ['STM', 'CLD', 'ARC', 'VTX'],
};

const SOURCE_FREQUENCIES = [400, 500, 600, 680, 800];

export interface RadarSceneEvents {
  snapshot: (snap: HudSnapshot) => void;
}

export class RadarScene extends Phaser.Scene {
  public readonly bus = new EventEmitter<RadarSceneEvents>();
  private audio!: RadarAudio;

  // Game phase & shift state
  private phase: GamePhase = 'title';
  private shiftCfg: ShiftConfig = getShiftConfig(1);
  private stats!: GameStats;

  // Layout metrics (computed in computeLayout)
  private viewW = 1280;
  private viewH = 720;
  private radarW = 940;
  private topSafeY = 58;
  private gateX = 760;
  private obsX = 160;
  private obsY = 600;
  private corridors: CorridorConfig[] = [];

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgOverlay!: Phaser.GameObjects.Graphics;
  private dishSprite!: Phaser.GameObjects.Image;
  private laneGfx!: Phaser.GameObjects.Graphics;
  private waveGfx!: Phaser.GameObjects.Graphics;
  private smogGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private laneLabels: Phaser.GameObjects.Text[] = [];
  private targetLabels = new Map<number, Phaser.GameObjects.Text>();
  private calloutTexts: { obj: Phaser.GameObjects.Text; data: FloatingCallout }[] = [];

  // Entities
  private targets: RadarTarget[] = [];
  private smogPatches: SmogPatch[] = [];
  private pulseWaves: PulseWave[] = [];
  private beams: CitationBeam[] = [];
  private recentCitations: CitationRecord[] = [];
  private selectedTargetId: number | null = null;

  // Timers & counters
  private simTime = 0;
  private sweepAngle = 0;
  private spawnTimer = 0;
  private surgeCooldown = 9;
  private nextTargetId = 1;
  private nextCitationId = 1;
  private hudEmitAccum = 0;
  private banner: HudSnapshot['banner'] = null;
  private bannerTimer = 0;
  private lastFeedback: HudSnapshot['lastFeedback'] = null;
  private feedbackSeq = 0;
  private isPaused = false;
  private highScore = 0;

  // Bound resize handler for clean teardown
  private onResizeBound = (gameSize: Phaser.Structs.Size): void => {
    this.handleResize(gameSize.width, gameSize.height);
  };

  constructor() {
    super({ key: 'RadarScene' });
  }

  public bindServices(audio: RadarAudio, highScore: number): void {
    this.audio = audio;
    this.highScore = highScore;
    if (this.stats) {
      this.stats.highScore = Math.max(this.stats.highScore, highScore);
    }
  }

  public init(): void {
    this.phase = 'title';
    this.simTime = 0;
    this.sweepAngle = 0;
    this.spawnTimer = 0;
    this.surgeCooldown = 10;
    this.nextTargetId = 1;
    this.nextCitationId = 1;
    this.selectedTargetId = null;
    this.targets = [];
    this.smogPatches = [];
    this.pulseWaves = [];
    this.beams = [];
    this.recentCitations = [];
    this.banner = null;
    this.bannerTimer = 0;
    this.lastFeedback = null;
    this.isPaused = false;
    this.resetStats(1);
  }

  public preload(): void {
    if (!this.textures.exists('bg_city')) {
      this.load.image('bg_city', 'assets/backgrounds/night_city_radar.png');
    }
    if (!this.textures.exists('hover_ambulance')) {
      this.load.image('hover_ambulance', 'assets/sprites/hover_ambulance.png');
    }
    if (!this.textures.exists('hover_speeder')) {
      this.load.image('hover_speeder', 'assets/sprites/hover_speeder.png');
    }
    if (!this.textures.exists('storm_cloud')) {
      this.load.image('storm_cloud', 'assets/sprites/storm_cloud.png');
    }
    if (!this.textures.exists('observatory_dish')) {
      this.load.image('observatory_dish', 'assets/sprites/observatory_dish.png');
    }
  }

  public create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    this.bgImage = this.add.image(this.viewW * 0.5, this.viewH * 0.5, 'bg_city').setDepth(0);
    this.bgOverlay = this.add.graphics().setDepth(1);
    this.laneGfx = this.add.graphics().setDepth(2);
    this.waveGfx = this.add.graphics().setDepth(4);
    this.smogGfx = this.add.graphics().setDepth(6);
    this.dishSprite = this.add.image(this.obsX, this.obsY, 'observatory_dish').setDepth(7);
    this.fxGfx = this.add.graphics().setDepth(9);

    this.computeLayout();
    this.setupLaneLabels();
    this.spawnAttractShowcase();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'playing') return;
      // Ignore taps inside the right-side console area
      if (pointer.x > this.radarW + 8) return;
      this.handleRadarClick(pointer.x, pointer.y);
    });

    this.scale.on('resize', this.onResizeBound);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.onResizeBound);
      this.clearAllEntities();
    });

    this.emitHudSnapshot();
  }

  public startNewGame(): void {
    this.audio?.unlockAndStartBgm();
    this.clearAllEntities();
    this.phase = 'playing';
    this.isPaused = false;
    this.simTime = 0;
    this.spawnTimer = 0.4;
    this.surgeCooldown = 11;
    this.selectedTargetId = null;
    this.recentCitations = [];
    this.lastFeedback = null;
    this.resetStats(1);
    this.computeLayout();
    this.updateLaneLabelTexts();
    this.spawnSmogPatches(this.shiftCfg.smogCount);
    this.showBanner(`SHIFT 1 · ${this.shiftCfg.name}`, this.shiftCfg.subtitle, 'cyan', 3.4);

    // Spawn an immediate first target so gameplay starts with zero dead air
    this.spawnTarget(0, false);
    this.autoSelectNearestTarget();
    this.emitHudSnapshot();
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public stepSimulation(seconds: number): void {
    const dt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / dt));
    for (let i = 0; i < steps; i++) {
      this.tick(dt);
    }
    this.renderFrame();
    this.emitHudSnapshot();
  }

  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.tick(dt);
    this.renderFrame();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHudSnapshot();
    }
  }

  public getDebugState() {
    return {
      screen: this.phase,
      score: this.stats.score,
      lives: this.stats.integrity,
      shift: this.stats.shift,
      streak: this.stats.streak,
      activeTargets: this.targets.filter((t) => t.status === 'active').length,
      selectedTargetId: this.selectedTargetId,
      waveSpeed: this.stats.waveSpeed,
      pulseReady: this.stats.pulseCooldown <= 0,
      player: {
        x: Math.round(this.obsX),
        y: Math.round(this.obsY),
        integrity: this.stats.integrity,
      },
    };
  }

  public selectFirstActiveTarget(): boolean {
    const active = this.targets.find((t) => t.status === 'active');
    if (!active) return false;
    this.selectedTargetId = active.id;
    this.audio?.play('lock');
    this.emitHudSnapshot();
    return true;
  }

  public cycleTarget(): void {
    const active = this.targets.filter((t) => t.status === 'active');
    if (active.length === 0) return;
    const idx = active.findIndex((t) => t.id === this.selectedTargetId);
    const next = active[(idx + 1) % active.length];
    this.selectedTargetId = next.id;
    this.audio?.play('lock');
    this.emitHudSnapshot();
  }

  public selectByCorridor(corridorIndex: number): void {
    const match = this.targets.find(
      (t) => t.status === 'active' && t.corridorId === corridorIndex
    );
    if (match) {
      this.selectedTargetId = match.id;
      this.audio?.play('lock');
      this.emitHudSnapshot();
    }
  }

  public triggerPulseBurst(): boolean {
    if (this.phase !== 'playing' || this.stats.pulseCooldown > 0) return false;
    this.audio?.unlockAndStartBgm();
    this.stats.pulseCooldown = this.stats.pulseMaxCooldown;
    this.pulseWaves.push({
      x: this.obsX,
      y: this.obsY,
      radius: 18,
      maxRadius: Math.hypot(this.radarW, this.viewH) * 1.05,
      alpha: 1,
    });
    this.audio?.play('pulse');
    this.cameras.main.shake(120, 0.0025);
    this.addCallout(this.obsX, this.obsY - 34, 'PULSE BURST PING', '#38f6ff');
    this.setFeedback('PULSE BURST EMITTED · CLEARING SMOG STATIC', 'info');
    this.emitHudSnapshot();
    return true;
  }

  public submitTargetDecision(action: 'cite' | 'clear', estSpeed: number): boolean {
    if (this.phase !== 'playing' || this.selectedTargetId === null) return false;
    const target = this.targets.find(
      (t) => t.id === this.selectedTargetId && t.status === 'active'
    );
    if (!target) return false;

    this.audio?.unlockAndStartBgm();
    this.stats.totalAttempts += 1;

    const result = evaluateTargetAction(
      action,
      estSpeed,
      target.trueSpeed,
      target.speedLimit,
      this.stats.waveSpeed,
      this.stats.streak
    );

    if (result.accurate) {
      target.status = result.verdict === 'cited' ? 'cited' : 'cleared';
      target.resolvedTimer = 1.6;
      this.stats.correctCount += 1;
      this.stats.streak += 1;
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
      this.stats.score += result.fine;
      if (result.verdict === 'cited') {
        this.stats.finesTotal += result.fine;
        if (target.trueSpeed >= this.stats.waveSpeed) {
          this.stats.machCaught += 1;
        }
        this.audio?.play('citation');
        this.beams.push({
          fromX: this.obsX,
          fromY: this.obsY,
          toX: target.x,
          toY: target.y,
          color: 0x38f6ff,
          timer: 0,
          duration: 0.55,
        });
        this.addCallout(
          target.x,
          target.y - 26,
          `TICKET ROUTED +$${result.fine}`,
          '#38f6ff'
        );
      } else {
        this.audio?.play('clear');
        this.beams.push({
          fromX: this.obsX,
          fromY: this.obsY,
          toX: target.x,
          toY: target.y,
          color: 0x34d399,
          timer: 0,
          duration: 0.4,
        });
        this.addCallout(target.x, target.y - 26, `CLEAR +$${result.fine}`, '#34d399');
      }

      if (this.stats.score > this.stats.highScore) {
        this.stats.highScore = this.stats.score;
        this.highScore = this.stats.score;
        saveHighScore(this.stats.highScore);
      }

      this.pushCitationRecord(target, estSpeed, result.fine, result.verdict, 100 - result.errorPct);
      this.setFeedback(result.feedback, 'good');
      this.advanceShiftProgress();
    } else {
      target.status = 'breached';
      target.resolvedTimer = 1.3;
      this.stats.streak = 0;
      this.stats.integrity = Math.max(0, this.stats.integrity - 1);
      this.audio?.play('wrong');
      this.cameras.main.shake(180, 0.0045);
      this.beams.push({
        fromX: this.obsX,
        fromY: this.obsY,
        toX: target.x,
        toY: target.y,
        color: 0xff5252,
        timer: 0,
        duration: 0.45,
      });
      this.addCallout(target.x, target.y - 26, `TRUE: ${target.trueSpeed} m/s`, '#ff6b6b');
      this.pushCitationRecord(target, estSpeed, 0, 'wrong', Math.max(0, 100 - result.errorPct));
      this.setFeedback(result.feedback, 'bad');
      this.checkGameOver();
    }

    this.selectedTargetId = null;
    this.autoSelectNearestTarget();
    this.emitHudSnapshot();
    return true;
  }

  private resetStats(shiftNum: number): void {
    this.shiftCfg = getShiftConfig(shiftNum);
    this.stats = {
      score: 0,
      finesTotal: 0,
      shift: shiftNum,
      shiftName: this.shiftCfg.name,
      shiftProgress: 0,
      shiftQuota: this.shiftCfg.quota,
      streak: 0,
      bestStreak: 0,
      integrity: 5,
      maxIntegrity: 5,
      correctCount: 0,
      totalAttempts: 0,
      machCaught: 0,
      waveSpeed: this.shiftCfg.baseWaveSpeed,
      stormSurgeActive: false,
      stormSurgeTimer: 0,
      pulseCooldown: 0,
      pulseMaxCooldown: 7.5,
      highScore: this.highScore,
    };
  }

  private advanceShiftProgress(): void {
    this.stats.shiftProgress += 1;
    if (this.stats.shiftProgress >= this.stats.shiftQuota) {
      const nextShift = this.stats.shift + 1;
      const shiftBonus = 250 * this.stats.shift;
      this.stats.score += shiftBonus;
      if (this.stats.score > this.stats.highScore) {
        this.stats.highScore = this.stats.score;
        this.highScore = this.stats.score;
        saveHighScore(this.stats.highScore);
      }
      this.stats.integrity = Math.min(this.stats.maxIntegrity, this.stats.integrity + 1);
      this.shiftCfg = getShiftConfig(nextShift);
      this.stats.shift = nextShift;
      this.stats.shiftName = this.shiftCfg.name;
      this.stats.shiftProgress = 0;
      this.stats.shiftQuota = this.shiftCfg.quota;
      this.stats.waveSpeed = this.shiftCfg.baseWaveSpeed;
      this.stats.stormSurgeActive = false;
      this.stats.stormSurgeTimer = 0;

      this.computeLayout();
      this.updateLaneLabelTexts();
      this.spawnSmogPatches(this.shiftCfg.smogCount);
      this.audio?.play('shift');
      this.showBanner(
        `SHIFT ${nextShift} · ${this.shiftCfg.name}`,
        `+$${shiftBonus} BONUS · ${this.shiftCfg.subtitle}`,
        'green',
        4.0
      );
    }
  }

  private checkGameOver(): void {
    if (this.stats.integrity <= 0) {
      this.phase = 'gameover';
      this.selectedTargetId = null;
      this.showBanner('OBSERVATORY OFFLINE', 'Shift integrity depleted', 'red', 4.0);
      this.emitHudSnapshot();
    }
  }

  private computeLayout(): void {
    const w = this.viewW;
    const h = this.viewH;

    // Reserve right-side telemetry console width so radar corridors never sit under HUD
    const isCompact = w < 780 || h < 470;
    const consoleW = w >= 1024 ? 326 : isCompact ? 304 : 284;
    this.radarW = Math.max(320, w - consoleW - 18);
    this.topSafeY = isCompact ? 42 : 58;

    this.gateX = Math.max(220, this.radarW - (isCompact ? 42 : 66));
    this.obsX = Math.max(58, this.radarW * 0.12);
    this.obsY = h - (isCompact ? 42 : 62);

    // Align corridors to the night-city radar street avenues
    const limits = this.shiftCfg.corridorLimits;
    this.corridors = [
      { id: 0, label: 'LANE A', yNorm: 0.23, speedLimit: limits[0] },
      { id: 1, label: 'LANE B', yNorm: 0.51, speedLimit: limits[1] },
      { id: 2, label: 'LANE C', yNorm: 0.78, speedLimit: limits[2] },
    ];

    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    if (this.dishSprite) {
      this.dishSprite.setPosition(this.obsX, this.obsY);
      const dishTargetPx = isCompact ? 54 : 74;
      this.dishSprite.setScale(dishTargetPx / 256);
    }

    // Re-position active targets onto updated corridor Y coordinates
    for (const t of this.targets) {
      t.y = this.getCorridorY(t.corridorId);
      if (t.sprite) {
        t.sprite.setPosition(t.x, t.y);
      }
    }

    this.positionLaneLabels();
  }

  private getCorridorY(corridorId: number): number {
    const c = this.corridors[corridorId] ?? this.corridors[0];
    const usableH = Math.max(180, this.viewH - this.topSafeY - 24);
    return this.topSafeY + usableH * c.yNorm;
  }

  private setupLaneLabels(): void {
    for (const lbl of this.laneLabels) lbl.destroy();
    this.laneLabels = [];
    for (let i = 0; i < 3; i++) {
      const txt = this.add
        .text(0, 0, '', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#7dd3fc',
          backgroundColor: 'rgba(8, 16, 30, 0.84)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(1, 0.5)
        .setDepth(5);
      this.laneLabels.push(txt);
    }
    const gateHeader = this.add
      .text(0, 0, 'RADAR GATE', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#38f6ff',
        backgroundColor: 'rgba(8, 16, 30, 0.85)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(5);
    this.laneLabels.push(gateHeader);
    this.updateLaneLabelTexts();
    this.positionLaneLabels();
  }

  private updateLaneLabelTexts(): void {
    for (let i = 0; i < 3; i++) {
      const c = this.corridors[i];
      if (!c || !this.laneLabels[i]) continue;
      this.laneLabels[i].setText(`${c.label} · LIM ${c.speedLimit} m/s`);
    }
  }

  private positionLaneLabels(): void {
    for (let i = 0; i < 3; i++) {
      const lbl = this.laneLabels[i];
      if (!lbl) continue;
      const y = this.getCorridorY(i);
      lbl.setPosition(this.gateX - 12, y - 34);
    }
    const gateHeader = this.laneLabels[3];
    if (gateHeader) {
      gateHeader.setPosition(this.gateX, this.topSafeY + 6);
    }
  }

  private handleResize(width: number, height: number): void {
    this.viewW = width;
    this.viewH = height;
    this.computeLayout();
  }

  private spawnAttractShowcase(): void {
    this.clearAllEntities();
    // Showcase one subsonic ambulance and one supersonic interceptor on the title screen
    this.spawnCustomTarget(0, 'ambulance', 210, 500, this.radarW * 0.25);
    this.spawnCustomTarget(1, 'speeder', 420, 600, this.radarW * 0.12);
    this.spawnCustomTarget(2, 'storm', 150, 400, this.radarW * 0.45);
    this.spawnSmogPatches(2);
  }

  private spawnCustomTarget(
    corridorId: number,
    kind: EmitterKind,
    trueSpeed: number,
    f0: number,
    startX: number
  ): void {
    const c = this.corridors[corridorId] ?? this.corridors[0];
    const id = this.nextTargetId++;
    const prefixes = CALLSIGN_PREFIX[kind];
    const callsign = `${prefixes[id % prefixes.length]}-${100 + ((id * 73) % 890)}`;
    const y = this.getCorridorY(corridorId);

    const spriteKey =
      kind === 'ambulance'
        ? 'hover_ambulance'
        : kind === 'speeder'
        ? 'hover_speeder'
        : 'storm_cloud';

    const sprite = this.add.image(startX, y, spriteKey).setDepth(7);
    const scale = kind === 'storm' ? 0.26 : 0.24;
    sprite.setScale(scale);

    const target: RadarTarget = {
      id,
      callsign,
      kind,
      corridorId,
      x: startX,
      y,
      trueSpeed,
      speedLimit: c.speedLimit,
      f0,
      status: 'active',
      emitAccum: 0,
      rings: [],
      smogInterference: 0,
      noiseSeed: id * 3.17,
      machBoomPlayed: false,
      resolvedTimer: 0,
      isSpeeder: trueSpeed > c.speedLimit,
      sprite,
    };

    // Pre-seed 3 wavefront rings so targets immediately display legible Doppler compression
    const cPx = this.getWaveSpeedPx();
    const vPx = (trueSpeed / this.stats.waveSpeed) * cPx;
    for (let k = 1; k <= 3; k++) {
      const age = k * 0.42;
      target.rings.push({
        x: startX - vPx * age,
        y,
        radius: cPx * age,
        maxRadius: 195,
        alpha: Math.max(0.1, 1 - (cPx * age) / 195),
        vRatio: trueSpeed / this.stats.waveSpeed,
        isStorm: kind === 'storm',
      });
    }

    const tag = this.add
      .text(startX, y + 24, callsign, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e2f4ff',
        backgroundColor: 'rgba(8, 16, 32, 0.8)',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5, 0)
      .setDepth(8);
    this.targetLabels.set(id, tag);
    this.targets.push(target);
  }

  private spawnTarget(preferredCorridor?: number, allowSupersonic = true): void {
    // Pick a corridor without a recently spawned vehicle near the left edge
    const candidates = [0, 1, 2].filter((cid) => {
      return !this.targets.some(
        (t) => t.status === 'active' && t.corridorId === cid && t.x < this.radarW * 0.32
      );
    });
    if (candidates.length === 0) return;

    const corridorId =
      preferredCorridor !== undefined && candidates.includes(preferredCorridor)
        ? preferredCorridor
        : candidates[Math.floor(Math.random() * candidates.length)];

    const limit = this.corridors[corridorId].speedLimit;
    const roll = Math.random();
    let kind: EmitterKind = 'ambulance';
    if (roll < this.shiftCfg.stormChance) {
      kind = 'storm';
    } else if (roll < this.shiftCfg.stormChance + 0.42) {
      kind = 'speeder';
    }

    const isSupersonic =
      allowSupersonic &&
      kind !== 'storm' &&
      Math.random() < this.shiftCfg.supersonicChance;
    const isSpeeder = isSupersonic || Math.random() < this.shiftCfg.speederChance;

    let trueSpeed: number;
    if (isSupersonic) {
      // Mach 1.08 to 1.42
      trueSpeed = Math.round((this.stats.waveSpeed * (1.08 + Math.random() * 0.34)) / 5) * 5;
    } else if (isSpeeder) {
      // Clearly above speed limit (by 35 to 120 m/s), below Mach 1
      const minSpd = limit + 35;
      const maxSpd = Math.min(this.stats.waveSpeed - 25, limit + 125);
      trueSpeed =
        Math.round((minSpd + Math.random() * Math.max(20, maxSpd - minSpd)) / 5) * 5;
    } else {
      // Clearly legal (below limit by 25 to 85 m/s)
      const minSpd = Math.max(70, limit - 85);
      const maxSpd = Math.max(minSpd + 15, limit - 25);
      trueSpeed = Math.round((minSpd + Math.random() * (maxSpd - minSpd)) / 5) * 5;
    }

    const f0 = SOURCE_FREQUENCIES[Math.floor(Math.random() * SOURCE_FREQUENCIES.length)];
    this.spawnCustomTarget(corridorId, kind, trueSpeed, f0, 26);

    if (isSupersonic && this.phase === 'playing') {
      this.audio?.play('mach');
      this.addCallout(95, this.getCorridorY(corridorId) - 24, 'SONIC BOOM · MACH > 1!', '#fde047');
    }
  }

  private spawnSmogPatches(count: number): void {
    this.smogPatches = [];
    for (let i = 0; i < count; i++) {
      this.smogPatches.push({
        id: i + 1,
        x: this.radarW * (0.28 + ((i * 0.23) % 0.52)),
        y: this.topSafeY + (this.viewH - this.topSafeY) * (0.22 + ((i * 0.29) % 0.58)),
        vx: (i % 2 === 0 ? 1 : -1) * (10 + i * 2.5),
        vy: (i % 3 === 0 ? 1 : -1) * (6 + i * 1.5),
        radius: 74 + (i % 3) * 18,
        density: 0.78,
        clearedTimer: 0,
        phase: i * 1.9,
      });
    }
  }

  private getWaveSpeedPx(): number {
    // Visual wave propagation speed in pixels/sec scaled to radar width
    // Targets move at v_px = (trueSpeed / waveSpeed) * cPx, so Mach 1 matches cPx!
    const base = Math.max(58, Math.min(92, this.radarW * 0.088));
    return base * (this.stats.waveSpeed / 340);
  }

  private tick(dt: number): void {
    this.simTime += dt;
    this.sweepAngle = (this.sweepAngle + dt * 1.15) % (Math.PI * 2);

    if (this.dishSprite) {
      this.dishSprite.rotation = this.sweepAngle * 0.45;
    }

    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.banner = null;
    }

    if (this.stats.pulseCooldown > 0) {
      this.stats.pulseCooldown = Math.max(0, this.stats.pulseCooldown - dt);
    }

    // Storm Surge mechanic (Shifts 3+)
    if (this.phase === 'playing' && this.shiftCfg.stormSurgeEnabled) {
      if (this.stats.stormSurgeActive) {
        this.stats.stormSurgeTimer -= dt;
        if (this.stats.stormSurgeTimer <= 0) {
          this.stats.stormSurgeActive = false;
          this.stats.waveSpeed = this.shiftCfg.baseWaveSpeed;
          this.surgeCooldown = 14 + Math.random() * 6;
          this.setFeedback('ATMOSPHERE STABILIZED · c = 340 m/s', 'info');
        }
      } else {
        this.surgeCooldown -= dt;
        if (this.surgeCooldown <= 0) {
          this.stats.stormSurgeActive = true;
          this.stats.stormSurgeTimer = 12;
          const shiftedC = Math.random() < 0.5 ? 280 : 400;
          this.stats.waveSpeed = shiftedC;
          this.audio?.play('storm');
          this.showBanner(
            'STORM SURGE DETECTED',
            `Medium wave speed shifted to c = ${shiftedC} m/s`,
            'amber',
            3.2
          );
          this.setFeedback(`STORM SURGE · WAVE SPEED c = ${shiftedC} m/s`, 'info');
        }
      }
    }

    // Update smog patches
    for (const s of this.smogPatches) {
      s.phase += dt * 0.9;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 90 || s.x > this.gateX - 40) s.vx *= -1;
      if (s.y < this.topSafeY + 55 || s.y > this.viewH - 65) s.vy *= -1;
      if (s.clearedTimer > 0) {
        s.clearedTimer = Math.max(0, s.clearedTimer - dt);
      }
    }

    // Update Pulse Burst waves and disperse smog patches on contact
    for (let i = this.pulseWaves.length - 1; i >= 0; i--) {
      const p = this.pulseWaves[i];
      p.radius += 540 * dt;
      p.alpha = Math.max(0, 1 - p.radius / p.maxRadius);

      for (const s of this.smogPatches) {
        const dist = Math.hypot(s.x - p.x, s.y - p.y);
        if (Math.abs(dist - p.radius) < 42 && s.clearedTimer < 8.5) {
          s.clearedTimer = 9.0;
        }
      }

      if (p.radius >= p.maxRadius) {
        this.pulseWaves.splice(i, 1);
      }
    }

    // Update citation beams
    for (let i = this.beams.length - 1; i >= 0; i--) {
      this.beams[i].timer += dt;
      if (this.beams[i].timer >= this.beams[i].duration) {
        this.beams.splice(i, 1);
      }
    }

    // Update floating callouts
    for (let i = this.calloutTexts.length - 1; i >= 0; i--) {
      const c = this.calloutTexts[i];
      c.data.timer += dt;
      c.data.y += c.data.vy * dt;
      c.obj.setPosition(c.data.x, c.data.y);
      c.obj.setAlpha(Math.max(0, 1 - c.data.timer / c.data.duration));
      if (c.data.timer >= c.data.duration) {
        c.obj.destroy();
        this.calloutTexts.splice(i, 1);
      }
    }

    // Spawn targets during active gameplay
    if (this.phase === 'playing') {
      const activeCount = this.targets.filter((t) => t.status === 'active').length;
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && activeCount < this.shiftCfg.maxActive) {
        this.spawnTarget();
        this.spawnTimer = this.shiftCfg.spawnInterval;
        if (this.selectedTargetId === null) {
          this.autoSelectNearestTarget();
        }
      }
    }

    // Update targets & Doppler wavefront rings
    const cPx = this.getWaveSpeedPx();
    for (let i = this.targets.length - 1; i >= 0; i--) {
      const t = this.targets[i];
      const vRatio = t.trueSpeed / this.stats.waveSpeed;
      const moveSpeedPx =
        t.status === 'cited'
          ? Math.max(18, vRatio * cPx * 0.25)
          : vRatio * cPx;

      t.x += moveSpeedPx * dt;

      // Subtle hover bob / storm rotation
      if (t.sprite) {
        t.sprite.setPosition(t.x, t.y + Math.sin(this.simTime * 5 + t.id) * 1.8);
        if (t.kind === 'storm') {
          t.sprite.rotation += dt * 0.65;
        }
        if (t.status === 'cited') {
          t.sprite.setAlpha(0.75);
        } else if (t.status === 'cleared') {
          t.sprite.setAlpha(0.65);
        }
      }

      // Update label
      const lbl = this.targetLabels.get(t.id);
      if (lbl) {
        lbl.setPosition(t.x, t.y + 22);
        const isSel = t.id === this.selectedTargetId && this.phase === 'playing';
        lbl.setColor(isSel ? '#38f6ff' : t.status === 'cited' ? '#34d399' : '#cbd5e1');
      }

      // Compute atmospheric smog interference on this target
      let smog = 0;
      for (const s of this.smogPatches) {
        if (s.clearedTimer > 0) continue;
        const d = Math.hypot(t.x - s.x, t.y - s.y);
        if (d < s.radius) {
          const factor = (1 - d / s.radius) * s.density;
          smog = Math.max(smog, factor);
        }
      }
      t.smogInterference = smog;

      // Emit expanding circular wavefront rings at steady intervals
      const emitPeriod = t.kind === 'storm' ? 0.56 : 0.42;
      t.emitAccum += dt;
      if (t.emitAccum >= emitPeriod && t.status === 'active') {
        t.emitAccum -= emitPeriod;
        t.rings.push({
          x: t.x,
          y: t.y,
          radius: 8,
          maxRadius: t.kind === 'storm' ? 210 : 185,
          alpha: 0.92,
          vRatio,
          isStorm: t.kind === 'storm',
        });
      }

      // Expand rings at medium wave speed cPx
      for (let rIdx = t.rings.length - 1; rIdx >= 0; rIdx--) {
        const ring = t.rings[rIdx];
        ring.radius += cPx * dt;
        ring.alpha = Math.max(0, 1 - ring.radius / ring.maxRadius);
        if (ring.radius >= ring.maxRadius) {
          t.rings.splice(rIdx, 1);
        }
      }

      // Attract mode wrap-around on title screen
      if (this.phase === 'title') {
        if (t.x > this.radarW + 40) {
          t.x = -20;
          t.rings = [];
        }
        continue;
      }

      // Check Radar Gate crossing during gameplay
      if (t.status === 'active' && t.x >= this.gateX) {
        if (t.isSpeeder) {
          t.status = 'breached';
          t.resolvedTimer = 1.0;
          this.stats.streak = 0;
          this.stats.integrity = Math.max(0, this.stats.integrity - 1);
          this.audio?.play('miss');
          this.cameras.main.shake(200, 0.005);
          this.addCallout(
            this.gateX - 45,
            t.y - 26,
            `GATE BREACH! (${t.trueSpeed} m/s)`,
            '#ff5252'
          );
          this.pushCitationRecord(t, 0, 0, 'breach', 0);
          this.setFeedback(
            `MISSED SPEEDER ${t.callsign} (${t.trueSpeed} m/s > ${t.speedLimit})`,
            'bad'
          );
          if (this.selectedTargetId === t.id) {
            this.selectedTargetId = null;
            this.autoSelectNearestTarget();
          }
          this.checkGameOver();
          this.emitHudSnapshot();
        } else {
          // Legal vehicle passed safely without citation
          t.status = 'passed';
          t.resolvedTimer = 0.6;
          this.addCallout(this.gateX - 36, t.y - 22, 'LEGAL PASS', '#94a3b8');
          if (this.selectedTargetId === t.id) {
            this.selectedTargetId = null;
            this.autoSelectNearestTarget();
          }
        }
      }

      if (t.status !== 'active') {
        t.resolvedTimer -= dt;
        if (t.resolvedTimer <= 0 || t.x > this.radarW + 60) {
          this.destroyTarget(t);
          this.targets.splice(i, 1);
        }
      }
    }
  }

  private renderFrame(): void {
    const w = this.viewW;
    const h = this.viewH;

    // 1. Tactical dark radar tint & concentric range rings over city backdrop
    this.bgOverlay.clear();
    this.bgOverlay.fillStyle(0x060d1c, 0.56);
    this.bgOverlay.fillRect(0, 0, w, h);

    // Subtle concentric radar range rings centered on Observatory Dish
    this.bgOverlay.lineStyle(1, 0x1e4d6b, 0.28);
    for (let r = 120; r <= Math.max(w, h); r += 130) {
      this.bgOverlay.strokeCircle(this.obsX, this.obsY, r);
    }

    // Rotating observatory radar sweep line
    const sweepLen = Math.hypot(this.radarW, h);
    this.bgOverlay.lineStyle(2, 0x38f6ff, 0.16);
    this.bgOverlay.beginPath();
    this.bgOverlay.moveTo(this.obsX, this.obsY);
    this.bgOverlay.lineTo(
      this.obsX + Math.cos(this.sweepAngle) * sweepLen,
      this.obsY + Math.sin(this.sweepAngle) * sweepLen
    );
    this.bgOverlay.strokePath();

    // 2. Traffic Corridors & Radar Gate Line
    this.laneGfx.clear();
    for (const c of this.corridors) {
      const cy = this.getCorridorY(c.id);
      const laneH = 44;

      // Glowing corridor band
      this.laneGfx.fillStyle(0x0c243d, 0.42);
      this.laneGfx.fillRect(0, cy - laneH * 0.5, this.gateX, laneH);

      // Corridor borders
      this.laneGfx.lineStyle(1.5, 0x22d3ee, 0.36);
      this.laneGfx.beginPath();
      this.laneGfx.moveTo(0, cy - laneH * 0.5);
      this.laneGfx.lineTo(this.gateX, cy - laneH * 0.5);
      this.laneGfx.moveTo(0, cy + laneH * 0.5);
      this.laneGfx.lineTo(this.gateX, cy + laneH * 0.5);
      this.laneGfx.strokePath();

      // Animated directional chevrons
      const offset = (this.simTime * 38) % 64;
      this.laneGfx.lineStyle(1.5, 0x38bdf8, 0.24);
      for (let x = offset; x < this.gateX - 24; x += 64) {
        this.laneGfx.beginPath();
        this.laneGfx.moveTo(x - 6, cy - 7);
        this.laneGfx.lineTo(x + 2, cy);
        this.laneGfx.lineTo(x - 6, cy + 7);
        this.laneGfx.strokePath();
      }

      // Radar Gate node on corridor
      const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 4.5 + c.id);
      this.laneGfx.fillStyle(0x0ea5e9, 0.22 * pulse);
      this.laneGfx.fillRect(this.gateX - 5, cy - laneH * 0.5 - 4, 10, laneH + 8);
      this.laneGfx.lineStyle(2.5, 0x38f6ff, 0.85);
      this.laneGfx.beginPath();
      this.laneGfx.moveTo(this.gateX, cy - laneH * 0.5 - 6);
      this.laneGfx.lineTo(this.gateX, cy + laneH * 0.5 + 6);
      this.laneGfx.strokePath();
    }

    // Continuous vertical Radar Gate beam
    this.laneGfx.lineStyle(1.5, 0x38f6ff, 0.25);
    this.laneGfx.beginPath();
    this.laneGfx.moveTo(this.gateX, this.topSafeY);
    this.laneGfx.lineTo(this.gateX, h - 12);
    this.laneGfx.strokePath();

    // 3. Doppler Wavefront Rings & Supersonic Mach Cones
    this.waveGfx.clear();
    for (const t of this.targets) {
      const isSelected = t.id === this.selectedTargetId && this.phase === 'playing';
      const smogDamp = 1 - t.smogInterference * 0.62;

      for (const ring of t.rings) {
        const a = ring.alpha * (isSelected ? 0.92 : 0.62) * smogDamp;
        if (a <= 0.03) continue;

        const jitterR =
          t.smogInterference > 0.15
            ? Math.sin(this.simTime * 24 + ring.radius * 0.2) * t.smogInterference * 3.5
            : 0;
        const r = Math.max(2, ring.radius + jitterR);

        // Front hemisphere (approaching -> blueshift cyan)
        const frontColor = ring.isStorm ? 0x818cf8 : 0x38f6ff;
        const frontWidth = isSelected ? 2.4 : 1.7;
        this.waveGfx.lineStyle(frontWidth, frontColor, a);
        this.waveGfx.beginPath();
        this.waveGfx.arc(ring.x, ring.y, r, -Math.PI * 0.5, Math.PI * 0.5, false);
        this.waveGfx.strokePath();

        // Rear hemisphere (receding -> redshift amber-coral)
        const rearColor = ring.isStorm ? 0xc084fc : 0xff7043;
        this.waveGfx.lineStyle(frontWidth * 0.9, rearColor, a * 0.88);
        this.waveGfx.beginPath();
        this.waveGfx.arc(ring.x, ring.y, r, Math.PI * 0.5, Math.PI * 1.5, false);
        this.waveGfx.strokePath();
      }

      // Dramatic V-shaped Mach Cone shockwave when v_s >= c (Mach > 1)
      const mach = t.trueSpeed / this.stats.waveSpeed;
      if (mach >= 1.0 && t.status === 'active') {
        const sinTheta = Math.min(0.98, 1 / mach);
        const theta = Math.asin(sinTheta);
        const coneLen = 210;
        const dx = Math.cos(theta) * coneLen;
        const dy = Math.sin(theta) * coneLen;
        const shockAlpha = (0.72 + 0.25 * Math.sin(this.simTime * 14)) * smogDamp;

        // Outer luminous cyan shock sheath
        this.waveGfx.lineStyle(6, 0x38f6ff, shockAlpha * 0.25);
        this.waveGfx.beginPath();
        this.waveGfx.moveTo(t.x - dx, t.y - dy);
        this.waveGfx.lineTo(t.x + 14, t.y);
        this.waveGfx.lineTo(t.x - dx, t.y + dy);
        this.waveGfx.strokePath();

        // Crisp electric gold-white Mach shock front
        this.waveGfx.lineStyle(2.4, 0xfef08a, shockAlpha);
        this.waveGfx.beginPath();
        this.waveGfx.moveTo(t.x - dx, t.y - dy);
        this.waveGfx.lineTo(t.x + 14, t.y);
        this.waveGfx.lineTo(t.x - dx, t.y + dy);
        this.waveGfx.strokePath();
      }
    }

    // 4. Atmospheric Smog Patches
    this.smogGfx.clear();
    for (const s of this.smogPatches) {
      if (s.clearedTimer > 0) {
        // Faint dissipating outline while cleared by Pulse Burst
        if (s.clearedTimer < 2.0) {
          const regen = 1 - s.clearedTimer / 2.0;
          this.smogGfx.fillStyle(0x283c38, 0.16 * regen);
          this.smogGfx.fillCircle(s.x, s.y, s.radius * 0.8);
        }
        continue;
      }
      const breathe = 1 + 0.05 * Math.sin(s.phase);
      const r = s.radius * breathe;
      this.smogGfx.fillStyle(0x1f3533, 0.28);
      this.smogGfx.fillCircle(s.x, s.y, r);
      this.smogGfx.fillStyle(0x365249, 0.24);
      this.smogGfx.fillCircle(s.x - r * 0.22, s.y + r * 0.12, r * 0.68);
      this.smogGfx.fillCircle(s.x + r * 0.24, s.y - r * 0.15, r * 0.62);
      this.smogGfx.lineStyle(1, 0x94a3b8, 0.18);
      this.smogGfx.strokeCircle(s.x, s.y, r * 0.94);
    }

    // 5. Selection Reticle, Pulse Burst Waves & Citation Beams
    this.fxGfx.clear();

    // Pulse Burst radial sonar waves
    for (const p of this.pulseWaves) {
      this.fxGfx.lineStyle(8, 0x38f6ff, p.alpha * 0.28);
      this.fxGfx.strokeCircle(p.x, p.y, p.radius);
      this.fxGfx.lineStyle(2.5, 0xe0faff, p.alpha * 0.95);
      this.fxGfx.strokeCircle(p.x, p.y, p.radius);
    }

    // Citation Lock Beams
    for (const b of this.beams) {
      const a = Math.max(0, 1 - b.timer / b.duration);
      this.fxGfx.lineStyle(6, b.color, a * 0.28);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(b.fromX, b.fromY);
      this.fxGfx.lineTo(b.toX, b.toY);
      this.fxGfx.strokePath();

      this.fxGfx.lineStyle(2, 0xffffff, a * 0.9);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(b.fromX, b.fromY);
      this.fxGfx.lineTo(b.toX, b.toY);
      this.fxGfx.strokePath();
    }

    // Selected Target Tactical Lock Reticle
    if (this.phase === 'playing' && this.selectedTargetId !== null) {
      const sel = this.targets.find(
        (t) => t.id === this.selectedTargetId && t.status === 'active'
      );
      if (sel) {
        const r = 34 + Math.sin(this.simTime * 7) * 2.5;
        const col = sel.smogInterference > 0.35 ? 0xfbbf24 : 0x38f6ff;
        this.fxGfx.lineStyle(2, col, 0.95);

        // 4 corner brackets
        const br = 11;
        // Top-left
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(sel.x - r, sel.y - r + br);
        this.fxGfx.lineTo(sel.x - r, sel.y - r);
        this.fxGfx.lineTo(sel.x - r + br, sel.y - r);
        // Top-right
        this.fxGfx.moveTo(sel.x + r - br, sel.y - r);
        this.fxGfx.lineTo(sel.x + r, sel.y - r);
        this.fxGfx.lineTo(sel.x + r, sel.y - r + br);
        // Bottom-right
        this.fxGfx.moveTo(sel.x + r, sel.y + r - br);
        this.fxGfx.lineTo(sel.x + r, sel.y + r);
        this.fxGfx.lineTo(sel.x + r - br, sel.y + r);
        // Bottom-left
        this.fxGfx.moveTo(sel.x - r + br, sel.y + r);
        this.fxGfx.lineTo(sel.x - r, sel.y + r);
        this.fxGfx.lineTo(sel.x - r, sel.y + r - br);
        this.fxGfx.strokePath();

        // Faint tether line from Observatory Dish to locked target
        this.fxGfx.lineStyle(1, col, 0.25);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(this.obsX, this.obsY);
        this.fxGfx.lineTo(sel.x, sel.y);
        this.fxGfx.strokePath();
      }
    }
  }

  private handleRadarClick(px: number, py: number): void {
    let best: RadarTarget | null = null;
    let bestDist = 88; // Generous tap/click halo around target or its inner wavefronts
    for (const t of this.targets) {
      if (t.status !== 'active') continue;
      const d = Math.hypot(t.x - px, t.y - py);
      if (d < bestDist) {
        bestDist = d;
        best = t;
      }
    }
    if (best) {
      this.selectedTargetId = best.id;
      this.audio?.play('lock');
      this.emitHudSnapshot();
    }
  }

  private autoSelectNearestTarget(): void {
    const active = this.targets.filter((t) => t.status === 'active');
    if (active.length === 0) {
      this.selectedTargetId = null;
      return;
    }
    // Prioritize target closest to the Radar Gate
    active.sort((a, b) => b.x - a.x);
    this.selectedTargetId = active[0].id;
  }

  private pushCitationRecord(
    target: RadarTarget,
    estSpeed: number,
    fine: number,
    verdict: CitationRecord['verdict'],
    accuracyPct: number
  ): void {
    this.recentCitations.unshift({
      id: this.nextCitationId++,
      callsign: target.callsign,
      kind: target.kind,
      trueSpeed: target.trueSpeed,
      estSpeed,
      fine,
      verdict,
      accuracyPct,
    });
    if (this.recentCitations.length > 4) {
      this.recentCitations.length = 4;
    }
  }

  private addCallout(x: number, y: number, text: string, color: string): void {
    const obj = this.add
      .text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#040914',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(10);

    this.calloutTexts.push({
      obj,
      data: {
        x,
        y,
        vy: -26,
        text,
        color,
        timer: 0,
        duration: 1.35,
      },
    });
  }

  private showBanner(
    title: string,
    subtitle: string,
    tone: 'cyan' | 'amber' | 'red' | 'green',
    durationSec: number
  ): void {
    this.banner = { title, subtitle, tone };
    this.bannerTimer = durationSec;
  }

  private setFeedback(text: string, tone: 'good' | 'bad' | 'info'): void {
    this.feedbackSeq += 1;
    this.lastFeedback = { text, tone, seq: this.feedbackSeq };
  }

  private destroyTarget(t: RadarTarget): void {
    t.sprite?.destroy();
    const lbl = this.targetLabels.get(t.id);
    if (lbl) {
      lbl.destroy();
      this.targetLabels.delete(t.id);
    }
  }

  private clearAllEntities(): void {
    for (const t of this.targets) {
      this.destroyTarget(t);
    }
    this.targets = [];
    for (const c of this.calloutTexts) {
      c.obj.destroy();
    }
    this.calloutTexts = [];
    this.pulseWaves = [];
    this.beams = [];
  }

  private emitHudSnapshot(): void {
    let selectedPayload: HudSnapshot['selectedTarget'] = null;
    if (this.phase === 'playing' && this.selectedTargetId !== null) {
      const sel = this.targets.find(
        (t) => t.id === this.selectedTargetId && t.status === 'active'
      );
      if (sel) {
        const readout = computeDopplerReadout(
          sel.trueSpeed,
          sel.f0,
          this.stats.waveSpeed,
          sel.smogInterference,
          this.simTime,
          sel.noiseSeed
        );
        const gateProgress = Phaser.Math.Clamp(sel.x / Math.max(1, this.gateX), 0, 1);
        selectedPayload = {
          id: sel.id,
          callsign: sel.callsign,
          kind: sel.kind,
          corridorLabel: this.corridors[sel.corridorId]?.label ?? 'LANE A',
          speedLimit: sel.speedLimit,
          trueSpeed: sel.trueSpeed,
          readout,
          gateProgress,
          isUrgent: gateProgress > 0.72,
        };
      }
    }

    this.bus.emit('snapshot', {
      phase: this.phase,
      stats: { ...this.stats },
      selectedTarget: selectedPayload,
      recentCitations: [...this.recentCitations],
      banner: this.banner ? { ...this.banner } : null,
      lastFeedback: this.lastFeedback ? { ...this.lastFeedback } : null,
    });
  }
}
