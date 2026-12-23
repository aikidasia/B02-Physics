import EventEmitter from 'eventemitter3';
import { DockResult, GameScreen, KinematicsPreview, SaveData, ShaftLevel, FlightPhase } from './types';
import { SHAFT_LEVELS, V0_MIN, V0_MAX, A_BOOST_MIN, A_BOOST_MAX } from './levels';
import { AudioManager } from './audio';
import { LaunchScene } from './scenes/LaunchScene';
import { persistSaveData } from './platform';

interface StatePayload {
  screen: GameScreen;
  level: ShaftLevel;
  levelIndex: number;
  score: number;
  phase: FlightPhase;
  preview: KinematicsPreview;
  unlockedLevel: number;
  levelBest: SaveData['levelBest'];
}

export class GameUI {
  private eventsBus: EventEmitter;
  private audio: AudioManager;
  private getScene: () => LaunchScene | null;
  private saveData: SaveData;

  private titleOverlay: HTMLElement;
  private topHud: HTMLElement;
  private consolePanel: HTMLElement;
  private resultOverlay: HTMLElement;
  private shaftModal: HTMLElement;

  private hudShaft: HTMLElement;
  private hudTarget: HTMLElement;
  private hudScore: HTMLElement;
  private statusPill: HTMLElement;

  private valV0: HTMLElement;
  private valAb: HTMLElement;
  private valAnet: HTMLElement;
  private sliderV0: HTMLInputElement;
  private sliderAb: HTMLInputElement;

  private telVel: HTMLElement;
  private telApex: HTMLElement;
  private telTime: HTMLElement;
  private btnLaunch: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private resRank: HTMLElement;
  private resSub: HTMLElement;
  private resScore: HTMLElement;
  private resMult: HTMLElement;
  private btnNext: HTMLButtonElement;
  private shaftGrid: HTMLElement;

  private latestState: StatePayload | null = null;

  constructor(
    eventsBus: EventEmitter,
    audio: AudioManager,
    saveData: SaveData,
    getScene: () => LaunchScene | null
  ) {
    this.eventsBus = eventsBus;
    this.audio = audio;
    this.saveData = saveData;
    this.getScene = getScene;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.topHud = document.getElementById('top-hud')!;
    this.consolePanel = document.getElementById('console-panel')!;
    this.resultOverlay = document.getElementById('result-overlay')!;
    this.shaftModal = document.getElementById('shaft-modal')!;

    this.hudShaft = document.getElementById('hud-shaft')!;
    this.hudTarget = document.getElementById('hud-target')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.statusPill = document.getElementById('status-pill')!;

    this.valV0 = document.getElementById('val-v0')!;
    this.valAb = document.getElementById('val-ab')!;
    this.valAnet = document.getElementById('val-anet')!;
    this.sliderV0 = document.getElementById('slider-v0') as HTMLInputElement;
    this.sliderAb = document.getElementById('slider-ab') as HTMLInputElement;

    this.telVel = document.getElementById('tel-vel')!;
    this.telApex = document.getElementById('tel-apex')!;
    this.telTime = document.getElementById('tel-time')!;
    this.btnLaunch = document.getElementById('btn-launch') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.resRank = document.getElementById('res-rank')!;
    this.resSub = document.getElementById('res-sub')!;
    this.resScore = document.getElementById('res-score')!;
    this.resMult = document.getElementById('res-mult')!;
    this.btnNext = document.getElementById('btn-next') as HTMLButtonElement;
    this.shaftGrid = document.getElementById('shaft-grid')!;

    this.sliderV0.min = String(V0_MIN);
    this.sliderV0.max = String(V0_MAX);
    this.sliderAb.min = String(A_BOOST_MIN);
    this.sliderAb.max = String(A_BOOST_MAX);

    this.bindDom();
    this.bindEvents();
    this.updateMuteLabel();
  }

