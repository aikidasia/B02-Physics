import Phaser from 'phaser';
import {
  FerryTelemetry,
  GameScreen,
  LevelConfig,
  SaveData,
  UpgradeKey,
} from '../types';
import {
  BASE_FUEL_BURN,
  getDebrisResistance,
  getFuelBurnMultiplier,
  getMaxFerrySpeed,
  getTurnRate,
  IDLE_FUEL_BURN,
  LEFT_BANK_X,
  LEVELS,
  RIGHT_BANK_X,
  UPGRADE_CATALOG,
  WORLD_H,
  WORLD_W,
} from '../levels';
import { AudioController } from '../audio';
import { GameUI } from '../ui';
import { getDefaultSave, loadSaveData, persistSaveData } from '../platform';

interface CurrentStreak {
  x: number;
  y: number;
  len: number;
  alpha: number;
  width: number;
  speedMul: number;
}

interface WindStreak {
  x: number;
  y: number;
  len: number;
  alpha: number;
  corridorIdx: number;
}

interface WakePoint {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  radius: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  radius: number;
}

interface DriftingHazard {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  radius: number;
  isDebris: boolean;
  rotSpeed: number;
  hitCooldown: number;
}

interface StaticRock {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  radius: number;
}

interface ActiveWhirlpool {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  radius: number;
  swirlSpeed: number;
  pullSpeed: number;
  clockwise: boolean;
}

