import Phaser from 'phaser';
import { LEVELS, PIECE_LABELS } from '../levels';
import { EnergySnapshot, LevelConfig, PieceType, PlayMode } from '../types';

export interface HudCallbacks {
  onStartGame: () => void;
  onToggleRide: () => void;
  onResetTrack: () => void;
  onAddPiece: (piece: PieceType) => void;
  onDeleteSelectedNode: () => void;
  onAdjustLoopRadius: (delta: number) => void;
  onChangeLevel: (delta: number) => void;
  onNextLevel: () => void;
  onToggleMute: () => void;
}

interface ButtonRef {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  subLabel?: Phaser.GameObjects.Text;
  w: number;
  h: number;
  baseColor: number;
  disabled: boolean;
}

export class HudOverlay {
  private scene: Phaser.Scene;
  private cb: HudCallbacks;

  // Root HUD layers (all scrollFactor 0)
  public hudRoot: Phaser.GameObjects.Container;
  public titleRoot: Phaser.GameObjects.Container;
  public modalRoot: Phaser.GameObjects.Container;

  // Top bar elements
  private topLeftPanel: Phaser.GameObjects.Container;
  private levelNameText!: Phaser.GameObjects.Text;
  private starsText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private muteBtn!: ButtonRef;
  private prevLvlBtn!: ButtonRef;
  private nextLvlBtn!: ButtonRef;

  // Energy gauge panel (top-right)
  private energyPanel: Phaser.GameObjects.Container;
  private energyBg!: Phaser.GameObjects.Graphics;
  private peFill!: Phaser.GameObjects.Graphics;
  private keFill!: Phaser.GameObjects.Graphics;
  private thFill!: Phaser.GameObjects.Graphics;
  private totalFill!: Phaser.GameObjects.Graphics;
  private peValText!: Phaser.GameObjects.Text;
  private keValText!: Phaser.GameObjects.Text;
  private thValText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private heightText!: Phaser.GameObjects.Text;
  private dinoBadgeText!: Phaser.GameObjects.Text;
  private energyBarWidth = 148;

  // Bottom build dock
  private bottomDock: Phaser.GameObjects.Container;
  private dockBg!: Phaser.GameObjects.Graphics;
  private designerImg!: Phaser.GameObjects.Image;
  private tipText!: Phaser.GameObjects.Text;
  private pieceButtons: Map<PieceType, ButtonRef> = new Map();
  private rideBtn!: ButtonRef;
  private resetBtn!: ButtonRef;
  private deleteNodeBtn!: ButtonRef;
  private loopMinusBtn!: ButtonRef;
  private loopPlusBtn!: ButtonRef;

  // Title elements
  private titleBackdrop!: Phaser.GameObjects.Rectangle;
  private titleCard!: Phaser.GameObjects.Container;
  private titlePlayBtn!: ButtonRef;

  // Modal elements (stall / victory)
  private modalBackdrop!: Phaser.GameObjects.Rectangle;
  private modalCard!: Phaser.GameObjects.Container;
  private modalCardBg!: Phaser.GameObjects.Graphics;
  private modalTitle!: Phaser.GameObjects.Text;
  private modalStars!: Phaser.GameObjects.Text;
  private modalBody!: Phaser.GameObjects.Text;
  private modalStats!: Phaser.GameObjects.Text;
  private modalPrimaryBtn!: ButtonRef;
  private modalSecondaryBtn!: ButtonRef;
  private modalIsVictory = false;

  private isCompact = false;
  private currentMode: PlayMode = 'edit';
  private unlockedPieces: PieceType[] = ['hill', 'dip'];

  constructor(scene: Phaser.Scene, cb: HudCallbacks) {
    this.scene = scene;
    this.cb = cb;

    this.hudRoot = scene.add.container(0, 0).setDepth(500);
    this.topLeftPanel = scene.add.container(0, 0);
    this.energyPanel = scene.add.container(0, 0);
    this.bottomDock = scene.add.container(0, 0);
    this.hudRoot.add([this.topLeftPanel, this.energyPanel, this.bottomDock]);

    this.modalRoot = scene.add.container(0, 0).setDepth(650).setVisible(false);
    this.titleRoot = scene.add.container(0, 0).setDepth(700);

    this.buildTopLeftPanel();
    this.buildEnergyPanel();
    this.buildBottomDock();
    this.buildModal();
    this.buildTitleScreen();

    this.hudRoot.setScrollFactor(0, 0, true);
    this.modalRoot.setScrollFactor(0, 0, true);
    this.titleRoot.setScrollFactor(0, 0, true);
  }

