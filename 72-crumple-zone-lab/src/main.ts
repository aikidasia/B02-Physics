import Phaser from 'phaser';
import { AudioManager } from './audio';
import { DEFAULT_SAVE, loadSaveData, persistSaveData } from './platform';
import { LabScene } from './scenes/LabScene';
import { GameHandle, LoadoutState } from './types';
import { LabUI } from './ui/LabUI';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts to load before rendering Canvas/UI
  if (document.fonts && document.fonts.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  }

  const audio = new AudioManager();
  const scene = new LabScene();
  scene.audio = audio;

  const ui = new LabUI(scene, audio, { ...DEFAULT_SAVE }, (updated) => {
    persistSaveData(updated);
  });

  // Hydrate saved progress asynchronously without blocking boot
  loadSaveData().then((loaded) => {
    ui.updateSaveData(loaded);
  });

  scene.callbacks = {
    onPhaseChange: (phase) => ui.handlePhaseChange(phase),
    onCountdownTick: (label) => ui.handleCountdownTick(label),
    onBarrierShift: (active, windowOpen, overrideSuccess) =>
      ui.handleBarrierShift(active, windowOpen, overrideSuccess),
    onTelemetryUpdate: (
      samples,
      previousSamples,
      progressIndex,
      liveSpeedMs,
      liveDurationMs,
      livePeakForceN,
      impulseNs,
      fractureLimitN,
      passed
    ) =>
      ui.handleTelemetryUpdate(
        samples,
        previousSamples,
        progressIndex,
        liveSpeedMs,
        liveDurationMs,
        livePeakForceN,
        impulseNs,
        fractureLimitN,
        passed
      ),
    onResult: (summary) => ui.handleResult(summary),
    onSceneReady: () => ui.setSceneReady(),
  };

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#11161c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  };

  const phaserGame = new Phaser.Game(config);

  // WebGL context loss guard
  phaserGame.events.once(Phaser.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Hardware gamepad polling (A/Start to launch or trigger override)
  let prevBtnA = false;
  const pollGamepad = () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const btnA = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
      if (btnA && !prevBtnA) {
        if (scene.phase === 'title') scene.enterLab();
        else if (scene.phase === 'running') scene.triggerOverride();
        else if (scene.phase === 'design') scene.launchTest();
        else if (scene.phase === 'result') {
          scene.resetPodToStart();
          scene.enterLab();
        }
      }
      prevBtnA = btnA;
    }
    requestAnimationFrame(pollGamepad);
  };
  requestAnimationFrame(pollGamepad);

  // Expose deterministic window.game debug & playtest handle
  const gameHandle: GameHandle = {
    get state() {
      const screen: 'title' | 'playing' | 'gameover' =
        scene.phase === 'title'
          ? 'title'
          : scene.phase === 'result' && scene.currentSummary && !scene.currentSummary.passed
          ? 'gameover'
          : 'playing';
      return {
        screen,
        phase: scene.phase,
        score: scene.score,
        lives: scene.currentSummary && !scene.currentSummary.passed ? 0 : 1,
        levelIndex: scene.scenarioIndex,
        passed: scene.currentSummary ? scene.currentSummary.passed : null,
        peakForceN: scene.currentSummary ? Math.round(scene.currentSummary.peakForceN) : 0,
        durationMs: scene.currentSummary ? Math.round(scene.currentSummary.durationMs) : 0,
        impulseNs: scene.currentSummary ? Math.round(scene.currentSummary.impulseNs) : 0,
        player: {
          x: Math.round(scene.cameras?.main?.scrollX ?? 0),
          y: 0,
          vx: scene.phase === 'running' ? scene.getActiveSpeedMs() : 0,
        },
      };
    },
    sim(seconds: number) {
      scene.stepDeterministic(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      scene.enterLab();
    },
    launchTest() {
      scene.launchTest();
    },
    selectLoadout(loadout: Partial<LoadoutState>) {
      scene.setLoadout(loadout);
      ui.syncAll();
    },
    selectScenario(index: number) {
      scene.selectScenario(index);
      ui.syncAll();
    },
    triggerOverride() {
      return scene.triggerOverride();
    },
  };

  window.game = gameHandle;
}

boot();
