import Phaser from 'phaser';
import {
  computeAeroState,
  generateAirfoilContour,
  getChallengeById,
} from '../physics/aero';
import { SoundManager } from '../audio/soundManager';
import { AeroState, ChallengeConfig, ChallengeId, GameScreen, RunResult } from '../types';

interface PressurePocket {
  x: number; // world screen X
  width: number;
  strength: number; // 0.35..0.85 density drop
  triggered: boolean;
  phase: number;
}

interface VortexEddy {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  spin: number;
  life: number;
  maxLife: number;
}

export interface TunnelCallbacks {
  onHudUpdate: (
    aero: AeroState,
    challenge: ChallengeConfig,
    distanceM: number,
    inPocket: boolean,
    warningLevel: number,
    yNorm: number,
  ) => void;
  onRunEnd: (result: RunResult) => void;
  onControlsSynced: (camber: number, aoaDeg: number, windSpeed: number) => void;
}

export class TunnelScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private smokeRake!: Phaser.GameObjects.Image;
  private tunnelGfx!: Phaser.GameObjects.Graphics;
  private pressureGfx!: Phaser.GameObjects.Graphics;
  private smokeGfx!: Phaser.GameObjects.Graphics;
  private wingGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private pocketLabels: Phaser.GameObjects.Text[] = [];
  private forceLabel!: Phaser.GameObjects.Text;
  private dragLabel!: Phaser.GameObjects.Text;
  private stallBanner!: Phaser.GameObjects.Text;

  // Game state
  public screen: GameScreen = 'title';
  public challenge: ChallengeConfig = getChallengeById('glider');
  public camber = 4.0;
  public aoaDeg = 5.0;
  public windSpeed = 48;
  public distanceM = 0;
  public score = 0;
  public lives = 3;
  public yNorm = 0; // -1 (bottom wall) to +1 (top wall)
  public vyNorm = 0;
  public inPocket = false;
  public aero: AeroState = computeAeroState(4, 5, 48, 1, 0);

  private simTime = 0;
  private flowScroll = 0;
  private pocketTimer = 0;
  private pockets: PressurePocket[] = [];
  private eddies: VortexEddy[] = [];
  private eddySpawnAcc = 0;
  private peakForceKN = 0;
  private warningLevel = 0;
  private screenShake = 0;
  private paused = false;

  // Layout bounds
  private viewW = 1280;
  private viewH = 720;
  private tunnelTop = 78;
  private tunnelBottom = 610;
  private wingX = 430;
  private wingY = 340;
  private chordPx = 220;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;

  private soundMgr!: SoundManager;
  private callbacks!: TunnelCallbacks;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TunnelScene' });
  }

  public setDependencies(soundMgr: SoundManager, callbacks: TunnelCallbacks): void {
    this.soundMgr = soundMgr;
    this.callbacks = callbacks;
  }

  public preload(): void {
    this.load.image('tunnel_bg', 'assets/backgrounds/tunnel_bg.png');
    this.load.image('smoke_rake', 'assets/sprites/smoke_rake.png');
  }

  public create(): void {
    this.simTime = 0;
    this.flowScroll = 0;
    this.pockets = [];
    this.eddies = [];
    this.paused = false;

    const w = this.scale.width;
    const h = this.scale.height;

    this.bgTile = this.add.tileSprite(0, 0, w, h, 'tunnel_bg').setOrigin(0, 0).setDepth(0);
    this.smokeRake = this.add.image(28, h * 0.5, 'smoke_rake').setOrigin(0.35, 0.5).setDepth(4);

    this.tunnelGfx = this.add.graphics().setDepth(2);
    this.pressureGfx = this.add.graphics().setDepth(3);
    this.smokeGfx = this.add.graphics().setDepth(5);
    this.wingGfx = this.add.graphics().setDepth(6);
    this.overlayGfx = this.add.graphics().setDepth(7);

    // Floating in-world telemetry labels
    this.forceLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2ee68a',
        stroke: '#07111d',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.dragLabel = this.add
      .text(0, 0, '', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#ffb020',
        stroke: '#07111d',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(8);

    this.stallBanner = this.add
      .text(0, 0, 'TURBULENT STALL — REDUCE ANGLE OF ATTACK', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ff6e7c',
        backgroundColor: 'rgba(65, 10, 18, 0.85)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(9)
      .setVisible(false);

    // Pool of pocket labels
    this.pocketLabels = [];
    for (let i = 0; i < 4; i++) {
      const lbl = this.add
        .text(0, 0, 'LOW-P DROP ZONE', {
          fontFamily: '"Space Mono", monospace',
          fontSize: '11px',
          fontStyle: 'bold',
          color: '#b794ff',
          backgroundColor: 'rgba(24, 14, 48, 0.78)',
          padding: { x: 6, y: 3 },
        })
        .setOrigin(0.5, 0)
        .setDepth(8)
        .setVisible(false);
      this.pocketLabels.push(lbl);
    }

    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    }

    this.applyLayout(w, h);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    // Initial live preview state on title screen
    this.aero = computeAeroState(this.camber, this.aoaDeg, this.windSpeed, 1.0, 0);
    this.renderTunnel();
  }

  private applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    if (this.bgTile) {
      this.bgTile.setSize(this.viewW, this.viewH);
      const scaleY = this.viewH / 1024;
      this.bgTile.setTileScale(scaleY, scaleY);
    }

    const compact = this.viewH < 460;
    this.tunnelTop = compact ? 52 : 76;
    this.tunnelBottom = this.viewH - (compact ? 68 : 96);
    const tunnelH = Math.max(140, this.tunnelBottom - this.tunnelTop);

    this.wingX = Math.max(145, Math.min(this.viewW * 0.38, 460));
    this.chordPx = Math.max(130, Math.min(this.viewW * 0.22, tunnelH * 0.56, 250));

    if (this.smokeRake) {
      const targetRakeH = tunnelH * 0.94;
      const rakeScale = targetRakeH / 512;
      this.smokeRake.setScale(rakeScale);
      this.smokeRake.setPosition(Math.max(18, 22 * rakeScale), this.tunnelTop + tunnelH * 0.5);
    }

    if (this.stallBanner) {
      this.stallBanner.setPosition(this.viewW * 0.5, this.tunnelTop + 26);
    }
  }

  public startChallenge(id: ChallengeId): void {
    this.challenge = getChallengeById(id);
    this.screen = 'playing';
    this.paused = false;
    this.camber = this.challenge.initialCamber;
    this.aoaDeg = this.challenge.initialAoa;
    this.windSpeed = this.challenge.baseWindSpeed;
    this.distanceM = 0;
    this.score = 0;
    this.lives = 1;
    this.yNorm = this.challenge.mode === 'downforce' ? -0.25 : 0.05;
    this.vyNorm = 0;
    this.inPocket = false;
    this.pockets = [];
    this.eddies = [];
    this.peakForceKN = 0;
    this.warningLevel = 0;
    this.screenShake = 0;
    this.pocketTimer = this.challenge.pocketIntervalSec > 0 ? 2.4 : 9999;

    this.callbacks?.onControlsSynced(this.camber, this.aoaDeg, this.windSpeed);
  }

  public returnToTitle(): void {
    this.screen = 'title';
    this.paused = false;
    this.pockets = [];
    this.eddies = [];
    this.yNorm = 0;
    this.vyNorm = 0;
    this.warningLevel = 0;
    this.stallBanner?.setVisible(false);
    this.soundMgr?.updateContinuous(this.windSpeed, 0, 0, this.simTime);
  }

  public setCamber(val: number): void {
    this.camber = Math.max(-10, Math.min(12, val));
  }

  public setAoa(val: number): void {
    this.aoaDeg = Math.max(-22, Math.min(22, val));
  }

  public setWindSpeed(val: number): void {
    this.windSpeed = Math.max(25, Math.min(85, val));
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public spawnPressurePocket(strengthOverride?: number): void {
    const str = strengthOverride ?? this.challenge.pocketStrength ?? 0.65;
    const width = Math.max(130, Math.min(220, this.viewW * 0.19));
    this.pockets.push({
      x: this.viewW + width * 0.6,
      width,
      strength: str,
      triggered: false,
      phase: Math.random() * Math.PI * 2,
    });
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    if (dt <= 0) return;
    this.simTime += dt;

    // Gentle animated demonstration while on title screen
    if (this.screen === 'title') {
      this.camber = 5.0 + Math.sin(this.simTime * 0.55) * 2.5;
      this.aoaDeg = 5.5 + Math.sin(this.simTime * 0.85) * 3.5;
      this.windSpeed = 50;
      this.yNorm = Math.sin(this.simTime * 1.1) * 0.08;
      this.flowScroll += this.windSpeed * 5.2 * dt;
      if (this.bgTile) {
        this.bgTile.tilePositionX += this.windSpeed * 3.0 * dt;
      }
      this.aero = computeAeroState(this.camber, this.aoaDeg, this.windSpeed, 1.0, this.simTime);
      this.renderTunnel();
      return;
    }

    if (this.screen === 'gameover') {
      this.flowScroll += this.windSpeed * 1.8 * dt;
      this.updateEddies(dt);
      this.renderTunnel();
      this.soundMgr?.updateContinuous(this.windSpeed * 0.4, 0, 0, this.simTime);
      return;
    }

    // Active playing input (keyboard + hardware gamepad)
    this.handleLiveControls(dt);

    // Subtle natural wind speed gusts in challenge mode
    if (!this.challenge.allowWindSlider) {
      this.windSpeed =
        this.challenge.baseWindSpeed + Math.sin(this.simTime * 0.7) * 3.2;
    }

    // Update scrolling tunnel & distance
    const scrollPxPerSec = this.windSpeed * 6.5;
    this.flowScroll += scrollPxPerSec * dt;
    if (this.bgTile) {
      this.bgTile.tilePositionX += scrollPxPerSec * 0.52 * dt;
    }

    // Spawn and move pressure pockets
    if (this.challenge.pocketIntervalSec > 0) {
      this.pocketTimer -= dt;
      if (this.pocketTimer <= 0) {
        this.spawnPressurePocket();
        this.pocketTimer = this.challenge.pocketIntervalSec * (0.85 + Math.random() * 0.3);
      }
    }

    let densityFactor = 1.0;
    let pocketShear = 0;
    let activePocket = false;

    for (let i = this.pockets.length - 1; i >= 0; i--) {
      const p = this.pockets[i];
      p.x -= scrollPxPerSec * 0.62 * dt;
      p.phase += dt * 4.2;

      const distToWing = Math.abs(p.x - this.wingX);
      if (distToWing < p.width * 0.52 + this.chordPx * 0.28) {
        activePocket = true;
        const factor = Math.max(0, 1 - distToWing / (p.width * 0.55 + this.chordPx * 0.3));
        densityFactor = Math.min(densityFactor, 1 - p.strength * 0.55 * factor);
        pocketShear = Math.max(pocketShear, p.strength * factor);
        if (!p.triggered) {
          p.triggered = true;
          this.soundMgr?.playPocket();
        }
      }

      if (p.x + p.width < -60) {
        this.pockets.splice(i, 1);
      }
    }
    this.inPocket = activePocket;

    // Solve Bernoulli aerodynamics
    this.aero = computeAeroState(
      this.camber,
      this.aoaDeg,
      this.windSpeed,
      densityFactor,
      this.simTime,
    );

    const liftKN = this.aero.liftN / 1000;
    const dragKN = this.aero.dragN / 1000;

    if (this.challenge.mode === 'downforce') {
      if (-liftKN > this.peakForceKN) this.peakForceKN = -liftKN;
    } else {
      if (liftKN > this.peakForceKN) this.peakForceKN = liftKN;
    }

    // Forward distance & vertical flight dynamics
    const dragPenalty = Math.max(0.45, 1 - this.aero.stallFactor * 0.42 - dragKN * 0.04);
    const forwardSpeedMs = this.windSpeed * dragPenalty;
    this.distanceM += forwardSpeedMs * dt;

    // Vertical force balance
    let lowLiftWarn = 0;
    if (this.challenge.mode === 'sandbox') {
      // Soft spring-centered mount in sandbox so airfoil floats smoothly with lift
      const targetY = Math.max(-0.65, Math.min(0.65, liftKN * 0.14 - pocketShear * 0.35));
      this.vyNorm += (targetY - this.yNorm) * 5.0 * dt;
      this.vyNorm *= Math.exp(-4.5 * dt);
      this.yNorm += this.vyNorm * dt;
      lowLiftWarn = this.aero.stallFactor;
    } else if (this.challenge.mode === 'lift') {
      // Upward lift opposes weight (targetForceKN) + pressure pocket downdraft
      const weightKN = this.challenge.targetForceKN;
      const netForce = liftKN - weightKN - pocketShear * 1.45;
      const accel = netForce * 0.52;
      this.vyNorm += accel * dt;
      this.vyNorm *= Math.exp(-2.1 * dt);
      this.yNorm += this.vyNorm * dt;

      // Warning rises when lift drops below weight or wing approaches floor/ceiling or stalls
      const liftDeficit = Math.max(0, (weightKN - liftKN) / Math.max(1, weightKN));
      const wallProximity = Math.max(0, (Math.abs(this.yNorm) - 0.55) / 0.42);
      lowLiftWarn = Math.max(liftDeficit * 0.9, wallProximity, this.aero.stallFactor);

      // Score rewards clean laminar flight near center corridor
      const efficiencyBonus = this.aero.isStalling ? 0 : Math.max(0, 1 - Math.abs(this.yNorm));
      this.score += (forwardSpeedMs * 0.8 + efficiencyBonus * 25) * dt;

      if (this.yNorm <= -0.96) {
        this.finishRun(false, 'Lift dropped too low — the glider lost altitude and struck the tunnel floor!');
        return;
      }
      if (this.yNorm >= 0.96) {
        this.finishRun(false, 'Excessive lift pushed the glider into the upper wind-tunnel wall!');
        return;
      }
    } else if (this.challenge.mode === 'downforce') {
      // Spoiler mode: negative lift (downforce) pulls downward to counter bumpy upward lift/bumps!
      // Target is keeping the spoiler planted inside the track corridor (-0.85 to +0.55)
      const targetDownKN = Math.abs(this.challenge.targetForceKN); // e.g. 2.6 kN
      const actualDownKN = -liftKN; // positive when pushing down
      // Track upward aerodynamic bump + low-pressure pocket reduces downforce so car lifts up!
      const upwardUnloading = targetDownKN + pocketShear * 1.65;
      const netUpForce = upwardUnloading - actualDownKN; // positive = lifting off track (bad!)
      this.vyNorm += netUpForce * 0.48 * dt;
      this.vyNorm *= Math.exp(-2.3 * dt);
      this.yNorm += this.vyNorm * dt;

      // Floor acts as race track suspension stop (bounce softly at -0.82 unless stall crashes)
      if (this.yNorm < -0.82) {
        this.yNorm = -0.82;
        if (this.vyNorm < 0) this.vyNorm = 0;
      }

      const downDeficit = Math.max(0, (targetDownKN - actualDownKN) / targetDownKN);
      const liftOffProximity = Math.max(0, (this.yNorm - 0.35) / 0.58);
      lowLiftWarn = Math.max(downDeficit * 0.85, liftOffProximity, this.aero.stallFactor);

      const gripBonus = this.aero.isStalling ? 0 : Math.max(0, 1 - Math.max(0, this.yNorm + 0.3));
      this.score += (forwardSpeedMs * 0.85 + gripBonus * 30) * dt;

      if (this.yNorm >= 0.94) {
        this.finishRun(false, 'Downforce dropped too low — the spoiler lost track grip and lifted off!');
        return;
      }
    }

    // Check challenge completion
    if (this.challenge.targetDistanceM > 0 && this.distanceM >= this.challenge.targetDistanceM) {
      this.distanceM = this.challenge.targetDistanceM;
      this.score += 400;
      this.finishRun(
        true,
        this.challenge.mode === 'downforce'
          ? 'Spoiler maintained aerodynamic downforce across the full test run!'
          : 'Smooth Bernoulli lift sustained across the full test distance!',
      );
      return;
    }

    this.warningLevel = Math.max(0, Math.min(1, lowLiftWarn));
    this.screenShake = this.aero.stallFactor > 0.25 ? this.aero.stallFactor * 4.5 : 0;

    // Spawn turbulent stall eddies when flow separates
    if (this.aero.stallFactor > 0.2) {
      this.eddySpawnAcc += dt * (10 + this.aero.stallFactor * 24);
      while (this.eddySpawnAcc >= 1) {
        this.eddySpawnAcc -= 1;
        this.spawnVortexEddy();
      }
    }
    this.updateEddies(dt);

    // Update continuous audio & HUD
    this.soundMgr?.updateContinuous(this.windSpeed, this.aero.stallFactor, this.warningLevel, this.simTime);
    this.callbacks?.onHudUpdate(
      this.aero,
      this.challenge,
      this.distanceM,
      this.inPocket,
      this.warningLevel,
      this.yNorm,
    );

    this.renderTunnel();
  }

  private handleLiveControls(dt: number): void {
    let aoaDelta = 0;
    let camberDelta = 0;

    if (this.cursors?.up.isDown || this.keyW?.isDown) aoaDelta += 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) aoaDelta -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) camberDelta += 1;
    if (this.cursors?.left.isDown || this.keyA?.isDown) camberDelta -= 1;

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (!pad) continue;
      if (Math.abs(pad.axes[1] ?? 0) > 0.18) aoaDelta -= pad.axes[1];
      if (Math.abs(pad.axes[0] ?? 0) > 0.18) camberDelta += pad.axes[0];
    }

    let changed = false;
    if (Math.abs(aoaDelta) > 0.01) {
      this.setAoa(this.aoaDeg + aoaDelta * 16 * dt);
      changed = true;
    }
    if (Math.abs(camberDelta) > 0.01) {
      this.setCamber(this.camber + camberDelta * 9 * dt);
      changed = true;
    }
    if (changed) {
      this.callbacks?.onControlsSynced(this.camber, this.aoaDeg, this.windSpeed);
    }
  }

  private finishRun(passed: boolean, reason: string): void {
    this.screen = 'gameover';
    this.warningLevel = 0;
    this.soundMgr?.updateContinuous(this.windSpeed * 0.4, 0, 0, this.simTime);
    if (passed) {
      this.soundMgr?.playPass();
    } else {
      this.soundMgr?.playCrash();
    }
    this.callbacks?.onRunEnd({
      passed,
      reason,
      distanceM: Math.round(this.distanceM),
      targetDistanceM: this.challenge.targetDistanceM,
      peakForceKN: Number(this.peakForceKN.toFixed(2)),
      score: Math.round(this.score),
      challengeId: this.challenge.id,
    });
  }

  private spawnVortexEddy(): void {
    const aoaRad = (this.aoaDeg * Math.PI) / 180;
    const leewardSign = this.aoaDeg >= 0 ? -1 : 1; // screen Y (-1 = above wing)
    const startX = this.wingX + Math.cos(aoaRad) * (this.chordPx * 0.25) + (Math.random() - 0.5) * 32;
    const startY = this.wingY + leewardSign * (22 + Math.random() * 20);
    this.eddies.push({
      x: startX,
      y: startY,
      vx: this.windSpeed * (3.2 + Math.random() * 2.2),
      vy: (Math.random() - 0.5) * 95 + leewardSign * 18,
      radius: 9 + Math.random() * 14 * this.aero.stallFactor,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 7),
      life: 0,
      maxLife: 0.75 + Math.random() * 0.55,
    });
  }

  private updateEddies(dt: number): void {
    for (let i = this.eddies.length - 1; i >= 0; i--) {
      const e = this.eddies[i];
      e.life += dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.angle += e.spin * dt;
      e.radius += 16 * dt;
      if (e.life >= e.maxLife || e.x > this.viewW + 60) {
        this.eddies.splice(i, 1);
      }
    }
  }

  private renderTunnel(): void {
    if (!this.tunnelGfx) return;

    const tunnelH = this.tunnelBottom - this.tunnelTop;
    const centerY = this.tunnelTop + tunnelH * 0.5;
    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

    // yNorm: +1 is top (tunnelTop + margin), -1 is bottom (tunnelBottom - margin)
    const usableHalf = tunnelH * 0.42;
    this.wingY = centerY - this.yNorm * usableHalf + shakeY;
    const wx = this.wingX + shakeX;
    const wy = this.wingY;

    this.tunnelGfx.clear();
    this.pressureGfx.clear();
    this.smokeGfx.clear();
    this.wingGfx.clear();
    this.overlayGfx.clear();

    // 1. Safe corridor rails & race-track floor in spoiler mode
    this.drawCorridorGuides(tunnelH);

    // 2. Pressure Pocket Drop Zones
    this.drawPressurePockets(tunnelH);

    // 3. Blue-to-Red Bernoulli Pressure Gradient Field around Airfoil
    const contour = generateAirfoilContour(this.camber, 0.145, 26);
    const aoaRad = (this.aoaDeg * Math.PI) / 180;
    this.drawPressureGradient(wx, wy, contour, aoaRad);

    // 4. Luminous White Smoke Streamlines + Turbulent Stall Separation
    this.drawSmokeStreamlines(wx, wy, tunnelH, aoaRad);

    // 5. Turbulent Vortex Eddies
    this.drawVortexEddies();

    // 6. Sculpted Airfoil Cross-Section
    this.drawAirfoil(wx, wy, contour, aoaRad);

    // 7. Live Lift/Downforce & Drag Force Vectors + Stall Banner
    this.drawForceVectors(wx, wy);
  }

  private drawCorridorGuides(tunnelH: number): void {
    const g = this.tunnelGfx;
    // Subtle top/bottom limit rails
    g.lineStyle(1.5, 0x38e2ff, 0.28);
    g.lineBetween(0, this.tunnelTop, this.viewW, this.tunnelTop);
    g.lineBetween(0, this.tunnelBottom, this.viewW, this.tunnelBottom);

    // Dashed centerline reference
    g.lineStyle(1, 0x5da7d4, 0.16);
    const midY = this.tunnelTop + tunnelH * 0.5;
    for (let x = 60; x < this.viewW; x += 28) {
      g.lineBetween(x, midY, x + 14, midY);
    }

    // In spoiler mode, highlight lower race-track downforce strip
    if (this.challenge.mode === 'downforce' && this.screen !== 'title') {
      const stripH = tunnelH * 0.16;
      g.fillStyle(0x1890ff, 0.12);
      g.fillRect(0, this.tunnelBottom - stripH, this.viewW, stripH);
      g.lineStyle(2, 0x38e2ff, 0.45);
      g.lineBetween(0, this.tunnelBottom - stripH, this.viewW, this.tunnelBottom - stripH);
    }
  }

  private drawPressurePockets(tunnelH: number): void {
    const g = this.tunnelGfx;
    for (let i = 0; i < this.pocketLabels.length; i++) {
      this.pocketLabels[i].setVisible(false);
    }

    this.pockets.forEach((p, idx) => {
      const left = p.x - p.width * 0.5;
      const pulse = 0.5 + 0.5 * Math.sin(p.phase);

      // Shimmering violet-blue low-pressure pocket column
      g.fillStyle(0x5b36ff, 0.14 + pulse * 0.08);
      g.fillRect(left, this.tunnelTop, p.width, tunnelH);
      g.fillStyle(0x9b6dff, 0.08);
      g.fillRect(left + p.width * 0.2, this.tunnelTop, p.width * 0.6, tunnelH);

      // Dashed vertical boundary lines
      g.lineStyle(2, 0xa27bff, 0.55);
      for (let y = this.tunnelTop + 6; y < this.tunnelBottom - 6; y += 22) {
        g.lineBetween(left, y, left, Math.min(this.tunnelBottom, y + 12));
        g.lineBetween(left + p.width, y, left + p.width, Math.min(this.tunnelBottom, y + 12));
      }

      // Downward pressure-drop chevron arrows inside pocket
      g.lineStyle(2, 0xc9b3ff, 0.52);
      const scrollY = (this.simTime * 85) % 64;
      for (let y = this.tunnelTop + 34 + scrollY; y < this.tunnelBottom - 20; y += 64) {
        g.beginPath();
        g.moveTo(p.x - 14, y - 6);
        g.lineTo(p.x, y + 6);
        g.lineTo(p.x + 14, y - 6);
        g.strokePath();
      }

      if (idx < this.pocketLabels.length && p.x > 40 && p.x < this.viewW - 40) {
        this.pocketLabels[idx].setPosition(p.x, this.tunnelTop + 8).setVisible(true);
      }
    });
  }

  private toWorld(
    wx: number,
    wy: number,
    localX: number,
    localY: number,
    aoaRad: number,
  ): { x: number; y: number } {
    // Physics: +aoa noses leading edge (localX < 0) UP (screen -Y)
    // localY > 0 is UP -> screen -localY
    const sx = localX * this.chordPx;
    const sy = -localY * this.chordPx;
    const cos = Math.cos(aoaRad);
    const sin = Math.sin(aoaRad);
    // Rotate clockwise in screen coords by +aoaRad? Wait: leading edge is sx < 0.
    // To move leading edge UP (more negative screen Y), rotate CCW? Let's check:
    // x' = sx * cos - sy * sin; y' = sx * sin + sy * cos.
    // For sx = -100, sy = 0, aoa > 0: y' = -100 * sin(aoa) < 0 (UP!). Correct!
    return {
      x: wx + sx * cos - sy * sin,
      y: wy + sx * sin + sy * cos,
    };
  }

  private drawPressureGradient(
    wx: number,
    wy: number,
    contour: ReturnType<typeof generateAirfoilContour>,
    aoaRad: number,
  ): void {
    const g = this.pressureGfx;
    const stations = this.aero.upperCp.length;

    const drawSide = (pts: Array<{ x: number; y: number }>, cps: number[], normalDir: number) => {
      for (let i = 0; i < stations; i++) {
        const cp = cps[i];
        const mag = Math.min(1, Math.abs(cp) / 1.15);
        if (mag < 0.05) continue;

        const ptIdx = Math.min(pts.length - 1, Math.round((i / (stations - 1)) * (pts.length - 1)));
        const p = pts[ptIdx];
        const worldP = this.toWorld(wx, wy, p.x, p.y + normalDir * 0.06, aoaRad);

        // Cool blue/cyan for low static pressure (cp < 0, fast airflow)
        // Warm orange/red for high static pressure (cp > 0, slower airflow)
        const isLowP = cp < 0;
        const outerColor = isLowP ? 0x0a6cff : 0xff3b30;
        const innerColor = isLowP ? 0x38e8ff : 0xff9b26;
        const radius = (22 + mag * 34) * (this.chordPx / 210);

        g.fillStyle(outerColor, 0.035 + mag * 0.065);
        g.fillCircle(worldP.x, worldP.y, radius * 1.48);
        g.fillStyle(innerColor, 0.055 + mag * 0.11);
        g.fillCircle(worldP.x, worldP.y, radius * 0.82);
      }
    };

    drawSide(contour.upper, this.aero.upperCp, 1);
    drawSide(contour.lower, this.aero.lowerCp, -1);
  }

  private drawSmokeStreamlines(
    wx: number,
    wy: number,
    tunnelH: number,
    aoaRad: number,
  ): void {
    const g = this.smokeGfx;
    const numLines = 13;
    const startX = Math.max(46, this.smokeRake ? this.smokeRake.x + 24 : 50);
    const endX = this.viewW + 16;
    const segments = 56;
    const dx = (endX - startX) / segments;
    const halfChord = this.chordPx * 0.52;
    const thicknessPx = this.chordPx * 0.16;
    const camberOffset = (this.camber / 100) * this.chordPx;
    const stall = this.aero.stallFactor;
    const cl = this.aero.cl;

    for (let l = 0; l < numLines; l++) {
      const frac = (l + 0.5) / numLines;
      const baseY = this.tunnelTop + 14 + frac * (tunnelH - 28);
      const dyFromWing = baseY - wy; // negative = above wing, positive = below wing
      const isUpperSide = dyFromWing < 0;
      const absDist = Math.abs(dyFromWing);

      // Compute streamline polyline
      const pts: Array<{ x: number; y: number; speedBoost: number; turb: number }> = [];
      const proximity = Math.exp(-(absDist * absDist) / (2 * Math.pow(this.chordPx * 0.42, 2)));

      for (let s = 0; s <= segments; s++) {
        const x = startX + s * dx;
        const relX = x - wx; // 0 at wing center

        // Gaussian influence around wing chord
        const chordEnv = Math.exp(-(relX * relX) / (2 * Math.pow(halfChord * 1.15, 2)));

        // Deflection around airfoil thickness + camber + angle of attack
        const pushSign = dyFromWing >= 0 ? 1 : -1;
        const aoaShift = -Math.sin(aoaRad) * Math.max(-halfChord, Math.min(halfChord, relX)) * 0.65;
        const thicknessPush = pushSign * (thicknessPx * 0.95 + Math.abs(Math.sin(aoaRad)) * halfChord * 0.45);
        const camberPush = -camberOffset * 1.15;

        // Downwash trailing behind the wing (Newton's 3rd law / circulation!)
        const wakeBlend = relX > 0 ? Math.min(1, relX / (halfChord * 1.4)) : 0;
        const downwash = cl * 24 * wakeBlend * Math.exp(-absDist / (this.chordPx * 0.95));

        let y = baseY + proximity * chordEnv * (thicknessPush + camberPush + aoaShift) + downwash;

        // Turbulent separation on leeward side during stall
        let turb = 0;
        const onLeeward = (this.aoaDeg >= 0 && isUpperSide) || (this.aoaDeg < 0 && !isUpperSide);
        if (stall > 0.18 && onLeeward && relX > -halfChord * 0.25 && absDist < this.chordPx * 0.55) {
          const wakeProg = Math.min(1, (relX + halfChord * 0.25) / (halfChord * 1.8));
          const sepAmp = stall * wakeProg * (1 - absDist / (this.chordPx * 0.6)) * 38;
          const wave =
            Math.sin(relX * 0.052 - this.simTime * 14 + l * 1.7) * 0.7 +
            Math.cos(relX * 0.095 - this.simTime * 21 + l * 2.3) * 0.3;
          y += wave * sepAmp;
          turb = stall * wakeProg;
        }

        // Bernoulli local velocity boost (higher over low-pressure surface!)
        const velSide = isUpperSide ? 1 : -1;
        const speedBoost = 1 + proximity * chordEnv * (velSide * cl * 0.32);

        pts.push({ x, y, speedBoost, turb });
      }

      // Draw luminous white smoke ribbon (soft outer glow + crisp core)
      const coreAlpha = 0.38 + proximity * 0.34;
      const isSeparated = stall > 0.3 && ((this.aoaDeg >= 0 && isUpperSide) || (this.aoaDeg < 0 && !isUpperSide)) && absDist < this.chordPx * 0.42;

      g.lineStyle(4.5, isSeparated ? 0xff7b88 : 0x9be6ff, 0.11 + proximity * 0.08);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let s = 1; s < pts.length; s++) g.lineTo(pts[s].x, pts[s].y);
      g.strokePath();

      g.lineStyle(1.6, isSeparated ? 0xffd2d7 : 0xf4fbff, coreAlpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let s = 1; s < pts.length; s++) g.lineTo(pts[s].x, pts[s].y);
      g.strokePath();

      // Animated luminous velocity tracer pulses along the streamline
      // Spacing visually stretches where fluid accelerates (Bernoulli velocity cue!)
      const pulseCount = 5;
      for (let pIdx = 0; pIdx < pulseCount; pIdx++) {
        const rawT = ((this.flowScroll * 0.0014 + pIdx / pulseCount + (l % 3) * 0.11) % 1 + 1) % 1;
        const idx = Math.min(pts.length - 2, Math.floor(rawT * (pts.length - 1)));
        const p0 = pts[idx];
        const p1 = pts[idx + 1];
        const dashLen = 0.55 + Math.max(0, p0.speedBoost - 0.7) * 0.9;
        const ex = p0.x + (p1.x - p0.x) * dashLen;
        const ey = p0.y + (p1.y - p0.y) * dashLen;
        const pulseColor = p0.turb > 0.35 ? 0xff8f99 : p0.speedBoost > 1.12 ? 0x62f0ff : 0xffffff;
        g.lineStyle(2.4, pulseColor, 0.78);
        g.lineBetween(p0.x, p0.y, ex, ey);
      }
    }
  }

  private drawVortexEddies(): void {
    const g = this.smokeGfx;
    for (const e of this.eddies) {
      const alpha = (1 - e.life / e.maxLife) * 0.62;
      g.lineStyle(1.8, 0xff98a4, alpha);
      g.beginPath();
      const turns = 1.6;
      const steps = 14;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const r = e.radius * (0.2 + 0.8 * t);
        const a = e.angle + t * Math.PI * 2 * turns;
        const px = e.x + Math.cos(a) * r;
        const py = e.y + Math.sin(a) * r;
        if (s === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
    }
  }

  private drawAirfoil(
    wx: number,
    wy: number,
    contour: ReturnType<typeof generateAirfoilContour>,
    aoaRad: number,
  ): void {
    const g = this.wingGfx;
    const poly: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < contour.upper.length; i++) {
      poly.push(this.toWorld(wx, wy, contour.upper[i].x, contour.upper[i].y, aoaRad));
    }
    for (let i = contour.lower.length - 1; i >= 0; i--) {
      poly.push(this.toWorld(wx, wy, contour.lower[i].x, contour.lower[i].y, aoaRad));
    }

    // Dark carbon-titanium airfoil body fill
    g.fillStyle(0x1b2b3f, 0.96);
    g.beginPath();
    g.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x, poly[i].y);
    g.closePath();
    g.fillPath();

    // Subtle internal camber line (dashed cyan)
    g.lineStyle(1.2, 0x38e2ff, 0.42);
    g.beginPath();
    for (let i = 0; i < contour.camberLine.length; i++) {
      const p = this.toWorld(wx, wy, contour.camberLine[i].x, contour.camberLine[i].y, aoaRad);
      if (i === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.strokePath();

    // Rim outline: luminous cyan in laminar flow, amber/red in stall
    const rimColor = this.aero.isStalling
      ? 0xff5263
      : this.aero.stallFactor > 0.08
        ? 0xffb020
        : 0x52e8ff;
    g.lineStyle(2.5, rimColor, 0.96);
    g.beginPath();
    g.moveTo(poly[0].x, poly[0].y);
    for (let i = 1; i < poly.length; i++) g.lineTo(poly[i].x, poly[i].y);
    g.closePath();
    g.strokePath();

    // Aerodynamic center pivot pin (quarter chord = x: -0.25)
    const ac = this.toWorld(wx, wy, -0.2, 0, aoaRad);
    g.fillStyle(0x0b1523, 1);
    g.fillCircle(ac.x, ac.y, 5.5);
    g.lineStyle(2, rimColor, 1);
    g.strokeCircle(ac.x, ac.y, 5.5);
  }

  private drawForceVectors(wx: number, wy: number): void {
    const g = this.overlayGfx;
    const liftKN = this.aero.liftN / 1000;
    const dragKN = this.aero.dragN / 1000;

    // Lift / Downforce vertical vector
    const liftLen = Math.max(-105, Math.min(105, liftKN * 24));
    const liftColor = liftKN >= 0 ? 0x2ee68a : 0x38e2ff;
    if (Math.abs(liftLen) > 6) {
      const tipY = wy - liftLen;
      g.lineStyle(3, liftColor, 0.92);
      g.lineBetween(wx, wy, wx, tipY);
      const dir = liftLen > 0 ? -1 : 1;
      g.fillStyle(liftColor, 0.95);
      g.fillTriangle(wx, tipY, wx - 6, tipY - dir * 10, wx + 6, tipY - dir * 10);

      if (this.screen !== 'title') {
        const labelText =
          liftKN >= 0 ? `LIFT +${liftKN.toFixed(2)} kN` : `DOWN ${liftKN.toFixed(2)} kN`;
        this.forceLabel
          .setText(labelText)
          .setColor(liftKN >= 0 ? '#2ee68a' : '#38e2ff')
          .setPosition(wx, tipY + dir * 14)
          .setVisible(true);
      } else {
        this.forceLabel.setVisible(false);
      }
    } else {
      this.forceLabel.setVisible(false);
    }

    // Drag horizontal vector (pointing right with airflow)
    const dragLen = Math.min(110, dragKN * 38);
    if (dragLen > 8 && this.screen !== 'title') {
      const tipX = wx + dragLen + 26;
      g.lineStyle(2.5, 0xffb020, 0.85);
      g.lineBetween(wx + 26, wy, tipX, wy);
      g.fillStyle(0xffb020, 0.9);
      g.fillTriangle(tipX, wy, tipX - 9, wy - 5, tipX - 9, wy + 5);
      this.dragLabel
        .setText(`DRAG ${dragKN.toFixed(2)} kN`)
        .setPosition(tipX + 6, wy)
        .setVisible(true);
    } else {
      this.dragLabel.setVisible(false);
    }

    // Stall banner visibility
    if (this.stallBanner) {
      this.stallBanner.setVisible(this.screen === 'playing' && this.aero.isStalling);
    }
  }
}
