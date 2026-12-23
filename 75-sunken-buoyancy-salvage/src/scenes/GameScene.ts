import Phaser from 'phaser';
import {
  ArtifactConfig,
  ArtifactState,
  CoralConfig,
  CurrentConfig,
  DiveConfig,
  GameScreen,
  GameStateSnapshot,
  GRAVITY,
  RHO_SEAWATER,
  VentConfig,
} from '../types';
import { DIVES } from '../levels';
import { SoundController } from '../audio';
import { loadHighScore, saveHighScore } from '../platform';

interface ArtifactRuntime {
  config: ArtifactConfig;
  state: ArtifactState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  weightN: number;
  displacedVolM3: number;
  buoyantForceN: number;
  bagAttached: boolean;
  sprite: Phaser.GameObjects.Image;
  bagSprite: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.Text;
  statusRing: Phaser.GameObjects.Graphics;
  capturedTimer: number;
  smashTimer: number;
  wobblePhase: number;
}

interface VentRuntime {
  config: VentConfig;
  x: number;
  y: number;
  sprite: Phaser.GameObjects.Image;
  bubbleTimer: number;
}

interface CoralRuntime {
  config: CoralConfig;
  x: number;
  y: number;
  radius: number;
  sprite: Phaser.GameObjects.Image;
}

interface CurrentRuntime {
  config: CurrentConfig;
  phase: number;
  particles: Array<{ x: number; y: number; len: number; alpha: number }>;
}

interface BubbleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  tint: number;
}

interface GoldenRipple {
  x: number;
  y: number;
  rx: number;
  ry: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface DebrisChunk {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  sprite: Phaser.GameObjects.Image;
}

interface FloatingBanner {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

const SAFE_MAX_RATIO = 1.38;
const SAFE_IMPACT_SPEED = 148; // px/s — exceeding this smashes the barge hull!
const INTERACT_RANGE = 135;

export class GameScene extends Phaser.Scene {
  private soundCtrl!: SoundController;
  private uiCamera!: Phaser.Cameras.Scene2D.Camera;
  private overlayOpenTime = 0;

  // Game progression state
  private screen: GameScreen = 'title';
  private diveIndex = 0;
  private dive!: DiveConfig;
  private score = 0;
  private highScore = 0;
  private lives = 3;
  private elapsed = 0;
  private paused = false;

  // Background & environment
  private bgOcean!: Phaser.GameObjects.TileSprite;
  private bgCoral!: Phaser.GameObjects.TileSprite;
  private sunbeamGfx!: Phaser.GameObjects.Graphics;
  private seabedGfx!: Phaser.GameObjects.Graphics;
  private currentGfx!: Phaser.GameObjects.Graphics;
  private surfaceGfx!: Phaser.GameObjects.Graphics;
  private tetherGfx!: Phaser.GameObjects.Graphics;
  private beamGfx!: Phaser.GameObjects.Graphics;
  private bubbleGfx!: Phaser.GameObjects.Graphics;
  private rippleGfx!: Phaser.GameObjects.Graphics;

  // Barge & Crane
  private bargeSprite!: Phaser.GameObjects.Image;
  private bargeX = 640;
  private bargeTargetX = 640;
  private craneClaspFlash = 0;

  // ROV Player
  private rovSprite!: Phaser.GameObjects.Image;
  private rovX = 560;
  private rovY = 360;
  private rovVx = 0;
  private rovVy = 0;
  private rovFacingRight = true;
  private oxygen = 100;
  private oxygenRefilling = false;
  private snaggedCoral: CoralRuntime | null = null;
  private snagProgress = 0;
  private snagCooldown = 0;
  private lastWiggleDir = 0;
  private thrusterBubbleTimer = 0;

  // World entities
  private artifacts: ArtifactRuntime[] = [];
  private vents: VentRuntime[] = [];
  private corals: CoralRuntime[] = [];
  private currents: CurrentRuntime[] = [];
  private bubbles: BubbleParticle[] = [];
  private ripples: GoldenRipple[] = [];
  private debris: DebrisChunk[] = [];
  private banners: FloatingBanner[] = [];

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
    Q: Phaser.Input.Keyboard.Key;
    F: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    PLUS: Phaser.Input.Keyboard.Key;
    MINUS: Phaser.Input.Keyboard.Key;
    SHIFT: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
  };
  private touchMoveActive = false;
  private touchPointerId = -1;
  private touchOriginX = 0;
  private touchOriginY = 0;
  private touchDirX = 0;
  private touchDirY = 0;
  private uiInflateHeld = false;
  private uiDeflateHeld = false;
  private prevGamepadButtons: boolean[] = [];

  // Focused artifact for telemetry
  private focusedArtifact: ArtifactRuntime | null = null;

  // HUD (scrollFactor 0)
  private hudContainer!: Phaser.GameObjects.Container;
  private topLeftBg!: Phaser.GameObjects.Graphics;
  private oxygenBarGfx!: Phaser.GameObjects.Graphics;
  private oxygenText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;

  private topRightBg!: Phaser.GameObjects.Graphics;
  private diveText!: Phaser.GameObjects.Text;
  private salvageCountText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteHitZone!: Phaser.GameObjects.Zone;

  // Bottom Archimedes Telemetry Console
  private consoleContainer!: Phaser.GameObjects.Container;
  private consoleBg!: Phaser.GameObjects.Graphics;
  private consoleTitleText!: Phaser.GameObjects.Text;
  private consoleFormulaText!: Phaser.GameObjects.Text;
  private consoleValuesText!: Phaser.GameObjects.Text;
  private consoleStatusText!: Phaser.GameObjects.Text;
  private gaugeGfx!: Phaser.GameObjects.Graphics;

  // Interactive console buttons
  private btnAttachContainer!: Phaser.GameObjects.Container;
  private btnAttachBg!: Phaser.GameObjects.Graphics;
  private btnAttachText!: Phaser.GameObjects.Text;
  private btnAttachZone!: Phaser.GameObjects.Zone;

  private btnDeflateContainer!: Phaser.GameObjects.Container;
  private btnDeflateBg!: Phaser.GameObjects.Graphics;
  private btnDeflateText!: Phaser.GameObjects.Text;
  private btnDeflateZone!: Phaser.GameObjects.Zone;

  private btnInflateContainer!: Phaser.GameObjects.Container;
  private btnInflateBg!: Phaser.GameObjects.Graphics;
  private btnInflateText!: Phaser.GameObjects.Text;
  private btnInflateZone!: Phaser.GameObjects.Zone;

  private btnUntangleContainer!: Phaser.GameObjects.Container;
  private btnUntangleBg!: Phaser.GameObjects.Graphics;
  private btnUntangleText!: Phaser.GameObjects.Text;
  private btnUntangleZone!: Phaser.GameObjects.Zone;

  // Snag alert banner
  private snagAlertText!: Phaser.GameObjects.Text;

  // Overlay (Title / Dive Clear / Victory / Game Over)
  private overlayContainer!: Phaser.GameObjects.Container;
  private overlayBg!: Phaser.GameObjects.Graphics;
  private overlayPanel!: Phaser.GameObjects.Graphics;
  private overlayTitle!: Phaser.GameObjects.Text;
  private overlaySubtitle!: Phaser.GameObjects.Text;
  private overlayBody!: Phaser.GameObjects.Text;
  private overlayBtnBg!: Phaser.GameObjects.Graphics;
  private overlayBtnText!: Phaser.GameObjects.Text;
  private overlayBtnZone!: Phaser.GameObjects.Zone;

