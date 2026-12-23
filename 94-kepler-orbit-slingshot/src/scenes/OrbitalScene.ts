import Phaser from 'phaser';
import { MISSIONS, UPGRADE_CATALOG, getUpgradeCost } from '../data/missions';
import { BurnDirection, gameEvents } from '../events';
import { soundManager } from '../audio/SoundManager';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from '../platform';
import {
  computeMoonState,
  computeOrbitalElements,
  computeWedgeArea,
  predictTrajectoryPoints,
  sampleBoundEllipse,
  stepRK4,
} from '../physics/orbital';
import {
  EqualAreaWedge,
  MissionDef,
  MoonRuntime,
  OrbitalElements,
  SaveData,
  UpgradeLevels,
  Vec2,
} from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface FlareStreak {
  x: number;
  y: number;
  speed: number;
  length: number;
  alpha: number;
}

const FIXED_DT = 1 / 120;
const WEDGE_INTERVAL = 1.05; // sim seconds per equal-area wedge
const MAX_WEDGES = 7;
const QUICK_BURN_DV = 20; // world units / s
const MAX_DRAG_DV = 78;
const ESCAPE_RADIUS = 640;

export class OrbitalScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private wedgeGfx!: Phaser.GameObjects.Graphics;
  private orbitGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private planetSprite!: Phaser.GameObjects.Image;
  private probeSprite!: Phaser.GameObjects.Image;
  private moonSprites: Phaser.GameObjects.Image[] = [];
  private moonLabels: Phaser.GameObjects.Text[] = [];
  private peLabel!: Phaser.GameObjects.Text;
  private apLabel!: Phaser.GameObjects.Text;
  private dragInfoLabel!: Phaser.GameObjects.Text;
  private shutterOverlay!: Phaser.GameObjects.Rectangle;

  // Simulation state
  private mode: 'title' | 'playing' | 'debrief' | 'gameover' = 'title';
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private missionIndex = 0;
  private mission: MissionDef = MISSIONS[0];
  private score = 0;

  private probePos: Vec2 = { x: 250, y: 0 };
  private probeVel: Vec2 = { x: 0, y: -93.8 };
  private fuel = 100;
  private maxFuel = 100;
  private simTime = 0;
  private accumulator = 0;
  private timeWarp = 1;
  private userPaused = false;
  private modalPaused = false;
  private fuelEmptyTimer = 0;
  private missionCompletePending = false;
  private missionCompleteTimer = 0;

  private moons: MoonRuntime[] = [];
  private wedges: EqualAreaWedge[] = [];
  private currentWedgePoints: Vec2[] = [];
  private wedgeTimer = 0;
  private wedgeColorToggle = 0;
  private probeTrail: Vec2[] = [];

  // Solar flare state
  private flareCycleTimer = 0;
  private flarePhase: 'idle' | 'warning' | 'active' = 'idle';
  private flareDir: Vec2 = { x: 1, y: 0 };
  private flareStreaks: FlareStreak[] = [];

  // Signature bullet-time glowing arc state
  private bulletTimeTimer = 0;
  private glowArcPoints: Vec2[] = [];
  private glowArcProgress = 0;
  private shutterFlashAlpha = 0;

  // Slingshot aiming & quick-burn preview
  private isDragging = false;
  private dragStartScreen: Vec2 = { x: 0, y: 0 };
  private dragDeltaV: Vec2 = { x: 0, y: 0 };
  private hoverQuickBurn: BurnDirection | null = null;
  private burnRecoveryCooldown = 0;

  // Particles & floating callouts
  private particles: Particle[] = [];
  private hudEmitTimer = 0;
  private baseZoom = 1;
  private gamepadBurnLatched = false;
  private gamepadWarpLatched = false;

  // Cleanup handles
  private unsubscribeAutoSave: (() => void) | null = null;
  private boundHandlers: Array<() => void> = [];

  constructor() {
    super({ key: 'OrbitalScene' });
  }

  public init(): void {
    this.mode = 'title';
    this.accumulator = 0;
    this.timeWarp = 1;
    this.userPaused = false;
    this.modalPaused = false;
    this.isDragging = false;
    this.dragDeltaV = { x: 0, y: 0 };
    this.hoverQuickBurn = null;
    this.missionCompletePending = false;
    this.missionCompleteTimer = 0;
    this.bulletTimeTimer = 0;
    this.glowArcPoints = [];
    this.shutterFlashAlpha = 0;
    this.particles = [];
    this.flareStreaks = [];
    this.moonSprites = [];
    this.moonLabels = [];
    this.boundHandlers = [];
  }

  public create(): void {
    // Background starfield pinned to camera viewport
    this.bgImage = this.add.image(0, 0, 'starfield_indigo').setOrigin(0.5, 0.5).setScrollFactor(0).setDepth(0);

    // Layered vector star-chart graphics
    this.gridGfx = this.add.graphics().setDepth(2);
    this.wedgeGfx = this.add.graphics().setDepth(4);
    this.orbitGfx = this.add.graphics().setDepth(6);
    this.fxGfx = this.add.graphics().setDepth(14);

    // Central planet & probe sprites
    this.planetSprite = this.add.image(0, 0, 'planet_cyan').setOrigin(0.5, 0.5).setDepth(8);
    this.probeSprite = this.add.image(250, 0, 'probe').setOrigin(0.5, 0.5).setDepth(12);

    // In-world apsis & burn preview labels
    const labelStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#7CEBFF',
      stroke: '#070B1E',
      strokeThickness: 4,
    };
    this.peLabel = this.add.text(0, 0, 'Pe', labelStyle).setOrigin(0.5, 1.3).setDepth(16).setVisible(false);
    this.apLabel = this.add
      .text(0, 0, 'Ap', { ...labelStyle, color: '#FDE68A' })
      .setOrigin(0.5, 1.3)
      .setDepth(16)
      .setVisible(false);
    this.dragInfoLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#FDE68A',
        backgroundColor: 'rgba(7, 11, 30, 0.85)',
        padding: { x: 7, y: 4 },
      })
      .setOrigin(0.5, 1.5)
      .setDepth(18)
      .setVisible(false);

    // Camera shutter flash overlay
    this.shutterOverlay = this.add
      .rectangle(0, 0, 2000, 2000, 0xffffff, 0)
      .setOrigin(0.5, 0.5)
      .setScrollFactor(0)
      .setDepth(30);

    // Load save asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.save = loaded;
      soundManager.setMuted(this.save.muted);
      gameEvents.emit('save:updated', this.save);
    });
    this.unsubscribeAutoSave = registerAutoSave(() => this.save);

    // Load Mission 1 in live attract-mode elliptical orbit behind title overlay
    this.loadMission(0, true);

    // Layout & resize handling
    this.applyResponsiveLayout();
    const onResize = () => this.applyResponsiveLayout();
    this.scale.on('resize', onResize);
    this.boundHandlers.push(() => this.scale.off('resize', onResize));

    // Bind pointer, keyboard, and UI events
    this.bindInput();
    this.bindUiEvents();
    this.registerWindowHandle();

    // Cleanup on shutdown so scene restarts never leak
    this.events.once('shutdown', () => {
      this.boundHandlers.forEach((fn) => fn());
      this.boundHandlers = [];
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });
  }

  private applyResponsiveLayout(): void {
    const w = this.scale.width || window.innerWidth || 1280;
    const h = this.scale.height || window.innerHeight || 720;

    // Fit a ~800x740 orbital chart comfortably with HUD breathing room
    const zoomX = w / 860;
    const zoomY = h / 740;
    this.baseZoom = Phaser.Math.Clamp(Math.min(zoomX, zoomY), 0.45, 1.35);

    const cam = this.cameras.main;
    if (cam) {
      cam.setZoom(this.baseZoom);
      cam.centerOn(0, 0);
    }

    // Cover full viewport with starfield background
    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      // Since scrollFactor is 0, Phaser applies camera zoom to scrollFactor(0) objects around camera center;
      // divide by zoom so the starfield fills the screen cleanly at any zoom!
      const cover = Math.max(scaleX, scaleY) / Math.max(this.baseZoom, 0.25);
      this.bgImage.setScale(cover * 1.06);
    }

    if (this.shutterOverlay) {
      this.shutterOverlay.setPosition(w * 0.5, h * 0.5);
      this.shutterOverlay.setSize(w / Math.max(this.baseZoom, 0.25) + 200, h / Math.max(this.baseZoom, 0.25) + 200);
    }
  }

  private bindInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.mode !== 'playing' || this.modalPaused) return;
      soundManager.unlockAndStartBgm();
      this.isDragging = true;
      this.dragStartScreen = { x: pointer.x, y: pointer.y };
      this.dragDeltaV = { x: 0, y: 0 };
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDragging || this.mode !== 'playing') return;
      // Direct pull-in-thrust-direction aiming
      const dx = pointer.x - this.dragStartScreen.x;
      const dy = pointer.y - this.dragStartScreen.y;
      const dist = Math.hypot(dx, dy);
      const maxPixels = 135;
      const scale = Math.min(dist, maxPixels) / maxPixels;
      const dvMag = scale * MAX_DRAG_DV;
      if (dist > 6) {
        this.dragDeltaV = {
          x: (dx / dist) * dvMag,
          y: (dy / dist) * dvMag,
        };
      } else {
        this.dragDeltaV = { x: 0, y: 0 };
      }
    });

    const finishDrag = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.dragInfoLabel.setVisible(false);
      const mag = Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y);
      if (this.mode === 'playing' && mag >= 5) {
        this.executeBurn(this.dragDeltaV);
      }
      this.dragDeltaV = { x: 0, y: 0 };
    };

    this.input.on('pointerup', finishDrag);
    this.input.on('pointerupoutside', finishDrag);

    // Keyboard controls
    const onKeyDown = (ev: KeyboardEvent) => {
      if (this.mode !== 'playing') return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        this.userPaused = !this.userPaused;
        this.timeWarp = this.userPaused ? 0 : Math.max(1, this.timeWarp || 1);
        soundManager.play('ui_click');
      } else if (ev.code === 'Digit1') {
        this.setWarp(1);
      } else if (ev.code === 'Digit2') {
        this.setWarp(2);
      } else if (ev.code === 'Digit3' || ev.code === 'Digit4') {
        this.setWarp(4);
      } else if (ev.code === 'KeyR') {
        this.loadMission(this.missionIndex, false);
      } else if (ev.code === 'KeyW' || ev.code === 'ArrowUp') {
        this.executeQuickBurn('prograde');
      } else if (ev.code === 'KeyS' || ev.code === 'ArrowDown') {
        this.executeQuickBurn('retrograde');
      } else if (ev.code === 'KeyD' || ev.code === 'ArrowRight') {
        this.executeQuickBurn('radialOut');
      } else if (ev.code === 'KeyA' || ev.code === 'ArrowLeft') {
        this.executeQuickBurn('radialIn');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    this.boundHandlers.push(() => window.removeEventListener('keydown', onKeyDown));
  }

  private bindUiEvents(): void {
    const onStart = () => {
      this.mode = 'playing';
      this.loadMission(this.missionIndex, false);
      this.emitTelemetry();
    };
    const onWarp = (warp: number) => this.setWarp(warp);
    const onQuickBurn = (dir: BurnDirection) => this.executeQuickBurn(dir);
    const onQuickBurnPreview = (dir: BurnDirection | null) => {
      this.hoverQuickBurn = dir;
    };
    const onReset = () => {
      this.mode = 'playing';
      this.loadMission(this.missionIndex, false);
    };
    const onNextMission = () => {
      const next = (this.missionIndex + 1) % MISSIONS.length;
      this.mode = 'playing';
      this.loadMission(next, false);
    };
    const onReplay = () => {
      this.mode = 'playing';
      this.loadMission(this.missionIndex, false);
    };
    const onBuyUpgrade = (key: keyof UpgradeLevels) => {
      const item = UPGRADE_CATALOG.find((u) => u.key === key);
      if (!item) return;
      const lvl = this.save.upgrades[key];
      if (lvl >= item.maxLevel) return;
      const cost = getUpgradeCost(item, lvl);
      if (this.save.credits < cost) return;
      this.save.credits -= cost;
      this.save.upgrades[key] = lvl + 1;
      void persistSaveData(this.save);
      gameEvents.emit('save:updated', this.save);
    };
    const onToggleMute = () => {
      this.save.muted = soundManager.toggleMute();
      void persistSaveData(this.save);
      gameEvents.emit('save:updated', this.save);
    };
    const onPauseToggle = (paused: boolean) => {
      this.modalPaused = paused;
    };

    gameEvents.on('ui:start', onStart);
    gameEvents.on('ui:warp', onWarp);
    gameEvents.on('ui:quickBurn', onQuickBurn);
    gameEvents.on('ui:quickBurnPreview', onQuickBurnPreview);
    gameEvents.on('ui:reset', onReset);
    gameEvents.on('ui:nextMission', onNextMission);
    gameEvents.on('ui:replayMission', onReplay);
    gameEvents.on('ui:buyUpgrade', onBuyUpgrade);
    gameEvents.on('ui:toggleMute', onToggleMute);
    gameEvents.on('ui:pauseToggle', onPauseToggle);

    this.boundHandlers.push(() => {
      gameEvents.off('ui:start', onStart);
      gameEvents.off('ui:warp', onWarp);
      gameEvents.off('ui:quickBurn', onQuickBurn);
      gameEvents.off('ui:quickBurnPreview', onQuickBurnPreview);
      gameEvents.off('ui:reset', onReset);
      gameEvents.off('ui:nextMission', onNextMission);
      gameEvents.off('ui:replayMission', onReplay);
      gameEvents.off('ui:buyUpgrade', onBuyUpgrade);
      gameEvents.off('ui:toggleMute', onToggleMute);
      gameEvents.off('ui:pauseToggle', onPauseToggle);
    });
  }

  private registerWindowHandle(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 1,
        mission: 0,
        fuel: 100,
        moonsCaptured: 0,
        moonsTotal: 2,
        player: { x: 250, y: 0, vx: 0, vy: -93.8 },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds / FIXED_DT));
        for (let i = 0; i < steps; i++) {
          this.stepPhysics(FIXED_DT);
        }
        this.renderScene();
        this.syncWindowState();
      },
      pause: () => {
        this.userPaused = true;
        this.timeWarp = 0;
      },
      resume: () => {
        this.userPaused = false;
        this.timeWarp = 1;
      },
      startMission: (index: number) => {
        this.mode = 'playing';
        this.loadMission(Phaser.Math.Clamp(index, 0, MISSIONS.length - 1), false);
      },
      applyQuickBurn: (dir) => {
        this.executeQuickBurn(dir);
      },
    };
    this.syncWindowState();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    window.game.state.screen = this.mode === 'debrief' ? 'gameover' : this.mode;
    window.game.state.score = this.score;
    window.game.state.lives = this.fuel > 0 ? 1 : 0;
    window.game.state.mission = this.missionIndex;
    window.game.state.fuel = Math.round(this.fuel * 10) / 10;
    window.game.state.moonsCaptured = this.moons.filter((m) => m.photographed).length;
    window.game.state.moonsTotal = this.moons.length;
    window.game.state.player = {
      x: Math.round(this.probePos.x * 10) / 10,
      y: Math.round(this.probePos.y * 10) / 10,
      vx: Math.round(this.probeVel.x * 10) / 10,
      vy: Math.round(this.probeVel.y * 10) / 10,
    };
  }

  private setWarp(warp: number): void {
    this.timeWarp = warp;
    this.userPaused = warp === 0;
    this.emitTelemetry();
  }

  private getEfficiencyMultiplier(): number {
    // Each efficiency upgrade cuts fuel consumption by 15%
    return Math.pow(0.85, this.save.upgrades.efficiency);
  }

  private getFlareDeflectionMultiplier(): number {
    // Each flare shield upgrade cuts flare acceleration by 22%
    return Math.pow(0.78, this.save.upgrades.flareShield);
  }

  private getCaptureRadiusMultiplier(): number {
    return 1 + this.save.upgrades.opticsTank * 0.12;
  }

  private getBurnFuelCost(dvMagnitude: number): number {
    return dvMagnitude * 0.42 * this.getEfficiencyMultiplier();
  }

  private loadMission(index: number, attractMode: boolean): void {
    this.missionIndex = index;
    this.mission = MISSIONS[index];

    this.maxFuel = this.mission.maxFuel + this.save.upgrades.opticsTank * 15;
    this.fuel = this.maxFuel;
    this.simTime = 0;
    this.accumulator = 0;
    this.timeWarp = 1;
    this.userPaused = false;
    this.fuelEmptyTimer = 0;
    this.missionCompletePending = false;
    this.missionCompleteTimer = 0;
    this.bulletTimeTimer = 0;
    this.glowArcPoints = [];
    this.shutterFlashAlpha = 0;
    this.burnRecoveryCooldown = 0;

    // On title screen, start on a dramatic elliptical orbit so Kepler's 2nd Law wedges shine immediately!
    if (attractMode) {
      this.probePos = { x: 265, y: 0 };
      this.probeVel = { x: 0, y: -71.5 };
    } else {
      this.probePos = { ...this.mission.initialPos };
      this.probeVel = { ...this.mission.initialVel };
    }

    // Planet sprite & scale (base sprite body is ~244px inside 256px)
    this.planetSprite.setTexture(this.mission.planetKey);
    const planetScale = (this.mission.planetRadius * 2) / 242;
    this.planetSprite.setScale(planetScale);

    // Probe sprite scale (~42px long on star chart)
    this.probeSprite.setScale(44 / 220);

    // Rebuild moon sprites & labels
    this.moonSprites.forEach((s) => s.destroy());
    this.moonLabels.forEach((l) => l.destroy());
    this.moonSprites = [];
    this.moonLabels = [];

    this.moons = this.mission.moons.map((def) => {
      const st = computeMoonState(def, 0, this.mission.mu);
      const sprite = this.add.image(st.x, st.y, def.spriteKey).setOrigin(0.5, 0.5).setDepth(10);
      sprite.setScale((def.radius * 2) / 232);
      this.moonSprites.push(sprite);

      const label = this.add
        .text(st.x, st.y + def.radius + 14, def.name.toUpperCase(), {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '11px',
          color: '#EBF4FF',
          stroke: '#070B1E',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(15);
      this.moonLabels.push(label);

      return {
        ...def,
        x: st.x,
        y: st.y,
        angle: st.angle,
        period: st.period,
        photographed: false,
        lockProgress: 0,
        flashAlpha: 0,
      };
    });

    // Reset wedges & trail
    this.wedges = [];
    this.currentWedgePoints = [{ ...this.probePos }];
    this.wedgeTimer = 0;
    this.wedgeColorToggle = 0;
    this.probeTrail = [{ ...this.probePos }];
    this.particles = [];

    // Reset solar flare cycle
    this.flareCycleTimer = this.mission.flare.enabled ? this.mission.flare.interval * 0.55 : 999;
    this.flarePhase = 'idle';
    this.flareStreaks = [];

    this.drawStaticGrid();
    this.renderScene();
    this.emitTelemetry();
    this.syncWindowState();
  }

  private drawStaticGrid(): void {
    this.gridGfx.clear();
    // Concentric astrodynamic range rings
    const rings = [100, 175, 250, 325, 400];
    this.gridGfx.lineStyle(1, 0x263c78, 0.28);
    for (const r of rings) {
      this.gridGfx.strokeCircle(0, 0, r);
    }
    // Subtle 30-degree radial star-chart spokes
    this.gridGfx.lineStyle(1, 0x1e3064, 0.22);
    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180;
      this.gridGfx.beginPath();
      this.gridGfx.moveTo(Math.cos(rad) * 60, Math.sin(rad) * 60);
      this.gridGfx.lineTo(Math.cos(rad) * 430, Math.sin(rad) * 430);
      this.gridGfx.strokePath();
    }
  }

  private computeQuickBurnVector(dir: BurnDirection): Vec2 {
    const vMag = Math.max(Math.hypot(this.probeVel.x, this.probeVel.y), 1e-3);
    const rMag = Math.max(Math.hypot(this.probePos.x, this.probePos.y), 1e-3);
    const proX = this.probeVel.x / vMag;
    const proY = this.probeVel.y / vMag;
    const radX = this.probePos.x / rMag;
    const radY = this.probePos.y / rMag;

    switch (dir) {
      case 'prograde':
        return { x: proX * QUICK_BURN_DV, y: proY * QUICK_BURN_DV };
      case 'retrograde':
        return { x: -proX * QUICK_BURN_DV, y: -proY * QUICK_BURN_DV };
      case 'radialOut':
        return { x: radX * QUICK_BURN_DV, y: radY * QUICK_BURN_DV };
      case 'radialIn':
        return { x: -radX * QUICK_BURN_DV, y: -radY * QUICK_BURN_DV };
    }
  }

  private executeQuickBurn(dir: BurnDirection): void {
    if (this.mode !== 'playing' || this.modalPaused) return;
    if (this.burnRecoveryCooldown > 0) return;
    const dv = this.computeQuickBurnVector(dir);
    this.executeBurn(dv);
  }

  private executeBurn(dv: Vec2): void {
    const mag = Math.hypot(dv.x, dv.y);
    if (mag < 2) return;

    const cost = this.getBurnFuelCost(mag);
    if (this.fuel <= 0.1) return;

    const ratio = cost > this.fuel ? this.fuel / cost : 1;
    const appliedDv = { x: dv.x * ratio, y: dv.y * ratio };
    this.fuel = Math.max(0, this.fuel - cost * ratio);

    this.probeVel.x += appliedDv.x;
    this.probeVel.y += appliedDv.y;

    // Faster burn recovery with flareShield upgrade
    this.burnRecoveryCooldown = Math.max(0.06, 0.22 - this.save.upgrades.flareShield * 0.05);

    // Clear old wedges slightly so new orbital sweep rate stands out cleanly
    this.currentWedgePoints = [{ ...this.probePos }];
    this.wedgeTimer = 0;

    // Spawn luminous thruster exhaust burst opposite thrust vector
    const dirX = appliedDv.x / Math.max(mag * ratio, 1e-3);
    const dirY = appliedDv.y / Math.max(mag * ratio, 1e-3);
    for (let i = 0; i < 18; i++) {
      const spread = (Math.random() - 0.5) * 0.7;
      const cos = Math.cos(spread);
      const sin = Math.sin(spread);
      const ex = -(dirX * cos - dirY * sin);
      const ey = -(dirX * sin + dirY * cos);
      const spd = 45 + Math.random() * 95;
      this.particles.push({
        x: this.probePos.x - dirX * 14,
        y: this.probePos.y - dirY * 14,
        vx: this.probeVel.x * 0.25 + ex * spd,
        vy: this.probeVel.y * 0.25 + ey * spd,
        life: 0.35 + Math.random() * 0.3,
        maxLife: 0.65,
        size: 2.2 + Math.random() * 2.6,
        color: i % 3 === 0 ? 0xfbbf24 : 0x38d9f5,
      });
    }

    soundManager.play('thruster_burn');
    this.emitTelemetry();
  }

  private pollHardwareGamepad(): void {
    if (this.mode !== 'playing' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    const mag = Math.hypot(ax, ay);
    if (mag > 0.25) {
      this.dragDeltaV = { x: ax * MAX_DRAG_DV, y: ay * MAX_DRAG_DV };
      if (pad.buttons[0]?.pressed && !this.gamepadBurnLatched) {
        this.gamepadBurnLatched = true;
        this.executeBurn(this.dragDeltaV);
        this.dragDeltaV = { x: 0, y: 0 };
      }
    } else if (!this.isDragging) {
      this.dragDeltaV = { x: 0, y: 0 };
    }
    if (!pad.buttons[0]?.pressed) this.gamepadBurnLatched = false;

    if (pad.buttons[2]?.pressed && !this.gamepadWarpLatched) {
      this.gamepadWarpLatched = true;
      const nextWarp = this.timeWarp === 1 ? 2 : this.timeWarp === 2 ? 4 : 1;
      this.setWarp(nextWarp);
    } else if (!pad.buttons[2]?.pressed) {
      this.gamepadWarpLatched = false;
    }
  }

  public update(_time: number, deltaMs: number): void {
    const dtReal = Math.min(deltaMs / 1000, 0.05);

    this.pollHardwareGamepad();

    // Cooldowns & VFX timers
    if (this.burnRecoveryCooldown > 0) {
      this.burnRecoveryCooldown = Math.max(0, this.burnRecoveryCooldown - dtReal);
    }
    if (this.shutterFlashAlpha > 0) {
      this.shutterFlashAlpha = Math.max(0, this.shutterFlashAlpha - dtReal * 2.4);
    }
    if (this.bulletTimeTimer > 0) {
      this.bulletTimeTimer = Math.max(0, this.bulletTimeTimer - dtReal);
      this.glowArcProgress = Math.min(1, this.glowArcProgress + dtReal * 1.45);
    }

    // Subtle planet rotation
    this.planetSprite.rotation += dtReal * 0.07;

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dtReal;
      p.y += p.vy * dtReal;
      p.life -= dtReal;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    // Pending mission complete celebration delay
    if (this.missionCompletePending) {
      this.missionCompleteTimer -= dtReal;
      if (this.missionCompleteTimer <= 0) {
        this.missionCompletePending = false;
        this.finalizeMissionComplete();
      }
    }

    // Compute effective simulation time scale
    let timeScale = 0;
    if (this.mode === 'title') {
      timeScale = 1.0;
    } else if (this.mode === 'playing' && !this.userPaused && !this.modalPaused) {
      if (this.bulletTimeTimer > 0) {
        timeScale = 0.25;
      } else if (this.isDragging) {
        timeScale = 0.14; // Tactical slow-motion while aiming slingshot burn
      } else {
        timeScale = this.timeWarp;
      }
    }

    if (timeScale > 0) {
      this.accumulator += dtReal * timeScale;
      const maxSteps = 24;
      let steps = 0;
      while (this.accumulator >= FIXED_DT && steps < maxSteps) {
        this.stepPhysics(FIXED_DT);
        this.accumulator -= FIXED_DT;
        steps++;
      }
    }

    this.renderScene();

    // Throttled HUD telemetry update (~15 Hz)
    this.hudEmitTimer += dtReal;
    if (this.hudEmitTimer >= 0.065) {
      this.hudEmitTimer = 0;
      this.emitTelemetry();
      this.syncWindowState();
    }
  }

  private stepPhysics(dt: number): void {
    this.simTime += dt;

    // 1. Update Solar Flare cycle (playing mode only)
    let extAccel: Vec2 = { x: 0, y: 0 };
    if (this.mode === 'playing' && this.mission.flare.enabled && !this.missionCompletePending) {
      this.flareCycleTimer -= dt;
      if (this.flarePhase === 'idle' && this.flareCycleTimer <= this.mission.flare.warningDuration) {
        this.flarePhase = 'warning';
        const angle = Math.random() * Math.PI * 2;
        this.flareDir = { x: Math.cos(angle), y: Math.sin(angle) };
        soundManager.play('flare_warn');
      } else if (this.flarePhase === 'warning' && this.flareCycleTimer <= 0) {
        this.flarePhase = 'active';
        this.flareCycleTimer = this.mission.flare.gustDuration;
        soundManager.play('flare_gust');
        this.spawnFlareStreaks();
      } else if (this.flarePhase === 'active') {
        const strength = this.mission.flare.acceleration * this.getFlareDeflectionMultiplier();
        extAccel = { x: this.flareDir.x * strength, y: this.flareDir.y * strength };
        this.updateFlareStreaks(dt);
        if (this.flareCycleTimer <= 0) {
          this.flarePhase = 'idle';
          this.flareCycleTimer = this.mission.flare.interval;
          this.flareStreaks = [];
        }
      }
    }

    // 2. Step probe via RK4 inverse-square gravity
    const next = stepRK4(this.probePos, this.probeVel, this.mission.mu, dt, extAccel);
    this.probePos = next.pos;
    this.probeVel = next.vel;

    // 3. Record equal-area wedge sweep (Kepler's 2nd Law)
    this.wedgeTimer += dt;
    const lastPt = this.currentWedgePoints[this.currentWedgePoints.length - 1];
    if (!lastPt || Math.hypot(this.probePos.x - lastPt.x, this.probePos.y - lastPt.y) > 4.5) {
      this.currentWedgePoints.push({ ...this.probePos });
    }
    if (this.wedgeTimer >= WEDGE_INTERVAL) {
      this.currentWedgePoints.push({ ...this.probePos });
      const area = computeWedgeArea(this.currentWedgePoints);
      this.wedges.push({
        points: this.currentWedgePoints,
        area,
        duration: this.wedgeTimer,
        colorIndex: this.wedgeColorToggle % 2,
      });
      if (this.wedges.length > MAX_WEDGES) {
        this.wedges.shift();
      }
      this.wedgeColorToggle++;
      this.currentWedgePoints = [{ ...this.probePos }];
      this.wedgeTimer = 0;
    }

    // 4. Record short luminous wake trail
    const lastTrail = this.probeTrail[this.probeTrail.length - 1];
    if (!lastTrail || Math.hypot(this.probePos.x - lastTrail.x, this.probePos.y - lastTrail.y) > 5) {
      this.probeTrail.push({ ...this.probePos });
      if (this.probeTrail.length > 75) this.probeTrail.shift();
    }

    // 5. Update moons along exact Keplerian 3rd-Law orbits
    const captureMult = this.getCaptureRadiusMultiplier();
    for (let i = 0; i < this.moons.length; i++) {
      const m = this.moons[i];
      const st = computeMoonState(m, this.simTime, this.mission.mu);
      m.x = st.x;
      m.y = st.y;
      m.angle = st.angle;
      m.period = st.period;
      if (m.flashAlpha > 0) {
        m.flashAlpha = Math.max(0, m.flashAlpha - dt * 1.6);
      }

      // Check photography capture during gameplay
      if (this.mode === 'playing' && !m.photographed && !this.missionCompletePending) {
        const dist = Math.hypot(this.probePos.x - m.x, this.probePos.y - m.y);
        const effRadius = m.captureRadius * captureMult;
        if (dist <= effRadius) {
          this.captureMoonPhoto(m);
        }
      }
    }

    // 6. Check planet collision, deep-space escape, or fuel depletion loss
    if (this.mode === 'playing' && !this.missionCompletePending) {
      const r = Math.hypot(this.probePos.x, this.probePos.y);
      if (r <= this.mission.planetRadius + 7) {
        this.triggerMissionFailed('ATMOSPHERIC ENTRY', `Probe impacted ${this.mission.planetName}. Keep periapsis (Pe) above ${this.mission.planetRadius + 12} km.`);
        return;
      }
      if (r >= ESCAPE_RADIUS) {
        this.triggerMissionFailed('ESCAPE TRAJECTORY', 'Probe drifted beyond deep-space telemetry range. Burn retrograde to stay bound.');
        return;
      }
      if (this.fuel <= 0.1) {
        this.fuelEmptyTimer += dt;
        // Give 10 sim seconds of coasting after fuel runs out in case the probe is already lined up to pass the final moon!
        if (this.fuelEmptyTimer >= 10.0) {
          this.triggerMissionFailed('PROPELLANT DEPLETED', 'Out of fuel with target moons still unphotographed. Try smaller Hohmann burns!');
        }
      }
    }
  }

  private captureMoonPhoto(moon: MoonRuntime): void {
    moon.photographed = true;
    moon.flashAlpha = 1.0;
    this.shutterFlashAlpha = 0.48;
    this.score += 250;

    // Signature Moment: Bullet-time + glowing trajectory arc!
    this.bulletTimeTimer = 0.85;
    this.glowArcProgress = 0;
    const el = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);
    if (el.isBound) {
      this.glowArcPoints = sampleBoundEllipse(el, 96);
    } else {
      this.glowArcPoints = predictTrajectoryPoints(this.probePos, this.probeVel, this.mission.mu, this.mission.planetRadius, 80, 0.06).points;
    }

    soundManager.play('shutter_snap');
    soundManager.play('transfer_chime');
    try {
      navigator.vibrate?.(18);
    } catch {
      // ignore unsupported haptics
    }

    // Celebratory star burst particles around moon
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const spd = 35 + Math.random() * 65;
      this.particles.push({
        x: moon.x,
        y: moon.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.65 + Math.random() * 0.35,
        maxLife: 1.0,
        size: 2.5 + Math.random() * 2.5,
        color: i % 2 === 0 ? 0x34d399 : 0xfde68a,
      });
    }

    // Floating in-world photo banner
    const banner = this.add
      .text(moon.x, moon.y - moon.radius - 18, `★ ${moon.name.toUpperCase()} CAPTURED!`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#A7F3D0',
        stroke: '#070B1E',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.tweens.add({
      targets: banner,
      y: banner.y - 36,
      alpha: 0,
      duration: 1400,
      ease: 'Cubic.easeOut',
      onComplete: () => banner.destroy(),
    });

    this.emitTelemetry();

    // Check if all moons are now photographed
    if (this.moons.every((m) => m.photographed)) {
      this.missionCompletePending = true;
      this.missionCompleteTimer = 1.05;
    }
  }

  private finalizeMissionComplete(): void {
    this.mode = 'debrief';
    const fuelPct = (this.fuel / Math.max(this.maxFuel, 1)) * 100;
    const fuelBonus = Math.round(fuelPct * 4);
    const scoreEarned = 500 + fuelBonus;
    const creditsEarned = this.mission.rewardCredits + Math.round(fuelPct * 0.8);

    this.score += scoreEarned;
    this.save.credits += creditsEarned;
    this.save.highScore = Math.max(this.save.highScore, this.score);
    this.save.unlockedMission = Math.max(this.save.unlockedMission, Math.min(MISSIONS.length - 1, this.missionIndex + 1));
    void persistSaveData(this.save);

    soundManager.play('mission_complete');
    gameEvents.emit('save:updated', this.save);
    gameEvents.emit('mission:complete', {
      missionIndex: this.missionIndex,
      missionTitle: this.mission.title,
      fuelRemainingPct: fuelPct,
      creditsEarned,
      scoreEarned,
      totalScore: this.score,
      save: this.save,
      isFinalMission: this.missionIndex === MISSIONS.length - 1,
    });
    this.syncWindowState();
  }

  private triggerMissionFailed(title: string, reason: string): void {
    this.mode = 'gameover';
    soundManager.play('mission_fail');
    gameEvents.emit('mission:failed', { title, reason });
    this.syncWindowState();
  }

  private spawnFlareStreaks(): void {
    this.flareStreaks = [];
    const perpX = -this.flareDir.y;
    const perpY = this.flareDir.x;
    for (let i = 0; i < 28; i++) {
      const lateral = (Math.random() - 0.5) * 780;
      const along = -480 - Math.random() * 340;
      this.flareStreaks.push({
        x: this.flareDir.x * along + perpX * lateral,
        y: this.flareDir.y * along + perpY * lateral,
        speed: 420 + Math.random() * 260,
        length: 55 + Math.random() * 70,
        alpha: 0.35 + Math.random() * 0.45,
      });
    }
  }

  private updateFlareStreaks(dt: number): void {
    const perpX = -this.flareDir.y;
    const perpY = this.flareDir.x;
    for (const s of this.flareStreaks) {
      s.x += this.flareDir.x * s.speed * dt;
      s.y += this.flareDir.y * s.speed * dt;
      const proj = s.x * this.flareDir.x + s.y * this.flareDir.y;
      if (proj > 520) {
        const lateral = (Math.random() - 0.5) * 780;
        s.x = this.flareDir.x * -500 + perpX * lateral;
        s.y = this.flareDir.y * -500 + perpY * lateral;
      }
    }
  }

  private renderScene(): void {
    const el = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);

    // 1. Render Kepler's 2nd Law Shaded Equal-Area Wedges
    this.wedgeGfx.clear();
    const allWedges: Array<{ points: Vec2[]; colorIndex: number; alpha: number }> = this.wedges.map((w, idx) => ({
      points: w.points,
      colorIndex: w.colorIndex,
      alpha: 0.08 + ((idx + 1) / Math.max(this.wedges.length, 1)) * 0.14,
    }));
    if (this.currentWedgePoints.length >= 2) {
      allWedges.push({
        points: [...this.currentWedgePoints, this.probePos],
        colorIndex: this.wedgeColorToggle % 2,
        alpha: 0.24,
      });
    }

    for (const w of allWedges) {
      if (w.points.length < 2) continue;
      const color = w.colorIndex === 0 ? 0x22d3ee : 0xfbbf24;
      this.wedgeGfx.fillStyle(color, w.alpha);
      this.wedgeGfx.beginPath();
      this.wedgeGfx.moveTo(0, 0);
      for (const pt of w.points) {
        this.wedgeGfx.lineTo(pt.x, pt.y);
      }
      this.wedgeGfx.closePath();
      this.wedgeGfx.fillPath();

      // Subtle radial spoke edge
      this.wedgeGfx.lineStyle(1, color, w.alpha * 1.6);
      const first = w.points[0];
      this.wedgeGfx.beginPath();
      this.wedgeGfx.moveTo(0, 0);
      this.wedgeGfx.lineTo(first.x, first.y);
      this.wedgeGfx.strokePath();
    }

    // 2. Render Orbits, Moon Reference Rings, Predicted Trajectory, and Apsides
    this.orbitGfx.clear();

    // Subtle planet atmospheric outer halo
    const haloColor =
      this.mission.planetKey === 'planet_gold'
        ? 0xfbbf24
        : this.mission.planetKey === 'planet_violet'
        ? 0xa855f7
        : 0x38d9f5;
    this.orbitGfx.fillStyle(haloColor, 0.12);
    this.orbitGfx.fillCircle(0, 0, this.mission.planetRadius + 15);
    this.orbitGfx.lineStyle(1.5, haloColor, 0.42);
    this.orbitGfx.strokeCircle(0, 0, this.mission.planetRadius + 7);

    // Moon Keplerian reference orbits & capture rings
    const captureMult = this.getCaptureRadiusMultiplier();
    const pulse = 0.5 + 0.5 * Math.sin(this.time.now * 0.005);
    for (let i = 0; i < this.moons.length; i++) {
      const m = this.moons[i];
      const ringColor = m.photographed ? 0x34d399 : 0x60a5fa;
      this.orbitGfx.lineStyle(1.2, ringColor, m.photographed ? 0.25 : 0.34);
      this.orbitGfx.strokeCircle(0, 0, m.orbitRadius);

      // Update moon sprite & label position
      this.moonSprites[i].setPosition(m.x, m.y);
      this.moonLabels[i].setPosition(m.x, m.y + m.radius + 14);
      this.moonLabels[i].setColor(m.photographed ? '#6EE7B7' : '#EBF4FF');

      // Photography capture window ring
      const effCap = m.captureRadius * captureMult;
      if (!m.photographed) {
        this.orbitGfx.lineStyle(1.8, 0xfbbf24, 0.45 + pulse * 0.35);
        this.orbitGfx.strokeCircle(m.x, m.y, effCap);
        this.orbitGfx.fillStyle(0xfbbf24, 0.06 + pulse * 0.04);
        this.orbitGfx.fillCircle(m.x, m.y, effCap);
      } else {
        this.orbitGfx.lineStyle(1.5, 0x34d399, 0.55);
        this.orbitGfx.strokeCircle(m.x, m.y, m.radius + 8);
      }

      if (m.flashAlpha > 0) {
        this.orbitGfx.lineStyle(3, 0xffffff, m.flashAlpha);
        this.orbitGfx.strokeCircle(m.x, m.y, effCap * (1.25 - m.flashAlpha * 0.25));
      }
    }

    // Current probe orbital trajectory (luminous cyan)
    this.drawTrajectory(el, this.probePos, this.probeVel, 0x38d9f5, 2.2, 0.82, false);

    // Probe wake trail
    if (this.probeTrail.length > 2) {
      for (let i = 1; i < this.probeTrail.length; i++) {
        const a = (i / this.probeTrail.length) * 0.65;
        this.orbitGfx.lineStyle(2.5, 0x7cebff, a);
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(this.probeTrail[i - 1].x, this.probeTrail[i - 1].y);
        this.orbitGfx.lineTo(this.probeTrail[i].x, this.probeTrail[i].y);
        this.orbitGfx.strokePath();
      }
    }

    // Apsides markers (Pe / Ap) for current bound orbit (hidden on title overlay)
    if (this.mode === 'playing' && el.isBound && el.eccentricity > 0.03) {
      const peX = Math.cos(el.argPeriapsis) * el.periapsis;
      const peY = Math.sin(el.argPeriapsis) * el.periapsis;
      const apX = -Math.cos(el.argPeriapsis) * el.apoapsis;
      const apY = -Math.sin(el.argPeriapsis) * el.apoapsis;

      this.orbitGfx.fillStyle(0x38d9f5, 1);
      this.orbitGfx.fillCircle(peX, peY, 4.5);
      this.peLabel.setPosition(peX, peY - 4).setText(`Pe ${Math.round(el.periapsis)}`).setVisible(true);

      if (el.apoapsis < 560) {
        this.orbitGfx.fillStyle(0xfbbf24, 1);
        this.orbitGfx.fillCircle(apX, apY, 4.5);
        this.apLabel.setPosition(apX, apY - 4).setText(`Ap ${Math.round(el.apoapsis)}`).setVisible(true);
      } else {
        this.apLabel.setVisible(false);
      }
    } else {
      this.peLabel.setVisible(false);
      this.apLabel.setVisible(false);
    }

    // 3. Predicted Post-Burn Trajectory (Drag Aiming OR Hover Quick-Burn Preview)
    let previewDv: Vec2 | null = null;
    if (this.isDragging && Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y) >= 5) {
      previewDv = this.dragDeltaV;
    } else if (this.hoverQuickBurn && this.mode === 'playing') {
      previewDv = this.computeQuickBurnVector(this.hoverQuickBurn);
    } else if (Math.hypot(this.dragDeltaV.x, this.dragDeltaV.y) >= 5) {
      previewDv = this.dragDeltaV;
    }

    if (previewDv) {
      const dvMag = Math.hypot(previewDv.x, previewDv.y);
      const cost = this.getBurnFuelCost(dvMag);
      const ratio = cost > this.fuel ? this.fuel / Math.max(cost, 1e-3) : 1;
      const postVel = {
        x: this.probeVel.x + previewDv.x * ratio,
        y: this.probeVel.y + previewDv.y * ratio,
      };
      const postEl = computeOrbitalElements(this.probePos, postVel, this.mission.mu);
      this.drawTrajectory(postEl, this.probePos, postVel, 0xfbbf24, 2.4, 0.92, true);

      // Luminous burn vector arrow from probe
      const arrowLen = Math.min(110, dvMag * 1.45);
      const ax = this.probePos.x + (previewDv.x / dvMag) * arrowLen;
      const ay = this.probePos.y + (previewDv.y / dvMag) * arrowLen;
      this.orbitGfx.lineStyle(3, 0xfde68a, 0.95);
      this.orbitGfx.beginPath();
      this.orbitGfx.moveTo(this.probePos.x, this.probePos.y);
      this.orbitGfx.lineTo(ax, ay);
      this.orbitGfx.strokePath();
      this.orbitGfx.fillStyle(0xfbbf24, 1);
      this.orbitGfx.fillCircle(ax, ay, 5);

      const fuelPctCost = ((cost * ratio) / Math.max(this.maxFuel, 1)) * 100;
      const predT = postEl.isBound ? `T ${postEl.period.toFixed(1)}s` : 'ESCAPE';
      this.dragInfoLabel
        .setPosition(ax, ay - 10)
        .setText(`Δv ${Math.round(dvMag * ratio)} • -${fuelPctCost.toFixed(0)}% Fuel • ${predT}`)
        .setVisible(true);
    } else {
      this.dragInfoLabel.setVisible(false);
    }

    // 4. FX Layer: Signature Glowing Arc, Solar Flare Warning/Streaks, Particles
    this.fxGfx.clear();

    // Signature Moment: Glowing arc racing along trajectory during bullet-time
    if (this.bulletTimeTimer > 0 && this.glowArcPoints.length > 4) {
      const total = this.glowArcPoints.length;
      const head = Math.floor(this.glowArcProgress * total);
      const tail = Math.max(0, head - 28);
      for (let i = tail + 1; i < Math.min(head, total); i++) {
        const frac = (i - tail) / Math.max(head - tail, 1);
        this.fxGfx.lineStyle(5 * frac + 1.5, 0xfde68a, frac * 0.95);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(this.glowArcPoints[i - 1].x, this.glowArcPoints[i - 1].y);
        this.fxGfx.lineTo(this.glowArcPoints[i].x, this.glowArcPoints[i].y);
        this.fxGfx.strokePath();
      }
    }

    // Solar Flare visual directional indicator & plasma streaks
    if (this.flarePhase === 'warning') {
      const p = 0.5 + 0.5 * Math.sin(this.time.now * 0.015);
      const originX = -this.flareDir.x * 340;
      const originY = -this.flareDir.y * 340;
      const tipX = -this.flareDir.x * 265;
      const tipY = -this.flareDir.y * 265;
      this.fxGfx.lineStyle(4, 0xfb7185, 0.55 + p * 0.45);
      this.fxGfx.beginPath();
      this.fxGfx.moveTo(originX, originY);
      this.fxGfx.lineTo(tipX, tipY);
      this.fxGfx.strokePath();
      this.fxGfx.fillStyle(0xfb7185, 0.85);
      this.fxGfx.fillCircle(tipX, tipY, 7);
    } else if (this.flarePhase === 'active') {
      for (const s of this.flareStreaks) {
        this.fxGfx.lineStyle(2.4, 0xfb923c, s.alpha);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(s.x, s.y);
        this.fxGfx.lineTo(s.x - this.flareDir.x * s.length, s.y - this.flareDir.y * s.length);
        this.fxGfx.strokePath();
      }
    }

    // Particles
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, a);
      this.fxGfx.fillCircle(p.x, p.y, p.size * a + 0.6);
    }

    // Probe position & heading
    this.probeSprite.setPosition(this.probePos.x, this.probePos.y);
    if (previewDv && Math.hypot(previewDv.x, previewDv.y) > 4) {
      this.probeSprite.rotation = Math.atan2(previewDv.y, previewDv.x);
    } else {
      this.probeSprite.rotation = Math.atan2(this.probeVel.y, this.probeVel.x);
    }

    // Camera shutter overlay flash
    this.shutterOverlay.setAlpha(this.shutterFlashAlpha);
  }

  private drawTrajectory(
    el: OrbitalElements,
    pos: Vec2,
    vel: Vec2,
    color: number,
    lineWidth: number,
    alpha: number,
    dashed: boolean
  ): void {
    let pts: Vec2[];
    let impacts = false;

    if (el.isBound && el.periapsis > this.mission.planetRadius + 6 && el.apoapsis < 1200) {
      pts = sampleBoundEllipse(el, 112);
    } else {
      const pred = predictTrajectoryPoints(pos, vel, this.mission.mu, this.mission.planetRadius, 120, 0.08);
      pts = pred.points;
      impacts = pred.impactsPlanet;
    }

    if (pts.length < 2) return;
    const strokeColor = impacts ? 0xfb7185 : color;

    if (!dashed) {
      // Soft outer glow + crisp core
      this.orbitGfx.lineStyle(lineWidth + 3.5, strokeColor, alpha * 0.16);
      this.orbitGfx.beginPath();
      this.orbitGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.orbitGfx.lineTo(pts[i].x, pts[i].y);
      this.orbitGfx.strokePath();

      this.orbitGfx.lineStyle(lineWidth, strokeColor, alpha);
      this.orbitGfx.beginPath();
      this.orbitGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) this.orbitGfx.lineTo(pts[i].x, pts[i].y);
      this.orbitGfx.strokePath();
    } else {
      this.orbitGfx.lineStyle(lineWidth, strokeColor, alpha);
      for (let i = 0; i < pts.length - 1; i += 2) {
        this.orbitGfx.beginPath();
        this.orbitGfx.moveTo(pts[i].x, pts[i].y);
        this.orbitGfx.lineTo(pts[i + 1].x, pts[i + 1].y);
        this.orbitGfx.strokePath();
      }
    }
  }

  private emitTelemetry(): void {
    const elements = computeOrbitalElements(this.probePos, this.probeVel, this.mission.mu);
    const quickBurnFuelCostPct = (this.getBurnFuelCost(QUICK_BURN_DV) / Math.max(this.maxFuel, 1)) * 100;

    gameEvents.emit('telemetry:update', {
      screen: this.mode,
      missionIndex: this.missionIndex,
      missionCode: this.mission.code,
      missionTitle: this.mission.title,
      score: this.score,
      fuel: this.fuel,
      maxFuel: this.maxFuel,
      timeWarp: this.userPaused ? 0 : this.timeWarp,
      elements,
      moons: this.moons.map((m) => ({
        id: m.id,
        name: m.name,
        photographed: m.photographed,
      })),
      flarePhase: this.flarePhase,
      flareCountdown: Math.max(0, this.flareCycleTimer),
      quickBurnFuelCostPct,
    });
  }
}
