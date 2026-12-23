import {
  CHUTE_PRESETS,
  ChutePreset,
  DropConfig,
  DropResult,
  GameScreen,
  HULL_UPGRADES,
  MASS_PRESETS,
  MassPreset,
  SaveData,
  THRUSTER_UPGRADES,
  WORLDS,
  WorldId,
  getAgencyRank,
} from './types';
import { AUTO_CHUTE_ALTITUDE, DropSim, computeTerminalVelocity, getHullLimit } from './physics';

export interface UIHandlers {
  onStartGame: () => void;
  onSelectWorld: (world: WorldId) => void;
  onSelectMass: (mass: MassPreset) => void;
  onSelectChute: (chute: ChutePreset) => void;
  onUpgradeHull: () => void;
  onUpgradeThruster: () => void;
  onLaunchDrop: () => void;
  onAbortToPrep: () => void;
  onRetryDrop: () => void;
  onToggleMute: () => void;
  onTouchControl: (control: 'left' | 'right' | 'thrust' | 'chute', active: boolean) => void;
}

export class GameUI {
  private titleScreen = document.getElementById('title-screen') as HTMLDivElement;
  private titleRecord = document.getElementById('title-record') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start-game') as HTMLButtonElement;

  private topBar = document.getElementById('top-bar') as HTMLDivElement;
  private hudRank = document.getElementById('hud-rank') as HTMLSpanElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLSpanElement;
  private hudScore = document.getElementById('hud-score') as HTMLSpanElement;
  private btnAbort = document.getElementById('btn-abort') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private prepPanel = document.getElementById('prep-panel') as HTMLDivElement;
  private prepCredits = document.getElementById('prep-credits') as HTMLSpanElement;
  private prepWorldMeta = document.getElementById('prep-world-meta') as HTMLSpanElement;
  private prepWorldBrief = document.getElementById('prep-world-brief') as HTMLDivElement;
  private prepMassVal = document.getElementById('prep-mass-val') as HTMLSpanElement;
  private prepChuteVal = document.getElementById('prep-chute-val') as HTMLSpanElement;
  private predVt = document.getElementById('pred-vt') as HTMLSpanElement;
  private predHull = document.getElementById('pred-hull') as HTMLSpanElement;
  private predStatus = document.getElementById('pred-status') as HTMLDivElement;
  private btnUpgHull = document.getElementById('btn-upg-hull') as HTMLButtonElement;
  private btnUpgThruster = document.getElementById('btn-upg-thruster') as HTMLButtonElement;
  private btnLaunch = document.getElementById('btn-launch-drop') as HTMLButtonElement;

  private telemetryHud = document.getElementById('telemetry-hud') as HTMLDivElement;
  private teleAlt = document.getElementById('tele-alt') as HTMLSpanElement;
  private teleVel = document.getElementById('tele-vel') as HTMLSpanElement;
  private teleVt = document.getElementById('tele-vt') as HTMLSpanElement;
  private teleHull = document.getElementById('tele-hull') as HTMLSpanElement;
  private teleChute = document.getElementById('tele-chute') as HTMLSpanElement;
  private teleTime = document.getElementById('tele-time') as HTMLSpanElement;
  private teleFuelPct = document.getElementById('tele-fuel-pct') as HTMLSpanElement;
  private teleFuelBar = document.getElementById('tele-fuel-bar') as HTMLDivElement;

  private flightControls = document.getElementById('flight-controls') as HTMLDivElement;
  private flightHint = document.getElementById('flight-hint') as HTMLDivElement;
  private btnLeft = document.getElementById('btn-left') as HTMLButtonElement;
  private btnRight = document.getElementById('btn-right') as HTMLButtonElement;
  private btnChute = document.getElementById('btn-chute') as HTMLButtonElement;
  private btnThrust = document.getElementById('btn-thrust') as HTMLButtonElement;

