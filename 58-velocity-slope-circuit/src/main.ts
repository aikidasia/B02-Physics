import Phaser from 'phaser';
import { AudioEngine } from './audio';
import { TelemetryGraphRenderer } from './graphRenderer';
import {
  evaluateRun,
  getEffectiveLimits,
  samplePlanAtTime,
  simulateTrajectory,
} from './physics';
import {
  DEFAULT_SAVE,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
} from './platform';
import { STAGES, UPGRADES } from './stages';
import { enableTileSpriteHardwareRepeat, TrackScene } from './TrackScene';
import {
  MedalTier,
  RunStatus,
  RunSummary,
  SaveData,
  ScreenState,
  StageConfig,
  TrajectoryPlan,
  TuningParams,
} from './types';

const MEDAL_RANK: Record<MedalTier, number> = {
  NONE: 0,
  BRONZE: 1,
  SILVER: 2,
  GOLD: 3,
};

class VelocitySlopeCircuitApp {
  private audio = new AudioEngine();
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: ScreenState = 'title';
  private runStatus: RunStatus = 'planning';
  private paused = false;

  private stageIndex = 0;
  private tuning: TuningParams = { ...STAGES[0].initialTuning };
  private plan: TrajectoryPlan;
  private runTime = 0;
  private liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
  private lastSummary: RunSummary | null = null;
  private lastRafMs = 0;
  private sceneReady = false;

  private trackScene: TrackScene;
  private phaserGame: Phaser.Game;
  private graphRenderer: TelemetryGraphRenderer;
  private unsubscribeAutoSave: () => void = () => {};

  // DOM References
  private elHudVel = document.getElementById('hud-vel')!;
  private elHudDist = document.getElementById('hud-dist')!;
  private elHudAccel = document.getElementById('hud-accel')!;
  private elHudWeather = document.getElementById('hud-weather')!;
  private elHudTd = document.getElementById('hud-td')!;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elBtnUpgrades = document.getElementById('btn-upgrades') as HTMLButtonElement;

  private elReadoutArea = document.getElementById('readout-area')!;
  private elReadoutTarget = document.getElementById('readout-target')!;
  private elReadoutPeak = document.getElementById('readout-peak')!;
  private elReadoutLiveA = document.getElementById('readout-live-a')!;
  private elReadoutJerk = document.getElementById('readout-jerk')!;

  private elStageKicker = document.getElementById('stage-kicker')!;
  private elStageName = document.getElementById('stage-name')!;
  private elTargetSlopeHint = document.getElementById('target-slope-hint')!;
  private elTargetBrakeHint = document.getElementById('target-brake-hint')!;
  private elTargetRegenHint = document.getElementById('target-regen-hint')!;

  private elValAccel = document.getElementById('val-accel')!;
  private elValBrakeTime = document.getElementById('val-brake-time')!;
  private elValBrakeDecel = document.getElementById('val-brake-decel')!;

  private sliderAccel = document.getElementById('slider-accel') as HTMLInputElement;
  private sliderBrakeTime = document.getElementById('slider-brake-time') as HTMLInputElement;
  private sliderBrakeDecel = document.getElementById('slider-brake-decel') as HTMLInputElement;

  private btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  private btnStagePrev = document.getElementById('btn-stage-prev') as HTMLButtonElement;
  private btnStageNext = document.getElementById('btn-stage-next') as HTMLButtonElement;

  private overlayTitle = document.getElementById('overlay-title')!;
  private btnStartGame = document.getElementById('btn-start-game') as HTMLButtonElement;

  private overlayResult = document.getElementById('overlay-result')!;
  private resultCard = document.getElementById('result-card')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultMedal = document.getElementById('result-medal')!;
  private resDist = document.getElementById('res-dist')!;
  private resErr = document.getElementById('res-err')!;
  private resSlope = document.getElementById('res-slope')!;
  private resReward = document.getElementById('res-reward')!;
  private resultNote = document.getElementById('result-note')!;
  private btnResRetry = document.getElementById('btn-res-retry') as HTMLButtonElement;
  private btnResNext = document.getElementById('btn-res-next') as HTMLButtonElement;

