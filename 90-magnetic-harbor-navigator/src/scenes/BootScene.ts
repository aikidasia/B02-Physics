import Phaser from 'phaser';
import { audio } from '../audio';
import { hydrateSaveAsync } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0e2d3b');

    const barW = Math.min(340, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2, barW, 14, 0x173f52).setStrokeStyle(2, 0xd9a84e);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 10, 0xf2c96b).setOrigin(0, 0.5);

    this.load.on('progress', (v: number) => {
      barFill.width = Math.max(4, (barW - 4) * v);
    });
    this.load.once('complete', () => {
      barBg.destroy();
      barFill.destroy();
    });

    // Backgrounds & Sprites
    this.load.image('harbor_water', 'assets/backgrounds/harbor_water.png');
    this.load.image('tugboat', 'assets/sprites/tugboat.png');
    this.load.image('tugboat_alloy', 'assets/sprites/tugboat_alloy.png');
    this.load.image('bar_magnet', 'assets/sprites/bar_magnet.png');
    this.load.image('dock_pier', 'assets/sprites/dock_pier.png');
    this.load.image('crate_aluminum', 'assets/sprites/crate_aluminum.png');
    this.load.image('crate_plastic', 'assets/sprites/crate_plastic.png');
    this.load.image('buoy_checkpoint', 'assets/sprites/buoy_checkpoint.png');
    this.load.image('lighthouse_dock', 'assets/sprites/lighthouse_dock.png');
    this.load.image('compass_base', 'assets/sprites/compass_base.png');
    this.load.image('bumper', 'assets/sprites/bumper.png');

    // Audio
    this.load.audio('harbor_bgm', 'assets/audio/harbor_bgm.mp3');
    this.load.audio('magnet_rotate', 'assets/audio/magnet_rotate.wav');
    this.load.audio('magnet_flip', 'assets/audio/magnet_flip.wav');
    this.load.audio('spark_chime', 'assets/audio/spark_chime.wav');
    this.load.audio('buoy_spring', 'assets/audio/buoy_spring.wav');
    this.load.audio('bumper_bounce', 'assets/audio/bumper_bounce.wav');
    this.load.audio('crate_clink', 'assets/audio/crate_clink.wav');
    this.load.audio('tide_whoosh', 'assets/audio/tide_whoosh.wav');
    this.load.audio('victory_fanfare', 'assets/audio/victory_fanfare.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  async create(): Promise<void> {
    // Wait briefly for offline OFL fonts + hydrated save data
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((r) => setTimeout(r, 400)),
          ])
        : Promise.resolve();

    await Promise.all([fontsReady, hydrateSaveAsync()]);
    audio.init(this.sound);
    this.scene.start('TitleScene');
  }
}
