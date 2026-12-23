import Phaser from 'phaser';
import { soundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('starfield_indigo', 'assets/backgrounds/starfield_indigo.png');
    this.load.image('planet_cyan', 'assets/sprites/planet_cyan.png');
    this.load.image('planet_gold', 'assets/sprites/planet_gold.png');
    this.load.image('planet_violet', 'assets/sprites/planet_violet.png');
    this.load.image('moon_ice', 'assets/sprites/moon_ice.png');
    this.load.image('moon_amber', 'assets/sprites/moon_amber.png');
    this.load.image('probe', 'assets/sprites/probe.png');
  }

  public create(): void {
    soundManager.init();
    const launchOrbital = () => {
      this.scene.start('OrbitalScene');
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(launchOrbital).catch(launchOrbital);
    } else {
      launchOrbital();
    }
  }
}
