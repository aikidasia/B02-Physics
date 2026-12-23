import { RoverPhysicsState, RoverUpgrades, ScreenState, StageConfig } from './types';

export interface UiCallbacks {
  onStartMission: () => void;
  onThrottleChange: (dir: number) => void;
  onTiltChange: (dir: number) => void;
  onToggleGear: () => void;
  onToggleHeater: () => void;
  onToggleScan: () => void;
  onOpticsChange: (mirrorDeg: number, focalPct: number) => void;
  onToggleMute: () => void;
  onSelectUpgrade: (upgradeId: 'capacitor' | 'insulation' | 'gearbox') => void;
  onDeployNextStage: () => void;
  onRetryStage: () => void;
  onRestartAll: () => void;
}

export class CommandDeckUI {
  private cb: UiCallbacks;
  private isCoarse: boolean;

  private uiRoot = document.getElementById('ui-root')!;
  private hudTop = document.getElementById('hud-top')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private alertBanner = document.getElementById('alert-banner')!;
  private opticsPanel = document.getElementById('optics-panel')!;

  private titleOverlay = document.getElementById('title-overlay')!;
  private bayOverlay = document.getElementById('bay-overlay')!;
  private endOverlay = document.getElementById('end-overlay')!;

  private valBattery = document.getElementById('val-battery')!;
  private barBattery = document.getElementById('bar-battery')!;
  private valTemp = document.getElementById('val-temp')!;
  private barTemp = document.getElementById('bar-temp')!;
  private valPower = document.getElementById('val-power')!;
  private valSlope = document.getElementById('val-slope')!;
  private valLoad = document.getElementById('val-load')!;
  private valStage = document.getElementById('val-stage')!;
  private barProgress = document.getElementById('bar-progress')!;

  private btnRev = document.getElementById('btn-rev') as HTMLButtonElement;
  private btnFwd = document.getElementById('btn-fwd') as HTMLButtonElement;
  private btnGear = document.getElementById('btn-gear') as HTMLButtonElement;
  private btnHeater = document.getElementById('btn-heater') as HTMLButtonElement;
  private btnTiltDown = document.getElementById('btn-tilt-down') as HTMLButtonElement;
  private btnTiltUp = document.getElementById('btn-tilt-up') as HTMLButtonElement;
  private btnScan = document.getElementById('btn-scan') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private sliderMirror = document.getElementById('slider-mirror') as HTMLInputElement;
  private sliderFocal = document.getElementById('slider-focal') as HTMLInputElement;
  private valMirror = document.getElementById('val-mirror')!;
  private valFocal = document.getElementById('val-focal')!;
  private valFocus = document.getElementById('val-focus')!;
  private barScan = document.getElementById('bar-scan')!;

  private glitchTick = 0;

  constructor(cb: UiCallbacks) {
    this.cb = cb;
    this.isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.applyDeviceCopy();
    this.bindEvents();
  }

  private applyDeviceCopy(): void {
    const hint = document.getElementById('title-controls-hint');
    if (this.isCoarse) {
      if (hint) {
        hint.textContent = 'Touch Deck: Hold DRIVE/REV · Tap GEAR, HEATER, TILT, and SCAN';
      }
      const subRev = document.getElementById('sub-rev');
      const subFwd = document.getElementById('sub-fwd');
      const subGear = document.getElementById('sub-gear');
      const subTiltD = document.getElementById('sub-tilt-d');
      if (subRev) subRev.textContent = 'HOLD';
      if (subFwd) subFwd.textContent = 'HOLD';
      if (subGear) subGear.textContent = 'TAP';
      if (subTiltD) subTiltD.textContent = 'HOLD';
    }
  }

  private bindHoldButton(btn: HTMLButtonElement, onDown: () => void, onUp: () => void): void {
    const start = (e: Event) => {
      e.preventDefault();
      btn.classList.add('pressed');
      onDown();
    };
    const end = (e: Event) => {
      e.preventDefault();
      btn.classList.remove('pressed');
      onUp();
    };
    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointerleave', end);
    btn.addEventListener('pointercancel', end);
  }

