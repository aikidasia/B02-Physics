import Phaser from 'phaser';
import { audio } from '../audio';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private assetsReady = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(340, width * 0.65);
    const bg = this.add.rectangle(width / 2, height / 2, barW, 18, 0x26221e).setStrokeStyle(2, 0xc98a2c);
    const fill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 14, 0xf59e0b).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 30, 'PRESSURIZING HYDRAULICS...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f5c26b',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      fill.width = Math.max(4, (barW - 4) * val);
    });

    this.load.on('complete', () => {
      bg.destroy();
      fill.destroy();
      label.destroy();
    });

    this.load.image('garage_cutaway', 'assets/backgrounds/garage_cutaway.png');
    this.load.image('mechanic', 'assets/sprites/mechanic.png');
    this.load.image('monster_truck', 'assets/sprites/monster_truck.png');
    this.load.image('armored_loader', 'assets/sprites/armored_loader.png');
    this.load.image('bridge_span', 'assets/sprites/bridge_span.png');
    this.load.image('bridge_arch', 'assets/sprites/bridge_arch.png');
  }

  public create(): void {
    this.fontsReady = false;
    this.assetsReady = true;
    audio.init();

    const finishBoot = () => {
      if (!this.scene.isActive('BootScene')) return;
      this.fontsReady = true;
      if (this.assetsReady && this.fontsReady) {
        this.scene.start('TitleScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 1200)),
      ]).then(finishBoot);
    } else {
      finishBoot();
    }
  }
}
