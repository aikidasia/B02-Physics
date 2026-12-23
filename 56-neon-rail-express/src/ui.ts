import { AudioEngine } from './audio';
import { MAX_INCIDENTS, RailSimulation } from './simulation';
import { formatClock, SHIFTS } from './shifts';
import { SaveData } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

export interface UIActions {
  onStartGame(): void;
  onNextShift(): void;
  onRetryShift(): void;
  onToggleSpeed(): void;
  onToggleMute(): void;
  onSelectTrain(id: string): void;
  onChangeSpeed(speedKmh: number): void;
  onChangeDelay(delayMin: number): void;
  onDispatchSelected(): void;
}

export class DispatchUI {
  private hudShift = byId<HTMLDivElement>('hud-shift');
  private hudClock = byId<HTMLSpanElement>('hud-clock');
  private hudScore = byId<HTMLSpanElement>('hud-score');
  private hudZeroChip = byId<HTMLDivElement>('hud-zero-chip');
  private hudZero = byId<HTMLSpanElement>('hud-zero');
  private hudIncidentsChip = byId<HTMLDivElement>('hud-incidents-chip');
  private hudIncidents = byId<HTMLSpanElement>('hud-incidents');
  private btnSpeedToggle = byId<HTMLButtonElement>('btn-speed-toggle');
  private btnHelp = byId<HTMLButtonElement>('btn-help');
  private btnMute = byId<HTMLButtonElement>('btn-mute');

  private alertBanner = byId<HTMLDivElement>('alert-banner');
  private panelTrainsCount = byId<HTMLSpanElement>('panel-trains-count');
  private trainTabs = byId<HTMLDivElement>('train-tabs');
  private selTrainName = byId<HTMLSpanElement>('sel-train-name');
  private selTrainStatus = byId<HTMLSpanElement>('sel-train-status');
  private selDistance = byId<HTMLSpanElement>('sel-distance');
  private selWindow = byId<HTMLSpanElement>('sel-window');
  private selRoute = byId<HTMLSpanElement>('sel-route');
  private selFerry = byId<HTMLSpanElement>('sel-ferry');

  private formulaRem = byId<HTMLSpanElement>('formula-rem');
  private formulaEq = byId<HTMLDivElement>('formula-eq');
  private formulaEta = byId<HTMLSpanElement>('formula-eta');
  private etaBadge = byId<HTMLSpanElement>('eta-badge');
  private formulaNote = byId<HTMLDivElement>('formula-note');

  private valSpeed = byId<HTMLSpanElement>('val-speed');
  private sliderSpeed = byId<HTMLInputElement>('slider-speed');
  private btnSpeedDec = byId<HTMLButtonElement>('btn-speed-dec');
  private btnSpeedInc = byId<HTMLButtonElement>('btn-speed-inc');

  private valDelay = byId<HTMLSpanElement>('val-delay');
  private sliderDelay = byId<HTMLInputElement>('slider-delay');
  private btnDelayDec = byId<HTMLButtonElement>('btn-delay-dec');
  private btnDelayInc = byId<HTMLButtonElement>('btn-delay-inc');
  private btnDispatch = byId<HTMLButtonElement>('btn-dispatch');

  private overlayTitle = byId<HTMLDivElement>('overlay-title');
  private btnStartGame = byId<HTMLButtonElement>('btn-start-game');
  private btnTitleBadges = byId<HTMLButtonElement>('btn-title-badges');

  private overlayHelp = byId<HTMLDivElement>('overlay-help');
  private btnCloseHelp = byId<HTMLButtonElement>('btn-close-help');

  private overlaySummary = byId<HTMLDivElement>('overlay-summary');
  private sumKicker = byId<HTMLDivElement>('sum-kicker');
  private sumTitle = byId<HTMLHeadingElement>('sum-title');
  private sumGoldBadge = byId<HTMLDivElement>('sum-gold-badge');
  private sumScore = byId<HTMLSpanElement>('sum-score');
  private sumOntime = byId<HTMLSpanElement>('sum-ontime');
  private sumIncidents = byId<HTMLSpanElement>('sum-incidents');
  private sumTableBody = byId<HTMLTableSectionElement>('sum-table-body');
  private btnNextShift = byId<HTMLButtonElement>('btn-next-shift');
  private btnRetryShift = byId<HTMLButtonElement>('btn-retry-shift');

  private alertTimer: number | null = null;
  private lastTabSignature = '';
  private actions: UIActions;
  private audio: AudioEngine;