  private resultOverlay = document.getElementById('result-overlay') as HTMLDivElement;
  private resultTitle = document.getElementById('result-title') as HTMLHeadingElement;
  private resultGrid = document.getElementById('result-grid') as HTMLDivElement;
  private resultTip = document.getElementById('result-tip') as HTMLDivElement;
  private btnReconfig = document.getElementById('btn-reconfig') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;

  private handlers: UIHandlers;

  constructor(handlers: UIHandlers) {
    this.handlers = handlers;
    this.bindEvents();
    this.updateControlHint();
  }

  private updateControlHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.flightHint.textContent = 'HOLD RETRO THRUST · TAP ◀/▶ TO DODGE';
    } else {
      this.flightHint.textContent = 'SPACE / W: RETRO THRUST · A / D: STEER · P: CHUTE';
    }
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.handlers.onStartGame());
    this.btnLaunch.addEventListener('click', () => this.handlers.onLaunchDrop());
    this.btnAbort.addEventListener('click', () => this.handlers.onAbortToPrep());
    this.btnReconfig.addEventListener('click', () => this.handlers.onAbortToPrep());
    this.btnRetry.addEventListener('click', () => this.handlers.onRetryDrop());
    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());
    this.btnUpgHull.addEventListener('click', () => this.handlers.onUpgradeHull());
    this.btnUpgThruster.addEventListener('click', () => this.handlers.onUpgradeThruster());

    document.querySelectorAll<HTMLButtonElement>('#world-selector .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const w = btn.dataset.world as WorldId;
        if (w) this.handlers.onSelectWorld(w);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('#mass-selector .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mass as MassPreset;
        if (m) this.handlers.onSelectMass(m);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('#chute-selector .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.chute as ChutePreset;
        if (c) this.handlers.onSelectChute(c);
      });
    });

    const bindHold = (el: HTMLButtonElement, ctrl: 'left' | 'right' | 'thrust') => {
      const down = (e: Event) => {
        e.preventDefault();
        el.classList.add('pressed');
        this.handlers.onTouchControl(ctrl, true);
      };
      const up = (e: Event) => {
        e.preventDefault();
        el.classList.remove('pressed');
        this.handlers.onTouchControl(ctrl, false);
      };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointerleave', up);
      el.addEventListener('pointercancel', up);
    };

    bindHold(this.btnLeft, 'left');
    bindHold(this.btnRight, 'right');
    bindHold(this.btnThrust, 'thrust');

    this.btnChute.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.btnChute.classList.add('pressed');
      this.handlers.onTouchControl('chute', true);
    });
    this.btnChute.addEventListener('pointerup', () => {
      this.btnChute.classList.remove('pressed');
      this.handlers.onTouchControl('chute', false);
    });
  }

  public setScreen(screen: GameScreen): void {
    this.titleScreen.classList.toggle('hidden', screen !== 'title');
    this.topBar.classList.toggle('hidden', screen === 'title');
    this.prepPanel.classList.toggle('hidden', screen !== 'prep');
    this.telemetryHud.classList.toggle('hidden', screen !== 'playing');
    this.flightControls.classList.toggle('hidden', screen !== 'playing');
    this.btnAbort.classList.toggle('hidden', screen !== 'playing');
    this.resultOverlay.classList.toggle('hidden', screen !== 'result');
  }

  public updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
  }

  public updateHeader(score: number, streak: number, save: SaveData): void {
    const rank = getAgencyRank(Math.max(streak, save.bestStreak));
    this.hudRank.textContent = rank;
    this.hudStreak.textContent = `STREAK: ${streak}`;
    this.hudScore.textContent = `SCORE: ${score}`;
    this.titleRecord.textContent = `RANK: ${rank} · BEST SCORE: ${save.highScore}`;
  }

  public updatePrep(config: DropConfig, save: SaveData): void {
    const world = WORLDS[config.worldId];
    const mass = MASS_PRESETS[config.massPreset];
    const chute = CHUTE_PRESETS[config.chutePreset];

    this.prepCredits.textContent = `${save.credits} CR`;
    this.prepWorldMeta.textContent = `g = ${world.gravity.toFixed(2)} m/s² · ρ = ${world.airDensity.toFixed(2)}`;
    this.prepWorldBrief.textContent = world.brief;
    this.prepMassVal.textContent = `${mass.kg} kg`;
    this.prepChuteVal.textContent = `${chute.area} m²`;

    document.querySelectorAll<HTMLButtonElement>('#world-selector .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.world === config.worldId);
    });
    document.querySelectorAll<HTMLButtonElement>('#mass-selector .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mass === config.massPreset);
    });
    document.querySelectorAll<HTMLButtonElement>('#chute-selector .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.chute === config.chutePreset);
    });

    const vt = computeTerminalVelocity(config, chute.area > 0);
    const hullLimit = getHullLimit(save.hullLevel);
    this.predHull.textContent = `${hullLimit.toFixed(1)} m/s`;

    if (!Number.isFinite(vt)) {
      this.predVt.textContent = '∞ (VACUUM)';
      this.predStatus.textContent = 'USE RETRO';
      this.predStatus.className = 'status-chip chip-warn';
    } else {
      this.predVt.textContent = `${vt.toFixed(1)} m/s`;
      if (vt <= hullLimit) {
        this.predStatus.textContent = 'SAFE';
        this.predStatus.className = 'status-chip chip-safe';
      } else if (vt <= hullLimit * 1.6) {
        this.predStatus.textContent = 'RETRO REQ';
        this.predStatus.className = 'status-chip chip-warn';
      } else {
        this.predStatus.textContent = 'TOO FAST';
        this.predStatus.className = 'status-chip chip-danger';
      }
    }

    // Upgrades
    const nextHull = HULL_UPGRADES[save.hullLevel];
    if (nextHull) {
      const strong = this.btnUpgHull.querySelector('strong')!;
      const span = this.btnUpgHull.querySelector('span')!;
      strong.textContent = `HULL Lv.${save.hullLevel} → ${nextHull.level}`;
      span.textContent = `Limit ${nextHull.maxImpactSpeed.toFixed(1)} m/s · ${nextHull.cost} CR`;
      this.btnUpgHull.disabled = save.credits < nextHull.cost;
    } else {
      const strong = this.btnUpgHull.querySelector('strong')!;
      const span = this.btnUpgHull.querySelector('span')!;
      strong.textContent = `HULL MAX (Lv.4)`;
      span.textContent = `Limit ${hullLimit.toFixed(1)} m/s`;
      this.btnUpgHull.disabled = true;
    }

    const nextThruster = THRUSTER_UPGRADES[save.thrusterLevel];
    if (nextThruster) {
      const strong = this.btnUpgThruster.querySelector('strong')!;
      const span = this.btnUpgThruster.querySelector('span')!;
      strong.textContent = `RETRO Lv.${save.thrusterLevel} → ${nextThruster.level}`;
      span.textContent = `${nextThruster.fuelSeconds.toFixed(1)}s Fuel · ${nextThruster.cost} CR`;
      this.btnUpgThruster.disabled = save.credits < nextThruster.cost;
    } else {
      const strong = this.btnUpgThruster.querySelector('strong')!;
      const span = this.btnUpgThruster.querySelector('span')!;
      strong.textContent = `RETRO MAX (Lv.4)`;
      span.textContent = `Max Thrust & Fuel`;
      this.btnUpgThruster.disabled = true;
    }
  }

  public updateTelemetry(sim: DropSim): void {
    const hullLimit = getHullLimit(sim.config.hullLevel);
    const vt = sim.getCurrentTerminalVelocity();
    const speed = Math.max(0, sim.vy);

    this.teleAlt.textContent = `${sim.altitude.toFixed(1)} m`;
    this.teleVel.textContent = `${speed.toFixed(1)} m/s`;
    if (speed <= hullLimit) {
      this.teleVel.style.color = '#4ade80';
    } else if (speed <= hullLimit * 1.45) {
      this.teleVel.style.color = '#fbbf24';
    } else {
      this.teleVel.style.color = '#f87171';
    }

    this.teleVt.textContent = Number.isFinite(vt) ? `${vt.toFixed(1)} m/s` : '∞ VACUUM';
    this.teleHull.textContent = `${hullLimit.toFixed(1)} m/s`;
    this.teleTime.textContent = `${sim.elapsedTime.toFixed(1)} s`;

    const fuelPct = Math.round(sim.fuel * 100);
    this.teleFuelPct.textContent = `${fuelPct}%`;
    this.teleFuelBar.style.width = `${fuelPct}%`;

    const hasChute = CHUTE_PRESETS[sim.config.chutePreset].area > 0;
    if (!hasChute) {
      this.teleChute.textContent = 'NONE';
      this.teleChute.style.color = '#94a3b8';
      this.btnChute.disabled = true;
    } else if (sim.chuteState === 'stowed') {
      this.teleChute.textContent = `ARMED @${AUTO_CHUTE_ALTITUDE}m`;
      this.teleChute.style.color = '#38bdf8';
      this.btnChute.disabled = false;
    } else if (sim.chuteState === 'limp_vacuum') {
      this.teleChute.textContent = 'VACUUM (0 DRAG)';
      this.teleChute.style.color = '#f59e0b';
      this.btnChute.disabled = true;
    } else if (sim.chuteState === 'damaged') {
      this.teleChute.textContent = 'DAMAGED (55%)';
      this.teleChute.style.color = '#f87171';
      this.btnChute.disabled = true;
    } else {
      this.teleChute.textContent = 'DEPLOYED';
      this.teleChute.style.color = '#4ade80';
      this.btnChute.disabled = true;
    }
  }

  public showResult(result: DropResult, streak: number): void {
    const sealBox = document.getElementById('agency-seal-box');
    const sealLabel = document.getElementById('agency-seal-label');

    if (result.outcome === 'success') {
      this.resultTitle.textContent = 'PINPOINT TOUCHDOWN';
      this.resultTitle.style.color = '#4ade80';
      this.btnRetry.textContent = 'NEXT DROP';
      if (sealBox && sealLabel) {
        sealLabel.textContent = `${getAgencyRank(streak)} · APPROVED`;
        sealBox.classList.remove('hidden', 'slamming');
        void sealBox.offsetWidth;
        sealBox.classList.add('slamming');
      }
    } else if (result.outcome === 'off_target') {
      this.resultTitle.textContent = 'OFF-TARGET LANDING';
      this.resultTitle.style.color = '#fbbf24';
      this.btnRetry.textContent = 'RETRY DROP';
      sealBox?.classList.add('hidden');
    } else {
      this.resultTitle.textContent = 'HULL IMPACT EXCEEDED';
      this.resultTitle.style.color = '#f87171';
      this.btnRetry.textContent = 'RETRY DROP';
      sealBox?.classList.add('hidden');
    }

    const rows: [string, string][] = [
      ['Impact Velocity', `${result.impactSpeed.toFixed(1)} m/s (Limit ${result.hullLimit.toFixed(1)})`],
      ['Pad Offset', `${result.distanceFromCenter.toFixed(1)} m`],
      ['Descent Time', `${result.elapsedTime.toFixed(1)} s`],
      ['Pinpoint Bonus', `+${result.accuracyBonus}`],
      ['Speed Bonus', `+${result.speedBonus}`],
      ['Fuel Bonus', `+${result.fuelBonus}`],
      ['Streak Multiplier', `×${result.multiplier.toFixed(2)} (${getAgencyRank(streak)})`],
      ['Total Score', `${result.totalScore}`],
      ['Credits Earned', `+${result.creditsEarned} CR`],
    ];

    this.resultGrid.innerHTML = rows
      .map(
        ([k, v]) =>
          `<span style="color:#94a3b8">${k}</span><span style="font-weight:700;text-align:right">${v}</span>`,
      )
      .join('');

    this.resultTip.textContent = result.tip;
    this.setScreen('result');
  }
}
