import { CHALLENGES, getChallengeById } from '../physics/aero';
import { SoundManager } from '../audio/soundManager';
import { AeroState, ChallengeConfig, ChallengeId, RunResult, SaveData } from '../types';

export interface HudActions {
  onStartChallenge: (id: ChallengeId) => void;
  onReturnToTitle: () => void;
  onCamberChange: (val: number) => void;
  onAoaChange: (val: number) => void;
  onWindChange: (val: number) => void;
  onSpawnPocket: () => void;
}

export class HudController {
  private selectedChallenge: ChallengeId = 'glider';
  private saveData: SaveData = { completed: [], bestScores: {} };
  private actions: HudActions;
  private soundMgr: SoundManager;

  // DOM Elements
  private titleScreen = document.getElementById('title-screen')!;
  private challengeGrid = document.getElementById('challenge-grid')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleControlHint = document.getElementById('title-control-hint')!;

  private hudTop = document.getElementById('hud-top')!;
  private hudControls = document.getElementById('hud-controls')!;
  private bernoulliPanel = document.getElementById('bernoulli-panel')!;

  private valMode = document.getElementById('val-mode')!;
  private wrapProgress = document.getElementById('wrap-progress')!;
  private valDist = document.getElementById('val-dist')!;
  private barDist = document.getElementById('bar-dist')!;
  private lblForce = document.getElementById('lbl-force')!;
  private valLift = document.getElementById('val-lift')!;
  private valDrag = document.getElementById('val-drag')!;
  private pillStatus = document.getElementById('pill-status')!;

  private valBernTop = document.getElementById('val-bern-top')!;
  private valBernBot = document.getElementById('val-bern-bot')!;
  private valBernDp = document.getElementById('val-bern-dp')!;

  private sliderCamber = document.getElementById('slider-camber') as HTMLInputElement;
  private sliderAoa = document.getElementById('slider-aoa') as HTMLInputElement;
  private sliderWind = document.getElementById('slider-wind') as HTMLInputElement;
  private valCamber = document.getElementById('val-camber')!;
  private valAoa = document.getElementById('val-aoa')!;
  private valWind = document.getElementById('val-wind')!;

  private btnPocket = document.getElementById('btn-pocket') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;

  private resultModal = document.getElementById('result-modal')!;
  private resultTitle = document.getElementById('result-title')!;
  private resultMsg = document.getElementById('result-msg')!;
  private resDist = document.getElementById('res-dist')!;
  private resForce = document.getElementById('res-force')!;
  private resScore = document.getElementById('res-score')!;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;

  constructor(soundMgr: SoundManager, actions: HudActions) {
    this.soundMgr = soundMgr;
    this.actions = actions;
    this.applyDeviceCopy();
    this.renderChallengeCards();
    this.bindEvents();
  }