  private bindEvents(): void {
    document.getElementById('btn-start')?.addEventListener('click', () => this.cb.onStartMission());
    document.getElementById('btn-deploy')?.addEventListener('click', () => this.cb.onDeployNextStage());
    document.getElementById('btn-retry-stage')?.addEventListener('click', () => this.cb.onRetryStage());
    document.getElementById('btn-restart-all')?.addEventListener('click', () => this.cb.onRestartAll());
    document.getElementById('btn-optics-close')?.addEventListener('click', () => this.cb.onToggleScan());

    this.bindHoldButton(this.btnRev, () => this.cb.onThrottleChange(-1), () => this.cb.onThrottleChange(0));
    this.bindHoldButton(this.btnFwd, () => this.cb.onThrottleChange(1), () => this.cb.onThrottleChange(0));
    this.bindHoldButton(this.btnTiltDown, () => this.cb.onTiltChange(-1), () => this.cb.onTiltChange(0));
    this.bindHoldButton(this.btnTiltUp, () => this.cb.onTiltChange(1), () => this.cb.onTiltChange(0));

    this.btnGear.addEventListener('click', () => this.cb.onToggleGear());
    this.btnHeater.addEventListener('click', () => this.cb.onToggleHeater());
    this.btnScan.addEventListener('click', () => this.cb.onToggleScan());
    this.btnMute.addEventListener('click', () => this.cb.onToggleMute());

    const syncOptics = () => {
      this.cb.onOpticsChange(parseFloat(this.sliderMirror.value), parseFloat(this.sliderFocal.value));
    };
    this.sliderMirror.addEventListener('input', syncOptics);
    this.sliderFocal.addEventListener('input', syncOptics);
  }

  public setScreen(screen: ScreenState): void {
    const playing = screen === 'playing';
    this.hudTop.classList.toggle('visible', playing);
    this.hudBottom.classList.toggle('visible', playing);
    this.titleOverlay.classList.toggle('visible', screen === 'title');
    this.bayOverlay.classList.toggle('visible', screen === 'bay');
    this.endOverlay.classList.toggle('visible', screen === 'gameover' || screen === 'victory');
    if (!playing) {
      this.opticsPanel.classList.remove('visible');
      this.alertBanner.classList.remove('visible');
      this.uiRoot.classList.remove('low-power', 'critical-power');
    }
  }

