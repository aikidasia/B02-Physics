import { predictFrequenciesForSpeed } from './doppler';
import type { HudSnapshot } from './types';

export interface HudCallbacks {
  onStart: () => void;
  onPulse: () => void;
  onSubmit: (action: 'cite' | 'clear', estSpeed: number) => void;
  onCycleTarget: () => void;
  onToggleMute: () => boolean;
}

export class HudController {
  private callbacks: HudCallbacks;
  private estSpeed = 200;
  private lastTargetId: number | null = null;
  private lastFeedbackSeq = 0;

  // DOM Elements
  private titleOverlay!: HTMLElement;
  private gameoverOverlay!: HTMLElement;
  private hudRoot!: HTMLElement;

  // Top bar
  private elShift!: HTMLElement;
  private elProgress!: HTMLElement;
  private elScore!: HTMLElement;
  private elStreak!: HTMLElement;
  private elWaveSpeed!: HTMLElement;
  private elIntegrity!: HTMLElement;
  private btnMute!: HTMLButtonElement;

  // Banner & feedback
  private elBanner!: HTMLElement;
  private elBannerTitle!: HTMLElement;
  private elBannerSub!: HTMLElement;
  private elFeedback!: HTMLElement;

  // Console
  private elTargetCallsign!: HTMLElement;
  private elTargetKind!: HTMLElement;
  private elTargetLimit!: HTMLElement;
  private elSmogBadge!: HTMLElement;
  private elF0!: HTMLElement;
  private elCVal!: HTMLElement;
  private elFFront!: HTMLElement;
  private elFBack!: HTMLElement;
  private elFormulaHint!: HTMLElement;
  private elGateFill!: HTMLElement;

  // Estimator
  private sliderSpeed!: HTMLInputElement;
  private elEstSpeed!: HTMLElement;
  private elPredReadout!: HTMLElement;
  private elLimitMarker!: HTMLElement;
  private elMachMarker!: HTMLElement;
  private btnMinus!: HTMLButtonElement;
  private btnPlus!: HTMLButtonElement;
  private btnCite!: HTMLButtonElement;
  private btnClear!: HTMLButtonElement;
  private btnPulse!: HTMLButtonElement;
  private elPulseFill!: HTMLElement;
  private elPulseLabel!: HTMLElement;
  private elCitationLog!: HTMLElement;

  // Gameover summary
  private elGoScore!: HTMLElement;
  private elGoBest!: HTMLElement;
  private elGoAcc!: HTMLElement;
  private elGoStreak!: HTMLElement;
  private elGoMach!: HTMLElement;

