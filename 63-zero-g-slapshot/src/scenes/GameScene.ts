import Phaser from 'phaser';
import { soundManager } from '../audio';
import { ARENA_HEIGHT, ARENA_WIDTH, LEVELS, WALL_THICKNESS } from '../levels';
import {
  applyDirectionalPulse,
  applyRetroBrake,
  BOT_RADIUS,
  getBrakeDeltaV,
  getPulseCooldown,
  getPulseDeltaV,
  getSafeDockSpeed,
  PUCK_RADIUS,
  stepZeroGPhysics,
} from '../physics';
import { getSaveData, isTouchDevice, persistSaveData, vibrate } from '../platform';
import {
  BodyEntity,
  GameScreen,
  GameStateSnapshot,
  LevelDef,
  PhysicsEvent,
  UpgradeId,
  UpgradeLevels,
} from '../types';

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: number;
  alpha: number;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

interface GameSceneInitData {
  levelIndex?: number;
  score?: number;
  upgrades?: UpgradeLevels;
}

export class GameScene extends Phaser.Scene {
  // Progression state
  private levelIndex = 0;
  private levelDef!: LevelDef;
  private score = 0;
  private upgrades: UpgradeLevels = { gyros: 0, stabilizers: 0, nozzles: 0 };
  private screenState: GameScreen = 'playing';
  private timeLeft = 60;
  private pulsesUsed = 0;
  private pulseCooldownTimer = 0;
  private scrambleBeepTimer = 0;
  private scrambleActive = false;
  private paused = false;

  // Entities
  private player!: BodyEntity;
  private pucks: BodyEntity[] = [];

  // World display objects (inside worldContainer so arena scales & centers cleanly)
  private worldContainer!: Phaser.GameObjects.Container;
  private iceFloor!: Phaser.GameObjects.TileSprite;
  private rinkMarkings!: Phaser.GameObjects.Graphics;
  private trailGfx!: Phaser.GameObjects.Graphics;
  private vectorGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private playerSprite!: Phaser.GameObjects.Image;
  private puckSprites: Map<string, Phaser.GameObjects.Image> = new Map();
  private baySprites: Phaser.GameObjects.Image[] = [];
  private bumperSprites: Phaser.GameObjects.Image[] = [];
  private thrusterEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private shockwaves: Shockwave[] = [];
  private callouts: FloatingCallout[] = [];
  private worldScale = 1;
  private worldOffsetX = 0;
  private worldOffsetY = 0;

  // HUD & Overlays (screen space)
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private sectorText!: Phaser.GameObjects.Text;
  private pucksText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private velText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private scrambleBanner!: Phaser.GameObjects.Text;
  private tipBanner!: Phaser.GameObjects.Text;
  private restartBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private controlBarBg!: Phaser.GameObjects.Graphics;
  private controlBarText!: Phaser.GameObjects.Text;

  // Mobile touch controls
  private touchContainer!: Phaser.GameObjects.Container;
  private touchDirActive: { x: number; y: number } = { x: 0, y: 0 };
  private touchBrakePressed = false;

