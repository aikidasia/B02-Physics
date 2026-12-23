import Phaser from 'phaser';
import { DIELECTRICS, SPECIMENS, SPECIMEN_MAP, WEATHERS, WEATHER_CYCLE } from './data';
import type { CapacitorCircuit } from './physics';
import type { ActiveTarget, CaptureFeedback, CircuitSnapshot, SpecimenSpec } from './types';

interface StarDot {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface MeteorStreak {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface TargetVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  reticle: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  barBg: Phaser.GameObjects.Rectangle;
  barFill: Phaser.GameObjects.Rectangle;
}

export interface SceneCallbacks {
  onCaptureFeedback: (fb: CaptureFeedback) => void;
  onMeteorShowerChange: (active: boolean) => void;
  onSparkSound: () => void;
  onStateTick: (snap: CircuitSnapshot, primaryTarget: ActiveTarget | null, timeSec: number) => void;
}

export class WorkbenchScene extends Phaser.Scene {
  private circuit!: CapacitorCircuit;
  private callbacks!: SceneCallbacks;

  private nightSkyBg!: Phaser.GameObjects.Image;
  private workbenchBg!: Phaser.GameObjects.Image;
  private skyFxGfx!: Phaser.GameObjects.Graphics;
  private glareOverlay!: Phaser.GameObjects.Rectangle;
  private polarizerTint!: Phaser.GameObjects.Rectangle;
  private benchRigGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;
  private flashOverlay!: Phaser.GameObjects.Rectangle;
  private viewfinderFrameGfx!: Phaser.GameObjects.Graphics;

  private stars: StarDot[] = [];
  private meteors: MeteorStreak[] = [];
  private activeTargets: ActiveTarget[] = [];
  private targetVisuals = new Map<number, TargetVisual>();
  private nextTargetUid = 1;

  public screenMode: 'title' | 'playing' | 'gameover' = 'title';
  public paused = false;
  public score = 0;
  public renown = 0;
  public captures = 0;
  public meteorShowerActive = false;

  private spawnTimer = 1.0;
  private weatherTimer = 26.0;
  private weatherIdx = 0;
  private meteorCycleTimer = 22.0;
  private meteorDurationTimer = 0;
  private meteorChainRemaining = 0;
  private flashAlpha = 0;
  private flashColor = 0xffffff;
  private sceneTime = 0;
  private sparkAccum = 0;
  private isSceneReady = false;

  // Layout metrics updated on resize
  private skyRect = new Phaser.Geom.Rectangle(0, 0, 1280, 420);
  private benchRect = new Phaser.Geom.Rectangle(0, 420, 1280, 300);

  constructor() {
    super('WorkbenchScene');
  }

  public bindExternal(circuit: CapacitorCircuit, callbacks: SceneCallbacks): void {
    this.circuit = circuit;
    this.callbacks = callbacks;
  }

  public preload(): void {
    this.load.image('bg_night_sky', 'assets/backgrounds/night_sky.png');
    this.load.image('bg_workbench', 'assets/backgrounds/workbench_surface.png');
    for (const spec of SPECIMENS) {
      this.load.image(spec.spriteKey, spec.spritePath);
    }
  }

