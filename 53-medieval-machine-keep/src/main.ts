import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { TitleScene } from './scenes/TitleScene';

function bootGame(): void {
  const container = document.getElementById('game-container');
  const width = container ? container.clientWidth || window.innerWidth : window.innerWidth;
  const height = container ? container.clientHeight || window.innerHeight : window.innerHeight;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#2b1d12',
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
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });
}

// Await offline medieval fonts before booting Canvas/WebGL text rendering
if (document.fonts && document.fonts.ready) {
  Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 600)),
  ]).then(bootGame);
} else {
  bootGame();
}
