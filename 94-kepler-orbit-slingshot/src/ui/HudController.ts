import { BurnDirection, gameEvents } from '../events';
import { getUpgradeCost, UPGRADE_CATALOG } from '../data/missions';
import { soundManager } from '../audio/SoundManager';
import { SaveData, TelemetrySnapshot } from '../types';

export class HudController {
  private uiLayer = document.getElementById('ui-layer')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private debriefOverlay = document.getElementById('debrief-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private helpOverlay = document.getElementById('help-overlay')!;

  private missionKicker = document.getElementById('hud-mission-kicker')!;
  private missionTitle = document.getElementById('hud-mission-title')!;
  private moonBadges = document.getElementById('hud-moon-badges')!;
  private flareBanner = document.getElementById('flare-banner')!;
  private flareBannerText = document.getElementById('flare-banner-text')!;

  private fuelPct = document.getElementById('hud-fuel-pct')!;
  private fuelBar = document.getElementById('hud-fuel-bar')!;
  private peVal = document.getElementById('hud-pe')!;
  private apVal = document.getElementById('hud-ap')!;
  private periodVal = document.getElementById('hud-period')!;
  private sweepVal = document.getElementById('hud-sweep')!;
  private burnCostLabel = document.getElementById('hud-burn-cost')!;
  private controlHint = document.getElementById('hud-control-hint')!;

  private btnMute = document.getElementById('btn-mute')!;
  private warpButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.warp-btn'));
  private burnButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.burn-btn'));

  private debriefKicker = document.getElementById('debrief-kicker')!;
  private debriefTitle = document.getElementById('debrief-title')!;
  private debriefStats = document.getElementById('debrief-stats')!;
  private debriefCredits = document.getElementById('debrief-credits')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnNextMission = document.getElementById('btn-next-mission') as HTMLButtonElement;

  private gameoverTitle = document.getElementById('gameover-title')!;
  private gameoverReason = document.getElementById('gameover-reason')!;

  private lastMoonKey = '';
  private currentSave: SaveData | null = null;
  private started = false;

  constructor() {
    this.updateDeviceCopy();
    this.bindDomEvents();
    this.bindGameEvents();
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    this.controlHint.textContent = isCoarse
      ? 'Drag on chart to plot Δv burn • Tap burn pad for quick impulse'
      : 'Drag on chart to plot Δv burn • 1/2/3 Warp • Space Pause • R Reset';
  }

  private bindDomEvents(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    const triggerStart = () => {
      if (this.started) return;
      this.started = true;
      soundManager.unlockAndStartBgm();
      soundManager.play('ui_click');
      this.titleOverlay.classList.remove('visible');
      this.uiLayer.style.display = 'flex';
      gameEvents.emit('ui:start');
    };

    startBtn.addEventListener('click', triggerStart);

    // Allow tapping anywhere on title backdrop on touch/mobile or pressing Enter/Space
    this.titleOverlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.titleOverlay) {
        triggerStart();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (!this.started && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        triggerStart();
      }
    });

