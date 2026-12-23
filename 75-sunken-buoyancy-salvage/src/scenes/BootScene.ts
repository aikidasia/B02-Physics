import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#06283d');
    const loadingText = this.add
      .text(w / 2, h / 2, 'Preparing Salvage ROV...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '22px',
        color: '#a8e6f0',
      })
      .setOrigin(0.5);

    this.load.image('bg_ocean', 'assets/bg_ocean.png');
    this.load.image('bg_coral_layer', 'assets/bg_coral_layer.png');
    this.load.image('rov', 'assets/sprites/rov.png');
    this.load.image('barge', 'assets/sprites/barge.png');
    this.load.image('artifact_amphora', 'assets/sprites/artifact_amphora.png');
    this.load.image('artifact_chest', 'assets/sprites/artifact_chest.png');
    this.load.image('artifact_statue', 'assets/sprites/artifact_statue.png');
    this.load.image('lift_bag', 'assets/sprites/lift_bag.png');
    this.load.image('thermal_vent', 'assets/sprites/thermal_vent.png');
    this.load.image('coral_snag', 'assets/sprites/coral_snag.png');

    this.load.audio('bgm_underwater', 'assets/audio/bgm_underwater.mp3');
    this.load.audio('sfx_attach', 'assets/audio/sfx_attach.wav');
    this.load.audio('sfx_inflate', 'assets/audio/sfx_inflate.wav');
    this.load.audio('sfx_deflate', 'assets/audio/sfx_deflate.wav');
    this.load.audio('sfx_deliver', 'assets/audio/sfx_deliver.wav');
    this.load.audio('sfx_crash', 'assets/audio/sfx_crash.wav');
    this.load.audio('sfx_snag', 'assets/audio/sfx_snag.wav');
    this.load.audio('sfx_untangle', 'assets/audio/sfx_untangle.wav');
    this.load.audio('sfx_oxygen', 'assets/audio/sfx_oxygen.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');

    this.load.once('complete', () => {
      loadingText.destroy();
    });
  }

  create(): void {
    this.createProceduralTextures();
    this.scene.start('GameScene');
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists('tex_bubble')) {
      const tex = this.textures.createCanvas('tex_bubble', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(11, 11, 2, 16, 16, 14);
        grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        grad.addColorStop(0.45, 'rgba(180, 245, 255, 0.45)');
        grad.addColorStop(0.85, 'rgba(110, 225, 245, 0.25)');
        grad.addColorStop(1, 'rgba(110, 225, 245, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(225, 252, 255, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(16, 16, 12.5, 0, Math.PI * 2);
        ctx.stroke();
        tex.refresh();
      }
    }

    if (!this.textures.exists('tex_glow')) {
      const tex = this.textures.createCanvas('tex_glow', 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 245, 195, 0.9)');
        grad.addColorStop(0.4, 'rgba(255, 210, 120, 0.35)');
        grad.addColorStop(1, 'rgba(255, 210, 120, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        tex.refresh();
      }
    }

    if (!this.textures.exists('tex_debris')) {
      const tex = this.textures.createCanvas('tex_debris', 16, 16);
      if (tex) {
        const ctx = tex.getContext();
        ctx.fillStyle = '#e6c28b';
        ctx.beginPath();
        ctx.moveTo(2, 6);
        ctx.lineTo(13, 2);
        ctx.lineTo(14, 12);
        ctx.lineTo(4, 14);
        ctx.closePath();
        ctx.fill();
        tex.refresh();
      }
    }
  }
}
