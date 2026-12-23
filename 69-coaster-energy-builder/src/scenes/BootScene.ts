import Phaser from 'phaser';
import { audioManager } from '../audio';
import { loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  private saveData: SaveData | null = null;

  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x1b88d8);
    const label = this.add
      .text(width / 2, height / 2 - 20, 'Loading Coaster Park...', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '32px',
        color: '#fff8dc',
        stroke: '#3b1d0a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 28, 280, 18, 0x0f4c81).setStrokeStyle(3, 0xffffff);
    const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 28, 4, 12, 0xfbbf24).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, 272 * p);
    });

    this.load.on('complete', () => {
      bg.destroy();
      label.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Backgrounds & terrain
    this.load.image('valley_bg', 'assets/backgrounds/valley_bg.png');
    this.load.image('ferns_mid', 'assets/backgrounds/ferns_mid.png');
    this.load.image('ground_tile', 'assets/backgrounds/ground_tile.png');

    // Sprites
    this.load.image('coaster_car', 'assets/sprites/coaster_car.png');
    this.load.image('coaster_tail', 'assets/sprites/coaster_tail.png');
    this.load.image('designer', 'assets/sprites/designer.png');
    this.load.image('dino_bronto', 'assets/sprites/dino_bronto.png');
    this.load.image('dino_trike', 'assets/sprites/dino_trike.png');
    this.load.image('station_finish', 'assets/sprites/station_finish.png');

    // Animated dino cheer spritesheets (512x512 uniform cells)
    this.load.spritesheet('dino_bronto_cheer', 'assets/sprites/dino_bronto_cheer_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
      endFrame: 26,
    });
    this.load.spritesheet('dino_trike_cheer', 'assets/sprites/dino_trike_cheer_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
      endFrame: 27,
    });
  }

  public create(): void {
    this.createParticleTextures();
    this.createAnimations();

    // Hydrate saved progress & wait briefly for custom fonts before entering GameScene
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))])
        : Promise.resolve();

    Promise.all([loadSaveData(), fontsReady]).then(([save]) => {
      this.saveData = save;
      audioManager.init(save.muted);
      this.scene.start('GameScene', { saveData: this.saveData, showTitle: true });
    });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('particle_puff')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(24, 24, 22);
      g.fillStyle(0xe5e7eb, 0.9);
      g.fillCircle(20, 20, 14);
      g.generateTexture('particle_puff', 48, 48);
      g.destroy();
    }
    if (!this.textures.exists('particle_star')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      const cx = 16;
      const cy = 16;
      const pts: Phaser.Math.Vector2[] = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 15 : 6;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
      }
      g.fillPoints(pts, true);
      g.generateTexture('particle_star', 32, 32);
      g.destroy();
    }
    if (!this.textures.exists('particle_spark')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture('particle_spark', 16, 16);
      g.destroy();
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('bronto_cheer')) {
      this.anims.create({
        key: 'bronto_cheer',
        frames: this.anims.generateFrameNumbers('dino_bronto_cheer', { start: 0, end: 24 }),
        frameRate: 12,
        repeat: 1,
      });
    }
    if (!this.anims.exists('trike_cheer')) {
      this.anims.create({
        key: 'trike_cheer',
        frames: this.anims.generateFrameNumbers('dino_trike_cheer', { start: 0, end: 25 }),
        frameRate: 12,
        repeat: 1,
      });
    }
  }
}
