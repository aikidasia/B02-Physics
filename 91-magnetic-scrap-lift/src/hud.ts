import Phaser from 'phaser';
import { CoreMaterial, GameScreen, GameStateSnapshot, MagnetState } from './types';
import { isTouchDevice } from './platform';

export interface HudCallbacks {
  onAdjustTurns: (delta: number) => void;
  onAdjustCurrent: (delta: number) => void;
  onToggleCore: () => void;
  onTogglePower: () => void;
  onToggleMute: () => void;
  onStartGame: () => void;
  onRestartGame: () => void;
}

interface TactileButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sublabel?: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  w: number;
  h: number;
  fillColor: number;
  borderColor: number;
  pressed: boolean;
}

export class ScrapyardHud {
  private scene: Phaser.Scene;
  private cb: HudCallbacks;

  public topBarHeight = 56;
  public bottomDeckHeight = 102;

  private root: Phaser.GameObjects.Container;
  private topBg: Phaser.GameObjects.Graphics;
  private deckBg: Phaser.GameObjects.Graphics;

  // Top bar readouts
  private shiftText: Phaser.GameObjects.Text;
  private quotaText: Phaser.GameObjects.Text;
  private scoreText: Phaser.GameObjects.Text;
  private timeText: Phaser.GameObjects.Text;
  private forceText: Phaser.GameObjects.Text;
  private integrityGfx: Phaser.GameObjects.Graphics;
  private muteBtn: TactileButton;

  // Bottom console controls
  private turnsTitle: Phaser.GameObjects.Text;
  private turnsVal: Phaser.GameObjects.Text;
  private turnsMinusBtn: TactileButton;
  private turnsPlusBtn: TactileButton;

  private currentTitle: Phaser.GameObjects.Text;
  private currentVal: Phaser.GameObjects.Text;
  private currentMinusBtn: TactileButton;
  private currentPlusBtn: TactileButton;

  private coreTitle: Phaser.GameObjects.Text;
  private coreBtn: TactileButton;

  private gaugeTitle: Phaser.GameObjects.Text;
  private gaugeGfx: Phaser.GameObjects.Graphics;
  private gaugeStatusText: Phaser.GameObjects.Text;

  private powerBtn: TactileButton;

  // Overlays
  private titleOverlay: Phaser.GameObjects.Container;
  private titleDim: Phaser.GameObjects.Rectangle;
  private titlePanel: Phaser.GameObjects.Graphics;
  private titleHeading: Phaser.GameObjects.Text;
  private titleSub: Phaser.GameObjects.Text;
  private titleTips: Phaser.GameObjects.Text;
  private titleHighScore: Phaser.GameObjects.Text;
  private startBtn: TactileButton;

  private gameOverOverlay: Phaser.GameObjects.Container;
  private overDim: Phaser.GameObjects.Rectangle;
  private overPanel: Phaser.GameObjects.Graphics;
  private overHeading: Phaser.GameObjects.Text;
  private overReason: Phaser.GameObjects.Text;
  private overStats: Phaser.GameObjects.Text;
  private restartBtn: TactileButton;

  // Banner toast
  private bannerBg: Phaser.GameObjects.Graphics;
  private bannerText: Phaser.GameObjects.Text;
  private bannerTimer = 0;

  private viewW = 1280;
  private viewH = 720;
  private integrityOrigin = { x: 0, y: 0 };
  private gaugeRect = { x: 0, y: 0, w: 160, h: 48 };
  private lastScreen: GameScreen = 'title';

