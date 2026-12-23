import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(360, width * 0.65);
    const barH = 22;
    const cx = width / 2;
    const cy = height / 2;

    this.add.rectangle(cx, cy, width, height, 0x0d1629);
    const title = this.add
      .text(cx, cy - 48, 'NET FORCE ARENA', {
        fontFamily: 'Bangers, sans-serif',
        fontSize: '42px',
        color: '#ffe033',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const frame = this.add.rectangle(cx, cy + 12, barW + 8, barH + 8, 0x000000).setStrokeStyle(3, 0x38d9ff);
    const fill = this.add.rectangle(cx - barW / 2, cy + 12, 4, barH, 0xffe033).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      fill.width = Math.max(4, barW * val);
    });
    this.load.once('complete', () => {
      title.destroy();
      frame.destroy();
      fill.destroy();
    });

    // Background
    this.load.image('arena_bg', 'assets/backgrounds/arena_bg.png');

    // Static base sprites
    this.load.image('coach', 'assets/sprites/coach.png');
    this.load.image('bot_10n', 'assets/sprites/bot_10n.png');
    this.load.image('bot_20n', 'assets/sprites/bot_20n.png');
    this.load.image('bot_30n', 'assets/sprites/bot_30n.png');
    this.load.image('bot_50n', 'assets/sprites/bot_50n.png');
    this.load.image('knot_emblem', 'assets/sprites/knot_emblem.png');

    // Animated spritesheets
    this.load.spritesheet('coach_whistle_sheet', 'assets/sprites/coach_whistle_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bot_10n_pull_sheet', 'assets/sprites/bot_10n_pull_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bot_20n_pull_sheet', 'assets/sprites/bot_20n_pull_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bot_30n_pull_sheet', 'assets/sprites/bot_30n_pull_anim_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('bot_50n_pull_sheet', 'assets/sprites/bot_50n_pull_anim_2x2.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('bgm_arena', 'assets/audio/bgm_arena.mp3');
    this.load.audio('sfx_whistle', 'assets/audio/sfx_whistle.wav');
    this.load.audio('sfx_deploy', 'assets/audio/sfx_deploy.wav');
    this.load.audio('sfx_remove', 'assets/audio/sfx_remove.wav');
    this.load.audio('sfx_creak', 'assets/audio/sfx_creak.wav');
    this.load.audio('sfx_snap', 'assets/audio/sfx_snap.wav');
    this.load.audio('sfx_turbo', 'assets/audio/sfx_turbo.wav');
    this.load.audio('sfx_shockwave', 'assets/audio/sfx_shockwave.wav');
    this.load.audio('sfx_win', 'assets/audio/sfx_win.wav');
    this.load.audio('sfx_lose', 'assets/audio/sfx_lose.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  public create(): void {
    this.createAnimations();

    // Ensure custom web fonts are ready before rendering comic HUD text
    const startArena = () => {
      this.scene.start('ArenaScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 400)),
      ]).then(startArena);
    } else {
      startArena();
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists('coach_whistle')) {
      this.anims.create({
        key: 'coach_whistle',
        frames: this.anims.generateFrameNumbers('coach_whistle_sheet', { start: 0, end: 27 }),
        frameRate: 12,
        repeat: 0,
      });
    }
    if (!this.anims.exists('coach_idle')) {
      this.anims.create({
        key: 'coach_idle',
        frames: this.anims.generateFrameNumbers('coach_whistle_sheet', { start: 0, end: 9 }),
        frameRate: 8,
        repeat: -1,
        yoyo: true,
      });
    }
    if (!this.anims.exists('bot_10n_pull')) {
      this.anims.create({
        key: 'bot_10n_pull',
        frames: this.anims.generateFrameNumbers('bot_10n_pull_sheet', { start: 4, end: 18 }),
        frameRate: 11,
        repeat: -1,
        yoyo: true,
      });
    }
    if (!this.anims.exists('bot_20n_pull')) {
      this.anims.create({
        key: 'bot_20n_pull',
        frames: this.anims.generateFrameNumbers('bot_20n_pull_sheet', { start: 4, end: 18 }),
        frameRate: 11,
        repeat: -1,
        yoyo: true,
      });
    }
    if (!this.anims.exists('bot_30n_pull')) {
      this.anims.create({
        key: 'bot_30n_pull',
        frames: this.anims.generateFrameNumbers('bot_30n_pull_sheet', { start: 4, end: 18 }),
        frameRate: 10,
        repeat: -1,
        yoyo: true,
      });
    }
    if (!this.anims.exists('bot_50n_pull')) {
      this.anims.create({
        key: 'bot_50n_pull',
        frames: this.anims.generateFrameNumbers('bot_50n_pull_sheet', { start: 0, end: 3 }),
        frameRate: 8,
        repeat: -1,
        yoyo: true,
      });
    }
  }
}
