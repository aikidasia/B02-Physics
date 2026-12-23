import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { IDEAL_ACCEL_MAX, IDEAL_ACCEL_MIN, LEVELS, WINCH_TIERS } from '../levels';
import { computePhysics } from '../physics';
import { FbdDisplayMode, LevelConfig, PhysicsSnapshot, SimPhase } from '../types';

export interface SceneCallbacks {
  onStateChange: () => void;
  onFrameSync?: () => void;
  onStallMessage: (msg: string) => void;
  onOutcome: (
    outcome: 'success' | 'snapped' | 'runaway_down' | 'runaway_up',
    snap: PhysicsSnapshot,
    creditsEarned: number,
    precisionBonus: number
  ) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  gravity: number;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  rampBottomX: number;
  rampBottomY: number;
  rampTopX: number;
  rampTopY: number;
  rampLenPx: number;
  cliffRightX: number;
  pulleyX: number;
  pulleyY: number;
  pulleyRadius: number;
  shaftBottomY: number;
  scaleFactor: number;
}

export class QuarryScene extends Phaser.Scene {
  private audio!: AudioManager;
  private callbacks!: SceneCallbacks;

  // Persistent state synced from main
  public levelIndex = 0;
  public winchTier = 0;
  public counterweightKg = 60;
  public angleDeg = 25;
  public fbdMode: FbdDisplayMode = 'values';
  public phase: SimPhase = 'ready';

  // Simulation kinematics along incline: s in [0, 1] where 0.24 = start, 0.91 = top platform
  private slabS = 0.24;
  private slabVelMs = 0; // m/s along incline
  private readonly trackMeters = 14; // physical length of incline ramp in meters
  private bucketDropRatio = 0.22; // 0 = high near pulley, 1 = bottom of shaft
  private pulleyAngle = 0;
  private stallTimer = 0;
  private outcomeTimer = 0;
  private outcomeDispatched = false;
  private simTime = 0;

  // Free-fall tumble state for runaway slides or overspeed crashes
  private freeBodyActive = false;
  private freeX = 0;
  private freeY = 0;
  private freeVx = 0;
  private freeVy = 0;
  private freeRot = 0;
  private freeAngVel = 0;

  // Snapped counterweight free-fall
  private bucketFreeActive = false;
  private bucketFreeY = 0;
  private bucketFreeVy = 0;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private cliffImage!: Phaser.GameObjects.Image;
  private cliffTexKey = 'cliff_poly_canvas';
  private worldGfx!: Phaser.GameObjects.Graphics;
  private cableGfx!: Phaser.GameObjects.Graphics;
  private fbdGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private winchSprite!: Phaser.GameObjects.Image;
  private engineerSprite!: Phaser.GameObjects.Image;
  private pulleySprite!: Phaser.GameObjects.Image;
  private slabSprite!: Phaser.GameObjects.Image;
  private bucketSprite!: Phaser.GameObjects.Image;

  private fbdLabels: Record<string, Phaser.GameObjects.Text> = {};
  private angleLabel!: Phaser.GameObjects.Text;
  private wetZoneLabel!: Phaser.GameObjects.Text;

  private particles: Particle[] = [];
  private rainDrops: RainDrop[] = [];
  private layout!: LayoutMetrics;
  private resizeBound = false;

  constructor() {
    super({ key: 'QuarryScene' });
  }

  public init(data?: { audio?: AudioManager; callbacks?: SceneCallbacks }): void {
    if (data?.audio) this.audio = data.audio;
    if (data?.callbacks) this.callbacks = data.callbacks;
    this.particles = [];
    this.rainDrops = [];
    this.phase = 'ready';
    this.freeBodyActive = false;
    this.bucketFreeActive = false;
    this.outcomeDispatched = false;
  }

