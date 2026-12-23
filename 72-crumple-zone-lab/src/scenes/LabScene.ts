import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { AIRBAGS, BARRIERS, BUMPERS, SCENARIOS } from '../config';
import { computeImpactSimulation, getLoadoutTotalMass } from '../physics';
import {
  GamePhase,
  ImpactSummary,
  LoadoutState,
  SandboxParams,
  ScenarioConfig,
  TelemetrySample,
} from '../types';

export interface LabSceneCallbacks {
  onPhaseChange: (phase: GamePhase) => void;
  onCountdownTick: (label: string) => void;
  onBarrierShift: (active: boolean, windowOpen: boolean, overrideSuccess: boolean) => void;
  onTelemetryUpdate: (
    samples: TelemetrySample[],
    previousSamples: TelemetrySample[] | null,
    progressIndex: number,
    liveSpeedMs: number,
    liveDurationMs: number,
    livePeakForceN: number,
    impulseNs: number,
    fractureLimitN: number,
    passed: boolean | null
  ) => void;
  onResult: (summary: ImpactSummary) => void;
  onSceneReady: () => void;
}

interface DebrisParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  alpha: number;
  life: number;
  maxLife: number;
  rot: number;
  vrot: number;
}

export class LabScene extends Phaser.Scene {
  public audio!: AudioManager;
  public callbacks!: LabSceneCallbacks;

  // Game state
  public phase: GamePhase = 'title';
  public scenarioIndex = 0;
  public loadout: LoadoutState = {
    bumper: 'steel',
    airbag: 'none',
    barrier: 'concrete',
  };
  public sandbox: SandboxParams = {
    speedMs: 24,
    baseMassKg: 22,
    fractureLimitN: 2000,
    barrierShift: false,
  };

  // Simulation playback state
  public currentSummary: ImpactSummary | null = null;
  public previousSamples: TelemetrySample[] | null = null;
  public score = 0;
  public passedCount = 0;

  private countdownTimer = 0;
  private lastCountdownInt = 4;
  private runElapsed = 0;
  private podX = 0;
  private podStartX = 0;
  private impactContactX = 0;
  private barrierBaseX = 0;
  private barrierCurrentX = 0;
  private barrierShiftTriggered = false;
  private overrideWindowOpen = false;
  private overrideSuccess = false;
  private overrideAttempted = false;
  private impactElapsed = 0;
  private impactPlayDuration = 1.65; // Slow-motion playback seconds
  private impactCrackedSfxPlayed = false;
  private impactAirbagSfxPlayed = false;
  private impactCrumpleSfxPlayed = false;
  private resultTriggered = false;
  private recBlinkTimer = 0;
  private cameraZoom = 1;
  private cameraTargetZoom = 1;
  private cameraFocusX = 0;
  private cameraFocusY = 0;
  private shakeIntensity = 0;
  private redFlashAlpha = 0;
  private whiteFlashAlpha = 0;

  // Layout geometry (in screen/world pixels, updated on resize)
  private viewW = 1280;
  private viewH = 720;
  private trackY = 540;
  private worldScale = 1;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private railGraphics!: Phaser.GameObjects.Graphics;
  private engineerSprite!: Phaser.GameObjects.Image;
  private cameraRigSprite!: Phaser.GameObjects.Image;
  private recLedGraphics!: Phaser.GameObjects.Graphics;
  private podContainer!: Phaser.GameObjects.Container;
  private podBodySprite!: Phaser.GameObjects.Image;
  private eggSprite!: Phaser.GameObjects.Sprite;
  private airbagGraphics!: Phaser.GameObjects.Graphics;
  private bumperSprite!: Phaser.GameObjects.Sprite;
  private barrierSprite!: Phaser.GameObjects.Sprite;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;
  private speedLinesGraphics!: Phaser.GameObjects.Graphics;

  private debris: DebrisParticle[] = [];
  private isPaused = false;

  constructor() {
    super({ key: 'LabScene' });
  }

