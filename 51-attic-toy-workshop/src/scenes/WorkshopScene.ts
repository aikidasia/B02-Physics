import Phaser from 'phaser';
import { SoundManager } from '../audio/SoundManager';
import { BOARD_H, BOARD_W, LEVELS } from '../levels/levels';
import {
  FAN_HALF_WIDTH,
  FAN_RANGE,
  MAGNET_RANGE,
  WorkshopSim,
} from '../physics/WorkshopSim';
import { DEFAULT_SAVE, persistSaveData, registerAutoSave } from '../platform';
import {
  GadgetType,
  LevelDef,
  PlacedGadget,
  SaveData,
  ToolType,
  Vec2,
} from '../types';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
}

interface ChalkSparkle {
  t: number; // 0..1 progress along chalk polyline
  speed: number;
  size: number;
  alpha: number;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

const GADGET_META: Record<
  ToolType,
  { label: string; sprite: string; color: number; shortTip: string }
> = {
  spring: {
    label: 'Spring',
    sprite: 'spring_bumper',
    color: 0xe5a232,
    shortTip: 'Spring Bumper: Fires a strong push when a crate touches it!',
  },
  fan: {
    label: 'Fan',
    sprite: 'wind_fan',
    color: 0x5ca4b8,
    shortTip: 'Wind Fan: Blows a steady push force along its arrow!',
  },
  magnet: {
    label: 'Magnet',
    sprite: 'pull_magnet',
    color: 0xc9423a,
    shortTip: 'Pull Magnet: Pulls nearby crates toward its glowing poles!',
  },
  ramp: {
    label: 'Ramp',
    sprite: 'angled_ramp',
    color: 0xb87a3d,
    shortTip: 'Angled Ramp: Deflects moving crates to change direction!',
  },
  slope: {
    label: 'Slope',
    sprite: 'launch_slope',
    color: 0xd99b26,
    shortTip: 'Sturdy Slope: Launches moving crates into the air over dominoes!',
  },
  chalk: {
    label: 'Chalk',
    sprite: 'toymaker',
    color: 0xf4ebd8,
    shortTip: 'Workshop Chalk: Drag on the floor to draw a glowing path guide!',
  },
};

export class WorkshopScene extends Phaser.Scene {
  private sim!: WorkshopSim;
  private levelIndex = 0;
  private saveData!: SaveData;
  private unsubscribeAutoSave: (() => void) | null = null;

  // Board & scaling
  private boardContainer!: Phaser.GameObjects.Container;
  private boardScale = 1;
  private boardOffsetX = 0;
  private boardOffsetY = 0;

  // Board layers
  private floorImg!: Phaser.GameObjects.Image;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private fieldGraphics!: Phaser.GameObjects.Graphics;
  private chalkGraphics!: Phaser.GameObjects.Graphics;
  private entityLayer!: Phaser.GameObjects.Container;
  private vectorGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private selectionLayer!: Phaser.GameObjects.Container;

  // Display object pools mapped by id
  private padSprites = new Map<string, Phaser.GameObjects.Image>();
  private gadgetSprites = new Map<string, Phaser.GameObjects.Image>();
  private dominoSprites = new Map<string, Phaser.GameObjects.Image>();
  private cogSprites = new Map<string, Phaser.GameObjects.Image>();
  private crateSprites = new Map<string, Phaser.GameObjects.Image>();
  private crateShadows = new Map<string, Phaser.GameObjects.Ellipse>();
  private toymakerSprite!: Phaser.GameObjects.Image;

  // Toy-maker animation state
  private toymakerCheerTimer = 0;
  private toymakerGaspTimer = 0;
  private toymakerTapTimer = 0;

  // Build / interaction state
  private activeTool: ToolType | null = 'spring';
  private selectedGadgetId: string | null = null;
  private draggingGadgetId: string | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private dragMoved = false;

  // Chalk state (1 chalk stick per run/level)
  private chalkPoints: Vec2[] = [];
  private isDrawingChalk = false;
  private chalkSparkles: ChalkSparkle[] = [];

  // Visual particles & dust
  private dustMotes: DustMote[] = [];
  private particles: FloatingParticle[] = [];
  private animTime = 0;
  private simAccumulator = 0;

  // HUD layers
  private topHud!: Phaser.GameObjects.Container;
  private bottomTray!: Phaser.GameObjects.Container;
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private modalLayer!: Phaser.GameObjects.Container;

  // Selection gizmo buttons
  private rotateBtn!: Phaser.GameObjects.Container;
  private removeBtn!: Phaser.GameObjects.Container;
  private selRingGraphics!: Phaser.GameObjects.Graphics;

  constructor() {
    super('WorkshopScene');
  }

  init(data?: { levelId?: number }): void {
    const requestedId = data?.levelId ?? 1;
    const idx = LEVELS.findIndex((l) => l.id === requestedId);
    this.levelIndex = idx >= 0 ? idx : 0;

    this.activeTool = 'spring';
    this.selectedGadgetId = null;
    this.draggingGadgetId = null;
    this.chalkPoints = [];
    this.isDrawingChalk = false;
    this.chalkSparkles = [];
    this.particles = [];
    this.animTime = 0;
    this.simAccumulator = 0;
    this.toymakerCheerTimer = 0;
    this.toymakerGaspTimer = 0;
    this.toymakerTapTimer = 0;
  }

  create(): void {
    this.saveData = this.registry.get('saveData') ?? { ...DEFAULT_SAVE };
    SoundManager.get().setMuted(this.saveData.muted, this);

    this.cameras.main.setBackgroundColor('#2b1a0f');

    // Auto-save hook
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    // Initialize simulation for current level
    this.sim = new WorkshopSim(LEVELS[this.levelIndex]);

    // Build board container and sub-layers
    this.boardContainer = this.add.container(0, 0);
    this.floorImg = this.add
      .image(BOARD_W / 2, BOARD_H / 2, 'attic_floor')
      .setDisplaySize(BOARD_W, BOARD_H);

    this.trackGraphics = this.add.graphics();
    this.chalkGraphics = this.add.graphics();
    this.fieldGraphics = this.add.graphics();
    this.entityLayer = this.add.container(0, 0);
    this.vectorGraphics = this.add.graphics();
    this.fxGraphics = this.add.graphics();
    this.selectionLayer = this.add.container(0, 0);

    this.boardContainer.add([
      this.floorImg,
      this.trackGraphics,
      this.chalkGraphics,
      this.fieldGraphics,
      this.entityLayer,
      this.vectorGraphics,
      this.fxGraphics,
      this.selectionLayer,
    ]);

    this.buildSelectionGizmo();

    // Sunlit dust motes inside board coordinates
    this.dustMotes = [];
    for (let i = 0; i < 22; i++) {
      this.dustMotes.push({
        x: Math.random() * BOARD_W,
        y: Math.random() * BOARD_H,
        r: 1.4 + Math.random() * 2.4,
        vx: 7 + Math.random() * 11,
        vy: -3 - Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // HUD containers (screen-space)
    this.topHud = this.add.container(0, 0);
    this.bottomTray = this.add.container(0, 0);
    this.bannerContainer = this.add.container(0, 0);
    this.modalLayer = this.add.container(0, 0);

    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#fff5e0',
        align: 'center',
      })
      .setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);

    // Populate level entities & HUD
    this.rebuildLevelEntities();
    this.selectFirstAvailableTool();
    this.rebuildHud();
    this.layoutAll(this.scale.width, this.scale.height);

    // Input handlers
    this.setupInput();
    this.setupKeyboard();
    this.registerWindowHandle();

    // Resize listener with clean teardown
    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layoutAll(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });
  }

  private get currentLevel(): LevelDef {
    return LEVELS[this.levelIndex];
  }

