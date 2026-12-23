import Phaser from 'phaser';
import { SoundManager } from './audio/soundManager';
import { loadSaveData, recordChallengeResult } from './platform';
import { TunnelScene } from './scenes/TunnelScene';
import { HudController } from './ui/hudController';
import { ChallengeId, SaveData } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (n: string) => any } })?.renderNodes;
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
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if font readiness rejects
  }

  const soundMgr = new SoundManager();
  const scene = new TunnelScene();
  let saveData: SaveData = { completed: [], bestScores: {} };

  const hud = new HudController(soundMgr, {
    onStartChallenge: (id: ChallengeId) => {
      scene.startChallenge(id);
    },
    onReturnToTitle: () => {
      scene.returnToTitle();
    },
    onCamberChange: (val: number) => {
      scene.setCamber(val);
    },
    onAoaChange: (val: number) => {
      scene.setAoa(val);
    },
    onWindChange: (val: number) => {
      scene.setWindSpeed(val);
    },
    onSpawnPocket: () => {
      scene.spawnPressurePocket(0.7);
    },
  });

  scene.setDependencies(soundMgr, {
    onHudUpdate: (aero, challenge, distanceM, inPocket, warningLevel) => {
      hud.updateTelemetry(aero, challenge, distanceM, inPocket, warningLevel);
    },
    onRunEnd: (result) => {
      hud.showResult(result);
      void recordChallengeResult(saveData, result.challengeId, result.score, result.passed).then(
        (updated) => {
          saveData = updated;
          hud.setSaveData(saveData);
        },
      );
    },
    onControlsSynced: (camber, aoaDeg, windSpeed) => {
      hud.syncSliders(camber, aoaDeg, windSpeed);
    },
  });

  // Hydrate persistent save asynchronously without blocking boot
  void loadSaveData().then((loaded) => {
    saveData = loaded;
    hud.setSaveData(saveData);
  });

  const container = document.getElementById('game-container')!;

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: container,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#09101a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
    callbacks: {
      postBoot: (g: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle = {
    get state() {
      return {
        screen: scene.screen,
        score: Math.round(scene.score),
        lives: scene.lives,
        challengeId: scene.challenge.id,
        distanceM: Math.round(scene.distanceM),
        targetDistanceM: scene.challenge.targetDistanceM,
        camber: Number(scene.camber.toFixed(2)),
        aoaDeg: Number(scene.aoaDeg.toFixed(2)),
        windSpeed: Number(scene.windSpeed.toFixed(1)),
        liftKN: Number((scene.aero.liftN / 1000).toFixed(2)),
        dragKN: Number((scene.aero.dragN / 1000).toFixed(2)),
        stallFactor: Number(scene.aero.stallFactor.toFixed(2)),
        inPocket: scene.inPocket,
        player: {
          x: Math.round(scene.scale?.width ? scene.scale.width * 0.38 : 430),
          y: Math.round(scene.scale?.height ? scene.scale.height * 0.5 - scene.yNorm * 200 : 340),
          yNorm: Number(scene.yNorm.toFixed(3)),
          vy: Number(scene.vyNorm.toFixed(3)),
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSim(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startChallenge(id: ChallengeId) {
      hud.startSelected(id);
    },
    setControls(camber?: number, aoaDeg?: number, windSpeed?: number) {
      if (typeof camber === 'number') scene.setCamber(camber);
      if (typeof aoaDeg === 'number') scene.setAoa(aoaDeg);
      if (typeof windSpeed === 'number') scene.setWindSpeed(windSpeed);
      hud.syncSliders(scene.camber, scene.aoaDeg, scene.windSpeed);
    },
    _phaser: phaserGame,
  };

  window.game = handle;
}

void boot();
