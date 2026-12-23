import { DIELECTRICS, DIELECTRIC_LIST, JOURNAL_COVERS, SPECIMENS, SPECIMEN_MAP, WEATHERS } from './data';
import type { AudioManager } from './audio';
import { OscilloscopeRenderer } from './oscilloscope';
import type { CapacitorCircuit } from './physics';
import type { ActiveTarget, CaptureFeedback, CircuitSnapshot, DielectricId, SaveData } from './types';

export interface UIActions {
  onStartGame: () => void;
  onTriggerFlash: () => void;
  onTriggerOverride: () => void;
  onSaveChanged: () => void;
}

export class WorkbenchUI {
  private circuit: CapacitorCircuit;
  private audio: AudioManager;
  private save: SaveData;
  private actions: UIActions;
  private osc: OscilloscopeRenderer;

  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private scoreVal: HTMLElement;
  private renownVal: HTMLElement;
  private weatherBadge: HTMLElement;
  private meteorBanner: HTMLElement;
  private feedbackToast: HTMLElement;
  private feedbackTitle: HTMLElement;
  private feedbackDetail: HTMLElement;

  private areaSlider: HTMLInputElement;
  private areaReadout: HTMLElement;
  private resSlider: HTMLInputElement;
  private resReadout: HTMLElement;
  private dielButtons: Map<DielectricId, HTMLButtonElement> = new Map();
  private polarizerBtn: HTMLButtonElement;
  private flashBtn: HTMLButtonElement;
  private overrideBtn: HTMLButtonElement;

  private capReadout: HTMLElement;
  private tauReadout: HTMLElement;
  private chargeReadout: HTMLElement;
  private energyReadout: HTMLElement;
  private chargeBarFill: HTMLElement;
  private chargeBarStatic: HTMLElement;

  private guideBtn: HTMLButtonElement;
  private journalBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private modalBackdrop: HTMLElement;
  private modalTitle: HTMLElement;
  private modalBody: HTMLElement;
  private modalCloseBtn: HTMLButtonElement;

  private feedbackTimer: number | null = null;

  constructor(
    circuit: CapacitorCircuit,
    audio: AudioManager,
    save: SaveData,
    actions: UIActions
  ) {
    this.circuit = circuit;
    this.audio = audio;
    this.save = save;
    this.actions = actions;

    this.titleOverlay = this.req('title-overlay');
    this.startBtn = this.req('btn-start') as HTMLButtonElement;
    this.scoreVal = this.req('hud-score');
    this.renownVal = this.req('hud-renown');
    this.weatherBadge = this.req('hud-weather');
    this.meteorBanner = this.req('meteor-banner');
    this.feedbackToast = this.req('feedback-toast');
    this.feedbackTitle = this.req('feedback-title');
    this.feedbackDetail = this.req('feedback-detail');

    this.areaSlider = this.req('slider-area') as HTMLInputElement;
    this.areaReadout = this.req('val-area');
    this.resSlider = this.req('slider-res') as HTMLInputElement;
    this.resReadout = this.req('val-res');
    this.polarizerBtn = this.req('btn-polarizer') as HTMLButtonElement;
    this.flashBtn = this.req('btn-flash') as HTMLButtonElement;
    this.overrideBtn = this.req('btn-override') as HTMLButtonElement;

    this.capReadout = this.req('readout-c');
    this.tauReadout = this.req('readout-tau');
    this.chargeReadout = this.req('readout-q');
    this.energyReadout = this.req('readout-e');
    this.chargeBarFill = this.req('charge-bar-fill');
    this.chargeBarStatic = this.req('charge-bar-static');

    this.guideBtn = this.req('btn-guide') as HTMLButtonElement;
    this.journalBtn = this.req('btn-journal') as HTMLButtonElement;
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;
    this.modalBackdrop = this.req('modal-backdrop');
    this.modalTitle = this.req('modal-title');
    this.modalBody = this.req('modal-body');
    this.modalCloseBtn = this.req('btn-modal-close') as HTMLButtonElement;

    const oscCanvas = this.req('oscilloscope-canvas') as HTMLCanvasElement;
    this.osc = new OscilloscopeRenderer(oscCanvas);

    for (const d of DIELECTRIC_LIST) {
      const btn = this.req(`btn-diel-${d.id}`) as HTMLButtonElement;
      this.dielButtons.set(d.id, btn);
    }

    this.bindEvents();
    this.syncControlsFromCircuit();
    this.updateMuteLabel();
    this.updateControlCopy();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private updateControlCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = document.getElementById('flash-shortcut-hint');
    if (hint) {
      hint.textContent = isTouch ? 'TAP' : 'SPACE';
    }
  }

