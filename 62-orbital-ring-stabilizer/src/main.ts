import Phaser from 'phaser';
import { AudioManager } from './audio';
import { HudController } from './hud';
import { StationScene } from './scenes/StationScene';
import type { GameHandle, SpeedMultiplier } from './types';

async function boot(): Promise<void> {
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed even if font loading times out
  }

  const audio = new AudioManager();
  const scene = new StationScene();
  scene.setAudioManager(audio);

  new HudController(scene, audio);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#061126',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scene: [scene],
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
  const handle: GameHandle = {
    get state() {
      const snap = scene.getTelemetry();
      return {
        screen: snap.screen,
        score: snap.score,
        lives: snap.lives,
        v: Number(snap.v.toFixed(2)),
        r: Number(snap.r.toFixed(2)),
        ac: Number(snap.ac.toFixed(2)),
        targetAc: snap.targetAc,
        missionIndex: snap.missionIndex,
        missionsCleared: snap.missionsCleared,
        speedMultiplier: snap.speedMultiplier,
        detachedCount: snap.detachedCount,
        breachedCount: snap.breachedCount,
        player: {
          v: Number(snap.v.toFixed(2)),
          r: Number(snap.r.toFixed(2)),
          ac: Number(snap.ac.toFixed(2)),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    start() {
      scene.startGame();
    },
    restart() {
      scene.restartGame();
    },
    setParams(v: number, r: number) {
      scene.setParams(v, r);
    },
    setSpeedMultiplier(mult: SpeedMultiplier) {
      scene.setSpeedMultiplier(mult);
    },
    cutTether() {
      scene.cutTether();
    },
    reconnectPods() {
      scene.reconnectPods();
    },
    sealAllBulkheads() {
      scene.sealAllBulkheads();
    },
  };

  window.game = handle;
}

void boot();
