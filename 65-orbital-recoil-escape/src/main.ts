import Phaser from 'phaser';
import { OrbitalScene } from './scenes/OrbitalScene';
import { GameHandle, MassPackId } from './types';

function bootGame(): void {
  const container = document.getElementById('game-container');
  const width = container?.clientWidth || window.innerWidth || 1280;
  const height = container?.clientHeight || window.innerHeight || 720;

  const orbitalScene = new OrbitalScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#060b18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [orbitalScene],
  };

  const game = new Phaser.Game(config);

  // Guard against WebGL context loss
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        orbitalScene.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        orbitalScene.paused = false;
      });
    }
  });

  const handle: GameHandle = {
    get state() {
      return orbitalScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const fixedDt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / fixedDt));
      for (let i = 0; i < steps; i++) {
        orbitalScene.stepSimulation(fixedDt);
      }
    },
    pause() {
      orbitalScene.paused = true;
    },
    resume() {
      orbitalScene.paused = false;
    },
    startLevel(index: number) {
      orbitalScene.startLevel(index);
    },
    setMassPack(pack: MassPackId) {
      orbitalScene.setMassPack(pack);
    },
    triggerPush(aimWorldX: number, aimWorldY: number) {
      return orbitalScene.triggerPush(aimWorldX, aimWorldY);
    },
    restart() {
      orbitalScene.restartLevel();
    },
  };

  window.game = handle;
}

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(bootGame).catch(bootGame);
} else {
  bootGame();
}
