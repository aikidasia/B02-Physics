import Phaser from 'phaser';
import { AudioController } from '../audio';
import { ScrapyardHud } from '../hud';
import {
  computeMagneticForce,
  createInitialMagnetState,
  CURRENT_MAX,
  CURRENT_MIN,
  SCRAP_SPECS,
  stepMagnetThermal,
  TURNS_MAX,
  TURNS_MIN,
} from '../physics';
import { loadHighScore, registerAutoSave, saveHighScore, triggerHaptic } from '../platform';
import { CoreMaterial, GameScreen, GameStateSnapshot, MagnetState, ScrapKind, ScrapSpec } from '../types';

const WORLD_W = 1280;
const WORLD_H = 600;
const RAIL_Y = 34;
const FLOOR_Y = 556;
const MIN_TROLLEY_X = 96;
const MAX_TROLLEY_X = 1164;
const MIN_CABLE = 56;
const MAX_CABLE = 424;

const SMELTER_X = 1096;
const SMELTER_MOUTH_Y = 398;
const SMELTER_MOUTH_HALF_W = 86;

interface ScrapEntity {
  id: number;
  spec: ScrapSpec;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  attached: boolean;
  attachOffsetX: number;
  attachOffsetY: number;
  shudderTimer: number;
  hintCooldown: number;
  scored: boolean;
}

interface RustBotEntity {
  id: number;
  sprite: Phaser.GameObjects.Sprite;
  payload: Phaser.GameObjects.Image | null;
  x: number;
  y: number;
  vx: number;
  state: 'scurry' | 'depositing' | 'swatted';
  targetX: number;
  timer: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
  gravity: number;
}

export class ScrapyardScene extends Phaser.Scene {
  private audio!: AudioController;
  private hud!: ScrapyardHud;

  // World hierarchy
  private bgCover!: Phaser.GameObjects.Image;
  private worldContainer!: Phaser.GameObjects.Container;
  private railGfx!: Phaser.GameObjects.Graphics;
  private cableGfx!: Phaser.GameObjects.Graphics;
  private fieldGfx!: Phaser.GameObjects.Graphics;
  private sparksGfx!: Phaser.GameObjects.Graphics;
  private hoverTagBg!: Phaser.GameObjects.Graphics;
  private hoverTagText!: Phaser.GameObjects.Text;

  private trolleySprite!: Phaser.GameObjects.Image;
  private magnetContainer!: Phaser.GameObjects.Container;
  private magnetSprite!: Phaser.GameObjects.Image;
  private coilGlowGfx!: Phaser.GameObjects.Graphics;
  private coreBadgeGfx!: Phaser.GameObjects.Graphics;
  private smelterSprite!: Phaser.GameObjects.Image;
  private smelterLabel!: Phaser.GameObjects.Text;

  // Layout transform
  private worldX = 0;
  private worldY = 56;
  private worldScale = 1;
  private shakeTime = 0;
  private shakeIntensity = 0;

  // Simulation state
  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private lives = 3;
  private shift = 1;
  private sortedCount = 0;
  private quota = 4;
  private timeRemaining = 90;
  private rustBotsSwatted = 0;
  private gameOverReason = '';
  private paused = false;

  // Crane state
  private trolleyX = 460;
  private trolleyVx = 0;
  private cableLength = 150;
  private magnetSway = 0;
  private magnetSwayVel = 0;
  private targetPointerActive = false;
  private targetWorldX = 460;
  private targetWorldY = 220;
  private magnet: MagnetState = createInitialMagnetState();

  // Entities
  private nextEntityId = 1;
  private scraps: ScrapEntity[] = [];
  private rustBots: RustBotEntity[] = [];
  private sparks: SparkParticle[] = [];
  private rustBotSpawnTimer = 7.5;
  private emberTimer = 0;
  private elapsedTime = 0;
  private hasScurryAnim = false;
  private hasHurtAnim = false;

  // Input
  private keys!: {
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    q: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    z: Phaser.Input.Keyboard.Key;
    c: Phaser.Input.Keyboard.Key;
    x: Phaser.Input.Keyboard.Key;
  };
  private prevGamepadPower = false;
  private prevGamepadCore = false;

