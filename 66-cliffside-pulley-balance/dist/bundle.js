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

  // ../tmp/pf-build-phaser-shim-sqJjvy/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-sqJjvy/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    ratchet: "assets/audio/sfx_ratchet.wav",
    brake_release: "assets/audio/sfx_brake_release.wav",
    creak: "assets/audio/sfx_creak.wav",
    snap: "assets/audio/sfx_snap.wav",
    bell: "assets/audio/sfx_bell.wav",
    crash: "assets/audio/sfx_crash.wav",
    upgrade: "assets/audio/sfx_upgrade.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmEl = null;
    unlocked = false;
    muted = false;
    loadingPromise = null;
    lastCreakMs = 0;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgmEl) {
        this.bgmEl.muted = mute;
        if (!mute && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.unlocked) {
        this.unlocked = true;
        this.preloadBuffers();
        this.startBgm();
      } else if (this.bgmEl && !this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    preloadBuffers() {
      if (this.loadingPromise || !this.ctx) return;
      const ctx = this.ctx;
      this.loadingPromise = Promise.all(
        Object.keys(SFX_PATHS).map(async (name) => {
          try {
            const resp = await fetch(SFX_PATHS[name]);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            const decoded = await ctx.decodeAudioData(arr);
            this.buffers.set(name, decoded);
          } catch {
          }
        })
      ).then(() => void 0);
    }
    startBgm() {
      if (this.bgmEl) return;
      const el = new Audio("assets/audio/quarry_bgm.mp3");
      el.loop = true;
      el.volume = 0.28;
      el.muted = this.muted;
      this.bgmEl = el;
      if (!this.muted) {
        el.play().catch(() => {
        });
      }
    }
    play(name, volume = 0.7) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (name === "creak") {
        const now = performance.now();
        if (now - this.lastCreakMs < 550) return;
        this.lastCreakMs = now;
      }
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = Math.max(0, Math.min(1, volume));
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/levels.ts
  var GRAVITY = 9.8;
  var MIN_LIFT_ACCEL = 0.05;
  var IDEAL_ACCEL_MIN = 0.25;
  var IDEAL_ACCEL_MAX = 1.25;
  var WINCH_TIERS = [
    {
      tier: 0,
      name: "Cast Iron Winch Mk I",
      shortName: "Mk I",
      maxTensionN: 1600,
      cost: 0,
      description: "Standard quarry drum. Rated up to 1,600 N cable tension."
    },
    {
      tier: 1,
      name: "Forged Steel Winch Mk II",
      shortName: "Mk II",
      maxTensionN: 2600,
      cost: 150,
      description: "Reinforced steel teeth and braided cable. Rated to 2,600 N."
    },
    {
      tier: 2,
      name: "Chrome-Moly Winch Mk III",
      shortName: "Mk III",
      maxTensionN: 3800,
      cost: 320,
      description: "High-tensile alloy drum for steep wet cliffs. Rated to 3,800 N."
    },
    {
      tier: 3,
      name: "Titanium Alloy Winch Mk IV",
      shortName: "Mk IV",
      maxTensionN: 5500,
      cost: 550,
      description: "Master quarry hoist for monumental obelisks. Rated to 5,500 N."
    }
  ];
  var LEVELS = [
    {
      id: 1,
      name: "Sunlit Ramp",
      subtitle: "Dry sandstone track \u2014 overcome gravity & friction",
      slabMassKg: 120,
      initialAngleDeg: 25,
      angleAdjustable: false,
      minAngleDeg: 25,
      maxAngleDeg: 25,
      muLower: 0.25,
      muUpper: 0.25,
      wetLower: false,
      wetUpper: false,
      initialCounterweightKg: 60,
      maxSafeAccel: 2.2,
      rewardCredits: 120,
      hint: "Add counterweight until Tension exceeds mg sin \u03B8 + \u03BC mg cos \u03B8, keeping acceleration smooth (under 2.2 m/s\xB2)."
    },
    {
      id: 2,
      name: "Morning Mist",
      subtitle: "Rain-slick track lowers \u03BC to 0.10 \u2014 watch runaway slides!",
      slabMassKg: 160,
      initialAngleDeg: 30,
      angleAdjustable: false,
      minAngleDeg: 30,
      maxAngleDeg: 30,
      muLower: 0.1,
      muUpper: 0.1,
      wetLower: true,
      wetUpper: true,
      initialCounterweightKg: 70,
      maxSafeAccel: 2.2,
      rewardCredits: 160,
      hint: "Wet tracks cut friction sharply. Too little counterweight triggers a runaway slide; too much overspeeds!"
    },
    {
      id: 3,
      name: "Hydraulic Truss",
      subtitle: "Adjustable incline \u2014 lower \u03B8 or upgrade your winch!",
      slabMassKg: 220,
      initialAngleDeg: 42,
      angleAdjustable: true,
      minAngleDeg: 20,
      maxAngleDeg: 45,
      muLower: 0.28,
      muUpper: 0.28,
      wetLower: false,
      wetUpper: false,
      initialCounterweightKg: 140,
      maxSafeAccel: 2.2,
      rewardCredits: 190,
      hint: "Steep 42\xB0 demands high tension. Lower the slope angle \u03B8 to reduce mg sin \u03B8, or buy the Mk II Winch!"
    },
    {
      id: 4,
      name: "Monsoon Ledge",
      subtitle: "Upper half is wet (\u03BC drops from 0.30 to 0.08 mid-lift)",
      slabMassKg: 260,
      initialAngleDeg: 32,
      angleAdjustable: false,
      minAngleDeg: 32,
      maxAngleDeg: 32,
      muLower: 0.3,
      muUpper: 0.08,
      wetLower: false,
      wetUpper: true,
      initialCounterweightKg: 180,
      maxSafeAccel: 2.2,
      rewardCredits: 240,
      hint: "Keep acceleration gentle on the dry lower half so the slab does not overspeed when \u03BC drops on the wet upper track!"
    },
    {
      id: 5,
      name: "High Cliff Face",
      subtitle: "Steep 40\xB0 rain-slick quarry \u2014 heavy alloy winch required",
      slabMassKg: 340,
      initialAngleDeg: 40,
      angleAdjustable: false,
      minAngleDeg: 40,
      maxAngleDeg: 40,
      muLower: 0.12,
      muUpper: 0.12,
      wetLower: true,
      wetUpper: true,
      initialCounterweightKg: 220,
      maxSafeAccel: 2.1,
      rewardCredits: 300,
      hint: "Upgrade to the Chrome-Moly Mk III Winch (3,800 N) in the Winch Shop to withstand this steep heavy haul."
    },
    {
      id: 6,
      name: "Grand Obelisk",
      subtitle: "Monumental 460 kg marble block on an adjustable wet-top ramp",
      slabMassKg: 460,
      initialAngleDeg: 44,
      angleAdjustable: true,
      minAngleDeg: 26,
      maxAngleDeg: 48,
      muLower: 0.24,
      muUpper: 0.09,
      wetLower: false,
      wetUpper: true,
      initialCounterweightKg: 310,
      maxSafeAccel: 2.1,
      rewardCredits: 450,
      hint: "Combine your Alloy Winch upgrade with an optimal slope angle \u03B8 so both tension and upper-track speed stay safe."
    }
  ];

  // src/platform.ts
  var SAVE_KEY = "cliffside_pulley_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    credits: 0,
    winchTier: 0,
    currentLevelIndex: 0,
    highestUnlockedLevel: 0,
    totalCompleted: 0,
    muted: false,
    fbdMode: "values"
  };
  var memFallback = /* @__PURE__ */ new Map();
  function readFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memFallback.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeFallback(key, value) {
    const encoded = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, encoded);
    } catch {
      memFallback.set(key, encoded);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    const maxLvl = LEVELS.length - 1;
    const maxTier = WINCH_TIERS.length - 1;
    const clampInt = (v, lo, hi, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : fallback;
    };
    const fbdRaw = obj.fbdMode;
    const fbdMode = fbdRaw === "values" || fbdRaw === "symbols" || fbdRaw === "off" ? fbdRaw : DEFAULT_SAVE.fbdMode;
    return {
      schemaVersion: 1,
      credits: clampInt(obj.credits, 0, 999999, DEFAULT_SAVE.credits),
      winchTier: clampInt(obj.winchTier, 0, maxTier, DEFAULT_SAVE.winchTier),
      currentLevelIndex: clampInt(obj.currentLevelIndex, 0, maxLvl, DEFAULT_SAVE.currentLevelIndex),
      highestUnlockedLevel: clampInt(obj.highestUnlockedLevel, 0, maxLvl, DEFAULT_SAVE.highestUnlockedLevel),
      totalCompleted: clampInt(obj.totalCompleted, 0, 9999, DEFAULT_SAVE.totalCompleted),
      muted: Boolean(obj.muted),
      fbdMode
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw) return sanitizeSave(raw);
      } catch {
      }
    }
    return sanitizeSave(readFallback(SAVE_KEY));
  }
  function persistSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(SAVE_KEY, data).catch(() => {
      });
    } else {
      writeFallback(SAVE_KEY, data);
    }
  }
  function registerAutoSave(provider) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: provider() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/QuarryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/physics.ts
  function computePhysics(slabMassKg, counterweightKg, angleDeg, mu, maxTensionN, maxSafeAccel) {
    const g = GRAVITY;
    const angleRad = angleDeg * Math.PI / 180;
    const gravityN = slabMassKg * g;
    const gravityParallelN = gravityN * Math.sin(angleRad);
    const normalN = gravityN * Math.cos(angleRad);
    const maxFrictionN = mu * normalN;
    const counterweightN = counterweightKg * g;
    const totalMass = slabMassKg + counterweightKg;
    let motionIntent = "static";
    let frictionN = 0;
    let netForceN = 0;
    let accelMs2 = 0;
    let tensionN = counterweightN;
    if (counterweightN > gravityParallelN + maxFrictionN) {
      motionIntent = "uphill";
      frictionN = -maxFrictionN;
      netForceN = counterweightN - gravityParallelN - maxFrictionN;
      accelMs2 = netForceN / totalMass;
      tensionN = counterweightKg * (g - accelMs2);
    } else if (counterweightN < gravityParallelN - maxFrictionN) {
      motionIntent = "downhill";
      frictionN = maxFrictionN;
      netForceN = counterweightN - gravityParallelN + maxFrictionN;
      accelMs2 = netForceN / totalMass;
      tensionN = counterweightKg * (g - accelMs2);
    } else {
      motionIntent = "static";
      frictionN = gravityParallelN - counterweightN;
      netForceN = 0;
      accelMs2 = 0;
      tensionN = counterweightN;
    }
    const exceedsWinch = tensionN > maxTensionN;
    const overspeed = accelMs2 > maxSafeAccel;
    const safeLift = !exceedsWinch && !overspeed && accelMs2 >= MIN_LIFT_ACCEL;
    return {
      g,
      slabMassKg,
      counterweightKg,
      angleDeg,
      angleRad,
      mu,
      gravityN,
      gravityParallelN,
      normalN,
      maxFrictionN,
      frictionN,
      counterweightN,
      tensionN,
      netForceN,
      accelMs2,
      motionIntent,
      exceedsWinch,
      overspeed,
      safeLift
    };
  }

  // src/scenes/QuarryScene.ts
  var QuarryScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    // Persistent state synced from main
    levelIndex = 0;
    winchTier = 0;
    counterweightKg = 60;
    angleDeg = 25;
    fbdMode = "values";
    phase = "ready";
    // Simulation kinematics along incline: s in [0, 1] where 0.24 = start, 0.91 = top platform
    slabS = 0.24;
    slabVelMs = 0;
    // m/s along incline
    trackMeters = 14;
    // physical length of incline ramp in meters
    bucketDropRatio = 0.22;
    // 0 = high near pulley, 1 = bottom of shaft
    pulleyAngle = 0;
    stallTimer = 0;
    outcomeTimer = 0;
    outcomeDispatched = false;
    simTime = 0;
    // Free-fall tumble state for runaway slides or overspeed crashes
    freeBodyActive = false;
    freeX = 0;
    freeY = 0;
    freeVx = 0;
    freeVy = 0;
    freeRot = 0;
    freeAngVel = 0;
    // Snapped counterweight free-fall
    bucketFreeActive = false;
    bucketFreeY = 0;
    bucketFreeVy = 0;
    // Display objects
    bgImage;
    cliffImage;
    cliffTexKey = "cliff_poly_canvas";
    worldGfx;
    cableGfx;
    fbdGfx;
    fxGfx;
    winchSprite;
    engineerSprite;
    pulleySprite;
    slabSprite;
    bucketSprite;
    fbdLabels = {};
    angleLabel;
    wetZoneLabel;
    particles = [];
    rainDrops = [];
    layout;
    resizeBound = false;
    constructor() {
      super({ key: "QuarryScene" });
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      if (data?.callbacks) this.callbacks = data.callbacks;
      this.particles = [];
      this.rainDrops = [];
      this.phase = "ready";
      this.freeBodyActive = false;
      this.bucketFreeActive = false;
      this.outcomeDispatched = false;
    }
    preload() {
      this.load.image("quarry_bg", "assets/backgrounds/quarry_backdrop.png");
      this.load.image("sandstone_tex", "assets/textures/sandstone_cliff.png");
      this.load.image("marble_slab", "assets/sprites/marble_slab.png");
      this.load.image("counterweight_bucket", "assets/sprites/counterweight_bucket.png");
      this.load.image("pulley_wheel", "assets/sprites/pulley_wheel.png");
      this.load.image("winch_house", "assets/sprites/winch_house.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
    }
    create() {
      this.bgImage = this.add.image(0, 0, "quarry_bg").setOrigin(0.5, 0.5).setDepth(0);
      if (!this.textures.exists(this.cliffTexKey)) {
        this.textures.createCanvas(
          this.cliffTexKey,
          Math.max(320, this.scale.width),
          Math.max(300, this.scale.height)
        );
      }
      this.cliffImage = this.add.image(0, 0, this.cliffTexKey).setOrigin(0, 0).setDepth(2);
      this.worldGfx = this.add.graphics().setDepth(3);
      this.winchSprite = this.add.image(0, 0, "winch_house").setOrigin(0.5, 0.92).setDepth(4);
      this.engineerSprite = this.add.image(0, 0, "engineer").setOrigin(0.5, 0.96).setDepth(5);
      this.cableGfx = this.add.graphics().setDepth(6);
      this.pulleySprite = this.add.image(0, 0, "pulley_wheel").setOrigin(0.5, 0.5).setDepth(7);
      this.slabSprite = this.add.image(0, 0, "marble_slab").setOrigin(0.46, 0.88).setDepth(8);
      this.bucketSprite = this.add.image(0, 0, "counterweight_bucket").setOrigin(0.5, 0.42).setDepth(8);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.fbdGfx = this.add.graphics().setDepth(10);
      const labelStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f5ead6",
        backgroundColor: "rgba(26, 19, 14, 0.86)",
        padding: { x: 5, y: 2 }
      };
      const keys = ["mg", "mgSin", "N", "f", "T", "Mcg", "Tb"];
      this.fbdLabels = {};
      for (const k of keys) {
        this.fbdLabels[k] = this.add.text(0, 0, "", labelStyle).setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
      }
      this.angleLabel = this.add.text(0, 0, "\u03B8 = 25\xB0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f6c96b",
        backgroundColor: "rgba(26, 19, 14, 0.82)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(11);
      this.wetZoneLabel = this.add.text(0, 0, "WET TRACK", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#9be2ff",
        backgroundColor: "rgba(18, 42, 58, 0.86)",
        padding: { x: 5, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
      this.initRainDrops();
      this.applyLevel(this.levelIndex, true);
      const onResize = () => {
        this.computeLayout();
        this.redrawStaticWorld();
        this.syncVisuals();
      };
      if (!this.resizeBound) {
        this.scale.on("resize", onResize);
        this.resizeBound = true;
        this.events.once("shutdown", () => {
          this.scale.off("resize", onResize);
          this.resizeBound = false;
        });
      }
      this.computeLayout();
      this.redrawStaticWorld();
      this.syncVisuals();
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] || LEVELS[0];
    }
    getMaxTensionN() {
      return (WINCH_TIERS[this.winchTier] || WINCH_TIERS[0]).maxTensionN;
    }
    getActiveMu() {
      const lvl = this.getCurrentLevel();
      return this.slabS >= 0.52 ? lvl.muUpper : lvl.muLower;
    }
    getPhysicsSnapshot() {
      const lvl = this.getCurrentLevel();
      return computePhysics(
        lvl.slabMassKg,
        this.counterweightKg,
        this.angleDeg,
        this.getActiveMu(),
        this.getMaxTensionN(),
        lvl.maxSafeAccel
      );
    }
    getSlabScreenPos() {
      if (this.slabSprite) {
        return { x: Math.round(this.slabSprite.x), y: Math.round(this.slabSprite.y) };
      }
      return { x: 0, y: 0 };
    }
    applyLevel(index, resetParams = true) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      const lvl = this.getCurrentLevel();
      if (resetParams) {
        this.angleDeg = lvl.initialAngleDeg;
        this.counterweightKg = lvl.initialCounterweightKg;
      }
      this.resetAttempt();
    }
    resetAttempt() {
      this.phase = "ready";
      this.slabS = 0.24;
      this.slabVelMs = 0;
      this.bucketDropRatio = 0.22;
      this.stallTimer = 0;
      this.outcomeTimer = 0;
      this.outcomeDispatched = false;
      this.freeBodyActive = false;
      this.bucketFreeActive = false;
      this.particles = [];
      if (this.layout) {
        this.computeLayout();
        this.redrawStaticWorld();
        this.syncVisuals();
      }
      this.callbacks?.onStateChange();
    }
    setCounterweight(kg) {
      if (this.phase !== "ready" && this.phase !== "stalled") return;
      if (this.phase === "stalled") this.phase = "ready";
      const clamped = Math.max(10, Math.min(600, Math.round(kg)));
      if (clamped !== this.counterweightKg) {
        this.counterweightKg = clamped;
        this.audio?.play("ratchet", 0.45);
        const snap = this.getPhysicsSnapshot();
        if (snap.tensionN > this.getMaxTensionN() * 0.85) {
          this.audio?.play("creak", 0.45);
        }
        this.syncVisuals();
        this.callbacks?.onStateChange();
      }
    }
    setAngle(deg) {
      const lvl = this.getCurrentLevel();
      if (!lvl.angleAdjustable) return;
      if (this.phase !== "ready" && this.phase !== "stalled") return;
      if (this.phase === "stalled") this.phase = "ready";
      const clamped = Math.max(lvl.minAngleDeg, Math.min(lvl.maxAngleDeg, Math.round(deg)));
      if (clamped !== this.angleDeg) {
        this.angleDeg = clamped;
        this.audio?.play("ratchet", 0.4);
        this.computeLayout();
        this.redrawStaticWorld();
        this.syncVisuals();
        this.callbacks?.onStateChange();
      }
    }
    setFbdMode(mode) {
      this.fbdMode = mode;
      this.syncVisuals();
    }
    releaseBrake() {
      if (this.phase !== "ready" && this.phase !== "stalled") return;
      this.audio?.play("brake_release", 0.75);
      this.stallTimer = 0;
      this.outcomeTimer = 0;
      this.outcomeDispatched = false;
      const snap = this.getPhysicsSnapshot();
      if (snap.exceedsWinch) {
        this.triggerCableSnap(snap);
        return;
      }
      if (snap.motionIntent === "static") {
        this.phase = "stalled";
        this.cameras.main.shake(120, 2e-3);
        const neededKg = Math.ceil(
          (snap.gravityParallelN + snap.maxFrictionN) / snap.g
        );
        this.callbacks?.onStallMessage(
          `Static friction holds the slab! Add counterweight above ~${neededKg} kg to begin lifting.`
        );
        this.callbacks?.onStateChange();
        return;
      }
      if (snap.motionIntent === "downhill") {
        this.phase = "runaway_down";
        this.audio?.play("creak", 0.65);
      } else if (snap.overspeed) {
        this.phase = "runaway_up";
        this.audio?.play("creak", 0.65);
      } else {
        this.phase = "lifting";
      }
      this.callbacks?.onStateChange();
    }
    triggerCableSnap(snap) {
      this.phase = "snapped";
      this.audio?.play("snap", 0.9);
      this.cameras.main.shake(220, 8e-3);
      if (this.layout) {
        this.spawnSparks(this.layout.pulleyX, this.layout.pulleyY, 22, 16763972);
        this.spawnSparks(this.layout.rampTopX - 24, this.layout.rampTopY - 22, 14, 16742195);
      }
      this.bucketFreeActive = true;
      this.bucketFreeY = this.bucketSprite.y;
      this.bucketFreeVy = 60;
      this.slabVelMs = -Math.max(0.6, Math.abs(snap.accelMs2));
      this.callbacks?.onStateChange();
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.05, Math.max(0, dtSec));
      this.simTime += dt;
      this.updateRain(dt);
      this.updateParticles(dt);
      const lvl = this.getCurrentLevel();
      const snap = this.getPhysicsSnapshot();
      if (this.phase === "stalled") {
        this.stallTimer += dt;
        if (this.stallTimer > 1.8) {
          this.phase = "ready";
          this.callbacks?.onStateChange();
        }
      } else if (this.phase === "lifting" || this.phase === "runaway_up") {
        if (snap.exceedsWinch) {
          this.triggerCableSnap(snap);
          this.syncVisuals();
          return;
        }
        if (this.phase === "lifting" && snap.accelMs2 > lvl.maxSafeAccel + 0.15) {
          this.phase = "runaway_up";
          this.audio?.play("creak", 0.7);
        }
        const accel = Math.max(0.2, snap.accelMs2);
        this.slabVelMs += accel * dt;
        const ds = this.slabVelMs * dt * 2.55 / this.trackMeters;
        this.slabS += ds;
        this.bucketDropRatio = Math.min(0.95, this.bucketDropRatio + ds * 0.9);
        this.pulleyAngle += ds * 22;
        if (Math.random() < 0.35 && this.slabSprite) {
          this.spawnDust(this.slabSprite.x, this.slabSprite.y + 4, 1);
        }
        if (this.slabS >= 0.91) {
          if (this.phase === "runaway_up" || this.slabVelMs > 7.6) {
            this.phase = "runaway_up";
            if (!this.freeBodyActive) {
              this.launchSlabFreeBody(true);
              this.audio?.play("crash", 0.85);
              this.cameras.main.shake(260, 0.01);
            }
          } else {
            this.slabS = 0.91;
            this.slabVelMs = 0;
            this.phase = "success";
            this.audio?.play("bell", 0.9);
            this.spawnSparks(this.slabSprite.x, this.slabSprite.y - 30, 26, 16173419);
            const precisionBonus = snap.accelMs2 >= IDEAL_ACCEL_MIN && snap.accelMs2 <= IDEAL_ACCEL_MAX ? 40 : 0;
            if (!this.outcomeDispatched) {
              this.outcomeDispatched = true;
              this.callbacks?.onOutcome(
                "success",
                snap,
                lvl.rewardCredits,
                precisionBonus
              );
            }
            this.callbacks?.onStateChange();
          }
        }
      } else if (this.phase === "runaway_down" || this.phase === "snapped") {
        if (!this.freeBodyActive) {
          const angleRad = this.angleDeg * Math.PI / 180;
          const accel = this.phase === "snapped" ? -snap.g * Math.max(0.2, Math.sin(angleRad) - this.getActiveMu() * Math.cos(angleRad)) : Math.min(-0.4, snap.accelMs2);
          this.slabVelMs += accel * dt;
          const ds = this.slabVelMs * dt * 2.2 / this.trackMeters;
          this.slabS += ds;
          if (this.phase === "runaway_down") {
            this.bucketDropRatio = Math.max(0.06, this.bucketDropRatio + ds * 0.9);
            this.pulleyAngle += ds * 22;
          }
          if (Math.random() < 0.45 && this.slabSprite) {
            this.spawnDust(this.slabSprite.x, this.slabSprite.y + 4, 2);
          }
          if (this.slabS <= -0.02) {
            this.launchSlabFreeBody(false);
            this.audio?.play("crash", 0.85);
            this.cameras.main.shake(260, 0.01);
          }
        }
      }
      if (this.freeBodyActive) {
        this.freeVy += 920 * dt;
        this.freeX += this.freeVx * dt;
        this.freeY += this.freeVy * dt;
        this.freeRot += this.freeAngVel * dt;
        if (Math.random() < 0.5) {
          this.spawnDust(this.freeX, this.freeY, 1);
        }
        this.outcomeTimer += dt;
        if (!this.outcomeDispatched && this.outcomeTimer >= 1.1) {
          this.outcomeDispatched = true;
          const outType = this.phase === "snapped" ? "snapped" : this.phase === "runaway_up" ? "runaway_up" : "runaway_down";
          this.callbacks?.onOutcome(outType, snap, 0, 0);
        }
      }
      if (this.bucketFreeActive) {
        this.bucketFreeVy += 980 * dt;
        this.bucketFreeY += this.bucketFreeVy * dt;
      }
      this.syncVisuals();
      this.callbacks?.onFrameSync?.();
    }
    launchSlabFreeBody(uphillCrash) {
      this.freeBodyActive = true;
      this.freeX = this.slabSprite.x;
      this.freeY = this.slabSprite.y;
      const rad = this.angleDeg * Math.PI / 180;
      if (uphillCrash) {
        this.freeVx = Math.cos(rad) * 280;
        this.freeVy = -Math.sin(rad) * 240 - 90;
        this.freeAngVel = 3.2;
        this.spawnSparks(this.freeX, this.freeY, 20, 16755268);
      } else {
        this.freeVx = -Math.cos(rad) * 230 - 60;
        this.freeVy = Math.sin(rad) * 140 - 30;
        this.freeAngVel = -3.6;
        this.spawnDust(this.freeX, this.freeY, 16);
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    initRainDrops() {
      this.rainDrops = [];
      for (let i = 0; i < 42; i++) {
        this.rainDrops.push({
          x: Math.random(),
          y: Math.random(),
          len: 8 + Math.random() * 10,
          speed: 0.45 + Math.random() * 0.35
        });
      }
    }
    updateRain(dt) {
      const lvl = this.getCurrentLevel();
      if (!lvl.wetLower && !lvl.wetUpper) return;
      for (const r of this.rainDrops) {
        r.y += r.speed * dt;
        r.x -= r.speed * 0.18 * dt;
        if (r.y > 1) {
          r.y = 0;
          r.x = Math.random();
        }
        if (r.x < 0) r.x = 1;
      }
    }
    spawnDust(x, y, count) {
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: x + (Math.random() - 0.5) * 24,
          y: y + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 70,
          vy: -20 - Math.random() * 55,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 3 + Math.random() * 5,
          color: 14267266,
          gravity: 90
        });
      }
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 60,
          life: 0,
          maxLife: 0.35 + Math.random() * 0.45,
          size: 2.5 + Math.random() * 3.5,
          color,
          gravity: 380
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    computeLayout() {
      const w = Math.max(320, this.scale.width);
      const h = Math.max(300, this.scale.height);
      const topSafe = h < 460 ? 54 : 76;
      const bottomSafe = h < 460 ? 86 : 112;
      const playH = Math.max(160, h - topSafe - bottomSafe);
      const scaleFactor = Math.min(w / 1280, h / 720);
      const angleRad = this.angleDeg * Math.PI / 180;
      const cliffRightX = Math.round(w * 0.77);
      const rampTopX = Math.round(w * 0.58);
      const maxHoriz = Math.round(w * 0.44);
      const maxVert = Math.round(playH * 0.74);
      const lenByH = maxHoriz / Math.max(0.25, Math.cos(angleRad));
      const lenByV = maxVert / Math.max(0.25, Math.sin(angleRad));
      const rampLenPx = Math.min(lenByH, lenByV, w * 0.52);
      const rampBottomY = Math.round(h - bottomSafe - playH * 0.06);
      const rampTopY = Math.round(rampBottomY - rampLenPx * Math.sin(angleRad));
      const rampBottomX = Math.round(rampTopX - rampLenPx * Math.cos(angleRad));
      const pulleyRadius = Math.max(18, Math.round(28 * Math.max(0.65, scaleFactor)));
      const pulleyX = Math.round(cliffRightX + pulleyRadius * 1.45);
      const pulleyY = Math.round(rampTopY - pulleyRadius * 0.55);
      const shaftBottomY = Math.round(h - bottomSafe + 10);
      this.layout = {
        w,
        h,
        rampBottomX,
        rampBottomY,
        rampTopX,
        rampTopY,
        rampLenPx,
        cliffRightX,
        pulleyX,
        pulleyY,
        pulleyRadius,
        shaftBottomY,
        scaleFactor: Math.max(0.52, Math.min(1.15, scaleFactor))
      };
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const texW = this.bgImage.width || 2048;
        const texH = this.bgImage.height || 1024;
        const coverScale = Math.max(w / texW, h / texH);
        this.bgImage.setScale(coverScale);
      }
    }
    redrawStaticWorld() {
      const L = this.layout;
      if (!L) return;
      const lvl = this.getCurrentLevel();
      const canvasTex = this.textures.get(this.cliffTexKey);
      if (canvasTex) {
        if (canvasTex.width !== L.w || canvasTex.height !== L.h) {
          canvasTex.setSize(L.w, L.h);
        }
        const ctx = canvasTex.getContext();
        ctx.clearRect(0, 0, L.w, L.h);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(L.rampBottomX - 18, L.h + 10);
        ctx.lineTo(L.rampBottomX - 12, L.rampBottomY + 20);
        ctx.lineTo(L.rampBottomX, L.rampBottomY);
        ctx.lineTo(L.rampTopX, L.rampTopY);
        ctx.lineTo(L.cliffRightX, L.rampTopY);
        ctx.lineTo(L.cliffRightX + 6, L.rampTopY + 24);
        ctx.lineTo(L.cliffRightX - 4, L.h + 10);
        ctx.closePath();
        ctx.clip();
        const srcImg = this.textures.get("sandstone_tex")?.getSourceImage();
        if (srcImg) {
          const pattern = ctx.createPattern(srcImg, "repeat");
          if (pattern) {
            ctx.save();
            const patScale = 0.34 * L.scaleFactor;
            ctx.scale(patScale, patScale);
            ctx.fillStyle = pattern;
            ctx.fillRect(0, 0, L.w / patScale, L.h / patScale);
            ctx.restore();
          }
        } else {
          ctx.fillStyle = "#c9884c";
          ctx.fillRect(0, 0, L.w, L.h);
        }
        const grad = ctx.createLinearGradient(L.cliffRightX - 48, 0, L.cliffRightX + 6, 0);
        grad.addColorStop(0, "rgba(30, 18, 10, 0)");
        grad.addColorStop(1, "rgba(30, 18, 10, 0.36)");
        ctx.fillStyle = grad;
        ctx.fillRect(L.cliffRightX - 48, L.rampTopY, 56, L.h - L.rampTopY);
        ctx.restore();
        canvasTex.refresh();
        this.cliffImage.setPosition(0, 0);
      }
      const g = this.worldGfx;
      g.clear();
      g.lineStyle(3.5, 2365713, 1);
      g.beginPath();
      g.moveTo(L.rampBottomX - 16, L.h);
      g.lineTo(L.rampBottomX - 12, L.rampBottomY + 20);
      g.lineTo(L.rampBottomX, L.rampBottomY);
      g.lineTo(L.rampTopX, L.rampTopY);
      g.lineTo(L.cliffRightX, L.rampTopY);
      g.lineTo(L.cliffRightX + 6, L.rampTopY + 24);
      g.lineTo(L.cliffRightX - 4, L.h);
      g.strokePath();
      g.lineStyle(2, 16173419, 0.75);
      const refLen = Math.min(115 * L.scaleFactor, L.rampLenPx * 0.42);
      for (let dx = 0; dx < refLen; dx += 12) {
        g.lineBetween(
          L.rampBottomX + dx,
          L.rampBottomY,
          Math.min(L.rampBottomX + refLen, L.rampBottomX + dx + 7),
          L.rampBottomY
        );
      }
      const arcR = Math.min(54 * L.scaleFactor, refLen * 0.65);
      const angleRad = this.angleDeg * Math.PI / 180;
      g.lineStyle(2.5, 16173419, 0.95);
      g.beginPath();
      g.arc(L.rampBottomX, L.rampBottomY, arcR, -angleRad, 0, false);
      g.strokePath();
      this.angleLabel.setText(`\u03B8 = ${this.angleDeg}\xB0`);
      this.angleLabel.setPosition(
        L.rampBottomX + arcR + 34 * L.scaleFactor,
        L.rampBottomY - Math.sin(angleRad * 0.5) * arcR - 4
      );
      const midX = (L.rampBottomX + L.rampTopX) * 0.5;
      const midY = (L.rampBottomY + L.rampTopY) * 0.5;
      const ties = 12;
      const nx = -Math.sin(angleRad);
      const ny = -Math.cos(angleRad);
      g.lineStyle(4, 4928805, 1);
      for (let i = 0; i <= ties; i++) {
        const t = i / ties;
        const tx = import_phaser.default.Math.Linear(L.rampBottomX, L.rampTopX, t);
        const ty = import_phaser.default.Math.Linear(L.rampBottomY, L.rampTopY, t);
        g.lineBetween(tx - nx * 4, ty - ny * 4, tx + nx * 6, ty + ny * 6);
      }
      g.lineStyle(6, lvl.wetLower ? 3903157 : 6057336, 1);
      g.lineBetween(L.rampBottomX, L.rampBottomY - 2, midX, midY - 2);
      if (lvl.wetLower) {
        g.lineStyle(2.5, 10216191, 0.9);
        g.lineBetween(L.rampBottomX, L.rampBottomY - 5, midX, midY - 5);
      }
      g.lineStyle(6, lvl.wetUpper ? 3903157 : 6057336, 1);
      g.lineBetween(midX, midY - 2, L.rampTopX, L.rampTopY - 2);
      if (lvl.wetUpper) {
        g.lineStyle(2.5, 10216191, 0.9);
        g.lineBetween(midX, midY - 5, L.rampTopX, L.rampTopY - 5);
      }
      if (lvl.wetUpper && !lvl.wetLower) {
        this.wetZoneLabel.setText(`WET ZONE \u03BC=${lvl.muUpper.toFixed(2)}`).setPosition((midX + L.rampTopX) * 0.5 - 12, (midY + L.rampTopY) * 0.5 - 32).setVisible(true);
      } else if (lvl.wetLower && lvl.wetUpper) {
        this.wetZoneLabel.setText(`SLICK TRACK \u03BC=${lvl.muLower.toFixed(2)}`).setPosition(midX - 18, midY - 34).setVisible(true);
      } else {
        this.wetZoneLabel.setVisible(false);
      }
      const targetX = import_phaser.default.Math.Linear(L.rampBottomX, L.rampTopX, 0.91);
      const targetY = import_phaser.default.Math.Linear(L.rampBottomY, L.rampTopY, 0.91);
      g.lineStyle(3, 5032312, 0.95);
      g.strokeCircle(targetX + nx * 16, targetY + ny * 16, 7);
      g.lineStyle(5, 4016724, 1);
      g.lineBetween(L.cliffRightX - 36, L.rampTopY, L.pulleyX, L.pulleyY);
      g.lineBetween(L.cliffRightX, L.rampTopY + 34, L.pulleyX, L.pulleyY);
      g.lineBetween(L.cliffRightX - 36, L.rampTopY, L.cliffRightX, L.rampTopY + 34);
      g.fillStyle(14723407, 1);
      g.fillCircle(L.cliffRightX - 36, L.rampTopY, 4.5);
      g.fillCircle(L.cliffRightX, L.rampTopY + 34, 4.5);
      const terraceSpan = L.cliffRightX - L.rampTopX;
      const winchScale = 0.22 * L.scaleFactor;
      this.winchSprite.setPosition(L.rampTopX + terraceSpan * 0.44, L.rampTopY + 2).setScale(winchScale);
      const engScale = 0.21 * L.scaleFactor;
      this.engineerSprite.setPosition(L.rampTopX + terraceSpan * 0.78, L.rampTopY + 2).setScale(engScale);
      const pulleyScale = L.pulleyRadius * 2 / 256;
      this.pulleySprite.setPosition(L.pulleyX, L.pulleyY).setScale(pulleyScale);
    }
    syncVisuals() {
      const L = this.layout;
      if (!L) return;
      const angleRad = this.angleDeg * Math.PI / 180;
      const snap = this.getPhysicsSnapshot();
      const maxT = this.getMaxTensionN();
      this.pulleySprite.setRotation(this.pulleyAngle);
      const slabScale = 0.25 * L.scaleFactor;
      this.slabSprite.setScale(slabScale);
      if (this.freeBodyActive) {
        this.slabSprite.setPosition(this.freeX, this.freeY);
        this.slabSprite.setRotation(this.freeRot);
      } else {
        const rx = import_phaser.default.Math.Linear(L.rampBottomX, L.rampTopX, this.slabS);
        const ry = import_phaser.default.Math.Linear(L.rampBottomY, L.rampTopY, this.slabS);
        const jitter = this.phase === "stalled" ? Math.sin(this.simTime * 52) * 2.5 : 0;
        const nx = -Math.sin(angleRad);
        const ny = -Math.cos(angleRad);
        this.slabSprite.setPosition(rx + nx * 3 + jitter, ry + ny * 3);
        this.slabSprite.setRotation(-angleRad);
      }
      const massScaleFactor = 0.85 + Math.min(0.45, this.counterweightKg / 750);
      const bucketScale = 0.16 * L.scaleFactor * massScaleFactor;
      this.bucketSprite.setScale(bucketScale);
      const bucketX = L.pulleyX + L.pulleyRadius * 0.92;
      const bucketMinY = L.pulleyY + L.pulleyRadius + 36 * L.scaleFactor;
      const bucketMaxY = L.shaftBottomY - 24 * L.scaleFactor;
      const bucketY = this.bucketFreeActive ? this.bucketFreeY : import_phaser.default.Math.Linear(bucketMinY, bucketMaxY, this.bucketDropRatio);
      this.bucketSprite.setPosition(bucketX, bucketY);
      this.drawCable(snap, maxT, angleRad);
      this.drawFx();
      this.drawFbd(snap, angleRad);
    }
    drawCable(snap, maxT, angleRad) {
      const L = this.layout;
      const g = this.cableGfx;
      g.clear();
      const strainRatio = snap.tensionN / Math.max(1, maxT);
      const isHighStrain = strainRatio > 0.82 && this.phase !== "snapped";
      const cableColor = strainRatio > 1 ? 16729139 : strainRatio > 0.82 ? 16754227 : 13161692;
      const halfSlabW = (this.slabSprite.displayWidth || 90) * 0.44;
      const slabRingX = this.slabSprite.x + Math.cos(angleRad) * halfSlabW;
      const slabRingY = this.slabSprite.y - Math.sin(angleRad) * halfSlabW - 6 * L.scaleFactor;
      const topGuideX = L.rampTopX;
      const topGuideY = L.rampTopY - 12 * L.scaleFactor;
      const pulleyTopX = L.pulleyX;
      const pulleyTopY = L.pulleyY - L.pulleyRadius * 0.92;
      const pulleyRightX = L.pulleyX + L.pulleyRadius * 0.92;
      const pulleyRightY = L.pulleyY;
      const bucketHookX = this.bucketSprite.x;
      const bucketHookY = this.bucketSprite.y - 26 * L.scaleFactor;
      if (this.phase === "snapped") {
        g.lineStyle(3, 9149091, 0.9);
        const whip = Math.sin(this.simTime * 16) * 14;
        g.lineBetween(slabRingX, slabRingY, slabRingX + 26, slabRingY + 14 + whip * 0.4);
        g.lineBetween(pulleyRightX, pulleyRightY, pulleyRightX + whip, pulleyRightY + 46);
        return;
      }
      const vib = isHighStrain ? Math.sin(this.simTime * 68) * 1.8 : 0;
      g.lineStyle(5, 1840400, 0.85);
      g.beginPath();
      g.moveTo(slabRingX, slabRingY);
      g.lineTo(topGuideX, topGuideY + vib);
      g.lineTo(pulleyTopX, pulleyTopY);
      g.strokePath();
      g.lineBetween(pulleyRightX, pulleyRightY, bucketHookX, bucketHookY);
      g.lineStyle(2.6, cableColor, 1);
      g.beginPath();
      g.moveTo(slabRingX, slabRingY);
      g.lineTo(topGuideX, topGuideY + vib);
      g.lineTo(pulleyTopX, pulleyTopY);
      g.strokePath();
      g.lineBetween(pulleyRightX, pulleyRightY, bucketHookX, bucketHookY);
      g.fillStyle(4937826, 1);
      g.fillCircle(topGuideX, topGuideY + 4, 6 * L.scaleFactor);
      g.lineStyle(2, 1840400, 1);
      g.strokeCircle(topGuideX, topGuideY + 4, 6 * L.scaleFactor);
    }
    drawFx() {
      const L = this.layout;
      const g = this.fxGfx;
      g.clear();
      const lvl = this.getCurrentLevel();
      if (lvl.wetLower || lvl.wetUpper) {
        g.lineStyle(1.5, 10216191, 0.42);
        for (const r of this.rainDrops) {
          const rx = r.x * L.w;
          const ry = r.y * L.h;
          if (!lvl.wetLower && rx < (L.rampBottomX + L.rampTopX) * 0.48) continue;
          g.lineBetween(rx, ry, rx - 3, ry + r.len);
        }
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
    }
    drawFbd(snap, angleRad) {
      const g = this.fbdGfx;
      g.clear();
      const hideAll = this.fbdMode === "off" || this.freeBodyActive || this.phase === "snapped";
      for (const key of Object.keys(this.fbdLabels)) {
        this.fbdLabels[key].setVisible(false);
      }
      if (hideAll) return;
      const L = this.layout;
      const nx = -Math.sin(angleRad);
      const ny = -Math.cos(angleRad);
      const cx = this.slabSprite.x + nx * 24 * L.scaleFactor;
      const cy = this.slabSprite.y + ny * 24 * L.scaleFactor;
      const baseLen = Math.max(54, Math.min(108, 92 * L.scaleFactor));
      const pxPerN = baseLen / Math.max(400, snap.gravityN);
      const clampLen = (n) => Math.max(24, Math.min(baseLen * 1.45, Math.abs(n) * pxPerN));
      const showVal = this.fbdMode === "values";
      const mgLen = clampLen(snap.gravityN);
      this.drawVectorArrow(g, cx, cy, cx, cy + mgLen, 16735067, 3.5);
      this.placeLabel(
        "mg",
        cx + 4,
        cy + mgLen + 14,
        showVal ? `mg ${Math.round(snap.gravityN)}N` : "mg",
        "#ff8d8d"
      );
      const sinLen = clampLen(snap.gravityParallelN);
      const downX = -Math.cos(angleRad);
      const downY = Math.sin(angleRad);
      this.drawDashedArrow(g, cx, cy, cx + downX * sinLen, cy + downY * sinLen, 16747109, 2.2);
      this.placeLabel(
        "mgSin",
        cx + downX * (sinLen + 42) + nx * 26,
        cy + downY * (sinLen + 42) + ny * 26,
        showVal ? `mg sin\u03B8 ${Math.round(snap.gravityParallelN)}N` : "mg sin\u03B8",
        "#ffaa88"
      );
      const nLen = clampLen(snap.normalN);
      this.drawVectorArrow(g, cx, cy, cx + nx * nLen, cy + ny * nLen, 4702975, 3.5);
      this.placeLabel(
        "N",
        cx + nx * (nLen + 18),
        cy + ny * (nLen + 18),
        showVal ? `N ${Math.round(snap.normalN)}N` : "N",
        "#7fd6ff"
      );
      const upX = Math.cos(angleRad);
      const upY = -Math.sin(angleRad);
      const tLen = clampLen(snap.tensionN);
      this.drawVectorArrow(g, cx, cy, cx + upX * tLen, cy + upY * tLen, 4973450, 3.8);
      this.placeLabel(
        "T",
        cx + upX * (tLen + 18),
        cy + upY * (tLen + 18) - 14,
        showVal ? `T ${Math.round(snap.tensionN)}N` : "T",
        "#7ef2ae"
      );
      if (Math.abs(snap.frictionN) > 5) {
        const fDir = snap.frictionN >= 0 ? 1 : -1;
        const fLen = clampLen(Math.abs(snap.frictionN));
        const fx0 = cx - nx * 12;
        const fy0 = cy - ny * 12;
        const fx1 = fx0 + upX * fDir * fLen;
        const fy1 = fy0 + upY * fDir * fLen;
        this.drawVectorArrow(g, fx0, fy0, fx1, fy1, 16756276, 3.2);
        const fOffX = fDir < 0 ? -nx * 24 - 18 : -nx * 22 + 24;
        const fOffY = fDir < 0 ? -ny * 24 + 14 : -ny * 22 + 12;
        this.placeLabel(
          "f",
          fx1 + fOffX,
          fy1 + fOffY,
          showVal ? `f ${Math.round(Math.abs(snap.frictionN))}N` : "f",
          "#ffc86b"
        );
      }
      g.fillStyle(16116438, 1);
      g.fillCircle(cx, cy, 4.5);
      g.lineStyle(2, 1708814, 1);
      g.strokeCircle(cx, cy, 4.5);
      const bx = this.bucketSprite.x;
      const by = this.bucketSprite.y + 8 * L.scaleFactor;
      const bTLen = Math.min(62 * L.scaleFactor, clampLen(snap.tensionN) * 0.72);
      const bWLen = Math.min(68 * L.scaleFactor, clampLen(snap.counterweightN) * 0.72);
      this.drawVectorArrow(g, bx, by, bx, by - bTLen, 4973450, 3);
      this.drawVectorArrow(g, bx, by, bx, by + bWLen, 16735067, 3);
      this.placeLabel(
        "Tb",
        bx + 42 * L.scaleFactor,
        by - bTLen * 0.6,
        showVal ? `T ${Math.round(snap.tensionN)}N` : "T",
        "#7ef2ae"
      );
      this.placeLabel(
        "Mcg",
        bx + 48 * L.scaleFactor,
        by + bWLen * 0.7,
        showVal ? `M_c g ${Math.round(snap.counterweightN)}N` : "M_c g",
        "#ff8d8d"
      );
    }
    drawVectorArrow(g, x0, y0, x1, y1, color, thickness) {
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const headLen = 11;
      g.lineStyle(thickness + 3, 1445899, 0.85);
      g.lineBetween(x0, y0, x1, y1);
      g.lineStyle(thickness, color, 1);
      g.lineBetween(x0, y0, x1, y1);
      const ax1 = x1 - Math.cos(ang - 0.45) * headLen;
      const ay1 = y1 - Math.sin(ang - 0.45) * headLen;
      const ax2 = x1 - Math.cos(ang + 0.45) * headLen;
      const ay2 = y1 - Math.sin(ang + 0.45) * headLen;
      g.fillStyle(color, 1);
      g.fillTriangle(x1, y1, ax1, ay1, ax2, ay2);
      g.lineStyle(1.5, 1445899, 0.9);
      g.strokeTriangle(x1, y1, ax1, ay1, ax2, ay2);
    }
    drawDashedArrow(g, x0, y0, x1, y1, color, thickness) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) return;
      const ux = dx / dist;
      const uy = dy / dist;
      g.lineStyle(thickness, color, 0.85);
      for (let d = 0; d < dist; d += 9) {
        const e = Math.min(dist, d + 5);
        g.lineBetween(x0 + ux * d, y0 + uy * d, x0 + ux * e, y0 + uy * e);
      }
      const ang = Math.atan2(dy, dx);
      g.fillStyle(color, 0.9);
      g.fillTriangle(
        x1,
        y1,
        x1 - Math.cos(ang - 0.45) * 8,
        y1 - Math.sin(ang - 0.45) * 8,
        x1 - Math.cos(ang + 0.45) * 8,
        y1 - Math.sin(ang + 0.45) * 8
      );
    }
    placeLabel(key, x, y, text, color) {
      const lbl = this.fbdLabels[key];
      if (!lbl || !this.layout) return;
      const padX = 56;
      const clampedX = Math.max(padX, Math.min(this.layout.w - padX, x));
      const clampedY = Math.max(70, Math.min(this.layout.h - 115, y));
      lbl.setText(text).setColor(color).setPosition(clampedX, clampedY).setVisible(true);
    }
  };

  // src/ui.ts
  var GameUI = class {
    titleScreen = document.getElementById("title-screen");
    uiLayer = document.getElementById("ui-layer");
    btnStart = document.getElementById("btn-start");
    hudLevelNum = document.getElementById("hud-level-num");
    hudLevelName = document.getElementById("hud-level-name");
    hudTrackBadge = document.getElementById("hud-track-badge");
    hudSlabMass = document.getElementById("hud-slab-mass");
    hudNetForce = document.getElementById("hud-net-force");
    hudWinchTier = document.getElementById("hud-winch-tier");
    hudCredits = document.getElementById("hud-credits");
    btnFbdToggle = document.getElementById("btn-fbd-toggle");
    btnShop = document.getElementById("btn-shop");
    btnMute = document.getElementById("btn-mute");
    ctrlMcVal = document.getElementById("ctrl-mc-val");
    sliderMc = document.getElementById("slider-mc");
    btnMcM50 = document.getElementById("btn-mc-m50");
    btnMcM10 = document.getElementById("btn-mc-m10");
    btnMcP10 = document.getElementById("btn-mc-p10");
    btnMcP50 = document.getElementById("btn-mc-p50");
    ctrlAngleVal = document.getElementById("ctrl-angle-val");
    sliderAngle = document.getElementById("slider-angle");
    btnAngM = document.getElementById("btn-ang-m");
    btnAngP = document.getElementById("btn-ang-p");
    ctrlTensionVal = document.getElementById("ctrl-tension-val");
    tensionBarFill = document.getElementById("tension-bar-fill");
    ctrlAccelPreview = document.getElementById("ctrl-accel-preview");
    btnRelease = document.getElementById("btn-release");
    btnReset = document.getElementById("btn-reset");
    stallToast = document.getElementById("stall-toast");
    stallHideTimer = null;
    modalBackdrop = document.getElementById("modal-backdrop");
    modalTitle = document.getElementById("modal-title");
    modalBody = document.getElementById("modal-body");
    modalPhysics = document.getElementById("modal-physics");
    modalShopGrid = document.getElementById("modal-shop-grid");
    modalActions = document.getElementById("modal-actions");
    handlers;
    constructor(handlers) {
      this.handlers = handlers;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.handlers.onStart());
      this.btnMcM50.addEventListener("click", () => this.handlers.onAdjustMc(-50));
      this.btnMcM10.addEventListener("click", () => this.handlers.onAdjustMc(-10));
      this.btnMcP10.addEventListener("click", () => this.handlers.onAdjustMc(10));
      this.btnMcP50.addEventListener("click", () => this.handlers.onAdjustMc(50));
      this.sliderMc.addEventListener("input", () => {
        this.handlers.onSetMc(Number(this.sliderMc.value));
      });
      this.btnAngM.addEventListener("click", () => this.handlers.onAdjustAngle(-2));
      this.btnAngP.addEventListener("click", () => this.handlers.onAdjustAngle(2));
      this.sliderAngle.addEventListener("input", () => {
        this.handlers.onSetAngle(Number(this.sliderAngle.value));
      });
      this.btnRelease.addEventListener("click", () => this.handlers.onReleaseBrake());
      this.btnReset.addEventListener("click", () => this.handlers.onResetAttempt());
      this.btnFbdToggle.addEventListener("click", () => this.handlers.onToggleFbd());
      this.btnShop.addEventListener("click", () => this.handlers.onOpenShop());
      this.btnMute.addEventListener("click", () => this.handlers.onToggleMute());
    }
    showTitle(visible) {
      this.titleScreen.classList.toggle("hidden", !visible);
      this.uiLayer.classList.toggle("hidden", visible);
    }
    updateHud(params) {
      const { level, levelIndex, winchTier, credits, snap, phase, fbdMode, muted } = params;
      const winch = WINCH_TIERS[winchTier] || WINCH_TIERS[0];
      this.hudLevelNum.textContent = `Level ${levelIndex + 1} / ${LEVELS.length}`;
      this.hudLevelName.textContent = level.name;
      if (level.wetLower && level.wetUpper) {
        this.hudTrackBadge.textContent = `WET \u03BC=${level.muLower.toFixed(2)}`;
        this.hudTrackBadge.className = "badge badge-wet";
      } else if (level.wetUpper) {
        this.hudTrackBadge.textContent = `MIXED \u03BC=${level.muLower.toFixed(2)}\u2192${level.muUpper.toFixed(2)}`;
        this.hudTrackBadge.className = "badge badge-wet";
      } else {
        this.hudTrackBadge.textContent = `DRY \u03BC=${level.muLower.toFixed(2)}`;
        this.hudTrackBadge.className = "badge badge-dry";
      }
      this.hudSlabMass.textContent = `${level.slabMassKg} kg`;
      const netRounded = Math.round(snap.netForceN);
      this.hudNetForce.textContent = `${netRounded >= 0 ? "+" : ""}${netRounded} N`;
      this.hudNetForce.style.color = snap.exceedsWinch || snap.overspeed || snap.motionIntent === "downhill" ? "#ff7a6e" : snap.safeLift ? "#7ef2ae" : "#f6c96b";
      this.hudWinchTier.textContent = `${winch.shortName} (${winch.maxTensionN} N)`;
      this.hudCredits.textContent = `${credits} Cr`;
      this.btnFbdToggle.textContent = fbdMode === "values" ? "FBD: Values" : fbdMode === "symbols" ? "FBD: Labels" : "FBD: Off";
      this.btnMute.textContent = muted ? "Audio: Off" : "Audio: On";
      this.ctrlMcVal.textContent = `${snap.counterweightKg} kg`;
      this.sliderMc.max = String(Math.max(400, Math.round(level.slabMassKg * 1.25)));
      this.sliderMc.value = String(snap.counterweightKg);
      const editable = phase === "ready" || phase === "stalled";
      this.btnMcM50.disabled = !editable;
      this.btnMcM10.disabled = !editable;
      this.btnMcP10.disabled = !editable;
      this.btnMcP50.disabled = !editable;
      this.sliderMc.disabled = !editable;
      this.ctrlAngleVal.textContent = level.angleAdjustable ? `${snap.angleDeg}\xB0` : `${snap.angleDeg}\xB0 (Fixed)`;
      this.sliderAngle.min = String(level.minAngleDeg);
      this.sliderAngle.max = String(level.maxAngleDeg);
      this.sliderAngle.value = String(snap.angleDeg);
      const angleEditable = editable && level.angleAdjustable;
      this.btnAngM.disabled = !angleEditable;
      this.btnAngP.disabled = !angleEditable;
      this.sliderAngle.disabled = !angleEditable;
      const tRounded = Math.round(snap.tensionN);
      this.ctrlTensionVal.textContent = `${tRounded} / ${winch.maxTensionN} N`;
      const pct = Math.min(100, snap.tensionN / winch.maxTensionN * 100);
      this.tensionBarFill.style.width = `${pct.toFixed(1)}%`;
      this.tensionBarFill.style.background = snap.exceedsWinch ? "#e84b3c" : pct > 82 ? "#ffae34" : "#4cc978";
      if (snap.exceedsWinch) {
        this.ctrlAccelPreview.textContent = "WARNING: Exceeds Winch Limit!";
        this.ctrlAccelPreview.style.color = "#ff7a6e";
      } else if (snap.motionIntent === "static") {
        this.ctrlAccelPreview.textContent = "Static Equilibrium (a = 0.00 m/s\xB2)";
        this.ctrlAccelPreview.style.color = "#f6c96b";
      } else if (snap.motionIntent === "downhill") {
        this.ctrlAccelPreview.textContent = `Slide Risk! a = ${snap.accelMs2.toFixed(2)} m/s\xB2`;
        this.ctrlAccelPreview.style.color = "#ff7a6e";
      } else if (snap.overspeed) {
        this.ctrlAccelPreview.textContent = `Overspeed! a = +${snap.accelMs2.toFixed(2)} m/s\xB2`;
        this.ctrlAccelPreview.style.color = "#ffae34";
      } else {
        this.ctrlAccelPreview.textContent = `Safe Lift: a = +${snap.accelMs2.toFixed(2)} m/s\xB2`;
        this.ctrlAccelPreview.style.color = "#7ef2ae";
      }
      this.btnRelease.disabled = !editable;
      this.btnRelease.textContent = phase === "lifting" ? "Lifting..." : "Release Brake";
    }
    showStallToast(msg) {
      this.stallToast.textContent = msg;
      this.stallToast.classList.remove("hidden");
      if (this.stallHideTimer !== null) {
        window.clearTimeout(this.stallHideTimer);
      }
      this.stallHideTimer = window.setTimeout(() => {
        this.stallToast.classList.add("hidden");
        this.stallHideTimer = null;
      }, 3200);
    }
    hideModal() {
      this.modalBackdrop.classList.add("hidden");
    }
    showOutcomeModal(params) {
      const { outcome, snap, level, levelIndex, winchTier, creditsEarned, precisionBonus } = params;
      const winch = WINCH_TIERS[winchTier] || WINCH_TIERS[0];
      const isFinalLevel = levelIndex >= LEVELS.length - 1;
      this.modalShopGrid.classList.add("hidden");
      this.modalPhysics.classList.remove("hidden");
      this.modalActions.innerHTML = "";
      if (outcome === "success") {
        this.modalTitle.textContent = isFinalLevel ? "Master Quarry Complete!" : `Lift Complete \u2014 ${level.name}`;
        this.modalTitle.style.color = "#7ef2ae";
        const bonusText = precisionBonus > 0 ? ` (+${precisionBonus} Cr Precision Balance Bonus!)` : "";
        this.modalBody.textContent = isFinalLevel ? `The monumental ${level.slabMassKg} kg marble obelisk rests safely on the top terrace! Earned ${creditsEarned} Cr${bonusText}.` : `Smooth controlled ascent! The quarry bell rings as the ${level.slabMassKg} kg marble slab lands on the upper terrace. Earned ${creditsEarned} Cr${bonusText}.`;
      } else if (outcome === "snapped") {
        this.modalTitle.textContent = "Cable Snapped!";
        this.modalTitle.style.color = "#ff7a6e";
        this.modalBody.textContent = `Cable tension (${Math.round(snap.tensionN)} N) exceeded your ${winch.shortName} winch limit (${winch.maxTensionN} N). ${level.hint}`;
      } else if (outcome === "runaway_down") {
        this.modalTitle.textContent = "Runaway Downhill Slide!";
        this.modalTitle.style.color = "#ff7a6e";
        this.modalBody.textContent = `Downhill gravity (${Math.round(snap.gravityParallelN)} N) overpowered counterweight + friction, sending the slab off the cliff edge! Add more counterweight.`;
      } else {
        this.modalTitle.textContent = "Overspeed Crash!";
        this.modalTitle.style.color = "#ffae34";
        this.modalBody.textContent = `Too much counterweight accelerated the slab at +${snap.accelMs2.toFixed(2)} m/s\xB2 (safe max ${level.maxSafeAccel.toFixed(1)} m/s\xB2), launching it past the upper pulley! Reduce M_c.`;
      }
      this.modalPhysics.innerHTML = `
      <div>mg sin \u03B8: <strong>${Math.round(snap.gravityParallelN)} N</strong></div>
      <div>Normal N: <strong>${Math.round(snap.normalN)} N</strong></div>
      <div>Friction f: <strong>${Math.round(Math.abs(snap.frictionN))} N</strong></div>
      <div>Tension T: <strong>${Math.round(snap.tensionN)} N</strong></div>
    `;
      if (outcome === "success") {
        const shopBtn = document.createElement("button");
        shopBtn.className = "btn";
        shopBtn.textContent = "Winch Shop";
        shopBtn.onclick = () => this.handlers.onOpenShop();
        this.modalActions.appendChild(shopBtn);
        const nextBtn = document.createElement("button");
        nextBtn.className = "btn btn-primary";
        nextBtn.textContent = isFinalLevel ? "Play Again" : "Next Quarry Level";
        nextBtn.onclick = () => {
          this.hideModal();
          if (isFinalLevel) {
            this.handlers.onReplayAll();
          } else {
            this.handlers.onNextLevel();
          }
        };
        this.modalActions.appendChild(nextBtn);
      } else {
        const shopBtn = document.createElement("button");
        shopBtn.className = "btn";
        shopBtn.textContent = "Winch Shop";
        shopBtn.onclick = () => this.handlers.onOpenShop();
        this.modalActions.appendChild(shopBtn);
        const retryBtn = document.createElement("button");
        retryBtn.className = "btn btn-primary";
        retryBtn.textContent = "Retry Lift";
        retryBtn.onclick = () => {
          this.hideModal();
          this.handlers.onResetAttempt();
        };
        this.modalActions.appendChild(retryBtn);
      }
      this.modalBackdrop.classList.remove("hidden");
    }
    showShopModal(credits, currentTier) {
      this.modalTitle.textContent = "Alloy Winch Upgrade Shop";
      this.modalTitle.style.color = "#f6c96b";
      this.modalBody.textContent = `Available Quarry Credits: ${credits} Cr. Upgrade your steel cable & winch drum to haul heavier slabs up steeper cliffs.`;
      this.modalPhysics.classList.add("hidden");
      this.modalShopGrid.classList.remove("hidden");
      this.modalShopGrid.innerHTML = "";
      for (const tier of WINCH_TIERS) {
        const card = document.createElement("div");
        const owned = currentTier >= tier.tier;
        card.className = `shop-card${currentTier === tier.tier ? " equipped" : ""}`;
        const info = document.createElement("div");
        info.innerHTML = `
        <div class="shop-name">${tier.name}</div>
        <div class="shop-spec">Max Tension: ${tier.maxTensionN} N</div>
        <div style="font-size:12px;color:#cbb99a;margin-top:4px;">${tier.description}</div>
      `;
        card.appendChild(info);
        const btn = document.createElement("button");
        btn.type = "button";
        if (owned) {
          btn.className = "btn btn-sm";
          btn.textContent = currentTier === tier.tier ? "Equipped" : "Owned";
          btn.disabled = true;
        } else {
          const canAfford = credits >= tier.cost && tier.tier === currentTier + 1;
          btn.className = canAfford ? "btn btn-primary btn-sm" : "btn btn-sm";
          btn.textContent = tier.tier > currentTier + 1 ? `Unlock Mk ${tier.tier} First` : `Buy (${tier.cost} Cr)`;
          btn.disabled = !canAfford;
          btn.onclick = () => this.handlers.onBuyWinch(tier.tier);
        }
        card.appendChild(btn);
        this.modalShopGrid.appendChild(card);
      }
      this.modalActions.innerHTML = "";
      const closeBtn = document.createElement("button");
      closeBtn.className = "btn btn-primary";
      closeBtn.textContent = "Back to Quarry";
      closeBtn.onclick = () => this.hideModal();
      this.modalActions.appendChild(closeBtn);
      this.modalBackdrop.classList.remove("hidden");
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var CliffsidePulleyApp = class {
    save = { ...DEFAULT_SAVE };
    screen = "title";
    score = 0;
    lives = 3;
    audio;
    ui;
    scene;
    phaserGame;
    paused = false;
    constructor() {
      this.audio = new AudioManager(false);
      this.scene = new QuarryScene();
      this.ui = new GameUI({
        onStart: () => this.startGame(),
        onAdjustMc: (delta) => {
          this.audio.unlock();
          this.scene.setCounterweight(this.scene.counterweightKg + delta);
        },
        onSetMc: (kg) => {
          this.audio.unlock();
          this.scene.setCounterweight(kg);
        },
        onAdjustAngle: (delta) => {
          this.audio.unlock();
          this.scene.setAngle(this.scene.angleDeg + delta);
        },
        onSetAngle: (deg) => {
          this.audio.unlock();
          this.scene.setAngle(deg);
        },
        onReleaseBrake: () => {
          this.audio.unlock();
          this.scene.releaseBrake();
        },
        onResetAttempt: () => {
          this.audio.unlock();
          this.scene.resetAttempt();
        },
        onToggleFbd: () => {
          this.audio.unlock();
          const order = ["values", "symbols", "off"];
          const next = order[(order.indexOf(this.save.fbdMode) + 1) % order.length];
          this.save.fbdMode = next;
          this.scene.setFbdMode(next);
          this.refreshHud();
          persistSaveData(this.save);
        },
        onToggleMute: () => {
          this.audio.unlock();
          const nextMuted = !this.audio.isMuted();
          this.audio.setMuted(nextMuted);
          this.save.muted = nextMuted;
          this.refreshHud();
          persistSaveData(this.save);
        },
        onOpenShop: () => {
          this.audio.unlock();
          this.ui.showShopModal(this.save.credits, this.save.winchTier);
        },
        onBuyWinch: (tier) => {
          this.audio.unlock();
          if (this.buyWinch(tier)) {
            this.ui.showShopModal(this.save.credits, this.save.winchTier);
          }
        },
        onNextLevel: () => {
          this.audio.unlock();
          const nextIdx = Math.min(LEVELS.length - 1, this.scene.levelIndex + 1);
          this.loadLevel(nextIdx);
        },
        onReplayAll: () => {
          this.audio.unlock();
          this.loadLevel(0);
        }
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#221a14",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        callbacks: {
          postBoot: (game) => {
            enableTileSpriteHardwareRepeat(game);
            game.canvas?.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.scene.start("QuarryScene", {
        audio: this.audio,
        callbacks: {
          onStateChange: () => this.refreshHud(),
          onFrameSync: () => this.syncWindowHandle(),
          onStallMessage: (msg) => this.ui.showStallToast(msg),
          onOutcome: (outcome, snap, creditsEarned, precisionBonus) => {
            if (outcome === "success") {
              const totalGain = creditsEarned + precisionBonus;
              this.save.credits += totalGain;
              this.score += totalGain;
              this.save.totalCompleted += 1;
              const nextUnlocked = Math.min(
                LEVELS.length - 1,
                Math.max(this.save.highestUnlockedLevel, this.scene.levelIndex + 1)
              );
              this.save.highestUnlockedLevel = nextUnlocked;
              persistSaveData(this.save);
            }
            this.refreshHud();
            this.ui.showOutcomeModal({
              outcome,
              snap,
              level: this.scene.getCurrentLevel(),
              levelIndex: this.scene.levelIndex,
              winchTier: this.save.winchTier,
              creditsEarned,
              precisionBonus
            });
          }
        }
      });
      this.bindKeyboard();
      this.registerWindowHandle();
      this.hydrateSave();
    }
    async hydrateSave() {
      this.save = await loadSaveData();
      this.audio.setMuted(this.save.muted);
      this.scene.winchTier = this.save.winchTier;
      this.scene.fbdMode = this.save.fbdMode;
      this.score = this.save.credits;
      registerAutoSave(() => ({
        ...this.save,
        currentLevelIndex: this.scene.levelIndex
      }));
      this.refreshHud();
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.code === "Enter" || e.code === "Space") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.setCounterweight(this.scene.counterweightKg + 10);
        } else if (e.code === "ArrowDown" || e.code === "KeyS") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.setCounterweight(this.scene.counterweightKg - 10);
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.setAngle(this.scene.angleDeg + 2);
        } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.setAngle(this.scene.angleDeg - 2);
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.releaseBrake();
        } else if (e.code === "KeyR") {
          e.preventDefault();
          this.audio.unlock();
          this.scene.resetAttempt();
        }
      });
    }
    startGame() {
      this.audio.unlock();
      this.screen = "playing";
      this.ui.showTitle(false);
      this.ui.hideModal();
      this.scene.winchTier = this.save.winchTier;
      this.scene.fbdMode = this.save.fbdMode;
      this.scene.applyLevel(this.save.currentLevelIndex, true);
      this.refreshHud();
    }
    loadLevel(index) {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.save.currentLevelIndex = clamped;
      this.scene.winchTier = this.save.winchTier;
      this.scene.applyLevel(clamped, true);
      persistSaveData(this.save);
      this.refreshHud();
    }
    buyWinch(tier) {
      const spec = WINCH_TIERS[tier];
      if (!spec) return false;
      if (tier !== this.save.winchTier + 1) return false;
      if (this.save.credits < spec.cost) return false;
      this.save.credits -= spec.cost;
      this.save.winchTier = tier;
      this.scene.winchTier = tier;
      this.audio.play("upgrade", 0.85);
      persistSaveData(this.save);
      this.refreshHud();
      return true;
    }
    refreshHud() {
      const snap = this.scene.getPhysicsSnapshot();
      const level = this.scene.getCurrentLevel();
      this.ui.updateHud({
        level,
        levelIndex: this.scene.levelIndex,
        winchTier: this.save.winchTier,
        credits: this.save.credits,
        snap,
        phase: this.scene.phase,
        fbdMode: this.save.fbdMode,
        muted: this.audio.isMuted()
      });
      this.syncWindowHandle(snap);
    }
    syncWindowHandle(snap = this.scene.getPhysicsSnapshot()) {
      if (!window.game) return;
      window.game.state = {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        level: this.scene.levelIndex + 1,
        phase: this.scene.phase,
        credits: this.save.credits,
        winchTier: this.save.winchTier,
        counterweightKg: this.scene.counterweightKg,
        angleDeg: this.scene.angleDeg,
        tensionN: Math.round(snap.tensionN),
        maxTensionN: this.scene.getMaxTensionN(),
        netForceN: Math.round(snap.netForceN),
        accelMs2: Number(snap.accelMs2.toFixed(2)),
        player: this.scene.getSlabScreenPos()
      };
    }
    registerWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: 0,
          lives: 3,
          level: 1,
          phase: "ready",
          credits: 0,
          winchTier: 0,
          counterweightKg: 60,
          angleDeg: 25,
          tensionN: 588,
          maxTensionN: 1600,
          netForceN: 0,
          accelMs2: 0,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene.stepSimulation(dt);
          }
          this.refreshHud();
        },
        pause: () => {
          this.paused = true;
          this.phaserGame.scene.pause("QuarryScene");
        },
        resume: () => {
          if (this.paused) {
            this.paused = false;
            this.phaserGame.scene.resume("QuarryScene");
          }
        },
        startGame: () => this.startGame(),
        setCounterweight: (kg) => this.scene.setCounterweight(kg),
        setAngle: (deg) => this.scene.setAngle(deg),
        releaseBrake: () => this.scene.releaseBrake(),
        resetAttempt: () => this.scene.resetAttempt(),
        loadLevel: (idx) => this.loadLevel(idx),
        buyWinch: (tier) => this.buyWinch(tier)
      };
      window.game = handle;
    }
  };
  document.fonts.ready.then(() => {
    new CliffsidePulleyApp();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXNxSmp2eS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL1F1YXJyeVNjZW5lLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUywgV0lOQ0hfVElFUlMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQge1xuICBERUZBVUxUX1NBVkUsXG4gIGxvYWRTYXZlRGF0YSxcbiAgcGVyc2lzdFNhdmVEYXRhLFxuICByZWdpc3RlckF1dG9TYXZlLFxufSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFF1YXJyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUXVhcnJ5U2NlbmUnO1xuaW1wb3J0IHsgRmJkRGlzcGxheU1vZGUsIEdhbWVIYW5kbGUsIFNhdmVEYXRhLCBTY3JlZW5Nb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNsYXNzIENsaWZmc2lkZVB1bGxleUFwcCB7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVpOiBHYW1lVUk7XG4gIHByaXZhdGUgc2NlbmU6IFF1YXJyeVNjZW5lO1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKGZhbHNlKTtcbiAgICB0aGlzLnNjZW5lID0gbmV3IFF1YXJyeVNjZW5lKCk7XG5cbiAgICB0aGlzLnVpID0gbmV3IEdhbWVVSSh7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25BZGp1c3RNYzogKGRlbHRhKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0Q291bnRlcndlaWdodCh0aGlzLnNjZW5lLmNvdW50ZXJ3ZWlnaHRLZyArIGRlbHRhKTtcbiAgICAgIH0sXG4gICAgICBvblNldE1jOiAoa2cpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRDb3VudGVyd2VpZ2h0KGtnKTtcbiAgICAgIH0sXG4gICAgICBvbkFkanVzdEFuZ2xlOiAoZGVsdGEpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRBbmdsZSh0aGlzLnNjZW5lLmFuZ2xlRGVnICsgZGVsdGEpO1xuICAgICAgfSxcbiAgICAgIG9uU2V0QW5nbGU6IChkZWcpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRBbmdsZShkZWcpO1xuICAgICAgfSxcbiAgICAgIG9uUmVsZWFzZUJyYWtlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2NlbmUucmVsZWFzZUJyYWtlKCk7XG4gICAgICB9LFxuICAgICAgb25SZXNldEF0dGVtcHQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldEF0dGVtcHQoKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZUZiZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBvcmRlcjogRmJkRGlzcGxheU1vZGVbXSA9IFsndmFsdWVzJywgJ3N5bWJvbHMnLCAnb2ZmJ107XG4gICAgICAgIGNvbnN0IG5leHQgPSBvcmRlclsob3JkZXIuaW5kZXhPZih0aGlzLnNhdmUuZmJkTW9kZSkgKyAxKSAlIG9yZGVyLmxlbmd0aF07XG4gICAgICAgIHRoaXMuc2F2ZS5mYmRNb2RlID0gbmV4dDtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRGYmRNb2RlKG5leHQpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIGNvbnN0IG5leHRNdXRlZCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgICAgICB0aGlzLnNhdmUubXV0ZWQgPSBuZXh0TXV0ZWQ7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgIH0sXG4gICAgICBvbk9wZW5TaG9wOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMudWkuc2hvd1Nob3BNb2RhbCh0aGlzLnNhdmUuY3JlZGl0cywgdGhpcy5zYXZlLndpbmNoVGllcik7XG4gICAgICB9LFxuICAgICAgb25CdXlXaW5jaDogKHRpZXIpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuYnV5V2luY2godGllcikpIHtcbiAgICAgICAgICB0aGlzLnVpLnNob3dTaG9wTW9kYWwodGhpcy5zYXZlLmNyZWRpdHMsIHRoaXMuc2F2ZS53aW5jaFRpZXIpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLnNjZW5lLmxldmVsSW5kZXggKyAxKTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwobmV4dElkeCk7XG4gICAgICB9LFxuICAgICAgb25SZXBsYXlBbGw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5sb2FkTGV2ZWwoMCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjIxYTE0JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgfSxcbiAgICAgIGNhbGxiYWNrczoge1xuICAgICAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgICAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnUXVhcnJ5U2NlbmUnLCB7XG4gICAgICBhdWRpbzogdGhpcy5hdWRpbyxcbiAgICAgIGNhbGxiYWNrczoge1xuICAgICAgICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB0aGlzLnJlZnJlc2hIdWQoKSxcbiAgICAgICAgb25GcmFtZVN5bmM6ICgpID0+IHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpLFxuICAgICAgICBvblN0YWxsTWVzc2FnZTogKG1zZzogc3RyaW5nKSA9PiB0aGlzLnVpLnNob3dTdGFsbFRvYXN0KG1zZyksXG4gICAgICAgIG9uT3V0Y29tZTogKFxuICAgICAgICAgIG91dGNvbWU6ICdzdWNjZXNzJyB8ICdzbmFwcGVkJyB8ICdydW5hd2F5X2Rvd24nIHwgJ3J1bmF3YXlfdXAnLFxuICAgICAgICAgIHNuYXA6IGFueSxcbiAgICAgICAgICBjcmVkaXRzRWFybmVkOiBudW1iZXIsXG4gICAgICAgICAgcHJlY2lzaW9uQm9udXM6IG51bWJlclxuICAgICAgICApID0+IHtcbiAgICAgICAgICBpZiAob3V0Y29tZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgICAgICAgICBjb25zdCB0b3RhbEdhaW4gPSBjcmVkaXRzRWFybmVkICsgcHJlY2lzaW9uQm9udXM7XG4gICAgICAgICAgICB0aGlzLnNhdmUuY3JlZGl0cyArPSB0b3RhbEdhaW47XG4gICAgICAgICAgICB0aGlzLnNjb3JlICs9IHRvdGFsR2FpbjtcbiAgICAgICAgICAgIHRoaXMuc2F2ZS50b3RhbENvbXBsZXRlZCArPSAxO1xuICAgICAgICAgICAgY29uc3QgbmV4dFVubG9ja2VkID0gTWF0aC5taW4oXG4gICAgICAgICAgICAgIExFVkVMUy5sZW5ndGggLSAxLFxuICAgICAgICAgICAgICBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaGVzdFVubG9ja2VkTGV2ZWwsIHRoaXMuc2NlbmUubGV2ZWxJbmRleCArIDEpXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgdGhpcy5zYXZlLmhpZ2hlc3RVbmxvY2tlZExldmVsID0gbmV4dFVubG9ja2VkO1xuICAgICAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgICAgIHRoaXMudWkuc2hvd091dGNvbWVNb2RhbCh7XG4gICAgICAgICAgICBvdXRjb21lLFxuICAgICAgICAgICAgc25hcCxcbiAgICAgICAgICAgIGxldmVsOiB0aGlzLnNjZW5lLmdldEN1cnJlbnRMZXZlbCgpLFxuICAgICAgICAgICAgbGV2ZWxJbmRleDogdGhpcy5zY2VuZS5sZXZlbEluZGV4LFxuICAgICAgICAgICAgd2luY2hUaWVyOiB0aGlzLnNhdmUud2luY2hUaWVyLFxuICAgICAgICAgICAgY3JlZGl0c0Vhcm5lZCxcbiAgICAgICAgICAgIHByZWNpc2lvbkJvbnVzLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9LFxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5zYXZlID0gYXdhaXQgbG9hZFNhdmVEYXRhKCk7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHRoaXMuc2NlbmUud2luY2hUaWVyID0gdGhpcy5zYXZlLndpbmNoVGllcjtcbiAgICB0aGlzLnNjZW5lLmZiZE1vZGUgPSB0aGlzLnNhdmUuZmJkTW9kZTtcbiAgICB0aGlzLnNjb3JlID0gdGhpcy5zYXZlLmNyZWRpdHM7XG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgY3VycmVudExldmVsSW5kZXg6IHRoaXMuc2NlbmUubGV2ZWxJbmRleCxcbiAgICB9KSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyB8fCBlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5jb2RlID09PSAnQXJyb3dVcCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldENvdW50ZXJ3ZWlnaHQodGhpcy5zY2VuZS5jb3VudGVyd2VpZ2h0S2cgKyAxMCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldENvdW50ZXJ3ZWlnaHQodGhpcy5zY2VuZS5jb3VudGVyd2VpZ2h0S2cgLSAxMCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUuY29kZSA9PT0gJ0tleUQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRBbmdsZSh0aGlzLnNjZW5lLmFuZ2xlRGVnICsgMik7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZS5jb2RlID09PSAnS2V5QScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldEFuZ2xlKHRoaXMuc2NlbmUuYW5nbGVEZWcgLSAyKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2NlbmUucmVsZWFzZUJyYWtlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldEF0dGVtcHQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dUaXRsZShmYWxzZSk7XG4gICAgdGhpcy51aS5oaWRlTW9kYWwoKTtcbiAgICB0aGlzLnNjZW5lLndpbmNoVGllciA9IHRoaXMuc2F2ZS53aW5jaFRpZXI7XG4gICAgdGhpcy5zY2VuZS5mYmRNb2RlID0gdGhpcy5zYXZlLmZiZE1vZGU7XG4gICAgdGhpcy5zY2VuZS5hcHBseUxldmVsKHRoaXMuc2F2ZS5jdXJyZW50TGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5zYXZlLmN1cnJlbnRMZXZlbEluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLnNjZW5lLndpbmNoVGllciA9IHRoaXMuc2F2ZS53aW5jaFRpZXI7XG4gICAgdGhpcy5zY2VuZS5hcHBseUxldmVsKGNsYW1wZWQsIHRydWUpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIGJ1eVdpbmNoKHRpZXI6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNwZWMgPSBXSU5DSF9USUVSU1t0aWVyXTtcbiAgICBpZiAoIXNwZWMpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGllciAhPT0gdGhpcy5zYXZlLndpbmNoVGllciArIDEpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5zYXZlLmNyZWRpdHMgPCBzcGVjLmNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2F2ZS5jcmVkaXRzIC09IHNwZWMuY29zdDtcbiAgICB0aGlzLnNhdmUud2luY2hUaWVyID0gdGllcjtcbiAgICB0aGlzLnNjZW5lLndpbmNoVGllciA9IHRpZXI7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1cGdyYWRlJywgMC44NSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0UGh5c2ljc1NuYXBzaG90KCk7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnNjZW5lLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQoe1xuICAgICAgbGV2ZWwsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLnNjZW5lLmxldmVsSW5kZXgsXG4gICAgICB3aW5jaFRpZXI6IHRoaXMuc2F2ZS53aW5jaFRpZXIsXG4gICAgICBjcmVkaXRzOiB0aGlzLnNhdmUuY3JlZGl0cyxcbiAgICAgIHNuYXAsXG4gICAgICBwaGFzZTogdGhpcy5zY2VuZS5waGFzZSxcbiAgICAgIGZiZE1vZGU6IHRoaXMuc2F2ZS5mYmRNb2RlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKHNuYXAgPSB0aGlzLnNjZW5lLmdldFBoeXNpY3NTbmFwc2hvdCgpKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBsZXZlbDogdGhpcy5zY2VuZS5sZXZlbEluZGV4ICsgMSxcbiAgICAgIHBoYXNlOiB0aGlzLnNjZW5lLnBoYXNlLFxuICAgICAgY3JlZGl0czogdGhpcy5zYXZlLmNyZWRpdHMsXG4gICAgICB3aW5jaFRpZXI6IHRoaXMuc2F2ZS53aW5jaFRpZXIsXG4gICAgICBjb3VudGVyd2VpZ2h0S2c6IHRoaXMuc2NlbmUuY291bnRlcndlaWdodEtnLFxuICAgICAgYW5nbGVEZWc6IHRoaXMuc2NlbmUuYW5nbGVEZWcsXG4gICAgICB0ZW5zaW9uTjogTWF0aC5yb3VuZChzbmFwLnRlbnNpb25OKSxcbiAgICAgIG1heFRlbnNpb25OOiB0aGlzLnNjZW5lLmdldE1heFRlbnNpb25OKCksXG4gICAgICBuZXRGb3JjZU46IE1hdGgucm91bmQoc25hcC5uZXRGb3JjZU4pLFxuICAgICAgYWNjZWxNczI6IE51bWJlcihzbmFwLmFjY2VsTXMyLnRvRml4ZWQoMikpLFxuICAgICAgcGxheWVyOiB0aGlzLnNjZW5lLmdldFNsYWJTY3JlZW5Qb3MoKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIGxldmVsOiAxLFxuICAgICAgICBwaGFzZTogJ3JlYWR5JyxcbiAgICAgICAgY3JlZGl0czogMCxcbiAgICAgICAgd2luY2hUaWVyOiAwLFxuICAgICAgICBjb3VudGVyd2VpZ2h0S2c6IDYwLFxuICAgICAgICBhbmdsZURlZzogMjUsXG4gICAgICAgIHRlbnNpb25OOiA1ODgsXG4gICAgICAgIG1heFRlbnNpb25OOiAxNjAwLFxuICAgICAgICBuZXRGb3JjZU46IDAsXG4gICAgICAgIGFjY2VsTXMyOiAwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdRdWFycnlTY2VuZScpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5wYXVzZWQpIHtcbiAgICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMucGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ1F1YXJyeVNjZW5lJyk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBzZXRDb3VudGVyd2VpZ2h0OiAoa2c6IG51bWJlcikgPT4gdGhpcy5zY2VuZS5zZXRDb3VudGVyd2VpZ2h0KGtnKSxcbiAgICAgIHNldEFuZ2xlOiAoZGVnOiBudW1iZXIpID0+IHRoaXMuc2NlbmUuc2V0QW5nbGUoZGVnKSxcbiAgICAgIHJlbGVhc2VCcmFrZTogKCkgPT4gdGhpcy5zY2VuZS5yZWxlYXNlQnJha2UoKSxcbiAgICAgIHJlc2V0QXR0ZW1wdDogKCkgPT4gdGhpcy5zY2VuZS5yZXNldEF0dGVtcHQoKSxcbiAgICAgIGxvYWRMZXZlbDogKGlkeDogbnVtYmVyKSA9PiB0aGlzLmxvYWRMZXZlbChpZHgpLFxuICAgICAgYnV5V2luY2g6ICh0aWVyOiBudW1iZXIpID0+IHRoaXMuYnV5V2luY2godGllciksXG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbiAgfVxufVxuXG5kb2N1bWVudC5mb250cy5yZWFkeS50aGVuKCgpID0+IHtcbiAgbmV3IENsaWZmc2lkZVB1bGxleUFwcCgpO1xufSk7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3JhdGNoZXQnXG4gIHwgJ2JyYWtlX3JlbGVhc2UnXG4gIHwgJ2NyZWFrJ1xuICB8ICdzbmFwJ1xuICB8ICdiZWxsJ1xuICB8ICdjcmFzaCdcbiAgfCAndXBncmFkZSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIHJhdGNoZXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JhdGNoZXQud2F2JyxcbiAgYnJha2VfcmVsZWFzZTogJ2Fzc2V0cy9hdWRpby9zZnhfYnJha2VfcmVsZWFzZS53YXYnLFxuICBjcmVhazogJ2Fzc2V0cy9hdWRpby9zZnhfY3JlYWsud2F2JyxcbiAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICBiZWxsOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWxsLndhdicsXG4gIGNyYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmFzaC53YXYnLFxuICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdENyZWFrTXMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxNdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgdGhpcy5iZ21FbC5tdXRlZCA9IG11dGU7XG4gICAgICBpZiAoIW11dGUgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgIHdpbmRvdy5BdWRpb0NvbnRleHQgfHxcbiAgICAgICAgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy51bmxvY2tlZCkge1xuICAgICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRCdWZmZXJzKCk7XG4gICAgICB0aGlzLnN0YXJ0QmdtKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmJnbUVsICYmICF0aGlzLm11dGVkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkQnVmZmVycygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sb2FkaW5nUHJvbWlzZSB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gUHJvbWlzZS5hbGwoXG4gICAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhOYW1lW10pLm1hcChhc3luYyAobmFtZSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlc3AgPSBhd2FpdCBmZXRjaChTRlhfUEFUSFNbbmFtZV0pO1xuICAgICAgICAgIGlmICghcmVzcC5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlc3AuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgZGVjb2RlZCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBpbmRpdmlkdWFsIGF1ZGlvIGRlY29kZSBmYWlsdXJlc1xuICAgICAgICB9XG4gICAgICB9KVxuICAgICkudGhlbigoKSA9PiB1bmRlZmluZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21FbCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vcXVhcnJ5X2JnbS5tcDMnKTtcbiAgICBlbC5sb29wID0gdHJ1ZTtcbiAgICBlbC52b2x1bWUgPSAwLjI4O1xuICAgIGVsLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICB0aGlzLmJnbUVsID0gZWw7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICBlbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGlmIChuYW1lID09PSAnY3JlYWsnKSB7XG4gICAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICAgIGlmIChub3cgLSB0aGlzLmxhc3RDcmVha01zIDwgNTUwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RDcmVha01zID0gbm93O1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2b2x1bWUpKTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3BcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbENvbmZpZywgV2luY2hUaWVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUkFWSVRZID0gOS44OyAvLyBtL3NeMiAoc3RhbmRhcmQgSFMgUGh5c2ljcylcbmV4cG9ydCBjb25zdCBNSU5fTElGVF9BQ0NFTCA9IDAuMDU7IC8vIG0vc14yXG5leHBvcnQgY29uc3QgSURFQUxfQUNDRUxfTUlOID0gMC4yNTtcbmV4cG9ydCBjb25zdCBJREVBTF9BQ0NFTF9NQVggPSAxLjI1O1xuXG5leHBvcnQgY29uc3QgV0lOQ0hfVElFUlM6IFdpbmNoVGllcltdID0gW1xuICB7XG4gICAgdGllcjogMCxcbiAgICBuYW1lOiAnQ2FzdCBJcm9uIFdpbmNoIE1rIEknLFxuICAgIHNob3J0TmFtZTogJ01rIEknLFxuICAgIG1heFRlbnNpb25OOiAxNjAwLFxuICAgIGNvc3Q6IDAsXG4gICAgZGVzY3JpcHRpb246ICdTdGFuZGFyZCBxdWFycnkgZHJ1bS4gUmF0ZWQgdXAgdG8gMSw2MDAgTiBjYWJsZSB0ZW5zaW9uLicsXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAxLFxuICAgIG5hbWU6ICdGb3JnZWQgU3RlZWwgV2luY2ggTWsgSUknLFxuICAgIHNob3J0TmFtZTogJ01rIElJJyxcbiAgICBtYXhUZW5zaW9uTjogMjYwMCxcbiAgICBjb3N0OiAxNTAsXG4gICAgZGVzY3JpcHRpb246ICdSZWluZm9yY2VkIHN0ZWVsIHRlZXRoIGFuZCBicmFpZGVkIGNhYmxlLiBSYXRlZCB0byAyLDYwMCBOLicsXG4gIH0sXG4gIHtcbiAgICB0aWVyOiAyLFxuICAgIG5hbWU6ICdDaHJvbWUtTW9seSBXaW5jaCBNayBJSUknLFxuICAgIHNob3J0TmFtZTogJ01rIElJSScsXG4gICAgbWF4VGVuc2lvbk46IDM4MDAsXG4gICAgY29zdDogMzIwLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaC10ZW5zaWxlIGFsbG95IGRydW0gZm9yIHN0ZWVwIHdldCBjbGlmZnMuIFJhdGVkIHRvIDMsODAwIE4uJyxcbiAgfSxcbiAge1xuICAgIHRpZXI6IDMsXG4gICAgbmFtZTogJ1RpdGFuaXVtIEFsbG95IFdpbmNoIE1rIElWJyxcbiAgICBzaG9ydE5hbWU6ICdNayBJVicsXG4gICAgbWF4VGVuc2lvbk46IDU1MDAsXG4gICAgY29zdDogNTUwLFxuICAgIGRlc2NyaXB0aW9uOiAnTWFzdGVyIHF1YXJyeSBob2lzdCBmb3IgbW9udW1lbnRhbCBvYmVsaXNrcy4gUmF0ZWQgdG8gNSw1MDAgTi4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdTdW5saXQgUmFtcCcsXG4gICAgc3VidGl0bGU6ICdEcnkgc2FuZHN0b25lIHRyYWNrIFx1MjAxNCBvdmVyY29tZSBncmF2aXR5ICYgZnJpY3Rpb24nLFxuICAgIHNsYWJNYXNzS2c6IDEyMCxcbiAgICBpbml0aWFsQW5nbGVEZWc6IDI1LFxuICAgIGFuZ2xlQWRqdXN0YWJsZTogZmFsc2UsXG4gICAgbWluQW5nbGVEZWc6IDI1LFxuICAgIG1heEFuZ2xlRGVnOiAyNSxcbiAgICBtdUxvd2VyOiAwLjI1LFxuICAgIG11VXBwZXI6IDAuMjUsXG4gICAgd2V0TG93ZXI6IGZhbHNlLFxuICAgIHdldFVwcGVyOiBmYWxzZSxcbiAgICBpbml0aWFsQ291bnRlcndlaWdodEtnOiA2MCxcbiAgICBtYXhTYWZlQWNjZWw6IDIuMixcbiAgICByZXdhcmRDcmVkaXRzOiAxMjAsXG4gICAgaGludDogJ0FkZCBjb3VudGVyd2VpZ2h0IHVudGlsIFRlbnNpb24gZXhjZWVkcyBtZyBzaW4gXHUwM0I4ICsgXHUwM0JDIG1nIGNvcyBcdTAzQjgsIGtlZXBpbmcgYWNjZWxlcmF0aW9uIHNtb290aCAodW5kZXIgMi4yIG0vc1x1MDBCMikuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdNb3JuaW5nIE1pc3QnLFxuICAgIHN1YnRpdGxlOiAnUmFpbi1zbGljayB0cmFjayBsb3dlcnMgXHUwM0JDIHRvIDAuMTAgXHUyMDE0IHdhdGNoIHJ1bmF3YXkgc2xpZGVzIScsXG4gICAgc2xhYk1hc3NLZzogMTYwLFxuICAgIGluaXRpYWxBbmdsZURlZzogMzAsXG4gICAgYW5nbGVBZGp1c3RhYmxlOiBmYWxzZSxcbiAgICBtaW5BbmdsZURlZzogMzAsXG4gICAgbWF4QW5nbGVEZWc6IDMwLFxuICAgIG11TG93ZXI6IDAuMSxcbiAgICBtdVVwcGVyOiAwLjEsXG4gICAgd2V0TG93ZXI6IHRydWUsXG4gICAgd2V0VXBwZXI6IHRydWUsXG4gICAgaW5pdGlhbENvdW50ZXJ3ZWlnaHRLZzogNzAsXG4gICAgbWF4U2FmZUFjY2VsOiAyLjIsXG4gICAgcmV3YXJkQ3JlZGl0czogMTYwLFxuICAgIGhpbnQ6ICdXZXQgdHJhY2tzIGN1dCBmcmljdGlvbiBzaGFycGx5LiBUb28gbGl0dGxlIGNvdW50ZXJ3ZWlnaHQgdHJpZ2dlcnMgYSBydW5hd2F5IHNsaWRlOyB0b28gbXVjaCBvdmVyc3BlZWRzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnSHlkcmF1bGljIFRydXNzJyxcbiAgICBzdWJ0aXRsZTogJ0FkanVzdGFibGUgaW5jbGluZSBcdTIwMTQgbG93ZXIgXHUwM0I4IG9yIHVwZ3JhZGUgeW91ciB3aW5jaCEnLFxuICAgIHNsYWJNYXNzS2c6IDIyMCxcbiAgICBpbml0aWFsQW5nbGVEZWc6IDQyLFxuICAgIGFuZ2xlQWRqdXN0YWJsZTogdHJ1ZSxcbiAgICBtaW5BbmdsZURlZzogMjAsXG4gICAgbWF4QW5nbGVEZWc6IDQ1LFxuICAgIG11TG93ZXI6IDAuMjgsXG4gICAgbXVVcHBlcjogMC4yOCxcbiAgICB3ZXRMb3dlcjogZmFsc2UsXG4gICAgd2V0VXBwZXI6IGZhbHNlLFxuICAgIGluaXRpYWxDb3VudGVyd2VpZ2h0S2c6IDE0MCxcbiAgICBtYXhTYWZlQWNjZWw6IDIuMixcbiAgICByZXdhcmRDcmVkaXRzOiAxOTAsXG4gICAgaGludDogJ1N0ZWVwIDQyXHUwMEIwIGRlbWFuZHMgaGlnaCB0ZW5zaW9uLiBMb3dlciB0aGUgc2xvcGUgYW5nbGUgXHUwM0I4IHRvIHJlZHVjZSBtZyBzaW4gXHUwM0I4LCBvciBidXkgdGhlIE1rIElJIFdpbmNoIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnTW9uc29vbiBMZWRnZScsXG4gICAgc3VidGl0bGU6ICdVcHBlciBoYWxmIGlzIHdldCAoXHUwM0JDIGRyb3BzIGZyb20gMC4zMCB0byAwLjA4IG1pZC1saWZ0KScsXG4gICAgc2xhYk1hc3NLZzogMjYwLFxuICAgIGluaXRpYWxBbmdsZURlZzogMzIsXG4gICAgYW5nbGVBZGp1c3RhYmxlOiBmYWxzZSxcbiAgICBtaW5BbmdsZURlZzogMzIsXG4gICAgbWF4QW5nbGVEZWc6IDMyLFxuICAgIG11TG93ZXI6IDAuMyxcbiAgICBtdVVwcGVyOiAwLjA4LFxuICAgIHdldExvd2VyOiBmYWxzZSxcbiAgICB3ZXRVcHBlcjogdHJ1ZSxcbiAgICBpbml0aWFsQ291bnRlcndlaWdodEtnOiAxODAsXG4gICAgbWF4U2FmZUFjY2VsOiAyLjIsXG4gICAgcmV3YXJkQ3JlZGl0czogMjQwLFxuICAgIGhpbnQ6ICdLZWVwIGFjY2VsZXJhdGlvbiBnZW50bGUgb24gdGhlIGRyeSBsb3dlciBoYWxmIHNvIHRoZSBzbGFiIGRvZXMgbm90IG92ZXJzcGVlZCB3aGVuIFx1MDNCQyBkcm9wcyBvbiB0aGUgd2V0IHVwcGVyIHRyYWNrIScsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBuYW1lOiAnSGlnaCBDbGlmZiBGYWNlJyxcbiAgICBzdWJ0aXRsZTogJ1N0ZWVwIDQwXHUwMEIwIHJhaW4tc2xpY2sgcXVhcnJ5IFx1MjAxNCBoZWF2eSBhbGxveSB3aW5jaCByZXF1aXJlZCcsXG4gICAgc2xhYk1hc3NLZzogMzQwLFxuICAgIGluaXRpYWxBbmdsZURlZzogNDAsXG4gICAgYW5nbGVBZGp1c3RhYmxlOiBmYWxzZSxcbiAgICBtaW5BbmdsZURlZzogNDAsXG4gICAgbWF4QW5nbGVEZWc6IDQwLFxuICAgIG11TG93ZXI6IDAuMTIsXG4gICAgbXVVcHBlcjogMC4xMixcbiAgICB3ZXRMb3dlcjogdHJ1ZSxcbiAgICB3ZXRVcHBlcjogdHJ1ZSxcbiAgICBpbml0aWFsQ291bnRlcndlaWdodEtnOiAyMjAsXG4gICAgbWF4U2FmZUFjY2VsOiAyLjEsXG4gICAgcmV3YXJkQ3JlZGl0czogMzAwLFxuICAgIGhpbnQ6ICdVcGdyYWRlIHRvIHRoZSBDaHJvbWUtTW9seSBNayBJSUkgV2luY2ggKDMsODAwIE4pIGluIHRoZSBXaW5jaCBTaG9wIHRvIHdpdGhzdGFuZCB0aGlzIHN0ZWVwIGhlYXZ5IGhhdWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIG5hbWU6ICdHcmFuZCBPYmVsaXNrJyxcbiAgICBzdWJ0aXRsZTogJ01vbnVtZW50YWwgNDYwIGtnIG1hcmJsZSBibG9jayBvbiBhbiBhZGp1c3RhYmxlIHdldC10b3AgcmFtcCcsXG4gICAgc2xhYk1hc3NLZzogNDYwLFxuICAgIGluaXRpYWxBbmdsZURlZzogNDQsXG4gICAgYW5nbGVBZGp1c3RhYmxlOiB0cnVlLFxuICAgIG1pbkFuZ2xlRGVnOiAyNixcbiAgICBtYXhBbmdsZURlZzogNDgsXG4gICAgbXVMb3dlcjogMC4yNCxcbiAgICBtdVVwcGVyOiAwLjA5LFxuICAgIHdldExvd2VyOiBmYWxzZSxcbiAgICB3ZXRVcHBlcjogdHJ1ZSxcbiAgICBpbml0aWFsQ291bnRlcndlaWdodEtnOiAzMTAsXG4gICAgbWF4U2FmZUFjY2VsOiAyLjEsXG4gICAgcmV3YXJkQ3JlZGl0czogNDUwLFxuICAgIGhpbnQ6ICdDb21iaW5lIHlvdXIgQWxsb3kgV2luY2ggdXBncmFkZSB3aXRoIGFuIG9wdGltYWwgc2xvcGUgYW5nbGUgXHUwM0I4IHNvIGJvdGggdGVuc2lvbiBhbmQgdXBwZXItdHJhY2sgc3BlZWQgc3RheSBzYWZlLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IExFVkVMUywgV0lOQ0hfVElFUlMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBGYmREaXNwbGF5TW9kZSwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2xpZmZzaWRlX3B1bGxleV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNyZWRpdHM6IDAsXG4gIHdpbmNoVGllcjogMCxcbiAgY3VycmVudExldmVsSW5kZXg6IDAsXG4gIGhpZ2hlc3RVbmxvY2tlZExldmVsOiAwLFxuICB0b3RhbENvbXBsZXRlZDogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxuICBmYmRNb2RlOiAndmFsdWVzJyxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZEZhbGxiYWNrKGtleTogc3RyaW5nKTogdW5rbm93biB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgcmV0dXJuIHJhdyA/IEpTT04ucGFyc2UocmF3KSA6IG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbUZhbGxiYWNrLmdldChrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IGVuY29kZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgZW5jb2RlZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbUZhbGxiYWNrLnNldChrZXksIGVuY29kZWQpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBtYXhMdmwgPSBMRVZFTFMubGVuZ3RoIC0gMTtcbiAgY29uc3QgbWF4VGllciA9IFdJTkNIX1RJRVJTLmxlbmd0aCAtIDE7XG4gIGNvbnN0IGNsYW1wSW50ID0gKHY6IHVua25vd24sIGxvOiBudW1iZXIsIGhpOiBudW1iZXIsIGZhbGxiYWNrOiBudW1iZXIpOiBudW1iZXIgPT4ge1xuICAgIGNvbnN0IG4gPSBOdW1iZXIodik7XG4gICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShuKSA/IE1hdGgubWF4KGxvLCBNYXRoLm1pbihoaSwgTWF0aC5yb3VuZChuKSkpIDogZmFsbGJhY2s7XG4gIH07XG4gIGNvbnN0IGZiZFJhdyA9IG9iai5mYmRNb2RlO1xuICBjb25zdCBmYmRNb2RlOiBGYmREaXNwbGF5TW9kZSA9XG4gICAgZmJkUmF3ID09PSAndmFsdWVzJyB8fCBmYmRSYXcgPT09ICdzeW1ib2xzJyB8fCBmYmRSYXcgPT09ICdvZmYnXG4gICAgICA/IGZiZFJhd1xuICAgICAgOiBERUZBVUxUX1NBVkUuZmJkTW9kZTtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3JlZGl0czogY2xhbXBJbnQob2JqLmNyZWRpdHMsIDAsIDk5OTk5OSwgREVGQVVMVF9TQVZFLmNyZWRpdHMpLFxuICAgIHdpbmNoVGllcjogY2xhbXBJbnQob2JqLndpbmNoVGllciwgMCwgbWF4VGllciwgREVGQVVMVF9TQVZFLndpbmNoVGllciksXG4gICAgY3VycmVudExldmVsSW5kZXg6IGNsYW1wSW50KG9iai5jdXJyZW50TGV2ZWxJbmRleCwgMCwgbWF4THZsLCBERUZBVUxUX1NBVkUuY3VycmVudExldmVsSW5kZXgpLFxuICAgIGhpZ2hlc3RVbmxvY2tlZExldmVsOiBjbGFtcEludChvYmouaGlnaGVzdFVubG9ja2VkTGV2ZWwsIDAsIG1heEx2bCwgREVGQVVMVF9TQVZFLmhpZ2hlc3RVbmxvY2tlZExldmVsKSxcbiAgICB0b3RhbENvbXBsZXRlZDogY2xhbXBJbnQob2JqLnRvdGFsQ29tcGxldGVkLCAwLCA5OTk5LCBERUZBVUxUX1NBVkUudG90YWxDb21wbGV0ZWQpLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gICAgZmJkTW9kZSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgc2FmZWx5XG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUocmVhZEZhbGxiYWNrKFNBVkVfS0VZKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBkYXRhKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVGYWxsYmFjayhTQVZFX0tFWSwgZGF0YSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUocHJvdmlkZXI6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1NBVkVfS0VZXTogcHJvdmlkZXIoKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IElERUFMX0FDQ0VMX01BWCwgSURFQUxfQUNDRUxfTUlOLCBMRVZFTFMsIFdJTkNIX1RJRVJTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IGNvbXB1dGVQaHlzaWNzIH0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQgeyBGYmREaXNwbGF5TW9kZSwgTGV2ZWxDb25maWcsIFBoeXNpY3NTbmFwc2hvdCwgU2ltUGhhc2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvblN0YXRlQ2hhbmdlOiAoKSA9PiB2b2lkO1xuICBvbkZyYW1lU3luYz86ICgpID0+IHZvaWQ7XG4gIG9uU3RhbGxNZXNzYWdlOiAobXNnOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uT3V0Y29tZTogKFxuICAgIG91dGNvbWU6ICdzdWNjZXNzJyB8ICdzbmFwcGVkJyB8ICdydW5hd2F5X2Rvd24nIHwgJ3J1bmF3YXlfdXAnLFxuICAgIHNuYXA6IFBoeXNpY3NTbmFwc2hvdCxcbiAgICBjcmVkaXRzRWFybmVkOiBudW1iZXIsXG4gICAgcHJlY2lzaW9uQm9udXM6IG51bWJlclxuICApID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsZW46IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgcmFtcEJvdHRvbVg6IG51bWJlcjtcbiAgcmFtcEJvdHRvbVk6IG51bWJlcjtcbiAgcmFtcFRvcFg6IG51bWJlcjtcbiAgcmFtcFRvcFk6IG51bWJlcjtcbiAgcmFtcExlblB4OiBudW1iZXI7XG4gIGNsaWZmUmlnaHRYOiBudW1iZXI7XG4gIHB1bGxleVg6IG51bWJlcjtcbiAgcHVsbGV5WTogbnVtYmVyO1xuICBwdWxsZXlSYWRpdXM6IG51bWJlcjtcbiAgc2hhZnRCb3R0b21ZOiBudW1iZXI7XG4gIHNjYWxlRmFjdG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBRdWFycnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogU2NlbmVDYWxsYmFja3M7XG5cbiAgLy8gUGVyc2lzdGVudCBzdGF0ZSBzeW5jZWQgZnJvbSBtYWluXG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHdpbmNoVGllciA9IDA7XG4gIHB1YmxpYyBjb3VudGVyd2VpZ2h0S2cgPSA2MDtcbiAgcHVibGljIGFuZ2xlRGVnID0gMjU7XG4gIHB1YmxpYyBmYmRNb2RlOiBGYmREaXNwbGF5TW9kZSA9ICd2YWx1ZXMnO1xuICBwdWJsaWMgcGhhc2U6IFNpbVBoYXNlID0gJ3JlYWR5JztcblxuICAvLyBTaW11bGF0aW9uIGtpbmVtYXRpY3MgYWxvbmcgaW5jbGluZTogcyBpbiBbMCwgMV0gd2hlcmUgMC4yNCA9IHN0YXJ0LCAwLjkxID0gdG9wIHBsYXRmb3JtXG4gIHByaXZhdGUgc2xhYlMgPSAwLjI0O1xuICBwcml2YXRlIHNsYWJWZWxNcyA9IDA7IC8vIG0vcyBhbG9uZyBpbmNsaW5lXG4gIHByaXZhdGUgcmVhZG9ubHkgdHJhY2tNZXRlcnMgPSAxNDsgLy8gcGh5c2ljYWwgbGVuZ3RoIG9mIGluY2xpbmUgcmFtcCBpbiBtZXRlcnNcbiAgcHJpdmF0ZSBidWNrZXREcm9wUmF0aW8gPSAwLjIyOyAvLyAwID0gaGlnaCBuZWFyIHB1bGxleSwgMSA9IGJvdHRvbSBvZiBzaGFmdFxuICBwcml2YXRlIHB1bGxleUFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBzdGFsbFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBvdXRjb21lVGltZXIgPSAwO1xuICBwcml2YXRlIG91dGNvbWVEaXNwYXRjaGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG5cbiAgLy8gRnJlZS1mYWxsIHR1bWJsZSBzdGF0ZSBmb3IgcnVuYXdheSBzbGlkZXMgb3Igb3ZlcnNwZWVkIGNyYXNoZXNcbiAgcHJpdmF0ZSBmcmVlQm9keUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGZyZWVYID0gMDtcbiAgcHJpdmF0ZSBmcmVlWSA9IDA7XG4gIHByaXZhdGUgZnJlZVZ4ID0gMDtcbiAgcHJpdmF0ZSBmcmVlVnkgPSAwO1xuICBwcml2YXRlIGZyZWVSb3QgPSAwO1xuICBwcml2YXRlIGZyZWVBbmdWZWwgPSAwO1xuXG4gIC8vIFNuYXBwZWQgY291bnRlcndlaWdodCBmcmVlLWZhbGxcbiAgcHJpdmF0ZSBidWNrZXRGcmVlQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgYnVja2V0RnJlZVkgPSAwO1xuICBwcml2YXRlIGJ1Y2tldEZyZWVWeSA9IDA7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjbGlmZkltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNsaWZmVGV4S2V5ID0gJ2NsaWZmX3BvbHlfY2FudmFzJztcbiAgcHJpdmF0ZSB3b3JsZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYWJsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmYmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSB3aW5jaFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbmdpbmVlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwdWxsZXlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2xhYlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidWNrZXRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBmYmRMYWJlbHM6IFJlY29yZDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IHt9O1xuICBwcml2YXRlIGFuZ2xlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3ZXRab25lTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJhaW5Ecm9wczogUmFpbkRyb3BbXSA9IFtdO1xuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgcmVzaXplQm91bmQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1F1YXJyeVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IGF1ZGlvPzogQXVkaW9NYW5hZ2VyOyBjYWxsYmFja3M/OiBTY2VuZUNhbGxiYWNrcyB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICBpZiAoZGF0YT8uY2FsbGJhY2tzKSB0aGlzLmNhbGxiYWNrcyA9IGRhdGEuY2FsbGJhY2tzO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICB0aGlzLnBoYXNlID0gJ3JlYWR5JztcbiAgICB0aGlzLmZyZWVCb2R5QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5idWNrZXRGcmVlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5vdXRjb21lRGlzcGF0Y2hlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdxdWFycnlfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3F1YXJyeV9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhbmRzdG9uZV90ZXgnLCAnYXNzZXRzL3RleHR1cmVzL3NhbmRzdG9uZV9jbGlmZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcmJsZV9zbGFiJywgJ2Fzc2V0cy9zcHJpdGVzL21hcmJsZV9zbGFiLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY291bnRlcndlaWdodF9idWNrZXQnLCAnYXNzZXRzL3Nwcml0ZXMvY291bnRlcndlaWdodF9idWNrZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwdWxsZXlfd2hlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvcHVsbGV5X3doZWVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2luY2hfaG91c2UnLCAnYXNzZXRzL3Nwcml0ZXMvd2luY2hfaG91c2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmdpbmVlcicsICdhc3NldHMvc3ByaXRlcy9lbmdpbmVlci5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdxdWFycnlfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gVGV4dHVyZWQgc2FuZHN0b25lIGNsaWZmIGNyb3NzLXNlY3Rpb24gcmVuZGVyZWQgaW50byBhIENhbnZhc1RleHR1cmUgc28gdGhlIGJsdWUgc2t5ICYgY2FueW9uIHNob3cgY2xlYW5seSBiZWhpbmQgaXRcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKHRoaXMuY2xpZmZUZXhLZXkpKSB7XG4gICAgICB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyhcbiAgICAgICAgdGhpcy5jbGlmZlRleEtleSxcbiAgICAgICAgTWF0aC5tYXgoMzIwLCB0aGlzLnNjYWxlLndpZHRoKSxcbiAgICAgICAgTWF0aC5tYXgoMzAwLCB0aGlzLnNjYWxlLmhlaWdodClcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuY2xpZmZJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRoaXMuY2xpZmZUZXhLZXkpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIFdvcmxkIGFyY2hpdGVjdHVyYWwgZHJhZnRpbmcgbGluZXMsIHN0ZWVsIHRyYWNrcywgdHJ1c3MgJiBjbGlmZiBmcmFtaW5nXG4gICAgdGhpcy53b3JsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBNYWNoaW5lcnkgJiBjaGFyYWN0ZXJzXG4gICAgdGhpcy53aW5jaFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3aW5jaF9ob3VzZScpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZW5naW5lZXInKS5zZXRPcmlnaW4oMC41LCAwLjk2KS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmNhYmxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnB1bGxleVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwdWxsZXlfd2hlZWwnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuc2xhYlNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtYXJibGVfc2xhYicpLnNldE9yaWdpbigwLjQ2LCAwLjg4KS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmJ1Y2tldFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb3VudGVyd2VpZ2h0X2J1Y2tldCcpLnNldE9yaWdpbigwLjUsIDAuNDIpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gRWZmZWN0cyAmIEZCRCB2ZWN0b3IgbGF5ZXJcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICB0aGlzLmZiZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gUmV1c2FibGUgY3Jpc3AgRkJEIHRleHQgbGFiZWxzXG4gICAgY29uc3QgbGFiZWxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y1ZWFkNicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI2LCAxOSwgMTQsIDAuODYpJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgIH07XG5cbiAgICBjb25zdCBrZXlzID0gWydtZycsICdtZ1NpbicsICdOJywgJ2YnLCAnVCcsICdNY2cnLCAnVGInXTtcbiAgICB0aGlzLmZiZExhYmVscyA9IHt9O1xuICAgIGZvciAoY29uc3QgayBvZiBrZXlzKSB7XG4gICAgICB0aGlzLmZiZExhYmVsc1trXSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCBsYWJlbFN0eWxlKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLmFuZ2xlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MDNCOCA9IDI1XHUwMEIwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZjOTZiJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNiwgMTksIDE0LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTEpO1xuXG4gICAgdGhpcy53ZXRab25lTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1dFVCBUUkFDSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzliZTJmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTgsIDQyLCA1OCwgMC44NiknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDExKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gSW5pdGlhbGl6ZSByYWluIGRyb3BzIGZvciB3ZXQgdHJhY2tzXG4gICAgdGhpcy5pbml0UmFpbkRyb3BzKCk7XG5cbiAgICAvLyBMb2FkIGluaXRpYWwgbGV2ZWwgZ2VvbWV0cnlcbiAgICB0aGlzLmFwcGx5TGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0cnVlKTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHNodXRkb3duIGNsZWFudXBcbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgICAgdGhpcy5yZWRyYXdTdGF0aWNXb3JsZCgpO1xuICAgICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICAgIH07XG4gICAgaWYgKCF0aGlzLnJlc2l6ZUJvdW5kKSB7XG4gICAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLnJlc2l6ZUJvdW5kID0gdHJ1ZTtcbiAgICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgICB0aGlzLnJlc2l6ZUJvdW5kID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLnJlZHJhd1N0YXRpY1dvcmxkKCk7XG4gICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbENvbmZpZyB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdIHx8IExFVkVMU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNYXhUZW5zaW9uTigpOiBudW1iZXIge1xuICAgIHJldHVybiAoV0lOQ0hfVElFUlNbdGhpcy53aW5jaFRpZXJdIHx8IFdJTkNIX1RJRVJTWzBdKS5tYXhUZW5zaW9uTjtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVNdSgpOiBudW1iZXIge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgcmV0dXJuIHRoaXMuc2xhYlMgPj0gMC41MiA/IGx2bC5tdVVwcGVyIDogbHZsLm11TG93ZXI7XG4gIH1cblxuICBwdWJsaWMgZ2V0UGh5c2ljc1NuYXBzaG90KCk6IFBoeXNpY3NTbmFwc2hvdCB7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICByZXR1cm4gY29tcHV0ZVBoeXNpY3MoXG4gICAgICBsdmwuc2xhYk1hc3NLZyxcbiAgICAgIHRoaXMuY291bnRlcndlaWdodEtnLFxuICAgICAgdGhpcy5hbmdsZURlZyxcbiAgICAgIHRoaXMuZ2V0QWN0aXZlTXUoKSxcbiAgICAgIHRoaXMuZ2V0TWF4VGVuc2lvbk4oKSxcbiAgICAgIGx2bC5tYXhTYWZlQWNjZWxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGdldFNsYWJTY3JlZW5Qb3MoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBpZiAodGhpcy5zbGFiU3ByaXRlKSB7XG4gICAgICByZXR1cm4geyB4OiBNYXRoLnJvdW5kKHRoaXMuc2xhYlNwcml0ZS54KSwgeTogTWF0aC5yb3VuZCh0aGlzLnNsYWJTcHJpdGUueSkgfTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogMCwgeTogMCB9O1xuICB9XG5cbiAgcHVibGljIGFwcGx5TGV2ZWwoaW5kZXg6IG51bWJlciwgcmVzZXRQYXJhbXMgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBpZiAocmVzZXRQYXJhbXMpIHtcbiAgICAgIHRoaXMuYW5nbGVEZWcgPSBsdmwuaW5pdGlhbEFuZ2xlRGVnO1xuICAgICAgdGhpcy5jb3VudGVyd2VpZ2h0S2cgPSBsdmwuaW5pdGlhbENvdW50ZXJ3ZWlnaHRLZztcbiAgICB9XG4gICAgdGhpcy5yZXNldEF0dGVtcHQoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEF0dGVtcHQoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdyZWFkeSc7XG4gICAgdGhpcy5zbGFiUyA9IDAuMjQ7XG4gICAgdGhpcy5zbGFiVmVsTXMgPSAwO1xuICAgIHRoaXMuYnVja2V0RHJvcFJhdGlvID0gMC4yMjtcbiAgICB0aGlzLnN0YWxsVGltZXIgPSAwO1xuICAgIHRoaXMub3V0Y29tZVRpbWVyID0gMDtcbiAgICB0aGlzLm91dGNvbWVEaXNwYXRjaGVkID0gZmFsc2U7XG4gICAgdGhpcy5mcmVlQm9keUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnVja2V0RnJlZUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgaWYgKHRoaXMubGF5b3V0KSB7XG4gICAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICAgIHRoaXMucmVkcmF3U3RhdGljV29ybGQoKTtcbiAgICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRDb3VudGVyd2VpZ2h0KGtnOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3JlYWR5JyAmJiB0aGlzLnBoYXNlICE9PSAnc3RhbGxlZCcpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3N0YWxsZWQnKSB0aGlzLnBoYXNlID0gJ3JlYWR5JztcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDYwMCwgTWF0aC5yb3VuZChrZykpKTtcbiAgICBpZiAoY2xhbXBlZCAhPT0gdGhpcy5jb3VudGVyd2VpZ2h0S2cpIHtcbiAgICAgIHRoaXMuY291bnRlcndlaWdodEtnID0gY2xhbXBlZDtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3JhdGNoZXQnLCAwLjQ1KTtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFBoeXNpY3NTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAudGVuc2lvbk4gPiB0aGlzLmdldE1heFRlbnNpb25OKCkgKiAwLjg1KSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NyZWFrJywgMC40NSk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNWaXN1YWxzKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRBbmdsZShkZWc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgaWYgKCFsdmwuYW5nbGVBZGp1c3RhYmxlKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdyZWFkeScgJiYgdGhpcy5waGFzZSAhPT0gJ3N0YWxsZWQnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzdGFsbGVkJykgdGhpcy5waGFzZSA9ICdyZWFkeSc7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KGx2bC5taW5BbmdsZURlZywgTWF0aC5taW4obHZsLm1heEFuZ2xlRGVnLCBNYXRoLnJvdW5kKGRlZykpKTtcbiAgICBpZiAoY2xhbXBlZCAhPT0gdGhpcy5hbmdsZURlZykge1xuICAgICAgdGhpcy5hbmdsZURlZyA9IGNsYW1wZWQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdyYXRjaGV0JywgMC40KTtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dCgpO1xuICAgICAgdGhpcy5yZWRyYXdTdGF0aWNXb3JsZCgpO1xuICAgICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0RmJkTW9kZShtb2RlOiBGYmREaXNwbGF5TW9kZSk6IHZvaWQge1xuICAgIHRoaXMuZmJkTW9kZSA9IG1vZGU7XG4gICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHJlbGVhc2VCcmFrZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3JlYWR5JyAmJiB0aGlzLnBoYXNlICE9PSAnc3RhbGxlZCcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdicmFrZV9yZWxlYXNlJywgMC43NSk7XG4gICAgdGhpcy5zdGFsbFRpbWVyID0gMDtcbiAgICB0aGlzLm91dGNvbWVUaW1lciA9IDA7XG4gICAgdGhpcy5vdXRjb21lRGlzcGF0Y2hlZCA9IGZhbHNlO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0UGh5c2ljc1NuYXBzaG90KCk7XG4gICAgaWYgKHNuYXAuZXhjZWVkc1dpbmNoKSB7XG4gICAgICB0aGlzLnRyaWdnZXJDYWJsZVNuYXAoc25hcCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXAubW90aW9uSW50ZW50ID09PSAnc3RhdGljJykge1xuICAgICAgdGhpcy5waGFzZSA9ICdzdGFsbGVkJztcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDIpO1xuICAgICAgY29uc3QgbmVlZGVkS2cgPSBNYXRoLmNlaWwoXG4gICAgICAgIChzbmFwLmdyYXZpdHlQYXJhbGxlbE4gKyBzbmFwLm1heEZyaWN0aW9uTikgLyBzbmFwLmdcbiAgICAgICk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGFsbE1lc3NhZ2UoXG4gICAgICAgIGBTdGF0aWMgZnJpY3Rpb24gaG9sZHMgdGhlIHNsYWIhIEFkZCBjb3VudGVyd2VpZ2h0IGFib3ZlIH4ke25lZWRlZEtnfSBrZyB0byBiZWdpbiBsaWZ0aW5nLmBcbiAgICAgICk7XG4gICAgICB0aGlzLmNhbGxiYWNrcz8ub25TdGF0ZUNoYW5nZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzbmFwLm1vdGlvbkludGVudCA9PT0gJ2Rvd25oaWxsJykge1xuICAgICAgdGhpcy5waGFzZSA9ICdydW5hd2F5X2Rvd24nO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY3JlYWsnLCAwLjY1KTtcbiAgICB9IGVsc2UgaWYgKHNuYXAub3ZlcnNwZWVkKSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ3J1bmF3YXlfdXAnO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY3JlYWsnLCAwLjY1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waGFzZSA9ICdsaWZ0aW5nJztcbiAgICB9XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckNhYmxlU25hcChzbmFwOiBQaHlzaWNzU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ3NuYXBwZWQnO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NuYXAnLCAwLjkpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDgpO1xuXG4gICAgLy8gRW1pdCBtZXRhbGxpYyBzcGFya3MgYXQgdGhlIHB1bGxleSAmIHdpbmNoXG4gICAgaWYgKHRoaXMubGF5b3V0KSB7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMubGF5b3V0LnB1bGxleVgsIHRoaXMubGF5b3V0LnB1bGxleVksIDIyLCAweGZmY2M0NCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMubGF5b3V0LnJhbXBUb3BYIC0gMjQsIHRoaXMubGF5b3V0LnJhbXBUb3BZIC0gMjIsIDE0LCAweGZmNzczMyk7XG4gICAgfVxuXG4gICAgLy8gQ291bnRlcndlaWdodCBwbHVtbWV0c1xuICAgIHRoaXMuYnVja2V0RnJlZUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5idWNrZXRGcmVlWSA9IHRoaXMuYnVja2V0U3ByaXRlLnk7XG4gICAgdGhpcy5idWNrZXRGcmVlVnkgPSA2MDtcblxuICAgIC8vIFNsYWIgc2xpZGVzIGRvd24gd2l0aG91dCB0ZW5zaW9uXG4gICAgdGhpcy5zbGFiVmVsTXMgPSAtTWF0aC5tYXgoMC42LCBNYXRoLmFicyhzbmFwLmFjY2VsTXMyKSk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdFNlYykpO1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIHRoaXMudXBkYXRlUmFpbihkdCk7XG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRQaHlzaWNzU25hcHNob3QoKTtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc3RhbGxlZCcpIHtcbiAgICAgIHRoaXMuc3RhbGxUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0YWxsVGltZXIgPiAxLjgpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdyZWFkeSc7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnbGlmdGluZycgfHwgdGhpcy5waGFzZSA9PT0gJ3J1bmF3YXlfdXAnKSB7XG4gICAgICAvLyBDaGVjayBtaWQtbGlmdCB0ZW5zaW9uIGxpbWl0IG9yIHdldC16b25lIG92ZXJzcGVlZFxuICAgICAgaWYgKHNuYXAuZXhjZWVkc1dpbmNoKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNhYmxlU25hcChzbmFwKTtcbiAgICAgICAgdGhpcy5zeW5jVmlzdWFscygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xpZnRpbmcnICYmIHNuYXAuYWNjZWxNczIgPiBsdmwubWF4U2FmZUFjY2VsICsgMC4xNSkge1xuICAgICAgICB0aGlzLnBoYXNlID0gJ3J1bmF3YXlfdXAnO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjcmVhaycsIDAuNyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGFjY2VsID0gTWF0aC5tYXgoMC4yLCBzbmFwLmFjY2VsTXMyKTtcbiAgICAgIHRoaXMuc2xhYlZlbE1zICs9IGFjY2VsICogZHQ7XG4gICAgICAvLyBCcmlzayB2aXN1YWwgcGFjZSBzbyBjb250cm9sbGVkIGxpZnRzIHRha2UgfjIuNS0zLjVzXG4gICAgICBjb25zdCBkcyA9ICh0aGlzLnNsYWJWZWxNcyAqIGR0ICogMi41NSkgLyB0aGlzLnRyYWNrTWV0ZXJzO1xuICAgICAgdGhpcy5zbGFiUyArPSBkcztcbiAgICAgIHRoaXMuYnVja2V0RHJvcFJhdGlvID0gTWF0aC5taW4oMC45NSwgdGhpcy5idWNrZXREcm9wUmF0aW8gKyBkcyAqIDAuOSk7XG4gICAgICB0aGlzLnB1bGxleUFuZ2xlICs9IGRzICogMjI7XG5cbiAgICAgIC8vIFN1YnRsZSB0cmFjayB3aGVlbCBkdXN0XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMzUgJiYgdGhpcy5zbGFiU3ByaXRlKSB7XG4gICAgICAgIHRoaXMuc3Bhd25EdXN0KHRoaXMuc2xhYlNwcml0ZS54LCB0aGlzLnNsYWJTcHJpdGUueSArIDQsIDEpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zbGFiUyA+PSAwLjkxKSB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncnVuYXdheV91cCcgfHwgdGhpcy5zbGFiVmVsTXMgPiA3LjYpIHtcbiAgICAgICAgICAvLyBPdmVyc3BlZWQgbGF1bmNoIG9mZiB0aGUgdG9wIGNyZXN0IVxuICAgICAgICAgIHRoaXMucGhhc2UgPSAncnVuYXdheV91cCc7XG4gICAgICAgICAgaWYgKCF0aGlzLmZyZWVCb2R5QWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLmxhdW5jaFNsYWJGcmVlQm9keSh0cnVlKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NyYXNoJywgMC44NSk7XG4gICAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDEpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBDb250cm9sbGVkIExpZnQgU3VjY2VzcyFcbiAgICAgICAgICB0aGlzLnNsYWJTID0gMC45MTtcbiAgICAgICAgICB0aGlzLnNsYWJWZWxNcyA9IDA7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdzdWNjZXNzJztcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdiZWxsJywgMC45KTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuc2xhYlNwcml0ZS54LCB0aGlzLnNsYWJTcHJpdGUueSAtIDMwLCAyNiwgMHhmNmM5NmIpO1xuICAgICAgICAgIGNvbnN0IHByZWNpc2lvbkJvbnVzID1cbiAgICAgICAgICAgIHNuYXAuYWNjZWxNczIgPj0gSURFQUxfQUNDRUxfTUlOICYmIHNuYXAuYWNjZWxNczIgPD0gSURFQUxfQUNDRUxfTUFYXG4gICAgICAgICAgICAgID8gNDBcbiAgICAgICAgICAgICAgOiAwO1xuICAgICAgICAgIGlmICghdGhpcy5vdXRjb21lRGlzcGF0Y2hlZCkge1xuICAgICAgICAgICAgdGhpcy5vdXRjb21lRGlzcGF0Y2hlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25PdXRjb21lKFxuICAgICAgICAgICAgICAnc3VjY2VzcycsXG4gICAgICAgICAgICAgIHNuYXAsXG4gICAgICAgICAgICAgIGx2bC5yZXdhcmRDcmVkaXRzLFxuICAgICAgICAgICAgICBwcmVjaXNpb25Cb251c1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3J1bmF3YXlfZG93bicgfHwgdGhpcy5waGFzZSA9PT0gJ3NuYXBwZWQnKSB7XG4gICAgICBpZiAoIXRoaXMuZnJlZUJvZHlBY3RpdmUpIHtcbiAgICAgICAgY29uc3QgYW5nbGVSYWQgPSAodGhpcy5hbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgICBjb25zdCBhY2NlbCA9XG4gICAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3NuYXBwZWQnXG4gICAgICAgICAgICA/IC1zbmFwLmcgKiBNYXRoLm1heCgwLjIsIE1hdGguc2luKGFuZ2xlUmFkKSAtIHRoaXMuZ2V0QWN0aXZlTXUoKSAqIE1hdGguY29zKGFuZ2xlUmFkKSlcbiAgICAgICAgICAgIDogTWF0aC5taW4oLTAuNCwgc25hcC5hY2NlbE1zMik7XG4gICAgICAgIHRoaXMuc2xhYlZlbE1zICs9IGFjY2VsICogZHQ7XG4gICAgICAgIGNvbnN0IGRzID0gKHRoaXMuc2xhYlZlbE1zICogZHQgKiAyLjIpIC8gdGhpcy50cmFja01ldGVycztcbiAgICAgICAgdGhpcy5zbGFiUyArPSBkcztcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdydW5hd2F5X2Rvd24nKSB7XG4gICAgICAgICAgdGhpcy5idWNrZXREcm9wUmF0aW8gPSBNYXRoLm1heCgwLjA2LCB0aGlzLmJ1Y2tldERyb3BSYXRpbyArIGRzICogMC45KTtcbiAgICAgICAgICB0aGlzLnB1bGxleUFuZ2xlICs9IGRzICogMjI7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjQ1ICYmIHRoaXMuc2xhYlNwcml0ZSkge1xuICAgICAgICAgIHRoaXMuc3Bhd25EdXN0KHRoaXMuc2xhYlNwcml0ZS54LCB0aGlzLnNsYWJTcHJpdGUueSArIDQsIDIpO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNsYWJTIDw9IC0wLjAyKSB7XG4gICAgICAgICAgdGhpcy5sYXVuY2hTbGFiRnJlZUJvZHkoZmFsc2UpO1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2NyYXNoJywgMC44NSk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmcmVlLWZhbGxpbmcgdHVtYmxpbmcgbWFyYmxlIHNsYWJcbiAgICBpZiAodGhpcy5mcmVlQm9keUFjdGl2ZSkge1xuICAgICAgdGhpcy5mcmVlVnkgKz0gOTIwICogZHQ7XG4gICAgICB0aGlzLmZyZWVYICs9IHRoaXMuZnJlZVZ4ICogZHQ7XG4gICAgICB0aGlzLmZyZWVZICs9IHRoaXMuZnJlZVZ5ICogZHQ7XG4gICAgICB0aGlzLmZyZWVSb3QgKz0gdGhpcy5mcmVlQW5nVmVsICogZHQ7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNSkge1xuICAgICAgICB0aGlzLnNwYXduRHVzdCh0aGlzLmZyZWVYLCB0aGlzLmZyZWVZLCAxKTtcbiAgICAgIH1cbiAgICAgIHRoaXMub3V0Y29tZVRpbWVyICs9IGR0O1xuICAgICAgaWYgKCF0aGlzLm91dGNvbWVEaXNwYXRjaGVkICYmIHRoaXMub3V0Y29tZVRpbWVyID49IDEuMSkge1xuICAgICAgICB0aGlzLm91dGNvbWVEaXNwYXRjaGVkID0gdHJ1ZTtcbiAgICAgICAgY29uc3Qgb3V0VHlwZSA9XG4gICAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3NuYXBwZWQnXG4gICAgICAgICAgICA/ICdzbmFwcGVkJ1xuICAgICAgICAgICAgOiB0aGlzLnBoYXNlID09PSAncnVuYXdheV91cCdcbiAgICAgICAgICAgICAgPyAncnVuYXdheV91cCdcbiAgICAgICAgICAgICAgOiAncnVuYXdheV9kb3duJztcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uT3V0Y29tZShvdXRUeXBlLCBzbmFwLCAwLCAwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc25hcHBlZCBjb3VudGVyd2VpZ2h0IHBsdW1tZXRcbiAgICBpZiAodGhpcy5idWNrZXRGcmVlQWN0aXZlKSB7XG4gICAgICB0aGlzLmJ1Y2tldEZyZWVWeSArPSA5ODAgKiBkdDtcbiAgICAgIHRoaXMuYnVja2V0RnJlZVkgKz0gdGhpcy5idWNrZXRGcmVlVnkgKiBkdDtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNWaXN1YWxzKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uRnJhbWVTeW5jPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF1bmNoU2xhYkZyZWVCb2R5KHVwaGlsbENyYXNoOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5mcmVlQm9keUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5mcmVlWCA9IHRoaXMuc2xhYlNwcml0ZS54O1xuICAgIHRoaXMuZnJlZVkgPSB0aGlzLnNsYWJTcHJpdGUueTtcbiAgICBjb25zdCByYWQgPSAodGhpcy5hbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuICAgIGlmICh1cGhpbGxDcmFzaCkge1xuICAgICAgdGhpcy5mcmVlVnggPSBNYXRoLmNvcyhyYWQpICogMjgwO1xuICAgICAgdGhpcy5mcmVlVnkgPSAtTWF0aC5zaW4ocmFkKSAqIDI0MCAtIDkwO1xuICAgICAgdGhpcy5mcmVlQW5nVmVsID0gMy4yO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmZyZWVYLCB0aGlzLmZyZWVZLCAyMCwgMHhmZmFhNDQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZyZWVWeCA9IC1NYXRoLmNvcyhyYWQpICogMjMwIC0gNjA7XG4gICAgICB0aGlzLmZyZWVWeSA9IE1hdGguc2luKHJhZCkgKiAxNDAgLSAzMDtcbiAgICAgIHRoaXMuZnJlZUFuZ1ZlbCA9IC0zLjY7XG4gICAgICB0aGlzLnNwYXduRHVzdCh0aGlzLmZyZWVYLCB0aGlzLmZyZWVZLCAxNik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UmFpbkRyb3BzKCk6IHZvaWQge1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgbGVuOiA4ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICBzcGVlZDogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVSYWluKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGlmICghbHZsLndldExvd2VyICYmICFsdmwud2V0VXBwZXIpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yYWluRHJvcHMpIHtcbiAgICAgIHIueSArPSByLnNwZWVkICogZHQ7XG4gICAgICByLnggLT0gci5zcGVlZCAqIDAuMTggKiBkdDtcbiAgICAgIGlmIChyLnkgPiAxKSB7XG4gICAgICAgIHIueSA9IDA7XG4gICAgICAgIHIueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAoci54IDwgMCkgci54ID0gMTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRHVzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICAgIHZ5OiAtMjAgLSBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiAweGQ5YjM4MixcbiAgICAgICAgZ3Jhdml0eTogOTAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMjEwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkIC0gNjAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGdyYXZpdHk6IDM4MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IHAuZ3Jhdml0eSAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIHRoaXMuc2NhbGUud2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgzMDAsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFNhZmUgdmVydGljYWwgcGxheWZpZWxkIGFjY291bnRpbmcgZm9yIHRvcCBIVUQgJiBib3R0b20gZGVja1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDYwID8gNTQgOiA3NjtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaCA8IDQ2MCA/IDg2IDogMTEyO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuXG4gICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCk7XG4gICAgY29uc3QgYW5nbGVSYWQgPSAodGhpcy5hbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwO1xuXG4gICAgLy8gQW5jaG9yIHJhbXAgdG9wIGNyZXN0IGF0IH42MyUgd2lkdGgsIGFuZCBleHRlbmQgcmFtcCBkb3duLWxlZnQgYnkgYW5nbGVEZWdcbiAgICBjb25zdCBjbGlmZlJpZ2h0WCA9IE1hdGgucm91bmQodyAqIDAuNzcpO1xuICAgIGNvbnN0IHJhbXBUb3BYID0gTWF0aC5yb3VuZCh3ICogMC41OCk7XG4gICAgY29uc3QgbWF4SG9yaXogPSBNYXRoLnJvdW5kKHcgKiAwLjQ0KTtcbiAgICBjb25zdCBtYXhWZXJ0ID0gTWF0aC5yb3VuZChwbGF5SCAqIDAuNzQpO1xuXG4gICAgLy8gQ2hvb3NlIHJhbXAgbGVuZ3RoIHNvIGl0IGZpdHMgY29tZm9ydGFibHkgYm90aCBob3Jpem9udGFsbHkgYW5kIHZlcnRpY2FsbHlcbiAgICBjb25zdCBsZW5CeUggPSBtYXhIb3JpeiAvIE1hdGgubWF4KDAuMjUsIE1hdGguY29zKGFuZ2xlUmFkKSk7XG4gICAgY29uc3QgbGVuQnlWID0gbWF4VmVydCAvIE1hdGgubWF4KDAuMjUsIE1hdGguc2luKGFuZ2xlUmFkKSk7XG4gICAgY29uc3QgcmFtcExlblB4ID0gTWF0aC5taW4obGVuQnlILCBsZW5CeVYsIHcgKiAwLjUyKTtcblxuICAgIGNvbnN0IHJhbXBCb3R0b21ZID0gTWF0aC5yb3VuZChoIC0gYm90dG9tU2FmZSAtIHBsYXlIICogMC4wNik7XG4gICAgY29uc3QgcmFtcFRvcFkgPSBNYXRoLnJvdW5kKHJhbXBCb3R0b21ZIC0gcmFtcExlblB4ICogTWF0aC5zaW4oYW5nbGVSYWQpKTtcbiAgICBjb25zdCByYW1wQm90dG9tWCA9IE1hdGgucm91bmQocmFtcFRvcFggLSByYW1wTGVuUHggKiBNYXRoLmNvcyhhbmdsZVJhZCkpO1xuXG4gICAgY29uc3QgcHVsbGV5UmFkaXVzID0gTWF0aC5tYXgoMTgsIE1hdGgucm91bmQoMjggKiBNYXRoLm1heCgwLjY1LCBzY2FsZUZhY3RvcikpKTtcbiAgICBjb25zdCBwdWxsZXlYID0gTWF0aC5yb3VuZChjbGlmZlJpZ2h0WCArIHB1bGxleVJhZGl1cyAqIDEuNDUpO1xuICAgIGNvbnN0IHB1bGxleVkgPSBNYXRoLnJvdW5kKHJhbXBUb3BZIC0gcHVsbGV5UmFkaXVzICogMC41NSk7XG4gICAgY29uc3Qgc2hhZnRCb3R0b21ZID0gTWF0aC5yb3VuZChoIC0gYm90dG9tU2FmZSArIDEwKTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICByYW1wQm90dG9tWCxcbiAgICAgIHJhbXBCb3R0b21ZLFxuICAgICAgcmFtcFRvcFgsXG4gICAgICByYW1wVG9wWSxcbiAgICAgIHJhbXBMZW5QeCxcbiAgICAgIGNsaWZmUmlnaHRYLFxuICAgICAgcHVsbGV5WCxcbiAgICAgIHB1bGxleVksXG4gICAgICBwdWxsZXlSYWRpdXMsXG4gICAgICBzaGFmdEJvdHRvbVksXG4gICAgICBzY2FsZUZhY3RvcjogTWF0aC5tYXgoMC41MiwgTWF0aC5taW4oMS4xNSwgc2NhbGVGYWN0b3IpKSxcbiAgICB9O1xuXG4gICAgLy8gRml0IGJhY2tncm91bmQgaW1hZ2UgKGNvdmVyKVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgY29uc3QgdGV4VyA9IHRoaXMuYmdJbWFnZS53aWR0aCB8fCAyMDQ4O1xuICAgICAgY29uc3QgdGV4SCA9IHRoaXMuYmdJbWFnZS5oZWlnaHQgfHwgMTAyNDtcbiAgICAgIGNvbnN0IGNvdmVyU2NhbGUgPSBNYXRoLm1heCh3IC8gdGV4VywgaCAvIHRleEgpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGNvdmVyU2NhbGUpO1xuICAgIH1cblxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTdGF0aWNXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgaWYgKCFMKSByZXR1cm47XG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIDEuIFJlbmRlciBjbGlwcGVkIFNhbmRzdG9uZSBDbGlmZiBDcm9zcy1TZWN0aW9uIGludG8gQ2FudmFzVGV4dHVyZVxuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KHRoaXMuY2xpZmZUZXhLZXkpIGFzIFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICAgIGlmIChjYW52YXNUZXgpIHtcbiAgICAgIGlmIChjYW52YXNUZXgud2lkdGggIT09IEwudyB8fCBjYW52YXNUZXguaGVpZ2h0ICE9PSBMLmgpIHtcbiAgICAgICAgY2FudmFzVGV4LnNldFNpemUoTC53LCBMLmgpO1xuICAgICAgfVxuICAgICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgTC53LCBMLmgpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oTC5yYW1wQm90dG9tWCAtIDE4LCBMLmggKyAxMCk7XG4gICAgICBjdHgubGluZVRvKEwucmFtcEJvdHRvbVggLSAxMiwgTC5yYW1wQm90dG9tWSArIDIwKTtcbiAgICAgIGN0eC5saW5lVG8oTC5yYW1wQm90dG9tWCwgTC5yYW1wQm90dG9tWSk7XG4gICAgICBjdHgubGluZVRvKEwucmFtcFRvcFgsIEwucmFtcFRvcFkpO1xuICAgICAgY3R4LmxpbmVUbyhMLmNsaWZmUmlnaHRYLCBMLnJhbXBUb3BZKTtcbiAgICAgIGN0eC5saW5lVG8oTC5jbGlmZlJpZ2h0WCArIDYsIEwucmFtcFRvcFkgKyAyNCk7XG4gICAgICBjdHgubGluZVRvKEwuY2xpZmZSaWdodFggLSA0LCBMLmggKyAxMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguY2xpcCgpO1xuXG4gICAgICBjb25zdCBzcmNJbWcgPSB0aGlzLnRleHR1cmVzLmdldCgnc2FuZHN0b25lX3RleCcpPy5nZXRTb3VyY2VJbWFnZSgpIGFzXG4gICAgICAgIHwgSFRNTEltYWdlRWxlbWVudFxuICAgICAgICB8IEhUTUxDYW52YXNFbGVtZW50XG4gICAgICAgIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHNyY0ltZykge1xuICAgICAgICBjb25zdCBwYXR0ZXJuID0gY3R4LmNyZWF0ZVBhdHRlcm4oc3JjSW1nLCAncmVwZWF0Jyk7XG4gICAgICAgIGlmIChwYXR0ZXJuKSB7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjb25zdCBwYXRTY2FsZSA9IDAuMzQgKiBMLnNjYWxlRmFjdG9yO1xuICAgICAgICAgIGN0eC5zY2FsZShwYXRTY2FsZSwgcGF0U2NhbGUpO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBwYXR0ZXJuO1xuICAgICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBMLncgLyBwYXRTY2FsZSwgTC5oIC8gcGF0U2NhbGUpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M5ODg0Yyc7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBMLncsIEwuaCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBhcmNoaXRlY3R1cmFsIGNyb3NzLXNlY3Rpb24gZGVwdGggZ3JhZGllbnQgYWxvbmcgcmlnaHQgdmVydGljYWwgd2FsbFxuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudChMLmNsaWZmUmlnaHRYIC0gNDgsIDAsIEwuY2xpZmZSaWdodFggKyA2LCAwKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDMwLCAxOCwgMTAsIDApJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgzMCwgMTgsIDEwLCAwLjM2KScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoTC5jbGlmZlJpZ2h0WCAtIDQ4LCBMLnJhbXBUb3BZLCA1NiwgTC5oIC0gTC5yYW1wVG9wWSk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgICAgdGhpcy5jbGlmZkltYWdlLnNldFBvc2l0aW9uKDAsIDApO1xuICAgIH1cblxuICAgIC8vIDIuIEFyY2hpdGVjdHVyYWwgQ3Jvc3MtU2VjdGlvbiBMaW5lcywgVHJhY2sgUmFpbHMgJiBDYW50aWxldmVyIFRydXNzXG4gICAgY29uc3QgZyA9IHRoaXMud29ybGRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gQ3Jpc3AgYXJjaGl0ZWN0dXJhbCBkcmFmdGluZyBvdXRsaW5lIGFyb3VuZCBjbGlmZiBtYXNzXG4gICAgZy5saW5lU3R5bGUoMy41LCAweDI0MTkxMSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhMLnJhbXBCb3R0b21YIC0gMTYsIEwuaCk7XG4gICAgZy5saW5lVG8oTC5yYW1wQm90dG9tWCAtIDEyLCBMLnJhbXBCb3R0b21ZICsgMjApO1xuICAgIGcubGluZVRvKEwucmFtcEJvdHRvbVgsIEwucmFtcEJvdHRvbVkpO1xuICAgIGcubGluZVRvKEwucmFtcFRvcFgsIEwucmFtcFRvcFkpO1xuICAgIGcubGluZVRvKEwuY2xpZmZSaWdodFgsIEwucmFtcFRvcFkpO1xuICAgIGcubGluZVRvKEwuY2xpZmZSaWdodFggKyA2LCBMLnJhbXBUb3BZICsgMjQpO1xuICAgIGcubGluZVRvKEwuY2xpZmZSaWdodFggLSA0LCBMLmgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSG9yaXpvbnRhbCByZWZlcmVuY2UgZGFzaGVkIGxpbmUgZm9yIGFuZ2xlIHRoZXRhXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmNmM5NmIsIDAuNzUpO1xuICAgIGNvbnN0IHJlZkxlbiA9IE1hdGgubWluKDExNSAqIEwuc2NhbGVGYWN0b3IsIEwucmFtcExlblB4ICogMC40Mik7XG4gICAgZm9yIChsZXQgZHggPSAwOyBkeCA8IHJlZkxlbjsgZHggKz0gMTIpIHtcbiAgICAgIGcubGluZUJldHdlZW4oXG4gICAgICAgIEwucmFtcEJvdHRvbVggKyBkeCxcbiAgICAgICAgTC5yYW1wQm90dG9tWSxcbiAgICAgICAgTWF0aC5taW4oTC5yYW1wQm90dG9tWCArIHJlZkxlbiwgTC5yYW1wQm90dG9tWCArIGR4ICsgNyksXG4gICAgICAgIEwucmFtcEJvdHRvbVlcbiAgICAgICk7XG4gICAgfVxuICAgIC8vIEFuZ2xlIGFyY1xuICAgIGNvbnN0IGFyY1IgPSBNYXRoLm1pbig1NCAqIEwuc2NhbGVGYWN0b3IsIHJlZkxlbiAqIDAuNjUpO1xuICAgIGNvbnN0IGFuZ2xlUmFkID0gKHRoaXMuYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZjZjOTZiLCAwLjk1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcuYXJjKEwucmFtcEJvdHRvbVgsIEwucmFtcEJvdHRvbVksIGFyY1IsIC1hbmdsZVJhZCwgMCwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5hbmdsZUxhYmVsLnNldFRleHQoYFx1MDNCOCA9ICR7dGhpcy5hbmdsZURlZ31cdTAwQjBgKTtcbiAgICB0aGlzLmFuZ2xlTGFiZWwuc2V0UG9zaXRpb24oXG4gICAgICBMLnJhbXBCb3R0b21YICsgYXJjUiArIDM0ICogTC5zY2FsZUZhY3RvcixcbiAgICAgIEwucmFtcEJvdHRvbVkgLSBNYXRoLnNpbihhbmdsZVJhZCAqIDAuNSkgKiBhcmNSIC0gNFxuICAgICk7XG5cbiAgICAvLyBTdGVlbCByYWlsIHRyYWNrIGFsb25nIGluY2xpbmUgKGxvd2VyIGhhbGYgKyB1cHBlciBoYWxmIGZvciB3ZXQvZHJ5IHZpc3VhbCBkaXN0aW5jdGlvbilcbiAgICBjb25zdCBtaWRYID0gKEwucmFtcEJvdHRvbVggKyBMLnJhbXBUb3BYKSAqIDAuNTtcbiAgICBjb25zdCBtaWRZID0gKEwucmFtcEJvdHRvbVkgKyBMLnJhbXBUb3BZKSAqIDAuNTtcblxuICAgIC8vIFRpbWJlciBjcm9zcy10aWVzXG4gICAgY29uc3QgdGllcyA9IDEyO1xuICAgIGNvbnN0IG54ID0gLU1hdGguc2luKGFuZ2xlUmFkKTtcbiAgICBjb25zdCBueSA9IC1NYXRoLmNvcyhhbmdsZVJhZCk7XG4gICAgZy5saW5lU3R5bGUoNCwgMHg0YjM1MjUsIDEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHRpZXM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyB0aWVzO1xuICAgICAgY29uc3QgdHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoTC5yYW1wQm90dG9tWCwgTC5yYW1wVG9wWCwgdCk7XG4gICAgICBjb25zdCB0eSA9IFBoYXNlci5NYXRoLkxpbmVhcihMLnJhbXBCb3R0b21ZLCBMLnJhbXBUb3BZLCB0KTtcbiAgICAgIGcubGluZUJldHdlZW4odHggLSBueCAqIDQsIHR5IC0gbnkgKiA0LCB0eCArIG54ICogNiwgdHkgKyBueSAqIDYpO1xuICAgIH1cblxuICAgIC8vIExvd2VyIHJhaWwgc2VnbWVudFxuICAgIGcubGluZVN0eWxlKDYsIGx2bC53ZXRMb3dlciA/IDB4M2I4ZWI1IDogMHg1YzZkNzgsIDEpO1xuICAgIGcubGluZUJldHdlZW4oTC5yYW1wQm90dG9tWCwgTC5yYW1wQm90dG9tWSAtIDIsIG1pZFgsIG1pZFkgLSAyKTtcbiAgICBpZiAobHZsLndldExvd2VyKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4OWJlMmZmLCAwLjkpO1xuICAgICAgZy5saW5lQmV0d2VlbihMLnJhbXBCb3R0b21YLCBMLnJhbXBCb3R0b21ZIC0gNSwgbWlkWCwgbWlkWSAtIDUpO1xuICAgIH1cblxuICAgIC8vIFVwcGVyIHJhaWwgc2VnbWVudFxuICAgIGcubGluZVN0eWxlKDYsIGx2bC53ZXRVcHBlciA/IDB4M2I4ZWI1IDogMHg1YzZkNzgsIDEpO1xuICAgIGcubGluZUJldHdlZW4obWlkWCwgbWlkWSAtIDIsIEwucmFtcFRvcFgsIEwucmFtcFRvcFkgLSAyKTtcbiAgICBpZiAobHZsLndldFVwcGVyKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4OWJlMmZmLCAwLjkpO1xuICAgICAgZy5saW5lQmV0d2VlbihtaWRYLCBtaWRZIC0gNSwgTC5yYW1wVG9wWCwgTC5yYW1wVG9wWSAtIDUpO1xuICAgIH1cblxuICAgIC8vIFdldCB6b25lIGNhbGxvdXQgYmFkZ2Ugb24gbWl4ZWQgb3Igd2V0IHRyYWNrc1xuICAgIGlmIChsdmwud2V0VXBwZXIgJiYgIWx2bC53ZXRMb3dlcikge1xuICAgICAgdGhpcy53ZXRab25lTGFiZWxcbiAgICAgICAgLnNldFRleHQoYFdFVCBaT05FIFx1MDNCQz0ke2x2bC5tdVVwcGVyLnRvRml4ZWQoMil9YClcbiAgICAgICAgLnNldFBvc2l0aW9uKChtaWRYICsgTC5yYW1wVG9wWCkgKiAwLjUgLSAxMiwgKG1pZFkgKyBMLnJhbXBUb3BZKSAqIDAuNSAtIDMyKVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGx2bC53ZXRMb3dlciAmJiBsdmwud2V0VXBwZXIpIHtcbiAgICAgIHRoaXMud2V0Wm9uZUxhYmVsXG4gICAgICAgIC5zZXRUZXh0KGBTTElDSyBUUkFDSyBcdTAzQkM9JHtsdmwubXVMb3dlci50b0ZpeGVkKDIpfWApXG4gICAgICAgIC5zZXRQb3NpdGlvbihtaWRYIC0gMTgsIG1pZFkgLSAzNClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2V0Wm9uZUxhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFRhcmdldCBsYW5kaW5nIHpvbmUgbWFya2VyIG5lYXIgdG9wIGNyZXN0XG4gICAgY29uc3QgdGFyZ2V0WCA9IFBoYXNlci5NYXRoLkxpbmVhcihMLnJhbXBCb3R0b21YLCBMLnJhbXBUb3BYLCAwLjkxKTtcbiAgICBjb25zdCB0YXJnZXRZID0gUGhhc2VyLk1hdGguTGluZWFyKEwucmFtcEJvdHRvbVksIEwucmFtcFRvcFksIDAuOTEpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4NGNjOTc4LCAwLjk1KTtcbiAgICBnLnN0cm9rZUNpcmNsZSh0YXJnZXRYICsgbnggKiAxNiwgdGFyZ2V0WSArIG55ICogMTYsIDcpO1xuXG4gICAgLy8gQ2FudGlsZXZlcmVkIFN0ZWVsIFB1bGxleSBTdXBwb3J0IFRydXNzIG92ZXIgdGhlIGNsaWZmIGVkZ2VcbiAgICBnLmxpbmVTdHlsZSg1LCAweDNkNGE1NCwgMSk7XG4gICAgZy5saW5lQmV0d2VlbihMLmNsaWZmUmlnaHRYIC0gMzYsIEwucmFtcFRvcFksIEwucHVsbGV5WCwgTC5wdWxsZXlZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKEwuY2xpZmZSaWdodFgsIEwucmFtcFRvcFkgKyAzNCwgTC5wdWxsZXlYLCBMLnB1bGxleVkpO1xuICAgIGcubGluZUJldHdlZW4oTC5jbGlmZlJpZ2h0WCAtIDM2LCBMLnJhbXBUb3BZLCBMLmNsaWZmUmlnaHRYLCBMLnJhbXBUb3BZICsgMzQpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZTBhOTRmLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoTC5jbGlmZlJpZ2h0WCAtIDM2LCBMLnJhbXBUb3BZLCA0LjUpO1xuICAgIGcuZmlsbENpcmNsZShMLmNsaWZmUmlnaHRYLCBMLnJhbXBUb3BZICsgMzQsIDQuNSk7XG5cbiAgICAvLyBQbGFjZSB3aW5jaCBob3VzZSAmIGVuZ2luZWVyIG9uIHRvcCBxdWFycnkgdGVycmFjZVxuICAgIGNvbnN0IHRlcnJhY2VTcGFuID0gTC5jbGlmZlJpZ2h0WCAtIEwucmFtcFRvcFg7XG4gICAgY29uc3Qgd2luY2hTY2FsZSA9IDAuMjIgKiBMLnNjYWxlRmFjdG9yO1xuICAgIHRoaXMud2luY2hTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihMLnJhbXBUb3BYICsgdGVycmFjZVNwYW4gKiAwLjQ0LCBMLnJhbXBUb3BZICsgMilcbiAgICAgIC5zZXRTY2FsZSh3aW5jaFNjYWxlKTtcblxuICAgIGNvbnN0IGVuZ1NjYWxlID0gMC4yMSAqIEwuc2NhbGVGYWN0b3I7XG4gICAgdGhpcy5lbmdpbmVlclNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKEwucmFtcFRvcFggKyB0ZXJyYWNlU3BhbiAqIDAuNzgsIEwucmFtcFRvcFkgKyAyKVxuICAgICAgLnNldFNjYWxlKGVuZ1NjYWxlKTtcblxuICAgIC8vIFB1bGxleSB3aGVlbFxuICAgIGNvbnN0IHB1bGxleVNjYWxlID0gKEwucHVsbGV5UmFkaXVzICogMikgLyAyNTY7XG4gICAgdGhpcy5wdWxsZXlTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihMLnB1bGxleVgsIEwucHVsbGV5WSlcbiAgICAgIC5zZXRTY2FsZShwdWxsZXlTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBpZiAoIUwpIHJldHVybjtcblxuICAgIGNvbnN0IGFuZ2xlUmFkID0gKHRoaXMuYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRQaHlzaWNzU25hcHNob3QoKTtcbiAgICBjb25zdCBtYXhUID0gdGhpcy5nZXRNYXhUZW5zaW9uTigpO1xuXG4gICAgLy8gVXBkYXRlIHB1bGxleSBzcGluXG4gICAgdGhpcy5wdWxsZXlTcHJpdGUuc2V0Um90YXRpb24odGhpcy5wdWxsZXlBbmdsZSk7XG5cbiAgICAvLyBVcGRhdGUgbWFyYmxlIHNsYWIgcG9zaXRpb24gJiByb3RhdGlvblxuICAgIGNvbnN0IHNsYWJTY2FsZSA9IDAuMjUgKiBMLnNjYWxlRmFjdG9yO1xuICAgIHRoaXMuc2xhYlNwcml0ZS5zZXRTY2FsZShzbGFiU2NhbGUpO1xuICAgIGlmICh0aGlzLmZyZWVCb2R5QWN0aXZlKSB7XG4gICAgICB0aGlzLnNsYWJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5mcmVlWCwgdGhpcy5mcmVlWSk7XG4gICAgICB0aGlzLnNsYWJTcHJpdGUuc2V0Um90YXRpb24odGhpcy5mcmVlUm90KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoTC5yYW1wQm90dG9tWCwgTC5yYW1wVG9wWCwgdGhpcy5zbGFiUyk7XG4gICAgICBjb25zdCByeSA9IFBoYXNlci5NYXRoLkxpbmVhcihMLnJhbXBCb3R0b21ZLCBMLnJhbXBUb3BZLCB0aGlzLnNsYWJTKTtcbiAgICAgIC8vIFNsaWdodCBzaHVkZGVyIHdoZW4gc3RhbGxlZFxuICAgICAgY29uc3Qgaml0dGVyID1cbiAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3N0YWxsZWQnID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNTIpICogMi41IDogMDtcbiAgICAgIGNvbnN0IG54ID0gLU1hdGguc2luKGFuZ2xlUmFkKTtcbiAgICAgIGNvbnN0IG55ID0gLU1hdGguY29zKGFuZ2xlUmFkKTtcbiAgICAgIHRoaXMuc2xhYlNwcml0ZS5zZXRQb3NpdGlvbihyeCArIG54ICogMyArIGppdHRlciwgcnkgKyBueSAqIDMpO1xuICAgICAgdGhpcy5zbGFiU3ByaXRlLnNldFJvdGF0aW9uKC1hbmdsZVJhZCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNvdW50ZXJ3ZWlnaHQgYnVja2V0IHBvc2l0aW9uIChzY2FsZSBzbGlnaHRseSB3aXRoIG1hc3MgZm9yIHRhY3RpbGUgd2VpZ2h0IGZlZWRiYWNrKVxuICAgIGNvbnN0IG1hc3NTY2FsZUZhY3RvciA9IDAuODUgKyBNYXRoLm1pbigwLjQ1LCB0aGlzLmNvdW50ZXJ3ZWlnaHRLZyAvIDc1MCk7XG4gICAgY29uc3QgYnVja2V0U2NhbGUgPSAwLjE2ICogTC5zY2FsZUZhY3RvciAqIG1hc3NTY2FsZUZhY3RvcjtcbiAgICB0aGlzLmJ1Y2tldFNwcml0ZS5zZXRTY2FsZShidWNrZXRTY2FsZSk7XG5cbiAgICBjb25zdCBidWNrZXRYID0gTC5wdWxsZXlYICsgTC5wdWxsZXlSYWRpdXMgKiAwLjkyO1xuICAgIGNvbnN0IGJ1Y2tldE1pblkgPSBMLnB1bGxleVkgKyBMLnB1bGxleVJhZGl1cyArIDM2ICogTC5zY2FsZUZhY3RvcjtcbiAgICBjb25zdCBidWNrZXRNYXhZID0gTC5zaGFmdEJvdHRvbVkgLSAyNCAqIEwuc2NhbGVGYWN0b3I7XG4gICAgY29uc3QgYnVja2V0WSA9IHRoaXMuYnVja2V0RnJlZUFjdGl2ZVxuICAgICAgPyB0aGlzLmJ1Y2tldEZyZWVZXG4gICAgICA6IFBoYXNlci5NYXRoLkxpbmVhcihidWNrZXRNaW5ZLCBidWNrZXRNYXhZLCB0aGlzLmJ1Y2tldERyb3BSYXRpbyk7XG4gICAgdGhpcy5idWNrZXRTcHJpdGUuc2V0UG9zaXRpb24oYnVja2V0WCwgYnVja2V0WSk7XG5cbiAgICAvLyBEcmF3IFN0ZWVsIENhYmxlXG4gICAgdGhpcy5kcmF3Q2FibGUoc25hcCwgbWF4VCwgYW5nbGVSYWQpO1xuXG4gICAgLy8gRHJhdyBSYWluICYgUGFydGljbGVzXG4gICAgdGhpcy5kcmF3RngoKTtcblxuICAgIC8vIERyYXcgTGl2ZSBGcmVlLUJvZHkgRGlhZ3JhbSBWZWN0b3JzXG4gICAgdGhpcy5kcmF3RmJkKHNuYXAsIGFuZ2xlUmFkKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhYmxlKHNuYXA6IFBoeXNpY3NTbmFwc2hvdCwgbWF4VDogbnVtYmVyLCBhbmdsZVJhZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmNhYmxlR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHN0cmFpblJhdGlvID0gc25hcC50ZW5zaW9uTiAvIE1hdGgubWF4KDEsIG1heFQpO1xuICAgIGNvbnN0IGlzSGlnaFN0cmFpbiA9IHN0cmFpblJhdGlvID4gMC44MiAmJiB0aGlzLnBoYXNlICE9PSAnc25hcHBlZCc7XG4gICAgY29uc3QgY2FibGVDb2xvciA9XG4gICAgICBzdHJhaW5SYXRpbyA+IDEuMFxuICAgICAgICA/IDB4ZmY0NDMzXG4gICAgICAgIDogc3RyYWluUmF0aW8gPiAwLjgyXG4gICAgICAgICAgPyAweGZmYTYzM1xuICAgICAgICAgIDogMHhjOGQ0ZGM7XG5cbiAgICAvLyBUb3cgcmluZyBhbmNob3Igb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIHNsYWJcbiAgICBjb25zdCBoYWxmU2xhYlcgPSAodGhpcy5zbGFiU3ByaXRlLmRpc3BsYXlXaWR0aCB8fCA5MCkgKiAwLjQ0O1xuICAgIGNvbnN0IHNsYWJSaW5nWCA9IHRoaXMuc2xhYlNwcml0ZS54ICsgTWF0aC5jb3MoYW5nbGVSYWQpICogaGFsZlNsYWJXO1xuICAgIGNvbnN0IHNsYWJSaW5nWSA9IHRoaXMuc2xhYlNwcml0ZS55IC0gTWF0aC5zaW4oYW5nbGVSYWQpICogaGFsZlNsYWJXIC0gNiAqIEwuc2NhbGVGYWN0b3I7XG5cbiAgICAvLyBHdWlkZSBwdWxsZXkgdGFuZ2VudCBwb2ludHNcbiAgICBjb25zdCB0b3BHdWlkZVggPSBMLnJhbXBUb3BYO1xuICAgIGNvbnN0IHRvcEd1aWRlWSA9IEwucmFtcFRvcFkgLSAxMiAqIEwuc2NhbGVGYWN0b3I7XG4gICAgY29uc3QgcHVsbGV5VG9wWCA9IEwucHVsbGV5WDtcbiAgICBjb25zdCBwdWxsZXlUb3BZID0gTC5wdWxsZXlZIC0gTC5wdWxsZXlSYWRpdXMgKiAwLjkyO1xuICAgIGNvbnN0IHB1bGxleVJpZ2h0WCA9IEwucHVsbGV5WCArIEwucHVsbGV5UmFkaXVzICogMC45MjtcbiAgICBjb25zdCBwdWxsZXlSaWdodFkgPSBMLnB1bGxleVk7XG4gICAgY29uc3QgYnVja2V0SG9va1ggPSB0aGlzLmJ1Y2tldFNwcml0ZS54O1xuICAgIGNvbnN0IGJ1Y2tldEhvb2tZID0gdGhpcy5idWNrZXRTcHJpdGUueSAtIDI2ICogTC5zY2FsZUZhY3RvcjtcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc25hcHBlZCcpIHtcbiAgICAgIC8vIFR3byBsb29zZSBzbmFwcGVkIGNhYmxlIGVuZHMgcmVjb2lsaW5nXG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDhiOWFhMywgMC45KTtcbiAgICAgIGNvbnN0IHdoaXAgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNikgKiAxNDtcbiAgICAgIGcubGluZUJldHdlZW4oc2xhYlJpbmdYLCBzbGFiUmluZ1ksIHNsYWJSaW5nWCArIDI2LCBzbGFiUmluZ1kgKyAxNCArIHdoaXAgKiAwLjQpO1xuICAgICAgZy5saW5lQmV0d2VlbihwdWxsZXlSaWdodFgsIHB1bGxleVJpZ2h0WSwgcHVsbGV5UmlnaHRYICsgd2hpcCwgcHVsbGV5UmlnaHRZICsgNDYpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZpYnJhdGlvbiBqaXR0ZXIgaWYgc3RyYWluZWRcbiAgICBjb25zdCB2aWIgPSBpc0hpZ2hTdHJhaW4gPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA2OCkgKiAxLjggOiAwO1xuXG4gICAgLy8gRGFyayBvdXRsaW5lIGJlaGluZCBjYWJsZSBmb3IgcmVhZGFiaWxpdHlcbiAgICBnLmxpbmVTdHlsZSg1LCAweDFjMTUxMCwgMC44NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzbGFiUmluZ1gsIHNsYWJSaW5nWSk7XG4gICAgZy5saW5lVG8odG9wR3VpZGVYLCB0b3BHdWlkZVkgKyB2aWIpO1xuICAgIGcubGluZVRvKHB1bGxleVRvcFgsIHB1bGxleVRvcFkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIGcubGluZUJldHdlZW4ocHVsbGV5UmlnaHRYLCBwdWxsZXlSaWdodFksIGJ1Y2tldEhvb2tYLCBidWNrZXRIb29rWSk7XG5cbiAgICAvLyBJbm5lciBtZXRhbGxpYyBjYWJsZVxuICAgIGcubGluZVN0eWxlKDIuNiwgY2FibGVDb2xvciwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzbGFiUmluZ1gsIHNsYWJSaW5nWSk7XG4gICAgZy5saW5lVG8odG9wR3VpZGVYLCB0b3BHdWlkZVkgKyB2aWIpO1xuICAgIGcubGluZVRvKHB1bGxleVRvcFgsIHB1bGxleVRvcFkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIGcubGluZUJldHdlZW4ocHVsbGV5UmlnaHRYLCBwdWxsZXlSaWdodFksIGJ1Y2tldEhvb2tYLCBidWNrZXRIb29rWSk7XG5cbiAgICAvLyBTbWFsbCBndWlkZSByb2xsZXIgYXQgcmFtcCBjcmVzdFxuICAgIGcuZmlsbFN0eWxlKDB4NGI1ODYyLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUodG9wR3VpZGVYLCB0b3BHdWlkZVkgKyA0LCA2ICogTC5zY2FsZUZhY3Rvcik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgxYzE1MTAsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHRvcEd1aWRlWCwgdG9wR3VpZGVZICsgNCwgNiAqIEwuc2NhbGVGYWN0b3IpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RngoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFJhaW4gLyBtaXN0IG92ZXIgd2V0IHRyYWNrc1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgaWYgKGx2bC53ZXRMb3dlciB8fCBsdmwud2V0VXBwZXIpIHtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg5YmUyZmYsIDAuNDIpO1xuICAgICAgZm9yIChjb25zdCByIG9mIHRoaXMucmFpbkRyb3BzKSB7XG4gICAgICAgIGNvbnN0IHJ4ID0gci54ICogTC53O1xuICAgICAgICBjb25zdCByeSA9IHIueSAqIEwuaDtcbiAgICAgICAgaWYgKCFsdmwud2V0TG93ZXIgJiYgcnggPCAoTC5yYW1wQm90dG9tWCArIEwucmFtcFRvcFgpICogMC40OCkgY29udGludWU7XG4gICAgICAgIGcubGluZUJldHdlZW4ocngsIHJ5LCByeCAtIDMsIHJ5ICsgci5sZW4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIER1c3QgJiBzcGFyayBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZiZChzbmFwOiBQaHlzaWNzU25hcHNob3QsIGFuZ2xlUmFkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5mYmRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgaGlkZUFsbCA9IHRoaXMuZmJkTW9kZSA9PT0gJ29mZicgfHwgdGhpcy5mcmVlQm9keUFjdGl2ZSB8fCB0aGlzLnBoYXNlID09PSAnc25hcHBlZCc7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXModGhpcy5mYmRMYWJlbHMpKSB7XG4gICAgICB0aGlzLmZiZExhYmVsc1trZXldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICBpZiAoaGlkZUFsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIC8vIENlbnRlciBvZiBtYXNzIG9mIG1hcmJsZSBzbGFiXG4gICAgY29uc3QgbnggPSAtTWF0aC5zaW4oYW5nbGVSYWQpO1xuICAgIGNvbnN0IG55ID0gLU1hdGguY29zKGFuZ2xlUmFkKTtcbiAgICBjb25zdCBjeCA9IHRoaXMuc2xhYlNwcml0ZS54ICsgbnggKiAyNCAqIEwuc2NhbGVGYWN0b3I7XG4gICAgY29uc3QgY3kgPSB0aGlzLnNsYWJTcHJpdGUueSArIG55ICogMjQgKiBMLnNjYWxlRmFjdG9yO1xuXG4gICAgLy8gTm9ybWFsaXplIGFycm93IHBpeGVsIGxlbmd0aHMgcmVsYXRpdmUgdG8gZ3Jhdml0eSBtZyBzbyB2ZWN0b3JzIHN0YXkgd2VsbC1wcm9wb3J0aW9uZWQgYWNyb3NzIGFsbCBsZXZlbHNcbiAgICBjb25zdCBiYXNlTGVuID0gTWF0aC5tYXgoNTQsIE1hdGgubWluKDEwOCwgOTIgKiBMLnNjYWxlRmFjdG9yKSk7XG4gICAgY29uc3QgcHhQZXJOID0gYmFzZUxlbiAvIE1hdGgubWF4KDQwMCwgc25hcC5ncmF2aXR5Tik7XG4gICAgY29uc3QgY2xhbXBMZW4gPSAobjogbnVtYmVyKSA9PiBNYXRoLm1heCgyNCwgTWF0aC5taW4oYmFzZUxlbiAqIDEuNDUsIE1hdGguYWJzKG4pICogcHhQZXJOKSk7XG5cbiAgICBjb25zdCBzaG93VmFsID0gdGhpcy5mYmRNb2RlID09PSAndmFsdWVzJztcblxuICAgIC8vIDEuIEdyYXZpdHkgKG1nKSBzdHJhaWdodCBkb3duIFx1MjAxNCBDb3JhbCBSZWRcbiAgICBjb25zdCBtZ0xlbiA9IGNsYW1wTGVuKHNuYXAuZ3Jhdml0eU4pO1xuICAgIHRoaXMuZHJhd1ZlY3RvckFycm93KGcsIGN4LCBjeSwgY3gsIGN5ICsgbWdMZW4sIDB4ZmY1YjViLCAzLjUpO1xuICAgIHRoaXMucGxhY2VMYWJlbChcbiAgICAgICdtZycsXG4gICAgICBjeCArIDQsXG4gICAgICBjeSArIG1nTGVuICsgMTQsXG4gICAgICBzaG93VmFsID8gYG1nICR7TWF0aC5yb3VuZChzbmFwLmdyYXZpdHlOKX1OYCA6ICdtZycsXG4gICAgICAnI2ZmOGQ4ZCdcbiAgICApO1xuXG4gICAgLy8gU3VidGxlIGRhc2hlZCBwYXJhbGxlbCBncmF2aXR5IGNvbXBvbmVudCAobWcgc2luIFx1MDNCOCkgYWxvbmcgZG93bmhpbGwgYXhpc1xuICAgIGNvbnN0IHNpbkxlbiA9IGNsYW1wTGVuKHNuYXAuZ3Jhdml0eVBhcmFsbGVsTik7XG4gICAgY29uc3QgZG93blggPSAtTWF0aC5jb3MoYW5nbGVSYWQpO1xuICAgIGNvbnN0IGRvd25ZID0gTWF0aC5zaW4oYW5nbGVSYWQpO1xuICAgIHRoaXMuZHJhd0Rhc2hlZEFycm93KGcsIGN4LCBjeSwgY3ggKyBkb3duWCAqIHNpbkxlbiwgY3kgKyBkb3duWSAqIHNpbkxlbiwgMHhmZjhhNjUsIDIuMik7XG4gICAgdGhpcy5wbGFjZUxhYmVsKFxuICAgICAgJ21nU2luJyxcbiAgICAgIGN4ICsgZG93blggKiAoc2luTGVuICsgNDIpICsgbnggKiAyNixcbiAgICAgIGN5ICsgZG93blkgKiAoc2luTGVuICsgNDIpICsgbnkgKiAyNixcbiAgICAgIHNob3dWYWwgPyBgbWcgc2luXHUwM0I4ICR7TWF0aC5yb3VuZChzbmFwLmdyYXZpdHlQYXJhbGxlbE4pfU5gIDogJ21nIHNpblx1MDNCOCcsXG4gICAgICAnI2ZmYWE4OCdcbiAgICApO1xuXG4gICAgLy8gMi4gTm9ybWFsIEZvcmNlIChOKSBwZXJwZW5kaWN1bGFyIG91dCBvZiBpbmNsaW5lIFx1MjAxNCBTa3kgQmx1ZVxuICAgIGNvbnN0IG5MZW4gPSBjbGFtcExlbihzbmFwLm5vcm1hbE4pO1xuICAgIHRoaXMuZHJhd1ZlY3RvckFycm93KGcsIGN4LCBjeSwgY3ggKyBueCAqIG5MZW4sIGN5ICsgbnkgKiBuTGVuLCAweDQ3YzJmZiwgMy41KTtcbiAgICB0aGlzLnBsYWNlTGFiZWwoXG4gICAgICAnTicsXG4gICAgICBjeCArIG54ICogKG5MZW4gKyAxOCksXG4gICAgICBjeSArIG55ICogKG5MZW4gKyAxOCksXG4gICAgICBzaG93VmFsID8gYE4gJHtNYXRoLnJvdW5kKHNuYXAubm9ybWFsTil9TmAgOiAnTicsXG4gICAgICAnIzdmZDZmZidcbiAgICApO1xuXG4gICAgLy8gMy4gVGVuc2lvbiAoVCkgdXBoaWxsIGFsb25nIGluY2xpbmUgXHUyMDE0IEVtZXJhbGQgR3JlZW5cbiAgICBjb25zdCB1cFggPSBNYXRoLmNvcyhhbmdsZVJhZCk7XG4gICAgY29uc3QgdXBZID0gLU1hdGguc2luKGFuZ2xlUmFkKTtcbiAgICBjb25zdCB0TGVuID0gY2xhbXBMZW4oc25hcC50ZW5zaW9uTik7XG4gICAgdGhpcy5kcmF3VmVjdG9yQXJyb3coZywgY3gsIGN5LCBjeCArIHVwWCAqIHRMZW4sIGN5ICsgdXBZICogdExlbiwgMHg0YmUzOGEsIDMuOCk7XG4gICAgdGhpcy5wbGFjZUxhYmVsKFxuICAgICAgJ1QnLFxuICAgICAgY3ggKyB1cFggKiAodExlbiArIDE4KSxcbiAgICAgIGN5ICsgdXBZICogKHRMZW4gKyAxOCkgLSAxNCxcbiAgICAgIHNob3dWYWwgPyBgVCAke01hdGgucm91bmQoc25hcC50ZW5zaW9uTil9TmAgOiAnVCcsXG4gICAgICAnIzdlZjJhZSdcbiAgICApO1xuXG4gICAgLy8gNC4gRnJpY3Rpb24gKGYpIGFsb25nIGluY2xpbmUgb3Bwb3NpbmcgbW90aW9uIFx1MjAxNCBXYXJtIEFtYmVyXG4gICAgaWYgKE1hdGguYWJzKHNuYXAuZnJpY3Rpb25OKSA+IDUpIHtcbiAgICAgIGNvbnN0IGZEaXIgPSBzbmFwLmZyaWN0aW9uTiA+PSAwID8gMSA6IC0xO1xuICAgICAgY29uc3QgZkxlbiA9IGNsYW1wTGVuKE1hdGguYWJzKHNuYXAuZnJpY3Rpb25OKSk7XG4gICAgICBjb25zdCBmeDAgPSBjeCAtIG54ICogMTI7XG4gICAgICBjb25zdCBmeTAgPSBjeSAtIG55ICogMTI7XG4gICAgICBjb25zdCBmeDEgPSBmeDAgKyB1cFggKiBmRGlyICogZkxlbjtcbiAgICAgIGNvbnN0IGZ5MSA9IGZ5MCArIHVwWSAqIGZEaXIgKiBmTGVuO1xuICAgICAgdGhpcy5kcmF3VmVjdG9yQXJyb3coZywgZngwLCBmeTAsIGZ4MSwgZnkxLCAweGZmYWUzNCwgMy4yKTtcbiAgICAgIGNvbnN0IGZPZmZYID0gZkRpciA8IDAgPyAtbnggKiAyNCAtIDE4IDogLW54ICogMjIgKyAyNDtcbiAgICAgIGNvbnN0IGZPZmZZID0gZkRpciA8IDAgPyAtbnkgKiAyNCArIDE0IDogLW55ICogMjIgKyAxMjtcbiAgICAgIHRoaXMucGxhY2VMYWJlbChcbiAgICAgICAgJ2YnLFxuICAgICAgICBmeDEgKyBmT2ZmWCxcbiAgICAgICAgZnkxICsgZk9mZlksXG4gICAgICAgIHNob3dWYWwgPyBgZiAke01hdGgucm91bmQoTWF0aC5hYnMoc25hcC5mcmljdGlvbk4pKX1OYCA6ICdmJyxcbiAgICAgICAgJyNmZmM4NmInXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIENlbnRlci1vZi1tYXNzIGRvdCBvbiBzbGFiXG4gICAgZy5maWxsU3R5bGUoMHhmNWVhZDYsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIDQuNSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgxYTEzMGUsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgNC41KTtcblxuICAgIC8vIDUuIENvdW50ZXJ3ZWlnaHQgRkJEIHZlY3RvcnMgKFQgdXAsIE1fYyBnIGRvd24pXG4gICAgY29uc3QgYnggPSB0aGlzLmJ1Y2tldFNwcml0ZS54O1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5idWNrZXRTcHJpdGUueSArIDggKiBMLnNjYWxlRmFjdG9yO1xuICAgIGNvbnN0IGJUTGVuID0gTWF0aC5taW4oNjIgKiBMLnNjYWxlRmFjdG9yLCBjbGFtcExlbihzbmFwLnRlbnNpb25OKSAqIDAuNzIpO1xuICAgIGNvbnN0IGJXTGVuID0gTWF0aC5taW4oNjggKiBMLnNjYWxlRmFjdG9yLCBjbGFtcExlbihzbmFwLmNvdW50ZXJ3ZWlnaHROKSAqIDAuNzIpO1xuXG4gICAgdGhpcy5kcmF3VmVjdG9yQXJyb3coZywgYngsIGJ5LCBieCwgYnkgLSBiVExlbiwgMHg0YmUzOGEsIDMpO1xuICAgIHRoaXMuZHJhd1ZlY3RvckFycm93KGcsIGJ4LCBieSwgYngsIGJ5ICsgYldMZW4sIDB4ZmY1YjViLCAzKTtcblxuICAgIHRoaXMucGxhY2VMYWJlbChcbiAgICAgICdUYicsXG4gICAgICBieCArIDQyICogTC5zY2FsZUZhY3RvcixcbiAgICAgIGJ5IC0gYlRMZW4gKiAwLjYsXG4gICAgICBzaG93VmFsID8gYFQgJHtNYXRoLnJvdW5kKHNuYXAudGVuc2lvbk4pfU5gIDogJ1QnLFxuICAgICAgJyM3ZWYyYWUnXG4gICAgKTtcbiAgICB0aGlzLnBsYWNlTGFiZWwoXG4gICAgICAnTWNnJyxcbiAgICAgIGJ4ICsgNDggKiBMLnNjYWxlRmFjdG9yLFxuICAgICAgYnkgKyBiV0xlbiAqIDAuNyxcbiAgICAgIHNob3dWYWwgPyBgTV9jIGcgJHtNYXRoLnJvdW5kKHNuYXAuY291bnRlcndlaWdodE4pfU5gIDogJ01fYyBnJyxcbiAgICAgICcjZmY4ZDhkJ1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWZWN0b3JBcnJvdyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGFuZyA9IE1hdGguYXRhbjIoeTEgLSB5MCwgeDEgLSB4MCk7XG4gICAgY29uc3QgaGVhZExlbiA9IDExO1xuICAgIC8vIERhcmsgb3V0bGluZSBoYWxvXG4gICAgZy5saW5lU3R5bGUodGhpY2tuZXNzICsgMywgMHgxNjEwMGIsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oeDAsIHkwLCB4MSwgeTEpO1xuICAgIC8vIENvbG9yZWQgc2hhZnRcbiAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MsIGNvbG9yLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHgwLCB5MCwgeDEsIHkxKTtcblxuICAgIC8vIEZpbGxlZCBhcnJvd2hlYWRcbiAgICBjb25zdCBheDEgPSB4MSAtIE1hdGguY29zKGFuZyAtIDAuNDUpICogaGVhZExlbjtcbiAgICBjb25zdCBheTEgPSB5MSAtIE1hdGguc2luKGFuZyAtIDAuNDUpICogaGVhZExlbjtcbiAgICBjb25zdCBheDIgPSB4MSAtIE1hdGguY29zKGFuZyArIDAuNDUpICogaGVhZExlbjtcbiAgICBjb25zdCBheTIgPSB5MSAtIE1hdGguc2luKGFuZyArIDAuNDUpICogaGVhZExlbjtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUoeDEsIHkxLCBheDEsIGF5MSwgYXgyLCBheTIpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgxNjEwMGIsIDAuOSk7XG4gICAgZy5zdHJva2VUcmlhbmdsZSh4MSwgeTEsIGF4MSwgYXkxLCBheDIsIGF5Mik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRBcnJvdyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geDEgLSB4MDtcbiAgICBjb25zdCBkeSA9IHkxIC0geTA7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA8IDQpIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gZGlzdDtcbiAgICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcbiAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MsIGNvbG9yLCAwLjg1KTtcbiAgICBmb3IgKGxldCBkID0gMDsgZCA8IGRpc3Q7IGQgKz0gOSkge1xuICAgICAgY29uc3QgZSA9IE1hdGgubWluKGRpc3QsIGQgKyA1KTtcbiAgICAgIGcubGluZUJldHdlZW4oeDAgKyB1eCAqIGQsIHkwICsgdXkgKiBkLCB4MCArIHV4ICogZSwgeTAgKyB1eSAqIGUpO1xuICAgIH1cbiAgICBjb25zdCBhbmcgPSBNYXRoLmF0YW4yKGR5LCBkeCk7XG4gICAgZy5maWxsU3R5bGUoY29sb3IsIDAuOSk7XG4gICAgZy5maWxsVHJpYW5nbGUoXG4gICAgICB4MSxcbiAgICAgIHkxLFxuICAgICAgeDEgLSBNYXRoLmNvcyhhbmcgLSAwLjQ1KSAqIDgsXG4gICAgICB5MSAtIE1hdGguc2luKGFuZyAtIDAuNDUpICogOCxcbiAgICAgIHgxIC0gTWF0aC5jb3MoYW5nICsgMC40NSkgKiA4LFxuICAgICAgeTEgLSBNYXRoLnNpbihhbmcgKyAwLjQ1KSAqIDhcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZUxhYmVsKFxuICAgIGtleTogc3RyaW5nLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbGJsID0gdGhpcy5mYmRMYWJlbHNba2V5XTtcbiAgICBpZiAoIWxibCB8fCAhdGhpcy5sYXlvdXQpIHJldHVybjtcbiAgICBjb25zdCBwYWRYID0gNTY7XG4gICAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1heChwYWRYLCBNYXRoLm1pbih0aGlzLmxheW91dC53IC0gcGFkWCwgeCkpO1xuICAgIGNvbnN0IGNsYW1wZWRZID0gTWF0aC5tYXgoNzAsIE1hdGgubWluKHRoaXMubGF5b3V0LmggLSAxMTUsIHkpKTtcbiAgICBsYmwuc2V0VGV4dCh0ZXh0KS5zZXRDb2xvcihjb2xvcikuc2V0UG9zaXRpb24oY2xhbXBlZFgsIGNsYW1wZWRZKS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgR1JBVklUWSwgTUlOX0xJRlRfQUNDRUwgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBQaHlzaWNzU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQaHlzaWNzKFxuICBzbGFiTWFzc0tnOiBudW1iZXIsXG4gIGNvdW50ZXJ3ZWlnaHRLZzogbnVtYmVyLFxuICBhbmdsZURlZzogbnVtYmVyLFxuICBtdTogbnVtYmVyLFxuICBtYXhUZW5zaW9uTjogbnVtYmVyLFxuICBtYXhTYWZlQWNjZWw6IG51bWJlclxuKTogUGh5c2ljc1NuYXBzaG90IHtcbiAgY29uc3QgZyA9IEdSQVZJVFk7XG4gIGNvbnN0IGFuZ2xlUmFkID0gKGFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODA7XG4gIGNvbnN0IGdyYXZpdHlOID0gc2xhYk1hc3NLZyAqIGc7XG4gIGNvbnN0IGdyYXZpdHlQYXJhbGxlbE4gPSBncmF2aXR5TiAqIE1hdGguc2luKGFuZ2xlUmFkKTtcbiAgY29uc3Qgbm9ybWFsTiA9IGdyYXZpdHlOICogTWF0aC5jb3MoYW5nbGVSYWQpO1xuICBjb25zdCBtYXhGcmljdGlvbk4gPSBtdSAqIG5vcm1hbE47XG4gIGNvbnN0IGNvdW50ZXJ3ZWlnaHROID0gY291bnRlcndlaWdodEtnICogZztcblxuICBjb25zdCB0b3RhbE1hc3MgPSBzbGFiTWFzc0tnICsgY291bnRlcndlaWdodEtnO1xuXG4gIGxldCBtb3Rpb25JbnRlbnQ6ICd1cGhpbGwnIHwgJ2Rvd25oaWxsJyB8ICdzdGF0aWMnID0gJ3N0YXRpYyc7XG4gIGxldCBmcmljdGlvbk4gPSAwOyAvLyBzaWduZWQ6ICsgdXBoaWxsLCAtIGRvd25oaWxsXG4gIGxldCBuZXRGb3JjZU4gPSAwOyAvLyArIHVwaGlsbCwgLSBkb3duaGlsbFxuICBsZXQgYWNjZWxNczIgPSAwO1xuICBsZXQgdGVuc2lvbk4gPSBjb3VudGVyd2VpZ2h0TjtcblxuICBpZiAoY291bnRlcndlaWdodE4gPiBncmF2aXR5UGFyYWxsZWxOICsgbWF4RnJpY3Rpb25OKSB7XG4gICAgLy8gTW92ZXMgdXBoaWxsXG4gICAgbW90aW9uSW50ZW50ID0gJ3VwaGlsbCc7XG4gICAgZnJpY3Rpb25OID0gLW1heEZyaWN0aW9uTjsgLy8gb3Bwb3NlcyB1cGhpbGwgbW90aW9uIC0+IHBvaW50cyBkb3duaGlsbFxuICAgIG5ldEZvcmNlTiA9IGNvdW50ZXJ3ZWlnaHROIC0gZ3Jhdml0eVBhcmFsbGVsTiAtIG1heEZyaWN0aW9uTjtcbiAgICBhY2NlbE1zMiA9IG5ldEZvcmNlTiAvIHRvdGFsTWFzcztcbiAgICB0ZW5zaW9uTiA9IGNvdW50ZXJ3ZWlnaHRLZyAqIChnIC0gYWNjZWxNczIpO1xuICB9IGVsc2UgaWYgKGNvdW50ZXJ3ZWlnaHROIDwgZ3Jhdml0eVBhcmFsbGVsTiAtIG1heEZyaWN0aW9uTikge1xuICAgIC8vIFNsaWRlcyBkb3duaGlsbCAocnVuYXdheSlcbiAgICBtb3Rpb25JbnRlbnQgPSAnZG93bmhpbGwnO1xuICAgIGZyaWN0aW9uTiA9IG1heEZyaWN0aW9uTjsgLy8gb3Bwb3NlcyBkb3duaGlsbCBtb3Rpb24gLT4gcG9pbnRzIHVwaGlsbFxuICAgIG5ldEZvcmNlTiA9IGNvdW50ZXJ3ZWlnaHROIC0gZ3Jhdml0eVBhcmFsbGVsTiArIG1heEZyaWN0aW9uTjsgLy8gbmVnYXRpdmVcbiAgICBhY2NlbE1zMiA9IG5ldEZvcmNlTiAvIHRvdGFsTWFzczsgLy8gbmVnYXRpdmVcbiAgICB0ZW5zaW9uTiA9IGNvdW50ZXJ3ZWlnaHRLZyAqIChnIC0gYWNjZWxNczIpOyAvLyA+IE1fYyAqIGcgc2luY2UgYSA8IDBcbiAgfSBlbHNlIHtcbiAgICAvLyBTdGF0aWMgZXF1aWxpYnJpdW0gKGZyaWN0aW9uIGJhbGFuY2VzIHRoZSBkaWZmZXJlbmNlKVxuICAgIG1vdGlvbkludGVudCA9ICdzdGF0aWMnO1xuICAgIGZyaWN0aW9uTiA9IGdyYXZpdHlQYXJhbGxlbE4gLSBjb3VudGVyd2VpZ2h0TjtcbiAgICBuZXRGb3JjZU4gPSAwO1xuICAgIGFjY2VsTXMyID0gMDtcbiAgICB0ZW5zaW9uTiA9IGNvdW50ZXJ3ZWlnaHROO1xuICB9XG5cbiAgY29uc3QgZXhjZWVkc1dpbmNoID0gdGVuc2lvbk4gPiBtYXhUZW5zaW9uTjtcbiAgY29uc3Qgb3ZlcnNwZWVkID0gYWNjZWxNczIgPiBtYXhTYWZlQWNjZWw7XG4gIGNvbnN0IHNhZmVMaWZ0ID1cbiAgICAhZXhjZWVkc1dpbmNoICYmICFvdmVyc3BlZWQgJiYgYWNjZWxNczIgPj0gTUlOX0xJRlRfQUNDRUw7XG5cbiAgcmV0dXJuIHtcbiAgICBnLFxuICAgIHNsYWJNYXNzS2csXG4gICAgY291bnRlcndlaWdodEtnLFxuICAgIGFuZ2xlRGVnLFxuICAgIGFuZ2xlUmFkLFxuICAgIG11LFxuICAgIGdyYXZpdHlOLFxuICAgIGdyYXZpdHlQYXJhbGxlbE4sXG4gICAgbm9ybWFsTixcbiAgICBtYXhGcmljdGlvbk4sXG4gICAgZnJpY3Rpb25OLFxuICAgIGNvdW50ZXJ3ZWlnaHROLFxuICAgIHRlbnNpb25OLFxuICAgIG5ldEZvcmNlTixcbiAgICBhY2NlbE1zMixcbiAgICBtb3Rpb25JbnRlbnQsXG4gICAgZXhjZWVkc1dpbmNoLFxuICAgIG92ZXJzcGVlZCxcbiAgICBzYWZlTGlmdCxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBMRVZFTFMsIFdJTkNIX1RJRVJTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgRmJkRGlzcGxheU1vZGUsIExldmVsQ29uZmlnLCBQaHlzaWNzU25hcHNob3QsIFNpbVBoYXNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVWlIYW5kbGVycyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uQWRqdXN0TWM6IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNldE1jOiAoa2c6IG51bWJlcikgPT4gdm9pZDtcbiAgb25BZGp1c3RBbmdsZTogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU2V0QW5nbGU6IChkZWc6IG51bWJlcikgPT4gdm9pZDtcbiAgb25SZWxlYXNlQnJha2U6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRBdHRlbXB0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZUZiZDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5TaG9wOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVdpbmNoOiAodGllcjogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlBbGw6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lVUkge1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkTGV2ZWxOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLW51bScpITtcbiAgcHJpdmF0ZSBodWRMZXZlbE5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLW5hbWUnKSE7XG4gIHByaXZhdGUgaHVkVHJhY2tCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdHJhY2stYmFkZ2UnKSE7XG4gIHByaXZhdGUgaHVkU2xhYk1hc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNsYWItbWFzcycpITtcbiAgcHJpdmF0ZSBodWROZXRGb3JjZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbmV0LWZvcmNlJykhO1xuICBwcml2YXRlIGh1ZFdpbmNoVGllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2luY2gtdGllcicpITtcbiAgcHJpdmF0ZSBodWRDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkaXRzJykhO1xuXG4gIHByaXZhdGUgYnRuRmJkVG9nZ2xlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1mYmQtdG9nZ2xlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2hvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hvcCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN0cmxNY1ZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLW1jLXZhbCcpITtcbiAgcHJpdmF0ZSBzbGlkZXJNYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbWMnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0bk1jTTUwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tYy1tNTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NY00xMCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWMtbTEwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWNQMTAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1jLXAxMCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1jUDUwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tYy1wNTAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN0cmxBbmdsZVZhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLWFuZ2xlLXZhbCcpITtcbiAgcHJpdmF0ZSBzbGlkZXJBbmdsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItYW5nbGUnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIGJ0bkFuZ00gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFuZy1tJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQW5nUCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYW5nLXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN0cmxUZW5zaW9uVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtdGVuc2lvbi12YWwnKSE7XG4gIHByaXZhdGUgdGVuc2lvbkJhckZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVuc2lvbi1iYXItZmlsbCcpITtcbiAgcHJpdmF0ZSBjdHJsQWNjZWxQcmV2aWV3ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2N0cmwtYWNjZWwtcHJldmlldycpITtcblxuICBwcml2YXRlIGJ0blJlbGVhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbGVhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN0YWxsVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbGwtdG9hc3QnKSE7XG4gIHByaXZhdGUgc3RhbGxIaWRlVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1iYWNrZHJvcCcpITtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICBwcml2YXRlIG1vZGFsQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ib2R5JykhO1xuICBwcml2YXRlIG1vZGFsUGh5c2ljcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1waHlzaWNzJykhO1xuICBwcml2YXRlIG1vZGFsU2hvcEdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc2hvcC1ncmlkJykhO1xuICBwcml2YXRlIG1vZGFsQWN0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1hY3Rpb25zJykhO1xuXG4gIHByaXZhdGUgaGFuZGxlcnM6IFVpSGFuZGxlcnM7XG5cbiAgY29uc3RydWN0b3IoaGFuZGxlcnM6IFVpSGFuZGxlcnMpIHtcbiAgICB0aGlzLmhhbmRsZXJzID0gaGFuZGxlcnM7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25TdGFydCgpKTtcbiAgICB0aGlzLmJ0bk1jTTUwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVycy5vbkFkanVzdE1jKC01MCkpO1xuICAgIHRoaXMuYnRuTWNNMTAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQWRqdXN0TWMoLTEwKSk7XG4gICAgdGhpcy5idG5NY1AxMC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25BZGp1c3RNYygxMCkpO1xuICAgIHRoaXMuYnRuTWNQNTAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQWRqdXN0TWMoNTApKTtcbiAgICB0aGlzLnNsaWRlck1jLmFkZEV2ZW50TGlzdGVuZXIoJ2lucHV0JywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVycy5vblNldE1jKE51bWJlcih0aGlzLnNsaWRlck1jLnZhbHVlKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkFuZ00uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQWRqdXN0QW5nbGUoLTIpKTtcbiAgICB0aGlzLmJ0bkFuZ1AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uQWRqdXN0QW5nbGUoMikpO1xuICAgIHRoaXMuc2xpZGVyQW5nbGUuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uU2V0QW5nbGUoTnVtYmVyKHRoaXMuc2xpZGVyQW5nbGUudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVsZWFzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25SZWxlYXNlQnJha2UoKSk7XG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25SZXNldEF0dGVtcHQoKSk7XG4gICAgdGhpcy5idG5GYmRUb2dnbGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlRmJkKCkpO1xuICAgIHRoaXMuYnRuU2hvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuaGFuZGxlcnMub25PcGVuU2hvcCgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMudGl0bGVTY3JlZW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXZpc2libGUpO1xuICAgIHRoaXMudWlMYXllci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB2aXNpYmxlKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQocGFyYW1zOiB7XG4gICAgbGV2ZWw6IExldmVsQ29uZmlnO1xuICAgIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgICB3aW5jaFRpZXI6IG51bWJlcjtcbiAgICBjcmVkaXRzOiBudW1iZXI7XG4gICAgc25hcDogUGh5c2ljc1NuYXBzaG90O1xuICAgIHBoYXNlOiBTaW1QaGFzZTtcbiAgICBmYmRNb2RlOiBGYmREaXNwbGF5TW9kZTtcbiAgICBtdXRlZDogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IHsgbGV2ZWwsIGxldmVsSW5kZXgsIHdpbmNoVGllciwgY3JlZGl0cywgc25hcCwgcGhhc2UsIGZiZE1vZGUsIG11dGVkIH0gPSBwYXJhbXM7XG4gICAgY29uc3Qgd2luY2ggPSBXSU5DSF9USUVSU1t3aW5jaFRpZXJdIHx8IFdJTkNIX1RJRVJTWzBdO1xuXG4gICAgdGhpcy5odWRMZXZlbE51bS50ZXh0Q29udGVudCA9IGBMZXZlbCAke2xldmVsSW5kZXggKyAxfSAvICR7TEVWRUxTLmxlbmd0aH1gO1xuICAgIHRoaXMuaHVkTGV2ZWxOYW1lLnRleHRDb250ZW50ID0gbGV2ZWwubmFtZTtcblxuICAgIGlmIChsZXZlbC53ZXRMb3dlciAmJiBsZXZlbC53ZXRVcHBlcikge1xuICAgICAgdGhpcy5odWRUcmFja0JhZGdlLnRleHRDb250ZW50ID0gYFdFVCBcdTAzQkM9JHtsZXZlbC5tdUxvd2VyLnRvRml4ZWQoMil9YDtcbiAgICAgIHRoaXMuaHVkVHJhY2tCYWRnZS5jbGFzc05hbWUgPSAnYmFkZ2UgYmFkZ2Utd2V0JztcbiAgICB9IGVsc2UgaWYgKGxldmVsLndldFVwcGVyKSB7XG4gICAgICB0aGlzLmh1ZFRyYWNrQmFkZ2UudGV4dENvbnRlbnQgPSBgTUlYRUQgXHUwM0JDPSR7bGV2ZWwubXVMb3dlci50b0ZpeGVkKDIpfVx1MjE5MiR7bGV2ZWwubXVVcHBlci50b0ZpeGVkKDIpfWA7XG4gICAgICB0aGlzLmh1ZFRyYWNrQmFkZ2UuY2xhc3NOYW1lID0gJ2JhZGdlIGJhZGdlLXdldCc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkVHJhY2tCYWRnZS50ZXh0Q29udGVudCA9IGBEUlkgXHUwM0JDPSR7bGV2ZWwubXVMb3dlci50b0ZpeGVkKDIpfWA7XG4gICAgICB0aGlzLmh1ZFRyYWNrQmFkZ2UuY2xhc3NOYW1lID0gJ2JhZGdlIGJhZGdlLWRyeSc7XG4gICAgfVxuXG4gICAgdGhpcy5odWRTbGFiTWFzcy50ZXh0Q29udGVudCA9IGAke2xldmVsLnNsYWJNYXNzS2d9IGtnYDtcbiAgICBjb25zdCBuZXRSb3VuZGVkID0gTWF0aC5yb3VuZChzbmFwLm5ldEZvcmNlTik7XG4gICAgdGhpcy5odWROZXRGb3JjZS50ZXh0Q29udGVudCA9IGAke25ldFJvdW5kZWQgPj0gMCA/ICcrJyA6ICcnfSR7bmV0Um91bmRlZH0gTmA7XG4gICAgdGhpcy5odWROZXRGb3JjZS5zdHlsZS5jb2xvciA9XG4gICAgICBzbmFwLmV4Y2VlZHNXaW5jaCB8fCBzbmFwLm92ZXJzcGVlZCB8fCBzbmFwLm1vdGlvbkludGVudCA9PT0gJ2Rvd25oaWxsJ1xuICAgICAgICA/ICcjZmY3YTZlJ1xuICAgICAgICA6IHNuYXAuc2FmZUxpZnRcbiAgICAgICAgICA/ICcjN2VmMmFlJ1xuICAgICAgICAgIDogJyNmNmM5NmInO1xuXG4gICAgdGhpcy5odWRXaW5jaFRpZXIudGV4dENvbnRlbnQgPSBgJHt3aW5jaC5zaG9ydE5hbWV9ICgke3dpbmNoLm1heFRlbnNpb25OfSBOKWA7XG4gICAgdGhpcy5odWRDcmVkaXRzLnRleHRDb250ZW50ID0gYCR7Y3JlZGl0c30gQ3JgO1xuXG4gICAgdGhpcy5idG5GYmRUb2dnbGUudGV4dENvbnRlbnQgPVxuICAgICAgZmJkTW9kZSA9PT0gJ3ZhbHVlcydcbiAgICAgICAgPyAnRkJEOiBWYWx1ZXMnXG4gICAgICAgIDogZmJkTW9kZSA9PT0gJ3N5bWJvbHMnXG4gICAgICAgICAgPyAnRkJEOiBMYWJlbHMnXG4gICAgICAgICAgOiAnRkJEOiBPZmYnO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ0F1ZGlvOiBPZmYnIDogJ0F1ZGlvOiBPbic7XG5cbiAgICAvLyBDb3VudGVyd2VpZ2h0IGNvbnRyb2xzXG4gICAgdGhpcy5jdHJsTWNWYWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNvdW50ZXJ3ZWlnaHRLZ30ga2dgO1xuICAgIHRoaXMuc2xpZGVyTWMubWF4ID0gU3RyaW5nKE1hdGgubWF4KDQwMCwgTWF0aC5yb3VuZChsZXZlbC5zbGFiTWFzc0tnICogMS4yNSkpKTtcbiAgICB0aGlzLnNsaWRlck1jLnZhbHVlID0gU3RyaW5nKHNuYXAuY291bnRlcndlaWdodEtnKTtcblxuICAgIGNvbnN0IGVkaXRhYmxlID0gcGhhc2UgPT09ICdyZWFkeScgfHwgcGhhc2UgPT09ICdzdGFsbGVkJztcbiAgICB0aGlzLmJ0bk1jTTUwLmRpc2FibGVkID0gIWVkaXRhYmxlO1xuICAgIHRoaXMuYnRuTWNNMTAuZGlzYWJsZWQgPSAhZWRpdGFibGU7XG4gICAgdGhpcy5idG5NY1AxMC5kaXNhYmxlZCA9ICFlZGl0YWJsZTtcbiAgICB0aGlzLmJ0bk1jUDUwLmRpc2FibGVkID0gIWVkaXRhYmxlO1xuICAgIHRoaXMuc2xpZGVyTWMuZGlzYWJsZWQgPSAhZWRpdGFibGU7XG5cbiAgICAvLyBBbmdsZSBjb250cm9sc1xuICAgIHRoaXMuY3RybEFuZ2xlVmFsLnRleHRDb250ZW50ID0gbGV2ZWwuYW5nbGVBZGp1c3RhYmxlXG4gICAgICA/IGAke3NuYXAuYW5nbGVEZWd9XHUwMEIwYFxuICAgICAgOiBgJHtzbmFwLmFuZ2xlRGVnfVx1MDBCMCAoRml4ZWQpYDtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLm1pbiA9IFN0cmluZyhsZXZlbC5taW5BbmdsZURlZyk7XG4gICAgdGhpcy5zbGlkZXJBbmdsZS5tYXggPSBTdHJpbmcobGV2ZWwubWF4QW5nbGVEZWcpO1xuICAgIHRoaXMuc2xpZGVyQW5nbGUudmFsdWUgPSBTdHJpbmcoc25hcC5hbmdsZURlZyk7XG4gICAgY29uc3QgYW5nbGVFZGl0YWJsZSA9IGVkaXRhYmxlICYmIGxldmVsLmFuZ2xlQWRqdXN0YWJsZTtcbiAgICB0aGlzLmJ0bkFuZ00uZGlzYWJsZWQgPSAhYW5nbGVFZGl0YWJsZTtcbiAgICB0aGlzLmJ0bkFuZ1AuZGlzYWJsZWQgPSAhYW5nbGVFZGl0YWJsZTtcbiAgICB0aGlzLnNsaWRlckFuZ2xlLmRpc2FibGVkID0gIWFuZ2xlRWRpdGFibGU7XG5cbiAgICAvLyBUZW5zaW9uIG1ldGVyXG4gICAgY29uc3QgdFJvdW5kZWQgPSBNYXRoLnJvdW5kKHNuYXAudGVuc2lvbk4pO1xuICAgIHRoaXMuY3RybFRlbnNpb25WYWwudGV4dENvbnRlbnQgPSBgJHt0Um91bmRlZH0gLyAke3dpbmNoLm1heFRlbnNpb25OfSBOYDtcbiAgICBjb25zdCBwY3QgPSBNYXRoLm1pbigxMDAsIChzbmFwLnRlbnNpb25OIC8gd2luY2gubWF4VGVuc2lvbk4pICogMTAwKTtcbiAgICB0aGlzLnRlbnNpb25CYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy50ZW5zaW9uQmFyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHNuYXAuZXhjZWVkc1dpbmNoXG4gICAgICAgID8gJyNlODRiM2MnXG4gICAgICAgIDogcGN0ID4gODJcbiAgICAgICAgICA/ICcjZmZhZTM0J1xuICAgICAgICAgIDogJyM0Y2M5NzgnO1xuXG4gICAgLy8gQWNjZWxlcmF0aW9uIHByZXZpZXdcbiAgICBpZiAoc25hcC5leGNlZWRzV2luY2gpIHtcbiAgICAgIHRoaXMuY3RybEFjY2VsUHJldmlldy50ZXh0Q29udGVudCA9ICdXQVJOSU5HOiBFeGNlZWRzIFdpbmNoIExpbWl0ISc7XG4gICAgICB0aGlzLmN0cmxBY2NlbFByZXZpZXcuc3R5bGUuY29sb3IgPSAnI2ZmN2E2ZSc7XG4gICAgfSBlbHNlIGlmIChzbmFwLm1vdGlvbkludGVudCA9PT0gJ3N0YXRpYycpIHtcbiAgICAgIHRoaXMuY3RybEFjY2VsUHJldmlldy50ZXh0Q29udGVudCA9ICdTdGF0aWMgRXF1aWxpYnJpdW0gKGEgPSAwLjAwIG0vc1x1MDBCMiknO1xuICAgICAgdGhpcy5jdHJsQWNjZWxQcmV2aWV3LnN0eWxlLmNvbG9yID0gJyNmNmM5NmInO1xuICAgIH0gZWxzZSBpZiAoc25hcC5tb3Rpb25JbnRlbnQgPT09ICdkb3duaGlsbCcpIHtcbiAgICAgIHRoaXMuY3RybEFjY2VsUHJldmlldy50ZXh0Q29udGVudCA9IGBTbGlkZSBSaXNrISBhID0gJHtzbmFwLmFjY2VsTXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMmA7XG4gICAgICB0aGlzLmN0cmxBY2NlbFByZXZpZXcuc3R5bGUuY29sb3IgPSAnI2ZmN2E2ZSc7XG4gICAgfSBlbHNlIGlmIChzbmFwLm92ZXJzcGVlZCkge1xuICAgICAgdGhpcy5jdHJsQWNjZWxQcmV2aWV3LnRleHRDb250ZW50ID0gYE92ZXJzcGVlZCEgYSA9ICske3NuYXAuYWNjZWxNczIudG9GaXhlZCgyKX0gbS9zXHUwMEIyYDtcbiAgICAgIHRoaXMuY3RybEFjY2VsUHJldmlldy5zdHlsZS5jb2xvciA9ICcjZmZhZTM0JztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jdHJsQWNjZWxQcmV2aWV3LnRleHRDb250ZW50ID0gYFNhZmUgTGlmdDogYSA9ICske3NuYXAuYWNjZWxNczIudG9GaXhlZCgyKX0gbS9zXHUwMEIyYDtcbiAgICAgIHRoaXMuY3RybEFjY2VsUHJldmlldy5zdHlsZS5jb2xvciA9ICcjN2VmMmFlJztcbiAgICB9XG5cbiAgICB0aGlzLmJ0blJlbGVhc2UuZGlzYWJsZWQgPSAhZWRpdGFibGU7XG4gICAgdGhpcy5idG5SZWxlYXNlLnRleHRDb250ZW50ID0gcGhhc2UgPT09ICdsaWZ0aW5nJyA/ICdMaWZ0aW5nLi4uJyA6ICdSZWxlYXNlIEJyYWtlJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93U3RhbGxUb2FzdChtc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc3RhbGxUb2FzdC50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLnN0YWxsVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuc3RhbGxIaWRlVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5zdGFsbEhpZGVUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuc3RhbGxIaWRlVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnN0YWxsVG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YWxsSGlkZVRpbWVyID0gbnVsbDtcbiAgICB9LCAzMjAwKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dPdXRjb21lTW9kYWwocGFyYW1zOiB7XG4gICAgb3V0Y29tZTogJ3N1Y2Nlc3MnIHwgJ3NuYXBwZWQnIHwgJ3J1bmF3YXlfZG93bicgfCAncnVuYXdheV91cCc7XG4gICAgc25hcDogUGh5c2ljc1NuYXBzaG90O1xuICAgIGxldmVsOiBMZXZlbENvbmZpZztcbiAgICBsZXZlbEluZGV4OiBudW1iZXI7XG4gICAgd2luY2hUaWVyOiBudW1iZXI7XG4gICAgY3JlZGl0c0Vhcm5lZDogbnVtYmVyO1xuICAgIHByZWNpc2lvbkJvbnVzOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICBjb25zdCB7IG91dGNvbWUsIHNuYXAsIGxldmVsLCBsZXZlbEluZGV4LCB3aW5jaFRpZXIsIGNyZWRpdHNFYXJuZWQsIHByZWNpc2lvbkJvbnVzIH0gPSBwYXJhbXM7XG4gICAgY29uc3Qgd2luY2ggPSBXSU5DSF9USUVSU1t3aW5jaFRpZXJdIHx8IFdJTkNIX1RJRVJTWzBdO1xuICAgIGNvbnN0IGlzRmluYWxMZXZlbCA9IGxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG5cbiAgICB0aGlzLm1vZGFsU2hvcEdyaWQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFBoeXNpY3MuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbEFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAob3V0Y29tZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBpc0ZpbmFsTGV2ZWxcbiAgICAgICAgPyAnTWFzdGVyIFF1YXJyeSBDb21wbGV0ZSEnXG4gICAgICAgIDogYExpZnQgQ29tcGxldGUgXHUyMDE0ICR7bGV2ZWwubmFtZX1gO1xuICAgICAgdGhpcy5tb2RhbFRpdGxlLnN0eWxlLmNvbG9yID0gJyM3ZWYyYWUnO1xuICAgICAgY29uc3QgYm9udXNUZXh0ID1cbiAgICAgICAgcHJlY2lzaW9uQm9udXMgPiAwXG4gICAgICAgICAgPyBgICgrJHtwcmVjaXNpb25Cb251c30gQ3IgUHJlY2lzaW9uIEJhbGFuY2UgQm9udXMhKWBcbiAgICAgICAgICA6ICcnO1xuICAgICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSBpc0ZpbmFsTGV2ZWxcbiAgICAgICAgPyBgVGhlIG1vbnVtZW50YWwgJHtsZXZlbC5zbGFiTWFzc0tnfSBrZyBtYXJibGUgb2JlbGlzayByZXN0cyBzYWZlbHkgb24gdGhlIHRvcCB0ZXJyYWNlISBFYXJuZWQgJHtjcmVkaXRzRWFybmVkfSBDciR7Ym9udXNUZXh0fS5gXG4gICAgICAgIDogYFNtb290aCBjb250cm9sbGVkIGFzY2VudCEgVGhlIHF1YXJyeSBiZWxsIHJpbmdzIGFzIHRoZSAke2xldmVsLnNsYWJNYXNzS2d9IGtnIG1hcmJsZSBzbGFiIGxhbmRzIG9uIHRoZSB1cHBlciB0ZXJyYWNlLiBFYXJuZWQgJHtjcmVkaXRzRWFybmVkfSBDciR7Ym9udXNUZXh0fS5gO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZSA9PT0gJ3NuYXBwZWQnKSB7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnQ2FibGUgU25hcHBlZCEnO1xuICAgICAgdGhpcy5tb2RhbFRpdGxlLnN0eWxlLmNvbG9yID0gJyNmZjdhNmUnO1xuICAgICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSBgQ2FibGUgdGVuc2lvbiAoJHtNYXRoLnJvdW5kKHNuYXAudGVuc2lvbk4pfSBOKSBleGNlZWRlZCB5b3VyICR7d2luY2guc2hvcnROYW1lfSB3aW5jaCBsaW1pdCAoJHt3aW5jaC5tYXhUZW5zaW9uTn0gTikuICR7bGV2ZWwuaGludH1gO1xuICAgIH0gZWxzZSBpZiAob3V0Y29tZSA9PT0gJ3J1bmF3YXlfZG93bicpIHtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdSdW5hd2F5IERvd25oaWxsIFNsaWRlISc7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUuc3R5bGUuY29sb3IgPSAnI2ZmN2E2ZSc7XG4gICAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IGBEb3duaGlsbCBncmF2aXR5ICgke01hdGgucm91bmQoc25hcC5ncmF2aXR5UGFyYWxsZWxOKX0gTikgb3ZlcnBvd2VyZWQgY291bnRlcndlaWdodCArIGZyaWN0aW9uLCBzZW5kaW5nIHRoZSBzbGFiIG9mZiB0aGUgY2xpZmYgZWRnZSEgQWRkIG1vcmUgY291bnRlcndlaWdodC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSAnT3ZlcnNwZWVkIENyYXNoISc7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUuc3R5bGUuY29sb3IgPSAnI2ZmYWUzNCc7XG4gICAgICB0aGlzLm1vZGFsQm9keS50ZXh0Q29udGVudCA9IGBUb28gbXVjaCBjb3VudGVyd2VpZ2h0IGFjY2VsZXJhdGVkIHRoZSBzbGFiIGF0ICske3NuYXAuYWNjZWxNczIudG9GaXhlZCgyKX0gbS9zXHUwMEIyIChzYWZlIG1heCAke2xldmVsLm1heFNhZmVBY2NlbC50b0ZpeGVkKDEpfSBtL3NcdTAwQjIpLCBsYXVuY2hpbmcgaXQgcGFzdCB0aGUgdXBwZXIgcHVsbGV5ISBSZWR1Y2UgTV9jLmA7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbFBoeXNpY3MuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdj5tZyBzaW4gXHUwM0I4OiA8c3Ryb25nPiR7TWF0aC5yb3VuZChzbmFwLmdyYXZpdHlQYXJhbGxlbE4pfSBOPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2Pk5vcm1hbCBOOiA8c3Ryb25nPiR7TWF0aC5yb3VuZChzbmFwLm5vcm1hbE4pfSBOPC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2PkZyaWN0aW9uIGY6IDxzdHJvbmc+JHtNYXRoLnJvdW5kKE1hdGguYWJzKHNuYXAuZnJpY3Rpb25OKSl9IE48L3N0cm9uZz48L2Rpdj5cbiAgICAgIDxkaXY+VGVuc2lvbiBUOiA8c3Ryb25nPiR7TWF0aC5yb3VuZChzbmFwLnRlbnNpb25OKX0gTjwvc3Ryb25nPjwvZGl2PlxuICAgIGA7XG5cbiAgICBpZiAob3V0Y29tZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgICBjb25zdCBzaG9wQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBzaG9wQnRuLmNsYXNzTmFtZSA9ICdidG4nO1xuICAgICAgc2hvcEJ0bi50ZXh0Q29udGVudCA9ICdXaW5jaCBTaG9wJztcbiAgICAgIHNob3BCdG4ub25jbGljayA9ICgpID0+IHRoaXMuaGFuZGxlcnMub25PcGVuU2hvcCgpO1xuICAgICAgdGhpcy5tb2RhbEFjdGlvbnMuYXBwZW5kQ2hpbGQoc2hvcEJ0bik7XG5cbiAgICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIG5leHRCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gaXNGaW5hbExldmVsID8gJ1BsYXkgQWdhaW4nIDogJ05leHQgUXVhcnJ5IExldmVsJztcbiAgICAgIG5leHRCdG4ub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgdGhpcy5oaWRlTW9kYWwoKTtcbiAgICAgICAgaWYgKGlzRmluYWxMZXZlbCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlcnMub25SZXBsYXlBbGwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZXJzLm9uTmV4dExldmVsKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChuZXh0QnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2hvcEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgc2hvcEJ0bi5jbGFzc05hbWUgPSAnYnRuJztcbiAgICAgIHNob3BCdG4udGV4dENvbnRlbnQgPSAnV2luY2ggU2hvcCc7XG4gICAgICBzaG9wQnRuLm9uY2xpY2sgPSAoKSA9PiB0aGlzLmhhbmRsZXJzLm9uT3BlblNob3AoKTtcbiAgICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZENoaWxkKHNob3BCdG4pO1xuXG4gICAgICBjb25zdCByZXRyeUJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgcmV0cnlCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgICByZXRyeUJ0bi50ZXh0Q29udGVudCA9ICdSZXRyeSBMaWZ0JztcbiAgICAgIHJldHJ5QnRuLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25SZXNldEF0dGVtcHQoKTtcbiAgICAgIH07XG4gICAgICB0aGlzLm1vZGFsQWN0aW9ucy5hcHBlbmRDaGlsZChyZXRyeUJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dTaG9wTW9kYWwoY3JlZGl0czogbnVtYmVyLCBjdXJyZW50VGllcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ0FsbG95IFdpbmNoIFVwZ3JhZGUgU2hvcCc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnN0eWxlLmNvbG9yID0gJyNmNmM5NmInO1xuICAgIHRoaXMubW9kYWxCb2R5LnRleHRDb250ZW50ID0gYEF2YWlsYWJsZSBRdWFycnkgQ3JlZGl0czogJHtjcmVkaXRzfSBDci4gVXBncmFkZSB5b3VyIHN0ZWVsIGNhYmxlICYgd2luY2ggZHJ1bSB0byBoYXVsIGhlYXZpZXIgc2xhYnMgdXAgc3RlZXBlciBjbGlmZnMuYDtcbiAgICB0aGlzLm1vZGFsUGh5c2ljcy5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsU2hvcEdyaWQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFNob3BHcmlkLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCB0aWVyIG9mIFdJTkNIX1RJRVJTKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjb25zdCBvd25lZCA9IGN1cnJlbnRUaWVyID49IHRpZXIudGllcjtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHNob3AtY2FyZCR7Y3VycmVudFRpZXIgPT09IHRpZXIudGllciA/ICcgZXF1aXBwZWQnIDogJyd9YDtcblxuICAgICAgY29uc3QgaW5mbyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaW5mby5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzaG9wLW5hbWVcIj4ke3RpZXIubmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInNob3Atc3BlY1wiPk1heCBUZW5zaW9uOiAke3RpZXIubWF4VGVuc2lvbk59IE48L2Rpdj5cbiAgICAgICAgPGRpdiBzdHlsZT1cImZvbnQtc2l6ZToxMnB4O2NvbG9yOiNjYmI5OWE7bWFyZ2luLXRvcDo0cHg7XCI+JHt0aWVyLmRlc2NyaXB0aW9ufTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaW5mbyk7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGlmIChvd25lZCkge1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2J0biBidG4tc20nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBjdXJyZW50VGllciA9PT0gdGllci50aWVyID8gJ0VxdWlwcGVkJyA6ICdPd25lZCc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBjYW5BZmZvcmQgPSBjcmVkaXRzID49IHRpZXIuY29zdCAmJiB0aWVyLnRpZXIgPT09IGN1cnJlbnRUaWVyICsgMTtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGNhbkFmZm9yZCA/ICdidG4gYnRuLXByaW1hcnkgYnRuLXNtJyA6ICdidG4gYnRuLXNtJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID1cbiAgICAgICAgICB0aWVyLnRpZXIgPiBjdXJyZW50VGllciArIDFcbiAgICAgICAgICAgID8gYFVubG9jayBNayAke3RpZXIudGllcn0gRmlyc3RgXG4gICAgICAgICAgICA6IGBCdXkgKCR7dGllci5jb3N0fSBDcilgO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgICBidG4ub25jbGljayA9ICgpID0+IHRoaXMuaGFuZGxlcnMub25CdXlXaW5jaCh0aWVyLnRpZXIpO1xuICAgICAgfVxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5tb2RhbFNob3BHcmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGNsb3NlQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgY2xvc2VCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgY2xvc2VCdG4udGV4dENvbnRlbnQgPSAnQmFjayB0byBRdWFycnknO1xuICAgIGNsb3NlQnRuLm9uY2xpY2sgPSAoKSA9PiB0aGlzLmhpZGVNb2RhbCgpO1xuICAgIHRoaXMubW9kYWxBY3Rpb25zLmFwcGVuZENoaWxkKGNsb3NlQnRuKTtcblxuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdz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