  private bindEvents(): void {
    const unlockAudio = () => this.audio.unlock();
    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    this.startBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('click', 0.6);
      this.hideTitleOverlay();
      this.actions.onStartGame();
    });

    this.areaSlider.addEventListener('input', () => {
      this.audio.unlock();
      this.circuit.setPlateArea(parseFloat(this.areaSlider.value));
      this.syncControlsFromCircuit();
    });
    this.areaSlider.addEventListener('change', () => this.audio.play('click', 0.45));

    this.resSlider.addEventListener('input', () => {
      this.audio.unlock();
      this.circuit.setResistance(parseFloat(this.resSlider.value));
      this.syncControlsFromCircuit();
    });
    this.resSlider.addEventListener('change', () => this.audio.play('click', 0.45));

    for (const [id, btn] of this.dielButtons.entries()) {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('click', 0.55);
        this.circuit.setDielectric(id);
        this.syncControlsFromCircuit();
      });
    }

    this.polarizerBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('click', 0.55);
      this.circuit.setPolarizer(!this.circuit.polarizerOn);
      this.syncControlsFromCircuit();
    });

    this.flashBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.actions.onTriggerFlash();
    });

    this.overrideBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.actions.onTriggerOverride();
    });

    this.guideBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('click', 0.5);
      this.openFieldGuide();
    });

    this.journalBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('click', 0.5);
      this.openJournalCovers();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      this.save.muted = next;
      this.updateMuteLabel();
      this.actions.onSaveChanged();
    });

    this.modalCloseBtn.addEventListener('click', () => {
      this.audio.play('click', 0.45);
      this.closeModal();
    });

    this.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.modalBackdrop) {
        this.closeModal();
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.titleOverlay.classList.contains('visible')) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startBtn.click();
        }
        return;
      }
      if (e.code === 'Escape' && this.modalBackdrop.classList.contains('open')) {
        this.closeModal();
        return;
      }
      if (this.modalBackdrop.classList.contains('open')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        this.actions.onTriggerFlash();
      } else if (e.code === 'KeyF') {
        this.polarizerBtn.click();
      } else if (e.code === 'KeyO') {
        this.actions.onTriggerOverride();
      } else if (e.code === 'Digit1') {
        this.circuit.setDielectric('air');
        this.audio.play('click', 0.5);
        this.syncControlsFromCircuit();
      } else if (e.code === 'Digit2') {
        this.circuit.setDielectric('glass');
        this.audio.play('click', 0.5);
        this.syncControlsFromCircuit();
      } else if (e.code === 'Digit3') {
        this.circuit.setDielectric('ceramic');
        this.audio.play('click', 0.5);
        this.syncControlsFromCircuit();
      }
    });
  }

  public hideTitleOverlay(): void {
    document.body.classList.remove('on-title');
    this.titleOverlay.classList.remove('visible');
    this.titleOverlay.setAttribute('aria-hidden', 'true');
  }

  public syncControlsFromCircuit(): void {
    this.areaSlider.value = this.circuit.plateAreaCm2.toFixed(1);
    this.areaReadout.textContent = `${this.circuit.plateAreaCm2.toFixed(1)} cm²`;

    this.resSlider.value = this.circuit.resistanceKOhm.toFixed(1);
    this.resReadout.textContent = `${this.circuit.resistanceKOhm.toFixed(1)} kΩ`;

    for (const [id, btn] of this.dielButtons.entries()) {
      btn.classList.toggle('active', id === this.circuit.dielectricId);
    }

    this.polarizerBtn.classList.toggle('active', this.circuit.polarizerOn);
    this.polarizerBtn.textContent = this.circuit.polarizerOn ? 'QUARTZ FILTER: ON' : 'QUARTZ FILTER: OFF';
  }

  private updateMuteLabel(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON';
  }

  public setMeteorShowerBanner(active: boolean): void {
    this.meteorBanner.classList.toggle('visible', active);
  }

  public showFeedback(fb: CaptureFeedback): void {
    this.feedbackTitle.textContent = fb.title;
    this.feedbackDetail.textContent = fb.detail;
    this.feedbackToast.className = 'feedback-toast visible ' + fb.outcome;

    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
    }
    this.feedbackTimer = window.setTimeout(() => {
      this.feedbackToast.classList.remove('visible');
    }, 3200);
  }

  public renderFrame(
    snap: CircuitSnapshot,
    primaryTarget: ActiveTarget | null,
    score: number,
    renown: number,
    timeSec: number
  ): void {
    this.scoreVal.textContent = `${score}`;
    this.renownVal.textContent = `${renown}`;

    const weather = WEATHERS[snap.weatherId];
    const driftStr =
      Math.abs(snap.dielectricDriftPct) >= 1.5
        ? ` · DRIFT ${snap.dielectricDriftPct > 0 ? '+' : ''}${snap.dielectricDriftPct.toFixed(0)}%`
        : '';
    this.weatherBadge.textContent = `${weather.name.toUpperCase()} · ${snap.humidityPct}% RH${driftStr}`;
    this.weatherBadge.style.borderColor = weather.badgeColor;
    this.weatherBadge.style.color = weather.badgeColor;

    this.capReadout.textContent = `${Math.round(snap.capacitanceUF)} µF`;
    this.tauReadout.textContent = `${snap.tauSec.toFixed(2)} s`;
    this.chargeReadout.textContent = `${snap.chargeMC.toFixed(0)} mC`;
    this.energyReadout.textContent = `${snap.energyJ.toFixed(1)} J`;

    // Charge bar & leakage interference
    const pct = Math.round(snap.chargeRatio * 100);
    this.chargeBarFill.style.width = `${pct}%`;
    const diel = DIELECTRICS[snap.dielectricId];
    this.chargeBarFill.style.background =
      snap.fuseBurnoutSec > 0
        ? 'linear-gradient(90deg, #8b2020, #ff5555)'
        : `linear-gradient(90deg, #1b7895, ${diel.colorHex})`;
    this.chargeBarStatic.style.opacity = snap.leakageRate > 0.08 ? `${Math.min(0.85, snap.leakageRate * 3.2)}` : '0';

    // Button states
    const burned = snap.fuseBurnoutSec > 0;
    this.flashBtn.disabled = burned;
    this.overrideBtn.disabled = burned;
    if (burned) {
      this.overrideBtn.textContent = `FUSE RESET ${snap.fuseBurnoutSec.toFixed(1)}s`;
    } else {
      this.overrideBtn.textContent = 'BLOW FUSE (120J)';
    }

    const readyForTarget =
      !burned &&
      primaryTarget !== null &&
      snap.energyJ >= primaryTarget.spec.energyRequiredJ &&
      (!primaryTarget.spec.requiresPolarizer || snap.polarizerOn);
    this.flashBtn.classList.toggle('ready-pulse', readyForTarget);

    this.guideBtn.textContent = `FIELD GUIDE (${this.save.discoveredIds.length}/${SPECIMENS.length})`;
    this.journalBtn.textContent = `JOURNALS (${this.save.unlockedJournalIds.length}/${JOURNAL_COVERS.length})`;

    this.osc.render(this.circuit, snap, primaryTarget, timeSec);
  }

  public openFieldGuide(): void {
    this.modalTitle.textContent = 'NOCTURNAL FIELD GUIDE & SPECIMEN SKETCHES';
    this.modalBody.innerHTML = '';

    const grid = document.createElement('div');
    grid.className = 'guide-grid';

    for (const spec of SPECIMENS) {
      const discovered = this.save.discoveredIds.includes(spec.id);
      const count = this.save.captureCounts[spec.id] || 0;
      const card = document.createElement('div');
      card.className = 'guide-card' + (discovered ? ' unlocked' : ' locked');

      card.innerHTML = `
        <div class="guide-thumb">
          <img src="${spec.spritePath}" alt="${spec.name}" class="${discovered ? '' : 'silhouette'}" />
        </div>
        <div class="guide-info">
          <div class="guide-head">
            <span class="guide-name">${discovered ? spec.name : 'UNDISCOVERED SPECIMEN'}</span>
            <span class="guide-tag">${spec.energyRequiredJ} J${spec.requiresPolarizer ? ' · QUARTZ' : ''}</span>
          </div>
          <div class="guide-sci">${discovered ? spec.scientificName + ` · Captured ×${count}` : 'Capture in night viewfinder to unlock sketch & notes'}</div>
          <p class="guide-notes">${discovered ? spec.fieldNotes : spec.physicsTip}</p>
        </div>
      `;
      grid.appendChild(card);
    }

    this.modalBody.appendChild(grid);
    this.modalBackdrop.classList.add('open');
  }

  public openJournalCovers(): void {
    this.modalTitle.textContent = 'SCIENTIFIC JOURNAL COVERS · GLOBAL BROADCAST RENOWN';
    this.modalBody.innerHTML = '';

    const grid = document.createElement('div');
    grid.className = 'journal-grid';

    for (const cover of JOURNAL_COVERS) {
      const unlocked = this.save.unlockedJournalIds.includes(cover.id);
      const spec = SPECIMEN_MAP[cover.featuredSpecimenId];
      const card = document.createElement('div');
      card.className = 'journal-card' + (unlocked ? ' unlocked' : ' locked');
      card.style.borderColor = unlocked ? cover.accentColor : 'rgba(130, 170, 200, 0.22)';

      card.innerHTML = `
        <div class="journal-mast" style="color:${unlocked ? cover.accentColor : '#7a95ad'}">
          <span>${cover.publication}</span>
          <span>${cover.issueNumber}</span>
        </div>
        <div class="journal-art">
          <img src="${spec.spritePath}" alt="${cover.headline}" class="${unlocked ? '' : 'silhouette'}" />
        </div>
        <div class="journal-headline">${unlocked ? cover.headline : `LOCKED · ${cover.renownThreshold} RENOWN`}</div>
        <p class="journal-sub">${unlocked ? cover.subheadline : 'Earn broadcast renown from successful night-sky captures to earn this front cover.'}</p>
      `;
      grid.appendChild(card);
    }

    this.modalBody.appendChild(grid);
    this.modalBackdrop.classList.add('open');
  }

  public closeModal(): void {
    this.modalBackdrop.classList.remove('open');
  }
}
