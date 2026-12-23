import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { DEFAULT_SAVE, loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  public preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#142030');

    this.add
      .text(w / 2, h / 2 - 36, 'Thermal Haven Builder', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#ffdf9e',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(w / 2, h / 2 + 16, 280, 18, 0x24364a).setOrigin(0.5);
    barBg.setStrokeStyle(2, 0xd8a85c);
    const barFill = this.add
      .rectangle(w / 2 - 136, h / 2 + 16, 4, 12, 0xf29f3d)
      .setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 272 * val);
    });

    // Backgrounds
    this.load.image('bg_arctic', 'assets/backgrounds/arctic_bg.png');
    this.load.image('bg_desert', 'assets/backgrounds/desert_bg.png');
    this.load.image('bg_haven', 'assets/backgrounds/haven_bg.png');

    // Sprites & Sheets
    this.load.image('architect', 'assets/sprites/architect.png');
    this.load.spritesheet('materials', 'assets/sprites/materials_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('appliances', 'assets/sprites/appliances_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Audio
    this.load.audio('bgm_cozy', 'assets/audio/cozy_haven_bgm.mp3');
    this.load.audio('sfx_metal', 'assets/audio/place_metal.wav');
    this.load.audio('sfx_foam', 'assets/audio/place_foam.wav');
    this.load.audio('sfx_vent', 'assets/audio/place_vent.wav');
    this.load.audio('sfx_foil', 'assets/audio/place_foil.wav');
    this.load.audio('sfx_erase', 'assets/audio/erase.wav');
    this.load.audio('sfx_click', 'assets/audio/ui_click.wav');
    this.load.audio('sfx_flare', 'assets/audio/flare_whoosh.wav');
    this.load.audio('sfx_win', 'assets/audio/level_win.wav');
  }

  public create(): void {
    const initialSave: SaveData = {
      ...DEFAULT_SAVE,
      starsByLevel: {},
    };
    const audio = new AudioManager(this.sound, initialSave.muted);
    this.registry.set('audio', audio);
    this.registry.set('saveData', initialSave);
    this.registry.set('screen', 'title');

    // Hydrate saved state asynchronously without blocking initial boot
    loadSaveData().then((loaded) => {
      this.registry.set('saveData', loaded);
      audio.setMuted(loaded.muted);
    });

    this.scene.start('TitleScene');
  }
}
