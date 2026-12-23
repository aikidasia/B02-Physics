import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('shaft_bg', 'assets/backgrounds/shaft_bg.png');
    this.load.image('cargo_sled', 'assets/sprites/cargo_sled.png');
    this.load.image('catapult_base', 'assets/sprites/catapult_base.png');
    this.load.image('elevator_platform', 'assets/sprites/elevator_platform.png');
    this.load.image('steam_vent', 'assets/sprites/steam_vent.png');
  }

  public create(): void {
    // Generate crisp procedural glow/spark and soft steam textures once
    if (!this.textures.exists('particle_glow')) {
      const tex = this.textures.createCanvas('particle_glow', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,0.75)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    if (!this.textures.exists('particle_steam')) {
      const tex = this.textures.createCanvas('particle_steam', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(226,242,250,0.85)');
        grad.addColorStop(0.55, 'rgba(180,210,226,0.42)');
        grad.addColorStop(1, 'rgba(148,185,204,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    this.scene.start('LaunchScene');
  }
}
