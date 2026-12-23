import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  CLIFF_END_X,
  CLIFF_TOP_Y,
  GRAVITY,
  LAUNCH_X,
  LAUNCH_Y,
  LEVELS,
  PX_PER_M,
  WORLD_H,
  WORLD_W,
} from '../levels';
import {
  circleIntersectsRect,
  complementaryAngle,
  decomposeVelocity,
  degToRad,
  flatRangePx,
  flightTimeToElevation,
  radToDeg,
  sampleTrajectory,
} from '../physics';
import { AudioManager } from '../audio';
import { LevelConfig, LevelResultData, ScreenState, TelemetryData } from '../types';

interface FallingRock {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vy: number; // px/s downward
  radius: number;
  rotSpeed: number;
  hitBundle: boolean;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  life: number;
  maxLife: number;
  gravity: number;
}

const VEC_SCALE = 4.6; // px per m/s for launch vector triangle
const LIVE_VEC_SCALE = 3.2; // px per m/s for in-flight vectors
const BUNDLE_RADIUS = 17;

export class GameScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  private audio!: AudioManager;

  // Game state
  public screenState: ScreenState = 'title';
  public levelIndex = 0;
  public score = 0;
  public shots = 0;
  public angleDeg = 30;
  public speed = 28;
  public showLiveVectors = true;
  public showCompArc = true;
  public releaseToLaunch = false;
  public isPaused = false;

  // World & time
  private level!: LevelConfig;
  private simTime = 0;
  private raftX = 1000;
  private raftDir = 1;
  private elevatorTopY = 400;
  private spawnerTimers: number[] = [];
  private rocks: FallingRock[] = [];
  private particles: BurstParticle[] = [];

  // Trebuchet swing state
  private swingState: 'idle' | 'swinging' | 'followthrough' = 'idle';
  private swingProgress = 0; // 0..1

  // Projectile state
  private projActive = false;
  private projLanded = false;
  private projLandOffsetX = 0;
  private projX = LAUNCH_X;
  private projY = LAUNCH_Y;
  private projVx = 0; // m/s
  private projVy = 0; // m/s (Y-up)
  private projFlightTime = 0;
  private projDeflected = false;
  private projTrail: Array<{ x: number; y: number }> = [];
  private projTrailAccum = 0;
  private launchAngleSnapshot = 30;
  private launchSpeedSnapshot = 28;

  // Input / dragging
  private isDragging = false;
  private lastRatchetAngle = 30;
  private lastRatchetSpeed = 28;
  private padCooldown = 0;

  // Display objects
  private bgSky!: Phaser.GameObjects.Image;
  private worldGroup!: Phaser.GameObjects.Container;
  private cliffTile!: Phaser.GameObjects.TileSprite;
  private trebuchetBase!: Phaser.GameObjects.Image;
  private engineerSprite!: Phaser.GameObjects.Image;
  private engineerBaseY = CLIFF_TOP_Y;
  private engineerJumpT = 0;
  private raftSprite!: Phaser.GameObjects.Image;
  private bundleSprite!: Phaser.GameObjects.Image;

  private wallObjects: Phaser.GameObjects.GameObject[] = [];
  private elevatorTile: Phaser.GameObjects.TileSprite | null = null;
  private elevatorCapGfx: Phaser.GameObjects.Graphics | null = null;

  private waterGfx!: Phaser.GameObjects.Graphics;
  private trebuchetArmGfx!: Phaser.GameObjects.Graphics;
  private arcGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private aimHandleGfx!: Phaser.GameObjects.Graphics;

  // Crisp vector labels
  private lblV!: Phaser.GameObjects.Text;
  private lblVx!: Phaser.GameObjects.Text;
  private lblVy!: Phaser.GameObjects.Text;
  private lblTheta!: Phaser.GameObjects.Text;
  private lblComp!: Phaser.GameObjects.Text;
  private lblLiveVx!: Phaser.GameObjects.Text;
  private lblLiveVy!: Phaser.GameObjects.Text;

  private resizeHandler?: () => void;

  constructor() {
    super('GameScene');
  }

  public setAudioManager(audio: AudioManager): void {
    this.audio = audio;
  }

  public init(): void {
    this.isDragging = false;
    this.projActive = false;
    this.projLanded = false;
    this.swingState = 'idle';
    this.swingProgress = 0;
    this.rocks = [];
    this.particles = [];
    this.wallObjects = [];
  }

  public preload(): void {
    this.load.image('canyon_sky', 'assets/backgrounds/canyon_sky.png');
    this.load.image('stone_wall_tile', 'assets/sprites/stone_wall_tile.png');
    this.load.image('canyon_ground_tile', 'assets/sprites/canyon_ground_tile.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
    this.load.image('trebuchet_base', 'assets/sprites/trebuchet_base.png');
    this.load.image('supply_bundle', 'assets/sprites/supply_bundle.png');
    this.load.image('raft', 'assets/sprites/raft.png');
    this.load.image('falling_rock', 'assets/sprites/falling_rock.png');
  }

  public create(): void {
    this.worldGroup = this.add.container(0, 0);

    // 1. Sky backdrop covering full world
    this.bgSky = this.add
      .image(WORLD_W / 2, WORLD_H / 2, 'canyon_sky')
      .setDisplaySize(WORLD_W + 240, WORLD_H + 140)
      .setDepth(0);

    // 2. Textured gorge floor (replaces flat fill between cliff and moat)
    this.add
      .tileSprite(CLIFF_END_X - 4, CLIFF_TOP_Y + 24, 420, WORLD_H - CLIFF_TOP_Y + 60, 'canyon_ground_tile')
      .setOrigin(0, 0)
      .setTileScale(0.3, 0.3)
      .setTint(0x9b7252)
      .setDepth(2.5);

    // 2b. Left launch cliff plateau (tiled canyon sandstone + sunlit rim)
    this.cliffTile = this.add
      .tileSprite(0, CLIFF_TOP_Y, CLIFF_END_X, WORLD_H - CLIFF_TOP_Y + 80, 'canyon_ground_tile')
      .setOrigin(0, 0)
      .setTileScale(0.32, 0.32)
      .setDepth(3);

    const cliffRim = this.add.graphics().setDepth(4);
    cliffRim.fillStyle(0x7c8f43, 1);
    cliffRim.fillRoundedRect(-10, CLIFF_TOP_Y - 5, CLIFF_END_X + 12, 12, 4);
    cliffRim.lineStyle(3, 0x3b2313, 1);
    cliffRim.strokeRect(-10, CLIFF_TOP_Y, CLIFF_END_X + 10, WORLD_H - CLIFF_TOP_Y + 80);

    // 3. Water moat graphics layer
    this.waterGfx = this.add.graphics().setDepth(5);

    // 4. Siege engineer standing behind the trebuchet
    this.engineerBaseY = CLIFF_TOP_Y + 2;
    this.engineerSprite = this.add
      .image(66, this.engineerBaseY, 'engineer')
      .setOrigin(0.5, 1)
      .setScale(0.36)
      .setDepth(7);

    // 5. Trebuchet wooden A-frame base & articulated arm graphics
    this.trebuchetArmGfx = this.add.graphics().setDepth(8);
    this.trebuchetBase = this.add
      .image(168, CLIFF_TOP_Y + 4, 'trebuchet_base')
      .setOrigin(0.5, 0.96)
      .setScale(0.46)
      .setDepth(9);

    // 6. Wooden Raft
    this.raftSprite = this.add
      .image(1000, 560, 'raft')
      .setOrigin(0.5, 0.65)
      .setScale(0.42)
      .setDepth(10);

    // 7. Supply Bundle projectile
    this.bundleSprite = this.add
      .image(LAUNCH_X, LAUNCH_Y, 'supply_bundle')
      .setOrigin(0.5, 0.5)
      .setScale(0.145)
      .setDepth(12);

    // 8. Trajectory arcs, vector triangles, aim handle, particles
    this.arcGfx = this.add.graphics().setDepth(13);
    this.vectorGfx = this.add.graphics().setDepth(14);
    this.aimHandleGfx = this.add.graphics().setDepth(15);
    this.particleGfx = this.add.graphics().setDepth(16);

    // 9. Crisp vector labels
    const makeLabel = (color: string, bg = 'rgba(250, 242, 223, 0.9)') =>
      this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color,
          backgroundColor: bg,
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(18);

    this.lblV = makeLabel('#8a5200');
    this.lblVx = makeLabel('#1a5599');
    this.lblVy = makeLabel('#a8281e');
    this.lblTheta = makeLabel('#3b2313');
    this.lblComp = makeLabel('#136962', 'rgba(235, 250, 248, 0.92)');
    this.lblLiveVx = makeLabel('#1a5599');
    this.lblLiveVy = makeLabel('#a8281e');

    // Load Level 1 behind title screen so title floats over live animated world
    this.loadLevel(0, false);

    // Pointer drag aiming
    this.setupPointerControls();

    // Responsive camera framing
    this.updateCameraLayout();
    this.resizeHandler = () => this.updateCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.eventsBus.emit('scene_ready');
  }

  private updateCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;
    if (vw <= 0 || vh <= 0) return;

    // Fit the full 1400x760 canyon world cleanly with breathing room for top/bottom HUD
    const zoomX = vw / WORLD_W;
    const zoomY = vh / WORLD_H;
    const zoom = Math.min(zoomX, zoomY);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2 + 12);
  }

  private setupPointerControls(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.projActive || this.swingState !== 'idle') return;
      this.audio?.unlock();

      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const { vx, vy } = decomposeVelocity(this.speed, this.angleDeg);
      const handleX = LAUNCH_X + vx * VEC_SCALE;
      const handleY = LAUNCH_Y - vy * VEC_SCALE;

      const distToHandle = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, handleX, handleY);
      const distToLaunch = Phaser.Math.Distance.Between(worldPt.x, worldPt.y, LAUNCH_X, LAUNCH_Y);

      if (distToHandle < 95 || distToLaunch < 260) {
        this.isDragging = true;
        this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || !pointer.isDown) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updateAimFromWorldPoint(worldPt.x, worldPt.y);
    });

    this.input.on('pointerup', () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.releaseToLaunch && this.screenState === 'playing' && !this.projActive) {
        this.launch();
      }
    });
  }

  private updateAimFromWorldPoint(wx: number, wy: number): void {
    const dx = Math.max(14, wx - LAUNCH_X);
    const dy = Math.max(10, LAUNCH_Y - wy);
    const angle = Phaser.Math.Clamp(radToDeg(Math.atan2(dy, dx)), 5, 85);
    const dist = Math.hypot(dx, dy);
    const spd = Phaser.Math.Clamp(dist / VEC_SCALE, 12, 38);

    const snappedAngle = Math.round(angle * 2) / 2;
    const snappedSpeed = Math.round(spd * 2) / 2;
    this.setAim(snappedAngle, snappedSpeed, true);
  }

  public startGame(): void {
    this.audio?.unlock();
    this.audio?.playSfx('ui_click', 0.7);
    this.screenState = 'playing';
    this.score = 0;
    this.loadLevel(0, false);
    this.emitTelemetry();
  }

  public loadLevel(index: number, playClick = true): void {
    this.levelIndex = ((index % LEVELS.length) + LEVELS.length) % LEVELS.length;
    this.level = LEVELS[this.levelIndex];
    this.shots = 0;
    this.angleDeg = this.level.defaultAngle;
    this.speed = this.level.defaultSpeed;
    this.lastRatchetAngle = this.angleDeg;
    this.lastRatchetSpeed = this.speed;

    this.raftX = this.level.raft.startX;
    this.raftDir = 1;
    this.simTime = 0;
    this.elevatorTopY = this.level.elevator ? this.level.elevator.maxTopY : 450;

    // Clear previous level objects
    this.wallObjects.forEach((obj) => obj.destroy());
    this.wallObjects = [];
    if (this.elevatorTile) {
      this.elevatorTile.destroy();
      this.elevatorTile = null;
    }
    if (this.elevatorCapGfx) {
      this.elevatorCapGfx.destroy();
      this.elevatorCapGfx = null;
    }
    this.rocks.forEach((r) => r.sprite.destroy());
    this.rocks = [];
    this.spawnerTimers = (this.level.rockSpawners ?? []).map((s) => s.initialDelaySec);

    // Build static stone walls
    for (const w of this.level.walls) {
      const h = w.bottomY - w.topY;
      const tile = this.add
        .tileSprite(w.x, w.topY, w.width, h, 'stone_wall_tile')
        .setOrigin(0, 0)
        .setTileScale(0.24, 0.24)
        .setDepth(6);
      this.wallObjects.push(tile);

      const frame = this.add.graphics().setDepth(6.5);
      frame.lineStyle(3, 0x3b2313, 1);
      frame.strokeRect(w.x, w.topY, w.width, h);

      // Sunlit stone cap / battlements
      frame.fillStyle(0xe8c484, 1);
      frame.fillRect(w.x - 4, w.topY - 6, w.width + 8, 10);
      frame.lineStyle(2.5, 0x3b2313, 1);
      frame.strokeRect(w.x - 4, w.topY - 6, w.width + 8, 10);

      if (w.hasBattlements) {
        const merlonW = 20;
        const count = Math.max(2, Math.floor(w.width / 28));
        const spacing = (w.width - count * merlonW) / Math.max(1, count - 1);
        for (let i = 0; i < count; i++) {
          const mx = w.x + i * (merlonW + spacing);
          frame.fillStyle(0xddb36e, 1);
          frame.fillRect(mx, w.topY - 22, merlonW, 16);
          frame.strokeRect(mx, w.topY - 22, merlonW, 16);
        }
      }
      this.wallObjects.push(frame);
    }

    // Build rising elevator shaft & platform if present
    if (this.level.elevator) {
      const elev = this.level.elevator;
      const guide = this.add.graphics().setDepth(5.5);
      guide.lineStyle(4, 0x5c3a21, 0.65);
      guide.lineBetween(elev.x + 8, elev.minTopY - 26, elev.x + 8, WORLD_H);
      guide.lineBetween(elev.x + elev.width - 8, elev.minTopY - 26, elev.x + elev.width - 8, WORLD_H);
      // Top crossbar & pulley
      guide.fillStyle(0x6e4223, 1);
      guide.fillRect(elev.x - 6, elev.minTopY - 34, elev.width + 12, 12);
      guide.lineStyle(2, 0x3b2313, 1);
      guide.strokeRect(elev.x - 6, elev.minTopY - 34, elev.width + 12, 12);
      this.wallObjects.push(guide);

      this.elevatorTile = this.add
        .tileSprite(elev.x, this.elevatorTopY, elev.width, WORLD_H - this.elevatorTopY, 'stone_wall_tile')
        .setOrigin(0, 0)
        .setTileScale(0.22, 0.22)
        .setTint(0xd8c4a0)
        .setDepth(6.2);

      this.elevatorCapGfx = this.add.graphics().setDepth(6.7);
    }

    this.resetShot(false);
    if (playClick) {
      this.audio?.playSfx('ui_click', 0.6);
    }
    this.emitTelemetry();
  }

  public setAim(angleDeg: number, speed: number, playRatchet = true): void {
    const nextAngle = Phaser.Math.Clamp(Math.round(angleDeg * 2) / 2, 5, 85);
    const nextSpeed = Phaser.Math.Clamp(Math.round(speed * 2) / 2, 12, 38);
    if (nextAngle === this.angleDeg && nextSpeed === this.speed) return;

    this.angleDeg = nextAngle;
    this.speed = nextSpeed;

    if (
      playRatchet &&
      (Math.abs(this.angleDeg - this.lastRatchetAngle) >= 1.5 ||
        Math.abs(this.speed - this.lastRatchetSpeed) >= 1.0)
    ) {
      this.lastRatchetAngle = this.angleDeg;
      this.lastRatchetSpeed = this.speed;
      const pitch = 0.85 + ((this.angleDeg + this.speed) / 130) * 0.35;
      this.audio?.playSfx('ratchet', 0.45, pitch);
    }

    this.emitTelemetry();
  }

  public flipComplementaryAngle(): void {
    if (this.projActive || this.swingState !== 'idle') return;
    this.audio?.unlock();
    const comp = complementaryAngle(this.angleDeg);
    this.setAim(comp, this.speed, false);
    this.audio?.playSfx('ratchet', 0.65, 1.15);
  }

  public toggleLiveVectors(): void {
    this.showLiveVectors = !this.showLiveVectors;
    this.audio?.playSfx('ui_click', 0.5);
    this.emitTelemetry();
  }

  public toggleCompArc(): void {
    this.showCompArc = !this.showCompArc;
    this.audio?.playSfx('ui_click', 0.5);
    this.emitTelemetry();
  }

  public toggleReleaseToLaunch(): void {
    this.releaseToLaunch = !this.releaseToLaunch;
    this.audio?.playSfx('ui_click', 0.5);
    this.emitTelemetry();
  }

  public launch(): void {
    if (this.screenState !== 'playing' || this.projActive || this.swingState !== 'idle') return;
    this.audio?.unlock();
    this.audio?.playSfx('launch', 0.82);

    this.shots += 1;
    this.projLanded = false;
    this.projDeflected = false;
    this.projTrail = [];
    this.projTrailAccum = 0;
    this.launchAngleSnapshot = this.angleDeg;
    this.launchSpeedSnapshot = this.speed;

    this.swingState = 'swinging';
    this.swingProgress = 0;
    this.emitTelemetry();
  }

  public resetShot(playSound = true): void {
    this.projActive = false;
    this.projLanded = false;
    this.projDeflected = false;
    this.projFlightTime = 0;
    this.projX = LAUNCH_X;
    this.projY = LAUNCH_Y;
    this.projVx = 0;
    this.projVy = 0;
    this.projTrail = [];
    this.swingState = 'idle';
    this.swingProgress = 0;
    this.bundleSprite.setVisible(true).setRotation(0);

    if (this.screenState === 'level_complete') {
      this.screenState = 'playing';
    }
    if (playSound) {
      this.audio?.playSfx('ui_click', 0.55);
    }
    this.emitTelemetry();
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const clampedDt = Math.min(delta / 1000, 0.05);
    this.pollHardwareGamepad(clampedDt);
    this.stepSimulation(clampedDt);
  }

  public stepSimulation(totalSeconds: number): void {
    const fixedDt = 1 / 60;
    let remaining = totalSeconds;
    while (remaining > 0.0001) {
      const dt = Math.min(remaining, fixedDt);
      this.stepFixed(dt);
      remaining -= dt;
    }
    this.renderFrame();
  }

  private stepFixed(dt: number): void {
    this.simTime += dt;

    // 1. Move raft smoothly within moat bounds
    const raftCfg = this.level.raft;
    if (raftCfg.speed > 0 && raftCfg.maxX > raftCfg.minX) {
      this.raftX += this.raftDir * raftCfg.speed * dt;
      if (this.raftX >= raftCfg.maxX) {
        this.raftX = raftCfg.maxX;
        this.raftDir = -1;
      } else if (this.raftX <= raftCfg.minX) {
        this.raftX = raftCfg.minX;
        this.raftDir = 1;
      }
    }

    // 2. Oscillate rising elevator barrier
    if (this.level.elevator) {
      const elev = this.level.elevator;
      const mid = (elev.minTopY + elev.maxTopY) / 2;
      const amp = (elev.maxTopY - elev.minTopY) / 2;
      const phase = ((this.simTime / elev.periodSec) * Math.PI * 2) + (elev.phaseOffset ?? 0);
      this.elevatorTopY = mid + Math.sin(phase) * amp;
    }

    // 3. Falling rock spawners & rock physics
    if (this.level.rockSpawners && this.screenState !== 'title') {
      this.level.rockSpawners.forEach((spawner, idx) => {
        this.spawnerTimers[idx] -= dt;
        if (this.spawnerTimers[idx] <= 0) {
          this.spawnerTimers[idx] = spawner.intervalSec;
          this.spawnRock(spawner.x, spawner.fallSpeed, spawner.radius);
        }
      });
    }

    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const rock = this.rocks[i];
      rock.vy += GRAVITY * PX_PER_M * 0.55 * dt;
      rock.y += rock.vy * dt;
      rock.sprite.setPosition(rock.x, rock.y);
      rock.sprite.rotation += rock.rotSpeed * dt;

      // Check collision with active supply bundle
      if (this.projActive && !rock.hitBundle) {
        const dist = Phaser.Math.Distance.Between(this.projX, this.projY, rock.x, rock.y);
        if (dist < rock.radius + BUNDLE_RADIUS) {
          rock.hitBundle = true;
          this.projDeflected = true;
          // Deflect projectile velocity realistically
          this.projVx = this.projVx * 0.35 - 5.5;
          this.projVy = Math.min(this.projVy, 2) - 8.5;
          this.audio?.playSfx('rock_hit', 0.85);
          this.spawnBurst(this.projX, this.projY, 0xc87d44, 16, 170);
          this.cameras.main.shake(160, 0.006);
        }
      }

      // Splash into moat
      if (rock.y >= this.level.waterY + 12) {
        this.spawnBurst(rock.x, this.level.waterY, 0x8cd9ee, 10, 120);
        rock.sprite.destroy();
        this.rocks.splice(i, 1);
      }
    }

    // 4. Trebuchet swing animation -> release projectile
    if (this.swingState === 'swinging') {
      this.swingProgress += dt / 0.22;
      if (this.swingProgress >= 1) {
        this.swingProgress = 1;
        this.swingState = 'followthrough';
        this.releaseProjectile();
      }
    } else if (this.swingState === 'followthrough') {
      this.swingProgress = Math.max(0, this.swingProgress - dt * 1.4);
      if (this.swingProgress <= 0 && !this.projActive) {
        this.swingState = 'idle';
      }
    }

    // 5. True 2D Projectile Motion update (constant vx, gravity-accelerated vy)
    if (this.projActive) {
      const prevY = this.projY;
      this.projFlightTime += dt;
      this.projVy -= GRAVITY * dt;
      this.projX += this.projVx * PX_PER_M * dt;
      this.projY -= this.projVy * PX_PER_M * dt;
      this.bundleSprite.rotation += 4.2 * dt;

      this.projTrailAccum += dt;
      if (this.projTrailAccum >= 0.07) {
        this.projTrailAccum = 0;
        this.projTrail.push({ x: this.projX, y: this.projY });
        if (this.projTrail.length > 140) this.projTrail.shift();
      }

      this.checkProjectileCollisions(prevY);
      this.emitTelemetry();
    } else if (this.projLanded) {
      // Bundle rides smoothly on top of the moving raft
      this.projX = this.raftX + this.projLandOffsetX;
      this.projY = this.level.raft.deckY - BUNDLE_RADIUS + Math.sin(this.simTime * 3.2) * 2.5;
    }

    // 6. Engineer celebratory hop
    if (this.engineerJumpT > 0) {
      this.engineerJumpT = Math.max(0, this.engineerJumpT - dt);
      const jumpArc = Math.sin((this.engineerJumpT / 0.55) * Math.PI);
      this.engineerSprite.setY(this.engineerBaseY - Math.max(0, jumpArc) * 24);
    } else {
      this.engineerSprite.setY(this.engineerBaseY);
    }

    // 7. Update burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private releaseProjectile(): void {
    const { vx, vy } = decomposeVelocity(this.launchSpeedSnapshot, this.launchAngleSnapshot);
    this.projActive = true;
    this.projX = LAUNCH_X;
    this.projY = LAUNCH_Y;
    this.projVx = vx;
    this.projVy = vy;
    this.projFlightTime = 0;
    this.projTrail = [{ x: LAUNCH_X, y: LAUNCH_Y }];
    this.spawnBurst(LAUNCH_X, LAUNCH_Y, 0xf2d9a0, 8, 90);
    this.emitTelemetry();
  }

  private checkProjectileCollisions(prevY: number): void {
    // 1. Check landing on the wooden raft deck (when descending)
    const raft = this.level.raft;
    const deckLeft = this.raftX - raft.width / 2;
    const deckRight = this.raftX + raft.width / 2;
    const deckSurfaceY = raft.deckY - BUNDLE_RADIUS + 4;

    if (
      this.projVy <= 0 &&
      this.projX >= deckLeft - 4 &&
      this.projX <= deckRight + 4 &&
      prevY <= deckSurfaceY + 18 &&
      this.projY >= deckSurfaceY - 4 &&
      this.projY <= deckSurfaceY + 34
    ) {
      this.handleRaftLanding();
      return;
    }

    // 2. Check static stone walls
    for (const w of this.level.walls) {
      if (circleIntersectsRect(this.projX, this.projY, BUNDLE_RADIUS, w.x, w.topY, w.width, w.bottomY - w.topY)) {
        this.handleMiss('stone_thud', 0xd8b47c);
        return;
      }
    }

    // 3. Check rising elevator barrier
    if (this.level.elevator) {
      const elev = this.level.elevator;
      if (
        circleIntersectsRect(
          this.projX,
          this.projY,
          BUNDLE_RADIUS,
          elev.x,
          this.elevatorTopY,
          elev.width,
          WORLD_H - this.elevatorTopY
        )
      ) {
        this.handleMiss('stone_thud', 0xc99c62);
        return;
      }
    }

    // 4. Check water moat splash
    if (this.projX >= this.level.waterStartX - 10 && this.projY >= this.level.waterY) {
      this.handleMiss('splash', 0x7fd4eb);
      return;
    }

    // 5. Check canyon floor or out of world bounds
    if (
      (this.projX < this.level.waterStartX && this.projY >= CLIFF_TOP_Y - BUNDLE_RADIUS && this.projFlightTime > 0.25) ||
      this.projY > WORLD_H + 30 ||
      this.projX > WORLD_W + 60 ||
      this.projX < -40
    ) {
      this.handleMiss('stone_thud', 0xc88450);
    }
  }

  private handleRaftLanding(): void {
    this.projActive = false;
    this.projLanded = true;
    this.projLandOffsetX = Phaser.Math.Clamp(
      this.projX - this.raftX,
      -this.level.raft.width * 0.36,
      this.level.raft.width * 0.36
    );
    this.bundleSprite.setRotation(0);
    this.engineerJumpT = 0.55;

    this.audio?.playSfx('victory', 0.85);
    this.spawnBurst(this.projX, this.level.raft.deckY - 12, 0xf2c249, 22, 200);
    this.spawnBurst(this.projX, this.level.raft.deckY - 12, 0xd94637, 14, 180);

    // Accuracy & efficiency bonus
    const centerAccuracy = Math.max(0, 1 - Math.abs(this.projLandOffsetX) / (this.level.raft.width / 2));
    const shotBonus = Math.max(100, 450 - (this.shots - 1) * 75);
    const levelScore = Math.round(shotBonus + centerAccuracy * 150);
    this.score += levelScore;
    this.screenState = 'level_complete';

    const result: LevelResultData = {
      levelIndex: this.levelIndex,
      isFinalLevel: this.levelIndex >= LEVELS.length - 1,
      levelScore,
      totalScore: this.score,
      flightTime: this.projFlightTime,
      insight: this.level.insight,
      angleDeg: this.launchAngleSnapshot,
      speed: this.launchSpeedSnapshot,
    };

    this.emitTelemetry();
    this.eventsBus.emit('level_complete', result);
  }

  private handleMiss(sfx: 'splash' | 'stone_thud', color: number): void {
    this.projActive = false;
    this.audio?.playSfx(sfx, 0.8);
    this.spawnBurst(this.projX, Math.min(this.projY, this.level.waterY), color, 18, 175);
    this.bundleSprite.setVisible(false);
    this.cameras.main.shake(120, 0.004);
    this.emitTelemetry();
  }

  private spawnRock(x: number, fallSpeed: number, radius: number): void {
    const sprite = this.add
      .image(x, -30, 'falling_rock')
      .setScale((radius * 2) / 245)
      .setDepth(11);
    this.rocks.push({
      sprite,
      x,
      y: -30,
      vy: fallSpeed,
      radius,
      rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (1.8 + Math.random() * 1.4),
      hitBundle: false,
    });
    // Dust warning puff at top of gorge
    this.spawnBurst(x, 12, 0xd8a873, 8, 70);
  }

  private spawnBurst(x: number, y: number, color: number, count: number, speedMax: number): void {
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * Math.random();
      const spd = 45 + Math.random() * speedMax;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        size: 3 + Math.random() * 4.5,
        color,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        gravity: 340,
      });
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screenState !== 'playing') return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    this.padCooldown = Math.max(0, this.padCooldown - dt);
    const axisX = pad.axes[0] ?? 0;
    const axisY = pad.axes[1] ?? 0;
    if (Math.abs(axisY) > 0.25 && !this.projActive) {
      this.setAim(this.angleDeg - axisY * 32 * dt, this.speed, true);
    }
    if (Math.abs(axisX) > 0.25 && !this.projActive) {
      this.setAim(this.angleDeg, this.speed + axisX * 14 * dt, true);
    }
    if (pad.buttons[0]?.pressed && this.padCooldown <= 0) {
      this.padCooldown = 0.35;
      this.launch();
    } else if (pad.buttons[1]?.pressed && this.padCooldown <= 0) {
      this.padCooldown = 0.35;
      this.resetShot();
    } else if (pad.buttons[2]?.pressed && this.padCooldown <= 0) {
      this.padCooldown = 0.35;
      this.flipComplementaryAngle();
    }
  }

  private renderFrame(): void {
    this.drawWater();
    this.drawElevator();
    this.drawTrebuchetArm();
    this.updateRaftAndBundle();
    this.drawArcsAndVectors();
    this.drawParticles();
  }

  private drawWater(): void {
    const g = this.waterGfx;
    g.clear();
    const wy = this.level.waterY;
    const wx = this.level.waterStartX;
    const ww = WORLD_W - wx + 120;

    // Subtle rim outline along textured gorge floor
    g.lineStyle(2.5, 0x3b2313, 0.7);
    g.lineBetween(CLIFF_END_X, CLIFF_TOP_Y + 24, wx, CLIFF_TOP_Y + 24);

    // Moat deep water fill
    g.fillStyle(0x287896, 0.92);
    g.fillRect(wx, wy, ww, WORLD_H - wy + 90);
    g.fillStyle(0x3a9db8, 0.78);
    g.fillRect(wx, wy, ww, 32);

    // Animated sunlit ripples
    g.lineStyle(2.5, 0xb8eef7, 0.72);
    for (let row = 0; row < 4; row++) {
      const ry = wy + 12 + row * 28;
      const offset = (this.simTime * (22 + row * 8) + row * 55) % 90;
      for (let x = wx + 10 + offset; x < WORLD_W + 40; x += 90) {
        g.beginPath();
        g.moveTo(x, ry);
        g.lineTo(x + 34, ry + Math.sin(this.simTime * 2.5 + x * 0.03) * 2);
        g.strokePath();
      }
    }

    // Crisp water surface foam line
    g.lineStyle(3, 0xdbf7fc, 0.9);
    g.beginPath();
    for (let x = wx; x <= WORLD_W + 60; x += 24) {
      const sy = wy + Math.sin(this.simTime * 3.0 + x * 0.04) * 2.5;
      if (x === wx) g.moveTo(x, sy);
      else g.lineTo(x, sy);
    }
    g.strokePath();
  }

  private drawElevator(): void {
    if (!this.level.elevator || !this.elevatorTile || !this.elevatorCapGfx) return;
    const elev = this.level.elevator;
    const topY = this.elevatorTopY;

    this.elevatorTile.setPosition(elev.x, topY);
    this.elevatorTile.setSize(elev.width, WORLD_H - topY + 40);

    const g = this.elevatorCapGfx;
    g.clear();
    // Iron-banded timber elevator cap
    g.lineStyle(3, 0x3b2313, 1);
    g.strokeRect(elev.x, topY, elev.width, WORLD_H - topY);
    g.fillStyle(0x8e562b, 1);
    g.fillRect(elev.x - 5, topY - 8, elev.width + 10, 14);
    g.strokeRect(elev.x - 5, topY - 8, elev.width + 10, 14);

    // Lifting hoist ropes up to crossbar
    g.lineStyle(2.5, 0x5c3a21, 0.9);
    g.lineBetween(elev.x + 14, elev.minTopY - 22, elev.x + 14, topY - 8);
    g.lineBetween(elev.x + elev.width - 14, elev.minTopY - 22, elev.x + elev.width - 14, topY - 8);
  }

  private drawTrebuchetArm(): void {
    const g = this.trebuchetArmGfx;
    g.clear();

    const pivotX = 168;
    const pivotY = CLIFF_TOP_Y - 102;

    // Cocked arm tilts back; during swing it whips clockwise up through release
    const restArmDeg = -148 + (this.angleDeg - 45) * 0.25;
    const fireArmDeg = -32;
    const armDeg = Phaser.Math.Linear(restArmDeg, fireArmDeg, this.swingProgress);
    const armRad = degToRad(armDeg);

    const longLen = 88;
    const shortLen = 36;
    const tailX = pivotX + Math.cos(armRad) * longLen;
    const tailY = pivotY + Math.sin(armRad) * longLen;
    const headX = pivotX - Math.cos(armRad) * shortLen;
    const headY = pivotY - Math.sin(armRad) * shortLen;

    // Hanging wooden counterweight box on short end
    const cwDrop = 26;
    const cwX = headX;
    const cwY = headY + cwDrop;
    g.lineStyle(3, 0x3b2313, 1);
    g.lineBetween(headX, headY, cwX, cwY - 10);
    g.fillStyle(0x6e4223, 1);
    g.fillRoundedRect(cwX - 16, cwY - 10, 32, 28, 4);
    g.strokeRoundedRect(cwX - 16, cwY - 10, 32, 28, 4);
    // Iron counterweight bands
    g.fillStyle(0x4b4744, 1);
    g.fillRect(cwX - 16, cwY - 2, 32, 5);
    g.fillRect(cwX - 16, cwY + 8, 32, 5);

    // Main timber throwing arm
    g.lineStyle(11, 0x3b2313, 1);
    g.lineBetween(headX, headY, tailX, tailY);
    g.lineStyle(7, 0xb87a3d, 1);
    g.lineBetween(headX, headY, tailX, tailY);

    // Iron pivot axle hub
    g.fillStyle(0x524c48, 1);
    g.fillCircle(pivotX, pivotY, 8);
    g.lineStyle(2, 0x2a1a10, 1);
    g.strokeCircle(pivotX, pivotY, 8);

    // Sling rope to supply bundle when ready or swinging
    if (!this.projActive && !this.projLanded && this.bundleSprite.visible) {
      const slingX = Phaser.Math.Linear(tailX + 8, LAUNCH_X, this.swingProgress);
      const slingY = Phaser.Math.Linear(tailY + 20, LAUNCH_Y, this.swingProgress);
      g.lineStyle(2.5, 0x5c3a21, 0.95);
      g.lineBetween(tailX, tailY, slingX, slingY);
      this.bundleSprite.setPosition(slingX, slingY);
    }
  }

  private updateRaftAndBundle(): void {
    const bob = Math.sin(this.simTime * 3.2) * 2.5;
    this.raftSprite.setPosition(this.raftX, this.level.raft.deckY + 8 + bob);

    if (this.projActive || this.projLanded) {
      this.bundleSprite.setPosition(this.projX, this.projY);
    }
  }

  private drawArcsAndVectors(): void {
    const arc = this.arcGfx;
    const vec = this.vectorGfx;
    const handle = this.aimHandleGfx;
    arc.clear();
    vec.clear();
    handle.clear();

    const showAimGuides = !this.projActive && !this.projLanded && this.swingState === 'idle';
    const isPlaying = this.screenState === 'playing';

    // Subtle flat-range elevation reference line (y = LAUNCH_Y)
    arc.lineStyle(1.5, 0x3b2313, 0.22);
    for (let x = LAUNCH_X; x < WORLD_W - 60; x += 18) {
      arc.lineBetween(x, LAUNCH_Y, x + 9, LAUNCH_Y);
    }

    // Target bullseye ring on raft deck
    const bob = Math.sin(this.simTime * 3.2) * 2.5;
    const targetY = this.level.raft.deckY + bob;
    arc.lineStyle(2.5, 0xc4362b, 0.85);
    arc.strokeEllipse(this.raftX, targetY, 44, 11);
    arc.fillStyle(0xf6ebd4, 0.9);
    arc.fillEllipse(this.raftX, targetY, 20, 6);
    arc.fillStyle(0xc4362b, 0.95);
    arc.fillEllipse(this.raftX, targetY, 8, 3);

    // 1. Complementary angle (90° − θ) ghost arc
    const compDeg = complementaryAngle(this.angleDeg);
    if (showAimGuides && this.showCompArc && Math.abs(compDeg - this.angleDeg) >= 2) {
      const compPts = sampleTrajectory(LAUNCH_X, LAUNCH_Y, this.speed, compDeg, 0.14);
      arc.fillStyle(0x1c857d, 0.55);
      for (const p of compPts) {
        if (p.y > this.level.waterY + 12) break;
        arc.fillCircle(p.x, p.y, 3.3);
      }

      // Mark shared flat-range convergence point at y = LAUNCH_Y
      const rangeX = LAUNCH_X + flatRangePx(this.speed, this.angleDeg);
      if (rangeX < WORLD_W - 40) {
        arc.fillStyle(0x1c857d, 0.92);
        arc.lineStyle(2, 0xfaf2df, 0.95);
        arc.fillCircle(rangeX, LAUNCH_Y, 6);
        arc.strokeCircle(rangeX, LAUNCH_Y, 6);
      }

      // Label complementary peak
      const peakPt = compPts.reduce((best, p) => (p.y < best.y ? p : best), compPts[0]);
      if (peakPt && peakPt.y > 46 && isPlaying) {
        this.lblComp
          .setText(`90°−θ = ${compDeg.toFixed(1)}°`)
          .setPosition(Phaser.Math.Clamp(peakPt.x, 120, WORLD_W - 120), Math.max(46, peakPt.y - 22))
          .setVisible(true);
      } else {
        this.lblComp.setVisible(false);
      }
    } else {
      this.lblComp.setVisible(false);
    }

    // 2. Primary dotted parabolic arc preview
    if (showAimGuides) {
      const pts = sampleTrajectory(LAUNCH_X, LAUNCH_Y, this.speed, this.angleDeg, 0.12);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        // Stop preview if hitting a static wall, showing a small red X impact marker
        let blocked = false;
        for (const w of this.level.walls) {
          if (circleIntersectsRect(p.x, p.y, 8, w.x, w.topY, w.width, w.bottomY - w.topY)) {
            blocked = true;
            break;
          }
        }
        if (blocked) {
          arc.lineStyle(3, 0xc4362b, 0.95);
          arc.lineBetween(p.x - 8, p.y - 8, p.x + 8, p.y + 8);
          arc.lineBetween(p.x + 8, p.y - 8, p.x - 8, p.y + 8);
          break;
        }
        if (p.y > this.level.waterY + 10) break;

        const alpha = Math.max(0.28, 0.95 - i * 0.012);
        arc.fillStyle(0x3b2313, alpha * 0.75);
        arc.fillCircle(p.x, p.y, 5.2);
        arc.fillStyle(0xfff6e0, alpha);
        arc.fillCircle(p.x, p.y, 3.4);
      }
    }

    // 3. Recorded flight trail while active or landed
    if (this.projTrail.length > 1) {
      for (let i = 0; i < this.projTrail.length; i++) {
        const pt = this.projTrail[i];
        arc.fillStyle(0xfff5d6, 0.85);
        arc.lineStyle(1.5, 0x3b2313, 0.65);
        arc.fillCircle(pt.x, pt.y, 3.2);
        arc.strokeCircle(pt.x, pt.y, 3.2);
      }
    }

    // 4. Launch Vector Decomposition Triangle (before launch)
    if (showAimGuides && isPlaying) {
      const { vx, vy } = decomposeVelocity(this.speed, this.angleDeg);
      const dx = vx * VEC_SCALE;
      const dy = vy * VEC_SCALE;
      const cornerX = LAUNCH_X + dx;
      const cornerY = LAUNCH_Y;
      const tipX = cornerX;
      const tipY = LAUNCH_Y - dy;

      // Subtle translucent triangle fill
      vec.fillStyle(0xfaf2df, 0.28);
      vec.fillTriangle(LAUNCH_X, LAUNCH_Y, cornerX, cornerY, tipX, tipY);

      // Right-angle square marker
      const sq = Math.min(12, Math.abs(dx) * 0.35, Math.abs(dy) * 0.35);
      if (sq > 4) {
        vec.lineStyle(2, 0x3b2313, 0.75);
        vec.strokeRect(cornerX - sq, cornerY - sq, sq, sq);
      }

      // Angle arc θ
      const arcR = Math.min(38, Math.hypot(dx, dy) * 0.42);
      vec.lineStyle(2.5, 0x3b2313, 0.8);
      vec.beginPath();
      vec.arc(LAUNCH_X, LAUNCH_Y, arcR, -degToRad(this.angleDeg), 0, false);
      vec.strokePath();

      // Horizontal component vx (blue)
      this.drawArrow(vec, LAUNCH_X, LAUNCH_Y, cornerX, cornerY, 0x1f66b5, 4);
      // Vertical component vy (crimson)
      this.drawArrow(vec, cornerX, cornerY, tipX, tipY, 0xc4362b, 4);
      // Resultant velocity v (warm gold with dark outline)
      this.drawArrow(vec, LAUNCH_X, LAUNCH_Y, tipX, tipY, 0xd9921e, 4.5);

      // Draggable brass aiming handle at tip of v
      handle.fillStyle(this.isDragging ? 0xfbe3a4 : 0xe9b950, 1);
      handle.lineStyle(3, 0x3b2313, 1);
      handle.fillCircle(tipX, tipY, this.isDragging ? 13 : 10.5);
      handle.strokeCircle(tipX, tipY, this.isDragging ? 13 : 10.5);
      handle.fillStyle(0x3b2313, 1);
      handle.fillCircle(tipX, tipY, 3);

      // Position crisp vector labels cleanly without overlapping
      this.lblVx
        .setText(`vx = ${vx.toFixed(1)}`)
        .setPosition(LAUNCH_X + dx * 0.5, LAUNCH_Y + 20)
        .setVisible(dx > 28);
      this.lblVy
        .setText(`vy = ${vy.toFixed(1)}`)
        .setPosition(cornerX + 44, LAUNCH_Y - dy * 0.5)
        .setVisible(dy > 24);
      this.lblV
        .setText(`v = ${this.speed.toFixed(1)}`)
        .setPosition(LAUNCH_X + dx * 0.42 - 36, LAUNCH_Y - dy * 0.58 - 14)
        .setVisible(true);
      this.lblTheta
        .setText(`${this.angleDeg.toFixed(0)}°`)
        .setPosition(LAUNCH_X + arcR + 20, LAUNCH_Y - 14)
        .setVisible(this.angleDeg >= 14);
    } else {
      this.lblV.setVisible(false);
      this.lblVx.setVisible(false);
      this.lblVy.setVisible(false);
      this.lblTheta.setVisible(false);
    }

    // 5. Live In-Flight Vectors attached to the flying supply bundle!
    if (this.projActive && this.showLiveVectors) {
      const vxEnd = this.projX + this.projVx * LIVE_VEC_SCALE;
      const vyEnd = this.projY - this.projVy * LIVE_VEC_SCALE;

      // Constant horizontal vx (blue)
      this.drawArrow(vec, this.projX, this.projY, vxEnd, this.projY, 0x1f66b5, 3.5);
      // Gravity-accelerated vertical vy (crimson)
      if (Math.abs(this.projVy) > 0.6) {
        this.drawArrow(vec, this.projX, this.projY, this.projX, vyEnd, 0xc4362b, 3.5);
      }

      this.lblLiveVx
        .setText(`vx ${this.projVx.toFixed(1)}`)
        .setPosition(vxEnd + (this.projVx >= 0 ? 34 : -34), this.projY)
        .setVisible(true);
      this.lblLiveVy
        .setText(`vy ${this.projVy.toFixed(1)}`)
        .setPosition(this.projX, vyEnd + (this.projVy >= 0 ? -16 : 16))
        .setVisible(Math.abs(this.projVy) > 1.2);
    } else {
      this.lblLiveVx.setVisible(false);
      this.lblLiveVy.setVisible(false);
    }
  }

  private drawArrow(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    thickness: number
  ): void {
    const len = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    if (len < 6) return;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.min(13, len * 0.42);

    // Dark ink outline for contrast over sunlit sky
    g.lineStyle(thickness + 3, 0x2d1a0d, 0.65);
    g.lineBetween(x1, y1, x2, y2);
    g.lineStyle(thickness, color, 1);
    g.lineBetween(x1, y1, x2, y2);

    const p1x = x2 - headLen * Math.cos(ang - 0.45);
    const p1y = y2 - headLen * Math.sin(ang - 0.45);
    const p2x = x2 - headLen * Math.cos(ang + 0.45);
    const p2y = y2 - headLen * Math.sin(ang + 0.45);

    g.fillStyle(color, 1);
    g.lineStyle(1.5, 0x2d1a0d, 0.85);
    g.fillTriangle(x2, y2, p1x, p1y, p2x, p2y);
    g.strokeTriangle(x2, y2, p1x, p1y, p2x, p2y);
  }

  private drawParticles(): void {
    const g = this.particleGfx;
    g.clear();
    for (const p of this.particles) {
      const alpha = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.size);
    }
  }

  public getTelemetry(): TelemetryData {
    const { vx, vy } = this.projActive
      ? { vx: this.projVx, vy: this.projVy }
      : decomposeVelocity(this.speed, this.angleDeg);
    const estTime = this.projActive || this.projLanded
      ? this.projFlightTime
      : flightTimeToElevation(this.speed, this.angleDeg, LAUNCH_Y, this.level.raft.deckY);

    return {
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      levelName: this.level.name,
      hint: this.level.hint,
      score: this.score,
      shots: this.shots,
      angleDeg: this.angleDeg,
      speed: this.speed,
      vx,
      vy,
      flightTime: estTime,
      inFlight: this.projActive || this.swingState === 'swinging',
      showLiveVectors: this.showLiveVectors,
      showCompArc: this.showCompArc,
      releaseToLaunch: this.releaseToLaunch,
    };
  }

  public getDebugState() {
    const t = this.getTelemetry();
    return {
      screen: this.screenState,
      score: this.score,
      lives: 3,
      level: this.levelIndex + 1,
      shots: this.shots,
      angle: this.angleDeg,
      speed: this.speed,
      vx: Number(t.vx.toFixed(2)),
      vy: Number(t.vy.toFixed(2)),
      inFlight: this.projActive,
      player: { x: Math.round(this.projX), y: Math.round(this.projY) },
      raft: { x: Math.round(this.raftX), y: Math.round(this.level.raft.deckY) },
    };
  }

  private emitTelemetry(): void {
    this.eventsBus.emit('telemetry', this.getTelemetry());
  }
}
