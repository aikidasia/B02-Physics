import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { LEVELS } from '../levels';
import { MATERIALS, TOOL_ORDER } from '../materials';
import { DEFAULT_SAVE, registerAutoSave, saveProgress } from '../platform';
import { ThermalSim } from '../simulation';
import { LevelDef, MaterialType, SaveData, SimCell, ZoneStatus } from '../types';

interface FlowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
  kind: 'cond' | 'conv' | 'snow' | 'shimmer';
}

interface ButtonRef {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sub?: Phaser.GameObjects.Text;
  w: number;
  h: number;
}

export class GameScene extends Phaser.Scene {
  private levelIndex: number = 0;
  private sim!: ThermalSim;
  private selectedTool: MaterialType = 'INSULATION';
  private simSpeed: number = 1;
  private paused: boolean = false;
  private showHint: boolean = false;
  private victoryShown: boolean = false;
  private wasFlareActive: boolean = false;
  private elapsed: number = 0;

  // Grid geometry computed by layoutScene()
  private gridX: number = 0;
  private gridY: number = 0;
  private cellSize: number = 56;
  private hoverCell: { col: number; row: number } | null = null;
  private isPainting: boolean = false;
  private paintMode: 'place' | 'erase' = 'place';
  private lastPaintedKey: string = '';

  // Display layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgTint!: Phaser.GameObjects.Rectangle;
  private houseGraphics!: Phaser.GameObjects.Graphics;
  private materialSprites: (Phaser.GameObjects.Image | null)[][] = [];
  private applianceSprites: Phaser.GameObjects.Image[] = [];
  private thermalGraphics!: Phaser.GameObjects.Graphics;
  private hoverGraphics!: Phaser.GameObjects.Graphics;
  private cellTempLabels: (Phaser.GameObjects.Text | null)[][] = [];
  private zoneNameLabels: Phaser.GameObjects.Text[] = [];
  private architectSprite!: Phaser.GameObjects.Image;
  private architectMoodText!: Phaser.GameObjects.Text;

  // HUD Containers
  private hudContainer!: Phaser.GameObjects.Container;
  private dockContainer!: Phaser.GameObjects.Container;
  private hintContainer!: Phaser.GameObjects.Container;
  private flareBanner!: Phaser.GameObjects.Container;
  private victoryContainer!: Phaser.GameObjects.Container;

  // Dynamic HUD text/graphic refs
  private creditsText!: Phaser.GameObjects.Text;
  private muteBtnLabel!: Phaser.GameObjects.Text;
  private speedBtnLabel!: Phaser.GameObjects.Text;
  private testBtnLabel!: Phaser.GameObjects.Text;
  private testBarFill!: Phaser.GameObjects.Rectangle;
  private testBarMaxW: number = 100;
  private zonePillRefs: {
    bg: Phaser.GameObjects.Graphics;
    tempText: Phaser.GameObjects.Text;
    statusText: Phaser.GameObjects.Text;
    w: number;
    h: number;
  }[] = [];
  private toolButtons: Map<MaterialType, ButtonRef> = new Map();

  // Particles
  private particles: FlowParticle[] = [];
  private particleAccum: number = 0;

  // Gamepad cursor
  private gpCursor: { col: number; row: number } | null = null;
  private gpMoveCooldown: number = 0;
  private gpPrevButtons: boolean[] = [];

  // Listeners cleanup
  private resizeHandler: ((size: Phaser.Structs.Size) => void) | null = null;
  private unsubAutoSave: (() => void) | null = null;

  constructor() {
    super('GameScene');
  }

  public init(data?: { levelId?: number }): void {
    const reqId = data?.levelId ?? 1;
    const idx = LEVELS.findIndex((l) => l.id === reqId);
    this.levelIndex = idx >= 0 ? idx : 0;
    this.selectedTool = this.levelIndex === 1 ? 'VENT' : 'INSULATION';
    this.simSpeed = 1;
    this.paused = false;
    this.showHint = this.levelIndex === 0;
    this.victoryShown = false;
    this.wasFlareActive = false;
    this.elapsed = 0;
    this.hoverCell = null;
    this.isPainting = false;
    this.lastPaintedKey = '';
    this.particles = [];
    this.particleAccum = 0;
    this.gpCursor = null;
    this.gpMoveCooldown = 0;
    this.gpPrevButtons = [];
    this.materialSprites = [];
    this.applianceSprites = [];
    this.cellTempLabels = [];
    this.zoneNameLabels = [];
    this.zonePillRefs = [];
    this.toolButtons = new Map();
  }

  public create(): void {
    this.registry.set('screen', 'playing');
    const level = LEVELS[this.levelIndex];
    this.sim = new ThermalSim(level);

    // Background layer
    const bgKey =
      level.biome === 'arctic'
        ? 'bg_arctic'
        : level.biome === 'desert'
        ? 'bg_desert'
        : 'bg_haven';
    this.bgImage = this.add.image(0, 0, bgKey).setOrigin(0.5);
    this.bgTint = this.add.rectangle(0, 0, 100, 100, 0x0b1624, 0.2).setOrigin(0.5);

    // Cutaway house & grid layers
    this.houseGraphics = this.add.graphics();
    this.buildGridSprites(level);

    this.thermalGraphics = this.add.graphics();
    this.hoverGraphics = this.add.graphics();

    // Architect companion
    this.architectSprite = this.add.image(0, 0, 'architect').setOrigin(0.5, 1);
    this.architectMoodText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#fff9e6',
        backgroundColor: '#1b2b3d',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 1);

    // UI Containers
    this.hudContainer = this.add.container(0, 0);
    this.dockContainer = this.add.container(0, 0);
    this.hintContainer = this.add.container(0, 0);
    this.flareBanner = this.add.container(0, 0);
    this.victoryContainer = this.add.container(0, 0).setVisible(false);

    this.layoutScene(this.scale.width, this.scale.height);
    this.syncGridSprites();
    this.syncHudValues();
    this.syncWindowHandle();

    // Input handlers
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const audio = this.registry.get('audio') as AudioManager | undefined;
      audio?.unlockAndStartBgm();
      if (this.victoryShown) return;

