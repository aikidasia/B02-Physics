import Phaser from 'phaser';
import {
  GEAR_ORDER,
  GRAVITY,
  MOTOR_GEARS,
  getShiftConfig,
} from '../data/shifts';
import { getCachedSave, persistSaveData } from '../platform';
import {
  GirderSpec,
  MotorGearId,
  ShiftConfig,
  ShiftResult,
} from '../types';
import { AudioManager } from '../systems/AudioManager';

interface LayoutMetrics {
  w: number;
  h: number;
  isCompact: boolean;
  isTouch: boolean;
  topHudH: number;
  bottomHudH: number;
  mastX: number;
  jibY: number;
  jibStartX: number;
  jibEndX: number;
  groundY: number;
  stagingX: number;
  stagingW: number;
  towerLeftX: number;
  towerW: number;
  towerRightX: number;
  trolleyMinX: number;
  trolleyMaxX: number;
  hookMinY: number;
  hookMaxY: number;
  pixelsPerMeter: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class PlayScene extends Phaser.Scene {
  private shiftCfg!: ShiftConfig;
  private layout!: LayoutMetrics;
  private resizeHandler?: () => void;

  // Game state
  private paused = false;
  private finished = false;
  private timeRemaining = 95;
  private score = 0;
  private totalWorkKj = 0;
  private peakPowerKw = 0;
  private efficiencyWeightedSum = 0;
  private efficiencySamples = 0;
  private brakeSaves = 0;
  private drops = 0;

  // Queue & delivered
  private girderQueue: GirderSpec[] = [];
  private stagedGirder: GirderSpec | null = null;
  private carriedGirder: GirderSpec | null = null;
  private deliveredFloors = new Map<number, GirderSpec>();
  private currentLiftWorkKj = 0;
  private currentLiftStartTime = 0;

  // Crane kinematics (normalized/world coordinates)
  private trolleyX = 0; // px
  private hookY = 0; // px
  private cableVy = 0; // px/s (positive = falling down)
  private activeGear: MotorGearId = 'eco';
  private thermalPct = 0; // 0..100
  private breakerTripped = false;
  private brakeEngaged = false;
  private requiredPowerKw = 0;
  private ratedPowerKw = 10;
  private horizontalZeroWorkTimer = 0;
  private rustPhase = 0;
  private rustSurgeCooldown = 0;
  private currentEffectiveMassKg = 0;
  private pulseTime = 0;

  // Input state
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private touchMove = { left: false, right: false, up: false, down: false };
  private prevGamepadButtons = { hook: false, brake: false, gearNext: false };

  // Visual layers
  private bgImage?: Phaser.GameObjects.Image;
  private sunsetTint?: Phaser.GameObjects.Rectangle;
  private worldGfx?: Phaser.GameObjects.Graphics;
  private dynamicGfx?: Phaser.GameObjects.Graphics;
  private particleGfx?: Phaser.GameObjects.Graphics;
  private cabSprite?: Phaser.GameObjects.Image;
  private hookSprite?: Phaser.GameObjects.Image;
  private carriedSprite?: Phaser.GameObjects.Image;
  private stagedSprite?: Phaser.GameObjects.Image;
  private installedSprites: Phaser.GameObjects.Image[] = [];
  private floorLabels: Phaser.GameObjects.Text[] = [];
  private stagedTagText?: Phaser.GameObjects.Text;
  private carriedTagText?: Phaser.GameObjects.Text;
  private zeroWorkPill?: Phaser.GameObjects.Text;
  private alertBanner?: Phaser.GameObjects.Text;

  // HUD elements
  private hudContainer?: Phaser.GameObjects.Container;
  private shiftBadgeText?: Phaser.GameObjects.Text;
  private timerText?: Phaser.GameObjects.Text;
  private timerBarFill?: Phaser.GameObjects.Rectangle;
  private timerBarMaxW = 180;
  private telemetryLeftText?: Phaser.GameObjects.Text;
  private telemetryPowerText?: Phaser.GameObjects.Text;
  private powerBarFill?: Phaser.GameObjects.Rectangle;
  private powerBarMaxW = 140;
  private thermalBarFill?: Phaser.GameObjects.Rectangle;
  private thermalText?: Phaser.GameObjects.Text;
  private thermalBarMaxW = 140;
  private gearButtons = new Map<MotorGearId, { bg: Phaser.GameObjects.Rectangle; txt: Phaser.GameObjects.Text }>();
  private hookBtnBg?: Phaser.GameObjects.Rectangle;
  private hookBtnTxt?: Phaser.GameObjects.Text;
  private brakeBtnBg?: Phaser.GameObjects.Rectangle;
  private brakeBtnTxt?: Phaser.GameObjects.Text;

  private sparks: Spark[] = [];

  constructor() {
    super({ key: 'PlayScene' });
  }

  public init(data?: { shiftNumber?: number }): void {
    const shiftNum = data?.shiftNumber ?? 1;
    this.shiftCfg = getShiftConfig(shiftNum);
    this.paused = false;
    this.finished = false;
    this.timeRemaining = this.shiftCfg.timeLimitSec;
    this.score = 0;
    this.totalWorkKj = 0;
    this.peakPowerKw = 0;
    this.efficiencyWeightedSum = 0;
    this.efficiencySamples = 0;
    this.brakeSaves = 0;
    this.drops = 0;

    this.girderQueue = this.shiftCfg.girders.map((g) => ({ ...g }));
    this.stagedGirder = this.girderQueue.shift() ?? null;
    this.carriedGirder = null;
    this.deliveredFloors.clear();
    this.currentLiftWorkKj = 0;
    this.currentLiftStartTime = 0;

    this.activeGear = 'eco';
    this.thermalPct = 0;
    this.breakerTripped = false;
    this.brakeEngaged = false;
    this.cableVy = 0;
    this.requiredPowerKw = 0;
    this.horizontalZeroWorkTimer = 0;
    this.rustPhase = 0;
    this.rustSurgeCooldown = 0;
    this.currentEffectiveMassKg = 0;
    this.pulseTime = 0;
    this.sparks = [];
    this.touchMove = { left: false, right: false, up: false, down: false };
    this.prevGamepadButtons = { hook: false, brake: false, gearNext: false };
  }

  public create(): void {
    AudioManager.init(this);
    AudioManager.unlockAndStartBgm(this);

    this.layout = this.computeLayout(this.scale.width, this.scale.height);
    this.trolleyX = this.layout.stagingX;
    this.hookY = Math.max(this.layout.hookMinY + 30, this.layout.hookMaxY - 78);

    this.rebuildVisuals();
    this.bindKeyboard();
    this.syncWindowState();

    this.resizeHandler = () => {
      if (!this.scene.isActive('PlayScene')) return;
      const prevNormX =
        (this.trolleyX - this.layout.trolleyMinX) /
        Math.max(1, this.layout.trolleyMaxX - this.layout.trolleyMinX);
      const prevNormY =
        (this.hookY - this.layout.hookMinY) /
        Math.max(1, this.layout.hookMaxY - this.layout.hookMinY);

      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.trolleyX =
        this.layout.trolleyMinX +
        Phaser.Math.Clamp(prevNormX, 0, 1) * (this.layout.trolleyMaxX - this.layout.trolleyMinX);
      this.hookY =
        this.layout.hookMinY +
        Phaser.Math.Clamp(prevNormY, 0, 1) * (this.layout.hookMaxY - this.layout.hookMinY);
      this.rebuildVisuals();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      AudioManager.stopWinchHum();
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const isCompact = w < 900 || h < 480;
    const isTouch = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches) || h < 440;
    const topHudH = isCompact ? 42 : 50;
    const bottomHudH = isCompact ? 86 : 108;

    const mastX = Math.max(36, w * 0.065);
    const jibY = topHudH + (isCompact ? 18 : 26);
    const groundY = h - bottomHudH - (isCompact ? 16 : 24);

    const towerW = Math.min(240, Math.max(145, w * 0.24));
    const towerRightX = w - Math.max(18, w * 0.035);
    const towerLeftX = towerRightX - towerW;

    const stagingW = Math.min(200, Math.max(125, w * 0.2));
    const stagingX = mastX + Math.max(90, w * 0.17);

    const trolleyMinX = mastX + 46;
    const trolleyMaxX = towerLeftX + towerW * 0.5;
    const hookMinY = jibY + (isCompact ? 26 : 36);
    const hookMaxY = groundY - (isCompact ? 24 : 32);

    const maxHeightMeters = this.shiftCfg.maxFloors * this.shiftCfg.metersPerFloor;
    const usableLiftPx = Math.max(100, hookMaxY - (hookMinY + 26));
    const pixelsPerMeter = usableLiftPx / Math.max(10, maxHeightMeters);

    return {
      w,
      h,
      isCompact,
      isTouch,
      topHudH,
      bottomHudH,
      mastX,
      jibY,
      jibStartX: mastX - 28,
      jibEndX: towerRightX + 10,
      groundY,
      stagingX,
      stagingW,
      towerLeftX,
      towerW,
      towerRightX,
      trolleyMinX,
      trolleyMaxX,
      hookMinY,
      hookMaxY,
      pixelsPerMeter,
    };
  }

  private getFloorY(floorNum: number): number {
    const meters = floorNum * this.shiftCfg.metersPerFloor;
    return this.layout.hookMaxY - meters * this.layout.pixelsPerMeter;
  }

  private getHookHeightMeters(): number {
    const dy = Math.max(0, this.layout.hookMaxY - this.hookY);
    return dy / Math.max(0.01, this.layout.pixelsPerMeter);
  }

  private getRatedKw(gearId: MotorGearId = this.activeGear): number {
    const save = getCachedSave();
    const mult = 1 + save.upgrades.wattage * 0.2;
    return MOTOR_GEARS[gearId].baseRatedKw * mult;
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);

    kb.on('keydown-ONE', () => this.selectGear('eco'));
    kb.on('keydown-TWO', () => this.selectGear('std'));
    kb.on('keydown-THREE', () => this.selectGear('turbo'));
    kb.on('keydown-SPACE', () => this.tryHookOrPlace());
    kb.on('keydown-E', () => this.triggerEmergencyBrake());
    kb.on('keydown-SHIFT', () => this.triggerEmergencyBrake());
    kb.on('keydown-M', () => {
      AudioManager.toggleMute();
      this.rebuildVisuals();
    });
  }

