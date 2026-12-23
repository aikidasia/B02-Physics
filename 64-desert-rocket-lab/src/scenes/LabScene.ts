import Phaser from 'phaser';
import { LabAudio } from '../audio';
import {
  CARGOS,
  FRAMES,
  GRAVITY_MS2,
  THRUSTERS,
  TRIALS,
  getCargoById,
  getFrameById,
  getThrusterById,
} from '../data';
import { computePhysicsSummary, gradeRun, interpolateGhostX } from '../physics';
import {
  DEFAULT_SAVE,
  clearTouchGamepad,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
} from '../platform';
import {
  GamePhase,
  GhostSample,
  PhysicsSummary,
  RunResult,
  SaveData,
  SledConfig,
  TrialSpec,
} from '../types';
import { GForceDial } from '../ui/GForceDial';

const PX_PER_METER = 18;
const SLED_LAUNCH_X = 350;

interface WorldDustDevil {
  positionM: number;
  widthM: number;
  intensity: number;
  sprite: Phaser.GameObjects.Image;
  triggered: boolean;
}

interface WorldMirage {
  startM: number;
  endM: number;
  opticalFactor: number;
  gfx: Phaser.GameObjects.Graphics;
}

interface FlyingCrate {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  vrot: number;
}

export class LabScene extends Phaser.Scene {
  private audio!: LabAudio;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: () => void = () => {};
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  private phase: GamePhase = 'title';
  private trialIndex: number = 0;
  private sledConfig: SledConfig = {
    frameId: 'mk1_aluminum',
    thrusterIds: ['std_500', null],
    cargoIds: ['crate_50', null, null],
  };

  // World & parallax
  private skyTile!: Phaser.GameObjects.TileSprite;
  private saltFloorRect!: Phaser.GameObjects.Rectangle;
  private trackTile!: Phaser.GameObjects.TileSprite;
  private heatWaveGfx!: Phaser.GameObjects.Graphics;
  private trackMarkersGroup!: Phaser.GameObjects.Container;
  private finishGantryContainer!: Phaser.GameObjects.Container;
  private finishLedText!: Phaser.GameObjects.Text;
  private finishFlashRect!: Phaser.GameObjects.Rectangle;

  // Launch rig & engineer
  private engineerSprite!: Phaser.GameObjects.Image;
  private leverSprite!: Phaser.GameObjects.Image;
  private leverPromptText!: Phaser.GameObjects.Text;

  // Sled & modular slots
  private sledContainer!: Phaser.GameObjects.Container;
  private sledBodySprite!: Phaser.GameObjects.Image;
  private sensorSprite!: Phaser.GameObjects.Image;
  private slotVisuals: Phaser.GameObjects.GameObject[] = [];
  private thrusterSprites: (Phaser.GameObjects.Image | null)[] = [];
  private cargoSprites: (Phaser.GameObjects.Image | null)[] = [];
  private exhaustGfx!: Phaser.GameObjects.Graphics;
  private downforceGfx!: Phaser.GameObjects.Graphics;

  // Ghost trace overlay
  private ghostContainer!: Phaser.GameObjects.Container;
  private ghostSledSprite!: Phaser.GameObjects.Image;
  private ghostTrailGfx!: Phaser.GameObjects.Graphics;

  // Hazards & debris
  private worldDustDevils: WorldDustDevil[] = [];
  private worldMirages: WorldMirage[] = [];
  private flyingCrates: FlyingCrate[] = [];
  private sparkParticles: { x: number; y: number; vx: number; vy: number; life: number; color: number }[] = [];
  private sparkGfx!: Phaser.GameObjects.Graphics;

  // HUD & Overlays (scrollFactor 0)
  private hudContainer!: Phaser.GameObjects.Container;
  private topLeftPlate!: Phaser.GameObjects.Graphics;
  private trialTitleText!: Phaser.GameObjects.Text;
  private trialGoalText!: Phaser.GameObjects.Text;
  private equationPlate!: Phaser.GameObjects.Graphics;
  private equationText!: Phaser.GameObjects.Text;
  private equationStatusText!: Phaser.GameObjects.Text;
  private gDial!: GForceDial;
  private muteBtn!: Phaser.GameObjects.Text;
  private trialsBtn!: Phaser.GameObjects.Text;

  // Assembly dock
  private dockContainer!: Phaser.GameObjects.Container;
  private launchBtnContainer!: Phaser.GameObjects.Container;
  private launchBtnBg!: Phaser.GameObjects.Graphics;
  private launchBtnText!: Phaser.GameObjects.Text;
  private hintBannerText!: Phaser.GameObjects.Text;

  // Running HUD
  private runHudContainer!: Phaser.GameObjects.Container;
  private runProgressBg!: Phaser.GameObjects.Rectangle;
  private runProgressFill!: Phaser.GameObjects.Rectangle;
  private runProgressText!: Phaser.GameObjects.Text;
  private mirageBadge!: Phaser.GameObjects.Text;
  private stabilizeBtn!: Phaser.GameObjects.Container;
  private stabilizeBtnBg!: Phaser.GameObjects.Graphics;
  private stabilizeBtnLabel!: Phaser.GameObjects.Text;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private resultOverlay!: Phaser.GameObjects.Container;
  private trialSelectOverlay!: Phaser.GameObjects.Container;
  private dragGhostSprite?: Phaser.GameObjects.Image;
  private draggingItem: { kind: 'thruster' | 'cargo'; id: string } | null = null;

  // Simulation state
  private simTime: number = 0;
  private runTime: number = 0;
  private sledDistM: number = 0;
  private sledVelMs: number = 0;
  private sledAccelMs2: number = 0;
  private sledLiftY: number = 0;
  private sledLiftVy: number = 0;
  private peakG: number = 0;
  private currentMassKg: number = 200;
  private currentForceN: number = 500;
  private activeCargoIndices: number[] = [];
  private cratesLost: number = 0;
  private sensorSnappedAt: 'none' | 'launch' | 'midrun' = 'none';
  private snapAbortTimer: number = 0;
  private finishHoldTimer: number = 0;
  private finishedTrack: boolean = false;
  private isStabilizing: boolean = false;
  private inMirageOpticalFactor: number = 1.0;
  private alarmBeepCooldown: number = 0;
  private currentGhostLog: GhostSample[] = [];
  private ghostSampleTimer: number = 0;
  private totalScore: number = 0;
  private paused: boolean = false;

  // Layout geometry cache
  private railY: number = 460;
  private viewW: number = 1280;
  private viewH: number = 720;

  // Keys
  private spaceKey?: Phaser.Input.Keyboard.Key;
  private enterKey?: Phaser.Input.Keyboard.Key;

  constructor() {
    super({ key: 'LabScene' });
  }

  init(): void {
    this.phase = 'title';
    this.paused = false;
    this.simTime = 0;
    this.runTime = 0;
    this.sledDistM = 0;
    this.sledVelMs = 0;
    this.sledAccelMs2 = 0;
    this.finishedTrack = false;
    this.sensorSnappedAt = 'none';
    this.isStabilizing = false;
    this.draggingItem = null;
    this.slotVisuals = [];
    this.thrusterSprites = [];
    this.cargoSprites = [];
    this.worldDustDevils = [];
    this.worldMirages = [];
    this.flyingCrates = [];
    this.sparkParticles = [];
  }

