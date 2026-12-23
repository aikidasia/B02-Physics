import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  DockResult,
  FlightPhase,
  GameScreen,
  KinematicsPreview,
  SaveData,
  ShaftLevel,
} from '../types';
import {
  A_BOOST_MAX,
  A_BOOST_MIN,
  GRAVITY,
  SHAFT_LEVELS,
  V0_MAX,
  V0_MIN,
} from '../levels';
import {
  clamp,
  computePreview,
  getElevatorOffsetPx,
  getVentState,
  round1,
} from '../physics';
import { AudioManager } from '../audio';

export const PIXELS_PER_METER = 24;
const SHAFT_WIDTH_PX = 520;
const WALL_X = 205;

interface VentVisual {
  cfg: ShaftLevel['vents'][number];
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Arc;
  jetRect: Phaser.GameObjects.Rectangle;
  warningLabel: Phaser.GameObjects.Text;
  lastPhase: 'idle' | 'telegraph' | 'puff';
  steamEmitAccum: number;
}

export class LaunchScene extends Phaser.Scene {
  public eventsBus!: EventEmitter;
  public audio!: AudioManager;
  public saveData!: SaveData;

  public screen: GameScreen = 'title';
  public levelIndex = 0;
  public score = 0;
  public phase: FlightPhase = 'aiming';

  public v0 = 15.0;
  public aBoost = 0.0;

  // Live sled kinematics state
  public sledYM = 0;
  public sledV = 0;
  public sledX = 0;
  public sledVx = 0;
  public flightTime = 0;

  private worldTime = 0;
  private apexReached = false;
  private settleTimer = 0;
  private hitVents = new Set<string>();
  private paused = false;
  private lastGamepadButtons: boolean[] = [];

