import Phaser from 'phaser';
import { audio } from '../audio';
import { LEVELS } from '../levels';
import { hideTouchGamepad } from '../platform';
import { SaveData } from '../types';

interface DemoBody {
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  mass: number;
  color: number;
  isMagnetic: boolean;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

export class TitleScene extends Phaser.Scene {
  private floorTile!: Phaser.GameObjects.TileSprite;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private demoBodies: DemoBody[] = [];
  private shockwaves: Shockwave[] = [];
  private starting = false;

  // UI refs for responsive layout
  private backdropPlate!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private formulaBadge!: Phaser.GameObjects.Text;
  private startBtn!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private levelBtns: Phaser.GameObjects.Container[] = [];
  private hintText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.demoBodies = [];
    this.shockwaves = [];
    this.levelBtns = [];
  }

  public create(): void {
    hideTouchGamepad();
    const w = this.scale.width;
    const h = this.scale.height;

    this.floorTile = this.add.tileSprite(0, 0, w, h, 'warehouse_floor').setOrigin(0, 0);
    this.floorTile.setTint(0x9bb2c9);

    this.fxGraphics = this.add.graphics().setDepth(5);

    // Live animated warehouse bumper-bot demo in background
    this.spawnDemoBots(w, h);

    // UI overlay container
    this.uiContainer = this.add.container(0, 0).setDepth(20);
    this.backdropPlate = this.add.graphics();
    this.uiContainer.add(this.backdropPlate);

    this.titleText = this.add
      .text(0, 0, 'BUMPER BOT COLLISIONS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#e8f9ff',
        stroke: '#06131f',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'FACTORY MOMENTUM CALIBRATION  •  ELASTIC & MAGNETIC PHYSICS', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#4de8ff',
      })
      .setOrigin(0.5);

