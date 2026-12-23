import Phaser from 'phaser';
import { StudioScene } from './scenes/StudioScene';

async function boot(): Promise<void> {
  // Ensure offline OFL fonts are loaded before Phaser renders Canvas/WebGL text
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Proceed cleanly even if fonts.ready is unavailable
  }

  const container = document.getElementById('game-container') ?? undefined;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#0b0e18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [StudioScene],
  });

  // Guard WebGL context loss
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });
}

void boot();
