import Phaser from 'phaser';
import { soundManager } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const loadingText = this.add
      .text(width * 0.5, height * 0.5, 'INITIALIZING ZERO-G RINK...', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#8ce8ff',
      })
      .setOrigin(0.5);

    this.load.on('complete', () => {
      loadingText.destroy();
    });

    // Background & sprites
    this.load.image('ice_rink_tile', 'assets/backgrounds/ice_rink_tile.png');
    this.load.image('bumper_bot', 'assets/sprites/bumper_bot.png');
    this.load.image('cargo_puck', 'assets/sprites/cargo_puck.png');
    this.load.image('cargo_puck_locked', 'assets/sprites/cargo_puck_locked.png');
    this.load.image('loading_bay', 'assets/sprites/loading_bay.png');
    this.load.image('bumper_pillar', 'assets/sprites/bumper_pillar.png');
    this.load.image('ice_wall_block', 'assets/sprites/ice_wall_block.png');

    // Audio
    this.load.audio('bgm_zero_g', 'assets/audio/bgm_zero_g.mp3');
    this.load.audio('sfx_thruster', 'assets/audio/sfx_thruster.wav');
    this.load.audio('sfx_brake', 'assets/audio/sfx_brake.wav');
    this.load.audio('sfx_bumper', 'assets/audio/sfx_bumper.wav');
    this.load.audio('sfx_wall', 'assets/audio/sfx_wall.wav');
    this.load.audio('sfx_puck_hit', 'assets/audio/sfx_puck_hit.wav');
    this.load.audio('sfx_deliver', 'assets/audio/sfx_deliver.wav');
    this.load.audio('sfx_warning', 'assets/audio/sfx_warning.wav');
    this.load.audio('sfx_too_fast', 'assets/audio/sfx_too_fast.wav');
    this.load.audio('sfx_ui_click', 'assets/audio/sfx_ui_click.wav');
    this.load.audio('sfx_level_clear', 'assets/audio/sfx_level_clear.wav');
    this.load.audio('sfx_fail', 'assets/audio/sfx_fail.wav');
  }

  public create(): void {
    // Create a tiny procedural soft-glow spark texture for thruster plumes & hit bursts
    if (!this.textures.exists('fx_spark')) {
      const tex = this.textures.createCanvas('fx_spark', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
        grad.addColorStop(0.4, 'rgba(130, 240, 255, 0.85)');
        grad.addColorStop(1, 'rgba(0, 180, 255, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    soundManager.init(this);
    this.scene.start('TitleScene');
  }
}
