import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { LEVELS } from '../levels';
import { SaveData } from '../types';

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  side: 'cold' | 'hot';
  alpha: number;
}

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private dimOverlay!: Phaser.GameObjects.Rectangle;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private architect!: Phaser.GameObjects.Image;
  private uiContainer!: Phaser.GameObjects.Container;
  private motes: AmbientMote[] = [];
  private starting: boolean = false;
  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;
  private elapsed: number = 0;

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this.starting = false;
    this.elapsed = 0;
    this.motes = [];
  }

  public create(): void {
    this.registry.set('screen', 'title');
    if (window.game) {
      window.game.state.screen = 'title';
    }

    const w = this.scale.width;
    const h = this.scale.height;

    this.bg = this.add.image(w / 2, h / 2, 'bg_haven').setOrigin(0.5);
    this.dimOverlay = this.add
      .rectangle(w / 2, h / 2, w, h, 0x0f1a28, 0.28)
      .setOrigin(0.5);

    this.fxGraphics = this.add.graphics();
    this.initMotes(w, h);

    this.architect = this.add.image(w * 0.2, h * 0.68, 'architect').setOrigin(0.5, 1);

    this.uiContainer = this.add.container(0, 0);
    this.buildUI(w, h);
    this.layoutScene(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive('TitleScene')) return;
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Keyboard quick start
    this.input.keyboard?.on('keydown-ENTER', () => this.launchLevel(this.getNextLevelId()));
    this.input.keyboard?.on('keydown-SPACE', () => this.launchLevel(this.getNextLevelId()));

    // Unlock audio on first gesture anywhere
    this.input.once('pointerdown', () => {
      const audio = this.registry.get('audio') as AudioManager | undefined;
      audio?.unlockAndStartBgm();
    });

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private getNextLevelId(): number {
    const save = this.registry.get('saveData') as SaveData | undefined;
    if (!save) return 1;
    for (const lvl of LEVELS) {
      if (!save.starsByLevel[lvl.id]) return lvl.id;
    }
    return 1;
  }

  private initMotes(w: number, h: number): void {
    this.motes = [];
    for (let i = 0; i < 42; i++) {
      const side = i < 24 ? 'cold' : 'hot';
      this.motes.push({
        x: side === 'cold' ? Math.random() * (w * 0.5) : w * 0.5 + Math.random() * (w * 0.5),
        y: Math.random() * h,
        vx: side === 'cold' ? -12 + Math.random() * 24 : -8 + Math.random() * 16,
        vy: side === 'cold' ? 18 + Math.random() * 26 : -(16 + Math.random() * 24),
        r: side === 'cold' ? 2 + Math.random() * 2.5 : 2.2 + Math.random() * 3,
        side,
        alpha: 0.35 + Math.random() * 0.45,
      });
    }
  }

  private buildUI(w: number, h: number): void {
    this.uiContainer.removeAll(true);
    const compact = h < 480 || w < 720;
    const cx = w / 2;

    // Warm blueprint title plaque
    const plaqueW = Math.min(w - 32, compact ? 460 : 620);
    const plaqueH = compact ? 104 : 148;
    const plaqueY = compact ? h * 0.24 : h * 0.25;

    const shadow = this.add
      .graphics()
      .fillStyle(0x0b141f, 0.55)
      .fillRoundedRect(cx - plaqueW / 2 + 4, plaqueY - plaqueH / 2 + 6, plaqueW, plaqueH, 18);
    const plaque = this.add
      .graphics()
      .fillStyle(0x1b2b3d, 0.92)
      .fillRoundedRect(cx - plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 18)
      .lineStyle(3, 0xe8b45a, 1)
      .strokeRoundedRect(cx - plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 18);

    const titleText = this.add
      .text(cx, plaqueY - (compact ? 14 : 22), 'Thermal Haven Builder', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '32px' : '48px',
        color: '#ffe5a8',
        stroke: '#2c190a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(cx, plaqueY + (compact ? 22 : 30), 'Conduction  •  Convection  •  Radiation', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '14px' : '19px',
        color: '#9ee0ff',
      })
      .setOrigin(0.5);

    this.uiContainer.add([shadow, plaque, titleText, subText]);

    // Primary Start / Play CTA button
    const btnW = compact ? 200 : 250;
    const btnH = compact ? 50 : 64;
    const btnY = compact ? h * 0.54 : h * 0.54;

    const btnContainer = this.add.container(cx, btnY);
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(0x1d1106, 0.55);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
      btnBg.fillStyle(hover ? 0xf7a23b : 0xe58624, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      btnBg.lineStyle(3, 0xfff0c2, 1);
      btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(0, 0, 'START BUILDING', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '22px' : '28px',
        color: '#fffdf5',
        stroke: '#5a2b08',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    btnContainer.add([btnBg, btnLabel]);
    btnContainer.setSize(btnW, btnH);
    btnContainer.setInteractive({ useHandCursor: true });

    btnContainer.on('pointerover', () => {
      drawBtn(true);
      btnContainer.setScale(1.04);
    });
    btnContainer.on('pointerout', () => {
      drawBtn(false);
      btnContainer.setScale(1.0);
    });
    btnContainer.on('pointerdown', () => {
      this.launchLevel(this.getNextLevelId());
    });

    this.uiContainer.add(btnContainer);

    // Compact 5-Level Selector Strip
    const save = this.registry.get('saveData') as SaveData | undefined;
    const cardW = compact ? 78 : 126;
    const cardH = compact ? 56 : 74;
    const gap = compact ? 8 : 14;
    const totalW = LEVELS.length * cardW + (LEVELS.length - 1) * gap;
    const startX = cx - totalW / 2 + cardW / 2;
    const stripY = compact ? h * 0.80 : h * 0.78;
    const shortTopics = ['Conduction', 'Convection', 'Radiation', 'Solar Flare', 'All 3 Modes'];

    LEVELS.forEach((lvl, idx) => {
      const lx = startX + idx * (cardW + gap);
      const stars = save?.starsByLevel[lvl.id] ?? 0;
      const card = this.add.container(lx, stripY);
      const bg = this.add.graphics();
      const borderCol =
        lvl.biome === 'arctic'
          ? 0x76c7f0
          : lvl.biome === 'desert'
          ? 0xf0a648
          : 0x9ce29a;

      const drawCard = (hover: boolean) => {
        bg.clear();
        bg.fillStyle(hover ? 0x263c54 : 0x182636, 0.92);
        bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        bg.lineStyle(2, hover ? 0xffe49c : borderCol, 1);
        bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      };
      drawCard(false);

      const numTxt = this.add
        .text(0, compact ? -13 : -18, `Lv ${lvl.id}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '15px' : '19px',
          color: '#fff4d6',
        })
        .setOrigin(0.5);

      const tagTxt = this.add
        .text(0, compact ? 3 : 2, shortTopics[idx] || lvl.scienceTopic, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: '#b9d8ee',
        })
        .setOrigin(0.5);

      const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      const starTxt = this.add
        .text(0, compact ? 18 : 22, starStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: stars > 0 ? '#ffd24d' : '#536c84',
        })
        .setOrigin(0.5);

      card.add([bg, numTxt, tagTxt, starTxt]);
      card.setSize(cardW, cardH);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => {
        drawCard(true);
        card.setScale(1.05);
      });
      card.on('pointerout', () => {
        drawCard(false);
        card.setScale(1.0);
      });
      card.on('pointerdown', () => {
        this.launchLevel(lvl.id);
      });

      this.uiContainer.add(card);
    });
  }

  private layoutScene(w: number, h: number): void {
    const scaleX = w / this.bg.width;
    const scaleY = h / this.bg.height;
    const cover = Math.max(scaleX, scaleY);
    this.bg.setPosition(w / 2, h / 2).setScale(cover);
    this.dimOverlay.setPosition(w / 2, h / 2).setSize(w, h);

    const compact = h < 480 || w < 720;
    const archScale = Math.min(0.68, (h * (compact ? 0.42 : 0.48)) / 512);
    this.architect
      .setPosition(w * (compact ? 0.12 : 0.16), h * (compact ? 0.94 : 0.92))
      .setScale(archScale)
      .setVisible(w >= 600);

    this.buildUI(w, h);
  }

  private launchLevel(levelId: number): void {
    if (this.starting) return;
    this.starting = true;
    const audio = this.registry.get('audio') as AudioManager | undefined;
    audio?.unlockAndStartBgm();
    audio?.playClick();
    this.scene.start('GameScene', { levelId });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.elapsed += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    // Gentle architect breathing bob
    if (this.architect) {
      this.architect.setAngle(Math.sin(this.elapsed * 1.8) * 1.4);
    }

    this.fxGraphics.clear();
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.side === 'cold') {
        if (m.y > h + 10) {
          m.y = -10;
          m.x = Math.random() * (w * 0.5);
        }
        if (m.x < 0) m.x = w * 0.5;
        if (m.x > w * 0.5) m.x = 0;
        this.fxGraphics.fillStyle(0xdcf4ff, m.alpha);
        this.fxGraphics.fillCircle(m.x, m.y, m.r);
      } else {
        if (m.y < -10) {
          m.y = h + 10;
          m.x = w * 0.5 + Math.random() * (w * 0.5);
        }
        this.fxGraphics.fillStyle(0xffc966, m.alpha * 0.85);
        this.fxGraphics.fillCircle(m.x, m.y, m.r);
      }
    }
  }
}
