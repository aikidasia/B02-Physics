import Phaser from 'phaser';
import { audio } from '../audio';
import { bandColorHex, isoToScreen, type IsoConfig } from '../iso';
import { LEVELS, METRONOME_UPGRADES } from '../levels';
import { persistSaveData, totalMetronomes } from '../platform';
import type { FreqBand, SaveData } from '../types';

export class TitleScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private previewGraphics!: Phaser.GameObjects.Graphics;
  private waveGraphics!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private previewSprites: Phaser.GameObjects.Image[] = [];
  private animTime = 0;
  private starting = false;
  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  init(): void {
    this.starting = false;
    this.animTime = 0;
  }

  create(): void {
    const save = this.registry.get('saveData') as SaveData;
    audio.attach(this, save.muted);

    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5);
    this.previewGraphics = this.add.graphics();
    this.waveGraphics = this.add.graphics();

    // Decorative live studio sprites in the background
    this.previewSprites = [
      this.add.image(0, 0, 'drum_kit').setOrigin(0.5, 0.85),
      this.add.image(0, 0, 'amp_guitar').setOrigin(0.5, 0.85).setFlipX(true),
      this.add.image(0, 0, 'library_shelf').setOrigin(0.5, 0.85),
      this.add.image(0, 0, 'architect').setOrigin(0.5, 0.88),
    ];

    this.uiContainer = this.add.container(0, 0);

    this.buildLayout();

    // Keyboard shortcuts to start immediately
    this.input.keyboard?.on('keydown-ENTER', () => this.startLevel(save.unlockedLevel || 1));
    this.input.keyboard?.on('keydown-SPACE', () => this.startLevel(save.unlockedLevel || 1));

    this.resizeHandler = () => {
      if (this.scene.isActive()) {
        this.buildLayout();
      }
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Update window.game state handle
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.metronomes = totalMetronomes(save);
    }
  }

  private getPreviewIso(): IsoConfig {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;
    const halfW = compact ? Math.min(34, w * 0.042) : Math.min(48, w * 0.038);
    const halfH = halfW * 0.5;
    const originX = w * 0.5 - 6.5 * halfW;
    const originY = h * 0.56;
    return { originX, originY, halfW, halfH, wallH: halfH * 2.5 };
  }

  private buildLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 900 || h < 500;
    const save = this.registry.get('saveData') as SaveData;
    const stars = totalMetronomes(save);

    // Background cover fit
    this.bgImage.setPosition(w * 0.5, h * 0.5);
    const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setScale(bgScale);

    // Draw live isometric studio preview floor & walls
    this.drawPreviewStudio();

    // Rebuild UI
    this.uiContainer.removeAll(true);

    // Subtle dark blueprint vignette behind title for crisp legibility
    const topBand = this.add.rectangle(w * 0.5, compact ? 54 : 84, w, compact ? 108 : 168, 0x101820, 0.72);
    this.uiContainer.add(topBand);

    // Title
    const titleSize = compact ? 26 : Math.min(46, Math.round(w * 0.036));
    const title = this.add
      .text(w * 0.5, compact ? 32 : 52, 'ACOUSTIC STUDIO ARCHITECT', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: `${titleSize}px`,
        color: '#f6ead7',
        stroke: '#0d151d',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subSize = compact ? 13 : 16;
    const subtitle = this.add
      .text(
        w * 0.5,
        compact ? 62 : 96,
        'Soundproof the downtown rehearsal studio below 35 dB before Library Quiet Hours',
        {
          fontFamily: 'Space Mono, monospace',
          fontSize: `${subSize}px`,
          color: '#7ee6dc',
          align: 'center',
          wordWrap: { width: Math.max(300, w - 64) },
        }
      )
      .setOrigin(0.5);

    this.uiContainer.add([title, subtitle]);

    // Top-right Mute toggle & Metronome badge
    const muteBtn = this.createPillButton(
      w - 58,
      compact ? 26 : 32,
      88,
      36,
      audio.isMuted() ? 'MUTED' : 'AUDIO',
      0x1d2b38,
      0x4f7894,
      13,
      () => {
        const nextMuted = audio.toggleMute();
        save.muted = nextMuted;
        persistSaveData(save);
        this.buildLayout();
      }
    );
    this.uiContainer.add(muteBtn);

    // Golden Metronome counter pill (top-left, clear of host menu safe zone)
    const metroX = compact ? 128 : 138;
    const metroY = compact ? 26 : 32;
    const metroBg = this.add
      .rectangle(metroX, metroY, 162, 36, 0x1b2631, 0.92)
      .setStrokeStyle(2, 0xd9a438);
    const metroIcon = this.add.image(metroX - 60, metroY, 'golden_metronome').setScale(0.11);
    const metroText = this.add
      .text(metroX + 12, metroY, `${stars} / 12 METRONOMES`, {
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        color: '#ffe082',
      })
      .setOrigin(0.5);
    this.uiContainer.add([metroBg, metroIcon, metroText]);

    // Bottom control panel (Start CTA + Level Select strip + Gear Upgrade summary)
    const panelH = compact ? 132 : 178;
    const panelY = h - panelH * 0.5 - (compact ? 8 : 16);
    const panelW = Math.min(w - 28, 760);

    const panel = this.add
      .rectangle(w * 0.5, panelY, panelW, panelH, 0x111a23, 0.9)
      .setStrokeStyle(2, 0x3b607a);
    this.uiContainer.add(panel);

    // Primary Start CTA
    const startBtn = this.createPillButton(
      w * 0.5,
      panelY - (compact ? 30 : 42),
      compact ? 230 : 270,
      compact ? 44 : 50,
      'START DESIGNING',
      0x1f8a7f,
      0x6cf2e4,
      compact ? 17 : 20,
      () => this.startLevel(save.unlockedLevel || 1)
    );
    this.uiContainer.add(startBtn);

    // Level select buttons
    const lvlCount = LEVELS.length;
    const gap = compact ? 8 : 12;
    const btnW = Math.min(compact ? 140 : 162, (panelW - 40 - gap * (lvlCount - 1)) / lvlCount);
    const btnH = compact ? 40 : 48;
    const totalRowW = lvlCount * btnW + (lvlCount - 1) * gap;
    const startX = w * 0.5 - totalRowW * 0.5 + btnW * 0.5;
    const rowY = panelY + (compact ? 24 : 20);

    LEVELS.forEach((lvl, idx) => {
      const bx = startX + idx * (btnW + gap);
      const earned = save.levelStars[lvl.id] ?? 0;
      const starStr = '★'.repeat(earned) + '☆'.repeat(3 - earned);
      const label = compact ? `L${lvl.id} ${starStr}` : `LVL ${lvl.id}  ${starStr}`;
      const btn = this.createPillButton(
        bx,
        rowY,
        btnW,
        btnH,
        label,
        0x1d2b38,
        earned > 0 ? 0xe6b44a : 0x52738c,
        compact ? 12 : 14,
        () => this.startLevel(lvl.id)
      );
      this.uiContainer.add(btn);
    });

    // Unlocked gear upgrade ticker at bottom of panel (desktop)
    if (!compact) {
      const nextUpg = METRONOME_UPGRADES.find((u) => stars < u.requiredMetronomes);
      const upgMsg = nextUpg
        ? `Next Upgrade (${stars}/${nextUpg.requiredMetronomes}): ${nextUpg.name} — ${nextUpg.description}`
        : 'All 3 Golden Metronome Studio Upgrades Unlocked!';
      const upgText = this.add
        .text(w * 0.5, panelY + 64, upgMsg, {
          fontFamily: 'Space Mono, monospace',
          fontSize: '11px',
          color: '#d8b467',
          align: 'center',
          wordWrap: { width: panelW - 36 },
        })
        .setOrigin(0.5);
      this.uiContainer.add(upgText);
    }
  }

  private createPillButton(
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    fillColor: number,
    borderColor: number,
    fontSize: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);
    const bg = this.add
      .rectangle(0, 0, width, height, fillColor, 0.96)
      .setStrokeStyle(2, borderColor);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#f8f2e8',
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    bg.setInteractive({ useHandCursor: true })
      .on('pointerover', () => {
        bg.setFillStyle(Phaser.Display.Color.ValueToColor(fillColor).brighten(16).color, 1);
      })
      .on('pointerout', () => {
        bg.setFillStyle(fillColor, 0.96);
      })
      .on('pointerdown', () => {
        audio.unlockAndStartBgm();
        audio.play('sfx_ui', 0.5);
        onClick();
      });

    return container;
  }

  private drawPreviewStudio(): void {
    const g = this.previewGraphics;
    g.clear();
    const cfg = this.getPreviewIso();
    const cols = 5;
    const rows = 5;
    const libCols = 3;

    // Studio floor (warm cedar wood)
    for (let u = 0; u < cols; u++) {
      for (let v = 0; v < rows; v++) {
        const p0 = isoToScreen(u, v, 0, cfg);
        const p1 = isoToScreen(u + 1, v, 0, cfg);
        const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
        const p3 = isoToScreen(u, v + 1, 0, cfg);
        g.fillStyle((u + v) % 2 === 0 ? 0x4e392a : 0x463325, 0.95);
        g.fillPoints([p0, p1, p2, p3], true);
        g.lineStyle(1, 0x2a1d14, 0.5);
        g.strokePoints([p0, p1, p2, p3], true);
      }
    }

    // Library floor (quiet slate-teal carpet)
    for (let u = cols; u < cols + libCols; u++) {
      for (let v = 0; v < rows; v++) {
        const p0 = isoToScreen(u, v, 0, cfg);
        const p1 = isoToScreen(u + 1, v, 0, cfg);
        const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
        const p3 = isoToScreen(u, v + 1, 0, cfg);
        g.fillStyle((u + v) % 2 === 0 ? 0x223847 : 0x1d313e, 0.95);
        g.fillPoints([p0, p1, p2, p3], true);
        g.lineStyle(1, 0x111e28, 0.55);
        g.strokePoints([p0, p1, p2, p3], true);
      }
    }

    // Back walls & shared wall silhouette
    const drawWall = (u1: number, v1: number, u2: number, v2: number, color: number, hMul = 1) => {
      const wh = cfg.wallH * hMul;
      const b1 = isoToScreen(u1, v1, 0, cfg);
      const b2 = isoToScreen(u2, v2, 0, cfg);
      const t2 = isoToScreen(u2, v2, wh, cfg);
      const t1 = isoToScreen(u1, v1, wh, cfg);
      g.fillStyle(color, 0.92);
      g.fillPoints([b1, b2, t2, t1], true);
      g.lineStyle(2, 0x101820, 0.9);
      g.strokePoints([b1, b2, t2, t1], true);
    };

    drawWall(0, 0, 0, rows, 0x3b4d5c, 1);
    drawWall(0, rows, cols, rows, 0x4b5f70, 1);
    drawWall(cols, 0, cols, rows, 0x2c7875, 0.72); // Shared acoustic wall

    // Position decorative sprites
    const spriteScale = cfg.halfW / 128;
    const drumPos = isoToScreen(2.2, 2.2, 0, cfg);
    const ampPos = isoToScreen(2.6, 3.8, 0, cfg);
    const shelfPos = isoToScreen(7.3, 4.1, 0, cfg);
    const archPos = isoToScreen(6.4, 2.1, 0, cfg);

    this.previewSprites[0].setPosition(drumPos.x, drumPos.y).setScale(spriteScale * 1.15);
    this.previewSprites[1].setPosition(ampPos.x, ampPos.y).setScale(spriteScale * 0.92);
    this.previewSprites[2].setPosition(shelfPos.x, shelfPos.y).setScale(spriteScale * 1.1);
    this.previewSprites[3].setPosition(archPos.x, archPos.y).setScale(spriteScale * 1.05);
  }

  private startLevel(levelId: number): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndStartBgm();
    this.scene.start('StudioScene', { levelId });
  }

  update(_time: number, delta: number): void {
    this.animTime += delta * 0.001;
    const cfg = this.getPreviewIso();
    const g = this.waveGraphics;
    g.clear();

    // Animated pulsing translucent sound rings radiating from the studio
    const bands: FreqBand[] = ['low', 'mid', 'high'];
    const center = isoToScreen(2.4, 2.7, 14, cfg);
    for (let i = 0; i < 6; i++) {
      const phase = (this.animTime * 0.55 + i / 6) % 1;
      const rx = phase * cfg.halfW * 5.2;
      const ry = rx * 0.5;
      const alpha = (1 - phase) * 0.45;
      const color = bandColorHex(bands[i % 3]);
      g.lineStyle(3 - phase * 1.5, color, alpha);
      g.strokeEllipse(center.x, center.y, rx * 2, ry * 2);
    }
  }
}