  private selectFirstAvailableTool(): void {
    const order: GadgetType[] = ['spring', 'fan', 'magnet', 'ramp', 'slope'];
    for (const t of order) {
      if (t === 'slope' && !this.isSlopeAvailable()) continue;
      if (this.sim.getRemainingInventory(t) > 0) {
        this.activeTool = t;
        return;
      }
    }
    this.activeTool = null;
  }

  private isSlopeAvailable(): boolean {
    return this.saveData.slopeUnlocked || this.currentLevel.id >= 3;
  }

  private buildSelectionGizmo(): void {
    this.selectionLayer.removeAll(true);
    this.selRingGraphics = this.add.graphics();

    // Rotate button
    this.rotateBtn = this.createMiniCircleButton(0, 0, '↻', 0xc98a2e, () => {
      if (this.selectedGadgetId && !this.sim.running) {
        this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
        SoundManager.get().play(this, 'wood_clack', 0.55);
        this.toymakerTapTimer = 0.25;
      }
    });

    // Remove button
    this.removeBtn = this.createMiniCircleButton(0, 0, '✕', 0xb84336, () => {
      if (this.selectedGadgetId && !this.sim.running) {
        const id = this.selectedGadgetId;
        this.sim.removeGadget(id);
        const spr = this.gadgetSprites.get(id);
        if (spr) {
          spr.destroy();
          this.gadgetSprites.delete(id);
        }
        this.selectedGadgetId = null;
        SoundManager.get().play(this, 'ui_click', 0.55);
        this.rebuildBottomTray();
      }
    });

    this.selectionLayer.add([this.selRingGraphics, this.rotateBtn, this.removeBtn]);
    this.selectionLayer.setVisible(false);
  }

  private createMiniCircleButton(
    x: number,
    y: number,
    symbol: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x2b170b, 0.5);
    g.fillCircle(2, 3, 21);
    g.fillStyle(color, 1);
    g.fillCircle(0, 0, 20);
    g.lineStyle(2.5, 0xfff3d6, 1);
    g.strokeCircle(0, 0, 20);