  constructor(scene: Phaser.Scene, callbacks: HudCallbacks) {
    this.scene = scene;
    this.cb = callbacks;

    this.root = scene.add.container(0, 0).setDepth(200);
    this.topBg = scene.add.graphics();
    this.deckBg = scene.add.graphics();
    this.integrityGfx = scene.add.graphics();
    this.gaugeGfx = scene.add.graphics();
    this.bannerBg = scene.add.graphics();

    this.root.add([this.topBg, this.deckBg, this.integrityGfx, this.gaugeGfx, this.bannerBg]);

    const fontBold = 'Chakra Petch, sans-serif';
    const fontMono = 'Space Mono, monospace';

    // Top bar labels
    this.shiftText = scene.add.text(0, 0, 'SHIFT 1', {
      fontFamily: fontBold,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffbe55',
    }).setOrigin(0, 0.5);

    this.quotaText = scene.add.text(0, 0, 'STEEL 0/4', {
      fontFamily: fontMono,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#e8f1f8',
    }).setOrigin(0, 0.5);

    this.scoreText = scene.add.text(0, 0, 'SCORE 0', {
      fontFamily: fontMono,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0.5);

    this.timeText = scene.add.text(0, 0, '90s', {
      fontFamily: fontMono,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#7ee787',
    }).setOrigin(0.5, 0.5);

    this.forceText = scene.add.text(0, 0, 'FORCE 720 N', {
      fontFamily: fontMono,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ff9b42',
    }).setOrigin(1, 0.5);

    this.muteBtn = this.createButton(48, 36, 'SFX', '', 0x263242, 0x5c738f, () => {
      this.cb.onToggleMute();
    });

    this.root.add([
      this.shiftText,
      this.quotaText,
      this.scoreText,
      this.timeText,
      this.forceText,
      this.muteBtn.container,
    ]);

    // Bottom console controls
    this.turnsTitle = scene.add.text(0, 0, 'COIL TURNS (N)', {
      fontFamily: fontBold,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f2b880',
    }).setOrigin(0.5, 0);

    this.turnsVal = scene.add.text(0, 0, '40 T', {
      fontFamily: fontMono,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0.5);

    this.turnsMinusBtn = this.createButton(44, 44, '−', '', 0x2a3442, 0xc77b43, () => this.cb.onAdjustTurns(-10));
    this.turnsPlusBtn = this.createButton(44, 44, '+', '', 0x2a3442, 0xc77b43, () => this.cb.onAdjustTurns(10));

    this.currentTitle = scene.add.text(0, 0, 'CURRENT (I)', {
      fontFamily: fontBold,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#8fd3ff',
    }).setOrigin(0.5, 0);

    this.currentVal = scene.add.text(0, 0, '4 A', {
      fontFamily: fontMono,
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0.5);

    this.currentMinusBtn = this.createButton(44, 44, '−', '', 0x2a3442, 0x4ea3d9, () => this.cb.onAdjustCurrent(-1));
    this.currentPlusBtn = this.createButton(44, 44, '+', '', 0x2a3442, 0x4ea3d9, () => this.cb.onAdjustCurrent(1));

    this.coreTitle = scene.add.text(0, 0, 'CORE MATERIAL', {
      fontFamily: fontBold,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#ffd089',
    }).setOrigin(0.5, 0);

    this.coreBtn = this.createButton(134, 48, 'SOFT IRON', '4.5x BOOST', 0x5c341d, 0xff9b42, () => this.cb.onToggleCore());

    this.gaugeTitle = scene.add.text(0, 0, 'BATTERY / HEAT', {
      fontFamily: fontBold,
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#c8d6e5',
    }).setOrigin(0.5, 0);

    this.gaugeStatusText = scene.add.text(0, 0, 'READY', {
      fontFamily: fontMono,
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#7ee787',
    }).setOrigin(0.5, 0.5);

    this.powerBtn = this.createButton(164, 62, 'MAGNET OFF', 'SPACE / TAP', 0x2a3442, 0x7d92ab, () => this.cb.onTogglePower());

    this.root.add([
      this.turnsTitle,
      this.turnsVal,
      this.turnsMinusBtn.container,
      this.turnsPlusBtn.container,
      this.currentTitle,
      this.currentVal,
      this.currentMinusBtn.container,
      this.currentPlusBtn.container,
      this.coreTitle,
      this.coreBtn.container,
      this.gaugeTitle,
      this.gaugeStatusText,
      this.powerBtn.container,
    ]);

    // Banner toast
    this.bannerText = scene.add.text(0, 0, '', {
      fontFamily: fontBold,
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#fff4d6',
    }).setOrigin(0.5, 0.5);
    this.root.add(this.bannerText);
    this.bannerBg.setVisible(false);
    this.bannerText.setVisible(false);

    // Title Overlay
    this.titleOverlay = scene.add.container(0, 0).setDepth(300);
    this.titleDim = scene.add.rectangle(0, 0, 1280, 720, 0x0b1017, 0.58).setOrigin(0, 0);
    this.titlePanel = scene.add.graphics();
    this.titleHeading = scene.add.text(0, 0, 'MAGNETIC SCRAP LIFT', {
      fontFamily: fontBold,
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffbe55',
      stroke: '#12171f',
      strokeThickness: 6,
    }).setOrigin(0.5, 0.5);

    this.titleSub = scene.add.text(0, 0, 'SORT HEAVY STEEL  •  REJECT ALUMINUM  •  SWAT RUST-BOTS', {
      fontFamily: fontBold,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#d6e4f0',
    }).setOrigin(0.5, 0.5);

    const controlHint = isTouchDevice()
      ? 'Drag yard to aim crane  •  Tap MAGNET to lift/drop  •  Tap Rust-Bots to zap!'
      : 'Click/Drag or WASD to move crane  •  SPACE to toggle magnet  •  Click Rust-Bots to zap!';

    this.titleTips = scene.add.text(
      0,
      0,
      `${controlHint}\nLift Force = Coil Turns (N) × Current (I) × Core Permeability (Iron = 4.5×)`,
      {
        fontFamily: fontBold,
        fontSize: '14px',
        color: '#a8bfd4',
        align: 'center',
        lineSpacing: 6,
      }
    ).setOrigin(0.5, 0.5);

    this.titleHighScore = scene.add.text(0, 0, 'BEST SCORE: 0', {
      fontFamily: fontMono,
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#7ee787',
    }).setOrigin(0.5, 0.5);

    this.startBtn = this.createButton(230, 56, 'START SHIFT', '', 0xd96b1f, 0xffd089, () => {
      this.cb.onStartGame();
    });

    this.titleOverlay.add([
      this.titleDim,
      this.titlePanel,
      this.titleHeading,
      this.titleSub,
      this.titleTips,
      this.titleHighScore,
      this.startBtn.container,
    ]);

    // Game Over Overlay
    this.gameOverOverlay = scene.add.container(0, 0).setDepth(310).setVisible(false);
    this.overDim = scene.add.rectangle(0, 0, 1280, 720, 0x090d14, 0.72).setOrigin(0, 0);
    this.overPanel = scene.add.graphics();
    this.overHeading = scene.add.text(0, 0, 'SHIFT COMPLETE', {
      fontFamily: fontBold,
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ff7b54',
      stroke: '#12171f',
      strokeThickness: 6,
    }).setOrigin(0.5, 0.5);

    this.overReason = scene.add.text(0, 0, 'TIME EXPIRED', {
      fontFamily: fontBold,
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#ffd089',
    }).setOrigin(0.5, 0.5);

    this.overStats = scene.add.text(0, 0, '', {
      fontFamily: fontMono,
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#e8f1f8',
      align: 'center',
      lineSpacing: 8,
    }).setOrigin(0.5, 0.5);

    this.restartBtn = this.createButton(230, 56, 'PLAY AGAIN', '', 0xd96b1f, 0xffd089, () => {
      this.cb.onRestartGame();
    });

    this.gameOverOverlay.add([
      this.overDim,
      this.overPanel,
      this.overHeading,
      this.overReason,
      this.overStats,
      this.restartBtn.container,
    ]);
  }

  private createButton(
    w: number,
    h: number,
    text: string,
    subtext: string,
    fillColor: number,
    borderColor: number,
    onClick: () => void
  ): TactileButton {
    const container = this.scene.add.container(0, 0);
    const bg = this.scene.add.graphics();
    const label = this.scene.add.text(0, subtext ? -7 : 0, text, {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: w >= 150 ? '18px' : '16px',
      fontStyle: 'bold',
      color: '#ffffff',
    }).setOrigin(0.5, 0.5);

    let sublabel: Phaser.GameObjects.Text | undefined;
    if (subtext) {
      sublabel = this.scene.add.text(0, 12, subtext, {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#ffe0b5',
      }).setOrigin(0.5, 0.5);
    }

    const hitZone = this.scene.add.zone(0, 0, Math.max(44, w), Math.max(44, h))
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });

    container.add(sublabel ? [bg, label, sublabel, hitZone] : [bg, label, hitZone]);

    const btn: TactileButton = {
      container,
      bg,
      label,
      sublabel,
      hitZone,
      w,
      h,
      fillColor,
      borderColor,
      pressed: false,
    };

    const draw = () => this.redrawButton(btn);
    draw();

    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      btn.pressed = true;
      draw();
      onClick();
    });
    hitZone.on('pointerup', () => {
      btn.pressed = false;
      draw();
    });
    hitZone.on('pointerout', () => {
      if (btn.pressed) {
        btn.pressed = false;
        draw();
      }
    });

