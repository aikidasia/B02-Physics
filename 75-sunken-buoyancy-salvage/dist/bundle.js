(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-dseGrs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-dseGrs/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.cameras.main.setBackgroundColor("#06283d");
      const loadingText = this.add.text(w / 2, h / 2, "Preparing Salvage ROV...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "22px",
        color: "#a8e6f0"
      }).setOrigin(0.5);
      this.load.image("bg_ocean", "assets/bg_ocean.png");
      this.load.image("bg_coral_layer", "assets/bg_coral_layer.png");
      this.load.image("rov", "assets/sprites/rov.png");
      this.load.image("barge", "assets/sprites/barge.png");
      this.load.image("artifact_amphora", "assets/sprites/artifact_amphora.png");
      this.load.image("artifact_chest", "assets/sprites/artifact_chest.png");
      this.load.image("artifact_statue", "assets/sprites/artifact_statue.png");
      this.load.image("lift_bag", "assets/sprites/lift_bag.png");
      this.load.image("thermal_vent", "assets/sprites/thermal_vent.png");
      this.load.image("coral_snag", "assets/sprites/coral_snag.png");
      this.load.audio("bgm_underwater", "assets/audio/bgm_underwater.mp3");
      this.load.audio("sfx_attach", "assets/audio/sfx_attach.wav");
      this.load.audio("sfx_inflate", "assets/audio/sfx_inflate.wav");
      this.load.audio("sfx_deflate", "assets/audio/sfx_deflate.wav");
      this.load.audio("sfx_deliver", "assets/audio/sfx_deliver.wav");
      this.load.audio("sfx_crash", "assets/audio/sfx_crash.wav");
      this.load.audio("sfx_snag", "assets/audio/sfx_snag.wav");
      this.load.audio("sfx_untangle", "assets/audio/sfx_untangle.wav");
      this.load.audio("sfx_oxygen", "assets/audio/sfx_oxygen.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.once("complete", () => {
        loadingText.destroy();
      });
    }
    create() {
      this.createProceduralTextures();
      this.scene.start("GameScene");
    }
    createProceduralTextures() {
      if (!this.textures.exists("tex_bubble")) {
        const tex = this.textures.createCanvas("tex_bubble", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(11, 11, 2, 16, 16, 14);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          grad.addColorStop(0.45, "rgba(180, 245, 255, 0.45)");
          grad.addColorStop(0.85, "rgba(110, 225, 245, 0.25)");
          grad.addColorStop(1, "rgba(110, 225, 245, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(16, 16, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(225, 252, 255, 0.75)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(16, 16, 12.5, 0, Math.PI * 2);
          ctx.stroke();
          tex.refresh();
        }
      }
      if (!this.textures.exists("tex_glow")) {
        const tex = this.textures.createCanvas("tex_glow", 64, 64);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 245, 195, 0.9)");
          grad.addColorStop(0.4, "rgba(255, 210, 120, 0.35)");
          grad.addColorStop(1, "rgba(255, 210, 120, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          tex.refresh();
        }
      }
      if (!this.textures.exists("tex_debris")) {
        const tex = this.textures.createCanvas("tex_debris", 16, 16);
        if (tex) {
          const ctx = tex.getContext();
          ctx.fillStyle = "#e6c28b";
          ctx.beginPath();
          ctx.moveTo(2, 6);
          ctx.lineTo(13, 2);
          ctx.lineTo(14, 12);
          ctx.lineTo(4, 14);
          ctx.closePath();
          ctx.fill();
          tex.refresh();
        }
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/types.ts
  var RHO_SEAWATER = 1025;
  var GRAVITY = 9.8;

  // src/levels.ts
  var DIVES = [
    {
      diveNumber: 1,
      title: "Sunlit Shelf",
      depthLabel: "40m Depth",
      worldWidth: 1680,
      worldHeight: 920,
      surfaceY: 165,
      seabedY: 825,
      oxygenDrainRate: 1.75,
      artifacts: [
        {
          id: "d1_a1",
          kind: "amphora",
          name: "Terracotta Amphora",
          x: 520,
          massKg: 205,
          // V_eq = 0.200 m³
          points: 250
        },
        {
          id: "d1_a2",
          kind: "amphora",
          name: "Barnacled Amphora",
          x: 920,
          massKg: 256,
          // V_eq = 0.250 m³
          points: 300
        },
        {
          id: "d1_a3",
          kind: "chest",
          name: "Ironbound Chest",
          x: 1320,
          massKg: 359,
          // V_eq = 0.350 m³
          points: 450
        }
      ],
      vents: [
        { x: 310, strength: 250 },
        { x: 1120, strength: 260 }
      ],
      corals: [
        { x: 720, scale: 0.42 }
      ],
      currents: [
        { x: 640, y: 460, width: 420, height: 110, vx: 58, vy: -8 }
      ]
    },
    {
      diveNumber: 2,
      title: "Coral Canyon",
      depthLabel: "75m Depth",
      worldWidth: 1920,
      worldHeight: 1020,
      surfaceY: 165,
      seabedY: 920,
      oxygenDrainRate: 2.15,
      artifacts: [
        {
          id: "d2_a1",
          kind: "amphora",
          name: "Gilded Amphora",
          x: 420,
          massKg: 246,
          // V_eq = 0.240 m³
          points: 300
        },
        {
          id: "d2_a2",
          kind: "chest",
          name: "Merchant Chest",
          x: 860,
          massKg: 390,
          // V_eq = 0.380 m³
          points: 450
        },
        {
          id: "d2_a3",
          kind: "statue",
          name: "Seafarer Statue",
          x: 1260,
          massKg: 513,
          // V_eq = 0.500 m³
          points: 600
        },
        {
          id: "d2_a4",
          kind: "chest",
          name: "Captain Strongbox",
          x: 1620,
          massKg: 451,
          // V_eq = 0.440 m³
          points: 520
        }
      ],
      vents: [
        { x: 250, strength: 270 },
        { x: 1050, strength: 280 },
        { x: 1470, strength: 260 }
      ],
      corals: [
        { x: 630, scale: 0.48 },
        { x: 1120, scale: 0.45 },
        { x: 1420, scale: 0.44 }
      ],
      currents: [
        { x: 460, y: 420, width: 460, height: 115, vx: 82, vy: 10 },
        { x: 1180, y: 600, width: 480, height: 115, vx: -88, vy: -12 }
      ]
    },
    {
      diveNumber: 3,
      title: "Abyssal Trench",
      depthLabel: "110m Depth",
      worldWidth: 2140,
      worldHeight: 1120,
      surfaceY: 165,
      seabedY: 1015,
      oxygenDrainRate: 2.5,
      artifacts: [
        {
          id: "d3_a1",
          kind: "chest",
          name: "Sunken Coffer",
          x: 380,
          massKg: 430,
          // V_eq = 0.420 m³
          points: 500
        },
        {
          id: "d3_a2",
          kind: "statue",
          name: "Navigator Bust",
          x: 780,
          massKg: 574,
          // V_eq = 0.560 m³
          points: 680
        },
        {
          id: "d3_a3",
          kind: "statue",
          name: "Marble Colossus",
          x: 1160,
          massKg: 656,
          // V_eq = 0.640 m³
          points: 800
        },
        {
          id: "d3_a4",
          kind: "chest",
          name: "Royal Bullion Chest",
          x: 1560,
          massKg: 533,
          // V_eq = 0.520 m³
          points: 650
        },
        {
          id: "d3_a5",
          kind: "statue",
          name: "Oracle of the Deep",
          x: 1880,
          massKg: 718,
          // V_eq = 0.700 m³
          points: 950
        }
      ],
      vents: [
        { x: 220, strength: 280 },
        { x: 960, strength: 300 },
        { x: 1720, strength: 290 }
      ],
      corals: [
        { x: 560, scale: 0.5 },
        { x: 920, scale: 0.46 },
        { x: 1360, scale: 0.5 },
        { x: 1760, scale: 0.46 }
      ],
      currents: [
        { x: 360, y: 390, width: 500, height: 115, vx: 102, vy: 12 },
        { x: 960, y: 570, width: 540, height: 120, vx: -112, vy: -14 },
        { x: 1520, y: 740, width: 500, height: 115, vx: 96, vy: 10 }
      ]
    }
  ];

  // src/audio.ts
  var SoundController = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    lastPlayed = /* @__PURE__ */ new Map();
    constructor(scene) {
      this.scene = scene;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      const mgr = this.scene.sound;
      if (mgr && "context" in mgr) {
        const ctx = mgr.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      }
      if (!this.bgm && this.scene.cache.audio.exists("bgm_underwater")) {
        this.bgm = this.scene.sound.add("bgm_underwater", {
          loop: true,
          volume: this.muted ? 0 : 0.34
        });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        this.bgm.play();
      }
    }
    play(key, volume = 0.55, minIntervalMs = 70) {
      if (this.muted || !this.unlocked) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (now - prev < minIntervalMs) return;
      this.lastPlayed.set(key, now);
      if (this.scene.cache.audio.exists(key)) {
        this.scene.sound.play(key, { volume });
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      this.scene.sound.mute = this.muted;
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var HIGH_SCORE_KEY = "sunken_buoyancy_high_score_v1";
  async function loadHighScore() {
    try {
      if (window.pillowfort?.storage?.get) {
        const val = await Promise.race([
          window.pillowfort.storage.get(HIGH_SCORE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (val != null) {
          const parsed = parseInt(val, 10);
          if (!Number.isNaN(parsed)) return parsed;
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage?.getItem(HIGH_SCORE_KEY);
      if (raw != null) {
        const parsed = parseInt(raw, 10);
        if (!Number.isNaN(parsed)) return parsed;
      }
    } catch {
    }
    const mem = memStore.get(HIGH_SCORE_KEY);
    return mem ? parseInt(mem, 10) || 0 : 0;
  }
  function saveHighScore(score) {
    const val = String(Math.max(0, Math.floor(score)));
    memStore.set(HIGH_SCORE_KEY, val);
    try {
      if (window.pillowfort?.storage?.set) {
        void window.pillowfort.storage.set(HIGH_SCORE_KEY, val);
        return;
      }
    } catch {
    }
    try {
      window.localStorage?.setItem(HIGH_SCORE_KEY, val);
    } catch {
    }
  }

  // src/scenes/GameScene.ts
  var SAFE_MAX_RATIO = 1.38;
  var SAFE_IMPACT_SPEED = 148;
  var INTERACT_RANGE = 135;
  var GameScene = class extends import_phaser2.default.Scene {
    soundCtrl;
    uiCamera;
    overlayOpenTime = 0;
    // Game progression state
    screen = "title";
    diveIndex = 0;
    dive;
    score = 0;
    highScore = 0;
    lives = 3;
    elapsed = 0;
    paused = false;
    // Background & environment
    bgOcean;
    bgCoral;
    sunbeamGfx;
    seabedGfx;
    currentGfx;
    surfaceGfx;
    tetherGfx;
    beamGfx;
    bubbleGfx;
    rippleGfx;
    // Barge & Crane
    bargeSprite;
    bargeX = 640;
    bargeTargetX = 640;
    craneClaspFlash = 0;
    // ROV Player
    rovSprite;
    rovX = 560;
    rovY = 360;
    rovVx = 0;
    rovVy = 0;
    rovFacingRight = true;
    oxygen = 100;
    oxygenRefilling = false;
    snaggedCoral = null;
    snagProgress = 0;
    snagCooldown = 0;
    lastWiggleDir = 0;
    thrusterBubbleTimer = 0;
    // World entities
    artifacts = [];
    vents = [];
    corals = [];
    currents = [];
    bubbles = [];
    ripples = [];
    debris = [];
    banners = [];
    // Input
    cursors;
    keys;
    touchMoveActive = false;
    touchPointerId = -1;
    touchOriginX = 0;
    touchOriginY = 0;
    touchDirX = 0;
    touchDirY = 0;
    uiInflateHeld = false;
    uiDeflateHeld = false;
    prevGamepadButtons = [];
    // Focused artifact for telemetry
    focusedArtifact = null;
    // HUD (scrollFactor 0)
    hudContainer;
    topLeftBg;
    oxygenBarGfx;
    oxygenText;
    livesText;
    scoreText;
    topRightBg;
    diveText;
    salvageCountText;
    muteBtnBg;
    muteBtnText;
    muteHitZone;
    // Bottom Archimedes Telemetry Console
    consoleContainer;
    consoleBg;
    consoleTitleText;
    consoleFormulaText;
    consoleValuesText;
    consoleStatusText;
    gaugeGfx;
    // Interactive console buttons
    btnAttachContainer;
    btnAttachBg;
    btnAttachText;
    btnAttachZone;
    btnDeflateContainer;
    btnDeflateBg;
    btnDeflateText;
    btnDeflateZone;
    btnInflateContainer;
    btnInflateBg;
    btnInflateText;
    btnInflateZone;
    btnUntangleContainer;
    btnUntangleBg;
    btnUntangleText;
    btnUntangleZone;
    // Snag alert banner
    snagAlertText;
    // Overlay (Title / Dive Clear / Victory / Game Over)
    overlayContainer;
    overlayBg;
    overlayPanel;
    overlayTitle;
    overlaySubtitle;
    overlayBody;
    overlayBtnBg;
    overlayBtnText;
    overlayBtnZone;
    isCoarsePointer = false;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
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
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches === true;
    }
    create() {
      this.soundCtrl = new SoundController(this);
      void loadHighScore().then((hs) => {
        this.highScore = Math.max(this.highScore, hs);
        this.syncWindowHandle();
      });
      this.createEnvironmentLayers();
      this.setupInput();
      this.createHud();
      this.createOverlay();
      this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      const uiObjects = [this.hudContainer, this.consoleContainer, this.overlayContainer];
      this.cameras.main.ignore(uiObjects);
      this.uiCamera.ignore(
        this.children.list.filter((obj) => !uiObjects.includes(obj))
      );
      this.loadDive(0, false);
      this.showOverlay("title");
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.soundCtrl?.destroy();
      });
      this.syncWindowHandle();
    }
    onResize(gameSize) {
      if (this.uiCamera) {
        this.uiCamera.setSize(gameSize.width, gameSize.height);
      }
      this.layout(gameSize.width, gameSize.height);
    }
    createEnvironmentLayers() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgOcean = this.add.tileSprite(0, 0, Math.max(2400, w), 1150, "bg_ocean").setOrigin(0, 0).setScrollFactor(0.35, 0.85).setDepth(0);
      this.sunbeamGfx = this.add.graphics().setDepth(2).setScrollFactor(0.45, 0.85);
      this.bgCoral = this.add.tileSprite(0, 0, Math.max(2400, w), 560, "bg_coral_layer").setOrigin(0, 1).setScrollFactor(0.65, 1).setAlpha(0.88).setDepth(4);
      this.seabedGfx = this.add.graphics().setDepth(6);
      this.currentGfx = this.add.graphics().setDepth(8);
      this.beamGfx = this.add.graphics().setDepth(14);
      this.tetherGfx = this.add.graphics().setDepth(15);
      this.bargeSprite = this.add.image(640, 140, "barge").setOrigin(0.5, 0.72).setScale(0.62).setDepth(18);
      this.rovSprite = this.add.image(560, 360, "rov").setOrigin(0.5, 0.5).setScale(0.34).setDepth(22);
      this.bubbleGfx = this.add.graphics().setDepth(24);
      this.surfaceGfx = this.add.graphics().setDepth(26);
      this.rippleGfx = this.add.graphics().setDepth(27);
    }
    setupInput() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          E: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.E),
          Q: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.Q),
          F: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.F),
          SPACE: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          PLUS: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.PLUS),
          MINUS: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.MINUS),
          SHIFT: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SHIFT),
          ENTER: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER)
        };
        this.input.keyboard.on("keydown-E", () => this.onActionPress());
        this.input.keyboard.on("keydown-SPACE", () => {
          if (this.screen !== "playing") {
            this.handleOverlayPrimaryAction();
          } else {
            this.onActionPress();
          }
        });
        this.input.keyboard.on("keydown-F", () => this.onUntangleTap());
        this.input.keyboard.on("keydown-ENTER", () => {
          if (this.screen !== "playing") {
            this.handleOverlayPrimaryAction();
          }
        });
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.soundCtrl.unlockAndStartBgm();
        if (this.screen !== "playing") {
          if (this.elapsed - this.overlayOpenTime > 0.2 || this.screen === "title") {
            this.soundCtrl.play("sfx_click", 0.5);
            this.handleOverlayPrimaryAction();
          }
          return;
        }
        if (currentlyOver && currentlyOver.length > 0) return;
        this.touchMoveActive = true;
        this.touchPointerId = pointer.id;
        this.touchOriginX = pointer.x;
        this.touchOriginY = pointer.y;
        this.touchDirX = 0;
        this.touchDirY = 0;
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.touchMoveActive || pointer.id !== this.touchPointerId) return;
        const dx = pointer.x - this.touchOriginX;
        const dy = pointer.y - this.touchOriginY;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          const mag = Math.min(1, dist / 55);
          this.touchDirX = dx / dist * mag;
          this.touchDirY = dy / dist * mag;
        } else {
          this.touchDirX = 0;
          this.touchDirY = 0;
        }
      });
      const stopTouch = (pointer) => {
        if (pointer.id === this.touchPointerId) {
          this.touchMoveActive = false;
          this.touchPointerId = -1;
          this.touchDirX = 0;
          this.touchDirY = 0;
        }
        this.uiInflateHeld = false;
        this.uiDeflateHeld = false;
      };
      this.input.on("pointerup", stopTouch);
      this.input.on("pointerupoutside", stopTouch);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(100);
      this.topLeftBg = this.add.graphics();
      this.oxygenBarGfx = this.add.graphics();
      this.oxygenText = this.add.text(0, 0, "O\u2082 100%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#d9fbff"
      });
      this.livesText = this.add.text(0, 0, "HULL \u2665\u2665\u2665", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#ffd27d"
      });
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#ffffff"
      });
      this.topRightBg = this.add.graphics();
      this.diveText = this.add.text(0, 0, "DIVE 1 \xB7 Sunlit Shelf", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffe6a3"
      }).setOrigin(1, 0);
      this.salvageCountText = this.add.text(0, 0, "SALVAGED 0/3", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#9ef5e1"
      }).setOrigin(1, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#d9fbff"
      }).setOrigin(0.5);
      this.muteHitZone = this.add.zone(0, 0, 68, 34).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.muteHitZone.on("pointerdown", () => {
        this.soundCtrl.unlockAndStartBgm();
        const muted = this.soundCtrl.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
        this.soundCtrl.play("sfx_click", 0.4);
      });
      this.snagAlertText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#fff1d0",
        backgroundColor: "#a32424",
        padding: { left: 12, right: 12, top: 6, bottom: 6 }
      }).setOrigin(0.5, 0).setVisible(false);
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
        this.snagAlertText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.consoleContainer = this.add.container(0, 0).setDepth(105);
      this.consoleBg = this.add.graphics();
      this.gaugeGfx = this.add.graphics();
      this.consoleTitleText = this.add.text(0, 0, "ARCHIMEDES BUOYANCY TELEMETRY", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffe39b"
      });
      this.consoleFormulaText = this.add.text(0, 0, "F_b = \u03C1\xB7V\xB7g  (\u03C1 = 1025 kg/m\xB3)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#8ee6f2"
      });
      this.consoleValuesText = this.add.text(0, 0, "Approach an artifact on the seabed", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#ffffff"
      });
      this.consoleStatusText = this.add.text(0, 0, "READY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#a3f7d4"
      }).setOrigin(1, 0);
      this.btnAttachContainer = this.add.container(0, 0);
      this.btnAttachBg = this.add.graphics();
      this.btnAttachText = this.add.text(0, 0, "ATTACH BAG [E]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#06283d"
      }).setOrigin(0.5);
      this.btnAttachZone = this.add.zone(0, 0, 146, 44).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.btnAttachZone.on("pointerdown", () => {
        this.soundCtrl.unlockAndStartBgm();
        this.onActionPress();
      });
      this.btnAttachContainer.add([this.btnAttachBg, this.btnAttachText, this.btnAttachZone]);
      this.btnDeflateContainer = this.add.container(0, 0);
      this.btnDeflateBg = this.add.graphics();
      this.btnDeflateText = this.add.text(0, 0, "\u2212 VENT [Q]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.btnDeflateZone = this.add.zone(0, 0, 108, 44).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.btnDeflateZone.on("pointerdown", () => {
        this.soundCtrl.unlockAndStartBgm();
        this.uiDeflateHeld = true;
      });
      this.btnDeflateZone.on("pointerup", () => {
        this.uiDeflateHeld = false;
      });
      this.btnDeflateZone.on("pointerout", () => {
        this.uiDeflateHeld = false;
      });
      this.btnDeflateContainer.add([this.btnDeflateBg, this.btnDeflateText, this.btnDeflateZone]);
      this.btnInflateContainer = this.add.container(0, 0);
      this.btnInflateBg = this.add.graphics();
      this.btnInflateText = this.add.text(0, 0, "+ FILL [E]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#06283d"
      }).setOrigin(0.5);
      this.btnInflateZone = this.add.zone(0, 0, 108, 44).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.btnInflateZone.on("pointerdown", () => {
        this.soundCtrl.unlockAndStartBgm();
        this.uiInflateHeld = true;
      });
      this.btnInflateZone.on("pointerup", () => {
        this.uiInflateHeld = false;
      });
      this.btnInflateZone.on("pointerout", () => {
        this.uiInflateHeld = false;
      });
      this.btnInflateContainer.add([this.btnInflateBg, this.btnInflateText, this.btnInflateZone]);
      this.btnUntangleContainer = this.add.container(0, 0);
      this.btnUntangleBg = this.add.graphics();
      this.btnUntangleText = this.add.text(0, 0, "UNTANGLE [F]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.btnUntangleZone = this.add.zone(0, 0, 146, 44).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.btnUntangleZone.on("pointerdown", () => {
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
        this.btnUntangleContainer
      ]);
      this.consoleContainer.setScrollFactor(0, 0, true);
    }
    createOverlay() {
      this.overlayContainer = this.add.container(0, 0).setDepth(200);
      this.overlayBg = this.add.graphics();
      this.overlayPanel = this.add.graphics();
      this.overlayTitle = this.add.text(0, 0, "SUNKEN BUOYANCY SALVAGE", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "36px",
        color: "#ffe599",
        align: "center"
      }).setOrigin(0.5);
      this.overlaySubtitle = this.add.text(0, 0, "Archimedes' Principle Underwater Lift Sim", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#8cebf5",
        align: "center"
      }).setOrigin(0.5);
      this.overlayBody = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#e2f8fc",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      this.overlayBtnBg = this.add.graphics();
      this.overlayBtnText = this.add.text(0, 0, "LAUNCH ROV", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#06283d"
      }).setOrigin(0.5);
      this.overlayBtnZone = this.add.zone(0, 0, 220, 52).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.overlayContainer.add([
        this.overlayBg,
        this.overlayPanel,
        this.overlayTitle,
        this.overlaySubtitle,
        this.overlayBody,
        this.overlayBtnBg,
        this.overlayBtnText,
        this.overlayBtnZone
      ]);
      this.overlayContainer.setScrollFactor(0, 0, true);
    }
    showOverlay(mode) {
      this.screen = mode;
      this.overlayOpenTime = this.elapsed;
      if (mode === "playing") {
        this.overlayContainer.setVisible(false);
        this.hudContainer.setVisible(true);
        this.consoleContainer.setVisible(true);
        this.syncWindowHandle();
        return;
      }
      this.overlayContainer.setVisible(true);
      this.hudContainer.setVisible(mode !== "title");
      this.consoleContainer.setVisible(false);
      const moveHint = this.isCoarsePointer ? "Drag anywhere in water to pilot \xB7 Use console buttons to fill/vent bags" : "WASD / Arrows: Pilot ROV \xB7 E / Space: Attach & Inflate \xB7 Q / Shift: Deflate \xB7 F: Untangle";
      if (mode === "title") {
        this.overlayTitle.setText("SUNKEN BUOYANCY SALVAGE");
        this.overlaySubtitle.setText("F_b = \u03C1 \xB7 V_displaced \xB7 g  (\u03C1 = 1025 kg/m\xB3)");
        this.overlayBody.setText(
          "Attach lift bags to sunken treasures and displace exact seawater volume.\nToo little air stays stuck \xB7 Balanced air lifts safely to the crane \xB7 Too much smashes the barge!\nRefill O\u2082 over glowing thermal vents and untangle coral snags.\n\n" + moveHint
        );
        this.overlayBtnText.setText("LAUNCH ROV");
      } else if (mode === "dive_clear") {
        const nextDive = DIVES[this.diveIndex + 1];
        this.overlayTitle.setText(`DIVE ${this.dive.diveNumber} COMPLETE!`);
        this.overlaySubtitle.setText(`${this.dive.title} Cleared \xB7 Score ${this.score}`);
        this.overlayBody.setText(
          `Next Expedition: Dive ${nextDive.diveNumber} \u2014 ${nextDive.title} (${nextDive.depthLabel})
Heavier relics, deeper coral snags, and stronger trench currents await!`
        );
        this.overlayBtnText.setText(`START DIVE ${nextDive.diveNumber}`);
      } else if (mode === "victory") {
        this.overlayTitle.setText("EXPEDITION COMPLETE!");
        this.overlaySubtitle.setText(`Final Score: ${this.score}  \xB7  Best: ${this.highScore}`);
        this.overlayBody.setText(
          "Every sunken relic has been raised using Archimedes' Principle!\nYou mastered buoyant force balance across all three ocean depths."
        );
        this.overlayBtnText.setText("PLAY AGAIN");
      } else if (mode === "gameover") {
        const reason = this.oxygen <= 0 ? "ROV oxygen reserves were depleted in the depths." : "Salvage hull integrity reached zero from over-buoyant impacts.";
        this.overlayTitle.setText("SALVAGE ABORTED");
        this.overlaySubtitle.setText(`Score: ${this.score}  \xB7  Best: ${this.highScore}`);
        this.overlayBody.setText(
          `${reason}
Tip: Keep F_b just above Weight (green zone) and refill O\u2082 at thermal vents!`
        );
        this.overlayBtnText.setText("RETRY EXPEDITION");
      }
      this.layout(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    }
    startGameFromHandle() {
      this.soundCtrl.unlockAndStartBgm();
      this.handleOverlayPrimaryAction();
    }
    handleOverlayPrimaryAction() {
      if (this.screen === "title") {
        this.score = 0;
        this.lives = 3;
        this.loadDive(0, true);
        this.showOverlay("playing");
      } else if (this.screen === "dive_clear") {
        this.loadDive(this.diveIndex + 1, true);
        this.showOverlay("playing");
      } else if (this.screen === "victory" || this.screen === "gameover") {
        this.score = 0;
        this.lives = 3;
        this.loadDive(0, true);
        this.showOverlay("playing");
      }
    }
    clearDiveEntities() {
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
    loadDive(index, resetCameraImmediate) {
      this.clearDiveEntities();
      this.diveIndex = import_phaser2.default.Math.Clamp(index, 0, DIVES.length - 1);
      this.dive = DIVES[this.diveIndex];
      this.cameras.main.setBounds(0, 0, this.dive.worldWidth, this.dive.worldHeight);
      this.bgOcean.setSize(this.dive.worldWidth + 600, this.dive.worldHeight + 120);
      this.bgOcean.setPosition(-200, 0);
      this.bgCoral.setSize(this.dive.worldWidth + 600, 480);
      this.bgCoral.setPosition(-200, this.dive.worldHeight + 25);
      this.drawSeabed();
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
      for (const vc of this.dive.vents) {
        const spr = this.add.image(vc.x, this.dive.seabedY + 12, "thermal_vent").setOrigin(0.5, 1).setScale(0.42).setDepth(10);
        this.vents.push({
          config: vc,
          x: vc.x,
          y: this.dive.seabedY + 10,
          sprite: spr,
          bubbleTimer: Math.random() * 0.2
        });
      }
      for (const cc of this.dive.corals) {
        const spr = this.add.image(cc.x, this.dive.seabedY + 14, "coral_snag").setOrigin(0.5, 1).setScale(cc.scale).setDepth(11);
        this.corals.push({
          config: cc,
          x: cc.x,
          y: this.dive.seabedY - cc.scale * 115,
          radius: cc.scale * 105,
          sprite: spr
        });
      }
      for (const cur of this.dive.currents) {
        const particles = [];
        for (let i = 0; i < 16; i++) {
          particles.push({
            x: Math.random() * cur.width,
            y: (Math.random() - 0.5) * cur.height * 0.85,
            len: 28 + Math.random() * 44,
            alpha: 0.28 + Math.random() * 0.42
          });
        }
        this.currents.push({
          config: cur,
          phase: Math.random() * Math.PI * 2,
          particles
        });
      }
      for (const ac of this.dive.artifacts) {
        const texKey = ac.kind === "amphora" ? "artifact_amphora" : ac.kind === "chest" ? "artifact_chest" : "artifact_statue";
        const scale = ac.kind === "statue" ? 0.4 : ac.kind === "chest" ? 0.36 : 0.34;
        const spr = this.add.image(ac.x, this.dive.seabedY + 4, texKey).setOrigin(0.5, 1).setScale(scale).setDepth(16);
        const bag = this.add.image(ac.x, this.dive.seabedY - 82, "lift_bag").setOrigin(0.5, 1).setScale(0.14).setVisible(false).setDepth(17);
        const weightN = Math.round(ac.massKg * GRAVITY);
        const label = this.add.text(ac.x, this.dive.seabedY + 12, `${ac.massKg} kg (${weightN} N)`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#fff2c2",
          backgroundColor: "rgba(5, 32, 48, 0.78)",
          padding: { left: 6, right: 6, top: 2, bottom: 2 }
        }).setOrigin(0.5, 0).setDepth(28);
        const ring = this.add.graphics().setDepth(15);
        this.artifacts.push({
          config: ac,
          state: "seabed",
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
          wobblePhase: Math.random() * Math.PI * 2
        });
      }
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
          tint: 12317951
        });
      }
      if (this.uiCamera) {
        const worldObjs = [];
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
      this.diveText.setText(`DIVE ${this.dive.diveNumber} \xB7 ${this.dive.title}`);
      this.updateHudTexts();
    }
    drawSeabed() {
      this.seabedGfx.clear();
      const w = this.dive.worldWidth;
      const h = this.dive.worldHeight;
      const sy = this.dive.seabedY;
      this.seabedGfx.fillStyle(734279, 1);
      this.seabedGfx.beginPath();
      this.seabedGfx.moveTo(0, h);
      for (let x = 0; x <= w; x += 60) {
        const undul = Math.sin(x * 8e-3) * 10 + Math.cos(x * 0.021) * 5;
        this.seabedGfx.lineTo(x, sy - 6 + undul);
      }
      this.seabedGfx.lineTo(w, h);
      this.seabedGfx.closePath();
      this.seabedGfx.fillPath();
      this.seabedGfx.lineStyle(3, 3112332, 0.7);
      this.seabedGfx.beginPath();
      for (let x = 0; x <= w; x += 60) {
        const undul = Math.sin(x * 8e-3) * 10 + Math.cos(x * 0.021) * 5;
        if (x === 0) this.seabedGfx.moveTo(x, sy - 6 + undul);
        else this.seabedGfx.lineTo(x, sy - 6 + undul);
      }
      this.seabedGfx.strokePath();
    }
    layout(w, h) {
      const compact = w < 760 || h < 480;
      const safeM = compact ? 12 : 18;
      const baseZoom = compact ? Math.max(0.68, Math.min(0.88, h / 540)) : Math.max(0.85, Math.min(1.05, h / 760));
      this.cameras.main.setZoom(baseZoom);
      const tlW = compact ? 206 : 238;
      const tlH = compact ? 66 : 76;
      const tlX = safeM;
      const tlY = safeM;
      this.topLeftBg.clear();
      this.topLeftBg.fillStyle(269870, 0.82);
      this.topLeftBg.fillRoundedRect(tlX, tlY, tlW, tlH, 10);
      this.topLeftBg.lineStyle(1.5, 3909821, 0.65);
      this.topLeftBg.strokeRoundedRect(tlX, tlY, tlW, tlH, 10);
      this.oxygenText.setPosition(tlX + 12, tlY + 8).setFontSize(compact ? "12px" : "13px");
      this.livesText.setPosition(tlX + 12, tlY + (compact ? 42 : 48)).setFontSize(compact ? "12px" : "13px");
      this.scoreText.setPosition(tlX + (compact ? 114 : 128), tlY + (compact ? 42 : 48)).setFontSize(compact ? "12px" : "13px");
      const trW = compact ? 220 : 254;
      const trH = compact ? 54 : 60;
      const trX = w - safeM - trW;
      const trY = safeM;
      this.topRightBg.clear();
      this.topRightBg.fillStyle(269870, 0.82);
      this.topRightBg.fillRoundedRect(trX, trY, trW, trH, 10);
      this.topRightBg.lineStyle(1.5, 3909821, 0.65);
      this.topRightBg.strokeRoundedRect(trX, trY, trW, trH, 10);
      this.diveText.setPosition(trX + trW - 12, trY + 8).setFontSize(compact ? "13px" : "15px");
      this.salvageCountText.setPosition(trX + trW - 12, trY + (compact ? 28 : 32)).setFontSize(compact ? "12px" : "13px");
      const muteX = trX + 40;
      const muteY = trY + trH / 2;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(867154, 0.95);
      this.muteBtnBg.fillRoundedRect(muteX - 31, muteY - 15, 62, 30, 6);
      this.muteBtnBg.lineStyle(1.2, 6080988, 0.7);
      this.muteBtnBg.strokeRoundedRect(muteX - 31, muteY - 15, 62, 30, 6);
      this.muteBtnText.setPosition(muteX, muteY);
      this.muteHitZone.setPosition(muteX, muteY);
      this.snagAlertText.setPosition(w / 2, safeM + (compact ? 64 : 12));
      const conW = Math.min(w - safeM * 2, compact ? 580 : 680);
      const conH = compact ? 92 : 104;
      const conX = (w - conW) / 2;
      const conY = h - safeM - conH;
      this.consoleContainer.setPosition(conX, conY);
      this.consoleBg.clear();
      this.consoleBg.fillStyle(269612, 0.94);
      this.consoleBg.fillRoundedRect(0, 0, conW, conH, 12);
      this.consoleBg.lineStyle(2, 13935690, 0.85);
      this.consoleBg.strokeRoundedRect(0, 0, conW, conH, 12);
      this.consoleTitleText.setPosition(14, 8).setFontSize(compact ? "12px" : "14px");
      this.consoleFormulaText.setPosition(14, compact ? 25 : 28).setFontSize(compact ? "11px" : "12px");
      this.consoleValuesText.setPosition(14, compact ? 42 : 48).setFontSize(compact ? "11px" : "13px");
      this.consoleStatusText.setPosition(conW - (compact ? 236 : 254), 10).setFontSize(compact ? "11px" : "12px");
      const rightCenterX = conW - (compact ? 116 : 126);
      const btnY = conH / 2;
      this.drawConsoleButton(this.btnAttachBg, 146, 44, 15909198, 16770206);
      this.btnAttachContainer.setPosition(rightCenterX, btnY);
      this.drawConsoleButton(this.btnDeflateBg, 104, 44, 1728378, 7591915);
      this.btnDeflateContainer.setPosition(conW - (compact ? 174 : 184), btnY);
      this.drawConsoleButton(this.btnInflateBg, 104, 44, 15909198, 16770206);
      this.btnInflateContainer.setPosition(conW - (compact ? 62 : 66), btnY);
      this.drawConsoleButton(this.btnUntangleBg, 146, 44, 13187128, 16749716);
      this.btnUntangleContainer.setPosition(rightCenterX, btnY);
      this.overlayBg.clear();
      this.overlayBg.fillStyle(202532, this.screen === "title" ? 0.56 : 0.72);
      this.overlayBg.fillRect(0, 0, w, h);
      const panelW = Math.min(w - 32, compact ? 540 : 650);
      const panelH = Math.min(h - 32, compact ? 305 : 368);
      const px = (w - panelW) / 2;
      const py = (h - panelH) / 2;
      this.overlayPanel.clear();
      this.overlayPanel.fillStyle(403002, 0.92);
      this.overlayPanel.fillRoundedRect(px, py, panelW, panelH, 16);
      this.overlayPanel.lineStyle(2.5, 14923865, 0.9);
      this.overlayPanel.strokeRoundedRect(px, py, panelW, panelH, 16);
      this.overlayTitle.setPosition(w / 2, py + (compact ? 38 : 48)).setFontSize(compact ? "23px" : "32px");
      this.overlaySubtitle.setPosition(w / 2, py + (compact ? 68 : 88)).setFontSize(compact ? "12px" : "14px");
      this.overlayBody.setPosition(w / 2, py + panelH * 0.54).setWordWrapWidth(panelW - 48).setFontSize(compact ? "13px" : "15px");
      const obx = w / 2;
      const oby = py + panelH - (compact ? 38 : 46);
      this.overlayBtnBg.clear();
      this.overlayBtnBg.fillStyle(15909198, 1);
      this.overlayBtnBg.fillRoundedRect(obx - 115, oby - 24, 230, 48, 10);
      this.overlayBtnBg.lineStyle(2, 16773310, 1);
      this.overlayBtnBg.strokeRoundedRect(obx - 115, oby - 24, 230, 48, 10);
      this.overlayBtnText.setPosition(obx, oby);
      this.overlayBtnZone.setPosition(obx, oby).setSize(230, 48);
      this.drawOxygenBar();
      this.drawTelemetryGauge();
    }
    drawConsoleButton(gfx, bw, bh, fill, stroke) {
      gfx.clear();
      gfx.fillStyle(fill, 1);
      gfx.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      gfx.lineStyle(1.8, stroke, 0.9);
      gfx.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    }
    onActionPress() {
      if (this.screen !== "playing") return;
      if (this.snaggedCoral) {
        this.onUntangleTap();
        return;
      }
      const target = this.findNearestInteractableArtifact();
      if (target && !target.bagAttached && target.state === "seabed") {
        target.bagAttached = true;
        target.state = "bag_attached";
        target.displacedVolM3 = 0.04;
        target.buoyantForceN = RHO_SEAWATER * target.displacedVolM3 * GRAVITY;
        target.bagSprite.setVisible(true);
        this.focusedArtifact = target;
        this.soundCtrl.play("sfx_attach", 0.65);
        this.spawnBanner(target.x, target.y - 95, "LIFT BAG ATTACHED!", "#ffe699");
        this.spawnBurstBubbles(target.x, target.y - 75, 8, 13629439);
      }
    }
    onUntangleTap() {
      if (this.screen !== "playing" || !this.snaggedCoral) return;
      this.snagProgress += 0.28;
      this.soundCtrl.play("sfx_click", 0.35, 60);
      if (this.snagProgress >= 1) {
        this.releaseSnag();
      }
    }
    releaseSnag() {
      this.snaggedCoral = null;
      this.snagProgress = 0;
      this.snagCooldown = 2.8;
      this.soundCtrl.play("sfx_untangle", 0.65);
      this.spawnBanner(this.rovX, this.rovY - 46, "TETHER FREE!", "#9ef5d8");
      this.snagAlertText.setVisible(false);
    }
    findNearestInteractableArtifact() {
      let best = null;
      let bestDist = INTERACT_RANGE;
      for (const a of this.artifacts) {
        if (a.state === "captured" || a.state === "smashed") continue;
        const d = import_phaser2.default.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
        if (d < bestDist) {
          bestDist = d;
          best = a;
        }
      }
      return best;
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.updateAmbientEffects(dt);
      if (this.screen !== "playing") {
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
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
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
    getMovementInput() {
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
      let inflate = this.uiInflateHeld || Boolean(this.keys?.E.isDown || this.keys?.SPACE.isDown || this.keys?.PLUS.isDown);
      let deflate = this.uiDeflateHeld || Boolean(this.keys?.Q.isDown || this.keys?.SHIFT.isDown || this.keys?.MINUS.isDown);
      if (typeof navigator !== "undefined" && navigator.getGamepads) {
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
    updatePlayer(dt) {
      const { ix, iy, inflate, deflate } = this.getMovementInput();
      if (this.snagCooldown > 0) this.snagCooldown = Math.max(0, this.snagCooldown - dt);
      const thrust = this.snaggedCoral ? 220 : 560;
      this.rovVx += ix * thrust * dt;
      this.rovVy += iy * thrust * dt;
      for (const cur of this.currents) {
        const c = cur.config;
        if (this.rovX >= c.x && this.rovX <= c.x + c.width && this.rovY >= c.y - c.height / 2 && this.rovY <= c.y + c.height / 2) {
          this.rovVx += c.vx * 1.65 * dt;
          this.rovVy += c.vy * 1.65 * dt;
        }
      }
      const drag = Math.exp(-3.1 * dt);
      this.rovVx *= drag;
      this.rovVy *= drag;
      this.rovX += this.rovVx * dt;
      this.rovY += this.rovVy * dt;
      if (this.snaggedCoral) {
        const dx = this.rovX - this.snaggedCoral.x;
        const dy = this.rovY - this.snaggedCoral.y;
        const dist = Math.hypot(dx, dy);
        const maxSnagLen = 96;
        if (dist > maxSnagLen && dist > 1e-3) {
          this.rovX = this.snaggedCoral.x + dx / dist * maxSnagLen;
          this.rovY = this.snaggedCoral.y + dy / dist * maxSnagLen;
          this.rovVx *= 0.45;
          this.rovVy *= 0.45;
        }
        const dir = ix > 0.45 ? 1 : ix < -0.45 ? -1 : 0;
        if (dir !== 0 && dir !== this.lastWiggleDir) {
          this.lastWiggleDir = dir;
          this.snagProgress += 0.22;
          if (this.snagProgress >= 1) {
            this.releaseSnag();
          }
        }
        this.snagAlertText.setText(
          `TETHER SNAGGED! ${Math.round(this.snagProgress * 100)}% \xB7 TAP [F] / WIGGLE`
        ).setVisible(true);
      } else {
        this.snagAlertText.setVisible(false);
        if (this.snagCooldown <= 0) {
          for (const coral of this.corals) {
            const dRov = import_phaser2.default.Math.Distance.Between(this.rovX, this.rovY, coral.x, coral.y);
            const dSeg = this.pointToSegmentDistance(
              coral.x,
              coral.y,
              this.bargeX - 40,
              this.dive.surfaceY + 12,
              this.rovX,
              this.rovY - 22
            );
            if (dRov < coral.radius * 0.62 || dSeg < coral.radius * 0.42 && this.rovY > coral.y - 25) {
              this.snaggedCoral = coral;
              this.snagProgress = 0;
              this.lastWiggleDir = 0;
              this.soundCtrl.play("sfx_snag", 0.65);
              this.cameras.main.shake(140, 4e-3);
              break;
            }
          }
        }
      }
      this.rovX = import_phaser2.default.Math.Clamp(this.rovX, 55, this.dive.worldWidth - 55);
      this.rovY = import_phaser2.default.Math.Clamp(this.rovY, this.dive.surfaceY + 28, this.dive.seabedY - 28);
      if (Math.abs(ix) > 0.1) {
        this.rovFacingRight = ix > 0;
      }
      this.rovSprite.setPosition(this.rovX, this.rovY);
      this.rovSprite.setFlipX(!this.rovFacingRight);
      const targetAngle = import_phaser2.default.Math.Clamp(
        this.rovVy * 0.055 * (this.rovFacingRight ? 1 : -1),
        -14,
        14
      );
      this.rovSprite.setAngle(import_phaser2.default.Math.Linear(this.rovSprite.angle, targetAngle, 0.14));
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
            tint: 14679039
          });
        }
      }
      const cam = this.cameras.main;
      const targetScrollX = this.rovX - cam.width / 2;
      const targetScrollY = this.rovY - cam.height / 2;
      cam.scrollX = import_phaser2.default.Math.Linear(cam.scrollX, targetScrollX, Math.min(1, dt * 4.5));
      cam.scrollY = import_phaser2.default.Math.Linear(cam.scrollY, targetScrollY, Math.min(1, dt * 4.5));
      this.oxygenRefilling = false;
      if (this.rovY < this.dive.surfaceY + 65) {
        this.oxygenRefilling = true;
      } else {
        for (const vent of this.vents) {
          if (Math.abs(this.rovX - vent.x) < 62 && this.rovY < vent.y && this.rovY > vent.y - vent.config.strength) {
            this.oxygenRefilling = true;
            break;
          }
        }
      }
      if (this.oxygenRefilling) {
        const prevO2 = this.oxygen;
        this.oxygen = Math.min(100, this.oxygen + 28 * dt);
        if (prevO2 < 99.5) {
          this.soundCtrl.play("sfx_oxygen", 0.35, 320);
        }
      } else {
        const moveFactor = speed > 40 ? 1 : 0.72;
        this.oxygen = Math.max(0, this.oxygen - this.dive.oxygenDrainRate * moveFactor * dt);
        if (this.oxygen <= 0) {
          this.lives = Math.max(0, this.lives - 1);
          this.soundCtrl.play("sfx_crash", 0.6);
          if (this.lives <= 0) {
            this.showOverlay("gameover");
          } else {
            this.rovY = this.dive.surfaceY + 75;
            this.rovX = this.bargeX;
            this.oxygen = 100;
            this.snaggedCoral = null;
            this.spawnBanner(this.rovX, this.rovY + 35, "EMERGENCY RETRIEVAL (-1 HULL)", "#ff9e8a");
          }
        }
      }
      const near = this.findNearestInteractableArtifact();
      if (near) {
        this.focusedArtifact = near;
      } else if (this.focusedArtifact && (this.focusedArtifact.state === "captured" || this.focusedArtifact.state === "smashed")) {
        this.focusedArtifact = null;
      }
      if (this.focusedArtifact && this.focusedArtifact.bagAttached && !this.snaggedCoral) {
        const dist = import_phaser2.default.Math.Distance.Between(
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
            this.soundCtrl.play("sfx_inflate", 0.4, 170);
            if (Math.random() < 0.45) {
              this.spawnBurstBubbles(this.focusedArtifact.x, this.focusedArtifact.y - 72, 1, 14285823);
            }
          } else if (deflate && !inflate) {
            this.focusedArtifact.displacedVolM3 = Math.max(
              0.02,
              this.focusedArtifact.displacedVolM3 - rateM3PerSec * 1.15 * dt
            );
            this.soundCtrl.play("sfx_deflate", 0.4, 170);
            if (Math.random() < 0.4) {
              this.spawnBurstBubbles(this.focusedArtifact.x, this.focusedArtifact.y - 95, 1, 16771509);
            }
          }
        }
      }
    }
    updateArtifacts(dt) {
      for (const a of this.artifacts) {
        if (a.state === "captured") {
          a.capturedTimer += dt;
          const hookX = this.bargeX - 115;
          const hookY = this.dive.surfaceY - 22;
          a.x = import_phaser2.default.Math.Linear(a.x, hookX, Math.min(1, dt * 6));
          a.y = import_phaser2.default.Math.Linear(a.y, hookY, Math.min(1, dt * 5));
          a.sprite.setPosition(a.x, a.y).setAlpha(Math.max(0, 1 - a.capturedTimer * 1.4));
          a.bagSprite.setVisible(false);
          a.labelText.setVisible(false);
          a.statusRing.clear();
          continue;
        }
        if (a.state === "smashed") {
          a.smashTimer += dt;
          a.sprite.setVisible(false);
          a.bagSprite.setVisible(false);
          a.labelText.setVisible(false);
          a.statusRing.clear();
          continue;
        }
        a.buoyantForceN = a.bagAttached ? RHO_SEAWATER * a.displacedVolM3 * GRAVITY : 0;
        const netForceN = a.buoyantForceN - a.weightN;
        const ratio = a.buoyantForceN / a.weightN;
        if (a.bagAttached) {
          const bagScale = import_phaser2.default.Math.Clamp(0.14 + Math.sqrt(a.displacedVolM3) * 0.42, 0.14, 0.56);
          a.bagSprite.setScale(bagScale);
          if (ratio > SAFE_MAX_RATIO) {
            a.bagSprite.setTint(16739146);
          } else if (ratio > 1.01) {
            a.bagSprite.setTint(10483648);
          } else {
            a.bagSprite.clearTint();
          }
        }
        const accelY = -(netForceN / a.config.massKg) * 44;
        if (a.y >= this.dive.seabedY + 3 && accelY >= 0) {
          a.y = this.dive.seabedY + 4;
          a.vy = 0;
          a.vx *= Math.exp(-5 * dt);
          a.state = a.bagAttached ? "bag_attached" : "seabed";
        } else {
          a.state = "rising";
          a.vy += accelY * dt;
          const dragForce = a.vy * Math.abs(a.vy) * 42e-4 + a.vy * 0.65;
          a.vy -= dragForce * dt;
          for (const cur of this.currents) {
            const c = cur.config;
            if (a.x >= c.x && a.x <= c.x + c.width && a.y - 30 >= c.y - c.height / 2 && a.y - 30 <= c.y + c.height / 2) {
              a.vx += c.vx * 0.65 * dt;
            }
          }
          a.vx *= Math.exp(-2.2 * dt);
          a.x = import_phaser2.default.Math.Clamp(a.x + a.vx * dt, 90, this.dive.worldWidth - 90);
          a.y += a.vy * dt;
          if (a.y > this.dive.seabedY + 4) {
            a.y = this.dive.seabedY + 4;
            a.vy = 0;
          }
          if (a.vy < -25 && Math.random() < (ratio > SAFE_MAX_RATIO ? 0.65 : 0.25)) {
            this.spawnBurstBubbles(a.x, a.y - 70, 1, ratio > SAFE_MAX_RATIO ? 16766374 : 13366783);
          }
        }
        if (a.y - 55 <= this.dive.surfaceY + 26) {
          const impactSpeed = Math.abs(a.vy);
          if (impactSpeed > SAFE_IMPACT_SPEED || ratio > SAFE_MAX_RATIO + 0.06) {
            this.handleArtifactSmash(a);
          } else {
            this.handleArtifactCapture(a, impactSpeed);
          }
          continue;
        }
        a.wobblePhase += dt * (a.state === "rising" ? 3.5 : 1.2);
        const tilt = a.state === "rising" ? Math.sin(a.wobblePhase) * 4 + a.vx * 0.04 : 0;
        a.sprite.setPosition(a.x, a.y).setAngle(tilt);
        const bagOffsetY = a.config.kind === "statue" ? 98 : 82;
        a.bagSprite.setPosition(a.x, a.y - bagOffsetY).setAngle(tilt * 0.6);
        if (a.bagAttached) {
          const fbRound = Math.round(a.buoyantForceN);
          a.labelText.setPosition(a.x, a.y + 10).setText(`F_b ${fbRound}N / W ${a.weightN}N`);
        } else {
          a.labelText.setPosition(a.x, a.y + 10).setText(`${a.config.massKg}kg \xB7 ${a.weightN}N`);
        }
        a.statusRing.clear();
        const nearDist = import_phaser2.default.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
        if (nearDist < INTERACT_RANGE) {
          const ringColor = !a.bagAttached ? 16769154 : ratio > SAFE_MAX_RATIO ? 16735821 : ratio > 1.01 ? 6942894 : 6609136;
          a.statusRing.lineStyle(2.5, ringColor, 0.78);
          a.statusRing.strokeCircle(a.x, a.y - 42, 54 + Math.sin(this.elapsed * 5) * 3);
        }
      }
    }
    handleArtifactCapture(a, impactSpeed) {
      a.state = "captured";
      a.capturedTimer = 0;
      this.craneClaspFlash = 0.6;
      const precisionBonus = impactSpeed < 95 ? 100 : 40;
      const totalPts = a.config.points + precisionBonus;
      this.score += totalPts;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveHighScore(this.highScore);
      }
      this.soundCtrl.play("sfx_deliver", 0.75);
      this.spawnBanner(
        a.x,
        this.dive.surfaceY + 42,
        `CLASP! +${totalPts} (${a.config.name})`,
        "#ffe88a"
      );
      for (let i = 0; i < 3; i++) {
        this.ripples.push({
          x: a.x,
          y: this.dive.surfaceY + 4,
          rx: 18 + i * 16,
          ry: 5 + i * 3,
          alpha: 0.95 - i * 0.2,
          life: 0,
          maxLife: 1.45 + i * 0.25
        });
      }
      this.spawnBurstBubbles(a.x, this.dive.surfaceY + 14, 18, 16773288);
    }
    handleArtifactSmash(a) {
      a.state = "smashed";
      a.smashTimer = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.soundCtrl.play("sfx_crash", 0.8);
      this.cameras.main.shake(260, 0.011);
      this.bargeSprite.setTint(16732736).setTintMode(import_phaser2.default.TintModes.FILL);
      this.time.delayedCall(140, () => {
        this.bargeSprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
      });
      this.spawnBanner(
        a.x,
        this.dive.surfaceY + 48,
        "OVER-INFLATED! SMASHED BARGE HULL!",
        "#ff7a6b"
      );
      for (let i = 0; i < 12; i++) {
        const spr = this.add.image(a.x, this.dive.surfaceY + 20, "tex_debris").setDepth(25).setScale(0.7 + Math.random() * 0.7);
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
          sprite: spr
        });
      }
      this.spawnBurstBubbles(a.x, this.dive.surfaceY + 22, 22, 16762536);
      if (this.lives <= 0) {
        this.time.delayedCall(750, () => {
          if (this.screen === "playing") {
            this.showOverlay("gameover");
          }
        });
      }
    }
    updateBarge(dt) {
      const rising = this.artifacts.find((a) => a.state === "rising");
      if (rising) {
        this.bargeTargetX = import_phaser2.default.Math.Clamp(rising.x + 115, 220, this.dive.worldWidth - 220);
      } else {
        this.bargeTargetX = import_phaser2.default.Math.Clamp(this.rovX + 90, 220, this.dive.worldWidth - 220);
      }
      const maxBargeSpeed = rising ? 210 : 120;
      const dx = this.bargeTargetX - this.bargeX;
      const step = import_phaser2.default.Math.Clamp(dx, -maxBargeSpeed * dt, maxBargeSpeed * dt);
      this.bargeX += step;
      const bob = Math.sin(this.elapsed * 1.9) * 3.2;
      const rock = Math.sin(this.elapsed * 1.35) * 1.4;
      this.bargeSprite.setPosition(this.bargeX, this.dive.surfaceY + bob).setAngle(rock);
      if (this.craneClaspFlash > 0) {
        this.craneClaspFlash = Math.max(0, this.craneClaspFlash - dt);
      }
    }
    updateVents(dt) {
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
            tint: Math.random() < 0.35 ? 16765578 : 10287103
          });
        }
      }
    }
    updateCurrents(dt) {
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
    updateAmbientEffects(dt) {
      for (let i = this.bubbles.length - 1; i >= 0; i--) {
        const b = this.bubbles[i];
        b.life += dt;
        b.x += (b.vx + Math.sin(this.elapsed * 4 + i) * 7) * dt;
        b.y += b.vy * dt;
        if (b.life >= b.maxLife || b.y <= this.dive.surfaceY + 4) {
          this.bubbles.splice(i, 1);
        }
      }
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
          tint: 12514815
        });
      }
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
    updateDebrisAndBanners(dt) {
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const d = this.debris[i];
        d.life += dt;
        d.vy += 120 * dt;
        d.vx *= Math.exp(-1.5 * dt);
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.rot += d.vrot * dt;
        d.sprite.setPosition(d.x, d.y).setRotation(d.rot).setAlpha(Math.max(0, 1 - d.life / d.maxLife));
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
    renderWorldGraphics() {
      this.sunbeamGfx.clear();
      const beamCount = 5;
      for (let i = 0; i < beamCount; i++) {
        const bx = 220 + i * 360 + Math.sin(this.elapsed * 0.35 + i) * 38;
        const topW = 55 + i % 2 * 25;
        const botW = topW * 3.1;
        const alpha = 0.055 + Math.sin(this.elapsed * 0.7 + i * 1.4) * 0.02;
        this.sunbeamGfx.fillStyle(16774338, alpha);
        this.sunbeamGfx.beginPath();
        this.sunbeamGfx.moveTo(bx - topW / 2, this.dive.surfaceY - 10);
        this.sunbeamGfx.lineTo(bx + topW / 2, this.dive.surfaceY - 10);
        this.sunbeamGfx.lineTo(bx + 150 + botW / 2, this.dive.seabedY);
        this.sunbeamGfx.lineTo(bx + 150 - botW / 2, this.dive.seabedY);
        this.sunbeamGfx.closePath();
        this.sunbeamGfx.fillPath();
      }
      this.currentGfx.clear();
      for (const cur of this.currents) {
        const c = cur.config;
        const dir = c.vx >= 0 ? 1 : -1;
        this.currentGfx.fillStyle(3856104, 0.08);
        this.currentGfx.fillRoundedRect(c.x, c.y - c.height / 2, c.width, c.height, 24);
        for (const p of cur.particles) {
          const px = c.x + p.x;
          const py = c.y + p.y + Math.sin(cur.phase + p.x * 0.02) * 7;
          this.currentGfx.lineStyle(2.2, 10287103, p.alpha * 0.65);
          this.currentGfx.beginPath();
          this.currentGfx.moveTo(px, py);
          this.currentGfx.lineTo(px + dir * p.len, py);
          this.currentGfx.lineTo(px + dir * (p.len - 6), py - 4);
          this.currentGfx.moveTo(px + dir * p.len, py);
          this.currentGfx.lineTo(px + dir * (p.len - 6), py + 4);
          this.currentGfx.strokePath();
        }
      }
      this.beamGfx.clear();
      const dirSign = this.rovFacingRight ? 1 : -1;
      const lampX = this.rovX + dirSign * 30;
      const lampY = this.rovY - 12;
      this.beamGfx.fillStyle(16774328, 0.14);
      this.beamGfx.beginPath();
      this.beamGfx.moveTo(lampX, lampY);
      this.beamGfx.lineTo(lampX + dirSign * 195, lampY - 48);
      this.beamGfx.lineTo(lampX + dirSign * 195, lampY + 62);
      this.beamGfx.closePath();
      this.beamGfx.fillPath();
      if (this.oxygenRefilling) {
        this.beamGfx.lineStyle(3, 8452607, 0.55 + Math.sin(this.elapsed * 8) * 0.25);
        this.beamGfx.strokeCircle(this.rovX, this.rovY, 44);
      }
      this.tetherGfx.clear();
      const winchX = this.bargeX - 40;
      const winchY = this.dive.surfaceY + 12;
      const rovTopX = this.rovX;
      const rovTopY = this.rovY - 24;
      if (this.snaggedCoral) {
        this.tetherGfx.lineStyle(2.6, 16743275, 0.92);
        this.tetherGfx.beginPath();
        this.tetherGfx.moveTo(winchX, winchY);
        this.tetherGfx.lineTo(this.snaggedCoral.x, this.snaggedCoral.y);
        this.tetherGfx.lineTo(rovTopX, rovTopY);
        this.tetherGfx.strokePath();
        this.tetherGfx.lineStyle(3, 16732754, 0.85);
        this.tetherGfx.strokeCircle(
          this.snaggedCoral.x,
          this.snaggedCoral.y,
          18 + Math.sin(this.elapsed * 12) * 4
        );
      } else {
        this.tetherGfx.lineStyle(2.2, 14209464, 0.68);
        const midX = (winchX + rovTopX) / 2 - 25 * Math.sin(this.elapsed * 1.1);
        const midY = (winchY + rovTopY) / 2 + 34;
        const curve = new import_phaser2.default.Curves.QuadraticBezier(
          new import_phaser2.default.Math.Vector2(winchX, winchY),
          new import_phaser2.default.Math.Vector2(midX, midY),
          new import_phaser2.default.Math.Vector2(rovTopX, rovTopY)
        );
        curve.draw(this.tetherGfx, 20);
      }
      const hookX = this.bargeX - 115;
      const hookY = this.dive.surfaceY + 20;
      if (this.craneClaspFlash > 0) {
        this.tetherGfx.lineStyle(4, 16770168, this.craneClaspFlash);
        this.tetherGfx.strokeCircle(hookX, hookY, 34 + (0.6 - this.craneClaspFlash) * 40);
      }
      this.bubbleGfx.clear();
      for (const b of this.bubbles) {
        const fade = 1 - b.life / b.maxLife;
        this.bubbleGfx.fillStyle(b.tint, b.alpha * fade * 0.45);
        this.bubbleGfx.fillCircle(b.x, b.y, b.radius);
        this.bubbleGfx.lineStyle(1, 16777215, b.alpha * fade * 0.8);
        this.bubbleGfx.strokeCircle(b.x, b.y, b.radius);
      }
      this.surfaceGfx.clear();
      this.surfaceGfx.lineStyle(3.5, 10287103, 0.72);
      this.surfaceGfx.beginPath();
      for (let x = 0; x <= this.dive.worldWidth; x += 36) {
        const wy = this.dive.surfaceY + Math.sin(x * 0.025 + this.elapsed * 2.4) * 3.5;
        if (x === 0) this.surfaceGfx.moveTo(x, wy);
        else this.surfaceGfx.lineTo(x, wy);
      }
      this.surfaceGfx.strokePath();
      this.rippleGfx.clear();
      for (const r of this.ripples) {
        this.rippleGfx.lineStyle(3, 16769385, r.alpha);
        this.rippleGfx.strokeEllipse(r.x, r.y, r.rx * 2, r.ry * 2);
      }
    }
    drawOxygenBar() {
      const compact = this.scale.width < 760 || this.scale.height < 480;
      const safeM = compact ? 12 : 18;
      const barX = safeM + 12;
      const barY = safeM + (compact ? 25 : 28);
      const barW = compact ? 182 : 214;
      const barH = 10;
      this.oxygenBarGfx.clear();
      this.oxygenBarGfx.fillStyle(734538, 1);
      this.oxygenBarGfx.fillRoundedRect(barX, barY, barW, barH, 5);
      const frac = import_phaser2.default.Math.Clamp(this.oxygen / 100, 0, 1);
      const col = this.oxygenRefilling ? 8323028 : frac > 0.35 ? 4577781 : frac > 0.18 ? 16758605 : 16732754;
      this.oxygenBarGfx.fillStyle(col, 1);
      this.oxygenBarGfx.fillRoundedRect(barX, barY, Math.max(4, barW * frac), barH, 5);
    }
    drawTelemetryGauge() {
      const compact = this.scale.width < 760 || this.scale.height < 480;
      const safeM = compact ? 12 : 18;
      const conW = Math.min(this.scale.width - safeM * 2, compact ? 580 : 680);
      const gaugeX = 14;
      const gaugeY = compact ? 64 : 72;
      const gaugeW = Math.max(120, conW - (compact ? 248 : 268));
      const gaugeH = 16;
      this.gaugeGfx.clear();
      this.gaugeGfx.fillStyle(667202, 1);
      this.gaugeGfx.fillRoundedRect(gaugeX, gaugeY, gaugeW, gaugeH, 6);
      const stuckW = gaugeW * 0.5;
      const safeW = gaugeW * 0.19;
      const dangerW = gaugeW - stuckW - safeW;
      this.gaugeGfx.fillStyle(2059916, 0.55);
      this.gaugeGfx.fillRoundedRect(gaugeX, gaugeY, stuckW, gaugeH, { tl: 6, bl: 6, tr: 0, br: 0 });
      this.gaugeGfx.fillStyle(3066993, 0.65);
      this.gaugeGfx.fillRect(gaugeX + stuckW, gaugeY, safeW, gaugeH);
      this.gaugeGfx.fillStyle(15158332, 0.65);
      this.gaugeGfx.fillRoundedRect(gaugeX + stuckW + safeW, gaugeY, dangerW, gaugeH, {
        tl: 0,
        bl: 0,
        tr: 6,
        br: 6
      });
      this.gaugeGfx.lineStyle(2, 16777215, 0.9);
      this.gaugeGfx.beginPath();
      this.gaugeGfx.moveTo(gaugeX + stuckW, gaugeY - 2);
      this.gaugeGfx.lineTo(gaugeX + stuckW, gaugeY + gaugeH + 2);
      this.gaugeGfx.strokePath();
      const a = this.focusedArtifact;
      if (a && a.bagAttached && a.state !== "captured" && a.state !== "smashed") {
        const ratio = import_phaser2.default.Math.Clamp(a.buoyantForceN / a.weightN, 0, 2);
        const nx = gaugeX + ratio / 2 * gaugeW;
        this.gaugeGfx.fillStyle(16770431, 1);
        this.gaugeGfx.fillRoundedRect(nx - 3, gaugeY - 4, 6, gaugeH + 8, 3);
      }
    }
    updateHudTexts() {
      const o2Pct = Math.round(this.oxygen);
      this.oxygenText.setText(this.oxygenRefilling ? `O\u2082 ${o2Pct}% \u25B2` : `O\u2082 ${o2Pct}%`);
      this.livesText.setText(`HULL ${"\u2665".repeat(this.lives)}${"\u2661".repeat(Math.max(0, 3 - this.lives))}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      const recovered = this.artifacts.filter((a2) => a2.state === "captured").length;
      this.salvageCountText.setText(`SALVAGED ${recovered}/${this.artifacts.length}`);
      this.drawOxygenBar();
      const a = this.focusedArtifact;
      if (this.snaggedCoral) {
        this.btnAttachContainer.setVisible(false);
        this.btnDeflateContainer.setVisible(false);
        this.btnInflateContainer.setVisible(false);
        this.btnUntangleContainer.setVisible(true);
      } else if (a && a.state !== "captured" && a.state !== "smashed") {
        const dist = import_phaser2.default.Math.Distance.Between(this.rovX, this.rovY, a.x, a.y - 35);
        const inRange = dist <= INTERACT_RANGE * 1.45;
        this.btnUntangleContainer.setVisible(false);
        this.btnAttachContainer.setVisible(!a.bagAttached && inRange);
        this.btnDeflateContainer.setVisible(a.bagAttached && inRange);
        this.btnInflateContainer.setVisible(a.bagAttached && inRange);
        this.consoleTitleText.setText(`${a.config.name.toUpperCase()} \xB7 ${a.config.massKg} kg`);
        const fb = Math.round(a.buoyantForceN);
        const volL = Math.round(a.displacedVolM3 * 1e3);
        this.consoleValuesText.setText(
          `W ${a.weightN}N \xB7 F_b ${fb}N \xB7 V ${a.displacedVolM3.toFixed(2)}m\xB3 (${volL}L)`
        );
        const ratio = a.buoyantForceN / a.weightN;
        if (!a.bagAttached) {
          this.consoleStatusText.setText("NO BAG").setColor("#ffe39b");
        } else if (ratio <= 1.01) {
          this.consoleStatusText.setText("STUCK (F_b < W)").setColor("#80d8ff");
        } else if (ratio <= SAFE_MAX_RATIO) {
          this.consoleStatusText.setText("SAFE LIFT!").setColor("#69f0ae");
        } else {
          this.consoleStatusText.setText("OVER-BUOYANT!").setColor("#ff6e61");
        }
      } else {
        this.btnAttachContainer.setVisible(false);
        this.btnDeflateContainer.setVisible(false);
        this.btnInflateContainer.setVisible(false);
        this.btnUntangleContainer.setVisible(false);
        this.consoleTitleText.setText("ARCHIMEDES BUOYANCY TELEMETRY");
        this.consoleValuesText.setText("Pilot ROV near a seabed artifact to scan & attach lift bag");
        this.consoleStatusText.setText("SCANNING").setColor("#a3f7d4");
      }
      this.drawTelemetryGauge();
    }
    checkDiveCompletion() {
      const remaining = this.artifacts.filter(
        (a) => a.state !== "captured" && a.state !== "smashed"
      ).length;
      if (remaining === 0 && this.lives > 0) {
        if (this.diveIndex + 1 < DIVES.length) {
          this.showOverlay("dive_clear");
        } else {
          this.showOverlay("victory");
        }
      }
    }
    spawnBurstBubbles(x, y, count, tint) {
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
          tint
        });
      }
    }
    spawnBanner(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color,
        stroke: "#041d2c",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      if (this.uiCamera) this.uiCamera.ignore(txt);
      this.banners.push({
        text: txt,
        vy: -38,
        life: 0,
        maxLife: 1.55
      });
    }
    pointToSegmentDistance(px, py, ax, ay, bx, by) {
      const abx = bx - ax;
      const aby = by - ay;
      const lenSq = abx * abx + aby * aby;
      if (lenSq < 1e-6) return Math.hypot(px - ax, py - ay);
      const t = import_phaser2.default.Math.Clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
      return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
    }
    getSnapshot() {
      const recovered = this.artifacts.filter((a) => a.state === "captured").length;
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
          nearArtifactId: this.focusedArtifact?.config.id ?? null
        }
      };
    }
    setPaused(p) {
      this.paused = p;
    }
    syncWindowHandle() {
      if (window.game) {
        window.game.state = this.getSnapshot();
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      backgroundColor: "#06283d",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          const canvas = game.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, GameScene]
    };
    const phaserGame = new import_phaser3.default.Game(config);
    const getGameScene = () => {
      try {
        return phaserGame.scene.getScene("GameScene");
      } catch {
        return null;
      }
    };
    window.game = {
      state: {
        screen: "title",
        score: 0,
        highScore: 0,
        lives: 3,
        dive: 1,
        recoveredCount: 0,
        totalArtifacts: 3,
        player: {
          x: 520,
          y: 360,
          vx: 0,
          vy: 0,
          oxygen: 100,
          snagged: false,
          nearArtifactId: null
        }
      },
      sim(seconds) {
        const scene = getGameScene();
        if (!scene) return;
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        window.game.state = scene.getSnapshot();
      },
      pause() {
        getGameScene()?.setPaused(true);
      },
      resume() {
        getGameScene()?.setPaused(false);
      },
      startGame() {
        getGameScene()?.startGameFromHandle();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWRzZUdycy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTIwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBjb250aW51ZSBpZiBmb250IEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYyODNkJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtCb290U2NlbmUsIEdhbWVTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIGNvbnN0IGdldEdhbWVTY2VuZSA9ICgpOiBHYW1lU2NlbmUgfCBudWxsID0+IHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IG51bGw7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgaGlnaFNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBkaXZlOiAxLFxuICAgICAgcmVjb3ZlcmVkQ291bnQ6IDAsXG4gICAgICB0b3RhbEFydGlmYWN0czogMyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiA1MjAsXG4gICAgICAgIHk6IDM2MCxcbiAgICAgICAgdng6IDAsXG4gICAgICAgIHZ5OiAwLFxuICAgICAgICBveHlnZW46IDEwMCxcbiAgICAgICAgc25hZ2dlZDogZmFsc2UsXG4gICAgICAgIG5lYXJBcnRpZmFjdElkOiBudWxsLFxuICAgICAgfSxcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgIGNvbnN0IHNjZW5lID0gZ2V0R2FtZVNjZW5lKCk7XG4gICAgICBpZiAoIXNjZW5lKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICB3aW5kb3cuZ2FtZSEuc3RhdGUgPSBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBnZXRHYW1lU2NlbmUoKT8uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgZ2V0R2FtZVNjZW5lKCk/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBnZXRHYW1lU2NlbmUoKT8uc3RhcnRHYW1lRnJvbUhhbmRsZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMDYyODNkJyk7XG4gICAgY29uc3QgbG9hZGluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLyAyLCAnUHJlcGFyaW5nIFNhbHZhZ2UgUk9WLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNhOGU2ZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfb2NlYW4nLCAnYXNzZXRzL2JnX29jZWFuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfY29yYWxfbGF5ZXInLCAnYXNzZXRzL2JnX2NvcmFsX2xheWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm92JywgJ2Fzc2V0cy9zcHJpdGVzL3Jvdi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcmdlJywgJ2Fzc2V0cy9zcHJpdGVzL2JhcmdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJ0aWZhY3RfYW1waG9yYScsICdhc3NldHMvc3ByaXRlcy9hcnRpZmFjdF9hbXBob3JhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJ0aWZhY3RfY2hlc3QnLCAnYXNzZXRzL3Nwcml0ZXMvYXJ0aWZhY3RfY2hlc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcnRpZmFjdF9zdGF0dWUnLCAnYXNzZXRzL3Nwcml0ZXMvYXJ0aWZhY3Rfc3RhdHVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGlmdF9iYWcnLCAnYXNzZXRzL3Nwcml0ZXMvbGlmdF9iYWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aGVybWFsX3ZlbnQnLCAnYXNzZXRzL3Nwcml0ZXMvdGhlcm1hbF92ZW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29yYWxfc25hZycsICdhc3NldHMvc3ByaXRlcy9jb3JhbF9zbmFnLnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fdW5kZXJ3YXRlcicsICdhc3NldHMvYXVkaW8vYmdtX3VuZGVyd2F0ZXIubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYXR0YWNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfYXR0YWNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2luZmxhdGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9pbmZsYXRlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2RlZmxhdGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9kZWZsYXRlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2RlbGl2ZXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9kZWxpdmVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NyYXNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfY3Jhc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc25hZycsICdhc3NldHMvYXVkaW8vc2Z4X3NuYWcud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdW50YW5nbGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF91bnRhbmdsZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9veHlnZW4nLCAnYXNzZXRzL2F1ZGlvL3NmeF9veHlnZW4ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxvYWRpbmdUZXh0LmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVByb2NlZHVyYWxUZXh0dXJlcygpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQcm9jZWR1cmFsVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndGV4X2J1YmJsZScpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygndGV4X2J1YmJsZScsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTEsIDExLCAyLCAxNiwgMTYsIDE0KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMTgwLCAyNDUsIDI1NSwgMC40NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44NSwgJ3JnYmEoMTEwLCAyMjUsIDI0NSwgMC4yNSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMTEwLCAyMjUsIDI0NSwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygxNiwgMTYsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIyNSwgMjUyLCAyNTUsIDAuNzUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDE2LCAxNiwgMTIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygndGV4X2dsb3cnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3RleF9nbG93JywgNjQsIDY0KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgzMiwgMzIsIDIsIDMyLCAzMiwgMzApO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI0NSwgMTk1LCAwLjkpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNCwgJ3JnYmEoMjU1LCAyMTAsIDEyMCwgMC4zNSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMTAsIDEyMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA2NCwgNjQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3RleF9kZWJyaXMnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3RleF9kZWJyaXMnLCAxNiwgMTYpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlNmMyOGInO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMiwgNik7XG4gICAgICAgIGN0eC5saW5lVG8oMTMsIDIpO1xuICAgICAgICBjdHgubGluZVRvKDE0LCAxMik7XG4gICAgICAgIGN0eC5saW5lVG8oNCwgMTQpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQXJ0aWZhY3RDb25maWcsXG4gIEFydGlmYWN0U3RhdGUsXG4gIENvcmFsQ29uZmlnLFxuICBDdXJyZW50Q29uZmlnLFxuICBEaXZlQ29uZmlnLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR1JBVklUWSxcbiAgUkhPX1NFQVdBVEVSLFxuICBWZW50Q29uZmlnLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBESVZFUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBTb3VuZENvbnRyb2xsZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkSGlnaFNjb3JlLCBzYXZlSGlnaFNjb3JlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5pbnRlcmZhY2UgQXJ0aWZhY3RSdW50aW1lIHtcbiAgY29uZmlnOiBBcnRpZmFjdENvbmZpZztcbiAgc3RhdGU6IEFydGlmYWN0U3RhdGU7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICB3ZWlnaHROOiBudW1iZXI7XG4gIGRpc3BsYWNlZFZvbE0zOiBudW1iZXI7XG4gIGJ1b3lhbnRGb3JjZU46IG51bWJlcjtcbiAgYmFnQXR0YWNoZWQ6IGJvb2xlYW47XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYWdTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdHVzUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBjYXB0dXJlZFRpbWVyOiBudW1iZXI7XG4gIHNtYXNoVGltZXI6IG51bWJlcjtcbiAgd29iYmxlUGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFZlbnRSdW50aW1lIHtcbiAgY29uZmlnOiBWZW50Q29uZmlnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJ1YmJsZVRpbWVyOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDb3JhbFJ1bnRpbWUge1xuICBjb25maWc6IENvcmFsQ29uZmlnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgQ3VycmVudFJ1bnRpbWUge1xuICBjb25maWc6IEN1cnJlbnRDb25maWc7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHBhcnRpY2xlczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbGVuOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfT47XG59XG5cbmludGVyZmFjZSBCdWJibGVQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHRpbnQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEdvbGRlblJpcHBsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByeDogbnVtYmVyO1xuICByeTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERlYnJpc0NodW5rIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xuICB2cm90OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nQmFubmVyIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5jb25zdCBTQUZFX01BWF9SQVRJTyA9IDEuMzg7XG5jb25zdCBTQUZFX0lNUEFDVF9TUEVFRCA9IDE0ODsgLy8gcHgvcyBcdTIwMTQgZXhjZWVkaW5nIHRoaXMgc21hc2hlcyB0aGUgYmFyZ2UgaHVsbCFcbmNvbnN0IElOVEVSQUNUX1JBTkdFID0gMTM1O1xuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzb3VuZEN0cmwhOiBTb3VuZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgdWlDYW1lcmEhOiBQaGFzZXIuQ2FtZXJhcy5TY2VuZTJELkNhbWVyYTtcbiAgcHJpdmF0ZSBvdmVybGF5T3BlblRpbWUgPSAwO1xuXG4gIC8vIEdhbWUgcHJvZ3Jlc3Npb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGRpdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgZGl2ZSE6IERpdmVDb25maWc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEJhY2tncm91bmQgJiBlbnZpcm9ubWVudFxuICBwcml2YXRlIGJnT2NlYW4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZ0NvcmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3VuYmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWFiZWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3VycmVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdXJmYWNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRldGhlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJ1YmJsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaXBwbGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQmFyZ2UgJiBDcmFuZVxuICBwcml2YXRlIGJhcmdlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhcmdlWCA9IDY0MDtcbiAgcHJpdmF0ZSBiYXJnZVRhcmdldFggPSA2NDA7XG4gIHByaXZhdGUgY3JhbmVDbGFzcEZsYXNoID0gMDtcblxuICAvLyBST1YgUGxheWVyXG4gIHByaXZhdGUgcm92U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJvdlggPSA1NjA7XG4gIHByaXZhdGUgcm92WSA9IDM2MDtcbiAgcHJpdmF0ZSByb3ZWeCA9IDA7XG4gIHByaXZhdGUgcm92VnkgPSAwO1xuICBwcml2YXRlIHJvdkZhY2luZ1JpZ2h0ID0gdHJ1ZTtcbiAgcHJpdmF0ZSBveHlnZW4gPSAxMDA7XG4gIHByaXZhdGUgb3h5Z2VuUmVmaWxsaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgc25hZ2dlZENvcmFsOiBDb3JhbFJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbmFnUHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIHNuYWdDb29sZG93biA9IDA7XG4gIHByaXZhdGUgbGFzdFdpZ2dsZURpciA9IDA7XG4gIHByaXZhdGUgdGhydXN0ZXJCdWJibGVUaW1lciA9IDA7XG5cbiAgLy8gV29ybGQgZW50aXRpZXNcbiAgcHJpdmF0ZSBhcnRpZmFjdHM6IEFydGlmYWN0UnVudGltZVtdID0gW107XG4gIHByaXZhdGUgdmVudHM6IFZlbnRSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBjb3JhbHM6IENvcmFsUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgY3VycmVudHM6IEN1cnJlbnRSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBidWJibGVzOiBCdWJibGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmlwcGxlczogR29sZGVuUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBkZWJyaXM6IERlYnJpc0NodW5rW10gPSBbXTtcbiAgcHJpdmF0ZSBiYW5uZXJzOiBGbG9hdGluZ0Jhbm5lcltdID0gW107XG5cbiAgLy8gSW5wdXRcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICBXOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBEOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBGOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFNQQUNFOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFBMVVM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTUlOVVM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgU0hJRlQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRU5URVI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgdG91Y2hNb3ZlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgdG91Y2hQb2ludGVySWQgPSAtMTtcbiAgcHJpdmF0ZSB0b3VjaE9yaWdpblggPSAwO1xuICBwcml2YXRlIHRvdWNoT3JpZ2luWSA9IDA7XG4gIHByaXZhdGUgdG91Y2hEaXJYID0gMDtcbiAgcHJpdmF0ZSB0b3VjaERpclkgPSAwO1xuICBwcml2YXRlIHVpSW5mbGF0ZUhlbGQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1aURlZmxhdGVIZWxkID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBGb2N1c2VkIGFydGlmYWN0IGZvciB0ZWxlbWV0cnlcbiAgcHJpdmF0ZSBmb2N1c2VkQXJ0aWZhY3Q6IEFydGlmYWN0UnVudGltZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEhVRCAoc2Nyb2xsRmFjdG9yIDApXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3BMZWZ0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3h5Z2VuQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG94eWdlblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHRvcFJpZ2h0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGl2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzYWx2YWdlQ291bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUhpdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBCb3R0b20gQXJjaGltZWRlcyBUZWxlbWV0cnkgQ29uc29sZVxuICBwcml2YXRlIGNvbnNvbGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvbnNvbGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb25zb2xlVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29uc29sZUZvcm11bGFUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29uc29sZVZhbHVlc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb25zb2xlU3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdhdWdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIEludGVyYWN0aXZlIGNvbnNvbGUgYnV0dG9uc1xuICBwcml2YXRlIGJ0bkF0dGFjaENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYnRuQXR0YWNoQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnRuQXR0YWNoVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJ0bkF0dGFjaFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGJ0bkRlZmxhdGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJ0bkRlZmxhdGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBidG5EZWZsYXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJ0bkRlZmxhdGVab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSBidG5JbmZsYXRlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidG5JbmZsYXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnRuSW5mbGF0ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBidG5JbmZsYXRlWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgYnRuVW50YW5nbGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJ0blVudGFuZ2xlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnRuVW50YW5nbGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnRuVW50YW5nbGVab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gU25hZyBhbGVydCBiYW5uZXJcbiAgcHJpdmF0ZSBzbmFnQWxlcnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheSAoVGl0bGUgLyBEaXZlIENsZWFyIC8gVmljdG9yeSAvIEdhbWUgT3ZlcilcbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlcmxheVBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlTdWJ0aXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuZGl2ZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5veHlnZW4gPSAxMDA7XG4gICAgdGhpcy5veHlnZW5SZWZpbGxpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNuYWdnZWRDb3JhbCA9IG51bGw7XG4gICAgdGhpcy5zbmFnUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc25hZ0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLnJvdkZhY2luZ1JpZ2h0ID0gdHJ1ZTtcbiAgICB0aGlzLnRocnVzdGVyQnViYmxlVGltZXIgPSAwO1xuICAgIHRoaXMubGFzdFdpZ2dsZURpciA9IDA7XG4gICAgdGhpcy5vdmVybGF5T3BlblRpbWUgPSAwO1xuICAgIHRoaXMuY3JhbmVDbGFzcEZsYXNoID0gMDtcbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuZm9jdXNlZEFydGlmYWN0ID0gbnVsbDtcbiAgICB0aGlzLnVpSW5mbGF0ZUhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLnVpRGVmbGF0ZUhlbGQgPSBmYWxzZTtcbiAgICB0aGlzLnRvdWNoTW92ZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYXJ0aWZhY3RzID0gW107XG4gICAgdGhpcy52ZW50cyA9IFtdO1xuICAgIHRoaXMuY29yYWxzID0gW107XG4gICAgdGhpcy5jdXJyZW50cyA9IFtdO1xuICAgIHRoaXMuYnViYmxlcyA9IFtdO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgdGhpcy5iYW5uZXJzID0gW107XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPT09IHRydWU7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZEN0cmwgPSBuZXcgU291bmRDb250cm9sbGVyKHRoaXMpO1xuICAgIHZvaWQgbG9hZEhpZ2hTY29yZSgpLnRoZW4oKGhzKSA9PiB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCBocyk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY3JlYXRlRW52aXJvbm1lbnRMYXllcnMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlT3ZlcmxheSgpO1xuXG4gICAgLy8gRGVkaWNhdGVkIDE6MSBVSSBjYW1lcmEgc28gSFVEICYgb3ZlcmxheXMgYXJlIGFsd2F5cyBzaGFycCBzY3JlZW4tc3BhY2UgcGl4ZWxzXG4gICAgdGhpcy51aUNhbWVyYSA9IHRoaXMuY2FtZXJhcy5hZGQoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IHVpT2JqZWN0cyA9IFt0aGlzLmh1ZENvbnRhaW5lciwgdGhpcy5jb25zb2xlQ29udGFpbmVyLCB0aGlzLm92ZXJsYXlDb250YWluZXJdO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmlnbm9yZSh1aU9iamVjdHMpO1xuICAgIHRoaXMudWlDYW1lcmEuaWdub3JlKFxuICAgICAgdGhpcy5jaGlsZHJlbi5saXN0LmZpbHRlcigob2JqKSA9PiAhdWlPYmplY3RzLmluY2x1ZGVzKG9iaiBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyKSlcbiAgICApO1xuXG4gICAgdGhpcy5sb2FkRGl2ZSgwLCBmYWxzZSk7XG4gICAgdGhpcy5zaG93T3ZlcmxheSgndGl0bGUnKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5zb3VuZEN0cmw/LmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVpQ2FtZXJhKSB7XG4gICAgICB0aGlzLnVpQ2FtZXJhLnNldFNpemUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfVxuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbnZpcm9ubWVudExheWVycygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBSZXBlYXRpbmcgb2NlYW4gYmFja2Ryb3BcbiAgICB0aGlzLmJnT2NlYW4gPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgTWF0aC5tYXgoMjQwMCwgdyksIDExNTAsICdiZ19vY2VhbicpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDAuMzUsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBBbmltYXRlZCBzdW5iZWFtcyBvdmVyIG9jZWFuXG4gICAgdGhpcy5zdW5iZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKS5zZXRTY3JvbGxGYWN0b3IoMC40NSwgMC44NSk7XG5cbiAgICAvLyBNaWQtZ3JvdW5kIGNvcmFsIHNpbGhvdWV0dGUgcGFyYWxsYXhcbiAgICB0aGlzLmJnQ29yYWwgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgTWF0aC5tYXgoMjQwMCwgdyksIDU2MCwgJ2JnX2NvcmFsX2xheWVyJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMC42NSwgMSlcbiAgICAgIC5zZXRBbHBoYSgwLjg4KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gU2VhYmVkIGZsb29yIGNvbnRvdXJcbiAgICB0aGlzLnNlYWJlZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBTd2lybGluZyBjdXJyZW50cyBsYXllclxuICAgIHRoaXMuY3VycmVudEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBIZWFkbGlnaHQgY29uZSBiZWhpbmQgUk9WXG4gICAgdGhpcy5iZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBUZXRoZXIgbGluZSBiZWhpbmQgUk9WXG4gICAgdGhpcy50ZXRoZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIFNhbHZhZ2UgYmFyZ2UgYXQgc3VyZmFjZVxuICAgIHRoaXMuYmFyZ2VTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDY0MCwgMTQwLCAnYmFyZ2UnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzIpXG4gICAgICAuc2V0U2NhbGUoMC42MilcbiAgICAgIC5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyBST1YgcGxheWVyIHNwcml0ZVxuICAgIHRoaXMucm92U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg1NjAsIDM2MCwgJ3JvdicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKDAuMzQpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgLy8gQnViYmxlcyAmIGdvbGRlbiBzdXJmYWNlIHJpcHBsZXNcbiAgICB0aGlzLmJ1YmJsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjQpO1xuICAgIHRoaXMuc3VyZmFjZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjYpO1xuICAgIHRoaXMucmlwcGxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNyk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgUzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIEU6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgUTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgICBGOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRiksXG4gICAgICAgIFNQQUNFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgICBQTFVTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUExVUyksXG4gICAgICAgIE1JTlVTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTUlOVVMpLFxuICAgICAgICBTSElGVDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgICAgRU5URVI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB0aGlzLm9uQWN0aW9uUHJlc3MoKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheVByaW1hcnlBY3Rpb24oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm9uQWN0aW9uUHJlc3MoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUYnLCAoKSA9PiB0aGlzLm9uVW50YW5nbGVUYXAoKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheVByaW1hcnlBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVG91Y2ggLyBwb2ludGVyIGRyYWctdG8tc3RlZXIgb24gdGhlIHdhdGVyIGNhbnZhcywgb3IgdGFwIGFueXdoZXJlIG9uIG92ZXJsYXlzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIHRoaXMuc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAodGhpcy5lbGFwc2VkIC0gdGhpcy5vdmVybGF5T3BlblRpbWUgPiAwLjIgfHwgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfY2xpY2snLCAwLjUpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlT3ZlcmxheVByaW1hcnlBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3VycmVudGx5T3ZlciAmJiBjdXJyZW50bHlPdmVyLmxlbmd0aCA+IDApIHJldHVybjsgLy8gY2xpY2tlZCBhIFVJIGJ1dHRvblxuICAgICAgdGhpcy50b3VjaE1vdmVBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy50b3VjaFBvaW50ZXJJZCA9IHBvaW50ZXIuaWQ7XG4gICAgICB0aGlzLnRvdWNoT3JpZ2luWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMudG91Y2hPcmlnaW5ZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy50b3VjaERpclggPSAwO1xuICAgICAgdGhpcy50b3VjaERpclkgPSAwO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy50b3VjaE1vdmVBY3RpdmUgfHwgcG9pbnRlci5pZCAhPT0gdGhpcy50b3VjaFBvaW50ZXJJZCkgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLnRvdWNoT3JpZ2luWDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy50b3VjaE9yaWdpblk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgaWYgKGRpc3QgPiAxMCkge1xuICAgICAgICBjb25zdCBtYWcgPSBNYXRoLm1pbigxLCBkaXN0IC8gNTUpO1xuICAgICAgICB0aGlzLnRvdWNoRGlyWCA9IChkeCAvIGRpc3QpICogbWFnO1xuICAgICAgICB0aGlzLnRvdWNoRGlyWSA9IChkeSAvIGRpc3QpICogbWFnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50b3VjaERpclggPSAwO1xuICAgICAgICB0aGlzLnRvdWNoRGlyWSA9IDA7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBzdG9wVG91Y2ggPSAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmIChwb2ludGVyLmlkID09PSB0aGlzLnRvdWNoUG9pbnRlcklkKSB7XG4gICAgICAgIHRoaXMudG91Y2hNb3ZlQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMudG91Y2hQb2ludGVySWQgPSAtMTtcbiAgICAgICAgdGhpcy50b3VjaERpclggPSAwO1xuICAgICAgICB0aGlzLnRvdWNoRGlyWSA9IDA7XG4gICAgICB9XG4gICAgICB0aGlzLnVpSW5mbGF0ZUhlbGQgPSBmYWxzZTtcbiAgICAgIHRoaXMudWlEZWZsYXRlSGVsZCA9IGZhbHNlO1xuICAgIH07XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgc3RvcFRvdWNoKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXBvdXRzaWRlJywgc3RvcFRvdWNoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG5cbiAgICAvLyBUb3AtbGVmdCBwYW5lbCAoTzIsIExpdmVzLCBTY29yZSlcbiAgICB0aGlzLnRvcExlZnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5veHlnZW5CYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3h5Z2VuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ09cdTIwODIgMTAwJScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZDlmYmZmJyxcbiAgICB9KTtcbiAgICB0aGlzLmxpdmVzVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0hVTEwgXHUyNjY1XHUyNjY1XHUyNjY1Jywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmQyN2QnLFxuICAgIH0pO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KTtcblxuICAgIC8vIFRvcC1yaWdodCBwYW5lbCAoRGl2ZSB0aXRsZSwgUmVjb3ZlcmVkIGNvdW50LCBNdXRlIGJ1dHRvbilcbiAgICB0aGlzLnRvcFJpZ2h0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZGl2ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0RJVkUgMSBcdTAwQjcgU3VubGl0IFNoZWxmJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU2YTMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgdGhpcy5zYWx2YWdlQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQUxWQUdFRCAwLzMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzllZjVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5ZmJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgNjgsIDM0KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmRDdHJsLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmRDdHJsLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfY2xpY2snLCAwLjQpO1xuICAgIH0pO1xuXG4gICAgLy8gU25hZyBhbGVydCBiYW5uZXIgKGNlbnRlci10b3ApXG4gICAgdGhpcy5zbmFnQWxlcnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjFkMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNhMzI0MjQnLFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEyLCByaWdodDogMTIsIHRvcDogNiwgYm90dG9tOiA2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50b3BMZWZ0QmcsXG4gICAgICB0aGlzLm94eWdlbkJhckdmeCxcbiAgICAgIHRoaXMub3h5Z2VuVGV4dCxcbiAgICAgIHRoaXMubGl2ZXNUZXh0LFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLnRvcFJpZ2h0QmcsXG4gICAgICB0aGlzLmRpdmVUZXh0LFxuICAgICAgdGhpcy5zYWx2YWdlQ291bnRUZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuQmcsXG4gICAgICB0aGlzLm11dGVCdG5UZXh0LFxuICAgICAgdGhpcy5tdXRlSGl0Wm9uZSxcbiAgICAgIHRoaXMuc25hZ0FsZXJ0VGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG5cbiAgICAvLyBCb3R0b20gQXJjaGltZWRlcyBUZWxlbWV0cnkgQ29uc29sZVxuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMDUpO1xuICAgIHRoaXMuY29uc29sZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmdhdWdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuY29uc29sZVRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0FSQ0hJTUVERVMgQlVPWUFOQ1kgVEVMRU1FVFJZJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmUzOWInLFxuICAgIH0pO1xuICAgIHRoaXMuY29uc29sZUZvcm11bGFUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRl9iID0gXHUwM0MxXHUwMEI3Vlx1MDBCN2cgIChcdTAzQzEgPSAxMDI1IGtnL21cdTAwQjMpJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyM4ZWU2ZjInLFxuICAgIH0pO1xuICAgIHRoaXMuY29uc29sZVZhbHVlc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBcHByb2FjaCBhbiBhcnRpZmFjdCBvbiB0aGUgc2VhYmVkJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgIH0pO1xuICAgIHRoaXMuY29uc29sZVN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JFQURZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNhM2Y3ZDQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICAvLyBBY3Rpb24gQnV0dG9ucyBpbnNpZGUgY29uc29sZVxuICAgIHRoaXMuYnRuQXR0YWNoQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYnRuQXR0YWNoQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYnRuQXR0YWNoVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQVRUQUNIIEJBRyBbRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MjgzZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYnRuQXR0YWNoWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxNDYsIDQ0KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJ0bkF0dGFjaFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMub25BY3Rpb25QcmVzcygpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQXR0YWNoQ29udGFpbmVyLmFkZChbdGhpcy5idG5BdHRhY2hCZywgdGhpcy5idG5BdHRhY2hUZXh0LCB0aGlzLmJ0bkF0dGFjaFpvbmVdKTtcblxuICAgIHRoaXMuYnRuRGVmbGF0ZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJ0bkRlZmxhdGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5idG5EZWZsYXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyMjEyIFZFTlQgW1FdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJ0bkRlZmxhdGVab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDEwOCwgNDQpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuYnRuRGVmbGF0ZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZEN0cmwudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudWlEZWZsYXRlSGVsZCA9IHRydWU7XG4gICAgfSk7XG4gICAgdGhpcy5idG5EZWZsYXRlWm9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy51aURlZmxhdGVIZWxkID0gZmFsc2U7XG4gICAgfSk7XG4gICAgdGhpcy5idG5EZWZsYXRlWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMudWlEZWZsYXRlSGVsZCA9IGZhbHNlO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuRGVmbGF0ZUNvbnRhaW5lci5hZGQoW3RoaXMuYnRuRGVmbGF0ZUJnLCB0aGlzLmJ0bkRlZmxhdGVUZXh0LCB0aGlzLmJ0bkRlZmxhdGVab25lXSk7XG5cbiAgICB0aGlzLmJ0bkluZmxhdGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idG5JbmZsYXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYnRuSW5mbGF0ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJysgRklMTCBbRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MjgzZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYnRuSW5mbGF0ZVpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgMTA4LCA0NClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5idG5JbmZsYXRlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy51aUluZmxhdGVIZWxkID0gdHJ1ZTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkluZmxhdGVab25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLnVpSW5mbGF0ZUhlbGQgPSBmYWxzZTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkluZmxhdGVab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy51aUluZmxhdGVIZWxkID0gZmFsc2U7XG4gICAgfSk7XG4gICAgdGhpcy5idG5JbmZsYXRlQ29udGFpbmVyLmFkZChbdGhpcy5idG5JbmZsYXRlQmcsIHRoaXMuYnRuSW5mbGF0ZVRleHQsIHRoaXMuYnRuSW5mbGF0ZVpvbmVdKTtcblxuICAgIHRoaXMuYnRuVW50YW5nbGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idG5VbnRhbmdsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJ0blVudGFuZ2xlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVU5UQU5HTEUgW0ZdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJ0blVudGFuZ2xlWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxNDYsIDQ0KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJ0blVudGFuZ2xlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5vblVudGFuZ2xlVGFwKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5VbnRhbmdsZUNvbnRhaW5lci5hZGQoW3RoaXMuYnRuVW50YW5nbGVCZywgdGhpcy5idG5VbnRhbmdsZVRleHQsIHRoaXMuYnRuVW50YW5nbGVab25lXSk7XG5cbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuY29uc29sZUJnLFxuICAgICAgdGhpcy5nYXVnZUdmeCxcbiAgICAgIHRoaXMuY29uc29sZVRpdGxlVGV4dCxcbiAgICAgIHRoaXMuY29uc29sZUZvcm11bGFUZXh0LFxuICAgICAgdGhpcy5jb25zb2xlVmFsdWVzVGV4dCxcbiAgICAgIHRoaXMuY29uc29sZVN0YXR1c1RleHQsXG4gICAgICB0aGlzLmJ0bkF0dGFjaENvbnRhaW5lcixcbiAgICAgIHRoaXMuYnRuRGVmbGF0ZUNvbnRhaW5lcixcbiAgICAgIHRoaXMuYnRuSW5mbGF0ZUNvbnRhaW5lcixcbiAgICAgIHRoaXMuYnRuVW50YW5nbGVDb250YWluZXIsXG4gICAgXSk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjAwKTtcbiAgICB0aGlzLm92ZXJsYXlCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5vdmVybGF5UGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5vdmVybGF5VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NVTktFTiBCVU9ZQU5DWSBTQUxWQUdFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU1OTknLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5U3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgXCJBcmNoaW1lZGVzJyBQcmluY2lwbGUgVW5kZXJ3YXRlciBMaWZ0IFNpbVwiLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzhjZWJmNScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm92ZXJsYXlCb2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZjhmYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3ZlcmxheUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xBVU5DSCBST1YnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzA2MjgzZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vdmVybGF5QnRuWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAyMjAsIDUyKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5vdmVybGF5QmcsXG4gICAgICB0aGlzLm92ZXJsYXlQYW5lbCxcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLFxuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUsXG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LFxuICAgICAgdGhpcy5vdmVybGF5QnRuQmcsXG4gICAgICB0aGlzLm92ZXJsYXlCdG5UZXh0LFxuICAgICAgdGhpcy5vdmVybGF5QnRuWm9uZSxcbiAgICBdKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93T3ZlcmxheShtb2RlOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBtb2RlO1xuICAgIHRoaXMub3ZlcmxheU9wZW5UaW1lID0gdGhpcy5lbGFwc2VkO1xuICAgIGlmIChtb2RlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUobW9kZSAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgbW92ZUhpbnQgPSB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgPyAnRHJhZyBhbnl3aGVyZSBpbiB3YXRlciB0byBwaWxvdCBcdTAwQjcgVXNlIGNvbnNvbGUgYnV0dG9ucyB0byBmaWxsL3ZlbnQgYmFncydcbiAgICAgIDogJ1dBU0QgLyBBcnJvd3M6IFBpbG90IFJPViBcdTAwQjcgRSAvIFNwYWNlOiBBdHRhY2ggJiBJbmZsYXRlIFx1MDBCNyBRIC8gU2hpZnQ6IERlZmxhdGUgXHUwMEI3IEY6IFVudGFuZ2xlJztcblxuICAgIGlmIChtb2RlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRUZXh0KCdTVU5LRU4gQlVPWUFOQ1kgU0FMVkFHRScpO1xuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUuc2V0VGV4dCgnRl9iID0gXHUwM0MxIFx1MDBCNyBWX2Rpc3BsYWNlZCBcdTAwQjcgZyAgKFx1MDNDMSA9IDEwMjUga2cvbVx1MDBCMyknKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgJ0F0dGFjaCBsaWZ0IGJhZ3MgdG8gc3Vua2VuIHRyZWFzdXJlcyBhbmQgZGlzcGxhY2UgZXhhY3Qgc2Vhd2F0ZXIgdm9sdW1lLlxcbicgK1xuICAgICAgICAgICdUb28gbGl0dGxlIGFpciBzdGF5cyBzdHVjayBcdTAwQjcgQmFsYW5jZWQgYWlyIGxpZnRzIHNhZmVseSB0byB0aGUgY3JhbmUgXHUwMEI3IFRvbyBtdWNoIHNtYXNoZXMgdGhlIGJhcmdlIVxcbicgK1xuICAgICAgICAgICdSZWZpbGwgT1x1MjA4MiBvdmVyIGdsb3dpbmcgdGhlcm1hbCB2ZW50cyBhbmQgdW50YW5nbGUgY29yYWwgc25hZ3MuXFxuXFxuJyArXG4gICAgICAgICAgbW92ZUhpbnRcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG5UZXh0LnNldFRleHQoJ0xBVU5DSCBST1YnKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdkaXZlX2NsZWFyJykge1xuICAgICAgY29uc3QgbmV4dERpdmUgPSBESVZFU1t0aGlzLmRpdmVJbmRleCArIDFdO1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dChgRElWRSAke3RoaXMuZGl2ZS5kaXZlTnVtYmVyfSBDT01QTEVURSFgKTtcbiAgICAgIHRoaXMub3ZlcmxheVN1YnRpdGxlLnNldFRleHQoYCR7dGhpcy5kaXZlLnRpdGxlfSBDbGVhcmVkIFx1MDBCNyBTY29yZSAke3RoaXMuc2NvcmV9YCk7XG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoXG4gICAgICAgIGBOZXh0IEV4cGVkaXRpb246IERpdmUgJHtuZXh0RGl2ZS5kaXZlTnVtYmVyfSBcdTIwMTQgJHtuZXh0RGl2ZS50aXRsZX0gKCR7bmV4dERpdmUuZGVwdGhMYWJlbH0pXFxuYCArXG4gICAgICAgICAgJ0hlYXZpZXIgcmVsaWNzLCBkZWVwZXIgY29yYWwgc25hZ3MsIGFuZCBzdHJvbmdlciB0cmVuY2ggY3VycmVudHMgYXdhaXQhJ1xuICAgICAgKTtcbiAgICAgIHRoaXMub3ZlcmxheUJ0blRleHQuc2V0VGV4dChgU1RBUlQgRElWRSAke25leHREaXZlLmRpdmVOdW1iZXJ9YCk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAndmljdG9yeScpIHtcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ0VYUEVESVRJT04gQ09NUExFVEUhJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRUZXh0KGBGaW5hbCBTY29yZTogJHt0aGlzLnNjb3JlfSAgXHUwMEI3ICBCZXN0OiAke3RoaXMuaGlnaFNjb3JlfWApO1xuICAgICAgdGhpcy5vdmVybGF5Qm9keS5zZXRUZXh0KFxuICAgICAgICAnRXZlcnkgc3Vua2VuIHJlbGljIGhhcyBiZWVuIHJhaXNlZCB1c2luZyBBcmNoaW1lZGVzXFwnIFByaW5jaXBsZSFcXG4nICtcbiAgICAgICAgICAnWW91IG1hc3RlcmVkIGJ1b3lhbnQgZm9yY2UgYmFsYW5jZSBhY3Jvc3MgYWxsIHRocmVlIG9jZWFuIGRlcHRocy4nXG4gICAgICApO1xuICAgICAgdGhpcy5vdmVybGF5QnRuVGV4dC5zZXRUZXh0KCdQTEFZIEFHQUlOJyk7XG4gICAgfSBlbHNlIGlmIChtb2RlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICBjb25zdCByZWFzb24gPVxuICAgICAgICB0aGlzLm94eWdlbiA8PSAwXG4gICAgICAgICAgPyAnUk9WIG94eWdlbiByZXNlcnZlcyB3ZXJlIGRlcGxldGVkIGluIHRoZSBkZXB0aHMuJ1xuICAgICAgICAgIDogJ1NhbHZhZ2UgaHVsbCBpbnRlZ3JpdHkgcmVhY2hlZCB6ZXJvIGZyb20gb3Zlci1idW95YW50IGltcGFjdHMuJztcbiAgICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldFRleHQoJ1NBTFZBR0UgQUJPUlRFRCcpO1xuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUuc2V0VGV4dChgU2NvcmU6ICR7dGhpcy5zY29yZX0gIFx1MDBCNyAgQmVzdDogJHt0aGlzLmhpZ2hTY29yZX1gKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgYCR7cmVhc29ufVxcblRpcDogS2VlcCBGX2IganVzdCBhYm92ZSBXZWlnaHQgKGdyZWVuIHpvbmUpIGFuZCByZWZpbGwgT1x1MjA4MiBhdCB0aGVybWFsIHZlbnRzIWBcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG5UZXh0LnNldFRleHQoJ1JFVFJZIEVYUEVESVRJT04nKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lRnJvbUhhbmRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kQ3RybC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuaGFuZGxlT3ZlcmxheVByaW1hcnlBY3Rpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3ZlcmxheVByaW1hcnlBY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgICAgdGhpcy5sb2FkRGl2ZSgwLCB0cnVlKTtcbiAgICAgIHRoaXMuc2hvd092ZXJsYXkoJ3BsYXlpbmcnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZGl2ZV9jbGVhcicpIHtcbiAgICAgIHRoaXMubG9hZERpdmUodGhpcy5kaXZlSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgIHRoaXMuc2hvd092ZXJsYXkoJ3BsYXlpbmcnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5saXZlcyA9IDM7XG4gICAgICB0aGlzLmxvYWREaXZlKDAsIHRydWUpO1xuICAgICAgdGhpcy5zaG93T3ZlcmxheSgncGxheWluZycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEaXZlRW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMuYXJ0aWZhY3RzKSB7XG4gICAgICBhLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBhLmJhZ1Nwcml0ZS5kZXN0cm95KCk7XG4gICAgICBhLmxhYmVsVGV4dC5kZXN0cm95KCk7XG4gICAgICBhLnN0YXR1c1JpbmcuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmFydGlmYWN0cyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmVudHMpIHYuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLnZlbnRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb3JhbHMpIGMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNvcmFscyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGVicmlzKSBkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJhbm5lcnMpIGIudGV4dC5kZXN0cm95KCk7XG4gICAgdGhpcy5iYW5uZXJzID0gW107XG5cbiAgICB0aGlzLmN1cnJlbnRzID0gW107XG4gICAgdGhpcy5idWJibGVzID0gW107XG4gICAgdGhpcy5yaXBwbGVzID0gW107XG4gICAgdGhpcy5zbmFnZ2VkQ29yYWwgPSBudWxsO1xuICAgIHRoaXMuc25hZ1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdCA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGxvYWREaXZlKGluZGV4OiBudW1iZXIsIHJlc2V0Q2FtZXJhSW1tZWRpYXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckRpdmVFbnRpdGllcygpO1xuICAgIHRoaXMuZGl2ZUluZGV4ID0gUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXgsIDAsIERJVkVTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMuZGl2ZSA9IERJVkVTW3RoaXMuZGl2ZUluZGV4XTtcblxuICAgIC8vIENvbmZpZ3VyZSBjYW1lcmEgJiB3b3JsZCBib3VuZHNcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgdGhpcy5kaXZlLndvcmxkV2lkdGgsIHRoaXMuZGl2ZS53b3JsZEhlaWdodCk7XG5cbiAgICAvLyBQb3NpdGlvbiBiYWNrZ3JvdW5kIGxheWVycyBmb3IgdGhpcyBkaXZlXG4gICAgdGhpcy5iZ09jZWFuLnNldFNpemUodGhpcy5kaXZlLndvcmxkV2lkdGggKyA2MDAsIHRoaXMuZGl2ZS53b3JsZEhlaWdodCArIDEyMCk7XG4gICAgdGhpcy5iZ09jZWFuLnNldFBvc2l0aW9uKC0yMDAsIDApO1xuXG4gICAgdGhpcy5iZ0NvcmFsLnNldFNpemUodGhpcy5kaXZlLndvcmxkV2lkdGggKyA2MDAsIDQ4MCk7XG4gICAgdGhpcy5iZ0NvcmFsLnNldFBvc2l0aW9uKC0yMDAsIHRoaXMuZGl2ZS53b3JsZEhlaWdodCArIDI1KTtcblxuICAgIHRoaXMuZHJhd1NlYWJlZCgpO1xuXG4gICAgLy8gUmVzZXQgYmFyZ2UgYW5kIFJPVlxuICAgIHRoaXMuYmFyZ2VYID0gdGhpcy5kaXZlLmFydGlmYWN0c1swXT8ueCA/PyB0aGlzLmRpdmUud29ybGRXaWR0aCAqIDAuMzU7XG4gICAgdGhpcy5iYXJnZVRhcmdldFggPSB0aGlzLmJhcmdlWDtcbiAgICB0aGlzLmJhcmdlU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuYmFyZ2VYLCB0aGlzLmRpdmUuc3VyZmFjZVkpO1xuXG4gICAgdGhpcy5yb3ZYID0gdGhpcy5iYXJnZVggLSA0MDtcbiAgICB0aGlzLnJvdlkgPSB0aGlzLmRpdmUuc3VyZmFjZVkgKyAxODU7XG4gICAgdGhpcy5yb3ZWeCA9IDA7XG4gICAgdGhpcy5yb3ZWeSA9IDA7XG4gICAgdGhpcy5yb3ZGYWNpbmdSaWdodCA9IHRydWU7XG4gICAgdGhpcy5veHlnZW4gPSAxMDA7XG4gICAgdGhpcy5zbmFnQ29vbGRvd24gPSAwO1xuICAgIHRoaXMucm92U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucm92WCwgdGhpcy5yb3ZZKS5zZXRGbGlwWChmYWxzZSkuc2V0QW5nbGUoMCk7XG5cbiAgICAvLyBTcGF3biB0aGVybWFsIHZlbnRzXG4gICAgZm9yIChjb25zdCB2YyBvZiB0aGlzLmRpdmUudmVudHMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh2Yy54LCB0aGlzLmRpdmUuc2VhYmVkWSArIDEyLCAndGhlcm1hbF92ZW50JylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQyKVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuICAgICAgdGhpcy52ZW50cy5wdXNoKHtcbiAgICAgICAgY29uZmlnOiB2YyxcbiAgICAgICAgeDogdmMueCxcbiAgICAgICAgeTogdGhpcy5kaXZlLnNlYWJlZFkgKyAxMCxcbiAgICAgICAgc3ByaXRlOiBzcHIsXG4gICAgICAgIGJ1YmJsZVRpbWVyOiBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gc25hZ2dpbmcgY29yYWxzXG4gICAgZm9yIChjb25zdCBjYyBvZiB0aGlzLmRpdmUuY29yYWxzKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoY2MueCwgdGhpcy5kaXZlLnNlYWJlZFkgKyAxNCwgJ2NvcmFsX3NuYWcnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgICAgLnNldFNjYWxlKGNjLnNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoMTEpO1xuICAgICAgdGhpcy5jb3JhbHMucHVzaCh7XG4gICAgICAgIGNvbmZpZzogY2MsXG4gICAgICAgIHg6IGNjLngsXG4gICAgICAgIHk6IHRoaXMuZGl2ZS5zZWFiZWRZIC0gY2Muc2NhbGUgKiAxMTUsXG4gICAgICAgIHJhZGl1czogY2Muc2NhbGUgKiAxMDUsXG4gICAgICAgIHNwcml0ZTogc3ByLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gdHJlbmNoIGN1cnJlbnRzXG4gICAgZm9yIChjb25zdCBjdXIgb2YgdGhpcy5kaXZlLmN1cnJlbnRzKSB7XG4gICAgICBjb25zdCBwYXJ0aWNsZXM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IGxlbjogbnVtYmVyOyBhbHBoYTogbnVtYmVyIH0+ID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgcGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBjdXIud2lkdGgsXG4gICAgICAgICAgeTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogY3VyLmhlaWdodCAqIDAuODUsXG4gICAgICAgICAgbGVuOiAyOCArIE1hdGgucmFuZG9tKCkgKiA0NCxcbiAgICAgICAgICBhbHBoYTogMC4yOCArIE1hdGgucmFuZG9tKCkgKiAwLjQyLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY3VycmVudHMucHVzaCh7XG4gICAgICAgIGNvbmZpZzogY3VyLFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBwYXJ0aWNsZXMsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBhcnRpZmFjdHNcbiAgICBmb3IgKGNvbnN0IGFjIG9mIHRoaXMuZGl2ZS5hcnRpZmFjdHMpIHtcbiAgICAgIGNvbnN0IHRleEtleSA9XG4gICAgICAgIGFjLmtpbmQgPT09ICdhbXBob3JhJ1xuICAgICAgICAgID8gJ2FydGlmYWN0X2FtcGhvcmEnXG4gICAgICAgICAgOiBhYy5raW5kID09PSAnY2hlc3QnXG4gICAgICAgICAgICA/ICdhcnRpZmFjdF9jaGVzdCdcbiAgICAgICAgICAgIDogJ2FydGlmYWN0X3N0YXR1ZSc7XG4gICAgICBjb25zdCBzY2FsZSA9IGFjLmtpbmQgPT09ICdzdGF0dWUnID8gMC40MCA6IGFjLmtpbmQgPT09ICdjaGVzdCcgPyAwLjM2IDogMC4zNDtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShhYy54LCB0aGlzLmRpdmUuc2VhYmVkWSArIDQsIHRleEtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZShzY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgICAgY29uc3QgYmFnID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGFjLngsIHRoaXMuZGl2ZS5zZWFiZWRZIC0gODIsICdsaWZ0X2JhZycpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoMC4xNClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpXG4gICAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAgIGNvbnN0IHdlaWdodE4gPSBNYXRoLnJvdW5kKGFjLm1hc3NLZyAqIEdSQVZJVFkpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChhYy54LCB0aGlzLmRpdmUuc2VhYmVkWSArIDEyLCBgJHthYy5tYXNzS2d9IGtnICgke3dlaWdodE59IE4pYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmYyYzInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoNSwgMzIsIDQ4LCAwLjc4KScsXG4gICAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAgIC5zZXREZXB0aCgyOCk7XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgICAgdGhpcy5hcnRpZmFjdHMucHVzaCh7XG4gICAgICAgIGNvbmZpZzogYWMsXG4gICAgICAgIHN0YXRlOiAnc2VhYmVkJyxcbiAgICAgICAgeDogYWMueCxcbiAgICAgICAgeTogdGhpcy5kaXZlLnNlYWJlZFkgKyA0LFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIHdlaWdodE4sXG4gICAgICAgIGRpc3BsYWNlZFZvbE0zOiAwLFxuICAgICAgICBidW95YW50Rm9yY2VOOiAwLFxuICAgICAgICBiYWdBdHRhY2hlZDogZmFsc2UsXG4gICAgICAgIHNwcml0ZTogc3ByLFxuICAgICAgICBiYWdTcHJpdGU6IGJhZyxcbiAgICAgICAgbGFiZWxUZXh0OiBsYWJlbCxcbiAgICAgICAgc3RhdHVzUmluZzogcmluZyxcbiAgICAgICAgY2FwdHVyZWRUaW1lcjogMCxcbiAgICAgICAgc21hc2hUaW1lcjogMCxcbiAgICAgICAgd29iYmxlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlZWQgZ2VudGxlIGFtYmllbnQgYnViYmxlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5kaXZlLndvcmxkV2lkdGgsXG4gICAgICAgIHk6IHRoaXMuZGl2ZS5zdXJmYWNlWSArIDQwICsgTWF0aC5yYW5kb20oKSAqICh0aGlzLmRpdmUuc2VhYmVkWSAtIHRoaXMuZGl2ZS5zdXJmYWNlWSAtIDQwKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgsXG4gICAgICAgIHZ5OiAtKDE2ICsgTWF0aC5yYW5kb20oKSAqIDI0KSxcbiAgICAgICAgcmFkaXVzOiAyICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIGxpZmU6IE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBtYXhMaWZlOiA1ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIHRpbnQ6IDB4YmJmNGZmLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRW5zdXJlIHRoZSAxOjEgVUkgY2FtZXJhIGlnbm9yZXMgYWxsIHdvcmxkIGVudGl0aWVzIHNwYXduZWQgZm9yIHRoaXMgZGl2ZVxuICAgIGlmICh0aGlzLnVpQ2FtZXJhKSB7XG4gICAgICBjb25zdCB3b3JsZE9ianM6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10gPSBbXTtcbiAgICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnZlbnRzKSB3b3JsZE9ianMucHVzaCh2LnNwcml0ZSk7XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb3JhbHMpIHdvcmxkT2Jqcy5wdXNoKGMuc3ByaXRlKTtcbiAgICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFydGlmYWN0cykge1xuICAgICAgICB3b3JsZE9ianMucHVzaChhLnNwcml0ZSwgYS5iYWdTcHJpdGUsIGEubGFiZWxUZXh0LCBhLnN0YXR1c1JpbmcpO1xuICAgICAgfVxuICAgICAgdGhpcy51aUNhbWVyYS5pZ25vcmUod29ybGRPYmpzKTtcbiAgICB9XG5cbiAgICBpZiAocmVzZXRDYW1lcmFJbW1lZGlhdGUpIHtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMucm92WCwgdGhpcy5yb3ZZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24odGhpcy5iYXJnZVgsIHRoaXMuZGl2ZS5zdXJmYWNlWSArIDI2MCk7XG4gICAgfVxuXG4gICAgdGhpcy5kaXZlVGV4dC5zZXRUZXh0KGBESVZFICR7dGhpcy5kaXZlLmRpdmVOdW1iZXJ9IFx1MDBCNyAke3RoaXMuZGl2ZS50aXRsZX1gKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTZWFiZWQoKTogdm9pZCB7XG4gICAgdGhpcy5zZWFiZWRHZnguY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5kaXZlLndvcmxkV2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuZGl2ZS53b3JsZEhlaWdodDtcbiAgICBjb25zdCBzeSA9IHRoaXMuZGl2ZS5zZWFiZWRZO1xuXG4gICAgLy8gU2FuZHktdGVhbCBvY2VhbiBmbG9vciBzaGVsZlxuICAgIHRoaXMuc2VhYmVkR2Z4LmZpbGxTdHlsZSgweDBiMzQ0NywgMSk7XG4gICAgdGhpcy5zZWFiZWRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5zZWFiZWRHZngubW92ZVRvKDAsIGgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHc7IHggKz0gNjApIHtcbiAgICAgIGNvbnN0IHVuZHVsID0gTWF0aC5zaW4oeCAqIDAuMDA4KSAqIDEwICsgTWF0aC5jb3MoeCAqIDAuMDIxKSAqIDU7XG4gICAgICB0aGlzLnNlYWJlZEdmeC5saW5lVG8oeCwgc3kgLSA2ICsgdW5kdWwpO1xuICAgIH1cbiAgICB0aGlzLnNlYWJlZEdmeC5saW5lVG8odywgaCk7XG4gICAgdGhpcy5zZWFiZWRHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5zZWFiZWRHZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIFdhcm0gc3VubGl0IHNhbmQgaGlnaGxpZ2h0IHJpbVxuICAgIHRoaXMuc2VhYmVkR2Z4LmxpbmVTdHlsZSgzLCAweDJmN2Q4YywgMC43KTtcbiAgICB0aGlzLnNlYWJlZEdmeC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSB3OyB4ICs9IDYwKSB7XG4gICAgICBjb25zdCB1bmR1bCA9IE1hdGguc2luKHggKiAwLjAwOCkgKiAxMCArIE1hdGguY29zKHggKiAwLjAyMSkgKiA1O1xuICAgICAgaWYgKHggPT09IDApIHRoaXMuc2VhYmVkR2Z4Lm1vdmVUbyh4LCBzeSAtIDYgKyB1bmR1bCk7XG4gICAgICBlbHNlIHRoaXMuc2VhYmVkR2Z4LmxpbmVUbyh4LCBzeSAtIDYgKyB1bmR1bCk7XG4gICAgfVxuICAgIHRoaXMuc2VhYmVkR2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA3NjAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCBzYWZlTSA9IGNvbXBhY3QgPyAxMiA6IDE4O1xuXG4gICAgLy8gQWRqdXN0IGNhbWVyYSB6b29tIHNsaWdodGx5IGZvciBuYXJyb3cvc2hvcnQgdmlld3BvcnRzIHNvIHBsYXllciBzZWVzIGJvdGggc3VyZmFjZSBhbmQgc2VhYmVkIGNvbWZvcnRhYmx5XG4gICAgY29uc3QgYmFzZVpvb20gPSBjb21wYWN0ID8gTWF0aC5tYXgoMC42OCwgTWF0aC5taW4oMC44OCwgaCAvIDU0MCkpIDogTWF0aC5tYXgoMC44NSwgTWF0aC5taW4oMS4wNSwgaCAvIDc2MCkpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oYmFzZVpvb20pO1xuXG4gICAgLy8gVG9wLWxlZnQgSFVEIChPMiArIExpdmVzICsgU2NvcmUpXG4gICAgY29uc3QgdGxXID0gY29tcGFjdCA/IDIwNiA6IDIzODtcbiAgICBjb25zdCB0bEggPSBjb21wYWN0ID8gNjYgOiA3NjtcbiAgICBjb25zdCB0bFggPSBzYWZlTTtcbiAgICBjb25zdCB0bFkgPSBzYWZlTTtcblxuICAgIHRoaXMudG9wTGVmdEJnLmNsZWFyKCk7XG4gICAgdGhpcy50b3BMZWZ0QmcuZmlsbFN0eWxlKDB4MDQxZTJlLCAwLjgyKTtcbiAgICB0aGlzLnRvcExlZnRCZy5maWxsUm91bmRlZFJlY3QodGxYLCB0bFksIHRsVywgdGxILCAxMCk7XG4gICAgdGhpcy50b3BMZWZ0QmcubGluZVN0eWxlKDEuNSwgMHgzYmE4YmQsIDAuNjUpO1xuICAgIHRoaXMudG9wTGVmdEJnLnN0cm9rZVJvdW5kZWRSZWN0KHRsWCwgdGxZLCB0bFcsIHRsSCwgMTApO1xuXG4gICAgdGhpcy5veHlnZW5UZXh0LnNldFBvc2l0aW9uKHRsWCArIDEyLCB0bFkgKyA4KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRQb3NpdGlvbih0bFggKyAxMiwgdGxZICsgKGNvbXBhY3QgPyA0MiA6IDQ4KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24odGxYICsgKGNvbXBhY3QgPyAxMTQgOiAxMjgpLCB0bFkgKyAoY29tcGFjdCA/IDQyIDogNDgpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcblxuICAgIC8vIFRvcC1yaWdodCBIVUQgKERpdmUgKyBTYWx2YWdlZCArIE11dGUpXG4gICAgY29uc3QgdHJXID0gY29tcGFjdCA/IDIyMCA6IDI1NDtcbiAgICBjb25zdCB0ckggPSBjb21wYWN0ID8gNTQgOiA2MDtcbiAgICBjb25zdCB0clggPSB3IC0gc2FmZU0gLSB0clc7XG4gICAgY29uc3QgdHJZID0gc2FmZU07XG5cbiAgICB0aGlzLnRvcFJpZ2h0QmcuY2xlYXIoKTtcbiAgICB0aGlzLnRvcFJpZ2h0QmcuZmlsbFN0eWxlKDB4MDQxZTJlLCAwLjgyKTtcbiAgICB0aGlzLnRvcFJpZ2h0QmcuZmlsbFJvdW5kZWRSZWN0KHRyWCwgdHJZLCB0clcsIHRySCwgMTApO1xuICAgIHRoaXMudG9wUmlnaHRCZy5saW5lU3R5bGUoMS41LCAweDNiYThiZCwgMC42NSk7XG4gICAgdGhpcy50b3BSaWdodEJnLnN0cm9rZVJvdW5kZWRSZWN0KHRyWCwgdHJZLCB0clcsIHRySCwgMTApO1xuXG4gICAgdGhpcy5kaXZlVGV4dC5zZXRQb3NpdGlvbih0clggKyB0clcgLSAxMiwgdHJZICsgOCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5zYWx2YWdlQ291bnRUZXh0LnNldFBvc2l0aW9uKHRyWCArIHRyVyAtIDEyLCB0clkgKyAoY29tcGFjdCA/IDI4IDogMzIpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcblxuICAgIGNvbnN0IG11dGVYID0gdHJYICsgNDA7XG4gICAgY29uc3QgbXV0ZVkgPSB0clkgKyB0ckggLyAyO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4MGQzYjUyLCAwLjk1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXV0ZVggLSAzMSwgbXV0ZVkgLSAxNSwgNjIsIDMwLCA2KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS4yLCAweDVjYzlkYywgMC43KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIDMxLCBtdXRlWSAtIDE1LCA2MiwgMzAsIDYpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKTtcbiAgICB0aGlzLm11dGVIaXRab25lLnNldFBvc2l0aW9uKG11dGVYLCBtdXRlWSk7XG5cbiAgICAvLyBTbmFnIGFsZXJ0IGJhbm5lclxuICAgIHRoaXMuc25hZ0FsZXJ0VGV4dC5zZXRQb3NpdGlvbih3IC8gMiwgc2FmZU0gKyAoY29tcGFjdCA/IDY0IDogMTIpKTtcblxuICAgIC8vIEJvdHRvbSBBcmNoaW1lZGVzIFRlbGVtZXRyeSBDb25zb2xlXG4gICAgY29uc3QgY29uVyA9IE1hdGgubWluKHcgLSBzYWZlTSAqIDIsIGNvbXBhY3QgPyA1ODAgOiA2ODApO1xuICAgIGNvbnN0IGNvbkggPSBjb21wYWN0ID8gOTIgOiAxMDQ7XG4gICAgY29uc3QgY29uWCA9ICh3IC0gY29uVykgLyAyO1xuICAgIGNvbnN0IGNvblkgPSBoIC0gc2FmZU0gLSBjb25IO1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5zZXRQb3NpdGlvbihjb25YLCBjb25ZKTtcblxuICAgIHRoaXMuY29uc29sZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5jb25zb2xlQmcuZmlsbFN0eWxlKDB4MDQxZDJjLCAwLjk0KTtcbiAgICB0aGlzLmNvbnNvbGVCZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgY29uVywgY29uSCwgMTIpO1xuICAgIHRoaXMuY29uc29sZUJnLmxpbmVTdHlsZSgyLCAweGQ0YTQ0YSwgMC44NSk7XG4gICAgdGhpcy5jb25zb2xlQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgY29uVywgY29uSCwgMTIpO1xuXG4gICAgdGhpcy5jb25zb2xlVGl0bGVUZXh0LnNldFBvc2l0aW9uKDE0LCA4KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKTtcbiAgICB0aGlzLmNvbnNvbGVGb3JtdWxhVGV4dC5zZXRQb3NpdGlvbigxNCwgY29tcGFjdCA/IDI1IDogMjgpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuICAgIHRoaXMuY29uc29sZVZhbHVlc1RleHQuc2V0UG9zaXRpb24oMTQsIGNvbXBhY3QgPyA0MiA6IDQ4KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmNvbnNvbGVTdGF0dXNUZXh0LnNldFBvc2l0aW9uKGNvblcgLSAoY29tcGFjdCA/IDIzNiA6IDI1NCksIDEwKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEycHgnKTtcblxuICAgIC8vIFBvc2l0aW9uIGNvbnNvbGUgYnV0dG9ucyBvbiB0aGUgcmlnaHQgc2lkZSBvZiB0aGUgY29uc29sZVxuICAgIGNvbnN0IHJpZ2h0Q2VudGVyWCA9IGNvblcgLSAoY29tcGFjdCA/IDExNiA6IDEyNik7XG4gICAgY29uc3QgYnRuWSA9IGNvbkggLyAyO1xuXG4gICAgdGhpcy5kcmF3Q29uc29sZUJ1dHRvbih0aGlzLmJ0bkF0dGFjaEJnLCAxNDYsIDQ0LCAweGYyYzE0ZSwgMHhmZmU0OWUpO1xuICAgIHRoaXMuYnRuQXR0YWNoQ29udGFpbmVyLnNldFBvc2l0aW9uKHJpZ2h0Q2VudGVyWCwgYnRuWSk7XG5cbiAgICB0aGlzLmRyYXdDb25zb2xlQnV0dG9uKHRoaXMuYnRuRGVmbGF0ZUJnLCAxMDQsIDQ0LCAweDFhNWY3YSwgMHg3M2Q3ZWIpO1xuICAgIHRoaXMuYnRuRGVmbGF0ZUNvbnRhaW5lci5zZXRQb3NpdGlvbihjb25XIC0gKGNvbXBhY3QgPyAxNzQgOiAxODQpLCBidG5ZKTtcblxuICAgIHRoaXMuZHJhd0NvbnNvbGVCdXR0b24odGhpcy5idG5JbmZsYXRlQmcsIDEwNCwgNDQsIDB4ZjJjMTRlLCAweGZmZTQ5ZSk7XG4gICAgdGhpcy5idG5JbmZsYXRlQ29udGFpbmVyLnNldFBvc2l0aW9uKGNvblcgLSAoY29tcGFjdCA/IDYyIDogNjYpLCBidG5ZKTtcblxuICAgIHRoaXMuZHJhd0NvbnNvbGVCdXR0b24odGhpcy5idG5VbnRhbmdsZUJnLCAxNDYsIDQ0LCAweGM5MzgzOCwgMHhmZjk0OTQpO1xuICAgIHRoaXMuYnRuVW50YW5nbGVDb250YWluZXIuc2V0UG9zaXRpb24ocmlnaHRDZW50ZXJYLCBidG5ZKTtcblxuICAgIC8vIE92ZXJsYXkgbGF5b3V0XG4gICAgdGhpcy5vdmVybGF5QmcuY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlCZy5maWxsU3R5bGUoMHgwMzE3MjQsIHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gMC41NiA6IDAuNzIpO1xuICAgIHRoaXMub3ZlcmxheUJnLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNTQwIDogNjUwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMDUgOiAzNjgpO1xuICAgIGNvbnN0IHB4ID0gKHcgLSBwYW5lbFcpIC8gMjtcbiAgICBjb25zdCBweSA9IChoIC0gcGFuZWxIKSAvIDI7XG5cbiAgICB0aGlzLm92ZXJsYXlQYW5lbC5jbGVhcigpO1xuICAgIHRoaXMub3ZlcmxheVBhbmVsLmZpbGxTdHlsZSgweDA2MjYzYSwgMC45Mik7XG4gICAgdGhpcy5vdmVybGF5UGFuZWwuZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLm92ZXJsYXlQYW5lbC5saW5lU3R5bGUoMi41LCAweGUzYjg1OSwgMC45KTtcbiAgICB0aGlzLm92ZXJsYXlQYW5lbC5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHBhbmVsVywgcGFuZWxILCAxNik7XG5cbiAgICB0aGlzLm92ZXJsYXlUaXRsZVxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCBweSArIChjb21wYWN0ID8gMzggOiA0OCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcyM3B4JyA6ICczMnB4Jyk7XG4gICAgdGhpcy5vdmVybGF5U3VidGl0bGVcbiAgICAgIC5zZXRQb3NpdGlvbih3IC8gMiwgcHkgKyAoY29tcGFjdCA/IDY4IDogODgpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMub3ZlcmxheUJvZHlcbiAgICAgIC5zZXRQb3NpdGlvbih3IC8gMiwgcHkgKyBwYW5lbEggKiAwLjU0KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgocGFuZWxXIC0gNDgpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICBjb25zdCBvYnggPSB3IC8gMjtcbiAgICBjb25zdCBvYnkgPSBweSArIHBhbmVsSCAtIChjb21wYWN0ID8gMzggOiA0Nik7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5maWxsU3R5bGUoMHhmMmMxNGUsIDEpO1xuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChvYnggLSAxMTUsIG9ieSAtIDI0LCAyMzAsIDQ4LCAxMCk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcubGluZVN0eWxlKDIsIDB4ZmZmMGJlLCAxKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChvYnggLSAxMTUsIG9ieSAtIDI0LCAyMzAsIDQ4LCAxMCk7XG4gICAgdGhpcy5vdmVybGF5QnRuVGV4dC5zZXRQb3NpdGlvbihvYngsIG9ieSk7XG4gICAgdGhpcy5vdmVybGF5QnRuWm9uZS5zZXRQb3NpdGlvbihvYngsIG9ieSkuc2V0U2l6ZSgyMzAsIDQ4KTtcblxuICAgIHRoaXMuZHJhd094eWdlbkJhcigpO1xuICAgIHRoaXMuZHJhd1RlbGVtZXRyeUdhdWdlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25zb2xlQnV0dG9uKFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgYmg6IG51bWJlcixcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgc3Ryb2tlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZ2Z4LmNsZWFyKCk7XG4gICAgZ2Z4LmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICBnZnguZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgZ2Z4LmxpbmVTdHlsZSgxLjgsIHN0cm9rZSwgMC45KTtcbiAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCA4KTtcbiAgfVxuXG4gIHByaXZhdGUgb25BY3Rpb25QcmVzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNuYWdnZWRDb3JhbCkge1xuICAgICAgdGhpcy5vblVudGFuZ2xlVGFwKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZmluZE5lYXJlc3RJbnRlcmFjdGFibGVBcnRpZmFjdCgpO1xuICAgIGlmICh0YXJnZXQgJiYgIXRhcmdldC5iYWdBdHRhY2hlZCAmJiB0YXJnZXQuc3RhdGUgPT09ICdzZWFiZWQnKSB7XG4gICAgICB0YXJnZXQuYmFnQXR0YWNoZWQgPSB0cnVlO1xuICAgICAgdGFyZ2V0LnN0YXRlID0gJ2JhZ19hdHRhY2hlZCc7XG4gICAgICB0YXJnZXQuZGlzcGxhY2VkVm9sTTMgPSAwLjA0O1xuICAgICAgdGFyZ2V0LmJ1b3lhbnRGb3JjZU4gPSBSSE9fU0VBV0FURVIgKiB0YXJnZXQuZGlzcGxhY2VkVm9sTTMgKiBHUkFWSVRZO1xuICAgICAgdGFyZ2V0LmJhZ1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5mb2N1c2VkQXJ0aWZhY3QgPSB0YXJnZXQ7XG4gICAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfYXR0YWNoJywgMC42NSk7XG4gICAgICB0aGlzLnNwYXduQmFubmVyKHRhcmdldC54LCB0YXJnZXQueSAtIDk1LCAnTElGVCBCQUcgQVRUQUNIRUQhJywgJyNmZmU2OTknKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdEJ1YmJsZXModGFyZ2V0LngsIHRhcmdldC55IC0gNzUsIDgsIDB4Y2ZmN2ZmKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uVW50YW5nbGVUYXAoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuc25hZ2dlZENvcmFsKSByZXR1cm47XG4gICAgdGhpcy5zbmFnUHJvZ3Jlc3MgKz0gMC4yODtcbiAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfY2xpY2snLCAwLjM1LCA2MCk7XG4gICAgaWYgKHRoaXMuc25hZ1Byb2dyZXNzID49IDEpIHtcbiAgICAgIHRoaXMucmVsZWFzZVNuYWcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbGVhc2VTbmFnKCk6IHZvaWQge1xuICAgIHRoaXMuc25hZ2dlZENvcmFsID0gbnVsbDtcbiAgICB0aGlzLnNuYWdQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zbmFnQ29vbGRvd24gPSAyLjg7XG4gICAgdGhpcy5zb3VuZEN0cmwucGxheSgnc2Z4X3VudGFuZ2xlJywgMC42NSk7XG4gICAgdGhpcy5zcGF3bkJhbm5lcih0aGlzLnJvdlgsIHRoaXMucm92WSAtIDQ2LCAnVEVUSEVSIEZSRUUhJywgJyM5ZWY1ZDgnKTtcbiAgICB0aGlzLnNuYWdBbGVydFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmROZWFyZXN0SW50ZXJhY3RhYmxlQXJ0aWZhY3QoKTogQXJ0aWZhY3RSdW50aW1lIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IEFydGlmYWN0UnVudGltZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IElOVEVSQUNUX1JBTkdFO1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFydGlmYWN0cykge1xuICAgICAgaWYgKGEuc3RhdGUgPT09ICdjYXB0dXJlZCcgfHwgYS5zdGF0ZSA9PT0gJ3NtYXNoZWQnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHRoaXMucm92WCwgdGhpcy5yb3ZZLCBhLngsIGEueSAtIDM1KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gYTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YU1zIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIExpdmUgYW5pbWF0ZWQgYmFja2Ryb3AgZXZlbiBvbiBUaXRsZSAvIE92ZXJsYXkgc2NyZWVuc1xuICAgIHRoaXMudXBkYXRlQW1iaWVudEVmZmVjdHMoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIFJPViBib2JiaW5nIHZpc2libHkgdG8gdGhlIGxlZnQgb2YgdGhlIHRpdGxlIHBhbmVsXG4gICAgICBjb25zdCBib2JZID0gdGhpcy5kaXZlLnN1cmZhY2VZICsgMTk1ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS42KSAqIDE0O1xuICAgICAgY29uc3QgYm9iWCA9IHRoaXMuYmFyZ2VYIC0gMjQwICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMC43KSAqIDI2O1xuICAgICAgdGhpcy5yb3ZYID0gYm9iWDtcbiAgICAgIHRoaXMucm92WSA9IGJvYlk7XG4gICAgICB0aGlzLnJvdlNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnJvdlgsIHRoaXMucm92WSk7XG4gICAgICB0aGlzLmJhcmdlU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLmJhcmdlWCxcbiAgICAgICAgdGhpcy5kaXZlLnN1cmZhY2VZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS44KSAqIDNcbiAgICAgICk7XG4gICAgICB0aGlzLnJlbmRlcldvcmxkR3JhcGhpY3MoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIHRoaXMudXBkYXRlUGxheWVyKGR0KTtcbiAgICB0aGlzLnVwZGF0ZUFydGlmYWN0cyhkdCk7XG4gICAgdGhpcy51cGRhdGVCYXJnZShkdCk7XG4gICAgdGhpcy51cGRhdGVWZW50cyhkdCk7XG4gICAgdGhpcy51cGRhdGVDdXJyZW50cyhkdCk7XG4gICAgdGhpcy51cGRhdGVEZWJyaXNBbmRCYW5uZXJzKGR0KTtcbiAgICB0aGlzLnJlbmRlcldvcmxkR3JhcGhpY3MoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgdGhpcy5jaGVja0RpdmVDb21wbGV0aW9uKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBidG5BID0gcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgPz8gZmFsc2U7XG4gICAgY29uc3QgYnRuWCA9IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkID8/IGZhbHNlO1xuICAgIGlmIChidG5BICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1swXSkge1xuICAgICAgdGhpcy5vbkFjdGlvblByZXNzKCk7XG4gICAgfVxuICAgIGlmIChidG5YICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1syXSkge1xuICAgICAgdGhpcy5vblVudGFuZ2xlVGFwKCk7XG4gICAgfVxuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zWzBdID0gYnRuQTtcbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1syXSA9IGJ0blg7XG4gIH1cblxuICBwcml2YXRlIGdldE1vdmVtZW50SW5wdXQoKTogeyBpeDogbnVtYmVyOyBpeTogbnVtYmVyOyBpbmZsYXRlOiBib29sZWFuOyBkZWZsYXRlOiBib29sZWFuIH0ge1xuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cz8uQS5pc0Rvd24pIGl4IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5cz8uRC5pc0Rvd24pIGl4ICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8uVy5pc0Rvd24pIGl5IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzPy5TLmlzRG93bikgaXkgKz0gMTtcblxuICAgIGlmICh0aGlzLnRvdWNoTW92ZUFjdGl2ZSkge1xuICAgICAgaXggKz0gdGhpcy50b3VjaERpclg7XG4gICAgICBpeSArPSB0aGlzLnRvdWNoRGlyWTtcbiAgICB9XG5cbiAgICBsZXQgaW5mbGF0ZSA9XG4gICAgICB0aGlzLnVpSW5mbGF0ZUhlbGQgfHxcbiAgICAgIEJvb2xlYW4odGhpcy5rZXlzPy5FLmlzRG93biB8fCB0aGlzLmtleXM/LlNQQUNFLmlzRG93biB8fCB0aGlzLmtleXM/LlBMVVMuaXNEb3duKTtcbiAgICBsZXQgZGVmbGF0ZSA9XG4gICAgICB0aGlzLnVpRGVmbGF0ZUhlbGQgfHxcbiAgICAgIEJvb2xlYW4odGhpcy5rZXlzPy5RLmlzRG93biB8fCB0aGlzLmtleXM/LlNISUZULmlzRG93biB8fCB0aGlzLmtleXM/Lk1JTlVTLmlzRG93bik7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIGF4ZXMgJiB0cmlnZ2Vyc1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHtcbiAgICAgIGNvbnN0IHBhZCA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpPy5bMF07XG4gICAgICBpZiAocGFkKSB7XG4gICAgICAgIGNvbnN0IGF4ID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjE4ID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgICAgICBjb25zdCBheSA9IE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4xOCA/IHBhZC5heGVzWzFdIDogMDtcbiAgICAgICAgaXggKz0gYXg7XG4gICAgICAgIGl5ICs9IGF5O1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQpIGluZmxhdGUgPSB0cnVlO1xuICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbNl0/LnByZXNzZWQpIGRlZmxhdGUgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoaXgsIGl5KTtcbiAgICBpZiAobGVuID4gMSkge1xuICAgICAgaXggLz0gbGVuO1xuICAgICAgaXkgLz0gbGVuO1xuICAgIH1cbiAgICByZXR1cm4geyBpeCwgaXksIGluZmxhdGUsIGRlZmxhdGUgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxheWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB7IGl4LCBpeSwgaW5mbGF0ZSwgZGVmbGF0ZSB9ID0gdGhpcy5nZXRNb3ZlbWVudElucHV0KCk7XG4gICAgaWYgKHRoaXMuc25hZ0Nvb2xkb3duID4gMCkgdGhpcy5zbmFnQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNuYWdDb29sZG93biAtIGR0KTtcblxuICAgIC8vIFRocnVzdCAmIHVuZGVyd2F0ZXIgZHJhZ1xuICAgIGNvbnN0IHRocnVzdCA9IHRoaXMuc25hZ2dlZENvcmFsID8gMjIwIDogNTYwO1xuICAgIHRoaXMucm92VnggKz0gaXggKiB0aHJ1c3QgKiBkdDtcbiAgICB0aGlzLnJvdlZ5ICs9IGl5ICogdGhydXN0ICogZHQ7XG5cbiAgICAvLyBBcHBseSB0cmVuY2ggY3VycmVudCBwdXNoIHRvIFJPVlxuICAgIGZvciAoY29uc3QgY3VyIG9mIHRoaXMuY3VycmVudHMpIHtcbiAgICAgIGNvbnN0IGMgPSBjdXIuY29uZmlnO1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnJvdlggPj0gYy54ICYmXG4gICAgICAgIHRoaXMucm92WCA8PSBjLnggKyBjLndpZHRoICYmXG4gICAgICAgIHRoaXMucm92WSA+PSBjLnkgLSBjLmhlaWdodCAvIDIgJiZcbiAgICAgICAgdGhpcy5yb3ZZIDw9IGMueSArIGMuaGVpZ2h0IC8gMlxuICAgICAgKSB7XG4gICAgICAgIHRoaXMucm92VnggKz0gYy52eCAqIDEuNjUgKiBkdDtcbiAgICAgICAgdGhpcy5yb3ZWeSArPSBjLnZ5ICogMS42NSAqIGR0O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdhdGVyIGRyYWdcbiAgICBjb25zdCBkcmFnID0gTWF0aC5leHAoLTMuMSAqIGR0KTtcbiAgICB0aGlzLnJvdlZ4ICo9IGRyYWc7XG4gICAgdGhpcy5yb3ZWeSAqPSBkcmFnO1xuXG4gICAgdGhpcy5yb3ZYICs9IHRoaXMucm92VnggKiBkdDtcbiAgICB0aGlzLnJvdlkgKz0gdGhpcy5yb3ZWeSAqIGR0O1xuXG4gICAgLy8gU25hZyB0ZXRoZXIgY29uc3RyYWludCAmIHdpZ2dsZSB1bnRhbmdsZVxuICAgIGlmICh0aGlzLnNuYWdnZWRDb3JhbCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLnJvdlggLSB0aGlzLnNuYWdnZWRDb3JhbC54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLnJvdlkgLSB0aGlzLnNuYWdnZWRDb3JhbC55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IG1heFNuYWdMZW4gPSA5NjtcbiAgICAgIGlmIChkaXN0ID4gbWF4U25hZ0xlbiAmJiBkaXN0ID4gMC4wMDEpIHtcbiAgICAgICAgdGhpcy5yb3ZYID0gdGhpcy5zbmFnZ2VkQ29yYWwueCArIChkeCAvIGRpc3QpICogbWF4U25hZ0xlbjtcbiAgICAgICAgdGhpcy5yb3ZZID0gdGhpcy5zbmFnZ2VkQ29yYWwueSArIChkeSAvIGRpc3QpICogbWF4U25hZ0xlbjtcbiAgICAgICAgdGhpcy5yb3ZWeCAqPSAwLjQ1O1xuICAgICAgICB0aGlzLnJvdlZ5ICo9IDAuNDU7XG4gICAgICB9XG5cbiAgICAgIC8vIFdpZ2dsaW5nIGxlZnQvcmlnaHQgaGVscHMgdW50YW5nbGUhXG4gICAgICBjb25zdCBkaXIgPSBpeCA+IDAuNDUgPyAxIDogaXggPCAtMC40NSA/IC0xIDogMDtcbiAgICAgIGlmIChkaXIgIT09IDAgJiYgZGlyICE9PSB0aGlzLmxhc3RXaWdnbGVEaXIpIHtcbiAgICAgICAgdGhpcy5sYXN0V2lnZ2xlRGlyID0gZGlyO1xuICAgICAgICB0aGlzLnNuYWdQcm9ncmVzcyArPSAwLjIyO1xuICAgICAgICBpZiAodGhpcy5zbmFnUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgIHRoaXMucmVsZWFzZVNuYWcoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnNuYWdBbGVydFRleHRcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgYFRFVEhFUiBTTkFHR0VEISAke01hdGgucm91bmQodGhpcy5zbmFnUHJvZ3Jlc3MgKiAxMDApfSUgXHUwMEI3IFRBUCBbRl0gLyBXSUdHTEVgXG4gICAgICAgIClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc25hZ0FsZXJ0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIC8vIENoZWNrIGlmIFJPViBvciB0ZXRoZXIgYnJ1c2hlcyBhIGNvcmFsIHNuYWdcbiAgICAgIGlmICh0aGlzLnNuYWdDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGZvciAoY29uc3QgY29yYWwgb2YgdGhpcy5jb3JhbHMpIHtcbiAgICAgICAgICBjb25zdCBkUm92ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnJvdlgsIHRoaXMucm92WSwgY29yYWwueCwgY29yYWwueSk7XG4gICAgICAgICAgY29uc3QgZFNlZyA9IHRoaXMucG9pbnRUb1NlZ21lbnREaXN0YW5jZShcbiAgICAgICAgICAgIGNvcmFsLngsXG4gICAgICAgICAgICBjb3JhbC55LFxuICAgICAgICAgICAgdGhpcy5iYXJnZVggLSA0MCxcbiAgICAgICAgICAgIHRoaXMuZGl2ZS5zdXJmYWNlWSArIDEyLFxuICAgICAgICAgICAgdGhpcy5yb3ZYLFxuICAgICAgICAgICAgdGhpcy5yb3ZZIC0gMjJcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmIChkUm92IDwgY29yYWwucmFkaXVzICogMC42MiB8fCAoZFNlZyA8IGNvcmFsLnJhZGl1cyAqIDAuNDIgJiYgdGhpcy5yb3ZZID4gY29yYWwueSAtIDI1KSkge1xuICAgICAgICAgICAgdGhpcy5zbmFnZ2VkQ29yYWwgPSBjb3JhbDtcbiAgICAgICAgICAgIHRoaXMuc25hZ1Byb2dyZXNzID0gMDtcbiAgICAgICAgICAgIHRoaXMubGFzdFdpZ2dsZURpciA9IDA7XG4gICAgICAgICAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfc25hZycsIDAuNjUpO1xuICAgICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXb3JsZCBib3VuZHMgZm9yIFJPVlxuICAgIHRoaXMucm92WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucm92WCwgNTUsIHRoaXMuZGl2ZS53b3JsZFdpZHRoIC0gNTUpO1xuICAgIHRoaXMucm92WSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucm92WSwgdGhpcy5kaXZlLnN1cmZhY2VZICsgMjgsIHRoaXMuZGl2ZS5zZWFiZWRZIC0gMjgpO1xuXG4gICAgLy8gRmFjaW5nICYgdGlsdFxuICAgIGlmIChNYXRoLmFicyhpeCkgPiAwLjEpIHtcbiAgICAgIHRoaXMucm92RmFjaW5nUmlnaHQgPSBpeCA+IDA7XG4gICAgfVxuICAgIHRoaXMucm92U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMucm92WCwgdGhpcy5yb3ZZKTtcbiAgICB0aGlzLnJvdlNwcml0ZS5zZXRGbGlwWCghdGhpcy5yb3ZGYWNpbmdSaWdodCk7XG4gICAgY29uc3QgdGFyZ2V0QW5nbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMucm92VnkgKiAwLjA1NSAqICh0aGlzLnJvdkZhY2luZ1JpZ2h0ID8gMSA6IC0xKSxcbiAgICAgIC0xNCxcbiAgICAgIDE0XG4gICAgKTtcbiAgICB0aGlzLnJvdlNwcml0ZS5zZXRBbmdsZShQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5yb3ZTcHJpdGUuYW5nbGUsIHRhcmdldEFuZ2xlLCAwLjE0KSk7XG5cbiAgICAvLyBUaHJ1c3RlciBidWJibGVzIHdoZW4gbW92aW5nXG4gICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KHRoaXMucm92VngsIHRoaXMucm92VnkpO1xuICAgIGlmIChzcGVlZCA+IDM1KSB7XG4gICAgICB0aGlzLnRocnVzdGVyQnViYmxlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50aHJ1c3RlckJ1YmJsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy50aHJ1c3RlckJ1YmJsZVRpbWVyID0gMC4wOTtcbiAgICAgICAgY29uc3QgdGFpbFggPSB0aGlzLnJvdlggKyAodGhpcy5yb3ZGYWNpbmdSaWdodCA/IC0zOCA6IDM4KTtcbiAgICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICAgIHg6IHRhaWxYLFxuICAgICAgICAgIHk6IHRoaXMucm92WSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICAgIHZ4OiAodGhpcy5yb3ZGYWNpbmdSaWdodCA/IC0yNCA6IDI0KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEyLFxuICAgICAgICAgIHZ5OiAtKDIyICsgTWF0aC5yYW5kb20oKSAqIDE4KSxcbiAgICAgICAgICByYWRpdXM6IDIgKyBNYXRoLnJhbmRvbSgpICogMi42LFxuICAgICAgICAgIGFscGhhOiAwLjY1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgICB0aW50OiAweGRmZmJmZixcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGNhbWVyYSBmb2xsb3dcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBjb25zdCB0YXJnZXRTY3JvbGxYID0gdGhpcy5yb3ZYIC0gY2FtLndpZHRoIC8gMjtcbiAgICBjb25zdCB0YXJnZXRTY3JvbGxZID0gdGhpcy5yb3ZZIC0gY2FtLmhlaWdodCAvIDI7XG4gICAgY2FtLnNjcm9sbFggPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFgsIHRhcmdldFNjcm9sbFgsIE1hdGgubWluKDEsIGR0ICogNC41KSk7XG4gICAgY2FtLnNjcm9sbFkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFksIHRhcmdldFNjcm9sbFksIE1hdGgubWluKDEsIGR0ICogNC41KSk7XG5cbiAgICAvLyBPeHlnZW4gZGVwbGV0aW9uICYgcmVmaWxsXG4gICAgdGhpcy5veHlnZW5SZWZpbGxpbmcgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5yb3ZZIDwgdGhpcy5kaXZlLnN1cmZhY2VZICsgNjUpIHtcbiAgICAgIHRoaXMub3h5Z2VuUmVmaWxsaW5nID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgZm9yIChjb25zdCB2ZW50IG9mIHRoaXMudmVudHMpIHtcbiAgICAgICAgaWYgKFxuICAgICAgICAgIE1hdGguYWJzKHRoaXMucm92WCAtIHZlbnQueCkgPCA2MiAmJlxuICAgICAgICAgIHRoaXMucm92WSA8IHZlbnQueSAmJlxuICAgICAgICAgIHRoaXMucm92WSA+IHZlbnQueSAtIHZlbnQuY29uZmlnLnN0cmVuZ3RoXG4gICAgICAgICkge1xuICAgICAgICAgIHRoaXMub3h5Z2VuUmVmaWxsaW5nID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLm94eWdlblJlZmlsbGluZykge1xuICAgICAgY29uc3QgcHJldk8yID0gdGhpcy5veHlnZW47XG4gICAgICB0aGlzLm94eWdlbiA9IE1hdGgubWluKDEwMCwgdGhpcy5veHlnZW4gKyAyOCAqIGR0KTtcbiAgICAgIGlmIChwcmV2TzIgPCA5OS41KSB7XG4gICAgICAgIHRoaXMuc291bmRDdHJsLnBsYXkoJ3NmeF9veHlnZW4nLCAwLjM1LCAzMjApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtb3ZlRmFjdG9yID0gc3BlZWQgPiA0MCA/IDEuMCA6IDAuNzI7XG4gICAgICB0aGlzLm94eWdlbiA9IE1hdGgubWF4KDAsIHRoaXMub3h5Z2VuIC0gdGhpcy5kaXZlLm94eWdlbkRyYWluUmF0ZSAqIG1vdmVGYWN0b3IgKiBkdCk7XG4gICAgICBpZiAodGhpcy5veHlnZW4gPD0gMCkge1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICB0aGlzLnNvdW5kQ3RybC5wbGF5KCdzZnhfY3Jhc2gnLCAwLjYpO1xuICAgICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zaG93T3ZlcmxheSgnZ2FtZW92ZXInKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBFbWVyZ2VuY3kgc3VyZmFjZSByZXNjdWVcbiAgICAgICAgICB0aGlzLnJvdlkgPSB0aGlzLmRpdmUuc3VyZmFjZVkgKyA3NTtcbiAgICAgICAgICB0aGlzLnJvdlggPSB0aGlzLmJhcmdlWDtcbiAgICAgICAgICB0aGlzLm94eWdlbiA9IDEwMDtcbiAgICAgICAgICB0aGlzLnNuYWdnZWRDb3JhbCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zcGF3bkJhbm5lcih0aGlzLnJvdlgsIHRoaXMucm92WSArIDM1LCAnRU1FUkdFTkNZIFJFVFJJRVZBTCAoLTEgSFVMTCknLCAnI2ZmOWU4YScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRm9jdXMgYXJ0aWZhY3QgJiBoYW5kbGUgY29udGludW91cyBpbmZsYXRlIC8gZGVmbGF0ZVxuICAgIGNvbnN0IG5lYXIgPSB0aGlzLmZpbmROZWFyZXN0SW50ZXJhY3RhYmxlQXJ0aWZhY3QoKTtcbiAgICBpZiAobmVhcikge1xuICAgICAgdGhpcy5mb2N1c2VkQXJ0aWZhY3QgPSBuZWFyO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdCAmJlxuICAgICAgKHRoaXMuZm9jdXNlZEFydGlmYWN0LnN0YXRlID09PSAnY2FwdHVyZWQnIHx8IHRoaXMuZm9jdXNlZEFydGlmYWN0LnN0YXRlID09PSAnc21hc2hlZCcpXG4gICAgKSB7XG4gICAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdCA9IG51bGw7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZm9jdXNlZEFydGlmYWN0ICYmIHRoaXMuZm9jdXNlZEFydGlmYWN0LmJhZ0F0dGFjaGVkICYmICF0aGlzLnNuYWdnZWRDb3JhbCkge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHRoaXMucm92WCxcbiAgICAgICAgdGhpcy5yb3ZZLFxuICAgICAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdC54LFxuICAgICAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdC55IC0gMzVcbiAgICAgICk7XG4gICAgICBpZiAoZGlzdCA8PSBJTlRFUkFDVF9SQU5HRSAqIDEuNDUpIHtcbiAgICAgICAgY29uc3QgcmF0ZU0zUGVyU2VjID0gMC4yNDtcbiAgICAgICAgaWYgKGluZmxhdGUgJiYgIWRlZmxhdGUpIHtcbiAgICAgICAgICB0aGlzLmZvY3VzZWRBcnRpZmFjdC5kaXNwbGFjZWRWb2xNMyA9IE1hdGgubWluKFxuICAgICAgICAgICAgMS4xNSxcbiAgICAgICAgICAgIHRoaXMuZm9jdXNlZEFydGlmYWN0LmRpc3BsYWNlZFZvbE0zICsgcmF0ZU0zUGVyU2VjICogZHRcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMuc291bmRDdHJsLnBsYXkoJ3NmeF9pbmZsYXRlJywgMC40LCAxNzApO1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC40NSkge1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0QnViYmxlcyh0aGlzLmZvY3VzZWRBcnRpZmFjdC54LCB0aGlzLmZvY3VzZWRBcnRpZmFjdC55IC0gNzIsIDEsIDB4ZDlmYmZmKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoZGVmbGF0ZSAmJiAhaW5mbGF0ZSkge1xuICAgICAgICAgIHRoaXMuZm9jdXNlZEFydGlmYWN0LmRpc3BsYWNlZFZvbE0zID0gTWF0aC5tYXgoXG4gICAgICAgICAgICAwLjAyLFxuICAgICAgICAgICAgdGhpcy5mb2N1c2VkQXJ0aWZhY3QuZGlzcGxhY2VkVm9sTTMgLSByYXRlTTNQZXJTZWMgKiAxLjE1ICogZHRcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMuc291bmRDdHJsLnBsYXkoJ3NmeF9kZWZsYXRlJywgMC40LCAxNzApO1xuICAgICAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC40KSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduQnVyc3RCdWJibGVzKHRoaXMuZm9jdXNlZEFydGlmYWN0LngsIHRoaXMuZm9jdXNlZEFydGlmYWN0LnkgLSA5NSwgMSwgMHhmZmU5YjUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQXJ0aWZhY3RzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hcnRpZmFjdHMpIHtcbiAgICAgIGlmIChhLnN0YXRlID09PSAnY2FwdHVyZWQnKSB7XG4gICAgICAgIGEuY2FwdHVyZWRUaW1lciArPSBkdDtcbiAgICAgICAgLy8gSG9pc3Qgc21vb3RobHkgb250byB0aGUgYmFyZ2UgY3JhbmVcbiAgICAgICAgY29uc3QgaG9va1ggPSB0aGlzLmJhcmdlWCAtIDExNTtcbiAgICAgICAgY29uc3QgaG9va1kgPSB0aGlzLmRpdmUuc3VyZmFjZVkgLSAyMjtcbiAgICAgICAgYS54ID0gUGhhc2VyLk1hdGguTGluZWFyKGEueCwgaG9va1gsIE1hdGgubWluKDEsIGR0ICogNikpO1xuICAgICAgICBhLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYS55LCBob29rWSwgTWF0aC5taW4oMSwgZHQgKiA1KSk7XG4gICAgICAgIGEuc3ByaXRlLnNldFBvc2l0aW9uKGEueCwgYS55KS5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gYS5jYXB0dXJlZFRpbWVyICogMS40KSk7XG4gICAgICAgIGEuYmFnU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBhLmxhYmVsVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgYS5zdGF0dXNSaW5nLmNsZWFyKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAoYS5zdGF0ZSA9PT0gJ3NtYXNoZWQnKSB7XG4gICAgICAgIGEuc21hc2hUaW1lciArPSBkdDtcbiAgICAgICAgYS5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIGEuYmFnU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBhLmxhYmVsVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgYS5zdGF0dXNSaW5nLmNsZWFyKCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wdXRlIGV4YWN0IEFyY2hpbWVkZXMgYnVveWFudCBmb3JjZTogRl9iID0gXHUwM0MxICogVl9kaXNwbGFjZWQgKiBnXG4gICAgICBhLmJ1b3lhbnRGb3JjZU4gPSBhLmJhZ0F0dGFjaGVkID8gUkhPX1NFQVdBVEVSICogYS5kaXNwbGFjZWRWb2xNMyAqIEdSQVZJVFkgOiAwO1xuICAgICAgY29uc3QgbmV0Rm9yY2VOID0gYS5idW95YW50Rm9yY2VOIC0gYS53ZWlnaHROOyAvLyBwb3NpdGl2ZSA9IHVwd2FyZFxuICAgICAgY29uc3QgcmF0aW8gPSBhLmJ1b3lhbnRGb3JjZU4gLyBhLndlaWdodE47XG5cbiAgICAgIC8vIFZpc3VhbCBzY2FsZSBvZiB0aGUgbGlmdCBiYWcgcmVmbGVjdHMgZGlzcGxhY2VkIHZvbHVtZVxuICAgICAgaWYgKGEuYmFnQXR0YWNoZWQpIHtcbiAgICAgICAgY29uc3QgYmFnU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjE0ICsgTWF0aC5zcXJ0KGEuZGlzcGxhY2VkVm9sTTMpICogMC40MiwgMC4xNCwgMC41Nik7XG4gICAgICAgIGEuYmFnU3ByaXRlLnNldFNjYWxlKGJhZ1NjYWxlKTtcbiAgICAgICAgaWYgKHJhdGlvID4gU0FGRV9NQVhfUkFUSU8pIHtcbiAgICAgICAgICBhLmJhZ1Nwcml0ZS5zZXRUaW50KDB4ZmY2YjRhKTtcbiAgICAgICAgfSBlbHNlIGlmIChyYXRpbyA+IDEuMDEpIHtcbiAgICAgICAgICBhLmJhZ1Nwcml0ZS5zZXRUaW50KDB4OWZmN2MwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBhLmJhZ1Nwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBWZXJ0aWNhbCBwaHlzaWNzIChhY2NlbGVyYXRpb24gc2NhbGVkIHRvIGNvbWZvcnRhYmxlIDJEIHBpeGVsIHNwZWVkcylcbiAgICAgIC8vIGFjY2VsX21fczIgPSBuZXRGb3JjZU4gLyBtYXNzS2c7IDEgbS9zXHUwMEIyIC0+IDM2IHB4L3NcdTAwQjJcbiAgICAgIGNvbnN0IGFjY2VsWSA9IC0obmV0Rm9yY2VOIC8gYS5jb25maWcubWFzc0tnKSAqIDQ0OyAvLyBuZWdhdGl2ZSBZIGlzIHVwd2FyZCBpbiBQaGFzZXJcbiAgICAgIGlmIChhLnkgPj0gdGhpcy5kaXZlLnNlYWJlZFkgKyAzICYmIGFjY2VsWSA+PSAwKSB7XG4gICAgICAgIGEueSA9IHRoaXMuZGl2ZS5zZWFiZWRZICsgNDtcbiAgICAgICAgYS52eSA9IDA7XG4gICAgICAgIGEudnggKj0gTWF0aC5leHAoLTUgKiBkdCk7XG4gICAgICAgIGEuc3RhdGUgPSBhLmJhZ0F0dGFjaGVkID8gJ2JhZ19hdHRhY2hlZCcgOiAnc2VhYmVkJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGEuc3RhdGUgPSAncmlzaW5nJztcbiAgICAgICAgYS52eSArPSBhY2NlbFkgKiBkdDtcbiAgICAgICAgLy8gUXVhZHJhdGljICsgbGluZWFyIHdhdGVyIGRyYWcga2VlcHMgYmFsYW5jZWQgbGlmdCBnZW50bGUgYW5kIG92ZXItaW5mbGF0ZWQgYmFncyBmYXN0IVxuICAgICAgICBjb25zdCBkcmFnRm9yY2UgPSBhLnZ5ICogTWF0aC5hYnMoYS52eSkgKiAwLjAwNDIgKyBhLnZ5ICogMC42NTtcbiAgICAgICAgYS52eSAtPSBkcmFnRm9yY2UgKiBkdDtcblxuICAgICAgICAvLyBUcmVuY2ggY3VycmVudHMgcHVzaCByaXNpbmcgYXJ0aWZhY3RzIGhvcml6b250YWxseVxuICAgICAgICBmb3IgKGNvbnN0IGN1ciBvZiB0aGlzLmN1cnJlbnRzKSB7XG4gICAgICAgICAgY29uc3QgYyA9IGN1ci5jb25maWc7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgYS54ID49IGMueCAmJlxuICAgICAgICAgICAgYS54IDw9IGMueCArIGMud2lkdGggJiZcbiAgICAgICAgICAgIGEueSAtIDMwID49IGMueSAtIGMuaGVpZ2h0IC8gMiAmJlxuICAgICAgICAgICAgYS55IC0gMzAgPD0gYy55ICsgYy5oZWlnaHQgLyAyXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBhLnZ4ICs9IGMudnggKiAwLjY1ICogZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGEudnggKj0gTWF0aC5leHAoLTIuMiAqIGR0KTtcblxuICAgICAgICBhLnggPSBQaGFzZXIuTWF0aC5DbGFtcChhLnggKyBhLnZ4ICogZHQsIDkwLCB0aGlzLmRpdmUud29ybGRXaWR0aCAtIDkwKTtcbiAgICAgICAgYS55ICs9IGEudnkgKiBkdDtcblxuICAgICAgICBpZiAoYS55ID4gdGhpcy5kaXZlLnNlYWJlZFkgKyA0KSB7XG4gICAgICAgICAgYS55ID0gdGhpcy5kaXZlLnNlYWJlZFkgKyA0O1xuICAgICAgICAgIGEudnkgPSAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmlzaW5nIGJ1YmJsZSB0cmFpbFxuICAgICAgICBpZiAoYS52eSA8IC0yNSAmJiBNYXRoLnJhbmRvbSgpIDwgKHJhdGlvID4gU0FGRV9NQVhfUkFUSU8gPyAwLjY1IDogMC4yNSkpIHtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3RCdWJibGVzKGEueCwgYS55IC0gNzAsIDEsIHJhdGlvID4gU0FGRV9NQVhfUkFUSU8gPyAweGZmZDVhNiA6IDB4Y2JmNWZmKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBhcnJpdmFsIGF0IHdhdGVyIHN1cmZhY2UgLyBzYWx2YWdlIGJhcmdlXG4gICAgICBpZiAoYS55IC0gNTUgPD0gdGhpcy5kaXZlLnN1cmZhY2VZICsgMjYpIHtcbiAgICAgICAgY29uc3QgaW1wYWN0U3BlZWQgPSBNYXRoLmFicyhhLnZ5KTtcbiAgICAgICAgaWYgKGltcGFjdFNwZWVkID4gU0FGRV9JTVBBQ1RfU1BFRUQgfHwgcmF0aW8gPiBTQUZFX01BWF9SQVRJTyArIDAuMDYpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUFydGlmYWN0U21hc2goYSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVBcnRpZmFjdENhcHR1cmUoYSwgaW1wYWN0U3BlZWQpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgc3ByaXRlICYgYmFnIHBvc2l0aW9uc1xuICAgICAgYS53b2JibGVQaGFzZSArPSBkdCAqIChhLnN0YXRlID09PSAncmlzaW5nJyA/IDMuNSA6IDEuMik7XG4gICAgICBjb25zdCB0aWx0ID0gYS5zdGF0ZSA9PT0gJ3Jpc2luZycgPyBNYXRoLnNpbihhLndvYmJsZVBoYXNlKSAqIDQgKyBhLnZ4ICogMC4wNCA6IDA7XG4gICAgICBhLnNwcml0ZS5zZXRQb3NpdGlvbihhLngsIGEueSkuc2V0QW5nbGUodGlsdCk7XG5cbiAgICAgIGNvbnN0IGJhZ09mZnNldFkgPSBhLmNvbmZpZy5raW5kID09PSAnc3RhdHVlJyA/IDk4IDogODI7XG4gICAgICBhLmJhZ1Nwcml0ZS5zZXRQb3NpdGlvbihhLngsIGEueSAtIGJhZ09mZnNldFkpLnNldEFuZ2xlKHRpbHQgKiAwLjYpO1xuXG4gICAgICAvLyBVcGRhdGUgd29ybGQgbGFiZWxcbiAgICAgIGlmIChhLmJhZ0F0dGFjaGVkKSB7XG4gICAgICAgIGNvbnN0IGZiUm91bmQgPSBNYXRoLnJvdW5kKGEuYnVveWFudEZvcmNlTik7XG4gICAgICAgIGEubGFiZWxUZXh0XG4gICAgICAgICAgLnNldFBvc2l0aW9uKGEueCwgYS55ICsgMTApXG4gICAgICAgICAgLnNldFRleHQoYEZfYiAke2ZiUm91bmR9TiAvIFcgJHthLndlaWdodE59TmApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYS5sYWJlbFRleHRcbiAgICAgICAgICAuc2V0UG9zaXRpb24oYS54LCBhLnkgKyAxMClcbiAgICAgICAgICAuc2V0VGV4dChgJHthLmNvbmZpZy5tYXNzS2d9a2cgXHUwMEI3ICR7YS53ZWlnaHROfU5gKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGhpZ2hsaWdodCByaW5nIGlmIG5lYXIgUk9WXG4gICAgICBhLnN0YXR1c1JpbmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IG5lYXJEaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih0aGlzLnJvdlgsIHRoaXMucm92WSwgYS54LCBhLnkgLSAzNSk7XG4gICAgICBpZiAobmVhckRpc3QgPCBJTlRFUkFDVF9SQU5HRSkge1xuICAgICAgICBjb25zdCByaW5nQ29sb3IgPSAhYS5iYWdBdHRhY2hlZFxuICAgICAgICAgID8gMHhmZmUwODJcbiAgICAgICAgICA6IHJhdGlvID4gU0FGRV9NQVhfUkFUSU9cbiAgICAgICAgICAgID8gMHhmZjVlNGRcbiAgICAgICAgICAgIDogcmF0aW8gPiAxLjAxXG4gICAgICAgICAgICAgID8gMHg2OWYwYWVcbiAgICAgICAgICAgICAgOiAweDY0ZDhmMDtcbiAgICAgICAgYS5zdGF0dXNSaW5nLmxpbmVTdHlsZSgyLjUsIHJpbmdDb2xvciwgMC43OCk7XG4gICAgICAgIGEuc3RhdHVzUmluZy5zdHJva2VDaXJjbGUoYS54LCBhLnkgLSA0MiwgNTQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA1KSAqIDMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQXJ0aWZhY3RDYXB0dXJlKGE6IEFydGlmYWN0UnVudGltZSwgaW1wYWN0U3BlZWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGEuc3RhdGUgPSAnY2FwdHVyZWQnO1xuICAgIGEuY2FwdHVyZWRUaW1lciA9IDA7XG4gICAgdGhpcy5jcmFuZUNsYXNwRmxhc2ggPSAwLjY7XG5cbiAgICBjb25zdCBwcmVjaXNpb25Cb251cyA9IGltcGFjdFNwZWVkIDwgOTUgPyAxMDAgOiA0MDtcbiAgICBjb25zdCB0b3RhbFB0cyA9IGEuY29uZmlnLnBvaW50cyArIHByZWNpc2lvbkJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gdG90YWxQdHM7XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgc2F2ZUhpZ2hTY29yZSh0aGlzLmhpZ2hTY29yZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZEN0cmwucGxheSgnc2Z4X2RlbGl2ZXInLCAwLjc1KTtcbiAgICB0aGlzLnNwYXduQmFubmVyKFxuICAgICAgYS54LFxuICAgICAgdGhpcy5kaXZlLnN1cmZhY2VZICsgNDIsXG4gICAgICBgQ0xBU1AhICske3RvdGFsUHRzfSAoJHthLmNvbmZpZy5uYW1lfSlgLFxuICAgICAgJyNmZmU4OGEnXG4gICAgKTtcblxuICAgIC8vIENlbGVicmF0b3J5IHNwbGFzaCAmIGdvbGRlbiB3YXRlciBzdXJmYWNlIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgICB4OiBhLngsXG4gICAgICAgIHk6IHRoaXMuZGl2ZS5zdXJmYWNlWSArIDQsXG4gICAgICAgIHJ4OiAxOCArIGkgKiAxNixcbiAgICAgICAgcnk6IDUgKyBpICogMyxcbiAgICAgICAgYWxwaGE6IDAuOTUgLSBpICogMC4yLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjQ1ICsgaSAqIDAuMjUsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkJ1cnN0QnViYmxlcyhhLngsIHRoaXMuZGl2ZS5zdXJmYWNlWSArIDE0LCAxOCwgMHhmZmYwYTgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVBcnRpZmFjdFNtYXNoKGE6IEFydGlmYWN0UnVudGltZSk6IHZvaWQge1xuICAgIGEuc3RhdGUgPSAnc21hc2hlZCc7XG4gICAgYS5zbWFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuXG4gICAgdGhpcy5zb3VuZEN0cmwucGxheSgnc2Z4X2NyYXNoJywgMC44KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDExKTtcblxuICAgIC8vIEZsYXNoIGJhcmdlIGh1bGwgcmVkIGJyaWVmbHkgdXNpbmcgUGhhc2VyIDQgVGludE1vZGVzLkZJTExcbiAgICB0aGlzLmJhcmdlU3ByaXRlLnNldFRpbnQoMHhmZjUyNDApLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE0MCwgKCkgPT4ge1xuICAgICAgdGhpcy5iYXJnZVNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3Bhd25CYW5uZXIoXG4gICAgICBhLngsXG4gICAgICB0aGlzLmRpdmUuc3VyZmFjZVkgKyA0OCxcbiAgICAgICdPVkVSLUlORkxBVEVEISBTTUFTSEVEIEJBUkdFIEhVTEwhJyxcbiAgICAgICcjZmY3YTZiJ1xuICAgICk7XG5cbiAgICAvLyBEZWJyaXMgY2h1bmtzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYS54LCB0aGlzLmRpdmUuc3VyZmFjZVkgKyAyMCwgJ3RleF9kZWJyaXMnKVxuICAgICAgICAuc2V0RGVwdGgoMjUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjcgKyBNYXRoLnJhbmRvbSgpICogMC43KTtcbiAgICAgIGlmICh0aGlzLnVpQ2FtZXJhKSB0aGlzLnVpQ2FtZXJhLmlnbm9yZShzcHIpO1xuICAgICAgdGhpcy5kZWJyaXMucHVzaCh7XG4gICAgICAgIHg6IGEueCxcbiAgICAgICAgeTogdGhpcy5kaXZlLnN1cmZhY2VZICsgMjAsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNDAsXG4gICAgICAgIHZ5OiAzMCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICBzcHJpdGU6IHNwcixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnNwYXduQnVyc3RCdWJibGVzKGEueCwgdGhpcy5kaXZlLnN1cmZhY2VZICsgMjIsIDIyLCAweGZmYzZhOCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzUwLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zaG93T3ZlcmxheSgnZ2FtZW92ZXInKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVCYXJnZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQmFyZ2UgZ2VudGx5IHRyYWNrcyByaXNpbmcgYXJ0aWZhY3QgZmlyc3QsIG90aGVyd2lzZSBmb2xsb3dzIFJPViBob3Jpem9udGFsbHlcbiAgICBjb25zdCByaXNpbmcgPSB0aGlzLmFydGlmYWN0cy5maW5kKChhKSA9PiBhLnN0YXRlID09PSAncmlzaW5nJyk7XG4gICAgaWYgKHJpc2luZykge1xuICAgICAgdGhpcy5iYXJnZVRhcmdldFggPSBQaGFzZXIuTWF0aC5DbGFtcChyaXNpbmcueCArIDExNSwgMjIwLCB0aGlzLmRpdmUud29ybGRXaWR0aCAtIDIyMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmFyZ2VUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5yb3ZYICsgOTAsIDIyMCwgdGhpcy5kaXZlLndvcmxkV2lkdGggLSAyMjApO1xuICAgIH1cblxuICAgIGNvbnN0IG1heEJhcmdlU3BlZWQgPSByaXNpbmcgPyAyMTAgOiAxMjA7XG4gICAgY29uc3QgZHggPSB0aGlzLmJhcmdlVGFyZ2V0WCAtIHRoaXMuYmFyZ2VYO1xuICAgIGNvbnN0IHN0ZXAgPSBQaGFzZXIuTWF0aC5DbGFtcChkeCwgLW1heEJhcmdlU3BlZWQgKiBkdCwgbWF4QmFyZ2VTcGVlZCAqIGR0KTtcbiAgICB0aGlzLmJhcmdlWCArPSBzdGVwO1xuXG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS45KSAqIDMuMjtcbiAgICBjb25zdCByb2NrID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4zNSkgKiAxLjQ7XG4gICAgdGhpcy5iYXJnZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmJhcmdlWCwgdGhpcy5kaXZlLnN1cmZhY2VZICsgYm9iKS5zZXRBbmdsZShyb2NrKTtcblxuICAgIGlmICh0aGlzLmNyYW5lQ2xhc3BGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuY3JhbmVDbGFzcEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5jcmFuZUNsYXNwRmxhc2ggLSBkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWZW50cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMudmVudHMpIHtcbiAgICAgIHYuYnViYmxlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodi5idWJibGVUaW1lciA8PSAwKSB7XG4gICAgICAgIHYuYnViYmxlVGltZXIgPSAwLjExO1xuICAgICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgICAgeDogdi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYsXG4gICAgICAgICAgeTogdi55IC0gOTAsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICAgIHZ5OiAtKDc1ICsgTWF0aC5yYW5kb20oKSAqIDQ1KSxcbiAgICAgICAgICByYWRpdXM6IDMgKyBNYXRoLnJhbmRvbSgpICogNC41LFxuICAgICAgICAgIGFscGhhOiAwLjc4LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogdi5jb25maWcuc3RyZW5ndGggLyA5NSxcbiAgICAgICAgICB0aW50OiBNYXRoLnJhbmRvbSgpIDwgMC4zNSA/IDB4ZmZkMjhhIDogMHg5Y2Y3ZmYsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3VycmVudHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY3VyIG9mIHRoaXMuY3VycmVudHMpIHtcbiAgICAgIGN1ci5waGFzZSArPSBkdCAqIDIuMjtcbiAgICAgIGNvbnN0IGRpciA9IGN1ci5jb25maWcudnggPj0gMCA/IDEgOiAtMTtcbiAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5hYnMoY3VyLmNvbmZpZy52eCkgKiAxLjQ1O1xuICAgICAgZm9yIChjb25zdCBwIG9mIGN1ci5wYXJ0aWNsZXMpIHtcbiAgICAgICAgcC54ICs9IGRpciAqIHNwZWVkICogZHQ7XG4gICAgICAgIGlmIChwLnggPiBjdXIuY29uZmlnLndpZHRoKSBwLnggLT0gY3VyLmNvbmZpZy53aWR0aDtcbiAgICAgICAgaWYgKHAueCA8IDApIHAueCArPSBjdXIuY29uZmlnLndpZHRoO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudEVmZmVjdHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFVwZGF0ZSBidWJibGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYnViYmxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYnViYmxlc1tpXTtcbiAgICAgIGIubGlmZSArPSBkdDtcbiAgICAgIGIueCArPSAoYi52eCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQgKyBpKSAqIDcpICogZHQ7XG4gICAgICBiLnkgKz0gYi52eSAqIGR0O1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUgfHwgYi55IDw9IHRoaXMuZGl2ZS5zdXJmYWNlWSArIDQpIHtcbiAgICAgICAgdGhpcy5idWJibGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBLZWVwIHN1YnRsZSBhbWJpZW50IGJ1YmJsZXMgcG9wdWxhdGVkXG4gICAgaWYgKHRoaXMuYnViYmxlcy5sZW5ndGggPCAyOCAmJiBNYXRoLnJhbmRvbSgpIDwgMC4yNSkge1xuICAgICAgdGhpcy5idWJibGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5kaXZlLndvcmxkV2lkdGgsXG4gICAgICAgIHk6IHRoaXMuZGl2ZS5zZWFiZWRZIC0gMTIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2LFxuICAgICAgICB2eTogLSgxOCArIE1hdGgucmFuZG9tKCkgKiAyMiksXG4gICAgICAgIHJhZGl1czogMS44ICsgTWF0aC5yYW5kb20oKSAqIDMuMixcbiAgICAgICAgYWxwaGE6IDAuMzIsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDYgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgdGludDogMHhiZWY1ZmYsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZ29sZGVuIHJpcHBsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5yaXBwbGVzW2ldO1xuICAgICAgci5saWZlICs9IGR0O1xuICAgICAgci5yeCArPSA5NSAqIGR0O1xuICAgICAgci5yeSArPSAxNiAqIGR0O1xuICAgICAgci5hbHBoYSA9IE1hdGgubWF4KDAsIDEgLSByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgaWYgKHIubGlmZSA+PSByLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURlYnJpc0FuZEJhbm5lcnMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmRlYnJpcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZCA9IHRoaXMuZGVicmlzW2ldO1xuICAgICAgZC5saWZlICs9IGR0O1xuICAgICAgZC52eSArPSAxMjAgKiBkdDtcbiAgICAgIGQudnggKj0gTWF0aC5leHAoLTEuNSAqIGR0KTtcbiAgICAgIGQueCArPSBkLnZ4ICogZHQ7XG4gICAgICBkLnkgKz0gZC52eSAqIGR0O1xuICAgICAgZC5yb3QgKz0gZC52cm90ICogZHQ7XG4gICAgICBkLnNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24oZC54LCBkLnkpXG4gICAgICAgIC5zZXRSb3RhdGlvbihkLnJvdClcbiAgICAgICAgLnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBkLmxpZmUgLyBkLm1heExpZmUpKTtcbiAgICAgIGlmIChkLmxpZmUgPj0gZC5tYXhMaWZlKSB7XG4gICAgICAgIGQuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5kZWJyaXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmJhbm5lcnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJhbm5lcnNbaV07XG4gICAgICBiLmxpZmUgKz0gZHQ7XG4gICAgICBiLnRleHQueSArPSBiLnZ5ICogZHQ7XG4gICAgICBiLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGIubGlmZSAvIGIubWF4TGlmZSkpO1xuICAgICAgaWYgKGIubGlmZSA+PSBiLm1heExpZmUpIHtcbiAgICAgICAgYi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5iYW5uZXJzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmxkR3JhcGhpY3MoKTogdm9pZCB7XG4gICAgLy8gMS4gQW5pbWF0ZWQgc3VuYmVhbXMgcGllcmNpbmcgZnJvbSBzdXJmYWNlXG4gICAgdGhpcy5zdW5iZWFtR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgYmVhbUNvdW50ID0gNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJlYW1Db3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBieCA9IDIyMCArIGkgKiAzNjAgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjM1ICsgaSkgKiAzODtcbiAgICAgIGNvbnN0IHRvcFcgPSA1NSArIChpICUgMikgKiAyNTtcbiAgICAgIGNvbnN0IGJvdFcgPSB0b3BXICogMy4xO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjA1NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNyArIGkgKiAxLjQpICogMC4wMjtcbiAgICAgIHRoaXMuc3VuYmVhbUdmeC5maWxsU3R5bGUoMHhmZmY0YzIsIGFscGhhKTtcbiAgICAgIHRoaXMuc3VuYmVhbUdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuc3VuYmVhbUdmeC5tb3ZlVG8oYnggLSB0b3BXIC8gMiwgdGhpcy5kaXZlLnN1cmZhY2VZIC0gMTApO1xuICAgICAgdGhpcy5zdW5iZWFtR2Z4LmxpbmVUbyhieCArIHRvcFcgLyAyLCB0aGlzLmRpdmUuc3VyZmFjZVkgLSAxMCk7XG4gICAgICB0aGlzLnN1bmJlYW1HZngubGluZVRvKGJ4ICsgMTUwICsgYm90VyAvIDIsIHRoaXMuZGl2ZS5zZWFiZWRZKTtcbiAgICAgIHRoaXMuc3VuYmVhbUdmeC5saW5lVG8oYnggKyAxNTAgLSBib3RXIC8gMiwgdGhpcy5kaXZlLnNlYWJlZFkpO1xuICAgICAgdGhpcy5zdW5iZWFtR2Z4LmNsb3NlUGF0aCgpO1xuICAgICAgdGhpcy5zdW5iZWFtR2Z4LmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gVW5kZXJ3YXRlciB0cmVuY2ggY3VycmVudHNcbiAgICB0aGlzLmN1cnJlbnRHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGN1ciBvZiB0aGlzLmN1cnJlbnRzKSB7XG4gICAgICBjb25zdCBjID0gY3VyLmNvbmZpZztcbiAgICAgIGNvbnN0IGRpciA9IGMudnggPj0gMCA/IDEgOiAtMTtcbiAgICAgIHRoaXMuY3VycmVudEdmeC5maWxsU3R5bGUoMHgzYWQ2ZTgsIDAuMDgpO1xuICAgICAgdGhpcy5jdXJyZW50R2Z4LmZpbGxSb3VuZGVkUmVjdChjLngsIGMueSAtIGMuaGVpZ2h0IC8gMiwgYy53aWR0aCwgYy5oZWlnaHQsIDI0KTtcblxuICAgICAgZm9yIChjb25zdCBwIG9mIGN1ci5wYXJ0aWNsZXMpIHtcbiAgICAgICAgY29uc3QgcHggPSBjLnggKyBwLng7XG4gICAgICAgIGNvbnN0IHB5ID0gYy55ICsgcC55ICsgTWF0aC5zaW4oY3VyLnBoYXNlICsgcC54ICogMC4wMikgKiA3O1xuICAgICAgICB0aGlzLmN1cnJlbnRHZngubGluZVN0eWxlKDIuMiwgMHg5Y2Y3ZmYsIHAuYWxwaGEgKiAwLjY1KTtcbiAgICAgICAgdGhpcy5jdXJyZW50R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLmN1cnJlbnRHZngubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIHRoaXMuY3VycmVudEdmeC5saW5lVG8ocHggKyBkaXIgKiBwLmxlbiwgcHkpO1xuICAgICAgICAvLyB0aW55IGZsb3cgYXJyb3doZWFkXG4gICAgICAgIHRoaXMuY3VycmVudEdmeC5saW5lVG8ocHggKyBkaXIgKiAocC5sZW4gLSA2KSwgcHkgLSA0KTtcbiAgICAgICAgdGhpcy5jdXJyZW50R2Z4Lm1vdmVUbyhweCArIGRpciAqIHAubGVuLCBweSk7XG4gICAgICAgIHRoaXMuY3VycmVudEdmeC5saW5lVG8ocHggKyBkaXIgKiAocC5sZW4gLSA2KSwgcHkgKyA0KTtcbiAgICAgICAgdGhpcy5jdXJyZW50R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBST1YgSGVhZGxpZ2h0IGJlYW1cbiAgICB0aGlzLmJlYW1HZnguY2xlYXIoKTtcbiAgICBjb25zdCBkaXJTaWduID0gdGhpcy5yb3ZGYWNpbmdSaWdodCA/IDEgOiAtMTtcbiAgICBjb25zdCBsYW1wWCA9IHRoaXMucm92WCArIGRpclNpZ24gKiAzMDtcbiAgICBjb25zdCBsYW1wWSA9IHRoaXMucm92WSAtIDEyO1xuICAgIHRoaXMuYmVhbUdmeC5maWxsU3R5bGUoMHhmZmY0YjgsIDAuMTQpO1xuICAgIHRoaXMuYmVhbUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmJlYW1HZngubW92ZVRvKGxhbXBYLCBsYW1wWSk7XG4gICAgdGhpcy5iZWFtR2Z4LmxpbmVUbyhsYW1wWCArIGRpclNpZ24gKiAxOTUsIGxhbXBZIC0gNDgpO1xuICAgIHRoaXMuYmVhbUdmeC5saW5lVG8obGFtcFggKyBkaXJTaWduICogMTk1LCBsYW1wWSArIDYyKTtcbiAgICB0aGlzLmJlYW1HZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBPeHlnZW4gcmVmaWxsIGdsb3cgYXJvdW5kIFJPVlxuICAgIGlmICh0aGlzLm94eWdlblJlZmlsbGluZykge1xuICAgICAgdGhpcy5iZWFtR2Z4LmxpbmVTdHlsZSgzLCAweDgwZjlmZiwgMC41NSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDgpICogMC4yNSk7XG4gICAgICB0aGlzLmJlYW1HZnguc3Ryb2tlQ2lyY2xlKHRoaXMucm92WCwgdGhpcy5yb3ZZLCA0NCk7XG4gICAgfVxuXG4gICAgLy8gNC4gVGV0aGVyIGNhYmxlIGZyb20gYmFyZ2Ugd2luY2ggdG8gUk9WIChvciB2aWEgc25hZ2dlZCBjb3JhbClcbiAgICB0aGlzLnRldGhlckdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHdpbmNoWCA9IHRoaXMuYmFyZ2VYIC0gNDA7XG4gICAgY29uc3Qgd2luY2hZID0gdGhpcy5kaXZlLnN1cmZhY2VZICsgMTI7XG4gICAgY29uc3Qgcm92VG9wWCA9IHRoaXMucm92WDtcbiAgICBjb25zdCByb3ZUb3BZID0gdGhpcy5yb3ZZIC0gMjQ7XG5cbiAgICBpZiAodGhpcy5zbmFnZ2VkQ29yYWwpIHtcbiAgICAgIC8vIFRhdXQgY3JpbXNvbi1nb2xkIHRldGhlciBiZW50IGFyb3VuZCBjb3JhbCBzbmFnXG4gICAgICB0aGlzLnRldGhlckdmeC5saW5lU3R5bGUoMi42LCAweGZmN2I2YiwgMC45Mik7XG4gICAgICB0aGlzLnRldGhlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMudGV0aGVyR2Z4Lm1vdmVUbyh3aW5jaFgsIHdpbmNoWSk7XG4gICAgICB0aGlzLnRldGhlckdmeC5saW5lVG8odGhpcy5zbmFnZ2VkQ29yYWwueCwgdGhpcy5zbmFnZ2VkQ29yYWwueSk7XG4gICAgICB0aGlzLnRldGhlckdmeC5saW5lVG8ocm92VG9wWCwgcm92VG9wWSk7XG4gICAgICB0aGlzLnRldGhlckdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFNuYWcgd2FybmluZyByaW5nXG4gICAgICB0aGlzLnRldGhlckdmeC5saW5lU3R5bGUoMywgMHhmZjUyNTIsIDAuODUpO1xuICAgICAgdGhpcy50ZXRoZXJHZnguc3Ryb2tlQ2lyY2xlKFxuICAgICAgICB0aGlzLnNuYWdnZWRDb3JhbC54LFxuICAgICAgICB0aGlzLnNuYWdnZWRDb3JhbC55LFxuICAgICAgICAxOCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEyKSAqIDRcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdyYWNlZnVsIGN1cnZlZCBjYXRlbmFyeSBjYWJsZVxuICAgICAgdGhpcy50ZXRoZXJHZngubGluZVN0eWxlKDIuMiwgMHhkOGQxYjgsIDAuNjgpO1xuICAgICAgY29uc3QgbWlkWCA9ICh3aW5jaFggKyByb3ZUb3BYKSAvIDIgLSAyNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuMSk7XG4gICAgICBjb25zdCBtaWRZID0gKHdpbmNoWSArIHJvdlRvcFkpIC8gMiArIDM0O1xuICAgICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIoXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHdpbmNoWCwgd2luY2hZKSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIobWlkWCwgbWlkWSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHJvdlRvcFgsIHJvdlRvcFkpXG4gICAgICApO1xuICAgICAgY3VydmUuZHJhdyh0aGlzLnRldGhlckdmeCwgMjApO1xuICAgIH1cblxuICAgIC8vIENyYW5lIGhvb2sgY2F0Y2ggem9uZSBnbG93IHVuZGVyIGJhcmdlIGNyYW5lXG4gICAgY29uc3QgaG9va1ggPSB0aGlzLmJhcmdlWCAtIDExNTtcbiAgICBjb25zdCBob29rWSA9IHRoaXMuZGl2ZS5zdXJmYWNlWSArIDIwO1xuICAgIGlmICh0aGlzLmNyYW5lQ2xhc3BGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMudGV0aGVyR2Z4LmxpbmVTdHlsZSg0LCAweGZmZTQ3OCwgdGhpcy5jcmFuZUNsYXNwRmxhc2gpO1xuICAgICAgdGhpcy50ZXRoZXJHZnguc3Ryb2tlQ2lyY2xlKGhvb2tYLCBob29rWSwgMzQgKyAoMC42IC0gdGhpcy5jcmFuZUNsYXNwRmxhc2gpICogNDApO1xuICAgIH1cblxuICAgIC8vIDUuIEJ1YmJsZXNcbiAgICB0aGlzLmJ1YmJsZUdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1YmJsZXMpIHtcbiAgICAgIGNvbnN0IGZhZGUgPSAxIC0gYi5saWZlIC8gYi5tYXhMaWZlO1xuICAgICAgdGhpcy5idWJibGVHZnguZmlsbFN0eWxlKGIudGludCwgYi5hbHBoYSAqIGZhZGUgKiAwLjQ1KTtcbiAgICAgIHRoaXMuYnViYmxlR2Z4LmZpbGxDaXJjbGUoYi54LCBiLnksIGIucmFkaXVzKTtcbiAgICAgIHRoaXMuYnViYmxlR2Z4LmxpbmVTdHlsZSgxLCAweGZmZmZmZiwgYi5hbHBoYSAqIGZhZGUgKiAwLjgpO1xuICAgICAgdGhpcy5idWJibGVHZnguc3Ryb2tlQ2lyY2xlKGIueCwgYi55LCBiLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gNi4gQW5pbWF0ZWQgd2F0ZXIgc3VyZmFjZSB3YXZlIHJpYmJvblxuICAgIHRoaXMuc3VyZmFjZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3VyZmFjZUdmeC5saW5lU3R5bGUoMy41LCAweDljZjdmZiwgMC43Mik7XG4gICAgdGhpcy5zdXJmYWNlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHRoaXMuZGl2ZS53b3JsZFdpZHRoOyB4ICs9IDM2KSB7XG4gICAgICBjb25zdCB3eSA9IHRoaXMuZGl2ZS5zdXJmYWNlWSArIE1hdGguc2luKHggKiAwLjAyNSArIHRoaXMuZWxhcHNlZCAqIDIuNCkgKiAzLjU7XG4gICAgICBpZiAoeCA9PT0gMCkgdGhpcy5zdXJmYWNlR2Z4Lm1vdmVUbyh4LCB3eSk7XG4gICAgICBlbHNlIHRoaXMuc3VyZmFjZUdmeC5saW5lVG8oeCwgd3kpO1xuICAgIH1cbiAgICB0aGlzLnN1cmZhY2VHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gNy4gR29sZGVuIHN1cmZhY2UgcmlwcGxlcyBvbiBzdWNjZXNzZnVsIGRlbGl2ZXJ5XG4gICAgdGhpcy5yaXBwbGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICB0aGlzLnJpcHBsZUdmeC5saW5lU3R5bGUoMywgMHhmZmUxNjksIHIuYWxwaGEpO1xuICAgICAgdGhpcy5yaXBwbGVHZnguc3Ryb2tlRWxsaXBzZShyLngsIHIueSwgci5yeCAqIDIsIHIucnkgKiAyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdPeHlnZW5CYXIoKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuc2NhbGUud2lkdGggPCA3NjAgfHwgdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODA7XG4gICAgY29uc3Qgc2FmZU0gPSBjb21wYWN0ID8gMTIgOiAxODtcbiAgICBjb25zdCBiYXJYID0gc2FmZU0gKyAxMjtcbiAgICBjb25zdCBiYXJZID0gc2FmZU0gKyAoY29tcGFjdCA/IDI1IDogMjgpO1xuICAgIGNvbnN0IGJhclcgPSBjb21wYWN0ID8gMTgyIDogMjE0O1xuICAgIGNvbnN0IGJhckggPSAxMDtcblxuICAgIHRoaXMub3h5Z2VuQmFyR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5veHlnZW5CYXJHZnguZmlsbFN0eWxlKDB4MGIzNTRhLCAxKTtcbiAgICB0aGlzLm94eWdlbkJhckdmeC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNSk7XG5cbiAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5veHlnZW4gLyAxMDAsIDAsIDEpO1xuICAgIGNvbnN0IGNvbCA9IHRoaXMub3h5Z2VuUmVmaWxsaW5nXG4gICAgICA/IDB4N2VmZmQ0XG4gICAgICA6IGZyYWMgPiAwLjM1XG4gICAgICAgID8gMHg0NWQ5ZjVcbiAgICAgICAgOiBmcmFjID4gMC4xOFxuICAgICAgICAgID8gMHhmZmI3NGRcbiAgICAgICAgICA6IDB4ZmY1MjUyO1xuICAgIHRoaXMub3h5Z2VuQmFyR2Z4LmZpbGxTdHlsZShjb2wsIDEpO1xuICAgIHRoaXMub3h5Z2VuQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCg0LCBiYXJXICogZnJhYyksIGJhckgsIDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGVsZW1ldHJ5R2F1Z2UoKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuc2NhbGUud2lkdGggPCA3NjAgfHwgdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODA7XG4gICAgY29uc3Qgc2FmZU0gPSBjb21wYWN0ID8gMTIgOiAxODtcbiAgICBjb25zdCBjb25XID0gTWF0aC5taW4odGhpcy5zY2FsZS53aWR0aCAtIHNhZmVNICogMiwgY29tcGFjdCA/IDU4MCA6IDY4MCk7XG4gICAgY29uc3QgZ2F1Z2VYID0gMTQ7XG4gICAgY29uc3QgZ2F1Z2VZID0gY29tcGFjdCA/IDY0IDogNzI7XG4gICAgY29uc3QgZ2F1Z2VXID0gTWF0aC5tYXgoMTIwLCBjb25XIC0gKGNvbXBhY3QgPyAyNDggOiAyNjgpKTtcbiAgICBjb25zdCBnYXVnZUggPSAxNjtcblxuICAgIHRoaXMuZ2F1Z2VHZnguY2xlYXIoKTtcbiAgICAvLyBUcmFjayBiYWNrZ3JvdW5kXG4gICAgdGhpcy5nYXVnZUdmeC5maWxsU3R5bGUoMHgwYTJlNDIsIDEpO1xuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFJvdW5kZWRSZWN0KGdhdWdlWCwgZ2F1Z2VZLCBnYXVnZVcsIGdhdWdlSCwgNik7XG5cbiAgICAvLyBUaHJlZSBjb2xvcmVkIEFyY2hpbWVkZXMgem9uZXM6IDAuLjEuMCAoc3R1Y2sgYmx1ZSksIDEuMC4uMS4zOCAoc2FmZSBncmVlbiksIDEuMzguLjIuMCAoZGFuZ2VyIHJlZClcbiAgICBjb25zdCBzdHVja1cgPSBnYXVnZVcgKiAwLjU7XG4gICAgY29uc3Qgc2FmZVcgPSBnYXVnZVcgKiAwLjE5O1xuICAgIGNvbnN0IGRhbmdlclcgPSBnYXVnZVcgLSBzdHVja1cgLSBzYWZlVztcblxuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKDB4MWY2ZThjLCAwLjU1KTtcbiAgICB0aGlzLmdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChnYXVnZVgsIGdhdWdlWSwgc3R1Y2tXLCBnYXVnZUgsIHsgdGw6IDYsIGJsOiA2LCB0cjogMCwgYnI6IDAgfSk7XG4gICAgdGhpcy5nYXVnZUdmeC5maWxsU3R5bGUoMHgyZWNjNzEsIDAuNjUpO1xuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFJlY3QoZ2F1Z2VYICsgc3R1Y2tXLCBnYXVnZVksIHNhZmVXLCBnYXVnZUgpO1xuICAgIHRoaXMuZ2F1Z2VHZnguZmlsbFN0eWxlKDB4ZTc0YzNjLCAwLjY1KTtcbiAgICB0aGlzLmdhdWdlR2Z4LmZpbGxSb3VuZGVkUmVjdChnYXVnZVggKyBzdHVja1cgKyBzYWZlVywgZ2F1Z2VZLCBkYW5nZXJXLCBnYXVnZUgsIHtcbiAgICAgIHRsOiAwLFxuICAgICAgYmw6IDAsXG4gICAgICB0cjogNixcbiAgICAgIGJyOiA2LFxuICAgIH0pO1xuXG4gICAgLy8gRXF1aWxpYnJpdW0gbm90Y2ggKEZfYiA9IFcpXG4gICAgdGhpcy5nYXVnZUdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuOSk7XG4gICAgdGhpcy5nYXVnZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdhdWdlR2Z4Lm1vdmVUbyhnYXVnZVggKyBzdHVja1csIGdhdWdlWSAtIDIpO1xuICAgIHRoaXMuZ2F1Z2VHZngubGluZVRvKGdhdWdlWCArIHN0dWNrVywgZ2F1Z2VZICsgZ2F1Z2VIICsgMik7XG4gICAgdGhpcy5nYXVnZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDdXJyZW50IG5lZWRsZSBpZiBhcnRpZmFjdCBpcyBmb2N1c2VkXG4gICAgY29uc3QgYSA9IHRoaXMuZm9jdXNlZEFydGlmYWN0O1xuICAgIGlmIChhICYmIGEuYmFnQXR0YWNoZWQgJiYgYS5zdGF0ZSAhPT0gJ2NhcHR1cmVkJyAmJiBhLnN0YXRlICE9PSAnc21hc2hlZCcpIHtcbiAgICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoYS5idW95YW50Rm9yY2VOIC8gYS53ZWlnaHROLCAwLCAyLjApO1xuICAgICAgY29uc3QgbnggPSBnYXVnZVggKyAocmF0aW8gLyAyLjApICogZ2F1Z2VXO1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsU3R5bGUoMHhmZmU1N2YsIDEpO1xuICAgICAgdGhpcy5nYXVnZUdmeC5maWxsUm91bmRlZFJlY3QobnggLSAzLCBnYXVnZVkgLSA0LCA2LCBnYXVnZUggKyA4LCAzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG8yUGN0ID0gTWF0aC5yb3VuZCh0aGlzLm94eWdlbik7XG4gICAgdGhpcy5veHlnZW5UZXh0LnNldFRleHQodGhpcy5veHlnZW5SZWZpbGxpbmcgPyBgT1x1MjA4MiAke28yUGN0fSUgXHUyNUIyYCA6IGBPXHUyMDgyICR7bzJQY3R9JWApO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldFRleHQoYEhVTEwgJHsnXHUyNjY1Jy5yZXBlYXQodGhpcy5saXZlcyl9JHsnXHUyNjYxJy5yZXBlYXQoTWF0aC5tYXgoMCwgMyAtIHRoaXMubGl2ZXMpKX1gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG5cbiAgICBjb25zdCByZWNvdmVyZWQgPSB0aGlzLmFydGlmYWN0cy5maWx0ZXIoKGEpID0+IGEuc3RhdGUgPT09ICdjYXB0dXJlZCcpLmxlbmd0aDtcbiAgICB0aGlzLnNhbHZhZ2VDb3VudFRleHQuc2V0VGV4dChgU0FMVkFHRUQgJHtyZWNvdmVyZWR9LyR7dGhpcy5hcnRpZmFjdHMubGVuZ3RofWApO1xuXG4gICAgdGhpcy5kcmF3T3h5Z2VuQmFyKCk7XG5cbiAgICAvLyBVcGRhdGUgQXJjaGltZWRlcyBUZWxlbWV0cnkgQ29uc29sZVxuICAgIGNvbnN0IGEgPSB0aGlzLmZvY3VzZWRBcnRpZmFjdDtcbiAgICBpZiAodGhpcy5zbmFnZ2VkQ29yYWwpIHtcbiAgICAgIHRoaXMuYnRuQXR0YWNoQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5idG5EZWZsYXRlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5idG5JbmZsYXRlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5idG5VbnRhbmdsZUNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSBpZiAoYSAmJiBhLnN0YXRlICE9PSAnY2FwdHVyZWQnICYmIGEuc3RhdGUgIT09ICdzbWFzaGVkJykge1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5yb3ZYLCB0aGlzLnJvdlksIGEueCwgYS55IC0gMzUpO1xuICAgICAgY29uc3QgaW5SYW5nZSA9IGRpc3QgPD0gSU5URVJBQ1RfUkFOR0UgKiAxLjQ1O1xuICAgICAgdGhpcy5idG5VbnRhbmdsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYnRuQXR0YWNoQ29udGFpbmVyLnNldFZpc2libGUoIWEuYmFnQXR0YWNoZWQgJiYgaW5SYW5nZSk7XG4gICAgICB0aGlzLmJ0bkRlZmxhdGVDb250YWluZXIuc2V0VmlzaWJsZShhLmJhZ0F0dGFjaGVkICYmIGluUmFuZ2UpO1xuICAgICAgdGhpcy5idG5JbmZsYXRlQ29udGFpbmVyLnNldFZpc2libGUoYS5iYWdBdHRhY2hlZCAmJiBpblJhbmdlKTtcblxuICAgICAgdGhpcy5jb25zb2xlVGl0bGVUZXh0LnNldFRleHQoYCR7YS5jb25maWcubmFtZS50b1VwcGVyQ2FzZSgpfSBcdTAwQjcgJHthLmNvbmZpZy5tYXNzS2d9IGtnYCk7XG4gICAgICBjb25zdCBmYiA9IE1hdGgucm91bmQoYS5idW95YW50Rm9yY2VOKTtcbiAgICAgIGNvbnN0IHZvbEwgPSBNYXRoLnJvdW5kKGEuZGlzcGxhY2VkVm9sTTMgKiAxMDAwKTtcbiAgICAgIHRoaXMuY29uc29sZVZhbHVlc1RleHQuc2V0VGV4dChcbiAgICAgICAgYFcgJHthLndlaWdodE59TiBcdTAwQjcgRl9iICR7ZmJ9TiBcdTAwQjcgViAke2EuZGlzcGxhY2VkVm9sTTMudG9GaXhlZCgyKX1tXHUwMEIzICgke3ZvbEx9TClgXG4gICAgICApO1xuXG4gICAgICBjb25zdCByYXRpbyA9IGEuYnVveWFudEZvcmNlTiAvIGEud2VpZ2h0TjtcbiAgICAgIGlmICghYS5iYWdBdHRhY2hlZCkge1xuICAgICAgICB0aGlzLmNvbnNvbGVTdGF0dXNUZXh0LnNldFRleHQoJ05PIEJBRycpLnNldENvbG9yKCcjZmZlMzliJyk7XG4gICAgICB9IGVsc2UgaWYgKHJhdGlvIDw9IDEuMDEpIHtcbiAgICAgICAgdGhpcy5jb25zb2xlU3RhdHVzVGV4dC5zZXRUZXh0KCdTVFVDSyAoRl9iIDwgVyknKS5zZXRDb2xvcignIzgwZDhmZicpO1xuICAgICAgfSBlbHNlIGlmIChyYXRpbyA8PSBTQUZFX01BWF9SQVRJTykge1xuICAgICAgICB0aGlzLmNvbnNvbGVTdGF0dXNUZXh0LnNldFRleHQoJ1NBRkUgTElGVCEnKS5zZXRDb2xvcignIzY5ZjBhZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jb25zb2xlU3RhdHVzVGV4dC5zZXRUZXh0KCdPVkVSLUJVT1lBTlQhJykuc2V0Q29sb3IoJyNmZjZlNjEnKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5BdHRhY2hDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmJ0bkRlZmxhdGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmJ0bkluZmxhdGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmJ0blVudGFuZ2xlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jb25zb2xlVGl0bGVUZXh0LnNldFRleHQoJ0FSQ0hJTUVERVMgQlVPWUFOQ1kgVEVMRU1FVFJZJyk7XG4gICAgICB0aGlzLmNvbnNvbGVWYWx1ZXNUZXh0LnNldFRleHQoJ1BpbG90IFJPViBuZWFyIGEgc2VhYmVkIGFydGlmYWN0IHRvIHNjYW4gJiBhdHRhY2ggbGlmdCBiYWcnKTtcbiAgICAgIHRoaXMuY29uc29sZVN0YXR1c1RleHQuc2V0VGV4dCgnU0NBTk5JTkcnKS5zZXRDb2xvcignI2EzZjdkNCcpO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd1RlbGVtZXRyeUdhdWdlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRGl2ZUNvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5hcnRpZmFjdHMuZmlsdGVyKFxuICAgICAgKGEpID0+IGEuc3RhdGUgIT09ICdjYXB0dXJlZCcgJiYgYS5zdGF0ZSAhPT0gJ3NtYXNoZWQnXG4gICAgKS5sZW5ndGg7XG4gICAgaWYgKHJlbWFpbmluZyA9PT0gMCAmJiB0aGlzLmxpdmVzID4gMCkge1xuICAgICAgaWYgKHRoaXMuZGl2ZUluZGV4ICsgMSA8IERJVkVTLmxlbmd0aCkge1xuICAgICAgICB0aGlzLnNob3dPdmVybGF5KCdkaXZlX2NsZWFyJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNob3dPdmVybGF5KCd2aWN0b3J5Jyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0QnViYmxlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgdGludDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLmJ1YmJsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyOCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzUsXG4gICAgICAgIHZ5OiAtKDQ1ICsgTWF0aC5yYW5kb20oKSAqIDU1KSxcbiAgICAgICAgcmFkaXVzOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMy44LFxuICAgICAgICBhbHBoYTogMC44NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuNyxcbiAgICAgICAgdGludCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CYW5uZXIoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDQxZDJjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDUwKTtcbiAgICBpZiAodGhpcy51aUNhbWVyYSkgdGhpcy51aUNhbWVyYS5pZ25vcmUodHh0KTtcbiAgICB0aGlzLmJhbm5lcnMucHVzaCh7XG4gICAgICB0ZXh0OiB0eHQsXG4gICAgICB2eTogLTM4LFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDEuNTUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvaW50VG9TZWdtZW50RGlzdGFuY2UoXG4gICAgcHg6IG51bWJlcixcbiAgICBweTogbnVtYmVyLFxuICAgIGF4OiBudW1iZXIsXG4gICAgYXk6IG51bWJlcixcbiAgICBieDogbnVtYmVyLFxuICAgIGJ5OiBudW1iZXJcbiAgKTogbnVtYmVyIHtcbiAgICBjb25zdCBhYnggPSBieCAtIGF4O1xuICAgIGNvbnN0IGFieSA9IGJ5IC0gYXk7XG4gICAgY29uc3QgbGVuU3EgPSBhYnggKiBhYnggKyBhYnkgKiBhYnk7XG4gICAgaWYgKGxlblNxIDwgMWUtNikgcmV0dXJuIE1hdGguaHlwb3QocHggLSBheCwgcHkgLSBheSk7XG4gICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCgocHggLSBheCkgKiBhYnggKyAocHkgLSBheSkgKiBhYnkpIC8gbGVuU3EsIDAsIDEpO1xuICAgIHJldHVybiBNYXRoLmh5cG90KHB4IC0gKGF4ICsgdCAqIGFieCksIHB5IC0gKGF5ICsgdCAqIGFieSkpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCByZWNvdmVyZWQgPSB0aGlzLmFydGlmYWN0cy5maWx0ZXIoKGEpID0+IGEuc3RhdGUgPT09ICdjYXB0dXJlZCcpLmxlbmd0aDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgZGl2ZTogdGhpcy5kaXZlPy5kaXZlTnVtYmVyID8/IDEsXG4gICAgICByZWNvdmVyZWRDb3VudDogcmVjb3ZlcmVkLFxuICAgICAgdG90YWxBcnRpZmFjdHM6IHRoaXMuYXJ0aWZhY3RzLmxlbmd0aCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMucm92WCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5yb3ZZKSxcbiAgICAgICAgdng6IE1hdGgucm91bmQodGhpcy5yb3ZWeCksXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHRoaXMucm92VnkpLFxuICAgICAgICBveHlnZW46IE1hdGgucm91bmQodGhpcy5veHlnZW4pLFxuICAgICAgICBzbmFnZ2VkOiBCb29sZWFuKHRoaXMuc25hZ2dlZENvcmFsKSxcbiAgICAgICAgbmVhckFydGlmYWN0SWQ6IHRoaXMuZm9jdXNlZEFydGlmYWN0Py5jb25maWcuaWQgPz8gbnVsbCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImV4cG9ydCBjb25zdCBSSE9fU0VBV0FURVIgPSAxMDI1OyAvLyBrZy9tXHUwMEIzXG5leHBvcnQgY29uc3QgR1JBVklUWSA9IDkuODsgLy8gbS9zXHUwMEIyXG5cbmV4cG9ydCB0eXBlIEdhbWVTY3JlZW4gPSAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2RpdmVfY2xlYXInIHwgJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IHR5cGUgQXJ0aWZhY3RLaW5kID0gJ2FtcGhvcmEnIHwgJ2NoZXN0JyB8ICdzdGF0dWUnO1xuXG5leHBvcnQgdHlwZSBBcnRpZmFjdFN0YXRlID1cbiAgfCAnc2VhYmVkJ1xuICB8ICdiYWdfYXR0YWNoZWQnXG4gIHwgJ3Jpc2luZydcbiAgfCAnY2FwdHVyZWQnXG4gIHwgJ3NtYXNoZWQnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEFydGlmYWN0Q29uZmlnIHtcbiAgaWQ6IHN0cmluZztcbiAga2luZDogQXJ0aWZhY3RLaW5kO1xuICBuYW1lOiBzdHJpbmc7XG4gIHg6IG51bWJlcjsgLy8gd29ybGQgWFxuICBtYXNzS2c6IG51bWJlcjsgLy8ga2dcbiAgcG9pbnRzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmVudENvbmZpZyB7XG4gIHg6IG51bWJlcjtcbiAgc3RyZW5ndGg6IG51bWJlcjsgLy8gYnViYmxlIGhlaWdodCBpbiBweFxufVxuXG5leHBvcnQgaW50ZXJmYWNlIENvcmFsQ29uZmlnIHtcbiAgeDogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEN1cnJlbnRDb25maWcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7IC8vIGhvcml6b250YWwgcHVzaCBweC9zXG4gIHZ5OiBudW1iZXI7IC8vIHNsaWdodCB2ZXJ0aWNhbCBzd2lybCBweC9zXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGl2ZUNvbmZpZyB7XG4gIGRpdmVOdW1iZXI6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgZGVwdGhMYWJlbDogc3RyaW5nO1xuICB3b3JsZFdpZHRoOiBudW1iZXI7XG4gIHdvcmxkSGVpZ2h0OiBudW1iZXI7XG4gIHN1cmZhY2VZOiBudW1iZXI7XG4gIHNlYWJlZFk6IG51bWJlcjtcbiAgb3h5Z2VuRHJhaW5SYXRlOiBudW1iZXI7IC8vICUgcGVyIHNlY29uZFxuICBhcnRpZmFjdHM6IEFydGlmYWN0Q29uZmlnW107XG4gIHZlbnRzOiBWZW50Q29uZmlnW107XG4gIGNvcmFsczogQ29yYWxDb25maWdbXTtcbiAgY3VycmVudHM6IEN1cnJlbnRDb25maWdbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTbmFwc2hvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBveHlnZW46IG51bWJlcjtcbiAgc25hZ2dlZDogYm9vbGVhbjtcbiAgbmVhckFydGlmYWN0SWQ6IHN0cmluZyB8IG51bGw7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IEdhbWVTY3JlZW47XG4gIHNjb3JlOiBudW1iZXI7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBkaXZlOiBudW1iZXI7XG4gIHJlY292ZXJlZENvdW50OiBudW1iZXI7XG4gIHRvdGFsQXJ0aWZhY3RzOiBudW1iZXI7XG4gIHBsYXllcjogUGxheWVyU25hcHNob3Q7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydEdhbWU/OiAoKSA9PiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICAgIHBpbGxvd2ZvcnQ/OiB7XG4gICAgICBzdG9yYWdlPzoge1xuICAgICAgICBnZXQoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICAgICAgfTtcbiAgICAgIGdhbWVwYWQ/OiB7XG4gICAgICAgIHNldENvbnRyb2xzKGNvbmZpZzogdW5rbm93bik6IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBEaXZlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBESVZFUzogRGl2ZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgZGl2ZU51bWJlcjogMSxcbiAgICB0aXRsZTogJ1N1bmxpdCBTaGVsZicsXG4gICAgZGVwdGhMYWJlbDogJzQwbSBEZXB0aCcsXG4gICAgd29ybGRXaWR0aDogMTY4MCxcbiAgICB3b3JsZEhlaWdodDogOTIwLFxuICAgIHN1cmZhY2VZOiAxNjUsXG4gICAgc2VhYmVkWTogODI1LFxuICAgIG94eWdlbkRyYWluUmF0ZTogMS43NSxcbiAgICBhcnRpZmFjdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMV9hMScsXG4gICAgICAgIGtpbmQ6ICdhbXBob3JhJyxcbiAgICAgICAgbmFtZTogJ1RlcnJhY290dGEgQW1waG9yYScsXG4gICAgICAgIHg6IDUyMCxcbiAgICAgICAgbWFzc0tnOiAyMDUsIC8vIFZfZXEgPSAwLjIwMCBtXHUwMEIzXG4gICAgICAgIHBvaW50czogMjUwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMV9hMicsXG4gICAgICAgIGtpbmQ6ICdhbXBob3JhJyxcbiAgICAgICAgbmFtZTogJ0Jhcm5hY2xlZCBBbXBob3JhJyxcbiAgICAgICAgeDogOTIwLFxuICAgICAgICBtYXNzS2c6IDI1NiwgLy8gVl9lcSA9IDAuMjUwIG1cdTAwQjNcbiAgICAgICAgcG9pbnRzOiAzMDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QxX2EzJyxcbiAgICAgICAga2luZDogJ2NoZXN0JyxcbiAgICAgICAgbmFtZTogJ0lyb25ib3VuZCBDaGVzdCcsXG4gICAgICAgIHg6IDEzMjAsXG4gICAgICAgIG1hc3NLZzogMzU5LCAvLyBWX2VxID0gMC4zNTAgbVx1MDBCM1xuICAgICAgICBwb2ludHM6IDQ1MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB2ZW50czogW1xuICAgICAgeyB4OiAzMTAsIHN0cmVuZ3RoOiAyNTAgfSxcbiAgICAgIHsgeDogMTEyMCwgc3RyZW5ndGg6IDI2MCB9LFxuICAgIF0sXG4gICAgY29yYWxzOiBbXG4gICAgICB7IHg6IDcyMCwgc2NhbGU6IDAuNDIgfSxcbiAgICBdLFxuICAgIGN1cnJlbnRzOiBbXG4gICAgICB7IHg6IDY0MCwgeTogNDYwLCB3aWR0aDogNDIwLCBoZWlnaHQ6IDExMCwgdng6IDU4LCB2eTogLTggfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgZGl2ZU51bWJlcjogMixcbiAgICB0aXRsZTogJ0NvcmFsIENhbnlvbicsXG4gICAgZGVwdGhMYWJlbDogJzc1bSBEZXB0aCcsXG4gICAgd29ybGRXaWR0aDogMTkyMCxcbiAgICB3b3JsZEhlaWdodDogMTAyMCxcbiAgICBzdXJmYWNlWTogMTY1LFxuICAgIHNlYWJlZFk6IDkyMCxcbiAgICBveHlnZW5EcmFpblJhdGU6IDIuMTUsXG4gICAgYXJ0aWZhY3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDJfYTEnLFxuICAgICAgICBraW5kOiAnYW1waG9yYScsXG4gICAgICAgIG5hbWU6ICdHaWxkZWQgQW1waG9yYScsXG4gICAgICAgIHg6IDQyMCxcbiAgICAgICAgbWFzc0tnOiAyNDYsIC8vIFZfZXEgPSAwLjI0MCBtXHUwMEIzXG4gICAgICAgIHBvaW50czogMzAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMl9hMicsXG4gICAgICAgIGtpbmQ6ICdjaGVzdCcsXG4gICAgICAgIG5hbWU6ICdNZXJjaGFudCBDaGVzdCcsXG4gICAgICAgIHg6IDg2MCxcbiAgICAgICAgbWFzc0tnOiAzOTAsIC8vIFZfZXEgPSAwLjM4MCBtXHUwMEIzXG4gICAgICAgIHBvaW50czogNDUwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMl9hMycsXG4gICAgICAgIGtpbmQ6ICdzdGF0dWUnLFxuICAgICAgICBuYW1lOiAnU2VhZmFyZXIgU3RhdHVlJyxcbiAgICAgICAgeDogMTI2MCxcbiAgICAgICAgbWFzc0tnOiA1MTMsIC8vIFZfZXEgPSAwLjUwMCBtXHUwMEIzXG4gICAgICAgIHBvaW50czogNjAwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkMl9hNCcsXG4gICAgICAgIGtpbmQ6ICdjaGVzdCcsXG4gICAgICAgIG5hbWU6ICdDYXB0YWluIFN0cm9uZ2JveCcsXG4gICAgICAgIHg6IDE2MjAsXG4gICAgICAgIG1hc3NLZzogNDUxLCAvLyBWX2VxID0gMC40NDAgbVx1MDBCM1xuICAgICAgICBwb2ludHM6IDUyMCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB2ZW50czogW1xuICAgICAgeyB4OiAyNTAsIHN0cmVuZ3RoOiAyNzAgfSxcbiAgICAgIHsgeDogMTA1MCwgc3RyZW5ndGg6IDI4MCB9LFxuICAgICAgeyB4OiAxNDcwLCBzdHJlbmd0aDogMjYwIH0sXG4gICAgXSxcbiAgICBjb3JhbHM6IFtcbiAgICAgIHsgeDogNjMwLCBzY2FsZTogMC40OCB9LFxuICAgICAgeyB4OiAxMTIwLCBzY2FsZTogMC40NSB9LFxuICAgICAgeyB4OiAxNDIwLCBzY2FsZTogMC40NCB9LFxuICAgIF0sXG4gICAgY3VycmVudHM6IFtcbiAgICAgIHsgeDogNDYwLCB5OiA0MjAsIHdpZHRoOiA0NjAsIGhlaWdodDogMTE1LCB2eDogODIsIHZ5OiAxMCB9LFxuICAgICAgeyB4OiAxMTgwLCB5OiA2MDAsIHdpZHRoOiA0ODAsIGhlaWdodDogMTE1LCB2eDogLTg4LCB2eTogLTEyIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGRpdmVOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdBYnlzc2FsIFRyZW5jaCcsXG4gICAgZGVwdGhMYWJlbDogJzExMG0gRGVwdGgnLFxuICAgIHdvcmxkV2lkdGg6IDIxNDAsXG4gICAgd29ybGRIZWlnaHQ6IDExMjAsXG4gICAgc3VyZmFjZVk6IDE2NSxcbiAgICBzZWFiZWRZOiAxMDE1LFxuICAgIG94eWdlbkRyYWluUmF0ZTogMi41LFxuICAgIGFydGlmYWN0czogW1xuICAgICAge1xuICAgICAgICBpZDogJ2QzX2ExJyxcbiAgICAgICAga2luZDogJ2NoZXN0JyxcbiAgICAgICAgbmFtZTogJ1N1bmtlbiBDb2ZmZXInLFxuICAgICAgICB4OiAzODAsXG4gICAgICAgIG1hc3NLZzogNDMwLCAvLyBWX2VxID0gMC40MjAgbVx1MDBCM1xuICAgICAgICBwb2ludHM6IDUwMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZDNfYTInLFxuICAgICAgICBraW5kOiAnc3RhdHVlJyxcbiAgICAgICAgbmFtZTogJ05hdmlnYXRvciBCdXN0JyxcbiAgICAgICAgeDogNzgwLFxuICAgICAgICBtYXNzS2c6IDU3NCwgLy8gVl9lcSA9IDAuNTYwIG1cdTAwQjNcbiAgICAgICAgcG9pbnRzOiA2ODAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QzX2EzJyxcbiAgICAgICAga2luZDogJ3N0YXR1ZScsXG4gICAgICAgIG5hbWU6ICdNYXJibGUgQ29sb3NzdXMnLFxuICAgICAgICB4OiAxMTYwLFxuICAgICAgICBtYXNzS2c6IDY1NiwgLy8gVl9lcSA9IDAuNjQwIG1cdTAwQjNcbiAgICAgICAgcG9pbnRzOiA4MDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QzX2E0JyxcbiAgICAgICAga2luZDogJ2NoZXN0JyxcbiAgICAgICAgbmFtZTogJ1JveWFsIEJ1bGxpb24gQ2hlc3QnLFxuICAgICAgICB4OiAxNTYwLFxuICAgICAgICBtYXNzS2c6IDUzMywgLy8gVl9lcSA9IDAuNTIwIG1cdTAwQjNcbiAgICAgICAgcG9pbnRzOiA2NTAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2QzX2E1JyxcbiAgICAgICAga2luZDogJ3N0YXR1ZScsXG4gICAgICAgIG5hbWU6ICdPcmFjbGUgb2YgdGhlIERlZXAnLFxuICAgICAgICB4OiAxODgwLFxuICAgICAgICBtYXNzS2c6IDcxOCwgLy8gVl9lcSA9IDAuNzAwIG1cdTAwQjNcbiAgICAgICAgcG9pbnRzOiA5NTAsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdmVudHM6IFtcbiAgICAgIHsgeDogMjIwLCBzdHJlbmd0aDogMjgwIH0sXG4gICAgICB7IHg6IDk2MCwgc3RyZW5ndGg6IDMwMCB9LFxuICAgICAgeyB4OiAxNzIwLCBzdHJlbmd0aDogMjkwIH0sXG4gICAgXSxcbiAgICBjb3JhbHM6IFtcbiAgICAgIHsgeDogNTYwLCBzY2FsZTogMC41MCB9LFxuICAgICAgeyB4OiA5MjAsIHNjYWxlOiAwLjQ2IH0sXG4gICAgICB7IHg6IDEzNjAsIHNjYWxlOiAwLjUwIH0sXG4gICAgICB7IHg6IDE3NjAsIHNjYWxlOiAwLjQ2IH0sXG4gICAgXSxcbiAgICBjdXJyZW50czogW1xuICAgICAgeyB4OiAzNjAsIHk6IDM5MCwgd2lkdGg6IDUwMCwgaGVpZ2h0OiAxMTUsIHZ4OiAxMDIsIHZ5OiAxMiB9LFxuICAgICAgeyB4OiA5NjAsIHk6IDU3MCwgd2lkdGg6IDU0MCwgaGVpZ2h0OiAxMjAsIHZ4OiAtMTEyLCB2eTogLTE0IH0sXG4gICAgICB7IHg6IDE1MjAsIHk6IDc0MCwgd2lkdGg6IDUwMCwgaGVpZ2h0OiAxMTUsIHZ4OiA5Niwgdnk6IDEwIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfYXR0YWNoJ1xuICB8ICdzZnhfaW5mbGF0ZSdcbiAgfCAnc2Z4X2RlZmxhdGUnXG4gIHwgJ3NmeF9kZWxpdmVyJ1xuICB8ICdzZnhfY3Jhc2gnXG4gIHwgJ3NmeF9zbmFnJ1xuICB8ICdzZnhfdW50YW5nbGUnXG4gIHwgJ3NmeF9veHlnZW4nXG4gIHwgJ3NmeF9jbGljayc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQbGF5ZWQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3QgbWdyID0gdGhpcy5zY2VuZS5zb3VuZDtcbiAgICBpZiAobWdyICYmICdjb250ZXh0JyBpbiBtZ3IpIHtcbiAgICAgIGNvbnN0IGN0eCA9IChtZ3IgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyKS5jb250ZXh0O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ20gJiYgdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV91bmRlcndhdGVyJykpIHtcbiAgICAgIHRoaXMuYmdtID0gdGhpcy5zY2VuZS5zb3VuZC5hZGQoJ2JnbV91bmRlcndhdGVyJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IHRoaXMubXV0ZWQgPyAwIDogMC4zNCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjU1LCBtaW5JbnRlcnZhbE1zID0gNzApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KGtleSkgPz8gMDtcbiAgICBpZiAobm93IC0gcHJldiA8IG1pbkludGVydmFsTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93KTtcblxuICAgIGlmICh0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5zdG9wKCk7XG4gICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgbWVtU3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdzdW5rZW5fYnVveWFuY3lfaGlnaF9zY29yZV92MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkSGlnaFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXQpIHtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0KEhJR0hfU0NPUkVfS0VZKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh2YWwgIT0gbnVsbCkge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSBwYXJzZUludCh2YWwsIDEwKTtcbiAgICAgICAgaWYgKCFOdW1iZXIuaXNOYU4ocGFyc2VkKSkgcmV0dXJuIHBhcnNlZDtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBwbGF0Zm9ybSBzdG9yYWdlIGVycm9yc1xuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlPy5nZXRJdGVtKEhJR0hfU0NPUkVfS0VZKTtcbiAgICBpZiAocmF3ICE9IG51bGwpIHtcbiAgICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlSW50KHJhdywgMTApO1xuICAgICAgaWYgKCFOdW1iZXIuaXNOYU4ocGFyc2VkKSkgcmV0dXJuIHBhcnNlZDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIHNhbmRib3hlZCBpZnJhbWUgbWF5IGJsb2NrIGxvY2FsU3RvcmFnZVxuICB9XG5cbiAgY29uc3QgbWVtID0gbWVtU3RvcmUuZ2V0KEhJR0hfU0NPUkVfS0VZKTtcbiAgcmV0dXJuIG1lbSA/IHBhcnNlSW50KG1lbSwgMTApIHx8IDAgOiAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2F2ZUhpZ2hTY29yZShzY29yZTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHZhbCA9IFN0cmluZyhNYXRoLm1heCgwLCBNYXRoLmZsb29yKHNjb3JlKSkpO1xuICBtZW1TdG9yZS5zZXQoSElHSF9TQ09SRV9LRVksIHZhbCk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXQpIHtcbiAgICAgIHZvaWQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoSElHSF9TQ09SRV9LRVksIHZhbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oSElHSF9TQ09SRV9LRVksIHZhbCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUVyQixXQUFLLFFBQVEsS0FBSyxtQkFBbUIsU0FBUztBQUM5QyxZQUFNLGNBQWMsS0FBSyxJQUN0QixLQUFLLElBQUksR0FBRyxJQUFJLEdBQUcsNEJBQTRCO0FBQUEsUUFDOUMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLEtBQUssTUFBTSxZQUFZLHFCQUFxQjtBQUNqRCxXQUFLLEtBQUssTUFBTSxrQkFBa0IsMkJBQTJCO0FBQzdELFdBQUssS0FBSyxNQUFNLE9BQU8sd0JBQXdCO0FBQy9DLFdBQUssS0FBSyxNQUFNLFNBQVMsMEJBQTBCO0FBQ25ELFdBQUssS0FBSyxNQUFNLG9CQUFvQixxQ0FBcUM7QUFDekUsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLG1DQUFtQztBQUNyRSxXQUFLLEtBQUssTUFBTSxtQkFBbUIsb0NBQW9DO0FBQ3ZFLFdBQUssS0FBSyxNQUFNLFlBQVksNkJBQTZCO0FBQ3pELFdBQUssS0FBSyxNQUFNLGdCQUFnQixpQ0FBaUM7QUFDakUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFFN0QsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLGlDQUFpQztBQUNuRSxXQUFLLEtBQUssTUFBTSxjQUFjLDZCQUE2QjtBQUMzRCxXQUFLLEtBQUssTUFBTSxlQUFlLDhCQUE4QjtBQUM3RCxXQUFLLEtBQUssTUFBTSxlQUFlLDhCQUE4QjtBQUM3RCxXQUFLLEtBQUssTUFBTSxlQUFlLDhCQUE4QjtBQUM3RCxXQUFLLEtBQUssTUFBTSxhQUFhLDRCQUE0QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxZQUFZLDJCQUEyQjtBQUN2RCxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsK0JBQStCO0FBQy9ELFdBQUssS0FBSyxNQUFNLGNBQWMsNkJBQTZCO0FBQzNELFdBQUssS0FBSyxNQUFNLGFBQWEsNEJBQTRCO0FBRXpELFdBQUssS0FBSyxLQUFLLFlBQVksTUFBTTtBQUMvQixvQkFBWSxRQUFRO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLFNBQWU7QUFDYixXQUFLLHlCQUF5QjtBQUM5QixXQUFLLE1BQU0sTUFBTSxXQUFXO0FBQUEsSUFDOUI7QUFBQSxJQUVRLDJCQUFpQztBQUN2QyxVQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8sWUFBWSxHQUFHO0FBQ3ZDLGNBQU0sTUFBTSxLQUFLLFNBQVMsYUFBYSxjQUFjLElBQUksRUFBRTtBQUMzRCxZQUFJLEtBQUs7QUFDUCxnQkFBTSxNQUFNLElBQUksV0FBVztBQUMzQixnQkFBTSxPQUFPLElBQUkscUJBQXFCLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxFQUFFO0FBQzNELGVBQUssYUFBYSxHQUFHLDJCQUEyQjtBQUNoRCxlQUFLLGFBQWEsTUFBTSwyQkFBMkI7QUFDbkQsZUFBSyxhQUFhLE1BQU0sMkJBQTJCO0FBQ25ELGVBQUssYUFBYSxHQUFHLHdCQUF3QjtBQUM3QyxjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsY0FBSSxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLENBQUM7QUFDbEMsY0FBSSxLQUFLO0FBQ1QsY0FBSSxjQUFjO0FBQ2xCLGNBQUksWUFBWTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLElBQUksSUFBSSxJQUFJLE1BQU0sR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNwQyxjQUFJLE9BQU87QUFDWCxjQUFJLFFBQVE7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUVBLFVBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxVQUFVLEdBQUc7QUFDckMsY0FBTSxNQUFNLEtBQUssU0FBUyxhQUFhLFlBQVksSUFBSSxFQUFFO0FBQ3pELFlBQUksS0FBSztBQUNQLGdCQUFNLE1BQU0sSUFBSSxXQUFXO0FBQzNCLGdCQUFNLE9BQU8sSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDM0QsZUFBSyxhQUFhLEdBQUcsMEJBQTBCO0FBQy9DLGVBQUssYUFBYSxLQUFLLDJCQUEyQjtBQUNsRCxlQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxHQUFHLEdBQUcsSUFBSSxFQUFFO0FBQ3pCLGNBQUksUUFBUTtBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFlBQVksR0FBRztBQUN2QyxjQUFNLE1BQU0sS0FBSyxTQUFTLGFBQWEsY0FBYyxJQUFJLEVBQUU7QUFDM0QsWUFBSSxLQUFLO0FBQ1AsZ0JBQU0sTUFBTSxJQUFJLFdBQVc7QUFDM0IsY0FBSSxZQUFZO0FBQ2hCLGNBQUksVUFBVTtBQUNkLGNBQUksT0FBTyxHQUFHLENBQUM7QUFDZixjQUFJLE9BQU8sSUFBSSxDQUFDO0FBQ2hCLGNBQUksT0FBTyxJQUFJLEVBQUU7QUFDakIsY0FBSSxPQUFPLEdBQUcsRUFBRTtBQUNoQixjQUFJLFVBQVU7QUFDZCxjQUFJLEtBQUs7QUFDVCxjQUFJLFFBQVE7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUN6R0EsTUFBQUMsaUJBQW1COzs7QUNBWixNQUFNLGVBQWU7QUFDckIsTUFBTSxVQUFVOzs7QUNDaEIsTUFBTSxRQUFzQjtBQUFBLElBQ2pDO0FBQUEsTUFDRSxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixTQUFTO0FBQUEsTUFDVCxpQkFBaUI7QUFBQSxNQUNqQixXQUFXO0FBQUEsUUFDVDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sR0FBRztBQUFBLFVBQ0gsUUFBUTtBQUFBO0FBQUEsVUFDUixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxRQUFRO0FBQUE7QUFBQSxVQUNSLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssVUFBVSxJQUFJO0FBQUEsUUFDeEIsRUFBRSxHQUFHLE1BQU0sVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFLLE9BQU8sS0FBSztBQUFBLE1BQ3hCO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLFFBQVEsS0FBSyxJQUFJLElBQUksSUFBSSxHQUFHO0FBQUEsTUFDNUQ7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLFFBQ1Q7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxRQUFRO0FBQUE7QUFBQSxVQUNSLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sR0FBRztBQUFBLFVBQ0gsUUFBUTtBQUFBO0FBQUEsVUFDUixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxVQUFVLElBQUk7QUFBQSxRQUN4QixFQUFFLEdBQUcsTUFBTSxVQUFVLElBQUk7QUFBQSxRQUN6QixFQUFFLEdBQUcsTUFBTSxVQUFVLElBQUk7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQUEsUUFDdEIsRUFBRSxHQUFHLE1BQU0sT0FBTyxLQUFLO0FBQUEsUUFDdkIsRUFBRSxHQUFHLE1BQU0sT0FBTyxLQUFLO0FBQUEsTUFDekI7QUFBQSxNQUNBLFVBQVU7QUFBQSxRQUNSLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLEtBQUssUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLEdBQUc7QUFBQSxRQUMxRCxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssT0FBTyxLQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsTUFDL0Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsU0FBUztBQUFBLE1BQ1QsaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLFFBQ1Q7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxRQUFRO0FBQUE7QUFBQSxVQUNSLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sR0FBRztBQUFBLFVBQ0gsUUFBUTtBQUFBO0FBQUEsVUFDUixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxRQUFRO0FBQUE7QUFBQSxVQUNSLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssVUFBVSxJQUFJO0FBQUEsUUFDeEIsRUFBRSxHQUFHLEtBQUssVUFBVSxJQUFJO0FBQUEsUUFDeEIsRUFBRSxHQUFHLE1BQU0sVUFBVSxJQUFJO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLEVBQUUsR0FBRyxLQUFLLE9BQU8sSUFBSztBQUFBLFFBQ3RCLEVBQUUsR0FBRyxLQUFLLE9BQU8sS0FBSztBQUFBLFFBQ3RCLEVBQUUsR0FBRyxNQUFNLE9BQU8sSUFBSztBQUFBLFFBQ3ZCLEVBQUUsR0FBRyxNQUFNLE9BQU8sS0FBSztBQUFBLE1BQ3pCO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLFFBQVEsS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQUEsUUFDM0QsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sS0FBSyxRQUFRLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSTtBQUFBLFFBQzdELEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSyxPQUFPLEtBQUssUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLEdBQUc7QUFBQSxNQUM3RDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUNsS08sTUFBTSxrQkFBTixNQUFzQjtBQUFBLElBQ25CO0FBQUEsSUFDQSxNQUFxQztBQUFBLElBQ3JDLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGFBQWEsb0JBQUksSUFBb0I7QUFBQSxJQUU3QyxZQUFZLE9BQXFCO0FBQy9CLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLFdBQVc7QUFDaEIsWUFBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixVQUFJLE9BQU8sYUFBYSxLQUFLO0FBQzNCLGNBQU0sTUFBTyxJQUEwQztBQUN2RCxZQUFJLE9BQU8sSUFBSSxVQUFVLGFBQWE7QUFDcEMsY0FBSSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDN0I7QUFBQSxNQUNGO0FBQ0EsVUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLE1BQU0sTUFBTSxNQUFNLE9BQU8sZ0JBQWdCLEdBQUc7QUFDaEUsYUFBSyxNQUFNLEtBQUssTUFBTSxNQUFNLElBQUksa0JBQWtCO0FBQUEsVUFDaEQsTUFBTTtBQUFBLFVBQ04sUUFBUSxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQzNCLENBQUM7QUFDRCxhQUFLLElBQUksS0FBSztBQUFBLE1BQ2hCLFdBQVcsS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLGFBQWEsQ0FBQyxLQUFLLE9BQU87QUFDekQsYUFBSyxJQUFJLEtBQUs7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxJQUVPLEtBQUssS0FBYSxTQUFTLE1BQU0sZ0JBQWdCLElBQVU7QUFDaEUsVUFBSSxLQUFLLFNBQVMsQ0FBQyxLQUFLLFNBQVU7QUFDbEMsWUFBTSxNQUFNLFlBQVksSUFBSTtBQUM1QixZQUFNLE9BQU8sS0FBSyxXQUFXLElBQUksR0FBRyxLQUFLO0FBQ3pDLFVBQUksTUFBTSxPQUFPLGNBQWU7QUFDaEMsV0FBSyxXQUFXLElBQUksS0FBSyxHQUFHO0FBRTVCLFVBQUksS0FBSyxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsR0FBRztBQUN0QyxhQUFLLE1BQU0sTUFBTSxLQUFLLEtBQUssRUFBRSxPQUFPLENBQUM7QUFBQSxNQUN2QztBQUFBLElBQ0Y7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssUUFBUSxDQUFDLEtBQUs7QUFDbkIsV0FBSyxNQUFNLE1BQU0sT0FBTyxLQUFLO0FBQzdCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFVBQUksS0FBSyxLQUFLO0FBQ1osYUFBSyxJQUFJLEtBQUs7QUFDZCxhQUFLLElBQUksUUFBUTtBQUNqQixhQUFLLE1BQU07QUFBQSxNQUNiO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3pFQSxNQUFNLFdBQVcsb0JBQUksSUFBb0I7QUFFekMsTUFBTSxpQkFBaUI7QUFFdkIsaUJBQXNCLGdCQUFpQztBQUNyRCxRQUFJO0FBQ0YsVUFBSSxPQUFPLFlBQVksU0FBUyxLQUFLO0FBQ25DLGNBQU0sTUFBTSxNQUFNLFFBQVEsS0FBSztBQUFBLFVBQzdCLE9BQU8sV0FBVyxRQUFRLElBQUksY0FBYztBQUFBLFVBQzVDLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxZQUFJLE9BQU8sTUFBTTtBQUNmLGdCQUFNLFNBQVMsU0FBUyxLQUFLLEVBQUU7QUFDL0IsY0FBSSxDQUFDLE9BQU8sTUFBTSxNQUFNLEVBQUcsUUFBTztBQUFBLFFBQ3BDO0FBQUEsTUFDRjtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFFQSxRQUFJO0FBQ0YsWUFBTSxNQUFNLE9BQU8sY0FBYyxRQUFRLGNBQWM7QUFDdkQsVUFBSSxPQUFPLE1BQU07QUFDZixjQUFNLFNBQVMsU0FBUyxLQUFLLEVBQUU7QUFDL0IsWUFBSSxDQUFDLE9BQU8sTUFBTSxNQUFNLEVBQUcsUUFBTztBQUFBLE1BQ3BDO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUVBLFVBQU0sTUFBTSxTQUFTLElBQUksY0FBYztBQUN2QyxXQUFPLE1BQU0sU0FBUyxLQUFLLEVBQUUsS0FBSyxJQUFJO0FBQUEsRUFDeEM7QUFFTyxXQUFTLGNBQWMsT0FBcUI7QUFDakQsVUFBTSxNQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBQ2pELGFBQVMsSUFBSSxnQkFBZ0IsR0FBRztBQUNoQyxRQUFJO0FBQ0YsVUFBSSxPQUFPLFlBQVksU0FBUyxLQUFLO0FBQ25DLGFBQUssT0FBTyxXQUFXLFFBQVEsSUFBSSxnQkFBZ0IsR0FBRztBQUN0RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQ0EsUUFBSTtBQUNGLGFBQU8sY0FBYyxRQUFRLGdCQUFnQixHQUFHO0FBQUEsSUFDbEQsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGOzs7QUprREEsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxvQkFBb0I7QUFDMUIsTUFBTSxpQkFBaUI7QUFFaEIsTUFBTSxZQUFOLGNBQXdCLGVBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ2xDO0FBQUEsSUFDQTtBQUFBLElBQ0Esa0JBQWtCO0FBQUE7QUFBQSxJQUdsQixTQUFxQjtBQUFBLElBQ3JCLFlBQVk7QUFBQSxJQUNaO0FBQUEsSUFDQSxRQUFRO0FBQUEsSUFDUixZQUFZO0FBQUEsSUFDWixRQUFRO0FBQUEsSUFDUixVQUFVO0FBQUEsSUFDVixTQUFTO0FBQUE7QUFBQSxJQUdUO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxlQUFlO0FBQUEsSUFDZixrQkFBa0I7QUFBQTtBQUFBLElBR2xCO0FBQUEsSUFDQSxPQUFPO0FBQUEsSUFDUCxPQUFPO0FBQUEsSUFDUCxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixTQUFTO0FBQUEsSUFDVCxrQkFBa0I7QUFBQSxJQUNsQixlQUFvQztBQUFBLElBQ3BDLGVBQWU7QUFBQSxJQUNmLGVBQWU7QUFBQSxJQUNmLGdCQUFnQjtBQUFBLElBQ2hCLHNCQUFzQjtBQUFBO0FBQUEsSUFHdEIsWUFBK0IsQ0FBQztBQUFBLElBQ2hDLFFBQXVCLENBQUM7QUFBQSxJQUN4QixTQUF5QixDQUFDO0FBQUEsSUFDMUIsV0FBNkIsQ0FBQztBQUFBLElBQzlCLFVBQTRCLENBQUM7QUFBQSxJQUM3QixVQUEwQixDQUFDO0FBQUEsSUFDM0IsU0FBd0IsQ0FBQztBQUFBLElBQ3pCLFVBQTRCLENBQUM7QUFBQTtBQUFBLElBRzdCO0FBQUEsSUFDQTtBQUFBLElBY0Esa0JBQWtCO0FBQUEsSUFDbEIsaUJBQWlCO0FBQUEsSUFDakIsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsWUFBWTtBQUFBLElBQ1osWUFBWTtBQUFBLElBQ1osZ0JBQWdCO0FBQUEsSUFDaEIsZ0JBQWdCO0FBQUEsSUFDaEIscUJBQWdDLENBQUM7QUFBQTtBQUFBLElBR2pDLGtCQUEwQztBQUFBO0FBQUEsSUFHMUM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQSxrQkFBa0I7QUFBQSxJQUUxQixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLE9BQWE7QUFDWCxXQUFLLFNBQVM7QUFDZCxXQUFLLFlBQVk7QUFDakIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxVQUFVO0FBQ2YsV0FBSyxTQUFTO0FBQ2QsV0FBSyxTQUFTO0FBQ2QsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxxQkFBcUIsQ0FBQztBQUMzQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxXQUFXLENBQUM7QUFDakIsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxTQUFTLENBQUM7QUFDZixXQUFLLFVBQVUsQ0FBQztBQUNoQixXQUFLLGtCQUNILE9BQU8sV0FBVyxlQUNsQixPQUFPLGFBQWEsbUJBQW1CLEdBQUcsWUFBWTtBQUFBLElBQzFEO0FBQUEsSUFFQSxTQUFlO0FBQ2IsV0FBSyxZQUFZLElBQUksZ0JBQWdCLElBQUk7QUFDekMsV0FBSyxjQUFjLEVBQUUsS0FBSyxDQUFDLE9BQU87QUFDaEMsYUFBSyxZQUFZLEtBQUssSUFBSSxLQUFLLFdBQVcsRUFBRTtBQUM1QyxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCLENBQUM7QUFFRCxXQUFLLHdCQUF3QjtBQUM3QixXQUFLLFdBQVc7QUFDaEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxjQUFjO0FBR25CLFdBQUssV0FBVyxLQUFLLFFBQVEsSUFBSSxHQUFHLEdBQUcsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDMUUsWUFBTSxZQUFZLENBQUMsS0FBSyxjQUFjLEtBQUssa0JBQWtCLEtBQUssZ0JBQWdCO0FBQ2xGLFdBQUssUUFBUSxLQUFLLE9BQU8sU0FBUztBQUNsQyxXQUFLLFNBQVM7QUFBQSxRQUNaLEtBQUssU0FBUyxLQUFLLE9BQU8sQ0FBQyxRQUFRLENBQUMsVUFBVSxTQUFTLEdBQW1DLENBQUM7QUFBQSxNQUM3RjtBQUVBLFdBQUssU0FBUyxHQUFHLEtBQUs7QUFDdEIsV0FBSyxZQUFZLE9BQU87QUFFeEIsV0FBSyxPQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQy9DLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFFM0MsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLGFBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDNUMsYUFBSyxXQUFXLFFBQVE7QUFBQSxNQUMxQixDQUFDO0FBRUQsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRVEsU0FBUyxVQUFxQztBQUNwRCxVQUFJLEtBQUssVUFBVTtBQUNqQixhQUFLLFNBQVMsUUFBUSxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQUEsTUFDdkQ7QUFDQSxXQUFLLE9BQU8sU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLElBQzdDO0FBQUEsSUFFUSwwQkFBZ0M7QUFDdEMsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBR3JCLFdBQUssVUFBVSxLQUFLLElBQ2pCLFdBQVcsR0FBRyxHQUFHLEtBQUssSUFBSSxNQUFNLENBQUMsR0FBRyxNQUFNLFVBQVUsRUFDcEQsVUFBVSxHQUFHLENBQUMsRUFDZCxnQkFBZ0IsTUFBTSxJQUFJLEVBQzFCLFNBQVMsQ0FBQztBQUdiLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQyxFQUFFLGdCQUFnQixNQUFNLElBQUk7QUFHNUUsV0FBSyxVQUFVLEtBQUssSUFDakIsV0FBVyxHQUFHLEdBQUcsS0FBSyxJQUFJLE1BQU0sQ0FBQyxHQUFHLEtBQUssZ0JBQWdCLEVBQ3pELFVBQVUsR0FBRyxDQUFDLEVBQ2QsZ0JBQWdCLE1BQU0sQ0FBQyxFQUN2QixTQUFTLElBQUksRUFDYixTQUFTLENBQUM7QUFHYixXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHL0MsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBR2hELFdBQUssVUFBVSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUc5QyxXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFHaEQsV0FBSyxjQUFjLEtBQUssSUFDckIsTUFBTSxLQUFLLEtBQUssT0FBTyxFQUN2QixVQUFVLEtBQUssSUFBSSxFQUNuQixTQUFTLElBQUksRUFDYixTQUFTLEVBQUU7QUFHZCxXQUFLLFlBQVksS0FBSyxJQUNuQixNQUFNLEtBQUssS0FBSyxLQUFLLEVBQ3JCLFVBQVUsS0FBSyxHQUFHLEVBQ2xCLFNBQVMsSUFBSSxFQUNiLFNBQVMsRUFBRTtBQUdkLFdBQUssWUFBWSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUNoRCxXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDakQsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQUEsSUFDbEQ7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFVBQUksS0FBSyxNQUFNLFVBQVU7QUFDdkIsYUFBSyxVQUFVLEtBQUssTUFBTSxTQUFTLGlCQUFpQjtBQUNwRCxhQUFLLE9BQU87QUFBQSxVQUNWLEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDdEUsTUFBTSxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsSUFBSTtBQUFBLFVBQ3BFLE9BQU8sS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUs7QUFBQSxVQUN0RSxPQUFPLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDdEUsT0FBTyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsS0FBSztBQUFBLFFBQ3hFO0FBRUEsYUFBSyxNQUFNLFNBQVMsR0FBRyxhQUFhLE1BQU0sS0FBSyxjQUFjLENBQUM7QUFDOUQsYUFBSyxNQUFNLFNBQVMsR0FBRyxpQkFBaUIsTUFBTTtBQUM1QyxjQUFJLEtBQUssV0FBVyxXQUFXO0FBQzdCLGlCQUFLLDJCQUEyQjtBQUFBLFVBQ2xDLE9BQU87QUFDTCxpQkFBSyxjQUFjO0FBQUEsVUFDckI7QUFBQSxRQUNGLENBQUM7QUFDRCxhQUFLLE1BQU0sU0FBUyxHQUFHLGFBQWEsTUFBTSxLQUFLLGNBQWMsQ0FBQztBQUM5RCxhQUFLLE1BQU0sU0FBUyxHQUFHLGlCQUFpQixNQUFNO0FBQzVDLGNBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsaUJBQUssMkJBQTJCO0FBQUEsVUFDbEM7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBR0EsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFNBQStCLGtCQUFtRDtBQUM5RyxhQUFLLFVBQVUsa0JBQWtCO0FBQ2pDLFlBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsY0FBSSxLQUFLLFVBQVUsS0FBSyxrQkFBa0IsT0FBTyxLQUFLLFdBQVcsU0FBUztBQUN4RSxpQkFBSyxVQUFVLEtBQUssYUFBYSxHQUFHO0FBQ3BDLGlCQUFLLDJCQUEyQjtBQUFBLFVBQ2xDO0FBQ0E7QUFBQSxRQUNGO0FBQ0EsWUFBSSxpQkFBaUIsY0FBYyxTQUFTLEVBQUc7QUFDL0MsYUFBSyxrQkFBa0I7QUFDdkIsYUFBSyxpQkFBaUIsUUFBUTtBQUM5QixhQUFLLGVBQWUsUUFBUTtBQUM1QixhQUFLLGVBQWUsUUFBUTtBQUM1QixhQUFLLFlBQVk7QUFDakIsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLENBQUMsS0FBSyxtQkFBbUIsUUFBUSxPQUFPLEtBQUssZUFBZ0I7QUFDakUsY0FBTSxLQUFLLFFBQVEsSUFBSSxLQUFLO0FBQzVCLGNBQU0sS0FBSyxRQUFRLElBQUksS0FBSztBQUM1QixjQUFNLE9BQU8sS0FBSyxNQUFNLElBQUksRUFBRTtBQUM5QixZQUFJLE9BQU8sSUFBSTtBQUNiLGdCQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUcsT0FBTyxFQUFFO0FBQ2pDLGVBQUssWUFBYSxLQUFLLE9BQVE7QUFDL0IsZUFBSyxZQUFhLEtBQUssT0FBUTtBQUFBLFFBQ2pDLE9BQU87QUFDTCxlQUFLLFlBQVk7QUFDakIsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGLENBQUM7QUFFRCxZQUFNLFlBQVksQ0FBQyxZQUFrQztBQUNuRCxZQUFJLFFBQVEsT0FBTyxLQUFLLGdCQUFnQjtBQUN0QyxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLGlCQUFpQjtBQUN0QixlQUFLLFlBQVk7QUFDakIsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFDQSxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBQ0EsV0FBSyxNQUFNLEdBQUcsYUFBYSxTQUFTO0FBQ3BDLFdBQUssTUFBTSxHQUFHLG9CQUFvQixTQUFTO0FBQUEsSUFDN0M7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFdBQUssZUFBZSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEdBQUc7QUFHekQsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ25DLFdBQUssZUFBZSxLQUFLLElBQUksU0FBUztBQUN0QyxXQUFLLGFBQWEsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLGdCQUFXO0FBQUEsUUFDL0MsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUNELFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsMkJBQVk7QUFBQSxRQUMvQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxXQUFXO0FBQUEsUUFDOUMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUdELFdBQUssYUFBYSxLQUFLLElBQUksU0FBUztBQUNwQyxXQUFLLFdBQVcsS0FBSyxJQUNsQixLQUFLLEdBQUcsR0FBRyw0QkFBeUI7QUFBQSxRQUNuQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLENBQUM7QUFDakIsV0FBSyxtQkFBbUIsS0FBSyxJQUMxQixLQUFLLEdBQUcsR0FBRyxnQkFBZ0I7QUFBQSxRQUMxQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLENBQUM7QUFFakIsV0FBSyxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ25DLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLFVBQVU7QUFBQSxRQUNwQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLElBQUksRUFBRSxFQUNqQixnQkFBZ0IsQ0FBQyxFQUNqQixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsV0FBSyxZQUFZLEdBQUcsZUFBZSxNQUFNO0FBQ3ZDLGFBQUssVUFBVSxrQkFBa0I7QUFDakMsY0FBTSxRQUFRLEtBQUssVUFBVSxXQUFXO0FBQ3hDLGFBQUssWUFBWSxRQUFRLFFBQVEsVUFBVSxRQUFRO0FBQ25ELGFBQUssVUFBVSxLQUFLLGFBQWEsR0FBRztBQUFBLE1BQ3RDLENBQUM7QUFHRCxXQUFLLGdCQUFnQixLQUFLLElBQ3ZCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxNQUFNLElBQUksT0FBTyxJQUFJLEtBQUssR0FBRyxRQUFRLEVBQUU7QUFBQSxNQUNwRCxDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUMsRUFDaEIsV0FBVyxLQUFLO0FBRW5CLFdBQUssYUFBYSxJQUFJO0FBQUEsUUFDcEIsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLE1BQ1AsQ0FBQztBQUNELFdBQUssYUFBYSxnQkFBZ0IsR0FBRyxHQUFHLElBQUk7QUFHNUMsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxHQUFHO0FBQzdELFdBQUssWUFBWSxLQUFLLElBQUksU0FBUztBQUNuQyxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVM7QUFFbEMsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLGlDQUFpQztBQUFBLFFBQzNFLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLHFCQUFxQixLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsb0RBQWlDO0FBQUEsUUFDN0UsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUNELFdBQUssb0JBQW9CLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxzQ0FBc0M7QUFBQSxRQUNqRixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxvQkFBb0IsS0FBSyxJQUMzQixLQUFLLEdBQUcsR0FBRyxTQUFTO0FBQUEsUUFDbkIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxDQUFDO0FBR2pCLFdBQUsscUJBQXFCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNqRCxXQUFLLGNBQWMsS0FBSyxJQUFJLFNBQVM7QUFDckMsV0FBSyxnQkFBZ0IsS0FBSyxJQUN2QixLQUFLLEdBQUcsR0FBRyxrQkFBa0I7QUFBQSxRQUM1QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssZ0JBQWdCLEtBQUssSUFDdkIsS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLEVBQ2xCLGdCQUFnQixDQUFDLEVBQ2pCLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN6QyxXQUFLLGNBQWMsR0FBRyxlQUFlLE1BQU07QUFDekMsYUFBSyxVQUFVLGtCQUFrQjtBQUNqQyxhQUFLLGNBQWM7QUFBQSxNQUNyQixDQUFDO0FBQ0QsV0FBSyxtQkFBbUIsSUFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLGVBQWUsS0FBSyxhQUFhLENBQUM7QUFFdEYsV0FBSyxzQkFBc0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ2xELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUztBQUN0QyxXQUFLLGlCQUFpQixLQUFLLElBQ3hCLEtBQUssR0FBRyxHQUFHLG1CQUFjO0FBQUEsUUFDeEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLGlCQUFpQixLQUFLLElBQ3hCLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRSxFQUNsQixnQkFBZ0IsQ0FBQyxFQUNqQixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsV0FBSyxlQUFlLEdBQUcsZUFBZSxNQUFNO0FBQzFDLGFBQUssVUFBVSxrQkFBa0I7QUFDakMsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixDQUFDO0FBQ0QsV0FBSyxlQUFlLEdBQUcsYUFBYSxNQUFNO0FBQ3hDLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUNELFdBQUssZUFBZSxHQUFHLGNBQWMsTUFBTTtBQUN6QyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFDRCxXQUFLLG9CQUFvQixJQUFJLENBQUMsS0FBSyxjQUFjLEtBQUssZ0JBQWdCLEtBQUssY0FBYyxDQUFDO0FBRTFGLFdBQUssc0JBQXNCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNsRCxXQUFLLGVBQWUsS0FBSyxJQUFJLFNBQVM7QUFDdEMsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixLQUFLLEdBQUcsR0FBRyxjQUFjO0FBQUEsUUFDeEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLGlCQUFpQixLQUFLLElBQ3hCLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRSxFQUNsQixnQkFBZ0IsQ0FBQyxFQUNqQixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsV0FBSyxlQUFlLEdBQUcsZUFBZSxNQUFNO0FBQzFDLGFBQUssVUFBVSxrQkFBa0I7QUFDakMsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QixDQUFDO0FBQ0QsV0FBSyxlQUFlLEdBQUcsYUFBYSxNQUFNO0FBQ3hDLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUNELFdBQUssZUFBZSxHQUFHLGNBQWMsTUFBTTtBQUN6QyxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLENBQUM7QUFDRCxXQUFLLG9CQUFvQixJQUFJLENBQUMsS0FBSyxjQUFjLEtBQUssZ0JBQWdCLEtBQUssY0FBYyxDQUFDO0FBRTFGLFdBQUssdUJBQXVCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNuRCxXQUFLLGdCQUFnQixLQUFLLElBQUksU0FBUztBQUN2QyxXQUFLLGtCQUFrQixLQUFLLElBQ3pCLEtBQUssR0FBRyxHQUFHLGdCQUFnQjtBQUFBLFFBQzFCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxrQkFBa0IsS0FBSyxJQUN6QixLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFDbEIsZ0JBQWdCLENBQUMsRUFDakIsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3pDLFdBQUssZ0JBQWdCLEdBQUcsZUFBZSxNQUFNO0FBQzNDLGFBQUssVUFBVSxrQkFBa0I7QUFDakMsYUFBSyxjQUFjO0FBQUEsTUFDckIsQ0FBQztBQUNELFdBQUsscUJBQXFCLElBQUksQ0FBQyxLQUFLLGVBQWUsS0FBSyxpQkFBaUIsS0FBSyxlQUFlLENBQUM7QUFFOUYsV0FBSyxpQkFBaUIsSUFBSTtBQUFBLFFBQ3hCLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxNQUNQLENBQUM7QUFDRCxXQUFLLGlCQUFpQixnQkFBZ0IsR0FBRyxHQUFHLElBQUk7QUFBQSxJQUNsRDtBQUFBLElBRVEsZ0JBQXNCO0FBQzVCLFdBQUssbUJBQW1CLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsR0FBRztBQUM3RCxXQUFLLFlBQVksS0FBSyxJQUFJLFNBQVM7QUFDbkMsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTO0FBRXRDLFdBQUssZUFBZSxLQUFLLElBQ3RCLEtBQUssR0FBRyxHQUFHLDJCQUEyQjtBQUFBLFFBQ3JDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxrQkFBa0IsS0FBSyxJQUN6QixLQUFLLEdBQUcsR0FBRyw2Q0FBNkM7QUFBQSxRQUN2RCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLGFBQWE7QUFBQSxNQUNmLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTO0FBQ3RDLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxHQUFHLEdBQUcsY0FBYztBQUFBLFFBQ3hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxpQkFBaUIsS0FBSyxJQUN4QixLQUFLLEdBQUcsR0FBRyxLQUFLLEVBQUUsRUFDbEIsZ0JBQWdCLENBQUMsRUFDakIsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBRXpDLFdBQUssaUJBQWlCLElBQUk7QUFBQSxRQUN4QixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQ0QsV0FBSyxpQkFBaUIsZ0JBQWdCLEdBQUcsR0FBRyxJQUFJO0FBQUEsSUFDbEQ7QUFBQSxJQUVRLFlBQVksTUFBd0I7QUFDMUMsV0FBSyxTQUFTO0FBQ2QsV0FBSyxrQkFBa0IsS0FBSztBQUM1QixVQUFJLFNBQVMsV0FBVztBQUN0QixhQUFLLGlCQUFpQixXQUFXLEtBQUs7QUFDdEMsYUFBSyxhQUFhLFdBQVcsSUFBSTtBQUNqQyxhQUFLLGlCQUFpQixXQUFXLElBQUk7QUFDckMsYUFBSyxpQkFBaUI7QUFDdEI7QUFBQSxNQUNGO0FBRUEsV0FBSyxpQkFBaUIsV0FBVyxJQUFJO0FBQ3JDLFdBQUssYUFBYSxXQUFXLFNBQVMsT0FBTztBQUM3QyxXQUFLLGlCQUFpQixXQUFXLEtBQUs7QUFFdEMsWUFBTSxXQUFXLEtBQUssa0JBQ2xCLCtFQUNBO0FBRUosVUFBSSxTQUFTLFNBQVM7QUFDcEIsYUFBSyxhQUFhLFFBQVEseUJBQXlCO0FBQ25ELGFBQUssZ0JBQWdCLFFBQVEsZ0VBQTZDO0FBQzFFLGFBQUssWUFBWTtBQUFBLFVBQ2YsK1BBR0U7QUFBQSxRQUNKO0FBQ0EsYUFBSyxlQUFlLFFBQVEsWUFBWTtBQUFBLE1BQzFDLFdBQVcsU0FBUyxjQUFjO0FBQ2hDLGNBQU0sV0FBVyxNQUFNLEtBQUssWUFBWSxDQUFDO0FBQ3pDLGFBQUssYUFBYSxRQUFRLFFBQVEsS0FBSyxLQUFLLFVBQVUsWUFBWTtBQUNsRSxhQUFLLGdCQUFnQixRQUFRLEdBQUcsS0FBSyxLQUFLLEtBQUssdUJBQW9CLEtBQUssS0FBSyxFQUFFO0FBQy9FLGFBQUssWUFBWTtBQUFBLFVBQ2YseUJBQXlCLFNBQVMsVUFBVSxXQUFNLFNBQVMsS0FBSyxLQUFLLFNBQVMsVUFBVTtBQUFBO0FBQUEsUUFFMUY7QUFDQSxhQUFLLGVBQWUsUUFBUSxjQUFjLFNBQVMsVUFBVSxFQUFFO0FBQUEsTUFDakUsV0FBVyxTQUFTLFdBQVc7QUFDN0IsYUFBSyxhQUFhLFFBQVEsc0JBQXNCO0FBQ2hELGFBQUssZ0JBQWdCLFFBQVEsZ0JBQWdCLEtBQUssS0FBSyxpQkFBYyxLQUFLLFNBQVMsRUFBRTtBQUNyRixhQUFLLFlBQVk7QUFBQSxVQUNmO0FBQUEsUUFFRjtBQUNBLGFBQUssZUFBZSxRQUFRLFlBQVk7QUFBQSxNQUMxQyxXQUFXLFNBQVMsWUFBWTtBQUM5QixjQUFNLFNBQ0osS0FBSyxVQUFVLElBQ1gscURBQ0E7QUFDTixhQUFLLGFBQWEsUUFBUSxpQkFBaUI7QUFDM0MsYUFBSyxnQkFBZ0IsUUFBUSxVQUFVLEtBQUssS0FBSyxpQkFBYyxLQUFLLFNBQVMsRUFBRTtBQUMvRSxhQUFLLFlBQVk7QUFBQSxVQUNmLEdBQUcsTUFBTTtBQUFBO0FBQUEsUUFDWDtBQUNBLGFBQUssZUFBZSxRQUFRLGtCQUFrQjtBQUFBLE1BQ2hEO0FBRUEsV0FBSyxPQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQy9DLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVPLHNCQUE0QjtBQUNqQyxXQUFLLFVBQVUsa0JBQWtCO0FBQ2pDLFdBQUssMkJBQTJCO0FBQUEsSUFDbEM7QUFBQSxJQUVRLDZCQUFtQztBQUN6QyxVQUFJLEtBQUssV0FBVyxTQUFTO0FBQzNCLGFBQUssUUFBUTtBQUNiLGFBQUssUUFBUTtBQUNiLGFBQUssU0FBUyxHQUFHLElBQUk7QUFDckIsYUFBSyxZQUFZLFNBQVM7QUFBQSxNQUM1QixXQUFXLEtBQUssV0FBVyxjQUFjO0FBQ3ZDLGFBQUssU0FBUyxLQUFLLFlBQVksR0FBRyxJQUFJO0FBQ3RDLGFBQUssWUFBWSxTQUFTO0FBQUEsTUFDNUIsV0FBVyxLQUFLLFdBQVcsYUFBYSxLQUFLLFdBQVcsWUFBWTtBQUNsRSxhQUFLLFFBQVE7QUFDYixhQUFLLFFBQVE7QUFDYixhQUFLLFNBQVMsR0FBRyxJQUFJO0FBQ3JCLGFBQUssWUFBWSxTQUFTO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsVUFBRSxPQUFPLFFBQVE7QUFDakIsVUFBRSxVQUFVLFFBQVE7QUFDcEIsVUFBRSxVQUFVLFFBQVE7QUFDcEIsVUFBRSxXQUFXLFFBQVE7QUFBQSxNQUN2QjtBQUNBLFdBQUssWUFBWSxDQUFDO0FBRWxCLGlCQUFXLEtBQUssS0FBSyxNQUFPLEdBQUUsT0FBTyxRQUFRO0FBQzdDLFdBQUssUUFBUSxDQUFDO0FBRWQsaUJBQVcsS0FBSyxLQUFLLE9BQVEsR0FBRSxPQUFPLFFBQVE7QUFDOUMsV0FBSyxTQUFTLENBQUM7QUFFZixpQkFBVyxLQUFLLEtBQUssT0FBUSxHQUFFLE9BQU8sUUFBUTtBQUM5QyxXQUFLLFNBQVMsQ0FBQztBQUVmLGlCQUFXLEtBQUssS0FBSyxRQUFTLEdBQUUsS0FBSyxRQUFRO0FBQzdDLFdBQUssVUFBVSxDQUFDO0FBRWhCLFdBQUssV0FBVyxDQUFDO0FBQ2pCLFdBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRVEsU0FBUyxPQUFlLHNCQUFxQztBQUNuRSxXQUFLLGtCQUFrQjtBQUN2QixXQUFLLFlBQVksZUFBQUEsUUFBTyxLQUFLLE1BQU0sT0FBTyxHQUFHLE1BQU0sU0FBUyxDQUFDO0FBQzdELFdBQUssT0FBTyxNQUFNLEtBQUssU0FBUztBQUdoQyxXQUFLLFFBQVEsS0FBSyxVQUFVLEdBQUcsR0FBRyxLQUFLLEtBQUssWUFBWSxLQUFLLEtBQUssV0FBVztBQUc3RSxXQUFLLFFBQVEsUUFBUSxLQUFLLEtBQUssYUFBYSxLQUFLLEtBQUssS0FBSyxjQUFjLEdBQUc7QUFDNUUsV0FBSyxRQUFRLFlBQVksTUFBTSxDQUFDO0FBRWhDLFdBQUssUUFBUSxRQUFRLEtBQUssS0FBSyxhQUFhLEtBQUssR0FBRztBQUNwRCxXQUFLLFFBQVEsWUFBWSxNQUFNLEtBQUssS0FBSyxjQUFjLEVBQUU7QUFFekQsV0FBSyxXQUFXO0FBR2hCLFdBQUssU0FBUyxLQUFLLEtBQUssVUFBVSxDQUFDLEdBQUcsS0FBSyxLQUFLLEtBQUssYUFBYTtBQUNsRSxXQUFLLGVBQWUsS0FBSztBQUN6QixXQUFLLFlBQVksWUFBWSxLQUFLLFFBQVEsS0FBSyxLQUFLLFFBQVE7QUFFNUQsV0FBSyxPQUFPLEtBQUssU0FBUztBQUMxQixXQUFLLE9BQU8sS0FBSyxLQUFLLFdBQVc7QUFDakMsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxlQUFlO0FBQ3BCLFdBQUssVUFBVSxZQUFZLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRSxTQUFTLEtBQUssRUFBRSxTQUFTLENBQUM7QUFHM0UsaUJBQVcsTUFBTSxLQUFLLEtBQUssT0FBTztBQUNoQyxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksY0FBYyxFQUNsRCxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLElBQUksRUFDYixTQUFTLEVBQUU7QUFDZCxhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsR0FBRyxHQUFHO0FBQUEsVUFDTixHQUFHLEtBQUssS0FBSyxVQUFVO0FBQUEsVUFDdkIsUUFBUTtBQUFBLFVBQ1IsYUFBYSxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQy9CLENBQUM7QUFBQSxNQUNIO0FBR0EsaUJBQVcsTUFBTSxLQUFLLEtBQUssUUFBUTtBQUNqQyxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksWUFBWSxFQUNoRCxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLEdBQUcsS0FBSyxFQUNqQixTQUFTLEVBQUU7QUFDZCxhQUFLLE9BQU8sS0FBSztBQUFBLFVBQ2YsUUFBUTtBQUFBLFVBQ1IsR0FBRyxHQUFHO0FBQUEsVUFDTixHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsUUFBUTtBQUFBLFVBQ2xDLFFBQVEsR0FBRyxRQUFRO0FBQUEsVUFDbkIsUUFBUTtBQUFBLFFBQ1YsQ0FBQztBQUFBLE1BQ0g7QUFHQSxpQkFBVyxPQUFPLEtBQUssS0FBSyxVQUFVO0FBQ3BDLGNBQU0sWUFBeUUsQ0FBQztBQUNoRixpQkFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0Isb0JBQVUsS0FBSztBQUFBLFlBQ2IsR0FBRyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQUEsWUFDdkIsSUFBSSxLQUFLLE9BQU8sSUFBSSxPQUFPLElBQUksU0FBUztBQUFBLFlBQ3hDLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzFCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2hDLENBQUM7QUFBQSxRQUNIO0FBQ0EsYUFBSyxTQUFTLEtBQUs7QUFBQSxVQUNqQixRQUFRO0FBQUEsVUFDUixPQUFPLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ2pDO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSDtBQUdBLGlCQUFXLE1BQU0sS0FBSyxLQUFLLFdBQVc7QUFDcEMsY0FBTSxTQUNKLEdBQUcsU0FBUyxZQUNSLHFCQUNBLEdBQUcsU0FBUyxVQUNWLG1CQUNBO0FBQ1IsY0FBTSxRQUFRLEdBQUcsU0FBUyxXQUFXLE1BQU8sR0FBRyxTQUFTLFVBQVUsT0FBTztBQUN6RSxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsTUFBTSxFQUN6QyxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLEtBQUssRUFDZCxTQUFTLEVBQUU7QUFFZCxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sR0FBRyxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksVUFBVSxFQUM5QyxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLElBQUksRUFDYixXQUFXLEtBQUssRUFDaEIsU0FBUyxFQUFFO0FBRWQsY0FBTSxVQUFVLEtBQUssTUFBTSxHQUFHLFNBQVMsT0FBTztBQUM5QyxjQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEdBQUcsR0FBRyxLQUFLLEtBQUssVUFBVSxJQUFJLEdBQUcsR0FBRyxNQUFNLFFBQVEsT0FBTyxPQUFPO0FBQUEsVUFDcEUsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsaUJBQWlCO0FBQUEsVUFDakIsU0FBUyxFQUFFLE1BQU0sR0FBRyxPQUFPLEdBQUcsS0FBSyxHQUFHLFFBQVEsRUFBRTtBQUFBLFFBQ2xELENBQUMsRUFDQSxVQUFVLEtBQUssQ0FBQyxFQUNoQixTQUFTLEVBQUU7QUFFZCxjQUFNLE9BQU8sS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFFNUMsYUFBSyxVQUFVLEtBQUs7QUFBQSxVQUNsQixRQUFRO0FBQUEsVUFDUixPQUFPO0FBQUEsVUFDUCxHQUFHLEdBQUc7QUFBQSxVQUNOLEdBQUcsS0FBSyxLQUFLLFVBQVU7QUFBQSxVQUN2QixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSjtBQUFBLFVBQ0EsZ0JBQWdCO0FBQUEsVUFDaEIsZUFBZTtBQUFBLFVBQ2YsYUFBYTtBQUFBLFVBQ2IsUUFBUTtBQUFBLFVBQ1IsV0FBVztBQUFBLFVBQ1gsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osZUFBZTtBQUFBLFVBQ2YsWUFBWTtBQUFBLFVBQ1osYUFBYSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxRQUN6QyxDQUFDO0FBQUEsTUFDSDtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGFBQUssUUFBUSxLQUFLO0FBQUEsVUFDaEIsR0FBRyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUM3QixHQUFHLEtBQUssS0FBSyxXQUFXLEtBQUssS0FBSyxPQUFPLEtBQUssS0FBSyxLQUFLLFVBQVUsS0FBSyxLQUFLLFdBQVc7QUFBQSxVQUN2RixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixJQUFJLEVBQUUsS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzNCLFFBQVEsSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzVCLE9BQU8sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzlCLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN0QixTQUFTLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM3QixNQUFNO0FBQUEsUUFDUixDQUFDO0FBQUEsTUFDSDtBQUdBLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGNBQU0sWUFBNkMsQ0FBQztBQUNwRCxtQkFBVyxLQUFLLEtBQUssTUFBTyxXQUFVLEtBQUssRUFBRSxNQUFNO0FBQ25ELG1CQUFXLEtBQUssS0FBSyxPQUFRLFdBQVUsS0FBSyxFQUFFLE1BQU07QUFDcEQsbUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsb0JBQVUsS0FBSyxFQUFFLFFBQVEsRUFBRSxXQUFXLEVBQUUsV0FBVyxFQUFFLFVBQVU7QUFBQSxRQUNqRTtBQUNBLGFBQUssU0FBUyxPQUFPLFNBQVM7QUFBQSxNQUNoQztBQUVBLFVBQUksc0JBQXNCO0FBQ3hCLGFBQUssUUFBUSxLQUFLLFNBQVMsS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLE1BQ2pELE9BQU87QUFDTCxhQUFLLFFBQVEsS0FBSyxTQUFTLEtBQUssUUFBUSxLQUFLLEtBQUssV0FBVyxHQUFHO0FBQUEsTUFDbEU7QUFFQSxXQUFLLFNBQVMsUUFBUSxRQUFRLEtBQUssS0FBSyxVQUFVLFNBQU0sS0FBSyxLQUFLLEtBQUssRUFBRTtBQUN6RSxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxVQUFVLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssS0FBSztBQUNwQixZQUFNLElBQUksS0FBSyxLQUFLO0FBQ3BCLFlBQU0sS0FBSyxLQUFLLEtBQUs7QUFHckIsV0FBSyxVQUFVLFVBQVUsUUFBVSxDQUFDO0FBQ3BDLFdBQUssVUFBVSxVQUFVO0FBQ3pCLFdBQUssVUFBVSxPQUFPLEdBQUcsQ0FBQztBQUMxQixlQUFTLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJO0FBQy9CLGNBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFLLElBQUksS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUk7QUFDL0QsYUFBSyxVQUFVLE9BQU8sR0FBRyxLQUFLLElBQUksS0FBSztBQUFBLE1BQ3pDO0FBQ0EsV0FBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQzFCLFdBQUssVUFBVSxVQUFVO0FBQ3pCLFdBQUssVUFBVSxTQUFTO0FBR3hCLFdBQUssVUFBVSxVQUFVLEdBQUcsU0FBVSxHQUFHO0FBQ3pDLFdBQUssVUFBVSxVQUFVO0FBQ3pCLGVBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUk7QUFDL0IsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSTtBQUMvRCxZQUFJLE1BQU0sRUFBRyxNQUFLLFVBQVUsT0FBTyxHQUFHLEtBQUssSUFBSSxLQUFLO0FBQUEsWUFDL0MsTUFBSyxVQUFVLE9BQU8sR0FBRyxLQUFLLElBQUksS0FBSztBQUFBLE1BQzlDO0FBQ0EsV0FBSyxVQUFVLFdBQVc7QUFBQSxJQUM1QjtBQUFBLElBRVEsT0FBTyxHQUFXLEdBQWlCO0FBQ3pDLFlBQU0sVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUMvQixZQUFNLFFBQVEsVUFBVSxLQUFLO0FBRzdCLFlBQU0sV0FBVyxVQUFVLEtBQUssSUFBSSxNQUFNLEtBQUssSUFBSSxNQUFNLElBQUksR0FBRyxDQUFDLElBQUksS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLE1BQU0sSUFBSSxHQUFHLENBQUM7QUFDM0csV0FBSyxRQUFRLEtBQUssUUFBUSxRQUFRO0FBR2xDLFlBQU0sTUFBTSxVQUFVLE1BQU07QUFDNUIsWUFBTSxNQUFNLFVBQVUsS0FBSztBQUMzQixZQUFNLE1BQU07QUFDWixZQUFNLE1BQU07QUFFWixXQUFLLFVBQVUsTUFBTTtBQUNyQixXQUFLLFVBQVUsVUFBVSxRQUFVLElBQUk7QUFDdkMsV0FBSyxVQUFVLGdCQUFnQixLQUFLLEtBQUssS0FBSyxLQUFLLEVBQUU7QUFDckQsV0FBSyxVQUFVLFVBQVUsS0FBSyxTQUFVLElBQUk7QUFDNUMsV0FBSyxVQUFVLGtCQUFrQixLQUFLLEtBQUssS0FBSyxLQUFLLEVBQUU7QUFFdkQsV0FBSyxXQUFXLFlBQVksTUFBTSxJQUFJLE1BQU0sQ0FBQyxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDcEYsV0FBSyxVQUFVLFlBQVksTUFBTSxJQUFJLE9BQU8sVUFBVSxLQUFLLEdBQUcsRUFBRSxZQUFZLFVBQVUsU0FBUyxNQUFNO0FBQ3JHLFdBQUssVUFBVSxZQUFZLE9BQU8sVUFBVSxNQUFNLE1BQU0sT0FBTyxVQUFVLEtBQUssR0FBRyxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFHeEgsWUFBTSxNQUFNLFVBQVUsTUFBTTtBQUM1QixZQUFNLE1BQU0sVUFBVSxLQUFLO0FBQzNCLFlBQU0sTUFBTSxJQUFJLFFBQVE7QUFDeEIsWUFBTSxNQUFNO0FBRVosV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxXQUFXLFVBQVUsUUFBVSxJQUFJO0FBQ3hDLFdBQUssV0FBVyxnQkFBZ0IsS0FBSyxLQUFLLEtBQUssS0FBSyxFQUFFO0FBQ3RELFdBQUssV0FBVyxVQUFVLEtBQUssU0FBVSxJQUFJO0FBQzdDLFdBQUssV0FBVyxrQkFBa0IsS0FBSyxLQUFLLEtBQUssS0FBSyxFQUFFO0FBRXhELFdBQUssU0FBUyxZQUFZLE1BQU0sTUFBTSxJQUFJLE1BQU0sQ0FBQyxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDeEYsV0FBSyxpQkFBaUIsWUFBWSxNQUFNLE1BQU0sSUFBSSxPQUFPLFVBQVUsS0FBSyxHQUFHLEVBQUUsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUVsSCxZQUFNLFFBQVEsTUFBTTtBQUNwQixZQUFNLFFBQVEsTUFBTSxNQUFNO0FBQzFCLFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxVQUFVLFFBQVUsSUFBSTtBQUN2QyxXQUFLLFVBQVUsZ0JBQWdCLFFBQVEsSUFBSSxRQUFRLElBQUksSUFBSSxJQUFJLENBQUM7QUFDaEUsV0FBSyxVQUFVLFVBQVUsS0FBSyxTQUFVLEdBQUc7QUFDM0MsV0FBSyxVQUFVLGtCQUFrQixRQUFRLElBQUksUUFBUSxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ2xFLFdBQUssWUFBWSxZQUFZLE9BQU8sS0FBSztBQUN6QyxXQUFLLFlBQVksWUFBWSxPQUFPLEtBQUs7QUFHekMsV0FBSyxjQUFjLFlBQVksSUFBSSxHQUFHLFNBQVMsVUFBVSxLQUFLLEdBQUc7QUFHakUsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLFFBQVEsR0FBRyxVQUFVLE1BQU0sR0FBRztBQUN4RCxZQUFNLE9BQU8sVUFBVSxLQUFLO0FBQzVCLFlBQU0sUUFBUSxJQUFJLFFBQVE7QUFDMUIsWUFBTSxPQUFPLElBQUksUUFBUTtBQUN6QixXQUFLLGlCQUFpQixZQUFZLE1BQU0sSUFBSTtBQUU1QyxXQUFLLFVBQVUsTUFBTTtBQUNyQixXQUFLLFVBQVUsVUFBVSxRQUFVLElBQUk7QUFDdkMsV0FBSyxVQUFVLGdCQUFnQixHQUFHLEdBQUcsTUFBTSxNQUFNLEVBQUU7QUFDbkQsV0FBSyxVQUFVLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDMUMsV0FBSyxVQUFVLGtCQUFrQixHQUFHLEdBQUcsTUFBTSxNQUFNLEVBQUU7QUFFckQsV0FBSyxpQkFBaUIsWUFBWSxJQUFJLENBQUMsRUFBRSxZQUFZLFVBQVUsU0FBUyxNQUFNO0FBQzlFLFdBQUssbUJBQW1CLFlBQVksSUFBSSxVQUFVLEtBQUssRUFBRSxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDaEcsV0FBSyxrQkFBa0IsWUFBWSxJQUFJLFVBQVUsS0FBSyxFQUFFLEVBQUUsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUMvRixXQUFLLGtCQUFrQixZQUFZLFFBQVEsVUFBVSxNQUFNLE1BQU0sRUFBRSxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFHMUcsWUFBTSxlQUFlLFFBQVEsVUFBVSxNQUFNO0FBQzdDLFlBQU0sT0FBTyxPQUFPO0FBRXBCLFdBQUssa0JBQWtCLEtBQUssYUFBYSxLQUFLLElBQUksVUFBVSxRQUFRO0FBQ3BFLFdBQUssbUJBQW1CLFlBQVksY0FBYyxJQUFJO0FBRXRELFdBQUssa0JBQWtCLEtBQUssY0FBYyxLQUFLLElBQUksU0FBVSxPQUFRO0FBQ3JFLFdBQUssb0JBQW9CLFlBQVksUUFBUSxVQUFVLE1BQU0sTUFBTSxJQUFJO0FBRXZFLFdBQUssa0JBQWtCLEtBQUssY0FBYyxLQUFLLElBQUksVUFBVSxRQUFRO0FBQ3JFLFdBQUssb0JBQW9CLFlBQVksUUFBUSxVQUFVLEtBQUssS0FBSyxJQUFJO0FBRXJFLFdBQUssa0JBQWtCLEtBQUssZUFBZSxLQUFLLElBQUksVUFBVSxRQUFRO0FBQ3RFLFdBQUsscUJBQXFCLFlBQVksY0FBYyxJQUFJO0FBR3hELFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxVQUFVLFFBQVUsS0FBSyxXQUFXLFVBQVUsT0FBTyxJQUFJO0FBQ3hFLFdBQUssVUFBVSxTQUFTLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFFbEMsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDbkQsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDbkQsWUFBTSxNQUFNLElBQUksVUFBVTtBQUMxQixZQUFNLE1BQU0sSUFBSSxVQUFVO0FBRTFCLFdBQUssYUFBYSxNQUFNO0FBQ3hCLFdBQUssYUFBYSxVQUFVLFFBQVUsSUFBSTtBQUMxQyxXQUFLLGFBQWEsZ0JBQWdCLElBQUksSUFBSSxRQUFRLFFBQVEsRUFBRTtBQUM1RCxXQUFLLGFBQWEsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUM5QyxXQUFLLGFBQWEsa0JBQWtCLElBQUksSUFBSSxRQUFRLFFBQVEsRUFBRTtBQUU5RCxXQUFLLGFBQ0YsWUFBWSxJQUFJLEdBQUcsTUFBTSxVQUFVLEtBQUssR0FBRyxFQUMzQyxZQUFZLFVBQVUsU0FBUyxNQUFNO0FBQ3hDLFdBQUssZ0JBQ0YsWUFBWSxJQUFJLEdBQUcsTUFBTSxVQUFVLEtBQUssR0FBRyxFQUMzQyxZQUFZLFVBQVUsU0FBUyxNQUFNO0FBQ3hDLFdBQUssWUFDRixZQUFZLElBQUksR0FBRyxLQUFLLFNBQVMsSUFBSSxFQUNyQyxpQkFBaUIsU0FBUyxFQUFFLEVBQzVCLFlBQVksVUFBVSxTQUFTLE1BQU07QUFFeEMsWUFBTSxNQUFNLElBQUk7QUFDaEIsWUFBTSxNQUFNLEtBQUssVUFBVSxVQUFVLEtBQUs7QUFDMUMsV0FBSyxhQUFhLE1BQU07QUFDeEIsV0FBSyxhQUFhLFVBQVUsVUFBVSxDQUFDO0FBQ3ZDLFdBQUssYUFBYSxnQkFBZ0IsTUFBTSxLQUFLLE1BQU0sSUFBSSxLQUFLLElBQUksRUFBRTtBQUNsRSxXQUFLLGFBQWEsVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUMxQyxXQUFLLGFBQWEsa0JBQWtCLE1BQU0sS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJLEVBQUU7QUFDcEUsV0FBSyxlQUFlLFlBQVksS0FBSyxHQUFHO0FBQ3hDLFdBQUssZUFBZSxZQUFZLEtBQUssR0FBRyxFQUFFLFFBQVEsS0FBSyxFQUFFO0FBRXpELFdBQUssY0FBYztBQUNuQixXQUFLLG1CQUFtQjtBQUFBLElBQzFCO0FBQUEsSUFFUSxrQkFDTixLQUNBLElBQ0EsSUFDQSxNQUNBLFFBQ007QUFDTixVQUFJLE1BQU07QUFDVixVQUFJLFVBQVUsTUFBTSxDQUFDO0FBQ3JCLFVBQUksZ0JBQWdCLENBQUMsS0FBSyxHQUFHLENBQUMsS0FBSyxHQUFHLElBQUksSUFBSSxDQUFDO0FBQy9DLFVBQUksVUFBVSxLQUFLLFFBQVEsR0FBRztBQUM5QixVQUFJLGtCQUFrQixDQUFDLEtBQUssR0FBRyxDQUFDLEtBQUssR0FBRyxJQUFJLElBQUksQ0FBQztBQUFBLElBQ25EO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixVQUFJLEtBQUssY0FBYztBQUNyQixhQUFLLGNBQWM7QUFDbkI7QUFBQSxNQUNGO0FBQ0EsWUFBTSxTQUFTLEtBQUssZ0NBQWdDO0FBQ3BELFVBQUksVUFBVSxDQUFDLE9BQU8sZUFBZSxPQUFPLFVBQVUsVUFBVTtBQUM5RCxlQUFPLGNBQWM7QUFDckIsZUFBTyxRQUFRO0FBQ2YsZUFBTyxpQkFBaUI7QUFDeEIsZUFBTyxnQkFBZ0IsZUFBZSxPQUFPLGlCQUFpQjtBQUM5RCxlQUFPLFVBQVUsV0FBVyxJQUFJO0FBQ2hDLGFBQUssa0JBQWtCO0FBQ3ZCLGFBQUssVUFBVSxLQUFLLGNBQWMsSUFBSTtBQUN0QyxhQUFLLFlBQVksT0FBTyxHQUFHLE9BQU8sSUFBSSxJQUFJLHNCQUFzQixTQUFTO0FBQ3pFLGFBQUssa0JBQWtCLE9BQU8sR0FBRyxPQUFPLElBQUksSUFBSSxHQUFHLFFBQVE7QUFBQSxNQUM3RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixVQUFJLEtBQUssV0FBVyxhQUFhLENBQUMsS0FBSyxhQUFjO0FBQ3JELFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssVUFBVSxLQUFLLGFBQWEsTUFBTSxFQUFFO0FBQ3pDLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssVUFBVSxLQUFLLGdCQUFnQixJQUFJO0FBQ3hDLFdBQUssWUFBWSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksZ0JBQWdCLFNBQVM7QUFDckUsV0FBSyxjQUFjLFdBQVcsS0FBSztBQUFBLElBQ3JDO0FBQUEsSUFFUSxrQ0FBMEQ7QUFDaEUsVUFBSSxPQUErQjtBQUNuQyxVQUFJLFdBQVc7QUFDZixpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixZQUFJLEVBQUUsVUFBVSxjQUFjLEVBQUUsVUFBVSxVQUFXO0FBQ3JELGNBQU0sSUFBSSxlQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssTUFBTSxLQUFLLE1BQU0sRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFO0FBQzFFLFlBQUksSUFBSSxVQUFVO0FBQ2hCLHFCQUFXO0FBQ1gsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFQSxPQUFPLE9BQWUsU0FBdUI7QUFDM0MsVUFBSSxLQUFLLE9BQVE7QUFDakIsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFVBQVUsR0FBSTtBQUN4QyxXQUFLLGVBQWUsRUFBRTtBQUFBLElBQ3hCO0FBQUEsSUFFTyxlQUFlLElBQWtCO0FBQ3RDLFdBQUssV0FBVztBQUdoQixXQUFLLHFCQUFxQixFQUFFO0FBRTVCLFVBQUksS0FBSyxXQUFXLFdBQVc7QUFFN0IsY0FBTSxPQUFPLEtBQUssS0FBSyxXQUFXLE1BQU0sS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUk7QUFDdkUsY0FBTSxPQUFPLEtBQUssU0FBUyxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2hFLGFBQUssT0FBTztBQUNaLGFBQUssT0FBTztBQUNaLGFBQUssVUFBVSxZQUFZLEtBQUssTUFBTSxLQUFLLElBQUk7QUFDL0MsYUFBSyxZQUFZO0FBQUEsVUFDZixLQUFLO0FBQUEsVUFDTCxLQUFLLEtBQUssV0FBVyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUFBLFFBQ3REO0FBQ0EsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxpQkFBaUI7QUFDdEI7QUFBQSxNQUNGO0FBRUEsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxhQUFhLEVBQUU7QUFDcEIsV0FBSyxnQkFBZ0IsRUFBRTtBQUN2QixXQUFLLFlBQVksRUFBRTtBQUNuQixXQUFLLFlBQVksRUFBRTtBQUNuQixXQUFLLGVBQWUsRUFBRTtBQUN0QixXQUFLLHVCQUF1QixFQUFFO0FBQzlCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssZUFBZTtBQUNwQixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsVUFBSSxPQUFPLGNBQWMsZUFBZSxDQUFDLFVBQVUsWUFBYTtBQUNoRSxZQUFNLE9BQU8sVUFBVSxZQUFZO0FBQ25DLFlBQU0sTUFBTSxPQUFPLENBQUM7QUFDcEIsVUFBSSxDQUFDLElBQUs7QUFFVixZQUFNLE9BQU8sSUFBSSxRQUFRLENBQUMsR0FBRyxXQUFXO0FBQ3hDLFlBQU0sT0FBTyxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVc7QUFDeEMsVUFBSSxRQUFRLENBQUMsS0FBSyxtQkFBbUIsQ0FBQyxHQUFHO0FBQ3ZDLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQ0EsVUFBSSxRQUFRLENBQUMsS0FBSyxtQkFBbUIsQ0FBQyxHQUFHO0FBQ3ZDLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQ0EsV0FBSyxtQkFBbUIsQ0FBQyxJQUFJO0FBQzdCLFdBQUssbUJBQW1CLENBQUMsSUFBSTtBQUFBLElBQy9CO0FBQUEsSUFFUSxtQkFBbUY7QUFDekYsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLO0FBRVQsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsT0FBTTtBQUM1RCxVQUFJLEtBQUssU0FBUyxNQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUUsT0FBUSxPQUFNO0FBQzdELFVBQUksS0FBSyxTQUFTLEdBQUcsVUFBVSxLQUFLLE1BQU0sRUFBRSxPQUFRLE9BQU07QUFDMUQsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsT0FBTTtBQUU1RCxVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGNBQU0sS0FBSztBQUNYLGNBQU0sS0FBSztBQUFBLE1BQ2I7QUFFQSxVQUFJLFVBQ0YsS0FBSyxpQkFDTCxRQUFRLEtBQUssTUFBTSxFQUFFLFVBQVUsS0FBSyxNQUFNLE1BQU0sVUFBVSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQ2xGLFVBQUksVUFDRixLQUFLLGlCQUNMLFFBQVEsS0FBSyxNQUFNLEVBQUUsVUFBVSxLQUFLLE1BQU0sTUFBTSxVQUFVLEtBQUssTUFBTSxNQUFNLE1BQU07QUFHbkYsVUFBSSxPQUFPLGNBQWMsZUFBZSxVQUFVLGFBQWE7QUFDN0QsY0FBTSxNQUFNLFVBQVUsWUFBWSxJQUFJLENBQUM7QUFDdkMsWUFBSSxLQUFLO0FBQ1AsZ0JBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksT0FBTyxJQUFJLEtBQUssQ0FBQyxJQUFJO0FBQzdELGdCQUFNLEtBQUssS0FBSyxJQUFJLElBQUksS0FBSyxDQUFDLEtBQUssQ0FBQyxJQUFJLE9BQU8sSUFBSSxLQUFLLENBQUMsSUFBSTtBQUM3RCxnQkFBTTtBQUNOLGdCQUFNO0FBQ04sY0FBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxRQUFTLFdBQVU7QUFDbEUsY0FBSSxJQUFJLFFBQVEsQ0FBQyxHQUFHLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxRQUFTLFdBQVU7QUFBQSxRQUNwRTtBQUFBLE1BQ0Y7QUFFQSxZQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksRUFBRTtBQUM3QixVQUFJLE1BQU0sR0FBRztBQUNYLGNBQU07QUFDTixjQUFNO0FBQUEsTUFDUjtBQUNBLGFBQU8sRUFBRSxJQUFJLElBQUksU0FBUyxRQUFRO0FBQUEsSUFDcEM7QUFBQSxJQUVRLGFBQWEsSUFBa0I7QUFDckMsWUFBTSxFQUFFLElBQUksSUFBSSxTQUFTLFFBQVEsSUFBSSxLQUFLLGlCQUFpQjtBQUMzRCxVQUFJLEtBQUssZUFBZSxFQUFHLE1BQUssZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsRUFBRTtBQUdqRixZQUFNLFNBQVMsS0FBSyxlQUFlLE1BQU07QUFDekMsV0FBSyxTQUFTLEtBQUssU0FBUztBQUM1QixXQUFLLFNBQVMsS0FBSyxTQUFTO0FBRzVCLGlCQUFXLE9BQU8sS0FBSyxVQUFVO0FBQy9CLGNBQU0sSUFBSSxJQUFJO0FBQ2QsWUFDRSxLQUFLLFFBQVEsRUFBRSxLQUNmLEtBQUssUUFBUSxFQUFFLElBQUksRUFBRSxTQUNyQixLQUFLLFFBQVEsRUFBRSxJQUFJLEVBQUUsU0FBUyxLQUM5QixLQUFLLFFBQVEsRUFBRSxJQUFJLEVBQUUsU0FBUyxHQUM5QjtBQUNBLGVBQUssU0FBUyxFQUFFLEtBQUssT0FBTztBQUM1QixlQUFLLFNBQVMsRUFBRSxLQUFLLE9BQU87QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sRUFBRTtBQUMvQixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFFZCxXQUFLLFFBQVEsS0FBSyxRQUFRO0FBQzFCLFdBQUssUUFBUSxLQUFLLFFBQVE7QUFHMUIsVUFBSSxLQUFLLGNBQWM7QUFDckIsY0FBTSxLQUFLLEtBQUssT0FBTyxLQUFLLGFBQWE7QUFDekMsY0FBTSxLQUFLLEtBQUssT0FBTyxLQUFLLGFBQWE7QUFDekMsY0FBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsY0FBTSxhQUFhO0FBQ25CLFlBQUksT0FBTyxjQUFjLE9BQU8sTUFBTztBQUNyQyxlQUFLLE9BQU8sS0FBSyxhQUFhLElBQUssS0FBSyxPQUFRO0FBQ2hELGVBQUssT0FBTyxLQUFLLGFBQWEsSUFBSyxLQUFLLE9BQVE7QUFDaEQsZUFBSyxTQUFTO0FBQ2QsZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFHQSxjQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxRQUFRLEtBQUs7QUFDOUMsWUFBSSxRQUFRLEtBQUssUUFBUSxLQUFLLGVBQWU7QUFDM0MsZUFBSyxnQkFBZ0I7QUFDckIsZUFBSyxnQkFBZ0I7QUFDckIsY0FBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGlCQUFLLFlBQVk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFFQSxhQUFLLGNBQ0Y7QUFBQSxVQUNDLG1CQUFtQixLQUFLLE1BQU0sS0FBSyxlQUFlLEdBQUcsQ0FBQztBQUFBLFFBQ3hELEVBQ0MsV0FBVyxJQUFJO0FBQUEsTUFDcEIsT0FBTztBQUNMLGFBQUssY0FBYyxXQUFXLEtBQUs7QUFFbkMsWUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLHFCQUFXLFNBQVMsS0FBSyxRQUFRO0FBQy9CLGtCQUFNLE9BQU8sZUFBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxLQUFLLE1BQU0sS0FBSyxNQUFNLE1BQU0sR0FBRyxNQUFNLENBQUM7QUFDaEYsa0JBQU0sT0FBTyxLQUFLO0FBQUEsY0FDaEIsTUFBTTtBQUFBLGNBQ04sTUFBTTtBQUFBLGNBQ04sS0FBSyxTQUFTO0FBQUEsY0FDZCxLQUFLLEtBQUssV0FBVztBQUFBLGNBQ3JCLEtBQUs7QUFBQSxjQUNMLEtBQUssT0FBTztBQUFBLFlBQ2Q7QUFDQSxnQkFBSSxPQUFPLE1BQU0sU0FBUyxRQUFTLE9BQU8sTUFBTSxTQUFTLFFBQVEsS0FBSyxPQUFPLE1BQU0sSUFBSSxJQUFLO0FBQzFGLG1CQUFLLGVBQWU7QUFDcEIsbUJBQUssZUFBZTtBQUNwQixtQkFBSyxnQkFBZ0I7QUFDckIsbUJBQUssVUFBVSxLQUFLLFlBQVksSUFBSTtBQUNwQyxtQkFBSyxRQUFRLEtBQUssTUFBTSxLQUFLLElBQUs7QUFDbEM7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsV0FBSyxPQUFPLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxJQUFJLEtBQUssS0FBSyxhQUFhLEVBQUU7QUFDdEUsV0FBSyxPQUFPLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxLQUFLLEtBQUssV0FBVyxJQUFJLEtBQUssS0FBSyxVQUFVLEVBQUU7QUFHeEYsVUFBSSxLQUFLLElBQUksRUFBRSxJQUFJLEtBQUs7QUFDdEIsYUFBSyxpQkFBaUIsS0FBSztBQUFBLE1BQzdCO0FBQ0EsV0FBSyxVQUFVLFlBQVksS0FBSyxNQUFNLEtBQUssSUFBSTtBQUMvQyxXQUFLLFVBQVUsU0FBUyxDQUFDLEtBQUssY0FBYztBQUM1QyxZQUFNLGNBQWMsZUFBQUEsUUFBTyxLQUFLO0FBQUEsUUFDOUIsS0FBSyxRQUFRLFNBQVMsS0FBSyxpQkFBaUIsSUFBSTtBQUFBLFFBQ2hEO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFVBQVUsU0FBUyxlQUFBQSxRQUFPLEtBQUssT0FBTyxLQUFLLFVBQVUsT0FBTyxhQUFhLElBQUksQ0FBQztBQUduRixZQUFNLFFBQVEsS0FBSyxNQUFNLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFDL0MsVUFBSSxRQUFRLElBQUk7QUFDZCxhQUFLLHVCQUF1QjtBQUM1QixZQUFJLEtBQUssdUJBQXVCLEdBQUc7QUFDakMsZUFBSyxzQkFBc0I7QUFDM0IsZ0JBQU0sUUFBUSxLQUFLLFFBQVEsS0FBSyxpQkFBaUIsTUFBTTtBQUN2RCxlQUFLLFFBQVEsS0FBSztBQUFBLFlBQ2hCLEdBQUc7QUFBQSxZQUNILEdBQUcsS0FBSyxRQUFRLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUN2QyxLQUFLLEtBQUssaUJBQWlCLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsWUFDL0QsSUFBSSxFQUFFLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMzQixRQUFRLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxZQUM1QixPQUFPO0FBQUEsWUFDUCxNQUFNO0FBQUEsWUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMvQixNQUFNO0FBQUEsVUFDUixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFHQSxZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFlBQU0sZ0JBQWdCLEtBQUssT0FBTyxJQUFJLFFBQVE7QUFDOUMsWUFBTSxnQkFBZ0IsS0FBSyxPQUFPLElBQUksU0FBUztBQUMvQyxVQUFJLFVBQVUsZUFBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxTQUFTLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxHQUFHLENBQUM7QUFDbEYsVUFBSSxVQUFVLGVBQUFBLFFBQU8sS0FBSyxPQUFPLElBQUksU0FBUyxlQUFlLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRyxDQUFDO0FBR2xGLFdBQUssa0JBQWtCO0FBQ3ZCLFVBQUksS0FBSyxPQUFPLEtBQUssS0FBSyxXQUFXLElBQUk7QUFDdkMsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QixPQUFPO0FBQ0wsbUJBQVcsUUFBUSxLQUFLLE9BQU87QUFDN0IsY0FDRSxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssQ0FBQyxJQUFJLE1BQy9CLEtBQUssT0FBTyxLQUFLLEtBQ2pCLEtBQUssT0FBTyxLQUFLLElBQUksS0FBSyxPQUFPLFVBQ2pDO0FBQ0EsaUJBQUssa0JBQWtCO0FBQ3ZCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLGlCQUFpQjtBQUN4QixjQUFNLFNBQVMsS0FBSztBQUNwQixhQUFLLFNBQVMsS0FBSyxJQUFJLEtBQUssS0FBSyxTQUFTLEtBQUssRUFBRTtBQUNqRCxZQUFJLFNBQVMsTUFBTTtBQUNqQixlQUFLLFVBQVUsS0FBSyxjQUFjLE1BQU0sR0FBRztBQUFBLFFBQzdDO0FBQUEsTUFDRixPQUFPO0FBQ0wsY0FBTSxhQUFhLFFBQVEsS0FBSyxJQUFNO0FBQ3RDLGFBQUssU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFNBQVMsS0FBSyxLQUFLLGtCQUFrQixhQUFhLEVBQUU7QUFDbkYsWUFBSSxLQUFLLFVBQVUsR0FBRztBQUNwQixlQUFLLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxRQUFRLENBQUM7QUFDdkMsZUFBSyxVQUFVLEtBQUssYUFBYSxHQUFHO0FBQ3BDLGNBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsaUJBQUssWUFBWSxVQUFVO0FBQUEsVUFDN0IsT0FBTztBQUVMLGlCQUFLLE9BQU8sS0FBSyxLQUFLLFdBQVc7QUFDakMsaUJBQUssT0FBTyxLQUFLO0FBQ2pCLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxlQUFlO0FBQ3BCLGlCQUFLLFlBQVksS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLGlDQUFpQyxTQUFTO0FBQUEsVUFDeEY7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFlBQU0sT0FBTyxLQUFLLGdDQUFnQztBQUNsRCxVQUFJLE1BQU07QUFDUixhQUFLLGtCQUFrQjtBQUFBLE1BQ3pCLFdBQ0UsS0FBSyxvQkFDSixLQUFLLGdCQUFnQixVQUFVLGNBQWMsS0FBSyxnQkFBZ0IsVUFBVSxZQUM3RTtBQUNBLGFBQUssa0JBQWtCO0FBQUEsTUFDekI7QUFFQSxVQUFJLEtBQUssbUJBQW1CLEtBQUssZ0JBQWdCLGVBQWUsQ0FBQyxLQUFLLGNBQWM7QUFDbEYsY0FBTSxPQUFPLGVBQUFBLFFBQU8sS0FBSyxTQUFTO0FBQUEsVUFDaEMsS0FBSztBQUFBLFVBQ0wsS0FBSztBQUFBLFVBQ0wsS0FBSyxnQkFBZ0I7QUFBQSxVQUNyQixLQUFLLGdCQUFnQixJQUFJO0FBQUEsUUFDM0I7QUFDQSxZQUFJLFFBQVEsaUJBQWlCLE1BQU07QUFDakMsZ0JBQU0sZUFBZTtBQUNyQixjQUFJLFdBQVcsQ0FBQyxTQUFTO0FBQ3ZCLGlCQUFLLGdCQUFnQixpQkFBaUIsS0FBSztBQUFBLGNBQ3pDO0FBQUEsY0FDQSxLQUFLLGdCQUFnQixpQkFBaUIsZUFBZTtBQUFBLFlBQ3ZEO0FBQ0EsaUJBQUssVUFBVSxLQUFLLGVBQWUsS0FBSyxHQUFHO0FBQzNDLGdCQUFJLEtBQUssT0FBTyxJQUFJLE1BQU07QUFDeEIsbUJBQUssa0JBQWtCLEtBQUssZ0JBQWdCLEdBQUcsS0FBSyxnQkFBZ0IsSUFBSSxJQUFJLEdBQUcsUUFBUTtBQUFBLFlBQ3pGO0FBQUEsVUFDRixXQUFXLFdBQVcsQ0FBQyxTQUFTO0FBQzlCLGlCQUFLLGdCQUFnQixpQkFBaUIsS0FBSztBQUFBLGNBQ3pDO0FBQUEsY0FDQSxLQUFLLGdCQUFnQixpQkFBaUIsZUFBZSxPQUFPO0FBQUEsWUFDOUQ7QUFDQSxpQkFBSyxVQUFVLEtBQUssZUFBZSxLQUFLLEdBQUc7QUFDM0MsZ0JBQUksS0FBSyxPQUFPLElBQUksS0FBSztBQUN2QixtQkFBSyxrQkFBa0IsS0FBSyxnQkFBZ0IsR0FBRyxLQUFLLGdCQUFnQixJQUFJLElBQUksR0FBRyxRQUFRO0FBQUEsWUFDekY7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBZ0IsSUFBa0I7QUFDeEMsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsWUFBSSxFQUFFLFVBQVUsWUFBWTtBQUMxQixZQUFFLGlCQUFpQjtBQUVuQixnQkFBTSxRQUFRLEtBQUssU0FBUztBQUM1QixnQkFBTSxRQUFRLEtBQUssS0FBSyxXQUFXO0FBQ25DLFlBQUUsSUFBSSxlQUFBQSxRQUFPLEtBQUssT0FBTyxFQUFFLEdBQUcsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLENBQUMsQ0FBQztBQUN4RCxZQUFFLElBQUksZUFBQUEsUUFBTyxLQUFLLE9BQU8sRUFBRSxHQUFHLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDLENBQUM7QUFDeEQsWUFBRSxPQUFPLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLFNBQVMsS0FBSyxJQUFJLEdBQUcsSUFBSSxFQUFFLGdCQUFnQixHQUFHLENBQUM7QUFDOUUsWUFBRSxVQUFVLFdBQVcsS0FBSztBQUM1QixZQUFFLFVBQVUsV0FBVyxLQUFLO0FBQzVCLFlBQUUsV0FBVyxNQUFNO0FBQ25CO0FBQUEsUUFDRjtBQUVBLFlBQUksRUFBRSxVQUFVLFdBQVc7QUFDekIsWUFBRSxjQUFjO0FBQ2hCLFlBQUUsT0FBTyxXQUFXLEtBQUs7QUFDekIsWUFBRSxVQUFVLFdBQVcsS0FBSztBQUM1QixZQUFFLFVBQVUsV0FBVyxLQUFLO0FBQzVCLFlBQUUsV0FBVyxNQUFNO0FBQ25CO0FBQUEsUUFDRjtBQUdBLFVBQUUsZ0JBQWdCLEVBQUUsY0FBYyxlQUFlLEVBQUUsaUJBQWlCLFVBQVU7QUFDOUUsY0FBTSxZQUFZLEVBQUUsZ0JBQWdCLEVBQUU7QUFDdEMsY0FBTSxRQUFRLEVBQUUsZ0JBQWdCLEVBQUU7QUFHbEMsWUFBSSxFQUFFLGFBQWE7QUFDakIsZ0JBQU0sV0FBVyxlQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLEtBQUssS0FBSyxFQUFFLGNBQWMsSUFBSSxNQUFNLE1BQU0sSUFBSTtBQUN4RixZQUFFLFVBQVUsU0FBUyxRQUFRO0FBQzdCLGNBQUksUUFBUSxnQkFBZ0I7QUFDMUIsY0FBRSxVQUFVLFFBQVEsUUFBUTtBQUFBLFVBQzlCLFdBQVcsUUFBUSxNQUFNO0FBQ3ZCLGNBQUUsVUFBVSxRQUFRLFFBQVE7QUFBQSxVQUM5QixPQUFPO0FBQ0wsY0FBRSxVQUFVLFVBQVU7QUFBQSxVQUN4QjtBQUFBLFFBQ0Y7QUFJQSxjQUFNLFNBQVMsRUFBRSxZQUFZLEVBQUUsT0FBTyxVQUFVO0FBQ2hELFlBQUksRUFBRSxLQUFLLEtBQUssS0FBSyxVQUFVLEtBQUssVUFBVSxHQUFHO0FBQy9DLFlBQUUsSUFBSSxLQUFLLEtBQUssVUFBVTtBQUMxQixZQUFFLEtBQUs7QUFDUCxZQUFFLE1BQU0sS0FBSyxJQUFJLEtBQUssRUFBRTtBQUN4QixZQUFFLFFBQVEsRUFBRSxjQUFjLGlCQUFpQjtBQUFBLFFBQzdDLE9BQU87QUFDTCxZQUFFLFFBQVE7QUFDVixZQUFFLE1BQU0sU0FBUztBQUVqQixnQkFBTSxZQUFZLEVBQUUsS0FBSyxLQUFLLElBQUksRUFBRSxFQUFFLElBQUksUUFBUyxFQUFFLEtBQUs7QUFDMUQsWUFBRSxNQUFNLFlBQVk7QUFHcEIscUJBQVcsT0FBTyxLQUFLLFVBQVU7QUFDL0Isa0JBQU0sSUFBSSxJQUFJO0FBQ2QsZ0JBQ0UsRUFBRSxLQUFLLEVBQUUsS0FDVCxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsU0FDZixFQUFFLElBQUksTUFBTSxFQUFFLElBQUksRUFBRSxTQUFTLEtBQzdCLEVBQUUsSUFBSSxNQUFNLEVBQUUsSUFBSSxFQUFFLFNBQVMsR0FDN0I7QUFDQSxnQkFBRSxNQUFNLEVBQUUsS0FBSyxPQUFPO0FBQUEsWUFDeEI7QUFBQSxVQUNGO0FBQ0EsWUFBRSxNQUFNLEtBQUssSUFBSSxPQUFPLEVBQUU7QUFFMUIsWUFBRSxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEVBQUUsSUFBSSxFQUFFLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxhQUFhLEVBQUU7QUFDdEUsWUFBRSxLQUFLLEVBQUUsS0FBSztBQUVkLGNBQUksRUFBRSxJQUFJLEtBQUssS0FBSyxVQUFVLEdBQUc7QUFDL0IsY0FBRSxJQUFJLEtBQUssS0FBSyxVQUFVO0FBQzFCLGNBQUUsS0FBSztBQUFBLFVBQ1Q7QUFHQSxjQUFJLEVBQUUsS0FBSyxPQUFPLEtBQUssT0FBTyxLQUFLLFFBQVEsaUJBQWlCLE9BQU8sT0FBTztBQUN4RSxpQkFBSyxrQkFBa0IsRUFBRSxHQUFHLEVBQUUsSUFBSSxJQUFJLEdBQUcsUUFBUSxpQkFBaUIsV0FBVyxRQUFRO0FBQUEsVUFDdkY7QUFBQSxRQUNGO0FBR0EsWUFBSSxFQUFFLElBQUksTUFBTSxLQUFLLEtBQUssV0FBVyxJQUFJO0FBQ3ZDLGdCQUFNLGNBQWMsS0FBSyxJQUFJLEVBQUUsRUFBRTtBQUNqQyxjQUFJLGNBQWMscUJBQXFCLFFBQVEsaUJBQWlCLE1BQU07QUFDcEUsaUJBQUssb0JBQW9CLENBQUM7QUFBQSxVQUM1QixPQUFPO0FBQ0wsaUJBQUssc0JBQXNCLEdBQUcsV0FBVztBQUFBLFVBQzNDO0FBQ0E7QUFBQSxRQUNGO0FBR0EsVUFBRSxlQUFlLE1BQU0sRUFBRSxVQUFVLFdBQVcsTUFBTTtBQUNwRCxjQUFNLE9BQU8sRUFBRSxVQUFVLFdBQVcsS0FBSyxJQUFJLEVBQUUsV0FBVyxJQUFJLElBQUksRUFBRSxLQUFLLE9BQU87QUFDaEYsVUFBRSxPQUFPLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUFFLFNBQVMsSUFBSTtBQUU1QyxjQUFNLGFBQWEsRUFBRSxPQUFPLFNBQVMsV0FBVyxLQUFLO0FBQ3JELFVBQUUsVUFBVSxZQUFZLEVBQUUsR0FBRyxFQUFFLElBQUksVUFBVSxFQUFFLFNBQVMsT0FBTyxHQUFHO0FBR2xFLFlBQUksRUFBRSxhQUFhO0FBQ2pCLGdCQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUUsYUFBYTtBQUMxQyxZQUFFLFVBQ0MsWUFBWSxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFDekIsUUFBUSxPQUFPLE9BQU8sU0FBUyxFQUFFLE9BQU8sR0FBRztBQUFBLFFBQ2hELE9BQU87QUFDTCxZQUFFLFVBQ0MsWUFBWSxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsRUFDekIsUUFBUSxHQUFHLEVBQUUsT0FBTyxNQUFNLFdBQVEsRUFBRSxPQUFPLEdBQUc7QUFBQSxRQUNuRDtBQUdBLFVBQUUsV0FBVyxNQUFNO0FBQ25CLGNBQU0sV0FBVyxlQUFBQSxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssTUFBTSxLQUFLLE1BQU0sRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFO0FBQ2pGLFlBQUksV0FBVyxnQkFBZ0I7QUFDN0IsZ0JBQU0sWUFBWSxDQUFDLEVBQUUsY0FDakIsV0FDQSxRQUFRLGlCQUNOLFdBQ0EsUUFBUSxPQUNOLFVBQ0E7QUFDUixZQUFFLFdBQVcsVUFBVSxLQUFLLFdBQVcsSUFBSTtBQUMzQyxZQUFFLFdBQVcsYUFBYSxFQUFFLEdBQUcsRUFBRSxJQUFJLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLENBQUMsSUFBSSxDQUFDO0FBQUEsUUFDOUU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLEdBQW9CLGFBQTJCO0FBQzNFLFFBQUUsUUFBUTtBQUNWLFFBQUUsZ0JBQWdCO0FBQ2xCLFdBQUssa0JBQWtCO0FBRXZCLFlBQU0saUJBQWlCLGNBQWMsS0FBSyxNQUFNO0FBQ2hELFlBQU0sV0FBVyxFQUFFLE9BQU8sU0FBUztBQUNuQyxXQUFLLFNBQVM7QUFDZCxVQUFJLEtBQUssUUFBUSxLQUFLLFdBQVc7QUFDL0IsYUFBSyxZQUFZLEtBQUs7QUFDdEIsc0JBQWMsS0FBSyxTQUFTO0FBQUEsTUFDOUI7QUFFQSxXQUFLLFVBQVUsS0FBSyxlQUFlLElBQUk7QUFDdkMsV0FBSztBQUFBLFFBQ0gsRUFBRTtBQUFBLFFBQ0YsS0FBSyxLQUFLLFdBQVc7QUFBQSxRQUNyQixXQUFXLFFBQVEsS0FBSyxFQUFFLE9BQU8sSUFBSTtBQUFBLFFBQ3JDO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGFBQUssUUFBUSxLQUFLO0FBQUEsVUFDaEIsR0FBRyxFQUFFO0FBQUEsVUFDTCxHQUFHLEtBQUssS0FBSyxXQUFXO0FBQUEsVUFDeEIsSUFBSSxLQUFLLElBQUk7QUFBQSxVQUNiLElBQUksSUFBSSxJQUFJO0FBQUEsVUFDWixPQUFPLE9BQU8sSUFBSTtBQUFBLFVBQ2xCLE1BQU07QUFBQSxVQUNOLFNBQVMsT0FBTyxJQUFJO0FBQUEsUUFDdEIsQ0FBQztBQUFBLE1BQ0g7QUFDQSxXQUFLLGtCQUFrQixFQUFFLEdBQUcsS0FBSyxLQUFLLFdBQVcsSUFBSSxJQUFJLFFBQVE7QUFBQSxJQUNuRTtBQUFBLElBRVEsb0JBQW9CLEdBQTBCO0FBQ3BELFFBQUUsUUFBUTtBQUNWLFFBQUUsYUFBYTtBQUNmLFdBQUssUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFFBQVEsQ0FBQztBQUV2QyxXQUFLLFVBQVUsS0FBSyxhQUFhLEdBQUc7QUFDcEMsV0FBSyxRQUFRLEtBQUssTUFBTSxLQUFLLEtBQUs7QUFHbEMsV0FBSyxZQUFZLFFBQVEsUUFBUSxFQUFFLFlBQVksZUFBQUEsUUFBTyxVQUFVLElBQUk7QUFDcEUsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGFBQUssWUFBWSxVQUFVLEVBQUUsWUFBWSxlQUFBQSxRQUFPLFVBQVUsUUFBUTtBQUFBLE1BQ3BFLENBQUM7QUFFRCxXQUFLO0FBQUEsUUFDSCxFQUFFO0FBQUEsUUFDRixLQUFLLEtBQUssV0FBVztBQUFBLFFBQ3JCO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sRUFBRSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksWUFBWSxFQUNoRCxTQUFTLEVBQUUsRUFDWCxTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUksR0FBRztBQUNyQyxZQUFJLEtBQUssU0FBVSxNQUFLLFNBQVMsT0FBTyxHQUFHO0FBQzNDLGFBQUssT0FBTyxLQUFLO0FBQUEsVUFDZixHQUFHLEVBQUU7QUFBQSxVQUNMLEdBQUcsS0FBSyxLQUFLLFdBQVc7QUFBQSxVQUN4QixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUM1QixJQUFJLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN6QixLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUFBLFVBQy9CLE9BQU8sS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzlCLE1BQU07QUFBQSxVQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQy9CLFFBQVE7QUFBQSxRQUNWLENBQUM7QUFBQSxNQUNIO0FBQ0EsV0FBSyxrQkFBa0IsRUFBRSxHQUFHLEtBQUssS0FBSyxXQUFXLElBQUksSUFBSSxRQUFRO0FBRWpFLFVBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsYUFBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGNBQUksS0FBSyxXQUFXLFdBQVc7QUFDN0IsaUJBQUssWUFBWSxVQUFVO0FBQUEsVUFDN0I7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxJQUFrQjtBQUVwQyxZQUFNLFNBQVMsS0FBSyxVQUFVLEtBQUssQ0FBQyxNQUFNLEVBQUUsVUFBVSxRQUFRO0FBQzlELFVBQUksUUFBUTtBQUNWLGFBQUssZUFBZSxlQUFBQSxRQUFPLEtBQUssTUFBTSxPQUFPLElBQUksS0FBSyxLQUFLLEtBQUssS0FBSyxhQUFhLEdBQUc7QUFBQSxNQUN2RixPQUFPO0FBQ0wsYUFBSyxlQUFlLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSyxLQUFLLGFBQWEsR0FBRztBQUFBLE1BQ3ZGO0FBRUEsWUFBTSxnQkFBZ0IsU0FBUyxNQUFNO0FBQ3JDLFlBQU0sS0FBSyxLQUFLLGVBQWUsS0FBSztBQUNwQyxZQUFNLE9BQU8sZUFBQUEsUUFBTyxLQUFLLE1BQU0sSUFBSSxDQUFDLGdCQUFnQixJQUFJLGdCQUFnQixFQUFFO0FBQzFFLFdBQUssVUFBVTtBQUVmLFlBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUMzQyxZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUk7QUFDN0MsV0FBSyxZQUFZLFlBQVksS0FBSyxRQUFRLEtBQUssS0FBSyxXQUFXLEdBQUcsRUFBRSxTQUFTLElBQUk7QUFFakYsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGFBQUssa0JBQWtCLEtBQUssSUFBSSxHQUFHLEtBQUssa0JBQWtCLEVBQUU7QUFBQSxNQUM5RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsVUFBRSxlQUFlO0FBQ2pCLFlBQUksRUFBRSxlQUFlLEdBQUc7QUFDdEIsWUFBRSxjQUFjO0FBQ2hCLGVBQUssUUFBUSxLQUFLO0FBQUEsWUFDaEIsR0FBRyxFQUFFLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFlBQ2pDLEdBQUcsRUFBRSxJQUFJO0FBQUEsWUFDVCxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUM1QixJQUFJLEVBQUUsS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzNCLFFBQVEsSUFBSSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzVCLE9BQU87QUFBQSxZQUNQLE1BQU07QUFBQSxZQUNOLFNBQVMsRUFBRSxPQUFPLFdBQVc7QUFBQSxZQUM3QixNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sV0FBVztBQUFBLFVBQzFDLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQWUsSUFBa0I7QUFDdkMsaUJBQVcsT0FBTyxLQUFLLFVBQVU7QUFDL0IsWUFBSSxTQUFTLEtBQUs7QUFDbEIsY0FBTSxNQUFNLElBQUksT0FBTyxNQUFNLElBQUksSUFBSTtBQUNyQyxjQUFNLFFBQVEsS0FBSyxJQUFJLElBQUksT0FBTyxFQUFFLElBQUk7QUFDeEMsbUJBQVcsS0FBSyxJQUFJLFdBQVc7QUFDN0IsWUFBRSxLQUFLLE1BQU0sUUFBUTtBQUNyQixjQUFJLEVBQUUsSUFBSSxJQUFJLE9BQU8sTUFBTyxHQUFFLEtBQUssSUFBSSxPQUFPO0FBQzlDLGNBQUksRUFBRSxJQUFJLEVBQUcsR0FBRSxLQUFLLElBQUksT0FBTztBQUFBLFFBQ2pDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUFxQixJQUFrQjtBQUU3QyxlQUFTLElBQUksS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNqRCxjQUFNLElBQUksS0FBSyxRQUFRLENBQUM7QUFDeEIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxNQUFNLEVBQUUsS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLElBQUksQ0FBQyxJQUFJLEtBQUs7QUFDckQsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFlBQUksRUFBRSxRQUFRLEVBQUUsV0FBVyxFQUFFLEtBQUssS0FBSyxLQUFLLFdBQVcsR0FBRztBQUN4RCxlQUFLLFFBQVEsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssUUFBUSxTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUksTUFBTTtBQUNwRCxhQUFLLFFBQVEsS0FBSztBQUFBLFVBQ2hCLEdBQUcsS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDN0IsR0FBRyxLQUFLLEtBQUssVUFBVTtBQUFBLFVBQ3ZCLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQzVCLElBQUksRUFBRSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDM0IsUUFBUSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDOUIsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sU0FBUyxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDN0IsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFHQSxlQUFTLElBQUksS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNqRCxjQUFNLElBQUksS0FBSyxRQUFRLENBQUM7QUFDeEIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxNQUFNLEtBQUs7QUFDYixVQUFFLE1BQU0sS0FBSztBQUNiLFVBQUUsUUFBUSxLQUFLLElBQUksR0FBRyxJQUFJLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDNUMsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUF1QixJQUFrQjtBQUMvQyxlQUFTLElBQUksS0FBSyxPQUFPLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoRCxjQUFNLElBQUksS0FBSyxPQUFPLENBQUM7QUFDdkIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxNQUFNLE1BQU07QUFDZCxVQUFFLE1BQU0sS0FBSyxJQUFJLE9BQU8sRUFBRTtBQUMxQixVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsT0FBTyxFQUFFLE9BQU87QUFDbEIsVUFBRSxPQUNDLFlBQVksRUFBRSxHQUFHLEVBQUUsQ0FBQyxFQUNwQixZQUFZLEVBQUUsR0FBRyxFQUNqQixTQUFTLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTyxDQUFDO0FBQy9DLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixZQUFFLE9BQU8sUUFBUTtBQUNqQixlQUFLLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFFQSxlQUFTLElBQUksS0FBSyxRQUFRLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNqRCxjQUFNLElBQUksS0FBSyxRQUFRLENBQUM7QUFDeEIsVUFBRSxRQUFRO0FBQ1YsVUFBRSxLQUFLLEtBQUssRUFBRSxLQUFLO0FBQ25CLFVBQUUsS0FBSyxTQUFTLEtBQUssSUFBSSxHQUFHLElBQUksRUFBRSxPQUFPLEVBQUUsT0FBTyxDQUFDO0FBQ25ELFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUztBQUN2QixZQUFFLEtBQUssUUFBUTtBQUNmLGVBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHNCQUE0QjtBQUVsQyxXQUFLLFdBQVcsTUFBTTtBQUN0QixZQUFNLFlBQVk7QUFDbEIsZUFBUyxJQUFJLEdBQUcsSUFBSSxXQUFXLEtBQUs7QUFDbEMsY0FBTSxLQUFLLE1BQU0sSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsT0FBTyxDQUFDLElBQUk7QUFDL0QsY0FBTSxPQUFPLEtBQU0sSUFBSSxJQUFLO0FBQzVCLGNBQU0sT0FBTyxPQUFPO0FBQ3BCLGNBQU0sUUFBUSxRQUFRLEtBQUssSUFBSSxLQUFLLFVBQVUsTUFBTSxJQUFJLEdBQUcsSUFBSTtBQUMvRCxhQUFLLFdBQVcsVUFBVSxVQUFVLEtBQUs7QUFDekMsYUFBSyxXQUFXLFVBQVU7QUFDMUIsYUFBSyxXQUFXLE9BQU8sS0FBSyxPQUFPLEdBQUcsS0FBSyxLQUFLLFdBQVcsRUFBRTtBQUM3RCxhQUFLLFdBQVcsT0FBTyxLQUFLLE9BQU8sR0FBRyxLQUFLLEtBQUssV0FBVyxFQUFFO0FBQzdELGFBQUssV0FBVyxPQUFPLEtBQUssTUFBTSxPQUFPLEdBQUcsS0FBSyxLQUFLLE9BQU87QUFDN0QsYUFBSyxXQUFXLE9BQU8sS0FBSyxNQUFNLE9BQU8sR0FBRyxLQUFLLEtBQUssT0FBTztBQUM3RCxhQUFLLFdBQVcsVUFBVTtBQUMxQixhQUFLLFdBQVcsU0FBUztBQUFBLE1BQzNCO0FBR0EsV0FBSyxXQUFXLE1BQU07QUFDdEIsaUJBQVcsT0FBTyxLQUFLLFVBQVU7QUFDL0IsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE1BQU0sRUFBRSxNQUFNLElBQUksSUFBSTtBQUM1QixhQUFLLFdBQVcsVUFBVSxTQUFVLElBQUk7QUFDeEMsYUFBSyxXQUFXLGdCQUFnQixFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsU0FBUyxHQUFHLEVBQUUsT0FBTyxFQUFFLFFBQVEsRUFBRTtBQUU5RSxtQkFBVyxLQUFLLElBQUksV0FBVztBQUM3QixnQkFBTSxLQUFLLEVBQUUsSUFBSSxFQUFFO0FBQ25CLGdCQUFNLEtBQUssRUFBRSxJQUFJLEVBQUUsSUFBSSxLQUFLLElBQUksSUFBSSxRQUFRLEVBQUUsSUFBSSxJQUFJLElBQUk7QUFDMUQsZUFBSyxXQUFXLFVBQVUsS0FBSyxVQUFVLEVBQUUsUUFBUSxJQUFJO0FBQ3ZELGVBQUssV0FBVyxVQUFVO0FBQzFCLGVBQUssV0FBVyxPQUFPLElBQUksRUFBRTtBQUM3QixlQUFLLFdBQVcsT0FBTyxLQUFLLE1BQU0sRUFBRSxLQUFLLEVBQUU7QUFFM0MsZUFBSyxXQUFXLE9BQU8sS0FBSyxPQUFPLEVBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQztBQUNyRCxlQUFLLFdBQVcsT0FBTyxLQUFLLE1BQU0sRUFBRSxLQUFLLEVBQUU7QUFDM0MsZUFBSyxXQUFXLE9BQU8sS0FBSyxPQUFPLEVBQUUsTUFBTSxJQUFJLEtBQUssQ0FBQztBQUNyRCxlQUFLLFdBQVcsV0FBVztBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUdBLFdBQUssUUFBUSxNQUFNO0FBQ25CLFlBQU0sVUFBVSxLQUFLLGlCQUFpQixJQUFJO0FBQzFDLFlBQU0sUUFBUSxLQUFLLE9BQU8sVUFBVTtBQUNwQyxZQUFNLFFBQVEsS0FBSyxPQUFPO0FBQzFCLFdBQUssUUFBUSxVQUFVLFVBQVUsSUFBSTtBQUNyQyxXQUFLLFFBQVEsVUFBVTtBQUN2QixXQUFLLFFBQVEsT0FBTyxPQUFPLEtBQUs7QUFDaEMsV0FBSyxRQUFRLE9BQU8sUUFBUSxVQUFVLEtBQUssUUFBUSxFQUFFO0FBQ3JELFdBQUssUUFBUSxPQUFPLFFBQVEsVUFBVSxLQUFLLFFBQVEsRUFBRTtBQUNyRCxXQUFLLFFBQVEsVUFBVTtBQUN2QixXQUFLLFFBQVEsU0FBUztBQUd0QixVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssUUFBUSxVQUFVLEdBQUcsU0FBVSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQyxJQUFJLElBQUk7QUFDNUUsYUFBSyxRQUFRLGFBQWEsS0FBSyxNQUFNLEtBQUssTUFBTSxFQUFFO0FBQUEsTUFDcEQ7QUFHQSxXQUFLLFVBQVUsTUFBTTtBQUNyQixZQUFNLFNBQVMsS0FBSyxTQUFTO0FBQzdCLFlBQU0sU0FBUyxLQUFLLEtBQUssV0FBVztBQUNwQyxZQUFNLFVBQVUsS0FBSztBQUNyQixZQUFNLFVBQVUsS0FBSyxPQUFPO0FBRTVCLFVBQUksS0FBSyxjQUFjO0FBRXJCLGFBQUssVUFBVSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQzVDLGFBQUssVUFBVSxVQUFVO0FBQ3pCLGFBQUssVUFBVSxPQUFPLFFBQVEsTUFBTTtBQUNwQyxhQUFLLFVBQVUsT0FBTyxLQUFLLGFBQWEsR0FBRyxLQUFLLGFBQWEsQ0FBQztBQUM5RCxhQUFLLFVBQVUsT0FBTyxTQUFTLE9BQU87QUFDdEMsYUFBSyxVQUFVLFdBQVc7QUFHMUIsYUFBSyxVQUFVLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDMUMsYUFBSyxVQUFVO0FBQUEsVUFDYixLQUFLLGFBQWE7QUFBQSxVQUNsQixLQUFLLGFBQWE7QUFBQSxVQUNsQixLQUFLLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxJQUFJO0FBQUEsUUFDckM7QUFBQSxNQUNGLE9BQU87QUFFTCxhQUFLLFVBQVUsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUM1QyxjQUFNLFFBQVEsU0FBUyxXQUFXLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUc7QUFDdEUsY0FBTSxRQUFRLFNBQVMsV0FBVyxJQUFJO0FBQ3RDLGNBQU0sUUFBUSxJQUFJLGVBQUFBLFFBQU8sT0FBTztBQUFBLFVBQzlCLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsUUFBUSxNQUFNO0FBQUEsVUFDdEMsSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxNQUFNLElBQUk7QUFBQSxVQUNsQyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLFNBQVMsT0FBTztBQUFBLFFBQzFDO0FBQ0EsY0FBTSxLQUFLLEtBQUssV0FBVyxFQUFFO0FBQUEsTUFDL0I7QUFHQSxZQUFNLFFBQVEsS0FBSyxTQUFTO0FBQzVCLFlBQU0sUUFBUSxLQUFLLEtBQUssV0FBVztBQUNuQyxVQUFJLEtBQUssa0JBQWtCLEdBQUc7QUFDNUIsYUFBSyxVQUFVLFVBQVUsR0FBRyxVQUFVLEtBQUssZUFBZTtBQUMxRCxhQUFLLFVBQVUsYUFBYSxPQUFPLE9BQU8sTUFBTSxNQUFNLEtBQUssbUJBQW1CLEVBQUU7QUFBQSxNQUNsRjtBQUdBLFdBQUssVUFBVSxNQUFNO0FBQ3JCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGNBQU0sT0FBTyxJQUFJLEVBQUUsT0FBTyxFQUFFO0FBQzVCLGFBQUssVUFBVSxVQUFVLEVBQUUsTUFBTSxFQUFFLFFBQVEsT0FBTyxJQUFJO0FBQ3RELGFBQUssVUFBVSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQzVDLGFBQUssVUFBVSxVQUFVLEdBQUcsVUFBVSxFQUFFLFFBQVEsT0FBTyxHQUFHO0FBQzFELGFBQUssVUFBVSxhQUFhLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQUEsTUFDaEQ7QUFHQSxXQUFLLFdBQVcsTUFBTTtBQUN0QixXQUFLLFdBQVcsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUM3QyxXQUFLLFdBQVcsVUFBVTtBQUMxQixlQUFTLElBQUksR0FBRyxLQUFLLEtBQUssS0FBSyxZQUFZLEtBQUssSUFBSTtBQUNsRCxjQUFNLEtBQUssS0FBSyxLQUFLLFdBQVcsS0FBSyxJQUFJLElBQUksUUFBUSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQzNFLFlBQUksTUFBTSxFQUFHLE1BQUssV0FBVyxPQUFPLEdBQUcsRUFBRTtBQUFBLFlBQ3BDLE1BQUssV0FBVyxPQUFPLEdBQUcsRUFBRTtBQUFBLE1BQ25DO0FBQ0EsV0FBSyxXQUFXLFdBQVc7QUFHM0IsV0FBSyxVQUFVLE1BQU07QUFDckIsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsYUFBSyxVQUFVLFVBQVUsR0FBRyxVQUFVLEVBQUUsS0FBSztBQUM3QyxhQUFLLFVBQVUsY0FBYyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsS0FBSyxHQUFHLEVBQUUsS0FBSyxDQUFDO0FBQUEsTUFDM0Q7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxVQUFVLEtBQUssTUFBTSxRQUFRLE9BQU8sS0FBSyxNQUFNLFNBQVM7QUFDOUQsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFNLE9BQU8sU0FBUyxVQUFVLEtBQUs7QUFDckMsWUFBTSxPQUFPLFVBQVUsTUFBTTtBQUM3QixZQUFNLE9BQU87QUFFYixXQUFLLGFBQWEsTUFBTTtBQUN4QixXQUFLLGFBQWEsVUFBVSxRQUFVLENBQUM7QUFDdkMsV0FBSyxhQUFhLGdCQUFnQixNQUFNLE1BQU0sTUFBTSxNQUFNLENBQUM7QUFFM0QsWUFBTSxPQUFPLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLEdBQUcsQ0FBQztBQUN0RCxZQUFNLE1BQU0sS0FBSyxrQkFDYixVQUNBLE9BQU8sT0FDTCxVQUNBLE9BQU8sT0FDTCxXQUNBO0FBQ1IsV0FBSyxhQUFhLFVBQVUsS0FBSyxDQUFDO0FBQ2xDLFdBQUssYUFBYSxnQkFBZ0IsTUFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxHQUFHLE1BQU0sQ0FBQztBQUFBLElBQ2pGO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxVQUFVLEtBQUssTUFBTSxRQUFRLE9BQU8sS0FBSyxNQUFNLFNBQVM7QUFDOUQsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssTUFBTSxRQUFRLFFBQVEsR0FBRyxVQUFVLE1BQU0sR0FBRztBQUN2RSxZQUFNLFNBQVM7QUFDZixZQUFNLFNBQVMsVUFBVSxLQUFLO0FBQzlCLFlBQU0sU0FBUyxLQUFLLElBQUksS0FBSyxRQUFRLFVBQVUsTUFBTSxJQUFJO0FBQ3pELFlBQU0sU0FBUztBQUVmLFdBQUssU0FBUyxNQUFNO0FBRXBCLFdBQUssU0FBUyxVQUFVLFFBQVUsQ0FBQztBQUNuQyxXQUFLLFNBQVMsZ0JBQWdCLFFBQVEsUUFBUSxRQUFRLFFBQVEsQ0FBQztBQUcvRCxZQUFNLFNBQVMsU0FBUztBQUN4QixZQUFNLFFBQVEsU0FBUztBQUN2QixZQUFNLFVBQVUsU0FBUyxTQUFTO0FBRWxDLFdBQUssU0FBUyxVQUFVLFNBQVUsSUFBSTtBQUN0QyxXQUFLLFNBQVMsZ0JBQWdCLFFBQVEsUUFBUSxRQUFRLFFBQVEsRUFBRSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUUsQ0FBQztBQUM1RixXQUFLLFNBQVMsVUFBVSxTQUFVLElBQUk7QUFDdEMsV0FBSyxTQUFTLFNBQVMsU0FBUyxRQUFRLFFBQVEsT0FBTyxNQUFNO0FBQzdELFdBQUssU0FBUyxVQUFVLFVBQVUsSUFBSTtBQUN0QyxXQUFLLFNBQVMsZ0JBQWdCLFNBQVMsU0FBUyxPQUFPLFFBQVEsU0FBUyxRQUFRO0FBQUEsUUFDOUUsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLE1BQ04sQ0FBQztBQUdELFdBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxHQUFHO0FBQ3hDLFdBQUssU0FBUyxVQUFVO0FBQ3hCLFdBQUssU0FBUyxPQUFPLFNBQVMsUUFBUSxTQUFTLENBQUM7QUFDaEQsV0FBSyxTQUFTLE9BQU8sU0FBUyxRQUFRLFNBQVMsU0FBUyxDQUFDO0FBQ3pELFdBQUssU0FBUyxXQUFXO0FBR3pCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxLQUFLLEVBQUUsZUFBZSxFQUFFLFVBQVUsY0FBYyxFQUFFLFVBQVUsV0FBVztBQUN6RSxjQUFNLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE1BQU0sRUFBRSxnQkFBZ0IsRUFBRSxTQUFTLEdBQUcsQ0FBRztBQUNuRSxjQUFNLEtBQUssU0FBVSxRQUFRLElBQU87QUFDcEMsYUFBSyxTQUFTLFVBQVUsVUFBVSxDQUFDO0FBQ25DLGFBQUssU0FBUyxnQkFBZ0IsS0FBSyxHQUFHLFNBQVMsR0FBRyxHQUFHLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDcEU7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBdUI7QUFDN0IsWUFBTSxRQUFRLEtBQUssTUFBTSxLQUFLLE1BQU07QUFDcEMsV0FBSyxXQUFXLFFBQVEsS0FBSyxrQkFBa0IsV0FBTSxLQUFLLGFBQVEsV0FBTSxLQUFLLEdBQUc7QUFDaEYsV0FBSyxVQUFVLFFBQVEsUUFBUSxTQUFJLE9BQU8sS0FBSyxLQUFLLENBQUMsR0FBRyxTQUFJLE9BQU8sS0FBSyxJQUFJLEdBQUcsSUFBSSxLQUFLLEtBQUssQ0FBQyxDQUFDLEVBQUU7QUFDakcsV0FBSyxVQUFVLFFBQVEsU0FBUyxLQUFLLEtBQUssRUFBRTtBQUU1QyxZQUFNLFlBQVksS0FBSyxVQUFVLE9BQU8sQ0FBQ0MsT0FBTUEsR0FBRSxVQUFVLFVBQVUsRUFBRTtBQUN2RSxXQUFLLGlCQUFpQixRQUFRLFlBQVksU0FBUyxJQUFJLEtBQUssVUFBVSxNQUFNLEVBQUU7QUFFOUUsV0FBSyxjQUFjO0FBR25CLFlBQU0sSUFBSSxLQUFLO0FBQ2YsVUFBSSxLQUFLLGNBQWM7QUFDckIsYUFBSyxtQkFBbUIsV0FBVyxLQUFLO0FBQ3hDLGFBQUssb0JBQW9CLFdBQVcsS0FBSztBQUN6QyxhQUFLLG9CQUFvQixXQUFXLEtBQUs7QUFDekMsYUFBSyxxQkFBcUIsV0FBVyxJQUFJO0FBQUEsTUFDM0MsV0FBVyxLQUFLLEVBQUUsVUFBVSxjQUFjLEVBQUUsVUFBVSxXQUFXO0FBQy9ELGNBQU0sT0FBTyxlQUFBRCxRQUFPLEtBQUssU0FBUyxRQUFRLEtBQUssTUFBTSxLQUFLLE1BQU0sRUFBRSxHQUFHLEVBQUUsSUFBSSxFQUFFO0FBQzdFLGNBQU0sVUFBVSxRQUFRLGlCQUFpQjtBQUN6QyxhQUFLLHFCQUFxQixXQUFXLEtBQUs7QUFDMUMsYUFBSyxtQkFBbUIsV0FBVyxDQUFDLEVBQUUsZUFBZSxPQUFPO0FBQzVELGFBQUssb0JBQW9CLFdBQVcsRUFBRSxlQUFlLE9BQU87QUFDNUQsYUFBSyxvQkFBb0IsV0FBVyxFQUFFLGVBQWUsT0FBTztBQUU1RCxhQUFLLGlCQUFpQixRQUFRLEdBQUcsRUFBRSxPQUFPLEtBQUssWUFBWSxDQUFDLFNBQU0sRUFBRSxPQUFPLE1BQU0sS0FBSztBQUN0RixjQUFNLEtBQUssS0FBSyxNQUFNLEVBQUUsYUFBYTtBQUNyQyxjQUFNLE9BQU8sS0FBSyxNQUFNLEVBQUUsaUJBQWlCLEdBQUk7QUFDL0MsYUFBSyxrQkFBa0I7QUFBQSxVQUNyQixLQUFLLEVBQUUsT0FBTyxjQUFXLEVBQUUsWUFBUyxFQUFFLGVBQWUsUUFBUSxDQUFDLENBQUMsVUFBTyxJQUFJO0FBQUEsUUFDNUU7QUFFQSxjQUFNLFFBQVEsRUFBRSxnQkFBZ0IsRUFBRTtBQUNsQyxZQUFJLENBQUMsRUFBRSxhQUFhO0FBQ2xCLGVBQUssa0JBQWtCLFFBQVEsUUFBUSxFQUFFLFNBQVMsU0FBUztBQUFBLFFBQzdELFdBQVcsU0FBUyxNQUFNO0FBQ3hCLGVBQUssa0JBQWtCLFFBQVEsaUJBQWlCLEVBQUUsU0FBUyxTQUFTO0FBQUEsUUFDdEUsV0FBVyxTQUFTLGdCQUFnQjtBQUNsQyxlQUFLLGtCQUFrQixRQUFRLFlBQVksRUFBRSxTQUFTLFNBQVM7QUFBQSxRQUNqRSxPQUFPO0FBQ0wsZUFBSyxrQkFBa0IsUUFBUSxlQUFlLEVBQUUsU0FBUyxTQUFTO0FBQUEsUUFDcEU7QUFBQSxNQUNGLE9BQU87QUFDTCxhQUFLLG1CQUFtQixXQUFXLEtBQUs7QUFDeEMsYUFBSyxvQkFBb0IsV0FBVyxLQUFLO0FBQ3pDLGFBQUssb0JBQW9CLFdBQVcsS0FBSztBQUN6QyxhQUFLLHFCQUFxQixXQUFXLEtBQUs7QUFDMUMsYUFBSyxpQkFBaUIsUUFBUSwrQkFBK0I7QUFDN0QsYUFBSyxrQkFBa0IsUUFBUSw0REFBNEQ7QUFDM0YsYUFBSyxrQkFBa0IsUUFBUSxVQUFVLEVBQUUsU0FBUyxTQUFTO0FBQUEsTUFDL0Q7QUFFQSxXQUFLLG1CQUFtQjtBQUFBLElBQzFCO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsWUFBTSxZQUFZLEtBQUssVUFBVTtBQUFBLFFBQy9CLENBQUMsTUFBTSxFQUFFLFVBQVUsY0FBYyxFQUFFLFVBQVU7QUFBQSxNQUMvQyxFQUFFO0FBQ0YsVUFBSSxjQUFjLEtBQUssS0FBSyxRQUFRLEdBQUc7QUFDckMsWUFBSSxLQUFLLFlBQVksSUFBSSxNQUFNLFFBQVE7QUFDckMsZUFBSyxZQUFZLFlBQVk7QUFBQSxRQUMvQixPQUFPO0FBQ0wsZUFBSyxZQUFZLFNBQVM7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsR0FBVyxHQUFXLE9BQWUsTUFBb0I7QUFDakYsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsYUFBSyxRQUFRLEtBQUs7QUFBQSxVQUNoQixHQUFHLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFVBQy9CLEdBQUcsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDL0IsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsSUFBSSxFQUFFLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMzQixRQUFRLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM5QixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixTQUFTLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUMvQjtBQUFBLFFBQ0YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxZQUFZLEdBQVcsR0FBVyxTQUFpQixPQUFxQjtBQUM5RSxZQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLFNBQVM7QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUNkLFVBQUksS0FBSyxTQUFVLE1BQUssU0FBUyxPQUFPLEdBQUc7QUFDM0MsV0FBSyxRQUFRLEtBQUs7QUFBQSxRQUNoQixNQUFNO0FBQUEsUUFDTixJQUFJO0FBQUEsUUFDSixNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsTUFDWCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsdUJBQ04sSUFDQSxJQUNBLElBQ0EsSUFDQSxJQUNBLElBQ1E7QUFDUixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLE1BQU0sS0FBSztBQUNqQixZQUFNLFFBQVEsTUFBTSxNQUFNLE1BQU07QUFDaEMsVUFBSSxRQUFRLEtBQU0sUUFBTyxLQUFLLE1BQU0sS0FBSyxJQUFJLEtBQUssRUFBRTtBQUNwRCxZQUFNLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE9BQU8sT0FBTyxHQUFHLENBQUM7QUFDN0UsYUFBTyxLQUFLLE1BQU0sTUFBTSxLQUFLLElBQUksTUFBTSxNQUFNLEtBQUssSUFBSSxJQUFJO0FBQUEsSUFDNUQ7QUFBQSxJQUVPLGNBQWlDO0FBQ3RDLFlBQU0sWUFBWSxLQUFLLFVBQVUsT0FBTyxDQUFDLE1BQU0sRUFBRSxVQUFVLFVBQVUsRUFBRTtBQUN2RSxhQUFPO0FBQUEsUUFDTCxRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsT0FBTyxLQUFLO0FBQUEsUUFDWixNQUFNLEtBQUssTUFBTSxjQUFjO0FBQUEsUUFDL0IsZ0JBQWdCO0FBQUEsUUFDaEIsZ0JBQWdCLEtBQUssVUFBVTtBQUFBLFFBQy9CLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLFVBQ3ZCLEdBQUcsS0FBSyxNQUFNLEtBQUssSUFBSTtBQUFBLFVBQ3ZCLElBQUksS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFVBQ3pCLElBQUksS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFVBQ3pCLFFBQVEsS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLFVBQzlCLFNBQVMsUUFBUSxLQUFLLFlBQVk7QUFBQSxVQUNsQyxnQkFBZ0IsS0FBSyxpQkFBaUIsT0FBTyxNQUFNO0FBQUEsUUFDckQ7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sVUFBVSxHQUFrQjtBQUNqQyxXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxZQUFZO0FBQUEsTUFDdkM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FGbHVFQSxXQUFTLCtCQUErQixNQUF5QjtBQUMvRCxVQUFNLFFBQVMsS0FBSyxVQUFrQjtBQUN0QyxVQUFNLFlBQVksT0FBTyxVQUFVLHFCQUFxQjtBQUN4RCxVQUFNLFdBQVcsT0FBTyxVQUFVLG9CQUFvQjtBQUN0RCxRQUFJLENBQUMsYUFBYSxDQUFDLFlBQVksU0FBUyxpQkFBa0I7QUFDMUQsYUFBUyxtQkFBbUI7QUFDNUIsVUFBTSxVQUFVLFNBQVM7QUFDekIsYUFBUyxNQUFNLFNBQXFCLEtBQVUsSUFBUyxJQUFTO0FBQzlELGNBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxFQUFFO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxRQUFRLEdBQUcsUUFBUTtBQUN6QixZQUFNLFdBQ0osQ0FBQyxHQUFHLGFBQ0osT0FBTyxVQUFVLGVBQUFFLFFBQU8sU0FBUyxTQUFTLFVBQzFDLE9BQU8sVUFBVSxlQUFBQSxRQUFPLFNBQVMsU0FBUyxVQUMxQyxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2pCLFNBQVMsTUFBTTtBQUFBLFVBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsSUFBSSxDQUFDO0FBQUEsUUFDcEQsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2pCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVUsQ0FBQyxTQUFTO0FBQ2xCLHlDQUErQixJQUFJO0FBQ25DLGdCQUFNLFNBQVMsS0FBSztBQUNwQixjQUFJLFFBQVE7QUFDVixtQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxnQkFBRSxlQUFlO0FBQUEsWUFDbkIsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsU0FBUztBQUFBLElBQzlCO0FBRUEsVUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFFekMsVUFBTSxlQUFlLE1BQXdCO0FBQzNDLFVBQUk7QUFDRixlQUFPLFdBQVcsTUFBTSxTQUFTLFdBQVc7QUFBQSxNQUM5QyxRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsTUFDWixPQUFPO0FBQUEsUUFDTCxRQUFRO0FBQUEsUUFDUixPQUFPO0FBQUEsUUFDUCxXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsUUFDTixnQkFBZ0I7QUFBQSxRQUNoQixnQkFBZ0I7QUFBQSxRQUNoQixRQUFRO0FBQUEsVUFDTixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixRQUFRO0FBQUEsVUFDUixTQUFTO0FBQUEsVUFDVCxnQkFBZ0I7QUFBQSxRQUNsQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBdUI7QUFDekIsY0FBTSxRQUFRLGFBQWE7QUFDM0IsWUFBSSxDQUFDLE1BQU87QUFDWixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixnQkFBTSxlQUFlLEVBQUU7QUFBQSxRQUN6QjtBQUNBLGVBQU8sS0FBTSxRQUFRLE1BQU0sWUFBWTtBQUFBLE1BQ3pDO0FBQUEsTUFDQSxRQUFjO0FBQ1oscUJBQWEsR0FBRyxVQUFVLElBQUk7QUFBQSxNQUNoQztBQUFBLE1BQ0EsU0FBZTtBQUNiLHFCQUFhLEdBQUcsVUFBVSxLQUFLO0FBQUEsTUFDakM7QUFBQSxNQUNBLFlBQWtCO0FBQ2hCLHFCQUFhLEdBQUcsb0JBQW9CO0FBQUEsTUFDdEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiYSIsICJQaGFzZXIiXQp9Cg==
