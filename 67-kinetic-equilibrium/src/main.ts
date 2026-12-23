import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { WorkshopScene } from './scenes/WorkshopScene';
import { GameHandle, GameMode } from './types';

const gameHandle: GameHandle = {
  state: {
    screen: 'title',
    mode: 'workshop',
    levelIndex: 1,
    score: 0,
    lives: 3,
    balancedBeams: 0,
    totalBeams: 1,
    calipersOn: false,
    calipersUnlocked: false,
    windActive: false,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const workshop = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (workshop && workshop.scene.isActive()) {
      workshop.stepSimulation(seconds);
    }
  },
  pause(): void {
    const workshop = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (workshop && workshop.scene.isActive()) {
      workshop.scene.pause();
    }
  },
  resume(): void {
    const workshop = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (workshop && workshop.scene.isPaused()) {
      workshop.scene.resume();
    }
  },
  startMode(mode: GameMode, levelIndex = 1): void {
    const title = game.scene.getScene('TitleScene') as TitleScene | undefined;
    if (title && title.scene.isActive()) {
      title.launchMode(mode, levelIndex);
      return;
    }
    const workshop = game.scene.getScene('WorkshopScene') as WorkshopScene | undefined;
    if (workshop) {
      workshop.scene.start('WorkshopScene', { mode, levelIndex });
    }
  },
};

window.game = gameHandle;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#F4F0E8',
  antialias: true,
  roundPixels: false,
  render: {
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: '100%',
    height: '100%',
  },
  scene: [BootScene, TitleScene, WorkshopScene],
};

const game = new Phaser.Game(config);

// Graceful WebGL context loss handling
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});
