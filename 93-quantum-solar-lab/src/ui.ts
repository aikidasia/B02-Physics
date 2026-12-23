import {
  MAX_WAVELENGTH_NM,
  METAL_MAP,
  MIN_WAVELENGTH_NM,
  frequencyPhz,
  wavelengthToColor,
} from './physics';
import { labAudio } from './audio';
import { LabScene } from './scenes/LabScene';
import { LabSnapshot, MetalId } from './types';

export class LabUI {
  private readonly elOverlay = document.getElementById('ui-overlay')!;
  private readonly elScore = document.getElementById('hud-score')!;
  private readonly elCleared = document.getElementById('hud-cleared')!;
  private readonly elShields = document.getElementById('hud-shields')!;
  private readonly elFlareBadge = document.getElementById('flare-badge')!;
  private readonly elFlareText = document.getElementById('flare-badge-text')!;
  private readonly btnMute = document.getElementById('btn-mute')!;
  private readonly elMuteLabel = document.getElementById('mute-label')!;

  private readonly elThresholdLabel = document.getElementById('plate-threshold-label')!;
  private readonly elThresholdMarker = document.getElementById('threshold-marker')!;
  private readonly metalBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>('.metal-btn')
  );

  private readonly sliderWave = document.getElementById('wavelength-slider') as HTMLInputElement;
  private readonly sliderIntensity = document.getElementById('intensity-slider') as HTMLInputElement;
  private readonly elReadoutNm = document.getElementById('readout-nm')!;
  private readonly elReadoutEv = document.getElementById('readout-ev')!;
  private readonly elReadoutIntensity = document.getElementById('readout-intensity')!;
  private readonly elReadoutCurrent = document.getElementById('readout-current')!;
  private readonly elPhysicsStatus = document.getElementById('physics-status')!;
  private readonly elPhysicsBand = document.getElementById('physics-band')!;

  private readonly elReadoutCharge = document.getElementById('readout-charge')!;
  private readonly elChargeFill = document.getElementById('charge-fill')!;
  private readonly elReadoutTemp = document.getElementById('readout-temp')!;
  private readonly elTempFill = document.getElementById('temp-fill')!;
  private readonly btnFire = document.getElementById('btn-fire') as HTMLButtonElement;
  private readonly elFireLabel = document.getElementById('fire-label')!;

  private readonly modalTitle = document.getElementById('title-modal')!;
  private readonly modalGameOver = document.getElementById('gameover-modal')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
  private readonly elGoScore = document.getElementById('go-score')!;
  private readonly elGoBest = document.getElementById('go-best')!;
  private readonly elGoCleared = document.getElementById('go-cleared')!;
  private readonly elControlsHint = document.getElementById('controls-hint')!;

  private scene: LabScene;
  private keysHeld = new Set<string>();
  private keyTickId = 0;

  constructor(scene: LabScene) {
    this.scene = scene;
    this.bindEvents();
    this.updateDeviceCopy();
    this.startKeyRepeatLoop();
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.elControlsHint.textContent =
        'Touch Sliders to tune λ & Intensity · Tap Metal Plates · Tap FIRE LASER';
    }
  }

  private bindEvents(): void {
    const unlock = () => labAudio.unlockAndStartBgm();
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });

    this.btnStart.addEventListener('click', () => {
      this.scene.startGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.scene.restartGame();
    });

    this.btnMute.addEventListener('click', () => {
      labAudio.unlockAndStartBgm();
      const muted = labAudio.toggleMute();
      this.elMuteLabel.textContent = muted ? 'MUTED' : 'AUDIO ON';
    });

    this.btnFire.addEventListener('click', () => {
      labAudio.unlockAndStartBgm();
      this.scene.fireLaser();
    });

    for (const btn of this.metalBtns) {
      btn.addEventListener('click', () => {
        labAudio.unlockAndStartBgm();
        const id = btn.dataset.metal as MetalId;
        this.scene.setMetal(id);
      });
    }

    this.sliderWave.addEventListener('input', () => {
      labAudio.unlockAndStartBgm();
      this.scene.setWavelength(Number(this.sliderWave.value));
    });

    this.sliderIntensity.addEventListener('input', () => {
      labAudio.unlockAndStartBgm();
      this.scene.setIntensity(Number(this.sliderIntensity.value));
    });

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'Digit1') this.scene.setMetal('Na');
      else if (code === 'Digit2') this.scene.setMetal('Zn');
      else if (code === 'Digit3') this.scene.setMetal('Cu');
      else if (code === 'Digit4') this.scene.setMetal('Pt');
      else if (code === 'KeyM') {
        const muted = labAudio.toggleMute();
        this.elMuteLabel.textContent = muted ? 'MUTED' : 'AUDIO ON';
      } else if (code === 'Space' || code === 'Enter') {
        const snap = this.scene.getSnapshot();
        if (snap.screen === 'title') {
          this.scene.startGame();
        } else if (snap.screen === 'gameover') {
          this.scene.restartGame();
        } else if (code === 'Space') {
          this.scene.fireLaser();
        }
      }

      this.keysHeld.add(code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysHeld.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysHeld.clear();
    });
  }

  private startKeyRepeatLoop(): void {
    const tick = () => {
      if (this.keysHeld.size > 0) {
        const snap = this.scene.getSnapshot();
        if (snap.screen === 'playing') {
          if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) {
            this.scene.setWavelength(snap.wavelengthNm - 4);
          }
          if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) {
            this.scene.setWavelength(snap.wavelengthNm + 4);
          }
          if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW')) {
            this.scene.setIntensity(snap.intensityPct + 2);
          }
          if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) {
            this.scene.setIntensity(snap.intensityPct - 2);
          }
        }
      }
      this.keyTickId = window.requestAnimationFrame(tick);
    };
    this.keyTickId = window.requestAnimationFrame(tick);
  }

  public destroy(): void {
    window.cancelAnimationFrame(this.keyTickId);
  }

  private lastScreen: string = '';

  public sync(snap: LabSnapshot): void {
    // Modals & HUD overlay visibility
    const isPlaying = snap.screen === 'playing';
    this.elOverlay.classList.toggle('hidden', !isPlaying);
    this.modalTitle.classList.toggle('hidden', snap.screen !== 'title');
    this.modalGameOver.classList.toggle('hidden', snap.screen !== 'gameover');

    if (this.lastScreen !== snap.screen) {
      this.lastScreen = snap.screen;
      if (isPlaying) {
        window.requestAnimationFrame(() => this.scene.refreshLayout());
      }
    }

    if (snap.screen === 'gameover') {
      this.elGoScore.textContent = String(snap.score);
      this.elGoBest.textContent = String(snap.bestScore);
      this.elGoCleared.textContent = String(snap.cleared);
    }

    // Top HUD
    this.elScore.textContent = String(snap.score);
    this.elCleared.textContent = String(snap.cleared);
    this.elMuteLabel.textContent = snap.muted ? 'MUTED' : 'AUDIO ON';

    const pips = this.elShields.children;
    for (let i = 0; i < pips.length; i++) {
      pips[i].classList.toggle('lost', i >= snap.lives);
    }

    // Solar Flare Badge
    this.elFlareBadge.classList.remove('warning', 'active');
    if (snap.screen === 'playing' && snap.flareState === 'warning') {
      this.elFlareBadge.classList.add('warning');
      this.elFlareText.textContent = `SOLAR FLARE IN ${Math.ceil(snap.flareTimer)}s — LOWER INTENSITY`;
    } else if (snap.screen === 'playing' && snap.flareState === 'active') {
      this.elFlareBadge.classList.add('active');
      this.elFlareText.textContent = `SOLAR FLARE ACTIVE (${Math.ceil(snap.flareTimer)}s) — VENT HEAT!`;
    }
    this.sliderIntensity.classList.toggle('flare-hot', snap.flareState === 'active');

    // Metal selection & threshold marker
    const metal = METAL_MAP[snap.metal];
    this.elThresholdLabel.textContent = `λ₀ = ${metal.thresholdNm} nm`;
    for (const btn of this.metalBtns) {
      btn.classList.toggle('selected', btn.dataset.metal === snap.metal);
    }
    const markerPct =
      ((metal.thresholdNm - MIN_WAVELENGTH_NM) / (MAX_WAVELENGTH_NM - MIN_WAVELENGTH_NM)) * 100;
    this.elThresholdMarker.style.left = `${Math.max(2, Math.min(98, markerPct))}%`;

    // Sliders & Physics Readouts
    if (Number(this.sliderWave.value) !== snap.wavelengthNm) {
      this.sliderWave.value = String(snap.wavelengthNm);
    }
    if (Number(this.sliderIntensity.value) !== snap.intensityPct) {
      this.sliderIntensity.value = String(snap.intensityPct);
    }

    const spec = wavelengthToColor(snap.wavelengthNm);
    const lr = Math.min(255, Math.round(spec.r * 0.72 + 72));
    const lg = Math.min(255, Math.round(spec.g * 0.72 + 72));
    const lb = Math.min(255, Math.round(spec.b * 0.72 + 72));
    this.elReadoutNm.textContent = `${snap.wavelengthNm} nm`;
    this.elReadoutNm.style.color = `rgb(${lr}, ${lg}, ${lb})`;
    this.elReadoutEv.textContent = `${snap.photonEnergyEv.toFixed(2)} eV`;
    this.elReadoutIntensity.textContent = `${snap.intensityPct}%`;
    this.elReadoutCurrent.textContent = `${snap.photocurrentUa} μA`;
    this.elReadoutCurrent.className = snap.photocurrentUa > 0 ? 'ok' : 'warn';

    const fPhz = frequencyPhz(snap.wavelengthNm).toFixed(2);
    this.elPhysicsBand.textContent = `${spec.band} · ${fPhz} PHz`;

    if (snap.overheated) {
      this.elPhysicsStatus.textContent = 'OVERHEATED — COOLING VENTS OPEN';
      this.elPhysicsStatus.className = 'status-hot';
    } else if (snap.intensityPct <= 0) {
      this.elPhysicsStatus.textContent = 'BEAM OFF — 0 e⁻';
      this.elPhysicsStatus.className = 'status-block';
    } else if (!snap.aboveThreshold) {
      this.elPhysicsStatus.textContent = `BELOW THRESHOLD (hf < φ) · 0 e⁻`;
      this.elPhysicsStatus.className = 'status-block';
    } else {
      this.elPhysicsStatus.textContent = `EMITTING · KE = ${snap.kineticEnergyEv.toFixed(2)} eV`;
      this.elPhysicsStatus.className = 'status-ok';
    }

    // Charge, Temp, Fire Button
    this.elReadoutCharge.textContent = `${snap.chargePct}%`;
    this.elChargeFill.style.width = `${snap.chargePct}%`;

    this.elReadoutTemp.textContent = `${snap.plateTempPct}%`;
    this.elTempFill.style.width = `${snap.plateTempPct}%`;

    const ready = snap.chargePct >= 100 && snap.screen === 'playing';
    this.btnFire.classList.toggle('ready', ready);
    this.elFireLabel.textContent = ready ? 'FIRE LASER' : `CHARGING ${snap.chargePct}%`;
  }
}
