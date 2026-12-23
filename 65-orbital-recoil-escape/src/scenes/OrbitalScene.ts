import Phaser from 'phaser';
import { OrbitalAudio } from '../audio';
import { LEVELS } from '../levels';
import {
  getPushImpulse,
  OrbitalPhysicsWorld,
  REACH_SURFACE_DISTANCE,
  TOSS_WRENCH_MASS,
} from '../physics';
import { isCoarsePointer, loadSaveData, persistSaveData, pulseHaptic, SaveData } from '../platform';
import {
  GameScreen,
  GameStateSnapshot,
  MASS_PACK_ORDER,
  MASS_PACKS,
  MassPackId,
  PhysicsBody,
} from '../types';

const FONT_FAMILY = 'ChakraPetch, monospace';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  isVent?: boolean;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  age: number;
  duration: number;
}

interface StarPoint {
  x: number;
  y: number;
  size: number;
  alpha: number;
  twinkleSpeed: number;
  phase: number;
}

export class OrbitalScene extends Phaser.Scene {
  public audio!: OrbitalAudio;
  public world!: OrbitalPhysicsWorld;
  public screen: GameScreen = 'title';
  public levelIndex = 0;
  public score = 0;
  public paused = false;

  private saveData: SaveData = { unlockedLevel: 0, bestPushes: {}, muted: false };
  private massPack: MassPackId = 'standard';

  // Cameras & world container
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private worldContainer!: Phaser.GameObjects.Container;

  // Background & world layers
  private bgImage!: Phaser.GameObjects.Image;
  private starGraphics!: Phaser.GameObjects.Graphics;
  private stars: StarPoint[] = [];
  private worldDecorGfx!: Phaser.GameObjects.Graphics;
  private aimGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private screenWarningGfx!: Phaser.GameObjects.Graphics;

  // Entity sprites
  private astronautSprite!: Phaser.GameObjects.Image;
  private airlockSprite!: Phaser.GameObjects.Image;
  private airlockLabel!: Phaser.GameObjects.Text;
  private propSprites = new Map<string, Phaser.GameObjects.Image>();
  private propLabels = new Map<string, Phaser.GameObjects.Text>();
  private panelSprites = new Map<string, Phaser.GameObjects.Image>();
  private meteorSprites = new Map<string, Phaser.GameObjects.Image>();

  // Particles & callouts
  private sparks: SparkParticle[] = [];
  private callouts: FloatingCallout[] = [];

  // Aiming state
  private aimWorldX = 400;
  private aimWorldY = 400;
  private pointerDown = false;
  private isTouchDragging = false;
  private pointerDownScreenX = 0;
  private pointerDownScreenY = 0;

  // Depressurization sequence state
  private depressurizeTimer = 0;
  private depressurizeDuration = 1.4;
  private ventEmitAccum = 0;

  // HUD & overlays (rendered on dedicated 1:1 uiCam)
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBgBar!: Phaser.GameObjects.Graphics;
  private hudLevelText!: Phaser.GameObjects.Text;
  private hudStatsText!: Phaser.GameObjects.Text;
  private hudHintText!: Phaser.GameObjects.Text;
  private hudDebrisBanner!: Phaser.GameObjects.Text;
  private massButtons: Array<{
    id: MassPackId;
    bg: Phaser.GameObjects.Rectangle;
    label: Phaser.GameObjects.Text;
  }> = [];
  private restartBtnBg!: Phaser.GameObjects.Rectangle;
  private restartBtnTxt!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Rectangle;
  private muteBtnTxt!: Phaser.GameObjects.Text;

  private titleContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;

  // Fixed-timestep accumulator
  private simAccum = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private resizeDebounceReady = false;

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public preload(): void {
    this.load.image('earth_orbit_bg', 'assets/backgrounds/earth_orbit_bg.png');
    this.load.image('astronaut', 'assets/sprites/astronaut.png');
    this.load.image('wrench', 'assets/sprites/wrench.png');
    this.load.image('cargo_crate', 'assets/sprites/cargo_crate.png');
    this.load.image('satellite', 'assets/sprites/satellite.png');
    this.load.image('solar_panel', 'assets/sprites/solar_panel.png');
    this.load.image('airlock', 'assets/sprites/airlock.png');
    this.load.image('meteoroid', 'assets/sprites/meteoroid.png');
  }

  public create(): void {
    this.paused = false;
    this.screen = 'title';
    this.sparks = [];
    this.callouts = [];
    this.propSprites.clear();
    this.propLabels.clear();
    this.panelSprites.clear();
    this.meteorSprites.clear();

    // Clear stale display object references from any prior scene.restart()
    this.astronautSprite = undefined as unknown as Phaser.GameObjects.Image;
    this.airlockSprite = undefined as unknown as Phaser.GameObjects.Image;
    this.airlockLabel = undefined as unknown as Phaser.GameObjects.Text;
    this.hudLevelText = undefined as unknown as Phaser.GameObjects.Text;
    this.hudStatsText = undefined as unknown as Phaser.GameObjects.Text;
    this.hudHintText = undefined as unknown as Phaser.GameObjects.Text;
    this.hudDebrisBanner = undefined as unknown as Phaser.GameObjects.Text;
    this.muteBtnTxt = undefined as unknown as Phaser.GameObjects.Text;

    if (!this.audio) {
      this.audio = new OrbitalAudio(false);
    }

    // Hydrate saved progress asynchronously without blocking boot
    loadSaveData().then((data) => {
      this.saveData = data;
      if (this.audio) {
        this.audio.setMuted(data.muted);
        this.updateMuteButtonLabel();
      }
    });

    // Dedicated 1:1 UI camera (always zoom=1, scroll=0) layered over main world camera
    this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height, false, 'uiCam');
    this.uiCam.setScroll(0, 0);

    // Background & starfield
    this.bgImage = this.add
      .image(this.scale.width * 0.5, this.scale.height * 0.5, 'earth_orbit_bg')
      .setScrollFactor(0)
      .setDepth(-30);

