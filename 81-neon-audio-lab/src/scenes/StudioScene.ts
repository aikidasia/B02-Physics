import Phaser from 'phaser';
import { SoundEngine } from '../audio/SoundEngine';
import { LEVELS, MAX_AMP, MAX_FREQ, MEDIUMS, MEDIUM_ORDER, MIN_AMP, MIN_FREQ } from '../data/levels';
import { loadSaveData, registerAutoSave, saveSaveData } from '../platform';
import type { GameStateSnapshot, LevelSpec, MediumId, SaveData, ScreenMode } from '../types';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  pad: number;
  topBar: Rect;
  artistX: number;
  artistY: number;
  artistScale: number;
  windowRect: Rect;
  consoleRect: Rect;
  briefRect: Rect;
  eqRect: Rect;
  scopeRect: Rect;
  vuRect: Rect;
  tubeRect: Rect;
  freqSliderRect: Rect;
  ampSliderRect: Rect;
  mediumRects: Record<MediumId, Rect>;
  hearBtnRect: Rect;
  monBtnRect: Rect;
  lockBtnRect: Rect;
  samplesBtnRect: Rect;
  muteBtnRect: Rect;
}

interface RainDrop {
  x: number; // 0..1 inside window
  y: number; // 0..1 inside window
  len: number;
  speed: number;
  alpha: number;
}

interface ChamberPulse {
  t: number; // 0..1 normalized progress across tube
  blockedFlash: number;
}

export class StudioScene extends Phaser.Scene {
  private soundEngine = new SoundEngine();

  // Persistent & runtime state
  private saveData: SaveData = {
    schemaVersion: 1,
    unlockedSamples: [],
    highestLevel: 0,
    highScore: 0,
  };
  private screen: ScreenMode = 'title';
  private levelIndex = 0;
  private score = 0;
  private lives = 5;
  private wrongAttempts = 0;

  // Player synth state
  private playerFreq = 440;
  private playerAmp = 50;
  private playerMedium: MediumId = 'air';
  private monitorOn = true;
  private matchPercent = 0;
  private freqProximity = 0;

  // Animation timers
  private simTime = 0;
  private wavePhase = 0;
  private targetWavePhase = 0;
  private glitchTimer = 0;
  private celebrateTimer = 0;
  private rippleTimer = 0;
  private targetSampleFlash = 0;
  private eqLevels: number[] = [0.2, 0.3, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15];
  private vuPitchNeedle = 0.2;
  private vuAmpNeedle = 0.2;

  private rainDrops: RainDrop[] = [];
  private targetPulses: ChamberPulse[] = [{ t: 0.05, blockedFlash: 0 }, { t: 0.55, blockedFlash: 0 }];
  private playerPulses: ChamberPulse[] = [{ t: 0.1, blockedFlash: 0 }, { t: 0.6, blockedFlash: 0 }];

  // Input drag tracking
  private activeDrag: 'freq' | 'amp' | null = null;
  private feedbackText = '';
  private feedbackColor = '#e8f4ff';
  private paused = false;
  private gamepadCooldown = 0;

  // Display objects
  private layout!: LayoutMetrics;
  private bgImage!: Phaser.GameObjects.Image;
  private bgDimOverlay!: Phaser.GameObjects.Graphics;
  private rainGfx!: Phaser.GameObjects.Graphics;
  private artistSprite!: Phaser.GameObjects.Sprite;
  private consoleBaseGfx!: Phaser.GameObjects.Graphics;
  private dynamicGfx!: Phaser.GameObjects.Graphics;
  private glitchGfx!: Phaser.GameObjects.Graphics;

  // HUD & Console Texts
  private topLevelText!: Phaser.GameObjects.Text;
  private topScoreText!: Phaser.GameObjects.Text;
  private samplesBtnText!: Phaser.GameObjects.Text;
  private muteBtnText!: Phaser.GameObjects.Text;
  private briefLabel!: Phaser.GameObjects.Text;
  private scopeTargetTitle!: Phaser.GameObjects.Text;
  private scopeMatchText!: Phaser.GameObjects.Text;
  private scopeTelemetryText!: Phaser.GameObjects.Text;
  private scopeTargetIcon!: Phaser.GameObjects.Sprite;
  private scopeVacuumWarn!: Phaser.GameObjects.Text;
  private tubeTargetLabel!: Phaser.GameObjects.Text;
  private tubePlayerLabel!: Phaser.GameObjects.Text;
  private freqTitleText!: Phaser.GameObjects.Text;
  private freqValueText!: Phaser.GameObjects.Text;
  private ampTitleText!: Phaser.GameObjects.Text;
  private ampValueText!: Phaser.GameObjects.Text;
  private mediumTexts!: Record<MediumId, { name: Phaser.GameObjects.Text; speed: Phaser.GameObjects.Text }>;
  private hearBtnText!: Phaser.GameObjects.Text;
  private monBtnText!: Phaser.GameObjects.Text;
  private lockBtnText!: Phaser.GameObjects.Text;
  private eqLabelText!: Phaser.GameObjects.Text;
  private vuPitchLabel!: Phaser.GameObjects.Text;
  private vuAmpLabel!: Phaser.GameObjects.Text;

  // Overlays (Title, Level Complete, Sample Library, Game Complete)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayHitRects: Array<{ rect: Rect; onClick: () => void }> = [];

  private unsubscribeAutoSave: (() => void) | null = null;
  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  public constructor() {
    super({ key: 'StudioScene' });
  }

  public preload(): void {
    this.load.image('studio_booth', 'assets/backgrounds/studio_booth.png');
    this.load.spritesheet('foley_artist', 'assets/sprites/foley_artist_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('sample_icons', 'assets/sprites/sample_icons_4x2.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run flags on singleton scene reuse
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.lives = 5;
    this.wrongAttempts = 0;
    this.activeDrag = null;
    this.glitchTimer = 0;
    this.celebrateTimer = 0;
    this.paused = false;

    // Seed rain droplets
    this.rainDrops = [];
    for (let i = 0; i < 42; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: 10 + Math.random() * 18,
        speed: 0.22 + Math.random() * 0.32,
        alpha: 0.16 + Math.random() * 0.28,
      });
    }

