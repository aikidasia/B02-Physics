import Phaser from 'phaser';
import { LEVELS } from './levels';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { GameDebugState } from './types';

const initialDebugState: GameDebugState = {
  screen: 'title',
  score: 0,
  lives: 3,
  level: 1,
  totalLevels: LEVELS.length,
  frequency: LEVELS[0].initialFrequency,
  amplitude: LEVELS[0].initialAmplitude,
  wavelength: LEVELS[0].waveSpeed / LEVELS[0].initialFrequency,
  waveSpeed: LEVELS[0].waveSpeed,
  energy: (LEVELS[0].initialAmplitude / 10) ** 2,
  gatesSatisfied: 0,
  totalGates: LEVELS[0].gates.length,
  lockProgress: 0,
  overflowing: false,
  energyIntegrity: 100,
  grade: null,
  player: {
    x: 0,
    y: 0,
    frequency: LEVELS[0].initialFrequency,
    amplitude: LEVELS[0].initialAmplitude,
  },
};

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#061722',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    pixelArt: false,
  },
  scene: [BootScene, TitleScene, GameScene],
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

// Expose deterministic window.game handle for playtesting and inspection
window.game = {
  state: initialDebugState,
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    const gameScene = phaserGame.scene.getScene('GameScene') as GameScene | null;
    const titleScene = phaserGame.scene.getScene('TitleScene') as TitleScene | null;
    for (let i = 0; i < steps; i++) {
      if (gameScene && gameScene.scene.isActive()) {
        gameScene.stepSimulation(dt);
      } else if (titleScene && titleScene.scene.isActive()) {
        titleScene.stepAnimation(dt);
      }
    }
  },
  pause(): void {
    const active = phaserGame.scene.getScenes(true);
    active.forEach((s) => s.scene.pause());
  },
  resume(): void {
    const paused = phaserGame.scene.getScenes(false);
    paused.forEach((s) => {
      if (s.scene.isPaused()) s.scene.resume();
    });
  },
  startLevel(levelIndex: number): void {
    const idx = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
    phaserGame.scene.stop('TitleScene');
    phaserGame.scene.start('GameScene', { levelIndex: idx });
  },
  setWaveParams(frequency: number, amplitude: number): void {
    const gameScene = phaserGame.scene.getScene('GameScene') as GameScene | null;
    if (gameScene && gameScene.scene.isActive()) {
      gameScene.setWaveParameters(frequency, amplitude);
    }
  },
};
