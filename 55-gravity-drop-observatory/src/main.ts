import Phaser from 'phaser';
import { ObservatoryScene } from './scenes/ObservatoryScene';

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.ready) return;
  await Promise.race([
    document.fonts.ready,
    new Promise<void>((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const container = document.getElementById('game-container');
  if (!container) return;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#050811',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [ObservatoryScene],
  };

  const game = new Phaser.Game(config);

  // Guard against WebGL context loss
  game.events.once(Phaser.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  });
}

void boot();