  private unsubAutoSave?: () => void;
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ScrapyardScene' });
  }

  public preload(): void {
    this.load.image('scrapyard_bg', 'assets/backgrounds/scrapyard_bg.png');
    this.load.image('crane_trolley', 'assets/sprites/crane_trolley.png');
    this.load.image('electromagnet', 'assets/sprites/electromagnet.png');
    this.load.image('smelter_bin', 'assets/sprites/smelter_bin.png');
    this.load.image('steel_bolt', 'assets/sprites/steel_bolt.png');
    this.load.image('steel_plate', 'assets/sprites/steel_plate.png');
    this.load.image('steel_girder', 'assets/sprites/steel_girder.png');
    this.load.image('aluminum_scrap', 'assets/sprites/aluminum_scrap.png');
    this.load.image('aluminum_frame', 'assets/sprites/aluminum_frame.png');
    this.load.image('rust_bot', 'assets/sprites/rust_bot.png');

    // Load animated rust-bot packs (ignore missing gracefully if not generated)
    this.load.pack('rust_bot_scurry_pack', 'assets/rust_bot_scurry/pack.json');
    this.load.pack('rust_bot_hurt_pack', 'assets/rust_bot_hurt/pack.json');

    // Audio
    this.load.audio('bgm', 'assets/audio/scrapyard_bgm.mp3');
    this.load.audio('contactor_on', 'assets/audio/contactor_on.wav');
    this.load.audio('contactor_off', 'assets/audio/contactor_off.wav');
    this.load.audio('mag_hum', 'assets/audio/mag_hum.wav');
    this.load.audio('metal_clank', 'assets/audio/metal_clank.wav');
    this.load.audio('smelter_drop', 'assets/audio/smelter_drop.wav');
    this.load.audio('smelter_bad', 'assets/audio/smelter_bad.wav');
    this.load.audio('overheat', 'assets/audio/overheat.wav');
    this.load.audio('rustbot_zap', 'assets/audio/rustbot_zap.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
    this.load.audio('wave_clear', 'assets/audio/wave_clear.wav');
  }

  public create(): void {
    // Reset singleton scene state cleanly
    this.scraps = [];
    this.rustBots = [];
    this.sparks = [];
    this.nextEntityId = 1;
    this.screen = 'title';
    this.score = 0;
    this.lives = 3;
    this.shift = 1;
    this.sortedCount = 0;
    this.quota = 4;
    this.timeRemaining = 90;
    this.rustBotsSwatted = 0;
    this.paused = false;
    this.trolleyX = 460;
    this.trolleyVx = 0;
    this.cableLength = 150;
    this.magnetSway = 0;
    this.magnetSwayVel = 0;
    this.targetPointerActive = false;
    this.targetWorldX = 460;
    this.targetWorldY = 220;
    this.magnet = createInitialMagnetState();

    this.hasScurryAnim = this.anims.exists('rust_bot_scurry');
    this.hasHurtAnim = this.anims.exists('rust_bot_hurt');

    this.audio = new AudioController(this);

    // Background image stretched to cover viewport behind world
    this.bgCover = this.add.image(0, 0, 'scrapyard_bg').setOrigin(0.5, 0.5).setDepth(0);

    // World container scaled uniformly into the playable band
    this.worldContainer = this.add.container(0, 0).setDepth(10);

    this.railGfx = this.add.graphics();
    this.fieldGfx = this.add.graphics();
    this.cableGfx = this.add.graphics();
    this.sparksGfx = this.add.graphics();

    // Draw overhead steel gantry rail + scrap floor trim
    this.drawStaticYardStructure();

    // Smelter bin on the right
    this.smelterSprite = this.add
      .image(SMELTER_X, FLOOR_Y + 6, 'smelter_bin')
      .setOrigin(0.5, 1.0)
      .setScale(0.49);

    this.smelterLabel = this.add.text(SMELTER_X, FLOOR_Y - 34, 'STEEL SMELTER', {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#ffcf7d',
      stroke: '#12171f',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);

    // Crane trolley
    this.trolleySprite = this.add
      .image(this.trolleyX, RAIL_Y + 12, 'crane_trolley')
      .setOrigin(0.5, 0.4)
      .setScale(0.40);

    // Hanging electromagnet assembly
    this.magnetContainer = this.add.container(this.trolleyX, RAIL_Y + this.cableLength);
    this.magnetSprite = this.add
      .image(0, 0, 'electromagnet')
      .setOrigin(0.5, 0.42)
      .setScale(0.44);
    this.coilGlowGfx = this.add.graphics();
    this.coreBadgeGfx = this.add.graphics();
    this.magnetContainer.add([this.magnetSprite, this.coilGlowGfx, this.coreBadgeGfx]);

    // Diegetic hover inspection tag near magnet
    this.hoverTagBg = this.add.graphics();
    this.hoverTagText = this.add.text(0, 0, '', {
      fontFamily: 'Space Mono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#fff4d6',
    }).setOrigin(0.5, 0.5);
    this.hoverTagBg.setVisible(false);
    this.hoverTagText.setVisible(false);

    this.worldContainer.add([
      this.railGfx,
      this.smelterSprite,
      this.smelterLabel,
      this.fieldGfx,
      this.cableGfx,
      this.trolleySprite,
      this.magnetContainer,
      this.sparksGfx,
      this.hoverTagBg,
      this.hoverTagText,
    ]);

    // HUD
    this.hud = new ScrapyardHud(this, {
      onAdjustTurns: (delta) => this.adjustTurns(delta),
      onAdjustCurrent: (delta) => this.adjustCurrent(delta),
      onToggleCore: () => this.toggleCore(),
      onTogglePower: () => this.togglePower(),
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
      },
      onStartGame: () => this.startGame(),
      onRestartGame: () => this.startGame(),
    });

    // Spawn initial live showcase scrap pile so the title screen sits over an active scrapyard
    this.spawnShiftScrap(1);

    // Input setup
    this.setupInputs();

    // Responsive layout
    this.handleLayout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.handleLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    // Async high score hydration (non-blocking)
    void loadHighScore().then((hs) => {
      if (hs > this.highScore) this.highScore = hs;
    });
    this.unsubAutoSave = registerAutoSave(() => this.highScore);

    // Register deterministic window.game handle
    this.registerWindowHandle();

    // Clean teardown
    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.unsubAutoSave?.();
      this.audio.destroy();
    });
  }

  private drawStaticYardStructure(): void {
    const g = this.railGfx;
    g.clear();

    // Overhead gantry I-beam
    g.fillStyle(0x1f2835, 1);
    g.fillRect(24, RAIL_Y - 14, WORLD_W - 48, 22);
    g.fillStyle(0x3a4a61, 1);
    g.fillRect(24, RAIL_Y - 16, WORLD_W - 48, 5);
    g.fillRect(24, RAIL_Y + 5, WORLD_W - 48, 5);
    // Hazard stripes on gantry end-stops
    g.fillStyle(0xe8a838, 1);
    g.fillRect(24, RAIL_Y - 16, 26, 26);
    g.fillRect(WORLD_W - 50, RAIL_Y - 16, 26, 26);
    g.lineStyle(2, 0x0e131a, 1);
    g.strokeRect(24, RAIL_Y - 16, WORLD_W - 48, 26);

    // Concrete scrapyard floor deck line & sorting zone markings
    g.fillStyle(0x1c232d, 0.92);
    g.fillRect(0, FLOOR_Y, WORLD_W, WORLD_H - FLOOR_Y + 40);
    g.lineStyle(3, 0x52657d, 1);
    g.lineBetween(0, FLOOR_Y, WORLD_W, FLOOR_Y);

    // Scrap drop zone hazard strip on left-center
    g.fillStyle(0x252f3d, 0.9);
    g.fillRoundedRect(70, FLOOR_Y + 8, 820, 26, 4);
    g.lineStyle(1.5, 0x627791, 0.7);
    g.strokeRoundedRect(70, FLOOR_Y + 8, 820, 26, 4);
  }

  private setupInputs(): void {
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
        space: kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        q: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        e: kb.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        z: kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
        c: kb.addKey(Phaser.Input.Keyboard.KeyCodes.C),
        x: kb.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      };

      kb.on('keydown-SPACE', () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === 'playing') {
          this.togglePower();
        } else if (this.screen === 'title' || this.screen === 'gameover') {
          this.startGame();
        }
      });
      kb.on('keydown-ENTER', () => {
        this.audio.unlockAndStartBgm();
        if (this.screen === 'title' || this.screen === 'gameover') {
          this.startGame();
        }
      });
      kb.on('keydown-Q', () => this.screen === 'playing' && this.adjustTurns(-10));
      kb.on('keydown-E', () => this.screen === 'playing' && this.adjustTurns(10));
      kb.on('keydown-Z', () => this.screen === 'playing' && this.adjustCurrent(-1));
      kb.on('keydown-C', () => this.screen === 'playing' && this.adjustCurrent(1));
      kb.on('keydown-X', () => this.screen === 'playing' && this.toggleCore());
    }

    // Pointer drag / tap on the scrapyard playfield
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      if (this.hud.isPointInHud(pointer.x, pointer.y)) return;

      const worldPt = this.screenToWorld(pointer.x, pointer.y);

      // Check direct tap/click on any Rust-Bot to swat/zap it immediately!
      for (const bot of this.rustBots) {
        if (bot.state === 'swatted') continue;
        const dx = worldPt.x - bot.x;
        const dy = worldPt.y - (bot.y - 38);
        if (dx * dx + dy * dy <= 58 * 58) {
          this.swatRustBot(bot);
          return;
        }
      }

      this.targetPointerActive = true;
      this.targetWorldX = Phaser.Math.Clamp(worldPt.x, MIN_TROLLEY_X, MAX_TROLLEY_X);
      this.targetWorldY = Phaser.Math.Clamp(worldPt.y, RAIL_Y + MIN_CABLE, RAIL_Y + MAX_CABLE);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || !pointer.isDown) return;
      if (!this.targetPointerActive) return;
      if (this.hud.isPointInHud(pointer.x, pointer.y)) return;
      const worldPt = this.screenToWorld(pointer.x, pointer.y);
      this.targetWorldX = Phaser.Math.Clamp(worldPt.x, MIN_TROLLEY_X, MAX_TROLLEY_X);
      this.targetWorldY = Phaser.Math.Clamp(worldPt.y, RAIL_Y + MIN_CABLE, RAIL_Y + MAX_CABLE);
    });

    this.input.on('pointerup', () => {
      this.targetPointerActive = false;
    });
  }

  private screenToWorld(sx: number, sy: number): { x: number; y: number } {
    return {
      x: (sx - this.worldX) / this.worldScale,
      y: (sy - this.worldY) / this.worldScale,
    };
  }

  private handleLayout(vw: number, vh: number): void {
    this.hud.layout(vw, vh);

    // Cover background seamlessly
    const bgTex = this.textures.get('scrapyard_bg').getSourceImage();
    const bgW = bgTex ? bgTex.width : 2048;
    const bgH = bgTex ? bgTex.height : 1024;
    const coverScale = Math.max(vw / bgW, vh / bgH);
    this.bgCover.setPosition(vw * 0.5, vh * 0.5).setScale(coverScale);

    // Fit 1280x600 world cleanly between top HUD bar and bottom console deck
    const playTop = this.hud.topBarHeight;
    const playH = Math.max(160, vh - this.hud.topBarHeight - this.hud.bottomDeckHeight);
    this.worldScale = Math.min(vw / WORLD_W, playH / WORLD_H);
    this.worldX = (vw - WORLD_W * this.worldScale) * 0.5;
    this.worldY = playTop + (playH - WORLD_H * this.worldScale) * 0.5;

    this.worldContainer.setPosition(this.worldX, this.worldY).setScale(this.worldScale);
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('ui_click', 0.6);

    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.shift = 1;
    this.sortedCount = 0;
    this.quota = 4;
    this.timeRemaining = 90;
    this.rustBotsSwatted = 0;
    this.gameOverReason = '';
    this.trolleyX = 460;
    this.trolleyVx = 0;
    this.cableLength = 150;
    this.magnetSway = 0;
    this.magnetSwayVel = 0;
    this.targetPointerActive = false;
    this.magnet = createInitialMagnetState();
    this.rustBotSpawnTimer = 8.0;

    this.clearEntities();
    this.spawnShiftScrap(1);
    this.hud.showBanner('SHIFT 1 — SORT 4 STEEL PIECES INTO SMELTER!', '#ffbe55', 2.6);
    this.syncWindowState();
  }

  private clearEntities(): void {
    for (const s of this.scraps) {
      s.sprite.destroy();
    }
    this.scraps = [];
    for (const b of this.rustBots) {
      b.sprite.destroy();
      b.payload?.destroy();
    }
    this.rustBots = [];
    this.sparks = [];
  }

  private spawnShiftScrap(shiftNum: number): void {
    // Remove leftover unscored aluminum if pile gets crowded
    if (this.scraps.length > 10) {
      for (let i = this.scraps.length - 1; i >= 0; i--) {
        if (!this.scraps[i].spec.isMagnetic) {
          this.scraps[i].sprite.destroy();
          this.scraps.splice(i, 1);
        }
      }
    }

    // Build a balanced shift mix: bolts, plates, heavy girders, plus aluminum decoys
    const steelNeed = Math.max(4, 3 + shiftNum);
    const items: ScrapKind[] = [];
    for (let i = 0; i < steelNeed; i++) {
      if (i === steelNeed - 1 || (shiftNum >= 2 && i % 3 === 0)) {
        items.push('steel_girder');
      } else if (i % 2 === 0) {
        items.push('steel_bolt');
      } else {
        items.push('steel_plate');
      }
    }
    const alumCount = Math.min(4, 2 + Math.floor(shiftNum / 2));
    for (let i = 0; i < alumCount; i++) {
      items.push(i % 2 === 0 ? 'aluminum_scrap' : 'aluminum_frame');
    }

    // Spread cleanly across the scrapyard pile zone (x = 135..835)
    Phaser.Utils.Array.Shuffle(items);
    const span = 690;
    const step = span / Math.max(1, items.length);

    items.forEach((kind, idx) => {
      const baseX = 140 + idx * step + Phaser.Math.Between(-22, 22);
      const startY = FLOOR_Y - 120 - Phaser.Math.Between(0, 140);
      this.spawnScrapPiece(kind, Phaser.Math.Clamp(baseX, 115, 845), startY);
    });
  }

  private spawnScrapPiece(kind: ScrapKind, x: number, y: number): ScrapEntity {
    const spec = SCRAP_SPECS[kind];
    const sprite = this.add
      .image(x, y, spec.texture)
      .setOrigin(0.5, 0.5)
      .setScale(spec.spriteScale);
    this.worldContainer.add(sprite);
    // Keep magnet, sparks, and hover tag rendered above scrap
    this.worldContainer.bringToTop(this.fieldGfx);
    this.worldContainer.bringToTop(this.cableGfx);
    this.worldContainer.bringToTop(this.trolleySprite);
    this.worldContainer.bringToTop(this.magnetContainer);
    this.worldContainer.bringToTop(this.sparksGfx);
    this.worldContainer.bringToTop(this.hoverTagBg);
    this.worldContainer.bringToTop(this.hoverTagText);

    const entity: ScrapEntity = {
      id: this.nextEntityId++,
      spec,
      sprite,
      x,
      y,
      vx: Phaser.Math.Between(-15, 15),
      vy: 0,
      angle: kind === 'steel_girder' ? 0 : Phaser.Math.Between(-12, 12),
      attached: false,
      attachOffsetX: 0,
      attachOffsetY: 0,
      shudderTimer: 0,
      hintCooldown: 0,
      scored: false,
    };
    this.scraps.push(entity);
    return entity;
  }

  private spawnRustBot(): void {
    const startX = -36;
    const targetX = SMELTER_X - 108;

    const initialTex = this.hasScurryAnim ? 'rust_bot_scurry__f000' : 'rust_bot';
    const sprite = this.add.sprite(startX, FLOOR_Y, initialTex);

    if (this.hasScurryAnim) {
      const animMeta = this.cache.json.get('rust_bot_scurry__anims') as { origin?: [number, number] } | undefined;
      const origin = animMeta?.origin ?? [0.5, 1.0];
      sprite.setOrigin(origin[0], origin[1]).setScale(1.0);
      sprite.play('rust_bot_scurry');
    } else {
      sprite.setOrigin(0.5, 1.0).setScale(0.33);
    }

    const payloadKind: ScrapKind = Math.random() < 0.5 ? 'aluminum_scrap' : 'aluminum_frame';
    const payloadSpec = SCRAP_SPECS[payloadKind];
    const payload = this.add
      .image(startX + 26, FLOOR_Y - 52, payloadSpec.texture)
      .setOrigin(0.5, 0.5)
      .setScale(payloadSpec.spriteScale * 0.65);

    this.worldContainer.add([sprite, payload]);
    this.worldContainer.bringToTop(this.magnetContainer);
    this.worldContainer.bringToTop(this.sparksGfx);

    const speed = 78 + Math.min(55, this.shift * 10);
    this.rustBots.push({
      id: this.nextEntityId++,
      sprite,
      payload,
      x: startX,
      y: FLOOR_Y,
      vx: speed,
      state: 'scurry',
      targetX,
      timer: 0,
    });

    this.hud.showBanner('RUST-BOT SNEAKING ALUMINUM! TAP OR BUMP IT!', '#ff9f43', 2.0);
  }

  private swatRustBot(bot: RustBotEntity): void {
    if (bot.state === 'swatted') return;
    bot.state = 'swatted';
    bot.timer = 0.65;
    bot.vx = -290;

    if (bot.payload) {
      this.emitSparks(bot.payload.x, bot.payload.y, 8, 0x9ee7ff);
      bot.payload.destroy();
      bot.payload = null;
    }

    if (this.hasHurtAnim) {
      const animMeta = this.cache.json.get('rust_bot_hurt__anims') as { origin?: [number, number] } | undefined;
      const origin = animMeta?.origin ?? [0.5, 1.0];
      bot.sprite.setOrigin(origin[0], origin[1]);
      bot.sprite.play('rust_bot_hurt');
    } else {
      bot.sprite.setTint(0xffec99).setTintMode(Phaser.TintModes.FILL);
    }

    this.rustBotsSwatted++;
    this.addScore(75);
    this.audio.playSfx('rustbot_zap', 0.65);
    triggerHaptic(18);
    this.emitSparks(bot.x, bot.y - 42, 18, 0x67e8ff);
    this.spawnFloatingText(bot.x, bot.y - 78, '+75 BOT ZAPPED!', '#7ce8ff');
  }

  public adjustTurns(delta: number): void {
    this.audio.unlockAndStartBgm();
    const next = Phaser.Math.Clamp(this.magnet.turns + delta, TURNS_MIN, TURNS_MAX);
    if (next !== this.magnet.turns) {
      this.magnet.turns = next;
      this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
      this.audio.playSfx('ui_click', 0.45, 0.9 + (next / TURNS_MAX) * 0.35);
      triggerHaptic(8);
    }
  }

  public adjustCurrent(delta: number): void {
    this.audio.unlockAndStartBgm();
    const next = Phaser.Math.Clamp(this.magnet.current + delta, CURRENT_MIN, CURRENT_MAX);
    if (next !== this.magnet.current) {
      this.magnet.current = next;
      this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
      this.audio.playSfx('ui_click', 0.45, 0.85 + (next / CURRENT_MAX) * 0.4);
      triggerHaptic(8);
    }
  }

  public toggleCore(): void {
    this.audio.unlockAndStartBgm();
    this.magnet.core = this.magnet.core === 'iron' ? 'air' : 'iron';
    this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
    this.audio.playSfx('ui_click', 0.55, this.magnet.core === 'iron' ? 0.8 : 1.25);
    triggerHaptic(12);
    const { x, y } = this.getMagnetWorldPos();
    this.emitSparks(x, y, 8, this.magnet.core === 'iron' ? 0xffa94d : 0x7ce8ff);
  }

  public togglePower(forceState?: boolean): void {
    this.audio.unlockAndStartBgm();
    if (this.magnet.overheated) {
      this.audio.playSfx('smelter_bad', 0.35, 1.2);
      return;
    }
    const next = forceState !== undefined ? forceState : !this.magnet.powerOn;
    if (next === this.magnet.powerOn) return;

    this.magnet.powerOn = next;
    const { x, y } = this.getMagnetWorldPos();

    if (next) {
      this.audio.playSfx('contactor_on', 0.6);
      this.emitSparks(this.trolleyX, RAIL_Y + 26, 12, 0xffd089);
      this.emitSparks(x, y + 12, 10, 0xff9b42);
      triggerHaptic(15);
    } else {
      this.audio.playSfx('contactor_off', 0.55);
      this.emitSparks(this.trolleyX, RAIL_Y + 26, 6, 0x8fd3ff);
      this.releaseAllHeldScrap();
      triggerHaptic(10);
    }
  }

  private releaseAllHeldScrap(): void {
    for (const s of this.scraps) {
      if (s.attached) {
        s.attached = false;
        s.vx = this.trolleyVx * 0.35;
        s.vy = 20;
      }
    }
  }

  private getMagnetWorldPos(): { x: number; y: number } {
    const x = this.trolleyX + Math.sin(this.magnetSway) * this.cableLength * 0.45;
    const y = RAIL_Y + 26 + this.cableLength;
    return { x, y };
  }

  private triggerShake(intensity: number, duration = 0.2): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  private addScore(delta: number): void {
    this.score = Math.max(0, this.score + delta);
    if (this.score > this.highScore) {
      this.highScore = this.score;
      void saveHighScore(this.highScore);
    }
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add.text(x, y, message, {
      fontFamily: 'Chakra Petch, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color,
      stroke: '#10151c',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);
    this.worldContainer.add(txt);

    this.tweens.add({
      targets: txt,
      y: y - 48,
      alpha: 0,
      duration: 1050,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private emitSparks(x: number, y: number, count: number, color: number, gravity = 340): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 190;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
        color,
        size: 2.5 + Math.random() * 2.5,
        gravity,
      });
    }
  }

  public update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Ambient smelter embers
    this.emberTimer -= dt;
    if (this.emberTimer <= 0) {
      this.emberTimer = 0.16;
      this.sparks.push({
        x: SMELTER_X + Phaser.Math.Between(-56, 56),
        y: SMELTER_MOUTH_Y + 8,
        vx: Phaser.Math.Between(-18, 18),
        vy: -55 - Math.random() * 55,
        life: 0.7 + Math.random() * 0.5,
        maxLife: 1.2,
        color: Math.random() < 0.5 ? 0xffae42 : 0xff6229,
        size: 3 + Math.random() * 2.5,
        gravity: -25,
      });
    }

    if (this.screen === 'playing') {
      this.updatePlaying(dt);
    } else {
      // Gentle idle crane showcase animation on title/gameover
      this.trolleyX = 480 + Math.sin(this.elapsedTime * 0.55) * 140;
      this.cableLength = 155 + Math.sin(this.elapsedTime * 0.9) * 28;
      this.magnetSway = Math.cos(this.elapsedTime * 0.55) * 0.04;
      this.updateScrapPhysics(dt);
      this.audio.updateMagnetHum(false, 0);
    }

    this.updateSparks(dt);
    this.renderDynamicVisuals();

    // Update screen shake offset on worldContainer
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      this.worldContainer.setPosition(this.worldX + sx, this.worldY + sy);
      if (this.shakeTime <= 0) {
        this.shakeIntensity = 0;
        this.worldContainer.setPosition(this.worldX, this.worldY);
      }
    }

    this.syncWindowState();
    this.hud.update(window.game!.state, this.magnet, this.audio.isMuted(), dt, this.gameOverReason);
  }

  private updatePlaying(dt: number): void {
    // Shift countdown
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    if (this.timeRemaining <= 0) {
      this.triggerGameOver('SHIFT TIME EXPIRED');
      return;
    }

    // Crane movement (keyboard + gamepad + pointer drag)
    let moveX = 0;
    let moveY = 0;

    if (this.keys) {
      if (this.keys.left.isDown || this.keys.a.isDown) moveX -= 1;
      if (this.keys.right.isDown || this.keys.d.isDown) moveX += 1;
      if (this.keys.up.isDown || this.keys.w.isDown) moveY -= 1;
      if (this.keys.down.isDown || this.keys.s.isDown) moveY += 1;
    }

    // Hardware gamepad support
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] || 0) > 0.2) moveX = pad.axes[0];
      if (Math.abs(pad.axes[1] || 0) > 0.2) moveY = pad.axes[1];
      const pwrPressed = Boolean(pad.buttons[0]?.pressed);
      const corePressed = Boolean(pad.buttons[1]?.pressed);
      if (pwrPressed && !this.prevGamepadPower) this.togglePower();
      if (corePressed && !this.prevGamepadCore) this.toggleCore();
      this.prevGamepadPower = pwrPressed;
      this.prevGamepadCore = corePressed;
    }

    const prevX = this.trolleyX;
    const speedX = 430;
    const speedY = 340;

    if (moveX !== 0 || moveY !== 0) {
      this.targetPointerActive = false;
      this.trolleyX = Phaser.Math.Clamp(this.trolleyX + moveX * speedX * dt, MIN_TROLLEY_X, MAX_TROLLEY_X);
      this.cableLength = Phaser.Math.Clamp(this.cableLength + moveY * speedY * dt, MIN_CABLE, MAX_CABLE);
    } else if (this.targetPointerActive) {
      const dx = this.targetWorldX - this.trolleyX;
      const desiredCable = Phaser.Math.Clamp(this.targetWorldY - (RAIL_Y + 26), MIN_CABLE, MAX_CABLE);
      const dy = desiredCable - this.cableLength;
      this.trolleyX += Phaser.Math.Clamp(dx * 8.5, -speedX, speedX) * dt;
      this.cableLength += Phaser.Math.Clamp(dy * 8.5, -speedY, speedY) * dt;
      this.trolleyX = Phaser.Math.Clamp(this.trolleyX, MIN_TROLLEY_X, MAX_TROLLEY_X);
      this.cableLength = Phaser.Math.Clamp(this.cableLength, MIN_CABLE, MAX_CABLE);
    }

    const newVx = (this.trolleyX - prevX) / Math.max(dt, 0.001);
    const accelX = (newVx - this.trolleyVx) / Math.max(dt, 0.001);
    this.trolleyVx = newVx;

    // Pendulum sway physics
    this.magnetSwayVel += (-accelX * 0.00018 - this.magnetSway * 16 - this.magnetSwayVel * 4.5) * dt;
    this.magnetSway = Phaser.Math.Clamp(this.magnetSway + this.magnetSwayVel * dt, -0.22, 0.22);

    // Thermal & battery step
    const tripped = stepMagnetThermal(this.magnet, dt);
    if (tripped) {
      this.releaseAllHeldScrap();
      this.audio.playSfx('overheat', 0.7);
      triggerHaptic(40);
      this.triggerShake(7, 0.28);
      const mp = this.getMagnetWorldPos();
      this.emitSparks(mp.x, mp.y, 24, 0xff595e, 120);
      this.hud.showBanner('BATTERY OVERHEATED! COOLDOWN BREAK...', '#ff6b6b', 2.8);
    }

    this.audio.updateMagnetHum(this.magnet.powerOn && !this.magnet.overheated, this.magnet.forceNewtons);

    // Update scrap attraction & physics
    this.updateMagnetAttraction(dt);
    this.updateScrapPhysics(dt);

    // Update Rival Rust-Bots
    this.rustBotSpawnTimer -= dt;
    if (this.rustBotSpawnTimer <= 0 && this.rustBots.length < 2) {
      this.spawnRustBot();
      this.rustBotSpawnTimer = Math.max(6.5, 13.5 - this.shift * 1.1);
    }
    this.updateRustBots(dt);

    // Ensure enough magnetic steel exists to complete the shift quota
    const remainingSteel = this.scraps.filter((s) => s.spec.isMagnetic && !s.scored).length;
    const needed = this.quota - this.sortedCount;
    if (remainingSteel < needed) {
      const kinds: ScrapKind[] = ['steel_bolt', 'steel_plate', 'steel_girder'];
      const pick = kinds[Phaser.Math.Between(0, kinds.length - 1)];
      this.spawnScrapPiece(pick, Phaser.Math.Between(160, 780), FLOOR_Y - 200);
    }
  }

  private updateMagnetAttraction(dt: number): void {
    const mp = this.getMagnetWorldPos();
    const plateY = mp.y + 42;

    // Sum currently held load
    let heldLoad = 0;
    let heldCount = 0;
    for (const s of this.scraps) {
      if (s.attached) {
        heldLoad += s.spec.requiredForce;
        heldCount++;
      }
    }

    // If player lowers turns/current or switches to Air Core while holding a heavy beam, drop it!
    if (this.magnet.powerOn && heldLoad > this.magnet.forceNewtons) {
      for (const s of this.scraps) {
        if (s.attached) {
          s.attached = false;
          s.vy = 25;
          this.spawnFloatingText(s.x, s.y - 30, 'TOO HEAVY!', '#ff9f43');
        }
      }
      heldLoad = 0;
      heldCount = 0;
    }

    // Check hover inspect target (closest scrap under magnet)
    let closestHover: ScrapEntity | null = null;
    let closestDist = 135;

    for (const s of this.scraps) {
      if (s.hintCooldown > 0) s.hintCooldown -= dt;
      if (s.shudderTimer > 0) s.shudderTimer -= dt;

      const dx = s.x - mp.x;
      const dy = s.y - plateY;
      const dist = Math.hypot(dx, dy);

      if (!s.attached && dist < closestDist) {
        closestDist = dist;
        closestHover = s;
      }

      if (!this.magnet.powerOn || s.attached || s.scored) continue;

      if (!s.spec.isMagnetic) {
        // Non-magnetic aluminum: show subtle educational cue if magnet is right over it
        if (dist < 76 && s.hintCooldown <= 0) {
          s.hintCooldown = 2.4;
          this.spawnFloatingText(s.x, s.y - 36, 'ALUMINUM (NON-MAGNETIC)', '#9ee7ff');
        }
        continue;
      }

      // Magnetic steel piece within pull range
      const pullRange = 98 + Math.min(48, this.magnet.forceNewtons / 65);
      if (dist < pullRange && heldCount < 2) {
        if (this.magnet.forceNewtons >= heldLoad + s.spec.requiredForce) {
          // Strong enough to lift!
          const pullStrength = 14;
          s.x += (mp.x - s.x) * Math.min(1, pullStrength * dt);
          s.y += (plateY + s.spec.hitHeight * 0.42 - s.y) * Math.min(1, pullStrength * dt);
          s.vx = 0;
          s.vy = 0;

          if (dist < 58) {
            s.attached = true;
            s.attachOffsetX = Phaser.Math.Clamp(s.x - mp.x, -26, 26);
            s.attachOffsetY = 40 + s.spec.hitHeight * 0.36;
            s.angle = 0;
            heldLoad += s.spec.requiredForce;
            heldCount++;

            this.audio.playSfx('metal_clank', s.spec.weightClass === 'heavy' ? 0.72 : 0.52, s.spec.weightClass === 'heavy' ? 0.8 : 1.05);
            this.emitSparks(mp.x, plateY, s.spec.weightClass === 'heavy' ? 16 : 9, 0xffd089);
            if (s.spec.weightClass === 'heavy') {
              this.triggerShake(6.5, 0.22);
              triggerHaptic(26);
            } else {
              this.triggerShake(2.5, 0.12);
              triggerHaptic(12);
            }
          }
        } else if (dist < 94) {
          // Under-powered! Shudder piece and teach player why
          s.shudderTimer = 0.12;
          if (s.hintCooldown <= 0) {
            s.hintCooldown = 2.0;
            const tip =
              this.magnet.core === 'air' && s.spec.requiredForce > 950
                ? `NEED ${s.spec.requiredForce}N — USE IRON CORE!`
                : `NEED ${s.spec.requiredForce}N (BOOST N or I)`;
            this.spawnFloatingText(s.x, s.y - 44, tip, '#ff9f43');
            this.emitSparks(s.x, s.y - 16, 4, 0xff9f43);
          }
        }
      }
    }

    // Update diegetic hover tag
    if (closestHover && this.screen === 'playing') {
      const label = closestHover.spec.isMagnetic
        ? `${closestHover.spec.label.toUpperCase()} • ${closestHover.spec.requiredForce}N`
        : `${closestHover.spec.label.toUpperCase()} • NON-MAG`;
      const col = closestHover.spec.isMagnetic
        ? this.magnet.forceNewtons >= closestHover.spec.requiredForce
          ? '#7ee787'
          : '#ffbe55'
        : '#9ee7ff';

      this.hoverTagText.setText(label).setColor(col).setPosition(closestHover.x, closestHover.y - 52).setVisible(true);
      const tw = this.hoverTagText.width + 14;
      const th = this.hoverTagText.height + 6;
      this.hoverTagBg.clear();
      this.hoverTagBg.fillStyle(0x10161f, 0.88);
      this.hoverTagBg.fillRoundedRect(closestHover.x - tw / 2, closestHover.y - 52 - th / 2, tw, th, 5);
      this.hoverTagBg.lineStyle(1.5, closestHover.spec.isMagnetic ? 0xe0863b : 0x67b7e8, 0.9);
      this.hoverTagBg.strokeRoundedRect(closestHover.x - tw / 2, closestHover.y - 52 - th / 2, tw, th, 5);
      this.hoverTagBg.setVisible(true);
    } else {
      this.hoverTagBg.setVisible(false);
      this.hoverTagText.setVisible(false);
    }
  }

  private updateScrapPhysics(dt: number): void {
    const mp = this.getMagnetWorldPos();

    for (let i = this.scraps.length - 1; i >= 0; i--) {
      const s = this.scraps[i];
      if (s.attached) {
        s.x = mp.x + s.attachOffsetX;
        s.y = mp.y + s.attachOffsetY;
        s.sprite.setPosition(s.x, s.y).setRotation(this.magnetSway * 0.65);
        continue;
      }

      // Gravity & horizontal drag
      s.vy += 880 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= Math.pow(0.18, dt);

      // Check smelter funnel drop!
      if (
        !s.scored &&
        Math.abs(s.x - SMELTER_X) < SMELTER_MOUTH_HALF_W &&
        s.y >= SMELTER_MOUTH_Y - 10 &&
        s.y <= FLOOR_Y - 20 &&
        s.vy > 0
      ) {
        s.scored = true;
        this.handleSmelterDrop(s);
        s.sprite.destroy();
        this.scraps.splice(i, 1);
        continue;
      }

      // Keep outside smelter walls if dropped to the side
      const smelterLeftWall = SMELTER_X - 116;
      if (s.y > SMELTER_MOUTH_Y + 14 && s.x > smelterLeftWall - s.spec.hitWidth * 0.45 && s.x < SMELTER_X - SMELTER_MOUTH_HALF_W) {
        s.x = smelterLeftWall - s.spec.hitWidth * 0.45;
        s.vx = -Math.abs(s.vx) * 0.4;
      }

      // Floor collision
      const floorLimit = FLOOR_Y - s.spec.hitHeight * 0.45;
      if (s.y > floorLimit) {
        s.y = floorLimit;
        if (Math.abs(s.vy) > 130) {
          s.vy = -s.vy * 0.22;
        } else {
          s.vy = 0;
        }
      }

      // Arena walls
      s.x = Phaser.Math.Clamp(s.x, 76, WORLD_W - 76);

      const jitterX = s.shudderTimer > 0 ? (Math.random() - 0.5) * 6 : 0;
      s.sprite.setPosition(s.x + jitterX, s.y).setAngle(s.angle);
    }
  }

  private handleSmelterDrop(s: ScrapEntity): void {
    if (s.spec.isMagnetic) {
      this.addScore(s.spec.points);
      this.sortedCount++;
      this.audio.playSfx('smelter_drop', 0.65);
      this.emitSparks(SMELTER_X, SMELTER_MOUTH_Y + 6, 22, 0xffae42, 240);
      this.triggerShake(s.spec.weightClass === 'heavy' ? 7 : 4, 0.2);
      triggerHaptic(22);
      this.spawnFloatingText(SMELTER_X, SMELTER_MOUTH_Y - 26, `+${s.spec.points} STEEL SORTED!`, '#7ee787');

      if (this.sortedCount >= this.quota) {
        this.advanceShift();
      }
    } else {
      // Aluminum contaminated the steel smelter!
      this.addScore(s.spec.points);
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playSfx('smelter_bad', 0.7);
      this.emitSparks(SMELTER_X, SMELTER_MOUTH_Y + 6, 18, 0xff595e, 220);
      this.triggerShake(8, 0.26);
      triggerHaptic(35);
      this.spawnFloatingText(SMELTER_X, SMELTER_MOUTH_Y - 26, 'ALUMINUM CONTAMINATION!', '#ff6b6b');
      if (this.lives <= 0) {
        this.triggerGameOver('SMELTER CONTAMINATED BY ALUMINUM');
      }
    }
  }

  private advanceShift(): void {
    this.shift++;
    this.sortedCount = 0;
    this.quota = 3 + this.shift;
    this.timeRemaining = Math.min(95, this.timeRemaining + 38);
    this.addScore(250);
    this.audio.playSfx('wave_clear', 0.65);
    this.hud.showBanner(`SHIFT ${this.shift} STARTED! +250 BONUS  •  QUOTA: ${this.quota} STEEL`, '#7ee787', 2.8);
    this.spawnShiftScrap(this.shift);
  }

  private updateRustBots(dt: number): void {
    const mp = this.getMagnetWorldPos();

    for (let i = this.rustBots.length - 1; i >= 0; i--) {
      const bot = this.rustBots[i];

      if (bot.state === 'swatted') {
        bot.timer -= dt;
        bot.x += bot.vx * dt;
        bot.y -= 90 * dt;
        bot.sprite.setPosition(bot.x, bot.y).setAngle(bot.sprite.angle - 380 * dt);
        if (bot.timer <= 0 || bot.x < -120) {
          bot.sprite.destroy();
          bot.payload?.destroy();
          this.rustBots.splice(i, 1);
        }
        continue;
      }

      // Check collision with electromagnet head (bumping a Rust-Bot swats it!)
      const distToMag = Math.hypot(mp.x - bot.x, mp.y - (bot.y - 36));
      if (distToMag < 76) {
        this.swatRustBot(bot);
        continue;
      }

      if (bot.state === 'scurry') {
        bot.x += bot.vx * dt;
        bot.sprite.setPosition(bot.x, bot.y);
        if (bot.payload) {
          bot.payload.setPosition(bot.x + 28, bot.y - 50 + Math.sin(this.elapsedTime * 14) * 3);
        }

        if (bot.x >= bot.targetX) {
          bot.state = 'depositing';
          bot.timer = 0.55;
        }
      } else if (bot.state === 'depositing') {
        bot.timer -= dt;
        if (bot.timer <= 0) {
          // Toss aluminum into the smelter!
          if (bot.payload) {
            bot.payload.destroy();
            bot.payload = null;
          }
          const badAlum = this.spawnScrapPiece('aluminum_scrap', SMELTER_X, SMELTER_MOUTH_Y - 40);
          badAlum.vy = 180;
          // Bot scurries away off the left after sabotaging
          bot.state = 'swatted';
          bot.vx = -220;
          bot.timer = 0.9;
        }
      }
    }
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  private renderDynamicVisuals(): void {
    const mp = this.getMagnetWorldPos();

    // Trolley & magnet transform
    this.trolleySprite.setPosition(this.trolleyX, RAIL_Y + 12);
    this.magnetContainer.setPosition(mp.x, mp.y).setRotation(this.magnetSway);

    // Steel hoist cable
    this.cableGfx.clear();
    this.cableGfx.lineStyle(5, 0x111720, 1);
    this.cableGfx.lineBetween(this.trolleyX, RAIL_Y + 26, mp.x, mp.y - 34);
    this.cableGfx.lineStyle(2.5, 0x8d9fb5, 1);
    this.cableGfx.lineBetween(this.trolleyX, RAIL_Y + 26, mp.x, mp.y - 34);

    // Copper coil glow on the electromagnet proportional to N * I
    this.coilGlowGfx.clear();
    if (this.magnet.powerOn && !this.magnet.overheated) {
      const intensity = Phaser.Math.Clamp(this.magnet.forceNewtons / 3200, 0.18, 1);
      const pulse = 0.78 + 0.22 * Math.sin(this.elapsedTime * (10 + intensity * 14));
      const alpha = (0.28 + intensity * 0.55) * pulse;
      this.coilGlowGfx.fillStyle(0xff8c2b, alpha);
      this.coilGlowGfx.fillRoundedRect(-36, -6, 72, 28, 10);
      this.coilGlowGfx.lineStyle(2.5, 0xffe299, alpha * 0.95);
      this.coilGlowGfx.strokeRoundedRect(-38, -8, 76, 32, 10);
    }

    // Visual core indicator on the magnet barrel (solid glowing iron vs hollow air)
    this.coreBadgeGfx.clear();
    if (this.magnet.core === 'iron') {
      this.coreBadgeGfx.fillStyle(0xd96b1f, 0.95);
      this.coreBadgeGfx.fillRoundedRect(-14, 24, 28, 10, 3);
      this.coreBadgeGfx.lineStyle(1.5, 0xffd089, 1);
      this.coreBadgeGfx.strokeRoundedRect(-14, 24, 28, 10, 3);
    } else {
      this.coreBadgeGfx.lineStyle(1.5, 0x7ce8ff, 0.85);
      this.coreBadgeGfx.strokeRoundedRect(-14, 24, 28, 10, 3);
    }

    // Animated magnetic field arcs beneath the magnet when energized
    this.fieldGfx.clear();
    if (this.magnet.powerOn && !this.magnet.overheated) {
      const norm = Phaser.Math.Clamp(this.magnet.forceNewtons / 3500, 0.15, 1);
      const maxR = 64 + norm * 56;
      const ringCount = 3;
      const fieldColor = this.magnet.core === 'iron' ? 0xffa94d : 0x67d4ff;

      for (let r = 0; r < ringCount; r++) {
        const phase = (this.elapsedTime * 1.8 + r / ringCount) % 1;
        const radius = 26 + phase * maxR;
        const alpha = (1 - phase) * (0.35 + norm * 0.4);
        this.fieldGfx.lineStyle(2.5, fieldColor, alpha);
        this.fieldGfx.beginPath();
        this.fieldGfx.arc(mp.x, mp.y + 38, radius, 0.18 * Math.PI, 0.82 * Math.PI, false);
        this.fieldGfx.strokePath();
      }
    }

    // Render sparks & embers
    this.sparksGfx.clear();
    for (const p of this.sparks) {
      const a = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
      this.sparksGfx.fillStyle(p.color, a);
      this.sparksGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * a));
    }
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.gameOverReason = reason;
    this.magnet.powerOn = false;
    this.releaseAllHeldScrap();
    this.audio.updateMagnetHum(false, 0);
    this.audio.playSfx('overheat', 0.65);
    if (this.score > this.highScore) {
      this.highScore = this.score;
      void saveHighScore(this.highScore);
    }
    this.syncWindowState();
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const mp = this.getMagnetWorldPos();
    const holdingCount = this.scraps.filter((s) => s.attached).length;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      shift: this.shift,
      sortedCount: this.sortedCount,
      quota: this.quota,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      rustBotsSwatted: this.rustBotsSwatted,
      scrapCount: this.scraps.length,
      activeRustBots: this.rustBots.filter((b) => b.state !== 'swatted').length,
      player: {
        trolleyX: Math.round(this.trolleyX),
        cableLength: Math.round(this.cableLength),
        magnetX: Math.round(mp.x),
        magnetY: Math.round(mp.y),
        powerOn: this.magnet.powerOn,
        turns: this.magnet.turns,
        current: this.magnet.current,
        core: this.magnet.core,
        forceNewtons: this.magnet.forceNewtons,
        battery: Math.round(this.magnet.battery),
        heat: Math.round(this.magnet.heat),
        overheated: this.magnet.overheated,
        holdingCount,
      },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private registerWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const step = 1 / 60;
        const count = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < count; i++) {
          this.stepSimulation(step);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: () => {
        this.startGame();
      },
      setMagnetParams: (params) => {
        if (typeof params.turns === 'number') {
          this.magnet.turns = Phaser.Math.Clamp(params.turns, TURNS_MIN, TURNS_MAX);
        }
        if (typeof params.current === 'number') {
          this.magnet.current = Phaser.Math.Clamp(params.current, CURRENT_MIN, CURRENT_MAX);
        }
        if (params.core === 'air' || params.core === 'iron') {
          this.magnet.core = params.core;
        }
        this.magnet.forceNewtons = computeMagneticForce(this.magnet.turns, this.magnet.current, this.magnet.core);
        if (typeof params.powerOn === 'boolean') {
          this.togglePower(params.powerOn);
        }
        this.syncWindowState();
      },
    };
  }
}
