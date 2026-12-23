import Phaser from 'phaser';
import { audio } from '../audio';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Graphics;
  private pipeGfx!: Phaser.GameObjects.Graphics;
  private mechanic!: Phaser.GameObjects.Image;
  private truck!: Phaser.GameObjects.Image;
  private uiContainer!: Phaser.GameObjects.Container;
  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnHit!: Phaser.GameObjects.Zone;
  private startBtnLabel!: Phaser.GameObjects.Text;
  private animTime = 0;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.animTime = 0;
  }

  public create(): void {
    this.starting = false;
    this.animTime = 0;

    if (window.game) {
      window.game.state.screen = 'title';
    }

    this.bg = this.add.image(0, 0, 'garage_cutaway').setOrigin(0.5);
    this.pipeGfx = this.add.graphics();
    this.mechanic = this.add.image(0, 0, 'mechanic').setOrigin(0.5, 1);
    this.truck = this.add.image(0, 0, 'monster_truck').setOrigin(0.5, 1);
    this.vignette = this.add.graphics();

    this.uiContainer = this.add.container(0, 0);
    this.buildTitleUI();

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.onResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
    });

    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());
  }

  private buildTitleUI(): void {
    // Diegetic riveted steel header plate
    const plate = this.add.graphics();
    plate.fillStyle(0x141210, 0.86);
    plate.fillRoundedRect(-310, -148, 620, 296, 10);
    plate.lineStyle(3, 0xd49434, 0.95);
    plate.strokeRoundedRect(-310, -148, 620, 296, 10);
    plate.lineStyle(1, 0x5c4628, 0.8);
    plate.strokeRoundedRect(-302, -140, 604, 280, 6);

    // Corner brass rivets
    const rivets = [
      [-292, -130],
      [292, -130],
      [-292, 130],
      [292, 130],
    ];
    for (const [rx, ry] of rivets) {
      plate.fillStyle(0xd99b38, 1);
      plate.fillCircle(rx, ry, 5);
      plate.fillStyle(0x5a3b10, 1);
      plate.fillCircle(rx + 1, ry + 1, 2);
    }

    const badge = this.add
      .text(0, -112, 'HYDRAULIC HEAVY LIFTER • PASCAL’S PRINCIPLE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f59e0b',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -64, 'PRESSURE LIFT GARAGE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '46px',
        fontStyle: 'bold',
        color: '#fff4dc',
        stroke: '#1a1208',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const formulaPlate = this.add.graphics();
    formulaPlate.fillStyle(0x1f1912, 0.95);
    formulaPlate.fillRoundedRect(-235, -24, 470, 42, 6);
    formulaPlate.lineStyle(2, 0xf59e0b, 0.75);
    formulaPlate.strokeRoundedRect(-235, -24, 470, 42, 6);

    const formulaText = this.add
      .text(0, -3, 'P = F₁ / A₁ = F₂ / A₂   •   F₂ = F₁ × (A₂ / A₁)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        0,
        38,
        'Match input force & cylinder area ratios to lift monster trucks\nand delicate steel bridge spans without overheating!',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '15px',
          color: '#e5ddd0',
          align: 'center',
          lineSpacing: 4,
        }
      )
      .setOrigin(0.5);

    this.startBtnBg = this.add.graphics();
    this.drawStartButton(false);

    this.startBtnLabel = this.add
      .text(0, 102, 'START SHIFT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#1b1307',
      })
      .setOrigin(0.5);

    this.startBtnHit = this.add
      .zone(0, 102, 240, 56)
      .setInteractive({ useHandCursor: true })
      .on('pointerover', () => this.drawStartButton(true))
      .on('pointerout', () => this.drawStartButton(false))
      .on('pointerdown', () => this.startGame());

    this.uiContainer.add([
      plate,
      badge,
      title,
      formulaPlate,
      formulaText,
      desc,
      this.startBtnBg,
      this.startBtnLabel,
      this.startBtnHit,
    ]);
  }

  private drawStartButton(hover: boolean): void {
    this.startBtnBg.clear();
    const fill = hover ? 0xfbbf24 : 0xe09622;
    const border = hover ? 0xfff3c4 : 0xfde68a;
    this.startBtnBg.fillStyle(0x4a2c08, 1);
    this.startBtnBg.fillRoundedRect(-120, 78, 240, 54, 8);
    this.startBtnBg.fillStyle(fill, 1);
    this.startBtnBg.fillRoundedRect(-120, 74, 240, 54, 8);
    this.startBtnBg.lineStyle(2, border, 1);
    this.startBtnBg.strokeRoundedRect(-120, 74, 240, 54, 8);
  }

  private startGame(): void {
    if (this.starting) return;
    this.starting = true;
    audio.unlockAndStartMusic();
    audio.play('lever_clank');
    this.scene.start('GarageScene', { levelIndex: 0, resetRun: true });
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const scaleBg = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(scaleBg);

    const floorY = h * 0.80;
    const spriteScale = Math.min(w / 1280, h / 720);
    this.mechanic.setPosition(w * 0.16, floorY).setScale(0.62 * spriteScale);
    this.truck.setPosition(w * 0.78, floorY).setScale(0.66 * spriteScale);

    // Subtle dark gradient backdrop for crisp title legibility
    this.vignette.clear();
    this.vignette.fillStyle(0x0c0a08, 0.42);
    this.vignette.fillRect(0, 0, w, h);

    const uiScale = Math.min(1, (w - 40) / 640, (h - 40) / 340);
    this.uiContainer.setPosition(w * 0.5, h * 0.46).setScale(uiScale);
  }

  public update(_time: number, delta: number): void {
    this.animTime += delta / 1000;
    const w = this.scale.width;
    const h = this.scale.height;
    const floorY = h * 0.80;

    // Gentle live hydraulic breathing on the monster truck & amber pipe glow
    const liftBob = Math.sin(this.animTime * 1.8) * 8;
    this.truck.y = floorY - 18 + liftBob;

    this.pipeGfx.clear();
    const pipeY = h * 0.89;
    const leftX = w * 0.24;
    const rightX = w * 0.78;
    // Steel pipe housing
    this.pipeGfx.lineStyle(22, 0x2a2622, 1);
    this.pipeGfx.beginPath();
    this.pipeGfx.moveTo(leftX, floorY - 25);
    this.pipeGfx.lineTo(leftX, pipeY);
    this.pipeGfx.lineTo(rightX, pipeY);
    this.pipeGfx.lineTo(rightX, floorY - 25 + liftBob);
    this.pipeGfx.strokePath();

    // Glowing amber oil core
    const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 3.5);
    this.pipeGfx.lineStyle(12, 0xf59e0b, pulse);
    this.pipeGfx.beginPath();
    this.pipeGfx.moveTo(leftX, floorY - 25);
    this.pipeGfx.lineTo(leftX, pipeY);
    this.pipeGfx.lineTo(rightX, pipeY);
    this.pipeGfx.lineTo(rightX, floorY - 25 + liftBob);
    this.pipeGfx.strokePath();

    // Flowing oil bubbles
    this.pipeGfx.fillStyle(0xfef08a, 0.9);
    for (let i = 0; i < 6; i++) {
      const frac = ((this.animTime * 0.22 + i / 6) % 1);
      const bx = leftX + (rightX - leftX) * frac;
      this.pipeGfx.fillCircle(bx, pipeY, 3.5);
    }
  }
}