  private applyDeviceCopy(): void {
    const isCoarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) {
      this.titleControlHint.textContent = 'Drag Camber & Angle of Attack sliders to trim live airflow';
    }
  }

  public setSaveData(save: SaveData): void {
    this.saveData = save;
    this.renderChallengeCards();
  }

  private renderChallengeCards(): void {
    this.challengeGrid.innerHTML = '';
    for (const c of CHALLENGES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `challenge-btn${c.id === this.selectedChallenge ? ' selected' : ''}`;
      const isDone = this.saveData.completed.includes(c.id);
      const tagClass = isDone ? 'challenge-tag done' : 'challenge-tag';
      const tagLabel = isDone ? 'PASSED' : c.tag;

      btn.innerHTML = `
        <div class="challenge-head">
          <span class="challenge-name">${c.name}</span>
          <span class="${tagClass}">${tagLabel}</span>
        </div>
        <span class="challenge-desc">${c.description}</span>
      `;
      btn.addEventListener('click', () => {
        this.soundMgr.unlock();
        this.soundMgr.playClick();
        this.selectedChallenge = c.id;
        this.renderChallengeCards();
      });
      this.challengeGrid.appendChild(btn);
    }
  }

  private bindEvents(): void {
    const unlockOnce = () => this.soundMgr.unlock();
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    this.btnStart.addEventListener('click', () => {
      this.soundMgr.unlock();
      this.soundMgr.playClick();
      this.startSelected();
    });

    this.sliderCamber.addEventListener('input', () => {
      this.soundMgr.unlock();
      this.soundMgr.playTick();
      const v = parseFloat(this.sliderCamber.value);
      this.valCamber.textContent = `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`;
      this.actions.onCamberChange(v);
    });

    this.sliderAoa.addEventListener('input', () => {
      this.soundMgr.unlock();
      this.soundMgr.playTick();
      const v = parseFloat(this.sliderAoa.value);
      this.valAoa.textContent = `${v >= 0 ? '+' : ''}${v.toFixed(1)}\u00B0`;
      this.actions.onAoaChange(v);
    });

    this.sliderWind.addEventListener('input', () => {
      this.soundMgr.unlock();
      this.soundMgr.playTick();
      const v = parseFloat(this.sliderWind.value);
      this.valWind.textContent = `${Math.round(v)} m/s`;
      this.actions.onWindChange(v);
    });

    this.btnPocket.addEventListener('click', () => {
      this.soundMgr.unlock();
      this.soundMgr.playClick();
      this.actions.onSpawnPocket();
    });

    this.btnMute.addEventListener('click', () => {
      this.soundMgr.unlock();
      const muted = this.soundMgr.toggleMute();
      this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
    });

    this.btnMenu.addEventListener('click', () => {
      this.soundMgr.unlock();
      this.soundMgr.playClick();
      this.showTitle();
      this.actions.onReturnToTitle();
    });

    this.btnRetry.addEventListener('click', () => {
      this.soundMgr.unlock();
      this.soundMgr.playClick();
      this.resultModal.classList.add('hidden');
      this.actions.onStartChallenge(this.selectedChallenge);
    });

    this.btnNext.addEventListener('click', () => {
      this.soundMgr.unlock();
      this.soundMgr.playClick();
      const idx = CHALLENGES.findIndex((c) => c.id === this.selectedChallenge);
      const next = CHALLENGES[(idx + 1) % CHALLENGES.length];
      this.selectedChallenge = next.id;
      this.renderChallengeCards();
      this.resultModal.classList.add('hidden');
      this.startSelected();
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (!this.titleScreen.classList.contains('hidden')) {
          ev.preventDefault();
          this.soundMgr.unlock();
          this.soundMgr.playClick();
          this.startSelected();
        } else if (!this.resultModal.classList.contains('hidden')) {
          ev.preventDefault();
          this.soundMgr.unlock();
          this.soundMgr.playClick();
          this.resultModal.classList.add('hidden');
          this.actions.onStartChallenge(this.selectedChallenge);
        }
      }
    });
  }

  public startSelected(overrideId?: ChallengeId): void {
    if (overrideId) {
      this.selectedChallenge = overrideId;
    }
    const cfg = getChallengeById(this.selectedChallenge);
    this.titleScreen.classList.add('hidden');
    this.resultModal.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudControls.classList.remove('hidden');
    this.bernoulliPanel.classList.remove('hidden');

    this.valMode.textContent = cfg.shortName;
    this.wrapProgress.classList.toggle('hidden', cfg.targetDistanceM <= 0);
    this.btnPocket.classList.toggle('hidden', cfg.mode !== 'sandbox');
    this.sliderWind.disabled = !cfg.allowWindSlider;
    this.lblForce.textContent = cfg.mode === 'downforce' ? 'DOWNFORCE' : 'LIFT FORCE';

    this.actions.onStartChallenge(cfg.id);
  }

  public showTitle(): void {
    this.titleScreen.classList.remove('hidden');
    this.resultModal.classList.add('hidden');
    this.hudTop.classList.add('hidden');
    this.hudControls.classList.add('hidden');
    this.bernoulliPanel.classList.add('hidden');
    this.renderChallengeCards();
  }

  public syncSliders(camber: number, aoaDeg: number, windSpeed: number): void {
    this.sliderCamber.value = camber.toFixed(1);
    this.valCamber.textContent = `${camber >= 0 ? '+' : ''}${camber.toFixed(1)}%`;
    this.sliderAoa.value = aoaDeg.toFixed(1);
    this.valAoa.textContent = `${aoaDeg >= 0 ? '+' : ''}${aoaDeg.toFixed(1)}\u00B0`;
    this.sliderWind.value = String(Math.round(windSpeed));
    this.valWind.textContent = `${Math.round(windSpeed)} m/s`;
  }

  public updateTelemetry(
    aero: AeroState,
    challenge: ChallengeConfig,
    distanceM: number,
    inPocket: boolean,
    warningLevel: number,
  ): void {
    if (challenge.targetDistanceM > 0) {
      const pct = Math.min(100, (distanceM / challenge.targetDistanceM) * 100);
      this.valDist.textContent = `${Math.round(distanceM)} / ${challenge.targetDistanceM} m`;
      this.barDist.style.width = `${pct.toFixed(1)}%`;
    }

    const liftKN = aero.liftN / 1000;
    const dragKN = aero.dragN / 1000;

    if (challenge.mode === 'downforce') {
      const downKN = -liftKN;
      this.valLift.textContent = `${downKN >= 0 ? '+' : ''}${downKN.toFixed(2)} kN`;
      this.valLift.className = `metric-val ${downKN >= Math.abs(challenge.targetForceKN) * 0.9 ? 'cyan' : 'amber'}`;
    } else {
      this.valLift.textContent = `${liftKN >= 0 ? '+' : ''}${liftKN.toFixed(2)} kN`;
      const goodLift = challenge.mode === 'sandbox' ? Math.abs(liftKN) > 0.3 : liftKN >= challenge.targetForceKN * 0.9;
      this.valLift.className = `metric-val ${aero.isStalling ? 'red' : goodLift ? 'green' : 'amber'}`;
    }

    this.valDrag.textContent = `${dragKN.toFixed(2)} kN`;
    this.valWind.textContent = `${Math.round(aero.windSpeed)} m/s`;
    if (!challenge.allowWindSlider) {
      this.sliderWind.value = String(Math.round(aero.windSpeed));
    }

    // Status pill
    if (aero.isStalling) {
      this.pillStatus.textContent = 'STALL ALERT';
      this.pillStatus.className = 'status-pill stall';
    } else if (inPocket) {
      this.pillStatus.textContent = 'LOW-P POCKET';
      this.pillStatus.className = 'status-pill warn';
    } else if (warningLevel > 0.45) {
      this.pillStatus.textContent = challenge.mode === 'downforce' ? 'LOW GRIP' : 'LOW LIFT';
      this.pillStatus.className = 'status-pill warn';
    } else {
      this.pillStatus.textContent = 'LAMINAR FLOW';
      this.pillStatus.className = 'status-pill';
    }

    // Bernoulli live panel
    this.valBernTop.textContent = `${Math.round(aero.vTop)} m/s | ${aero.pTopKpa.toFixed(2)} kPa`;
    this.valBernBot.textContent = `${Math.round(aero.vBot)} m/s | ${aero.pBotKpa.toFixed(2)} kPa`;
    this.valBernDp.textContent = `${aero.deltaPKpa >= 0 ? '+' : ''}${aero.deltaPKpa.toFixed(2)} kPa`;
  }

  public showResult(result: RunResult): void {
    this.resultModal.classList.remove('hidden');
    this.resultTitle.textContent = result.passed ? 'TEST RUN PASSED' : 'TEST RUN FAILED';
    this.resultTitle.className = `result-title ${result.passed ? 'pass' : 'fail'}`;
    this.resultMsg.textContent = result.reason;
    this.resDist.textContent = `${result.distanceM} m`;
    this.resForce.textContent = `${result.peakForceKN.toFixed(2)} kN`;
    this.resScore.textContent = String(result.score);
    this.btnNext.textContent = result.passed ? 'NEXT TEST' : 'OTHER MODE';
  }
}