  private lastSnapshot: HudSnapshot | null = null;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;
    this.bindElements();
    this.bindEvents();
  }

  private q<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing HUD element #${id}`);
    return el as T;
  }

  private bindElements(): void {
    this.titleOverlay = this.q('title-overlay');
    this.gameoverOverlay = this.q('gameover-overlay');
    this.hudRoot = this.q('hud-root');

    this.elShift = this.q('hud-shift');
    this.elProgress = this.q('hud-progress');
    this.elScore = this.q('hud-score');
    this.elStreak = this.q('hud-streak');
    this.elWaveSpeed = this.q('hud-c-speed');
    this.elIntegrity = this.q('hud-integrity');
    this.btnMute = this.q('btn-mute');

    this.elBanner = this.q('shift-banner');
    this.elBannerTitle = this.q('banner-title');
    this.elBannerSub = this.q('banner-sub');
    this.elFeedback = this.q('feedback-toast');

    this.elTargetCallsign = this.q('target-callsign');
    this.elTargetKind = this.q('target-kind');
    this.elTargetLimit = this.q('target-limit');
    this.elSmogBadge = this.q('smog-badge');
    this.elF0 = this.q('val-f0');
    this.elCVal = this.q('val-c');
    this.elFFront = this.q('val-ffront');
    this.elFBack = this.q('val-fback');
    this.elFormulaHint = this.q('formula-hint');
    this.elGateFill = this.q('gate-progress-fill');

    this.sliderSpeed = this.q('speed-slider');
    this.elEstSpeed = this.q('est-speed-val');
    this.elPredReadout = this.q('pred-readout');
    this.elLimitMarker = this.q('slider-limit-marker');
    this.elMachMarker = this.q('slider-mach-marker');
    this.btnMinus = this.q('btn-speed-minus');
    this.btnPlus = this.q('btn-speed-plus');
    this.btnCite = this.q('btn-cite');
    this.btnClear = this.q('btn-clear');
    this.btnPulse = this.q('btn-pulse');
    this.elPulseFill = this.q('pulse-cd-fill');
    this.elPulseLabel = this.q('pulse-label');
    this.elCitationLog = this.q('citation-log');

    this.elGoScore = this.q('go-score');
    this.elGoBest = this.q('go-best');
    this.elGoAcc = this.q('go-acc');
    this.elGoStreak = this.q('go-streak');
    this.elGoMach = this.q('go-mach');
  }

  private bindEvents(): void {
    const btnStart = this.q<HTMLButtonElement>('btn-start');
    const btnRestart = this.q<HTMLButtonElement>('btn-restart');
    const btnNextTarget = this.q<HTMLButtonElement>('btn-next-target');

    btnStart.addEventListener('click', () => this.callbacks.onStart());
    btnRestart.addEventListener('click', () => this.callbacks.onStart());
    btnNextTarget.addEventListener('click', () => this.callbacks.onCycleTarget());

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
      this.btnMute.classList.toggle('is-muted', muted);
    });

    this.sliderSpeed.addEventListener('input', () => {
      this.setEstimatedSpeed(Number(this.sliderSpeed.value));
    });

    this.btnMinus.addEventListener('click', () => this.nudgeSpeed(-10));
    this.btnPlus.addEventListener('click', () => this.nudgeSpeed(10));

    this.btnCite.addEventListener('click', () => {
      this.callbacks.onSubmit('cite', this.estSpeed);
    });

    this.btnClear.addEventListener('click', () => {
      this.callbacks.onSubmit('clear', this.estSpeed);
    });

    this.btnPulse.addEventListener('click', () => {
      this.callbacks.onPulse();
    });

    // Update control hints for coarse pointer (touch/phone)
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      const hints = document.getElementById('desktop-key-hints');
      if (hints) {
        hints.textContent = 'TAP TARGET · SLIDE VELOCITY · CITE OR CLEAR';
      }
    }
  }

  public nudgeSpeed(delta: number): void {
    this.setEstimatedSpeed(this.estSpeed + delta);
  }

  public setEstimatedSpeed(val: number): void {
    this.estSpeed = Math.max(40, Math.min(500, Math.round(val / 5) * 5));
    this.sliderSpeed.value = String(this.estSpeed);
    this.elEstSpeed.textContent = `${this.estSpeed} m/s`;
    this.updatePredictedReadout();
  }

  public getEstimatedSpeed(): number {
    return this.estSpeed;
  }

  private updatePredictedReadout(): void {
    const sel = this.lastSnapshot?.selectedTarget;
    if (!sel) {
      this.elPredReadout.textContent = 'LOCK A TARGET TO COMPARE';
      return;
    }
    const pred = predictFrequenciesForSpeed(
      this.estSpeed,
      sel.readout.f0,
      sel.readout.c
    );
    this.elPredReadout.textContent = `AT ${this.estSpeed}: f₊ ${pred.fFrontLabel} · f₋ ${pred.fBackLabel} (${pred.machLabel})`;
  }

  public render(snap: HudSnapshot): void {
    this.lastSnapshot = snap;

    // Phase overlays
    this.titleOverlay.classList.toggle('is-hidden', snap.phase !== 'title');
    this.gameoverOverlay.classList.toggle('is-hidden', snap.phase !== 'gameover');
    this.hudRoot.classList.toggle('is-hidden', snap.phase === 'title');

    // Top bar metrics
    const st = snap.stats;
    this.elShift.textContent = `SHIFT ${st.shift} · ${st.shiftName}`;
    this.elProgress.textContent = `${st.shiftProgress}/${st.shiftQuota}`;
    this.elScore.textContent = `$${st.score.toLocaleString()}`;
    this.elStreak.textContent = `×${st.streak}`;
    this.elWaveSpeed.textContent = `c = ${st.waveSpeed} m/s`;
    this.elWaveSpeed.classList.toggle('is-surge', st.stormSurgeActive);

    // Integrity pips
    let pips = '';
    for (let i = 0; i < st.maxIntegrity; i++) {
      pips += `<span class="pip ${i < st.integrity ? 'is-on' : ''}"></span>`;
    }
    this.elIntegrity.innerHTML = pips;

    // Banner
    if (snap.banner && snap.phase === 'playing') {
      this.elBanner.classList.remove('is-hidden');
      this.elBanner.dataset.tone = snap.banner.tone;
      this.elBannerTitle.textContent = snap.banner.title;
      this.elBannerSub.textContent = snap.banner.subtitle;
    } else {
      this.elBanner.classList.add('is-hidden');
    }

    // Feedback toast
    if (snap.lastFeedback && snap.lastFeedback.seq !== this.lastFeedbackSeq) {
      this.lastFeedbackSeq = snap.lastFeedback.seq;
      this.elFeedback.textContent = snap.lastFeedback.text;
      this.elFeedback.dataset.tone = snap.lastFeedback.tone;
      this.elFeedback.classList.remove('is-hidden');
    } else if (!snap.lastFeedback) {
      this.elFeedback.classList.add('is-hidden');
    }

    // Pulse Burst button state
    const cdPct = Math.max(0, Math.min(1, 1 - st.pulseCooldown / st.pulseMaxCooldown));
    this.elPulseFill.style.width = `${Math.round(cdPct * 100)}%`;
    const pulseReady = st.pulseCooldown <= 0.05;
    this.btnPulse.disabled = !pulseReady || snap.phase !== 'playing';
    this.btnPulse.classList.toggle('is-ready', pulseReady);
    this.elPulseLabel.textContent = pulseReady
      ? 'PULSE BURST PING'
      : `RECHARGING ${st.pulseCooldown.toFixed(1)}s`;

    // Selected Target Telemetry
    const sel = snap.selectedTarget;
    if (sel) {
      if (sel.id !== this.lastTargetId) {
        this.lastTargetId = sel.id;
        // Reset estimator to the corridor speed limit so the player actively dials up or down
        this.setEstimatedSpeed(sel.speedLimit);
      }

      this.elTargetCallsign.textContent = `${sel.callsign} · ${sel.corridorLabel}`;
      this.elTargetKind.textContent =
        sel.kind === 'ambulance'
          ? 'HOVER-AMBULANCE'
          : sel.kind === 'speeder'
          ? 'INTERCEPTOR'
          : 'STORM CELL';
      this.elTargetLimit.textContent = `LIM ${sel.speedLimit} m/s`;
      this.elSmogBadge.classList.toggle('is-hidden', sel.readout.smogLevel < 0.25);

      this.elF0.textContent = `${sel.readout.f0} Hz`;
      this.elCVal.textContent = `${sel.readout.c} m/s`;
      this.elFFront.textContent = sel.readout.displayFFront;
      this.elFBack.textContent = sel.readout.displayFBack;
      this.elFFront.classList.toggle('is-mach', sel.readout.isSupersonic);

      this.elFormulaHint.textContent = sel.readout.isSupersonic
        ? 'MACH > 1 · v = c · (f₀ / f₋ − 1)  |  sin θ = c / v'
        : 'DOPPLER · v = c · (f₊ − f₋) / (f₊ + f₋)';

      this.elGateFill.style.width = `${Math.round(sel.gateProgress * 100)}%`;
      this.elGateFill.classList.toggle('is-urgent', sel.isUrgent);

      // Position Limit and Mach 1 markers along slider track (40..500)
      const limPct = ((sel.speedLimit - 40) / 460) * 100;
      const machPct = ((sel.readout.c - 40) / 460) * 100;
      this.elLimitMarker.style.left = `${Math.max(2, Math.min(98, limPct))}%`;
      this.elMachMarker.style.left = `${Math.max(2, Math.min(98, machPct))}%`;

      this.btnCite.disabled = false;
      this.btnClear.disabled = false;
      this.updatePredictedReadout();
    } else {
      this.lastTargetId = null;
      this.elTargetCallsign.textContent = 'SCANNING CORRIDORS...';
      this.elTargetKind.textContent = 'NO LOCK';
      this.elTargetLimit.textContent = 'LIM ---';
      this.elSmogBadge.classList.add('is-hidden');
      this.elF0.textContent = '---';
      this.elCVal.textContent = `${st.waveSpeed} m/s`;
      this.elFFront.textContent = '---';
      this.elFBack.textContent = '---';
      this.elFFront.classList.remove('is-mach');
      this.elFormulaHint.textContent = 'CLICK ANY EMITTER OR RING TO LOCK';
      this.elGateFill.style.width = '0%';
      this.btnCite.disabled = true;
      this.btnClear.disabled = true;
      this.elPredReadout.textContent = 'AWAITING RADAR LOCK';
    }

    // Citation Log (compact last 2 records)
    if (snap.recentCitations.length === 0) {
      this.elCitationLog.innerHTML =
        '<div class="log-empty">No citations routed yet this shift.</div>';
    } else {
      this.elCitationLog.innerHTML = snap.recentCitations
        .slice(0, 2)
        .map((r) => {
          const cls =
            r.verdict === 'cited'
              ? 'is-cited'
              : r.verdict === 'cleared'
              ? 'is-cleared'
              : 'is-miss';
          const tag =
            r.verdict === 'cited'
              ? `+$${r.fine}`
              : r.verdict === 'cleared'
              ? `CLEAR +$${r.fine}`
              : r.verdict === 'breach'
              ? 'BREACH'
              : 'ERROR';
          return `<div class="log-row ${cls}"><span>${r.callsign} · ${r.trueSpeed} m/s</span><strong>${tag}</strong></div>`;
        })
        .join('');
    }

    // Gameover summary
    if (snap.phase === 'gameover') {
      const acc =
        st.totalAttempts > 0
          ? Math.round((st.correctCount / st.totalAttempts) * 100)
          : 0;
      this.elGoScore.textContent = `$${st.score.toLocaleString()}`;
      this.elGoBest.textContent = `$${st.highScore.toLocaleString()}`;
      this.elGoAcc.textContent = `${acc}%`;
      this.elGoStreak.textContent = `${st.bestStreak}`;
      this.elGoMach.textContent = `${st.machCaught}`;
    }
  }
}
