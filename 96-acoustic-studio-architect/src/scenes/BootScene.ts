import Phaser from 'phaser';
import { audio } from '../audio';
import { DEFAULT_SAVE, loadSaveData } from '../platform';
import type { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const cx = width * 0.5;
    const cy = height * 0.5;

    const barBg = this.add.rectangle(cx, cy + 16, 260, 14, 0x1e2c38).setStrokeStyle(2, 0x456178);
    const barFill = this.add.rectangle(cx - 126, cy + 16, 4, 8, 0x42d4c8).setOrigin(0, 0.5);
    const label = this.add
      .text(cx, cy - 14, 'CALIBRATING STUDIO...', {
        fontFamily: 'Chakra Petch, sans-serif',
        fontSize: '18px',
        color: '#dbe8f4',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 252 * val);
    });
    this.load.once('complete', () => {
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Background & isometric sprites
    this.load.image('studio_bg', 'assets/backgrounds/studio_bg.png');
    this.load.image('amp_guitar', 'assets/sprites/amp_guitar.png');
    this.load.image('drum_kit', 'assets/sprites/drum_kit.png');
    this.load.image('bass_stack', 'assets/sprites/bass_stack.png');
    this.load.image('vocal_mic', 'assets/sprites/vocal_mic.png');
    this.load.image('library_shelf', 'assets/sprites/library_shelf.png');
    this.load.image('architect', 'assets/sprites/architect.png');
    this.load.image('golden_metronome', 'assets/sprites/golden_metronome.png');

    // Audio
    this.load.audio('studio_bgm', 'assets/audio/studio_bgm.mp3');
    this.load.audio('sfx_place', 'assets/audio/sfx_place.wav');
    this.load.audio('sfx_remove', 'assets/audio/sfx_remove.wav');
    this.load.audio('sfx_rotate', 'assets/audio/sfx_rotate.wav');
    this.load.audio('sfx_ui', 'assets/audio/sfx_ui.wav');
    this.load.audio('sfx_test_sweep', 'assets/audio/sfx_test_sweep.wav');
    this.load.audio('sfx_resonance_clear', 'assets/audio/sfx_resonance_clear.wav');
    this.load.audio('sfx_win', 'assets/audio/sfx_win.wav');
    this.load.audio('sfx_fail', 'assets/audio/sfx_fail.wav');
  }

  create(): void {
    // Store default save immediately so TitleScene never blocks
    this.registry.set('saveData', { ...DEFAULT_SAVE, levelStars: {}, bestDb: {} });

    const finishBoot = (save: SaveData) => {
      this.registry.set('saveData', save);
      audio.attach(this, save.muted);
      this.scene.start('TitleScene');
    };

    // Wait briefly for offline OFL fonts & storage hydration
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([
      fontsReady.catch(() => undefined),
      loadSaveData().catch(() => ({ ...DEFAULT_SAVE, levelStars: {}, bestDb: {} })),
    ]).then(([, save]) => {
      finishBoot(save);
    });
  }
}
