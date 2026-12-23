import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { AudioManager } from '../audio';
import {
  clampStretch,
  computeElasticPE,
  computeForce,
  computeLaunchSpeed,
  generateCupLayout,
  LAUNCH_ANGLE_RAD,
  MAX_STRETCH_M,
  MIN_STRETCH_M,
  sampleTrajectory,
  SPRINGS,
  stepMarblePhysics,
  WORLD_MAX_X,
  WORLD_MAX_Y,
  WORLD_MIN_X,
  WORLD_MIN_Y,
} from '../physics';
import {
  BumperSpec,
  CupTarget,
  GameStateSnapshot,
  MarbleState,
  ScreenMode,
} from '../types';

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface FloatingTextItem {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface CupVisual {
  sprite: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  subBadge: Phaser.GameObjects.Text;
}

export class PinballScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();
  private audio!: AudioManager;

  // Game state
  private screenMode: ScreenMode = 'title';
  private score = 0;
  private highScore = 0;
  private launches = 0;
  private hits = 0;
  private streak = 0;
  private bestStreak = 0;
  private roundIndex = 0;
  private selectedSpringIndex = 1; // Medium k = 80 N/m
  private pullBackX = 0.30;

  private marble: MarbleState = {
    phase: 'ready',
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    brakeCharge: 1,
    braking: false,
    usedBrakeThisShot: false,
    bumperHitsThisShot: 0,
    flightTime: 0,
  };

  private cups: CupTarget[] = [];
  private bumpers: BumperSpec[] = [];

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private playfieldGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;
  private craftsmanSprite!: Phaser.GameObjects.Image;
  private plungerSprite!: Phaser.GameObjects.Image;
  private marbleSprite!: Phaser.GameObjects.Image;
  private cupVisuals: CupVisual[] = [];
  private bumperSprites: Phaser.GameObjects.Image[] = [];
  private floatingTexts: FloatingTextItem[] = [];

  // VFX & Animation timers
  private sparks: SparkParticle[] = [];
  private trailPoints: Array<{ x: number; y: number; braking: boolean }> = [];
  private launchFlareTimer = 0;
  private springRecoilPhase = 0;
  private craftsmanCheerTimer = 0;
  private autoResetTimer = 0;
  private pulseClock = 0;

  // Dragging plunger state
  private isDraggingPlunger = false;
  private dragStartWorldDist = 0;
  private dragStartPullX = 0.30;

  // Keyboard & Gamepad
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyUp!: Phaser.Input.Keyboard.Key;
  private keyDown!: Phaser.Input.Keyboard.Key;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyR!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keyNums: Phaser.Input.Keyboard.Key[] = [];
  private prevPadA = false;
  private prevPadLB = false;
  private prevPadRB = false;

  // Layout viewport transform (left playfield region)
  private playAreaW = 900;
  private playAreaH = 720;
  private pxPerMeter = 72;
  private originPxX = 160;
  private originPxY = 580;

  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'PinballScene' });
  }

  public attachAudio(audio: AudioManager): void {
    this.audio = audio;
  }

  public hydrateHighScores(highScore: number, bestStreak: number): void {
    this.highScore = Math.max(this.highScore, highScore);
    this.bestStreak = Math.max(this.bestStreak, bestStreak);
    this.emitState();
  }

  public init(): void {
    this.sparks = [];
    this.trailPoints = [];
    this.floatingTexts = [];
    this.cupVisuals = [];
    this.bumperSprites = [];
    this.isDraggingPlunger = false;
    this.launchFlareTimer = 0;
    this.springRecoilPhase = 0;
    this.craftsmanCheerTimer = 0;
    this.autoResetTimer = 0;
  }

  public preload(): void {
    this.load.image('pinball_playfield', 'assets/backgrounds/pinball_playfield.png');
    this.load.image('craftsman', 'assets/sprites/craftsman.png');
    this.load.image('steel_marble', 'assets/sprites/steel_marble.png');
    this.load.image('scoring_cup', 'assets/sprites/scoring_cup.png');
    this.load.image('plunger_handle', 'assets/sprites/plunger_handle.png');
    this.load.image('bumper_post', 'assets/sprites/bumper_post.png');
  }

  public create(): void {
    // Background image
    this.bgImage = this.add.image(0, 0, 'pinball_playfield').setOrigin(0.5, 0.5).setDepth(0);

    // Structural playfield graphics (chute, coiled spring, mounting rails, aim vector)
    this.playfieldGfx = this.add.graphics().setDepth(4);

    // Craftsman standing by launch station
    this.craftsmanSprite = this.add.image(0, 0, 'craftsman').setOrigin(0.5, 1.0).setDepth(6);

    // Plunger handle sprite (rotates along launch chute angle)
    this.plungerSprite = this.add.image(0, 0, 'plunger_handle').setOrigin(0.75, 0.5).setDepth(7);

    // Generate initial cup & bumper layout
    const layout = generateCupLayout(this.roundIndex);
    this.cups = layout.cups;
    this.bumpers = layout.bumpers;

    this.createCupVisuals();
    this.createBumperVisuals();

    // Steel marble
    this.marbleSprite = this.add.image(0, 0, 'steel_marble').setOrigin(0.5, 0.5).setDepth(12);

    // Foreground VFX graphics (trails, electric launch flares, gravity brake rings, sparks)
    this.vfxGfx = this.add.graphics().setDepth(15);

    this.setupInputs();
    this.updateLayout();

    this.onResizeBound = () => this.updateLayout();
    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });

    this.resetMarbleToChute();
    this.emitState();
    this.bus.emit('ready');
  }

  private createCupVisuals(): void {
    this.cupVisuals.forEach((cv) => {
      cv.sprite.destroy();
      cv.badge.destroy();
      cv.subBadge.destroy();
    });
    this.cupVisuals = [];

    for (const cup of this.cups) {
      const sprite = this.add.image(0, 0, 'scoring_cup').setOrigin(0.5, 0.32).setDepth(9);
      const badge = this.add
        .text(0, 0, cup.label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: cup.colorHex,
          stroke: '#040816',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 1)
        .setDepth(14);
      const subBadge = this.add
        .text(0, 0, `${cup.idealPE.toFixed(1)} J`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#e2e8f0',
          stroke: '#040816',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(14);
      this.cupVisuals.push({ sprite, badge, subBadge });
    }
  }

  private createBumperVisuals(): void {
    this.bumperSprites.forEach((s) => s.destroy());
    this.bumperSprites = [];
    for (let i = 0; i < this.bumpers.length; i++) {
      const s = this.add.image(0, 0, 'bumper_post').setOrigin(0.5, 0.5).setDepth(8);
      this.bumperSprites.push(s);
    }
  }

  private setupInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.keyLeft = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
      this.keyRight = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
      this.keyUp = kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
      this.keyDown = kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
      this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyR = kb.addKey(Phaser.Input.Keyboard.KeyCodes.R);
      this.keyM = kb.addKey(Phaser.Input.Keyboard.KeyCodes.M);
      this.keyNums = [
        kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        kb.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      ];

      kb.on('keydown-ENTER', () => {
        if (this.screenMode === 'title') {
          this.startGame();
        } else if (this.marble.phase === 'ready') {
          this.launch();
        }
      });

      kb.on('keydown-SPACE', () => {
        if (this.screenMode === 'title') {
          this.startGame();
        } else if (this.marble.phase === 'airborne') {
          this.setGravityBrake(true);
        } else if (this.marble.phase === 'ready') {
          this.launch();
        }
      });

      kb.on('keyup-SPACE', () => {
        if (this.marble.braking) {
          this.setGravityBrake(false);
        }
      });

      kb.on('keydown-R', () => {
        if (this.screenMode === 'playing' && this.marble.phase !== 'ready') {
          this.resetMarbleToChute();
        }
      });

      kb.on('keydown-M', () => {
        this.toggleMute();
      });

      this.keyNums.forEach((k, idx) => {
        k.on('down', () => {
          if (this.screenMode === 'playing') {
            this.selectSpring(idx);
          }
        });
      });
    }

    // Direct mouse/touch plunger drag on playfield
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenMode !== 'playing') return;
      if (pointer.x > this.playAreaW) return; // Right calibration console owns that area

      this.audio?.unlockAndStartBgm();

      if (this.marble.phase === 'airborne') {
        // Tapping the playfield while airborne activates Gravity Brake!
        this.setGravityBrake(true);
        return;
      }

      if (this.marble.phase === 'ready') {
        this.isDraggingPlunger = true;
        const proj = this.projectPointerAlongChute(pointer.x, pointer.y);
        this.dragStartWorldDist = proj;
        this.dragStartPullX = this.pullBackX;
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingPlunger || this.marble.phase !== 'ready') return;
      const proj = this.projectPointerAlongChute(pointer.x, pointer.y);
      // Dragging backward (down-left) increases pullBackX
      const deltaMeters = (this.dragStartWorldDist - proj) * 0.24;
      const nextX = clampStretch(this.dragStartPullX + deltaMeters);
      if (nextX !== this.pullBackX) {
        this.setPullBack(nextX, true);
      }
    });

    const endDrag = () => {
      if (this.isDraggingPlunger) {
        this.isDraggingPlunger = false;
        if (this.marble.phase === 'ready' && this.pullBackX >= MIN_STRETCH_M) {
          this.launch();
        }
      }
      if (this.marble.braking && !this.keySpace?.isDown) {
        this.setGravityBrake(false);
      }
    };

    this.input.on('pointerup', endDrag);
    this.input.on('pointerupoutside', endDrag);
  }

  /** Projects screen coordinates onto the unit launch direction vector (in world meters) */
  private projectPointerAlongChute(sx: number, sy: number): number {
    const wx = (sx - this.originPxX) / this.pxPerMeter;
    const wy = (this.originPxY - sy) / this.pxPerMeter;
    return wx * Math.cos(LAUNCH_ANGLE_RAD) + wy * Math.sin(LAUNCH_ANGLE_RAD);
  }

  private updateLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Reserve right panel width matching CSS breakpoints
    let panelW = 314;
    if (h <= 460) {
      panelW = 268;
    } else if (w <= 900) {
      panelW = 260;
    }

    this.playAreaW = Math.max(320, w - panelW);
    this.playAreaH = Math.max(260, h);

    // Fit world bounds (WORLD_MIN_X..WORLD_MAX_X, WORLD_MIN_Y..WORLD_MAX_Y) into playAreaW x playAreaH
    const topSafe = h <= 460 ? 44 : 58;
    const bottomSafe = h <= 460 ? 20 : 42;
    const sideSafe = 20;

    const availW = this.playAreaW - sideSafe * 2;
    const availH = this.playAreaH - topSafe - bottomSafe;

    const worldSpanX = WORLD_MAX_X - WORLD_MIN_X;
    const worldSpanY = WORLD_MAX_Y - WORLD_MIN_Y;

    this.pxPerMeter = Math.min(availW / worldSpanX, availH / worldSpanY);

    const usedW = worldSpanX * this.pxPerMeter;
    const usedH = worldSpanY * this.pxPerMeter;

    this.originPxX = sideSafe + (availW - usedW) * 0.5 - WORLD_MIN_X * this.pxPerMeter;
    this.originPxY = topSafe + (availH - usedH) * 0.5 + WORLD_MAX_Y * this.pxPerMeter;

    // Cover entire canvas with background image cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(this.playAreaW * 0.5, h * 0.5);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setScale(coverScale);
      this.bgImage.setPosition(w * 0.5, h * 0.5);
    }

    // Scale sprites proportionally to pxPerMeter
    const marbleSize = Math.max(18, this.pxPerMeter * 0.44);
    if (this.marbleSprite) {
      this.marbleSprite.setDisplaySize(marbleSize, marbleSize);
    }

    const cupWidth = Math.max(48, this.pxPerMeter * 1.24);
    for (const cv of this.cupVisuals) {
      cv.sprite.setDisplaySize(cupWidth, cupWidth);
    }

    for (let i = 0; i < this.bumperSprites.length; i++) {
      const b = this.bumpers[i];
      if (!b) continue;
      const d = Math.max(30, b.radiusM * 2 * this.pxPerMeter);
      this.bumperSprites[i].setDisplaySize(d, d);
    }

    if (this.plungerSprite) {
      const pSize = Math.max(38, this.pxPerMeter * 0.92);
      this.plungerSprite.setDisplaySize(pSize, pSize);
      this.plungerSprite.setRotation(-LAUNCH_ANGLE_RAD);
    }

    if (this.craftsmanSprite) {
      const cHeight = Math.max(76, Math.min(165, this.pxPerMeter * 2.35));
      const aspect = this.craftsmanSprite.width / this.craftsmanSprite.height;
      this.craftsmanSprite.setDisplaySize(cHeight * aspect, cHeight);
    }
  }

  private worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return {
      x: this.originPxX + wx * this.pxPerMeter,
      y: this.originPxY - wy * this.pxPerMeter,
    };
  }

  // ---- Public Actions ----

  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    if (this.screenMode !== 'playing') {
      this.screenMode = 'playing';
      this.audio?.playSfx('select', 1.15);
      this.emitState();
    }
  }

  public selectSpring(index: number): void {
    const clamped = Math.max(0, Math.min(SPRINGS.length - 1, Math.floor(index)));
    if (clamped === this.selectedSpringIndex) return;
    this.selectedSpringIndex = clamped;
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('select', 0.9 + clamped * 0.12);
    this.emitState();
  }

  public setPullBack(xMeters: number, withTick = false): void {
    const clamped = clampStretch(xMeters);
    if (clamped === this.pullBackX) return;
    this.pullBackX = clamped;
    if (withTick) {
      const pitch = 0.8 + ((clamped - MIN_STRETCH_M) / (MAX_STRETCH_M - MIN_STRETCH_M)) * 0.65;
      this.audio?.playSfx('tick', pitch);
    }
    this.emitState();
  }

  public launch(): void {
    if (this.screenMode !== 'playing') return;
    if (this.marble.phase !== 'ready') return;

    this.audio?.unlockAndStartBgm();
    const spring = SPRINGS[this.selectedSpringIndex];
    const v0 = computeLaunchSpeed(spring.k, this.pullBackX);

    this.launches += 1;
    this.marble.phase = 'airborne';
    this.marble.x = 0;
    this.marble.y = 0;
    this.marble.vx = v0 * Math.cos(LAUNCH_ANGLE_RAD);
    this.marble.vy = v0 * Math.sin(LAUNCH_ANGLE_RAD);
    this.marble.brakeCharge = 1.0;
    this.marble.braking = false;
    this.marble.usedBrakeThisShot = false;
    this.marble.bumperHitsThisShot = 0;
    this.marble.flightTime = 0;
    this.trailPoints = [];

    // Trigger bright electric launch flare along the spring coils!
    this.launchFlareTimer = 0.42;
    this.springRecoilPhase = 1.0;

    const mouth = this.worldToScreen(0, 0);
    this.spawnSparks(mouth.x, mouth.y, spring.colorNum, 26, 260);
    this.spawnSparks(mouth.x, mouth.y, 0xffffff, 12, 180);

    const rate = 0.88 + (spring.k / 180) * 0.35;
    this.audio?.playSfx('launch', rate);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(18);
      } catch {
        // Ignore on unsupported devices
      }
    }
    this.emitState();
  }

  public setGravityBrake(active: boolean): void {
    if (this.marble.phase !== 'airborne') {
      this.marble.braking = false;
      this.emitState();
      return;
    }
    if (active && this.marble.brakeCharge > 0.02) {
      if (!this.marble.braking) {
        this.audio?.playSfx('brake');
      }
      this.marble.braking = true;
    } else {
      this.marble.braking = false;
    }
    this.emitState();
  }

  public resetMarbleToChute(): void {
    this.marble.phase = 'ready';
    this.marble.x = 0;
    this.marble.y = 0;
    this.marble.vx = 0;
    this.marble.vy = 0;
    this.marble.brakeCharge = 1.0;
    this.marble.braking = false;
    this.marble.usedBrakeThisShot = false;
    this.marble.bumperHitsThisShot = 0;
    this.marble.flightTime = 0;
    this.autoResetTimer = 0;
    this.emitState();
  }

  public toggleMute(): void {
    this.audio?.toggleMute();
    this.emitState();
  }

  public getStateSnapshot(): GameStateSnapshot {
    const spring = SPRINGS[this.selectedSpringIndex];
    const forceN = computeForce(spring.k, this.pullBackX);
    const elasticPE = computeElasticPE(spring.k, this.pullBackX);
    const launchSpeed = computeLaunchSpeed(spring.k, this.pullBackX);
    const primaryCup = this.cups[0];
    return {
      screen: this.screenMode,
      score: this.score,
      highScore: this.highScore,
      launches: this.launches,
      hits: this.hits,
      streak: this.streak,
      bestStreak: this.bestStreak,
      accuracy: this.launches > 0 ? Math.round((this.hits / this.launches) * 100) : 0,
      selectedSpringIndex: this.selectedSpringIndex,
      springK: spring.k,
      pullBackX: this.pullBackX,
      forceN,
      elasticPE,
      launchSpeed,
      targetPE: primaryCup ? primaryCup.idealPE : 8.0,
      phase: this.marble.phase,
      brakeCharge: this.marble.brakeCharge,
      braking: this.marble.braking,
      muted: this.audio ? this.audio.isMuted() : false,
      player: {
        x: Math.round(this.marble.x * 100) / 100,
        y: Math.round(this.marble.y * 100) / 100,
        vx: Math.round(this.marble.vx * 100) / 100,
        vy: Math.round(this.marble.vy * 100) / 100,
      },
    };
  }

  private emitState(): void {
    this.bus.emit('state', this.getStateSnapshot());
  }

  // ---- Main Update & Deterministic Sim ----

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.handleContinuousInputs(dt);
    this.stepSimulation(dt);
    this.renderFrame();
  }

  private handleContinuousInputs(dt: number): void {
    if (this.screenMode !== 'playing') return;

    // Keyboard pull-back stretch adjustment
    if (this.marble.phase === 'ready') {
      let dir = 0;
      if (this.keyRight?.isDown || this.keyDown?.isDown || this.keyD?.isDown || this.keyS?.isDown) {
        dir += 1;
      }
      if (this.keyLeft?.isDown || this.keyUp?.isDown || this.keyA?.isDown || this.keyW?.isDown) {
        dir -= 1;
      }
      if (dir !== 0) {
        this.setPullBack(this.pullBackX + dir * 0.34 * dt, true);
      }
    }

    // Hardware gamepad polling
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      const axisX = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
      if (axisX !== 0 && this.marble.phase === 'ready') {
        this.setPullBack(this.pullBackX + axisX * 0.36 * dt, true);
      }
      const btnA = Boolean(pad.buttons[0]?.pressed);
      if (btnA && !this.prevPadA) {
        if (this.marble.phase === 'ready') this.launch();
      }
      if (this.marble.phase === 'airborne') {
        if (btnA !== this.marble.braking && !this.keySpace?.isDown) {
          this.setGravityBrake(btnA);
        }
      }
      this.prevPadA = btnA;

      const btnLB = Boolean(pad.buttons[4]?.pressed);
      const btnRB = Boolean(pad.buttons[5]?.pressed);
      if (btnLB && !this.prevPadLB) {
        this.selectSpring((this.selectedSpringIndex + SPRINGS.length - 1) % SPRINGS.length);
      }
      if (btnRB && !this.prevPadRB) {
        this.selectSpring((this.selectedSpringIndex + 1) % SPRINGS.length);
      }
      this.prevPadLB = btnLB;
      this.prevPadRB = btnRB;
    }
  }

  public stepSimulation(dt: number): void {
    this.pulseClock += dt;

    if (this.launchFlareTimer > 0) {
      this.launchFlareTimer = Math.max(0, this.launchFlareTimer - dt);
    }
    if (this.springRecoilPhase > 0) {
      this.springRecoilPhase = Math.max(0, this.springRecoilPhase - dt * 2.4);
    }
    if (this.craftsmanCheerTimer > 0) {
      this.craftsmanCheerTimer = Math.max(0, this.craftsmanCheerTimer - dt);
    }

    // Smoothly glide shifting cups to their new target positions
    for (const cup of this.cups) {
      const lerpFactor = 1 - Math.exp(-6.5 * dt);
      cup.x += (cup.targetX - cup.x) * lerpFactor;
      cup.y += (cup.targetY - cup.y) * lerpFactor;
    }

    // Decay bumper hit flashes
    for (const b of this.bumpers) {
      if (b.hitFlash > 0) {
        b.hitFlash = Math.max(0, b.hitFlash - dt * 3.5);
      }
    }

    // Step marble physics in small substeps for crisp collisions
    if (this.marble.phase === 'airborne') {
      const substeps = 3;
      const subDt = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        const ev = stepMarblePhysics(this.marble, this.cups, this.bumpers, subDt);

        if (ev.hitBumper) {
          const bp = this.worldToScreen(ev.hitBumper.x, ev.hitBumper.y);
          this.spawnSparks(bp.x, bp.y, 0xf472b6, 14, 200);
          this.audio?.playSfx('bumper', 0.95 + Math.random() * 0.2);
          this.score += 10;
          this.spawnFloatingText(bp.x, bp.y - 18, '+10 BUMPER', '#f472b6');
        }

        if (ev.bouncedWall) {
          const mp = this.worldToScreen(this.marble.x, this.marble.y);
          this.spawnSparks(mp.x, mp.y, 0x22d3ee, 8, 120);
          this.audio?.playSfx('tick', 0.7);
        }

        if (ev.scoredCup) {
          this.handleCupScored(ev.scoredCup);
          break;
        }

        if (ev.missed) {
          this.handleMiss();
          break;
        }
      }

      // Record marble trail
      const mp = this.worldToScreen(this.marble.x, this.marble.y);
      this.trailPoints.push({ x: mp.x, y: mp.y, braking: this.marble.braking });
      if (this.trailPoints.length > 34) {
        this.trailPoints.shift();
      }

      if (this.marble.braking && Math.random() < 0.7) {
        this.spawnSparks(mp.x, mp.y, 0x22d3ee, 2, 70);
      }

      // Emit state periodically while airborne for smooth HUD brake meter updates
      this.emitState();
    } else if (this.marble.phase === 'scored' || this.marble.phase === 'missed') {
      this.autoResetTimer -= dt;
      if (this.autoResetTimer <= 0) {
        this.resetMarbleToChute();
      }
    }

    // Update spark particles
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= dt;
      if (sp.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vy += 320 * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
    }

    // Update floating score popups
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        ft.text.destroy();
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.text.y += ft.vy * dt;
      ft.text.setAlpha(Math.min(1, ft.life / (ft.maxLife * 0.45)));
    }
  }

  private handleCupScored(cup: CupTarget): void {
    this.hits += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);

    const streakBonus = Math.min(100, (this.streak - 1) * 25);
    const pureBonus = !this.marble.usedBrakeThisShot ? 50 : 0;
    const totalPts = cup.points + streakBonus + pureBonus;
    this.score += totalPts;
    this.highScore = Math.max(this.highScore, this.score);

    const pos = this.worldToScreen(cup.x, cup.y);
    this.spawnSparks(pos.x, pos.y, cup.colorNum, 34, 290);
    this.spawnSparks(pos.x, pos.y, 0xffffff, 14, 180);

    this.spawnFloatingText(pos.x, pos.y - 34, `+${totalPts} ${cup.label}!`, cup.colorHex);
    if (pureBonus > 0) {
      this.spawnFloatingText(pos.x, pos.y - 56, 'PURE CALIBRATION +50', '#4ade80');
    } else if (this.streak >= 2) {
      this.spawnFloatingText(pos.x, pos.y - 56, `${this.streak}x STREAK!`, '#fbbf24');
    }

    this.craftsmanCheerTimer = 1.1;
    this.audio?.playSfx('score');
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate([20, 30, 25]);
      } catch {
        // Ignore
      }
    }

    // Shift all scoring cups to fresh reachable positions after every successful launch!
    this.roundIndex += 1;
    const nextLayout = generateCupLayout(this.roundIndex, this.cups);
    this.cups = nextLayout.cups;
    this.bumpers = nextLayout.bumpers;
    this.createBumperVisuals();
    this.updateLayout();

    // Update cup sub-badges with new ideal energy cues
    for (let i = 0; i < this.cups.length; i++) {
      const cv = this.cupVisuals[i];
      if (cv) {
        cv.subBadge.setText(`${this.cups[i].idealPE.toFixed(1)} J`);
      }
    }

    this.autoResetTimer = 1.05;
    this.bus.emit('milestone', { highScore: this.highScore, bestStreak: this.bestStreak });
    this.emitState();
  }

  private handleMiss(): void {
    this.streak = 0;
    this.audio?.playSfx('miss');
    const mp = this.worldToScreen(Math.max(0.5, Math.min(9.5, this.marble.x)), 0.1);
    this.spawnFloatingText(mp.x, mp.y - 20, 'RECALIBRATE!', '#94a3b8');
    this.autoResetTimer = 0.65;
    this.emitState();
  }

  private spawnSparks(x: number, y: number, color: number, count: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const mag = (0.35 + Math.random() * 0.65) * speed;
      const maxLife = 0.28 + Math.random() * 0.38;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * mag,
        vy: Math.sin(angle) * mag - 40,
        life: maxLife,
        maxLife,
        color,
        size: 2.2 + Math.random() * 2.8,
      });
    }
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string): void {
    const text = this.add
      .text(x, y, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#040816',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(20);
    this.floatingTexts.push({
      text,
      vy: -42,
      life: 1.15,
      maxLife: 1.15,
    });
  }

  // ---- Render Frame ----

  private renderFrame(): void {
    const g = this.playfieldGfx;
    const vfx = this.vfxGfx;
    g.clear();
    vfx.clear();

    const spring = SPRINGS[this.selectedSpringIndex];
    const cosA = Math.cos(LAUNCH_ANGLE_RAD);
    const sinA = Math.sin(LAUNCH_ANGLE_RAD);

    // 1. Subtle coordinate grid markings in world meters (every 2m)
    g.lineStyle(1, 0x22d3ee, 0.08);
    for (let mx = 0; mx <= 10; mx += 2) {
      const bot = this.worldToScreen(mx, WORLD_MIN_Y + 0.1);
      const top = this.worldToScreen(mx, WORLD_MAX_Y - 0.1);
      g.beginPath();
      g.moveTo(bot.x, bot.y);
      g.lineTo(top.x, top.y);
      g.strokePath();
    }
    for (let my = 0; my <= 5; my += 1) {
      const left = this.worldToScreen(WORLD_MIN_X + 0.2, my);
      const right = this.worldToScreen(WORLD_MAX_X - 0.2, my);
      g.beginPath();
      g.moveTo(left.x, left.y);
      g.lineTo(right.x, right.y);
      g.strokePath();
    }

    // 2. Pinball playfield glowing boundary frame
    const bl = this.worldToScreen(WORLD_MIN_X + 0.1, WORLD_MIN_Y + 0.05);
    const tr = this.worldToScreen(WORLD_MAX_X - 0.1, WORLD_MAX_Y - 0.05);
    g.lineStyle(2.5, 0x22d3ee, 0.35);
    g.strokeRoundedRect(bl.x, tr.y, tr.x - bl.x, bl.y - tr.y, 12);

    // 3. Launch Chute & Coiled Metallic Spring
    // Anchor block is at -1.55m along chute axis; mouth is at 0m
    const chuteBackDist = -1.55;
    // Compression pulls plunger striker back from resting position (-0.28m) up to (-1.18m)
    let visualPullM = this.pullBackX;
    if (this.marble.phase !== 'ready') {
      // Damped spring recoil oscillation after launch
      const recoil = Math.sin(this.springRecoilPhase * Math.PI * 5) * this.springRecoilPhase * 0.14;
      visualPullM = Math.max(0.02, 0.08 + recoil);
    }
    const strikerDist = -0.22 - (visualPullM / MAX_STRETCH_M) * 0.92;

    const anchorPt = this.worldToScreen(chuteBackDist * cosA, chuteBackDist * sinA);
    const mouthPt = this.worldToScreen(0.18 * cosA, 0.18 * sinA);
    const strikerPt = this.worldToScreen(strikerDist * cosA, strikerDist * sinA);

    // Chute side rails (parallel to chute axis)
    const railOffsetPx = Math.max(15, this.pxPerMeter * 0.28);
    const perpX = -Math.sin(LAUNCH_ANGLE_RAD) * railOffsetPx;
    const perpY = -Math.cos(LAUNCH_ANGLE_RAD) * railOffsetPx;

    // Dark chute interior trough
    g.fillStyle(0x070d22, 0.88);
    g.beginPath();
    g.moveTo(anchorPt.x + perpX, anchorPt.y + perpY);
    g.lineTo(mouthPt.x + perpX, mouthPt.y + perpY);
    g.lineTo(mouthPt.x - perpX, mouthPt.y - perpY);
    g.lineTo(anchorPt.x - perpX, anchorPt.y - perpY);
    g.closePath();
    g.fillPath();

    // Brushed metallic chute rails with neon cyan trim
    g.lineStyle(4, 0x334155, 1);
    g.beginPath();
    g.moveTo(anchorPt.x + perpX, anchorPt.y + perpY);
    g.lineTo(mouthPt.x + perpX, mouthPt.y + perpY);
    g.moveTo(anchorPt.x - perpX, anchorPt.y - perpY);
    g.lineTo(mouthPt.x - perpX, mouthPt.y - perpY);
    g.strokePath();

    g.lineStyle(1.6, spring.colorNum, 0.85);
    g.beginPath();
    g.moveTo(anchorPt.x + perpX, anchorPt.y + perpY);
    g.lineTo(mouthPt.x + perpX, mouthPt.y + perpY);
    g.moveTo(anchorPt.x - perpX, anchorPt.y - perpY);
    g.lineTo(mouthPt.x - perpX, mouthPt.y - perpY);
    g.strokePath();

    // Coiled Metallic Spring zig-zag between anchorPt and strikerPt
    this.drawCoiledSpring(g, anchorPt.x, anchorPt.y, strikerPt.x, strikerPt.y, railOffsetPx * 0.68, spring);

    // Bright electric energy flare illuminating the coils on launch!
    if (this.launchFlareTimer > 0) {
      const alpha = this.launchFlareTimer / 0.42;
      vfx.lineStyle(8, spring.colorNum, alpha * 0.55);
      vfx.beginPath();
      vfx.moveTo(anchorPt.x, anchorPt.y);
      vfx.lineTo(mouthPt.x, mouthPt.y);
      vfx.strokePath();

      // Jagged electric arc along coils
      vfx.lineStyle(2.5, 0xffffff, alpha * 0.95);
      vfx.beginPath();
      vfx.moveTo(anchorPt.x, anchorPt.y);
      const segs = 7;
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        const bx = Phaser.Math.Linear(anchorPt.x, mouthPt.x, t);
        const by = Phaser.Math.Linear(anchorPt.y, mouthPt.y, t);
        const jitter = (Math.random() - 0.5) * railOffsetPx * 1.4;
        vfx.lineTo(bx + (perpX / railOffsetPx) * jitter, by + (perpY / railOffsetPx) * jitter);
      }
      vfx.lineTo(mouthPt.x, mouthPt.y);
      vfx.strokePath();
    }

    // Position Plunger Handle sprite at strikerPt
    this.plungerSprite.setPosition(strikerPt.x, strikerPt.y);

    // Position Craftsman beside the launch console
    const craftsmanBase = this.worldToScreen(-1.05, -0.68);
    const cheerHop = this.craftsmanCheerTimer > 0 ? Math.abs(Math.sin(this.craftsmanCheerTimer * Math.PI * 5)) * 14 : 0;
    this.craftsmanSprite.setPosition(craftsmanBase.x, craftsmanBase.y - cheerHop);

    // 4. Short dotted launch vector preview when ready (first 0.34s only, preserving the physics puzzle!)
    if (this.marble.phase === 'ready') {
      const steps = 8;
      for (let i = 1; i <= steps; i++) {
        const t = i * 0.044;
        const pt = sampleTrajectory(spring.k, this.pullBackX, t);
        const sp = this.worldToScreen(pt.x, pt.y);
        const alpha = (1 - i / (steps + 1)) * 0.85;
        g.fillStyle(spring.colorNum, alpha);
        g.fillCircle(sp.x, sp.y, Math.max(2.2, 4.2 - i * 0.25));
      }
    }

    // 5. Render Elevated Scoring Cups + Glowing Rim Rings + Support Rails
    for (let i = 0; i < this.cups.length; i++) {
      const cup = this.cups[i];
      const cv = this.cupVisuals[i];
      if (!cv) continue;

      const cp = this.worldToScreen(cup.x, cup.y);
      cv.sprite.setPosition(cp.x, cp.y);

      const rimRx = cup.rimRadiusM * this.pxPerMeter * 0.88;
      const rimRy = rimRx * 0.24;

      // Subtle vertical guide rail behind cup
      g.lineStyle(2, cup.colorNum, 0.22);
      g.beginPath();
      g.moveTo(cp.x, cp.y + this.pxPerMeter * 0.45);
      g.lineTo(cp.x, bl.y);
      g.strokePath();

      // Pulsing beacon ring on Primary Target
      const pulse = 0.55 + 0.45 * Math.sin(this.pulseClock * 5.2 + i);
      if (cup.role === 'primary') {
        vfx.lineStyle(3, cup.colorNum, 0.45 + pulse * 0.45);
        vfx.strokeEllipse(cp.x, cp.y - this.pxPerMeter * 0.08, rimRx * 2.25, rimRy * 2.4);
      }

      // Glowing color-coded lip accent
      vfx.lineStyle(2.4, cup.colorNum, 0.85);
      vfx.strokeEllipse(cp.x, cp.y - this.pxPerMeter * 0.08, rimRx * 1.95, rimRy * 1.95);

      cv.badge.setPosition(cp.x, cp.y - this.pxPerMeter * 0.36);
      cv.subBadge.setPosition(cp.x, cp.y + this.pxPerMeter * 0.72);
    }

    // 6. Render Bumpers with hit flash
    for (let i = 0; i < this.bumpers.length; i++) {
      const b = this.bumpers[i];
      const sprite = this.bumperSprites[i];
      if (!sprite) continue;
      const bp = this.worldToScreen(b.x, b.y);
      sprite.setPosition(bp.x, bp.y);
      const bumpScaleBoost = 1 + b.hitFlash * 0.22;
      const baseD = Math.max(30, b.radiusM * 2 * this.pxPerMeter);
      sprite.setDisplaySize(baseD * bumpScaleBoost, baseD * bumpScaleBoost);
      if (b.hitFlash > 0.05) {
        vfx.lineStyle(3, 0xf472b6, b.hitFlash);
        vfx.strokeCircle(bp.x, bp.y, baseD * 0.58 * bumpScaleBoost);
      }
    }

    // 7. Render Marble Trail, Gravity Brake Field & Marble Sprite
    if (this.marble.phase === 'ready') {
      const readyDist = strikerDist + 0.25;
      const mp = this.worldToScreen(readyDist * cosA, readyDist * sinA);
      this.marbleSprite.setPosition(mp.x, mp.y);
      this.marbleSprite.setVisible(true);
    } else if (this.marble.phase === 'airborne' || this.marble.phase === 'scored') {
      const mp = this.worldToScreen(this.marble.x, this.marble.y);
      this.marbleSprite.setPosition(mp.x, mp.y);
      this.marbleSprite.setVisible(true);
      this.marbleSprite.rotation += (this.marble.vx * 0.04);

      // Motion trail
      for (let i = 1; i < this.trailPoints.length; i++) {
        const p0 = this.trailPoints[i - 1];
        const p1 = this.trailPoints[i];
        const frac = i / this.trailPoints.length;
        const col = p1.braking ? 0x22d3ee : spring.colorNum;
        vfx.lineStyle(Math.max(1.5, frac * 6.5), col, frac * 0.65);
        vfx.beginPath();
        vfx.moveTo(p0.x, p0.y);
        vfx.lineTo(p1.x, p1.y);
        vfx.strokePath();
      }

      // Gravity Brake electric cyan ring aura
      if (this.marble.braking) {
        const ringR = Math.max(18, this.pxPerMeter * 0.42) + Math.sin(this.pulseClock * 26) * 4;
        vfx.fillStyle(0x22d3ee, 0.2);
        vfx.fillCircle(mp.x, mp.y, ringR * 1.15);
        vfx.lineStyle(3, 0x67e8f9, 0.95);
        vfx.strokeCircle(mp.x, mp.y, ringR);
        vfx.lineStyle(1.8, 0xffffff, 0.75);
        vfx.strokeCircle(mp.x, mp.y, ringR * 0.68);
      }
    } else {
      this.marbleSprite.setVisible(false);
    }

    // 8. Render Sparks
    for (const sp of this.sparks) {
      const alpha = Math.max(0, sp.life / sp.maxLife);
      vfx.fillStyle(sp.color, alpha);
      vfx.fillCircle(sp.x, sp.y, sp.size * alpha);
    }
  }

  private drawCoiledSpring(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    radiusPx: number,
    spring: (typeof SPRINGS)[number]
  ): void {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 6) return;

    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;

    const turns = spring.coilTurns;
    const points: Array<{ x: number; y: number }> = [{ x: x0, y: y0 }];
    for (let i = 0; i < turns; i++) {
      const t = (i + 0.5) / turns;
      const side = i % 2 === 0 ? 1 : -1;
      points.push({
        x: x0 + ux * (len * t) + nx * radiusPx * side,
        y: y0 + uy * (len * t) + ny * radiusPx * side,
      });
    }
    points.push({ x: x1, y: y1 });

    // Energy glow intensity scales quadratically with compression!
    const compressionFrac = (this.pullBackX - MIN_STRETCH_M) / (MAX_STRETCH_M - MIN_STRETCH_M);
    const glowAlpha = 0.22 + compressionFrac * compressionFrac * 0.58;

    // Outer neon energy aura around coils
    g.lineStyle(spring.coilThickness + 6, spring.colorNum, glowAlpha);
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
    g.strokePath();

    // Brushed metallic spring steel core
    g.lineStyle(spring.coilThickness, 0xcbd5e1, 1);
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
    g.strokePath();

    // Specular neon highlight wire
    g.lineStyle(Math.max(1.2, spring.coilThickness * 0.35), spring.colorNum, 0.95);
    g.beginPath();
    g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) g.lineTo(points[i].x, points[i].y);
    g.strokePath();
  }
}