  public preload(): void {
    this.load.image('quarry_bg', 'assets/backgrounds/quarry_backdrop.png');
    this.load.image('sandstone_tex', 'assets/textures/sandstone_cliff.png');
    this.load.image('marble_slab', 'assets/sprites/marble_slab.png');
    this.load.image('counterweight_bucket', 'assets/sprites/counterweight_bucket.png');
    this.load.image('pulley_wheel', 'assets/sprites/pulley_wheel.png');
    this.load.image('winch_house', 'assets/sprites/winch_house.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
  }

  public create(): void {
    // Background
    this.bgImage = this.add.image(0, 0, 'quarry_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Textured sandstone cliff cross-section rendered into a CanvasTexture so the blue sky & canyon show cleanly behind it
    if (!this.textures.exists(this.cliffTexKey)) {
      this.textures.createCanvas(
        this.cliffTexKey,
        Math.max(320, this.scale.width),
        Math.max(300, this.scale.height)
      );
    }
    this.cliffImage = this.add.image(0, 0, this.cliffTexKey).setOrigin(0, 0).setDepth(2);

    // World architectural drafting lines, steel tracks, truss & cliff framing
    this.worldGfx = this.add.graphics().setDepth(3);

    // Machinery & characters
    this.winchSprite = this.add.image(0, 0, 'winch_house').setOrigin(0.5, 0.92).setDepth(4);
    this.engineerSprite = this.add.image(0, 0, 'engineer').setOrigin(0.5, 0.96).setDepth(5);
    this.cableGfx = this.add.graphics().setDepth(6);
    this.pulleySprite = this.add.image(0, 0, 'pulley_wheel').setOrigin(0.5, 0.5).setDepth(7);
    this.slabSprite = this.add.image(0, 0, 'marble_slab').setOrigin(0.46, 0.88).setDepth(8);
    this.bucketSprite = this.add.image(0, 0, 'counterweight_bucket').setOrigin(0.5, 0.42).setDepth(8);

    // Effects & FBD vector layer
    this.fxGfx = this.add.graphics().setDepth(9);
    this.fbdGfx = this.add.graphics().setDepth(10);

    // Reusable crisp FBD text labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f5ead6',
      backgroundColor: 'rgba(26, 19, 14, 0.86)',
      padding: { x: 5, y: 2 },
    };

    const keys = ['mg', 'mgSin', 'N', 'f', 'T', 'Mcg', 'Tb'];
    this.fbdLabels = {};
    for (const k of keys) {
      this.fbdLabels[k] = this.add
        .text(0, 0, '', labelStyle)
        .setOrigin(0.5, 0.5)
        .setDepth(11)
        .setVisible(false);
    }

    this.angleLabel = this.add
      .text(0, 0, 'θ = 25°', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f6c96b',
        backgroundColor: 'rgba(26, 19, 14, 0.82)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    this.wetZoneLabel = this.add
      .text(0, 0, 'WET TRACK', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#9be2ff',
        backgroundColor: 'rgba(18, 42, 58, 0.86)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11)
      .setVisible(false);

    // Initialize rain drops for wet tracks
    this.initRainDrops();

    // Load initial level geometry
    this.applyLevel(this.levelIndex, true);

    // Resize listener with clean shutdown cleanup
    const onResize = () => {
      this.computeLayout();
      this.redrawStaticWorld();
      this.syncVisuals();
    };
    if (!this.resizeBound) {
      this.scale.on('resize', onResize);
      this.resizeBound = true;
      this.events.once('shutdown', () => {
        this.scale.off('resize', onResize);
        this.resizeBound = false;
      });
    }

    this.computeLayout();
    this.redrawStaticWorld();
    this.syncVisuals();
  }

  public getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] || LEVELS[0];
  }

  public getMaxTensionN(): number {
    return (WINCH_TIERS[this.winchTier] || WINCH_TIERS[0]).maxTensionN;
  }

  public getActiveMu(): number {
    const lvl = this.getCurrentLevel();
    return this.slabS >= 0.52 ? lvl.muUpper : lvl.muLower;
  }

  public getPhysicsSnapshot(): PhysicsSnapshot {
    const lvl = this.getCurrentLevel();
    return computePhysics(
      lvl.slabMassKg,
      this.counterweightKg,
      this.angleDeg,
      this.getActiveMu(),
      this.getMaxTensionN(),
      lvl.maxSafeAccel
    );
  }

  public getSlabScreenPos(): { x: number; y: number } {
    if (this.slabSprite) {
      return { x: Math.round(this.slabSprite.x), y: Math.round(this.slabSprite.y) };
    }
    return { x: 0, y: 0 };
  }

  public applyLevel(index: number, resetParams = true): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.getCurrentLevel();
    if (resetParams) {
      this.angleDeg = lvl.initialAngleDeg;
      this.counterweightKg = lvl.initialCounterweightKg;
    }
    this.resetAttempt();
  }

  public resetAttempt(): void {
    this.phase = 'ready';
    this.slabS = 0.24;
    this.slabVelMs = 0;
    this.bucketDropRatio = 0.22;
    this.stallTimer = 0;
    this.outcomeTimer = 0;
    this.outcomeDispatched = false;
    this.freeBodyActive = false;
    this.bucketFreeActive = false;
    this.particles = [];
    if (this.layout) {
      this.computeLayout();
      this.redrawStaticWorld();
      this.syncVisuals();
    }
    this.callbacks?.onStateChange();
  }

  public setCounterweight(kg: number): void {
    if (this.phase !== 'ready' && this.phase !== 'stalled') return;
    if (this.phase === 'stalled') this.phase = 'ready';
    const clamped = Math.max(10, Math.min(600, Math.round(kg)));
    if (clamped !== this.counterweightKg) {
      this.counterweightKg = clamped;
      this.audio?.play('ratchet', 0.45);
      const snap = this.getPhysicsSnapshot();
      if (snap.tensionN > this.getMaxTensionN() * 0.85) {
        this.audio?.play('creak', 0.45);
      }
      this.syncVisuals();
      this.callbacks?.onStateChange();
    }
  }

  public setAngle(deg: number): void {
    const lvl = this.getCurrentLevel();
    if (!lvl.angleAdjustable) return;
    if (this.phase !== 'ready' && this.phase !== 'stalled') return;
    if (this.phase === 'stalled') this.phase = 'ready';
    const clamped = Math.max(lvl.minAngleDeg, Math.min(lvl.maxAngleDeg, Math.round(deg)));
    if (clamped !== this.angleDeg) {
      this.angleDeg = clamped;
      this.audio?.play('ratchet', 0.4);
      this.computeLayout();
      this.redrawStaticWorld();
      this.syncVisuals();
      this.callbacks?.onStateChange();
    }
  }

  public setFbdMode(mode: FbdDisplayMode): void {
    this.fbdMode = mode;
    this.syncVisuals();
  }

