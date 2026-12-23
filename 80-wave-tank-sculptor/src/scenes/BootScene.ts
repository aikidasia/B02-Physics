import Phaser from 'phaser';
import { audio } from '../audio';
import { platform } from '../platform';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;

    // Subtle loading bar
    const barW = Math.min(340, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 10, 0x0b2c3d);
    const barFill = this.add
      .rectangle(width / 2 - barW / 2, height / 2 + 24, 2, 10, 0x38e8ff)
      .setOrigin(0, 0.5);

    this.add
      .text(width / 2, height / 2 - 14, 'INITIALIZING WAVE TANK LAB...', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#8cf4ff',
      })
      .setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      barFill.width = Math.max(4, barW * v);
    });

    // Raster art assets
    this.load.image('lab_backdrop', 'assets/backgrounds/lab_backdrop.png');
    this.load.image('researcher', 'assets/sprites/researcher.png');
    this.load.image('paddle_wheel', 'assets/sprites/paddle_wheel.png');
    this.load.image('buoy_yellow', 'assets/sprites/buoy_yellow.png');
    this.load.image('hurdle_baffle', 'assets/sprites/hurdle_baffle.png');
    this.load.image('beam_overhead', 'assets/sprites/beam_overhead.png');

    // Audio assets
    this.load.audio('bgm_lab', 'assets/audio/bgm_lab.mp3');
    this.load.audio('sfx_tuning_fork', 'assets/audio/sfx_tuning_fork.wav');
    this.load.audio('sfx_level_win', 'assets/audio/sfx_level_win.wav');
    this.load.audio('sfx_splash', 'assets/audio/sfx_splash.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_gate_ping', 'assets/audio/sfx_gate_ping.wav');
  }

  create(): void {
    // Wait briefly for offline OFL fonts + save data hydration without blocking boot
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((r) => setTimeout(r, 400)),
          ])
        : Promise.resolve();

    void Promise.all([fontsReady, platform.load()]).finally(() => {
      audio.init(this);
      this.scene.start('TitleScene');
    });
  }
}
