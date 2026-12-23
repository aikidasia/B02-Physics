import { AudioManager } from './audio';
import { GameScene } from './scenes/GameScene';
import { LevelResultData, TelemetryData } from './types';

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing HUD element #${id}`);
  return el as T;
}

export class HudController {
  private scene: GameScene;
  private audio: AudioManager;
  private showHint = true;

  private hudTop = byId<HTMLDivElement>('hud-top');
  private hudBottom = byId<HTMLDivElement>('hud-bottom');
  private hintBanner = byId<HTMLDivElement>('hint-banner');
  private titleOverlay = byId<HTMLDivElement>('title-overlay');
  private resultOverlay = byId<HTMLDivElement>('result-overlay');

  private levelNameEl = byId<HTMLSpanElement>('hud-level-name');
  private scoreEl = byId<HTMLElement>('hud-score');
  private shotsEl = byId<HTMLElement>('hud-shots');
  private valAngle = byId<HTMLElement>('val-angle');
  private valSpeed = byId<HTMLElement>('val-speed');
  private valVx = byId<HTMLElement>('val-vx');
  private valVy = byId<HTMLElement>('val-vy');
  private valTime = byId<HTMLElement>('val-time');

  private sliderAngle = byId<HTMLInputElement>('slider-angle');
  private sliderSpeed = byId<HTMLInputElement>('slider-speed');
  private btnLaunch = byId<HTMLButtonElement>('btn-launch');
  private btnReset = byId<HTMLButtonElement>('btn-reset');
  private btnMute = byId<HTMLButtonElement>('btn-mute');
  private btnHint = byId<HTMLButtonElement>('btn-hint');
  private btnToggleVectors = byId<HTMLButtonElement>('btn-toggle-vectors');
  private btnToggleComp = byId<HTMLButtonElement>('btn-toggle-comp');
  private btnToggleRelease = byId<HTMLButtonElement>('btn-toggle-release');

  private resultTitle = byId<HTMLHeadingElement>('result-title');
  private resultLevelScore = byId<HTMLElement>('result-level-score');
  private resultTotalScore = byId<HTMLElement>('result-total-score');
  private resultFlightTime = byId<HTMLElement>('result-flight-time');
  private resultInsight = byId<HTMLDivElement>('result-insight');
  private btnResultNext = byId<HTMLButtonElement>('btn-result-next');

  constructor(scene: GameScene, audio: AudioManager) {
    this.scene = scene;
    this.audio = audio;
    this.updateDevicePrompt();
    this.bindDomEvents();
    this.bindSceneEvents();
  }

  private updateDevicePrompt(): void {
    const note = document.getElementById('title-controls-note');
    if (!note) return;
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    note.textContent = isCoarse
      ? 'Drag trebuchet handle or adjust sliders • Tap LAUNCH to fire'
      : 'Drag trebuchet handle or use sliders • Press Space to Launch';
  }