  public preload(): void {
    this.load.image('studio_bg', 'assets/backgrounds/crash_studio_bg.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
    this.load.image('camera_rig', 'assets/sprites/camera_rig.png');
    this.load.image('egg_pod', 'assets/sprites/egg_pod.png');
    this.load.spritesheet('egg_states', 'assets/sprites/egg_states_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bumpers', 'assets/sprites/bumpers_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('barriers', 'assets/sprites/barriers_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Reset per-run flags cleanly on scene create/restart
    this.phase = 'title';
    this.isPaused = false;
    this.countdownTimer = 0;
    this.lastCountdownInt = 4;
    this.runElapsed = 0;
    this.debris = [];
    this.cameraZoom = 1;
    this.cameraTargetZoom = 1;
    this.shakeIntensity = 0;
    this.redFlashAlpha = 0;
    this.whiteFlashAlpha = 0;

    // Background studio
    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Track calibration ticks & hydraulic barrier rail
    this.trackGraphics = this.add.graphics().setDepth(2);
    this.railGraphics = this.add.graphics().setDepth(3);

    // Engineer & High-speed camera rig on the left side of studio
    this.engineerSprite = this.add.image(0, 0, 'engineer').setOrigin(0.5, 1).setDepth(5);
    this.cameraRigSprite = this.add.image(0, 0, 'camera_rig').setOrigin(0.5, 1).setDepth(6);
    this.recLedGraphics = this.add.graphics().setDepth(7);

    // Track Barrier (right side)
    this.barrierSprite = this.add.sprite(0, 0, 'barriers', 0).setOrigin(0.5, 1).setDepth(8);

    // Egg-Pod Container (sled + egg + airbag + front bumper)
    this.podContainer = this.add.container(0, 0).setDepth(10);
    this.bumperSprite = this.add.sprite(0, 0, 'bumpers', 0).setOrigin(0.25, 0.72);
    this.podBodySprite = this.add.image(0, 0, 'egg_pod').setOrigin(0.5, 1);
    this.eggSprite = this.add.sprite(0, 0, 'egg_states', 0).setOrigin(0.5, 0.85);
    this.airbagGraphics = this.add.graphics();
    // Layering: bumper behind/attached to front nose, egg inside dome, airbag in front of egg, sled chassis
    this.podContainer.add([this.bumperSprite, this.podBodySprite, this.eggSprite, this.airbagGraphics]);

    // VFX layers
    this.speedLinesGraphics = this.add.graphics().setDepth(12);
    this.fxGraphics = this.add.graphics().setDepth(14);
    this.overlayGraphics = this.add.graphics().setDepth(20).setScrollFactor(0);

    this.applyLayout(this.scale.width, this.scale.height);
    this.refreshVisualLoadout();

    this.scale.off('resize', this.handleResize, this);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.callbacks?.onSceneReady();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.applyLayout(gameSize.width, gameSize.height);
  }

  private applyLayout(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    // Keep track positioned cleanly so bottom loadout drawer has breathing room during design
    const isCompactH = this.viewH < 480;
    this.trackY = Math.round(this.viewH * (isCompactH ? 0.66 : 0.69));
    this.worldScale = Phaser.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 720), 0.48, 1.28);

    // Cover background cleanly
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 1.04;
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.48).setScale(bgScale);

    // Engineer & camera rig in studio background-left
    const engScale = 0.44 * this.worldScale;
    this.engineerSprite
      .setPosition(this.viewW * 0.085, this.trackY - 8 * this.worldScale)
      .setScale(engScale);

    const rigScale = 0.42 * this.worldScale;
    this.cameraRigSprite
      .setPosition(this.viewW * 0.165, this.trackY - 6 * this.worldScale)
      .setScale(rigScale);

    // Track endpoints
    this.podStartX = this.viewW * 0.295;
    this.barrierBaseX = this.viewW * 0.84;

    if (this.phase === 'title' || this.phase === 'design' || this.phase === 'countdown') {
      this.podX = this.podStartX;
      this.barrierCurrentX = this.barrierBaseX;
    }

    // Pod assembly sizing
    const podScale = 0.46 * this.worldScale;
    this.podBodySprite.setScale(podScale);
    this.eggSprite
      .setPosition(8 * this.worldScale, -62 * this.worldScale)
      .setScale(0.135 * this.worldScale);
    this.bumperSprite
      .setPosition(88 * this.worldScale, -44 * this.worldScale)
      .setScale(0.24 * this.worldScale);

    this.podContainer.setPosition(this.podX, this.trackY);

