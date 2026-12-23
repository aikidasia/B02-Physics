import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#2c1b10');

    const barBg = this.add.rectangle(width / 2, height / 2 + 20, 260, 14, 0x4d311d);
    const barFill = this.add
      .rectangle(width / 2 - 128, height / 2 + 20, 4, 10, 0xf2b84b)
      .setOrigin(0, 0.5);

    const loadingText = this.add
      .text(width / 2, height / 2 - 14, 'Opening Attic Workshop...', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '18px',
        color: '#f9ebd2',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 256 * val);
    });
    this.load.on('complete', () => {
      barBg.destroy();
      barFill.destroy();
      loadingText.destroy();
    });

    // Background & sprites
    this.load.image('attic_floor', 'assets/backgrounds/attic_floor.png');
    this.load.image('toymaker', 'assets/sprites/toymaker.png');
    this.load.image('crate', 'assets/sprites/crate.png');
    this.load.image('delivery_pad', 'assets/sprites/delivery_pad.png');
    this.load.image('spring_bumper', 'assets/sprites/spring_bumper.png');
    this.load.image('wind_fan', 'assets/sprites/wind_fan.png');
    this.load.image('pull_magnet', 'assets/sprites/pull_magnet.png');
    this.load.image('angled_ramp', 'assets/sprites/angled_ramp.png');
    this.load.image('launch_slope', 'assets/sprites/launch_slope.png');
    this.load.image('domino', 'assets/sprites/domino.png');
    this.load.image('cog', 'assets/sprites/cog.png');

    // Audio
    this.load.audio('workshop_bgm', 'assets/audio/workshop_bgm.mp3');
    this.load.audio('wood_clack', 'assets/audio/wood_clack.wav');
    this.load.audio('spring_boing', 'assets/audio/spring_boing.wav');
    this.load.audio('wind_whoosh', 'assets/audio/wind_whoosh.wav');
    this.load.audio('magnet_hum', 'assets/audio/magnet_hum.wav');
    this.load.audio('ramp_launch', 'assets/audio/ramp_launch.wav');
    this.load.audio('domino_clatter', 'assets/audio/domino_clatter.wav');
    this.load.audio('music_box_chime', 'assets/audio/music_box_chime.wav');
    this.load.audio('level_fanfare', 'assets/audio/level_fanfare.wav');
    this.load.audio('chalk_draw', 'assets/audio/chalk_draw.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  create(): void {
    // Load fonts + save data asynchronously without hanging
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([
      Promise.race([fontsReady, new Promise((r) => setTimeout(r, 800))]),
      loadSaveData(),
    ]).then(([, save]) => {
      const saveData = save as SaveData;
      this.registry.set('saveData', saveData);
      this.scene.start('TitleScene');
    });
  }
}
