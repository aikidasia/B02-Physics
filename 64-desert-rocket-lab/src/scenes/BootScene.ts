import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private assetsLoaded = false;
  private startedNext = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  init(): void {
    this.fontsReady = false;
    this.assetsLoaded = false;
    this.startedNext = false;
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#d8c8a8');

    const title = this.add
      .text(width / 2, height / 2 - 36, 'DESERT ROCKET LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '30px',
        color: '#2c1d11',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 12, 280, 14, 0x2c1d11, 0.25);
    const barFill = this.add
      .rectangle(width / 2 - 138, height / 2 + 12, 4, 10, 0xd94826, 1)
      .setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, Math.floor(276 * p));
    });

    this.load.on('complete', () => {
      title.setText('CALIBRATING SENSORS...');
      barBg.setAlpha(0.35);
    });

    // Backgrounds
    this.load.image('desert_sky', 'assets/backgrounds/desert_sky.png');
    this.load.image('salt_flat_track', 'assets/backgrounds/salt_flat_track.png');

    // Sprites
    this.load.image('rocket_sled', 'assets/sprites/rocket_sled.png');
    this.load.image('rocket_sled_alloy', 'assets/sprites/rocket_sled_alloy.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
    this.load.image('thruster_std', 'assets/sprites/thruster_std.png');
    this.load.image('thruster_high', 'assets/sprites/thruster_high.png');
    this.load.image('cargo_crate', 'assets/sprites/cargo_crate.png');
    this.load.image('sensor_payload', 'assets/sprites/sensor_payload.png');
    this.load.image('sensor_broken', 'assets/sprites/sensor_broken.png');
    this.load.image('dust_devil', 'assets/sprites/dust_devil.png');
    this.load.image('release_lever', 'assets/sprites/release_lever.png');

    // Audio
    this.load.audio('bgm_desert_lab', 'assets/audio/bgm_desert_lab.mp3');
    this.load.audio('sfx_snap', 'assets/audio/sfx_snap.wav');
    this.load.audio('sfx_remove', 'assets/audio/sfx_remove.wav');
    this.load.audio('sfx_lever', 'assets/audio/sfx_lever.wav');
    this.load.audio('sfx_rocket_loop', 'assets/audio/sfx_rocket_loop.wav');
    this.load.audio('sfx_alarm', 'assets/audio/sfx_alarm.wav');
    this.load.audio('sfx_snap_glass', 'assets/audio/sfx_snap_glass.wav');
    this.load.audio('sfx_finish', 'assets/audio/sfx_finish.wav');
    this.load.audio('sfx_dust_devil', 'assets/audio/sfx_dust_devil.wav');
    this.load.audio('sfx_blueprint', 'assets/audio/sfx_blueprint.wav');
    this.load.audio('sfx_fail', 'assets/audio/sfx_fail.wav');

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]).then(() => {
        this.fontsReady = true;
        this.tryStartLab();
      });
    } else {
      this.fontsReady = true;
    }
  }

  create(): void {
    this.assetsLoaded = true;
    this.tryStartLab();
  }

  private tryStartLab(): void {
    if (this.startedNext || !this.assetsLoaded || !this.fontsReady) return;
    this.startedNext = true;
    this.scene.start('LabScene');
  }
}
