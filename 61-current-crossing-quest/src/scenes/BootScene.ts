import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(340, width * 0.65);
    const barH = 16;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const bg = this.add.rectangle(cx, cy, barW + 8, barH + 8, 0x3a2315, 0.9)
      .setStrokeStyle(2, 0xc89436);
    const fill = this.add.rectangle(cx - barW * 0.5, cy, 4, barH, 0xf2c864).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      fill.width = Math.max(4, barW * p);
    });
    this.load.on('complete', () => {
      bg.destroy();
      fill.destroy();
    });

    // Backgrounds (power-of-two 1024x1024 seamless watercolor tiles)
    this.load.image('river_water', 'assets/backgrounds/river_water.png');
    this.load.image('bank_grass', 'assets/backgrounds/bank_grass.png');

    // Foreground sprites (transparent cutouts, power-of-two canvases)
    this.load.image('ferry', 'assets/sprites/ferry.png');
    this.load.image('dock_pier', 'assets/sprites/dock_pier.png');
    this.load.image('floating_log', 'assets/sprites/floating_log.png');
    this.load.image('debris_crate', 'assets/sprites/debris_crate.png');
    this.load.image('river_rock', 'assets/sprites/river_rock.png');
    this.load.image('whirlpool', 'assets/sprites/whirlpool.png');

    // Audio
    this.load.audio('bgm_river', 'assets/audio/bgm_river.mp3');
    this.load.audio('sfx_water', 'assets/audio/sfx_water.wav');
    this.load.audio('sfx_engine', 'assets/audio/sfx_engine.wav');
    this.load.audio('sfx_splash_bump', 'assets/audio/sfx_splash_bump.wav');
    this.load.audio('sfx_dock_bell', 'assets/audio/sfx_dock_bell.wav');
    this.load.audio('sfx_low_fuel', 'assets/audio/sfx_low_fuel.wav');
    this.load.audio('sfx_upgrade', 'assets/audio/sfx_upgrade.wav');
    this.load.audio('sfx_fail', 'assets/audio/sfx_fail.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public create(): void {
    this.scene.start('RiverScene');
  }
}
