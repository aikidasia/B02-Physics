import Phaser from 'phaser';
import { audio } from '../audio';
import { COOLING_COSTS, CYLINDERS, getCylinderById, INPUT_AREA_A1_CM2, LEVELS } from '../levels';
import { createInitialHydraulicState, LOCK_HOLD_SECONDS, recalcPascal, stepHydraulicPhysics } from '../physics';
import { DEFAULT_SAVE, loadSaveData, persistSaveData } from '../platform';
import { CylinderDef, HydraulicState, LevelDef, SaveData, ScreenState } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  alpha: number;
}

interface GarageSceneData {
  levelIndex?: number;
  resetRun?: boolean;
}

export class GarageScene extends Phaser.Scene {
  // Run & progression state
  private levelIndex = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
  private selectedCylinderId = 'cyl_40';
  private score = 0;
  private lives = 3;
  private screenState: ScreenState = 'playing';
  private elapsedSec = 0;
  private flowPhase = 0;

  // Hydraulic state
  private hydro!: HydraulicState;

  // Visual layers
  private bg!: Phaser.GameObjects.Image;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private mechanic!: Phaser.GameObjects.Image;
  private loadSprite!: Phaser.GameObjects.Image;
  private leverZone!: Phaser.GameObjects.Zone;

  // HUD elements
  private hudGfx!: Phaser.GameObjects.Graphics;
  private levelTitleText!: Phaser.GameObjects.Text;
  private creditsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private integrityText!: Phaser.GameObjects.Text;
  private formulaText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;
  private gaugePressLabel!: Phaser.GameObjects.Text;
  private gaugeTempLabel!: Phaser.GameObjects.Text;
  private rulerLabel!: Phaser.GameObjects.Text;
  private a1WorldLabel!: Phaser.GameObjects.Text;
  private a2WorldLabel!: Phaser.GameObjects.Text;

  // Interactive control console elements
  private consoleContainer!: Phaser.GameObjects.Container;
  private modalContainer!: Phaser.GameObjects.Container;
  private f1ReadoutText?: Phaser.GameObjects.Text;
  private muteBtnText?: Phaser.GameObjects.Text;
  private cylButtons: { id: string; bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text; zone: Phaser.GameObjects.Zone; x: number; y: number; w: number; h: number }[] = [];
  private pumpBtnBg!: Phaser.GameObjects.Graphics;
  private ventBtnBg!: Phaser.GameObjects.Graphics;
  private lowerBtnBg!: Phaser.GameObjects.Graphics;

  // Input flags
  private isDraggingLever = false;
  private lastPointerY = 0;
  private pendingManualLeverDelta = 0;
  private keyPump = false;
  private keyVent = false;
  private keyLower = false;
  private btnPump = false;
  private btnVent = false;
  private btnLower = false;
  private padPrevButtons: boolean[] = [];

  // Particles & camera shake
  private particles: Particle[] = [];
  private shakeTimer = 0;
  private shakeIntensity = 0;

  // Cached layout geometry
  private layoutGeo = {
    w: 1280,
    h: 720,
    topBarH: 48,
    formulaBarY: 54,
    formulaBarH: 38,
    consoleH: 108,
    floorY: 470,
    pitY: 560,
    leftCylX: 290,
    rightCylX: 890,
    gaugeCenterX: 585,
    gaugeY: 430,
    leverPivotX: 215,
    leverPivotY: 448,
    leverLen: 88,
    maxLiftPx: 200,
    spriteScale: 1,
    compact: false,
  };

  constructor() {
    super({ key: 'GarageScene' });
  }