    // Subtle twinkling stars
    this.stars = [];
    for (let i = 0; i < 85; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.72,
        size: 1 + Math.random() * 1.8,
        alpha: 0.25 + Math.random() * 0.6,
        twinkleSpeed: 1.2 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
    this.starGraphics = this.add.graphics().setScrollFactor(0).setDepth(-25);

    // World graphics layers directly on the scene (ignored by uiCam)
    this.worldDecorGfx = this.add.graphics().setDepth(-5);
    this.aimGfx = this.add.graphics().setDepth(25);
    this.fxGfx = this.add.graphics().setDepth(35);

    this.screenWarningGfx = this.add.graphics().setDepth(55);

    // Build HUD, Title, and Modal containers (rendered strictly on uiCam) BEFORE building world
    this.createHud();
    this.createTitleOverlay();
    this.modalContainer = this.add.container(0, 0).setDepth(90).setVisible(false);

    // Build initial world (Level 1 live behind title screen)
    this.buildLevelWorld(0);

    // Separate cameras cleanly: main renders backdrop + world; uiCam renders HUD + overlays + border warnings
    this.cameras.main.ignore([this.screenWarningGfx, this.hudContainer, this.titleContainer, this.modalContainer]);
    this.uiCam.ignore([this.bgImage, this.starGraphics, this.worldDecorGfx, this.aimGfx, this.fxGfx]);

    // Bind input
    this.bindInputs();

    // Responsive layout
    this.resizeDebounceReady = true;
    this.layoutViewport(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.resizeDebounceReady || !this.scene.isActive()) return;
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      this.resizeDebounceReady = false;
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearWorldSprites();
    });

    this.setScreen('title');
  }

  private clearWorldSprites(): void {
    this.propSprites.forEach((s) => s.destroy());
    this.propSprites.clear();
    this.propLabels.forEach((t) => t.destroy());
    this.propLabels.clear();
    this.panelSprites.forEach((s) => s.destroy());
    this.panelSprites.clear();
    this.meteorSprites.forEach((s) => s.destroy());
    this.meteorSprites.clear();
    this.callouts.forEach((c) => c.text.destroy());
    this.callouts = [];
    this.sparks = [];
    if (this.astronautSprite) {
      this.astronautSprite.destroy();
    }
    if (this.airlockSprite) {
      this.airlockSprite.destroy();
    }
    if (this.airlockLabel) {
      this.airlockLabel.destroy();
    }
  }

  public startLevel(index: number): void {
    this.audio.unlock();
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelIndex = clamped;
    this.buildLevelWorld(clamped);
    this.setScreen('playing');
    this.layoutViewport(this.scale.width, this.scale.height);
  }

  public restartLevel(): void {
    this.startLevel(this.levelIndex);
  }

  public setMassPack(pack: MassPackId): void {
    this.massPack = pack;
    if (this.world) {
      this.world.setMassPack(pack);
    }
    this.updateMassButtonsVisual();
    this.audio?.playUiClick(pack === 'light' ? 760 : pack === 'standard' ? 580 : 420);
  }

  private addWorldObject<T extends Phaser.GameObjects.GameObject>(obj: T): T {
    if (this.uiCam) {
      this.uiCam.ignore(obj);
    }
    return obj;
  }

  private buildLevelWorld(index: number): void {
    this.clearWorldSprites();
    const level = LEVELS[index];

    this.world = new OrbitalPhysicsWorld(
      level,
      {
        onSolarBounce: (x, y, _nx, _ny, speed) => {
          this.audio.playSolarBounce();
          this.spawnSparkBurst(x, y, 18, 0xffaa33, 240);
          this.cameras.main.shake(150, Math.min(0.012, speed / 30000));
          this.spawnCallout(x, y - 24, 'RICOCHET!', '#ffaa33');
          pulseHaptic(22);
        },
        onPropCollision: (x, y, intensity) => {
          this.spawnSparkBurst(x, y, Math.ceil(6 + intensity * 8), 0x8be9ff, 140);
        },
        onDebrisWarningStart: () => {
          this.audio.playDebrisWarning();
        },
        onMeteorHitCover: (x, y) => {
          this.audio.playMeteorHit(false);
          this.spawnSparkBurst(x, y, 16, 0xff7744, 210);
          this.spawnCallout(x, y - 20, 'COVER BLOCKED!', '#38e8ff');
        },
        onMeteorHitAstronaut: (x, y, remainingLives) => {
          this.audio.playMeteorHit(true);
          this.spawnSparkBurst(x, y, 26, 0xff4455, 290);
          this.cameras.main.shake(220, 0.014);
          this.spawnCallout(x, y - 28, 'HULL HIT!', '#ff5566');
          pulseHaptic(45);
          if (remainingLives <= 0) {
            this.setScreen('gameover');
          }
        },
        onAirlockReached: () => {
          this.beginAirlockDepressurization();
        },
      },
      this.massPack
    );

    // Configure camera world bounds
    this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);
    this.cameras.main.centerOn(level.spawn.x + 140, level.spawn.y);

    // Airlock sprite (origin Y=0.68 aligns circular docking hatch from 512x512 asset metadata)
    this.airlockSprite = this.addWorldObject(
      this.add
        .image(level.airlock.x, level.airlock.y, 'airlock')
        .setOrigin(0.5, 0.68)
        .setDisplaySize(230, 230)
        .setDepth(6)
    );

    this.airlockLabel = this.addWorldObject(
      this.add
        .text(level.airlock.x, level.airlock.y + 84, 'AIRLOCK GOAL', {
          fontFamily: FONT_FAMILY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#5dffb0',
          stroke: '#041218',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(12)
        .setVisible(this.screen !== 'title')
    );

    // Create prop sprites
    for (const p of this.world.props) {
      this.createPropVisual(p);
    }

    // Create solar panel sprites
    for (const sp of this.world.solarPanels) {
      const img = this.addWorldObject(
        this.add
          .image(sp.x, sp.y, 'solar_panel')
          .setOrigin(0.5, 0.5)
          .setDisplaySize(sp.halfW * 2.55, sp.halfH * 2.3)
          .setRotation(sp.angle)
          .setDepth(11)
      );
      this.panelSprites.set(sp.id, img);
    }

    // Astronaut sprite
    this.astronautSprite = this.addWorldObject(
      this.add
        .image(this.world.astronaut.x, this.world.astronaut.y, 'astronaut')
        .setOrigin(0.5, 0.5)
        .setDisplaySize(80, 80)
        .setDepth(18)
    );

    // Default aim toward the nearest prop so keyboard Space works immediately
    const firstProp = this.world.props[0];
    if (firstProp) {
      this.aimWorldX = firstProp.x;
      this.aimWorldY = firstProp.y;
    } else {
      this.aimWorldX = level.spawn.x - 100;
      this.aimWorldY = level.spawn.y;
    }

    this.depressurizeTimer = 0;
    this.updateHudTexts();
  }

  private createPropVisual(p: PhysicsBody): void {
    const texKey = p.kind === 'crate' ? 'cargo_crate' : p.kind === 'satellite' ? 'satellite' : 'wrench';
    const img = this.addWorldObject(this.add.image(p.x, p.y, texKey).setOrigin(0.5, 0.5).setDepth(10));

    if (p.kind === 'satellite') {
      img.setDisplaySize(230, 115);
    } else if (p.kind === 'crate') {
      img.setDisplaySize(86, 86);
    } else {
      img.setDisplaySize(64, 32);
    }
    this.propSprites.set(p.id, img);

    if (!p.isTossedWrench) {
      const massText = this.addWorldObject(
        this.add
          .text(p.x, p.y + p.radius + 14, `${p.massKg} kg`, {
            fontFamily: FONT_FAMILY,
            fontSize: '12px',
            fontStyle: 'bold',
            color: p.kind === 'satellite' ? '#ffd369' : p.kind === 'crate' ? '#cceeff' : '#ffaa66',
            stroke: '#050b16',
            strokeThickness: 4,
          })
          .setOrigin(0.5)
          .setDepth(12)
          .setVisible(this.screen !== 'title')
      );
      this.propLabels.set(p.id, massText);
    }
  }

  private beginAirlockDepressurization(): void {
    this.screen = 'depressurizing';
    this.depressurizeTimer = 0;
    this.ventEmitAccum = 0;
    this.world.astronaut.vx = 0;
    this.world.astronaut.vy = 0;
    this.audio.playAirlockDepressurize();
    this.spawnCallout(this.world.level.airlock.x, this.world.level.airlock.y - 68, 'DEPRESSURIZING...', '#5dffb0');
    pulseHaptic(30);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(70);

    this.hudBgBar = this.add.graphics();
    this.hudContainer.add(this.hudBgBar);

    this.hudLevelText = this.add.text(18, 12, 'LEVEL 1: FIRST PUSH', {
      fontFamily: FONT_FAMILY,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#eaf7ff',
    });

    this.hudStatsText = this.add.text(18, 34, 'SUIT: ●●●  •  PUSHES: 0', {
      fontFamily: FONT_FAMILY,
      fontSize: '13px',
      color: '#8fd8ff',
    });

    this.hudDebrisBanner = this.add
      .text(0, 0, '⚠ DEBRIS SHOWER INCOMING — TAKE COVER!', {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ff6b57',
        backgroundColor: '#2a090d',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.hudHintText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_FAMILY,
        fontSize: '14px',
        color: '#d8f1ff',
        backgroundColor: '#071426cc',
        padding: { x: 14, y: 7 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.hudContainer.add([this.hudLevelText, this.hudStatsText, this.hudDebrisBanner, this.hudHintText]);

    // Mass pack selector buttons (LIGHT / STD / HEAVY)
    this.massButtons = [];
    for (const id of MASS_PACK_ORDER) {
      const cfg = MASS_PACKS[id];
      const bg = this.add
        .rectangle(0, 0, 90, 42, 0x0d1f36, 0.92)
        .setStrokeStyle(2, cfg.color, 0.55)
        .setScrollFactor(0)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(0, 0, `${cfg.label}\n${cfg.shortLabel}`, {
          fontFamily: FONT_FAMILY,
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#dceeff',
          align: 'center',
          lineSpacing: 1,
        })
        .setOrigin(0.5)
        .setScrollFactor(0);

      bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        this.setMassPack(id);
      });

      this.hudContainer.add([bg, label]);
      this.massButtons.push({ id, bg, label });
    }

    // Restart button
    this.restartBtnBg = this.add
      .rectangle(0, 0, 72, 42, 0x10243d, 0.92)
      .setStrokeStyle(1.5, 0x4ba3d9, 0.7)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.restartBtnTxt = this.add
      .text(0, 0, 'RETRY\n[R]', {
        fontFamily: FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#d9f2ff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
    this.restartBtnBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.audio.unlock();
      this.audio.playUiClick(520);
      this.restartLevel();
    });

    // Mute button
    this.muteBtnBg = this.add
      .rectangle(0, 0, 62, 42, 0x10243d, 0.92)
      .setStrokeStyle(1.5, 0x4ba3d9, 0.7)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.muteBtnTxt = this.add
      .text(0, 0, 'SFX\nON', {
        fontFamily: FONT_FAMILY,
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#d9f2ff',
        align: 'center',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);
    this.muteBtnBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteButtonLabel();
    });

    this.hudContainer.add([this.restartBtnBg, this.restartBtnTxt, this.muteBtnBg, this.muteBtnTxt]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.updateMassButtonsVisual();
    this.updateMuteButtonLabel();
  }

  private createTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(85);

    const backdrop = this.add.rectangle(0, 0, 620, 390, 0x061124, 0.78).setStrokeStyle(2, 0x38e8ff, 0.65).setScrollFactor(0);

    const badge = this.add
      .text(0, -148, "NEWTON'S THIRD LAW • ACTION-REACTION PHYSICS", {
        fontFamily: FONT_FAMILY,
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38e8ff',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    const title = this.add
      .text(0, -96, 'ORBITAL RECOIL ESCAPE', {
        fontFamily: FONT_FAMILY,
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#08203a',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    const desc = this.add
      .text(
        0,
        -24,
        'Your jetpack is empty! Push off floating wrenches, cargo crates,\nand heavy satellites to recoil back to the station airlock.\nEvery push creates an equal and opposite force pair (Δv = J / m).',
        {
          fontFamily: FONT_FAMILY,
          fontSize: '15px',
          color: '#c9e8ff',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5)
      .setScrollFactor(0);

    // Primary Start CTA
    const startBg = this.add
      .rectangle(0, 68, 280, 56, 0xff7b29, 1)
      .setStrokeStyle(2.5, 0xffd7a8, 0.95)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    const startTxt = this.add
      .text(0, 68, 'LAUNCH SPACEWALK', {
        fontFamily: FONT_FAMILY,
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#08121f',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    startBg.on('pointerover', () => startBg.setFillStyle(0xff944d, 1));
    startBg.on('pointerout', () => startBg.setFillStyle(0xff7b29, 1));
    startBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.audio.unlock();
      this.audio.playUiClick(700);
      this.startLevel(this.levelIndex);
    });

    // Level selector row
    const lvlLabel = this.add
      .text(0, 122, 'SELECT SECTOR:', {
        fontFamily: FONT_FAMILY,
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#8ecae6',
      })
      .setOrigin(0.5)
      .setScrollFactor(0);

    this.titleContainer.add([backdrop, badge, title, desc, startBg, startTxt, lvlLabel]);

    LEVELS.forEach((lvl, idx) => {
      const bx = -135 + idx * 90;
      const by = 156;
      const pill = this.add
        .rectangle(bx, by, 78, 36, 0x0e2542, 0.95)
        .setStrokeStyle(1.5, 0x38e8ff, 0.65)
        .setScrollFactor(0)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(bx, by, `LVL ${lvl.id}`, {
          fontFamily: FONT_FAMILY,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#e6f6ff',
        })
        .setOrigin(0.5)
        .setScrollFactor(0);
      pill.on('pointerover', () => pill.setFillStyle(0x1b3f6b, 1));
      pill.on('pointerout', () => pill.setFillStyle(0x0e2542, 0.95));
      pill.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        this.audio.playUiClick(640 + idx * 50);
        this.startLevel(idx);
      });
      this.titleContainer.add([pill, txt]);
    });

    this.titleContainer.setScrollFactor(0, 0, true);
  }

  private showEndModal(kind: 'victory' | 'gameover'): void {
    this.modalContainer.removeAll(true);

    const w = this.scale.width;
    const h = this.scale.height;
    const panelW = Math.min(500, w - 36);
    const panelH = kind === 'victory' ? 310 : 260;

    const dimmer = this.add.rectangle(0, 0, w * 2, h * 2, 0x030812, 0.62).setInteractive();
    const card = this.add
      .rectangle(0, 0, panelW, panelH, 0x071529, 0.94)
      .setStrokeStyle(2.5, kind === 'victory' ? 0x5dffb0 : 0xff5a66, 0.9);

    const header = this.add
      .text(0, -panelH * 0.5 + 42, kind === 'victory' ? 'AIRLOCK SEALED!' : 'SUIT BREACH!', {
        fontFamily: FONT_FAMILY,
        fontSize: '34px',
        fontStyle: 'bold',
        color: kind === 'victory' ? '#5dffb0' : '#ff6b78',
      })
      .setOrigin(0.5);

    const level = LEVELS[this.levelIndex];
    const hasNext = this.levelIndex < LEVELS.length - 1;
    const stars = this.world.pushes <= level.parPushes ? '★★★' : this.world.pushes <= level.parPushes + 3 ? '★★☆' : '★☆☆';

    const bodyText =
      kind === 'victory'
        ? `${level.title} Complete!\nPushes Used: ${this.world.pushes}  (Par: ${level.parPushes})   ${stars}\nTime: ${this.world.elapsedSec.toFixed(1)}s`
        : `Struck by orbital debris in ${level.title}.\nTake cover behind heavy satellites & cargo crates\nwhen the red border arrows flash!`;

    const stats = this.add
      .text(0, -10, bodyText, {
        fontFamily: FONT_FAMILY,
        fontSize: '16px',
        color: '#d8f1ff',
        align: 'center',
        lineSpacing: 7,
      })
      .setOrigin(0.5);

    this.modalContainer.add([dimmer, card, header, stats]);

    const btnY = panelH * 0.5 - 56;
    if (kind === 'victory' && hasNext) {
      const nextBg = this.add
        .rectangle(-92, btnY, 174, 48, 0x2cd488, 1)
        .setStrokeStyle(2, 0xb8ffdd, 0.9)
        .setInteractive({ useHandCursor: true });
      const nextTxt = this.add
        .text(-92, btnY, 'NEXT LEVEL →', {
          fontFamily: FONT_FAMILY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#061912',
        })
        .setOrigin(0.5);
      nextBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.playUiClick(720);
        this.startLevel(this.levelIndex + 1);
      });

      const retryBg = this.add
        .rectangle(98, btnY, 148, 48, 0x102744, 1)
        .setStrokeStyle(1.5, 0x38e8ff, 0.7)
        .setInteractive({ useHandCursor: true });
      const retryTxt = this.add
        .text(98, btnY, 'REPLAY', {
          fontFamily: FONT_FAMILY,
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#d8f1ff',
        })
        .setOrigin(0.5);
      retryBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.playUiClick(580);
        this.restartLevel();
      });

      this.modalContainer.add([nextBg, nextTxt, retryBg, retryTxt]);
    } else {
      const primaryBg = this.add
        .rectangle(-82, btnY, 170, 48, kind === 'victory' ? 0x2cd488 : 0xff7b29, 1)
        .setStrokeStyle(2, 0xffffff, 0.85)
        .setInteractive({ useHandCursor: true });
      const primaryTxt = this.add
        .text(-82, btnY, kind === 'victory' ? 'PLAY AGAIN' : 'RETRY LEVEL', {
          fontFamily: FONT_FAMILY,
          fontSize: '17px',
          fontStyle: 'bold',
          color: '#08121f',
        })
        .setOrigin(0.5);
      primaryBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.playUiClick(660);
        this.startLevel(kind === 'victory' ? 0 : this.levelIndex);
      });

      const menuBg = this.add
        .rectangle(96, btnY, 138, 48, 0x102744, 1)
        .setStrokeStyle(1.5, 0x38e8ff, 0.7)
        .setInteractive({ useHandCursor: true });
      const menuTxt = this.add
        .text(96, btnY, 'SECTORS', {
          fontFamily: FONT_FAMILY,
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#d8f1ff',
        })
        .setOrigin(0.5);
      menuBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        this.audio.playUiClick(520);
        this.setScreen('title');
      });

      this.modalContainer.add([primaryBg, primaryTxt, menuBg, menuTxt]);
    }

    this.modalContainer.setPosition(w * 0.5, h * 0.5);
    this.modalContainer.setVisible(true);
    this.cameras.main.ignore(this.modalContainer);
  }

  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.titleContainer.setVisible(next === 'title');
    this.hudContainer.setVisible(next === 'playing' || next === 'depressurizing');
    const showWorldLabels = next !== 'title';
    this.propLabels.forEach((lbl) => lbl.setVisible(showWorldLabels));
    if (this.airlockLabel) this.airlockLabel.setVisible(showWorldLabels);
    if (next === 'victory' || next === 'gameover') {
      if (next === 'victory') {
        const level = LEVELS[this.levelIndex];
        const levelScore = Math.max(100, 500 - Math.max(0, this.world.pushes - level.parPushes) * 40);
        this.score += levelScore;
        this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
        const prevBest = this.saveData.bestPushes[this.levelIndex];
        if (prevBest === undefined || this.world.pushes < prevBest) {
          this.saveData.bestPushes[this.levelIndex] = this.world.pushes;
        }
        persistSaveData(this.saveData);
        this.audio.playVictoryChime();
      }
      this.showEndModal(next);
    } else {
      this.modalContainer.setVisible(false);
    }
    this.updateHudTexts();
  }

  private bindInputs(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.aimWorldX = wp.x;
      this.aimWorldY = wp.y;
      if (this.pointerDown && isCoarsePointer()) {
        const moved = Math.hypot(pointer.x - this.pointerDownScreenX, pointer.y - this.pointerDownScreenY);
        if (moved > 10) this.isTouchDragging = true;
      }
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.audio.unlock();
      if (currentlyOver.length > 0) return;
      if (this.screen === 'title') {
        this.audio.playUiClick(700);
        this.startLevel(this.levelIndex);
        return;
      }
      if (this.screen !== 'playing') return;
      // Ignore clicks on top HUD strip
      if (pointer.y < 68) return;

      const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.aimWorldX = wp.x;
      this.aimWorldY = wp.y;
      this.pointerDown = true;
      this.isTouchDragging = false;
      this.pointerDownScreenX = pointer.x;
      this.pointerDownScreenY = pointer.y;

      // Desktop mouse: immediate push on click for snappy feel
      if (!isCoarsePointer()) {
        this.triggerPush(this.aimWorldX, this.aimWorldY);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.pointerDown) return;
      this.pointerDown = false;
      if (this.screen !== 'playing') return;
      // Touch devices: aim while dragging, push on release (or tap directly on object!)
      if (isCoarsePointer()) {
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.aimWorldX = wp.x;
        this.aimWorldY = wp.y;
        this.triggerPush(this.aimWorldX, this.aimWorldY);
      }
      this.isTouchDragging = false;
    });

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      this.audio.unlock();
      if (this.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.audio.playUiClick(700);
        this.startLevel(this.levelIndex);
        return;
      }
      if ((this.screen === 'victory' || this.screen === 'gameover') && (ev.code === 'Space' || ev.code === 'Enter')) {
        if (this.screen === 'victory' && this.levelIndex < LEVELS.length - 1) {
          this.startLevel(this.levelIndex + 1);
        } else {
          this.restartLevel();
        }
        return;
      }
      if (this.screen !== 'playing') return;

      if (ev.code === 'Space') {
        ev.preventDefault();
        this.triggerPush(this.aimWorldX, this.aimWorldY);
      } else if (ev.code === 'Digit1') {
        this.setMassPack('light');
      } else if (ev.code === 'Digit2') {
        this.setMassPack('standard');
      } else if (ev.code === 'Digit3') {
        this.setMassPack('heavy');
      } else if (ev.code === 'KeyR') {
        this.audio.playUiClick(520);
        this.restartLevel();
      } else if (ev.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButtonLabel();
      }
    });
  }

  public triggerPush(aimX: number, aimY: number): boolean {
    if (this.screen !== 'playing' || !this.world) return false;
    const res = this.world.performPush(aimX, aimY);
    if (!res.success) return false;

    if (res.spawnedWrench) {
      this.createPropVisual(res.spawnedWrench);
    }

    this.audio.playPush(res.targetKind);

    // Sparkling impact particles at contact point
    const sparkCount = res.targetKind === 'satellite' ? 24 : res.targetKind === 'crate' ? 16 : 10;
    this.spawnSparkBurst(res.contactX, res.contactY, sparkCount, 0x38e8ff, 220);
    this.spawnSparkBurst(res.contactX, res.contactY, Math.ceil(sparkCount * 0.6), 0xffb347, 190);

    // Camera micro-shake proportional to astronaut recoil
    this.cameras.main.shake(110, Math.min(0.0085, res.astroDv / 45000));
    pulseHaptic(res.targetKind === 'satellite' ? 24 : 12);

    // Educational telemetry popup showing equal force, unequal Δv
    const aDv = Math.round(res.astroDv);
    const oDv = Math.round(res.objDv);
    this.spawnCallout(
      res.contactX,
      res.contactY - 34,
      `F = -F   |   YOU Δv ${aDv}  •  OBJ Δv ${oDv}`,
      '#eaf9ff'
    );

    this.updateHudTexts();
    return true;
  }

  private spawnSparkBurst(x: number, y: number, count: number, color: number, maxSpeed: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * maxSpeed;
      const life = 0.28 + Math.random() * 0.42;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life,
        maxLife: life,
        size: 2 + Math.random() * 3.2,
        color,
      });
    }
  }

  private spawnVentPlume(x: number, y: number): void {
    // 4 pressurized vents spraying white-cyan mist radially from the airlock
    for (let k = 0; k < 4; k++) {
      const baseAngle = k * (Math.PI * 0.5) + Math.PI * 0.25;
      const spread = (Math.random() - 0.5) * 0.45;
      const ang = baseAngle + spread;
      const spd = 110 + Math.random() * 140;
      const life = 0.45 + Math.random() * 0.4;
      this.sparks.push({
        x: x + Math.cos(baseAngle) * 44,
        y: y + Math.sin(baseAngle) * 44,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life,
        maxLife: life,
        size: 6 + Math.random() * 9,
        color: Math.random() > 0.35 ? 0xd9f9ff : 0x6bffd2,
        isVent: true,
      });
    }
  }

  private spawnCallout(x: number, y: number, message: string, color: string): void {
    const text = this.addWorldObject(
      this.add
        .text(x, y, message, {
          fontFamily: FONT_FAMILY,
          fontSize: '13px',
          fontStyle: 'bold',
          color,
          stroke: '#04101f',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
    );
    this.callouts.push({ text, vy: -34, age: 0, duration: 1.25 });
  }

  private updateMassButtonsVisual(): void {
    for (const btn of this.massButtons) {
      const cfg = MASS_PACKS[btn.id];
      const active = btn.id === this.massPack;
      btn.bg.setFillStyle(active ? cfg.color : 0x0d1f36, active ? 0.96 : 0.88);
      btn.bg.setStrokeStyle(active ? 2.5 : 1.5, cfg.color, active ? 1 : 0.55);
      btn.label.setColor(active ? '#06121f' : '#d2ebff');
    }
  }

  private updateMuteButtonLabel(): void {
    if (!this.muteBtnTxt) return;
    const muted = this.audio?.isMuted() ?? false;
    this.muteBtnTxt.setText(muted ? 'SFX\nOFF' : 'SFX\nON');
    this.muteBtnBg.setStrokeStyle(1.5, muted ? 0xff6b78 : 0x4ba3d9, 0.8);
  }

  private updateHudTexts(): void {
    if (!this.hudLevelText || !this.world) return;
    const lvl = this.world.level;
    this.hudLevelText.setText(lvl.title);
    const pips = '●'.repeat(this.world.lives) + '○'.repeat(Math.max(0, this.world.maxLives - this.world.lives));
    this.hudStatsText.setText(`SUIT ${pips}  •  PUSHES: ${this.world.pushes}  •  MASS: ${this.world.astronaut.massKg}kg`);
    const hint = isCoarsePointer() ? lvl.hintTouch : lvl.hintDesktop;
    this.hudHintText.setText(hint);
    this.hudHintText.setVisible(this.screen === 'playing' && this.world.pushes < 3);
  }

  private layoutViewport(width: number, height: number): void {
    if (!this.bgImage || !this.hudContainer) return;

    if (this.uiCam) {
      this.uiCam.setViewport(0, 0, width, height);
      this.uiCam.setScroll(0, 0);
      this.uiCam.setZoom(1);
    }

    // Camera zoom so smaller screens still see generous spacewalk context
    const baseZoom = Math.min(1, Math.max(0.62, Math.min(width / 1180, height / 680)));
    this.cameras.main.setZoom(baseZoom);

    // Cover-scale Earth horizon background (using actual texture dimensions & compensating for main camera zoom)
    const texW = Math.max(1, this.bgImage.width);
    const texH = Math.max(1, this.bgImage.height);
    const scaleX = width / texW;
    const scaleY = height / texH;
    const coverScale = (Math.max(scaleX, scaleY) / baseZoom) * 1.05;
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    // HUD top bar layout
    const isNarrow = width < 860;
    const safeLeft = isNarrow ? 16 : 18;
    const safeRight = width - 14;

    this.hudBgBar.clear();
    this.hudBgBar.fillStyle(0x051022, 0.82);
    this.hudBgBar.fillRect(0, 0, width, 62);
    this.hudBgBar.lineStyle(1, 0x38e8ff, 0.28);
    this.hudBgBar.lineBetween(0, 62, width, 62);

    this.hudLevelText.setPosition(safeLeft, 10).setFontSize(isNarrow ? '14px' : '17px');
    this.hudStatsText.setPosition(safeLeft, 33).setFontSize(isNarrow ? '12px' : '13px');

    // Right-aligned utility buttons
    const muteW = isNarrow ? 50 : 60;
    const restartW = isNarrow ? 58 : 70;
    const packW = isNarrow ? 64 : 84;
    const gap = isNarrow ? 5 : 8;

    let cursorX = safeRight - muteW * 0.5;
    this.muteBtnBg.setPosition(cursorX, 31).setSize(muteW, 42);
    this.muteBtnTxt.setPosition(cursorX, 31);

    cursorX -= muteW * 0.5 + gap + restartW * 0.5;
    this.restartBtnBg.setPosition(cursorX, 31).setSize(restartW, 42);
    this.restartBtnTxt.setPosition(cursorX, 31);

    // Mass pack buttons from right to left (HEAVY, STD, LIGHT)
    cursorX -= restartW * 0.5 + (isNarrow ? 8 : 14) + packW * 0.5;
    for (let i = this.massButtons.length - 1; i >= 0; i--) {
      const btn = this.massButtons[i];
      btn.bg.setPosition(cursorX, 31).setSize(packW, 42);
      btn.label.setPosition(cursorX, 31).setFontSize(isNarrow ? '10px' : '12px');
      cursorX -= packW + gap;
    }

    // Debris warning banner below top HUD bar
    this.hudDebrisBanner.setPosition(width * 0.5, 86);

    // Bottom hint banner
    this.hudHintText
      .setPosition(width * 0.5, height - 28)
      .setWordWrapWidth(Math.max(280, width - 48))
      .setFontSize(isNarrow ? '12px' : '14px');

    // Center title overlay and scale down gracefully on small phone viewports
    const titleScale = Math.min(1, (width - 28) / 640, (height - 28) / 420);
    this.titleContainer.setPosition(width * 0.5, height * 0.5).setScale(titleScale);

    if (this.modalContainer.visible) {
      this.modalContainer.setPosition(width * 0.5, height * 0.5);
    }
  }

  /** Deterministic step called both by Phaser update() and window.game.sim(seconds) */
  public stepSimulation(dt: number): void {
    if (this.paused || !this.world) return;

    if (this.screen === 'title') {
      // Gentle ambient orbital drift on the live title backdrop
      for (const p of this.world.props) {
        p.angle += p.angularVelocity * dt;
      }
      this.world.astronaut.y = this.world.level.spawn.y + Math.sin(this.time.now * 0.0018) * 10;
      this.world.astronaut.angle = Math.sin(this.time.now * 0.0012) * 0.06;
    } else if (this.screen === 'playing') {
      this.world.step(dt);
    } else if (this.screen === 'depressurizing') {
      this.depressurizeTimer += dt;
      this.ventEmitAccum += dt;
      // Pull astronaut smoothly into airlock hatch center
      const ax = this.world.level.airlock.x;
      const ay = this.world.level.airlock.y;
      this.world.astronaut.x += (ax - this.world.astronaut.x) * Math.min(1, dt * 6);
      this.world.astronaut.y += (ay - this.world.astronaut.y) * Math.min(1, dt * 6);

      while (this.ventEmitAccum >= 0.055) {
        this.ventEmitAccum -= 0.055;
        this.spawnVentPlume(ax, ay);
      }

      if (this.depressurizeTimer >= this.depressurizeDuration) {
        this.setScreen('victory');
      }
    }

    // Update particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.isVent) {
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.size += dt * 14;
      } else {
        s.vx *= 0.97;
        s.vy *= 0.97;
      }
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.age += dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, 1 - c.age / c.duration));
      if (c.age >= c.duration) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }

    // Smooth camera follow
    if (this.screen === 'playing' || this.screen === 'depressurizing') {
      const cam = this.cameras.main;
      const targetX = this.world.astronaut.x + this.world.astronaut.vx * 0.25;
      const targetY = this.world.astronaut.y + this.world.astronaut.vy * 0.15;
      const lerp = Math.min(1, dt * 4.5);
      const cx = cam.scrollX + cam.width * 0.5;
      const cy = cam.scrollY + cam.height * 0.5;
      cam.centerOn(cx + (targetX - cx) * lerp, cy + (targetY - cy) * lerp);
    }

    this.syncVisuals();
  }

  public override update(_time: number, delta: number): void {
    const clampedDelta = Math.min(0.05, delta / 1000);
    this.simAccum += clampedDelta;
    const fixedDt = 1 / 60;
    while (this.simAccum >= fixedDt) {
      this.stepSimulation(fixedDt);
      this.simAccum -= fixedDt;
    }
    this.renderOverlayGraphics();
  }

  private syncVisuals(): void {
    const astro = this.world.astronaut;

    // Astronaut sprite
    this.astronautSprite.setPosition(astro.x, astro.y);
    const lookDx = this.aimWorldX - astro.x;
    if (Math.abs(lookDx) > 8 && this.screen === 'playing') {
      this.astronautSprite.setFlipX(lookDx < 0);
    }
    const targetRot = Phaser.Math.Clamp(astro.vx * 0.0007, -0.35, 0.35);
    this.astronautSprite.setRotation(this.screen === 'title' ? astro.angle : targetRot);

    if (this.screen === 'depressurizing') {
      const shrink = Math.max(0.25, 1 - (this.depressurizeTimer / this.depressurizeDuration) * 0.72);
      this.astronautSprite.setScale((80 / 256) * shrink);
    } else {
      this.astronautSprite.setDisplaySize(80, 80);
    }

    // Invulnerability blink after meteoroid hit
    if (this.world.invulnerableSec > 0) {
      const flash = Math.floor(this.world.invulnerableSec * 14) % 2 === 0;
      this.astronautSprite.setAlpha(flash ? 0.45 : 1);
    } else {
      this.astronautSprite.setAlpha(1);
    }

    // Sync props
    const activePropIds = new Set<string>();
    for (const p of this.world.props) {
      activePropIds.add(p.id);
      const img = this.propSprites.get(p.id);
      if (img) {
        img.setPosition(p.x, p.y).setRotation(p.angle);
      }
      const lbl = this.propLabels.get(p.id);
      if (lbl) {
        lbl.setPosition(p.x, p.y + p.radius + 14);
      }
    }
    for (const [id, img] of this.propSprites.entries()) {
      if (!activePropIds.has(id)) {
        img.destroy();
        this.propSprites.delete(id);
        this.propLabels.get(id)?.destroy();
        this.propLabels.delete(id);
      }
    }

    // Sync solar panels
    for (const sp of this.world.solarPanels) {
      const img = this.panelSprites.get(sp.id);
      if (img) {
        img.setPosition(sp.x, sp.y).setRotation(sp.angle);
      }
    }

    // Sync meteoroids
    const activeMeteorIds = new Set<string>();
    for (const m of this.world.meteoroids) {
      activeMeteorIds.add(m.id);
      let img = this.meteorSprites.get(m.id);
      if (!img) {
        img = this.addWorldObject(
          this.add.image(m.x, m.y, 'meteoroid').setOrigin(0.5, 0.62).setDisplaySize(44, 44)
        );
        this.meteorSprites.set(m.id, img);
      }
      img.setPosition(m.x, m.y).setRotation(m.angle);
    }
    for (const [id, img] of this.meteorSprites.entries()) {
      if (!activeMeteorIds.has(id)) {
        img.destroy();
        this.meteorSprites.delete(id);
      }
    }

    // Debris banner visibility
    this.hudDebrisBanner.setVisible(this.screen === 'playing' && this.world.warnings.length > 0);
  }

  private renderOverlayGraphics(): void {
    const nowSec = this.time.now * 0.001;

    // 1. Twinkling starfield
    this.starGraphics.clear();
    const vw = this.scale.width;
    const vh = this.scale.height;
    for (const st of this.stars) {
      const a = st.alpha * (0.65 + 0.35 * Math.sin(nowSec * st.twinkleSpeed + st.phase));
      this.starGraphics.fillStyle(0xdcf4ff, a);
      this.starGraphics.fillCircle(st.x * vw, st.y * vh, st.size);
    }

    // 2. World tether boundary + airlock beacon pulse + mass pack glow
    this.worldDecorGfx.clear();
    const lvl = this.world.level;
    this.worldDecorGfx.lineStyle(2, 0x38e8ff, 0.22);
    this.worldDecorGfx.strokeRect(14, 14, lvl.worldWidth - 28, lvl.worldHeight - 28);

    // Airlock pulsing docking rings
    const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.4);
    this.worldDecorGfx.lineStyle(3, 0x5dffb0, 0.3 + pulse * 0.35);
    this.worldDecorGfx.strokeCircle(lvl.airlock.x, lvl.airlock.y, lvl.airlock.radius + 8 + pulse * 10);
    this.worldDecorGfx.lineStyle(1.5, 0x5dffb0, 0.2);
    this.worldDecorGfx.strokeCircle(lvl.airlock.x, lvl.airlock.y, lvl.airlock.radius + 26);

    // Mass pack badge ring around astronaut
    const packCfg = MASS_PACKS[this.massPack];
    this.worldDecorGfx.lineStyle(2, packCfg.color, 0.42);
    this.worldDecorGfx.strokeCircle(this.world.astronaut.x, this.world.astronaut.y, this.world.astronaut.radius + 7);

    // 3. Aiming indicator & Newton's 3rd Law action-reaction preview
    this.aimGfx.clear();
    if (this.screen === 'playing') {
      const astro = this.world.astronaut;
      const target = this.world.findTargetObject(this.aimWorldX, this.aimWorldY);

      // Subtle reach ring around astronaut
      this.aimGfx.lineStyle(1.5, 0x38e8ff, 0.16);
      this.aimGfx.strokeCircle(astro.x, astro.y, astro.radius + REACH_SURFACE_DISTANCE);

      // Highlight all reachable objects gently
      for (const p of this.world.props) {
        if (p.isTossedWrench) continue;
        const dist = Math.hypot(p.x - astro.x, p.y - astro.y);
        if (dist - astro.radius - p.radius <= REACH_SURFACE_DISTANCE) {
          const isSelected = target && target.id === p.id;
          this.aimGfx.lineStyle(isSelected ? 3 : 1.5, isSelected ? 0xffa73b : 0x38e8ff, isSelected ? 0.92 : 0.36);
          this.aimGfx.strokeCircle(p.x, p.y, p.radius + (isSelected ? 10 : 6));
        }
      }

      // Compute action-reaction preview
      let nx = 1;
      let ny = 0;
      let J = getPushImpulse('toss');
      let objMass = TOSS_WRENCH_MASS;
      let contactX = astro.x;
      let contactY = astro.y;

      if (target && target.kind !== 'astronaut') {
        const dx = target.x - astro.x;
        const dy = target.y - astro.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        nx = dx / d;
        ny = dy / d;
        J = getPushImpulse(target.kind);
        objMass = target.massKg;
        contactX = astro.x + nx * (astro.radius + Math.max(8, (d - astro.radius - target.radius) * 0.5));
        contactY = astro.y + ny * (astro.radius + Math.max(8, (d - astro.radius - target.radius) * 0.5));

        // Tether line to locked target
        this.aimGfx.lineStyle(2, 0xffa73b, 0.55);
        this.aimGfx.lineBetween(astro.x, astro.y, target.x, target.y);
      } else {
        const dx = this.aimWorldX - astro.x;
        const dy = this.aimWorldY - astro.y;
        const d = Math.hypot(dx, dy);
        if (d > 1) {
          nx = dx / d;
          ny = dy / d;
        }
        contactX = astro.x + nx * (astro.radius + 14);
        contactY = astro.y + ny * (astro.radius + 14);
      }

      // Preview equal-length force pair arrows (Action = orange, Reaction = cyan)
      const arrowLen = 28 + (J / 27000) * 44;
      this.drawGlowArrow(this.aimGfx, contactX, contactY, nx, ny, arrowLen, 0xff9f43, 0.72, 3);
      this.drawGlowArrow(this.aimGfx, contactX, contactY, -nx, -ny, arrowLen, 0x38e8ff, 0.72, 3);

      // Predicted recoil velocity dotted trajectory for astronaut (reflects Δv = J / m_astro!)
      const astroDv = J / astro.massKg;
      const predVx = astro.vx - nx * astroDv;
      const predVy = astro.vy - ny * astroDv;
      const dots = 7;
      for (let i = 1; i <= dots; i++) {
        const t = i * 0.11;
        const px = astro.x + predVx * t;
        const py = astro.y + predVy * t;
        const alpha = 0.75 * (1 - i / (dots + 2));
        this.aimGfx.fillStyle(0x38e8ff, alpha);
        this.aimGfx.fillCircle(px, py, Math.max(2.2, 4.5 - i * 0.35));
      }

      // Small predicted object motion dot if locked on an object (shows tiny budge on satellite vs big fling on wrench!)
      if (target) {
        const objDv = J / objMass;
        const ox = target.x + (target.vx + nx * objDv) * 0.45;
        const oy = target.y + (target.vy + ny * objDv) * 0.45;
        this.aimGfx.lineStyle(2, 0xff9f43, 0.42);
        this.aimGfx.lineBetween(target.x, target.y, ox, oy);
      }
    }

    // 4. Active Action-Reaction Force Pair bursts + sparkling particles
    this.fxGfx.clear();
    for (const fp of this.world.forcePairs) {
      const prog = fp.age / fp.duration;
      const alpha = Math.max(0, 1 - Math.pow(prog, 1.5));
      const pop = Math.min(1, prog * 8);
      const len = (36 + (fp.impulse / 27000) * 62) * (0.65 + 0.35 * pop);
      const sep = prog * 18;
      this.drawGlowArrow(
        this.fxGfx,
        fp.x + fp.nx * sep,
        fp.y + fp.ny * sep,
        fp.nx,
        fp.ny,
        len,
        0xff9f43,
        alpha,
        5
      );
      this.drawGlowArrow(
        this.fxGfx,
        fp.x - fp.nx * sep,
        fp.y - fp.ny * sep,
        -fp.nx,
        -fp.ny,
        len,
        0x38e8ff,
        alpha,
        5
      );
    }

    for (const s of this.sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      this.fxGfx.fillStyle(s.color, s.isVent ? a * 0.55 : a);
      this.fxGfx.fillCircle(s.x, s.y, s.size);
    }

    // 5. Screen-border glowing warning arrows for incoming debris showers + off-screen airlock pointer
    this.screenWarningGfx.clear();
    if (this.screen === 'playing') {
      const cam = this.cameras.main;
      const flash = 0.5 + 0.5 * Math.sin(nowSec * 14);

      for (const w of this.world.warnings) {
        // Project world entry point into screen space
        const sx = (w.worldX - cam.scrollX) * cam.zoom + cam.width * (1 - cam.zoom) * 0.5;
        const sy = (w.worldY - cam.scrollY) * cam.zoom + cam.height * (1 - cam.zoom) * 0.5;

        const clampedX = Phaser.Math.Clamp(sx, 36, vw - 36);
        const clampedY = Phaser.Math.Clamp(sy, 76, vh - 36);

        // Glowing warning chevron pointing inward along meteoroid velocity
        this.drawGlowArrow(
          this.screenWarningGfx,
          clampedX,
          clampedY,
          w.dirX,
          w.dirY,
          36,
          0xff453a,
          0.55 + flash * 0.45,
          6
        );
        this.screenWarningGfx.lineStyle(2, 0xffd166, 0.45 + flash * 0.45);
        this.screenWarningGfx.strokeCircle(clampedX, clampedY, 13 + flash * 4);
      }

      // Subtle green airlock indicator arrow on screen edge if airlock is off-screen
      const ax = (lvl.airlock.x - cam.scrollX) * cam.zoom + cam.width * (1 - cam.zoom) * 0.5;
      const ay = (lvl.airlock.y - cam.scrollY) * cam.zoom + cam.height * (1 - cam.zoom) * 0.5;
      if (ax < 24 || ax > vw - 24 || ay < 70 || ay > vh - 24) {
        const dx = ax - vw * 0.5;
        const dy = ay - vh * 0.5;
        const len = Math.max(1, Math.hypot(dx, dy));
        const ux = dx / len;
        const uy = dy / len;
        const ex = Phaser.Math.Clamp(vw * 0.5 + ux * (vw * 0.44), 40, vw - 40);
        const ey = Phaser.Math.Clamp(vh * 0.5 + uy * (vh * 0.4), 84, vh - 46);
        this.drawGlowArrow(this.screenWarningGfx, ex - ux * 18, ey - uy * 18, ux, uy, 24, 0x5dffb0, 0.88, 4);
      }
    }
  }

  private drawGlowArrow(
    gfx: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    nx: number,
    ny: number,
    length: number,
    color: number,
    alpha: number,
    thickness: number
  ): void {
    const ex = x + nx * length;
    const ey = y + ny * length;
    const headLen = Math.min(18, length * 0.38);
    const perpX = -ny;
    const perpY = nx;

    // Outer soft glow
    gfx.lineStyle(thickness + 5, color, alpha * 0.25);
    gfx.lineBetween(x, y, ex, ey);

    // Core bright shaft
    gfx.lineStyle(thickness, color, alpha);
    gfx.lineBetween(x, y, ex, ey);

    // Arrowhead
    const bx = ex - nx * headLen;
    const by = ey - ny * headLen;
    gfx.fillStyle(color, alpha);
    gfx.fillTriangle(
      ex,
      ey,
      bx + perpX * (headLen * 0.55),
      by + perpY * (headLen * 0.55),
      bx - perpX * (headLen * 0.55),
      by - perpY * (headLen * 0.55)
    );
  }

  public getStateSnapshot(): GameStateSnapshot {
    const astro = this.world?.astronaut ?? { x: 0, y: 0, vx: 0, vy: 0, massKg: 100 };
    const airlock = this.world?.level.airlock ?? { x: 0, y: 0 };
    const dist = Math.hypot(astro.x - airlock.x, astro.y - airlock.y);
    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      levelTitle: LEVELS[this.levelIndex]?.title ?? 'LEVEL 1',
      score: this.score,
      lives: this.world?.lives ?? 3,
      maxLives: this.world?.maxLives ?? 3,
      pushes: this.world?.pushes ?? 0,
      massPack: this.massPack,
      astronautMassKg: astro.massKg,
      player: {
        x: Math.round(astro.x),
        y: Math.round(astro.y),
        vx: Math.round(astro.vx),
        vy: Math.round(astro.vy),
        speed: Math.round(Math.hypot(astro.vx, astro.vy)),
      },
      airlock: {
        x: airlock.x,
        y: airlock.y,
        distance: Math.round(dist),
      },
      muted: this.audio?.isMuted() ?? false,
    };
  }
}
