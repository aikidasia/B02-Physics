import { FerryTelemetry, GameScreen, LevelConfig, UpgradeKey, UpgradeState } from './types';
import { LEVELS, UPGRADE_CATALOG } from './levels';

export interface UICallbacks {
  onStartGame: () => void;
  onRetryCrossing: () => void;
  onNextCrossing: () => void;
  onOpenShopFromFail: () => void;
  onPurchaseUpgrade: (key: UpgradeKey) => void;
  onToggleMute: () => void;
  onToggleThrottle: () => void;
}

export class GameUI {
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private hudLevel = document.getElementById('hud-level')!;
  private hudGold = document.getElementById('hud-gold')!;
  private hudScore = document.getElementById('hud-score')!;

  private fuelGaugeWrap = document.getElementById('fuel-gauge-wrap')!;
  private fuelArc = document.getElementById('fuel-arc')!;
  private fuelNeedle = document.getElementById('fuel-needle')!;
  private fuelPctText = document.getElementById('fuel-pct-text')!;
  private fuelLowBadge = document.getElementById('fuel-low-badge')!;

  private vecBoatVal = document.getElementById('vec-boat-val')!;
  private vecCurrVal = document.getElementById('vec-curr-val')!;
  private vecResVal = document.getElementById('vec-res-val')!;
  private vecHdgVal = document.getElementById('vec-hdg-val')!;

  private hintText = document.getElementById('hint-text')!;
  private throttleBtn = document.getElementById('throttle-btn') as HTMLButtonElement;
  private muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
  private retryBtn = document.getElementById('btn-retry') as HTMLButtonElement;

  private titleOverlay = document.getElementById('title-overlay')!;
  private startBtn = document.getElementById('btn-start') as HTMLButtonElement;

  private shopOverlay = document.getElementById('shop-overlay')!;
  private shopHeading = document.getElementById('shop-heading')!;
  private shopSub = document.getElementById('shop-sub')!;
  private shopReward = document.getElementById('shop-reward')!;
  private shopFuel = document.getElementById('shop-fuel')!;
  private shopGold = document.getElementById('shop-gold')!;
  private shopGrid = document.getElementById('shop-grid')!;
  private nextLevelBtn = document.getElementById('btn-next-level') as HTMLButtonElement;