  public releaseBrake(): void {
    if (this.phase !== 'ready' && this.phase !== 'stalled') return;
    this.audio?.play('brake_release', 0.75);
    this.stallTimer = 0;
    this.outcomeTimer = 0;
    this.outcomeDispatched = false;

    const snap = this.getPhysicsSnapshot();
    if (snap.exceedsWinch) {
      this.triggerCableSnap(snap);
      return;
    }

    if (snap.motionIntent === 'static') {
      this.phase = 'stalled';
      this.cameras.main.shake(120, 0.002);
      const neededKg = Math.ceil(
        (snap.gravityParallelN + snap.maxFrictionN) / snap.g
      );
      this.callbacks?.onStallMessage(
        `Static friction holds the slab! Add counterweight above ~${neededKg} kg to begin lifting.`
      );
      this.callbacks?.onStateChange();
      return;
    }

    if (snap.motionIntent === 'downhill') {
      this.phase = 'runaway_down';
      this.audio?.play('creak', 0.65);
    } else if (snap.overspeed) {
      this.phase = 'runaway_up';
      this.audio?.play('creak', 0.65);
    } else {
      this.phase = 'lifting';
    }
    this.callbacks?.onStateChange();
  }

  private triggerCableSnap(snap: PhysicsSnapshot): void {
    this.phase = 'snapped';
    this.audio?.play('snap', 0.9);
    this.cameras.main.shake(220, 0.008);

    // Emit metallic sparks at the pulley & winch
    if (this.layout) {
      this.spawnSparks(this.layout.pulleyX, this.layout.pulleyY, 22, 0xffcc44);
      this.spawnSparks(this.layout.rampTopX - 24, this.layout.rampTopY - 22, 14, 0xff7733);
    }

    // Counterweight plummets
    this.bucketFreeActive = true;
    this.bucketFreeY = this.bucketSprite.y;
    this.bucketFreeVy = 60;

    // Slab slides down without tension
    this.slabVelMs = -Math.max(0.6, Math.abs(snap.accelMs2));
    this.callbacks?.onStateChange();
  }

