import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GarageScene } from './scenes/GarageScene';
import { RaceScene } from './scenes/RaceScene';
import { getSave, persistSave } from './platform';
import { LegId, TireId, WeightId } from './types';

/**
 * Enables continuous hardware-repeated UVs on full-frame REPEAT TileSprites
 * so Phaser 4 WebGL 1 trilinear mipmapping renders zero tile seams.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => any } })?.renderNodes;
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
  backgroundColor: '#1b2d45',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  callbacks: {
    postBoot: (game) => {
      enableTileSpriteHardwareRepeat(game);
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      }
    },
  },
  scene: [BootScene, TitleScene, GarageScene, RaceScene],
};

const phaserGame = new Phaser.Game(config);

window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 3,
    leg: 'ice',
    terrain: 'ice',
    speedKmh: 0,
    mu: 0.5,
    progress: 0,
    time: 0,
    coins: 0,
    shockLevel: 1,
    tire: 'allterrain',
    weight: 'medium',
    onOil: false,
    player: { x: 0, y: 0, vx: 0, vy: 0 },
  },
  sim(seconds: number): void {
    const race = phaserGame.scene.getScene('RaceScene') as RaceScene | null;
    if (race && phaserGame.scene.isActive('RaceScene')) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        race.stepSimulation(dt, { throttle: true, brake: false, boost: false });
      }
    }
  },
  pause(): void {
    phaserGame.loop.sleep();
  },
  resume(): void {
    phaserGame.loop.wake();
  },
  setConfig(tire: TireId, weight: WeightId, leg?: LegId): void {
    const save = getSave();
    save.selectedTire = tire;
    save.selectedWeight = weight;
    if (leg) save.selectedLeg = leg;
    persistSave();
  },
};
