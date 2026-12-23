import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { AudioManager } from '../systems/AudioManager';

export class BootScene extends Phaser.Scene {
  private _booted = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  public init(): void {
    this._booted = false;
  }

  public preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x1b1628);
    bg.setOrigin(0.5);

    const barW = Math.min(340, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 14, 0x2c253d).setStrokeStyle(2, 0xffb703);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2 + 24, 2, 10, 0xffb703).setOrigin(0, 0.5);

    const label = this.add
      .text(width / 2, height / 2 - 14, 'LOADING SKYLINE CRANE...', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      barFill.width = Math.max(4, (barW - 4) * v);
    });
    this.load.on('complete', () => {
      label.setText('CALIBRATING WINCH...');
      barBg.setAlpha(0.7);
    });

    // Raster art assets
    this.load.image('skyline_sunset', 'assets/backgrounds/skyline_sunset.png');
    this.load.image('crane_cab', 'assets/sprites/crane_cab.png');
    this.load.image('crane_hook', 'assets/sprites/crane_hook.png');
    this.load.image('girder_steel', 'assets/sprites/girder_steel.png');
    this.load.image('girder_rusted', 'assets/sprites/girder_rusted.png');

    // Audio assets
    this.load.audio('bgm_skyline', 'assets/audio/bgm_skyline.mp3');
    this.load.audio('sfx_hook', 'assets/audio/sfx_hook.wav');
    this.load.audio('sfx_place', 'assets/audio/sfx_place.wav');
    this.load.audio('sfx_breaker_trip', 'assets/audio/sfx_breaker_trip.wav');
    this.load.audio('sfx_brake_slam', 'assets/audio/sfx_brake_slam.wav');
    this.load.audio('sfx_crash', 'assets/audio/sfx_crash.wav');
    this.load.audio('sfx_switch', 'assets/audio/sfx_switch.wav');
    this.load.audio('sfx_shift_clear', 'assets/audio/sfx_shift_clear.wav');
    this.load.audio('sfx_rust_creak', 'assets/audio/sfx_rust_creak.wav');
    this.load.audio('sfx_winch_loop', 'assets/audio/sfx_winch_loop.wav');
  }

  public create(): void {
    if (this._booted) return;
    this._booted = true;

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready,
            new Promise((resolve) => setTimeout(resolve, 600)),
          ])
        : Promise.resolve();

    void Promise.all([fontsReady, loadSaveData()]).then(() => {
      AudioManager.init(this);
      this.scene.start('TitleScene');
    });
  }
}
