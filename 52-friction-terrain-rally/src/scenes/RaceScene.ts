import Phaser from 'phaser';
import {
  ENDURANCE_CONFIG,
  LEG_ORDER,
  TERRAINS,
  TIRES,
  WEIGHTS,
  getLegName,
  getLegStarTimes,
  getTerrainAtDistance,
} from '../data/rallyData';
import { LegId, RunSummary, TerrainId, TireId, WeightId } from '../types';
import { PIXELS_PER_METER, RoverInput, RoverPhysics } from '../physics/RoverPhysics';
import { getSave, isTouchDevice, persistSave, setGamepadControls } from '../platform';
import { soundManager } from '../audio/SoundManager';

interface RaceInitData {
  legId?: LegId;
  tireId?: TireId;
  weightId?: WeightId;
  shockLevel?: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: number;
  life: number;
  maxLife: number;
}

interface SkidMark {
  worldX: number;
  yPx: number;
  alpha: number;
  color: number;
}

export class RaceScene extends Phaser.Scene {
  private physicsSim!: RoverPhysics;
  private legId: LegId = 'ice';
  private tireId: TireId = 'allterrain';
  private weightId: WeightId = 'medium';
  private shockLevel = 1;

  // Parallax & terrain rendering
  private bgPrimary!: Phaser.GameObjects.TileSprite;
  private bgSecondary!: Phaser.GameObjects.TileSprite;
  private currentBgKey = 'bg_ice';
  private terrainCanvasKey = 'race_terrain_canvas';
  private terrainCanvasTex!: Phaser.Textures.CanvasTexture;
  private terrainImage!: Phaser.GameObjects.Image;
  private terrainPatterns: Partial<Record<TerrainId, CanvasPattern | null>> = {};

  // World objects
  private worldContainer!: Phaser.GameObjects.Container;
  private oilSprites: Array<{ sprite: Phaser.GameObjects.Image; warn: Phaser.GameObjects.Text; xMeters: number }> = [];
  private finishArch!: Phaser.GameObjects.Image;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private particles: DustParticle[] = [];
  private skidMarks: SkidMark[] = [];

  // Rover visual assembly
  private roverContainer!: Phaser.GameObjects.Container;
  private roverChassisGroup!: Phaser.GameObjects.Container;
  private roverBodyImg!: Phaser.GameObjects.Image;
  private roverCargoImg!: Phaser.GameObjects.Sprite;
  private wheelRear!: Phaser.GameObjects.Sprite;
  private wheelFront!: Phaser.GameObjects.Sprite;
  private shockGfx!: Phaser.GameObjects.Graphics;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private muBarFill!: Phaser.GameObjects.Rectangle;
  private muText!: Phaser.GameObjects.Text;
  private slipAlertText!: Phaser.GameObjects.Text;
  private terrainBadgeBg!: Phaser.GameObjects.Rectangle;
  private terrainBadgeText!: Phaser.GameObjects.Text;
  private speedText!: Phaser.GameObjects.Text;
  private boostBarFill!: Phaser.GameObjects.Rectangle;
  private progressMarker!: Phaser.GameObjects.Arc;
  private progressTrackX = 0;
  private progressTrackW = 240;
  private timerText!: Phaser.GameObjects.Text;
  private zoneBannerText!: Phaser.GameObjects.Text;

  // Touch / keyboard input
  private keys!: {
    right: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private touchState = { gas: false, brake: false, boost: false };
  private touchControlsContainer!: Phaser.GameObjects.Container;

  // Finish modal
  private finishOverlay: Phaser.GameObjects.Container | null = null;
  private transitioning = false;
  private cameraWorldX = 0;
  private baseGroundY = 480;
  private lastCountdownBeep = -1;
  private countdownTimer = 0; // brief 0.8s ready-go feel, or immediate control!

  constructor() {
    super({ key: 'RaceScene' });
  }

  init(data?: RaceInitData): void {
    const save = getSave();
    this.legId = data?.legId ?? save.selectedLeg;
    this.tireId = data?.tireId ?? save.selectedTire;
    this.weightId = data?.weightId ?? save.selectedWeight;
    this.shockLevel = data?.shockLevel ?? save.shockLevel;
    this.transitioning = false;
    this.particles = [];
    this.skidMarks = [];
    this.touchState = { gas: false, brake: false, boost: false };
    this.finishOverlay = null;
    this.countdownTimer = 0;
    this.lastCountdownBeep = -1;
  }

  create(): void {
    // We render custom game-styled Brake/Gas/Boost pedals natively for phones
    setGamepadControls(null);

    this.physicsSim = new RoverPhysics(this.legId, this.tireId, this.weightId, this.shockLevel);
    this.cameraWorldX = 0;
    this.baseGroundY = Math.round(this.scale.height * 0.74);

    // 1. Parallax Backgrounds
    const initTerrain = this.physicsSim.currentTerrain;
    this.currentBgKey = TERRAINS[initTerrain].bgKey;
    this.bgPrimary = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, this.currentBgKey).setOrigin(0, 0);
    this.bgSecondary = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, this.currentBgKey)
      .setOrigin(0, 0)
      .setAlpha(0);

    // 2. Dynamic textured hilly terrain CanvasTexture
    this.createOrResizeTerrainCanvas(this.scale.width, this.scale.height);
    this.terrainImage = this.add.image(0, 0, this.terrainCanvasKey).setOrigin(0, 0);

