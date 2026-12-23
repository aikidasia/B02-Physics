import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { OrbitalScene } from './scenes/OrbitalScene';
import { HudController } from './ui/HudController';

// Initialize diegetic HTML/CSS HUD overlay controller
new HudController();

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#070B1E',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, OrbitalScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
window.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
});

export default game;