  public setMutedLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
  }

  public syncOpticsSliders(mirrorDeg: number, focalPct: number): void {
    this.sliderMirror.value = String(mirrorDeg);
    this.sliderFocal.value = String(focalPct);
  }

  public updateHud(state: RoverPhysicsState, stage: StageConfig): void {
    const battPct = Math.round((state.energyWh / state.maxEnergyWh) * 100);
    const lowPower = battPct <= 25;
    const critPower = battPct <= 12;
    this.uiRoot.classList.toggle('low-power', lowPower);
    this.uiRoot.classList.toggle('critical-power', critPower);

    // Subtle glitching digit substitution when reserve power fades
    this.glitchTick++;
    const maybeGlitch = (txt: string): string => {
      if (!lowPower) return txt;
      if ((this.glitchTick % (critPower ? 5 : 13)) === 0) {
        return txt.replace(/[0-9]/, (d) => (parseInt(d, 10) % 2 === 0 ? '?' : '#'));
      }
      return txt;
    };

    this.valBattery.textContent = maybeGlitch(`${battPct}% (${Math.round(state.energyWh)}Wh)`);
    this.valBattery.className = `mono-val ${battPct <= 20 ? 'val-danger' : battPct <= 40 ? 'val-warn' : ''}`;
    this.barBattery.style.width = `${Math.max(0, Math.min(100, battPct))}%`;
    this.barBattery.style.background =
      battPct <= 20 ? '#ff4757' : battPct <= 40 ? '#ffaa33' : '#38e8ff';

    const tempStr = `${state.coreTempC >= 0 ? '+' : ''}${Math.round(state.coreTempC)}°C`;
    this.valTemp.textContent = maybeGlitch(tempStr);
    this.valTemp.className = `mono-val ${
      state.coreTempC <= -32 ? 'val-danger' : state.coreTempC <= -15 ? 'val-warn' : 'val-ok'
    }`;
    const tempNorm = Math.max(0, Math.min(100, ((state.coreTempC + 50) / 80) * 100));
    this.barTemp.style.width = `${tempNorm}%`;
    this.barTemp.style.background =
      state.coreTempC <= -32 ? '#ff4757' : state.coreTempC <= -15 ? '#ffaa33' : '#3ae374';

    const netSign = state.netWatts >= 0 ? '+' : '';
    this.valPower.textContent = maybeGlitch(
      `${Math.round(state.solarWatts)}W / ${netSign}${Math.round(state.netWatts)}W`
    );
    this.valPower.className = `mono-val ${state.netWatts < -35 ? 'val-warn' : state.netWatts > 10 ? 'val-ok' : ''}`;

    this.valSlope.textContent = maybeGlitch(`${state.slopeDeg >= 0 ? '+' : ''}${state.slopeDeg.toFixed(1)}°`);
    this.valSlope.className = `mono-val ${Math.abs(state.slopeDeg) > 17 ? 'val-warn' : ''}`;

    const windTxt = stage.windShearMax > 0 ? ` · ${Math.round(state.windSpeedMs)}m/s` : '';
    this.valLoad.textContent = maybeGlitch(`${state.massKg}kg${windTxt}`);
    this.valLoad.className = `mono-val ${state.windForceN > 130 ? 'val-warn' : ''}`;

    this.valStage.textContent = stage.shortName;
    const prog = Math.max(
      0,
      Math.min(100, ((state.x - stage.startX) / (stage.sampleRockX - 100 - stage.startX)) * 100)
    );
    this.barProgress.style.width = `${prog}%`;

    // Command Deck Button States
    this.btnGear.innerHTML =
      state.gear === 'low'
        ? `LOW TORQUE<span class="sub">2.2× (${this.isCoarse ? 'TAP' : 'SHIFT'})</span>`
        : `HIGH SPEED<span class="sub">1.0× (${this.isCoarse ? 'TAP' : 'SHIFT'})</span>`;
    this.btnGear.classList.toggle('active-amber', state.gear === 'low');

    this.btnHeater.innerHTML = state.thermalFaultActive
      ? `HEATER<span class="sub">FAULT!</span>`
      : `HEATER<span class="sub">${state.heaterOn ? 'ON 54W' : 'OFF'} (${this.isCoarse ? 'TAP' : 'H'})</span>`;
    this.btnHeater.classList.toggle('active-amber', state.heaterOn && !state.thermalFaultActive);

    const tiltTxt = `${state.tiltDeg >= 0 ? '+' : ''}${Math.round(state.tiltDeg)}°`;
    this.btnTiltUp.innerHTML = `TILT +<span class="sub">${tiltTxt} (${this.isCoarse ? 'HOLD' : 'E'})</span>`;
    this.btnTiltDown.classList.toggle('active', state.tiltDeg < -8);
    this.btnTiltUp.classList.toggle('active', state.tiltDeg > 8);

    this.btnScan.disabled = !state.nearSampleRock;
    this.btnScan.classList.toggle('active-ok', state.nearSampleRock);
    this.btnScan.innerHTML = state.optics.active
      ? `SCANNING<span class="sub">${Math.round(state.optics.scanProgressPct)}%</span>`
      : state.nearSampleRock
      ? `SCAN READY<span class="sub">${this.isCoarse ? 'TAP' : 'PRESS F'}</span>`
      : `SCAN<span class="sub">APPROACH</span>`;

    // Optics Panel
    this.opticsPanel.classList.toggle('visible', state.optics.active);
    if (state.optics.active) {
      this.valMirror.textContent = `${state.optics.mirrorDeg.toFixed(1)}°`;
      this.valFocal.textContent = `${Math.round(state.optics.focalPct)}%`;
      this.valFocus.textContent = `${state.optics.convergencePct}%`;
      this.valFocus.className = `mono-val ${
        state.optics.convergencePct >= 88 ? 'val-ok' : state.optics.convergencePct >= 60 ? 'val-warn' : ''
      }`;
      this.barScan.style.width = `${state.optics.scanProgressPct}%`;
    }

    // Contextual Alert Banner
    let alertText = '';
    let alertClass = '';
    if (state.thermalFaultActive) {
      alertText = `⚠ HEATER RELAY FAULT! HOLD TILT - (Q) TO CATCH DAWN RAYS · ALIGN ${state.solarAlignPct}% · REBOOT ${Math.round(state.thermalFaultCharge)}%`;
      alertClass = 'danger';
    } else if (state.coreTempC <= -30) {
      alertText = `⚠ FREEZING CORE (${Math.round(state.coreTempC)}°C) — ACTIVATE THERMAL HEATER (H)!`;
      alertClass = 'danger';
    } else if (battPct <= 22) {
      alertText = `⚠ LOW POWER RESERVE (${battPct}%) — REDUCE DRAW OR ALIGN SOLAR ARRAY`;
      alertClass = 'danger';
    } else if (state.nearSampleRock && !state.optics.active) {
      alertText = `◆ TARGET MINERAL ROCK IN RANGE — ACTIVATE LASER SPECTROMETER (${this.isCoarse ? 'TAP SCAN' : 'PRESS F'})`;
      alertClass = 'info';
    } else if (stage.windShearMax > 0 && state.windForceN > 135 && state.gear === 'high') {
      alertText = `⚠ HIGH-ALTITUDE WIND SHEAR (${Math.round(state.windSpeedMs)} m/s) — ENGAGE LOW TORQUE GEAR`;
      alertClass = '';
    } else if (state.slopeDeg > 17 && state.gear === 'high') {
      alertText = `▲ STEEP SLOPE (+${state.slopeDeg.toFixed(0)}°) — SWITCH TO LOW GEAR FOR HIGHER TORQUE`;
      alertClass = '';
    }

    if (alertText) {
      this.alertBanner.textContent = alertText;
      this.alertBanner.className = `holo-panel visible ${alertClass}`;
    } else {
      this.alertBanner.className = 'holo-panel';
    }
  }

  public showEngineeringBay(
    completedStageIndex: number,
    score: number,
    state: RoverPhysicsState,
    upgrades: RoverUpgrades
  ): void {
    const nextStageNum = completedStageIndex + 2;
    const title = document.getElementById('bay-title');
    const scoreEl = document.getElementById('bay-score');
    const statsEl = document.getElementById('bay-stats');
    const upEl = document.getElementById('bay-upgrades');
    const deployBtn = document.getElementById('btn-deploy');

    if (title) title.textContent = `Stage ${completedStageIndex + 1} Complete — Engineering Bay`;
    if (scoreEl) scoreEl.textContent = `SCORE: ${score}`;
    if (statsEl) {
      statsEl.innerHTML = `
        <span>Battery Left: ${Math.round((state.energyWh / state.maxEnergyWh) * 100)}%</span>
        <span>Core Temp: ${Math.round(state.coreTempC)}°C</span>
        <span>Rover Mass: ${state.massKg} kg</span>
        <span>Capacity: ${state.maxEnergyWh} Wh</span>
      `;
    }
    if (deployBtn) deployBtn.textContent = `Deploy Stage ${nextStageNum}`;

    if (upEl) {
      upEl.innerHTML = '';
      const cards: Array<{
        id: 'capacitor' | 'insulation' | 'gearbox';
        title: string;
        desc: string;
        tradeoff: string;
        selected: boolean;
      }> = [
        {
          id: 'capacitor',
          title: `Supercapacitor Bank (Tier ${upgrades.capacitorTier}/2)`,
          desc: 'High-capacity graphene capacitors store extra solar charge for freezing Martian nights.',
          tradeoff: '+65 Wh Capacity  |  +35 kg Mass (Higher mg sin θ)',
          selected: upgrades.capacitorTier > completedStageIndex,
        },
        {
          id: 'insulation',
          title: 'Aerogel Thermal Shielding',
          desc: 'Cuts radiative heat loss by 35% during −88°C crater basin nights.',
          tradeoff: '−35% Heat Loss  |  Zero Added Mass',
          selected: upgrades.thermalInsulation,
        },
        {
          id: 'gearbox',
          title: 'Planetary Torque Gearbox',
          desc: 'Boosts wheel drive torque by +18% for steep crater ridges, boulders, and wind shear.',
          tradeoff: '+18% Wheel Torque  |  Ideal for Stage 3',
          selected: upgrades.torqueGearbox,
        },
      ];

      for (const c of cards) {
        const btn = document.createElement('button');
        btn.className = `upgrade-opt ${c.selected ? 'selected' : ''}`;
        btn.innerHTML = `
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <span class="tradeoff-tag">${c.tradeoff}</span>
        `;
        btn.addEventListener('click', () => this.cb.onSelectUpgrade(c.id));
        upEl.appendChild(btn);
      }
    }
  }

  public showEndScreen(
    victory: boolean,
    score: number,
    stageIndex: number,
    failReason: string,
    upgrades: RoverUpgrades
  ): void {
    const eyebrow = document.getElementById('end-eyebrow');
    const title = document.getElementById('end-title');
    const desc = document.getElementById('end-desc');
    const stats = document.getElementById('end-stats');
    const retryBtn = document.getElementById('btn-retry-stage') as HTMLButtonElement | null;

    if (victory) {
      if (eyebrow) eyebrow.textContent = '3-Stage Crater Capstone Accomplished';
      if (title) title.textContent = 'Mission Success';
      if (desc) {
        desc.textContent =
          'All three Martian geological specimens analyzed! Your rover mastered coupled slope torque, solar budgeting, freezing night survival, and optical laser spectrometry.';
      }
      if (retryBtn) retryBtn.style.display = 'none';
    } else {
      if (eyebrow) eyebrow.textContent = `Stage ${stageIndex + 1} Telemetry Lost`;
      if (title) title.textContent = 'Mission Failed';
      if (desc) desc.textContent = failReason;
      if (retryBtn) {
        retryBtn.style.display = 'inline-block';
        retryBtn.textContent = `Retry Stage ${stageIndex + 1}`;
      }
    }

    if (stats) {
      stats.innerHTML = `
        <span>Mission Score: ${score}</span>
        <span>Sector Reached: Stage ${stageIndex + 1} / 3</span>
        <span>Capacitors: Tier ${upgrades.capacitorTier}</span>
      `;
    }
  }
}