  create(): void {
    clearTouchGamepad();
    this.audio = new LabAudio(this, this.saveData.muted);
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    // 1. Background & Track Layers
    this.skyTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'desert_sky').setOrigin(0, 0).setScrollFactor(0).setDepth(0);
    this.saltFloorRect = this.add.rectangle(0, this.railY, this.viewW, this.viewH, 0xefe3c8, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(1);
    this.heatWaveGfx = this.add.graphics().setScrollFactor(0).setDepth(2);
    this.trackTile = this.add.tileSprite(0, 0, this.viewW, 512, 'salt_flat_track').setOrigin(0, 1).setScrollFactor(0).setDepth(4);

    // 2. World containers (scroll with camera)
    this.trackMarkersGroup = this.add.container(0, 0).setDepth(5);
    this.finishGantryContainer = this.add.container(0, 0).setDepth(7);

    // Launch rig: Engineer + Pneumatic Release Lever
    this.engineerSprite = this.add.image(SLED_LAUNCH_X - 265, this.railY, 'engineer').setOrigin(0.5, 1).setScale(0.32).setDepth(10);
    this.leverSprite = this.add
      .image(SLED_LAUNCH_X - 195, this.railY + 4, 'release_lever')
      .setOrigin(0.5, 1)
      .setScale(0.34)
      .setDepth(11)
      .setInteractive({ useHandCursor: true });
    this.leverSprite.on('pointerdown', () => {
      if (this.phase === 'assembly') {
        this.audio.unlockAndStartBgm();
        this.launchRun();
      }
    });

    this.leverPromptText = this.add
      .text(SLED_LAUNCH_X - 195, this.railY - 94, 'PULL LEVER', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#fff6e0',
        backgroundColor: '#c0392b',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Ghost trace overlay
    this.ghostTrailGfx = this.add.graphics().setDepth(8);
    this.ghostContainer = this.add.container(SLED_LAUNCH_X, this.railY).setDepth(9).setVisible(false);
    this.ghostSledSprite = this.add
      .image(0, 0, 'rocket_sled')
      .setOrigin(0.5, 0.85)
      .setScale(0.48)
      .setAlpha(0.36)
      .setTint(0x4deeea);
    const ghostTag = this.add
      .text(0, -56, 'PREV BEST', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        color: '#4deeea',
        backgroundColor: '#0c1c24cc',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5);
    this.ghostContainer.add([this.ghostSledSprite, ghostTag]);

    // Exhaust, downforce, sparks
    this.exhaustGfx = this.add.graphics().setDepth(13);
    this.downforceGfx = this.add.graphics().setDepth(13);
    this.sparkGfx = this.add.graphics().setDepth(22);

    // Rocket Sled Container
    this.sledContainer = this.add.container(SLED_LAUNCH_X, this.railY).setDepth(14);
    this.sledBodySprite = this.add.image(0, 0, 'rocket_sled').setOrigin(0.5, 0.85).setScale(0.48);
    this.sensorSprite = this.add.image(28, -42, 'sensor_payload').setOrigin(0.5, 1).setScale(0.2);
    this.sledContainer.add([this.sledBodySprite, this.sensorSprite]);

    // Finish strobe flash (screen space)
    this.finishFlashRect = this.add
      .rectangle(0, 0, this.viewW, this.viewH, 0xfff8e6, 0)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(45);

    // 3. HUD & UI Containers (scrollFactor 0)
    this.buildHud();
    this.buildAssemblyDock();
    this.buildRunHud();
    this.buildTitleOverlay();
    this.resultOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(60).setVisible(false);
    this.trialSelectOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(65).setVisible(false);

    // 4. Input bindings
    if (this.input.keyboard) {
      this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.dragGhostSprite && this.draggingItem) {
        this.dragGhostSprite.setPosition(p.x, p.y);
      }
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (this.draggingItem) {
        this.finishDragDrop(p.x, p.y);
      }
      if (this.phase === 'running') {
        this.isStabilizing = false;
      }
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.phase === 'running' && p.y > 105) {
        this.isStabilizing = true;
      }
    });

    // 5. Layout & Resize
    this.applyLayout(this.viewW, this.viewH);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unsubscribeAutoSave();
      this.audio.destroy();
    });

    // 6. Initialize default Trial 1 visual state immediately (non-blocking)
    this.loadTrial(0, true);
    this.setPhase('title');

    // 7. Hydrate persistent save data asynchronously without blocking boot
    loadSaveData().then((loaded) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateMuteLabel();
      this.recomputeTotalScore();
      this.rebuildAssemblyDock();
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
    });

    // 8. Expose window.game handle
    this.registerGameHandle();
  }

  private getCurrentTrial(): TrialSpec {
    return TRIALS[this.trialIndex] ?? TRIALS[0];
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.topLeftPlate = this.add.graphics();
    this.trialTitleText = this.add.text(0, 0, '', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '18px',
      color: '#ffdd88',
    });
    this.trialGoalText = this.add.text(0, 0, '', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      color: '#f5efe6',
    });

    this.equationPlate = this.add.graphics();
    this.equationText = this.add
      .text(0, 0, 'F = 500 N  ÷  m = 200 kg  =  2.5 m/s²', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.equationStatusText = this.add
      .text(0, 0, 'CALIBRATING', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    this.gDial = new GForceDial(this, 0, 0, 52);

    this.trialsBtn = this.add
      .text(0, 0, 'TRIALS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#fff6e0',
        backgroundColor: '#3a2b20',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    this.trialsBtn.on('pointerdown', () => {
      if (this.phase === 'assembly' || this.phase === 'result') {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('sfx_snap', 0.45, 1.2);
        this.showTrialSelectOverlay();
      }
    });

    this.muteBtn = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#fff6e0',
        backgroundColor: '#3a2b20',
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      this.saveData.muted = next;
      persistSaveData(this.saveData);
      this.updateMuteLabel();
    });

    this.hudContainer.add([
      this.topLeftPlate,
      this.trialTitleText,
      this.trialGoalText,
      this.equationPlate,
      this.equationText,
      this.equationStatusText,
      this.gDial,
      this.trialsBtn,
      this.muteBtn,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private updateMuteLabel(): void {
    if (this.muteBtn) {
      this.muteBtn.setText(this.audio.isMuted() ? 'MUTED' : 'SFX ON');
    }
  }

  private buildAssemblyDock(): void {
    this.dockContainer = this.add.container(0, 0).setDepth(32);
    this.hintBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#ffecc4',
        backgroundColor: '#1f1814dd',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    this.launchBtnContainer = this.add.container(0, 0);
    this.launchBtnBg = this.add.graphics();
    this.launchBtnText = this.add
      .text(0, 0, 'LAUNCH\nSLED', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5);
    this.launchBtnContainer.add([this.launchBtnBg, this.launchBtnText]);
    this.launchBtnContainer.setSize(124, 72);
    this.launchBtnContainer.setInteractive({ useHandCursor: true });
    this.launchBtnContainer.on('pointerdown', () => {
      if (this.phase === 'assembly') {
        this.audio.unlockAndStartBgm();
        this.launchRun();
      }
    });

    this.dockContainer.add([this.hintBannerText, this.launchBtnContainer]);
    this.dockContainer.setScrollFactor(0, 0, true);
    this.rebuildAssemblyDock();
  }

  private rebuildAssemblyDock(): void {
    // Remove previously generated dynamic part cards (keep hintBannerText and launchBtnContainer)
    const keep = new Set<Phaser.GameObjects.GameObject>([this.hintBannerText, this.launchBtnContainer]);
    for (const child of [...this.dockContainer.list]) {
      if (!keep.has(child)) {
        child.destroy();
      }
    }

    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480 || w < 900;
    const dockH = compact ? 104 : 122;
    const dockY = h - dockH;

    // Dock backing plate
    const plate = this.add.graphics();
    plate.fillStyle(0x1b1512, 0.92);
    plate.fillRoundedRect(12, dockY, w - 24, dockH - 8, 12);
    plate.lineStyle(2, 0xc79c5e, 0.85);
    plate.strokeRoundedRect(12, dockY, w - 24, dockH - 8, 12);
    this.dockContainer.addAt(plate, 0);

    // Hint banner right above dock
    this.hintBannerText.setPosition(w / 2, dockY - 16);
    this.hintBannerText.setFontSize(compact ? '12px' : '13px');

    // Frame selector pills on far left
    const leftX = 24;
    const frameTitle = this.add.text(leftX, dockY + 8, 'CHASSIS', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '11px',
      color: '#c79c5e',
    });
    this.dockContainer.add(frameTitle);

    const frameBtnW = compact ? 86 : 102;
    const frameBtnH = compact ? 22 : 25;
    FRAMES.forEach((f, idx) => {
      const unlocked = this.saveData.unlockedFrames.includes(f.id);
      const selected = this.sledConfig.frameId === f.id;
      const fy = dockY + 25 + idx * (frameBtnH + 4);
      const bg = this.add.graphics();
      bg.fillStyle(selected ? 0xd96b27 : unlocked ? 0x332922 : 0x221d1a, 1);
      bg.fillRoundedRect(leftX, fy, frameBtnW, frameBtnH, 6);
      bg.lineStyle(1.5, selected ? 0xffd166 : unlocked ? 0x7a6550 : 0x443a33, 1);
      bg.strokeRoundedRect(leftX, fy, frameBtnW, frameBtnH, 6);

      const label = this.add
        .text(leftX + frameBtnW / 2, fy + frameBtnH / 2, unlocked ? f.shortName : `LOCK T${f.unlockTrialIndex}`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: unlocked ? '#fff6e0' : '#776c62',
        })
        .setOrigin(0.5);

      this.dockContainer.add([bg, label]);

      if (unlocked) {
        const hit = this.add
          .rectangle(leftX + frameBtnW / 2, fy + frameBtnH / 2, frameBtnW, frameBtnH, 0x000000, 0)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          this.audio.unlockAndStartBgm();
          this.selectFrame(f.id);
        });
        this.dockContainer.add(hit);
      }
    });

    // Compute available width for Thrusters + Cargo cards between frame pills and Launch button
    const launchW = compact ? 104 : 126;
    const launchH = compact ? 74 : 84;
    this.launchBtnContainer.setPosition(w - 22 - launchW / 2, dockY + (dockH - 8) / 2);
    this.launchBtnContainer.setSize(launchW, launchH);
    this.redrawLaunchButton();

    const cardsStartX = leftX + frameBtnW + 14;
    const cardsEndX = w - 22 - launchW - 14;
    const availW = Math.max(300, cardsEndX - cardsStartX);
    const totalCards = THRUSTERS.length + CARGOS.length; // 4 + 3 = 7
    const gap = compact ? 6 : 10;
    const cardW = Math.min(compact ? 78 : 100, Math.floor((availW - gap * (totalCards - 1) - 16) / totalCards));
    const cardH = compact ? 74 : 84;
    const cardY = dockY + (dockH - 8 - cardH) / 2 + 5;

    // Section headers
    const thrustHeader = this.add.text(cardsStartX, dockY + 6, 'THRUSTERS (+FORCE N)', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '11px',
      color: '#ff9f43',
    });
    this.dockContainer.add(thrustHeader);

    let cx = cardsStartX;
    THRUSTERS.forEach((thr) => {
      const unlocked = this.saveData.unlockedThrusters.includes(thr.id);
      this.createPartCard(cx, cardY, cardW, cardH, 'thruster', thr.id, thr.shortName, thr.textureKey, thr.tint, unlocked, thr.unlockTrialIndex, 0xff9f43);
      cx += cardW + gap;
    });

    cx += 10;
    const cargoHeader = this.add.text(cx, dockY + 6, 'CARGO (+MASS kg)', {
      fontFamily: 'ChakraPetch, sans-serif',
      fontSize: '11px',
      color: '#54d2d2',
    });
    this.dockContainer.add(cargoHeader);

    CARGOS.forEach((crg) => {
      this.createPartCard(cx, cardY, cardW, cardH, 'cargo', crg.id, crg.shortName, crg.textureKey, crg.tint, true, 0, 0x54d2d2);
      cx += cardW + gap;
    });

    this.dockContainer.setScrollFactor(0, 0, true);
  }

  private createPartCard(
    x: number,
    y: number,
    w: number,
    h: number,
    kind: 'thruster' | 'cargo',
    id: string,
    label: string,
    textureKey: string,
    tint: number | undefined,
    unlocked: boolean,
    unlockTrialIndex: number,
    accentColor: number
  ): void {
    const bg = this.add.graphics();
    bg.fillStyle(unlocked ? 0x2b231d : 0x1e1916, 1);
    bg.fillRoundedRect(x, y, w, h, 8);
    bg.lineStyle(1.5, unlocked ? accentColor : 0x4a4038, unlocked ? 0.85 : 0.5);
    bg.strokeRoundedRect(x, y, w, h, 8);

    const icon = this.add
      .image(x + w / 2, y + h * 0.4, textureKey)
      .setOrigin(0.5)
      .setAlpha(unlocked ? 1 : 0.28);
    const maxIconDim = Math.min(w - 14, h * 0.52);
    const scale = Math.min(maxIconDim / icon.width, maxIconDim / icon.height);
    icon.setScale(scale);
    if (tint !== undefined) icon.setTint(tint);

    const txt = this.add
      .text(x + w / 2, y + h - 14, unlocked ? label : `TRIAL ${unlockTrialIndex}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: w < 82 ? '11px' : '12px',
        color: unlocked ? '#fff6e0' : '#85786c',
      })
      .setOrigin(0.5);

    this.dockContainer.add([bg, icon, txt]);

    if (unlocked) {
      const hit = this.add
        .rectangle(x + w / 2, y + h / 2, w, h, 0x000000, 0)
        .setInteractive({ useHandCursor: true });

      hit.on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (this.phase !== 'assembly') return;
        this.audio.unlockAndStartBgm();
        this.draggingItem = { kind, id };
        if (this.dragGhostSprite) this.dragGhostSprite.destroy();
        this.dragGhostSprite = this.add
          .image(p.x, p.y, textureKey)
          .setScale(scale * 1.15)
          .setAlpha(0.82)
          .setScrollFactor(0)
          .setDepth(80);
        if (tint !== undefined) this.dragGhostSprite.setTint(tint);
      });

      this.dockContainer.add(hit);
    }
  }

  private finishDragDrop(px: number, py: number): void {
    const item = this.draggingItem;
    this.draggingItem = null;
    if (this.dragGhostSprite) {
      this.dragGhostSprite.destroy();
      this.dragGhostSprite = undefined;
    }
    if (!item || this.phase !== 'assembly') return;

    // Both quick tap/click on a card AND drag-and-drop onto the sled snap into the next open slot!
    const frame = getFrameById(this.sledConfig.frameId);
    if (item.kind === 'thruster') {
      let emptyIdx = this.sledConfig.thrusterIds.findIndex((t, i) => i < frame.thrusterSlots && !t);
      if (emptyIdx === -1) {
        // Replace last slot if full so clicking always gives feedback
        emptyIdx = frame.thrusterSlots - 1;
      }
      this.sledConfig.thrusterIds[emptyIdx] = item.id;
      this.audio.playSfx('sfx_snap', 0.65, 1.0 + emptyIdx * 0.08);
      this.tweens.add({
        targets: this.sledContainer,
        y: this.railY + 3,
        duration: 60,
        yoyo: true,
      });
    } else {
      let emptyIdx = this.sledConfig.cargoIds.findIndex((c, i) => i < frame.cargoSlots && !c);
      if (emptyIdx === -1) {
        emptyIdx = frame.cargoSlots - 1;
      }
      this.sledConfig.cargoIds[emptyIdx] = item.id;
      this.audio.playSfx('sfx_snap', 0.65, 0.85 + emptyIdx * 0.05);
      this.tweens.add({
        targets: this.sledContainer,
        y: this.railY + 4,
        duration: 70,
        yoyo: true,
      });
    }
    // Unused coords guard
    void px;
    void py;
    this.refreshSledVisuals();
    this.updateAssemblyTelemetry();
  }

  private selectFrame(frameId: string): void {
    if (this.sledConfig.frameId === frameId) return;
    const frame = getFrameById(frameId);
    this.sledConfig.frameId = frameId;
    while (this.sledConfig.thrusterIds.length < frame.thrusterSlots) {
      this.sledConfig.thrusterIds.push(null);
    }
    while (this.sledConfig.cargoIds.length < frame.cargoSlots) {
      this.sledConfig.cargoIds.push(null);
    }
    this.sledConfig.thrusterIds = this.sledConfig.thrusterIds.slice(0, frame.thrusterSlots);
    this.sledConfig.cargoIds = this.sledConfig.cargoIds.slice(0, frame.cargoSlots);
    this.audio.playSfx('sfx_snap', 0.7, 0.8);
    this.rebuildAssemblyDock();
    this.refreshSledVisuals();
    this.updateAssemblyTelemetry();
  }

  private redrawLaunchButton(): void {
    const summary = computePhysicsSummary(this.sledConfig, this.getCurrentTrial());
    const w = this.launchBtnContainer.width || 120;
    const h = this.launchBtnContainer.height || 80;
    const g = this.launchBtnBg;
    g.clear();

    const hasThrust = summary.totalForceN > 0;
    const bgColor = !hasThrust ? 0x554940 : summary.overGLimit ? 0xc0392b : summary.inTargetWindow ? 0x27ae60 : 0xd96b27;
    const borderColor = !hasThrust ? 0x85786c : summary.overGLimit ? 0xff7675 : 0xffeaa7;

    g.fillStyle(bgColor, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    g.lineStyle(2.5, borderColor, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    this.launchBtnText.setText(
      !hasThrust ? 'ADD\nTHRUST' : summary.overGLimit ? 'OVER G!\nLAUNCH?' : 'PULL\nLEVER'
    );
  }

  private buildRunHud(): void {
    this.runHudContainer = this.add.container(0, 0).setDepth(34).setVisible(false);

    this.runProgressBg = this.add.rectangle(0, 0, 320, 14, 0x1b1512, 0.85).setOrigin(0.5);
    this.runProgressFill = this.add.rectangle(0, 0, 4, 10, 0xf39c12, 1).setOrigin(0, 0.5);
    this.runProgressText = this.add
      .text(0, 0, '0 m / 320 m', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#fff6e0',
        stroke: '#1b1512',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.mirageBadge = this.add
      .text(0, 0, 'OPTICAL MIRAGE ZONE — TRUST YOUR DIALS!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#1b1512',
        backgroundColor: '#ffdd59',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.stabilizeBtn = this.add.container(0, 0);
    this.stabilizeBtnBg = this.add.graphics();
    this.stabilizeBtnLabel = this.add
      .text(0, 0, 'HOLD STABILIZE\n(SPACE / HOLD)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#e8fbff',
        align: 'center',
      })
      .setOrigin(0.5);
    this.stabilizeBtn.add([this.stabilizeBtnBg, this.stabilizeBtnLabel]);
    this.stabilizeBtn.setSize(166, 56);
    this.stabilizeBtn.setInteractive({ useHandCursor: true });
    this.stabilizeBtn.on('pointerdown', () => {
      if (this.phase === 'running') this.isStabilizing = true;
    });
    this.stabilizeBtn.on('pointerup', () => {
      this.isStabilizing = false;
    });
    this.stabilizeBtn.on('pointerout', () => {
      this.isStabilizing = false;
    });

    this.runHudContainer.add([
      this.runProgressBg,
      this.runProgressFill,
      this.runProgressText,
      this.mirageBadge,
      this.stabilizeBtn,
    ]);
    this.runHudContainer.setScrollFactor(0, 0, true);
  }

  private redrawStabilizeButton(): void {
    const g = this.stabilizeBtnBg;
    g.clear();
    const w = 166;
    const h = 56;
    g.fillStyle(this.isStabilizing ? 0x16a085 : 0x1b2b34, 0.92);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    g.lineStyle(2, this.isStabilizing ? 0x55efc4 : 0x4deeea, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(55);
    const w = this.viewW;
    const h = this.viewH;

    // Subtle top/center scrim so live desert sled & engineer stay visible below!
    const bannerBg = this.add.graphics();
    const bw = Math.min(540, w - 32);
    const bh = h < 480 ? 190 : 230;
    const bx = w / 2 - bw / 2;
    const by = h < 480 ? 22 : Math.max(36, h * 0.12);

    bannerBg.fillStyle(0x1b1410, 0.86);
    bannerBg.fillRoundedRect(bx, by, bw, bh, 16);
    bannerBg.lineStyle(3, 0xe8a849, 0.95);
    bannerBg.strokeRoundedRect(bx, by, bw, bh, 16);

    const tag = this.add
      .text(w / 2, by + 26, "NEWTON'S SECOND LAW  •  F_net = m · a", {
        fontFamily: 'SpaceMono, monospace',
        fontSize: h < 480 ? '12px' : '14px',
        color: '#f5b041',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(w / 2, by + (h < 480 ? 64 : 74), 'DESERT ROCKET LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: h < 480 ? '34px' : '44px',
        color: '#fff6e0',
        stroke: '#2c180c',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const desc = this.add
      .text(
        w / 2,
        by + (h < 480 ? 104 : 122),
        'Snap thrusters & cargo crates to hit exact target accelerations\nwithout snapping the fragile gyroscope payload!',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: h < 480 ? '13px' : '15px',
          color: '#e5d5bc',
          align: 'center',
        }
      )
      .setOrigin(0.5);

    const btnW = 210;
    const btnH = 50;
    const btnY = by + bh - 38;
    const btnGfx = this.add.graphics();
    btnGfx.fillStyle(0xd94826, 1);
    btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
    btnGfx.lineStyle(2.5, 0xffdd88, 1);
    btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);

    const btnTxt = this.add
      .text(w / 2, btnY, 'START LAB', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '21px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const hit = this.add
      .rectangle(w / 2, btnY, btnW, btnH, 0x000000, 0)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.startFromTitle();
    });

    this.titleOverlay.add([bannerBg, tag, title, desc, btnGfx, btnTxt, hit]);
    this.titleOverlay.setScrollFactor(0, 0, true);
  }

  public startFromTitle(): void {
    if (this.phase !== 'title') return;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_lever', 0.6);
    this.setPhase('assembly');
  }

  private setPhase(next: GamePhase): void {
    this.phase = next;
    this.titleOverlay.setVisible(next === 'title');
    this.hudContainer.setVisible(next !== 'title');
    this.dockContainer.setVisible(next === 'assembly');
    this.runHudContainer.setVisible(next === 'running');
    this.leverPromptText.setVisible(next === 'assembly');
    if (next !== 'result') {
      this.resultOverlay.setVisible(false);
    }
    if (next !== 'assembly') {
      this.trialSelectOverlay.setVisible(false);
    }

    if (next === 'assembly' || next === 'title') {
      this.audio.stopRocketRoar();
      this.resetSledToLaunchPad();
    }
    this.syncGameHandleState();
  }

  private loadTrial(index: number, keepConfig = false): void {
    this.trialIndex = Phaser.Math.Clamp(index, 0, TRIALS.length - 1);
    const trial = this.getCurrentTrial();

    if (!keepConfig) {
      // Preserve unlocked frame, reset slots cleanly for fresh calibration
      const frame = getFrameById(this.sledConfig.frameId);
      this.sledConfig.thrusterIds = Array.from({ length: frame.thrusterSlots }, (_, i) =>
        i === 0 ? 'std_500' : null
      );
      this.sledConfig.cargoIds = Array.from({ length: frame.cargoSlots }, () => null);
    }

    this.buildTrackWorld(trial);
    this.resetSledToLaunchPad();
    this.refreshSledVisuals();
    this.updateAssemblyTelemetry();
    this.rebuildAssemblyDock();
  }

  private buildTrackWorld(trial: TrialSpec): void {
    // Clear previous markers & hazards
    this.trackMarkersGroup.removeAll(true);
    this.finishGantryContainer.removeAll(true);
    for (const dd of this.worldDustDevils) dd.sprite.destroy();
    for (const m of this.worldMirages) m.gfx.destroy();
    this.worldDustDevils = [];
    this.worldMirages = [];

    // Distance markers every 50 m
    for (let m = 50; m < trial.trackLengthM; m += 50) {
      const wx = SLED_LAUNCH_X + m * PX_PER_METER;
      const post = this.add.rectangle(wx, this.railY - 22, 5, 44, 0x3b2d22).setOrigin(0.5, 1);
      const sign = this.add.rectangle(wx, this.railY - 52, 54, 22, 0xf8eed9).setStrokeStyle(2, 0xc0392b);
      const lbl = this.add
        .text(wx, this.railY - 52, `${m}m`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#2c1d11',
        })
        .setOrigin(0.5);
      this.trackMarkersGroup.add([post, sign, lbl]);
    }

    // Optical Mirage patches
    for (const mz of trial.mirages) {
      const startX = SLED_LAUNCH_X + mz.startM * PX_PER_METER;
      const widthPx = (mz.endM - mz.startM) * PX_PER_METER;
      const gfx = this.add.graphics().setDepth(6);
      gfx.fillStyle(0x74f2ff, 0.14);
      gfx.fillRect(startX, this.railY - 120, widthPx, 130);
      gfx.lineStyle(2, 0xffeaa7, 0.55);
      gfx.strokeRect(startX, this.railY - 120, widthPx, 130);

      const tag = this.add
        .text(startX + widthPx / 2, this.railY - 134, 'MIRAGE PATCH', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '13px',
          color: '#1b1512',
          backgroundColor: '#ffdd59cc',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);
      this.trackMarkersGroup.add(tag);

      this.worldMirages.push({
        startM: mz.startM,
        endM: mz.endM,
        opticalFactor: mz.opticalFactor,
        gfx,
      });
    }

    // Swirling Dust Devils
    for (const dz of trial.dustDevils) {
      const wx = SLED_LAUNCH_X + dz.positionM * PX_PER_METER;
      const sprite = this.add
        .image(wx, this.railY + 8, 'dust_devil')
        .setOrigin(0.5, 1)
        .setScale(0.46)
        .setAlpha(0.92)
        .setDepth(16);
      this.worldDustDevils.push({
        positionM: dz.positionM,
        widthM: dz.widthM,
        intensity: dz.intensity,
        sprite,
        triggered: false,
      });
    }

    // Overhead Digital Finish-Line Gantry
    const finishX = SLED_LAUNCH_X + trial.trackLengthM * PX_PER_METER;
    const leftPillar = this.add.rectangle(finishX - 18, this.railY + 8, 14, 210, 0x3a322e).setOrigin(0.5, 1);
    const rightPillar = this.add.rectangle(finishX + 18, this.railY + 8, 14, 210, 0x3a322e).setOrigin(0.5, 1);
    const beam = this.add.rectangle(finishX, this.railY - 186, 176, 48, 0x161210).setStrokeStyle(3, 0xe8a849);
    const checker = this.add.rectangle(finishX, this.railY - 156, 176, 8, 0xd94826);
    this.finishLedText = this.add
      .text(finishX, this.railY - 186, `FINISH ${trial.trackLengthM}m`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#2ecc71',
      })
      .setOrigin(0.5);

    this.finishGantryContainer.add([leftPillar, rightPillar, beam, checker, this.finishLedText]);

    // Draw ghost dotted path if record exists
    this.redrawGhostTrail(trial);
  }

  private redrawGhostTrail(trial: TrialSpec): void {
    this.ghostTrailGfx.clear();
    const rec = this.saveData.records[trial.id];
    if (!rec || !rec.ghost || rec.ghost.length < 2) {
      this.ghostContainer.setVisible(false);
      return;
    }
    this.ghostTrailGfx.lineStyle(2, 0x4deeea, 0.35);
    for (let i = 0; i < rec.ghost.length - 1; i += 2) {
      const x1 = SLED_LAUNCH_X + rec.ghost[i].xM * PX_PER_METER;
      const x2 = SLED_LAUNCH_X + rec.ghost[i + 1].xM * PX_PER_METER;
      this.ghostTrailGfx.beginPath();
      this.ghostTrailGfx.moveTo(x1, this.railY - 20);
      this.ghostTrailGfx.lineTo(x2, this.railY - 20);
      this.ghostTrailGfx.strokePath();
    }
  }

  private resetSledToLaunchPad(): void {
    this.sledDistM = 0;
    this.sledVelMs = 0;
    this.sledAccelMs2 = 0;
    this.sledLiftY = 0;
    this.sledLiftVy = 0;
    this.runTime = 0;
    this.peakG = 0;
    this.cratesLost = 0;
    this.sensorSnappedAt = 'none';
    this.finishedTrack = false;
    this.isStabilizing = false;
    this.inMirageOpticalFactor = 1.0;
    this.currentGhostLog = [];
    this.ghostSampleTimer = 0;

    for (const fc of this.flyingCrates) fc.sprite.destroy();
    this.flyingCrates = [];
    this.sparkParticles = [];
    this.sparkGfx.clear();
    this.exhaustGfx.clear();
    this.downforceGfx.clear();

    for (const dd of this.worldDustDevils) {
      dd.triggered = false;
    }

    this.sledContainer.setPosition(SLED_LAUNCH_X, this.railY);
    this.sledContainer.setRotation(0);
    this.sensorSprite.setTexture('sensor_payload');
    this.leverSprite.setRotation(0);

    // Center camera nicely on launch pad
    this.cameras.main.scrollX = 0;
    this.skyTile.tilePositionX = 0;
    this.trackTile.tilePositionX = 0;
    this.ghostContainer.setVisible(false);
  }

  private refreshSledVisuals(): void {
    const frame = getFrameById(this.sledConfig.frameId);
    this.sledBodySprite.setTexture(frame.textureKey);
    this.ghostSledSprite.setTexture(frame.textureKey);

    // Clear old slot indicators and attached sprites
    for (const obj of this.slotVisuals) obj.destroy();
    for (const ts of this.thrusterSprites) ts?.destroy();
    for (const cs of this.cargoSprites) cs?.destroy();
    this.slotVisuals = [];
    this.thrusterSprites = [];
    this.cargoSprites = [];

    // Thruster mount positions at rear of sled
    const thrusterYOffsets =
      frame.thrusterSlots === 2 ? [-26, -4] : [-38, -18, 2];

    for (let i = 0; i < frame.thrusterSlots; i++) {
      const tx = -124;
      const ty = thrusterYOffsets[i];
      const tid = this.sledConfig.thrusterIds[i];

      if (this.phase === 'assembly') {
        const slotGfx = this.add.graphics();
        slotGfx.lineStyle(2, tid ? 0xff9f43 : 0xffeaa7, tid ? 0.45 : 0.85);
        slotGfx.strokeRoundedRect(tx - 32, ty - 13, 56, 26, 5);
        this.sledContainer.addAt(slotGfx, 0);
        this.slotVisuals.push(slotGfx);
      }

      if (tid) {
        const spec = getThrusterById(tid);
        if (spec) {
          const spr = this.add
            .image(tx - 4, ty, spec.textureKey)
            .setOrigin(0.5)
            .setScale(0.24)
            .setInteractive({ useHandCursor: true });
          if (spec.tint !== undefined) spr.setTint(spec.tint);
          spr.on('pointerdown', () => {
            if (this.phase !== 'assembly') return;
            this.audio.unlockAndStartBgm();
            this.sledConfig.thrusterIds[i] = null;
            this.audio.playSfx('sfx_remove', 0.6);
            this.refreshSledVisuals();
            this.updateAssemblyTelemetry();
          });
          this.sledContainer.addAt(spr, 0);
          this.thrusterSprites.push(spr);
        } else {
          this.thrusterSprites.push(null);
        }
      } else {
        this.thrusterSprites.push(null);
      }
    }

    // Cargo deck slots (flush on flat horizontal deck, sensor at front of deck)
    this.sensorSprite.setPosition(34, -26);
    const cargoStartX = -62;
    const cargoSpacing = frame.cargoSlots === 4 ? 26 : 34;

    for (let i = 0; i < frame.cargoSlots; i++) {
      const cx = cargoStartX + i * cargoSpacing;
      const cy = -26;
      const cid = this.sledConfig.cargoIds[i];

      if (this.phase === 'assembly') {
        const slotGfx = this.add.graphics();
        slotGfx.lineStyle(2, cid ? 0x54d2d2 : 0x99f6e4, cid ? 0.4 : 0.85);
        slotGfx.strokeRoundedRect(cx - 14, cy - 30, 28, 28, 4);
        this.sledContainer.add(slotGfx);
        this.slotVisuals.push(slotGfx);
      }

      if (cid) {
        const spec = getCargoById(cid);
        if (spec) {
          const spr = this.add
            .image(cx, cy + 2, spec.textureKey)
            .setOrigin(0.5, 1)
            .setScale(0.145 * (spec.scale ?? 1))
            .setInteractive({ useHandCursor: true });
          if (spec.tint !== undefined) spr.setTint(spec.tint);
          spr.on('pointerdown', () => {
            if (this.phase !== 'assembly') return;
            this.audio.unlockAndStartBgm();
            this.sledConfig.cargoIds[i] = null;
            this.audio.playSfx('sfx_remove', 0.6);
            this.refreshSledVisuals();
            this.updateAssemblyTelemetry();
          });
          this.sledContainer.add(spr);
          this.cargoSprites.push(spr);
        } else {
          this.cargoSprites.push(null);
        }
      } else {
        this.cargoSprites.push(null);
      }
    }
  }

  private updateAssemblyTelemetry(): void {
    const trial = this.getCurrentTrial();
    const summary: PhysicsSummary = computePhysicsSummary(this.sledConfig, trial);

    this.trialTitleText.setText(trial.title);
    const minMassStr = trial.minTotalMassKg ? `  |  MIN MASS: ${trial.minTotalMassKg} kg` : '';
    this.trialGoalText.setText(
      `TARGET a: ${trial.targetAccelMs2.toFixed(2)} ±${trial.toleranceMs2.toFixed(2)} m/s²  |  MAX G: ${trial.maxGLimit.toFixed(2)} G${minMassStr}`
    );

    this.equationText.setText(
      `F = ${summary.totalForceN} N  ÷  m = ${summary.totalMassKg} kg  =  a = ${summary.accelMs2.toFixed(2)} m/s²`
    );

    if (summary.totalForceN === 0) {
      this.equationStatusText.setText('SNAP A THRUSTER TO ADD FORCE').setColor('#ffd166');
    } else if (summary.overGLimit) {
      this.equationStatusText.setText('WARNING: G-LIMIT EXCEEDED! SENSOR WILL SNAP!').setColor('#ff5c5c');
      if (this.phase === 'assembly') {
        this.audio.playSfx('sfx_alarm', 0.45);
      }
    } else if (!summary.meetsMinMass) {
      this.equationStatusText
        .setText(`ADD CARGO: NEED >= ${trial.minTotalMassKg} kg TOTAL MASS`)
        .setColor('#ff9f43');
    } else if (summary.inTargetWindow) {
      this.equationStatusText.setText('CALIBRATION IN TARGET WINDOW — READY TO LAUNCH!').setColor('#2ecc71');
    } else if (summary.accelMs2 < trial.targetAccelMs2) {
      this.equationStatusText.setText('ACCEL TOO LOW — ADD THRUST OR REMOVE MASS').setColor('#74b9ff');
    } else {
      this.equationStatusText.setText('ACCEL TOO HIGH — ADD MASS OR REDUCE THRUST').setColor('#ff9f43');
    }

    this.hintBannerText.setText(trial.hint);

    this.gDial.setDialState({
      currentG: summary.gForce,
      currentAccelMs2: summary.accelMs2,
      targetAccelMs2: trial.targetAccelMs2,
      toleranceMs2: trial.toleranceMs2,
      maxGLimit: trial.maxGLimit,
      alarmActive: summary.overGLimit,
    });

    this.redrawLaunchButton();
    this.syncGameHandleState();
  }

  public launchRun(): void {
    if (this.phase !== 'assembly') return;
    const trial = this.getCurrentTrial();
    const summary = computePhysicsSummary(this.sledConfig, trial);
    if (summary.totalForceN <= 0) {
      this.audio.playSfx('sfx_fail', 0.5);
      this.tweens.add({
        targets: this.equationText,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 90,
        yoyo: true,
      });
      return;
    }

    // Animate pneumatic lever pull
    this.audio.playSfx('sfx_lever', 0.75);
    this.tweens.add({
      targets: this.leverSprite,
      rotation: 0.45,
      duration: 160,
      ease: 'Back.easeOut',
    });

    this.currentForceN = summary.totalForceN;
    this.currentMassKg = summary.totalMassKg;
    this.sledAccelMs2 = summary.accelMs2;
    this.peakG = summary.gForce;
    this.activeCargoIndices = [];
    this.sledConfig.cargoIds.forEach((cid, idx) => {
      if (cid) this.activeCargoIndices.push(idx);
    });

    this.setPhase('running');
    this.refreshSledVisuals();
    this.redrawStabilizeButton();

    // Show ghost trace sled if previous best exists
    const rec = this.saveData.records[trial.id];
    if (rec && rec.ghost && rec.ghost.length > 0) {
      this.ghostContainer.setVisible(true);
      this.ghostContainer.setPosition(SLED_LAUNCH_X, this.railY);
    }

    // Check immediate G-limit snap on launch!
    if (summary.overGLimit) {
      this.triggerSensorSnap('launch');
      return;
    }

    this.audio.startRocketRoar(Math.min(1, this.currentForceN / 3000));
    this.currentGhostLog = [{ t: 0, xM: 0 }];
  }

  private triggerSensorSnap(when: 'launch' | 'midrun'): void {
    this.sensorSnappedAt = when;
    this.snapAbortTimer = 1.25;
    this.sensorSprite.setTexture('sensor_broken');
    this.audio.stopRocketRoar();
    this.audio.playSfx('sfx_alarm', 0.75);
    this.audio.playSfx('sfx_snap_glass', 0.85);
    this.cameras.main.shake(280, 0.012);

    // Burst sparks from sensor
    const sx = this.sledContainer.x + 48;
    const sy = this.sledContainer.y - 46;
    for (let i = 0; i < 24; i++) {
      const ang = Phaser.Math.FloatBetween(-Math.PI, 0);
      const spd = Phaser.Math.FloatBetween(80, 290);
      this.sparkParticles.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * spd + this.sledVelMs * 5,
        vy: Math.sin(ang) * spd - 40,
        life: Phaser.Math.FloatBetween(0.35, 0.85),
        color: i % 2 === 0 ? 0xffd166 : 0xff5c5c,
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    if (this.paused) return;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    this.gDial.tick(dt);
    this.drawHeatWaves();

    // Keyboard shortcuts
    if (this.spaceKey && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
      if (this.phase === 'title') {
        this.startFromTitle();
        return;
      } else if (this.phase === 'assembly') {
        this.audio.unlockAndStartBgm();
        this.launchRun();
        return;
      }
    }
    if (this.enterKey && Phaser.Input.Keyboard.JustDown(this.enterKey)) {
      if (this.phase === 'title') {
        this.startFromTitle();
        return;
      }
    }

    if (this.phase === 'running') {
      if (this.spaceKey) {
        if (this.spaceKey.isDown) {
          this.isStabilizing = true;
        } else if (!this.input.activePointer.isDown) {
          this.isStabilizing = false;
        }
      }
      this.stepRunningPhase(dt);
    } else {
      // Subtle idle bob on engineer & lever prompt
      this.leverPromptText.y = this.railY - 94 + Math.sin(this.simTime * 4) * 3;
    }

    this.stepSparksAndDebris(dt);
    this.syncGameHandleState();
  }

  private stepRunningPhase(dt: number): void {
    const trial = this.getCurrentTrial();
    const frame = getFrameById(this.sledConfig.frameId);

    // Animate dust devils swirling
    for (const dd of this.worldDustDevils) {
      dd.sprite.scaleX = 0.46 * (1 + 0.08 * Math.sin(this.simTime * 11 + dd.positionM));
      dd.sprite.rotation = Math.sin(this.simTime * 9 + dd.positionM) * 0.06;
    }

    // If sensor snapped, coast to a stop briefly then show result
    if (this.sensorSnappedAt !== 'none') {
      this.snapAbortTimer -= dt;
      this.sledVelMs = Math.max(0, this.sledVelMs - 14 * dt);
      this.sledDistM += this.sledVelMs * dt;
      this.updateSledAndCamera();
      this.exhaustGfx.clear();
      this.downforceGfx.clear();
      if (this.snapAbortTimer <= 0) {
        this.concludeRun();
      }
      return;
    }

    // If crossed finish line, hold brief celebratory flash then show result
    if (this.finishedTrack) {
      this.finishHoldTimer -= dt;
      this.sledVelMs = Math.max(0, this.sledVelMs * (1 - dt * 2.4));
      this.sledDistM += this.sledVelMs * dt;
      this.updateSledAndCamera();
      this.exhaustGfx.clear();
      this.downforceGfx.clear();
      if (this.finishHoldTimer <= 0) {
        this.concludeRun();
      }
      return;
    }

    // Real-time F_net = m * a kinematics
    this.runTime += dt;
    this.sledAccelMs2 = this.currentMassKg > 0 ? this.currentForceN / this.currentMassKg : 0;
    const currentG = this.sledAccelMs2 / GRAVITY_MS2;
    if (currentG > this.peakG) this.peakG = currentG;

    // Check mid-run G-limit violation (e.g., after losing cargo in dust devil!)
    if (this.sledAccelMs2 > trial.maxGLimit * GRAVITY_MS2 + 0.01) {
      this.triggerSensorSnap('midrun');
      return;
    }

    this.sledVelMs += this.sledAccelMs2 * dt;
    this.sledDistM += this.sledVelMs * dt;

    // Log ghost trace every 0.12s
    this.ghostSampleTimer += dt;
    if (this.ghostSampleTimer >= 0.12) {
      this.ghostSampleTimer = 0;
      this.currentGhostLog.push({
        t: Math.round(this.runTime * 100) / 100,
        xM: Math.round(this.sledDistM * 10) / 10,
      });
    }

    // Update ghost sled position
    const rec = this.saveData.records[trial.id];
    if (rec && rec.ghost && rec.ghost.length > 0) {
      const gxM = interpolateGhostX(rec.ghost, this.runTime);
      if (gxM !== null) {
        this.ghostContainer.setPosition(SLED_LAUNCH_X + gxM * PX_PER_METER, this.railY);
      }
    }

    // Check Optical Mirage Zones
    let optical = 1.0;
    for (const mz of this.worldMirages) {
      if (this.sledDistM >= mz.startM && this.sledDistM <= mz.endM) {
        optical = mz.opticalFactor;
        break;
      }
    }
    this.inMirageOpticalFactor = optical;
    this.mirageBadge.setVisible(Math.abs(optical - 1.0) > 0.05);

    // Check Dust Devils
    for (const dd of this.worldDustDevils) {
      const dist = Math.abs(this.sledDistM - dd.positionM);
      if (dist < dd.widthM * 0.5 && !dd.triggered) {
        dd.triggered = true;
        this.audio.playSfx('sfx_dust_devil', 0.72);
        const stabilized = this.isStabilizing || frame.dustResistance >= 0.85;
        const liftImpulse = stabilized ? -65 : -195 * dd.intensity;
        this.sledLiftVy = liftImpulse;
        this.cameras.main.shake(180, stabilized ? 0.003 : 0.008);

        // Scatter unsecured cargo crate if not stabilized and not clamped!
        if (!stabilized && this.activeCargoIndices.length > 0 && frame.dustResistance < 0.8) {
          const scatterChance = 1 - frame.dustResistance;
          if (scatterChance > 0.35) {
            this.scatterOneCargoCrate();
          }
        }
      }
    }

    // Vertical suspension spring for sled lift
    this.sledLiftVy += 520 * dt;
    this.sledLiftY += this.sledLiftVy * dt;
    if (this.sledLiftY > 0) {
      this.sledLiftY = 0;
      this.sledLiftVy = 0;
    }

    // Update live telemetry & G-force dial
    this.equationText.setText(
      `F = ${this.currentForceN} N  ÷  m = ${this.currentMassKg} kg  =  a = ${this.sledAccelMs2.toFixed(2)} m/s²`
    );
    const inWin = Math.abs(this.sledAccelMs2 - trial.targetAccelMs2) <= trial.toleranceMs2 + 0.01;
    this.equationStatusText
      .setText(inWin ? 'ON TARGET — KEEP IT STEADY!' : 'RUNNING TEST TRACK...')
      .setColor(inWin ? '#2ecc71' : '#ffd166');

    const nearLimit = currentG > trial.maxGLimit * 0.9;
    if (nearLimit) {
      this.alarmBeepCooldown -= dt;
      if (this.alarmBeepCooldown <= 0) {
        this.alarmBeepCooldown = 0.55;
        this.audio.playSfx('sfx_alarm', 0.35);
      }
    }

    this.gDial.setDialState({
      currentG,
      currentAccelMs2: this.sledAccelMs2,
      targetAccelMs2: trial.targetAccelMs2,
      toleranceMs2: trial.toleranceMs2,
      maxGLimit: trial.maxGLimit,
      alarmActive: currentG > trial.maxGLimit,
    });

    this.audio.updateRocketRoar(Math.min(1, this.sledVelMs / 65));
    this.redrawStabilizeButton();
    this.updateSledAndCamera();
    this.drawRocketExhaust();

    // Update progress bar
    const frac = Phaser.Math.Clamp(this.sledDistM / trial.trackLengthM, 0, 1);
    this.runProgressFill.width = Math.max(4, Math.floor(316 * frac));
    this.runProgressText.setText(
      `${Math.min(trial.trackLengthM, Math.round(this.sledDistM))} m / ${trial.trackLengthM} m  •  v = ${this.sledVelMs.toFixed(1)} m/s`
    );

    // Check Finish Line crossing
    if (this.sledDistM >= trial.trackLengthM) {
      this.finishedTrack = true;
      this.finishHoldTimer = 0.95;
      this.currentGhostLog.push({
        t: Math.round(this.runTime * 100) / 100,
        xM: trial.trackLengthM,
      });
      this.audio.stopRocketRoar();
      this.audio.playSfx('sfx_finish', 0.8);

      // Digital Finish-Line Strobe Flash!
      this.finishLedText.setText(`a = ${this.sledAccelMs2.toFixed(2)} m/s²`);
      this.finishFlashRect.setAlpha(0.75);
      this.tweens.add({
        targets: this.finishFlashRect,
        alpha: 0,
        duration: 420,
        ease: 'Cubic.easeOut',
      });
    }
  }

  private scatterOneCargoCrate(): void {
    const slotIdx = this.activeCargoIndices.pop();
    if (slotIdx === undefined) return;
    const cid = this.sledConfig.cargoIds[slotIdx];
    const spec = cid ? getCargoById(cid) : undefined;
    if (!spec) return;

    this.currentMassKg = Math.max(50, this.currentMassKg - spec.massKg);
    this.cratesLost += 1;

    const spr = this.cargoSprites[slotIdx];
    if (spr) {
      const worldX = this.sledContainer.x + spr.x;
      const worldY = this.sledContainer.y + spr.y;
      spr.setVisible(false);

      const flying = this.add
        .image(worldX, worldY, spec.textureKey)
        .setOrigin(0.5)
        .setScale(spr.scaleX)
        .setDepth(18);
      if (spec.tint !== undefined) flying.setTint(spec.tint);

      this.flyingCrates.push({
        sprite: flying,
        vx: this.sledVelMs * PX_PER_METER * 0.35 - 120,
        vy: -240,
        vrot: -4.5,
      });
    }
  }

  private updateSledAndCamera(): void {
    const worldX = SLED_LAUNCH_X + this.sledDistM * PX_PER_METER;
    this.sledContainer.setPosition(worldX, this.railY + this.sledLiftY);
    this.sledContainer.setRotation(Phaser.Math.Clamp(this.sledLiftVy * 0.0005, -0.14, 0.08));

    const targetCamX = Math.max(0, worldX - this.viewW * 0.3);
    this.cameras.main.scrollX = targetCamX;

    // Optical mirage subtly shifts apparent scroll speed of sky & track!
    const mirageFactor = this.inMirageOpticalFactor;
    this.skyTile.tilePositionX = targetCamX * 0.14 * mirageFactor;
    this.trackTile.tilePositionX = targetCamX * mirageFactor;
  }

  private drawRocketExhaust(): void {
    const g = this.exhaustGfx;
    g.clear();
    const frame = getFrameById(this.sledConfig.frameId);
    const thrusterYOffsets = frame.thrusterSlots === 2 ? [-26, -4] : [-38, -18, 2];

    for (let i = 0; i < frame.thrusterSlots; i++) {
      const tid = this.sledConfig.thrusterIds[i];
      if (!tid) continue;
      const spec = getThrusterById(tid);
      if (!spec) continue;
      const fx = this.sledContainer.x - 146;
      const fy = this.sledContainer.y + thrusterYOffsets[i];
      const len = 54 + (spec.forceN / 500) * 34 + Math.sin(this.simTime * 52 + i * 2) * 16;

      // Outer deep orange-red flame glow
      g.fillStyle(0xe63917, 0.55);
      g.fillTriangle(fx + 4, fy - 16, fx + 4, fy + 16, fx - len * 1.18, fy);
      // Mid bright flame
      g.fillStyle(0xff8c1a, 0.9);
      g.fillTriangle(fx + 2, fy - 12, fx + 2, fy + 12, fx - len, fy);
      // Inner white-yellow hot core
      g.fillStyle(0xfff7b8, 0.98);
      g.fillTriangle(fx, fy - 6, fx, fy + 6, fx - len * 0.6, fy);
    }

    // Spawn occasional hot exhaust ember / salt spray
    if (Math.random() < 0.45 && this.sparkParticles.length < 40) {
      this.sparkParticles.push({
        x: this.sledContainer.x - 150,
        y: this.sledContainer.y - 12 + Phaser.Math.FloatBetween(-10, 12),
        vx: -Phaser.Math.FloatBetween(140, 320),
        vy: Phaser.Math.FloatBetween(-35, 25),
        life: Phaser.Math.FloatBetween(0.18, 0.38),
        color: Math.random() < 0.5 ? 0xffb732 : 0xf5ebd6,
      });
    }

    // Downforce stabilizer cyan vent jets
    const dg = this.downforceGfx;
    dg.clear();
    if (this.isStabilizing) {
      const sx = this.sledContainer.x;
      const sy = this.sledContainer.y - 46;
      dg.fillStyle(0x4deeea, 0.78);
      dg.fillTriangle(sx - 28, sy, sx - 12, sy, sx - 20, sy - 34 - Math.sin(this.simTime * 50) * 6);
      dg.fillTriangle(sx + 10, sy, sx + 26, sy, sx + 18, sy - 34 - Math.cos(this.simTime * 50) * 6);
    }
  }

  private drawHeatWaves(): void {
    const g = this.heatWaveGfx;
    g.clear();
    const intensity = Math.abs(this.inMirageOpticalFactor - 1.0) > 0.05 ? 0.36 : 0.14;
    const waveCount = Math.abs(this.inMirageOpticalFactor - 1.0) > 0.05 ? 6 : 3;
    const baseY = this.railY - 50;

    g.lineStyle(2, 0xfff8dc, intensity);
    for (let i = 0; i < waveCount; i++) {
      const y = baseY - i * 18;
      g.beginPath();
      for (let x = 0; x <= this.viewW; x += 48) {
        const wy = y + Math.sin(x * 0.02 + this.simTime * (3.5 + i * 0.6) + i) * 4;
        if (x === 0) g.moveTo(x, wy);
        else g.lineTo(x, wy);
      }
      g.strokePath();
    }
  }

  private stepSparksAndDebris(dt: number): void {
    // Flying crates
    for (let i = this.flyingCrates.length - 1; i >= 0; i--) {
      const fc = this.flyingCrates[i];
      fc.vy += 680 * dt;
      fc.sprite.x += fc.vx * dt;
      fc.sprite.y += fc.vy * dt;
      fc.sprite.rotation += fc.vrot * dt;
      if (fc.sprite.y > this.railY + 80) {
        fc.sprite.destroy();
        this.flyingCrates.splice(i, 1);
      }
    }

    // Sparks
    this.sparkGfx.clear();
    for (let i = this.sparkParticles.length - 1; i >= 0; i--) {
      const sp = this.sparkParticles[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparkParticles.splice(i, 1);
        continue;
      }
      sp.vy += 520 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      this.sparkGfx.fillStyle(sp.color, Phaser.Math.Clamp(sp.life * 2, 0, 1));
      this.sparkGfx.fillCircle(sp.x, sp.y, 3.5);
    }
  }

  private concludeRun(): void {
    const trial = this.getCurrentTrial();
    const avgAccel =
      this.runTime > 0.1 && this.finishedTrack
        ? (2 * trial.trackLengthM) / (this.runTime * this.runTime)
        : this.sledAccelMs2;

    const result = gradeRun(
      trial,
      avgAccel,
      this.peakG,
      this.currentMassKg,
      this.currentForceN,
      this.runTime,
      this.cratesLost,
      this.sensorSnappedAt
    );

    // Save progression & Ghost Trace!
    const existing = this.saveData.records[trial.id];
    const err = Math.abs(result.measuredAccelMs2 - trial.targetAccelMs2);
    if (this.currentGhostLog.length > 2 && (!existing || (result.passed && err < existing.bestErrorMs2))) {
      this.saveData.records[trial.id] = {
        stars: Math.max(existing?.stars ?? 0, result.stars),
        bestErrorMs2: err,
        bestAccelMs2: result.measuredAccelMs2,
        ghost: this.currentGhostLog,
      };
    }

    if (result.passed) {
      if (trial.index + 1 > this.saveData.unlockedTrialMax && trial.index + 1 < TRIALS.length) {
        this.saveData.unlockedTrialMax = trial.index + 1;
      }
      let unlockedSomething = false;
      if (trial.unlocksThrusterId && !this.saveData.unlockedThrusters.includes(trial.unlocksThrusterId)) {
        this.saveData.unlockedThrusters.push(trial.unlocksThrusterId);
        unlockedSomething = true;
      }
      if (trial.unlocksFrameId && !this.saveData.unlockedFrames.includes(trial.unlocksFrameId)) {
        this.saveData.unlockedFrames.push(trial.unlocksFrameId);
        unlockedSomething = true;
      }
      if (unlockedSomething && trial.rewardText) {
        result.newUnlockText = trial.rewardText;
        this.audio.playSfx('sfx_blueprint', 0.8);
      }
      this.recomputeTotalScore();
      persistSaveData(this.saveData);
    } else {
      this.audio.playSfx('sfx_fail', 0.7);
    }

    this.setPhase('result');
    this.showResultOverlay(result);
  }

  private recomputeTotalScore(): void {
    let stars = 0;
    for (const rec of Object.values(this.saveData.records)) {
      stars += rec.stars || 0;
    }
    this.totalScore = stars * 100;
  }

  private showResultOverlay(result: RunResult): void {
    this.resultOverlay.removeAll(true);
    const trial = this.getCurrentTrial();
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480;

    const scrim = this.add.rectangle(0, 0, w, h, 0x0f0b09, 0.58).setOrigin(0, 0);
    const pw = Math.min(540, w - 32);
    const ph = compact ? Math.min(340, h - 24) : 390;
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    const card = this.add.graphics();
    card.fillStyle(0x1e1713, 0.96);
    card.fillRoundedRect(px, py, pw, ph, 14);
    card.lineStyle(3, result.passed ? 0x2ecc71 : 0xe74c3c, 1);
    card.strokeRoundedRect(px, py, pw, ph, 14);

    const headerText = result.passed
      ? `TEST PASSED!  ${'★'.repeat(result.stars)}${'☆'.repeat(3 - result.stars)}`
      : result.reason === 'sensor_snapped_launch' || result.reason === 'sensor_snapped_midrun'
      ? 'SENSOR PAYLOAD SNAPPED!'
      : 'CALIBRATION MISSED';

    const title = this.add
      .text(w / 2, py + 32, headerText, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '22px' : '28px',
        color: result.passed ? '#2ecc71' : '#ff5c5c',
      })
      .setOrigin(0.5);

    let diag = '';
    if (result.passed) {
      diag = `Precision telemetry verified! F_net = ${result.totalForceN} N ÷ ${result.finalMassKg} kg = ${result.measuredAccelMs2.toFixed(2)} m/s².`;
    } else if (result.reason === 'sensor_snapped_launch') {
      diag = `Launch acceleration (${result.measuredAccelMs2.toFixed(1)} m/s² / ${result.peakG.toFixed(2)} G) exceeded the ${trial.maxGLimit.toFixed(2)} G sensor limit! Reduce thrust or add mass.`;
    } else if (result.reason === 'sensor_snapped_midrun') {
      diag = `A dust devil scattered ${result.cratesLost} crate(s)! Dropping mass spiked a = F/m past ${trial.maxGLimit.toFixed(2)} G! Hold STABILIZE through dust devils!`;
    } else if (result.reason === 'min_mass') {
      diag = `Final mass (${result.finalMassKg} kg) was below the required ${trial.minTotalMassKg} kg. Add heavier cargo crates or stabilize through gusts!`;
    } else if (result.reason === 'too_slow') {
      diag = `Measured a = ${result.measuredAccelMs2.toFixed(2)} m/s² was below target ${trial.targetAccelMs2.toFixed(2)} m/s². Add thrust or remove mass!`;
    } else {
      diag = `Measured a = ${result.measuredAccelMs2.toFixed(2)} m/s² was above target ${trial.targetAccelMs2.toFixed(2)} m/s². Add mass or reduce thrust!`;
    }

    const diagTxt = this.add
      .text(w / 2, py + (compact ? 74 : 88), diag, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#f2e6d0',
        align: 'center',
        wordWrap: { width: pw - 44 },
      })
      .setOrigin(0.5);

    // Telemetry grid box
    const boxY = py + (compact ? 114 : 138);
    const boxH = compact ? 92 : 108;
    const statsBox = this.add.graphics();
    statsBox.fillStyle(0x120e0c, 0.9);
    statsBox.fillRoundedRect(px + 22, boxY, pw - 44, boxH, 8);
    statsBox.lineStyle(1, 0x6b5844, 0.8);
    statsBox.strokeRoundedRect(px + 22, boxY, pw - 44, boxH, 8);

    const col1 = px + 38;
    const col2 = w / 2 + 12;
    const sStyle = { fontFamily: 'SpaceMono, monospace', fontSize: compact ? '12px' : '13px', color: '#ffeaa7' };

    const st1 = this.add.text(col1, boxY + 14, `F_net:    ${result.totalForceN} N`, sStyle);
    const st2 = this.add.text(col1, boxY + 40, `Mass m:   ${result.finalMassKg} kg`, sStyle);
    const st3 = this.add.text(col1, boxY + 66, `Peak G:   ${result.peakG.toFixed(2)} / ${trial.maxGLimit.toFixed(2)} G`, sStyle);

    const st4 = this.add.text(col2, boxY + 14, `Target a: ${trial.targetAccelMs2.toFixed(2)} m/s²`, sStyle);
    const st5 = this.add.text(col2, boxY + 40, `Actual a: ${result.measuredAccelMs2.toFixed(2)} m/s²`, sStyle);
    const st6 = this.add.text(col2, boxY + 66, `Run Time: ${result.runTimeSec.toFixed(2)} s`, sStyle);

    this.resultOverlay.add([scrim, card, title, diagTxt, statsBox, st1, st2, st3, st4, st5, st6]);

    // Blueprint / Frame unlock callout
    if (result.newUnlockText) {
      const unlockTxt = this.add
        .text(w / 2, boxY + boxH + 24, `★ ${result.newUnlockText} ★`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: '#1b1512',
          backgroundColor: '#ffd166',
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5);
      this.resultOverlay.add(unlockTxt);
    }

    // Action buttons
    const btnY = py + ph - 38;
    const hasNext = result.passed && this.trialIndex + 1 < TRIALS.length;

    const retryX = hasNext ? w / 2 - 96 : w / 2;
    this.addOverlayButton(this.resultOverlay, retryX, btnY, 168, 44, 'TUNE SLED', 0xd96b27, () => {
      this.audio.playSfx('sfx_snap', 0.5);
      this.setPhase('assembly');
      this.refreshSledVisuals();
      this.updateAssemblyTelemetry();
      this.rebuildAssemblyDock();
    });

    if (hasNext) {
      this.addOverlayButton(this.resultOverlay, w / 2 + 96, btnY, 168, 44, 'NEXT TRIAL', 0x27ae60, () => {
        this.audio.playSfx('sfx_lever', 0.55);
        this.loadTrial(this.trialIndex + 1, false);
        this.setPhase('assembly');
      });
    }

    this.resultOverlay.setScrollFactor(0, 0, true);
    this.resultOverlay.setVisible(true);
  }

  private showTrialSelectOverlay(): void {
    this.trialSelectOverlay.removeAll(true);
    const w = this.viewW;
    const h = this.viewH;
    const compact = h < 480;

    const scrim = this.add.rectangle(0, 0, w, h, 0x0f0b09, 0.65).setOrigin(0, 0).setInteractive();
    const pw = Math.min(580, w - 32);
    const ph = compact ? Math.min(340, h - 24) : 410;
    const px = w / 2 - pw / 2;
    const py = h / 2 - ph / 2;

    const card = this.add.graphics();
    card.fillStyle(0x1e1713, 0.97);
    card.fillRoundedRect(px, py, pw, ph, 14);
    card.lineStyle(2.5, 0xe8a849, 1);
    card.strokeRoundedRect(px, py, pw, ph, 14);

    const hdr = this.add
      .text(w / 2, py + 28, 'SELECT TEST-TRACK TRIAL', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: '#ffeaa7',
      })
      .setOrigin(0.5);

    this.trialSelectOverlay.add([scrim, card, hdr]);

    const rowH = compact ? 38 : 46;
    const startY = py + 54;
    TRIALS.forEach((tr, idx) => {
      const unlocked = idx <= this.saveData.unlockedTrialMax;
      const rec = this.saveData.records[tr.id];
      const ry = startY + idx * (rowH + 6);
      const rowGfx = this.add.graphics();
      rowGfx.fillStyle(idx === this.trialIndex ? 0x4a3525 : unlocked ? 0x2b221c : 0x1a1512, 1);
      rowGfx.fillRoundedRect(px + 20, ry, pw - 40, rowH, 8);
      rowGfx.lineStyle(1.5, idx === this.trialIndex ? 0xffd166 : unlocked ? 0x7a6550 : 0x3b322b, 1);
      rowGfx.strokeRoundedRect(px + 20, ry, pw - 40, rowH, 8);

      const starsStr = rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : unlocked ? 'READY' : 'LOCKED';
      const lbl = this.add
        .text(px + 34, ry + rowH / 2, `${tr.title}  (${tr.targetAccelMs2} m/s²)`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: unlocked ? '#fff6e0' : '#73675c',
        })
        .setOrigin(0, 0.5);

      const st = this.add
        .text(px + pw - 34, ry + rowH / 2, starsStr, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '12px' : '13px',
          color: rec ? '#ffd166' : unlocked ? '#54d2d2' : '#5e534a',
        })
        .setOrigin(1, 0.5);

      this.trialSelectOverlay.add([rowGfx, lbl, st]);

      if (unlocked) {
        const hit = this.add
          .rectangle(w / 2, ry + rowH / 2, pw - 40, rowH, 0x000000, 0)
          .setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => {
          this.audio.playSfx('sfx_snap', 0.55);
          this.trialSelectOverlay.setVisible(false);
          this.loadTrial(idx, false);
          this.setPhase('assembly');
        });
        this.trialSelectOverlay.add(hit);
      }
    });

    this.addOverlayButton(this.trialSelectOverlay, w / 2, py + ph - 30, 130, 38, 'CLOSE', 0x554940, () => {
      this.trialSelectOverlay.setVisible(false);
    });

    this.trialSelectOverlay.setScrollFactor(0, 0, true);
    this.trialSelectOverlay.setVisible(true);
  }

  private addOverlayButton(
    container: Phaser.GameObjects.Container,
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    color: number,
    onClick: () => void
  ): void {
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
    bg.lineStyle(2, 0xffeaa7, 0.9);
    bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);

    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    const hit = this.add.rectangle(x, y, w, h, 0x000000, 0).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);
    container.add([bg, txt, hit]);
  }

  private applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);
    const compact = this.viewH < 480 || this.viewW < 900;

    // Position salt-flat rail cleanly above bottom dock
    const dockReserve = compact ? 116 : 142;
    this.railY = Math.round(this.viewH - dockReserve - (compact ? 42 : 70));

    // Resize background layers — position horizon mesas right above the salt-flat track top edge!
    this.skyTile.setSize(this.viewW, this.viewH);
    const skyScale = Math.max(this.viewH / 1024, 0.58);
    this.skyTile.setTileScale(skyScale, skyScale);
    const trackScale = compact ? 0.34 : 0.44;
    const trackTopY = this.railY + Math.round(240 * trackScale) - Math.round(520 * trackScale);
    // In desert_sky.png (1024px tall), mesas sit around y = 630px -> align 640 * skyScale to trackTopY + 18
    const desiredSkyY = 640 - (trackTopY + 18) / skyScale;
    this.skyTile.tilePositionY = Math.max(0, desiredSkyY);

    // Position salt_flat_track so its top rail aligns cleanly with railY
    this.saltFloorRect.setPosition(0, this.railY - 20).setSize(this.viewW, this.viewH - this.railY + 40);
    this.trackTile.setSize(this.viewW, Math.round(1024 * trackScale));
    this.trackTile.setTileScale(trackScale, trackScale);
    this.trackTile.setPosition(0, this.railY + Math.round(240 * trackScale));

    this.finishFlashRect.setSize(this.viewW, this.viewH);

    // Reposition launch pad entities
    this.engineerSprite.setPosition(SLED_LAUNCH_X - 265, this.railY + 8);
    this.leverSprite.setPosition(SLED_LAUNCH_X - 195, this.railY + 10);
    this.leverPromptText.setPosition(SLED_LAUNCH_X - 195, this.railY - 88);
    if (this.phase === 'assembly' || this.phase === 'title') {
      this.sledContainer.setPosition(SLED_LAUNCH_X, this.railY);
    }

    // Top-left Trial info plate (clear of top-left safe margin)
    const padX = 16;
    const padY = 12;
    const plateW = Math.min(compact ? 380 : 470, this.viewW - 220);
    const plateH = compact ? 54 : 62;
    this.topLeftPlate.clear();
    this.topLeftPlate.fillStyle(0x1b1512, 0.88);
    this.topLeftPlate.fillRoundedRect(padX, padY, plateW, plateH, 10);
    this.topLeftPlate.lineStyle(2, 0xc79c5e, 0.85);
    this.topLeftPlate.strokeRoundedRect(padX, padY, plateW, plateH, 10);

    this.trialTitleText.setPosition(padX + 12, padY + 7).setFontSize(compact ? '14px' : '17px');
    this.trialGoalText.setPosition(padX + 12, padY + (compact ? 29 : 34)).setFontSize(compact ? '11px' : '12px');

    // Top-right Controls & G-Force Dial
    this.muteBtn.setPosition(this.viewW - 14, padY);
    this.trialsBtn.setPosition(this.viewW - 92, padY);
    const dialScale = compact ? 0.78 : 0.96;
    this.gDial.setScale(dialScale);
    this.gDial.setPosition(this.viewW - (compact ? 62 : 76), padY + (compact ? 84 : 102));

    // Equation bar centered below top bar
    const eqW = Math.min(compact ? 430 : 520, this.viewW - 190);
    const eqH = compact ? 44 : 52;
    const eqX = Math.max(padX, (this.viewW - eqW) / 2 - (compact ? 25 : 20));
    const eqY = padY + plateH + 8;
    this.equationPlate.clear();
    this.equationPlate.fillStyle(0x16110e, 0.88);
    this.equationPlate.fillRoundedRect(eqX, eqY, eqW, eqH, 8);
    this.equationPlate.lineStyle(1.5, 0x8f724d, 0.85);
    this.equationPlate.strokeRoundedRect(eqX, eqY, eqW, eqH, 8);

    this.equationText.setPosition(eqX + eqW / 2, eqY + (compact ? 14 : 17)).setFontSize(compact ? '13px' : '15px');
    this.equationStatusText.setPosition(eqX + eqW / 2, eqY + (compact ? 32 : 37)).setFontSize(compact ? '11px' : '12px');

    // Run HUD positioning
    this.runProgressBg.setPosition(this.viewW / 2, this.viewH - 36);
    this.runProgressFill.setPosition(this.viewW / 2 - 158, this.viewH - 36);
    this.runProgressText.setPosition(this.viewW / 2, this.viewH - 56);
    this.mirageBadge.setPosition(this.viewW / 2, eqY + eqH + 22);
    this.stabilizeBtn.setPosition(this.viewW - 102, this.viewH - 46);

    // Rebuild dock & title overlay to match new viewport dimensions
    this.rebuildAssemblyDock();
    if (this.phase === 'title') {
      this.titleOverlay.removeAll(true);
      this.buildTitleOverlay();
    }
    this.buildTrackWorld(this.getCurrentTrial());
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      state: {
        screen: 'title',
        phase: 'title',
        score: 0,
        lives: 1,
        trialIndex: 0,
        forceN: 500,
        massKg: 200,
        accelMs2: 2.5,
        gForce: 0.25,
        distanceM: 0,
        player: { x: SLED_LAUNCH_X, y: this.railY },
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startLab() {
        self.startFromTitle();
      },
      launch() {
        self.launchRun();
      },
      selectTrial(index: number) {
        self.loadTrial(index, false);
        self.setPhase('assembly');
      },
    };
    this.syncGameHandleState();
  }

  private syncGameHandleState(): void {
    if (!window.game) return;
    const summary = computePhysicsSummary(this.sledConfig, this.getCurrentTrial());
    const screen: 'title' | 'playing' | 'gameover' =
      this.phase === 'title' ? 'title' : this.phase === 'result' ? 'gameover' : 'playing';
    window.game.state = {
      screen,
      phase: this.phase,
      score: this.totalScore,
      lives: this.sensorSnappedAt === 'none' ? 1 : 0,
      trialIndex: this.trialIndex,
      forceN: this.phase === 'running' ? this.currentForceN : summary.totalForceN,
      massKg: this.phase === 'running' ? this.currentMassKg : summary.totalMassKg,
      accelMs2: this.phase === 'running' ? this.sledAccelMs2 : summary.accelMs2,
      gForce: (this.phase === 'running' ? this.sledAccelMs2 : summary.accelMs2) / GRAVITY_MS2,
      distanceM: this.sledDistM,
      player: {
        x: Math.round(this.sledContainer?.x ?? SLED_LAUNCH_X),
        y: Math.round(this.sledContainer?.y ?? this.railY),
      },
    };
  }
}