  public create(): void {
    this.isSceneReady = true;
    this.activeTargets = [];
    this.targetVisuals.clear();
    this.meteors = [];
    this.stars = [];
    this.sceneTime = 0;
    this.flashAlpha = 0;

    // Seed starfield
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.4,
      });
    }

    this.nightSkyBg = this.add.image(0, 0, 'bg_night_sky').setOrigin(0.5, 0.5).setDepth(1);
    this.skyFxGfx = this.add.graphics().setDepth(3);
    this.glareOverlay = this.add.rectangle(0, 0, 100, 100, 0x9ec9ff, 0.14).setOrigin(0, 0).setDepth(5);
    this.polarizerTint = this.add.rectangle(0, 0, 100, 100, 0x16425b, 0.0).setOrigin(0, 0).setDepth(6);
    this.viewfinderFrameGfx = this.add.graphics().setDepth(12);

    this.workbenchBg = this.add.image(0, 0, 'bg_workbench').setOrigin(0.5, 0.5).setDepth(14);
    this.benchRigGfx = this.add.graphics().setDepth(16);
    this.sparkGfx = this.add.graphics().setDepth(18);
    this.flashOverlay = this.add.rectangle(0, 0, 100, 100, 0xffffff, 0).setOrigin(0, 0).setDepth(30);

    this.handleResize(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.isSceneReady = false;
    });

    // Spawn an ambient scenic specimen on title screen so the live world feels alive
    this.spawnSpecimen('owl');
  }

  private handleResize(width: number, height: number): void {
    if (!this.isSceneReady) return;
    const w = Math.max(320, width);
    const h = Math.max(240, height);

    // Split viewport: upper ~56% night-sky viewfinder, lower ~44% top-down workbench
    const isCompact = h < 500;
    const skyH = Math.round(h * (isCompact ? 0.50 : 0.56));
    const benchH = h - skyH;

    this.skyRect.setTo(0, 0, w, skyH);
    this.benchRect.setTo(0, skyH, w, benchH);

    // Cover-scale night sky anchored to horizon bottom so pine ridge & observatories stay visible
    this.nightSkyBg.setOrigin(0.5, 1.0).setPosition(w * 0.5, skyH);
    const skyScale = Math.max(w / this.nightSkyBg.width, skyH / this.nightSkyBg.height);
    this.nightSkyBg.setScale(skyScale);

    // Cover-scale workbench
    this.workbenchBg.setPosition(w * 0.5, skyH + benchH * 0.5);
    const benchScale = Math.max(w / this.workbenchBg.width, benchH / this.workbenchBg.height);
    this.workbenchBg.setScale(benchScale);

    this.glareOverlay.setPosition(0, 0).setSize(w, skyH);
    this.polarizerTint.setPosition(0, 0).setSize(w, skyH);
    this.flashOverlay.setPosition(0, 0).setSize(w, skyH);

    this.drawViewfinderChrome();
  }

  private drawViewfinderChrome(): void {
    const g = this.viewfinderFrameGfx;
    g.clear();
    const { width: w, height: skyH } = this.skyRect;

    // Brass-and-obsidian divider bar between viewfinder and workbench
    g.fillStyle(0x0b1320, 1);
    g.fillRect(0, skyH - 4, w, 8);
    g.lineStyle(2, 0xc99c52, 0.78);
    g.lineBetween(0, skyH, w, skyH);

    // Camera viewfinder corner brackets
    const m = Math.min(28, w * 0.03);
    const topSafe = 54;
    const botSafe = skyH - 18;
    const arm = 22;
    g.lineStyle(2, 0x7ef7d4, 0.45);
    // Top-left
    g.lineBetween(m, topSafe, m + arm, topSafe);
    g.lineBetween(m, topSafe, m, topSafe + arm);
    // Top-right
    g.lineBetween(w - m, topSafe, w - m - arm, topSafe);
    g.lineBetween(w - m, topSafe, w - m, topSafe + arm);
    // Bottom-left
    g.lineBetween(m, botSafe, m + arm, botSafe);
    g.lineBetween(m, botSafe, m, botSafe - arm);
    // Bottom-right
    g.lineBetween(w - m, botSafe, w - m - arm, botSafe);
    g.lineBetween(w - m, botSafe, w - m, botSafe - arm);

    // Subtle center viewfinder crosshair
    const cx = w * 0.5;
    const cy = topSafe + (botSafe - topSafe) * 0.5;
    g.lineStyle(1, 0x7ef7d4, 0.22);
    g.strokeCircle(cx, cy, 24);
    g.lineBetween(cx - 32, cy, cx - 14, cy);
    g.lineBetween(cx + 14, cy, cx + 32, cy);
    g.lineBetween(cx, cy - 32, cx, cy - 14);
    g.lineBetween(cx, cy + 14, cx, cy + 32);
  }

  public startRun(): void {
    this.screenMode = 'playing';
    this.paused = false;
    this.score = 0;
    this.renown = 0;
    this.captures = 0;
    this.weatherIdx = 0;
    this.weatherTimer = 26.0;
    this.meteorShowerActive = false;
    this.meteorCycleTimer = 18.0;
    this.meteorDurationTimer = 0;
    this.meteorChainRemaining = 0;
    this.circuit.reset(true);
    this.clearAllTargets();
    // Spawn an immediate accessible target so gameplay starts with action right away
    this.spawnSpecimen('owl');
    this.spawnTimer = 3.5;
  }

  private clearAllTargets(): void {
    for (const vis of this.targetVisuals.values()) {
      vis.container.destroy();
    }
    this.targetVisuals.clear();
    this.activeTargets = [];
  }

  public spawnSpecimen(forcedId?: string, chainIndex = 0): ActiveTarget {
    let spec: SpecimenSpec;
    if (forcedId && SPECIMEN_MAP[forcedId]) {
      spec = SPECIMEN_MAP[forcedId];
    } else if (this.meteorShowerActive) {
      spec = SPECIMEN_MAP.meteor_elve;
    } else {
      // Weighted selection based on weather & progression
      const pool: SpecimenSpec[] = [
        SPECIMEN_MAP.moth,
        SPECIMEN_MAP.owl,
        SPECIMEN_MAP.fox,
        SPECIMEN_MAP.plasma_blue,
        SPECIMEN_MAP.sprite_red,
      ];
      if (this.circuit.weatherId === 'storm') {
        pool.push(SPECIMEN_MAP.sprite_red, SPECIMEN_MAP.plasma_blue);
      }
      spec = pool[Math.floor(Math.random() * pool.length)];
    }

    let normY = 0.45;
    if (spec.altitudeBand === 'high') normY = 0.22 + Math.random() * 0.16;
    else if (spec.altitudeBand === 'mid') normY = 0.36 + Math.random() * 0.20;
    else normY = 0.68 + Math.random() * 0.08;

    const fromLeft = Math.random() < 0.5;
    let normX = 0.24 + Math.random() * 0.52;
    let vx = 0;
    let vy = 0;

    if (spec.motionStyle === 'glide') {
      normX = fromLeft ? 0.16 : 0.84;
      vx = fromLeft ? 0.085 : -0.085;
    } else if (spec.motionStyle === 'flutter') {
      normX = 0.24 + Math.random() * 0.52;
      vx = (Math.random() - 0.5) * 0.11;
      vy = (Math.random() - 0.5) * 0.04;
    } else if (spec.motionStyle === 'perch') {
      normX = 0.22 + Math.random() * 0.56;
    } else if (spec.motionStyle === 'pulse') {
      normX = 0.20 + Math.random() * 0.60;
      normY = 0.22 + Math.random() * 0.24;
    }

    const target: ActiveTarget = {
      uid: this.nextTargetUid++,
      spec,
      normX,
      normY,
      vx,
      vy,
      age: 0,
      maxAge: spec.durationSec,
      captured: false,
      missed: false,
      fadeOut: 1,
      chainIndex,
    };

    this.activeTargets.push(target);
    this.createTargetVisual(target);
    return target;
  }

  private createTargetVisual(target: ActiveTarget): void {
    const px = this.skyRect.x + target.normX * this.skyRect.width;
    const py = this.skyRect.y + target.normY * this.skyRect.height;

    const container = this.add.container(px, py).setDepth(8);
    const sprite = this.add.image(0, 0, target.spec.spriteKey).setOrigin(0.5, 0.5);

    // Uniform scale tailored to viewfinder height
    const desiredH = Math.max(58, Math.min(118, this.skyRect.height * 0.28));
    const scale = desiredH / Math.max(1, sprite.height);
    sprite.setScale(scale);
    if (target.vx < 0 && (target.spec.id === 'owl' || target.spec.id === 'fox')) {
      sprite.setFlipX(true);
    }

    const reticle = this.add.graphics();
    const labelText = target.spec.requiresPolarizer
      ? `${target.spec.name} · ${target.spec.energyRequiredJ}J [QUARTZ]`
      : `${target.spec.name} · ${target.spec.energyRequiredJ}J`;
    const label = this.add
      .text(0, desiredH * 0.5 + 10, labelText, {
        fontFamily: '"SpaceMono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e8f7ff',
        backgroundColor: 'rgba(8, 18, 32, 0.78)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5, 0);

    const barW = 72;
    const barBg = this.add.rectangle(0, desiredH * 0.5 + 30, barW, 4, 0x0b1626, 0.85).setOrigin(0.5, 0.5);
    const barFill = this.add.rectangle(-barW * 0.5, desiredH * 0.5 + 30, barW, 4, 0x52f2b8, 0.95).setOrigin(0, 0.5);

    container.add([sprite, reticle, label, barBg, barFill]);
    this.targetVisuals.set(target.uid, { container, sprite, reticle, label, barBg, barFill });
  }

  public getPrimaryTarget(): ActiveTarget | null {
    const live = this.activeTargets.filter((t) => !t.captured && !t.missed);
    if (live.length === 0) return null;
    // Prioritize highest-urgency (closest to expiring)
    live.sort((a, b) => a.maxAge - a.age - (b.maxAge - b.age));
    return live[0];
  }

  public getActiveTargetCount(): number {
    return this.activeTargets.filter((t) => !t.captured && !t.missed).length;
  }

  public attemptCapture(isOverride: boolean): CaptureFeedback {
    const res = isOverride ? this.circuit.fireManualOverride() : this.circuit.fireFlash();
    if (res.blockedByBurnout) {
      const fb: CaptureFeedback = {
        outcome: 'fuse_blackout',
        title: 'FUSE BURNOUT BLACKOUT',
        detail: `Wait ${this.circuit.fuseBurnoutSec.toFixed(1)}s for thermal fuse reset.`,
        energyDeliveredJ: 0,
        energyRequiredJ: 0,
        scoreDelta: 0,
        renownDelta: 0,
      };
      this.callbacks.onCaptureFeedback(fb);
      return fb;
    }

    const energy = res.energyJ;
    // Visual camera flash burst proportional to delivered energy
    this.flashColor = isOverride ? 0xffe4a8 : 0xeef9ff;
    this.flashAlpha = Math.min(0.95, 0.18 + Math.min(1, energy / 70) * 0.77);

    const target = this.getPrimaryTarget();
    if (!target) {
      const fb: CaptureFeedback = {
        outcome: 'no_target',
        title: 'EMPTY SKY EXPOSURE',
        detail: `Discharged ${energy.toFixed(1)} J — wait for a subject in the viewfinder.`,
        energyDeliveredJ: energy,
        energyRequiredJ: 0,
        scoreDelta: 0,
        renownDelta: 0,
      };
      this.callbacks.onCaptureFeedback(fb);
      return fb;
    }

    if (target.spec.requiresPolarizer && !this.circuit.polarizerOn) {
      const fb: CaptureFeedback = {
        outcome: 'glare_blocked',
        title: 'ATMOSPHERIC GLARE WASHED OUT',
        detail: `${target.spec.name} requires the Polarized Quartz Filter ON!`,
        energyDeliveredJ: energy,
        energyRequiredJ: target.spec.energyRequiredJ,
        specimenId: target.spec.id,
        scoreDelta: 0,
        renownDelta: 0,
      };
      this.callbacks.onCaptureFeedback(fb);
      return fb;
    }

    if (energy < target.spec.energyRequiredJ) {
      const fb: CaptureFeedback = {
        outcome: 'underexposed',
        title: 'UNDEREXPOSED — DIM FLASH',
        detail: `Delivered ${energy.toFixed(1)} J < ${target.spec.energyRequiredJ} J needed. Increase C (Area/κ) or let τ=RC charge!`,
        energyDeliveredJ: energy,
        energyRequiredJ: target.spec.energyRequiredJ,
        specimenId: target.spec.id,
        scoreDelta: 0,
        renownDelta: 0,
      };
      this.callbacks.onCaptureFeedback(fb);
      return fb;
    }

    // Successful Capture!
    target.captured = true;
    const timingBonus = Math.round(((target.maxAge - target.age) / target.maxAge) * 50);
    const scoreDelta = target.spec.scoreValue + timingBonus;
    const renownDelta = target.spec.renownValue;
    this.score += scoreDelta;
    this.renown += renownDelta;
    this.captures += 1;

    const fb: CaptureFeedback = {
      outcome: isOverride ? 'override_capture' : 'capture',
      title: isOverride ? `OVERRIDE CAPTURE: ${target.spec.name.toUpperCase()}!` : `CAPTURED: ${target.spec.name.toUpperCase()}!`,
      detail: isOverride
        ? `Emergency 120 J burst succeeded — fuse blown for 4.5s! (+${scoreDelta} pts)`
        : `Crisp ${energy.toFixed(1)} J exposure! (+${scoreDelta} pts · +${renownDelta} Renown)`,
      energyDeliveredJ: energy,
      energyRequiredJ: target.spec.energyRequiredJ,
      specimenId: target.spec.id,
      scoreDelta,
      renownDelta,
    };
    this.callbacks.onCaptureFeedback(fb);
    return fb;
  }

  public stepSimulation(dt: number): void {
    if (!this.isSceneReady || this.paused) return;
    const safeDt = Math.min(0.05, Math.max(0, dt));
    this.sceneTime += safeDt;

    this.circuit.step(safeDt);
    const snap = this.circuit.getSnapshot();

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - safeDt * 2.8);
    }

    // Weather & Meteor Shower progression during active gameplay
    if (this.screenMode === 'playing') {
      this.weatherTimer -= safeDt;
      if (this.weatherTimer <= 0) {
        this.weatherIdx = (this.weatherIdx + 1) % WEATHER_CYCLE.length;
        this.circuit.setWeather(WEATHER_CYCLE[this.weatherIdx]);
        this.weatherTimer = 28.0;
      }

      if (!this.meteorShowerActive) {
        this.meteorCycleTimer -= safeDt;
        if (this.meteorCycleTimer <= 0) {
          this.meteorShowerActive = true;
          this.meteorDurationTimer = 15.0;
          this.meteorChainRemaining = 3;
          this.spawnTimer = 0.6;
          this.callbacks.onMeteorShowerChange(true);
        }
      } else {
        this.meteorDurationTimer -= safeDt;
        // Spawn falling meteor streaks
        if (Math.random() < safeDt * 3.8) {
          this.meteors.push({
            x: 0.1 + Math.random() * 0.85,
            y: -0.05,
            vx: -0.25 - Math.random() * 0.2,
            vy: 0.42 + Math.random() * 0.25,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.45,
          });
        }
        if (this.meteorDurationTimer <= 0) {
          this.meteorShowerActive = false;
          this.meteorCycleTimer = 28.0;
          this.callbacks.onMeteorShowerChange(false);
        }
      }

      // Spawn targets
      this.spawnTimer -= safeDt;
      const liveCount = this.getActiveTargetCount();
      if (this.spawnTimer <= 0 && liveCount < 2) {
        if (this.meteorShowerActive && this.meteorChainRemaining > 0) {
          this.spawnSpecimen('meteor_elve', 4 - this.meteorChainRemaining);
          this.meteorChainRemaining -= 1;
          // Rapid chain-reaction spacing punishes oversized resistors!
          this.spawnTimer = 2.6;
        } else if (liveCount === 0) {
          this.spawnSpecimen();
          this.spawnTimer = 4.2;
        } else {
          this.spawnTimer = 2.8;
        }
      }
    } else if (this.screenMode === 'title') {
      // Keep 1 ambient target gently drifting on title screen
      if (this.getActiveTargetCount() === 0) {
        this.spawnSpecimen('owl');
      }
    }

    // Update meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.life += safeDt;
      m.x += m.vx * safeDt;
      m.y += m.vy * safeDt;
      if (m.life >= m.maxLife) {
        this.meteors.splice(i, 1);
      }
    }

    // Update active targets
    for (let i = this.activeTargets.length - 1; i >= 0; i--) {
      const t = this.activeTargets[i];
      if (!t.captured && !t.missed) {
        t.age += safeDt;
        t.normX += t.vx * safeDt;
        t.normY += t.vy * safeDt;
        if (t.normX < 0.14 || t.normX > 0.86) t.vx *= -1;
        if (t.normY < 0.16 || t.normY > 0.76) t.vy *= -1;
        if (t.age >= t.maxAge) {
          if (this.screenMode === 'title') {
            t.age = 0;
          } else {
            t.missed = true;
          }
        }
      } else {
        t.fadeOut = Math.max(0, t.fadeOut - safeDt * 2.4);
        if (t.fadeOut <= 0) {
          const vis = this.targetVisuals.get(t.uid);
          if (vis) vis.container.destroy();
          this.targetVisuals.delete(t.uid);
          this.activeTargets.splice(i, 1);
          continue;
        }
      }
      this.syncTargetVisual(t, snap);
    }

    // Render sky effects, workbench schematic, sparks, and overlays
    this.renderSkyFx(snap);
    this.renderWorkbenchRig(snap);
    this.renderSparks(snap, safeDt);

    const weather = WEATHERS[snap.weatherId];
    this.glareOverlay.setAlpha(snap.polarizerOn ? weather.glareAlpha * 0.14 : weather.glareAlpha);
    this.polarizerTint.setAlpha(snap.polarizerOn ? 0.18 : 0.0);
    this.flashOverlay.setFillStyle(this.flashColor, this.flashAlpha);

    this.callbacks.onStateTick(snap, this.getPrimaryTarget(), this.sceneTime);
  }

  private syncTargetVisual(t: ActiveTarget, snap: CircuitSnapshot): void {
    const vis = this.targetVisuals.get(t.uid);
    if (!vis) return;

    const bob =
      t.spec.motionStyle === 'flutter'
        ? Math.sin(this.sceneTime * 7 + t.uid) * 9
        : t.spec.motionStyle === 'glide'
          ? Math.sin(this.sceneTime * 3.2 + t.uid) * 5
          : 0;

    const px = this.skyRect.x + t.normX * this.skyRect.width;
    const py = this.skyRect.y + t.normY * this.skyRect.height + bob;
    vis.container.setPosition(px, py);

    // Faint plasma filaments are dimmed by glare unless Polarized Quartz Filter is ON!
    const glareObscured = t.spec.requiresPolarizer && !snap.polarizerOn;
    const pulseAlpha =
      t.spec.motionStyle === 'flicker'
        ? 0.78 + Math.sin(this.sceneTime * 18) * 0.18
        : t.spec.motionStyle === 'pulse'
          ? 0.85 + Math.sin(this.sceneTime * 8) * 0.15
          : 1.0;

    const baseAlpha = glareObscured ? 0.24 : pulseAlpha;
    vis.sprite.setAlpha(baseAlpha * t.fadeOut);
    vis.container.setAlpha(t.fadeOut);

    // Flip horizontally if bouncing back
    if (t.spec.id === 'owl' || t.spec.id === 'fox') {
      vis.sprite.setFlipX(t.vx < 0);
    }

    // Target reticle color reflects readiness (energy met + polarizer met)
    const energyReady = snap.energyJ >= t.spec.energyRequiredJ;
    const fullyReady = energyReady && !glareObscured && snap.fuseBurnoutSec <= 0;
    const reticleColor = t.captured ? 0x52f2b8 : fullyReady ? 0x52f2b8 : glareObscured ? 0x66d9ff : 0xffb84d;

    const r = Math.max(32, vis.sprite.displayHeight * 0.52);
    vis.reticle.clear();
    vis.reticle.lineStyle(2, reticleColor, t.captured ? 0.95 : 0.72);
    const arc = 12;
    vis.reticle.lineBetween(-r, -r, -r + arc, -r);
    vis.reticle.lineBetween(-r, -r, -r, -r + arc);
    vis.reticle.lineBetween(r, -r, r - arc, -r);
    vis.reticle.lineBetween(r, -r, r, -r + arc);
    vis.reticle.lineBetween(-r, r, -r + arc, r);
    vis.reticle.lineBetween(-r, r, -r, r - arc);
    vis.reticle.lineBetween(r, r, r - arc, r);
    vis.reticle.lineBetween(r, r, r, r - arc);

    // Remaining time bar
    const remain = Math.max(0, 1 - t.age / t.maxAge);
    vis.barFill.setScale(remain, 1);
    vis.barFill.setFillStyle(remain < 0.28 ? 0xff6b6b : reticleColor, 0.95);
    vis.label.setText(
      glareObscured
        ? `GLARE OBSCURED · ENABLE QUARTZ FILTER`
        : `${t.spec.name} · ${t.spec.energyRequiredJ}J`
    );
    vis.label.setColor(fullyReady ? '#7ef7d4' : glareObscured ? '#7fd8ff' : '#ffd285');
  }

  private renderSkyFx(snap: CircuitSnapshot): void {
    const g = this.skyFxGfx;
    g.clear();
    const { width: w, height: skyH } = this.skyRect;

    // Twinkling stars
    for (const s of this.stars) {
      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.sceneTime * s.speed + s.phase));
      g.fillStyle(0xd8ecff, a);
      g.fillCircle(s.x * w, s.y * skyH, s.r);
    }

    // Meteor shower streaks
    for (const m of this.meteors) {
      const a = 1 - m.life / m.maxLife;
      const sx = m.x * w;
      const sy = m.y * skyH;
      g.lineStyle(2.5, 0xffd285, a * 0.9);
      g.lineBetween(sx, sy, sx - m.vx * w * 0.14, sy - m.vy * skyH * 0.14);
      g.fillStyle(0xffffff, a);
      g.fillCircle(sx, sy, 2.2);
    }

    // Subtle rain/humidity mist streaks during storm
    if (snap.weatherId === 'storm') {
      g.lineStyle(1, 0x89b8e6, 0.14);
      for (let i = 0; i < 18; i++) {
        const rx = ((i * 83 + this.sceneTime * 190) % (w + 60)) - 30;
        const ry = ((i * 57 + this.sceneTime * 340) % skyH);
        g.lineBetween(rx, ry, rx - 8, ry + 18);
      }
    }
  }

  private renderWorkbenchRig(snap: CircuitSnapshot): void {
    const g = this.benchRigGfx;
    g.clear();
    const { x, y, width: w, height: h } = this.benchRect;
    const diel = DIELECTRICS[snap.dielectricId];

    // Draw top-down parallel-plate capacitor schematic centered behind the workbench console
    const cx = x + w * 0.5;
    const cy = y + h * 0.20;
    const plateW = Math.min(w * 0.22, 62 + snap.plateAreaCm2 * 13);
    const plateH = 9;
    const gap = 16;

    // Subtle glowing charge halo under capacitor plates
    if (snap.chargeRatio > 0.05 && snap.fuseBurnoutSec <= 0) {
      g.fillStyle(diel.colorInt, 0.10 + snap.chargeRatio * 0.18);
      g.fillRoundedRect(cx - plateW * 0.58, cy - gap - 10, plateW * 1.16, gap * 2 + 20, 10);
    }

    // Dielectric slab between plates
    const slabAlpha = snap.dielectricId === 'air' ? 0.16 : 0.45;
    g.fillStyle(diel.colorInt, slabAlpha);
    g.fillRect(cx - plateW * 0.48, cy - gap * 0.5, plateW * 0.96, gap);

    // Top & bottom metallic capacitor plates
    const plateColor = snap.fuseBurnoutSec > 0 ? 0x6b3a3a : 0xc99c52;
    g.fillStyle(plateColor, 0.92);
    g.fillRoundedRect(cx - plateW * 0.5, cy - gap * 0.5 - plateH, plateW, plateH, 3);
    g.fillRoundedRect(cx - plateW * 0.5, cy + gap * 0.5, plateW, plateH, 3);

    // Glowing copper bus bars leading left/right across workbench
    const wireColor = snap.fuseBurnoutSec > 0 ? 0xff5555 : diel.colorInt;
    g.lineStyle(2, wireColor, 0.4 + snap.chargeRatio * 0.55);
    g.lineBetween(cx - plateW * 0.5 - 60, cy, cx - plateW * 0.5, cy);
    g.lineBetween(cx + plateW * 0.5, cy, cx + plateW * 0.5 + 60, cy);
  }

  private renderSparks(snap: CircuitSnapshot, dt: number): void {
    const g = this.sparkGfx;
    g.clear();
    const { x, y, width: w, height: h } = this.benchRect;

    // Spark arcing static shocks dance across workbench edges as charge peaks!
    if (snap.isSparking) {
      this.sparkAccum += dt;
      const intensity = (snap.chargeRatio - 0.78) / 0.22;
      const arcCount = 2 + Math.floor(intensity * 4);
      const diel = DIELECTRICS[snap.dielectricId];

      if (this.sparkAccum > 0.35) {
        this.sparkAccum = 0;
        this.callbacks.onSparkSound();
      }

      for (let a = 0; a < arcCount; a++) {
        // Alternate arcs along top bench edge and left/right edges
        const edge = a % 3;
        let sx: number;
        let sy: number;
        let ex: number;
        let ey: number;
        if (edge === 0) {
          sx = x + w * (0.2 + Math.random() * 0.6);
          sy = y + 3;
          ex = sx + (Math.random() - 0.5) * 90;
          ey = y + 18 + Math.random() * 24;
        } else if (edge === 1) {
          sx = x + 6;
          sy = y + h * (0.15 + Math.random() * 0.65);
          ex = x + 28 + Math.random() * 26;
          ey = sy + (Math.random() - 0.5) * 55;
        } else {
          sx = x + w - 6;
          sy = y + h * (0.15 + Math.random() * 0.65);
          ex = x + w - 28 - Math.random() * 26;
          ey = sy + (Math.random() - 0.5) * 55;
        }

        // Fading arcs when humidity leakage is high
        const leakFade = snap.leakageRate > 0.1 ? 0.45 + 0.55 * Math.random() : 0.92;
        g.lineStyle(2, diel.colorInt, leakFade);
        this.drawJaggedBolt(g, sx, sy, ex, ey, 5);
        g.lineStyle(1, 0xffffff, leakFade * 0.85);
        this.drawJaggedBolt(g, sx, sy, ex, ey, 5);
      }
    } else if (snap.fuseBurnoutSec > 0) {
      // Red burnout sparks at top of bench during fuse blackout
      g.lineStyle(2, 0xff5555, 0.75);
      const cx = x + w * 0.5;
      const cy = y + 20;
      for (let i = 0; i < 3; i++) {
        this.drawJaggedBolt(
          g,
          cx + (Math.random() - 0.5) * 40,
          cy,
          cx + (Math.random() - 0.5) * 95,
          cy + 14 + Math.random() * 24,
          4
        );
      }
    }
  }

  private drawJaggedBolt(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    segments: number
  ): void {
    g.beginPath();
    g.moveTo(x0, y0);
    for (let i = 1; i < segments; i++) {
      const f = i / segments;
      const jx = x0 + (x1 - x0) * f + (Math.random() - 0.5) * 14;
      const jy = y0 + (y1 - y0) * f + (Math.random() - 0.5) * 14;
      g.lineTo(jx, jy);
    }
    g.lineTo(x1, y1);
    g.strokePath();
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }
}