    this.formulaBadge = this.add
      .text(0, 0, 'p = m₁v₁ + m₂v₂   |   v_cm = (m₁v₁ + m₂v₂) / (m₁ + m₂)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#ffd166',
        backgroundColor: '#0b1624cc',
        padding: { left: 12, right: 12, top: 6, bottom: 6 },
      })
      .setOrigin(0.5);

    // Primary Start CTA button
    this.startBtn = this.add.container(0, 0);
    this.startBtnBg = this.add.graphics();
    const startLabel = this.add
      .text(0, 0, 'START CALIBRATION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#06131f',
      })
      .setOrigin(0.5);
    this.startBtn.add([this.startBtnBg, startLabel]);
    this.drawStartButton(false);

    const hitW = 280;
    const hitH = 56;
    this.startBtn.setInteractive(
      new Phaser.Geom.Rectangle(-hitW / 2, -hitH / 2, hitW, hitH),
      Phaser.Geom.Rectangle.Contains
    );
    this.startBtn.on('pointerover', () => {
      this.drawStartButton(true);
      this.input.setDefaultCursor('pointer');
    });
    this.startBtn.on('pointerout', () => {
      this.drawStartButton(false);
      this.input.setDefaultCursor('default');
    });
    this.startBtn.on('pointerdown', () => {
      audio.unlock();
      audio.play('ui_click');
      this.startGame(0);
    });

    // Level quick-select chips
    const save = this.registry.get('saveData') as SaveData | undefined;
    const completed = new Set(save?.completedLevels ?? []);
    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const chip = this.add.container(0, 0);
      const chipBg = this.add.graphics();
      const isDone = completed.has(lvl.id);
      const drawChip = (hover: boolean) => {
        chipBg.clear();
        chipBg.fillStyle(hover ? 0x16324d : 0x0c1929, 0.92);
        chipBg.lineStyle(2, isDone ? 0x2ef29b : hover ? 0x35e8ff : 0x2c4b6e, 1);
        chipBg.fillRoundedRect(-44, -22, 88, 44, 8);
        chipBg.strokeRoundedRect(-44, -22, 88, 44, 8);
      };
      drawChip(false);
      const txt = this.add
        .text(0, 0, isDone ? `LVL ${lvl.id} ✓` : `LVL ${lvl.id}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '13px',
          fontStyle: 'bold',
          color: isDone ? '#2ef29b' : '#cde6ff',
        })
        .setOrigin(0.5);
      chip.add([chipBg, txt]);
      chip.setInteractive(
        new Phaser.Geom.Rectangle(-44, -22, 88, 44),
        Phaser.Geom.Rectangle.Contains
      );
      chip.on('pointerover', () => {
        drawChip(true);
        this.input.setDefaultCursor('pointer');
      });
      chip.on('pointerout', () => {
        drawChip(false);
        this.input.setDefaultCursor('default');
      });
      chip.on('pointerdown', () => {
        audio.unlock();
        audio.play('ui_click');
        this.startGame(i);
      });
      this.levelBtns.push(chip);
      this.uiContainer.add(chip);
    }

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    this.hintText = this.add
      .text(
        0,
        0,
        isTouch
          ? 'Drag from bot to set velocity vector • Tap LAUNCH to fire'
          : 'Drag from bot to aim velocity vector • SPACE to launch • 1/2 switch bumper mode',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '14px',
          color: '#9ec4e6',
        }
      )
      .setOrigin(0.5);

    this.uiContainer.add([
      this.titleText,
      this.subtitleText,
      this.formulaBadge,
      this.startBtn,
      this.hintText,
    ]);

    this.layout(w, h);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard start
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        audio.unlock();
        audio.play('ui_click');
        this.startGame(0);
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
      this.input.setDefaultCursor('default');
    });

    this.registerGameHandle();
  }

  private drawStartButton(hover: boolean): void {
    this.startBtnBg.clear();
    const w = 280;
    const h = 56;
    this.startBtnBg.fillStyle(hover ? 0x6ef6ff : 0x29e3ff, 1);
    this.startBtnBg.lineStyle(3, 0xe8fdff, hover ? 1 : 0.7);
    this.startBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.startBtnBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private spawnDemoBots(w: number, h: number): void {
    const configs = [
      { key: 'bot_elastic', x: w * 0.2, y: h * 0.28, vx: 130, vy: 55, r: 30, m: 2, color: 0x29e3ff, mag: false },
      { key: 'bot_magnetic', x: w * 0.8, y: h * 0.3, vx: -115, vy: 65, r: 30, m: 3, color: 0xe64cff, mag: true },
      { key: 'crate_target', x: w * 0.32, y: h * 0.75, vx: 90, vy: -80, r: 28, m: 2, color: 0xffa630, mag: false },
      { key: 'bot_relay', x: w * 0.72, y: h * 0.74, vx: -95, vy: -60, r: 28, m: 2, color: 0x62ff66, mag: false },
    ];
    for (const c of configs) {
      const sp = this.add.image(c.x, c.y, c.key).setDepth(10);
      sp.setDisplaySize(c.r * 2.1, c.r * 2.1);
      this.demoBodies.push({
        sprite: sp,
        x: c.x,
        y: c.y,
        vx: c.vx,
        vy: c.vy,
        radius: c.r,
        mass: c.m,
        color: c.color,
        isMagnetic: c.mag,
      });
    }
  }

  private layout(w: number, h: number): void {
    this.floorTile.setSize(w, h);
    const compact = h < 450 || w < 640;
    const cx = w / 2;
    const cy = h / 2;

    const panelW = Math.min(w - 32, compact ? 620 : 680);
    const panelH = Math.min(h - 24, compact ? 310 : 380);

    this.backdropPlate.clear();
    this.backdropPlate.fillStyle(0x07111e, 0.84);
    this.backdropPlate.lineStyle(2, 0x29e3ff, 0.65);
    this.backdropPlate.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    this.backdropPlate.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);

    // Subtle corner accent ticks
    this.backdropPlate.lineStyle(3, 0xffa630, 0.9);
    const lx = cx - panelW / 2;
    const rx = cx + panelW / 2;
    const ty = cy - panelH / 2;
    const by = cy + panelH / 2;
    this.backdropPlate.lineBetween(lx + 12, ty + 12, lx + 34, ty + 12);
    this.backdropPlate.lineBetween(rx - 34, ty + 12, rx - 12, ty + 12);
    this.backdropPlate.lineBetween(lx + 12, by - 12, lx + 34, by - 12);
    this.backdropPlate.lineBetween(rx - 34, by - 12, rx - 12, by - 12);

    this.titleText.setFontSize(compact ? '30px' : w < 860 ? '38px' : '46px');
    this.titleText.setPosition(cx, cy - panelH * 0.31);

    this.subtitleText.setFontSize(compact ? '12px' : '15px');
    this.subtitleText.setPosition(cx, cy - panelH * 0.16);

    this.formulaBadge.setFontSize(compact ? '11px' : '13px');
    this.formulaBadge.setPosition(cx, cy - panelH * 0.04);

    this.startBtn.setPosition(cx, cy + panelH * 0.14);
    this.startBtn.setScale(compact ? 0.88 : 1);

    const spacing = compact ? 92 : 102;
    const startX = cx - ((this.levelBtns.length - 1) * spacing) / 2;
    const chipY = cy + panelH * 0.34;
    for (let i = 0; i < this.levelBtns.length; i++) {
      this.levelBtns[i].setPosition(startX + i * spacing, chipY);
      this.levelBtns[i].setScale(compact ? 0.88 : 1);
    }

    this.hintText.setFontSize(compact ? '12px' : '14px');
    this.hintText.setPosition(cx, cy + panelH * 0.45);
  }

  private startGame(levelIndex: number): void {
    if (this.starting) return;
    this.starting = true;
    this.scene.start('GameScene', { levelIndex });
  }

  private stepDemo(dt: number): void {
    const w = this.scale.width;
    const h = this.scale.height;

    for (const b of this.demoBodies) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.x - b.radius < 12) {
        b.x = 12 + b.radius;
        b.vx = Math.abs(b.vx);
      } else if (b.x + b.radius > w - 12) {
        b.x = w - 12 - b.radius;
        b.vx = -Math.abs(b.vx);
      }
      if (b.y - b.radius < 12) {
        b.y = 12 + b.radius;
        b.vy = Math.abs(b.vy);
      } else if (b.y + b.radius > h - 12) {
        b.y = h - 12 - b.radius;
        b.vy = -Math.abs(b.vy);
      }
      b.sprite.setPosition(b.x, b.y);
      const ang = Math.atan2(b.vy, b.vx);
      b.sprite.setRotation(b.isMagnetic ? ang + Math.PI / 2 : ang);
    }

    // Elastic collisions between demo bots
    for (let i = 0; i < this.demoBodies.length; i++) {
      for (let j = i + 1; j < this.demoBodies.length; j++) {
        const a = this.demoBodies[i];
        const b = this.demoBodies[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minD = a.radius + b.radius;
        if (dist < minD) {
          const nx = dx / dist;
          const ny = dy / dist;
          const pen = (minD - dist) * 0.5;
          a.x -= nx * pen;
          a.y -= ny * pen;
          b.x += nx * pen;
          b.y += ny * pen;
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vn = rvx * nx + rvy * ny;
          if (vn < 0) {
            const jImp = (-2 * vn) / (1 / a.mass + 1 / b.mass);
            a.vx -= (jImp * nx) / a.mass;
            a.vy -= (jImp * ny) / a.mass;
            b.vx += (jImp * nx) / b.mass;
            b.vy += (jImp * ny) / b.mass;
            this.shockwaves.push({
              x: a.x + nx * a.radius,
              y: a.y + ny * a.radius,
              radius: 10,
              maxRadius: 110,
              color: a.isMagnetic || b.isMagnetic ? 0xe64cff : 0x29e3ff,
              alpha: 0.9,
            });
          }
        }
      }
    }

    // Draw velocity vectors and shockwaves
    this.fxGraphics.clear();
    for (const b of this.demoBodies) {
      const ex = b.x + b.vx * 0.42;
      const ey = b.y + b.vy * 0.42;
      this.fxGraphics.lineStyle(2.5, b.color, 0.75);
      this.fxGraphics.lineBetween(b.x, b.y, ex, ey);
      const ang = Math.atan2(b.vy, b.vx);
      this.fxGraphics.lineBetween(
        ex,
        ey,
        ex - Math.cos(ang - 0.45) * 9,
        ey - Math.sin(ang - 0.45) * 9
      );
      this.fxGraphics.lineBetween(
        ex,
        ey,
        ex - Math.cos(ang + 0.45) * 9,
        ey - Math.sin(ang + 0.45) * 9
      );
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += 190 * dt;
      sw.alpha = Math.max(0, 1 - sw.radius / sw.maxRadius);
      if (sw.alpha <= 0.02) {
        this.shockwaves.splice(i, 1);
      } else {
        this.fxGraphics.lineStyle(3, sw.color, sw.alpha);
        this.fxGraphics.strokeCircle(sw.x, sw.y, sw.radius);
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepDemo(dt);
  }

  private registerGameHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 3,
        level: 1,
        totalLevels: LEVELS.length,
        phase: 'aiming',
        mode: 'elastic',
        treads: false,
        shotsLeft: 3,
        cratesCollected: 0,
        totalCrates: 1,
        totalMomentum: 0,
        totalKE: 0,
        player: null,
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) this.stepDemo(1 / 60);
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      loadLevel: (idx: number) => this.startGame(Math.max(0, Math.min(LEVELS.length - 1, idx))),
    };
  }
}
