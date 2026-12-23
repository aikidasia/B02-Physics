import { GAUGE_MAX_AC, clamp } from './physics';
import type { SpeedMultiplier, TelemetrySnapshot } from './types';
import type { StationScene } from './scenes/StationScene';
import type { AudioManager } from './audio';

export class HudController {
  private readonly hudLayer = document.getElementById('hud-layer')!;
  private readonly alarmFrame = document.getElementById('alarm-frame')!;
  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly gameoverOverlay = document.getElementById('gameover-overlay')!;

  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private readonly btnTether = document.getElementById('btn-tether-action') as HTMLButtonElement;

  private readonly sliderV = document.getElementById('slider-v') as HTMLInputElement;
  private readonly sliderR = document.getElementById('slider-r') as HTMLInputElement;
  private readonly valV = document.getElementById('val-v')!;
  private readonly valR = document.getElementById('val-r')!;

  private readonly missionCode = document.getElementById('hud-mission-code')!;
  private readonly missionName = document.getElementById('hud-mission-name')!;
  private readonly progressPct = document.getElementById('hud-progress-pct')!;
  private readonly progressFill = document.getElementById('hud-progress-fill')!;

  private readonly targetAcEl = document.getElementById('hud-target-ac')!;
  private readonly marginAcEl = document.getElementById('hud-margin-ac')!;
  private readonly acLiveEl = document.getElementById('hud-ac-live')!;
  private readonly eqVEl = document.getElementById('hud-eq-v')!;
  private readonly eqREl = document.getElementById('hud-eq-r')!;
  private readonly targetZoneEl = document.getElementById('hud-target-zone')!;
  private readonly acNeedleEl = document.getElementById('hud-ac-needle')!;
  private readonly gStateEl = document.getElementById('hud-g-state')!;

  private readonly scoreEl = document.getElementById('hud-score')!;
  private readonly pipsEl = document.getElementById('hud-integrity-pips')!;
  private readonly tensionEl = document.getElementById('hud-tension')!;
  private readonly alertBanner = document.getElementById('alert-banner')!;

  private readonly goScore = document.getElementById('go-score')!;
  private readonly goBest = document.getElementById('go-best')!;
  private readonly goMissions = document.getElementById('go-missions')!;
  private readonly goReason = document.getElementById('gameover-reason')!;
  private readonly controlsHint = document.getElementById('controls-hint')!;

