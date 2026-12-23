import { AudioEngine } from './audio';
import { DEFAULT_SAVE, loadSave, persistSave, registerAutoSave } from './platform';
import { TransitRenderer } from './renderer';
import { SHIFTS } from './shifts';
import { MAX_INCIDENTS, RailSimulation } from './simulation';
import { SaveData } from './types';
import { DispatchUI } from './ui';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts so canvas text renders with ChakraPetch/SpaceMono
  if (document.fonts?.ready) {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 400)),
    ]);
  }

  let save: SaveData = { ...DEFAULT_SAVE, goldBadges: [] };
  const audio = new AudioEngine(false);

  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  const renderer = new TransitRenderer(canvas);

  let ui!: DispatchUI;

  const sim = new RailSimulation({
    onAlert: (msg, tone) => ui.showAlert(msg, tone),
    onDispatch: () => audio.playDispatch(),
    onStationBell: () => audio.playStationBell(),
    onBoost: () => audio.playBoost(),
    onWarning: () => audio.playWarning(),
    onPenalty: () => audio.playPenalty(),
    onCollision: () => audio.playCollision(),
    onShiftEnd: (won, goldEarned) => {
      if (won) {
        save.highScore = Math.max(save.highScore, sim.score);
        if (sim.shiftIndex + 1 > save.unlockedShift && sim.shiftIndex + 1 < SHIFTS.length) {
          save.unlockedShift = sim.shiftIndex + 1;
        }
        if (goldEarned && !save.goldBadges.includes(sim.shiftIndex)) {
          save.goldBadges.push(sim.shiftIndex);
        }
        persistSave(save);
        ui.updateSaveDisplay(save);
        if (goldEarned) {
          audio.playBadgeFanfare();
        } else {
          audio.playStationBell();
        }
      } else {
        audio.playCollision();
      }
      ui.showSummary(sim, won, goldEarned);
    },
  });

  ui = new DispatchUI(
    {
      onStartGame: () => {
        sim.loadShift(0, 'playing');
        ui.showAlert(sim.shift.subtitle, 'info');
        ui.sync(sim);
      },
      onNextShift: () => {
        const nextIdx = sim.shiftIndex < SHIFTS.length - 1 ? sim.shiftIndex + 1 : 0;
        sim.loadShift(nextIdx, 'playing');
        ui.showAlert(sim.shift.subtitle, 'info');
        ui.sync(sim);
      },
      onRetryShift: () => {
        sim.loadShift(sim.shiftIndex, 'playing');
        ui.showAlert(sim.shift.subtitle, 'info');
        ui.sync(sim);
      },
      onToggleSpeed: () => {
        sim.speedMultiplier = sim.speedMultiplier === 1 ? 2 : 1;
        ui.sync(sim);
      },
      onToggleMute: () => {
        save.muted = audio.toggleMute();
        persistSave(save);
        ui.sync(sim);
      },
      onSelectTrain: (id) => {
        sim.selectTrain(id);
        ui.sync(sim);
      },
      onChangeSpeed: (speedKmh) => {
        const sel = sim.getSelectedTrain();
        if (sel) {
          sim.setTrainSpeed(sel.spec.id, speedKmh);
          ui.sync(sim);
        }
      },
      onChangeDelay: (delayMin) => {
        const sel = sim.getSelectedTrain();
        if (sel) {
          sim.setTrainDelay(sel.spec.id, delayMin);
          ui.sync(sim);
        }
      },
      onDispatchSelected: () => {
        const sel = sim.getSelectedTrain();
        if (sel) {
          sim.dispatchTrainNow(sel.spec.id);
          ui.sync(sim);
        }
      },
    },
    audio
  );

  // Hydrate save asynchronously without blocking startup
  loadSave().then((loaded) => {
    save = loaded;
    audio.setMuted(save.muted);
    ui.updateSaveDisplay(save);
    ui.sync(sim);
  });

  const unsubscribeAutoSave = registerAutoSave(() => save);

  // Map pointer click/tap selection
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (sim.screen !== 'playing') return;
    const norm = renderer.toNorm(e.clientX, e.clientY);
    const hitId = sim.hitTestTrain(norm.x, norm.y);
    if (hitId) {
      audio.playClick();
      sim.selectTrain(hitId);
      ui.sync(sim);
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      if (sim.screen === 'title') {
        e.preventDefault();
        audio.unlock();
        audio.playDispatch();
        sim.loadShift(0, 'playing');
        ui.showAlert(sim.shift.subtitle, 'info');
        ui.sync(sim);
        return;
      }
      if (ui.isHelpOpen()) {
        e.preventDefault();
        ui.closeHelp();
        return;
      }
      if (sim.screen === 'playing' && e.code === 'Space') {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'BUTTON' && activeTag !== 'INPUT') {
          e.preventDefault();
          audio.unlock();
          const sel = sim.getSelectedTrain();
          if (sel && sel.status === 'holding') {
            sim.dispatchTrainNow(sel.spec.id);
            ui.sync(sim);
          }
        }
      }
    }

    if (sim.screen !== 'playing') return;

    const sel = sim.getSelectedTrain();
    if (e.key >= '1' && e.key <= '5') {
      const idx = Number(e.key) - 1;
      if (sim.commuters[idx]) {
        audio.playClick();
        sim.selectTrain(sim.commuters[idx].spec.id);
        ui.sync(sim);
      }
    } else if (e.code === 'ArrowUp' && sel) {
      e.preventDefault();
      audio.playClick();
      sim.setTrainSpeed(sel.spec.id, sel.speedKmh + 10);
      ui.sync(sim);
    } else if (e.code === 'ArrowDown' && sel) {
      e.preventDefault();
      audio.playClick();
      sim.setTrainSpeed(sel.spec.id, sel.speedKmh - 10);
      ui.sync(sim);
    } else if (e.code === 'ArrowRight' && sel && sel.status === 'holding') {
      e.preventDefault();
      audio.playClick();
      sim.setTrainDelay(sel.spec.id, sel.delayMin + 5);
      ui.sync(sim);
    } else if (e.code === 'ArrowLeft' && sel && sel.status === 'holding') {
      e.preventDefault();
      audio.playClick();
      sim.setTrainDelay(sel.spec.id, sel.delayMin - 5);
      ui.sync(sim);
    } else if (e.key === 'm' || e.key === 'M') {
      save.muted = audio.toggleMute();
      persistSave(save);
      ui.sync(sim);
    } else if (e.key === 'h' || e.key === 'H') {
      if (ui.isHelpOpen()) ui.closeHelp();
      else ui.openHelp();
    }
  });

  // Hardware gamepad polling (optional controller support)
  let prevButtons: boolean[] = [];
  function pollGamepad(): void {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;
    const pressed = (idx: number): boolean =>
      Boolean(gp.buttons[idx]?.pressed) && !prevButtons[idx];

    if (sim.screen === 'title' && (pressed(0) || pressed(9))) {
      audio.unlock();
      sim.loadShift(0, 'playing');
      ui.sync(sim);
    } else if (sim.screen === 'playing') {
      const sel = sim.getSelectedTrain();
      if (pressed(0) && sel && sel.status === 'holding') {
        sim.dispatchTrainNow(sel.spec.id);
        ui.sync(sim);
      }
      if (pressed(12) && sel) {
        sim.setTrainSpeed(sel.spec.id, sel.speedKmh + 10);
        ui.sync(sim);
      }
      if (pressed(13) && sel) {
        sim.setTrainSpeed(sel.spec.id, sel.speedKmh - 10);
        ui.sync(sim);
      }
      if (pressed(4) || pressed(5)) {
        const curIdx = sim.commuters.findIndex((c) => c.spec.id === sim.selectedTrainId);
        const dir = pressed(5) ? 1 : -1;
        const next = (curIdx + dir + sim.commuters.length) % sim.commuters.length;
        sim.selectTrain(sim.commuters[next].spec.id);
        ui.sync(sim);
      }
    }

    prevButtons = gp.buttons.map((b) => b.pressed);
  }

  // Responsive resize
  const onResize = () => renderer.resize();
  window.addEventListener('resize', onResize);
  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
    window.removeEventListener('resize', onResize);
  });

  // Expose typed window.game handle for deterministic testing & inspection
  const gameHandle = {
    get state() {
      const arrivedCount = sim.commuters.filter((c) => c.status === 'arrived').length;
      return {
        screen: sim.screen,
        score: sim.score,
        lives: Math.max(0, MAX_INCIDENTS - sim.incidents),
        shiftIndex: sim.shiftIndex,
        clockMin: Math.round(sim.clockMin * 10) / 10,
        selectedTrainId: sim.selectedTrainId,
        goldEligible: sim.isGoldEligible(),
        player: {
          arrivedCount,
          totalTrains: sim.commuters.length,
          incidents: sim.incidents,
        },
      };
    },
    sim(seconds: number) {
      const stepDt = 1 / 30;
      const steps = Math.max(1, Math.round(seconds / stepDt));
      for (let i = 0; i < steps; i++) {
        sim.step(stepDt);
      }
      renderer.render(sim);
      ui.sync(sim);
    },
    pause() {
      sim.paused = true;
    },
    resume() {
      sim.paused = false;
    },
    startShift(index: number) {
      sim.loadShift(index, 'playing');
      ui.sync(sim);
      renderer.render(sim);
    },
  };
  window.game = gameHandle;

  // Initial render & UI sync
  ui.updateSaveDisplay(save);
  ui.sync(sim);
  renderer.render(sim);

  // Main animation loop
  let lastTs = performance.now();
  let uiSyncAccum = 0;

  function frame(now: number): void {
    const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;

    pollGamepad();

    // Pause simulation while Help modal is open
    const wasPaused = sim.paused;
    if (ui.isHelpOpen()) {
      sim.paused = true;
    }
    sim.step(dt);
    if (ui.isHelpOpen()) {
      sim.paused = wasPaused;
    }

    renderer.render(sim);

    uiSyncAccum += dt;
    if (uiSyncAccum >= 0.08) {
      uiSyncAccum = 0;
      ui.sync(sim);
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

bootstrap();
