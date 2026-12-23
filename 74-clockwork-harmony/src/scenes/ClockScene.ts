import Phaser from 'phaser';
import { audioManager } from '../audio';
import {
  BOB_OPTIONS,
  LEVELS,
  TARGET_PERIOD_SEC,
  computePeriod,
  computeTargetLength,
} from '../levels';
import { DEFAULT_SAVE, persistSaveData, registerAutoSave } from '../platform';
import { LevelConfig, SaveData } from '../types';

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
  lineWidth: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class ClockScene extends Phaser.Scene {
  // Data & state
  private levelIndex = 0;
  private level!: LevelConfig;
  private saveData!: SaveData;
  private rodLength = 0.25;
  private bobId = 1;
  private simTime = 0;
  private pendulumPhase = 0;
  private lastHalfCycleIdx = 0;
  private lastMetronomeBeat = 0;

  // Calibration & lockup
  private calibrating = false;
  private beatsLocked = 0;
  private gearLockedUp = false;
  private gearLockupTimer = 0;
  private lockupCountThisLevel = 0;
  private levelComplete = false;
  private modalOpen: 'none' | 'complete' | 'colonies' = 'none';

  // Blackout state
  private blackoutTimer = 0;
  private blackoutActive = false;
  private blackoutAlpha = 0;

  // Magnetic wrench visual arc
  private wrenchArcTimer = 0;
  private massHintShown = false;

  // Layout anchors
  private viewW = 1280;
  private viewH = 720;
  private caseX = 640;
  private caseY = 360;
  private caseScale = 1;
  private pivotX = 640;
  private pivotY = 300;
  private maxVisRodPx = 220;
  private minVisRodPx = 60;

  // Slider bounds in screen coords
  private sliderX = 960;
  private sliderTopY = 200;
  private sliderBottomY = 420;
  private draggingSlider = false;

  // Display objects
  private bg!: Phaser.GameObjects.Image;
  private skyGlow!: Phaser.GameObjects.Rectangle;
  private gearBgLeft!: Phaser.GameObjects.Image;
  private gearBgRight!: Phaser.GameObjects.Image;
  private gearEscapement!: Phaser.GameObjects.Image;
  private clockCase!: Phaser.GameObjects.Image;
  private clockHandsGfx!: Phaser.GameObjects.Graphics;
  private beamGfx!: Phaser.GameObjects.Graphics;
  private pendulumRodGfx!: Phaser.GameObjects.Graphics;
  private bobSprite!: Phaser.GameObjects.Sprite;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private horologist!: Phaser.GameObjects.Image;
  private blackoutOverlay!: Phaser.GameObjects.Rectangle;
  private blackoutEchoGfx!: Phaser.GameObjects.Graphics;

  // Top HUD
  private topHudGfx!: Phaser.GameObjects.Graphics;
  private stageTitleText!: Phaser.GameObjects.Text;
  private scoreHudText!: Phaser.GameObjects.Text;
  private noteBannerText!: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;
  private blackoutBanner!: Phaser.GameObjects.Text;
  private lockupBanner!: Phaser.GameObjects.Text;

  // Top-right buttons
  private coloniesBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnLabel!: Phaser.GameObjects.Text;
  private resetBtn!: Phaser.GameObjects.Container;

  // Right Control Console
  private consoleGfx!: Phaser.GameObjects.Graphics;
  private gravityReadout!: Phaser.GameObjects.Text;
  private periodReadout!: Phaser.GameObjects.Text;
  private formulaReadout!: Phaser.GameObjects.Text;
  private syncStatusText!: Phaser.GameObjects.Text;
  private lengthReadout!: Phaser.GameObjects.Text;
  private bobMassLabel!: Phaser.GameObjects.Text;
  private sliderTrackHit!: Phaser.GameObjects.Rectangle;
  private sliderMinusBtn!: Phaser.GameObjects.Container;
  private sliderPlusBtn!: Phaser.GameObjects.Container;
  private bobButtons: Phaser.GameObjects.Container[] = [];
  private bobBtnBgs: Phaser.GameObjects.Graphics[] = [];
  private engageBtn!: Phaser.GameObjects.Container;
  private engageBtnBg!: Phaser.GameObjects.Graphics;
  private engageBtnLabel!: Phaser.GameObjects.Text;
  private syncMeterGfx!: Phaser.GameObjects.Graphics;
  private sealsGfx!: Phaser.GameObjects.Graphics;

  // Overlays
  private modalContainer!: Phaser.GameObjects.Container;

  // Particles & ripples
  private ripples: Ripple[] = [];
  private sparks: Spark[] = [];

  // Input keys
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyShift?: Phaser.Input.Keyboard.Key;

  // Cleanup refs
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private unsubscribeAutoSave?: () => void;

  constructor() {
    super({ key: 'ClockScene' });
  }

  public init(data?: { levelIndex?: number }): void {
    this.saveData = (this.registry.get('saveData') as SaveData | undefined) ?? structuredClone(DEFAULT_SAVE);
    const reqIdx = typeof data?.levelIndex === 'number' ? data.levelIndex : 0;
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, reqIdx));
    this.level = LEVELS[this.levelIndex];

    this.rodLength = this.level.initialLength;
    this.bobId = this.level.initialBobId;
    this.simTime = 0;
    this.pendulumPhase = 0;
    this.lastHalfCycleIdx = 0;
    this.lastMetronomeBeat = 0;

    this.calibrating = false;
    this.beatsLocked = 0;
    this.gearLockedUp = false;
    this.gearLockupTimer = 0;
    this.lockupCountThisLevel = 0;
    this.levelComplete = false;
    this.modalOpen = 'none';

    this.blackoutTimer = this.level.hasBlackout ? 4.5 : 0;
    this.blackoutActive = false;
    this.blackoutAlpha = 0;
    this.wrenchArcTimer = 0;
    this.massHintShown = false;
    this.draggingSlider = false;
    this.toastTimer = 0;
    this.ripples = [];
    this.sparks = [];
    this.bobButtons = [];
    this.bobBtnBgs = [];
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#160e08');
    audioManager.setBlackoutDampening(false);

    // 1. Background & atmosphere
    this.bg = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5);
    this.skyGlow = this.add.rectangle(0, 0, 100, 100, this.level.windowTint, 0.1).setOrigin(0.5);

    // 2. Mechanical gears behind the clock
    this.gearBgLeft = this.add.image(0, 0, 'gear_large').setAlpha(0.82);
    this.gearBgRight = this.add.image(0, 0, 'gear_large').setAlpha(0.75);
    this.gearEscapement = this.add.image(0, 0, 'gear_small').setAlpha(0.92);

    // 3. Clock Case + Metronome Beam + Live Pendulum
    this.clockCase = this.add.image(0, 0, 'clock_case').setOrigin(0.5);
    this.clockHandsGfx = this.add.graphics();
    this.beamGfx = this.add.graphics();
    this.pendulumRodGfx = this.add.graphics();
    this.bobSprite = this.add.sprite(0, 0, 'pendulum_bobs', BOB_OPTIONS[this.bobId].frameIndex).setOrigin(0.5, 0.51);
    this.sealsGfx = this.add.graphics();

    // 4. Master Horologist standing to the left of the mechanism
    this.horologist = this.add.image(0, 0, 'horologist').setOrigin(0.5, 1);

    // 5. FX layer (chime ripples, magnetic wrench arc, sparks)
    this.fxGfx = this.add.graphics();

    // 6. Sudden Blackout darkness overlay (covers the clock & workshop, leaves acoustic echoes & controls visible)
    this.blackoutOverlay = this.add.rectangle(0, 0, 100, 100, 0x070403, 0).setOrigin(0.5);
    this.blackoutEchoGfx = this.add.graphics();

    // 7. Top HUD & Control Console
    this.createHudAndConsole();

    // 8. Modal container (on top of everything)
    this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);

    // 9. Input bindings
    this.bindInputs();

    // 10. Layout & resize listener
    this.layout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // 11. Autosave registration
    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    this.events.once('shutdown', () => {
      audioManager.setBlackoutDampening(false);
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = undefined;
      }
    });

    this.syncWindowHandle();
  }

  private createHudAndConsole(): void {
    this.topHudGfx = this.add.graphics().setDepth(20);
    this.consoleGfx = this.add.graphics().setDepth(20);
    this.syncMeterGfx = this.add.graphics().setDepth(22);

    this.stageTitleText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fbe3a4',
      })
      .setDepth(22);

    this.scoreHudText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#e5c17b',
      })
      .setDepth(22);

    this.noteBannerText = this.add
      .text(0, 0, this.level.horologistNote, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#f2e0be',
        align: 'center',
        backgroundColor: '#1f130acc',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(22);

    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#ffe596',
        backgroundColor: '#2a190ce6',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5)
      .setDepth(35)
      .setVisible(false);

    this.blackoutBanner = this.add
      .text(0, 0, 'BLACKOUT — TUNE BY ECHO PITCH!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#ffd27d',
        backgroundColor: '#1a0c06e6',
        padding: { x: 12, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(36)
      .setVisible(false);

    this.lockupBanner = this.add
      .text(0, 0, 'GEAR LOCKUP! TIMING DRIFTED — RETRYING', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#ff9685',
        backgroundColor: '#3a0e0ae8',
        padding: { x: 14, y: 7 },
      })
      .setOrigin(0.5)
      .setDepth(37)
      .setVisible(false);

    // Top-right small brass buttons
    this.coloniesBtn = this.makePillButton('COLONIES', 102, 36, () => {
      audioManager.unlock();
      audioManager.playSfx('ui_click', 0.6);
      this.openColoniesModal();
    });

    this.muteBtn = this.makePillButton(audioManager.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', 108, 36, () => {
      audioManager.unlock();
      const muted = audioManager.toggleMute();
      this.saveData.muted = muted;
      this.muteBtnLabel.setText(muted ? 'SOUND: OFF' : 'SOUND: ON');
      persistSaveData(this.saveData);
    });
    this.muteBtnLabel = this.muteBtn.getByName('label') as Phaser.GameObjects.Text;

    this.resetBtn = this.makePillButton('RESET', 76, 36, () => {
      audioManager.unlock();
      audioManager.playSfx('ui_click', 0.6);
      this.scene.restart({ levelIndex: this.levelIndex });
    });

    // Right Console Texts
    this.gravityReadout = this.add
      .text(0, 0, `GRAVITY  g = ${this.level.gravity.toFixed(2)} m/s²`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#e8c47a',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.periodReadout = this.add
      .text(0, 0, 'T = 1.000 s', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '26px',
        color: '#ffe596',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.syncStatusText = this.add
      .text(0, 0, 'TARGET: 1.000 s', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e5c17b',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.formulaReadout = this.add
      .text(0, 0, 'T = 2π √(L / g)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#bfa16c',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.lengthReadout = this.add
      .text(0, 0, 'ROD LENGTH L = 0.250 m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#f7de9c',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    this.bobMassLabel = this.add
      .text(0, 0, 'BOB MASS · MAGNETIC WRENCH', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#c9a66b',
      })
      .setOrigin(0.5, 0)
      .setDepth(22);

    // Interactive slider hit zone
    this.sliderTrackHit = this.add
      .rectangle(0, 0, 76, 200, 0xffffff, 0.001)
      .setDepth(24)
      .setInteractive({ useHandCursor: true });

    this.sliderTrackHit.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.modalOpen !== 'none' || this.gearLockedUp) return;
      audioManager.unlock();
      this.draggingSlider = true;
      this.updateLengthFromPointerY(pointer.y);
    });

    this.sliderMinusBtn = this.makePillButton('−', 44, 38, () => {
      if (this.modalOpen !== 'none' || this.gearLockedUp) return;
      audioManager.unlock();
      this.nudgeRodLength(-0.004);
      audioManager.playSfx('ui_click', 0.45);
    });

    this.sliderPlusBtn = this.makePillButton('+', 44, 38, () => {
      if (this.modalOpen !== 'none' || this.gearLockedUp) return;
      audioManager.unlock();
      this.nudgeRodLength(0.004);
      audioManager.playSfx('ui_click', 0.45);
    });

    // 3 Bob Mass buttons (Magnetic Wrench)
    for (let i = 0; i < BOB_OPTIONS.length; i++) {
      const opt = BOB_OPTIONS[i];
      const container = this.add.container(0, 0).setDepth(24);
      const bg = this.add.graphics();
      const label = this.add
        .text(0, 0, `${opt.shortLabel}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '13px',
          color: '#fbe3a4',
        })
        .setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, 72, 40, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        if (this.modalOpen !== 'none' || this.gearLockedUp) return;
        audioManager.unlock();
        this.selectBob(opt.id);
      });
      container.add([bg, label, hit]);
      this.bobButtons.push(container);
      this.bobBtnBgs.push(bg);
    }

    // Engage Calibration Lock button
    this.engageBtn = this.add.container(0, 0).setDepth(24);
    this.engageBtnBg = this.add.graphics();
    this.engageBtnLabel = this.add
      .text(0, 0, 'ENGAGE LOCK', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#231206',
      })
      .setOrigin(0.5);
    const engageHit = this.add.rectangle(0, 0, 220, 48, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    engageHit.on('pointerdown', () => {
      if (this.modalOpen !== 'none') return;
      audioManager.unlock();
      this.engageCalibration();
    });
    this.engageBtn.add([this.engageBtnBg, this.engageBtnLabel, engageHit]);

    this.refreshBobButtons();
    this.refreshStageHeader();
  }

  private makePillButton(
    text: string,
    w: number,
    h: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(25);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x4b2f16 : 0x2b190c, 0.94);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2, hover ? 0xf6cf76 : 0xb58438, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    draw(false);
    const lbl = this.add
      .text(0, 0, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#f8e0a4',
      })
      .setOrigin(0.5)
      .setName('label');
    const hit = this.add
      .rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', onClick);
    c.add([g, lbl, hit]);
    return c;
  }

  private bindInputs(): void {
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.keyW = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyShift = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);

    this.input.keyboard?.on('keydown-ONE', () => {
      if (this.modalOpen === 'none' && !this.gearLockedUp) {
        audioManager.unlock();
        this.selectBob(0);
      }
    });
    this.input.keyboard?.on('keydown-TWO', () => {
      if (this.modalOpen === 'none' && !this.gearLockedUp) {
        audioManager.unlock();
        this.selectBob(1);
      }
    });
    this.input.keyboard?.on('keydown-THREE', () => {
      if (this.modalOpen === 'none' && !this.gearLockedUp) {
        audioManager.unlock();
        this.selectBob(2);
      }
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.modalOpen === 'none') {
        audioManager.unlock();
        this.engageCalibration();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.modalOpen === 'none') {
        audioManager.unlock();
        this.engageCalibration();
      }
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.modalOpen === 'none') {
        this.scene.restart({ levelIndex: this.levelIndex });
      }
    });
    this.input.keyboard?.on('keydown-M', () => {
      const muted = audioManager.toggleMute();
      this.saveData.muted = muted;
      this.muteBtnLabel.setText(muted ? 'SOUND: OFF' : 'SOUND: ON');
      persistSaveData(this.saveData);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingSlider && pointer.isDown) {
        this.updateLengthFromPointerY(pointer.y);
      }
    });
    this.input.on('pointerup', () => {
      this.draggingSlider = false;
    });
  }

  private layout(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    const compact = h < 480 || w < 860;
    const pad = compact ? 10 : 16;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.skyGlow.setPosition(w / 2, h / 2).setSize(w, h);
    this.blackoutOverlay.setPosition(w / 2, h / 2).setSize(w, h);

    // Top HUD bar
    const topBarH = compact ? 44 : 52;
    this.topHudGfx.clear();
    this.topHudGfx.fillStyle(0x1b1008, 0.86);
    this.topHudGfx.fillRect(0, 0, w, topBarH);
    this.topHudGfx.lineStyle(2, 0xb88636, 0.85);
    this.topHudGfx.lineBetween(0, topBarH, w, topBarH);

    // Leave top-left breathing room on phones (host menu)
    const leftSafe = compact ? 52 : 18;
    this.stageTitleText
      .setFontSize(compact ? '15px' : '20px')
      .setPosition(leftSafe, compact ? 12 : 13);

    // Top-right buttons
    const btnY = topBarH / 2;
    this.resetBtn.setPosition(w - pad - 38, btnY).setScale(compact ? 0.88 : 1);
    this.muteBtn.setPosition(w - pad - (compact ? 124 : 136), btnY).setScale(compact ? 0.88 : 1);
    this.coloniesBtn.setPosition(w - pad - (compact ? 222 : 248), btnY).setScale(compact ? 0.88 : 1);

    this.scoreHudText
      .setFontSize(compact ? '13px' : '15px')
      .setPosition(w - pad - (compact ? 295 : 330), btnY)
      .setOrigin(1, 0.5);

    // Right console dimensions
    const consoleW = compact ? Math.min(250, Math.floor(w * 0.34)) : Math.min(300, Math.floor(w * 0.28));
    const consoleX = w - pad - consoleW;
    const consoleTop = topBarH + (compact ? 8 : 14);
    const consoleH = h - consoleTop - (compact ? 8 : 14);
    const consoleCx = consoleX + consoleW / 2;

    // Draw console brass plate
    this.consoleGfx.clear();
    this.consoleGfx.fillStyle(0x1b1109, 0.9);
    this.consoleGfx.fillRoundedRect(consoleX, consoleTop, consoleW, consoleH, 12);
    this.consoleGfx.lineStyle(2.5, 0xc8963e, 0.95);
    this.consoleGfx.strokeRoundedRect(consoleX, consoleTop, consoleW, consoleH, 12);

    // Left / Center playfield area (everything left of consoleX)
    const stageAreaW = consoleX - pad;
    const stageTop = topBarH + 8;
    const stageH = h - stageTop - 8;
    const stageCy = stageTop + stageH * 0.52;

    // Clock case centered in the right ~62% of the stage area, horologist in left ~34%
    this.caseX = stageAreaW * (compact ? 0.58 : 0.56);
    this.caseY = stageCy + (compact ? 4 : 6);
    this.caseScale = Math.min((stageH * 0.92) / 512, (stageAreaW * 0.58) / 340);
    this.clockCase.setPosition(this.caseX, this.caseY).setScale(this.caseScale);

    // Pivot inside clock case arch
    this.pivotX = this.caseX;
    this.pivotY = this.caseY - 40 * this.caseScale;
    this.minVisRodPx = 46 * this.caseScale;
    this.maxVisRodPx = 148 * this.caseScale;

    // Gears flanking behind clock case
    const gScale = this.caseScale * 0.55;
    this.gearBgLeft.setPosition(this.caseX - 135 * this.caseScale, this.caseY - 95 * this.caseScale).setScale(gScale);
    this.gearBgRight.setPosition(this.caseX + 130 * this.caseScale, this.caseY - 40 * this.caseScale).setScale(gScale * 0.9);
    this.gearEscapement.setPosition(this.caseX + 110 * this.caseScale, this.caseY + 115 * this.caseScale).setScale(gScale * 0.95);

    // Master horologist standing to the left of the clock case
    const heroScale = Math.min((stageH * 0.72) / 512, (stageAreaW * 0.30) / 256);
    this.horologist
      .setPosition(Math.max(58, this.caseX - 210 * this.caseScale), this.caseY + 230 * this.caseScale)
      .setScale(heroScale);

    // Banners
    this.noteBannerText
      .setFontSize(compact ? '12px' : '15px')
      .setWordWrapWidth(stageAreaW - 24)
      .setPosition(stageAreaW / 2, h - (compact ? 18 : 22));

    this.toastText.setPosition(this.caseX, topBarH + (compact ? 26 : 34));
    this.blackoutBanner.setPosition(this.caseX, topBarH + (compact ? 26 : 34));
    this.lockupBanner.setPosition(this.caseX, this.caseY - 12);

    // Layout elements inside right console vertically
    const y0 = consoleTop + (compact ? 8 : 14);
    this.gravityReadout.setFontSize(compact ? '12px' : '14px').setPosition(consoleCx, y0);
    this.periodReadout.setFontSize(compact ? '20px' : '26px').setPosition(consoleCx, y0 + (compact ? 18 : 24));
    this.syncStatusText.setFontSize(compact ? '12px' : '14px').setPosition(consoleCx, y0 + (compact ? 42 : 56));
    this.formulaReadout.setFontSize(compact ? '11px' : '12px').setPosition(consoleCx, y0 + (compact ? 74 : 96));

    // Rod Length Slider section
    const sliderSectionTop = y0 + (compact ? 94 : 122);
    this.lengthReadout.setFontSize(compact ? '12px' : '14px').setPosition(consoleCx, sliderSectionTop);

    this.sliderX = consoleCx;
    this.sliderTopY = sliderSectionTop + (compact ? 24 : 30);
    const bobSectionH = compact ? 116 : 144;
    this.sliderBottomY = Math.max(this.sliderTopY + 46, consoleTop + consoleH - bobSectionH - 12);
    const sliderH = this.sliderBottomY - this.sliderTopY;
    this.sliderTrackHit.setPosition(this.sliderX, (this.sliderTopY + this.sliderBottomY) / 2).setSize(86, sliderH + 24);

    // Fine - / + buttons flanking the slider
    const btnOffset = Math.min(72, consoleW * 0.30);
    this.sliderMinusBtn.setPosition(consoleCx - btnOffset, (this.sliderTopY + this.sliderBottomY) / 2);
    this.sliderPlusBtn.setPosition(consoleCx + btnOffset, (this.sliderTopY + this.sliderBottomY) / 2);

    // Bob Mass label & buttons row
    const bobRowY = consoleTop + consoleH - (compact ? 72 : 92);
    this.bobMassLabel
      .setFontSize(compact ? '10px' : '11px')
      .setPosition(consoleCx, bobRowY - (compact ? 30 : 34));
    const bobSpacing = Math.floor((consoleW - 24) / 3);
    for (let i = 0; i < this.bobButtons.length; i++) {
      const bx = consoleCx + (i - 1) * bobSpacing;
      this.bobButtons[i].setPosition(bx, bobRowY);
    }

    // Engage Lock button at bottom of console
    const engageY = consoleTop + consoleH - (compact ? 28 : 34);
    this.engageBtn.setPosition(consoleCx, engageY);
    this.drawEngageButton();

    // Reposition modal if open
    if (this.modalOpen === 'complete') {
      this.openCompleteModal(true);
    } else if (this.modalOpen === 'colonies') {
      this.openColoniesModal();
    }
  }

  private refreshStageHeader(): void {
    this.stageTitleText.setText(
      `${this.level.id}/${LEVELS.length} · ${this.level.name} (${this.level.colony})`
    );
    this.scoreHudText.setText(`SCORE ${this.saveData.totalScore}`);
  }

  private refreshBobButtons(): void {
    const compact = this.viewH < 480 || this.viewW < 860;
    const bw = compact ? 66 : 78;
    const bh = compact ? 34 : 38;
    for (let i = 0; i < BOB_OPTIONS.length; i++) {
      const selected = i === this.bobId;
      const g = this.bobBtnBgs[i];
      g.clear();
      g.fillStyle(selected ? 0x5c3c18 : 0x26170b, 0.96);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 7);
      g.lineStyle(selected ? 2.5 : 1.5, selected ? 0xffdf7a : 0x996d2f, 1);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 7);
    }
  }

  private drawEngageButton(): void {
    const compact = this.viewH < 480 || this.viewW < 860;
    const bw = compact ? 200 : 240;
    const bh = compact ? 40 : 46;
    const period = computePeriod(this.rodLength, this.level.gravity);
    const inSync = Math.abs(period - TARGET_PERIOD_SEC) <= this.level.toleranceSec;

    this.engageBtnBg.clear();
    if (this.calibrating) {
      this.engageBtnBg.fillStyle(0x4b7f52, 1);
      this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnBg.lineStyle(2.5, 0xc3f7c8, 1);
      this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnLabel.setText(`CALIBRATING (${this.beatsLocked}/4)`).setColor('#f4ffea');
    } else if (this.gearLockedUp) {
      this.engageBtnBg.fillStyle(0x7d2620, 1);
      this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnBg.lineStyle(2.5, 0xff9b8a, 1);
      this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnLabel.setText('GEAR LOCKUP!').setColor('#ffe5e0');
    } else {
      const fill = inSync ? 0xf7cb5c : 0xc7943e;
      this.engageBtnBg.fillStyle(fill, 1);
      this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnBg.lineStyle(2.5, inSync ? 0xfff3be : 0x6e4615, 1);
      this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
      this.engageBtnLabel.setText(inSync && !this.blackoutActive ? 'LOCK CHIME (READY!)' : 'ENGAGE LOCK').setColor('#231206');
    }
  }

  private updateLengthFromPointerY(py: number): void {
    const t = Phaser.Math.Clamp((py - this.sliderTopY) / Math.max(1, this.sliderBottomY - this.sliderTopY), 0, 1);
    this.setRodLength(this.level.minLength + t * (this.level.maxLength - this.level.minLength));
  }

  public setRodLength(meters: number): void {
    this.rodLength = Phaser.Math.Clamp(meters, this.level.minLength, this.level.maxLength);
    this.syncWindowHandle();
  }

  private nudgeRodLength(deltaMeters: number): void {
    this.setRodLength(this.rodLength + deltaMeters);
  }

  public selectBob(newBobId: number): void {
    if (newBobId < 0 || newBobId >= BOB_OPTIONS.length) return;
    const prevId = this.bobId;
    this.bobId = newBobId;
    const opt = BOB_OPTIONS[this.bobId];
    this.bobSprite.setFrame(opt.frameIndex);
    this.refreshBobButtons();

    // Magnetic wrench snap VFX & SFX
    this.wrenchArcTimer = 0.32;
    audioManager.playSfx('wrench_snap', 0.72);
    this.spawnSparks(this.bobSprite.x, this.bobSprite.y, 12, 0x8ae8ff);

    if (prevId !== newBobId) {
      const msg = !this.massHintShown
        ? `Magnetic wrench: ${opt.massKg.toFixed(1)} kg fitted — notice Period T is unchanged!`
        : `Bob swapped to ${opt.name} (${opt.shortLabel}) — T depends only on L & g`;
      this.massHintShown = true;
      this.showToast(msg, 2.8);
    }
    this.syncWindowHandle();
  }

  public engageCalibration(): void {
    if (this.levelComplete || this.gearLockedUp || this.calibrating) return;

    const period = computePeriod(this.rodLength, this.level.gravity);
    const err = Math.abs(period - TARGET_PERIOD_SEC);

    if (err > this.level.jamThresholdSec) {
      this.triggerGearLockup();
      this.syncWindowHandle();
      return;
    }

    this.calibrating = true;
    this.beatsLocked = 0;
    audioManager.playSfx('ui_click', 0.75, 1.15);
    this.showToast('Escapement engaged! Hold steady for 4 beats...', 2.2);
    this.drawEngageButton();
    this.syncWindowHandle();
  }

  private triggerGearLockup(): void {
    this.calibrating = false;
    this.beatsLocked = 0;
    this.gearLockedUp = true;
    this.gearLockupTimer = 1.15;
    this.lockupCountThisLevel += 1;

    audioManager.playSfx('gear_lockup', 0.85);
    this.cameras.main.shake(260, 0.008);
    this.spawnSparks(this.gearEscapement.x, this.gearEscapement.y, 20, 0xff6b4a);
    this.spawnSparks(this.gearBgLeft.x, this.gearBgLeft.y, 14, 0xffa64a);
    this.lockupBanner.setVisible(true);
    this.drawEngageButton();
  }

  private showToast(text: string, duration = 2.4): void {
    this.toastText.setText(text).setVisible(true);
    this.toastTimer = duration;
  }

  private spawnRipple(x: number, y: number, color: number, maxRadius: number): void {
    this.ripples.push({
      x,
      y,
      radius: 14,
      maxRadius,
      alpha: 0.9,
      color,
      lineWidth: 3.5,
    });
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 55 + Math.random() * 145;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color,
        size: 2.5 + Math.random() * 2.5,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.modalOpen === 'none' && !this.gearLockedUp) {
      this.handleContinuousKeyboardAndGamepad(dt);
    }

    this.simTime += dt;

    // Toast timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastText.setVisible(false);
      }
    }

    // Magnetic wrench arc timer
    if (this.wrenchArcTimer > 0) {
      this.wrenchArcTimer = Math.max(0, this.wrenchArcTimer - dt);
    }

    // Gear lockup recovery
    if (this.gearLockedUp) {
      this.gearLockupTimer -= dt;
      if (this.gearLockupTimer <= 0) {
        this.gearLockedUp = false;
        this.lockupBanner.setVisible(false);
        this.drawEngageButton();
      }
    }

    // Sudden Blackout cycle (Titan, Venus, Kepler-452b)
    if (this.level.hasBlackout && !this.levelComplete && this.modalOpen === 'none') {
      this.blackoutTimer -= dt;
      if (this.blackoutTimer <= 0) {
        this.blackoutActive = !this.blackoutActive;
        this.blackoutTimer = this.blackoutActive
          ? this.level.blackoutDurationSec
          : this.level.blackoutIntervalSec;
        audioManager.playSfx('blackout_flicker', 0.65);
        audioManager.setBlackoutDampening(this.blackoutActive);
        this.blackoutBanner.setVisible(this.blackoutActive);
      }
    } else if (this.blackoutActive) {
      this.blackoutActive = false;
      audioManager.setBlackoutDampening(false);
      this.blackoutBanner.setVisible(false);
    }

    const targetBlackout = this.blackoutActive ? 0.88 : 0;
    this.blackoutAlpha = Phaser.Math.Linear(this.blackoutAlpha, targetBlackout, Math.min(1, dt * 6));
    this.blackoutOverlay.setAlpha(this.blackoutAlpha);

    // True pendulum physics: T = 2 * pi * sqrt(L / g) — strictly independent of bob mass!
    const period = computePeriod(this.rodLength, this.level.gravity);
    const periodError = period - TARGET_PERIOD_SEC;
    const absErr = Math.abs(periodError);
    const inSync = absErr <= this.level.toleranceSec;

    // Advance pendulum phase unless locked up
    if (!this.gearLockedUp) {
      const omega = (Math.PI * 2) / period;
      this.pendulumPhase += omega * dt;
    }

    // Detect bottom-dead-center crossings (every half-period = pi radians)
    const halfCycleIdx = Math.floor(this.pendulumPhase / Math.PI);
    if (halfCycleIdx > this.lastHalfCycleIdx && !this.gearLockedUp) {
      this.lastHalfCycleIdx = halfCycleIdx;
      const isForwardStroke = halfCycleIdx % 2 === 0;
      const bobOpt = BOB_OPTIONS[this.bobId];

      // Crisp tick/tock on each swing
      audioManager.playSfx(isForwardStroke ? 'tick' : 'tock', 0.42);

      // On full-cycle beat (every 2*pi), emit Chime Ripple & Acoustic Echo
      if (isForwardStroke) {
        const rippleColor = inSync ? 0xffe07d : absErr <= this.level.jamThresholdSec ? 0xe89b48 : 0xe0584a;
        this.spawnRipple(this.bobSprite.x, this.bobSprite.y, rippleColor, 95 * this.caseScale);
        audioManager.playAcousticEcho(periodError, this.blackoutActive, bobOpt.timbreDetune);

        // Calibration beat check
        if (this.calibrating) {
          if (absErr <= this.level.toleranceSec) {
            this.beatsLocked += 1;
            const pitchBoost = 1 + (this.beatsLocked - 1) * 0.08;
            audioManager.playSfx('chime_gold', 0.65, pitchBoost);
            this.spawnRipple(this.caseX, this.caseY + 60 * this.caseScale, 0xfff09e, 145 * this.caseScale);
            this.drawEngageButton();

            if (this.beatsLocked >= 4) {
              this.completeCurrentLevel(absErr);
            }
          } else if (absErr > this.level.jamThresholdSec) {
            this.triggerGearLockup();
          } else {
            // Slightly outside tolerance: chime miss and reset beat counter softly
            audioManager.playSfx('chime_miss', 0.55);
            this.beatsLocked = Math.max(0, this.beatsLocked - 1);
            this.drawEngageButton();
          }
        }
      }
    }

    // Reference Metronome 1.000s exact beat
    const beatIdx = Math.floor(this.simTime / TARGET_PERIOD_SEC);
    if (beatIdx > this.lastMetronomeBeat) {
      this.lastMetronomeBeat = beatIdx;
      if (this.modalOpen === 'none') {
        audioManager.playMetronomeBeat(this.blackoutActive);
      }
    }

    // Rotate gears smoothly (or shudder when locked up)
    if (this.gearLockedUp) {
      const jitter = Math.sin(this.simTime * 55) * 0.04;
      this.gearBgLeft.rotation += jitter;
      this.gearBgRight.rotation -= jitter;
      this.gearEscapement.rotation += jitter * 1.5;
      this.gearEscapement.setTint(0xff6b52);
    } else {
      this.gearEscapement.clearTint();
      const speedScale = 1 / period;
      this.gearBgLeft.rotation += dt * 0.42 * speedScale;
      this.gearBgRight.rotation -= dt * 0.48 * speedScale;
      this.gearEscapement.rotation += dt * 1.15 * speedScale;
    }

    // Render visuals
    this.renderClockAndPendulum(period, periodError, inSync);
    this.renderConsoleUI(period, periodError, inSync);
    this.renderFx(dt, periodError);

    this.syncWindowHandle();
  }

  private handleContinuousKeyboardAndGamepad(dt: number): void {
    const span = this.level.maxLength - this.level.minLength;
    const fine = this.keyShift?.isDown ? 0.14 : 0.45;
    let dir = 0;

    if (this.cursors?.up?.isDown || this.keyW?.isDown) dir -= 1;
    if (this.cursors?.down?.isDown || this.keyS?.isDown) dir += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads?.();
    if (pads && pads[0]) {
      const gp = pads[0];
      const axisY = gp.axes[1] ?? 0;
      if (Math.abs(axisY) > 0.2) dir += axisY;
      if (gp.buttons[0]?.pressed && !this.calibrating) {
        this.engageCalibration();
      }
    }

    if (dir !== 0) {
      this.setRodLength(this.rodLength + dir * span * fine * dt);
    }
  }

  private renderClockAndPendulum(period: number, _periodError: number, inSync: boolean): void {
    // Clock dial hands
    this.clockHandsGfx.clear();
    const dialX = this.caseX;
    const dialY = this.caseY - 137 * this.caseScale;
    const secAngle = this.pendulumPhase - Math.PI / 2;
    const minAngle = this.pendulumPhase / 60 - Math.PI / 2;
    this.clockHandsGfx.lineStyle(Math.max(2, 3 * this.caseScale), 0x2c1709, 1);
    this.clockHandsGfx.lineBetween(
      dialX,
      dialY,
      dialX + Math.cos(minAngle) * 26 * this.caseScale,
      dialY + Math.sin(minAngle) * 26 * this.caseScale
    );
    this.clockHandsGfx.lineStyle(Math.max(1.5, 2 * this.caseScale), 0x8f2918, 1);
    this.clockHandsGfx.lineBetween(
      dialX,
      dialY,
      dialX + Math.cos(secAngle) * 34 * this.caseScale,
      dialY + Math.sin(secAngle) * 34 * this.caseScale
    );
    this.clockHandsGfx.fillStyle(0x2c1709, 1);
    this.clockHandsGfx.fillCircle(dialX, dialY, 4 * this.caseScale);

    // Glowing Metronome Beam (pulses brightly on exact 1.000s beat)
    this.beamGfx.clear();
    const fracBeat = this.simTime % TARGET_PERIOD_SEC;
    const beatPulse = Math.exp(-fracBeat * 7.5);
    const beamH = 215 * this.caseScale;
    const beamColor = inSync ? 0xffe98f : 0xf4b952;
    this.beamGfx.fillStyle(beamColor, 0.1 + beatPulse * 0.36);
    this.beamGfx.fillRect(this.pivotX - 9 * this.caseScale, this.pivotY, 18 * this.caseScale, beamH);
    this.beamGfx.fillStyle(0xfff8d2, 0.25 + beatPulse * 0.55);
    this.beamGfx.fillRect(this.pivotX - 2.5 * this.caseScale, this.pivotY, 5 * this.caseScale, beamH);

    // Visual rod length normalized from minLength..maxLength
    const normL = Phaser.Math.Clamp(
      (this.rodLength - this.level.minLength) / Math.max(0.001, this.level.maxLength - this.level.minLength),
      0,
      1
    );
    const visLen = this.minVisRodPx + normL * (this.maxVisRodPx - this.minVisRodPx);
    const swingAngle = Math.sin(this.pendulumPhase) * 0.28;
    const bobX = this.pivotX + Math.sin(swingAngle) * visLen;
    const bobY = this.pivotY + Math.cos(swingAngle) * visLen;

    // Brass rod
    this.pendulumRodGfx.clear();
    this.pendulumRodGfx.lineStyle(Math.max(3, 5.5 * this.caseScale), 0x4b2a0c, 1);
    this.pendulumRodGfx.lineBetween(this.pivotX, this.pivotY, bobX, bobY);
    this.pendulumRodGfx.lineStyle(Math.max(2, 3.2 * this.caseScale), 0xf3cc70, 1);
    this.pendulumRodGfx.lineBetween(this.pivotX, this.pivotY, bobX, bobY);
    this.pendulumRodGfx.fillStyle(0xd9a241, 1);
    this.pendulumRodGfx.fillCircle(this.pivotX, this.pivotY, 7 * this.caseScale);

    // Position & rotate bob sprite cleanly
    const bobOpt = BOB_OPTIONS[this.bobId];
    this.bobSprite
      .setPosition(bobX, bobY)
      .setRotation(-swingAngle)
      .setScale(bobOpt.scale * this.caseScale);

    // 4 Calibration Seal Gems at clock base
    this.sealsGfx.clear();
    const sealY = this.caseY + 215 * this.caseScale;
    const spacing = 32 * this.caseScale;
    for (let i = 0; i < 4; i++) {
      const sx = this.caseX + (i - 1.5) * spacing;
      const lit = i < this.beatsLocked;
      this.sealsGfx.fillStyle(lit ? 0xffe178 : 0x2a180b, 1);
      this.sealsGfx.fillCircle(sx, sealY, 9 * this.caseScale);
      this.sealsGfx.lineStyle(2, lit ? 0xfff8cf : 0x996b2c, 1);
      this.sealsGfx.strokeCircle(sx, sealY, 9 * this.caseScale);
    }

    // Subtle horologist breathing animation
    this.horologist.setAngle(Math.sin(this.simTime * 1.4) * 0.8);
    void period;
  }

  private renderConsoleUI(period: number, periodError: number, inSync: boolean): void {
    // Period readout (obscured during Sudden Blackout so you tune by ear!)
    if (this.blackoutActive) {
      this.periodReadout.setText('T = ?.??? s').setColor('#c99557');
      this.syncStatusText.setText('LISTEN TO ECHO PITCH').setColor('#ffd27d');
    } else {
      this.periodReadout.setText(`T = ${period.toFixed(3)} s`);
      if (inSync) {
        this.periodReadout.setColor('#a7f29d');
        this.syncStatusText.setText('SYNCHRONIZED · 1.00s BEAT').setColor('#a7f29d');
      } else if (periodError < 0) {
        this.periodReadout.setColor('#ffbe6b');
        this.syncStatusText.setText('TOO FAST · LENGTHEN ROD L').setColor('#ffbe6b');
      } else {
        this.periodReadout.setColor('#ff9b73');
        this.syncStatusText.setText('TOO SLOW · SHORTEN ROD L').setColor('#ff9b73');
      }
    }

    this.lengthReadout.setText(`ROD LENGTH  L = ${this.rodLength.toFixed(3)} m`);

    // Sync bar + Slider rail graphics
    this.syncMeterGfx.clear();
    const compact = this.viewH < 480 || this.viewW < 860;
    const meterW = compact ? 180 : 220;
    const meterX = this.sliderX - meterW / 2;
    const meterY = this.syncStatusText.y + (compact ? 20 : 24);

    // Sync meter background
    this.syncMeterGfx.fillStyle(0x2a190c, 1);
    this.syncMeterGfx.fillRoundedRect(meterX, meterY, meterW, 10, 5);
    this.syncMeterGfx.lineStyle(1.5, 0x9e7130, 1);
    this.syncMeterGfx.strokeRoundedRect(meterX, meterY, meterW, 10, 5);

    // Center golden target zone
    const tolFrac = Math.min(0.45, this.level.toleranceSec / 0.35);
    const zoneW = Math.max(12, meterW * tolFrac);
    this.syncMeterGfx.fillStyle(0x78c468, this.blackoutActive ? 0.15 : 0.45);
    this.syncMeterGfx.fillRect(this.sliderX - zoneW / 2, meterY + 1, zoneW, 8);

    // Live sync needle (hidden in blackout)
    if (!this.blackoutActive) {
      const clampedErr = Phaser.Math.Clamp(periodError / 0.35, -1, 1);
      const needleX = this.sliderX + clampedErr * (meterW / 2 - 4);
      this.syncMeterGfx.fillStyle(inSync ? 0xd0ff9c : 0xffd175, 1);
      this.syncMeterGfx.fillCircle(needleX, meterY + 5, 6);
    }

    // Vertical Rod Length Slider Rail
    const railH = this.sliderBottomY - this.sliderTopY;
    this.syncMeterGfx.fillStyle(0x2e1b0d, 1);
    this.syncMeterGfx.fillRoundedRect(this.sliderX - 6, this.sliderTopY, 12, railH, 6);
    this.syncMeterGfx.lineStyle(2, 0xb88636, 1);
    this.syncMeterGfx.strokeRoundedRect(this.sliderX - 6, this.sliderTopY, 12, railH, 6);

    // Tick marks along rail
    for (let i = 0; i <= 4; i++) {
      const ty = this.sliderTopY + (railH * i) / 4;
      this.syncMeterGfx.lineStyle(1.5, 0x8f6629, 0.7);
      this.syncMeterGfx.lineBetween(this.sliderX - 14, ty, this.sliderX - 8, ty);
      this.syncMeterGfx.lineBetween(this.sliderX + 8, ty, this.sliderX + 14, ty);
    }

    // Slider brass handle
    const normL = Phaser.Math.Clamp(
      (this.rodLength - this.level.minLength) / Math.max(0.001, this.level.maxLength - this.level.minLength),
      0,
      1
    );
    const thumbY = this.sliderTopY + normL * railH;
    this.syncMeterGfx.fillStyle(0xf5cb67, 1);
    this.syncMeterGfx.fillRoundedRect(this.sliderX - 22, thumbY - 10, 44, 20, 6);
    this.syncMeterGfx.lineStyle(2, 0x4b2a0c, 1);
    this.syncMeterGfx.strokeRoundedRect(this.sliderX - 22, thumbY - 10, 44, 20, 6);

    // Update Engage Button highlight state
    this.drawEngageButton();
  }

  private renderFx(dt: number, periodError: number): void {
    this.fxGfx.clear();

    // Chime ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += dt * 135;
      r.alpha -= dt * 1.15;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      this.fxGfx.lineStyle(r.lineWidth, r.color, r.alpha);
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    }

    // Sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      this.fxGfx.fillStyle(sp.color, sp.life / sp.maxLife);
      this.fxGfx.fillCircle(sp.x, sp.y, sp.size);
    }

    // Magnetic Wrench glowing arc from horologist's wrench to bob
    if (this.wrenchArcTimer > 0) {
      const alpha = this.wrenchArcTimer / 0.32;
      const sx = this.horologist.x + 56 * this.horologist.scaleX;
      const sy = this.horologist.y - 255 * this.horologist.scaleY;
      const ex = this.bobSprite.x;
      const ey = this.bobSprite.y;
      const mx = (sx + ex) / 2;
      const my = (sy + ey) / 2 - 26 + Math.sin(this.simTime * 60) * 10;

      this.fxGfx.lineStyle(6, 0x62e5ff, alpha * 0.45);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(sx, sy);
      this.fxGfx.lineTo(mx, my);
      this.fxGfx.lineTo(ex, ey);
      this.fxGfx.strokePath();

      this.fxGfx.lineStyle(2.5, 0xfff4b8, alpha);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(sx, sy);
      this.fxGfx.lineTo(mx, my);
      this.fxGfx.lineTo(ex, ey);
      this.fxGfx.strokePath();
    }

    // Blackout acoustic resonance rings (visual cue for audio echo pitch convergence)
    this.blackoutEchoGfx.clear();
    if (this.blackoutAlpha > 0.2) {
      const closeness = Math.max(0, 1 - Math.abs(periodError) / 0.25);
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (3 + (1 - closeness) * 9));
      const ringColor = closeness > 0.82 ? 0xffe484 : 0xd69049;
      this.blackoutEchoGfx.lineStyle(2.5, ringColor, this.blackoutAlpha * (0.28 + pulse * 0.35));
      this.blackoutEchoGfx.strokeCircle(this.caseX, this.caseY + 45 * this.caseScale, (35 + pulse * 48) * this.caseScale);
    }
  }

  private completeCurrentLevel(finalAbsErr: number): void {
    this.calibrating = false;
    this.levelComplete = true;
    this.blackoutActive = false;
    audioManager.setBlackoutDampening(false);
    this.blackoutBanner.setVisible(false);

    audioManager.playSfx('level_complete', 0.85);
    this.spawnSparks(this.caseX, this.caseY, 28, 0xffe27a);

    const errMs = Math.round(finalAbsErr * 1000);
    let stars = 1;
    if (errMs <= Math.round(this.level.toleranceSec * 550) && this.lockupCountThisLevel === 0) {
      stars = 3;
    } else if (errMs <= Math.round(this.level.toleranceSec * 800)) {
      stars = 2;
    }

    const levelScore = Math.max(250, 1000 - errMs * 12 - this.lockupCountThisLevel * 120 + (this.level.hasBlackout ? 250 : 0));

    const prev = this.saveData.records[this.level.id];
    const bestScore = Math.max(prev?.bestScore ?? 0, levelScore);
    const bestStars = Math.max(prev?.stars ?? 0, stars);
    const bestErrorMs = Math.min(prev?.bestErrorMs ?? 999, errMs);

    this.saveData.records[this.level.id] = {
      stars: bestStars,
      bestErrorMs,
      bestScore,
    };

    // Recompute total score & unlocked level
    this.saveData.totalScore = Object.values(this.saveData.records).reduce((acc, r) => acc + r.bestScore, 0);
    this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length, this.level.id + 1));

    this.registry.set('saveData', this.saveData);
    persistSaveData(this.saveData);
    this.refreshStageHeader();

    this.openCompleteModal(false, stars, errMs, levelScore);
  }

  private openCompleteModal(relayoutOnly: boolean, stars = 3, errMs = 0, earnedScore = 0): void {
    this.modalOpen = 'complete';
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 460 || w < 700;
    const rec = this.saveData.records[this.level.id];
    const showStars = relayoutOnly ? (rec?.stars ?? 3) : stars;
    const showErr = relayoutOnly ? (rec?.bestErrorMs ?? 0) : errMs;
    const showScore = relayoutOnly ? (rec?.bestScore ?? 0) : earnedScore;

    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x0d0704, 0.72).setInteractive();
    const cw = Math.min(500, w - 36);
    const ch = compact ? Math.min(310, h - 28) : 340;
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x21130a, 0.98);
    card.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
    card.lineStyle(3, 0xe8b954, 1);
    card.strokeRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);

    const isFinal = this.levelIndex >= LEVELS.length - 1;
    const heading = this.add
      .text(cx, cy - ch / 2 + 34, isFinal ? 'ALL COLONIES SYNCHRONIZED!' : 'CLOCK CALIBRATED!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '22px' : '28px',
        fontStyle: 'bold',
        color: '#ffe596',
      })
      .setOrigin(0.5);

    const starStr = '★'.repeat(showStars) + '☆'.repeat(3 - showStars);
    const starsTxt = this.add
      .text(cx, cy - ch / 2 + 76, starStr, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '28px' : '36px',
        color: '#ffd257',
      })
      .setOrigin(0.5);

    const targetL = computeTargetLength(this.level.gravity);
    const details = this.add
      .text(
        cx,
        cy + 4,
        `${this.level.name} (${this.level.colony})\n` +
          `Timing Error: ±${showErr} ms   ·   Score: +${showScore}\n` +
          `Ideal Length: L = ${targetL.toFixed(3)} m  at  g = ${this.level.gravity.toFixed(2)} m/s²`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '14px',
          color: '#f2dfc0',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnY = cy + ch / 2 - 44;
    const nextBtn = this.makeModalButton(
      cx + 88,
      btnY,
      154,
      44,
      isFinal ? 'PLAY AGAIN' : 'NEXT COLONY',
      true,
      () => {
        audioManager.playSfx('ui_click', 0.65);
        this.scene.restart({ levelIndex: isFinal ? 0 : this.levelIndex + 1 });
      }
    );

    const replayBtn = this.makeModalButton(cx - 88, btnY, 140, 44, 'REPLAY', false, () => {
      audioManager.playSfx('ui_click', 0.65);
      this.scene.restart({ levelIndex: this.levelIndex });
    });

    this.modalContainer.add([dimmer, card, heading, starsTxt, details, nextBtn, replayBtn]);
  }

  private openColoniesModal(): void {
    this.modalOpen = 'colonies';
    this.modalContainer.removeAll(true);
    this.modalContainer.setVisible(true);

    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 460 || w < 760;

    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x0d0704, 0.76).setInteractive();
    const cw = Math.min(680, w - 32);
    const ch = Math.min(compact ? 340 : 420, h - 24);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x1f1209, 0.98);
    card.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
    card.lineStyle(3, 0xd4a246, 1);
    card.strokeRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);

    const title = this.add
      .text(cx, cy - ch / 2 + 28, 'OFF-WORLD CLOCKTOWERS', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '20px' : '26px',
        fontStyle: 'bold',
        color: '#fbe3a4',
      })
      .setOrigin(0.5);

    this.modalContainer.add([dimmer, card, title]);

    const cols = 3;
    const rows = 2;
    const cellW = Math.floor((cw - 48) / cols);
    const cellH = Math.floor((ch - 126) / rows);
    const startX = cx - cw / 2 + 24 + cellW / 2;
    const startY = cy - ch / 2 + 64 + cellH / 2;

    for (let i = 0; i < LEVELS.length; i++) {
      const lv = LEVELS[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const bx = startX + col * cellW;
      const by = startY + row * cellH;
      const rec = this.saveData.records[lv.id];
      const stars = rec?.stars ?? 0;

      const tile = this.add.container(bx, by);
      const tg = this.add.graphics();
      const bw = cellW - 12;
      const bh = cellH - 12;
      const isCurrent = i === this.levelIndex;
      tg.fillStyle(isCurrent ? 0x452a12 : 0x2b190d, 1);
      tg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      tg.lineStyle(2, isCurrent ? 0xffdf7a : 0x9c7031, 1);
      tg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);

      const nameTxt = this.add
        .text(0, -bh / 2 + (compact ? 18 : 24), `${lv.id}. ${lv.colony}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '14px' : '17px',
          fontStyle: 'bold',
          color: '#fbe3a4',
        })
        .setOrigin(0.5);

      const gravTxt = this.add
        .text(0, 0, `g = ${lv.gravity.toFixed(2)} m/s²${lv.hasBlackout ? ' · ⚡' : ''}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '11px' : '12px',
          color: '#d9b778',
        })
        .setOrigin(0.5);

      const starTxt = this.add
        .text(0, bh / 2 - (compact ? 16 : 22), '★'.repeat(stars) + '☆'.repeat(3 - stars), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '15px' : '18px',
          color: '#ffd257',
        })
        .setOrigin(0.5);

      const hit = this.add.rectangle(0, 0, bw, bh, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        audioManager.playSfx('ui_click', 0.65);
        this.scene.restart({ levelIndex: i });
      });

      tile.add([tg, nameTxt, gravTxt, starTxt, hit]);
      this.modalContainer.add(tile);
    }

    const closeBtn = this.makeModalButton(cx, cy + ch / 2 - 30, 140, 38, 'CLOSE', false, () => {
      audioManager.playSfx('ui_click', 0.55);
      this.modalOpen = 'none';
      this.modalContainer.setVisible(false);
    });
    this.modalContainer.add(closeBtn);
  }

  private makeModalButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    primary: boolean,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(primary ? 0xf2c252 : 0x382212, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2, primary ? 0xfff2bd : 0xb58438, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: primary ? '#231206' : '#f8e0a4',
      })
      .setOrigin(0.5);

    const hit = this.add.rectangle(0, 0, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);
    c.add([g, t, hit]);
    return c;
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const period = computePeriod(this.rodLength, this.level.gravity);
    window.game.state = {
      screen: this.levelComplete ? 'gameover' : 'playing',
      score: this.saveData.totalScore,
      lives: 3,
      levelIndex: this.levelIndex,
      levelName: `${this.level.name} (${this.level.colony})`,
      gravity: this.level.gravity,
      rodLength: Number(this.rodLength.toFixed(4)),
      targetLength: Number(computeTargetLength(this.level.gravity).toFixed(4)),
      bobMassKg: BOB_OPTIONS[this.bobId].massKg,
      periodSec: Number(period.toFixed(4)),
      periodErrorSec: Number((period - TARGET_PERIOD_SEC).toFixed(4)),
      calibrating: this.calibrating,
      beatsLocked: this.beatsLocked,
      gearLockedUp: this.gearLockedUp,
      blackoutActive: this.blackoutActive,
      levelComplete: this.levelComplete,
      player: {
        x: Math.round(this.horologist?.x ?? 0),
        y: Math.round(this.horologist?.y ?? 0),
        bobId: this.bobId,
      },
    };
    window.game.setLength = (m: number) => this.setRodLength(m);
    window.game.setBob = (id: number) => this.selectBob(id);
    window.game.engageCalibration = () => this.engageCalibration();
    window.game.startLevel = (idx: number) => this.scene.restart({ levelIndex: idx });
  }
}
