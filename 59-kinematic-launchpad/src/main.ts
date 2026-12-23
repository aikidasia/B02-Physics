import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { BootScene } from './scenes/BootScene';
import { LaunchScene } from './scenes/LaunchScene';
import { AudioManager } from './audio';
import { GameUI } from './ui';
import { DEFAULT_SAVE, loadSaveData, registerAutoSave } from './platform';
import { GameHandle, SaveData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })?.renderNodes;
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
  // Ensure offline @font-face fonts are ready before Phaser renders text
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const eventsBus = new EventEmitter();
  const saveData: SaveData = { ...DEFAULT_SAVE, levelBest: {} };
  const audio = new AudioManager(false);

  // Hydrate persistent save asynchronously without blocking boot
  loadSaveData().then((loaded) => {
    Object.assign(saveData, loaded);
    audio.setMuted(saveData.muted);
    const scene = getLaunchScene();
    if (scene) scene.emitState();
  });

  registerAutoSave(() => saveData);

  const host = document.getElementById('game-canvas-host')!;
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: host,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#060b12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
    scene: [BootScene, LaunchScene],
  });

  game.registry.set('eventsBus', eventsBus);
  game.registry.set('audio', audio);
  game.registry.set('saveData', saveData);

  const getLaunchScene = (): LaunchScene | null => {
    const sc = game.scene.getScene('LaunchScene') as LaunchScene | undefined;
    return sc && sc.sys?.isActive() ? sc : null;
  };

  new GameUI(eventsBus, audio, saveData, getLaunchScene);

  // Unlock audio on first user gesture anywhere
  const unlockOnce = () => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const sc = getLaunchScene();
      if (!sc) {
        return {
          screen: 'title' as const,
          score: 0,
          lives: 1,
          levelIndex: 0,
          phase: 'aiming' as const,
          v0: 15,
          aBoost: 0,
          apexHeightM: 11.5,
          targetHeightM: 20,
          player: { yM: 0, v: 0, xOffsetPx: 0 },
        };
      }
      const prev = sc.getPreview();
      return {
        screen: sc.screen,
        score: sc.score,
        lives: 1,
        levelIndex: sc.levelIndex,
        phase: sc.phase,
        v0: sc.v0,
        aBoost: sc.aBoost,
        apexHeightM: Math.round(prev.apexHeightM * 100) / 100,
        targetHeightM: sc.getCurrentLevel().targetHeightM,
        player: {
          yM: Math.round(sc.sledYM * 100) / 100,
          v: Math.round(sc.sledV * 100) / 100,
          xOffsetPx: Math.round(sc.sledX * 10) / 10,
        },
      };
    },
    sim(seconds: number) {
      const sc = getLaunchScene();
      if (sc) sc.stepSimulation(seconds);
    },
    pause() {
      const sc = getLaunchScene();
      if (sc) sc.setPaused(true);
    },
    resume() {
      const sc = getLaunchScene();
      if (sc) sc.setPaused(false);
    },
    startGame() {
      const sc = getLaunchScene();
      if (sc) sc.startOperations();
    },
    setParams(v0: number, aBoost: number) {
      const sc = getLaunchScene();
      if (sc) sc.setParams(v0, aBoost);
    },
    launch() {
      const sc = getLaunchScene();
      if (sc) sc.launch();
    },
    retry() {
      const sc = getLaunchScene();
      if (sc) sc.resetToCradle(false);
    },
    selectLevel(index: number) {
      const sc = getLaunchScene();
      if (sc) sc.loadLevel(index, false);
    },
  };

  window.game = handle;
}

boot();
