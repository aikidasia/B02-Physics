import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { audioManager } from '../audio';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  private saveReady = false;
  private fontsReady = false;
  private transitioned = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  public init(): void {
    this.saveReady = false;
    this.fontsReady = false;
    this.transitioned = false;
  }

  public preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('horologist', 'assets/sprites/horologist.png');
    this.load.image('clock_case', 'assets/sprites/clock_case.png');
    this.load.image('gear_large', 'assets/sprites/gear_large.png');
    this.load.image('gear_small', 'assets/sprites/gear_small.png');
    this.load.spritesheet('pendulum_bobs', 'assets/sprites/pendulum_bobs_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#160e08');

    this.add
      .text(width / 2, height / 2, 'Winding the clockwork...', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        color: '#f2d398',
      })
      .setOrigin(0.5);

    loadSaveData()
      .then((save: SaveData) => {
        this.registry.set('saveData', save);
        audioManager.setMuted(save.muted);
        this.saveReady = true;
        this.tryProceed();
      })
      .catch(() => {
        this.saveReady = true;
        this.tryProceed();
      });

    const fontPromise = document.fonts?.ready ?? Promise.resolve();
    Promise.race([fontPromise, new Promise((resolve) => setTimeout(resolve, 600))])
      .then(() => {
        this.fontsReady = true;
        this.tryProceed();
      })
      .catch(() => {
        this.fontsReady = true;
        this.tryProceed();
      });
  }

  private tryProceed(): void {
    if (this.transitioned || !this.saveReady || !this.fontsReady) return;
    this.transitioned = true;
    this.scene.start('TitleScene');
  }
}
