import Phaser from 'phaser';
import { soundManager } from '../audio';
import { LEVELS } from '../levels';
import { isCoarsePointer } from '../platform';
import {
  createParchmentButton,
  drawParchmentPanel,
  FONT_BODY,
  FONT_DISPLAY,
  PALETTE,
} from '../ui/ParchmentTheme';

const WORLD_W = 1280;
const WORLD_H = 720;

export class TitleScene extends Phaser.Scene {
  private _starting = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private bgImage!: Phaser.GameObjects.Image;
  private animatedSprites: Phaser.GameObjects.Sprite[] = [];
  private craneStone!: Phaser.GameObjects.Image;
  private craneRope!: Phaser.GameObjects.Graphics;
  private pulleyWheel!: Phaser.GameObjects.Image;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this._starting = false;
    this.animatedSprites = [];
    this.elapsed = 0;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#d8c092');

    // Background fills whole world with bleed
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'castle_keep_bg').setDepth(0);

    // Castle Keep wall on the right
    this.add
      .image(1105, 360, 'castle_keep_wall')
      .setDisplaySize(290, 580)
      .setDepth(2);

    // Decorative timber crane & swaying stone block clearly visible between scroll and keep
    const craneGfx = this.add.graphics().setDepth(3);
    craneGfx.fillStyle(PALETTE.timber, 1);
    craneGfx.lineStyle(3, PALETTE.inkDark, 1);
    craneGfx.fillRect(885, 130, 155, 22);
    craneGfx.strokeRect(885, 130, 155, 22);
    craneGfx.beginPath();
    craneGfx.moveTo(975, 152);
    craneGfx.lineTo(925, 212);
    craneGfx.lineTo(975, 212);
    craneGfx.closePath();
    craneGfx.fillPath();
    craneGfx.strokePath();

    this.pulleyWheel = this.add
      .image(918, 178, 'pulley_wheel')
      .setScale(0.3)
      .setDepth(5);

    this.craneRope = this.add.graphics().setDepth(4);
    this.craneStone = this.add
      .image(918, 365, 'stone_block')
      .setScale(0.42)
      .setDepth(5);

    // Animated medieval builders on the courtyard
    const b1 = this.add
      .sprite(245, 635, 'builder_heave', 0)
      .setOrigin(0.5, 1)
      .setScale(0.56)
      .setDepth(6);
    b1.play('builder_idle_anim');
    this.animatedSprites.push(b1);

    const b2 = this.add
      .sprite(318, 635, 'builder_heave', 0)
      .setOrigin(0.5, 1)
      .setScale(0.54)
      .setDepth(6);
    b2.play('builder_heave_anim');
    this.animatedSprites.push(b2);

    // Master builder with parchment blueprint on the left
    this.add
      .image(148, 505, 'master_builder')
      .setScale(0.86)
      .setDepth(8);

    // Central illuminated-manuscript title scroll (shifted slightly left so crane & stone shine)
    const panelGfx = this.add.graphics().setDepth(10);
    drawParchmentPanel(panelGfx, 250, 92, 600, 326, 16);

    // Decorative corner medallions
    panelGfx.fillStyle(PALETTE.crimson, 1);
    panelGfx.fillCircle(272, 114, 7);
    panelGfx.fillCircle(828, 114, 7);
    panelGfx.fillCircle(272, 396, 7);
    panelGfx.fillCircle(828, 396, 7);

    this.add
      .text(550, 146, 'MEDIEVAL MACHINE KEEP', {
        fontFamily: FONT_DISPLAY,
        fontSize: '44px',
        color: PALETTE.inkHex,
        stroke: '#f6e8c8',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.add
      .text(550, 196, 'Levers • Pulleys • Inclined Planes • Wedges', {
        fontFamily: FONT_BODY,
        fontSize: '20px',
        fontStyle: 'bold',
        color: PALETTE.crimsonHex,
      })
      .setOrigin(0.5)
      .setDepth(11);

    this.add
      .text(
        550,
        244,
        'Multiply your small builder crew’s force with simple machines\nto lift giant stone blocks before the castle foundation settles!',
        {
          fontFamily: FONT_BODY,
          fontSize: '18px',
          color: PALETTE.inkMidHex,
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5)
      .setDepth(11);

    // Primary Start CTA button (wax-seal crimson & gold)
    const playBtn = createParchmentButton(
      this,
      550,
      332,
      250,
      62,
      'START BUILDING',
      () => this.startGame(1),
      {
        fill: PALETTE.crimson,
        hoverFill: PALETTE.crimsonBright,
        textColor: '#fff6e0',
        fontSize: '26px',
        radius: 12,
      }
    );
    playBtn.container.setDepth(12);

    // Subtle pulse tween on CTA
    this.tweens.add({
      targets: playBtn.container,
      scaleX: 1.03,
      scaleY: 1.03,
      duration: 950,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Level quick-select ribbon below scroll
    const ribbonGfx = this.add.graphics().setDepth(10);
    drawParchmentPanel(ribbonGfx, 250, 434, 600, 74, 10, PALETTE.parchmentMid);

    this.add
      .text(550, 452, 'SELECT BLUEPRINT', {
        fontFamily: FONT_DISPLAY,
        fontSize: '14px',
        color: PALETTE.inkMidHex,
      })
      .setOrigin(0.5)
      .setDepth(11);

    const startX = 314;
    const stepX = 118;
    LEVELS.forEach((lvl, idx) => {
      const btn = createParchmentButton(
        this,
        startX + idx * stepX,
        482,
        108,
        34,
        `${lvl.id}. ${lvl.shortTitle.split(': ')[1]}`,
        () => this.startGame(lvl.id),
        {
          fill: PALETTE.parchmentLight,
          hoverFill: PALETTE.goldBright,
          textColor: PALETTE.inkHex,
          fontSize: '14px',
          fontFamily: FONT_BODY,
          radius: 6,
        }
      );
      btn.container.setDepth(12);
    });

    // Control hint at bottom
    const hintStr = isCoarsePointer()
      ? 'Tap & drag machines on the blueprint grid • Tap HEAVE to lift!'
      : 'Drag or click machines on the grid • SPACE to Heave • R to Reset';
    this.add
      .text(600, 684, hintStr, {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fff6e0',
        stroke: '#2b1d12',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Keyboard shortcut to start
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame(1));
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame(1));

    // Expose window.game state for title screen
    this.syncHandle();

    // Responsive camera framing
    this.applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  private applyLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const zoom = Math.min(width / WORLD_W, height / WORLD_H);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);

    // Scale background to always cover the entire visible viewport with zero letterboxing
    const visW = width / zoom;
    const visH = height / zoom;
    const bgScale = Math.max(visW / this.bgImage.width, visH / this.bgImage.height);
    this.bgImage.setScale(bgScale);
  }

  private startGame(levelId: number): void {
    if (this._starting) return;
    this._starting = true;
    soundManager.unlockAndStartBgm();
    soundManager.play('parchment');
    this.scene.start('GameScene', { levelId, score: 0, blueprintsLeft: 2 });
  }

  private syncHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        level: 1,
        score: 0,
        lives: 3,
        timeRemaining: 75,
        ma: 1,
        canLift: false,
        isSimulating: false,
        blueprintsLeft: 2,
        player: { x: 245, y: 635, crewCount: 2 },
      },
      sim: (seconds: number) => {
        this.elapsed += seconds;
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startLevel: (levelId: number) => this.startGame(levelId),
    };
  }

  public update(_time: number, delta: number): void {
    this.elapsed += delta / 1000;
    const swayY = 365 + Math.sin(this.elapsed * 1.6) * 26;
    this.craneStone.setY(swayY);
    this.pulleyWheel.setRotation(Math.sin(this.elapsed * 1.6) * 0.45);

    this.craneRope.clear();
    this.craneRope.lineStyle(4, PALETTE.inkDark, 1);
    this.craneRope.lineBetween(918, 198, 918, swayY - 36);
    this.craneRope.lineStyle(2, PALETTE.rope, 1);
    this.craneRope.lineBetween(918, 198, 918, swayY - 36);
  }
}
