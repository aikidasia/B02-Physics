import { AudioManager } from '../audio';
import { AIRBAG_LIST, BARRIER_LIST, BUMPER_LIST, SCENARIOS } from '../config';
import { getLoadoutCost, getLoadoutTotalMass } from '../physics';
import { LabScene } from '../scenes/LabScene';
import {
  AirbagId,
  BarrierId,
  BumperId,
  GamePhase,
  ImpactSummary,
  SaveData,
  TelemetrySample,
} from '../types';
import { ForceGraph } from './ForceGraph';

export class LabUI {
  private scene: LabScene;
  private audio: AudioManager;
  private saveData: SaveData;
  private onSave: (data: SaveData) => void;
  private graph: ForceGraph;

  // Root DOM nodes
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private hudTop: HTMLElement;
  private scenarioTabsEl: HTMLElement;
  private budgetReadoutEl: HTMLElement;
  private impulseTargetEl: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private designDrawer: HTMLElement;
  private bumperGroupEl: HTMLElement;
  private airbagGroupEl: HTMLElement;
  private barrierGroupEl: HTMLElement;
  private sandboxControlsEl: HTMLElement;
  private scenarioDescEl: HTMLElement;
  private launchBtn: HTMLButtonElement;

  private countdownEl: HTMLElement;
  private shiftBannerEl: HTMLElement;
  private overrideBtn: HTMLButtonElement;

  private telemetryPanel: HTMLElement;
  private statSpeedEl: HTMLElement;
  private statDtEl: HTMLElement;
  private statPeakEl: HTMLElement;
  private statImpulseEl: HTMLElement;
  private slomoBadgeEl: HTMLElement;

  private resultCard: HTMLElement;
  private resultVerdictEl: HTMLElement;
  private resultInsightEl: HTMLElement;
  private resultMetricsEl: HTMLElement;
  private retryBtn: HTMLButtonElement;
  private nextBtn: HTMLButtonElement;

  private isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  private ready = false;

  constructor(
    scene: LabScene,
    audio: AudioManager,
    saveData: SaveData,
    onSave: (data: SaveData) => void
  ) {
    this.scene = scene;
    this.audio = audio;
    this.saveData = saveData;
    this.onSave = onSave;

    this.titleOverlay = this.req('title-overlay');
    this.startBtn = this.req('btn-start') as HTMLButtonElement;
    this.hudTop = this.req('hud-top');
    this.scenarioTabsEl = this.req('scenario-tabs');
    this.budgetReadoutEl = this.req('hud-budget');
    this.impulseTargetEl = this.req('hud-impulse');
    this.muteBtn = this.req('btn-mute') as HTMLButtonElement;

    this.designDrawer = this.req('design-drawer');
    this.bumperGroupEl = this.req('group-bumper');
    this.airbagGroupEl = this.req('group-airbag');
    this.barrierGroupEl = this.req('group-barrier');
    this.sandboxControlsEl = this.req('sandbox-controls');
    this.scenarioDescEl = this.req('scenario-desc');
    this.launchBtn = this.req('btn-launch') as HTMLButtonElement;

    this.countdownEl = this.req('countdown-badge');
    this.shiftBannerEl = this.req('shift-banner');
    this.overrideBtn = this.req('btn-override') as HTMLButtonElement;

    this.telemetryPanel = this.req('telemetry-panel');
    this.statSpeedEl = this.req('stat-speed');
    this.statDtEl = this.req('stat-dt');
    this.statPeakEl = this.req('stat-peak');
    this.statImpulseEl = this.req('stat-impulse');
    this.slomoBadgeEl = this.req('slomo-badge');

    this.resultCard = this.req('result-card');
    this.resultVerdictEl = this.req('result-verdict');
    this.resultInsightEl = this.req('result-insight');
    this.resultMetricsEl = this.req('result-metrics');
    this.retryBtn = this.req('btn-retry') as HTMLButtonElement;
    this.nextBtn = this.req('btn-next') as HTMLButtonElement;

    const graphCanvas = this.req('force-graph-canvas') as HTMLCanvasElement;
    this.graph = new ForceGraph(graphCanvas);

    this.buildStaticControls();
    this.bindEvents();
    this.syncMuteButton();
    this.syncAll();
  }