  private createPillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    color: number,
    onClick: () => void,
    fontSize = 18,
    subText?: string
  ): ButtonRef {
    const container = this.scene.add.container(x, y);
    const bg = this.scene.add.graphics();
    const label = this.scene.add
      .text(0, subText ? -7 : 0, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        stroke: '#3b1d0a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    let subLabel: Phaser.GameObjects.Text | undefined;
    if (subText) {
      subLabel = this.scene.add
        .text(0, 11, subText, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '11px',
          color: '#fef3c7',
          stroke: '#3b1d0a',
          strokeThickness: 2,
        })
        .setOrigin(0.5);
      container.add([bg, label, subLabel]);
    } else {
      container.add([bg, label]);
    }

    const ref: ButtonRef = { container, bg, label, subLabel, w, h, baseColor: color, disabled: false };
    this.drawButtonBg(ref, color, false);

    const hit = new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h);
    container.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
    container.setScrollFactor(0, 0, true);

    container.on('pointerover', () => {
      if (ref.disabled) return;
      this.drawButtonBg(ref, this.lightenColor(ref.baseColor, 0.14), false);
      container.setScale(1.04);
    });
    container.on('pointerout', () => {
      this.drawButtonBg(ref, ref.disabled ? 0x64748b : ref.baseColor, false);
      container.setScale(1);
    });
    container.on('pointerdown', (pointer: Phaser.Input.Pointer, _lx: number, _ly: number, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      if (ref.disabled) return;
      this.drawButtonBg(ref, ref.baseColor, true);
      container.setScale(0.96);
      onClick();
    });
    container.on('pointerup', () => {
      if (ref.disabled) return;
      this.drawButtonBg(ref, ref.baseColor, false);
      container.setScale(1);
    });

    return ref;
  }

  private drawButtonBg(ref: ButtonRef, color: number, pressed: boolean): void {
    const { bg, w, h } = ref;
    bg.clear();
    const yOff = pressed ? 2 : 0;
    // Drop shadow
    bg.fillStyle(0x3b1d0a, 0.65);
    bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 12);
    // Main fill
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 12);
    // Glossy top highlight
    bg.fillStyle(0xffffff, 0.25);
    bg.fillRoundedRect(-w / 2 + 4, -h / 2 + 3 + yOff, w - 8, h * 0.42, 8);
    // Crisp dark cartoon outline
    bg.lineStyle(3, 0x3b1d0a, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 12);
  }

  private lightenColor(hex: number, amt: number): number {
    const r = Math.min(255, Math.round(((hex >> 16) & 255) + 255 * amt));
    const g = Math.min(255, Math.round(((hex >> 8) & 255) + 255 * amt));
    const b = Math.min(255, Math.round((hex & 255) + 255 * amt));
    return (r << 16) | (g << 8) | b;
  }

  private buildTopLeftPanel(): void {
    const plate = this.scene.add.graphics();
    plate.fillStyle(0xfffbeb, 0.94);
    plate.fillRoundedRect(0, 0, 316, 66, 16);
    plate.lineStyle(3, 0x78350f, 1);
    plate.strokeRoundedRect(0, 0, 316, 66, 16);
    this.topLeftPanel.add(plate);

    this.prevLvlBtn = this.createPillButton(26, 33, 36, 40, '◀', 0xf59e0b, () => this.cb.onChangeLevel(-1), 16);
    this.nextLvlBtn = this.createPillButton(236, 33, 36, 40, '▶', 0xf59e0b, () => this.cb.onChangeLevel(1), 16);
    this.muteBtn = this.createPillButton(286, 33, 42, 42, '🔊', 0x0284c7, () => this.cb.onToggleMute(), 17);

    this.levelNameText = this.scene.add
      .text(131, 20, '1. Valley Warm-Up', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#9a3412',
      })
      .setOrigin(0.5);

    this.starsText = this.scene.add
      .text(84, 46, '☆☆☆', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#d97706',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.scoreText = this.scene.add
      .text(172, 46, 'Best: 0', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#451a03',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.topLeftPanel.add([
      this.prevLvlBtn.container,
      this.nextLvlBtn.container,
      this.muteBtn.container,
      this.levelNameText,
      this.starsText,
      this.scoreText,
    ]);
  }

  private buildEnergyPanel(): void {
    this.energyBg = this.scene.add.graphics();
    this.energyPanel.add(this.energyBg);

    const w = 310;
    const h = 122;
    this.energyBg.fillStyle(0x1e293b, 0.9);
    this.energyBg.fillRoundedRect(0, 0, w, h, 16);
    this.energyBg.lineStyle(3, 0xfbbf24, 1);
    this.energyBg.strokeRoundedRect(0, 0, w, h, 16);

    const header = this.scene.add.text(12, 8, 'CONSERVATION OF ENERGY', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: '#fde68a',
    });

    this.dinoBadgeText = this.scene.add
      .text(w - 12, 8, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '13px',
        color: '#4ade80',
      })
      .setOrigin(1, 0);

    const makeRow = (y: number, labelStr: string, labelColor: string) => {
      const lbl = this.scene.add.text(12, y, labelStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: labelColor,
        fontStyle: 'bold',
      });
      const track = this.scene.add.graphics();
      track.fillStyle(0x0f172a, 1);
      track.fillRoundedRect(88, y + 1, this.energyBarWidth, 13, 6);
      track.lineStyle(1.5, 0x475569, 1);
      track.strokeRoundedRect(88, y + 1, this.energyBarWidth, 13, 6);

      const fill = this.scene.add.graphics();
      const val = this.scene.add
        .text(w - 10, y, '0 kJ', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#f8fafc',
          fontStyle: 'bold',
        })
        .setOrigin(1, 0);

      this.energyPanel.add([lbl, track, fill, val]);
      return { fill, val };
    };

    const peRow = makeRow(30, 'PE = mgh', '#38bdf8');
    this.peFill = peRow.fill;
    this.peValText = peRow.val;

    const keRow = makeRow(50, 'KE = ½mv²', '#fbbf24');
    this.keFill = keRow.fill;
    this.keValText = keRow.val;

    const thRow = makeRow(70, 'Thermal', '#fb7185');
    this.thFill = thRow.fill;
    this.thValText = thRow.val;

    // Stacked Total Conservation bar
    const totLbl = this.scene.add.text(12, 90, 'Total E', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '11px',
      color: '#cbd5e1',
    });
    const totTrack = this.scene.add.graphics();
    totTrack.fillStyle(0x0f172a, 1);
    totTrack.fillRoundedRect(88, 91, this.energyBarWidth, 8, 4);
    this.totalFill = this.scene.add.graphics();

    this.speedText = this.scene.add.text(12, 104, 'Speed: 0.0 m/s', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '12px',
      color: '#fde047',
      fontStyle: 'bold',
    });

    this.heightText = this.scene.add
      .text(w - 12, 104, 'Height: 0.0 m', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#7dd3fc',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0);

    this.energyPanel.add([header, this.dinoBadgeText, totLbl, totTrack, this.totalFill, this.speedText, this.heightText]);
  }

  private buildBottomDock(): void {
    this.dockBg = this.scene.add.graphics();
    this.bottomDock.add(this.dockBg);

    this.designerImg = this.scene.add.image(44, 38, 'designer').setScale(0.28).setOrigin(0.5);
    this.tipText = this.scene.add
      .text(84, 38, 'Drag handles to sculpt your coaster!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#451a03',
        wordWrap: { width: 220 },
      })
      .setOrigin(0, 0.5);

    this.bottomDock.add([this.designerImg, this.tipText]);

    const pieces: PieceType[] = ['hill', 'dip', 'loop', 'double_dip', 'steep_drop'];
    for (const p of pieces) {
      const info = PIECE_LABELS[p];
      const btn = this.createPillButton(
        0,
        38,
        74,
        46,
        info.short,
        info.color,
        () => this.cb.onAddPiece(p),
        15,
        '+ Add'
      );
      this.pieceButtons.set(p, btn);
      this.bottomDock.add(btn.container);
    }

    this.deleteNodeBtn = this.createPillButton(0, 38, 46, 46, '✕', 0xdc2626, () => this.cb.onDeleteSelectedNode(), 20);
    this.loopMinusBtn = this.createPillButton(0, 38, 42, 46, 'R-', 0x7c3aed, () => this.cb.onAdjustLoopRadius(-12), 16);
    this.loopPlusBtn = this.createPillButton(0, 38, 42, 46, 'R+', 0x7c3aed, () => this.cb.onAdjustLoopRadius(12), 16);

    this.resetBtn = this.createPillButton(0, 38, 76, 46, 'RESET', 0x64748b, () => this.cb.onResetTrack(), 16);
    this.rideBtn = this.createPillButton(0, 38, 134, 50, 'TEST RIDE ▶', 0x16a34a, () => this.cb.onToggleRide(), 19);

    this.bottomDock.add([
      this.deleteNodeBtn.container,
      this.loopMinusBtn.container,
      this.loopPlusBtn.container,
      this.resetBtn.container,
      this.rideBtn.container,
    ]);
  }

  private buildModal(): void {
    this.modalBackdrop = this.scene.add
      .rectangle(0, 0, 1280, 720, 0x0f172a, 0.55)
      .setOrigin(0)
      .setScrollFactor(0)
      .setInteractive();
    this.modalCard = this.scene.add.container(640, 340);
    this.modalCardBg = this.scene.add.graphics();

    this.modalTitle = this.scene.add
      .text(0, -108, 'RIDE COMPLETE!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#b45309',
        stroke: '#fffbeb',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.modalStars = this.scene.add
      .text(0, -64, '★★★', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#f59e0b',
        stroke: '#78350f',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.modalBody = this.scene.add
      .text(0, -8, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#451a03',
        align: 'center',
        wordWrap: { width: 410 },
      })
      .setOrigin(0.5);

    this.modalStats = this.scene.add
      .text(0, 48, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#0f766e',
        align: 'center',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.modalSecondaryBtn = this.createPillButton(-96, 102, 164, 48, 'EDIT TRACK', 0xf59e0b, () => {
      this.hideModal();
      this.cb.onToggleRide();
    }, 18);

    this.modalPrimaryBtn = this.createPillButton(96, 102, 164, 48, 'NEXT LEVEL ▶', 0x16a34a, () => {
      this.hideModal();
      if (this.modalIsVictory) {
        this.cb.onNextLevel();
      } else {
        this.cb.onToggleRide();
      }
    }, 18);

    this.modalCard.add([
      this.modalCardBg,
      this.modalTitle,
      this.modalStars,
      this.modalBody,
      this.modalStats,
      this.modalSecondaryBtn.container,
      this.modalPrimaryBtn.container,
    ]);

    this.modalRoot.add([this.modalBackdrop, this.modalCard]);
  }

  private buildTitleScreen(): void {
    this.titleBackdrop = this.scene.add.rectangle(0, 0, 1280, 720, 0x0c4a6e, 0.34).setOrigin(0);
    this.titleCard = this.scene.add.container(640, 340);

    const cardBg = this.scene.add.graphics();
    cardBg.fillStyle(0xfffbeb, 0.95);
    cardBg.fillRoundedRect(-290, -155, 580, 310, 26);
    cardBg.lineStyle(5, 0x9a3412, 1);
    cardBg.strokeRoundedRect(-290, -155, 580, 310, 26);

    // Festive red awning ribbon on top
    cardBg.fillStyle(0xdc2626, 1);
    cardBg.fillRoundedRect(-260, -172, 520, 44, 16);
    cardBg.lineStyle(4, 0x7c2d12, 1);
    cardBg.strokeRoundedRect(-260, -172, 520, 44, 16);

    const ribbonText = this.scene.add
      .text(0, -150, 'PREHISTORIC PHYSICS PARK', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fef08a',
        stroke: '#7c2d12',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const mainTitle = this.scene.add
      .text(46, -78, 'COASTER ENERGY\nBUILDER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: '#ea580c',
        stroke: '#431407',
        strokeThickness: 7,
        align: 'center',
        lineSpacing: 2,
      })
      .setOrigin(0.5);

    const formulaBadge = this.scene.add
      .text(46, 8, 'PE = mgh   ⇄   KE = ½mv²', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '21px',
        color: '#0284c7',
      })
      .setOrigin(0.5);

    const desc = this.scene.add
      .text(46, 46, 'Sculpt thrilling hills & loops! Catch friendly Dino\nRoar boosts and carry riders smoothly to the station.', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#451a03',
        align: 'center',
      })
      .setOrigin(0.5);

    const designerHero = this.scene.add.image(-198, 22, 'designer').setScale(0.76).setOrigin(0.5);

    this.titlePlayBtn = this.createPillButton(46, 110, 220, 56, 'START BUILDING ▶', 0x16a34a, () => {
      this.cb.onStartGame();
    }, 22);

    this.titleCard.add([cardBg, ribbonText, designerHero, mainTitle, formulaBadge, desc, this.titlePlayBtn.container]);
    this.titleRoot.add([this.titleBackdrop, this.titleCard]);
  }

  public showTitle(visible: boolean): void {
    this.titleRoot.setVisible(visible);
    this.hudRoot.setVisible(!visible);
  }

  public setMuted(muted: boolean): void {
    this.muteBtn.label.setText(muted ? '🔇' : '🔊');
  }

  public updateLevelInfo(level: LevelConfig, bestStars: number, bestScore: number, unlockedLevel: number): void {
    this.levelNameText.setText(level.name);
    const s = '★'.repeat(bestStars) + '☆'.repeat(Math.max(0, 3 - bestStars));
    this.starsText.setText(s);
    this.scoreText.setText(`Best: ${bestScore}`);

    this.prevLvlBtn.disabled = level.id <= 1;
    this.nextLvlBtn.disabled = level.id >= Math.min(LEVELS.length, unlockedLevel);
    this.drawButtonBg(this.prevLvlBtn, this.prevLvlBtn.disabled ? 0x94a3b8 : this.prevLvlBtn.baseColor, false);
    this.drawButtonBg(this.nextLvlBtn, this.nextLvlBtn.disabled ? 0x94a3b8 : this.nextLvlBtn.baseColor, false);
  }

  public setUnlockedPieces(pieces: PieceType[]): void {
    this.unlockedPieces = pieces;
    for (const [piece, btn] of this.pieceButtons.entries()) {
      const unlocked = pieces.includes(piece);
      btn.disabled = !unlocked || this.currentMode !== 'edit';
      if (btn.subLabel) {
        btn.subLabel.setText(unlocked ? '+ Add' : '🔒 Lock');
      }
      this.drawButtonBg(btn, unlocked ? btn.baseColor : 0x64748b, false);
    }
  }

  public setMode(mode: PlayMode, tipOverride?: string): void {
    this.currentMode = mode;
    if (mode === 'edit') {
      this.rideBtn.label.setText('TEST RIDE ▶');
      this.rideBtn.baseColor = 0x16a34a;
    } else {
      this.rideBtn.label.setText('EDIT TRACK ✎');
      this.rideBtn.baseColor = 0xea580c;
    }
    this.drawButtonBg(this.rideBtn, this.rideBtn.baseColor, false);
    this.setUnlockedPieces(this.unlockedPieces);
    if (tipOverride) {
      this.tipText.setText(tipOverride);
    }
  }

  public setTip(text: string): void {
    this.tipText.setText(text);
  }

  public setSelectedNodeControls(canDelete: boolean, isLoop: boolean): void {
    const showEdit = this.currentMode === 'edit';
    this.deleteNodeBtn.container.setVisible(showEdit && canDelete);
    this.loopMinusBtn.container.setVisible(showEdit && isLoop);
    this.loopPlusBtn.container.setVisible(showEdit && isLoop);
  }

  public updateEnergy(snap: EnergySnapshot, dinoFlashAlpha = 0): void {
    const maxE = Math.max(1, snap.maxBarKJ);
    const w = this.energyBarWidth;

    const peW = Math.min(w, (snap.peKJ / maxE) * w);
    const keW = Math.min(w, (snap.keKJ / maxE) * w);
    const thW = Math.min(w, (snap.thermalKJ / maxE) * w);

    this.peFill.clear();
    this.peFill.fillStyle(0x38bdf8, 1);
    if (peW > 1) this.peFill.fillRoundedRect(88, 31, peW, 13, 5);

    this.keFill.clear();
    this.keFill.fillStyle(0xfbbf24, 1);
    if (keW > 1) this.keFill.fillRoundedRect(88, 51, keW, 13, 5);

    this.thFill.clear();
    this.thFill.fillStyle(0xfb7185, 1);
    if (thW > 1) this.thFill.fillRoundedRect(88, 71, thW, 13, 5);

    // Stacked conservation bar (PE + KE + Thermal)
    this.totalFill.clear();
    let curX = 88;
    const totScale = Math.min(1, w / Math.max(1, peW + keW + thW));
    const sPe = peW * totScale;
    const sKe = keW * totScale;
    const sTh = thW * totScale;
    if (sPe > 0.5) {
      this.totalFill.fillStyle(0x38bdf8, 1);
      this.totalFill.fillRect(curX, 91, sPe, 8);
      curX += sPe;
    }
    if (sKe > 0.5) {
      this.totalFill.fillStyle(0xfbbf24, 1);
      this.totalFill.fillRect(curX, 91, sKe, 8);
      curX += sKe;
    }
    if (sTh > 0.5) {
      this.totalFill.fillStyle(0xfb7185, 1);
      this.totalFill.fillRect(curX, 91, sTh, 8);
    }

    this.peValText.setText(`${Math.round(snap.peKJ)} kJ`);
    this.keValText.setText(`${Math.round(snap.keKJ)} kJ`);
    this.thValText.setText(`${Math.round(snap.thermalKJ)} kJ`);
    this.speedText.setText(`Speed: ${Math.abs(snap.speedMs).toFixed(1)} m/s`);
    this.heightText.setText(`Height: ${snap.heightM.toFixed(1)} m`);

    if (dinoFlashAlpha > 0.05) {
      this.dinoBadgeText.setText('🦕 +DINO BOOST!');
      this.dinoBadgeText.setAlpha(Math.min(1, dinoFlashAlpha));
    } else {
      this.dinoBadgeText.setText('');
    }
  }

  public showStallModal(reason: string, snap: EnergySnapshot): void {
    this.modalIsVictory = false;
    this.drawModalBg(0xfff1f2, 0xe11d48);
    this.modalTitle.setText('WHOA! TRAIN STALLED!');
    this.modalTitle.setColor('#be123c');
    this.modalStars.setText('💨 💫 💨');
    this.modalBody.setText(reason);
    this.modalStats.setText(
      `Thermal Friction Loss: ${Math.round(snap.thermalKJ)} kJ   •   Peak Height: ${snap.heightM.toFixed(1)} m`
    );
    this.modalSecondaryBtn.label.setText('EDIT TRACK');
    this.modalPrimaryBtn.label.setText('FIX & RETRY');
    this.modalPrimaryBtn.baseColor = 0xea580c;
    this.drawButtonBg(this.modalPrimaryBtn, 0xea580c, false);
    this.modalRoot.setVisible(true);
  }

  public showVictoryModal(
    thrill: number,
    stars: number,
    peakSpeed: number,
    thermalKJ: number,
    unlockedPiece?: PieceType,
    hasNextLevel = true
  ): void {
    this.modalIsVictory = true;
    this.drawModalBg(0xfffbeb, 0xd97706);
    this.modalTitle.setText('RIDE COMPLETE!');
    this.modalTitle.setColor('#b45309');
    this.modalStars.setText('★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars)));

    const unlockLine = unlockedPiece
      ? `\n🎉 UNLOCKED NEW PIECE: ${PIECE_LABELS[unlockedPiece].label.toUpperCase()}!`
      : '\nSmooth Conservation of Energy all the way to the station!';
    this.modalBody.setText(`Thrill Score: ${thrill}${unlockLine}`);
    this.modalStats.setText(`Peak Speed: ${peakSpeed.toFixed(1)} m/s   •   Friction Loss: ${Math.round(thermalKJ)} kJ`);

    this.modalSecondaryBtn.label.setText('EDIT TRACK');
    this.modalPrimaryBtn.label.setText(hasNextLevel ? 'NEXT LEVEL ▶' : 'PLAY AGAIN ▶');
    this.modalPrimaryBtn.baseColor = 0x16a34a;
    this.drawButtonBg(this.modalPrimaryBtn, 0x16a34a, false);
    this.modalRoot.setVisible(true);
  }

  private drawModalBg(fill: number, stroke: number): void {
    this.modalCardBg.clear();
    this.modalCardBg.fillStyle(fill, 0.97);
    this.modalCardBg.fillRoundedRect(-245, -142, 490, 286, 22);
    this.modalCardBg.lineStyle(5, stroke, 1);
    this.modalCardBg.strokeRoundedRect(-245, -142, 490, 286, 22);
  }

  public hideModal(): void {
    this.modalRoot.setVisible(false);
  }

  /**
   * Reflows all HUD elements cleanly across desktop (1280x720), editor pane (~820px),
   * and mobile landscape (844x390) without clipping or overlapping.
   */
  public layout(width: number, height: number): void {
    this.isCompact = width < 920 || height < 480;
    const padX = this.isCompact ? 12 : 16;
    const padTop = this.isCompact ? 10 : 14;
    // Leave breathing room on top-left for mobile host Play menu
    const topLeftSafeX = this.isCompact ? 56 : 16;

    const topScale = this.isCompact ? Math.min(0.84, (width - 80) / 680) : 1;
    this.topLeftPanel.setPosition(topLeftSafeX, padTop).setScale(topScale);

    const energyScale = this.isCompact ? Math.min(0.82, (width - 80) / 680) : 1;
    this.energyPanel.setPosition(width - padX - 310 * energyScale, padTop).setScale(energyScale);

    // Bottom dock responsive layout
    const dockH = this.isCompact ? 64 : 76;
    const dockY = height - dockH - (this.isCompact ? 8 : 12);
    const dockW = Math.min(width - padX * 2, 1180);
    const dockX = (width - dockW) / 2;

    this.bottomDock.setPosition(dockX, dockY);
    this.dockBg.clear();
    this.dockBg.fillStyle(0xfffbeb, 0.94);
    this.dockBg.fillRoundedRect(0, 0, dockW, dockH, 18);
    this.dockBg.lineStyle(3, 0x78350f, 1);
    this.dockBg.strokeRoundedRect(0, 0, dockW, dockH, 18);

    const cy = dockH / 2;
    const showTip = dockW >= 880;
    this.designerImg.setVisible(dockW >= 720).setPosition(38, cy).setScale(this.isCompact ? 0.22 : 0.27);

    // Right side action buttons
    const btnScale = this.isCompact ? 0.84 : 1;
    const rideX = dockW - 76 * btnScale;
    const resetX = rideX - 114 * btnScale;
    this.rideBtn.container.setPosition(rideX, cy).setScale(btnScale);
    this.resetBtn.container.setPosition(resetX, cy).setScale(btnScale);

    // Piece buttons in center-left
    const pieces: PieceType[] = ['hill', 'dip', 'loop', 'double_dip', 'steep_drop'];
    const pieceStartX = showTip ? 332 : dockW >= 720 ? 105 : 46;
    this.tipText
      .setVisible(showTip)
      .setPosition(74, cy)
      .setWordWrapWidth(Math.max(120, pieceStartX - 116));
    const availW = resetX - 54 * btnScale - pieceStartX;
    const pieceGap = Math.min(82 * btnScale, Math.max(54 * btnScale, availW / (pieces.length + 1.4)));
    const pScale = Math.min(btnScale, pieceGap / 78);

    pieces.forEach((p, idx) => {
      const btn = this.pieceButtons.get(p);
      if (btn) {
        btn.container.setPosition(pieceStartX + idx * pieceGap, cy).setScale(pScale);
      }
    });

    const editToolsX = pieceStartX + pieces.length * pieceGap + 12 * pScale;
    this.deleteNodeBtn.container.setPosition(editToolsX, cy).setScale(pScale);
    this.loopMinusBtn.container.setPosition(editToolsX + 46 * pScale, cy).setScale(pScale);
    this.loopPlusBtn.container.setPosition(editToolsX + 92 * pScale, cy).setScale(pScale);

    // Title & Modal centering + scaling for compact viewports
    this.titleBackdrop.setSize(width, height);
    const titleScale = Math.min(1, (width - 32) / 620, (height - 28) / 360);
    this.titleCard.setPosition(width / 2, height / 2).setScale(titleScale);

    this.modalBackdrop.setSize(width, height);
    const modalScale = Math.min(1, (width - 32) / 530, (height - 28) / 320);
    this.modalCard.setPosition(width / 2, height / 2).setScale(modalScale);
  }
}