  private readonly speedButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.speed-btn'),
  );

  private scene: StationScene;
  private audio: AudioManager;
  private isDraggingV = false;
  private isDraggingR = false;

  constructor(scene: StationScene, audio: AudioManager) {
    this.scene = scene;
    this.audio = audio;

    // Device-aware control hint
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.controlsHint.textContent = 'Drag sliders or tap +/− to tune v & r • Tap red hub hatches to seal';
    }

    this.bindControls();

    this.scene.bus.on('ready', () => {
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'LAUNCH FLIGHT DECK';
    });

    this.scene.bus.on('telemetry', (snap: TelemetrySnapshot) => {
      this.render(snap);
    });
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.audio.unlock();
      this.scene.startGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.audio.unlock();
      this.scene.restartGame();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
    });

    // Velocity slider
    this.sliderV.addEventListener('pointerdown', () => {
      this.audio.unlock();
      this.isDraggingV = true;
    });
    const endV = () => {
      this.isDraggingV = false;
    };
    this.sliderV.addEventListener('pointerup', endV);
    this.sliderV.addEventListener('pointercancel', endV);
    this.sliderV.addEventListener('input', () => {
      const nextV = parseFloat(this.sliderV.value);
      this.scene.setParams(nextV, this.scene.getTelemetry().r);
    });

    // Radius slider
    this.sliderR.addEventListener('pointerdown', () => {
      this.audio.unlock();
      this.isDraggingR = true;
    });
    const endR = () => {
      this.isDraggingR = false;
    };
    this.sliderR.addEventListener('pointerup', endR);
    this.sliderR.addEventListener('pointercancel', endR);
    this.sliderR.addEventListener('input', () => {
      const nextR = parseFloat(this.sliderR.value);
      this.scene.setParams(this.scene.getTelemetry().v, nextR);
    });

    // Step buttons
    document.getElementById('btn-v-minus')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click', 0.45);
      this.scene.adjustV(-0.5);
    });
    document.getElementById('btn-v-plus')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click', 0.45);
      this.scene.adjustV(0.5);
    });
    document.getElementById('btn-r-minus')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click', 0.45);
      this.scene.adjustR(-2);
    });
    document.getElementById('btn-r-plus')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSfx('ui_click', 0.45);
      this.scene.adjustR(2);
    });

    // Speed multiplier buttons
    for (const btn of this.speedButtons) {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        const mult = Number(btn.dataset.speed) as SpeedMultiplier;
        this.scene.setSpeedMultiplier(mult);
      });
    }

    // Cut tether / reconnect pods button
    this.btnTether.addEventListener('click', () => {
      this.audio.unlock();
      const snap = this.scene.getTelemetry();
      if (snap.detachedCount > 0) {
        this.scene.reconnectPods();
      } else {
        this.scene.cutTether();
      }
    });
  }

  private render(snap: TelemetrySnapshot): void {
    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', snap.screen !== 'title');
    this.gameoverOverlay.classList.toggle('hidden', snap.screen !== 'gameover');
    this.hudLayer.classList.toggle('visible', snap.screen === 'playing');
    this.alarmFrame.classList.toggle('alarm-active', snap.alarmActive);

    if (snap.screen === 'gameover') {
      this.goScore.textContent = String(snap.score);
      this.goBest.textContent = String(snap.bestScore);
      this.goMissions.textContent = String(snap.missionsCleared);
      this.goReason.textContent = snap.gameoverReason || 'Station integrity lost.';
      return;
    }

    // Mission & progress
    this.missionCode.textContent = snap.missionCode;
    this.missionName.textContent = snap.missionName;
    const pct = Math.round(snap.progress * 100);
    this.progressPct.textContent = `${pct}%`;
    this.progressFill.style.width = `${pct}%`;

    // Live formula & gravity meter
    this.targetAcEl.textContent = snap.targetAc.toFixed(2);
    this.marginAcEl.textContent = snap.tolerance.toFixed(2);
    this.acLiveEl.textContent = `${snap.ac.toFixed(2)} m/s²`;
    this.acLiveEl.className =
      snap.gravityStatus === 'nominal'
        ? 'ac-val'
        : snap.gravityStatus === 'critical_high_g'
          ? 'ac-val danger'
          : 'ac-val warn';
    this.eqVEl.textContent = snap.v.toFixed(1);
    this.eqREl.textContent = snap.r.toFixed(0);

    const lowPct = clamp(((snap.targetAc - snap.tolerance) / GAUGE_MAX_AC) * 100, 0, 100);
    const highPct = clamp(((snap.targetAc + snap.tolerance) / GAUGE_MAX_AC) * 100, 0, 100);
    this.targetZoneEl.style.left = `${lowPct}%`;
    this.targetZoneEl.style.width = `${Math.max(2, highPct - lowPct)}%`;

    const needlePct = clamp((snap.ac / GAUGE_MAX_AC) * 100, 0, 100);
    this.acNeedleEl.style.left = `${needlePct}%`;

    const gVal = snap.ac / 9.8;
    const stateLabel =
      snap.gravityStatus === 'nominal'
        ? `NOMINAL ${gVal.toFixed(2)} G`
        : snap.gravityStatus === 'low_g'
          ? `LOW-G ${gVal.toFixed(2)} G`
          : `HIGH-G ${gVal.toFixed(2)} G`;
    this.gStateEl.textContent = stateLabel;

    // Score & integrity
    this.scoreEl.textContent = String(snap.score);
    const pips = this.pipsEl.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('lost', i >= snap.lives);
    }

    // Sliders & readouts
    if (!this.isDraggingV) {
      this.sliderV.value = snap.v.toFixed(1);
    }
    if (!this.isDraggingR) {
      this.sliderR.value = snap.r.toFixed(0);
    }
    this.valV.textContent = `${snap.v.toFixed(1)} m/s`;
    this.valR.textContent = `${snap.r.toFixed(0)} m`;
    this.tensionEl.textContent = `${snap.tensionKN.toFixed(1)} kN`;

    // Speed buttons
    for (const btn of this.speedButtons) {
      btn.classList.toggle('active', Number(btn.dataset.speed) === snap.speedMultiplier);
    }

    // Tether button mode
    if (snap.detachedCount > 0) {
      this.btnTether.textContent = 'RECONNECT PODS';
      this.btnTether.classList.add('recover');
    } else {
      this.btnTether.textContent = 'CUT TETHER';
      this.btnTether.classList.remove('recover');
    }

    // Alert banner
    if (snap.alertText) {
      this.alertBanner.textContent = snap.alertText;
      this.alertBanner.className = `show ${snap.alertLevel || 'info'}`;
    } else {
      this.alertBanner.className = '';
    }
  }
}
