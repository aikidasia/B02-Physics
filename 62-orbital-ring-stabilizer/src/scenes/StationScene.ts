import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  CRITICAL_AC,
  MAX_R,
  MAX_V,
  MIN_R,
  MIN_V,
  clamp,
  classifyGravity,
  computeAngularVelocity,
  computeCentripetalAccel,
  computeTetherTensionKN,
  getDockingRateForSpeed,
  getMissionForIndex,
  getToleranceForSpeed,
} from '../physics';
import type {
  BulkheadRuntime,
  PodRuntime,
  ScreenMode,
  ShuttleRuntime,
  SpeedMultiplier,
  TelemetrySnapshot,
} from '../types';
import { AudioManager } from '../audio';
import { loadBestScore, saveBestScore } from '../platform';

const POD_COUNT = 4;
const MAX_LIVES = 3;

export class StationScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();
  private audio!: AudioManager;

  // Screen & simulation state
  private screenMode: ScreenMode = 'title';
  private paused = false;
  private missionIndex = 0;
  private missionsCleared = 0;
  private score = 0;
  private bestScore = 0;
  private lives = MAX_LIVES;
  private speedMultiplier: SpeedMultiplier = 1;

  // Physics parameters
  private v = 22.14; // m/s (sqrt(9.8 * 50) ≈ 22.14)
  private r = 50.0; // m
  private ringAngle = 0;
  private stabilizeProgress = 0; // 0..1
  private overloadTimer = 0;
  private outOfBoundsTimer = 0;
  private shuttleTimer = 4.2;
  private breachTimer = 11.0;
  private nextShuttleId = 1;
  private simTime = 0;
  private screenShake = 0;

  // Alert state
  private alertText = '';
  private alertLevel: 'info' | 'warn' | 'danger' | '' = '';
  private alertHoldTimer = 0;
  private gameoverReason = '';

  // Entities
  private pods: PodRuntime[] = [];
  private bulkheads: BulkheadRuntime[] = [];
  private shuttles: ShuttleRuntime[] = [];

  // Layout geometry
  private cx = 640;
  private cy = 360;
  private maxRingPx = 220;
  private minRingPx = 75;
  private hubScale = 0.25;
  private podScale = 0.22;
  private bulkheadScale = 0.14;
  private shuttleScale = 0.24;

  // Phaser Display Objects
  private bgImage!: Phaser.GameObjects.Image;
  private gfx!: Phaser.GameObjects.Graphics;
  private hubSprite!: Phaser.GameObjects.Image;
  private podSprites: Phaser.GameObjects.Image[] = [];
  private bulkheadSprites: Phaser.GameObjects.Image[] = [];
  private bulkheadLabels: Phaser.GameObjects.Text[] = [];
  private shuttleSprites = new Map<number, Phaser.GameObjects.Image>();
  private acLabel!: Phaser.GameObjects.Text;
  private vLabel!: Phaser.GameObjects.Text;
  private tangentLabel!: Phaser.GameObjects.Text;
  private pinnedLabel!: Phaser.GameObjects.Text;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    W: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
    THREE: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
  };

  private telemetryAccum = 0;
  private lastSnapshot!: TelemetrySnapshot;

  constructor() {
    super({ key: 'StationScene' });
  }

  public setAudioManager(audio: AudioManager): void {
    this.audio = audio;
  }

  public init(): void {
    this.screenMode = 'title';
    this.paused = false;
    this.missionIndex = 0;
    this.missionsCleared = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.speedMultiplier = 1;
    this.v = 22.14;
    this.r = 50.0;
    this.ringAngle = 0;
    this.stabilizeProgress = 0;
    this.overloadTimer = 0;
    this.outOfBoundsTimer = 0;
    this.shuttleTimer = 4.2;
    this.breachTimer = 11.0;
    this.simTime = 0;
    this.screenShake = 0;
    this.alertText = '';
    this.alertLevel = '';
    this.alertHoldTimer = 0;
    this.gameoverReason = '';
    this.shuttles = [];
    this.shuttleSprites.clear();
    this.podSprites = [];
    this.bulkheadSprites = [];
    this.bulkheadLabels = [];

    this.pods = Array.from({ length: POD_COUNT }, (_, i) => ({
      index: i,
      baseAngle: (i * Math.PI) / 2,
      detached: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rotation: 0,
      trail: [],
    }));

    this.bulkheads = Array.from({ length: POD_COUNT }, (_, i) => ({
      index: i,
      baseAngle: (i * Math.PI) / 2 + Math.PI / 4,
      breached: false,
      breachTimer: 0,
    }));
  }

  public preload(): void {
    if (!this.textures.exists('space_backdrop')) {
      this.load.image('space_backdrop', 'assets/backgrounds/space_backdrop.png');
    }
    if (!this.textures.exists('station_hub')) {
      this.load.image('station_hub', 'assets/sprites/station_hub.png');
    }
    if (!this.textures.exists('hab_pod')) {
      this.load.image('hab_pod', 'assets/sprites/hab_pod.png');
    }
    if (!this.textures.exists('docking_shuttle')) {
      this.load.image('docking_shuttle', 'assets/sprites/docking_shuttle.png');
    }
    if (!this.textures.exists('bulkhead_panel')) {
      this.load.spritesheet('bulkhead_panel', 'assets/sprites/bulkhead_panel_2x1.png', {
        frameWidth: 256,
        frameHeight: 256,
      });
    }
  }

  public create(): void {
    this.bgImage = this.add.image(0, 0, 'space_backdrop').setOrigin(0.5, 0.5).setDepth(0);
    this.gfx = this.add.graphics().setDepth(5);
    this.hubSprite = this.add.image(0, 0, 'station_hub').setOrigin(0.5, 0.5).setDepth(10);

    // 4 habitable pods
    for (let i = 0; i < POD_COUNT; i++) {
      const podImg = this.add.image(0, 0, 'hab_pod').setOrigin(0.5, 0.5).setDepth(12);
      this.podSprites.push(podImg);
    }

    // 4 interactive bulkhead override switches on the central hub
    for (let i = 0; i < POD_COUNT; i++) {
      const bh = this.add
        .image(0, 0, 'bulkhead_panel', 0)
        .setOrigin(0.5, 0.5)
        .setDepth(14)
        .setInteractive({ useHandCursor: true });

      bh.on('pointerdown', () => {
        this.audio?.unlock();
        this.handleBulkheadClick(i);
      });
      this.bulkheadSprites.push(bh);

      const lbl = this.add
        .text(0, 0, 'SEAL!', {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#ffe4e6',
          backgroundColor: '#9f1239',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5)
        .setDepth(22)
        .setVisible(false);
      this.bulkheadLabels.push(lbl);
    }

    // Crisp vector & state labels
    this.acLabel = this.add
      .text(0, 0, 'ac', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e0f2fe',
        backgroundColor: 'rgba(7, 24, 58, 0.82)',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);

    this.vLabel = this.add
      .text(0, 0, 'v', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fef3c7',
        backgroundColor: 'rgba(7, 24, 58, 0.82)',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);

    this.tangentLabel = this.add
      .text(0, 0, 'INERTIA: TANGENT PATH', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fef08a',
        backgroundColor: 'rgba(120, 53, 15, 0.9)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21)
      .setVisible(false);

    this.pinnedLabel = this.add
      .text(0, 0, 'HIGH-G: CREW PINNED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffe4e6',
        backgroundColor: 'rgba(136, 19, 55, 0.92)',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21)
      .setVisible(false);

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        ONE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        THREE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
    }

    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Load saved best score asynchronously without blocking boot
    void loadBestScore().then((best) => {
      this.bestScore = Math.max(this.bestScore, best);
      this.emitTelemetry();
    });

    this.syncVisuals();
    this.emitTelemetry();
    this.bus.emit('ready');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(240, gameSize.height);

    // Reserve safe margins for top HUD and bottom control deck
    const topSafe = h < 480 ? 78 : w < 640 ? 150 : 108;
    const bottomSafe = h < 480 ? 72 : w < 640 ? 148 : 98;
    const availH = Math.max(150, h - topSafe - bottomSafe);
    const availW = Math.max(200, w - 40);
    const playDim = Math.min(availW, availH);

    this.cx = w * 0.5;
    this.cy = topSafe + availH * 0.5;

    this.maxRingPx = clamp(playDim * 0.42, 90, 260);
    this.minRingPx = clamp(playDim * 0.19, 52, 118);

    const hubDiameter = clamp(playDim * 0.24, 72, 146);
    this.hubScale = hubDiameter / 512;
    this.podScale = clamp(playDim * 0.115, 36, 68) / 256;
    this.bulkheadScale = clamp(hubDiameter * 0.29, 28, 46) / 256;
    this.shuttleScale = clamp(playDim * 0.125, 38, 72) / 256;

    // Cover background seamlessly
    if (this.bgImage) {
      this.bgImage.setPosition(this.cx, this.cy);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.04);
    }

    if (this.hubSprite) {
      this.hubSprite.setPosition(this.cx, this.cy).setScale(this.hubScale);
    }

    for (const p of this.podSprites) {
      p.setScale(this.podScale);
    }
    for (const b of this.bulkheadSprites) {
      b.setScale(this.bulkheadScale);
      // Generous >= 44px effective tap target
      const hitRadius = Math.max(145, (24 / Math.max(0.05, this.bulkheadScale)));
      b.setInteractive(new Phaser.Geom.Circle(128, 128, hitRadius), Phaser.Geom.Circle.Contains);
    }
    for (const s of this.shuttleSprites.values()) {
      s.setScale(this.shuttleScale);
    }
  }

  public startGame(): void {
    this.audio?.unlock();
    this.audio?.playSfx('ui_click', 0.6);
    this.resetRunState();
    this.screenMode = 'playing';
    this.showAlert('MISSION 01 ACTIVE — MAINTAIN 9.8 m/s²', 'info', 2.8);
    this.emitTelemetry();
  }

  public restartGame(): void {
    this.audio?.unlock();
    this.audio?.playSfx('ui_click', 0.6);
    this.resetRunState();
    this.screenMode = 'playing';
    this.showAlert('STATION RELAUNCHED — STABILIZE RING', 'info', 2.5);
    this.emitTelemetry();
  }

  private resetRunState(): void {
    this.missionIndex = 0;
    this.missionsCleared = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.speedMultiplier = 1;
    this.v = 22.14;
    this.r = 50.0;
    this.stabilizeProgress = 0;
    this.overloadTimer = 0;
    this.outOfBoundsTimer = 0;
    this.shuttleTimer = 3.8;
    this.breachTimer = 10.5;
    this.gameoverReason = '';
    this.clearShuttles();
    for (const pod of this.pods) {
      pod.detached = false;
      pod.trail = [];
    }
    for (const bh of this.bulkheads) {
      bh.breached = false;
      bh.breachTimer = 0;
    }
  }

  private clearShuttles(): void {
    this.shuttles = [];
    for (const spr of this.shuttleSprites.values()) {
      spr.destroy();
    }
    this.shuttleSprites.clear();
  }

  public setParams(v: number, r: number): void {
    this.v = clamp(Number.isFinite(v) ? v : this.v, MIN_V, MAX_V);
    this.r = clamp(Number.isFinite(r) ? r : this.r, MIN_R, MAX_R);
    this.emitTelemetry();
  }

  public adjustV(delta: number): void {
    this.setParams(this.v + delta, this.r);
  }

  public adjustR(delta: number): void {
    this.setParams(this.v, this.r + delta);
  }

  public setSpeedMultiplier(mult: SpeedMultiplier): void {
    this.speedMultiplier = mult;
    this.audio?.playSfx('ui_click', 0.5);
    const tol = getToleranceForSpeed(mult).toFixed(2);
    this.showAlert(`OPS SPEED ${mult}× — MARGIN ±${tol} m/s²`, 'info', 2.0);
    this.emitTelemetry();
  }

  public cutTether(podIndex?: number): void {
    const attached = this.pods.filter((p) => !p.detached);
    if (attached.length === 0) return;
    const target =
      podIndex !== undefined && !this.pods[podIndex]?.detached
        ? this.pods[podIndex]
        : attached[0];

    const ringPx = this.radiusToPixels(this.r);
    const theta = this.ringAngle + target.baseAngle;
    const omega = computeAngularVelocity(this.v, this.r);
    // Visual tangential speed in px/s
    const pxSpeed = clamp(omega * ringPx * 1.45, 90, 320);

    target.detached = true;
    target.x = this.cx + Math.cos(theta) * ringPx;
    target.y = this.cy + Math.sin(theta) * ringPx;
    // Exact perpendicular tangent vector (-sin θ, cos θ) for counter-clockwise / clockwise rotation
    target.vx = -Math.sin(theta) * pxSpeed;
    target.vy = Math.cos(theta) * pxSpeed;
    target.rotation = theta;
    target.trail = [{ x: target.x, y: target.y }];

    this.screenShake = 8;
    this.audio?.playSfx('tether_snap', 0.75);
    this.showAlert('TETHER SNAPPED — POD FLYING ALONG TANGENT!', 'danger', 3.4);
    this.emitTelemetry();
  }

  public reconnectPods(): void {
    let reconnected = 0;
    for (const pod of this.pods) {
      if (pod.detached) {
        pod.detached = false;
        pod.trail = [];
        reconnected++;
      }
    }
    if (reconnected > 0) {
      this.audio?.playSfx('bulkhead_seal', 0.6);
      this.showAlert('MAG-TETHERS RECONNECTED — RESUME STABILIZATION', 'info', 2.2);
      this.emitTelemetry();
    }
  }

  public sealAllBulkheads(): void {
    for (let i = 0; i < this.bulkheads.length; i++) {
      if (this.bulkheads[i].breached) {
        this.handleBulkheadClick(i);
      }
    }
  }

  private handleBulkheadClick(index: number): void {
    const bh = this.bulkheads[index];
    if (!bh || !bh.breached) {
      this.audio?.playSfx('ui_click', 0.35);
      return;
    }
    bh.breached = false;
    bh.breachTimer = 0;
    this.score += 150 * this.speedMultiplier;
    this.updateBestScore();
    this.audio?.playSfx('bulkhead_seal', 0.75);
    this.showAlert(`BULKHEAD ${index + 1} SEALED (+${150 * this.speedMultiplier})`, 'info', 2.0);
    this.emitTelemetry();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.pollRealtimeInputs(dt);
    this.stepSimulation(dt);
  }

  private pollRealtimeInputs(dt: number): void {
    if (this.screenMode !== 'playing') return;

    const vRate = 12.0; // m/s per sec
    const rRate = 28.0; // m per sec
    let dv = 0;
    let dr = 0;

    if (this.cursors?.up.isDown || this.keys?.W.isDown) dv += vRate * dt;
    if (this.cursors?.down.isDown || this.keys?.S.isDown) dv -= vRate * dt;
    if (this.cursors?.right.isDown || this.keys?.D.isDown) dr += rRate * dt;
    if (this.cursors?.left.isDown || this.keys?.A.isDown) dr -= rRate * dt;

    if (Phaser.Input.Keyboard.JustDown(this.keys?.ONE!)) this.setSpeedMultiplier(1);
    if (Phaser.Input.Keyboard.JustDown(this.keys?.TWO!)) this.setSpeedMultiplier(2);
    if (Phaser.Input.Keyboard.JustDown(this.keys?.THREE!)) this.setSpeedMultiplier(3);
    if (Phaser.Input.Keyboard.JustDown(this.keys?.SPACE!)) {
      const breached = this.bulkheads.findIndex((b) => b.breached);
      if (breached >= 0) this.handleBulkheadClick(breached);
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const axX = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
      const axY = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
      dv += -axY * vRate * dt;
      dr += axX * rRate * dt;
    }

    if (dv !== 0 || dr !== 0) {
      this.v = clamp(this.v + dv, MIN_V, MAX_V);
      this.r = clamp(this.r + dr, MIN_R, MAX_R);
    }
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 28);
    }
    if (this.alertHoldTimer > 0) {
      this.alertHoldTimer = Math.max(0, this.alertHoldTimer - dt);
      if (this.alertHoldTimer === 0) {
        this.alertText = '';
        this.alertLevel = '';
      }
    }

    const omega = computeAngularVelocity(this.v, this.r);
    // Keep visual angular spin smooth and legible
    const visualOmega = clamp(omega * 1.35, 0.14, 3.8);
    this.ringAngle = (this.ringAngle + visualOmega * dt) % (Math.PI * 2);

    // Update detached pods flying off along their exact tangent line (Newton's 1st Law)
    for (const pod of this.pods) {
      if (pod.detached) {
        pod.x += pod.vx * dt;
        pod.y += pod.vy * dt;
        pod.rotation += 0.65 * dt;
        const last = pod.trail[pod.trail.length - 1];
        if (!last || Math.hypot(pod.x - last.x, pod.y - last.y) > 8) {
          pod.trail.push({ x: pod.x, y: pod.y });
          if (pod.trail.length > 42) pod.trail.shift();
        }
      }
    }

    if (this.screenMode === 'playing') {
      this.stepGameplay(dt);
    }

    this.syncVisuals();

    this.telemetryAccum += dt;
    if (this.telemetryAccum >= 0.05) {
      this.telemetryAccum = 0;
      this.emitTelemetry();
    }
  }

  private stepGameplay(dt: number): void {
    const mission = getMissionForIndex(this.missionIndex);
    const tolerance = getToleranceForSpeed(this.speedMultiplier);
    const ac = computeCentripetalAccel(this.v, this.r);
    const status = classifyGravity(ac, mission.targetAc, tolerance);
    const rate = getDockingRateForSpeed(this.speedMultiplier);
    const detachedCount = this.pods.filter((p) => p.detached).length;
    const breachedCount = this.bulkheads.filter((b) => b.breached).length;

    // 1. Stabilization progress when in nominal gravity with all pods attached & sealed
    if (status === 'nominal' && detachedCount === 0 && breachedCount === 0) {
      this.stabilizeProgress = Math.min(1, this.stabilizeProgress + (dt * rate) / mission.stabilizeSeconds);
      this.score += dt * 45 * this.speedMultiplier;
      this.overloadTimer = Math.max(0, this.overloadTimer - dt * 2.0);
      this.outOfBoundsTimer = Math.max(0, this.outOfBoundsTimer - dt * 1.5);

      if (this.stabilizeProgress >= 1) {
        this.completeMission();
        return;
      }
    } else {
      // Slight decay when out of bounds or breached
      this.stabilizeProgress = Math.max(0, this.stabilizeProgress - dt * 0.035);
      if (status !== 'nominal') {
        this.outOfBoundsTimer += dt;
        if (this.outOfBoundsTimer > 1.0) {
          this.audio?.playAlarmPulse();
        }
      }
    }

    // 2. High-G critical overload -> Tether snap!
    if (status === 'critical_high_g') {
      this.overloadTimer += dt;
      this.audio?.playAlarmPulse();
      if (this.overloadTimer >= 2.6 && detachedCount < POD_COUNT) {
        this.overloadTimer = 0;
        this.cutTether();
        this.damageStation('Tether snapped under critical centripetal load!');
        if (this.screenMode !== 'playing') return;
      }
    } else {
      this.overloadTimer = Math.max(0, this.overloadTimer - dt);
    }

    // 3. Bulkhead breach timers
    for (const bh of this.bulkheads) {
      if (bh.breached) {
        bh.breachTimer += dt;
        this.audio?.playAlarmPulse();
        if (bh.breachTimer >= 11.0) {
          bh.breached = false;
          bh.breachTimer = 0;
          this.damageStation('Unsealed bulkhead breach depressurized hub sector!');
          if (this.screenMode !== 'playing') return;
        }
      }
    }

    // 4. Spawn docking shuttles
    this.shuttleTimer -= dt * rate;
    if (this.shuttleTimer <= 0 && this.shuttles.length < 2) {
      this.spawnShuttle();
      this.shuttleTimer = mission.shuttleInterval;
    }

    // 5. Periodic bulkhead breach hazard
    this.breachTimer -= dt * (0.8 + 0.25 * this.speedMultiplier);
    if (this.breachTimer <= 0) {
      this.breachTimer = clamp(12.5 - this.missionIndex * 0.8, 7.0, 12.5);
      if (breachedCount < 2 && Math.random() < mission.breachChance) {
        this.triggerRandomBreach();
      }
    }

    // 6. Advance active shuttles
    this.updateShuttles(dt * rate);
  }

  private completeMission(): void {
    this.missionsCleared++;
    const bonus = 500 * this.speedMultiplier;
    this.score += bonus;
    this.updateBestScore();
    this.missionIndex++;
    this.stabilizeProgress = 0;
    this.clearShuttles();
    this.reconnectPods();
    for (const bh of this.bulkheads) {
      bh.breached = false;
      bh.breachTimer = 0;
    }
    const next = getMissionForIndex(this.missionIndex);
    this.audio?.playSfx('level_clear', 0.75);
    this.showAlert(`MISSION CLEARED (+${bonus})! NEXT TARGET: ${next.targetAc.toFixed(1)} m/s²`, 'info', 3.4);
    this.emitTelemetry();
  }

  private damageStation(reason: string): void {
    this.lives = Math.max(0, this.lives - 1);
    this.screenShake = 10;
    if (this.lives <= 0) {
      this.screenMode = 'gameover';
      this.gameoverReason = reason;
      this.updateBestScore();
      this.emitTelemetry();
    } else {
      this.showAlert(`${reason} (${this.lives} INTEGRITY LEFT)`, 'danger', 3.2);
      this.emitTelemetry();
    }
  }

  private triggerRandomBreach(): void {
    const sealed = this.bulkheads.filter((b) => !b.breached);
    if (sealed.length === 0) return;
    const pick = sealed[Math.floor(Math.random() * sealed.length)];
    pick.breached = true;
    pick.breachTimer = 0;
    this.audio?.playAlarmPulse();
    this.showAlert(`BREACH ON BULKHEAD ${pick.index + 1} — CLICK HATCH TO SEAL!`, 'danger', 3.2);
    this.emitTelemetry();
  }

  private spawnShuttle(): void {
    const attachedPods = this.pods.filter((p) => !p.detached);
    if (attachedPods.length === 0) return;
    const target = attachedPods[Math.floor(Math.random() * attachedPods.length)];
    const startAngle = Math.random() * Math.PI * 2;
    const startDist = Math.max(this.scale.width, this.scale.height) * 0.58;

    // Realistic momentum & tether shift on docking
    const vDir = Math.random() < 0.55 ? 1 : -1;
    const rDir = Math.random() < 0.5 ? 1 : -1;
    const deltaV = Number((vDir * (2.2 + Math.random() * 2.6)).toFixed(1));
    const deltaR = Math.round(rDir * (4 + Math.random() * 7));

    const shuttle: ShuttleRuntime = {
      id: this.nextShuttleId++,
      targetPodIndex: target.index,
      phase: 'approaching',
      progress: 0,
      startAngle,
      startDist,
      x: this.cx + Math.cos(startAngle) * startDist,
      y: this.cy + Math.sin(startAngle) * startDist,
      rotation: startAngle + Math.PI,
      deltaV,
      deltaR,
      dwellTimer: 0,
    };
    this.shuttles.push(shuttle);

    const spr = this.add
      .image(shuttle.x, shuttle.y, 'docking_shuttle')
      .setOrigin(0.5, 0.5)
      .setScale(this.shuttleScale)
      .setDepth(16);
    this.shuttleSprites.set(shuttle.id, spr);

    this.showAlert('INCOMING SHUTTLE — PREPARE TO REBALANCE v & r', 'info', 2.2);
  }

  private updateShuttles(dt: number): void {
    const ringPx = this.radiusToPixels(this.r);

    for (let i = this.shuttles.length - 1; i >= 0; i--) {
      const s = this.shuttles[i];
      const pod = this.pods[s.targetPodIndex];
      const theta = this.ringAngle + pod.baseAngle;
      const dockRadius = ringPx + 30;
      const targetX = pod.detached ? pod.x : this.cx + Math.cos(theta) * dockRadius;
      const targetY = pod.detached ? pod.y : this.cy + Math.sin(theta) * dockRadius;

      if (s.phase === 'approaching') {
        s.progress = Math.min(1, s.progress + dt * 0.36);
        const ease = 1 - Math.pow(1 - s.progress, 2);
        const startX = this.cx + Math.cos(s.startAngle) * s.startDist;
        const startY = this.cy + Math.sin(s.startAngle) * s.startDist;
        const prevX = s.x;
        const prevY = s.y;
        s.x = Phaser.Math.Linear(startX, targetX, ease);
        s.y = Phaser.Math.Linear(startY, targetY, ease);
        s.rotation = Math.atan2(s.y - prevY, s.x - prevX);

        if (s.progress >= 1) {
          s.phase = 'docked';
          s.dwellTimer = 1.6;
          // Apply realistic velocity and radius shift
          this.v = clamp(this.v + s.deltaV, MIN_V, MAX_V);
          this.r = clamp(this.r + s.deltaR, MIN_R, MAX_R);
          this.audio?.playSfx('dock_chime', 0.72);
          const vSign = s.deltaV >= 0 ? '+' : '';
          const rSign = s.deltaR >= 0 ? '+' : '';
          this.showAlert(
            `SHUTTLE DOCKED: v ${vSign}${s.deltaV.toFixed(1)} m/s, r ${rSign}${s.deltaR} m — REBALANCE!`,
            'warn',
            3.2,
          );
          this.emitTelemetry();
        }
      } else if (s.phase === 'docked') {
        s.x = targetX;
        s.y = targetY;
        s.rotation = theta + Math.PI; // Nose docked into outer rim
        s.dwellTimer -= dt;
        if (s.dwellTimer <= 0) {
          s.phase = 'departing';
          s.progress = 0;
          s.startAngle = theta;
        }
      } else {
        s.progress += dt * 0.55;
        const departDist = dockRadius + s.progress * 520;
        s.x = this.cx + Math.cos(s.startAngle) * departDist;
        s.y = this.cy + Math.sin(s.startAngle) * departDist;
        s.rotation = s.startAngle;
        if (s.progress >= 1.2) {
          const spr = this.shuttleSprites.get(s.id);
          if (spr) spr.destroy();
          this.shuttleSprites.delete(s.id);
          this.shuttles.splice(i, 1);
          continue;
        }
      }

      const spr = this.shuttleSprites.get(s.id);
      if (spr) {
        spr.setPosition(s.x, s.y).setRotation(s.rotation);
      }
    }
  }

  private radiusToPixels(rMeters: number): number {
    const t = clamp((rMeters - MIN_R) / (MAX_R - MIN_R), 0, 1);
    return Phaser.Math.Linear(this.minRingPx, this.maxRingPx, t);
  }

  private syncVisuals(): void {
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const ox = this.cx + shakeX;
    const oy = this.cy + shakeY;

    const ringPx = this.radiusToPixels(this.r);
    const mission = getMissionForIndex(this.missionIndex);
    const tol = getToleranceForSpeed(this.speedMultiplier);
    const ac = computeCentripetalAccel(this.v, this.r);
    const status = classifyGravity(ac, mission.targetAc, tol);

    this.hubSprite.setPosition(ox, oy).setRotation(this.ringAngle);

    this.gfx.clear();

    // 1. Subtle blueprint orbital reference rings
    this.gfx.lineStyle(1, 0x3b82f6, 0.22);
    this.gfx.strokeCircle(ox, oy, this.minRingPx);
    this.gfx.strokeCircle(ox, oy, (this.minRingPx + this.maxRingPx) * 0.5);
    this.gfx.strokeCircle(ox, oy, this.maxRingPx);

    // Active orbital ring circumference
    const ringColor =
      status === 'critical_high_g'
        ? 0xf43f5e
        : status === 'high_g'
          ? 0xfb7185
          : status === 'low_g'
            ? 0xfbbf24
            : 0x38bdf8;
    this.gfx.lineStyle(2.5, ringColor, 0.55);
    this.gfx.strokeCircle(ox, oy, ringPx);

    // 2. Shuttle approach lines
    for (const s of this.shuttles) {
      if (s.phase === 'approaching') {
        const pod = this.pods[s.targetPodIndex];
        const theta = this.ringAngle + pod.baseAngle;
        const tx = ox + Math.cos(theta) * (ringPx + 30);
        const ty = oy + Math.sin(theta) * (ringPx + 30);
        this.drawDashedLine(s.x, s.y, tx, ty, 0x38bdf8, 0.65, 10, 7);
      }
    }

    // 3. Tether spokes, pods, and glowing physics vectors
    const tetherColor =
      status === 'critical_high_g'
        ? 0xf43f5e
        : status === 'high_g'
          ? 0xf59e0b
          : 0xe0f2fe;

    let anyDetachedPod: PodRuntime | null = null;
    let firstAttachedPodPos: { x: number; y: number; theta: number } | null = null;

    for (let i = 0; i < POD_COUNT; i++) {
      const pod = this.pods[i];
      const spr = this.podSprites[i];
      const theta = this.ringAngle + pod.baseAngle;

      if (!pod.detached) {
        const px = ox + Math.cos(theta) * ringPx;
        const py = oy + Math.sin(theta) * ringPx;
        pod.x = px;
        pod.y = py;
        pod.rotation = theta;

        // Draw structural tether spoke with subtle glow
        const hubEdge = 170 * this.hubScale;
        const sx = ox + Math.cos(theta) * hubEdge;
        const sy = oy + Math.sin(theta) * hubEdge;

        this.gfx.lineStyle(7, tetherColor, 0.22);
        this.gfx.lineBetween(sx, sy, px, py);
        this.gfx.lineStyle(2.5, tetherColor, 0.95);
        this.gfx.lineBetween(sx, sy, px, py);

        spr.setPosition(px, py).setRotation(theta);

        // High-G pinning red tint
        if (status === 'critical_high_g' || status === 'high_g') {
          const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 12);
          spr.setTint(pulse > 0.4 ? 0xfda4af : 0xf43f5e);
        } else {
          spr.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }

        // Draw glowing Centripetal Acceleration vector (ac) pointing INWARD toward hub
        const acLen = clamp(24 + ac * 4.4, 24, Math.max(40, ringPx - hubEdge - 8));
        const inX = -Math.cos(theta);
        const inY = -Math.sin(theta);
        const acStartX = px + inX * 20;
        const acStartY = py + inY * 20;
        const acEndX = acStartX + inX * acLen;
        const acEndY = acStartY + inY * acLen;
        this.drawGlowArrow(acStartX, acStartY, acEndX, acEndY, 0x38bdf8, 0xe0f2fe);

        // Draw glowing Tangential Velocity vector (v) pointing ALONG TANGENT
        const vLen = clamp(24 + this.v * 2.1, 24, 115);
        const tanX = -Math.sin(theta);
        const tanY = Math.cos(theta);
        const vStartX = px + tanX * 18;
        const vStartY = py + tanY * 18;
        const vEndX = vStartX + tanX * vLen;
        const vEndY = vStartY + tanY * vLen;
        this.drawGlowArrow(vStartX, vStartY, vEndX, vEndY, 0xfbbf24, 0xfef3c7);

        if (!firstAttachedPodPos) {
          firstAttachedPodPos = { x: px, y: py, theta };
          this.acLabel
            .setPosition((acStartX + acEndX) * 0.5 + tanX * 14, (acStartY + acEndY) * 0.5 + tanY * 14)
            .setText(`ac ${ac.toFixed(1)}`)
            .setVisible(true);
          this.vLabel
            .setPosition(vEndX + tanX * 14, vEndY + tanY * 14)
            .setText(`v ${this.v.toFixed(1)}`)
            .setVisible(true);
        }
      } else {
        // Detached pod: straight-line inertial tangent trajectory
        anyDetachedPod = pod;
        spr.setPosition(pod.x, pod.y).setRotation(pod.rotation).setTint(0xfde047);

        if (pod.trail.length >= 2) {
          for (let k = 1; k < pod.trail.length; k++) {
            const p0 = pod.trail[k - 1];
            const p1 = pod.trail[k];
            const alpha = (k / pod.trail.length) * 0.85;
            this.gfx.lineStyle(3, 0xfef08a, alpha);
            this.gfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
          }
        }
      }
    }

    if (!firstAttachedPodPos) {
      this.acLabel.setVisible(false);
      this.vLabel.setVisible(false);
    }

    if (anyDetachedPod) {
      const clampedX = clamp(anyDetachedPod.x, 110, this.scale.width - 110);
      const clampedY = clamp(anyDetachedPod.y - 34, 115, this.scale.height - 115);
      this.tangentLabel.setPosition(clampedX, clampedY).setVisible(true);
    } else {
      this.tangentLabel.setVisible(false);
    }

    if (status === 'critical_high_g' || (status === 'high_g' && ac > mission.targetAc + 3.0)) {
      this.pinnedLabel.setPosition(ox, oy - ringPx - 28).setVisible(true);
    } else {
      this.pinnedLabel.setVisible(false);
    }

    // 4. Interactive bulkhead panels mounted around the hub
    const bhDist = 112 * this.hubScale;
    for (let i = 0; i < POD_COUNT; i++) {
      const bh = this.bulkheads[i];
      const spr = this.bulkheadSprites[i];
      const lbl = this.bulkheadLabels[i];
      const ang = this.ringAngle + bh.baseAngle;
      const bx = ox + Math.cos(ang) * bhDist;
      const by = oy + Math.sin(ang) * bhDist;

      spr.setPosition(bx, by).setRotation(ang).setFrame(bh.breached ? 1 : 0);

      if (bh.breached) {
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 11);
        const beaconR = 20 + pulse * 10;
        this.gfx.lineStyle(3, 0xf43f5e, 0.9);
        this.gfx.strokeCircle(bx, by, beaconR);
        lbl.setPosition(bx, by - 26).setVisible(true);
      } else {
        lbl.setVisible(false);
      }
    }
  }

  private drawGlowArrow(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    glowColor: number,
    coreColor: number,
  ): void {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = 10;
    const h1x = x2 - headLen * Math.cos(angle - Math.PI / 6);
    const h1y = y2 - headLen * Math.sin(angle - Math.PI / 6);
    const h2x = x2 - headLen * Math.cos(angle + Math.PI / 6);
    const h2y = y2 - headLen * Math.sin(angle + Math.PI / 6);

    // Outer glow
    this.gfx.lineStyle(7, glowColor, 0.28);
    this.gfx.lineBetween(x1, y1, x2, y2);

    // Core shaft
    this.gfx.lineStyle(2.5, coreColor, 0.96);
    this.gfx.lineBetween(x1, y1, x2, y2);

    // Arrowhead
    this.gfx.fillStyle(coreColor, 0.98);
    this.gfx.fillTriangle(x2, y2, h1x, h1y, h2x, h2y);
  }

  private drawDashedLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
    dashLen: number,
    gapLen: number,
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 1) return;
    const dx = (x2 - x1) / dist;
    const dy = (y2 - y1) / dist;
    this.gfx.lineStyle(2, color, alpha);
    let pos = 0;
    while (pos < dist) {
      const end = Math.min(dist, pos + dashLen);
      this.gfx.lineBetween(x1 + dx * pos, y1 + dy * pos, x1 + dx * end, y1 + dy * end);
      pos += dashLen + gapLen;
    }
  }

  private showAlert(text: string, level: 'info' | 'warn' | 'danger', duration = 2.5): void {
    this.alertText = text;
    this.alertLevel = level;
    this.alertHoldTimer = duration;
  }

  private updateBestScore(): void {
    const floored = Math.floor(this.score);
    if (floored > this.bestScore) {
      this.bestScore = floored;
      void saveBestScore(this.bestScore);
    }
  }

  public getTelemetry(): TelemetrySnapshot {
    const mission = getMissionForIndex(this.missionIndex);
    const tolerance = getToleranceForSpeed(this.speedMultiplier);
    const ac = computeCentripetalAccel(this.v, this.r);
    const tensionKN = computeTetherTensionKN(ac);
    const omega = computeAngularVelocity(this.v, this.r);
    const gravityStatus = classifyGravity(ac, mission.targetAc, tolerance);
    const detachedCount = this.pods.filter((p) => p.detached).length;
    const breachedCount = this.bulkheads.filter((b) => b.breached).length;
    const alarmActive =
      this.screenMode === 'playing' &&
      (gravityStatus === 'critical_high_g' ||
        (gravityStatus !== 'nominal' && this.outOfBoundsTimer > 0.7) ||
        detachedCount > 0 ||
        breachedCount > 0);

    let alertText = this.alertText;
    let alertLevel = this.alertLevel;
    if (!alertText && this.screenMode === 'playing') {
      if (breachedCount > 0) {
        alertText = 'HULL BREACH ACTIVE — CLICK FLASHING RED HATCH ON HUB!';
        alertLevel = 'danger';
      } else if (detachedCount > 0) {
        alertText = 'TETHER SNAPPED — CLICK RECONNECT PODS!';
        alertLevel = 'danger';
      } else if (gravityStatus === 'critical_high_g') {
        alertText = 'CRITICAL HIGH-G OVERLOAD — REDUCE v OR INCREASE r!';
        alertLevel = 'danger';
      } else if (gravityStatus === 'high_g') {
        alertText = 'HIGH-G WARNING: CREW PINNED — LOWER v OR EXTEND r';
        alertLevel = 'warn';
      } else if (gravityStatus === 'low_g') {
        alertText = 'LOW-G WARNING: WEIGHTLESS DRIFT — RAISE v OR SHORTEN r';
        alertLevel = 'warn';
      }
    }

    this.lastSnapshot = {
      screen: this.screenMode,
      missionIndex: this.missionIndex,
      missionCode: mission.code,
      missionName: mission.name,
      targetAc: mission.targetAc,
      tolerance,
      v: this.v,
      r: this.r,
      ac,
      tensionKN,
      omega,
      gravityStatus,
      speedMultiplier: this.speedMultiplier,
      progress: this.stabilizeProgress,
      score: Math.floor(this.score),
      bestScore: this.bestScore,
      lives: this.lives,
      maxLives: MAX_LIVES,
      missionsCleared: this.missionsCleared,
      detachedCount,
      breachedCount,
      alarmActive,
      alertText,
      alertLevel,
      gameoverReason: this.gameoverReason,
    };
    return this.lastSnapshot;
  }

  private emitTelemetry(): void {
    const snap = this.getTelemetry();
    this.bus.emit('telemetry', snap);
  }
}