  private bindDomEvents(): void {
    // Title Start button (also allow clicking anywhere on title overlay button)
    const btnStart = byId<HTMLButtonElement>('btn-start');
    btnStart.addEventListener('click', () => this.handleStart());

    // Level nav
    byId<HTMLButtonElement>('btn-prev-level').addEventListener('click', () => {
      this.audio.unlock();
      this.resultOverlay.classList.remove('visible');
      this.scene.loadLevel(this.scene.levelIndex - 1);
    });
    byId<HTMLButtonElement>('btn-next-level-nav').addEventListener('click', () => {
      this.audio.unlock();
      this.resultOverlay.classList.remove('visible');
      this.scene.loadLevel(this.scene.levelIndex + 1);
    });

    // Angle & Speed sliders + step buttons
    this.sliderAngle.addEventListener('input', () => {
      this.audio.unlock();
      this.scene.setAim(parseFloat(this.sliderAngle.value), this.scene.speed, true);
    });
    this.sliderSpeed.addEventListener('input', () => {
      this.audio.unlock();
      this.scene.setAim(this.scene.angleDeg, parseFloat(this.sliderSpeed.value), true);
    });

    byId<HTMLButtonElement>('btn-angle-dec').addEventListener('click', () => {
      this.audio.unlock();
      this.scene.setAim(this.scene.angleDeg - 1, this.scene.speed, true);
    });
    byId<HTMLButtonElement>('btn-angle-inc').addEventListener('click', () => {
      this.audio.unlock();
      this.scene.setAim(this.scene.angleDeg + 1, this.scene.speed, true);
    });
    byId<HTMLButtonElement>('btn-speed-dec').addEventListener('click', () => {
      this.audio.unlock();
      this.scene.setAim(this.scene.angleDeg, this.scene.speed - 0.5, true);
    });
    byId<HTMLButtonElement>('btn-speed-inc').addEventListener('click', () => {
      this.audio.unlock();
      this.scene.setAim(this.scene.angleDeg, this.scene.speed + 0.5, true);
    });
    byId<HTMLButtonElement>('btn-flip-comp').addEventListener('click', () => {
      this.scene.flipComplementaryAngle();
    });

    // Toggles
    this.btnToggleVectors.addEventListener('click', () => this.scene.toggleLiveVectors());
    this.btnToggleComp.addEventListener('click', () => this.scene.toggleCompArc());
    this.btnToggleRelease.addEventListener('click', () => this.scene.toggleReleaseToLaunch());

    this.btnMute.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.btnMute.textContent = muted ? '♪ Off' : '♪ On';
      this.btnMute.classList.toggle('active', !muted);
    });

    this.btnHint.addEventListener('click', () => {
      this.audio.unlock();
      this.showHint = !this.showHint;
      this.btnHint.classList.toggle('active', this.showHint);
      this.hintBanner.classList.toggle('visible', this.showHint && this.scene.screenState === 'playing');
      this.audio.playSfx('ui_click', 0.5);
    });

    // Primary Launch & Reset
    this.btnLaunch.addEventListener('click', () => this.scene.launch());
    this.btnReset.addEventListener('click', () => this.scene.resetShot());

    // Result Modal actions
    byId<HTMLButtonElement>('btn-result-replay').addEventListener('click', () => {
      this.resultOverlay.classList.remove('visible');
      this.scene.screenState = 'playing';
      this.scene.loadLevel(this.scene.levelIndex);
    });

    this.btnResultNext.addEventListener('click', () => {
      this.resultOverlay.classList.remove('visible');
      this.scene.screenState = 'playing';
      if (this.scene.levelIndex >= 4) {
        this.scene.score = 0;
        this.scene.loadLevel(0);
      } else {
        this.scene.loadLevel(this.scene.levelIndex + 1);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.scene.screenState === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.handleStart();
        }
        return;
      }
      if (this.scene.screenState === 'level_complete') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.btnResultNext.click();
        }
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.scene.launch();
      } else if (e.code === 'KeyR') {
        this.scene.resetShot();
      } else if (e.code === 'KeyC') {
        this.scene.flipComplementaryAngle();
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        this.scene.setAim(this.scene.angleDeg + 1, this.scene.speed, true);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        this.scene.setAim(this.scene.angleDeg - 1, this.scene.speed, true);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.scene.setAim(this.scene.angleDeg, this.scene.speed + 0.5, true);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.scene.setAim(this.scene.angleDeg, this.scene.speed - 0.5, true);
      }
    });
  }

  public handleStart(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.add('visible');
    this.hudBottom.classList.add('visible');
    this.hintBanner.classList.toggle('visible', this.showHint);
    this.scene.startGame();
  }

  private bindSceneEvents(): void {
    this.scene.eventsBus.on('telemetry', (t: TelemetryData) => {
      this.levelNameEl.textContent = `Lv ${t.levelIndex + 1}/${t.levelCount}: ${t.levelName}`;
      this.scoreEl.textContent = String(t.score);
      this.shotsEl.textContent = String(t.shots);

      this.valAngle.textContent = `${t.angleDeg.toFixed(1)}°`;
      this.valSpeed.textContent = `${t.speed.toFixed(1)}`;
      this.valVx.textContent = `${t.vx.toFixed(1)}`;
      this.valVy.textContent = `${t.vy.toFixed(1)}`;
      this.valTime.textContent = `${t.flightTime.toFixed(2)}s`;

      this.sliderAngle.value = String(t.angleDeg);
      this.sliderSpeed.value = String(t.speed);
      this.btnLaunch.disabled = t.inFlight;
      this.btnLaunch.textContent = t.inFlight ? 'FLYING' : 'LAUNCH';

      this.btnToggleVectors.classList.toggle('active', t.showLiveVectors);
      this.btnToggleComp.classList.toggle('active', t.showCompArc);
      this.btnToggleRelease.classList.toggle('active', t.releaseToLaunch);

      this.hintBanner.textContent = t.hint;
    });

    this.scene.eventsBus.on('level_complete', (res: LevelResultData) => {
      this.resultTitle.textContent = res.isFinalLevel ? 'Grand Siege Mastered!' : 'Supply Delivered!';
      this.resultLevelScore.textContent = `+${res.levelScore}`;
      this.resultTotalScore.textContent = String(res.totalScore);
      this.resultFlightTime.textContent = `${res.flightTime.toFixed(2)}s`;
      this.resultInsight.textContent = res.insight;
      this.btnResultNext.textContent = res.isFinalLevel ? 'Play Again' : 'Next Level';
      this.resultOverlay.classList.add('visible');
    });
  }
}
