import Phaser from 'phaser';
import { audio } from '../audio';
import {
  AMP_MAX,
  AMP_MIN,
  FREQ_MAX,
  FREQ_MIN,
  LEVELS,
  TANK_HALF_HEIGHT,
  TANK_LENGTH,
} from '../levels';
import {
  computeGrade,
  evaluateTankState,
  evaluateWaveSlope,
  evaluateWaveY,
  gradeToScore,
} from '../physics';
import { platform } from '../platform';
import { Grade, LevelDef, TankEvaluation } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  gravity: number;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  topH: number;
  consoleH: number;
  tankLeft: number;
  tankRight: number;
  tankTop: number;
  tankBottom: number;
  tankW: number;
  tankH: number;
  waterlineY: number;
  scaleX: number;
  scaleY: number;
  freqTrack: { x: number; y: number; w: number; h: number };
  ampTrack: { x: number; y: number; w: number; h: number };
}

export class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelDef;

  // Wave state
  private frequency = 1.2;
  private amplitude = 24;
  private phase = 0;
  private frontX = 0;
  private lockProgress = 0;
  private energyIntegrity = 100;
  private levelWon = false;
  private winGrade: Grade | null = null;
  private prevGateSatisfied: boolean[] = [];
  private prevAllSatisfied = false;
  private splashTimer = 0;
  private hintFlashTimer = 0;

  // Interactive slider state
  private activeSlider: 'freq' | 'amp' | null = null;
  private modalOpen: 'none' | 'victory' | 'levels' = 'none';

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private researcher!: Phaser.GameObjects.Image;
  private paddleWheel!: Phaser.GameObjects.Image;
  private tankBackGfx!: Phaser.GameObjects.Graphics;
  private waveGfx!: Phaser.GameObjects.Graphics;
  private tankFrontGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;
  private sliderGfx!: Phaser.GameObjects.Graphics;

  private hurdleSprites: Phaser.GameObjects.Image[] = [];
  private beamSprites: Phaser.GameObjects.Image[] = [];
  private buoySprites: Phaser.GameObjects.Image[] = [];
  private gateLabels: Phaser.GameObjects.Text[] = [];

  // Static & dynamic UI containers
  private hudContainer!: Phaser.GameObjects.Container;
  private consoleContainer!: Phaser.GameObjects.Container;
  private overlayContainer!: Phaser.GameObjects.Container;

  // Dynamic HUD texts
  private txtLevelTitle!: Phaser.GameObjects.Text;
  private txtMediumBadge!: Phaser.GameObjects.Text;
  private txtFormula!: Phaser.GameObjects.Text;
  private txtEnergy!: Phaser.GameObjects.Text;
  private txtFreqVal!: Phaser.GameObjects.Text;
  private txtAmpVal!: Phaser.GameObjects.Text;
  private txtStatus!: Phaser.GameObjects.Text;
  private txtLockPct!: Phaser.GameObjects.Text;
  private txtHintBanner!: Phaser.GameObjects.Text;
  private txtMuteLabel!: Phaser.GameObjects.Text;
  private txtCaliper!: Phaser.GameObjects.Text;

  // Keyboard cursors
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;

  // Particles & ripples
  private particles: Particle[] = [];
  private ripples: RippleRing[] = [];
  private layout!: LayoutMetrics;
  private lastEval!: TankEvaluation;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(data?: { levelIndex?: number }): void {
    this.levelIndex = Math.max(
      0,
      Math.min(LEVELS.length - 1, data?.levelIndex ?? 0)
    );
    this.level = LEVELS[this.levelIndex];
    this.frequency = this.level.initialFrequency;
    this.amplitude = this.level.initialAmplitude;
    this.phase = 0;
    this.frontX = 40;
    this.lockProgress = 0;
    this.energyIntegrity = 100;
    this.levelWon = false;
    this.winGrade = null;
    this.prevGateSatisfied = this.level.gates.map(() => false);
    this.prevAllSatisfied = false;
    this.splashTimer = 0;
    this.hintFlashTimer = 0;
    this.activeSlider = null;
    this.modalOpen = 'none';
    this.particles = [];
    this.ripples = [];
    this.hurdleSprites = [];
    this.beamSprites = [];
    this.buoySprites = [];
    this.gateLabels = [];
  }

  create(): void {
    const { width, height } = this.scale;

    this.bgImage = this.add.image(width / 2, height / 2, 'lab_backdrop');
    this.tankBackGfx = this.add.graphics();

    // Level obstacle sprites (created behind wave crest glow for hurdles, over water for beams/buoys)
    this.level.hurdles.forEach(() => {
      const sp = this.add.image(0, 0, 'hurdle_baffle').setOrigin(0.5, 0);
      this.hurdleSprites.push(sp);
    });

    this.waveGfx = this.add.graphics();

    this.level.beams.forEach(() => {
      const sp = this.add.image(0, 0, 'beam_overhead').setOrigin(0.5, 1);
      this.beamSprites.push(sp);
    });

    this.level.gates.forEach((g) => {
      const buoy = this.add.image(0, 0, 'buoy_yellow').setOrigin(0.5, 0.62);
      this.buoySprites.push(buoy);
      const lbl = this.add
        .text(0, 0, g.kind === 'crest' ? 'CREST ▲' : 'TROUGH ▼', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#ffd84d',
          backgroundColor: '#041a29cc',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5);
      this.gateLabels.push(lbl);
    });

    this.researcher = this.add.image(0, 0, 'researcher').setOrigin(0.5, 1);
    this.paddleWheel = this.add.image(0, 0, 'paddle_wheel').setOrigin(0.5, 0.5);

    this.tankFrontGfx = this.add.graphics();
    this.vfxGfx = this.add.graphics();

    this.txtCaliper = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#8ff7ff',
        backgroundColor: '#031a29d9',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.hudContainer = this.add.container(0, 0);
    this.consoleContainer = this.add.container(0, 0);
    this.sliderGfx = this.add.graphics();
    this.overlayContainer = this.add.container(0, 0).setDepth(50);

    // Input setup
    this.cursors = this.input.keyboard?.createCursorKeys();
    this.keyW = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyS = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyA = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    this.input.keyboard?.on('keydown-R', () => {
      if (this.modalOpen === 'none') {
        audio.playClick();
        this.scene.restart({ levelIndex: this.levelIndex });
      }
    });
    this.input.keyboard?.on('keydown-SPACE', () => this.handlePrimaryAction());
    this.input.keyboard?.on('keydown-ENTER', () => this.handlePrimaryAction());

    // Global pointer handlers for buttery-smooth slider dragging
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audio.unlockAndStartBgm(this);
      if (this.modalOpen !== 'none') return;
      if (this.hitTestTrack(pointer.x, pointer.y, this.layout.freqTrack)) {
        this.activeSlider = 'freq';
        this.updateSliderFromPointer(pointer.x);
      } else if (this.hitTestTrack(pointer.x, pointer.y, this.layout.ampTrack)) {
        this.activeSlider = 'amp';
        this.updateSliderFromPointer(pointer.x);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeSlider || !pointer.isDown || this.modalOpen !== 'none') return;
      this.updateSliderFromPointer(pointer.x);
    });

    this.input.on('pointerup', () => {
      this.activeSlider = null;
    });

    this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
    this.rebuildLayout(width, height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.rebuildLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.syncWindowGame();
  }

  public setWaveParameters(freq: number, amp: number): void {
    this.frequency = Phaser.Math.Clamp(Math.round(freq * 100) / 100, FREQ_MIN, FREQ_MAX);
    this.amplitude = Phaser.Math.Clamp(Math.round(amp), AMP_MIN, AMP_MAX);
    this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
    this.syncWindowGame();
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 500 || w < 760;
    const topH = compact ? 52 : 66;
    const consoleH = compact ? 92 : 116;
    const hintH = compact ? 20 : 26;

    const tankTop = topH + hintH + (compact ? 6 : 12);
    const tankBottom = h - consoleH - (compact ? 8 : 14);
    const tankH = Math.max(130, tankBottom - tankTop);

    const leftStageMargin = Math.max(compact ? 100 : 158, Math.min(200, w * 0.145));
    const rightStageMargin = compact ? 16 : 28;
    const tankLeft = leftStageMargin;
    const tankRight = w - rightStageMargin;
    const tankW = Math.max(280, tankRight - tankLeft);
    const waterlineY = tankTop + tankH * 0.5;

    const scaleX = tankW / TANK_LENGTH;
    const scaleY = (tankH * 0.45) / 100; // ±100 tank units fits comfortably inside ±45% of tank height

    // Bottom console slider tracks
    const consoleTop = h - consoleH;
    const padX = compact ? 14 : 24;
    const colGap = compact ? 14 : 24;
    const col1W = Math.floor((w - padX * 2 - colGap * 2) * 0.35);
    const col2W = col1W;
    const trackY = consoleTop + (compact ? 54 : 68);
    const trackH = compact ? 14 : 16;
    const stepBtnW = compact ? 34 : 40;

    const freqTrack = {
      x: padX + stepBtnW + 10,
      y: trackY,
      w: Math.max(90, col1W - (stepBtnW + 10) * 2),
      h: trackH,
    };

    const col2Left = padX + col1W + colGap;
    const ampTrack = {
      x: col2Left + stepBtnW + 10,
      y: trackY,
      w: Math.max(90, col2W - (stepBtnW + 10) * 2),
      h: trackH,
    };

    return {
      w,
      h,
      compact,
      topH,
      consoleH,
      tankLeft,
      tankRight,
      tankTop,
      tankBottom,
      tankW,
      tankH,
      waterlineY,
      scaleX,
      scaleY,
      freqTrack,
      ampTrack,
    };
  }

  private tankToScreenX(lx: number): number {
    return this.layout.tankLeft + lx * this.layout.scaleX;
  }

  private tankToScreenY(ly: number): number {
    return this.layout.waterlineY - ly * this.layout.scaleY;
  }

  private rebuildLayout(w: number, h: number): void {
    this.layout = this.computeLayout(w, h);
    const L = this.layout;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale).setTint(0x7caac0);

    // Researcher & paddle wheel
    const researcherH = Math.min(L.compact ? 145 : 225, L.tankH * 0.85);
    this.researcher
      .setScale(researcherH / 320)
      .setPosition(L.tankLeft * 0.44, L.tankBottom + 6);

    const wheelSize = Math.min(L.compact ? 56 : 86, L.tankH * 0.36);
    this.paddleWheel
      .setScale(wheelSize / 256)
      .setPosition(L.tankLeft + wheelSize * 0.08, L.waterlineY);

    // Position hurdles rising from tank floor up to topY
    this.level.hurdles.forEach((hurdle, i) => {
      const sp = this.hurdleSprites[i];
      const sx = this.tankToScreenX(hurdle.x);
      const topSy = this.tankToScreenY(hurdle.topY);
      const neededH = Math.max(24, L.tankBottom - 4 - topSy);
      const targetW = Math.max(24, hurdle.width * L.scaleX);
      const scaleX = targetW / 90;
      const scaleY = neededH / 248;
      sp.setPosition(sx, topSy - 2).setScale(scaleX, scaleY);
    });

    // Position overhead beams hanging from tank top down to bottomY
    this.level.beams.forEach((beam, i) => {
      const sp = this.beamSprites[i];
      const sx = this.tankToScreenX(beam.x);
      const botSy = this.tankToScreenY(beam.bottomY);
      const neededH = Math.max(24, botSy - (L.tankTop + 4));
      const targetW = Math.max(24, beam.width * L.scaleX);
      const scaleX = targetW / 86;
      const scaleY = neededH / 248;
      sp.setPosition(sx, botSy + 2).setScale(scaleX, scaleY);
    });

    // Scale buoys proportionally
    const buoyScale = Phaser.Math.Clamp(L.tankH / 1280, 0.12, 0.21);
    this.buoySprites.forEach((b) => b.setScale(buoyScale));

    this.drawTankBackdrop();
    this.buildTopHud();
    this.buildBottomConsole();

    if (this.modalOpen === 'victory') {
      this.showVictoryOverlay();
    } else if (this.modalOpen === 'levels') {
      this.showLevelSelectOverlay();
    }
  }

  private drawTankBackdrop(): void {
    const L = this.layout;
    const g = this.tankBackGfx;
    g.clear();

    // Dark-teal laboratory floor platform beneath researcher
    g.fillStyle(0x071e2c, 0.92);
    g.fillRect(0, L.tankBottom, L.tankLeft, L.h - L.consoleH - L.tankBottom);
    g.lineStyle(2, 0x246b82, 0.7);
    g.lineBetween(0, L.tankBottom, L.tankLeft, L.tankBottom);

    // Tank glass interior
    g.fillStyle(0x031826, 0.72);
    g.fillRoundedRect(L.tankLeft, L.tankTop, L.tankW, L.tankH, 10);

    // Subtle measurement grid
    g.lineStyle(1, 0x1a5b75, 0.32);
    for (let lx = 100; lx < TANK_LENGTH; lx += 100) {
      const sx = this.tankToScreenX(lx);
      g.lineBetween(sx, L.tankTop + 8, sx, L.tankBottom - 8);
    }
    for (const ly of [-80, -40, 40, 80]) {
      const sy = this.tankToScreenY(ly);
      g.lineBetween(L.tankLeft + 8, sy, L.tankRight - 8, sy);
    }

    // Equilibrium waterline (y = 0)
    g.lineStyle(1.5, 0x62e8ff, 0.42);
    for (let sx = L.tankLeft + 10; sx < L.tankRight - 10; sx += 16) {
      g.lineBetween(sx, L.waterlineY, Math.min(sx + 8, L.tankRight - 10), L.waterlineY);
    }

    // Overflow rim line
    const rimSy = this.tankToScreenY(this.level.rimLimit);
    g.lineStyle(1.5, 0xff5a5f, 0.55);
    for (let sx = L.tankLeft + 10; sx < L.tankRight - 10; sx += 14) {
      g.lineBetween(sx, rimSy, Math.min(sx + 7, L.tankRight - 10), rimSy);
    }

    // Resonance bus line connecting multi-gate setups
    if (this.level.gates.length > 1) {
      const x1 = this.tankToScreenX(this.level.gates[0].x);
      const x2 = this.tankToScreenX(this.level.gates[this.level.gates.length - 1].x);
      const busY = L.tankTop + 14;
      g.lineStyle(2, 0x35e6ff, 0.45);
      g.lineBetween(x1, busY, x2, busY);
      this.level.gates.forEach((gate) => {
        const gx = this.tankToScreenX(gate.x);
        g.fillStyle(0xffd84d, 0.85);
        g.fillCircle(gx, busY, 4);
      });
    }
  }

  private buildTopHud(): void {
    const L = this.layout;
    this.hudContainer.removeAll(true);

    // Top bar backing
    const bg = this.add.graphics();
    bg.fillStyle(0x041521, 0.94);
    bg.fillRect(0, 0, L.w, L.topH);
    bg.lineStyle(2, 0x1b6a85, 0.8);
    bg.lineBetween(0, L.topH, L.w, L.topH);
    this.hudContainer.add(bg);

    const cy = L.topH / 2;
    const padX = L.compact ? 10 : 18;

    // Left: Level Title + Medium
    this.txtLevelTitle = this.add
      .text(padX, L.compact ? 8 : 10, `LAB ${this.level.id}/${LEVELS.length} • ${this.level.title.toUpperCase()}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '14px' : '18px',
        fontStyle: 'bold',
        color: '#e8fbff',
      })
      .setOrigin(0, 0);

    const medLabel =
      this.level.medium === 'rope'
        ? `ROPE MEDIUM • v = ${this.level.waveSpeed} px/s`
        : `WATER TANK • v = ${this.level.waveSpeed} px/s`;
    this.txtMediumBadge = this.add
      .text(padX, L.compact ? 28 : 35, medLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: L.compact ? '11px' : '12px',
        fontStyle: 'bold',
        color: this.level.medium === 'rope' ? '#ffb84d' : '#58ecff',
      })
      .setOrigin(0, 0);

    this.hudContainer.add([this.txtLevelTitle, this.txtMediumBadge]);

    // Right buttons: LABS, RESET, MUTE
    const btnH = L.compact ? 34 : 38;
    const btnGap = L.compact ? 6 : 8;
    const muteW = L.compact ? 42 : 46;
    const resetW = L.compact ? 42 : 46;
    const labsW = L.compact ? 62 : 76;

    const muteX = L.w - padX - muteW / 2;
    const resetX = muteX - muteW / 2 - btnGap - resetW / 2;
    const labsX = resetX - resetW / 2 - btnGap - labsW / 2;

    const labsBtn = this.createSmallButton(labsX, cy, labsW, btnH, 'LABS', () => {
      audio.playClick();
      this.showLevelSelectOverlay();
    });
    const resetBtn = this.createSmallButton(resetX, cy, resetW, btnH, '↺', () => {
      audio.playClick();
      this.scene.restart({ levelIndex: this.levelIndex });
    });
    const muteBtn = this.createSmallButton(
      muteX,
      cy,
      muteW,
      btnH,
      audio.isMuted() ? 'OFF' : 'SFX',
      () => {
        const muted = audio.toggleMute();
        this.txtMuteLabel.setText(muted ? 'OFF' : 'SFX');
        this.txtMuteLabel.setColor(muted ? '#ff7c7c' : '#8ff7ff');
      }
    );
    this.txtMuteLabel = muteBtn.list[1] as Phaser.GameObjects.Text;
    if (audio.isMuted()) this.txtMuteLabel.setColor('#ff7c7c');

    this.hudContainer.add([labsBtn, resetBtn, muteBtn]);

    // Center-right Telemetry Strip (v = f*lambda & Energy Integrity)
    const rightEdgeOfLeft = padX + (L.compact ? 250 : 310);
    const leftEdgeOfButtons = labsX - labsW / 2 - 12;
    const centerAvailW = leftEdgeOfButtons - rightEdgeOfLeft;
    const telemetryX = rightEdgeOfLeft + centerAvailW * 0.5;

    this.txtFormula = this.add
      .text(telemetryX, L.compact ? 11 : 12, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: L.compact ? '11px' : '14px',
        fontStyle: 'bold',
        color: '#8cf5ff',
      })
      .setOrigin(0.5, 0);

    this.txtEnergy = this.add
      .text(telemetryX, L.compact ? 30 : 36, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: L.compact ? '10.5px' : '13px',
        color: '#ffd84d',
      })
      .setOrigin(0.5, 0);

    this.hudContainer.add([this.txtFormula, this.txtEnergy]);

    // Hint strip right below Top HUD, above Tank
    this.txtHintBanner = this.add
      .text(L.tankLeft + L.tankW / 2, L.topH + (L.compact ? 11 : 14), this.level.hint, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '12px' : '14px',
        color: '#b6effa',
        align: 'center',
      })
      .setOrigin(0.5);
    this.hudContainer.add(this.txtHintBanner);

    // Tank axis labels (static, in hudContainer)
    for (const ly of [80, 40, 0, -40, -80]) {
      const sy = this.tankToScreenY(ly);
      const tick = this.add
        .text(L.tankLeft + 6, sy, `${ly > 0 ? '+' : ''}${ly}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          color: '#6ec4d9',
        })
        .setOrigin(0, 0.5);
      this.hudContainer.add(tick);
    }

    const rimSy = this.tankToScreenY(this.level.rimLimit);
    const rimLbl = this.add
      .text(L.tankRight - 8, rimSy - 3, 'OVERFLOW RIM', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ff7b7f',
      })
      .setOrigin(1, 1);
    this.hudContainer.add(rimLbl);
  }

  private buildBottomConsole(): void {
    const L = this.layout;
    this.consoleContainer.removeAll(true);

    const consoleTop = L.h - L.consoleH;
    const bg = this.add.graphics();
    bg.fillStyle(0x041623, 0.96);
    bg.fillRect(0, consoleTop, L.w, L.consoleH);
    bg.lineStyle(2, 0x1d7a96, 0.85);
    bg.lineBetween(0, consoleTop, L.w, consoleTop);
    this.consoleContainer.add(bg);

    const padX = L.compact ? 14 : 24;
    const colGap = L.compact ? 14 : 24;
    const col1W = Math.floor((L.w - padX * 2 - colGap * 2) * 0.35);
    const col2W = col1W;
    const col3Left = padX + col1W + colGap + col2W + colGap;
    const col3W = L.w - padX - col3Left;

    const labelY = consoleTop + (L.compact ? 12 : 16);
    const stepBtnW = L.compact ? 34 : 40;
    const stepBtnH = L.compact ? 36 : 42;

    // --- Column 1: Frequency Slider ---
    const freqTitle = this.add
      .text(padX, labelY, 'FREQUENCY (f)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#79f0ff',
      })
      .setOrigin(0, 0);

    this.txtFreqVal = this.add
      .text(padX + col1W, labelY, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: L.compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(1, 0);

    const freqMinus = this.createSmallButton(
      padX + stepBtnW / 2,
      L.freqTrack.y,
      stepBtnW,
      stepBtnH,
      '−',
      () => this.nudgeFrequency(-0.05)
    );
    const freqPlus = this.createSmallButton(
      L.freqTrack.x + L.freqTrack.w + 10 + stepBtnW / 2,
      L.freqTrack.y,
      stepBtnW,
      stepBtnH,
      '+',
      () => this.nudgeFrequency(0.05)
    );

    this.consoleContainer.add([freqTitle, this.txtFreqVal, freqMinus, freqPlus]);

    // --- Column 2: Amplitude Slider ---
    const col2Left = padX + col1W + colGap;
    const ampTitle = this.add
      .text(col2Left, labelY, 'AMPLITUDE (A)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffd84d',
      })
      .setOrigin(0, 0);

    this.txtAmpVal = this.add
      .text(col2Left + col2W, labelY, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: L.compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(1, 0);

    const ampMinus = this.createSmallButton(
      col2Left + stepBtnW / 2,
      L.ampTrack.y,
      stepBtnW,
      stepBtnH,
      '−',
      () => this.nudgeAmplitude(-2)
    );
    const ampPlus = this.createSmallButton(
      L.ampTrack.x + L.ampTrack.w + 10 + stepBtnW / 2,
      L.ampTrack.y,
      stepBtnW,
      stepBtnH,
      '+',
      () => this.nudgeAmplitude(2)
    );

    this.consoleContainer.add([ampTitle, this.txtAmpVal, ampMinus, ampPlus]);

    // --- Column 3: Status & Lock/Test Button ---
    this.txtStatus = this.add
      .text(col3Left + col3W / 2, labelY, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '12px' : '13px',
        fontStyle: 'bold',
        color: '#9ee9f8',
        align: 'center',
        wordWrap: { width: col3W },
      })
      .setOrigin(0.5, 0);

    const lockBtnY = consoleTop + L.consoleH - (L.compact ? 27 : 34);
    const lockBtnH = L.compact ? 38 : 44;
    const lockBtn = this.createActionButton(
      col3Left + col3W / 2,
      lockBtnY,
      Math.max(120, col3W),
      lockBtnH,
      'LOCK & MEASURE',
      () => this.handlePrimaryAction()
    );
    this.txtLockPct = lockBtn.list[1] as Phaser.GameObjects.Text;

    this.consoleContainer.add([this.txtStatus, lockBtn]);
  }

  private createSmallButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x164d66 : 0x0b2c3d, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(1.5, hover ? 0x58f4ff : 0x2a8ba8, 0.9);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: h < 36 ? '13px' : '16px',
        fontStyle: 'bold',
        color: '#d9faff',
      })
      .setOrigin(0.5);

    const hitRect = this.add.rectangle(0, 0, w, h, 0x000000, 0);
    c.add([g, txt, hitRect]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', (p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      audio.unlockAndStartBgm(this);
      onClick();
    });
    return c;
  }

  private createActionButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(hover ? 0x25d8f5 : 0x12a4bf, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(2, 0x8ef9ff, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: h < 42 ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#031924',
      })
      .setOrigin(0.5);

    c.add([g, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', (p: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      audio.unlockAndStartBgm(this);
      onClick();
    });
    return c;
  }

  private hitTestTrack(
    px: number,
    py: number,
    track: { x: number; y: number; w: number; h: number }
  ): boolean {
    const padY = 22;
    const padX = 10;
    return (
      px >= track.x - padX &&
      px <= track.x + track.w + padX &&
      py >= track.y - padY &&
      py <= track.y + padY
    );
  }

  private updateSliderFromPointer(px: number): void {
    if (this.activeSlider === 'freq') {
      const t = Phaser.Math.Clamp(
        (px - this.layout.freqTrack.x) / this.layout.freqTrack.w,
        0,
        1
      );
      const raw = FREQ_MIN + t * (FREQ_MAX - FREQ_MIN);
      this.frequency = Math.round(raw * 20) / 20; // 0.05 Hz clean snapping
    } else if (this.activeSlider === 'amp') {
      const t = Phaser.Math.Clamp(
        (px - this.layout.ampTrack.x) / this.layout.ampTrack.w,
        0,
        1
      );
      const raw = AMP_MIN + t * (AMP_MAX - AMP_MIN);
      this.amplitude = Math.round(raw);
    }
  }

  private nudgeFrequency(delta: number): void {
    if (this.modalOpen !== 'none') return;
    audio.playClick();
    this.frequency = Phaser.Math.Clamp(
      Math.round((this.frequency + delta) * 20) / 20,
      FREQ_MIN,
      FREQ_MAX
    );
  }

  private nudgeAmplitude(delta: number): void {
    if (this.modalOpen !== 'none') return;
    audio.playClick();
    this.amplitude = Phaser.Math.Clamp(Math.round(this.amplitude + delta), AMP_MIN, AMP_MAX);
  }

  private handlePrimaryAction(): void {
    audio.unlockAndStartBgm(this);
    if (this.modalOpen === 'victory') {
      audio.playClick();
      const nextIdx = (this.levelIndex + 1) % LEVELS.length;
      this.scene.restart({ levelIndex: nextIdx });
      return;
    }
    if (this.modalOpen === 'levels') {
      this.closeOverlay();
      return;
    }

    // In active gameplay: if already satisfied, immediately complete lock-in!
    if (this.lastEval.allSatisfied) {
      this.lockProgress = 1;
      this.triggerLevelWin();
    } else {
      audio.playClick();
      this.hintFlashTimer = 0.8;
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.handleContinuousInput(dt);
    this.stepSimulation(dt);
  }

  private handleContinuousInput(dt: number): void {
    if (this.modalOpen !== 'none') return;

    let fDir = 0;
    let aDir = 0;

    if (this.cursors?.left.isDown || this.keyA?.isDown) fDir -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) fDir += 1;
    if (this.cursors?.up.isDown || this.keyW?.isDown) aDir += 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) aDir -= 1;

    // Hardware gamepad support
    try {
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (Math.abs(pad.axes[0] ?? 0) > 0.25) fDir += pad.axes[0];
          if (Math.abs(pad.axes[1] ?? 0) > 0.25) aDir -= pad.axes[1];
          if (pad.buttons[14]?.pressed) fDir -= 1;
          if (pad.buttons[15]?.pressed) fDir += 1;
          if (pad.buttons[12]?.pressed) aDir += 1;
          if (pad.buttons[13]?.pressed) aDir -= 1;
        }
      }
    } catch {
      // Ignore gamepad API errors
    }

    if (fDir !== 0) {
      this.frequency = Phaser.Math.Clamp(this.frequency + fDir * 0.75 * dt, FREQ_MIN, FREQ_MAX);
    }
    if (aDir !== 0) {
      this.amplitude = Phaser.Math.Clamp(this.amplitude + aDir * 48 * dt, AMP_MIN, AMP_MAX);
    }
  }

  public stepSimulation(dt: number): void {
    // Advance wave phase & wavefront
    this.phase += 2 * Math.PI * this.frequency * dt;
    if (this.frontX < TANK_LENGTH + 60) {
      this.frontX += this.level.waveSpeed * dt * 1.4;
    }

    // Rotate motorized paddle wheel proportionally to frequency
    this.paddleWheel.rotation += 2 * Math.PI * this.frequency * dt * 0.48;

    // Evaluate physics state
    this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
    const ev = this.lastEval;

    // Detect individual gate transitions for glowing ripple flashes & gate pings
    ev.gateResults.forEach((gr, i) => {
      if (gr.satisfied && !this.prevGateSatisfied[i]) {
        const gDef = this.level.gates[i];
        const sx = this.tankToScreenX(gDef.x);
        const sy = this.tankToScreenY(
          gDef.kind === 'crest' ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
        );
        this.spawnRipple(sx, sy, 48, 0x3ef7b8);
        this.spawnSparkles(sx, sy, 8, 0x62ffda);
        audio.playGatePing();
      }
      this.prevGateSatisfied[i] = gr.satisfied;
    });

    if (ev.allSatisfied && !this.prevAllSatisfied && !this.levelWon) {
      audio.playTuningFork();
      this.level.gates.forEach((gDef) => {
        const sx = this.tankToScreenX(gDef.x);
        const sy = this.tankToScreenY(
          gDef.kind === 'crest' ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
        );
        this.spawnRipple(sx, sy, 68, 0x4cffd0);
      });
    }
    this.prevAllSatisfied = ev.allSatisfied;

    // Splash particles & energy waste on overflow or obstacle collisions
    this.splashTimer = Math.max(0, this.splashTimer - dt);
    if (!this.levelWon && (ev.overflowing || ev.beamColliding || ev.hurdleColliding)) {
      const wasteRate = ev.overflowing ? 16 : ev.beamColliding ? 9 : 4;
      this.energyIntegrity = Math.max(20, this.energyIntegrity - wasteRate * dt);

      if (this.splashTimer <= 0) {
        this.splashTimer = 0.16;
        if (ev.overflowing) {
          const sx = this.tankToScreenX(Phaser.Math.Between(120, TANK_LENGTH - 80));
          const sy = this.tankToScreenY(this.level.rimLimit);
          this.spawnSplash(sx, sy, 7, 0x9cfaff);
          audio.playSplash();
        } else if (ev.beamColliding) {
          ev.collidingBeamIndices.forEach((bi) => {
            const b = this.level.beams[bi];
            this.spawnSplash(this.tankToScreenX(b.x), this.tankToScreenY(b.bottomY), 6, 0xffc864);
          });
          audio.playSplash();
        } else if (ev.hurdleColliding) {
          ev.collidingHurdleIndices.forEach((hi) => {
            const h = this.level.hurdles[hi];
            this.spawnSplash(this.tankToScreenX(h.x), this.tankToScreenY(h.topY), 5, 0x7ef2ff);
          });
        }
      }
    }

    // Steady-state resonance lock-in
    const waveReachedGates =
      this.frontX >= (this.level.gates[this.level.gates.length - 1]?.x ?? 200);
    if (!this.levelWon) {
      if (ev.allSatisfied && waveReachedGates) {
        this.lockProgress = Math.min(1, this.lockProgress + dt / 1.55);
        if (this.lockProgress >= 1) {
          this.triggerLevelWin();
        }
      } else {
        this.lockProgress = Math.max(0, this.lockProgress - dt * 1.2);
      }
    }

    if (this.hintFlashTimer > 0) {
      this.hintFlashTimer = Math.max(0, this.hintFlashTimer - dt);
    }

    this.updateParticles(dt);
    this.renderFrame();
    this.syncWindowGame();
  }

  private triggerLevelWin(): void {
    if (this.levelWon) return;
    this.levelWon = true;
    this.winGrade = computeGrade(this.energyIntegrity);
    const score = gradeToScore(this.winGrade, this.energyIntegrity);
    platform.recordLevelWin(this.level.id, this.winGrade, score, LEVELS.length);
    audio.playLevelWin();

    // Celebratory ripples across all gates
    this.level.gates.forEach((gDef) => {
      const sx = this.tankToScreenX(gDef.x);
      const sy = this.tankToScreenY(
        gDef.kind === 'crest' ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
      );
      this.spawnRipple(sx, sy, 92, 0xffe45e);
      this.spawnSparkles(sx, sy, 14, 0x7cffea);
    });

    this.showVictoryOverlay();
  }

  private spawnSplash(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 140) break;
      const angle = Phaser.Math.FloatBetween(-Math.PI * 0.88, -Math.PI * 0.12);
      const speed = Phaser.Math.FloatBetween(65, 175);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.35, 0.7),
        size: Phaser.Math.FloatBetween(2.5, 5.0),
        color,
        gravity: 380,
      });
    }
  }

  private spawnSparkles(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 140) break;
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const speed = Phaser.Math.FloatBetween(40, 115);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.35, 0.65),
        size: Phaser.Math.FloatBetween(2.5, 4.5),
        color,
        gravity: 40,
      });
    }
  }

  private spawnRipple(x: number, y: number, maxRadius: number, color: number): void {
    this.ripples.push({
      x,
      y,
      radius: 10,
      maxRadius,
      life: 0,
      maxLife: 0.65,
      color,
    });
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life += dt;
      if (r.life >= r.maxLife) {
        this.ripples.splice(i, 1);
        continue;
      }
      r.radius = Phaser.Math.Linear(10, r.maxRadius, r.life / r.maxLife);
    }
  }

  private renderFrame(): void {
    const L = this.layout;
    const ev = this.lastEval;
    const lambda = ev.wavelength;

    // 1. Draw Wave (Water or Rope)
    const wg = this.waveGfx;
    wg.clear();

    const samples = 110;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= samples; i++) {
      const lx = (i / samples) * TANK_LENGTH;
      const wy = evaluateWaveY(lx, this.amplitude, lambda, this.phase, this.frontX);
      const clampedWy = Phaser.Math.Clamp(wy, -TANK_HALF_HEIGHT + 6, TANK_HALF_HEIGHT - 4);
      pts.push({
        x: this.tankToScreenX(lx),
        y: this.tankToScreenY(clampedWy),
      });
    }

    if (this.level.medium === 'water') {
      // Translucent cyan water fill
      const fillColor = ev.overflowing ? 0x1fc3e8 : ev.allSatisfied ? 0x16d9c5 : 0x0cb6d9;
      wg.fillStyle(fillColor, 0.36);
      wg.beginPath();
      wg.moveTo(L.tankLeft + 4, L.tankBottom - 4);
      for (const pt of pts) wg.lineTo(pt.x, pt.y);
      wg.lineTo(L.tankRight - 4, L.tankBottom - 4);
      wg.closePath();
      wg.fillPath();

      // Secondary deeper water band
      wg.fillStyle(0x045d7a, 0.28);
      wg.beginPath();
      wg.moveTo(L.tankLeft + 4, L.tankBottom - 4);
      for (const pt of pts) wg.lineTo(pt.x, Math.min(L.tankBottom - 6, pt.y + 18));
      wg.lineTo(L.tankRight - 4, L.tankBottom - 4);
      wg.closePath();
      wg.fillPath();

      // Outer glowing sinusoidal aura
      wg.lineStyle(9, ev.allSatisfied ? 0x3ef7c5 : 0x1ce0ff, 0.24);
      wg.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? wg.moveTo(pt.x, pt.y) : wg.lineTo(pt.x, pt.y)));
      wg.strokePath();

      // Crisp bright sinusoidal crest line
      wg.lineStyle(3.5, ev.allSatisfied ? 0xb5ffea : 0x9cfaff, 0.98);
      wg.strokePath();
    } else {
      // Tension Rope mode: glowing cyan-gold braided wave rope + node beads
      wg.lineStyle(10, 0x26e8ff, 0.22);
      wg.beginPath();
      pts.forEach((pt, idx) => (idx === 0 ? wg.moveTo(pt.x, pt.y) : wg.lineTo(pt.x, pt.y)));
      wg.strokePath();

      wg.lineStyle(4.5, ev.allSatisfied ? 0x7effd4 : 0xd8fbff, 0.96);
      wg.strokePath();

      for (let i = 0; i <= samples; i += 4) {
        const pt = pts[i];
        wg.fillStyle(i % 8 === 0 ? 0xffd84d : 0x54f0ff, 0.95);
        wg.fillCircle(pt.x, pt.y, 3.2);
      }
    }

    // 2. Subtle Phase-Snapshot Guide Curve (shows exact crest/trough alignment from Gate 0!)
    if (this.level.gates.length > 1) {
      const refGate = this.level.gates[0];
      const refAngle = refGate.kind === 'crest' ? Math.PI / 2 : -Math.PI / 2;
      const snapPhase = (2 * Math.PI * refGate.x) / lambda - refAngle;
      wg.lineStyle(1.5, ev.allSatisfied ? 0x4cffc4 : 0xffd84d, 0.35);
      for (let lx = 20; lx < TANK_LENGTH - 12; lx += 12) {
        const y1 = this.amplitude * Math.sin((2 * Math.PI * lx) / lambda - snapPhase);
        const y2 = this.amplitude * Math.sin((2 * Math.PI * (lx + 6)) / lambda - snapPhase);
        wg.lineBetween(
          this.tankToScreenX(lx),
          this.tankToScreenY(Phaser.Math.Clamp(y1, -TANK_HALF_HEIGHT + 8, TANK_HALF_HEIGHT - 8)),
          this.tankToScreenX(lx + 6),
          this.tankToScreenY(Phaser.Math.Clamp(y2, -TANK_HALF_HEIGHT + 8, TANK_HALF_HEIGHT - 8))
        );
      }
    }

    // 3. Draw Buoy Gates, Target Rings, Tank Frame, & Wavelength Caliper
    const fg = this.tankFrontGfx;
    fg.clear();

    this.level.gates.forEach((gate, i) => {
      const gr = ev.gateResults[i];
      const sx = this.tankToScreenX(gate.x);
      const wy = evaluateWaveY(gate.x, this.amplitude, lambda, this.phase, this.frontX);
      const slope = evaluateWaveSlope(gate.x, this.amplitude, lambda, this.phase, this.frontX);

      // Update bobbing yellow buoy sprite
      const buoy = this.buoySprites[i];
      buoy.setPosition(sx, this.tankToScreenY(wy));
      buoy.setRotation(Phaser.Math.Clamp(-Math.atan(slope * 0.42), -0.38, 0.38));

      // Draw Target Gate Ring / Window at [minA, maxA] on +y (crest) or -y (trough)
      const sign = gate.kind === 'crest' ? 1 : -1;
      const yInner = this.tankToScreenY(sign * gate.minA);
      const yOuter = this.tankToScreenY(sign * gate.maxA);
      const topY = Math.min(yInner, yOuter);
      const boxH = Math.max(12, Math.abs(yOuter - yInner));
      const boxW = Math.max(28, 34 * L.scaleX);

      const gateColor = gr.satisfied ? 0x3ef7b8 : gr.ampOk ? 0xffd84d : 0xff7b54;
      fg.fillStyle(gateColor, gr.satisfied ? 0.28 : 0.16);
      fg.fillRoundedRect(sx - boxW / 2, topY, boxW, boxH, 6);
      fg.lineStyle(2.5, gateColor, 0.95);
      fg.strokeRoundedRect(sx - boxW / 2, topY, boxW, boxH, 6);

      // Vertical alignment laser line through gate
      fg.lineStyle(1, gateColor, 0.35);
      fg.lineBetween(sx, L.tankTop + 16, sx, L.tankBottom - 8);

      // Label above/below gate
      const lbl = this.gateLabels[i];
      const lblY = gate.kind === 'crest' ? topY - 14 : topY + boxH + 14;
      lbl.setPosition(sx, Phaser.Math.Clamp(lblY, L.tankTop + 26, L.tankBottom - 16));
      lbl.setText(
        gr.satisfied
          ? gate.kind === 'crest'
            ? '✓ CREST'
            : '✓ TROUGH'
          : gate.kind === 'crest'
            ? 'CREST ▲'
            : 'TROUGH ▼'
      );
      lbl.setColor(gr.satisfied ? '#5bffcb' : '#ffd84d');
    });

    // Live Wavelength Caliper between two adjacent crests
    const c1 = ((this.phase + Math.PI / 2) / (2 * Math.PI)) * lambda;
    let firstCrestX = ((c1 % lambda) + lambda) % lambda;
    if (firstCrestX < 70) firstCrestX += lambda;
    const secondCrestX = firstCrestX + lambda;
    if (secondCrestX <= TANK_LENGTH - 20) {
      const sx1 = this.tankToScreenX(firstCrestX);
      const sx2 = this.tankToScreenX(secondCrestX);
      const calY = Math.max(L.tankTop + 34, this.tankToScreenY(this.amplitude) - 18);
      fg.lineStyle(2, 0x72f5ff, 0.85);
      fg.lineBetween(sx1, calY, sx2, calY);
      fg.lineBetween(sx1, calY - 5, sx1, calY + 6);
      fg.lineBetween(sx2, calY - 5, sx2, calY + 6);
      this.txtCaliper
        .setVisible(true)
        .setPosition((sx1 + sx2) / 2, calY - 12)
        .setText(`λ = ${Math.round(lambda)} px`);
    } else {
      this.txtCaliper.setVisible(false);
    }

    // Outer glass tank rim
    const frameColor = ev.overflowing
      ? 0xff5a5f
      : ev.allSatisfied
        ? 0x3ef7b8
        : 0x3ce8ff;
    fg.lineStyle(3, frameColor, 0.85);
    fg.strokeRoundedRect(L.tankLeft, L.tankTop, L.tankW, L.tankH, 10);

    // 4. Draw Particles & Ripples
    const vg = this.vfxGfx;
    vg.clear();
    for (const r of this.ripples) {
      const alpha = 1 - r.life / r.maxLife;
      vg.lineStyle(3, r.color, alpha * 0.9);
      vg.strokeCircle(r.x, r.y, r.radius);
    }
    for (const p of this.particles) {
      const alpha = 1 - p.life / p.maxLife;
      vg.fillStyle(p.color, alpha);
      vg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
    }

    // 5. Draw Sliders & Lock Progress Bar
    this.renderSliders();

    // 6. Update Telemetry Texts
    this.txtFormula.setText(
      `v = f·λ   |   f: ${this.frequency.toFixed(2)} Hz   λ: ${Math.round(lambda)} px   A: ${Math.round(this.amplitude)} px`
    );
    this.txtEnergy.setText(
      `E ∝ A²: ${ev.energy.toFixed(1)} u   |   GATES: ${ev.gatesSatisfied}/${ev.totalGates}   |   INTEGRITY: ${Math.round(this.energyIntegrity)}%`
    );
    this.txtFreqVal.setText(`${this.frequency.toFixed(2)} Hz`);
    this.txtAmpVal.setText(`${Math.round(this.amplitude)} px`);

    const statusCol =
      ev.statusSeverity === 'ok'
        ? '#5bffcb'
        : ev.statusSeverity === 'error'
          ? '#ff7578'
          : ev.statusSeverity === 'warn'
            ? '#ffd84d'
            : '#9ee9f8';
    this.txtStatus.setText(ev.statusMessage).setColor(statusCol);

    if (this.lockProgress > 0.02 && !this.levelWon) {
      this.txtLockPct.setText(`LOCKING ${Math.round(this.lockProgress * 100)}%`);
    } else if (ev.allSatisfied) {
      this.txtLockPct.setText('LOCK NOW ✓');
    } else {
      this.txtLockPct.setText('LOCK & MEASURE');
    }

    if (this.hintFlashTimer > 0) {
      this.txtHintBanner.setColor('#ffe866');
    } else {
      this.txtHintBanner.setColor('#b6effa');
    }
  }

  private renderSliders(): void {
    const L = this.layout;
    const g = this.sliderGfx;
    g.clear();

    // Frequency Track
    const ft = L.freqTrack;
    const fNorm = (this.frequency - FREQ_MIN) / (FREQ_MAX - FREQ_MIN);
    g.fillStyle(0x0a2b3d, 1);
    g.fillRoundedRect(ft.x, ft.y - ft.h / 2, ft.w, ft.h, ft.h / 2);
    g.fillStyle(0x28d7f5, 1);
    g.fillRoundedRect(ft.x, ft.y - ft.h / 2, Math.max(ft.h, ft.w * fNorm), ft.h, ft.h / 2);
    g.lineStyle(1.5, 0x72f5ff, 0.8);
    g.strokeRoundedRect(ft.x, ft.y - ft.h / 2, ft.w, ft.h, ft.h / 2);
    const fThumbX = ft.x + ft.w * fNorm;
    g.fillStyle(0xe8fbff, 1);
    g.fillCircle(fThumbX, ft.y, L.compact ? 11 : 13);
    g.lineStyle(2.5, 0x12a4bf, 1);
    g.strokeCircle(fThumbX, ft.y, L.compact ? 11 : 13);

    // Amplitude Track
    const at = L.ampTrack;
    const aNorm = (this.amplitude - AMP_MIN) / (AMP_MAX - AMP_MIN);
    g.fillStyle(0x0a2b3d, 1);
    g.fillRoundedRect(at.x, at.y - at.h / 2, at.w, at.h, at.h / 2);
    const aCol = this.lastEval.overflowing ? 0xff5a5f : 0xffd53d;
    g.fillStyle(aCol, 1);
    g.fillRoundedRect(at.x, at.y - at.h / 2, Math.max(at.h, at.w * aNorm), at.h, at.h / 2);
    g.lineStyle(1.5, 0xffe885, 0.8);
    g.strokeRoundedRect(at.x, at.y - at.h / 2, at.w, at.h, at.h / 2);
    const aThumbX = at.x + at.w * aNorm;
    g.fillStyle(0xfffbe6, 1);
    g.fillCircle(aThumbX, at.y, L.compact ? 11 : 13);
    g.lineStyle(2.5, 0xc79000, 1);
    g.strokeCircle(aThumbX, at.y, L.compact ? 11 : 13);

    // Subtle Lock-In Progress bar along bottom of tank
    if (this.lockProgress > 0.01) {
      const barW = L.tankW * this.lockProgress;
      g.fillStyle(0x3ef7b8, 0.92);
      g.fillRect(L.tankLeft + 4, L.tankBottom - 6, Math.max(0, barW - 8), 5);
    }
  }

  private showVictoryOverlay(): void {
    this.modalOpen = 'victory';
    this.overlayContainer.removeAll(true);
    const { w, h, compact } = this.layout;

    // Dim backdrop
    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x020d16, 0.72).setInteractive();
    this.overlayContainer.add(dimmer);

    const cardW = Math.min(w - 32, compact ? 460 : 540);
    const cardH = compact ? 270 : 320;
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x051c2c, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    card.lineStyle(3, 0x3ef7b8, 0.95);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    this.overlayContainer.add(card);

    const grade = this.winGrade ?? 'A';
    const gradeCol =
      grade === 'S' ? '#5bffcb' : grade === 'A' ? '#ffd84d' : grade === 'B' ? '#6be8ff' : '#ff9f6b';

    const hdr = this.add
      .text(cx, cy - cardH / 2 + (compact ? 24 : 32), `LAB ${this.level.id} CALIBRATION COMPLETE`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '25px',
        fontStyle: 'bold',
        color: '#e8fbff',
      })
      .setOrigin(0.5);

    const gradeTxt = this.add
      .text(cx, cy - (compact ? 36 : 44), `GRADE ${grade}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '40px' : '50px',
        fontStyle: 'bold',
        color: gradeCol,
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy + (compact ? 8 : 14),
        `f = ${this.frequency.toFixed(2)} Hz   •   λ = ${Math.round(this.lastEval.wavelength)} px   •   A = ${Math.round(this.amplitude)} px\nEnergy Integrity: ${Math.round(this.energyIntegrity)}%   •   Score: ${gradeToScore(grade, this.energyIntegrity)}`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '13px',
          color: '#b4f2ff',
          align: 'center',
          lineSpacing: 5,
        }
      )
      .setOrigin(0.5);

    const takeaway = this.add
      .text(cx, cy + (compact ? 54 : 68), this.level.takeaway, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '13px' : '14px',
        color: '#8ee6d2',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);

    const isLast = this.levelIndex >= LEVELS.length - 1;
    const btnY = cy + cardH / 2 - (compact ? 34 : 42);
    const replayBtn = this.createSmallButton(cx - 95, btnY, 150, 44, 'REPLAY LAB', () => {
      audio.playClick();
      this.scene.restart({ levelIndex: this.levelIndex });
    });
    const nextBtn = this.createActionButton(
      cx + 95,
      btnY,
      170,
      44,
      isLast ? 'PLAY AGAIN' : 'NEXT LAB →',
      () => {
        audio.playClick();
        const nextIdx = isLast ? 0 : this.levelIndex + 1;
        this.scene.restart({ levelIndex: nextIdx });
      }
    );

    this.overlayContainer.add([hdr, gradeTxt, stats, takeaway, replayBtn, nextBtn]);
  }

  private showLevelSelectOverlay(): void {
    this.modalOpen = 'levels';
    this.overlayContainer.removeAll(true);
    const { w, h, compact } = this.layout;

    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x020d16, 0.78).setInteractive();
    this.overlayContainer.add(dimmer);

    const cardW = Math.min(w - 28, compact ? 580 : 680);
    const cardH = Math.min(h - 24, compact ? 310 : 380);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x051c2c, 0.97);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    card.lineStyle(2.5, 0x35e6ff, 0.9);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    this.overlayContainer.add(card);

    const hdr = this.add
      .text(cx, cy - cardH / 2 + 26, 'SELECT WAVE TANK EXPERIMENT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '18px' : '22px',
        fontStyle: 'bold',
        color: '#e8fbff',
      })
      .setOrigin(0.5);
    this.overlayContainer.add(hdr);

    // 3x2 Grid of 6 Labs
    const cols = 3;
    const rows = 2;
    const gap = compact ? 10 : 14;
    const cellW = Math.floor((cardW - 40 - gap * (cols - 1)) / cols);
    const cellH = Math.floor((cardH - 116 - gap * (rows - 1)) / rows);
    const startX = cx - cardW / 2 + 20 + cellW / 2;
    const startY = cy - cardH / 2 + 56 + cellH / 2;

    LEVELS.forEach((lvl, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = startX + col * (cellW + gap);
      const by = startY + row * (cellH + gap);

      const tile = this.add.container(bx, by);
      const g = this.add.graphics();
      const isCurrent = idx === this.levelIndex;
      const bestGrade = platform.save.bestGrades[lvl.id];

      const draw = (hover: boolean) => {
        g.clear();
        g.fillStyle(hover ? 0x104057 : isCurrent ? 0x0c3447 : 0x072434, 1);
        g.fillRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 10);
        g.lineStyle(2, isCurrent ? 0x58f4ff : bestGrade ? 0x3ef7b8 : 0x26758f, 0.95);
        g.strokeRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 10);
      };
      draw(false);

      const numTxt = this.add
        .text(-cellW / 2 + 10, -cellH / 2 + 8, `LAB ${lvl.id}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#7ef2ff',
        })
        .setOrigin(0, 0);

      const gradeTxt = this.add
        .text(cellW / 2 - 10, -cellH / 2 + 8, bestGrade ? `GRADE ${bestGrade}` : lvl.medium.toUpperCase(), {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: bestGrade ? '#5bffcb' : '#ffd84d',
        })
        .setOrigin(1, 0);

      const titleTxt = this.add
        .text(0, 8, lvl.title, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#ffffff',
          align: 'center',
          wordWrap: { width: cellW - 16 },
        })
        .setOrigin(0.5);

      tile.add([g, numTxt, gradeTxt, titleTxt]);
      tile.setSize(cellW, cellH);
      tile.setInteractive({ useHandCursor: true });
      tile.on('pointerover', () => draw(true));
      tile.on('pointerout', () => draw(false));
      tile.on('pointerdown', () => {
        audio.playClick();
        this.scene.restart({ levelIndex: idx });
      });

      this.overlayContainer.add(tile);
    });

    const closeBtn = this.createSmallButton(
      cx,
      cy + cardH / 2 - 28,
      140,
      38,
      'CLOSE',
      () => {
        audio.playClick();
        this.closeOverlay();
      }
    );
    this.overlayContainer.add(closeBtn);
  }

  private closeOverlay(): void {
    this.modalOpen = 'none';
    this.overlayContainer.removeAll(true);
  }

  private syncWindowGame(): void {
    if (!window.game) return;
    const s = window.game.state;
    s.screen = this.levelWon ? 'victory' : 'playing';
    s.score = platform.getTotalScore();
    s.lives = Math.max(1, Math.ceil(this.energyIntegrity / 34));
    s.level = this.level.id;
    s.totalLevels = LEVELS.length;
    s.frequency = Number(this.frequency.toFixed(2));
    s.amplitude = Math.round(this.amplitude);
    s.wavelength = Math.round(this.lastEval.wavelength);
    s.waveSpeed = this.level.waveSpeed;
    s.energy = Number(this.lastEval.energy.toFixed(1));
    s.gatesSatisfied = this.lastEval.gatesSatisfied;
    s.totalGates = this.lastEval.totalGates;
    s.lockProgress = Number(this.lockProgress.toFixed(2));
    s.overflowing = this.lastEval.overflowing;
    s.energyIntegrity = Math.round(this.energyIntegrity);
    s.grade = this.winGrade;
    s.player = {
      x: this.researcher?.x ?? 0,
      y: this.researcher?.y ?? 0,
      frequency: s.frequency,
      amplitude: s.amplitude,
    };
  }
}
