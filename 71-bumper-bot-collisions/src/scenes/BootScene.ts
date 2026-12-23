import Phaser from 'phaser';
import { audio } from '../audio';
import { hideTouchGamepad, loadSaveData } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('warehouse_floor', 'assets/backgrounds/warehouse_floor.png');
    this.load.image('bot_elastic', 'assets/sprites/bot_elastic.png');
    this.load.image('bot_magnetic', 'assets/sprites/bot_magnetic.png');
    this.load.image('bot_relay', 'assets/sprites/bot_relay.png');
    this.load.image('crate_target', 'assets/sprites/crate_target.png');
    this.load.image('crate_heavy', 'assets/sprites/crate_heavy.png');
    this.load.image('oil_slick', 'assets/sprites/oil_slick.png');
    this.load.image('collection_bay', 'assets/sprites/collection_bay.png');
  }

  public create(): void {
    hideTouchGamepad();

    // Configure hardware REPEAT on the seamless warehouse floor for crisp TileSprite mipmapping
    const floorTex = this.textures.get('warehouse_floor');
    const src = floorTex?.source?.[0] as unknown as {
      glTexture?: { wrapS: number; wrapT: number };
      setWrapMode?: (s: number, t: number) => void;
    };
    if (src?.setWrapMode) {
      src.setWrapMode(Phaser.Textures.WrapMode.REPEAT, Phaser.Textures.WrapMode.REPEAT);
    } else if (src?.glTexture) {
      src.glTexture.wrapS = Phaser.Textures.WrapMode.REPEAT;
      src.glTexture.wrapT = Phaser.Textures.WrapMode.REPEAT;
    }

    // Hydrate save data non-blockingly and launch TitleScene immediately
    audio.init(false);
    this.registry.set('saveData', {
      schemaVersion: 1,
      highestUnlocked: 1,
      completedLevels: [],
      bestScore: 0,
      muted: false,
    } as SaveData);

    void loadSaveData().then((save) => {
      this.registry.set('saveData', save);
      audio.setMuted(save.muted);
    });

    this.scene.start('TitleScene');
  }
}
