import Phaser from 'phaser';
import { AudioManager } from './audio';
import { JOURNAL_COVERS, SPECIMENS } from './data';
import { CapacitorCircuit } from './physics';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from './platform';
import { WorkbenchScene } from './scene';
import type { CaptureFeedback, DielectricId, GameHandle, SaveData } from './types';
import { WorkbenchUI } from './ui';

async function boot(): Promise<void> {
  // Wait briefly for offline @font-face fonts before rendering Canvas text
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
  }

  const circuit = new CapacitorCircuit();
  const audio = new AudioManager();
  const save: SaveData = structuredClone(DEFAULT_SAVE);

  // Hydrate persistent save asynchronously without blocking startup
  loadSaveData().then((loaded) => {
    Object.assign(save, loaded);
    audio.setMuted(save.muted);
  });

  registerAutoSave(() => save);

  const scene = new WorkbenchScene();
  let ui!: WorkbenchUI;

  const handleCaptureFeedback = (fb: CaptureFeedback): void => {
    let unlockedNewJournal = false;

    if (fb.outcome === 'capture' || fb.outcome === 'override_capture') {
      audio.play(fb.outcome === 'override_capture' ? 'fuse_blow' : 'shutter_flash', 0.78);
      audio.play('capture_chime', 0.72);
      navigator.vibrate?.(18);

      if (fb.specimenId) {
        if (!save.discoveredIds.includes(fb.specimenId)) {
          save.discoveredIds.push(fb.specimenId);
          fb.isNewDiscovery = true;
          fb.detail = `NEW FIELD GUIDE ENTRY! ${fb.detail}`;
        }
        save.captureCounts[fb.specimenId] = (save.captureCounts[fb.specimenId] || 0) + 1;
      }

      save.highScore = Math.max(save.highScore, scene.score);
      save.bestRenown = Math.max(save.bestRenown, scene.renown);

      for (const cover of JOURNAL_COVERS) {
        if (scene.renown >= cover.renownThreshold && !save.unlockedJournalIds.includes(cover.id)) {
          save.unlockedJournalIds.push(cover.id);
          unlockedNewJournal = true;
        }
      }

      if (unlockedNewJournal) {
        audio.play('journal_unlock', 0.8);
        fb.detail = `${fb.detail} · JOURNAL COVER UNLOCKED!`;
      }

      persistSaveData(save);
    } else if (fb.outcome === 'underexposed' || fb.outcome === 'glare_blocked' || fb.outcome === 'no_target') {
      audio.play('dim_flash', 0.65);
    } else if (fb.outcome === 'fuse_blackout') {
      audio.play('click', 0.5);
    }

    ui.showFeedback(fb);
  };

  scene.bindExternal(circuit, {
    onCaptureFeedback: handleCaptureFeedback,
    onMeteorShowerChange: (active) => {
      ui.setMeteorShowerBanner(active);
      if (active) audio.play('meteor_alert', 0.72);
    },
    onSparkSound: () => {
      audio.play('spark', 0.28);
    },
    onStateTick: (snap, primaryTarget, timeSec) => {
      audio.updateChargeWhine(snap.chargeRatio, !snap.isDischarging, snap.fuseBurnoutSec > 0);
      ui.renderFrame(snap, primaryTarget, scene.score, scene.renown, timeSec);
      pollHardwareGamepad(circuit, scene, ui);
    },
  });

  ui = new WorkbenchUI(circuit, audio, save, {
    onStartGame: () => {
      scene.startRun();
    },
    onTriggerFlash: () => {
      if (scene.screenMode !== 'playing') return;
      scene.attemptCapture(false);
    },
    onTriggerOverride: () => {
      if (scene.screenMode !== 'playing') return;
      scene.attemptCapture(true);
    },
    onSaveChanged: () => {
      persistSaveData(save);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#050b16',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
      powerPreference: 'high-performance',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.style.touchAction = 'none';
      canvas.addEventListener('webglcontextlost', (ev) => {
        ev.preventDefault();
        scene.paused = true;
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.paused = false;
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & inspection
  const handle: GameHandle = {
    get state() {
      const snap = circuit.getSnapshot();
      const target = scene.getPrimaryTarget();
      return {
        screen: scene.screenMode,
        score: scene.score,
        renown: scene.renown,
        captures: scene.captures,
        lives: 1,
        circuit: snap,
        activeTargetCount: scene.getActiveTargetCount(),
        activeTargetName: target ? target.spec.name : null,
        meteorShowerActive: scene.meteorShowerActive,
        discoveredCount: save.discoveredIds.length,
        totalSpecimens: SPECIMENS.length,
        player: {
          plateAreaCm2: circuit.plateAreaCm2,
          dielectricId: circuit.dielectricId,
          resistanceKOhm: circuit.resistanceKOhm,
          polarizerOn: circuit.polarizerOn,
        },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / 0.016));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.paused = true;
    },
    resume() {
      scene.paused = false;
    },
    startGame() {
      ui.hideTitleOverlay();
      scene.startRun();
    },
    triggerFlash() {
      if (scene.screenMode !== 'playing') return null;
      return scene.attemptCapture(false);
    },
    triggerOverride() {
      if (scene.screenMode !== 'playing') return null;
      return scene.attemptCapture(true);
    },
    setCircuit(params: { plateAreaCm2?: number; dielectricId?: DielectricId; resistanceKOhm?: number; polarizerOn?: boolean }) {
      if (typeof params.plateAreaCm2 === 'number') circuit.setPlateArea(params.plateAreaCm2);
      if (params.dielectricId) circuit.setDielectric(params.dielectricId);
      if (typeof params.resistanceKOhm === 'number') circuit.setResistance(params.resistanceKOhm);
      if (typeof params.polarizerOn === 'boolean') circuit.setPolarizer(params.polarizerOn);
      ui.syncControlsFromCircuit();
    },
    spawnSpecimen(specimenId?: string) {
      scene.spawnSpecimen(specimenId);
    },
  };

  window.game = handle;
}

// Hardware gamepad support (A = Flash, X = Polarizer, Y = Override, D-pad/Sticks adjust Area & Resistance)
let prevPadButtons = [false, false, false, false];
function pollHardwareGamepad(
  circuit: CapacitorCircuit,
  scene: WorkbenchScene,
  ui: WorkbenchUI
): void {
  if (scene.screenMode !== 'playing' || !navigator.getGamepads) return;
  const pads = navigator.getGamepads();
  const pad = pads?.[0];
  if (!pad) return;

  const btnA = Boolean(pad.buttons[0]?.pressed);
  const btnX = Boolean(pad.buttons[2]?.pressed);
  const btnY = Boolean(pad.buttons[3]?.pressed);

  if (btnA && !prevPadButtons[0]) scene.attemptCapture(false);
  if (btnX && !prevPadButtons[2]) {
    circuit.setPolarizer(!circuit.polarizerOn);
    ui.syncControlsFromCircuit();
  }
  if (btnY && !prevPadButtons[3]) scene.attemptCapture(true);

  const ax0 = pad.axes[0] || 0;
  const ax2 = pad.axes[2] || 0;
  if (Math.abs(ax0) > 0.25) {
    circuit.setPlateArea(circuit.plateAreaCm2 + ax0 * 0.08);
    ui.syncControlsFromCircuit();
  }
  if (Math.abs(ax2) > 0.25) {
    circuit.setResistance(circuit.resistanceKOhm + ax2 * 0.08);
    ui.syncControlsFromCircuit();
  }

  prevPadButtons = [btnA, false, btnX, btnY];
}

boot();
