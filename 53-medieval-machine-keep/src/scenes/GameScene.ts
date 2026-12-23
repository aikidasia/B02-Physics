import Phaser from 'phaser';
import { soundManager } from '../audio';
import {
  evaluateContraption,
  LEVER_NOTCHES,
  LEVELS,
  PULLEY_TIERS,
  RAMP_TIERS,
} from '../levels';
import { persistSaveData, vibrateLight } from '../platform';
import { ContraptionMetrics, LevelConfig, SaveData } from '../types';
import {
  createParchmentButton,
  drawParchmentPanel,
  FONT_BODY,
  FONT_DISPLAY,
  PALETTE,
  ParchmentButton,
} from '../ui/ParchmentTheme';

const WORLD_W = 1280;
const WORLD_H = 720;
const GROUND_Y = 540;
const LEVER_LEFT_X = 250;
const LEVER_RIGHT_X = 810;

interface GameSceneData {
  levelId?: number;
  score?: number;
  blueprintsLeft?: number;
}

export class GameScene extends Phaser.Scene {
  private levelIndex = 0;
  private level!: LevelConfig;
  private score = 0;
  private blueprintsLeft = 2;
  private timeRemaining = 75;
  private screenState: 'playing' | 'levelcomplete' | 'victory' | 'gameover' = 'playing';

  // Machine state
  private fulcrumIndex = 2;
  private pulleyLevel = 0;
  private rampIndex = 0;
  private wedgePlaced = false;
  private blueprintActive = false;
  private metrics!: ContraptionMetrics;

  // Simulation state
  private isSimulating = false;
  private simSucceeded = false;
  private simProgress = 0;
  private simDuration = 2.1;
  private strainElapsed = 0;
  private elapsed = 0;
  private tremorTimer = 0;
  private gamepadCooldown = 0;

  // Drag state
  private draggingFulcrum = false;
  private draggingRamp = false;

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private keepWall!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private machineGfx!: Phaser.GameObjects.Graphics;
  private blueprintGfx!: Phaser.GameObjects.Graphics;
  private targetGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;

  private stoneBlock!: Phaser.GameObjects.Image;
  private stoneWeightText!: Phaser.GameObjects.Text;
  private fulcrumSprite?: Phaser.GameObjects.Image;
  private beamSprite?: Phaser.GameObjects.Image;
  private wedgeSprite?: Phaser.GameObjects.Image;
  private upperPulleys: Phaser.GameObjects.Image[] = [];
  private lowerPulleys: Phaser.GameObjects.Image[] = [];
  private builders: Phaser.GameObjects.Sprite[] = [];

  // HUD elements
  private timerBarGfx!: Phaser.GameObjects.Graphics;
  private timerText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private blueprintBtn!: ParchmentButton;
  private muteBtn!: ParchmentButton;
  private heaveBtn!: ParchmentButton;
  private wedgeBtn?: ParchmentButton;

  // Telemetry text
  private loadCrewText!: Phaser.GameObjects.Text;
  private maText!: Phaser.GameObjects.Text;
  private formulaText!: Phaser.GameObjects.Text;
  private effortText!: Phaser.GameObjects.Text;
  private tradeoffText!: Phaser.GameObjects.Text;

  // Feedback toast
  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Graphics;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Modal container
  private modalContainer?: Phaser.GameObjects.Container;