    return btn;
  }

  private redrawButton(btn: TactileButton): void {
    const { bg, w, h, fillColor, borderColor, pressed } = btn;
    bg.clear();
    const yOff = pressed ? 2 : 0;
    // Drop bevel
    bg.fillStyle(0x0c1017, 0.85);
    bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 8);
    // Main plate
    bg.fillStyle(fillColor, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 8);
    // Top highlight
    bg.fillStyle(0xffffff, pressed ? 0.04 : 0.14);
    bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 2 + yOff, w - 6, h * 0.36, 5);
    // Border
    bg.lineStyle(2, borderColor, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 8);

    btn.label.y = (btn.sublabel ? -8 : 0) + yOff;
    if (btn.sublabel) {
      btn.sublabel.y = 12 + yOff;
    }
  }

  private resizeButton(btn: TactileButton, w: number, h: number): void {
    btn.w = w;
    btn.h = h;
    btn.hitZone.setSize(Math.max(44, w), Math.max(44, h));
    this.redrawButton(btn);
  }

  public layout(width: number, height: number): void {
    this.viewW = width;
    this.viewH = height;

    const compact = width < 900 || height < 460;
    this.topBarHeight = compact ? 46 : 56;
    this.bottomDeckHeight = compact ? 86 : 102;

    // Top bar plate
    this.topBg.clear();
    this.topBg.fillStyle(0x131922, 0.92);
    this.topBg.fillRect(0, 0, width, this.topBarHeight);
    this.topBg.lineStyle(2, 0x3b4c63, 1);
    this.topBg.lineBetween(0, this.topBarHeight, width, this.topBarHeight);
    // Subtle copper accent line
    this.topBg.lineStyle(1, 0xd97d3a, 0.6);
    this.topBg.lineBetween(0, this.topBarHeight - 2, width, this.topBarHeight - 2);

    const topY = this.topBarHeight * 0.5;
    const leftSafe = compact ? 54 : 18;
    const fontScale = compact ? 0.86 : 1.0;

    this.shiftText.setFontSize(Math.round(18 * fontScale)).setPosition(leftSafe, topY);
    this.quotaText.setFontSize(Math.round(16 * fontScale)).setPosition(leftSafe + (compact ? 84 : 106), topY);
    this.integrityOrigin = { x: leftSafe + (compact ? 196 : 244), y: topY };

    this.scoreText.setFontSize(Math.round(18 * fontScale)).setPosition(width * 0.52, topY);
    this.timeText.setFontSize(Math.round(18 * fontScale)).setPosition(width * 0.67, topY);

    const muteW = compact ? 46 : 54;
    const muteH = compact ? 34 : 38;
    this.resizeButton(this.muteBtn, muteW, muteH);
    this.muteBtn.container.setPosition(width - 14 - muteW / 2, topY);

    this.forceText
      .setFontSize(Math.round(16 * fontScale))
      .setPosition(width - 26 - muteW, topY);

    // Bottom console deck
    const deckY = height - this.bottomDeckHeight;
    this.deckBg.clear();
    this.deckBg.fillStyle(0x141b24, 0.96);
    this.deckBg.fillRect(0, deckY, width, this.bottomDeckHeight);
    this.deckBg.lineStyle(3, 0x4b5d75, 1);
    this.deckBg.lineBetween(0, deckY, width, deckY);
    this.deckBg.lineStyle(1, 0xe0863b, 0.75);
    this.deckBg.lineBetween(0, deckY + 3, width, deckY + 3);

    // 5 proportional columns across the console deck
    const padX = Math.max(12, Math.round(width * 0.018));
    const usableW = width - padX * 2;
    const col1X = padX + usableW * 0.11;
    const col2X = padX + usableW * 0.31;
    const col3X = padX + usableW * 0.50;
    const col4X = padX + usableW * 0.70;
    const col5X = padX + usableW * 0.895;

    // Subtle column dividers
    this.deckBg.lineStyle(1, 0x2c3849, 0.9);
    for (const frac of [0.21, 0.405, 0.595, 0.795]) {
      const dx = padX + usableW * frac;
      this.deckBg.lineBetween(dx, deckY + 10, dx, height - 10);
    }

    const titleY = deckY + (compact ? 7 : 10);
    const ctrlY = deckY + (compact ? 50 : 58);
    const stepSize = compact ? 40 : 44;
    const stepOffset = compact ? Math.min(54, usableW * 0.068) : Math.min(64, usableW * 0.064);

    const titleFontPx = compact ? 11 : 13;
    const valFontPx = compact ? 15 : 18;

    // Col 1: Turns (N)
    this.turnsTitle.setFontSize(titleFontPx).setPosition(col1X, titleY);
    this.turnsVal.setFontSize(valFontPx).setPosition(col1X, ctrlY);
    this.resizeButton(this.turnsMinusBtn, stepSize, stepSize);
    this.resizeButton(this.turnsPlusBtn, stepSize, stepSize);
    this.turnsMinusBtn.container.setPosition(col1X - stepOffset, ctrlY);
    this.turnsPlusBtn.container.setPosition(col1X + stepOffset, ctrlY);

    // Col 2: Current (I)
    this.currentTitle.setFontSize(titleFontPx).setPosition(col2X, titleY);
    this.currentVal.setFontSize(valFontPx).setPosition(col2X, ctrlY);
    this.resizeButton(this.currentMinusBtn, stepSize, stepSize);
    this.resizeButton(this.currentPlusBtn, stepSize, stepSize);
    this.currentMinusBtn.container.setPosition(col2X - stepOffset, ctrlY);
    this.currentPlusBtn.container.setPosition(col2X + stepOffset, ctrlY);

    // Col 3: Core material
    this.coreTitle.setFontSize(titleFontPx).setPosition(col3X, titleY);
    const coreW = Math.min(156, Math.max(108, usableW * 0.165));
    const coreH = compact ? 44 : 50;
    this.resizeButton(this.coreBtn, coreW, coreH);
    this.coreBtn.label.setFontSize(compact ? 14 : 16);
    this.coreBtn.container.setPosition(col3X, ctrlY);

    // Col 4: Battery & Heat gauges
    this.gaugeTitle.setFontSize(titleFontPx).setPosition(col4X, titleY);
    const gW = Math.min(180, Math.max(110, usableW * 0.17));
    this.gaugeRect = {
      x: col4X - gW / 2,
      y: deckY + (compact ? 25 : 31),
      w: gW,
      h: compact ? 38 : 44,
    };
    this.gaugeStatusText.setFontSize(compact ? 11 : 12).setPosition(col4X, deckY + this.bottomDeckHeight - (compact ? 11 : 14));

    // Col 5: Power Contactor
    const pwrW = Math.min(176, Math.max(118, usableW * 0.18));
    const pwrH = compact ? 58 : 68;
    this.resizeButton(this.powerBtn, pwrW, pwrH);
    this.powerBtn.label.setFontSize(compact ? 15 : 18);
    this.powerBtn.container.setPosition(col5X, deckY + this.bottomDeckHeight * 0.52);

    // Banner toast (positioned clear of the overhead gantry rail)
    this.bannerText.setPosition(width * 0.5, this.topBarHeight + 66);

    // Title Overlay layout
    this.titleDim.setSize(width, height);
    const panelW = Math.min(640, width - 32);
    const panelH = Math.min(340, height - 36);
    const cx = width * 0.5;
    const cy = height * 0.5;

    this.titlePanel.clear();
    this.titlePanel.fillStyle(0x131a24, 0.94);
    this.titlePanel.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);
    this.titlePanel.lineStyle(3, 0xe0863b, 1);
    this.titlePanel.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 14);

    this.titleHeading.setFontSize(compact ? 28 : 42).setPosition(cx, cy - panelH * 0.30);
    this.titleSub.setFontSize(compact ? 12 : 16).setPosition(cx, cy - panelH * 0.12);
    this.titleTips
      .setFontSize(compact ? 12 : 14)
      .setWordWrapWidth(panelW - 40)
      .setPosition(cx, cy + panelH * 0.06);
    this.titleHighScore.setFontSize(compact ? 13 : 15).setPosition(cx, cy + panelH * 0.22);
    this.resizeButton(this.startBtn, compact ? 196 : 230, compact ? 48 : 54);
    this.startBtn.container.setPosition(cx, cy + panelH * 0.36);

    // Game Over Overlay layout
    this.overDim.setSize(width, height);
    const overW = Math.min(520, width - 32);
    const overH = Math.min(320, height - 36);
    this.overPanel.clear();
    this.overPanel.fillStyle(0x131a24, 0.95);
    this.overPanel.fillRoundedRect(cx - overW / 2, cy - overH / 2, overW, overH, 14);
    this.overPanel.lineStyle(3, 0xff7b54, 1);
    this.overPanel.strokeRoundedRect(cx - overW / 2, cy - overH / 2, overW, overH, 14);

    this.overHeading.setFontSize(compact ? 28 : 38).setPosition(cx, cy - overH * 0.31);
    this.overReason.setFontSize(compact ? 14 : 17).setPosition(cx, cy - overH * 0.14);
    this.overStats.setFontSize(compact ? 14 : 16).setPosition(cx, cy + overH * 0.08);
    this.resizeButton(this.restartBtn, compact ? 196 : 230, compact ? 48 : 54);
    this.restartBtn.container.setPosition(cx, cy + overH * 0.34);
  }

  public showBanner(message: string, color = '#fff4d6', duration = 2.0): void {
    this.bannerText.setText(message).setColor(color).setVisible(true);
    this.bannerTimer = duration;
    this.redrawBanner();
  }

  private redrawBanner(): void {
    const padX = 20;
    const padY = 8;
    const w = Math.max(180, this.bannerText.width + padX * 2);
    const h = this.bannerText.height + padY * 2;
    const x = this.viewW * 0.5 - w / 2;
    const y = this.topBarHeight + 66 - h / 2;

    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x121821, 0.92);
    this.bannerBg.fillRoundedRect(x, y, w, h, 8);
    this.bannerBg.lineStyle(2, 0xffa94d, 0.95);
    this.bannerBg.strokeRoundedRect(x, y, w, h, 8);
    this.bannerBg.setVisible(true);
  }

  public update(
    snapshot: GameStateSnapshot,
    magnet: MagnetState,
    muted: boolean,
    dt: number,
    gameOverReason = ''
  ): void {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer <= 0) {
        this.bannerBg.setVisible(false);
        this.bannerText.setVisible(false);
      }
    }

    // Screen visibility
    if (snapshot.screen !== this.lastScreen) {
      this.lastScreen = snapshot.screen;
      this.titleOverlay.setVisible(snapshot.screen === 'title');
      this.gameOverOverlay.setVisible(snapshot.screen === 'gameover');
      if (snapshot.screen === 'gameover') {
        this.overReason.setText(gameOverReason || 'SHIFT ENDED');
        this.overStats.setText(
          `FINAL SCORE: ${snapshot.score}\nBEST SCORE:  ${snapshot.highScore}\nSHIFT REACHED: ${snapshot.shift}   •   BOTS ZAPPED: ${snapshot.rustBotsSwatted}`
        );
      }
    }

    this.titleHighScore.setText(`BEST SCORE: ${snapshot.highScore}`);

    // Top bar stats
    this.shiftText.setText(`SHIFT ${snapshot.shift}`);
    this.quotaText.setText(`STEEL ${snapshot.sortedCount}/${snapshot.quota}`);
    this.scoreText.setText(`SCORE ${snapshot.score}`);
    const sec = Math.ceil(snapshot.timeRemaining);
    this.timeText.setText(`${sec}s`);
    this.timeText.setColor(sec <= 15 ? '#ff6b6b' : sec <= 30 ? '#ffbe55' : '#7ee787');
    this.forceText.setText(`FORCE ${magnet.forceNewtons} N`);

    // Mute button state
    this.muteBtn.label.setText(muted ? 'MUTE' : 'SFX');
    this.muteBtn.fillColor = muted ? 0x4a2429 : 0x263242;
    this.muteBtn.borderColor = muted ? 0xff6b6b : 0x5c738f;
    this.redrawButton(this.muteBtn);

    // Smelter integrity shields (3 pips)
    this.integrityGfx.clear();
    const { x: ix, y: iy } = this.integrityOrigin;
    for (let i = 0; i < 3; i++) {
      const alive = i < snapshot.lives;
      this.integrityGfx.fillStyle(alive ? 0xff9f43 : 0x2a3442, 1);
      this.integrityGfx.fillRoundedRect(ix + i * 20, iy - 8, 14, 16, 3);
      this.integrityGfx.lineStyle(1.5, alive ? 0xffe0a3 : 0x4b5d75, 1);
      this.integrityGfx.strokeRoundedRect(ix + i * 20, iy - 8, 14, 16, 3);
    }

    // Bottom console readouts
    this.turnsVal.setText(`${magnet.turns} T`);
    this.currentVal.setText(`${magnet.current} A`);

    // Core button
    const isIron: boolean = magnet.core === 'iron';
    this.coreBtn.label.setText(isIron ? 'SOFT IRON' : 'AIR CORE');
    this.coreBtn.sublabel?.setText(isIron ? '4.5x BOOST' : '1.0x BASE');
    this.coreBtn.fillColor = isIron ? 0x6b3818 : 0x24384d;
    this.coreBtn.borderColor = isIron ? 0xffa94d : 0x67b7e8;
    this.redrawButton(this.coreBtn);

    // Power contactor button
    if (magnet.overheated) {
      this.powerBtn.label.setText('OVERHEAT');
      this.powerBtn.sublabel?.setText(`COOL ${magnet.cooldownRemaining.toFixed(1)}s`);
      this.powerBtn.fillColor = 0x6e1f1f;
      this.powerBtn.borderColor = 0xff6b6b;
    } else if (magnet.powerOn) {
      this.powerBtn.label.setText('MAGNET ON');
      this.powerBtn.sublabel?.setText('CUT TO DROP');
      this.powerBtn.fillColor = 0xc95a14;
      this.powerBtn.borderColor = 0xffe082;
    } else {
      this.powerBtn.label.setText('MAGNET OFF');
      this.powerBtn.sublabel?.setText(isTouchDevice() ? 'TAP TO ENGAGE' : 'SPACE / CLICK');
      this.powerBtn.fillColor = 0x263242;
      this.powerBtn.borderColor = 0x6e85a1;
    }
    this.redrawButton(this.powerBtn);

    // Battery & Heat dual horizontal bars
    const { x: gx, y: gy, w: gw } = this.gaugeRect;
    const barH = 12;
    this.gaugeGfx.clear();

    // Battery bar (top)
    this.gaugeGfx.fillStyle(0x0d131a, 1);
    this.gaugeGfx.fillRoundedRect(gx, gy, gw, barH, 4);
    const battFrac = Phaser.Math.Clamp(magnet.battery / 100, 0, 1);
    const battCol = battFrac > 0.4 ? 0x4cd97b : battFrac > 0.2 ? 0xffbe55 : 0xff595e;
    if (battFrac > 0.01) {
      this.gaugeGfx.fillStyle(battCol, 1);
      this.gaugeGfx.fillRoundedRect(gx + 2, gy + 2, (gw - 4) * battFrac, barH - 4, 3);
    }
    this.gaugeGfx.lineStyle(1, 0x4b5d75, 1);
    this.gaugeGfx.strokeRoundedRect(gx, gy, gw, barH, 4);

    // Heat bar (bottom)
    const heatY = gy + barH + 6;
    this.gaugeGfx.fillStyle(0x0d131a, 1);
    this.gaugeGfx.fillRoundedRect(gx, heatY, gw, barH, 4);
    const heatFrac = Phaser.Math.Clamp(magnet.heat / 100, 0, 1);
    const heatCol = heatFrac < 0.55 ? 0x4ea3d9 : heatFrac < 0.8 ? 0xff9f43 : 0xff4d4f;
    if (heatFrac > 0.01) {
      this.gaugeGfx.fillStyle(heatCol, 1);
      this.gaugeGfx.fillRoundedRect(gx + 2, heatY + 2, (gw - 4) * heatFrac, barH - 4, 3);
    }
    this.gaugeGfx.lineStyle(1, 0x4b5d75, 1);
    this.gaugeGfx.strokeRoundedRect(gx, heatY, gw, barH, 4);

    if (magnet.overheated) {
      this.gaugeStatusText.setText('RECHARGING...').setColor('#ff6b6b');
    } else if (magnet.heat > 75) {
      this.gaugeStatusText.setText('HIGH HEAT!').setColor('#ff9f43');
    } else if (magnet.powerOn) {
      this.gaugeStatusText.setText(`BATT ${Math.round(magnet.battery)}%  TEMP ${Math.round(magnet.heat)}%`).setColor('#ffd089');
    } else {
      this.gaugeStatusText.setText(`BATT ${Math.round(magnet.battery)}%  COOL`).setColor('#7ee787');
    }
  }

  public isPointInHud(x: number, y: number): boolean {
    return y <= this.topBarHeight || y >= this.viewH - this.bottomDeckHeight;
  }

  public setCoreHint(_core: CoreMaterial): void {
    // Reserved for future tutorial highlights
  }
}
