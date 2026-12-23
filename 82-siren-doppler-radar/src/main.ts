import Phaser from 'phaser';
import { RadarAudio } from './audio';
import { HudController } from './hud';
import { loadHighScore } from './platform';
import { RadarScene } from './scenes/RadarScene';

async function boot(): Promise<void> {
  // Ensure offline OFL fonts are ready before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new RadarAudio();
  const scene = new RadarScene();

  const hud = new HudController({
    onStart: () => {
      scene.startNewGame();
    },
    onPulse: () => {
      scene.triggerPulseBurst();
    },
    onSubmit: (action, estSpeed) => {
      scene.submitTargetDecision(action, estSpeed);
    },
    onCycleTarget: () => {
      scene.cycleTarget();
    },
    onToggleMute: () => {
      audio.unlockAndStartBgm();
      return audio.toggleMute();
    },
  });

  scene.bus.on('snapshot', (snap) => {
    hud.render(snap);
  });

  // Hydrate high score asynchronously without blocking startup
  void loadHighScore().then((hs) => {
    scene.bindServices(audio, hs);
  });
  scene.bindServices(audio, 0);

  const container = document.getElementById('game-container') ?? document.body;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060d1c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss cleanly
  const canvas = game.canvas;
  if (canvas) {
    canvas.style.touchAction = 'none';
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      scene.setPaused(true);
    });
    canvas.addEventListener('webglcontextrestored', () => {
      scene.setPaused(false);
    });
  }

  // Keyboard shortcuts for fast radar operation
  window.addEventListener('keydown', (e) => {
    const state = scene.getDebugState();
    if (state.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      scene.startNewGame();
      return;
    }
    if (state.screen === 'gameover' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      scene.startNewGame();
      return;
    }
    if (state.screen !== 'playing') return;

    if (e.code === 'Space') {
      e.preventDefault();
      scene.triggerPulseBurst();
    } else if (e.code === 'Tab') {
      e.preventDefault();
      scene.cycleTarget();
    } else if (e.code === 'Digit1') {
      scene.selectByCorridor(0);
    } else if (e.code === 'Digit2') {
      scene.selectByCorridor(1);
    } else if (e.code === 'Digit3') {
      scene.selectByCorridor(2);
    } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      hud.nudgeSpeed(-10);
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      hud.nudgeSpeed(10);
    } else if (e.code === 'Enter') {
      e.preventDefault();
      scene.submitTargetDecision('cite', hud.getEstimatedSpeed());
    } else if (e.code === 'KeyC') {
      e.preventDefault();
      scene.submitTargetDecision('clear', hud.getEstimatedSpeed());
    }
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return scene.getDebugState();
    },
    sim(seconds: number) {
      scene.stepSimulation(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    selectFirstTarget() {
      return scene.selectFirstActiveTarget();
    },
    triggerPulse() {
      return scene.triggerPulseBurst();
    },
    submitAction(action: 'cite' | 'clear', estSpeed?: number) {
      const spd = estSpeed ?? hud.getEstimatedSpeed();
      if (estSpeed !== undefined) hud.setEstimatedSpeed(estSpeed);
      return scene.submitTargetDecision(action, spd);
    },
  };
}

void boot();