  public init(data?: GarageSceneData): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
    if (data?.resetRun) {
      this.score = 0;
      this.lives = 3;
      this.saveData = { ...DEFAULT_SAVE, ownedCylinders: [...DEFAULT_SAVE.ownedCylinders] };
      this.selectedCylinderId = 'cyl_40';
    }
    this.screenState = 'playing';
    this.elapsedSec = 0;
    this.flowPhase = 0;
    this.particles = [];
    this.isDraggingLever = false;
    this.pendingManualLeverDelta = 0;
    this.keyPump = false;
    this.keyVent = false;
    this.keyLower = false;
    this.btnPump = false;
    this.btnVent = false;
    this.btnLower = false;
    this.shakeTimer = 0;
    this.f1ReadoutText = undefined;
    this.muteBtnText = undefined;
    this.cylButtons = [];
  }

  public create(): void {
    // Hydrate saved credits/cylinders asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      if (!this.scene.isActive('GarageScene')) return;
      // Merge owned cylinders & cooling if higher than default
      for (const cid of loaded.ownedCylinders) {
        if (!this.saveData.ownedCylinders.includes(cid)) {
          this.saveData.ownedCylinders.push(cid);
        }
      }
      this.saveData.credits = Math.max(this.saveData.credits, loaded.credits);
      this.saveData.coolingLevel = Math.max(this.saveData.coolingLevel, loaded.coolingLevel);
      this.saveData.bestScore = Math.max(this.saveData.bestScore, loaded.bestScore);
      this.refreshCylinderButtons();
      this.updateHudTexts();
    });

    this.bg = this.add.image(0, 0, 'garage_cutaway').setOrigin(0.5);
    this.worldGfx = this.add.graphics();
    this.mechanic = this.add.image(0, 0, 'mechanic').setOrigin(0.5, 1);
    this.loadSprite = this.add.image(0, 0, this.currentLevel().spriteKey).setOrigin(0.5, 1);
    this.particleGfx = this.add.graphics();

    // World labels for A1, A2, gauges, and clearance ruler
    this.a1WorldLabel = this.add
      .text(0, 0, 'A₁ = 10 cm²', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        backgroundColor: '#1a1510cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.a2WorldLabel = this.add
      .text(0, 0, 'A₂ = 40 cm² (4×)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fde68a',
        backgroundColor: '#1a1510cc',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.gaugePressLabel = this.add
      .text(0, 0, '1.20 MPa', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fbbf24',
        backgroundColor: '#14110ee0',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);

    this.gaugeTempLabel = this.add
      .text(0, 0, '0% TEMP', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#4ade80',
        backgroundColor: '#14110ee0',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);

    this.rulerLabel = this.add
      .text(0, 0, '0.00 m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fef3c7',
        backgroundColor: '#1c1814ee',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0, 0.5);

    // Interactive lever drag zone in world space
    this.leverZone = this.add.zone(0, 0, 120, 140).setInteractive({ useHandCursor: true });
    this.leverZone.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing') return;
      audio.unlockAndStartMusic();
      this.isDraggingLever = true;
      this.lastPointerY = ptr.y;
      audio.play('lever_clank', { cooldownMs: 140 });
    });

    this.input.on('pointermove', (ptr: Phaser.Input.Pointer) => {
      if (!this.isDraggingLever || !ptr.isDown || this.screenState !== 'playing') return;
      const dy = ptr.y - this.lastPointerY;
      this.lastPointerY = ptr.y;
      if (dy > 0) {
        this.pendingManualLeverDelta += dy / 110;
      } else if (dy < -2) {
        this.hydro.leverAngle = Math.max(0, this.hydro.leverAngle + dy / 110);
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingLever = false;
      this.btnPump = false;
      this.btnVent = false;
      this.btnLower = false;
    });

    // HUD graphics & top texts
    this.hudGfx = this.add.graphics().setDepth(20);
    this.levelTitleText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#fff4dc',
      })
      .setOrigin(0, 0.5)
      .setDepth(21);

    this.creditsText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.scoreText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e5ddd0',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.integrityText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#4ade80',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.formulaText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fde68a',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.statusText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fef3c7',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    this.hintText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#d6cbb8',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(21);

    // Console & Modal containers
    this.consoleContainer = this.add.container(0, 0).setDepth(25);
    this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);

    // Initialize level physics
    this.startLevel(this.levelIndex);

    // Build interactive controls & keyboard bindings
    this.bindKeyboard();
    this.layout(this.scale.width, this.scale.height);

    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
    });
  }

  private currentLevel(): LevelDef {
    return LEVELS[this.levelIndex] ?? LEVELS[0];
  }

  private startLevel(index: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.currentLevel();

    // Auto-select the widest owned cylinder that makes sense, or keep current if owned
    if (!this.saveData.ownedCylinders.includes(this.selectedCylinderId)) {
      this.selectedCylinderId = 'cyl_40';
    }
    const cyl = getCylinderById(this.selectedCylinderId);
    // Start F1 slightly below or near optimal so player immediately engages with Pascal math
    const idealF1 = Math.ceil((lvl.loadWeightKN / (cyl.areaCm2 / INPUT_AREA_A1_CM2)) * 0.9);
    const startF1 = Math.max(5, Math.min(30, idealF1));

    this.hydro = createInitialHydraulicState(cyl.areaCm2, startF1);
    this.screenState = 'playing';
    this.modalContainer.setVisible(false).removeAll(true);

    if (this.loadSprite) {
      this.loadSprite.setTexture(lvl.spriteKey);
    }

    this.syncWindowHandle();
    this.updateHudTexts();
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-SPACE', () => {
      if (this.screenState !== 'playing') return;
      audio.unlockAndStartMusic();
      if (!this.keyPump) audio.play('lever_clank', { cooldownMs: 120 });
      this.keyPump = true;
    });
    kb.on('keyup-SPACE', () => {
      this.keyPump = false;
    });

    kb.on('keydown-DOWN', () => {
      if (this.screenState !== 'playing') return;
      audio.unlockAndStartMusic();
      if (!this.keyPump) audio.play('lever_clank', { cooldownMs: 120 });
      this.keyPump = true;
    });
    kb.on('keyup-DOWN', () => {
      this.keyPump = false;
    });

    kb.on('keydown-V', () => {
      if (this.screenState !== 'playing') return;
      audio.unlockAndStartMusic();
      this.keyVent = true;
    });
    kb.on('keyup-V', () => {
      this.keyVent = false;
    });

    kb.on('keydown-R', () => {
      if (this.screenState !== 'playing') return;
      audio.unlockAndStartMusic();
      this.keyLower = true;
    });
    kb.on('keyup-R', () => {
      this.keyLower = false;
    });

    kb.on('keydown-LEFT', () => this.adjustF1(-1));
    kb.on('keydown-A', () => this.adjustF1(-1));
    kb.on('keydown-RIGHT', () => this.adjustF1(1));
    kb.on('keydown-D', () => this.adjustF1(1));
    kb.on('keydown-Q', () => this.adjustF1(-5));
    kb.on('keydown-E', () => this.adjustF1(5));

    const numKeys = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'];
    numKeys.forEach((k, idx) => {
      kb.on(`keydown-${k}`, () => {
        const cyl = CYLINDERS[idx];
        if (cyl) this.selectCylinder(cyl.id);
      });
    });
  }

  private adjustF1(delta: number): void {
    if (this.screenState !== 'playing') return;
    audio.unlockAndStartMusic();
    const next = Math.max(4, Math.min(36, this.hydro.forceF1 + delta));
    if (next !== this.hydro.forceF1) {
      this.hydro.forceF1 = next;
      recalcPascal(this.hydro);
      audio.play('ui_click', { rate: delta > 0 ? 1.08 : 0.92 });
      this.updateHudTexts();
      this.syncWindowHandle();
    }
  }

  private selectCylinder(id: string): void {
    if (this.screenState !== 'playing') return;
    audio.unlockAndStartMusic();
    if (!this.saveData.ownedCylinders.includes(id)) {
      this.openShopModal(false);
      return;
    }
    if (this.selectedCylinderId === id) return;
    this.selectedCylinderId = id;
    const cyl = getCylinderById(id);
    this.hydro.areaA2 = cyl.areaCm2;
    recalcPascal(this.hydro);
    audio.play('cylinder_swap');
    this.refreshCylinderButtons();
    this.updateHudTexts();
    this.syncWindowHandle();
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 480 || w < 880;
    const topBarH = compact ? 40 : 48;
    const formulaBarY = topBarH + 4;
    const formulaBarH = compact ? 30 : 38;
    const consoleH = compact ? 92 : 106;

    const playableTop = formulaBarY + formulaBarH + 8;
    const playableBottom = h - consoleH - 8;
    const playableH = Math.max(180, playableBottom - playableTop);

    const floorY = playableTop + playableH * 0.68;
    const pitY = playableBottom - 16;
    const maxLiftPx = Math.max(84, playableH * 0.44);

    const leftCylX = Math.max(150, w * 0.23);
    const rightCylX = Math.min(w - 175, w * 0.72);
    const gaugeCenterX = (leftCylX + rightCylX) * 0.5;
    const gaugeY = floorY - Math.min(58, playableH * 0.14);
    const leverPivotX = leftCylX - (compact ? 64 : 84);
    const leverPivotY = floorY - 12;
    const leverLen = compact ? 66 : 86;
    const spriteScale = Math.min(w / 1280, h / 720);

    this.layoutGeo = {
      w,
      h,
      topBarH,
      formulaBarY,
      formulaBarH,
      consoleH,
      floorY,
      pitY,
      leftCylX,
      rightCylX,
      gaugeCenterX,
      gaugeY,
      leverPivotX,
      leverPivotY,
      leverLen,
      maxLiftPx,
      spriteScale,
      compact,
    };

    // Scale background to cover full viewport
    const scaleBg = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(scaleBg);

    // Position mechanic next to brass lever
    const mechScale = Math.max(0.32, Math.min(0.62, spriteScale * 0.54));
    this.mechanic.setPosition(leverPivotX - (compact ? 30 : 42), floorY + 2).setScale(mechScale);

    // Lever drag zone
    this.leverZone.setPosition(leverPivotX + 18, leverPivotY - leverLen * 0.45).setSize(120, 140);

    // Position top HUD texts
    const leftSafe = compact ? 52 : 20; // leave room for host Play menu on phones
    const topCenterY = topBarH * 0.5;
    this.levelTitleText
      .setPosition(leftSafe, topCenterY)
      .setFontSize(compact ? '13px' : '17px');

    this.creditsText
      .setPosition(w * 0.52, topCenterY)
      .setFontSize(compact ? '12px' : '14px');

    this.scoreText
      .setPosition(w * 0.64, topCenterY)
      .setFontSize(compact ? '12px' : '14px');

    this.integrityText
      .setPosition(w * 0.77, topCenterY)
      .setFontSize(compact ? '11px' : '13px');

    this.formulaText
      .setPosition(w * 0.5, formulaBarY + formulaBarH * 0.5)
      .setFontSize(compact ? '11px' : '13px');

    this.statusText
      .setPosition(w * 0.5, formulaBarY + formulaBarH + (compact ? 12 : 16))
      .setFontSize(compact ? '12px' : '14px');

    this.hintText
      .setPosition(w * 0.5, formulaBarY + formulaBarH + (compact ? 26 : 34))
      .setFontSize(compact ? '10px' : '12px')
      .setVisible(!compact);

    // Rebuild bottom control console & top-right buttons cleanly for this viewport
    this.buildControlConsole();
    this.drawHudChrome();
    this.updateHudTexts();

    // Reposition modal if open
    if (this.modalContainer.visible) {
      const mScale = Math.min(1, (w - 28) / 660, (h - 28) / 410);
      this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);
    }
  }

  private drawHudChrome(): void {
    const { w, topBarH, formulaBarY, formulaBarH } = this.layoutGeo;
    this.hudGfx.clear();

    // Top bar
    this.hudGfx.fillStyle(0x141210, 0.92);
    this.hudGfx.fillRect(0, 0, w, topBarH);
    this.hudGfx.lineStyle(2, 0xb87b22, 0.85);
    this.hudGfx.lineBetween(0, topBarH, w, topBarH);

    // Formula bar
    this.hudGfx.fillStyle(0x1b1713, 0.88);
    this.hudGfx.fillRoundedRect(14, formulaBarY, w - 28, formulaBarH, 6);
    this.hudGfx.lineStyle(1, 0xd49434, 0.7);
    this.hudGfx.strokeRoundedRect(14, formulaBarY, w - 28, formulaBarH, 6);
  }

  private buildControlConsole(): void {
    this.consoleContainer.removeAll(true);
    this.cylButtons = [];

    const { w, h, topBarH, consoleH, compact } = this.layoutGeo;
    const cy = h - consoleH;

    // Top-right SHOP & MUTE buttons
    const topBtnH = compact ? 30 : 34;
    const topBtnY = (topBarH - topBtnH) * 0.5;
    const muteW = compact ? 52 : 64;
    const shopW = compact ? 64 : 84;
    const muteX = w - 12 - muteW;
    const shopX = muteX - 8 - shopW;

    const shopBg = this.add.graphics();
    shopBg.fillStyle(0x3a2a14, 1);
    shopBg.fillRoundedRect(shopX, topBtnY, shopW, topBtnH, 5);
    shopBg.lineStyle(1.5, 0xf59e0b, 1);
    shopBg.strokeRoundedRect(shopX, topBtnY, shopW, topBtnH, 5);
    const shopTxt = this.add
      .text(shopX + shopW / 2, topBtnY + topBtnH / 2, 'UPGRADES', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#fde68a',
      })
      .setOrigin(0.5);
    const shopZone = this.add
      .zone(shopX + shopW / 2, topBtnY + topBtnH / 2, shopW, topBtnH)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (this.screenState === 'playing') {
          audio.unlockAndStartMusic();
          audio.play('ui_click');
          this.openShopModal(false);
        }
      });

    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x262320, 1);
    muteBg.fillRoundedRect(muteX, topBtnY, muteW, topBtnH, 5);
    muteBg.lineStyle(1.5, 0x8a7962, 1);
    muteBg.strokeRoundedRect(muteX, topBtnY, muteW, topBtnH, 5);
    this.muteBtnText = this.add
      .text(muteX + muteW / 2, topBtnY + topBtnH / 2, audio.isMuted() ? 'MUTE' : 'SFX ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '10px' : '11px',
        fontStyle: 'bold',
        color: '#e5ddd0',
      })
      .setOrigin(0.5);
    const muteZone = this.add
      .zone(muteX + muteW / 2, topBtnY + topBtnH / 2, muteW, topBtnH)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        audio.unlockAndStartMusic();
        const muted = audio.toggleMute();
        this.muteBtnText?.setText(muted ? 'MUTE' : 'SFX ON');
      });

    this.consoleContainer.add([shopBg, shopTxt, shopZone, muteBg, this.muteBtnText, muteZone]);

    // Console backdrop plate
    const bg = this.add.graphics();
    bg.fillStyle(0x161310, 0.96);
    bg.fillRect(0, cy, w, consoleH);
    bg.lineStyle(2, 0xb87b22, 0.9);
    bg.lineBetween(0, cy, w, cy);
    this.consoleContainer.add(bg);

    // 3 non-overlapping console panels:
    // Left (29%): F1 Input Weight Controls
    // Center (37%): A2 Cylinder Selector
    // Right (34%): PUMP / VENT / LOWER Action Controls
    const pad = 10;
    const p1X = pad;
    const p1W = Math.floor(w * 0.28) - pad;
    const p2X = p1X + p1W + pad;
    const p2W = Math.floor(w * 0.37) - pad;
    const p3X = p2X + p2W + pad;
    const p3W = w - p3X - pad;

    const panelTop = cy + 8;
    const panelH = consoleH - 14;

    const panelFrames = this.add.graphics();
    for (const [px, pw] of [
      [p1X, p1W],
      [p2X, p2W],
      [p3X, p3W],
    ]) {
      panelFrames.fillStyle(0x211d18, 1);
      panelFrames.fillRoundedRect(px, panelTop, pw, panelH, 6);
      panelFrames.lineStyle(1, 0x5c4a32, 0.9);
      panelFrames.strokeRoundedRect(px, panelTop, pw, panelH, 6);
    }
    this.consoleContainer.add(panelFrames);

    // --- PANEL 1: INPUT FORCE F1 ---
    const p1Title = this.add
      .text(p1X + p1W / 2, panelTop + 12, 'INPUT FORCE (F₁)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#f59e0b',
      })
      .setOrigin(0.5);
    this.consoleContainer.add(p1Title);

    const btnY = panelTop + panelH * 0.60;
    const btnH = Math.max(40, panelH - 30);
    const smallBtnW = Math.max(34, Math.min(48, (p1W - 84) / 4));
    const readoutW = Math.max(64, p1W - smallBtnW * 4 - 24);
    const totalP1RowW = smallBtnW * 4 + readoutW + 16;
    let curX = p1X + (p1W - totalP1RowW) / 2;

    const makeF1Btn = (label: string, delta: number) => {
      const bx = curX + smallBtnW / 2;
      const g = this.add.graphics();
      g.fillStyle(0x3a2f22, 1);
      g.fillRoundedRect(curX, btnY - btnH / 2, smallBtnW, btnH, 5);
      g.lineStyle(1.5, 0xd49434, 0.9);
      g.strokeRoundedRect(curX, btnY - btnH / 2, smallBtnW, btnH, 5);
      const t = this.add
        .text(bx, btnY, label, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '14px',
          fontStyle: 'bold',
          color: '#fff4dc',
        })
        .setOrigin(0.5);
      const z = this.add
        .zone(bx, btnY, smallBtnW, btnH)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.adjustF1(delta));
      this.consoleContainer.add([g, t, z]);
      curX += smallBtnW + 4;
    };

    makeF1Btn('-5', -5);
    makeF1Btn('-1', -1);

    const rBox = this.add.graphics();
    rBox.fillStyle(0x12100d, 1);
    rBox.fillRoundedRect(curX, btnY - btnH / 2, readoutW, btnH, 5);
    rBox.lineStyle(1.5, 0xf59e0b, 0.8);
    rBox.strokeRoundedRect(curX, btnY - btnH / 2, readoutW, btnH, 5);
    this.f1ReadoutText = this.add
      .text(curX + readoutW / 2, btnY, `${this.hydro.forceF1} kN`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5);
    this.consoleContainer.add([rBox, this.f1ReadoutText]);
    curX += readoutW + 4;

    makeF1Btn('+1', 1);
    makeF1Btn('+5', 5);

    // --- PANEL 2: OUTPUT CYLINDER A2 ---
    const p2Title = this.add
      .text(p2X + p2W / 2, panelTop + 12, 'OUTPUT CYLINDER (A₂) • MULTIPLIER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#f59e0b',
      })
      .setOrigin(0.5);
    this.consoleContainer.add(p2Title);

    const chipGap = 5;
    const chipW = (p2W - 14 - chipGap * (CYLINDERS.length - 1)) / CYLINDERS.length;
    const chipH = Math.max(40, panelH - 30);
    CYLINDERS.forEach((cyl, idx) => {
      const cx = p2X + 7 + idx * (chipW + chipGap);
      const cyChip = btnY - chipH / 2;
      const g = this.add.graphics();
      const t = this.add
        .text(cx + chipW / 2, btnY, '', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '10px' : '11px',
          fontStyle: 'bold',
          color: '#fff4dc',
          align: 'center',
        })
        .setOrigin(0.5);
      const z = this.add
        .zone(cx + chipW / 2, btnY, chipW, chipH)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.selectCylinder(cyl.id));
      this.consoleContainer.add([g, t, z]);
      this.cylButtons.push({ id: cyl.id, bg: g, label: t, zone: z, x: cx, y: cyChip, w: chipW, h: chipH });
    });
    this.refreshCylinderButtons();

    // --- PANEL 3: PUMP / VENT / LOWER ACTIONS ---
    const p3Title = this.add
      .text(p3X + p3W / 2, panelTop + 12, 'HYDRAULIC CONTROLS (OR DRAG LEVER)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '10px' : '12px',
        fontStyle: 'bold',
        color: '#f59e0b',
      })
      .setOrigin(0.5);
    this.consoleContainer.add(p3Title);

    const actGap = 6;
    const pumpW = Math.floor((p3W - 14 - actGap * 2) * 0.46);
    const ventW = Math.floor((p3W - 14 - actGap * 2) * 0.27);
    const lowerW = p3W - 14 - actGap * 2 - pumpW - ventW;
    const actH = Math.max(42, panelH - 30);
    const actTop = btnY - actH / 2;

    const pumpX = p3X + 7;
    this.pumpBtnBg = this.add.graphics();
    const pumpTxt = this.add
      .text(pumpX + pumpW / 2, btnY, compact ? 'HOLD PUMP' : 'HOLD PUMP [SPACE]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '13px' : '14px',
        fontStyle: 'bold',
        color: '#1b1307',
      })
      .setOrigin(0.5);
    const pumpZone = this.add
      .zone(pumpX + pumpW / 2, btnY, pumpW, actH)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (this.screenState !== 'playing') return;
        audio.unlockAndStartMusic();
        audio.play('lever_clank', { cooldownMs: 120 });
        this.btnPump = true;
      })
      .on('pointerup', () => {
        this.btnPump = false;
      })
      .on('pointerout', () => {
        this.btnPump = false;
      });

    const ventX = pumpX + pumpW + actGap;
    this.ventBtnBg = this.add.graphics();
    const ventTxt = this.add
      .text(ventX + ventW / 2, btnY, compact ? 'VENT' : 'VENT [V]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '12px' : '13px',
        fontStyle: 'bold',
        color: '#fff4dc',
      })
      .setOrigin(0.5);
    const ventZone = this.add
      .zone(ventX + ventW / 2, btnY, ventW, actH)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (this.screenState !== 'playing') return;
        audio.unlockAndStartMusic();
        this.btnVent = true;
      })
      .on('pointerup', () => {
        this.btnVent = false;
      })
      .on('pointerout', () => {
        this.btnVent = false;
      });

    const lowerX = ventX + ventW + actGap;
    this.lowerBtnBg = this.add.graphics();
    const lowerTxt = this.add
      .text(lowerX + lowerW / 2, btnY, compact ? 'LOWER' : 'LOWER [R]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '12px' : '13px',
        fontStyle: 'bold',
        color: '#e5ddd0',
      })
      .setOrigin(0.5);
    const lowerZone = this.add
      .zone(lowerX + lowerW / 2, btnY, lowerW, actH)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        if (this.screenState !== 'playing') return;
        audio.unlockAndStartMusic();
        this.btnLower = true;
      })
      .on('pointerup', () => {
        this.btnLower = false;
      })
      .on('pointerout', () => {
        this.btnLower = false;
      });

    this.consoleContainer.add([
      this.pumpBtnBg,
      pumpTxt,
      pumpZone,
      this.ventBtnBg,
      ventTxt,
      ventZone,
      this.lowerBtnBg,
      lowerTxt,
      lowerZone,
    ]);

    this.drawActionButtons(pumpX, ventX, lowerX, actTop, pumpW, ventW, lowerW, actH);
  }

  private drawActionButtons(
    pumpX: number,
    ventX: number,
    lowerX: number,
    actTop: number,
    pumpW: number,
    ventW: number,
    lowerW: number,
    actH: number
  ): void {
    this.pumpBtnBg.clear();
    this.pumpBtnBg.fillStyle(this.hydro?.isPumping ? 0xfbbf24 : 0xe09622, 1);
    this.pumpBtnBg.fillRoundedRect(pumpX, actTop, pumpW, actH, 6);
    this.pumpBtnBg.lineStyle(2, 0xfde68a, 1);
    this.pumpBtnBg.strokeRoundedRect(pumpX, actTop, pumpW, actH, 6);

    this.ventBtnBg.clear();
    const hot = (this.hydro?.heat ?? 0) >= 70;
    this.ventBtnBg.fillStyle(hot ? 0xc2410c : 0x5c2b1e, 1);
    this.ventBtnBg.fillRoundedRect(ventX, actTop, ventW, actH, 6);
    this.ventBtnBg.lineStyle(1.5, hot ? 0xfdba74 : 0xd97757, 1);
    this.ventBtnBg.strokeRoundedRect(ventX, actTop, ventW, actH, 6);

    this.lowerBtnBg.clear();
    this.lowerBtnBg.fillStyle(0x2f343a, 1);
    this.lowerBtnBg.fillRoundedRect(lowerX, actTop, lowerW, actH, 6);
    this.lowerBtnBg.lineStyle(1.5, 0x8b95a1, 0.9);
    this.lowerBtnBg.strokeRoundedRect(lowerX, actTop, lowerW, actH, 6);
  }

  private refreshCylinderButtons(): void {
    for (const btn of this.cylButtons) {
      const cyl = getCylinderById(btn.id);
      const owned = this.saveData.ownedCylinders.includes(btn.id);
      const active = this.selectedCylinderId === btn.id;
      const mult = cyl.areaCm2 / INPUT_AREA_A1_CM2;

      btn.bg.clear();
      if (active) {
        btn.bg.fillStyle(0xb45309, 1);
        btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.bg.lineStyle(2, 0xfde68a, 1);
        btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.label.setColor('#fffbeb');
      } else if (owned) {
        btn.bg.fillStyle(0x322b23, 1);
        btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.bg.lineStyle(1, 0x927858, 0.9);
        btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.label.setColor('#e5ddd0');
      } else {
        btn.bg.fillStyle(0x1b1815, 0.85);
        btn.bg.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.bg.lineStyle(1, 0x4a4035, 0.7);
        btn.bg.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 5);
        btn.label.setColor('#8a7e70');
      }
      btn.label.setText(owned ? `${cyl.areaCm2}\n${mult}×` : `${cyl.areaCm2}\n$${cyl.cost}`);
    }
  }

  private updateHudTexts(): void {
    const lvl = this.currentLevel();
    const mult = this.hydro.areaA2 / this.hydro.areaA1;

    this.levelTitleText.setText(`BAY 0${lvl.id}/5 • ${lvl.title}`);
    this.creditsText.setText(`$${this.saveData.credits}`);
    this.scoreText.setText(`SCORE ${this.score}`);

    const integ = Math.round(this.hydro.integrity);
    this.integrityText.setText(lvl.isDelicate ? `SPAN ${integ}%` : `CHASSIS ${integ}%`);
    this.integrityText.setColor(integ > 60 ? '#4ade80' : integ > 30 ? '#fbbf24' : '#f87171');

    const safeStr = lvl.isDelicate ? `SAFE ≤ ${lvl.safeMaxForceKN}` : `MAX ${lvl.safeMaxForceKN}`;
    this.formulaText.setText(
      `F₁=${this.hydro.forceF1}kN / A₁=${this.hydro.areaA1}cm² → P=${this.hydro.pressureMPa.toFixed(2)}MPa → F₂=${this.hydro.forceF2.toFixed(0)}kN  |  LOAD ${lvl.loadWeightKN}kN (${safeStr})  |  STROKE 1:${mult}`
    );

    this.statusText.setText(this.hydro.statusMessage);
    const toneColors: Record<HydraulicState['statusTone'], string> = {
      info: '#fef3c7',
      good: '#4ade80',
      warn: '#fbbf24',
      danger: '#f87171',
    };
    this.statusText.setColor(toneColors[this.hydro.statusTone]);
    this.hintText.setText(`TIP: ${lvl.hint}`);

    if (this.f1ReadoutText) {
      this.f1ReadoutText.setText(`${this.hydro.forceF1} kN`);
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad || this.screenState !== 'playing') return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.padPrevButtons[idx];

    this.btnPump = this.btnPump || pressed(0) || pressed(7); // A or RT
    this.btnVent = this.btnVent || pressed(1) || pressed(2); // B or X
    this.btnLower = this.btnLower || pressed(3) || pressed(6); // Y or LT

    if (justPressed(14)) this.adjustF1(-1); // D-pad left
    if (justPressed(15)) this.adjustF1(1);  // D-pad right
    if (justPressed(4) || justPressed(5)) {
      const owned = this.saveData.ownedCylinders;
      const curIdx = owned.indexOf(this.selectedCylinderId);
      const nextIdx = (curIdx + (justPressed(5) ? 1 : -1) + owned.length) % owned.length;
      this.selectCylinder(owned[nextIdx]);
    }

    this.padPrevButtons = pad.buttons.map((b) => b.pressed);
  }

  public stepDeterministic(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.advanceSimulation(dt);
      remaining -= dt;
    }
    this.renderCutawayWorld();
    this.updateHudTexts();
    this.syncWindowHandle();
  }

  private advanceSimulation(dt: number): void {
    this.elapsedSec += dt;
    if (this.screenState !== 'playing') {
      this.updateParticles(dt);
      return;
    }

    this.hydro.isPumping = this.keyPump || this.btnPump;
    this.hydro.isVenting = this.keyVent || this.btnVent;
    this.hydro.isReleasing = this.keyLower || this.btnLower;

    const manualDelta = this.pendingManualLeverDelta;
    this.pendingManualLeverDelta = 0;

    const lvl = this.currentLevel();
    const events = stepHydraulicPhysics(
      this.hydro,
      lvl,
      dt,
      this.elapsedSec,
      this.saveData.coolingLevel,
      manualDelta
    );

    this.flowPhase += this.hydro.fluidFlow * dt * 2.4;

    // Trigger audio & particle VFX from simulation events
    if (events.pumpedFluid) {
      audio.play('hydraulic_hiss', { cooldownMs: 360, rate: 0.92 + this.hydro.pressureMPa * 0.1 });
      if (this.hydro.outputVelocity > 0.04) {
        audio.play('metal_creak', { cooldownMs: 650, rate: lvl.isDelicate ? 1.15 : 0.9 });
      }
    }
    if (events.insufficientForce) {
      audio.play('lever_clank', { cooldownMs: 380, rate: 0.72 });
    }
    if (events.slamDamage > 0) {
      audio.play('damage_crunch', { cooldownMs: 420 });
      this.shakeTimer = 0.25;
      this.shakeIntensity = 6;
      this.spawnSparks(this.layoutGeo.rightCylX, this.layoutGeo.floorY - 40, 8);
    }
    if (events.heatWarning) {
      audio.play('alarm_beep', { cooldownMs: 700 });
      this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 1);
    }
    if (events.vented) {
      audio.play('vent_steam', { cooldownMs: 480, volume: 0.4 });
      this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 2);
    }
    if (events.overheatTriggered) {
      audio.play('vent_steam', { cooldownMs: 100, volume: 0.85 });
      audio.play('alarm_beep', { cooldownMs: 100 });
      this.shakeTimer = 0.45;
      this.shakeIntensity = 9;
      this.spawnSteam(this.layoutGeo.gaugeCenterX + 46, this.layoutGeo.gaugeY - 32, 18);
    }
    if (events.released) {
      audio.play('hydraulic_hiss', { cooldownMs: 420, rate: 0.75 });
    }

    if (events.failedIntegrity) {
      this.lives = Math.max(0, this.lives - 1);
      this.openGameOverModal();
    } else if (events.lockedIn) {
      this.handleLevelClear();
    }

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
    this.updateParticles(dt);
  }

  private handleLevelClear(): void {
    const lvl = this.currentLevel();
    audio.play('level_clear');

    const integrityBonus = Math.round(this.hydro.integrity * 2);
    const levelScore = 500 + lvl.id * 150 + integrityBonus;
    const earnedCredits = lvl.rewardCredits + Math.round(this.hydro.integrity * 0.5);

    this.score += levelScore;
    this.saveData.credits += earnedCredits;
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    this.saveData.highestLevel = Math.max(this.saveData.highestLevel, Math.min(LEVELS.length, this.levelIndex + 2));
    void persistSaveData(this.saveData);

    this.syncWindowHandle();

    if (this.levelIndex >= LEVELS.length - 1) {
      this.openVictoryModal(levelScore, earnedCredits);
    } else {
      this.openShopModal(true, levelScore, earnedCredits);
    }
  }

  private openShopModal(isLevelClear: boolean, levelScore = 0, earnedCredits = 0): void {
    this.screenState = 'shop';
    this.syncWindowHandle();
    this.modalContainer.removeAll(true).setVisible(true);

    const { w, h } = this.layoutGeo;
    const mScale = Math.min(1, (w - 28) / 660, (h - 28) / 410);
    this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);

    // Dim backdrop
    const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 0x0a0806, 0.72).setInteractive();
    const plate = this.add.graphics();
    plate.fillStyle(0x181511, 0.98);
    plate.fillRoundedRect(-320, -195, 640, 390, 10);
    plate.lineStyle(3, 0xd49434, 1);
    plate.strokeRoundedRect(-320, -195, 640, 390, 10);

    const titleStr = isLevelClear
      ? `BAY 0${this.currentLevel().id} CLEARED! • GARAGE UPGRADES`
      : 'GARAGE CYLINDER & COOLING BAY';
    const title = this.add
      .text(0, -166, titleStr, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5);

    const summaryStr = isLevelClear
      ? `F₁=${this.hydro.forceF1}kN → F₂=${this.hydro.forceF2.toFixed(0)}kN  |  +$${earnedCredits} CREDITS  |  +${levelScore} PTS  |  BALANCE: $${this.saveData.credits}`
      : `CREDITS AVAILABLE: $${this.saveData.credits}  •  SWAP WIDER A₂ FOR HIGHER FORCE MULTIPLIER`;
    const summary = this.add
      .text(0, -134, summaryStr, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e5ddd0',
      })
      .setOrigin(0.5);

    this.modalContainer.add([dim, plate, title, summary]);

    // Cylinder upgrade cards (4 purchasable cylinders in a 2x2 grid)
    const upgradeCyls = CYLINDERS.filter((c) => c.cost > 0);
    upgradeCyls.forEach((cyl: CylinderDef, idx: number) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = col === 0 ? -152 : 152;
      const cy = row === 0 ? -62 : 26;
      const owned = this.saveData.ownedCylinders.includes(cyl.id);
      const canBuy = !owned && this.saveData.credits >= cyl.cost;

      const card = this.add.graphics();
      card.fillStyle(owned ? 0x1e2c1d : canBuy ? 0x2b2216 : 0x1e1b18, 1);
      card.fillRoundedRect(cx - 142, cy - 36, 284, 72, 7);
      card.lineStyle(2, owned ? 0x4ade80 : canBuy ? 0xf59e0b : 0x52483c, 1);
      card.strokeRoundedRect(cx - 142, cy - 36, 284, 72, 7);

      const nameTxt = this.add
        .text(cx - 128, cy - 20, `${cyl.name} CYLINDER`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#fff4dc',
        })
        .setOrigin(0, 0.5);

      const descTxt = this.add
        .text(cx - 128, cy + 4, cyl.desc, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          color: '#cbbba4',
        })
        .setOrigin(0, 0.5);

      const btnTxt = this.add
        .text(cx + 128, cy - 8, owned ? 'OWNED' : `$${cyl.cost}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '14px',
          fontStyle: 'bold',
          color: owned ? '#4ade80' : canBuy ? '#fbbf24' : '#8a7e70',
        })
        .setOrigin(1, 0.5);

      const zone = this.add
        .zone(cx, cy, 284, 72)
        .setInteractive({ useHandCursor: canBuy })
        .on('pointerdown', () => {
          if (!canBuy) return;
          this.saveData.credits -= cyl.cost;
          this.saveData.ownedCylinders.push(cyl.id);
          this.selectedCylinderId = cyl.id;
          this.hydro.areaA2 = cyl.areaCm2;
          recalcPascal(this.hydro);
          audio.play('cylinder_swap');
          void persistSaveData(this.saveData);
          this.refreshCylinderButtons();
          this.openShopModal(isLevelClear, levelScore, earnedCredits);
        });

      this.modalContainer.add([card, nameTxt, descTxt, btnTxt, zone]);
    });

    // Cooling Fins upgrade bar
    const coolLv = this.saveData.coolingLevel;
    const coolMaxed = coolLv >= COOLING_COSTS.length;
    const coolCost = coolMaxed ? 0 : COOLING_COSTS[coolLv];
    const canBuyCool = !coolMaxed && this.saveData.credits >= coolCost;

    const coolCard = this.add.graphics();
    coolCard.fillStyle(coolMaxed ? 0x1e2c1d : canBuyCool ? 0x1c2832 : 0x1e1b18, 1);
    coolCard.fillRoundedRect(-294, 78, 588, 48, 7);
    coolCard.lineStyle(2, coolMaxed ? 0x4ade80 : canBuyCool ? 0x38bdf8 : 0x52483c, 1);
    coolCard.strokeRoundedRect(-294, 78, 588, 48, 7);

    const coolTitle = this.add
      .text(-278, 102, `OIL COOLING FINS (LV ${coolLv}/2) — Reduces overheat rate by ${(coolLv + 1) * 22}%`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0, 0.5);

    const coolBtn = this.add
      .text(278, 102, coolMaxed ? 'MAXED' : `BUY $${coolCost}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: coolMaxed ? '#4ade80' : canBuyCool ? '#38bdf8' : '#8a7e70',
      })
      .setOrigin(1, 0.5);

    const coolZone = this.add
      .zone(0, 102, 588, 48)
      .setInteractive({ useHandCursor: canBuyCool })
      .on('pointerdown', () => {
        if (!canBuyCool) return;
        this.saveData.credits -= coolCost;
        this.saveData.coolingLevel += 1;
        audio.play('cylinder_swap');
        void persistSaveData(this.saveData);
        this.openShopModal(isLevelClear, levelScore, earnedCredits);
      });

    // Continue / Next Job CTA button
    const ctaBg = this.add.graphics();
    ctaBg.fillStyle(0xe09622, 1);
    ctaBg.fillRoundedRect(-120, 138, 240, 44, 7);
    ctaBg.lineStyle(2, 0xfde68a, 1);
    ctaBg.strokeRoundedRect(-120, 138, 240, 44, 7);

    const ctaText = this.add
      .text(0, 160, isLevelClear ? 'NEXT JOB →' : 'BACK TO BAY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#1b1307',
      })
      .setOrigin(0.5);

    const ctaZone = this.add
      .zone(0, 160, 240, 44)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        audio.play('lever_clank');
        if (isLevelClear) {
          this.startLevel(this.levelIndex + 1);
          this.refreshCylinderButtons();
        } else {
          this.modalContainer.setVisible(false).removeAll(true);
          this.screenState = 'playing';
          this.syncWindowHandle();
        }
      });

    this.modalContainer.add([coolCard, coolTitle, coolBtn, coolZone, ctaBg, ctaText, ctaZone]);
  }

  private openGameOverModal(): void {
    this.screenState = 'gameover';
    this.syncWindowHandle();
    this.modalContainer.removeAll(true).setVisible(true);

    const { w, h } = this.layoutGeo;
    const mScale = Math.min(1, (w - 28) / 520, (h - 28) / 300);
    this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);

    const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 0x0a0806, 0.75).setInteractive();
    const plate = this.add.graphics();
    plate.fillStyle(0x1f1312, 0.98);
    plate.fillRoundedRect(-250, -130, 500, 260, 10);
    plate.lineStyle(3, 0xef4444, 1);
    plate.strokeRoundedRect(-250, -130, 500, 260, 10);

    const title = this.add
      .text(0, -82, 'STRUCTURE DAMAGED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#f87171',
      })
      .setOrigin(0.5);

    const msg = this.add
      .text(
        0,
        -20,
        'Excess force or overheat drop buckled the span.\nMatch F₂ inside the safe band and vent heat early!',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          color: '#f3e8e8',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const retryBg = this.add.graphics();
    retryBg.fillStyle(0xe09622, 1);
    retryBg.fillRoundedRect(-110, 48, 220, 48, 7);
    retryBg.lineStyle(2, 0xfde68a, 1);
    retryBg.strokeRoundedRect(-110, 48, 220, 48, 7);

    const retryTxt = this.add
      .text(0, 72, 'RETRY JOB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#1b1307',
      })
      .setOrigin(0.5);

    const retryZone = this.add
      .zone(0, 72, 220, 48)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        audio.play('lever_clank');
        this.startLevel(this.levelIndex);
      });

    this.modalContainer.add([dim, plate, title, msg, retryBg, retryTxt, retryZone]);
  }

  private openVictoryModal(levelScore: number, earnedCredits: number): void {
    this.screenState = 'victory';
    this.syncWindowHandle();
    this.modalContainer.removeAll(true).setVisible(true);

    const { w, h } = this.layoutGeo;
    const mScale = Math.min(1, (w - 28) / 560, (h - 28) / 320);
    this.modalContainer.setPosition(w / 2, h / 2).setScale(mScale);

    const dim = this.add.rectangle(0, 0, w / mScale + 40, h / mScale + 40, 0x0a0806, 0.76).setInteractive();
    const plate = this.add.graphics();
    plate.fillStyle(0x161b14, 0.98);
    plate.fillRoundedRect(-270, -145, 540, 290, 10);
    plate.lineStyle(3, 0x4ade80, 1);
    plate.strokeRoundedRect(-270, -145, 540, 290, 10);

    const title = this.add
      .text(0, -96, 'ALL BAYS CLEARED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#4ade80',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, -54, 'MASTER HYDRAULIC ENGINEER • PASCAL’S PRINCIPLE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        0,
        0,
        `FINAL SCORE: ${this.score} (+${levelScore})\nTOTAL CREDITS: $${this.saveData.credits} (+$${earnedCredits})\nEvery monster truck & delicate bridge span lifted safely!`,
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '16px',
          color: '#e5f5e5',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    const playBg = this.add.graphics();
    playBg.fillStyle(0xe09622, 1);
    playBg.fillRoundedRect(-120, 68, 240, 48, 7);
    playBg.lineStyle(2, 0xfde68a, 1);
    playBg.strokeRoundedRect(-120, 68, 240, 48, 7);

    const playTxt = this.add
      .text(0, 92, 'PLAY NEW SHIFT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '19px',
        fontStyle: 'bold',
        color: '#1b1307',
      })
      .setOrigin(0.5);

    const playZone = this.add
      .zone(0, 92, 240, 48)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        audio.play('lever_clank');
        this.scene.restart({ levelIndex: 0, resetRun: true });
      });

    this.modalContainer.add([dim, plate, title, sub, stats, playBg, playTxt, playZone]);
  }

  private spawnSteam(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 90) break;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 45,
        vy: -55 - Math.random() * 75,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 6 + Math.random() * 10,
        color: 0xe2e8f0,
        alpha: 0.72,
      });
    }
  }

  private spawnSparks(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 90) break;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 60,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 180,
        vy: -90 - Math.random() * 110,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.25,
        size: 2.5 + Math.random() * 2.5,
        color: 0xfbbf24,
        alpha: 1,
      });
    }
  }

  private updateParticles(dt: number): void {
    this.particleGfx.clear();
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.color === 0xfbbf24) {
        p.vy += 360 * dt; // gravity for sparks
      }
      const t = 1 - p.life / p.maxLife;
      this.particleGfx.fillStyle(p.color, p.alpha * t);
      this.particleGfx.fillCircle(p.x, p.y, p.size * (p.color === 0xe2e8f0 ? 1 + (1 - t) * 0.9 : t));
    }
  }

  private renderCutawayWorld(): void {
    const g = this.worldGfx;
    g.clear();

    const {
      w,
      floorY,
      pitY,
      leftCylX,
      rightCylX,
      gaugeCenterX,
      gaugeY,
      leverPivotX,
      leverPivotY,
      leverLen,
      maxLiftPx,
      spriteScale,
      compact,
    } = this.layoutGeo;

    const lvl = this.currentLevel();
    const cyl = getCylinderById(this.selectedCylinderId);

    const shakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;
    const shakeY = this.shakeTimer > 0 ? (Math.random() - 0.5) * this.shakeIntensity : 0;

    // 1. Cutaway subterranean hydraulic pit recess
    g.fillStyle(0x0f0d0b, 0.84);
    g.fillRect(0, floorY, w, pitY - floorY + 40);
    g.lineStyle(3, 0x4a3f34, 1);
    g.lineBetween(0, floorY, w, floorY);

    // 2. Hydraulic Cylinder Dimensions
    const cylTopY = floorY - 2;
    const cylH = Math.max(66, pitY - cylTopY - 8);
    const leftW = compact ? 36 : 46;
    const rightW = Math.round((compact ? 68 : 88) * cyl.widthScale);

    // Compute piston positions
    const inputStrokePx = this.hydro.leverAngle * (cylH * 0.52);
    const inputPistonY = cylTopY + 12 + inputStrokePx;

    const liftFrac = Math.max(0, Math.min(1, this.hydro.outputHeightM / lvl.maxHeightM));
    const liftPx = liftFrac * maxLiftPx;
    const outputPlatformY = floorY - 14 - liftPx;
    const outputPistonY = cylTopY + cylH * 0.62 - liftFrac * (cylH * 0.44);

    // 3. Connecting Amber Hydraulic Pipe (U-pipe between Left and Right Cylinders)
    const pipeY = pitY - 6;
    const pressureGlow = Math.min(1, 0.55 + this.hydro.pressureMPa * 0.22);
    const oilColor = this.hydro.heat > 75 ? 0xf97316 : 0xf59e0b;

    // Outer steel pipe jacket
    g.lineStyle(compact ? 18 : 24, 0x2a2520, 1);
    g.beginPath();
    g.moveTo(leftCylX, cylTopY + cylH - 8);
    g.lineTo(leftCylX, pipeY);
    g.lineTo(rightCylX, pipeY);
    g.lineTo(rightCylX, cylTopY + cylH - 8);
    g.strokePath();

    // Inner glowing amber oil channel
    g.lineStyle(compact ? 10 : 14, oilColor, pressureGlow);
    g.beginPath();
    g.moveTo(leftCylX, cylTopY + cylH - 8);
    g.lineTo(leftCylX, pipeY);
    g.lineTo(rightCylX, pipeY);
    g.lineTo(rightCylX, cylTopY + cylH - 8);
    g.strokePath();

    // Animated fluid bubbles along horizontal pipe
    g.fillStyle(0xfef08a, 0.9);
    const bubbleCount = 8;
    for (let i = 0; i < bubbleCount; i++) {
      let frac = (this.flowPhase + i / bubbleCount) % 1;
      if (frac < 0) frac += 1;
      const bx = leftCylX + (rightCylX - leftCylX) * frac;
      g.fillCircle(bx, pipeY, compact ? 2.5 : 3.5);
    }

    // Brass pipe flanges
    g.fillStyle(0xb87b22, 1);
    g.fillRect(leftCylX - 16, pipeY - 12, 32, 6);
    g.fillRect(rightCylX - 16, pipeY - 12, 32, 6);

    // 4. LEFT INPUT CYLINDER (A1)
    g.fillStyle(0x1f1b18, 1);
    g.fillRoundedRect(leftCylX - leftW / 2 - 6, cylTopY, leftW + 12, cylH, 4);
    g.lineStyle(2, 0x9c8b78, 1);
    g.strokeRoundedRect(leftCylX - leftW / 2 - 6, cylTopY, leftW + 12, cylH, 4);

    // Amber oil inside Left Cylinder
    const leftOilH = Math.max(8, cylTopY + cylH - inputPistonY);
    g.fillStyle(oilColor, 0.9);
    g.fillRect(leftCylX - leftW / 2, inputPistonY, leftW, leftOilH);

    // Input Piston Head & Rod
    g.fillStyle(0xd49434, 1);
    g.fillRect(leftCylX - leftW / 2, inputPistonY - 10, leftW, 10);
    g.fillStyle(0x94a3b8, 1);
    g.fillRect(leftCylX - 6, inputPistonY - 56, 12, 46);

    // Stacked Cast-Iron Counterweight Plates showing F1 visually!
    const plateCount = Math.max(1, Math.min(8, Math.round(this.hydro.forceF1 / 4)));
    for (let i = 0; i < plateCount; i++) {
      const py = inputPistonY - 62 - i * 7;
      g.fillStyle(i % 2 === 0 ? 0x475569 : 0x334155, 1);
      g.fillRoundedRect(leftCylX - 24, py, 48, 6, 2);
      g.lineStyle(1, 0x94a3b8, 0.7);
      g.strokeRoundedRect(leftCylX - 24, py, 48, 6, 2);
    }

    // 5. BRASS HYDRAULIC LEVER (Interactive!)
    g.fillStyle(0x3a3228, 1);
    g.fillRoundedRect(leverPivotX - 16, leverPivotY - 8, 32, 22, 4);
    g.lineStyle(2, 0xd49434, 1);
    g.strokeRoundedRect(leverPivotX - 16, leverPivotY - 8, 32, 22, 4);

    // Lever arm angle: -50 deg (up) to +25 deg (pulled down)
    const angleRad = Phaser.Math.DegToRad(-50 + this.hydro.leverAngle * 75);
    const handleX = leverPivotX + Math.cos(angleRad) * leverLen;
    const handleY = leverPivotY + Math.sin(angleRad) * leverLen;

    // Linkage bar from lever to input piston rod
    g.lineStyle(4, 0x94a3b8, 0.9);
    g.lineBetween(
      leverPivotX + Math.cos(angleRad) * (leverLen * 0.45),
      leverPivotY + Math.sin(angleRad) * (leverLen * 0.45),
      leftCylX,
      inputPistonY - 46
    );

    // Brass lever rod & red/brass grip
    g.lineStyle(7, 0xd49434, 1);
    g.lineBetween(leverPivotX, leverPivotY, handleX, handleY);
    g.fillStyle(0xb91c1c, 1);
    g.fillCircle(handleX, handleY, compact ? 10 : 12);
    g.lineStyle(2, 0xfde68a, 1);
    g.strokeCircle(handleX, handleY, compact ? 10 : 12);

    // 6. RIGHT OUTPUT CYLINDER (A2)
    g.fillStyle(0x1f1b18, 1);
    g.fillRoundedRect(rightCylX - rightW / 2 - 8, cylTopY, rightW + 16, cylH, 5);
    g.lineStyle(2.5, 0xd49434, 0.95);
    g.strokeRoundedRect(rightCylX - rightW / 2 - 8, cylTopY, rightW + 16, cylH, 5);

    // Amber oil inside Right Cylinder
    const rightOilH = Math.max(10, cylTopY + cylH - outputPistonY);
    g.fillStyle(oilColor, 0.92);
    g.fillRect(rightCylX - rightW / 2, outputPistonY, rightW, rightOilH);
    // Oil specular highlight
    g.fillStyle(0xfef08a, 0.25);
    g.fillRect(rightCylX - rightW / 2 + 4, outputPistonY + 3, 10, Math.max(4, rightOilH - 6));

    // Output Piston Head & Heavy Steel Lift Ram
    g.fillStyle(0xd49434, 1);
    g.fillRect(rightCylX - rightW / 2, outputPistonY - 12, rightW, 12);
    const ramW = Math.max(18, Math.min(34, rightW * 0.34));
    g.fillStyle(0xcbd5e1, 1);
    g.fillRect(rightCylX - ramW / 2, outputPlatformY + 10, ramW, Math.max(10, outputPistonY - 12 - (outputPlatformY + 10)));
    g.lineStyle(2, 0x475569, 1);
    g.strokeRect(rightCylX - ramW / 2, outputPlatformY + 10, ramW, Math.max(10, outputPistonY - 12 - (outputPlatformY + 10)));

    // Heavy Steel Lift Platform with Hazard Stripes
    const platW = compact ? 220 : 285;
    g.fillStyle(0x334155, 1);
    g.fillRoundedRect(rightCylX - platW / 2 + shakeX, outputPlatformY + shakeY, platW, 14, 3);
    g.lineStyle(2, 0xf59e0b, 1);
    g.strokeRoundedRect(rightCylX - platW / 2 + shakeX, outputPlatformY + shakeY, platW, 14, 3);

    // Position the stranded Monster Truck / Loader / Bridge Span cleanly on the lift platform
    const isBridge = lvl.spriteKey.startsWith('bridge');
    const loadScale = Math.max(0.32, Math.min(0.62, spriteScale * (isBridge ? 0.56 : 0.52)));
    this.loadSprite.setScale(loadScale);
    this.loadSprite.setPosition(rightCylX + shakeX, outputPlatformY + 4 + shakeY);

    // Subtle stress tint on delicate load if slamming
    if (this.hydro.forceF2 > lvl.safeMaxForceKN && this.hydro.isPumping) {
      this.loadSprite.setTint(0xff9999);
    } else {
      this.loadSprite.clearTint();
    }

    // 7. ANALOG PRESSURE & HEAT GAUGES (Center Manifold)
    const gaugeR = compact ? 28 : 36;
    const pGaugeX = gaugeCenterX - (compact ? 40 : 50);
    const tGaugeX = gaugeCenterX + (compact ? 40 : 50);

    // Brass manifold stand connecting to pipe
    g.lineStyle(6, 0x785928, 1);
    g.lineBetween(pGaugeX, gaugeY + gaugeR, pGaugeX, pipeY);
    g.lineBetween(tGaugeX, gaugeY + gaugeR, tGaugeX, pipeY);

    this.drawAnalogGauge(
      g,
      pGaugeX,
      gaugeY,
      gaugeR,
      Math.min(1, this.hydro.displayedPressureMPa / 3.5),
      0xf59e0b,
      0xef4444
    );
    this.drawAnalogGauge(
      g,
      tGaugeX,
      gaugeY,
      gaugeR,
      Math.min(1, this.hydro.heat / 100),
      0x4ade80,
      0xef4444
    );

    // 8. RIGHT-SIDE CLEARANCE RULER & TARGET ZONE BAND
    const rulerX = Math.min(w - 64, rightCylX + platW / 2 + 24);
    const rulerBottomY = floorY - 14;
    const rulerTopY = rulerBottomY - maxLiftPx;

    // Ruler track
    g.fillStyle(0x181512, 0.9);
    g.fillRoundedRect(rulerX - 8, rulerTopY - 8, 16, maxLiftPx + 16, 4);
    g.lineStyle(1, 0x786a58, 0.9);
    g.strokeRoundedRect(rulerX - 8, rulerTopY - 8, 16, maxLiftPx + 16, 4);

    // Target clearance zone (glowing emerald green)
    const targetMinFrac = Math.max(0, (lvl.targetHeightM - lvl.toleranceM) / lvl.maxHeightM);
    const targetMaxFrac = Math.min(1, (lvl.targetHeightM + lvl.toleranceM) / lvl.maxHeightM);
    const zoneTopY = rulerBottomY - targetMaxFrac * maxLiftPx;
    const zoneBotY = rulerBottomY - targetMinFrac * maxLiftPx;
    const inTarget = Math.abs(this.hydro.outputHeightM - lvl.targetHeightM) <= lvl.toleranceM;

    g.fillStyle(0x22c55e, inTarget ? 0.55 : 0.30);
    g.fillRect(rulerX - 6, zoneTopY, 12, Math.max(6, zoneBotY - zoneTopY));
    // Dashed horizontal target laser line across right bay
    g.lineStyle(2, 0x4ade80, inTarget ? 0.95 : 0.55);
    const targetCenterY = rulerBottomY - (lvl.targetHeightM / lvl.maxHeightM) * maxLiftPx;
    g.lineBetween(rightCylX - platW / 2 - 10, targetCenterY, rulerX - 10, targetCenterY);

    // Current platform height marker
    g.fillStyle(inTarget ? 0x4ade80 : 0xfbbf24, 1);
    g.fillTriangle(
      rulerX - 10,
      outputPlatformY,
      rulerX - 18,
      outputPlatformY - 5,
      rulerX - 18,
      outputPlatformY + 5
    );

    // Lock-In Progress Arc when holding inside Target Zone
    if (this.hydro.lockTimer > 0.02) {
      const lockFrac = Math.min(1, this.hydro.lockTimer / LOCK_HOLD_SECONDS);
      g.lineStyle(5, 0x4ade80, 1);
      g.beginPath();
      g.arc(rightCylX, targetCenterY - 46, 22, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lockFrac);
      g.strokePath();
    }

    // Position world labels cleanly beside cylinders (clear of bottom console)
    this.a1WorldLabel
      .setOrigin(1, 0.5)
      .setPosition(leftCylX - leftW / 2 - 12, cylTopY + cylH * 0.52)
      .setText(`A₁=${this.hydro.areaA1}cm²`);
    this.a2WorldLabel
      .setOrigin(0, 0.5)
      .setPosition(rightCylX + rightW / 2 + 12, cylTopY + cylH * 0.52)
      .setText(`A₂=${this.hydro.areaA2}cm² (${this.hydro.areaA2 / this.hydro.areaA1}×)`);

    this.gaugePressLabel
      .setPosition(pGaugeX, gaugeY + gaugeR + 13)
      .setText(`P: ${this.hydro.displayedPressureMPa.toFixed(2)} MPa`);
    this.gaugeTempLabel
      .setPosition(tGaugeX, gaugeY + gaugeR + 13)
      .setText(`HEAT: ${Math.round(this.hydro.heat)}%`)
      .setColor(this.hydro.heat >= 75 ? '#f87171' : this.hydro.heat >= 45 ? '#fbbf24' : '#4ade80');

    this.rulerLabel
      .setPosition(rulerX + 12, outputPlatformY)
      .setText(`${this.hydro.outputHeightM.toFixed(2)}m`)
      .setColor(inTarget ? '#4ade80' : '#fef3c7');
  }

  private drawAnalogGauge(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    frac: number,
    normalColor: number,
    dangerColor: number
  ): void {
    // Brass bezel & dark dial face
    g.fillStyle(0x181512, 1);
    g.fillCircle(cx, cy, r);
    g.lineStyle(3, 0xd49434, 1);
    g.strokeCircle(cx, cy, r);

    // Safe & Danger arc segments
    g.lineStyle(4, normalColor, 0.8);
    g.beginPath();
    g.arc(cx, cy, r - 6, Phaser.Math.DegToRad(135), Phaser.Math.DegToRad(315));
    g.strokePath();

    g.lineStyle(4, dangerColor, 0.9);
    g.beginPath();
    g.arc(cx, cy, r - 6, Phaser.Math.DegToRad(315), Phaser.Math.DegToRad(405));
    g.strokePath();

    // Needle
    const clamped = Math.max(0, Math.min(1, frac));
    const needleRad = Phaser.Math.DegToRad(135 + clamped * 270);
    g.lineStyle(2.5, 0xfef3c7, 1);
    g.lineBetween(cx, cy, cx + Math.cos(needleRad) * (r - 8), cy + Math.sin(needleRad) * (r - 8));
    g.fillStyle(0xd49434, 1);
    g.fillCircle(cx, cy, 4);
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    window.game.state.screen = this.screenState;
    window.game.state.score = this.score;
    window.game.state.lives = this.lives;
    window.game.state.level = this.levelIndex + 1;
    window.game.state.credits = this.saveData.credits;
    window.game.state.player = {
      forceF1: this.hydro.forceF1,
      areaA1: this.hydro.areaA1,
      areaA2: this.hydro.areaA2,
      forceF2: this.hydro.forceF2,
      pressureMPa: this.hydro.pressureMPa,
      outputHeightM: this.hydro.outputHeightM,
      heat: this.hydro.heat,
      integrity: this.hydro.integrity,
    };
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.pollGamepad();
    this.advanceSimulation(dt);
    this.renderCutawayWorld();
    this.updateHudTexts();
    this.syncWindowHandle();
  }
}
