import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { soundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#F4F0E8');

    const loadingText = this.add
      .text(width / 2, height / 2, 'Preparing the Gallery...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#3B3630',
      })
      .setOrigin(0.5);

    this.load.on('complete', () => {
      loadingText.destroy();
    });

    this.load.image('gallery_bg', 'assets/backgrounds/gallery_bg.png');
    this.load.image('harbor_bg', 'assets/backgrounds/harbor_bg.png');
    this.load.image('artist_ladder', 'assets/sprites/artist_ladder.png');
    this.load.image('weight_1kg', 'assets/sprites/weight_1kg.png');
    this.load.image('weight_2kg', 'assets/sprites/weight_2kg.png');
    this.load.image('weight_3kg', 'assets/sprites/weight_3kg.png');
    this.load.image('weight_5kg', 'assets/sprites/weight_5kg.png');
  }

  public create(): void {
    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    Promise.all([loadSaveData(), fontsPromise]).then(([save]) => {
      soundManager.setMuted(save.muted, false);
      if (this.scene && this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    });
  }
}