  private rebuildVisuals(): void {
    this.children.removeAll(true);
    this.installedSprites = [];
    this.floorLabels = [];
    this.gearButtons.clear();

    const L = this.layout;

    // 1. Golden-hour skyline backdrop
    this.bgImage = this.add.image(L.w / 2, L.h / 2, 'skyline_sunset');
    this.bgImage.setScale(Math.max(L.w / this.bgImage.width, L.h / this.bgImage.height));

    // Dynamic sunset progression overlay (gets warmer/deeper as timer drops)
    this.sunsetTint = this.add.rectangle(L.w / 2, L.h / 2, L.w, L.h, 0x2b1038, 0.08);

    // 2. Static world structures (crane lattice, staging deck, skyscraper frame)
    this.worldGfx = this.add.graphics();
    this.drawStaticWorld(this.worldGfx);

    // Floor height labels on skyscraper
    for (let f = 1; f <= this.shiftCfg.maxFloors; f++) {
      const fy = this.getFloorY(f);
      const meters = f * this.shiftCfg.metersPerFloor;
      const lbl = this.add
        .text(L.towerRightX - 6, fy - 12, `F${f} • ${meters}m`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: L.isCompact ? '10px' : '12px',
          fontStyle: 'bold',
          color: '#ffd166',
          backgroundColor: '#161224cc',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(1, 0.5);
      this.floorLabels.push(lbl);
    }

    // Crane Glass Sky-Cab sprite mounted at mast/jib junction
    this.cabSprite = this.add.image(L.mastX + (L.isCompact ? 18 : 26), L.jibY + (L.isCompact ? 28 : 42), 'crane_cab');
    const cabScale = Math.min(0.22, (L.h * 0.16) / this.cabSprite.height);
    this.cabSprite.setScale(cabScale);

    // 3. Dynamic world graphics (trolley, cable, target slot glow, brake clamp)
    this.dynamicGfx = this.add.graphics();

    // Installed girders already placed on floors
    const girderTargetW = L.towerW - 22;
    this.deliveredFloors.forEach((spec, floorNum) => {
      const fy = this.getFloorY(floorNum);
      const sp = this.add.image(
        L.towerLeftX + L.towerW / 2,
        fy,
        spec.rusted ? 'girder_rusted' : 'girder_steel'
      );
      sp.setScale(girderTargetW / sp.width);
      this.installedSprites.push(sp);
    });

    // Staged girder sprite on ground deck
    this.stagedSprite = this.add.image(L.stagingX, L.groundY - 14, 'girder_steel');
    this.stagedSprite.setScale(Math.min(girderTargetW, L.stagingW - 14) / this.stagedSprite.width);
    this.stagedTagText = this.add
      .text(L.stagingX, L.groundY - 46, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#fff6e0',
        backgroundColor: '#161224dd',
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5);

    // Hook & carried girder sprites
    this.hookSprite = this.add.image(this.trolleyX, this.hookY, 'crane_hook');
    const hookScale = Math.min(0.2, (L.h * 0.1) / this.hookSprite.height);
    this.hookSprite.setScale(hookScale).setOrigin(0.5, 0.25);

    this.carriedSprite = this.add.image(this.trolleyX, this.hookY + 26, 'girder_steel');
    this.carriedSprite.setScale(girderTargetW / this.carriedSprite.width);
    this.carriedSprite.setVisible(false);

    this.carriedTagText = this.add
      .text(this.trolleyX, this.hookY - 26, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '11px' : '12px',
        fontStyle: 'bold',
        color: '#ffd166',
        backgroundColor: '#161224e6',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    // Zero-gravity-work indicator pill
    this.zeroWorkPill = this.add
      .text(this.trolleyX, L.jibY + 28, 'θ=90° • W=0 J (ZERO GRAVITY WORK)', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '10px' : '12px',
        fontStyle: 'bold',
        color: '#111820',
        backgroundColor: '#38d9a9',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    // Alert banner (breaker trip / overload / brake locked)
    this.alertBanner = this.add
      .text(L.w * 0.5, L.topHudH + (L.isCompact ? 42 : 56), '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? '16px' : '22px',
        fontStyle: 'bold',
        color: '#fff6e0',
        backgroundColor: '#c1121fe8',
        padding: { x: 14, y: 6 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.particleGfx = this.add.graphics();

    // 4. Diegetic Sky-Cab HUD
    this.buildHUD();
    this.refreshDynamicVisuals();
  }

  private drawStaticWorld(g: Phaser.GameObjects.Graphics): void {
    const L = this.layout;

    // Crane vertical lattice mast
    const halfM = L.isCompact ? 11 : 15;
    g.fillStyle(0x161224, 0.45);
    g.fillRect(L.mastX - halfM, L.jibY, halfM * 2, L.groundY - L.jibY + 12);
    g.lineStyle(3, 0x221c33, 1);
    g.lineBetween(L.mastX - halfM, L.jibY, L.mastX - halfM, L.groundY + 12);
    g.lineBetween(L.mastX + halfM, L.jibY, L.mastX + halfM, L.groundY + 12);
    g.lineStyle(2.5, 0xf4a226, 0.95);
    g.lineBetween(L.mastX - halfM + 2, L.jibY, L.mastX - halfM + 2, L.groundY + 12);
    g.lineBetween(L.mastX + halfM - 2, L.jibY, L.mastX + halfM - 2, L.groundY + 12);
    for (let y = L.jibY; y < L.groundY; y += 26) {
      g.lineStyle(1.8, 0xd48715, 0.85);
      g.lineBetween(L.mastX - halfM, y, L.mastX + halfM, y + 26);
      g.lineBetween(L.mastX + halfM, y, L.mastX - halfM, y + 26);
      g.lineBetween(L.mastX - halfM, y, L.mastX + halfM, y);
    }

    // Crane horizontal lattice jib boom
    const jibH = L.isCompact ? 16 : 20;
    g.lineStyle(3, 0x221c33, 1);
    g.lineBetween(L.jibStartX, L.jibY - jibH / 2, L.jibEndX, L.jibY - jibH / 2);
    g.lineBetween(L.jibStartX, L.jibY + jibH / 2, L.jibEndX, L.jibY + jibH / 2);
    g.lineStyle(2.5, 0xffb703, 0.96);
    g.lineBetween(L.jibStartX, L.jibY - jibH / 2 + 1.5, L.jibEndX, L.jibY - jibH / 2 + 1.5);
    g.lineBetween(L.jibStartX, L.jibY + jibH / 2 - 1.5, L.jibEndX, L.jibY + jibH / 2 - 1.5);
    for (let x = L.jibStartX; x < L.jibEndX - 24; x += 24) {
      g.lineStyle(1.6, 0xe89f1c, 0.85);
      g.lineBetween(x, L.jibY - jibH / 2, x + 24, L.jibY + jibH / 2);
      g.lineBetween(x + 24, L.jibY - jibH / 2, x, L.jibY + jibH / 2);
    }

    // Ground concrete & hazard staging deck
    g.fillStyle(0x211b30, 0.96);
    g.fillRect(0, L.groundY, L.w, L.h - L.groundY);
    g.lineStyle(3, 0xffb703, 0.9);
    g.lineBetween(0, L.groundY, L.w, L.groundY);

    // Staging bay zone highlight
    const stLeft = L.stagingX - L.stagingW / 2;
    g.fillStyle(0x2f2744, 1);
    g.fillRect(stLeft, L.groundY, L.stagingW, 14);
    for (let sx = stLeft; sx < stLeft + L.stagingW - 10; sx += 18) {
      g.fillStyle(0xffb703, 0.9);
      g.fillRect(sx, L.groundY + 2, 9, 6);
    }

    // Multi-story Skyscraper Steel Frame on right
    const topFloorY = this.getFloorY(this.shiftCfg.maxFloors) - 18;
    const colW = 10;
    // Translucent blueprint backing
    g.fillStyle(0x161224, 0.45);
    g.fillRect(L.towerLeftX, topFloorY, L.towerW, L.groundY - topFloorY);

    // Vertical structural steel columns
    g.fillStyle(0x414d66, 1);
    g.fillRect(L.towerLeftX, topFloorY, colW, L.groundY - topFloorY);
    g.fillRect(L.towerRightX - colW, topFloorY, colW, L.groundY - topFloorY);
    g.lineStyle(2, 0x8ea4c8, 0.8);
    g.strokeRect(L.towerLeftX, topFloorY, colW, L.groundY - topFloorY);
    g.strokeRect(L.towerRightX - colW, topFloorY, colW, L.groundY - topFloorY);

    // Floor decks & cross-bracing
    for (let f = 1; f <= this.shiftCfg.maxFloors; f++) {
      const fy = this.getFloorY(f);
      const prevY = f === 1 ? L.groundY : this.getFloorY(f - 1);
      g.lineStyle(1.5, 0x5c6d8c, 0.45);
      g.lineBetween(L.towerLeftX + colW, prevY, L.towerRightX - colW, fy);
      g.lineBetween(L.towerRightX - colW, prevY, L.towerLeftX + colW, fy);

      g.lineStyle(2.5, 0x6f83a6, 0.8);
      g.lineBetween(L.towerLeftX, fy + 10, L.towerRightX, fy + 10);
    }
  }

  private buildHUD(): void {
    const L = this.layout;
    this.hudContainer = this.add.container(0, 0);

    // === TOP BAR ===
    const topBg = this.add.rectangle(L.w / 2, L.topHudH / 2, L.w, L.topHudH, 0x141022, 0.88);
    const topLine = this.add.rectangle(L.w / 2, L.topHudH, L.w, 2, 0xffb703, 0.75);
    this.hudContainer.add([topBg, topLine]);

    // Left safe margin >= 64px on compact mobile so host Play menu never overlaps
    const leftSafeX = L.isCompact ? 62 : 18;
    this.shiftBadgeText = this.add
      .text(leftSafeX, L.topHudH / 2, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? '13px' : '16px',
        fontStyle: 'bold',
        color: '#ffd166',
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add(this.shiftBadgeText);

    // Center: Sunset countdown bar
    const timerCx = L.w * 0.52;
    this.timerBarMaxW = L.isCompact ? Math.min(140, L.w * 0.2) : 210;
    const tBarBg = this.add
      .rectangle(timerCx - 24, L.topHudH / 2, this.timerBarMaxW, L.isCompact ? 12 : 14, 0x2c2440)
      .setStrokeStyle(1.5, 0xff9f1c);
    this.timerBarFill = this.add
      .rectangle(
        timerCx - 24 - this.timerBarMaxW / 2 + 2,
        L.topHudH / 2,
        this.timerBarMaxW - 4,
        L.isCompact ? 8 : 10,
        0xff9f1c
      )
      .setOrigin(0, 0.5);
    this.timerText = this.add
      .text(timerCx - 24 + this.timerBarMaxW / 2 + 10, L.topHudH / 2, '☀ 01:35', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '13px' : '16px',
        fontStyle: 'bold',
        color: '#fff6e0',
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add([tBarBg, this.timerBarFill, this.timerText]);

    // Top-right: Mute & Menu buttons
    const muteBtn = this.makeHudPill(L.w - 76, L.topHudH / 2, 36, 30, AudioManager.isMuted() ? '🔇' : '🔊', () => {
      AudioManager.toggleMute();
      this.rebuildVisuals();
    });
    const menuBtn = this.makeHudPill(L.w - 30, L.topHudH / 2, 42, 30, 'MENU', () => {
      AudioManager.stopWinchHum();
      this.scene.start('TitleScene');
    });
    this.hudContainer.add([muteBtn, menuBtn]);

    // === BOTTOM SKY-CAB CONTROL CONSOLE ===
    const botTop = L.h - L.bottomHudH;
    const botBg = this.add.rectangle(L.w / 2, botTop + L.bottomHudH / 2, L.w, L.bottomHudH, 0x151124, 0.95);
    const botLine = this.add.rectangle(L.w / 2, botTop, L.w, 3, 0xffb703, 0.9);
    this.hudContainer.add([botBg, botLine]);

    // Left section: Physics Telemetry (or compact D-Pad + telemetry on touch)
    const padOffset = L.isTouch ? 132 : 14;
    if (L.isTouch) {
      this.buildTouchDpad(14, botTop + 6, L.bottomHudH - 12);
    }

    const telemW = Math.min(270, L.w * (L.isTouch ? 0.24 : 0.3));
    this.telemetryLeftText = this.add
      .text(padOffset, botTop + (L.isCompact ? 8 : 12), '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '11px' : '13px',
        fontStyle: 'bold',
        color: '#e5dfd3',
        lineSpacing: L.isCompact ? 2 : 4,
      })
      .setOrigin(0, 0);
    this.hudContainer.add(this.telemetryLeftText);

    // Center section: Motor Wattage Gears + Live Power & Thermal Gauges
    const centerLeft = padOffset + telemW + 8;
    const rightBlockW = L.isCompact ? 186 : 230;
    const centerW = Math.max(210, L.w - centerLeft - rightBlockW - 14);

    // 3 Wattage Buttons
    const gearBtnW = Math.floor((centerW - 12) / 3);
    const gearBtnH = L.isCompact ? 34 : 40;
    const gearBtnY = botTop + (L.isCompact ? 22 : 28);

    GEAR_ORDER.forEach((gearId, idx) => {
      const g = MOTOR_GEARS[gearId];
      const gx = centerLeft + idx * (gearBtnW + 6) + gearBtnW / 2;
      const rated = Math.round(this.getRatedKw(gearId));
      const bg = this.add
        .rectangle(gx, gearBtnY, gearBtnW, gearBtnH, 0x261f3b)
        .setStrokeStyle(2, g.color);
      const txt = this.add
        .text(gx, gearBtnY, `[${g.keyNum}] ${g.label}\n${rated} kW`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: L.isCompact ? '10px' : '12px',
          fontStyle: 'bold',
          color: '#fff6e0',
          align: 'center',
        })
        .setOrigin(0.5);
      bg.setInteractive({ useHandCursor: true });
      bg.on('pointerdown', () => this.selectGear(gearId));
      this.gearButtons.set(gearId, { bg, txt });
      this.hudContainer!.add([bg, txt]);
    });

    // Power & Thermal Bars below gear buttons
    const barsY = botTop + (L.isCompact ? 54 : 66);
    const halfBarW = Math.floor((centerW - 12) / 2);
    this.powerBarMaxW = halfBarW;
    this.thermalBarMaxW = halfBarW;

    // Power Bar
    const pBarBg = this.add
      .rectangle(centerLeft + halfBarW / 2, barsY + 12, halfBarW, 12, 0x251e38)
      .setStrokeStyle(1.5, 0x5c527a);
    this.powerBarFill = this.add
      .rectangle(centerLeft + 2, barsY + 12, 2, 8, 0x38d9a9)
      .setOrigin(0, 0.5);
    this.telemetryPowerText = this.add
      .text(centerLeft, barsY - 6, 'P: 0.0 / 10 kW', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '10px' : '11px',
        fontStyle: 'bold',
        color: '#38d9a9',
      })
      .setOrigin(0, 0.5);

    // Thermal Bar
    const thLeft = centerLeft + halfBarW + 12;
    const thBarBg = this.add
      .rectangle(thLeft + halfBarW / 2, barsY + 12, halfBarW, 12, 0x251e38)
      .setStrokeStyle(1.5, 0x5c527a);
    this.thermalBarFill = this.add
      .rectangle(thLeft + 2, barsY + 12, 2, 8, 0xffb703)
      .setOrigin(0, 0.5);
    this.thermalText = this.add
      .text(thLeft, barsY - 6, 'THERMAL: 0%', {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? '10px' : '11px',
        fontStyle: 'bold',
        color: '#ffd166',
      })
      .setOrigin(0, 0.5);

    this.hudContainer.add([
      pBarBg,
      this.powerBarFill,
      this.telemetryPowerText,
      thBarBg,
      this.thermalBarFill,
      this.thermalText,
    ]);

    // Right section: HOOK/PLACE + E-BRAKE tactile buttons
    const rightX = L.w - rightBlockW - 10;
    const actionW = Math.floor((rightBlockW - 8) / 2);
    const actionH = L.bottomHudH - (L.isCompact ? 16 : 22);
    const actionY = botTop + L.bottomHudH / 2;

    this.hookBtnBg = this.add
      .rectangle(rightX + actionW / 2, actionY, actionW, actionH, 0x2b3a55)
      .setStrokeStyle(2.5, 0x38d9a9);
    this.hookBtnTxt = this.add
      .text(rightX + actionW / 2, actionY, 'HOOK\n[SPACE]', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#fff6e0',
        align: 'center',
      })
      .setOrigin(0.5);
    this.hookBtnBg.setInteractive({ useHandCursor: true });
    this.hookBtnBg.on('pointerdown', () => this.tryHookOrPlace());

    const brakeX = rightX + actionW + 8 + actionW / 2;
    this.brakeBtnBg = this.add
      .rectangle(brakeX, actionY, actionW, actionH, 0x5c1824)
      .setStrokeStyle(2.5, 0xff595e);
    this.brakeBtnTxt = this.add
      .text(brakeX, actionY, 'E-BRAKE\n[E]', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#ffd6d6',
        align: 'center',
      })
      .setOrigin(0.5);
    this.brakeBtnBg.setInteractive({ useHandCursor: true });
    this.brakeBtnBg.on('pointerdown', () => this.triggerEmergencyBrake());

    this.hudContainer.add([
      this.hookBtnBg,
      this.hookBtnTxt,
      this.brakeBtnBg,
      this.brakeBtnTxt,
    ]);

    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private buildTouchDpad(x: number, y: number, size: number): void {
    const cx = x + 52;
    const cy = y + size / 2;
    const btnS = Math.max(24, Math.min(28, Math.floor(size * 0.36)));
    const off = btnS + 3;
    const dirs: Array<{
      dx: number;
      dy: number;
      lbl: string;
      key: keyof typeof this.touchMove;
    }> = [
      { dx: 0, dy: -off * 0.88, lbl: '▲', key: 'up' },
      { dx: 0, dy: off * 0.88, lbl: '▼', key: 'down' },
      { dx: -off, dy: 0, lbl: '◀', key: 'left' },
      { dx: off, dy: 0, lbl: '▶', key: 'right' },
    ];
    dirs.forEach((d) => {
      const r = this.add
        .rectangle(cx + d.dx, cy + d.dy, btnS, btnS, 0x261f3b, 0.95)
        .setStrokeStyle(2, 0xffb703);
      const t = this.add
        .text(cx + d.dx, cy + d.dy, d.lbl, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#ffd166',
        })
        .setOrigin(0.5);
      r.setInteractive({ useHandCursor: true });
      r.on('pointerdown', () => {
        this.touchMove[d.key] = true;
        r.setFillStyle(0x4b3d73);
      });
      r.on('pointerup', () => {
        this.touchMove[d.key] = false;
        r.setFillStyle(0x261f3b);
      });
      r.on('pointerout', () => {
        this.touchMove[d.key] = false;
        r.setFillStyle(0x261f3b);
      });
      this.hudContainer!.add([r, t]);
    });
  }

  private makeHudPill(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const r = this.add.rectangle(0, 0, w, h, 0x261f3b).setStrokeStyle(1.5, 0xffb703);
    const t = this.add
      .text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fff6e0',
      })
      .setOrigin(0.5);
    c.add([r, t]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', onClick);
    return c;
  }

  public selectGear(gearId: MotorGearId): void {
    if (this.finished || this.activeGear === gearId) return;
    this.activeGear = gearId;
    AudioManager.playSfx(this, 'sfx_switch', 0.45);
    this.refreshDynamicVisuals();
  }

  public triggerEmergencyBrake(): void {
    if (this.finished) return;
    if (!this.carriedGirder) return;

    if (this.brakeEngaged) {
      // Release brake if breaker is no longer tripped
      if (!this.breakerTripped) {
        this.brakeEngaged = false;
        AudioManager.playSfx(this, 'sfx_switch', 0.4);
      }
      return;
    }

    // Slam emergency brake clamp!
    const wasFalling = this.breakerTripped || this.cableVy > 15;
    this.brakeEngaged = true;
    this.cableVy = 0;
    AudioManager.playSfx(this, 'sfx_brake_slam', 0.75);
    this.cameras.main.shake(140, 0.006);
    this.spawnSparks(this.trolleyX, this.layout.jibY + 8, 16, 0xffd166);
    this.spawnSparks(this.trolleyX, this.hookY, 12, 0xff595e);

    if (wasFalling) {
      this.brakeSaves++;
      this.score += 75;
      this.spawnFloatingText(this.trolleyX, this.hookY - 30, 'E-BRAKE SAVED! +75', '#38d9a9');
    } else {
      this.spawnFloatingText(this.trolleyX, this.hookY - 30, 'BRAKE CLAMPED', '#ffd166');
    }
  }

  public tryHookOrPlace(): void {
    if (this.finished) return;
    const L = this.layout;

    if (!this.carriedGirder) {
      // Attempt to hook staged girder
      if (!this.stagedGirder) return;
      const distX = Math.abs(this.trolleyX - L.stagingX);
      const distY = Math.abs(this.hookY - (L.groundY - 24));
      if (distX <= L.stagingW * 0.55 && distY <= 66) {
        this.carriedGirder = this.stagedGirder;
        this.stagedGirder = null;
        this.currentEffectiveMassKg = this.carriedGirder.massKg;
        this.currentLiftWorkKj = 0;
        this.currentLiftStartTime = this.shiftCfg.timeLimitSec - this.timeRemaining;
        this.brakeEngaged = false;
        AudioManager.playSfx(this, 'sfx_hook', 0.65);
        this.spawnSparks(this.trolleyX, this.hookY + 12, 8, 0xffb703);
        this.spawnFloatingText(
          this.trolleyX,
          this.hookY - 30,
          `HOOKED ${this.carriedGirder.massKg} kg → F${this.carriedGirder.targetFloor}`,
          '#ffd166'
        );
        this.refreshDynamicVisuals();
      } else {
        this.spawnFloatingText(this.trolleyX, this.hookY - 24, 'MOVE HOOK OVER BEAM', '#ffb703');
      }
      return;
    }

    // Carrying a girder -> check if aligned with its target skyscraper floor slot
    const targetFloor = this.carriedGirder.targetFloor;
    const slotCenterX = L.towerLeftX + L.towerW / 2;
    const slotY = this.getFloorY(targetFloor);
    const distX = Math.abs(this.trolleyX - slotCenterX);
    const distY = Math.abs(this.hookY + 24 - slotY);

    if (distX <= L.towerW * 0.42 && distY <= 44) {
      // Successful placement!
      const placed = this.carriedGirder;
      this.carriedGirder = null;
      this.brakeEngaged = false;
      this.cableVy = 0;
      this.deliveredFloors.set(targetFloor, placed);

      const exactWorkKj = (placed.massKg * GRAVITY * (targetFloor * this.shiftCfg.metersPerFloor)) / 1000;
      const liftDuration = Math.max(
        1,
        this.shiftCfg.timeLimitSec - this.timeRemaining - this.currentLiftStartTime
      );
      const avgPowerKw = exactWorkKj / liftDuration;

      this.score += Math.round(200 + exactWorkKj * 0.6);
      AudioManager.playSfx(this, 'sfx_place', 0.75);
      this.spawnSparks(slotCenterX - 40, slotY, 10, 0x38d9a9);
      this.spawnSparks(slotCenterX + 40, slotY, 10, 0xffd166);
      this.spawnFloatingText(
        slotCenterX,
        slotY - 28,
        `F${targetFloor} LOCKED! W=${exactWorkKj.toFixed(0)} kJ • P_avg=${avgPowerKw.toFixed(1)} kW`,
        '#38d9a9'
      );

      // Add installed sprite
      const sp = this.add.image(
        slotCenterX,
        slotY,
        placed.rusted ? 'girder_rusted' : 'girder_steel'
      );
      sp.setScale((L.towerW - 22) / sp.width);
      this.installedSprites.push(sp);

      // Stage next girder from queue
      this.stagedGirder = this.girderQueue.shift() ?? null;

      // Check shift win!
      if (!this.stagedGirder && !this.carriedGirder) {
        this.completeShift(true, 'ALL GIRDERS INSTALLED BEFORE SUNSET!');
      } else {
        this.refreshDynamicVisuals();
      }
      return;
    }

    // Safe set-down back on staging deck
    const stDistX = Math.abs(this.trolleyX - L.stagingX);
    const stDistY = Math.abs(this.hookY - (L.groundY - 28));
    if (stDistX <= L.stagingW * 0.5 && stDistY <= 52 && !this.stagedGirder) {
      this.stagedGirder = this.carriedGirder;
      this.carriedGirder = null;
      this.brakeEngaged = false;
      AudioManager.playSfx(this, 'sfx_hook', 0.45, 0.85);
      this.refreshDynamicVisuals();
    } else {
      this.spawnFloatingText(
        this.trolleyX,
        this.hookY - 24,
        `ALIGN WITH F${targetFloor} SLOT`,
        '#ff9f1c'
      );
    }
  }

  private pollInputs(): { moveX: number; moveY: number } {
    let moveX = 0;
    let moveY = 0;

    if (this.cursors?.left.isDown || this.keyA?.isDown || this.touchMove.left) moveX -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown || this.touchMove.right) moveX += 1;
    if (this.cursors?.up.isDown || this.keyW?.isDown || this.touchMove.up) moveY -= 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown || this.touchMove.down) moveY += 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const ax0 = pad.axes[0] ?? 0;
      const ax1 = pad.axes[1] ?? 0;
      if (Math.abs(ax0) > 0.25) moveX = Math.sign(ax0);
      if (Math.abs(ax1) > 0.25) moveY = Math.sign(ax1);
      if (pad.buttons[14]?.pressed) moveX = -1;
      if (pad.buttons[15]?.pressed) moveX = 1;
      if (pad.buttons[12]?.pressed) moveY = -1;
      if (pad.buttons[13]?.pressed) moveY = 1;

