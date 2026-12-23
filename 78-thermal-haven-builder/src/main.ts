import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';
import { GameHandle, MaterialType } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#142030',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, GameScene],
  callbacks: {
    postBoot: (game: Phaser.Game) => {
      enableTileSpriteHardwareRepeat(game);
      const canvas = game.canvas;
      if (canvas) {
        canvas.style.touchAction = 'none';
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
};

const game = new Phaser.Game(config);

const handle: GameHandle = {
  state: {
    screen: 'title',
    score: 0,
    lives: 1,
    level: 1,
    creditsLeft: 150,
    budget: 150,
    selectedTool: 'INSULATION',
    flareActive: false,
    testProgress: 0,
    zones: [],
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const active = game.scene.getScene('GameScene') as GameScene | undefined;
    if (active && active.scene.isActive()) {
      active.stepSimForTest(seconds);
    }
  },
  pause(): void {
    const active = game.scene.getScene('GameScene') as GameScene | undefined;
    if (active && active.scene.isActive()) {
      active.setPaused(true);
    }
  },
  resume(): void {
    const active = game.scene.getScene('GameScene') as GameScene | undefined;
    if (active && active.scene.isActive()) {
      active.setPaused(false);
    }
  },
  startLevel(levelId: number): void {
    if (game.scene.isActive('TitleScene')) {
      game.scene.stop('TitleScene');
    }
    game.scene.start('GameScene', { levelId });
  },
  placeMaterial(col: number, row: number, mat: MaterialType): boolean {
    const active = game.scene.getScene('GameScene') as GameScene | undefined;
    if (active && active.scene.isActive()) {
      return active.apiPlaceMaterial(col, row, mat);
    }
    return false;
  },
  triggerTest(): void {
    const active = game.scene.getScene('GameScene') as GameScene | undefined;
    if (active && active.scene.isActive()) {
      active.apiTriggerTest();
    }
  },
};

window.game = handle;