  private failOverlay = document.getElementById('fail-overlay')!;
  private failHeading = document.getElementById('fail-heading')!;
  private failReason = document.getElementById('fail-reason')!;
  private failLevel = document.getElementById('fail-level')!;
  private failScore = document.getElementById('fail-score')!;
  private failRetryBtn = document.getElementById('btn-fail-retry') as HTMLButtonElement;
  private failShopBtn = document.getElementById('btn-fail-shop') as HTMLButtonElement;

  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    this.hintText.textContent = isTouch
      ? 'Drag on River to Aim & Steer'
      : 'A/D Steer · W/S Throttle · Drag to Aim';

    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!this.startBtn.disabled) this.callbacks.onStartGame();
    });
    this.titleOverlay.addEventListener('click', () => {
      if (!this.startBtn.disabled) this.callbacks.onStartGame();
    });
    this.retryBtn.addEventListener('click', () => this.callbacks.onRetryCrossing());
    this.failRetryBtn.addEventListener('click', () => this.callbacks.onRetryCrossing());
    this.failShopBtn.addEventListener('click', () => this.callbacks.onOpenShopFromFail());
    this.nextLevelBtn.addEventListener('click', () => this.callbacks.onNextCrossing());
    this.muteBtn.addEventListener('click', () => this.callbacks.onToggleMute());
    this.throttleBtn.addEventListener('click', () => this.callbacks.onToggleThrottle());
  }

  public setReadyToPlay(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Start Crossing';
  }

  public setMutedIcon(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
  }

  public setScreen(screen: GameScreen): void {
    this.titleOverlay.classList.toggle('visible', screen === 'title');
    this.shopOverlay.classList.toggle('visible', screen === 'shop' || screen === 'victory');
    this.failOverlay.classList.toggle('visible', screen === 'gameover');

    const showHud = screen === 'playing';
    this.hudTop.classList.toggle('visible', showHud);
    this.hudBottom.classList.toggle('visible', showHud);
  }

  public updateHudHeader(levelIndex: number, level: LevelConfig, gold: number, score: number): void {
    this.hudLevel.textContent = `${levelIndex + 1}/${LEVELS.length} · ${level.name}`;
    this.hudGold.textContent = `${gold}`;
    this.hudScore.textContent = `${score}`;
  }

  public updateTelemetry(t: FerryTelemetry): void {
    const pct = Math.max(0, Math.min(1, t.fuel / Math.max(1, t.maxFuel)));
    const pctInt = Math.round(pct * 100);
    const lowFuel = pct <= 0.25;

    // Arc length is ~198 SVG units
    const arcLen = 198;
    this.fuelArc.setAttribute('stroke-dashoffset', `${(1 - pct) * arcLen}`);
    this.fuelArc.setAttribute('stroke', lowFuel ? '#ff5747' : pct <= 0.5 ? '#f5a938' : '#f0c854');

    // Needle sweeps from -125 deg (empty) to +125 deg (full)
    const needleDeg = -125 + pct * 250;
    this.fuelNeedle.setAttribute('transform', `rotate(${needleDeg.toFixed(1)} 60 60)`);
    this.fuelPctText.textContent = `${pctInt}%`;
    this.fuelLowBadge.textContent = lowFuel ? 'LOW FUEL!' : 'STEAM';
    this.fuelGaugeWrap.classList.toggle('low-fuel', lowFuel);

    this.vecBoatVal.textContent = `${Math.round(t.boatSpeed)}`;
    this.vecCurrVal.textContent = `${Math.round(t.currentSpeed)}`;
    this.vecResVal.textContent = `${Math.round(t.resultantSpeed)}`;
    const hdgSign = t.headingDeg > 0 ? '+' : '';
    this.vecHdgVal.textContent = `${hdgSign}${Math.round(t.headingDeg)}°`;

    const pctThrottle = Math.round(t.throttle * 100);
    this.throttleBtn.textContent = pctThrottle > 10 ? `STEAM ${pctThrottle}%` : 'FULL STEAM';
  }

  public showShop(params: {
    isVictory: boolean;
    heading: string;
    subtitle: string;
    rewardGold: number;
    fuelPct: number;
    totalGold: number;
    upgrades: UpgradeState;
    nextButtonLabel: string;
  }): void {
    this.shopHeading.textContent = params.heading;
    this.shopSub.textContent = params.subtitle;
    this.shopReward.textContent = params.rewardGold > 0 ? `+${params.rewardGold} Gold` : 'Drydock';
    this.shopFuel.textContent = `${params.fuelPct}%`;
    this.shopGold.textContent = `${params.totalGold} Gold`;
    this.nextLevelBtn.textContent = params.nextButtonLabel;

    this.renderShopCards(params.totalGold, params.upgrades);
    this.setScreen(params.isVictory ? 'victory' : 'shop');
  }

  public renderShopCards(totalGold: number, upgrades: UpgradeState): void {
    this.shopGold.textContent = `${totalGold} Gold`;
    this.shopGrid.innerHTML = '';

    for (const spec of UPGRADE_CATALOG) {
      const tier = upgrades[spec.key];
      const maxed = tier >= spec.maxTier;
      const cost = maxed ? 0 : spec.costs[tier];
      const canAfford = !maxed && totalGold >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-card';

      const pips = Array.from({ length: spec.maxTier }, (_, i) =>
        `<span class="tier-pip ${i < tier ? 'filled' : ''}"></span>`
      ).join('');

      card.innerHTML = `
        <div>
          <h3 class="upgrade-title">${spec.title}</h3>
          <p class="upgrade-desc">${spec.desc}</p>
        </div>
        <div>
          <div class="tier-pips">${pips}</div>
          <p class="upgrade-desc" style="margin-top:6px;color:#ffe59c;">Current: ${spec.statLabel(tier)}</p>
        </div>
      `;

      const btn = document.createElement('button');
      btn.className = 'brass-btn upgrade-btn';
      btn.textContent = maxed ? 'MAXED' : `Tune · ${cost}g`;
      btn.disabled = !canAfford;
      btn.addEventListener('click', () => this.callbacks.onPurchaseUpgrade(spec.key));

      card.appendChild(btn);
      this.shopGrid.appendChild(card);
    }
  }

  public showFailure(heading: string, reason: string, levelIndex: number, score: number): void {
    this.failHeading.textContent = heading;
    this.failReason.textContent = reason;
    this.failLevel.textContent = `${levelIndex + 1}/${LEVELS.length}`;
    this.failScore.textContent = `${score}`;
    this.setScreen('gameover');
  }
}
