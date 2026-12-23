import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { hideTouchGamepad, registerAutoSave, saveProgress } from '../platform';
import {
  ARENA_HEIGHT,
  ARENA_WIDTH,
  PhysicsWorld,
  PX_PER_METER,
  WALL_THICKNESS,
} from '../physics';
import {
  BumperMode,
  CollisionEvent,
  LevelDef,
  PhysicsBody,
  SaveData,
} from '../types';

interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  thickness: number;
  alpha: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingBanner {
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

const MAX_LAUNCH_SPEED = 480; // 9.6 m/s
const MIN_LAUNCH_SPEED = 60;  // 1.2 m/s

export class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private levelDef!: LevelDef;
  private world = new PhysicsWorld();

  private phase: 'aiming' | 'simulating' | 'won' | 'failed' = 'aiming';
  private activeMode: BumperMode = 'elastic';
  private treadsEnabled = false;
  private shotsLeft = 3;
  private score = 0;
  private aimVec = { x: 250, y: 0 };
  private isDraggingAim = false;
  private telemetryMessage = 'DRAG BOT TO CALIBRATE VELOCITY VECTOR';
  private settleTimer = 0;
  private pulseClock = 0;
  private gamepadCooldown = 0;

  // World display container (scaled & centered cleanly inside viewport)
  private worldContainer!: Phaser.GameObjects.Container;
  private worldScale = 1;
  private bgTile!: Phaser.GameObjects.TileSprite;
  private arenaGraphics!: Phaser.GameObjects.Graphics;
  private fxUnderGraphics!: Phaser.GameObjects.Graphics;
  private fxOverGraphics!: Phaser.GameObjects.Graphics;

  private bodySprites = new Map<string, Phaser.GameObjects.Image>();
  private bodyLabels = new Map<string, Phaser.GameObjects.Text>();
  private baySprites = new Map<string, Phaser.GameObjects.Image>();
  private bayLabels = new Map<string, Phaser.GameObjects.Text>();
  private oilSprites: Phaser.GameObjects.Image[] = [];
  private aimLabel!: Phaser.GameObjects.Text;

  private shockwaves: ShockwaveRing[] = [];
  private sparks: SparkParticle[] = [];
  private floatingBanners: FloatingBanner[] = [];

  // HUD elements (screen space)
  private hudContainer!: Phaser.GameObjects.Container;
  private topBarBg!: Phaser.GameObjects.Graphics;
  private bottomBarBg!: Phaser.GameObjects.Graphics;
  private levelTitleText!: Phaser.GameObjects.Text;
  private telemetryText!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private hintBannerText!: Phaser.GameObjects.Text;

  private elasticBtn!: Phaser.GameObjects.Container;
  private elasticBtnBg!: Phaser.GameObjects.Graphics;
  private magneticBtn!: Phaser.GameObjects.Container;
  private magneticBtnBg!: Phaser.GameObjects.Graphics;
  private treadsBtn!: Phaser.GameObjects.Container;
  private treadsBtnBg!: Phaser.GameObjects.Graphics;
  private treadsBtnLabel!: Phaser.GameObjects.Text;
  private readoutText!: Phaser.GameObjects.Text;
  private launchBtn!: Phaser.GameObjects.Container;
  private launchBtnBg!: Phaser.GameObjects.Graphics;
  private resetBtn!: Phaser.GameObjects.Container;
  private resetBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnLabel!: Phaser.GameObjects.Text;
  private menuBtn!: Phaser.GameObjects.Container;

  // Modal overlay for win / fail
  private modalContainer!: Phaser.GameObjects.Container;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: { levelIndex?: number; score?: number }): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
    if (typeof data?.score === 'number' && Number.isFinite(data.score)) {
      this.score = data.score;
    }
    this.isDraggingAim = false;
    this.shockwaves = [];
    this.sparks = [];
    this.floatingBanners = [];
    this.bodySprites.clear();
    this.bodyLabels.clear();
    this.baySprites.clear();
    this.bayLabels.clear();
    this.oilSprites = [];
  }

  public create(): void {
    hideTouchGamepad();
    this.cameras.main.setBackgroundColor('#090e17');

    // World container holds the 960x540 factory floor
    this.worldContainer = this.add.container(0, 0).setDepth(1);
    this.bgTile = this.add
      .tileSprite(0, 0, ARENA_WIDTH, ARENA_HEIGHT, 'warehouse_floor')
      .setOrigin(0, 0);
    this.arenaGraphics = this.add.graphics();
    this.fxUnderGraphics = this.add.graphics();
    this.fxOverGraphics = this.add.graphics();
    this.aimLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e8fbff',
        backgroundColor: '#071422dd',
        padding: { left: 6, right: 6, top: 3, bottom: 3 },
      })
      .setOrigin(0.5);

    this.worldContainer.add([
      this.bgTile,
      this.arenaGraphics,
      this.fxUnderGraphics,
      this.fxOverGraphics,
      this.aimLabel,
    ]);

    this.buildHud();
    this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);

    this.loadLevel(this.levelIndex);
    this.layout(this.scale.width, this.scale.height);

    // Input handlers
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);
    this.input.keyboard?.on('keydown', this.handleKeyDown, this);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Auto-save hook
    this.unsubscribeAutoSave = registerAutoSave(() => this.getCurrentSave());

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointerdown', this.handlePointerDown, this);
      this.input.off('pointermove', this.handlePointerMove, this);
      this.input.off('pointerup', this.handlePointerUp, this);
      this.input.keyboard?.off('keydown', this.handleKeyDown, this);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    this.registerGameHandle();
  }

  private getCurrentSave(): SaveData {
    const existing = (this.registry.get('saveData') as SaveData | undefined) ?? {
      schemaVersion: 1,
      highestUnlocked: 1,
      completedLevels: [],
      bestScore: 0,
      muted: audio.isMuted(),
    };
    return {
      ...existing,
      bestScore: Math.max(existing.bestScore, this.score),
      muted: audio.isMuted(),
    };
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.topBarBg = this.add.graphics();
    this.bottomBarBg = this.add.graphics();

    this.levelTitleText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e8f9ff',
      })
      .setOrigin(0, 0.5);

    this.telemetryText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#4de8ff',
      })
      .setOrigin(0.5, 0.5);

    this.statsText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd166',
      })
      .setOrigin(1, 0.5);

    this.hintBannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#b4d8f5',
      })
      .setOrigin(0.5, 0.5);

    // Mode button: ELASTIC
    this.elasticBtn = this.add.container(0, 0);
    this.elasticBtnBg = this.add.graphics();
    const elTxt = this.add
      .text(0, 0, 'ELASTIC RING', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e8fbff',
      })
      .setOrigin(0.5);
    this.elasticBtn.add([this.elasticBtnBg, elTxt]);
    this.makeInteractiveButton(this.elasticBtn, 128, 44, () => {
      audio.unlock();
      audio.play('ui_click');
      this.setMode('elastic');
    });

    // Mode button: MAGNETIC
    this.magneticBtn = this.add.container(0, 0);
    this.magneticBtnBg = this.add.graphics();
    const magTxt = this.add
      .text(0, 0, 'MAGNETIC LOCK', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe8ff',
      })
      .setOrigin(0.5);
    this.magneticBtn.add([this.magneticBtnBg, magTxt]);
    this.makeInteractiveButton(this.magneticBtn, 134, 44, () => {
      audio.unlock();
      audio.play('ui_click');
      this.setMode('magnetic');
    });

    // Treads toggle button
    this.treadsBtn = this.add.container(0, 0);
    this.treadsBtnBg = this.add.graphics();
    this.treadsBtnLabel = this.add
      .text(0, 0, 'TREADS: OFF', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffe2a8',
      })
      .setOrigin(0.5);
    this.treadsBtn.add([this.treadsBtnBg, this.treadsBtnLabel]);
    this.makeInteractiveButton(this.treadsBtn, 124, 44, () => {
      audio.unlock();
      audio.play('ui_click');
      this.setTreads(!this.treadsEnabled);
    });

    // Live physics readout
    this.readoutText = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#d2ecff',
      })
      .setOrigin(0.5, 0.5);

    // Launch button
    this.launchBtn = this.add.container(0, 0);
    this.launchBtnBg = this.add.graphics();
    const launchTxt = this.add
      .text(0, 0, 'LAUNCH', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#06131f',
      })
      .setOrigin(0.5);
    this.launchBtn.add([this.launchBtnBg, launchTxt]);
    this.makeInteractiveButton(this.launchBtn, 114, 44, () => {
      audio.unlock();
      this.launchActiveBot();
    });

    // Reset button
    this.resetBtn = this.add.container(0, 0);
    this.resetBtnBg = this.add.graphics();
    const resetTxt = this.add
      .text(0, 0, 'RESET', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffd4d4',
      })
      .setOrigin(0.5);
    this.resetBtn.add([this.resetBtnBg, resetTxt]);
    this.makeInteractiveButton(this.resetBtn, 86, 44, () => {
      audio.unlock();
      audio.play('ui_click');
      this.loadLevel(this.levelIndex);
    });

    // Top-right compact Mute & Menu buttons
    this.muteBtn = this.add.container(0, 0);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x102236, 0.92);
    muteBg.lineStyle(1.5, 0x3b6388, 1);
    muteBg.fillRoundedRect(-28, -18, 56, 36, 6);
    muteBg.strokeRoundedRect(-28, -18, 56, 36, 6);
    this.muteBtnLabel = this.add
      .text(0, 0, audio.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#cde6ff',
      })
      .setOrigin(0.5);
    this.muteBtn.add([muteBg, this.muteBtnLabel]);
    this.makeInteractiveButton(this.muteBtn, 56, 36, () => {
      audio.unlock();
      const m = audio.toggleMute();
      this.muteBtnLabel.setText(m ? 'MUTE' : 'SFX');
      const save = this.getCurrentSave();
      save.muted = m;
      this.registry.set('saveData', save);
      void saveProgress(save);
    });

    this.menuBtn = this.add.container(0, 0);
    const menuBg = this.add.graphics();
    menuBg.fillStyle(0x102236, 0.92);
    menuBg.lineStyle(1.5, 0x3b6388, 1);
    menuBg.fillRoundedRect(-32, -18, 64, 36, 6);
    menuBg.strokeRoundedRect(-32, -18, 64, 36, 6);
    const menuTxt = this.add
      .text(0, 0, 'MENU', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#cde6ff',
      })
      .setOrigin(0.5);
    this.menuBtn.add([menuBg, menuTxt]);
    this.makeInteractiveButton(this.menuBtn, 64, 36, () => {
      audio.unlock();
      audio.play('ui_click');
      this.scene.start('TitleScene');
    });

    this.hudContainer.add([
      this.topBarBg,
      this.bottomBarBg,
      this.levelTitleText,
      this.telemetryText,
      this.statsText,
      this.hintBannerText,
      this.elasticBtn,
      this.magneticBtn,
      this.treadsBtn,
      this.readoutText,
      this.launchBtn,
      this.resetBtn,
      this.muteBtn,
      this.menuBtn,
    ]);
  }

  private makeInteractiveButton(
    container: Phaser.GameObjects.Container,
    w: number,
    h: number,
    onClick: () => void
  ): void {
    container.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains
    );
    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      onClick();
    });
    container.on('pointerover', () => this.input.setDefaultCursor('pointer'));
    container.on('pointerout', () => this.input.setDefaultCursor('default'));
  }

  public loadLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelDef = LEVELS[this.levelIndex];
    this.phase = 'aiming';
    this.activeMode = this.levelDef.defaultMode;
    this.treadsEnabled = this.levelDef.defaultTreads;
    this.shotsLeft = this.levelDef.maxShots;
    this.aimVec = { ...this.levelDef.defaultAim };
    this.isDraggingAim = false;
    this.settleTimer = 0;
    this.telemetryMessage = this.levelDef.subtitle.toUpperCase();
    this.shockwaves = [];
    this.sparks = [];
    this.modalContainer.setVisible(false);
    this.modalContainer.removeAll(true);

    // Clear previous world sprites
    for (const sp of this.bodySprites.values()) sp.destroy();
    for (const lb of this.bodyLabels.values()) lb.destroy();
    for (const sp of this.baySprites.values()) sp.destroy();
    for (const lb of this.bayLabels.values()) lb.destroy();
    for (const sp of this.oilSprites) sp.destroy();
    for (const fb of this.floatingBanners) fb.text.destroy();
    this.bodySprites.clear();
    this.bodyLabels.clear();
    this.baySprites.clear();
    this.bayLabels.clear();
    this.oilSprites = [];
    this.floatingBanners = [];

    // Build physics state
    const bodies: PhysicsBody[] = this.levelDef.bodies.map((def) => ({
      id: def.id,
      kind: def.kind,
      x: def.x,
      y: def.y,
      vx: 0,
      vy: 0,
      mass: def.mass,
      radius: def.radius,
      mode: def.kind === 'player' ? this.activeMode : def.mode ?? 'elastic',
      treads: def.kind === 'player' ? this.treadsEnabled : false,
      clusterId: null,
      collected: false,
      collectedBayId: null,
      onOil: false,
      angle: Math.atan2(this.aimVec.y, this.aimVec.x),
      visualRadius: def.radius,
    }));

    const bays = this.levelDef.bays.map((b) => ({
      id: b.id,
      x: b.x,
      y: b.y,
      size: b.size,
      occupiedBy: null,
    }));

    const oils = this.levelDef.oils.map((o) => ({ ...o }));
    const walls = this.levelDef.walls.map((w) => ({ ...w }));

    this.world.reset(bodies, bays, oils, walls);

    // Render static oil slick sprites (underneath bots/crates)
    for (const oil of oils) {
      const sp = this.add.image(oil.x, oil.y, 'oil_slick');
      sp.setDisplaySize(oil.rx * 2.35, oil.ry * 2.25);
      sp.setRotation(oil.rotation);
      sp.setAlpha(0.92);
      this.worldContainer.addAt(sp, 2);
      this.oilSprites.push(sp);
    }

    // Render collection bay pads
    for (const bay of bays) {
      const sp = this.add.image(bay.x, bay.y, 'collection_bay');
      sp.setDisplaySize(bay.size, bay.size);
      this.worldContainer.addAt(sp, 2);
      this.baySprites.set(bay.id, sp);

      const lbl = this.add
        .text(bay.x, bay.y + bay.size * 0.5 + 11, bay.id.toUpperCase(), {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#3cf29c',
          stroke: '#06131f',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      this.worldContainer.add(lbl);
      this.bayLabels.set(bay.id, lbl);
    }

    // Render body sprites and mass tags
    for (const b of bodies) {
      const key = this.getSpriteKeyForBody(b);
      const sp = this.add.image(b.x, b.y, key);
      sp.setDisplaySize(b.radius * 2.12, b.radius * 2.12);
      this.worldContainer.add(sp);
      this.bodySprites.set(b.id, sp);

      const lbl = this.add
        .text(b.x, b.y + b.radius + 11, `${b.mass}kg`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: b.kind === 'player' ? '#4de8ff' : b.kind === 'relay' ? '#7dff7a' : '#ffd166',
          stroke: '#06131f',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      this.worldContainer.add(lbl);
      this.bodyLabels.set(b.id, lbl);
    }

    // Ensure fxOverGraphics & aimLabel stay on top inside worldContainer
    this.worldContainer.bringToTop(this.fxOverGraphics);
    this.worldContainer.bringToTop(this.aimLabel);

    this.drawArenaWalls();
    this.refreshHudVisuals();
    this.syncBodyVisuals();
    this.syncGameHandleState();
  }

  private getSpriteKeyForBody(b: PhysicsBody): string {
    if (b.kind === 'player') {
      return b.mode === 'magnetic' ? 'bot_magnetic' : 'bot_elastic';
    }
    if (b.kind === 'relay') return 'bot_relay';
    if (b.kind === 'heavy_crate') return 'crate_heavy';
    return 'crate_target';
  }

  private drawArenaWalls(): void {
    const g = this.arenaGraphics;
    g.clear();

    // Outer metallic frame
    g.lineStyle(WALL_THICKNESS, 0x162436, 1);
    g.strokeRect(
      WALL_THICKNESS / 2,
      WALL_THICKNESS / 2,
      ARENA_WIDTH - WALL_THICKNESS,
      ARENA_HEIGHT - WALL_THICKNESS
    );

    // Inner neon containment rail
    g.lineStyle(2.5, 0x29e3ff, 0.72);
    g.strokeRect(
      WALL_THICKNESS,
      WALL_THICKNESS,
      ARENA_WIDTH - WALL_THICKNESS * 2,
      ARENA_HEIGHT - WALL_THICKNESS * 2
    );

    // Interior steel barrier walls with amber hazard trim
    for (const w of this.world.walls) {
      g.fillStyle(0x1b2b3f, 1);
      g.fillRoundedRect(w.x, w.y, w.w, w.h, 5);
      g.lineStyle(2, 0xff9f2e, 0.85);
      g.strokeRoundedRect(w.x, w.y, w.w, w.h, 5);

      // Subtle internal metallic rivets
      g.fillStyle(0x4a6b8a, 0.8);
      g.fillCircle(w.x + 8, w.y + w.h / 2, 2.5);
      g.fillCircle(w.x + w.w - 8, w.y + w.h / 2, 2.5);
    }
  }

  public setMode(mode: BumperMode): void {
    if (this.phase !== 'aiming') return;
    this.activeMode = mode;
    const player = this.getPlayerBody();
    if (player) {
      player.mode = mode;
      const sp = this.bodySprites.get(player.id);
      if (sp) sp.setTexture(this.getSpriteKeyForBody(player));
      this.spawnShockwave(player.x, player.y, mode === 'magnetic' ? 0xe64cff : 0x29e3ff, 56, 2.5);
    }
    this.telemetryMessage =
      mode === 'elastic'
        ? 'ELASTIC RING: Conserves momentum (p) & kinetic energy (KE)'
        : 'MAGNETIC COUPLER: Locks on impact at v_cm = (m₁v₁+m₂v₂)/(m₁+m₂)';
    this.refreshHudVisuals();
    this.syncGameHandleState();
  }

  public setTreads(enabled: boolean): void {
    if (this.phase !== 'aiming') return;
    this.treadsEnabled = enabled;
    const player = this.getPlayerBody();
    if (player) {
      player.treads = enabled;
      this.spawnShockwave(player.x, player.y, enabled ? 0x2ef29b : 0x7b98b5, 48, 2);
    }
    this.telemetryMessage = enabled
      ? 'HIGH-TRACTION TREADS EQUIPPED: Oil slick slip minimized'
      : 'STANDARD WHEELS: Watch out for slippery oil slicks';
    this.refreshHudVisuals();
    this.syncGameHandleState();
  }

  public launchActiveBot(): void {
    if (this.phase !== 'aiming' || this.shotsLeft <= 0) return;
    const player = this.getPlayerBody();
    if (!player) return;

    const speed = Math.hypot(this.aimVec.x, this.aimVec.y);
    if (speed < MIN_LAUNCH_SPEED) {
      const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
      this.aimVec.x = Math.cos(ang) * MIN_LAUNCH_SPEED;
      this.aimVec.y = Math.sin(ang) * MIN_LAUNCH_SPEED;
    }

    // Detach player from any previous shot's cluster so they can launch cleanly
    player.clusterId = null;
    player.mode = this.activeMode;
    player.treads = this.treadsEnabled;
    player.vx = this.aimVec.x;
    player.vy = this.aimVec.y;
    player.angle = Math.atan2(player.vy, player.vx);

    this.shotsLeft--;
    this.phase = 'simulating';
    this.settleTimer = 0;
    this.isDraggingAim = false;

    audio.play('launch', 1.0, 0.9);
    this.spawnShockwave(
      player.x,
      player.y,
      this.activeMode === 'magnetic' ? 0xe64cff : 0x29e3ff,
      78,
      3
    );
    this.spawnSparks(player.x, player.y, this.activeMode === 'magnetic' ? 0xe64cff : 0x29e3ff, 12, 160);

    const vMeters = Math.hypot(player.vx, player.vy) / PX_PER_METER;
    const pMag = player.mass * vMeters;
    this.telemetryMessage = `LAUNCHED: v = ${vMeters.toFixed(1)} m/s | p = ${pMag.toFixed(1)} kg·m/s`;
    this.refreshHudVisuals();
    this.syncGameHandleState();
  }

  private getPlayerBody(): PhysicsBody | undefined {
    return this.world.bodies.find((b) => b.kind === 'player');
  }

  private screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.worldContainer.x) / this.worldScale,
      y: (sy - this.worldContainer.y) / this.worldScale,
    };
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    audio.unlock();
    if (this.phase !== 'aiming') return;

    const wPt = this.screenToWorld(pointer.x, pointer.y);
    // Ignore clicks outside the arena bounds (those belong to HUD bars)
    if (wPt.x < 0 || wPt.x > ARENA_WIDTH || wPt.y < 0 || wPt.y > ARENA_HEIGHT) return;

    const player = this.getPlayerBody();
    if (!player) return;

    this.isDraggingAim = true;
    this.updateAimFromWorldPoint(wPt.x, wPt.y);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDraggingAim || this.phase !== 'aiming') return;
    const wPt = this.screenToWorld(pointer.x, pointer.y);
    this.updateAimFromWorldPoint(wPt.x, wPt.y);
  }

  private handlePointerUp(): void {
    if (this.isDraggingAim) {
      this.isDraggingAim = false;
      this.refreshHudVisuals();
    }
  }

  private updateAimFromWorldPoint(wx: number, wy: number): void {
    const player = this.getPlayerBody();
    if (!player) return;

    const dx = wx - player.x;
    const dy = wy - player.y;
    const rawDist = Math.hypot(dx, dy);
    if (rawDist < 8) return;

    // 2.2x mapping from drag pixels to velocity px/s for crisp reach across arena
    const speed = Math.max(MIN_LAUNCH_SPEED, Math.min(MAX_LAUNCH_SPEED, rawDist * 2.15));
    const ang = Math.atan2(dy, dx);
    this.aimVec.x = Math.cos(ang) * speed;
    this.aimVec.y = Math.sin(ang) * speed;
    player.angle = ang;

    this.refreshHudVisuals();
    this.syncBodyVisuals();
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    audio.unlock();
    if (ev.code === 'KeyR') {
      audio.play('ui_click');
      this.loadLevel(this.levelIndex);
      return;
    }

    if (this.phase === 'won') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        audio.play('ui_click');
        if (this.levelIndex + 1 < LEVELS.length) {
          this.loadLevel(this.levelIndex + 1);
        } else {
          this.scene.start('TitleScene');
        }
      }
      return;
    }

    if (this.phase === 'failed') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        audio.play('ui_click');
        this.loadLevel(this.levelIndex);
      }
      return;
    }

    if (this.phase !== 'aiming') return;

    if (ev.code === 'Space' || ev.code === 'Enter') {
      this.launchActiveBot();
    } else if (ev.code === 'Digit1' || ev.code === 'KeyE') {
      audio.play('ui_click');
      this.setMode('elastic');
    } else if (ev.code === 'Digit2' || ev.code === 'KeyM') {
      audio.play('ui_click');
      this.setMode('magnetic');
    } else if (ev.code === 'KeyT') {
      audio.play('ui_click');
      this.setTreads(!this.treadsEnabled);
    } else if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight') {
      const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
      const spd = Math.hypot(this.aimVec.x, this.aimVec.y);
      const deltaAng = ev.code === 'ArrowLeft' ? -0.06 : 0.06;
      this.aimVec.x = Math.cos(ang + deltaAng) * spd;
      this.aimVec.y = Math.sin(ang + deltaAng) * spd;
      const p = this.getPlayerBody();
      if (p) p.angle = ang + deltaAng;
      this.refreshHudVisuals();
    } else if (ev.code === 'ArrowUp' || ev.code === 'ArrowDown') {
      const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
      const spd = Math.hypot(this.aimVec.x, this.aimVec.y);
      const newSpd = Math.max(
        MIN_LAUNCH_SPEED,
        Math.min(MAX_LAUNCH_SPEED, spd + (ev.code === 'ArrowUp' ? 20 : -20))
      );
      this.aimVec.x = Math.cos(ang) * newSpd;
      this.aimVec.y = Math.sin(ang) * newSpd;
      this.refreshHudVisuals();
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) this.gamepadCooldown -= dt;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    if (this.phase === 'aiming') {
      const ax = pad.axes[0] ?? 0;
      const ay = pad.axes[1] ?? 0;
      if (Math.hypot(ax, ay) > 0.25) {
        const ang = Math.atan2(ay, ax);
        const mag = Math.min(1, Math.hypot(ax, ay));
        const spd = MIN_LAUNCH_SPEED + (MAX_LAUNCH_SPEED - MIN_LAUNCH_SPEED) * mag;
        this.aimVec.x = Math.cos(ang) * spd;
        this.aimVec.y = Math.sin(ang) * spd;
        const p = this.getPlayerBody();
        if (p) p.angle = ang;
        this.refreshHudVisuals();
      }
      if (this.gamepadCooldown <= 0) {
        if (pad.buttons[0]?.pressed) {
          this.launchActiveBot();
          this.gamepadCooldown = 0.35;
        } else if (pad.buttons[2]?.pressed) {
          this.setMode(this.activeMode === 'elastic' ? 'magnetic' : 'elastic');
          this.gamepadCooldown = 0.3;
        } else if (pad.buttons[1]?.pressed) {
          this.setTreads(!this.treadsEnabled);
          this.gamepadCooldown = 0.3;
        } else if (pad.buttons[9]?.pressed) {
          this.loadLevel(this.levelIndex);
          this.gamepadCooldown = 0.4;
        }
      }
    }
  }

  private layout(w: number, h: number): void {
    const compact = h < 450 || w < 720;
    const topBarH = compact ? 52 : 62;
    const bottomBarH = compact ? 64 : 74;
    const padX = compact ? 10 : 18;
    const padY = compact ? 8 : 14;

    // Fit 960x540 arena cleanly between top and bottom bars
    const availW = Math.max(240, w - padX * 2);
    const availH = Math.max(160, h - topBarH - bottomBarH - padY * 2);
    this.worldScale = Math.min(availW / ARENA_WIDTH, availH / ARENA_HEIGHT);

    const renderedW = ARENA_WIDTH * this.worldScale;
    const renderedH = ARENA_HEIGHT * this.worldScale;
    this.worldContainer.setScale(this.worldScale);
    this.worldContainer.setPosition(
      Math.round((w - renderedW) / 2),
      Math.round(topBarH + (h - topBarH - bottomBarH - renderedH) / 2)
    );

    // Top HUD bar
    this.topBarBg.clear();
    this.topBarBg.fillStyle(0x0a1422, 0.94);
    this.topBarBg.fillRect(0, 0, w, topBarH);
    this.topBarBg.lineStyle(1.5, 0x1e3a59, 1);
    this.topBarBg.lineBetween(0, topBarH, w, topBarH);

    // Leave top-left clearance on mobile for host menu
    const leftSafe = compact ? 54 : 18;
    const narrowTop = w < 960;
    this.levelTitleText.setFontSize(compact ? '14px' : '18px');
    this.levelTitleText.setPosition(leftSafe, compact ? 16 : 22);

    this.menuBtn.setPosition(w - 44, topBarH / 2);
    this.muteBtn.setPosition(w - 110, topBarH / 2);
    this.statsText.setFontSize(compact ? '12px' : '13px');
    this.statsText.setPosition(w - 150, compact ? 16 : 22);

    if (narrowTop) {
      this.hintBannerText.setVisible(false);
      this.telemetryText.setFontSize(compact ? '11px' : '12px');
      this.telemetryText.setOrigin(0, 0.5);
      this.telemetryText.setPosition(leftSafe, compact ? 37 : 44);
    } else {
      this.hintBannerText.setVisible(true);
      this.hintBannerText.setFontSize('12px');
      this.hintBannerText.setOrigin(0, 0.5);
      this.hintBannerText.setPosition(leftSafe, 44);
      this.telemetryText.setFontSize('12px');
      this.telemetryText.setOrigin(1, 0.5);
      this.telemetryText.setPosition(w - 150, 44);
    }

    // Bottom calibration dock
    const by = h - bottomBarH;
    this.bottomBarBg.clear();
    this.bottomBarBg.fillStyle(0x0a1422, 0.95);
    this.bottomBarBg.fillRect(0, by, w, bottomBarH);
    this.bottomBarBg.lineStyle(1.5, 0x1e3a59, 1);
    this.bottomBarBg.lineBetween(0, by, w, by);

    const rowY = by + bottomBarH / 2;
    const btnScale = compact ? 0.84 : w < 860 ? 0.9 : 1.0;

    this.elasticBtn.setScale(btnScale);
    this.magneticBtn.setScale(btnScale);
    this.treadsBtn.setScale(btnScale);
    this.launchBtn.setScale(btnScale);
    this.resetBtn.setScale(btnScale);

    const leftStart = compact ? 66 : 82;
    const gap = compact ? 116 : w < 860 ? 124 : 138;
    this.elasticBtn.setPosition(leftStart, rowY);
    this.magneticBtn.setPosition(leftStart + gap, rowY);
    this.treadsBtn.setPosition(leftStart + gap * 2, rowY);

    const rightMargin = compact ? 50 : 62;
    this.resetBtn.setPosition(w - rightMargin, rowY);
    this.launchBtn.setPosition(w - rightMargin - (compact ? 94 : 110), rowY);

    // Place live velocity/momentum readout neatly in center-right gap if room, else hide if too narrow
    const midLeft = this.treadsBtn.x + 68 * btnScale;
    const midRight = this.launchBtn.x - 62 * btnScale;
    if (midRight - midLeft > 120) {
      this.readoutText.setVisible(true);
      this.readoutText.setFontSize(compact ? '11px' : '12px');
      this.readoutText.setPosition((midLeft + midRight) / 2, rowY);
    } else {
      this.readoutText.setVisible(false);
    }

    // Center modal if visible
    if (this.modalContainer.visible) {
      this.modalContainer.setPosition(w / 2, h / 2);
    }
  }

  private refreshHudVisuals(): void {
    const cratesTotal = this.world.bays.length;
    const cratesDocked = this.world.bays.filter((b) => b.occupiedBy !== null).length;

    this.levelTitleText.setText(
      `LVL ${this.levelDef.id}/${LEVELS.length}  •  ${this.levelDef.name.toUpperCase()}`
    );
    this.hintBannerText.setText(this.levelDef.hint);
    this.statsText.setText(`CRATES ${cratesDocked}/${cratesTotal}  |  SHOTS ${this.shotsLeft}/${this.levelDef.maxShots}`);
    this.telemetryText.setText(this.telemetryMessage);

    // Draw Elastic button state
    this.elasticBtnBg.clear();
    const isEl = this.activeMode === 'elastic';
    this.elasticBtnBg.fillStyle(isEl ? 0x104c66 : 0x0f1d2e, 1);
    this.elasticBtnBg.lineStyle(2, isEl ? 0x29e3ff : 0x2a4563, 1);
    this.elasticBtnBg.fillRoundedRect(-64, -22, 128, 44, 8);
    this.elasticBtnBg.strokeRoundedRect(-64, -22, 128, 44, 8);

    // Draw Magnetic button state
    this.magneticBtnBg.clear();
    const isMag = this.activeMode === 'magnetic';
    this.magneticBtnBg.fillStyle(isMag ? 0x521466 : 0x0f1d2e, 1);
    this.magneticBtnBg.lineStyle(2, isMag ? 0xe64cff : 0x2a4563, 1);
    this.magneticBtnBg.fillRoundedRect(-67, -22, 134, 44, 8);
    this.magneticBtnBg.strokeRoundedRect(-67, -22, 134, 44, 8);

    // Draw Treads toggle state
    this.treadsBtnBg.clear();
    this.treadsBtnBg.fillStyle(this.treadsEnabled ? 0x124d36 : 0x0f1d2e, 1);
    this.treadsBtnBg.lineStyle(2, this.treadsEnabled ? 0x2ef29b : 0x5c4b2c, 1);
    this.treadsBtnBg.fillRoundedRect(-62, -22, 124, 44, 8);
    this.treadsBtnBg.strokeRoundedRect(-62, -22, 124, 44, 8);
    this.treadsBtnLabel.setText(this.treadsEnabled ? 'TREADS: ON' : 'TREADS: OFF');
    this.treadsBtnLabel.setColor(this.treadsEnabled ? '#6bffbe' : '#ffd185');

    // Launch button
    const canLaunch = this.phase === 'aiming' && this.shotsLeft > 0;
    this.launchBtnBg.clear();
    this.launchBtnBg.fillStyle(canLaunch ? 0x2ef29b : 0x24384a, 1);
    this.launchBtnBg.lineStyle(2, canLaunch ? 0xb5ffdc : 0x3b5268, 1);
    this.launchBtnBg.fillRoundedRect(-57, -22, 114, 44, 8);
    this.launchBtnBg.strokeRoundedRect(-57, -22, 114, 44, 8);

    // Reset button
    this.resetBtnBg.clear();
    this.resetBtnBg.fillStyle(0x3a1822, 1);
    this.resetBtnBg.lineStyle(2, 0xff5e6c, 0.9);
    this.resetBtnBg.fillRoundedRect(-43, -22, 86, 44, 8);
    this.resetBtnBg.strokeRoundedRect(-43, -22, 86, 44, 8);

    // Live aim/momentum readout
    const player = this.getPlayerBody();
    if (this.phase === 'aiming' && player) {
      const vM = Math.hypot(this.aimVec.x, this.aimVec.y) / PX_PER_METER;
      const pM = player.mass * vM;
      this.readoutText.setText(`m=${player.mass}kg  v=${vM.toFixed(1)}m/s  p=${pM.toFixed(1)}`);
    } else {
      const pTot = this.world.getTotalMomentum().mag;
      const keTot = this.world.getTotalKE();
      this.readoutText.setText(`Σp=${pTot.toFixed(1)}  KE=${keTot.toFixed(1)}J`);
    }
  }

  private spawnShockwave(x: number, y: number, color: number, maxRadius: number, thickness = 3.5): void {
    this.shockwaves.push({
      x,
      y,
      radius: 10,
      maxRadius,
      color,
      thickness,
      alpha: 0.95,
    });
  }

  private spawnSparks(x: number, y: number, color: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.4 + Math.random() * 0.8);
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.28,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y - 16, message, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color,
        stroke: '#06131f',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.worldContainer.add(txt);
    this.floatingBanners.push({ text: txt, life: 0, maxLife: 1.15 });
  }

  private handleCollisionEvents(events: CollisionEvent[]): void {
    for (const ev of events) {
      this.telemetryMessage = ev.summary;

      if (ev.type === 'elastic') {
        const power = Math.min(1.8, Math.max(0.7, ev.impulse / 360));
        audio.play('elastic_bounce', 0.95 + power * 0.15, Math.min(1, power));
        this.spawnShockwave(ev.x, ev.y, 0x29e3ff, 110 + power * 75, 5);
        this.spawnShockwave(ev.x, ev.y, 0xb8f9ff, 62 + power * 40, 2.5);
        this.spawnSparks(ev.x, ev.y, 0x4de8ff, 20, 240 * power);
        this.spawnFloatingText(ev.x, ev.y, 'ELASTIC!', '#4de8ff');
        if (power > 0.85) this.cameras.main.shake(95, 0.0045 * power);
        navigator.vibrate?.(12);
      } else if (ev.type === 'magnetic') {
        audio.play('magnetic_lock', 1.0, 1.0);
        this.spawnShockwave(ev.x, ev.y, 0xe64cff, 155, 5.5);
        this.spawnShockwave(ev.x, ev.y, 0xffb3ff, 88, 3);
        this.spawnSparks(ev.x, ev.y, 0xe64cff, 24, 210);
        const vLabel = ev.vCm !== undefined ? `LOCK v_cm=${ev.vCm.toFixed(1)}` : 'MAG LOCK!';
        this.spawnFloatingText(ev.x, ev.y, vLabel, '#f285ff');
        this.cameras.main.shake(125, 0.006);
        navigator.vibrate?.(20);
      } else if (ev.type === 'bay') {
        audio.play('crate_collect', 1.0, 1.0);
        this.spawnShockwave(ev.x, ev.y, 0x2ef29b, 160, 5.5);
        this.spawnShockwave(ev.x, ev.y, 0xfff08a, 92, 3);
        this.spawnSparks(ev.x, ev.y, 0x2ef29b, 28, 250);
        this.spawnFloatingText(ev.x, ev.y, 'DOCKED +100', '#3cf29c');
        this.score += 100;
        navigator.vibrate?.(18);
      } else if (ev.type === 'wall') {
        const power = Math.min(1.2, Math.max(0.4, ev.impulse / 400));
        audio.play('wall_bump', 0.9 + power * 0.2, power * 0.8);
        this.spawnShockwave(ev.x, ev.y, 0xffa630, 42 + power * 24, 2.5);
        this.spawnSparks(ev.x, ev.y, 0xffb84d, 8, 150 * power);
      } else if (ev.type === 'oil') {
        audio.play('oil_slide', 1.0, 0.7);
        this.spawnSparks(ev.x, ev.y, this.treadsEnabled ? 0x2ef29b : 0x3ad6c9, 6, 95);
      }
    }
  }

  private stepSimulation(dt: number): void {
    this.pulseClock += dt;

    if (this.phase === 'simulating') {
      const events = this.world.step(dt);
      if (events.length > 0) {
        this.handleCollisionEvents(events);
        this.refreshHudVisuals();
      }

      // Oil skid droplets while moving on oil
      for (const b of this.world.bodies) {
        if (!b.collected && b.onOil && Math.hypot(b.vx, b.vy) > 45 && Math.random() < 0.35) {
          this.sparks.push({
            x: b.x + (Math.random() - 0.5) * 16,
            y: b.y + (Math.random() - 0.5) * 16,
            vx: -b.vx * 0.2 + (Math.random() - 0.5) * 30,
            vy: -b.vy * 0.2 + (Math.random() - 0.5) * 30,
            life: 0,
            maxLife: 0.25,
            color: b.treads ? 0x2ef29b : 0x3ad6c9,
            size: 2.2,
          });
        }
      }

      // Check win condition immediately when all bays are filled
      const allDocked = this.world.bays.every((bay) => bay.occupiedBy !== null);
      if (allDocked) {
        this.triggerLevelWin();
      } else if (!this.world.isAnyMoving()) {
        this.settleTimer += dt;
        if (this.settleTimer >= 0.35) {
          if (this.shotsLeft > 0) {
            this.phase = 'aiming';
            this.telemetryMessage = 'READY FOR NEXT CALIBRATION LAUNCH';
            this.refreshHudVisuals();
          } else {
            this.triggerLevelFail();
          }
        }
      } else {
        this.settleTimer = 0;
        this.refreshHudVisuals();
      }
    }

    // Update shockwaves, sparks, floating banners
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += 260 * dt;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.alpha <= 0.02) this.shockwaves.splice(i, 1);
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      if (sp.life >= sp.maxLife) this.sparks.splice(i, 1);
    }

    for (let i = this.floatingBanners.length - 1; i >= 0; i--) {
      const fb = this.floatingBanners[i];
      fb.life += dt;
      fb.text.y -= 28 * dt;
      fb.text.setAlpha(Math.max(0, 1 - fb.life / fb.maxLife));
      if (fb.life >= fb.maxLife) {
        fb.text.destroy();
        this.floatingBanners.splice(i, 1);
      }
    }

    this.syncBodyVisuals();
    this.drawDynamicOverlays();
    this.syncGameHandleState();
  }

  private syncBodyVisuals(): void {
    for (const b of this.world.bodies) {
      const sp = this.bodySprites.get(b.id);
      const lb = this.bodyLabels.get(b.id);
      if (!sp || !lb) continue;

      sp.setPosition(b.x, b.y);
      if (b.kind === 'player') {
        // bot_magnetic chevron points up (-PI/2), bot_elastic points right (0)
        sp.setRotation(b.mode === 'magnetic' ? b.angle + Math.PI / 2 : b.angle);
      }
      if (b.collected) {
        sp.setAlpha(0.95);
        sp.setTint(0x9effc7);
        lb.setText('DOCKED');
        lb.setColor('#3cf29c');
        lb.setPosition(b.x, b.y - b.radius - 10);
      } else {
        sp.clearTint();
        lb.setText(`${b.mass}kg`);
        lb.setPosition(b.x, b.y + b.radius + 11);
      }
    }
  }

  private drawDynamicOverlays(): void {
    const under = this.fxUnderGraphics;
    const over = this.fxOverGraphics;
    under.clear();
    over.clear();

    // Pulsing docking bay highlight rings
    const pulse = 0.55 + 0.35 * Math.sin(this.pulseClock * 4.2);
    for (const bay of this.world.bays) {
      const half = bay.size * 0.52;
      under.lineStyle(2.5, bay.occupiedBy ? 0x6bffbe : 0x2ef29b, bay.occupiedBy ? 0.95 : pulse);
      under.strokeRoundedRect(bay.x - half, bay.y - half, half * 2, half * 2, 8);
    }

    // High-Traction Tread grip ring under player when equipped
    const player = this.getPlayerBody();
    if (player && player.treads) {
      under.lineStyle(3, 0x2ef29b, 0.85);
      under.strokeCircle(player.x, player.y, player.radius + 6);
    }

    // Shockwave rings pulsing across floor
    for (const sw of this.shockwaves) {
      over.lineStyle(sw.thickness, sw.color, sw.alpha);
      over.strokeCircle(sw.x, sw.y, sw.radius);
    }

    // Magnetic tether arcs between locked bodies in the same cluster
    const clusters = this.world.getClusterGroups();
    for (const g of clusters) {
      if (g.members.length < 2) continue;
      for (let i = 0; i < g.members.length; i++) {
        for (let j = i + 1; j < g.members.length; j++) {
          const a = g.members[i];
          const b = g.members[j];
          over.lineStyle(4, 0xe64cff, 0.85);
          over.lineBetween(a.x, a.y, b.x, b.y);
          over.lineStyle(2, 0xffffff, 0.85);
          const mx = (a.x + b.x) / 2 + Math.sin(this.pulseClock * 28) * 3;
          const my = (a.y + b.y) / 2 + Math.cos(this.pulseClock * 28) * 3;
          over.lineBetween(a.x, a.y, mx, my);
          over.lineBetween(mx, my, b.x, b.y);
        }
      }
    }

    // Crisp live velocity vectors on moving bodies
    for (const b of this.world.bodies) {
      if (b.collected) continue;
      const spd = Math.hypot(b.vx, b.vy);
      if (spd > 14) {
        const color =
          b.kind === 'player'
            ? b.mode === 'magnetic'
              ? 0xe64cff
              : 0x29e3ff
            : b.kind === 'relay'
            ? 0x62ff66
            : 0xffb340;
        this.drawVectorArrow(over, b.x, b.y, b.vx * 0.32, b.vy * 0.32, color, 3);
      }
    }

    // Aiming velocity vector + dotted trajectory guide
    if (this.phase === 'aiming' && player) {
      const aimColor = this.activeMode === 'magnetic' ? 0xe64cff : 0x29e3ff;
      const vecScale = 0.45;
      const dx = this.aimVec.x * vecScale;
      const dy = this.aimVec.y * vecScale;

      // Dotted extension line
      const ang = Math.atan2(this.aimVec.y, this.aimVec.x);
      for (let d = 24; d <= 260; d += 18) {
        const px = player.x + Math.cos(ang) * d;
        const py = player.y + Math.sin(ang) * d;
        if (
          px < WALL_THICKNESS ||
          px > ARENA_WIDTH - WALL_THICKNESS ||
          py < WALL_THICKNESS ||
          py > ARENA_HEIGHT - WALL_THICKNESS
        ) {
          break;
        }
        over.fillStyle(aimColor, 0.42);
        over.fillCircle(px, py, 2.2);
      }

      this.drawVectorArrow(over, player.x, player.y, dx, dy, aimColor, 4);

      const vM = Math.hypot(this.aimVec.x, this.aimVec.y) / PX_PER_METER;
      const pM = player.mass * vM;
      this.aimLabel.setVisible(true);
      this.aimLabel.setText(`v=${vM.toFixed(1)} m/s | p=${pM.toFixed(1)}`);
      const lx = Math.max(85, Math.min(ARENA_WIDTH - 85, player.x + dx * 0.65));
      const ly = Math.max(46, Math.min(ARENA_HEIGHT - 46, player.y + dy * 0.65 - 24));
      this.aimLabel.setPosition(lx, ly);
    } else {
      this.aimLabel.setVisible(false);
    }

    // Sparks
    for (const sp of this.sparks) {
      const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
      over.fillStyle(sp.color, alpha);
      over.fillCircle(sp.x, sp.y, sp.size);
    }
  }

  private drawVectorArrow(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    dx: number,
    dy: number,
    color: number,
    thickness: number
  ): void {
    const ex = x + dx;
    const ey = y + dy;
    const ang = Math.atan2(dy, dx);
    g.lineStyle(thickness, color, 0.95);
    g.lineBetween(x, y, ex, ey);
    const headLen = 12;
    g.fillStyle(color, 1);
    g.fillTriangle(
      ex,
      ey,
      ex - Math.cos(ang - 0.42) * headLen,
      ey - Math.sin(ang - 0.42) * headLen,
      ex - Math.cos(ang + 0.42) * headLen,
      ey - Math.sin(ang + 0.42) * headLen
    );
  }

  private triggerLevelWin(): void {
    if (this.phase === 'won') return;
    this.phase = 'won';
    const shotBonus = this.shotsLeft * 50;
    this.score += shotBonus;
    audio.play('level_complete', 1.0, 0.95);

    const save = this.getCurrentSave();
    if (!save.completedLevels.includes(this.levelDef.id)) {
      save.completedLevels.push(this.levelDef.id);
    }
    save.highestUnlocked = Math.min(LEVELS.length, Math.max(save.highestUnlocked, this.levelDef.id + 1));
    save.bestScore = Math.max(save.bestScore, this.score);
    this.registry.set('saveData', save);
    void saveProgress(save);

    this.refreshHudVisuals();
    this.syncGameHandleState();
    this.showModal(true, shotBonus);
  }

  private triggerLevelFail(): void {
    if (this.phase === 'failed') return;
    this.phase = 'failed';
    this.telemetryMessage = 'OUT OF LAUNCHES — RECALIBRATE AND RETRY';
    this.refreshHudVisuals();
    this.syncGameHandleState();
    this.showModal(false, 0);
  }

  private showModal(isWin: boolean, shotBonus: number): void {
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);
    this.modalContainer.setPosition(this.scale.width / 2, this.scale.height / 2);

    const mw = Math.min(440, this.scale.width - 40);
    const mh = 230;
    const bg = this.add.graphics();
    bg.fillStyle(0x071220, 0.95);
    bg.lineStyle(2.5, isWin ? 0x2ef29b : 0xff5e6c, 1);
    bg.fillRoundedRect(-mw / 2, -mh / 2, mw, mh, 14);
    bg.strokeRoundedRect(-mw / 2, -mh / 2, mw, mh, 14);

    const isFinalLevel = this.levelIndex === LEVELS.length - 1;
    const title = this.add
      .text(
        0,
        -68,
        isWin
          ? isFinalLevel
            ? 'ALL BAYS AUTOMATED!'
            : 'CALIBRATION COMPLETE!'
          : 'OUT OF LAUNCHES',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '26px',
          fontStyle: 'bold',
          color: isWin ? '#3cf29c' : '#ff7b86',
        }
      )
      .setOrigin(0.5);

    const bodyMsg = isWin
      ? `Momentum conserved! Score: ${this.score}  (+${shotBonus} efficiency bonus)`
      : 'Crates missed the collection bays. Adjust vector, bumper mode, or treads!';
    const body = this.add
      .text(0, -18, bodyMsg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#d4ecff',
        align: 'center',
        wordWrap: { width: mw - 44 },
      })
      .setOrigin(0.5);

    const primaryBtn = this.add.container(0, 56);
    const pBg = this.add.graphics();
    pBg.fillStyle(isWin ? 0x2ef29b : 0x29e3ff, 1);
    pBg.fillRoundedRect(-110, -24, 220, 48, 8);
    const pTxt = this.add
      .text(
        0,
        0,
        isWin ? (isFinalLevel ? 'BACK TO MENU' : 'NEXT LEVEL') : 'RETRY LEVEL',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
          color: '#06131f',
        }
      )
      .setOrigin(0.5);
    primaryBtn.add([pBg, pTxt]);
    this.makeInteractiveButton(primaryBtn, 220, 48, () => {
      audio.play('ui_click');
      if (isWin) {
        if (isFinalLevel) {
          this.scene.start('TitleScene');
        } else {
          this.loadLevel(this.levelIndex + 1);
        }
      } else {
        this.loadLevel(this.levelIndex);
      }
    });

    this.modalContainer.add([bg, title, body, primaryBtn]);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollHardwareGamepad(dt);
    this.stepSimulation(dt);
  }

  private syncGameHandleState(): void {
    if (!window.game) return;
    const player = this.getPlayerBody();
    const cratesDocked = this.world.bays.filter((b) => b.occupiedBy !== null).length;

    window.game.state.screen = this.phase === 'failed' ? 'gameover' : 'playing';
    window.game.state.score = this.score;
    window.game.state.lives = this.shotsLeft;
    window.game.state.level = this.levelDef.id;
    window.game.state.totalLevels = LEVELS.length;
    window.game.state.phase = this.phase;
    window.game.state.mode = this.activeMode;
    window.game.state.treads = this.treadsEnabled;
    window.game.state.shotsLeft = this.shotsLeft;
    window.game.state.cratesCollected = cratesDocked;
    window.game.state.totalCrates = this.world.bays.length;
    window.game.state.totalMomentum = Number(this.world.getTotalMomentum().mag.toFixed(3));
    window.game.state.totalKE = Number(this.world.getTotalKE().toFixed(3));
    window.game.state.player = player
      ? {
          x: Math.round(player.x),
          y: Math.round(player.y),
          vx: Number((player.vx / PX_PER_METER).toFixed(2)),
          vy: Number((player.vy / PX_PER_METER).toFixed(2)),
          mass: player.mass,
        }
      : null;
  }

  private registerGameHandle(): void {
    window.game = {
      state: {
        screen: 'playing',
        score: this.score,
        lives: this.shotsLeft,
        level: this.levelDef.id,
        totalLevels: LEVELS.length,
        phase: this.phase,
        mode: this.activeMode,
        treads: this.treadsEnabled,
        shotsLeft: this.shotsLeft,
        cratesCollected: 0,
        totalCrates: this.world.bays.length,
        totalMomentum: 0,
        totalKE: 0,
        player: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(1 / 60);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      setAim: (vx: number, vy: number) => {
        this.aimVec.x = vx;
        this.aimVec.y = vy;
        this.refreshHudVisuals();
      },
      launch: () => this.launchActiveBot(),
      resetLevel: () => this.loadLevel(this.levelIndex),
      loadLevel: (index: number) => this.loadLevel(index),
      setMode: (mode: BumperMode) => this.setMode(mode),
      setTreads: (enabled: boolean) => this.setTreads(enabled),
    };
    this.syncGameHandleState();
  }
}
