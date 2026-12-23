import type { ExoplanetSpec, GameScreen, InputState, PhysicsState, UpgradeLevels } from './types.js';

export interface UpgradeChoice {
  key: 'gyro' | 'actuators' | 'shield' | 'repair';
  name: string;
  desc: string;
  cost: number;
  levelLabel: string;
  canAfford: boolean;
  maxed: boolean;
}

export interface UiCallbacks {
  onStart: () => void;
  onToggleMute: () => void;
  onSpectraCapture: (tunerValue: number) => void;
  onBuyUpgrade: (key: 'gyro' | 'actuators' | 'shield' | 'repair') => void;
  onNextSector: () => void;
  onRestart: () => void;
}

export class GameUI {
  private titleScreen = document.getElementById('title-screen')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private uiRoot = document.getElementById('ui-root')!;
  private glareVignette = document.getElementById('glare-vignette')!;

  private hudSector = document.getElementById('hud-sector')!;
  private hudCataloged = document.getElementById('hud-cataloged')!;
  private hudRp = document.getElementById('hud-rp')!;
  private hudHullBars = document.getElementById('hud-hull-bars')!;
  private targetName = document.getElementById('target-name')!;
  private targetSub = document.getElementById('target-sub')!;
  private lockFill = document.getElementById('lock-fill')!;
  private alertPill = document.getElementById('alert-pill')!;

  private teleL = document.getElementById('tele-l')!;
  private teleI = document.getElementById('tele-i')!;
  private teleW = document.getElementById('tele-w')!;
  private teleRpm = document.getElementById('tele-rpm')!;
  private wingBar = document.getElementById('wing-bar')!;
  private teleWingPct = document.getElementById('tele-wing-pct')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  // Spectra mini-game elements
  private spectraModal = document.getElementById('spectra-modal')!;
  private spectraPlanetTitle = document.getElementById('spectra-planet-title')!;
  private spectraPrompt = document.getElementById('spectra-prompt')!;
  private spectraCanvas = document.getElementById('spectra-canvas') as HTMLCanvasElement;
  private spectraCtx = this.spectraCanvas.getContext('2d')!;
  private spectraSlider = document.getElementById('spectra-slider') as HTMLInputElement;
  private btnSpectraCapture = document.getElementById('btn-spectra-capture') as HTMLButtonElement;
  private spectraChems = document.getElementById('spectra-chems')!;

  // Upgrade & Game Over modals
  private upgradeModal = document.getElementById('upgrade-modal')!;
  private upgradeTitle = document.getElementById('upgrade-title')!;
  private upgradeRp = document.getElementById('upgrade-rp')!;
  private upgradeGrid = document.getElementById('upgrade-grid')!;
  private btnNextSector = document.getElementById('btn-next-sector') as HTMLButtonElement;

  private gameoverModal = document.getElementById('gameover-modal')!;
  private gameoverScore = document.getElementById('gameover-score')!;
  private gameoverSummary = document.getElementById('gameover-summary')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private spectraTuner = 0.5;
  private spectraFlash = 0; // >0 green hit, <0 red miss
  private callbacks: UiCallbacks;