    // Load persistent save asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.refreshHudCopy();
      if (this.screen === 'library') {
        this.rebuildOverlay();
      }
    });

    this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);

    // Create layered display objects
    this.bgImage = this.add.image(0, 0, 'studio_booth').setOrigin(0.5, 0.5).setDepth(0);
    this.rainGfx = this.add.graphics().setDepth(1);
    this.bgDimOverlay = this.add.graphics().setDepth(2);

    this.artistSprite = this.add.sprite(0, 0, 'foley_artist', 0).setOrigin(0.5, 1).setDepth(4);

    this.consoleBaseGfx = this.add.graphics().setDepth(5);
    this.dynamicGfx = this.add.graphics().setDepth(6);

    this.createConsoleTexts();

    this.glitchGfx = this.add.graphics().setDepth(20);
    this.overlayContainer = this.add.container(0, 0).setDepth(30);

    // Load initial level parameters
    this.loadLevel(0, false);

    // Compute initial layout & draw static console frame
    this.applyLayout(this.scale.width, this.scale.height);

    // Subscribe to responsive resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Bind pointer & keyboard input
    this.bindInputs();

    // Register deterministic window.game handle
    this.registerWindowHandle();

    // Clean up listeners on shutdown
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
      this.soundEngine.setActivePlaying(false);
    });
  }

  private createConsoleTexts(): void {
    const hudFont = "'Chakra Petch', sans-serif";
    const monoFont = "'Space Mono', monospace";

    this.topLevelText = this.add.text(0, 0, '', {
      fontFamily: hudFont,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#fff4d6',
    }).setOrigin(0, 0.5).setDepth(10);

    this.topScoreText = this.add.text(0, 0, '', {
      fontFamily: monoFont,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#38e8ff',
    }).setOrigin(0, 0.5).setDepth(10);

    this.samplesBtnText = this.add.text(0, 0, 'SAMPLES 0/8', {
      fontFamily: hudFont,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#ffd27d',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.muteBtnText = this.add.text(0, 0, 'SOUND ON', {
      fontFamily: hudFont,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#bfefff',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.briefLabel = this.add.text(0, 0, '', {
      fontFamily: hudFont,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffeec8',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.scopeTargetIcon = this.add.sprite(0, 0, 'sample_icons', 3).setOrigin(0.5, 0.5).setDepth(10);

    this.scopeTargetTitle = this.add.text(0, 0, '', {
      fontFamily: hudFont,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffcb6b',
    }).setOrigin(0, 0.5).setDepth(10);

    this.scopeMatchText = this.add.text(0, 0, '', {
      fontFamily: monoFont,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#38e8ff',
    }).setOrigin(0, 0.5).setDepth(10);

    this.scopeTelemetryText = this.add.text(0, 0, '', {
      fontFamily: monoFont,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#8cf5ff',
    }).setOrigin(1, 0.5).setDepth(10);

    this.scopeVacuumWarn = this.add.text(0, 0, 'VACUUM CHAMBER — NO MEDIUM, NO SOUND!', {
      fontFamily: hudFont,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ff6b81',
      backgroundColor: '#1b0910',
      padding: { x: 10, y: 4 },
    }).setOrigin(0.5, 0.5).setDepth(11).setVisible(false);

    this.eqLabelText = this.add.text(0, 0, 'EQ', {
      fontFamily: monoFont,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#9db4cc',
    }).setOrigin(0.5, 0).setDepth(10);

    this.vuPitchLabel = this.add.text(0, 0, 'PITCH VU', {
      fontFamily: monoFont,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffd27d',
    }).setOrigin(0.5, 1).setDepth(10);

    this.vuAmpLabel = this.add.text(0, 0, 'LEVEL VU', {
      fontFamily: monoFont,
      fontSize: '11px',
      fontStyle: 'bold',
      color: '#ffd27d',
    }).setOrigin(0.5, 1).setDepth(10);

    this.tubeTargetLabel = this.add.text(0, 0, '', {
      fontFamily: monoFont,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#ffcb6b',
    }).setOrigin(0, 0.5).setDepth(10);

    this.tubePlayerLabel = this.add.text(0, 0, '', {
      fontFamily: monoFont,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#38e8ff',
    }).setOrigin(0, 0.5).setDepth(10);

    this.freqTitleText = this.add.text(0, 0, 'FREQUENCY (PITCH)', {
      fontFamily: hudFont,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#a9d6f5',
    }).setOrigin(0, 0).setDepth(10);

    this.freqValueText = this.add.text(0, 0, '440 Hz', {
      fontFamily: monoFont,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#38e8ff',
    }).setOrigin(1, 0).setDepth(10);

    this.ampTitleText = this.add.text(0, 0, 'AMPLITUDE (LOUDNESS)', {
      fontFamily: hudFont,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f5d2a9',
    }).setOrigin(0, 0).setDepth(10);

    this.ampValueText = this.add.text(0, 0, '50 dB', {
      fontFamily: monoFont,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffb84d',
    }).setOrigin(1, 0).setDepth(10);

    this.mediumTexts = {} as Record<MediumId, { name: Phaser.GameObjects.Text; speed: Phaser.GameObjects.Text }>;
    for (const id of MEDIUM_ORDER) {
      const cfg = MEDIUMS[id];
      this.mediumTexts[id] = {
        name: this.add.text(0, 0, cfg.label, {
          fontFamily: hudFont,
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#ffffff',
        }).setOrigin(0.5, 0.5).setDepth(10),
        speed: this.add.text(0, 0, cfg.shortLabel, {
          fontFamily: monoFont,
          fontSize: '11px',
          fontStyle: 'bold',
          color: cfg.colorCss,
        }).setOrigin(0.5, 0.5).setDepth(10),
      };
    }

    this.hearBtnText = this.add.text(0, 0, 'HEAR TARGET', {
      fontFamily: hudFont,
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#fff4d6',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.monBtnText = this.add.text(0, 0, 'MONITOR ON', {
      fontFamily: hudFont,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#c9f7ff',
    }).setOrigin(0.5, 0.5).setDepth(10);

    this.lockBtnText = this.add.text(0, 0, 'LOCK IN', {
      fontFamily: hudFont,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#071b16',
    }).setOrigin(0.5, 0.5).setDepth(10);
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 500 || w < 900;
    const pad = compact ? 8 : 16;
    const topBarY = compact ? 6 : 12;
    const topBarH = compact ? 34 : 44;
    const leftSafe = compact ? 54 : 16;

    const topBar: Rect = { x: leftSafe, y: topBarY, w: w - leftSafe - pad, h: topBarH };

    const btnH = compact ? 32 : 38;
    const muteBtnW = compact ? 92 : 108;
    const samplesBtnW = compact ? 116 : 138;
    const muteBtnRect: Rect = {
      x: topBar.x + topBar.w - muteBtnW,
      y: topBar.y + (topBar.h - btnH) * 0.5,
      w: muteBtnW,
      h: btnH,
    };
    const samplesBtnRect: Rect = {
      x: muteBtnRect.x - samplesBtnW - 8,
      y: muteBtnRect.y,
      w: samplesBtnW,
      h: btnH,
    };

    const artistZoneW = Math.round(w * (compact ? 0.16 : 0.175));
    const artistX = Math.round(artistZoneW * 0.52);
    const artistY = h - (compact ? 2 : 8);
    const artistScale = Math.min((artistZoneW * 1.12) / 512, (h * 0.54) / 512);

    // Rain window region (matches studio_booth.png upper-left window)
    const windowRect: Rect = {
      x: Math.round(w * 0.05),
      y: Math.round(h * 0.12),
      w: Math.round(w * 0.42),
      h: Math.round(h * 0.52),
    };

    const consoleX = artistZoneW + (compact ? 2 : 8);
    const consoleY = topBarY + topBarH + (compact ? 6 : 14);
    const consoleW = Math.max(320, w - consoleX - pad);
    const consoleH = Math.max(220, h - consoleY - pad);
    const consoleRect: Rect = { x: consoleX, y: consoleY, w: consoleW, h: consoleH };

    const innerPad = compact ? 8 : 14;
    const gap = compact ? 6 : 10;
    const ix = consoleX + innerPad;
    const iw = consoleW - innerPad * 2;
    const ih = consoleH - innerPad * 2;

    const briefH = compact ? 22 : 30;
    const briefRect: Rect = { x: ix, y: consoleY + innerPad, w: iw, h: briefH };

    const availAfterBrief = ih - briefH - gap * 3;
    const scopeH = Math.round(availAfterBrief * (compact ? 0.36 : 0.41));
    const tubeH = Math.max(46, Math.round(availAfterBrief * (compact ? 0.19 : 0.18)));
    const ctrlH = Math.max(96, availAfterBrief - scopeH - tubeH);

    const scopeY = briefRect.y + briefRect.h + gap;
    const eqW = Math.max(58, Math.round(iw * 0.12));
    const vuW = Math.max(76, Math.round(iw * 0.15));
    const scopeW = iw - eqW - vuW - gap * 2;

    const eqRect: Rect = { x: ix, y: scopeY, w: eqW, h: scopeH };
    const scopeRect: Rect = { x: eqRect.x + eqRect.w + gap, y: scopeY, w: scopeW, h: scopeH };
    const vuRect: Rect = { x: scopeRect.x + scopeRect.w + gap, y: scopeY, w: vuW, h: scopeH };

    const tubeY = scopeY + scopeH + gap;
    const tubeRect: Rect = { x: ix, y: tubeY, w: iw, h: tubeH };

    const ctrlY = tubeY + tubeH + gap;
    const sliderRowH = Math.round(ctrlH * 0.47);
    const btnRowY = ctrlY + sliderRowH + gap;
    const btnRowH = Math.max(44, ctrlH - sliderRowH - gap);

    const sliderW = Math.floor((iw - gap) * 0.5);
    const freqSliderRect: Rect = { x: ix, y: ctrlY, w: sliderW, h: sliderRowH };
    const ampSliderRect: Rect = { x: ix + sliderW + gap, y: ctrlY, w: iw - sliderW - gap, h: sliderRowH };

    // Bottom row: 4 medium pads on left (~54%), 3 action buttons on right (~44%)
    const mediumGroupW = Math.floor(iw * 0.54);
    const actionGroupX = ix + mediumGroupW + gap;
    const actionGroupW = iw - mediumGroupW - gap;

    const medGap = compact ? 4 : 6;
    const medW = Math.floor((mediumGroupW - medGap * 3) / 4);
    const mediumRects = {} as Record<MediumId, Rect>;
    MEDIUM_ORDER.forEach((id, idx) => {
      mediumRects[id] = {
        x: ix + idx * (medW + medGap),
        y: btnRowY,
        w: medW,
        h: btnRowH,
      };
    });

    const actGap = compact ? 5 : 8;
    const hearW = Math.floor((actionGroupW - actGap * 2) * 0.33);
    const monW = Math.floor((actionGroupW - actGap * 2) * 0.30);
    const lockW = actionGroupW - hearW - monW - actGap * 2;

    const hearBtnRect: Rect = { x: actionGroupX, y: btnRowY, w: hearW, h: btnRowH };
    const monBtnRect: Rect = { x: hearBtnRect.x + hearW + actGap, y: btnRowY, w: monW, h: btnRowH };
    const lockBtnRect: Rect = { x: monBtnRect.x + monW + actGap, y: btnRowY, w: lockW, h: btnRowH };

    return {
      w,
      h,
      compact,
      pad,
      topBar,
      artistX,
      artistY,
      artistScale,
      windowRect,
      consoleRect,
      briefRect,
      eqRect,
      scopeRect,
      vuRect,
      tubeRect,
      freqSliderRect,
      ampSliderRect,
      mediumRects,
      hearBtnRect,
      monBtnRect,
      lockBtnRect,
      samplesBtnRect,
      muteBtnRect,
    };
  }

  private applyLayout(w: number, h: number): void {
    this.layout = this.computeLayout(w, h);
    const L = this.layout;

    // Cover-scale studio background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Subtle atmospheric vignette so console pops cleanly
    this.bgDimOverlay.clear();
    this.bgDimOverlay.fillStyle(0x070a14, 0.32);
    this.bgDimOverlay.fillRect(0, 0, w, h);

    // Position foley artist
    this.artistSprite.setPosition(L.artistX, L.artistY).setScale(L.artistScale);

    // Position static text elements with responsive typography
    const fSmall = L.compact ? 11 : 13;
    const fMed = L.compact ? 13 : 15;
    const fBtn = L.compact ? 12 : 14;

    this.topLevelText
      .setFontSize(`${L.compact ? 14 : 18}px`)
      .setPosition(L.topBar.x + 12, L.topBar.y + L.topBar.h * 0.5);

    this.topScoreText
      .setFontSize(`${L.compact ? 13 : 16}px`)
      .setPosition(L.samplesBtnRect.x - (L.compact ? 115 : 145), L.topBar.y + L.topBar.h * 0.5);

    this.samplesBtnText
      .setFontSize(`${fBtn}px`)
      .setPosition(L.samplesBtnRect.x + L.samplesBtnRect.w * 0.5, L.samplesBtnRect.y + L.samplesBtnRect.h * 0.5);

    this.muteBtnText
      .setFontSize(`${fBtn}px`)
      .setPosition(L.muteBtnRect.x + L.muteBtnRect.w * 0.5, L.muteBtnRect.y + L.muteBtnRect.h * 0.5);

    this.briefLabel
      .setFontSize(`${L.compact ? 12 : 15}px`)
      .setPosition(L.briefRect.x + L.briefRect.w * 0.5, L.briefRect.y + L.briefRect.h * 0.5);

    // Oscilloscope inner labels
    const iconSize = L.compact ? 26 : 36;
    this.scopeTargetIcon
      .setPosition(L.scopeRect.x + iconSize * 0.5 + 8, L.scopeRect.y + iconSize * 0.5 + 5)
      .setScale(iconSize / 512);

    this.scopeTargetTitle
      .setFontSize(`${L.compact ? 13 : 16}px`)
      .setPosition(L.scopeRect.x + iconSize + 14, L.scopeRect.y + (L.compact ? 13 : 16));

    this.scopeMatchText
      .setFontSize(`${fSmall}px`)
      .setPosition(L.scopeRect.x + iconSize + 14, L.scopeRect.y + (L.compact ? 28 : 35));

    this.scopeTelemetryText
      .setFontSize(`${fSmall}px`)
      .setPosition(L.scopeRect.x + L.scopeRect.w - 10, L.scopeRect.y + (L.compact ? 14 : 18));

    this.scopeVacuumWarn
      .setFontSize(`${L.compact ? 12 : 16}px`)
      .setPosition(L.scopeRect.x + L.scopeRect.w * 0.5, L.scopeRect.y + L.scopeRect.h * 0.58);

    this.eqLabelText
      .setFontSize(`${L.compact ? 10 : 12}px`)
      .setPosition(L.eqRect.x + L.eqRect.w * 0.5, L.eqRect.y + 4);

    this.vuPitchLabel
      .setFontSize(`${L.compact ? 9 : 11}px`)
      .setPosition(L.vuRect.x + L.vuRect.w * 0.5, L.vuRect.y + L.vuRect.h * 0.48 - 2);

    this.vuAmpLabel
      .setFontSize(`${L.compact ? 9 : 11}px`)
      .setPosition(L.vuRect.x + L.vuRect.w * 0.5, L.vuRect.y + L.vuRect.h - 4);

    // Acoustic tube lane labels
    this.tubeTargetLabel
      .setFontSize(`${L.compact ? 10 : 12}px`)
      .setPosition(L.tubeRect.x + 10, L.tubeRect.y + L.tubeRect.h * 0.27);

    this.tubePlayerLabel
      .setFontSize(`${L.compact ? 10 : 12}px`)
      .setPosition(L.tubeRect.x + 10, L.tubeRect.y + L.tubeRect.h * 0.74);

    // Sliders
    this.freqTitleText
      .setFontSize(`${fSmall}px`)
      .setPosition(L.freqSliderRect.x + 10, L.freqSliderRect.y + (L.compact ? 4 : 8));
    this.freqValueText
      .setFontSize(`${fMed}px`)
      .setPosition(L.freqSliderRect.x + L.freqSliderRect.w - 10, L.freqSliderRect.y + (L.compact ? 3 : 6));

    this.ampTitleText
      .setFontSize(`${fSmall}px`)
      .setPosition(L.ampSliderRect.x + 10, L.ampSliderRect.y + (L.compact ? 4 : 8));
    this.ampValueText
      .setFontSize(`${fMed}px`)
      .setPosition(L.ampSliderRect.x + L.ampSliderRect.w - 10, L.ampSliderRect.y + (L.compact ? 3 : 6));

    // Medium pad labels
    for (const id of MEDIUM_ORDER) {
      const r = L.mediumRects[id];
      this.mediumTexts[id].name
        .setFontSize(`${L.compact ? 12 : 14}px`)
        .setPosition(r.x + r.w * 0.5, r.y + r.h * 0.36);
      this.mediumTexts[id].speed
        .setFontSize(`${L.compact ? 9 : 11}px`)
        .setPosition(r.x + r.w * 0.5, r.y + r.h * 0.72);
    }

    // Action button labels
    this.hearBtnText
      .setFontSize(`${L.compact ? 11 : 14}px`)
      .setText(L.compact ? 'HEAR' : 'HEAR TARGET')
      .setPosition(L.hearBtnRect.x + L.hearBtnRect.w * 0.5, L.hearBtnRect.y + L.hearBtnRect.h * 0.5);

    this.monBtnText
      .setFontSize(`${L.compact ? 11 : 13}px`)
      .setPosition(L.monBtnRect.x + L.monBtnRect.w * 0.5, L.monBtnRect.y + L.monBtnRect.h * 0.5);

    this.lockBtnText
      .setFontSize(`${L.compact ? 13 : 16}px`)
      .setPosition(L.lockBtnRect.x + L.lockBtnRect.w * 0.5, L.lockBtnRect.y + L.lockBtnRect.h * 0.5);

    this.drawConsoleStaticFrame();
    this.refreshHudCopy();
    this.rebuildOverlay();
  }

  private drawConsoleStaticFrame(): void {
    const g = this.consoleBaseGfx;
    const L = this.layout;
    g.clear();

    // Top HUD bar plate
    g.fillStyle(0x0c1120, 0.88);
    g.fillRoundedRect(L.topBar.x, L.topBar.y, L.topBar.w, L.topBar.h, 8);
    g.lineStyle(1.5, 0x38e8ff, 0.35);
    g.strokeRoundedRect(L.topBar.x, L.topBar.y, L.topBar.w, L.topBar.h, 8);

    // Samples & Mute buttons
    g.fillStyle(0x1f1926, 0.95);
    g.fillRoundedRect(L.samplesBtnRect.x, L.samplesBtnRect.y, L.samplesBtnRect.w, L.samplesBtnRect.h, 6);
    g.lineStyle(1.5, 0xffb84d, 0.7);
    g.strokeRoundedRect(L.samplesBtnRect.x, L.samplesBtnRect.y, L.samplesBtnRect.w, L.samplesBtnRect.h, 6);

    g.fillStyle(0x132030, 0.95);
    g.fillRoundedRect(L.muteBtnRect.x, L.muteBtnRect.y, L.muteBtnRect.w, L.muteBtnRect.h, 6);
    g.lineStyle(1.5, 0x38e8ff, 0.6);
    g.strokeRoundedRect(L.muteBtnRect.x, L.muteBtnRect.y, L.muteBtnRect.w, L.muteBtnRect.h, 6);

    // Main console walnut side-cheeks & brushed charcoal chassis
    const c = L.consoleRect;
    g.fillStyle(0x3b2316, 0.96);
    g.fillRoundedRect(c.x - 4, c.y - 2, c.w + 8, c.h + 4, 14);
    g.fillStyle(0x121724, 0.94);
    g.fillRoundedRect(c.x, c.y, c.w, c.h, 12);
    g.lineStyle(2, 0xffb84d, 0.45);
    g.strokeRoundedRect(c.x, c.y, c.w, c.h, 12);

    // Brief strip plate
    g.fillStyle(0x181f33, 0.95);
    g.fillRoundedRect(L.briefRect.x, L.briefRect.y, L.briefRect.w, L.briefRect.h, 6);
    g.lineStyle(1, 0x38e8ff, 0.35);
    g.strokeRoundedRect(L.briefRect.x, L.briefRect.y, L.briefRect.w, L.briefRect.h, 6);

    // EQ bay
    g.fillStyle(0x090d17, 0.98);
    g.fillRoundedRect(L.eqRect.x, L.eqRect.y, L.eqRect.w, L.eqRect.h, 8);
    g.lineStyle(1.5, 0x2a3b5c, 0.9);
    g.strokeRoundedRect(L.eqRect.x, L.eqRect.y, L.eqRect.w, L.eqRect.h, 8);

    // Oscilloscope CRT bezel
    g.fillStyle(0x060c14, 0.98);
    g.fillRoundedRect(L.scopeRect.x, L.scopeRect.y, L.scopeRect.w, L.scopeRect.h, 10);
    g.lineStyle(2, 0x38e8ff, 0.55);
    g.strokeRoundedRect(L.scopeRect.x, L.scopeRect.y, L.scopeRect.w, L.scopeRect.h, 10);

    // VU meter bay
    g.fillStyle(0x090d17, 0.98);
    g.fillRoundedRect(L.vuRect.x, L.vuRect.y, L.vuRect.w, L.vuRect.h, 8);
    g.lineStyle(1.5, 0xffb84d, 0.5);
    g.strokeRoundedRect(L.vuRect.x, L.vuRect.y, L.vuRect.w, L.vuRect.h, 8);

    // Acoustic Medium Chamber Tube frame
    g.fillStyle(0x080e1a, 0.96);
    g.fillRoundedRect(L.tubeRect.x, L.tubeRect.y, L.tubeRect.w, L.tubeRect.h, 8);
    g.lineStyle(1.5, 0x4d9eff, 0.55);
    g.strokeRoundedRect(L.tubeRect.x, L.tubeRect.y, L.tubeRect.w, L.tubeRect.h, 8);

    // Divider between upper (target) and lower (player) chamber lanes
    g.lineStyle(1, 0x263858, 0.8);
    g.lineBetween(
      L.tubeRect.x + 8,
      L.tubeRect.y + L.tubeRect.h * 0.5,
      L.tubeRect.x + L.tubeRect.w - 8,
      L.tubeRect.y + L.tubeRect.h * 0.5,
    );

    // Slider housings
    for (const r of [L.freqSliderRect, L.ampSliderRect]) {
      g.fillStyle(0x161d2e, 0.96);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
      g.lineStyle(1.5, 0x2c3c5c, 0.9);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
    }
  }

  private getCurrentLevel(): LevelSpec {
    return LEVELS[Math.max(0, Math.min(LEVELS.length - 1, this.levelIndex))];
  }

  private loadLevel(index: number, playAudioPreview: boolean): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lvl = this.getCurrentLevel();
    this.playerFreq = lvl.startFreq;
    this.playerAmp = lvl.startAmp;
    this.playerMedium = lvl.startMedium;
    this.wrongAttempts = 0;
    this.glitchTimer = 0;
    this.celebrateTimer = 0;
    this.feedbackText = lvl.brief;
    this.feedbackColor = lvl.hiddenMedium ? '#ff9de2' : '#ffeec8';

    this.recomputeMatch();
    this.refreshHudCopy();

    if (playAudioPreview && this.screen === 'playing') {
      this.soundEngine.playTargetSample(lvl);
      this.targetSampleFlash = 1.2;
    }
  }

  private recomputeMatch(): void {
    const lvl = this.getCurrentLevel();
    const freqDiff = Math.abs(this.playerFreq - lvl.targetFreq);
    const ampDiff = Math.abs(this.playerAmp - lvl.targetAmp);

    // Proximity for warm analog vinyl hiss (0..1 as frequency settles near target)
    this.freqProximity = Math.max(0, 1 - freqDiff / 95);

    if (this.playerMedium === 'vacuum') {
      this.matchPercent = 0;
    } else {
      const freqScore = Math.max(0, 1 - freqDiff / 260);
      const ampScore = Math.max(0, 1 - ampDiff / 60);
      const medScore = this.playerMedium === lvl.targetMedium ? 1 : 0.25;
      this.matchPercent = Math.round((freqScore * 0.42 + ampScore * 0.33 + medScore * 0.25) * 100);
    }

    this.soundEngine.updateSynth(this.playerFreq, this.playerAmp, this.playerMedium, this.freqProximity);
    this.refreshHudCopy();
  }

  private refreshHudCopy(): void {
    const lvl = this.getCurrentLevel();
    const medCfg = MEDIUMS[this.playerMedium];

    this.topLevelText?.setText(`LVL ${lvl.id}/${LEVELS.length} · ${lvl.name.toUpperCase()}`);
    this.topScoreText?.setText(`SCORE ${this.score}`);
    this.samplesBtnText?.setText(`SAMPLES ${this.saveData.unlockedSamples.length}/${LEVELS.length}`);
    this.muteBtnText?.setText(this.soundEngine.isMuted() ? 'MUTED' : 'SOUND ON');

    this.briefLabel?.setText(this.feedbackText).setColor(this.feedbackColor);

    this.scopeTargetIcon?.setFrame(lvl.iconFrame);
    const catLabel = lvl.category === 'wildlife' ? 'WILDLIFE' : 'INSTRUMENT';
    this.scopeTargetTitle?.setText(`TARGET: ${lvl.name.toUpperCase()} (${catLabel})`);
    this.scopeMatchText
      ?.setText(`SIGNAL MATCH: ${this.matchPercent}%`)
      .setColor(this.matchPercent >= 88 ? '#52ffb8' : this.matchPercent >= 65 ? '#ffcb6b' : '#38e8ff');

    this.scopeTelemetryText?.setText(`${Math.round(this.playerFreq)} Hz · ${Math.round(this.playerAmp)} dB · ${medCfg.label}`);
    this.scopeVacuumWarn?.setVisible(this.playerMedium === 'vacuum' && this.screen === 'playing');

    const targetMedText = lvl.hiddenMedium && this.playerMedium !== lvl.targetMedium
      ? 'TARGET PULSE: ??? (ODD ECHO)'
      : `TARGET PULSE: ${MEDIUMS[lvl.targetMedium].label} (${MEDIUMS[lvl.targetMedium].shortLabel})`;
    this.tubeTargetLabel?.setText(targetMedText);

    const playerTubeStr = this.playerMedium === 'vacuum'
      ? 'YOUR WAVE: VACUUM (0 m/s)'
      : `YOUR WAVE: ${medCfg.label} (${medCfg.shortLabel})`;
    this.tubePlayerLabel?.setText(playerTubeStr).setColor(medCfg.colorCss);

    this.freqValueText?.setText(`${Math.round(this.playerFreq)} Hz`);
    this.ampValueText?.setText(`${Math.round(this.playerAmp)} dB`);
    this.monBtnText
      ?.setText(this.monitorOn ? (this.layout?.compact ? 'MON ON' : 'MONITOR ON') : (this.layout?.compact ? 'MON OFF' : 'STANDBY'))
      .setColor(this.monitorOn ? '#38e8ff' : '#8a9bb5');
  }

  private bindInputs(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.soundEngine.unlock();
      const px = pointer.x;
      const py = pointer.y;

      // Overlay hit-testing first when an overlay is active
      if (this.screen !== 'playing') {
        for (const item of this.overlayHitRects) {
          if (this.hitRect(px, py, item.rect)) {
            this.soundEngine.playClick();
            item.onClick();
            return;
          }
        }
        // On title screen, tapping anywhere starts the game cleanly
        if (this.screen === 'title') {
          this.soundEngine.playClick();
          this.startGame();
        }
        return;
      }

      const L = this.layout;

      // Top bar buttons
      if (this.hitRect(px, py, L.samplesBtnRect)) {
        this.soundEngine.playClick();
        this.openLibrary(true);
        return;
      }
      if (this.hitRect(px, py, L.muteBtnRect)) {
        this.soundEngine.setMuted(!this.soundEngine.isMuted());
        this.soundEngine.playClick();
        this.refreshHudCopy();
        return;
      }

      // Sliders
      if (this.hitRect(px, py, L.freqSliderRect)) {
        this.activeDrag = 'freq';
        this.updateSliderFromPointer(px);
        return;
      }
      if (this.hitRect(px, py, L.ampSliderRect)) {
        this.activeDrag = 'amp';
        this.updateSliderFromPointer(px);
        return;
      }

      // Medium selector pads
      for (const id of MEDIUM_ORDER) {
        if (this.hitRect(px, py, L.mediumRects[id])) {
          this.selectMedium(id);
          return;
        }
      }

      // Action buttons
      if (this.hitRect(px, py, L.hearBtnRect)) {
        this.soundEngine.playClick();
        this.soundEngine.playTargetSample(this.getCurrentLevel());
        this.targetSampleFlash = 1.25;
        return;
      }
      if (this.hitRect(px, py, L.monBtnRect)) {
        this.monitorOn = !this.monitorOn;
        this.soundEngine.playClick();
        this.soundEngine.setMonitorOn(this.monitorOn);
        this.refreshHudCopy();
        return;
      }
      if (this.hitRect(px, py, L.lockBtnRect)) {
        this.submitMatch();
        return;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.activeDrag && pointer.isDown && this.screen === 'playing') {
        this.updateSliderFromPointer(pointer.x);
      }
    });

    this.input.on('pointerup', () => {
      this.activeDrag = null;
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      this.soundEngine.unlock();
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.soundEngine.playClick();
          this.startGame();
        }
        return;
      }
      if (this.screen === 'level_complete') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.soundEngine.playClick();
          this.advanceNextLevel();
        }
        return;
      }
      if (this.screen === 'library') {
        if (ev.code === 'Escape') {
          this.soundEngine.playClick();
          this.openLibrary(false);
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.soundEngine.playClick();
          this.startGame();
        }
        return;
      }

      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
        this.setFrequency(this.playerFreq - 12);
      } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
        this.setFrequency(this.playerFreq + 12);
      } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
        this.setAmplitude(this.playerAmp - 3);
      } else if (ev.code === 'ArrowUp' || ev.code === 'KeyW') {
        this.setAmplitude(this.playerAmp + 3);
      } else if (ev.code === 'Digit1') {
        this.selectMedium('air');
      } else if (ev.code === 'Digit2') {
        this.selectMedium('water');
      } else if (ev.code === 'Digit3') {
        this.selectMedium('steel');
      } else if (ev.code === 'Digit4') {
        this.selectMedium('vacuum');
      } else if (ev.code === 'Space') {
        this.soundEngine.playTargetSample(this.getCurrentLevel());
        this.targetSampleFlash = 1.25;
      } else if (ev.code === 'KeyM') {
        this.monitorOn = !this.monitorOn;
        this.soundEngine.setMonitorOn(this.monitorOn);
        this.refreshHudCopy();
      } else if (ev.code === 'Enter') {
        this.submitMatch();
      }
    });
  }

  private hitRect(px: number, py: number, r: Rect): boolean {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  private updateSliderFromPointer(px: number): void {
    const L = this.layout;
    if (this.activeDrag === 'freq') {
      const trackL = L.freqSliderRect.x + 16;
      const trackR = L.freqSliderRect.x + L.freqSliderRect.w - 16;
      const t = Phaser.Math.Clamp((px - trackL) / Math.max(1, trackR - trackL), 0, 1);
      this.setFrequency(MIN_FREQ + t * (MAX_FREQ - MIN_FREQ));
    } else if (this.activeDrag === 'amp') {
      const trackL = L.ampSliderRect.x + 16;
      const trackR = L.ampSliderRect.x + L.ampSliderRect.w - 16;
      const t = Phaser.Math.Clamp((px - trackL) / Math.max(1, trackR - trackL), 0, 1);
      this.setAmplitude(MIN_AMP + t * (MAX_AMP - MIN_AMP));
    }
  }

  private setFrequency(val: number): void {
    this.playerFreq = Phaser.Math.Clamp(Math.round(val), MIN_FREQ, MAX_FREQ);
    this.recomputeMatch();
  }

  private setAmplitude(val: number): void {
    this.playerAmp = Phaser.Math.Clamp(Math.round(val), MIN_AMP, MAX_AMP);
    this.recomputeMatch();
  }

  private selectMedium(medium: MediumId): void {
    if (this.playerMedium === medium) return;
    this.playerMedium = medium;
    this.soundEngine.playMediumSwitch(medium);
    if (medium === 'vacuum') {
      this.feedbackText = 'VACUUM SELECTED — Sound waves cannot travel without a medium!';
      this.feedbackColor = '#ff7b93';
      navigator.vibrate?.(12);
    } else {
      const lvl = this.getCurrentLevel();
      if (lvl.hiddenMedium && medium === lvl.targetMedium) {
        this.feedbackText = `ODD ECHO CLEARED! ${MEDIUMS[medium].label} (${MEDIUMS[medium].shortLabel}) matches the pulse speed!`;
        this.feedbackColor = '#52ffb8';
      } else {
        this.feedbackText = `${MEDIUMS[medium].label} (${MEDIUMS[medium].shortLabel}): ${MEDIUMS[medium].description}`;
        this.feedbackColor = '#d4f3ff';
      }
    }
    this.recomputeMatch();
  }

  private startGame(): void {
    this.screen = 'playing';
    this.score = 0;
    this.lives = 5;
    this.soundEngine.unlock();
    this.soundEngine.setActivePlaying(true);
    this.soundEngine.setMonitorOn(this.monitorOn);
    this.loadLevel(0, true);
    this.rebuildOverlay();
  }

  private submitMatch(): void {
    if (this.screen !== 'playing') return;
    const lvl = this.getCurrentLevel();

    // Check vacuum first
    if (this.playerMedium === 'vacuum') {
      this.triggerMismatch('VACUUM SILENCE! Sound needs Air, Water, or Steel particles to travel!');
      return;
    }

    const freqOk = Math.abs(this.playerFreq - lvl.targetFreq) <= lvl.freqTolerance;
    const ampOk = Math.abs(this.playerAmp - lvl.targetAmp) <= lvl.ampTolerance;
    const medOk = this.playerMedium === lvl.targetMedium;

    if (freqOk && ampOk && medOk) {
      // Success!
      const bonus = Math.max(100, 300 - this.wrongAttempts * 50) + (lvl.hiddenMedium ? 150 : 0);
      this.score += bonus;
      this.celebrateTimer = 2.0;
      this.soundEngine.playSuccessChime();
      this.soundEngine.setActivePlaying(false);
      navigator.vibrate?.([15, 40, 20]);

      if (!this.saveData.unlockedSamples.includes(lvl.sampleKey)) {
        this.saveData.unlockedSamples.push(lvl.sampleKey);
      }
      this.saveData.highestLevel = Math.max(this.saveData.highestLevel, lvl.id);
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      saveSaveData(this.saveData);

      this.feedbackText = `SIGNAL LOCKED! Unlocked ${lvl.name} (+${bonus} pts)`;
      this.feedbackColor = '#52ffb8';
      this.screen = 'level_complete';
      this.refreshHudCopy();
      this.rebuildOverlay();
      return;
    }

    // Specific science coaching feedback + white noise glitch burst
    const hints: string[] = [];
    if (!medOk) {
      const targetSpeed = MEDIUMS[lvl.targetMedium].speedMs;
      const curSpeed = MEDIUMS[this.playerMedium].speedMs;
      if (lvl.hiddenMedium) {
        hints.push(curSpeed < targetSpeed ? 'Echo too slow — try a FASTER medium!' : 'Echo too fast — try a SLOWER medium!');
      } else {
        hints.push(`Switch medium to ${MEDIUMS[lvl.targetMedium].label}!`);
      }
    }
    if (!freqOk) {
      hints.push(this.playerFreq < lvl.targetFreq ? 'Pitch too low — raise Frequency!' : 'Pitch too high — lower Frequency!');
    }
    if (!ampOk) {
      hints.push(this.playerAmp < lvl.targetAmp ? 'Too quiet — boost Amplitude!' : 'Too loud — lower Amplitude!');
    }

    this.triggerMismatch(`STATIC MISMATCH! ${hints[0]}`);
  }

  private triggerMismatch(message: string): void {
    this.wrongAttempts += 1;
    this.glitchTimer = 0.48;
    this.feedbackText = message;
    this.feedbackColor = '#ff6b81';
    this.soundEngine.playWhiteNoiseBurst();
    navigator.vibrate?.(30);
    this.refreshHudCopy();
  }

  private advanceNextLevel(): void {
    if (this.levelIndex + 1 >= LEVELS.length) {
      this.screen = 'gameover';
      this.soundEngine.setActivePlaying(false);
      this.rebuildOverlay();
      return;
    }
    this.screen = 'playing';
    this.soundEngine.setActivePlaying(true);
    this.loadLevel(this.levelIndex + 1, true);
    this.rebuildOverlay();
  }

  private openLibrary(open: boolean): void {
    if (open) {
      this.screen = 'library';
      this.soundEngine.setActivePlaying(false);
    } else {
      this.screen = 'playing';
      this.soundEngine.setActivePlaying(true);
    }
    this.refreshHudCopy();
    this.rebuildOverlay();
  }

  private rebuildOverlay(): void {
    this.overlayContainer.removeAll(true);
    this.overlayHitRects = [];

    if (this.screen === 'playing') return;

    const L = this.layout;
    const cx = L.w * 0.5;
    const cy = L.h * 0.5;
    const hudFont = "'Chakra Petch', sans-serif";
    const monoFont = "'Space Mono', monospace";

    const backdrop = this.add.graphics();
    backdrop.fillStyle(0x060914, this.screen === 'title' ? 0.62 : 0.78);
    backdrop.fillRect(0, 0, L.w, L.h);
    this.overlayContainer.add(backdrop);

    if (this.screen === 'title') {
      const cardW = Math.min(L.w - 36, L.compact ? 480 : 600);
      const cardH = Math.min(L.h - 28, L.compact ? 250 : 330);
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;

      const card = this.add.graphics();
      card.fillStyle(0x101626, 0.94);
      card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      card.lineStyle(2.5, 0x38e8ff, 0.85);
      card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      card.lineStyle(1.5, 0xffb84d, 0.55);
      card.strokeRoundedRect(cardX + 5, cardY + 5, cardW - 10, cardH - 10, 12);
      this.overlayContainer.add(card);

      const title = this.add.text(cx, cardY + (L.compact ? 44 : 62), 'NEON AUDIO LAB', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 34 : 48}px`,
        fontStyle: 'bold',
        color: '#38e8ff',
        stroke: '#071422',
        strokeThickness: 6,
      }).setOrigin(0.5);

      const subtitle = this.add.text(cx, cardY + (L.compact ? 82 : 112), 'SOUND WAVES · PITCH · LOUDNESS · MEDIA SPEED', {
        fontFamily: monoFont,
        fontSize: `${L.compact ? 11 : 14}px`,
        fontStyle: 'bold',
        color: '#ffcb6b',
      }).setOrigin(0.5);

      const desc = this.add.text(
        cx,
        cardY + (L.compact ? 124 : 168),
        'Match mysterious wildlife calls & instrument notes!\nDial Frequency & Amplitude and route sound through Air, Water, or Steel.',
        {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 13 : 16}px`,
          color: '#dceeff',
          align: 'center',
          wordWrap: { width: cardW - 44 },
        },
      ).setOrigin(0.5);

      const btnW = L.compact ? 210 : 250;
      const btnH = L.compact ? 46 : 54;
      const btnRect: Rect = { x: cx - btnW * 0.5, y: cardY + cardH - btnH - (L.compact ? 38 : 54), w: btnW, h: btnH };

      const btnGfx = this.add.graphics();
      btnGfx.fillStyle(0x38e8ff, 1);
      btnGfx.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);
      btnGfx.lineStyle(2, 0xffffff, 0.7);
      btnGfx.strokeRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);

      const btnLabel = this.add.text(cx, btnRect.y + btnRect.h * 0.5, 'ENTER STUDIO', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 18 : 22}px`,
        fontStyle: 'bold',
        color: '#07131e',
      }).setOrigin(0.5);

      const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      const hintStr = isCoarse
        ? 'Drag faders · Tap Medium pads · Tap LOCK IN'
        : 'Drag sliders or Arrow Keys · 1-4 Mediums · Space: Hear · Enter: Lock In';
      const hint = this.add.text(cx, cardY + cardH - (L.compact ? 16 : 24), hintStr, {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 11 : 13}px`,
        color: '#95b2d1',
      }).setOrigin(0.5);

      this.overlayContainer.add([title, subtitle, desc, btnGfx, btnLabel, hint]);
      this.overlayHitRects.push({ rect: btnRect, onClick: () => this.startGame() });
      return;
    }

    if (this.screen === 'level_complete') {
      const lvl = this.getCurrentLevel();
      const cardW = Math.min(L.w - 36, L.compact ? 500 : 580);
      const cardH = Math.min(L.h - 24, L.compact ? 270 : 360);
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;

      const card = this.add.graphics();
      card.fillStyle(0x0f1a24, 0.96);
      card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      card.lineStyle(2.5, 0x52ffb8, 0.9);
      card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      this.overlayContainer.add(card);

      const heading = this.add.text(cx, cardY + (L.compact ? 28 : 40), 'SAMPLE UNLOCKED!', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 22 : 30}px`,
        fontStyle: 'bold',
        color: '#52ffb8',
      }).setOrigin(0.5);

      const iconSize = L.compact ? 64 : 96;
      const icon = this.add.sprite(cx, cardY + (L.compact ? 82 : 114), 'sample_icons', lvl.iconFrame)
        .setScale(iconSize / 512);

      const nameTxt = this.add.text(
        cx,
        cardY + (L.compact ? 128 : 178),
        `${lvl.name.toUpperCase()}  ·  ${lvl.targetFreq} Hz  ·  ${lvl.targetAmp} dB  ·  ${MEDIUMS[lvl.targetMedium].label}`,
        {
          fontFamily: monoFont,
          fontSize: `${L.compact ? 12 : 14}px`,
          fontStyle: 'bold',
          color: '#ffcb6b',
        },
      ).setOrigin(0.5);

      const factTxt = this.add.text(cx, cardY + (L.compact ? 168 : 228), lvl.scienceFact, {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 13 : 16}px`,
        color: '#e2f4ff',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      }).setOrigin(0.5);

      const btnH = L.compact ? 44 : 48;
      const playW = L.compact ? 155 : 180;
      const nextW = L.compact ? 175 : 200;
      const btnY = cardY + cardH - btnH - (L.compact ? 16 : 24);
      const playRect: Rect = { x: cx - (playW + nextW + 14) * 0.5, y: btnY, w: playW, h: btnH };
      const nextRect: Rect = { x: playRect.x + playW + 14, y: btnY, w: nextW, h: btnH };

      const btnG = this.add.graphics();
      btnG.fillStyle(0x233047, 1);
      btnG.fillRoundedRect(playRect.x, playRect.y, playRect.w, playRect.h, 8);
      btnG.lineStyle(1.5, 0xffb84d, 0.9);
      btnG.strokeRoundedRect(playRect.x, playRect.y, playRect.w, playRect.h, 8);

      btnG.fillStyle(0x52ffb8, 1);
      btnG.fillRoundedRect(nextRect.x, nextRect.y, nextRect.w, nextRect.h, 8);

      const playLbl = this.add.text(playRect.x + playRect.w * 0.5, playRect.y + playRect.h * 0.5, 'PLAY SAMPLE', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 14 : 16}px`,
        fontStyle: 'bold',
        color: '#ffcb6b',
      }).setOrigin(0.5);

      const isFinal = this.levelIndex + 1 >= LEVELS.length;
      const nextLbl = this.add.text(nextRect.x + nextRect.w * 0.5, nextRect.y + nextRect.h * 0.5, isFinal ? 'FINISH SESSION' : 'NEXT TRACK', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 14 : 16}px`,
        fontStyle: 'bold',
        color: '#061a14',
      }).setOrigin(0.5);

      this.overlayContainer.add([heading, icon, nameTxt, factTxt, btnG, playLbl, nextLbl]);
      this.overlayHitRects.push({ rect: playRect, onClick: () => this.soundEngine.playTargetSample(lvl) });
      this.overlayHitRects.push({ rect: nextRect, onClick: () => this.advanceNextLevel() });
      return;
    }

    if (this.screen === 'library') {
      const cardW = Math.min(L.w - 32, L.compact ? 680 : 820);
      const cardH = Math.min(L.h - 24, L.compact ? 330 : 480);
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;

      const card = this.add.graphics();
      card.fillStyle(0x0f1524, 0.97);
      card.fillRoundedRect(cardX, cardY, cardW, cardH, 14);
      card.lineStyle(2, 0xffb84d, 0.85);
      card.strokeRoundedRect(cardX, cardY, cardW, cardH, 14);
      this.overlayContainer.add(card);

      const heading = this.add.text(cardX + 20, cardY + (L.compact ? 22 : 30), `SAMPLE LIBRARY (${this.saveData.unlockedSamples.length}/${LEVELS.length})`, {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 18 : 24}px`,
        fontStyle: 'bold',
        color: '#ffcb6b',
      }).setOrigin(0, 0.5);

      const closeRect: Rect = {
        x: cardX + cardW - (L.compact ? 94 : 112),
        y: cardY + (L.compact ? 8 : 12),
        w: L.compact ? 82 : 96,
        h: L.compact ? 30 : 36,
      };
      const closeG = this.add.graphics();
      closeG.fillStyle(0x28324a, 1);
      closeG.fillRoundedRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 6);
      closeG.lineStyle(1.5, 0x38e8ff, 0.8);
      closeG.strokeRoundedRect(closeRect.x, closeRect.y, closeRect.w, closeRect.h, 6);
      const closeLbl = this.add.text(closeRect.x + closeRect.w * 0.5, closeRect.y + closeRect.h * 0.5, 'CLOSE', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 13 : 15}px`,
        fontStyle: 'bold',
        color: '#ffffff',
      }).setOrigin(0.5);
      this.overlayContainer.add([heading, closeG, closeLbl]);
      this.overlayHitRects.push({ rect: closeRect, onClick: () => this.openLibrary(false) });

      // 4x2 grid of sample cards
      const gridTop = cardY + (L.compact ? 46 : 64);
      const gridPad = L.compact ? 10 : 16;
      const cellGap = L.compact ? 8 : 12;
      const cellW = (cardW - gridPad * 2 - cellGap * 3) / 4;
      const cellH = (cardH - (gridTop - cardY) - gridPad - cellGap) / 2;

      LEVELS.forEach((lvl, idx) => {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const rx = cardX + gridPad + col * (cellW + cellGap);
        const ry = gridTop + row * (cellH + cellGap);
        const unlocked = this.saveData.unlockedSamples.includes(lvl.sampleKey);

        const cg = this.add.graphics();
        cg.fillStyle(unlocked ? 0x172238 : 0x0c101b, 0.95);
        cg.fillRoundedRect(rx, ry, cellW, cellH, 10);
        cg.lineStyle(1.5, unlocked ? 0x38e8ff : 0x2c364d, unlocked ? 0.8 : 0.6);
        cg.strokeRoundedRect(rx, ry, cellW, cellH, 10);
        this.overlayContainer.add(cg);

        const iconSz = Math.min(cellW * 0.48, cellH * 0.52);
        const spr = this.add.sprite(rx + cellW * 0.5, ry + cellH * 0.36, 'sample_icons', lvl.iconFrame)
          .setScale(iconSz / 512)
          .setAlpha(unlocked ? 1 : 0.22);
        this.overlayContainer.add(spr);

        const title = this.add.text(rx + cellW * 0.5, ry + cellH * 0.72, unlocked ? lvl.name : 'LOCKED', {
          fontFamily: hudFont,
          fontSize: `${L.compact ? 12 : 15}px`,
          fontStyle: 'bold',
          color: unlocked ? '#ffffff' : '#647694',
        }).setOrigin(0.5);

        const sub = this.add.text(
          rx + cellW * 0.5,
          ry + cellH * 0.88,
          unlocked ? `${lvl.targetFreq} Hz · ${MEDIUMS[lvl.targetMedium].label}` : `Level ${lvl.id}`,
          {
            fontFamily: monoFont,
            fontSize: `${L.compact ? 9 : 11}px`,
            color: unlocked ? '#38e8ff' : '#4a5a75',
          },
        ).setOrigin(0.5);

        this.overlayContainer.add([title, sub]);

        if (unlocked) {
          this.overlayHitRects.push({
            rect: { x: rx, y: ry, w: cellW, h: cellH },
            onClick: () => this.soundEngine.playTargetSample(lvl),
          });
        }
      });
      return;
    }

    if (this.screen === 'gameover') {
      const cardW = Math.min(L.w - 36, L.compact ? 480 : 560);
      const cardH = Math.min(L.h - 24, L.compact ? 250 : 320);
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;

      const card = this.add.graphics();
      card.fillStyle(0x101828, 0.96);
      card.fillRoundedRect(cardX, cardY, cardW, cardH, 16);
      card.lineStyle(2.5, 0xffb84d, 0.95);
      card.strokeRoundedRect(cardX, cardY, cardW, cardH, 16);
      this.overlayContainer.add(card);

      const title = this.add.text(cx, cardY + (L.compact ? 42 : 58), 'STUDIO SESSION COMPLETE!', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 24 : 34}px`,
        fontStyle: 'bold',
        color: '#ffcb6b',
      }).setOrigin(0.5);

      const stat = this.add.text(
        cx,
        cardY + (L.compact ? 105 : 138),
        `FINAL SCORE: ${this.score}\nBEST SCORE: ${this.saveData.highScore}\nSAMPLES UNLOCKED: ${this.saveData.unlockedSamples.length}/${LEVELS.length}`,
        {
          fontFamily: monoFont,
          fontSize: `${L.compact ? 14 : 18}px`,
          fontStyle: 'bold',
          color: '#38e8ff',
          align: 'center',
          lineSpacing: 8,
        },
      ).setOrigin(0.5);

      const btnW = L.compact ? 190 : 230;
      const btnH = L.compact ? 46 : 52;
      const btnRect: Rect = { x: cx - btnW * 0.5, y: cardY + cardH - btnH - (L.compact ? 20 : 28), w: btnW, h: btnH };
      const btnG = this.add.graphics();
      btnG.fillStyle(0x38e8ff, 1);
      btnG.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 10);
      const btnLbl = this.add.text(cx, btnRect.y + btnRect.h * 0.5, 'PLAY AGAIN', {
        fontFamily: hudFont,
        fontSize: `${L.compact ? 17 : 20}px`,
        fontStyle: 'bold',
        color: '#07131e',
      }).setOrigin(0.5);

      this.overlayContainer.add([title, stat, btnG, btnLbl]);
      this.overlayHitRects.push({ rect: btnRect, onClick: () => this.startGame() });
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
    this.pollHardwareGamepad(dt);
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;
    const lvl = this.getCurrentLevel();

    // Update gentle rain streaks over studio window
    for (const drop of this.rainDrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.16 * dt;
      if (drop.y > 1.05 || drop.x < -0.05) {
        drop.y = -0.05;
        drop.x = Math.random() * 1.1;
      }
    }

    // Update wave phases (smoothly phase-lock when frequency settles near target!)
    const freqRatio = this.playerFreq / 220;
    this.wavePhase += dt * (4.5 + freqRatio * 3.5);
    this.targetWavePhase += dt * (4.5 + (lvl.targetFreq / 220) * 3.5);
    if (this.freqProximity > 0.82 && this.playerMedium !== 'vacuum') {
      const diff = Math.atan2(
        Math.sin(this.targetWavePhase - this.wavePhase),
        Math.cos(this.targetWavePhase - this.wavePhase),
      );
      this.wavePhase += diff * Math.min(1, dt * 6.5);
    }

    if (this.glitchTimer > 0) this.glitchTimer = Math.max(0, this.glitchTimer - dt);
    if (this.celebrateTimer > 0) this.celebrateTimer = Math.max(0, this.celebrateTimer - dt);
    if (this.targetSampleFlash > 0) this.targetSampleFlash = Math.max(0, this.targetSampleFlash - dt);

    const oddEchoActive = this.screen === 'playing' && lvl.hiddenMedium && this.playerMedium !== lvl.targetMedium;
    if (oddEchoActive) {
      this.rippleTimer += dt;
    }

    // Update Acoustic Medium Chamber pulses (normalized across tube width)
    const tubeSpan = Math.max(120, this.layout.tubeRect.w - 190);
    const targetSpeedNorm = MEDIUMS[lvl.targetMedium].visualSpeedPx / tubeSpan;
    for (const p of this.targetPulses) {
      p.t = (p.t + targetSpeedNorm * dt) % 1;
    }

    if (this.playerMedium === 'vacuum') {
      for (const p of this.playerPulses) {
        p.t = 0.08;
        p.blockedFlash = (this.simTime * 3.2) % 1;
      }
    } else {
      const playerSpeedNorm = MEDIUMS[this.playerMedium].visualSpeedPx / tubeSpan;
      for (const p of this.playerPulses) {
        p.t = (p.t + playerSpeedNorm * dt) % 1;
        p.blockedFlash = 0;
      }
    }

    // Update Equalizer bars & Analog VU needles
    const isSilent = this.playerMedium === 'vacuum' || (!this.monitorOn && this.screen === 'playing');
    const normAmp = isSilent ? 0.03 : this.playerAmp / 100;
    const normFreq = (this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ);

    for (let i = 0; i < this.eqLevels.length; i++) {
      const bandPos = i / (this.eqLevels.length - 1);
      const peak = Math.exp(-Math.pow((bandPos - normFreq) * 2.8, 2));
      const dance = 0.14 * Math.sin(this.simTime * (6 + i * 1.4) + i);
      const targetBar = isSilent
        ? 0.04
        : Phaser.Math.Clamp(normAmp * (0.3 + peak * 0.72) + dance * normAmp, 0.06, 0.98);
      this.eqLevels[i] = Phaser.Math.Linear(this.eqLevels[i], targetBar, Math.min(1, dt * 12));
    }

    const targetVuPitch = isSilent ? 0.05 : Phaser.Math.Clamp(0.15 + normFreq * 0.75 + Math.sin(this.simTime * 8) * 0.03, 0.05, 0.96);
    const targetVuAmp = isSilent ? 0.04 : Phaser.Math.Clamp(normAmp * 0.92 + Math.cos(this.simTime * 11) * 0.035, 0.04, 0.97);
    this.vuPitchNeedle = Phaser.Math.Linear(this.vuPitchNeedle, targetVuPitch, Math.min(1, dt * 10));
    this.vuAmpNeedle = Phaser.Math.Linear(this.vuAmpNeedle, targetVuAmp, Math.min(1, dt * 10));

    // Update Foley Artist expression frame & subtle head-bob
    let desiredFrame = 0;
    if (this.glitchTimer > 0) {
      desiredFrame = 3; // Startled wincing from static noise!
    } else if (this.celebrateTimer > 0 || this.screen === 'level_complete' || this.screen === 'gameover') {
      desiredFrame = 2; // Celebrating thumbs-up!
    } else if (this.matchPercent >= 78 && this.playerMedium !== 'vacuum') {
      desiredFrame = 1; // Happy nodding groove!
    }
    this.artistSprite.setFrame(desiredFrame);
    const bob = Math.sin(this.simTime * (desiredFrame === 1 ? 5.5 : 2.2)) * (desiredFrame === 1 ? 3.5 : 1.5);
    this.artistSprite.setY(this.layout.artistY + bob);

    // Render all dynamic layers
    this.renderRain();
    this.renderDynamicConsole(oddEchoActive);
    this.renderGlitchOverlay();
  }

  private renderRain(): void {
    const g = this.rainGfx;
    const wr = this.layout.windowRect;
    g.clear();
    for (const d of this.rainDrops) {
      const x1 = wr.x + d.x * wr.w;
      const y1 = wr.y + d.y * wr.h;
      const x2 = x1 - d.len * 0.22;
      const y2 = y1 + d.len;
      g.lineStyle(1.4, 0x9fd9ff, d.alpha);
      g.lineBetween(x1, y1, x2, y2);
    }
  }

  private renderDynamicConsole(oddEchoActive: boolean): void {
    const g = this.dynamicGfx;
    const L = this.layout;
    const lvl = this.getCurrentLevel();
    g.clear();

    // 1. Dancing Equalizer Bars
    const eq = L.eqRect;
    const barCount = this.eqLevels.length;
    const eqPad = 6;
    const eqTop = eq.y + (L.compact ? 18 : 22);
    const eqH = eq.h - (L.compact ? 24 : 30);
    const barGap = 3;
    const barW = Math.max(4, (eq.w - eqPad * 2 - barGap * (barCount - 1)) / barCount);

    for (let i = 0; i < barCount; i++) {
      const val = this.eqLevels[i];
      const bh = Math.max(4, eqH * val);
      const bx = eq.x + eqPad + i * (barW + barGap);
      const by = eqTop + eqH - bh;
      const color = val > 0.78 ? 0xff5e9c : val > 0.45 ? 0xffb84d : 0x38e8ff;
      g.fillStyle(color, 0.9);
      g.fillRoundedRect(bx, by, barW, bh, 2);
    }

    // 2. Dual-Trace Oscilloscope
    const sc = L.scopeRect;
    const waveTop = sc.y + (L.compact ? 36 : 46);
    const waveH = sc.h - (L.compact ? 42 : 54);
    const midY = waveTop + waveH * 0.5;
    const maxAmpPx = waveH * 0.44;

    // Subtle oscilloscope grid
    g.lineStyle(1, 0x16314a, 0.55);
    const gridCols = 8;
    for (let c = 1; c < gridCols; c++) {
      const gx = sc.x + (sc.w * c) / gridCols;
      g.lineBetween(gx, waveTop, gx, waveTop + waveH);
    }
    g.lineStyle(1, 0x224c6e, 0.7);
    g.lineBetween(sc.x + 8, midY, sc.x + sc.w - 8, midY);

    // Odd Echo rhythmic ripple distortion on oscilloscope
    if (oddEchoActive) {
      for (let r = 0; r < 3; r++) {
        const prog = (this.rippleTimer * 0.75 + r * 0.33) % 1;
        const rad = 18 + prog * (sc.w * 0.42);
        const alpha = (1 - prog) * 0.32;
        g.lineStyle(2, 0xff5ec4, alpha);
        g.strokeCircle(sc.x + sc.w * 0.5, midY, rad);
      }
    }

    const steps = 96;
    const waveLeft = sc.x + 10;
    const waveWidth = sc.w - 20;

    // Target Waveform (warm amber/gold glowing reference)
    const targetCycles = 1.4 + ((lvl.targetFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 6.5;
    const targetAmpPx = (lvl.targetAmp / 100) * maxAmpPx;
    const targetAlpha = this.targetSampleFlash > 0 ? 0.95 : 0.65;

    g.lineStyle(this.targetSampleFlash > 0 ? 4.5 : 3.0, 0xffb84d, targetAlpha * 0.32);
    this.traceWave(g, waveLeft, waveWidth, midY, targetCycles, targetAmpPx, lvl.harmonic2, lvl.harmonic3, this.targetWavePhase, steps, 0);
    g.lineStyle(2.2, 0xffcb6b, targetAlpha);
    this.traceWave(g, waveLeft, waveWidth, midY, targetCycles, targetAmpPx, lvl.harmonic2, lvl.harmonic3, this.targetWavePhase, steps, 0);

    // Player Waveform (neon cyan, or red flatline in Vacuum!)
    if (this.playerMedium === 'vacuum') {
      g.lineStyle(2.5, 0xff4d6d, 0.9);
      g.lineBetween(waveLeft, midY, waveLeft + waveWidth, midY);
    } else {
      const playerCycles = 1.4 + ((this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ)) * 6.5;
      const playerAmpPx = (this.playerAmp / 100) * maxAmpPx;
      const wobble = oddEchoActive ? Math.sin(this.simTime * 11) * 5.5 : 0;
      const waveColor = this.matchPercent >= 88 ? 0x52ffb8 : MEDIUMS[this.playerMedium].colorHex;

      g.lineStyle(5.5, waveColor, 0.24);
      this.traceWave(g, waveLeft, waveWidth, midY, playerCycles, playerAmpPx, lvl.harmonic2, lvl.harmonic3, this.wavePhase, steps, wobble);
      g.lineStyle(2.6, waveColor, 0.98);
      this.traceWave(g, waveLeft, waveWidth, midY, playerCycles, playerAmpPx, lvl.harmonic2, lvl.harmonic3, this.wavePhase, steps, wobble);
    }

    // 3. Dual Analog VU Meters
    this.drawVuMeter(g, L.vuRect.x + 6, L.vuRect.y + 6, L.vuRect.w - 12, L.vuRect.h * 0.44, this.vuPitchNeedle);
    this.drawVuMeter(g, L.vuRect.x + 6, L.vuRect.y + L.vuRect.h * 0.51, L.vuRect.w - 12, L.vuRect.h * 0.43, this.vuAmpNeedle);

    // 4. Acoustic Medium Chamber Tube Pulses
    const tb = L.tubeRect;
    const laneStartX = tb.x + (L.compact ? 190 : 272);
    const laneEndX = tb.x + tb.w - 14;
    const laneW = Math.max(80, laneEndX - laneStartX);
    const topLaneY = tb.y + tb.h * 0.27;
    const botLaneY = tb.y + tb.h * 0.74;

    // Chamber conduit glass tracks
    g.fillStyle(0x0f1c30, 0.9);
    g.fillRoundedRect(laneStartX, topLaneY - 7, laneW, 14, 7);
    g.fillStyle(this.playerMedium === 'vacuum' ? 0x260c14 : 0x0f1c30, 0.9);
    g.fillRoundedRect(laneStartX, botLaneY - 7, laneW, 14, 7);

    // Target pulses
    for (const p of this.targetPulses) {
      const px = laneStartX + p.t * laneW;
      g.fillStyle(0xffb84d, 0.28);
      g.fillCircle(px, topLaneY, 10);
      g.fillStyle(0xffe299, 0.98);
      g.fillCircle(px, topLaneY, 5);
    }

    // Player pulses
    if (this.playerMedium === 'vacuum') {
      // Red vacuum barrier wall blocking wave propagation
      const wallX = laneStartX + 26;
      g.lineStyle(3, 0xff4d6d, 0.95);
      g.lineBetween(wallX, botLaneY - 9, wallX, botLaneY + 9);
      const pulseAlpha = 0.4 + 0.5 * Math.sin(this.simTime * 10);
      g.fillStyle(0xff4d6d, pulseAlpha);
      g.fillCircle(laneStartX + 12, botLaneY, 4.5);
    } else {
      const medColor = MEDIUMS[this.playerMedium].colorHex;
      for (const p of this.playerPulses) {
        const px = laneStartX + p.t * laneW;
        // Speed trail (longest for Steel!)
        const trailLen = this.playerMedium === 'steel' ? 32 : this.playerMedium === 'water' ? 16 : 8;
        g.lineStyle(4, medColor, 0.45);
        g.lineBetween(Math.max(laneStartX, px - trailLen), botLaneY, px, botLaneY);
        g.fillStyle(medColor, 0.3);
        g.fillCircle(px, botLaneY, 10);
        g.fillStyle(0xffffff, 0.95);
        g.fillCircle(px, botLaneY, 4.5);
      }
    }

    // 5. Frequency & Amplitude Sliders
    this.drawSlider(
      g,
      L.freqSliderRect,
      (this.playerFreq - MIN_FREQ) / (MAX_FREQ - MIN_FREQ),
      0x38e8ff,
      this.activeDrag === 'freq',
    );
    this.drawSlider(
      g,
      L.ampSliderRect,
      (this.playerAmp - MIN_AMP) / (MAX_AMP - MIN_AMP),
      0xffb84d,
      this.activeDrag === 'amp',
    );

    // 6. Medium Selector Pads
    for (const id of MEDIUM_ORDER) {
      const r = L.mediumRects[id];
      const cfg = MEDIUMS[id];
      const selected = this.playerMedium === id;
      g.fillStyle(selected ? cfg.colorHex : 0x161f33, selected ? 0.24 : 0.95);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 8);
      g.lineStyle(selected ? 2.5 : 1.5, cfg.colorHex, selected ? 1 : 0.4);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 8);
    }

    // 7. Action Buttons
    // Hear Target
    g.fillStyle(this.targetSampleFlash > 0 ? 0xffb84d : 0x261f18, this.targetSampleFlash > 0 ? 0.38 : 0.95);
    g.fillRoundedRect(L.hearBtnRect.x, L.hearBtnRect.y, L.hearBtnRect.w, L.hearBtnRect.h, 8);
    g.lineStyle(2, 0xffb84d, 0.9);
    g.strokeRoundedRect(L.hearBtnRect.x, L.hearBtnRect.y, L.hearBtnRect.w, L.hearBtnRect.h, 8);

    // Monitor On/Off
    g.fillStyle(this.monitorOn ? 0x102836 : 0x181d29, 0.95);
    g.fillRoundedRect(L.monBtnRect.x, L.monBtnRect.y, L.monBtnRect.w, L.monBtnRect.h, 8);
    g.lineStyle(1.8, this.monitorOn ? 0x38e8ff : 0x5c6f8c, 0.85);
    g.strokeRoundedRect(L.monBtnRect.x, L.monBtnRect.y, L.monBtnRect.w, L.monBtnRect.h, 8);

    // Lock In primary CTA
    const readyGlow = this.matchPercent >= 88 && this.playerMedium !== 'vacuum';
    g.fillStyle(readyGlow ? 0x52ffb8 : 0x38e8ff, 1);
    g.fillRoundedRect(L.lockBtnRect.x, L.lockBtnRect.y, L.lockBtnRect.w, L.lockBtnRect.h, 8);
    g.lineStyle(2, 0xffffff, readyGlow ? 0.9 : 0.45);
    g.strokeRoundedRect(L.lockBtnRect.x, L.lockBtnRect.y, L.lockBtnRect.w, L.lockBtnRect.h, 8);
  }

  private traceWave(
    g: Phaser.GameObjects.Graphics,
    left: number,
    width: number,
    midY: number,
    cycles: number,
    ampPx: number,
    h2: number,
    h3: number,
    phase: number,
    steps: number,
    wobblePx: number,
  ): void {
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = left + t * width;
      const ang = t * Math.PI * 2 * cycles - phase;
      const raw = Math.sin(ang) + h2 * Math.sin(ang * 2) + h3 * Math.sin(ang * 3);
      const norm = raw / (1 + h2 + h3);
      const dist = wobblePx !== 0 ? Math.sin(t * 22 + this.simTime * 18) * wobblePx : 0;
      const y = midY - norm * ampPx + dist;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.strokePath();
  }

  private drawVuMeter(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    level: number,
  ): void {
    // Warm amber backlit analog face
    g.fillStyle(0x2b1d10, 0.95);
    g.fillRoundedRect(x, y, w, h, 6);
    g.lineStyle(1, 0xffb84d, 0.55);
    g.strokeRoundedRect(x, y, w, h, 6);

    const cx = x + w * 0.5;
    const cy = y + h * 0.88;
    const rad = Math.min(w * 0.42, h * 0.72);

    // Scale arc
    g.lineStyle(2, 0xffd27d, 0.65);
    g.beginPath();
    g.arc(cx, cy, rad, Math.PI * 1.15, Math.PI * 1.85, false);
    g.strokePath();

    // Red peak zone
    g.lineStyle(2.5, 0xff4d6d, 0.9);
    g.beginPath();
    g.arc(cx, cy, rad, Math.PI * 1.65, Math.PI * 1.85, false);
    g.strokePath();

    // Swinging needle
    const angle = Math.PI * (1.15 + Phaser.Math.Clamp(level, 0, 1) * 0.7);
    const nx = cx + Math.cos(angle) * (rad * 0.92);
    const ny = cy + Math.sin(angle) * (rad * 0.92);
    g.lineStyle(2, 0xff5a5a, 1);
    g.lineBetween(cx, cy, nx, ny);
    g.fillStyle(0xffcb6b, 1);
    g.fillCircle(cx, cy, 3.5);
  }

  private drawSlider(
    g: Phaser.GameObjects.Graphics,
    r: Rect,
    norm: number,
    colorHex: number,
    dragging: boolean,
  ): void {
    const trackL = r.x + 16;
    const trackR = r.x + r.w - 16;
    const trackY = r.y + r.h * 0.68;
    const thumbX = trackL + Phaser.Math.Clamp(norm, 0, 1) * (trackR - trackL);

    // Track groove
    g.fillStyle(0x090e1a, 1);
    g.fillRoundedRect(trackL, trackY - 5, trackR - trackL, 10, 5);

    // Active filled portion
    g.fillStyle(colorHex, 0.85);
    g.fillRoundedRect(trackL, trackY - 5, Math.max(8, thumbX - trackL), 10, 5);

    // Studio fader thumb
    const thumbW = this.layout.compact ? 22 : 26;
    const thumbH = this.layout.compact ? 26 : 32;
    g.fillStyle(dragging ? 0xffffff : 0xdceeff, 1);
    g.fillRoundedRect(thumbX - thumbW * 0.5, trackY - thumbH * 0.5, thumbW, thumbH, 6);
    g.lineStyle(2, colorHex, 1);
    g.strokeRoundedRect(thumbX - thumbW * 0.5, trackY - thumbH * 0.5, thumbW, thumbH, 6);
    g.lineStyle(2, 0x101828, 0.9);
    g.lineBetween(thumbX, trackY - thumbH * 0.28, thumbX, trackY + thumbH * 0.28);
  }

  private renderGlitchOverlay(): void {
    const g = this.glitchGfx;
    g.clear();
    if (this.glitchTimer <= 0) return;

    const L = this.layout;
    const intensity = this.glitchTimer / 0.48;
    g.fillStyle(0xffffff, 0.14 * intensity);
    g.fillRect(0, 0, L.w, L.h);

    // Horizontal white-noise static scanlines
    const bars = 18;
    for (let i = 0; i < bars; i++) {
      const y = Math.random() * L.h;
      const h = 3 + Math.random() * 14;
      const col = i % 3 === 0 ? 0xff4d6d : i % 3 === 1 ? 0x38e8ff : 0xffffff;
      g.fillStyle(col, (0.18 + Math.random() * 0.35) * intensity);
      g.fillRect(0, y, L.w, h);
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screen !== 'playing') return;
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const ax0 = pad.axes[0] ?? 0;
    const ax1 = pad.axes[1] ?? 0;
    if (Math.abs(ax0) > 0.25) {
      this.setFrequency(this.playerFreq + ax0 * 220 * dt);
    }
    if (Math.abs(ax1) > 0.25) {
      this.setAmplitude(this.playerAmp - ax1 * 45 * dt);
    }
    if (this.gamepadCooldown <= 0) {
      if (pad.buttons[0]?.pressed) {
        this.submitMatch();
        this.gamepadCooldown = 0.35;
      } else if (pad.buttons[2]?.pressed) {
        this.soundEngine.playTargetSample(this.getCurrentLevel());
        this.targetSampleFlash = 1.25;
        this.gamepadCooldown = 0.45;
      } else if (pad.buttons[4]?.pressed || pad.buttons[5]?.pressed) {
        const idx = MEDIUM_ORDER.indexOf(this.playerMedium);
        const dir = pad.buttons[5]?.pressed ? 1 : -1;
        this.selectMedium(MEDIUM_ORDER[(idx + dir + MEDIUM_ORDER.length) % MEDIUM_ORDER.length]);
        this.gamepadCooldown = 0.28;
      }
    }
  }

  private getStateSnapshot(): GameStateSnapshot {
    const lvl = this.getCurrentLevel();
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      level: lvl.id,
      totalLevels: LEVELS.length,
      unlockedCount: this.saveData.unlockedSamples.length,
      player: {
        frequency: this.playerFreq,
        amplitude: this.playerAmp,
        medium: this.playerMedium,
        monitorOn: this.monitorOn,
        matchPercent: this.matchPercent,
        wrongAttempts: this.wrongAttempts,
      },
      target: {
        name: lvl.name,
        frequency: lvl.targetFreq,
        amplitude: lvl.targetAmp,
        medium: lvl.targetMedium,
        hiddenMedium: lvl.hiddenMedium,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause(): void {
        self.paused = true;
        self.soundEngine.setActivePlaying(false);
      },
      resume(): void {
        self.paused = false;
        if (self.screen === 'playing') {
          self.soundEngine.setActivePlaying(true);
        }
      },
      startGame(): void {
        self.startGame();
      },
      setControls(freq?: number, amp?: number, medium?: MediumId): void {
        if (typeof freq === 'number') self.setFrequency(freq);
        if (typeof amp === 'number') self.setAmplitude(amp);
        if (medium) self.selectMedium(medium);
      },
      submitMatch(): void {
        self.submitMatch();
      },
      openLibrary(open: boolean): void {
        self.openLibrary(open);
      },
      nextLevel(): void {
        self.advanceNextLevel();
      },
    };
  }
}