  private bindDom(): void {
    const startAction = () => {
      const scene = this.getScene();
      if (!scene) return;
      scene.startOperations();
    };

    document.getElementById('btn-start')?.addEventListener('click', startAction);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) startAction();
    });

    this.sliderV0.addEventListener('input', () => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      scene.setParams(parseFloat(this.sliderV0.value), scene.aBoost);
    });

    this.sliderAb.addEventListener('input', () => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      scene.setParams(scene.v0, parseFloat(this.sliderAb.value));
    });

    document.getElementById('v0-dec')?.addEventListener('click', (e) => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      this.audio.play('click', 0.35);
      const step = (e as MouseEvent).shiftKey ? 0.1 : 0.5;
      scene.setParams(scene.v0 - step, scene.aBoost);
    });

    document.getElementById('v0-inc')?.addEventListener('click', (e) => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      this.audio.play('click', 0.35);
      const step = (e as MouseEvent).shiftKey ? 0.1 : 0.5;
      scene.setParams(scene.v0 + step, scene.aBoost);
    });

    document.getElementById('ab-dec')?.addEventListener('click', (e) => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      this.audio.play('click', 0.35);
      const step = (e as MouseEvent).shiftKey ? 0.1 : 0.2;
      scene.setParams(scene.v0, scene.aBoost - step);
    });

    document.getElementById('ab-inc')?.addEventListener('click', (e) => {
      const scene = this.getScene();
      if (!scene) return;
      this.audio.unlock();
      this.audio.play('click', 0.35);
      const step = (e as MouseEvent).shiftKey ? 0.1 : 0.2;
      scene.setParams(scene.v0, scene.aBoost + step);
    });

    this.btnLaunch.addEventListener('click', () => {
      const scene = this.getScene();
      if (!scene) return;
      this.resultOverlay.classList.add('hidden');
      scene.launch();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      this.saveData.muted = next;
      persistSaveData(this.saveData);
      this.updateMuteLabel();
    });

    document.getElementById('btn-shafts')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('click', 0.45);
      this.renderShaftGrid();
      this.shaftModal.classList.remove('hidden');
    });

    document.getElementById('btn-close-shafts')?.addEventListener('click', () => {
      this.audio.play('click', 0.4);
      this.shaftModal.classList.add('hidden');
    });

    document.getElementById('btn-replay')?.addEventListener('click', () => {
      const scene = this.getScene();
      if (!scene) return;
      this.resultOverlay.classList.add('hidden');
      scene.resetToCradle(true);
    });

    this.btnNext.addEventListener('click', () => {
      const scene = this.getScene();
      if (!scene) return;
      this.resultOverlay.classList.add('hidden');
      this.audio.play('click', 0.5);
      const nextIdx = scene.levelIndex + 1 < SHAFT_LEVELS.length ? scene.levelIndex + 1 : 0;
      scene.loadLevel(nextIdx, false);
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const scene = this.getScene();
      if (!scene) return;

      if (scene.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          scene.startOperations();
        }
        return;
      }

      if (!this.shaftModal.classList.contains('hidden')) {
        if (e.code === 'Escape') this.shaftModal.classList.add('hidden');
        return;
      }

      if (!this.resultOverlay.classList.contains('hidden')) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.btnNext.click();
        } else if (e.code === 'KeyR') {
          e.preventDefault();
          this.resultOverlay.classList.add('hidden');
          scene.resetToCradle(true);
        }
        return;
      }

      const fine = e.shiftKey;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        scene.launch();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        scene.resetToCradle(true);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        scene.setParams(scene.v0 + (fine ? 0.1 : 0.5), scene.aBoost);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        scene.setParams(scene.v0 - (fine ? 0.1 : 0.5), scene.aBoost);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        scene.setParams(scene.v0, scene.aBoost + (fine ? 0.1 : 0.2));
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        scene.setParams(scene.v0, scene.aBoost - (fine ? 0.1 : 0.2));
      }
    });
  }

  private bindEvents(): void {
    this.eventsBus.on('state:changed', (payload: StatePayload) => {
      this.latestState = payload;
      this.renderState(payload);
    });

    this.eventsBus.on('flight:tick', (tick: { yM: number; v: number; t: number }) => {
      const sign = tick.v >= 0 ? '+' : '';
      this.telVel.textContent = `v = ${sign}${tick.v.toFixed(1)} m/s`;
      this.telTime.textContent = `t = ${tick.t.toFixed(2)} s`;
    });

    this.eventsBus.on('dock:success', (res: DockResult) => {
      persistSaveData(this.saveData);
      this.resRank.textContent = `${res.rank} · ${res.multiplier}×`;
      this.resRank.classList.toggle('perfect', res.rank === 'APEX PERFECT');
      this.resSub.textContent = `Magnetic lock at |v| = ${res.impactSpeed.toFixed(2)} m/s`;
      this.resScore.textContent = `+${res.totalAward.toLocaleString()}`;
      this.resMult.textContent = `${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)} (${res.multiplier}×)`;
      this.btnNext.textContent = res.isFinalShaft ? 'Restart Cycle' : 'Next Shaft';
      this.resultOverlay.classList.remove('hidden');
    });
  }

  private renderState(s: StatePayload): void {
    const isPlaying = s.screen === 'playing';
    this.titleOverlay.classList.toggle('hidden', isPlaying);
    this.topHud.classList.toggle('hidden', !isPlaying);
    this.consolePanel.classList.toggle('hidden', !isPlaying);
    if (s.phase !== 'docked') {
      this.resultOverlay.classList.add('hidden');
    }

    this.hudShaft.textContent = `${s.level.code} · ${s.level.name}`;
    this.hudTarget.textContent = `${s.level.targetHeightM.toFixed(1)} m`;
    this.hudScore.textContent = s.score.toLocaleString();

    this.valV0.textContent = `${s.preview.v0.toFixed(1)} m/s`;
    this.valAb.textContent = `${s.preview.aBoost.toFixed(1)} m/s²`;
    this.valAnet.textContent = `Net a = ${s.preview.aNet.toFixed(1)} m/s²`;
    this.sliderV0.value = String(s.preview.v0);
    this.sliderAb.value = String(s.preview.aBoost);

    const diff = Math.abs(s.preview.apexHeightM - s.level.targetHeightM);
    this.telApex.textContent = `${s.preview.apexHeightM.toFixed(1)} m`;
    this.telApex.className = 'eq-val ' + (diff <= 0.65 ? 'match' : diff <= 2.2 ? 'close' : 'off');

    if (s.phase === 'aiming') {
      this.telVel.textContent = 'v = 0.0 m/s @ apex';
      this.telTime.textContent = `${s.preview.tApex.toFixed(2)} s`;
      this.statusPill.textContent = 'READY';
      this.statusPill.className = 'status-pill';
      this.btnLaunch.textContent = 'LAUNCH SLED';
      this.btnLaunch.classList.remove('retry-mode');
    } else if (s.phase === 'launched') {
      this.statusPill.textContent = 'IN FLIGHT';
      this.statusPill.className = 'status-pill flight';
      this.btnLaunch.textContent = 'QUICK RETRY';
      this.btnLaunch.classList.add('retry-mode');
    } else if (s.phase === 'falling_miss') {
      this.statusPill.textContent = 'MISSED';
      this.statusPill.className = 'status-pill miss';
      this.btnLaunch.textContent = 'QUICK RETRY';
      this.btnLaunch.classList.add('retry-mode');
    } else if (s.phase === 'docked') {
      this.statusPill.textContent = 'LOCKED';
      this.statusPill.className = 'status-pill docked';
      this.btnLaunch.textContent = 'RELAUNCH';
      this.btnLaunch.classList.remove('retry-mode');
    }
  }

  private renderShaftGrid(): void {
    const unlocked = this.latestState?.unlockedLevel ?? this.saveData.unlockedLevel;
    const currentIdx = this.latestState?.levelIndex ?? 0;
    const bestMap = this.saveData.levelBest;

    this.shaftGrid.innerHTML = '';
    for (const lvl of SHAFT_LEVELS) {
      const isLocked = lvl.index > unlocked;
      const best = bestMap[lvl.index];
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shaft-card' + (isLocked ? ' locked' : '') + (lvl.index === currentIdx ? ' active' : '');
      card.disabled = isLocked;

      const starsStr = best ? '★'.repeat(best.stars) + '☆'.repeat(3 - best.stars) : '☆☆☆';
      card.innerHTML = `
        <div class="shaft-card-top">
          <span>SHAFT ${lvl.code}</span>
          <span>${isLocked ? 'LOCKED' : starsStr}</span>
        </div>
        <div class="shaft-card-name">${lvl.name}</div>
        <div class="shaft-card-meta">Target ${lvl.targetHeightM.toFixed(0)} m · ${lvl.vents.length} Vent${lvl.vents.length === 1 ? '' : 's'}</div>
      `;
      if (!isLocked) {
        card.addEventListener('click', () => {
          const scene = this.getScene();
          if (!scene) return;
          this.audio.play('click', 0.45);
          this.resultOverlay.classList.add('hidden');
          this.shaftModal.classList.add('hidden');
          scene.loadLevel(lvl.index, false);
        });
      }
      this.shaftGrid.appendChild(card);
    }
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'Audio: OFF' : 'Audio: ON';
  }
}