    const txt = this.add
      .text(0, 0, symbol, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '20px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);

    const hit = this.add
      .circle(0, 0, 24, 0x000000, 0)
      .setInteractive({ useHandCursor: true });

    hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      SoundManager.get().unlockAndStartBgm(this);
      onClick();
    });

    c.add([g, txt, hit]);
    return c;
  }

  private rebuildLevelEntities(): void {
    this.entityLayer.removeAll(true);
    this.padSprites.clear();
    this.gadgetSprites.clear();
    this.dominoSprites.clear();
    this.cogSprites.clear();
    this.crateSprites.clear();
    this.crateShadows.clear();

    // 1. Delivery pads
    for (const pad of this.currentLevel.pads) {
      const spr = this.add
        .image(pad.x, pad.y, 'delivery_pad')
        .setDisplaySize(76, 76);
      this.entityLayer.add(spr);
      this.padSprites.set(pad.id, spr);
    }

    // 2. Placed / fixed gadgets
    for (const g of this.sim.gadgets) {
      this.spawnGadgetSprite(g);
    }

    // 3. Dominoes
    for (const dom of this.sim.dominoes) {
      const spr = this.add
        .image(dom.x, dom.y, 'domino')
        .setDisplaySize(38, 38);
      this.entityLayer.add(spr);
      this.dominoSprites.set(dom.id, spr);
    }

    // 4. Spinning Cogs
    for (const cog of this.sim.cogs) {
      const spr = this.add
        .image(cog.x, cog.y, 'cog')
        .setDisplaySize(cog.radius * 2.15, cog.radius * 2.15);
      this.entityLayer.add(spr);
      this.cogSprites.set(cog.id, spr);
    }

    // 5. Crates & shadows
    for (const crate of this.sim.crates) {
      const shadow = this.add.ellipse(crate.x + 4, crate.y + 6, 54, 48, 0x241208, 0.32);
      const spr = this.add
        .image(crate.x, crate.y, 'crate')
        .setDisplaySize(56, 56);
      this.entityLayer.add([shadow, spr]);
      this.crateShadows.set(crate.id, shadow);
      this.crateSprites.set(crate.id, spr);
    }

    // 6. Clockwork Toy-Maker supervising in bottom-left workshop corner
    this.toymakerSprite = this.add
      .image(76, BOARD_H - 72, 'toymaker')
      .setDisplaySize(102, 102);
    this.entityLayer.add(this.toymakerSprite);

    this.drawCogTracks();
    this.setBanner(this.currentLevel.hint, 0x452a18);
  }

  private spawnGadgetSprite(g: PlacedGadget): void {
    const key = GADGET_META[g.type].sprite;
    const size = g.type === 'ramp' || g.type === 'slope' ? 88 : 74;
    const spr = this.add
      .image(g.x, g.y, key)
      .setDisplaySize(size, size)
      .setRotation(g.angle);
    if (g.fixed) {
      spr.setTint(0xd8e8f2);
    }
    this.entityLayer.add(spr);
    // Keep crates & toy-maker above newly placed gadgets
    for (const shadow of this.crateShadows.values()) {
      this.entityLayer.bringToTop(shadow);
    }
    for (const crate of this.crateSprites.values()) {
      this.entityLayer.bringToTop(crate);
    }
    if (this.toymakerSprite) {
      this.entityLayer.bringToTop(this.toymakerSprite);
    }
    this.gadgetSprites.set(g.id, spr);
  }

  private drawCogTracks(): void {
    this.trackGraphics.clear();
    for (const cog of this.sim.cogs) {
      // Recessed dark brass slot track
      this.trackGraphics.lineStyle(16, 0x3b2313, 0.85);
      this.trackGraphics.beginPath();
      this.trackGraphics.moveTo(cog.x1, cog.y1);
      this.trackGraphics.lineTo(cog.x2, cog.y2);
      this.trackGraphics.strokePath();

      this.trackGraphics.lineStyle(8, 0x1e1108, 0.9);
      this.trackGraphics.beginPath();
      this.trackGraphics.moveTo(cog.x1, cog.y1);
      this.trackGraphics.lineTo(cog.x2, cog.y2);
      this.trackGraphics.strokePath();

      // Brass end caps
      this.trackGraphics.fillStyle(0xb87e2e, 1);
      this.trackGraphics.fillCircle(cog.x1, cog.y1, 10);
      this.trackGraphics.fillCircle(cog.x2, cog.y2, 10);
      this.trackGraphics.fillStyle(0x472a15, 1);
      this.trackGraphics.fillCircle(cog.x1, cog.y1, 4);
      this.trackGraphics.fillCircle(cog.x2, cog.y2, 4);
    }
  }

  private screenToBoard(sx: number, sy: number): Vec2 {
    return {
      x: (sx - this.boardOffsetX) / this.boardScale,
      y: (sy - this.boardOffsetY) / this.boardScale,
    };
  }

  private isInsideBoard(bx: number, by: number): boolean {
    return bx >= 24 && bx <= BOARD_W - 24 && by >= 24 && by <= BOARD_H - 24;
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      SoundManager.get().unlockAndStartBgm(this);
      // Ignore clicks handled by UI buttons or modals
      if (this.modalLayer.list.length > 0) return;
      if (currentlyOver.length > 0) return;

      const pt = this.screenToBoard(pointer.x, pointer.y);
      if (!this.isInsideBoard(pt.x, pt.y)) return;

      // Chalk drawing mode (allowed in build mode)
      if (this.activeTool === 'chalk' && !this.sim.running) {
        this.selectedGadgetId = null;
        this.chalkPoints = [{ x: pt.x, y: pt.y }];
        this.isDrawingChalk = true;
        SoundManager.get().play(this, 'chalk_draw', 0.5, 60);
        this.rebuildBottomTray();
        return;
      }

      if (this.sim.running) return;

      // Check if clicking an existing placed gadget
      for (let i = this.sim.gadgets.length - 1; i >= 0; i--) {
        const g = this.sim.gadgets[i];
        if (g.fixed) continue;
        if (Math.hypot(pt.x - g.x, pt.y - g.y) < 38) {
          this.selectedGadgetId = g.id;
          this.draggingGadgetId = g.id;
          this.dragOffsetX = g.x - pt.x;
          this.dragOffsetY = g.y - pt.y;
          this.dragMoved = false;
          SoundManager.get().play(this, 'ui_click', 0.45);
          return;
        }
      }

      // Otherwise, if a gadget tool is selected and has inventory, place it!
      if (this.activeTool && this.activeTool !== 'chalk') {
        const type = this.activeTool;
        if (type === 'slope' && !this.isSlopeAvailable()) {
          this.setBanner('Clear Round 2 to unlock Sturdy Launch Slopes!', 0x6b3a1c);
          return;
        }
        if (this.sim.getRemainingInventory(type) > 0) {
          const placed = this.sim.addGadget(type, pt.x, pt.y, 0);
          if (placed) {
            this.spawnGadgetSprite(placed);
            this.selectedGadgetId = placed.id;
            this.toymakerTapTimer = 0.35;
            this.spawnBurst(placed.x, placed.y, 0xffe29e, 8);
            SoundManager.get().play(this, 'wood_clack', 0.65);
            this.setBanner(
              `${GADGET_META[type].label} placed! Tap ↻ or press R to aim, or drag to move.`,
              0x452a18
            );
            this.rebuildBottomTray();
            return;
          } else {
            this.setBanner('Keep gadgets clear of pads, dominoes, and other gadgets!', 0x7d3622);
            return;
          }
        }
      }

      // Deselect if tapping open floor
      this.selectedGadgetId = null;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown) return;
      const pt = this.screenToBoard(pointer.x, pointer.y);

      if (this.isDrawingChalk) {
        const last = this.chalkPoints[this.chalkPoints.length - 1];
        const clampedX = Math.max(46, Math.min(BOARD_W - 46, pt.x));
        const clampedY = Math.max(46, Math.min(BOARD_H - 46, pt.y));
        if (!last || Math.hypot(clampedX - last.x, clampedY - last.y) >= 10) {
          if (this.chalkPoints.length < 180) {
            this.chalkPoints.push({ x: clampedX, y: clampedY });
            SoundManager.get().play(this, 'chalk_draw', 0.35, 95);
          }
        }
        return;
      }

      if (this.draggingGadgetId && !this.sim.running) {
        const targetX = pt.x + this.dragOffsetX;
        const targetY = pt.y + this.dragOffsetY;
        if (this.sim.moveGadget(this.draggingGadgetId, targetX, targetY)) {
          this.dragMoved = true;
        }
      }
    });

    this.input.on('pointerup', () => {
      if (this.isDrawingChalk) {
        this.isDrawingChalk = false;
        if (this.chalkPoints.length >= 2) {
          this.setBanner('Chalk guide drawn! Stars will sparkle along it when crates settle.', 0x452a18);
        }
      }
      if (this.draggingGadgetId) {
        if (this.dragMoved) {
          SoundManager.get().play(this, 'wood_clack', 0.5);
        }
        this.draggingGadgetId = null;
        this.dragMoved = false;
      }
    });
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-R', () => {
      if (this.selectedGadgetId && !this.sim.running) {
        this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
        SoundManager.get().play(this, 'wood_clack', 0.55);
      }
    });
    kb.on('keydown-Q', () => {
      if (this.selectedGadgetId && !this.sim.running) {
        this.sim.rotateGadget(this.selectedGadgetId, -Math.PI / 4);
        SoundManager.get().play(this, 'wood_clack', 0.55);
      }
    });
    kb.on('keydown-E', () => {
      if (this.selectedGadgetId && !this.sim.running) {
        this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
        SoundManager.get().play(this, 'wood_clack', 0.55);
      }
    });
    kb.on('keydown-DELETE', () => this.deleteSelectedGadget());
    kb.on('keydown-BACKSPACE', () => this.deleteSelectedGadget());
    kb.on('keydown-SPACE', () => {
      if (this.modalLayer.list.length > 0) return;
      this.togglePlayReset();
    });
  }

  private deleteSelectedGadget(): void {
    if (!this.selectedGadgetId || this.sim.running) return;
    const id = this.selectedGadgetId;
    if (this.sim.removeGadget(id)) {
      const spr = this.gadgetSprites.get(id);
      if (spr) {
        spr.destroy();
        this.gadgetSprites.delete(id);
      }
      this.selectedGadgetId = null;
      SoundManager.get().play(this, 'ui_click', 0.5);
      this.rebuildBottomTray();
    }
  }

  public togglePlayReset(): void {
    SoundManager.get().unlockAndStartBgm(this);
    this.modalLayer.removeAll(true);

    if (this.sim.running) {
      // Instant Edit / Reset
      this.sim.resetSimulation();
      this.chalkSparkles = [];
      this.setBanner(this.currentLevel.hint, 0x452a18);
      SoundManager.get().play(this, 'ui_click', 0.55);
    } else {
      // Start physics simulation
      this.selectedGadgetId = null;
      this.sim.start();
      this.toymakerTapTimer = 0.3;
      this.setBanner('Testing contraption! Watch the force arrows in action.', 0x2f5a3c);
      SoundManager.get().play(this, 'wood_clack', 0.6);
    }
    this.rebuildBottomTray();
  }

  private setBanner(message: string, bgColor = 0x452a18): void {
    this.bannerText.setText(message);
    const padX = 20;
    const w = Math.min(this.scale.width - 36, Math.max(260, this.bannerText.width + padX * 2));
    const h = 30;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(bgColor, 0.92);
    this.bannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.bannerBg.lineStyle(2, 0xc98a2e, 0.85);
    this.bannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private rebuildHud(): void {
    this.rebuildTopHud();
    this.rebuildBottomTray();
  }

  private rebuildTopHud(): void {
    this.topHud.removeAll(true);
    const w = this.scale.width;
    const barH = 48;

    const bg = this.add.graphics();
    bg.fillStyle(0x3a2213, 0.96);
    bg.fillRect(0, 0, w, barH);
    bg.lineStyle(2, 0xb87c2a, 0.9);
    bg.lineBetween(0, barH, w, barH);
    this.topHud.add(bg);

    // Leave safe margin on top-left for host Play menu
    const compact = w < 760;
    const leftX = compact ? 64 : 20;

    const roundLabel = this.add
      .text(
        leftX,
        barH / 2,
        `Round ${this.currentLevel.id}/${LEVELS.length}: ${this.currentLevel.name}`,
        {
          fontFamily: '"Spectral", Georgia, serif',
          fontSize: compact ? '17px' : '22px',
          fontStyle: 'bold',
          color: '#fae8c8',
        }
      )
      .setOrigin(0, 0.5);
    this.topHud.add(roundLabel);

    if (!compact) {
      const tagX = leftX + roundLabel.width + 16;
      const tagTxt = this.add
        .text(tagX, barH / 2, this.currentLevel.conceptTag, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '12px',
          color: '#3d2211',
        })
        .setOrigin(0, 0.5);
      const tagBg = this.add.graphics();
      tagBg.fillStyle(0xf2c25b, 1);
      tagBg.fillRoundedRect(tagX - 8, barH / 2 - 11, tagTxt.width + 16, 22, 8);
      this.topHud.add([tagBg, tagTxt]);
    }

    // Right-side utility buttons (44px+ comfortable tap targets)
    const btnGap = 8;
    let cursorX = w - 14;

    const muteBtn = this.createTopBtn(
      cursorX - 46,
      barH / 2,
      92,
      36,
      SoundManager.get().isMuted() ? 'Sound: Off' : 'Sound: On',
      0x5e3a22,
      () => {
        const nextMuted = !SoundManager.get().isMuted();
        SoundManager.get().setMuted(nextMuted, this);
        this.saveData.muted = nextMuted;
        persistSaveData(this.saveData);
        this.rebuildTopHud();
      }
    );
    cursorX -= 92 + btnGap;

    const clearBtn = this.createTopBtn(
      cursorX - 38,
      barH / 2,
      76,
      36,
      'Clear',
      0x7a3b2a,
      () => {
        if (this.sim.running) this.sim.resetSimulation();
        this.sim.clearPlacedGadgets();
        this.chalkPoints = [];
        this.chalkSparkles = [];
        this.selectedGadgetId = null;
        this.rebuildLevelEntities();
        this.rebuildBottomTray();
        SoundManager.get().play(this, 'ui_click', 0.55);
      }
    );
    cursorX -= 76 + btnGap;

    const levelsBtn = this.createTopBtn(
      cursorX - 42,
      barH / 2,
      84,
      36,
      'Rounds',
      0x6b4526,
      () => {
        SoundManager.get().play(this, 'ui_click', 0.55);
        this.openLevelSelectModal();
      }
    );

    this.topHud.add([levelsBtn, clearBtn, muteBtn]);
  }

  private createTopBtn(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    color: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(color, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(1.5, 0xd49c48, 0.9);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const lbl = this.add
      .text(0, 0, text, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '14px',
        color: '#fff4df',
      })
      .setOrigin(0.5);

    const hit = this.add
      .rectangle(0, 0, Math.max(44, w), Math.max(44, h), 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      SoundManager.get().unlockAndStartBgm(this);
      onClick();
    });

    c.add([g, lbl, hit]);
    return c;
  }

  private rebuildBottomTray(): void {
    this.bottomTray.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 450 || w < 780;
    const trayH = compact ? 68 : 80;
    const trayY = h - trayH;

    const bg = this.add.graphics();
    bg.fillStyle(0x3a2213, 0.97);
    bg.fillRect(0, trayY, w, trayH);
    bg.lineStyle(2.5, 0xc2862d, 0.95);
    bg.lineBetween(0, trayY, w, trayY);
    this.bottomTray.add(bg);

    // Tool slots: all gadgets relevant to level + Slope (shows lock if not unlocked yet) + Chalk
    const tools: ToolType[] = ['spring', 'fan', 'magnet', 'ramp', 'slope', 'chalk'];
    const playBtnW = compact ? 116 : 148;
    const availW = w - playBtnW - 32;
    const slotW = Math.min(compact ? 82 : 104, Math.floor((availW - (tools.length - 1) * 8) / tools.length));
    const slotH = compact ? 54 : 62;
    const gap = 8;
    const totalSlotsW = tools.length * slotW + (tools.length - 1) * gap;
    const startX = Math.max(14, (availW - totalSlotsW) / 2 + 10);
    const centerY = trayY + trayH / 2;

    for (let i = 0; i < tools.length; i++) {
      const tool = tools[i];
      const sx = startX + i * (slotW + gap) + slotW / 2;
      const meta = GADGET_META[tool];
      const isSelected = this.activeTool === tool && !this.sim.running;

      const isChalk = tool === 'chalk';
      const isSlopeLocked = tool === 'slope' && !this.isSlopeAvailable();
      const totalForLevel = isChalk ? 1 : (this.currentLevel.inventory[tool] ?? 0);
      const remaining = isChalk
        ? this.chalkPoints.length > 1
          ? 0
          : 1
        : this.sim.getRemainingInventory(tool);
      const disabled = this.sim.running || isSlopeLocked || (!isChalk && totalForLevel === 0);

      const slot = this.add.container(sx, centerY);
      const g = this.add.graphics();
      const fillCol = isSelected ? 0x7b4c24 : disabled ? 0x2c1b10 : 0x52321c;
      g.fillStyle(fillCol, 1);
      g.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
      g.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xffd56b : 0xa36e2c, disabled ? 0.4 : 0.95);
      g.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);

      // Icon
      const iconSize = compact ? 28 : 34;
      const icon = this.add
        .image(0, compact ? -8 : -9, meta.sprite)
        .setDisplaySize(iconSize, iconSize)
        .setAlpha(disabled ? 0.35 : 1);

      // Label
      const lbl = this.add
        .text(0, compact ? 15 : 18, meta.label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '12px' : '13px',
          color: disabled ? '#8d745c' : '#fae8c8',
        })
        .setOrigin(0.5);

      slot.add([g, icon, lbl]);

      // Count or lock badge
      if (isSlopeLocked) {
        const lockTxt = this.add
          .text(slotW / 2 - 6, -slotH / 2 + 6, '🔒', { fontSize: '12px' })
          .setOrigin(1, 0);
        slot.add(lockTxt);
      } else if (isChalk || totalForLevel > 0) {
        const badgeCol = remaining > 0 ? 0xe39e2b : 0x6b5340;
        const badgeBg = this.add.graphics();
        badgeBg.fillStyle(badgeCol, 1);
        badgeBg.fillRoundedRect(slotW / 2 - 26, -slotH / 2 + 4, 22, 18, 6);
        const badgeTxt = this.add
          .text(slotW / 2 - 15, -slotH / 2 + 13, isChalk ? (remaining > 0 ? '1' : '✓') : `${remaining}`, {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: '12px',
            color: '#2b1608',
          })
          .setOrigin(0.5);
        slot.add([badgeBg, badgeTxt]);
      }

      const hit = this.add
        .rectangle(0, 0, Math.max(44, slotW), Math.max(44, slotH), 0x000000, 0)
        .setInteractive({ useHandCursor: !disabled });
      hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        SoundManager.get().unlockAndStartBgm(this);
        if (this.sim.running) return;
        if (isSlopeLocked) {
          this.setBanner('Clear Round 2 to unlock Sturdy Launch Slopes!', 0x6b3a1c);
          SoundManager.get().play(this, 'ui_click', 0.4);
          return;
        }
        if (!isChalk && totalForLevel === 0) {
          this.setBanner(`${meta.label} is not needed in this round.`, 0x5c361e);
          return;
        }
        this.activeTool = tool;
        this.selectedGadgetId = null;
        SoundManager.get().play(this, 'ui_click', 0.55);
        this.setBanner(meta.shortTip, 0x452a18);
        this.rebuildBottomTray();
      });

      slot.add(hit);
      this.bottomTray.add(slot);
    }

    // Play / Edit-Reset button on the right
    const playX = w - playBtnW / 2 - 14;
    const isRunning = this.sim.running;
    const playContainer = this.add.container(playX, centerY);
    const pg = this.add.graphics();
    const fill = isRunning ? 0xc97b24 : 0x37874d;
    const dark = isRunning ? 0x874e12 : 0x225931;
    pg.fillStyle(dark, 1);
    pg.fillRoundedRect(-playBtnW / 2, -slotH / 2 + 3, playBtnW, slotH, 12);
    pg.fillStyle(fill, 1);
    pg.fillRoundedRect(-playBtnW / 2, -slotH / 2, playBtnW, slotH - 3, 12);
    pg.lineStyle(2.5, 0xf7d894, 0.95);
    pg.strokeRoundedRect(-playBtnW / 2 + 2, -slotH / 2 + 2, playBtnW - 4, slotH - 7, 10);

    const playTxt = this.add
      .text(0, -1, isRunning ? '↺ EDIT' : '▶ PLAY', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? '17px' : '20px',
        color: '#fff9eb',
        stroke: '#241409',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const playHit = this.add
      .rectangle(0, 0, Math.max(44, playBtnW), Math.max(44, slotH), 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    playHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.togglePlayReset();
    });

    playContainer.add([pg, playTxt, playHit]);
    this.bottomTray.add(playContainer);
  }

  private openLevelSelectModal(): void {
    this.modalLayer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;

    const backdrop = this.add
      .rectangle(w / 2, h / 2, w, h, 0x180d06, 0.72)
      .setInteractive();
    this.modalLayer.add(backdrop);

    const cardW = Math.min(540, w - 36);
    const cardH = Math.min(350, h - 36);
    const card = this.add.container(w / 2, h / 2);

    const g = this.add.graphics();
    g.fillStyle(0x4b2e1b, 0.98);
    g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
    g.fillStyle(0xf9edd4, 0.98);
    g.fillRoundedRect(-cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 12);
    g.lineStyle(3, 0xc98a2e, 1);
    g.strokeRoundedRect(-cardW / 2 + 3, -cardH / 2 + 3, cardW - 6, cardH - 6, 16);
    card.add(g);

    const heading = this.add
      .text(0, -cardH / 2 + 34, 'Workshop Rounds', {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#3d2211',
      })
      .setOrigin(0.5);
    card.add(heading);

    const rowStartY = -cardH / 2 + 84;
    const rowStep = 44;

    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const unlocked = lvl.id <= this.saveData.unlockedLevel || this.saveData.completedLevels.includes(lvl.id);
      const completed = this.saveData.completedLevels.includes(lvl.id);
      const ry = rowStartY + i * rowStep;
      const rw = cardW - 52;

      const row = this.add.container(0, ry);
      const rg = this.add.graphics();
      const active = i === this.levelIndex;
      rg.fillStyle(active ? 0xe9c987 : unlocked ? 0xefe0c1 : 0xd9cdb8, 1);
      rg.fillRoundedRect(-rw / 2, -18, rw, 36, 9);
      rg.lineStyle(2, active ? 0x9c5a18 : 0xb89c72, 1);
      rg.strokeRoundedRect(-rw / 2, -18, rw, 36, 9);

      const leftText = this.add
        .text(-rw / 2 + 14, 0, `${lvl.id}. ${lvl.name}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '15px',
          color: unlocked ? '#3d2211' : '#857563',
        })
        .setOrigin(0, 0.5);

      const rightText = this.add
        .text(rw / 2 - 14, 0, completed ? '★ Cleared' : unlocked ? lvl.conceptTag : '🔒 Locked', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: completed ? '#b86c14' : unlocked ? '#6b4728' : '#857563',
        })
        .setOrigin(1, 0.5);

      row.add([rg, leftText, rightText]);

      if (unlocked) {
        const hit = this.add
          .rectangle(0, 0, rw, 40, 0x000000, 0)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          pointer.event?.stopPropagation?.();
          SoundManager.get().play(this, 'ui_click', 0.55);
          this.modalLayer.removeAll(true);
          this.loadRound(i);
        });
        row.add(hit);
      }

      card.add(row);
    }

    const closeBtn = this.createTopBtn(0, cardH / 2 - 32, 120, 36, 'Close', 0x6b4526, () => {
      SoundManager.get().play(this, 'ui_click', 0.5);
      this.modalLayer.removeAll(true);
    });
    card.add(closeBtn);

    this.modalLayer.add(card);
  }

  private openVictoryModal(justUnlockedSlope: boolean): void {
    this.modalLayer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;

    const backdrop = this.add
      .rectangle(w / 2, h / 2, w, h, 0x180d06, 0.65)
      .setInteractive();
    this.modalLayer.add(backdrop);

    const cardW = Math.min(500, w - 36);
    const cardH = Math.min(justUnlockedSlope ? 310 : 268, h - 32);
    const card = this.add.container(w / 2, h / 2);

    const g = this.add.graphics();
    g.fillStyle(0x4b2e1b, 0.98);
    g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    g.fillStyle(0xfaf0d8, 0.98);
    g.fillRoundedRect(-cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 14);
    g.lineStyle(3.5, 0xd4962c, 1);
    g.strokeRoundedRect(-cardW / 2 + 3, -cardH / 2 + 3, cardW - 6, cardH - 6, 18);
    card.add(g);

    const stars = this.add
      .text(0, -cardH / 2 + 34, '★  ★  ★', {
        fontFamily: '"Spectral", serif',
        fontSize: '28px',
        color: '#e09922',
      })
      .setOrigin(0.5);

    const isLast = this.levelIndex >= LEVELS.length - 1;
    const title = this.add
      .text(0, -cardH / 2 + 72, isLast ? 'Workshop Mastered!' : 'Delivery Complete!', {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#3d2211',
      })
      .setOrigin(0.5);

    const lesson = this.add
      .text(0, -cardH / 2 + 118, this.currentLevel.victoryLesson, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '15px',
        color: '#5c3c22',
        align: 'center',
        wordWrap: { width: cardW - 64 },
      })
      .setOrigin(0.5);

    card.add([stars, title, lesson]);

    if (justUnlockedSlope) {
      const unlockY = -cardH / 2 + 178;
      const ug = this.add.graphics();
      ug.fillStyle(0xf5d68a, 1);
      ug.fillRoundedRect(-cardW / 2 + 28, unlockY - 22, cardW - 56, 44, 10);
      ug.lineStyle(2, 0xb8751d, 1);
      ug.strokeRoundedRect(-cardW / 2 + 28, unlockY - 22, cardW - 56, 44, 10);

      const uIcon = this.add.image(-cardW / 2 + 56, unlockY, 'launch_slope').setDisplaySize(36, 36);
      const uTxt = this.add
        .text(14, unlockY, 'NEW UNLOCK: Sturdy Launch Slope!', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '15px',
          color: '#4a270b',
        })
        .setOrigin(0.5);
      card.add([ug, uIcon, uTxt]);
    }

    const btnY = cardH / 2 - 42;
    const replayBtn = this.createTopBtn(-86, btnY, 136, 42, '↺ Replay', 0x6b4526, () => {
      SoundManager.get().play(this, 'ui_click', 0.55);
      this.modalLayer.removeAll(true);
      this.sim.resetSimulation();
      this.rebuildBottomTray();
    });

    const nextBtn = this.createTopBtn(
      86,
      btnY,
      152,
      42,
      isLast ? 'Play Round 1' : 'Next Round ▶',
      0x37874d,
      () => {
        SoundManager.get().play(this, 'ui_click', 0.55);
        this.modalLayer.removeAll(true);
        this.loadRound(isLast ? 0 : this.levelIndex + 1);
      }
    );

    card.add([replayBtn, nextBtn]);
    this.modalLayer.add(card);
  }

  public loadRound(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.selectedGadgetId = null;
    this.draggingGadgetId = null;
    this.chalkPoints = [];
    this.chalkSparkles = [];
    this.particles = [];
    this.modalLayer.removeAll(true);

    this.sim.loadLevel(LEVELS[this.levelIndex]);
    this.rebuildLevelEntities();
    this.selectFirstAvailableTool();
    this.rebuildHud();
    this.layoutAll(this.scale.width, this.scale.height);
  }

  private layoutAll(w: number, h: number): void {
    const compact = h < 450 || w < 780;
    const topH = 48;
    const bottomH = compact ? 68 : 80;
    const bannerH = 34;

    const availW = Math.max(200, w - 20);
    const availH = Math.max(160, h - topH - bottomH - bannerH - 10);

    this.boardScale = Math.min(availW / BOARD_W, availH / BOARD_H);
    const scaledW = BOARD_W * this.boardScale;
    const scaledH = BOARD_H * this.boardScale;

    this.boardOffsetX = (w - scaledW) / 2;
    this.boardOffsetY = topH + bannerH + (availH - scaledH) / 2 + 4;

    this.boardContainer.setPosition(this.boardOffsetX, this.boardOffsetY).setScale(this.boardScale);
    this.bannerContainer.setPosition(w / 2, topH + bannerH / 2 + 3);

    this.rebuildTopHud();
    this.rebuildBottomTray();
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.3,
        color,
        size: 3 + Math.random() * 3.5,
      });
    }
  }

  private handleSimEvents(): void {
    const events = this.sim.drainEvents();
    for (const ev of events) {
      switch (ev.type) {
        case 'spring':
          SoundManager.get().play(this, 'spring_boing', 0.72, 120);
          this.spawnBurst(ev.x, ev.y, 0xffd25a, 12);
          break;
        case 'wind':
          SoundManager.get().play(this, 'wind_whoosh', 0.35, 380);
          break;
        case 'magnet':
          SoundManager.get().play(this, 'magnet_hum', 0.32, 360);
          break;
        case 'ramp':
          SoundManager.get().play(this, 'wood_clack', 0.65, 90);
          this.spawnBurst(ev.x, ev.y, 0xf5d6a4, 7);
          break;
        case 'launch':
          SoundManager.get().play(this, 'ramp_launch', 0.72, 150);
          this.spawnBurst(ev.x, ev.y, 0xffe482, 14);
          break;
        case 'cog':
          SoundManager.get().play(this, 'wood_clack', 0.7, 110);
          this.spawnBurst(ev.x, ev.y, 0xe8a748, 9);
          break;
        case 'wall':
          SoundManager.get().play(this, 'wood_clack', 0.42, 110);
          break;
        case 'domino':
          SoundManager.get().play(this, 'domino_clatter', 0.72, 220);
          this.toymakerGaspTimer = 0.85;
          this.setBanner('Oops! Dominoes tumbled — tap ↺ EDIT to reset instantly!', 0x873222);
          break;
        case 'settle':
          SoundManager.get().play(this, 'music_box_chime', 0.8, 120);
          this.toymakerCheerTimer = 1.4;
          this.spawnBurst(ev.x, ev.y, 0xffe67a, 18);
          // Trigger tiny glowing stars sparkling along chalk lines!
          if (this.chalkPoints.length >= 2) {
            for (let i = 0; i < 14; i++) {
              this.chalkSparkles.push({
                t: (i / 14) * 0.6,
                speed: 0.32 + Math.random() * 0.2,
                size: 4 + Math.random() * 3.5,
                alpha: 1,
              });
            }
          }
          break;
        case 'win':
          this.onLevelWin();
          break;
      }
    }
  }

  private onLevelWin(): void {
    SoundManager.get().play(this, 'level_fanfare', 0.85, 200);
    this.toymakerCheerTimer = 2.4;

    const lvl = this.currentLevel;
    if (!this.saveData.completedLevels.includes(lvl.id)) {
      this.saveData.completedLevels.push(lvl.id);
    }
    if (lvl.id < LEVELS.length && this.saveData.unlockedLevel < lvl.id + 1) {
      this.saveData.unlockedLevel = lvl.id + 1;
    }

    let justUnlockedSlope = false;
    if (lvl.unlocksSlopeAfter && !this.saveData.slopeUnlocked) {
      this.saveData.slopeUnlocked = true;
      justUnlockedSlope = true;
    }
    persistSaveData(this.saveData);

    this.time.delayedCall(650, () => {
      if (this.scene.isActive() && this.sim.won) {
        this.openVictoryModal(justUnlockedSlope);
      }
    });
  }

  public stepDeterministic(seconds: number): void {
    const fixedDt = 1 / 60;
    const steps = Math.max(1, Math.round(seconds / fixedDt));
    for (let i = 0; i < steps; i++) {
      this.sim.step(fixedDt);
      this.handleSimEvents();
    }
    this.syncVisuals(fixedDt);
    this.syncWindowState();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animTime += dt;

    // Fixed-timestep physics
    const fixedDt = 1 / 60;
    this.simAccumulator += dt;
    while (this.simAccumulator >= fixedDt) {
      this.sim.step(fixedDt);
      this.handleSimEvents();
      this.simAccumulator -= fixedDt;
    }

    this.syncVisuals(dt);
    this.syncWindowState();
  }

  private syncVisuals(dt: number): void {
    // 1. Update gadget sprites
    for (const g of this.sim.gadgets) {
      const spr = this.gadgetSprites.get(g.id);
      if (!spr) continue;
      spr.setPosition(g.x, g.y).setRotation(g.angle);
      const baseSize = g.type === 'ramp' || g.type === 'slope' ? 88 : 74;
      const kick = g.triggerAnim > 0 ? 1 + Math.sin(g.triggerAnim * Math.PI) * 0.16 : 1;
      spr.setDisplaySize(baseSize * kick, baseSize * kick);
    }

    // 2. Update dominoes
    for (const dom of this.sim.dominoes) {
      const spr = this.dominoSprites.get(dom.id);
      if (!spr) continue;
      spr.setPosition(dom.x, dom.y).setRotation(dom.angle);
      spr.setAlpha(dom.toppled ? 0.78 : 1);
    }

    // 3. Update spinning cogs
    for (const cog of this.sim.cogs) {
      const spr = this.cogSprites.get(cog.id);
      if (!spr) continue;
      spr.setPosition(cog.x, cog.y).setRotation(cog.spinAngle);
    }

    // 4. Update crates & 3D airborne shadow/elevation
    for (const crate of this.sim.crates) {
      const spr = this.crateSprites.get(crate.id);
      const shadow = this.crateShadows.get(crate.id);
      if (!spr || !shadow) continue;

      const liftScale = 1 + crate.z * 0.0048;
      spr
        .setPosition(crate.x, crate.y - crate.z * 0.72)
        .setDisplaySize(56 * liftScale, 56 * liftScale)
        .setRotation(crate.rotation);

      const shadowShrink = Math.max(0.55, 1 - crate.z * 0.0045);
      shadow
        .setPosition(crate.x + 4 + crate.z * 0.18, crate.y + 6 + crate.z * 0.15)
        .setScale(shadowShrink)
        .setAlpha(Math.max(0.14, 0.34 - crate.z * 0.002));
    }

    // 5. Animate clockwork toy-maker
    if (this.toymakerSprite) {
      if (this.toymakerCheerTimer > 0) {
        this.toymakerCheerTimer = Math.max(0, this.toymakerCheerTimer - dt);
        const hop = Math.abs(Math.sin(this.animTime * 10)) * 16;
        this.toymakerSprite.setPosition(76, BOARD_H - 72 - hop);
        this.toymakerSprite.setRotation(Math.sin(this.animTime * 12) * 0.12);
      } else if (this.toymakerGaspTimer > 0) {
        this.toymakerGaspTimer = Math.max(0, this.toymakerGaspTimer - dt);
        this.toymakerSprite.setPosition(
          76 + Math.sin(this.animTime * 28) * 4,
          BOARD_H - 72
        );
        this.toymakerSprite.setRotation(-0.08);
      } else if (this.toymakerTapTimer > 0) {
        this.toymakerTapTimer = Math.max(0, this.toymakerTapTimer - dt);
        this.toymakerSprite.setPosition(76, BOARD_H - 72);
        this.toymakerSprite.setRotation(Math.sin(this.toymakerTapTimer * 18) * 0.14);
      } else {
        this.toymakerSprite.setPosition(
          76,
          BOARD_H - 72 + Math.sin(this.animTime * 2.5) * 3
        );
        this.toymakerSprite.setRotation(Math.sin(this.animTime * 1.6) * 0.03);
      }
    }

    // 6. Draw chalk line & sparkles
    this.drawChalk(dt);

    // 7. Draw gadget force fields, spring golden pulse, and pad aura
    this.drawFields();

    // 8. Draw real-time force vectors on moving crates
    this.drawCrateForceVectors();

    // 9. Update selection gizmo
    this.updateSelectionGizmo();

    // 10. Draw dust motes & burst particles
    this.drawFx(dt);
  }

  private drawChalk(dt: number): void {
    this.chalkGraphics.clear();
    if (this.chalkPoints.length < 2) return;

    // Soft hand-drawn chalk glow + cream line
    this.chalkGraphics.lineStyle(9, 0xfff8e6, 0.22);
    this.chalkGraphics.beginPath();
    this.chalkGraphics.moveTo(this.chalkPoints[0].x, this.chalkPoints[0].y);
    for (let i = 1; i < this.chalkPoints.length; i++) {
      this.chalkGraphics.lineTo(this.chalkPoints[i].x, this.chalkPoints[i].y);
    }
    this.chalkGraphics.strokePath();

    // Dashed chalk strokes
    this.chalkGraphics.lineStyle(4, 0xfff5dc, 0.85);
    for (let i = 0; i < this.chalkPoints.length - 1; i += 2) {
      const a = this.chalkPoints[i];
      const b = this.chalkPoints[i + 1];
      this.chalkGraphics.lineBetween(a.x, a.y, b.x, b.y);
    }

    // Update & draw glowing stars sparkling along chalk lines
    for (let i = this.chalkSparkles.length - 1; i >= 0; i--) {
      const sp = this.chalkSparkles[i];
      sp.t += sp.speed * dt;
      if (sp.t >= 1) {
        this.chalkSparkles.splice(i, 1);
        continue;
      }
      const idxF = sp.t * (this.chalkPoints.length - 1);
      const idx = Math.min(this.chalkPoints.length - 2, Math.floor(idxF));
      const frac = idxF - idx;
      const a = this.chalkPoints[idx];
      const b = this.chalkPoints[idx + 1];
      const px = a.x + (b.x - a.x) * frac;
      const py = a.y + (b.y - a.y) * frac;
      const alpha = Math.sin(sp.t * Math.PI);
      this.drawStar(this.chalkGraphics, px, py, sp.size, 0xfff2a6, alpha);
    }
  }

  private drawStar(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    color: number,
    alpha: number
  ): void {
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const ang = (Math.PI * i) / 4;
      const x = cx + Math.cos(ang) * rad;
      const y = cy + Math.sin(ang) * rad;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();
  }

  private drawFields(): void {
    this.fieldGraphics.clear();

    // Warm delivery pad subtle beacon ring
    for (const pad of this.currentLevel.pads) {
      const settled = this.sim.crates.some((c) => c.settledPadId === pad.id);
      const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.2);
      this.fieldGraphics.lineStyle(
        settled ? 4 : 2.5,
        settled ? 0xffe478 : 0xf5c85b,
        settled ? 0.9 : 0.35 + pulse * 0.28
      );
      this.fieldGraphics.strokeCircle(pad.x, pad.y, settled ? 46 : 42 + pulse * 5);
    }

    // Gadget force fields & crisp directional arrows
    for (const g of this.sim.gadgets) {
      const cos = Math.cos(g.angle);
      const sin = Math.sin(g.angle);

      if (g.type === 'spring') {
        // Warm golden pulse when fully wound!
        if (g.cooldown <= 0) {
          const pulse = 0.5 + 0.5 * Math.sin(g.pulsePhase);
          this.fieldGraphics.fillStyle(0xffd25a, 0.14 + pulse * 0.16);
          this.fieldGraphics.fillCircle(g.x, g.y, 38 + pulse * 7);
          this.fieldGraphics.lineStyle(2.5, 0xffdf7a, 0.55 + pulse * 0.35);
          this.fieldGraphics.strokeCircle(g.x, g.y, 35 + pulse * 5);
        }
        this.drawArrow(
          this.fieldGraphics,
          g.x + cos * 30,
          g.y + sin * 30,
          g.x + cos * 92,
          g.y + sin * 92,
          0xffc94a,
          0x4a290c,
          4.5
        );
      } else if (g.type === 'fan') {
        // Airflow corridor
        const perpX = -sin;
        const perpY = cos;
        const p1x = g.x + cos * 24 + perpX * (FAN_HALF_WIDTH * 0.72);
        const p1y = g.y + sin * 24 + perpY * (FAN_HALF_WIDTH * 0.72);
        const p2x = g.x + cos * 24 - perpX * (FAN_HALF_WIDTH * 0.72);
        const p2y = g.y + sin * 24 - perpY * (FAN_HALF_WIDTH * 0.72);
        const p3x = g.x + cos * FAN_RANGE - perpX * (FAN_HALF_WIDTH * 1.15);
        const p3y = g.y + sin * FAN_RANGE - perpY * (FAN_HALF_WIDTH * 1.15);
        const p4x = g.x + cos * FAN_RANGE + perpX * (FAN_HALF_WIDTH * 1.15);
        const p4y = g.y + sin * FAN_RANGE + perpY * (FAN_HALF_WIDTH * 1.15);

        this.fieldGraphics.fillStyle(0x9be2f2, 0.14);
        this.fieldGraphics.beginPath();
        this.fieldGraphics.moveTo(p1x, p1y);
        this.fieldGraphics.lineTo(p4x, p4y);
        this.fieldGraphics.lineTo(p3x, p3y);
        this.fieldGraphics.lineTo(p2x, p2y);
        this.fieldGraphics.closePath();
        this.fieldGraphics.fillPath();

        // Animated airflow streaks
        const flow = (this.animTime * 1.6) % 1;
        for (let lane = -1; lane <= 1; lane++) {
          const offset = lane * 26;
          for (let seg = 0; seg < 3; seg++) {
            const frac = ((seg / 3) + flow) % 1;
            const d0 = 36 + frac * (FAN_RANGE - 70);
            const d1 = d0 + 34;
            const sx = g.x + cos * d0 + perpX * offset;
            const sy = g.y + sin * d0 + perpY * offset;
            const ex = g.x + cos * d1 + perpX * offset;
            const ey = g.y + sin * d1 + perpY * offset;
            this.fieldGraphics.lineStyle(2.5, 0xd4f7ff, Math.sin(frac * Math.PI) * 0.75);
            this.fieldGraphics.lineBetween(sx, sy, ex, ey);
          }
        }

        // Crisp push arrow
        this.drawArrow(
          this.fieldGraphics,
          g.x + cos * 36,
          g.y + sin * 36,
          g.x + cos * 116,
          g.y + sin * 116,
          0x6fd4eb,
          0x1c4a59,
          4
        );
      } else if (g.type === 'magnet') {
        // Magnetic pull rings pulling inward
        const pullWave = 1 - ((this.animTime * 0.85) % 1);
        const r = 45 + pullWave * (MAGNET_RANGE - 60);
        this.fieldGraphics.lineStyle(2, 0xe85a4f, (1 - pullWave) * 0.45);
        this.fieldGraphics.strokeCircle(g.x, g.y, r);

        this.fieldGraphics.lineStyle(1.5, 0xe85a4f, 0.22);
        this.fieldGraphics.strokeCircle(g.x, g.y, MAGNET_RANGE);

        // Two crisp inward pull arrows in front of poles
        for (const spread of [-0.45, 0.45]) {
          const a = g.angle + spread;
          const ox = g.x + Math.cos(a) * 124;
          const oy = g.y + Math.sin(a) * 124;
          const ix = g.x + Math.cos(a) * 52;
          const iy = g.y + Math.sin(a) * 52;
          this.drawArrow(this.fieldGraphics, ox, oy, ix, iy, 0xf26457, 0x5c1812, 3.5);
        }
      } else if (g.type === 'ramp') {
        // Bounce normal indicators on both sides of angled deflector bar
        const nx = -sin;
        const ny = cos;
        this.drawArrow(
          this.fieldGraphics,
          g.x + nx * 18,
          g.y + ny * 18,
          g.x + nx * 52,
          g.y + ny * 52,
          0xf7d28b,
          0x4a290c,
          3
        );
        this.drawArrow(
          this.fieldGraphics,
          g.x - nx * 18,
          g.y - ny * 18,
          g.x - nx * 52,
          g.y - ny * 52,
          0xf7d28b,
          0x4a290c,
          3
        );
      } else if (g.type === 'slope') {
        // Golden jump arc indicator
        this.drawArrow(
          this.fieldGraphics,
          g.x + cos * 32,
          g.y + sin * 32,
          g.x + cos * 110,
          g.y + sin * 110,
          0xffe169,
          0x593409,
          4.5
        );
      }
    }
  }

  private drawCrateForceVectors(): void {
    this.vectorGraphics.clear();
    if (!this.sim.running) return;

    for (const crate of this.sim.crates) {
      if (crate.settled) continue;
      const cx = crate.x;
      const cy = crate.y - crate.z * 0.72;

      // Subtle motion arrow when crate is gliding across the floor
      const spd = Math.hypot(crate.vx, crate.vy);
      if (spd > 32) {
        const vLen = Math.min(72, 24 + spd * 0.12);
        this.drawArrow(
          this.vectorGraphics,
          cx,
          cy,
          cx + (crate.vx / spd) * vLen,
          cy + (crate.vy / spd) * vLen,
          0xfff6dc,
          0x523118,
          2.5
        );
      }

      // Component force arrows (push = warm amber/cyan, pull = crimson)
      for (const f of crate.forces) {
        const mag = Math.hypot(f.fx, f.fy);
        if (mag < 25) continue;
        const len = Math.min(95, 24 + mag * 0.14);
        const ux = f.fx / mag;
        const uy = f.fy / mag;
        const fill = f.kind === 'pull' ? 0xf26457 : f.kind === 'launch' ? 0xffe46b : 0x6fd4eb;
        const stroke = f.kind === 'pull' ? 0x5c1812 : 0x1c3d4a;
        this.drawArrow(this.vectorGraphics, cx, cy, cx + ux * len, cy + uy * len, fill, stroke, 3.5);
      }

      // Crisp Net Force arrow if multiple or strong forces act
      const netMag = Math.hypot(crate.netFx, crate.netFy);
      if (netMag > 35) {
        const len = Math.min(110, 28 + netMag * 0.15);
        const ux = crate.netFx / netMag;
        const uy = crate.netFy / netMag;
        this.drawArrow(
          this.vectorGraphics,
          cx,
          cy,
          cx + ux * len,
          cy + uy * len,
          0xfff2a8,
          0x4a260a,
          5
        );
      }
    }
  }

  private drawArrow(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    fillColor: number,
    outlineColor: number,
    thickness: number
  ): void {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = 11 + thickness;
    const headSpread = 0.52;

    // Dark warm outline for crisp storybook readability
    g.lineStyle(thickness + 3, outlineColor, 0.85);
    g.lineBetween(x1, y1, x2, y2);

    g.lineStyle(thickness, fillColor, 0.96);
    g.lineBetween(x1, y1, x2, y2);

    const ax = x2 - Math.cos(angle - headSpread) * headLen;
    const ay = y2 - Math.sin(angle - headSpread) * headLen;
    const bx = x2 - Math.cos(angle + headSpread) * headLen;
    const by = y2 - Math.sin(angle + headSpread) * headLen;

    g.fillStyle(fillColor, 0.98);
    g.lineStyle(2, outlineColor, 0.9);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(ax, ay);
    g.lineTo(bx, by);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  private updateSelectionGizmo(): void {
    if (!this.selectedGadgetId || this.sim.running) {
      this.selectionLayer.setVisible(false);
      return;
    }
    const g = this.sim.gadgets.find((item) => item.id === this.selectedGadgetId);
    if (!g) {
      this.selectionLayer.setVisible(false);
      return;
    }

    this.selectionLayer.setVisible(true);
    this.selRingGraphics.clear();
    this.selRingGraphics.lineStyle(3, 0xffe07d, 0.95);
    this.selRingGraphics.strokeCircle(g.x, g.y, 44);

    // Position Rotate & Remove buttons cleanly without going off-board
    const offsetY = g.y < 110 ? 54 : -54;
    this.rotateBtn.setPosition(g.x - 28, g.y + offsetY);
    this.removeBtn.setPosition(g.x + 28, g.y + offsetY);
  }

  private drawFx(dt: number): void {
    this.fxGraphics.clear();

    // Sunlit dust motes
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.phase += dt * 1.9;
      if (m.x > BOARD_W) m.x = 0;
      if (m.y < 0) m.y = BOARD_H;
      const a = 0.18 + 0.25 * (0.5 + 0.5 * Math.sin(m.phase));
      this.fxGraphics.fillStyle(0xfff1c4, a);
      this.fxGraphics.fillCircle(m.x, m.y, m.r);
    }

    // Impact & celebration particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      const alpha = 1 - p.life / p.maxLife;
      this.fxGraphics.fillStyle(p.color, alpha);
      this.fxGraphics.fillCircle(p.x, p.y, p.size * alpha);
    }
  }

  private registerWindowHandle(): void {
    if (!window.game) return;
    window.game.sim = (seconds: number) => {
      this.stepDeterministic(seconds);
    };
    window.game.startLevel = (levelId: number) => {
      const idx = LEVELS.findIndex((l) => l.id === levelId);
      if (idx >= 0) this.loadRound(idx);
    };
    window.game.triggerPlay = () => {
      if (!this.sim.running) this.togglePlayReset();
    };
    window.game.triggerReset = () => {
      if (this.sim.running) this.togglePlayReset();
    };
    window.game.placeGadget = (type: GadgetType, x: number, y: number, angleDeg = 0) => {
      if (this.sim.running) return null;
      const placed = this.sim.addGadget(type, x, y, (angleDeg * Math.PI) / 180);
      if (placed) {
        this.spawnGadgetSprite(placed);
        this.rebuildBottomTray();
        this.syncWindowState();
        return placed.id;
      }
      return null;
    };
    this.syncWindowState();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const settled = this.sim.crates.filter((c) => c.settled).length;
    window.game.state.screen = 'playing';
    window.game.state.mode = this.sim.won
      ? 'won'
      : this.sim.failed
      ? 'failed'
      : this.sim.running
      ? 'running'
      : 'build';
    window.game.state.level = this.currentLevel.id;
    window.game.state.levelName = this.currentLevel.name;
    window.game.state.score = this.saveData.completedLevels.length * 100 + settled * 25;
    window.game.state.lives = this.sim.failed ? 0 : 1;
    window.game.state.cratesSettled = settled;
    window.game.state.totalCrates = this.sim.crates.length;
    window.game.state.dominoesToppled = this.sim.dominoesToppledCount;
    window.game.state.gadgetsPlaced = this.sim.gadgets.filter((g) => !g.fixed).length;
    window.game.state.slopeUnlocked = this.isSlopeAvailable();
    window.game.state.chalkDrawn = this.chalkPoints.length >= 2;
    const firstCrate = this.sim.crates[0];
    window.game.state.player = firstCrate
      ? { x: Math.round(firstCrate.x), y: Math.round(firstCrate.y) }
      : { x: 76, y: BOARD_H - 72 };
  }
}