    // 3. World container for oil patches, finish arch, particles
    this.worldContainer = this.add.container(0, 0);
    this.oilSprites = [];
    for (const patch of this.physicsSim.oilPatches) {
      const sprite = this.add.image(0, 0, 'oil_patch').setOrigin(0.5, 0.58);
      sprite.setDisplaySize(patch.widthMeters * PIXELS_PER_METER * 0.95, 36);
      const warn = this.add
        .text(0, 0, '⚠ OIL', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#fde047',
          stroke: '#0f172a',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      this.worldContainer.add([sprite, warn]);
      this.oilSprites.push({ sprite, warn, xMeters: patch.xMeters + patch.widthMeters * 0.5 });
    }

    this.finishArch = this.add.image(0, 0, 'finish_arch').setOrigin(0.5, 0.92).setScale(0.68);
    this.worldContainer.add(this.finishArch);

    this.particleGfx = this.add.graphics();

    // 4. Rover visual assembly
    this.roverContainer = this.add.container(0, 0);
    this.shockGfx = this.add.graphics();
    this.roverChassisGroup = this.add.container(0, 0);

    const tireFrame = TIRES[this.tireId].frameIndex;
    const cargoFrame = WEIGHTS[this.weightId].frameIndex;

    this.roverCargoImg = this.add.sprite(-24, -46, 'cargo', cargoFrame).setOrigin(0.5, 0.96).setScale(0.34);
    this.roverBodyImg = this.add.image(0, 0, 'rover_body').setScale(0.48);
    this.roverChassisGroup.add([this.roverCargoImg, this.roverBodyImg]);

    this.wheelRear = this.add.sprite(-54, 44, 'wheels', tireFrame).setOrigin(0.5, 0.742).setScale(0.245);
    this.wheelFront = this.add.sprite(52, 44, 'wheels', tireFrame).setOrigin(0.5, 0.742).setScale(0.245);

    this.roverContainer.add([this.shockGfx, this.roverChassisGroup, this.wheelRear, this.wheelFront]);

    // 5. HUD & Touch Pedals
    this.hudContainer = this.add.container(0, 0);
    this.touchControlsContainer = this.add.container(0, 0);
    this.buildHUD();
    this.buildTouchControls();

    // 6. Keyboard controls
    const kb = this.input.keyboard!;
    this.keys = {
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };

    kb.on('keydown-R', () => this.restartRace());
    kb.on('keydown-ESC', () => this.goToGarage());

    // Unlock audio on first pointer or key interaction
    this.input.once('pointerdown', () => {
      soundManager.unlockAndStartBgm(this);
      soundManager.startEngineLoop(this);
    });
    kb.once('keydown', () => {
      soundManager.unlockAndStartBgm(this);
      soundManager.startEngineLoop(this);
    });
    soundManager.startEngineLoop(this);

    this.layoutScene();
    this.renderTerrainSlice();
    this.syncWorldVisuals(0);
    this.syncGameHandle();

    const onResize = () => {
      if (!this.scene.isActive()) return;
      this.createOrResizeTerrainCanvas(this.scale.width, this.scale.height);
      this.terrainImage.setTexture(this.terrainCanvasKey);
      this.buildHUD();
      this.buildTouchControls();
      this.layoutScene();
      this.renderTerrainSlice();
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      soundManager.stopEngineLoop();
    });
  }

  private createOrResizeTerrainCanvas(w: number, h: number): void {
    const cw = Math.max(320, Math.ceil(w));
    const ch = Math.max(240, Math.ceil(h));
    if (this.textures.exists(this.terrainCanvasKey)) {
      this.textures.remove(this.terrainCanvasKey);
    }
    this.terrainCanvasTex = this.textures.createCanvas(this.terrainCanvasKey, cw, ch)!;
    this.terrainPatterns = {};
    const ctx = this.terrainCanvasTex.context;
    const allTerrains: TerrainId[] = ['ice', 'mud', 'gravel', 'rubber'];
    for (const tId of allTerrains) {
      const tex = this.textures.get(TERRAINS[tId].texKey);
      const src = tex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
      if (src) {
        this.terrainPatterns[tId] = ctx.createPattern(src, 'repeat');
      }
    }
  }

  private buildHUD(): void {
    this.hudContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 780 || h < 450;
    const safeLeft = compact ? 14 : 18;
    const safeTop = compact ? 10 : 14;

    // ─── TOP-LEFT: Terrain Badge + Live Grip (μ) Meter ──────────
    const leftW = compact ? 186 : 230;
    const leftH = compact ? 66 : 78;
    const leftPlate = this.add
      .rectangle(safeLeft, safeTop, leftW, leftH, 0x0f172a, 0.84)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0x38bdf8);

    const tCfg = TERRAINS[this.physicsSim.currentTerrain];
    this.terrainBadgeBg = this.add
      .rectangle(safeLeft + 8, safeTop + 7, compact ? 92 : 112, compact ? 22 : 25, Phaser.Display.Color.HexStringToColor(tCfg.badgeHex).color)
      .setOrigin(0, 0);
    this.terrainBadgeText = this.add
      .text(safeLeft + (compact ? 54 : 64), safeTop + (compact ? 18 : 19), tCfg.shortName.toUpperCase(), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.muText = this.add
      .text(safeLeft + leftW - 8, safeTop + (compact ? 18 : 19), 'μ = 0.50', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '14px' : '17px',
        color: '#fde047',
      })
      .setOrigin(1, 0.5);

    const muLbl = this.add
      .text(safeLeft + 8, safeTop + (compact ? 38 : 44), 'GRIP', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '12px',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0.5);

    const muBarW = leftW - 56;
    const muTrack = this.add
      .rectangle(safeLeft + 46, safeTop + (compact ? 38 : 44), muBarW, compact ? 12 : 14, 0x1e293b)
      .setOrigin(0, 0.5);
    this.muBarFill = this.add
      .rectangle(safeLeft + 46, safeTop + (compact ? 38 : 44), muBarW * 0.5, compact ? 12 : 14, 0x22c55e)
      .setOrigin(0, 0.5);

    this.slipAlertText = this.add
      .text(safeLeft + leftW / 2, safeTop + leftH - 11, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: '#f87171',
      })
      .setOrigin(0.5);

    this.hudContainer.add([
      leftPlate,
      this.terrainBadgeBg,
      this.terrainBadgeText,
      this.muText,
      muLbl,
      muTrack,
      this.muBarFill,
      this.slipAlertText,
    ]);

    // ─── TOP-CENTER: Progress Bar + Timer ───────────────────────
    const centerW = Math.min(compact ? 210 : 300, Math.max(150, w - leftW - (compact ? 210 : 280) - 48));
    const centerX = w / 2;
    const centerPlate = this.add
      .rectangle(centerX, safeTop, centerW, compact ? 52 : 60, 0x0f172a, 0.84)
      .setOrigin(0.5, 0)
      .setStrokeStyle(2, 0xfde047);

    this.timerText = this.add
      .text(centerX, safeTop + (compact ? 15 : 18), '00:00.0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '17px' : '21px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.progressTrackW = centerW - 28;
    this.progressTrackX = centerX - this.progressTrackW / 2;
    const barY = safeTop + (compact ? 36 : 42);

    this.hudContainer.add([centerPlate, this.timerText]);

    if (this.legId === 'endurance') {
      const segColors = [0x38bdf8, 0xa16207, 0xd97706, 0xef4444];
      const segW = this.progressTrackW / 4;
      segColors.forEach((col, i) => {
        const seg = this.add.rectangle(this.progressTrackX + i * segW, barY, segW - 1, 9, col, 0.85).setOrigin(0, 0.5);
        this.hudContainer.add(seg);
      });
    } else {
      const progTrack = this.add
        .rectangle(this.progressTrackX, barY, this.progressTrackW, 9, 0x334155)
        .setOrigin(0, 0.5);
      this.hudContainer.add(progTrack);
    }

    const finishDot = this.add.rectangle(this.progressTrackX + this.progressTrackW, barY, 6, 14, 0xffffff).setOrigin(0.5);
    this.progressMarker = this.add.circle(this.progressTrackX, barY, 6, 0xfde047).setStrokeStyle(2, 0x0f172a);
    this.hudContainer.add([finishDot, this.progressMarker]);

    // ─── TOP-RIGHT: Speedometer + Boost + Quick Buttons ─────────
    const rightW = compact ? 182 : 224;
    const rightX = w - safeLeft - rightW;
    const rightPlate = this.add
      .rectangle(rightX, safeTop, rightW, compact ? 66 : 78, 0x0f172a, 0.84)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0x38bdf8);

    this.speedText = this.add
      .text(rightX + 10, safeTop + (compact ? 18 : 21), '0 km/h', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '18px' : '22px',
        color: '#38bdf8',
      })
      .setOrigin(0, 0.5);

    // Compact Garage & Retry buttons
    const garageBtn = this.add
      .rectangle(rightX + rightW - 36, safeTop + (compact ? 18 : 20), 60, compact ? 24 : 26, 0x334155)
      .setStrokeStyle(1.5, 0xfde047)
      .setInteractive({ useHandCursor: true });
    const garageLbl = this.add
      .text(rightX + rightW - 36, safeTop + (compact ? 18 : 20), 'GARAGE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '11px',
        color: '#fde047',
      })
      .setOrigin(0.5);
    garageBtn.on('pointerdown', () => this.goToGarage());

    // Boost meter
    const boostLbl = this.add
      .text(rightX + 10, safeTop + (compact ? 45 : 53), 'BOOST', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '10px' : '12px',
        color: '#facc15',
      })
      .setOrigin(0, 0.5);

    const boostTrackW = rightW - 64;
    const boostTrack = this.add
      .rectangle(rightX + 54, safeTop + (compact ? 45 : 53), boostTrackW, compact ? 11 : 13, 0x1e293b)
      .setOrigin(0, 0.5);
    this.boostBarFill = this.add
      .rectangle(rightX + 54, safeTop + (compact ? 45 : 53), boostTrackW * 0.5, compact ? 11 : 13, 0xf59e0b)
      .setOrigin(0, 0.5);

    this.hudContainer.add([
      rightPlate,
      this.speedText,
      garageBtn,
      garageLbl,
      boostLbl,
      boostTrack,
      this.boostBarFill,
    ]);

    // Zone transition banner (center-mid)
    this.zoneBannerText = this.add
      .text(w / 2, safeTop + (compact ? 74 : 90), '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '22px' : '30px',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.hudContainer.add(this.zoneBannerText);

    // Subtle control hint at bottom-center (desktop vs touch)
    const hintStr = isTouchDevice()
      ? 'Hold GAS to drive • BRAKE on oil patches • BOOST on high grip'
      : 'Hold → / D: Gas  •  ← / A: Brake  •  SPACE: Grip Boost  •  R: Retry';
    const hintBg = this.add
      .rectangle(w / 2, h - 16, Math.min(w - 220, compact ? 380 : 490), 22, 0x0f172a, 0.65);
    const hintTxt = this.add
      .text(w / 2, h - 16, hintStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    this.hudContainer.add([hintBg, hintTxt]);

    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private buildTouchControls(): void {
    this.touchControlsContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 780 || h < 450;
    const btnW = compact ? 84 : 96;
    const btnH = compact ? 58 : 66;
    const margin = compact ? 14 : 22;

    const makePedal = (
      x: number,
      y: number,
      pw: number,
      ph: number,
      label: string,
      color: number,
      border: number,
      onChange: (down: boolean) => void
    ) => {
      const bg = this.add
        .rectangle(x, y, pw, ph, color, 0.82)
        .setStrokeStyle(3, border)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(x, y, label, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '16px' : '18px',
          color: '#ffffff',
          stroke: '#0f172a',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      bg.on('pointerdown', () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.startEngineLoop(this);
        bg.setScale(0.94);
        onChange(true);
      });
      bg.on('pointerup', () => {
        bg.setScale(1.0);
        onChange(false);
      });
      bg.on('pointerout', () => {
        bg.setScale(1.0);
        onChange(false);
      });
      this.touchControlsContainer.add([bg, txt]);
    };

    // Left thumb: BRAKE
    makePedal(margin + btnW / 2, h - margin - btnH / 2, btnW, btnH, 'BRAKE', 0xef4444, 0x991b1b, (d) => {
      this.touchState.brake = d;
    });

    // Right thumb: GAS + BOOST
    makePedal(w - margin - btnW / 2, h - margin - btnH / 2, btnW, btnH, 'GAS ▶', 0x22c55e, 0x15803d, (d) => {
      this.touchState.gas = d;
    });
    makePedal(
      w - margin - btnW - 12 - btnW * 0.44,
      h - margin - btnH / 2,
      Math.round(btnW * 0.86),
      btnH,
      'BOOST',
      0xf59e0b,
      0xb45309,
      (d) => {
        this.touchState.boost = d;
      }
    );

    this.touchControlsContainer.setScrollFactor(0, 0, true);
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.baseGroundY = Math.round(h * 0.72);

    const bgScale = Math.max(h / 1024, 0.5);
    this.bgPrimary.setSize(w, h).setTileScale(bgScale, bgScale);
    this.bgSecondary.setSize(w, h).setTileScale(bgScale, bgScale);

    const roverScale = w < 720 || h < 440 ? 0.76 : 0.96;
    this.roverContainer.setScale(roverScale);
  }

  private readInput(): RoverInput {
    let gpThrottle = false;
    let gpBrake = false;
    let gpBoost = false;
    try {
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          if (pad.axes[0] > 0.25 || pad.buttons[7]?.pressed || pad.buttons[0]?.pressed || pad.buttons[15]?.pressed) {
            gpThrottle = true;
          }
          if (pad.axes[0] < -0.25 || pad.buttons[6]?.pressed || pad.buttons[1]?.pressed || pad.buttons[14]?.pressed) {
            gpBrake = true;
          }
          if (pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) {
            gpBoost = true;
          }
        }
      }
    } catch {
      // Ignore
    }

    return {
      throttle:
        this.keys.right.isDown ||
        this.keys.d.isDown ||
        this.keys.up.isDown ||
        this.keys.w.isDown ||
        this.touchState.gas ||
        gpThrottle,
      brake:
        this.keys.left.isDown ||
        this.keys.a.isDown ||
        this.keys.down.isDown ||
        this.keys.s.isDown ||
        this.touchState.brake ||
        gpBrake,
      boost: this.keys.space.isDown || this.touchState.boost || gpBoost,
    };
  }

  /**
   * Public deterministic step used both by Phaser update() and window.game.sim(seconds).
   */
  public stepSimulation(dt: number, forcedInput?: RoverInput): void {
    const input = forcedInput ?? this.readInput();
    const events = this.physicsSim.step(dt, input);

    if (events.hitOil) {
      soundManager.playSfx(this, 'sfx_oil', 0.65);
      this.spawnOilSplash();
    }
    if (events.landedHard) {
      soundManager.playSfx(this, 'sfx_bounce', 0.55);
      this.cameras.main.shake(110, 0.004);
    }
    if (events.terrainChanged) {
      this.onTerrainZoneChanged(events.terrainChanged);
    }
    if (events.finished && !this.finishOverlay) {
      this.handleRaceFinished();
    }

    // Spawn terrain-specific tire particles (snow sprays, mud splashes, gravel kicks, rubber skids)
    this.emitSurfaceParticles(dt, input);
    this.updateParticles(dt);

    // Update live engine & slip audio
    const speedRatio = Math.min(1, Math.abs(this.physicsSim.speed) / 36);
    soundManager.updateEngine(
      speedRatio,
      input.throttle ? 1 : 0,
      this.physicsSim.wheelSlip,
      this.physicsSim.currentTerrain,
      !this.physicsSim.finished
    );

    this.syncWorldVisuals(dt);
    this.renderTerrainSlice();
    this.updateHUD();
    this.syncGameHandle();
  }

  private onTerrainZoneChanged(nextTerrain: TerrainId): void {
    const cfg = TERRAINS[nextTerrain];
    if (cfg.bgKey !== this.currentBgKey) {
      this.bgSecondary.setTexture(cfg.bgKey).setAlpha(0);
      this.tweens.add({
        targets: this.bgSecondary,
        alpha: 1,
        duration: 650,
        onComplete: () => {
          this.bgPrimary.setTexture(cfg.bgKey);
          this.bgSecondary.setAlpha(0);
          this.currentBgKey = cfg.bgKey;
        },
      });
    }

    // Flash zone banner
    this.zoneBannerText.setText(`ENTERING ${cfg.name.toUpperCase()}!`).setAlpha(1).setScale(0.85);
    this.tweens.killTweensOf(this.zoneBannerText);
    this.tweens.add({
      targets: this.zoneBannerText,
      scale: 1.05,
      duration: 240,
      yoyo: false,
      onComplete: () => {
        this.tweens.add({
          targets: this.zoneBannerText,
          alpha: 0,
          delay: 1100,
          duration: 450,
        });
      },
    });
  }

  private spawnOilSplash(): void {
    const rx = this.roverContainer.x;
    const ry = this.roverContainer.y + 42 * this.roverContainer.scaleY;
    const rainbow = [0x1e1b4b, 0x22d3ee, 0xe879f9, 0x4ade80, 0xfacc15];
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x: rx + (Math.random() - 0.5) * 60,
        y: ry,
        vx: -60 - Math.random() * 140,
        vy: -90 - Math.random() * 160,
        size: 4 + Math.random() * 5,
        color: rainbow[i % rainbow.length],
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
      });
    }
  }

  private emitSurfaceParticles(dt: number, input: RoverInput): void {
    const sim = this.physicsSim;
    if (!sim.grounded || Math.abs(sim.speed) < 1.5) return;

    const tCfg = TERRAINS[sim.currentTerrain];
    const scale = this.roverContainer.scaleY;
    const rearWheelX = this.roverContainer.x - 54 * scale;
    const rearWheelY = this.roverContainer.y + 48 * scale;

    // Emit rate scales with speed + wheel slip
    const intensity = Math.min(1, Math.abs(sim.speed) / 28) * 0.45 + sim.wheelSlip * 1.1;
    if (Math.random() < intensity * dt * 42 && this.particles.length < 110) {
      const col = tCfg.particleColors[Math.floor(Math.random() * tCfg.particleColors.length)];
      this.particles.push({
        x: rearWheelX + (Math.random() - 0.5) * 14,
        y: rearWheelY,
        vx: -90 - Math.abs(sim.speed) * 4.5 - Math.random() * 70,
        vy: -45 - sim.wheelSlip * 110 - Math.random() * 60,
        size: sim.currentTerrain === 'mud' ? 5 + Math.random() * 5 : 3.5 + Math.random() * 4,
        color: col,
        life: 0.38 + Math.random() * 0.28,
        maxLife: 0.66,
      });
    }

    // Turbo boost flame puffs
    if (sim.boostActive && this.particles.length < 110) {
      this.particles.push({
        x: rearWheelX - 18,
        y: rearWheelY - 20 * scale,
        vx: -180 - Math.random() * 90,
        vy: (Math.random() - 0.5) * 40,
        size: 6 + Math.random() * 5,
        color: Math.random() > 0.5 ? 0xf97316 : 0xfde047,
        life: 0.22,
        maxLife: 0.22,
      });
    }

    // Rubber skid marks / ice tracks on heavy slip or braking
    if ((sim.wheelSlip > 0.28 || (input.brake && sim.speed > 8)) && this.skidMarks.length < 70) {
      const worldX = sim.xMeters * PIXELS_PER_METER - 45;
      const yPx = this.baseGroundY + sim.getTerrainHeightPx(sim.xMeters - 2.2);
      const skidCol =
        sim.currentTerrain === 'rubber'
          ? 0x111827
          : sim.currentTerrain === 'ice'
          ? 0xffffff
          : sim.currentTerrain === 'mud'
          ? 0x3b1f0b
          : 0x785027;
      this.skidMarks.push({ worldX, yPx, alpha: 0.65, color: skidCol });
    }
  }

  private updateParticles(dt: number): void {
    this.particleGfx.clear();

    // Draw skid marks in screen space
    for (let i = this.skidMarks.length - 1; i >= 0; i--) {
      const sm = this.skidMarks[i];
      sm.alpha -= dt * 0.24;
      const sx = sm.worldX - this.cameraWorldX;
      if (sm.alpha <= 0 || sx < -40) {
        this.skidMarks.splice(i, 1);
        continue;
      }
      this.particleGfx.fillStyle(sm.color, sm.alpha);
      this.particleGfx.fillRect(sx, sm.yPx - 2, 16, 4);
    }

    // Update & draw spray particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const a = Math.max(0, p.life / p.maxLife);
      this.particleGfx.fillStyle(p.color, a);
      this.particleGfx.fillCircle(p.x, p.y, p.size * (0.6 + 0.4 * a));
    }
  }

  private syncWorldVisuals(_dt: number): void {
    const w = this.scale.width;
    const sim = this.physicsSim;
    const roverScreenAnchorX = Math.round(w * 0.26);
    const roverWorldX = sim.xMeters * PIXELS_PER_METER;
    this.cameraWorldX = roverWorldX - roverScreenAnchorX;

    // Parallax backgrounds
    this.bgPrimary.tilePositionX = this.cameraWorldX * 0.22;
    this.bgSecondary.tilePositionX = this.cameraWorldX * 0.22;

    // Rover screen position & pitch
    const groundY = this.baseGroundY + sim.getTerrainHeightPx(sim.xMeters);
    const scale = this.roverContainer.scaleY;
    const wheelRadiusOffset = 68 * scale;
    this.roverContainer.setPosition(roverScreenAnchorX, groundY - wheelRadiusOffset + sim.yOffsetPx);
    this.roverContainer.rotation = sim.pitchRad;

    // Suspension bounce moves chassis relative to wheel axles!
    const compPx = sim.suspensionCompression * 12;
    this.roverChassisGroup.y = compPx;
    this.wheelRear.rotation = sim.wheelAngle;
    this.wheelFront.rotation = sim.wheelAngle;

    // Draw coil shock struts connecting chassis to axles
    this.shockGfx.clear();
    const strutColor = this.shockLevel >= 4 ? 0xfacc15 : this.shockLevel === 3 ? 0xa855f7 : 0x94a3b8;
    this.shockGfx.lineStyle(5, strutColor, 1);
    this.shockGfx.lineBetween(-54, 14 + compPx, -54, 42);
    this.shockGfx.lineBetween(52, 14 + compPx, 52, 42);

    // Position oil patches on the terrain surface
    for (const item of this.oilSprites) {
      const sx = item.xMeters * PIXELS_PER_METER - this.cameraWorldX;
      const visible = sx > -200 && sx < w + 200;
      item.sprite.setVisible(visible);
      item.warn.setVisible(visible);
      if (visible) {
        const sy = this.baseGroundY + sim.getTerrainHeightPx(item.xMeters);
        const slopeAngle = Math.atan(sim.getTerrainSlope(item.xMeters));
        item.sprite.setPosition(sx, sy + 2).setRotation(slopeAngle);
        item.warn.setPosition(sx, sy - 26 + Math.sin(this.time.now * 0.008) * 3);
      }
    }

    // Position finish arch at finish line
    const finishScreenX = sim.lengthMeters * PIXELS_PER_METER - this.cameraWorldX;
    const finishVisible = finishScreenX > -280 && finishScreenX < w + 280;
    this.finishArch.setVisible(finishVisible);
    if (finishVisible) {
      const fy = this.baseGroundY + sim.getTerrainHeightPx(sim.lengthMeters);
      this.finishArch.setPosition(finishScreenX, fy + 16);
    }
  }

  /**
   * Renders the hilly road silhouette filled with the actual seamless raster terrain texture
   * (tex_ice, tex_mud, tex_gravel, tex_rubber) + distinct surface crust & distance signposts.
   */
  private renderTerrainSlice(): void {
    const ctx = this.terrainCanvasTex.context;
    const cw = this.terrainCanvasTex.width;
    const ch = this.terrainCanvasTex.height;
    ctx.clearRect(0, 0, cw, ch);

    const sim = this.physicsSim;
    const stepPx = 12;
    const activeTerrain = sim.currentTerrain;
    const tCfg = TERRAINS[activeTerrain];

    // Draw textured ground fill polygon
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, ch);
    for (let sx = 0; sx <= cw + stepPx; sx += stepPx) {
      const meters = (this.cameraWorldX + sx) / PIXELS_PER_METER;
      const gy = this.baseGroundY + sim.getTerrainHeightPx(meters);
      ctx.lineTo(sx, gy);
    }
    ctx.lineTo(cw + stepPx, ch);
    ctx.closePath();

    const pat = this.terrainPatterns[activeTerrain];
    if (pat) {
      ctx.save();
      const patScale = 0.34;
      const offsetX = -((this.cameraWorldX % (1024 * patScale)) + 1024 * patScale) % (1024 * patScale);
      ctx.translate(offsetX, this.baseGroundY - 120);
      ctx.scale(patScale, patScale);
      ctx.fillStyle = pat;
      ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = tCfg.crustColor;
      ctx.fill();
    }

    // Crisp cartoon top surface crust ribbon
    ctx.beginPath();
    for (let sx = 0; sx <= cw + stepPx; sx += stepPx) {
      const meters = (this.cameraWorldX + sx) / PIXELS_PER_METER;
      const gy = this.baseGroundY + sim.getTerrainHeightPx(meters);
      if (sx === 0) ctx.moveTo(sx, gy);
      else ctx.lineTo(sx, gy);
    }
    ctx.lineWidth = 10;
    ctx.strokeStyle = tCfg.crustColor;
    ctx.stroke();

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = tCfg.crustBorderColor;
    ctx.stroke();

    // Endurance mode terrain-change signpost lines
    if (this.legId === 'endurance') {
      for (let seg = 1; seg <= 3; seg++) {
        const segM = seg * ENDURANCE_CONFIG.segmentMeters;
        const sx = segM * PIXELS_PER_METER - this.cameraWorldX;
        if (sx >= -40 && sx <= cw + 40) {
          const gy = this.baseGroundY + sim.getTerrainHeightPx(segM);
          const nextT = getTerrainAtDistance('endurance', segM + 1);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sx - 3, gy - 64, 6, 66);
          ctx.fillStyle = TERRAINS[nextT].badgeHex;
          ctx.fillRect(sx - 44, gy - 84, 88, 24);
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.strokeRect(sx - 44, gy - 84, 88, 24);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px VarelaRound, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(TERRAINS[nextT].shortName.toUpperCase(), sx, gy - 68);
        }
      }
    }

    // Distance markers every 200m
    const firstM = Math.max(200, Math.floor((this.cameraWorldX / PIXELS_PER_METER) / 200) * 200);
    for (let m = firstM; m < sim.lengthMeters - 60; m += 200) {
      const sx = m * PIXELS_PER_METER - this.cameraWorldX;
      if (sx < -40 || sx > cw + 40) continue;
      const gy = this.baseGroundY + sim.getTerrainHeightPx(m);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx - 2, gy - 34, 4, 34);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - 22, gy - 48, 44, 18);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 22, gy - 48, 44, 18);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px VarelaRound, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${m}m`, sx, gy - 35);
    }

    ctx.restore();
    this.terrainCanvasTex.refresh();
  }

  private updateHUD(): void {
    const sim = this.physicsSim;
    const tCfg = TERRAINS[sim.currentTerrain];

    // Terrain badge
    this.terrainBadgeBg.setFillStyle(Phaser.Display.Color.HexStringToColor(tCfg.badgeHex).color);
    this.terrainBadgeText.setText(tCfg.shortName.toUpperCase());

    // Live Grip (mu) meter
    const mu = sim.effectiveMu;
    this.muText.setText(`μ = ${mu.toFixed(2)}`);
    const compact = this.scale.width < 780 || this.scale.height < 450;
    const leftW = compact ? 186 : 230;
    const maxBarW = leftW - 56;
    this.muBarFill.width = Math.max(6, Math.min(1, mu / 1.05) * maxBarW);
    const muColor = sim.onOilTimer > 0 ? 0xe879f9 : mu >= 0.65 ? 0x22c55e : mu >= 0.36 ? 0xf59e0b : 0xef4444;
    this.muBarFill.setFillStyle(muColor);

    if (sim.onOilTimer > 0) {
      this.slipAlertText.setText('⚠ OIL SLICK! FEATHER GAS!').setColor('#f0abfc');
    } else if (!sim.grounded) {
      this.slipAlertText.setText('AIRBORNE — 0 GRIP!').setColor('#fde047');
    } else if (sim.wheelSlip > 0.32) {
      this.slipAlertText.setText('WHEEL SLIP!').setColor('#f87171');
    } else {
      this.slipAlertText.setText('');
    }

    // Timer & Progress
    const mins = Math.floor(sim.elapsedTime / 60);
    const secs = sim.elapsedTime % 60;
    const secStr = secs < 10 ? `0${secs.toFixed(1)}` : secs.toFixed(1);
    this.timerText.setText(`${mins > 0 ? `${mins}:` : ''}${secStr}s`);
    this.progressMarker.x = this.progressTrackX + sim.getProgress() * this.progressTrackW;

    // Speed & Boost
    this.speedText.setText(`${sim.getSpeedKmh()} km/h`);
    const rightW = compact ? 182 : 224;
    const boostMaxW = rightW - 64;
    this.boostBarFill.width = Math.max(4, sim.boostCharge * boostMaxW);
    this.boostBarFill.setFillStyle(sim.boostActive ? 0x22c55e : 0xf59e0b);
  }

  private handleRaceFinished(): void {
    soundManager.playSfx(this, 'sfx_finish', 0.68);
    const sim = this.physicsSim;
    const [t1, t2, t3] = getLegStarTimes(this.legId);
    const stars = sim.elapsedTime <= t3 ? 3 : sim.elapsedTime <= t2 ? 2 : sim.elapsedTime <= t1 ? 1 : 1;
    const baseCoins = this.legId === 'endurance' ? 55 : 25;
    const coinsEarned = baseCoins + stars * (this.legId === 'endurance' ? 25 : 15);

    const save = getSave();
    const prevBest = save.bestTimeByLeg[this.legId];
    const isNewBest = !prevBest || sim.elapsedTime < prevBest;
    if (isNewBest) {
      save.bestTimeByLeg[this.legId] = Math.round(sim.elapsedTime * 100) / 100;
    }
    if (stars > (save.starsByLeg[this.legId] ?? 0)) {
      save.starsByLeg[this.legId] = stars;
    }
    save.coins += coinsEarned;
    persistSave();

    const summary: RunSummary = {
      legId: this.legId,
      tireId: this.tireId,
      weightId: this.weightId,
      timeSeconds: sim.elapsedTime,
      stars,
      coinsEarned,
      isNewBest,
      avgMu: sim.getAvgMu(),
      maxSpeedKmh: Math.round(sim.maxSpeed * 3.6),
      oilHits: sim.oilHits,
      airTimeSeconds: sim.airTime,
    };

    this.showFinishOverlay(summary);
  }

  private showFinishOverlay(summary: RunSummary): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 740 || h < 440;

    const overlay = this.add.container(0, 0);
    const dim = this.add.rectangle(w / 2, h / 2, w, h, 0x0f172a, 0.72);
    const cardW = Math.min(w - 28, compact ? 480 : 580);
    const cardH = Math.min(h - 24, compact ? 310 : 380);
    const card = this.add.rectangle(w / 2, h / 2, cardW, cardH, 0x16263b).setStrokeStyle(4, 0xfde047);

    const mechH = Math.min(cardH * 0.62, compact ? 150 : 210);
    const mech = this.add
      .image(w / 2 - cardW * 0.34, h / 2 + cardH * 0.32, 'mechanic')
      .setOrigin(0.5, 1)
      .setScale(mechH / 512);

    const textColX = w / 2 + cardW * 0.08;
    const title = this.add
      .text(textColX, h / 2 - cardH * 0.36, `${getLegName(summary.legId).toUpperCase()} CLEAR!`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '22px' : '30px',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const starStr = '★'.repeat(summary.stars) + '☆'.repeat(3 - summary.stars);
    const starsTxt = this.add
      .text(textColX, h / 2 - cardH * 0.20, starStr, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '28px' : '36px',
        color: '#facc15',
        stroke: '#0f172a',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const statsLines = [
      `Time: ${summary.timeSeconds.toFixed(1)}s ${summary.isNewBest ? '(NEW BEST!)' : ''}`,
      `Avg Grip (μ): ${summary.avgMu.toFixed(2)}  •  Top: ${summary.maxSpeedKmh} km/h`,
      `Oil Patches Hit: ${summary.oilHits}  •  Earned: +${summary.coinsEarned} CR`,
    ];
    const statsTxt = this.add
      .text(textColX, h / 2 + cardH * 0.02, statsLines.join('\n'), {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '16px',
        color: '#f1f5f9',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    // Buttons: GARAGE / NEXT LEG and RETRY
    const btnY = h / 2 + cardH * 0.32;
    const btnW = compact ? 136 : 162;
    const btnH = compact ? 42 : 48;

    const nextIdx = LEG_ORDER.indexOf(this.legId) + 1;
    const hasNext = nextIdx < LEG_ORDER.length;
    const nextLabel = hasNext ? 'NEXT LEG ▶' : 'GARAGE';

    const nextBtn = this.add
      .rectangle(textColX + btnW * 0.54, btnY, btnW, btnH, 0x22c55e)
      .setStrokeStyle(3, 0x15803d)
      .setInteractive({ useHandCursor: true });
    const nextTxt = this.add
      .text(textColX + btnW * 0.54, btnY, nextLabel, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '16px' : '19px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    nextBtn.on('pointerdown', () => {
      if (hasNext) {
        getSave().selectedLeg = LEG_ORDER[nextIdx];
        persistSave();
      }
      this.goToGarage();
    });

    const retryBtn = this.add
      .rectangle(textColX - btnW * 0.54, btnY, btnW, btnH, 0x3b82f6)
      .setStrokeStyle(3, 0x1d4ed8)
      .setInteractive({ useHandCursor: true });
    const retryTxt = this.add
      .text(textColX - btnW * 0.54, btnY, 'RETRY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '16px' : '19px',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    retryBtn.on('pointerdown', () => this.restartRace());

    overlay.add([dim, card, mech, title, starsTxt, statsTxt, nextBtn, nextTxt, retryBtn, retryTxt]);
    overlay.setScrollFactor(0, 0, true);
    this.finishOverlay = overlay;
  }

  private restartRace(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    soundManager.playSfx(this, 'sfx_click', 0.5);
    this.scene.restart({
      legId: this.legId,
      tireId: this.tireId,
      weightId: this.weightId,
      shockLevel: this.shockLevel,
    });
  }

  private goToGarage(): void {
    if (this.transitioning) return;
    this.transitioning = true;
    soundManager.playSfx(this, 'sfx_click', 0.5);
    this.scene.start('GarageScene');
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    const sim = this.physicsSim;
    const save = getSave();
    window.game.state = {
      screen: sim.finished ? 'gameover' : 'playing',
      score: Math.round(sim.xMeters),
      lives: 3,
      leg: this.legId,
      terrain: sim.currentTerrain,
      speedKmh: sim.getSpeedKmh(),
      mu: Math.round(sim.effectiveMu * 100) / 100,
      progress: Math.round(sim.getProgress() * 1000) / 1000,
      time: Math.round(sim.elapsedTime * 100) / 100,
      coins: save.coins,
      shockLevel: save.shockLevel,
      tire: this.tireId,
      weight: this.weightId,
      onOil: sim.onOilTimer > 0,
      player: {
        x: Math.round(sim.xMeters * 10) / 10,
        y: Math.round(sim.yOffsetPx * 10) / 10,
        vx: Math.round(sim.speed * 10) / 10,
        vy: Math.round(sim.vyPx * 10) / 10,
      },
    };
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }
}