      const hookDown = Boolean(pad.buttons[0]?.pressed);
      const brakeDown = Boolean(pad.buttons[1]?.pressed || pad.buttons[5]?.pressed);
      const gearDown = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);

      if (hookDown && !this.prevGamepadButtons.hook) this.tryHookOrPlace();
      if (brakeDown && !this.prevGamepadButtons.brake) this.triggerEmergencyBrake();
      if (gearDown && !this.prevGamepadButtons.gearNext) {
        const nextIdx = (GEAR_ORDER.indexOf(this.activeGear) + 1) % GEAR_ORDER.length;
        this.selectGear(GEAR_ORDER[nextIdx]);
      }
      this.prevGamepadButtons = { hook: hookDown, brake: brakeDown, gearNext: gearDown };
    }

    return { moveX, moveY };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) AudioManager.stopWinchHum();
  }

  public simStep(seconds: number): void {
    const dt = 1 / 60;
    let rem = Math.max(0, seconds);
    while (rem > 0) {
      const step = Math.min(dt, rem);
      this.stepSimulation(step);
      rem -= step;
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused || this.finished) return;
    const dt = Math.min(0.05, delta * 0.001);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    const L = this.layout;
    const save = getCachedSave();
    this.pulseTime += dt;

    // 1. Sunset countdown
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.completeShift(false, 'SUNSET FELL BEFORE ALL GIRDERS WERE PLACED');
      return;
    }

    // 2. Inputs
    const { moveX, moveY } = this.pollInputs();

    // Auto-release brake if player commands vertical hoist after breaker cools
    if (this.brakeEngaged && !this.breakerTripped && moveY !== 0) {
      this.brakeEngaged = false;
    }

    // 3. Horizontal trolley movement (ZERO GRAVITY WORK: W = Fd cos 90° = 0 J)
    const trolleySpeedPx = (165 + save.upgrades.trolley * 42) * (L.w / 1100);
    if (moveX !== 0 && !this.brakeEngaged) {
      this.trolleyX = Phaser.Math.Clamp(
        this.trolleyX + moveX * trolleySpeedPx * dt,
        L.trolleyMinX,
        L.trolleyMaxX
      );
      if (this.carriedGirder && moveY === 0) {
        this.horizontalZeroWorkTimer = 0.45;
      }
    }
    if (this.horizontalZeroWorkTimer > 0) {
      this.horizontalZeroWorkTimer = Math.max(0, this.horizontalZeroWorkTimer - dt);
    }

    // 4. Effective mass (with dynamic fluctuations on rusted beams!)
    if (this.carriedGirder) {
      if (this.carriedGirder.rusted) {
        this.rustPhase += dt * 2.4;
        const surge = Math.sin(this.rustPhase) * 0.16 + Math.sin(this.rustPhase * 2.3) * 0.12;
        this.currentEffectiveMassKg = Math.round(this.carriedGirder.massKg * (1 + surge + 0.05));
        this.rustSurgeCooldown -= dt;
        if (surge > 0.16 && this.rustSurgeCooldown <= 0) {
          this.rustSurgeCooldown = 1.6;
          AudioManager.playSfx(this, 'sfx_rust_creak', 0.42);
          this.spawnSparks(this.trolleyX, this.hookY + 26, 5, 0xc95f28);
        }
      } else {
        this.currentEffectiveMassKg = this.carriedGirder.massKg;
      }
    } else {
      this.currentEffectiveMassKg = 0;
    }

    // 5. Vertical Hoist, Work (W = mgh), Power (P = mgh/t = mgv), and Thermal Breaker
    const gear = MOTOR_GEARS[this.activeGear];
    this.ratedPowerKw = this.getRatedKw(this.activeGear);
    const coolRate = 17 * (1 + save.upgrades.cooling * 0.35);

    this.requiredPowerKw = 0;
    let winchActive = false;

    if (this.breakerTripped) {
      // Motor power cut! Girder falls unless emergency brake is clamped
      if (this.carriedGirder && !this.brakeEngaged) {
        this.cableVy += GRAVITY * L.pixelsPerMeter * 0.65 * dt;
        this.hookY += this.cableVy * dt;

        // Check ground crash
        if (this.hookY >= L.hookMaxY) {
          this.handleGirderCrash();
        }
      } else {
        this.cableVy = 0;
      }

      // Cool down toward reset
      this.thermalPct = Math.max(0, this.thermalPct - coolRate * 1.15 * dt);
      if (this.thermalPct <= 22) {
        this.breakerTripped = false;
        this.spawnFloatingText(this.trolleyX, this.hookY - 30, 'BREAKER RESET!', '#38d9a9');
      }
    } else if (!this.brakeEngaged) {
      this.cableVy = 0;
      const hoistSpeedMps = this.carriedGirder ? gear.hoistSpeedMps : 9.5;
      const hoistSpeedPx = hoistSpeedMps * L.pixelsPerMeter;

      if (moveY < 0) {
        // Hoisting UPWARD against gravity (theta = 0 deg -> cos 0 = 1)
        const prevY = this.hookY;
        this.hookY = Math.max(L.hookMinY, this.hookY - hoistSpeedPx * dt);
        const deltaMeters = Math.max(0, (prevY - this.hookY) / L.pixelsPerMeter);

        if (this.carriedGirder && deltaMeters > 0) {
          winchActive = true;
          // Exact physics: P = m * g * v (in kW), dW = m * g * dh (in kJ)
          this.requiredPowerKw = (this.currentEffectiveMassKg * GRAVITY * hoistSpeedMps) / 1000;
          const dWorkKj = (this.currentEffectiveMassKg * GRAVITY * deltaMeters) / 1000;
          this.totalWorkKj += dWorkKj;
          this.currentLiftWorkKj += dWorkKj;
          this.peakPowerKw = Math.max(this.peakPowerKw, this.requiredPowerKw);

          // Efficiency scoring: best when rated power matches load without huge waste
          const utilization = this.requiredPowerKw / this.ratedPowerKw;
          let effScore = 100;
          if (utilization > 1.0) {
            effScore = Math.max(45, 100 - (utilization - 1.0) * 60);
          } else if (utilization < 0.45 && this.activeGear !== 'eco') {
            // Overpowered motor wasted on light beam
            effScore = 72;
          } else {
            effScore = Math.min(100, 88 * gear.efficiencyMult);
          }
          this.efficiencyWeightedSum += effScore * dt;
          this.efficiencySamples += dt;

          // Thermal load calculation
          if (this.requiredPowerKw > this.ratedPowerKw) {
            const overloadRatio = (this.requiredPowerKw - this.ratedPowerKw) / this.ratedPowerKw;
            const heatGain = (26 + overloadRatio * 68) * dt;
            this.thermalPct = Math.min(100, this.thermalPct + heatGain);
            if (Math.random() < 0.35) {
              this.spawnSparks(this.trolleyX, L.jibY + 8, 2, 0xff595e);
            }
          } else {
            // Safe operation: tiny ambient warmth on Turbo, cooling on Eco
            const netHeat = (gear.ambientHeatPerSec - coolRate * 0.45) * dt;
            this.thermalPct = Phaser.Math.Clamp(this.thermalPct + netHeat, 0, 100);
          }

          // Trip thermal breaker at 100%!
          if (this.thermalPct >= 100) {
            this.breakerTripped = true;
            this.cableVy = 40;
            AudioManager.playSfx(this, 'sfx_breaker_trip', 0.8);
            this.cameras.main.shake(220, 0.01);
            this.spawnSparks(this.trolleyX, L.jibY + 8, 22, 0xff595e);
            this.spawnFloatingText(this.trolleyX, this.hookY - 36, 'BREAKER TRIPPED! HIT [E]!', '#ff595e');
          }
        }
      } else if (moveY > 0) {
        // Lowering hook/girder gently
        winchActive = Boolean(this.carriedGirder);
        this.hookY = Math.min(L.hookMaxY, this.hookY + hoistSpeedPx * 1.15 * dt);
        this.thermalPct = Math.max(0, this.thermalPct - coolRate * 0.8 * dt);
      } else {
        // Idle cooling
        this.thermalPct = Math.max(0, this.thermalPct - coolRate * dt);
      }
    } else {
      // Brake locked: cool rapidly
      this.thermalPct = Math.max(0, this.thermalPct - coolRate * 1.1 * dt);
    }

    // 6. Audio winch hum modulation
    const loadRatio = this.ratedPowerKw > 0 ? this.requiredPowerKw / this.ratedPowerKw : 0;
    AudioManager.updateWinchHum(this, winchActive && !this.breakerTripped, loadRatio);

    // 7. Update sparks & visuals
    this.updateSparks(dt);
    this.refreshDynamicVisuals();
    this.syncWindowState();
  }

  private handleGirderCrash(): void {
    const L = this.layout;
    AudioManager.playSfx(this, 'sfx_crash', 0.85);
    this.cameras.main.shake(300, 0.015);
    this.spawnSparks(this.trolleyX, L.groundY - 8, 28, 0xff9f1c);
    this.spawnFloatingText(this.trolleyX, L.groundY - 56, 'GIRDER DROPPED! RESPAWNED', '#ff595e');

    this.drops++;
    this.score = Math.max(0, this.score - 120);
    if (this.carriedGirder) {
      // Put dropped girder back on staging deck (pushing any existing staged girder back to front of queue)
      if (this.stagedGirder) {
        this.girderQueue.unshift(this.stagedGirder);
      }
      this.stagedGirder = this.carriedGirder;
      this.carriedGirder = null;
    }
    this.cableVy = 0;
    this.brakeEngaged = false;
    this.hookY = L.hookMaxY - 12;
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        size: 2.5 + Math.random() * 2.5,
      });
    }
  }

  private updateSparks(dt: number): void {
    if (!this.particleGfx) return;
    this.particleGfx.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy += 260 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const alpha = Math.max(0, s.life / s.maxLife);
      this.particleGfx.fillStyle(s.color, alpha);
      this.particleGfx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(Phaser.Math.Clamp(x, 120, this.layout.w - 120), y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.layout.isCompact ? '13px' : '15px',
        fontStyle: 'bold',
        color,
        stroke: '#140e20',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 1250,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private refreshDynamicVisuals(): void {
    const L = this.layout;
    const g = this.dynamicGfx;
    if (!g) return;
    g.clear();

    // Sunset progression tint
    if (this.sunsetTint) {
      const elapsedRatio = 1 - this.timeRemaining / this.shiftCfg.timeLimitSec;
      this.sunsetTint.setAlpha(0.06 + elapsedRatio * 0.28);
    }

    // Highlight active target skyscraper floor slot
    const activeTargetSpec = this.carriedGirder ?? this.stagedGirder;
    if (activeTargetSpec) {
      const fy = this.getFloorY(activeTargetSpec.targetFloor);
      const pulse = 0.55 + 0.4 * Math.sin(this.pulseTime * 5.2);
      const slotColor = this.carriedGirder ? 0x38d9a9 : 0xffb703;
      g.fillStyle(slotColor, 0.18 * pulse);
      g.fillRoundedRect(L.towerLeftX + 12, fy - 15, L.towerW - 24, 30, 5);
      g.lineStyle(2.5, slotColor, 0.85 * pulse);
      g.strokeRoundedRect(L.towerLeftX + 12, fy - 15, L.towerW - 24, 30, 5);
    }

    // Crane Trolley Carriage on Jib
    const trW = 34;
    const trH = 14;
    g.fillStyle(this.breakerTripped ? 0xff595e : 0x2c2440, 1);
    g.fillRoundedRect(this.trolleyX - trW / 2, L.jibY + 2, trW, trH, 3);
    g.lineStyle(2, this.brakeEngaged ? 0xff595e : 0xffb703, 1);
    g.strokeRoundedRect(this.trolleyX - trW / 2, L.jibY + 2, trW, trH, 3);

    // Steel hoist cable
    const cableColor = this.brakeEngaged ? 0xff595e : this.breakerTripped ? 0xff9f1c : 0xdbe4f0;
    g.lineStyle(this.brakeEngaged ? 3.5 : 2.5, cableColor, 0.95);
    g.lineBetween(this.trolleyX, L.jibY + trH + 2, this.trolleyX, this.hookY);

    // Update Hook & Carried Girder sprites
    if (this.hookSprite) {
      this.hookSprite.setPosition(this.trolleyX, this.hookY);
    }
    if (this.carriedSprite && this.carriedTagText) {
      if (this.carriedGirder) {
        const texKey = this.carriedGirder.rusted ? 'girder_rusted' : 'girder_steel';
        if (this.carriedSprite.texture.key !== texKey) {
          this.carriedSprite.setTexture(texKey);
          this.carriedSprite.setScale((L.towerW - 22) / this.carriedSprite.width);
        }
        this.carriedSprite.setPosition(this.trolleyX, this.hookY + 24).setVisible(true);
        const rustIcon = this.carriedGirder.rusted ? '⚠RUST ' : '';
        this.carriedTagText
          .setPosition(this.trolleyX, this.hookY - 22)
          .setText(`${rustIcon}${this.currentEffectiveMassKg} kg → F${this.carriedGirder.targetFloor}`)
          .setColor(this.carriedGirder.rusted ? '#ff9f1c' : '#ffd166')
          .setVisible(true);
      } else {
        this.carriedSprite.setVisible(false);
        this.carriedTagText.setVisible(false);
      }
    }

    // Update Staged Girder on Ground
    if (this.stagedSprite && this.stagedTagText) {
      if (this.stagedGirder) {
        const texKey = this.stagedGirder.rusted ? 'girder_rusted' : 'girder_steel';
        if (this.stagedSprite.texture.key !== texKey) {
          this.stagedSprite.setTexture(texKey);
          this.stagedSprite.setScale(
            Math.min(L.towerW - 22, L.stagingW - 14) / this.stagedSprite.width
          );
        }
        this.stagedSprite.setPosition(L.stagingX, L.groundY - 14).setVisible(true);
        const rustLbl = this.stagedGirder.rusted ? '⚠ RUSTED ' : '';
        const hMeters = this.stagedGirder.targetFloor * this.shiftCfg.metersPerFloor;
        this.stagedTagText
          .setPosition(L.stagingX, L.groundY - 44)
          .setText(`${rustLbl}${this.stagedGirder.massKg} kg → F${this.stagedGirder.targetFloor} (${hMeters}m)`)
          .setColor(this.stagedGirder.rusted ? '#ff9f1c' : '#fff6e0')
          .setVisible(true);
      } else {
        this.stagedSprite.setVisible(false);
        this.stagedTagText.setVisible(false);
      }
    }

    // Zero Gravity Work Pill
    if (this.zeroWorkPill) {
      if (this.horizontalZeroWorkTimer > 0 && this.carriedGirder) {
        this.zeroWorkPill
          .setPosition(Phaser.Math.Clamp(this.trolleyX, 150, L.w - 150), L.jibY + 34)
          .setVisible(true);
      } else {
        this.zeroWorkPill.setVisible(false);
      }
    }

    // Alert Banner
    if (this.alertBanner) {
      if (this.breakerTripped && !this.brakeEngaged) {
        this.alertBanner
          .setText('⚡ BREAKER TRIPPED! SLAM E-BRAKE [E] TO FREEZE LOAD!')
          .setBackgroundColor('#c1121fe8')
          .setVisible(Math.sin(this.pulseTime * 16) > -0.3);
      } else if (this.brakeEngaged) {
        this.alertBanner
          .setText(
            this.breakerTripped
              ? `🔒 E-BRAKE LOCKED — COOLING BREAKER (${Math.round(this.thermalPct)}%)`
              : '🔒 E-BRAKE LOCKED — PRESS UP/DOWN OR [E] TO RESUME'
          )
          .setBackgroundColor('#7a280be8')
          .setVisible(true);
      } else if (this.requiredPowerKw > this.ratedPowerKw) {
        this.alertBanner
          .setText(
            `⚠ MOTOR OVERLOAD! P=${this.requiredPowerKw.toFixed(1)} kW > ${this.ratedPowerKw.toFixed(0)} kW — SHIFT GEAR UP!`
          )
          .setBackgroundColor('#b54708e8')
          .setVisible(true);
      } else {
        this.alertBanner.setVisible(false);
      }
    }

    this.refreshHUD();
  }

  private refreshHUD(): void {
    const total = this.shiftCfg.girders.length;
    const deliv = this.deliveredFloors.size;

    if (this.shiftBadgeText) {
      this.shiftBadgeText.setText(
        `SHIFT ${this.shiftCfg.shiftNumber}  •  ${deliv}/${total} GIRDERS  •  SCORE ${this.score}`
      );
    }

    if (this.timerText && this.timerBarFill) {
      const mins = Math.floor(this.timeRemaining / 60);
      const secs = Math.floor(this.timeRemaining % 60);
      const ratio = Phaser.Math.Clamp(this.timeRemaining / this.shiftCfg.timeLimitSec, 0, 1);
      this.timerText.setText(`☀ ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`);
      this.timerText.setColor(this.timeRemaining < 20 ? '#ff6b6b' : '#fff6e0');
      this.timerBarFill.width = Math.max(2, (this.timerBarMaxW - 4) * ratio);
      this.timerBarFill.setFillStyle(this.timeRemaining < 20 ? 0xff595e : 0xff9f1c);
    }

    if (this.telemetryLeftText) {
      const hM = this.getHookHeightMeters();
      const massStr = this.carriedGirder ? `${this.currentEffectiveMassKg} kg` : '-- kg';
      const workStr = `${this.totalWorkKj.toFixed(0)} kJ`;
      const targetStr = this.carriedGirder
        ? `F${this.carriedGirder.targetFloor} (${this.carriedGirder.targetFloor * this.shiftCfg.metersPerFloor}m)`
        : this.stagedGirder
        ? `NEXT: F${this.stagedGirder.targetFloor}`
        : 'DONE';
      this.telemetryLeftText.setText(
        `LOAD: ${massStr}   TGT: ${targetStr}\n` +
          `h: ${hM.toFixed(1)} m   W=mgh: ${workStr}\n` +
          `P = mgh/t = ${this.requiredPowerKw.toFixed(1)} kW`
      );
    }

    // Update wattage gear button highlights
    GEAR_ORDER.forEach((id) => {
      const entry = this.gearButtons.get(id);
      if (!entry) return;
      const g = MOTOR_GEARS[id];
      const active = this.activeGear === id;
      entry.bg.setFillStyle(active ? g.color : 0x261f3b);
      entry.txt.setColor(active ? '#161124' : '#e5dfd3');
    });

    // Power bar
    if (this.powerBarFill && this.telemetryPowerText) {
      const pRatio = Phaser.Math.Clamp(this.requiredPowerKw / Math.max(1, this.ratedPowerKw), 0, 1.35);
      const overloaded = this.requiredPowerKw > this.ratedPowerKw;
      this.powerBarFill.width = Math.max(2, (this.powerBarMaxW - 4) * Math.min(1, pRatio));
      this.powerBarFill.setFillStyle(overloaded ? 0xff595e : pRatio > 0.8 ? 0xffb703 : 0x38d9a9);
      this.telemetryPowerText
        .setText(`P: ${this.requiredPowerKw.toFixed(1)} / ${this.ratedPowerKw.toFixed(0)} kW`)
        .setColor(overloaded ? '#ff6b6b' : '#38d9a9');
    }

    // Thermal bar
    if (this.thermalBarFill && this.thermalText) {
      const thRatio = Phaser.Math.Clamp(this.thermalPct / 100, 0, 1);
      this.thermalBarFill.width = Math.max(2, (this.thermalBarMaxW - 4) * thRatio);
      this.thermalBarFill.setFillStyle(
        this.breakerTripped || thRatio > 0.78 ? 0xff595e : thRatio > 0.45 ? 0xffb703 : 0x38d9a9
      );
      this.thermalText
        .setText(
          this.breakerTripped ? `TRIPPED! ${Math.round(this.thermalPct)}%` : `THERMAL: ${Math.round(this.thermalPct)}%`
        )
        .setColor(this.breakerTripped || thRatio > 0.78 ? '#ff6b6b' : '#ffd166');
    }

    // Hook & Brake action button states
    if (this.hookBtnTxt && this.hookBtnBg) {
      this.hookBtnTxt.setText(this.carriedGirder ? 'PLACE\n[SPACE]' : 'HOOK\n[SPACE]');
      this.hookBtnBg.setFillStyle(this.carriedGirder ? 0x1e5c4a : 0x2b3a55);
    }
    if (this.brakeBtnBg && this.brakeBtnTxt) {
      const flash = this.breakerTripped && !this.brakeEngaged && Math.sin(this.pulseTime * 18) > 0;
      this.brakeBtnBg.setFillStyle(this.brakeEngaged ? 0xd62828 : flash ? 0xff595e : 0x5c1824);
      this.brakeBtnTxt.setText(this.brakeEngaged ? 'LOCKED\n[E]' : 'E-BRAKE\n[E]');
    }
  }

  private completeShift(won: boolean, reason: string): void {
    if (this.finished) return;
    this.finished = true;
    AudioManager.stopWinchHum();

    if (won) {
      AudioManager.playSfx(this, 'sfx_shift_clear', 0.8);
    } else {
      AudioManager.playSfx(this, 'sfx_breaker_trip', 0.7);
    }

    const avgEff =
      this.efficiencySamples > 0
        ? Phaser.Math.Clamp(this.efficiencyWeightedSum / this.efficiencySamples, 40, 100)
        : 85;
    const timeBonusPct = (this.timeRemaining / this.shiftCfg.timeLimitSec) * 100;
    const dropPenalty = this.drops * 12;
    const finalEff = Phaser.Math.Clamp(avgEff - dropPenalty, 30, 100);

    let stars: 0 | 1 | 2 | 3 = 0;
    if (won) {
      stars = 1;
      if (finalEff >= 75 && this.drops <= 1) stars = 2;
      if (finalEff >= this.shiftCfg.parEfficiency && timeBonusPct >= 20 && this.drops === 0) {
        stars = 3;
      }
    }

    const timeBonusScore = won ? Math.round(this.timeRemaining * 8) : 0;
    const totalScore = this.score + timeBonusScore + (won ? stars * 150 : 0);
    const creditsEarned = won
      ? Math.round(80 + stars * 45 + this.shiftCfg.shiftNumber * 20 + this.brakeSaves * 15)
      : Math.round(this.deliveredFloors.size * 20);

    const save = getCachedSave();
    const nextHighest = won
      ? Math.min(5, Math.max(save.highestShift, this.shiftCfg.shiftNumber + 1))
      : save.highestShift;

    persistSaveData({
      ...save,
      highestShift: nextHighest,
      credits: save.credits + creditsEarned,
      bestScore: Math.max(save.bestScore, totalScore),
    });

    const result: ShiftResult = {
      shiftNumber: this.shiftCfg.shiftNumber,
      shiftName: this.shiftCfg.name,
      won,
      reason,
      delivered: this.deliveredFloors.size,
      totalGirders: this.shiftCfg.girders.length,
      timeRemainingSec: this.timeRemaining,
      timeLimitSec: this.shiftCfg.timeLimitSec,
      totalWorkKj: this.totalWorkKj,
      peakPowerKw: this.peakPowerKw,
      efficiencyPct: finalEff,
      brakeSaves: this.brakeSaves,
      drops: this.drops,
      stars,
      creditsEarned,
      scoreEarned: totalScore,
    };

    this.time.delayedCall(550, () => {
      if (this.scene.isActive('PlayScene')) {
        this.scene.start('ShiftSummaryScene', result);
      }
    });
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state = {
      screen: this.finished ? 'gameover' : 'playing',
      shift: this.shiftCfg.shiftNumber,
      score: this.score,
      lives: Math.max(0, 3 - this.drops),
      credits: getCachedSave().credits,
      delivered: this.deliveredFloors.size,
      totalGirders: this.shiftCfg.girders.length,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      thermalPct: Math.round(this.thermalPct),
      breakerTripped: this.breakerTripped,
      brakeEngaged: this.brakeEngaged,
      activeGear: this.activeGear,
      requiredPowerKw: Math.round(this.requiredPowerKw * 10) / 10,
      ratedPowerKw: Math.round(this.ratedPowerKw * 10) / 10,
      workDoneKj: Math.round(this.totalWorkKj * 10) / 10,
      carryingGirder: Boolean(this.carriedGirder),
      player: {
        x: Math.round(this.trolleyX),
        y: Math.round(this.hookY),
        heightMeters: Math.round(this.getHookHeightMeters() * 10) / 10,
      },
    };
  }
}
