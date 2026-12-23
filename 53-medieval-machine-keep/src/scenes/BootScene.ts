import Phaser from 'phaser';
import { soundManager } from '../audio';
import { loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const barBg = this.add.graphics();
    barBg.fillStyle(0x2b1d12, 1);
    barBg.fillRect(0, 0, w, h);

    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x4a301d, 0.9);
    progressBox.fillRoundedRect(w / 2 - 160, h / 2 - 14, 320, 28, 8);
    progressBox.lineStyle(2, 0xd49b2a, 1);
    progressBox.strokeRoundedRect(w / 2 - 160, h / 2 - 14, 320, 28, 8);

    const progressBar = this.add.graphics();
    const loadingText = this.add
      .text(w / 2, h / 2 - 38, 'Unrolling Parchment Blueprints...', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '22px',
        color: '#f6e8c8',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      progressBar.clear();
      progressBar.fillStyle(0xd49b2a, 1);
      progressBar.fillRoundedRect(w / 2 - 154, h / 2 - 8, 308 * value, 16, 5);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // Load all 2D illuminated-manuscript raster assets
    this.load.image('castle_keep_bg', 'assets/backgrounds/castle_keep_bg.png');
    this.load.image('castle_keep_wall', 'assets/sprites/castle_keep_wall.png');
    this.load.image('builder', 'assets/sprites/builder.png');
    this.load.image('master_builder', 'assets/sprites/master_builder.png');
    this.load.image('stone_block', 'assets/sprites/stone_block.png');
    this.load.image('fulcrum_wedge', 'assets/sprites/fulcrum_wedge.png');
    this.load.image('pulley_wheel', 'assets/sprites/pulley_wheel.png');
    this.load.image('wooden_beam', 'assets/sprites/wooden_beam.png');
    this.load.image('lifting_wedge', 'assets/sprites/lifting_wedge.png');

    this.load.spritesheet('builder_heave', 'assets/sprites/builder_heave_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Register builder animations once globally
    if (!this.anims.exists('builder_idle_anim')) {
      this.anims.create({
        key: 'builder_idle_anim',
        frames: this.anims.generateFrameNumbers('builder_heave', { frames: [0, 1, 2, 1] }),
        frameRate: 4,
        repeat: -1,
      });
    }

    if (!this.anims.exists('builder_heave_anim')) {
      this.anims.create({
        key: 'builder_heave_anim',
        frames: this.anims.generateFrameNumbers('builder_heave', { start: 4, end: 22 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    // Initialize default save immediately so boot never stalls; hydrate asynchronously
    const defaultSave: SaveData = {
      unlockedLevel: 1,
      bestScore: 0,
      starsByLevel: {},
      muted: false,
    };
    this.registry.set('saveData', defaultSave);
    soundManager.init(false);

    loadSaveData()
      .then((loaded) => {
        this.registry.set('saveData', loaded);
        if (loaded.muted && !soundManager.isMuted()) {
          soundManager.toggleMute();
        }
      })
      .catch(() => {});

    this.scene.start('TitleScene');
  }
}
