import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS, WORLD_HEIGHT, WORLD_WIDTH } from '../levels';
import {
  BridgeLink,
  computeMagneticField,
  computeMagneticForceOnBoat,
  detectMagneticBridges,
  getMagnetPoles,
  MAGNET_HALF_LENGTH,
} from '../physics';
import { emblemRank, getSave, registerAutoSave, setSave } from '../platform';
import { registerSceneHooks, setGlobalGameState } from '../stateBridge';
import {
  BumperDef,
  CrateDef,
  EmblemTier,
  LevelConfig,
  LevelResult,
  MagnetRuntime,
  Vec2,
} from '../types';

interface CrateRuntime extends CrateDef {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  size: number;
  lastClinkTime: number;
}

interface CompassRuntime {
  x: number;
  y: number;
  base: Phaser.GameObjects.Image;
  needleAngle: number;
}

interface BuoyRuntime {
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  activated: boolean;
}

interface FloatingBadge {
  text: Phaser.GameObjects.Text;
  life: number;
  maxLife: number;
}

interface WakePuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export class HarborScene extends Phaser.Scene {
  private level!: LevelConfig;
  private levelId = 1;

  // World display list & Dual Camera (world vs screen-space HUD)
  private worldObjects: Phaser.GameObjects.GameObject[] = [];
  private hudRoot!: Phaser.GameObjects.Container;
  private hudCamera!: Phaser.Cameras.Scene2D.Camera;

  // World layers
  private waterTile!: Phaser.GameObjects.TileSprite;
  private tideGfx!: Phaser.GameObjects.Graphics;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private wakeGfx!: Phaser.GameObjects.Graphics;
  private magnetBarGfx!: Phaser.GameObjects.Graphics;
  private fogOverlay!: Phaser.GameObjects.Graphics;
  private aboveFogGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;

  // Entities
  private magnets: MagnetRuntime[] = [];
  private magnetSprites: Phaser.GameObjects.Image[] = [];
  private magnetLabels: Array<{ n: Phaser.GameObjects.Text; s: Phaser.GameObjects.Text }> = [];
  private crates: CrateRuntime[] = [];
  private bumpers: BumperDef[] = [];
  private compasses: CompassRuntime[] = [];
  private buoys: BuoyRuntime[] = [];
  private goalSprite!: Phaser.GameObjects.Image;
  private goalGlow!: Phaser.GameObjects.Arc;
  private boatSprite!: Phaser.GameObjects.Image;

  // Boat Physics State
  private boatX = 140;
  private boatY = 420;
  private boatVx = 0;
  private boatVy = 0;
  private boatAngle = 0;
  private boatRadius = 22;
  private vaultTimer = 0;

  // Emergency Buoy State
  private checkpoint: Vec2 = { x: 140, y: 420 };
  private buoyPullTimer = 0;
  private buoyPullStart: Vec2 = { x: 0, y: 0 };

  // Gameplay State
  private elapsedSec = 0;
  private fuel = 100;
  private maxFuel = 100;
  private score = 0;
  private fogAlpha = 0;
  private activeBridges: BridgeLink[] = [];
  private activeSpark: { x: number; y: number; pole: 'N' | 'S'; intensity: number } | null = null;
  private completed = false;
  private paused = false;

  // Effects
  private wakes: WakePuff[] = [];
  private wakeSpawnTimer = 0;
  private badges: FloatingBadge[] = [];