  constructor(actions: UIActions, audio: AudioEngine) {
    this.actions = actions;
    this.audio = audio;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStartGame.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playDispatch();
      this.actions.onStartGame();
    });

    this.btnTitleBadges.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.openHelp();
    });

    this.btnHelp.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.openHelp();
    });

    this.btnCloseHelp.addEventListener('click', () => {
      this.audio.playClick();
      this.closeHelp();
    });

    this.btnSpeedToggle.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onToggleSpeed();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      this.actions.onToggleMute();
    });

    this.sliderSpeed.addEventListener('input', () => {
      this.audio.unlock();
      this.actions.onChangeSpeed(Number(this.sliderSpeed.value));
    });

    this.btnSpeedDec.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onChangeSpeed(Number(this.sliderSpeed.value) - 10);
    });

    this.btnSpeedInc.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onChangeSpeed(Number(this.sliderSpeed.value) + 10);
    });

    this.sliderDelay.addEventListener('input', () => {
      this.audio.unlock();
      this.actions.onChangeDelay(Number(this.sliderDelay.value));
    });

    this.btnDelayDec.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onChangeDelay(Number(this.sliderDelay.value) - 5);
    });

    this.btnDelayInc.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onChangeDelay(Number(this.sliderDelay.value) + 5);
    });

    this.btnDispatch.addEventListener('click', () => {
      this.audio.unlock();
      this.actions.onDispatchSelected();
    });

    this.btnNextShift.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playDispatch();
      this.actions.onNextShift();
    });

    this.btnRetryShift.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playClick();
      this.actions.onRetryShift();
    });
  }

  public isHelpOpen(): boolean {
    return !this.overlayHelp.classList.contains('hidden');
  }

  public openHelp(): void {
    this.overlayHelp.classList.remove('hidden');
  }

  public closeHelp(): void {
    this.overlayHelp.classList.add('hidden');
  }

  public showAlert(message: string, tone: 'info' | 'good' | 'warn' | 'danger'): void {
    this.alertBanner.textContent = message;
    this.alertBanner.className = 'visible';
    if (tone !== 'info') {
      this.alertBanner.classList.add(tone);
    }
    if (this.alertTimer !== null) {
      window.clearTimeout(this.alertTimer);
    }
    this.alertTimer = window.setTimeout(() => {
      this.alertBanner.classList.remove('visible');
    }, 3400);
  }

  public updateSaveDisplay(save: SaveData): void {
    this.btnTitleBadges.textContent = `GOLD BADGES: ${save.goldBadges.length}/${SHIFTS.length}`;
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';
  }

  public showSummary(sim: RailSimulation, won: boolean, goldEarned: boolean): void {
    this.overlaySummary.classList.remove('hidden');
    if (won) {
      this.sumKicker.textContent = 'SHIFT COMPLETE · ARRIVAL REPORT';
      this.sumTitle.textContent = `${sim.shift.shortTitle} CLEARED`;
      this.sumTitle.style.color = goldEarned ? 'var(--neon-gold)' : 'var(--neon-emerald)';
    } else {
      this.sumKicker.textContent = 'NETWORK HALTED · TOO MANY COLLISIONS';
      this.sumTitle.textContent = `${sim.shift.shortTitle} FAILED`;
      this.sumTitle.style.color = 'var(--neon-red)';
    }

    if (won && goldEarned) {
      this.sumGoldBadge.classList.remove('hidden');
    } else {
      this.sumGoldBadge.classList.add('hidden');
    }

    const onTimeCount = sim.commuters.filter((c) => c.outcome === 'on_time').length;
    this.sumScore.textContent = String(sim.score);
    this.sumOntime.textContent = `${onTimeCount}/${sim.commuters.length}`;
    this.sumIncidents.textContent = String(sim.incidents);

    this.sumTableBody.innerHTML = '';
    for (const c of sim.commuters) {
      const tr = document.createElement('tr');
      const winStr = `${formatClock(c.spec.windowStartMin)}–${formatClock(c.spec.windowEndMin)}`;
      const actStr = c.arrivalMin !== null ? formatClock(c.arrivalMin) : '--:--';
      let statusLabel = 'PENDING';
      let cls = 'warn';
      if (c.outcome === 'on_time') {
        statusLabel = 'ON TIME ★';
        cls = 'ok';
      } else if (c.outcome === 'early_backup') {
        statusLabel = 'EARLY HOLD';
        cls = 'warn';
      } else if (c.outcome === 'missed_ferry') {
        statusLabel = 'MISSED FERRY';
        cls = 'bad';
      } else if (c.outcome === 'late') {
        statusLabel = 'LATE';
        cls = 'warn';
      }

      tr.innerHTML = `
        <td style="color:${c.spec.color};font-weight:700;">${c.spec.id}</td>
        <td>${winStr}</td>
        <td>${actStr}</td>
        <td class="${cls}">${statusLabel}</td>
      `;
      this.sumTableBody.appendChild(tr);
    }

    const hasNext = won && sim.shiftIndex < SHIFTS.length - 1;
    if (won && !hasNext) {
      this.btnNextShift.textContent = 'PLAY SHIFT 1 AGAIN';
      this.btnNextShift.style.display = '';
    } else if (hasNext) {
      this.btnNextShift.textContent = `START SHIFT ${sim.shiftIndex + 2}`;
      this.btnNextShift.style.display = '';
    } else {
      this.btnNextShift.style.display = 'none';
    }
  }

  public sync(sim: RailSimulation): void {
    const appEl = document.getElementById('app');
    const wasTitle = appEl?.classList.contains('screen-title') ?? false;
    const isTitle = sim.screen === 'title';
    appEl?.classList.toggle('screen-title', isTitle);
    if (wasTitle !== isTitle) {
      window.dispatchEvent(new Event('resize'));
    }

    // Overlays visibility
    if (isTitle) {
      this.overlayTitle.classList.remove('hidden');
      this.overlaySummary.classList.add('hidden');
    } else if (sim.screen === 'playing') {
      this.overlayTitle.classList.add('hidden');
      this.overlaySummary.classList.add('hidden');
    }

    // Top HUD
    this.hudShift.textContent = sim.shift.shortTitle;
    this.hudClock.textContent = formatClock(sim.clockMin);
    this.hudScore.textContent = String(sim.score);

    const goldOk = sim.isGoldEligible();
    this.hudZero.textContent = goldOk ? 'GOLD' : 'STD';
    this.hudZeroChip.classList.toggle('gold-on', goldOk);

    this.hudIncidents.textContent = `${sim.incidents}/${MAX_INCIDENTS}`;
    this.hudIncidentsChip.classList.toggle('danger', sim.incidents > 0);

    this.btnSpeedToggle.textContent = `${sim.speedMultiplier}x`;
    this.btnSpeedToggle.classList.toggle('active', sim.speedMultiplier > 1);
    this.btnMute.textContent = this.audio.isMuted() ? 'MUTE' : 'SFX';

    const arrivedCount = sim.commuters.filter((c) => c.status === 'arrived').length;
    this.panelTrainsCount.textContent = `${arrivedCount}/${sim.commuters.length} ARRIVED`;

    // Rebuild train tabs only when signature changes
    const tabSig = sim.commuters
      .map(
        (c) =>
          `${c.spec.id}:${c.spec.id === sim.selectedTrainId ? 1 : 0}:${c.isBehindSchedule ? 1 : 0}:${c.status}`
      )
      .join('|');
    if (tabSig !== this.lastTabSignature) {
      this.lastTabSignature = tabSig;
      this.trainTabs.innerHTML = '';
      for (const c of sim.commuters) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'train-tab';
        if (c.spec.id === sim.selectedTrainId) btn.classList.add('selected');
        if (c.isBehindSchedule && c.status !== 'arrived') btn.classList.add('behind');
        if (c.status === 'arrived') btn.classList.add('arrived');
        btn.innerHTML = `<span class="dot" style="background:${c.spec.color}"></span><span>${c.spec.id}</span>`;
        btn.addEventListener('click', () => {
          this.audio.unlock();
          this.audio.playClick();
          this.actions.onSelectTrain(c.spec.id);
        });
        this.trainTabs.appendChild(btn);
      }
    }

    // Selected Train Details
    const sel = sim.getSelectedTrain();
    if (!sel) return;

    this.selTrainName.textContent = sel.spec.name;
    this.selTrainName.style.color = sel.spec.color;

    const statusEl = this.selTrainStatus;
    statusEl.className = '';
    if (sel.status === 'arrived') {
      statusEl.textContent = sel.outcome === 'on_time' ? 'ON TIME' : 'ARRIVED';
      statusEl.classList.add('status-arrived');
    } else if (sel.status === 'stopped_incident') {
      statusEl.textContent = 'BRAKING';
      statusEl.classList.add('status-danger');
    } else if (sel.status === 'holding_platform') {
      statusEl.textContent = 'BACKUP';
      statusEl.classList.add('status-behind');
    } else if (sel.isBehindSchedule) {
      statusEl.textContent = 'BEHIND';
      statusEl.classList.add('status-behind');
    } else if (sel.status === 'en_route') {
      statusEl.textContent = 'EN ROUTE';
    } else {
      statusEl.textContent = 'HOLDING';
    }

    const firstSeg = sim.getSegment(sel.spec.routeSegmentIds[0]);
    const lastSeg = sim.getSegment(sel.spec.routeSegmentIds[sel.spec.routeSegmentIds.length - 1]);
    const fromSt = firstSeg ? sim.getStation(firstSeg.from)?.shortName ?? '' : '';
    const toSt = lastSeg ? sim.getStation(lastSeg.to)?.shortName ?? '' : '';

    this.selDistance.textContent = `${sel.totalDistanceKm} km`;
    this.selWindow.textContent = `${formatClock(sel.spec.windowStartMin)}–${formatClock(sel.spec.windowEndMin)}`;
    this.selRoute.textContent = `${fromSt} → ${toSt}`;
    this.selFerry.textContent = sel.spec.ferryDepMin ? formatClock(sel.spec.ferryDepMin) : 'NONE';

    // Live d = v * t formula projection
    const proj = sim.computeEtaProjection(sel);
    this.formulaRem.textContent =
      sel.status === 'en_route' ? `REM ${Math.round(proj.remainingDistKm)} km` : 't = d / v';
    this.formulaEq.textContent = proj.formulaText;
    this.formulaEta.textContent =
      sel.status === 'arrived' && sel.arrivalMin !== null
        ? `ARR ${formatClock(sel.arrivalMin)}`
        : `ETA ${formatClock(proj.etaMin)}`;

    this.etaBadge.className = '';
    if (sel.status === 'arrived') {
      this.etaBadge.textContent = sel.outcome === 'on_time' ? 'FLAWLESS' : 'DONE';
      this.etaBadge.classList.add(sel.outcome === 'on_time' ? 'ok' : 'warn');
    } else if (proj.status === 'ok') {
      this.etaBadge.textContent = 'ON TIME';
      this.etaBadge.classList.add('ok');
    } else if (proj.status === 'early') {
      this.etaBadge.textContent = 'EARLY';
      this.etaBadge.classList.add('warn');
    } else if (proj.status === 'zone_warn') {
      this.etaBadge.textContent = 'SLOW ZONE!';
      this.etaBadge.classList.add('bad');
    } else {
      this.etaBadge.textContent = 'LATE';
      this.etaBadge.classList.add('bad');
    }
    this.formulaNote.textContent = sel.status === 'arrived' ? 'Journey complete.' : proj.note;

    // Speed Dial
    const isArrived = sel.status === 'arrived';
    this.valSpeed.textContent = `${sel.speedKmh} km/h`;
    if (Number(this.sliderSpeed.value) !== sel.speedKmh) {
      this.sliderSpeed.value = String(sel.speedKmh);
    }
    this.sliderSpeed.disabled = isArrived;
    this.btnSpeedDec.disabled = isArrived || sel.speedKmh <= 60;
    this.btnSpeedInc.disabled = isArrived || sel.speedKmh >= 240;

    // Delay Dial (only editable while holding)
    const isHolding = sel.status === 'holding';
    this.valDelay.textContent = isHolding ? `${sel.delayMin} min` : 'DEPARTED';
    if (Number(this.sliderDelay.value) !== sel.delayMin) {
      this.sliderDelay.value = String(sel.delayMin);
    }
    this.sliderDelay.disabled = !isHolding;
    this.btnDelayDec.disabled = !isHolding || sel.delayMin <= 0;
    this.btnDelayInc.disabled = !isHolding || sel.delayMin >= 45;

    // Dispatch button
    if (isHolding) {
      this.btnDispatch.disabled = false;
      this.btnDispatch.textContent =
        sel.delayMin > 0
          ? `DISPATCH NOW (OR AUTO @ ${formatClock(sel.scheduledDepMin)})`
          : `DISPATCH ${sel.spec.id} NOW`;
    } else if (sel.status === 'arrived') {
      this.btnDispatch.disabled = true;
      this.btnDispatch.textContent = `${sel.spec.id} ARRIVED`;
    } else {
      this.btnDispatch.disabled = true;
      this.btnDispatch.textContent = `${sel.spec.id} EN ROUTE (${sel.speedKmh} km/h)`;
    }
  }
}
