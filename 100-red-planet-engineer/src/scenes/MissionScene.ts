import Phaser from 'phaser';
import { AudioController } from '../audio';
import { createInitialRoverState, stepRoverPhysics } from '../physics';
import { loadProgress, saveProgress } from '../platform';
import { getTerrainY, STAGES } from '../stages';
import {
  ControlInput,
  MissionSnapshot,
  RoverPhysicsState,
  RoverUpgrades,
  ScreenState,
} from '../types';
import { CommandDeckUI } from '../ui';

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

export class MissionScene extends Phaser.Scene {
  public screen: ScreenState = 'title';
  public stageIndex = 0;
  public score = 0;
  public bestScore = 0;
  public failReason = '';
  public upgrades: RoverUpgrades = {
    capacitorTier: 0,
    thermalInsulation: false,
    torqueGearbox: false,
  };
  public roverState!: RoverPhysicsState;

  private audio = new AudioController();
  private ui!: CommandDeckUI;
  private isPaused = false;

  // Input state
  private uiThrottle = 0;
  private uiTilt = 0;
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    g: Phaser.Input.Keyboard.Key;
    h: Phaser.Input.Keyboard.Key;
    f: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
  };
  private prevGamepadButtons: boolean[] = [];

  // Parallax & World Display Objects
  private skyTile!: Phaser.GameObjects.TileSprite;
  private farCliffsTile!: Phaser.GameObjects.TileSprite;
  private midCanyonTile!: Phaser.GameObjects.TileSprite;
  private skyFxGfx!: Phaser.GameObjects.Graphics;
  private sunGlowSprite!: Phaser.GameObjects.Image;
  private terrainChunks: Phaser.GameObjects.Image[] = [];
  private boulderSprites: Phaser.GameObjects.Image[] = [];
  private sampleRockSprite!: Phaser.GameObjects.Image;
  private sampleBeaconGfx!: Phaser.GameObjects.Graphics;

  // Articulated Rover Display Objects
  private suspensionGfx!: Phaser.GameObjects.Graphics;
  private chassisSprite!: Phaser.GameObjects.Image;
  private wheelSprites: Phaser.GameObjects.Image[] = [];
  private laserGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private dustParticles: DustParticle[] = [];

  // Stage-specific bay upgrade selection state
  private bayUpgradePickMade = false;
  private hudThrottleAccum = 0;

  constructor() {
    super({ key: 'MissionScene' });
  }

  public preload(): void {
    this.load.image('mars_sky', 'assets/backgrounds/mars_sky.png');
    this.load.image('mars_far_cliffs', 'assets/backgrounds/mars_far_cliffs.png');
    this.load.image('mars_mid_canyon', 'assets/backgrounds/mars_mid_canyon.png');
    this.load.image('mars_regolith_tile', 'assets/backgrounds/mars_regolith_tile.png');
    this.load.image('rover_chassis', 'assets/sprites/rover_chassis.png');
    this.load.image('rover_wheel', 'assets/sprites/rover_wheel.png');
    this.load.image('boulder_1', 'assets/sprites/boulder_1.png');
    this.load.image('sample_rock', 'assets/sprites/sample_rock.png');
  }

  public create(): void {
    this.screen = 'title';
    this.stageIndex = 0;
    this.score = 0;
    this.failReason = '';
    this.isPaused = false;
    this.upgrades = {
      capacitorTier: 0,
      thermalInsulation: false,
      torqueGearbox: false,
    };

    loadProgress().then((p) => {
      this.bestScore = p.bestScore;
    });

    // Parallax backdrop layers (fixed to camera with scrollFactor 0, scrolled via tilePositionX)
    const w = this.scale.width;
    const h = this.scale.height;

    this.skyTile = this.add.tileSprite(0, 0, w, h, 'mars_sky').setOrigin(0, 0).setScrollFactor(0).setDepth(0);
    this.skyFxGfx = this.add.graphics().setScrollFactor(0).setDepth(1);
    if (!this.textures.exists('sun_glow')) {
      const sunTex = this.textures.createCanvas('sun_glow', 256, 256);
      if (sunTex) {
        const ctx = sunTex.getContext();
        const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
        grad.addColorStop(0, 'rgba(255, 250, 230, 1)');
        grad.addColorStop(0.14, 'rgba(255, 230, 175, 0.85)');
        grad.addColorStop(0.38, 'rgba(255, 185, 110, 0.28)');
        grad.addColorStop(0.7, 'rgba(235, 125, 65, 0.08)');
        grad.addColorStop(1, 'rgba(235, 125, 65, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        sunTex.refresh();
      }
    }
    this.sunGlowSprite = this.add
      .image(w * 0.72, h * 0.2, 'sun_glow')
      .setScrollFactor(0)
      .setDepth(1.5)
      .setBlendMode(Phaser.BlendModes.ADD);
    this.farCliffsTile = this.add
      .tileSprite(0, 0, w, h, 'mars_far_cliffs')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(2);
    this.midCanyonTile = this.add
      .tileSprite(0, 0, w, h, 'mars_mid_canyon')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(3);

    this.sampleBeaconGfx = this.add.graphics().setDepth(11);
    this.suspensionGfx = this.add.graphics().setDepth(14);
    this.chassisSprite = this.add.image(0, 0, 'rover_chassis').setDepth(15).setScale(0.32);
    // Align chassis origin near bottom-center of its body box (parts: body x0:122..446, y0:152..252)
    this.chassisSprite.setOrigin(0.55, 0.82);

    this.wheelSprites = [0, 1, 2].map(() =>
      this.add.image(0, 0, 'rover_wheel').setDepth(16).setScale(0.145)
    );

    this.laserGfx = this.add.graphics().setDepth(18);
    this.particleGfx = this.add.graphics().setDepth(19);

    this.setupKeyboard();
    this.setupUI();
    this.loadStage(0);
    this.layoutViewport(w, h);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.keys = {
      left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
      g: kb.addKey(Phaser.Input.Keyboard.KeyCodes.G),
      h: kb.addKey(Phaser.Input.Keyboard.KeyCodes.H),
      f: kb.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
    };

    kb.on('keydown-SHIFT', () => this.toggleGear());
    kb.on('keydown-G', () => this.toggleGear());
    kb.on('keydown-H', () => this.toggleHeater());
    kb.on('keydown-F', () => this.toggleScan());
    kb.on('keydown-M', () => this.toggleMute());
    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title') this.startMission();
    });
    kb.on('keydown-SPACE', () => {
      if (this.screen === 'title') this.startMission();
    });
  }

  private setupUI(): void {
    this.ui = new CommandDeckUI({
      onStartMission: () => this.startMission(),
      onThrottleChange: (dir) => {
        this.audio.unlock();
        this.uiThrottle = dir;
      },
      onTiltChange: (dir) => {
        this.audio.unlock();
        this.uiTilt = dir;
      },
      onToggleGear: () => this.toggleGear(),
      onToggleHeater: () => this.toggleHeater(),
      onToggleScan: () => this.toggleScan(),
      onOpticsChange: (mirrorDeg, focalPct) => {
        if (this.roverState && this.roverState.optics.active) {
          this.roverState.optics.mirrorDeg = mirrorDeg;
          this.roverState.optics.focalPct = focalPct;
        }
      },
      onToggleMute: () => this.toggleMute(),
      onSelectUpgrade: (id) => this.handleSelectUpgrade(id),
      onDeployNextStage: () => this.deployNextStage(),
      onRetryStage: () => this.retryCurrentStage(),
      onRestartAll: () => this.restartFullMission(),
    });
    this.ui.setScreen('title');
  }

  public startMission(): void {
    this.audio.unlock();
    this.audio.play('ui', 0.6);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
  }

  public jumpToStage(idx: number): void {
    const clamped = Math.max(0, Math.min(STAGES.length - 1, idx));
    this.loadStage(clamped);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
  }

  private toggleGear(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    this.roverState.gear = this.roverState.gear === 'high' ? 'low' : 'high';
    this.audio.play('gear', 0.55);
  }

  private toggleHeater(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    if (this.roverState.thermalFaultActive) {
      this.audio.play('warn', 0.5);
      return;
    }
    this.roverState.heaterOn = !this.roverState.heaterOn;
    this.audio.play('ui', 0.5);
  }

  private toggleScan(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlock();
    if (!this.roverState.nearSampleRock && !this.roverState.optics.active) return;
    this.roverState.optics.active = !this.roverState.optics.active;
    if (this.roverState.optics.active) {
      this.roverState.vx = 0;
      this.ui.syncOpticsSliders(this.roverState.optics.mirrorDeg, this.roverState.optics.focalPct);
      this.audio.play('scan_lock', 0.5);
    } else {
      this.audio.play('ui', 0.45);
    }
  }

  private toggleMute(): void {
    this.audio.unlock();
    const m = this.audio.toggleMute();
    this.ui.setMutedLabel(m);
  }

  private handleSelectUpgrade(id: 'capacitor' | 'insulation' | 'gearbox'): void {
    this.audio.unlock();
    this.audio.play('ui', 0.55);
    if (id === 'capacitor') {
      const targetTier = Math.min(2, this.stageIndex + 1);
      this.upgrades.capacitorTier =
        this.upgrades.capacitorTier >= targetTier ? Math.max(0, targetTier - 1) : targetTier;
    } else if (id === 'insulation') {
      this.upgrades.thermalInsulation = !this.upgrades.thermalInsulation;
    } else if (id === 'gearbox') {
      this.upgrades.torqueGearbox = !this.upgrades.torqueGearbox;
    }
    this.bayUpgradePickMade = true;
    // Preview updated mass/capacity immediately in bay stats
    this.roverState.massKg = 180 + this.upgrades.capacitorTier * 35;
    this.roverState.maxEnergyWh = 120 + this.upgrades.capacitorTier * 65;
    this.ui.showEngineeringBay(this.stageIndex, this.score, this.roverState, this.upgrades);
  }

  private deployNextStage(): void {
    this.audio.unlock();
    this.audio.play('gear', 0.6);
    const nextIdx = this.stageIndex + 1;
    if (nextIdx >= STAGES.length) {
      this.screen = 'victory';
      this.ui.setScreen('victory');
      return;
    }
    this.loadStage(nextIdx);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
  }

  private retryCurrentStage(): void {
    this.audio.unlock();
    this.audio.play('ui', 0.55);
    this.loadStage(this.stageIndex);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
  }

  private restartFullMission(): void {
    this.audio.unlock();
    this.audio.play('ui', 0.55);
    this.score = 0;
    this.upgrades = {
      capacitorTier: 0,
      thermalInsulation: false,
      torqueGearbox: false,
    };
    this.loadStage(0);
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
  }

  private loadStage(stageIdx: number): void {
    this.stageIndex = stageIdx;
    const stage = STAGES[stageIdx];
    this.roverState = createInitialRoverState(stage, this.upgrades);
    this.failReason = '';
    this.dustParticles = [];
    this.bayUpgradePickMade = false;

    // Destroy old terrain chunks and boulders
    for (const c of this.terrainChunks) c.destroy();
    this.terrainChunks = [];
    for (const b of this.boulderSprites) b.destroy();
    this.boulderSprites = [];
    if (this.sampleRockSprite) this.sampleRockSprite.destroy();

    this.buildTexturedTerrain(stage.id, stage.lengthPx);

    // Place boulder obstacles grounded on the Martian terrain curve
    for (const b of stage.boulders) {
      const by = getTerrainY(stage.id, b.x);
      const sp = this.add
        .image(b.x, by + 10, 'boulder_1')
        .setOrigin(0.5, 0.92)
        .setScale(b.scale)
        .setDepth(12);
      this.boulderSprites.push(sp);
    }

    // Place Target Sample Rock at the end of the stage
    const rockY = getTerrainY(stage.id, stage.sampleRockX);
    this.sampleRockSprite = this.add
      .image(stage.sampleRockX, rockY + 8, 'sample_rock')
      .setOrigin(0.5, 0.94)
      .setScale(0.42)
      .setDepth(12);

    this.cameras.main.setBounds(0, -320, stage.lengthPx + 240, 1280);
    this.cameras.main.centerOn(this.roverState.x + 120, this.roverState.y - 80);
    this.syncRoverVisuals();
  }

  /**
   * Renders the continuous procedural Martian slope terrain into 1024x1024 power-of-two
   * textured CanvasTextures filled with our seamless mars_regolith_tile raster art,
   * topped with a warm sunlit canyon rim highlight.
   */
  private buildTexturedTerrain(stageId: number, lengthPx: number): void {
    const chunkW = 1024;
    const chunkH = 1024;
    const topY = -120;
    const numChunks = Math.ceil((lengthPx + 400) / chunkW);

    const regolithTex = this.textures.get('mars_regolith_tile');
    const regolithImg = regolithTex.getSourceImage() as HTMLImageElement | HTMLCanvasElement;

    for (let i = 0; i < numChunks; i++) {
      const key = `terrain_stg${stageId}_c${i}`;
      if (this.textures.exists(key)) {
        this.textures.remove(key);
      }
      const canvasTex = this.textures.createCanvas(key, chunkW, chunkH);
      if (!canvasTex) continue;
      const ctx = canvasTex.getContext();
      const startX = i * chunkW;

      ctx.clearRect(0, 0, chunkW, chunkH);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, chunkH);
      for (let lx = 0; lx <= chunkW; lx += 8) {
        const wy = getTerrainY(stageId, startX + lx);
        ctx.lineTo(lx, wy - topY);
      }
      ctx.lineTo(chunkW, chunkH);
      ctx.closePath();

      // Fill with seamless regolith raster texture
      const pat = ctx.createPattern(regolithImg, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fill();
      } else {
        ctx.fillStyle = '#8b3e22';
        ctx.fill();
      }

      // Add subtle subsurface depth gradient for 2.5D canyon richness
      const depthGrad = ctx.createLinearGradient(0, 420, 0, chunkH);
      depthGrad.addColorStop(0, 'rgba(20, 12, 24, 0)');
      depthGrad.addColorStop(1, 'rgba(10, 8, 18, 0.72)');
      ctx.fillStyle = depthGrad;
      ctx.fill();
      ctx.restore();

      // Crisp sunlit terracotta rim edge along the walkable Martian surface
      ctx.beginPath();
      for (let lx = 0; lx <= chunkW; lx += 8) {
        const wy = getTerrainY(stageId, startX + lx) - topY;
        if (lx === 0) ctx.moveTo(lx, wy);
        else ctx.lineTo(lx, wy);
      }
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#e58e54';
      ctx.stroke();

      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 214, 165, 0.65)';
      ctx.stroke();

      canvasTex.refresh();
      const img = this.add
        .image(startX, topY, key)
        .setOrigin(0, 0)
        .setDepth(10);
      this.terrainChunks.push(img);
    }
  }

  private layoutViewport(w: number, h: number): void {
    if (!this.skyTile) return;
    // Responsive camera zoom so the rover, slope, and sky frame nicely on desktop and landscape phones
    const zoom = Phaser.Math.Clamp(h / 660, 0.62, 1.18);
    this.cameras.main.setZoom(zoom);

    // Account for camera zoom on scrollFactor(0) layers so sky & cliffs always fill 100% edge-to-edge
    const viewW = w / zoom;
    const viewH = h / zoom;
    const left = (w - viewW) * 0.5;
    const top = (h - viewH) * 0.5;

    const skyScale = Math.max(viewH / 1024, viewW / 2048);
    this.skyTile.setPosition(left, top).setSize(viewW, viewH).setTileScale(skyScale, skyScale);

    const cliffScale = Math.max(viewH / 1024, 0.45);
    this.farCliffsTile
      .setPosition(left, top + viewH - 1024 * cliffScale * 1.0)
      .setSize(viewW, 1024 * cliffScale)
      .setTileScale(cliffScale, cliffScale);

    const midScale = Math.max(viewH / 1024, 0.48);
    this.midCanyonTile
      .setPosition(left, top + viewH - 1024 * midScale * 0.94)
      .setSize(viewW, 1024 * midScale)
      .setTileScale(midScale, midScale);
  }

  public setPaused(p: boolean): void {
    this.isPaused = p;
  }

  private gatherInput(): ControlInput {
    let throttle = this.uiThrottle;
    let tiltDir = this.uiTilt;

    if (this.keys) {
      if (this.keys.right.isDown || this.keys.d.isDown) throttle = 1;
      else if (this.keys.left.isDown || this.keys.a.isDown) throttle = -1;

      if (this.keys.e.isDown) tiltDir = 1;
      else if (this.keys.q.isDown) tiltDir = -1;
    }

    // Hardware gamepad polling
    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const ax0 = pad.axes[0] ?? 0;
        if (Math.abs(ax0) > 0.25) throttle = Math.sign(ax0);
        const ax3 = pad.axes[3] ?? 0;
        if (Math.abs(ax3) > 0.3) tiltDir = -Math.sign(ax3);

        const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
        const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

        if (justPressed(0)) {
          if (this.screen === 'title') this.startMission();
          else this.toggleScan();
        }
        if (justPressed(1)) this.toggleHeater();
        if (justPressed(2) || justPressed(4) || justPressed(5)) this.toggleGear();
        this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
      }
    } catch {
      // Ignore gamepad errors
    }

    return { throttle, tiltDir };
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused) return;
    const stage = STAGES[this.stageIndex];

    if (this.screen === 'title') {
      // Gentle living Martian atmosphere on title screen
      this.roverState.stageElapsed += dt;
      this.roverState.timeOfDay = (this.roverState.timeOfDay + 0.002 * dt) % 1;
      this.updateAtmosphereAndParticles(dt, stage);
      this.renderLightingAndSun(stage);
      return;
    }

    if (this.screen !== 'playing') return;

    const input = this.gatherInput();
    const events = stepRoverPhysics(this.roverState, stage, this.upgrades, input, dt);

    if (events.boulderBump) {
      this.audio.play('bump', 0.65);
      this.cameras.main.shake(180, 0.006);
    }
    if (events.thermalFaultTriggered) {
      this.audio.play('warn', 0.7);
      this.cameras.main.flash(260, 255, 80, 50, false);
    }
    if (events.thermalFaultCleared) {
      this.audio.play('success', 0.65);
      this.cameras.main.flash(240, 80, 235, 255, false);
    }
    if (this.roverState.coreTempC <= -32 || this.roverState.energyWh / this.roverState.maxEnergyWh <= 0.16) {
      this.audio.play('warn', 0.45);
    }

    if (events.scanCompleted) {
      this.audio.play('success', 0.75);
      const stageBonus =
        500 +
        Math.round((this.roverState.energyWh / this.roverState.maxEnergyWh) * 300) +
        Math.max(0, Math.round((this.roverState.coreTempC + 50) * 4));
      this.score += stageBonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        saveProgress({ bestScore: this.bestScore, highestStage: this.stageIndex + 1 });
      }
      this.audio.updateMotor(0, false, false);

      if (this.stageIndex < STAGES.length - 1) {
        this.screen = 'bay';
        this.ui.setScreen('bay');
        this.ui.showEngineeringBay(this.stageIndex, this.score, this.roverState, this.upgrades);
      } else {
        this.screen = 'victory';
        this.ui.setScreen('victory');
        this.ui.showEndScreen(true, this.score, this.stageIndex, '', this.upgrades);
      }
      return;
    }

    if (events.failReason) {
      this.failReason = events.failReason;
      this.audio.play('warn', 0.75);
      this.audio.updateMotor(0, false, false);
      this.screen = 'gameover';
      this.ui.setScreen('gameover');
      this.ui.showEndScreen(false, this.score, this.stageIndex, this.failReason, this.upgrades);
      return;
    }

    this.audio.updateMotor(Math.abs(this.roverState.vx), this.roverState.gear === 'low', true);
    this.syncRoverVisuals();
    this.updateAtmosphereAndParticles(dt, stage);
    this.renderLightingAndSun(stage);
    this.renderLaserAndBeacon(stage);

    // Smooth camera tracking with forward lead
    const targetCamX = this.roverState.x + 115;
    const targetCamY = this.roverState.y - 75;
    const cam = this.cameras.main;
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetCamX - cam.width / 2, Math.min(1, dt * 6));
    cam.scrollY = Phaser.Math.Linear(cam.scrollY, targetCamY - cam.height / 2, Math.min(1, dt * 5));

    // Parallax scrolling synchronized to camera
    this.skyTile.tilePositionX = cam.scrollX * 0.04;
    this.farCliffsTile.tilePositionX = cam.scrollX * 0.16;
    this.midCanyonTile.tilePositionX = cam.scrollX * 0.38;

    this.hudThrottleAccum += dt;
    if (this.hudThrottleAccum >= 0.05) {
      this.hudThrottleAccum = 0;
      this.ui.updateHud(this.roverState, stage);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private syncRoverVisuals(): void {
    const st = this.roverState;
    const stageId = this.stageIndex;

    // 3 articulated wheels conforming to the terrain heightfield
    const wheelOffsets = [-42, 0, 42];
    const wheelPositions: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < 3; i++) {
      const wx = st.x + wheelOffsets[i];
      const wy = getTerrainY(stageId, wx) - 16;
      wheelPositions.push({ x: wx, y: wy });
      this.wheelSprites[i].setPosition(wx, wy).setRotation(st.wheelAngle);
    }

    // Chassis pitch = terrain slope + emergency chassis tilt
    // In Phaser, positive rotation is clockwise (nose down). Uphill slopeRad > 0 is nose up (-rotation).
    const pitchRad = -(st.slopeRad + (st.tiltDeg * Math.PI) / 180);
    const bodyX = st.x;
    const bodyY = (wheelPositions[0].y + wheelPositions[2].y) * 0.5 - 18;
    this.chassisSprite.setPosition(bodyX, bodyY).setRotation(pitchRad);

    // Draw titanium rocker-bogie suspension struts + subtle ground shadow + heater/solar status glow
    const g = this.suspensionGfx;
    g.clear();

    // Soft ground shadow
    g.fillStyle(0x09060d, 0.45);
    g.fillEllipse(st.x, st.y + 4, 128, 16);

    // Rocker-bogie struts connecting chassis hub to each wheel
    g.lineStyle(4, 0x7c8ea0, 1);
    const hubX = bodyX + Math.sin(pitchRad) * 8;
    const hubY = bodyY - Math.cos(pitchRad) * 2;
    for (const wp of wheelPositions) {
      g.beginPath();
      g.moveTo(hubX, hubY);
      g.lineTo(wp.x, wp.y);
      g.strokePath();
    }
    g.lineStyle(2, 0xd8e8f5, 0.8);
    g.beginPath();
    g.moveTo(wheelPositions[0].x, wheelPositions[0].y);
    g.lineTo(hubX, hubY - 4);
    g.lineTo(wheelPositions[2].x, wheelPositions[2].y);
    g.strokePath();

    // Heater thermal glow under chassis when ON
    if (st.heaterOn && !st.thermalFaultActive) {
      g.fillStyle(0xff8c2b, 0.45);
      g.fillCircle(bodyX - 8, bodyY - 8, 18);
    }
  }

  private renderLightingAndSun(stage: (typeof STAGES)[number]): void {
    const st = this.roverState;
    const w = this.scale.width;
    const h = this.scale.height;
    const zoom = this.cameras.main.zoom || 1;
    const viewW = w / zoom;
    const viewH = h / zoom;
    const left = (w - viewW) * 0.5;
    const top = (h - viewH) * 0.5;

    // Tint sky & parallax layers dynamically for day, dusk, freezing indigo night, and dust storm
    const nightFactor = 1 - st.sunIntensity;
    const r = Math.round(Phaser.Math.Linear(255, 88, nightFactor));
    const g = Math.round(Phaser.Math.Linear(232 - st.dustLevel * 40, 108, nightFactor));
    const b = Math.round(Phaser.Math.Linear(220 - st.dustLevel * 75, 165, nightFactor));
    const skyTint = Phaser.Display.Color.GetColor(r, g, b);

    this.skyTile.setTint(skyTint);
    this.farCliffsTile.setTint(skyTint);
    this.midCanyonTile.setTint(skyTint);
    for (const chunk of this.terrainChunks) chunk.setTint(skyTint);

    // Draw Sun disc + directional light shafts (crucial visual cue for Stage 2 Emergency Chassis Tilt!)
    const fx = this.skyFxGfx;
    fx.clear();

    if (st.sunIntensity > 0.05) {
      const sunNormElev = Phaser.Math.Clamp(st.sunElevDeg / 90, 0.05, 1);
      const sunX = left + (st.thermalFaultActive ? viewW * 0.86 : viewW * (0.85 - st.timeOfDay * 0.7));
      const sunY = top + viewH * (0.58 - sunNormElev * 0.46);

      this.sunGlowSprite
        .setVisible(true)
        .setPosition(sunX, sunY)
        .setScale(0.95 + st.sunIntensity * 0.45)
        .setAlpha(0.85 * st.sunIntensity);

      // Visible angled morning sunlight rays during Stage 2 thermal fault
      if (st.thermalFaultActive) {
        fx.fillStyle(0xffd67a, 0.14);
        for (let i = 0; i < 4; i++) {
          const offset = i * 75;
          fx.beginPath();
          fx.moveTo(sunX, sunY);
          fx.lineTo(left + viewW * 0.16 + offset, top + viewH);
          fx.lineTo(left + viewW * 0.32 + offset, top + viewH);
          fx.closePath();
          fx.fillPath();
        }
      }
    } else {
      this.sunGlowSprite.setVisible(false);
    }

    // Atmospheric dust haze overlay
    if (st.dustLevel > 0.2) {
      fx.fillStyle(0xd97336, (st.dustLevel - 0.15) * 0.24);
      fx.fillRect(left, top, viewW, viewH);
    }

    // Freezing night vignette
    if (st.coreTempC < -18) {
      const frostAlpha = Phaser.Math.Clamp((-st.coreTempC - 18) / 40, 0, 0.35);
      fx.lineStyle(18 / zoom, 0x56d8ff, frostAlpha);
      fx.strokeRect(left, top, viewW, viewH);
    }
  }

  private renderLaserAndBeacon(stage: (typeof STAGES)[number]): void {
    const st = this.roverState;
    const bg = this.sampleBeaconGfx;
    bg.clear();

    // Pulsing holographic target ring over the Sample Rock
    const rockY = getTerrainY(stage.id, stage.sampleRockX) - 34;
    const pulse = 0.65 + 0.35 * Math.sin(st.stageElapsed * 4.5);
    bg.lineStyle(2, 0x38e8ff, 0.55 * pulse);
    bg.strokeCircle(stage.sampleRockX, rockY, 26 + pulse * 10);
    bg.lineStyle(1.5, 0x38e8ff, 0.35);
    bg.beginPath();
    bg.moveTo(stage.sampleRockX, rockY - 40);
    bg.lineTo(stage.sampleRockX, rockY - 120);
    bg.strokePath();

    // Live Laser Spectrometer Optical Beam
    const lg = this.laserGfx;
    lg.clear();
    if (!st.optics.active) return;

    const pitchRad = -(st.slopeRad + (st.tiltDeg * Math.PI) / 180);
    const mastX = this.chassisSprite.x + Math.cos(pitchRad) * 34 + Math.sin(pitchRad) * 36;
    const mastY = this.chassisSprite.y + Math.sin(pitchRad) * 34 - Math.cos(pitchRad) * 36;

    // Mirror offset & target crystal point
    const targetX = stage.sampleRockX - 6;
    const targetY = rockY - 4;
    const angleErrRad = ((st.optics.mirrorDeg - stage.targetMirrorDeg) * Math.PI) / 180;
    const hitY = targetY + Math.tan(angleErrRad) * (targetX - mastX) * 0.55;

    const focusNorm = st.optics.convergencePct / 100;
    const beamColor = st.optics.convergencePct >= 88 ? 0x3ae374 : 0x38e8ff;
    const spreadPx = Math.max(2, (1 - focusNorm) * 28);

    // Outer optical cone
    lg.fillStyle(beamColor, 0.22);
    lg.beginPath();
    lg.moveTo(mastX, mastY);
    lg.lineTo(targetX, hitY - spreadPx);
    lg.lineTo(targetX, hitY + spreadPx);
    lg.closePath();
    lg.fillPath();

    // Core coherent laser beam
    lg.lineStyle(Math.max(1.5, 4 - spreadPx * 0.08), beamColor, 0.92);
    lg.beginPath();
    lg.moveTo(mastX, mastY);
    lg.lineTo(targetX, hitY);
    lg.strokePath();

    // Focal spot glow on sample rock
    lg.fillStyle(beamColor, 0.5 + focusNorm * 0.45);
    lg.fillCircle(targetX, hitY, 4 + spreadPx * 0.45);
    lg.fillStyle(0xffffff, 0.9);
    lg.fillCircle(targetX, hitY, 3);
  }

  private updateAtmosphereAndParticles(dt: number, stage: (typeof STAGES)[number]): void {
    const st = this.roverState;

    // Wheel regolith dust plumes
    if (Math.abs(st.vx) > 22 && Math.random() < 0.55) {
      this.dustParticles.push({
        x: st.x - Math.sign(st.vx) * 38 + (Math.random() - 0.5) * 16,
        y: st.y - 4,
        vx: -st.vx * 0.35 + (Math.random() - 0.5) * 20,
        vy: -14 - Math.random() * 24,
        size: 3 + Math.random() * 4,
        alpha: 0.65,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        color: 0xc96b3b,
      });
    }

    // Wind shear streaks in Stage 3 (or ambient Martian dust motes)
    const windSpawnChance = stage.windShearMax > 0 ? 0.65 : 0.16;
    if (Math.random() < windSpawnChance) {
      const cam = this.cameras.main;
      const sx = cam.scrollX + cam.width + 40;
      const sy = cam.scrollY + Math.random() * cam.height;
      const speed = stage.windShearMax > 0 ? -(280 + st.windForceN * 1.4) : -70;
      this.dustParticles.push({
        x: sx,
        y: sy,
        vx: speed,
        vy: 14 + Math.random() * 24,
        size: stage.windShearMax > 0 ? 2.5 : 2,
        alpha: stage.windShearMax > 0 ? 0.55 : 0.32,
        life: 0,
        maxLife: 1.8,
        color: st.sunIntensity < 0.3 ? 0x8cd8ff : 0xf2a66d,
      });
    }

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
      const a = p.alpha * (1 - p.life / p.maxLife);
      pg.fillStyle(p.color, a);
      if (Math.abs(p.vx) > 150) {
        pg.fillRect(p.x, p.y, 26, p.size);
      } else {
        pg.fillCircle(p.x, p.y, p.size);
      }
    }
  }

  public getSnapshot(): MissionSnapshot {
    const st = this.roverState;
    return {
      screen: this.screen,
      stageIndex: this.stageIndex,
      score: this.score,
      lives: this.screen === 'gameover' ? 0 : 1,
      failReason: this.failReason,
      player: {
        x: Math.round(st?.x ?? 0),
        y: Math.round(st?.y ?? 0),
        vx: Math.round(st?.vx ?? 0),
        batteryPct: st ? Math.round((st.energyWh / st.maxEnergyWh) * 100) : 100,
        coreTempC: st ? Math.round(st.coreTempC) : 18,
        gear: st?.gear ?? 'high',
        heaterOn: st?.heaterOn ?? false,
        tiltDeg: st ? Math.round(st.tiltDeg) : 0,
        scanPct: st ? Math.round(st.optics.scanProgressPct) : 0,
      },
    };
  }
}