  private overlayUpgrades = document.getElementById('overlay-upgrades')!;
  private upgBalance = document.getElementById('upg-balance')!;
  private upgradeList = document.getElementById('upgrade-list')!;
  private btnUpgClose = document.getElementById('btn-upg-close') as HTMLButtonElement;

  constructor() {
    this.plan = simulateTrajectory(this.currentStage(), this.tuning, this.save.purchasedUpgrades);

    this.graphRenderer = new TelemetryGraphRenderer(
      document.getElementById('canvas-vt') as HTMLCanvasElement,
      document.getElementById('canvas-jerk') as HTMLCanvasElement,
      {
        onDragNode: (newBrakeTime, newAccel) => {
          if (this.runStatus !== 'planning') return;
          this.tuning.brakeTime = newBrakeTime;
          this.tuning.accel = newAccel;
          this.recomputePlan();
        },
      }
    );

    this.trackScene = new TrackScene(() => {
      this.sceneReady = true;
      this.trackScene.configureStage(this.currentStage());
    });

    const container = document.getElementById('track-stage')!;
    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: container.clientWidth || 960,
      height: container.clientHeight || 300,
      backgroundColor: '#070d18',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat,
      },
      scene: [this.trackScene],
    });

    // Handle WebGL context loss safely
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.bindUI();
    this.registerWindowHandle();
    this.hydrateSave();
    this.syncStageUI();
    this.startLoop();
  }

  private currentStage(): StageConfig {
    return STAGES[this.stageIndex];
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadSaveData();
    this.audio.setMuted(this.save.muted);
    this.updateMuteButton();
    this.recomputePlan();
    this.syncStageUI();
    this.unsubscribeAutoSave = registerAutoSave(() => this.save);
  }

  private bindUI(): void {
    const unlockOnce = () => this.audio.unlock();

    // Start CTA (tapping button or pressing Enter/Space on title enters cockpit)
    this.btnStartGame.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.6);
      this.startFromTitle();
    });

    // Touch-friendly: tapping anywhere on the title backdrop also starts
    this.overlayTitle.addEventListener('click', (e) => {
      if (e.target === this.overlayTitle) {
        unlockOnce();
        this.audio.play('click', 0.6);
        this.startFromTitle();
      }
    });

    this.btnLaunch.addEventListener('click', () => {
      unlockOnce();
      if (this.runStatus === 'running') {
        this.audio.play('click', 0.5);
        this.resetRun();
      } else {
        this.launchRun();
      }
    });

    this.btnReset.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.5);
      this.resetRun();
    });

    this.btnStagePrev.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.5);
      const next = (this.stageIndex - 1 + STAGES.length) % STAGES.length;
      this.selectStage(STAGES[next].id);
    });

    this.btnStageNext.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.5);
      const next = (this.stageIndex + 1) % STAGES.length;
      this.selectStage(STAGES[next].id);
    });

    this.sliderAccel.addEventListener('input', () => {
      unlockOnce();
      if (this.runStatus !== 'planning') this.resetRun();
      this.tuning.accel = Number(this.sliderAccel.value);
      this.recomputePlan();
    });

    this.sliderBrakeTime.addEventListener('input', () => {
      unlockOnce();
      if (this.runStatus !== 'planning') this.resetRun();
      this.tuning.brakeTime = Number(this.sliderBrakeTime.value);
      this.recomputePlan();
    });

    this.sliderBrakeDecel.addEventListener('input', () => {
      unlockOnce();
      if (this.runStatus !== 'planning') this.resetRun();
      this.tuning.brakeDecel = Number(this.sliderBrakeDecel.value);
      this.recomputePlan();
    });

    // Fine +/- step buttons
    document.querySelectorAll<HTMLButtonElement>('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        unlockOnce();
        this.audio.play('click', 0.45);
        if (this.runStatus !== 'planning') this.resetRun();
        const key = btn.dataset.step as keyof TuningParams;
        const dir = Number(btn.dataset.dir || '1');
        const { maxBrake } = getEffectiveLimits(this.currentStage(), this.save.purchasedUpgrades);
        if (key === 'accel') {
          this.tuning.accel = Math.max(2, Math.min(14, Number((this.tuning.accel + dir * 0.2).toFixed(1))));
        } else if (key === 'brakeTime') {
          this.tuning.brakeTime = Math.max(1.5, Math.min(12, Number((this.tuning.brakeTime + dir * 0.1).toFixed(1))));
        } else if (key === 'brakeDecel') {
          this.tuning.brakeDecel = Math.max(2, Math.min(maxBrake, Number((this.tuning.brakeDecel + dir * 0.2).toFixed(1))));
        }
        this.recomputePlan();
      });
    });

    // Result modal actions
    this.btnResRetry.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.5);
      this.overlayResult.classList.add('hidden');
      this.resetRun();
    });

    this.btnResNext.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.6);
      this.overlayResult.classList.add('hidden');
      const nextIdx = (this.stageIndex + 1) % STAGES.length;
      this.selectStage(STAGES[nextIdx].id);
    });

    // Regen Boost Upgrade Lab
    this.elBtnUpgrades.addEventListener('click', () => {
      unlockOnce();
      this.audio.play('click', 0.55);
      this.renderUpgradesModal();
      this.overlayUpgrades.classList.remove('hidden');
    });

    this.btnUpgClose.addEventListener('click', () => {
      this.audio.play('click', 0.5);
      this.overlayUpgrades.classList.add('hidden');
    });

    // Mute toggle
    this.elBtnMute.addEventListener('click', () => {
      unlockOnce();
      this.save.muted = !this.save.muted;
      this.audio.setMuted(this.save.muted);
      this.updateMuteButton();
      persistSaveData(this.save);
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (this.screen === 'title') {
          e.preventDefault();
          unlockOnce();
          this.startFromTitle();
          return;
        }
        if (!this.overlayResult.classList.contains('hidden')) {
          e.preventDefault();
          this.overlayResult.classList.add('hidden');
          this.resetRun();
          return;
        }
        if (this.overlayUpgrades.classList.contains('hidden')) {
          e.preventDefault();
          unlockOnce();
          if (this.runStatus === 'running') this.resetRun();
          else this.launchRun();
        }
      } else if (e.code === 'KeyR' && this.screen === 'playing') {
        this.resetRun();
      } else if (e.code === 'KeyM') {
        this.elBtnMute.click();
      } else if (this.screen === 'playing' && this.runStatus === 'planning') {
        if (e.code === 'ArrowRight') {
          this.tuning.brakeTime = Math.min(12, Number((this.tuning.brakeTime + 0.1).toFixed(1)));
          this.recomputePlan();
        } else if (e.code === 'ArrowLeft') {
          this.tuning.brakeTime = Math.max(1.5, Number((this.tuning.brakeTime - 0.1).toFixed(1)));
          this.recomputePlan();
        } else if (e.code === 'ArrowUp') {
          this.tuning.accel = Math.min(14, Number((this.tuning.accel + 0.2).toFixed(1)));
          this.recomputePlan();
        } else if (e.code === 'ArrowDown') {
          this.tuning.accel = Math.max(2, Number((this.tuning.accel - 0.2).toFixed(1)));
          this.recomputePlan();
        }
      }
    });
  }

  private updateMuteButton(): void {
    this.elBtnMute.textContent = this.save.muted ? 'SFX OFF' : 'SFX ON';
  }

  public startFromTitle(): void {
    this.screen = 'playing';
    document.getElementById('app')?.classList.remove('title-active');
    this.overlayTitle.classList.add('hidden');
    this.audio.setRainAmbience(this.currentStage().wet);
    this.syncStageUI();
  }

  public selectStage(stageId: number): void {
    const idx = STAGES.findIndex((s) => s.id === stageId);
    if (idx < 0) return;
    this.stageIndex = idx;
    const stage = this.currentStage();
    this.tuning = { ...stage.initialTuning };
    this.overlayResult.classList.add('hidden');
    this.resetRun();
    this.audio.setRainAmbience(stage.wet);
    if (this.sceneReady) {
      this.trackScene.configureStage(stage);
    }
    this.syncStageUI();
  }

  private recomputePlan(): void {
    const stage = this.currentStage();
    const { maxBrake } = getEffectiveLimits(stage, this.save.purchasedUpgrades);
    this.tuning.brakeDecel = Math.min(this.tuning.brakeDecel, maxBrake);
    this.plan = simulateTrajectory(stage, this.tuning, this.save.purchasedUpgrades);
    this.syncTuningInputs();
  }

  private syncStageUI(): void {
    const stage = this.currentStage();
    const medal = this.save.stageMedals[stage.id];
    const medalTag = medal && medal !== 'NONE' ? ` · ${medal}` : '';
    this.elStageKicker.textContent = `${stage.code} / 0${STAGES.length} · ${stage.wet ? 'WET' : 'DRY'}${medalTag}`;
    this.elStageName.textContent = stage.name;

    this.elHudWeather.textContent = stage.wet
      ? `WET TARMAC (${Math.round(getEffectiveLimits(stage, this.save.purchasedUpgrades).friction * 100)}% GRIP)`
      : 'DRY TARMAC (100% GRIP)';
    this.elHudWeather.classList.toggle('wet', stage.wet);

    this.elHudTd.textContent = String(this.save.telemetryData);
    this.elReadoutTarget.textContent = `${stage.targetDistance} m`;
    this.elTargetSlopeHint.textContent = `TGT +${stage.targetAccel.toFixed(1)} m/s²`;
    this.elTargetBrakeHint.textContent = stage.wet
      ? `OPT ${this.plan.optimalBrakeTime.toFixed(1)}s BRACKET`
      : 'DRAG PEAK NODE';

    const { maxBrake } = getEffectiveLimits(stage, this.save.purchasedUpgrades);
    this.sliderBrakeDecel.max = String(maxBrake);
    this.elTargetRegenHint.textContent = `MAX −${maxBrake.toFixed(1)} m/s²`;

    this.syncTuningInputs();
    this.updateLiveHudReadouts();
  }

  private syncTuningInputs(): void {
    this.sliderAccel.value = String(this.tuning.accel);
    this.sliderBrakeTime.value = String(this.tuning.brakeTime);
    this.sliderBrakeDecel.value = String(this.tuning.brakeDecel);

    this.elValAccel.textContent = `+${this.tuning.accel.toFixed(1)} m/s²`;
    this.elValBrakeTime.textContent = `${this.tuning.brakeTime.toFixed(1)} s`;
    this.elValBrakeDecel.textContent = `−${this.plan.effectiveBrakeDecel.toFixed(1)} m/s²`;

    this.elReadoutArea.textContent = `${this.plan.totalDistance.toFixed(1)} m`;
    this.elReadoutPeak.textContent = `${this.plan.peakVelocity.toFixed(1)} m/s`;
    this.elReadoutJerk.textContent = `${this.plan.peakJerk.toFixed(1)} m/s³`;

    if (this.currentStage().wet) {
      this.elTargetBrakeHint.textContent = `OPT ${this.plan.optimalBrakeTime.toFixed(1)}s BRACKET`;
    }
  }

  private updateLiveHudReadouts(): void {
    const stage = this.currentStage();
    this.elHudVel.textContent = `${this.liveState.v.toFixed(1)} m/s`;
    this.elHudDist.textContent = `${this.liveState.x.toFixed(1)} / ${stage.targetDistance} m`;
    const sign = this.liveState.a >= 0 ? '+' : '−';
    this.elHudAccel.textContent = `${sign}${Math.abs(this.liveState.a).toFixed(1)} m/s²`;
    this.elReadoutLiveA.textContent = `${sign}${Math.abs(this.liveState.a).toFixed(1)} m/s²`;
  }

  public launchRun(): void {
    if (this.screen === 'title') this.startFromTitle();
    this.overlayResult.classList.add('hidden');
    this.recomputePlan();
    this.runStatus = 'running';
    this.runTime = 0;
    this.liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
    this.lastSummary = null;
    this.graphRenderer.setInteractive(false);
    if (this.sceneReady) {
      this.trackScene.configureStage(this.currentStage());
    }
    this.btnLaunch.textContent = 'ABORT RUN';
    this.btnLaunch.classList.add('running');
    this.audio.play('launch', 0.72);
  }

  public resetRun(): void {
    this.runStatus = 'planning';
    this.runTime = 0;
    this.liveState = { x: 0, v: 0, a: 0, j: 0, t: 0 };
    this.graphRenderer.setInteractive(true);
    this.btnLaunch.textContent = 'LAUNCH RUN';
    this.btnLaunch.classList.remove('running');
    this.audio.updateMotorTelemetry(0, 0, false, this.currentStage().wet);
    if (this.sceneReady) {
      this.trackScene.configureStage(this.currentStage());
    }
    this.recomputePlan();
    this.updateLiveHudReadouts();
  }

  private stepSimulation(dt: number): void {
    if (this.paused || this.runStatus !== 'running') return;

    const stage = this.currentStage();
    // Play back at 1.45x real-time so drag runs feel punchy and responsive
    this.runTime += dt * 1.45;
    const sample = samplePlanAtTime(this.plan, this.runTime);
    this.liveState = {
      x: sample.x,
      v: sample.v,
      a: sample.a,
      j: sample.j,
      t: sample.t,
    };

    // Check foam barrier impact!
    if (sample.x >= stage.barrierDistance) {
      this.liveState.x = stage.barrierDistance;
      this.liveState.v = 0;
      if (this.sceneReady) {
        this.trackScene.setTelemetry(stage.barrierDistance, 0, 0);
        this.trackScene.triggerBarrierImpact();
      }
      this.audio.updateMotorTelemetry(0, 0, false, stage.wet);
      this.audio.play('crash', 0.85);
      this.finishRun(true, stage.barrierDistance);
      return;
    }

    if (this.sceneReady) {
      this.trackScene.setTelemetry(sample.x, sample.v, sample.a);
    }
    this.audio.updateMotorTelemetry(sample.v, sample.a, true, stage.wet);
    this.updateLiveHudReadouts();

    if (this.runTime >= this.plan.stopTime) {
      this.audio.updateMotorTelemetry(0, 0, false, stage.wet);
      this.finishRun(false, this.plan.totalDistance);
    }
  }

  private finishRun(impactedBarrier: boolean, finalDist: number): void {
    this.runStatus = 'finished';
    this.btnLaunch.textContent = 'LAUNCH RUN';
    this.btnLaunch.classList.remove('running');
    this.graphRenderer.setInteractive(true);

    const stage = this.currentStage();
    const summary = evaluateRun(
      stage,
      this.tuning,
      this.plan,
      this.save.purchasedUpgrades,
      impactedBarrier,
      finalDist
    );
    this.lastSummary = summary;

    // Update persistent progression
    this.save.telemetryData += summary.telemetryDataEarned;
    this.save.totalScore += summary.score;
    const prevMedal = this.save.stageMedals[stage.id] ?? 'NONE';
    if (MEDAL_RANK[summary.medal] > MEDAL_RANK[prevMedal]) {
      this.save.stageMedals[stage.id] = summary.medal;
    }
    if (summary.outcome === 'clean_stop' && stage.id >= this.save.unlockedStage) {
      this.save.unlockedStage = Math.min(STAGES.length, stage.id + 1);
    }
    persistSaveData(this.save);
    this.syncStageUI();

    if (summary.outcome === 'clean_stop') {
      this.audio.play('medal', 0.78);
    }

    // Populate result modal
    this.resultCard.classList.remove('fail', 'gold');
    if (summary.outcome !== 'clean_stop') {
      this.resultCard.classList.add('fail');
      this.resultTitle.textContent = impactedBarrier ? 'BARRIER IMPACT!' : summary.outcome === 'overshoot' ? 'PAD OVERSHOOT' : 'STOPPED SHORT';
      this.resultMedal.textContent = impactedBarrier ? 'CRASH' : summary.outcome === 'overshoot' ? 'OVER' : 'SHORT';
      this.resultMedal.className = `medal-badge ${impactedBarrier ? 'CRASH' : 'SHORT'}`;
    } else {
      if (summary.medal === 'GOLD') this.resultCard.classList.add('gold');
      this.resultTitle.textContent = 'FINISH PAD LOCKED';
      this.resultMedal.textContent = summary.medal;
      this.resultMedal.className = `medal-badge ${summary.medal}`;
    }

    this.resDist.textContent = `${summary.finalDistance.toFixed(1)} m / ${stage.targetDistance} m`;
    const errSign = summary.distanceError >= 0 ? '+' : '−';
    this.resErr.textContent = `${errSign}${Math.abs(summary.distanceError).toFixed(1)} m`;
    this.resSlope.textContent = `+${summary.accelSlope.toFixed(1)} / +${stage.targetAccel.toFixed(1)} m/s²`;
    this.resReward.textContent = `${summary.stopTime.toFixed(1)}s · +${summary.telemetryDataEarned} TD`;
    this.resultNote.textContent = summary.note;

    this.btnResNext.textContent = this.stageIndex < STAGES.length - 1 ? 'NEXT STAGE' : 'REPLAY CIRCUIT';
    this.overlayResult.classList.remove('hidden');
  }

  private renderUpgradesModal(): void {
    this.upgBalance.textContent = `${this.save.telemetryData} TD`;
    this.upgradeList.innerHTML = '';

    for (const upg of UPGRADES) {
      const owned = this.save.purchasedUpgrades.includes(upg.id);
      const canAfford = this.save.telemetryData >= upg.cost;

      const row = document.createElement('div');
      row.className = 'upgrade-item';

      const info = document.createElement('div');
      info.className = 'upgrade-info';
      const h4 = document.createElement('h4');
      h4.textContent = upg.name;
      const p = document.createElement('p');
      p.textContent = upg.description;
      info.appendChild(h4);
      info.appendChild(p);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `btn-buy${owned ? ' owned' : ''}`;
      btn.textContent = owned ? 'INSTALLED' : `${upg.cost} TD`;
      btn.disabled = owned || !canAfford;

      btn.addEventListener('click', () => {
        if (owned || this.save.telemetryData < upg.cost) return;
        this.save.telemetryData -= upg.cost;
        this.save.purchasedUpgrades.push(upg.id);
        this.audio.play('upgrade', 0.8);
        persistSaveData(this.save);
        this.recomputePlan();
        this.syncStageUI();
        this.renderUpgradesModal();
      });

      row.appendChild(info);
      row.appendChild(btn);
      this.upgradeList.appendChild(row);
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.screen !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    if (this.runStatus === 'planning') {
      const lx = pad.axes[0] ?? 0;
      const ly = pad.axes[1] ?? 0;
      let changed = false;
      if (Math.abs(lx) > 0.25) {
        this.tuning.brakeTime = Math.max(1.5, Math.min(12, Number((this.tuning.brakeTime + lx * dt * 2.5).toFixed(1))));
        changed = true;
      }
      if (Math.abs(ly) > 0.25) {
        this.tuning.accel = Math.max(2, Math.min(14, Number((this.tuning.accel - ly * dt * 3.0).toFixed(1))));
        changed = true;
      }
      if (changed) this.recomputePlan();
      if (pad.buttons[0]?.pressed) {
        this.launchRun();
      }
    }
  }

  private startLoop(): void {
    const tick = (nowMs: number) => {
      const dt = this.lastRafMs > 0 ? Math.min(0.05, (nowMs - this.lastRafMs) / 1000) : 1 / 60;
      this.lastRafMs = nowMs;

      this.pollHardwareGamepad(dt);
      this.stepSimulation(dt);
      this.graphRenderer.render(
        this.currentStage(),
        this.tuning,
        this.plan,
        this.runStatus === 'planning' ? 0 : this.runTime,
        this.runStatus === 'running',
        nowMs
      );

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  private registerWindowHandle(): void {
    const app = this;
    window.game = {
      get state() {
        return {
          screen: app.screen,
          score: app.save.totalScore,
          lives: 1,
          stageId: app.currentStage().id,
          runStatus: app.runStatus,
          telemetryData: app.save.telemetryData,
          player: { ...app.liveState },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          app.stepSimulation(stepDt);
        }
      },
      pause() {
        app.paused = true;
      },
      resume() {
        app.paused = false;
      },
      startFromTitle() {
        app.startFromTitle();
      },
      launchRun() {
        app.launchRun();
      },
      resetRun() {
        app.resetRun();
      },
      selectStage(stageId: number) {
        app.selectStage(stageId);
      },
      setTuning(partial: Partial<TuningParams>) {
        if (partial.accel !== undefined) app.tuning.accel = partial.accel;
        if (partial.brakeTime !== undefined) app.tuning.brakeTime = partial.brakeTime;
        if (partial.brakeDecel !== undefined) app.tuning.brakeDecel = partial.brakeDecel;
        app.recomputePlan();
        app.syncStageUI();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]);
    } catch {
      // proceed immediately
    }
  }
  new VelocitySlopeCircuitApp();
}

boot();
