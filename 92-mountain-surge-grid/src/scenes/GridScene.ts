import Phaser from 'phaser';
import { GridAudio } from '../systems/audio';
import { GridSimulation, STEP_DOWN_DENOMS, STEP_UP_RATIOS } from '../systems/gridSim';
import { hapticTap, isCoarsePointer, loadProgress, saveProgress } from '../platform';
import type { BreakerId, SavedProgress } from '../types';

const WORLD_W = 1400;
const WORLD_H = 760;

// Key world coordinates (inside 1400x760 worldRoot)
const TURBINE_POS: ReadonlyArray<{ x: number; y: number }> = [
  { x: 356, y: 342 },
  { x: 356, y: 506 },
];
const STEP_UP_POS = { x: 632, y: 454 };
const TOWER1_POS = { x: 790, y: 432 };
const TOWER2_POS = { x: 960, y: 432 };
const STEP_DOWN_POS = { x: 1104, y: 458 };
const TOWN_POS = { x: 1286, y: 468 };

const BREAKER_POS: Record<BreakerId, { x: number; y: number }> = {
  gen: { x: 514, y: 424 },
  line: { x: 632, y: 326 },
  town: { x: 1104, y: 332 },
};

interface InteractiveButton {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  sublabel?: Phaser.GameObjects.Text;
  width: number;
  height: number;
}

interface LogVisual {
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  tag: Phaser.GameObjects.Text;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  radius: number;
}

export class GridScene extends Phaser.Scene {
  private sim!: GridSimulation;
  private audio!: GridAudio;
  private progress: SavedProgress = { bestScore: 0, bestEfficiency: 0, shiftsCompleted: 0 };

  // Backdrop & responsive world root
  private backdrop!: Phaser.GameObjects.Image;
  private duskOverlay!: Phaser.GameObjects.Rectangle;
  private worldRoot!: Phaser.GameObjects.Container;

  // Dynamic world graphics
  private damStructureGfx!: Phaser.GameObjects.Graphics;
  private waterGfx!: Phaser.GameObjects.Graphics;
  private fluxGfx!: Phaser.GameObjects.Graphics;
  private powerLineGfx!: Phaser.GameObjects.Graphics;
  private townGlowGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Sprites
  private coilSprites: Phaser.GameObjects.Image[] = [];
  private rotorSprites: Phaser.GameObjects.Image[] = [];
  private stepUpSprite!: Phaser.GameObjects.Image;
  private stepDownSprite!: Phaser.GameObjects.Image;
  private towerSprites: Phaser.GameObjects.Image[] = [];
  private townSprite!: Phaser.GameObjects.Image;

  // Dynamic logs map
  private logVisuals = new Map<number, LogVisual>();
  private particles: FloatingParticle[] = [];

  // In-world controls & labels
  private magnetButtons: InteractiveButton[] = [];
  private turbineReadouts: Phaser.GameObjects.Text[] = [];
  private breakerButtons!: Record<BreakerId, InteractiveButton>;
  private stepUpRatioText!: Phaser.GameObjects.Text;
  private stepUpVoltText!: Phaser.GameObjects.Text;
  private stepDownRatioText!: Phaser.GameObjects.Text;
  private stepDownVoltText!: Phaser.GameObjects.Text;
  private faradayPlateText!: Phaser.GameObjects.Text;
  private lineLossTitleText!: Phaser.GameObjects.Text;
  private lineLossValueText!: Phaser.GameObjects.Text;
  private lineLossPlateGfx!: Phaser.GameObjects.Graphics;
  private townStatusText!: Phaser.GameObjects.Text;

  // Screen-space Top HUD
  private hudRoot!: Phaser.GameObjects.Container;
  private hudBgGfx!: Phaser.GameObjects.Graphics;
  private hudDemandText!: Phaser.GameObjects.Text;
  private hudDeliveredText!: Phaser.GameObjects.Text;
  private hudStabilityLabel!: Phaser.GameObjects.Text;
  private hudStabilityBarGfx!: Phaser.GameObjects.Graphics;
  private hudClockText!: Phaser.GameObjects.Text;
  private hudShiftSubText!: Phaser.GameObjects.Text;
  private hudSparklineGfx!: Phaser.GameObjects.Graphics;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudEffText!: Phaser.GameObjects.Text;
  private muteBtn!: InteractiveButton;
  private pauseBtn!: InteractiveButton;

  // Status banner
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;

  // Overlays (Title, Pause, Victory / GameOver)
  private titleOverlay!: Phaser.GameObjects.Container;
  private endOverlay!: Phaser.GameObjects.Container;
  private endTitleText!: Phaser.GameObjects.Text;
  private endSummaryText!: Phaser.GameObjects.Text;
  private endGradeText!: Phaser.GameObjects.Text;
  private pauseOverlay!: Phaser.GameObjects.Container;

  // Animation accumulators
  private animTime = 0;
  private hudLayout = {
    width: 1280,
    height: 720,
    compact: false,
    barHeight: 74,
    stabX: 20,
    stabY: 48,
    stabW: 240,
    sparkX: 520,
    sparkY: 16,
    sparkW: 220,
    sparkH: 46,
  };

  constructor() {
    super({ key: 'GridScene' });
  }

  create(): void {
    this.animTime = 0;
    this.particles = [];
    this.logVisuals.clear();
    this.coilSprites = [];
    this.rotorSprites = [];
    this.towerSprites = [];
    this.magnetButtons = [];
    this.turbineReadouts = [];

    this.audio = new GridAudio();

    this.sim = new GridSimulation({
      onBreakerTrip: () => {
        this.audio.play('breaker_trip');
        hapticTap(30);
        this.cameras.main.shake(160, 0.004);
      },
      onLogJam: (lane) => {
        this.audio.play('alarm');
        hapticTap(20);
        const pos = TURBINE_POS[lane];
        this.spawnBurst(pos.x - 105, pos.y, 0x7dd3fc, 10);
      },
      onBlackoutWarning: () => {
        this.audio.play('alarm');
      },
      onShiftEnd: (victory) => {
        this.audio.play(victory ? 'victory' : 'breaker_trip');
        this.handleShiftEnd(victory);
      },
    });
    this.sim.resetForNewShift(false);

    void loadProgress().then((p) => {
      this.progress = p;
    });

    // 1. Scenic Backdrop (screen-space, cover-scaled in layout)
    this.backdrop = this.add.image(0, 0, 'valley_backdrop').setOrigin(0.5, 0.5).setDepth(0);
    this.duskOverlay = this.add
      .rectangle(0, 0, 1280, 720, 0x071020, 0.14)
      .setOrigin(0, 0)
      .setDepth(1);

    // 2. World Cross-Section Root
    this.worldRoot = this.add.container(0, 0).setDepth(5);
    this.buildWorldScene();

    // 3. Screen-Space Top HUD & Banner
    this.hudRoot = this.add.container(0, 0).setDepth(40);
    this.buildTopHud();
    this.buildBanner();

    // 4. Title, Pause, and End-of-Shift Overlays
    this.buildTitleOverlay();
    this.buildPauseOverlay();
    this.buildEndOverlay();

    // 5. Keyboard shortcuts
    this.setupKeyboard();

    // 6. Responsive layout + resize subscription
    this.layoutAll(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.audio.updateTurbineHum(0, false);
    });

