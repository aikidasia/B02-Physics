import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { ClockScene } from './scenes/ClockScene';
import { GameRuntimeState } from './types';

const initialState: GameRuntimeState = {
  screen: 'title',
  score: 0,
  lives: 3,
  levelIndex: 0,
  levelName: 'Greenwich Belltower (Earth)',
  gravity: 9.81,
  rodLength: 0.42,
  targetLength: 0.2485,
  bobMassKg: 2.0,
  periodSec: 1.3,
  periodErrorSec: 0.3,
  calibrating: false,
  beatsLocked: 0,
  gearLockedUp: false,
  blackoutActive: false,
  levelComplete: false,
  player: { x: 0, y: 0, bobId: 1 },
};

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#160e08',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, TitleScene, ClockScene],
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
  state: initialState,
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    const clockScene = game.scene.getScene('ClockScene') as ClockScene | null;
    if (clockScene && clockScene.scene.isActive()) {
      for (let i = 0; i < steps; i++) {
        clockScene.stepSimulation(dt);
      }
    }
  },
  pause(): void {
    const active = game.scene.getScenes(true);
    for (const s of active) s.scene.pause();
  },
  resume(): void {
    const paused = game.scene.getScenes(false);
    for (const s of paused) {
      if (s.scene.isPaused()) s.scene.resume();
    }
  },
};
