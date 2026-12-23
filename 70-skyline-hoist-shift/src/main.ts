import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { PlayScene } from './scenes/PlayScene';
import { ShiftSummaryScene } from './scenes/ShiftSummaryScene';
import { registerAutoSave } from './platform';
import { GameStateSnapshot } from './types';

const initialState: GameStateSnapshot = {
  screen: 'title',
  shift: 1,
  score: 0,
  lives: 3,
  credits: 0,
  delivered: 0,
  totalGirders: 3,
  timeRemaining: 95,
  thermalPct: 0,
  breakerTripped: false,
  brakeEngaged: false,
  activeGear: 'eco',
  requiredPowerKw: 0,
  ratedPowerKw: 10,
  workDoneKj: 0,
  carryingGirder: false,
  player: { x: 0, y: 0, heightMeters: 0 },
};

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#1b1628',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
  },
  scene: [BootScene, TitleScene, PlayScene, ShiftSummaryScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

registerAutoSave();

window.game = {
  state: initialState,
  sim(seconds: number): void {
    const play = game.scene.getScene('PlayScene') as PlayScene | undefined;
    if (play && game.scene.isActive('PlayScene')) {
      play.simStep(seconds);
    }
  },
  pause(): void {
    const play = game.scene.getScene('PlayScene') as PlayScene | undefined;
    if (play && game.scene.isActive('PlayScene')) {
      play.setPaused(true);
    }
  },
  resume(): void {
    const play = game.scene.getScene('PlayScene') as PlayScene | undefined;
    if (play && game.scene.isActive('PlayScene')) {
      play.setPaused(false);
    }
  },
  startShift(shiftNum = 1): void {
    game.scene.stop('TitleScene');
    game.scene.stop('ShiftSummaryScene');
    game.scene.start('PlayScene', { shiftNumber: shiftNum });
  },
};
