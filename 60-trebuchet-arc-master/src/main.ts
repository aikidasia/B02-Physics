import Phaser from 'phaser';
import { AudioManager } from './audio';
import { HudController } from './hud';
import { loadSaveData, persistSaveData } from './platform';
import { GameScene } from './scenes/GameScene';
import { LevelResultData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?(name: string): any } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas text renders with Spectral/MedievalSharp
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  const audio = new AudioManager(false);
  const gameScene = new GameScene();
  gameScene.setAudioManager(audio);
  const hud = new HudController(gameScene, audio);

  // Hydrate saved state asynchronously without blocking boot
  let bestScore = 0;
  let unlockedLevel = 0;
  loadSaveData().then((save) => {
    bestScore = save.bestScore;
    unlockedLevel = save.unlockedLevel;
    if (save.muted) {
      audio.setMuted(true);
      const muteBtn = document.getElementById('btn-mute');
      if (muteBtn) muteBtn.textContent = '♪ Off';
    }
  });

  gameScene.eventsBus.on('level_complete', (res: LevelResultData) => {
    bestScore = Math.max(bestScore, res.totalScore);
    unlockedLevel = Math.max(unlockedLevel, res.levelIndex + 1);
    persistSaveData({ bestScore, unlockedLevel, muted: audio.isMuted() });
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#d8a66c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
        });
      },
    },
    scene: [gameScene],
  };

  new Phaser.Game(config);

  // Expose deterministic handle on window.game for playtesting & debugging
  window.game = {
    get state() {
      return gameScene.getDebugState();
    },
    sim(seconds: number) {
      gameScene.stepSimulation(seconds);
    },
    pause() {
      gameScene.isPaused = true;
    },
    resume() {
      gameScene.isPaused = false;
    },
    startGame() {
      hud.handleStart();
    },
    launch() {
      gameScene.launch();
    },
    resetShot() {
      gameScene.resetShot(false);
    },
    setAngle(deg: number) {
      gameScene.setAim(deg, gameScene.speed, false);
    },
    setSpeed(speed: number) {
      gameScene.setAim(gameScene.angleDeg, speed, false);
    },
    loadLevel(index: number) {
      gameScene.loadLevel(index, false);
    },
  };
}

boot();