      const cellCoord = this.screenToCell(pointer.x, pointer.y);
      if (cellCoord) {
        this.isPainting = true;
        this.paintMode = pointer.rightButtonDown() ? 'erase' : 'place';
        this.lastPaintedKey = '';
        this.tryPaintCell(cellCoord.col, cellCoord.row);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.victoryShown) {
        this.hoverCell = null;
        return;
      }
      const cellCoord = this.screenToCell(pointer.x, pointer.y);
      this.hoverCell = cellCoord;
      if (this.isPainting && pointer.isDown && cellCoord) {
        this.tryPaintCell(cellCoord.col, cellCoord.row);
      }
    });

    this.input.on('pointerup', () => {
      this.isPainting = false;
      this.lastPaintedKey = '';
    });

    // Keyboard shortcuts
    this.bindKeyboard();

    // Resize listener
    this.resizeHandler = (size: Phaser.Structs.Size) => {
      if (!this.scene.isActive('GameScene')) return;
      this.layoutScene(size.width, size.height);
      this.syncGridSprites();
      this.syncHudValues();
    };
    this.scale.on('resize', this.resizeHandler);

    // Auto-save hook
    this.unsubAutoSave = registerAutoSave(() => {
      return (this.registry.get('saveData') as SaveData) ?? DEFAULT_SAVE;
    });

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.on('keydown-ONE', () => this.selectTool('METAL'));
    kb.on('keydown-TWO', () => this.selectTool('INSULATION'));
    kb.on('keydown-THREE', () => this.selectTool('VENT'));
    kb.on('keydown-FOUR', () => this.selectTool('FOIL'));
    kb.on('keydown-FIVE', () => this.selectTool('EMPTY'));
    kb.on('keydown-R', () => this.resetLevel());
    kb.on('keydown-F', () => this.toggleSpeed());
    kb.on('keydown-H', () => this.toggleHint());
    kb.on('keydown-M', () => this.toggleMute());
    kb.on('keydown-SPACE', () => {
      if (this.victoryShown) {
        this.goNextLevel();
      } else {
        this.toggleTestBuild();
      }
    });
  }

  private buildGridSprites(level: LevelDef): void {
    this.materialSprites = [];
    this.cellTempLabels = [];
    for (let r = 0; r < level.rows; r++) {
      const matRow: (Phaser.GameObjects.Image | null)[] = [];
      const txtRow: (Phaser.GameObjects.Text | null)[] = [];
      for (let c = 0; c < level.cols; c++) {
        const cell = this.sim.cells[r][c];
        if (cell.kind === 'SLOT') {
          const img = this.add.image(0, 0, 'materials', 0).setOrigin(0.5).setVisible(false);
          matRow.push(img);
        } else {
          matRow.push(null);
        }

        // Show subtle temperature readout on key interior/slot cells
        if (cell.kind === 'ROOM' || cell.kind === 'HEATER') {
          const t = this.add
            .text(0, 0, '', {
              fontFamily: 'VarelaRound, sans-serif',
              fontSize: '12px',
              color: '#fffaf0',
              stroke: '#16202c',
              strokeThickness: 3,
            })
            .setOrigin(0.5);
          txtRow.push(t);
        } else {
          txtRow.push(null);
        }
      }
      this.materialSprites.push(matRow);
      this.cellTempLabels.push(txtRow);
    }

    // Appliances
    this.applianceSprites = level.appliances.map((app) =>
      this.add.image(0, 0, 'appliances', app.frame).setOrigin(0.5, 0.85)
    );

    // Zone floating labels inside cutaway
    this.zoneNameLabels = level.zones.map((z) =>
      this.add
        .text(0, 0, z.label.toUpperCase(), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#fff4d6',
          stroke: '#1a2533',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
    );
  }

  private layoutScene(w: number, h: number): void {
    const level = this.sim.level;
    const compact = h < 480 || w < 780;

    // Cover background cleanly
    const cover = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setPosition(w / 2, h / 2).setScale(cover);
    this.bgTint.setPosition(w / 2, h / 2).setSize(w, h);

    // Reserve top HUD bar and bottom dock with safe margins
    const topBarH = compact ? 54 : 68;
    const bottomDockH = compact ? 68 : 86;
    const sidePad = compact ? 16 : 36;
    const availW = w - sidePad * 2;
    const availH = h - topBarH - bottomDockH - (compact ? 14 : 26);

    // Leave room for architect on wide desktop screens
    const showArch = w >= 980 && h >= 540;
    const gridMaxW = showArch ? availW - 128 : availW;
    this.cellSize = Math.max(
      26,
      Math.floor(Math.min(gridMaxW / level.cols, availH / level.rows))
    );

    const gridW = this.cellSize * level.cols;
    const gridH = this.cellSize * level.rows;
    this.gridX = Math.floor((w - gridW) / 2 + (showArch ? 36 : 0));
    this.gridY = Math.floor(topBarH + (availH - gridH) / 2 + (compact ? 6 : 12));

    // Position grid sprites & labels
    const tileScale = (this.cellSize * 0.94) / 256;
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cx = this.gridX + (c + 0.5) * this.cellSize;
        const cy = this.gridY + (r + 0.5) * this.cellSize;
        const img = this.materialSprites[r]?.[c];
        if (img) {
          img.setPosition(cx, cy).setScale(tileScale);
        }
        const lbl = this.cellTempLabels[r]?.[c];
        if (lbl) {
          lbl.setPosition(cx, cy).setFontSize(compact ? '10px' : '12px');
        }
      }
    }

    // Position appliances
    const appScale = (this.cellSize * 1.12) / 256;
    level.appliances.forEach((app, i) => {
      const sp = this.applianceSprites[i];
      if (sp) {
        const cx = this.gridX + (app.col + 0.5) * this.cellSize;
        const cy = this.gridY + (app.row + 0.95) * this.cellSize;
        sp.setPosition(cx, cy).setScale(appScale);
      }
    });

    // Position zone labels centered over each zone's top row
    level.zones.forEach((z, idx) => {
      const lbl = this.zoneNameLabels[idx];
      if (!lbl) return;
      let sumX = 0;
      let minR = 99;
      let count = 0;
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          if (cell.zoneId === z.id && cell.kind === 'ROOM') {
            sumX += c;
            if (r < minR) minR = r;
            count++;
          }
        }
      }
      if (count > 0) {
        const avgC = sumX / count;
        lbl
          .setPosition(
            this.gridX + (avgC + 0.5) * this.cellSize,
            this.gridY + (minR + 0.24) * this.cellSize
          )
          .setFontSize(compact ? '11px' : '14px');
      }
    });

    // Architect companion on left side
    if (showArch) {
      const archX = Math.max(66, this.gridX - 58);
      const archY = this.gridY + gridH - 4;
      const archScale = Math.min(0.46, (gridH * 0.62) / 512);
      this.architectSprite.setVisible(true).setPosition(archX, archY).setScale(archScale);
      // Visible character occupies bottom ~330px of the 512px padded sprite
      this.architectMoodText
        .setVisible(true)
        .setPosition(archX, archY - 336 * archScale - 8);
    } else {
      this.architectSprite.setVisible(false);
      this.architectMoodText.setVisible(false);
    }

    this.drawCutawayStructure();
    this.buildTopHud(w, topBarH, compact);
    this.buildBottomDock(w, h, bottomDockH, compact);
    this.buildHintBanner(w, h, bottomDockH, compact);
    this.buildFlareBanner(w, topBarH, compact);

    if (this.victoryShown) {
      this.buildVictoryOverlay(w, h);
    }
  }

  private drawCutawayStructure(): void {
    const g = this.houseGraphics;
    g.clear();
    const level = this.sim.level;
    const cs = this.cellSize;

    // Subtle cutaway drop shadow only behind non-exterior building cells
    g.fillStyle(0x09131e, 0.45);
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cell = this.sim.cells[r][c];
        if (cell.kind !== 'OUTSIDE_COLD' && cell.kind !== 'OUTSIDE_HOT') {
          g.fillRect(this.gridX + c * cs + 5, this.gridY + r * cs + 6, cs, cs);
        }
      }
    }

    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cell = this.sim.cells[r][c];
        const x = this.gridX + c * cs;
        const y = this.gridY + r * cs;

        if (cell.kind === 'WOOD_FRAME') {
          g.fillStyle(0x634027, 0.96);
          g.fillRect(x, y, cs, cs);
          g.fillStyle(0x7c5234, 0.7);
          g.fillRect(x + 3, y + 3, cs - 6, cs - 6);
          g.lineStyle(2, 0x3b2313, 0.9);
          g.strokeRect(x, y, cs, cs);
          // Wood grain detail
          g.lineStyle(1, 0x4c2f1a, 0.45);
          g.lineBetween(x + 4, y + cs * 0.35, x + cs - 4, y + cs * 0.35);
          g.lineBetween(x + 4, y + cs * 0.68, x + cs - 4, y + cs * 0.68);
        } else if (cell.kind === 'GLASS') {
          g.fillStyle(0x8be2ff, 0.32);
          g.fillRect(x, y, cs, cs);
          g.lineStyle(2.5, 0xd4f4ff, 0.9);
          g.strokeRect(x + 1, y + 1, cs - 2, cs - 2);
          // Glass shine streak
          g.lineStyle(2, 0xffffff, 0.55);
          g.lineBetween(x + cs * 0.2, y + cs * 0.78, x + cs * 0.65, y + cs * 0.22);
        } else if (cell.kind === 'ROOM' || cell.kind === 'HEATER') {
          const baseCol = cell.absorber ? 0x2f2522 : 0x352c26;
          g.fillStyle(baseCol, 0.84);
          g.fillRect(x, y, cs, cs);
          // Subtle cozy paneling lines
          g.lineStyle(1, 0x5c4738, 0.28);
          g.strokeRect(x, y, cs, cs);
        } else if (cell.kind === 'SLOT') {
          // Blueprint buildable slot backdrop
          g.fillStyle(0x162a40, 0.58);
          g.fillRect(x + 1, y + 1, cs - 2, cs - 2);
          g.lineStyle(2, 0x69b8e6, 0.75);
          g.strokeRect(x + 3, y + 3, cs - 6, cs - 6);
        }
      }
    }
  }

  private buildTopHud(w: number, barH: number, compact: boolean): void {
    this.hudContainer.removeAll(true);
    this.zonePillRefs = [];

    // Top bar backing plate
    const barBg = this.add.graphics();
    barBg.fillStyle(0x13202e, 0.92);
    barBg.fillRect(0, 0, w, barH);
    barBg.lineStyle(2, 0xd8a85c, 0.85);
    barBg.lineBetween(0, barH, w, barH);
    this.hudContainer.add(barBg);

    const pad = compact ? 8 : 14;
    const cy = barH / 2;

    // Left: Menu + Level Switcher
    const menuBtn = this.makePillButton(
      pad + (compact ? 26 : 34),
      cy,
      compact ? 52 : 68,
      compact ? 36 : 42,
      'Menu',
      0x243a52,
      0x7bb4d8,
      compact ? 12 : 14,
      () => {
        this.playClick();
        this.scene.start('TitleScene');
      }
    );
    this.hudContainer.add(menuBtn.container);

    const lvlX = pad + (compact ? 60 : 78);
    const prevBtn = this.makePillButton(
      lvlX + 19,
      cy,
      38,
      compact ? 38 : 42,
      '<',
      0x203246,
      0xd8a85c,
      16,
      () => this.switchLevel(-1)
    );
    const nextBtn = this.makePillButton(
      lvlX + (compact ? 128 : 178),
      cy,
      38,
      compact ? 38 : 42,
      '>',
      0x203246,
      0xd8a85c,
      16,
      () => this.switchLevel(1)
    );
    const lvlCenter = (prevBtn.container.x + nextBtn.container.x) / 2;
    const lvlLabel = this.add
      .text(
        lvlCenter,
        cy - (compact ? 7 : 9),
        `Lv ${this.sim.level.id}/${LEVELS.length}`,
        {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '13px' : '16px',
          color: '#ffe39c',
        }
      )
      .setOrigin(0.5);
    const lvlSub = this.add
      .text(
        lvlCenter,
        cy + (compact ? 9 : 11),
        compact ? this.sim.level.scienceTopic.split(' ')[0] : this.sim.level.title,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: '#b5d6ee',
        }
      )
      .setOrigin(0.5);

    this.hudContainer.add([prevBtn.container, nextBtn.container, lvlLabel, lvlSub]);

    // Right: Credits + Hint + Mute
    const muteBtn = this.makePillButton(
      w - pad - 22,
      cy,
      40,
      compact ? 36 : 42,
      this.isMuted() ? 'Off' : 'Sfx',
      0x243a52,
      0x7bb4d8,
      compact ? 11 : 13,
      () => this.toggleMute()
    );
    this.muteBtnLabel = muteBtn.label;

    const hintBtn = this.makePillButton(
      w - pad - 68,
      cy,
      40,
      compact ? 36 : 42,
      '?',
      0x2b3e54,
      0xf0be5c,
      compact ? 15 : 18,
      () => this.toggleHint()
    );

    const credW = compact ? 92 : 126;
    const credX = w - pad - 96 - credW / 2;
    const credBg = this.add.graphics();
    credBg.fillStyle(0x271e12, 0.95);
    credBg.fillRoundedRect(credX - credW / 2, cy - (compact ? 18 : 21), credW, compact ? 36 : 42, 10);
    credBg.lineStyle(2, 0xf0b548, 1);
    credBg.strokeRoundedRect(credX - credW / 2, cy - (compact ? 18 : 21), credW, compact ? 36 : 42, 10);

    this.creditsText = this.add
      .text(credX, cy, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '17px',
        color: '#ffe082',
      })
      .setOrigin(0.5);

    this.hudContainer.add([credBg, this.creditsText, hintBtn.container, muteBtn.container]);

    // Center: Zone Thermometer Pills
    const zones = this.sim.level.zones;
    const leftEdge = nextBtn.container.x + 22;
    const rightEdge = credX - credW / 2 - 10;
    const centerAvail = Math.max(140, rightEdge - leftEdge);
    const pillGap = compact ? 6 : 12;
    const pillW = Math.min(compact ? 142 : 196, Math.floor((centerAvail - pillGap * (zones.length - 1)) / zones.length));
    const pillH = compact ? 42 : 48;
    const totalPillsW = zones.length * pillW + (zones.length - 1) * pillGap;
    const startX = leftEdge + (centerAvail - totalPillsW) / 2 + pillW / 2;

    zones.forEach((z, idx) => {
      const px = startX + idx * (pillW + pillGap);
      const pillCont = this.add.container(px, cy);
      const bg = this.add.graphics();
      const targetStr =
        z.minTemp !== null && z.maxTemp !== null
          ? `${z.minTemp}–${z.maxTemp}°C`
          : z.minTemp !== null
          ? `≥${z.minTemp}°C`
          : `≤${z.maxTemp}°C`;

      const tempText = this.add
        .text(-pillW / 2 + 10, -8, `${z.label}: --°C`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#ffffff',
        })
        .setOrigin(0, 0.5);

      const statusText = this.add
        .text(-pillW / 2 + 10, 10, `Goal: ${targetStr}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: '#c8e4f8',
        })
        .setOrigin(0, 0.5);

      pillCont.add([bg, tempText, statusText]);
      this.hudContainer.add(pillCont);
      this.zonePillRefs.push({ bg, tempText, statusText, w: pillW, h: pillH });
    });
  }

  private buildBottomDock(w: number, h: number, dockH: number, compact: boolean): void {
    this.dockContainer.removeAll(true);
    this.toolButtons.clear();

    const dockTop = h - dockH;
    const bg = this.add.graphics();
    bg.fillStyle(0x13202e, 0.94);
    bg.fillRect(0, dockTop, w, dockH);
    bg.lineStyle(2, 0xd8a85c, 0.85);
    bg.lineBetween(0, dockTop, w, dockTop);
    this.dockContainer.add(bg);

    const cy = dockTop + dockH / 2;
    const pad = compact ? 8 : 16;

    // Right side action buttons
    const testW = compact ? 114 : 156;
    const speedW = compact ? 48 : 58;
    const resetW = compact ? 58 : 74;
    const actGap = compact ? 6 : 10;

    const testX = w - pad - testW / 2;
    const speedX = testX - testW / 2 - actGap - speedW / 2;
    const resetX = speedX - speedW / 2 - actGap - resetW / 2;

    const resetBtn = this.makePillButton(
      resetX,
      cy,
      resetW,
      compact ? 44 : 52,
      'Reset',
      0x3a2824,
      0xd9846a,
      compact ? 12 : 14,
      () => this.resetLevel()
    );
    const speedBtn = this.makePillButton(
      speedX,
      cy,
      speedW,
      compact ? 44 : 52,
      `${this.simSpeed}x`,
      0x22384e,
      0x7cc8f0,
      compact ? 14 : 16,
      () => this.toggleSpeed()
    );
    this.speedBtnLabel = speedBtn.label;

    const testBtn = this.makePillButton(
      testX,
      cy,
      testW,
      compact ? 46 : 54,
      this.sim.level.hasSolarFlare ? 'FLARE TEST' : 'RUN TEST',
      0xd97d1e,
      0xfff0be,
      compact ? 14 : 17,
      () => this.toggleTestBuild()
    );
    this.testBtnLabel = testBtn.label;

    // Integrated progress bar along bottom of Test button
    this.testBarMaxW = testW - 14;
    this.testBarFill = this.add
      .rectangle(
        -this.testBarMaxW / 2,
        (compact ? 46 : 54) / 2 - 7,
        0,
        5,
        0x7cf59a
      )
      .setOrigin(0, 0.5);
    testBtn.container.add(this.testBarFill);

    this.dockContainer.add([resetBtn.container, speedBtn.container, testBtn.container]);

    // Left/Center Material Tool Cards
    const rightLimit = resetX - resetW / 2 - 12;
    const availToolsW = Math.max(240, rightLimit - pad);
    const toolGap = compact ? 6 : 10;
    const cardW = Math.min(
      compact ? 94 : 134,
      Math.floor((availToolsW - toolGap * (TOOL_ORDER.length - 1)) / TOOL_ORDER.length)
    );
    const cardH = compact ? 52 : 66;
    const startX = pad + cardW / 2;

    TOOL_ORDER.forEach((matId, idx) => {
      const spec = MATERIALS[matId];
      const tx = startX + idx * (cardW + toolGap);
      const cont = this.add.container(tx, cy);
      const cbg = this.add.graphics();
      cont.add(cbg);

      if (spec.frame >= 0) {
        const iconSize = compact ? 30 : 40;
        const icon = this.add
          .image(-cardW / 2 + iconSize * 0.65, 0, 'materials', spec.frame)
          .setScale(iconSize / 256);
        cont.add(icon);
      } else {
        const iconTxt = this.add
          .text(-cardW / 2 + (compact ? 18 : 24), 0, '✕', {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: compact ? '20px' : '24px',
            color: '#f28b82',
          })
          .setOrigin(0.5);
        cont.add(iconTxt);
      }

      const textX = -cardW / 2 + (compact ? 36 : 48);
      const lbl = this.add
        .text(textX, compact ? -9 : -11, compact ? spec.label.split(' ')[0] : spec.label, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#fff9eb',
        })
        .setOrigin(0, 0.5);

      const costStr = spec.cost > 0 ? `${spec.cost} Cr` : 'Refund';
      const sub = this.add
        .text(textX, compact ? 9 : 11, costStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: '#ffd984',
        })
        .setOrigin(0, 0.5);

      cont.add([lbl, sub]);
      cont.setSize(cardW, cardH);
      cont.setInteractive({ useHandCursor: true });
      cont.on('pointerdown', () => this.selectTool(matId));

      this.dockContainer.add(cont);
      this.toolButtons.set(matId, { container: cont, bg: cbg, label: lbl, sub, w: cardW, h: cardH });
    });

    this.refreshToolHighlights();
  }

  private buildHintBanner(w: number, h: number, dockH: number, compact: boolean): void {
    this.hintContainer.removeAll(true);
    const bannerW = Math.min(w - 32, compact ? 520 : 680);
    const bannerH = compact ? 40 : 46;
    const by = h - dockH - bannerH / 2 - 8;

    const bg = this.add.graphics();
    bg.fillStyle(0x16283b, 0.94);
    bg.fillRoundedRect(w / 2 - bannerW / 2, by - bannerH / 2, bannerW, bannerH, 10);
    bg.lineStyle(2, 0xf2c057, 0.9);
    bg.strokeRoundedRect(w / 2 - bannerW / 2, by - bannerH / 2, bannerW, bannerH, 10);

    const txt = this.add
      .text(w / 2, by, `Tip: ${this.sim.level.hint}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#fff4d4',
        wordWrap: { width: bannerW - 24 },
        align: 'center',
      })
      .setOrigin(0.5);

    this.hintContainer.add([bg, txt]);
    this.hintContainer.setVisible(this.showHint);
  }

  private buildFlareBanner(w: number, topBarH: number, compact: boolean): void {
    this.flareBanner.removeAll(true);
    const bw = compact ? 220 : 280;
    const bh = compact ? 28 : 34;
    const by = topBarH + bh / 2 + 6;

    const bg = this.add.graphics();
    bg.fillStyle(0xb82914, 0.92);
    bg.fillRoundedRect(w / 2 - bw / 2, by - bh / 2, bw, bh, 12);
    bg.lineStyle(2, 0xffe066, 1);
    bg.strokeRoundedRect(w / 2 - bw / 2, by - bh / 2, bw, bh, 12);

    const txt = this.add
      .text(w / 2, by, 'SOLAR FLARE SPIKE! (2.6× IR)', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#fff9cc',
      })
      .setOrigin(0.5);

    this.flareBanner.add([bg, txt]);
    this.flareBanner.setVisible(false);
  }

  private buildVictoryOverlay(w: number, h: number): void {
    this.victoryContainer.removeAll(true);
    const compact = h < 480 || w < 720;

    const backdrop = this.add
      .rectangle(w / 2, h / 2, w, h, 0x0b1522, 0.68)
      .setOrigin(0.5)
      .setInteractive();

    const cardW = Math.min(w - 32, compact ? 440 : 540);
    const cardH = compact ? 268 : 340;
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x1a2c3f, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
    card.lineStyle(3, 0xf2bf52, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);

    const stars = this.sim.computeStars();
    const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);

    const heading = this.add
      .text(cx, cy - cardH / 2 + (compact ? 30 : 40), 'Thermal Haven Certified!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '24px' : '32px',
        color: '#ffe294',
        stroke: '#3a1f08',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const starText = this.add
      .text(cx, cy - cardH / 2 + (compact ? 64 : 84), starStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '28px' : '38px',
        color: '#ffd24d',
      })
      .setOrigin(0.5);

    const budgetText = this.add
      .text(
        cx,
        cy - cardH / 2 + (compact ? 94 : 124),
        `Credits Saved: ${this.sim.getCreditsLeft()} / ${this.sim.level.budget} Cr`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '13px' : '16px',
          color: '#a8e6ff',
        }
      )
      .setOrigin(0.5);

    const insightBox = this.add.graphics();
    const ibW = cardW - 40;
    const ibH = compact ? 76 : 94;
    const ibY = cy + (compact ? 14 : 22);
    insightBox.fillStyle(0x12202e, 0.9);
    insightBox.fillRoundedRect(cx - ibW / 2, ibY - ibH / 2, ibW, ibH, 12);
    insightBox.lineStyle(1.5, 0x5ca4cc, 0.7);
    insightBox.strokeRoundedRect(cx - ibW / 2, ibY - ibH / 2, ibW, ibH, 12);

    const insightText = this.add
      .text(cx, ibY, this.sim.level.winInsight, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '15px',
        color: '#eef6fc',
        wordWrap: { width: ibW - 22 },
        align: 'center',
      })
      .setOrigin(0.5);

    const hasNext = this.levelIndex < LEVELS.length - 1;
    const btnY = cy + cardH / 2 - (compact ? 34 : 44);
    const replayBtn = this.makePillButton(
      cx - (compact ? 84 : 102),
      btnY,
      compact ? 136 : 164,
      compact ? 42 : 48,
      'Replay',
      0x263c54,
      0x8ecae6,
      compact ? 15 : 18,
      () => this.resetLevel()
    );
    const nextBtn = this.makePillButton(
      cx + (compact ? 84 : 102),
      btnY,
      compact ? 152 : 184,
      compact ? 42 : 48,
      hasNext ? 'Next Level' : 'Title Screen',
      0xe08524,
      0xfff0c2,
      compact ? 15 : 18,
      () => this.goNextLevel()
    );

    this.victoryContainer.add([
      backdrop,
      card,
      heading,
      starText,
      budgetText,
      insightBox,
      insightText,
      replayBtn.container,
      nextBtn.container,
    ]);
    this.victoryContainer.setVisible(true);
  }

  private makePillButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    fillHex: number,
    borderHex: number,
    fontSize: number,
    onClick: () => void
  ): ButtonRef {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(fillHex, hover ? 1 : 0.92);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      bg.lineStyle(2, hover ? 0xffffff : borderHex, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    };
    draw(false);

    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#fffdf7',
      })
      .setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerover', () => draw(true));
    container.on('pointerout', () => draw(false));
    container.on('pointerdown', (p: Phaser.Input.Pointer, _lx: number, _ly: number, evt: Phaser.Types.Input.EventData) => {
      evt.stopPropagation();
      const audio = this.registry.get('audio') as AudioManager | undefined;
      audio?.unlockAndStartBgm();
      onClick();
    });

    return { container, bg, label, w, h };
  }

  private refreshToolHighlights(): void {
    for (const [matId, btn] of this.toolButtons.entries()) {
      const selected = matId === this.selectedTool;
      const spec = MATERIALS[matId];
      btn.bg.clear();
      btn.bg.fillStyle(selected ? 0x2c4a68 : 0x1a2a3c, 0.96);
      btn.bg.fillRoundedRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 10);
      btn.bg.lineStyle(selected ? 3 : 2, selected ? 0xffdf78 : spec.accentHex, selected ? 1 : 0.65);
      btn.bg.strokeRoundedRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 10);
    }
  }

  private selectTool(mat: MaterialType): void {
    this.selectedTool = mat;
    this.playClick();
    this.refreshToolHighlights();
    this.syncWindowHandle();
  }

  private switchLevel(delta: number): void {
    const nextIdx = (this.levelIndex + delta + LEVELS.length) % LEVELS.length;
    this.playClick();
    this.scene.restart({ levelId: LEVELS[nextIdx].id });
  }

  private resetLevel(): void {
    this.playClick();
    this.victoryShown = false;
    this.victoryContainer.setVisible(false);
    this.sim.reset();
    this.syncGridSprites();
    this.syncHudValues();
    this.syncWindowHandle();
  }

  private toggleSpeed(): void {
    this.simSpeed = this.simSpeed === 1 ? 3 : 1;
    this.playClick();
    if (this.speedBtnLabel) {
      this.speedBtnLabel.setText(`${this.simSpeed}x`);
    }
  }

  private toggleHint(): void {
    this.showHint = !this.showHint;
    this.playClick();
    this.hintContainer.setVisible(this.showHint);
  }

  private toggleTestBuild(): void {
    this.playClick();
    if (this.sim.testRunning) {
      this.sim.stopTest();
    } else {
      this.sim.startTest();
    }
    this.syncHudValues();
  }

  private isMuted(): boolean {
    const audio = this.registry.get('audio') as AudioManager | undefined;
    return audio?.isMuted() ?? false;
  }

  private toggleMute(): void {
    const audio = this.registry.get('audio') as AudioManager | undefined;
    if (!audio) return;
    const m = audio.toggleMute();
    if (this.muteBtnLabel) this.muteBtnLabel.setText(m ? 'Off' : 'Sfx');
    const save = this.registry.get('saveData') as SaveData | undefined;
    if (save) {
      save.muted = m;
      saveProgress(save);
    }
  }

  private goNextLevel(): void {
    this.playClick();
    if (this.levelIndex < LEVELS.length - 1) {
      this.scene.restart({ levelId: LEVELS[this.levelIndex + 1].id });
    } else {
      this.scene.start('TitleScene');
    }
  }

  private playClick(): void {
    const audio = this.registry.get('audio') as AudioManager | undefined;
    audio?.playClick();
  }

  private screenToCell(px: number, py: number): { col: number; row: number } | null {
    const col = Math.floor((px - this.gridX) / this.cellSize);
    const row = Math.floor((py - this.gridY) / this.cellSize);
    if (col < 0 || col >= this.sim.level.cols || row < 0 || row >= this.sim.level.rows) {
      return null;
    }
    return { col, row };
  }

  private tryPaintCell(col: number, row: number): void {
    const key = `${col},${row}`;
    if (key === this.lastPaintedKey) return;
    const mat: MaterialType = this.paintMode === 'erase' ? 'EMPTY' : this.selectedTool;
    if (this.sim.placeMaterial(col, row, mat)) {
      this.lastPaintedKey = key;
      const audio = this.registry.get('audio') as AudioManager | undefined;
      audio?.playPlace(mat);
      this.syncGridSprites();
      this.syncHudValues();
      this.syncWindowHandle();
      if (navigator.vibrate) {
        try {
          navigator.vibrate(12);
        } catch {
          // ignore
        }
      }
    }
  }

  private syncGridSprites(): void {
    for (let r = 0; r < this.sim.level.rows; r++) {
      for (let c = 0; c < this.sim.level.cols; c++) {
        const cell = this.sim.cells[r][c];
        const img = this.materialSprites[r]?.[c];
        if (!img) continue;
        const spec = MATERIALS[cell.material];
        if (spec.frame >= 0) {
          img.setFrame(spec.frame).setVisible(true);
        } else {
          img.setVisible(false);
        }
      }
    }
  }

  private syncHudValues(): void {
    const left = this.sim.getCreditsLeft();
    if (this.creditsText) {
      this.creditsText.setText(`${left}/${this.sim.level.budget} Cr`);
      this.creditsText.setColor(left < 15 ? '#ff9e80' : '#ffe082');
    }

    const statuses = this.sim.getZoneStatuses();
    statuses.forEach((st, idx) => {
      const pill = this.zonePillRefs[idx];
      if (!pill) return;
      const fill = st.inRange ? 0x16422c : st.tooCold ? 0x143352 : 0x521d16;
      const stroke = st.inRange ? 0x5ef296 : st.tooCold ? 0x6ecbff : 0xff7052;
      pill.bg.clear();
      pill.bg.fillStyle(fill, 0.94);
      pill.bg.fillRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 10);
      pill.bg.lineStyle(2, stroke, 1);
      pill.bg.strokeRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 10);

      const icon = st.inRange ? '✓' : st.tooCold ? '❄' : '▲';
      pill.tempText.setText(`${icon} ${st.label}: ${Math.round(st.avgTemp)}°C`);
    });

    // Update Architect mood
    if (this.architectMoodText && this.architectMoodText.visible) {
      const allOk = statuses.every((s) => s.inRange);
      const anyCold = statuses.some((s) => s.tooCold);
      if (allOk) {
        this.architectMoodText.setText('Cozy & Balanced!').setColor('#9effb8');
      } else if (anyCold) {
        this.architectMoodText.setText('Brr! Losing heat!').setColor('#9ee6ff');
      } else {
        this.architectMoodText.setText('Too hot! Shield it!').setColor('#ffb380');
      }
    }

    // Update Test button & progress bar
    if (this.testBtnLabel && this.testBarFill) {
      if (this.sim.testRunning) {
        const pct = Math.min(1, this.sim.testElapsed / this.sim.testDuration);
        this.testBtnLabel.setText('TESTING...');
        this.testBarFill.width = this.testBarMaxW * pct;
      } else {
        this.testBtnLabel.setText(this.sim.level.hasSolarFlare ? 'FLARE TEST' : 'RUN TEST');
        const autoPct = this.sim.level.hasSolarFlare
          ? 0
          : Math.min(1, this.sim.stableHoldTime / 3.2);
        this.testBarFill.width = this.testBarMaxW * autoPct;
      }
    }

    // Flare banner
    if (this.flareBanner) {
      this.flareBanner.setVisible(this.sim.flareActive);
    }
  }

  private handleVictory(): void {
    if (this.victoryShown) return;
    this.victoryShown = true;
    const audio = this.registry.get('audio') as AudioManager | undefined;
    audio?.playWin();

    const stars = this.sim.computeStars();
    const save = this.registry.get('saveData') as SaveData | undefined;
    if (save) {
      const prev = save.starsByLevel[this.sim.level.id] ?? 0;
      save.starsByLevel[this.sim.level.id] = Math.max(prev, stars);
      save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, this.sim.level.id + 1));
      saveProgress(save);
    }

    this.buildVictoryOverlay(this.scale.width, this.scale.height);
    this.syncWindowHandle();
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const rawDt = Math.min(delta / 1000, 0.05);
    this.elapsed += rawDt;

    this.pollGamepad(rawDt);

    const effectiveSpeed = this.sim.testRunning ? Math.max(1.5, this.simSpeed) : this.simSpeed;
    if (!this.victoryShown) {
      this.sim.step(rawDt * effectiveSpeed, true);

      if (this.sim.flareActive && !this.wasFlareActive) {
        const audio = this.registry.get('audio') as AudioManager | undefined;
        audio?.playFlare();
      }
      this.wasFlareActive = this.sim.flareActive;

      if (this.sim.won) {
        this.handleVictory();
      }
    }

    this.updateParticles(rawDt);
    this.drawThermalVisuals();
    this.drawHoverCursor();
    this.syncHudValues();
    this.syncWindowHandle();
  }

  private pollGamepad(dt: number): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads && pads[0];
    if (!gp) return;

    this.gpMoveCooldown = Math.max(0, this.gpMoveCooldown - dt);
    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;
    const dx = Math.abs(axX) > 0.5 ? Math.sign(axX) : gp.buttons[15]?.pressed ? 1 : gp.buttons[14]?.pressed ? -1 : 0;
    const dy = Math.abs(axY) > 0.5 ? Math.sign(axY) : gp.buttons[13]?.pressed ? 1 : gp.buttons[12]?.pressed ? -1 : 0;

    if ((dx !== 0 || dy !== 0) && this.gpMoveCooldown <= 0) {
      if (!this.gpCursor) {
        this.gpCursor = { col: Math.floor(this.sim.level.cols / 2), row: Math.floor(this.sim.level.rows / 2) };
      } else {
        this.gpCursor.col = Math.max(0, Math.min(this.sim.level.cols - 1, this.gpCursor.col + dx));
        this.gpCursor.row = Math.max(0, Math.min(this.sim.level.rows - 1, this.gpCursor.row + dy));
      }
      this.hoverCell = { ...this.gpCursor };
      this.gpMoveCooldown = 0.16;
    }

    const justPressed = (idx: number) => Boolean(gp.buttons[idx]?.pressed && !this.gpPrevButtons[idx]);
    if (this.gpCursor) {
      if (justPressed(0)) {
        this.paintMode = 'place';
        this.lastPaintedKey = '';
        this.tryPaintCell(this.gpCursor.col, this.gpCursor.row);
      } else if (justPressed(1)) {
        this.paintMode = 'erase';
        this.lastPaintedKey = '';
        this.tryPaintCell(this.gpCursor.col, this.gpCursor.row);
      }
    }
    if (justPressed(4)) {
      const idx = (TOOL_ORDER.indexOf(this.selectedTool) - 1 + TOOL_ORDER.length) % TOOL_ORDER.length;
      this.selectTool(TOOL_ORDER[idx]);
    }
    if (justPressed(5)) {
      const idx = (TOOL_ORDER.indexOf(this.selectedTool) + 1) % TOOL_ORDER.length;
      this.selectTool(TOOL_ORDER[idx]);
    }
    if (justPressed(9)) {
      this.toggleTestBuild();
    }

    this.gpPrevButtons = gp.buttons.map((b) => b.pressed);
  }

  private updateParticles(dt: number): void {
    const cs = this.cellSize;
    this.particleAccum += dt;

    // Spawn thermal particles along active conduction & convection paths
    if (this.particleAccum >= 0.09) {
      this.particleAccum = 0;
      const level = this.sim.level;

      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          const cx = this.gridX + (c + 0.5) * cs;
          const cy = this.gridY + (r + 0.5) * cs;

          // Conduction sparks across metal / hot-cold junctions
          if (Math.abs(cell.condFluxX) > 10 && this.particles.length < 130 && Math.random() < 0.35) {
            const dir = Math.sign(cell.condFluxX);
            this.particles.push({
              x: cx + dir * cs * 0.1,
              y: cy + (Math.random() - 0.5) * cs * 0.5,
              vx: dir * cs * 0.85,
              vy: (Math.random() - 0.5) * 10,
              life: 0,
              maxLife: 0.75,
              color: 0xffa038,
              radius: Math.max(2.5, cs * 0.065),
              kind: 'cond',
            });
          }

          if (Math.abs(cell.condFluxY) > 10 && this.particles.length < 130 && Math.random() < 0.35) {
            const dir = Math.sign(cell.condFluxY);
            this.particles.push({
              x: cx + (Math.random() - 0.5) * cs * 0.5,
              y: cy + dir * cs * 0.1,
              vx: (Math.random() - 0.5) * 10,
              vy: dir * cs * 0.85,
              life: 0,
              maxLife: 0.75,
              color: 0xffa038,
              radius: Math.max(2.5, cs * 0.065),
              kind: 'cond',
            });
          }

          // Rising warm convection currents through vents & rooms
          if (cell.convFluxY > 8 && this.particles.length < 130 && Math.random() < 0.38) {
            this.particles.push({
              x: cx + (Math.random() - 0.5) * cs * 0.45,
              y: cy + cs * 0.3,
              vx: (Math.random() - 0.5) * 14,
              vy: -cs * 0.95,
              life: 0,
              maxLife: 0.9,
              color: 0xffc857,
              radius: Math.max(2.5, cs * 0.07),
              kind: 'conv',
            });
          }
        }
      }

      // Ambient falling snow on Arctic side
      if ((level.biome === 'arctic' || level.biome === 'haven') && this.particles.length < 150) {
        const maxX = level.biome === 'haven' ? this.scale.width * 0.5 : this.scale.width;
        this.particles.push({
          x: Math.random() * maxX,
          y: 62,
          vx: -10 + Math.random() * 20,
          vy: 28 + Math.random() * 26,
          life: 0,
          maxLife: 4.5,
          color: 0xdff5ff,
          radius: 2 + Math.random() * 2,
          kind: 'snow',
        });
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'conv') {
        p.x += Math.sin(this.elapsed * 8 + p.y * 0.08) * 18 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private tempToTint(temp: number): { color: number; alpha: number } {
    if (temp < 10) {
      const t = Math.min(1, (10 - temp) / 35);
      return { color: 0x4cc9ff, alpha: 0.14 + t * 0.24 };
    }
    if (temp <= 38) {
      return { color: 0xffa947, alpha: 0.16 };
    }
    const t = Math.min(1, (temp - 38) / 110);
    return { color: 0xff5a1f, alpha: 0.18 + t * 0.34 };
  }

  private drawThermalVisuals(): void {
    const g = this.thermalGraphics;
    g.clear();
    const cs = this.cellSize;
    const level = this.sim.level;

    // 1. Per-cell thermal glow, ice crystals, and heat shimmer haze
    for (let r = 0; r < level.rows; r++) {
      for (let c = 0; c < level.cols; c++) {
        const cell = this.sim.cells[r][c];
        const x = this.gridX + c * cs;
        const y = this.gridY + r * cs;

        if (cell.kind === 'ROOM' || cell.kind === 'HEATER' || cell.kind === 'SLOT') {
          const tint = this.tempToTint(cell.temp);
          g.fillStyle(tint.color, tint.alpha);
          g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
        }

        // Delicate ice crystals forming on cold rooms/walls (< 12°C)
        if ((cell.kind === 'ROOM' || (cell.kind === 'SLOT' && cell.material !== 'EMPTY')) && cell.temp < 12) {
          const frost = Math.min(1, (12 - cell.temp) / 22);
          this.drawIceCrystal(g, x + cs * 0.22, y + cs * 0.24, cs * 0.14 * frost, frost * 0.85);
          this.drawIceCrystal(g, x + cs * 0.78, y + cs * 0.76, cs * 0.12 * frost, frost * 0.75);
        }

        // Heat shimmer haze waves on overheating cells (> 52°C)
        if (cell.kind === 'ROOM' && cell.temp > 52) {
          const haze = Math.min(1, (cell.temp - 52) / 90);
          g.lineStyle(1.6, 0xffd27d, 0.28 + haze * 0.35);
          for (let w = 0; w < 2; w++) {
            const wy = y + cs * (0.35 + w * 0.35);
            const phase = this.elapsed * 5 + c * 1.1 + w * 2;
            g.beginPath();
            g.moveTo(x + cs * 0.16, wy + Math.sin(phase) * 3);
            g.lineTo(x + cs * 0.5, wy - Math.sin(phase) * 3);
            g.lineTo(x + cs * 0.84, wy + Math.sin(phase) * 3);
            g.strokePath();
          }
        }

        // Subtle live cell temperature text on center of rooms/heaters
        const lbl = this.cellTempLabels[r]?.[c];
        if (lbl) {
          // Only show on non-appliance cells to keep interior clean
          const hasApp = level.appliances.some((a) => a.col === c && a.row === r);
          if (hasApp) {
            lbl.setVisible(false);
          } else {
            lbl.setVisible(true).setText(`${Math.round(cell.temp)}°`);
          }
        }
      }
    }

    // 2. Radiant Infrared (IR) Beams + Foil Reflections
    for (const seg of this.sim.irRays) {
      const sx = this.gridX + (seg.x0 + 0.5) * cs;
      const sy = this.gridY + (seg.y0 + 0.5) * cs;
      const ex = this.gridX + (seg.x1 + 0.5) * cs;
      const ey = this.gridY + (seg.y1 + 0.5) * cs;

      const isFlare = this.sim.flareIntensity > 0.2;
      const beamCol = seg.reflected
        ? 0xfff59d
        : isFlare
        ? 0xff4252
        : 0xff9f38;
      const beamW = (seg.reflected ? 2.4 : 2.8) + this.sim.flareIntensity * 2.2;

      g.lineStyle(beamW, beamCol, Math.min(0.95, 0.55 + seg.intensity * 0.2));
      const steps = 6;
      const dx = (ex - sx) / steps;
      const dy = (ey - sy) / steps;
      const perpX = -dy * 0.16;
      const perpY = dx * 0.16;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const wave = Math.sin(this.elapsed * 12 - i * 1.4) * (seg.reflected ? 0.6 : 1.0);
        const px = sx + dx * i + perpX * wave;
        const py = sy + dy * i + perpY * wave;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();

      // Sparkle star at reflection point on Foil
      if (seg.reflected) {
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(sx, sy, 4 + Math.sin(this.elapsed * 14) * 1.5);
      }
    }

    // 3. Solar Flare Corona Glow on Desert / Haven top-right
    if (this.sim.flareIntensity > 0.02) {
      const fx = level.biome === 'haven' ? this.scale.width * 0.78 : this.scale.width * 0.5;
      g.fillStyle(0xff7b24, this.sim.flareIntensity * 0.22);
      g.fillCircle(fx, 40, 260 + Math.sin(this.elapsed * 9) * 20);
    }

    // 4. Particles (conduction sparks, rising convection currents, snow)
    for (const p of this.particles) {
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI);
      g.fillStyle(p.color, alpha * 0.9);
      g.fillCircle(p.x, p.y, p.radius);
      if (p.kind === 'conv') {
        // Tiny upward chevron tail
        g.lineStyle(1.5, 0xffe494, alpha * 0.75);
        g.lineBetween(p.x - 3, p.y + 3, p.x, p.y - 2);
        g.lineBetween(p.x + 3, p.y + 3, p.x, p.y - 2);
      }
    }
  }

  private drawIceCrystal(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    rad: number,
    alpha: number
  ): void {
    if (rad < 2) return;
    g.lineStyle(1.4, 0xd8f5ff, alpha);
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI) / 3;
      const dx = Math.cos(ang) * rad;
      const dy = Math.sin(ang) * rad;
      g.lineBetween(cx - dx, cy - dy, cx + dx, cy + dy);
    }
  }

  private drawHoverCursor(): void {
    const g = this.hoverGraphics;
    g.clear();
    if (!this.hoverCell || this.victoryShown) return;

    const cell = this.sim.getCell(this.hoverCell.col, this.hoverCell.row);
    if (!cell || cell.kind !== 'SLOT') return;

    const x = this.gridX + cell.col * this.cellSize;
    const y = this.gridY + cell.row * this.cellSize;
    const canAfford = this.sim.canPlace(cell.col, cell.row, this.selectedTool) || cell.material === this.selectedTool;
    const col = canAfford ? 0xffe278 : 0xff6b6b;

    g.lineStyle(3, col, 0.95);
    g.strokeRoundedRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 6);
  }

  // Deterministic test & window.game APIs
  public stepSimForTest(seconds: number): void {
    this.sim.step(seconds, true);
    if (this.sim.won && !this.victoryShown) {
      this.handleVictory();
    }
    this.syncGridSprites();
    this.syncHudValues();
    this.syncWindowHandle();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public apiPlaceMaterial(col: number, row: number, mat: MaterialType): boolean {
    const ok = this.sim.placeMaterial(col, row, mat);
    if (ok) {
      this.syncGridSprites();
      this.syncHudValues();
      this.syncWindowHandle();
    }
    return ok;
  }

  public apiTriggerTest(): void {
    this.sim.startTest();
    this.syncHudValues();
    this.syncWindowHandle();
  }

  private syncWindowHandle(): void {
    if (!window.game) return;
    const zones: ZoneStatus[] = this.sim.getZoneStatuses();
    const save = this.registry.get('saveData') as SaveData | undefined;
    const totalStars = save
      ? Object.values(save.starsByLevel).reduce((a, b) => a + b, 0)
      : 0;

    window.game.state = {
      screen: this.victoryShown ? 'gameover' : 'playing',
      score: totalStars * 100 + this.sim.getCreditsLeft(),
      lives: 1,
      level: this.sim.level.id,
      creditsLeft: this.sim.getCreditsLeft(),
      budget: this.sim.level.budget,
      selectedTool: this.selectedTool,
      flareActive: this.sim.flareActive,
      testProgress: this.sim.testRunning
        ? Math.min(1, this.sim.testElapsed / this.sim.testDuration)
        : 0,
      zones,
      player: {
        x: Math.round(this.architectSprite?.x ?? 0),
        y: Math.round(this.architectSprite?.y ?? 0),
      },
    };
  }
}
