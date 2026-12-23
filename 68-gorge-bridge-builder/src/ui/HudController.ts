import { LEVELS } from '../levels';
import { persistSaveData } from '../platform';
import type { AudioManager } from '../audio';
import type { BridgeScene } from '../scenes/BridgeScene';
import type { GameScreen, LevelConfig, SaveData, ToolType } from '../types';

export class HudController {
  private scene: BridgeScene;
  private audio: AudioManager;
  private saveData: SaveData;

  private titleOverlay = document.getElementById('title-overlay')!;
  private topBar = document.getElementById('top-bar')!;
  private bottomBar = document.getElementById('bottom-bar')!;
  private liveBanner = document.getElementById('live-banner')!;
  private resultModal = document.getElementById('result-modal')!;
  private levelModal = document.getElementById('level-modal')!;

  private levelTitleEl = document.getElementById('level-title')!;
  private engineerTipEl = document.getElementById('engineer-tip')!;
  private budgetTextEl = document.getElementById('budget-text')!;
  private budgetFillEl = document.getElementById('budget-fill')!;
  private weightTextEl = document.getElementById('weight-text')!;
  private weightFillEl = document.getElementById('weight-fill')!;

  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;
  private btnTest = document.getElementById('btn-test') as HTMLButtonElement;
  private btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
  private btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnLevels = document.getElementById('level-select-btn') as HTMLButtonElement;
  private btnCloseLevels = document.getElementById('btn-close-levels') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry-level') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next-level') as HTMLButtonElement;
  private levelListEl = document.getElementById('level-list')!;
  private toolButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.tool-btn'));

  constructor(scene: BridgeScene, audio: AudioManager, saveData: SaveData) {
    this.scene = scene;
    this.audio = audio;
    this.saveData = saveData;

    this.bindDomEvents();
    this.bindSceneEvents();
    this.updateMuteLabel();
  }

  private bindDomEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.scene.startFromTitle();
    });

    for (const btn of this.toolButtons) {
      btn.addEventListener('click', () => {
        const tool = btn.dataset.tool as ToolType;
        if (tool) this.scene.setTool(tool);
      });
    }

    this.btnUndo.addEventListener('click', () => this.scene.undo());
    this.btnClear.addEventListener('click', () => this.scene.clearBridge());

    this.btnTest.addEventListener('click', () => {
      if (this.scene.screen === 'playing') {
        this.scene.startLoadTest();
      } else {
        this.scene.stopLoadTest();
      }
    });

    this.btnHint.addEventListener('click', () => {
      const on = this.scene.toggleHint();
      this.btnHint.style.borderColor = on ? '#fbbf24' : '';
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteLabel();
    });

    this.btnLevels.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.renderLevelList();
      this.levelModal.classList.remove('hidden');
    });

    this.btnCloseLevels.addEventListener('click', () => {
      this.audio.play('ui_click');
      this.levelModal.classList.add('hidden');
    });

    this.btnRetry.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      this.scene.stopLoadTest();
    });

    this.btnNext.addEventListener('click', () => {
      this.resultModal.classList.add('hidden');
      const nextIdx = Math.min(LEVELS.length - 1, this.scene.currentLevelIndex + 1);
      this.scene.loadLevel(nextIdx, true);
    });
  }

  private bindSceneEvents(): void {
    const bus = this.scene.eventsBus;

    bus.on('screen-changed', (screen: GameScreen) => {
      this.syncScreenVisibility(screen);
    });

    bus.on('level-loaded', (_idx: number, level: LevelConfig) => {
      this.levelTitleEl.textContent = level.name;
      this.engineerTipEl.textContent = level.engineerTip;
      this.btnHint.style.borderColor = this.scene.showHint ? '#fbbf24' : '';
      this.resultModal.classList.add('hidden');
    });

    bus.on('tool-changed', (tool: ToolType) => {
      for (const btn of this.toolButtons) {
        btn.classList.toggle('active', btn.dataset.tool === tool);
      }
    });

    bus.on('tip-update', (msg: string) => {
      this.engineerTipEl.textContent = msg;
    });

    bus.on(
      'telemetry',
      (t: {
        screen: GameScreen;
        budgetUsed: number;
        budgetMax: number;
        weightUsed: number;
        weightLimit: number;
        peakStress: number;
        snappedCount: number;
        canUndo: boolean;
        beamCount: number;
      }) => {
        this.budgetTextEl.textContent = `$${t.budgetUsed} / $${t.budgetMax}`;
        const budgetPct = Math.min(100, (t.budgetUsed / Math.max(1, t.budgetMax)) * 100);
        this.budgetFillEl.style.width = `${budgetPct}%`;
        const overBudget = t.budgetUsed > t.budgetMax;
        this.budgetTextEl.classList.toggle('over', overBudget);
        this.budgetFillEl.style.background = overBudget ? '#ef4444' : '#f59e0b';

        this.weightTextEl.textContent = `${t.weightUsed} / ${t.weightLimit} kg`;
        const weightPct = Math.min(100, (t.weightUsed / Math.max(1, t.weightLimit)) * 100);
        this.weightFillEl.style.width = `${weightPct}%`;
        const underWeight = t.weightUsed <= t.weightLimit;
        this.weightTextEl.classList.toggle('bonus', underWeight);
        this.weightTextEl.classList.toggle('over', !underWeight);
        this.weightFillEl.style.background = underWeight ? '#34d399' : '#f59e0b';

        this.btnUndo.disabled = !t.canUndo || t.screen !== 'playing';
        this.btnClear.disabled = t.beamCount === 0 || t.screen !== 'playing';

        if (t.screen === 'testing') {
          this.liveBanner.textContent =
            t.snappedCount > 0
              ? `STRUCTURAL FAILURE — ${t.snappedCount} MEMBER(S) SNAPPED!`
              : `LOAD TEST ACTIVE — Peak Stress: ${t.peakStress}%`;
          this.liveBanner.style.borderColor =
            t.snappedCount > 0 ? '#ef4444' : t.peakStress > 75 ? '#f59e0b' : '#38bdf8';
        }
      }
    );

    bus.on(
      'test-result',
      (res: {
        won: boolean;
        reason: string;
        stars: number;
        cost: number;
        budget: number;
        weight: number;
        weightLimit: number;
        underWeight: boolean;
        peakStress: number;
        bonus: number;
        levelIndex: number;
        hasNext: boolean;
      }) => {
        const titleEl = document.getElementById('result-title')!;
        const starsEl = document.getElementById('result-stars')!;
        const subEl = document.getElementById('result-subtitle')!;
        const costEl = document.getElementById('stat-cost')!;
        const weightEl = document.getElementById('stat-weight')!;
        const stressEl = document.getElementById('stat-stress')!;
        const bonusEl = document.getElementById('stat-bonus')!;

        titleEl.textContent = res.won ? 'BRIDGE CERTIFIED!' : 'BRIDGE FAILED!';
        titleEl.className = `modal-title ${res.won ? 'win' : 'fail'}`;
        starsEl.textContent = res.won ? '★'.repeat(res.stars) + '☆'.repeat(3 - res.stars) : '☆☆☆';
        subEl.textContent = res.reason;
        costEl.textContent = `$${res.cost} / $${res.budget}`;
        weightEl.textContent = `${res.weight} / ${res.weightLimit} kg`;
        stressEl.textContent = `${res.peakStress}%`;
        bonusEl.textContent = res.won ? `+$${res.bonus}` : '$0';

        this.btnNext.classList.toggle('hidden', !res.won || !res.hasNext);
        this.resultModal.classList.remove('hidden');

        if (res.won) {
          const prev = this.saveData.levels[res.levelIndex];
          this.saveData.levels[res.levelIndex] = {
            completed: true,
            stars: Math.max(prev?.stars ?? 0, res.stars),
            bestCost: prev ? Math.min(prev.bestCost, res.cost) : res.cost,
            bestWeight: prev ? Math.min(prev.bestWeight, res.weight) : res.weight,
          };
          this.saveData.totalFundsEarned += res.bonus;
          persistSaveData(this.saveData);
        }
      }
    );
  }

  private syncScreenVisibility(screen: GameScreen): void {
    const isTitle = screen === 'title';
    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.topBar.classList.toggle('hidden', isTitle);
    this.bottomBar.classList.toggle('hidden', isTitle);
    this.liveBanner.classList.toggle('hidden', screen !== 'testing');

    const isTesting = screen === 'testing' || screen === 'gameover';
    this.btnTest.textContent = isTesting ? 'STOP & EDIT' : 'TEST BRIDGE';
    this.btnTest.classList.toggle('testing', isTesting);

    for (const btn of this.toolButtons) {
      btn.disabled = isTesting;
    }
  }

  private renderLevelList(): void {
    this.levelListEl.innerHTML = '';
    for (let i = 0; i < LEVELS.length; i++) {
      const lvl = LEVELS[i];
      const prog = this.saveData.levels[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `level-item-btn${i === this.scene.currentLevelIndex ? ' current' : ''}`;
      const stars = prog?.completed ? '★'.repeat(prog.stars) + '☆'.repeat(3 - prog.stars) : '☆☆☆';
      btn.innerHTML = `
        <div>
          <div style="font-size:15px;">${lvl.name}</div>
          <div class="level-item-meta">Budget $${lvl.budget} · Weight Bonus ${lvl.weightLimitKg}kg</div>
        </div>
        <div style="color:#fbbf24;font-size:16px;letter-spacing:2px;">${stars}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.play('ui_click');
        this.levelModal.classList.add('hidden');
        this.scene.loadLevel(i, true);
      });
      this.levelListEl.appendChild(btn);
    }
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
  }
}