export class RiverScene extends Phaser.Scene {
  private audio!: AudioController;
  private ui!: GameUI;
  private save: SaveData = getDefaultSave();

  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];
  private launched = false;
  private simPaused = false;

  // World display objects
  private riverTile!: Phaser.GameObjects.TileSprite;
  private riverRippleTile!: Phaser.GameObjects.TileSprite;
  private leftBankTile!: Phaser.GameObjects.TileSprite;
  private rightBankTile!: Phaser.GameObjects.TileSprite;
  private shoreGfx!: Phaser.GameObjects.Graphics;
  private windGfx!: Phaser.GameObjects.Graphics;
  private windLabels: Phaser.GameObjects.Text[] = [];
  private streakGfx!: Phaser.GameObjects.Graphics;
  private wakeGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private pierMarkerGfx!: Phaser.GameObjects.Graphics;

  private startDock!: Phaser.GameObjects.Image;
  private targetDock!: Phaser.GameObjects.Image;
  private targetSign!: Phaser.GameObjects.Text;
  private ferry!: Phaser.GameObjects.Image;

  // Ferry physics state
  private ferryX = LEFT_BANK_X + 64;
  private ferryY = WORLD_H * 0.5;
  private heading = -0.35; // radians (0 = due East/right, negative = angled upstream/North)
  private throttle = 0;
  private fuel = 100;
  private maxFuel = 100;
  private impulseVx = 0;
  private impulseVy = 0;
  private resVx = 0;
  private resVy = 0;
  private boatVx = 0;
  private boatVy = 0;
  private localCurrVx = 0;
  private localCurrVy = 0;
  private hullHits = 0;
  private hitFlashTimer = 0;
  private elapsedTime = 0;

  // Hazards & particles
  private currentStreaks: CurrentStreak[] = [];
  private windStreaks: WindStreak[] = [];
  private wakePoints: WakePoint[] = [];
  private smokePuffs: SmokePuff[] = [];
  private driftingHazards: DriftingHazard[] = [];
  private staticRocks: StaticRock[] = [];
  private whirlpools: ActiveWhirlpool[] = [];
  private logSpawnTimer = 0;
  private wakeEmitTimer = 0;
  private smokeEmitTimer = 0;

  // Input state
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
  };
  private pointerAiming = false;
  private pointerWorldX = 0;
  private pointerWorldY = 0;

  // Bound resize handler for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private hudSyncAccum = 0;

  constructor() {
    super({ key: 'RiverScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.launched = false;
    this.simPaused = false;
    this.pointerAiming = false;
    this.driftingHazards = [];
    this.staticRocks = [];
    this.whirlpools = [];
    this.wakePoints = [];
    this.smokePuffs = [];
  }

  public create(): void {
    this.audio = new AudioController(this.sound, this.save.muted);

    this.ui = new GameUI({
      onStartGame: () => {
        this.audio.unlockAndStartLoops();
        this.audio.playClick();
        this.startCrossing(this.levelIndex);
      },
      onRetryCrossing: () => {
        this.audio.unlockAndStartLoops();
        this.audio.playClick();
        this.startCrossing(this.levelIndex);
      },
      onNextCrossing: () => {
        this.audio.unlockAndStartLoops();
        this.audio.playClick();
        if (this.screen === 'victory') {
          this.levelIndex = 0;
        }
        this.startCrossing(this.levelIndex);
      },
      onOpenShopFromFail: () => {
        this.audio.unlockAndStartLoops();
        this.audio.playClick();
        this.ui.showShop({
          isVictory: false,
          heading: 'Riverside Drydock',
          subtitle: 'Upgrade your steamboat engine, condenser, or rudder before trying again.',
          rewardGold: 0,
          fuelPct: 0,
          totalGold: this.save.gold,
          upgrades: this.save.upgrades,
          nextButtonLabel: `Retry ${this.level.name}`,
        });
        this.screen = 'shop';
      },
      onPurchaseUpgrade: (key: UpgradeKey) => {
        this.purchaseUpgrade(key);
      },
      onToggleMute: () => {
        this.audio.unlockAndStartLoops();
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.ui.setMutedIcon(muted);
        persistSaveData(this.save);
      },
      onToggleThrottle: () => {
        this.audio.unlockAndStartLoops();
        this.audio.playClick();
        if (this.screen !== 'playing') return;
        this.launched = true;
        this.throttle = this.throttle > 0.15 ? 0 : 0.88;
      },
    });

    // Build visual layers back-to-front
    this.buildEnvironmentLayers();
    this.setupInput();
    this.setupLevelGeometry(0);

    // Responsive camera framing
    this.applyCameraLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyCameraLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.audio.destroy();
    });

    // Hydrate saved progression asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.save = loaded;
      this.audio.setMuted(loaded.muted);
      this.ui.setMutedIcon(loaded.muted);
      this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
    });

    // Signal title button ready
    this.ui.setReadyToPlay();
    this.ui.setScreen('title');
    this.syncWindowGameHandle();
  }

  private buildEnvironmentLayers(): void {
    // 1. Seamless scrolling watercolor river tile + offset layered shimmer
    this.riverTile = this.add.tileSprite(
      WORLD_W * 0.5,
      WORLD_H * 0.5,
      WORLD_W + 400,
      WORLD_H + 400,
      'river_water'
    ).setDepth(0);

    this.riverRippleTile = this.add.tileSprite(
      WORLD_W * 0.5,
      WORLD_H * 0.5,
      WORLD_W + 400,
      WORLD_H + 400,
      'river_water'
    ).setDepth(1).setAlpha(0.32).setFlipX(true);
    this.riverRippleTile.tilePositionX = 340;
    this.riverRippleTile.tilePositionY = 512;

    // 2. Wind corridor shading + animated current streaks
    this.windGfx = this.add.graphics().setDepth(2);
    this.streakGfx = this.add.graphics().setDepth(3);

    // 3. Left & right lush watercolor grass riverbanks
    this.leftBankTile = this.add.tileSprite(
      LEFT_BANK_X * 0.5 - 120,
      WORLD_H * 0.5,
      LEFT_BANK_X + 240,
      WORLD_H + 400,
      'bank_grass'
    ).setDepth(5);

    this.rightBankTile = this.add.tileSprite(
      RIGHT_BANK_X + (WORLD_W - RIGHT_BANK_X) * 0.5 + 120,
      WORLD_H * 0.5,
      (WORLD_W - RIGHT_BANK_X) + 240,
      WORLD_H + 400,
      'bank_grass'
    ).setDepth(5);

    // 4. Hand-painted shoreline edge & foam graphics
    this.shoreGfx = this.add.graphics().setDepth(6);
    this.drawShorelines();

    // 5. Wake trails & rock foam layer
    this.wakeGfx = this.add.graphics().setDepth(8);

    // 6. Departure & Rescue Piers
    this.startDock = this.add.image(LEFT_BANK_X + 26, WORLD_H * 0.5, 'dock_pier')
      .setScale(0.36)
      .setDepth(10);

    this.targetDock = this.add.image(RIGHT_BANK_X - 26, WORLD_H * 0.5, 'dock_pier')
      .setScale(0.36)
      .setFlipX(true)
      .setDepth(10);

    this.pierMarkerGfx = this.add.graphics().setDepth(11);

    this.targetSign = this.add.text(RIGHT_BANK_X + 12, WORLD_H * 0.5 - 64, 'RESCUE\nPIER', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffe8a3',
      stroke: '#3a200c',
      strokeThickness: 5,
      align: 'center',
    }).setOrigin(0, 0.5).setDepth(14);

    // 7. Player Rescue Ferry
    // Source ferry.png is 512x256 with opaque hull 320x119 centered -> scale 0.30 gives ~96px long ferry
    this.ferry = this.add.image(this.ferryX, this.ferryY, 'ferry')
      .setScale(0.30)
      .setDepth(20);

    // 8. Glowing Vector Addition Overlay (boat, current, resultant arrows)
    this.vectorGfx = this.add.graphics().setDepth(26);

    // Initialize current streaks
    this.currentStreaks = [];
    for (let i = 0; i < 42; i++) {
      this.currentStreaks.push({
        x: LEFT_BANK_X + 28 + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - 56),
        y: Math.random() * WORLD_H,
        len: 28 + Math.random() * 44,
        alpha: 0.22 + Math.random() * 0.28,
        width: 2 + Math.random() * 2.2,
        speedMul: 0.85 + Math.random() * 0.35,
      });
    }
  }

  private drawShorelines(): void {
    const g = this.shoreGfx;
    g.clear();

    // Soft sandy/pebble embankment along both shores
    const drawEdge = (baseX: number, dir: number) => {
      // Water foam shadow
      g.fillStyle(0xffffff, 0.34);
      g.beginPath();
      g.moveTo(baseX + dir * 16, -200);
      for (let y = -200; y <= WORLD_H + 200; y += 24) {
        const wobble = Math.sin(y * 0.032) * 8 + Math.cos(y * 0.075) * 4;
        g.lineTo(baseX + dir * (12 + wobble), y);
      }
      g.lineTo(baseX - dir * 12, WORLD_H + 200);
      g.lineTo(baseX - dir * 12, -200);
      g.closePath();
      g.fillPath();

      // Earthy riverbank rim
      g.fillStyle(0x7d6546, 0.88);
      g.beginPath();
      g.moveTo(baseX + dir * 4, -200);
      for (let y = -200; y <= WORLD_H + 200; y += 20) {
        const wobble = Math.sin(y * 0.032) * 7 + Math.cos(y * 0.075) * 3;
        g.lineTo(baseX + dir * wobble, y);
      }
      g.lineTo(baseX - dir * 18, WORLD_H + 200);
      g.lineTo(baseX - dir * 18, -200);
      g.closePath();
      g.fillPath();

      // Hand-drawn ink shoreline contour
      g.lineStyle(2.5, 0x3b2a1a, 0.65);
      g.beginPath();
      for (let y = -200; y <= WORLD_H + 200; y += 20) {
        const wobble = Math.sin(y * 0.032) * 7 + Math.cos(y * 0.075) * 3;
        if (y === -200) g.moveTo(baseX + dir * wobble, y);
        else g.lineTo(baseX + dir * wobble, y);
      }
      g.strokePath();
    };

    drawEdge(LEFT_BANK_X, 1);
    drawEdge(RIGHT_BANK_X, -1);
  }

  private setupInput(): void {
    const kb = this.input.keyboard!;
    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      r: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
    };

    this.keys.space.on('down', () => {
      this.audio.unlockAndStartLoops();
      if (this.screen === 'title') {
        this.audio.playClick();
        this.startCrossing(this.levelIndex);
        return;
      }
      if (this.screen === 'gameover') {
        this.audio.playClick();
        this.startCrossing(this.levelIndex);
        return;
      }
      if (this.screen === 'playing') {
        this.launched = true;
        this.throttle = this.throttle > 0.15 ? 0 : 0.88;
      }
    });

    kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).on('down', () => {
      this.audio.unlockAndStartLoops();
      if (this.screen === 'title' || this.screen === 'gameover') {
        this.audio.playClick();
        this.startCrossing(this.levelIndex);
      }
    });

    this.keys.r.on('down', () => {
      if (this.screen === 'playing' || this.screen === 'gameover') {
        this.audio.unlockAndStartLoops();
        this.startCrossing(this.levelIndex);
      }
    });

    // Direct touch & mouse aiming on the river canvas
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.audio.unlockAndStartLoops();
      this.pointerAiming = true;
      this.launched = true;
      this.pointerWorldX = pointer.worldX;
      this.pointerWorldY = pointer.worldY;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerAiming || this.screen !== 'playing') return;
      this.pointerWorldX = pointer.worldX;
      this.pointerWorldY = pointer.worldY;
    });

    this.input.on('pointerup', () => {
      this.pointerAiming = false;
    });
  }

  private applyCameraLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    cam.setZoom(Math.max(0.35, zoom));
    cam.centerOn(WORLD_W * 0.5, WORLD_H * 0.5);
  }

  public startCrossing(idx: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    this.setupLevelGeometry(this.levelIndex);
    this.screen = 'playing';
    this.launched = false;
    this.simPaused = false;
    this.ui.setScreen('playing');
    this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
    this.syncWindowGameHandle();
  }

  private setupLevelGeometry(idx: number): void {
    this.level = LEVELS[idx];

    // Clear existing hazards
    for (const h of this.driftingHazards) h.sprite.destroy();
    for (const r of this.staticRocks) r.sprite.destroy();
    for (const w of this.whirlpools) w.sprite.destroy();
    for (const wl of this.windLabels) wl.destroy();
    this.driftingHazards = [];
    this.staticRocks = [];
    this.whirlpools = [];
    this.windLabels = [];
    this.wakePoints = [];
    this.smokePuffs = [];

    // Position docks
    const startY = WORLD_H * this.level.startY;
    const targetY = WORLD_H * this.level.targetY;
    this.startDock.setPosition(LEFT_BANK_X + 26, startY);
    this.targetDock.setPosition(RIGHT_BANK_X - 26, targetY);
    this.targetSign.setPosition(RIGHT_BANK_X + 10, targetY - 56);

    // Position ferry at starting dock, pre-aimed slightly upstream so student sees the vector triangle immediately
    this.ferryX = LEFT_BANK_X + 76;
    this.ferryY = startY;
    this.heading = -0.42;
    this.throttle = 0.0;
    this.fuel = this.level.fuelBudget;
    this.maxFuel = this.level.fuelBudget;
    this.impulseVx = 0;
    this.impulseVy = 0;
    this.hullHits = 0;
    this.hitFlashTimer = 0;
    this.ferry.setPosition(this.ferryX, this.ferryY).setRotation(this.heading).clearTint();

    // Spawn static river rocks
    for (const r of this.level.rocks) {
      const sprite = this.add.image(r.x, r.y, 'river_rock')
        .setScale(r.scale)
        .setDepth(12);
      this.staticRocks.push({
        sprite,
        x: r.x,
        y: r.y,
        radius: 108 * r.scale,
      });
    }

    // Spawn swirling whirlpool vortexes
    for (const wp of this.level.whirlpools) {
      const sprite = this.add.image(wp.x, wp.y, 'whirlpool')
        .setScale((wp.radius * 2) / 248)
        .setAlpha(0.84)
        .setDepth(7);
      this.whirlpools.push({
        sprite,
        ...wp,
      });
    }

    // Initialize wind streaks and corridor banners for crosswind corridors
    this.windStreaks = [];
    for (let c = 0; c < this.level.windCorridors.length; c++) {
      const cor = this.level.windCorridors[c];
      const label = this.add.text((cor.xMin + cor.xMax) * 0.5, 92, cor.label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#e8fbff',
        stroke: '#164d5c',
        strokeThickness: 4,
      }).setOrigin(0.5).setDepth(14).setAlpha(0.92);
      this.windLabels.push(label);

      for (let i = 0; i < 18; i++) {
        this.windStreaks.push({
          x: cor.xMin + Math.random() * (cor.xMax - cor.xMin),
          y: Math.random() * WORLD_H,
          len: 36 + Math.random() * 40,
          alpha: 0.25 + Math.random() * 0.3,
          corridorIdx: c,
        });
      }
    }

    // Pre-seed a few drifting logs mid-river so the scene looks alive immediately
    for (let i = 0; i < 3; i++) {
      this.spawnDriftingHazard(80 + Math.random() * (WORLD_H - 160));
    }

    this.computeVectors();
    this.updateTelemetryUI();
  }

  private spawnDriftingHazard(initialY = -50): void {
    const margin = 105;
    let x = LEFT_BANK_X + margin + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - margin * 2);

    // Avoid spawning right on top of a static rock
    for (const r of this.staticRocks) {
      if (Math.abs(x - r.x) < 62) {
        x = x < WORLD_W * 0.5 ? r.x + 74 : r.x - 74;
      }
    }

    const isDebris = Math.random() < this.level.debrisRatio;
    const key = isDebris ? 'debris_crate' : 'floating_log';
    const scale = isDebris ? 0.28 : 0.34;
    const sprite = this.add.image(x, initialY, key)
      .setScale(scale)
      .setRotation((Math.random() - 0.5) * 0.9)
      .setDepth(13);

    this.driftingHazards.push({
      sprite,
      x,
      y: initialY,
      radius: isDebris ? 28 : 24,
      isDebris,
      rotSpeed: (Math.random() - 0.5) * 0.6,
      hitCooldown: 0,
    });
  }

  public update(_time: number, delta: number): void {
    if (this.simPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Scroll watercolor river surface at true current speed
    this.riverTile.tilePositionX -= this.level.currentVx * dt;
    this.riverTile.tilePositionY -= this.level.currentVy * dt;
    this.riverRippleTile.tilePositionX -= this.level.currentVx * 1.24 * dt;
    this.riverRippleTile.tilePositionY -= this.level.currentVy * 1.24 * dt;

    // Spin whirlpools
    for (const wp of this.whirlpools) {
      wp.sprite.rotation += (wp.clockwise ? 1.8 : -1.8) * dt;
    }

    // Update animated current streaks & crosswind corridors
    this.updateAndDrawStreaks(dt);

    // Update drifting logs & debris
    this.updateHazards(dt);

    // Update ferry physics when playing
    if (this.screen === 'playing') {
      this.handleControls(dt);
      this.updateFerryPhysics(dt);
    } else {
      // Gentle idle bob at dock on title/menus
      this.ferry.setPosition(
        this.ferryX,
        this.ferryY + Math.sin(this.elapsedTime * 2.5) * 2.5
      );
      this.computeVectors();
    }

    // Update wake trails & steam puffs
    this.updateAndDrawWakes(dt);

    // Draw rescue pier pulsing landing zone
    this.drawPierBeacon();

    // Draw glowing vector addition overlay
    this.drawVectorOverlay();

    // Continuous audio update
    const lowFuel = this.fuel / Math.max(1, this.maxFuel) <= 0.25 && this.launched;
    this.audio.updateContinuous(this.throttle, this.screen === 'playing' && this.launched, lowFuel, dt);

    // Throttle DOM HUD updates to ~20 Hz for crispness without layout churn
    this.hudSyncAccum += dt;
    if (this.hudSyncAccum >= 0.05) {
      this.hudSyncAccum = 0;
      this.updateTelemetryUI();
    }

    this.syncWindowGameHandle();
  }

  private handleControls(dt: number): void {
    const turnRate = getTurnRate(this.save.upgrades.rudder);

    let steerInput = 0;
    if (this.keys.left.isDown || this.keys.a.isDown) steerInput -= 1;
    if (this.keys.right.isDown || this.keys.d.isDown) steerInput += 1;

    let throttleDelta = 0;
    if (this.keys.up.isDown || this.keys.w.isDown) {
      throttleDelta += 1.25;
      this.launched = true;
    }
    if (this.keys.down.isDown || this.keys.s.isDown) {
      throttleDelta -= 1.35;
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads?.();
    const pad = pads ? pads[0] : null;
    if (pad) {
      const lx = pad.axes[0] ?? 0;
      const ly = pad.axes[1] ?? 0;
      if (Math.abs(lx) > 0.18) steerInput += lx;
      if (ly < -0.25 || pad.buttons[7]?.pressed || pad.buttons[0]?.pressed) {
        throttleDelta += 1.25;
        this.launched = true;
      }
      if (ly > 0.25 || pad.buttons[6]?.pressed || pad.buttons[1]?.pressed) {
        throttleDelta -= 1.35;
      }
    }

    // Direct touch/mouse drag-to-aim steering
    if (this.pointerAiming) {
      const dx = this.pointerWorldX - this.ferryX;
      const dy = this.pointerWorldY - this.ferryY;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const desiredAngle = Math.atan2(dy, dx);
        const diff = Phaser.Math.Angle.Wrap(desiredAngle - this.heading);
        const maxStep = turnRate * 1.45 * dt;
        this.heading = Phaser.Math.Angle.Wrap(
          this.heading + Phaser.Math.Clamp(diff, -maxStep, maxStep)
        );
        // Set throttle smoothly based on drag distance
        const targetThrottle = Phaser.Math.Clamp((dist - 24) / 180, 0.35, 1.0);
        this.throttle += (targetThrottle - this.throttle) * Math.min(1, dt * 7);
      }
    } else {
      if (steerInput !== 0) {
        this.heading = Phaser.Math.Angle.Wrap(this.heading + steerInput * turnRate * dt);
      }
      if (throttleDelta !== 0) {
        this.throttle = Phaser.Math.Clamp(this.throttle + throttleDelta * dt, 0, 1);
      }
    }
  }

  private computeVectors(): void {
    const maxSpeed = getMaxFerrySpeed(this.save.upgrades.boiler);
    const activeThrottle = this.fuel > 0 ? this.throttle : 0;

    // Boat velocity vector relative to water
    this.boatVx = Math.cos(this.heading) * (activeThrottle * maxSpeed);
    this.boatVy = Math.sin(this.heading) * (activeThrottle * maxSpeed);

    // Base river current
    let currVx = this.level.currentVx;
    let currVy = this.level.currentVy;

    // Crosswind air corridor vector
    for (const cor of this.level.windCorridors) {
      if (this.ferryX >= cor.xMin && this.ferryX <= cor.xMax) {
        const gust = 0.9 + 0.16 * Math.sin(this.elapsedTime * 3.1);
        currVx += cor.vx * gust;
        currVy += cor.vy * gust;
      }
    }

    // Whirlpool local water velocity distortion
    for (const wp of this.whirlpools) {
      const dx = this.ferryX - wp.x;
      const dy = this.ferryY - wp.y;
      const dist = Math.hypot(dx, dy);
      if (dist < wp.radius && dist > 2) {
        const strength = 1 - dist / wp.radius;
        const nx = dx / dist;
        const ny = dy / dist;
        // Tangential swirl vector
        const tx = wp.clockwise ? -ny : ny;
        const ty = wp.clockwise ? nx : -nx;
        currVx += (tx * wp.swirlSpeed - nx * wp.pullSpeed) * strength;
        currVy += (ty * wp.swirlSpeed - ny * wp.pullSpeed) * strength;
      }
    }

    this.localCurrVx = currVx;
    this.localCurrVy = currVy;

    // Resultant ground velocity = Boat + Local Current/Wind/Vortex + Debris impulse
    this.resVx = this.boatVx + this.localCurrVx + this.impulseVx;
    this.resVy = this.boatVy + this.localCurrVy + this.impulseVy;
  }

  private updateFerryPhysics(dt: number): void {
    this.computeVectors();

    // Decay debris impulse smoothly
    const decay = Math.exp(-dt * 4.2);
    this.impulseVx *= decay;
    this.impulseVy *= decay;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= dt;
      if (this.hitFlashTimer <= 0) {
        this.ferry.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    if (this.launched) {
      // Move ferry by resultant velocity
      this.ferryX += this.resVx * dt;
      this.ferryY += this.resVy * dt;

      // Consume fuel
      const burnMul = getFuelBurnMultiplier(this.save.upgrades.condenser);
      const burnRate = (IDLE_FUEL_BURN + this.throttle * BASE_FUEL_BURN) * burnMul;
      this.fuel = Math.max(0, this.fuel - burnRate * dt);
      if (this.fuel <= 0) {
        this.throttle = 0;
      }

      // Emit whitewater stern wake & smokestack puffs
      this.wakeEmitTimer -= dt;
      if (this.wakeEmitTimer <= 0) {
        this.wakeEmitTimer = 0.045;
        const sternX = this.ferryX - Math.cos(this.heading) * 34;
        const sternY = this.ferryY - Math.sin(this.heading) * 34;
        this.wakePoints.push({
          x: sternX,
          y: sternY,
          age: 0,
          maxAge: 0.95,
          radius: 7 + this.throttle * 7,
        });
      }

      if (this.throttle > 0.1 && this.fuel > 0) {
        this.smokeEmitTimer -= dt;
        if (this.smokeEmitTimer <= 0) {
          this.smokeEmitTimer = 0.14 - this.throttle * 0.06;
          this.smokePuffs.push({
            x: this.ferryX + Math.cos(this.heading) * 4,
            y: this.ferryY + Math.sin(this.heading) * 4,
            vx: (Math.random() - 0.5) * 16 - this.resVx * 0.12,
            vy: -14 + Math.random() * 12,
            age: 0,
            maxAge: 0.85,
            radius: 5 + Math.random() * 4,
          });
        }
      }
    }

    // Clamp left bank so ferry doesn't drive onto land behind departure pier
    if (this.ferryX < LEFT_BANK_X + 34) {
      this.ferryX = LEFT_BANK_X + 34;
    }

    this.ferry.setPosition(this.ferryX, this.ferryY);
    this.ferry.setRotation(this.heading);

    // Check collisions with rocks & drifting hazards
    this.checkHazardCollisions();

    // Check arrival at opposite bank / Rescue Pier
    const targetY = WORLD_H * this.level.targetY;
    if (this.ferryX >= RIGHT_BANK_X - 58) {
      const distY = Math.abs(this.ferryY - targetY);
      if (distY <= this.level.dockTolerance) {
        this.handleDockingSuccess(distY);
        return;
      } else if (this.ferryX >= RIGHT_BANK_X - 24) {
        this.handleCrossingFailure(
          'Missed the Rescue Pier!',
          this.ferryY > targetY
            ? 'The current carried you downstream of the pier. Aim further upstream so the green Resultant arrow points right at the dock!'
            : 'You aimed too far upstream and struck the rocky bank above the pier. Ease your heading angle slightly!'
        );
        return;
      }
    }

    // Check swept off top/bottom of river
    if (this.ferryY > WORLD_H + 32) {
      this.handleCrossingFailure(
        'Swept Downstream!',
        'The river current swept your ferry past the crossing zone. Aim upstream to counter the downward drift!'
      );
      return;
    }
    if (this.ferryY < -32) {
      this.handleCrossingFailure(
        'Drifted Off Course!',
        'Your ferry sailed past the upstream boundary. Align the green Resultant arrow with the opposite pier!'
      );
      return;
    }

    // Check stranded out of fuel mid-river
    if (this.fuel <= 0 && this.ferryY > targetY + this.level.dockTolerance + 40) {
      this.handleCrossingFailure(
        'Out of Steam Fuel!',
        'Your boiler ran dry before reaching the Rescue Pier. Take a straighter resultant line or upgrade your Fuel Condenser!'
      );
    }
  }

  private updateHazards(dt: number): void {
    // Spawn drifting logs & debris
    this.logSpawnTimer -= dt;
    if (this.logSpawnTimer <= 0) {
      this.logSpawnTimer = 1 / Math.max(0.2, this.level.logSpawnRate);
      if (this.driftingHazards.length < 14) {
        this.spawnDriftingHazard(-48);
      }
    }

    for (let i = this.driftingHazards.length - 1; i >= 0; i--) {
      const h = this.driftingHazards[i];
      h.x += this.level.currentVx * dt;
      h.y += this.level.currentVy * 0.92 * dt;
      h.sprite.setPosition(h.x, h.y);
      h.sprite.rotation += h.rotSpeed * dt;
      if (h.hitCooldown > 0) h.hitCooldown -= dt;

      if (h.y > WORLD_H + 80) {
        h.sprite.destroy();
        this.driftingHazards.splice(i, 1);
      }
    }
  }

  private checkHazardCollisions(): void {
    if (!this.launched) return;
    const ferryRadius = 24;
    const knockResistance = getDebrisResistance(this.save.upgrades.rudder);

    // Drifting logs & debris
    for (const h of this.driftingHazards) {
      if (h.hitCooldown > 0) continue;
      const dx = this.ferryX - h.x;
      const dy = this.ferryY - h.y;
      const dist = Math.hypot(dx, dy);
      if (dist < ferryRadius + h.radius) {
        h.hitCooldown = 0.75;
        const nx = dist > 1 ? dx / dist : -1;
        const ny = dist > 1 ? dy / dist : 1;
        const push = (h.isDebris ? 185 : 145) * knockResistance;
        this.impulseVx += nx * push - 25;
        this.impulseVy += ny * push + 55;
        this.onHullBump(h.x, h.y);
      }
    }

    // Static river boulders
    for (const r of this.staticRocks) {
      const dx = this.ferryX - r.x;
      const dy = this.ferryY - r.y;
      const dist = Math.hypot(dx, dy);
      const minDist = ferryRadius + r.radius;
      if (dist < minDist) {
        const nx = dist > 1 ? dx / dist : -1;
        const ny = dist > 1 ? dy / dist : 0;
        this.ferryX = r.x + nx * (minDist + 2);
        this.ferryY = r.y + ny * (minDist + 2);
        this.impulseVx = nx * 165 * knockResistance;
        this.impulseVy = ny * 165 * knockResistance;
        this.onHullBump(r.x, r.y);
      }
    }
  }

  private onHullBump(hx: number, hy: number): void {
    this.hullHits += 1;
    this.audio.playSplashBump();
    this.cameras.main.shake(150, 0.006);
    this.hitFlashTimer = 0.16;
    this.ferry.setTint(0xff8c66);
    navigator.vibrate?.(18);

    // Burst splash wake rings
    for (let i = 0; i < 6; i++) {
      this.wakePoints.push({
        x: (this.ferryX + hx) * 0.5 + (Math.random() - 0.5) * 24,
        y: (this.ferryY + hy) * 0.5 + (Math.random() - 0.5) * 24,
        age: 0,
        maxAge: 0.65,
        radius: 12 + Math.random() * 10,
      });
    }
  }

  private handleDockingSuccess(distY: number): void {
    this.screen = 'shop';
    this.throttle = 0;
    this.pointerAiming = false;
    this.audio.playDockBell();

    const fuelPct = Math.round((this.fuel / Math.max(1, this.maxFuel)) * 100);
    const fuelBonus = Math.round(fuelPct * 0.45);
    const precisionBonus = distY < 18 ? 25 : distY < 34 ? 12 : 0;
    const rewardGold = this.level.baseReward + fuelBonus + precisionBonus;
    const crossingScore = rewardGold * 10 + (this.hullHits === 0 ? 150 : 0);

    this.save.gold += rewardGold;
    this.save.score += crossingScore;
    if (this.save.score > this.save.bestScore) {
      this.save.bestScore = this.save.score;
    }

    const isFinalLevel = this.levelIndex >= LEVELS.length - 1;
    if (!isFinalLevel) {
      this.levelIndex += 1;
      if (this.levelIndex > this.save.highestLevel) {
        this.save.highestLevel = this.levelIndex;
      }
    }

    persistSaveData(this.save);
    this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);

    this.ui.showShop({
      isVictory: isFinalLevel,
      heading: isFinalLevel ? 'All Crossings Mastered!' : 'Rescue Pier Reached!',
      subtitle: isFinalLevel
        ? `Bravo, Captain! You conquered all ${LEVELS.length} rivers and crosswind straits. Total Score: ${this.save.score}.`
        : `${precisionBonus >= 25 ? 'Bull\'s-eye docking! ' : ''}Spend your gold on engine tuning before ${LEVELS[this.levelIndex].name}.`,
      rewardGold,
      fuelPct,
      totalGold: this.save.gold,
      upgrades: this.save.upgrades,
      nextButtonLabel: isFinalLevel ? 'Sail Again' : `Next: ${LEVELS[this.levelIndex].name}`,
    });

    if (isFinalLevel) {
      this.screen = 'victory';
    }
    this.syncWindowGameHandle();
  }

  private handleCrossingFailure(heading: string, reason: string): void {
    this.screen = 'gameover';
    this.throttle = 0;
    this.pointerAiming = false;
    this.audio.playFail();
    this.ui.showFailure(heading, reason, this.levelIndex, this.save.score);
    this.syncWindowGameHandle();
  }

  private purchaseUpgrade(key: UpgradeKey): void {
    const spec = UPGRADE_CATALOG.find((u) => u.key === key);
    if (!spec) return;
    const tier = this.save.upgrades[key];
    if (tier >= spec.maxTier) return;
    const cost = spec.costs[tier];
    if (this.save.gold < cost) return;

    this.save.gold -= cost;
    this.save.upgrades[key] = tier + 1;
    this.audio.playUpgrade();
    persistSaveData(this.save);
    this.ui.renderShopCards(this.save.gold, this.save.upgrades);
    this.ui.updateHudHeader(this.levelIndex, this.level, this.save.gold, this.save.score);
  }

  private updateAndDrawStreaks(dt: number): void {
    const sg = this.streakGfx;
    sg.clear();

    // Animated watercolor river current streaks
    for (const s of this.currentStreaks) {
      s.x += this.level.currentVx * s.speedMul * dt;
      s.y += this.level.currentVy * s.speedMul * dt;
      if (s.y > WORLD_H + 60) {
        s.y = -60;
        s.x = LEFT_BANK_X + 28 + Math.random() * (RIGHT_BANK_X - LEFT_BANK_X - 56);
      }

      sg.lineStyle(s.width, 0xdffbff, s.alpha);
      sg.beginPath();
      sg.moveTo(s.x, s.y - s.len * 0.5);
      sg.lineTo(s.x, s.y + s.len * 0.5);
      sg.strokePath();
    }

    // Crosswind Air Corridor bands & animated wind ribbons
    const wg = this.windGfx;
    wg.clear();
    for (let c = 0; c < this.level.windCorridors.length; c++) {
      const cor = this.level.windCorridors[c];
      wg.fillStyle(0xc8f4ff, 0.14);
      wg.fillRect(cor.xMin, 0, cor.xMax - cor.xMin, WORLD_H);
      wg.lineStyle(2, 0x99ecff, 0.35);
      wg.strokeRect(cor.xMin, -10, cor.xMax - cor.xMin, WORLD_H + 20);
    }

    for (const ws of this.windStreaks) {
      const cor = this.level.windCorridors[ws.corridorIdx];
      if (!cor) continue;
      ws.x += cor.vx * 1.9 * dt;
      ws.y += cor.vy * 1.9 * dt;

      if (ws.x < cor.xMin) ws.x = cor.xMax;
      if (ws.x > cor.xMax) ws.x = cor.xMin;
      if (ws.y > WORLD_H + 50) ws.y = -50;
      if (ws.y < -50) ws.y = WORLD_H + 50;

      const angle = Math.atan2(cor.vy, cor.vx);
      const dx = Math.cos(angle) * ws.len * 0.5;
      const dy = Math.sin(angle) * ws.len * 0.5;
      wg.lineStyle(2.5, 0xffffff, ws.alpha);
      wg.beginPath();
      wg.moveTo(ws.x - dx, ws.y - dy);
      wg.lineTo(ws.x + dx, ws.y + dy);
      wg.strokePath();
    }
  }

  private updateAndDrawWakes(dt: number): void {
    const g = this.wakeGfx;
    g.clear();

    // Curving whitewater wakes around static river rocks
    const wave = Math.sin(this.elapsedTime * 5.2);
    for (const r of this.staticRocks) {
      g.lineStyle(3.5, 0xffffff, 0.52);
      g.beginPath();
      g.arc(r.x, r.y - 4, r.radius + 5 + wave * 2, Math.PI * 1.05, Math.PI * 1.95);
      g.strokePath();

      // Downstream V-wake ribbons
      g.lineStyle(2.5, 0xe8fdff, 0.38);
      g.beginPath();
      g.moveTo(r.x - r.radius * 0.85, r.y);
      g.lineTo(r.x - r.radius * 1.15 - wave * 3, r.y + r.radius * 2.1);
      g.moveTo(r.x + r.radius * 0.85, r.y);
      g.lineTo(r.x + r.radius * 1.15 + wave * 3, r.y + r.radius * 2.1);
      g.strokePath();
    }

    // Ferry whitewater wake rings
    for (let i = this.wakePoints.length - 1; i >= 0; i--) {
      const p = this.wakePoints[i];
      p.age += dt;
      p.y += this.level.currentVy * 0.35 * dt;
      if (p.age >= p.maxAge) {
        this.wakePoints.splice(i, 1);
        continue;
      }
      const t = p.age / p.maxAge;
      const alpha = (1 - t) * 0.55;
      const rad = p.radius + t * 18;
      g.lineStyle(2.5 * (1 - t * 0.5), 0xffffff, alpha);
      g.strokeCircle(p.x, p.y, rad);
    }

    // Steamboat chimney puffs
    for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
      const s = this.smokePuffs[i];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.age >= s.maxAge) {
        this.smokePuffs.splice(i, 1);
        continue;
      }
      const t = s.age / s.maxAge;
      g.fillStyle(0xf8f4ec, (1 - t) * 0.42);
      g.fillCircle(s.x, s.y, s.radius + t * 11);
    }
  }

  private drawPierBeacon(): void {
    const g = this.pierMarkerGfx;
    g.clear();
    const targetY = WORLD_H * this.level.targetY;
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 4.2);

    // Glowing emerald/gold docking zone right beside the opposite pier
    g.fillStyle(0x58f29e, 0.14 + pulse * 0.12);
    g.fillRoundedRect(
      RIGHT_BANK_X - 96,
      targetY - this.level.dockTolerance,
      78,
      this.level.dockTolerance * 2,
      14
    );

    g.lineStyle(3, 0xffe48a, 0.55 + pulse * 0.35);
    g.strokeRoundedRect(
      RIGHT_BANK_X - 96,
      targetY - this.level.dockTolerance,
      78,
      this.level.dockTolerance * 2,
      14
    );
  }

  private drawVectorOverlay(): void {
    const g = this.vectorGfx;
    g.clear();

    // Scale velocity (px/s) to crisp visual arrow lengths in pixels
    const scale = 0.58;
    const sx = this.ferryX;
    const sy = this.ferryY;

    // Preview boat vector at 85% cruise throttle while idling at start dock so the vector triangle is visible right away
    const previewFactor = !this.launched && this.throttle < 0.05 ? 0.85 : 0;
    const maxSpeed = getMaxFerrySpeed(this.save.upgrades.boiler);
    const bVx = previewFactor > 0 ? Math.cos(this.heading) * maxSpeed * previewFactor : this.boatVx;
    const bVy = previewFactor > 0 ? Math.sin(this.heading) * maxSpeed * previewFactor : this.boatVy;

    const cVx = this.localCurrVx;
    const cVy = this.localCurrVy;
    const rVx = bVx + cVx;
    const rVy = bVy + cVy;

    const bx = sx + bVx * scale;
    const by = sy + bVy * scale;
    const rx = sx + rVx * scale;
    const ry = sy + rVy * scale;

    // 1. Dotted Resultant Sightline projecting ahead toward opposite bank
    const rMag = Math.hypot(rVx, rVy);
    if (rMag > 12) {
      const nx = rVx / rMag;
      const ny = rVy / rMag;
      for (let d = 28; d < 540; d += 22) {
        const x1 = sx + nx * d;
        const y1 = sy + ny * d;
        const x2 = sx + nx * Math.min(d + 11, 540);
        const y2 = sy + ny * Math.min(d + 11, 540);
        if (x1 > RIGHT_BANK_X - 10) break;
        g.lineStyle(5, 0x0b3a2e, 0.38);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
        g.lineStyle(2.8, 0x72ffb2, 0.85);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
      }
    }

    // 2. Boat Velocity Vector (Amber-Gold)
    this.drawGlowingArrow(g, sx, sy, bx, by, 0xffbe3b, 4.5);

    // 3. Current / Wind Vector drawn Head-to-Tail from Boat tip (Cyan)
    this.drawGlowingArrow(g, bx, by, rx, ry, 0x4de2ff, 4.0);

    // 4. Resultant Velocity Vector (Bright Emerald-White)
    this.drawGlowingArrow(g, sx, sy, rx, ry, 0x58f29e, 5.2);

    // Touch/mouse aim reticle
    if (this.pointerAiming && this.screen === 'playing') {
      g.lineStyle(2, 0xffe8a3, 0.65);
      g.strokeCircle(this.pointerWorldX, this.pointerWorldY, 16);
      g.fillStyle(0xffe8a3, 0.8);
      g.fillCircle(this.pointerWorldX, this.pointerWorldY, 3);
    }
  }

  private drawGlowingArrow(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    width: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;

    const angle = Math.atan2(dy, dx);
    const headLen = Math.min(16, len * 0.42);
    const headSpread = 0.48;

    // Soft outer glow
    g.lineStyle(width + 5, color, 0.24);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();

    // Crisp core shaft
    g.lineStyle(width, color, 0.95);
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.strokePath();

    // Arrowhead
    g.fillStyle(color, 0.98);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(
      x2 - Math.cos(angle - headSpread) * headLen,
      y2 - Math.sin(angle - headSpread) * headLen
    );
    g.lineTo(
      x2 - Math.cos(angle + headSpread) * headLen,
      y2 - Math.sin(angle + headSpread) * headLen
    );
    g.closePath();
    g.fillPath();
  }

  private updateTelemetryUI(): void {
    const t: FerryTelemetry = {
      x: this.ferryX,
      y: this.ferryY,
      headingDeg: Phaser.Math.RadToDeg(-this.heading), // positive = upstream (North)
      throttle: this.throttle,
      fuel: this.fuel,
      maxFuel: this.maxFuel,
      boatSpeed: Math.hypot(this.boatVx, this.boatVy),
      currentSpeed: Math.hypot(this.localCurrVx, this.localCurrVy),
      resultantSpeed: Math.hypot(this.resVx, this.resVy),
      inWind: this.level.windCorridors.some((c) => this.ferryX >= c.xMin && this.ferryX <= c.xMax),
      inWhirlpool: this.whirlpools.some((w) => Math.hypot(this.ferryX - w.x, this.ferryY - w.y) < w.radius),
      hullHits: this.hullHits,
    };
    this.ui.updateTelemetry(t);
  }

  public setSimPaused(paused: boolean): void {
    this.simPaused = paused;
  }

  private syncWindowGameHandle(): void {
    window.game = {
      state: {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelName: this.level.name,
        score: this.save.score,
        gold: this.save.gold,
        lives: this.fuel > 0 ? 1 : 0,
        fuel: Math.round(this.fuel),
        player: {
          x: Math.round(this.ferryX),
          y: Math.round(this.ferryY),
          heading: Number(this.heading.toFixed(3)),
          throttle: Number(this.throttle.toFixed(2)),
          vx: Math.round(this.resVx),
          vy: Math.round(this.resVy),
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => this.setSimPaused(true),
      resume: () => this.setSimPaused(false),
      startCrossing: (idx?: number) => this.startCrossing(idx ?? this.levelIndex),
    };
  }
}