  // Input state
  private draggingMagnet: MagnetRuntime | null = null;
  private dragStartWorld: Vec2 = { x: 0, y: 0 };
  private hasDragged = false;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    R: Phaser.Input.Keyboard.Key;
    F: Phaser.Input.Keyboard.Key;
    M: Phaser.Input.Keyboard.Key;
  };

  // HUD references
  private hudLevelText!: Phaser.GameObjects.Text;
  private hudTimeText!: Phaser.GameObjects.Text;
  private hudFuelBar!: Phaser.GameObjects.Rectangle;
  private hudFuelText!: Phaser.GameObjects.Text;
  private hudFogPill!: Phaser.GameObjects.Container;
  private hudCompassNeedleGfx!: Phaser.GameObjects.Graphics;
  private hudCompassPos: Vec2 = { x: 0, y: 0 };
  private hudMuteText!: Phaser.GameObjects.Text;

  private onResizeBound?: () => void;
  private unsubAutoSave?: () => void;

  constructor() {
    super('HarborScene');
  }

  private trackWorld<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    this.worldObjects.push(obj);
    if (this.hudCamera) {
      this.hudCamera.ignore(obj);
    }
    return obj;
  }

  init(data?: { levelId?: number }): void {
    this.levelId = data?.levelId ?? 1;
    this.level = LEVELS.find((l) => l.id === this.levelId) ?? LEVELS[0];
    this.completed = false;
    this.paused = false;
    this.elapsedSec = 0;
    this.fogAlpha = 0;
    this.vaultTimer = 0;
    this.buoyPullTimer = 0;
    this.draggingMagnet = null;
    this.hasDragged = false;
    this.worldObjects = [];
    this.wakes = [];
    this.badges = [];
    this.magnets = [];
    this.magnetSprites = [];
    this.magnetLabels = [];
    this.crates = [];
    this.compasses = [];
    this.buoys = [];
    this.activeBridges = [];
    this.activeSpark = null;

    const save = getSave();
    this.maxFuel = save.upgrades.auxFuelTank ? 135 : 100;
    this.fuel = this.maxFuel;
    this.score = 0;

    this.boatX = this.level.start.x;
    this.boatY = this.level.start.y;
    this.boatVx = 0;
    this.boatVy = 0;
    this.boatAngle = 0;
    this.checkpoint = { x: this.level.start.x, y: this.level.start.y };
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0d2c3a');

    // Dedicated HUD camera at native 1:1 scale
    this.hudCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    this.hudRoot = this.add.container(0, 0).setDepth(200);
    this.cameras.main.ignore(this.hudRoot);

    // 1. Water background
    this.waterTile = this.trackWorld(
      this.add
        .tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, 'harbor_water')
        .setOrigin(0, 0)
        .setTileScale(0.55, 0.55)
        .setDepth(0)
    );

    // 2. Animated tide current arrows & streaks
    this.tideGfx = this.trackWorld(this.add.graphics().setDepth(2));

    // 3. Iron-filing dipole field arcs & bridge streams
    this.fieldGfx = this.trackWorld(this.add.graphics().setDepth(4));

    // 4. Water wakes
    this.wakeGfx = this.trackWorld(this.add.graphics().setDepth(6));

    // 5. Harbor wooden docks / piers
    this.buildDocks();

    // 6. Rubber bumpers
    this.bumpers = this.level.bumpers.map((b) => ({ ...b }));
    for (const b of this.bumpers) {
      const img = this.trackWorld(
        this.add.image(b.x, b.y, 'bumper').setDisplaySize(b.length, 40).setRotation(b.angle).setDepth(10)
      );
      void img;
    }

    // 7. Checkpoint & Emergency Buoys
    for (const bd of this.level.buoys) {
      const sp = this.trackWorld(
        this.add.image(bd.x, bd.y, 'buoy_checkpoint').setScale(0.18).setDepth(12)
      );
      this.buoys.push({
        x: bd.x,
        y: bd.y,
        sprite: sp,
        activated: Boolean(bd.isStart),
      });
    }

    // 8. Goal Lighthouse Dock
    this.goalGlow = this.trackWorld(
      this.add
        .circle(this.level.goal.x, this.level.goal.y, this.level.goalRadius + 10, 0xf7d26a, 0.22)
        .setDepth(13)
    );
    this.goalSprite = this.trackWorld(
      this.add.image(this.level.goal.x, this.level.goal.y, 'lighthouse_dock').setScale(0.42).setDepth(14)
    );

    // 9. Non-Magnetic Aluminum & Plastic Crates
    for (const cd of this.level.crates) {
      const sz = cd.size ?? 54;
      const key = cd.kind === 'aluminum' ? 'crate_aluminum' : 'crate_plastic';
      const sp = this.trackWorld(
        this.add.image(cd.x, cd.y, key).setDisplaySize(sz, sz).setDepth(16)
      );
      this.crates.push({
        ...cd,
        size: sz,
        sprite: sp,
        vx: 0,
        vy: 0,
        lastClinkTime: 0,
      });
    }

    // 10. Interactive Rotatable Bar Magnets (brass pivot mount + crisp rotating painted red/blue bar)
    for (const md of this.level.magnets) {
      const rt: MagnetRuntime = {
        ...md,
        strength: md.strength ?? 1.15,
        radius: md.radius ?? 245,
        targetAngle: md.angle,
        glowIntensity: 0,
      };
      this.magnets.push(rt);

      const sp = this.trackWorld(
        this.add.image(rt.x, rt.y, 'compass_base').setScale(0.35).setTint(0xf2d99b).setDepth(18)
      );
      this.magnetSprites.push(sp);
    }
    this.magnetBarGfx = this.trackWorld(this.add.graphics().setDepth(19));

    // 11. Magnetized Tugboat & Steel Marble
    const save = getSave();
    const boatKey = save.upgrades.alloyHull ? 'tugboat_alloy' : 'tugboat';
    this.boatSprite = this.trackWorld(
      this.add.image(this.boatX, this.boatY, boatKey).setScale(0.28).setDepth(24)
    );

    // 12. Diegetic Harbor Hints (Calm Cove & Level intros)
    for (const h of this.level.hints) {
      const bg = this.trackWorld(this.add.graphics().setDepth(30));
      const txt = this.trackWorld(
        this.add
          .text(h.x, h.y, h.text, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '15px',
            color: '#f8eed6',
            align: 'center',
            wordWrap: { width: h.maxWidth ?? 260 },
          })
          .setOrigin(0.5)
          .setDepth(31)
      );
      const padX = 12;
      const padY = 8;
      bg.fillStyle(0x0b2430, 0.78);
      bg.fillRoundedRect(
        h.x - txt.width / 2 - padX,
        h.y - txt.height / 2 - padY,
        txt.width + padX * 2,
        txt.height + padY * 2,
        10
      );
      bg.lineStyle(1.5, 0xd8a648, 0.85);
      bg.strokeRoundedRect(
        h.x - txt.width / 2 - padX,
        h.y - txt.height / 2 - padY,
        txt.width + padX * 2,
        txt.height + padY * 2,
        10
      );
    }

    // 13. Rolling Fog Bank overlay (sits over water/docks/crates)
    this.fogOverlay = this.trackWorld(this.add.graphics().setDepth(40));

    // 14. Above-Fog Layer: Harbor Compass Needles, Magnet Pole N/S Badges, Magnetic Sparks!
    for (const c of this.level.compasses) {
      const base = this.trackWorld(
        this.add.image(c.x, c.y, 'compass_base').setScale(0.2).setDepth(48)
      );
      this.compasses.push({ x: c.x, y: c.y, base, needleAngle: 0 });
    }

    // N / S pole badges above fog so players can still orient magnets in mist
    for (const rt of this.magnets) {
      const nLbl = this.trackWorld(
        this.add
          .text(rt.x, rt.y, 'N', {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#fff6e8',
            stroke: '#7a190c',
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(52)
      );
      const sLbl = this.trackWorld(
        this.add
          .text(rt.x, rt.y, 'S', {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '13px',
            fontStyle: 'bold',
            color: '#eef6ff',
            stroke: '#0e2d6e',
            strokeThickness: 3,
          })
          .setOrigin(0.5)
          .setDepth(52)
      );
      this.magnetLabels.push({ n: nLbl, s: sLbl });
    }

    this.aboveFogGfx = this.trackWorld(this.add.graphics().setDepth(54));
    this.sparkGfx = this.trackWorld(this.add.graphics().setDepth(56));

    this.buildHUD();
    this.setupInputs();
    this.layout();

    this.onResizeBound = () => this.layout();
    this.scale.on('resize', this.onResizeBound);

    this.unsubAutoSave = registerAutoSave(() => getSave());

    registerSceneHooks({
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = 1 / 60;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderDynamicVisuals();
        this.publishState();
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startLevel: (id: number) => {
        this.scene.start('HarborScene', { levelId: id });
      },
      triggerBuoy: () => {
        this.triggerEmergencyBuoy();
      },
    });

    this.events.once('shutdown', () => {
      if (this.onResizeBound) this.scale.off('resize', this.onResizeBound);
      if (this.unsubAutoSave) this.unsubAutoSave();
      registerSceneHooks({});
    });

    this.renderDynamicVisuals();
    this.publishState();
  }

  private buildDocks(): void {
    const tileSize = 64;
    for (const d of this.level.docks) {
      const cols = Math.max(1, Math.round(d.w / tileSize));
      const rows = Math.max(1, Math.round(d.h / tileSize));
      const cw = d.w / cols;
      const ch = d.h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const img = this.add.image(
            d.x + c * cw + cw / 2,
            d.y + r * ch + ch / 2,
            'dock_pier'
          );
          img.setDisplaySize(cw + 1, ch + 1).setDepth(8);
          this.trackWorld(img);
        }
      }
    }
  }

  private buildHUD(): void {
    this.hudRoot.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 780;
    const margin = compact ? 12 : 16;
    const topLeftOffset = w < 900 ? 54 : 0; // Keep clear of host Play button on phone/narrow viewports

    // 1. Top-Left Plaque: Level Name & Timer
    const leftW = compact ? 205 : 245;
    const leftH = compact ? 44 : 52;
    const leftX = margin + topLeftOffset;
    const leftY = margin;

    const leftBg = this.add.graphics();
    leftBg.fillStyle(0x0b2430, 0.86);
    leftBg.fillRoundedRect(leftX, leftY, leftW, leftH, 10);
    leftBg.lineStyle(2, 0xd8a648, 0.9);
    leftBg.strokeRoundedRect(leftX, leftY, leftW, leftH, 10);

    this.hudLevelText = this.add.text(leftX + 12, leftY + (compact ? 6 : 8), `${this.level.id}. ${this.level.name}`, {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: compact ? '14px' : '16px',
      fontStyle: 'bold',
      color: '#f7ead0',
    });

    this.hudTimeText = this.add.text(leftX + 12, leftY + (compact ? 24 : 28), 'TIME 00:00', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '12px' : '13px',
      color: '#bfe0ea',
    });
    this.hudRoot.add([leftBg, this.hudLevelText, this.hudTimeText]);

    // 2. Top-Center Plaque: Fuel Gauge
    const fuelW = compact ? 170 : 210;
    const fuelH = compact ? 40 : 46;
    const fuelX = w / 2 - fuelW / 2;
    const fuelY = margin;

    const fuelBg = this.add.graphics();
    fuelBg.fillStyle(0x0b2430, 0.86);
    fuelBg.fillRoundedRect(fuelX, fuelY, fuelW, fuelH, 10);
    fuelBg.lineStyle(2, 0xd8a648, 0.9);
    fuelBg.strokeRoundedRect(fuelX, fuelY, fuelW, fuelH, 10);

    this.hudFuelText = this.add.text(fuelX + 10, fuelY + 5, 'FUEL 100%', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '12px' : '13px',
      color: '#f7ead0',
    });

    const barTrack = this.add
      .rectangle(fuelX + 10, fuelY + fuelH - 13, fuelW - 20, 10, 0x183c4c)
      .setOrigin(0, 0.5);
    this.hudFuelBar = this.add
      .rectangle(fuelX + 10, fuelY + fuelH - 13, fuelW - 20, 10, 0xf2b84b)
      .setOrigin(0, 0.5);
    this.hudRoot.add([fuelBg, this.hudFuelText, barTrack, this.hudFuelBar]);

    // Fog Alert Pill below Fuel Gauge
    const fogPillBg = this.add.graphics();
    fogPillBg.fillStyle(0x163c4d, 0.92);
    fogPillBg.fillRoundedRect(-96, -14, 192, 28, 14);
    fogPillBg.lineStyle(1.5, 0x8ad5ec, 0.9);
    fogPillBg.strokeRoundedRect(-96, -14, 192, 28, 14);
    const fogPillTxt = this.add.text(0, 0, 'FOG BANK — USE COMPASS', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '12px',
      color: '#d9f4fc',
    }).setOrigin(0.5);
    this.hudFogPill = this.add.container(w / 2, fuelY + fuelH + 20, [fogPillBg, fogPillTxt]);
    this.hudFogPill.setAlpha(0);
    this.hudRoot.add(this.hudFogPill);

    // 3. Top-Right: HUD Compass + Restart + Mute buttons
    const btnSz = compact ? 44 : 46;
    const muteX = w - margin - btnSz / 2;
    const resetX = muteX - btnSz - 8;
    const btnY = margin + btnSz / 2;

    const makeIconBtn = (cx: number, cy: number, label: string, onTap: () => void) => {
      const g = this.add.graphics();
      const draw = (hov: boolean) => {
        g.clear();
        g.fillStyle(hov ? 0x1a4e63 : 0x0b2430, 0.88);
        g.fillRoundedRect(-btnSz / 2, -btnSz / 2, btnSz, btnSz, 10);
        g.lineStyle(2, 0xd8a648, 0.9);
        g.strokeRoundedRect(-btnSz / 2, -btnSz / 2, btnSz, btnSz, 10);
      };
      draw(false);
      const t = this.add.text(0, 0, label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '15px' : '17px',
        color: '#f7ead0',
      }).setOrigin(0.5);
      const c = this.add.container(cx, cy, [g, t]);
      c.setSize(btnSz, btnSz);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => draw(true));
      c.on('pointerout', () => draw(false));
      c.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event.stopPropagation();
        audio.unlockAndPlayBgm();
        audio.playClick();
        onTap();
      });
      this.hudRoot.add(c);
      return t;
    };

    this.hudMuteText = makeIconBtn(muteX, btnY, audio.isMuted() ? '🔇' : '🔊', () => {
      const m = audio.toggleMute();
      this.hudMuteText.setText(m ? '🔇' : '🔊');
    });

    makeIconBtn(resetX, btnY, '↻', () => {
      this.scene.restart({ levelId: this.levelId });
    });

    // Live HUD Compass next to Restart button
    const compX = resetX - btnSz - 12;
    const compY = btnY;
    this.hudCompassPos = { x: compX, y: compY };
    const hudCompBase = this.add.image(compX, compY, 'compass_base').setScale(compact ? 0.19 : 0.21);
    this.hudCompassNeedleGfx = this.add.graphics();
    this.hudRoot.add([hudCompBase, this.hudCompassNeedleGfx]);

    // 4. Bottom-Left: Compact Polarity Legend (clear of bottom corners)
    const legW = compact ? 226 : 265;
    const legH = 34;
    const legX = margin;
    const legY = h - margin - legH;
    const legBg = this.add.graphics();
    legBg.fillStyle(0x0b2430, 0.82);
    legBg.fillRoundedRect(legX, legY, legW, legH, 8);
    legBg.lineStyle(1.5, 0x6ea8bc, 0.7);
    legBg.strokeRoundedRect(legX, legY, legW, legH, 8);

    const alloyTag = getSave().upgrades.alloyHull ? ' • ALLOY ✓' : '';
    const legTxt = this.add.text(
      legX + 10,
      legY + legH / 2,
      `BLUE (S) Pull • RED (N) Push${alloyTag}`,
      {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '13px',
        color: '#e5f2f7',
      }
    ).setOrigin(0, 0.5);
    this.hudRoot.add([legBg, legTxt]);

    // 5. Bottom-Right: Spring-Loaded Emergency Buoy Button
    const buoyW = compact ? 116 : 138;
    const buoyH = 46;
    const buoyX = w - margin - buoyW / 2;
    const buoyY = h - margin - buoyH / 2;

    const buoyBg = this.add.graphics();
    const drawBuoyBtn = (hov: boolean) => {
      buoyBg.clear();
      buoyBg.fillStyle(hov ? 0xde533a : 0xc13e28, 0.94);
      buoyBg.fillRoundedRect(-buoyW / 2, -buoyH / 2, buoyW, buoyH, 12);
      buoyBg.lineStyle(2.5, 0xf6d379, 1);
      buoyBg.strokeRoundedRect(-buoyW / 2, -buoyH / 2, buoyW, buoyH, 12);
    };
    drawBuoyBtn(false);

    const buoyIcon = this.add.image(-buoyW / 2 + 22, 0, 'buoy_checkpoint').setScale(0.11);
    const buoyTxt = this.add.text(12, 0, compact ? 'BUOY' : 'BUOY [SPC]', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: compact ? '14px' : '15px',
      fontStyle: 'bold',
      color: '#fff8e7',
    }).setOrigin(0.5);

    const buoyBtn = this.add.container(buoyX, buoyY, [buoyBg, buoyIcon, buoyTxt]);
    buoyBtn.setSize(buoyW, buoyH);
    buoyBtn.setInteractive({ useHandCursor: true });
    buoyBtn.on('pointerover', () => drawBuoyBtn(true));
    buoyBtn.on('pointerout', () => drawBuoyBtn(false));
    buoyBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      audio.unlockAndPlayBgm();
      this.triggerEmergencyBuoy();
    });
    this.hudRoot.add(buoyBtn);
  }

  private setupInputs(): void {
    this.input.mouse?.disableContextMenu();

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audio.unlockAndPlayBgm();
      if (this.completed || this.paused) return;

      // Convert screen pointer to world coordinates via main camera
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);

      // Find nearest magnet within grab radius
      let closest: MagnetRuntime | null = null;
      let bestDist = 74;
      for (const m of this.magnets) {
        if (m.locked) continue;
        const d = Math.hypot(worldPt.x - m.x, worldPt.y - m.y);
        if (d < bestDist) {
          bestDist = d;
          closest = m;
        }
      }

      if (closest) {
        if (pointer.rightButtonDown()) {
          closest.targetAngle += Math.PI;
          audio.playFlip();
          this.spawnBadge(closest.x, closest.y - 42, 'FLIP!', '#ffd875');
          return;
        }
        this.draggingMagnet = closest;
        this.dragStartWorld = { x: worldPt.x, y: worldPt.y };
        this.hasDragged = false;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingMagnet || !pointer.isDown) return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const moved = Math.hypot(
        worldPt.x - this.dragStartWorld.x,
        worldPt.y - this.dragStartWorld.y
      );
      if (moved > 10) {
        this.hasDragged = true;
        this.draggingMagnet.targetAngle = Math.atan2(
          worldPt.y - this.draggingMagnet.y,
          worldPt.x - this.draggingMagnet.x
        );
        audio.playRotate();
      }
    });

    this.input.on('pointerup', () => {
      if (this.draggingMagnet && !this.hasDragged) {
        // Quick click/tap flips polarity 180 degrees!
        this.draggingMagnet.targetAngle += Math.PI;
        audio.playFlip();
        this.spawnBadge(this.draggingMagnet.x, this.draggingMagnet.y - 42, 'FLIP!', '#ffd875');
      }
      this.draggingMagnet = null;
      this.hasDragged = false;
    });

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        R: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        F: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F),
        M: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      this.keys.SPACE.on('down', () => {
        audio.unlockAndPlayBgm();
        this.triggerEmergencyBuoy();
      });
      this.keys.R.on('down', () => {
        this.scene.restart({ levelId: this.levelId });
      });
      this.keys.M.on('down', () => {
        const m = audio.toggleMute();
        if (this.hudMuteText) this.hudMuteText.setText(m ? '🔇' : '🔊');
      });
      this.keys.F.on('down', () => {
        audio.unlockAndPlayBgm();
        this.flipNearestMagnet();
      });
    }
  }

  private flipNearestMagnet(): void {
    let best: MagnetRuntime | null = null;
    let bestD = Infinity;
    for (const m of this.magnets) {
      if (m.locked) continue;
      const d = Math.hypot(m.x - this.boatX, m.y - this.boatY);
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    if (best) {
      best.targetAngle += Math.PI;
      audio.playFlip();
      this.spawnBadge(best.x, best.y - 42, 'FLIP!', '#ffd875');
    }
  }

  public triggerEmergencyBuoy(): void {
    if (this.completed || this.buoyPullTimer > 0) return;
    this.buoyPullTimer = 0.45;
    this.buoyPullStart = { x: this.boatX, y: this.boatY };
    this.boatVx = 0;
    this.boatVy = 0;
    audio.playBuoy();
    this.spawnBadge(this.checkpoint.x, this.checkpoint.y - 34, 'SPRING BUOY!', '#ffdf80');
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
    this.cameras.main.setViewport(0, 0, w, h);
    this.cameras.main.setZoom(zoom);
    this.cameras.main.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);

    if (this.hudCamera) {
      this.hudCamera.setViewport(0, 0, w, h);
      this.hudCamera.setZoom(1);
      this.hudCamera.setScroll(0, 0);
    }

    this.buildHUD();
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.renderDynamicVisuals();
    this.publishState();
  }

  private stepSimulation(dt: number): void {
    if (this.completed) return;

    this.elapsedSec += dt;
    this.waterTile.tilePositionX += dt * 11;
    this.waterTile.tilePositionY += dt * 5;

    const save = getSave();
    const coilBonus = save.upgrades.highTorqueCoil ? 1.25 : 1.0;

    // 1. Smoothly rotate magnets toward target angles
    for (let i = 0; i < this.magnets.length; i++) {
      const m = this.magnets[i];
      const diff = Phaser.Math.Angle.Wrap(m.targetAngle - m.angle);
      m.angle += diff * Math.min(1, dt * 14);
    }

    // 2. Detect opposite-pole bridges
    this.activeBridges = detectMagneticBridges(this.magnets, coilBonus);

    // 3. Rolling Fog Bank cycle (Levels 3 & 4)
    if (this.level.hasFog) {
      const interval = this.level.fogIntervalSec ?? 11;
      const duration = this.level.fogDurationSec ?? 5.5;
      const cycle = this.elapsedSec % (interval + duration);
      const targetFog = cycle > interval ? 0.85 : 0;
      this.fogAlpha += (targetFog - this.fogAlpha) * Math.min(1, dt * 2.2);
    } else {
      this.fogAlpha = 0;
    }

    // 4. Emergency Buoy Spring Return
    if (this.buoyPullTimer > 0) {
      this.buoyPullTimer = Math.max(0, this.buoyPullTimer - dt);
      const t = 1 - this.buoyPullTimer / 0.45;
      // Elastic ease-out spring curve
      const ease = 1 - Math.pow(1 - t, 3);
      this.boatX = Phaser.Math.Linear(this.buoyPullStart.x, this.checkpoint.x, ease);
      this.boatY = Phaser.Math.Linear(this.buoyPullStart.y, this.checkpoint.y, ease);
      this.boatVx = 0;
      this.boatVy = 0;
      this.boatSprite.setPosition(this.boatX, this.boatY);
      return;
    }

    // 5. Magnetic Dipole Forces on Boat / Steel Marble
    const magRes = computeMagneticForceOnBoat(
      this.boatX,
      this.boatY,
      this.magnets,
      this.activeBridges,
      coilBonus
    );
    this.activeSpark = magRes.sparkSource;
    if (this.activeSpark && this.activeSpark.intensity > 0.45) {
      audio.playSpark();
    }

    let ax = magRes.fx;
    let ay = magRes.fy;

    // 6. Tide Current Forces
    for (const tz of this.level.tideZones) {
      if (
        this.boatX >= tz.x &&
        this.boatX <= tz.x + tz.w &&
        this.boatY >= tz.y &&
        this.boatY <= tz.y + tz.h
      ) {
        ax += tz.fx;
        ay += tz.fy;
        audio.playTide();
      }
    }

    // 7. Player Thruster Nudges (Keyboard WASD / Arrows or Hardware Gamepad)
    let inputX = 0;
    let inputY = 0;
    if (this.cursors?.left.isDown || this.keys?.A.isDown) inputX -= 1;
    if (this.cursors?.right.isDown || this.keys?.D.isDown) inputX += 1;
    if (this.cursors?.up.isDown || this.keys?.W.isDown) inputY -= 1;
    if (this.cursors?.down.isDown || this.keys?.S.isDown) inputY += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.22) inputX += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.22) inputY += pad.axes[1];
      if (pad.buttons[0]?.pressed) this.triggerEmergencyBuoy();
    }

    if ((inputX !== 0 || inputY !== 0) && this.fuel > 0) {
      const len = Math.hypot(inputX, inputY);
      const nx = inputX / len;
      const ny = inputY / len;
      const thrust = 195;
      ax += nx * thrust;
      ay += ny * thrust;
      this.fuel = Math.max(0, this.fuel - dt * 15);
    }

    // Integrate boat velocity with smooth water drag
    this.boatVx += ax * dt;
    this.boatVy += ay * dt;
    const drag = Math.exp(-1.55 * dt);
    this.boatVx *= drag;
    this.boatVy *= drag;

    // Clamp top speed
    const speed = Math.hypot(this.boatVx, this.boatVy);
    const maxSpeed = 320;
    if (speed > maxSpeed) {
      this.boatVx = (this.boatVx / speed) * maxSpeed;
      this.boatVy = (this.boatVy / speed) * maxSpeed;
    }

    this.boatX += this.boatVx * dt;
    this.boatY += this.boatVy * dt;

    // Smoothly orient tugboat toward movement velocity
    if (speed > 16) {
      const desiredAngle = Math.atan2(this.boatVy, this.boatVx);
      const diff = Phaser.Math.Angle.Wrap(desiredAngle - this.boatAngle);
      this.boatAngle += diff * Math.min(1, dt * 8);
    }

    // Vault timer decay (for hopping over rubber bumpers)
    if (this.vaultTimer > 0) {
      this.vaultTimer = Math.max(0, this.vaultTimer - dt);
    }

    // 8. Collisions: Docks, Magnets, Crates, Bumpers
    this.resolveDockCollisions();
    this.resolveMagnetCollisions();
    this.resolveCrateCollisions(dt, save.upgrades.alloyHull);
    this.resolveBumperCollisions(magRes.repelImpulse);

    // Keep inside world bounds
    this.boatX = Phaser.Math.Clamp(this.boatX, 58, WORLD_WIDTH - 58);
    this.boatY = Phaser.Math.Clamp(this.boatY, 82, WORLD_HEIGHT - 74);

    // Update boat sprite transform (slight scale pop when vaulting over a bumper!)
    const vaultScale = this.vaultTimer > 0 ? 1 + Math.sin((this.vaultTimer / 0.36) * Math.PI) * 0.24 : 1;
    this.boatSprite.setPosition(this.boatX, this.boatY);
    this.boatSprite.setRotation(this.boatAngle);
    this.boatSprite.setScale(0.28 * vaultScale);

    // 9. Checkpoint Buoy Activation
    for (const b of this.buoys) {
      if (!b.activated && Math.hypot(this.boatX - b.x, this.boatY - b.y) < 52) {
        b.activated = true;
        this.checkpoint = { x: b.x, y: b.y };
        audio.playFlip();
        this.spawnBadge(b.x, b.y - 34, 'CHECKPOINT!', '#8ef5c2');
      }
    }

    // 10. Compass Needle Deflection toward local magnetic field B(x, y)
    for (const c of this.compasses) {
      const bVec = computeMagneticField(c.x, c.y, this.magnets, coilBonus);
      const mag = Math.hypot(bVec.x, bVec.y);
      const targetAngle = mag > 0.02 ? Math.atan2(bVec.y, bVec.x) : -Math.PI / 2;
      const diff = Phaser.Math.Angle.Wrap(targetAngle - c.needleAngle);
      c.needleAngle += diff * Math.min(1, dt * 9);
    }

    // 11. Water Wakes & Floating Badges
    this.wakeSpawnTimer += dt;
    if (speed > 26 && this.wakeSpawnTimer > 0.08) {
      this.wakeSpawnTimer = 0;
      const sternX = this.boatX - Math.cos(this.boatAngle) * 24;
      const sternY = this.boatY - Math.sin(this.boatAngle) * 24;
      this.wakes.push({ x: sternX, y: sternY, r: 5, alpha: 0.55 });
    }
    for (let i = this.wakes.length - 1; i >= 0; i--) {
      this.wakes[i].r += dt * 24;
      this.wakes[i].alpha -= dt * 0.6;
      if (this.wakes[i].alpha <= 0) this.wakes.splice(i, 1);
    }

    for (let i = this.badges.length - 1; i >= 0; i--) {
      const bg = this.badges[i];
      bg.life -= dt;
      bg.text.y -= dt * 26;
      bg.text.setAlpha(Math.max(0, bg.life / bg.maxLife));
      if (bg.life <= 0) {
        bg.text.destroy();
        this.badges.splice(i, 1);
      }
    }

    // 12. Check Goal Lighthouse Arrival!
    const distGoal = Math.hypot(this.boatX - this.level.goal.x, this.boatY - this.level.goal.y);
    if (distGoal <= this.level.goalRadius + 16) {
      this.handleLevelComplete();
    }
  }

  private resolveDockCollisions(): void {
    const r = this.boatRadius;
    for (const d of this.level.docks) {
      const cx = Phaser.Math.Clamp(this.boatX, d.x, d.x + d.w);
      const cy = Phaser.Math.Clamp(this.boatY, d.y, d.y + d.h);
      const dx = this.boatX - cx;
      const dy = this.boatY - cy;
      const distSq = dx * dx + dy * dy;
      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;
        this.boatX = cx + nx * r;
        this.boatY = cy + ny * r;
        const vn = this.boatVx * nx + this.boatVy * ny;
        if (vn < 0) {
          this.boatVx -= 1.45 * vn * nx;
          this.boatVy -= 1.45 * vn * ny;
        }
      }
    }
  }

  private resolveMagnetCollisions(): void {
    const minDist = this.boatRadius + 30;
    for (const m of this.magnets) {
      const dx = this.boatX - m.x;
      const dy = this.boatY - m.y;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist && dist > 0.001) {
        const nx = dx / dist;
        const ny = dy / dist;
        this.boatX = m.x + nx * minDist;
        this.boatY = m.y + ny * minDist;
        const vn = this.boatVx * nx + this.boatVy * ny;
        if (vn < 0) {
          this.boatVx -= 1.3 * vn * nx;
          this.boatVy -= 1.3 * vn * ny;
        }
      }
    }
  }

  private resolveCrateCollisions(dt: number, hasAlloyHull: boolean): void {
    const r = this.boatRadius;
    const now = this.elapsedSec;
    for (const c of this.crates) {
      // Crates gently damp if shoved by Alloy Hull
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= Math.exp(-5.0 * dt);
      c.vy *= Math.exp(-5.0 * dt);
      c.x = Phaser.Math.Clamp(c.x, 75, WORLD_WIDTH - 75);
      c.y = Phaser.Math.Clamp(c.y, 95, WORLD_HEIGHT - 90);
      c.sprite.setPosition(c.x, c.y);

      const half = c.size * 0.46;
      const cx = Phaser.Math.Clamp(this.boatX, c.x - half, c.x + half);
      const cy = Phaser.Math.Clamp(this.boatY, c.y - half, c.y + half);
      const dx = this.boatX - cx;
      const dy = this.boatY - cy;
      const distSq = dx * dx + dy * dy;

      if (distSq < r * r) {
        const dist = Math.sqrt(distSq) || 0.001;
        const nx = dx / dist;
        const ny = dy / dist;

        if (hasAlloyHull && c.kind === 'aluminum' && c.breakableByAlloy) {
          // Alloy Hull Plating smoothly shoves aluminum crates out of the way!
          c.vx -= nx * 170;
          c.vy -= ny * 170;
          this.boatX = cx + nx * (r * 0.85);
          this.boatY = cy + ny * (r * 0.85);
          if (now - c.lastClinkTime > 0.7) {
            c.lastClinkTime = now;
            audio.playCrate();
            this.spawnBadge(c.x, c.y - 32, 'Alloy Slip!', '#9be9ff');
          }
        } else {
          // Solid non-magnetic roadblock
          this.boatX = cx + nx * r;
          this.boatY = cy + ny * r;
          const vn = this.boatVx * nx + this.boatVy * ny;
          if (vn < 0) {
            this.boatVx -= 1.55 * vn * nx;
            this.boatVy -= 1.55 * vn * ny;
          }
          if (now - c.lastClinkTime > 0.85) {
            c.lastClinkTime = now;
            audio.playCrate();
            this.spawnBadge(
              c.x,
              c.y - 32,
              c.kind === 'aluminum' ? 'Aluminum (Non-Magnetic)' : 'Plastic (Non-Magnetic)',
              '#e8eef2'
            );
          }
        }
      }
    }
  }

  private resolveBumperCollisions(repelImpulse: number): void {
    const r = this.boatRadius;
    const speed = Math.hypot(this.boatVx, this.boatVy);

    for (const b of this.bumpers) {
      // Transform boat position into bumper local space
      const cos = Math.cos(-b.angle);
      const sin = Math.sin(-b.angle);
      const relX = this.boatX - b.x;
      const relY = this.boatY - b.y;
      const lx = relX * cos - relY * sin;
      const ly = relX * sin + relY * cos;

      const halfW = b.length * 0.46;
      const halfH = 16;
      const cx = Phaser.Math.Clamp(lx, -halfW, halfW);
      const cy = Phaser.Math.Clamp(ly, -halfH, halfH);
      const dx = lx - cx;
      const dy = ly - cy;
      const distSq = dx * dx + dy * dy;

      if (distSq < r * r) {
        const hopThreshold = b.hopSpeed ?? 115;
        // If repelled briskly by a flipped North pole (or already vaulting), hop cleanly over the bumper!
        if (this.vaultTimer > 0 || speed >= hopThreshold || repelImpulse > 0.35) {
          if (this.vaultTimer <= 0) {
            this.vaultTimer = 0.36;
            // Give a small forward boost across the bumper
            if (speed > 10) {
              this.boatVx *= 1.18;
              this.boatVy *= 1.18;
            }
            audio.playBumper();
            this.spawnBadge(b.x, b.y - 34, 'VAULT!', '#ffd875');
          }
          continue;
        }

        // Otherwise, rubber bumper bounces slow drift back
        const dist = Math.sqrt(distSq) || 0.001;
        const lnx = dx / dist;
        const lny = dy / dist;
        const pushX = cx + lnx * r;
        const pushY = cy + lny * r;

        // Transform back to world space
        const wCos = Math.cos(b.angle);
        const wSin = Math.sin(b.angle);
        this.boatX = b.x + pushX * wCos - pushY * wSin;
        this.boatY = b.y + pushX * wSin + pushY * wCos;

        const wnx = lnx * wCos - lny * wSin;
        const wny = lnx * wSin + lny * wCos;
        const vn = this.boatVx * wnx + this.boatVy * wny;
        if (vn < 0) {
          this.boatVx -= 1.75 * vn * wnx;
          this.boatVy -= 1.75 * vn * wny;
        }
        audio.playBumper();
      }
    }
  }

  private handleLevelComplete(): void {
    if (this.completed) return;
    this.completed = true;
    audio.playVictory();

    const fuelPct = (this.fuel / Math.max(1, this.maxFuel)) * 100;
    let emblem: EmblemTier = 'bronze';
    if (this.elapsedSec <= this.level.parTimeGold && fuelPct >= this.level.parFuelGold) {
      emblem = 'gold';
    } else if (this.elapsedSec <= this.level.parTimeSilver && fuelPct >= this.level.parFuelSilver) {
      emblem = 'silver';
    }

    const tokensEarned = emblem === 'gold' ? 3 : emblem === 'silver' ? 2 : 1;
    const timeBonus = Math.max(0, Math.round((65 - this.elapsedSec) * 18));
    const fuelBonus = Math.round(fuelPct * 8);
    const emblemBonus = emblem === 'gold' ? 500 : emblem === 'silver' ? 300 : 150;
    this.score = timeBonus + fuelBonus + emblemBonus;

    // Persist progression & salvage tokens
    const save = getSave();
    const prevBest = save.bestEmblems[this.level.id] ?? 'none';
    const nextEmblem = emblemRank(emblem) > emblemRank(prevBest) ? emblem : prevBest;
    const nextUnlocked = Math.min(LEVELS.length, Math.max(save.unlockedLevel, this.level.id + 1));
    const prevScore = save.bestScores[this.level.id] ?? 0;

    setSave({
      ...save,
      unlockedLevel: nextUnlocked,
      tokens: save.tokens + tokensEarned,
      bestEmblems: { ...save.bestEmblems, [this.level.id]: nextEmblem },
      bestScores: { ...save.bestScores, [this.level.id]: Math.max(prevScore, this.score) },
    });

    const result: LevelResult = {
      levelId: this.level.id,
      levelName: this.level.name,
      timeSec: this.elapsedSec,
      fuelRemaining: this.fuel,
      maxFuel: this.maxFuel,
      emblem,
      tokensEarned,
      score: this.score,
    };

    this.time.delayedCall(450, () => {
      this.scene.start('OutfittingScene', { result });
    });
  }

  private spawnBadge(x: number, y: number, label: string, color: string): void {
    const txt = this.trackWorld(
      this.add.text(x, y, label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color,
        stroke: '#071821',
        strokeThickness: 3,
      }).setOrigin(0.5).setDepth(60)
    );
    this.badges.push({ text: txt, life: 1.05, maxLife: 1.05 });
  }

  private renderDynamicVisuals(): void {
    const save = getSave();
    const coilBonus = save.upgrades.highTorqueCoil ? 1.25 : 1.0;

    // 1. Animated Tide Current Zones
    this.tideGfx.clear();
    for (const tz of this.level.tideZones) {
      this.tideGfx.fillStyle(0x2ca9c9, 0.14);
      this.tideGfx.fillRoundedRect(tz.x, tz.y, tz.w, tz.h, 14);
      this.tideGfx.lineStyle(1.5, 0x73d8f0, 0.35);
      this.tideGfx.strokeRoundedRect(tz.x, tz.y, tz.w, tz.h, 14);

      const angle = Math.atan2(tz.fy, tz.fx);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const cols = Math.max(2, Math.floor(tz.w / 62));
      const rows = Math.max(2, Math.floor(tz.h / 62));
      const phase = (this.elapsedSec * 48) % 52;

      this.tideGfx.lineStyle(2.5, 0xaef0ff, 0.52);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = tz.x + ((c + 0.5) / cols) * tz.w;
          const by = tz.y + ((r + 0.5) / rows) * tz.h;
          const shift = phase - 26;
          const sx = Phaser.Math.Clamp(bx + cos * shift, tz.x + 12, tz.x + tz.w - 12);
          const sy = Phaser.Math.Clamp(by + sin * shift, tz.y + 12, tz.y + tz.h - 12);
          const ex = sx + cos * 20;
          const ey = sy + sin * 20;
          this.tideGfx.lineBetween(sx, sy, ex, ey);
          // Arrowhead
          this.tideGfx.lineBetween(
            ex,
            ey,
            ex - cos * 7 + sin * 5,
            ey - sin * 7 - cos * 5
          );
          this.tideGfx.lineBetween(
            ex,
            ey,
            ex - cos * 7 - sin * 5,
            ey - sin * 7 + cos * 5
          );
        }
      }
    }

    // 2. Iron-Filing Dipole Field Arcs & Active Opposite-Pole Bridges
    this.fieldGfx.clear();
    for (const m of this.magnets) {
      const cos = Math.cos(m.angle);
      const sin = Math.sin(m.angle);
      const isSelected = this.draggingMagnet === m;

      // Subtle brass grab ring
      this.fieldGfx.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xffe082 : 0xd8a648, isSelected ? 0.85 : 0.32);
      this.fieldGfx.strokeCircle(m.x, m.y, 48);

      // Curved dipole iron-filing arcs from North pole (+X) looping to South pole (-X)
      const loops = [52, 86, 124];
      for (let li = 0; li < loops.length; li++) {
        const rx = loops[li] * (coilBonus > 1 ? 1.12 : 1);
        const ry = loops[li] * 0.68 * (coilBonus > 1 ? 1.12 : 1);
        const alpha = (0.42 - li * 0.09) + (isSelected ? 0.18 : 0);

        for (const side of [-1, 1]) {
          const segs = 14;
          for (let s = 0; s < segs; s++) {
            const t0 = (s / segs) * Math.PI;
            const t1 = ((s + 0.55) / segs) * Math.PI;
            const lx0 = Math.cos(t0) * rx;
            const ly0 = Math.sin(t0) * ry * side;
            const lx1 = Math.cos(t1) * rx;
            const ly1 = Math.sin(t1) * ry * side;

            // Color shifts smoothly from red (N) to pale gold to blue (S)
            const col = s < 4 ? 0xf26d52 : s > 9 ? 0x5da9ff : 0xf4e3b8;
            this.fieldGfx.lineStyle(2, col, alpha);
            this.fieldGfx.lineBetween(
              m.x + lx0 * cos - ly0 * sin,
              m.y + lx0 * sin + ly0 * cos,
              m.x + lx1 * cos - ly1 * sin,
              m.y + lx1 * sin + ly1 * cos
            );
          }
        }
      }
    }

    // 2b. Crisp Painted Red-and-Blue Bar Magnets rotating cleanly over brass pivot dials
    this.magnetBarGfx.clear();
    for (const m of this.magnets) {
      const cos = Math.cos(m.angle);
      const sin = Math.sin(m.angle);
      const halfL = MAGNET_HALF_LENGTH + 9;
      const halfW = 11;
      const drawQuad = (x0: number, x1: number, y0: number, y1: number, fill: number, alpha = 1) => {
        const p0x = m.x + x0 * cos - y0 * sin;
        const p0y = m.y + x0 * sin + y0 * cos;
        const p1x = m.x + x1 * cos - y0 * sin;
        const p1y = m.y + x1 * sin + y0 * cos;
        const p2x = m.x + x1 * cos - y1 * sin;
        const p2y = m.y + x1 * sin + y1 * cos;
        const p3x = m.x + x0 * cos - y1 * sin;
        const p3y = m.y + x0 * sin + y1 * cos;
        this.magnetBarGfx.fillStyle(fill, alpha);
        this.magnetBarGfx.beginPath();
        this.magnetBarGfx.moveTo(p0x, p0y);
        this.magnetBarGfx.lineTo(p1x, p1y);
        this.magnetBarGfx.lineTo(p2x, p2y);
        this.magnetBarGfx.lineTo(p3x, p3y);
        this.magnetBarGfx.closePath();
        this.magnetBarGfx.fillPath();
      };

      // Dark navy ink outline behind bar
      drawQuad(-halfL - 2.5, halfL + 2.5, -halfW - 2.5, halfW + 2.5, 0x0b1f2b, 1);
      // South half (Cobalt Blue, -X)
      drawQuad(-halfL, 0, -halfW, halfW, 0x1e60b8, 1);
      drawQuad(-halfL + 2, -2, -halfW + 2, -2, 0x4b93f0, 0.55);
      // North half (Vermilion Red, +X)
      drawQuad(0, halfL, -halfW, halfW, 0xd43d26, 1);
      drawQuad(2, halfL - 2, -halfW + 2, -2, 0xf7795c, 0.55);

      // Brass center pivot pin
      this.magnetBarGfx.fillStyle(0x0b1f2b, 1);
      this.magnetBarGfx.fillCircle(m.x, m.y, 9);
      this.magnetBarGfx.fillStyle(0xe6b853, 1);
      this.magnetBarGfx.fillCircle(m.x, m.y, 7);
      this.magnetBarGfx.fillStyle(0xfff0b5, 0.75);
      this.magnetBarGfx.fillCircle(m.x - 1.5, m.y - 1.5, 2.5);
    }

    // Opposite-Pole Magnetic Bridges
    for (const br of this.activeBridges) {
      const dx = br.bx - br.ax;
      const dy = br.by - br.ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      for (const offset of [-14, 0, 14]) {
        this.fieldGfx.lineStyle(offset === 0 ? 3.5 : 2, 0x7df9ff, offset === 0 ? 0.72 : 0.38);
        const steps = 10;
        for (let i = 0; i < steps; i++) {
          const t0 = i / steps;
          const t1 = (i + 0.65) / steps;
          const bend0 = Math.sin(t0 * Math.PI) * offset;
          const bend1 = Math.sin(t1 * Math.PI) * offset;
          this.fieldGfx.lineBetween(
            br.ax + dx * t0 + nx * bend0,
            br.ay + dy * t0 + ny * bend0,
            br.ax + dx * t1 + nx * bend1,
            br.ay + dy * t1 + ny * bend1
          );
        }
      }
      // Traveling energy bead along bridge
      const beadT = (this.elapsedSec * 1.1) % 1;
      this.fieldGfx.fillStyle(0xfff1a8, 0.92);
      this.fieldGfx.fillCircle(br.ax + dx * beadT, br.ay + dy * beadT, 4.5);
    }

    // 3. Water Wakes & Goal Pulse
    this.wakeGfx.clear();
    for (const wk of this.wakes) {
      this.wakeGfx.lineStyle(2, 0xd8f3f8, wk.alpha);
      this.wakeGfx.strokeCircle(wk.x, wk.y, wk.r);
    }
    this.goalGlow.setScale(1 + Math.sin(this.elapsedSec * 3.2) * 0.08);

    // 4. Rolling Fog Bank Overlay
    this.fogOverlay.clear();
    if (this.fogAlpha > 0.02) {
      this.fogOverlay.fillStyle(0x0b222d, this.fogAlpha);
      this.fogOverlay.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

      // Soft drifting mist bands
      this.fogOverlay.fillStyle(0x9bc4d1, this.fogAlpha * 0.24);
      const drift = (this.elapsedSec * 28) % 320;
      for (let i = -1; i < 5; i++) {
        this.fogOverlay.fillEllipse(i * 320 + drift, 200 + (i % 2) * 260, 420, 190);
      }
    }

    // 5. Above-Fog Layer: Harbor Compass Needles, Magnet Pole Labels, Spring Tether & Glowing Sparks!
    this.aboveFogGfx.clear();

    // Update N/S labels on magnets
    for (let i = 0; i < this.magnets.length; i++) {
      const m = this.magnets[i];
      const poles = getMagnetPoles(m);
      const lbl = this.magnetLabels[i];
      lbl.n.setPosition(poles.nx, poles.ny);
      lbl.s.setPosition(poles.sx, poles.sy);

      // Subtle glowing pole beacons visible even through dense fog
      if (this.fogAlpha > 0.1) {
        this.aboveFogGfx.fillStyle(0xf25c43, this.fogAlpha * 0.45);
        this.aboveFogGfx.fillCircle(poles.nx, poles.ny, 13);
        this.aboveFogGfx.fillStyle(0x4b9bff, this.fogAlpha * 0.45);
        this.aboveFogGfx.fillCircle(poles.sx, poles.sy, 13);
      }
    }

    // Draw harbor compass needles (glowing crisply above fog!)
    for (const c of this.compasses) {
      const len = 18;
      const cos = Math.cos(c.needleAngle);
      const sin = Math.sin(c.needleAngle);
      // Red North tip
      this.aboveFogGfx.lineStyle(3.5, 0xf2553d, 1);
      this.aboveFogGfx.lineBetween(c.x, c.y, c.x + cos * len, c.y + sin * len);
      // Blue South tail
      this.aboveFogGfx.lineStyle(3.5, 0x4b9bff, 1);
      this.aboveFogGfx.lineBetween(c.x, c.y, c.x - cos * len, c.y - sin * len);
      this.aboveFogGfx.fillStyle(0xf6d379, 1);
      this.aboveFogGfx.fillCircle(c.x, c.y, 3.5);

      if (this.fogAlpha > 0.15) {
        this.aboveFogGfx.lineStyle(2, 0xffe48f, this.fogAlpha * 0.7);
        this.aboveFogGfx.strokeCircle(c.x, c.y, 27);
      }
    }

    // Glowing boat beacon & lighthouse ring through fog
    if (this.fogAlpha > 0.15) {
      this.aboveFogGfx.lineStyle(2.5, 0xffe48f, this.fogAlpha * 0.75);
      this.aboveFogGfx.strokeCircle(this.boatX, this.boatY, 26);
      this.aboveFogGfx.fillStyle(0xffe48f, this.fogAlpha * 0.35);
      this.aboveFogGfx.fillCircle(this.level.goal.x, this.level.goal.y, 44);
    }

    // Spring-Loaded Emergency Buoy Coil Animation
    if (this.buoyPullTimer > 0) {
      const dx = this.boatX - this.checkpoint.x;
      const dy = this.boatY - this.checkpoint.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      this.aboveFogGfx.lineStyle(3, 0xf6d379, 0.95);
      const coils = 12;
      let px = this.checkpoint.x;
      let py = this.checkpoint.y;
      for (let i = 1; i <= coils; i++) {
        const t = i / coils;
        const amp = i < coils ? (i % 2 === 0 ? 10 : -10) : 0;
        const cx = this.checkpoint.x + dx * t + nx * amp;
        const cy = this.checkpoint.y + dy * t + ny * amp;
        this.aboveFogGfx.lineBetween(px, py, cx, cy);
        px = cx;
        py = cy;
      }
    }

    // 6. Glowing Magnetic Sparks jumping between active bar magnet pole and steel marble!
    this.sparkGfx.clear();
    if (this.activeSpark && this.activeSpark.intensity > 0.18) {
      const marbleX = this.boatX + Math.cos(this.boatAngle) * 20;
      const marbleY = this.boatY + Math.sin(this.boatAngle) * 20;
      const sx = this.activeSpark.x;
      const sy = this.activeSpark.y;
      const sparkColor = this.activeSpark.pole === 'S' ? 0x7df9ff : 0xffa654;

      const boltCount = this.activeSpark.intensity > 0.55 ? 2 : 1;
      for (let b = 0; b < boltCount; b++) {
        this.sparkGfx.lineStyle(2.5, sparkColor, 0.85 * this.activeSpark.intensity);
        const segs = 5;
        let px = sx;
        let py = sy;
        for (let i = 1; i <= segs; i++) {
          const t = i / segs;
          const jitter = i < segs ? (Math.sin(this.elapsedSec * 45 + i * 7 + b * 11) * 9) : 0;
          const nx = Phaser.Math.Linear(sx, marbleX, t) + jitter;
          const ny = Phaser.Math.Linear(sy, marbleY, t) - jitter * 0.7;
          this.sparkGfx.lineBetween(px, py, nx, ny);
          px = nx;
          py = ny;
        }
      }
      // Glowing spark dots at marble & pole
      this.sparkGfx.fillStyle(0xfff6c2, 0.9 * this.activeSpark.intensity);
      this.sparkGfx.fillCircle(marbleX, marbleY, 5 + Math.sin(this.elapsedSec * 25) * 1.5);
      this.sparkGfx.fillCircle(sx, sy, 4);
    }

    // 7. Update HUD Readouts
    const mins = Math.floor(this.elapsedSec / 60);
    const secs = Math.floor(this.elapsedSec % 60);
    this.hudTimeText.setText(
      `TIME ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    );

    const fuelRatio = Phaser.Math.Clamp(this.fuel / Math.max(1, this.maxFuel), 0, 1);
    const maxBarW = this.scale.width < 780 || this.scale.height < 480 ? 150 : 190;
    this.hudFuelBar.width = Math.max(2, maxBarW * fuelRatio);
    this.hudFuelBar.setFillStyle(fuelRatio > 0.35 ? 0xf2b84b : 0xe85a3f);
    this.hudFuelText.setText(`FUEL ${Math.round(fuelRatio * 100)}%`);

    this.hudFogPill.setAlpha(this.fogAlpha > 0.25 ? Math.min(1, (this.fogAlpha - 0.2) * 1.6) : 0);

    // Update live HUD Compass needle to show magnetic field at the boat!
    const boatField = computeMagneticField(this.boatX, this.boatY, this.magnets, coilBonus);
    const hudAngle =
      Math.hypot(boatField.x, boatField.y) > 0.02
        ? Math.atan2(boatField.y, boatField.x)
        : Math.atan2(this.level.goal.y - this.boatY, this.level.goal.x - this.boatX);
    this.hudCompassNeedleGfx.clear();
    const hcx = this.hudCompassPos.x;
    const hcy = this.hudCompassPos.y;
    const hlen = 15;
    this.hudCompassNeedleGfx.lineStyle(3, 0xf2553d, 1);
    this.hudCompassNeedleGfx.lineBetween(
      hcx,
      hcy,
      hcx + Math.cos(hudAngle) * hlen,
      hcy + Math.sin(hudAngle) * hlen
    );
    this.hudCompassNeedleGfx.lineStyle(3, 0x4b9bff, 1);
    this.hudCompassNeedleGfx.lineBetween(
      hcx,
      hcy,
      hcx - Math.cos(hudAngle) * hlen,
      hcy - Math.sin(hudAngle) * hlen
    );
    this.hudCompassNeedleGfx.fillStyle(0xf6d379, 1);
    this.hudCompassNeedleGfx.fillCircle(hcx, hcy, 3);
  }

  private publishState(): void {
    setGlobalGameState({
      screen: this.completed ? 'outfitting' : 'playing',
      levelId: this.level.id,
      levelName: this.level.name,
      score: this.score,
      lives: 3,
      fuel: Math.round(this.fuel),
      maxFuel: this.maxFuel,
      elapsedSec: Math.round(this.elapsedSec * 10) / 10,
      fogAlpha: Math.round(this.fogAlpha * 100) / 100,
      alloyHull: getSave().upgrades.alloyHull,
      player: {
        x: Math.round(this.boatX),
        y: Math.round(this.boatY),
        vx: Math.round(this.boatVx),
        vy: Math.round(this.boatVy),
        angle: Math.round(this.boatAngle * 100) / 100,
        vaulting: this.vaultTimer > 0,
      },
      magnetCount: this.magnets.length,
      activeBridges: this.activeBridges.length,
    });
  }
}