  // Modal overlay (Upgrade / GameOver / Victory)
  private modalContainer!: Phaser.GameObjects.Container;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    R: Phaser.Input.Keyboard.Key;
    ONE: Phaser.Input.Keyboard.Key;
    TWO: Phaser.Input.Keyboard.Key;
    THREE: Phaser.Input.Keyboard.Key;
  };
  private gamepadBrakeLatch = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  public init(data?: GameSceneInitData): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, data?.levelIndex ?? 0));
    this.score = data?.score ?? 0;
    this.upgrades = data?.upgrades
      ? { ...data.upgrades }
      : { gyros: 0, stabilizers: 0, nozzles: 0 };
    this.levelDef = LEVELS[this.levelIndex];
    this.screenState = 'playing';
    this.timeLeft = this.levelDef.timeLimit;
    this.pulsesUsed = 0;
    this.pulseCooldownTimer = 0;
    this.scrambleBeepTimer = 0;
    this.scrambleActive = false;
    this.paused = false;
    this.puckSprites = new Map();
    this.baySprites = [];
    this.bumperSprites = [];
    this.shockwaves = [];
    this.callouts = [];
    this.touchDirActive = { x: 0, y: 0 };
    this.touchBrakePressed = false;
    this.gamepadBrakeLatch = false;
  }

  public create(): void {
    this.cameras.main.setBackgroundColor('#071422');

    this.buildWorld();
    this.buildHud();
    this.buildTouchControls();
    this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);

    this.setupInputs();
    this.layout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.syncWindowHandle();
  }

  private buildWorld(): void {
    this.worldContainer = this.add.container(0, 0).setDepth(1);

    // Seamless gleaming ice rink floor
    this.iceFloor = this.add
      .tileSprite(0, 0, ARENA_WIDTH, ARENA_HEIGHT, 'ice_rink_tile')
      .setOrigin(0, 0)
      .setTint(0x88b3ce)
      .setTileScale(0.45, 0.45);
    this.worldContainer.add(this.iceFloor);

    // Subtle ice hockey rink markings (center ice, blue lines, crease arcs)
    this.rinkMarkings = this.add.graphics();
    this.drawRinkMarkings();
    this.worldContainer.add(this.rinkMarkings);

    // Loading Bays
    for (let i = 0; i < this.levelDef.bays.length; i++) {
      const bay = this.levelDef.bays[i];
      const sp = this.add
        .image(bay.x, bay.y, 'loading_bay')
        .setDisplaySize(bay.radius * 2.15, bay.radius * 2.15);
      this.worldContainer.add(sp);
      this.baySprites.push(sp);
    }

    // Outer boundary walls tiled cleanly with ice_wall_block
    const tile = WALL_THICKNESS;
    for (let x = 0; x < ARENA_WIDTH; x += tile) {
      this.worldContainer.add(
        this.add.image(x + tile / 2, tile / 2, 'ice_wall_block').setDisplaySize(tile, tile),
      );
      this.worldContainer.add(
        this.add
          .image(x + tile / 2, ARENA_HEIGHT - tile / 2, 'ice_wall_block')
          .setDisplaySize(tile, tile),
      );
    }
    for (let y = tile; y < ARENA_HEIGHT - tile; y += tile) {
      this.worldContainer.add(
        this.add.image(tile / 2, y + tile / 2, 'ice_wall_block').setDisplaySize(tile, tile),
      );
      this.worldContainer.add(
        this.add
          .image(ARENA_WIDTH - tile / 2, y + tile / 2, 'ice_wall_block')
          .setDisplaySize(tile, tile),
      );
    }

    // Interior walls & elastic bumper walls
    for (const w of this.levelDef.walls) {
      if (w.isBumper) {
        const g = this.add.graphics();
        g.fillStyle(0x20152a, 0.95);
        g.fillRoundedRect(w.x, w.y, w.w, w.h, 8);
        g.lineStyle(4, 0xff5e3a, 1);
        g.strokeRoundedRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4, 7);
        g.lineStyle(2, 0xffc68a, 0.85);
        g.strokeRoundedRect(w.x + 6, w.y + 6, w.w - 12, w.h - 12, 4);
        this.worldContainer.add(g);
      } else {
        const cols = Math.max(1, Math.round(w.w / tile));
        const rows = Math.max(1, Math.round(w.h / tile));
        const cw = w.w / cols;
        const ch = w.h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const bx = w.x + (c + 0.5) * cw;
            const by = w.y + (r + 0.5) * ch;
            this.worldContainer.add(
              this.add.image(bx, by, 'ice_wall_block').setDisplaySize(cw, ch),
            );
          }
        }
      }
    }

    // Elastic hazard bumper pillars
    for (const bp of this.levelDef.bumpers) {
      const sp = this.add
        .image(bp.x, bp.y, 'bumper_pillar')
        .setDisplaySize(bp.radius * 2.1, bp.radius * 2.1);
      this.worldContainer.add(sp);
      this.bumperSprites.push(sp);
    }

    // Glide trails & thruster particles layer
    this.trailGfx = this.add.graphics();
    this.worldContainer.add(this.trailGfx);

    this.thrusterEmitter = this.add.particles(0, 0, 'fx_spark', {
      lifespan: { min: 180, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.95, end: 0 },
      blendMode: 'ADD',
      emitting: false,
    });
    this.worldContainer.add(this.thrusterEmitter);

    // Vector arrow overlay (Velocity + Opposing Brake Vector)
    this.vectorGfx = this.add.graphics();
    this.worldContainer.add(this.vectorGfx);

    // Cargo Pucks
    this.pucks = this.levelDef.pucks.map((p, idx) => ({
      id: `puck_${idx}`,
      x: p.x,
      y: p.y,
      vx: 0,
      vy: 0,
      radius: PUCK_RADIUS,
      mass: 1.0,
      angle: 0,
      targetAngle: 0,
      locked: false,
      lockedBayIndex: -1,
      tooFastCooldown: 0,
      trail: [],
    }));

    for (const puck of this.pucks) {
      const sp = this.add
        .image(puck.x, puck.y, 'cargo_puck')
        .setDisplaySize(PUCK_RADIUS * 2.15, PUCK_RADIUS * 2.15);
      this.worldContainer.add(sp);
      this.puckSprites.set(puck.id, sp);
    }

    // Player Hovering Bumper-Bot
    this.player = {
      id: 'player',
      x: this.levelDef.playerStart.x,
      y: this.levelDef.playerStart.y,
      vx: 0,
      vy: 0,
      radius: BOT_RADIUS,
      mass: 1.45,
      angle: Math.PI / 2,
      targetAngle: Math.PI / 2,
      locked: false,
      lockedBayIndex: -1,
      tooFastCooldown: 0,
      trail: [],
    };
    this.playerSprite = this.add
      .image(this.player.x, this.player.y, 'bumper_bot')
      .setDisplaySize(BOT_RADIUS * 2.25, BOT_RADIUS * 2.25);
    this.worldContainer.add(this.playerSprite);

    // Shockwaves & top-layer arena VFX
    this.fxGfx = this.add.graphics();
    this.worldContainer.add(this.fxGfx);
  }

  private drawRinkMarkings(): void {
    const g = this.rinkMarkings;
    g.clear();
    // Center red-coral line (subtle)
    g.lineStyle(4, 0xff6b57, 0.22);
    g.lineBetween(ARENA_WIDTH * 0.5, WALL_THICKNESS, ARENA_WIDTH * 0.5, ARENA_HEIGHT - WALL_THICKNESS);
    // Blue zone lines
    g.lineStyle(4, 0x38d9f5, 0.25);
    g.lineBetween(ARENA_WIDTH * 0.3, WALL_THICKNESS, ARENA_WIDTH * 0.3, ARENA_HEIGHT - WALL_THICKNESS);
    g.lineBetween(ARENA_WIDTH * 0.7, WALL_THICKNESS, ARENA_WIDTH * 0.7, ARENA_HEIGHT - WALL_THICKNESS);
    // Center ice circle
    g.lineStyle(3, 0x5ee8ff, 0.3);
    g.strokeCircle(ARENA_WIDTH * 0.5, ARENA_HEIGHT * 0.5, 84);
    g.fillStyle(0x5ee8ff, 0.22);
    g.fillCircle(ARENA_WIDTH * 0.5, ARENA_HEIGHT * 0.5, 8);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudBg = this.add.graphics();
    this.hudContainer.add(this.hudBg);

    const hudStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#d8f6ff',
    };

    this.sectorText = this.add.text(0, 0, this.levelDef.name, {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#6ce8ff',
    });
    this.pucksText = this.add.text(0, 0, `PUCKS 0/${this.pucks.length}`, hudStyle);
    this.timerText = this.add.text(0, 0, `TIME ${this.timeLeft.toFixed(1)}s`, hudStyle);
    this.velText = this.add.text(0, 0, 'VEL 0 px/s', { ...hudStyle, color: '#7ef7d4' });
    this.scoreText = this.add.text(0, 0, `SCORE ${this.score}`, { ...hudStyle, color: '#ffd166' });

    this.scrambleBanner = this.add
      .text(0, 0, 'CARGO SCRAMBLE! HURRY!', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ff6454',
        backgroundColor: '#2a0b14',
        padding: { x: 10, y: 3 },
      })
      .setOrigin(0.5, 0)
      .setVisible(false);

    this.tipBanner = this.add
      .text(0, 0, this.levelDef.tip, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#e8fbff',
        backgroundColor: '#091f35cc',
        padding: { x: 12, y: 4 },
      })
      .setOrigin(0.5, 0);

    // Compact Restart & Mute buttons in top-right
    this.restartBtn = this.createSmallHudButton('RETRY', () => {
      soundManager.playSfx(this, 'sfx_ui_click', 0.65);
      this.restartLevel();
    });

    const muteText = soundManager.isMuted() ? 'SFX OFF' : 'SFX ON';
    this.muteBtn = this.createSmallHudButton(muteText, () => {
      const muted = soundManager.toggleMute(this);
      this.muteLabel.setText(muted ? 'SFX OFF' : 'SFX ON');
      if (!muted) {
        soundManager.unlockAndStartBgm(this);
        soundManager.playSfx(this, 'sfx_ui_click', 0.65);
      }
    });
    this.muteLabel = this.muteBtn.getAt(1) as Phaser.GameObjects.Text;

    // Bottom control hint bar
    this.controlBarBg = this.add.graphics();
    const controlText = isTouchDevice()
      ? 'TAP RINK OR USE PAD FOR THRUSTER PULSE  ·  HOLD/TAP BRAKE TO STOP'
      : 'WASD / ARROWS: Pulse Thrust  ·  SPACE: Equal & Opposite Brake  ·  CLICK: Vector Pulse  ·  R: Restart';
    this.controlBarText = this.add
      .text(0, 0, controlText, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        color: '#9adbf0',
      })
      .setOrigin(0.5, 0.5);

    this.hudContainer.add([
      this.sectorText,
      this.pucksText,
      this.timerText,
      this.velText,
      this.scoreText,
      this.scrambleBanner,
      this.tipBanner,
      this.restartBtn,
      this.muteBtn,
      this.controlBarBg,
      this.controlBarText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);

    // Fade out level tip after 7 seconds so rink stays clean
    this.time.delayedCall(7000, () => {
      if (this.tipBanner && this.tipBanner.active) {
        this.tweens.add({
          targets: this.tipBanner,
          alpha: 0,
          duration: 600,
        });
      }
    });
  }

  private createSmallHudButton(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    const w = 74;
    const h = 30;
    const draw = (hot: boolean) => {
      bg.clear();
      bg.fillStyle(hot ? 0x1b4c70 : 0x0c2740, 0.95);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 7);
      bg.lineStyle(1.5, hot ? 0x7ef2ff : 0x38b8d8, 0.9);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 7);
    };
    draw(false);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#d8f6ff',
      })
      .setOrigin(0.5);
    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      onClick();
    });
    return c;
  }

  private buildTouchControls(): void {
    this.touchContainer = this.add.container(0, 0).setDepth(35);
    const showTouch = isTouchDevice();
    this.touchContainer.setVisible(showTouch);

    const makePadBtn = (
      label: string,
      dx: number,
      dy: number,
      size: number,
      accent: number,
      isBrake = false,
    ): Phaser.GameObjects.Container => {
      const btn = this.add.container(0, 0);
      const g = this.add.graphics();
      const draw = (active: boolean) => {
        g.clear();
        g.fillStyle(active ? accent : 0x092238, active ? 0.88 : 0.72);
        g.fillRoundedRect(-size / 2, -size / 2, size, size, 14);
        g.lineStyle(2.5, accent, 0.95);
        g.strokeRoundedRect(-size / 2, -size / 2, size, size, 14);
      };
      draw(false);
      const t = this.add
        .text(0, 0, label, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isBrake ? '15px' : '22px',
          fontStyle: 'bold',
          color: '#e8fbff',
        })
        .setOrigin(0.5);
      btn.add([g, t]);
      btn.setSize(size, size);
      btn.setInteractive();
      btn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation();
        soundManager.unlockAndStartBgm(this);
        draw(true);
        if (isBrake) {
          this.touchBrakePressed = true;
          this.tryFireBrake();
        } else {
          this.touchDirActive = { x: dx, y: dy };
          this.tryFirePulse(dx, dy);
        }
      });
      const release = () => {
        draw(false);
        if (isBrake) {
          this.touchBrakePressed = false;
        } else if (this.touchDirActive.x === dx && this.touchDirActive.y === dy) {
          this.touchDirActive = { x: 0, y: 0 };
        }
      };
      btn.on('pointerup', release);
      btn.on('pointerout', release);
      return btn;
    };

    const up = makePadBtn('▲', 0, -1, 52, 0x38dcf7);
    const down = makePadBtn('▼', 0, 1, 52, 0x38dcf7);
    const left = makePadBtn('◀', -1, 0, 52, 0x38dcf7);
    const right = makePadBtn('▶', 1, 0, 52, 0x38dcf7);
    const brake = makePadBtn('BRAKE', 0, 0, 74, 0xff6e54, true);

    up.setName('pad_up');
    down.setName('pad_down');
    left.setName('pad_left');
    right.setName('pad_right');
    brake.setName('pad_brake');

    this.touchContainer.add([up, down, left, right, brake]);
    this.touchContainer.setScrollFactor(0, 0, true);
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        R: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
        ONE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        TWO: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        THREE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      };

      // Instant pulse on keydown for ultra-crisp tap feel
      this.input.keyboard.on('keydown', (ev: KeyboardEvent) => {
        soundManager.unlockAndStartBgm(this);
        if (this.screenState === 'upgrade') {
          if (ev.key === '1') this.selectUpgrade('gyros');
          else if (ev.key === '2') this.selectUpgrade('stabilizers');
          else if (ev.key === '3') this.selectUpgrade('nozzles');
          return;
        }
        if (this.screenState === 'gameover' || this.screenState === 'victory') {
          if (ev.code === 'Space' || ev.code === 'Enter') {
            if (this.screenState === 'gameover') this.restartLevel();
            else this.startNewRun();
          }
          return;
        }
        if (ev.code === 'KeyR') {
          this.restartLevel();
          return;
        }
        if (ev.code === 'Space' || ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') {
          this.tryFireBrake();
          return;
        }
        const dir = this.readKeyboardDir();
        if (dir.x !== 0 || dir.y !== 0) {
          this.tryFirePulse(dir.x, dir.y);
        }
      });
    }

    // Click / tap directly on the rink to fire a vector thruster pulse toward the pointer
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      soundManager.unlockAndStartBgm(this);
      if (this.screenState !== 'playing' || this.paused) return;
      if (currentlyOver.length > 0) return; // Ignore clicks on HUD/touch buttons
      const wx = (pointer.x - this.worldOffsetX) / this.worldScale;
      const wy = (pointer.y - this.worldOffsetY) / this.worldScale;
      if (wx >= 0 && wx <= ARENA_WIDTH && wy >= 0 && wy <= ARENA_HEIGHT) {
        const dx = wx - this.player.x;
        const dy = wy - this.player.y;
        if (Math.hypot(dx, dy) > 12) {
          this.tryFirePulse(dx, dy);
        } else {
          this.tryFireBrake();
        }
      }
    });
  }

  private layout(width: number, height: number): void {
    const compact = height < 460 || width < 780;
    const topBarH = compact ? 44 : 52;
    const bottomBarH = isTouchDevice() ? 22 : 30;
    const sidePad = 14;

    // Fit the 1120x640 arena cleanly in the safe viewport area
    const availW = Math.max(240, width - sidePad * 2);
    const availH = Math.max(180, height - topBarH - bottomBarH - 16);
    this.worldScale = Math.min(availW / ARENA_WIDTH, availH / ARENA_HEIGHT);
    this.worldOffsetX = (width - ARENA_WIDTH * this.worldScale) * 0.5;
    this.worldOffsetY = topBarH + (availH - ARENA_HEIGHT * this.worldScale) * 0.5 + 4;

    this.worldContainer.setScale(this.worldScale);
    this.worldContainer.setPosition(this.worldOffsetX, this.worldOffsetY);

    // Top HUD bar (leave top-left safe breathing room for host Play menu on phones)
    this.hudBg.clear();
    this.hudBg.fillStyle(0x061526, 0.9);
    this.hudBg.fillRect(0, 0, width, topBarH);
    this.hudBg.lineStyle(2, 0x2689b8, 0.7);
    this.hudBg.lineBetween(0, topBarH, width, topBarH);

    const midY = topBarH * 0.5;
    const leftSafe = isTouchDevice() ? 58 : 16;
    const fontSize = compact ? '13px' : '15px';

    this.sectorText
      .setFontSize(compact ? '13px' : '16px')
      .setOrigin(0, 0.5)
      .setPosition(leftSafe, midY);

    this.pucksText
      .setFontSize(fontSize)
      .setOrigin(0.5, 0.5)
      .setPosition(width * 0.36, midY);

    this.timerText
      .setFontSize(fontSize)
      .setOrigin(0.5, 0.5)
      .setPosition(width * 0.52, midY);

    this.velText
      .setFontSize(fontSize)
      .setOrigin(0.5, 0.5)
      .setPosition(width * 0.67, midY)
      .setVisible(width >= 680);

    this.scoreText
      .setFontSize(fontSize)
      .setOrigin(1, 0.5)
      .setPosition(width - 178, midY);

    this.restartBtn.setPosition(width - 126, midY);
    this.muteBtn.setPosition(width - 46, midY);

    const bannerY = Math.max(topBarH + 8, this.worldOffsetY + WALL_THICKNESS * this.worldScale + 6);
    this.scrambleBanner.setPosition(width * 0.5, bannerY);
    this.tipBanner
      .setFontSize(compact ? '12px' : '14px')
      .setPosition(width * 0.5, bannerY);

    // Bottom control bar
    this.controlBarBg.clear();
    this.controlBarBg.fillStyle(0x061526, 0.85);
    this.controlBarBg.fillRect(0, height - bottomBarH, width, bottomBarH);
    this.controlBarText
      .setFontSize(compact ? '11px' : '12px')
      .setPosition(width * 0.5, height - bottomBarH * 0.5);

    // Position mobile touch controls cleanly in bottom-left and bottom-right safe zones
    const padCx = 94;
    const padCy = height - 96;
    const step = 56;
    (this.touchContainer.getByName('pad_up') as Phaser.GameObjects.Container)?.setPosition(padCx, padCy - step);
    (this.touchContainer.getByName('pad_down') as Phaser.GameObjects.Container)?.setPosition(padCx, padCy + step * 0.72);
    (this.touchContainer.getByName('pad_left') as Phaser.GameObjects.Container)?.setPosition(padCx - step, padCy - 6);
    (this.touchContainer.getByName('pad_right') as Phaser.GameObjects.Container)?.setPosition(padCx + step, padCy - 6);
    (this.touchContainer.getByName('pad_brake') as Phaser.GameObjects.Container)?.setPosition(width - 70, height - 86);

    // Re-center modal if currently visible
    if (this.modalContainer.visible) {
      this.modalContainer.setPosition(width * 0.5, height * 0.5);
    }
  }

  private readKeyboardDir(): { x: number; y: number } {
    if (!this.cursors || !this.keys) return { x: 0, y: 0 };
    let dx = 0;
    let dy = 0;
    if (this.cursors.left.isDown || this.keys.A.isDown) dx -= 1;
    if (this.cursors.right.isDown || this.keys.D.isDown) dx += 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) dy -= 1;
    if (this.cursors.down.isDown || this.keys.S.isDown) dy += 1;
    return { x: dx, y: dy };
  }

  private pollGamepad(): { dx: number; dy: number; brake: boolean } {
    const pads = navigator.getGamepads?.();
    if (!pads) return { dx: 0, dy: 0, brake: false };
    for (const gp of pads) {
      if (!gp) continue;
      let dx = gp.axes[0] ?? 0;
      let dy = gp.axes[1] ?? 0;
      if (Math.hypot(dx, dy) < 0.35) {
        dx = 0;
        dy = 0;
      }
      if (gp.buttons[14]?.pressed) dx = -1;
      if (gp.buttons[15]?.pressed) dx = 1;
      if (gp.buttons[12]?.pressed) dy = -1;
      if (gp.buttons[13]?.pressed) dy = 1;
      const brake = Boolean(
        gp.buttons[0]?.pressed || gp.buttons[1]?.pressed || gp.buttons[4]?.pressed || gp.buttons[5]?.pressed,
      );
      return { dx, dy, brake };
    }
    return { dx: 0, dy: 0, brake: false };
  }

  private tryFirePulse(dx: number, dy: number): void {
    if (this.screenState !== 'playing' || this.paused) return;
    if (this.pulseCooldownTimer > 0) return;
    const len = Math.hypot(dx, dy);
    if (len < 1e-4) return;
    const nx = dx / len;
    const ny = dy / len;

    const deltaV = getPulseDeltaV(this.upgrades);
    applyDirectionalPulse(this.player, nx, ny, deltaV);
    this.pulsesUsed += 1;
    this.pulseCooldownTimer = getPulseCooldown(this.upgrades);

    // Emit crisp thruster particle plume opposite the thrust direction
    this.emitThrusterPlume(-nx, -ny, 0x4ef0ff, 14);
    soundManager.playSfx(this, 'sfx_thruster', 0.62, 120);
    vibrate(12);
  }

  private tryFireBrake(): void {
    if (this.screenState !== 'playing' || this.paused) return;
    if (this.pulseCooldownTimer > 0) return;

    const brakeDeltaV = getBrakeDeltaV(this.upgrades);
    const res = applyRetroBrake(this.player, brakeDeltaV);
    if (!res.applied) return;

    this.pulsesUsed += 1;
    this.pulseCooldownTimer = getPulseCooldown(this.upgrades) * 0.92;

    // Emit retro-braking plume forward (opposite the braking force, i.e., along former velocity!)
    this.emitThrusterPlume(-res.dirX, -res.dirY, 0xff8a65, 16);
    this.shockwaves.push({
      x: this.player.x,
      y: this.player.y,
      radius: BOT_RADIUS * 0.9,
      maxRadius: BOT_RADIUS * 2.2,
      color: 0x6ce8ff,
      alpha: 0.75,
    });
    soundManager.playSfx(this, 'sfx_brake', 0.65, 90);
    vibrate(14);
  }

  private emitThrusterPlume(plumeDirX: number, plumeDirY: number, tint: number, count: number): void {
    const baseAngle = Phaser.Math.RadToDeg(Math.atan2(plumeDirY, plumeDirX));
    const emitX = this.player.x + plumeDirX * (BOT_RADIUS * 0.95);
    const emitY = this.player.y + plumeDirY * (BOT_RADIUS * 0.95);
    this.thrusterEmitter.setParticleTint(tint);
    this.thrusterEmitter.setParticleSpeed(110, 260);
    this.thrusterEmitter.setConfig({
      angle: { min: baseAngle - 24, max: baseAngle + 24 },
      speed: { min: 110, max: 260 },
      lifespan: { min: 160, max: 320 },
      scale: { start: 0.85, end: 0 },
      alpha: { start: 0.95, end: 0 },
      tint,
      blendMode: 'ADD',
    });
    this.thrusterEmitter.explode(count, emitX, emitY);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt, true);
  }

  public stepSimulation(dt: number, readLiveInputs: boolean): void {
    if (this.paused) return;

    if (this.screenState === 'playing') {
      if (this.pulseCooldownTimer > 0) {
        this.pulseCooldownTimer = Math.max(0, this.pulseCooldownTimer - dt);
      }

      if (readLiveInputs) {
        // Continuous held directional key fires discrete rhythmic pulses
        const kb = this.readKeyboardDir();
        const gp = this.pollGamepad();
        const heldBrake =
          this.keys?.SPACE.isDown ||
          this.keys?.SHIFT.isDown ||
          this.touchBrakePressed ||
          gp.brake;

        if (heldBrake && !this.gamepadBrakeLatch) {
          this.tryFireBrake();
          if (gp.brake) this.gamepadBrakeLatch = true;
        } else if (!gp.brake) {
          this.gamepadBrakeLatch = false;
        }

        const dirX = kb.x !== 0 || kb.y !== 0 ? kb.x : this.touchDirActive.x !== 0 || this.touchDirActive.y !== 0 ? this.touchDirActive.x : gp.dx;
        const dirY = kb.x !== 0 || kb.y !== 0 ? kb.y : this.touchDirActive.x !== 0 || this.touchDirActive.y !== 0 ? this.touchDirActive.y : gp.dy;

        if ((dirX !== 0 || dirY !== 0) && this.pulseCooldownTimer <= 0) {
          this.tryFirePulse(dirX, dirY);
        }
      }

      // Countdown timer & Cargo Scramble warning beeps
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 15 && this.timeLeft > 0) {
        this.scrambleActive = true;
        this.scrambleBeepTimer -= dt;
        const beepInterval = this.timeLeft <= 5 ? 0.55 : 1.0;
        if (this.scrambleBeepTimer <= 0) {
          this.scrambleBeepTimer = beepInterval;
          soundManager.playSfx(this, 'sfx_warning', 0.55);
        }
      } else {
        this.scrambleActive = false;
      }

      if (this.timeLeft <= 0) {
        this.triggerMissionFailed();
        return;
      }

      // Step zero-G physics
      const events = stepZeroGPhysics(
        dt,
        this.player,
        this.pucks,
        this.levelDef.walls,
        this.levelDef.bumpers,
        this.levelDef.bays,
        this.upgrades,
      );
      this.handlePhysicsEvents(events);

      // Check sector clear
      const delivered = this.pucks.filter((p) => p.locked).length;
      if (delivered === this.pucks.length) {
        this.triggerSectorClear();
      }
    }

    this.updateVisuals(dt);
    this.syncWindowHandle();
  }

  private handlePhysicsEvents(events: PhysicsEvent[]): void {
    for (const ev of events) {
      if (ev.type === 'bumper') {
        soundManager.playSfx(this, 'sfx_bumper', 0.72, 100);
        vibrate(24);
        this.cameras.main.shake(120, 0.0055 * ev.intensity);
        this.shockwaves.push({
          x: ev.x,
          y: ev.y,
          radius: 12,
          maxRadius: 64,
          color: 0xff5e3a,
          alpha: 0.95,
        });
        this.spawnCallout(ev.x, ev.y - 24, 'BOUNCE!', '#ff8a65');
      } else if (ev.type === 'wall') {
        soundManager.playSfx(this, 'sfx_wall', 0.35 + ev.intensity * 0.3, 140);
        this.shockwaves.push({
          x: ev.x,
          y: ev.y,
          radius: 6,
          maxRadius: 28,
          color: 0x8ce8ff,
          alpha: 0.6,
        });
      } else if (ev.type === 'puck_hit') {
        soundManager.playSfx(this, 'sfx_puck_hit', 0.45 + ev.intensity * 0.35, 110);
        vibrate(10);
        this.shockwaves.push({
          x: ev.x,
          y: ev.y,
          radius: 8,
          maxRadius: 36,
          color: 0xffd166,
          alpha: 0.8,
        });
      } else if (ev.type === 'deliver') {
        soundManager.playSfx(this, 'sfx_deliver', 0.8);
        vibrate(28);
        this.score += 250;
        if (ev.entityId) {
          const sp = this.puckSprites.get(ev.entityId);
          if (sp) {
            sp.setTexture('cargo_puck_locked');
            this.tweens.add({
              targets: sp,
              scaleX: sp.scaleX * 1.18,
              scaleY: sp.scaleY * 1.18,
              duration: 140,
              yoyo: true,
            });
          }
        }
        if (typeof ev.bayIndex === 'number' && this.baySprites[ev.bayIndex]) {
          this.baySprites[ev.bayIndex].setTint(0x66ffbb);
        }
        this.shockwaves.push({
          x: ev.x,
          y: ev.y,
          radius: 18,
          maxRadius: 88,
          color: 0x38ffaa,
          alpha: 1,
        });
        this.spawnCallout(ev.x, ev.y - 34, 'DOCKED +250', '#4dffb8');
      } else if (ev.type === 'too_fast') {
        soundManager.playSfx(this, 'sfx_too_fast', 0.6);
        this.spawnCallout(ev.x, ev.y, 'TOO FAST! BRAKE!', '#ff7b6b');
      }
    }
  }

  private spawnCallout(wx: number, wy: number, message: string, color: string): void {
    const txt = this.add
      .text(wx, wy, message, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color,
        stroke: '#04121f',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.worldContainer.add(txt);
    this.callouts.push({ text: txt, vy: -34, life: 0, maxLife: 0.85 });
  }

  private updateVisuals(dt: number): void {
    // Sync sprites
    this.playerSprite.setPosition(this.player.x, this.player.y);
    this.playerSprite.setRotation(this.player.angle);

    for (const puck of this.pucks) {
      const sp = this.puckSprites.get(puck.id);
      if (sp) {
        sp.setPosition(puck.x, puck.y);
        if (!puck.locked) {
          sp.rotation += Math.hypot(puck.vx, puck.vy) * dt * 0.004;
        }
      }
    }

    // Subtle pulse on active loading bays
    const pulse = 0.94 + Math.sin(this.time.now * 0.005) * 0.06;
    for (let i = 0; i < this.baySprites.length; i++) {
      const occupied = this.pucks.some((p) => p.locked && p.lockedBayIndex === i);
      this.baySprites[i].setAlpha(occupied ? 1 : pulse);
    }

    // Draw glowing glide trails
    this.trailGfx.clear();
    this.drawTrail(this.player.trail, 0x38e8ff, 9);
    for (const puck of this.pucks) {
      this.drawTrail(puck.trail, puck.locked ? 0x38ffaa : 0xffb838, 7);
    }

    // Draw velocity & opposing brake vectors on the player (visualizing Newton's 1st Law!)
    this.vectorGfx.clear();
    const speed = Math.hypot(this.player.vx, this.player.vy);
    if (speed > 14 && this.screenState === 'playing') {
      const nx = this.player.vx / speed;
      const ny = this.player.vy / speed;
      const len = Math.min(82, 26 + speed * 0.16);
      const sx = this.player.x + nx * (BOT_RADIUS + 4);
      const sy = this.player.y + ny * (BOT_RADIUS + 4);
      const ex = sx + nx * len;
      const ey = sy + ny * len;

      // Forward inertia velocity vector (cyan)
      this.vectorGfx.lineStyle(3, 0x4ef0ff, 0.9);
      this.vectorGfx.lineBetween(sx, sy, ex, ey);
      const head = 9;
      const a = Math.atan2(ny, nx);
      this.vectorGfx.fillStyle(0x4ef0ff, 0.95);
      this.vectorGfx.fillTriangle(
        ex,
        ey,
        ex - Math.cos(a - 0.5) * head,
        ey - Math.sin(a - 0.5) * head,
        ex - Math.cos(a + 0.5) * head,
        ey - Math.sin(a + 0.5) * head,
      );

      // Equal-and-opposite retro-brake guide (subtle coral-mint dashed ticks opposite v)
      const bLen = Math.min(44, 16 + speed * 0.08);
      const bx0 = this.player.x - nx * (BOT_RADIUS + 5);
      const by0 = this.player.y - ny * (BOT_RADIUS + 5);
      const bx1 = bx0 - nx * bLen;
      const by1 = by0 - ny * bLen;
      this.vectorGfx.lineStyle(2, 0xff7b63, 0.55);
      this.vectorGfx.lineBetween(bx0, by0, bx1, by1);
    }

    // Draw subtle speed ring around unlocked pucks when approaching safe dock speed
    const safeSpeed = getSafeDockSpeed(this.upgrades);
    for (const puck of this.pucks) {
      if (puck.locked) continue;
      const ps = Math.hypot(puck.vx, puck.vy);
      if (ps > 15) {
        const ringColor = ps <= safeSpeed ? 0x4dffb8 : 0xff7b63;
        this.vectorGfx.lineStyle(2, ringColor, 0.55);
        this.vectorGfx.strokeCircle(puck.x, puck.y, PUCK_RADIUS + 5);
      }
    }

    // Update shockwaves
    this.fxGfx.clear();
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 11);
      sw.alpha -= dt * 2.4;
      if (sw.alpha <= 0.02) {
        this.shockwaves.splice(i, 1);
      } else {
        this.fxGfx.lineStyle(3.5, sw.color, sw.alpha);
        this.fxGfx.strokeCircle(sw.x, sw.y, sw.radius);
      }
    }

    // Update floating callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.text.y += c.vy * dt;
      c.text.setAlpha(Math.max(0, 1 - c.life / c.maxLife));
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }

    // Update HUD readouts
    const delivered = this.pucks.filter((p) => p.locked).length;
    this.pucksText.setText(`PUCKS ${delivered}/${this.pucks.length}`);
    this.timerText.setText(`TIME ${this.timeLeft.toFixed(1)}s`);
    this.timerText.setColor(this.scrambleActive ? '#ff6454' : '#d8f6ff');
    this.velText.setText(
      this.scale.width < 940 ? `VEL ${Math.round(speed)}` : `VEL ${Math.round(speed)} px/s`,
    );
    this.scoreText.setText(`SCORE ${this.score}`);

    if (this.scrambleActive && this.screenState === 'playing') {
      this.scrambleBanner.setVisible(true);
      this.scrambleBanner.setAlpha(0.55 + Math.abs(Math.sin(this.time.now * 0.012)) * 0.45);
      this.tipBanner.setVisible(false);
    } else {
      this.scrambleBanner.setVisible(false);
    }
  }

  private drawTrail(trail: { x: number; y: number; age: number }[], color: number, maxWidth: number): void {
    if (trail.length < 2) return;
    for (let i = 1; i < trail.length; i++) {
      const p0 = trail[i - 1];
      const p1 = trail[i];
      const t = i / trail.length;
      const fade = Math.max(0, 1 - p1.age / 0.55) * t;
      // Soft outer glow
      this.trailGfx.lineStyle(maxWidth * 2.1 * t, color, fade * 0.25);
      this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
      // Crisp bright inner core
      this.trailGfx.lineStyle(maxWidth * 0.85 * t, 0xe8fbff, fade * 0.72);
      this.trailGfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
  }

  private triggerSectorClear(): void {
    soundManager.playSfx(this, 'sfx_level_clear', 0.8);
    const timeBonus = Math.round(this.timeLeft * 12);
    const efficiencyBonus = this.pulsesUsed <= this.levelDef.parPulses ? 200 : 0;
    this.score += timeBonus + efficiencyBonus;

    const save = getSaveData();
    const nextBestSector = Math.max(save.bestSector, Math.min(LEVELS.length, this.levelIndex + 2));
    persistSaveData({
      highScore: Math.max(save.highScore, this.score),
      bestSector: nextBestSector,
    });

    if (this.levelIndex >= LEVELS.length - 1) {
      this.screenState = 'victory';
      this.showEndModal(true, timeBonus, efficiencyBonus);
    } else {
      this.screenState = 'upgrade';
      this.showUpgradeModal(timeBonus, efficiencyBonus);
    }
    this.syncWindowHandle();
  }

  private triggerMissionFailed(): void {
    this.screenState = 'gameover';
    soundManager.playSfx(this, 'sfx_fail', 0.78);
    const save = getSaveData();
    if (this.score > save.highScore) {
      persistSaveData({ highScore: this.score });
    }
    this.showEndModal(false, 0, 0);
    this.syncWindowHandle();
  }

  private showUpgradeModal(timeBonus: number, efficiencyBonus: number): void {
    this.modalContainer.removeAll(true);
    const { width, height } = this.scale;
    this.modalContainer.setPosition(width * 0.5, height * 0.5).setVisible(true);

    const compact = height < 460 || width < 760;
    const panelW = Math.min(width - 32, compact ? 640 : 760);
    const panelH = Math.min(height - 32, compact ? 320 : 390);

    const bg = this.add.graphics();
    bg.fillStyle(0x04101d, 0.72);
    bg.fillRect(-width, -height, width * 2, height * 2);
    bg.fillStyle(0x071a2e, 0.96);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    bg.lineStyle(2.5, 0x38dcf7, 0.9);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    this.modalContainer.add(bg);

    const header = this.add
      .text(0, -panelH * 0.38, `SECTOR ${this.levelDef.id} CLEARED!`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '26px' : '34px',
        fontStyle: 'bold',
        color: '#4dffb8',
      })
      .setOrigin(0.5);

    const bonusStr = `TIME BONUS +${timeBonus}${efficiencyBonus > 0 ? `  ·  PAR PULSES +${efficiencyBonus}` : ''}  ·  TOTAL ${this.score}`;
    const sub = this.add
      .text(0, -panelH * 0.24, bonusStr, {
        fontFamily: '"Space Mono", monospace',
        fontSize: compact ? '12px' : '14px',
        color: '#ffd166',
      })
      .setOrigin(0.5);

    const prompt = this.add
      .text(0, -panelH * 0.13, 'SELECT AN UPGRADE FOR NEXT SECTOR (CLICK OR PRESS 1 / 2 / 3)', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '13px' : '15px',
        fontStyle: 'bold',
        color: '#9ee8ff',
      })
      .setOrigin(0.5);

    this.modalContainer.add([header, sub, prompt]);

    const options: { id: UpgradeId; key: string; title: string; lv: number; desc: string; color: number }[] = [
      {
        id: 'gyros',
        key: '1',
        title: 'PRECISION GYROS',
        lv: this.upgrades.gyros + 1,
        desc: 'Tighter rotation slew & -18% pulse cooldown for crisp reversals.',
        color: 0x38dcf7,
      },
      {
        id: 'stabilizers',
        key: '2',
        title: 'MAG-STABILIZERS',
        lv: this.upgrades.stabilizers + 1,
        desc: '+35% safe dock speed & gentle cryo capture field inside bays.',
        color: 0x4dffb8,
      },
      {
        id: 'nozzles',
        key: '3',
        title: 'VECTOR NOZZLES',
        lv: this.upgrades.nozzles + 1,
        desc: '+20% thruster impulse & dampens wild elastic bumper rebounds.',
        color: 0xffb838,
      },
    ];

    const cardGap = compact ? 12 : 18;
    const cardW = (panelW - 48 - cardGap * 2) / 3;
    const cardH = compact ? 155 : 190;
    const cardY = panelH * 0.18;

    options.forEach((opt, idx) => {
      const cx = (idx - 1) * (cardW + cardGap);
      const card = this.add.container(cx, cardY);
      const cg = this.add.graphics();
      const drawCard = (hot: boolean) => {
        cg.clear();
        cg.fillStyle(hot ? 0x133859 : 0x0c243b, 0.98);
        cg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        cg.lineStyle(hot ? 3 : 2, opt.color, hot ? 1 : 0.78);
        cg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
      };
      drawCard(false);

      const badge = this.add
        .text(0, -cardH * 0.34, `[${opt.key}]  LV.${opt.lv}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: `#${opt.color.toString(16).padStart(6, '0')}`,
        })
        .setOrigin(0.5);

      const title = this.add
        .text(0, -cardH * 0.14, opt.title, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? '15px' : '18px',
          fontStyle: 'bold',
          color: '#eefaff',
          align: 'center',
          wordWrap: { width: cardW - 18 },
        })
        .setOrigin(0.5);

      const desc = this.add
        .text(0, cardH * 0.18, opt.desc, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#c2e6f7',
          align: 'center',
          wordWrap: { width: cardW - 22 },
          lineSpacing: 4,
        })
        .setOrigin(0.5);

      card.add([cg, badge, title, desc]);
      card.setSize(cardW, cardH);
      card.setInteractive({ useHandCursor: true });
      card.on('pointerover', () => {
        drawCard(true);
        card.setScale(1.03);
      });
      card.on('pointerout', () => {
        drawCard(false);
        card.setScale(1.0);
      });
      card.on('pointerdown', () => this.selectUpgrade(opt.id));
      this.modalContainer.add(card);
    });
  }

  private selectUpgrade(id: UpgradeId): void {
    if (this.screenState !== 'upgrade') return;
    soundManager.playSfx(this, 'sfx_ui_click', 0.75);
    const nextUpgrades: UpgradeLevels = {
      ...this.upgrades,
      [id]: this.upgrades[id] + 1,
    };
    this.scene.restart({
      levelIndex: this.levelIndex + 1,
      score: this.score,
      upgrades: nextUpgrades,
    });
  }

  private showEndModal(victory: boolean, timeBonus: number, efficiencyBonus: number): void {
    this.modalContainer.removeAll(true);
    const { width, height } = this.scale;
    this.modalContainer.setPosition(width * 0.5, height * 0.5).setVisible(true);

    const compact = height < 460 || width < 760;
    const panelW = Math.min(width - 40, 520);
    const panelH = Math.min(height - 40, compact ? 270 : 320);

    const accent = victory ? 0x4dffb8 : 0xff6454;
    const bg = this.add.graphics();
    bg.fillStyle(0x04101d, 0.76);
    bg.fillRect(-width, -height, width * 2, height * 2);
    bg.fillStyle(0x071a2e, 0.96);
    bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    bg.lineStyle(2.5, accent, 0.95);
    bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
    this.modalContainer.add(bg);

    const title = this.add
      .text(0, -panelH * 0.3, victory ? 'ALL SECTORS DELIVERED!' : 'CARGO TIMER EXPIRED', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '26px' : '32px',
        fontStyle: 'bold',
        color: victory ? '#4dffb8' : '#ff6b5b',
      })
      .setOrigin(0.5);

    const save = getSaveData();
    const detail = victory
      ? `Zero-G mastery complete!\nFinal Score: ${this.score}  (High Score: ${save.highScore})${timeBonus > 0 ? `\nLast Sector Bonus: +${timeBonus + efficiencyBonus}` : ''}`
      : `Sector ${this.levelDef.id} cargo scramble ran out of time.\nRemember: tap opposite thrusters to brake smoothly!`;

    const body = this.add
      .text(0, -panelH * 0.03, detail, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#d8f4ff',
        align: 'center',
        wordWrap: { width: panelW - 48 },
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    const btn = this.add.container(0, panelH * 0.28);
    const btnBg = this.add.graphics();
    const bw = 220;
    const bh = 52;
    const drawBtn = (hot: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hot ? 0x7ef2ff : accent, 1);
      btnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    };
    drawBtn(false);
    const btnTxt = this.add
      .text(0, 0, victory ? 'PLAY AGAIN' : 'RETRY SECTOR', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#06192a',
      })
      .setOrigin(0.5);
    btn.add([btnBg, btnTxt]);
    btn.setSize(bw, bh);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerover', () => drawBtn(true));
    btn.on('pointerout', () => drawBtn(false));
    btn.on('pointerdown', () => {
      soundManager.playSfx(this, 'sfx_ui_click', 0.75);
      if (victory) this.startNewRun();
      else this.restartLevel();
    });

    this.modalContainer.add([title, body, btn]);
  }

  public restartLevel(): void {
    this.scene.restart({
      levelIndex: this.levelIndex,
      score: this.score,
      upgrades: { ...this.upgrades },
    });
  }

  public startNewRun(): void {
    this.scene.restart({
      levelIndex: 0,
      score: 0,
      upgrades: { gyros: 0, stabilizers: 0, nozzles: 0 },
    });
  }

  private syncWindowHandle(): void {
    const save = getSaveData();
    const speed = Math.hypot(this.player.vx, this.player.vy);
    const delivered = this.pucks.filter((p) => p.locked).length;
    const snapshot: GameStateSnapshot = {
      screen: this.screenState,
      level: this.levelDef.id,
      totalLevels: LEVELS.length,
      score: this.score,
      highScore: Math.max(save.highScore, this.score),
      lives: this.screenState === 'gameover' ? 0 : 1,
      timeLeft: Number(this.timeLeft.toFixed(2)),
      scrambleActive: this.scrambleActive,
      pucksDelivered: delivered,
      pucksTotal: this.pucks.length,
      pulsesUsed: this.pulsesUsed,
      player: {
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
        vx: Math.round(this.player.vx),
        vy: Math.round(this.player.vy),
        speed: Math.round(speed),
        angle: Number(this.player.angle.toFixed(2)),
      },
      upgrades: { ...this.upgrades },
    };

    window.game = {
      state: snapshot,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt, false);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      restartLevel: () => this.restartLevel(),
    };
  }
}
