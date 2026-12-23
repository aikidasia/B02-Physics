import Phaser from 'phaser';
import { hydrateSave } from '../platform';
import { soundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#1e3a5f');

    const title = this.add
      .text(w / 2, h / 2 - 46, 'FRICTION TERRAIN RALLY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(w / 2, h / 2 + 12, 320, 22, 0x0f172a, 0.85).setStrokeStyle(3, 0x38bdf8);
    const barFill = this.add.rectangle(w / 2 - 156, h / 2 + 12, 0, 14, 0x22c55e).setOrigin(0, 0.5);

    const status = this.add
      .text(w / 2, h / 2 + 44, 'Tuning rover & loading terrains...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = 312 * p;
    });

    this.load.once('complete', () => {
      title.destroy();
      barBg.destroy();
      barFill.destroy();
      status.destroy();
    });

    // Backgrounds (2048x1024 seamless horizontal parallax)
    this.load.image('bg_ice', 'assets/backgrounds/bg_ice.png');
    this.load.image('bg_mud', 'assets/backgrounds/bg_mud.png');
    this.load.image('bg_gravel', 'assets/backgrounds/bg_gravel.png');
    this.load.image('bg_rubber', 'assets/backgrounds/bg_rubber.png');

    // Terrain seamless 1024x1024 surface textures
    this.load.image('tex_ice', 'assets/terrain/tex_ice.png');
    this.load.image('tex_mud', 'assets/terrain/tex_mud.png');
    this.load.image('tex_gravel', 'assets/terrain/tex_gravel.png');
    this.load.image('tex_rubber', 'assets/terrain/tex_rubber.png');

    // Foreground sprites
    this.load.image('mechanic', 'assets/sprites/mechanic.png');
    this.load.image('rover_body', 'assets/sprites/rover_body.png');
    this.load.image('oil_patch', 'assets/sprites/oil_patch.png');
    this.load.image('finish_arch', 'assets/sprites/finish_arch.png');

    // Multi-state spritesheets (2048x512, 512x512 frames)
    this.load.spritesheet('wheels', 'assets/sprites/wheels_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('cargo', 'assets/sprites/cargo_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('bgm_rally', 'assets/audio/bgm_rally.mp3');
    this.load.audio('sfx_swap', 'assets/audio/sfx_swap.wav');
    this.load.audio('sfx_upgrade', 'assets/audio/sfx_upgrade.wav');
    this.load.audio('sfx_oil', 'assets/audio/sfx_oil.wav');
    this.load.audio('sfx_finish', 'assets/audio/sfx_finish.wav');
    this.load.audio('sfx_bounce', 'assets/audio/sfx_bounce.wav');
    this.load.audio('sfx_beep', 'assets/audio/sfx_beep.wav');
    this.load.audio('sfx_go', 'assets/audio/sfx_go.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  async create(): Promise<void> {
    // Wait briefly for offline OFL fonts so Canvas text uses LilitaOne & VarelaRound cleanly
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]);
    } catch {
      // Ignore
    }

    await hydrateSave();
    soundManager.initFromSave();
    this.scene.start('TitleScene');
  }
}