  // Particles
  private dustParticles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: number;
  }[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: GameSceneData): void {
    const requestedId = data?.levelId ?? 1;
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, requestedId - 1));
    this.level = LEVELS[this.levelIndex];
    this.score = data?.score ?? 0;
    this.blueprintsLeft = data?.blueprintsLeft ?? 2;
    this.timeRemaining = this.level.timeLimit;
    this.screenState = 'playing';

    this.fulcrumIndex = this.level.initialFulcrumIndex ?? 2;
    this.pulleyLevel = this.level.initialPulleyLevel ?? 0;
    this.rampIndex = this.level.initialRampIndex ?? 0;
    this.wedgePlaced = false;
    this.blueprintActive = false;

    this.isSimulating = false;
    this.simSucceeded = false;
    this.simProgress = 0;
    this.strainElapsed = 0;
    this.elapsed = 0;
    this.tremorTimer = 0;
    this.draggingFulcrum = false;
    this.draggingRamp = false;
    this.toastTimer = 0;

    this.upperPulleys = [];
    this.lowerPulleys = [];
    this.builders = [];
    this.dustParticles = [];
    this.modalContainer = undefined;
    this.fulcrumSprite = undefined;
    this.beamSprite = undefined;
    this.wedgeSprite = undefined;
    this.wedgeBtn = undefined;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#d8c092');

    // Background & Keep Wall
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'castle_keep_bg').setDepth(0);
    this.keepWall = this.add
      .image(1110, 325, 'castle_keep_wall')
      .setDisplaySize(285, 560)
      .setDepth(3);

    // Drafting grid & target slot graphics
    this.gridGfx = this.add.graphics().setDepth(2);
    this.targetGfx = this.add.graphics().setDepth(4);
    this.machineGfx = this.add.graphics().setDepth(6);
    this.blueprintGfx = this.add.graphics().setDepth(14);
    this.particleGfx = this.add.graphics().setDepth(18);

    this.drawBlueprintGrid();
    this.buildArenaSprites();
    this.buildTopHud();
    this.buildBottomTray();
    this.buildToast();
    this.bindInputs();

    this.recomputeMetrics();
    this.redrawScene();
    this.syncHandle();

    // Intro toast with level objective
    this.showToast(this.level.subtitle, 4.0);

    // Responsive camera framing
    this.applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });
  }

  private getTargetSlotPos(): { x: number; y: number } {
    // Target slot sits cleanly on the left face of the castle keep wall
    const minY = 205;
    const maxY = 425;
    const y = maxY - (maxY - minY) * this.level.targetHeightRatio;
    return { x: 964, y };
  }

  private getLeverNotchX(index: number): number {
    const clamped = Math.max(0, Math.min(LEVER_NOTCHES.length - 1, index));
    return LEVER_LEFT_X + (LEVER_RIGHT_X - LEVER_LEFT_X) * LEVER_NOTCHES[clamped].normX;
  }

  private drawBlueprintGrid(): void {
    const g = this.gridGfx;
    g.clear();

    // Subtle cobblestone courtyard strip
    g.fillStyle(0x8e7c62, 0.72);
    g.fillRect(0, GROUND_Y, WORLD_W, 30);
    g.lineStyle(2.5, PALETTE.inkDark, 0.85);
    g.lineBetween(0, GROUND_Y, WORLD_W, GROUND_Y);

    // Drafting parchment grid overlay in the construction area
    g.lineStyle(1, PALETTE.inkMid, 0.14);
    for (let x = 140; x <= 940; x += 40) {
      g.lineBetween(x, 86, x, GROUND_Y);
    }
    for (let y = 100; y <= GROUND_Y; y += 40) {
      g.lineBetween(140, y, 940, y);
    }

    // Subtle architectural border ticks along the ground rail
    g.lineStyle(2, PALETTE.inkMid, 0.35);
    for (let x = 160; x <= 920; x += 80) {
      g.lineBetween(x, GROUND_Y - 5, x, GROUND_Y + 5);
    }
  }

  private buildArenaSprites(): void {
    const mode = this.level.machineMode;
    const hasLever = mode === 'lever' || mode === 'compound_lever_pulley';
    const hasPulley =
      mode === 'pulley' || mode === 'compound_lever_pulley' || mode === 'grand_keep';
    const hasWedge = Boolean(this.level.needsWedge);

    // Target slot label on the keep wall
    const target = this.getTargetSlotPos();
    this.add
      .text(target.x, target.y, 'TARGET\nSLOT', {
        fontFamily: FONT_DISPLAY,
        fontSize: '15px',
        color: '#f4c44e',
        stroke: '#2b1d12',
        strokeThickness: 3,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(5);

    // Stone block
    this.stoneBlock = this.add.image(810, GROUND_Y - 46, 'stone_block').setScale(0.38).setDepth(9);
    this.stoneWeightText = this.add
      .text(810, GROUND_Y - 40, `${this.level.blockWeight} F`, {
        fontFamily: FONT_DISPLAY,
        fontSize: '20px',
        color: '#fff6e0',
        stroke: '#2b1d12',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(10);

    // Lever beam & draggable fulcrum
    if (hasLever) {
      this.beamSprite = this.add
        .image(530, GROUND_Y - 68, 'wooden_beam')
        .setDisplaySize(LEVER_RIGHT_X - LEVER_LEFT_X + 50, 34)
        .setDepth(8);

      this.fulcrumSprite = this.add
        .image(this.getLeverNotchX(this.fulcrumIndex), GROUND_Y - 30, 'fulcrum_wedge')
        .setScale(0.28)
        .setDepth(9)
        .setInteractive({ useHandCursor: true, draggable: false });

      this.fulcrumSprite.on('pointerdown', () => {
        if (this.screenState !== 'playing' || this.isSimulating) return;
        this.draggingFulcrum = true;
        soundManager.unlockAndStartBgm();
      });

      // Clickable notch hit targets along the lever rail
      LEVER_NOTCHES.forEach((_, idx) => {
        const nx = this.getLeverNotchX(idx);
        const zone = this.add
          .zone(nx, GROUND_Y - 22, 54, 62)
          .setInteractive({ useHandCursor: true })
          .setDepth(11);
        zone.on('pointerdown', () => {
          if (this.screenState !== 'playing' || this.isSimulating) return;
          soundManager.unlockAndStartBgm();
          this.setFulcrum(idx);
          this.draggingFulcrum = true;
        });
      });
    }

    // Pulley wheels (up to 3 upper, 3 lower)
    if (hasPulley) {
      for (let i = 0; i < 3; i++) {
        const up = this.add
          .image(820, 155, 'pulley_wheel')
          .setScale(0.22)
          .setDepth(10)
          .setVisible(false);
        this.upperPulleys.push(up);

        const low = this.add
          .image(820, 420, 'pulley_wheel')
          .setScale(0.2)
          .setDepth(10)
          .setVisible(false);
        this.lowerPulleys.push(low);
      }

      // Clickable pulley rig hotspot on the crane arm
      const craneZone = this.add
        .zone(835, 165, 170, 95)
        .setInteractive({ useHandCursor: true })
        .setDepth(12);
      craneZone.on('pointerdown', () => {
        if (this.screenState !== 'playing' || this.isSimulating) return;
        soundManager.unlockAndStartBgm();
        this.setPulleyLevel((this.pulleyLevel + 1) % PULLEY_TIERS.length);
      });
    }

    // Ramp foot interactive markers
    if (mode === 'ramp_wedge' || mode === 'grand_keep') {
      RAMP_TIERS.forEach((tier, idx) => {
        const zone = this.add
          .zone(tier.footX, GROUND_Y - 12, 86, 62)
          .setInteractive({ useHandCursor: true })
          .setDepth(11);
        zone.on('pointerdown', () => {
          if (this.screenState !== 'playing' || this.isSimulating) return;
          soundManager.unlockAndStartBgm();
          this.setRampIndex(idx);
          this.draggingRamp = true;
        });
      });
    }

    // Lifting wedge sprite & interactive slot
    if (hasWedge) {
      this.wedgeSprite = this.add
        .image(500, GROUND_Y - 18, 'lifting_wedge')
        .setScale(0.28)
        .setDepth(10)
        .setAlpha(0.32)
        .setInteractive({ useHandCursor: true });

      this.wedgeSprite.on('pointerdown', () => {
        if (this.screenState !== 'playing' || this.isSimulating) return;
        soundManager.unlockAndStartBgm();
        this.toggleWedge();
      });
    }

    // Medieval builder crew
    for (let i = 0; i < this.level.crewCount; i++) {
      const b = this.add
        .sprite(200 + i * 44, GROUND_Y, 'builder_heave', 0)
        .setOrigin(0.5, 1)
        .setScale(0.45)
        .setDepth(11);
      b.play('builder_idle_anim');
      this.builders.push(b);
    }
  }

  private buildTopHud(): void {
    const hudGfx = this.add.graphics().setDepth(20);
    // Top parchment strip leaving 64px on far left for host Play menu on phones
    drawParchmentPanel(hudGfx, 68, 8, 1200, 62, 10, PALETTE.parchmentLight);

    // Level navigation & title
    const prevBtn = createParchmentButton(
      this,
      98,
      39,
      38,
      38,
      '◄',
      () => {
        const prev = this.levelIndex > 0 ? this.levelIndex : LEVELS.length;
        this.switchLevel(prev);
      },
      { fontSize: '18px', radius: 6 }
    );
    prevBtn.container.setDepth(22);

    this.add
      .text(255, 39, this.level.title, {
        fontFamily: FONT_DISPLAY,
        fontSize: '21px',
        color: PALETTE.inkHex,
      })
      .setOrigin(0.5)
      .setDepth(22);

    const nextBtn = createParchmentButton(
      this,
      412,
      39,
      38,
      38,
      '►',
      () => {
        const next = ((this.levelIndex + 1) % LEVELS.length) + 1;
        this.switchLevel(next);
      },
      { fontSize: '18px', radius: 6 }
    );
    nextBtn.container.setDepth(22);

    // Center: Foundation Stability Timer
    this.add
      .text(468, 22, 'FOUNDATION TIMER', {
        fontFamily: FONT_DISPLAY,
        fontSize: '13px',
        color: PALETTE.inkMidHex,
      })
      .setOrigin(0, 0.5)
      .setDepth(22);

    this.timerBarGfx = this.add.graphics().setDepth(22);
    this.timerText = this.add
      .text(722, 39, `${Math.ceil(this.timeRemaining)}s`, {
        fontFamily: FONT_DISPLAY,
        fontSize: '21px',
        color: PALETTE.inkHex,
      })
      .setOrigin(0.5)
      .setDepth(22);

    // Right: Score + Master Blueprint + Reset + Mute
    this.scoreText = this.add
      .text(838, 39, `SCORE: ${this.score}`, {
        fontFamily: FONT_DISPLAY,
        fontSize: '18px',
        color: PALETTE.cobaltHex,
      })
      .setOrigin(0.5)
      .setDepth(22);

    this.blueprintBtn = createParchmentButton(
      this,
      988,
      39,
      146,
      42,
      `Blueprint ×${this.blueprintsLeft}`,
      () => this.activateMasterBlueprint(),
      {
        fill: PALETTE.cobalt,
        hoverFill: PALETTE.cobaltBright,
        textColor: '#fff6e0',
        fontSize: '15px',
        radius: 7,
      }
    );
    this.blueprintBtn.container.setDepth(22);

    const resetBtn = createParchmentButton(
      this,
      1112,
      39,
      78,
      42,
      'Reset',
      () => this.resetContraption(),
      {
        fill: PALETTE.parchmentMid,
        hoverFill: PALETTE.goldBright,
        fontSize: '15px',
        radius: 7,
      }
    );
    resetBtn.container.setDepth(22);

    this.muteBtn = createParchmentButton(
      this,
      1206,
      39,
      92,
      42,
      soundManager.isMuted() ? 'Audio Off' : 'Audio On',
      () => {
        soundManager.unlockAndStartBgm();
        const muted = soundManager.toggleMute();
        this.muteBtn.setText(muted ? 'Audio Off' : 'Audio On');
        const save = this.registry.get('saveData') as SaveData | undefined;
        if (save) {
          save.muted = muted;
          persistSaveData(save).catch(() => {});
        }
      },
      {
        fill: PALETTE.parchmentMid,
        hoverFill: PALETTE.goldBright,
        fontSize: '14px',
        radius: 7,
      }
    );
    this.muteBtn.container.setDepth(22);
  }

  private buildBottomTray(): void {
    const trayGfx = this.add.graphics().setDepth(20);
    // Decorative scroll rollers on left & right
    trayGfx.fillStyle(PALETTE.timber, 1);
    trayGfx.lineStyle(2.5, PALETTE.inkDark, 1);
    trayGfx.fillRoundedRect(12, 560, 20, 152, 6);
    trayGfx.strokeRoundedRect(12, 560, 20, 152, 6);
    trayGfx.fillRoundedRect(1248, 560, 20, 152, 6);
    trayGfx.strokeRoundedRect(1248, 560, 20, 152, 6);

    drawParchmentPanel(trayGfx, 28, 566, 1224, 140, 10, PALETTE.parchmentLight);

    // Vertical dividers
    trayGfx.lineStyle(1.5, PALETTE.inkMid, 0.35);
    trayGfx.lineBetween(465, 580, 465, 694);
    trayGfx.lineBetween(1015, 580, 1015, 694);

    // Left: Live Mechanical Advantage Telemetry
    this.loadCrewText = this.add
      .text(46, 582, '', {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.inkHex,
      })
      .setDepth(22);

    this.maText = this.add
      .text(46, 608, '', {
        fontFamily: FONT_DISPLAY,
        fontSize: '23px',
        color: PALETTE.cobaltHex,
      })
      .setDepth(22);

    this.formulaText = this.add
      .text(46, 637, '', {
        fontFamily: FONT_BODY,
        fontSize: '15px',
        color: PALETTE.inkMidHex,
      })
      .setDepth(22);

    this.effortText = this.add
      .text(46, 661, '', {
        fontFamily: FONT_BODY,
        fontSize: '16px',
        fontStyle: 'bold',
        color: PALETTE.emeraldHex,
      })
      .setDepth(22);

    this.tradeoffText = this.add
      .text(46, 684, '', {
        fontFamily: FONT_BODY,
        fontSize: '14px',
        fontStyle: 'bold',
        color: PALETTE.goldHex,
      })
      .setDepth(22);

    // Center: Machine-specific adjustment controls
    this.buildMachineControls();

    // Right: Primary HEAVE! CTA button
    this.heaveBtn = createParchmentButton(
      this,
      1132,
      636,
      198,
      86,
      'HEAVE!\n(SPACE)',
      () => this.triggerHeave(),
      {
        fill: PALETTE.crimson,
        hoverFill: PALETTE.crimsonBright,
        textColor: '#fff6e0',
        fontSize: '24px',
        radius: 12,
      }
    );
    this.heaveBtn.container.setDepth(22);
  }

  private buildMachineControls(): void {
    const mode = this.level.machineMode;

    const addGroupLabel = (x: number, text: string) => {
      this.add
        .text(x, 588, text, {
          fontFamily: FONT_DISPLAY,
          fontSize: '16px',
          color: PALETTE.inkMidHex,
        })
        .setOrigin(0.5)
        .setDepth(22);
    };

    if (mode === 'lever') {
      addGroupLabel(740, 'ADJUST FULCRUM POSITION (DRAG OR TAP)');
      createParchmentButton(this, 635, 646, 175, 52, '◄ Slide Left', () => {
        this.setFulcrum(this.fulcrumIndex - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 845, 646, 175, 52, 'Slide Right ►', () => {
        this.setFulcrum(this.fulcrumIndex + 1);
      }).container.setDepth(22);
    } else if (mode === 'pulley') {
      addGroupLabel(740, 'RIG MOVABLE PULLEY LOOPS (HALVES EFFORT)');
      createParchmentButton(this, 635, 646, 175, 52, '− Remove Loop', () => {
        this.setPulleyLevel(this.pulleyLevel - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 845, 646, 175, 52, '+ Add Loop', () => {
        this.setPulleyLevel(this.pulleyLevel + 1);
      }).container.setDepth(22);
    } else if (mode === 'ramp_wedge') {
      addGroupLabel(635, 'WOODEN RAMP SLOPE');
      createParchmentButton(this, 560, 646, 134, 52, 'Steeper', () => {
        this.setRampIndex(this.rampIndex - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 710, 646, 134, 52, 'Longer ►', () => {
        this.setRampIndex(this.rampIndex + 1);
      }).container.setDepth(22);

      addGroupLabel(900, 'LIFTING WEDGE');
      this.wedgeBtn = createParchmentButton(
        this,
        900,
        646,
        175,
        52,
        'Drive Wedge',
        () => this.toggleWedge(),
        { fill: PALETTE.parchmentMid, hoverFill: PALETTE.goldBright, fontSize: '17px' }
      );
      this.wedgeBtn.container.setDepth(22);
    } else if (mode === 'compound_lever_pulley') {
      addGroupLabel(605, 'FULCRUM (LEVER)');
      createParchmentButton(this, 540, 646, 114, 52, '◄ Left', () => {
        this.setFulcrum(this.fulcrumIndex - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 668, 646, 114, 52, 'Right ►', () => {
        this.setFulcrum(this.fulcrumIndex + 1);
      }).container.setDepth(22);

      addGroupLabel(870, 'PULLEY HOIST');
      createParchmentButton(this, 806, 646, 114, 52, '− Loop', () => {
        this.setPulleyLevel(this.pulleyLevel - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 934, 646, 114, 52, '+ Loop', () => {
        this.setPulleyLevel(this.pulleyLevel + 1);
      }).container.setDepth(22);
    } else if (mode === 'grand_keep') {
      addGroupLabel(560, 'RAMP');
      createParchmentButton(this, 514, 646, 78, 52, '−', () => {
        this.setRampIndex(this.rampIndex - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 606, 646, 78, 52, '+', () => {
        this.setRampIndex(this.rampIndex + 1);
      }).container.setDepth(22);

      addGroupLabel(745, 'PULLEYS');
      createParchmentButton(this, 699, 646, 78, 52, '−', () => {
        this.setPulleyLevel(this.pulleyLevel - 1);
      }).container.setDepth(22);
      createParchmentButton(this, 791, 646, 78, 52, '+', () => {
        this.setPulleyLevel(this.pulleyLevel + 1);
      }).container.setDepth(22);

      addGroupLabel(925, 'KEYSTONE WEDGE');
      this.wedgeBtn = createParchmentButton(
        this,
        925,
        646,
        142,
        52,
        'Drive Wedge',
        () => this.toggleWedge(),
        { fill: PALETTE.parchmentMid, hoverFill: PALETTE.goldBright, fontSize: '15px' }
      );
      this.wedgeBtn.container.setDepth(22);
    }
  }

  private buildToast(): void {
    this.toastContainer = this.add.container(WORLD_W / 2, 108).setDepth(30).setAlpha(0);
    this.toastBg = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: FONT_BODY,
        fontSize: '17px',
        fontStyle: 'bold',
        color: PALETTE.inkHex,
        align: 'center',
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
  }

  private showToast(message: string, duration = 2.8): void {
    this.toastText.setText(message);
    const padX = 24;
    const w = Math.max(300, Math.min(820, this.toastText.width + padX * 2));
    const h = 42;
    this.toastBg.clear();
    drawParchmentPanel(this.toastBg, -w / 2, -h / 2, w, h, 9, PALETTE.parchmentLight);
    this.toastContainer.setAlpha(1);
    this.toastTimer = duration;
  }

  private bindInputs(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screenState !== 'playing' || this.isSimulating) return;
      if (!pointer.isDown) {
        this.draggingFulcrum = false;
        this.draggingRamp = false;
        return;
      }
      const wx = pointer.worldX;

      if (this.draggingFulcrum) {
        let bestIdx = this.fulcrumIndex;
        let bestDist = Infinity;
        LEVER_NOTCHES.forEach((_, idx) => {
          const d = Math.abs(wx - this.getLeverNotchX(idx));
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        if (bestIdx !== this.fulcrumIndex) {
          this.setFulcrum(bestIdx);
        }
      } else if (this.draggingRamp) {
        let bestIdx = this.rampIndex;
        let bestDist = Infinity;
        RAMP_TIERS.forEach((tier, idx) => {
          const d = Math.abs(wx - tier.footX);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = idx;
          }
        });
        if (bestIdx !== this.rampIndex) {
          this.setRampIndex(bestIdx);
        }
      }
    });

    this.input.on('pointerup', () => {
      this.draggingFulcrum = false;
      this.draggingRamp = false;
    });

    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-SPACE', () => {
      soundManager.unlockAndStartBgm();
      if (this.screenState === 'playing') {
        this.triggerHeave();
      } else if (this.screenState === 'levelcomplete') {
        this.advanceNextLevel();
      } else if (this.screenState === 'gameover') {
        this.restartCurrentLevel();
      } else if (this.screenState === 'victory') {
        this.scene.start('TitleScene');
      }
    });

    kb.on('keydown-ENTER', () => {
      soundManager.unlockAndStartBgm();
      if (this.screenState === 'playing') {
        this.triggerHeave();
      } else if (this.screenState === 'levelcomplete') {
        this.advanceNextLevel();
      } else if (this.screenState === 'gameover') {
        this.restartCurrentLevel();
      }
    });

    kb.on('keydown-LEFT', () => this.adjustPrimary(-1));
    kb.on('keydown-A', () => this.adjustPrimary(-1));
    kb.on('keydown-RIGHT', () => this.adjustPrimary(1));
    kb.on('keydown-D', () => this.adjustPrimary(1));
    kb.on('keydown-UP', () => this.adjustSecondary(1));
    kb.on('keydown-W', () => this.adjustSecondary(1));
    kb.on('keydown-DOWN', () => this.adjustSecondary(-1));
    kb.on('keydown-S', () => this.adjustSecondary(-1));
    kb.on('keydown-E', () => {
      if (this.level.needsWedge) this.toggleWedge();
    });
    kb.on('keydown-B', () => this.activateMasterBlueprint());
    kb.on('keydown-R', () => {
      if (this.screenState === 'playing') {
        this.resetContraption();
      } else if (this.screenState === 'gameover') {
        this.restartCurrentLevel();
      }
    });
    kb.on('keydown-M', () => {
      const muted = soundManager.toggleMute();
      this.muteBtn.setText(muted ? 'Audio Off' : 'Audio On');
    });
  }

  private adjustPrimary(delta: number): void {
    if (this.screenState !== 'playing' || this.isSimulating) return;
    soundManager.unlockAndStartBgm();
    if (this.level.machineMode === 'lever' || this.level.machineMode === 'compound_lever_pulley') {
      this.setFulcrum(this.fulcrumIndex + delta);
    } else if (this.level.machineMode === 'pulley') {
      this.setPulleyLevel(this.pulleyLevel + delta);
    } else {
      this.setRampIndex(this.rampIndex + delta);
    }
  }

  private adjustSecondary(delta: number): void {
    if (this.screenState !== 'playing' || this.isSimulating) return;
    soundManager.unlockAndStartBgm();
    if (
      this.level.machineMode === 'pulley' ||
      this.level.machineMode === 'compound_lever_pulley' ||
      this.level.machineMode === 'grand_keep'
    ) {
      this.setPulleyLevel(this.pulleyLevel + delta);
    }
  }

  private setFulcrum(index: number): void {
    const next = Math.max(0, Math.min(LEVER_NOTCHES.length - 1, index));
    if (next === this.fulcrumIndex) return;
    this.fulcrumIndex = next;
    soundManager.play('snap', 0.92 + next * 0.04);
    vibrateLight(10);
    this.recomputeMetrics();
    this.redrawScene();
  }

  private setPulleyLevel(level: number): void {
    const next = Math.max(0, Math.min(PULLEY_TIERS.length - 1, level));
    if (next === this.pulleyLevel) return;
    this.pulleyLevel = next;
    soundManager.play('rope', 0.95 + next * 0.08);
    vibrateLight(10);
    this.recomputeMetrics();
    this.redrawScene();
  }

  private setRampIndex(index: number): void {
    const next = Math.max(0, Math.min(RAMP_TIERS.length - 1, index));
    if (next === this.rampIndex) return;
    this.rampIndex = next;
    soundManager.play('snap', 0.88 + next * 0.06);
    vibrateLight(10);
    this.recomputeMetrics();
    this.redrawScene();
  }

  private toggleWedge(): void {
    if (this.screenState !== 'playing' || this.isSimulating || !this.level.needsWedge) return;
    this.wedgePlaced = !this.wedgePlaced;
    soundManager.play(this.wedgePlaced ? 'clunk' : 'snap', 1.35);
    vibrateLight(14);
    if (this.wedgePlaced && this.wedgeSprite) {
      this.spawnDust(this.wedgeSprite.x, this.wedgeSprite.y, 10, 0xd8c092);
    }
    this.recomputeMetrics();
    this.redrawScene();
  }

  private resetContraption(): void {
    if (this.screenState !== 'playing' || this.isSimulating) return;
    this.fulcrumIndex = this.level.initialFulcrumIndex ?? 2;
    this.pulleyLevel = this.level.initialPulleyLevel ?? 0;
    this.rampIndex = this.level.initialRampIndex ?? 0;
    this.wedgePlaced = false;
    soundManager.play('parchment');
    this.recomputeMetrics();
    this.redrawScene();
    this.showToast('Contraption reset to starting blueprint.', 1.8);
  }

  private activateMasterBlueprint(): void {
    if (this.screenState !== 'playing' || this.isSimulating) return;
    if (this.blueprintActive) {
      this.showToast(this.level.hintText, 3.6);
      return;
    }
    if (this.blueprintsLeft <= 0) {
      soundManager.play('strain', 1.2);
      this.showToast('No Master Blueprints remaining!', 2.0);
      return;
    }
    this.blueprintsLeft -= 1;
    this.blueprintActive = true;
    this.blueprintBtn.setText(`Blueprint ×${this.blueprintsLeft}`);
    soundManager.play('parchment', 1.05);
    vibrateLight(16);
    this.showToast(`Master Blueprint: ${this.level.hintText}`, 5.0);
    this.redrawScene();
    this.syncHandle();
  }

  private recomputeMetrics(): void {
    this.metrics = evaluateContraption(
      this.level,
      this.fulcrumIndex,
      this.pulleyLevel,
      this.rampIndex,
      this.wedgePlaced
    );

    this.loadCrewText.setText(
      `STONE LOAD: ${this.level.blockWeight} Force   •   CREW: ${this.level.crewCount} Builders`
    );
    this.maText.setText(`MECHANICAL ADVANTAGE: ${this.metrics.ma.toFixed(1)}×`);
    this.formulaText.setText(this.metrics.formulaText);

    const effNeeded = this.metrics.requiredEffort.toFixed(1);
    if (this.metrics.wedgeMissing) {
      this.effortText.setText(`EFFORT: ${effNeeded} / ${this.metrics.availableCrew}  •  DRIVE WEDGE FIRST!`);
      this.effortText.setColor(PALETTE.crimsonHex);
    } else if (this.metrics.canLift) {
      this.effortText.setText(`EFFORT NEEDED: ${effNeeded} / ${this.metrics.availableCrew} Builders  •  READY!`);
      this.effortText.setColor(PALETTE.emeraldHex);
    } else {
      this.effortText.setText(`EFFORT NEEDED: ${effNeeded} / ${this.metrics.availableCrew} Builders  •  TOO HEAVY!`);
      this.effortText.setColor(PALETTE.crimsonHex);
    }

    const tradeoffLabel =
      this.level.machineMode === 'pulley'
        ? `Rope Pulled: ${this.metrics.distanceMultiplier.toFixed(1)}× longer`
        : this.level.machineMode === 'ramp_wedge'
          ? `Push Distance: ${this.metrics.distanceMultiplier.toFixed(1)}× longer`
          : `Distance Tradeoff: ${this.metrics.distanceMultiplier.toFixed(1)}× farther`;
    this.tradeoffText.setText(tradeoffLabel);

    if (this.wedgeBtn) {
      this.wedgeBtn.setText(this.wedgePlaced ? 'Wedge Set ✓' : 'Drive Wedge');
      this.wedgeBtn.setFill(this.wedgePlaced ? PALETTE.emerald : PALETTE.parchmentMid);
      this.wedgeBtn.label.setColor(this.wedgePlaced ? '#fff6e0' : PALETTE.inkHex);
    }

    this.syncHandle();
  }

  public triggerHeave(): void {
    if (this.screenState !== 'playing' || this.isSimulating) return;
    soundManager.unlockAndStartBgm();
    this.isSimulating = true;
    this.simProgress = 0;
    this.strainElapsed = 0;
    this.simSucceeded = this.metrics.canLift;
    this.heaveBtn.setEnabled(false);

    this.builders.forEach((b) => b.play('builder_heave_anim', true));
    soundManager.play('creak');

    if (this.simSucceeded) {
      soundManager.play('rope');
      this.showToast('Heave-ho! The contraption holds steady!', 1.8);
    } else {
      vibrateLight(25);
    }
    this.syncHandle();
  }

  private spawnDust(x: number, y: number, count: number, color = 0xe8d7b7): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 110;
      this.dustParticles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 4 + Math.random() * 6,
        color,
      });
    }
  }

  private finishLiftSuccess(): void {
    this.isSimulating = false;
    this.builders.forEach((b) => b.play('builder_idle_anim', true));

    const target = this.getTargetSlotPos();
    this.spawnDust(target.x, target.y, 26, 0xf4c44e);
    this.spawnDust(target.x, target.y + 18, 16, 0xd8c092);
    this.cameras.main.shake(180, 0.005);
    soundManager.play('clunk');
    soundManager.play('fanfare');
    vibrateLight(30);

    // Calculate score & stars
    const timeRatio = this.timeRemaining / this.level.timeLimit;
    const stars = timeRatio >= 0.55 ? 3 : timeRatio >= 0.25 ? 2 : 1;
    const levelBonus = 500 + Math.round(this.timeRemaining * 15);
    this.score += levelBonus;
    this.scoreText.setText(`SCORE: ${this.score}`);

    // Replenish +1 blueprint on clear (up to 3)
    this.blueprintsLeft = Math.min(3, this.blueprintsLeft + 1);
    this.blueprintBtn.setText(`Blueprint ×${this.blueprintsLeft}`);

    // Persist progress
    const save = (this.registry.get('saveData') as SaveData) ?? {
      unlockedLevel: 1,
      bestScore: 0,
      starsByLevel: {},
      muted: soundManager.isMuted(),
    };
    save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, this.level.id + 1));
    save.bestScore = Math.max(save.bestScore, this.score);
    save.starsByLevel[this.level.id] = Math.max(save.starsByLevel[this.level.id] ?? 0, stars);
    this.registry.set('saveData', save);
    persistSaveData(save).catch(() => {});

    const isFinal = this.levelIndex >= LEVELS.length - 1;
    this.screenState = isFinal ? 'victory' : 'levelcomplete';
    this.syncHandle();

    this.showResultModal(
      isFinal ? 'CASTLE KEEP RESTORED!' : 'STONE LOCKED IN PLACE!',
      isFinal
        ? `You mastered every simple machine and crowned the Grand Keep!\nFinal Score: ${this.score}`
        : `Mechanical Advantage: ${this.metrics.ma.toFixed(1)}×  •  Time Bonus: +${levelBonus}\nRating: ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
      isFinal ? 'PLAY AGAIN' : 'NEXT LEVEL',
      () => (isFinal ? this.scene.start('TitleScene') : this.advanceNextLevel()),
      'REPLAY LEVEL',
      () => this.restartCurrentLevel()
    );
  }

  private finishLiftFail(): void {
    this.isSimulating = false;
    this.simProgress = 0;
    this.heaveBtn.setEnabled(true);
    this.builders.forEach((b) => b.play('builder_idle_anim', true));
    soundManager.play('strain');
    this.cameras.main.shake(150, 0.004);

    if (this.metrics.wedgeMissing) {
      this.showToast('The stone is stuck flat! Drive the Lifting Wedge under its base first.', 3.4);
    } else {
      const neededMA = (this.level.blockWeight / this.level.crewCount).toFixed(1);
      this.showToast(
        `Too heavy for ${this.level.crewCount} builders! Increase MA to at least ${neededMA}× (now ${this.metrics.ma.toFixed(1)}×).`,
        3.6
      );
    }
    this.redrawScene();
    this.syncHandle();
  }

  private triggerFoundationGameOver(): void {
    if (this.screenState !== 'playing') return;
    this.screenState = 'gameover';
    this.isSimulating = false;
    this.heaveBtn.setEnabled(false);
    soundManager.play('crumble');
    this.cameras.main.shake(320, 0.009);
    this.spawnDust(1010, 320, 30, 0xa89478);
    this.syncHandle();

    this.showResultModal(
      'FOUNDATION SETTLED CROOKED!',
      'The shifting stone settled before the block was hoisted into place.\nAdjust your simple machines faster and try again!',
      'RETRY LEVEL',
      () => this.restartCurrentLevel(),
      'TITLE SCREEN',
      () => this.scene.start('TitleScene')
    );
  }

  private showResultModal(
    heading: string,
    body: string,
    primaryLabel: string,
    onPrimary: () => void,
    secondaryLabel: string,
    onSecondary: () => void
  ): void {
    if (this.modalContainer) {
      this.modalContainer.destroy();
    }

    const container = this.add.container(0, 0).setDepth(40);
    const scrim = this.add.graphics();
    scrim.fillStyle(0x1a0f07, 0.62);
    scrim.fillRect(-400, -400, WORLD_W + 800, WORLD_H + 800);
    container.add(scrim);

    const card = this.add.graphics();
    drawParchmentPanel(card, 310, 155, 660, 385, 16, PALETTE.parchmentLight);
    container.add(card);

    const portrait = this.add
      .image(405, 345, 'master_builder')
      .setScale(0.54);
    container.add(portrait);

    const title = this.add
      .text(695, 224, heading, {
        fontFamily: FONT_DISPLAY,
        fontSize: '32px',
        color: this.screenState === 'gameover' ? PALETTE.crimsonHex : PALETTE.emeraldHex,
        align: 'center',
      })
      .setOrigin(0.5);
    container.add(title);

    const desc = this.add
      .text(695, 315, body, {
        fontFamily: FONT_BODY,
        fontSize: '19px',
        color: PALETTE.inkHex,
        align: 'center',
        lineSpacing: 8,
        wordWrap: { width: 430 },
      })
      .setOrigin(0.5);
    container.add(desc);

    const btn1 = createParchmentButton(this, 600, 455, 185, 56, primaryLabel, onPrimary, {
      fill: PALETTE.crimson,
      hoverFill: PALETTE.crimsonBright,
      textColor: '#fff6e0',
      fontSize: '20px',
      radius: 10,
    });
    container.add(btn1.container);

    const btn2 = createParchmentButton(this, 805, 455, 175, 56, secondaryLabel, onSecondary, {
      fill: PALETTE.parchmentMid,
      hoverFill: PALETTE.goldBright,
      textColor: PALETTE.inkHex,
      fontSize: '18px',
      radius: 10,
    });
    container.add(btn2.container);

    this.modalContainer = container;
  }

  private switchLevel(levelId: number): void {
    soundManager.unlockAndStartBgm();
    soundManager.play('parchment');
    this.scene.restart({ levelId, score: this.score, blueprintsLeft: this.blueprintsLeft });
  }

  private advanceNextLevel(): void {
    const nextId = Math.min(LEVELS.length, this.level.id + 1);
    soundManager.play('parchment');
    this.scene.restart({ levelId: nextId, score: this.score, blueprintsLeft: this.blueprintsLeft });
  }

  private restartCurrentLevel(): void {
    soundManager.play('parchment');
    this.scene.restart({
      levelId: this.level.id,
      score: this.score,
      blueprintsLeft: Math.max(1, this.blueprintsLeft),
    });
  }

  private redrawScene(): void {
    const mode = this.level.machineMode;
    const target = this.getTargetSlotPos();

    // Smooth easing for successful lift, or brief strain bump for failed heave
    let liftT = 0;
    if (this.isSimulating) {
      if (this.simSucceeded) {
        liftT = Phaser.Math.Easing.Cubic.InOut(Math.min(1, this.simProgress));
      } else {
        // Brief strain bump up and thud back down
        liftT = Math.sin(Math.min(1, this.strainElapsed / 0.95) * Math.PI) * 0.12;
      }
    } else if (this.screenState === 'levelcomplete' || this.screenState === 'victory') {
      liftT = 1;
    }

    // 1. Draw glowing target slot on Castle Keep wall
    const tg = this.targetGfx;
    tg.clear();
    const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 4.2);
    const slotW = 104;
    const slotH = 82;
    tg.fillStyle(0x2b1d12, 0.55);
    tg.fillRoundedRect(target.x - slotW / 2, target.y - slotH / 2, slotW, slotH, 6);
    tg.lineStyle(3, PALETTE.goldBright, liftT >= 0.98 ? 0.25 : pulse);
    tg.strokeRoundedRect(target.x - slotW / 2, target.y - slotH / 2, slotW, slotH, 6);
    tg.fillStyle(PALETTE.goldBright, liftT >= 0.98 ? 0.05 : 0.16 * pulse);
    tg.fillRoundedRect(target.x - slotW / 2 + 4, target.y - slotH / 2 + 4, slotW - 8, slotH - 8, 4);

    // 2. Draw active simple machine(s)
    const mg = this.machineGfx;
    mg.clear();

    if (mode === 'lever') {
      this.renderLeverMode(mg, liftT, target);
    } else if (mode === 'pulley') {
      this.renderPulleyMode(mg, liftT, target);
    } else if (mode === 'ramp_wedge') {
      this.renderRampWedgeMode(mg, liftT, target);
    } else if (mode === 'compound_lever_pulley') {
      this.renderCompoundLeverPulleyMode(mg, liftT, target);
    } else if (mode === 'grand_keep') {
      this.renderGrandKeepMode(mg, liftT, target);
    }

    // 3. Draw Master Blueprint optimal placement highlight overlay
    this.renderBlueprintOverlay();

    // 4. Keep stone weight label synced to stone block
    this.stoneWeightText.setPosition(this.stoneBlock.x, this.stoneBlock.y + 8);
  }

  private renderLeverMode(
    mg: Phaser.GameObjects.Graphics,
    liftT: number,
    target: { x: number; y: number }
  ): void {
    const fulcrumX = this.getLeverNotchX(this.fulcrumIndex);
    const fulcrumTopY = GROUND_Y - 58;

    // Draw clickable grid notch medallions on the floor
    LEVER_NOTCHES.forEach((_, idx) => {
      const nx = this.getLeverNotchX(idx);
      const active = idx === this.fulcrumIndex;
      mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
      mg.lineStyle(2, PALETTE.inkDark, 1);
      mg.fillCircle(nx, GROUND_Y + 2, active ? 9 : 6);
      mg.strokeCircle(nx, GROUND_Y + 2, active ? 9 : 6);
    });

    // Fulcrum sprite
    this.fulcrumSprite?.setPosition(fulcrumX, GROUND_Y - 30);

    // Beam pivot angle: starts tilted down on right (+12 deg), rotates to -16 deg as builders heave left end down
    const startAngle = 0.21; // radians
    const endAngle = -0.34;
    const angle = Phaser.Math.Linear(startAngle, endAngle, liftT);

    // Center of beam relative to fulcrum
    const beamMidOffset = (LEVER_LEFT_X + LEVER_RIGHT_X) / 2 - fulcrumX;
    const beamCenterX = fulcrumX + Math.cos(angle) * beamMidOffset;
    const beamCenterY = fulcrumTopY + Math.sin(angle) * beamMidOffset;

    this.beamSprite?.setPosition(beamCenterX, beamCenterY).setRotation(angle);

    // Left end (builders) and right end (stone)
    const leftDist = LEVER_LEFT_X - fulcrumX;
    const rightDist = LEVER_RIGHT_X - fulcrumX;
    const leftEndX = fulcrumX + Math.cos(angle) * leftDist;
    const leftEndY = fulcrumTopY + Math.sin(angle) * leftDist;
    const rightEndX = fulcrumX + Math.cos(angle) * rightDist;
    const rightEndY = fulcrumTopY + Math.sin(angle) * rightDist;

    // Dimension arrows underneath showing Effort Arm vs Load Arm
    mg.lineStyle(3, PALETTE.cobalt, 0.85);
    mg.lineBetween(LEVER_LEFT_X, GROUND_Y + 18, fulcrumX - 6, GROUND_Y + 18);
    mg.lineStyle(3, PALETTE.crimson, 0.85);
    mg.lineBetween(fulcrumX + 6, GROUND_Y + 18, LEVER_RIGHT_X, GROUND_Y + 18);

    // Stone block rides the right end of the beam, then slides cleanly into the keep slot at liftT > 0.72
    if (liftT < 0.72) {
      this.stoneBlock.setPosition(rightEndX, rightEndY - 46);
    } else {
      const slideT = (liftT - 0.72) / 0.28;
      const sx = Phaser.Math.Linear(rightEndX, target.x, slideT);
      const sy = Phaser.Math.Linear(rightEndY - 46, target.y, slideT);
      this.stoneBlock.setPosition(sx, sy);
    }

    // Builders stand firmly grounded on the courtyard at the left end of the lever
    this.builders.forEach((b, idx) => {
      const bx = leftEndX - 18 + idx * 46;
      b.setPosition(bx, GROUND_Y).setFlipX(false);
    });
  }

  private renderPulleyMode(
    mg: Phaser.GameObjects.Graphics,
    liftT: number,
    target: { x: number; y: number }
  ): void {
    const craneY = 132;
    const hoistX = 815;
    this.drawCraneArm(mg, hoistX - 75, craneY);

    const tier = PULLEY_TIERS[this.pulleyLevel];
    const startY = GROUND_Y - 46;
    const raisedY = target.y;

    let stoneX = hoistX;
    let stoneY = Phaser.Math.Linear(startY, raisedY, Math.min(1, liftT / 0.78));
    if (liftT > 0.78) {
      const slideT = (liftT - 0.78) / 0.22;
      stoneX = Phaser.Math.Linear(hoistX, target.x, slideT);
      stoneY = raisedY;
    }
    this.stoneBlock.setPosition(stoneX, stoneY);

    // Position upper & lower pulleys and thread ropes
    const ropePullVisual = liftT * (55 + tier.supportingStrands * 22);
    this.renderPulleyRig(
      mg,
      hoistX,
      craneY + 34,
      stoneX,
      stoneY - 44,
      tier.movableCount,
      320,
      GROUND_Y - 56,
      ropePullVisual
    );

    // Draw coiled rope pile proportional to supporting strands
    this.drawRopeCoil(mg, 200, GROUND_Y - 6, tier.supportingStrands, liftT);

    // Builders pull left on the haul rope
    this.builders.forEach((b, idx) => {
      const pullShift = liftT * 38;
      b.setPosition(345 - idx * 52 - pullShift, GROUND_Y).setFlipX(true);
    });
  }

  private renderRampWedgeMode(
    mg: Phaser.GameObjects.Graphics,
    liftT: number,
    target: { x: number; y: number }
  ): void {
    const tier = RAMP_TIERS[this.rampIndex];
    const footX = tier.footX;
    const topX = 918;
    const topY = target.y + 38;

    this.drawWoodenRamp(mg, footX, GROUND_Y, topX, topY);

    // Draw selectable courtyard foot markers
    RAMP_TIERS.forEach((r, idx) => {
      const active = idx === this.rampIndex;
      mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
      mg.lineStyle(2, PALETTE.inkDark, 1);
      mg.fillCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
      mg.strokeCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
    });

    // Position stone block along the ramp slope
    const rampT = Math.min(1, liftT / 0.82);
    const onRampX = Phaser.Math.Linear(footX + 36, topX - 18, rampT);
    const onRampY = Phaser.Math.Linear(GROUND_Y - 46, topY - 46, rampT);
    if (liftT <= 0.82) {
      this.stoneBlock.setPosition(onRampX, onRampY);
    } else {
      const slideT = (liftT - 0.82) / 0.18;
      this.stoneBlock.setPosition(
        Phaser.Math.Linear(topX - 18, target.x, slideT),
        Phaser.Math.Linear(topY - 46, target.y, slideT)
      );
    }

    // Lifting wedge at the base lip of the stone
    if (this.wedgeSprite) {
      const wx = footX + (this.wedgePlaced ? 8 : -24);
      const wy = GROUND_Y - 16;
      this.wedgeSprite.setPosition(wx, wy).setAlpha(this.wedgePlaced ? 1 : 0.38);
      if (!this.wedgePlaced) {
        mg.lineStyle(2, PALETTE.goldBright, 0.85);
        mg.strokeRoundedRect(footX - 30, GROUND_Y - 34, 64, 34, 6);
      }
    }

    // Builders push from behind the stone block up the ramp!
    this.builders.forEach((b, idx) => {
      const bx = onRampX - 74 - idx * 42;
      const clampedT = Phaser.Math.Clamp((bx - footX) / (topX - footX), 0, 1);
      const by = clampedT > 0 ? Phaser.Math.Linear(GROUND_Y, topY, clampedT) : GROUND_Y;
      b.setPosition(Math.max(120, bx), by).setFlipX(false);
    });
  }

  private renderCompoundLeverPulleyMode(
    mg: Phaser.GameObjects.Graphics,
    liftT: number,
    target: { x: number; y: number }
  ): void {
    // Upper crane + pulley hoist on the right
    const craneY = 128;
    const hoistX = 835;
    this.drawCraneArm(mg, hoistX - 65, craneY);

    const tier = PULLEY_TIERS[this.pulleyLevel];
    const startY = GROUND_Y - 46;
    const raisedY = target.y;

    let stoneX = hoistX;
    let stoneY = Phaser.Math.Linear(startY, raisedY, Math.min(1, liftT / 0.8));
    if (liftT > 0.8) {
      const slideT = (liftT - 0.8) / 0.2;
      stoneX = Phaser.Math.Linear(hoistX, target.x, slideT);
      stoneY = raisedY;
    }
    this.stoneBlock.setPosition(stoneX, stoneY);

    // Lever on the left courtyard pulling the master hoist rope!
    const leverLeft = 185;
    const leverRight = 640;
    const notchNorm = LEVER_NOTCHES[this.fulcrumIndex].normX;
    const fulcrumX = leverLeft + (leverRight - leverLeft) * notchNorm;
    const fulcrumTopY = GROUND_Y - 58;

    LEVER_NOTCHES.forEach((_, idx) => {
      const nx = leverLeft + (leverRight - leverLeft) * LEVER_NOTCHES[idx].normX;
      const active = idx === this.fulcrumIndex;
      mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
      mg.lineStyle(2, PALETTE.inkDark, 1);
      mg.fillCircle(nx, GROUND_Y + 2, active ? 9 : 6);
      mg.strokeCircle(nx, GROUND_Y + 2, active ? 9 : 6);
    });

    this.fulcrumSprite?.setPosition(fulcrumX, GROUND_Y - 30);

    const angle = Phaser.Math.Linear(-0.22, 0.24, liftT);
    const beamMidOffset = (leverLeft + leverRight) / 2 - fulcrumX;
    this.beamSprite
      ?.setDisplaySize(leverRight - leverLeft + 36, 32)
      .setPosition(
        fulcrumX + Math.cos(angle) * beamMidOffset,
        fulcrumTopY + Math.sin(angle) * beamMidOffset
      )
      .setRotation(angle);

    const leftEndX = fulcrumX + Math.cos(angle) * (leverLeft - fulcrumX);
    const leftEndY = fulcrumTopY + Math.sin(angle) * (leverLeft - fulcrumX);
    const rightEndX = fulcrumX + Math.cos(angle) * (leverRight - fulcrumX);
    const rightEndY = fulcrumTopY + Math.sin(angle) * (leverRight - fulcrumX);

    // Connect master pulley haul rope directly to the right end of the lever!
    this.renderPulleyRig(
      mg,
      hoistX,
      craneY + 34,
      stoneX,
      stoneY - 44,
      tier.movableCount,
      rightEndX,
      rightEndY,
      liftT * 90
    );

    // Builders push down on the left end of the lever (firmly grounded)
    this.builders.forEach((b, idx) => {
      b.setPosition(leftEndX - 10 + idx * 46, GROUND_Y).setFlipX(false);
    });
  }

  private renderGrandKeepMode(
    mg: Phaser.GameObjects.Graphics,
    liftT: number,
    target: { x: number; y: number }
  ): void {
    const tier = RAMP_TIERS[this.rampIndex];
    const pulleyTier = PULLEY_TIERS[this.pulleyLevel];
    const footX = tier.footX;
    const topX = 918;
    const topY = target.y + 38;

    // Overhead crane + ramp combined
    this.drawCraneArm(mg, 815, 118);
    this.drawWoodenRamp(mg, footX, GROUND_Y, topX, topY);

    RAMP_TIERS.forEach((r, idx) => {
      const active = idx === this.rampIndex;
      mg.fillStyle(active ? PALETTE.goldBright : PALETTE.parchmentMid, 0.95);
      mg.lineStyle(2, PALETTE.inkDark, 1);
      mg.fillCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
      mg.strokeCircle(r.footX, GROUND_Y + 4, active ? 10 : 7);
    });

    const rampT = Math.min(1, liftT / 0.82);
    const onRampX = Phaser.Math.Linear(footX + 38, topX - 16, rampT);
    const onRampY = Phaser.Math.Linear(GROUND_Y - 46, topY - 46, rampT);

    if (liftT <= 0.82) {
      this.stoneBlock.setPosition(onRampX, onRampY);
    } else {
      const slideT = (liftT - 0.82) / 0.18;
      this.stoneBlock.setPosition(
        Phaser.Math.Linear(topX - 16, target.x, slideT),
        Phaser.Math.Linear(topY - 46, target.y, slideT)
      );
    }

    // Pulley rig hauling the keystone up the ramp
    this.renderPulleyRig(
      mg,
      890,
      152,
      this.stoneBlock.x,
      this.stoneBlock.y - 42,
      pulleyTier.movableCount,
      235,
      GROUND_Y - 56,
      liftT * 110
    );

    if (this.wedgeSprite) {
      const wx = footX + (this.wedgePlaced ? 10 : -24);
      this.wedgeSprite.setPosition(wx, GROUND_Y - 16).setAlpha(this.wedgePlaced ? 1 : 0.38);
      if (!this.wedgePlaced) {
        mg.lineStyle(2, PALETTE.goldBright, 0.85);
        mg.strokeRoundedRect(footX - 30, GROUND_Y - 34, 64, 34, 6);
      }
    }

    // Builders haul the pulley rope on the far left
    this.builders.forEach((b, idx) => {
      const shift = liftT * 30;
      b.setPosition(250 - idx * 46 - shift, GROUND_Y).setFlipX(true);
    });
  }

  private drawCraneArm(mg: Phaser.GameObjects.Graphics, leftX: number, y: number): void {
    mg.fillStyle(PALETTE.timber, 1);
    mg.lineStyle(3, PALETTE.inkDark, 1);
    mg.fillRect(leftX, y, 990 - leftX, 22);
    mg.strokeRect(leftX, y, 990 - leftX, 22);

    // Diagonal brace into the keep wall
    mg.beginPath();
    mg.moveTo(975, y + 22);
    mg.lineTo(905, y + 88);
    mg.lineTo(975, y + 88);
    mg.closePath();
    mg.fillPath();
    mg.strokePath();
  }

  private drawWoodenRamp(
    mg: Phaser.GameObjects.Graphics,
    footX: number,
    footY: number,
    topX: number,
    topY: number
  ): void {
    // Timber support trestles underneath ramp
    const posts = 3;
    mg.lineStyle(7, PALETTE.timber, 1);
    for (let i = 1; i <= posts; i++) {
      const t = i / (posts + 0.35);
      const px = Phaser.Math.Linear(footX, topX, t);
      const py = Phaser.Math.Linear(footY, topY, t);
      mg.lineBetween(px, py + 8, px, footY);
    }
    mg.lineStyle(2, PALETTE.inkDark, 0.85);
    for (let i = 1; i <= posts; i++) {
      const t = i / (posts + 0.35);
      const px = Phaser.Math.Linear(footX, topX, t);
      const py = Phaser.Math.Linear(footY, topY, t);
      mg.lineBetween(px - 3, py + 8, px - 3, footY);
      mg.lineBetween(px + 3, py + 8, px + 3, footY);
    }

    // Thick oak ramp deck
    mg.lineStyle(18, PALETTE.timber, 1);
    mg.lineBetween(footX, footY - 4, topX, topY);
    mg.lineStyle(2.5, PALETTE.inkDark, 1);
    mg.lineBetween(footX, footY - 12, topX, topY - 9);
    mg.lineBetween(footX, footY + 4, topX, topY + 9);
  }

  private renderPulleyRig(
    mg: Phaser.GameObjects.Graphics,
    topX: number,
    topY: number,
    loadX: number,
    loadY: number,
    movableCount: number,
    haulX: number,
    haulY: number,
    wheelSpin: number
  ): void {
    // Hide all first
    this.upperPulleys.forEach((p) => p.setVisible(false));
    this.lowerPulleys.forEach((p) => p.setVisible(false));

    const upperCount = Math.max(1, movableCount);
    const spacing = 36;

    const drawRope = (x1: number, y1: number, x2: number, y2: number) => {
      mg.lineStyle(5, PALETTE.inkDark, 1);
      mg.lineBetween(x1, y1, x2, y2);
      mg.lineStyle(2.5, PALETTE.rope, 1);
      mg.lineBetween(x1, y1, x2, y2);
    };

    // Position upper pulleys
    const upXs: number[] = [];
    for (let i = 0; i < upperCount; i++) {
      const ux = topX + (i - (upperCount - 1) / 2) * spacing;
      upXs.push(ux);
      this.upperPulleys[i].setVisible(true).setPosition(ux, topY).setRotation(wheelSpin * 0.05);
    }

    if (movableCount === 0) {
      // Single fixed pulley: haul rope -> upper pulley -> stone ring
      drawRope(haulX, haulY, upXs[0] - 12, topY);
      drawRope(upXs[0] + 8, topY + 12, loadX, loadY);
      return;
    }

    // Movable pulleys attached above the stone block
    const lowXs: number[] = [];
    for (let i = 0; i < movableCount; i++) {
      const lx = loadX + (i - (movableCount - 1) / 2) * spacing;
      lowXs.push(lx);
      this.lowerPulleys[i]
        .setVisible(true)
        .setPosition(lx, loadY - 18)
        .setRotation(-wheelSpin * 0.05);
      // Short iron link from lower pulley to stone
      mg.lineStyle(3, PALETTE.inkDark, 1);
      mg.lineBetween(lx, loadY - 2, loadX, loadY + 6);
    }

    // Haul rope from builders to leftmost upper pulley
    drawRope(haulX, haulY, upXs[0] - 12, topY);

    // Multi-strand rope loops between upper and lower pulleys (2 strands per movable pulley)
    for (let i = 0; i < movableCount; i++) {
      drawRope(upXs[i] - 8, topY + 12, lowXs[i] - 8, loadY - 18);
      drawRope(lowXs[i] + 8, loadY - 18, upXs[i] + 10, topY + 10);
    }
  }

  private drawRopeCoil(
    mg: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    strands: number,
    liftT: number
  ): void {
    const coils = Math.max(1, Math.round(strands * (1 + liftT * 0.8)));
    for (let i = 0; i < coils; i++) {
      const cy = y - i * 6;
      mg.fillStyle(PALETTE.rope, 1);
      mg.lineStyle(2, PALETTE.inkDark, 1);
      mg.fillRoundedRect(x - 24, cy - 4, 48, 8, 4);
      mg.strokeRoundedRect(x - 24, cy - 4, 48, 8, 4);
    }
  }

  private renderBlueprintOverlay(): void {
    const g = this.blueprintGfx;
    g.clear();
    if (!this.blueprintActive || this.screenState !== 'playing') return;

    const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 6);

    if (typeof this.level.optimalFulcrumIndex === 'number') {
      const isCompound = this.level.machineMode === 'compound_lever_pulley';
      const optX = isCompound
        ? 185 + (640 - 185) * LEVER_NOTCHES[this.level.optimalFulcrumIndex].normX
        : this.getLeverNotchX(this.level.optimalFulcrumIndex);
      g.lineStyle(4, PALETTE.goldBright, pulse);
      g.strokeCircle(optX, GROUND_Y - 24, 34 + pulse * 6);
      g.fillStyle(PALETTE.goldBright, 0.2 * pulse);
      g.fillCircle(optX, GROUND_Y - 24, 34);
    }

    if (typeof this.level.optimalPulleyLevel === 'number') {
      const craneX = this.level.machineMode === 'grand_keep' ? 890 : 825;
      g.lineStyle(4, PALETTE.goldBright, pulse);
      g.strokeRoundedRect(craneX - 68, 122, 136, 68, 12);
    }

    if (typeof this.level.optimalRampIndex === 'number') {
      const optFootX = RAMP_TIERS[this.level.optimalRampIndex].footX;
      g.lineStyle(4, PALETTE.goldBright, pulse);
      g.strokeCircle(optFootX, GROUND_Y, 28 + pulse * 6);
    }

    if (this.level.optimalWedge && !this.wedgePlaced && this.wedgeSprite) {
      g.lineStyle(4, PALETTE.goldBright, pulse);
      g.strokeCircle(this.wedgeSprite.x, this.wedgeSprite.y, 32 + pulse * 5);
    }
  }

  private updateTimerBar(): void {
    const ratio = Phaser.Math.Clamp(this.timeRemaining / this.level.timeLimit, 0, 1);
    const barX = 468;
    const barY = 38;
    const barW = 216;
    const barH = 18;

    const g = this.timerBarGfx;
    g.clear();
    g.fillStyle(0x4a301d, 0.85);
    g.fillRoundedRect(barX, barY, barW, barH, 6);

    const fillColor =
      ratio > 0.45 ? PALETTE.emerald : ratio > 0.22 ? PALETTE.gold : PALETTE.crimsonBright;
    g.fillStyle(fillColor, 1);
    g.fillRoundedRect(barX + 2, barY + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);

    g.lineStyle(2, PALETTE.inkDark, 1);
    g.strokeRoundedRect(barX, barY, barW, barH, 6);

    this.timerText.setText(`${Math.ceil(this.timeRemaining)}s`);
    this.timerText.setColor(ratio <= 0.22 ? PALETTE.crimsonHex : PALETTE.inkHex);
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;

    const axisX = pad.axes[0] ?? 0;
    const axisY = pad.axes[1] ?? 0;
    const dLeft = pad.buttons[14]?.pressed || axisX < -0.5;
    const dRight = pad.buttons[15]?.pressed || axisX > 0.5;
    const dUp = pad.buttons[12]?.pressed || axisY < -0.5;
    const dDown = pad.buttons[13]?.pressed || axisY > 0.5;
    const btnA = pad.buttons[0]?.pressed;
    const btnX = pad.buttons[2]?.pressed;
    const btnY = pad.buttons[3]?.pressed;

    if (dLeft) {
      this.adjustPrimary(-1);
      this.gamepadCooldown = 0.22;
    } else if (dRight) {
      this.adjustPrimary(1);
      this.gamepadCooldown = 0.22;
    } else if (dUp) {
      this.adjustSecondary(1);
      this.gamepadCooldown = 0.22;
    } else if (dDown) {
      this.adjustSecondary(-1);
      this.gamepadCooldown = 0.22;
    } else if (btnA) {
      if (this.screenState === 'playing') this.triggerHeave();
      else if (this.screenState === 'levelcomplete') this.advanceNextLevel();
      else if (this.screenState === 'gameover') this.restartCurrentLevel();
      this.gamepadCooldown = 0.35;
    } else if (btnX && this.level.needsWedge) {
      this.toggleWedge();
      this.gamepadCooldown = 0.3;
    } else if (btnY) {
      this.activateMasterBlueprint();
      this.gamepadCooldown = 0.35;
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.toastContainer.setAlpha(0);
      } else if (this.toastTimer < 0.35) {
        this.toastContainer.setAlpha(this.toastTimer / 0.35);
      }
    }

    // Update particles
    const pg = this.particleGfx;
    pg.clear();
    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.dustParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      const alpha = 1 - p.life / p.maxLife;
      pg.fillStyle(p.color, alpha);
      pg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
    }

    if (this.screenState === 'playing') {
      // Shifting foundation countdown
      if (!this.isSimulating || !this.simSucceeded) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      }
      this.updateTimerBar();

      // Subtle shifting foundation pebbles when time < 18s
      if (this.timeRemaining <= 18 && this.timeRemaining > 0) {
        this.tremorTimer += dt;
        if (this.tremorTimer >= 0.75) {
          this.tremorTimer = 0;
          this.spawnDust(990 + Math.random() * 140, 140 + Math.random() * 240, 4, 0xa89478);
        }
      }

      if (this.timeRemaining <= 0 && !this.isSimulating) {
        this.triggerFoundationGameOver();
        return;
      }

      // Active lift simulation
      if (this.isSimulating) {
        if (this.simSucceeded) {
          this.simProgress += dt / this.simDuration;
          if (this.simProgress >= 1) {
            this.simProgress = 1;
            this.redrawScene();
            this.finishLiftSuccess();
            return;
          }
        } else {
          this.strainElapsed += dt;
          if (Math.random() < 0.25 && this.builders.length > 0) {
            const b = this.builders[Math.floor(Math.random() * this.builders.length)];
            this.spawnDust(b.x, b.y - 75, 1, 0x73b9e8); // sweat drops!
          }
          if (this.strainElapsed >= 0.95) {
            this.finishLiftFail();
            return;
          }
        }
      }

      this.redrawScene();
      this.pollHardwareGamepad(dt);
    }

    this.syncHandle();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private applyLayout(width: number, height: number): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const zoom = Math.min(width / WORLD_W, height / WORLD_H);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);

    const visW = width / zoom;
    const visH = height / zoom;
    const bgScale = Math.max(visW / this.bgImage.width, visH / this.bgImage.height);
    this.bgImage.setScale(bgScale);
  }

  private syncHandle(): void {
    const firstBuilder = this.builders[0];
    window.game = {
      state: {
        screen: this.screenState,
        level: this.level.id,
        score: this.score,
        lives: this.screenState === 'gameover' ? 0 : 1,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        ma: this.metrics?.ma ?? 1,
        canLift: this.metrics?.canLift ?? false,
        isSimulating: this.isSimulating,
        blueprintsLeft: this.blueprintsLeft,
        player: {
          x: Math.round(firstBuilder?.x ?? 200),
          y: Math.round(firstBuilder?.y ?? GROUND_Y),
          crewCount: this.level.crewCount,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startLevel: (levelId: number) => this.switchLevel(levelId),
      triggerHeave: () => this.triggerHeave(),
      useBlueprint: () => this.activateMasterBlueprint(),
    };
  }
}
