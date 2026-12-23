import Phaser from 'phaser';
import { LabAudioEngine } from '../audio';
import { computeLayout, LabLayout, Rect } from '../layout';
import {
  BOOST_DURATION,
  BOOST_MULTIPLIER,
  evaluateTargetPosition,
  evaluateTargetVelocity,
  getRankForAccuracy,
  getSegmentIndex,
  LEVELS,
  THROTTLE_SPEEDS,
  TRACK_MAX_M,
  TRACK_MIN_M,
} from '../levels';
import { loadProgress, saveProgress } from '../platform';
import {
  BoostSpawn,
  GameStateSnapshot,
  LevelConfig,
  SavedProgress,
  ScreenState,
  ThrottleTier,
} from '../types';

interface TraceSample {
  t: number;
  x: number;
  onTrack: boolean;
}

interface PulseRipple {
  t: number;
  x: number;
  age: number;
  maxAge: number;
}

interface FloatingCallout {
  text: string;
  x: number;
  y: number;
  color: string;
  age: number;
  maxAge: number;
}

interface ButtonSpec {
  id: string;
  tier?: ThrottleTier;
  isBoost?: boolean;
  label: string;
  shortLabel: string;
  speedText: string;
  keyHint: string;
  accent: number;
}

const CONTROL_BUTTONS: ButtonSpec[] = [
  { id: 'rev_fast', tier: -2, label: '<< REV FAST', shortLabel: '<< REV', speedText: '-4.0 m/s', keyHint: '1 / Q', accent: 0x38bdf8 },
  { id: 'rev_slow', tier: -1, label: '< REV SLOW', shortLabel: '< REV', speedText: '-2.0 m/s', keyHint: '2 / A', accent: 0x22d3ee },
  { id: 'stop', tier: 0, label: '■ STOP / HOLD', shortLabel: '■ STOP', speedText: '0.0 m/s', keyHint: '3 / S', accent: 0x94a3b8 },
  { id: 'fwd_slow', tier: 1, label: 'FWD SLOW >', shortLabel: 'FWD >', speedText: '+2.0 m/s', keyHint: '4 / D', accent: 0x22d3ee },
  { id: 'fwd_fast', tier: 2, label: 'FWD FAST >>', shortLabel: 'FAST >>', speedText: '+4.0 m/s', keyHint: '5 / E', accent: 0x00f5ff },
  { id: 'boost', isBoost: true, label: '⚡ BOOST', shortLabel: '⚡ BOOST', speedText: '1.5× SPD', keyHint: 'SPACE', accent: 0xffbe0b },
];

export class LabScene extends Phaser.Scene {
  private audio = new LabAudioEngine();
  private layout!: LabLayout;
  private progress: SavedProgress = {
    unlockedLevel: 1,
    highScore: 0,
    bestAccuracy: {},
    bestRank: {},
  };