    // Warp buttons
    this.warpButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        soundManager.unlockAndStartBgm();
        soundManager.play('ui_click');
        const warp = Number(btn.dataset.warp ?? 1);
        gameEvents.emit('ui:warp', warp);
      });
    });

    // Quick burn buttons with hover preview
    this.burnButtons.forEach((btn) => {
      const dir = btn.dataset.burn as BurnDirection;
      btn.addEventListener('pointerenter', () => {
        gameEvents.emit('ui:quickBurnPreview', dir);
      });
      btn.addEventListener('pointerleave', () => {
        gameEvents.emit('ui:quickBurnPreview', null);
      });
      btn.addEventListener('click', () => {
        soundManager.unlockAndStartBgm();
        gameEvents.emit('ui:quickBurn', dir);
      });
    });

    // Top-right utilities
    document.getElementById('btn-reset')!.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('ui_click');
      this.gameoverOverlay.classList.remove('visible');
      this.debriefOverlay.classList.remove('visible');
      gameEvents.emit('ui:reset');
    });

    this.btnMute.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      gameEvents.emit('ui:toggleMute');
    });

    document.getElementById('btn-help')!.addEventListener('click', () => {
      soundManager.unlockAndStartBgm();
      soundManager.play('ui_click');
      this.helpOverlay.classList.add('visible');
      gameEvents.emit('ui:pauseToggle', true);
    });

    document.getElementById('btn-close-help')!.addEventListener('click', () => {
      soundManager.play('ui_click');
      this.helpOverlay.classList.remove('visible');
      gameEvents.emit('ui:pauseToggle', false);
    });

    // Debrief / GameOver buttons
    this.btnNextMission.addEventListener('click', () => {
      soundManager.play('ui_click');
      this.debriefOverlay.classList.remove('visible');
      gameEvents.emit('ui:nextMission');
    });

    document.getElementById('btn-replay-mission')!.addEventListener('click', () => {
      soundManager.play('ui_click');
      this.debriefOverlay.classList.remove('visible');
      gameEvents.emit('ui:replayMission');
    });

    document.getElementById('btn-retry-mission')!.addEventListener('click', () => {
      soundManager.play('ui_click');
      this.gameoverOverlay.classList.remove('visible');
      gameEvents.emit('ui:reset');
    });
  }

  private bindGameEvents(): void {
    gameEvents.on('telemetry:update', (snap) => this.renderTelemetry(snap));

    gameEvents.on('save:updated', (save) => {
      this.currentSave = save;
      this.btnMute.textContent = save.muted ? 'SFX OFF' : 'SFX ON';
      if (this.debriefOverlay.classList.contains('visible')) {
        this.renderUpgrades(save);
      }
    });

    gameEvents.on('mission:complete', (payload) => {
      this.currentSave = payload.save;
      this.debriefKicker.textContent = payload.isFinalMission
        ? 'ALL SECTORS SURVEYED'
        : `MISSION 0${payload.missionIndex + 1} CLEARED`;
      this.debriefTitle.textContent = payload.missionTitle;
      this.debriefStats.innerHTML = `
        <span>Fuel Left: <strong>${Math.round(payload.fuelRemainingPct)}%</strong></span>
        <span>Mission Score: <strong>+${payload.scoreEarned}</strong></span>
        <span>Credits Earned: <strong>+${payload.creditsEarned}</strong></span>
      `;
      this.btnNextMission.textContent = payload.isFinalMission ? 'NEW CAMPAIGN' : 'NEXT MISSION';
      this.renderUpgrades(payload.save);
      this.debriefOverlay.classList.add('visible');
    });

    gameEvents.on('mission:failed', (payload) => {
      this.gameoverTitle.textContent = payload.title;
      this.gameoverReason.textContent = payload.reason;
      this.gameoverOverlay.classList.add('visible');
    });
  }

  private renderTelemetry(snap: TelemetrySnapshot): void {
    this.missionKicker.textContent = snap.missionCode;
    this.missionTitle.textContent = snap.missionTitle;

    const moonKey = snap.moons.map((m) => `${m.id}:${m.photographed ? 1 : 0}`).join('|');
    if (moonKey !== this.lastMoonKey) {
      this.lastMoonKey = moonKey;
      this.moonBadges.innerHTML = snap.moons
        .map(
          (m) => `
          <span class="moon-badge ${m.photographed ? 'captured' : ''}">
            <span class="dot"></span>
            <span>${m.name} ${m.photographed ? '✓' : ''}</span>
          </span>`
        )
        .join('');
    }

    const pct = Math.max(0, Math.min(100, (snap.fuel / Math.max(snap.maxFuel, 1)) * 100));
    this.fuelPct.textContent = `${Math.round(pct)}%`;
    this.fuelBar.style.width = `${pct.toFixed(1)}%`;
    this.fuelBar.classList.toggle('low', pct < 22);

    const el = snap.elements;
    this.peVal.textContent = Number.isFinite(el.periapsis) ? `${Math.round(el.periapsis)} km` : 'ESC';
    this.apVal.textContent = el.isBound && Number.isFinite(el.apoapsis) ? `${Math.round(el.apoapsis)} km` : 'ESC';
    this.periodVal.textContent = el.isBound && Number.isFinite(el.period) ? `${el.period.toFixed(1)} s` : 'UNBOUND';
    this.sweepVal.textContent = `${(el.sweepRate / 1000).toFixed(1)}k`;
    this.burnCostLabel.textContent = `-${snap.quickBurnFuelCostPct.toFixed(0)}%`;

    this.warpButtons.forEach((btn) => {
      const w = Number(btn.dataset.warp ?? 1);
      btn.classList.toggle('active', w === snap.timeWarp);
    });

    if (snap.flarePhase === 'warning') {
      this.flareBanner.classList.add('visible');
      this.flareBannerText.textContent = `SOLAR FLARE IN ${snap.flareCountdown.toFixed(1)}s`;
    } else if (snap.flarePhase === 'active') {
      this.flareBanner.classList.add('visible');
      this.flareBannerText.textContent = 'SOLAR FLARE GUST ACTIVE!';
    } else {
      this.flareBanner.classList.remove('visible');
    }
  }

  private renderUpgrades(save: SaveData): void {
    this.debriefCredits.textContent = `${save.credits}`;
    this.upgradeGrid.innerHTML = '';

    for (const item of UPGRADE_CATALOG) {
      const lvl = save.upgrades[item.key];
      const maxed = lvl >= item.maxLevel;
      const cost = getUpgradeCost(item, lvl);
      const canAfford = !maxed && save.credits >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';
      card.innerHTML = `
        <div>
          <div class="upgrade-name">${item.name}</div>
          <div class="upgrade-lvl">Tier ${lvl} / ${item.maxLevel}</div>
          <div class="upgrade-desc">${item.desc}</div>
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = 'upgrade-buy-btn';
      btn.disabled = !canAfford;
      btn.textContent = maxed ? 'MAX TIER' : `EQUIP (${cost} CR)`;
      btn.addEventListener('click', () => {
        soundManager.play('ui_click');
        gameEvents.emit('ui:buyUpgrade', item.key);
      });

      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }
  }
}
