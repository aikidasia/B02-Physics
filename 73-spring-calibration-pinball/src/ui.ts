import { ForceStretchGraph } from './graph';
import { SPRINGS } from './physics';
import { PinballScene } from './scenes/PinballScene';
import { GameStateSnapshot } from './types';

export class UIController {
  private scene: PinballScene;
  private graph: ForceStretchGraph;

  private hudLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;
  private muteBtn: HTMLButtonElement;
  private scoreEl: HTMLElement;
  private launchesEl: HTMLElement;
  private streakEl: HTMLElement;
  private accuracyEl: HTMLElement;
  private telK: HTMLElement;
  private telX: HTMLElement;
  private telF: HTMLElement;
  private telPE: HTMLElement;
  private telTargetPE: HTMLElement;
  private telV0: HTMLElement;
  private stretchSlider: HTMLInputElement;
  private launchBtn: HTMLButtonElement;
  private brakeBtn: HTMLButtonElement;
  private brakeMeterFill: HTMLElement;
  private springBtns: HTMLButtonElement[] = [];

  constructor(scene: PinballScene) {
    this.scene = scene;
    const graphCanvas = document.getElementById('force-graph') as HTMLCanvasElement;
    this.graph = new ForceStretchGraph(graphCanvas);

    this.hudLayer = document.getElementById('hud-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.scoreEl = document.getElementById('hud-score')!;
    this.launchesEl = document.getElementById('hud-launches')!;
    this.streakEl = document.getElementById('hud-streak')!;
    this.accuracyEl = document.getElementById('hud-accuracy')!;
    this.telK = document.getElementById('tel-k')!;
    this.telX = document.getElementById('tel-x')!;
    this.telF = document.getElementById('tel-f')!;
    this.telPE = document.getElementById('tel-pe')!;
    this.telTargetPE = document.getElementById('tel-target-pe')!;
    this.telV0 = document.getElementById('tel-v0')!;
    this.stretchSlider = document.getElementById('stretch-slider') as HTMLInputElement;
    this.launchBtn = document.getElementById('launch-btn') as HTMLButtonElement;
    this.brakeBtn = document.getElementById('brake-btn') as HTMLButtonElement;
    this.brakeMeterFill = document.getElementById('brake-meter-fill')!;

    this.adaptTouchCopy();
    this.buildSpringButtons();
    this.bindEvents();
  }

  private adaptTouchCopy(): void {
    const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    if (!isCoarse) return;
    const hint = document.getElementById('control-hint');
    if (hint) {
      hint.innerHTML = '<strong>Drag Plunger</strong> to stretch &amp; release &bull; <strong>Tap Playfield / G-Brake</strong> mid-air';
    }
    const titleCopy = document.getElementById('title-controls-copy');
    if (titleCopy) {
      titleCopy.textContent = 'Select a spring, drag the plunger back & release to launch. Hold G-Brake mid-air to slow the marble.';
    }
  }

  private buildSpringButtons(): void {
    const container = document.getElementById('spring-buttons')!;
    container.innerHTML = '';
    this.springBtns = [];

    SPRINGS.forEach((sp, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'spring-btn';
      btn.style.setProperty('--sp-glow', `${sp.colorHex}88`);
      btn.innerHTML = `
        <span class="sp-name" style="color:${sp.colorHex}">${idx + 1}. ${sp.name}</span>
        <span class="sp-k">k=${sp.k}</span>
      `;
      btn.addEventListener('click', () => {
        this.scene.selectSpring(idx);
      });
      container.appendChild(btn);
      this.springBtns.push(btn);
    });
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.scene.startGame();
    });

    // Also allow tapping anywhere on the title overlay to start immediately
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        this.scene.startGame();
      }
    });

    this.muteBtn.addEventListener('click', () => {
      this.scene.toggleMute();
    });

    this.stretchSlider.addEventListener('input', () => {
      const val = parseFloat(this.stretchSlider.value);
      if (Number.isFinite(val)) {
        this.scene.setPullBack(val, true);
      }
    });

    this.launchBtn.addEventListener('click', () => {
      this.scene.launch();
    });

    const startBrake = (e: Event) => {
      e.preventDefault();
      this.scene.setGravityBrake(true);
    };
    const endBrake = () => {
      this.scene.setGravityBrake(false);
    };

    this.brakeBtn.addEventListener('pointerdown', startBrake);
    this.brakeBtn.addEventListener('pointerup', endBrake);
    this.brakeBtn.addEventListener('pointerleave', endBrake);
    this.brakeBtn.addEventListener('pointercancel', endBrake);

    this.scene.bus.on('state', (snapshot: GameStateSnapshot) => {
      this.render(snapshot);
    });

    window.addEventListener('resize', () => {
      this.render(this.scene.getStateSnapshot());
    });
  }

  public render(s: GameStateSnapshot): void {
    // Title overlay & HUD visibility
    if (s.screen === 'playing') {
      this.titleOverlay.classList.add('hidden');
      this.hudLayer.classList.remove('hidden');
    } else {
      this.titleOverlay.classList.remove('hidden');
      this.hudLayer.classList.add('hidden');
    }

    // Top HUD counters
    this.scoreEl.textContent = String(s.score);
    this.launchesEl.textContent = String(s.launches);
    this.streakEl.textContent = String(s.streak);
    this.accuracyEl.textContent = s.launches > 0 ? `${s.accuracy}%` : '--%';
    this.muteBtn.textContent = s.muted ? 'MUTED' : 'AUDIO ON';

    // Telemetry values
    this.telK.textContent = `${s.springK} N/m`;
    this.telX.textContent = `${s.pullBackX.toFixed(2)} m`;
    this.telF.textContent = `${s.forceN.toFixed(1)} N`;
    this.telPE.textContent = `${s.elasticPE.toFixed(2)} J`;
    this.telTargetPE.textContent = `GOAL: ~${s.targetPE.toFixed(1)} J`;
    this.telV0.textContent = `v₀ = ${s.launchSpeed.toFixed(2)} m/s`;

    // Sync slider without firing recursive events
    if (Math.abs(parseFloat(this.stretchSlider.value) - s.pullBackX) > 0.001) {
      this.stretchSlider.value = s.pullBackX.toFixed(2);
    }

    // Active spring button highlight
    this.springBtns.forEach((btn, idx) => {
      const sp = SPRINGS[idx];
      if (idx === s.selectedSpringIndex) {
        btn.classList.add('active');
        btn.style.borderColor = sp.colorHex;
      } else {
        btn.classList.remove('active');
        btn.style.borderColor = 'rgba(148, 163, 184, 0.3)';
      }
    });

    // Launch & Gravity Brake button states
    this.launchBtn.disabled = s.screen !== 'playing' || s.phase !== 'ready';
    const canBrake = s.screen === 'playing' && s.phase === 'airborne' && s.brakeCharge > 0.02;
    this.brakeBtn.disabled = !canBrake;
    this.brakeBtn.classList.toggle('braking', s.braking);
    this.brakeMeterFill.style.width = `${Math.round(s.brakeCharge * 100)}%`;

    // Redraw Force vs Stretch graph
    this.graph.render({
      selectedSpringIndex: s.selectedSpringIndex,
      pullBackX: s.pullBackX,
      targetPE: s.targetPE,
    });
  }
}
