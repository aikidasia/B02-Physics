import Phaser from 'phaser';
import { ScrapyardScene } from './scenes/ScrapyardScene';

function bootGame(): void {
  const parent = document.getElementById('game-root') || document.body;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#12171f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ScrapyardScene],
  };

  const game = new Phaser.Game(config);

  // Graceful WebGL context loss recovery
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
    });
  }
}

bootGame();
