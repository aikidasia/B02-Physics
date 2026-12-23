import Phaser from 'phaser';
import { AudioManager } from './audio';
import { loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { PinballScene } from './scenes/PinballScene';
import { UIController } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline OFL @font-face fonts to settle before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  const audio = new AudioManager(false);
  const pinballScene = new PinballScene();
  pinballScene.attachAudio(audio);

  const ui = new UIController(pinballScene);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#070b1a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [pinballScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
  });

  // Hydrate saved records asynchronously without blocking boot
  void loadSaveData().then((save) => {
    audio.setMuted(save.muted);
    pinballScene.hydrateHighScores(save.highScore, save.bestStreak);
  });

  const buildSaveSnapshot = () => {
    const s = pinballScene.getStateSnapshot();
    return {
      schemaVersion: 1,
      highScore: s.highScore,
      bestStreak: s.bestStreak,
      muted: s.muted,
    };
  };

  pinballScene.bus.on('milestone', () => {
    persistSaveData(buildSaveSnapshot());
  });

  registerAutoSave(buildSaveSnapshot);

  // Register deterministic window.game handle for playtesting & inspection
  const handle = {
    get state() {
      return pinballScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const clamped = Math.max(0, Math.min(10, Number(seconds) || 0));
      const step = 1 / 60;
      let remaining = clamped;
      while (remaining > 0.0001) {
        const dt = Math.min(step, remaining);
        pinballScene.stepSimulation(dt);
        remaining -= dt;
      }
      ui.render(pinballScene.getStateSnapshot());
    },
    pause() {
      game.scene.pause('PinballScene');
    },
    resume() {
      game.scene.resume('PinballScene');
    },
    startGame() {
      pinballScene.startGame();
    },
    selectSpring(index: number) {
      pinballScene.selectSpring(index);
    },
    setPullBack(xMeters: number) {
      pinballScene.setPullBack(xMeters, false);
    },
    launch() {
      pinballScene.launch();
    },
    setGravityBrake(active: boolean) {
      pinballScene.setGravityBrake(active);
    },
    resetMarble() {
      pinballScene.resetMarbleToChute();
    },
    toggleMute() {
      pinballScene.toggleMute();
    },
  };

  window.game = handle;

  // Render initial UI state once scene is ready
  pinballScene.bus.once('ready', () => {
    ui.render(pinballScene.getStateSnapshot());
  });
}

void bootstrap();