    // Barrier sizing
    const barrierScale = 0.66 * this.worldScale;
    this.barrierSprite
      .setPosition(this.barrierCurrentX, this.trackY)
      .setScale(barrierScale);

    this.cameraFocusX = this.viewW * 0.5;
    this.cameraFocusY = this.viewH * 0.5;
    this.cameras.main.setZoom(this.cameraZoom);
    this.cameras.main.centerOn(this.cameraFocusX, this.cameraFocusY);

    this.drawTrackAndRail();
  }

  private drawTrackAndRail(): void {
    const g = this.trackGraphics;
    g.clear();

    // Heavy steel sled guide track along trackY
    const railH = Math.max(6, 9 * this.worldScale);
    g.fillStyle(0x1e293b, 0.92);
    g.fillRect(0, this.trackY - 2, this.viewW, railH);
    g.fillStyle(0xfacc15, 0.9);
    g.fillRect(0, this.trackY - 2, this.viewW, 2);

    // Distance calibration ticks (0m -> 15m)
    const startX = this.podStartX;
    const endX = this.barrierBaseX;
    const span = Math.max(100, endX - startX);
    g.lineStyle(1.5, 0x0f172a, 0.45);
    for (let m = 0; m <= 15; m++) {
      const tx = startX + (span * m) / 15;
      const tickH = m % 5 === 0 ? 16 * this.worldScale : 8 * this.worldScale;
      g.beginPath();
      g.moveTo(tx, this.trackY + railH);
      g.lineTo(tx, this.trackY + railH + tickH);
      g.stroke();
    }

    // Impact zone floor hazard chevron strip near barrier
    const zoneW = 140 * this.worldScale;
    const zoneX = this.barrierCurrentX - zoneW * 0.72;
    g.fillStyle(0xfacc15, 0.2);
    g.fillRect(zoneX, this.trackY - 4, zoneW, railH + 8);

    // Motorized barrier shift hydraulic rail
    const rg = this.railGraphics;
    rg.clear();
    const railStart = this.barrierBaseX - 180 * this.worldScale;
    const railEnd = this.barrierBaseX + 75 * this.worldScale;
    rg.fillStyle(0x334155, 0.95);
    rg.fillRoundedRect(railStart, this.trackY - 6 * this.worldScale, railEnd - railStart, 10 * this.worldScale, 3);
    rg.lineStyle(2, 0xfacc15, 0.75);
    rg.strokeRoundedRect(railStart, this.trackY - 6 * this.worldScale, railEnd - railStart, 10 * this.worldScale, 3);
  }

  public getActiveScenario(): ScenarioConfig {
    return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
  }

  public getActiveSpeedMs(): number {
    const sc = this.getActiveScenario();
    return sc.isSandbox ? this.sandbox.speedMs : sc.speedMs;
  }

  public getActiveBaseMassKg(): number {
    const sc = this.getActiveScenario();
    return sc.isSandbox ? this.sandbox.baseMassKg : sc.baseMassKg;
  }

  public getActiveFractureLimitN(): number {
    const sc = this.getActiveScenario();
    return sc.isSandbox ? this.sandbox.fractureLimitN : sc.fractureLimitN;
  }

  public isBarrierShiftEnabled(): boolean {
    const sc = this.getActiveScenario();
    return sc.isSandbox ? this.sandbox.barrierShift : sc.barrierShift;
  }

  public enterLab(): void {
    this.audio?.unlock();
    this.audio?.play('ui_click', 0.6);
    this.setPhase('design');
    this.resetPodToStart();
  }

  public selectScenario(index: number): void {
    this.scenarioIndex = Phaser.Math.Clamp(index, 0, SCENARIOS.length - 1);
    this.previousSamples = null;
    this.currentSummary = null;
    this.setPhase('design');
    this.resetPodToStart();
  }

  public setLoadout(partial: Partial<LoadoutState>): void {
    this.loadout = { ...this.loadout, ...partial };
    this.refreshVisualLoadout();
    if (this.phase === 'result') {
      this.setPhase('design');
      this.resetPodToStart();
    }
  }

  public setSandboxParams(partial: Partial<SandboxParams>): void {
    this.sandbox = { ...this.sandbox, ...partial };
  }

  public refreshVisualLoadout(): void {
    if (!this.bumperSprite || !this.barrierSprite || !this.eggSprite) return;
    const bumperCfg = BUMPERS[this.loadout.bumper];
    const barrierCfg = BARRIERS[this.loadout.barrier];

    this.bumperSprite.setFrame(bumperCfg.frame);
    this.bumperSprite.setScale(0.25 * this.worldScale, 0.25 * this.worldScale);

    this.barrierSprite.setFrame(barrierCfg.frame);
    this.barrierSprite.setFlipX(barrierCfg.flipX);
    this.barrierSprite.setScale(0.66 * this.worldScale, 0.66 * this.worldScale);

    this.eggSprite.setFrame(0);
    this.airbagGraphics.clear();
  }

  public resetPodToStart(): void {
    this.podX = this.podStartX;
    this.barrierCurrentX = this.barrierBaseX;
    this.barrierShiftTriggered = false;
    this.overrideWindowOpen = false;
    this.overrideSuccess = false;
    this.overrideAttempted = false;
    this.impactElapsed = 0;
    this.impactCrackedSfxPlayed = false;
    this.impactAirbagSfxPlayed = false;
    this.impactCrumpleSfxPlayed = false;
    this.resultTriggered = false;
    this.debris = [];
    this.cameraTargetZoom = 1;
    this.cameraZoom = 1;
    this.cameraFocusX = this.viewW * 0.5;
    this.cameraFocusY = this.viewH * 0.5;
    this.cameras.main.setZoom(1);
    this.cameras.main.centerOn(this.cameraFocusX, this.cameraFocusY);
    this.shakeIntensity = 0;
    this.redFlashAlpha = 0;
    this.whiteFlashAlpha = 0;

    if (this.podContainer) {
      this.podContainer.setPosition(this.podX, this.trackY);
      this.podContainer.setRotation(0);
    }
    if (this.barrierSprite) {
      this.barrierSprite.setPosition(this.barrierCurrentX, this.trackY);
      this.barrierSprite.clearTint();
    }
    this.refreshVisualLoadout();
    this.drawTrackAndRail();
    this.fxGraphics?.clear();
    this.speedLinesGraphics?.clear();
    this.overlayGraphics?.clear();

    this.callbacks?.onBarrierShift(false, false, false);

    const totalMass = getLoadoutTotalMass(this.getActiveBaseMassKg(), this.loadout);
    const speed = this.getActiveSpeedMs();
    this.callbacks?.onTelemetryUpdate(
      [],
      this.previousSamples,
      0,
      speed,
      0,
      0,
      totalMass * speed,
      this.getActiveFractureLimitN(),
      null
    );
  }

  public launchTest(): void {
    if (this.phase !== 'design' && this.phase !== 'result') return;
    this.audio?.unlock();

    // Save previous curve as ghost comparison
    if (this.currentSummary && this.currentSummary.samples.length > 0) {
      this.previousSamples = this.currentSummary.samples;
    }

    this.resetPodToStart();
    this.countdownTimer = 0.78;
    this.lastCountdownInt = 4;
    this.setPhase('countdown');
  }

  public triggerOverride(): boolean {
    if (this.phase !== 'running' || !this.overrideWindowOpen || this.overrideAttempted) {
      return false;
    }
    this.overrideAttempted = true;
    this.overrideSuccess = true;
    this.overrideWindowOpen = false;
    this.audio?.play('airbag_pop', 0.85, 1.15);
    this.whiteFlashAlpha = 0.35;
    this.callbacks?.onBarrierShift(true, false, true);
    return true;
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  public stepDeterministic(seconds: number): void {
    const fixedDt = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const step = Math.min(fixedDt, remaining);
      this.stepSimulation(step);
      remaining -= step;
    }
  }

  private setPhase(phase: GamePhase): void {
    this.phase = phase;
    this.callbacks?.onPhaseChange(phase);
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.recBlinkTimer += dt;

    // Blinking REC light + camera viewfinder tracking line
    this.drawCameraRigIndicators();

    if (this.phase === 'title' || this.phase === 'design') {
      // Gentle studio idle shimmer
      const bob = Math.sin(this.recBlinkTimer * 2.4) * 1.2 * this.worldScale;
      this.podContainer.setPosition(this.podX, this.trackY + bob * 0.3);
      return;
    }

    if (this.phase === 'countdown') {
      this.countdownTimer -= dt;
      const countInt = Math.ceil(this.countdownTimer / 0.26);
      if (countInt !== this.lastCountdownInt && countInt >= 1 && countInt <= 3) {
        this.lastCountdownInt = countInt;
        this.audio?.play('beep', 0.65, 1.0 + (3 - countInt) * 0.12);
        this.callbacks?.onCountdownTick(`${countInt}`);
      }
      // Subtle engine rev vibration on sled
      this.podContainer.setPosition(
        this.podStartX + (Math.random() - 0.5) * 2.5 * this.worldScale,
        this.trackY
      );
      if (this.countdownTimer <= 0) {
        this.audio?.play('launch', 0.85);
        this.callbacks?.onCountdownTick('LAUNCH!');
        this.runElapsed = 0;
        this.setPhase('running');
      }
      return;
    }

    if (this.phase === 'running') {
      this.runElapsed += dt;
      const speedMs = this.getActiveSpeedMs();
      // Convert m/s into crisp visual track speed so run takes ~1.15s - 1.55s
      const trackSpan = Math.max(200, this.barrierBaseX - this.podStartX - 118 * this.worldScale);
      const visualSpeedPx = trackSpan * (0.62 + (speedMs - 14) * 0.014);
      this.podX += visualSpeedPx * dt;

      const progress = (this.podX - this.podStartX) / trackSpan;

      // Trigger mid-run BARRIER SHIFT at 36% track progress!
      if (this.isBarrierShiftEnabled() && !this.barrierShiftTriggered && progress >= 0.34) {
        this.barrierShiftTriggered = true;
        this.overrideWindowOpen = true;
        this.audio?.play('klaxon', 0.72);
        this.redFlashAlpha = 0.32;
        this.callbacks?.onBarrierShift(true, true, false);
      }

      // Animate barrier sliding forward during barrier shift
      if (this.barrierShiftTriggered) {
        const targetBarrierX = this.barrierBaseX - 96 * this.worldScale;
        this.barrierCurrentX = Phaser.Math.Linear(this.barrierCurrentX, targetBarrierX, Math.min(1, dt * 8));
        this.barrierSprite.setPosition(this.barrierCurrentX, this.trackY);
        if (Math.floor(this.recBlinkTimer * 12) % 2 === 0) {
          this.barrierSprite.setTint(0xffe082);
        } else {
          this.barrierSprite.clearTint();
        }
      }

      // Contact threshold between bumper nose and barrier face
      const contactOffset = 128 * this.worldScale;
      const contactX = this.barrierCurrentX - contactOffset;

      // Close override window just before contact
      if (this.overrideWindowOpen && this.podX >= contactX - 24 * this.worldScale) {
        this.overrideWindowOpen = false;
        this.callbacks?.onBarrierShift(true, false, this.overrideSuccess);
      }

      // Update pod visual & speed lines
      this.podContainer.setPosition(
        this.podX,
        this.trackY + Math.sin(this.runElapsed * 55) * 1.1 * this.worldScale
      );
      this.drawSpeedLines(speedMs);

      // Check impact entry
      if (this.podX >= contactX) {
        this.podX = contactX;
        this.impactContactX = contactX;
        this.barrierSprite.clearTint();
        this.speedLinesGraphics.clear();
        this.enterImpactPhase();
      }
      return;
    }

    if (this.phase === 'impact') {
      this.updateImpactPhase(dt);
      this.updateDebris(dt);
      this.updateCameraAndOverlays(dt);
      return;
    }

    if (this.phase === 'result') {
      this.updateDebris(dt);
      this.updateCameraAndOverlays(dt);
    }
  }

  private enterImpactPhase(): void {
    const sc = this.getActiveScenario();
    this.currentSummary = computeImpactSimulation({
      loadout: this.loadout,
      speedMs: this.getActiveSpeedMs(),
      baseMassKg: this.getActiveBaseMassKg(),
      fractureLimitN: this.getActiveFractureLimitN(),
      barrierShifted: this.barrierShiftTriggered,
      shiftType: sc.shiftType,
      overrideSuccess: this.overrideSuccess,
    });

    // Dramatic slow-motion duration scaled slightly by real collision Δt
    this.impactPlayDuration = Phaser.Math.Clamp(
      1.15 + (this.currentSummary.durationMs / 100) * 0.75,
      1.2,
      2.35
    );
    this.impactElapsed = 0;
    this.impactCrackedSfxPlayed = false;
    this.impactAirbagSfxPlayed = false;
    this.impactCrumpleSfxPlayed = false;
    this.resultTriggered = false;

    // Dramatic slow-motion camera zoom toward impact zone
    this.cameraTargetZoom = 1.48;
    this.cameraFocusX = Phaser.Math.Clamp(
      this.impactContactX + 45 * this.worldScale,
      this.viewW * 0.35,
      this.viewW * 0.74
    );
    this.cameraFocusY = this.trackY - 46 * this.worldScale;

    this.setPhase('impact');
  }

  private updateImpactPhase(dt: number): void {
    const summary = this.currentSummary;
    if (!summary) return;

    this.impactElapsed += dt;
    const u = Phaser.Math.Clamp(this.impactElapsed / this.impactPlayDuration, 0, 1);

    const sampleIdx = Math.min(
      summary.samples.length - 1,
      Math.floor(u * (summary.samples.length - 1))
    );
    const sample = summary.samples[sampleIdx];

    // Play crumple crunch on impact onset
    if (!this.impactCrumpleSfxPlayed && u > 0.02) {
      this.impactCrumpleSfxPlayed = true;
      this.audio?.play('crumple', 0.85, this.loadout.barrier === 'concrete' ? 1.25 : 0.9);
      this.spawnDebris(this.impactContactX + 68 * this.worldScale, this.trackY - 40 * this.worldScale, 16, false);
    }

    // Play airbag deployment pop if equipped
    if (!this.impactAirbagSfxPlayed && this.loadout.airbag !== 'none' && u > 0.08) {
      this.impactAirbagSfxPlayed = true;
      this.audio?.play('airbag_pop', 0.8);
    }

    // Visual crumple deformation (bumper & foam barrier compress realistically!)
    const crush = sample.compressionRatio;
    const bumperCfg = BUMPERS[this.loadout.bumper];
    const barrierCfg = BARRIERS[this.loadout.barrier];

    const bumperSquash = Math.min(0.68, crush * (bumperCfg.strokeM > 0.1 ? 0.62 : 0.12));
    const barrierSquash = Math.min(0.58, crush * (barrierCfg.strokeM > 0.1 ? 0.52 : 0.04));

    this.bumperSprite.setScale(
      0.25 * this.worldScale * (1 - bumperSquash),
      0.25 * this.worldScale * (1 + bumperSquash * 0.18)
    );
    this.barrierSprite.setScale(
      0.66 * this.worldScale * (1 - barrierSquash),
      0.66 * this.worldScale * (1 + barrierSquash * 0.12)
    );

    // Advance pod forward into the crushing zone proportional to actual stroke
    const maxVisualTravel = (bumperCfg.strokeM + barrierCfg.strokeM) * 42 * this.worldScale;
    const currentTravel = crush * maxVisualTravel;
    const forceRatio = sample.forceN / Math.max(1, summary.fractureLimitN);

    // Subtle pitch-up & camera shake proportional to instantaneous deceleration force
    this.shakeIntensity = Math.min(14, forceRatio * 5.5);
    const pitch = -Math.min(0.14, forceRatio * 0.065) * Math.sin(u * Math.PI);
    this.podContainer.setPosition(this.impactContactX + currentTravel, this.trackY);
    this.podContainer.setRotation(pitch);

    // Draw internal airbag inflation inside cockpit
    this.drawAirbag(u);

    // Egg stress / fracture transition!
    if (forceRatio > 1.0 && !this.impactCrackedSfxPlayed) {
      this.impactCrackedSfxPlayed = true;
      this.eggSprite.setFrame(2);
      this.audio?.play('crack', 0.95);
      this.redFlashAlpha = 0.42;
      this.shakeIntensity = 16;
      this.spawnDebris(this.podContainer.x + 6 * this.worldScale, this.trackY - 62 * this.worldScale, 24, true);
    } else if (forceRatio > 0.85 && !this.impactCrackedSfxPlayed) {
      this.eggSprite.setFrame(1);
    }

    // Track live peak so far
    let livePeak = 0;
    for (let i = 0; i <= sampleIdx; i++) {
      if (summary.samples[i].forceN > livePeak) livePeak = summary.samples[i].forceN;
    }

    this.callbacks?.onTelemetryUpdate(
      summary.samples,
      this.previousSamples,
      sampleIdx + 1,
      sample.speedMs,
      sample.tMs,
      livePeak,
      summary.impulseNs,
      summary.fractureLimitN,
      null
    );

    if (u >= 1 && !this.resultTriggered) {
      this.resultTriggered = true;
      this.eggSprite.setFrame(summary.eggState);

      if (summary.passed) {
        this.audio?.play('pass_chime', 0.85);
        this.passedCount++;
        const margin = Math.max(0, Math.round(summary.fractureLimitN - summary.peakForceN));
        this.score += 100 + Math.round(margin * 0.2);
      } else if (!this.impactCrackedSfxPlayed) {
        this.impactCrackedSfxPlayed = true;
        this.audio?.play('crack', 0.95);
      }

      this.callbacks?.onTelemetryUpdate(
        summary.samples,
        this.previousSamples,
        summary.samples.length,
        0,
        summary.durationMs,
        summary.peakForceN,
        summary.impulseNs,
        summary.fractureLimitN,
        summary.passed
      );

      this.setPhase('result');
      this.callbacks?.onResult(summary);
    }
  }

  private drawAirbag(u: number): void {
    const g = this.airbagGraphics;
    g.clear();
    if (this.loadout.airbag === 'none') return;
    const inflate = Phaser.Math.Clamp((u - 0.04) / 0.14, 0, 1);
    if (inflate <= 0) return;

    const isDual = this.loadout.airbag === 'dual';
    const r = (isDual ? 27 : 21) * this.worldScale * inflate;
    const cx = 22 * this.worldScale;
    const cy = -58 * this.worldScale;

    g.fillStyle(isDual ? 0xfef08a : 0xf8fafc, 0.78);
    g.fillCircle(cx, cy, r);
    g.lineStyle(2, 0x0f172a, 0.65);
    g.strokeCircle(cx, cy, r);
    if (isDual) {
      g.fillStyle(0xffffff, 0.6);
      g.fillCircle(cx - 5 * this.worldScale, cy - 4 * this.worldScale, r * 0.55);
    }
  }

  private drawSpeedLines(speedMs: number): void {
    const g = this.speedLinesGraphics;
    g.clear();
    const intensity = Phaser.Math.Clamp((speedMs - 12) / 22, 0.3, 1);
    g.lineStyle(2, 0xfacc15, 0.32 * intensity);
    for (let i = 0; i < 6; i++) {
      const ly = this.trackY - (18 + i * 16) * this.worldScale;
      const lx = this.podX - (90 + ((i * 53 + this.runElapsed * 900) % 180)) * this.worldScale;
      const len = (45 + i * 14) * this.worldScale * intensity;
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(lx - len, ly);
      g.stroke();
    }
  }

  private drawCameraRigIndicators(): void {
    const g = this.recLedGraphics;
    g.clear();
    const blinkOn = Math.floor(this.recBlinkTimer * 2.5) % 2 === 0 || this.phase === 'impact';
    const camX = this.cameraRigSprite.x + 8 * this.worldScale;
    const camY = this.cameraRigSprite.y - 118 * this.worldScale;

    if (blinkOn) {
      g.fillStyle(0xef4444, 1);
      g.fillCircle(camX, camY, 4.5 * this.worldScale);
      g.fillStyle(0xef4444, 0.25);
      g.fillCircle(camX, camY, 10 * this.worldScale);
    }

    // Subtle high-speed optical tracking beam toward the pod during launch/impact
    if (this.phase === 'running' || this.phase === 'impact') {
      const lensX = this.cameraRigSprite.x + 36 * this.worldScale;
      const lensY = this.cameraRigSprite.y - 102 * this.worldScale;
      g.lineStyle(1.2, 0xef4444, 0.28);
      g.beginPath();
      g.moveTo(lensX, lensY);
      g.lineTo(this.podContainer.x, this.trackY - 52 * this.worldScale);
      g.stroke();
    }
  }

  private spawnDebris(x: number, y: number, count: number, isEgg: boolean): void {
    const palette = isEgg
      ? [0xffffff, 0xfef08a, 0xfacc15, 0xe2e8f0]
      : this.loadout.barrier === 'deep_foam'
      ? [0xf97316, 0xfacc15, 0x334155, 0xfde047]
      : [0xfacc15, 0x94a3b8, 0x334155, 0xfef08a];

    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(-Math.PI * 0.95, -Math.PI * 0.08);
      const spd = Phaser.Math.FloatBetween(80, 290) * this.worldScale;
      this.debris.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 40 * this.worldScale,
        size: Phaser.Math.FloatBetween(3.5, isEgg ? 7.5 : 6.5) * this.worldScale,
        color: palette[i % palette.length],
        alpha: 1,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.75, 1.55),
        rot: Phaser.Math.FloatBetween(0, Math.PI * 2),
        vrot: Phaser.Math.FloatBetween(-6, 6),
      });
    }
  }

  private updateDebris(dt: number): void {
    const g = this.fxGraphics;
    g.clear();
    const gravity = 420 * this.worldScale;
    const timeScale = this.phase === 'impact' ? 0.45 : 1.0;

    for (let i = this.debris.length - 1; i >= 0; i--) {
      const p = this.debris[i];
      p.life += dt * timeScale;
      if (p.life >= p.maxLife) {
        this.debris.splice(i, 1);
        continue;
      }
      p.vy += gravity * dt * timeScale;
      p.x += p.vx * dt * timeScale;
      p.y += p.vy * dt * timeScale;
      if (p.y > this.trackY - 2) {
        p.y = this.trackY - 2;
        p.vy *= -0.35;
        p.vx *= 0.7;
      }
      p.alpha = 1 - p.life / p.maxLife;
      g.fillStyle(p.color, p.alpha);
      g.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size * 0.85);
    }
  }

  private updateCameraAndOverlays(dt: number): void {
    // Smooth zoom & camera warp/shake
    const targetZoom = this.phase === 'impact' ? this.cameraTargetZoom : 1.18;
    this.cameraZoom = Phaser.Math.Linear(this.cameraZoom, targetZoom, Math.min(1, dt * 4.5));

    this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 18);
    const sx = (Math.random() - 0.5) * this.shakeIntensity;
    const sy = (Math.random() - 0.5) * this.shakeIntensity;

    this.cameras.main.setZoom(this.cameraZoom);
    this.cameras.main.centerOn(this.cameraFocusX + sx, this.cameraFocusY + sy);

    // Screen flashes & slow-mo calibration viewfinder brackets
    this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dt * 1.4);
    this.whiteFlashAlpha = Math.max(0, this.whiteFlashAlpha - dt * 2.2);

    const og = this.overlayGraphics;
    og.clear();

    if (this.redFlashAlpha > 0.01) {
      og.fillStyle(0xef4444, this.redFlashAlpha);
      og.fillRect(0, 0, this.viewW, this.viewH);
    }
    if (this.whiteFlashAlpha > 0.01) {
      og.fillStyle(0xffffff, this.whiteFlashAlpha);
      og.fillRect(0, 0, this.viewW, this.viewH);
    }

    // Dramatic slow-motion high-speed camera frame brackets
    if (this.phase === 'impact') {
      const m = 22;
      const bLen = 28;
      og.lineStyle(2.5, 0xfacc15, 0.85);
      // Top-left, top-right, bottom-left, bottom-right brackets
      og.beginPath();
      og.moveTo(m, m + bLen); og.lineTo(m, m); og.lineTo(m + bLen, m);
      og.moveTo(this.viewW - m - bLen, m); og.lineTo(this.viewW - m, m); og.lineTo(this.viewW - m, m + bLen);
      og.moveTo(m, this.viewH - m - bLen); og.lineTo(m, this.viewH - m); og.lineTo(m + bLen, this.viewH - m);
      og.moveTo(this.viewW - m - bLen, this.viewH - m); og.lineTo(this.viewW - m, this.viewH - m); og.lineTo(this.viewW - m, this.viewH - m - bLen);
      og.stroke();
    }
  }
}
