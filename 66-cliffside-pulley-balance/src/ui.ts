import { LEVELS, WINCH_TIERS } from './levels';
import { FbdDisplayMode, LevelConfig, PhysicsSnapshot, SimPhase } from './types';

export interface UiHandlers {
  onStart: () => void;
  onAdjustMc: (delta: number) => void;
  onSetMc: (kg: number) => void;
  onAdjustAngle: (delta: number) => void;
  onSetAngle: (deg: number) => void;
  onReleaseBrake: () => void;
  onResetAttempt: () => void;
  onToggleFbd: () => void;
  onToggleMute: () => void;
  onOpenShop: () => void;
  onBuyWinch: (tier: number) => void;
  onNextLevel: () => void;
  onReplayAll: () => void;
}

export class GameUI {
  private titleScreen = document.getElementById('title-screen')!;
  private uiLayer = document.getElementById('ui-layer')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private hudLevelNum = document.getElementById('hud-level-num')!;
  private hudLevelName = document.getElementById('hud-level-name')!;
  private hudTrackBadge = document.getElementById('hud-track-badge')!;
  private hudSlabMass = document.getElementById('hud-slab-mass')!;
  private hudNetForce = document.getElementById('hud-net-force')!;
  private hudWinchTier = document.getElementById('hud-winch-tier')!;
  private hudCredits = document.getElementById('hud-credits')!;

  private btnFbdToggle = document.getElementById('btn-fbd-toggle') as HTMLButtonElement;
  private btnShop = document.getElementById('btn-shop') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private ctrlMcVal = document.getElementById('ctrl-mc-val')!;
  private sliderMc = document.getElementById('slider-mc') as HTMLInputElement;
  private btnMcM50 = document.getElementById('btn-mc-m50') as HTMLButtonElement;
  private btnMcM10 = document.getElementById('btn-mc-m10') as HTMLButtonElement;
  private btnMcP10 = document.getElementById('btn-mc-p10') as HTMLButtonElement;
  private btnMcP50 = document.getElementById('btn-mc-p50') as HTMLButtonElement;

  private ctrlAngleVal = document.getElementById('ctrl-angle-val')!;
  private sliderAngle = document.getElementById('slider-angle') as HTMLInputElement;
  private btnAngM = document.getElementById('btn-ang-m') as HTMLButtonElement;
  private btnAngP = document.getElementById('btn-ang-p') as HTMLButtonElement;

  private ctrlTensionVal = document.getElementById('ctrl-tension-val')!;
  private tensionBarFill = document.getElementById('tension-bar-fill')!;
  private ctrlAccelPreview = document.getElementById('ctrl-accel-preview')!;

  private btnRelease = document.getElementById('btn-release') as HTMLButtonElement;
  private btnReset = document.getElementById('btn-reset') as HTMLButtonElement;

  private stallToast = document.getElementById('stall-toast')!;
  private stallHideTimer: number | null = null;

  private modalBackdrop = document.getElementById('modal-backdrop')!;
  private modalTitle = document.getElementById('modal-title')!;
  private modalBody = document.getElementById('modal-body')!;
  private modalPhysics = document.getElementById('modal-physics')!;
  private modalShopGrid = document.getElementById('modal-shop-grid')!;
  private modalActions = document.getElementById('modal-actions')!;

  private handlers: UiHandlers;

  constructor(handlers: UiHandlers) {
    this.handlers = handlers;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.handlers.onStart());
    this.btnMcM50.addEventListener('click', () => this.handlers.onAdjustMc(-50));
    this.btnMcM10.addEventListener('click', () => this.handlers.onAdjustMc(-10));
    this.btnMcP10.addEventListener('click', () => this.handlers.onAdjustMc(10));
    this.btnMcP50.addEventListener('click', () => this.handlers.onAdjustMc(50));
    this.sliderMc.addEventListener('input', () => {
      this.handlers.onSetMc(Number(this.sliderMc.value));
    });

    this.btnAngM.addEventListener('click', () => this.handlers.onAdjustAngle(-2));
    this.btnAngP.addEventListener('click', () => this.handlers.onAdjustAngle(2));
    this.sliderAngle.addEventListener('input', () => {
      this.handlers.onSetAngle(Number(this.sliderAngle.value));
    });