  // Visuals
  private bgTile!: Phaser.GameObjects.TileSprite;
  private markingsGfx!: Phaser.GameObjects.Graphics;
  private trajectoryGfx!: Phaser.GameObjects.Graphics;
  private railGfx!: Phaser.GameObjects.Graphics;
  private catapultSprite!: Phaser.GameObjects.Image;
  private catapultGlow!: Phaser.GameObjects.Ellipse;
  private elevatorSprite!: Phaser.GameObjects.Image;
  private elevatorGhost!: Phaser.GameObjects.Rectangle;
  private elevatorGhostCore!: Phaser.GameObjects.Rectangle;
  private sledSprite!: Phaser.GameObjects.Image;
  private sledThrustGlow!: Phaser.GameObjects.Ellipse;
  private sledVelTag!: Phaser.GameObjects.Text;
  private apexTag!: Phaser.GameObjects.Text;
  private targetTag!: Phaser.GameObjects.Text;
  private hintBanner!: Phaser.GameObjects.Text;
  private meterLabels: Phaser.GameObjects.Text[] = [];
  private ventVisuals: VentVisual[] = [];

  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private boosterEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Camera smoothing state
  private camTargetY = -240;
  private camTargetZoom = 0.85;
  private camCurrentY = -240;
  private camCurrentZoom = 0.85;

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'LaunchScene' });
  }

  public init(): void {
    // Reset per-run flags cleanly on restart
    this.phase = 'aiming';
    this.sledYM = 0;
    this.sledV = 0;
    this.sledX = 0;
    this.sledVx = 0;
    this.flightTime = 0;
    this.apexReached = false;
    this.settleTimer = 0;
    this.hitVents.clear();
    this.meterLabels = [];
    this.ventVisuals = [];
  }

  public create(): void {
    this.eventsBus = this.registry.get('eventsBus') as EventEmitter;
    this.audio = this.registry.get('audio') as AudioManager;
    this.saveData = this.registry.get('saveData') as SaveData;

    this.cameras.main.setBackgroundColor('#060b12');

    // Repeating shaft background
    this.bgTile = this.add
      .tileSprite(0, -1100, SHAFT_WIDTH_PX, 3200, 'shaft_bg')
      .setOrigin(0.5, 0.5)
      .setDepth(0);
    // Scale tile texture horizontally so 1024px image maps cleanly onto 520px shaft
    this.bgTile.setTileScale(SHAFT_WIDTH_PX / 1024, SHAFT_WIDTH_PX / 1024);

    // Graphics layers
    this.markingsGfx = this.add.graphics().setDepth(2);
    this.railGfx = this.add.graphics().setDepth(3);
    this.trajectoryGfx = this.add.graphics().setDepth(5);

    // Catapult base at y = 0 m
    this.catapultGlow = this.add
      .ellipse(0, 8, 120, 44, 0x22d3ee, 0.22)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(4);
    this.catapultSprite = this.add
      .image(0, 18, 'catapult_base')
      .setOrigin(0.5, 0.6)
      .setScale(0.46)
      .setDepth(6);

    // Elevator ghost marker (shows predicted position at t_apex)
    this.elevatorGhost = this.add
      .rectangle(0, -480, 150, 18, 0x22d3ee, 0.14)
      .setStrokeStyle(2, 0x22d3ee, 0.7)
      .setDepth(6);
    this.elevatorGhostCore = this.add
      .rectangle(0, -480, 34, 6, 0x22d3ee, 0.85)
      .setDepth(6);

    // Elevator platform sprite
    this.elevatorSprite = this.add
      .image(0, -480, 'elevator_platform')
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    // Particles
    this.steamEmitter = this.add.particles(0, 0, 'particle_steam', {
      emitting: false,
      lifespan: { min: 350, max: 700 },
      scale: { start: 0.35, end: 1.45 },
      alpha: { start: 0.72, end: 0 },
      speed: { min: 140, max: 320 },
      tint: [0xdbeafe, 0x93c5fd, 0xffffff],
    }).setDepth(9);

    this.boosterEmitter = this.add.particles(0, 0, 'particle_glow', {
      emitting: false,
      lifespan: { min: 140, max: 280 },
      scale: { start: 0.65, end: 0.08 },
      alpha: { start: 0.9, end: 0 },
      speedY: { min: 140, max: 320 },
      speedX: { min: -28, max: 28 },
      tint: [0xf59e0b, 0xfef08a, 0x22d3ee],
      blendMode: 'ADD',
    }).setDepth(9);

    this.sparkEmitter = this.add.particles(0, 0, 'particle_glow', {
      emitting: false,
      lifespan: { min: 220, max: 520 },
      scale: { start: 0.55, end: 0.05 },
      alpha: { start: 1, end: 0 },
      speed: { min: 80, max: 290 },
      gravityY: 280,
      tint: [0x22d3ee, 0xf59e0b, 0xffffff],
      blendMode: 'ADD',
    }).setDepth(12);

    // Cargo sled
    this.sledThrustGlow = this.add
      .ellipse(0, 0, 50, 26, 0xf59e0b, 0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9);
    this.sledSprite = this.add
      .image(0, 0, 'cargo_sled')
      .setOrigin(0.5, 0.5)
      .setScale(0.27)
      .setDepth(10);

    // In-world floating labels
    this.targetTag = this.add
      .text(WALL_X - 10, -480, 'TARGET 20.0 m', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fbbf24',
        backgroundColor: 'rgba(8, 16, 26, 0.82)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(1, 0.5)
      .setDepth(11);

    this.apexTag = this.add
      .text(14, -480, 'APEX 20.0 m · v=0', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#22d3ee',
        backgroundColor: 'rgba(6, 14, 23, 0.86)',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0, 0.5)
      .setDepth(11);

    this.sledVelTag = this.add
      .text(36, 0, 'v = 0.0 m/s', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e6f1f8',
        backgroundColor: 'rgba(6, 14, 23, 0.84)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0, 0.5)
      .setDepth(13)
      .setVisible(false);

    // Subtle in-world hint banner at bottom of shaft (world space below catapult)
    this.hintBanner = this.add
      .text(0, 82, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#93c5fd',
        align: 'center',
        backgroundColor: 'rgba(7, 15, 25, 0.78)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    // Load initial shaft
    this.loadLevel(this.levelIndex, false);

    // Snap camera immediately on first load
    this.computeCameraTargets();
    this.camCurrentY = this.camTargetY;
    this.camCurrentZoom = this.camTargetZoom;
    this.applyCamera();

    // Responsive resize listener (cleaned up on shutdown)
    this.resizeHandler = () => {
      this.computeCameraTargets();
      this.applyCamera();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.audio.stopBooster();
    });

    this.eventsBus.emit('scene:ready');
  }

  public getCurrentLevel(): ShaftLevel {
    return SHAFT_LEVELS[this.levelIndex] || SHAFT_LEVELS[0];
  }

  public getPreview(): KinematicsPreview {
    return computePreview(this.v0, this.aBoost, GRAVITY);
  }

  public startOperations(): void {
    this.audio.unlock();
    this.screen = 'playing';
    this.audio.play('click', 0.55);
    this.emitState();
  }

  public setParams(v0: number, aBoost: number): void {
    this.v0 = round1(clamp(v0, V0_MIN, V0_MAX));
    this.aBoost = round1(clamp(aBoost, A_BOOST_MIN, A_BOOST_MAX));
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) this.audio.stopBooster();
  }

  public loadLevel(index: number, resetScore = false): void {
    const safeIdx = clamp(Math.floor(index), 0, SHAFT_LEVELS.length - 1);
    this.levelIndex = safeIdx;
    if (resetScore) this.score = 0;

    const lvl = this.getCurrentLevel();
    this.v0 = lvl.defaultV0;
    this.aBoost = lvl.defaultABoost;
    this.resetToCradle(false);

    // Rebuild static shaft meter markings and vents
    this.rebuildShaftVisuals(lvl);

    this.computeCameraTargets();
    this.emitState();
  }

  public resetToCradle(playClick = true): void {
    this.audio.stopBooster();
    this.phase = 'aiming';
    this.sledYM = 0;
    this.sledV = 0;
    this.sledX = 0;
    this.sledVx = 0;
    this.flightTime = 0;
    this.apexReached = false;
    this.settleTimer = 0;
    this.hitVents.clear();
    this.sledSprite.setPosition(0, -18).setAngle(0).clearTint();
    this.sledThrustGlow.setAlpha(0);
    this.sledVelTag.setVisible(false);
    if (playClick) this.audio.play('click', 0.45);
    this.emitState();
  }

  public launch(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();

    if (this.phase === 'launched' || this.phase === 'falling_miss') {
      this.resetToCradle(true);
      return;
    }
    if (this.phase === 'docked') {
      this.resetToCradle(true);
      return;
    }

    this.phase = 'launched';
    this.sledYM = 0;
    this.sledV = this.v0;
    this.sledX = 0;
    this.sledVx = 0;
    this.flightTime = 0;
    this.apexReached = false;
    this.hitVents.clear();
    this.sledVelTag.setVisible(true);

    this.audio.play('launch', 0.72);
    if (this.aBoost > 0.15) {
      this.audio.startBooster(this.aBoost / A_BOOST_MAX);
    }

    // Launch coil spark burst
    this.sparkEmitter.setParticleTint([0x22d3ee, 0xa5f3fc, 0xf59e0b]);
    this.sparkEmitter.explode(22, 0, -10);
    this.cameras.main.shake(110, 0.004);
    if (navigator.vibrate) navigator.vibrate(15);

    this.emitState();
  }

  private worldY(heightM: number): number {
    return -heightM * PIXELS_PER_METER;
  }

  private rebuildShaftVisuals(lvl: ShaftLevel): void {
    // Clear old meter labels & vents
    for (const lbl of this.meterLabels) lbl.destroy();
    this.meterLabels = [];
    for (const vv of this.ventVisuals) {
      vv.sprite.destroy();
      vv.ring.destroy();
      vv.jetRect.destroy();
      vv.warningLabel.destroy();
    }
    this.ventVisuals = [];

    const maxM = Math.ceil((lvl.targetHeightM + 18) / 5) * 5;
    this.markingsGfx.clear();

    // Draw subtle vertical guide rail lines
    this.markingsGfx.lineStyle(1, 0x1e3a54, 0.55);
    this.markingsGfx.lineBetween(-WALL_X + 6, 40, -WALL_X + 6, this.worldY(maxM));
    this.markingsGfx.lineBetween(WALL_X - 6, 40, WALL_X - 6, this.worldY(maxM));

    // Draw 1m minor ticks and 5m major glowing ticks + labels
    for (let m = 0; m <= maxM; m++) {
      const y = this.worldY(m);
      const isMajor = m % 5 === 0;
      if (isMajor) {
        this.markingsGfx.lineStyle(2, 0x22d3ee, 0.78);
        this.markingsGfx.lineBetween(-WALL_X, y, -WALL_X + 20, y);
        this.markingsGfx.lineBetween(WALL_X - 20, y, WALL_X, y);
        // Subtle horizontal datum wire
        this.markingsGfx.lineStyle(1, 0x22d3ee, 0.09);
        this.markingsGfx.lineBetween(-WALL_X + 22, y, WALL_X - 22, y);

        const lbl = this.add
          .text(-WALL_X + 24, y, `${m}m`, {
            fontFamily: '"Space Mono", monospace',
            fontSize: '11px',
            fontStyle: 'bold',
            color: '#67e8f9',
          })
          .setOrigin(0, 0.5)
          .setAlpha(0.85)
          .setDepth(3);
        this.meterLabels.push(lbl);
      } else {
        this.markingsGfx.lineStyle(1, 0x38bdf8, 0.32);
        this.markingsGfx.lineBetween(-WALL_X, y, -WALL_X + 10, y);
        this.markingsGfx.lineBetween(WALL_X - 10, y, WALL_X, y);
      }
    }

    // Target elevator rail & highlight
    const targetY = this.worldY(lvl.targetHeightM);
    this.railGfx.clear();
    this.railGfx.lineStyle(4, 0x152b40, 0.95);
    this.railGfx.lineBetween(-WALL_X, targetY, WALL_X, targetY);
    this.railGfx.lineStyle(1.5, 0xf59e0b, 0.7);
    this.railGfx.lineBetween(-WALL_X, targetY - 3, WALL_X, targetY - 3);
    this.railGfx.lineBetween(-WALL_X, targetY + 3, WALL_X, targetY + 3);

    // Center alignment notch on rail
    this.railGfx.lineStyle(2, 0x22d3ee, 0.85);
    this.railGfx.lineBetween(0, targetY - 12, 0, targetY + 12);

    this.targetTag.setPosition(WALL_X - 8, targetY - 18);
    this.targetTag.setText(`DOCK ${lvl.targetHeightM.toFixed(1)} m`);

    // Size elevator sprite proportionally using body width (384px in 512px texture)
    const elevScale = lvl.elevator.widthPx / 384;
    this.elevatorSprite.setScale(elevScale).setY(targetY);
    this.elevatorGhost.setSize(lvl.elevator.widthPx, 16).setY(targetY);
    this.elevatorGhostCore.setY(targetY);
    this.elevatorGhost.setVisible(lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0);
    this.elevatorGhostCore.setVisible(lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0);

    // Build steam vents
    for (const v of lvl.vents) {
      const vy = this.worldY(v.heightM);
      const isLeft = v.side === 'left';
      const vx = isLeft ? -WALL_X + 20 : WALL_X - 20;
      const sprite = this.add
        .image(vx, vy, 'steam_vent')
        .setScale(0.24)
        .setFlipX(!isLeft)
        .setDepth(7);
      const ring = this.add
        .circle(vx + (isLeft ? 18 : -18), vy, 8, 0x22d3ee, 0.35)
        .setStrokeStyle(2, 0x22d3ee, 0.9)
        .setDepth(8);
      const jetX = isLeft ? -WALL_X + 46 : WALL_X - 46;
      const jetRect = this.add
        .rectangle(jetX, vy, 310, 26, 0xdbeafe, 0)
        .setOrigin(isLeft ? 0 : 1, 0.5)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(8);
      const warningLabel = this.add
        .text(vx + (isLeft ? 36 : -36), vy - 22, 'STEAM!', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#fbbf24',
          backgroundColor: 'rgba(20, 10, 4, 0.85)',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(isLeft ? 0 : 1, 0.5)
        .setDepth(11)
        .setVisible(false);

      this.ventVisuals.push({
        cfg: v,
        sprite,
        ring,
        jetRect,
        warningLabel,
        lastPhase: 'idle',
        steamEmitAccum: 0,
      });
    }

    this.hintBanner.setText(lvl.hint);
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
    this.pollGamepad(dt);
  }

  public stepSimulation(dt: number): void {
    const fixedDt = 1 / 120;
    let remaining = Math.max(0, dt);
    while (remaining > 0.0001) {
      const step = Math.min(fixedDt, remaining);
      this.stepPhysics(step);
      remaining -= step;
    }
    this.updateVisuals(dt);
  }

  private stepPhysics(dt: number): void {
    this.worldTime += dt;
    const lvl = this.getCurrentLevel();
    const elevX = getElevatorOffsetPx(lvl.elevator, this.worldTime);

    if (this.phase === 'launched' || this.phase === 'falling_miss') {
      this.flightTime += dt;
      const prevV = this.sledV;

      // Exact 1D uniform acceleration on ascent (v >= 0), pure gravity on descent
      const accel = this.sledV >= 0 && this.phase === 'launched' ? this.aBoost - GRAVITY : -GRAVITY;
      this.sledYM += this.sledV * dt + 0.5 * accel * dt * dt;
      this.sledV += accel * dt;

      // Lateral drift from steam gust (damped slightly)
      this.sledX += this.sledVx * dt;
      this.sledVx *= Math.pow(0.28, dt);

      // Apex zero crossing check
      if (!this.apexReached && prevV > 0 && this.sledV <= 0) {
        this.apexReached = true;
        this.audio.stopBooster();
        this.audio.play('apex_ping', 0.45);
        this.spawnApexRing(this.sledX, this.worldY(this.sledYM));
      }

      // Check steam vent collisions during ascent/descent
      for (const v of lvl.vents) {
        if (this.hitVents.has(v.id)) continue;
        const st = getVentState(v, this.worldTime);
        if (st.phase === 'puff' && Math.abs(this.sledYM - v.heightM) <= 1.5) {
          this.hitVents.add(v.id);
          this.sledV += v.gustDv;
          this.sledVx += v.gustDx;
          this.audio.play('steam', 0.72);
          this.cameras.main.shake(140, 0.006);
          this.spawnFloatingCallout(this.sledX, this.worldY(this.sledYM) - 24, 'STEAM GUST!', '#f59e0b');
        }
      }

      // Check elevator rendezvous docking (only while launched, not after clang)
      if (this.phase === 'launched') {
        const dyM = Math.abs(this.sledYM - lvl.targetHeightM);
        const dxPx = Math.abs(this.sledX - elevX);
        const aligned = dxPx <= lvl.elevator.widthPx * 0.44;
        if (aligned && dyM <= 1.25) {
          const speed = Math.abs(this.sledV);
          const atApexBand = speed <= 0.75 || (prevV > 0 && this.sledV <= 0);
          const hitDeckUp = this.sledV > 0.75 && this.sledYM >= lvl.targetHeightM + 0.25;
          const hitDeckDown = this.sledV < -0.75 && this.sledYM <= lvl.targetHeightM - 0.25;

          if (atApexBand) {
            this.handleDockSuccess(speed, dyM, elevX);
            return;
          } else if (hitDeckUp || hitDeckDown) {
            if (speed <= 2.9) {
              this.handleDockSuccess(speed, dyM, elevX);
              return;
            } else {
              // Arrived too fast (early upward or plummeting) -> clang & drop!
              this.phase = 'falling_miss';
              this.audio.stopBooster();
              this.audio.play('clang', 0.78);
              this.sledV = -Math.min(8.5, Math.max(3.5, speed * 0.42));
              this.sledVx += (this.sledX >= elevX ? 1 : -1) * 45;
              this.sparkEmitter.setParticleTint([0xf43f5e, 0xf59e0b, 0xffffff]);
              this.sparkEmitter.explode(26, this.sledX, this.worldY(this.sledYM));
              this.cameras.main.shake(160, 0.007);
              const sign = prevV >= 0 ? '+' : '-';
              this.spawnFloatingCallout(
                this.sledX,
                this.worldY(this.sledYM) - 28,
                `TOO FAST (${sign}${speed.toFixed(1)} m/s)`,
                '#f43f5e'
              );
              this.emitState();
            }
          }
        }
      }

      // Check return to catapult cradle
      if (this.sledYM <= 0 && this.sledV < 0) {
        this.sledYM = 0;
        this.sledV = 0;
        this.sledVx = 0;
        this.audio.stopBooster();
        this.audio.play('clang', 0.65);
        this.sparkEmitter.setParticleTint([0xf59e0b, 0x94a3b8]);
        this.sparkEmitter.explode(14, this.sledX, -6);
        this.cameras.main.shake(90, 0.004);
        this.phase = 'falling_miss';
        this.settleTimer = 0.35;
        this.emitState();
      }
    } else if (this.phase === 'docked') {
      // Ride smoothly on the elevator platform
      this.sledX = elevX;
      this.sledYM = lvl.targetHeightM;
      this.sledV = 0;
    }

    if (this.settleTimer > 0) {
      this.settleTimer -= dt;
      if (this.settleTimer <= 0 && this.phase === 'falling_miss') {
        this.resetToCradle(false);
      }
    }
  }

  private handleDockSuccess(impactSpeed: number, heightErrorM: number, elevX: number): void {
    const lvl = this.getCurrentLevel();
    this.phase = 'docked';
    this.audio.stopBooster();
    this.sledYM = lvl.targetHeightM;
    this.sledX = elevX;
    this.sledV = 0;
    this.sledVx = 0;

    let rank: DockResult['rank'] = 'GOOD DOCK';
    let multiplier = 1.5;
    let stars: 1 | 2 | 3 = 1;

    if (impactSpeed <= 0.75 && heightErrorM <= 0.75) {
      rank = 'APEX PERFECT';
      multiplier = 5;
      stars = 3;
      this.audio.play('dock_perfect', 0.85);
      this.sparkEmitter.setParticleTint([0xfbbf24, 0x22d3ee, 0xffffff]);
      this.sparkEmitter.explode(42, elevX, this.worldY(lvl.targetHeightM));
      this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, '5× APEX PERFECT!', '#fbbf24');
    } else if (impactSpeed <= 1.75 && heightErrorM <= 1.1) {
      rank = 'GREAT DOCK';
      multiplier = 3;
      stars = 2;
      this.audio.play('dock_good', 0.8);
      this.sparkEmitter.setParticleTint([0x22d3ee, 0x34d399, 0xffffff]);
      this.sparkEmitter.explode(28, elevX, this.worldY(lvl.targetHeightM));
      this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, '3× GREAT DOCK!', '#22d3ee');
    } else {
      rank = 'GOOD DOCK';
      multiplier = 1.5;
      stars = 1;
      this.audio.play('dock_good', 0.7);
      this.sparkEmitter.setParticleTint([0x38bdf8, 0x94a3b8]);
      this.sparkEmitter.explode(18, elevX, this.worldY(lvl.targetHeightM));
      this.spawnFloatingCallout(elevX, this.worldY(lvl.targetHeightM) - 42, '1.5× DOCKED', '#34d399');
    }

    if (navigator.vibrate) navigator.vibrate([20, 30, 20]);

    const baseScore = 400 + lvl.index * 100;
    const totalAward = Math.round(baseScore * multiplier);
    this.score += totalAward;

    // Update persistent save data
    const prevBest = this.saveData.levelBest[lvl.index];
    this.saveData.levelBest[lvl.index] = {
      score: Math.max(prevBest?.score ?? 0, totalAward),
      stars: Math.max(prevBest?.stars ?? 0, stars),
      bestMult: Math.max(prevBest?.bestMult ?? 0, multiplier),
    };
    this.saveData.unlockedLevel = Math.max(
      this.saveData.unlockedLevel,
      Math.min(SHAFT_LEVELS.length - 1, lvl.index + 1)
    );
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);

    const result: DockResult = {
      rank,
      multiplier,
      impactSpeed,
      baseScore,
      totalAward,
      stars,
      isFinalShaft: lvl.index >= SHAFT_LEVELS.length - 1,
    };

    this.emitState();
    this.eventsBus.emit('dock:success', result);
  }

  private spawnApexRing(x: number, y: number): void {
    const ring = this.add.circle(x, y, 10, 0x22d3ee, 0).setStrokeStyle(3, 0x22d3ee, 0.95).setDepth(12);
    this.tweens.add({
      targets: ring,
      radius: 44,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private spawnFloatingCallout(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color,
        stroke: '#040a11',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(14);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 1200,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private updateVisuals(dt: number): void {
    const lvl = this.getCurrentLevel();
    const preview = this.getPreview();

    // Update elevator position
    const elevX = getElevatorOffsetPx(lvl.elevator, this.worldTime);
    const targetY = this.worldY(lvl.targetHeightM);
    this.elevatorSprite.setPosition(elevX, targetY);

    // Update elevator ghost marker (predicted position at t_apex if launched now)
    if (lvl.elevator.showGhost && lvl.elevator.amplitudePx > 0) {
      const ghostVisible = this.phase === 'aiming';
      this.elevatorGhost.setVisible(ghostVisible);
      this.elevatorGhostCore.setVisible(ghostVisible);
      if (ghostVisible) {
        const ghostX = getElevatorOffsetPx(lvl.elevator, this.worldTime + preview.tApex);
        this.elevatorGhost.setPosition(ghostX, targetY);
        this.elevatorGhostCore.setPosition(ghostX, targetY);
        const aligned = Math.abs(ghostX) <= lvl.elevator.widthPx * 0.38;
        const col = aligned ? 0x34d399 : 0x22d3ee;
        this.elevatorGhost.setStrokeStyle(2, col, aligned ? 0.95 : 0.65);
        this.elevatorGhost.setFillStyle(col, aligned ? 0.28 : 0.12);
        this.elevatorGhostCore.setFillStyle(col, 0.9);
      }
    }

    // Catapult charge glow pulses with v0
    const chargeNorm = (this.v0 - V0_MIN) / (V0_MAX - V0_MIN);
    const pulse = 0.85 + 0.15 * Math.sin(this.worldTime * 5.5);
    this.catapultGlow.setAlpha((0.18 + chargeNorm * 0.35) * pulse);
    this.catapultGlow.setScale(0.85 + chargeNorm * 0.35, 1);

    // Update sled sprite & thruster flames
    const sledWorldY = this.worldY(this.sledYM) - 18;
    this.sledSprite.setPosition(this.sledX, sledWorldY);

    if (this.phase === 'launched' && this.sledV > 0) {
      const tilt = clamp(this.sledVx * 0.12, -16, 16);
      this.sledSprite.setAngle(tilt);
      if (this.aBoost > 0.15) {
        this.sledThrustGlow.setPosition(this.sledX, sledWorldY + 30);
        this.sledThrustGlow.setAlpha(0.45 + 0.35 * (this.aBoost / A_BOOST_MAX));
        this.boosterEmitter.emitParticleAt(this.sledX - 8, sledWorldY + 26, 1);
        this.boosterEmitter.emitParticleAt(this.sledX + 8, sledWorldY + 26, 1);
      } else {
        this.sledThrustGlow.setAlpha(0);
      }
    } else if (this.phase === 'falling_miss') {
      this.sledSprite.setAngle(clamp(this.sledVx * 0.18, -22, 22));
      this.sledThrustGlow.setAlpha(0);
    } else {
      this.sledSprite.setAngle(0);
      this.sledThrustGlow.setAlpha(0);
    }

    // Live sled velocity telemetry tag
    if (this.phase === 'launched' || this.phase === 'falling_miss') {
      this.sledVelTag.setVisible(true);
      this.sledVelTag.setPosition(this.sledX + 40, sledWorldY);
      const sign = this.sledV >= 0 ? '+' : '';
      this.sledVelTag.setText(`v ${sign}${this.sledV.toFixed(1)} m/s\nh ${this.sledYM.toFixed(1)} m`);
      this.sledVelTag.setColor(Math.abs(this.sledV) <= 0.8 ? '#34d399' : '#e6f1f8');
    } else {
      this.sledVelTag.setVisible(false);
    }

    // Draw predicted trajectory beam & apex reticle
    this.drawTrajectory(preview, lvl);

    // Update steam vents
    for (const vv of this.ventVisuals) {
      const st = getVentState(vv.cfg, this.worldTime);
      const isLeft = vv.cfg.side === 'left';
      if (st.phase === 'idle') {
        vv.ring.setFillStyle(0x22d3ee, 0.25).setStrokeStyle(2, 0x22d3ee, 0.6);
        vv.jetRect.setAlpha(0);
        vv.warningLabel.setVisible(false);
      } else if (st.phase === 'telegraph') {
        const blink = Math.sin(this.worldTime * 28) > 0 ? 1 : 0.35;
        vv.ring.setFillStyle(0xf59e0b, 0.7 * blink).setStrokeStyle(2, 0xfbbf24, 1);
        vv.jetRect.setAlpha(0.08 * blink);
        vv.warningLabel.setVisible(true).setAlpha(blink);
      } else {
        vv.ring.setFillStyle(0xf43f5e, 0.95).setStrokeStyle(2, 0xffffff, 1);
        vv.jetRect.setAlpha(0.32 + 0.12 * Math.sin(this.worldTime * 40));
        vv.warningLabel.setVisible(false);
        if (vv.lastPhase !== 'puff' && this.screen === 'playing') {
          this.audio.play('steam', 0.24, 1.05);
        }
        vv.steamEmitAccum += dt;
        if (vv.steamEmitAccum >= 0.035) {
          vv.steamEmitAccum = 0;
          const emitX = isLeft ? -WALL_X + 52 : WALL_X - 52;
          const emitY = this.worldY(vv.cfg.heightM);
          this.steamEmitter.setParticleSpeed(isLeft ? 260 : -260, 0);
          this.steamEmitter.emitParticleAt(emitX, emitY + (Math.random() - 0.5) * 14, 2);
        }
      }
      vv.lastPhase = st.phase;
    }

    // Smooth camera tracking
    this.computeCameraTargets();
    const lerpRate = 1 - Math.exp(-dt * 5.2);
    this.camCurrentY += (this.camTargetY - this.camCurrentY) * lerpRate;
    this.camCurrentZoom += (this.camTargetZoom - this.camCurrentZoom) * lerpRate;
    this.applyCamera();

    // Emit live telemetry tick during flight
    if (this.phase === 'launched' || this.phase === 'falling_miss') {
      this.eventsBus.emit('flight:tick', {
        yM: this.sledYM,
        v: this.sledV,
        t: this.flightTime,
      });
    }
  }

  private drawTrajectory(preview: KinematicsPreview, lvl: ShaftLevel): void {
    this.trajectoryGfx.clear();
    const apexY = this.worldY(preview.apexHeightM);
    const diff = Math.abs(preview.apexHeightM - lvl.targetHeightM);
    const isMatch = diff <= 0.65;
    const isClose = diff <= 2.2;
    const lineColor = isMatch ? 0x34d399 : isClose ? 0xf59e0b : 0x22d3ee;

    // Dashed vertical trajectory line from cradle to predicted apex
    const dashLen = 10;
    const gapLen = 8;
    const startY = -28;
    this.trajectoryGfx.lineStyle(2, lineColor, this.phase === 'aiming' ? 0.68 : 0.24);
    for (let y = startY; y > apexY; y -= dashLen + gapLen) {
      const yEnd = Math.max(apexY, y - dashLen);
      this.trajectoryGfx.lineBetween(0, y, 0, yEnd);
    }

    // Apex diamond reticle
    const r = 9;
    this.trajectoryGfx.lineStyle(2, lineColor, this.phase === 'aiming' ? 0.95 : 0.4);
    this.trajectoryGfx.strokePoints(
      [
        new Phaser.Math.Vector2(0, apexY - r),
        new Phaser.Math.Vector2(r, apexY),
        new Phaser.Math.Vector2(0, apexY + r),
        new Phaser.Math.Vector2(-r, apexY),
      ],
      true
    );

    // Horizontal alignment ticks at apex
    this.trajectoryGfx.lineBetween(-24, apexY, -13, apexY);
    this.trajectoryGfx.lineBetween(13, apexY, 24, apexY);

    this.apexTag.setPosition(18, apexY);
    this.apexTag.setText(`APEX ${preview.apexHeightM.toFixed(1)}m · ${preview.tApex.toFixed(2)}s`);
    this.apexTag.setColor(isMatch ? '#34d399' : isClose ? '#fbbf24' : '#67e8f9');
  }

  private getPlayfieldRect(): { viewW: number; viewH: number; offsetX: number; offsetY: number } {
    const w = this.scale.width || 1280;
    const h = this.scale.height || 720;
    if (this.screen === 'title') {
      return { viewW: w, viewH: h, offsetX: 0, offsetY: 0 };
    }
    const isPortrait = w <= 720 && h > w;
    if (isPortrait) {
      const consoleH = Math.round(h * 0.42);
      return { viewW: w, viewH: Math.max(240, h - consoleH), offsetX: 0, offsetY: -consoleH * 0.5 };
    }
    const consoleW = h <= 460 ? 290 : 326;
    const availW = Math.max(300, w - consoleW);
    return { viewW: availW, viewH: h, offsetX: -consoleW * 0.5, offsetY: 0 };
  }

  private computeCameraTargets(): void {
    const lvl = this.getCurrentLevel();
    const { viewW, viewH } = this.getPlayfieldRect();
    const topMarginPx = 68;
    const bottomMarginPx = 36;
    const usableH = Math.max(200, viewH - topMarginPx - bottomMarginPx);

    const shaftSpanPx = (lvl.targetHeightM + 10.5) * PIXELS_PER_METER;
    const fitZoomY = usableH / shaftSpanPx;
    const fitZoomX = (viewW - 24) / (SHAFT_WIDTH_PX + 20);
    const overviewZoom = clamp(Math.min(fitZoomY, fitZoomX), 0.44, 1.12);

    if (this.phase === 'launched' || this.phase === 'falling_miss') {
      const followZoom = clamp(Math.max(overviewZoom, Math.min(fitZoomX, 0.92)), 0.58, 1.12);
      this.camTargetZoom = followZoom;
      const sledWorldY = this.worldY(this.sledYM) - 30;
      const minY = this.worldY(lvl.targetHeightM + 5);
      const maxY = 40;
      this.camTargetY = clamp(sledWorldY, minY, maxY);
    } else if (this.phase === 'docked') {
      this.camTargetZoom = clamp(Math.max(overviewZoom, Math.min(fitZoomX, 0.95)), 0.65, 1.12);
      this.camTargetY = this.worldY(lvl.targetHeightM) + 20;
    } else {
      this.camTargetZoom = overviewZoom;
      // Frame midpoint between -3m (catapult) and targetHeightM + 4m
      const midM = (lvl.targetHeightM + 1.0) * 0.5;
      this.camTargetY = this.worldY(midM);
    }
  }

  private applyCamera(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const { offsetX, offsetY } = this.getPlayfieldRect();
    cam.setZoom(this.camCurrentZoom);
    // Shift camera center so world x=0 sits centered inside the open playfield
    const worldCenterX = -offsetX / this.camCurrentZoom;
    const worldCenterY = this.camCurrentY - offsetY / this.camCurrentZoom;
    cam.centerOn(worldCenterX, worldCenterY);
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return;

    const ly = gp.axes[1] || 0;
    const lx = gp.axes[0] || 0;
    if (this.phase === 'aiming') {
      if (Math.abs(ly) > 0.25) {
        this.setParams(this.v0 - ly * 12 * dt, this.aBoost);
      }
      if (Math.abs(lx) > 0.25) {
        this.setParams(this.v0, this.aBoost + lx * 4 * dt);
      }
    }

    const aPressed = Boolean(gp.buttons[0]?.pressed);
    const bPressed = Boolean(gp.buttons[1]?.pressed);
    if (aPressed && !this.lastGamepadButtons[0]) {
      this.launch();
    }
    if (bPressed && !this.lastGamepadButtons[1]) {
      this.resetToCradle(true);
    }
    this.lastGamepadButtons[0] = aPressed;
    this.lastGamepadButtons[1] = bPressed;
  }

  public emitState(): void {
    const lvl = this.getCurrentLevel();
    const preview = this.getPreview();
    this.eventsBus.emit('state:changed', {
      screen: this.screen,
      level: lvl,
      levelIndex: this.levelIndex,
      score: this.score,
      phase: this.phase,
      preview,
      unlockedLevel: this.saveData.unlockedLevel,
      levelBest: this.saveData.levelBest,
    });
  }
}
