import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { WorkshopScene } from './scenes/WorkshopScene';
import { GameHandle } from './types';

const gameHandle: GameHandle = {
  state: {
    screen: 'title',
    mode: 'build',
    level: 1,
    levelName: 'First Push',
    score: 0,
    lives: 1,
    cratesSettled: 0,
    totalCrates: 1,
    dominoesToppled: 0,
    gadgetsPlaced: 0,
    slopeUnlocked: false,
    chalkDrawn: false,
    player: { x: 230, y: 280 },
  },
  sim: () => {},
  pause: () => {
    phaserGame.scene.getScenes(true).forEach((s) => s.scene.pause());
  },
  resume: () => {
    phaserGame.scene.getScenes(false).forEach((s) => {
      if (s.scene.isPaused()) s.scene.resume();
    });
  },
};

window.game = gameHandle;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#2c1b10',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: '100%',
    height: '100%',
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    pixelArt: false,
    roundPixels: false,
  },
  audio: {
    disableWebAudio: false,
  },
  scene: [BootScene, TitleScene, WorkshopScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once('ready', () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});