  constructor(callbacks: UiCallbacks, input: InputState) {
    this.callbacks = callbacks;

    // Device-aware legend text
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      const legend = document.getElementById('title-controls-legend');
      if (legend) {
        legend.innerHTML = '<span><b>HOLD WHEEL</b> Spin Flywheel</span><span><em>RETRACT / EXTEND</em> Shift Inertia</span><span><b>BRAKE</b> Stabilize</span>';
      }
      this.btnSpectraCapture.textContent = 'CAPTURE BAND';
    }

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.dataset.gate === 'ready') {
        callbacks.onStart();
      }
    });
    this.titleScreen.addEventListener('click', (e) => {
      if (e.target === this.titleScreen && this.btnStart.dataset.gate === 'ready') {
        callbacks.onStart();
      }
    });

    this.btnMute.addEventListener('click', () => callbacks.onToggleMute());
    this.btnNextSector.addEventListener('click', () => callbacks.onNextSector());
    this.btnRestart.addEventListener('click', () => callbacks.onRestart());

    // Touch/mouse hold bindings for bottom controls
    this.bindHoldButton('btn-wheel-ccw', (v) => (input.wheelCCW = v));
    this.bindHoldButton('btn-wheel-cw', (v) => (input.wheelCW = v));
    this.bindHoldButton('btn-wing-in', (v) => (input.wingRetract = v));
    this.bindHoldButton('btn-wing-out', (v) => (input.wingExtend = v));
    this.bindHoldButton('btn-brake', (v) => (input.brake = v));

    // Spectra tuner slider + direct canvas drag/tap
    this.spectraSlider.addEventListener('input', () => {
      this.spectraTuner = Number(this.spectraSlider.value) / 1000;
    });
    const setFromPointer = (clientX: number) => {
      const rect = this.spectraCanvas.getBoundingClientRect();
      const norm = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      this.spectraTuner = norm;
      this.spectraSlider.value = String(Math.round(norm * 1000));
    };
    let draggingSpectra = false;
    this.spectraCanvas.addEventListener('pointerdown', (e) => {
      draggingSpectra = true;
      this.spectraCanvas.setPointerCapture(e.pointerId);
      setFromPointer(e.clientX);
    });
    this.spectraCanvas.addEventListener('pointermove', (e) => {
      if (draggingSpectra) setFromPointer(e.clientX);
    });
    this.spectraCanvas.addEventListener('pointerup', () => {
      draggingSpectra = false;
    });

    this.btnSpectraCapture.addEventListener('click', () => {
      callbacks.onSpectraCapture(this.spectraTuner);
    });
  }

  private bindHoldButton(id: string, setter: (down: boolean) => void): void {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (e: Event) => {
      e.preventDefault();
      el.classList.add('pressed');
      setter(true);
    };
    const up = (e: Event) => {
      e.preventDefault();
      el.classList.remove('pressed');
      setter(false);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  }

  public setReady(): void {
    this.btnStart.dataset.gate = 'ready';
    this.btnStart.textContent = 'LAUNCH MISSION';
  }

  public setMuteLabel(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTE' : 'SFX';
  }

  public setScreen(screen: GameScreen): void {
    this.titleScreen.classList.toggle('hidden', screen !== 'title');
    this.uiRoot.classList.toggle('hud-hidden', screen === 'title' || screen === 'gameover');
    const hudBottom = document.getElementById('hud-bottom');
    if (hudBottom) {
      hudBottom.classList.toggle('bottom-hidden', screen !== 'playing');
    }
    this.spectraModal.classList.toggle('active', screen === 'spectra');
    this.upgradeModal.classList.toggle('active', screen === 'upgrade');
    this.gameoverModal.classList.toggle('active', screen === 'gameover');

    if (screen === 'spectra') {
      this.spectraTuner = 0.5;
      this.spectraSlider.value = '500';
      this.spectraFlash = 0;
    }
  }

  public nudgeSpectraTuner(delta: number): void {
    this.spectraTuner = Math.max(0.02, Math.min(0.98, this.spectraTuner + delta));
    this.spectraSlider.value = String(Math.round(this.spectraTuner * 1000));
  }

  public getSpectraTuner(): number {
    return this.spectraTuner;
  }

  public flashSpectraFeedback(hit: boolean): void {
    this.spectraFlash = hit ? 0.35 : -0.35;
  }

  public updateHud(
    phys: PhysicsState,
    activeTarget: ExoplanetSpec | null,
    sector: number,
    sectorCataloged: number,
    sectorTotal: number,
    rp: number,
    lives: number,
    maxLives: number,
    alertText: string | null,
    alertDanger: boolean
  ): void {
    this.hudSector.textContent = String(sector).padStart(2, '0');
    this.hudCataloged.textContent = `${sectorCataloged} / ${sectorTotal}`;
    this.hudRp.textContent = `${rp} RP`;

    // Hull pips
    if (this.hudHullBars.children.length !== maxLives) {
      this.hudHullBars.innerHTML = '';
      for (let i = 0; i < maxLives; i++) {
        const pip = document.createElement('div');
        pip.className = 'hull-pip';
        this.hudHullBars.appendChild(pip);
      }
    }
    for (let i = 0; i < maxLives; i++) {
      const pip = this.hudHullBars.children[i] as HTMLElement;
      pip.className = 'hull-pip' + (i < lives ? (lives === 1 ? ' warn' : ' active') : '');
    }

    // Target banner
    if (activeTarget) {
      const deg = Math.round((((-activeTarget.angle * 180) / Math.PI) % 360 + 360) % 360);
      this.targetName.textContent = `${activeTarget.name} (${activeTarget.classification})`;
      this.targetSub.textContent =
        phys.glareIntensity > 0.55
          ? 'SENSORS BLINDED BY SOLAR GLARE'
          : phys.isAligned
          ? `OPTICAL LOCK ${Math.round(phys.lockProgress * 100)}% — HOLD STEADY`
          : `BEARING ${String(deg).padStart(3, '0')}° · ALIGN BORESIGHT`;
      this.lockFill.style.width = `${Math.round(phys.lockProgress * 100)}%`;
    } else {
      this.targetName.textContent = 'SECTOR CLEAR';
      this.targetSub.textContent = 'ALL EXOPLANETS CATALOGED';
      this.lockFill.style.width = '100%';
    }

    // Alert pill
    if (alertText) {
      this.alertPill.textContent = alertText;
      this.alertPill.classList.add('visible');
      this.alertPill.classList.toggle('danger', alertDanger);
    } else {
      this.alertPill.classList.remove('visible');
    }

    // Physics Telemetry (L = I * w)
    const wheelRPM = Math.round((phys.wheelOmega * 60) / (Math.PI * 2));
    this.teleL.textContent = `L = ${phys.totalAngularMomentum.toFixed(2)}`;
    this.teleI.textContent = `${phys.momentOfInertia.toFixed(2)} kg·m²`;
    this.teleW.textContent = `${phys.hullOmega >= 0 ? '+' : ''}${phys.hullOmega.toFixed(2)} rad/s`;
    this.teleRpm.textContent = `${wheelRPM >= 0 ? '+' : ''}${wheelRPM} RPM`;
    const wingPct = Math.round(phys.wingExtension * 100);
    this.wingBar.style.width = `${wingPct}%`;
    this.teleWingPct.textContent = `${wingPct}%`;

    // Glare vignette opacity
    this.glareVignette.style.opacity = String(Math.min(0.85, phys.glareIntensity * 0.85));
  }

  public renderSpectra(target: ExoplanetSpec | null, dt: number): void {
    if (!target) return;
    const ctx = this.spectraCtx;
    const w = this.spectraCanvas.width;
    const h = this.spectraCanvas.height;

    this.spectraPlanetTitle.textContent = `SPECTRA SCAN // ${target.name}`;
    const nextBand = target.chemicals.find((c) => !c.captured);
    this.spectraPrompt.textContent = nextBand
      ? `TUNE TO ${nextBand.formula} (${nextBand.label.toUpperCase()})`
      : 'ANALYSIS COMPLETE';

    // Render chemical status chips
    this.spectraChems.innerHTML = target.chemicals
      .map((c) => {
        const cls = c.captured ? 'done' : c === nextBand ? 'current' : '';
        return `<span class="chem-chip ${cls}">${c.captured ? '✓ ' : ''}${c.formula} · ${c.label}</span>`;
      })
      .join('');

    // Draw continuous rainbow optical absorption spectrum
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0.0, '#2a1659');
    grad.addColorStop(0.16, '#1c42a8');
    grad.addColorStop(0.34, '#1ba8c4');
    grad.addColorStop(0.52, '#2bc468');
    grad.addColorStop(0.70, '#e3c83b');
    grad.addColorStop(0.86, '#e06924');
    grad.addColorStop(1.0, '#781420');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 22, w, h - 40);

    // Top and bottom dark schematic bands
    ctx.fillStyle = '#071122';
    ctx.fillRect(0, 0, w, 22);
    ctx.fillRect(0, h - 18, w, 18);

    // Draw absorption lines
    for (const band of target.chemicals) {
      const x = band.position * w;
      const isCurrent = band === nextBand;
      // Dark Fraunhofer absorption line
      ctx.fillStyle = band.captured ? 'rgba(70, 240, 165, 0.45)' : 'rgba(4, 8, 16, 0.92)';
      ctx.fillRect(x - 7, 22, 14, h - 40);

      // Subtle guide brackets on the current target band
      if (isCurrent) {
        ctx.strokeStyle = '#f5c04a';
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 14, 22, 28, h - 40);
      }
      ctx.fillStyle = band.captured ? '#46f0a5' : isCurrent ? '#f5c04a' : '#8ea9c8';
      ctx.font = 'bold 11px SpaceMono, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(band.formula, x, 15);
    }

    // Wavelength scale ticks
    ctx.fillStyle = '#6c89a8';
    ctx.font = '10px SpaceMono, monospace';
    ctx.textAlign = 'center';
    for (let nm = 400; nm <= 700; nm += 50) {
      const x = ((nm - 380) / 340) * w;
      ctx.fillText(`${nm}nm`, x, h - 5);
    }

    // Player tuning reticle cursor
    const tx = this.spectraTuner * w;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tx, 18);
    ctx.lineTo(tx, h - 16);
    ctx.stroke();

    // Glowing triangle indicator at top of cursor
    ctx.fillStyle = '#38e8ff';
    ctx.beginPath();
    ctx.moveTo(tx, 22);
    ctx.lineTo(tx - 7, 11);
    ctx.lineTo(tx + 7, 11);
    ctx.closePath();
    ctx.fill();

    // Flash feedback overlay
    if (Math.abs(this.spectraFlash) > 0.01) {
      ctx.fillStyle =
        this.spectraFlash > 0
          ? `rgba(70, 240, 165, ${this.spectraFlash})`
          : `rgba(255, 86, 102, ${-this.spectraFlash})`;
      ctx.fillRect(0, 0, w, h);
      this.spectraFlash *= Math.exp(-6 * dt);
    }
  }

  public showUpgradeBay(sector: number, rp: number, upgrades: UpgradeLevels, lives: number, maxLives: number): void {
    this.upgradeTitle.textContent = `SECTOR ${String(sector).padStart(2, '0')} COMPLETE // ATTITUDE UPGRADES`;
    this.upgradeRp.textContent = `${rp} RP AVAILABLE`;

    const choices: UpgradeChoice[] = [
      {
        key: 'gyro',
        name: 'PRECISION GYROS',
        desc: 'Increases internal reaction wheel torque and max RPM for faster propellantless slewing.',
        cost: 80 + (upgrades.gyro - 1) * 70,
        levelLabel: `LVL ${upgrades.gyro} / 4`,
        canAfford: rp >= 80 + (upgrades.gyro - 1) * 70,
        maxed: upgrades.gyro >= 4,
      },
      {
        key: 'actuators',
        name: 'WING ACTUATORS',
        desc: 'Accelerates solar wing retraction & extension for rapid Moment of Inertia (I) shifts.',
        cost: 70 + (upgrades.actuators - 1) * 65,
        levelLabel: `LVL ${upgrades.actuators} / 4`,
        canAfford: rp >= 70 + (upgrades.actuators - 1) * 65,
        maxed: upgrades.actuators >= 4,
      },
      {
        key: 'shield',
        name: 'GLARE SHIELDING',
        desc: 'Narrows the solar glare blind cone and boosts optical sensor recovery speed.',
        cost: 75 + (upgrades.shield - 1) * 65,
        levelLabel: `LVL ${upgrades.shield} / 4`,
        canAfford: rp >= 75 + (upgrades.shield - 1) * 65,
        maxed: upgrades.shield >= 4,
      },
      {
        key: 'repair',
        name: 'HULL REPAIR',
        desc: 'Restores +1 optical hull integrity bar against orbital micro-meteorites.',
        cost: 60,
        levelLabel: `HULL ${lives} / ${maxLives}`,
        canAfford: rp >= 60 && lives < maxLives,
        maxed: lives >= maxLives,
      },
    ];

    this.upgradeGrid.innerHTML = '';
    for (const c of choices) {
      const card = document.createElement('div');
      card.className = 'upg-card';
      card.innerHTML = `
        <div>
          <div class="upg-name">${c.name}</div>
          <div class="upg-lv">${c.levelLabel}</div>
          <p class="upg-desc">${c.desc}</p>
        </div>
      `;
      const btn = document.createElement('button');
      btn.className = 'upg-btn';
      btn.disabled = c.maxed || !c.canAfford;
      btn.textContent = c.maxed ? 'MAXED' : `INSTALL (${c.cost} RP)`;
      btn.addEventListener('click', () => this.callbacks.onBuyUpgrade(c.key));
      card.appendChild(btn);
      this.upgradeGrid.appendChild(card);
    }
  }

  public showGameOver(score: number, catalogedTotal: number, sector: number): void {
    this.gameoverScore.textContent = `SCORE: ${score}`;
    this.gameoverSummary.textContent = `Cataloged ${catalogedTotal} exoplanets across ${sector} orbital sector${sector === 1 ? '' : 's'} using zero propellant.`;
  }
}