    // 7. Expose deterministic window.game handle
    this.registerWindowHandle();
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutAll(gameSize.width, gameSize.height);
  }

  private registerWindowHandle(): void {
    const syncState = () => {
      const t = this.sim.telemetry;
      if (!window.game) return;
      window.game.state.screen = this.sim.screen;
      window.game.state.score = Math.round(t.score);
      window.game.state.lives = Math.ceil(t.stability / 25);
      window.game.state.player = {
        stability: Math.round(t.stability),
        deliveredMw: Number(t.deliveredMw.toFixed(1)),
        demandMw: Number(t.demandMw.toFixed(1)),
        stepUpRatio: t.stepUpRatio,
        stepDownDenom: t.stepDownDenom,
        lineLossMw: Number(t.lineLossMw.toFixed(1)),
        shiftRemaining: Number(t.shiftRemaining.toFixed(1)),
      };
    };

    window.game = {
      state: {
        screen: this.sim.screen,
        score: 0,
        lives: 4,
        player: {
          stability: 100,
          deliveredMw: 71.2,
          demandMw: 48,
          stepUpRatio: 5,
          stepDownDenom: 5,
          lineLossMw: 44.8,
          shiftRemaining: 120,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.sim.step(stepDt);
          this.animTime += stepDt;
        }
        this.renderDynamicFrame(0.016);
        syncState();
      },
      pause: () => {
        if (this.sim.screen === 'playing') {
          this.sim.paused = true;
          this.pauseOverlay.setVisible(true);
        }
      },
      resume: () => {
        this.sim.paused = false;
        this.pauseOverlay.setVisible(false);
      },
    };
    syncState();
  }

  private buildWorldScene(): void {
    // Layered graphics inside worldRoot
    this.waterGfx = this.add.graphics();
    this.damStructureGfx = this.add.graphics();
    this.fluxGfx = this.add.graphics();
    this.powerLineGfx = this.add.graphics();
    this.townGlowGfx = this.add.graphics();
    this.fxGfx = this.add.graphics();

    this.worldRoot.add([this.waterGfx, this.damStructureGfx, this.fluxGfx]);

    // Draw static concrete dam cutaway architecture
    this.drawDamArchitecture();

    // Turbines (copper_coil + spinning turbine_rotor)
    for (let i = 0; i < 2; i++) {
      const pos = TURBINE_POS[i];
      const coil = this.add.image(pos.x, pos.y, 'copper_coil').setScale(0.46);
      const rotor = this.add.image(pos.x, pos.y, 'turbine_rotor').setScale(0.36);
      this.coilSprites.push(coil);
      this.rotorSprites.push(rotor);
      this.worldRoot.add([coil, rotor]);

      // Interactive Electromagnet Switch right beside turbine
      const magBtn = this.createButton(
        pos.x + 102,
        pos.y - 4,
        96,
        50,
        `MAG ${i === 0 ? 'A' : 'B'}`,
        '1.0 T',
        () => {
          if (this.sim.screen !== 'playing') return;
          this.audio.unlockAndStart();
          this.sim.cycleMagnet(i as 0 | 1);
          this.audio.play('magnet');
          hapticTap(12);
          this.spawnBurst(pos.x, pos.y, 0x38bdf8, 8);
        }
      );
      this.magnetButtons.push(magBtn);
      this.worldRoot.add(magBtn.container);

      // Live Faraday readout beneath each turbine
      const readout = this.add
        .text(pos.x + 10, pos.y + 66, '300 RPM | ΔΦ/Δt 12.0 | 12kV', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#e2e8f0',
          backgroundColor: '#0f172acc',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5, 0.5);
      this.turbineReadouts.push(readout);
      this.worldRoot.add(readout);
    }

    // Faraday's Law Live Formula Plate at bottom of dam
    const faradayBg = this.add.graphics();
    faradayBg.fillStyle(0x0b1322, 0.9);
    faradayBg.fillRoundedRect(256, 616, 266, 66, 10);
    faradayBg.lineStyle(2, 0xf59e0b, 0.85);
    faradayBg.strokeRoundedRect(256, 616, 266, 66, 10);
    this.worldRoot.add(faradayBg);

    const faradayTitle = this.add
      .text(389, 632, 'FARADAY INDUCTION: ε = -N ΔΦ/Δt', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5);
    this.faradayPlateText = this.add
      .text(389, 658, 'V_gen: 12.0 kV  |  P_gen: 116 MW', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0.5);
    this.worldRoot.add([faradayTitle, this.faradayPlateText]);

    // Step-Up Transformer Substation
    this.stepUpSprite = this.add
      .image(STEP_UP_POS.x, STEP_UP_POS.y, 'transformer_unit')
      .setScale(0.54);
    this.worldRoot.add(this.stepUpSprite);
    this.buildTransformerControls(
      STEP_UP_POS.x,
      572,
      'STEP-UP (N₂/N₁)',
      () => this.onAdjustStepUp(-1),
      () => this.onAdjustStepUp(1),
      true
    );

    // Transmission Towers
    const t1 = this.add.image(TOWER1_POS.x, TOWER1_POS.y, 'transmission_tower').setScale(0.62);
    const t2 = this.add.image(TOWER2_POS.x, TOWER2_POS.y, 'transmission_tower').setScale(0.62);
    this.towerSprites.push(t1, t2);
    this.worldRoot.add([t1, t2]);

    // Step-Down Transformer Substation
    this.stepDownSprite = this.add
      .image(STEP_DOWN_POS.x, STEP_DOWN_POS.y, 'transformer_unit')
      .setScale(0.52);
    this.worldRoot.add(this.stepDownSprite);
    this.buildTransformerControls(
      STEP_DOWN_POS.x,
      572,
      'STEP-DOWN (N₂/N₁)',
      () => this.onAdjustStepDown(-1),
      () => this.onAdjustStepDown(1),
      false
    );

    // Mountain Valley Town
    this.townSprite = this.add.image(TOWN_POS.x, TOWN_POS.y, 'town_village').setScale(0.56);
    this.worldRoot.add([this.townSprite, this.townGlowGfx]);

    // Town status plate
    const townPlate = this.add.graphics();
    townPlate.fillStyle(0x0b1322, 0.88);
    townPlate.fillRoundedRect(TOWN_POS.x - 94, 554, 188, 56, 10);
    townPlate.lineStyle(2, 0x64748b, 0.75);
    townPlate.strokeRoundedRect(TOWN_POS.x - 94, 554, 188, 56, 10);
    this.worldRoot.add(townPlate);

    const townHeader = this.add
      .text(TOWN_POS.x, 570, 'VALLEY HOMES', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#cbd5e1',
      })
      .setOrigin(0.5, 0.5);
    this.townStatusText = this.add
      .text(TOWN_POS.x, 592, '100% POWERED', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setOrigin(0.5, 0.5);
    this.worldRoot.add([townHeader, this.townStatusText]);

    // Power lines drawn over towers & transformers
    this.worldRoot.add(this.powerLineGfx);

    // Floating I²R Line Loss Telemetry Badge centered above valley span
    this.lineLossPlateGfx = this.add.graphics();
    this.worldRoot.add(this.lineLossPlateGfx);
    this.lineLossTitleText = this.add
      .text(875, 218, 'HIGH-VOLTAGE LINE  |  I²R HEAT LOSS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5);
    this.lineLossValueText = this.add
      .text(875, 244, '60 kV  |  1933 A  |  -44.8 MW LOSS', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0.5);
    this.worldRoot.add([this.lineLossTitleText, this.lineLossValueText]);

    // 3 Interactive Circuit Breakers (GEN, LINE, TOWN)
    this.breakerButtons = {
      gen: this.createBreakerControl('gen'),
      line: this.createBreakerControl('line'),
      town: this.createBreakerControl('town'),
    };
    this.worldRoot.add([
      this.breakerButtons.gen.container,
      this.breakerButtons.line.container,
      this.breakerButtons.town.container,
    ]);

    // Particle FX layer on top of world
    this.worldRoot.add(this.fxGfx);
  }

  private drawDamArchitecture(): void {
    const g = this.damStructureGfx;
    g.clear();

    // Valley terrain ground strip beneath substation, towers, and town
    g.fillStyle(0x1e293b, 0.85);
    g.fillRect(520, 520, 880, 240);
    g.fillStyle(0x273647, 0.92);
    g.fillRect(520, 514, 880, 12);

    // Concrete substation pads
    g.fillStyle(0x475569, 1);
    g.fillRoundedRect(STEP_UP_POS.x - 82, 512, 164, 18, 4);
    g.fillRoundedRect(STEP_DOWN_POS.x - 82, 512, 164, 18, 4);

    // Main Concrete Dam Wall Cross-Section (x: 235..535, y: 210..700)
    g.fillStyle(0x64748b, 1);
    g.beginPath();
    g.moveTo(238, 210);
    g.lineTo(445, 210);
    g.lineTo(542, 465);
    g.lineTo(542, 700);
    g.lineTo(238, 700);
    g.closePath();
    g.fillPath();

    // Concrete bevel shading & structural ribs
    g.fillStyle(0x475569, 0.9);
    g.fillRect(238, 210, 20, 490);
    g.lineStyle(3, 0x1e293b, 0.95);
    g.beginPath();
    g.moveTo(238, 210);
    g.lineTo(445, 210);
    g.lineTo(542, 465);
    g.lineTo(542, 700);
    g.lineTo(238, 700);
    g.closePath();
    g.strokePath();

    // Cutaway Turbine Hall Cavern (dark interior behind coils)
    g.fillStyle(0x172133, 0.96);
    g.fillRoundedRect(272, 264, 240, 336, 14);
    g.lineStyle(2, 0x94a3b8, 0.6);
    g.strokeRoundedRect(272, 264, 240, 336, 14);

    // Penstock intake tunnels (from reservoir x=228 into turbines)
    for (const pos of TURBINE_POS) {
      g.fillStyle(0x0f172a, 1);
      g.fillRect(228, pos.y - 26, 78, 52);
      g.lineStyle(3, 0x334155, 1);
      g.strokeRect(228, pos.y - 26, 78, 52);

      // Intake steel trash-rack bars
      g.lineStyle(3, 0x94a3b8, 0.9);
      for (let barY = pos.y - 20; barY <= pos.y + 20; barY += 10) {
        g.lineBetween(232, barY, 246, barY);
      }
    }

    // Dam header label
    const damLabel = this.add
      .text(345, 232, 'HYDRO DAM CUTAWAY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f1f5f9',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    const resLabel = this.add
      .text(118, 226, 'MOUNTAIN RESERVOIR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#bae6fd',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);
    this.worldRoot.add([damLabel, resLabel]);
  }

  private buildTransformerControls(
    cx: number,
    cy: number,
    title: string,
    onDec: () => void,
    onInc: () => void,
    isStepUp: boolean
  ): void {
    const cardW = 176;
    const cardH = 92;
    const bg = this.add.graphics();
    bg.fillStyle(0x0b1322, 0.92);
    bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
    bg.lineStyle(2, isStepUp ? 0x38bdf8 : 0x34d399, 0.8);
    bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
    this.worldRoot.add(bg);

    const header = this.add
      .text(cx, cy - 30, title, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: isStepUp ? '#7dd3fc' : '#6ee7b7',
      })
      .setOrigin(0.5, 0.5);

    const ratioText = this.add
      .text(cx, cy - 2, isStepUp ? '5×' : '1/5', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);

    const voltText = this.add
      .text(cx, cy + 29, isStepUp ? 'LINE: 60 kV' : 'TOWN: 12.0 kV', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5, 0.5);

    const decBtn = this.createButton(cx - 58, cy - 2, 44, 40, '−', undefined, onDec);
    const incBtn = this.createButton(cx + 58, cy - 2, 44, 40, '+', undefined, onInc);

    this.worldRoot.add([header, ratioText, voltText, decBtn.container, incBtn.container]);

    if (isStepUp) {
      this.stepUpRatioText = ratioText;
      this.stepUpVoltText = voltText;
    } else {
      this.stepDownRatioText = ratioText;
      this.stepDownVoltText = voltText;
    }
  }

  private createBreakerControl(id: BreakerId): InteractiveButton {
    const pos = BREAKER_POS[id];
    const labelMap: Record<BreakerId, string> = {
      gen: 'GEN BRK',
      line: 'LINE BRK',
      town: 'TOWN BRK',
    };
    return this.createButton(pos.x, pos.y, 92, 46, labelMap[id], 'CLOSED', () => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStart();
      if (this.sim.resetBreaker(id)) {
        this.audio.play('breaker_reset');
        hapticTap(18);
        this.spawnBurst(pos.x, pos.y, 0x34d399, 12);
      } else {
        this.audio.play('click');
      }
    });
  }

  private onAdjustStepUp(delta: -1 | 1): void {
    if (this.sim.screen !== 'playing') return;
    this.audio.unlockAndStart();
    if (this.sim.adjustStepUp(delta)) {
      this.audio.play('click');
      hapticTap(10);
      this.spawnBurst(STEP_UP_POS.x, STEP_UP_POS.y - 50, 0x38bdf8, 6);
    }
  }

  private onAdjustStepDown(delta: -1 | 1): void {
    if (this.sim.screen !== 'playing') return;
    this.audio.unlockAndStart();
    if (this.sim.adjustStepDown(delta)) {
      this.audio.play('click');
      hapticTap(10);
      this.spawnBurst(STEP_DOWN_POS.x, STEP_DOWN_POS.y - 50, 0x34d399, 6);
    }
  }

  private createButton(
    x: number,
    y: number,
    width: number,
    height: number,
    text: string,
    subtext: string | undefined,
    onClick: () => void
  ): InteractiveButton {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const label = this.add
      .text(0, subtext ? -8 : 0, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: subtext ? '12px' : '20px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0.5);

    container.add([bg, label]);

    let sublabel: Phaser.GameObjects.Text | undefined;
    if (subtext !== undefined) {
      sublabel = this.add
        .text(0, 10, subtext, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#38bdf8',
        })
        .setOrigin(0.5, 0.5);
      container.add(sublabel);
    }

    const btn: InteractiveButton = { container, bg, label, sublabel, width, height };
    this.styleButton(btn, 0x1e293b, 0x475569);

    container.setSize(width, height);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      container.setScale(0.94);
      onClick();
    });
    container.on('pointerup', () => container.setScale(1));
    container.on('pointerout', () => container.setScale(1));

    return btn;
  }

  private styleButton(
    btn: InteractiveButton,
    fillColor: number,
    strokeColor: number,
    fillAlpha = 0.95
  ): void {
    btn.bg.clear();
    btn.bg.fillStyle(fillColor, fillAlpha);
    btn.bg.fillRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 8);
    btn.bg.lineStyle(2, strokeColor, 1);
    btn.bg.strokeRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 8);
  }

  private buildTopHud(): void {
    this.hudBgGfx = this.add.graphics();
    this.hudStabilityBarGfx = this.add.graphics();
    this.hudSparklineGfx = this.add.graphics();

    this.hudDemandText = this.add.text(0, 0, 'DEMAND: 48 MW', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#fbbf24',
    });
    this.hudDeliveredText = this.add.text(0, 0, 'DELIVERED: 71 MW', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#34d399',
    });
    this.hudStabilityLabel = this.add.text(0, 0, 'GRID STABILITY 100%', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#e2e8f0',
    });

    this.hudClockText = this.add
      .text(0, 0, '18:00  |  2:00 LEFT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0);
    this.hudShiftSubText = this.add
      .text(0, 0, 'PEAK EVENING DEMAND WAVE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5, 0);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(1, 0);
    this.hudEffText = this.add
      .text(0, 0, 'EFF: 61%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#7dd3fc',
      })
      .setOrigin(1, 0);

    this.muteBtn = this.createButton(0, 0, 44, 44, 'SFX', undefined, () => {
      this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.muteBtn.label.setText(muted ? 'OFF' : 'SFX');
      this.muteBtn.label.setFontSize(13);
      this.styleButton(this.muteBtn, muted ? 0x334155 : 0x1e293b, muted ? 0xef4444 : 0x38bdf8);
    });
    this.muteBtn.label.setFontSize(13);

    this.pauseBtn = this.createButton(0, 0, 44, 44, 'II', undefined, () => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStart();
      this.audio.play('click');
      this.sim.paused = !this.sim.paused;
      this.pauseOverlay.setVisible(this.sim.paused);
    });
    this.pauseBtn.label.setFontSize(15);

    this.hudRoot.add([
      this.hudBgGfx,
      this.hudStabilityBarGfx,
      this.hudSparklineGfx,
      this.hudDemandText,
      this.hudDeliveredText,
      this.hudStabilityLabel,
      this.hudClockText,
      this.hudShiftSubText,
      this.hudScoreText,
      this.hudEffText,
      this.muteBtn.container,
      this.pauseBtn.container,
    ]);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(45).setVisible(false);
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0.5, 0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(60);

    const scrim = this.add.rectangle(0, 0, 2400, 1400, 0x07101f, 0.58).setOrigin(0.5, 0.5);
    const panel = this.add.graphics();
    panel.fillStyle(0x0c1628, 0.94);
    panel.fillRoundedRect(-330, -195, 660, 390, 16);
    panel.lineStyle(3, 0xf59e0b, 0.92);
    panel.strokeRoundedRect(-330, -195, 660, 390, 16);

    const badge = this.add
      .text(0, -158, 'HYDROELECTRIC POWER GRID SIMULATION', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38bdf8',
      })
      .setOrigin(0.5, 0.5);

    const title = this.add
      .text(0, -112, 'MOUNTAIN SURGE GRID', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#f8fafc',
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    const subtitle = this.add
      .text(
        0,
        -60,
        'Keep the alpine valley electrified through Peak Evening Demand (18:00–22:00).',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#cbd5e1',
          align: 'center',
        }
      )
      .setOrigin(0.5, 0.5);

    const isTouch = isCoarsePointer();
    const verb = isTouch ? 'Tap' : 'Click';
    const bullets = this.add
      .text(
        0,
        24,
        [
          `• FARADAY'S LAW (ε = -N ΔΦ/Δt): ${verb} MAG switches to boost field & clear jammed logs.`,
          `• TRANSFORMERS (V₂/V₁ = N₂/N₁): Step UP voltage to cut I²R heat loss, step DOWN for homes.`,
          `• BREAKERS: ${verb} tripped red breakers to restore power before Grid Stability hits 0%.`,
        ].join('\n'),
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#e2e8f0',
          lineSpacing: 9,
          wordWrap: { width: 590 },
        }
      )
      .setOrigin(0.5, 0.5);

    const startBtn = this.createButton(0, 132, 260, 56, 'START EVENING SHIFT', undefined, () => {
      this.startNewShift();
    });
    startBtn.label.setFontSize(20);
    this.styleButton(startBtn, 0xd97706, 0xfde68a);

    this.titleOverlay.add([scrim, panel, badge, title, subtitle, bullets, startBtn.container]);
  }

  private buildPauseOverlay(): void {
    this.pauseOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
    const scrim = this.add.rectangle(0, 0, 2400, 1400, 0x07101f, 0.65).setOrigin(0.5, 0.5);
    const panel = this.add.graphics();
    panel.fillStyle(0x0c1628, 0.96);
    panel.fillRoundedRect(-190, -110, 380, 220, 14);
    panel.lineStyle(2, 0x38bdf8, 0.9);
    panel.strokeRoundedRect(-190, -110, 380, 220, 14);

    const header = this.add
      .text(0, -64, 'SHIFT PAUSED', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5, 0.5);

    const resumeBtn = this.createButton(0, -2, 200, 48, 'RESUME SHIFT', undefined, () => {
      this.audio.play('click');
      this.sim.paused = false;
      this.pauseOverlay.setVisible(false);
    });
    resumeBtn.label.setFontSize(17);
    this.styleButton(resumeBtn, 0x0284c7, 0x7dd3fc);

    const restartBtn = this.createButton(0, 60, 200, 44, 'RESTART SHIFT', undefined, () => {
      this.pauseOverlay.setVisible(false);
      this.startNewShift();
    });
    restartBtn.label.setFontSize(15);
    this.styleButton(restartBtn, 0x1e293b, 0x64748b);

    this.pauseOverlay.add([scrim, panel, header, resumeBtn.container, restartBtn.container]);
  }

  private buildEndOverlay(): void {
    this.endOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
    const scrim = this.add.rectangle(0, 0, 2400, 1400, 0x07101f, 0.72).setOrigin(0.5, 0.5);
    const panel = this.add.graphics();
    panel.fillStyle(0x0c1628, 0.96);
    panel.fillRoundedRect(-270, -175, 540, 350, 16);
    panel.lineStyle(3, 0xf59e0b, 0.92);
    panel.strokeRoundedRect(-270, -175, 540, 350, 16);

    this.endTitleText = this.add
      .text(0, -124, 'SHIFT COMPLETE!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#34d399',
      })
      .setOrigin(0.5, 0.5);

    this.endGradeText = this.add
      .text(0, -76, 'GRID ENGINEER GRADE: A', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5, 0.5);

    this.endSummaryText = this.add
      .text(0, 8, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#e2e8f0',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0.5);

    const retryBtn = this.createButton(0, 118, 230, 52, 'PLAY NEW SHIFT', undefined, () => {
      this.startNewShift();
    });
    retryBtn.label.setFontSize(18);
    this.styleButton(retryBtn, 0xd97706, 0xfde68a);

    this.endOverlay.add([
      scrim,
      panel,
      this.endTitleText,
      this.endGradeText,
      this.endSummaryText,
      retryBtn.container,
    ]);
  }

  private startNewShift(): void {
    this.audio.unlockAndStart();
    this.audio.play('breaker_reset');
    hapticTap(15);

    // Clear existing log visuals
    for (const vis of this.logVisuals.values()) {
      vis.sprite.destroy();
      vis.ring.destroy();
      vis.tag.destroy();
    }
    this.logVisuals.clear();

    this.sim.resetForNewShift(true);
    this.titleOverlay.setVisible(false);
    this.endOverlay.setVisible(false);
    this.pauseOverlay.setVisible(false);
  }

  private handleShiftEnd(victory: boolean): void {
    const t = this.sim.telemetry;
    const finalScore = Math.round(t.score);
    let grade = 'C';
    if (victory) {
      if (t.avgEfficiencyPct >= 88 && t.stability >= 80) grade = 'S';
      else if (t.avgEfficiencyPct >= 78 && t.stability >= 55) grade = 'A';
      else if (t.avgEfficiencyPct >= 65) grade = 'B';
    } else {
      grade = 'F';
    }

    if (finalScore > this.progress.bestScore) this.progress.bestScore = finalScore;
    if (victory) {
      this.progress.shiftsCompleted += 1;
      if (t.avgEfficiencyPct > this.progress.bestEfficiency) {
        this.progress.bestEfficiency = t.avgEfficiencyPct;
      }
    }
    void saveProgress(this.progress);

    this.endTitleText.setText(victory ? 'VALLEY ELECTRIFIED!' : 'TOTAL GRID BLACKOUT');
    this.endTitleText.setColor(victory ? '#34d399' : '#f87171');
    this.endGradeText.setText(
      victory ? `ENGINEERING GRADE: ${grade}` : `BLACKOUT AT ${t.clockText}  •  TRY AGAIN`
    );
    this.endSummaryText.setText(
      [
        `SCORE: ${finalScore}  (BEST: ${this.progress.bestScore})`,
        `AVG TRANSMISSION EFFICIENCY: ${t.avgEfficiencyPct}%`,
        `PEAK DELIVERED POWER: ${t.peakDeliveredMw} MW`,
        `LOGS CLEARED: ${t.logsCleared}  |  BREAKERS RESET: ${t.breakersReset}`,
      ].join('\n')
    );
    this.endOverlay.setVisible(true);
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ENTER', () => {
      if (this.sim.screen !== 'playing') this.startNewShift();
    });
    kb.on('keydown-SPACE', () => {
      if (this.sim.screen !== 'playing') {
        this.startNewShift();
        return;
      }
      this.audio.unlockAndStart();
      const res = this.sim.quickAction();
      if (res.kind === 'breaker') this.audio.play('breaker_reset');
      else if (res.kind === 'log') this.audio.play('log_clear');
    });
    kb.on('keydown-ONE', () => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStart();
      this.sim.cycleMagnet(0);
      this.audio.play('magnet');
    });
    kb.on('keydown-TWO', () => {
      if (this.sim.screen !== 'playing') return;
      this.audio.unlockAndStart();
      this.sim.cycleMagnet(1);
      this.audio.play('magnet');
    });
    kb.on('keydown-Q', () => this.onAdjustStepUp(-1));
    kb.on('keydown-W', () => this.onAdjustStepUp(1));
    kb.on('keydown-A', () => this.onAdjustStepDown(-1));
    kb.on('keydown-S', () => this.onAdjustStepDown(1));
    kb.on('keydown-M', () => {
      this.audio.unlockAndStart();
      const muted = this.audio.toggleMute();
      this.muteBtn.label.setText(muted ? 'OFF' : 'SFX');
    });
    kb.on('keydown-P', () => {
      if (this.sim.screen !== 'playing') return;
      this.sim.paused = !this.sim.paused;
      this.pauseOverlay.setVisible(this.sim.paused);
    });
  }

  private layoutAll(width: number, height: number): void {
    const safeW = Math.max(320, width);
    const safeH = Math.max(300, height);
    const compact = safeW < 900 || safeH < 460;
    const barHeight = compact ? 58 : 74;

    // 1. Cover-scale scenic backdrop to fill viewport with no letterboxing
    const bgScale = Math.max(safeW / 2048, safeH / 1024);
    this.backdrop.setPosition(safeW / 2, safeH / 2).setScale(bgScale);
    this.duskOverlay.setSize(safeW, safeH);

    // 2. Fit 1400x760 world cleanly below the Top HUD
    const availH = safeH - barHeight;
    const worldScale = Math.min(safeW / WORLD_W, availH / (WORLD_H - 90));
    const clampedScale = Math.max(0.35, Math.min(1.25, worldScale));
    const offsetX = (safeW - WORLD_W * clampedScale) / 2;
    const offsetY = barHeight + (availH - (WORLD_H - 90) * clampedScale) / 2 - 90 * clampedScale;
    this.worldRoot.setPosition(offsetX, offsetY).setScale(clampedScale);

    // 3. Layout Top HUD bar
    const leftPad = compact ? 54 : 16; // leave room for host Play menu on phones
    const rightPad = 14;
    const stabW = compact ? Math.min(180, safeW * 0.24) : Math.min(260, safeW * 0.24);
    const sparkW = compact ? Math.min(150, safeW * 0.2) : Math.min(230, safeW * 0.22);
    const sparkH = compact ? 24 : 30;
    const sparkX = safeW / 2 - sparkW / 2;
    const sparkY = compact ? 29 : 39;

    this.hudLayout = {
      width: safeW,
      height: safeH,
      compact,
      barHeight,
      stabX: leftPad,
      stabY: compact ? 38 : 48,
      stabW,
      sparkX,
      sparkY,
      sparkW,
      sparkH,
    };

    // Draw top HUD dark translucent bar
    this.hudBgGfx.clear();
    this.hudBgGfx.fillStyle(0x09111f, 0.92);
    this.hudBgGfx.fillRect(0, 0, safeW, barHeight);
    this.hudBgGfx.lineStyle(2, 0x334155, 0.9);
    this.hudBgGfx.lineBetween(0, barHeight, safeW, barHeight);

    const fontSmall = compact ? '11px' : '13px';
    const fontMed = compact ? '12px' : '14px';

    this.hudDeliveredText.setFontSize(fontMed).setPosition(leftPad, compact ? 6 : 10);
    this.hudDemandText
      .setFontSize(fontMed)
      .setPosition(leftPad + (compact ? 112 : 148), compact ? 6 : 10);
    this.hudStabilityLabel.setFontSize(fontSmall).setPosition(leftPad, compact ? 23 : 30);

    this.hudClockText.setFontSize(fontMed).setPosition(safeW / 2, compact ? 5 : 8);
    this.hudShiftSubText
      .setFontSize(compact ? '9px' : '11px')
      .setPosition(safeW / 2, compact ? 19 : 23)
      .setVisible(!compact);

    const btnY = barHeight / 2;
    const pauseX = safeW - rightPad - 22;
    const muteX = pauseX - 52;
    this.pauseBtn.container.setPosition(pauseX, btnY);
    this.muteBtn.container.setPosition(muteX, btnY);

    const scoreRight = muteX - 32;
    this.hudScoreText.setFontSize(fontMed).setPosition(scoreRight, compact ? 10 : 14);
    this.hudEffText.setFontSize(fontSmall).setPosition(scoreRight, compact ? 30 : 38);

    // Banner just below HUD
    this.bannerContainer.setPosition(safeW / 2, barHeight + 24);

    // Center overlays & scale to fit cleanly on small screens
    const overlayScale = Math.min(1, (safeW - 32) / 680, (safeH - 28) / 410);
    this.titleOverlay.setPosition(safeW / 2, safeH / 2).setScale(overlayScale);
    this.endOverlay.setPosition(safeW / 2, safeH / 2).setScale(Math.min(1, (safeW - 32) / 560, (safeH - 28) / 370));
    this.pauseOverlay.setPosition(safeW / 2, safeH / 2).setScale(Math.min(1, (safeW - 32) / 400, (safeH - 28) / 240));
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.animTime += dt;
    this.sim.step(dt);

    // Update turbine hum audio
    const avgRpmNorm =
      (this.sim.turbines[0].rpm + this.sim.turbines[1].rpm) / 600;
    this.audio.updateTurbineHum(avgRpmNorm, this.sim.screen === 'playing' && !this.sim.paused);

    // Update particles
    this.updateParticles(dt);

    // Render all dynamic visuals & telemetry
    this.renderDynamicFrame(dt);

    // Sync window.game handle
    if (window.game) {
      const t = this.sim.telemetry;
      window.game.state.screen = this.sim.screen;
      window.game.state.score = Math.round(t.score);
      window.game.state.lives = Math.ceil(t.stability / 25);
      window.game.state.player = {
        stability: Math.round(t.stability),
        deliveredMw: Number(t.deliveredMw.toFixed(1)),
        demandMw: Number(t.demandMw.toFixed(1)),
        stepUpRatio: t.stepUpRatio,
        stepDownDenom: t.stepDownDenom,
        lineLossMw: Number(t.lineLossMw.toFixed(1)),
        shiftRemaining: Number(t.shiftRemaining.toFixed(1)),
      };
    }
  }

  private renderDynamicFrame(_dt: number): void {
    const t = this.sim.telemetry;

    // Dusk progression darkening smoothly across 18:00 -> 22:00
    const shiftFrac = t.shiftElapsed / t.shiftDuration;
    this.duskOverlay.setFillStyle(0x060d1c, 0.12 + shiftFrac * 0.28);

    this.renderWaterAndPenstocks();
    this.renderTurbinesAndFlux();
    this.syncLogVisuals();
    this.renderPowerLines();
    this.renderTownWindows();
    this.renderBreakersAndTransformers();
    this.renderParticles();
    this.renderTopHud();
    this.renderBanner();
  }

  private renderWaterAndPenstocks(): void {
    const g = this.waterGfx;
    g.clear();

    // Mountain Reservoir body (x: 0..242, y: 248..700)
    g.fillStyle(0x0ea5e9, 0.56);
    g.beginPath();
    g.moveTo(0, 700);
    g.lineTo(0, 250);
    for (let x = 0; x <= 242; x += 16) {
      const waveY = 250 + Math.sin(x * 0.045 + this.animTime * 2.4) * 4.5;
      g.lineTo(x, waveY);
    }
    g.lineTo(242, 700);
    g.closePath();
    g.fillPath();

    // Deeper water gradient layer
    g.fillStyle(0x0369a1, 0.5);
    g.fillRect(0, 320, 242, 380);

    // Surface shimmer foam
    g.lineStyle(3, 0xe0f2fe, 0.72);
    g.beginPath();
    for (let x = 0; x <= 240; x += 12) {
      const waveY = 250 + Math.sin(x * 0.045 + this.animTime * 2.4) * 4.5;
      if (x === 0) g.moveTo(x, waveY);
      else g.lineTo(x, waveY);
    }
    g.strokePath();

    // Animated intake flow streaks inside penstocks
    for (let i = 0; i < 2; i++) {
      const turb = this.sim.turbines[i];
      const pos = TURBINE_POS[i];
      const flowSpeed = turb.jammedByLogId !== null ? 0.12 : 1.0;

      // Water stream inside conduit
      g.fillStyle(0x38bdf8, turb.jammedByLogId !== null ? 0.28 : 0.62);
      g.fillRect(236, pos.y - 18, 72, 36);

      // Animated white foam dashes rushing into turbine
      g.lineStyle(3, 0xe0f2fe, turb.jammedByLogId !== null ? 0.25 : 0.8);
      for (let k = 0; k < 3; k++) {
        const phase = ((this.animTime * 2.2 * flowSpeed + k * 0.33) % 1) * 68;
        const sx = 236 + phase;
        const sy = pos.y - 8 + k * 8;
        g.lineBetween(sx, sy, Math.min(306, sx + 14), sy);
      }
    }

    // Tailrace river discharge at bottom right of dam
    g.fillStyle(0x0284c7, 0.55);
    g.fillRect(535, 650, 865, 55);
    g.lineStyle(2, 0xbae6fd, 0.5);
    for (let k = 0; k < 6; k++) {
      const rx = 545 + ((this.animTime * 90 + k * 140) % 840);
      g.lineBetween(rx, 668 + (k % 2) * 10, rx + 36, 668 + (k % 2) * 10);
    }
  }

  private renderTurbinesAndFlux(): void {
    const g = this.fluxGfx;
    g.clear();

    for (let i = 0; i < 2; i++) {
      const turb = this.sim.turbines[i];
      const pos = TURBINE_POS[i];

      // Rotate rotor sprite
      this.rotorSprites[i].setRotation(turb.angle);

      // Glowing magnetic field rings when electromagnet is ON
      if (turb.magnetLevel > 0) {
        const pulse = 0.72 + Math.sin(this.animTime * 6 + i) * 0.28;
        const fieldColor = turb.magnetLevel === 2 ? 0xf59e0b : 0x38bdf8;
        const radius = 56 + (turb.magnetLevel === 2 ? 6 : 2);
        g.lineStyle(turb.magnetLevel === 2 ? 4 : 2.5, fieldColor, 0.55 * pulse);
        g.strokeCircle(pos.x, pos.y, radius);

        // Induced current aura when actually spinning (ΔΦ/Δt > 0!)
        if (turb.fluxRateWbS > 0.5) {
          g.lineStyle(3, 0xfde047, Math.min(0.85, turb.fluxRateWbS / 20));
          g.strokeCircle(pos.x, pos.y, 44);
        }
      }

      // Update magnet toggle button appearance
      const btn = this.magnetButtons[i];
      if (turb.magnetLevel === 0) {
        this.styleButton(btn, 0x1e293b, 0x64748b);
        btn.sublabel?.setText('OFF (0T)').setColor('#94a3b8');
      } else if (turb.magnetLevel === 1) {
        this.styleButton(btn, 0x0c4a6e, 0x38bdf8);
        btn.sublabel?.setText('1.0 T').setColor('#7dd3fc');
      } else {
        this.styleButton(btn, 0x78350f, 0xfbbf24);
        btn.sublabel?.setText('BOOST 1.6T').setColor('#fde047');
      }

      // Update Faraday readout below turbine
      const jammedTag = turb.jammedByLogId !== null ? ' [JAM!]' : '';
      this.turbineReadouts[i].setText(
        `${Math.round(turb.rpm)} RPM | ΔΦ/Δt ${turb.fluxRateWbS.toFixed(1)} | ${turb.inducedKv.toFixed(1)}kV${jammedTag}`
      );
      this.turbineReadouts[i].setColor(
        turb.jammedByLogId !== null
          ? '#f87171'
          : turb.fluxRateWbS < 0.5
          ? '#94a3b8'
          : '#e2e8f0'
      );
    }

    // Faraday plate summary
    const t = this.sim.telemetry;
    this.faradayPlateText.setText(
      `V_gen: ${t.genVoltageKv.toFixed(1)} kV  |  P_gen: ${Math.round(t.generatedMw)} MW`
    );
  }

  private syncLogVisuals(): void {
    const activeIds = new Set<number>();

    for (const log of this.sim.logs) {
      activeIds.add(log.id);
      let vis = this.logVisuals.get(log.id);
      const laneY = TURBINE_POS[log.lane].y;
      const worldX = 36 + log.x * 188;
      const worldY = laneY + log.yOffset + Math.sin(log.bobPhase) * 4;

      if (!vis) {
        const sprite = this.add
          .image(worldX, worldY, 'floating_log')
          .setScale(0.38)
          .setInteractive({ useHandCursor: true });
        sprite.on('pointerdown', () => {
          if (this.sim.screen !== 'playing') return;
          this.audio.unlockAndStart();
          if (this.sim.clearLog(log.id)) {
            this.audio.play('log_clear');
            hapticTap(14);
            this.spawnBurst(sprite.x, sprite.y, 0x7dd3fc, 14);
          }
        });

        const ring = this.add.graphics();
        const tag = this.add
          .text(worldX, worldY - 24, 'CLEAR', {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: '12px',
            fontStyle: 'bold',
            color: '#fef08a',
            backgroundColor: '#7f1d1dcc',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5, 0.5);

        this.worldRoot.add([ring, sprite, tag]);
        vis = { sprite, ring, tag };
        this.logVisuals.set(log.id, vis);
      }

      vis.sprite.setPosition(worldX, worldY);
      vis.sprite.setRotation(Math.sin(log.bobPhase * 0.7) * 0.06);
      vis.tag.setPosition(worldX, worldY - 26);
      vis.tag.setText(log.jammed ? 'JAMMED! TAP' : 'LOG');
      vis.tag.setBackgroundColor(log.jammed ? '#b91c1cee' : '#0f172acc');

      vis.ring.clear();
      const pulse = 0.55 + Math.sin(this.animTime * 8) * 0.45;
      vis.ring.lineStyle(log.jammed ? 3 : 2, log.jammed ? 0xef4444 : 0xfbbf24, pulse);
      vis.ring.strokeRoundedRect(worldX - 48, worldY - 20, 96, 40, 12);
    }

    // Destroy cleared logs
    for (const [id, vis] of this.logVisuals.entries()) {
      if (!activeIds.has(id)) {
        vis.sprite.destroy();
        vis.ring.destroy();
        vis.tag.destroy();
        this.logVisuals.delete(id);
      }
    }
  }

  private renderPowerLines(): void {
    const g = this.powerLineGfx;
    g.clear();
    const t = this.sim.telemetry;
    const anyTripped =
      this.sim.breakers.gen.tripped ||
      this.sim.breakers.line.tripped ||
      this.sim.breakers.town.tripped;
    const energized = !anyTripped && t.deliveredMw > 0.5;

    // Color interpolation based on I²R heatRatio (0 = cool cyan/gold, 1 = glowing red-orange!)
    const heat = t.heatRatio;
    const wireColor = !energized
      ? 0x475569
      : heat > 0.55
      ? 0xf97316
      : heat > 0.25
      ? 0xfbbf24
      : 0x38bdf8;
    const glowColor = !energized ? 0x334155 : heat > 0.45 ? 0xef4444 : 0x7dd3fc;

    // 1. Dam Generator Busbar to Step-Up Transformer
    g.lineStyle(4, this.sim.breakers.gen.tripped ? 0x475569 : 0xfbbf24, 0.9);
    g.lineBetween(414, 342, 514, 424);
    g.lineBetween(414, 506, 514, 424);
    g.lineBetween(514, 424, STEP_UP_POS.x - 42, STEP_UP_POS.y - 36);

    // 2. High-Voltage Catenary Spans (continuous across tower cross-arm insulators)
    const t1TopY = TOWER1_POS.y - 26;
    const t1BotY = TOWER1_POS.y + 12;
    const t2TopY = TOWER2_POS.y - 26;
    const t2BotY = TOWER2_POS.y + 12;

    const spans: Array<[number, number, number, number, number]> = [
      // Upper phase line
      [STEP_UP_POS.x + 12, STEP_UP_POS.y - 54, TOWER1_POS.x - 32, t1TopY, 18],
      [TOWER1_POS.x - 32, t1TopY, TOWER1_POS.x + 32, t1TopY, 2],
      [TOWER1_POS.x + 32, t1TopY, TOWER2_POS.x - 32, t2TopY, 22],
      [TOWER2_POS.x - 32, t2TopY, TOWER2_POS.x + 32, t2TopY, 2],
      [TOWER2_POS.x + 32, t2TopY, STEP_DOWN_POS.x - 16, STEP_DOWN_POS.y - 54, 18],
      // Lower phase line
      [STEP_UP_POS.x + 28, STEP_UP_POS.y - 48, TOWER1_POS.x - 42, t1BotY, 20],
      [TOWER1_POS.x - 42, t1BotY, TOWER1_POS.x + 42, t1BotY, 2],
      [TOWER1_POS.x + 42, t1BotY, TOWER2_POS.x - 42, t2BotY, 26],
      [TOWER2_POS.x - 42, t2BotY, TOWER2_POS.x + 42, t2BotY, 2],
      [TOWER2_POS.x + 42, t2BotY, STEP_DOWN_POS.x - 2, STEP_DOWN_POS.y - 48, 20],
    ];

    for (const [x1, y1, x2, y2, sag] of spans) {
      // Thermal heat halo when I²R loss is noticeable
      if (energized && heat > 0.12) {
        const pulse = 0.7 + Math.sin(this.animTime * 9) * 0.3;
        g.lineStyle(10 + heat * 8, glowColor, (0.16 + heat * 0.38) * pulse);
        this.strokeCatenary(g, x1, y1, x2, y2, sag);
      }

      // Main conductor cable
      g.lineStyle(3.2, wireColor, 0.96);
      this.strokeCatenary(g, x1, y1, x2, y2, sag);

      // Flowing current pulse orbs along line
      if (energized) {
        const speed = 0.55 + Math.min(1.2, t.deliveredMw / 110);
        for (let k = 0; k < 2; k++) {
          const u = (this.animTime * speed + k * 0.5) % 1;
          const pt = this.sampleCatenary(x1, y1, x2, y2, sag, u);
          g.fillStyle(heat > 0.55 ? 0xfef08a : 0xe0f2fe, 0.95);
          g.fillCircle(pt.x, pt.y, 4.2);
        }
      }
    }

    // 3. Step-Down Substation to Town Distribution Feeder
    g.lineStyle(3.5, energized ? 0x34d399 : 0x475569, 0.92);
    this.strokeCatenary(
      g,
      STEP_DOWN_POS.x + 26,
      STEP_DOWN_POS.y - 44,
      TOWN_POS.x - 90,
      TOWN_POS.y - 12,
      14
    );

    // Update I²R Line Loss Telemetry Plate
    const plateW = 360;
    const plateH = 62;
    const px = 875 - plateW / 2;
    const py = 200;
    const borderColor = !energized
      ? 0xef4444
      : heat > 0.5
      ? 0xf97316
      : heat > 0.2
      ? 0xfbbf24
      : 0x38bdf8;
    this.lineLossPlateGfx.clear();
    this.lineLossPlateGfx.fillStyle(0x0b1322, 0.9);
    this.lineLossPlateGfx.fillRoundedRect(px, py, plateW, plateH, 10);
    this.lineLossPlateGfx.lineStyle(2, borderColor, 0.9);
    this.lineLossPlateGfx.strokeRoundedRect(px, py, plateW, plateH, 10);

    this.lineLossTitleText.setColor(heat > 0.5 ? '#fb923c' : '#7dd3fc');
    if (anyTripped) {
      this.lineLossValueText.setText('LINE OPEN — RESET TRIPPED BREAKER').setColor('#f87171');
    } else {
      this.lineLossValueText
        .setText(
          `${Math.round(t.lineVoltageKv)} kV | ${Math.round(t.lineCurrentA)} A | I²R -${t.lineLossMw.toFixed(1)} MW`
        )
        .setColor(heat > 0.5 ? '#fca5a5' : heat > 0.2 ? '#fde68a' : '#6ee7b7');
    }
  }

  private sampleCatenary(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    sag: number,
    u: number
  ): { x: number; y: number } {
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
    return { x, y };
  }

  private strokeCatenary(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    sag: number
  ): void {
    g.beginPath();
    const segs = 12;
    for (let i = 0; i <= segs; i++) {
      const pt = this.sampleCatenary(x1, y1, x2, y2, sag, i / segs);
      if (i === 0) g.moveTo(pt.x, pt.y);
      else g.lineTo(pt.x, pt.y);
    }
    g.strokePath();
  }

  private renderTownWindows(): void {
    const g = this.townGlowGfx;
    g.clear();
    const t = this.sim.telemetry;
    const ratio = t.demandMw > 0 ? Math.min(1, t.deliveredMw / t.demandMw) : 1;

    // Coordinates relative to TOWN_POS matching the windows on town_village.png
    const windows: Array<[number, number, number, number]> = [
      [-76, 22, 12, 11],
      [-56, 22, 12, 11],
      [-34, 24, 10, 10],
      [-16, 24, 10, 10],
      [-48, -18, 22, 10],
      [-46, -34, 12, 10],
      [12, 12, 12, 12],
      [42, -32, 10, 14],
      [34, -8, 12, 12],
      [56, -8, 12, 12],
      [64, 26, 12, 12],
      [84, 26, 12, 12],
    ];

    const litCount = Math.round(ratio * windows.length);

    if (litCount > 0) {
      // Soft ambient golden valley village glow
      g.fillStyle(0xfbbf24, 0.14 * ratio);
      g.fillEllipse(TOWN_POS.x, TOWN_POS.y + 8, 240, 110);
    }

    for (let i = 0; i < windows.length; i++) {
      const [dx, dy, w, h] = windows[i];
      if (i < litCount) {
        const flicker =
          ratio < 0.85 ? 0.72 + Math.sin(this.animTime * 16 + i * 2.1) * 0.25 : 0.95;
        g.fillStyle(0xfde047, flicker);
        g.fillRect(TOWN_POS.x + dx, TOWN_POS.y + dy, w, h);
        g.fillStyle(0xf59e0b, 0.32 * flicker);
        g.fillCircle(TOWN_POS.x + dx + w / 2, TOWN_POS.y + dy + h / 2, 14);
      }
    }

    const pct = Math.round(ratio * 100);
    if (pct >= 98) {
      this.townStatusText.setText('100% POWERED').setColor('#34d399');
    } else if (pct > 0) {
      this.townStatusText.setText(`${pct}% BROWNOUT`).setColor('#fbbf24');
    } else {
      this.townStatusText.setText('BLACKOUT — DARK').setColor('#f87171');
    }
  }

  private renderBreakersAndTransformers(): void {
    const t = this.sim.telemetry;

    // Step-Up readout
    this.stepUpRatioText.setText(`${STEP_UP_RATIOS[this.sim.stepUpIndex]}×`);
    this.stepUpVoltText.setText(`LINE: ${Math.round(t.lineVoltageKv)} kV`);
    this.stepUpVoltText.setColor(t.lineVoltageKv > 410 ? '#f87171' : '#e2e8f0');

    // Step-Down readout
    this.stepDownRatioText.setText(`1/${STEP_DOWN_DENOMS[this.sim.stepDownIndex]}`);
    const townColor =
      t.townVoltageStatus === 'high'
        ? '#f87171'
        : t.townVoltageStatus === 'low'
        ? '#fbbf24'
        : '#6ee7b7';
    const townHint =
      t.townVoltageStatus === 'high'
        ? ' HIGH!'
        : t.townVoltageStatus === 'low'
        ? ' LOW!'
        : ' OK';
    this.stepDownVoltText
      .setText(`TOWN: ${t.townVoltageKv.toFixed(1)}kV${townHint}`)
      .setColor(townColor);

    // 3 Circuit Breakers
    for (const id of ['gen', 'line', 'town'] as BreakerId[]) {
      const b = this.sim.breakers[id];
      const btn = this.breakerButtons[id];
      if (b.tripped) {
        const flash = Math.sin(this.animTime * 12) > 0;
        this.styleButton(btn, flash ? 0x991b1b : 0x7f1d1d, flash ? 0xfca5a5 : 0xef4444);
        btn.sublabel?.setText('TRIP! TAP').setColor('#fef08a');
      } else if (b.warningProgress > 0.05) {
        const flash = Math.sin(this.animTime * 14) > 0;
        this.styleButton(btn, flash ? 0x78350f : 0x451a03, 0xfbbf24);
        btn.sublabel?.setText('SURGE!').setColor('#fde047');
      } else {
        this.styleButton(btn, 0x0f2922, 0x10b981);
        btn.sublabel?.setText('CLOSED').setColor('#6ee7b7');
      }
    }
  }

  private renderTopHud(): void {
    const t = this.sim.telemetry;
    const h = this.hudLayout;

    // Delivered vs Demand
    this.hudDeliveredText
      .setText(`OUT: ${Math.round(t.deliveredMw)} MW`)
      .setColor(t.isDeficit ? '#f87171' : '#34d399');
    this.hudDemandText.setText(`DEMAND: ${Math.round(t.demandMw)} MW`);

    // Stability bar
    const stabPct = Math.round(t.stability);
    this.hudStabilityLabel
      .setText(`STABILITY ${stabPct}%${t.isDeficit ? ' (DRAINING!)' : ''}`)
      .setColor(stabPct < 35 ? '#f87171' : t.isDeficit ? '#fbbf24' : '#e2e8f0');

    const g = this.hudStabilityBarGfx;
    g.clear();
    const barH = h.compact ? 11 : 14;
    g.fillStyle(0x1e293b, 1);
    g.fillRoundedRect(h.stabX, h.stabY, h.stabW, barH, 5);
    const fillColor = stabPct < 35 ? 0xef4444 : stabPct < 65 ? 0xf59e0b : 0x10b981;
    const fillW = Math.max(0, (t.stability / 100) * h.stabW);
    if (fillW > 2) {
      g.fillStyle(fillColor, 1);
      g.fillRoundedRect(h.stabX, h.stabY, fillW, barH, 5);
    }
    g.lineStyle(1.5, 0x64748b, 0.85);
    g.strokeRoundedRect(h.stabX, h.stabY, h.stabW, barH, 5);

    // Shift clock & remaining time
    const remMin = Math.floor(t.shiftRemaining / 60);
    const remSec = Math.floor(t.shiftRemaining % 60);
    this.hudClockText.setText(
      `${t.clockText}  |  ${remMin}:${String(remSec).padStart(2, '0')} LEFT`
    );

    // Demand Forecast Sparkline
    const sg = this.hudSparklineGfx;
    sg.clear();
    sg.fillStyle(0x0f172a, 0.9);
    sg.fillRoundedRect(h.sparkX, h.sparkY, h.sparkW, h.sparkH, 5);
    sg.lineStyle(1, 0x334155, 1);
    sg.strokeRoundedRect(h.sparkX, h.sparkY, h.sparkW, h.sparkH, 5);

    const samples = 24;
    sg.lineStyle(2, 0xf59e0b, 0.85);
    sg.beginPath();
    for (let i = 0; i <= samples; i++) {
      const frac = i / samples;
      const d = this.sim.sampleDemandCurve(frac * t.shiftDuration);
      const sx = h.sparkX + 4 + frac * (h.sparkW - 8);
      const sy = h.sparkY + h.sparkH - 4 - ((d - 35) / 115) * (h.sparkH - 8);
      if (i === 0) sg.moveTo(sx, sy);
      else sg.lineTo(sx, sy);
    }
    sg.strokePath();

    // Current position marker on sparkline
    const nowFrac = t.shiftElapsed / t.shiftDuration;
    const nowX = h.sparkX + 4 + nowFrac * (h.sparkW - 8);
    const nowY =
      h.sparkY + h.sparkH - 4 - ((t.demandMw - 35) / 115) * (h.sparkH - 8);
    sg.fillStyle(0x38bdf8, 1);
    sg.fillCircle(nowX, nowY, 4);

    // Score & efficiency
    this.hudScoreText.setText(`SCORE: ${Math.round(t.score)}`);
    this.hudEffText
      .setText(`EFF: ${t.efficiencyPct}%`)
      .setColor(t.efficiencyPct >= 82 ? '#34d399' : t.efficiencyPct >= 60 ? '#fbbf24' : '#f87171');
  }

  private renderBanner(): void {
    const msg = this.sim.statusBanner;
    if (!msg || this.sim.screen !== 'playing') {
      this.bannerContainer.setVisible(false);
      return;
    }
    this.bannerContainer.setVisible(true);
    this.bannerText.setText(msg);
    const padW = Math.min(this.hudLayout.width - 32, this.bannerText.width + 32);
    const padH = 30;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x0f172a, 0.92);
    this.bannerBg.fillRoundedRect(-padW / 2, -padH / 2, padW, padH, 8);
    this.bannerBg.lineStyle(2, 0xf59e0b, 0.9);
    this.bannerBg.strokeRoundedRect(-padW / 2, -padH / 2, padW, padH, 8);
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        color,
        radius: 3 + Math.random() * 3,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 120 * dt;
    }
  }

  private renderParticles(): void {
    const g = this.fxGfx;
    g.clear();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      g.fillCircle(p.x, p.y, p.radius * alpha);
    }
  }
}
