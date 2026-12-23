import Phaser from 'phaser';
import { soundManager } from '../audio';
import { getSaveData, isTouchDevice } from '../platform';
import { GameStateSnapshot } from '../types';

interface DemoActor {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  radius: number;
  trail: { x: number; y: number; age: number }[];
  color: number;
}

export class TitleScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private rinkGfx!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private uiContainer!: Phaser.GameObjects.Container;
  private demoActors: DemoActor[] = [];
  private demoBumpers: { sprite: Phaser.GameObjects.Image; x: number; y: number; r: number }[] = [];
  private starting = false;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private briefPlate!: Phaser.GameObjects.Graphics;
  private briefText!: Phaser.GameObjects.Text;
  private controlHintText!: Phaser.GameObjects.Text;
  private bestScoreText!: Phaser.GameObjects.Text;
  private launchBtn!: Phaser.GameObjects.Container;
  private launchBg!: Phaser.GameObjects.Graphics;
  private launchLabel!: Phaser.GameObjects.Text;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.demoActors = [];
    this.demoBumpers = [];
  }

  public create(): void {
    const { width, height } = this.scale;

    // Animated gleaming ice rink backdrop
    this.bgTile = this.add
      .tileSprite(0, 0, width, height, 'ice_rink_tile')
      .setOrigin(0, 0)
      .setTint(0x7ba4c0)
      .setTileScale(0.5, 0.5);

    this.rinkGfx = this.add.graphics();
    this.trailGfx = this.add.graphics();

    // Live ambient zero-G demo actors gliding & bouncing in the background
    const cx = width * 0.5;
    const cy = height * 0.5;
    const bumperCoords = [
      { x: cx - Math.min(340, width * 0.3), y: cy - Math.min(160, height * 0.24) },
      { x: cx + Math.min(340, width * 0.3), y: cy + Math.min(160, height * 0.24) },
      { x: cx + Math.min(320, width * 0.28), y: cy - Math.min(150, height * 0.22) },
      { x: cx - Math.min(320, width * 0.28), y: cy + Math.min(150, height * 0.22) },
    ];
    for (const b of bumperCoords) {
      const sp = this.add.image(b.x, b.y, 'bumper_pillar').setDisplaySize(54, 54).setAlpha(0.85);
      this.demoBumpers.push({ sprite: sp, x: b.x, y: b.y, r: 27 });
    }

    const botSp = this.add.image(cx - 180, cy - 40, 'bumper_bot').setDisplaySize(50, 50);
    const puck1 = this.add.image(cx + 160, cy + 50, 'cargo_puck').setDisplaySize(44, 44);
    const puck2 = this.add.image(cx - 80, cy + 120, 'cargo_puck_locked').setDisplaySize(44, 44);
    this.demoActors = [
      { sprite: botSp, vx: 135, vy: 82, radius: 25, trail: [], color: 0x38e8ff },
      { sprite: puck1, vx: -115, vy: 95, radius: 22, trail: [], color: 0xffb838 },
      { sprite: puck2, vx: 98, vy: -118, radius: 22, trail: [], color: 0x38ffaa },
    ];

    // Frosted sci-fi UI overlay (in-canvas, zero generic web chrome)
    this.uiContainer = this.add.container(0, 0).setDepth(20);

    this.briefPlate = this.add.graphics();
    this.uiContainer.add(this.briefPlate);

    this.titleText = this.add
      .text(0, 0, 'ZERO G SLAPSHOT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '54px',
        fontStyle: 'bold',
        color: '#e8fbff',
        stroke: '#062036',
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 4, color: '#00c8ff', blur: 18, fill: true },
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, "NEWTON'S FIRST LAW  ·  INERTIA & REFERENCE FRAMES", {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#6ce8ff',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.briefText = this.add
      .text(
        0,
        0,
        'Zero friction. Objects in motion glide forever.\nTap directional thrusters to nudge cargo pucks, then fire equal & opposite pulses to brake inside each loading bay.',
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '16px',
          color: '#d4f1ff',
          align: 'center',
          wordWrap: { width: 520 },
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5);

    const hintCopy = isTouchDevice()
      ? 'TAP ARENA OR THRUSTER PAD TO PULSE  ·  TAP BRAKE TO STOP'
      : 'WASD / ARROWS: PULSE THRUST  ·  SPACE: RETRO-BRAKE  ·  CLICK: VECTOR PULSE';

    this.controlHintText = this.add
      .text(0, 0, hintCopy, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#88d4ee',
        align: 'center',
      })
      .setOrigin(0.5);

    const save = getSaveData();
    const bestLabel =
      save.highScore > 0
        ? `HIGH SCORE: ${save.highScore}   ·   BEST SECTOR: ${save.bestSector}/6`
        : '6 ZERO-G CRYO SECTORS   ·   BETWEEN-ROUND UPGRADES';

    this.bestScoreText = this.add
      .text(0, 0, bestLabel, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    // Tactile Launch CTA button
    this.launchBtn = this.add.container(0, 0);
    this.launchBg = this.add.graphics();
    this.launchLabel = this.add
      .text(0, 0, 'LAUNCH RINK', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#06192a',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    this.launchBtn.add([this.launchBg, this.launchLabel]);
    this.launchBtn.setSize(240, 58);
    this.launchBtn.setInteractive({ useHandCursor: true });

    this.drawLaunchButton(false);

    this.launchBtn.on('pointerover', () => {
      this.drawLaunchButton(true);
      this.launchBtn.setScale(1.04);
    });
    this.launchBtn.on('pointerout', () => {
      this.drawLaunchButton(false);
      this.launchBtn.setScale(1.0);
    });
    this.launchBtn.on('pointerdown', () => {
      this.launchGame();
    });

    this.uiContainer.add([
      this.titleText,
      this.subtitleText,
      this.briefText,
      this.launchBtn,
      this.controlHintText,
      this.bestScoreText,
    ]);

    // Also accept keyboard Space / Enter to start immediately
    this.input.keyboard?.on('keydown-SPACE', () => this.launchGame());
    this.input.keyboard?.on('keydown-ENTER', () => this.launchGame());

    this.layout(width, height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.publishHandle();
  }

  private drawLaunchButton(hovered: boolean): void {
    this.launchBg.clear();
    const w = 240;
    const h = 58;
    const fill = hovered ? 0x7ef2ff : 0x38dcf7;
    const border = hovered ? 0xffffff : 0xb8f6ff;
    this.launchBg.fillStyle(fill, 1);
    this.launchBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    this.launchBg.lineStyle(3, border, 1);
    this.launchBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
  }

  private layout(width: number, height: number): void {
    this.bgTile.setSize(width, height);

    // Draw subtle rink markings
    this.rinkGfx.clear();
    this.rinkGfx.lineStyle(4, 0x1e6091, 0.35);
    this.rinkGfx.lineBetween(width * 0.5, 0, width * 0.5, height);
    this.rinkGfx.lineStyle(3, 0x38d9f5, 0.28);
    this.rinkGfx.strokeCircle(width * 0.5, height * 0.5, Math.min(width, height) * 0.22);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const compact = height < 460 || width < 760;

    // Dark frosted center backdrop plate so typography has sharp contrast over the ice
    const plateW = Math.min(width - 40, compact ? 580 : 680);
    const plateH = Math.min(height - 32, compact ? 316 : 396);
    this.briefPlate.clear();
    this.briefPlate.fillStyle(0x061526, 0.86);
    this.briefPlate.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 18);
    this.briefPlate.lineStyle(2, 0x38d9f5, 0.78);
    this.briefPlate.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 18);

    const titleSize = compact ? 36 : 52;
    this.titleText.setFontSize(`${titleSize}px`).setPosition(cx, cy - plateH * 0.31);
    this.subtitleText
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(cx, cy - plateH * 0.17);
    this.briefText
      .setFontSize(compact ? '14px' : '16px')
      .setWordWrapWidth(plateW - 64)
      .setPosition(cx, cy - plateH * 0.01);

    this.launchBtn.setPosition(cx, cy + plateH * 0.2);
    this.controlHintText
      .setFontSize(compact ? '11px' : '12px')
      .setWordWrapWidth(plateW - 44)
      .setPosition(cx, cy + plateH * 0.36);
    this.bestScoreText
      .setFontSize(compact ? '11px' : '13px')
      .setPosition(cx, cy + plateH * 0.44);
  }

  public launchGame(): void {
    if (this.starting) return;
    this.starting = true;
    soundManager.unlockAndStartBgm(this);
    soundManager.playSfx(this, 'sfx_ui_click', 0.7);
    this.scene.start('GameScene', { levelIndex: 0 });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    const { width, height } = this.scale;

    this.trailGfx.clear();

    for (const actor of this.demoActors) {
      actor.sprite.x += actor.vx * dt;
      actor.sprite.y += actor.vy * dt;

      if (actor.sprite.x < actor.radius + 10) {
        actor.sprite.x = actor.radius + 10;
        actor.vx = Math.abs(actor.vx);
      } else if (actor.sprite.x > width - actor.radius - 10) {
        actor.sprite.x = width - actor.radius - 10;
        actor.vx = -Math.abs(actor.vx);
      }
      if (actor.sprite.y < actor.radius + 10) {
        actor.sprite.y = actor.radius + 10;
        actor.vy = Math.abs(actor.vy);
      } else if (actor.sprite.y > height - actor.radius - 10) {
        actor.sprite.y = height - actor.radius - 10;
        actor.vy = -Math.abs(actor.vy);
      }

      for (const b of this.demoBumpers) {
        const dx = actor.sprite.x - b.x;
        const dy = actor.sprite.y - b.y;
        const minDist = actor.radius + b.r;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 0.001) {
          const nx = dx / dist;
          const ny = dy / dist;
          actor.sprite.x = b.x + nx * minDist;
          actor.sprite.y = b.y + ny * minDist;
          const vn = actor.vx * nx + actor.vy * ny;
          if (vn < 0) {
            actor.vx -= 2 * vn * nx;
            actor.vy -= 2 * vn * ny;
          }
        }
      }

      actor.sprite.rotation = Math.atan2(actor.vy, actor.vx) + Math.PI / 2;

      for (let i = actor.trail.length - 1; i >= 0; i--) {
        actor.trail[i].age += dt;
        if (actor.trail[i].age > 0.7) actor.trail.splice(i, 1);
      }
      actor.trail.push({ x: actor.sprite.x, y: actor.sprite.y, age: 0 });
      if (actor.trail.length > 24) actor.trail.shift();

      for (let i = 1; i < actor.trail.length; i++) {
        const prev = actor.trail[i - 1];
        const curr = actor.trail[i];
        const alpha = Math.max(0, 1 - curr.age / 0.7) * 0.5;
        this.trailGfx.lineStyle(5 * (i / actor.trail.length), actor.color, alpha);
        this.trailGfx.lineBetween(prev.x, prev.y, curr.x, curr.y);
      }
    }
  }

  private publishHandle(): void {
    const save = getSaveData();
    const snapshot: GameStateSnapshot = {
      screen: 'title',
      level: 1,
      totalLevels: 6,
      score: 0,
      highScore: save.highScore,
      lives: 1,
      timeLeft: 55,
      scrambleActive: false,
      pucksDelivered: 0,
      pucksTotal: 1,
      pulsesUsed: 0,
      player: { x: 0, y: 0, vx: 0, vy: 0, speed: 0, angle: 0 },
      upgrades: { gyros: 0, stabilizers: 0, nozzles: 0 },
    };
    window.game = {
      state: snapshot,
      sim: () => {},
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startGame: () => this.launchGame(),
    };
  }
}
