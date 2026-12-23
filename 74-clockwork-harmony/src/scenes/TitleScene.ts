import Phaser from 'phaser';
import { audioManager } from '../audio';
import { SaveData } from '../types';
import { DEFAULT_SAVE } from '../platform';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private gearLeft!: Phaser.GameObjects.Image;
  private gearRight!: Phaser.GameObjects.Image;
  private gearSmall!: Phaser.GameObjects.Image;
  private horologist!: Phaser.GameObjects.Image;
  private clockCase!: Phaser.GameObjects.Image;
  private pendulumGfx!: Phaser.GameObjects.Graphics;
  private titleContainer!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnText!: Phaser.GameObjects.Text;
  private startBtnHit!: Phaser.GameObjects.Rectangle;
  private subtitleText!: Phaser.GameObjects.Text;
  private formulaText!: Phaser.GameObjects.Text;
  private titleText!: Phaser.GameObjects.Text;
  private hintText!: Phaser.GameObjects.Text;

  private elapsed = 0;
  private starting = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.elapsed = 0;
    this.starting = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#160e08');

    this.bg = this.add.image(0, 0, 'workshop_bg').setOrigin(0.5);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0x120a05, 0.42).setOrigin(0.5);

    this.gearLeft = this.add.image(0, 0, 'gear_large').setAlpha(0.75);
    this.gearRight = this.add.image(0, 0, 'gear_large').setAlpha(0.68);
    this.gearSmall = this.add.image(0, 0, 'gear_small').setAlpha(0.85);

    this.clockCase = this.add.image(0, 0, 'clock_case').setOrigin(0.5);
    this.pendulumGfx = this.add.graphics();
    this.horologist = this.add.image(0, 0, 'horologist').setOrigin(0.5, 1);

    this.titleContainer = this.add.container(0, 0);

    // Warm dark brass plaque behind title for effortless readability
    const plaque = this.add.graphics();
    plaque.setName('plaque');
    this.titleContainer.add(plaque);

    this.titleText = this.add
      .text(0, -68, 'CLOCKWORK HARMONY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#fbe3a4',
        stroke: '#2a1608',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.formulaText = this.add
      .text(0, -18, 'T = 2π √(L / g)  ·  1.00s CHRONOMETER CALIBRATION', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#e5b869',
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 14, 'Repair antique tower clocks across Earth & off-world colonies', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '19px',
        color: '#f2dfc0',
      })
      .setOrigin(0.5);

    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 74, 'BEGIN REPAIRS', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#231206',
      })
      .setOrigin(0.5);

    this.startBtnHit = this.add
      .rectangle(0, 74, 240, 54, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });

    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches;
    this.hintText = this.add
      .text(0, 120, isTouch ? 'Tap anywhere to enter the workshop' : 'Click or press SPACE to enter the workshop', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#d8be94',
      })
      .setOrigin(0.5);

    this.titleContainer.add([
      this.titleText,
      this.formulaText,
      this.subtitleText,
      this.startBtnBg,
      this.startBtnText,
      this.startBtnHit,
      this.hintText,
    ]);

    this.drawStartButton(false);

    this.startBtnHit.on('pointerover', () => this.drawStartButton(true));
    this.startBtnHit.on('pointerout', () => this.drawStartButton(false));
    this.startBtnHit.on('pointerdown', () => this.launchWorkshop());

    // Also allow tapping anywhere on the title screen to start
    this.input.on('pointerdown', () => this.launchWorkshop());
    this.input.keyboard?.on('keydown-SPACE', () => this.launchWorkshop());
    this.input.keyboard?.on('keydown-ENTER', () => this.launchWorkshop());

    this.layout(this.scale.width, this.scale.height);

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

    this.syncWindowHandle();
  }

  private drawStartButton(hover: boolean): void {
    this.startBtnBg.clear();
    const bw = 246;
    const bh = 54;
    const bx = -bw / 2;
    const by = 74 - bh / 2;
    this.startBtnBg.fillStyle(hover ? 0xffdf85 : 0xe8b954, 1);
    this.startBtnBg.fillRoundedRect(bx, by, bw, bh, 10);
    this.startBtnBg.lineStyle(3, hover ? 0xfff4c4 : 0x7a4c14, 1);
    this.startBtnBg.strokeRoundedRect(bx, by, bw, bh, 10);
  }

  private layout(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const compact = h < 460 || w < 700;

    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(cx, cy).setScale(bgScale);
    this.vignette.setPosition(cx, cy).setSize(w, h);

    // Decorative rotating gears
    const gearScale = Math.min(w, h) / 720;
    this.gearLeft.setPosition(cx - w * 0.28, cy + h * 0.08).setScale(0.65 * gearScale);
    this.gearRight.setPosition(cx + w * 0.30, cy - h * 0.05).setScale(0.58 * gearScale);
    this.gearSmall.setPosition(cx + w * 0.19, cy + h * 0.20).setScale(0.65 * gearScale);

    // Clock case slightly right of center on title, horologist on left
    const caseScale = Math.min((h * 0.78) / 512, (w * 0.36) / 512);
    this.clockCase.setPosition(cx + w * 0.24, cy + h * 0.04).setScale(caseScale);

    const heroScale = Math.min((h * 0.66) / 512, (w * 0.24) / 256);
    this.horologist.setPosition(cx - w * 0.32, cy + h * 0.44).setScale(heroScale);

    // Title plaque centered slightly left-of-center or dead center
    const plaqueScale = compact ? Math.min(0.76, (w - 40) / 580) : Math.min(1.0, (w - 80) / 640);
    this.titleContainer.setPosition(cx, cy).setScale(plaqueScale);

    const plaque = this.titleContainer.getByName('plaque') as Phaser.GameObjects.Graphics | null;
    if (plaque) {
      plaque.clear();
      plaque.fillStyle(0x1c1109, 0.86);
      plaque.fillRoundedRect(-310, -118, 620, 266, 16);
      plaque.lineStyle(3, 0xc8963e, 0.92);
      plaque.strokeRoundedRect(-310, -118, 620, 266, 16);
      plaque.lineStyle(1, 0xf7da8e, 0.45);
      plaque.strokeRoundedRect(-302, -110, 604, 250, 12);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.elapsed += dt;

    this.gearLeft.rotation += dt * 0.35;
    this.gearRight.rotation -= dt * 0.42;
    this.gearSmall.rotation += dt * 0.88;

    // Gentle live swinging pendulum inside the background clock case
    this.pendulumGfx.clear();
    const caseX = this.clockCase.x;
    const caseY = this.clockCase.y;
    const s = this.clockCase.scaleY;
    const pivotY = caseY - 38 * s;
    const rodLen = 148 * s;
    const angle = Math.sin(this.elapsed * Math.PI * 2) * 0.24;
    const bobX = caseX + Math.sin(angle) * rodLen;
    const bobY = pivotY + Math.cos(angle) * rodLen;

    // Subtle golden metronome beam
    const beatPulse = Math.pow(Math.max(0, Math.cos(this.elapsed * Math.PI * 2)), 6);
    this.pendulumGfx.fillStyle(0xffde7a, 0.08 + beatPulse * 0.22);
    this.pendulumGfx.fillRect(caseX - 4 * s, pivotY, 8 * s, 185 * s);

    // Brass rod & bob
    this.pendulumGfx.lineStyle(Math.max(2, 4 * s), 0xe6be68, 1);
    this.pendulumGfx.lineBetween(caseX, pivotY, bobX, bobY);
    this.pendulumGfx.fillStyle(0xf5cb6c, 1);
    this.pendulumGfx.fillCircle(bobX, bobY, 16 * s);
    this.pendulumGfx.lineStyle(2, 0x5c3610, 1);
    this.pendulumGfx.strokeCircle(bobX, bobY, 16 * s);
  }

  private launchWorkshop(): void {
    if (this.starting) return;
    this.starting = true;
    audioManager.unlock();
    audioManager.playSfx('ui_click', 0.65);

    const save = (this.registry.get('saveData') as SaveData | undefined) ?? DEFAULT_SAVE;
    const startIdx = Math.max(0, Math.min(5, (save.unlockedLevel || 1) - 1));
    this.scene.start('ClockScene', { levelIndex: startIdx });
  }

  private syncWindowHandle(): void {
    const save = (this.registry.get('saveData') as SaveData | undefined) ?? DEFAULT_SAVE;
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.score = save.totalScore;
      window.game.startLevel = (idx: number) => {
        if (!this.starting) {
          this.starting = true;
          this.scene.start('ClockScene', { levelIndex: idx });
        }
      };
    }
  }
}