    this.btnRelease.addEventListener('click', () => this.handlers.onReleaseBrake());
    this.btnReset.addEventListener('click', () => this.handlers.onResetAttempt());
    this.btnFbdToggle.addEventListener('click', () => this.handlers.onToggleFbd());
    this.btnShop.addEventListener('click', () => this.handlers.onOpenShop());
    this.btnMute.addEventListener('click', () => this.handlers.onToggleMute());
  }

  public showTitle(visible: boolean): void {
    this.titleScreen.classList.toggle('hidden', !visible);
    this.uiLayer.classList.toggle('hidden', visible);
  }

  public updateHud(params: {
    level: LevelConfig;
    levelIndex: number;
    winchTier: number;
    credits: number;
    snap: PhysicsSnapshot;
    phase: SimPhase;
    fbdMode: FbdDisplayMode;
    muted: boolean;
  }): void {
    const { level, levelIndex, winchTier, credits, snap, phase, fbdMode, muted } = params;
    const winch = WINCH_TIERS[winchTier] || WINCH_TIERS[0];

    this.hudLevelNum.textContent = `Level ${levelIndex + 1} / ${LEVELS.length}`;
    this.hudLevelName.textContent = level.name;

    if (level.wetLower && level.wetUpper) {
      this.hudTrackBadge.textContent = `WET μ=${level.muLower.toFixed(2)}`;
      this.hudTrackBadge.className = 'badge badge-wet';
    } else if (level.wetUpper) {
      this.hudTrackBadge.textContent = `MIXED μ=${level.muLower.toFixed(2)}→${level.muUpper.toFixed(2)}`;
      this.hudTrackBadge.className = 'badge badge-wet';
    } else {
      this.hudTrackBadge.textContent = `DRY μ=${level.muLower.toFixed(2)}`;
      this.hudTrackBadge.className = 'badge badge-dry';
    }

    this.hudSlabMass.textContent = `${level.slabMassKg} kg`;
    const netRounded = Math.round(snap.netForceN);
    this.hudNetForce.textContent = `${netRounded >= 0 ? '+' : ''}${netRounded} N`;
    this.hudNetForce.style.color =
      snap.exceedsWinch || snap.overspeed || snap.motionIntent === 'downhill'
        ? '#ff7a6e'
        : snap.safeLift
          ? '#7ef2ae'
          : '#f6c96b';

    this.hudWinchTier.textContent = `${winch.shortName} (${winch.maxTensionN} N)`;
    this.hudCredits.textContent = `${credits} Cr`;

    this.btnFbdToggle.textContent =
      fbdMode === 'values'
        ? 'FBD: Values'
        : fbdMode === 'symbols'
          ? 'FBD: Labels'
          : 'FBD: Off';
    this.btnMute.textContent = muted ? 'Audio: Off' : 'Audio: On';

    // Counterweight controls
    this.ctrlMcVal.textContent = `${snap.counterweightKg} kg`;
    this.sliderMc.max = String(Math.max(400, Math.round(level.slabMassKg * 1.25)));
    this.sliderMc.value = String(snap.counterweightKg);

    const editable = phase === 'ready' || phase === 'stalled';
    this.btnMcM50.disabled = !editable;
    this.btnMcM10.disabled = !editable;
    this.btnMcP10.disabled = !editable;
    this.btnMcP50.disabled = !editable;
    this.sliderMc.disabled = !editable;

    // Angle controls
    this.ctrlAngleVal.textContent = level.angleAdjustable
      ? `${snap.angleDeg}°`
      : `${snap.angleDeg}° (Fixed)`;
    this.sliderAngle.min = String(level.minAngleDeg);
    this.sliderAngle.max = String(level.maxAngleDeg);
    this.sliderAngle.value = String(snap.angleDeg);
    const angleEditable = editable && level.angleAdjustable;
    this.btnAngM.disabled = !angleEditable;
    this.btnAngP.disabled = !angleEditable;
    this.sliderAngle.disabled = !angleEditable;

    // Tension meter
    const tRounded = Math.round(snap.tensionN);
    this.ctrlTensionVal.textContent = `${tRounded} / ${winch.maxTensionN} N`;
    const pct = Math.min(100, (snap.tensionN / winch.maxTensionN) * 100);
    this.tensionBarFill.style.width = `${pct.toFixed(1)}%`;
    this.tensionBarFill.style.background =
      snap.exceedsWinch
        ? '#e84b3c'
        : pct > 82
          ? '#ffae34'
          : '#4cc978';

    // Acceleration preview
    if (snap.exceedsWinch) {
      this.ctrlAccelPreview.textContent = 'WARNING: Exceeds Winch Limit!';
      this.ctrlAccelPreview.style.color = '#ff7a6e';
    } else if (snap.motionIntent === 'static') {
      this.ctrlAccelPreview.textContent = 'Static Equilibrium (a = 0.00 m/s²)';
      this.ctrlAccelPreview.style.color = '#f6c96b';
    } else if (snap.motionIntent === 'downhill') {
      this.ctrlAccelPreview.textContent = `Slide Risk! a = ${snap.accelMs2.toFixed(2)} m/s²`;
      this.ctrlAccelPreview.style.color = '#ff7a6e';
    } else if (snap.overspeed) {
      this.ctrlAccelPreview.textContent = `Overspeed! a = +${snap.accelMs2.toFixed(2)} m/s²`;
      this.ctrlAccelPreview.style.color = '#ffae34';
    } else {
      this.ctrlAccelPreview.textContent = `Safe Lift: a = +${snap.accelMs2.toFixed(2)} m/s²`;
      this.ctrlAccelPreview.style.color = '#7ef2ae';
    }

    this.btnRelease.disabled = !editable;
    this.btnRelease.textContent = phase === 'lifting' ? 'Lifting...' : 'Release Brake';
  }

  public showStallToast(msg: string): void {
    this.stallToast.textContent = msg;
    this.stallToast.classList.remove('hidden');
    if (this.stallHideTimer !== null) {
      window.clearTimeout(this.stallHideTimer);
    }
    this.stallHideTimer = window.setTimeout(() => {
      this.stallToast.classList.add('hidden');
      this.stallHideTimer = null;
    }, 3200);
  }

  public hideModal(): void {
    this.modalBackdrop.classList.add('hidden');
  }

  public showOutcomeModal(params: {
    outcome: 'success' | 'snapped' | 'runaway_down' | 'runaway_up';
    snap: PhysicsSnapshot;
    level: LevelConfig;
    levelIndex: number;
    winchTier: number;
    creditsEarned: number;
    precisionBonus: number;
  }): void {
    const { outcome, snap, level, levelIndex, winchTier, creditsEarned, precisionBonus } = params;
    const winch = WINCH_TIERS[winchTier] || WINCH_TIERS[0];
    const isFinalLevel = levelIndex >= LEVELS.length - 1;

    this.modalShopGrid.classList.add('hidden');
    this.modalPhysics.classList.remove('hidden');
    this.modalActions.innerHTML = '';

    if (outcome === 'success') {
      this.modalTitle.textContent = isFinalLevel
        ? 'Master Quarry Complete!'
        : `Lift Complete — ${level.name}`;
      this.modalTitle.style.color = '#7ef2ae';
      const bonusText =
        precisionBonus > 0
          ? ` (+${precisionBonus} Cr Precision Balance Bonus!)`
          : '';
      this.modalBody.textContent = isFinalLevel
        ? `The monumental ${level.slabMassKg} kg marble obelisk rests safely on the top terrace! Earned ${creditsEarned} Cr${bonusText}.`
        : `Smooth controlled ascent! The quarry bell rings as the ${level.slabMassKg} kg marble slab lands on the upper terrace. Earned ${creditsEarned} Cr${bonusText}.`;
    } else if (outcome === 'snapped') {
      this.modalTitle.textContent = 'Cable Snapped!';
      this.modalTitle.style.color = '#ff7a6e';
      this.modalBody.textContent = `Cable tension (${Math.round(snap.tensionN)} N) exceeded your ${winch.shortName} winch limit (${winch.maxTensionN} N). ${level.hint}`;
    } else if (outcome === 'runaway_down') {
      this.modalTitle.textContent = 'Runaway Downhill Slide!';
      this.modalTitle.style.color = '#ff7a6e';
      this.modalBody.textContent = `Downhill gravity (${Math.round(snap.gravityParallelN)} N) overpowered counterweight + friction, sending the slab off the cliff edge! Add more counterweight.`;
    } else {
      this.modalTitle.textContent = 'Overspeed Crash!';
      this.modalTitle.style.color = '#ffae34';
      this.modalBody.textContent = `Too much counterweight accelerated the slab at +${snap.accelMs2.toFixed(2)} m/s² (safe max ${level.maxSafeAccel.toFixed(1)} m/s²), launching it past the upper pulley! Reduce M_c.`;
    }

    this.modalPhysics.innerHTML = `
      <div>mg sin θ: <strong>${Math.round(snap.gravityParallelN)} N</strong></div>
      <div>Normal N: <strong>${Math.round(snap.normalN)} N</strong></div>
      <div>Friction f: <strong>${Math.round(Math.abs(snap.frictionN))} N</strong></div>
      <div>Tension T: <strong>${Math.round(snap.tensionN)} N</strong></div>
    `;

    if (outcome === 'success') {
      const shopBtn = document.createElement('button');
      shopBtn.className = 'btn';
      shopBtn.textContent = 'Winch Shop';
      shopBtn.onclick = () => this.handlers.onOpenShop();
      this.modalActions.appendChild(shopBtn);

      const nextBtn = document.createElement('button');
      nextBtn.className = 'btn btn-primary';
      nextBtn.textContent = isFinalLevel ? 'Play Again' : 'Next Quarry Level';
      nextBtn.onclick = () => {
        this.hideModal();
        if (isFinalLevel) {
          this.handlers.onReplayAll();
        } else {
          this.handlers.onNextLevel();
        }
      };
      this.modalActions.appendChild(nextBtn);
    } else {
      const shopBtn = document.createElement('button');
      shopBtn.className = 'btn';
      shopBtn.textContent = 'Winch Shop';
      shopBtn.onclick = () => this.handlers.onOpenShop();
      this.modalActions.appendChild(shopBtn);

      const retryBtn = document.createElement('button');
      retryBtn.className = 'btn btn-primary';
      retryBtn.textContent = 'Retry Lift';
      retryBtn.onclick = () => {
        this.hideModal();
        this.handlers.onResetAttempt();
      };
      this.modalActions.appendChild(retryBtn);
    }

    this.modalBackdrop.classList.remove('hidden');
  }

  public showShopModal(credits: number, currentTier: number): void {
    this.modalTitle.textContent = 'Alloy Winch Upgrade Shop';
    this.modalTitle.style.color = '#f6c96b';
    this.modalBody.textContent = `Available Quarry Credits: ${credits} Cr. Upgrade your steel cable & winch drum to haul heavier slabs up steeper cliffs.`;
    this.modalPhysics.classList.add('hidden');
    this.modalShopGrid.classList.remove('hidden');
    this.modalShopGrid.innerHTML = '';

    for (const tier of WINCH_TIERS) {
      const card = document.createElement('div');
      const owned = currentTier >= tier.tier;
      card.className = `shop-card${currentTier === tier.tier ? ' equipped' : ''}`;

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="shop-name">${tier.name}</div>
        <div class="shop-spec">Max Tension: ${tier.maxTensionN} N</div>
        <div style="font-size:12px;color:#cbb99a;margin-top:4px;">${tier.description}</div>
      `;
      card.appendChild(info);

      const btn = document.createElement('button');
      btn.type = 'button';
      if (owned) {
        btn.className = 'btn btn-sm';
        btn.textContent = currentTier === tier.tier ? 'Equipped' : 'Owned';
        btn.disabled = true;
      } else {
        const canAfford = credits >= tier.cost && tier.tier === currentTier + 1;
        btn.className = canAfford ? 'btn btn-primary btn-sm' : 'btn btn-sm';
        btn.textContent =
          tier.tier > currentTier + 1
            ? `Unlock Mk ${tier.tier} First`
            : `Buy (${tier.cost} Cr)`;
        btn.disabled = !canAfford;
        btn.onclick = () => this.handlers.onBuyWinch(tier.tier);
      }
      card.appendChild(btn);
      this.modalShopGrid.appendChild(card);
    }

    this.modalActions.innerHTML = '';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-primary';
    closeBtn.textContent = 'Back to Quarry';
    closeBtn.onclick = () => this.hideModal();
    this.modalActions.appendChild(closeBtn);

    this.modalBackdrop.classList.remove('hidden');
  }
}