  private isCoarsePointer = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.screen = 'title';
    this.diveIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.elapsed = 0;
    this.paused = false;
    this.oxygen = 100;
    this.oxygenRefilling = false;
    this.snaggedCoral = null;
    this.snagProgress = 0;
    this.snagCooldown = 0;
    this.rovFacingRight = true;
    this.thrusterBubbleTimer = 0;
    this.lastWiggleDir = 0;
    this.overlayOpenTime = 0;
    this.craneClaspFlash = 0;
    this.prevGamepadButtons = [];
    this.focusedArtifact = null;
    this.uiInflateHeld = false;
    this.uiDeflateHeld = false;
    this.touchMoveActive = false;
    this.artifacts = [];
    this.vents = [];
    this.corals = [];
    this.currents = [];
    this.bubbles = [];
    this.ripples = [];
    this.debris = [];
    this.banners = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)')?.matches === true;
  }

  create(): void {
    this.soundCtrl = new SoundController(this);
    void loadHighScore().then((hs) => {
      this.highScore = Math.max(this.highScore, hs);
      this.syncWindowHandle();
    });

    this.createEnvironmentLayers();
    this.setupInput();
    this.createHud();
    this.createOverlay();

    // Dedicated 1:1 UI camera so HUD & overlays are always sharp screen-space pixels
    this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
    const uiObjects = [this.hudContainer, this.consoleContainer, this.overlayContainer];
    this.cameras.main.ignore(uiObjects);
    this.uiCamera.ignore(
      this.children.list.filter((obj) => !uiObjects.includes(obj as Phaser.GameObjects.Container))
    );

    this.loadDive(0, false);
    this.showOverlay('title');

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.onResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResize, this);
      this.soundCtrl?.destroy();
    });

    this.syncWindowHandle();
  }

  private onResize(gameSize: Phaser.Structs.Size): void {
    if (this.uiCamera) {
      this.uiCamera.setSize(gameSize.width, gameSize.height);
    }
    this.layout(gameSize.width, gameSize.height);
  }

  private createEnvironmentLayers(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Repeating ocean backdrop
    this.bgOcean = this.add
      .tileSprite(0, 0, Math.max(2400, w), 1150, 'bg_ocean')
      .setOrigin(0, 0)
      .setScrollFactor(0.35, 0.85)
      .setDepth(0);

    // Animated sunbeams over ocean
    this.sunbeamGfx = this.add.graphics().setDepth(2).setScrollFactor(0.45, 0.85);

    // Mid-ground coral silhouette parallax
    this.bgCoral = this.add
      .tileSprite(0, 0, Math.max(2400, w), 560, 'bg_coral_layer')
      .setOrigin(0, 1)
      .setScrollFactor(0.65, 1)
      .setAlpha(0.88)
      .setDepth(4);

    // Seabed floor contour
    this.seabedGfx = this.add.graphics().setDepth(6);

    // Swirling currents layer
    this.currentGfx = this.add.graphics().setDepth(8);

    // Headlight cone behind ROV
    this.beamGfx = this.add.graphics().setDepth(14);

    // Tether line behind ROV
    this.tetherGfx = this.add.graphics().setDepth(15);

    // Salvage barge at surface
    this.bargeSprite = this.add
      .image(640, 140, 'barge')
      .setOrigin(0.5, 0.72)
      .setScale(0.62)
      .setDepth(18);

    // ROV player sprite
    this.rovSprite = this.add
      .image(560, 360, 'rov')
      .setOrigin(0.5, 0.5)
      .setScale(0.34)
      .setDepth(22);

    // Bubbles & golden surface ripples
    this.bubbleGfx = this.add.graphics().setDepth(24);
    this.surfaceGfx = this.add.graphics().setDepth(26);
    this.rippleGfx = this.add.graphics().setDepth(27);
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keys = {
        W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        Q: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
        F: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F),
        SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        PLUS: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.PLUS),
        MINUS: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.MINUS),
        SHIFT: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        ENTER: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };

      this.input.keyboard.on('keydown-E', () => this.onActionPress());
      this.input.keyboard.on('keydown-SPACE', () => {
        if (this.screen !== 'playing') {
          this.handleOverlayPrimaryAction();
        } else {
          this.onActionPress();
        }
      });
      this.input.keyboard.on('keydown-F', () => this.onUntangleTap());
      this.input.keyboard.on('keydown-ENTER', () => {
        if (this.screen !== 'playing') {
          this.handleOverlayPrimaryAction();
        }
      });
    }

    // Touch / pointer drag-to-steer on the water canvas, or tap anywhere on overlays
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.soundCtrl.unlockAndStartBgm();
      if (this.screen !== 'playing') {
        if (this.elapsed - this.overlayOpenTime > 0.2 || this.screen === 'title') {
          this.soundCtrl.play('sfx_click', 0.5);
          this.handleOverlayPrimaryAction();
        }
        return;
      }
      if (currentlyOver && currentlyOver.length > 0) return; // clicked a UI button
      this.touchMoveActive = true;
      this.touchPointerId = pointer.id;
      this.touchOriginX = pointer.x;
      this.touchOriginY = pointer.y;
      this.touchDirX = 0;
      this.touchDirY = 0;
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.touchMoveActive || pointer.id !== this.touchPointerId) return;
      const dx = pointer.x - this.touchOriginX;
      const dy = pointer.y - this.touchOriginY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        const mag = Math.min(1, dist / 55);
        this.touchDirX = (dx / dist) * mag;
        this.touchDirY = (dy / dist) * mag;
      } else {
        this.touchDirX = 0;
        this.touchDirY = 0;
      }
    });

    const stopTouch = (pointer: Phaser.Input.Pointer) => {
      if (pointer.id === this.touchPointerId) {
        this.touchMoveActive = false;
        this.touchPointerId = -1;
        this.touchDirX = 0;
        this.touchDirY = 0;
      }
      this.uiInflateHeld = false;
      this.uiDeflateHeld = false;
    };
    this.input.on('pointerup', stopTouch);
    this.input.on('pointerupoutside', stopTouch);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(100);

    // Top-left panel (O2, Lives, Score)
    this.topLeftBg = this.add.graphics();
    this.oxygenBarGfx = this.add.graphics();
    this.oxygenText = this.add.text(0, 0, 'O₂ 100%', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#d9fbff',
    });
    this.livesText = this.add.text(0, 0, 'HULL ♥♥♥', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#ffd27d',
    });
    this.scoreText = this.add.text(0, 0, 'SCORE 0', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '14px',
      color: '#ffffff',
    });

    // Top-right panel (Dive title, Recovered count, Mute button)
    this.topRightBg = this.add.graphics();
    this.diveText = this.add
      .text(0, 0, 'DIVE 1 · Sunlit Shelf', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#ffe6a3',
      })
      .setOrigin(1, 0);
    this.salvageCountText = this.add
      .text(0, 0, 'SALVAGED 0/3', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#9ef5e1',
      })
      .setOrigin(1, 0);

    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#d9fbff',
      })
      .setOrigin(0.5);
    this.muteHitZone = this.add
      .zone(0, 0, 68, 34)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.muteHitZone.on('pointerdown', () => {
      this.soundCtrl.unlockAndStartBgm();
      const muted = this.soundCtrl.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
      this.soundCtrl.play('sfx_click', 0.4);
    });

    // Snag alert banner (center-top)
    this.snagAlertText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#fff1d0',
        backgroundColor: '#a32424',
        padding: { left: 12, right: 12, top: 6, bottom: 6 },
      })
      .setOrigin(0.5, 0)
      .setVisible(false);

    this.hudContainer.add([
      this.topLeftBg,
      this.oxygenBarGfx,
      this.oxygenText,
      this.livesText,
      this.scoreText,
      this.topRightBg,
      this.diveText,
      this.salvageCountText,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteHitZone,
      this.snagAlertText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);

    // Bottom Archimedes Telemetry Console
    this.consoleContainer = this.add.container(0, 0).setDepth(105);
    this.consoleBg = this.add.graphics();
    this.gaugeGfx = this.add.graphics();

    this.consoleTitleText = this.add.text(0, 0, 'ARCHIMEDES BUOYANCY TELEMETRY', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#ffe39b',
    });
    this.consoleFormulaText = this.add.text(0, 0, 'F_b = ρ·V·g  (ρ = 1025 kg/m³)', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '12px',
      color: '#8ee6f2',
    });
    this.consoleValuesText = this.add.text(0, 0, 'Approach an artifact on the seabed', {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      color: '#ffffff',
    });
    this.consoleStatusText = this.add
      .text(0, 0, 'READY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#a3f7d4',
      })
      .setOrigin(1, 0);

    // Action Buttons inside console
    this.btnAttachContainer = this.add.container(0, 0);
    this.btnAttachBg = this.add.graphics();
    this.btnAttachText = this.add
      .text(0, 0, 'ATTACH BAG [E]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#06283d',
      })
      .setOrigin(0.5);
    this.btnAttachZone = this.add
      .zone(0, 0, 146, 44)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.btnAttachZone.on('pointerdown', () => {
      this.soundCtrl.unlockAndStartBgm();
      this.onActionPress();
    });
    this.btnAttachContainer.add([this.btnAttachBg, this.btnAttachText, this.btnAttachZone]);

    this.btnDeflateContainer = this.add.container(0, 0);
    this.btnDeflateBg = this.add.graphics();
    this.btnDeflateText = this.add
      .text(0, 0, '− VENT [Q]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.btnDeflateZone = this.add
      .zone(0, 0, 108, 44)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.btnDeflateZone.on('pointerdown', () => {
      this.soundCtrl.unlockAndStartBgm();
      this.uiDeflateHeld = true;
    });
    this.btnDeflateZone.on('pointerup', () => {
      this.uiDeflateHeld = false;
    });
    this.btnDeflateZone.on('pointerout', () => {
      this.uiDeflateHeld = false;
    });
    this.btnDeflateContainer.add([this.btnDeflateBg, this.btnDeflateText, this.btnDeflateZone]);

    this.btnInflateContainer = this.add.container(0, 0);
    this.btnInflateBg = this.add.graphics();
    this.btnInflateText = this.add
      .text(0, 0, '+ FILL [E]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#06283d',
      })
      .setOrigin(0.5);
    this.btnInflateZone = this.add
      .zone(0, 0, 108, 44)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.btnInflateZone.on('pointerdown', () => {
      this.soundCtrl.unlockAndStartBgm();
      this.uiInflateHeld = true;
    });
    this.btnInflateZone.on('pointerup', () => {
      this.uiInflateHeld = false;
    });
    this.btnInflateZone.on('pointerout', () => {
      this.uiInflateHeld = false;
    });
    this.btnInflateContainer.add([this.btnInflateBg, this.btnInflateText, this.btnInflateZone]);

    this.btnUntangleContainer = this.add.container(0, 0);
    this.btnUntangleBg = this.add.graphics();
    this.btnUntangleText = this.add
      .text(0, 0, 'UNTANGLE [F]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    this.btnUntangleZone = this.add
      .zone(0, 0, 146, 44)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    this.btnUntangleZone.on('pointerdown', () => {
      this.soundCtrl.unlockAndStartBgm();
      this.onUntangleTap();
    });
    this.btnUntangleContainer.add([this.btnUntangleBg, this.btnUntangleText, this.btnUntangleZone]);

    this.consoleContainer.add([
      this.consoleBg,
      this.gaugeGfx,
      this.consoleTitleText,
      this.consoleFormulaText,
      this.consoleValuesText,
      this.consoleStatusText,
      this.btnAttachContainer,
      this.btnDeflateContainer,
      this.btnInflateContainer,
      this.btnUntangleContainer,
    ]);
    this.consoleContainer.setScrollFactor(0, 0, true);
  }

  private createOverlay(): void {
    this.overlayContainer = this.add.container(0, 0).setDepth(200);
    this.overlayBg = this.add.graphics();
    this.overlayPanel = this.add.graphics();

    this.overlayTitle = this.add
      .text(0, 0, 'SUNKEN BUOYANCY SALVAGE', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '36px',
        color: '#ffe599',
        align: 'center',
      })
      .setOrigin(0.5);

    this.overlaySubtitle = this.add
      .text(0, 0, "Archimedes' Principle Underwater Lift Sim", {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#8cebf5',
        align: 'center',
      })
      .setOrigin(0.5);

    this.overlayBody = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#e2f8fc',
        align: 'center',
        lineSpacing: 6,
      })
      .setOrigin(0.5);

    this.overlayBtnBg = this.add.graphics();
    this.overlayBtnText = this.add
      .text(0, 0, 'LAUNCH ROV', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#06283d',
      })
      .setOrigin(0.5);

    this.overlayBtnZone = this.add
      .zone(0, 0, 220, 52)
      .setScrollFactor(0)
      .setInteractive({ useHandCursor: true });

    this.overlayContainer.add([
      this.overlayBg,
      this.overlayPanel,
      this.overlayTitle,
      this.overlaySubtitle,
      this.overlayBody,
      this.overlayBtnBg,
      this.overlayBtnText,
      this.overlayBtnZone,
    ]);
    this.overlayContainer.setScrollFactor(0, 0, true);
  }

  private showOverlay(mode: GameScreen): void {
    this.screen = mode;
    this.overlayOpenTime = this.elapsed;
    if (mode === 'playing') {
      this.overlayContainer.setVisible(false);
      this.hudContainer.setVisible(true);
      this.consoleContainer.setVisible(true);
      this.syncWindowHandle();
      return;
    }

    this.overlayContainer.setVisible(true);
    this.hudContainer.setVisible(mode !== 'title');
    this.consoleContainer.setVisible(false);

    const moveHint = this.isCoarsePointer
      ? 'Drag anywhere in water to pilot · Use console buttons to fill/vent bags'
      : 'WASD / Arrows: Pilot ROV · E / Space: Attach & Inflate · Q / Shift: Deflate · F: Untangle';

    if (mode === 'title') {
      this.overlayTitle.setText('SUNKEN BUOYANCY SALVAGE');
      this.overlaySubtitle.setText('F_b = ρ · V_displaced · g  (ρ = 1025 kg/m³)');
      this.overlayBody.setText(
        'Attach lift bags to sunken treasures and displace exact seawater volume.\n' +
          'Too little air stays stuck · Balanced air lifts safely to the crane · Too much smashes the barge!\n' +
          'Refill O₂ over glowing thermal vents and untangle coral snags.\n\n' +
          moveHint
      );
      this.overlayBtnText.setText('LAUNCH ROV');
    } else if (mode === 'dive_clear') {
      const nextDive = DIVES[this.diveIndex + 1];
      this.overlayTitle.setText(`DIVE ${this.dive.diveNumber} COMPLETE!`);
      this.overlaySubtitle.setText(`${this.dive.title} Cleared · Score ${this.score}`);
      this.overlayBody.setText(
        `Next Expedition: Dive ${nextDive.diveNumber} — ${nextDive.title} (${nextDive.depthLabel})\n` +
          'Heavier relics, deeper coral snags, and stronger trench currents await!'
      );
      this.overlayBtnText.setText(`START DIVE ${nextDive.diveNumber}`);
    } else if (mode === 'victory') {
      this.overlayTitle.setText('EXPEDITION COMPLETE!');
      this.overlaySubtitle.setText(`Final Score: ${this.score}  ·  Best: ${this.highScore}`);
      this.overlayBody.setText(
        'Every sunken relic has been raised using Archimedes\' Principle!\n' +
          'You mastered buoyant force balance across all three ocean depths.'
      );
      this.overlayBtnText.setText('PLAY AGAIN');
    } else if (mode === 'gameover') {
      const reason =
        this.oxygen <= 0
          ? 'ROV oxygen reserves were depleted in the depths.'
          : 'Salvage hull integrity reached zero from over-buoyant impacts.';
      this.overlayTitle.setText('SALVAGE ABORTED');
      this.overlaySubtitle.setText(`Score: ${this.score}  ·  Best: ${this.highScore}`);
      this.overlayBody.setText(
        `${reason}\nTip: Keep F_b just above Weight (green zone) and refill O₂ at thermal vents!`
      );
      this.overlayBtnText.setText('RETRY EXPEDITION');
    }

    this.layout(this.scale.width, this.scale.height);
    this.syncWindowHandle();
  }

  public startGameFromHandle(): void {
    this.soundCtrl.unlockAndStartBgm();
    this.handleOverlayPrimaryAction();
  }

  private handleOverlayPrimaryAction(): void {
    if (this.screen === 'title') {
      this.score = 0;
      this.lives = 3;
      this.loadDive(0, true);
      this.showOverlay('playing');
    } else if (this.screen === 'dive_clear') {
      this.loadDive(this.diveIndex + 1, true);
      this.showOverlay('playing');
    } else if (this.screen === 'victory' || this.screen === 'gameover') {
      this.score = 0;
      this.lives = 3;
      this.loadDive(0, true);
      this.showOverlay('playing');
    }
  }

  private clearDiveEntities(): void {
    for (const a of this.artifacts) {
      a.sprite.destroy();
      a.bagSprite.destroy();
      a.labelText.destroy();
      a.statusRing.destroy();
    }
    this.artifacts = [];

    for (const v of this.vents) v.sprite.destroy();
    this.vents = [];

    for (const c of this.corals) c.sprite.destroy();
    this.corals = [];

    for (const d of this.debris) d.sprite.destroy();
    this.debris = [];

    for (const b of this.banners) b.text.destroy();
    this.banners = [];

    this.currents = [];
    this.bubbles = [];
    this.ripples = [];
    this.snaggedCoral = null;
    this.snagProgress = 0;
    this.focusedArtifact = null;
  }

  private loadDive(index: number, resetCameraImmediate: boolean): void {
    this.clearDiveEntities();
    this.diveIndex = Phaser.Math.Clamp(index, 0, DIVES.length - 1);
    this.dive = DIVES[this.diveIndex];

    // Configure camera & world bounds
    this.cameras.main.setBounds(0, 0, this.dive.worldWidth, this.dive.worldHeight);

    // Position background layers for this dive
    this.bgOcean.setSize(this.dive.worldWidth + 600, this.dive.worldHeight + 120);
    this.bgOcean.setPosition(-200, 0);

    this.bgCoral.setSize(this.dive.worldWidth + 600, 480);
    this.bgCoral.setPosition(-200, this.dive.worldHeight + 25);

    this.drawSeabed();

    // Reset barge and ROV
    this.bargeX = this.dive.artifacts[0]?.x ?? this.dive.worldWidth * 0.35;
    this.bargeTargetX = this.bargeX;
    this.bargeSprite.setPosition(this.bargeX, this.dive.surfaceY);

    this.rovX = this.bargeX - 40;
    this.rovY = this.dive.surfaceY + 185;
    this.rovVx = 0;
    this.rovVy = 0;
    this.rovFacingRight = true;
    this.oxygen = 100;
    this.snagCooldown = 0;
    this.rovSprite.setPosition(this.rovX, this.rovY).setFlipX(false).setAngle(0);

    // Spawn thermal vents
    for (const vc of this.dive.vents) {
      const spr = this.add
        .image(vc.x, this.dive.seabedY + 12, 'thermal_vent')
        .setOrigin(0.5, 1)
        .setScale(0.42)
        .setDepth(10);
      this.vents.push({
        config: vc,
        x: vc.x,
        y: this.dive.seabedY + 10,
        sprite: spr,
        bubbleTimer: Math.random() * 0.2,
      });
    }

    // Spawn snagging corals
    for (const cc of this.dive.corals) {
      const spr = this.add
        .image(cc.x, this.dive.seabedY + 14, 'coral_snag')
        .setOrigin(0.5, 1)
        .setScale(cc.scale)
        .setDepth(11);
      this.corals.push({
        config: cc,
        x: cc.x,
        y: this.dive.seabedY - cc.scale * 115,
        radius: cc.scale * 105,
        sprite: spr,
      });
    }

    // Spawn trench currents
    for (const cur of this.dive.currents) {
      const particles: Array<{ x: number; y: number; len: number; alpha: number }> = [];
      for (let i = 0; i < 16; i++) {
        particles.push({
          x: Math.random() * cur.width,
          y: (Math.random() - 0.5) * cur.height * 0.85,
          len: 28 + Math.random() * 44,
          alpha: 0.28 + Math.random() * 0.42,
        });
      }
      this.currents.push({
        config: cur,
        phase: Math.random() * Math.PI * 2,
        particles,
      });
    }

    // Spawn artifacts
    for (const ac of this.dive.artifacts) {
      const texKey =
        ac.kind === 'amphora'
          ? 'artifact_amphora'
          : ac.kind === 'chest'
            ? 'artifact_chest'
            : 'artifact_statue';
      const scale = ac.kind === 'statue' ? 0.40 : ac.kind === 'chest' ? 0.36 : 0.34;
      const spr = this.add
        .image(ac.x, this.dive.seabedY + 4, texKey)
        .setOrigin(0.5, 1)
        .setScale(scale)
        .setDepth(16);

      const bag = this.add
        .image(ac.x, this.dive.seabedY - 82, 'lift_bag')
        .setOrigin(0.5, 1)
        .setScale(0.14)
        .setVisible(false)
        .setDepth(17);

      const weightN = Math.round(ac.massKg * GRAVITY);
      const label = this.add
        .text(ac.x, this.dive.seabedY + 12, `${ac.massKg} kg (${weightN} N)`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          color: '#fff2c2',
          backgroundColor: 'rgba(5, 32, 48, 0.78)',
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        })
        .setOrigin(0.5, 0)
        .setDepth(28);

      const ring = this.add.graphics().setDepth(15);

      this.artifacts.push({
        config: ac,
        state: 'seabed',
        x: ac.x,
        y: this.dive.seabedY + 4,
        vx: 0,
        vy: 0,
        weightN,
        displacedVolM3: 0,
        buoyantForceN: 0,
        bagAttached: false,
        sprite: spr,
        bagSprite: bag,
        labelText: label,
        statusRing: ring,
        capturedTimer: 0,
        smashTimer: 0,
        wobblePhase: Math.random() * Math.PI * 2,
      });
    }

    // Seed gentle ambient bubbles
    for (let i = 0; i < 24; i++) {
      this.bubbles.push({
        x: Math.random() * this.dive.worldWidth,
        y: this.dive.surfaceY + 40 + Math.random() * (this.dive.seabedY - this.dive.surfaceY - 40),
        vx: (Math.random() - 0.5) * 8,
        vy: -(16 + Math.random() * 24),
        radius: 2 + Math.random() * 4,
        alpha: 0.25 + Math.random() * 0.35,
        life: Math.random() * 4,
        maxLife: 5 + Math.random() * 4,
        tint: 0xbbf4ff,
      });
    }

    // Ensure the 1:1 UI camera ignores all world entities spawned for this dive
    if (this.uiCamera) {
      const worldObjs: Phaser.GameObjects.GameObject[] = [];
      for (const v of this.vents) worldObjs.push(v.sprite);
      for (const c of this.corals) worldObjs.push(c.sprite);
      for (const a of this.artifacts) {
        worldObjs.push(a.sprite, a.bagSprite, a.labelText, a.statusRing);
      }
      this.uiCamera.ignore(worldObjs);
    }

    if (resetCameraImmediate) {
      this.cameras.main.centerOn(this.rovX, this.rovY);
    } else {
      this.cameras.main.centerOn(this.bargeX, this.dive.surfaceY + 260);
    }

    this.diveText.setText(`DIVE ${this.dive.diveNumber} · ${this.dive.title}`);
    this.updateHudTexts();
  }

  private drawSeabed(): void {
    this.seabedGfx.clear();
    const w = this.dive.worldWidth;
    const h = this.dive.worldHeight;
    const sy = this.dive.seabedY;

    // Sandy-teal ocean floor shelf
    this.seabedGfx.fillStyle(0x0b3447, 1);
    this.seabedGfx.beginPath();
    this.seabedGfx.moveTo(0, h);
    for (let x = 0; x <= w; x += 60) {
      const undul = Math.sin(x * 0.008) * 10 + Math.cos(x * 0.021) * 5;
      this.seabedGfx.lineTo(x, sy - 6 + undul);
    }
    this.seabedGfx.lineTo(w, h);
    this.seabedGfx.closePath();
    this.seabedGfx.fillPath();

    // Warm sunlit sand highlight rim
    this.seabedGfx.lineStyle(3, 0x2f7d8c, 0.7);
    this.seabedGfx.beginPath();
    for (let x = 0; x <= w; x += 60) {
      const undul = Math.sin(x * 0.008) * 10 + Math.cos(x * 0.021) * 5;
      if (x === 0) this.seabedGfx.moveTo(x, sy - 6 + undul);
      else this.seabedGfx.lineTo(x, sy - 6 + undul);
    }
    this.seabedGfx.strokePath();
  }

  private layout(w: number, h: number): void {
    const compact = w < 760 || h < 480;
    const safeM = compact ? 12 : 18;

    // Adjust camera zoom slightly for narrow/short viewports so player sees both surface and seabed comfortably
    const baseZoom = compact ? Math.max(0.68, Math.min(0.88, h / 540)) : Math.max(0.85, Math.min(1.05, h / 760));
    this.cameras.main.setZoom(baseZoom);

    // Top-left HUD (O2 + Lives + Score)
    const tlW = compact ? 206 : 238;
    const tlH = compact ? 66 : 76;
    const tlX = safeM;
    const tlY = safeM;

    this.topLeftBg.clear();
    this.topLeftBg.fillStyle(0x041e2e, 0.82);
    this.topLeftBg.fillRoundedRect(tlX, tlY, tlW, tlH, 10);
    this.topLeftBg.lineStyle(1.5, 0x3ba8bd, 0.65);
    this.topLeftBg.strokeRoundedRect(tlX, tlY, tlW, tlH, 10);

    this.oxygenText.setPosition(tlX + 12, tlY + 8).setFontSize(compact ? '12px' : '13px');
    this.livesText.setPosition(tlX + 12, tlY + (compact ? 42 : 48)).setFontSize(compact ? '12px' : '13px');
    this.scoreText.setPosition(tlX + (compact ? 114 : 128), tlY + (compact ? 42 : 48)).setFontSize(compact ? '12px' : '13px');

    // Top-right HUD (Dive + Salvaged + Mute)
    const trW = compact ? 220 : 254;
    const trH = compact ? 54 : 60;
    const trX = w - safeM - trW;
    const trY = safeM;

    this.topRightBg.clear();
    this.topRightBg.fillStyle(0x041e2e, 0.82);
    this.topRightBg.fillRoundedRect(trX, trY, trW, trH, 10);
    this.topRightBg.lineStyle(1.5, 0x3ba8bd, 0.65);
    this.topRightBg.strokeRoundedRect(trX, trY, trW, trH, 10);

    this.diveText.setPosition(trX + trW - 12, trY + 8).setFontSize(compact ? '13px' : '15px');
    this.salvageCountText.setPosition(trX + trW - 12, trY + (compact ? 28 : 32)).setFontSize(compact ? '12px' : '13px');

    const muteX = trX + 40;
    const muteY = trY + trH / 2;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x0d3b52, 0.95);
    this.muteBtnBg.fillRoundedRect(muteX - 31, muteY - 15, 62, 30, 6);
    this.muteBtnBg.lineStyle(1.2, 0x5cc9dc, 0.7);
    this.muteBtnBg.strokeRoundedRect(muteX - 31, muteY - 15, 62, 30, 6);
    this.muteBtnText.setPosition(muteX, muteY);
    this.muteHitZone.setPosition(muteX, muteY);

    // Snag alert banner
    this.snagAlertText.setPosition(w / 2, safeM + (compact ? 64 : 12));

    // Bottom Archimedes Telemetry Console
    const conW = Math.min(w - safeM * 2, compact ? 580 : 680);
    const conH = compact ? 92 : 104;
    const conX = (w - conW) / 2;
    const conY = h - safeM - conH;
    this.consoleContainer.setPosition(conX, conY);

    this.consoleBg.clear();
    this.consoleBg.fillStyle(0x041d2c, 0.94);
    this.consoleBg.fillRoundedRect(0, 0, conW, conH, 12);
    this.consoleBg.lineStyle(2, 0xd4a44a, 0.85);
    this.consoleBg.strokeRoundedRect(0, 0, conW, conH, 12);

    this.consoleTitleText.setPosition(14, 8).setFontSize(compact ? '12px' : '14px');
    this.consoleFormulaText.setPosition(14, compact ? 25 : 28).setFontSize(compact ? '11px' : '12px');
    this.consoleValuesText.setPosition(14, compact ? 42 : 48).setFontSize(compact ? '11px' : '13px');
    this.consoleStatusText.setPosition(conW - (compact ? 236 : 254), 10).setFontSize(compact ? '11px' : '12px');

    // Position console buttons on the right side of the console
    const rightCenterX = conW - (compact ? 116 : 126);
    const btnY = conH / 2;

    this.drawConsoleButton(this.btnAttachBg, 146, 44, 0xf2c14e, 0xffe49e);
    this.btnAttachContainer.setPosition(rightCenterX, btnY);

    this.drawConsoleButton(this.btnDeflateBg, 104, 44, 0x1a5f7a, 0x73d7eb);
    this.btnDeflateContainer.setPosition(conW - (compact ? 174 : 184), btnY);

    this.drawConsoleButton(this.btnInflateBg, 104, 44, 0xf2c14e, 0xffe49e);
    this.btnInflateContainer.setPosition(conW - (compact ? 62 : 66), btnY);

    this.drawConsoleButton(this.btnUntangleBg, 146, 44, 0xc93838, 0xff9494);
    this.btnUntangleContainer.setPosition(rightCenterX, btnY);

    // Overlay layout
    this.overlayBg.clear();
    this.overlayBg.fillStyle(0x031724, this.screen === 'title' ? 0.56 : 0.72);
    this.overlayBg.fillRect(0, 0, w, h);

    const panelW = Math.min(w - 32, compact ? 540 : 650);
    const panelH = Math.min(h - 32, compact ? 305 : 368);
    const px = (w - panelW) / 2;
    const py = (h - panelH) / 2;

    this.overlayPanel.clear();
    this.overlayPanel.fillStyle(0x06263a, 0.92);
    this.overlayPanel.fillRoundedRect(px, py, panelW, panelH, 16);
    this.overlayPanel.lineStyle(2.5, 0xe3b859, 0.9);
    this.overlayPanel.strokeRoundedRect(px, py, panelW, panelH, 16);

    this.overlayTitle
      .setPosition(w / 2, py + (compact ? 38 : 48))
      .setFontSize(compact ? '23px' : '32px');
    this.overlaySubtitle
      .setPosition(w / 2, py + (compact ? 68 : 88))
      .setFontSize(compact ? '12px' : '14px');
    this.overlayBody
      .setPosition(w / 2, py + panelH * 0.54)
      .setWordWrapWidth(panelW - 48)
      .setFontSize(compact ? '13px' : '15px');

    const obx = w / 2;
    const oby = py + panelH - (compact ? 38 : 46);
    this.overlayBtnBg.clear();
    this.overlayBtnBg.fillStyle(0xf2c14e, 1);
    this.overlayBtnBg.fillRoundedRect(obx - 115, oby - 24, 230, 48, 10);
    this.overlayBtnBg.lineStyle(2, 0xfff0be, 1);
    this.overlayBtnBg.strokeRoundedRect(obx - 115, oby - 24, 230, 48, 10);
    this.overlayBtnText.setPosition(obx, oby);
    this.overlayBtnZone.setPosition(obx, oby).setSize(230, 48);

    this.drawOxygenBar();
    this.drawTelemetryGauge();
  }

  private drawConsoleButton(
    gfx: Phaser.GameObjects.Graphics,
    bw: number,
    bh: number,
    fill: number,
    stroke: number
  ): void {
    gfx.clear();
    gfx.fillStyle(fill, 1);
    gfx.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    gfx.lineStyle(1.8, stroke, 0.9);
    gfx.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
  }

  private onActionPress(): void {
    if (this.screen !== 'playing') return;
    if (this.snaggedCoral) {
      this.onUntangleTap();
      return;
    }
    const target = this.findNearestInteractableArtifact();
    if (target && !target.bagAttached && target.state === 'seabed') {
      target.bagAttached = true;
      target.state = 'bag_attached';
      target.displacedVolM3 = 0.04;
      target.buoyantForceN = RHO_SEAWATER * target.displacedVolM3 * GRAVITY;
      target.bagSprite.setVisible(true);
      this.focusedArtifact = target;
      this.soundCtrl.play('sfx_attach', 0.65);
      this.spawnBanner(target.x, target.y - 95, 'LIFT BAG ATTACHED!', '#ffe699');
      this.spawnBurstBubbles(target.x, target.y - 75, 8, 0xcff7ff);
    }
  }

  private onUntangleTap(): void {
    if (this.screen !== 'playing' || !this.snaggedCoral) return;
    this.snagProgress += 0.28;
    this.soundCtrl.play('sfx_click', 0.35, 60);
    if (this.snagProgress >= 1) {
      this.releaseSnag();
    }
  }

  private releaseSnag(): void {
    this.snaggedCoral = null;
    this.snagProgress = 0;
    this.snagCooldown = 2.8;
    this.soundCtrl.play('sfx_untangle', 0.65);
    this.spawnBanner(this.rovX, this.rovY - 46, 'TETHER FREE!', '#9ef5d8');
    this.snagAlertText.setVisible(false);
  }

  private findNearestInteractableArtifact(): ArtifactRuntime | null {
    let best: ArtifactRuntime | null = null;
    let bestDist = INTERACT_RANGE;
    for (const a of this.artifacts) {
      if (a.state === 'captured' || a.state === 'smashed') continue;
      const d = Phaser.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
      if (d < bestDist) {
        bestDist = d;
        best = a;
      }
    }
    return best;
  }

  update(_time: number, deltaMs: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Live animated backdrop even on Title / Overlay screens
    this.updateAmbientEffects(dt);

    if (this.screen !== 'playing') {
      // Gentle idle ROV bobbing visibly to the left of the title panel
      const bobY = this.dive.surfaceY + 195 + Math.sin(this.elapsed * 1.6) * 14;
      const bobX = this.bargeX - 240 + Math.cos(this.elapsed * 0.7) * 26;
      this.rovX = bobX;
      this.rovY = bobY;
      this.rovSprite.setPosition(this.rovX, this.rovY);
      this.bargeSprite.setPosition(
        this.bargeX,
        this.dive.surfaceY + Math.sin(this.elapsed * 1.8) * 3
      );
      this.renderWorldGraphics();
      this.syncWindowHandle();
      return;
    }

    this.pollHardwareGamepad();
    this.updatePlayer(dt);
    this.updateArtifacts(dt);
    this.updateBarge(dt);
    this.updateVents(dt);
    this.updateCurrents(dt);
    this.updateDebrisAndBanners(dt);
    this.renderWorldGraphics();
    this.updateHudTexts();
    this.checkDiveCompletion();
    this.syncWindowHandle();
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const btnA = pad.buttons[0]?.pressed ?? false;
    const btnX = pad.buttons[2]?.pressed ?? false;
    if (btnA && !this.prevGamepadButtons[0]) {
      this.onActionPress();
    }
    if (btnX && !this.prevGamepadButtons[2]) {
      this.onUntangleTap();
    }
    this.prevGamepadButtons[0] = btnA;
    this.prevGamepadButtons[2] = btnX;
  }

  private getMovementInput(): { ix: number; iy: number; inflate: boolean; deflate: boolean } {
    let ix = 0;
    let iy = 0;

    if (this.cursors?.left.isDown || this.keys?.A.isDown) ix -= 1;
    if (this.cursors?.right.isDown || this.keys?.D.isDown) ix += 1;
    if (this.cursors?.up.isDown || this.keys?.W.isDown) iy -= 1;
    if (this.cursors?.down.isDown || this.keys?.S.isDown) iy += 1;

    if (this.touchMoveActive) {
      ix += this.touchDirX;
      iy += this.touchDirY;
    }

    let inflate =
      this.uiInflateHeld ||
      Boolean(this.keys?.E.isDown || this.keys?.SPACE.isDown || this.keys?.PLUS.isDown);
    let deflate =
      this.uiDeflateHeld ||
      Boolean(this.keys?.Q.isDown || this.keys?.SHIFT.isDown || this.keys?.MINUS.isDown);

    // Hardware gamepad axes & triggers
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const pad = navigator.getGamepads()?.[0];
      if (pad) {
        const ax = Math.abs(pad.axes[0] ?? 0) > 0.18 ? pad.axes[0] : 0;
        const ay = Math.abs(pad.axes[1] ?? 0) > 0.18 ? pad.axes[1] : 0;
        ix += ax;
        iy += ay;
        if (pad.buttons[0]?.pressed || pad.buttons[7]?.pressed) inflate = true;
        if (pad.buttons[1]?.pressed || pad.buttons[6]?.pressed) deflate = true;
      }
    }

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    return { ix, iy, inflate, deflate };
  }

  private updatePlayer(dt: number): void {
    const { ix, iy, inflate, deflate } = this.getMovementInput();
    if (this.snagCooldown > 0) this.snagCooldown = Math.max(0, this.snagCooldown - dt);

    // Thrust & underwater drag
    const thrust = this.snaggedCoral ? 220 : 560;
    this.rovVx += ix * thrust * dt;
    this.rovVy += iy * thrust * dt;

    // Apply trench current push to ROV
    for (const cur of this.currents) {
      const c = cur.config;
      if (
        this.rovX >= c.x &&
        this.rovX <= c.x + c.width &&
        this.rovY >= c.y - c.height / 2 &&
        this.rovY <= c.y + c.height / 2
      ) {
        this.rovVx += c.vx * 1.65 * dt;
        this.rovVy += c.vy * 1.65 * dt;
      }
    }

    // Water drag
    const drag = Math.exp(-3.1 * dt);
    this.rovVx *= drag;
    this.rovVy *= drag;

    this.rovX += this.rovVx * dt;
    this.rovY += this.rovVy * dt;

    // Snag tether constraint & wiggle untangle
    if (this.snaggedCoral) {
      const dx = this.rovX - this.snaggedCoral.x;
      const dy = this.rovY - this.snaggedCoral.y;
      const dist = Math.hypot(dx, dy);
      const maxSnagLen = 96;
      if (dist > maxSnagLen && dist > 0.001) {
        this.rovX = this.snaggedCoral.x + (dx / dist) * maxSnagLen;
        this.rovY = this.snaggedCoral.y + (dy / dist) * maxSnagLen;
        this.rovVx *= 0.45;
        this.rovVy *= 0.45;
      }

      // Wiggling left/right helps untangle!
      const dir = ix > 0.45 ? 1 : ix < -0.45 ? -1 : 0;
      if (dir !== 0 && dir !== this.lastWiggleDir) {
        this.lastWiggleDir = dir;
        this.snagProgress += 0.22;
        if (this.snagProgress >= 1) {
          this.releaseSnag();
        }
      }

      this.snagAlertText
        .setText(
          `TETHER SNAGGED! ${Math.round(this.snagProgress * 100)}% · TAP [F] / WIGGLE`
        )
        .setVisible(true);
    } else {
      this.snagAlertText.setVisible(false);
      // Check if ROV or tether brushes a coral snag
      if (this.snagCooldown <= 0) {
        for (const coral of this.corals) {
          const dRov = Phaser.Math.Distance.Between(this.rovX, this.rovY, coral.x, coral.y);
          const dSeg = this.pointToSegmentDistance(
            coral.x,
            coral.y,
            this.bargeX - 40,
            this.dive.surfaceY + 12,
            this.rovX,
            this.rovY - 22
          );
          if (dRov < coral.radius * 0.62 || (dSeg < coral.radius * 0.42 && this.rovY > coral.y - 25)) {
            this.snaggedCoral = coral;
            this.snagProgress = 0;
            this.lastWiggleDir = 0;
            this.soundCtrl.play('sfx_snag', 0.65);
            this.cameras.main.shake(140, 0.004);
            break;
          }
        }
      }
    }

    // World bounds for ROV
    this.rovX = Phaser.Math.Clamp(this.rovX, 55, this.dive.worldWidth - 55);
    this.rovY = Phaser.Math.Clamp(this.rovY, this.dive.surfaceY + 28, this.dive.seabedY - 28);

    // Facing & tilt
    if (Math.abs(ix) > 0.1) {
      this.rovFacingRight = ix > 0;
    }
    this.rovSprite.setPosition(this.rovX, this.rovY);
    this.rovSprite.setFlipX(!this.rovFacingRight);
    const targetAngle = Phaser.Math.Clamp(
      this.rovVy * 0.055 * (this.rovFacingRight ? 1 : -1),
      -14,
      14
    );
    this.rovSprite.setAngle(Phaser.Math.Linear(this.rovSprite.angle, targetAngle, 0.14));

    // Thruster bubbles when moving
    const speed = Math.hypot(this.rovVx, this.rovVy);
    if (speed > 35) {
      this.thrusterBubbleTimer -= dt;
      if (this.thrusterBubbleTimer <= 0) {
        this.thrusterBubbleTimer = 0.09;
        const tailX = this.rovX + (this.rovFacingRight ? -38 : 38);
        this.bubbles.push({
          x: tailX,
          y: this.rovY + (Math.random() - 0.5) * 10,
          vx: (this.rovFacingRight ? -24 : 24) + (Math.random() - 0.5) * 12,
          vy: -(22 + Math.random() * 18),
          radius: 2 + Math.random() * 2.6,
          alpha: 0.65,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.6,
          tint: 0xdffbff,
        });
      }
    }

    // Smooth camera follow
    const cam = this.cameras.main;
    const targetScrollX = this.rovX - cam.width / 2;
    const targetScrollY = this.rovY - cam.height / 2;
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 4.5));
    cam.scrollY = Phaser.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 4.5));

    // Oxygen depletion & refill
    this.oxygenRefilling = false;
    if (this.rovY < this.dive.surfaceY + 65) {
      this.oxygenRefilling = true;
    } else {
      for (const vent of this.vents) {
        if (
          Math.abs(this.rovX - vent.x) < 62 &&
          this.rovY < vent.y &&
          this.rovY > vent.y - vent.config.strength
        ) {
          this.oxygenRefilling = true;
          break;
        }
      }
    }

    if (this.oxygenRefilling) {
      const prevO2 = this.oxygen;
      this.oxygen = Math.min(100, this.oxygen + 28 * dt);
      if (prevO2 < 99.5) {
        this.soundCtrl.play('sfx_oxygen', 0.35, 320);
      }
    } else {
      const moveFactor = speed > 40 ? 1.0 : 0.72;
      this.oxygen = Math.max(0, this.oxygen - this.dive.oxygenDrainRate * moveFactor * dt);
      if (this.oxygen <= 0) {
        this.lives = Math.max(0, this.lives - 1);
        this.soundCtrl.play('sfx_crash', 0.6);
        if (this.lives <= 0) {
          this.showOverlay('gameover');
        } else {
          // Emergency surface rescue
          this.rovY = this.dive.surfaceY + 75;
          this.rovX = this.bargeX;
          this.oxygen = 100;
          this.snaggedCoral = null;
          this.spawnBanner(this.rovX, this.rovY + 35, 'EMERGENCY RETRIEVAL (-1 HULL)', '#ff9e8a');
        }
      }
    }

    // Focus artifact & handle continuous inflate / deflate
    const near = this.findNearestInteractableArtifact();
    if (near) {
      this.focusedArtifact = near;
    } else if (
      this.focusedArtifact &&
      (this.focusedArtifact.state === 'captured' || this.focusedArtifact.state === 'smashed')
    ) {
      this.focusedArtifact = null;
    }

    if (this.focusedArtifact && this.focusedArtifact.bagAttached && !this.snaggedCoral) {
      const dist = Phaser.Math.Distance.Between(
        this.rovX,
        this.rovY,
        this.focusedArtifact.x,
        this.focusedArtifact.y - 35
      );
      if (dist <= INTERACT_RANGE * 1.45) {
        const rateM3PerSec = 0.24;
        if (inflate && !deflate) {
          this.focusedArtifact.displacedVolM3 = Math.min(
            1.15,
            this.focusedArtifact.displacedVolM3 + rateM3PerSec * dt
          );
          this.soundCtrl.play('sfx_inflate', 0.4, 170);
          if (Math.random() < 0.45) {
            this.spawnBurstBubbles(this.focusedArtifact.x, this.focusedArtifact.y - 72, 1, 0xd9fbff);
          }
        } else if (deflate && !inflate) {
          this.focusedArtifact.displacedVolM3 = Math.max(
            0.02,
            this.focusedArtifact.displacedVolM3 - rateM3PerSec * 1.15 * dt
          );
          this.soundCtrl.play('sfx_deflate', 0.4, 170);
          if (Math.random() < 0.4) {
            this.spawnBurstBubbles(this.focusedArtifact.x, this.focusedArtifact.y - 95, 1, 0xffe9b5);
          }
        }
      }
    }
  }

  private updateArtifacts(dt: number): void {
    for (const a of this.artifacts) {
      if (a.state === 'captured') {
        a.capturedTimer += dt;
        // Hoist smoothly onto the barge crane
        const hookX = this.bargeX - 115;
        const hookY = this.dive.surfaceY - 22;
        a.x = Phaser.Math.Linear(a.x, hookX, Math.min(1, dt * 6));
        a.y = Phaser.Math.Linear(a.y, hookY, Math.min(1, dt * 5));
        a.sprite.setPosition(a.x, a.y).setAlpha(Math.max(0, 1 - a.capturedTimer * 1.4));
        a.bagSprite.setVisible(false);
        a.labelText.setVisible(false);
        a.statusRing.clear();
        continue;
      }

      if (a.state === 'smashed') {
        a.smashTimer += dt;
        a.sprite.setVisible(false);
        a.bagSprite.setVisible(false);
        a.labelText.setVisible(false);
        a.statusRing.clear();
        continue;
      }

      // Compute exact Archimedes buoyant force: F_b = ρ * V_displaced * g
      a.buoyantForceN = a.bagAttached ? RHO_SEAWATER * a.displacedVolM3 * GRAVITY : 0;
      const netForceN = a.buoyantForceN - a.weightN; // positive = upward
      const ratio = a.buoyantForceN / a.weightN;

      // Visual scale of the lift bag reflects displaced volume
      if (a.bagAttached) {
        const bagScale = Phaser.Math.Clamp(0.14 + Math.sqrt(a.displacedVolM3) * 0.42, 0.14, 0.56);
        a.bagSprite.setScale(bagScale);
        if (ratio > SAFE_MAX_RATIO) {
          a.bagSprite.setTint(0xff6b4a);
        } else if (ratio > 1.01) {
          a.bagSprite.setTint(0x9ff7c0);
        } else {
          a.bagSprite.clearTint();
        }
      }

      // Vertical physics (acceleration scaled to comfortable 2D pixel speeds)
      // accel_m_s2 = netForceN / massKg; 1 m/s² -> 36 px/s²
      const accelY = -(netForceN / a.config.massKg) * 44; // negative Y is upward in Phaser
      if (a.y >= this.dive.seabedY + 3 && accelY >= 0) {
        a.y = this.dive.seabedY + 4;
        a.vy = 0;
        a.vx *= Math.exp(-5 * dt);
        a.state = a.bagAttached ? 'bag_attached' : 'seabed';
      } else {
        a.state = 'rising';
        a.vy += accelY * dt;
        // Quadratic + linear water drag keeps balanced lift gentle and over-inflated bags fast!
        const dragForce = a.vy * Math.abs(a.vy) * 0.0042 + a.vy * 0.65;
        a.vy -= dragForce * dt;

        // Trench currents push rising artifacts horizontally
        for (const cur of this.currents) {
          const c = cur.config;
          if (
            a.x >= c.x &&
            a.x <= c.x + c.width &&
            a.y - 30 >= c.y - c.height / 2 &&
            a.y - 30 <= c.y + c.height / 2
          ) {
            a.vx += c.vx * 0.65 * dt;
          }
        }
        a.vx *= Math.exp(-2.2 * dt);

        a.x = Phaser.Math.Clamp(a.x + a.vx * dt, 90, this.dive.worldWidth - 90);
        a.y += a.vy * dt;

        if (a.y > this.dive.seabedY + 4) {
          a.y = this.dive.seabedY + 4;
          a.vy = 0;
        }

        // Rising bubble trail
        if (a.vy < -25 && Math.random() < (ratio > SAFE_MAX_RATIO ? 0.65 : 0.25)) {
          this.spawnBurstBubbles(a.x, a.y - 70, 1, ratio > SAFE_MAX_RATIO ? 0xffd5a6 : 0xcbf5ff);
        }
      }

      // Check arrival at water surface / salvage barge
      if (a.y - 55 <= this.dive.surfaceY + 26) {
        const impactSpeed = Math.abs(a.vy);
        if (impactSpeed > SAFE_IMPACT_SPEED || ratio > SAFE_MAX_RATIO + 0.06) {
          this.handleArtifactSmash(a);
        } else {
          this.handleArtifactCapture(a, impactSpeed);
        }
        continue;
      }

      // Update sprite & bag positions
      a.wobblePhase += dt * (a.state === 'rising' ? 3.5 : 1.2);
      const tilt = a.state === 'rising' ? Math.sin(a.wobblePhase) * 4 + a.vx * 0.04 : 0;
      a.sprite.setPosition(a.x, a.y).setAngle(tilt);

      const bagOffsetY = a.config.kind === 'statue' ? 98 : 82;
      a.bagSprite.setPosition(a.x, a.y - bagOffsetY).setAngle(tilt * 0.6);

      // Update world label
      if (a.bagAttached) {
        const fbRound = Math.round(a.buoyantForceN);
        a.labelText
          .setPosition(a.x, a.y + 10)
          .setText(`F_b ${fbRound}N / W ${a.weightN}N`);
      } else {
        a.labelText
          .setPosition(a.x, a.y + 10)
          .setText(`${a.config.massKg}kg · ${a.weightN}N`);
      }

      // Subtle highlight ring if near ROV
      a.statusRing.clear();
      const nearDist = Phaser.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
      if (nearDist < INTERACT_RANGE) {
        const ringColor = !a.bagAttached
          ? 0xffe082
          : ratio > SAFE_MAX_RATIO
            ? 0xff5e4d
            : ratio > 1.01
              ? 0x69f0ae
              : 0x64d8f0;
        a.statusRing.lineStyle(2.5, ringColor, 0.78);
        a.statusRing.strokeCircle(a.x, a.y - 42, 54 + Math.sin(this.elapsed * 5) * 3);
      }
    }
  }

  private handleArtifactCapture(a: ArtifactRuntime, impactSpeed: number): void {
    a.state = 'captured';
    a.capturedTimer = 0;
    this.craneClaspFlash = 0.6;

    const precisionBonus = impactSpeed < 95 ? 100 : 40;
    const totalPts = a.config.points + precisionBonus;
    this.score += totalPts;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      saveHighScore(this.highScore);
    }

    this.soundCtrl.play('sfx_deliver', 0.75);
    this.spawnBanner(
      a.x,
      this.dive.surfaceY + 42,
      `CLASP! +${totalPts} (${a.config.name})`,
      '#ffe88a'
    );

    // Celebratory splash & golden water surface ripples
    for (let i = 0; i < 3; i++) {
      this.ripples.push({
        x: a.x,
        y: this.dive.surfaceY + 4,
        rx: 18 + i * 16,
        ry: 5 + i * 3,
        alpha: 0.95 - i * 0.2,
        life: 0,
        maxLife: 1.45 + i * 0.25,
      });
    }
    this.spawnBurstBubbles(a.x, this.dive.surfaceY + 14, 18, 0xfff0a8);
  }

  private handleArtifactSmash(a: ArtifactRuntime): void {
    a.state = 'smashed';
    a.smashTimer = 0;
    this.lives = Math.max(0, this.lives - 1);

    this.soundCtrl.play('sfx_crash', 0.8);
    this.cameras.main.shake(260, 0.011);

    // Flash barge hull red briefly using Phaser 4 TintModes.FILL
    this.bargeSprite.setTint(0xff5240).setTintMode(Phaser.TintModes.FILL);
    this.time.delayedCall(140, () => {
      this.bargeSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    });

    this.spawnBanner(
      a.x,
      this.dive.surfaceY + 48,
      'OVER-INFLATED! SMASHED BARGE HULL!',
      '#ff7a6b'
    );

    // Debris chunks
    for (let i = 0; i < 12; i++) {
      const spr = this.add
        .image(a.x, this.dive.surfaceY + 20, 'tex_debris')
        .setDepth(25)
        .setScale(0.7 + Math.random() * 0.7);
      if (this.uiCamera) this.uiCamera.ignore(spr);
      this.debris.push({
        x: a.x,
        y: this.dive.surfaceY + 20,
        vx: (Math.random() - 0.5) * 240,
        vy: 30 + Math.random() * 140,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        life: 0,
        maxLife: 1.4 + Math.random() * 0.6,
        sprite: spr,
      });
    }
    this.spawnBurstBubbles(a.x, this.dive.surfaceY + 22, 22, 0xffc6a8);

    if (this.lives <= 0) {
      this.time.delayedCall(750, () => {
        if (this.screen === 'playing') {
          this.showOverlay('gameover');
        }
      });
    }
  }

  private updateBarge(dt: number): void {
    // Barge gently tracks rising artifact first, otherwise follows ROV horizontally
    const rising = this.artifacts.find((a) => a.state === 'rising');
    if (rising) {
      this.bargeTargetX = Phaser.Math.Clamp(rising.x + 115, 220, this.dive.worldWidth - 220);
    } else {
      this.bargeTargetX = Phaser.Math.Clamp(this.rovX + 90, 220, this.dive.worldWidth - 220);
    }

    const maxBargeSpeed = rising ? 210 : 120;
    const dx = this.bargeTargetX - this.bargeX;
    const step = Phaser.Math.Clamp(dx, -maxBargeSpeed * dt, maxBargeSpeed * dt);
    this.bargeX += step;

    const bob = Math.sin(this.elapsed * 1.9) * 3.2;
    const rock = Math.sin(this.elapsed * 1.35) * 1.4;
    this.bargeSprite.setPosition(this.bargeX, this.dive.surfaceY + bob).setAngle(rock);

    if (this.craneClaspFlash > 0) {
      this.craneClaspFlash = Math.max(0, this.craneClaspFlash - dt);
    }
  }

  private updateVents(dt: number): void {
    for (const v of this.vents) {
      v.bubbleTimer -= dt;
      if (v.bubbleTimer <= 0) {
        v.bubbleTimer = 0.11;
        this.bubbles.push({
          x: v.x + (Math.random() - 0.5) * 26,
          y: v.y - 90,
          vx: (Math.random() - 0.5) * 16,
          vy: -(75 + Math.random() * 45),
          radius: 3 + Math.random() * 4.5,
          alpha: 0.78,
          life: 0,
          maxLife: v.config.strength / 95,
          tint: Math.random() < 0.35 ? 0xffd28a : 0x9cf7ff,
        });
      }
    }
  }

  private updateCurrents(dt: number): void {
    for (const cur of this.currents) {
      cur.phase += dt * 2.2;
      const dir = cur.config.vx >= 0 ? 1 : -1;
      const speed = Math.abs(cur.config.vx) * 1.45;
      for (const p of cur.particles) {
        p.x += dir * speed * dt;
        if (p.x > cur.config.width) p.x -= cur.config.width;
        if (p.x < 0) p.x += cur.config.width;
      }
    }
  }

  private updateAmbientEffects(dt: number): void {
    // Update bubbles
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life += dt;
      b.x += (b.vx + Math.sin(this.elapsed * 4 + i) * 7) * dt;
      b.y += b.vy * dt;
      if (b.life >= b.maxLife || b.y <= this.dive.surfaceY + 4) {
        this.bubbles.splice(i, 1);
      }
    }

    // Keep subtle ambient bubbles populated
    if (this.bubbles.length < 28 && Math.random() < 0.25) {
      this.bubbles.push({
        x: Math.random() * this.dive.worldWidth,
        y: this.dive.seabedY - 12,
        vx: (Math.random() - 0.5) * 6,
        vy: -(18 + Math.random() * 22),
        radius: 1.8 + Math.random() * 3.2,
        alpha: 0.32,
        life: 0,
        maxLife: 6 + Math.random() * 4,
        tint: 0xbef5ff,
      });
    }

    // Update golden ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.life += dt;
      r.rx += 95 * dt;
      r.ry += 16 * dt;
      r.alpha = Math.max(0, 1 - r.life / r.maxLife);
      if (r.life >= r.maxLife) {
        this.ripples.splice(i, 1);
      }
    }
  }

  private updateDebrisAndBanners(dt: number): void {
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life += dt;
      d.vy += 120 * dt;
      d.vx *= Math.exp(-1.5 * dt);
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.rot += d.vrot * dt;
      d.sprite
        .setPosition(d.x, d.y)
        .setRotation(d.rot)
        .setAlpha(Math.max(0, 1 - d.life / d.maxLife));
      if (d.life >= d.maxLife) {
        d.sprite.destroy();
        this.debris.splice(i, 1);
      }
    }

    for (let i = this.banners.length - 1; i >= 0; i--) {
      const b = this.banners[i];
      b.life += dt;
      b.text.y += b.vy * dt;
      b.text.setAlpha(Math.max(0, 1 - b.life / b.maxLife));
      if (b.life >= b.maxLife) {
        b.text.destroy();
        this.banners.splice(i, 1);
      }
    }
  }

  private renderWorldGraphics(): void {
    // 1. Animated sunbeams piercing from surface
    this.sunbeamGfx.clear();
    const beamCount = 5;
    for (let i = 0; i < beamCount; i++) {
      const bx = 220 + i * 360 + Math.sin(this.elapsed * 0.35 + i) * 38;
      const topW = 55 + (i % 2) * 25;
      const botW = topW * 3.1;
      const alpha = 0.055 + Math.sin(this.elapsed * 0.7 + i * 1.4) * 0.02;
      this.sunbeamGfx.fillStyle(0xfff4c2, alpha);
      this.sunbeamGfx.beginPath();
      this.sunbeamGfx.moveTo(bx - topW / 2, this.dive.surfaceY - 10);
      this.sunbeamGfx.lineTo(bx + topW / 2, this.dive.surfaceY - 10);
      this.sunbeamGfx.lineTo(bx + 150 + botW / 2, this.dive.seabedY);
      this.sunbeamGfx.lineTo(bx + 150 - botW / 2, this.dive.seabedY);
      this.sunbeamGfx.closePath();
      this.sunbeamGfx.fillPath();
    }

    // 2. Underwater trench currents
    this.currentGfx.clear();
    for (const cur of this.currents) {
      const c = cur.config;
      const dir = c.vx >= 0 ? 1 : -1;
      this.currentGfx.fillStyle(0x3ad6e8, 0.08);
      this.currentGfx.fillRoundedRect(c.x, c.y - c.height / 2, c.width, c.height, 24);

      for (const p of cur.particles) {
        const px = c.x + p.x;
        const py = c.y + p.y + Math.sin(cur.phase + p.x * 0.02) * 7;
        this.currentGfx.lineStyle(2.2, 0x9cf7ff, p.alpha * 0.65);
        this.currentGfx.beginPath();
        this.currentGfx.moveTo(px, py);
        this.currentGfx.lineTo(px + dir * p.len, py);
        // tiny flow arrowhead
        this.currentGfx.lineTo(px + dir * (p.len - 6), py - 4);
        this.currentGfx.moveTo(px + dir * p.len, py);
        this.currentGfx.lineTo(px + dir * (p.len - 6), py + 4);
        this.currentGfx.strokePath();
      }
    }

    // 3. ROV Headlight beam
    this.beamGfx.clear();
    const dirSign = this.rovFacingRight ? 1 : -1;
    const lampX = this.rovX + dirSign * 30;
    const lampY = this.rovY - 12;
    this.beamGfx.fillStyle(0xfff4b8, 0.14);
    this.beamGfx.beginPath();
    this.beamGfx.moveTo(lampX, lampY);
    this.beamGfx.lineTo(lampX + dirSign * 195, lampY - 48);
    this.beamGfx.lineTo(lampX + dirSign * 195, lampY + 62);
    this.beamGfx.closePath();
    this.beamGfx.fillPath();

    // Oxygen refill glow around ROV
    if (this.oxygenRefilling) {
      this.beamGfx.lineStyle(3, 0x80f9ff, 0.55 + Math.sin(this.elapsed * 8) * 0.25);
      this.beamGfx.strokeCircle(this.rovX, this.rovY, 44);
    }

    // 4. Tether cable from barge winch to ROV (or via snagged coral)
    this.tetherGfx.clear();
    const winchX = this.bargeX - 40;
    const winchY = this.dive.surfaceY + 12;
    const rovTopX = this.rovX;
    const rovTopY = this.rovY - 24;

    if (this.snaggedCoral) {
      // Taut crimson-gold tether bent around coral snag
      this.tetherGfx.lineStyle(2.6, 0xff7b6b, 0.92);
      this.tetherGfx.beginPath();
      this.tetherGfx.moveTo(winchX, winchY);
      this.tetherGfx.lineTo(this.snaggedCoral.x, this.snaggedCoral.y);
      this.tetherGfx.lineTo(rovTopX, rovTopY);
      this.tetherGfx.strokePath();

      // Snag warning ring
      this.tetherGfx.lineStyle(3, 0xff5252, 0.85);
      this.tetherGfx.strokeCircle(
        this.snaggedCoral.x,
        this.snaggedCoral.y,
        18 + Math.sin(this.elapsed * 12) * 4
      );
    } else {
      // Graceful curved catenary cable
      this.tetherGfx.lineStyle(2.2, 0xd8d1b8, 0.68);
      const midX = (winchX + rovTopX) / 2 - 25 * Math.sin(this.elapsed * 1.1);
      const midY = (winchY + rovTopY) / 2 + 34;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(winchX, winchY),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(rovTopX, rovTopY)
      );
      curve.draw(this.tetherGfx, 20);
    }

    // Crane hook catch zone glow under barge crane
    const hookX = this.bargeX - 115;
    const hookY = this.dive.surfaceY + 20;
    if (this.craneClaspFlash > 0) {
      this.tetherGfx.lineStyle(4, 0xffe478, this.craneClaspFlash);
      this.tetherGfx.strokeCircle(hookX, hookY, 34 + (0.6 - this.craneClaspFlash) * 40);
    }

    // 5. Bubbles
    this.bubbleGfx.clear();
    for (const b of this.bubbles) {
      const fade = 1 - b.life / b.maxLife;
      this.bubbleGfx.fillStyle(b.tint, b.alpha * fade * 0.45);
      this.bubbleGfx.fillCircle(b.x, b.y, b.radius);
      this.bubbleGfx.lineStyle(1, 0xffffff, b.alpha * fade * 0.8);
      this.bubbleGfx.strokeCircle(b.x, b.y, b.radius);
    }

    // 6. Animated water surface wave ribbon
    this.surfaceGfx.clear();
    this.surfaceGfx.lineStyle(3.5, 0x9cf7ff, 0.72);
    this.surfaceGfx.beginPath();
    for (let x = 0; x <= this.dive.worldWidth; x += 36) {
      const wy = this.dive.surfaceY + Math.sin(x * 0.025 + this.elapsed * 2.4) * 3.5;
      if (x === 0) this.surfaceGfx.moveTo(x, wy);
      else this.surfaceGfx.lineTo(x, wy);
    }
    this.surfaceGfx.strokePath();

    // 7. Golden surface ripples on successful delivery
    this.rippleGfx.clear();
    for (const r of this.ripples) {
      this.rippleGfx.lineStyle(3, 0xffe169, r.alpha);
      this.rippleGfx.strokeEllipse(r.x, r.y, r.rx * 2, r.ry * 2);
    }
  }

  private drawOxygenBar(): void {
    const compact = this.scale.width < 760 || this.scale.height < 480;
    const safeM = compact ? 12 : 18;
    const barX = safeM + 12;
    const barY = safeM + (compact ? 25 : 28);
    const barW = compact ? 182 : 214;
    const barH = 10;

    this.oxygenBarGfx.clear();
    this.oxygenBarGfx.fillStyle(0x0b354a, 1);
    this.oxygenBarGfx.fillRoundedRect(barX, barY, barW, barH, 5);

    const frac = Phaser.Math.Clamp(this.oxygen / 100, 0, 1);
    const col = this.oxygenRefilling
      ? 0x7effd4
      : frac > 0.35
        ? 0x45d9f5
        : frac > 0.18
          ? 0xffb74d
          : 0xff5252;
    this.oxygenBarGfx.fillStyle(col, 1);
    this.oxygenBarGfx.fillRoundedRect(barX, barY, Math.max(4, barW * frac), barH, 5);
  }

  private drawTelemetryGauge(): void {
    const compact = this.scale.width < 760 || this.scale.height < 480;
    const safeM = compact ? 12 : 18;
    const conW = Math.min(this.scale.width - safeM * 2, compact ? 580 : 680);
    const gaugeX = 14;
    const gaugeY = compact ? 64 : 72;
    const gaugeW = Math.max(120, conW - (compact ? 248 : 268));
    const gaugeH = 16;

    this.gaugeGfx.clear();
    // Track background
    this.gaugeGfx.fillStyle(0x0a2e42, 1);
    this.gaugeGfx.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);

    // Three colored Archimedes zones: 0..1.0 (stuck blue), 1.0..1.38 (safe green), 1.38..2.0 (danger red)
    const stuckW = gaugeW * 0.5;
    const safeW = gaugeW * 0.19;
    const dangerW = gaugeW - stuckW - safeW;

    this.gaugeGfx.fillStyle(0x1f6e8c, 0.55);
    this.gaugeGfx.fillRoundedRect(gaugeX, gaugeY, stuckW, gaugeH, { tl: 6, bl: 6, tr: 0, br: 0 });
    this.gaugeGfx.fillStyle(0x2ecc71, 0.65);
    this.gaugeGfx.fillRect(gaugeX + stuckW, gaugeY, safeW, gaugeH);
    this.gaugeGfx.fillStyle(0xe74c3c, 0.65);
    this.gaugeGfx.fillRoundedRect(gaugeX + stuckW + safeW, gaugeY, dangerW, gaugeH, {
      tl: 0,
      bl: 0,
      tr: 6,
      br: 6,
    });

    // Equilibrium notch (F_b = W)
    this.gaugeGfx.lineStyle(2, 0xffffff, 0.9);
    this.gaugeGfx.beginPath();
    this.gaugeGfx.moveTo(gaugeX + stuckW, gaugeY - 2);
    this.gaugeGfx.lineTo(gaugeX + stuckW, gaugeY + gaugeH + 2);
    this.gaugeGfx.strokePath();

    // Current needle if artifact is focused
    const a = this.focusedArtifact;
    if (a && a.bagAttached && a.state !== 'captured' && a.state !== 'smashed') {
      const ratio = Phaser.Math.Clamp(a.buoyantForceN / a.weightN, 0, 2.0);
      const nx = gaugeX + (ratio / 2.0) * gaugeW;
      this.gaugeGfx.fillStyle(0xffe57f, 1);
      this.gaugeGfx.fillRoundedRect(nx - 3, gaugeY - 4, 6, gaugeH + 8, 3);
    }
  }

  private updateHudTexts(): void {
    const o2Pct = Math.round(this.oxygen);
    this.oxygenText.setText(this.oxygenRefilling ? `O₂ ${o2Pct}% ▲` : `O₂ ${o2Pct}%`);
    this.livesText.setText(`HULL ${'♥'.repeat(this.lives)}${'♡'.repeat(Math.max(0, 3 - this.lives))}`);
    this.scoreText.setText(`SCORE ${this.score}`);

    const recovered = this.artifacts.filter((a) => a.state === 'captured').length;
    this.salvageCountText.setText(`SALVAGED ${recovered}/${this.artifacts.length}`);

    this.drawOxygenBar();

    // Update Archimedes Telemetry Console
    const a = this.focusedArtifact;
    if (this.snaggedCoral) {
      this.btnAttachContainer.setVisible(false);
      this.btnDeflateContainer.setVisible(false);
      this.btnInflateContainer.setVisible(false);
      this.btnUntangleContainer.setVisible(true);
    } else if (a && a.state !== 'captured' && a.state !== 'smashed') {
      const dist = Phaser.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
      const inRange = dist <= INTERACT_RANGE * 1.45;
      this.btnUntangleContainer.setVisible(false);
      this.btnAttachContainer.setVisible(!a.bagAttached && inRange);
      this.btnDeflateContainer.setVisible(a.bagAttached && inRange);
      this.btnInflateContainer.setVisible(a.bagAttached && inRange);

      this.consoleTitleText.setText(`${a.config.name.toUpperCase()} · ${a.config.massKg} kg`);
      const fb = Math.round(a.buoyantForceN);
      const volL = Math.round(a.displacedVolM3 * 1000);
      this.consoleValuesText.setText(
        `W ${a.weightN}N · F_b ${fb}N · V ${a.displacedVolM3.toFixed(2)}m³ (${volL}L)`
      );

      const ratio = a.buoyantForceN / a.weightN;
      if (!a.bagAttached) {
        this.consoleStatusText.setText('NO BAG').setColor('#ffe39b');
      } else if (ratio <= 1.01) {
        this.consoleStatusText.setText('STUCK (F_b < W)').setColor('#80d8ff');
      } else if (ratio <= SAFE_MAX_RATIO) {
        this.consoleStatusText.setText('SAFE LIFT!').setColor('#69f0ae');
      } else {
        this.consoleStatusText.setText('OVER-BUOYANT!').setColor('#ff6e61');
      }
    } else {
      this.btnAttachContainer.setVisible(false);
      this.btnDeflateContainer.setVisible(false);
      this.btnInflateContainer.setVisible(false);
      this.btnUntangleContainer.setVisible(false);
      this.consoleTitleText.setText('ARCHIMEDES BUOYANCY TELEMETRY');
      this.consoleValuesText.setText('Pilot ROV near a seabed artifact to scan & attach lift bag');
      this.consoleStatusText.setText('SCANNING').setColor('#a3f7d4');
    }

    this.drawTelemetryGauge();
  }

  private checkDiveCompletion(): void {
    const remaining = this.artifacts.filter(
      (a) => a.state !== 'captured' && a.state !== 'smashed'
    ).length;
    if (remaining === 0 && this.lives > 0) {
      if (this.diveIndex + 1 < DIVES.length) {
        this.showOverlay('dive_clear');
      } else {
        this.showOverlay('victory');
      }
    }
  }

  private spawnBurstBubbles(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 35,
        vy: -(45 + Math.random() * 55),
        radius: 2.2 + Math.random() * 3.8,
        alpha: 0.85,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.7,
        tint,
      });
    }
  }

  private spawnBanner(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color,
        stroke: '#041d2c',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);
    if (this.uiCamera) this.uiCamera.ignore(txt);
    this.banners.push({
      text: txt,
      vy: -38,
      life: 0,
      maxLife: 1.55,
    });
  }

  private pointToSegmentDistance(
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number
  ): number {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
    const t = Phaser.Math.Clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
  }

  public getSnapshot(): GameStateSnapshot {
    const recovered = this.artifacts.filter((a) => a.state === 'captured').length;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      dive: this.dive?.diveNumber ?? 1,
      recoveredCount: recovered,
      totalArtifacts: this.artifacts.length,
      player: {
        x: Math.round(this.rovX),
        y: Math.round(this.rovY),
        vx: Math.round(this.rovVx),
        vy: Math.round(this.rovVy),
        oxygen: Math.round(this.oxygen),
        snagged: Boolean(this.snaggedCoral),
        nearArtifactId: this.focusedArtifact?.config.id ?? null,
      },
    };
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private syncWindowHandle(): void {
    if (window.game) {
      window.game.state = this.getSnapshot();
    }
  }
}