  // Game state
  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];
  private simTime = 0;
  private score = 0;
  private runScore = 0;
  private lives = 3;
  private droidX = 2;
  private droidVel = 0;
  private wheelAngle = 0;
  private latchedTier: ThrottleTier = 0;
  private activeTier: ThrottleTier = 0;
  private boostCharges = 0;
  private boostTimer = 0;
  private glitchIntensity = 0;
  private onTrack = true;
  private currentDeviation = 0;
  private totalSamples = 0;
  private onTrackSamples = 0;
  private accuracy = 100;
  private vertexHits = 0;
  private vertexTotal = 0;
  private checkedVertices = new Set<number>();
  private trace: TraceSample[] = [];
  private ripples: PulseRipple[] = [];
  private callouts: FloatingCallout[] = [];
  private activeBoostSpawns: BoostSpawn[] = [];
  private sampleAccum = 0;
  private titleAnimTime = 0;
  private paused = false;
  private prevGamepadBoost = false;

  // Input keys
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    three: Phaser.Input.Keyboard.Key;
    four: Phaser.Input.Keyboard.Key;
    five: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
    m: Phaser.Input.Keyboard.Key;
  };
  private wasDirectionalHeld = false;

  // Display objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private hallwayBgMaskGfx!: Phaser.GameObjects.Graphics;
  private leftEmitter!: Phaser.GameObjects.Image;
  private rightEmitter!: Phaser.GameObjects.Image;
  private droidSprite!: Phaser.GameObjects.Image;
  private boostSprites: Map<string, Phaser.GameObjects.Image> = new Map();

  private frameGfx!: Phaser.GameObjects.Graphics;
  private hallwayGfx!: Phaser.GameObjects.Graphics;
  private graphGfx!: Phaser.GameObjects.Graphics;
  private glitchGfx!: Phaser.GameObjects.Graphics;
  private controlsGfx!: Phaser.GameObjects.Graphics;
  private overlayGfx!: Phaser.GameObjects.Graphics;

  // Dynamic text pools / HUD text
  private hudLeftText!: Phaser.GameObjects.Text;
  private hudAccText!: Phaser.GameObjects.Text;
  private hudTimeText!: Phaser.GameObjects.Text;
  private hudBoostText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudMuteText!: Phaser.GameObjects.Text;
  private hudResetText!: Phaser.GameObjects.Text;
  private hudMuteRect: Rect = { x: 0, y: 0, w: 0, h: 0 };
  private hudResetRect: Rect = { x: 0, y: 0, w: 0, h: 0 };

  private droidTagText!: Phaser.GameObjects.Text;
  private warningText!: Phaser.GameObjects.Text;
  private graphTitleText!: Phaser.GameObjects.Text;
  private yAxisLabel!: Phaser.GameObjects.Text;
  private xAxisLabel!: Phaser.GameObjects.Text;
  private axisTickTexts: Phaser.GameObjects.Text[] = [];
  private trackTickTexts: Phaser.GameObjects.Text[] = [];
  private hintTexts: Phaser.GameObjects.Text[] = [];
  private controlLabelTexts: Phaser.GameObjects.Text[] = [];
  private controlSubTexts: Phaser.GameObjects.Text[] = [];
  private calloutTexts: Phaser.GameObjects.Text[] = [];

  // Overlay UI elements (title & end-of-level modals)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayHitRects: Array<{ rect: Rect; action: () => void }> = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LabScene' });
  }

  public preload(): void {
    this.load.image('lab_hallway', 'assets/backgrounds/lab_hallway.png');
    this.load.image('droid', 'assets/sprites/droid.png');
    this.load.image('laser_emitter', 'assets/sprites/laser_emitter.png');
    this.load.image('boost_cell', 'assets/sprites/boost_cell.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.paused = false;
    this.titleAnimTime = 0;
    this.overlayHitRects = [];
    this.boostSprites.clear();
    this.axisTickTexts = [];
    this.trackTickTexts = [];
    this.hintTexts = [];
    this.controlLabelTexts = [];
    this.controlSubTexts = [];
    this.calloutTexts = [];

    this.layout = computeLayout(this.scale.width, this.scale.height);

    // Load saved progress asynchronously without blocking boot
    void loadProgress().then((p) => {
      this.progress = p;
      if (this.screen === 'title') {
        this.rebuildOverlay();
      }
    });

    // Background hallway image (masked to hallway band)
    this.bgTile = this.add.tileSprite(0, 0, this.layout.hallway.w, this.layout.hallway.h, 'lab_hallway');
    this.bgTile.setOrigin(0, 0).setDepth(1).setAlpha(0.75);

    this.hallwayBgMaskGfx = this.add.graphics().setDepth(0);

    // Graphics layers in clean depth order
    this.frameGfx = this.add.graphics().setDepth(2);
    this.hallwayGfx = this.add.graphics().setDepth(5);

    // Sprites inside the hallway
    this.leftEmitter = this.add.image(0, 0, 'laser_emitter').setOrigin(0.5, 1).setDepth(6);
    this.rightEmitter = this.add.image(0, 0, 'laser_emitter').setOrigin(0.5, 1).setDepth(6);
    this.droidSprite = this.add.image(0, 0, 'droid').setOrigin(0.5, 0.94).setDepth(8);

    this.graphGfx = this.add.graphics().setDepth(10);
    this.glitchGfx = this.add.graphics().setDepth(14);
    this.controlsGfx = this.add.graphics().setDepth(16);

    // HUD Texts
    this.hudLeftText = this.add
      .text(0, 0, '', { fontFamily: 'ChakraPetch', fontSize: '18px', color: '#00f5ff' })
      .setDepth(18)
      .setOrigin(0, 0.5);
    this.hudAccText = this.add
      .text(0, 0, '', { fontFamily: 'SpaceMono', fontSize: '15px', fontStyle: 'bold', color: '#e2f8ff' })
      .setDepth(18)
      .setOrigin(0.5, 0.5);
    this.hudTimeText = this.add
      .text(0, 0, '', { fontFamily: 'SpaceMono', fontSize: '15px', fontStyle: 'bold', color: '#38bdf8' })
      .setDepth(18)
      .setOrigin(0.5, 0.5);
    this.hudBoostText = this.add
      .text(0, 0, '', { fontFamily: 'SpaceMono', fontSize: '14px', fontStyle: 'bold', color: '#ffbe0b' })
      .setDepth(18)
      .setOrigin(0.5, 0.5);
    this.hudScoreText = this.add
      .text(0, 0, '', { fontFamily: 'SpaceMono', fontSize: '15px', fontStyle: 'bold', color: '#ffbe0b' })
      .setDepth(18)
      .setOrigin(1, 0.5);
    this.hudMuteText = this.add
      .text(0, 0, 'SFX ON', { fontFamily: 'SpaceMono', fontSize: '12px', fontStyle: 'bold', color: '#00f5ff' })
      .setDepth(18)
      .setOrigin(0.5, 0.5);
    this.hudResetText = this.add
      .text(0, 0, 'RETRY', { fontFamily: 'SpaceMono', fontSize: '12px', fontStyle: 'bold', color: '#94a3b8' })
      .setDepth(18)
      .setOrigin(0.5, 0.5);

    this.droidTagText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#00f5ff',
        backgroundColor: '#061121cc',
        padding: { x: 5, y: 2 },
      })
      .setDepth(11)
      .setOrigin(0.5, 1);

    this.graphTitleText = this.add
      .text(0, 0, 'OSCILLOSCOPE // POSITION-TIME GRAPH', {
        fontFamily: 'ChakraPetch',
        fontSize: '13px',
        color: '#67e8f9',
      })
      .setDepth(12)
      .setOrigin(0, 0.5);

    this.yAxisLabel = this.add
      .text(0, 0, 'POS (m)', { fontFamily: 'SpaceMono', fontSize: '11px', fontStyle: 'bold', color: '#7dd3fc' })
      .setDepth(12)
      .setOrigin(0.5, 0.5)
      .setAngle(-90);

    this.xAxisLabel = this.add
      .text(0, 0, 'TIME (s)', { fontFamily: 'SpaceMono', fontSize: '11px', fontStyle: 'bold', color: '#7dd3fc' })
      .setDepth(12)
      .setOrigin(0.5, 0.5);

    this.warningText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch',
        fontSize: '16px',
        color: '#ff3b7f',
        backgroundColor: '#1a0614dd',
        padding: { x: 12, y: 5 },
      })
      .setDepth(15)
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    // Control button labels
    for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
      const lbl = this.add
        .text(0, 0, CONTROL_BUTTONS[i].label, {
          fontFamily: 'ChakraPetch',
          fontSize: '15px',
          color: '#e0f7ff',
        })
        .setDepth(18)
        .setOrigin(0.5, 0.5);
      const sub = this.add
        .text(0, 0, '', {
          fontFamily: 'SpaceMono',
          fontSize: '11px',
          color: '#7dd3fc',
        })
        .setDepth(18)
        .setOrigin(0.5, 0.5);
      this.controlLabelTexts.push(lbl);
      this.controlSubTexts.push(sub);
    }

    // Callout text pool
    for (let i = 0; i < 6; i++) {
      const ct = this.add
        .text(0, 0, '', {
          fontFamily: 'ChakraPetch',
          fontSize: '16px',
          color: '#00f5ff',
          stroke: '#04101f',
          strokeThickness: 4,
        })
        .setDepth(19)
        .setOrigin(0.5, 0.5)
        .setVisible(false);
      this.calloutTexts.push(ct);
    }

    // Overlay layer for title & results
    this.overlayGfx = this.add.graphics().setDepth(25);
    this.overlayContainer = this.add.container(0, 0).setDepth(26);

    // Keyboard setup
    const kb = this.input.keyboard;
    if (kb) {
      this.keys = {
        left: kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        up: kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        a: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        w: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        s: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        one: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        two: kb.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        three: kb.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
        four: kb.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
        five: kb.addKey(Phaser.Input.Keyboard.KeyCodes.FIVE),
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        shift: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        enter: kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
        r: kb.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        m: kb.addKey(Phaser.Input.Keyboard.KeyCodes.M),
      };

      kb.on('keydown', (ev: KeyboardEvent) => {
        this.audio.unlock();
        if (ev.repeat) return;
        const code = ev.code;

        if (code === 'KeyM') {
          this.audio.toggleMute();
          this.audio.playClick(520);
          this.updateHudTexts();
          return;
        }

        if (this.screen === 'title') {
          if (code === 'Space' || code === 'Enter') {
            this.startLevel(this.levelIndex);
          }
          return;
        }

        if (this.screen === 'levelclear' || this.screen === 'gameover') {
          if (code === 'Space' || code === 'Enter') {
            if (this.screen === 'levelclear' && this.levelIndex < LEVELS.length - 1) {
              this.startLevel(this.levelIndex + 1);
            } else {
              this.startLevel(this.levelIndex);
            }
          } else if (code === 'KeyR') {
            this.startLevel(this.levelIndex);
          }
          return;
        }

        // Playing shortcuts
        if (code === 'KeyR') {
          this.startLevel(this.levelIndex);
          return;
        }
        if (code === 'Digit1' || code === 'KeyQ') this.setLatchedTier(-2);
        else if (code === 'Digit2') this.setLatchedTier(-1);
        else if (code === 'Digit3' || code === 'KeyS' || code === 'ArrowDown') this.setLatchedTier(0);
        else if (code === 'Digit4') this.setLatchedTier(1);
        else if (code === 'Digit5' || code === 'KeyE') this.setLatchedTier(2);
        else if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
          this.triggerBoost();
        }
      });
    }

    // Pointer input for HUD buttons, throttle console, and modal overlays
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      const px = pointer.x;
      const py = pointer.y;

      // Check HUD Mute / Retry buttons
      if (this.hitRect(px, py, this.hudMuteRect)) {
        this.audio.toggleMute();
        this.audio.playClick(520);
        this.updateHudTexts();
        return;
      }
      if (this.screen === 'playing' && this.hitRect(px, py, this.hudResetRect)) {
        this.audio.playClick(460);
        this.startLevel(this.levelIndex);
        return;
      }

      // Check modal overlay buttons first
      if (this.screen !== 'playing') {
        for (const item of this.overlayHitRects) {
          if (this.hitRect(px, py, item.rect)) {
            this.audio.playClick(760);
            item.action();
            return;
          }
        }
        return;
      }

      // Check 6 throttle deck buttons
      for (let i = 0; i < this.layout.buttonRects.length; i++) {
        if (this.hitRect(px, py, this.layout.buttonRects[i])) {
          const spec = CONTROL_BUTTONS[i];
          if (spec.isBoost) {
            this.triggerBoost();
          } else if (spec.tier !== undefined) {
            this.setLatchedTier(spec.tier);
          }
          return;
        }
      }
    });

    // Responsive resize handler (cleaned up on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout = computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
      this.rebuildOverlay();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.audio.updateContinuous(0, false, 0, false);
    });

    // Initialize preview state for Level 1 on title screen
    this.prepareLevel(0, false);
    this.applyLayout();
    this.rebuildOverlay();
    this.registerGameHandle();
  }

  private registerGameHandle(): void {
    window.game = {
      state: this.buildSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.renderFrame();
        this.syncSnapshot();
      },
      pause: () => {
        this.paused = true;
        this.audio.updateContinuous(0, false, 0, false);
      },
      resume: () => {
        this.paused = false;
      },
      startLevel: (idx?: number) => {
        this.startLevel(idx ?? this.levelIndex);
      },
      setThrottle: (tier: ThrottleTier) => {
        this.setLatchedTier(tier);
      },
      triggerBoost: () => {
        this.triggerBoost();
      },
    };
  }

  private buildSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: Math.round(this.score + this.runScore),
      lives: this.lives,
      level: this.level.id,
      levelTitle: this.level.title,
      time: Number(this.simTime.toFixed(2)),
      duration: this.level.duration,
      accuracy: Number(this.accuracy.toFixed(1)),
      glitchIntensity: Number(this.glitchIntensity.toFixed(2)),
      vertexHits: this.vertexHits,
      vertexTotal: this.vertexTotal,
      muted: this.audio.muted,
      player: {
        x: Number(this.droidX.toFixed(2)),
        velocity: Number(this.droidVel.toFixed(2)),
        throttleTier: this.activeTier,
        boostCharges: this.boostCharges,
        boostTimer: Number(this.boostTimer.toFixed(2)),
        onTrack: this.onTrack,
        deviation: Number(this.currentDeviation.toFixed(2)),
      },
    };
  }

  private syncSnapshot(): void {
    if (window.game) {
      window.game.state = this.buildSnapshot();
    }
  }

  public startLevel(index: number): void {
    this.audio.unlock();
    const clamped = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    this.prepareLevel(clamped, true);
    this.screen = 'playing';
    this.rebuildOverlay();
    this.applyLayout();
    this.syncSnapshot();
  }

  private prepareLevel(index: number, isLiveRun: boolean): void {
    this.levelIndex = index;
    this.level = LEVELS[index];
    this.simTime = 0;
    this.runScore = 0;
    this.droidX = this.level.waypoints[0].x;
    this.droidVel = 0;
    this.wheelAngle = 0;
    this.latchedTier = 0;
    this.activeTier = 0;
    this.boostCharges = this.level.startBoostCharges;
    this.boostTimer = 0;
    this.glitchIntensity = 0;
    this.onTrack = true;
    this.currentDeviation = 0;
    this.totalSamples = 0;
    this.onTrackSamples = 0;
    this.accuracy = 100;
    this.vertexHits = 0;
    this.vertexTotal = Math.max(0, this.level.waypoints.length - 2);
    this.checkedVertices.clear();
    this.trace = [{ t: 0, x: this.droidX, onTrack: true }];
    this.ripples = [];
    this.callouts = [];
    this.sampleAccum = 0;
    this.wasDirectionalHeld = false;

    // Reset boost pickup spawns
    this.boostSprites.forEach((spr) => spr.destroy());
    this.boostSprites.clear();
    this.activeBoostSpawns = this.level.boostSpawns.map((b) => ({ ...b, collected: false }));
    for (const spawn of this.activeBoostSpawns) {
      const spr = this.add.image(0, 0, 'boost_cell').setOrigin(0.5, 0.5).setDepth(7).setVisible(false);
      this.boostSprites.set(spawn.id, spr);
    }

    if (isLiveRun) {
      this.spawnCallout(
        `${this.level.code}: ${this.level.title}`,
        this.layout.width * 0.5,
        this.layout.graphPlot.y + this.layout.graphPlot.h * 0.5,
        '#00f5ff',
      );
    }
    this.rebuildTickTexts();
  }

  private setLatchedTier(tier: ThrottleTier): void {
    if (this.latchedTier !== tier) {
      this.latchedTier = tier;
      const pitch = tier === 0 ? 420 : 540 + tier * 70;
      this.audio.playClick(pitch);
    }
  }

  private triggerBoost(): void {
    if (this.screen !== 'playing') return;
    if (this.boostCharges <= 0 || this.boostTimer > 0.15) return;
    this.boostCharges -= 1;
    this.boostTimer = BOOST_DURATION;
    this.audio.playBoostActivate();
    // If currently stopped when hitting Boost, nudge to Forward Fast automatically for intuitive steep-climb feel!
    if (this.activeTier === 0 && this.latchedTier === 0) {
      const targetV = evaluateTargetVelocity(this.level, this.simTime);
      this.latchedTier = targetV < -0.5 ? -2 : 2;
    }
    this.spawnCallout('THROTTLE BOOST 1.5×!', this.meterToX(this.droidX), this.layout.trackY - 46, '#ffbe0b');
  }

  private spawnCallout(text: string, x: number, y: number, color: string): void {
    this.callouts.push({ text, x, y, color, age: 0, maxAge: 1.15 });
    if (this.callouts.length > 6) {
      this.callouts.shift();
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, Math.max(0.001, delta / 1000));
    this.stepSimulation(dt);
    this.renderFrame();
    this.syncSnapshot();
  }

  private stepSimulation(dt: number): void {
    if (this.screen === 'title') {
      this.titleAnimTime += dt;
      // Gently animate droid on title screen following level 1 preview
      const previewT = this.titleAnimTime % this.level.duration;
      const prevX = this.droidX;
      this.droidX = evaluateTargetPosition(this.level, previewT);
      this.droidVel = (this.droidX - prevX) / Math.max(0.001, dt);
      this.wheelAngle += this.droidVel * dt * 2.4;
      this.audio.updateContinuous(0, false, 0, false);
      return;
    }

    if (this.screen !== 'playing') {
      this.audio.updateContinuous(0, false, 0, false);
      return;
    }

    // Read continuous keyboard / gamepad override
    this.pollInputs();

    // Update boost timer
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - dt);
    }

    // Compute velocity from active throttle tier + boost multiplier
    const baseSpeed = THROTTLE_SPEEDS[this.activeTier];
    const mult = this.boostTimer > 0 ? BOOST_MULTIPLIER : 1.0;
    this.droidVel = baseSpeed * mult;

    // Integrate droid position along 0m..20m laser hallway
    this.droidX = Phaser.Math.Clamp(this.droidX + this.droidVel * dt, TRACK_MIN_M, TRACK_MAX_M);
    this.wheelAngle += this.droidVel * dt * 2.6;

    // Advance oscilloscope time
    const prevTime = this.simTime;
    this.simTime = Math.min(this.level.duration, this.simTime + dt);

    // Evaluate target position & deviation
    const targetX = evaluateTargetPosition(this.level, this.simTime);
    this.currentDeviation = Math.abs(this.droidX - targetX);
    this.onTrack = this.currentDeviation <= this.level.tolerance;

    // Accuracy sampling
    this.totalSamples += 1;
    if (this.onTrack) {
      this.onTrackSamples += 1;
      const precisionFactor = Math.max(0.3, 1 - this.currentDeviation / this.level.tolerance);
      this.runScore += 65 * precisionFactor * dt;
    }
    this.accuracy = this.totalSamples > 0 ? (this.onTrackSamples / this.totalSamples) * 100 : 100;

    // Smooth glitch interference intensity
    const targetGlitch = this.onTrack
      ? 0
      : Phaser.Math.Clamp((this.currentDeviation - this.level.tolerance) / 2.2 + 0.35, 0.35, 1.0);
    this.glitchIntensity = Phaser.Math.Linear(this.glitchIntensity, targetGlitch, Math.min(1, dt * 10));

    // Record trace points at ~30 Hz for smooth oscilloscope line
    this.sampleAccum += dt;
    if (this.sampleAccum >= 0.032 || this.simTime >= this.level.duration) {
      this.sampleAccum = 0;
      this.trace.push({ t: this.simTime, x: this.droidX, onTrack: this.onTrack });
    }

    // Check slope transition vertices (interior waypoints 1 .. length-2)
    for (let i = 1; i < this.level.waypoints.length - 1; i++) {
      if (this.checkedVertices.has(i)) continue;
      const wp = this.level.waypoints[i];
      if (prevTime < wp.t && this.simTime >= wp.t) {
        this.checkedVertices.add(i);
        const err = Math.abs(this.droidX - wp.x);
        if (err <= this.level.tolerance * 1.1) {
          this.vertexHits += 1;
          const bonus = err <= this.level.tolerance * 0.5 ? 200 : 120;
          this.runScore += bonus;
          this.ripples.push({ t: wp.t, x: wp.x, age: 0, maxAge: 0.95 });
          this.audio.playVertexPulse();
          const vx = this.timeToX(wp.t);
          const vy = this.meterToGraphY(wp.x);
          this.spawnCallout(err <= this.level.tolerance * 0.5 ? `+${bonus} PERFECT SYNC` : `+${bonus} SYNC`, vx, vy - 18, '#00f5ff');
        }
      }
    }

    // Check collectible boost cells on the track
    for (const spawn of this.activeBoostSpawns) {
      if (spawn.collected) continue;
      if (this.simTime >= spawn.tStart && this.simTime <= spawn.tEnd) {
        if (Math.abs(this.droidX - spawn.x) <= 1.25) {
          spawn.collected = true;
          this.boostCharges += 1;
          this.runScore += 100;
          this.audio.playBoostPickup();
          this.spawnCallout('+1 BOOST CELL', this.meterToX(spawn.x), this.layout.trackY - 44, '#ffbe0b');
        }
      }
    }

    // Update ripples and callouts
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].maxAge) {
        this.ripples.splice(i, 1);
      }
    }
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      this.callouts[i].age += dt;
      if (this.callouts[i].age >= this.callouts[i].maxAge) {
        this.callouts.splice(i, 1);
      }
    }

    // Update continuous sci-fi audio (throttle hum + glitch static)
    this.audio.updateContinuous(Math.abs(this.droidVel), this.boostTimer > 0, this.glitchIntensity, true);

    // Check end of sequence
    if (this.simTime >= this.level.duration) {
      this.finishLevel();
    }
  }

  private pollInputs(): void {
    let dirOverride: ThrottleTier | null = null;

    if (this.keys) {
      const leftHeld = this.keys.left.isDown || this.keys.a.isDown;
      const rightHeld = this.keys.right.isDown || this.keys.d.isDown;
      const fastMod = this.keys.up.isDown || this.keys.w.isDown;

      if (leftHeld && !rightHeld) {
        dirOverride = fastMod ? -2 : -1;
        this.wasDirectionalHeld = true;
      } else if (rightHeld && !leftHeld) {
        dirOverride = fastMod ? 2 : 1;
        this.wasDirectionalHeld = true;
      } else if (this.wasDirectionalHeld) {
        // Releasing directional hold cleanly stops the droid for effortless 0 m/s flat segments!
        this.wasDirectionalHeld = false;
        this.latchedTier = 0;
      }
    }

    // Hardware gamepad support
    if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') {
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (pad) {
        const ax = pad.axes[0] ?? 0;
        if (Math.abs(ax) > 0.22) {
          if (ax < -0.72) dirOverride = -2;
          else if (ax < -0.22) dirOverride = -1;
          else if (ax > 0.72) dirOverride = 2;
          else if (ax > 0.22) dirOverride = 1;
        }
        const boostBtn = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
        if (boostBtn && !this.prevGamepadBoost) {
          this.triggerBoost();
        }
        this.prevGamepadBoost = boostBtn;
        if (pad.buttons[1]?.pressed) {
          this.latchedTier = 0;
          dirOverride = 0;
        }
      }
    }

    this.activeTier = dirOverride !== null ? dirOverride : this.latchedTier;
  }

  private finishLevel(): void {
    const passed = this.accuracy >= 60;
    this.audio.updateContinuous(0, false, 0, false);

    if (passed) {
      const accBonus = Math.round(this.accuracy * 8);
      this.runScore += accBonus;
      this.score += Math.round(this.runScore);
      this.runScore = 0;
      this.screen = 'levelclear';
      this.audio.playClearanceFanfare();

      const { rank } = getRankForAccuracy(this.accuracy);
      const nextUnlock = Math.min(LEVELS.length, this.level.id + 1);
      if (nextUnlock > this.progress.unlockedLevel) {
        this.progress.unlockedLevel = nextUnlock;
      }
      if (this.score > this.progress.highScore) {
        this.progress.highScore = this.score;
      }
      const prevBest = this.progress.bestAccuracy[this.level.id] ?? 0;
      if (this.accuracy > prevBest) {
        this.progress.bestAccuracy[this.level.id] = Number(this.accuracy.toFixed(1));
        this.progress.bestRank[this.level.id] = rank;
      }
      void saveProgress(this.progress);
    } else {
      this.lives = Math.max(0, this.lives - 1);
      this.screen = 'gameover';
      this.audio.playFailTone();
    }

    this.rebuildOverlay();
    this.syncSnapshot();
  }

  // Coordinate transforms
  private meterToX(m: number): number {
    const frac = (m - TRACK_MIN_M) / (TRACK_MAX_M - TRACK_MIN_M);
    return this.layout.trackLeft + frac * (this.layout.trackRight - this.layout.trackLeft);
  }

  private timeToX(t: number): number {
    const frac = Phaser.Math.Clamp(t / this.level.duration, 0, 1);
    return this.layout.graphPlot.x + frac * this.layout.graphPlot.w;
  }

  private meterToGraphY(m: number): number {
    const frac = Phaser.Math.Clamp((m - TRACK_MIN_M) / (TRACK_MAX_M - TRACK_MIN_M), 0, 1);
    return this.layout.graphPlot.y + this.layout.graphPlot.h * (1 - frac);
  }

  private hitRect(px: number, py: number, r: Rect): boolean {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  private applyLayout(): void {
    const L = this.layout;

    // Position hallway background tileSprite
    this.bgTile.setPosition(L.hallway.x, L.hallway.y);
    this.bgTile.setSize(L.hallway.w, L.hallway.h);
    const tileScale = L.hallway.h / 1024;
    this.bgTile.setTileScale(tileScale, tileScale);

    // Position laser emitters at 0m and 20m
    const emitterH = Math.min(L.hallway.h * 0.72, L.compact ? 64 : 108);
    const emitterScale = emitterH / 256;
    this.leftEmitter.setPosition(L.trackLeft - (L.compact ? 14 : 22), L.trackY + 4).setScale(emitterScale);
    this.rightEmitter.setPosition(L.trackRight + (L.compact ? 14 : 22), L.trackY + 4).setScale(emitterScale);

    // Scale droid cleanly relative to hallway height
    const droidH = Math.min(L.hallway.h * 0.48, L.compact ? 46 : 74);
    const droidScale = droidH / 256;
    this.droidSprite.setScale(droidScale);

    // HUD layout
    const hudMidY = L.hud.y + L.hud.h * 0.5;
    const fsTitle = L.compact ? '14px' : '18px';
    const fsStat = L.compact ? '13px' : '15px';

    this.hudLeftText.setFontSize(fsTitle).setPosition(L.hud.x + 12, hudMidY);
    this.hudAccText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.34 : 0.39), hudMidY);
    this.hudTimeText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.51 : 0.54), hudMidY);
    this.hudBoostText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.67 : 0.68), hudMidY);

    const btnW = L.compact ? 58 : 70;
    const btnH = L.compact ? 28 : 32;
    this.hudMuteRect = { x: L.hud.x + L.hud.w - btnW - 8, y: hudMidY - btnH * 0.5, w: btnW, h: btnH };
    this.hudResetRect = { x: this.hudMuteRect.x - btnW - 8, y: hudMidY - btnH * 0.5, w: btnW, h: btnH };

    this.hudMuteText.setPosition(this.hudMuteRect.x + btnW * 0.5, hudMidY);
    this.hudResetText.setPosition(this.hudResetRect.x + btnW * 0.5, hudMidY);
    this.hudScoreText.setFontSize(fsStat).setPosition(this.hudResetRect.x - 12, hudMidY);

    // Graph labels
    this.graphTitleText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.graphPlot.x, L.graphOuter.y + (L.compact ? 11 : 15));
    this.yAxisLabel
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.graphOuter.x + (L.compact ? 13 : 17), L.graphPlot.y + L.graphPlot.h * 0.5);
    this.xAxisLabel
      .setFontSize(L.compact ? '10px' : '12px')
      .setPosition(L.graphPlot.x + L.graphPlot.w * 0.5, L.graphOuter.y + L.graphOuter.h - (L.compact ? 9 : 12));

    this.warningText.setPosition(L.graphPlot.x + L.graphPlot.w * 0.5, L.graphPlot.y + 24);

    // Control deck button text positions
    for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
      const r = L.buttonRects[i];
      const spec = CONTROL_BUTTONS[i];
      const lbl = this.controlLabelTexts[i];
      const sub = this.controlSubTexts[i];
      lbl
        .setText(L.compact ? spec.shortLabel : spec.label)
        .setFontSize(L.compact ? '13px' : '15px')
        .setPosition(r.x + r.w * 0.5, r.y + r.h * 0.36);
      sub
        .setFontSize(L.compact ? '10px' : '11px')
        .setPosition(r.x + r.w * 0.5, r.y + r.h * 0.72);
    }

    this.rebuildTickTexts();
    this.updateHudTexts();
  }

  private rebuildTickTexts(): void {
    this.axisTickTexts.forEach((t) => t.destroy());
    this.trackTickTexts.forEach((t) => t.destroy());
    this.hintTexts.forEach((t) => t.destroy());
    this.axisTickTexts = [];
    this.trackTickTexts = [];
    this.hintTexts = [];

    const L = this.layout;
    const tickStyle = { fontFamily: 'SpaceMono', fontSize: L.compact ? '10px' : '11px', color: '#7dd3fc' };

    // Track meter labels (0m to 20m)
    const meterStep = L.width < 680 ? 5 : 2;
    for (let m = TRACK_MIN_M; m <= TRACK_MAX_M; m += meterStep) {
      const tx = this.meterToX(m);
      const t = this.add.text(tx, L.trackY + (L.compact ? 11 : 15), `${m}m`, tickStyle).setDepth(7).setOrigin(0.5, 0.5);
      this.trackTickTexts.push(t);
    }

    // Graph Y-axis ticks (0, 5, 10, 15, 20)
    for (let m = 0; m <= 20; m += 5) {
      const ty = this.meterToGraphY(m);
      const t = this.add.text(L.graphPlot.x - 8, ty, `${m}`, tickStyle).setDepth(12).setOrigin(1, 0.5);
      this.axisTickTexts.push(t);
    }

    // Graph X-axis ticks (every 2s)
    const timeStep = this.level.duration > 14 && L.compact ? 3 : 2;
    for (let s = 0; s <= this.level.duration; s += timeStep) {
      const tx = this.timeToX(s);
      const t = this.add.text(tx, L.graphPlot.y + L.graphPlot.h + (L.compact ? 9 : 12), `${s}s`, tickStyle).setDepth(12).setOrigin(0.5, 0.5);
      this.axisTickTexts.push(t);
    }

    // Segment slope hints on early levels
    if (this.level.showSlopeHints && !L.compact) {
      const pts = this.level.waypoints;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        if (!a.hint) continue;
        const mx = (this.timeToX(a.t) + this.timeToX(b.t)) * 0.5;
        const my = (this.meterToGraphY(a.x) + this.meterToGraphY(b.x)) * 0.5;
        const offsetY = b.x >= a.x ? -18 : 18;
        const ht = this.add
          .text(mx, Phaser.Math.Clamp(my + offsetY, L.graphPlot.y + 14, L.graphPlot.y + L.graphPlot.h - 14), a.hint, {
            fontFamily: 'SpaceMono',
            fontSize: '10px',
            fontStyle: 'bold',
            color: a.hint.includes('BOOST') ? '#ffbe0b' : '#a5f3fc',
            backgroundColor: '#071426bb',
            padding: { x: 4, y: 2 },
          })
          .setDepth(12)
          .setOrigin(0.5, 0.5);
        this.hintTexts.push(ht);
      }
    }
  }

  private updateHudTexts(): void {
    const L = this.layout;
    const titleShort = L.compact ? `${this.level.code}` : `${this.level.code} // ${this.level.title}`;
    this.hudLeftText.setText(titleShort);

    const accColor = this.accuracy >= 85 ? '#00f5ff' : this.accuracy >= 65 ? '#facc15' : '#fb7185';
    this.hudAccText.setText(`ACC ${this.accuracy.toFixed(1)}%`).setColor(accColor);

    const rem = Math.max(0, this.level.duration - this.simTime);
    this.hudTimeText.setText(`TIME ${rem.toFixed(1)}s`);

    if (this.boostTimer > 0) {
      this.hudBoostText.setText(`⚡ ${this.boostTimer.toFixed(1)}s`).setColor('#ffbe0b');
    } else {
      this.hudBoostText
        .setText(L.compact ? `⚡×${this.boostCharges}` : `BOOST ×${this.boostCharges}`)
        .setColor(this.boostCharges > 0 ? '#ffbe0b' : '#64748b');
    }

    const totalScore = Math.round(this.score + this.runScore);
    this.hudScoreText.setText(L.compact ? `${totalScore}` : `SCORE ${totalScore}`);

    this.hudMuteText.setText(this.audio.muted ? 'MUTED' : 'AUDIO').setColor(this.audio.muted ? '#fb7185' : '#00f5ff');
    this.hudResetText.setVisible(this.screen === 'playing');
  }

  private renderFrame(): void {
    const L = this.layout;
    this.updateHudTexts();

    // 1. Frame & Panel Chrome
    this.frameGfx.clear();
    // HUD bar plate
    this.frameGfx.fillStyle(0x091324, 0.94);
    this.frameGfx.fillRoundedRect(L.hud.x, L.hud.y, L.hud.w, L.hud.h, 6);
    this.frameGfx.lineStyle(1.5, 0x0ea5e9, 0.55);
    this.frameGfx.strokeRoundedRect(L.hud.x, L.hud.y, L.hud.w, L.hud.h, 6);

    // Mute & Retry button boxes
    this.frameGfx.fillStyle(0x0f2238, 0.95);
    this.frameGfx.fillRoundedRect(this.hudMuteRect.x, this.hudMuteRect.y, this.hudMuteRect.w, this.hudMuteRect.h, 4);
    this.frameGfx.lineStyle(1, this.audio.muted ? 0xfb7185 : 0x00f5ff, 0.7);
    this.frameGfx.strokeRoundedRect(this.hudMuteRect.x, this.hudMuteRect.y, this.hudMuteRect.w, this.hudMuteRect.h, 4);

    if (this.screen === 'playing') {
      this.frameGfx.fillStyle(0x0f2238, 0.95);
      this.frameGfx.fillRoundedRect(this.hudResetRect.x, this.hudResetRect.y, this.hudResetRect.w, this.hudResetRect.h, 4);
      this.frameGfx.lineStyle(1, 0x64748b, 0.7);
      this.frameGfx.strokeRoundedRect(this.hudResetRect.x, this.hudResetRect.y, this.hudResetRect.w, this.hudResetRect.h, 4);
    }

    // Hallway border
    this.frameGfx.lineStyle(1.5, 0x00f5ff, 0.5);
    this.frameGfx.strokeRoundedRect(L.hallway.x, L.hallway.y, L.hallway.w, L.hallway.h, 6);

    // Oscilloscope outer panel
    this.frameGfx.fillStyle(0x060d18, 0.97);
    this.frameGfx.fillRoundedRect(L.graphOuter.x, L.graphOuter.y, L.graphOuter.w, L.graphOuter.h, 6);
    this.frameGfx.lineStyle(1.5, 0x00f5ff, 0.55);
    this.frameGfx.strokeRoundedRect(L.graphOuter.x, L.graphOuter.y, L.graphOuter.w, L.graphOuter.h, 6);

    // 2. Hallway Track, Laser Barriers, Ghost Target & Droid Effects
    this.renderHallway();

    // 3. Oscilloscope Position-Time Graph
    this.renderOscilloscope();

    // 4. Glitch Interference Overlay
    this.renderGlitchOverlay();

    // 5. Interactive Throttle Control Deck
    this.renderControls();

    // 6. Floating Callouts
    this.renderCallouts();
  }

  private renderHallway(): void {
    const L = this.layout;
    const g = this.hallwayGfx;
    g.clear();

    // Subtle dark gradient veil over hallway background so track & droid pop
    g.fillStyle(0x050c17, 0.42);
    g.fillRect(L.hallway.x, L.hallway.y, L.hallway.w, L.hallway.h);

    // Meter track rail
    g.lineStyle(3, 0x1e3a5f, 0.95);
    g.lineBetween(L.trackLeft, L.trackY, L.trackRight, L.trackY);
    g.lineStyle(1.5, 0x00f5ff, 0.8);
    g.lineBetween(L.trackLeft, L.trackY - 1, L.trackRight, L.trackY - 1);

    // Tick marks (0..20m)
    for (let m = TRACK_MIN_M; m <= TRACK_MAX_M; m++) {
      const tx = this.meterToX(m);
      const isMajor = m % 2 === 0;
      g.lineStyle(isMajor ? 2 : 1, 0x00f5ff, isMajor ? 0.85 : 0.35);
      g.lineBetween(tx, L.trackY - (isMajor ? 7 : 4), tx, L.trackY + (isMajor ? 6 : 3));
    }

    // Glowing vertical laser barrier beams at 0m and 20m
    const pulse = 0.65 + 0.35 * Math.sin(this.time.now * 0.008);
    const beamTop = L.hallway.y + 8;
    const leftX = L.trackLeft;
    const rightX = L.trackRight;
    g.lineStyle(6, 0x00f5ff, 0.18 * pulse);
    g.lineBetween(leftX, beamTop, leftX, L.trackY);
    g.lineBetween(rightX, beamTop, rightX, L.trackY);
    g.lineStyle(2, 0x67e8f9, 0.85 * pulse);
    g.lineBetween(leftX, beamTop, leftX, L.trackY);
    g.lineBetween(rightX, beamTop, rightX, L.trackY);

    // Target ghost scanner reticle on the track
    const evalT = this.screen === 'title' ? this.titleAnimTime % this.level.duration : this.simTime;
    const targetM = evaluateTargetPosition(this.level, evalT);
    const targetX = this.meterToX(targetM);
    g.lineStyle(2, 0x00f5ff, 0.35);
    g.lineBetween(targetX, L.hallway.y + 10, targetX, L.trackY);
    // Diamond marker at rail
    g.fillStyle(0x00f5ff, 0.85);
    g.fillTriangle(targetX, L.trackY - 12, targetX - 6, L.trackY - 2, targetX + 6, L.trackY - 2);

    // Collectible boost cells on track
    const cellSize = L.compact ? 26 : 38;
    for (const spawn of this.activeBoostSpawns) {
      const spr = this.boostSprites.get(spawn.id);
      if (!spr) continue;
      const visible =
        this.screen === 'playing' &&
        !spawn.collected &&
        this.simTime >= spawn.tStart &&
        this.simTime <= spawn.tEnd;
      spr.setVisible(visible);
      if (visible) {
        const bx = this.meterToX(spawn.x);
        const bob = Math.sin(this.time.now * 0.007 + spawn.x) * 4;
        const by = L.trackY - cellSize * 0.72 + bob;
        spr.setPosition(bx, by).setScale(cellSize / 256);
        g.fillStyle(0xffbe0b, 0.22);
        g.fillCircle(bx, by, cellSize * 0.58);
      }
    }

    // Position player droid
    const dx = this.meterToX(this.droidX);
    const dy = L.trackY;
    this.droidSprite.setPosition(dx, dy);

    // Thruster flame glow behind/front of droid proportional to velocity
    const speedAbs = Math.abs(this.droidVel);
    if (speedAbs > 0.15) {
      const s = this.droidSprite.scaleX;
      const flameLen = (14 + speedAbs * 7.5 + (this.boostTimer > 0 ? 18 : 0)) * (L.compact ? 0.7 : 1);
      const flameH = (7 + speedAbs * 1.4) * (L.compact ? 0.7 : 1);
      const flameColor = this.boostTimer > 0 ? 0xffbe0b : 0x00f5ff;
      const flicker = 0.82 + 0.18 * Math.sin(this.time.now * 0.045);

      if (this.droidVel > 0) {
        // Rear thruster pointing left
        const ex = dx - 165 * s;
        const ey = dy - 135 * s;
        g.fillStyle(flameColor, 0.35 * flicker);
        g.fillTriangle(ex, ey - flameH * 1.3, ex, ey + flameH * 1.3, ex - flameLen * 1.25 * flicker, ey);
        g.fillStyle(0xe0ffff, 0.9 * flicker);
        g.fillTriangle(ex, ey - flameH * 0.55, ex, ey + flameH * 0.55, ex - flameLen * 0.75 * flicker, ey);
      } else {
        // Front retro-thruster pointing right
        const ex = dx + 140 * s;
        const ey = dy - 125 * s;
        g.fillStyle(0x38bdf8, 0.32 * flicker);
        g.fillTriangle(ex, ey - flameH * 1.1, ex, ey + flameH * 1.1, ex + flameLen * 1.1 * flicker, ey);
        g.fillStyle(0xe0ffff, 0.85 * flicker);
        g.fillTriangle(ex, ey - flameH * 0.5, ex, ey + flameH * 0.5, ex + flameLen * 0.65 * flicker, ey);
      }
    }

    // Animated spinning wheel spoke glints overlaid on the droid's twin wheels
    const sc = this.droidSprite.scaleX;
    // Wheel hub offsets from parts metadata (512x256 sprite, origin 0.5, 0.94 -> center=(256, 240.6))
    const wheelOffsets = [
      { ox: (150 - 256) * sc, oy: (205 - 240.6) * sc },
      { ox: (360 - 256) * sc, oy: (205 - 240.6) * sc },
    ];
    const rWheel = 26 * sc;
    g.lineStyle(2, 0x00f5ff, 0.9);
    for (const w of wheelOffsets) {
      const wx = dx + w.ox;
      const wy = dy + w.oy;
      const cosA = Math.cos(this.wheelAngle);
      const sinA = Math.sin(this.wheelAngle);
      g.lineBetween(wx - cosA * rWheel, wy - sinA * rWheel, wx + cosA * rWheel, wy + sinA * rWheel);
      g.lineBetween(wx + sinA * rWheel, wy - cosA * rWheel, wx - sinA * rWheel, wy + cosA * rWheel);
    }

    // Droid telemetry tag
    const sign = this.droidVel > 0.05 ? '+' : '';
    this.droidTagText
      .setText(`${this.droidX.toFixed(1)}m | ${sign}${this.droidVel.toFixed(1)} m/s`)
      .setColor(this.onTrack ? (this.boostTimer > 0 ? '#ffbe0b' : '#00f5ff') : '#fb7185')
      .setPosition(
        Phaser.Math.Clamp(dx, L.hallway.x + 68, L.hallway.x + L.hallway.w - 68),
        dy - this.droidSprite.displayHeight - 6,
      );
  }

  private renderOscilloscope(): void {
    const L = this.layout;
    const p = L.graphPlot;
    const g = this.graphGfx;
    g.clear();

    // Plot backdrop
    g.fillStyle(0x040a14, 0.96);
    g.fillRect(p.x, p.y, p.w, p.h);

    // Subtle scientific gridlines
    for (let m = 0; m <= 20; m += 2.5) {
      const y = this.meterToGraphY(m);
      const major = m % 5 === 0;
      g.lineStyle(1, 0x0e3a5c, major ? 0.65 : 0.28);
      g.lineBetween(p.x, y, p.x + p.w, y);
    }
    for (let s = 0; s <= this.level.duration; s += 1) {
      const x = this.timeToX(s);
      const major = s % 2 === 0;
      g.lineStyle(1, 0x0e3a5c, major ? 0.65 : 0.28);
      g.lineBetween(x, p.y, x, p.y + p.h);
    }

    // Plot axes border
    g.lineStyle(1.5, 0x38bdf8, 0.75);
    g.lineBetween(p.x, p.y, p.x, p.y + p.h);
    g.lineBetween(p.x, p.y + p.h, p.x + p.w, p.y + p.h);

    // Tolerance band around target graph
    const pts = this.level.waypoints;
    const tolPx = (this.level.tolerance / (TRACK_MAX_M - TRACK_MIN_M)) * p.h;
    for (let i = 0; i < pts.length - 1; i++) {
      const x1 = this.timeToX(pts[i].t);
      const y1 = this.meterToGraphY(pts[i].x);
      const x2 = this.timeToX(pts[i + 1].t);
      const y2 = this.meterToGraphY(pts[i + 1].x);

      const top1 = Math.max(p.y, y1 - tolPx);
      const bot1 = Math.min(p.y + p.h, y1 + tolPx);
      const top2 = Math.max(p.y, y2 - tolPx);
      const bot2 = Math.min(p.y + p.h, y2 + tolPx);

      g.fillStyle(0x00f5ff, 0.085);
      g.beginPath();
      g.moveTo(x1, top1);
      g.lineTo(x2, top2);
      g.lineTo(x2, bot2);
      g.lineTo(x1, bot1);
      g.closePath();
      g.fillPath();
    }

    // Target reference curve (dashed glowing sci-fi line)
    const activeSeg = this.screen === 'playing' ? getSegmentIndex(this.level, this.simTime) : -1;
    for (let i = 0; i < pts.length - 1; i++) {
      const x1 = this.timeToX(pts[i].t);
      const y1 = this.meterToGraphY(pts[i].x);
      const x2 = this.timeToX(pts[i + 1].t);
      const y2 = this.meterToGraphY(pts[i + 1].x);
      const isCurrent = i === activeSeg;

      // Soft outer glow
      g.lineStyle(isCurrent ? 6 : 4, 0x0ea5e9, isCurrent ? 0.25 : 0.14);
      g.lineBetween(x1, y1, x2, y2);

      // Dashed core
      this.drawDashedLine(g, x1, y1, x2, y2, isCurrent ? 0x67e8f9 : 0x38bdf8, isCurrent ? 0.95 : 0.72, 10, 6);
    }

    // Slope transition vertex nodes
    for (let i = 0; i < pts.length; i++) {
      const vx = this.timeToX(pts[i].t);
      const vy = this.meterToGraphY(pts[i].x);
      const hit = this.checkedVertices.has(i);
      g.fillStyle(hit ? 0x00f5ff : 0x0ea5e9, hit ? 0.95 : 0.75);
      g.fillCircle(vx, vy, hit ? 5.5 : 4);
      g.lineStyle(1.5, 0xe0ffff, 0.85);
      g.strokeCircle(vx, vy, hit ? 5.5 : 4);
    }

    // Expanding cyan pulse ripples on accurate slope transitions
    for (const rip of this.ripples) {
      const prog = rip.age / rip.maxAge;
      const rx = this.timeToX(rip.t);
      const ry = this.meterToGraphY(rip.x);
      const radius = 8 + prog * Math.min(p.w, p.h) * 0.55;
      const alpha = (1 - prog) * 0.85;
      g.lineStyle(3 * (1 - prog) + 1, 0x00f5ff, alpha);
      g.strokeCircle(rx, ry, radius);
      g.lineStyle(1.5, 0xe0ffff, alpha * 0.65);
      g.strokeCircle(rx, ry, radius * 0.62);
    }

    // Live motion trace (multi-pass neon-cyan oscilloscope beam)
    if (this.screen !== 'title' && this.trace.length > 1) {
      for (let i = 1; i < this.trace.length; i++) {
        const prev = this.trace[i - 1];
        const curr = this.trace[i];
        const x1 = this.timeToX(prev.t);
        const y1 = this.meterToGraphY(prev.x);
        const x2 = this.timeToX(curr.t);
        const y2 = this.meterToGraphY(curr.x);

        const beamColor = curr.onTrack ? 0x00f5ff : 0xff3b7f;
        const coreColor = curr.onTrack ? 0xe0ffff : 0xffb3cc;

        g.lineStyle(7, beamColor, 0.24);
        g.lineBetween(x1, y1, x2, y2);
        g.lineStyle(3, beamColor, 0.95);
        g.lineBetween(x1, y1, x2, y2);
        g.lineStyle(1.2, coreColor, 0.95);
        g.lineBetween(x1, y1, x2, y2);
      }

      // Live vertical scanner sweep beam & glowing cursor dot
      const curX = this.timeToX(this.simTime);
      const curY = this.meterToGraphY(this.droidX);
      g.lineStyle(1.5, this.onTrack ? 0x00f5ff : 0xff3b7f, 0.45);
      g.lineBetween(curX, p.y, curX, p.y + p.h);

      g.fillStyle(this.onTrack ? 0x00f5ff : 0xff3b7f, 0.3);
      g.fillCircle(curX, curY, 12);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(curX, curY, 4.5);
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    alpha: number,
    dashLen: number,
    gapLen: number,
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.01) return;
    const ux = dx / dist;
    const uy = dy / dist;
    g.lineStyle(2, color, alpha);
    let d = 0;
    while (d < dist) {
      const segEnd = Math.min(dist, d + dashLen);
      g.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * segEnd, y1 + uy * segEnd);
      d += dashLen + gapLen;
    }
  }

  private renderGlitchOverlay(): void {
    const g = this.glitchGfx;
    g.clear();

    if (this.screen !== 'playing' || this.glitchIntensity < 0.06) {
      this.warningText.setVisible(false);
      return;
    }

    const p = this.layout.graphPlot;
    const intensity = this.glitchIntensity;

    // Red/magenta warning border flash around oscilloscope
    g.lineStyle(3, 0xff3b7f, intensity * 0.85);
    g.strokeRect(p.x, p.y, p.w, p.h);

    // Horizontal glitch static tear bars
    const barCount = Math.floor(4 + intensity * 10);
    for (let i = 0; i < barCount; i++) {
      const by = p.y + Math.random() * p.h;
      const bh = 2 + Math.random() * (6 * intensity);
      const bx = p.x + Math.random() * (p.w * 0.25);
      const bw = p.w * (0.35 + Math.random() * 0.65);
      const col = i % 2 === 0 ? 0xff3b7f : 0x00f5ff;
      g.fillStyle(col, 0.14 * intensity);
      g.fillRect(bx, by, Math.min(bw, p.x + p.w - bx), bh);
    }

    // Subtle full-plot static wash
    g.fillStyle(0xff1e56, 0.06 * intensity);
    g.fillRect(p.x, p.y, p.w, p.h);

    // Directional guidance in warning pill
    const targetX = evaluateTargetPosition(this.level, this.simTime);
    const dirHint = this.droidX < targetX ? 'MOVE FORWARD ▶' : '◀ REVERSE / SLOW';
    this.warningText
      .setText(`⚠ SIGNAL DEVIATION — ${dirHint}`)
      .setAlpha(0.7 + 0.3 * Math.sin(this.time.now * 0.02))
      .setVisible(true);
  }

  private renderControls(): void {
    const L = this.layout;
    const g = this.controlsGfx;
    g.clear();

    for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
      const r = L.buttonRects[i];
      const spec = CONTROL_BUTTONS[i];

      const isActive = spec.isBoost ? this.boostTimer > 0 : this.activeTier === spec.tier;
      const boostReady = spec.isBoost && this.boostCharges > 0;

      // Base fill
      const fillCol = isActive ? spec.accent : 0x0b172a;
      const fillAlpha = isActive ? 0.28 : 0.94;
      g.fillStyle(fillCol, fillAlpha);
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 7);

      // Border
      const borderCol = isActive ? spec.accent : boostReady ? 0xffbe0b : 0x1e3a5f;
      const borderW = isActive ? 2.5 : boostReady ? 2 : 1.5;
      g.lineStyle(borderW, borderCol, isActive || boostReady ? 0.95 : 0.8);
      g.strokeRoundedRect(r.x, r.y, r.w, r.h, 7);

      // Top active indicator bar
      if (isActive) {
        g.fillStyle(spec.accent, 0.95);
        g.fillRoundedRect(r.x + 8, r.y + 4, r.w - 16, 3.5, 2);
      }

      // Boost countdown bar if active
      if (spec.isBoost && this.boostTimer > 0) {
        const frac = this.boostTimer / BOOST_DURATION;
        g.fillStyle(0xffbe0b, 0.38);
        g.fillRoundedRect(r.x + 3, r.y + r.h - 9, (r.w - 6) * frac, 6, 3);
      }

      // Update button text dynamically
      const lbl = this.controlLabelTexts[i];
      const sub = this.controlSubTexts[i];

      if (spec.isBoost) {
        lbl.setColor(this.boostTimer > 0 ? '#ffffff' : boostReady ? '#ffbe0b' : '#64748b');
        const subStr =
          this.boostTimer > 0
            ? `ACTIVE ${this.boostTimer.toFixed(1)}s`
            : L.isCoarse
              ? `CHARGES: ${this.boostCharges}`
              : `×${this.boostCharges} [${spec.keyHint}]`;
        sub.setText(subStr).setColor(boostReady || this.boostTimer > 0 ? '#fde68a' : '#475569');
      } else {
        lbl.setColor(isActive ? '#ffffff' : '#bae6fd');
        const subStr = L.isCoarse || L.compact ? spec.speedText : `${spec.speedText} [${spec.keyHint}]`;
        sub.setText(subStr).setColor(isActive ? '#e0ffff' : '#64748b');
      }
    }
  }

  private renderCallouts(): void {
    for (let i = 0; i < this.calloutTexts.length; i++) {
      const ct = this.calloutTexts[i];
      const c = this.callouts[i];
      if (!c) {
        ct.setVisible(false);
        continue;
      }
      const prog = c.age / c.maxAge;
      ct.setText(c.text)
        .setColor(c.color)
        .setPosition(c.x, c.y - prog * 28)
        .setAlpha(1 - prog * prog)
        .setVisible(true);
    }
  }

  private rebuildOverlay(): void {
    this.overlayGfx.clear();
    this.overlayContainer.removeAll(true);
    this.overlayHitRects = [];

    if (this.screen === 'playing') return;

    const L = this.layout;
    const cx = L.width * 0.5;
    const cy = L.height * 0.5;

    // Subtle dark vignette backdrop over live scene
    this.overlayGfx.fillStyle(0x040a14, 0.72);
    this.overlayGfx.fillRect(0, 0, L.width, L.height);

    const cardW = Math.min(L.width - 28, L.compact ? 560 : 640);
    const cardH = Math.min(L.height - 24, L.compact ? 310 : 410);
    const cardX = cx - cardW * 0.5;
    const cardY = cy - cardH * 0.5;

    // Sci-fi card frame with glowing cyan corner brackets
    this.overlayGfx.fillStyle(0x081324, 0.96);
    this.overlayGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 10);
    this.overlayGfx.lineStyle(2, 0x00f5ff, 0.8);
    this.overlayGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 10);

    // Corner brackets
    const bLen = 18;
    this.overlayGfx.lineStyle(3.5, 0x67e8f9, 1);
    this.overlayGfx.lineBetween(cardX - 2, cardY + bLen, cardX - 2, cardY - 2);
    this.overlayGfx.lineBetween(cardX - 2, cardY - 2, cardX + bLen, cardY - 2);
    this.overlayGfx.lineBetween(cardX + cardW - bLen, cardY - 2, cardX + cardW + 2, cardY - 2);
    this.overlayGfx.lineBetween(cardX + cardW + 2, cardY - 2, cardX + cardW + 2, cardY + bLen);
    this.overlayGfx.lineBetween(cardX - 2, cardY + cardH - bLen, cardX - 2, cardY + cardH + 2);
    this.overlayGfx.lineBetween(cardX - 2, cardY + cardH + 2, cardX + bLen, cardY + cardH + 2);
    this.overlayGfx.lineBetween(cardX + cardW - bLen, cardY + cardH + 2, cardX + cardW + 2, cardY + cardH + 2);
    this.overlayGfx.lineBetween(cardX + cardW + 2, cardY + cardH + 2, cardX + cardW + 2, cardY + cardH - bLen);

    if (this.screen === 'title') {
      this.buildTitleModal(cardX, cardY, cardW, cardH);
    } else {
      this.buildResultModal(cardX, cardY, cardW, cardH);
    }
  }

  private buildTitleModal(x: number, y: number, w: number, h: number): void {
    const cx = x + w * 0.5;
    const compact = this.layout.compact;

    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 26 : 38), 'SECURITY SCANNER CALIBRATION', {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '11px' : '12px',
          fontStyle: 'bold',
          color: '#38bdf8',
        })
        .setOrigin(0.5),
    );

    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 56 : 78), 'GRAPH RUNNER', {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '30px' : '44px',
          color: '#00f5ff',
        })
        .setOrigin(0.5),
    );

    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 82 : 114), 'POSITION-TIME LAB', {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '13px' : '16px',
          fontStyle: 'bold',
          color: '#e0f7ff',
        })
        .setOrigin(0.5),
    );

    // Concise physics rules legend
    const rules = compact
      ? 'UP SLOPE = FORWARD  •  FLAT = STOP (0)  •  DOWN = REVERSE'
      : 'Pilot the wheeled droid along the 0m–20m laser hallway to match\nthe target Position-Time graph. Steep = Fast/Boost • Flat = Stop • Down = Reverse';
    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 114 : 164), rules, {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '11px' : '13px',
          color: '#bae6fd',
          align: 'center',
          lineSpacing: 4,
        })
        .setOrigin(0.5),
    );

    // Control prompt (device-aware)
    const ctrlCopy = this.layout.isCoarse
      ? 'TAP THROTTLE BUTTONS BELOW TO MATCH SLOPES'
      : 'KEYS: A/D or ARROWS (+W/UP FAST) • 1-5 GEARS • SPACE BOOST • OR CLICK DECK';
    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 140 : 210), ctrlCopy, {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '10px' : '11px',
          color: '#7dd3fc',
          align: 'center',
        })
        .setOrigin(0.5),
    );

    // Security Clearance level selector pills
    const pillY = y + (compact ? 182 : 264);
    const pillW = compact ? 74 : 84;
    const pillH = compact ? 36 : 42;
    const pillGap = compact ? 8 : 10;
    const totalW = LEVELS.length * pillW + (LEVELS.length - 1) * pillGap;
    const startX = cx - totalW * 0.5;

    for (let i = 0; i < LEVELS.length; i++) {
      const lv = LEVELS[i];
      const px = startX + i * (pillW + pillGap);
      const selected = i === this.levelIndex;
      const unlocked = lv.id <= this.progress.unlockedLevel;
      const bestRank = this.progress.bestRank[lv.id];

      const rect: Rect = { x: px, y: pillY - pillH * 0.5, w: pillW, h: pillH };
      this.overlayGfx.fillStyle(selected ? 0x00f5ff : unlocked ? 0x0f2238 : 0x09111f, selected ? 0.25 : 0.92);
      this.overlayGfx.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 5);
      this.overlayGfx.lineStyle(selected ? 2 : 1.2, selected ? 0x00f5ff : unlocked ? 0x38bdf8 : 0x334155, 0.9);
      this.overlayGfx.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 5);

      const label = bestRank ? `${lv.code} [${bestRank}]` : lv.code;
      this.overlayContainer.add(
        this.add
          .text(px + pillW * 0.5, pillY, label, {
            fontFamily: 'SpaceMono',
            fontSize: compact ? '10px' : '11px',
            fontStyle: 'bold',
            color: selected ? '#ffffff' : unlocked ? '#7dd3fc' : '#475569',
          })
          .setOrigin(0.5),
      );

      this.overlayHitRects.push({
        rect,
        action: () => {
          this.prepareLevel(i, false);
          this.rebuildOverlay();
        },
      });
    }

    // Primary Start CTA button
    const btnW = compact ? 240 : 280;
    const btnH = compact ? 46 : 54;
    const btnRect: Rect = { x: cx - btnW * 0.5, y: y + h - btnH - (compact ? 18 : 26), w: btnW, h: btnH };

    this.overlayGfx.fillStyle(0x00f5ff, 0.22);
    this.overlayGfx.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 8);
    this.overlayGfx.lineStyle(2.5, 0x00f5ff, 1);
    this.overlayGfx.strokeRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 8);

    this.overlayContainer.add(
      this.add
        .text(cx, btnRect.y + btnRect.h * 0.5, `START ${this.level.code}`, {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '18px' : '22px',
          color: '#ffffff',
        })
        .setOrigin(0.5),
    );

    this.overlayHitRects.push({
      rect: btnRect,
      action: () => this.startLevel(this.levelIndex),
    });
  }

  private buildResultModal(x: number, y: number, w: number, h: number): void {
    const cx = x + w * 0.5;
    const compact = this.layout.compact;
    const cleared = this.screen === 'levelclear';
    const { rank, color } = getRankForAccuracy(this.accuracy);

    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 28 : 42), cleared ? 'CLEARANCE UPGRADED' : 'CALIBRATION FAILED', {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '26px' : '36px',
          color: cleared ? '#00f5ff' : '#fb7185',
        })
        .setOrigin(0.5),
    );

    this.overlayContainer.add(
      this.add
        .text(cx, y + (compact ? 56 : 78), `${this.level.code} — ${this.level.title}`, {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '12px' : '15px',
          fontStyle: 'bold',
          color: '#bae6fd',
        })
        .setOrigin(0.5),
    );

    // Rank badge & stats readout
    this.overlayContainer.add(
      this.add
        .text(cx - (compact ? 110 : 130), y + (compact ? 124 : 168), `RANK ${rank}`, {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '34px' : '48px',
          color,
        })
        .setOrigin(0.5),
    );

    const statsLines = [
      `ACCURACY:     ${this.accuracy.toFixed(1)}%`,
      `VERTEX SYNC:  ${this.vertexHits} / ${this.vertexTotal}`,
      `TOTAL SCORE:  ${Math.round(this.score)}`,
      cleared ? `STATUS:       ACCESS GRANTED` : `STATUS:       NEED >= 60% ACC`,
    ].join('\n');

    this.overlayContainer.add(
      this.add
        .text(cx + (compact ? 46 : 62), y + (compact ? 124 : 168), statsLines, {
          fontFamily: 'SpaceMono',
          fontSize: compact ? '12px' : '15px',
          color: '#e0f7ff',
          lineSpacing: compact ? 5 : 8,
        })
        .setOrigin(0.5),
    );

    // Action buttons
    const btnY = y + h - (compact ? 58 : 74);
    const btnH = compact ? 44 : 50;
    const primaryW = compact ? 200 : 230;
    const secW = compact ? 110 : 130;
    const gap = 14;

    const hasNext = cleared && this.levelIndex < LEVELS.length - 1;
    const totalBtnsW = primaryW + secW + gap;
    const leftX = cx - totalBtnsW * 0.5;

    // Primary button: Next Level or Retry
    const primaryRect: Rect = { x: leftX, y: btnY, w: primaryW, h: btnH };
    this.overlayGfx.fillStyle(cleared ? 0x00f5ff : 0xfb7185, 0.24);
    this.overlayGfx.fillRoundedRect(primaryRect.x, primaryRect.y, primaryRect.w, primaryRect.h, 8);
    this.overlayGfx.lineStyle(2.2, cleared ? 0x00f5ff : 0xfb7185, 1);
    this.overlayGfx.strokeRoundedRect(primaryRect.x, primaryRect.y, primaryRect.w, primaryRect.h, 8);

    this.overlayContainer.add(
      this.add
        .text(
          primaryRect.x + primaryRect.w * 0.5,
          primaryRect.y + primaryRect.h * 0.5,
          hasNext ? `NEXT: ${LEVELS[this.levelIndex + 1].code}` : cleared ? 'PLAY AGAIN' : 'RETRY SECTOR',
          { fontFamily: 'ChakraPetch', fontSize: compact ? '16px' : '19px', color: '#ffffff' },
        )
        .setOrigin(0.5),
    );

    this.overlayHitRects.push({
      rect: primaryRect,
      action: () => {
        if (hasNext) {
          this.startLevel(this.levelIndex + 1);
        } else {
          this.startLevel(cleared ? 0 : this.levelIndex);
        }
      },
    });

    // Secondary button: Menu / Levels
    const secRect: Rect = { x: leftX + primaryW + gap, y: btnY, w: secW, h: btnH };
    this.overlayGfx.fillStyle(0x0f2238, 0.95);
    this.overlayGfx.fillRoundedRect(secRect.x, secRect.y, secRect.w, secRect.h, 8);
    this.overlayGfx.lineStyle(1.5, 0x38bdf8, 0.85);
    this.overlayGfx.strokeRoundedRect(secRect.x, secRect.y, secRect.w, secRect.h, 8);

    this.overlayContainer.add(
      this.add
        .text(secRect.x + secRect.w * 0.5, secRect.y + secRect.h * 0.5, 'SECTORS', {
          fontFamily: 'ChakraPetch',
          fontSize: compact ? '15px' : '18px',
          color: '#7dd3fc',
        })
        .setOrigin(0.5),
    );

    this.overlayHitRects.push({
      rect: secRect,
      action: () => {
        this.screen = 'title';
        this.prepareLevel(this.levelIndex, false);
        this.rebuildOverlay();
        this.syncSnapshot();
      },
    });
  }
}
