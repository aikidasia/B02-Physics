import Phaser from 'phaser';
import { AudioManager } from './audio';
import { DEFAULT_SAVE, loadSaveData } from './platform';
import { BridgeScene } from './scenes/BridgeScene';
import { HudController } from './ui/HudController';

/**
 * Phaser 4 TileSprite hardware-repeat patch to prevent 1-2px mipmap border seams
 * when trilinear mipmapping is active.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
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
  // Wait for offline @font-face typography without hanging
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const saveData = { ...DEFAULT_SAVE, levels: {} };
  const audio = new AudioManager(saveData.muted);
  const bridgeScene = new BridgeScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#0e2439',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [bridgeScene],
  });

  bridgeScene.audio = audio;

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Hydrate saved progression asynchronously without blocking boot
  void loadSaveData().then((loaded) => {
    Object.assign(saveData, loaded);
    audio.setMuted(saveData.muted);
  });

  // Wire HUD once scene is initialized
  bridgeScene.eventsBus.once('scene-ready', () => {
    new HudController(bridgeScene, audio, saveData);
  });

  // Expose deterministic window.game handle for playtesting & verification
  window.game = {
    get state() {
      const tr = bridgeScene.solver.truck;
      return {
        screen: bridgeScene.screen,
        score: saveData.totalFundsEarned,
        lives: Math.max(0, 1 - bridgeScene.solver.snappedCount),
        levelIndex: bridgeScene.currentLevelIndex,
        levelName: bridgeScene.currentLevel.name,
        budgetUsed: bridgeScene.solver.getBudgetUsed(),
        budgetMax: bridgeScene.currentLevel.budget,
        weightUsed: bridgeScene.solver.getWeightUsedKg(),
        weightLimit: bridgeScene.currentLevel.weightLimitKg,
        beamCount: bridgeScene.solver.beams.length,
        nodeCount: bridgeScene.solver.nodes.length,
        peakStress: Math.round(bridgeScene.solver.peakStress * 100),
        snappedCount: bridgeScene.solver.snappedCount,
        waterLevelY: Math.round(bridgeScene.solver.waterY),
        player: {
          x: Math.round(tr.x),
          y: Math.round(tr.y),
          reachedGoal: tr.reachedGoal,
          inWater: tr.inWater,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1 / 60;
      for (let i = 0; i < steps; i++) {
        bridgeScene.stepSimulation(dt);
      }
    },
    pause() {
      bridgeScene.isPaused = true;
    },
    resume() {
      bridgeScene.isPaused = false;
    },
    startLevel(index: number) {
      bridgeScene.loadLevel(index, true);
    },
    loadHintBridge() {
      bridgeScene.loadHintBridge();
    },
    startTest() {
      bridgeScene.startLoadTest();
    },
    stopTest() {
      bridgeScene.stopLoadTest();
    },
  };
}

void boot();
