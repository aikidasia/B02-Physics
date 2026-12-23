import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { StudioScene } from './scenes/StudioScene';
import { TitleScene } from './scenes/TitleScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#141c24',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, TitleScene, StudioScene],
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

// Expose deterministic window.game handle for playtesting and inspection
window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 1,
    level: 1,
    libraryDb: 50,
    targetDb: 35,
    budgetLeft: 340,
    timeLeft: 120,
    activeResonances: 0,
    metronomes: 0,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const studio = game.scene.getScene('StudioScene') as StudioScene | undefined;
    if (studio && studio.scene.isActive()) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        studio.stepSimulation(dt);
      }
    }
  },
  pause(): void {
    game.loop.sleep();
  },
  resume(): void {
    game.loop.wake();
  },
};
