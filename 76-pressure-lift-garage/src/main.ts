import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GarageScene } from './scenes/GarageScene';
import { GameHandle } from './types';

let phaserGame: Phaser.Game | null = null;

function createGameHandle(): GameHandle {
  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      level: 1,
      credits: 60,
      player: {
        forceF1: 12,
        areaA1: 10,
        areaA2: 40,
        forceF2: 48,
        pressureMPa: 1.2,
        outputHeightM: 0,
        heat: 0,
        integrity: 100,
      },
    },
    sim(seconds: number): void {
      if (!phaserGame) return;
      const garage = phaserGame.scene.getScene('GarageScene') as GarageScene | undefined;
      if (garage && garage.scene.isActive()) {
        garage.stepDeterministic(seconds);
      }
    },
    pause(): void {
      if (!phaserGame) return;
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume(): void {
      if (!phaserGame) return;
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
  };
  return handle;
}

window.game = createGameHandle();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#12100e',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, GarageScene],
};

phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});
phaserGame.canvas?.addEventListener('webglcontextrestored', () => {
  if (phaserGame && phaserGame.isBooted) {
    phaserGame.scale.refresh();
  }
});