  private req(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required UI element #${id}`);
    return el;
  }

  public setSceneReady(): void {
    this.ready = true;
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'ENTER CRASH LAB';
  }

  public updateSaveData(data: SaveData): void {
    this.saveData = data;
    this.audio.setMuted(data.muted);
    this.syncMuteButton();
    this.renderScenarioTabs();
  }

  private buildStaticControls(): void {
    this.renderScenarioTabs();

    // Bumper buttons
    this.bumperGroupEl.innerHTML = '';
    for (const b of BUMPER_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-btn';
      btn.dataset.id = b.id;
      btn.innerHTML = `<span class="comp-name">${b.shortName}</span><span class="comp-meta">${b.tag} · ${b.cost === 0 ? 'FREE' : '$' + b.cost}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click', 0.5);
        this.scene.setLoadout({ bumper: b.id as BumperId });
        this.syncAll();
      });
      this.bumperGroupEl.appendChild(btn);
    }

    // Airbag buttons
    this.airbagGroupEl.innerHTML = '';
    for (const a of AIRBAG_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-btn';
      btn.dataset.id = a.id;
      btn.innerHTML = `<span class="comp-name">${a.shortName}</span><span class="comp-meta">${a.tag} · ${a.cost === 0 ? 'FREE' : '$' + a.cost}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click', 0.5);
        this.scene.setLoadout({ airbag: a.id as AirbagId });
        this.syncAll();
      });
      this.airbagGroupEl.appendChild(btn);
    }

    // Barrier buttons
    this.barrierGroupEl.innerHTML = '';
    for (const bar of BARRIER_LIST) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-btn';
      btn.dataset.id = bar.id;
      btn.innerHTML = `<span class="comp-name">${bar.shortName}</span><span class="comp-meta">${bar.tag} · ${bar.cost === 0 ? 'FREE' : '$' + bar.cost}</span>`;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click', 0.5);
        this.scene.setLoadout({ barrier: bar.id as BarrierId });
        this.syncAll();
      });
      this.barrierGroupEl.appendChild(btn);
    }

    // Sandbox sliders
    const speedSlider = this.req('sb-speed') as HTMLInputElement;
    const massSlider = this.req('sb-mass') as HTMLInputElement;
    const limitSlider = this.req('sb-limit') as HTMLInputElement;
    const shiftCheck = this.req('sb-shift') as HTMLInputElement;

    const updateSandbox = () => {
      this.scene.setSandboxParams({
        speedMs: Number(speedSlider.value),
        baseMassKg: Number(massSlider.value),
        fractureLimitN: Number(limitSlider.value),
        barrierShift: shiftCheck.checked,
      });
      this.req('sb-speed-val').textContent = `${speedSlider.value} m/s`;
      this.req('sb-mass-val').textContent = `${massSlider.value} kg`;
      this.req('sb-limit-val').textContent = `${limitSlider.value} N`;
      this.syncHeaderReadouts();
    };

    speedSlider.addEventListener('input', updateSandbox);
    massSlider.addEventListener('input', updateSandbox);
    limitSlider.addEventListener('input', updateSandbox);
    shiftCheck.addEventListener('change', updateSandbox);
  }

  private renderScenarioTabs(): void {
    this.scenarioTabsEl.innerHTML = '';
    for (const sc of SCENARIOS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tab-btn';
      if (sc.index === this.scene.scenarioIndex) btn.classList.add('active');
      const done = this.saveData.completedLevels.includes(sc.id);
      btn.textContent = done ? `✓ ${sc.shortName}` : sc.shortName;
      btn.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.play('ui_click', 0.55);
        this.scene.selectScenario(sc.index);
        this.syncAll();
      });
      this.scenarioTabsEl.appendChild(btn);
    }
  }

  private bindEvents(): void {
    const startAction = () => {
      if (!this.ready || this.scene.phase !== 'title') return;
      this.scene.enterLab();
    };
    this.startBtn.addEventListener('click', startAction);
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) startAction();
    });

    this.launchBtn.addEventListener('click', () => {
      if (this.isOverBudget()) return;
      this.audio.unlock();
      this.scene.launchTest();
    });

    this.overrideBtn.addEventListener('click', () => {
      this.scene.triggerOverride();
    });

    this.retryBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.55);
      this.scene.resetPodToStart();
      this.scene.enterLab();
    });

    this.nextBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.play('ui_click', 0.6);
      const nextIdx = (this.scene.scenarioIndex + 1) % SCENARIOS.length;
      this.scene.selectScenario(nextIdx);
      this.syncAll();
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      this.onSave(this.saveData);
      this.syncMuteButton();
    });

    // Keyboard shortcuts: Space / Enter to start, launch, or trigger mid-run override
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        if (this.scene.phase === 'title' && this.ready) {
          e.preventDefault();
          this.scene.enterLab();
        } else if (this.scene.phase === 'running') {
          e.preventDefault();
          this.scene.triggerOverride();
        } else if (this.scene.phase === 'design' && e.code === 'Enter' && !this.isOverBudget()) {
          e.preventDefault();
          this.scene.launchTest();
        }
      } else if (e.code === 'KeyR' && this.scene.phase === 'result') {
        this.scene.resetPodToStart();
        this.scene.enterLab();
      } else if (e.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        this.onSave(this.saveData);
        this.syncMuteButton();
      }
    });

    this.overrideBtn.textContent = this.isTouch
      ? 'TAP: AIRBAG OVERRIDE!'
      : 'AIRBAG OVERRIDE [SPACE]';
  }

  private isOverBudget(): boolean {
    const sc = this.scene.getActiveScenario();
    if (sc.isSandbox) return false;
    return getLoadoutCost(this.scene.loadout) > sc.budget;
  }

  private syncMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'AUDIO: OFF' : 'AUDIO: ON';
    this.muteBtn.classList.toggle('muted', this.audio.isMuted());
  }

  public syncAll(): void {
    this.renderScenarioTabs();

    // Highlight active component cards
    const markActive = (container: HTMLElement, activeId: string) => {
      container.querySelectorAll<HTMLButtonElement>('.comp-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.id === activeId);
      });
    };
    markActive(this.bumperGroupEl, this.scene.loadout.bumper);
    markActive(this.airbagGroupEl, this.scene.loadout.airbag);
    markActive(this.barrierGroupEl, this.scene.loadout.barrier);

    const sc = this.scene.getActiveScenario();
    this.sandboxControlsEl.classList.toggle('hidden', !sc.isSandbox);
    this.scenarioDescEl.textContent = sc.description;

    this.syncHeaderReadouts();
  }

  private syncHeaderReadouts(): void {
    const sc = this.scene.getActiveScenario();
    const cost = getLoadoutCost(this.scene.loadout);
    const over = this.isOverBudget();
    const totalMass = getLoadoutTotalMass(this.scene.getActiveBaseMassKg(), this.scene.loadout);
    const speed = this.scene.getActiveSpeedMs();
    const impulse = Math.round(totalMass * speed);
    const limit = this.scene.getActiveFractureLimitN();

    if (sc.isSandbox) {
      this.budgetReadoutEl.textContent = `BUDGET: UNLIMITED`;
      this.budgetReadoutEl.classList.remove('over');
    } else {
      this.budgetReadoutEl.textContent = `BUDGET: $${cost} / $${sc.budget}`;
      this.budgetReadoutEl.classList.toggle('over', over);
    }

    this.impulseTargetEl.textContent = `v₀ ${speed} m/s · m ${totalMass} kg · Δp ${impulse} N·s · LIMIT ${limit} N`;

    this.launchBtn.disabled = over;
    this.launchBtn.textContent = over ? 'OVER BUDGET' : 'LAUNCH TEST';
  }

  public handlePhaseChange(phase: GamePhase): void {
    this.titleOverlay.classList.toggle('hidden', phase !== 'title');
    this.hudTop.classList.toggle('hidden', phase === 'title');
    this.designDrawer.classList.toggle('hidden', phase !== 'design');
    this.countdownEl.classList.toggle('hidden', phase !== 'countdown');
    this.telemetryPanel.classList.toggle(
      'hidden',
      phase === 'title' || phase === 'design'
    );
    this.resultCard.classList.toggle('hidden', phase !== 'result');
    this.slomoBadgeEl.classList.toggle('hidden', phase !== 'impact');

    if (phase !== 'running') {
      this.shiftBannerEl.classList.add('hidden');
      this.overrideBtn.classList.add('hidden');
    }

    if (phase === 'design') {
      this.syncAll();
    }
  }

  public handleCountdownTick(label: string): void {
    this.countdownEl.textContent = label;
  }

  public handleBarrierShift(active: boolean, windowOpen: boolean, overrideSuccess: boolean): void {
    if (!active) {
      this.shiftBannerEl.classList.add('hidden');
      this.overrideBtn.classList.add('hidden');
      return;
    }
    this.shiftBannerEl.classList.remove('hidden');
    if (overrideSuccess) {
      this.shiftBannerEl.textContent = '✓ OVERRIDE DEPLOYED — RETRO-DAMPERS ACTIVE!';
      this.shiftBannerEl.classList.add('success');
      this.overrideBtn.classList.add('hidden');
    } else {
      this.shiftBannerEl.textContent = '⚠ BARRIER SHIFT! OBSTACLE ADVANCING!';
      this.shiftBannerEl.classList.remove('success');
      this.overrideBtn.classList.toggle('hidden', !windowOpen);
    }
  }

  public handleTelemetryUpdate(
    samples: TelemetrySample[],
    previousSamples: TelemetrySample[] | null,
    progressIndex: number,
    liveSpeedMs: number,
    liveDurationMs: number,
    livePeakForceN: number,
    impulseNs: number,
    fractureLimitN: number,
    passed: boolean | null
  ): void {
    this.statSpeedEl.textContent = `${liveSpeedMs.toFixed(1)} m/s`;
    this.statDtEl.textContent = `${liveDurationMs.toFixed(0)} ms`;
    this.statPeakEl.textContent = `${Math.round(livePeakForceN).toLocaleString()} N`;
    this.statPeakEl.classList.toggle('danger', livePeakForceN > fractureLimitN);
    this.statPeakEl.classList.toggle('safe', livePeakForceN > 0 && livePeakForceN <= fractureLimitN);
    this.statImpulseEl.textContent = `${Math.round(impulseNs)} N·s`;

    this.graph.render({
      samples,
      previousSamples,
      progressIndex,
      fractureLimitN,
      impulseNs,
      peakForceN: livePeakForceN,
      passed,
    });
  }

  public handleResult(summary: ImpactSummary): void {
    const sc = this.scene.getActiveScenario();
    this.resultCard.classList.toggle('pass', summary.passed);
    this.resultCard.classList.toggle('fail', !summary.passed);

    this.resultVerdictEl.textContent = summary.passed
      ? 'PASS — EGG INTACT!'
      : 'FAIL — SHELL FRACTURED!';
    this.resultInsightEl.textContent = summary.insight;
    this.resultMetricsEl.textContent =
      `Peak: ${Math.round(summary.peakForceN).toLocaleString()} / ${summary.fractureLimitN.toLocaleString()} N  ·  ` +
      `Δt: ${summary.durationMs.toFixed(0)} ms  ·  J = Δp: ${Math.round(summary.impulseNs)} N·s`;

    const hasNext = sc.index < SCENARIOS.length - 1;
    this.nextBtn.classList.toggle('hidden', !summary.passed || !hasNext);

    if (summary.passed && !sc.isSandbox) {
      if (!this.saveData.completedLevels.includes(sc.id)) {
        this.saveData.completedLevels.push(sc.id);
      }
      const margin = Math.round(summary.fractureLimitN - summary.peakForceN);
      this.saveData.bestMargins[sc.id] = Math.max(this.saveData.bestMargins[sc.id] ?? 0, margin);
      this.onSave(this.saveData);
      this.renderScenarioTabs();
    }
  }
}