  public stepSimulation(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSec));
    this.simTime += dt;

    this.updateRain(dt);
    this.updateParticles(dt);

    const lvl = this.getCurrentLevel();
    const snap = this.getPhysicsSnapshot();

    if (this.phase === 'stalled') {
      this.stallTimer += dt;
      if (this.stallTimer > 1.8) {
        this.phase = 'ready';
        this.callbacks?.onStateChange();
      }
    } else if (this.phase === 'lifting' || this.phase === 'runaway_up') {
      // Check mid-lift tension limit or wet-zone overspeed
      if (snap.exceedsWinch) {
        this.triggerCableSnap(snap);
        this.syncVisuals();
        return;
      }
      if (this.phase === 'lifting' && snap.accelMs2 > lvl.maxSafeAccel + 0.15) {
        this.phase = 'runaway_up';
        this.audio?.play('creak', 0.7);
      }

      const accel = Math.max(0.2, snap.accelMs2);
      this.slabVelMs += accel * dt;
      // Brisk visual pace so controlled lifts take ~2.5-3.5s
      const ds = (this.slabVelMs * dt * 2.55) / this.trackMeters;
      this.slabS += ds;
      this.bucketDropRatio = Math.min(0.95, this.bucketDropRatio + ds * 0.9);
      this.pulleyAngle += ds * 22;

      // Subtle track wheel dust
      if (Math.random() < 0.35 && this.slabSprite) {
        this.spawnDust(this.slabSprite.x, this.slabSprite.y + 4, 1);
      }

      if (this.slabS >= 0.91) {
        if (this.phase === 'runaway_up' || this.slabVelMs > 7.6) {
          // Overspeed launch off the top crest!
          this.phase = 'runaway_up';
          if (!this.freeBodyActive) {
            this.launchSlabFreeBody(true);
            this.audio?.play('crash', 0.85);
            this.cameras.main.shake(260, 0.01);
          }
        } else {
          // Controlled Lift Success!
          this.slabS = 0.91;
          this.slabVelMs = 0;
          this.phase = 'success';
          this.audio?.play('bell', 0.9);
          this.spawnSparks(this.slabSprite.x, this.slabSprite.y - 30, 26, 0xf6c96b);
          const precisionBonus =
            snap.accelMs2 >= IDEAL_ACCEL_MIN && snap.accelMs2 <= IDEAL_ACCEL_MAX
              ? 40
              : 0;
          if (!this.outcomeDispatched) {
            this.outcomeDispatched = true;
            this.callbacks?.onOutcome(
              'success',
              snap,
              lvl.rewardCredits,
              precisionBonus
            );
          }
          this.callbacks?.onStateChange();
        }
      }
    } else if (this.phase === 'runaway_down' || this.phase === 'snapped') {
      if (!this.freeBodyActive) {
        const angleRad = (this.angleDeg * Math.PI) / 180;
        const accel =
          this.phase === 'snapped'
            ? -snap.g * Math.max(0.2, Math.sin(angleRad) - this.getActiveMu() * Math.cos(angleRad))
            : Math.min(-0.4, snap.accelMs2);
        this.slabVelMs += accel * dt;
        const ds = (this.slabVelMs * dt * 2.2) / this.trackMeters;
        this.slabS += ds;
        if (this.phase === 'runaway_down') {
          this.bucketDropRatio = Math.max(0.06, this.bucketDropRatio + ds * 0.9);
          this.pulleyAngle += ds * 22;
        }
        if (Math.random() < 0.45 && this.slabSprite) {
          this.spawnDust(this.slabSprite.x, this.slabSprite.y + 4, 2);
        }
        if (this.slabS <= -0.02) {
          this.launchSlabFreeBody(false);
          this.audio?.play('crash', 0.85);
          this.cameras.main.shake(260, 0.01);
        }
      }
    }

    // Update free-falling tumbling marble slab
    if (this.freeBodyActive) {
      this.freeVy += 920 * dt;
      this.freeX += this.freeVx * dt;
      this.freeY += this.freeVy * dt;
      this.freeRot += this.freeAngVel * dt;
      if (Math.random() < 0.5) {
        this.spawnDust(this.freeX, this.freeY, 1);
      }
      this.outcomeTimer += dt;
      if (!this.outcomeDispatched && this.outcomeTimer >= 1.1) {
        this.outcomeDispatched = true;
        const outType =
          this.phase === 'snapped'
            ? 'snapped'
            : this.phase === 'runaway_up'
              ? 'runaway_up'
              : 'runaway_down';
        this.callbacks?.onOutcome(outType, snap, 0, 0);
      }
    }

    // Update snapped counterweight plummet
    if (this.bucketFreeActive) {
      this.bucketFreeVy += 980 * dt;
      this.bucketFreeY += this.bucketFreeVy * dt;
    }

    this.syncVisuals();
    this.callbacks?.onFrameSync?.();
  }

  private launchSlabFreeBody(uphillCrash: boolean): void {
    this.freeBodyActive = true;
    this.freeX = this.slabSprite.x;
    this.freeY = this.slabSprite.y;
    const rad = (this.angleDeg * Math.PI) / 180;
    if (uphillCrash) {
      this.freeVx = Math.cos(rad) * 280;
      this.freeVy = -Math.sin(rad) * 240 - 90;
      this.freeAngVel = 3.2;
      this.spawnSparks(this.freeX, this.freeY, 20, 0xffaa44);
    } else {
      this.freeVx = -Math.cos(rad) * 230 - 60;
      this.freeVy = Math.sin(rad) * 140 - 30;
      this.freeAngVel = -3.6;
      this.spawnDust(this.freeX, this.freeY, 16);
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private initRainDrops(): void {
    this.rainDrops = [];
    for (let i = 0; i < 42; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: 8 + Math.random() * 10,
        speed: 0.45 + Math.random() * 0.35,
      });
    }
  }

  private updateRain(dt: number): void {
    const lvl = this.getCurrentLevel();
    if (!lvl.wetLower && !lvl.wetUpper) return;
    for (const r of this.rainDrops) {
      r.y += r.speed * dt;
      r.x -= r.speed * 0.18 * dt;
      if (r.y > 1) {
        r.y = 0;
        r.x = Math.random();
      }
      if (r.x < 0) r.x = 1;
    }
  }

  private spawnDust(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 70,
        vy: -20 - Math.random() * 55,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 3 + Math.random() * 5,
        color: 0xd9b382,
        gravity: 90,
      });
    }
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 70 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.45,
        size: 2.5 + Math.random() * 3.5,
        color,
        gravity: 380,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private computeLayout(): void {
    const w = Math.max(320, this.scale.width);
    const h = Math.max(300, this.scale.height);

    // Safe vertical playfield accounting for top HUD & bottom deck
    const topSafe = h < 460 ? 54 : 76;
    const bottomSafe = h < 460 ? 86 : 112;
    const playH = Math.max(160, h - topSafe - bottomSafe);

    const scaleFactor = Math.min(w / 1280, h / 720);
    const angleRad = (this.angleDeg * Math.PI) / 180;

    // Anchor ramp top crest at ~63% width, and extend ramp down-left by angleDeg
    const cliffRightX = Math.round(w * 0.77);
    const rampTopX = Math.round(w * 0.58);
    const maxHoriz = Math.round(w * 0.44);
    const maxVert = Math.round(playH * 0.74);

    // Choose ramp length so it fits comfortably both horizontally and vertically
    const lenByH = maxHoriz / Math.max(0.25, Math.cos(angleRad));
    const lenByV = maxVert / Math.max(0.25, Math.sin(angleRad));
    const rampLenPx = Math.min(lenByH, lenByV, w * 0.52);

    const rampBottomY = Math.round(h - bottomSafe - playH * 0.06);
    const rampTopY = Math.round(rampBottomY - rampLenPx * Math.sin(angleRad));
    const rampBottomX = Math.round(rampTopX - rampLenPx * Math.cos(angleRad));

    const pulleyRadius = Math.max(18, Math.round(28 * Math.max(0.65, scaleFactor)));
    const pulleyX = Math.round(cliffRightX + pulleyRadius * 1.45);
    const pulleyY = Math.round(rampTopY - pulleyRadius * 0.55);
    const shaftBottomY = Math.round(h - bottomSafe + 10);

    this.layout = {
      w,
      h,
      rampBottomX,
      rampBottomY,
      rampTopX,
      rampTopY,
      rampLenPx,
      cliffRightX,
      pulleyX,
      pulleyY,
      pulleyRadius,
      shaftBottomY,
      scaleFactor: Math.max(0.52, Math.min(1.15, scaleFactor)),
    };

    // Fit background image (cover)
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const texW = this.bgImage.width || 2048;
      const texH = this.bgImage.height || 1024;
      const coverScale = Math.max(w / texW, h / texH);
      this.bgImage.setScale(coverScale);
    }

  }

  private redrawStaticWorld(): void {
    const L = this.layout;
    if (!L) return;
    const lvl = this.getCurrentLevel();

    // 1. Render clipped Sandstone Cliff Cross-Section into CanvasTexture
    const canvasTex = this.textures.get(this.cliffTexKey) as Phaser.Textures.CanvasTexture;
    if (canvasTex) {
      if (canvasTex.width !== L.w || canvasTex.height !== L.h) {
        canvasTex.setSize(L.w, L.h);
      }
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, L.w, L.h);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(L.rampBottomX - 18, L.h + 10);
      ctx.lineTo(L.rampBottomX - 12, L.rampBottomY + 20);
      ctx.lineTo(L.rampBottomX, L.rampBottomY);
      ctx.lineTo(L.rampTopX, L.rampTopY);
      ctx.lineTo(L.cliffRightX, L.rampTopY);
      ctx.lineTo(L.cliffRightX + 6, L.rampTopY + 24);
      ctx.lineTo(L.cliffRightX - 4, L.h + 10);
      ctx.closePath();
      ctx.clip();

      const srcImg = this.textures.get('sandstone_tex')?.getSourceImage() as
        | HTMLImageElement
        | HTMLCanvasElement
        | undefined;
      if (srcImg) {
        const pattern = ctx.createPattern(srcImg, 'repeat');
        if (pattern) {
          ctx.save();
          const patScale = 0.34 * L.scaleFactor;
          ctx.scale(patScale, patScale);
          ctx.fillStyle = pattern;
          ctx.fillRect(0, 0, L.w / patScale, L.h / patScale);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#c9884c';
        ctx.fillRect(0, 0, L.w, L.h);
      }

      // Subtle architectural cross-section depth gradient along right vertical wall
      const grad = ctx.createLinearGradient(L.cliffRightX - 48, 0, L.cliffRightX + 6, 0);
      grad.addColorStop(0, 'rgba(30, 18, 10, 0)');
      grad.addColorStop(1, 'rgba(30, 18, 10, 0.36)');
      ctx.fillStyle = grad;
      ctx.fillRect(L.cliffRightX - 48, L.rampTopY, 56, L.h - L.rampTopY);

      ctx.restore();
      canvasTex.refresh();
      this.cliffImage.setPosition(0, 0);
    }

    // 2. Architectural Cross-Section Lines, Track Rails & Cantilever Truss
    const g = this.worldGfx;
    g.clear();

    // Crisp architectural drafting outline around cliff mass
    g.lineStyle(3.5, 0x241911, 1);
    g.beginPath();
    g.moveTo(L.rampBottomX - 16, L.h);
    g.lineTo(L.rampBottomX - 12, L.rampBottomY + 20);
    g.lineTo(L.rampBottomX, L.rampBottomY);
    g.lineTo(L.rampTopX, L.rampTopY);
    g.lineTo(L.cliffRightX, L.rampTopY);
    g.lineTo(L.cliffRightX + 6, L.rampTopY + 24);
    g.lineTo(L.cliffRightX - 4, L.h);
    g.strokePath();

    // Horizontal reference dashed line for angle theta
    g.lineStyle(2, 0xf6c96b, 0.75);
    const refLen = Math.min(115 * L.scaleFactor, L.rampLenPx * 0.42);
    for (let dx = 0; dx < refLen; dx += 12) {
      g.lineBetween(
        L.rampBottomX + dx,
        L.rampBottomY,
        Math.min(L.rampBottomX + refLen, L.rampBottomX + dx + 7),
        L.rampBottomY
      );
    }
    // Angle arc
    const arcR = Math.min(54 * L.scaleFactor, refLen * 0.65);
    const angleRad = (this.angleDeg * Math.PI) / 180;
    g.lineStyle(2.5, 0xf6c96b, 0.95);
    g.beginPath();
    g.arc(L.rampBottomX, L.rampBottomY, arcR, -angleRad, 0, false);
    g.strokePath();

    this.angleLabel.setText(`θ = ${this.angleDeg}°`);
    this.angleLabel.setPosition(
      L.rampBottomX + arcR + 34 * L.scaleFactor,
      L.rampBottomY - Math.sin(angleRad * 0.5) * arcR - 4
    );

    // Steel rail track along incline (lower half + upper half for wet/dry visual distinction)
    const midX = (L.rampBottomX + L.rampTopX) * 0.5;
    const midY = (L.rampBottomY + L.rampTopY) * 0.5;

    // Timber cross-ties
    const ties = 12;
    const nx = -Math.sin(angleRad);
    const ny = -Math.cos(angleRad);
    g.lineStyle(4, 0x4b3525, 1);
    for (let i = 0; i <= ties; i++) {
      const t = i / ties;
      const tx = Phaser.Math.Linear(L.rampBottomX, L.rampTopX, t);
      const ty = Phaser.Math.Linear(L.rampBottomY, L.rampTopY, t);
      g.lineBetween(tx - nx * 4, ty - ny * 4, tx + nx * 6, ty + ny * 6);
    }

    // Lower rail segment
    g.lineStyle(6, lvl.wetLower ? 0x3b8eb5 : 0x5c6d78, 1);
    g.lineBetween(L.rampBottomX, L.rampBottomY - 2, midX, midY - 2);
    if (lvl.wetLower) {
      g.lineStyle(2.5, 0x9be2ff, 0.9);
      g.lineBetween(L.rampBottomX, L.rampBottomY - 5, midX, midY - 5);
    }

    // Upper rail segment
    g.lineStyle(6, lvl.wetUpper ? 0x3b8eb5 : 0x5c6d78, 1);
    g.lineBetween(midX, midY - 2, L.rampTopX, L.rampTopY - 2);
    if (lvl.wetUpper) {
      g.lineStyle(2.5, 0x9be2ff, 0.9);
      g.lineBetween(midX, midY - 5, L.rampTopX, L.rampTopY - 5);
    }

    // Wet zone callout badge on mixed or wet tracks
    if (lvl.wetUpper && !lvl.wetLower) {
      this.wetZoneLabel
        .setText(`WET ZONE μ=${lvl.muUpper.toFixed(2)}`)
        .setPosition((midX + L.rampTopX) * 0.5 - 12, (midY + L.rampTopY) * 0.5 - 32)
        .setVisible(true);
    } else if (lvl.wetLower && lvl.wetUpper) {
      this.wetZoneLabel
        .setText(`SLICK TRACK μ=${lvl.muLower.toFixed(2)}`)
        .setPosition(midX - 18, midY - 34)
        .setVisible(true);
    } else {
      this.wetZoneLabel.setVisible(false);
    }

    // Target landing zone marker near top crest
    const targetX = Phaser.Math.Linear(L.rampBottomX, L.rampTopX, 0.91);
    const targetY = Phaser.Math.Linear(L.rampBottomY, L.rampTopY, 0.91);
    g.lineStyle(3, 0x4cc978, 0.95);
    g.strokeCircle(targetX + nx * 16, targetY + ny * 16, 7);

    // Cantilevered Steel Pulley Support Truss over the cliff edge
    g.lineStyle(5, 0x3d4a54, 1);
    g.lineBetween(L.cliffRightX - 36, L.rampTopY, L.pulleyX, L.pulleyY);
    g.lineBetween(L.cliffRightX, L.rampTopY + 34, L.pulleyX, L.pulleyY);
    g.lineBetween(L.cliffRightX - 36, L.rampTopY, L.cliffRightX, L.rampTopY + 34);
    g.fillStyle(0xe0a94f, 1);
    g.fillCircle(L.cliffRightX - 36, L.rampTopY, 4.5);
    g.fillCircle(L.cliffRightX, L.rampTopY + 34, 4.5);

    // Place winch house & engineer on top quarry terrace
    const terraceSpan = L.cliffRightX - L.rampTopX;
    const winchScale = 0.22 * L.scaleFactor;
    this.winchSprite
      .setPosition(L.rampTopX + terraceSpan * 0.44, L.rampTopY + 2)
      .setScale(winchScale);

    const engScale = 0.21 * L.scaleFactor;
    this.engineerSprite
      .setPosition(L.rampTopX + terraceSpan * 0.78, L.rampTopY + 2)
      .setScale(engScale);

    // Pulley wheel
    const pulleyScale = (L.pulleyRadius * 2) / 256;
    this.pulleySprite
      .setPosition(L.pulleyX, L.pulleyY)
      .setScale(pulleyScale);
  }

  private syncVisuals(): void {
    const L = this.layout;
    if (!L) return;

    const angleRad = (this.angleDeg * Math.PI) / 180;
    const snap = this.getPhysicsSnapshot();
    const maxT = this.getMaxTensionN();

    // Update pulley spin
    this.pulleySprite.setRotation(this.pulleyAngle);

    // Update marble slab position & rotation
    const slabScale = 0.25 * L.scaleFactor;
    this.slabSprite.setScale(slabScale);
    if (this.freeBodyActive) {
      this.slabSprite.setPosition(this.freeX, this.freeY);
      this.slabSprite.setRotation(this.freeRot);
    } else {
      const rx = Phaser.Math.Linear(L.rampBottomX, L.rampTopX, this.slabS);
      const ry = Phaser.Math.Linear(L.rampBottomY, L.rampTopY, this.slabS);
      // Slight shudder when stalled
      const jitter =
        this.phase === 'stalled' ? Math.sin(this.simTime * 52) * 2.5 : 0;
      const nx = -Math.sin(angleRad);
      const ny = -Math.cos(angleRad);
      this.slabSprite.setPosition(rx + nx * 3 + jitter, ry + ny * 3);
      this.slabSprite.setRotation(-angleRad);
    }

    // Update counterweight bucket position (scale slightly with mass for tactile weight feedback)
    const massScaleFactor = 0.85 + Math.min(0.45, this.counterweightKg / 750);
    const bucketScale = 0.16 * L.scaleFactor * massScaleFactor;
    this.bucketSprite.setScale(bucketScale);

    const bucketX = L.pulleyX + L.pulleyRadius * 0.92;
    const bucketMinY = L.pulleyY + L.pulleyRadius + 36 * L.scaleFactor;
    const bucketMaxY = L.shaftBottomY - 24 * L.scaleFactor;
    const bucketY = this.bucketFreeActive
      ? this.bucketFreeY
      : Phaser.Math.Linear(bucketMinY, bucketMaxY, this.bucketDropRatio);
    this.bucketSprite.setPosition(bucketX, bucketY);

    // Draw Steel Cable
    this.drawCable(snap, maxT, angleRad);

    // Draw Rain & Particles
    this.drawFx();

    // Draw Live Free-Body Diagram Vectors
    this.drawFbd(snap, angleRad);
  }

  private drawCable(snap: PhysicsSnapshot, maxT: number, angleRad: number): void {
    const L = this.layout;
    const g = this.cableGfx;
    g.clear();

    const strainRatio = snap.tensionN / Math.max(1, maxT);
    const isHighStrain = strainRatio > 0.82 && this.phase !== 'snapped';
    const cableColor =
      strainRatio > 1.0
        ? 0xff4433
        : strainRatio > 0.82
          ? 0xffa633
          : 0xc8d4dc;

    // Tow ring anchor on the right side of the slab
    const halfSlabW = (this.slabSprite.displayWidth || 90) * 0.44;
    const slabRingX = this.slabSprite.x + Math.cos(angleRad) * halfSlabW;
    const slabRingY = this.slabSprite.y - Math.sin(angleRad) * halfSlabW - 6 * L.scaleFactor;

    // Guide pulley tangent points
    const topGuideX = L.rampTopX;
    const topGuideY = L.rampTopY - 12 * L.scaleFactor;
    const pulleyTopX = L.pulleyX;
    const pulleyTopY = L.pulleyY - L.pulleyRadius * 0.92;
    const pulleyRightX = L.pulleyX + L.pulleyRadius * 0.92;
    const pulleyRightY = L.pulleyY;
    const bucketHookX = this.bucketSprite.x;
    const bucketHookY = this.bucketSprite.y - 26 * L.scaleFactor;

    if (this.phase === 'snapped') {
      // Two loose snapped cable ends recoiling
      g.lineStyle(3, 0x8b9aa3, 0.9);
      const whip = Math.sin(this.simTime * 16) * 14;
      g.lineBetween(slabRingX, slabRingY, slabRingX + 26, slabRingY + 14 + whip * 0.4);
      g.lineBetween(pulleyRightX, pulleyRightY, pulleyRightX + whip, pulleyRightY + 46);
      return;
    }

    // Vibration jitter if strained
    const vib = isHighStrain ? Math.sin(this.simTime * 68) * 1.8 : 0;

    // Dark outline behind cable for readability
    g.lineStyle(5, 0x1c1510, 0.85);
    g.beginPath();
    g.moveTo(slabRingX, slabRingY);
    g.lineTo(topGuideX, topGuideY + vib);
    g.lineTo(pulleyTopX, pulleyTopY);
    g.strokePath();
    g.lineBetween(pulleyRightX, pulleyRightY, bucketHookX, bucketHookY);

    // Inner metallic cable
    g.lineStyle(2.6, cableColor, 1);
    g.beginPath();
    g.moveTo(slabRingX, slabRingY);
    g.lineTo(topGuideX, topGuideY + vib);
    g.lineTo(pulleyTopX, pulleyTopY);
    g.strokePath();
    g.lineBetween(pulleyRightX, pulleyRightY, bucketHookX, bucketHookY);

    // Small guide roller at ramp crest
    g.fillStyle(0x4b5862, 1);
    g.fillCircle(topGuideX, topGuideY + 4, 6 * L.scaleFactor);
    g.lineStyle(2, 0x1c1510, 1);
    g.strokeCircle(topGuideX, topGuideY + 4, 6 * L.scaleFactor);
  }

  private drawFx(): void {
    const L = this.layout;
    const g = this.fxGfx;
    g.clear();

    // Rain / mist over wet tracks
    const lvl = this.getCurrentLevel();
    if (lvl.wetLower || lvl.wetUpper) {
      g.lineStyle(1.5, 0x9be2ff, 0.42);
      for (const r of this.rainDrops) {
        const rx = r.x * L.w;
        const ry = r.y * L.h;
        if (!lvl.wetLower && rx < (L.rampBottomX + L.rampTopX) * 0.48) continue;
        g.lineBetween(rx, ry, rx - 3, ry + r.len);
      }
    }

    // Dust & spark particles
    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
    }
  }

  private drawFbd(snap: PhysicsSnapshot, angleRad: number): void {
    const g = this.fbdGfx;
    g.clear();

    const hideAll = this.fbdMode === 'off' || this.freeBodyActive || this.phase === 'snapped';
    for (const key of Object.keys(this.fbdLabels)) {
      this.fbdLabels[key].setVisible(false);
    }
    if (hideAll) return;

    const L = this.layout;
    // Center of mass of marble slab
    const nx = -Math.sin(angleRad);
    const ny = -Math.cos(angleRad);
    const cx = this.slabSprite.x + nx * 24 * L.scaleFactor;
    const cy = this.slabSprite.y + ny * 24 * L.scaleFactor;

    // Normalize arrow pixel lengths relative to gravity mg so vectors stay well-proportioned across all levels
    const baseLen = Math.max(54, Math.min(108, 92 * L.scaleFactor));
    const pxPerN = baseLen / Math.max(400, snap.gravityN);
    const clampLen = (n: number) => Math.max(24, Math.min(baseLen * 1.45, Math.abs(n) * pxPerN));

    const showVal = this.fbdMode === 'values';

    // 1. Gravity (mg) straight down — Coral Red
    const mgLen = clampLen(snap.gravityN);
    this.drawVectorArrow(g, cx, cy, cx, cy + mgLen, 0xff5b5b, 3.5);
    this.placeLabel(
      'mg',
      cx + 4,
      cy + mgLen + 14,
      showVal ? `mg ${Math.round(snap.gravityN)}N` : 'mg',
      '#ff8d8d'
    );

    // Subtle dashed parallel gravity component (mg sin θ) along downhill axis
    const sinLen = clampLen(snap.gravityParallelN);
    const downX = -Math.cos(angleRad);
    const downY = Math.sin(angleRad);
    this.drawDashedArrow(g, cx, cy, cx + downX * sinLen, cy + downY * sinLen, 0xff8a65, 2.2);
    this.placeLabel(
      'mgSin',
      cx + downX * (sinLen + 42) + nx * 26,
      cy + downY * (sinLen + 42) + ny * 26,
      showVal ? `mg sinθ ${Math.round(snap.gravityParallelN)}N` : 'mg sinθ',
      '#ffaa88'
    );

    // 2. Normal Force (N) perpendicular out of incline — Sky Blue
    const nLen = clampLen(snap.normalN);
    this.drawVectorArrow(g, cx, cy, cx + nx * nLen, cy + ny * nLen, 0x47c2ff, 3.5);
    this.placeLabel(
      'N',
      cx + nx * (nLen + 18),
      cy + ny * (nLen + 18),
      showVal ? `N ${Math.round(snap.normalN)}N` : 'N',
      '#7fd6ff'
    );

    // 3. Tension (T) uphill along incline — Emerald Green
    const upX = Math.cos(angleRad);
    const upY = -Math.sin(angleRad);
    const tLen = clampLen(snap.tensionN);
    this.drawVectorArrow(g, cx, cy, cx + upX * tLen, cy + upY * tLen, 0x4be38a, 3.8);
    this.placeLabel(
      'T',
      cx + upX * (tLen + 18),
      cy + upY * (tLen + 18) - 14,
      showVal ? `T ${Math.round(snap.tensionN)}N` : 'T',
      '#7ef2ae'
    );

    // 4. Friction (f) along incline opposing motion — Warm Amber
    if (Math.abs(snap.frictionN) > 5) {
      const fDir = snap.frictionN >= 0 ? 1 : -1;
      const fLen = clampLen(Math.abs(snap.frictionN));
      const fx0 = cx - nx * 12;
      const fy0 = cy - ny * 12;
      const fx1 = fx0 + upX * fDir * fLen;
      const fy1 = fy0 + upY * fDir * fLen;
      this.drawVectorArrow(g, fx0, fy0, fx1, fy1, 0xffae34, 3.2);
      const fOffX = fDir < 0 ? -nx * 24 - 18 : -nx * 22 + 24;
      const fOffY = fDir < 0 ? -ny * 24 + 14 : -ny * 22 + 12;
      this.placeLabel(
        'f',
        fx1 + fOffX,
        fy1 + fOffY,
        showVal ? `f ${Math.round(Math.abs(snap.frictionN))}N` : 'f',
        '#ffc86b'
      );
    }

    // Center-of-mass dot on slab
    g.fillStyle(0xf5ead6, 1);
    g.fillCircle(cx, cy, 4.5);
    g.lineStyle(2, 0x1a130e, 1);
    g.strokeCircle(cx, cy, 4.5);

    // 5. Counterweight FBD vectors (T up, M_c g down)
    const bx = this.bucketSprite.x;
    const by = this.bucketSprite.y + 8 * L.scaleFactor;
    const bTLen = Math.min(62 * L.scaleFactor, clampLen(snap.tensionN) * 0.72);
    const bWLen = Math.min(68 * L.scaleFactor, clampLen(snap.counterweightN) * 0.72);

    this.drawVectorArrow(g, bx, by, bx, by - bTLen, 0x4be38a, 3);
    this.drawVectorArrow(g, bx, by, bx, by + bWLen, 0xff5b5b, 3);

    this.placeLabel(
      'Tb',
      bx + 42 * L.scaleFactor,
      by - bTLen * 0.6,
      showVal ? `T ${Math.round(snap.tensionN)}N` : 'T',
      '#7ef2ae'
    );
    this.placeLabel(
      'Mcg',
      bx + 48 * L.scaleFactor,
      by + bWLen * 0.7,
      showVal ? `M_c g ${Math.round(snap.counterweightN)}N` : 'M_c g',
      '#ff8d8d'
    );
  }

  private drawVectorArrow(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    thickness: number
  ): void {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const headLen = 11;
    // Dark outline halo
    g.lineStyle(thickness + 3, 0x16100b, 0.85);
    g.lineBetween(x0, y0, x1, y1);
    // Colored shaft
    g.lineStyle(thickness, color, 1);
    g.lineBetween(x0, y0, x1, y1);

    // Filled arrowhead
    const ax1 = x1 - Math.cos(ang - 0.45) * headLen;
    const ay1 = y1 - Math.sin(ang - 0.45) * headLen;
    const ax2 = x1 - Math.cos(ang + 0.45) * headLen;
    const ay2 = y1 - Math.sin(ang + 0.45) * headLen;
    g.fillStyle(color, 1);
    g.fillTriangle(x1, y1, ax1, ay1, ax2, ay2);
    g.lineStyle(1.5, 0x16100b, 0.9);
    g.strokeTriangle(x1, y1, ax1, ay1, ax2, ay2);
  }

  private drawDashedArrow(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    thickness: number
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    if (dist < 4) return;
    const ux = dx / dist;
    const uy = dy / dist;
    g.lineStyle(thickness, color, 0.85);
    for (let d = 0; d < dist; d += 9) {
      const e = Math.min(dist, d + 5);
      g.lineBetween(x0 + ux * d, y0 + uy * d, x0 + ux * e, y0 + uy * e);
    }
    const ang = Math.atan2(dy, dx);
    g.fillStyle(color, 0.9);
    g.fillTriangle(
      x1,
      y1,
      x1 - Math.cos(ang - 0.45) * 8,
      y1 - Math.sin(ang - 0.45) * 8,
      x1 - Math.cos(ang + 0.45) * 8,
      y1 - Math.sin(ang + 0.45) * 8
    );
  }

  private placeLabel(
    key: string,
    x: number,
    y: number,
    text: string,
    color: string
  ): void {
    const lbl = this.fbdLabels[key];
    if (!lbl || !this.layout) return;
    const padX = 56;
    const clampedX = Math.max(padX, Math.min(this.layout.w - padX, x));
    const clampedY = Math.max(70, Math.min(this.layout.h - 115, y));
    lbl.setText(text).setColor(color).setPosition(clampedX, clampedY).setVisible(true);
  }
}
