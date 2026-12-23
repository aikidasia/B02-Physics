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

  // ../tmp/pf-build-phaser-shim-ClPVok/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ClPVok/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "mhn_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    tokens: 0,
    upgrades: {
      alloyHull: false,
      highTorqueCoil: false,
      auxFuelTank: false
    },
    bestEmblems: {},
    bestScores: {},
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function readFallback(key) {
    try {
      const raw = window.localStorage?.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
    }
    const mem = memoryStore.get(key);
    if (mem) {
      try {
        return JSON.parse(mem);
      } catch {
        return null;
      }
    }
    return null;
  }
  function writeFallback(key, value) {
    const serialized = JSON.stringify(value);
    memoryStore.set(key, serialized);
    try {
      window.localStorage?.setItem(key, serialized);
    } catch {
    }
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const rawUpgrades = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    const bestEmblems = {};
    if (obj.bestEmblems && typeof obj.bestEmblems === "object") {
      for (const [k, v] of Object.entries(obj.bestEmblems)) {
        const id = Number(k);
        if (Number.isFinite(id) && (v === "bronze" || v === "silver" || v === "gold" || v === "none")) {
          bestEmblems[id] = v;
        }
      }
    }
    const bestScores = {};
    if (obj.bestScores && typeof obj.bestScores === "object") {
      for (const [k, v] of Object.entries(obj.bestScores)) {
        const id = Number(k);
        if (Number.isFinite(id) && typeof v === "number" && Number.isFinite(v)) {
          bestScores[id] = v;
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedLevel: typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(4, Math.floor(obj.unlockedLevel))) : DEFAULT_SAVE.unlockedLevel,
      tokens: typeof obj.tokens === "number" && Number.isFinite(obj.tokens) ? Math.max(0, Math.floor(obj.tokens)) : DEFAULT_SAVE.tokens,
      upgrades: {
        alloyHull: Boolean(rawUpgrades.alloyHull),
        highTorqueCoil: Boolean(rawUpgrades.highTorqueCoil),
        auxFuelTank: Boolean(rawUpgrades.auxFuelTank)
      },
      bestEmblems,
      bestScores,
      muted: Boolean(obj.muted)
    };
  }
  var cachedSave = structuredClone(DEFAULT_SAVE);
  function getSave() {
    return cachedSave;
  }
  function setSave(next) {
    cachedSave = next;
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, cachedSave).catch(() => {
        writeFallback(SAVE_KEY, cachedSave);
      });
    } else {
      writeFallback(SAVE_KEY, cachedSave);
    }
  }
  async function hydrateSaveAsync() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        cachedSave = hydrateSave(result ?? readFallback(SAVE_KEY));
        return cachedSave;
      } catch {
        cachedSave = hydrateSave(readFallback(SAVE_KEY));
        return cachedSave;
      }
    }
    cachedSave = hydrateSave(readFallback(SAVE_KEY));
    return cachedSave;
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: getSnapshot() }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function emblemRank(tier) {
    switch (tier) {
      case "gold":
        return 3;
      case "silver":
        return 2;
      case "bronze":
        return 1;
      default:
        return 0;
    }
  }

  // src/audio.ts
  var AudioController = class {
    soundMgr = null;
    bgm = null;
    muted = false;
    unlocked = false;
    lastSparkTime = 0;
    lastRotateTime = 0;
    lastTideTime = 0;
    init(soundMgr) {
      this.soundMgr = soundMgr;
      this.muted = getSave().muted;
      this.soundMgr.mute = this.muted;
    }
    unlockAndPlayBgm() {
      if (!this.soundMgr) return;
      this.unlocked = true;
      const ctx = this.soundMgr.context;
      if (ctx && ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      if (!this.bgm && this.soundMgr.game.cache.audio.exists("harbor_bgm")) {
        this.bgm = this.soundMgr.add("harbor_bgm", {
          loop: true,
          volume: 0.34
        });
      }
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.soundMgr) {
        this.soundMgr.mute = this.muted;
      }
      if (!this.muted && this.unlocked) {
        this.unlockAndPlayBgm();
      }
      const save = getSave();
      setSave({ ...save, muted: this.muted });
      return this.muted;
    }
    playSfx(key, volume = 0.55, rate = 1) {
      if (!this.soundMgr || this.muted || !this.unlocked) return;
      if (!this.soundMgr.game.cache.audio.exists(key)) return;
      try {
        this.soundMgr.play(key, { volume, rate });
      } catch {
      }
    }
    playRotate() {
      const now = performance.now();
      if (now - this.lastRotateTime < 90) return;
      this.lastRotateTime = now;
      this.playSfx("magnet_rotate", 0.3, 0.92 + Math.random() * 0.16);
    }
    playFlip() {
      this.playSfx("magnet_flip", 0.55, 0.96 + Math.random() * 0.08);
    }
    playSpark() {
      const now = performance.now();
      if (now - this.lastSparkTime < 340) return;
      this.lastSparkTime = now;
      this.playSfx("spark_chime", 0.36, 0.9 + Math.random() * 0.22);
    }
    playBuoy() {
      this.playSfx("buoy_spring", 0.62, 1);
    }
    playBumper() {
      this.playSfx("bumper_bounce", 0.55, 0.95 + Math.random() * 0.1);
    }
    playCrate() {
      this.playSfx("crate_clink", 0.5, 0.92 + Math.random() * 0.16);
    }
    playTide() {
      const now = performance.now();
      if (now - this.lastTideTime < 1400) return;
      this.lastTideTime = now;
      this.playSfx("tide_whoosh", 0.25, 0.95 + Math.random() * 0.1);
    }
    playVictory() {
      this.playSfx("victory_fanfare", 0.65, 1);
    }
    playClick() {
      this.playSfx("ui_click", 0.45, 1);
    }
  };
  var audio = new AudioController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#0e2d3b");
      const barW = Math.min(340, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2, barW, 14, 1523538).setStrokeStyle(2, 14264398);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 10, 15911275).setOrigin(0, 0.5);
      this.load.on("progress", (v) => {
        barFill.width = Math.max(4, (barW - 4) * v);
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("harbor_water", "assets/backgrounds/harbor_water.png");
      this.load.image("tugboat", "assets/sprites/tugboat.png");
      this.load.image("tugboat_alloy", "assets/sprites/tugboat_alloy.png");
      this.load.image("bar_magnet", "assets/sprites/bar_magnet.png");
      this.load.image("dock_pier", "assets/sprites/dock_pier.png");
      this.load.image("crate_aluminum", "assets/sprites/crate_aluminum.png");
      this.load.image("crate_plastic", "assets/sprites/crate_plastic.png");
      this.load.image("buoy_checkpoint", "assets/sprites/buoy_checkpoint.png");
      this.load.image("lighthouse_dock", "assets/sprites/lighthouse_dock.png");
      this.load.image("compass_base", "assets/sprites/compass_base.png");
      this.load.image("bumper", "assets/sprites/bumper.png");
      this.load.audio("harbor_bgm", "assets/audio/harbor_bgm.mp3");
      this.load.audio("magnet_rotate", "assets/audio/magnet_rotate.wav");
      this.load.audio("magnet_flip", "assets/audio/magnet_flip.wav");
      this.load.audio("spark_chime", "assets/audio/spark_chime.wav");
      this.load.audio("buoy_spring", "assets/audio/buoy_spring.wav");
      this.load.audio("bumper_bounce", "assets/audio/bumper_bounce.wav");
      this.load.audio("crate_clink", "assets/audio/crate_clink.wav");
      this.load.audio("tide_whoosh", "assets/audio/tide_whoosh.wav");
      this.load.audio("victory_fanfare", "assets/audio/victory_fanfare.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    async create() {
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 400))
      ]) : Promise.resolve();
      await Promise.all([fontsReady, hydrateSaveAsync()]);
      audio.init(this.sound);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/HarborScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var LEVELS = [
    // =========================================================================
    // LEVEL 1: CALM COVE — Tranquil, tide-free tutorial cove
    // Teaches: Blue(S) attracts, Red(N) repels over bumper, opposite poles bridge gaps
    // =========================================================================
    {
      id: 1,
      name: "Calm Cove",
      subtitle: "Tranquil waters \u2014 learn attraction, repulsion & magnetic bridges",
      start: { x: 140, y: 420 },
      goal: { x: 1120, y: 300 },
      goalRadius: 56,
      parTimeGold: 22,
      parTimeSilver: 40,
      parFuelGold: 75,
      parFuelSilver: 45,
      hasFog: false,
      docks: [
        // Outer harbor borders (wooden breakwaters)
        { x: 0, y: 0, w: 1280, h: 72 },
        { x: 0, y: 656, w: 1280, h: 64 },
        { x: 0, y: 72, w: 48, h: 584 },
        { x: 1232, y: 72, w: 48, h: 584 },
        // Gentle cove piers framing the channel
        { x: 350, y: 72, w: 72, h: 165 },
        { x: 710, y: 465, w: 72, h: 191 }
      ],
      magnets: [
        // M1: Starts facing wrong way (Red facing boat) so player rotates/clicks it to Blue(S) to pull boat in!
        {
          id: "m1",
          x: 345,
          y: 410,
          angle: Math.PI,
          // Red points left toward boat initially -> click/drag to flip Blue left!
          strength: 1.2,
          radius: 295
        },
        // M2: Right next to the rubber bumper — attract with Blue, then flip to Red(N) to repel over bumper!
        {
          id: "m2",
          x: 545,
          y: 355,
          angle: 0.2,
          strength: 1.25,
          radius: 255
        },
        // M3 & M4: Opposite-pole bridge pair guiding boat across the cove to the Lighthouse
        {
          id: "m3",
          x: 815,
          y: 320,
          angle: Math.PI * 0.65,
          strength: 1.15,
          radius: 245
        },
        {
          id: "m4",
          x: 1005,
          y: 295,
          angle: -Math.PI * 0.35,
          strength: 1.15,
          radius: 245
        }
      ],
      crates: [
        // Non-magnetic plastic crate off to the side to demonstrate magnets ignore it
        { id: "c1_p1", x: 470, y: 550, kind: "plastic", size: 54 },
        { id: "c1_a1", x: 890, y: 525, kind: "aluminum", size: 54, breakableByAlloy: true }
      ],
      bumpers: [
        // Low rubber bumper between M2 and M3 — flip M2 to Red(N) to repel right over it!
        { x: 648, y: 342, angle: Math.PI / 2, length: 120, hopSpeed: 115 }
      ],
      tideZones: [],
      compasses: [
        { x: 240, y: 240 },
        { x: 650, y: 175 },
        { x: 925, y: 180 }
      ],
      buoys: [
        { x: 140, y: 420, isStart: true },
        { x: 520, y: 470 }
      ],
      hints: [
        {
          x: 285,
          y: 548,
          text: "BLUE (S) attracts \u2022 RED (N) repels\nDrag or Click magnets to rotate / flip!",
          maxWidth: 280
        },
        {
          x: 648,
          y: 230,
          text: "Flip magnet to RED (N)\nto launch over bumper!",
          maxWidth: 220
        },
        {
          x: 915,
          y: 418,
          text: "Point opposite poles (N <-> S)\ntogether to build a Bridge!",
          maxWidth: 230
        }
      ]
    },
    // =========================================================================
    // LEVEL 2: RIPTIDE CHANNEL — Strong Tide Currents & Non-Magnetic Crates
    // =========================================================================
    {
      id: 2,
      name: "Riptide Channel",
      subtitle: "Battle strong tide currents & non-magnetic cargo crates",
      start: { x: 135, y: 340 },
      goal: { x: 1125, y: 240 },
      goalRadius: 56,
      parTimeGold: 26,
      parTimeSilver: 45,
      parFuelGold: 65,
      parFuelSilver: 35,
      hasFog: false,
      docks: [
        { x: 0, y: 0, w: 1280, h: 72 },
        { x: 0, y: 656, w: 1280, h: 64 },
        { x: 0, y: 72, w: 48, h: 584 },
        { x: 1232, y: 72, w: 48, h: 584 },
        // Central breakwater island splitting upper shortcut & lower channel
        { x: 540, y: 270, w: 190, h: 74 },
        { x: 890, y: 455, w: 76, h: 201 }
      ],
      magnets: [
        { id: "m2_1", x: 315, y: 310, angle: Math.PI * 0.85, strength: 1.2, radius: 245 },
        { id: "m2_2", x: 465, y: 475, angle: -0.4, strength: 1.25, radius: 250 },
        { id: "m2_3", x: 720, y: 470, angle: 0.3, strength: 1.25, radius: 255 },
        { id: "m2_4", x: 770, y: 195, angle: Math.PI * 0.5, strength: 1.2, radius: 245 },
        { id: "m2_5", x: 995, y: 255, angle: -Math.PI * 0.7, strength: 1.25, radius: 250 }
      ],
      crates: [
        // Aluminum crate roadblock guarding the fast upper shortcut (Alloy Hull slips through!)
        { id: "c2_a1", x: 615, y: 155, kind: "aluminum", size: 58, breakableByAlloy: true },
        { id: "c2_a2", x: 615, y: 222, kind: "aluminum", size: 58, breakableByAlloy: true },
        // Plastic non-magnetic crates bordering the lower riptide
        { id: "c2_p1", x: 380, y: 575, kind: "plastic", size: 56 },
        { id: "c2_p2", x: 815, y: 585, kind: "plastic", size: 56 }
      ],
      bumpers: [
        { x: 845, y: 350, angle: 0.25, length: 115, hopSpeed: 115 }
      ],
      tideZones: [
        // Strong downward tide across the central channel
        { x: 290, y: 350, w: 220, h: 260, fx: 0, fy: 98 },
        // East-to-south cross-tide before the lighthouse
        { x: 745, y: 240, w: 210, h: 205, fx: -42, fy: 88 }
      ],
      compasses: [
        { x: 220, y: 175 },
        { x: 565, y: 575 },
        { x: 990, y: 405 }
      ],
      buoys: [
        { x: 135, y: 340, isStart: true },
        { x: 585, y: 475 }
      ],
      hints: [
        {
          x: 615,
          y: 102,
          text: "Aluminum crates ignore magnets!\nOutfit Alloy Hull to slip past.",
          maxWidth: 245
        },
        {
          x: 400,
          y: 200,
          text: "Swept by tide? Press SPACE or BUOY\nto snap back to safety!",
          maxWidth: 250
        }
      ]
    },
    // =========================================================================
    // LEVEL 3: FOGBOUND SHOALS — Rolling Fog Banks & Compass Needle Navigation
    // =========================================================================
    {
      id: 3,
      name: "Fogbound Shoals",
      subtitle: "Follow glowing compass needles when dense harbor fog rolls in",
      start: { x: 135, y: 540 },
      goal: { x: 1120, y: 185 },
      goalRadius: 56,
      parTimeGold: 28,
      parTimeSilver: 48,
      parFuelGold: 60,
      parFuelSilver: 30,
      hasFog: true,
      fogIntervalSec: 11,
      fogDurationSec: 5.5,
      docks: [
        { x: 0, y: 0, w: 1280, h: 72 },
        { x: 0, y: 656, w: 1280, h: 64 },
        { x: 0, y: 72, w: 48, h: 584 },
        { x: 1232, y: 72, w: 48, h: 584 },
        // Zig-zag shoal piers
        { x: 300, y: 72, w: 74, h: 310 },
        { x: 630, y: 350, w: 74, h: 306 },
        { x: 920, y: 72, w: 74, h: 250 }
      ],
      magnets: [
        { id: "m3_1", x: 265, y: 525, angle: 0.4, strength: 1.2, radius: 245 },
        { id: "m3_2", x: 485, y: 465, angle: -Math.PI * 0.6, strength: 1.25, radius: 255 },
        { id: "m3_3", x: 510, y: 225, angle: 0.1, strength: 1.25, radius: 255 },
        { id: "m3_4", x: 795, y: 265, angle: Math.PI * 0.75, strength: 1.25, radius: 250 },
        { id: "m3_5", x: 830, y: 485, angle: -0.5, strength: 1.2, radius: 245 },
        { id: "m3_6", x: 1065, y: 375, angle: -Math.PI * 0.5, strength: 1.25, radius: 255 }
      ],
      crates: [
        { id: "c3_a1", x: 775, y: 145, kind: "aluminum", size: 56, breakableByAlloy: true },
        { id: "c3_p1", x: 435, y: 585, kind: "plastic", size: 54 },
        { id: "c3_a2", x: 960, y: 490, kind: "aluminum", size: 56, breakableByAlloy: true }
      ],
      bumpers: [
        { x: 500, y: 345, angle: 0, length: 115, hopSpeed: 115 },
        { x: 955, y: 380, angle: Math.PI / 2, length: 110, hopSpeed: 115 }
      ],
      tideZones: [
        { x: 390, y: 120, w: 230, h: 170, fx: -70, fy: 32 },
        { x: 720, y: 360, w: 190, h: 240, fx: 20, fy: 85 }
      ],
      compasses: [
        { x: 200, y: 410 },
        { x: 475, y: 345 },
        { x: 685, y: 185 },
        { x: 835, y: 375 },
        { x: 1065, y: 275 }
      ],
      buoys: [
        { x: 135, y: 540, isStart: true },
        { x: 505, y: 220 },
        { x: 830, y: 495 }
      ],
      hints: [
        {
          x: 205,
          y: 315,
          text: "Fog dims the harbor!\nWatch glowing Compass Needles.",
          maxWidth: 230
        }
      ]
    },
    // =========================================================================
    // LEVEL 4: GRAND BEACON STRAIT — Full Mastery Finale
    // =========================================================================
    {
      id: 4,
      name: "Grand Beacon Strait",
      subtitle: "Master tides, fog, crates & dipole chains to light the Grand Beacon",
      start: { x: 130, y: 185 },
      goal: { x: 1135, y: 530 },
      goalRadius: 58,
      parTimeGold: 32,
      parTimeSilver: 55,
      parFuelGold: 55,
      parFuelSilver: 25,
      hasFog: true,
      fogIntervalSec: 10,
      fogDurationSec: 5.5,
      docks: [
        { x: 0, y: 0, w: 1280, h: 72 },
        { x: 0, y: 656, w: 1280, h: 64 },
        { x: 0, y: 72, w: 48, h: 584 },
        { x: 1232, y: 72, w: 48, h: 584 },
        { x: 320, y: 245, w: 76, h: 240 },
        { x: 645, y: 72, w: 74, h: 240 },
        { x: 645, y: 455, w: 74, h: 201 },
        { x: 930, y: 230, w: 74, h: 230 }
      ],
      magnets: [
        { id: "m4_1", x: 245, y: 180, angle: Math.PI * 0.9, strength: 1.25, radius: 245 },
        { id: "m4_2", x: 485, y: 195, angle: 0.5, strength: 1.25, radius: 255 },
        { id: "m4_3", x: 495, y: 490, angle: -0.25, strength: 1.3, radius: 255 },
        { id: "m4_4", x: 805, y: 375, angle: Math.PI * 0.4, strength: 1.3, radius: 260 },
        { id: "m4_5", x: 820, y: 165, angle: -0.4, strength: 1.2, radius: 245 },
        { id: "m4_6", x: 1075, y: 295, angle: Math.PI * 0.5, strength: 1.25, radius: 255 },
        { id: "m4_7", x: 1030, y: 525, angle: Math.PI, strength: 1.25, radius: 250 }
      ],
      crates: [
        // Aluminum crate blockade in the central strait gate (Alloy Hull shines!)
        { id: "c4_a1", x: 682, y: 350, kind: "aluminum", size: 56, breakableByAlloy: true },
        { id: "c4_a2", x: 682, y: 412, kind: "aluminum", size: 56, breakableByAlloy: true },
        // Plastic non-magnetic crates
        { id: "c4_p1", x: 215, y: 555, kind: "plastic", size: 54 },
        { id: "c4_p2", x: 870, y: 565, kind: "plastic", size: 54 }
      ],
      bumpers: [
        { x: 495, y: 340, angle: 0, length: 120, hopSpeed: 115 },
        { x: 1065, y: 410, angle: 0, length: 115, hopSpeed: 115 }
      ],
      tideZones: [
        { x: 396, y: 120, w: 240, h: 160, fx: -65, fy: 65 },
        { x: 720, y: 260, w: 205, h: 220, fx: -50, fy: -80 },
        { x: 1005, y: 140, w: 210, h: 210, fx: -55, fy: 55 }
      ],
      compasses: [
        { x: 210, y: 345 },
        { x: 520, y: 340 },
        { x: 795, y: 265 },
        { x: 830, y: 500 },
        { x: 1110, y: 390 }
      ],
      buoys: [
        { x: 130, y: 185, isStart: true },
        { x: 495, y: 545 },
        { x: 810, y: 375 }
      ],
      hints: []
    }
  ];

  // src/physics.ts
  var MAGNET_HALF_LENGTH = 34;
  function getMagnetPoles(m) {
    const c = Math.cos(m.angle);
    const s = Math.sin(m.angle);
    return {
      nx: m.x + c * MAGNET_HALF_LENGTH,
      ny: m.y + s * MAGNET_HALF_LENGTH,
      sx: m.x - c * MAGNET_HALF_LENGTH,
      sy: m.y - s * MAGNET_HALF_LENGTH
    };
  }
  function computeMagneticField(x, y, magnets, rangeScale = 1) {
    let bx = 0;
    let by = 0;
    const softSq = 28 * 28;
    for (const m of magnets) {
      const dxCenter = x - m.x;
      const dyCenter = y - m.y;
      const maxR = m.radius * rangeScale * 1.45;
      if (dxCenter * dxCenter + dyCenter * dyCenter > maxR * maxR) continue;
      const p = getMagnetPoles(m);
      const dnx = x - p.nx;
      const dny = y - p.ny;
      const rn2 = dnx * dnx + dny * dny + softSq;
      const rn3 = rn2 * Math.sqrt(rn2);
      const dsx = x - p.sx;
      const dsy = y - p.sy;
      const rs2 = dsx * dsx + dsy * dsy + softSq;
      const rs3 = rs2 * Math.sqrt(rs2);
      const k = m.strength * 26e3;
      bx += k * (dnx / rn3 - dsx / rs3);
      by += k * (dny / rn3 - dsy / rs3);
    }
    return { x: bx, y: by };
  }
  function detectMagneticBridges(magnets, rangeScale = 1) {
    const links = [];
    const maxBridgeDist = 290 * rangeScale;
    for (let i = 0; i < magnets.length; i++) {
      const a = magnets[i];
      const pa = getMagnetPoles(a);
      const aDirX = Math.cos(a.angle);
      const aDirY = Math.sin(a.angle);
      for (let j = i + 1; j < magnets.length; j++) {
        const b = magnets[j];
        const pb = getMagnetPoles(b);
        const bDirX = Math.cos(b.angle);
        const bDirY = Math.sin(b.angle);
        const checkPair = (ax, ay, aOutX, aOutY, bx, by, bOutX, bOutY) => {
          const dx = bx - ax;
          const dy = by - ay;
          const dist = Math.hypot(dx, dy);
          if (dist < 40 || dist > maxBridgeDist) return;
          const ux = dx / dist;
          const uy = dy / dist;
          const alignA = aOutX * ux + aOutY * uy;
          const alignB = bOutX * -ux + bOutY * -uy;
          if (alignA > 0.62 && alignB > 0.62) {
            const strength = (alignA + alignB) * 0.5 * (1 - dist / (maxBridgeDist * 1.15));
            links.push({ a, b, ax, ay, bx, by, strength: Math.max(0.25, strength) });
          }
        };
        checkPair(pa.nx, pa.ny, aDirX, aDirY, pb.sx, pb.sy, -bDirX, -bDirY);
        checkPair(pa.sx, pa.sy, -aDirX, -aDirY, pb.nx, pb.ny, bDirX, bDirY);
      }
    }
    return links;
  }
  function computeMagneticForceOnBoat(boatX, boatY, magnets, bridges, coilBonus = 1) {
    let fx = 0;
    let fy = 0;
    let bestSpark = null;
    let repelImpulse = 0;
    const softSq = 55 * 55;
    for (const m of magnets) {
      const dxC = boatX - m.x;
      const dyC = boatY - m.y;
      const effectiveRadius = m.radius * coilBonus;
      const distC = Math.hypot(dxC, dyC);
      if (distC > effectiveRadius) continue;
      const edgeFalloff = Math.max(0, 1 - Math.pow(distC / effectiveRadius, 2.4));
      const p = getMagnetPoles(m);
      const dsx = p.sx - boatX;
      const dsy = p.sy - boatY;
      const dsDist = Math.hypot(dsx, dsy);
      const dsFactor = m.strength * coilBonus * 145e5 * edgeFalloff / (dsDist * dsDist + softSq);
      if (dsDist > 12) {
        const closeDamp = dsDist < 52 ? dsDist / 52 : 1;
        fx += dsx / dsDist * dsFactor * closeDamp;
        fy += dsy / dsDist * dsFactor * closeDamp;
      }
      const dnx = boatX - p.nx;
      const dny = boatY - p.ny;
      const dnDist = Math.hypot(dnx, dny);
      const dnFactor = m.strength * coilBonus * 165e5 * edgeFalloff / (dnDist * dnDist + softSq);
      if (dnDist > 4) {
        fx += dnx / dnDist * dnFactor;
        fy += dny / dnDist * dnFactor;
        if (dnDist < 140) {
          repelImpulse = Math.max(repelImpulse, dnFactor * 25e-4);
        }
      }
      if (dsDist < 210) {
        const intensity = Math.min(1, (1 - dsDist / 210) * edgeFalloff * 2.1);
        if (!bestSpark || intensity > bestSpark.intensity) {
          bestSpark = { x: p.sx, y: p.sy, pole: "S", intensity };
        }
      }
      if (dnDist < 180) {
        const intensity = Math.min(1, (1 - dnDist / 180) * edgeFalloff * 2);
        if (!bestSpark || intensity > bestSpark.intensity) {
          bestSpark = { x: p.nx, y: p.ny, pole: "N", intensity };
        }
      }
    }
    for (const br of bridges) {
      const abx = br.bx - br.ax;
      const aby = br.by - br.ay;
      const lenSq = abx * abx + aby * aby;
      if (lenSq < 1) continue;
      const t = Math.max(0, Math.min(1, ((boatX - br.ax) * abx + (boatY - br.ay) * aby) / lenSq));
      const projX = br.ax + abx * t;
      const projY = br.ay + aby * t;
      const perpDist = Math.hypot(boatX - projX, boatY - projY);
      const corridorWidth = 78;
      if (perpDist < corridorWidth) {
        const weight = (1 - perpDist / corridorWidth) * br.strength;
        const len = Math.sqrt(lenSq);
        const ux = abx / len;
        const uy = aby / len;
        fx += ux * 230 * weight * coilBonus + (projX - boatX) * 2.4 * weight;
        fy += uy * 230 * weight * coilBonus + (projY - boatY) * 2.4 * weight;
      }
    }
    const mag = Math.hypot(fx, fy);
    const maxForce = 460 * coilBonus;
    if (mag > maxForce) {
      fx = fx / mag * maxForce;
      fy = fy / mag * maxForce;
    }
    return { fx, fy, sparkSource: bestSpark, repelImpulse };
  }

  // src/stateBridge.ts
  var currentState = {
    screen: "title",
    levelId: 1,
    levelName: "Calm Cove",
    score: 0,
    lives: 3,
    fuel: 100,
    maxFuel: 100,
    elapsedSec: 0,
    fogAlpha: 0,
    alloyHull: false,
    player: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, vaulting: false },
    magnetCount: 0,
    activeBridges: 0
  };
  var activeSimFn = null;
  var activePauseFn = null;
  var activeResumeFn = null;
  var activeStartLevelFn = null;
  var activeTriggerBuoyFn = null;
  function setGlobalGameState(next) {
    currentState = next;
    if (window.game) {
      window.game.state = currentState;
    }
  }
  function registerSceneHooks(hooks) {
    activeSimFn = hooks.sim ?? null;
    activePauseFn = hooks.pause ?? null;
    activeResumeFn = hooks.resume ?? null;
    activeStartLevelFn = hooks.startLevel ?? null;
    activeTriggerBuoyFn = hooks.triggerBuoy ?? null;
  }
  function initWindowGameHandle(game2) {
    const handle = {
      get state() {
        return currentState;
      },
      set state(val) {
        currentState = val;
      },
      sim(seconds) {
        if (activeSimFn) {
          activeSimFn(seconds);
        } else {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            game2.step(performance.now(), 1e3 / 60);
          }
        }
      },
      pause() {
        if (activePauseFn) activePauseFn();
        else game2.loop.sleep();
      },
      resume() {
        if (activeResumeFn) activeResumeFn();
        else game2.loop.wake();
      },
      startLevel(levelId) {
        if (activeStartLevelFn) {
          activeStartLevelFn(levelId);
        } else {
          game2.scene.start("HarborScene", { levelId });
        }
      },
      triggerBuoy() {
        if (activeTriggerBuoyFn) activeTriggerBuoyFn();
      }
    };
    window.game = handle;
  }

  // src/scenes/HarborScene.ts
  var HarborScene = class extends import_phaser2.default.Scene {
    level;
    levelId = 1;
    // World display list & Dual Camera (world vs screen-space HUD)
    worldObjects = [];
    hudRoot;
    hudCamera;
    // World layers
    waterTile;
    tideGfx;
    fieldGfx;
    wakeGfx;
    magnetBarGfx;
    fogOverlay;
    aboveFogGfx;
    sparkGfx;
    // Entities
    magnets = [];
    magnetSprites = [];
    magnetLabels = [];
    crates = [];
    bumpers = [];
    compasses = [];
    buoys = [];
    goalSprite;
    goalGlow;
    boatSprite;
    // Boat Physics State
    boatX = 140;
    boatY = 420;
    boatVx = 0;
    boatVy = 0;
    boatAngle = 0;
    boatRadius = 22;
    vaultTimer = 0;
    // Emergency Buoy State
    checkpoint = { x: 140, y: 420 };
    buoyPullTimer = 0;
    buoyPullStart = { x: 0, y: 0 };
    // Gameplay State
    elapsedSec = 0;
    fuel = 100;
    maxFuel = 100;
    score = 0;
    fogAlpha = 0;
    activeBridges = [];
    activeSpark = null;
    completed = false;
    paused = false;
    // Effects
    wakes = [];
    wakeSpawnTimer = 0;
    badges = [];
    // Input state
    draggingMagnet = null;
    dragStartWorld = { x: 0, y: 0 };
    hasDragged = false;
    cursors;
    keys;
    // HUD references
    hudLevelText;
    hudTimeText;
    hudFuelBar;
    hudFuelText;
    hudFogPill;
    hudCompassNeedleGfx;
    hudCompassPos = { x: 0, y: 0 };
    hudMuteText;
    onResizeBound;
    unsubAutoSave;
    constructor() {
      super("HarborScene");
    }
    trackWorld(obj) {
      this.worldObjects.push(obj);
      if (this.hudCamera) {
        this.hudCamera.ignore(obj);
      }
      return obj;
    }
    init(data) {
      this.levelId = data?.levelId ?? 1;
      this.level = LEVELS.find((l) => l.id === this.levelId) ?? LEVELS[0];
      this.completed = false;
      this.paused = false;
      this.elapsedSec = 0;
      this.fogAlpha = 0;
      this.vaultTimer = 0;
      this.buoyPullTimer = 0;
      this.draggingMagnet = null;
      this.hasDragged = false;
      this.worldObjects = [];
      this.wakes = [];
      this.badges = [];
      this.magnets = [];
      this.magnetSprites = [];
      this.magnetLabels = [];
      this.crates = [];
      this.compasses = [];
      this.buoys = [];
      this.activeBridges = [];
      this.activeSpark = null;
      const save = getSave();
      this.maxFuel = save.upgrades.auxFuelTank ? 135 : 100;
      this.fuel = this.maxFuel;
      this.score = 0;
      this.boatX = this.level.start.x;
      this.boatY = this.level.start.y;
      this.boatVx = 0;
      this.boatVy = 0;
      this.boatAngle = 0;
      this.checkpoint = { x: this.level.start.x, y: this.level.start.y };
    }
    create() {
      this.cameras.main.setBackgroundColor("#0d2c3a");
      this.hudCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height);
      this.hudRoot = this.add.container(0, 0).setDepth(200);
      this.cameras.main.ignore(this.hudRoot);
      this.waterTile = this.trackWorld(
        this.add.tileSprite(0, 0, WORLD_WIDTH, WORLD_HEIGHT, "harbor_water").setOrigin(0, 0).setTileScale(0.55, 0.55).setDepth(0)
      );
      this.tideGfx = this.trackWorld(this.add.graphics().setDepth(2));
      this.fieldGfx = this.trackWorld(this.add.graphics().setDepth(4));
      this.wakeGfx = this.trackWorld(this.add.graphics().setDepth(6));
      this.buildDocks();
      this.bumpers = this.level.bumpers.map((b) => ({ ...b }));
      for (const b of this.bumpers) {
        const img = this.trackWorld(
          this.add.image(b.x, b.y, "bumper").setDisplaySize(b.length, 40).setRotation(b.angle).setDepth(10)
        );
        void img;
      }
      for (const bd of this.level.buoys) {
        const sp = this.trackWorld(
          this.add.image(bd.x, bd.y, "buoy_checkpoint").setScale(0.18).setDepth(12)
        );
        this.buoys.push({
          x: bd.x,
          y: bd.y,
          sprite: sp,
          activated: Boolean(bd.isStart)
        });
      }
      this.goalGlow = this.trackWorld(
        this.add.circle(this.level.goal.x, this.level.goal.y, this.level.goalRadius + 10, 16241258, 0.22).setDepth(13)
      );
      this.goalSprite = this.trackWorld(
        this.add.image(this.level.goal.x, this.level.goal.y, "lighthouse_dock").setScale(0.42).setDepth(14)
      );
      for (const cd of this.level.crates) {
        const sz = cd.size ?? 54;
        const key = cd.kind === "aluminum" ? "crate_aluminum" : "crate_plastic";
        const sp = this.trackWorld(
          this.add.image(cd.x, cd.y, key).setDisplaySize(sz, sz).setDepth(16)
        );
        this.crates.push({
          ...cd,
          size: sz,
          sprite: sp,
          vx: 0,
          vy: 0,
          lastClinkTime: 0
        });
      }
      for (const md of this.level.magnets) {
        const rt = {
          ...md,
          strength: md.strength ?? 1.15,
          radius: md.radius ?? 245,
          targetAngle: md.angle,
          glowIntensity: 0
        };
        this.magnets.push(rt);
        const sp = this.trackWorld(
          this.add.image(rt.x, rt.y, "compass_base").setScale(0.35).setTint(15915419).setDepth(18)
        );
        this.magnetSprites.push(sp);
      }
      this.magnetBarGfx = this.trackWorld(this.add.graphics().setDepth(19));
      const save = getSave();
      const boatKey = save.upgrades.alloyHull ? "tugboat_alloy" : "tugboat";
      this.boatSprite = this.trackWorld(
        this.add.image(this.boatX, this.boatY, boatKey).setScale(0.28).setDepth(24)
      );
      for (const h of this.level.hints) {
        const bg = this.trackWorld(this.add.graphics().setDepth(30));
        const txt = this.trackWorld(
          this.add.text(h.x, h.y, h.text, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "15px",
            color: "#f8eed6",
            align: "center",
            wordWrap: { width: h.maxWidth ?? 260 }
          }).setOrigin(0.5).setDepth(31)
        );
        const padX = 12;
        const padY = 8;
        bg.fillStyle(730160, 0.78);
        bg.fillRoundedRect(
          h.x - txt.width / 2 - padX,
          h.y - txt.height / 2 - padY,
          txt.width + padX * 2,
          txt.height + padY * 2,
          10
        );
        bg.lineStyle(1.5, 14198344, 0.85);
        bg.strokeRoundedRect(
          h.x - txt.width / 2 - padX,
          h.y - txt.height / 2 - padY,
          txt.width + padX * 2,
          txt.height + padY * 2,
          10
        );
      }
      this.fogOverlay = this.trackWorld(this.add.graphics().setDepth(40));
      for (const c of this.level.compasses) {
        const base = this.trackWorld(
          this.add.image(c.x, c.y, "compass_base").setScale(0.2).setDepth(48)
        );
        this.compasses.push({ x: c.x, y: c.y, base, needleAngle: 0 });
      }
      for (const rt of this.magnets) {
        const nLbl = this.trackWorld(
          this.add.text(rt.x, rt.y, "N", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "13px",
            fontStyle: "bold",
            color: "#fff6e8",
            stroke: "#7a190c",
            strokeThickness: 3
          }).setOrigin(0.5).setDepth(52)
        );
        const sLbl = this.trackWorld(
          this.add.text(rt.x, rt.y, "S", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "13px",
            fontStyle: "bold",
            color: "#eef6ff",
            stroke: "#0e2d6e",
            strokeThickness: 3
          }).setOrigin(0.5).setDepth(52)
        );
        this.magnetLabels.push({ n: nLbl, s: sLbl });
      }
      this.aboveFogGfx = this.trackWorld(this.add.graphics().setDepth(54));
      this.sparkGfx = this.trackWorld(this.add.graphics().setDepth(56));
      this.buildHUD();
      this.setupInputs();
      this.layout();
      this.onResizeBound = () => this.layout();
      this.scale.on("resize", this.onResizeBound);
      this.unsubAutoSave = registerAutoSave(() => getSave());
      registerSceneHooks({
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = 1 / 60;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderDynamicVisuals();
          this.publishState();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startLevel: (id) => {
          this.scene.start("HarborScene", { levelId: id });
        },
        triggerBuoy: () => {
          this.triggerEmergencyBuoy();
        }
      });
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
        if (this.unsubAutoSave) this.unsubAutoSave();
        registerSceneHooks({});
      });
      this.renderDynamicVisuals();
      this.publishState();
    }
    buildDocks() {
      const tileSize = 64;
      for (const d of this.level.docks) {
        const cols = Math.max(1, Math.round(d.w / tileSize));
        const rows = Math.max(1, Math.round(d.h / tileSize));
        const cw = d.w / cols;
        const ch = d.h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const img = this.add.image(
              d.x + c * cw + cw / 2,
              d.y + r * ch + ch / 2,
              "dock_pier"
            );
            img.setDisplaySize(cw + 1, ch + 1).setDepth(8);
            this.trackWorld(img);
          }
        }
      }
    }
    buildHUD() {
      this.hudRoot.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 780;
      const margin = compact ? 12 : 16;
      const topLeftOffset = w < 900 ? 54 : 0;
      const leftW = compact ? 205 : 245;
      const leftH = compact ? 44 : 52;
      const leftX = margin + topLeftOffset;
      const leftY = margin;
      const leftBg = this.add.graphics();
      leftBg.fillStyle(730160, 0.86);
      leftBg.fillRoundedRect(leftX, leftY, leftW, leftH, 10);
      leftBg.lineStyle(2, 14198344, 0.9);
      leftBg.strokeRoundedRect(leftX, leftY, leftW, leftH, 10);
      this.hudLevelText = this.add.text(leftX + 12, leftY + (compact ? 6 : 8), `${this.level.id}. ${this.level.name}`, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "14px" : "16px",
        fontStyle: "bold",
        color: "#f7ead0"
      });
      this.hudTimeText = this.add.text(leftX + 12, leftY + (compact ? 24 : 28), "TIME 00:00", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "13px",
        color: "#bfe0ea"
      });
      this.hudRoot.add([leftBg, this.hudLevelText, this.hudTimeText]);
      const fuelW = compact ? 170 : 210;
      const fuelH = compact ? 40 : 46;
      const fuelX = w / 2 - fuelW / 2;
      const fuelY = margin;
      const fuelBg = this.add.graphics();
      fuelBg.fillStyle(730160, 0.86);
      fuelBg.fillRoundedRect(fuelX, fuelY, fuelW, fuelH, 10);
      fuelBg.lineStyle(2, 14198344, 0.9);
      fuelBg.strokeRoundedRect(fuelX, fuelY, fuelW, fuelH, 10);
      this.hudFuelText = this.add.text(fuelX + 10, fuelY + 5, "FUEL 100%", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "13px",
        color: "#f7ead0"
      });
      const barTrack = this.add.rectangle(fuelX + 10, fuelY + fuelH - 13, fuelW - 20, 10, 1588300).setOrigin(0, 0.5);
      this.hudFuelBar = this.add.rectangle(fuelX + 10, fuelY + fuelH - 13, fuelW - 20, 10, 15906891).setOrigin(0, 0.5);
      this.hudRoot.add([fuelBg, this.hudFuelText, barTrack, this.hudFuelBar]);
      const fogPillBg = this.add.graphics();
      fogPillBg.fillStyle(1457229, 0.92);
      fogPillBg.fillRoundedRect(-96, -14, 192, 28, 14);
      fogPillBg.lineStyle(1.5, 9098732, 0.9);
      fogPillBg.strokeRoundedRect(-96, -14, 192, 28, 14);
      const fogPillTxt = this.add.text(0, 0, "FOG BANK \u2014 USE COMPASS", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#d9f4fc"
      }).setOrigin(0.5);
      this.hudFogPill = this.add.container(w / 2, fuelY + fuelH + 20, [fogPillBg, fogPillTxt]);
      this.hudFogPill.setAlpha(0);
      this.hudRoot.add(this.hudFogPill);
      const btnSz = compact ? 44 : 46;
      const muteX = w - margin - btnSz / 2;
      const resetX = muteX - btnSz - 8;
      const btnY = margin + btnSz / 2;
      const makeIconBtn = (cx, cy, label, onTap) => {
        const g = this.add.graphics();
        const draw = (hov) => {
          g.clear();
          g.fillStyle(hov ? 1724003 : 730160, 0.88);
          g.fillRoundedRect(-btnSz / 2, -btnSz / 2, btnSz, btnSz, 10);
          g.lineStyle(2, 14198344, 0.9);
          g.strokeRoundedRect(-btnSz / 2, -btnSz / 2, btnSz, btnSz, 10);
        };
        draw(false);
        const t = this.add.text(0, 0, label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "15px" : "17px",
          color: "#f7ead0"
        }).setOrigin(0.5);
        const c = this.add.container(cx, cy, [g, t]);
        c.setSize(btnSz, btnSz);
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => draw(true));
        c.on("pointerout", () => draw(false));
        c.on("pointerdown", (pointer) => {
          pointer.event.stopPropagation();
          audio.unlockAndPlayBgm();
          audio.playClick();
          onTap();
        });
        this.hudRoot.add(c);
        return t;
      };
      this.hudMuteText = makeIconBtn(muteX, btnY, audio.isMuted() ? "\u{1F507}" : "\u{1F50A}", () => {
        const m = audio.toggleMute();
        this.hudMuteText.setText(m ? "\u{1F507}" : "\u{1F50A}");
      });
      makeIconBtn(resetX, btnY, "\u21BB", () => {
        this.scene.restart({ levelId: this.levelId });
      });
      const compX = resetX - btnSz - 12;
      const compY = btnY;
      this.hudCompassPos = { x: compX, y: compY };
      const hudCompBase = this.add.image(compX, compY, "compass_base").setScale(compact ? 0.19 : 0.21);
      this.hudCompassNeedleGfx = this.add.graphics();
      this.hudRoot.add([hudCompBase, this.hudCompassNeedleGfx]);
      const legW = compact ? 226 : 265;
      const legH = 34;
      const legX = margin;
      const legY = h - margin - legH;
      const legBg = this.add.graphics();
      legBg.fillStyle(730160, 0.82);
      legBg.fillRoundedRect(legX, legY, legW, legH, 8);
      legBg.lineStyle(1.5, 7252156, 0.7);
      legBg.strokeRoundedRect(legX, legY, legW, legH, 8);
      const alloyTag = getSave().upgrades.alloyHull ? " \u2022 ALLOY \u2713" : "";
      const legTxt = this.add.text(
        legX + 10,
        legY + legH / 2,
        `BLUE (S) Pull \u2022 RED (N) Push${alloyTag}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: "#e5f2f7"
        }
      ).setOrigin(0, 0.5);
      this.hudRoot.add([legBg, legTxt]);
      const buoyW = compact ? 116 : 138;
      const buoyH = 46;
      const buoyX = w - margin - buoyW / 2;
      const buoyY = h - margin - buoyH / 2;
      const buoyBg = this.add.graphics();
      const drawBuoyBtn = (hov) => {
        buoyBg.clear();
        buoyBg.fillStyle(hov ? 14570298 : 12664360, 0.94);
        buoyBg.fillRoundedRect(-buoyW / 2, -buoyH / 2, buoyW, buoyH, 12);
        buoyBg.lineStyle(2.5, 16175993, 1);
        buoyBg.strokeRoundedRect(-buoyW / 2, -buoyH / 2, buoyW, buoyH, 12);
      };
      drawBuoyBtn(false);
      const buoyIcon = this.add.image(-buoyW / 2 + 22, 0, "buoy_checkpoint").setScale(0.11);
      const buoyTxt = this.add.text(12, 0, compact ? "BUOY" : "BUOY [SPC]", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "14px" : "15px",
        fontStyle: "bold",
        color: "#fff8e7"
      }).setOrigin(0.5);
      const buoyBtn = this.add.container(buoyX, buoyY, [buoyBg, buoyIcon, buoyTxt]);
      buoyBtn.setSize(buoyW, buoyH);
      buoyBtn.setInteractive({ useHandCursor: true });
      buoyBtn.on("pointerover", () => drawBuoyBtn(true));
      buoyBtn.on("pointerout", () => drawBuoyBtn(false));
      buoyBtn.on("pointerdown", (pointer) => {
        pointer.event.stopPropagation();
        audio.unlockAndPlayBgm();
        this.triggerEmergencyBuoy();
      });
      this.hudRoot.add(buoyBtn);
    }
    setupInputs() {
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", (pointer) => {
        audio.unlockAndPlayBgm();
        if (this.completed || this.paused) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        let closest = null;
        let bestDist = 74;
        for (const m of this.magnets) {
          if (m.locked) continue;
          const d = Math.hypot(worldPt.x - m.x, worldPt.y - m.y);
          if (d < bestDist) {
            bestDist = d;
            closest = m;
          }
        }
        if (closest) {
          if (pointer.rightButtonDown()) {
            closest.targetAngle += Math.PI;
            audio.playFlip();
            this.spawnBadge(closest.x, closest.y - 42, "FLIP!", "#ffd875");
            return;
          }
          this.draggingMagnet = closest;
          this.dragStartWorld = { x: worldPt.x, y: worldPt.y };
          this.hasDragged = false;
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingMagnet || !pointer.isDown) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const moved = Math.hypot(
          worldPt.x - this.dragStartWorld.x,
          worldPt.y - this.dragStartWorld.y
        );
        if (moved > 10) {
          this.hasDragged = true;
          this.draggingMagnet.targetAngle = Math.atan2(
            worldPt.y - this.draggingMagnet.y,
            worldPt.x - this.draggingMagnet.x
          );
          audio.playRotate();
        }
      });
      this.input.on("pointerup", () => {
        if (this.draggingMagnet && !this.hasDragged) {
          this.draggingMagnet.targetAngle += Math.PI;
          audio.playFlip();
          this.spawnBadge(this.draggingMagnet.x, this.draggingMagnet.y - 42, "FLIP!", "#ffd875");
        }
        this.draggingMagnet = null;
        this.hasDragged = false;
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D),
          SPACE: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE),
          R: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.R),
          F: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.F),
          M: this.input.keyboard.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.M)
        };
        this.keys.SPACE.on("down", () => {
          audio.unlockAndPlayBgm();
          this.triggerEmergencyBuoy();
        });
        this.keys.R.on("down", () => {
          this.scene.restart({ levelId: this.levelId });
        });
        this.keys.M.on("down", () => {
          const m = audio.toggleMute();
          if (this.hudMuteText) this.hudMuteText.setText(m ? "\u{1F507}" : "\u{1F50A}");
        });
        this.keys.F.on("down", () => {
          audio.unlockAndPlayBgm();
          this.flipNearestMagnet();
        });
      }
    }
    flipNearestMagnet() {
      let best = null;
      let bestD = Infinity;
      for (const m of this.magnets) {
        if (m.locked) continue;
        const d = Math.hypot(m.x - this.boatX, m.y - this.boatY);
        if (d < bestD) {
          bestD = d;
          best = m;
        }
      }
      if (best) {
        best.targetAngle += Math.PI;
        audio.playFlip();
        this.spawnBadge(best.x, best.y - 42, "FLIP!", "#ffd875");
      }
    }
    triggerEmergencyBuoy() {
      if (this.completed || this.buoyPullTimer > 0) return;
      this.buoyPullTimer = 0.45;
      this.buoyPullStart = { x: this.boatX, y: this.boatY };
      this.boatVx = 0;
      this.boatVy = 0;
      audio.playBuoy();
      this.spawnBadge(this.checkpoint.x, this.checkpoint.y - 34, "SPRING BUOY!", "#ffdf80");
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
      this.cameras.main.setViewport(0, 0, w, h);
      this.cameras.main.setZoom(zoom);
      this.cameras.main.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
      if (this.hudCamera) {
        this.hudCamera.setViewport(0, 0, w, h);
        this.hudCamera.setZoom(1);
        this.hudCamera.setScroll(0, 0);
      }
      this.buildHUD();
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.renderDynamicVisuals();
      this.publishState();
    }
    stepSimulation(dt) {
      if (this.completed) return;
      this.elapsedSec += dt;
      this.waterTile.tilePositionX += dt * 11;
      this.waterTile.tilePositionY += dt * 5;
      const save = getSave();
      const coilBonus = save.upgrades.highTorqueCoil ? 1.25 : 1;
      for (let i = 0; i < this.magnets.length; i++) {
        const m = this.magnets[i];
        const diff = import_phaser2.default.Math.Angle.Wrap(m.targetAngle - m.angle);
        m.angle += diff * Math.min(1, dt * 14);
      }
      this.activeBridges = detectMagneticBridges(this.magnets, coilBonus);
      if (this.level.hasFog) {
        const interval = this.level.fogIntervalSec ?? 11;
        const duration = this.level.fogDurationSec ?? 5.5;
        const cycle = this.elapsedSec % (interval + duration);
        const targetFog = cycle > interval ? 0.85 : 0;
        this.fogAlpha += (targetFog - this.fogAlpha) * Math.min(1, dt * 2.2);
      } else {
        this.fogAlpha = 0;
      }
      if (this.buoyPullTimer > 0) {
        this.buoyPullTimer = Math.max(0, this.buoyPullTimer - dt);
        const t = 1 - this.buoyPullTimer / 0.45;
        const ease = 1 - Math.pow(1 - t, 3);
        this.boatX = import_phaser2.default.Math.Linear(this.buoyPullStart.x, this.checkpoint.x, ease);
        this.boatY = import_phaser2.default.Math.Linear(this.buoyPullStart.y, this.checkpoint.y, ease);
        this.boatVx = 0;
        this.boatVy = 0;
        this.boatSprite.setPosition(this.boatX, this.boatY);
        return;
      }
      const magRes = computeMagneticForceOnBoat(
        this.boatX,
        this.boatY,
        this.magnets,
        this.activeBridges,
        coilBonus
      );
      this.activeSpark = magRes.sparkSource;
      if (this.activeSpark && this.activeSpark.intensity > 0.45) {
        audio.playSpark();
      }
      let ax = magRes.fx;
      let ay = magRes.fy;
      for (const tz of this.level.tideZones) {
        if (this.boatX >= tz.x && this.boatX <= tz.x + tz.w && this.boatY >= tz.y && this.boatY <= tz.y + tz.h) {
          ax += tz.fx;
          ay += tz.fy;
          audio.playTide();
        }
      }
      let inputX = 0;
      let inputY = 0;
      if (this.cursors?.left.isDown || this.keys?.A.isDown) inputX -= 1;
      if (this.cursors?.right.isDown || this.keys?.D.isDown) inputX += 1;
      if (this.cursors?.up.isDown || this.keys?.W.isDown) inputY -= 1;
      if (this.cursors?.down.isDown || this.keys?.S.isDown) inputY += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0] ?? 0) > 0.22) inputX += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.22) inputY += pad.axes[1];
        if (pad.buttons[0]?.pressed) this.triggerEmergencyBuoy();
      }
      if ((inputX !== 0 || inputY !== 0) && this.fuel > 0) {
        const len = Math.hypot(inputX, inputY);
        const nx = inputX / len;
        const ny = inputY / len;
        const thrust = 195;
        ax += nx * thrust;
        ay += ny * thrust;
        this.fuel = Math.max(0, this.fuel - dt * 15);
      }
      this.boatVx += ax * dt;
      this.boatVy += ay * dt;
      const drag = Math.exp(-1.55 * dt);
      this.boatVx *= drag;
      this.boatVy *= drag;
      const speed = Math.hypot(this.boatVx, this.boatVy);
      const maxSpeed = 320;
      if (speed > maxSpeed) {
        this.boatVx = this.boatVx / speed * maxSpeed;
        this.boatVy = this.boatVy / speed * maxSpeed;
      }
      this.boatX += this.boatVx * dt;
      this.boatY += this.boatVy * dt;
      if (speed > 16) {
        const desiredAngle = Math.atan2(this.boatVy, this.boatVx);
        const diff = import_phaser2.default.Math.Angle.Wrap(desiredAngle - this.boatAngle);
        this.boatAngle += diff * Math.min(1, dt * 8);
      }
      if (this.vaultTimer > 0) {
        this.vaultTimer = Math.max(0, this.vaultTimer - dt);
      }
      this.resolveDockCollisions();
      this.resolveMagnetCollisions();
      this.resolveCrateCollisions(dt, save.upgrades.alloyHull);
      this.resolveBumperCollisions(magRes.repelImpulse);
      this.boatX = import_phaser2.default.Math.Clamp(this.boatX, 58, WORLD_WIDTH - 58);
      this.boatY = import_phaser2.default.Math.Clamp(this.boatY, 82, WORLD_HEIGHT - 74);
      const vaultScale = this.vaultTimer > 0 ? 1 + Math.sin(this.vaultTimer / 0.36 * Math.PI) * 0.24 : 1;
      this.boatSprite.setPosition(this.boatX, this.boatY);
      this.boatSprite.setRotation(this.boatAngle);
      this.boatSprite.setScale(0.28 * vaultScale);
      for (const b of this.buoys) {
        if (!b.activated && Math.hypot(this.boatX - b.x, this.boatY - b.y) < 52) {
          b.activated = true;
          this.checkpoint = { x: b.x, y: b.y };
          audio.playFlip();
          this.spawnBadge(b.x, b.y - 34, "CHECKPOINT!", "#8ef5c2");
        }
      }
      for (const c of this.compasses) {
        const bVec = computeMagneticField(c.x, c.y, this.magnets, coilBonus);
        const mag = Math.hypot(bVec.x, bVec.y);
        const targetAngle = mag > 0.02 ? Math.atan2(bVec.y, bVec.x) : -Math.PI / 2;
        const diff = import_phaser2.default.Math.Angle.Wrap(targetAngle - c.needleAngle);
        c.needleAngle += diff * Math.min(1, dt * 9);
      }
      this.wakeSpawnTimer += dt;
      if (speed > 26 && this.wakeSpawnTimer > 0.08) {
        this.wakeSpawnTimer = 0;
        const sternX = this.boatX - Math.cos(this.boatAngle) * 24;
        const sternY = this.boatY - Math.sin(this.boatAngle) * 24;
        this.wakes.push({ x: sternX, y: sternY, r: 5, alpha: 0.55 });
      }
      for (let i = this.wakes.length - 1; i >= 0; i--) {
        this.wakes[i].r += dt * 24;
        this.wakes[i].alpha -= dt * 0.6;
        if (this.wakes[i].alpha <= 0) this.wakes.splice(i, 1);
      }
      for (let i = this.badges.length - 1; i >= 0; i--) {
        const bg = this.badges[i];
        bg.life -= dt;
        bg.text.y -= dt * 26;
        bg.text.setAlpha(Math.max(0, bg.life / bg.maxLife));
        if (bg.life <= 0) {
          bg.text.destroy();
          this.badges.splice(i, 1);
        }
      }
      const distGoal = Math.hypot(this.boatX - this.level.goal.x, this.boatY - this.level.goal.y);
      if (distGoal <= this.level.goalRadius + 16) {
        this.handleLevelComplete();
      }
    }
    resolveDockCollisions() {
      const r = this.boatRadius;
      for (const d of this.level.docks) {
        const cx = import_phaser2.default.Math.Clamp(this.boatX, d.x, d.x + d.w);
        const cy = import_phaser2.default.Math.Clamp(this.boatY, d.y, d.y + d.h);
        const dx = this.boatX - cx;
        const dy = this.boatY - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq) || 1e-3;
          const nx = dx / dist;
          const ny = dy / dist;
          this.boatX = cx + nx * r;
          this.boatY = cy + ny * r;
          const vn = this.boatVx * nx + this.boatVy * ny;
          if (vn < 0) {
            this.boatVx -= 1.45 * vn * nx;
            this.boatVy -= 1.45 * vn * ny;
          }
        }
      }
    }
    resolveMagnetCollisions() {
      const minDist = this.boatRadius + 30;
      for (const m of this.magnets) {
        const dx = this.boatX - m.x;
        const dy = this.boatY - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 1e-3) {
          const nx = dx / dist;
          const ny = dy / dist;
          this.boatX = m.x + nx * minDist;
          this.boatY = m.y + ny * minDist;
          const vn = this.boatVx * nx + this.boatVy * ny;
          if (vn < 0) {
            this.boatVx -= 1.3 * vn * nx;
            this.boatVy -= 1.3 * vn * ny;
          }
        }
      }
    }
    resolveCrateCollisions(dt, hasAlloyHull) {
      const r = this.boatRadius;
      const now = this.elapsedSec;
      for (const c of this.crates) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= Math.exp(-5 * dt);
        c.vy *= Math.exp(-5 * dt);
        c.x = import_phaser2.default.Math.Clamp(c.x, 75, WORLD_WIDTH - 75);
        c.y = import_phaser2.default.Math.Clamp(c.y, 95, WORLD_HEIGHT - 90);
        c.sprite.setPosition(c.x, c.y);
        const half = c.size * 0.46;
        const cx = import_phaser2.default.Math.Clamp(this.boatX, c.x - half, c.x + half);
        const cy = import_phaser2.default.Math.Clamp(this.boatY, c.y - half, c.y + half);
        const dx = this.boatX - cx;
        const dy = this.boatY - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq) || 1e-3;
          const nx = dx / dist;
          const ny = dy / dist;
          if (hasAlloyHull && c.kind === "aluminum" && c.breakableByAlloy) {
            c.vx -= nx * 170;
            c.vy -= ny * 170;
            this.boatX = cx + nx * (r * 0.85);
            this.boatY = cy + ny * (r * 0.85);
            if (now - c.lastClinkTime > 0.7) {
              c.lastClinkTime = now;
              audio.playCrate();
              this.spawnBadge(c.x, c.y - 32, "Alloy Slip!", "#9be9ff");
            }
          } else {
            this.boatX = cx + nx * r;
            this.boatY = cy + ny * r;
            const vn = this.boatVx * nx + this.boatVy * ny;
            if (vn < 0) {
              this.boatVx -= 1.55 * vn * nx;
              this.boatVy -= 1.55 * vn * ny;
            }
            if (now - c.lastClinkTime > 0.85) {
              c.lastClinkTime = now;
              audio.playCrate();
              this.spawnBadge(
                c.x,
                c.y - 32,
                c.kind === "aluminum" ? "Aluminum (Non-Magnetic)" : "Plastic (Non-Magnetic)",
                "#e8eef2"
              );
            }
          }
        }
      }
    }
    resolveBumperCollisions(repelImpulse) {
      const r = this.boatRadius;
      const speed = Math.hypot(this.boatVx, this.boatVy);
      for (const b of this.bumpers) {
        const cos = Math.cos(-b.angle);
        const sin = Math.sin(-b.angle);
        const relX = this.boatX - b.x;
        const relY = this.boatY - b.y;
        const lx = relX * cos - relY * sin;
        const ly = relX * sin + relY * cos;
        const halfW = b.length * 0.46;
        const halfH = 16;
        const cx = import_phaser2.default.Math.Clamp(lx, -halfW, halfW);
        const cy = import_phaser2.default.Math.Clamp(ly, -halfH, halfH);
        const dx = lx - cx;
        const dy = ly - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
          const hopThreshold = b.hopSpeed ?? 115;
          if (this.vaultTimer > 0 || speed >= hopThreshold || repelImpulse > 0.35) {
            if (this.vaultTimer <= 0) {
              this.vaultTimer = 0.36;
              if (speed > 10) {
                this.boatVx *= 1.18;
                this.boatVy *= 1.18;
              }
              audio.playBumper();
              this.spawnBadge(b.x, b.y - 34, "VAULT!", "#ffd875");
            }
            continue;
          }
          const dist = Math.sqrt(distSq) || 1e-3;
          const lnx = dx / dist;
          const lny = dy / dist;
          const pushX = cx + lnx * r;
          const pushY = cy + lny * r;
          const wCos = Math.cos(b.angle);
          const wSin = Math.sin(b.angle);
          this.boatX = b.x + pushX * wCos - pushY * wSin;
          this.boatY = b.y + pushX * wSin + pushY * wCos;
          const wnx = lnx * wCos - lny * wSin;
          const wny = lnx * wSin + lny * wCos;
          const vn = this.boatVx * wnx + this.boatVy * wny;
          if (vn < 0) {
            this.boatVx -= 1.75 * vn * wnx;
            this.boatVy -= 1.75 * vn * wny;
          }
          audio.playBumper();
        }
      }
    }
    handleLevelComplete() {
      if (this.completed) return;
      this.completed = true;
      audio.playVictory();
      const fuelPct = this.fuel / Math.max(1, this.maxFuel) * 100;
      let emblem = "bronze";
      if (this.elapsedSec <= this.level.parTimeGold && fuelPct >= this.level.parFuelGold) {
        emblem = "gold";
      } else if (this.elapsedSec <= this.level.parTimeSilver && fuelPct >= this.level.parFuelSilver) {
        emblem = "silver";
      }
      const tokensEarned = emblem === "gold" ? 3 : emblem === "silver" ? 2 : 1;
      const timeBonus = Math.max(0, Math.round((65 - this.elapsedSec) * 18));
      const fuelBonus = Math.round(fuelPct * 8);
      const emblemBonus = emblem === "gold" ? 500 : emblem === "silver" ? 300 : 150;
      this.score = timeBonus + fuelBonus + emblemBonus;
      const save = getSave();
      const prevBest = save.bestEmblems[this.level.id] ?? "none";
      const nextEmblem = emblemRank(emblem) > emblemRank(prevBest) ? emblem : prevBest;
      const nextUnlocked = Math.min(LEVELS.length, Math.max(save.unlockedLevel, this.level.id + 1));
      const prevScore = save.bestScores[this.level.id] ?? 0;
      setSave({
        ...save,
        unlockedLevel: nextUnlocked,
        tokens: save.tokens + tokensEarned,
        bestEmblems: { ...save.bestEmblems, [this.level.id]: nextEmblem },
        bestScores: { ...save.bestScores, [this.level.id]: Math.max(prevScore, this.score) }
      });
      const result = {
        levelId: this.level.id,
        levelName: this.level.name,
        timeSec: this.elapsedSec,
        fuelRemaining: this.fuel,
        maxFuel: this.maxFuel,
        emblem,
        tokensEarned,
        score: this.score
      };
      this.time.delayedCall(450, () => {
        this.scene.start("OutfittingScene", { result });
      });
    }
    spawnBadge(x, y, label, color) {
      const txt = this.trackWorld(
        this.add.text(x, y, label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          fontStyle: "bold",
          color,
          stroke: "#071821",
          strokeThickness: 3
        }).setOrigin(0.5).setDepth(60)
      );
      this.badges.push({ text: txt, life: 1.05, maxLife: 1.05 });
    }
    renderDynamicVisuals() {
      const save = getSave();
      const coilBonus = save.upgrades.highTorqueCoil ? 1.25 : 1;
      this.tideGfx.clear();
      for (const tz of this.level.tideZones) {
        this.tideGfx.fillStyle(2927049, 0.14);
        this.tideGfx.fillRoundedRect(tz.x, tz.y, tz.w, tz.h, 14);
        this.tideGfx.lineStyle(1.5, 7592176, 0.35);
        this.tideGfx.strokeRoundedRect(tz.x, tz.y, tz.w, tz.h, 14);
        const angle = Math.atan2(tz.fy, tz.fx);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const cols = Math.max(2, Math.floor(tz.w / 62));
        const rows = Math.max(2, Math.floor(tz.h / 62));
        const phase = this.elapsedSec * 48 % 52;
        this.tideGfx.lineStyle(2.5, 11464959, 0.52);
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const bx = tz.x + (c + 0.5) / cols * tz.w;
            const by = tz.y + (r + 0.5) / rows * tz.h;
            const shift = phase - 26;
            const sx = import_phaser2.default.Math.Clamp(bx + cos * shift, tz.x + 12, tz.x + tz.w - 12);
            const sy = import_phaser2.default.Math.Clamp(by + sin * shift, tz.y + 12, tz.y + tz.h - 12);
            const ex = sx + cos * 20;
            const ey = sy + sin * 20;
            this.tideGfx.lineBetween(sx, sy, ex, ey);
            this.tideGfx.lineBetween(
              ex,
              ey,
              ex - cos * 7 + sin * 5,
              ey - sin * 7 - cos * 5
            );
            this.tideGfx.lineBetween(
              ex,
              ey,
              ex - cos * 7 - sin * 5,
              ey - sin * 7 + cos * 5
            );
          }
        }
      }
      this.fieldGfx.clear();
      for (const m of this.magnets) {
        const cos = Math.cos(m.angle);
        const sin = Math.sin(m.angle);
        const isSelected = this.draggingMagnet === m;
        this.fieldGfx.lineStyle(isSelected ? 3 : 1.5, isSelected ? 16769154 : 14198344, isSelected ? 0.85 : 0.32);
        this.fieldGfx.strokeCircle(m.x, m.y, 48);
        const loops = [52, 86, 124];
        for (let li = 0; li < loops.length; li++) {
          const rx = loops[li] * (coilBonus > 1 ? 1.12 : 1);
          const ry = loops[li] * 0.68 * (coilBonus > 1 ? 1.12 : 1);
          const alpha = 0.42 - li * 0.09 + (isSelected ? 0.18 : 0);
          for (const side of [-1, 1]) {
            const segs = 14;
            for (let s = 0; s < segs; s++) {
              const t0 = s / segs * Math.PI;
              const t1 = (s + 0.55) / segs * Math.PI;
              const lx0 = Math.cos(t0) * rx;
              const ly0 = Math.sin(t0) * ry * side;
              const lx1 = Math.cos(t1) * rx;
              const ly1 = Math.sin(t1) * ry * side;
              const col = s < 4 ? 15887698 : s > 9 ? 6138367 : 16049080;
              this.fieldGfx.lineStyle(2, col, alpha);
              this.fieldGfx.lineBetween(
                m.x + lx0 * cos - ly0 * sin,
                m.y + lx0 * sin + ly0 * cos,
                m.x + lx1 * cos - ly1 * sin,
                m.y + lx1 * sin + ly1 * cos
              );
            }
          }
        }
      }
      this.magnetBarGfx.clear();
      for (const m of this.magnets) {
        const cos = Math.cos(m.angle);
        const sin = Math.sin(m.angle);
        const halfL = MAGNET_HALF_LENGTH + 9;
        const halfW = 11;
        const drawQuad = (x0, x1, y0, y1, fill, alpha = 1) => {
          const p0x = m.x + x0 * cos - y0 * sin;
          const p0y = m.y + x0 * sin + y0 * cos;
          const p1x = m.x + x1 * cos - y0 * sin;
          const p1y = m.y + x1 * sin + y0 * cos;
          const p2x = m.x + x1 * cos - y1 * sin;
          const p2y = m.y + x1 * sin + y1 * cos;
          const p3x = m.x + x0 * cos - y1 * sin;
          const p3y = m.y + x0 * sin + y1 * cos;
          this.magnetBarGfx.fillStyle(fill, alpha);
          this.magnetBarGfx.beginPath();
          this.magnetBarGfx.moveTo(p0x, p0y);
          this.magnetBarGfx.lineTo(p1x, p1y);
          this.magnetBarGfx.lineTo(p2x, p2y);
          this.magnetBarGfx.lineTo(p3x, p3y);
          this.magnetBarGfx.closePath();
          this.magnetBarGfx.fillPath();
        };
        drawQuad(-halfL - 2.5, halfL + 2.5, -halfW - 2.5, halfW + 2.5, 728875, 1);
        drawQuad(-halfL, 0, -halfW, halfW, 1990840, 1);
        drawQuad(-halfL + 2, -2, -halfW + 2, -2, 4953072, 0.55);
        drawQuad(0, halfL, -halfW, halfW, 13909286, 1);
        drawQuad(2, halfL - 2, -halfW + 2, -2, 16218460, 0.55);
        this.magnetBarGfx.fillStyle(728875, 1);
        this.magnetBarGfx.fillCircle(m.x, m.y, 9);
        this.magnetBarGfx.fillStyle(15120467, 1);
        this.magnetBarGfx.fillCircle(m.x, m.y, 7);
        this.magnetBarGfx.fillStyle(16773301, 0.75);
        this.magnetBarGfx.fillCircle(m.x - 1.5, m.y - 1.5, 2.5);
      }
      for (const br of this.activeBridges) {
        const dx = br.bx - br.ax;
        const dy = br.by - br.ay;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        for (const offset of [-14, 0, 14]) {
          this.fieldGfx.lineStyle(offset === 0 ? 3.5 : 2, 8255999, offset === 0 ? 0.72 : 0.38);
          const steps = 10;
          for (let i = 0; i < steps; i++) {
            const t0 = i / steps;
            const t1 = (i + 0.65) / steps;
            const bend0 = Math.sin(t0 * Math.PI) * offset;
            const bend1 = Math.sin(t1 * Math.PI) * offset;
            this.fieldGfx.lineBetween(
              br.ax + dx * t0 + nx * bend0,
              br.ay + dy * t0 + ny * bend0,
              br.ax + dx * t1 + nx * bend1,
              br.ay + dy * t1 + ny * bend1
            );
          }
        }
        const beadT = this.elapsedSec * 1.1 % 1;
        this.fieldGfx.fillStyle(16773544, 0.92);
        this.fieldGfx.fillCircle(br.ax + dx * beadT, br.ay + dy * beadT, 4.5);
      }
      this.wakeGfx.clear();
      for (const wk of this.wakes) {
        this.wakeGfx.lineStyle(2, 14218232, wk.alpha);
        this.wakeGfx.strokeCircle(wk.x, wk.y, wk.r);
      }
      this.goalGlow.setScale(1 + Math.sin(this.elapsedSec * 3.2) * 0.08);
      this.fogOverlay.clear();
      if (this.fogAlpha > 0.02) {
        this.fogOverlay.fillStyle(729645, this.fogAlpha);
        this.fogOverlay.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        this.fogOverlay.fillStyle(10208465, this.fogAlpha * 0.24);
        const drift = this.elapsedSec * 28 % 320;
        for (let i = -1; i < 5; i++) {
          this.fogOverlay.fillEllipse(i * 320 + drift, 200 + i % 2 * 260, 420, 190);
        }
      }
      this.aboveFogGfx.clear();
      for (let i = 0; i < this.magnets.length; i++) {
        const m = this.magnets[i];
        const poles = getMagnetPoles(m);
        const lbl = this.magnetLabels[i];
        lbl.n.setPosition(poles.nx, poles.ny);
        lbl.s.setPosition(poles.sx, poles.sy);
        if (this.fogAlpha > 0.1) {
          this.aboveFogGfx.fillStyle(15883331, this.fogAlpha * 0.45);
          this.aboveFogGfx.fillCircle(poles.nx, poles.ny, 13);
          this.aboveFogGfx.fillStyle(4955135, this.fogAlpha * 0.45);
          this.aboveFogGfx.fillCircle(poles.sx, poles.sy, 13);
        }
      }
      for (const c of this.compasses) {
        const len = 18;
        const cos = Math.cos(c.needleAngle);
        const sin = Math.sin(c.needleAngle);
        this.aboveFogGfx.lineStyle(3.5, 15881533, 1);
        this.aboveFogGfx.lineBetween(c.x, c.y, c.x + cos * len, c.y + sin * len);
        this.aboveFogGfx.lineStyle(3.5, 4955135, 1);
        this.aboveFogGfx.lineBetween(c.x, c.y, c.x - cos * len, c.y - sin * len);
        this.aboveFogGfx.fillStyle(16175993, 1);
        this.aboveFogGfx.fillCircle(c.x, c.y, 3.5);
        if (this.fogAlpha > 0.15) {
          this.aboveFogGfx.lineStyle(2, 16770191, this.fogAlpha * 0.7);
          this.aboveFogGfx.strokeCircle(c.x, c.y, 27);
        }
      }
      if (this.fogAlpha > 0.15) {
        this.aboveFogGfx.lineStyle(2.5, 16770191, this.fogAlpha * 0.75);
        this.aboveFogGfx.strokeCircle(this.boatX, this.boatY, 26);
        this.aboveFogGfx.fillStyle(16770191, this.fogAlpha * 0.35);
        this.aboveFogGfx.fillCircle(this.level.goal.x, this.level.goal.y, 44);
      }
      if (this.buoyPullTimer > 0) {
        const dx = this.boatX - this.checkpoint.x;
        const dy = this.boatY - this.checkpoint.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        this.aboveFogGfx.lineStyle(3, 16175993, 0.95);
        const coils = 12;
        let px = this.checkpoint.x;
        let py = this.checkpoint.y;
        for (let i = 1; i <= coils; i++) {
          const t = i / coils;
          const amp = i < coils ? i % 2 === 0 ? 10 : -10 : 0;
          const cx = this.checkpoint.x + dx * t + nx * amp;
          const cy = this.checkpoint.y + dy * t + ny * amp;
          this.aboveFogGfx.lineBetween(px, py, cx, cy);
          px = cx;
          py = cy;
        }
      }
      this.sparkGfx.clear();
      if (this.activeSpark && this.activeSpark.intensity > 0.18) {
        const marbleX = this.boatX + Math.cos(this.boatAngle) * 20;
        const marbleY = this.boatY + Math.sin(this.boatAngle) * 20;
        const sx = this.activeSpark.x;
        const sy = this.activeSpark.y;
        const sparkColor = this.activeSpark.pole === "S" ? 8255999 : 16754260;
        const boltCount = this.activeSpark.intensity > 0.55 ? 2 : 1;
        for (let b = 0; b < boltCount; b++) {
          this.sparkGfx.lineStyle(2.5, sparkColor, 0.85 * this.activeSpark.intensity);
          const segs = 5;
          let px = sx;
          let py = sy;
          for (let i = 1; i <= segs; i++) {
            const t = i / segs;
            const jitter = i < segs ? Math.sin(this.elapsedSec * 45 + i * 7 + b * 11) * 9 : 0;
            const nx = import_phaser2.default.Math.Linear(sx, marbleX, t) + jitter;
            const ny = import_phaser2.default.Math.Linear(sy, marbleY, t) - jitter * 0.7;
            this.sparkGfx.lineBetween(px, py, nx, ny);
            px = nx;
            py = ny;
          }
        }
        this.sparkGfx.fillStyle(16774850, 0.9 * this.activeSpark.intensity);
        this.sparkGfx.fillCircle(marbleX, marbleY, 5 + Math.sin(this.elapsedSec * 25) * 1.5);
        this.sparkGfx.fillCircle(sx, sy, 4);
      }
      const mins = Math.floor(this.elapsedSec / 60);
      const secs = Math.floor(this.elapsedSec % 60);
      this.hudTimeText.setText(
        `TIME ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      );
      const fuelRatio = import_phaser2.default.Math.Clamp(this.fuel / Math.max(1, this.maxFuel), 0, 1);
      const maxBarW = this.scale.width < 780 || this.scale.height < 480 ? 150 : 190;
      this.hudFuelBar.width = Math.max(2, maxBarW * fuelRatio);
      this.hudFuelBar.setFillStyle(fuelRatio > 0.35 ? 15906891 : 15227455);
      this.hudFuelText.setText(`FUEL ${Math.round(fuelRatio * 100)}%`);
      this.hudFogPill.setAlpha(this.fogAlpha > 0.25 ? Math.min(1, (this.fogAlpha - 0.2) * 1.6) : 0);
      const boatField = computeMagneticField(this.boatX, this.boatY, this.magnets, coilBonus);
      const hudAngle = Math.hypot(boatField.x, boatField.y) > 0.02 ? Math.atan2(boatField.y, boatField.x) : Math.atan2(this.level.goal.y - this.boatY, this.level.goal.x - this.boatX);
      this.hudCompassNeedleGfx.clear();
      const hcx = this.hudCompassPos.x;
      const hcy = this.hudCompassPos.y;
      const hlen = 15;
      this.hudCompassNeedleGfx.lineStyle(3, 15881533, 1);
      this.hudCompassNeedleGfx.lineBetween(
        hcx,
        hcy,
        hcx + Math.cos(hudAngle) * hlen,
        hcy + Math.sin(hudAngle) * hlen
      );
      this.hudCompassNeedleGfx.lineStyle(3, 4955135, 1);
      this.hudCompassNeedleGfx.lineBetween(
        hcx,
        hcy,
        hcx - Math.cos(hudAngle) * hlen,
        hcy - Math.sin(hudAngle) * hlen
      );
      this.hudCompassNeedleGfx.fillStyle(16175993, 1);
      this.hudCompassNeedleGfx.fillCircle(hcx, hcy, 3);
    }
    publishState() {
      setGlobalGameState({
        screen: this.completed ? "outfitting" : "playing",
        levelId: this.level.id,
        levelName: this.level.name,
        score: this.score,
        lives: 3,
        fuel: Math.round(this.fuel),
        maxFuel: this.maxFuel,
        elapsedSec: Math.round(this.elapsedSec * 10) / 10,
        fogAlpha: Math.round(this.fogAlpha * 100) / 100,
        alloyHull: getSave().upgrades.alloyHull,
        player: {
          x: Math.round(this.boatX),
          y: Math.round(this.boatY),
          vx: Math.round(this.boatVx),
          vy: Math.round(this.boatVy),
          angle: Math.round(this.boatAngle * 100) / 100,
          vaulting: this.vaultTimer > 0
        },
        magnetCount: this.magnets.length,
        activeBridges: this.activeBridges.length
      });
    }
  };

  // src/scenes/OutfittingScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var OutfittingScene = class extends import_phaser3.default.Scene {
    result;
    waterTile;
    root;
    onResizeBound;
    constructor() {
      super("OutfittingScene");
    }
    init(data) {
      this.result = data.result ?? {
        levelId: 1,
        levelName: "Calm Cove",
        timeSec: 18,
        fuelRemaining: 85,
        maxFuel: 100,
        emblem: "gold",
        tokensEarned: 2,
        score: 1450
      };
    }
    create() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#0e2d3b");
      this.waterTile = this.add.tileSprite(0, 0, width, height, "harbor_water").setOrigin(0, 0);
      this.waterTile.setTileScale(0.55, 0.55);
      this.root = this.add.container(width / 2, height / 2);
      this.renderPanel();
      this.onResizeBound = () => {
        this.waterTile.setSize(this.scale.width, this.scale.height);
        this.root.setPosition(this.scale.width / 2, this.scale.height / 2);
        this.renderPanel();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) this.scale.off("resize", this.onResizeBound);
      });
      const save = getSave();
      setGlobalGameState({
        screen: this.result.levelId >= LEVELS.length ? "victory" : "outfitting",
        levelId: this.result.levelId,
        levelName: this.result.levelName,
        score: this.result.score,
        lives: 3,
        fuel: Math.round(this.result.fuelRemaining),
        maxFuel: this.result.maxFuel,
        elapsedSec: Math.round(this.result.timeSec * 10) / 10,
        fogAlpha: 0,
        alloyHull: save.upgrades.alloyHull,
        player: { x: 0, y: 0, vx: 0, vy: 0, angle: 0, vaulting: false },
        magnetCount: 0,
        activeBridges: 0
      });
    }
    renderPanel() {
      this.root.removeAll(true);
      const save = getSave();
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 760;
      const panelW = Math.min(w - 28, compact ? 740 : 820);
      const panelH = Math.min(h - 24, compact ? 355 : 530);
      const bg = this.add.graphics();
      bg.fillStyle(730160, 0.92);
      bg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
      bg.lineStyle(3, 14198344, 1);
      bg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
      this.root.add(bg);
      const isFinalLevel = this.result.levelId >= LEVELS.length;
      const emblemColor = this.result.emblem === "gold" ? "#f7c948" : this.result.emblem === "silver" ? "#dbe4ee" : "#d9884e";
      const emblemLabel = this.result.emblem === "gold" ? "\u2605 GOLD NAVIGATOR EMBLEM" : this.result.emblem === "silver" ? "\u2726 SILVER NAVIGATOR EMBLEM" : "\u25CF BRONZE NAVIGATOR EMBLEM";
      const headerY = -panelH / 2 + (compact ? 26 : 38);
      const header = this.add.text(
        0,
        headerY,
        isFinalLevel ? "GRAND BEACON REACHED!" : `${this.result.levelName.toUpperCase()} CLEARED!`,
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "22px" : "30px",
          fontStyle: "bold",
          color: "#f7ead0",
          stroke: "#071720",
          strokeThickness: 4
        }
      ).setOrigin(0.5);
      this.root.add(header);
      const emblemTxt = this.add.text(0, headerY + (compact ? 24 : 34), emblemLabel, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "15px" : "18px",
        color: emblemColor,
        stroke: "#071720",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.root.add(emblemTxt);
      const statsY = headerY + (compact ? 48 : 66);
      const fuelPct = Math.round(this.result.fuelRemaining / Math.max(1, this.result.maxFuel) * 100);
      const statsLine = `Time: ${this.result.timeSec.toFixed(1)}s   \u2022   Fuel Left: ${fuelPct}%   \u2022   Score: ${this.result.score}   \u2022   Salvage Tokens: ${save.tokens}`;
      const statsTxt = this.add.text(0, statsY, statsLine, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#bfe0ea"
      }).setOrigin(0.5);
      this.root.add(statsTxt);
      const dockTitleY = statsY + (compact ? 26 : 38);
      const dockTitle = this.add.text(0, dockTitleY, "HARBOR DRYDOCK \u2014 OUTFIT YOUR TUGBOAT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "15px" : "18px",
        fontStyle: "bold",
        color: "#f2c96b"
      }).setOrigin(0.5);
      this.root.add(dockTitle);
      const upgrades = [
        {
          key: "alloyHull",
          title: "Alloy Hull Plating",
          desc: "Slip right past aluminum crate roadblocks!",
          cost: 1,
          icon: "tugboat_alloy"
        },
        {
          key: "highTorqueCoil",
          title: "High-Torque Coil",
          desc: "+25% magnet reach & stronger bridge pull.",
          cost: 2,
          icon: "bar_magnet"
        },
        {
          key: "auxFuelTank",
          title: "Aux Fuel Tank",
          desc: "+35% thruster fuel for easier Gold runs.",
          cost: 2,
          icon: "buoy_checkpoint"
        }
      ];
      const cardGap = compact ? 10 : 16;
      const cardW = Math.floor((panelW - 44 - cardGap * 2) / 3);
      const cardH = compact ? 148 : 206;
      const cardY = dockTitleY + (compact ? 88 : 122);
      upgrades.forEach((u, i) => {
        const cx = (i - 1) * (cardW + cardGap);
        const owned = save.upgrades[u.key];
        const canAfford = save.tokens >= u.cost;
        const cardBg = this.add.graphics();
        const drawCard = (hover) => {
          cardBg.clear();
          cardBg.fillStyle(owned ? 1461337 : hover && canAfford ? 1722974 : 1127234, 0.96);
          cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
          cardBg.lineStyle(2, owned ? 5822093 : canAfford ? 14198344 : 3892085, 1);
          cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        };
        drawCard(false);
        const iconImg = this.add.image(0, -cardH / 2 + (compact ? 26 : 38), u.icon);
        const iconTarget = compact ? 34 : 46;
        const scale = Math.min(iconTarget / iconImg.width, iconTarget / iconImg.height);
        iconImg.setScale(scale);
        const nameTxt = this.add.text(0, -cardH / 2 + (compact ? 56 : 78), u.title, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "14px" : "17px",
          fontStyle: "bold",
          color: "#f7ead0",
          align: "center",
          wordWrap: { width: cardW - 14 }
        }).setOrigin(0.5);
        const descTxt = this.add.text(0, compact ? 14 : 16, u.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: "#bfe0ea",
          align: "center",
          wordWrap: { width: cardW - 18 }
        }).setOrigin(0.5);
        const actionLabel = owned ? "EQUIPPED" : `OUTFIT (${u.cost} ${u.cost === 1 ? "Token" : "Tokens"})`;
        const actionColor = owned ? "#6ee7b7" : canAfford ? "#ffd875" : "#7ea0b0";
        const actionTxt = this.add.text(0, cardH / 2 - (compact ? 18 : 24), actionLabel, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "13px" : "14px",
          color: actionColor
        }).setOrigin(0.5);
        const card = this.add.container(cx, cardY, [cardBg, iconImg, nameTxt, descTxt, actionTxt]);
        if (!owned && canAfford) {
          card.setSize(cardW, cardH);
          card.setInteractive({ useHandCursor: true });
          card.on("pointerover", () => drawCard(true));
          card.on("pointerout", () => drawCard(false));
          card.on("pointerdown", () => {
            audio.playFlip();
            const current = getSave();
            if (!current.upgrades[u.key] && current.tokens >= u.cost) {
              setSave({
                ...current,
                tokens: current.tokens - u.cost,
                upgrades: { ...current.upgrades, [u.key]: true }
              });
              this.renderPanel();
            }
          });
        }
        this.root.add(card);
      });
      const btnY = panelH / 2 - (compact ? 32 : 42);
      const makeBtn = (bx, label, fill, hoverFill, onClick) => {
        const bw = compact ? 168 : 196;
        const bh = compact ? 42 : 48;
        const g = this.add.graphics();
        const draw = (hov) => {
          g.clear();
          g.fillStyle(hov ? hoverFill : fill, 1);
          g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
          g.lineStyle(2, 16175993, 1);
          g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        };
        draw(false);
        const t = this.add.text(0, 0, label, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "16px" : "19px",
          fontStyle: "bold",
          color: "#fff8e7"
        }).setOrigin(0.5);
        const c = this.add.container(bx, btnY, [g, t]);
        c.setSize(bw, bh);
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => draw(true));
        c.on("pointerout", () => draw(false));
        c.on("pointerdown", () => {
          audio.playClick();
          onClick();
        });
        this.root.add(c);
      };
      makeBtn(-112, "REPLAY STAGE", 1724774, 2386821, () => {
        this.scene.start("HarborScene", { levelId: this.result.levelId });
      });
      if (isFinalLevel) {
        makeBtn(112, "HARBOR MAP", 13123883, 14702397, () => {
          this.scene.start("TitleScene");
        });
      } else {
        makeBtn(112, `NEXT HARBOR \u2192`, 13123883, 14702397, () => {
          this.scene.start("HarborScene", { levelId: this.result.levelId + 1 });
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.waterTile.tilePositionX += dt * 10;
      this.waterTile.tilePositionY += dt * 5;
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser4.default.Scene {
    waterTile;
    fieldGfx;
    magLeft;
    magRight;
    boat;
    uiRoot;
    elapsed = 0;
    starting = false;
    onResizeBound;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
    }
    create() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#12394a");
      this.waterTile = this.add.tileSprite(0, 0, width, height, "harbor_water").setOrigin(0, 0);
      this.waterTile.setTileScale(0.55, 0.55);
      this.fieldGfx = this.add.graphics();
      this.magLeft = this.add.image(0, 0, "bar_magnet").setScale(0.36);
      this.magRight = this.add.image(0, 0, "bar_magnet").setScale(0.36);
      this.boat = this.add.image(0, 0, getSave().upgrades.alloyHull ? "tugboat_alloy" : "tugboat").setScale(0.34);
      this.uiRoot = this.add.container(0, 0);
      this.buildUI();
      this.layout();
      this.onResizeBound = () => this.layout();
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame(1));
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame(1));
      setGlobalGameState({
        screen: "title",
        levelId: 1,
        levelName: LEVELS[0].name,
        score: 0,
        lives: 3,
        fuel: 100,
        maxFuel: 100,
        elapsedSec: 0,
        fogAlpha: 0,
        alloyHull: getSave().upgrades.alloyHull,
        player: { x: width / 2, y: height / 2, vx: 0, vy: 0, angle: 0, vaulting: false },
        magnetCount: 2,
        activeBridges: 1
      });
    }
    buildUI() {
      this.uiRoot.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const plateW = Math.min(w - 32, compact ? 540 : 620);
      const plateH = compact ? 290 : 370;
      const plate = this.add.graphics();
      plate.fillStyle(730160, 0.84);
      plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 20);
      plate.lineStyle(3, 14198344, 0.95);
      plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 20);
      plate.lineStyle(1, 16179099, 0.45);
      plate.strokeRoundedRect(-plateW / 2 + 7, -plateH / 2 + 7, plateW - 14, plateH - 14, 14);
      this.uiRoot.add(plate);
      const compassIcon = this.add.image(0, -plateH / 2, "compass_base").setScale(compact ? 0.2 : 0.26);
      this.uiRoot.add(compassIcon);
      const title = this.add.text(0, -plateH / 2 + (compact ? 68 : 92), "MAGNETIC HARBOR\nNAVIGATOR", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "28px" : "42px",
        fontStyle: "bold",
        color: "#f7ead0",
        align: "center",
        lineSpacing: compact ? 2 : 4,
        stroke: "#081b24",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiRoot.add(title);
      const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches;
      const subtitleStr = isTouch ? "Drag or tap bar magnets to guide your tugboat through the misty harbor" : "Rotate & flip bar magnets to steer your magnetized tugboat to the lighthouse";
      const subtitle = this.add.text(0, -plateH / 2 + (compact ? 128 : 168), subtitleStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#bfe0ea",
        align: "center",
        wordWrap: { width: plateW - 48 }
      }).setOrigin(0.5);
      this.uiRoot.add(subtitle);
      const btnY = compact ? 24 : 36;
      const btnW = compact ? 200 : 230;
      const btnH = compact ? 48 : 56;
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 14702397 : 13123883, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
        btnBg.lineStyle(3, 16175993, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      };
      drawBtn(false);
      const btnText = this.add.text(0, 0, "SET SAIL", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "22px" : "26px",
        fontStyle: "bold",
        color: "#fff8e7",
        stroke: "#59160c",
        strokeThickness: 4
      }).setOrigin(0.5);
      const startBtn = this.add.container(0, btnY, [btnBg, btnText]);
      startBtn.setSize(btnW, btnH);
      startBtn.setInteractive({ useHandCursor: true });
      startBtn.on("pointerover", () => drawBtn(true));
      startBtn.on("pointerout", () => drawBtn(false));
      startBtn.on("pointerdown", () => {
        audio.unlockAndPlayBgm();
        audio.playClick();
        this.startGame(1);
      });
      this.uiRoot.add(startBtn);
      const save = getSave();
      const pillY = compact ? 92 : 122;
      const pillW = compact ? 116 : 132;
      const pillH = compact ? 38 : 44;
      const gap = 10;
      const totalW = LEVELS.length * pillW + (LEVELS.length - 1) * gap;
      LEVELS.forEach((lvl, idx) => {
        const unlocked = lvl.id <= save.unlockedLevel;
        const emblem = save.bestEmblems[lvl.id] || "none";
        const px = -totalW / 2 + pillW / 2 + idx * (pillW + gap);
        const pillBg = this.add.graphics();
        const fillCol = unlocked ? 1459287 : 928310;
        const borderCol = emblem === "gold" ? 16238920 : emblem === "silver" ? 13358561 : emblem === "bronze" ? 14058571 : unlocked ? 7252156 : 3298662;
        const drawPill = (hover) => {
          pillBg.clear();
          pillBg.fillStyle(hover && unlocked ? 2121077 : fillCol, 0.95);
          pillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
          pillBg.lineStyle(2, borderCol, unlocked ? 1 : 0.45);
          pillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
        };
        drawPill(false);
        const badge = emblem === "gold" ? "\u2605 " : emblem === "silver" ? "\u2726 " : emblem === "bronze" ? "\u25CF " : unlocked ? "" : "\u{1F512} ";
        const shortName = lvl.id === 1 ? "Calm Cove" : lvl.id === 2 ? "Riptide" : lvl.id === 3 ? "Fog Shoals" : "Grand Strait";
        const pillTxt = this.add.text(0, 0, `${badge}${lvl.id}. ${shortName}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "13px",
          color: unlocked ? "#eaf4f8" : "#7195a3"
        }).setOrigin(0.5);
        const pill = this.add.container(px, pillY, [pillBg, pillTxt]);
        if (unlocked) {
          pill.setSize(pillW, pillH);
          pill.setInteractive({ useHandCursor: true });
          pill.on("pointerover", () => drawPill(true));
          pill.on("pointerout", () => drawPill(false));
          pill.on("pointerdown", () => {
            audio.unlockAndPlayBgm();
            audio.playClick();
            this.startGame(lvl.id);
          });
        }
        this.uiRoot.add(pill);
      });
    }
    layout() {
      const { width, height } = this.scale;
      this.waterTile.setSize(width, height);
      this.uiRoot.setPosition(width / 2, height / 2);
      const spread = Math.min(width * 0.38, 430);
      this.magLeft.setPosition(width / 2 - spread, height * 0.5);
      this.magRight.setPosition(width / 2 + spread, height * 0.5);
      this.buildUI();
    }
    startGame(levelId) {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndPlayBgm();
      this.scene.start("HarborScene", { levelId });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      this.waterTile.tilePositionX += dt * 14;
      this.waterTile.tilePositionY += dt * 7;
      const { width, height } = this.scale;
      this.magLeft.rotation = Math.sin(this.elapsed * 0.8) * 0.25;
      this.magRight.rotation = Math.sin(this.elapsed * 0.8 + 1.2) * 0.25;
      const boatX = width / 2 + Math.sin(this.elapsed * 0.9) * Math.min(260, width * 0.24);
      const boatY = height * 0.13 + Math.cos(this.elapsed * 1.4) * 10;
      this.boat.setPosition(boatX, boatY);
      this.boat.rotation = Math.cos(this.elapsed * 0.9) > 0 ? 0.08 * Math.sin(this.elapsed * 2) : Math.PI;
      this.fieldGfx.clear();
      this.drawDemoArcs(this.magLeft.x, this.magLeft.y, this.magLeft.rotation);
      this.drawDemoArcs(this.magRight.x, this.magRight.y, this.magRight.rotation);
    }
    drawDemoArcs(mx, my, angle) {
      const rings = [56, 86, 118];
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      this.fieldGfx.lineStyle(2, 15918014, 0.22);
      for (const r of rings) {
        for (const side of [-1, 1]) {
          const steps = 16;
          for (let i = 0; i < steps; i += 2) {
            const t0 = i / steps * Math.PI;
            const t1 = (i + 1) / steps * Math.PI;
            const lx0 = Math.cos(t0) * r;
            const ly0 = Math.sin(t0) * r * 0.65 * side;
            const lx1 = Math.cos(t1) * r;
            const ly1 = Math.sin(t1) * r * 0.65 * side;
            this.fieldGfx.lineBetween(
              mx + lx0 * cos - ly0 * sin,
              my + lx0 * sin + ly0 * cos,
              mx + lx1 * cos - ly1 * sin,
              my + lx1 * sin + ly1 * cos
            );
          }
        }
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game2) {
    const nodes = game2.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#0b2430",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    callbacks: {
      postBoot: (game2) => {
        enableTileSpriteHardwareRepeat(game2);
        const canvas = game2.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, HarborScene, OutfittingScene]
  };
  var game = new import_phaser5.default.Game(config);
  initWindowGameHandle(game);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUNsUFZvay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9IYXJib3JTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9zdGF0ZUJyaWRnZS50cyIsICIuLi9zcmMvc2NlbmVzL091dGZpdHRpbmdTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEhhcmJvclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSGFyYm9yU2NlbmUnO1xuaW1wb3J0IHsgT3V0Zml0dGluZ1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3V0Zml0dGluZ1NjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IGluaXRXaW5kb3dHYW1lSGFuZGxlIH0gZnJvbSAnLi9zdGF0ZUJyaWRnZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwYjI0MzAnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgSGFyYm9yU2NlbmUsIE91dGZpdHRpbmdTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5pbml0V2luZG93R2FtZUhhbmRsZShnYW1lKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGh5ZHJhdGVTYXZlQXN5bmMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwZTJkM2InKTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC42KTtcbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIGJhclcsIDE0LCAweDE3M2Y1Mikuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkOWE4NGUpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gYmFyVyAvIDIgKyAyLCBoZWlnaHQgLyAyLCA0LCAxMCwgMHhmMmM5NmIpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2OiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAoYmFyVyAtIDQpICogdik7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAmIFNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmJvcl93YXRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvaGFyYm9yX3dhdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHVnYm9hdCcsICdhc3NldHMvc3ByaXRlcy90dWdib2F0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHVnYm9hdF9hbGxveScsICdhc3NldHMvc3ByaXRlcy90dWdib2F0X2FsbG95LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFyX21hZ25ldCcsICdhc3NldHMvc3ByaXRlcy9iYXJfbWFnbmV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9ja19waWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2RvY2tfcGllci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYXRlX2FsdW1pbnVtJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX2FsdW1pbnVtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JhdGVfcGxhc3RpYycsICdhc3NldHMvc3ByaXRlcy9jcmF0ZV9wbGFzdGljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVveV9jaGVja3BvaW50JywgJ2Fzc2V0cy9zcHJpdGVzL2J1b3lfY2hlY2twb2ludC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpZ2h0aG91c2VfZG9jaycsICdhc3NldHMvc3ByaXRlcy9saWdodGhvdXNlX2RvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb21wYXNzX2Jhc2UnLCAnYXNzZXRzL3Nwcml0ZXMvY29tcGFzc19iYXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVtcGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2J1bXBlci5wbmcnKTtcblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdoYXJib3JfYmdtJywgJ2Fzc2V0cy9hdWRpby9oYXJib3JfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbWFnbmV0X3JvdGF0ZScsICdhc3NldHMvYXVkaW8vbWFnbmV0X3JvdGF0ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ21hZ25ldF9mbGlwJywgJ2Fzc2V0cy9hdWRpby9tYWduZXRfZmxpcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NwYXJrX2NoaW1lJywgJ2Fzc2V0cy9hdWRpby9zcGFya19jaGltZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2J1b3lfc3ByaW5nJywgJ2Fzc2V0cy9hdWRpby9idW95X3NwcmluZy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2J1bXBlcl9ib3VuY2UnLCAnYXNzZXRzL2F1ZGlvL2J1bXBlcl9ib3VuY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdjcmF0ZV9jbGluaycsICdhc3NldHMvYXVkaW8vY3JhdGVfY2xpbmsud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd0aWRlX3dob29zaCcsICdhc3NldHMvYXVkaW8vdGlkZV93aG9vc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd2aWN0b3J5X2ZhbmZhcmUnLCAnYXNzZXRzL2F1ZGlvL3ZpY3RvcnlfZmFuZmFyZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3VpX2NsaWNrJywgJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnKTtcbiAgfVxuXG4gIGFzeW5jIGNyZWF0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzICsgaHlkcmF0ZWQgc2F2ZSBkYXRhXG4gICAgY29uc3QgZm9udHNSZWFkeSA9XG4gICAgICB0eXBlb2YgZG9jdW1lbnQgIT09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50LmZvbnRzPy5yZWFkeVxuICAgICAgICA/IFByb21pc2UucmFjZShbXG4gICAgICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyKSA9PiBzZXRUaW1lb3V0KHIsIDQwMCkpLFxuICAgICAgICAgIF0pXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBhd2FpdCBQcm9taXNlLmFsbChbZm9udHNSZWFkeSwgaHlkcmF0ZVNhdmVBc3luYygpXSk7XG4gICAgYXVkaW8uaW5pdCh0aGlzLnNvdW5kKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBFbWJsZW1UaWVyLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdtaG5fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAxLFxuICB0b2tlbnM6IDAsXG4gIHVwZ3JhZGVzOiB7XG4gICAgYWxsb3lIdWxsOiBmYWxzZSxcbiAgICBoaWdoVG9ycXVlQ29pbDogZmFsc2UsXG4gICAgYXV4RnVlbFRhbms6IGZhbHNlLFxuICB9LFxuICBiZXN0RW1ibGVtczoge30sXG4gIGJlc3RTY29yZXM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHJlYWRGYWxsYmFjayhrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCB1c2UgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cbiAgY29uc3QgbWVtID0gbWVtb3J5U3RvcmUuZ2V0KGtleSk7XG4gIGlmIChtZW0pIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIEpTT04ucGFyc2UobWVtKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgU2VjdXJpdHlFcnJvciBpbiBzYW5kYm94ZWQgaWZyYW1lc1xuICB9XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCByYXdVcGdyYWRlcyA9IChvYmoudXBncmFkZXMgJiYgdHlwZW9mIG9iai51cGdyYWRlcyA9PT0gJ29iamVjdCdcbiAgICA/IG9iai51cGdyYWRlc1xuICAgIDoge30pIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuXG4gIGNvbnN0IGJlc3RFbWJsZW1zOiBSZWNvcmQ8bnVtYmVyLCBFbWJsZW1UaWVyPiA9IHt9O1xuICBpZiAob2JqLmJlc3RFbWJsZW1zICYmIHR5cGVvZiBvYmouYmVzdEVtYmxlbXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLmJlc3RFbWJsZW1zIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKGlkKSAmJiAodiA9PT0gJ2Jyb256ZScgfHwgdiA9PT0gJ3NpbHZlcicgfHwgdiA9PT0gJ2dvbGQnIHx8IHYgPT09ICdub25lJykpIHtcbiAgICAgICAgYmVzdEVtYmxlbXNbaWRdID0gdjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBiZXN0U2NvcmVzOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmouYmVzdFNjb3JlcyAmJiB0eXBlb2Ygb2JqLmJlc3RTY29yZXMgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLmJlc3RTY29yZXMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgICAgYmVzdFNjb3Jlc1tpZF0gPSB2O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZExldmVsOlxuICAgICAgdHlwZW9mIG9iai51bmxvY2tlZExldmVsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkTGV2ZWwpXG4gICAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNCwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRMZXZlbCkpKVxuICAgICAgICA6IERFRkFVTFRfU0FWRS51bmxvY2tlZExldmVsLFxuICAgIHRva2VuczpcbiAgICAgIHR5cGVvZiBvYmoudG9rZW5zID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnRva2VucylcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai50b2tlbnMpKVxuICAgICAgICA6IERFRkFVTFRfU0FWRS50b2tlbnMsXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIGFsbG95SHVsbDogQm9vbGVhbihyYXdVcGdyYWRlcy5hbGxveUh1bGwpLFxuICAgICAgaGlnaFRvcnF1ZUNvaWw6IEJvb2xlYW4ocmF3VXBncmFkZXMuaGlnaFRvcnF1ZUNvaWwpLFxuICAgICAgYXV4RnVlbFRhbms6IEJvb2xlYW4ocmF3VXBncmFkZXMuYXV4RnVlbFRhbmspLFxuICAgIH0sXG4gICAgYmVzdEVtYmxlbXMsXG4gICAgYmVzdFNjb3JlcyxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5sZXQgY2FjaGVkU2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNhdmUoKTogU2F2ZURhdGEge1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNldFNhdmUobmV4dDogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY2FjaGVkU2F2ZSA9IG5leHQ7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjYWNoZWRTYXZlKS5jYXRjaCgoKSA9PiB7XG4gICAgICB3cml0ZUZhbGxiYWNrKFNBVkVfS0VZLCBjYWNoZWRTYXZlKTtcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICB3cml0ZUZhbGxiYWNrKFNBVkVfS0VZLCBjYWNoZWRTYXZlKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmVBc3luYygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBjYWNoZWRTYXZlID0gaHlkcmF0ZVNhdmUocmVzdWx0ID8/IHJlYWRGYWxsYmFjayhTQVZFX0tFWSkpO1xuICAgICAgcmV0dXJuIGNhY2hlZFNhdmU7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjYWNoZWRTYXZlID0gaHlkcmF0ZVNhdmUocmVhZEZhbGxiYWNrKFNBVkVfS0VZKSk7XG4gICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICB9XG4gIH1cbiAgY2FjaGVkU2F2ZSA9IGh5ZHJhdGVTYXZlKHJlYWRGYWxsYmFjayhTQVZFX0tFWSkpO1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZW1ibGVtUmFuayh0aWVyOiBFbWJsZW1UaWVyKTogbnVtYmVyIHtcbiAgc3dpdGNoICh0aWVyKSB7XG4gICAgY2FzZSAnZ29sZCc6IHJldHVybiAzO1xuICAgIGNhc2UgJ3NpbHZlcic6IHJldHVybiAyO1xuICAgIGNhc2UgJ2Jyb256ZSc6IHJldHVybiAxO1xuICAgIGRlZmF1bHQ6IHJldHVybiAwO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2V0U2F2ZSwgc2V0U2F2ZSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuXG5jbGFzcyBBdWRpb0NvbnRyb2xsZXIge1xuICBwcml2YXRlIHNvdW5kTWdyOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kTWFuYWdlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U3BhcmtUaW1lID0gMDtcbiAgcHJpdmF0ZSBsYXN0Um90YXRlVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdFRpZGVUaW1lID0gMDtcblxuICBpbml0KHNvdW5kTWdyOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kTWFuYWdlcik6IHZvaWQge1xuICAgIHRoaXMuc291bmRNZ3IgPSBzb3VuZE1ncjtcbiAgICB0aGlzLm11dGVkID0gZ2V0U2F2ZSgpLm11dGVkO1xuICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gIH1cblxuICB1bmxvY2tBbmRQbGF5QmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zb3VuZE1ncikgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGNvbnN0IGN0eCA9ICh0aGlzLnNvdW5kTWdyIGFzIHVua25vd24gYXMgeyBjb250ZXh0PzogQXVkaW9Db250ZXh0IH0pLmNvbnRleHQ7XG4gICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ2hhcmJvcl9iZ20nKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNvdW5kTWdyLmFkZCgnaGFyYm9yX2JnbScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjM0LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQXV0b3BsYXkgbWF5IHdhaXQgZm9yIG5leHQgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5zb3VuZE1ncikge1xuICAgICAgdGhpcy5zb3VuZE1nci5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIH1cbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHNldFNhdmUoeyAuLi5zYXZlLCBtdXRlZDogdGhpcy5tdXRlZCB9KTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHBsYXlTZngoa2V5OiBzdHJpbmcsIHZvbHVtZSA9IDAuNTUsIHJhdGUgPSAxKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNvdW5kTWdyIHx8IHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBkZWNvZGUgZWRnZSBjYXNlc1xuICAgIH1cbiAgfVxuXG4gIHBsYXlSb3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFJvdGF0ZVRpbWUgPCA5MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFJvdGF0ZVRpbWUgPSBub3c7XG4gICAgdGhpcy5wbGF5U2Z4KCdtYWduZXRfcm90YXRlJywgMC4zLCAwLjkyICsgTWF0aC5yYW5kb20oKSAqIDAuMTYpO1xuICB9XG5cbiAgcGxheUZsaXAoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdtYWduZXRfZmxpcCcsIDAuNTUsIDAuOTYgKyBNYXRoLnJhbmRvbSgpICogMC4wOCk7XG4gIH1cblxuICBwbGF5U3BhcmsoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFNwYXJrVGltZSA8IDM0MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNwYXJrVGltZSA9IG5vdztcbiAgICB0aGlzLnBsYXlTZngoJ3NwYXJrX2NoaW1lJywgMC4zNiwgMC45ICsgTWF0aC5yYW5kb20oKSAqIDAuMjIpO1xuICB9XG5cbiAgcGxheUJ1b3koKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdidW95X3NwcmluZycsIDAuNjIsIDEuMCk7XG4gIH1cblxuICBwbGF5QnVtcGVyKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnYnVtcGVyX2JvdW5jZScsIDAuNTUsIDAuOTUgKyBNYXRoLnJhbmRvbSgpICogMC4xKTtcbiAgfVxuXG4gIHBsYXlDcmF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ2NyYXRlX2NsaW5rJywgMC41LCAwLjkyICsgTWF0aC5yYW5kb20oKSAqIDAuMTYpO1xuICB9XG5cbiAgcGxheVRpZGUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFRpZGVUaW1lIDwgMTQwMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFRpZGVUaW1lID0gbm93O1xuICAgIHRoaXMucGxheVNmeCgndGlkZV93aG9vc2gnLCAwLjI1LCAwLjk1ICsgTWF0aC5yYW5kb20oKSAqIDAuMSk7XG4gIH1cblxuICBwbGF5VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3ZpY3RvcnlfZmFuZmFyZScsIDAuNjUsIDEuMCk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNDUsIDEuMCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTLCBXT1JMRF9IRUlHSFQsIFdPUkxEX1dJRFRIIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7XG4gIEJyaWRnZUxpbmssXG4gIGNvbXB1dGVNYWduZXRpY0ZpZWxkLFxuICBjb21wdXRlTWFnbmV0aWNGb3JjZU9uQm9hdCxcbiAgZGV0ZWN0TWFnbmV0aWNCcmlkZ2VzLFxuICBnZXRNYWduZXRQb2xlcyxcbiAgTUFHTkVUX0hBTEZfTEVOR1RILFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IGVtYmxlbVJhbmssIGdldFNhdmUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNldFNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyByZWdpc3RlclNjZW5lSG9va3MsIHNldEdsb2JhbEdhbWVTdGF0ZSB9IGZyb20gJy4uL3N0YXRlQnJpZGdlJztcbmltcG9ydCB7XG4gIEJ1bXBlckRlZixcbiAgQ3JhdGVEZWYsXG4gIEVtYmxlbVRpZXIsXG4gIExldmVsQ29uZmlnLFxuICBMZXZlbFJlc3VsdCxcbiAgTWFnbmV0UnVudGltZSxcbiAgVmVjMixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ3JhdGVSdW50aW1lIGV4dGVuZHMgQ3JhdGVEZWYge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBsYXN0Q2xpbmtUaW1lOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDb21wYXNzUnVudGltZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBiYXNlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIG5lZWRsZUFuZ2xlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBCdW95UnVudGltZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYWN0aXZhdGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdCYWRnZSB7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdha2VQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEhhcmJvclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBsZXZlbCE6IExldmVsQ29uZmlnO1xuICBwcml2YXRlIGxldmVsSWQgPSAxO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgbGlzdCAmIER1YWwgQ2FtZXJhICh3b3JsZCB2cyBzY3JlZW4tc3BhY2UgSFVEKVxuICBwcml2YXRlIHdvcmxkT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGh1ZFJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZENhbWVyYSE6IFBoYXNlci5DYW1lcmFzLlNjZW5lMkQuQ2FtZXJhO1xuXG4gIC8vIFdvcmxkIGxheWVyc1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHRpZGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmllbGRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FrZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtYWduZXRCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZm9nT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhYm92ZUZvZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGFya0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBFbnRpdGllc1xuICBwcml2YXRlIG1hZ25ldHM6IE1hZ25ldFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIG1hZ25ldFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgbWFnbmV0TGFiZWxzOiBBcnJheTx7IG46IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0OyBzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9PiA9IFtdO1xuICBwcml2YXRlIGNyYXRlczogQ3JhdGVSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBidW1wZXJzOiBCdW1wZXJEZWZbXSA9IFtdO1xuICBwcml2YXRlIGNvbXBhc3NlczogQ29tcGFzc1J1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIGJ1b3lzOiBCdW95UnVudGltZVtdID0gW107XG4gIHByaXZhdGUgZ29hbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnb2FsR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgYm9hdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBCb2F0IFBoeXNpY3MgU3RhdGVcbiAgcHJpdmF0ZSBib2F0WCA9IDE0MDtcbiAgcHJpdmF0ZSBib2F0WSA9IDQyMDtcbiAgcHJpdmF0ZSBib2F0VnggPSAwO1xuICBwcml2YXRlIGJvYXRWeSA9IDA7XG4gIHByaXZhdGUgYm9hdEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBib2F0UmFkaXVzID0gMjI7XG4gIHByaXZhdGUgdmF1bHRUaW1lciA9IDA7XG5cbiAgLy8gRW1lcmdlbmN5IEJ1b3kgU3RhdGVcbiAgcHJpdmF0ZSBjaGVja3BvaW50OiBWZWMyID0geyB4OiAxNDAsIHk6IDQyMCB9O1xuICBwcml2YXRlIGJ1b3lQdWxsVGltZXIgPSAwO1xuICBwcml2YXRlIGJ1b3lQdWxsU3RhcnQ6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfTtcblxuICAvLyBHYW1lcGxheSBTdGF0ZVxuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIGZ1ZWwgPSAxMDA7XG4gIHByaXZhdGUgbWF4RnVlbCA9IDEwMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgZm9nQWxwaGEgPSAwO1xuICBwcml2YXRlIGFjdGl2ZUJyaWRnZXM6IEJyaWRnZUxpbmtbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVNwYXJrOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBwb2xlOiAnTicgfCAnUyc7IGludGVuc2l0eTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBFZmZlY3RzXG4gIHByaXZhdGUgd2FrZXM6IFdha2VQdWZmW10gPSBbXTtcbiAgcHJpdmF0ZSB3YWtlU3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgYmFkZ2VzOiBGbG9hdGluZ0JhZGdlW10gPSBbXTtcblxuICAvLyBJbnB1dCBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nTWFnbmV0OiBNYWduZXRSdW50aW1lIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0V29ybGQ6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBoYXNEcmFnZ2VkID0gZmFsc2U7XG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleXM/OiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBSOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEY6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgTTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICAvLyBIVUQgcmVmZXJlbmNlc1xuICBwcml2YXRlIGh1ZExldmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFRpbWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRnVlbEJhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaHVkRnVlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRGb2dQaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRDb21wYXNzTmVlZGxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZENvbXBhc3NQb3M6IFZlYzIgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBodWRNdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0hhcmJvclNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIHRyYWNrV29ybGQ8VCBleHRlbmRzIFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0PihvYmo6IFQpOiBUIHtcbiAgICB0aGlzLndvcmxkT2JqZWN0cy5wdXNoKG9iaik7XG4gICAgaWYgKHRoaXMuaHVkQ2FtZXJhKSB7XG4gICAgICB0aGlzLmh1ZENhbWVyYS5pZ25vcmUob2JqKTtcbiAgICB9XG4gICAgcmV0dXJuIG9iajtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgbGV2ZWxJZD86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbElkID0gZGF0YT8ubGV2ZWxJZCA/PyAxO1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFMuZmluZCgobCkgPT4gbC5pZCA9PT0gdGhpcy5sZXZlbElkKSA/PyBMRVZFTFNbMF07XG4gICAgdGhpcy5jb21wbGV0ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5mb2dBbHBoYSA9IDA7XG4gICAgdGhpcy52YXVsdFRpbWVyID0gMDtcbiAgICB0aGlzLmJ1b3lQdWxsVGltZXIgPSAwO1xuICAgIHRoaXMuZHJhZ2dpbmdNYWduZXQgPSBudWxsO1xuICAgIHRoaXMuaGFzRHJhZ2dlZCA9IGZhbHNlO1xuICAgIHRoaXMud29ybGRPYmplY3RzID0gW107XG4gICAgdGhpcy53YWtlcyA9IFtdO1xuICAgIHRoaXMuYmFkZ2VzID0gW107XG4gICAgdGhpcy5tYWduZXRzID0gW107XG4gICAgdGhpcy5tYWduZXRTcHJpdGVzID0gW107XG4gICAgdGhpcy5tYWduZXRMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmNyYXRlcyA9IFtdO1xuICAgIHRoaXMuY29tcGFzc2VzID0gW107XG4gICAgdGhpcy5idW95cyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQnJpZGdlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlU3BhcmsgPSBudWxsO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICB0aGlzLm1heEZ1ZWwgPSBzYXZlLnVwZ3JhZGVzLmF1eEZ1ZWxUYW5rID8gMTM1IDogMTAwO1xuICAgIHRoaXMuZnVlbCA9IHRoaXMubWF4RnVlbDtcbiAgICB0aGlzLnNjb3JlID0gMDtcblxuICAgIHRoaXMuYm9hdFggPSB0aGlzLmxldmVsLnN0YXJ0Lng7XG4gICAgdGhpcy5ib2F0WSA9IHRoaXMubGV2ZWwuc3RhcnQueTtcbiAgICB0aGlzLmJvYXRWeCA9IDA7XG4gICAgdGhpcy5ib2F0VnkgPSAwO1xuICAgIHRoaXMuYm9hdEFuZ2xlID0gMDtcbiAgICB0aGlzLmNoZWNrcG9pbnQgPSB7IHg6IHRoaXMubGV2ZWwuc3RhcnQueCwgeTogdGhpcy5sZXZlbC5zdGFydC55IH07XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMGQyYzNhJyk7XG5cbiAgICAvLyBEZWRpY2F0ZWQgSFVEIGNhbWVyYSBhdCBuYXRpdmUgMToxIHNjYWxlXG4gICAgdGhpcy5odWRDYW1lcmEgPSB0aGlzLmNhbWVyYXMuYWRkKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjAwKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5pZ25vcmUodGhpcy5odWRSb290KTtcblxuICAgIC8vIDEuIFdhdGVyIGJhY2tncm91bmRcbiAgICB0aGlzLndhdGVyVGlsZSA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50aWxlU3ByaXRlKDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQsICdoYXJib3Jfd2F0ZXInKVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAgIC5zZXRUaWxlU2NhbGUoMC41NSwgMC41NSlcbiAgICAgICAgLnNldERlcHRoKDApXG4gICAgKTtcblxuICAgIC8vIDIuIEFuaW1hdGVkIHRpZGUgY3VycmVudCBhcnJvd3MgJiBzdHJlYWtzXG4gICAgdGhpcy50aWRlR2Z4ID0gdGhpcy50cmFja1dvcmxkKHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMikpO1xuXG4gICAgLy8gMy4gSXJvbi1maWxpbmcgZGlwb2xlIGZpZWxkIGFyY3MgJiBicmlkZ2Ugc3RyZWFtc1xuICAgIHRoaXMuZmllbGRHZnggPSB0aGlzLnRyYWNrV29ybGQodGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KSk7XG5cbiAgICAvLyA0LiBXYXRlciB3YWtlc1xuICAgIHRoaXMud2FrZUdmeCA9IHRoaXMudHJhY2tXb3JsZCh0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpKTtcblxuICAgIC8vIDUuIEhhcmJvciB3b29kZW4gZG9ja3MgLyBwaWVyc1xuICAgIHRoaXMuYnVpbGREb2NrcygpO1xuXG4gICAgLy8gNi4gUnViYmVyIGJ1bXBlcnNcbiAgICB0aGlzLmJ1bXBlcnMgPSB0aGlzLmxldmVsLmJ1bXBlcnMubWFwKChiKSA9PiAoeyAuLi5iIH0pKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idW1wZXJzKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLnRyYWNrV29ybGQoXG4gICAgICAgIHRoaXMuYWRkLmltYWdlKGIueCwgYi55LCAnYnVtcGVyJykuc2V0RGlzcGxheVNpemUoYi5sZW5ndGgsIDQwKS5zZXRSb3RhdGlvbihiLmFuZ2xlKS5zZXREZXB0aCgxMClcbiAgICAgICk7XG4gICAgICB2b2lkIGltZztcbiAgICB9XG5cbiAgICAvLyA3LiBDaGVja3BvaW50ICYgRW1lcmdlbmN5IEJ1b3lzXG4gICAgZm9yIChjb25zdCBiZCBvZiB0aGlzLmxldmVsLmJ1b3lzKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgICAgdGhpcy5hZGQuaW1hZ2UoYmQueCwgYmQueSwgJ2J1b3lfY2hlY2twb2ludCcpLnNldFNjYWxlKDAuMTgpLnNldERlcHRoKDEyKVxuICAgICAgKTtcbiAgICAgIHRoaXMuYnVveXMucHVzaCh7XG4gICAgICAgIHg6IGJkLngsXG4gICAgICAgIHk6IGJkLnksXG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIGFjdGl2YXRlZDogQm9vbGVhbihiZC5pc1N0YXJ0KSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDguIEdvYWwgTGlnaHRob3VzZSBEb2NrXG4gICAgdGhpcy5nb2FsR2xvdyA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUodGhpcy5sZXZlbC5nb2FsLngsIHRoaXMubGV2ZWwuZ29hbC55LCB0aGlzLmxldmVsLmdvYWxSYWRpdXMgKyAxMCwgMHhmN2QyNmEsIDAuMjIpXG4gICAgICAgIC5zZXREZXB0aCgxMylcbiAgICApO1xuICAgIHRoaXMuZ29hbFNwcml0ZSA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgIHRoaXMuYWRkLmltYWdlKHRoaXMubGV2ZWwuZ29hbC54LCB0aGlzLmxldmVsLmdvYWwueSwgJ2xpZ2h0aG91c2VfZG9jaycpLnNldFNjYWxlKDAuNDIpLnNldERlcHRoKDE0KVxuICAgICk7XG5cbiAgICAvLyA5LiBOb24tTWFnbmV0aWMgQWx1bWludW0gJiBQbGFzdGljIENyYXRlc1xuICAgIGZvciAoY29uc3QgY2Qgb2YgdGhpcy5sZXZlbC5jcmF0ZXMpIHtcbiAgICAgIGNvbnN0IHN6ID0gY2Quc2l6ZSA/PyA1NDtcbiAgICAgIGNvbnN0IGtleSA9IGNkLmtpbmQgPT09ICdhbHVtaW51bScgPyAnY3JhdGVfYWx1bWludW0nIDogJ2NyYXRlX3BsYXN0aWMnO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnRyYWNrV29ybGQoXG4gICAgICAgIHRoaXMuYWRkLmltYWdlKGNkLngsIGNkLnksIGtleSkuc2V0RGlzcGxheVNpemUoc3osIHN6KS5zZXREZXB0aCgxNilcbiAgICAgICk7XG4gICAgICB0aGlzLmNyYXRlcy5wdXNoKHtcbiAgICAgICAgLi4uY2QsXG4gICAgICAgIHNpemU6IHN6LFxuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICB2eDogMCxcbiAgICAgICAgdnk6IDAsXG4gICAgICAgIGxhc3RDbGlua1RpbWU6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyAxMC4gSW50ZXJhY3RpdmUgUm90YXRhYmxlIEJhciBNYWduZXRzIChicmFzcyBwaXZvdCBtb3VudCArIGNyaXNwIHJvdGF0aW5nIHBhaW50ZWQgcmVkL2JsdWUgYmFyKVxuICAgIGZvciAoY29uc3QgbWQgb2YgdGhpcy5sZXZlbC5tYWduZXRzKSB7XG4gICAgICBjb25zdCBydDogTWFnbmV0UnVudGltZSA9IHtcbiAgICAgICAgLi4ubWQsXG4gICAgICAgIHN0cmVuZ3RoOiBtZC5zdHJlbmd0aCA/PyAxLjE1LFxuICAgICAgICByYWRpdXM6IG1kLnJhZGl1cyA/PyAyNDUsXG4gICAgICAgIHRhcmdldEFuZ2xlOiBtZC5hbmdsZSxcbiAgICAgICAgZ2xvd0ludGVuc2l0eTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLm1hZ25ldHMucHVzaChydCk7XG5cbiAgICAgIGNvbnN0IHNwID0gdGhpcy50cmFja1dvcmxkKFxuICAgICAgICB0aGlzLmFkZC5pbWFnZShydC54LCBydC55LCAnY29tcGFzc19iYXNlJykuc2V0U2NhbGUoMC4zNSkuc2V0VGludCgweGYyZDk5Yikuc2V0RGVwdGgoMTgpXG4gICAgICApO1xuICAgICAgdGhpcy5tYWduZXRTcHJpdGVzLnB1c2goc3ApO1xuICAgIH1cbiAgICB0aGlzLm1hZ25ldEJhckdmeCA9IHRoaXMudHJhY2tXb3JsZCh0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE5KSk7XG5cbiAgICAvLyAxMS4gTWFnbmV0aXplZCBUdWdib2F0ICYgU3RlZWwgTWFyYmxlXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBjb25zdCBib2F0S2V5ID0gc2F2ZS51cGdyYWRlcy5hbGxveUh1bGwgPyAndHVnYm9hdF9hbGxveScgOiAndHVnYm9hdCc7XG4gICAgdGhpcy5ib2F0U3ByaXRlID0gdGhpcy50cmFja1dvcmxkKFxuICAgICAgdGhpcy5hZGQuaW1hZ2UodGhpcy5ib2F0WCwgdGhpcy5ib2F0WSwgYm9hdEtleSkuc2V0U2NhbGUoMC4yOCkuc2V0RGVwdGgoMjQpXG4gICAgKTtcblxuICAgIC8vIDEyLiBEaWVnZXRpYyBIYXJib3IgSGludHMgKENhbG0gQ292ZSAmIExldmVsIGludHJvcylcbiAgICBmb3IgKGNvbnN0IGggb2YgdGhpcy5sZXZlbC5oaW50cykge1xuICAgICAgY29uc3QgYmcgPSB0aGlzLnRyYWNrV29ybGQodGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCkpO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy50cmFja1dvcmxkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGgueCwgaC55LCBoLnRleHQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZjhlZWQ2JyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBoLm1heFdpZHRoID8/IDI2MCB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgLnNldERlcHRoKDMxKVxuICAgICAgKTtcbiAgICAgIGNvbnN0IHBhZFggPSAxMjtcbiAgICAgIGNvbnN0IHBhZFkgPSA4O1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MGIyNDMwLCAwLjc4KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgaC54IC0gdHh0LndpZHRoIC8gMiAtIHBhZFgsXG4gICAgICAgIGgueSAtIHR4dC5oZWlnaHQgLyAyIC0gcGFkWSxcbiAgICAgICAgdHh0LndpZHRoICsgcGFkWCAqIDIsXG4gICAgICAgIHR4dC5oZWlnaHQgKyBwYWRZICogMixcbiAgICAgICAgMTBcbiAgICAgICk7XG4gICAgICBiZy5saW5lU3R5bGUoMS41LCAweGQ4YTY0OCwgMC44NSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgaC54IC0gdHh0LndpZHRoIC8gMiAtIHBhZFgsXG4gICAgICAgIGgueSAtIHR4dC5oZWlnaHQgLyAyIC0gcGFkWSxcbiAgICAgICAgdHh0LndpZHRoICsgcGFkWCAqIDIsXG4gICAgICAgIHR4dC5oZWlnaHQgKyBwYWRZICogMixcbiAgICAgICAgMTBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMTMuIFJvbGxpbmcgRm9nIEJhbmsgb3ZlcmxheSAoc2l0cyBvdmVyIHdhdGVyL2RvY2tzL2NyYXRlcylcbiAgICB0aGlzLmZvZ092ZXJsYXkgPSB0aGlzLnRyYWNrV29ybGQodGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0MCkpO1xuXG4gICAgLy8gMTQuIEFib3ZlLUZvZyBMYXllcjogSGFyYm9yIENvbXBhc3MgTmVlZGxlcywgTWFnbmV0IFBvbGUgTi9TIEJhZGdlcywgTWFnbmV0aWMgU3BhcmtzIVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmxldmVsLmNvbXBhc3Nlcykge1xuICAgICAgY29uc3QgYmFzZSA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgICAgdGhpcy5hZGQuaW1hZ2UoYy54LCBjLnksICdjb21wYXNzX2Jhc2UnKS5zZXRTY2FsZSgwLjIpLnNldERlcHRoKDQ4KVxuICAgICAgKTtcbiAgICAgIHRoaXMuY29tcGFzc2VzLnB1c2goeyB4OiBjLngsIHk6IGMueSwgYmFzZSwgbmVlZGxlQW5nbGU6IDAgfSk7XG4gICAgfVxuXG4gICAgLy8gTiAvIFMgcG9sZSBiYWRnZXMgYWJvdmUgZm9nIHNvIHBsYXllcnMgY2FuIHN0aWxsIG9yaWVudCBtYWduZXRzIGluIG1pc3RcbiAgICBmb3IgKGNvbnN0IHJ0IG9mIHRoaXMubWFnbmV0cykge1xuICAgICAgY29uc3QgbkxibCA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChydC54LCBydC55LCAnTicsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmY2ZTgnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzdhMTkwYycsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoNTIpXG4gICAgICApO1xuICAgICAgY29uc3Qgc0xibCA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChydC54LCBydC55LCAnUycsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNlZWY2ZmYnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzBlMmQ2ZScsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoNTIpXG4gICAgICApO1xuICAgICAgdGhpcy5tYWduZXRMYWJlbHMucHVzaCh7IG46IG5MYmwsIHM6IHNMYmwgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5hYm92ZUZvZ0dmeCA9IHRoaXMudHJhY2tXb3JsZCh0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDU0KSk7XG4gICAgdGhpcy5zcGFya0dmeCA9IHRoaXMudHJhY2tXb3JsZCh0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDU2KSk7XG5cbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuICAgIHRoaXMubGF5b3V0KCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+IGdldFNhdmUoKSk7XG5cbiAgICByZWdpc3RlclNjZW5lSG9va3Moe1xuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSAxIC8gNjA7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyRHluYW1pY1Zpc3VhbHMoKTtcbiAgICAgICAgdGhpcy5wdWJsaXNoU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRMZXZlbDogKGlkOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnSGFyYm9yU2NlbmUnLCB7IGxldmVsSWQ6IGlkIH0pO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJCdW95OiAoKSA9PiB7XG4gICAgICAgIHRoaXMudHJpZ2dlckVtZXJnZW5jeUJ1b3koKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkgdGhpcy51bnN1YkF1dG9TYXZlKCk7XG4gICAgICByZWdpc3RlclNjZW5lSG9va3Moe30pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJEeW5hbWljVmlzdWFscygpO1xuICAgIHRoaXMucHVibGlzaFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9ja3MoKTogdm9pZCB7XG4gICAgY29uc3QgdGlsZVNpemUgPSA2NDtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5sZXZlbC5kb2Nrcykge1xuICAgICAgY29uc3QgY29scyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoZC53IC8gdGlsZVNpemUpKTtcbiAgICAgIGNvbnN0IHJvd3MgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKGQuaCAvIHRpbGVTaXplKSk7XG4gICAgICBjb25zdCBjdyA9IGQudyAvIGNvbHM7XG4gICAgICBjb25zdCBjaCA9IGQuaCAvIHJvd3M7XG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKFxuICAgICAgICAgICAgZC54ICsgYyAqIGN3ICsgY3cgLyAyLFxuICAgICAgICAgICAgZC55ICsgciAqIGNoICsgY2ggLyAyLFxuICAgICAgICAgICAgJ2RvY2tfcGllcidcbiAgICAgICAgICApO1xuICAgICAgICAgIGltZy5zZXREaXNwbGF5U2l6ZShjdyArIDEsIGNoICsgMSkuc2V0RGVwdGgoOCk7XG4gICAgICAgICAgdGhpcy50cmFja1dvcmxkKGltZyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSFVEKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkUm9vdC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgbWFyZ2luID0gY29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgdG9wTGVmdE9mZnNldCA9IHcgPCA5MDAgPyA1NCA6IDA7IC8vIEtlZXAgY2xlYXIgb2YgaG9zdCBQbGF5IGJ1dHRvbiBvbiBwaG9uZS9uYXJyb3cgdmlld3BvcnRzXG5cbiAgICAvLyAxLiBUb3AtTGVmdCBQbGFxdWU6IExldmVsIE5hbWUgJiBUaW1lclxuICAgIGNvbnN0IGxlZnRXID0gY29tcGFjdCA/IDIwNSA6IDI0NTtcbiAgICBjb25zdCBsZWZ0SCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IGxlZnRYID0gbWFyZ2luICsgdG9wTGVmdE9mZnNldDtcbiAgICBjb25zdCBsZWZ0WSA9IG1hcmdpbjtcblxuICAgIGNvbnN0IGxlZnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbGVmdEJnLmZpbGxTdHlsZSgweDBiMjQzMCwgMC44Nik7XG4gICAgbGVmdEJnLmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgbGVmdFksIGxlZnRXLCBsZWZ0SCwgMTApO1xuICAgIGxlZnRCZy5saW5lU3R5bGUoMiwgMHhkOGE2NDgsIDAuOSk7XG4gICAgbGVmdEJnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCBsZWZ0WSwgbGVmdFcsIGxlZnRILCAxMCk7XG5cbiAgICB0aGlzLmh1ZExldmVsVGV4dCA9IHRoaXMuYWRkLnRleHQobGVmdFggKyAxMiwgbGVmdFkgKyAoY29tcGFjdCA/IDYgOiA4KSwgYCR7dGhpcy5sZXZlbC5pZH0uICR7dGhpcy5sZXZlbC5uYW1lfWAsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2Y3ZWFkMCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZFRpbWVUZXh0ID0gdGhpcy5hZGQudGV4dChsZWZ0WCArIDEyLCBsZWZ0WSArIChjb21wYWN0ID8gMjQgOiAyOCksICdUSU1FIDAwOjAwJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjYmZlMGVhJyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKFtsZWZ0QmcsIHRoaXMuaHVkTGV2ZWxUZXh0LCB0aGlzLmh1ZFRpbWVUZXh0XSk7XG5cbiAgICAvLyAyLiBUb3AtQ2VudGVyIFBsYXF1ZTogRnVlbCBHYXVnZVxuICAgIGNvbnN0IGZ1ZWxXID0gY29tcGFjdCA/IDE3MCA6IDIxMDtcbiAgICBjb25zdCBmdWVsSCA9IGNvbXBhY3QgPyA0MCA6IDQ2O1xuICAgIGNvbnN0IGZ1ZWxYID0gdyAvIDIgLSBmdWVsVyAvIDI7XG4gICAgY29uc3QgZnVlbFkgPSBtYXJnaW47XG5cbiAgICBjb25zdCBmdWVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZ1ZWxCZy5maWxsU3R5bGUoMHgwYjI0MzAsIDAuODYpO1xuICAgIGZ1ZWxCZy5maWxsUm91bmRlZFJlY3QoZnVlbFgsIGZ1ZWxZLCBmdWVsVywgZnVlbEgsIDEwKTtcbiAgICBmdWVsQmcubGluZVN0eWxlKDIsIDB4ZDhhNjQ4LCAwLjkpO1xuICAgIGZ1ZWxCZy5zdHJva2VSb3VuZGVkUmVjdChmdWVsWCwgZnVlbFksIGZ1ZWxXLCBmdWVsSCwgMTApO1xuXG4gICAgdGhpcy5odWRGdWVsVGV4dCA9IHRoaXMuYWRkLnRleHQoZnVlbFggKyAxMCwgZnVlbFkgKyA1LCAnRlVFTCAxMDAlJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZjdlYWQwJyxcbiAgICB9KTtcblxuICAgIGNvbnN0IGJhclRyYWNrID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoZnVlbFggKyAxMCwgZnVlbFkgKyBmdWVsSCAtIDEzLCBmdWVsVyAtIDIwLCAxMCwgMHgxODNjNGMpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRGdWVsQmFyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoZnVlbFggKyAxMCwgZnVlbFkgKyBmdWVsSCAtIDEzLCBmdWVsVyAtIDIwLCAxMCwgMHhmMmI4NGIpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRSb290LmFkZChbZnVlbEJnLCB0aGlzLmh1ZEZ1ZWxUZXh0LCBiYXJUcmFjaywgdGhpcy5odWRGdWVsQmFyXSk7XG5cbiAgICAvLyBGb2cgQWxlcnQgUGlsbCBiZWxvdyBGdWVsIEdhdWdlXG4gICAgY29uc3QgZm9nUGlsbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmb2dQaWxsQmcuZmlsbFN0eWxlKDB4MTYzYzRkLCAwLjkyKTtcbiAgICBmb2dQaWxsQmcuZmlsbFJvdW5kZWRSZWN0KC05NiwgLTE0LCAxOTIsIDI4LCAxNCk7XG4gICAgZm9nUGlsbEJnLmxpbmVTdHlsZSgxLjUsIDB4OGFkNWVjLCAwLjkpO1xuICAgIGZvZ1BpbGxCZy5zdHJva2VSb3VuZGVkUmVjdCgtOTYsIC0xNCwgMTkyLCAyOCwgMTQpO1xuICAgIGNvbnN0IGZvZ1BpbGxUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdGT0cgQkFOSyBcdTIwMTQgVVNFIENPTVBBU1MnLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnI2Q5ZjRmYycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWRGb2dQaWxsID0gdGhpcy5hZGQuY29udGFpbmVyKHcgLyAyLCBmdWVsWSArIGZ1ZWxIICsgMjAsIFtmb2dQaWxsQmcsIGZvZ1BpbGxUeHRdKTtcbiAgICB0aGlzLmh1ZEZvZ1BpbGwuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5odWRSb290LmFkZCh0aGlzLmh1ZEZvZ1BpbGwpO1xuXG4gICAgLy8gMy4gVG9wLVJpZ2h0OiBIVUQgQ29tcGFzcyArIFJlc3RhcnQgKyBNdXRlIGJ1dHRvbnNcbiAgICBjb25zdCBidG5TeiA9IGNvbXBhY3QgPyA0NCA6IDQ2O1xuICAgIGNvbnN0IG11dGVYID0gdyAtIG1hcmdpbiAtIGJ0blN6IC8gMjtcbiAgICBjb25zdCByZXNldFggPSBtdXRlWCAtIGJ0blN6IC0gODtcbiAgICBjb25zdCBidG5ZID0gbWFyZ2luICsgYnRuU3ogLyAyO1xuXG4gICAgY29uc3QgbWFrZUljb25CdG4gPSAoY3g6IG51bWJlciwgY3k6IG51bWJlciwgbGFiZWw6IHN0cmluZywgb25UYXA6ICgpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZHJhdyA9IChob3Y6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgZy5jbGVhcigpO1xuICAgICAgICBnLmZpbGxTdHlsZShob3YgPyAweDFhNGU2MyA6IDB4MGIyNDMwLCAwLjg4KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ0blN6IC8gMiwgLWJ0blN6IC8gMiwgYnRuU3osIGJ0blN6LCAxMCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZDhhNjQ4LCAwLjkpO1xuICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5TeiAvIDIsIC1idG5TeiAvIDIsIGJ0blN6LCBidG5TeiwgMTApO1xuICAgICAgfTtcbiAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWFkMCcsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5LCBbZywgdF0pO1xuICAgICAgYy5zZXRTaXplKGJ0blN6LCBidG5Teik7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhdyhmYWxzZSkpO1xuICAgICAgYy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgb25UYXAoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5odWRSb290LmFkZChjKTtcbiAgICAgIHJldHVybiB0O1xuICAgIH07XG5cbiAgICB0aGlzLmh1ZE11dGVUZXh0ID0gbWFrZUljb25CdG4obXV0ZVgsIGJ0blksIGF1ZGlvLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScsICgpID0+IHtcbiAgICAgIGNvbnN0IG0gPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmh1ZE11dGVUZXh0LnNldFRleHQobSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuICAgIH0pO1xuXG4gICAgbWFrZUljb25CdG4ocmVzZXRYLCBidG5ZLCAnXHUyMUJCJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogdGhpcy5sZXZlbElkIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gTGl2ZSBIVUQgQ29tcGFzcyBuZXh0IHRvIFJlc3RhcnQgYnV0dG9uXG4gICAgY29uc3QgY29tcFggPSByZXNldFggLSBidG5TeiAtIDEyO1xuICAgIGNvbnN0IGNvbXBZID0gYnRuWTtcbiAgICB0aGlzLmh1ZENvbXBhc3NQb3MgPSB7IHg6IGNvbXBYLCB5OiBjb21wWSB9O1xuICAgIGNvbnN0IGh1ZENvbXBCYXNlID0gdGhpcy5hZGQuaW1hZ2UoY29tcFgsIGNvbXBZLCAnY29tcGFzc19iYXNlJykuc2V0U2NhbGUoY29tcGFjdCA/IDAuMTkgOiAwLjIxKTtcbiAgICB0aGlzLmh1ZENvbXBhc3NOZWVkbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQoW2h1ZENvbXBCYXNlLCB0aGlzLmh1ZENvbXBhc3NOZWVkbGVHZnhdKTtcblxuICAgIC8vIDQuIEJvdHRvbS1MZWZ0OiBDb21wYWN0IFBvbGFyaXR5IExlZ2VuZCAoY2xlYXIgb2YgYm90dG9tIGNvcm5lcnMpXG4gICAgY29uc3QgbGVnVyA9IGNvbXBhY3QgPyAyMjYgOiAyNjU7XG4gICAgY29uc3QgbGVnSCA9IDM0O1xuICAgIGNvbnN0IGxlZ1ggPSBtYXJnaW47XG4gICAgY29uc3QgbGVnWSA9IGggLSBtYXJnaW4gLSBsZWdIO1xuICAgIGNvbnN0IGxlZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBsZWdCZy5maWxsU3R5bGUoMHgwYjI0MzAsIDAuODIpO1xuICAgIGxlZ0JnLmZpbGxSb3VuZGVkUmVjdChsZWdYLCBsZWdZLCBsZWdXLCBsZWdILCA4KTtcbiAgICBsZWdCZy5saW5lU3R5bGUoMS41LCAweDZlYThiYywgMC43KTtcbiAgICBsZWdCZy5zdHJva2VSb3VuZGVkUmVjdChsZWdYLCBsZWdZLCBsZWdXLCBsZWdILCA4KTtcblxuICAgIGNvbnN0IGFsbG95VGFnID0gZ2V0U2F2ZSgpLnVwZ3JhZGVzLmFsbG95SHVsbCA/ICcgXHUyMDIyIEFMTE9ZIFx1MjcxMycgOiAnJztcbiAgICBjb25zdCBsZWdUeHQgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgbGVnWCArIDEwLFxuICAgICAgbGVnWSArIGxlZ0ggLyAyLFxuICAgICAgYEJMVUUgKFMpIFB1bGwgXHUyMDIyIFJFRCAoTikgUHVzaCR7YWxsb3lUYWd9YCxcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2U1ZjJmNycsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKFtsZWdCZywgbGVnVHh0XSk7XG5cbiAgICAvLyA1LiBCb3R0b20tUmlnaHQ6IFNwcmluZy1Mb2FkZWQgRW1lcmdlbmN5IEJ1b3kgQnV0dG9uXG4gICAgY29uc3QgYnVveVcgPSBjb21wYWN0ID8gMTE2IDogMTM4O1xuICAgIGNvbnN0IGJ1b3lIID0gNDY7XG4gICAgY29uc3QgYnVveVggPSB3IC0gbWFyZ2luIC0gYnVveVcgLyAyO1xuICAgIGNvbnN0IGJ1b3lZID0gaCAtIG1hcmdpbiAtIGJ1b3lIIC8gMjtcblxuICAgIGNvbnN0IGJ1b3lCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhd0J1b3lCdG4gPSAoaG92OiBib29sZWFuKSA9PiB7XG4gICAgICBidW95QmcuY2xlYXIoKTtcbiAgICAgIGJ1b3lCZy5maWxsU3R5bGUoaG92ID8gMHhkZTUzM2EgOiAweGMxM2UyOCwgMC45NCk7XG4gICAgICBidW95QmcuZmlsbFJvdW5kZWRSZWN0KC1idW95VyAvIDIsIC1idW95SCAvIDIsIGJ1b3lXLCBidW95SCwgMTIpO1xuICAgICAgYnVveUJnLmxpbmVTdHlsZSgyLjUsIDB4ZjZkMzc5LCAxKTtcbiAgICAgIGJ1b3lCZy5zdHJva2VSb3VuZGVkUmVjdCgtYnVveVcgLyAyLCAtYnVveUggLyAyLCBidW95VywgYnVveUgsIDEyKTtcbiAgICB9O1xuICAgIGRyYXdCdW95QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IGJ1b3lJY29uID0gdGhpcy5hZGQuaW1hZ2UoLWJ1b3lXIC8gMiArIDIyLCAwLCAnYnVveV9jaGVja3BvaW50Jykuc2V0U2NhbGUoMC4xMSk7XG4gICAgY29uc3QgYnVveVR4dCA9IHRoaXMuYWRkLnRleHQoMTIsIDAsIGNvbXBhY3QgPyAnQlVPWScgOiAnQlVPWSBbU1BDXScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjhlNycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidW95QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKGJ1b3lYLCBidW95WSwgW2J1b3lCZywgYnVveUljb24sIGJ1b3lUeHRdKTtcbiAgICBidW95QnRuLnNldFNpemUoYnVveVcsIGJ1b3lIKTtcbiAgICBidW95QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidW95QnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdW95QnRuKHRydWUpKTtcbiAgICBidW95QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd0J1b3lCdG4oZmFsc2UpKTtcbiAgICBidW95QnRuLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICAgIHRoaXMudHJpZ2dlckVtZXJnZW5jeUJ1b3koKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZFJvb3QuYWRkKGJ1b3lCdG4pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm1vdXNlPy5kaXNhYmxlQ29udGV4dE1lbnUoKTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICBpZiAodGhpcy5jb21wbGV0ZWQgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgICAgLy8gQ29udmVydCBzY3JlZW4gcG9pbnRlciB0byB3b3JsZCBjb29yZGluYXRlcyB2aWEgbWFpbiBjYW1lcmFcbiAgICAgIGNvbnN0IHdvcmxkUHQgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcblxuICAgICAgLy8gRmluZCBuZWFyZXN0IG1hZ25ldCB3aXRoaW4gZ3JhYiByYWRpdXNcbiAgICAgIGxldCBjbG9zZXN0OiBNYWduZXRSdW50aW1lIHwgbnVsbCA9IG51bGw7XG4gICAgICBsZXQgYmVzdERpc3QgPSA3NDtcbiAgICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1hZ25ldHMpIHtcbiAgICAgICAgaWYgKG0ubG9ja2VkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3Qod29ybGRQdC54IC0gbS54LCB3b3JsZFB0LnkgLSBtLnkpO1xuICAgICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICAgIGNsb3Nlc3QgPSBtO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjbG9zZXN0KSB7XG4gICAgICAgIGlmIChwb2ludGVyLnJpZ2h0QnV0dG9uRG93bigpKSB7XG4gICAgICAgICAgY2xvc2VzdC50YXJnZXRBbmdsZSArPSBNYXRoLlBJO1xuICAgICAgICAgIGF1ZGlvLnBsYXlGbGlwKCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkJhZGdlKGNsb3Nlc3QueCwgY2xvc2VzdC55IC0gNDIsICdGTElQIScsICcjZmZkODc1Jyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdNYWduZXQgPSBjbG9zZXN0O1xuICAgICAgICB0aGlzLmRyYWdTdGFydFdvcmxkID0geyB4OiB3b3JsZFB0LngsIHk6IHdvcmxkUHQueSB9O1xuICAgICAgICB0aGlzLmhhc0RyYWdnZWQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdNYWduZXQgfHwgIXBvaW50ZXIuaXNEb3duKSByZXR1cm47XG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCBtb3ZlZCA9IE1hdGguaHlwb3QoXG4gICAgICAgIHdvcmxkUHQueCAtIHRoaXMuZHJhZ1N0YXJ0V29ybGQueCxcbiAgICAgICAgd29ybGRQdC55IC0gdGhpcy5kcmFnU3RhcnRXb3JsZC55XG4gICAgICApO1xuICAgICAgaWYgKG1vdmVkID4gMTApIHtcbiAgICAgICAgdGhpcy5oYXNEcmFnZ2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ01hZ25ldC50YXJnZXRBbmdsZSA9IE1hdGguYXRhbjIoXG4gICAgICAgICAgd29ybGRQdC55IC0gdGhpcy5kcmFnZ2luZ01hZ25ldC55LFxuICAgICAgICAgIHdvcmxkUHQueCAtIHRoaXMuZHJhZ2dpbmdNYWduZXQueFxuICAgICAgICApO1xuICAgICAgICBhdWRpby5wbGF5Um90YXRlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ01hZ25ldCAmJiAhdGhpcy5oYXNEcmFnZ2VkKSB7XG4gICAgICAgIC8vIFF1aWNrIGNsaWNrL3RhcCBmbGlwcyBwb2xhcml0eSAxODAgZGVncmVlcyFcbiAgICAgICAgdGhpcy5kcmFnZ2luZ01hZ25ldC50YXJnZXRBbmdsZSArPSBNYXRoLlBJO1xuICAgICAgICBhdWRpby5wbGF5RmxpcCgpO1xuICAgICAgICB0aGlzLnNwYXduQmFkZ2UodGhpcy5kcmFnZ2luZ01hZ25ldC54LCB0aGlzLmRyYWdnaW5nTWFnbmV0LnkgLSA0MiwgJ0ZMSVAhJywgJyNmZmQ4NzUnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhZ2dpbmdNYWduZXQgPSBudWxsO1xuICAgICAgdGhpcy5oYXNEcmFnZ2VkID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIFc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBTOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIFI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgICAgRjogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkYpLFxuICAgICAgICBNOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmtleXMuU1BBQ0Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyRW1lcmdlbmN5QnVveSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuUi5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogdGhpcy5sZXZlbElkIH0pO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmtleXMuTS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgY29uc3QgbSA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgaWYgKHRoaXMuaHVkTXV0ZVRleHQpIHRoaXMuaHVkTXV0ZVRleHQuc2V0VGV4dChtID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMua2V5cy5GLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRQbGF5QmdtKCk7XG4gICAgICAgIHRoaXMuZmxpcE5lYXJlc3RNYWduZXQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmxpcE5lYXJlc3RNYWduZXQoKTogdm9pZCB7XG4gICAgbGV0IGJlc3Q6IE1hZ25ldFJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdEQgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tYWduZXRzKSB7XG4gICAgICBpZiAobS5sb2NrZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QobS54IC0gdGhpcy5ib2F0WCwgbS55IC0gdGhpcy5ib2F0WSk7XG4gICAgICBpZiAoZCA8IGJlc3REKSB7XG4gICAgICAgIGJlc3REID0gZDtcbiAgICAgICAgYmVzdCA9IG07XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChiZXN0KSB7XG4gICAgICBiZXN0LnRhcmdldEFuZ2xlICs9IE1hdGguUEk7XG4gICAgICBhdWRpby5wbGF5RmxpcCgpO1xuICAgICAgdGhpcy5zcGF3bkJhZGdlKGJlc3QueCwgYmVzdC55IC0gNDIsICdGTElQIScsICcjZmZkODc1Jyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFbWVyZ2VuY3lCdW95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvbXBsZXRlZCB8fCB0aGlzLmJ1b3lQdWxsVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5idW95UHVsbFRpbWVyID0gMC40NTtcbiAgICB0aGlzLmJ1b3lQdWxsU3RhcnQgPSB7IHg6IHRoaXMuYm9hdFgsIHk6IHRoaXMuYm9hdFkgfTtcbiAgICB0aGlzLmJvYXRWeCA9IDA7XG4gICAgdGhpcy5ib2F0VnkgPSAwO1xuICAgIGF1ZGlvLnBsYXlCdW95KCk7XG4gICAgdGhpcy5zcGF3bkJhZGdlKHRoaXMuY2hlY2twb2ludC54LCB0aGlzLmNoZWNrcG9pbnQueSAtIDM0LCAnU1BSSU5HIEJVT1khJywgJyNmZmRmODAnKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih3IC8gV09STERfV0lEVEgsIGggLyBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFZpZXdwb3J0KDAsIDAsIHcsIGgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcblxuICAgIGlmICh0aGlzLmh1ZENhbWVyYSkge1xuICAgICAgdGhpcy5odWRDYW1lcmEuc2V0Vmlld3BvcnQoMCwgMCwgdywgaCk7XG4gICAgICB0aGlzLmh1ZENhbWVyYS5zZXRab29tKDEpO1xuICAgICAgdGhpcy5odWRDYW1lcmEuc2V0U2Nyb2xsKDAsIDApO1xuICAgIH1cblxuICAgIHRoaXMuYnVpbGRIVUQoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyRHluYW1pY1Zpc3VhbHMoKTtcbiAgICB0aGlzLnB1Ymxpc2hTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tcGxldGVkKSByZXR1cm47XG5cbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDExO1xuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblkgKz0gZHQgKiA1O1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICBjb25zdCBjb2lsQm9udXMgPSBzYXZlLnVwZ3JhZGVzLmhpZ2hUb3JxdWVDb2lsID8gMS4yNSA6IDEuMDtcblxuICAgIC8vIDEuIFNtb290aGx5IHJvdGF0ZSBtYWduZXRzIHRvd2FyZCB0YXJnZXQgYW5nbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm1hZ25ldHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1hZ25ldHNbaV07XG4gICAgICBjb25zdCBkaWZmID0gUGhhc2VyLk1hdGguQW5nbGUuV3JhcChtLnRhcmdldEFuZ2xlIC0gbS5hbmdsZSk7XG4gICAgICBtLmFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDE0KTtcbiAgICB9XG5cbiAgICAvLyAyLiBEZXRlY3Qgb3Bwb3NpdGUtcG9sZSBicmlkZ2VzXG4gICAgdGhpcy5hY3RpdmVCcmlkZ2VzID0gZGV0ZWN0TWFnbmV0aWNCcmlkZ2VzKHRoaXMubWFnbmV0cywgY29pbEJvbnVzKTtcblxuICAgIC8vIDMuIFJvbGxpbmcgRm9nIEJhbmsgY3ljbGUgKExldmVscyAzICYgNClcbiAgICBpZiAodGhpcy5sZXZlbC5oYXNGb2cpIHtcbiAgICAgIGNvbnN0IGludGVydmFsID0gdGhpcy5sZXZlbC5mb2dJbnRlcnZhbFNlYyA/PyAxMTtcbiAgICAgIGNvbnN0IGR1cmF0aW9uID0gdGhpcy5sZXZlbC5mb2dEdXJhdGlvblNlYyA/PyA1LjU7XG4gICAgICBjb25zdCBjeWNsZSA9IHRoaXMuZWxhcHNlZFNlYyAlIChpbnRlcnZhbCArIGR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IHRhcmdldEZvZyA9IGN5Y2xlID4gaW50ZXJ2YWwgPyAwLjg1IDogMDtcbiAgICAgIHRoaXMuZm9nQWxwaGEgKz0gKHRhcmdldEZvZyAtIHRoaXMuZm9nQWxwaGEpICogTWF0aC5taW4oMSwgZHQgKiAyLjIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZvZ0FscGhhID0gMDtcbiAgICB9XG5cbiAgICAvLyA0LiBFbWVyZ2VuY3kgQnVveSBTcHJpbmcgUmV0dXJuXG4gICAgaWYgKHRoaXMuYnVveVB1bGxUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYnVveVB1bGxUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYnVveVB1bGxUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IHQgPSAxIC0gdGhpcy5idW95UHVsbFRpbWVyIC8gMC40NTtcbiAgICAgIC8vIEVsYXN0aWMgZWFzZS1vdXQgc3ByaW5nIGN1cnZlXG4gICAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSB0LCAzKTtcbiAgICAgIHRoaXMuYm9hdFggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5idW95UHVsbFN0YXJ0LngsIHRoaXMuY2hlY2twb2ludC54LCBlYXNlKTtcbiAgICAgIHRoaXMuYm9hdFkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5idW95UHVsbFN0YXJ0LnksIHRoaXMuY2hlY2twb2ludC55LCBlYXNlKTtcbiAgICAgIHRoaXMuYm9hdFZ4ID0gMDtcbiAgICAgIHRoaXMuYm9hdFZ5ID0gMDtcbiAgICAgIHRoaXMuYm9hdFNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmJvYXRYLCB0aGlzLmJvYXRZKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA1LiBNYWduZXRpYyBEaXBvbGUgRm9yY2VzIG9uIEJvYXQgLyBTdGVlbCBNYXJibGVcbiAgICBjb25zdCBtYWdSZXMgPSBjb21wdXRlTWFnbmV0aWNGb3JjZU9uQm9hdChcbiAgICAgIHRoaXMuYm9hdFgsXG4gICAgICB0aGlzLmJvYXRZLFxuICAgICAgdGhpcy5tYWduZXRzLFxuICAgICAgdGhpcy5hY3RpdmVCcmlkZ2VzLFxuICAgICAgY29pbEJvbnVzXG4gICAgKTtcbiAgICB0aGlzLmFjdGl2ZVNwYXJrID0gbWFnUmVzLnNwYXJrU291cmNlO1xuICAgIGlmICh0aGlzLmFjdGl2ZVNwYXJrICYmIHRoaXMuYWN0aXZlU3BhcmsuaW50ZW5zaXR5ID4gMC40NSkge1xuICAgICAgYXVkaW8ucGxheVNwYXJrKCk7XG4gICAgfVxuXG4gICAgbGV0IGF4ID0gbWFnUmVzLmZ4O1xuICAgIGxldCBheSA9IG1hZ1Jlcy5meTtcblxuICAgIC8vIDYuIFRpZGUgQ3VycmVudCBGb3JjZXNcbiAgICBmb3IgKGNvbnN0IHR6IG9mIHRoaXMubGV2ZWwudGlkZVpvbmVzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuYm9hdFggPj0gdHoueCAmJlxuICAgICAgICB0aGlzLmJvYXRYIDw9IHR6LnggKyB0ei53ICYmXG4gICAgICAgIHRoaXMuYm9hdFkgPj0gdHoueSAmJlxuICAgICAgICB0aGlzLmJvYXRZIDw9IHR6LnkgKyB0ei5oXG4gICAgICApIHtcbiAgICAgICAgYXggKz0gdHouZng7XG4gICAgICAgIGF5ICs9IHR6LmZ5O1xuICAgICAgICBhdWRpby5wbGF5VGlkZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIFBsYXllciBUaHJ1c3RlciBOdWRnZXMgKEtleWJvYXJkIFdBU0QgLyBBcnJvd3Mgb3IgSGFyZHdhcmUgR2FtZXBhZClcbiAgICBsZXQgaW5wdXRYID0gMDtcbiAgICBsZXQgaW5wdXRZID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXM/LkEuaXNEb3duKSBpbnB1dFggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5ELmlzRG93bikgaW5wdXRYICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8uVy5pc0Rvd24pIGlucHV0WSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5cz8uUy5pc0Rvd24pIGlucHV0WSArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IDAuMjIpIGlucHV0WCArPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMjIpIGlucHV0WSArPSBwYWQuYXhlc1sxXTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkgdGhpcy50cmlnZ2VyRW1lcmdlbmN5QnVveSgpO1xuICAgIH1cblxuICAgIGlmICgoaW5wdXRYICE9PSAwIHx8IGlucHV0WSAhPT0gMCkgJiYgdGhpcy5mdWVsID4gMCkge1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChpbnB1dFgsIGlucHV0WSk7XG4gICAgICBjb25zdCBueCA9IGlucHV0WCAvIGxlbjtcbiAgICAgIGNvbnN0IG55ID0gaW5wdXRZIC8gbGVuO1xuICAgICAgY29uc3QgdGhydXN0ID0gMTk1O1xuICAgICAgYXggKz0gbnggKiB0aHJ1c3Q7XG4gICAgICBheSArPSBueSAqIHRocnVzdDtcbiAgICAgIHRoaXMuZnVlbCA9IE1hdGgubWF4KDAsIHRoaXMuZnVlbCAtIGR0ICogMTUpO1xuICAgIH1cblxuICAgIC8vIEludGVncmF0ZSBib2F0IHZlbG9jaXR5IHdpdGggc21vb3RoIHdhdGVyIGRyYWdcbiAgICB0aGlzLmJvYXRWeCArPSBheCAqIGR0O1xuICAgIHRoaXMuYm9hdFZ5ICs9IGF5ICogZHQ7XG4gICAgY29uc3QgZHJhZyA9IE1hdGguZXhwKC0xLjU1ICogZHQpO1xuICAgIHRoaXMuYm9hdFZ4ICo9IGRyYWc7XG4gICAgdGhpcy5ib2F0VnkgKj0gZHJhZztcblxuICAgIC8vIENsYW1wIHRvcCBzcGVlZFxuICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh0aGlzLmJvYXRWeCwgdGhpcy5ib2F0VnkpO1xuICAgIGNvbnN0IG1heFNwZWVkID0gMzIwO1xuICAgIGlmIChzcGVlZCA+IG1heFNwZWVkKSB7XG4gICAgICB0aGlzLmJvYXRWeCA9ICh0aGlzLmJvYXRWeCAvIHNwZWVkKSAqIG1heFNwZWVkO1xuICAgICAgdGhpcy5ib2F0VnkgPSAodGhpcy5ib2F0VnkgLyBzcGVlZCkgKiBtYXhTcGVlZDtcbiAgICB9XG5cbiAgICB0aGlzLmJvYXRYICs9IHRoaXMuYm9hdFZ4ICogZHQ7XG4gICAgdGhpcy5ib2F0WSArPSB0aGlzLmJvYXRWeSAqIGR0O1xuXG4gICAgLy8gU21vb3RobHkgb3JpZW50IHR1Z2JvYXQgdG93YXJkIG1vdmVtZW50IHZlbG9jaXR5XG4gICAgaWYgKHNwZWVkID4gMTYpIHtcbiAgICAgIGNvbnN0IGRlc2lyZWRBbmdsZSA9IE1hdGguYXRhbjIodGhpcy5ib2F0VnksIHRoaXMuYm9hdFZ4KTtcbiAgICAgIGNvbnN0IGRpZmYgPSBQaGFzZXIuTWF0aC5BbmdsZS5XcmFwKGRlc2lyZWRBbmdsZSAtIHRoaXMuYm9hdEFuZ2xlKTtcbiAgICAgIHRoaXMuYm9hdEFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDgpO1xuICAgIH1cblxuICAgIC8vIFZhdWx0IHRpbWVyIGRlY2F5IChmb3IgaG9wcGluZyBvdmVyIHJ1YmJlciBidW1wZXJzKVxuICAgIGlmICh0aGlzLnZhdWx0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnZhdWx0VGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnZhdWx0VGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gOC4gQ29sbGlzaW9uczogRG9ja3MsIE1hZ25ldHMsIENyYXRlcywgQnVtcGVyc1xuICAgIHRoaXMucmVzb2x2ZURvY2tDb2xsaXNpb25zKCk7XG4gICAgdGhpcy5yZXNvbHZlTWFnbmV0Q29sbGlzaW9ucygpO1xuICAgIHRoaXMucmVzb2x2ZUNyYXRlQ29sbGlzaW9ucyhkdCwgc2F2ZS51cGdyYWRlcy5hbGxveUh1bGwpO1xuICAgIHRoaXMucmVzb2x2ZUJ1bXBlckNvbGxpc2lvbnMobWFnUmVzLnJlcGVsSW1wdWxzZSk7XG5cbiAgICAvLyBLZWVwIGluc2lkZSB3b3JsZCBib3VuZHNcbiAgICB0aGlzLmJvYXRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ib2F0WCwgNTgsIFdPUkxEX1dJRFRIIC0gNTgpO1xuICAgIHRoaXMuYm9hdFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmJvYXRZLCA4MiwgV09STERfSEVJR0hUIC0gNzQpO1xuXG4gICAgLy8gVXBkYXRlIGJvYXQgc3ByaXRlIHRyYW5zZm9ybSAoc2xpZ2h0IHNjYWxlIHBvcCB3aGVuIHZhdWx0aW5nIG92ZXIgYSBidW1wZXIhKVxuICAgIGNvbnN0IHZhdWx0U2NhbGUgPSB0aGlzLnZhdWx0VGltZXIgPiAwID8gMSArIE1hdGguc2luKCh0aGlzLnZhdWx0VGltZXIgLyAwLjM2KSAqIE1hdGguUEkpICogMC4yNCA6IDE7XG4gICAgdGhpcy5ib2F0U3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuYm9hdFgsIHRoaXMuYm9hdFkpO1xuICAgIHRoaXMuYm9hdFNwcml0ZS5zZXRSb3RhdGlvbih0aGlzLmJvYXRBbmdsZSk7XG4gICAgdGhpcy5ib2F0U3ByaXRlLnNldFNjYWxlKDAuMjggKiB2YXVsdFNjYWxlKTtcblxuICAgIC8vIDkuIENoZWNrcG9pbnQgQnVveSBBY3RpdmF0aW9uXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVveXMpIHtcbiAgICAgIGlmICghYi5hY3RpdmF0ZWQgJiYgTWF0aC5oeXBvdCh0aGlzLmJvYXRYIC0gYi54LCB0aGlzLmJvYXRZIC0gYi55KSA8IDUyKSB7XG4gICAgICAgIGIuYWN0aXZhdGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jaGVja3BvaW50ID0geyB4OiBiLngsIHk6IGIueSB9O1xuICAgICAgICBhdWRpby5wbGF5RmxpcCgpO1xuICAgICAgICB0aGlzLnNwYXduQmFkZ2UoYi54LCBiLnkgLSAzNCwgJ0NIRUNLUE9JTlQhJywgJyM4ZWY1YzInKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAxMC4gQ29tcGFzcyBOZWVkbGUgRGVmbGVjdGlvbiB0b3dhcmQgbG9jYWwgbWFnbmV0aWMgZmllbGQgQih4LCB5KVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbXBhc3Nlcykge1xuICAgICAgY29uc3QgYlZlYyA9IGNvbXB1dGVNYWduZXRpY0ZpZWxkKGMueCwgYy55LCB0aGlzLm1hZ25ldHMsIGNvaWxCb251cyk7XG4gICAgICBjb25zdCBtYWcgPSBNYXRoLmh5cG90KGJWZWMueCwgYlZlYy55KTtcbiAgICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gbWFnID4gMC4wMiA/IE1hdGguYXRhbjIoYlZlYy55LCBiVmVjLngpIDogLU1hdGguUEkgLyAyO1xuICAgICAgY29uc3QgZGlmZiA9IFBoYXNlci5NYXRoLkFuZ2xlLldyYXAodGFyZ2V0QW5nbGUgLSBjLm5lZWRsZUFuZ2xlKTtcbiAgICAgIGMubmVlZGxlQW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogOSk7XG4gICAgfVxuXG4gICAgLy8gMTEuIFdhdGVyIFdha2VzICYgRmxvYXRpbmcgQmFkZ2VzXG4gICAgdGhpcy53YWtlU3Bhd25UaW1lciArPSBkdDtcbiAgICBpZiAoc3BlZWQgPiAyNiAmJiB0aGlzLndha2VTcGF3blRpbWVyID4gMC4wOCkge1xuICAgICAgdGhpcy53YWtlU3Bhd25UaW1lciA9IDA7XG4gICAgICBjb25zdCBzdGVyblggPSB0aGlzLmJvYXRYIC0gTWF0aC5jb3ModGhpcy5ib2F0QW5nbGUpICogMjQ7XG4gICAgICBjb25zdCBzdGVyblkgPSB0aGlzLmJvYXRZIC0gTWF0aC5zaW4odGhpcy5ib2F0QW5nbGUpICogMjQ7XG4gICAgICB0aGlzLndha2VzLnB1c2goeyB4OiBzdGVyblgsIHk6IHN0ZXJuWSwgcjogNSwgYWxwaGE6IDAuNTUgfSk7XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLndha2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLndha2VzW2ldLnIgKz0gZHQgKiAyNDtcbiAgICAgIHRoaXMud2FrZXNbaV0uYWxwaGEgLT0gZHQgKiAwLjY7XG4gICAgICBpZiAodGhpcy53YWtlc1tpXS5hbHBoYSA8PSAwKSB0aGlzLndha2VzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5iYWRnZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5iYWRnZXNbaV07XG4gICAgICBiZy5saWZlIC09IGR0O1xuICAgICAgYmcudGV4dC55IC09IGR0ICogMjY7XG4gICAgICBiZy50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIGJnLmxpZmUgLyBiZy5tYXhMaWZlKSk7XG4gICAgICBpZiAoYmcubGlmZSA8PSAwKSB7XG4gICAgICAgIGJnLnRleHQuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmJhZGdlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMTIuIENoZWNrIEdvYWwgTGlnaHRob3VzZSBBcnJpdmFsIVxuICAgIGNvbnN0IGRpc3RHb2FsID0gTWF0aC5oeXBvdCh0aGlzLmJvYXRYIC0gdGhpcy5sZXZlbC5nb2FsLngsIHRoaXMuYm9hdFkgLSB0aGlzLmxldmVsLmdvYWwueSk7XG4gICAgaWYgKGRpc3RHb2FsIDw9IHRoaXMubGV2ZWwuZ29hbFJhZGl1cyArIDE2KSB7XG4gICAgICB0aGlzLmhhbmRsZUxldmVsQ29tcGxldGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVEb2NrQ29sbGlzaW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5ib2F0UmFkaXVzO1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmxldmVsLmRvY2tzKSB7XG4gICAgICBjb25zdCBjeCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYm9hdFgsIGQueCwgZC54ICsgZC53KTtcbiAgICAgIGNvbnN0IGN5ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ib2F0WSwgZC55LCBkLnkgKyBkLmgpO1xuICAgICAgY29uc3QgZHggPSB0aGlzLmJvYXRYIC0gY3g7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuYm9hdFkgLSBjeTtcbiAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuICAgICAgaWYgKGRpc3RTcSA8IHIgKiByKSB7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLnNxcnQoZGlzdFNxKSB8fCAwLjAwMTtcbiAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICB0aGlzLmJvYXRYID0gY3ggKyBueCAqIHI7XG4gICAgICAgIHRoaXMuYm9hdFkgPSBjeSArIG55ICogcjtcbiAgICAgICAgY29uc3Qgdm4gPSB0aGlzLmJvYXRWeCAqIG54ICsgdGhpcy5ib2F0VnkgKiBueTtcbiAgICAgICAgaWYgKHZuIDwgMCkge1xuICAgICAgICAgIHRoaXMuYm9hdFZ4IC09IDEuNDUgKiB2biAqIG54O1xuICAgICAgICAgIHRoaXMuYm9hdFZ5IC09IDEuNDUgKiB2biAqIG55O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlTWFnbmV0Q29sbGlzaW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBtaW5EaXN0ID0gdGhpcy5ib2F0UmFkaXVzICsgMzA7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWFnbmV0cykge1xuICAgICAgY29uc3QgZHggPSB0aGlzLmJvYXRYIC0gbS54O1xuICAgICAgY29uc3QgZHkgPSB0aGlzLmJvYXRZIC0gbS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0IDwgbWluRGlzdCAmJiBkaXN0ID4gMC4wMDEpIHtcbiAgICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IG55ID0gZHkgLyBkaXN0O1xuICAgICAgICB0aGlzLmJvYXRYID0gbS54ICsgbnggKiBtaW5EaXN0O1xuICAgICAgICB0aGlzLmJvYXRZID0gbS55ICsgbnkgKiBtaW5EaXN0O1xuICAgICAgICBjb25zdCB2biA9IHRoaXMuYm9hdFZ4ICogbnggKyB0aGlzLmJvYXRWeSAqIG55O1xuICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgdGhpcy5ib2F0VnggLT0gMS4zICogdm4gKiBueDtcbiAgICAgICAgICB0aGlzLmJvYXRWeSAtPSAxLjMgKiB2biAqIG55O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlQ3JhdGVDb2xsaXNpb25zKGR0OiBudW1iZXIsIGhhc0FsbG95SHVsbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHIgPSB0aGlzLmJvYXRSYWRpdXM7XG4gICAgY29uc3Qgbm93ID0gdGhpcy5lbGFwc2VkU2VjO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyYXRlcykge1xuICAgICAgLy8gQ3JhdGVzIGdlbnRseSBkYW1wIGlmIHNob3ZlZCBieSBBbGxveSBIdWxsXG4gICAgICBjLnggKz0gYy52eCAqIGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudnggKj0gTWF0aC5leHAoLTUuMCAqIGR0KTtcbiAgICAgIGMudnkgKj0gTWF0aC5leHAoLTUuMCAqIGR0KTtcbiAgICAgIGMueCA9IFBoYXNlci5NYXRoLkNsYW1wKGMueCwgNzUsIFdPUkxEX1dJRFRIIC0gNzUpO1xuICAgICAgYy55ID0gUGhhc2VyLk1hdGguQ2xhbXAoYy55LCA5NSwgV09STERfSEVJR0hUIC0gOTApO1xuICAgICAgYy5zcHJpdGUuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuXG4gICAgICBjb25zdCBoYWxmID0gYy5zaXplICogMC40NjtcbiAgICAgIGNvbnN0IGN4ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ib2F0WCwgYy54IC0gaGFsZiwgYy54ICsgaGFsZik7XG4gICAgICBjb25zdCBjeSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYm9hdFksIGMueSAtIGhhbGYsIGMueSArIGhhbGYpO1xuICAgICAgY29uc3QgZHggPSB0aGlzLmJvYXRYIC0gY3g7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuYm9hdFkgLSBjeTtcbiAgICAgIGNvbnN0IGRpc3RTcSA9IGR4ICogZHggKyBkeSAqIGR5O1xuXG4gICAgICBpZiAoZGlzdFNxIDwgciAqIHIpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguc3FydChkaXN0U3EpIHx8IDAuMDAxO1xuICAgICAgICBjb25zdCBueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG5cbiAgICAgICAgaWYgKGhhc0FsbG95SHVsbCAmJiBjLmtpbmQgPT09ICdhbHVtaW51bScgJiYgYy5icmVha2FibGVCeUFsbG95KSB7XG4gICAgICAgICAgLy8gQWxsb3kgSHVsbCBQbGF0aW5nIHNtb290aGx5IHNob3ZlcyBhbHVtaW51bSBjcmF0ZXMgb3V0IG9mIHRoZSB3YXkhXG4gICAgICAgICAgYy52eCAtPSBueCAqIDE3MDtcbiAgICAgICAgICBjLnZ5IC09IG55ICogMTcwO1xuICAgICAgICAgIHRoaXMuYm9hdFggPSBjeCArIG54ICogKHIgKiAwLjg1KTtcbiAgICAgICAgICB0aGlzLmJvYXRZID0gY3kgKyBueSAqIChyICogMC44NSk7XG4gICAgICAgICAgaWYgKG5vdyAtIGMubGFzdENsaW5rVGltZSA+IDAuNykge1xuICAgICAgICAgICAgYy5sYXN0Q2xpbmtUaW1lID0gbm93O1xuICAgICAgICAgICAgYXVkaW8ucGxheUNyYXRlKCk7XG4gICAgICAgICAgICB0aGlzLnNwYXduQmFkZ2UoYy54LCBjLnkgLSAzMiwgJ0FsbG95IFNsaXAhJywgJyM5YmU5ZmYnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gU29saWQgbm9uLW1hZ25ldGljIHJvYWRibG9ja1xuICAgICAgICAgIHRoaXMuYm9hdFggPSBjeCArIG54ICogcjtcbiAgICAgICAgICB0aGlzLmJvYXRZID0gY3kgKyBueSAqIHI7XG4gICAgICAgICAgY29uc3Qgdm4gPSB0aGlzLmJvYXRWeCAqIG54ICsgdGhpcy5ib2F0VnkgKiBueTtcbiAgICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgICB0aGlzLmJvYXRWeCAtPSAxLjU1ICogdm4gKiBueDtcbiAgICAgICAgICAgIHRoaXMuYm9hdFZ5IC09IDEuNTUgKiB2biAqIG55O1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAobm93IC0gYy5sYXN0Q2xpbmtUaW1lID4gMC44NSkge1xuICAgICAgICAgICAgYy5sYXN0Q2xpbmtUaW1lID0gbm93O1xuICAgICAgICAgICAgYXVkaW8ucGxheUNyYXRlKCk7XG4gICAgICAgICAgICB0aGlzLnNwYXduQmFkZ2UoXG4gICAgICAgICAgICAgIGMueCxcbiAgICAgICAgICAgICAgYy55IC0gMzIsXG4gICAgICAgICAgICAgIGMua2luZCA9PT0gJ2FsdW1pbnVtJyA/ICdBbHVtaW51bSAoTm9uLU1hZ25ldGljKScgOiAnUGxhc3RpYyAoTm9uLU1hZ25ldGljKScsXG4gICAgICAgICAgICAgICcjZThlZWYyJ1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVCdW1wZXJDb2xsaXNpb25zKHJlcGVsSW1wdWxzZTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuYm9hdFJhZGl1cztcbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QodGhpcy5ib2F0VngsIHRoaXMuYm9hdFZ5KTtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1bXBlcnMpIHtcbiAgICAgIC8vIFRyYW5zZm9ybSBib2F0IHBvc2l0aW9uIGludG8gYnVtcGVyIGxvY2FsIHNwYWNlXG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcygtYi5hbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbigtYi5hbmdsZSk7XG4gICAgICBjb25zdCByZWxYID0gdGhpcy5ib2F0WCAtIGIueDtcbiAgICAgIGNvbnN0IHJlbFkgPSB0aGlzLmJvYXRZIC0gYi55O1xuICAgICAgY29uc3QgbHggPSByZWxYICogY29zIC0gcmVsWSAqIHNpbjtcbiAgICAgIGNvbnN0IGx5ID0gcmVsWCAqIHNpbiArIHJlbFkgKiBjb3M7XG5cbiAgICAgIGNvbnN0IGhhbGZXID0gYi5sZW5ndGggKiAwLjQ2O1xuICAgICAgY29uc3QgaGFsZkggPSAxNjtcbiAgICAgIGNvbnN0IGN4ID0gUGhhc2VyLk1hdGguQ2xhbXAobHgsIC1oYWxmVywgaGFsZlcpO1xuICAgICAgY29uc3QgY3kgPSBQaGFzZXIuTWF0aC5DbGFtcChseSwgLWhhbGZILCBoYWxmSCk7XG4gICAgICBjb25zdCBkeCA9IGx4IC0gY3g7XG4gICAgICBjb25zdCBkeSA9IGx5IC0gY3k7XG4gICAgICBjb25zdCBkaXN0U3EgPSBkeCAqIGR4ICsgZHkgKiBkeTtcblxuICAgICAgaWYgKGRpc3RTcSA8IHIgKiByKSB7XG4gICAgICAgIGNvbnN0IGhvcFRocmVzaG9sZCA9IGIuaG9wU3BlZWQgPz8gMTE1O1xuICAgICAgICAvLyBJZiByZXBlbGxlZCBicmlza2x5IGJ5IGEgZmxpcHBlZCBOb3J0aCBwb2xlIChvciBhbHJlYWR5IHZhdWx0aW5nKSwgaG9wIGNsZWFubHkgb3ZlciB0aGUgYnVtcGVyIVxuICAgICAgICBpZiAodGhpcy52YXVsdFRpbWVyID4gMCB8fCBzcGVlZCA+PSBob3BUaHJlc2hvbGQgfHwgcmVwZWxJbXB1bHNlID4gMC4zNSkge1xuICAgICAgICAgIGlmICh0aGlzLnZhdWx0VGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy52YXVsdFRpbWVyID0gMC4zNjtcbiAgICAgICAgICAgIC8vIEdpdmUgYSBzbWFsbCBmb3J3YXJkIGJvb3N0IGFjcm9zcyB0aGUgYnVtcGVyXG4gICAgICAgICAgICBpZiAoc3BlZWQgPiAxMCkge1xuICAgICAgICAgICAgICB0aGlzLmJvYXRWeCAqPSAxLjE4O1xuICAgICAgICAgICAgICB0aGlzLmJvYXRWeSAqPSAxLjE4O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgYXVkaW8ucGxheUJ1bXBlcigpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJhZGdlKGIueCwgYi55IC0gMzQsICdWQVVMVCEnLCAnI2ZmZDg3NScpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIE90aGVyd2lzZSwgcnViYmVyIGJ1bXBlciBib3VuY2VzIHNsb3cgZHJpZnQgYmFja1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRpc3RTcSkgfHwgMC4wMDE7XG4gICAgICAgIGNvbnN0IGxueCA9IGR4IC8gZGlzdDtcbiAgICAgICAgY29uc3QgbG55ID0gZHkgLyBkaXN0O1xuICAgICAgICBjb25zdCBwdXNoWCA9IGN4ICsgbG54ICogcjtcbiAgICAgICAgY29uc3QgcHVzaFkgPSBjeSArIGxueSAqIHI7XG5cbiAgICAgICAgLy8gVHJhbnNmb3JtIGJhY2sgdG8gd29ybGQgc3BhY2VcbiAgICAgICAgY29uc3Qgd0NvcyA9IE1hdGguY29zKGIuYW5nbGUpO1xuICAgICAgICBjb25zdCB3U2luID0gTWF0aC5zaW4oYi5hbmdsZSk7XG4gICAgICAgIHRoaXMuYm9hdFggPSBiLnggKyBwdXNoWCAqIHdDb3MgLSBwdXNoWSAqIHdTaW47XG4gICAgICAgIHRoaXMuYm9hdFkgPSBiLnkgKyBwdXNoWCAqIHdTaW4gKyBwdXNoWSAqIHdDb3M7XG5cbiAgICAgICAgY29uc3Qgd254ID0gbG54ICogd0NvcyAtIGxueSAqIHdTaW47XG4gICAgICAgIGNvbnN0IHdueSA9IGxueCAqIHdTaW4gKyBsbnkgKiB3Q29zO1xuICAgICAgICBjb25zdCB2biA9IHRoaXMuYm9hdFZ4ICogd254ICsgdGhpcy5ib2F0VnkgKiB3bnk7XG4gICAgICAgIGlmICh2biA8IDApIHtcbiAgICAgICAgICB0aGlzLmJvYXRWeCAtPSAxLjc1ICogdm4gKiB3bng7XG4gICAgICAgICAgdGhpcy5ib2F0VnkgLT0gMS43NSAqIHZuICogd255O1xuICAgICAgICB9XG4gICAgICAgIGF1ZGlvLnBsYXlCdW1wZXIoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsQ29tcGxldGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tcGxldGVkKSByZXR1cm47XG4gICAgdGhpcy5jb21wbGV0ZWQgPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXlWaWN0b3J5KCk7XG5cbiAgICBjb25zdCBmdWVsUGN0ID0gKHRoaXMuZnVlbCAvIE1hdGgubWF4KDEsIHRoaXMubWF4RnVlbCkpICogMTAwO1xuICAgIGxldCBlbWJsZW06IEVtYmxlbVRpZXIgPSAnYnJvbnplJztcbiAgICBpZiAodGhpcy5lbGFwc2VkU2VjIDw9IHRoaXMubGV2ZWwucGFyVGltZUdvbGQgJiYgZnVlbFBjdCA+PSB0aGlzLmxldmVsLnBhckZ1ZWxHb2xkKSB7XG4gICAgICBlbWJsZW0gPSAnZ29sZCc7XG4gICAgfSBlbHNlIGlmICh0aGlzLmVsYXBzZWRTZWMgPD0gdGhpcy5sZXZlbC5wYXJUaW1lU2lsdmVyICYmIGZ1ZWxQY3QgPj0gdGhpcy5sZXZlbC5wYXJGdWVsU2lsdmVyKSB7XG4gICAgICBlbWJsZW0gPSAnc2lsdmVyJztcbiAgICB9XG5cbiAgICBjb25zdCB0b2tlbnNFYXJuZWQgPSBlbWJsZW0gPT09ICdnb2xkJyA/IDMgOiBlbWJsZW0gPT09ICdzaWx2ZXInID8gMiA6IDE7XG4gICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgoNjUgLSB0aGlzLmVsYXBzZWRTZWMpICogMTgpKTtcbiAgICBjb25zdCBmdWVsQm9udXMgPSBNYXRoLnJvdW5kKGZ1ZWxQY3QgKiA4KTtcbiAgICBjb25zdCBlbWJsZW1Cb251cyA9IGVtYmxlbSA9PT0gJ2dvbGQnID8gNTAwIDogZW1ibGVtID09PSAnc2lsdmVyJyA/IDMwMCA6IDE1MDtcbiAgICB0aGlzLnNjb3JlID0gdGltZUJvbnVzICsgZnVlbEJvbnVzICsgZW1ibGVtQm9udXM7XG5cbiAgICAvLyBQZXJzaXN0IHByb2dyZXNzaW9uICYgc2FsdmFnZSB0b2tlbnNcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHByZXZCZXN0ID0gc2F2ZS5iZXN0RW1ibGVtc1t0aGlzLmxldmVsLmlkXSA/PyAnbm9uZSc7XG4gICAgY29uc3QgbmV4dEVtYmxlbSA9IGVtYmxlbVJhbmsoZW1ibGVtKSA+IGVtYmxlbVJhbmsocHJldkJlc3QpID8gZW1ibGVtIDogcHJldkJlc3Q7XG4gICAgY29uc3QgbmV4dFVubG9ja2VkID0gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgTWF0aC5tYXgoc2F2ZS51bmxvY2tlZExldmVsLCB0aGlzLmxldmVsLmlkICsgMSkpO1xuICAgIGNvbnN0IHByZXZTY29yZSA9IHNhdmUuYmVzdFNjb3Jlc1t0aGlzLmxldmVsLmlkXSA/PyAwO1xuXG4gICAgc2V0U2F2ZSh7XG4gICAgICAuLi5zYXZlLFxuICAgICAgdW5sb2NrZWRMZXZlbDogbmV4dFVubG9ja2VkLFxuICAgICAgdG9rZW5zOiBzYXZlLnRva2VucyArIHRva2Vuc0Vhcm5lZCxcbiAgICAgIGJlc3RFbWJsZW1zOiB7IC4uLnNhdmUuYmVzdEVtYmxlbXMsIFt0aGlzLmxldmVsLmlkXTogbmV4dEVtYmxlbSB9LFxuICAgICAgYmVzdFNjb3JlczogeyAuLi5zYXZlLmJlc3RTY29yZXMsIFt0aGlzLmxldmVsLmlkXTogTWF0aC5tYXgocHJldlNjb3JlLCB0aGlzLnNjb3JlKSB9LFxuICAgIH0pO1xuXG4gICAgY29uc3QgcmVzdWx0OiBMZXZlbFJlc3VsdCA9IHtcbiAgICAgIGxldmVsSWQ6IHRoaXMubGV2ZWwuaWQsXG4gICAgICBsZXZlbE5hbWU6IHRoaXMubGV2ZWwubmFtZSxcbiAgICAgIHRpbWVTZWM6IHRoaXMuZWxhcHNlZFNlYyxcbiAgICAgIGZ1ZWxSZW1haW5pbmc6IHRoaXMuZnVlbCxcbiAgICAgIG1heEZ1ZWw6IHRoaXMubWF4RnVlbCxcbiAgICAgIGVtYmxlbSxcbiAgICAgIHRva2Vuc0Vhcm5lZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgIH07XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNDUwLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdPdXRmaXR0aW5nU2NlbmUnLCB7IHJlc3VsdCB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CYWRnZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMudHJhY2tXb3JsZChcbiAgICAgIHRoaXMuYWRkLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMDcxODIxJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNjApXG4gICAgKTtcbiAgICB0aGlzLmJhZGdlcy5wdXNoKHsgdGV4dDogdHh0LCBsaWZlOiAxLjA1LCBtYXhMaWZlOiAxLjA1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEeW5hbWljVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IGNvaWxCb251cyA9IHNhdmUudXBncmFkZXMuaGlnaFRvcnF1ZUNvaWwgPyAxLjI1IDogMS4wO1xuXG4gICAgLy8gMS4gQW5pbWF0ZWQgVGlkZSBDdXJyZW50IFpvbmVzXG4gICAgdGhpcy50aWRlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB0eiBvZiB0aGlzLmxldmVsLnRpZGVab25lcykge1xuICAgICAgdGhpcy50aWRlR2Z4LmZpbGxTdHlsZSgweDJjYTljOSwgMC4xNCk7XG4gICAgICB0aGlzLnRpZGVHZnguZmlsbFJvdW5kZWRSZWN0KHR6LngsIHR6LnksIHR6LncsIHR6LmgsIDE0KTtcbiAgICAgIHRoaXMudGlkZUdmeC5saW5lU3R5bGUoMS41LCAweDczZDhmMCwgMC4zNSk7XG4gICAgICB0aGlzLnRpZGVHZnguc3Ryb2tlUm91bmRlZFJlY3QodHoueCwgdHoueSwgdHoudywgdHouaCwgMTQpO1xuXG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIodHouZnksIHR6LmZ4KTtcbiAgICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICAgIGNvbnN0IGNvbHMgPSBNYXRoLm1heCgyLCBNYXRoLmZsb29yKHR6LncgLyA2MikpO1xuICAgICAgY29uc3Qgcm93cyA9IE1hdGgubWF4KDIsIE1hdGguZmxvb3IodHouaCAvIDYyKSk7XG4gICAgICBjb25zdCBwaGFzZSA9ICh0aGlzLmVsYXBzZWRTZWMgKiA0OCkgJSA1MjtcblxuICAgICAgdGhpcy50aWRlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4YWVmMGZmLCAwLjUyKTtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgICAgY29uc3QgYnggPSB0ei54ICsgKChjICsgMC41KSAvIGNvbHMpICogdHoudztcbiAgICAgICAgICBjb25zdCBieSA9IHR6LnkgKyAoKHIgKyAwLjUpIC8gcm93cykgKiB0ei5oO1xuICAgICAgICAgIGNvbnN0IHNoaWZ0ID0gcGhhc2UgLSAyNjtcbiAgICAgICAgICBjb25zdCBzeCA9IFBoYXNlci5NYXRoLkNsYW1wKGJ4ICsgY29zICogc2hpZnQsIHR6LnggKyAxMiwgdHoueCArIHR6LncgLSAxMik7XG4gICAgICAgICAgY29uc3Qgc3kgPSBQaGFzZXIuTWF0aC5DbGFtcChieSArIHNpbiAqIHNoaWZ0LCB0ei55ICsgMTIsIHR6LnkgKyB0ei5oIC0gMTIpO1xuICAgICAgICAgIGNvbnN0IGV4ID0gc3ggKyBjb3MgKiAyMDtcbiAgICAgICAgICBjb25zdCBleSA9IHN5ICsgc2luICogMjA7XG4gICAgICAgICAgdGhpcy50aWRlR2Z4LmxpbmVCZXR3ZWVuKHN4LCBzeSwgZXgsIGV5KTtcbiAgICAgICAgICAvLyBBcnJvd2hlYWRcbiAgICAgICAgICB0aGlzLnRpZGVHZngubGluZUJldHdlZW4oXG4gICAgICAgICAgICBleCxcbiAgICAgICAgICAgIGV5LFxuICAgICAgICAgICAgZXggLSBjb3MgKiA3ICsgc2luICogNSxcbiAgICAgICAgICAgIGV5IC0gc2luICogNyAtIGNvcyAqIDVcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMudGlkZUdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICAgIGV4LFxuICAgICAgICAgICAgZXksXG4gICAgICAgICAgICBleCAtIGNvcyAqIDcgLSBzaW4gKiA1LFxuICAgICAgICAgICAgZXkgLSBzaW4gKiA3ICsgY29zICogNVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBJcm9uLUZpbGluZyBEaXBvbGUgRmllbGQgQXJjcyAmIEFjdGl2ZSBPcHBvc2l0ZS1Qb2xlIEJyaWRnZXNcbiAgICB0aGlzLmZpZWxkR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWFnbmV0cykge1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MobS5hbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihtLmFuZ2xlKTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLmRyYWdnaW5nTWFnbmV0ID09PSBtO1xuXG4gICAgICAvLyBTdWJ0bGUgYnJhc3MgZ3JhYiByaW5nXG4gICAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMyA6IDEuNSwgaXNTZWxlY3RlZCA/IDB4ZmZlMDgyIDogMHhkOGE2NDgsIGlzU2VsZWN0ZWQgPyAwLjg1IDogMC4zMik7XG4gICAgICB0aGlzLmZpZWxkR2Z4LnN0cm9rZUNpcmNsZShtLngsIG0ueSwgNDgpO1xuXG4gICAgICAvLyBDdXJ2ZWQgZGlwb2xlIGlyb24tZmlsaW5nIGFyY3MgZnJvbSBOb3J0aCBwb2xlICgrWCkgbG9vcGluZyB0byBTb3V0aCBwb2xlICgtWClcbiAgICAgIGNvbnN0IGxvb3BzID0gWzUyLCA4NiwgMTI0XTtcbiAgICAgIGZvciAobGV0IGxpID0gMDsgbGkgPCBsb29wcy5sZW5ndGg7IGxpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSBsb29wc1tsaV0gKiAoY29pbEJvbnVzID4gMSA/IDEuMTIgOiAxKTtcbiAgICAgICAgY29uc3QgcnkgPSBsb29wc1tsaV0gKiAwLjY4ICogKGNvaWxCb251cyA+IDEgPyAxLjEyIDogMSk7XG4gICAgICAgIGNvbnN0IGFscGhhID0gKDAuNDIgLSBsaSAqIDAuMDkpICsgKGlzU2VsZWN0ZWQgPyAwLjE4IDogMCk7XG5cbiAgICAgICAgZm9yIChjb25zdCBzaWRlIG9mIFstMSwgMV0pIHtcbiAgICAgICAgICBjb25zdCBzZWdzID0gMTQ7XG4gICAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzZWdzOyBzKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHQwID0gKHMgLyBzZWdzKSAqIE1hdGguUEk7XG4gICAgICAgICAgICBjb25zdCB0MSA9ICgocyArIDAuNTUpIC8gc2VncykgKiBNYXRoLlBJO1xuICAgICAgICAgICAgY29uc3QgbHgwID0gTWF0aC5jb3ModDApICogcng7XG4gICAgICAgICAgICBjb25zdCBseTAgPSBNYXRoLnNpbih0MCkgKiByeSAqIHNpZGU7XG4gICAgICAgICAgICBjb25zdCBseDEgPSBNYXRoLmNvcyh0MSkgKiByeDtcbiAgICAgICAgICAgIGNvbnN0IGx5MSA9IE1hdGguc2luKHQxKSAqIHJ5ICogc2lkZTtcblxuICAgICAgICAgICAgLy8gQ29sb3Igc2hpZnRzIHNtb290aGx5IGZyb20gcmVkIChOKSB0byBwYWxlIGdvbGQgdG8gYmx1ZSAoUylcbiAgICAgICAgICAgIGNvbnN0IGNvbCA9IHMgPCA0ID8gMHhmMjZkNTIgOiBzID4gOSA/IDB4NWRhOWZmIDogMHhmNGUzYjg7XG4gICAgICAgICAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZSgyLCBjb2wsIGFscGhhKTtcbiAgICAgICAgICAgIHRoaXMuZmllbGRHZngubGluZUJldHdlZW4oXG4gICAgICAgICAgICAgIG0ueCArIGx4MCAqIGNvcyAtIGx5MCAqIHNpbixcbiAgICAgICAgICAgICAgbS55ICsgbHgwICogc2luICsgbHkwICogY29zLFxuICAgICAgICAgICAgICBtLnggKyBseDEgKiBjb3MgLSBseTEgKiBzaW4sXG4gICAgICAgICAgICAgIG0ueSArIGx4MSAqIHNpbiArIGx5MSAqIGNvc1xuICAgICAgICAgICAgKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyYi4gQ3Jpc3AgUGFpbnRlZCBSZWQtYW5kLUJsdWUgQmFyIE1hZ25ldHMgcm90YXRpbmcgY2xlYW5seSBvdmVyIGJyYXNzIHBpdm90IGRpYWxzXG4gICAgdGhpcy5tYWduZXRCYXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tYWduZXRzKSB7XG4gICAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhtLmFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKG0uYW5nbGUpO1xuICAgICAgY29uc3QgaGFsZkwgPSBNQUdORVRfSEFMRl9MRU5HVEggKyA5O1xuICAgICAgY29uc3QgaGFsZlcgPSAxMTtcbiAgICAgIGNvbnN0IGRyYXdRdWFkID0gKHgwOiBudW1iZXIsIHgxOiBudW1iZXIsIHkwOiBudW1iZXIsIHkxOiBudW1iZXIsIGZpbGw6IG51bWJlciwgYWxwaGEgPSAxKSA9PiB7XG4gICAgICAgIGNvbnN0IHAweCA9IG0ueCArIHgwICogY29zIC0geTAgKiBzaW47XG4gICAgICAgIGNvbnN0IHAweSA9IG0ueSArIHgwICogc2luICsgeTAgKiBjb3M7XG4gICAgICAgIGNvbnN0IHAxeCA9IG0ueCArIHgxICogY29zIC0geTAgKiBzaW47XG4gICAgICAgIGNvbnN0IHAxeSA9IG0ueSArIHgxICogc2luICsgeTAgKiBjb3M7XG4gICAgICAgIGNvbnN0IHAyeCA9IG0ueCArIHgxICogY29zIC0geTEgKiBzaW47XG4gICAgICAgIGNvbnN0IHAyeSA9IG0ueSArIHgxICogc2luICsgeTEgKiBjb3M7XG4gICAgICAgIGNvbnN0IHAzeCA9IG0ueCArIHgwICogY29zIC0geTEgKiBzaW47XG4gICAgICAgIGNvbnN0IHAzeSA9IG0ueSArIHgwICogc2luICsgeTEgKiBjb3M7XG4gICAgICAgIHRoaXMubWFnbmV0QmFyR2Z4LmZpbGxTdHlsZShmaWxsLCBhbHBoYSk7XG4gICAgICAgIHRoaXMubWFnbmV0QmFyR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLm1hZ25ldEJhckdmeC5tb3ZlVG8ocDB4LCBwMHkpO1xuICAgICAgICB0aGlzLm1hZ25ldEJhckdmeC5saW5lVG8ocDF4LCBwMXkpO1xuICAgICAgICB0aGlzLm1hZ25ldEJhckdmeC5saW5lVG8ocDJ4LCBwMnkpO1xuICAgICAgICB0aGlzLm1hZ25ldEJhckdmeC5saW5lVG8ocDN4LCBwM3kpO1xuICAgICAgICB0aGlzLm1hZ25ldEJhckdmeC5jbG9zZVBhdGgoKTtcbiAgICAgICAgdGhpcy5tYWduZXRCYXJHZnguZmlsbFBhdGgoKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIERhcmsgbmF2eSBpbmsgb3V0bGluZSBiZWhpbmQgYmFyXG4gICAgICBkcmF3UXVhZCgtaGFsZkwgLSAyLjUsIGhhbGZMICsgMi41LCAtaGFsZlcgLSAyLjUsIGhhbGZXICsgMi41LCAweDBiMWYyYiwgMSk7XG4gICAgICAvLyBTb3V0aCBoYWxmIChDb2JhbHQgQmx1ZSwgLVgpXG4gICAgICBkcmF3UXVhZCgtaGFsZkwsIDAsIC1oYWxmVywgaGFsZlcsIDB4MWU2MGI4LCAxKTtcbiAgICAgIGRyYXdRdWFkKC1oYWxmTCArIDIsIC0yLCAtaGFsZlcgKyAyLCAtMiwgMHg0YjkzZjAsIDAuNTUpO1xuICAgICAgLy8gTm9ydGggaGFsZiAoVmVybWlsaW9uIFJlZCwgK1gpXG4gICAgICBkcmF3UXVhZCgwLCBoYWxmTCwgLWhhbGZXLCBoYWxmVywgMHhkNDNkMjYsIDEpO1xuICAgICAgZHJhd1F1YWQoMiwgaGFsZkwgLSAyLCAtaGFsZlcgKyAyLCAtMiwgMHhmNzc5NWMsIDAuNTUpO1xuXG4gICAgICAvLyBCcmFzcyBjZW50ZXIgcGl2b3QgcGluXG4gICAgICB0aGlzLm1hZ25ldEJhckdmeC5maWxsU3R5bGUoMHgwYjFmMmIsIDEpO1xuICAgICAgdGhpcy5tYWduZXRCYXJHZnguZmlsbENpcmNsZShtLngsIG0ueSwgOSk7XG4gICAgICB0aGlzLm1hZ25ldEJhckdmeC5maWxsU3R5bGUoMHhlNmI4NTMsIDEpO1xuICAgICAgdGhpcy5tYWduZXRCYXJHZnguZmlsbENpcmNsZShtLngsIG0ueSwgNyk7XG4gICAgICB0aGlzLm1hZ25ldEJhckdmeC5maWxsU3R5bGUoMHhmZmYwYjUsIDAuNzUpO1xuICAgICAgdGhpcy5tYWduZXRCYXJHZnguZmlsbENpcmNsZShtLnggLSAxLjUsIG0ueSAtIDEuNSwgMi41KTtcbiAgICB9XG5cbiAgICAvLyBPcHBvc2l0ZS1Qb2xlIE1hZ25ldGljIEJyaWRnZXNcbiAgICBmb3IgKGNvbnN0IGJyIG9mIHRoaXMuYWN0aXZlQnJpZGdlcykge1xuICAgICAgY29uc3QgZHggPSBici5ieCAtIGJyLmF4O1xuICAgICAgY29uc3QgZHkgPSBici5ieSAtIGJyLmF5O1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdChkeCwgZHkpIHx8IDE7XG4gICAgICBjb25zdCBueCA9IC1keSAvIGxlbjtcbiAgICAgIGNvbnN0IG55ID0gZHggLyBsZW47XG5cbiAgICAgIGZvciAoY29uc3Qgb2Zmc2V0IG9mIFstMTQsIDAsIDE0XSkge1xuICAgICAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZShvZmZzZXQgPT09IDAgPyAzLjUgOiAyLCAweDdkZjlmZiwgb2Zmc2V0ID09PSAwID8gMC43MiA6IDAuMzgpO1xuICAgICAgICBjb25zdCBzdGVwcyA9IDEwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0MCA9IGkgLyBzdGVwcztcbiAgICAgICAgICBjb25zdCB0MSA9IChpICsgMC42NSkgLyBzdGVwcztcbiAgICAgICAgICBjb25zdCBiZW5kMCA9IE1hdGguc2luKHQwICogTWF0aC5QSSkgKiBvZmZzZXQ7XG4gICAgICAgICAgY29uc3QgYmVuZDEgPSBNYXRoLnNpbih0MSAqIE1hdGguUEkpICogb2Zmc2V0O1xuICAgICAgICAgIHRoaXMuZmllbGRHZngubGluZUJldHdlZW4oXG4gICAgICAgICAgICBici5heCArIGR4ICogdDAgKyBueCAqIGJlbmQwLFxuICAgICAgICAgICAgYnIuYXkgKyBkeSAqIHQwICsgbnkgKiBiZW5kMCxcbiAgICAgICAgICAgIGJyLmF4ICsgZHggKiB0MSArIG54ICogYmVuZDEsXG4gICAgICAgICAgICBici5heSArIGR5ICogdDEgKyBueSAqIGJlbmQxXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gVHJhdmVsaW5nIGVuZXJneSBiZWFkIGFsb25nIGJyaWRnZVxuICAgICAgY29uc3QgYmVhZFQgPSAodGhpcy5lbGFwc2VkU2VjICogMS4xKSAlIDE7XG4gICAgICB0aGlzLmZpZWxkR2Z4LmZpbGxTdHlsZSgweGZmZjFhOCwgMC45Mik7XG4gICAgICB0aGlzLmZpZWxkR2Z4LmZpbGxDaXJjbGUoYnIuYXggKyBkeCAqIGJlYWRULCBici5heSArIGR5ICogYmVhZFQsIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gMy4gV2F0ZXIgV2FrZXMgJiBHb2FsIFB1bHNlXG4gICAgdGhpcy53YWtlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCB3ayBvZiB0aGlzLndha2VzKSB7XG4gICAgICB0aGlzLndha2VHZngubGluZVN0eWxlKDIsIDB4ZDhmM2Y4LCB3ay5hbHBoYSk7XG4gICAgICB0aGlzLndha2VHZnguc3Ryb2tlQ2lyY2xlKHdrLngsIHdrLnksIHdrLnIpO1xuICAgIH1cbiAgICB0aGlzLmdvYWxHbG93LnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAzLjIpICogMC4wOCk7XG5cbiAgICAvLyA0LiBSb2xsaW5nIEZvZyBCYW5rIE92ZXJsYXlcbiAgICB0aGlzLmZvZ092ZXJsYXkuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5mb2dBbHBoYSA+IDAuMDIpIHtcbiAgICAgIHRoaXMuZm9nT3ZlcmxheS5maWxsU3R5bGUoMHgwYjIyMmQsIHRoaXMuZm9nQWxwaGEpO1xuICAgICAgdGhpcy5mb2dPdmVybGF5LmZpbGxSZWN0KDAsIDAsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQpO1xuXG4gICAgICAvLyBTb2Z0IGRyaWZ0aW5nIG1pc3QgYmFuZHNcbiAgICAgIHRoaXMuZm9nT3ZlcmxheS5maWxsU3R5bGUoMHg5YmM0ZDEsIHRoaXMuZm9nQWxwaGEgKiAwLjI0KTtcbiAgICAgIGNvbnN0IGRyaWZ0ID0gKHRoaXMuZWxhcHNlZFNlYyAqIDI4KSAlIDMyMDtcbiAgICAgIGZvciAobGV0IGkgPSAtMTsgaSA8IDU7IGkrKykge1xuICAgICAgICB0aGlzLmZvZ092ZXJsYXkuZmlsbEVsbGlwc2UoaSAqIDMyMCArIGRyaWZ0LCAyMDAgKyAoaSAlIDIpICogMjYwLCA0MjAsIDE5MCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQWJvdmUtRm9nIExheWVyOiBIYXJib3IgQ29tcGFzcyBOZWVkbGVzLCBNYWduZXQgUG9sZSBMYWJlbHMsIFNwcmluZyBUZXRoZXIgJiBHbG93aW5nIFNwYXJrcyFcbiAgICB0aGlzLmFib3ZlRm9nR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBVcGRhdGUgTi9TIGxhYmVscyBvbiBtYWduZXRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm1hZ25ldHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1hZ25ldHNbaV07XG4gICAgICBjb25zdCBwb2xlcyA9IGdldE1hZ25ldFBvbGVzKG0pO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5tYWduZXRMYWJlbHNbaV07XG4gICAgICBsYmwubi5zZXRQb3NpdGlvbihwb2xlcy5ueCwgcG9sZXMubnkpO1xuICAgICAgbGJsLnMuc2V0UG9zaXRpb24ocG9sZXMuc3gsIHBvbGVzLnN5KTtcblxuICAgICAgLy8gU3VidGxlIGdsb3dpbmcgcG9sZSBiZWFjb25zIHZpc2libGUgZXZlbiB0aHJvdWdoIGRlbnNlIGZvZ1xuICAgICAgaWYgKHRoaXMuZm9nQWxwaGEgPiAwLjEpIHtcbiAgICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5maWxsU3R5bGUoMHhmMjVjNDMsIHRoaXMuZm9nQWxwaGEgKiAwLjQ1KTtcbiAgICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5maWxsQ2lyY2xlKHBvbGVzLm54LCBwb2xlcy5ueSwgMTMpO1xuICAgICAgICB0aGlzLmFib3ZlRm9nR2Z4LmZpbGxTdHlsZSgweDRiOWJmZiwgdGhpcy5mb2dBbHBoYSAqIDAuNDUpO1xuICAgICAgICB0aGlzLmFib3ZlRm9nR2Z4LmZpbGxDaXJjbGUocG9sZXMuc3gsIHBvbGVzLnN5LCAxMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBoYXJib3IgY29tcGFzcyBuZWVkbGVzIChnbG93aW5nIGNyaXNwbHkgYWJvdmUgZm9nISlcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb21wYXNzZXMpIHtcbiAgICAgIGNvbnN0IGxlbiA9IDE4O1xuICAgICAgY29uc3QgY29zID0gTWF0aC5jb3MoYy5uZWVkbGVBbmdsZSk7XG4gICAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihjLm5lZWRsZUFuZ2xlKTtcbiAgICAgIC8vIFJlZCBOb3J0aCB0aXBcbiAgICAgIHRoaXMuYWJvdmVGb2dHZngubGluZVN0eWxlKDMuNSwgMHhmMjU1M2QsIDEpO1xuICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5saW5lQmV0d2VlbihjLngsIGMueSwgYy54ICsgY29zICogbGVuLCBjLnkgKyBzaW4gKiBsZW4pO1xuICAgICAgLy8gQmx1ZSBTb3V0aCB0YWlsXG4gICAgICB0aGlzLmFib3ZlRm9nR2Z4LmxpbmVTdHlsZSgzLjUsIDB4NGI5YmZmLCAxKTtcbiAgICAgIHRoaXMuYWJvdmVGb2dHZngubGluZUJldHdlZW4oYy54LCBjLnksIGMueCAtIGNvcyAqIGxlbiwgYy55IC0gc2luICogbGVuKTtcbiAgICAgIHRoaXMuYWJvdmVGb2dHZnguZmlsbFN0eWxlKDB4ZjZkMzc5LCAxKTtcbiAgICAgIHRoaXMuYWJvdmVGb2dHZnguZmlsbENpcmNsZShjLngsIGMueSwgMy41KTtcblxuICAgICAgaWYgKHRoaXMuZm9nQWxwaGEgPiAwLjE1KSB7XG4gICAgICAgIHRoaXMuYWJvdmVGb2dHZngubGluZVN0eWxlKDIsIDB4ZmZlNDhmLCB0aGlzLmZvZ0FscGhhICogMC43KTtcbiAgICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5zdHJva2VDaXJjbGUoYy54LCBjLnksIDI3KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHbG93aW5nIGJvYXQgYmVhY29uICYgbGlnaHRob3VzZSByaW5nIHRocm91Z2ggZm9nXG4gICAgaWYgKHRoaXMuZm9nQWxwaGEgPiAwLjE1KSB7XG4gICAgICB0aGlzLmFib3ZlRm9nR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZlNDhmLCB0aGlzLmZvZ0FscGhhICogMC43NSk7XG4gICAgICB0aGlzLmFib3ZlRm9nR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLmJvYXRYLCB0aGlzLmJvYXRZLCAyNik7XG4gICAgICB0aGlzLmFib3ZlRm9nR2Z4LmZpbGxTdHlsZSgweGZmZTQ4ZiwgdGhpcy5mb2dBbHBoYSAqIDAuMzUpO1xuICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5maWxsQ2lyY2xlKHRoaXMubGV2ZWwuZ29hbC54LCB0aGlzLmxldmVsLmdvYWwueSwgNDQpO1xuICAgIH1cblxuICAgIC8vIFNwcmluZy1Mb2FkZWQgRW1lcmdlbmN5IEJ1b3kgQ29pbCBBbmltYXRpb25cbiAgICBpZiAodGhpcy5idW95UHVsbFRpbWVyID4gMCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLmJvYXRYIC0gdGhpcy5jaGVja3BvaW50Lng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMuYm9hdFkgLSB0aGlzLmNoZWNrcG9pbnQueTtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KSB8fCAxO1xuICAgICAgY29uc3QgbnggPSAtZHkgLyBsZW47XG4gICAgICBjb25zdCBueSA9IGR4IC8gbGVuO1xuICAgICAgdGhpcy5hYm92ZUZvZ0dmeC5saW5lU3R5bGUoMywgMHhmNmQzNzksIDAuOTUpO1xuICAgICAgY29uc3QgY29pbHMgPSAxMjtcbiAgICAgIGxldCBweCA9IHRoaXMuY2hlY2twb2ludC54O1xuICAgICAgbGV0IHB5ID0gdGhpcy5jaGVja3BvaW50Lnk7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBjb2lsczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gY29pbHM7XG4gICAgICAgIGNvbnN0IGFtcCA9IGkgPCBjb2lscyA/IChpICUgMiA9PT0gMCA/IDEwIDogLTEwKSA6IDA7XG4gICAgICAgIGNvbnN0IGN4ID0gdGhpcy5jaGVja3BvaW50LnggKyBkeCAqIHQgKyBueCAqIGFtcDtcbiAgICAgICAgY29uc3QgY3kgPSB0aGlzLmNoZWNrcG9pbnQueSArIGR5ICogdCArIG55ICogYW1wO1xuICAgICAgICB0aGlzLmFib3ZlRm9nR2Z4LmxpbmVCZXR3ZWVuKHB4LCBweSwgY3gsIGN5KTtcbiAgICAgICAgcHggPSBjeDtcbiAgICAgICAgcHkgPSBjeTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBHbG93aW5nIE1hZ25ldGljIFNwYXJrcyBqdW1waW5nIGJldHdlZW4gYWN0aXZlIGJhciBtYWduZXQgcG9sZSBhbmQgc3RlZWwgbWFyYmxlIVxuICAgIHRoaXMuc3BhcmtHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hY3RpdmVTcGFyayAmJiB0aGlzLmFjdGl2ZVNwYXJrLmludGVuc2l0eSA+IDAuMTgpIHtcbiAgICAgIGNvbnN0IG1hcmJsZVggPSB0aGlzLmJvYXRYICsgTWF0aC5jb3ModGhpcy5ib2F0QW5nbGUpICogMjA7XG4gICAgICBjb25zdCBtYXJibGVZID0gdGhpcy5ib2F0WSArIE1hdGguc2luKHRoaXMuYm9hdEFuZ2xlKSAqIDIwO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmFjdGl2ZVNwYXJrLng7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuYWN0aXZlU3BhcmsueTtcbiAgICAgIGNvbnN0IHNwYXJrQ29sb3IgPSB0aGlzLmFjdGl2ZVNwYXJrLnBvbGUgPT09ICdTJyA/IDB4N2RmOWZmIDogMHhmZmE2NTQ7XG5cbiAgICAgIGNvbnN0IGJvbHRDb3VudCA9IHRoaXMuYWN0aXZlU3BhcmsuaW50ZW5zaXR5ID4gMC41NSA/IDIgOiAxO1xuICAgICAgZm9yIChsZXQgYiA9IDA7IGIgPCBib2x0Q291bnQ7IGIrKykge1xuICAgICAgICB0aGlzLnNwYXJrR2Z4LmxpbmVTdHlsZSgyLjUsIHNwYXJrQ29sb3IsIDAuODUgKiB0aGlzLmFjdGl2ZVNwYXJrLmludGVuc2l0eSk7XG4gICAgICAgIGNvbnN0IHNlZ3MgPSA1O1xuICAgICAgICBsZXQgcHggPSBzeDtcbiAgICAgICAgbGV0IHB5ID0gc3k7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IHNlZ3M7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHQgPSBpIC8gc2VncztcbiAgICAgICAgICBjb25zdCBqaXR0ZXIgPSBpIDwgc2VncyA/IChNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA0NSArIGkgKiA3ICsgYiAqIDExKSAqIDkpIDogMDtcbiAgICAgICAgICBjb25zdCBueCA9IFBoYXNlci5NYXRoLkxpbmVhcihzeCwgbWFyYmxlWCwgdCkgKyBqaXR0ZXI7XG4gICAgICAgICAgY29uc3QgbnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3ksIG1hcmJsZVksIHQpIC0gaml0dGVyICogMC43O1xuICAgICAgICAgIHRoaXMuc3BhcmtHZngubGluZUJldHdlZW4ocHgsIHB5LCBueCwgbnkpO1xuICAgICAgICAgIHB4ID0gbng7XG4gICAgICAgICAgcHkgPSBueTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gR2xvd2luZyBzcGFyayBkb3RzIGF0IG1hcmJsZSAmIHBvbGVcbiAgICAgIHRoaXMuc3BhcmtHZnguZmlsbFN0eWxlKDB4ZmZmNmMyLCAwLjkgKiB0aGlzLmFjdGl2ZVNwYXJrLmludGVuc2l0eSk7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUobWFyYmxlWCwgbWFyYmxlWSwgNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDI1KSAqIDEuNSk7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUoc3gsIHN5LCA0KTtcbiAgICB9XG5cbiAgICAvLyA3LiBVcGRhdGUgSFVEIFJlYWRvdXRzXG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy5lbGFwc2VkU2VjIC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmZsb29yKHRoaXMuZWxhcHNlZFNlYyAlIDYwKTtcbiAgICB0aGlzLmh1ZFRpbWVUZXh0LnNldFRleHQoXG4gICAgICBgVElNRSAke1N0cmluZyhtaW5zKS5wYWRTdGFydCgyLCAnMCcpfToke1N0cmluZyhzZWNzKS5wYWRTdGFydCgyLCAnMCcpfWBcbiAgICApO1xuXG4gICAgY29uc3QgZnVlbFJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5mdWVsIC8gTWF0aC5tYXgoMSwgdGhpcy5tYXhGdWVsKSwgMCwgMSk7XG4gICAgY29uc3QgbWF4QmFyVyA9IHRoaXMuc2NhbGUud2lkdGggPCA3ODAgfHwgdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODAgPyAxNTAgOiAxOTA7XG4gICAgdGhpcy5odWRGdWVsQmFyLndpZHRoID0gTWF0aC5tYXgoMiwgbWF4QmFyVyAqIGZ1ZWxSYXRpbyk7XG4gICAgdGhpcy5odWRGdWVsQmFyLnNldEZpbGxTdHlsZShmdWVsUmF0aW8gPiAwLjM1ID8gMHhmMmI4NGIgOiAweGU4NWEzZik7XG4gICAgdGhpcy5odWRGdWVsVGV4dC5zZXRUZXh0KGBGVUVMICR7TWF0aC5yb3VuZChmdWVsUmF0aW8gKiAxMDApfSVgKTtcblxuICAgIHRoaXMuaHVkRm9nUGlsbC5zZXRBbHBoYSh0aGlzLmZvZ0FscGhhID4gMC4yNSA/IE1hdGgubWluKDEsICh0aGlzLmZvZ0FscGhhIC0gMC4yKSAqIDEuNikgOiAwKTtcblxuICAgIC8vIFVwZGF0ZSBsaXZlIEhVRCBDb21wYXNzIG5lZWRsZSB0byBzaG93IG1hZ25ldGljIGZpZWxkIGF0IHRoZSBib2F0IVxuICAgIGNvbnN0IGJvYXRGaWVsZCA9IGNvbXB1dGVNYWduZXRpY0ZpZWxkKHRoaXMuYm9hdFgsIHRoaXMuYm9hdFksIHRoaXMubWFnbmV0cywgY29pbEJvbnVzKTtcbiAgICBjb25zdCBodWRBbmdsZSA9XG4gICAgICBNYXRoLmh5cG90KGJvYXRGaWVsZC54LCBib2F0RmllbGQueSkgPiAwLjAyXG4gICAgICAgID8gTWF0aC5hdGFuMihib2F0RmllbGQueSwgYm9hdEZpZWxkLngpXG4gICAgICAgIDogTWF0aC5hdGFuMih0aGlzLmxldmVsLmdvYWwueSAtIHRoaXMuYm9hdFksIHRoaXMubGV2ZWwuZ29hbC54IC0gdGhpcy5ib2F0WCk7XG4gICAgdGhpcy5odWRDb21wYXNzTmVlZGxlR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaGN4ID0gdGhpcy5odWRDb21wYXNzUG9zLng7XG4gICAgY29uc3QgaGN5ID0gdGhpcy5odWRDb21wYXNzUG9zLnk7XG4gICAgY29uc3QgaGxlbiA9IDE1O1xuICAgIHRoaXMuaHVkQ29tcGFzc05lZWRsZUdmeC5saW5lU3R5bGUoMywgMHhmMjU1M2QsIDEpO1xuICAgIHRoaXMuaHVkQ29tcGFzc05lZWRsZUdmeC5saW5lQmV0d2VlbihcbiAgICAgIGhjeCxcbiAgICAgIGhjeSxcbiAgICAgIGhjeCArIE1hdGguY29zKGh1ZEFuZ2xlKSAqIGhsZW4sXG4gICAgICBoY3kgKyBNYXRoLnNpbihodWRBbmdsZSkgKiBobGVuXG4gICAgKTtcbiAgICB0aGlzLmh1ZENvbXBhc3NOZWVkbGVHZngubGluZVN0eWxlKDMsIDB4NGI5YmZmLCAxKTtcbiAgICB0aGlzLmh1ZENvbXBhc3NOZWVkbGVHZngubGluZUJldHdlZW4oXG4gICAgICBoY3gsXG4gICAgICBoY3ksXG4gICAgICBoY3ggLSBNYXRoLmNvcyhodWRBbmdsZSkgKiBobGVuLFxuICAgICAgaGN5IC0gTWF0aC5zaW4oaHVkQW5nbGUpICogaGxlblxuICAgICk7XG4gICAgdGhpcy5odWRDb21wYXNzTmVlZGxlR2Z4LmZpbGxTdHlsZSgweGY2ZDM3OSwgMSk7XG4gICAgdGhpcy5odWRDb21wYXNzTmVlZGxlR2Z4LmZpbGxDaXJjbGUoaGN4LCBoY3ksIDMpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWJsaXNoU3RhdGUoKTogdm9pZCB7XG4gICAgc2V0R2xvYmFsR2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogdGhpcy5jb21wbGV0ZWQgPyAnb3V0Zml0dGluZycgOiAncGxheWluZycsXG4gICAgICBsZXZlbElkOiB0aGlzLmxldmVsLmlkLFxuICAgICAgbGV2ZWxOYW1lOiB0aGlzLmxldmVsLm5hbWUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgZnVlbDogTWF0aC5yb3VuZCh0aGlzLmZ1ZWwpLFxuICAgICAgbWF4RnVlbDogdGhpcy5tYXhGdWVsLFxuICAgICAgZWxhcHNlZFNlYzogTWF0aC5yb3VuZCh0aGlzLmVsYXBzZWRTZWMgKiAxMCkgLyAxMCxcbiAgICAgIGZvZ0FscGhhOiBNYXRoLnJvdW5kKHRoaXMuZm9nQWxwaGEgKiAxMDApIC8gMTAwLFxuICAgICAgYWxsb3lIdWxsOiBnZXRTYXZlKCkudXBncmFkZXMuYWxsb3lIdWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5ib2F0WCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5ib2F0WSksXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMuYm9hdFZ4KSxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5ib2F0VnkpLFxuICAgICAgICBhbmdsZTogTWF0aC5yb3VuZCh0aGlzLmJvYXRBbmdsZSAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHZhdWx0aW5nOiB0aGlzLnZhdWx0VGltZXIgPiAwLFxuICAgICAgfSxcbiAgICAgIG1hZ25ldENvdW50OiB0aGlzLm1hZ25ldHMubGVuZ3RoLFxuICAgICAgYWN0aXZlQnJpZGdlczogdGhpcy5hY3RpdmVCcmlkZ2VzLmxlbmd0aCxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXT1JMRF9XSURUSCA9IDEyODA7XG5leHBvcnQgY29uc3QgV09STERfSEVJR0hUID0gNzIwO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIExFVkVMIDE6IENBTE0gQ09WRSBcdTIwMTQgVHJhbnF1aWwsIHRpZGUtZnJlZSB0dXRvcmlhbCBjb3ZlXG4gIC8vIFRlYWNoZXM6IEJsdWUoUykgYXR0cmFjdHMsIFJlZChOKSByZXBlbHMgb3ZlciBidW1wZXIsIG9wcG9zaXRlIHBvbGVzIGJyaWRnZSBnYXBzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdDYWxtIENvdmUnLFxuICAgIHN1YnRpdGxlOiAnVHJhbnF1aWwgd2F0ZXJzIFx1MjAxNCBsZWFybiBhdHRyYWN0aW9uLCByZXB1bHNpb24gJiBtYWduZXRpYyBicmlkZ2VzJyxcbiAgICBzdGFydDogeyB4OiAxNDAsIHk6IDQyMCB9LFxuICAgIGdvYWw6IHsgeDogMTEyMCwgeTogMzAwIH0sXG4gICAgZ29hbFJhZGl1czogNTYsXG4gICAgcGFyVGltZUdvbGQ6IDIyLFxuICAgIHBhclRpbWVTaWx2ZXI6IDQwLFxuICAgIHBhckZ1ZWxHb2xkOiA3NSxcbiAgICBwYXJGdWVsU2lsdmVyOiA0NSxcbiAgICBoYXNGb2c6IGZhbHNlLFxuICAgIGRvY2tzOiBbXG4gICAgICAvLyBPdXRlciBoYXJib3IgYm9yZGVycyAod29vZGVuIGJyZWFrd2F0ZXJzKVxuICAgICAgeyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MiB9LFxuICAgICAgeyB4OiAwLCB5OiA2NTYsIHc6IDEyODAsIGg6IDY0IH0sXG4gICAgICB7IHg6IDAsIHk6IDcyLCB3OiA0OCwgaDogNTg0IH0sXG4gICAgICB7IHg6IDEyMzIsIHk6IDcyLCB3OiA0OCwgaDogNTg0IH0sXG4gICAgICAvLyBHZW50bGUgY292ZSBwaWVycyBmcmFtaW5nIHRoZSBjaGFubmVsXG4gICAgICB7IHg6IDM1MCwgeTogNzIsIHc6IDcyLCBoOiAxNjUgfSxcbiAgICAgIHsgeDogNzEwLCB5OiA0NjUsIHc6IDcyLCBoOiAxOTEgfSxcbiAgICBdLFxuICAgIG1hZ25ldHM6IFtcbiAgICAgIC8vIE0xOiBTdGFydHMgZmFjaW5nIHdyb25nIHdheSAoUmVkIGZhY2luZyBib2F0KSBzbyBwbGF5ZXIgcm90YXRlcy9jbGlja3MgaXQgdG8gQmx1ZShTKSB0byBwdWxsIGJvYXQgaW4hXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTEnLFxuICAgICAgICB4OiAzNDUsXG4gICAgICAgIHk6IDQxMCxcbiAgICAgICAgYW5nbGU6IE1hdGguUEksIC8vIFJlZCBwb2ludHMgbGVmdCB0b3dhcmQgYm9hdCBpbml0aWFsbHkgLT4gY2xpY2svZHJhZyB0byBmbGlwIEJsdWUgbGVmdCFcbiAgICAgICAgc3RyZW5ndGg6IDEuMixcbiAgICAgICAgcmFkaXVzOiAyOTUsXG4gICAgICB9LFxuICAgICAgLy8gTTI6IFJpZ2h0IG5leHQgdG8gdGhlIHJ1YmJlciBidW1wZXIgXHUyMDE0IGF0dHJhY3Qgd2l0aCBCbHVlLCB0aGVuIGZsaXAgdG8gUmVkKE4pIHRvIHJlcGVsIG92ZXIgYnVtcGVyIVxuICAgICAge1xuICAgICAgICBpZDogJ20yJyxcbiAgICAgICAgeDogNTQ1LFxuICAgICAgICB5OiAzNTUsXG4gICAgICAgIGFuZ2xlOiAwLjIsXG4gICAgICAgIHN0cmVuZ3RoOiAxLjI1LFxuICAgICAgICByYWRpdXM6IDI1NSxcbiAgICAgIH0sXG4gICAgICAvLyBNMyAmIE00OiBPcHBvc2l0ZS1wb2xlIGJyaWRnZSBwYWlyIGd1aWRpbmcgYm9hdCBhY3Jvc3MgdGhlIGNvdmUgdG8gdGhlIExpZ2h0aG91c2VcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtMycsXG4gICAgICAgIHg6IDgxNSxcbiAgICAgICAgeTogMzIwLFxuICAgICAgICBhbmdsZTogTWF0aC5QSSAqIDAuNjUsXG4gICAgICAgIHN0cmVuZ3RoOiAxLjE1LFxuICAgICAgICByYWRpdXM6IDI0NSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbTQnLFxuICAgICAgICB4OiAxMDA1LFxuICAgICAgICB5OiAyOTUsXG4gICAgICAgIGFuZ2xlOiAtTWF0aC5QSSAqIDAuMzUsXG4gICAgICAgIHN0cmVuZ3RoOiAxLjE1LFxuICAgICAgICByYWRpdXM6IDI0NSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjcmF0ZXM6IFtcbiAgICAgIC8vIE5vbi1tYWduZXRpYyBwbGFzdGljIGNyYXRlIG9mZiB0byB0aGUgc2lkZSB0byBkZW1vbnN0cmF0ZSBtYWduZXRzIGlnbm9yZSBpdFxuICAgICAgeyBpZDogJ2MxX3AxJywgeDogNDcwLCB5OiA1NTAsIGtpbmQ6ICdwbGFzdGljJywgc2l6ZTogNTQgfSxcbiAgICAgIHsgaWQ6ICdjMV9hMScsIHg6IDg5MCwgeTogNTI1LCBraW5kOiAnYWx1bWludW0nLCBzaXplOiA1NCwgYnJlYWthYmxlQnlBbGxveTogdHJ1ZSB9LFxuICAgIF0sXG4gICAgYnVtcGVyczogW1xuICAgICAgLy8gTG93IHJ1YmJlciBidW1wZXIgYmV0d2VlbiBNMiBhbmQgTTMgXHUyMDE0IGZsaXAgTTIgdG8gUmVkKE4pIHRvIHJlcGVsIHJpZ2h0IG92ZXIgaXQhXG4gICAgICB7IHg6IDY0OCwgeTogMzQyLCBhbmdsZTogTWF0aC5QSSAvIDIsIGxlbmd0aDogMTIwLCBob3BTcGVlZDogMTE1IH0sXG4gICAgXSxcbiAgICB0aWRlWm9uZXM6IFtdLFxuICAgIGNvbXBhc3NlczogW1xuICAgICAgeyB4OiAyNDAsIHk6IDI0MCB9LFxuICAgICAgeyB4OiA2NTAsIHk6IDE3NSB9LFxuICAgICAgeyB4OiA5MjUsIHk6IDE4MCB9LFxuICAgIF0sXG4gICAgYnVveXM6IFtcbiAgICAgIHsgeDogMTQwLCB5OiA0MjAsIGlzU3RhcnQ6IHRydWUgfSxcbiAgICAgIHsgeDogNTIwLCB5OiA0NzAgfSxcbiAgICBdLFxuICAgIGhpbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDI4NSxcbiAgICAgICAgeTogNTQ4LFxuICAgICAgICB0ZXh0OiAnQkxVRSAoUykgYXR0cmFjdHMgXHUyMDIyIFJFRCAoTikgcmVwZWxzXFxuRHJhZyBvciBDbGljayBtYWduZXRzIHRvIHJvdGF0ZSAvIGZsaXAhJyxcbiAgICAgICAgbWF4V2lkdGg6IDI4MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IDY0OCxcbiAgICAgICAgeTogMjMwLFxuICAgICAgICB0ZXh0OiAnRmxpcCBtYWduZXQgdG8gUkVEIChOKVxcbnRvIGxhdW5jaCBvdmVyIGJ1bXBlciEnLFxuICAgICAgICBtYXhXaWR0aDogMjIwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgeDogOTE1LFxuICAgICAgICB5OiA0MTgsXG4gICAgICAgIHRleHQ6ICdQb2ludCBvcHBvc2l0ZSBwb2xlcyAoTiA8LT4gUylcXG50b2dldGhlciB0byBidWlsZCBhIEJyaWRnZSEnLFxuICAgICAgICBtYXhXaWR0aDogMjMwLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTEVWRUwgMjogUklQVElERSBDSEFOTkVMIFx1MjAxNCBTdHJvbmcgVGlkZSBDdXJyZW50cyAmIE5vbi1NYWduZXRpYyBDcmF0ZXNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1JpcHRpZGUgQ2hhbm5lbCcsXG4gICAgc3VidGl0bGU6ICdCYXR0bGUgc3Ryb25nIHRpZGUgY3VycmVudHMgJiBub24tbWFnbmV0aWMgY2FyZ28gY3JhdGVzJyxcbiAgICBzdGFydDogeyB4OiAxMzUsIHk6IDM0MCB9LFxuICAgIGdvYWw6IHsgeDogMTEyNSwgeTogMjQwIH0sXG4gICAgZ29hbFJhZGl1czogNTYsXG4gICAgcGFyVGltZUdvbGQ6IDI2LFxuICAgIHBhclRpbWVTaWx2ZXI6IDQ1LFxuICAgIHBhckZ1ZWxHb2xkOiA2NSxcbiAgICBwYXJGdWVsU2lsdmVyOiAzNSxcbiAgICBoYXNGb2c6IGZhbHNlLFxuICAgIGRvY2tzOiBbXG4gICAgICB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDcyIH0sXG4gICAgICB7IHg6IDAsIHk6IDY1NiwgdzogMTI4MCwgaDogNjQgfSxcbiAgICAgIHsgeDogMCwgeTogNzIsIHc6IDQ4LCBoOiA1ODQgfSxcbiAgICAgIHsgeDogMTIzMiwgeTogNzIsIHc6IDQ4LCBoOiA1ODQgfSxcbiAgICAgIC8vIENlbnRyYWwgYnJlYWt3YXRlciBpc2xhbmQgc3BsaXR0aW5nIHVwcGVyIHNob3J0Y3V0ICYgbG93ZXIgY2hhbm5lbFxuICAgICAgeyB4OiA1NDAsIHk6IDI3MCwgdzogMTkwLCBoOiA3NCB9LFxuICAgICAgeyB4OiA4OTAsIHk6IDQ1NSwgdzogNzYsIGg6IDIwMSB9LFxuICAgIF0sXG4gICAgbWFnbmV0czogW1xuICAgICAgeyBpZDogJ20yXzEnLCB4OiAzMTUsIHk6IDMxMCwgYW5nbGU6IE1hdGguUEkgKiAwLjg1LCBzdHJlbmd0aDogMS4yLCByYWRpdXM6IDI0NSB9LFxuICAgICAgeyBpZDogJ20yXzInLCB4OiA0NjUsIHk6IDQ3NSwgYW5nbGU6IC0wLjQsIHN0cmVuZ3RoOiAxLjI1LCByYWRpdXM6IDI1MCB9LFxuICAgICAgeyBpZDogJ20yXzMnLCB4OiA3MjAsIHk6IDQ3MCwgYW5nbGU6IDAuMywgc3RyZW5ndGg6IDEuMjUsIHJhZGl1czogMjU1IH0sXG4gICAgICB7IGlkOiAnbTJfNCcsIHg6IDc3MCwgeTogMTk1LCBhbmdsZTogTWF0aC5QSSAqIDAuNSwgc3RyZW5ndGg6IDEuMiwgcmFkaXVzOiAyNDUgfSxcbiAgICAgIHsgaWQ6ICdtMl81JywgeDogOTk1LCB5OiAyNTUsIGFuZ2xlOiAtTWF0aC5QSSAqIDAuNywgc3RyZW5ndGg6IDEuMjUsIHJhZGl1czogMjUwIH0sXG4gICAgXSxcbiAgICBjcmF0ZXM6IFtcbiAgICAgIC8vIEFsdW1pbnVtIGNyYXRlIHJvYWRibG9jayBndWFyZGluZyB0aGUgZmFzdCB1cHBlciBzaG9ydGN1dCAoQWxsb3kgSHVsbCBzbGlwcyB0aHJvdWdoISlcbiAgICAgIHsgaWQ6ICdjMl9hMScsIHg6IDYxNSwgeTogMTU1LCBraW5kOiAnYWx1bWludW0nLCBzaXplOiA1OCwgYnJlYWthYmxlQnlBbGxveTogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ2MyX2EyJywgeDogNjE1LCB5OiAyMjIsIGtpbmQ6ICdhbHVtaW51bScsIHNpemU6IDU4LCBicmVha2FibGVCeUFsbG95OiB0cnVlIH0sXG4gICAgICAvLyBQbGFzdGljIG5vbi1tYWduZXRpYyBjcmF0ZXMgYm9yZGVyaW5nIHRoZSBsb3dlciByaXB0aWRlXG4gICAgICB7IGlkOiAnYzJfcDEnLCB4OiAzODAsIHk6IDU3NSwga2luZDogJ3BsYXN0aWMnLCBzaXplOiA1NiB9LFxuICAgICAgeyBpZDogJ2MyX3AyJywgeDogODE1LCB5OiA1ODUsIGtpbmQ6ICdwbGFzdGljJywgc2l6ZTogNTYgfSxcbiAgICBdLFxuICAgIGJ1bXBlcnM6IFtcbiAgICAgIHsgeDogODQ1LCB5OiAzNTAsIGFuZ2xlOiAwLjI1LCBsZW5ndGg6IDExNSwgaG9wU3BlZWQ6IDExNSB9LFxuICAgIF0sXG4gICAgdGlkZVpvbmVzOiBbXG4gICAgICAvLyBTdHJvbmcgZG93bndhcmQgdGlkZSBhY3Jvc3MgdGhlIGNlbnRyYWwgY2hhbm5lbFxuICAgICAgeyB4OiAyOTAsIHk6IDM1MCwgdzogMjIwLCBoOiAyNjAsIGZ4OiAwLCBmeTogOTggfSxcbiAgICAgIC8vIEVhc3QtdG8tc291dGggY3Jvc3MtdGlkZSBiZWZvcmUgdGhlIGxpZ2h0aG91c2VcbiAgICAgIHsgeDogNzQ1LCB5OiAyNDAsIHc6IDIxMCwgaDogMjA1LCBmeDogLTQyLCBmeTogODggfSxcbiAgICBdLFxuICAgIGNvbXBhc3NlczogW1xuICAgICAgeyB4OiAyMjAsIHk6IDE3NSB9LFxuICAgICAgeyB4OiA1NjUsIHk6IDU3NSB9LFxuICAgICAgeyB4OiA5OTAsIHk6IDQwNSB9LFxuICAgIF0sXG4gICAgYnVveXM6IFtcbiAgICAgIHsgeDogMTM1LCB5OiAzNDAsIGlzU3RhcnQ6IHRydWUgfSxcbiAgICAgIHsgeDogNTg1LCB5OiA0NzUgfSxcbiAgICBdLFxuICAgIGhpbnRzOiBbXG4gICAgICB7XG4gICAgICAgIHg6IDYxNSxcbiAgICAgICAgeTogMTAyLFxuICAgICAgICB0ZXh0OiAnQWx1bWludW0gY3JhdGVzIGlnbm9yZSBtYWduZXRzIVxcbk91dGZpdCBBbGxveSBIdWxsIHRvIHNsaXAgcGFzdC4nLFxuICAgICAgICBtYXhXaWR0aDogMjQ1LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgeDogNDAwLFxuICAgICAgICB5OiAyMDAsXG4gICAgICAgIHRleHQ6ICdTd2VwdCBieSB0aWRlPyBQcmVzcyBTUEFDRSBvciBCVU9ZXFxudG8gc25hcCBiYWNrIHRvIHNhZmV0eSEnLFxuICAgICAgICBtYXhXaWR0aDogMjUwLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gTEVWRUwgMzogRk9HQk9VTkQgU0hPQUxTIFx1MjAxNCBSb2xsaW5nIEZvZyBCYW5rcyAmIENvbXBhc3MgTmVlZGxlIE5hdmlnYXRpb25cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ0ZvZ2JvdW5kIFNob2FscycsXG4gICAgc3VidGl0bGU6ICdGb2xsb3cgZ2xvd2luZyBjb21wYXNzIG5lZWRsZXMgd2hlbiBkZW5zZSBoYXJib3IgZm9nIHJvbGxzIGluJyxcbiAgICBzdGFydDogeyB4OiAxMzUsIHk6IDU0MCB9LFxuICAgIGdvYWw6IHsgeDogMTEyMCwgeTogMTg1IH0sXG4gICAgZ29hbFJhZGl1czogNTYsXG4gICAgcGFyVGltZUdvbGQ6IDI4LFxuICAgIHBhclRpbWVTaWx2ZXI6IDQ4LFxuICAgIHBhckZ1ZWxHb2xkOiA2MCxcbiAgICBwYXJGdWVsU2lsdmVyOiAzMCxcbiAgICBoYXNGb2c6IHRydWUsXG4gICAgZm9nSW50ZXJ2YWxTZWM6IDExLFxuICAgIGZvZ0R1cmF0aW9uU2VjOiA1LjUsXG4gICAgZG9ja3M6IFtcbiAgICAgIHsgeDogMCwgeTogMCwgdzogMTI4MCwgaDogNzIgfSxcbiAgICAgIHsgeDogMCwgeTogNjU2LCB3OiAxMjgwLCBoOiA2NCB9LFxuICAgICAgeyB4OiAwLCB5OiA3MiwgdzogNDgsIGg6IDU4NCB9LFxuICAgICAgeyB4OiAxMjMyLCB5OiA3MiwgdzogNDgsIGg6IDU4NCB9LFxuICAgICAgLy8gWmlnLXphZyBzaG9hbCBwaWVyc1xuICAgICAgeyB4OiAzMDAsIHk6IDcyLCB3OiA3NCwgaDogMzEwIH0sXG4gICAgICB7IHg6IDYzMCwgeTogMzUwLCB3OiA3NCwgaDogMzA2IH0sXG4gICAgICB7IHg6IDkyMCwgeTogNzIsIHc6IDc0LCBoOiAyNTAgfSxcbiAgICBdLFxuICAgIG1hZ25ldHM6IFtcbiAgICAgIHsgaWQ6ICdtM18xJywgeDogMjY1LCB5OiA1MjUsIGFuZ2xlOiAwLjQsIHN0cmVuZ3RoOiAxLjIsIHJhZGl1czogMjQ1IH0sXG4gICAgICB7IGlkOiAnbTNfMicsIHg6IDQ4NSwgeTogNDY1LCBhbmdsZTogLU1hdGguUEkgKiAwLjYsIHN0cmVuZ3RoOiAxLjI1LCByYWRpdXM6IDI1NSB9LFxuICAgICAgeyBpZDogJ20zXzMnLCB4OiA1MTAsIHk6IDIyNSwgYW5nbGU6IDAuMSwgc3RyZW5ndGg6IDEuMjUsIHJhZGl1czogMjU1IH0sXG4gICAgICB7IGlkOiAnbTNfNCcsIHg6IDc5NSwgeTogMjY1LCBhbmdsZTogTWF0aC5QSSAqIDAuNzUsIHN0cmVuZ3RoOiAxLjI1LCByYWRpdXM6IDI1MCB9LFxuICAgICAgeyBpZDogJ20zXzUnLCB4OiA4MzAsIHk6IDQ4NSwgYW5nbGU6IC0wLjUsIHN0cmVuZ3RoOiAxLjIsIHJhZGl1czogMjQ1IH0sXG4gICAgICB7IGlkOiAnbTNfNicsIHg6IDEwNjUsIHk6IDM3NSwgYW5nbGU6IC1NYXRoLlBJICogMC41LCBzdHJlbmd0aDogMS4yNSwgcmFkaXVzOiAyNTUgfSxcbiAgICBdLFxuICAgIGNyYXRlczogW1xuICAgICAgeyBpZDogJ2MzX2ExJywgeDogNzc1LCB5OiAxNDUsIGtpbmQ6ICdhbHVtaW51bScsIHNpemU6IDU2LCBicmVha2FibGVCeUFsbG95OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYzNfcDEnLCB4OiA0MzUsIHk6IDU4NSwga2luZDogJ3BsYXN0aWMnLCBzaXplOiA1NCB9LFxuICAgICAgeyBpZDogJ2MzX2EyJywgeDogOTYwLCB5OiA0OTAsIGtpbmQ6ICdhbHVtaW51bScsIHNpemU6IDU2LCBicmVha2FibGVCeUFsbG95OiB0cnVlIH0sXG4gICAgXSxcbiAgICBidW1wZXJzOiBbXG4gICAgICB7IHg6IDUwMCwgeTogMzQ1LCBhbmdsZTogMCwgbGVuZ3RoOiAxMTUsIGhvcFNwZWVkOiAxMTUgfSxcbiAgICAgIHsgeDogOTU1LCB5OiAzODAsIGFuZ2xlOiBNYXRoLlBJIC8gMiwgbGVuZ3RoOiAxMTAsIGhvcFNwZWVkOiAxMTUgfSxcbiAgICBdLFxuICAgIHRpZGVab25lczogW1xuICAgICAgeyB4OiAzOTAsIHk6IDEyMCwgdzogMjMwLCBoOiAxNzAsIGZ4OiAtNzAsIGZ5OiAzMiB9LFxuICAgICAgeyB4OiA3MjAsIHk6IDM2MCwgdzogMTkwLCBoOiAyNDAsIGZ4OiAyMCwgZnk6IDg1IH0sXG4gICAgXSxcbiAgICBjb21wYXNzZXM6IFtcbiAgICAgIHsgeDogMjAwLCB5OiA0MTAgfSxcbiAgICAgIHsgeDogNDc1LCB5OiAzNDUgfSxcbiAgICAgIHsgeDogNjg1LCB5OiAxODUgfSxcbiAgICAgIHsgeDogODM1LCB5OiAzNzUgfSxcbiAgICAgIHsgeDogMTA2NSwgeTogMjc1IH0sXG4gICAgXSxcbiAgICBidW95czogW1xuICAgICAgeyB4OiAxMzUsIHk6IDU0MCwgaXNTdGFydDogdHJ1ZSB9LFxuICAgICAgeyB4OiA1MDUsIHk6IDIyMCB9LFxuICAgICAgeyB4OiA4MzAsIHk6IDQ5NSB9LFxuICAgIF0sXG4gICAgaGludHM6IFtcbiAgICAgIHtcbiAgICAgICAgeDogMjA1LFxuICAgICAgICB5OiAzMTUsXG4gICAgICAgIHRleHQ6ICdGb2cgZGltcyB0aGUgaGFyYm9yIVxcbldhdGNoIGdsb3dpbmcgQ29tcGFzcyBOZWVkbGVzLicsXG4gICAgICAgIG1heFdpZHRoOiAyMzAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBMRVZFTCA0OiBHUkFORCBCRUFDT04gU1RSQUlUIFx1MjAxNCBGdWxsIE1hc3RlcnkgRmluYWxlXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdHcmFuZCBCZWFjb24gU3RyYWl0JyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciB0aWRlcywgZm9nLCBjcmF0ZXMgJiBkaXBvbGUgY2hhaW5zIHRvIGxpZ2h0IHRoZSBHcmFuZCBCZWFjb24nLFxuICAgIHN0YXJ0OiB7IHg6IDEzMCwgeTogMTg1IH0sXG4gICAgZ29hbDogeyB4OiAxMTM1LCB5OiA1MzAgfSxcbiAgICBnb2FsUmFkaXVzOiA1OCxcbiAgICBwYXJUaW1lR29sZDogMzIsXG4gICAgcGFyVGltZVNpbHZlcjogNTUsXG4gICAgcGFyRnVlbEdvbGQ6IDU1LFxuICAgIHBhckZ1ZWxTaWx2ZXI6IDI1LFxuICAgIGhhc0ZvZzogdHJ1ZSxcbiAgICBmb2dJbnRlcnZhbFNlYzogMTAsXG4gICAgZm9nRHVyYXRpb25TZWM6IDUuNSxcbiAgICBkb2NrczogW1xuICAgICAgeyB4OiAwLCB5OiAwLCB3OiAxMjgwLCBoOiA3MiB9LFxuICAgICAgeyB4OiAwLCB5OiA2NTYsIHc6IDEyODAsIGg6IDY0IH0sXG4gICAgICB7IHg6IDAsIHk6IDcyLCB3OiA0OCwgaDogNTg0IH0sXG4gICAgICB7IHg6IDEyMzIsIHk6IDcyLCB3OiA0OCwgaDogNTg0IH0sXG4gICAgICB7IHg6IDMyMCwgeTogMjQ1LCB3OiA3NiwgaDogMjQwIH0sXG4gICAgICB7IHg6IDY0NSwgeTogNzIsIHc6IDc0LCBoOiAyNDAgfSxcbiAgICAgIHsgeDogNjQ1LCB5OiA0NTUsIHc6IDc0LCBoOiAyMDEgfSxcbiAgICAgIHsgeDogOTMwLCB5OiAyMzAsIHc6IDc0LCBoOiAyMzAgfSxcbiAgICBdLFxuICAgIG1hZ25ldHM6IFtcbiAgICAgIHsgaWQ6ICdtNF8xJywgeDogMjQ1LCB5OiAxODAsIGFuZ2xlOiBNYXRoLlBJICogMC45LCBzdHJlbmd0aDogMS4yNSwgcmFkaXVzOiAyNDUgfSxcbiAgICAgIHsgaWQ6ICdtNF8yJywgeDogNDg1LCB5OiAxOTUsIGFuZ2xlOiAwLjUsIHN0cmVuZ3RoOiAxLjI1LCByYWRpdXM6IDI1NSB9LFxuICAgICAgeyBpZDogJ200XzMnLCB4OiA0OTUsIHk6IDQ5MCwgYW5nbGU6IC0wLjI1LCBzdHJlbmd0aDogMS4zLCByYWRpdXM6IDI1NSB9LFxuICAgICAgeyBpZDogJ200XzQnLCB4OiA4MDUsIHk6IDM3NSwgYW5nbGU6IE1hdGguUEkgKiAwLjQsIHN0cmVuZ3RoOiAxLjMsIHJhZGl1czogMjYwIH0sXG4gICAgICB7IGlkOiAnbTRfNScsIHg6IDgyMCwgeTogMTY1LCBhbmdsZTogLTAuNCwgc3RyZW5ndGg6IDEuMiwgcmFkaXVzOiAyNDUgfSxcbiAgICAgIHsgaWQ6ICdtNF82JywgeDogMTA3NSwgeTogMjk1LCBhbmdsZTogTWF0aC5QSSAqIDAuNSwgc3RyZW5ndGg6IDEuMjUsIHJhZGl1czogMjU1IH0sXG4gICAgICB7IGlkOiAnbTRfNycsIHg6IDEwMzAsIHk6IDUyNSwgYW5nbGU6IE1hdGguUEksIHN0cmVuZ3RoOiAxLjI1LCByYWRpdXM6IDI1MCB9LFxuICAgIF0sXG4gICAgY3JhdGVzOiBbXG4gICAgICAvLyBBbHVtaW51bSBjcmF0ZSBibG9ja2FkZSBpbiB0aGUgY2VudHJhbCBzdHJhaXQgZ2F0ZSAoQWxsb3kgSHVsbCBzaGluZXMhKVxuICAgICAgeyBpZDogJ2M0X2ExJywgeDogNjgyLCB5OiAzNTAsIGtpbmQ6ICdhbHVtaW51bScsIHNpemU6IDU2LCBicmVha2FibGVCeUFsbG95OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnYzRfYTInLCB4OiA2ODIsIHk6IDQxMiwga2luZDogJ2FsdW1pbnVtJywgc2l6ZTogNTYsIGJyZWFrYWJsZUJ5QWxsb3k6IHRydWUgfSxcbiAgICAgIC8vIFBsYXN0aWMgbm9uLW1hZ25ldGljIGNyYXRlc1xuICAgICAgeyBpZDogJ2M0X3AxJywgeDogMjE1LCB5OiA1NTUsIGtpbmQ6ICdwbGFzdGljJywgc2l6ZTogNTQgfSxcbiAgICAgIHsgaWQ6ICdjNF9wMicsIHg6IDg3MCwgeTogNTY1LCBraW5kOiAncGxhc3RpYycsIHNpemU6IDU0IH0sXG4gICAgXSxcbiAgICBidW1wZXJzOiBbXG4gICAgICB7IHg6IDQ5NSwgeTogMzQwLCBhbmdsZTogMCwgbGVuZ3RoOiAxMjAsIGhvcFNwZWVkOiAxMTUgfSxcbiAgICAgIHsgeDogMTA2NSwgeTogNDEwLCBhbmdsZTogMCwgbGVuZ3RoOiAxMTUsIGhvcFNwZWVkOiAxMTUgfSxcbiAgICBdLFxuICAgIHRpZGVab25lczogW1xuICAgICAgeyB4OiAzOTYsIHk6IDEyMCwgdzogMjQwLCBoOiAxNjAsIGZ4OiAtNjUsIGZ5OiA2NSB9LFxuICAgICAgeyB4OiA3MjAsIHk6IDI2MCwgdzogMjA1LCBoOiAyMjAsIGZ4OiAtNTAsIGZ5OiAtODAgfSxcbiAgICAgIHsgeDogMTAwNSwgeTogMTQwLCB3OiAyMTAsIGg6IDIxMCwgZng6IC01NSwgZnk6IDU1IH0sXG4gICAgXSxcbiAgICBjb21wYXNzZXM6IFtcbiAgICAgIHsgeDogMjEwLCB5OiAzNDUgfSxcbiAgICAgIHsgeDogNTIwLCB5OiAzNDAgfSxcbiAgICAgIHsgeDogNzk1LCB5OiAyNjUgfSxcbiAgICAgIHsgeDogODMwLCB5OiA1MDAgfSxcbiAgICAgIHsgeDogMTExMCwgeTogMzkwIH0sXG4gICAgXSxcbiAgICBidW95czogW1xuICAgICAgeyB4OiAxMzAsIHk6IDE4NSwgaXNTdGFydDogdHJ1ZSB9LFxuICAgICAgeyB4OiA0OTUsIHk6IDU0NSB9LFxuICAgICAgeyB4OiA4MTAsIHk6IDM3NSB9LFxuICAgIF0sXG4gICAgaGludHM6IFtdLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBNYWduZXRSdW50aW1lLCBWZWMyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQUdORVRfSEFMRl9MRU5HVEggPSAzNDtcblxuZXhwb3J0IGludGVyZmFjZSBQb2xlUG9zaXRpb25zIHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgc3g6IG51bWJlcjtcbiAgc3k6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCcmlkZ2VMaW5rIHtcbiAgYTogTWFnbmV0UnVudGltZTtcbiAgYjogTWFnbmV0UnVudGltZTtcbiAgLyoqIFBvbGUgb24gQSAoZWl0aGVyIE4gb3IgUykgKi9cbiAgYXg6IG51bWJlcjtcbiAgYXk6IG51bWJlcjtcbiAgLyoqIE9wcG9zaXRlIHBvbGUgb24gQiAqL1xuICBieDogbnVtYmVyO1xuICBieTogbnVtYmVyO1xuICBzdHJlbmd0aDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1hZ25ldGljRm9yY2VSZXN1bHQge1xuICBmeDogbnVtYmVyO1xuICBmeTogbnVtYmVyO1xuICAvKiogQ2xvc2VzdCBhY3RpdmUgcG9sZSBjYXVzaW5nIHN0cm9uZyBhdHRyYWN0aW9uL3JlcHVsc2lvbiBmb3Igc3BhcmsgVkZYICovXG4gIHNwYXJrU291cmNlOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBwb2xlOiAnTicgfCAnUyc7IGludGVuc2l0eTogbnVtYmVyIH0gfCBudWxsO1xuICByZXBlbEltcHVsc2U6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHdvcmxkIGNvb3JkaW5hdGVzIG9mIHRoZSBOb3J0aCAoUmVkLCArY29zLytzaW4pIGFuZCBTb3V0aCAoQmx1ZSwgLWNvcy8tc2luKSBwb2xlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldE1hZ25ldFBvbGVzKG06IE1hZ25ldFJ1bnRpbWUpOiBQb2xlUG9zaXRpb25zIHtcbiAgY29uc3QgYyA9IE1hdGguY29zKG0uYW5nbGUpO1xuICBjb25zdCBzID0gTWF0aC5zaW4obS5hbmdsZSk7XG4gIHJldHVybiB7XG4gICAgbng6IG0ueCArIGMgKiBNQUdORVRfSEFMRl9MRU5HVEgsXG4gICAgbnk6IG0ueSArIHMgKiBNQUdORVRfSEFMRl9MRU5HVEgsXG4gICAgc3g6IG0ueCAtIGMgKiBNQUdORVRfSEFMRl9MRU5HVEgsXG4gICAgc3k6IG0ueSAtIHMgKiBNQUdORVRfSEFMRl9MRU5HVEgsXG4gIH07XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgdGhlIHJlYWwgMkQgbWFnbmV0aWMgZGlwb2xlIGZpZWxkIHZlY3RvciBCKHgsIHkpIGZyb20gYWxsIG1hZ25ldHMuXG4gKiBGaWVsZCBsaW5lcyBlbWFuYXRlIGZyb20gTm9ydGggKFJlZCkgcG9sZXMgYW5kIHRlcm1pbmF0ZSBpbnRvIFNvdXRoIChCbHVlKSBwb2xlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVNYWduZXRpY0ZpZWxkKFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgbWFnbmV0czogTWFnbmV0UnVudGltZVtdLFxuICByYW5nZVNjYWxlID0gMVxuKTogVmVjMiB7XG4gIGxldCBieCA9IDA7XG4gIGxldCBieSA9IDA7XG4gIGNvbnN0IHNvZnRTcSA9IDI4ICogMjg7XG5cbiAgZm9yIChjb25zdCBtIG9mIG1hZ25ldHMpIHtcbiAgICBjb25zdCBkeENlbnRlciA9IHggLSBtLng7XG4gICAgY29uc3QgZHlDZW50ZXIgPSB5IC0gbS55O1xuICAgIGNvbnN0IG1heFIgPSBtLnJhZGl1cyAqIHJhbmdlU2NhbGUgKiAxLjQ1O1xuICAgIGlmIChkeENlbnRlciAqIGR4Q2VudGVyICsgZHlDZW50ZXIgKiBkeUNlbnRlciA+IG1heFIgKiBtYXhSKSBjb250aW51ZTtcblxuICAgIGNvbnN0IHAgPSBnZXRNYWduZXRQb2xlcyhtKTtcblxuICAgIC8vIE5vcnRoIHBvbGUgKCsxIHNvdXJjZSlcbiAgICBjb25zdCBkbnggPSB4IC0gcC5ueDtcbiAgICBjb25zdCBkbnkgPSB5IC0gcC5ueTtcbiAgICBjb25zdCBybjIgPSBkbnggKiBkbnggKyBkbnkgKiBkbnkgKyBzb2Z0U3E7XG4gICAgY29uc3Qgcm4zID0gcm4yICogTWF0aC5zcXJ0KHJuMik7XG5cbiAgICAvLyBTb3V0aCBwb2xlICgtMSBzaW5rKVxuICAgIGNvbnN0IGRzeCA9IHggLSBwLnN4O1xuICAgIGNvbnN0IGRzeSA9IHkgLSBwLnN5O1xuICAgIGNvbnN0IHJzMiA9IGRzeCAqIGRzeCArIGRzeSAqIGRzeSArIHNvZnRTcTtcbiAgICBjb25zdCByczMgPSByczIgKiBNYXRoLnNxcnQocnMyKTtcblxuICAgIGNvbnN0IGsgPSBtLnN0cmVuZ3RoICogMjYwMDA7XG4gICAgYnggKz0gayAqIChkbnggLyBybjMgLSBkc3ggLyByczMpO1xuICAgIGJ5ICs9IGsgKiAoZG55IC8gcm4zIC0gZHN5IC8gcnMzKTtcbiAgfVxuXG4gIHJldHVybiB7IHg6IGJ4LCB5OiBieSB9O1xufVxuXG4vKipcbiAqIERldGVjdHMgcGFpcnMgb2YgbWFnbmV0cyB3aXRoIG9wcG9zaXRlIHBvbGVzIGZhY2luZyBlYWNoIG90aGVyIGFjcm9zcyBhIGdhcCxcbiAqIGZvcm1pbmcgYSByZWluZm9yY2VkIG1hZ25ldGljIGJyaWRnZSBjb3JyaWRvci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRldGVjdE1hZ25ldGljQnJpZGdlcyhcbiAgbWFnbmV0czogTWFnbmV0UnVudGltZVtdLFxuICByYW5nZVNjYWxlID0gMVxuKTogQnJpZGdlTGlua1tdIHtcbiAgY29uc3QgbGlua3M6IEJyaWRnZUxpbmtbXSA9IFtdO1xuICBjb25zdCBtYXhCcmlkZ2VEaXN0ID0gMjkwICogcmFuZ2VTY2FsZTtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IG1hZ25ldHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBhID0gbWFnbmV0c1tpXTtcbiAgICBjb25zdCBwYSA9IGdldE1hZ25ldFBvbGVzKGEpO1xuICAgIGNvbnN0IGFEaXJYID0gTWF0aC5jb3MoYS5hbmdsZSk7XG4gICAgY29uc3QgYURpclkgPSBNYXRoLnNpbihhLmFuZ2xlKTtcblxuICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IG1hZ25ldHMubGVuZ3RoOyBqKyspIHtcbiAgICAgIGNvbnN0IGIgPSBtYWduZXRzW2pdO1xuICAgICAgY29uc3QgcGIgPSBnZXRNYWduZXRQb2xlcyhiKTtcbiAgICAgIGNvbnN0IGJEaXJYID0gTWF0aC5jb3MoYi5hbmdsZSk7XG4gICAgICBjb25zdCBiRGlyWSA9IE1hdGguc2luKGIuYW5nbGUpO1xuXG4gICAgICAvLyBDaGVjayBBJ3MgTm9ydGggZmFjaW5nIEIncyBTb3V0aFxuICAgICAgY29uc3QgY2hlY2tQYWlyID0gKFxuICAgICAgICBheDogbnVtYmVyLFxuICAgICAgICBheTogbnVtYmVyLFxuICAgICAgICBhT3V0WDogbnVtYmVyLFxuICAgICAgICBhT3V0WTogbnVtYmVyLFxuICAgICAgICBieDogbnVtYmVyLFxuICAgICAgICBieTogbnVtYmVyLFxuICAgICAgICBiT3V0WDogbnVtYmVyLFxuICAgICAgICBiT3V0WTogbnVtYmVyXG4gICAgICApID0+IHtcbiAgICAgICAgY29uc3QgZHggPSBieCAtIGF4O1xuICAgICAgICBjb25zdCBkeSA9IGJ5IC0gYXk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkaXN0IDwgNDAgfHwgZGlzdCA+IG1heEJyaWRnZURpc3QpIHJldHVybjtcbiAgICAgICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IHV5ID0gZHkgLyBkaXN0O1xuICAgICAgICBjb25zdCBhbGlnbkEgPSBhT3V0WCAqIHV4ICsgYU91dFkgKiB1eTtcbiAgICAgICAgY29uc3QgYWxpZ25CID0gYk91dFggKiAtdXggKyBiT3V0WSAqIC11eTtcbiAgICAgICAgaWYgKGFsaWduQSA+IDAuNjIgJiYgYWxpZ25CID4gMC42Mikge1xuICAgICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gKChhbGlnbkEgKyBhbGlnbkIpICogMC41KSAqICgxIC0gZGlzdCAvIChtYXhCcmlkZ2VEaXN0ICogMS4xNSkpO1xuICAgICAgICAgIGxpbmtzLnB1c2goeyBhLCBiLCBheCwgYXksIGJ4LCBieSwgc3RyZW5ndGg6IE1hdGgubWF4KDAuMjUsIHN0cmVuZ3RoKSB9KTtcbiAgICAgICAgfVxuICAgICAgfTtcblxuICAgICAgLy8gQS5Ob3J0aCAoK2RpcikgZmFjaW5nIEIuU291dGggKC1kaXIpXG4gICAgICBjaGVja1BhaXIocGEubngsIHBhLm55LCBhRGlyWCwgYURpclksIHBiLnN4LCBwYi5zeSwgLWJEaXJYLCAtYkRpclkpO1xuICAgICAgLy8gQS5Tb3V0aCAoLWRpcikgZmFjaW5nIEIuTm9ydGggKCtkaXIpXG4gICAgICBjaGVja1BhaXIocGEuc3gsIHBhLnN5LCAtYURpclgsIC1hRGlyWSwgcGIubngsIHBiLm55LCBiRGlyWCwgYkRpclkpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gbGlua3M7XG59XG5cbi8qKlxuICogQ29tcHV0ZXMgdGhlIG5ldCBtYWduZXRpYyBmb3JjZSBhY3Rpbmcgb24gdGhlIG1hZ25ldGl6ZWQgdHVnYm9hdCAvIHN0ZWVsIG1hcmJsZS5cbiAqIFRoZSB0dWdib2F0J3Mgc3RlZWwtbWFyYmxlIGJvdyBhY3RzIGFzIGEgTm9ydGgtcG9sYXJpemVkIHByb2JlOlxuICogLSBTb3V0aCAoQmx1ZSkgcG9sZXMgQVRUUkFDVCB0aGUgYm9hdCBzbW9vdGhseSBhbG9uZyB0aGUgZmllbGQgbGluZXMuXG4gKiAtIE5vcnRoIChSZWQpIHBvbGVzIFJFUEVMIHRoZSBib2F0IGJyaXNrbHkgKGVuYWJsaW5nIGJ1bXBlciBsYXVuY2hlcyEpLlxuICogLSBBY3RpdmUgb3Bwb3NpdGUtcG9sZSBicmlkZ2VzIGNyZWF0ZSBhIHN0cm9uZyBndWlkZWQgY3VycmVudCBhbG9uZyB0aGUgYnJpZGdlIGF4aXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTWFnbmV0aWNGb3JjZU9uQm9hdChcbiAgYm9hdFg6IG51bWJlcixcbiAgYm9hdFk6IG51bWJlcixcbiAgbWFnbmV0czogTWFnbmV0UnVudGltZVtdLFxuICBicmlkZ2VzOiBCcmlkZ2VMaW5rW10sXG4gIGNvaWxCb251cyA9IDFcbik6IE1hZ25ldGljRm9yY2VSZXN1bHQge1xuICBsZXQgZnggPSAwO1xuICBsZXQgZnkgPSAwO1xuICBsZXQgYmVzdFNwYXJrOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBwb2xlOiAnTicgfCAnUyc7IGludGVuc2l0eTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHJlcGVsSW1wdWxzZSA9IDA7XG5cbiAgY29uc3Qgc29mdFNxID0gNTUgKiA1NTtcblxuICBmb3IgKGNvbnN0IG0gb2YgbWFnbmV0cykge1xuICAgIGNvbnN0IGR4QyA9IGJvYXRYIC0gbS54O1xuICAgIGNvbnN0IGR5QyA9IGJvYXRZIC0gbS55O1xuICAgIGNvbnN0IGVmZmVjdGl2ZVJhZGl1cyA9IG0ucmFkaXVzICogY29pbEJvbnVzO1xuICAgIGNvbnN0IGRpc3RDID0gTWF0aC5oeXBvdChkeEMsIGR5Qyk7XG4gICAgaWYgKGRpc3RDID4gZWZmZWN0aXZlUmFkaXVzKSBjb250aW51ZTtcblxuICAgIC8vIFNtb290aCBmYWxsb2ZmIG5lYXIgb3V0ZXIgZWRnZSBvZiBtYWduZXQgaW5mbHVlbmNlXG4gICAgY29uc3QgZWRnZUZhbGxvZmYgPSBNYXRoLm1heCgwLCAxIC0gTWF0aC5wb3coZGlzdEMgLyBlZmZlY3RpdmVSYWRpdXMsIDIuNCkpO1xuICAgIGNvbnN0IHAgPSBnZXRNYWduZXRQb2xlcyhtKTtcblxuICAgIC8vIDEuIFNvdXRoIHBvbGUgKEJsdWUpIEFUVFJBQ1RTIHRoZSB0dWdib2F0XG4gICAgY29uc3QgZHN4ID0gcC5zeCAtIGJvYXRYO1xuICAgIGNvbnN0IGRzeSA9IHAuc3kgLSBib2F0WTtcbiAgICBjb25zdCBkc0Rpc3QgPSBNYXRoLmh5cG90KGRzeCwgZHN5KTtcbiAgICBjb25zdCBkc0ZhY3RvciA9IChtLnN0cmVuZ3RoICogY29pbEJvbnVzICogMTQ1MDAwMDAgKiBlZGdlRmFsbG9mZikgLyAoZHNEaXN0ICogZHNEaXN0ICsgc29mdFNxKTtcbiAgICBpZiAoZHNEaXN0ID4gMTIpIHtcbiAgICAgIC8vIEdlbnRsZSBjYXB0dXJlIHNsb3dkb3duIHdoZW4gdmVyeSBjbG9zZSB0byB0aGUgU291dGggcG9sZSBzbyBpdCBkb2Vzbid0IGppdHRlclxuICAgICAgY29uc3QgY2xvc2VEYW1wID0gZHNEaXN0IDwgNTIgPyBkc0Rpc3QgLyA1MiA6IDE7XG4gICAgICBmeCArPSAoZHN4IC8gZHNEaXN0KSAqIGRzRmFjdG9yICogY2xvc2VEYW1wO1xuICAgICAgZnkgKz0gKGRzeSAvIGRzRGlzdCkgKiBkc0ZhY3RvciAqIGNsb3NlRGFtcDtcbiAgICB9XG5cbiAgICAvLyAyLiBOb3J0aCBwb2xlIChSZWQpIFJFUEVMUyB0aGUgdHVnYm9hdFxuICAgIGNvbnN0IGRueCA9IGJvYXRYIC0gcC5ueDtcbiAgICBjb25zdCBkbnkgPSBib2F0WSAtIHAubnk7XG4gICAgY29uc3QgZG5EaXN0ID0gTWF0aC5oeXBvdChkbngsIGRueSk7XG4gICAgY29uc3QgZG5GYWN0b3IgPSAobS5zdHJlbmd0aCAqIGNvaWxCb251cyAqIDE2NTAwMDAwICogZWRnZUZhbGxvZmYpIC8gKGRuRGlzdCAqIGRuRGlzdCArIHNvZnRTcSk7XG4gICAgaWYgKGRuRGlzdCA+IDQpIHtcbiAgICAgIGZ4ICs9IChkbnggLyBkbkRpc3QpICogZG5GYWN0b3I7XG4gICAgICBmeSArPSAoZG55IC8gZG5EaXN0KSAqIGRuRmFjdG9yO1xuICAgICAgaWYgKGRuRGlzdCA8IDE0MCkge1xuICAgICAgICByZXBlbEltcHVsc2UgPSBNYXRoLm1heChyZXBlbEltcHVsc2UsIGRuRmFjdG9yICogMC4wMDI1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUcmFjayBzdHJvbmdlc3QgY2xvc2UgbWFnbmV0aWMgaW50ZXJhY3Rpb24gZm9yIGdsb3dpbmcgc3BhcmtzXG4gICAgaWYgKGRzRGlzdCA8IDIxMCkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgKDEgLSBkc0Rpc3QgLyAyMTApICogZWRnZUZhbGxvZmYgKiAyLjEpO1xuICAgICAgaWYgKCFiZXN0U3BhcmsgfHwgaW50ZW5zaXR5ID4gYmVzdFNwYXJrLmludGVuc2l0eSkge1xuICAgICAgICBiZXN0U3BhcmsgPSB7IHg6IHAuc3gsIHk6IHAuc3ksIHBvbGU6ICdTJywgaW50ZW5zaXR5IH07XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChkbkRpc3QgPCAxODApIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGgubWluKDEsICgxIC0gZG5EaXN0IC8gMTgwKSAqIGVkZ2VGYWxsb2ZmICogMi4wKTtcbiAgICAgIGlmICghYmVzdFNwYXJrIHx8IGludGVuc2l0eSA+IGJlc3RTcGFyay5pbnRlbnNpdHkpIHtcbiAgICAgICAgYmVzdFNwYXJrID0geyB4OiBwLm54LCB5OiBwLm55LCBwb2xlOiAnTicsIGludGVuc2l0eSB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIDMuIE9wcG9zaXRlLXBvbGUgbWFnbmV0aWMgYnJpZGdlIGNvcnJpZG9yIGJvb3N0XG4gIGZvciAoY29uc3QgYnIgb2YgYnJpZGdlcykge1xuICAgIGNvbnN0IGFieCA9IGJyLmJ4IC0gYnIuYXg7XG4gICAgY29uc3QgYWJ5ID0gYnIuYnkgLSBici5heTtcbiAgICBjb25zdCBsZW5TcSA9IGFieCAqIGFieCArIGFieSAqIGFieTtcbiAgICBpZiAobGVuU3EgPCAxKSBjb250aW51ZTtcbiAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKChib2F0WCAtIGJyLmF4KSAqIGFieCArIChib2F0WSAtIGJyLmF5KSAqIGFieSkgLyBsZW5TcSkpO1xuICAgIGNvbnN0IHByb2pYID0gYnIuYXggKyBhYnggKiB0O1xuICAgIGNvbnN0IHByb2pZID0gYnIuYXkgKyBhYnkgKiB0O1xuICAgIGNvbnN0IHBlcnBEaXN0ID0gTWF0aC5oeXBvdChib2F0WCAtIHByb2pYLCBib2F0WSAtIHByb2pZKTtcbiAgICBjb25zdCBjb3JyaWRvcldpZHRoID0gNzg7XG4gICAgaWYgKHBlcnBEaXN0IDwgY29ycmlkb3JXaWR0aCkge1xuICAgICAgY29uc3Qgd2VpZ2h0ID0gKDEgLSBwZXJwRGlzdCAvIGNvcnJpZG9yV2lkdGgpICogYnIuc3RyZW5ndGg7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLnNxcnQobGVuU3EpO1xuICAgICAgY29uc3QgdXggPSBhYnggLyBsZW47XG4gICAgICBjb25zdCB1eSA9IGFieSAvIGxlbjtcbiAgICAgIC8vIFB1bGxzIHNtb290aGx5IGZyb20gTm9ydGggcG9sZSB0b3dhcmQgU291dGggcG9sZSArIGNlbnRlcnMgaW50byB0aGUgbWFnbmV0aWMgc3RyZWFtXG4gICAgICBmeCArPSB1eCAqIDIzMCAqIHdlaWdodCAqIGNvaWxCb251cyArIChwcm9qWCAtIGJvYXRYKSAqIDIuNCAqIHdlaWdodDtcbiAgICAgIGZ5ICs9IHV5ICogMjMwICogd2VpZ2h0ICogY29pbEJvbnVzICsgKHByb2pZIC0gYm9hdFkpICogMi40ICogd2VpZ2h0O1xuICAgIH1cbiAgfVxuXG4gIC8vIENsYW1wIG1heCBhY2NlbGVyYXRpb24gZm9yIHNtb290aCwgY29udHJvbGxhYmxlIG5hdXRpY2FsIHBoeXNpY3NcbiAgY29uc3QgbWFnID0gTWF0aC5oeXBvdChmeCwgZnkpO1xuICBjb25zdCBtYXhGb3JjZSA9IDQ2MCAqIGNvaWxCb251cztcbiAgaWYgKG1hZyA+IG1heEZvcmNlKSB7XG4gICAgZnggPSAoZnggLyBtYWcpICogbWF4Rm9yY2U7XG4gICAgZnkgPSAoZnkgLyBtYWcpICogbWF4Rm9yY2U7XG4gIH1cblxuICByZXR1cm4geyBmeCwgZnksIHNwYXJrU291cmNlOiBiZXN0U3BhcmssIHJlcGVsSW1wdWxzZSB9O1xufVxuIiwgImltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVIYW5kbGVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5sZXQgY3VycmVudFN0YXRlOiBHYW1lSGFuZGxlU3RhdGUgPSB7XG4gIHNjcmVlbjogJ3RpdGxlJyxcbiAgbGV2ZWxJZDogMSxcbiAgbGV2ZWxOYW1lOiAnQ2FsbSBDb3ZlJyxcbiAgc2NvcmU6IDAsXG4gIGxpdmVzOiAzLFxuICBmdWVsOiAxMDAsXG4gIG1heEZ1ZWw6IDEwMCxcbiAgZWxhcHNlZFNlYzogMCxcbiAgZm9nQWxwaGE6IDAsXG4gIGFsbG95SHVsbDogZmFsc2UsXG4gIHBsYXllcjogeyB4OiAwLCB5OiAwLCB2eDogMCwgdnk6IDAsIGFuZ2xlOiAwLCB2YXVsdGluZzogZmFsc2UgfSxcbiAgbWFnbmV0Q291bnQ6IDAsXG4gIGFjdGl2ZUJyaWRnZXM6IDAsXG59O1xuXG5sZXQgYWN0aXZlU2ltRm46ICgoc2Vjb25kczogbnVtYmVyKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xubGV0IGFjdGl2ZVBhdXNlRm46ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xubGV0IGFjdGl2ZVJlc3VtZUZuOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbmxldCBhY3RpdmVTdGFydExldmVsRm46ICgobGV2ZWxJZDogbnVtYmVyKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xubGV0IGFjdGl2ZVRyaWdnZXJCdW95Rm46ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG5leHBvcnQgZnVuY3Rpb24gc2V0R2xvYmFsR2FtZVN0YXRlKG5leHQ6IEdhbWVIYW5kbGVTdGF0ZSk6IHZvaWQge1xuICBjdXJyZW50U3RhdGUgPSBuZXh0O1xuICBpZiAod2luZG93LmdhbWUpIHtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IGN1cnJlbnRTdGF0ZTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJTY2VuZUhvb2tzKGhvb2tzOiB7XG4gIHNpbT86IChzZWNvbmRzOiBudW1iZXIpID0+IHZvaWQ7XG4gIHBhdXNlPzogKCkgPT4gdm9pZDtcbiAgcmVzdW1lPzogKCkgPT4gdm9pZDtcbiAgc3RhcnRMZXZlbD86IChsZXZlbElkOiBudW1iZXIpID0+IHZvaWQ7XG4gIHRyaWdnZXJCdW95PzogKCkgPT4gdm9pZDtcbn0pOiB2b2lkIHtcbiAgYWN0aXZlU2ltRm4gPSBob29rcy5zaW0gPz8gbnVsbDtcbiAgYWN0aXZlUGF1c2VGbiA9IGhvb2tzLnBhdXNlID8/IG51bGw7XG4gIGFjdGl2ZVJlc3VtZUZuID0gaG9va3MucmVzdW1lID8/IG51bGw7XG4gIGFjdGl2ZVN0YXJ0TGV2ZWxGbiA9IGhvb2tzLnN0YXJ0TGV2ZWwgPz8gbnVsbDtcbiAgYWN0aXZlVHJpZ2dlckJ1b3lGbiA9IGhvb2tzLnRyaWdnZXJCdW95ID8/IG51bGw7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpbml0V2luZG93R2FtZUhhbmRsZShnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGN1cnJlbnRTdGF0ZTtcbiAgICB9LFxuICAgIHNldCBzdGF0ZSh2YWw6IEdhbWVIYW5kbGVTdGF0ZSkge1xuICAgICAgY3VycmVudFN0YXRlID0gdmFsO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgaWYgKGFjdGl2ZVNpbUZuKSB7XG4gICAgICAgIGFjdGl2ZVNpbUZuKHNlY29uZHMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBnYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCksIDEwMDAgLyA2MCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgaWYgKGFjdGl2ZVBhdXNlRm4pIGFjdGl2ZVBhdXNlRm4oKTtcbiAgICAgIGVsc2UgZ2FtZS5sb29wLnNsZWVwKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBpZiAoYWN0aXZlUmVzdW1lRm4pIGFjdGl2ZVJlc3VtZUZuKCk7XG4gICAgICBlbHNlIGdhbWUubG9vcC53YWtlKCk7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcikge1xuICAgICAgaWYgKGFjdGl2ZVN0YXJ0TGV2ZWxGbikge1xuICAgICAgICBhY3RpdmVTdGFydExldmVsRm4obGV2ZWxJZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYW1lLnNjZW5lLnN0YXJ0KCdIYXJib3JTY2VuZScsIHsgbGV2ZWxJZCB9KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHRyaWdnZXJCdW95KCkge1xuICAgICAgaWYgKGFjdGl2ZVRyaWdnZXJCdW95Rm4pIGFjdGl2ZVRyaWdnZXJCdW95Rm4oKTtcbiAgICB9LFxuICB9O1xuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBnZXRTYXZlLCBzZXRTYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgc2V0R2xvYmFsR2FtZVN0YXRlIH0gZnJvbSAnLi4vc3RhdGVCcmlkZ2UnO1xuaW1wb3J0IHsgTGV2ZWxSZXN1bHQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBPdXRmaXR0aW5nU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHJlc3VsdCE6IExldmVsUmVzdWx0O1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdPdXRmaXR0aW5nU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoZGF0YTogeyByZXN1bHQ6IExldmVsUmVzdWx0IH0pOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdCA9IGRhdGEucmVzdWx0ID8/IHtcbiAgICAgIGxldmVsSWQ6IDEsXG4gICAgICBsZXZlbE5hbWU6ICdDYWxtIENvdmUnLFxuICAgICAgdGltZVNlYzogMTgsXG4gICAgICBmdWVsUmVtYWluaW5nOiA4NSxcbiAgICAgIG1heEZ1ZWw6IDEwMCxcbiAgICAgIGVtYmxlbTogJ2dvbGQnLFxuICAgICAgdG9rZW5zRWFybmVkOiAyLFxuICAgICAgc2NvcmU6IDE0NTAsXG4gICAgfTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMGUyZDNiJyk7XG4gICAgdGhpcy53YXRlclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdoYXJib3Jfd2F0ZXInKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy53YXRlclRpbGUuc2V0VGlsZVNjYWxlKDAuNTUsIDAuNTUpO1xuXG4gICAgdGhpcy5yb290ID0gdGhpcy5hZGQuY29udGFpbmVyKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMik7XG4gICAgdGhpcy5yZW5kZXJQYW5lbCgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4ge1xuICAgICAgdGhpcy53YXRlclRpbGUuc2V0U2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgICB0aGlzLnJvb3Quc2V0UG9zaXRpb24odGhpcy5zY2FsZS53aWR0aCAvIDIsIHRoaXMuc2NhbGUuaGVpZ2h0IC8gMik7XG4gICAgICB0aGlzLnJlbmRlclBhbmVsKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHNldEdsb2JhbEdhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46IHRoaXMucmVzdWx0LmxldmVsSWQgPj0gTEVWRUxTLmxlbmd0aCA/ICd2aWN0b3J5JyA6ICdvdXRmaXR0aW5nJyxcbiAgICAgIGxldmVsSWQ6IHRoaXMucmVzdWx0LmxldmVsSWQsXG4gICAgICBsZXZlbE5hbWU6IHRoaXMucmVzdWx0LmxldmVsTmFtZSxcbiAgICAgIHNjb3JlOiB0aGlzLnJlc3VsdC5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgZnVlbDogTWF0aC5yb3VuZCh0aGlzLnJlc3VsdC5mdWVsUmVtYWluaW5nKSxcbiAgICAgIG1heEZ1ZWw6IHRoaXMucmVzdWx0Lm1heEZ1ZWwsXG4gICAgICBlbGFwc2VkU2VjOiBNYXRoLnJvdW5kKHRoaXMucmVzdWx0LnRpbWVTZWMgKiAxMCkgLyAxMCxcbiAgICAgIGZvZ0FscGhhOiAwLFxuICAgICAgYWxsb3lIdWxsOiBzYXZlLnVwZ3JhZGVzLmFsbG95SHVsbCxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCB2eDogMCwgdnk6IDAsIGFuZ2xlOiAwLCB2YXVsdGluZzogZmFsc2UgfSxcbiAgICAgIG1hZ25ldENvdW50OiAwLFxuICAgICAgYWN0aXZlQnJpZGdlczogMCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFuZWwoKTogdm9pZCB7XG4gICAgdGhpcy5yb290LnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzYwO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDI4LCBjb21wYWN0ID8gNzQwIDogODIwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMjQsIGNvbXBhY3QgPyAzNTUgOiA1MzApO1xuXG4gICAgLy8gTWFpbiBuYXV0aWNhbCBkcnlkb2NrIHBsYXF1ZVxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwYjI0MzAsIDAuOTIpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxOCk7XG4gICAgYmcubGluZVN0eWxlKDMsIDB4ZDhhNjQ4LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxOCk7XG4gICAgdGhpcy5yb290LmFkZChiZyk7XG5cbiAgICBjb25zdCBpc0ZpbmFsTGV2ZWwgPSB0aGlzLnJlc3VsdC5sZXZlbElkID49IExFVkVMUy5sZW5ndGg7XG5cbiAgICAvLyBFbWJsZW0gY29sb3IgJiB0aXRsZVxuICAgIGNvbnN0IGVtYmxlbUNvbG9yID1cbiAgICAgIHRoaXMucmVzdWx0LmVtYmxlbSA9PT0gJ2dvbGQnXG4gICAgICAgID8gJyNmN2M5NDgnXG4gICAgICAgIDogdGhpcy5yZXN1bHQuZW1ibGVtID09PSAnc2lsdmVyJ1xuICAgICAgICA/ICcjZGJlNGVlJ1xuICAgICAgICA6ICcjZDk4ODRlJztcbiAgICBjb25zdCBlbWJsZW1MYWJlbCA9XG4gICAgICB0aGlzLnJlc3VsdC5lbWJsZW0gPT09ICdnb2xkJ1xuICAgICAgICA/ICdcdTI2MDUgR09MRCBOQVZJR0FUT1IgRU1CTEVNJ1xuICAgICAgICA6IHRoaXMucmVzdWx0LmVtYmxlbSA9PT0gJ3NpbHZlcidcbiAgICAgICAgPyAnXHUyNzI2IFNJTFZFUiBOQVZJR0FUT1IgRU1CTEVNJ1xuICAgICAgICA6ICdcdTI1Q0YgQlJPTlpFIE5BVklHQVRPUiBFTUJMRU0nO1xuXG4gICAgY29uc3QgaGVhZGVyWSA9IC1wYW5lbEggLyAyICsgKGNvbXBhY3QgPyAyNiA6IDM4KTtcbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgMCxcbiAgICAgIGhlYWRlclksXG4gICAgICBpc0ZpbmFsTGV2ZWwgPyAnR1JBTkQgQkVBQ09OIFJFQUNIRUQhJyA6IGAke3RoaXMucmVzdWx0LmxldmVsTmFtZS50b1VwcGVyQ2FzZSgpfSBDTEVBUkVEIWAsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICczMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZWFkMCcsXG4gICAgICAgIHN0cm9rZTogJyMwNzE3MjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJvb3QuYWRkKGhlYWRlcik7XG5cbiAgICBjb25zdCBlbWJsZW1UeHQgPSB0aGlzLmFkZC50ZXh0KDAsIGhlYWRlclkgKyAoY29tcGFjdCA/IDI0IDogMzQpLCBlbWJsZW1MYWJlbCwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgY29sb3I6IGVtYmxlbUNvbG9yLFxuICAgICAgc3Ryb2tlOiAnIzA3MTcyMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yb290LmFkZChlbWJsZW1UeHQpO1xuXG4gICAgLy8gU3RhdHMgc3RyaXA6IFRpbWUgfCBGdWVsIHwgU2NvcmUgfCBUb2tlbnNcbiAgICBjb25zdCBzdGF0c1kgPSBoZWFkZXJZICsgKGNvbXBhY3QgPyA0OCA6IDY2KTtcbiAgICBjb25zdCBmdWVsUGN0ID0gTWF0aC5yb3VuZCgodGhpcy5yZXN1bHQuZnVlbFJlbWFpbmluZyAvIE1hdGgubWF4KDEsIHRoaXMucmVzdWx0Lm1heEZ1ZWwpKSAqIDEwMCk7XG4gICAgY29uc3Qgc3RhdHNMaW5lID0gYFRpbWU6ICR7dGhpcy5yZXN1bHQudGltZVNlYy50b0ZpeGVkKDEpfXMgICBcdTIwMjIgICBGdWVsIExlZnQ6ICR7ZnVlbFBjdH0lICAgXHUyMDIyICAgU2NvcmU6ICR7dGhpcy5yZXN1bHQuc2NvcmV9ICAgXHUyMDIyICAgU2FsdmFnZSBUb2tlbnM6ICR7c2F2ZS50b2tlbnN9YDtcbiAgICBjb25zdCBzdGF0c1R4dCA9IHRoaXMuYWRkLnRleHQoMCwgc3RhdHNZLCBzdGF0c0xpbmUsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2JmZTBlYScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yb290LmFkZChzdGF0c1R4dCk7XG5cbiAgICAvLyBPdXRmaXR0aW5nIERyeWRvY2sgc2VjdGlvblxuICAgIGNvbnN0IGRvY2tUaXRsZVkgPSBzdGF0c1kgKyAoY29tcGFjdCA/IDI2IDogMzgpO1xuICAgIGNvbnN0IGRvY2tUaXRsZSA9IHRoaXMuYWRkLnRleHQoMCwgZG9ja1RpdGxlWSwgJ0hBUkJPUiBEUllET0NLIFx1MjAxNCBPVVRGSVQgWU9VUiBUVUdCT0FUJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjJjOTZiJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJvb3QuYWRkKGRvY2tUaXRsZSk7XG5cbiAgICBjb25zdCB1cGdyYWRlczogQXJyYXk8e1xuICAgICAga2V5OiAnYWxsb3lIdWxsJyB8ICdoaWdoVG9ycXVlQ29pbCcgfCAnYXV4RnVlbFRhbmsnO1xuICAgICAgdGl0bGU6IHN0cmluZztcbiAgICAgIGRlc2M6IHN0cmluZztcbiAgICAgIGNvc3Q6IG51bWJlcjtcbiAgICAgIGljb246IHN0cmluZztcbiAgICB9PiA9IFtcbiAgICAgIHtcbiAgICAgICAga2V5OiAnYWxsb3lIdWxsJyxcbiAgICAgICAgdGl0bGU6ICdBbGxveSBIdWxsIFBsYXRpbmcnLFxuICAgICAgICBkZXNjOiAnU2xpcCByaWdodCBwYXN0IGFsdW1pbnVtIGNyYXRlIHJvYWRibG9ja3MhJyxcbiAgICAgICAgY29zdDogMSxcbiAgICAgICAgaWNvbjogJ3R1Z2JvYXRfYWxsb3knLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2V5OiAnaGlnaFRvcnF1ZUNvaWwnLFxuICAgICAgICB0aXRsZTogJ0hpZ2gtVG9ycXVlIENvaWwnLFxuICAgICAgICBkZXNjOiAnKzI1JSBtYWduZXQgcmVhY2ggJiBzdHJvbmdlciBicmlkZ2UgcHVsbC4nLFxuICAgICAgICBjb3N0OiAyLFxuICAgICAgICBpY29uOiAnYmFyX21hZ25ldCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBrZXk6ICdhdXhGdWVsVGFuaycsXG4gICAgICAgIHRpdGxlOiAnQXV4IEZ1ZWwgVGFuaycsXG4gICAgICAgIGRlc2M6ICcrMzUlIHRocnVzdGVyIGZ1ZWwgZm9yIGVhc2llciBHb2xkIHJ1bnMuJyxcbiAgICAgICAgY29zdDogMixcbiAgICAgICAgaWNvbjogJ2J1b3lfY2hlY2twb2ludCcsXG4gICAgICB9LFxuICAgIF07XG5cbiAgICBjb25zdCBjYXJkR2FwID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLmZsb29yKChwYW5lbFcgLSA0NCAtIGNhcmRHYXAgKiAyKSAvIDMpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDE0OCA6IDIwNjtcbiAgICBjb25zdCBjYXJkWSA9IGRvY2tUaXRsZVkgKyAoY29tcGFjdCA/IDg4IDogMTIyKTtcblxuICAgIHVwZ3JhZGVzLmZvckVhY2goKHUsIGkpID0+IHtcbiAgICAgIGNvbnN0IGN4ID0gKGkgLSAxKSAqIChjYXJkVyArIGNhcmRHYXApO1xuICAgICAgY29uc3Qgb3duZWQgPSBzYXZlLnVwZ3JhZGVzW3Uua2V5XTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHNhdmUudG9rZW5zID49IHUuY29zdDtcblxuICAgICAgY29uc3QgY2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyYXdDYXJkID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICAgIGNhcmRCZy5jbGVhcigpO1xuICAgICAgICBjYXJkQmcuZmlsbFN0eWxlKG93bmVkID8gMHgxNjRjNTkgOiBob3ZlciAmJiBjYW5BZmZvcmQgPyAweDFhNGE1ZSA6IDB4MTEzMzQyLCAwLjk2KTtcbiAgICAgICAgY2FyZEJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICAgICAgY2FyZEJnLmxpbmVTdHlsZSgyLCBvd25lZCA/IDB4NThkNjhkIDogY2FuQWZmb3JkID8gMHhkOGE2NDggOiAweDNiNjM3NSwgMSk7XG4gICAgICAgIGNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEyKTtcbiAgICAgIH07XG4gICAgICBkcmF3Q2FyZChmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGljb25JbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAtY2FyZEggLyAyICsgKGNvbXBhY3QgPyAyNiA6IDM4KSwgdS5pY29uKTtcbiAgICAgIGNvbnN0IGljb25UYXJnZXQgPSBjb21wYWN0ID8gMzQgOiA0NjtcbiAgICAgIGNvbnN0IHNjYWxlID0gTWF0aC5taW4oaWNvblRhcmdldCAvIGljb25JbWcud2lkdGgsIGljb25UYXJnZXQgLyBpY29uSW1nLmhlaWdodCk7XG4gICAgICBpY29uSW1nLnNldFNjYWxlKHNjYWxlKTtcblxuICAgICAgY29uc3QgbmFtZVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgLWNhcmRIIC8gMiArIChjb21wYWN0ID8gNTYgOiA3OCksIHUudGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjdlYWQwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSAxNCB9LFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGRlc2NUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIGNvbXBhY3QgPyAxNCA6IDE2LCB1LmRlc2MsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2JmZTBlYScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gMTggfSxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBhY3Rpb25MYWJlbCA9IG93bmVkXG4gICAgICAgID8gJ0VRVUlQUEVEJ1xuICAgICAgICA6IGBPVVRGSVQgKCR7dS5jb3N0fSAke3UuY29zdCA9PT0gMSA/ICdUb2tlbicgOiAnVG9rZW5zJ30pYDtcbiAgICAgIGNvbnN0IGFjdGlvbkNvbG9yID0gb3duZWQgPyAnIzZlZTdiNycgOiBjYW5BZmZvcmQgPyAnI2ZmZDg3NScgOiAnIzdlYTBiMCc7XG4gICAgICBjb25zdCBhY3Rpb25UeHQgPSB0aGlzLmFkZC50ZXh0KDAsIGNhcmRIIC8gMiAtIChjb21wYWN0ID8gMTggOiAyNCksIGFjdGlvbkxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogYWN0aW9uQ29sb3IsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY2FyZFksIFtjYXJkQmcsIGljb25JbWcsIG5hbWVUeHQsIGRlc2NUeHQsIGFjdGlvblR4dF0pO1xuICAgICAgaWYgKCFvd25lZCAmJiBjYW5BZmZvcmQpIHtcbiAgICAgICAgY2FyZC5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICAgIGNhcmQuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBjYXJkLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdDYXJkKHRydWUpKTtcbiAgICAgICAgY2FyZC5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdDYXJkKGZhbHNlKSk7XG4gICAgICAgIGNhcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGF1ZGlvLnBsYXlGbGlwKCk7XG4gICAgICAgICAgY29uc3QgY3VycmVudCA9IGdldFNhdmUoKTtcbiAgICAgICAgICBpZiAoIWN1cnJlbnQudXBncmFkZXNbdS5rZXldICYmIGN1cnJlbnQudG9rZW5zID49IHUuY29zdCkge1xuICAgICAgICAgICAgc2V0U2F2ZSh7XG4gICAgICAgICAgICAgIC4uLmN1cnJlbnQsXG4gICAgICAgICAgICAgIHRva2VuczogY3VycmVudC50b2tlbnMgLSB1LmNvc3QsXG4gICAgICAgICAgICAgIHVwZ3JhZGVzOiB7IC4uLmN1cnJlbnQudXBncmFkZXMsIFt1LmtleV06IHRydWUgfSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJQYW5lbCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnJvb3QuYWRkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIG5hdmlnYXRpb24gYnV0dG9uczogUmVwbGF5IHwgTmV4dCBIYXJib3IgKG9yIEhhcmJvciBNYXApXG4gICAgY29uc3QgYnRuWSA9IHBhbmVsSCAvIDIgLSAoY29tcGFjdCA/IDMyIDogNDIpO1xuICAgIGNvbnN0IG1ha2VCdG4gPSAoXG4gICAgICBieDogbnVtYmVyLFxuICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgIGZpbGw6IG51bWJlcixcbiAgICAgIGhvdmVyRmlsbDogbnVtYmVyLFxuICAgICAgb25DbGljazogKCkgPT4gdm9pZFxuICAgICkgPT4ge1xuICAgICAgY29uc3QgYncgPSBjb21wYWN0ID8gMTY4IDogMTk2O1xuICAgICAgY29uc3QgYmggPSBjb21wYWN0ID8gNDIgOiA0ODtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZHJhdyA9IChob3Y6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgZy5jbGVhcigpO1xuICAgICAgICBnLmZpbGxTdHlsZShob3YgPyBob3ZlckZpbGwgOiBmaWxsLCAxKTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZjZkMzc5LCAxKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICAgIH07XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlNycsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoYngsIGJ0blksIFtnLCB0XSk7XG4gICAgICBjLnNldFNpemUoYncsIGJoKTtcbiAgICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3KHRydWUpKTtcbiAgICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgICBjLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIG9uQ2xpY2soKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yb290LmFkZChjKTtcbiAgICB9O1xuXG4gICAgbWFrZUJ0bigtMTEyLCAnUkVQTEFZIFNUQUdFJywgMHgxYTUxNjYsIDB4MjQ2Yjg1LCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdIYXJib3JTY2VuZScsIHsgbGV2ZWxJZDogdGhpcy5yZXN1bHQubGV2ZWxJZCB9KTtcbiAgICB9KTtcblxuICAgIGlmIChpc0ZpbmFsTGV2ZWwpIHtcbiAgICAgIG1ha2VCdG4oMTEyLCAnSEFSQk9SIE1BUCcsIDB4Yzg0MTJiLCAweGUwNTczZCwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgbWFrZUJ0bigxMTIsIGBORVhUIEhBUkJPUiBcdTIxOTJgLCAweGM4NDEyYiwgMHhlMDU3M2QsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnSGFyYm9yU2NlbmUnLCB7IGxldmVsSWQ6IHRoaXMucmVzdWx0LmxldmVsSWQgKyAxIH0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDEwO1xuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblkgKz0gZHQgKiA1O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgZ2V0U2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHNldEdsb2JhbEdhbWVTdGF0ZSB9IGZyb20gJy4uL3N0YXRlQnJpZGdlJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGZpZWxkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hZ0xlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbWFnUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYm9hdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB1aVJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzEyMzk0YScpO1xuXG4gICAgLy8gU2VhbWxlc3MgYW5pbWF0ZWQgaGFyYm9yIHdhdGVyIGJhY2tkcm9wXG4gICAgdGhpcy53YXRlclRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdoYXJib3Jfd2F0ZXInKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy53YXRlclRpbGUuc2V0VGlsZVNjYWxlKDAuNTUsIDAuNTUpO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBtYWduZXRpYyBmaWVsZCBsaW5lcyAmIGRlbW8gcHJvcHMgYmVoaW5kIHRpdGxlXG4gICAgdGhpcy5maWVsZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm1hZ0xlZnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyX21hZ25ldCcpLnNldFNjYWxlKDAuMzYpO1xuICAgIHRoaXMubWFnUmlnaHQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFyX21hZ25ldCcpLnNldFNjYWxlKDAuMzYpO1xuICAgIHRoaXMuYm9hdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGdldFNhdmUoKS51cGdyYWRlcy5hbGxveUh1bGwgPyAndHVnYm9hdF9hbGxveScgOiAndHVnYm9hdCcpLnNldFNjYWxlKDAuMzQpO1xuXG4gICAgLy8gVUkgQ29udGFpbmVyIGNlbnRlcmVkIGluIHZpZXdwb3J0XG4gICAgdGhpcy51aVJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idWlsZFVJKCk7XG5cbiAgICB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9ICgpID0+IHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHN0YXJ0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgxKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgxKSk7XG5cbiAgICBzZXRHbG9iYWxHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgbGV2ZWxJZDogMSxcbiAgICAgIGxldmVsTmFtZTogTEVWRUxTWzBdLm5hbWUsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgZnVlbDogMTAwLFxuICAgICAgbWF4RnVlbDogMTAwLFxuICAgICAgZWxhcHNlZFNlYzogMCxcbiAgICAgIGZvZ0FscGhhOiAwLFxuICAgICAgYWxsb3lIdWxsOiBnZXRTYXZlKCkudXBncmFkZXMuYWxsb3lIdWxsLFxuICAgICAgcGxheWVyOiB7IHg6IHdpZHRoIC8gMiwgeTogaGVpZ2h0IC8gMiwgdng6IDAsIHZ5OiAwLCBhbmdsZTogMCwgdmF1bHRpbmc6IGZhbHNlIH0sXG4gICAgICBtYWduZXRDb3VudDogMixcbiAgICAgIGFjdGl2ZUJyaWRnZXM6IDEsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aVJvb3QucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gU3VidGxlIGRhcmstbmF2eSBuYXV0aWNhbCB2aWduZXR0ZSBwbGF0ZSBiZWhpbmQgdGl0bGUgdGV4dCBmb3IgY3Jpc3AgY29udHJhc3RcbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA1NDAgOiA2MjApO1xuICAgIGNvbnN0IHBsYXRlSCA9IGNvbXBhY3QgPyAyOTAgOiAzNzA7XG5cbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4MGIyNDMwLCAwLjg0KTtcbiAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIC1wbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgMjApO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgzLCAweGQ4YTY0OCwgMC45NSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIC1wbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgMjApO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgxLCAweGY2ZGY5YiwgMC40NSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIgKyA3LCAtcGxhdGVIIC8gMiArIDcsIHBsYXRlVyAtIDE0LCBwbGF0ZUggLSAxNCwgMTQpO1xuICAgIHRoaXMudWlSb290LmFkZChwbGF0ZSk7XG5cbiAgICAvLyBDb21wYXNzIGVtYmxlbSBpY29uIHNlYXRlZCBjbGVhbmx5IG9uIHRoZSB0b3AgYm9yZGVyIG9mIHRoZSBwbGFxdWVcbiAgICBjb25zdCBjb21wYXNzSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIC1wbGF0ZUggLyAyLCAnY29tcGFzc19iYXNlJylcbiAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4yIDogMC4yNik7XG4gICAgdGhpcy51aVJvb3QuYWRkKGNvbXBhc3NJY29uKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAtcGxhdGVIIC8gMiArIChjb21wYWN0ID8gNjggOiA5MiksICdNQUdORVRJQyBIQVJCT1JcXG5OQVZJR0FUT1InLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI4cHgnIDogJzQycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmN2VhZDAnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgbGluZVNwYWNpbmc6IGNvbXBhY3QgPyAyIDogNCxcbiAgICAgIHN0cm9rZTogJyMwODFiMjQnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZCh0aXRsZSk7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBjb25zdCBzdWJ0aXRsZVN0ciA9IGlzVG91Y2hcbiAgICAgID8gJ0RyYWcgb3IgdGFwIGJhciBtYWduZXRzIHRvIGd1aWRlIHlvdXIgdHVnYm9hdCB0aHJvdWdoIHRoZSBtaXN0eSBoYXJib3InXG4gICAgICA6ICdSb3RhdGUgJiBmbGlwIGJhciBtYWduZXRzIHRvIHN0ZWVyIHlvdXIgbWFnbmV0aXplZCB0dWdib2F0IHRvIHRoZSBsaWdodGhvdXNlJztcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCAtcGxhdGVIIC8gMiArIChjb21wYWN0ID8gMTI4IDogMTY4KSwgc3VidGl0bGVTdHIsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgIGNvbG9yOiAnI2JmZTBlYScsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB3b3JkV3JhcDogeyB3aWR0aDogcGxhdGVXIC0gNDggfSxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQoc3VidGl0bGUpO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBCdXR0b24gKFNFVCBTQUlMKVxuICAgIGNvbnN0IGJ0blkgPSBjb21wYWN0ID8gMjQgOiAzNjtcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIwMCA6IDIzMDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ4IDogNTY7XG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkJnLmNsZWFyKCk7XG4gICAgICBidG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweGUwNTczZCA6IDB4Yzg0MTJiLCAxKTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICAgICAgYnRuQmcubGluZVN0eWxlKDMsIDB4ZjZkMzc5LCAxKTtcbiAgICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlKTtcblxuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTRVQgU0FJTCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjhlNycsXG4gICAgICBzdHJva2U6ICcjNTkxNjBjJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIGJ0blksIFtidG5CZywgYnRuVGV4dF0pO1xuICAgIHN0YXJ0QnRuLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgc3RhcnRCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdCdG4odHJ1ZSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhd0J0bihmYWxzZSkpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydEdhbWUoMSk7XG4gICAgfSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHN0YXJ0QnRuKTtcblxuICAgIC8vIFN0YWdlIFNlbGVjdCBQaWxscyAoNCBoYXJib3JzLCBzaG93aW5nIGVhcm5lZCBCcm9uemUvU2lsdmVyL0dvbGQgZW1ibGVtcylcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHBpbGxZID0gY29tcGFjdCA/IDkyIDogMTIyO1xuICAgIGNvbnN0IHBpbGxXID0gY29tcGFjdCA/IDExNiA6IDEzMjtcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAzOCA6IDQ0O1xuICAgIGNvbnN0IGdhcCA9IDEwO1xuICAgIGNvbnN0IHRvdGFsVyA9IExFVkVMUy5sZW5ndGggKiBwaWxsVyArIChMRVZFTFMubGVuZ3RoIC0gMSkgKiBnYXA7XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gbHZsLmlkIDw9IHNhdmUudW5sb2NrZWRMZXZlbDtcbiAgICAgIGNvbnN0IGVtYmxlbSA9IHNhdmUuYmVzdEVtYmxlbXNbbHZsLmlkXSB8fCAnbm9uZSc7XG4gICAgICBjb25zdCBweCA9IC10b3RhbFcgLyAyICsgcGlsbFcgLyAyICsgaWR4ICogKHBpbGxXICsgZ2FwKTtcblxuICAgICAgY29uc3QgcGlsbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGZpbGxDb2wgPSB1bmxvY2tlZCA/IDB4MTY0NDU3IDogMHgwZTJhMzY7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPVxuICAgICAgICBlbWJsZW0gPT09ICdnb2xkJ1xuICAgICAgICAgID8gMHhmN2M5NDhcbiAgICAgICAgICA6IGVtYmxlbSA9PT0gJ3NpbHZlcidcbiAgICAgICAgICA/IDB4Y2JkNWUxXG4gICAgICAgICAgOiBlbWJsZW0gPT09ICdicm9uemUnXG4gICAgICAgICAgPyAweGQ2ODQ0YlxuICAgICAgICAgIDogdW5sb2NrZWRcbiAgICAgICAgICA/IDB4NmVhOGJjXG4gICAgICAgICAgOiAweDMyNTU2NjtcblxuICAgICAgY29uc3QgZHJhd1BpbGwgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgICAgcGlsbEJnLmNsZWFyKCk7XG4gICAgICAgIHBpbGxCZy5maWxsU3R5bGUoaG92ZXIgJiYgdW5sb2NrZWQgPyAweDIwNWQ3NSA6IGZpbGxDb2wsIDAuOTUpO1xuICAgICAgICBwaWxsQmcuZmlsbFJvdW5kZWRSZWN0KC1waWxsVyAvIDIsIC1waWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOSk7XG4gICAgICAgIHBpbGxCZy5saW5lU3R5bGUoMiwgYm9yZGVyQ29sLCB1bmxvY2tlZCA/IDEgOiAwLjQ1KTtcbiAgICAgICAgcGlsbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1waWxsVyAvIDIsIC1waWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOSk7XG4gICAgICB9O1xuICAgICAgZHJhd1BpbGwoZmFsc2UpO1xuXG4gICAgICBjb25zdCBiYWRnZSA9XG4gICAgICAgIGVtYmxlbSA9PT0gJ2dvbGQnXG4gICAgICAgICAgPyAnXHUyNjA1ICdcbiAgICAgICAgICA6IGVtYmxlbSA9PT0gJ3NpbHZlcidcbiAgICAgICAgICA/ICdcdTI3MjYgJ1xuICAgICAgICAgIDogZW1ibGVtID09PSAnYnJvbnplJ1xuICAgICAgICAgID8gJ1x1MjVDRiAnXG4gICAgICAgICAgOiB1bmxvY2tlZFxuICAgICAgICAgID8gJydcbiAgICAgICAgICA6ICdcdUQ4M0RcdUREMTIgJztcblxuICAgICAgY29uc3Qgc2hvcnROYW1lID0gbHZsLmlkID09PSAxID8gJ0NhbG0gQ292ZScgOiBsdmwuaWQgPT09IDIgPyAnUmlwdGlkZScgOiBsdmwuaWQgPT09IDMgPyAnRm9nIFNob2FscycgOiAnR3JhbmQgU3RyYWl0JztcbiAgICAgIGNvbnN0IHBpbGxUeHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGAke2JhZGdlfSR7bHZsLmlkfS4gJHtzaG9ydE5hbWV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6IHVubG9ja2VkID8gJyNlYWY0ZjgnIDogJyM3MTk1YTMnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZC5jb250YWluZXIocHgsIHBpbGxZLCBbcGlsbEJnLCBwaWxsVHh0XSk7XG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgcGlsbC5zZXRTaXplKHBpbGxXLCBwaWxsSCk7XG4gICAgICAgIHBpbGwuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBwaWxsLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdQaWxsKHRydWUpKTtcbiAgICAgICAgcGlsbC5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdQaWxsKGZhbHNlKSk7XG4gICAgICAgIHBpbGwub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGF1ZGlvLnVubG9ja0FuZFBsYXlCZ20oKTtcbiAgICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZShsdmwuaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudWlSb290LmFkZChwaWxsKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLndhdGVyVGlsZS5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMudWlSb290LnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMik7XG5cbiAgICBjb25zdCBzcHJlYWQgPSBNYXRoLm1pbih3aWR0aCAqIDAuMzgsIDQzMCk7XG4gICAgdGhpcy5tYWdMZWZ0LnNldFBvc2l0aW9uKHdpZHRoIC8gMiAtIHNwcmVhZCwgaGVpZ2h0ICogMC41KTtcbiAgICB0aGlzLm1hZ1JpZ2h0LnNldFBvc2l0aW9uKHdpZHRoIC8gMiArIHNwcmVhZCwgaGVpZ2h0ICogMC41KTtcbiAgICB0aGlzLmJ1aWxkVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKGxldmVsSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgYXVkaW8udW5sb2NrQW5kUGxheUJnbSgpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0hhcmJvclNjZW5lJywgeyBsZXZlbElkIH0pO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHNjcm9sbGluZyBoYXJib3Igd2F0ZXJcbiAgICB0aGlzLndhdGVyVGlsZS50aWxlUG9zaXRpb25YICs9IGR0ICogMTQ7XG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWSArPSBkdCAqIDc7XG5cbiAgICAvLyBHZW50bHkgc3dheSBiYWNrZ3JvdW5kIG1hZ25ldHMgJiB0dWdib2F0XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIHRoaXMubWFnTGVmdC5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOCkgKiAwLjI1O1xuICAgIHRoaXMubWFnUmlnaHQucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjggKyAxLjIpICogMC4yNTtcblxuICAgIGNvbnN0IGJvYXRYID0gd2lkdGggLyAyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45KSAqIE1hdGgubWluKDI2MCwgd2lkdGggKiAwLjI0KTtcbiAgICBjb25zdCBib2F0WSA9IGhlaWdodCAqIDAuMTMgKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxLjQpICogMTA7XG4gICAgdGhpcy5ib2F0LnNldFBvc2l0aW9uKGJvYXRYLCBib2F0WSk7XG4gICAgdGhpcy5ib2F0LnJvdGF0aW9uID0gTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMC45KSA+IDAgPyAwLjA4ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMikgOiBNYXRoLlBJO1xuXG4gICAgLy8gRHJhdyBkZWNvcmF0aXZlIGRpcG9sZSBmaWVsZCBhcmNzIGFyb3VuZCB0aGUgdHdvIHRpdGxlIG1hZ25ldHNcbiAgICB0aGlzLmZpZWxkR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5kcmF3RGVtb0FyY3ModGhpcy5tYWdMZWZ0LngsIHRoaXMubWFnTGVmdC55LCB0aGlzLm1hZ0xlZnQucm90YXRpb24pO1xuICAgIHRoaXMuZHJhd0RlbW9BcmNzKHRoaXMubWFnUmlnaHQueCwgdGhpcy5tYWdSaWdodC55LCB0aGlzLm1hZ1JpZ2h0LnJvdGF0aW9uKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RlbW9BcmNzKG14OiBudW1iZXIsIG15OiBudW1iZXIsIGFuZ2xlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByaW5ncyA9IFs1NiwgODYsIDExOF07XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYW5nbGUpO1xuICAgIGNvbnN0IHNpbiA9IE1hdGguc2luKGFuZ2xlKTtcbiAgICB0aGlzLmZpZWxkR2Z4LmxpbmVTdHlsZSgyLCAweGYyZTNiZSwgMC4yMik7XG4gICAgZm9yIChjb25zdCByIG9mIHJpbmdzKSB7XG4gICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWy0xLCAxXSkge1xuICAgICAgICBjb25zdCBzdGVwcyA9IDE2O1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpICs9IDIpIHtcbiAgICAgICAgICBjb25zdCB0MCA9IChpIC8gc3RlcHMpICogTWF0aC5QSTtcbiAgICAgICAgICBjb25zdCB0MSA9ICgoaSArIDEpIC8gc3RlcHMpICogTWF0aC5QSTtcbiAgICAgICAgICBjb25zdCBseDAgPSBNYXRoLmNvcyh0MCkgKiByO1xuICAgICAgICAgIGNvbnN0IGx5MCA9IE1hdGguc2luKHQwKSAqIHIgKiAwLjY1ICogc2lkZTtcbiAgICAgICAgICBjb25zdCBseDEgPSBNYXRoLmNvcyh0MSkgKiByO1xuICAgICAgICAgIGNvbnN0IGx5MSA9IE1hdGguc2luKHQxKSAqIHIgKiAwLjY1ICogc2lkZTtcbiAgICAgICAgICB0aGlzLmZpZWxkR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICAgICAgbXggKyBseDAgKiBjb3MgLSBseTAgKiBzaW4sXG4gICAgICAgICAgICBteSArIGx4MCAqIHNpbiArIGx5MCAqIGNvcyxcbiAgICAgICAgICAgIG14ICsgbHgxICogY29zIC0gbHkxICogc2luLFxuICAgICAgICAgICAgbXkgKyBseDEgKiBzaW4gKyBseTEgKiBjb3NcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VuQixNQUFNLFdBQVc7QUFFVixNQUFNLGVBQXlCO0FBQUEsSUFDcEMsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsUUFBUTtBQUFBLElBQ1IsVUFBVTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsZ0JBQWdCO0FBQUEsTUFDaEIsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLGFBQWEsQ0FBQztBQUFBLElBQ2QsWUFBWSxDQUFDO0FBQUEsSUFDYixPQUFPO0FBQUEsRUFDVDtBQUVBLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUU1QyxXQUFTLGFBQWEsS0FBc0I7QUFDMUMsUUFBSTtBQUNGLFlBQU0sTUFBTSxPQUFPLGNBQWMsUUFBUSxHQUFHO0FBQzVDLFVBQUksSUFBSyxRQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDaEMsUUFBUTtBQUFBLElBRVI7QUFDQSxVQUFNLE1BQU0sWUFBWSxJQUFJLEdBQUc7QUFDL0IsUUFBSSxLQUFLO0FBQ1AsVUFBSTtBQUNGLGVBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxNQUN2QixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLGNBQWMsS0FBYSxPQUFzQjtBQUN4RCxVQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsZ0JBQVksSUFBSSxLQUFLLFVBQVU7QUFDL0IsUUFBSTtBQUNGLGFBQU8sY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLElBQzlDLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQUVBLFdBQVMsWUFBWSxLQUF3QjtBQUMzQyxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNuQyxhQUFPLGdCQUFnQixZQUFZO0FBQUEsSUFDckM7QUFDQSxVQUFNLE1BQU07QUFDWixVQUFNLGNBQWUsSUFBSSxZQUFZLE9BQU8sSUFBSSxhQUFhLFdBQ3pELElBQUksV0FDSixDQUFDO0FBRUwsVUFBTSxjQUEwQyxDQUFDO0FBQ2pELFFBQUksSUFBSSxlQUFlLE9BQU8sSUFBSSxnQkFBZ0IsVUFBVTtBQUMxRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUFJLFdBQXNDLEdBQUc7QUFDL0UsY0FBTSxLQUFLLE9BQU8sQ0FBQztBQUNuQixZQUFJLE9BQU8sU0FBUyxFQUFFLE1BQU0sTUFBTSxZQUFZLE1BQU0sWUFBWSxNQUFNLFVBQVUsTUFBTSxTQUFTO0FBQzdGLHNCQUFZLEVBQUUsSUFBSTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLGFBQXFDLENBQUM7QUFDNUMsUUFBSSxJQUFJLGNBQWMsT0FBTyxJQUFJLGVBQWUsVUFBVTtBQUN4RCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUFJLFVBQXFDLEdBQUc7QUFDOUUsY0FBTSxLQUFLLE9BQU8sQ0FBQztBQUNuQixZQUFJLE9BQU8sU0FBUyxFQUFFLEtBQUssT0FBTyxNQUFNLFlBQVksT0FBTyxTQUFTLENBQUMsR0FBRztBQUN0RSxxQkFBVyxFQUFFLElBQUk7QUFBQSxRQUNuQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsV0FBTztBQUFBLE1BQ0wsZUFBZTtBQUFBLE1BQ2YsZUFDRSxPQUFPLElBQUksa0JBQWtCLFlBQVksT0FBTyxTQUFTLElBQUksYUFBYSxJQUN0RSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sSUFBSSxhQUFhLENBQUMsQ0FBQyxJQUN0RCxhQUFhO0FBQUEsTUFDbkIsUUFDRSxPQUFPLElBQUksV0FBVyxZQUFZLE9BQU8sU0FBUyxJQUFJLE1BQU0sSUFDeEQsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLElBQUksTUFBTSxDQUFDLElBQ2xDLGFBQWE7QUFBQSxNQUNuQixVQUFVO0FBQUEsUUFDUixXQUFXLFFBQVEsWUFBWSxTQUFTO0FBQUEsUUFDeEMsZ0JBQWdCLFFBQVEsWUFBWSxjQUFjO0FBQUEsUUFDbEQsYUFBYSxRQUFRLFlBQVksV0FBVztBQUFBLE1BQzlDO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLE9BQU8sUUFBUSxJQUFJLEtBQUs7QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLGFBQXVCLGdCQUFnQixZQUFZO0FBRWhELFdBQVMsVUFBb0I7QUFDbEMsV0FBTztBQUFBLEVBQ1Q7QUFFTyxXQUFTLFFBQVEsTUFBc0I7QUFDNUMsaUJBQWE7QUFDYixVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUyxLQUFLO0FBQ2hCLGNBQVEsSUFBSSxVQUFVLFVBQVUsRUFBRSxNQUFNLE1BQU07QUFDNUMsc0JBQWMsVUFBVSxVQUFVO0FBQUEsTUFDcEMsQ0FBQztBQUFBLElBQ0gsT0FBTztBQUNMLG9CQUFjLFVBQVUsVUFBVTtBQUFBLElBQ3BDO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixtQkFBc0M7QUFDMUQsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU0sUUFBUSxLQUFLO0FBQUEsVUFDaEMsUUFBUSxJQUFJLFVBQVUsSUFBSTtBQUFBLFVBQzFCLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxxQkFBYSxZQUFZLFVBQVUsYUFBYSxRQUFRLENBQUM7QUFDekQsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLHFCQUFhLFlBQVksYUFBYSxRQUFRLENBQUM7QUFDL0MsZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQ0EsaUJBQWEsWUFBWSxhQUFhLFFBQVEsQ0FBQztBQUMvQyxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsaUJBQWlCLGFBQXlDO0FBQ3hFLFVBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsUUFBSSxTQUFTLFlBQVk7QUFDdkIsYUFBTyxRQUFRO0FBQUEsUUFDYixPQUFPLEVBQUUsQ0FBQyxRQUFRLEdBQUcsWUFBWSxFQUFFO0FBQUEsUUFDbkMsRUFBRSxZQUFZLEtBQU07QUFBQSxNQUN0QjtBQUFBLElBQ0Y7QUFDQSxXQUFPLE1BQU07QUFBQSxJQUFDO0FBQUEsRUFDaEI7QUFFTyxXQUFTLFdBQVcsTUFBMEI7QUFDbkQsWUFBUSxNQUFNO0FBQUEsTUFDWixLQUFLO0FBQVEsZUFBTztBQUFBLE1BQ3BCLEtBQUs7QUFBVSxlQUFPO0FBQUEsTUFDdEIsS0FBSztBQUFVLGVBQU87QUFBQSxNQUN0QjtBQUFTLGVBQU87QUFBQSxJQUNsQjtBQUFBLEVBQ0Y7OztBQ3RKQSxNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDWixXQUFpRDtBQUFBLElBQ2pELE1BQXFDO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBQ1gsZ0JBQWdCO0FBQUEsSUFDaEIsaUJBQWlCO0FBQUEsSUFDakIsZUFBZTtBQUFBLElBRXZCLEtBQUssVUFBK0M7QUFDbEQsV0FBSyxXQUFXO0FBQ2hCLFdBQUssUUFBUSxRQUFRLEVBQUU7QUFDdkIsV0FBSyxTQUFTLE9BQU8sS0FBSztBQUFBLElBQzVCO0FBQUEsSUFFQSxtQkFBeUI7QUFDdkIsVUFBSSxDQUFDLEtBQUssU0FBVTtBQUNwQixXQUFLLFdBQVc7QUFDaEIsWUFBTSxNQUFPLEtBQUssU0FBbUQ7QUFDckUsVUFBSSxPQUFPLElBQUksVUFBVSxhQUFhO0FBQ3BDLFlBQUksT0FBTyxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQzdCO0FBQ0EsVUFBSSxDQUFDLEtBQUssT0FBTyxLQUFLLFNBQVMsS0FBSyxNQUFNLE1BQU0sT0FBTyxZQUFZLEdBQUc7QUFDcEUsYUFBSyxNQUFNLEtBQUssU0FBUyxJQUFJLGNBQWM7QUFBQSxVQUN6QyxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsUUFDVixDQUFDO0FBQUEsTUFDSDtBQUNBLFVBQUksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLGFBQWEsQ0FBQyxLQUFLLE9BQU87QUFDbEQsWUFBSTtBQUNGLGVBQUssSUFBSSxLQUFLO0FBQUEsUUFDaEIsUUFBUTtBQUFBLFFBRVI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsVUFBbUI7QUFDakIsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRUEsYUFBc0I7QUFDcEIsV0FBSyxRQUFRLENBQUMsS0FBSztBQUNuQixVQUFJLEtBQUssVUFBVTtBQUNqQixhQUFLLFNBQVMsT0FBTyxLQUFLO0FBQUEsTUFDNUI7QUFDQSxVQUFJLENBQUMsS0FBSyxTQUFTLEtBQUssVUFBVTtBQUNoQyxhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCO0FBQ0EsWUFBTSxPQUFPLFFBQVE7QUFDckIsY0FBUSxFQUFFLEdBQUcsTUFBTSxPQUFPLEtBQUssTUFBTSxDQUFDO0FBQ3RDLGFBQU8sS0FBSztBQUFBLElBQ2Q7QUFBQSxJQUVBLFFBQVEsS0FBYSxTQUFTLE1BQU0sT0FBTyxHQUFTO0FBQ2xELFVBQUksQ0FBQyxLQUFLLFlBQVksS0FBSyxTQUFTLENBQUMsS0FBSyxTQUFVO0FBQ3BELFVBQUksQ0FBQyxLQUFLLFNBQVMsS0FBSyxNQUFNLE1BQU0sT0FBTyxHQUFHLEVBQUc7QUFDakQsVUFBSTtBQUNGLGFBQUssU0FBUyxLQUFLLEtBQUssRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLE1BQzFDLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRUEsYUFBbUI7QUFDakIsWUFBTSxNQUFNLFlBQVksSUFBSTtBQUM1QixVQUFJLE1BQU0sS0FBSyxpQkFBaUIsR0FBSTtBQUNwQyxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFFBQVEsaUJBQWlCLEtBQUssT0FBTyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQUEsSUFDaEU7QUFBQSxJQUVBLFdBQWlCO0FBQ2YsV0FBSyxRQUFRLGVBQWUsTUFBTSxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUk7QUFBQSxJQUMvRDtBQUFBLElBRUEsWUFBa0I7QUFDaEIsWUFBTSxNQUFNLFlBQVksSUFBSTtBQUM1QixVQUFJLE1BQU0sS0FBSyxnQkFBZ0IsSUFBSztBQUNwQyxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFFBQVEsZUFBZSxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksSUFBSTtBQUFBLElBQzlEO0FBQUEsSUFFQSxXQUFpQjtBQUNmLFdBQUssUUFBUSxlQUFlLE1BQU0sQ0FBRztBQUFBLElBQ3ZDO0FBQUEsSUFFQSxhQUFtQjtBQUNqQixXQUFLLFFBQVEsaUJBQWlCLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBQUEsSUFDaEU7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssUUFBUSxlQUFlLEtBQUssT0FBTyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQUEsSUFDOUQ7QUFBQSxJQUVBLFdBQWlCO0FBQ2YsWUFBTSxNQUFNLFlBQVksSUFBSTtBQUM1QixVQUFJLE1BQU0sS0FBSyxlQUFlLEtBQU07QUFDcEMsV0FBSyxlQUFlO0FBQ3BCLFdBQUssUUFBUSxlQUFlLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBQUEsSUFDOUQ7QUFBQSxJQUVBLGNBQW9CO0FBQ2xCLFdBQUssUUFBUSxtQkFBbUIsTUFBTSxDQUFHO0FBQUEsSUFDM0M7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssUUFBUSxZQUFZLE1BQU0sQ0FBRztBQUFBLElBQ3BDO0FBQUEsRUFDRjtBQUVPLE1BQU0sUUFBUSxJQUFJLGdCQUFnQjs7O0FGN0dsQyxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sV0FBVztBQUFBLElBQ25CO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBQy9CLFdBQUssUUFBUSxLQUFLLG1CQUFtQixTQUFTO0FBRTlDLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxRQUFRLEdBQUc7QUFDdEMsWUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLFFBQVEsR0FBRyxTQUFTLEdBQUcsTUFBTSxJQUFJLE9BQVEsRUFBRSxlQUFlLEdBQUcsUUFBUTtBQUN0RyxZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsUUFBUSxJQUFJLE9BQU8sSUFBSSxHQUFHLFNBQVMsR0FBRyxHQUFHLElBQUksUUFBUSxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBRTFHLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxNQUFjO0FBQ3RDLGdCQUFRLFFBQVEsS0FBSyxJQUFJLElBQUksT0FBTyxLQUFLLENBQUM7QUFBQSxNQUM1QyxDQUFDO0FBQ0QsV0FBSyxLQUFLLEtBQUssWUFBWSxNQUFNO0FBQy9CLGNBQU0sUUFBUTtBQUNkLGdCQUFRLFFBQVE7QUFBQSxNQUNsQixDQUFDO0FBR0QsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLHFDQUFxQztBQUNyRSxXQUFLLEtBQUssTUFBTSxXQUFXLDRCQUE0QjtBQUN2RCxXQUFLLEtBQUssTUFBTSxpQkFBaUIsa0NBQWtDO0FBQ25FLFdBQUssS0FBSyxNQUFNLGNBQWMsK0JBQStCO0FBQzdELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSxtQkFBbUIsb0NBQW9DO0FBQ3ZFLFdBQUssS0FBSyxNQUFNLG1CQUFtQixvQ0FBb0M7QUFDdkUsV0FBSyxLQUFLLE1BQU0sZ0JBQWdCLGlDQUFpQztBQUNqRSxXQUFLLEtBQUssTUFBTSxVQUFVLDJCQUEyQjtBQUdyRCxXQUFLLEtBQUssTUFBTSxjQUFjLDZCQUE2QjtBQUMzRCxXQUFLLEtBQUssTUFBTSxpQkFBaUIsZ0NBQWdDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLGVBQWUsOEJBQThCO0FBQzdELFdBQUssS0FBSyxNQUFNLGVBQWUsOEJBQThCO0FBQzdELFdBQUssS0FBSyxNQUFNLGVBQWUsOEJBQThCO0FBQzdELFdBQUssS0FBSyxNQUFNLGlCQUFpQixnQ0FBZ0M7QUFDakUsV0FBSyxLQUFLLE1BQU0sZUFBZSw4QkFBOEI7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZUFBZSw4QkFBOEI7QUFDN0QsV0FBSyxLQUFLLE1BQU0sbUJBQW1CLGtDQUFrQztBQUNyRSxXQUFLLEtBQUssTUFBTSxZQUFZLDJCQUEyQjtBQUFBLElBQ3pEO0FBQUEsSUFFQSxNQUFNLFNBQXdCO0FBRTVCLFlBQU0sYUFDSixPQUFPLGFBQWEsZUFBZSxTQUFTLE9BQU8sUUFDL0MsUUFBUSxLQUFLO0FBQUEsUUFDWCxTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBYyxDQUFDLE1BQU0sV0FBVyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQzdDLENBQUMsSUFDRCxRQUFRLFFBQVE7QUFFdEIsWUFBTSxRQUFRLElBQUksQ0FBQyxZQUFZLGlCQUFpQixDQUFDLENBQUM7QUFDbEQsWUFBTSxLQUFLLEtBQUssS0FBSztBQUNyQixXQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsSUFDL0I7QUFBQSxFQUNGOzs7QUdqRUEsTUFBQUMsaUJBQW1COzs7QUNFWixNQUFNLGNBQWM7QUFDcEIsTUFBTSxlQUFlO0FBRXJCLE1BQU0sU0FBd0I7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLElBS25DO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ3hCLE1BQU0sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsTUFDeEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBO0FBQUEsUUFFTCxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxNQUFNLEdBQUcsR0FBRztBQUFBLFFBQzdCLEVBQUUsR0FBRyxHQUFHLEdBQUcsS0FBSyxHQUFHLE1BQU0sR0FBRyxHQUFHO0FBQUEsUUFDL0IsRUFBRSxHQUFHLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUM3QixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBO0FBQUEsUUFFaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUMvQixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2xDO0FBQUEsTUFDQSxTQUFTO0FBQUE7QUFBQSxRQUVQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxPQUFPLEtBQUs7QUFBQTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQTtBQUFBLFFBRUE7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILE9BQU87QUFBQSxVQUNQLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUE7QUFBQSxRQUVBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxPQUFPLEtBQUssS0FBSztBQUFBLFVBQ2pCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsT0FBTyxDQUFDLEtBQUssS0FBSztBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUFBO0FBQUEsUUFFTixFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sV0FBVyxNQUFNLEdBQUc7QUFBQSxRQUN6RCxFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sWUFBWSxNQUFNLElBQUksa0JBQWtCLEtBQUs7QUFBQSxNQUNwRjtBQUFBLE1BQ0EsU0FBUztBQUFBO0FBQUEsUUFFUCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssR0FBRyxRQUFRLEtBQUssVUFBVSxJQUFJO0FBQUEsTUFDbkU7QUFBQSxNQUNBLFdBQVcsQ0FBQztBQUFBLE1BQ1osV0FBVztBQUFBLFFBQ1QsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxTQUFTLEtBQUs7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsTUFBTTtBQUFBLFVBQ04sVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFLQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsT0FBTyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUN4QixNQUFNLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLE1BQ3hCLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxRQUNMLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sR0FBRyxHQUFHO0FBQUEsUUFDN0IsRUFBRSxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsTUFBTSxHQUFHLEdBQUc7QUFBQSxRQUMvQixFQUFFLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLFFBQzdCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUE7QUFBQSxRQUVoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLFFBQ2hDLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsTUFDbEM7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssTUFBTSxVQUFVLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDaEYsRUFBRSxJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLE1BQU0sVUFBVSxNQUFNLFFBQVEsSUFBSTtBQUFBLFFBQ3ZFLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFBQSxRQUN0RSxFQUFFLElBQUksUUFBUSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sS0FBSyxLQUFLLEtBQUssVUFBVSxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQy9FLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxDQUFDLEtBQUssS0FBSyxLQUFLLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFBQSxNQUNuRjtBQUFBLE1BQ0EsUUFBUTtBQUFBO0FBQUEsUUFFTixFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sWUFBWSxNQUFNLElBQUksa0JBQWtCLEtBQUs7QUFBQSxRQUNsRixFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sWUFBWSxNQUFNLElBQUksa0JBQWtCLEtBQUs7QUFBQTtBQUFBLFFBRWxGLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxXQUFXLE1BQU0sR0FBRztBQUFBLFFBQ3pELEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxXQUFXLE1BQU0sR0FBRztBQUFBLE1BQzNEO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxNQUFNLFFBQVEsS0FBSyxVQUFVLElBQUk7QUFBQSxNQUM1RDtBQUFBLE1BQ0EsV0FBVztBQUFBO0FBQUEsUUFFVCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJLEdBQUcsSUFBSSxHQUFHO0FBQUE7QUFBQSxRQUVoRCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxHQUFHO0FBQUEsTUFDcEQ7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQUEsUUFDaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUtBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixPQUFPLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ3hCLE1BQU0sRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJO0FBQUEsTUFDeEIsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsYUFBYTtBQUFBLE1BQ2IsZUFBZTtBQUFBLE1BQ2YsUUFBUTtBQUFBLE1BQ1IsZ0JBQWdCO0FBQUEsTUFDaEIsZ0JBQWdCO0FBQUEsTUFDaEIsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxHQUFHLEdBQUc7QUFBQSxRQUM3QixFQUFFLEdBQUcsR0FBRyxHQUFHLEtBQUssR0FBRyxNQUFNLEdBQUcsR0FBRztBQUFBLFFBQy9CLEVBQUUsR0FBRyxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDN0IsRUFBRSxHQUFHLE1BQU0sR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQTtBQUFBLFFBRWhDLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDL0IsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUCxFQUFFLElBQUksUUFBUSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sS0FBSyxVQUFVLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDckUsRUFBRSxJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLENBQUMsS0FBSyxLQUFLLEtBQUssVUFBVSxNQUFNLFFBQVEsSUFBSTtBQUFBLFFBQ2pGLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFBQSxRQUN0RSxFQUFFLElBQUksUUFBUSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sS0FBSyxLQUFLLE1BQU0sVUFBVSxNQUFNLFFBQVEsSUFBSTtBQUFBLFFBQ2pGLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxNQUFNLFVBQVUsS0FBSyxRQUFRLElBQUk7QUFBQSxRQUN0RSxFQUFFLElBQUksUUFBUSxHQUFHLE1BQU0sR0FBRyxLQUFLLE9BQU8sQ0FBQyxLQUFLLEtBQUssS0FBSyxVQUFVLE1BQU0sUUFBUSxJQUFJO0FBQUEsTUFDcEY7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxZQUFZLE1BQU0sSUFBSSxrQkFBa0IsS0FBSztBQUFBLFFBQ2xGLEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxXQUFXLE1BQU0sR0FBRztBQUFBLFFBQ3pELEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxZQUFZLE1BQU0sSUFBSSxrQkFBa0IsS0FBSztBQUFBLE1BQ3BGO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxHQUFHLFFBQVEsS0FBSyxVQUFVLElBQUk7QUFBQSxRQUN2RCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssR0FBRyxRQUFRLEtBQUssVUFBVSxJQUFJO0FBQUEsTUFDbkU7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUc7QUFBQSxRQUNsRCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJLElBQUksSUFBSSxHQUFHO0FBQUEsTUFDbkQ7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLO0FBQUEsUUFDaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsTUFDbkI7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxHQUFHO0FBQUEsVUFDSCxHQUFHO0FBQUEsVUFDSCxNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFLQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsT0FBTyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxNQUN4QixNQUFNLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSTtBQUFBLE1BQ3hCLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLGFBQWE7QUFBQSxNQUNiLGVBQWU7QUFBQSxNQUNmLFFBQVE7QUFBQSxNQUNSLGdCQUFnQjtBQUFBLE1BQ2hCLGdCQUFnQjtBQUFBLE1BQ2hCLE9BQU87QUFBQSxRQUNMLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLE1BQU0sR0FBRyxHQUFHO0FBQUEsUUFDN0IsRUFBRSxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsTUFBTSxHQUFHLEdBQUc7QUFBQSxRQUMvQixFQUFFLEdBQUcsR0FBRyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLFFBQzdCLEVBQUUsR0FBRyxNQUFNLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUNoQyxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSTtBQUFBLFFBQy9CLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDaEMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsRUFBRSxJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLEtBQUssS0FBSyxLQUFLLFVBQVUsTUFBTSxRQUFRLElBQUk7QUFBQSxRQUNoRixFQUFFLElBQUksUUFBUSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sS0FBSyxVQUFVLE1BQU0sUUFBUSxJQUFJO0FBQUEsUUFDdEUsRUFBRSxJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLE9BQU8sVUFBVSxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQ3ZFLEVBQUUsSUFBSSxRQUFRLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssS0FBSyxVQUFVLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDL0UsRUFBRSxJQUFJLFFBQVEsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLE1BQU0sVUFBVSxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQ3RFLEVBQUUsSUFBSSxRQUFRLEdBQUcsTUFBTSxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssS0FBSyxVQUFVLE1BQU0sUUFBUSxJQUFJO0FBQUEsUUFDakYsRUFBRSxJQUFJLFFBQVEsR0FBRyxNQUFNLEdBQUcsS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLE1BQU0sUUFBUSxJQUFJO0FBQUEsTUFDN0U7QUFBQSxNQUNBLFFBQVE7QUFBQTtBQUFBLFFBRU4sRUFBRSxJQUFJLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSyxNQUFNLFlBQVksTUFBTSxJQUFJLGtCQUFrQixLQUFLO0FBQUEsUUFDbEYsRUFBRSxJQUFJLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSyxNQUFNLFlBQVksTUFBTSxJQUFJLGtCQUFrQixLQUFLO0FBQUE7QUFBQSxRQUVsRixFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sV0FBVyxNQUFNLEdBQUc7QUFBQSxRQUN6RCxFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sV0FBVyxNQUFNLEdBQUc7QUFBQSxNQUMzRDtBQUFBLE1BQ0EsU0FBUztBQUFBLFFBQ1AsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLE9BQU8sR0FBRyxRQUFRLEtBQUssVUFBVSxJQUFJO0FBQUEsUUFDdkQsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLE9BQU8sR0FBRyxRQUFRLEtBQUssVUFBVSxJQUFJO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUc7QUFBQSxRQUNsRCxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsUUFDbkQsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRztBQUFBLE1BQ3JEO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNqQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxNQUNwQjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLFNBQVMsS0FBSztBQUFBLFFBQ2hDLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ2pCLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxPQUFPLENBQUM7QUFBQSxJQUNWO0FBQUEsRUFDRjs7O0FDOVRPLE1BQU0scUJBQXFCO0FBZ0MzQixXQUFTLGVBQWUsR0FBaUM7QUFDOUQsVUFBTSxJQUFJLEtBQUssSUFBSSxFQUFFLEtBQUs7QUFDMUIsVUFBTSxJQUFJLEtBQUssSUFBSSxFQUFFLEtBQUs7QUFDMUIsV0FBTztBQUFBLE1BQ0wsSUFBSSxFQUFFLElBQUksSUFBSTtBQUFBLE1BQ2QsSUFBSSxFQUFFLElBQUksSUFBSTtBQUFBLE1BQ2QsSUFBSSxFQUFFLElBQUksSUFBSTtBQUFBLE1BQ2QsSUFBSSxFQUFFLElBQUksSUFBSTtBQUFBLElBQ2hCO0FBQUEsRUFDRjtBQU1PLFdBQVMscUJBQ2QsR0FDQSxHQUNBLFNBQ0EsYUFBYSxHQUNQO0FBQ04sUUFBSSxLQUFLO0FBQ1QsUUFBSSxLQUFLO0FBQ1QsVUFBTSxTQUFTLEtBQUs7QUFFcEIsZUFBVyxLQUFLLFNBQVM7QUFDdkIsWUFBTSxXQUFXLElBQUksRUFBRTtBQUN2QixZQUFNLFdBQVcsSUFBSSxFQUFFO0FBQ3ZCLFlBQU0sT0FBTyxFQUFFLFNBQVMsYUFBYTtBQUNyQyxVQUFJLFdBQVcsV0FBVyxXQUFXLFdBQVcsT0FBTyxLQUFNO0FBRTdELFlBQU0sSUFBSSxlQUFlLENBQUM7QUFHMUIsWUFBTSxNQUFNLElBQUksRUFBRTtBQUNsQixZQUFNLE1BQU0sSUFBSSxFQUFFO0FBQ2xCLFlBQU0sTUFBTSxNQUFNLE1BQU0sTUFBTSxNQUFNO0FBQ3BDLFlBQU0sTUFBTSxNQUFNLEtBQUssS0FBSyxHQUFHO0FBRy9CLFlBQU0sTUFBTSxJQUFJLEVBQUU7QUFDbEIsWUFBTSxNQUFNLElBQUksRUFBRTtBQUNsQixZQUFNLE1BQU0sTUFBTSxNQUFNLE1BQU0sTUFBTTtBQUNwQyxZQUFNLE1BQU0sTUFBTSxLQUFLLEtBQUssR0FBRztBQUUvQixZQUFNLElBQUksRUFBRSxXQUFXO0FBQ3ZCLFlBQU0sS0FBSyxNQUFNLE1BQU0sTUFBTTtBQUM3QixZQUFNLEtBQUssTUFBTSxNQUFNLE1BQU07QUFBQSxJQUMvQjtBQUVBLFdBQU8sRUFBRSxHQUFHLElBQUksR0FBRyxHQUFHO0FBQUEsRUFDeEI7QUFNTyxXQUFTLHNCQUNkLFNBQ0EsYUFBYSxHQUNDO0FBQ2QsVUFBTSxRQUFzQixDQUFDO0FBQzdCLFVBQU0sZ0JBQWdCLE1BQU07QUFFNUIsYUFBUyxJQUFJLEdBQUcsSUFBSSxRQUFRLFFBQVEsS0FBSztBQUN2QyxZQUFNLElBQUksUUFBUSxDQUFDO0FBQ25CLFlBQU0sS0FBSyxlQUFlLENBQUM7QUFDM0IsWUFBTSxRQUFRLEtBQUssSUFBSSxFQUFFLEtBQUs7QUFDOUIsWUFBTSxRQUFRLEtBQUssSUFBSSxFQUFFLEtBQUs7QUFFOUIsZUFBUyxJQUFJLElBQUksR0FBRyxJQUFJLFFBQVEsUUFBUSxLQUFLO0FBQzNDLGNBQU0sSUFBSSxRQUFRLENBQUM7QUFDbkIsY0FBTSxLQUFLLGVBQWUsQ0FBQztBQUMzQixjQUFNLFFBQVEsS0FBSyxJQUFJLEVBQUUsS0FBSztBQUM5QixjQUFNLFFBQVEsS0FBSyxJQUFJLEVBQUUsS0FBSztBQUc5QixjQUFNLFlBQVksQ0FDaEIsSUFDQSxJQUNBLE9BQ0EsT0FDQSxJQUNBLElBQ0EsT0FDQSxVQUNHO0FBQ0gsZ0JBQU0sS0FBSyxLQUFLO0FBQ2hCLGdCQUFNLEtBQUssS0FBSztBQUNoQixnQkFBTSxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDOUIsY0FBSSxPQUFPLE1BQU0sT0FBTyxjQUFlO0FBQ3ZDLGdCQUFNLEtBQUssS0FBSztBQUNoQixnQkFBTSxLQUFLLEtBQUs7QUFDaEIsZ0JBQU0sU0FBUyxRQUFRLEtBQUssUUFBUTtBQUNwQyxnQkFBTSxTQUFTLFFBQVEsQ0FBQyxLQUFLLFFBQVEsQ0FBQztBQUN0QyxjQUFJLFNBQVMsUUFBUSxTQUFTLE1BQU07QUFDbEMsa0JBQU0sWUFBYSxTQUFTLFVBQVUsT0FBUSxJQUFJLFFBQVEsZ0JBQWdCO0FBQzFFLGtCQUFNLEtBQUssRUFBRSxHQUFHLEdBQUcsSUFBSSxJQUFJLElBQUksSUFBSSxVQUFVLEtBQUssSUFBSSxNQUFNLFFBQVEsRUFBRSxDQUFDO0FBQUEsVUFDekU7QUFBQSxRQUNGO0FBR0Esa0JBQVUsR0FBRyxJQUFJLEdBQUcsSUFBSSxPQUFPLE9BQU8sR0FBRyxJQUFJLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLO0FBRWxFLGtCQUFVLEdBQUcsSUFBSSxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxHQUFHLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUFBLE1BQ3BFO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBU08sV0FBUywyQkFDZCxPQUNBLE9BQ0EsU0FDQSxTQUNBLFlBQVksR0FDUztBQUNyQixRQUFJLEtBQUs7QUFDVCxRQUFJLEtBQUs7QUFDVCxRQUFJLFlBQWlGO0FBQ3JGLFFBQUksZUFBZTtBQUVuQixVQUFNLFNBQVMsS0FBSztBQUVwQixlQUFXLEtBQUssU0FBUztBQUN2QixZQUFNLE1BQU0sUUFBUSxFQUFFO0FBQ3RCLFlBQU0sTUFBTSxRQUFRLEVBQUU7QUFDdEIsWUFBTSxrQkFBa0IsRUFBRSxTQUFTO0FBQ25DLFlBQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxHQUFHO0FBQ2pDLFVBQUksUUFBUSxnQkFBaUI7QUFHN0IsWUFBTSxjQUFjLEtBQUssSUFBSSxHQUFHLElBQUksS0FBSyxJQUFJLFFBQVEsaUJBQWlCLEdBQUcsQ0FBQztBQUMxRSxZQUFNLElBQUksZUFBZSxDQUFDO0FBRzFCLFlBQU0sTUFBTSxFQUFFLEtBQUs7QUFDbkIsWUFBTSxNQUFNLEVBQUUsS0FBSztBQUNuQixZQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssR0FBRztBQUNsQyxZQUFNLFdBQVksRUFBRSxXQUFXLFlBQVksUUFBVyxlQUFnQixTQUFTLFNBQVM7QUFDeEYsVUFBSSxTQUFTLElBQUk7QUFFZixjQUFNLFlBQVksU0FBUyxLQUFLLFNBQVMsS0FBSztBQUM5QyxjQUFPLE1BQU0sU0FBVSxXQUFXO0FBQ2xDLGNBQU8sTUFBTSxTQUFVLFdBQVc7QUFBQSxNQUNwQztBQUdBLFlBQU0sTUFBTSxRQUFRLEVBQUU7QUFDdEIsWUFBTSxNQUFNLFFBQVEsRUFBRTtBQUN0QixZQUFNLFNBQVMsS0FBSyxNQUFNLEtBQUssR0FBRztBQUNsQyxZQUFNLFdBQVksRUFBRSxXQUFXLFlBQVksUUFBVyxlQUFnQixTQUFTLFNBQVM7QUFDeEYsVUFBSSxTQUFTLEdBQUc7QUFDZCxjQUFPLE1BQU0sU0FBVTtBQUN2QixjQUFPLE1BQU0sU0FBVTtBQUN2QixZQUFJLFNBQVMsS0FBSztBQUNoQix5QkFBZSxLQUFLLElBQUksY0FBYyxXQUFXLEtBQU07QUFBQSxRQUN6RDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFNBQVMsS0FBSztBQUNoQixjQUFNLFlBQVksS0FBSyxJQUFJLElBQUksSUFBSSxTQUFTLE9BQU8sY0FBYyxHQUFHO0FBQ3BFLFlBQUksQ0FBQyxhQUFhLFlBQVksVUFBVSxXQUFXO0FBQ2pELHNCQUFZLEVBQUUsR0FBRyxFQUFFLElBQUksR0FBRyxFQUFFLElBQUksTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUN2RDtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsS0FBSztBQUNoQixjQUFNLFlBQVksS0FBSyxJQUFJLElBQUksSUFBSSxTQUFTLE9BQU8sY0FBYyxDQUFHO0FBQ3BFLFlBQUksQ0FBQyxhQUFhLFlBQVksVUFBVSxXQUFXO0FBQ2pELHNCQUFZLEVBQUUsR0FBRyxFQUFFLElBQUksR0FBRyxFQUFFLElBQUksTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUN2RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBR0EsZUFBVyxNQUFNLFNBQVM7QUFDeEIsWUFBTSxNQUFNLEdBQUcsS0FBSyxHQUFHO0FBQ3ZCLFlBQU0sTUFBTSxHQUFHLEtBQUssR0FBRztBQUN2QixZQUFNLFFBQVEsTUFBTSxNQUFNLE1BQU07QUFDaEMsVUFBSSxRQUFRLEVBQUc7QUFDZixZQUFNLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssUUFBUSxHQUFHLE1BQU0sT0FBTyxRQUFRLEdBQUcsTUFBTSxPQUFPLEtBQUssQ0FBQztBQUMxRixZQUFNLFFBQVEsR0FBRyxLQUFLLE1BQU07QUFDNUIsWUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNO0FBQzVCLFlBQU0sV0FBVyxLQUFLLE1BQU0sUUFBUSxPQUFPLFFBQVEsS0FBSztBQUN4RCxZQUFNLGdCQUFnQjtBQUN0QixVQUFJLFdBQVcsZUFBZTtBQUM1QixjQUFNLFVBQVUsSUFBSSxXQUFXLGlCQUFpQixHQUFHO0FBQ25ELGNBQU0sTUFBTSxLQUFLLEtBQUssS0FBSztBQUMzQixjQUFNLEtBQUssTUFBTTtBQUNqQixjQUFNLEtBQUssTUFBTTtBQUVqQixjQUFNLEtBQUssTUFBTSxTQUFTLGFBQWEsUUFBUSxTQUFTLE1BQU07QUFDOUQsY0FBTSxLQUFLLE1BQU0sU0FBUyxhQUFhLFFBQVEsU0FBUyxNQUFNO0FBQUEsTUFDaEU7QUFBQSxJQUNGO0FBR0EsVUFBTSxNQUFNLEtBQUssTUFBTSxJQUFJLEVBQUU7QUFDN0IsVUFBTSxXQUFXLE1BQU07QUFDdkIsUUFBSSxNQUFNLFVBQVU7QUFDbEIsV0FBTSxLQUFLLE1BQU87QUFDbEIsV0FBTSxLQUFLLE1BQU87QUFBQSxJQUNwQjtBQUVBLFdBQU8sRUFBRSxJQUFJLElBQUksYUFBYSxXQUFXLGFBQWE7QUFBQSxFQUN4RDs7O0FDclBBLE1BQUksZUFBZ0M7QUFBQSxJQUNsQyxRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxXQUFXO0FBQUEsSUFDWCxPQUFPO0FBQUEsSUFDUCxPQUFPO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWixVQUFVO0FBQUEsSUFDVixXQUFXO0FBQUEsSUFDWCxRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLE9BQU8sR0FBRyxVQUFVLE1BQU07QUFBQSxJQUM5RCxhQUFhO0FBQUEsSUFDYixlQUFlO0FBQUEsRUFDakI7QUFFQSxNQUFJLGNBQWtEO0FBQ3RELE1BQUksZ0JBQXFDO0FBQ3pDLE1BQUksaUJBQXNDO0FBQzFDLE1BQUkscUJBQXlEO0FBQzdELE1BQUksc0JBQTJDO0FBRXhDLFdBQVMsbUJBQW1CLE1BQTZCO0FBQzlELG1CQUFlO0FBQ2YsUUFBSSxPQUFPLE1BQU07QUFDZixhQUFPLEtBQUssUUFBUTtBQUFBLElBQ3RCO0FBQUEsRUFDRjtBQUVPLFdBQVMsbUJBQW1CLE9BTTFCO0FBQ1Asa0JBQWMsTUFBTSxPQUFPO0FBQzNCLG9CQUFnQixNQUFNLFNBQVM7QUFDL0IscUJBQWlCLE1BQU0sVUFBVTtBQUNqQyx5QkFBcUIsTUFBTSxjQUFjO0FBQ3pDLDBCQUFzQixNQUFNLGVBQWU7QUFBQSxFQUM3QztBQUVPLFdBQVMscUJBQXFCQyxPQUF5QjtBQUM1RCxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksTUFBTSxLQUFzQjtBQUM5Qix1QkFBZTtBQUFBLE1BQ2pCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksYUFBYTtBQUNmLHNCQUFZLE9BQU87QUFBQSxRQUNyQixPQUFPO0FBQ0wsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLFlBQUFBLE1BQUssS0FBSyxZQUFZLElBQUksR0FBRyxNQUFPLEVBQUU7QUFBQSxVQUN4QztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sWUFBSSxjQUFlLGVBQWM7QUFBQSxZQUM1QixDQUFBQSxNQUFLLEtBQUssTUFBTTtBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsWUFBSSxlQUFnQixnQkFBZTtBQUFBLFlBQzlCLENBQUFBLE1BQUssS0FBSyxLQUFLO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFdBQVcsU0FBaUI7QUFDMUIsWUFBSSxvQkFBb0I7QUFDdEIsNkJBQW1CLE9BQU87QUFBQSxRQUM1QixPQUFPO0FBQ0wsVUFBQUEsTUFBSyxNQUFNLE1BQU0sZUFBZSxFQUFFLFFBQVEsQ0FBQztBQUFBLFFBQzdDO0FBQUEsTUFDRjtBQUFBLE1BQ0EsY0FBYztBQUNaLFlBQUksb0JBQXFCLHFCQUFvQjtBQUFBLE1BQy9DO0FBQUEsSUFDRjtBQUNBLFdBQU8sT0FBTztBQUFBLEVBQ2hCOzs7QUh6Qk8sTUFBTSxjQUFOLGNBQTBCLGVBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3BDO0FBQUEsSUFDQSxVQUFVO0FBQUE7QUFBQSxJQUdWLGVBQWdELENBQUM7QUFBQSxJQUNqRDtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLFVBQTJCLENBQUM7QUFBQSxJQUM1QixnQkFBNEMsQ0FBQztBQUFBLElBQzdDLGVBQWtGLENBQUM7QUFBQSxJQUNuRixTQUF5QixDQUFDO0FBQUEsSUFDMUIsVUFBdUIsQ0FBQztBQUFBLElBQ3hCLFlBQThCLENBQUM7QUFBQSxJQUMvQixRQUF1QixDQUFDO0FBQUEsSUFDeEI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQSxRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixTQUFTO0FBQUEsSUFDVCxTQUFTO0FBQUEsSUFDVCxZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFDYixhQUFhO0FBQUE7QUFBQSxJQUdiLGFBQW1CLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLElBQ3BDLGdCQUFnQjtBQUFBLElBQ2hCLGdCQUFzQixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQTtBQUFBLElBR25DLGFBQWE7QUFBQSxJQUNiLE9BQU87QUFBQSxJQUNQLFVBQVU7QUFBQSxJQUNWLFFBQVE7QUFBQSxJQUNSLFdBQVc7QUFBQSxJQUNYLGdCQUE4QixDQUFDO0FBQUEsSUFDL0IsY0FBbUY7QUFBQSxJQUNuRixZQUFZO0FBQUEsSUFDWixTQUFTO0FBQUE7QUFBQSxJQUdULFFBQW9CLENBQUM7QUFBQSxJQUNyQixpQkFBaUI7QUFBQSxJQUNqQixTQUEwQixDQUFDO0FBQUE7QUFBQSxJQUczQixpQkFBdUM7QUFBQSxJQUN2QyxpQkFBdUIsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDcEMsYUFBYTtBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQVlBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGdCQUFzQixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxJQUNuQztBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxhQUFhO0FBQUEsSUFDckI7QUFBQSxJQUVRLFdBQW9ELEtBQVc7QUFDckUsV0FBSyxhQUFhLEtBQUssR0FBRztBQUMxQixVQUFJLEtBQUssV0FBVztBQUNsQixhQUFLLFVBQVUsT0FBTyxHQUFHO0FBQUEsTUFDM0I7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRUEsS0FBSyxNQUFtQztBQUN0QyxXQUFLLFVBQVUsTUFBTSxXQUFXO0FBQ2hDLFdBQUssUUFBUSxPQUFPLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLLE9BQU8sS0FBSyxPQUFPLENBQUM7QUFDbEUsV0FBSyxZQUFZO0FBQ2pCLFdBQUssU0FBUztBQUNkLFdBQUssYUFBYTtBQUNsQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssYUFBYTtBQUNsQixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLFFBQVEsQ0FBQztBQUNkLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGVBQWUsQ0FBQztBQUNyQixXQUFLLFNBQVMsQ0FBQztBQUNmLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGNBQWM7QUFFbkIsWUFBTSxPQUFPLFFBQVE7QUFDckIsV0FBSyxVQUFVLEtBQUssU0FBUyxjQUFjLE1BQU07QUFDakQsV0FBSyxPQUFPLEtBQUs7QUFDakIsV0FBSyxRQUFRO0FBRWIsV0FBSyxRQUFRLEtBQUssTUFBTSxNQUFNO0FBQzlCLFdBQUssUUFBUSxLQUFLLE1BQU0sTUFBTTtBQUM5QixXQUFLLFNBQVM7QUFDZCxXQUFLLFNBQVM7QUFDZCxXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhLEVBQUUsR0FBRyxLQUFLLE1BQU0sTUFBTSxHQUFHLEdBQUcsS0FBSyxNQUFNLE1BQU0sRUFBRTtBQUFBLElBQ25FO0FBQUEsSUFFQSxTQUFlO0FBQ2IsV0FBSyxRQUFRLEtBQUssbUJBQW1CLFNBQVM7QUFHOUMsV0FBSyxZQUFZLEtBQUssUUFBUSxJQUFJLEdBQUcsR0FBRyxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUMzRSxXQUFLLFVBQVUsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxHQUFHO0FBQ3BELFdBQUssUUFBUSxLQUFLLE9BQU8sS0FBSyxPQUFPO0FBR3JDLFdBQUssWUFBWSxLQUFLO0FBQUEsUUFDcEIsS0FBSyxJQUNGLFdBQVcsR0FBRyxHQUFHLGFBQWEsY0FBYyxjQUFjLEVBQzFELFVBQVUsR0FBRyxDQUFDLEVBQ2QsYUFBYSxNQUFNLElBQUksRUFDdkIsU0FBUyxDQUFDO0FBQUEsTUFDZjtBQUdBLFdBQUssVUFBVSxLQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUMsQ0FBQztBQUc5RCxXQUFLLFdBQVcsS0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDLENBQUM7QUFHL0QsV0FBSyxVQUFVLEtBQUssV0FBVyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsQ0FBQyxDQUFDO0FBRzlELFdBQUssV0FBVztBQUdoQixXQUFLLFVBQVUsS0FBSyxNQUFNLFFBQVEsSUFBSSxDQUFDLE9BQU8sRUFBRSxHQUFHLEVBQUUsRUFBRTtBQUN2RCxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLE1BQU0sS0FBSztBQUFBLFVBQ2YsS0FBSyxJQUFJLE1BQU0sRUFBRSxHQUFHLEVBQUUsR0FBRyxRQUFRLEVBQUUsZUFBZSxFQUFFLFFBQVEsRUFBRSxFQUFFLFlBQVksRUFBRSxLQUFLLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDbEc7QUFDQSxhQUFLO0FBQUEsTUFDUDtBQUdBLGlCQUFXLE1BQU0sS0FBSyxNQUFNLE9BQU87QUFDakMsY0FBTSxLQUFLLEtBQUs7QUFBQSxVQUNkLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxHQUFHLEdBQUcsaUJBQWlCLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDMUU7QUFDQSxhQUFLLE1BQU0sS0FBSztBQUFBLFVBQ2QsR0FBRyxHQUFHO0FBQUEsVUFDTixHQUFHLEdBQUc7QUFBQSxVQUNOLFFBQVE7QUFBQSxVQUNSLFdBQVcsUUFBUSxHQUFHLE9BQU87QUFBQSxRQUMvQixDQUFDO0FBQUEsTUFDSDtBQUdBLFdBQUssV0FBVyxLQUFLO0FBQUEsUUFDbkIsS0FBSyxJQUNGLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssTUFBTSxhQUFhLElBQUksVUFBVSxJQUFJLEVBQ3ZGLFNBQVMsRUFBRTtBQUFBLE1BQ2hCO0FBQ0EsV0FBSyxhQUFhLEtBQUs7QUFBQSxRQUNyQixLQUFLLElBQUksTUFBTSxLQUFLLE1BQU0sS0FBSyxHQUFHLEtBQUssTUFBTSxLQUFLLEdBQUcsaUJBQWlCLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBQUEsTUFDcEc7QUFHQSxpQkFBVyxNQUFNLEtBQUssTUFBTSxRQUFRO0FBQ2xDLGNBQU0sS0FBSyxHQUFHLFFBQVE7QUFDdEIsY0FBTSxNQUFNLEdBQUcsU0FBUyxhQUFhLG1CQUFtQjtBQUN4RCxjQUFNLEtBQUssS0FBSztBQUFBLFVBQ2QsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUUsZUFBZSxJQUFJLEVBQUUsRUFBRSxTQUFTLEVBQUU7QUFBQSxRQUNwRTtBQUNBLGFBQUssT0FBTyxLQUFLO0FBQUEsVUFDZixHQUFHO0FBQUEsVUFDSCxNQUFNO0FBQUEsVUFDTixRQUFRO0FBQUEsVUFDUixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixlQUFlO0FBQUEsUUFDakIsQ0FBQztBQUFBLE1BQ0g7QUFHQSxpQkFBVyxNQUFNLEtBQUssTUFBTSxTQUFTO0FBQ25DLGNBQU0sS0FBb0I7QUFBQSxVQUN4QixHQUFHO0FBQUEsVUFDSCxVQUFVLEdBQUcsWUFBWTtBQUFBLFVBQ3pCLFFBQVEsR0FBRyxVQUFVO0FBQUEsVUFDckIsYUFBYSxHQUFHO0FBQUEsVUFDaEIsZUFBZTtBQUFBLFFBQ2pCO0FBQ0EsYUFBSyxRQUFRLEtBQUssRUFBRTtBQUVwQixjQUFNLEtBQUssS0FBSztBQUFBLFVBQ2QsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLEdBQUcsR0FBRyxjQUFjLEVBQUUsU0FBUyxJQUFJLEVBQUUsUUFBUSxRQUFRLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDekY7QUFDQSxhQUFLLGNBQWMsS0FBSyxFQUFFO0FBQUEsTUFDNUI7QUFDQSxXQUFLLGVBQWUsS0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFLENBQUM7QUFHcEUsWUFBTSxPQUFPLFFBQVE7QUFDckIsWUFBTSxVQUFVLEtBQUssU0FBUyxZQUFZLGtCQUFrQjtBQUM1RCxXQUFLLGFBQWEsS0FBSztBQUFBLFFBQ3JCLEtBQUssSUFBSSxNQUFNLEtBQUssT0FBTyxLQUFLLE9BQU8sT0FBTyxFQUFFLFNBQVMsSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUFBLE1BQzVFO0FBR0EsaUJBQVcsS0FBSyxLQUFLLE1BQU0sT0FBTztBQUNoQyxjQUFNLEtBQUssS0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFLENBQUM7QUFDM0QsY0FBTSxNQUFNLEtBQUs7QUFBQSxVQUNmLEtBQUssSUFDRixLQUFLLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQUEsWUFDdEIsWUFBWTtBQUFBLFlBQ1osVUFBVTtBQUFBLFlBQ1YsT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFlBQ1AsVUFBVSxFQUFFLE9BQU8sRUFBRSxZQUFZLElBQUk7QUFBQSxVQUN2QyxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBQUEsUUFDaEI7QUFDQSxjQUFNLE9BQU87QUFDYixjQUFNLE9BQU87QUFDYixXQUFHLFVBQVUsUUFBVSxJQUFJO0FBQzNCLFdBQUc7QUFBQSxVQUNELEVBQUUsSUFBSSxJQUFJLFFBQVEsSUFBSTtBQUFBLFVBQ3RCLEVBQUUsSUFBSSxJQUFJLFNBQVMsSUFBSTtBQUFBLFVBQ3ZCLElBQUksUUFBUSxPQUFPO0FBQUEsVUFDbkIsSUFBSSxTQUFTLE9BQU87QUFBQSxVQUNwQjtBQUFBLFFBQ0Y7QUFDQSxXQUFHLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDaEMsV0FBRztBQUFBLFVBQ0QsRUFBRSxJQUFJLElBQUksUUFBUSxJQUFJO0FBQUEsVUFDdEIsRUFBRSxJQUFJLElBQUksU0FBUyxJQUFJO0FBQUEsVUFDdkIsSUFBSSxRQUFRLE9BQU87QUFBQSxVQUNuQixJQUFJLFNBQVMsT0FBTztBQUFBLFVBQ3BCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLGFBQWEsS0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFLENBQUM7QUFHbEUsaUJBQVcsS0FBSyxLQUFLLE1BQU0sV0FBVztBQUNwQyxjQUFNLE9BQU8sS0FBSztBQUFBLFVBQ2hCLEtBQUssSUFBSSxNQUFNLEVBQUUsR0FBRyxFQUFFLEdBQUcsY0FBYyxFQUFFLFNBQVMsR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ3BFO0FBQ0EsYUFBSyxVQUFVLEtBQUssRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsR0FBRyxNQUFNLGFBQWEsRUFBRSxDQUFDO0FBQUEsTUFDOUQ7QUFHQSxpQkFBVyxNQUFNLEtBQUssU0FBUztBQUM3QixjQUFNLE9BQU8sS0FBSztBQUFBLFVBQ2hCLEtBQUssSUFDRixLQUFLLEdBQUcsR0FBRyxHQUFHLEdBQUcsS0FBSztBQUFBLFlBQ3JCLFlBQVk7QUFBQSxZQUNaLFVBQVU7QUFBQSxZQUNWLFdBQVc7QUFBQSxZQUNYLE9BQU87QUFBQSxZQUNQLFFBQVE7QUFBQSxZQUNSLGlCQUFpQjtBQUFBLFVBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFBQSxRQUNoQjtBQUNBLGNBQU0sT0FBTyxLQUFLO0FBQUEsVUFDaEIsS0FBSyxJQUNGLEtBQUssR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLO0FBQUEsWUFDckIsWUFBWTtBQUFBLFlBQ1osVUFBVTtBQUFBLFlBQ1YsV0FBVztBQUFBLFlBQ1gsT0FBTztBQUFBLFlBQ1AsUUFBUTtBQUFBLFlBQ1IsaUJBQWlCO0FBQUEsVUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFNBQVMsRUFBRTtBQUFBLFFBQ2hCO0FBQ0EsYUFBSyxhQUFhLEtBQUssRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLENBQUM7QUFBQSxNQUM3QztBQUVBLFdBQUssY0FBYyxLQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUUsQ0FBQztBQUNuRSxXQUFLLFdBQVcsS0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFLENBQUM7QUFFaEUsV0FBSyxTQUFTO0FBQ2QsV0FBSyxZQUFZO0FBQ2pCLFdBQUssT0FBTztBQUVaLFdBQUssZ0JBQWdCLE1BQU0sS0FBSyxPQUFPO0FBQ3ZDLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBRTFDLFdBQUssZ0JBQWdCLGlCQUFpQixNQUFNLFFBQVEsQ0FBQztBQUVyRCx5QkFBbUI7QUFBQSxRQUNqQixLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxJQUFJO0FBQ2YsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLGVBQWUsRUFBRTtBQUFBLFVBQ3hCO0FBQ0EsZUFBSyxxQkFBcUI7QUFDMUIsZUFBSyxhQUFhO0FBQUEsUUFDcEI7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsWUFBWSxDQUFDLE9BQWU7QUFDMUIsZUFBSyxNQUFNLE1BQU0sZUFBZSxFQUFFLFNBQVMsR0FBRyxDQUFDO0FBQUEsUUFDakQ7QUFBQSxRQUNBLGFBQWEsTUFBTTtBQUNqQixlQUFLLHFCQUFxQjtBQUFBLFFBQzVCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxjQUFlLE1BQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQ25FLFlBQUksS0FBSyxjQUFlLE1BQUssY0FBYztBQUMzQywyQkFBbUIsQ0FBQyxDQUFDO0FBQUEsTUFDdkIsQ0FBQztBQUVELFdBQUsscUJBQXFCO0FBQzFCLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLFdBQVc7QUFDakIsaUJBQVcsS0FBSyxLQUFLLE1BQU0sT0FBTztBQUNoQyxjQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEVBQUUsSUFBSSxRQUFRLENBQUM7QUFDbkQsY0FBTSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxFQUFFLElBQUksUUFBUSxDQUFDO0FBQ25ELGNBQU0sS0FBSyxFQUFFLElBQUk7QUFDakIsY0FBTSxLQUFLLEVBQUUsSUFBSTtBQUNqQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsbUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGtCQUFNLE1BQU0sS0FBSyxJQUFJO0FBQUEsY0FDbkIsRUFBRSxJQUFJLElBQUksS0FBSyxLQUFLO0FBQUEsY0FDcEIsRUFBRSxJQUFJLElBQUksS0FBSyxLQUFLO0FBQUEsY0FDcEI7QUFBQSxZQUNGO0FBQ0EsZ0JBQUksZUFBZSxLQUFLLEdBQUcsS0FBSyxDQUFDLEVBQUUsU0FBUyxDQUFDO0FBQzdDLGlCQUFLLFdBQVcsR0FBRztBQUFBLFVBQ3JCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFpQjtBQUN2QixXQUFLLFFBQVEsVUFBVSxJQUFJO0FBQzNCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFDL0IsWUFBTSxTQUFTLFVBQVUsS0FBSztBQUM5QixZQUFNLGdCQUFnQixJQUFJLE1BQU0sS0FBSztBQUdyQyxZQUFNLFFBQVEsVUFBVSxNQUFNO0FBQzlCLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsWUFBTSxRQUFRLFNBQVM7QUFDdkIsWUFBTSxRQUFRO0FBRWQsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxRQUFVLElBQUk7QUFDL0IsYUFBTyxnQkFBZ0IsT0FBTyxPQUFPLE9BQU8sT0FBTyxFQUFFO0FBQ3JELGFBQU8sVUFBVSxHQUFHLFVBQVUsR0FBRztBQUNqQyxhQUFPLGtCQUFrQixPQUFPLE9BQU8sT0FBTyxPQUFPLEVBQUU7QUFFdkQsV0FBSyxlQUFlLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxTQUFTLFVBQVUsSUFBSSxJQUFJLEdBQUcsS0FBSyxNQUFNLEVBQUUsS0FBSyxLQUFLLE1BQU0sSUFBSSxJQUFJO0FBQUEsUUFDL0csWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDO0FBRUQsV0FBSyxjQUFjLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxTQUFTLFVBQVUsS0FBSyxLQUFLLGNBQWM7QUFBQSxRQUN0RixZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFFBQVEsSUFBSSxDQUFDLFFBQVEsS0FBSyxjQUFjLEtBQUssV0FBVyxDQUFDO0FBRzlELFlBQU0sUUFBUSxVQUFVLE1BQU07QUFDOUIsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLFFBQVEsSUFBSSxJQUFJLFFBQVE7QUFDOUIsWUFBTSxRQUFRO0FBRWQsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxRQUFVLElBQUk7QUFDL0IsYUFBTyxnQkFBZ0IsT0FBTyxPQUFPLE9BQU8sT0FBTyxFQUFFO0FBQ3JELGFBQU8sVUFBVSxHQUFHLFVBQVUsR0FBRztBQUNqQyxhQUFPLGtCQUFrQixPQUFPLE9BQU8sT0FBTyxPQUFPLEVBQUU7QUFFdkQsV0FBSyxjQUFjLEtBQUssSUFBSSxLQUFLLFFBQVEsSUFBSSxRQUFRLEdBQUcsYUFBYTtBQUFBLFFBQ25FLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUVELFlBQU0sV0FBVyxLQUFLLElBQ25CLFVBQVUsUUFBUSxJQUFJLFFBQVEsUUFBUSxJQUFJLFFBQVEsSUFBSSxJQUFJLE9BQVEsRUFDbEUsVUFBVSxHQUFHLEdBQUc7QUFDbkIsV0FBSyxhQUFhLEtBQUssSUFDcEIsVUFBVSxRQUFRLElBQUksUUFBUSxRQUFRLElBQUksUUFBUSxJQUFJLElBQUksUUFBUSxFQUNsRSxVQUFVLEdBQUcsR0FBRztBQUNuQixXQUFLLFFBQVEsSUFBSSxDQUFDLFFBQVEsS0FBSyxhQUFhLFVBQVUsS0FBSyxVQUFVLENBQUM7QUFHdEUsWUFBTSxZQUFZLEtBQUssSUFBSSxTQUFTO0FBQ3BDLGdCQUFVLFVBQVUsU0FBVSxJQUFJO0FBQ2xDLGdCQUFVLGdCQUFnQixLQUFLLEtBQUssS0FBSyxJQUFJLEVBQUU7QUFDL0MsZ0JBQVUsVUFBVSxLQUFLLFNBQVUsR0FBRztBQUN0QyxnQkFBVSxrQkFBa0IsS0FBSyxLQUFLLEtBQUssSUFBSSxFQUFFO0FBQ2pELFlBQU0sYUFBYSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsK0JBQTBCO0FBQUEsUUFDL0QsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixXQUFLLGFBQWEsS0FBSyxJQUFJLFVBQVUsSUFBSSxHQUFHLFFBQVEsUUFBUSxJQUFJLENBQUMsV0FBVyxVQUFVLENBQUM7QUFDdkYsV0FBSyxXQUFXLFNBQVMsQ0FBQztBQUMxQixXQUFLLFFBQVEsSUFBSSxLQUFLLFVBQVU7QUFHaEMsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLFFBQVEsSUFBSSxTQUFTLFFBQVE7QUFDbkMsWUFBTSxTQUFTLFFBQVEsUUFBUTtBQUMvQixZQUFNLE9BQU8sU0FBUyxRQUFRO0FBRTlCLFlBQU0sY0FBYyxDQUFDLElBQVksSUFBWSxPQUFlLFVBQXNCO0FBQ2hGLGNBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixjQUFNLE9BQU8sQ0FBQyxRQUFpQjtBQUM3QixZQUFFLE1BQU07QUFDUixZQUFFLFVBQVUsTUFBTSxVQUFXLFFBQVUsSUFBSTtBQUMzQyxZQUFFLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUMxRCxZQUFFLFVBQVUsR0FBRyxVQUFVLEdBQUc7QUFDNUIsWUFBRSxrQkFBa0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFBQSxRQUM5RDtBQUNBLGFBQUssS0FBSztBQUNWLGNBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFVBQ25DLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixjQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsSUFBSSxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDM0MsVUFBRSxRQUFRLE9BQU8sS0FBSztBQUN0QixVQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN4QyxVQUFFLEdBQUcsZUFBZSxNQUFNLEtBQUssSUFBSSxDQUFDO0FBQ3BDLFVBQUUsR0FBRyxjQUFjLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFDcEMsVUFBRSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUNyRCxrQkFBUSxNQUFNLGdCQUFnQjtBQUM5QixnQkFBTSxpQkFBaUI7QUFDdkIsZ0JBQU0sVUFBVTtBQUNoQixnQkFBTTtBQUFBLFFBQ1IsQ0FBQztBQUNELGFBQUssUUFBUSxJQUFJLENBQUM7QUFDbEIsZUFBTztBQUFBLE1BQ1Q7QUFFQSxXQUFLLGNBQWMsWUFBWSxPQUFPLE1BQU0sTUFBTSxRQUFRLElBQUksY0FBTyxhQUFNLE1BQU07QUFDL0UsY0FBTSxJQUFJLE1BQU0sV0FBVztBQUMzQixhQUFLLFlBQVksUUFBUSxJQUFJLGNBQU8sV0FBSTtBQUFBLE1BQzFDLENBQUM7QUFFRCxrQkFBWSxRQUFRLE1BQU0sVUFBSyxNQUFNO0FBQ25DLGFBQUssTUFBTSxRQUFRLEVBQUUsU0FBUyxLQUFLLFFBQVEsQ0FBQztBQUFBLE1BQzlDLENBQUM7QUFHRCxZQUFNLFFBQVEsU0FBUyxRQUFRO0FBQy9CLFlBQU0sUUFBUTtBQUNkLFdBQUssZ0JBQWdCLEVBQUUsR0FBRyxPQUFPLEdBQUcsTUFBTTtBQUMxQyxZQUFNLGNBQWMsS0FBSyxJQUFJLE1BQU0sT0FBTyxPQUFPLGNBQWMsRUFBRSxTQUFTLFVBQVUsT0FBTyxJQUFJO0FBQy9GLFdBQUssc0JBQXNCLEtBQUssSUFBSSxTQUFTO0FBQzdDLFdBQUssUUFBUSxJQUFJLENBQUMsYUFBYSxLQUFLLG1CQUFtQixDQUFDO0FBR3hELFlBQU0sT0FBTyxVQUFVLE1BQU07QUFDN0IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxPQUFPLElBQUksU0FBUztBQUMxQixZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLFFBQVUsSUFBSTtBQUM5QixZQUFNLGdCQUFnQixNQUFNLE1BQU0sTUFBTSxNQUFNLENBQUM7QUFDL0MsWUFBTSxVQUFVLEtBQUssU0FBVSxHQUFHO0FBQ2xDLFlBQU0sa0JBQWtCLE1BQU0sTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUVqRCxZQUFNLFdBQVcsUUFBUSxFQUFFLFNBQVMsWUFBWSx5QkFBZTtBQUMvRCxZQUFNLFNBQVMsS0FBSyxJQUFJO0FBQUEsUUFDdEIsT0FBTztBQUFBLFFBQ1AsT0FBTyxPQUFPO0FBQUEsUUFDZCxvQ0FBK0IsUUFBUTtBQUFBLFFBQ3ZDO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFVBQzdCLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRixFQUFFLFVBQVUsR0FBRyxHQUFHO0FBQ2xCLFdBQUssUUFBUSxJQUFJLENBQUMsT0FBTyxNQUFNLENBQUM7QUFHaEMsWUFBTSxRQUFRLFVBQVUsTUFBTTtBQUM5QixZQUFNLFFBQVE7QUFDZCxZQUFNLFFBQVEsSUFBSSxTQUFTLFFBQVE7QUFDbkMsWUFBTSxRQUFRLElBQUksU0FBUyxRQUFRO0FBRW5DLFlBQU0sU0FBUyxLQUFLLElBQUksU0FBUztBQUNqQyxZQUFNLGNBQWMsQ0FBQyxRQUFpQjtBQUNwQyxlQUFPLE1BQU07QUFDYixlQUFPLFVBQVUsTUFBTSxXQUFXLFVBQVUsSUFBSTtBQUNoRCxlQUFPLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUMvRCxlQUFPLFVBQVUsS0FBSyxVQUFVLENBQUM7QUFDakMsZUFBTyxrQkFBa0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFBQSxNQUNuRTtBQUNBLGtCQUFZLEtBQUs7QUFFakIsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLENBQUMsUUFBUSxJQUFJLElBQUksR0FBRyxpQkFBaUIsRUFBRSxTQUFTLElBQUk7QUFDcEYsWUFBTSxVQUFVLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxVQUFVLFNBQVMsY0FBYztBQUFBLFFBQ3BFLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUVoQixZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsT0FBTyxPQUFPLENBQUMsUUFBUSxVQUFVLE9BQU8sQ0FBQztBQUM1RSxjQUFRLFFBQVEsT0FBTyxLQUFLO0FBQzVCLGNBQVEsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzlDLGNBQVEsR0FBRyxlQUFlLE1BQU0sWUFBWSxJQUFJLENBQUM7QUFDakQsY0FBUSxHQUFHLGNBQWMsTUFBTSxZQUFZLEtBQUssQ0FBQztBQUNqRCxjQUFRLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzNELGdCQUFRLE1BQU0sZ0JBQWdCO0FBQzlCLGNBQU0saUJBQWlCO0FBQ3ZCLGFBQUsscUJBQXFCO0FBQUEsTUFDNUIsQ0FBQztBQUNELFdBQUssUUFBUSxJQUFJLE9BQU87QUFBQSxJQUMxQjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsV0FBSyxNQUFNLE9BQU8sbUJBQW1CO0FBRXJDLFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxjQUFNLGlCQUFpQjtBQUN2QixZQUFJLEtBQUssYUFBYSxLQUFLLE9BQVE7QUFHbkMsY0FBTSxVQUFVLEtBQUssUUFBUSxLQUFLLGNBQWMsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUdwRSxZQUFJLFVBQWdDO0FBQ3BDLFlBQUksV0FBVztBQUNmLG1CQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGNBQUksRUFBRSxPQUFRO0FBQ2QsZ0JBQU0sSUFBSSxLQUFLLE1BQU0sUUFBUSxJQUFJLEVBQUUsR0FBRyxRQUFRLElBQUksRUFBRSxDQUFDO0FBQ3JELGNBQUksSUFBSSxVQUFVO0FBQ2hCLHVCQUFXO0FBQ1gsc0JBQVU7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUVBLFlBQUksU0FBUztBQUNYLGNBQUksUUFBUSxnQkFBZ0IsR0FBRztBQUM3QixvQkFBUSxlQUFlLEtBQUs7QUFDNUIsa0JBQU0sU0FBUztBQUNmLGlCQUFLLFdBQVcsUUFBUSxHQUFHLFFBQVEsSUFBSSxJQUFJLFNBQVMsU0FBUztBQUM3RDtBQUFBLFVBQ0Y7QUFDQSxlQUFLLGlCQUFpQjtBQUN0QixlQUFLLGlCQUFpQixFQUFFLEdBQUcsUUFBUSxHQUFHLEdBQUcsUUFBUSxFQUFFO0FBQ25ELGVBQUssYUFBYTtBQUFBLFFBQ3BCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELFlBQUksQ0FBQyxLQUFLLGtCQUFrQixDQUFDLFFBQVEsT0FBUTtBQUM3QyxjQUFNLFVBQVUsS0FBSyxRQUFRLEtBQUssY0FBYyxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQ3BFLGNBQU0sUUFBUSxLQUFLO0FBQUEsVUFDakIsUUFBUSxJQUFJLEtBQUssZUFBZTtBQUFBLFVBQ2hDLFFBQVEsSUFBSSxLQUFLLGVBQWU7QUFBQSxRQUNsQztBQUNBLFlBQUksUUFBUSxJQUFJO0FBQ2QsZUFBSyxhQUFhO0FBQ2xCLGVBQUssZUFBZSxjQUFjLEtBQUs7QUFBQSxZQUNyQyxRQUFRLElBQUksS0FBSyxlQUFlO0FBQUEsWUFDaEMsUUFBUSxJQUFJLEtBQUssZUFBZTtBQUFBLFVBQ2xDO0FBQ0EsZ0JBQU0sV0FBVztBQUFBLFFBQ25CO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxNQUFNLEdBQUcsYUFBYSxNQUFNO0FBQy9CLFlBQUksS0FBSyxrQkFBa0IsQ0FBQyxLQUFLLFlBQVk7QUFFM0MsZUFBSyxlQUFlLGVBQWUsS0FBSztBQUN4QyxnQkFBTSxTQUFTO0FBQ2YsZUFBSyxXQUFXLEtBQUssZUFBZSxHQUFHLEtBQUssZUFBZSxJQUFJLElBQUksU0FBUyxTQUFTO0FBQUEsUUFDdkY7QUFDQSxhQUFLLGlCQUFpQjtBQUN0QixhQUFLLGFBQWE7QUFBQSxNQUNwQixDQUFDO0FBRUQsVUFBSSxLQUFLLE1BQU0sVUFBVTtBQUN2QixhQUFLLFVBQVUsS0FBSyxNQUFNLFNBQVMsaUJBQWlCO0FBQ3BELGFBQUssT0FBTztBQUFBLFVBQ1YsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxVQUM5RCxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELE9BQU8sS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLEtBQUs7QUFBQSxVQUN0RSxHQUFHLEtBQUssTUFBTSxTQUFTLE9BQU8sZUFBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDOUQsR0FBRyxLQUFLLE1BQU0sU0FBUyxPQUFPLGVBQUFBLFFBQU8sTUFBTSxTQUFTLFNBQVMsQ0FBQztBQUFBLFVBQzlELEdBQUcsS0FBSyxNQUFNLFNBQVMsT0FBTyxlQUFBQSxRQUFPLE1BQU0sU0FBUyxTQUFTLENBQUM7QUFBQSxRQUNoRTtBQUVBLGFBQUssS0FBSyxNQUFNLEdBQUcsUUFBUSxNQUFNO0FBQy9CLGdCQUFNLGlCQUFpQjtBQUN2QixlQUFLLHFCQUFxQjtBQUFBLFFBQzVCLENBQUM7QUFDRCxhQUFLLEtBQUssRUFBRSxHQUFHLFFBQVEsTUFBTTtBQUMzQixlQUFLLE1BQU0sUUFBUSxFQUFFLFNBQVMsS0FBSyxRQUFRLENBQUM7QUFBQSxRQUM5QyxDQUFDO0FBQ0QsYUFBSyxLQUFLLEVBQUUsR0FBRyxRQUFRLE1BQU07QUFDM0IsZ0JBQU0sSUFBSSxNQUFNLFdBQVc7QUFDM0IsY0FBSSxLQUFLLFlBQWEsTUFBSyxZQUFZLFFBQVEsSUFBSSxjQUFPLFdBQUk7QUFBQSxRQUNoRSxDQUFDO0FBQ0QsYUFBSyxLQUFLLEVBQUUsR0FBRyxRQUFRLE1BQU07QUFDM0IsZ0JBQU0saUJBQWlCO0FBQ3ZCLGVBQUssa0JBQWtCO0FBQUEsUUFDekIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsVUFBSSxPQUE2QjtBQUNqQyxVQUFJLFFBQVE7QUFDWixpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixZQUFJLEVBQUUsT0FBUTtBQUNkLGNBQU0sSUFBSSxLQUFLLE1BQU0sRUFBRSxJQUFJLEtBQUssT0FBTyxFQUFFLElBQUksS0FBSyxLQUFLO0FBQ3ZELFlBQUksSUFBSSxPQUFPO0FBQ2Isa0JBQVE7QUFDUixpQkFBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxNQUFNO0FBQ1IsYUFBSyxlQUFlLEtBQUs7QUFDekIsY0FBTSxTQUFTO0FBQ2YsYUFBSyxXQUFXLEtBQUssR0FBRyxLQUFLLElBQUksSUFBSSxTQUFTLFNBQVM7QUFBQSxNQUN6RDtBQUFBLElBQ0Y7QUFBQSxJQUVPLHVCQUE2QjtBQUNsQyxVQUFJLEtBQUssYUFBYSxLQUFLLGdCQUFnQixFQUFHO0FBQzlDLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCLEVBQUUsR0FBRyxLQUFLLE9BQU8sR0FBRyxLQUFLLE1BQU07QUFDcEQsV0FBSyxTQUFTO0FBQ2QsV0FBSyxTQUFTO0FBQ2QsWUFBTSxTQUFTO0FBQ2YsV0FBSyxXQUFXLEtBQUssV0FBVyxHQUFHLEtBQUssV0FBVyxJQUFJLElBQUksZ0JBQWdCLFNBQVM7QUFBQSxJQUN0RjtBQUFBLElBRVEsU0FBZTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFFckIsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLGFBQWEsSUFBSSxZQUFZO0FBQ3ZELFdBQUssUUFBUSxLQUFLLFlBQVksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUN4QyxXQUFLLFFBQVEsS0FBSyxRQUFRLElBQUk7QUFDOUIsV0FBSyxRQUFRLEtBQUssU0FBUyxjQUFjLEdBQUcsZUFBZSxDQUFDO0FBRTVELFVBQUksS0FBSyxXQUFXO0FBQ2xCLGFBQUssVUFBVSxZQUFZLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDckMsYUFBSyxVQUFVLFFBQVEsQ0FBQztBQUN4QixhQUFLLFVBQVUsVUFBVSxHQUFHLENBQUM7QUFBQSxNQUMvQjtBQUVBLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFQSxPQUFPLE9BQWUsT0FBcUI7QUFDekMsVUFBSSxLQUFLLE9BQVE7QUFDakIsWUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN0QyxXQUFLLGVBQWUsRUFBRTtBQUN0QixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGFBQWE7QUFBQSxJQUNwQjtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxVQUFJLEtBQUssVUFBVztBQUVwQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxVQUFVLGlCQUFpQixLQUFLO0FBQ3JDLFdBQUssVUFBVSxpQkFBaUIsS0FBSztBQUVyQyxZQUFNLE9BQU8sUUFBUTtBQUNyQixZQUFNLFlBQVksS0FBSyxTQUFTLGlCQUFpQixPQUFPO0FBR3hELGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxRQUFRLFFBQVEsS0FBSztBQUM1QyxjQUFNLElBQUksS0FBSyxRQUFRLENBQUM7QUFDeEIsY0FBTSxPQUFPLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssRUFBRSxjQUFjLEVBQUUsS0FBSztBQUMzRCxVQUFFLFNBQVMsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUN2QztBQUdBLFdBQUssZ0JBQWdCLHNCQUFzQixLQUFLLFNBQVMsU0FBUztBQUdsRSxVQUFJLEtBQUssTUFBTSxRQUFRO0FBQ3JCLGNBQU0sV0FBVyxLQUFLLE1BQU0sa0JBQWtCO0FBQzlDLGNBQU0sV0FBVyxLQUFLLE1BQU0sa0JBQWtCO0FBQzlDLGNBQU0sUUFBUSxLQUFLLGNBQWMsV0FBVztBQUM1QyxjQUFNLFlBQVksUUFBUSxXQUFXLE9BQU87QUFDNUMsYUFBSyxhQUFhLFlBQVksS0FBSyxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRztBQUFBLE1BQ3JFLE9BQU87QUFDTCxhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUdBLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixhQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixFQUFFO0FBQ3hELGNBQU0sSUFBSSxJQUFJLEtBQUssZ0JBQWdCO0FBRW5DLGNBQU0sT0FBTyxJQUFJLEtBQUssSUFBSSxJQUFJLEdBQUcsQ0FBQztBQUNsQyxhQUFLLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE9BQU8sS0FBSyxjQUFjLEdBQUcsS0FBSyxXQUFXLEdBQUcsSUFBSTtBQUM3RSxhQUFLLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE9BQU8sS0FBSyxjQUFjLEdBQUcsS0FBSyxXQUFXLEdBQUcsSUFBSTtBQUM3RSxhQUFLLFNBQVM7QUFDZCxhQUFLLFNBQVM7QUFDZCxhQUFLLFdBQVcsWUFBWSxLQUFLLE9BQU8sS0FBSyxLQUFLO0FBQ2xEO0FBQUEsTUFDRjtBQUdBLFlBQU0sU0FBUztBQUFBLFFBQ2IsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0wsS0FBSztBQUFBLFFBQ0w7QUFBQSxNQUNGO0FBQ0EsV0FBSyxjQUFjLE9BQU87QUFDMUIsVUFBSSxLQUFLLGVBQWUsS0FBSyxZQUFZLFlBQVksTUFBTTtBQUN6RCxjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUVBLFVBQUksS0FBSyxPQUFPO0FBQ2hCLFVBQUksS0FBSyxPQUFPO0FBR2hCLGlCQUFXLE1BQU0sS0FBSyxNQUFNLFdBQVc7QUFDckMsWUFDRSxLQUFLLFNBQVMsR0FBRyxLQUNqQixLQUFLLFNBQVMsR0FBRyxJQUFJLEdBQUcsS0FDeEIsS0FBSyxTQUFTLEdBQUcsS0FDakIsS0FBSyxTQUFTLEdBQUcsSUFBSSxHQUFHLEdBQ3hCO0FBQ0EsZ0JBQU0sR0FBRztBQUNULGdCQUFNLEdBQUc7QUFDVCxnQkFBTSxTQUFTO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBR0EsVUFBSSxTQUFTO0FBQ2IsVUFBSSxTQUFTO0FBQ2IsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsV0FBVTtBQUNoRSxVQUFJLEtBQUssU0FBUyxNQUFNLFVBQVUsS0FBSyxNQUFNLEVBQUUsT0FBUSxXQUFVO0FBQ2pFLFVBQUksS0FBSyxTQUFTLEdBQUcsVUFBVSxLQUFLLE1BQU0sRUFBRSxPQUFRLFdBQVU7QUFDOUQsVUFBSSxLQUFLLFNBQVMsS0FBSyxVQUFVLEtBQUssTUFBTSxFQUFFLE9BQVEsV0FBVTtBQUdoRSxZQUFNLE9BQU8sVUFBVSxjQUFjLFVBQVUsWUFBWSxJQUFJLENBQUM7QUFDaEUsWUFBTSxNQUFNLE9BQU8sQ0FBQztBQUNwQixVQUFJLEtBQUs7QUFDUCxZQUFJLEtBQUssSUFBSSxJQUFJLEtBQUssQ0FBQyxLQUFLLENBQUMsSUFBSSxLQUFNLFdBQVUsSUFBSSxLQUFLLENBQUM7QUFDM0QsWUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksS0FBTSxXQUFVLElBQUksS0FBSyxDQUFDO0FBQzNELFlBQUksSUFBSSxRQUFRLENBQUMsR0FBRyxRQUFTLE1BQUsscUJBQXFCO0FBQUEsTUFDekQ7QUFFQSxXQUFLLFdBQVcsS0FBSyxXQUFXLE1BQU0sS0FBSyxPQUFPLEdBQUc7QUFDbkQsY0FBTSxNQUFNLEtBQUssTUFBTSxRQUFRLE1BQU07QUFDckMsY0FBTSxLQUFLLFNBQVM7QUFDcEIsY0FBTSxLQUFLLFNBQVM7QUFDcEIsY0FBTSxTQUFTO0FBQ2YsY0FBTSxLQUFLO0FBQ1gsY0FBTSxLQUFLO0FBQ1gsYUFBSyxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLLEVBQUU7QUFBQSxNQUM3QztBQUdBLFdBQUssVUFBVSxLQUFLO0FBQ3BCLFdBQUssVUFBVSxLQUFLO0FBQ3BCLFlBQU0sT0FBTyxLQUFLLElBQUksUUFBUSxFQUFFO0FBQ2hDLFdBQUssVUFBVTtBQUNmLFdBQUssVUFBVTtBQUdmLFlBQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTTtBQUNqRCxZQUFNLFdBQVc7QUFDakIsVUFBSSxRQUFRLFVBQVU7QUFDcEIsYUFBSyxTQUFVLEtBQUssU0FBUyxRQUFTO0FBQ3RDLGFBQUssU0FBVSxLQUFLLFNBQVMsUUFBUztBQUFBLE1BQ3hDO0FBRUEsV0FBSyxTQUFTLEtBQUssU0FBUztBQUM1QixXQUFLLFNBQVMsS0FBSyxTQUFTO0FBRzVCLFVBQUksUUFBUSxJQUFJO0FBQ2QsY0FBTSxlQUFlLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxNQUFNO0FBQ3hELGNBQU0sT0FBTyxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLGVBQWUsS0FBSyxTQUFTO0FBQ2pFLGFBQUssYUFBYSxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssQ0FBQztBQUFBLE1BQzdDO0FBR0EsVUFBSSxLQUFLLGFBQWEsR0FBRztBQUN2QixhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLEVBQUU7QUFBQSxNQUNwRDtBQUdBLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssdUJBQXVCLElBQUksS0FBSyxTQUFTLFNBQVM7QUFDdkQsV0FBSyx3QkFBd0IsT0FBTyxZQUFZO0FBR2hELFdBQUssUUFBUSxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxjQUFjLEVBQUU7QUFDL0QsV0FBSyxRQUFRLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLGVBQWUsRUFBRTtBQUdoRSxZQUFNLGFBQWEsS0FBSyxhQUFhLElBQUksSUFBSSxLQUFLLElBQUssS0FBSyxhQUFhLE9BQVEsS0FBSyxFQUFFLElBQUksT0FBTztBQUNuRyxXQUFLLFdBQVcsWUFBWSxLQUFLLE9BQU8sS0FBSyxLQUFLO0FBQ2xELFdBQUssV0FBVyxZQUFZLEtBQUssU0FBUztBQUMxQyxXQUFLLFdBQVcsU0FBUyxPQUFPLFVBQVU7QUFHMUMsaUJBQVcsS0FBSyxLQUFLLE9BQU87QUFDMUIsWUFBSSxDQUFDLEVBQUUsYUFBYSxLQUFLLE1BQU0sS0FBSyxRQUFRLEVBQUUsR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDLElBQUksSUFBSTtBQUN2RSxZQUFFLFlBQVk7QUFDZCxlQUFLLGFBQWEsRUFBRSxHQUFHLEVBQUUsR0FBRyxHQUFHLEVBQUUsRUFBRTtBQUNuQyxnQkFBTSxTQUFTO0FBQ2YsZUFBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLElBQUksSUFBSSxlQUFlLFNBQVM7QUFBQSxRQUN6RDtBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxLQUFLLEtBQUssV0FBVztBQUM5QixjQUFNLE9BQU8scUJBQXFCLEVBQUUsR0FBRyxFQUFFLEdBQUcsS0FBSyxTQUFTLFNBQVM7QUFDbkUsY0FBTSxNQUFNLEtBQUssTUFBTSxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3JDLGNBQU0sY0FBYyxNQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUssR0FBRyxLQUFLLENBQUMsSUFBSSxDQUFDLEtBQUssS0FBSztBQUN6RSxjQUFNLE9BQU8sZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxjQUFjLEVBQUUsV0FBVztBQUMvRCxVQUFFLGVBQWUsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLENBQUM7QUFBQSxNQUM1QztBQUdBLFdBQUssa0JBQWtCO0FBQ3ZCLFVBQUksUUFBUSxNQUFNLEtBQUssaUJBQWlCLE1BQU07QUFDNUMsYUFBSyxpQkFBaUI7QUFDdEIsY0FBTSxTQUFTLEtBQUssUUFBUSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDdkQsY0FBTSxTQUFTLEtBQUssUUFBUSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDdkQsYUFBSyxNQUFNLEtBQUssRUFBRSxHQUFHLFFBQVEsR0FBRyxRQUFRLEdBQUcsR0FBRyxPQUFPLEtBQUssQ0FBQztBQUFBLE1BQzdEO0FBQ0EsZUFBUyxJQUFJLEtBQUssTUFBTSxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDL0MsYUFBSyxNQUFNLENBQUMsRUFBRSxLQUFLLEtBQUs7QUFDeEIsYUFBSyxNQUFNLENBQUMsRUFBRSxTQUFTLEtBQUs7QUFDNUIsWUFBSSxLQUFLLE1BQU0sQ0FBQyxFQUFFLFNBQVMsRUFBRyxNQUFLLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxNQUN0RDtBQUVBLGVBQVMsSUFBSSxLQUFLLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2hELGNBQU0sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUN4QixXQUFHLFFBQVE7QUFDWCxXQUFHLEtBQUssS0FBSyxLQUFLO0FBQ2xCLFdBQUcsS0FBSyxTQUFTLEtBQUssSUFBSSxHQUFHLEdBQUcsT0FBTyxHQUFHLE9BQU8sQ0FBQztBQUNsRCxZQUFJLEdBQUcsUUFBUSxHQUFHO0FBQ2hCLGFBQUcsS0FBSyxRQUFRO0FBQ2hCLGVBQUssT0FBTyxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUdBLFlBQU0sV0FBVyxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTSxLQUFLLEdBQUcsS0FBSyxRQUFRLEtBQUssTUFBTSxLQUFLLENBQUM7QUFDMUYsVUFBSSxZQUFZLEtBQUssTUFBTSxhQUFhLElBQUk7QUFDMUMsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxZQUFNLElBQUksS0FBSztBQUNmLGlCQUFXLEtBQUssS0FBSyxNQUFNLE9BQU87QUFDaEMsY0FBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssT0FBTyxFQUFFLEdBQUcsRUFBRSxJQUFJLEVBQUUsQ0FBQztBQUN2RCxjQUFNLEtBQUssZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxPQUFPLEVBQUUsR0FBRyxFQUFFLElBQUksRUFBRSxDQUFDO0FBQ3ZELGNBQU0sS0FBSyxLQUFLLFFBQVE7QUFDeEIsY0FBTSxLQUFLLEtBQUssUUFBUTtBQUN4QixjQUFNLFNBQVMsS0FBSyxLQUFLLEtBQUs7QUFDOUIsWUFBSSxTQUFTLElBQUksR0FBRztBQUNsQixnQkFBTSxPQUFPLEtBQUssS0FBSyxNQUFNLEtBQUs7QUFDbEMsZ0JBQU0sS0FBSyxLQUFLO0FBQ2hCLGdCQUFNLEtBQUssS0FBSztBQUNoQixlQUFLLFFBQVEsS0FBSyxLQUFLO0FBQ3ZCLGVBQUssUUFBUSxLQUFLLEtBQUs7QUFDdkIsZ0JBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxLQUFLLFNBQVM7QUFDNUMsY0FBSSxLQUFLLEdBQUc7QUFDVixpQkFBSyxVQUFVLE9BQU8sS0FBSztBQUMzQixpQkFBSyxVQUFVLE9BQU8sS0FBSztBQUFBLFVBQzdCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSwwQkFBZ0M7QUFDdEMsWUFBTSxVQUFVLEtBQUssYUFBYTtBQUNsQyxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLEtBQUssS0FBSyxRQUFRLEVBQUU7QUFDMUIsY0FBTSxLQUFLLEtBQUssUUFBUSxFQUFFO0FBQzFCLGNBQU0sT0FBTyxLQUFLLE1BQU0sSUFBSSxFQUFFO0FBQzlCLFlBQUksT0FBTyxXQUFXLE9BQU8sTUFBTztBQUNsQyxnQkFBTSxLQUFLLEtBQUs7QUFDaEIsZ0JBQU0sS0FBSyxLQUFLO0FBQ2hCLGVBQUssUUFBUSxFQUFFLElBQUksS0FBSztBQUN4QixlQUFLLFFBQVEsRUFBRSxJQUFJLEtBQUs7QUFDeEIsZ0JBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxLQUFLLFNBQVM7QUFDNUMsY0FBSSxLQUFLLEdBQUc7QUFDVixpQkFBSyxVQUFVLE1BQU0sS0FBSztBQUMxQixpQkFBSyxVQUFVLE1BQU0sS0FBSztBQUFBLFVBQzVCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSx1QkFBdUIsSUFBWSxjQUE2QjtBQUN0RSxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLGlCQUFXLEtBQUssS0FBSyxRQUFRO0FBRTNCLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxNQUFNLEtBQUssSUFBSSxLQUFPLEVBQUU7QUFDMUIsVUFBRSxNQUFNLEtBQUssSUFBSSxLQUFPLEVBQUU7QUFDMUIsVUFBRSxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEVBQUUsR0FBRyxJQUFJLGNBQWMsRUFBRTtBQUNqRCxVQUFFLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU0sRUFBRSxHQUFHLElBQUksZUFBZSxFQUFFO0FBQ2xELFVBQUUsT0FBTyxZQUFZLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFFN0IsY0FBTSxPQUFPLEVBQUUsT0FBTztBQUN0QixjQUFNLEtBQUssZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxPQUFPLEVBQUUsSUFBSSxNQUFNLEVBQUUsSUFBSSxJQUFJO0FBQy9ELGNBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLE9BQU8sRUFBRSxJQUFJLE1BQU0sRUFBRSxJQUFJLElBQUk7QUFDL0QsY0FBTSxLQUFLLEtBQUssUUFBUTtBQUN4QixjQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGNBQU0sU0FBUyxLQUFLLEtBQUssS0FBSztBQUU5QixZQUFJLFNBQVMsSUFBSSxHQUFHO0FBQ2xCLGdCQUFNLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxLQUFLLEtBQUs7QUFDaEIsZ0JBQU0sS0FBSyxLQUFLO0FBRWhCLGNBQUksZ0JBQWdCLEVBQUUsU0FBUyxjQUFjLEVBQUUsa0JBQWtCO0FBRS9ELGNBQUUsTUFBTSxLQUFLO0FBQ2IsY0FBRSxNQUFNLEtBQUs7QUFDYixpQkFBSyxRQUFRLEtBQUssTUFBTSxJQUFJO0FBQzVCLGlCQUFLLFFBQVEsS0FBSyxNQUFNLElBQUk7QUFDNUIsZ0JBQUksTUFBTSxFQUFFLGdCQUFnQixLQUFLO0FBQy9CLGdCQUFFLGdCQUFnQjtBQUNsQixvQkFBTSxVQUFVO0FBQ2hCLG1CQUFLLFdBQVcsRUFBRSxHQUFHLEVBQUUsSUFBSSxJQUFJLGVBQWUsU0FBUztBQUFBLFlBQ3pEO0FBQUEsVUFDRixPQUFPO0FBRUwsaUJBQUssUUFBUSxLQUFLLEtBQUs7QUFDdkIsaUJBQUssUUFBUSxLQUFLLEtBQUs7QUFDdkIsa0JBQU0sS0FBSyxLQUFLLFNBQVMsS0FBSyxLQUFLLFNBQVM7QUFDNUMsZ0JBQUksS0FBSyxHQUFHO0FBQ1YsbUJBQUssVUFBVSxPQUFPLEtBQUs7QUFDM0IsbUJBQUssVUFBVSxPQUFPLEtBQUs7QUFBQSxZQUM3QjtBQUNBLGdCQUFJLE1BQU0sRUFBRSxnQkFBZ0IsTUFBTTtBQUNoQyxnQkFBRSxnQkFBZ0I7QUFDbEIsb0JBQU0sVUFBVTtBQUNoQixtQkFBSztBQUFBLGdCQUNILEVBQUU7QUFBQSxnQkFDRixFQUFFLElBQUk7QUFBQSxnQkFDTixFQUFFLFNBQVMsYUFBYSw0QkFBNEI7QUFBQSxnQkFDcEQ7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHdCQUF3QixjQUE0QjtBQUMxRCxZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssTUFBTTtBQUVqRCxpQkFBVyxLQUFLLEtBQUssU0FBUztBQUU1QixjQUFNLE1BQU0sS0FBSyxJQUFJLENBQUMsRUFBRSxLQUFLO0FBQzdCLGNBQU0sTUFBTSxLQUFLLElBQUksQ0FBQyxFQUFFLEtBQUs7QUFDN0IsY0FBTSxPQUFPLEtBQUssUUFBUSxFQUFFO0FBQzVCLGNBQU0sT0FBTyxLQUFLLFFBQVEsRUFBRTtBQUM1QixjQUFNLEtBQUssT0FBTyxNQUFNLE9BQU87QUFDL0IsY0FBTSxLQUFLLE9BQU8sTUFBTSxPQUFPO0FBRS9CLGNBQU0sUUFBUSxFQUFFLFNBQVM7QUFDekIsY0FBTSxRQUFRO0FBQ2QsY0FBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxNQUFNLElBQUksQ0FBQyxPQUFPLEtBQUs7QUFDOUMsY0FBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxNQUFNLElBQUksQ0FBQyxPQUFPLEtBQUs7QUFDOUMsY0FBTSxLQUFLLEtBQUs7QUFDaEIsY0FBTSxLQUFLLEtBQUs7QUFDaEIsY0FBTSxTQUFTLEtBQUssS0FBSyxLQUFLO0FBRTlCLFlBQUksU0FBUyxJQUFJLEdBQUc7QUFDbEIsZ0JBQU0sZUFBZSxFQUFFLFlBQVk7QUFFbkMsY0FBSSxLQUFLLGFBQWEsS0FBSyxTQUFTLGdCQUFnQixlQUFlLE1BQU07QUFDdkUsZ0JBQUksS0FBSyxjQUFjLEdBQUc7QUFDeEIsbUJBQUssYUFBYTtBQUVsQixrQkFBSSxRQUFRLElBQUk7QUFDZCxxQkFBSyxVQUFVO0FBQ2YscUJBQUssVUFBVTtBQUFBLGNBQ2pCO0FBQ0Esb0JBQU0sV0FBVztBQUNqQixtQkFBSyxXQUFXLEVBQUUsR0FBRyxFQUFFLElBQUksSUFBSSxVQUFVLFNBQVM7QUFBQSxZQUNwRDtBQUNBO0FBQUEsVUFDRjtBQUdBLGdCQUFNLE9BQU8sS0FBSyxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEtBQUs7QUFDakIsZ0JBQU0sTUFBTSxLQUFLO0FBQ2pCLGdCQUFNLFFBQVEsS0FBSyxNQUFNO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxNQUFNO0FBR3pCLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEVBQUUsS0FBSztBQUM3QixnQkFBTSxPQUFPLEtBQUssSUFBSSxFQUFFLEtBQUs7QUFDN0IsZUFBSyxRQUFRLEVBQUUsSUFBSSxRQUFRLE9BQU8sUUFBUTtBQUMxQyxlQUFLLFFBQVEsRUFBRSxJQUFJLFFBQVEsT0FBTyxRQUFRO0FBRTFDLGdCQUFNLE1BQU0sTUFBTSxPQUFPLE1BQU07QUFDL0IsZ0JBQU0sTUFBTSxNQUFNLE9BQU8sTUFBTTtBQUMvQixnQkFBTSxLQUFLLEtBQUssU0FBUyxNQUFNLEtBQUssU0FBUztBQUM3QyxjQUFJLEtBQUssR0FBRztBQUNWLGlCQUFLLFVBQVUsT0FBTyxLQUFLO0FBQzNCLGlCQUFLLFVBQVUsT0FBTyxLQUFLO0FBQUEsVUFDN0I7QUFDQSxnQkFBTSxXQUFXO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFVBQUksS0FBSyxVQUFXO0FBQ3BCLFdBQUssWUFBWTtBQUNqQixZQUFNLFlBQVk7QUFFbEIsWUFBTSxVQUFXLEtBQUssT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE9BQU8sSUFBSztBQUMxRCxVQUFJLFNBQXFCO0FBQ3pCLFVBQUksS0FBSyxjQUFjLEtBQUssTUFBTSxlQUFlLFdBQVcsS0FBSyxNQUFNLGFBQWE7QUFDbEYsaUJBQVM7QUFBQSxNQUNYLFdBQVcsS0FBSyxjQUFjLEtBQUssTUFBTSxpQkFBaUIsV0FBVyxLQUFLLE1BQU0sZUFBZTtBQUM3RixpQkFBUztBQUFBLE1BQ1g7QUFFQSxZQUFNLGVBQWUsV0FBVyxTQUFTLElBQUksV0FBVyxXQUFXLElBQUk7QUFDdkUsWUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLLEtBQUssY0FBYyxFQUFFLENBQUM7QUFDckUsWUFBTSxZQUFZLEtBQUssTUFBTSxVQUFVLENBQUM7QUFDeEMsWUFBTSxjQUFjLFdBQVcsU0FBUyxNQUFNLFdBQVcsV0FBVyxNQUFNO0FBQzFFLFdBQUssUUFBUSxZQUFZLFlBQVk7QUFHckMsWUFBTSxPQUFPLFFBQVE7QUFDckIsWUFBTSxXQUFXLEtBQUssWUFBWSxLQUFLLE1BQU0sRUFBRSxLQUFLO0FBQ3BELFlBQU0sYUFBYSxXQUFXLE1BQU0sSUFBSSxXQUFXLFFBQVEsSUFBSSxTQUFTO0FBQ3hFLFlBQU0sZUFBZSxLQUFLLElBQUksT0FBTyxRQUFRLEtBQUssSUFBSSxLQUFLLGVBQWUsS0FBSyxNQUFNLEtBQUssQ0FBQyxDQUFDO0FBQzVGLFlBQU0sWUFBWSxLQUFLLFdBQVcsS0FBSyxNQUFNLEVBQUUsS0FBSztBQUVwRCxjQUFRO0FBQUEsUUFDTixHQUFHO0FBQUEsUUFDSCxlQUFlO0FBQUEsUUFDZixRQUFRLEtBQUssU0FBUztBQUFBLFFBQ3RCLGFBQWEsRUFBRSxHQUFHLEtBQUssYUFBYSxDQUFDLEtBQUssTUFBTSxFQUFFLEdBQUcsV0FBVztBQUFBLFFBQ2hFLFlBQVksRUFBRSxHQUFHLEtBQUssWUFBWSxDQUFDLEtBQUssTUFBTSxFQUFFLEdBQUcsS0FBSyxJQUFJLFdBQVcsS0FBSyxLQUFLLEVBQUU7QUFBQSxNQUNyRixDQUFDO0FBRUQsWUFBTSxTQUFzQjtBQUFBLFFBQzFCLFNBQVMsS0FBSyxNQUFNO0FBQUEsUUFDcEIsV0FBVyxLQUFLLE1BQU07QUFBQSxRQUN0QixTQUFTLEtBQUs7QUFBQSxRQUNkLGVBQWUsS0FBSztBQUFBLFFBQ3BCLFNBQVMsS0FBSztBQUFBLFFBQ2Q7QUFBQSxRQUNBO0FBQUEsUUFDQSxPQUFPLEtBQUs7QUFBQSxNQUNkO0FBRUEsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGFBQUssTUFBTSxNQUFNLG1CQUFtQixFQUFFLE9BQU8sQ0FBQztBQUFBLE1BQ2hELENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxXQUFXLEdBQVcsR0FBVyxPQUFlLE9BQXFCO0FBQzNFLFlBQU0sTUFBTSxLQUFLO0FBQUEsUUFDZixLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFVBQ3pCLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYO0FBQUEsVUFDQSxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQixDQUFDLEVBQUUsVUFBVSxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQUEsTUFDL0I7QUFDQSxXQUFLLE9BQU8sS0FBSyxFQUFFLE1BQU0sS0FBSyxNQUFNLE1BQU0sU0FBUyxLQUFLLENBQUM7QUFBQSxJQUMzRDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sT0FBTyxRQUFRO0FBQ3JCLFlBQU0sWUFBWSxLQUFLLFNBQVMsaUJBQWlCLE9BQU87QUFHeEQsV0FBSyxRQUFRLE1BQU07QUFDbkIsaUJBQVcsTUFBTSxLQUFLLE1BQU0sV0FBVztBQUNyQyxhQUFLLFFBQVEsVUFBVSxTQUFVLElBQUk7QUFDckMsYUFBSyxRQUFRLGdCQUFnQixHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUN2RCxhQUFLLFFBQVEsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUMxQyxhQUFLLFFBQVEsa0JBQWtCLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBRXpELGNBQU0sUUFBUSxLQUFLLE1BQU0sR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUNyQyxjQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUs7QUFDMUIsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFLO0FBQzFCLGNBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sR0FBRyxJQUFJLEVBQUUsQ0FBQztBQUM5QyxjQUFNLE9BQU8sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLEdBQUcsSUFBSSxFQUFFLENBQUM7QUFDOUMsY0FBTSxRQUFTLEtBQUssYUFBYSxLQUFNO0FBRXZDLGFBQUssUUFBUSxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQzFDLGlCQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixtQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0Isa0JBQU0sS0FBSyxHQUFHLEtBQU0sSUFBSSxPQUFPLE9BQVEsR0FBRztBQUMxQyxrQkFBTSxLQUFLLEdBQUcsS0FBTSxJQUFJLE9BQU8sT0FBUSxHQUFHO0FBQzFDLGtCQUFNLFFBQVEsUUFBUTtBQUN0QixrQkFBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxPQUFPLEdBQUcsSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUMxRSxrQkFBTSxLQUFLLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUssTUFBTSxPQUFPLEdBQUcsSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUMxRSxrQkFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixrQkFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixpQkFBSyxRQUFRLFlBQVksSUFBSSxJQUFJLElBQUksRUFBRTtBQUV2QyxpQkFBSyxRQUFRO0FBQUEsY0FDWDtBQUFBLGNBQ0E7QUFBQSxjQUNBLEtBQUssTUFBTSxJQUFJLE1BQU07QUFBQSxjQUNyQixLQUFLLE1BQU0sSUFBSSxNQUFNO0FBQUEsWUFDdkI7QUFDQSxpQkFBSyxRQUFRO0FBQUEsY0FDWDtBQUFBLGNBQ0E7QUFBQSxjQUNBLEtBQUssTUFBTSxJQUFJLE1BQU07QUFBQSxjQUNyQixLQUFLLE1BQU0sSUFBSSxNQUFNO0FBQUEsWUFDdkI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLFNBQVMsTUFBTTtBQUNwQixpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixjQUFNLE1BQU0sS0FBSyxJQUFJLEVBQUUsS0FBSztBQUM1QixjQUFNLE1BQU0sS0FBSyxJQUFJLEVBQUUsS0FBSztBQUM1QixjQUFNLGFBQWEsS0FBSyxtQkFBbUI7QUFHM0MsYUFBSyxTQUFTLFVBQVUsYUFBYSxJQUFJLEtBQUssYUFBYSxXQUFXLFVBQVUsYUFBYSxPQUFPLElBQUk7QUFDeEcsYUFBSyxTQUFTLGFBQWEsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFO0FBR3ZDLGNBQU0sUUFBUSxDQUFDLElBQUksSUFBSSxHQUFHO0FBQzFCLGlCQUFTLEtBQUssR0FBRyxLQUFLLE1BQU0sUUFBUSxNQUFNO0FBQ3hDLGdCQUFNLEtBQUssTUFBTSxFQUFFLEtBQUssWUFBWSxJQUFJLE9BQU87QUFDL0MsZ0JBQU0sS0FBSyxNQUFNLEVBQUUsSUFBSSxRQUFRLFlBQVksSUFBSSxPQUFPO0FBQ3RELGdCQUFNLFFBQVMsT0FBTyxLQUFLLFFBQVMsYUFBYSxPQUFPO0FBRXhELHFCQUFXLFFBQVEsQ0FBQyxJQUFJLENBQUMsR0FBRztBQUMxQixrQkFBTSxPQUFPO0FBQ2IscUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLG9CQUFNLEtBQU0sSUFBSSxPQUFRLEtBQUs7QUFDN0Isb0JBQU0sTUFBTyxJQUFJLFFBQVEsT0FBUSxLQUFLO0FBQ3RDLG9CQUFNLE1BQU0sS0FBSyxJQUFJLEVBQUUsSUFBSTtBQUMzQixvQkFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLElBQUksS0FBSztBQUNoQyxvQkFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLElBQUk7QUFDM0Isb0JBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxJQUFJLEtBQUs7QUFHaEMsb0JBQU0sTUFBTSxJQUFJLElBQUksV0FBVyxJQUFJLElBQUksVUFBVztBQUNsRCxtQkFBSyxTQUFTLFVBQVUsR0FBRyxLQUFLLEtBQUs7QUFDckMsbUJBQUssU0FBUztBQUFBLGdCQUNaLEVBQUUsSUFBSSxNQUFNLE1BQU0sTUFBTTtBQUFBLGdCQUN4QixFQUFFLElBQUksTUFBTSxNQUFNLE1BQU07QUFBQSxnQkFDeEIsRUFBRSxJQUFJLE1BQU0sTUFBTSxNQUFNO0FBQUEsZ0JBQ3hCLEVBQUUsSUFBSSxNQUFNLE1BQU0sTUFBTTtBQUFBLGNBQzFCO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFdBQUssYUFBYSxNQUFNO0FBQ3hCLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLGNBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLO0FBQzVCLGNBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxLQUFLO0FBQzVCLGNBQU0sUUFBUSxxQkFBcUI7QUFDbkMsY0FBTSxRQUFRO0FBQ2QsY0FBTSxXQUFXLENBQUMsSUFBWSxJQUFZLElBQVksSUFBWSxNQUFjLFFBQVEsTUFBTTtBQUM1RixnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxnQkFBTSxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sS0FBSztBQUNsQyxlQUFLLGFBQWEsVUFBVSxNQUFNLEtBQUs7QUFDdkMsZUFBSyxhQUFhLFVBQVU7QUFDNUIsZUFBSyxhQUFhLE9BQU8sS0FBSyxHQUFHO0FBQ2pDLGVBQUssYUFBYSxPQUFPLEtBQUssR0FBRztBQUNqQyxlQUFLLGFBQWEsT0FBTyxLQUFLLEdBQUc7QUFDakMsZUFBSyxhQUFhLE9BQU8sS0FBSyxHQUFHO0FBQ2pDLGVBQUssYUFBYSxVQUFVO0FBQzVCLGVBQUssYUFBYSxTQUFTO0FBQUEsUUFDN0I7QUFHQSxpQkFBUyxDQUFDLFFBQVEsS0FBSyxRQUFRLEtBQUssQ0FBQyxRQUFRLEtBQUssUUFBUSxLQUFLLFFBQVUsQ0FBQztBQUUxRSxpQkFBUyxDQUFDLE9BQU8sR0FBRyxDQUFDLE9BQU8sT0FBTyxTQUFVLENBQUM7QUFDOUMsaUJBQVMsQ0FBQyxRQUFRLEdBQUcsSUFBSSxDQUFDLFFBQVEsR0FBRyxJQUFJLFNBQVUsSUFBSTtBQUV2RCxpQkFBUyxHQUFHLE9BQU8sQ0FBQyxPQUFPLE9BQU8sVUFBVSxDQUFDO0FBQzdDLGlCQUFTLEdBQUcsUUFBUSxHQUFHLENBQUMsUUFBUSxHQUFHLElBQUksVUFBVSxJQUFJO0FBR3JELGFBQUssYUFBYSxVQUFVLFFBQVUsQ0FBQztBQUN2QyxhQUFLLGFBQWEsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLENBQUM7QUFDeEMsYUFBSyxhQUFhLFVBQVUsVUFBVSxDQUFDO0FBQ3ZDLGFBQUssYUFBYSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsQ0FBQztBQUN4QyxhQUFLLGFBQWEsVUFBVSxVQUFVLElBQUk7QUFDMUMsYUFBSyxhQUFhLFdBQVcsRUFBRSxJQUFJLEtBQUssRUFBRSxJQUFJLEtBQUssR0FBRztBQUFBLE1BQ3hEO0FBR0EsaUJBQVcsTUFBTSxLQUFLLGVBQWU7QUFDbkMsY0FBTSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQ3RCLGNBQU0sS0FBSyxHQUFHLEtBQUssR0FBRztBQUN0QixjQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksRUFBRSxLQUFLO0FBQ2xDLGNBQU0sS0FBSyxDQUFDLEtBQUs7QUFDakIsY0FBTSxLQUFLLEtBQUs7QUFFaEIsbUJBQVcsVUFBVSxDQUFDLEtBQUssR0FBRyxFQUFFLEdBQUc7QUFDakMsZUFBSyxTQUFTLFVBQVUsV0FBVyxJQUFJLE1BQU0sR0FBRyxTQUFVLFdBQVcsSUFBSSxPQUFPLElBQUk7QUFDcEYsZ0JBQU0sUUFBUTtBQUNkLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBTSxLQUFLLElBQUk7QUFDZixrQkFBTSxNQUFNLElBQUksUUFBUTtBQUN4QixrQkFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQ3ZDLGtCQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxFQUFFLElBQUk7QUFDdkMsaUJBQUssU0FBUztBQUFBLGNBQ1osR0FBRyxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQUEsY0FDdkIsR0FBRyxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQUEsY0FDdkIsR0FBRyxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQUEsY0FDdkIsR0FBRyxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQUEsWUFDekI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUVBLGNBQU0sUUFBUyxLQUFLLGFBQWEsTUFBTztBQUN4QyxhQUFLLFNBQVMsVUFBVSxVQUFVLElBQUk7QUFDdEMsYUFBSyxTQUFTLFdBQVcsR0FBRyxLQUFLLEtBQUssT0FBTyxHQUFHLEtBQUssS0FBSyxPQUFPLEdBQUc7QUFBQSxNQUN0RTtBQUdBLFdBQUssUUFBUSxNQUFNO0FBQ25CLGlCQUFXLE1BQU0sS0FBSyxPQUFPO0FBQzNCLGFBQUssUUFBUSxVQUFVLEdBQUcsVUFBVSxHQUFHLEtBQUs7QUFDNUMsYUFBSyxRQUFRLGFBQWEsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUM1QztBQUNBLFdBQUssU0FBUyxTQUFTLElBQUksS0FBSyxJQUFJLEtBQUssYUFBYSxHQUFHLElBQUksSUFBSTtBQUdqRSxXQUFLLFdBQVcsTUFBTTtBQUN0QixVQUFJLEtBQUssV0FBVyxNQUFNO0FBQ3hCLGFBQUssV0FBVyxVQUFVLFFBQVUsS0FBSyxRQUFRO0FBQ2pELGFBQUssV0FBVyxTQUFTLEdBQUcsR0FBRyxhQUFhLFlBQVk7QUFHeEQsYUFBSyxXQUFXLFVBQVUsVUFBVSxLQUFLLFdBQVcsSUFBSTtBQUN4RCxjQUFNLFFBQVMsS0FBSyxhQUFhLEtBQU07QUFDdkMsaUJBQVMsSUFBSSxJQUFJLElBQUksR0FBRyxLQUFLO0FBQzNCLGVBQUssV0FBVyxZQUFZLElBQUksTUFBTSxPQUFPLE1BQU8sSUFBSSxJQUFLLEtBQUssS0FBSyxHQUFHO0FBQUEsUUFDNUU7QUFBQSxNQUNGO0FBR0EsV0FBSyxZQUFZLE1BQU07QUFHdkIsZUFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLFFBQVEsUUFBUSxLQUFLO0FBQzVDLGNBQU0sSUFBSSxLQUFLLFFBQVEsQ0FBQztBQUN4QixjQUFNLFFBQVEsZUFBZSxDQUFDO0FBQzlCLGNBQU0sTUFBTSxLQUFLLGFBQWEsQ0FBQztBQUMvQixZQUFJLEVBQUUsWUFBWSxNQUFNLElBQUksTUFBTSxFQUFFO0FBQ3BDLFlBQUksRUFBRSxZQUFZLE1BQU0sSUFBSSxNQUFNLEVBQUU7QUFHcEMsWUFBSSxLQUFLLFdBQVcsS0FBSztBQUN2QixlQUFLLFlBQVksVUFBVSxVQUFVLEtBQUssV0FBVyxJQUFJO0FBQ3pELGVBQUssWUFBWSxXQUFXLE1BQU0sSUFBSSxNQUFNLElBQUksRUFBRTtBQUNsRCxlQUFLLFlBQVksVUFBVSxTQUFVLEtBQUssV0FBVyxJQUFJO0FBQ3pELGVBQUssWUFBWSxXQUFXLE1BQU0sSUFBSSxNQUFNLElBQUksRUFBRTtBQUFBLFFBQ3BEO0FBQUEsTUFDRjtBQUdBLGlCQUFXLEtBQUssS0FBSyxXQUFXO0FBQzlCLGNBQU0sTUFBTTtBQUNaLGNBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxXQUFXO0FBQ2xDLGNBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxXQUFXO0FBRWxDLGFBQUssWUFBWSxVQUFVLEtBQUssVUFBVSxDQUFDO0FBQzNDLGFBQUssWUFBWSxZQUFZLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLE1BQU0sS0FBSyxFQUFFLElBQUksTUFBTSxHQUFHO0FBRXZFLGFBQUssWUFBWSxVQUFVLEtBQUssU0FBVSxDQUFDO0FBQzNDLGFBQUssWUFBWSxZQUFZLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxJQUFJLE1BQU0sS0FBSyxFQUFFLElBQUksTUFBTSxHQUFHO0FBQ3ZFLGFBQUssWUFBWSxVQUFVLFVBQVUsQ0FBQztBQUN0QyxhQUFLLFlBQVksV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEdBQUc7QUFFekMsWUFBSSxLQUFLLFdBQVcsTUFBTTtBQUN4QixlQUFLLFlBQVksVUFBVSxHQUFHLFVBQVUsS0FBSyxXQUFXLEdBQUc7QUFDM0QsZUFBSyxZQUFZLGFBQWEsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFO0FBQUEsUUFDNUM7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLFdBQVcsTUFBTTtBQUN4QixhQUFLLFlBQVksVUFBVSxLQUFLLFVBQVUsS0FBSyxXQUFXLElBQUk7QUFDOUQsYUFBSyxZQUFZLGFBQWEsS0FBSyxPQUFPLEtBQUssT0FBTyxFQUFFO0FBQ3hELGFBQUssWUFBWSxVQUFVLFVBQVUsS0FBSyxXQUFXLElBQUk7QUFDekQsYUFBSyxZQUFZLFdBQVcsS0FBSyxNQUFNLEtBQUssR0FBRyxLQUFLLE1BQU0sS0FBSyxHQUFHLEVBQUU7QUFBQSxNQUN0RTtBQUdBLFVBQUksS0FBSyxnQkFBZ0IsR0FBRztBQUMxQixjQUFNLEtBQUssS0FBSyxRQUFRLEtBQUssV0FBVztBQUN4QyxjQUFNLEtBQUssS0FBSyxRQUFRLEtBQUssV0FBVztBQUN4QyxjQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksRUFBRSxLQUFLO0FBQ2xDLGNBQU0sS0FBSyxDQUFDLEtBQUs7QUFDakIsY0FBTSxLQUFLLEtBQUs7QUFDaEIsYUFBSyxZQUFZLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDNUMsY0FBTSxRQUFRO0FBQ2QsWUFBSSxLQUFLLEtBQUssV0FBVztBQUN6QixZQUFJLEtBQUssS0FBSyxXQUFXO0FBQ3pCLGlCQUFTLElBQUksR0FBRyxLQUFLLE9BQU8sS0FBSztBQUMvQixnQkFBTSxJQUFJLElBQUk7QUFDZCxnQkFBTSxNQUFNLElBQUksUUFBUyxJQUFJLE1BQU0sSUFBSSxLQUFLLE1BQU87QUFDbkQsZ0JBQU0sS0FBSyxLQUFLLFdBQVcsSUFBSSxLQUFLLElBQUksS0FBSztBQUM3QyxnQkFBTSxLQUFLLEtBQUssV0FBVyxJQUFJLEtBQUssSUFBSSxLQUFLO0FBQzdDLGVBQUssWUFBWSxZQUFZLElBQUksSUFBSSxJQUFJLEVBQUU7QUFDM0MsZUFBSztBQUNMLGVBQUs7QUFBQSxRQUNQO0FBQUEsTUFDRjtBQUdBLFdBQUssU0FBUyxNQUFNO0FBQ3BCLFVBQUksS0FBSyxlQUFlLEtBQUssWUFBWSxZQUFZLE1BQU07QUFDekQsY0FBTSxVQUFVLEtBQUssUUFBUSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDeEQsY0FBTSxVQUFVLEtBQUssUUFBUSxLQUFLLElBQUksS0FBSyxTQUFTLElBQUk7QUFDeEQsY0FBTSxLQUFLLEtBQUssWUFBWTtBQUM1QixjQUFNLEtBQUssS0FBSyxZQUFZO0FBQzVCLGNBQU0sYUFBYSxLQUFLLFlBQVksU0FBUyxNQUFNLFVBQVc7QUFFOUQsY0FBTSxZQUFZLEtBQUssWUFBWSxZQUFZLE9BQU8sSUFBSTtBQUMxRCxpQkFBUyxJQUFJLEdBQUcsSUFBSSxXQUFXLEtBQUs7QUFDbEMsZUFBSyxTQUFTLFVBQVUsS0FBSyxZQUFZLE9BQU8sS0FBSyxZQUFZLFNBQVM7QUFDMUUsZ0JBQU0sT0FBTztBQUNiLGNBQUksS0FBSztBQUNULGNBQUksS0FBSztBQUNULG1CQUFTLElBQUksR0FBRyxLQUFLLE1BQU0sS0FBSztBQUM5QixrQkFBTSxJQUFJLElBQUk7QUFDZCxrQkFBTSxTQUFTLElBQUksT0FBUSxLQUFLLElBQUksS0FBSyxhQUFhLEtBQUssSUFBSSxJQUFJLElBQUksRUFBRSxJQUFJLElBQUs7QUFDbEYsa0JBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxJQUFJLFNBQVMsQ0FBQyxJQUFJO0FBQ2hELGtCQUFNLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxTQUFTLENBQUMsSUFBSSxTQUFTO0FBQ3pELGlCQUFLLFNBQVMsWUFBWSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3hDLGlCQUFLO0FBQ0wsaUJBQUs7QUFBQSxVQUNQO0FBQUEsUUFDRjtBQUVBLGFBQUssU0FBUyxVQUFVLFVBQVUsTUFBTSxLQUFLLFlBQVksU0FBUztBQUNsRSxhQUFLLFNBQVMsV0FBVyxTQUFTLFNBQVMsSUFBSSxLQUFLLElBQUksS0FBSyxhQUFhLEVBQUUsSUFBSSxHQUFHO0FBQ25GLGFBQUssU0FBUyxXQUFXLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDcEM7QUFHQSxZQUFNLE9BQU8sS0FBSyxNQUFNLEtBQUssYUFBYSxFQUFFO0FBQzVDLFlBQU0sT0FBTyxLQUFLLE1BQU0sS0FBSyxhQUFhLEVBQUU7QUFDNUMsV0FBSyxZQUFZO0FBQUEsUUFDZixRQUFRLE9BQU8sSUFBSSxFQUFFLFNBQVMsR0FBRyxHQUFHLENBQUMsSUFBSSxPQUFPLElBQUksRUFBRSxTQUFTLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDeEU7QUFFQSxZQUFNLFlBQVksZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxHQUFHLEtBQUssT0FBTyxHQUFHLEdBQUcsQ0FBQztBQUMvRSxZQUFNLFVBQVUsS0FBSyxNQUFNLFFBQVEsT0FBTyxLQUFLLE1BQU0sU0FBUyxNQUFNLE1BQU07QUFDMUUsV0FBSyxXQUFXLFFBQVEsS0FBSyxJQUFJLEdBQUcsVUFBVSxTQUFTO0FBQ3ZELFdBQUssV0FBVyxhQUFhLFlBQVksT0FBTyxXQUFXLFFBQVE7QUFDbkUsV0FBSyxZQUFZLFFBQVEsUUFBUSxLQUFLLE1BQU0sWUFBWSxHQUFHLENBQUMsR0FBRztBQUUvRCxXQUFLLFdBQVcsU0FBUyxLQUFLLFdBQVcsT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLFdBQVcsT0FBTyxHQUFHLElBQUksQ0FBQztBQUc1RixZQUFNLFlBQVkscUJBQXFCLEtBQUssT0FBTyxLQUFLLE9BQU8sS0FBSyxTQUFTLFNBQVM7QUFDdEYsWUFBTSxXQUNKLEtBQUssTUFBTSxVQUFVLEdBQUcsVUFBVSxDQUFDLElBQUksT0FDbkMsS0FBSyxNQUFNLFVBQVUsR0FBRyxVQUFVLENBQUMsSUFDbkMsS0FBSyxNQUFNLEtBQUssTUFBTSxLQUFLLElBQUksS0FBSyxPQUFPLEtBQUssTUFBTSxLQUFLLElBQUksS0FBSyxLQUFLO0FBQy9FLFdBQUssb0JBQW9CLE1BQU07QUFDL0IsWUFBTSxNQUFNLEtBQUssY0FBYztBQUMvQixZQUFNLE1BQU0sS0FBSyxjQUFjO0FBQy9CLFlBQU0sT0FBTztBQUNiLFdBQUssb0JBQW9CLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDakQsV0FBSyxvQkFBb0I7QUFBQSxRQUN2QjtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU0sS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUFBLFFBQzNCLE1BQU0sS0FBSyxJQUFJLFFBQVEsSUFBSTtBQUFBLE1BQzdCO0FBQ0EsV0FBSyxvQkFBb0IsVUFBVSxHQUFHLFNBQVUsQ0FBQztBQUNqRCxXQUFLLG9CQUFvQjtBQUFBLFFBQ3ZCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTSxLQUFLLElBQUksUUFBUSxJQUFJO0FBQUEsUUFDM0IsTUFBTSxLQUFLLElBQUksUUFBUSxJQUFJO0FBQUEsTUFDN0I7QUFDQSxXQUFLLG9CQUFvQixVQUFVLFVBQVUsQ0FBQztBQUM5QyxXQUFLLG9CQUFvQixXQUFXLEtBQUssS0FBSyxDQUFDO0FBQUEsSUFDakQ7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLHlCQUFtQjtBQUFBLFFBQ2pCLFFBQVEsS0FBSyxZQUFZLGVBQWU7QUFBQSxRQUN4QyxTQUFTLEtBQUssTUFBTTtBQUFBLFFBQ3BCLFdBQVcsS0FBSyxNQUFNO0FBQUEsUUFDdEIsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPO0FBQUEsUUFDUCxNQUFNLEtBQUssTUFBTSxLQUFLLElBQUk7QUFBQSxRQUMxQixTQUFTLEtBQUs7QUFBQSxRQUNkLFlBQVksS0FBSyxNQUFNLEtBQUssYUFBYSxFQUFFLElBQUk7QUFBQSxRQUMvQyxVQUFVLEtBQUssTUFBTSxLQUFLLFdBQVcsR0FBRyxJQUFJO0FBQUEsUUFDNUMsV0FBVyxRQUFRLEVBQUUsU0FBUztBQUFBLFFBQzlCLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFVBQ3hCLEdBQUcsS0FBSyxNQUFNLEtBQUssS0FBSztBQUFBLFVBQ3hCLElBQUksS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLFVBQzFCLElBQUksS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLFVBQzFCLE9BQU8sS0FBSyxNQUFNLEtBQUssWUFBWSxHQUFHLElBQUk7QUFBQSxVQUMxQyxVQUFVLEtBQUssYUFBYTtBQUFBLFFBQzlCO0FBQUEsUUFDQSxhQUFhLEtBQUssUUFBUTtBQUFBLFFBQzFCLGVBQWUsS0FBSyxjQUFjO0FBQUEsTUFDcEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGOzs7QUkxaERBLE1BQUFDLGlCQUFtQjtBQU9aLE1BQU0sa0JBQU4sY0FBOEIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDeEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLGlCQUFpQjtBQUFBLElBQ3pCO0FBQUEsSUFFQSxLQUFLLE1BQXFDO0FBQ3hDLFdBQUssU0FBUyxLQUFLLFVBQVU7QUFBQSxRQUMzQixTQUFTO0FBQUEsUUFDVCxXQUFXO0FBQUEsUUFDWCxTQUFTO0FBQUEsUUFDVCxlQUFlO0FBQUEsUUFDZixTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixjQUFjO0FBQUEsUUFDZCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUVBLFNBQWU7QUFDYixZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixXQUFLLFFBQVEsS0FBSyxtQkFBbUIsU0FBUztBQUM5QyxXQUFLLFlBQVksS0FBSyxJQUFJLFdBQVcsR0FBRyxHQUFHLE9BQU8sUUFBUSxjQUFjLEVBQUUsVUFBVSxHQUFHLENBQUM7QUFDeEYsV0FBSyxVQUFVLGFBQWEsTUFBTSxJQUFJO0FBRXRDLFdBQUssT0FBTyxLQUFLLElBQUksVUFBVSxRQUFRLEdBQUcsU0FBUyxDQUFDO0FBQ3BELFdBQUssWUFBWTtBQUVqQixXQUFLLGdCQUFnQixNQUFNO0FBQ3pCLGFBQUssVUFBVSxRQUFRLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTSxNQUFNO0FBQzFELGFBQUssS0FBSyxZQUFZLEtBQUssTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLFNBQVMsQ0FBQztBQUNqRSxhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBQzFDLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxZQUFJLEtBQUssY0FBZSxNQUFLLE1BQU0sSUFBSSxVQUFVLEtBQUssYUFBYTtBQUFBLE1BQ3JFLENBQUM7QUFFRCxZQUFNLE9BQU8sUUFBUTtBQUNyQix5QkFBbUI7QUFBQSxRQUNqQixRQUFRLEtBQUssT0FBTyxXQUFXLE9BQU8sU0FBUyxZQUFZO0FBQUEsUUFDM0QsU0FBUyxLQUFLLE9BQU87QUFBQSxRQUNyQixXQUFXLEtBQUssT0FBTztBQUFBLFFBQ3ZCLE9BQU8sS0FBSyxPQUFPO0FBQUEsUUFDbkIsT0FBTztBQUFBLFFBQ1AsTUFBTSxLQUFLLE1BQU0sS0FBSyxPQUFPLGFBQWE7QUFBQSxRQUMxQyxTQUFTLEtBQUssT0FBTztBQUFBLFFBQ3JCLFlBQVksS0FBSyxNQUFNLEtBQUssT0FBTyxVQUFVLEVBQUUsSUFBSTtBQUFBLFFBQ25ELFVBQVU7QUFBQSxRQUNWLFdBQVcsS0FBSyxTQUFTO0FBQUEsUUFDekIsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsSUFBSSxHQUFHLElBQUksR0FBRyxPQUFPLEdBQUcsVUFBVSxNQUFNO0FBQUEsUUFDOUQsYUFBYTtBQUFBLFFBQ2IsZUFBZTtBQUFBLE1BQ2pCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLEtBQUssVUFBVSxJQUFJO0FBQ3hCLFlBQU0sT0FBTyxRQUFRO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFFL0IsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDbkQsWUFBTSxTQUFTLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFHbkQsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFNBQUcsVUFBVSxRQUFVLElBQUk7QUFDM0IsU0FBRyxnQkFBZ0IsQ0FBQyxTQUFTLEdBQUcsQ0FBQyxTQUFTLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFDL0QsU0FBRyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQzNCLFNBQUcsa0JBQWtCLENBQUMsU0FBUyxHQUFHLENBQUMsU0FBUyxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQ2pFLFdBQUssS0FBSyxJQUFJLEVBQUU7QUFFaEIsWUFBTSxlQUFlLEtBQUssT0FBTyxXQUFXLE9BQU87QUFHbkQsWUFBTSxjQUNKLEtBQUssT0FBTyxXQUFXLFNBQ25CLFlBQ0EsS0FBSyxPQUFPLFdBQVcsV0FDdkIsWUFDQTtBQUNOLFlBQU0sY0FDSixLQUFLLE9BQU8sV0FBVyxTQUNuQixpQ0FDQSxLQUFLLE9BQU8sV0FBVyxXQUN2QixtQ0FDQTtBQUVOLFlBQU0sVUFBVSxDQUFDLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFDOUMsWUFBTSxTQUFTLEtBQUssSUFBSTtBQUFBLFFBQ3RCO0FBQUEsUUFDQTtBQUFBLFFBQ0EsZUFBZSwwQkFBMEIsR0FBRyxLQUFLLE9BQU8sVUFBVSxZQUFZLENBQUM7QUFBQSxRQUMvRTtBQUFBLFVBQ0UsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQjtBQUFBLE1BQ0YsRUFBRSxVQUFVLEdBQUc7QUFDZixXQUFLLEtBQUssSUFBSSxNQUFNO0FBRXBCLFlBQU0sWUFBWSxLQUFLLElBQUksS0FBSyxHQUFHLFdBQVcsVUFBVSxLQUFLLEtBQUssYUFBYTtBQUFBLFFBQzdFLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixXQUFLLEtBQUssSUFBSSxTQUFTO0FBR3ZCLFlBQU0sU0FBUyxXQUFXLFVBQVUsS0FBSztBQUN6QyxZQUFNLFVBQVUsS0FBSyxNQUFPLEtBQUssT0FBTyxnQkFBZ0IsS0FBSyxJQUFJLEdBQUcsS0FBSyxPQUFPLE9BQU8sSUFBSyxHQUFHO0FBQy9GLFlBQU0sWUFBWSxTQUFTLEtBQUssT0FBTyxRQUFRLFFBQVEsQ0FBQyxDQUFDLDJCQUFzQixPQUFPLHVCQUFrQixLQUFLLE9BQU8sS0FBSywrQkFBMEIsS0FBSyxNQUFNO0FBQzlKLFlBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxHQUFHLFFBQVEsV0FBVztBQUFBLFFBQ25ELFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixXQUFLLEtBQUssSUFBSSxRQUFRO0FBR3RCLFlBQU0sYUFBYSxVQUFVLFVBQVUsS0FBSztBQUM1QyxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxZQUFZLDZDQUF3QztBQUFBLFFBQ3JGLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixXQUFLLEtBQUssSUFBSSxTQUFTO0FBRXZCLFlBQU0sV0FNRDtBQUFBLFFBQ0g7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLE9BQU87QUFBQSxVQUNQLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxRQUNSO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFFBQ1I7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsUUFDUjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLFVBQVUsVUFBVSxLQUFLO0FBQy9CLFlBQU0sUUFBUSxLQUFLLE9BQU8sU0FBUyxLQUFLLFVBQVUsS0FBSyxDQUFDO0FBQ3hELFlBQU0sUUFBUSxVQUFVLE1BQU07QUFDOUIsWUFBTSxRQUFRLGNBQWMsVUFBVSxLQUFLO0FBRTNDLGVBQVMsUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUN6QixjQUFNLE1BQU0sSUFBSSxNQUFNLFFBQVE7QUFDOUIsY0FBTSxRQUFRLEtBQUssU0FBUyxFQUFFLEdBQUc7QUFDakMsY0FBTSxZQUFZLEtBQUssVUFBVSxFQUFFO0FBRW5DLGNBQU0sU0FBUyxLQUFLLElBQUksU0FBUztBQUNqQyxjQUFNLFdBQVcsQ0FBQyxVQUFtQjtBQUNuQyxpQkFBTyxNQUFNO0FBQ2IsaUJBQU8sVUFBVSxRQUFRLFVBQVcsU0FBUyxZQUFZLFVBQVcsU0FBVSxJQUFJO0FBQ2xGLGlCQUFPLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUMvRCxpQkFBTyxVQUFVLEdBQUcsUUFBUSxVQUFXLFlBQVksV0FBVyxTQUFVLENBQUM7QUFDekUsaUJBQU8sa0JBQWtCLENBQUMsUUFBUSxHQUFHLENBQUMsUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQUEsUUFDbkU7QUFDQSxpQkFBUyxLQUFLO0FBRWQsY0FBTSxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsQ0FBQyxRQUFRLEtBQUssVUFBVSxLQUFLLEtBQUssRUFBRSxJQUFJO0FBQzFFLGNBQU0sYUFBYSxVQUFVLEtBQUs7QUFDbEMsY0FBTSxRQUFRLEtBQUssSUFBSSxhQUFhLFFBQVEsT0FBTyxhQUFhLFFBQVEsTUFBTTtBQUM5RSxnQkFBUSxTQUFTLEtBQUs7QUFFdEIsY0FBTSxVQUFVLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQyxRQUFRLEtBQUssVUFBVSxLQUFLLEtBQUssRUFBRSxPQUFPO0FBQUEsVUFDMUUsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVLEVBQUUsT0FBTyxRQUFRLEdBQUc7QUFBQSxRQUNoQyxDQUFDLEVBQUUsVUFBVSxHQUFHO0FBRWhCLGNBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxHQUFHLFVBQVUsS0FBSyxJQUFJLEVBQUUsTUFBTTtBQUFBLFVBQzFELFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVSxFQUFFLE9BQU8sUUFBUSxHQUFHO0FBQUEsUUFDaEMsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUVoQixjQUFNLGNBQWMsUUFDaEIsYUFDQSxXQUFXLEVBQUUsSUFBSSxJQUFJLEVBQUUsU0FBUyxJQUFJLFVBQVUsUUFBUTtBQUMxRCxjQUFNLGNBQWMsUUFBUSxZQUFZLFlBQVksWUFBWTtBQUNoRSxjQUFNLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxRQUFRLEtBQUssVUFBVSxLQUFLLEtBQUssYUFBYTtBQUFBLFVBQy9FLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUVoQixjQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsSUFBSSxPQUFPLENBQUMsUUFBUSxTQUFTLFNBQVMsU0FBUyxTQUFTLENBQUM7QUFDekYsWUFBSSxDQUFDLFNBQVMsV0FBVztBQUN2QixlQUFLLFFBQVEsT0FBTyxLQUFLO0FBQ3pCLGVBQUssZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzNDLGVBQUssR0FBRyxlQUFlLE1BQU0sU0FBUyxJQUFJLENBQUM7QUFDM0MsZUFBSyxHQUFHLGNBQWMsTUFBTSxTQUFTLEtBQUssQ0FBQztBQUMzQyxlQUFLLEdBQUcsZUFBZSxNQUFNO0FBQzNCLGtCQUFNLFNBQVM7QUFDZixrQkFBTSxVQUFVLFFBQVE7QUFDeEIsZ0JBQUksQ0FBQyxRQUFRLFNBQVMsRUFBRSxHQUFHLEtBQUssUUFBUSxVQUFVLEVBQUUsTUFBTTtBQUN4RCxzQkFBUTtBQUFBLGdCQUNOLEdBQUc7QUFBQSxnQkFDSCxRQUFRLFFBQVEsU0FBUyxFQUFFO0FBQUEsZ0JBQzNCLFVBQVUsRUFBRSxHQUFHLFFBQVEsVUFBVSxDQUFDLEVBQUUsR0FBRyxHQUFHLEtBQUs7QUFBQSxjQUNqRCxDQUFDO0FBQ0QsbUJBQUssWUFBWTtBQUFBLFlBQ25CO0FBQUEsVUFDRixDQUFDO0FBQUEsUUFDSDtBQUNBLGFBQUssS0FBSyxJQUFJLElBQUk7QUFBQSxNQUNwQixDQUFDO0FBR0QsWUFBTSxPQUFPLFNBQVMsS0FBSyxVQUFVLEtBQUs7QUFDMUMsWUFBTSxVQUFVLENBQ2QsSUFDQSxPQUNBLE1BQ0EsV0FDQSxZQUNHO0FBQ0gsY0FBTSxLQUFLLFVBQVUsTUFBTTtBQUMzQixjQUFNLEtBQUssVUFBVSxLQUFLO0FBQzFCLGNBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixjQUFNLE9BQU8sQ0FBQyxRQUFpQjtBQUM3QixZQUFFLE1BQU07QUFDUixZQUFFLFVBQVUsTUFBTSxZQUFZLE1BQU0sQ0FBQztBQUNyQyxZQUFFLGdCQUFnQixDQUFDLEtBQUssR0FBRyxDQUFDLEtBQUssR0FBRyxJQUFJLElBQUksRUFBRTtBQUM5QyxZQUFFLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDMUIsWUFBRSxrQkFBa0IsQ0FBQyxLQUFLLEdBQUcsQ0FBQyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFBQSxRQUNsRDtBQUNBLGFBQUssS0FBSztBQUNWLGNBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFVBQ25DLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRztBQUNoQixjQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsSUFBSSxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUM7QUFDN0MsVUFBRSxRQUFRLElBQUksRUFBRTtBQUNoQixVQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUN4QyxVQUFFLEdBQUcsZUFBZSxNQUFNLEtBQUssSUFBSSxDQUFDO0FBQ3BDLFVBQUUsR0FBRyxjQUFjLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFDcEMsVUFBRSxHQUFHLGVBQWUsTUFBTTtBQUN4QixnQkFBTSxVQUFVO0FBQ2hCLGtCQUFRO0FBQUEsUUFDVixDQUFDO0FBQ0QsYUFBSyxLQUFLLElBQUksQ0FBQztBQUFBLE1BQ2pCO0FBRUEsY0FBUSxNQUFNLGdCQUFnQixTQUFVLFNBQVUsTUFBTTtBQUN0RCxhQUFLLE1BQU0sTUFBTSxlQUFlLEVBQUUsU0FBUyxLQUFLLE9BQU8sUUFBUSxDQUFDO0FBQUEsTUFDbEUsQ0FBQztBQUVELFVBQUksY0FBYztBQUNoQixnQkFBUSxLQUFLLGNBQWMsVUFBVSxVQUFVLE1BQU07QUFDbkQsZUFBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLFFBQy9CLENBQUM7QUFBQSxNQUNILE9BQU87QUFDTCxnQkFBUSxLQUFLLHNCQUFpQixVQUFVLFVBQVUsTUFBTTtBQUN0RCxlQUFLLE1BQU0sTUFBTSxlQUFlLEVBQUUsU0FBUyxLQUFLLE9BQU8sVUFBVSxFQUFFLENBQUM7QUFBQSxRQUN0RSxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVBLE9BQU8sT0FBZSxPQUFxQjtBQUN6QyxZQUFNLEtBQUssS0FBSyxJQUFJLFFBQVEsS0FBTSxJQUFJO0FBQ3RDLFdBQUssVUFBVSxpQkFBaUIsS0FBSztBQUNyQyxXQUFLLFVBQVUsaUJBQWlCLEtBQUs7QUFBQSxJQUN2QztBQUFBLEVBQ0Y7OztBQ3JUQSxNQUFBQyxpQkFBbUI7QUFNWixNQUFNLGFBQU4sY0FBeUIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbkM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsVUFBVTtBQUFBLElBQ1YsV0FBVztBQUFBLElBQ1g7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLFlBQVk7QUFBQSxJQUNwQjtBQUFBLElBRUEsT0FBYTtBQUNYLFdBQUssV0FBVztBQUNoQixXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRUEsU0FBZTtBQUNiLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBQy9CLFdBQUssUUFBUSxLQUFLLG1CQUFtQixTQUFTO0FBRzlDLFdBQUssWUFBWSxLQUFLLElBQUksV0FBVyxHQUFHLEdBQUcsT0FBTyxRQUFRLGNBQWMsRUFBRSxVQUFVLEdBQUcsQ0FBQztBQUN4RixXQUFLLFVBQVUsYUFBYSxNQUFNLElBQUk7QUFHdEMsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTO0FBRWxDLFdBQUssVUFBVSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsWUFBWSxFQUFFLFNBQVMsSUFBSTtBQUMvRCxXQUFLLFdBQVcsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFlBQVksRUFBRSxTQUFTLElBQUk7QUFDaEUsV0FBSyxPQUFPLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxRQUFRLEVBQUUsU0FBUyxZQUFZLGtCQUFrQixTQUFTLEVBQUUsU0FBUyxJQUFJO0FBRzFHLFdBQUssU0FBUyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDckMsV0FBSyxRQUFRO0FBRWIsV0FBSyxPQUFPO0FBQ1osV0FBSyxnQkFBZ0IsTUFBTSxLQUFLLE9BQU87QUFDdkMsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFFMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQUEsUUFDN0M7QUFBQSxNQUNGLENBQUM7QUFHRCxXQUFLLE1BQU0sVUFBVSxHQUFHLGlCQUFpQixNQUFNLEtBQUssVUFBVSxDQUFDLENBQUM7QUFDaEUsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFVBQVUsQ0FBQyxDQUFDO0FBRWhFLHlCQUFtQjtBQUFBLFFBQ2pCLFFBQVE7QUFBQSxRQUNSLFNBQVM7QUFBQSxRQUNULFdBQVcsT0FBTyxDQUFDLEVBQUU7QUFBQSxRQUNyQixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxNQUFNO0FBQUEsUUFDTixTQUFTO0FBQUEsUUFDVCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXLFFBQVEsRUFBRSxTQUFTO0FBQUEsUUFDOUIsUUFBUSxFQUFFLEdBQUcsUUFBUSxHQUFHLEdBQUcsU0FBUyxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsT0FBTyxHQUFHLFVBQVUsTUFBTTtBQUFBLFFBQy9FLGFBQWE7QUFBQSxRQUNiLGVBQWU7QUFBQSxNQUNqQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsVUFBZ0I7QUFDdEIsV0FBSyxPQUFPLFVBQVUsSUFBSTtBQUMxQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBRy9CLFlBQU0sU0FBUyxLQUFLLElBQUksSUFBSSxJQUFJLFVBQVUsTUFBTSxHQUFHO0FBQ25ELFlBQU0sU0FBUyxVQUFVLE1BQU07QUFFL0IsWUFBTSxRQUFRLEtBQUssSUFBSSxTQUFTO0FBQ2hDLFlBQU0sVUFBVSxRQUFVLElBQUk7QUFDOUIsWUFBTSxnQkFBZ0IsQ0FBQyxTQUFTLEdBQUcsQ0FBQyxTQUFTLEdBQUcsUUFBUSxRQUFRLEVBQUU7QUFDbEUsWUFBTSxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ2pDLFlBQU0sa0JBQWtCLENBQUMsU0FBUyxHQUFHLENBQUMsU0FBUyxHQUFHLFFBQVEsUUFBUSxFQUFFO0FBQ3BFLFlBQU0sVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNqQyxZQUFNLGtCQUFrQixDQUFDLFNBQVMsSUFBSSxHQUFHLENBQUMsU0FBUyxJQUFJLEdBQUcsU0FBUyxJQUFJLFNBQVMsSUFBSSxFQUFFO0FBQ3RGLFdBQUssT0FBTyxJQUFJLEtBQUs7QUFHckIsWUFBTSxjQUFjLEtBQUssSUFBSSxNQUFNLEdBQUcsQ0FBQyxTQUFTLEdBQUcsY0FBYyxFQUM5RCxTQUFTLFVBQVUsTUFBTSxJQUFJO0FBQ2hDLFdBQUssT0FBTyxJQUFJLFdBQVc7QUFFM0IsWUFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLEdBQUcsQ0FBQyxTQUFTLEtBQUssVUFBVSxLQUFLLEtBQUssOEJBQThCO0FBQUEsUUFDOUYsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxhQUFhLFVBQVUsSUFBSTtBQUFBLFFBQzNCLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxPQUFPLElBQUksS0FBSztBQUVyQixZQUFNLFVBQVUsT0FBTyxXQUFXLGVBQWUsT0FBTyxhQUFhLG1CQUFtQixHQUFHO0FBQzNGLFlBQU0sY0FBYyxVQUNoQiwyRUFDQTtBQUVKLFlBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxHQUFHLENBQUMsU0FBUyxLQUFLLFVBQVUsTUFBTSxNQUFNLGFBQWE7QUFBQSxRQUNsRixZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVUsRUFBRSxPQUFPLFNBQVMsR0FBRztBQUFBLE1BQ2pDLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxPQUFPLElBQUksUUFBUTtBQUd4QixZQUFNLE9BQU8sVUFBVSxLQUFLO0FBQzVCLFlBQU0sT0FBTyxVQUFVLE1BQU07QUFDN0IsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLENBQUMsVUFBbUI7QUFDbEMsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVLFFBQVEsV0FBVyxVQUFVLENBQUM7QUFDOUMsY0FBTSxnQkFBZ0IsQ0FBQyxPQUFPLEdBQUcsQ0FBQyxPQUFPLEdBQUcsTUFBTSxNQUFNLEVBQUU7QUFDMUQsY0FBTSxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQzlCLGNBQU0sa0JBQWtCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxFQUFFO0FBQUEsTUFDOUQ7QUFDQSxjQUFRLEtBQUs7QUFFYixZQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFlBQVk7QUFBQSxRQUM5QyxZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsTUFBTSxDQUFDLE9BQU8sT0FBTyxDQUFDO0FBQzdELGVBQVMsUUFBUSxNQUFNLElBQUk7QUFDM0IsZUFBUyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDL0MsZUFBUyxHQUFHLGVBQWUsTUFBTSxRQUFRLElBQUksQ0FBQztBQUM5QyxlQUFTLEdBQUcsY0FBYyxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQzlDLGVBQVMsR0FBRyxlQUFlLE1BQU07QUFDL0IsY0FBTSxpQkFBaUI7QUFDdkIsY0FBTSxVQUFVO0FBQ2hCLGFBQUssVUFBVSxDQUFDO0FBQUEsTUFDbEIsQ0FBQztBQUNELFdBQUssT0FBTyxJQUFJLFFBQVE7QUFHeEIsWUFBTSxPQUFPLFFBQVE7QUFDckIsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLFFBQVEsVUFBVSxNQUFNO0FBQzlCLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsWUFBTSxNQUFNO0FBQ1osWUFBTSxTQUFTLE9BQU8sU0FBUyxTQUFTLE9BQU8sU0FBUyxLQUFLO0FBRTdELGFBQU8sUUFBUSxDQUFDLEtBQUssUUFBUTtBQUMzQixjQUFNLFdBQVcsSUFBSSxNQUFNLEtBQUs7QUFDaEMsY0FBTSxTQUFTLEtBQUssWUFBWSxJQUFJLEVBQUUsS0FBSztBQUMzQyxjQUFNLEtBQUssQ0FBQyxTQUFTLElBQUksUUFBUSxJQUFJLE9BQU8sUUFBUTtBQUVwRCxjQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVM7QUFDakMsY0FBTSxVQUFVLFdBQVcsVUFBVztBQUN0QyxjQUFNLFlBQ0osV0FBVyxTQUNQLFdBQ0EsV0FBVyxXQUNYLFdBQ0EsV0FBVyxXQUNYLFdBQ0EsV0FDQSxVQUNBO0FBRU4sY0FBTSxXQUFXLENBQUMsVUFBbUI7QUFDbkMsaUJBQU8sTUFBTTtBQUNiLGlCQUFPLFVBQVUsU0FBUyxXQUFXLFVBQVcsU0FBUyxJQUFJO0FBQzdELGlCQUFPLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sQ0FBQztBQUM5RCxpQkFBTyxVQUFVLEdBQUcsV0FBVyxXQUFXLElBQUksSUFBSTtBQUNsRCxpQkFBTyxrQkFBa0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLENBQUM7QUFBQSxRQUNsRTtBQUNBLGlCQUFTLEtBQUs7QUFFZCxjQUFNLFFBQ0osV0FBVyxTQUNQLFlBQ0EsV0FBVyxXQUNYLFlBQ0EsV0FBVyxXQUNYLFlBQ0EsV0FDQSxLQUNBO0FBRU4sY0FBTSxZQUFZLElBQUksT0FBTyxJQUFJLGNBQWMsSUFBSSxPQUFPLElBQUksWUFBWSxJQUFJLE9BQU8sSUFBSSxlQUFlO0FBQ3hHLGNBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsSUFBSSxFQUFFLEtBQUssU0FBUyxJQUFJO0FBQUEsVUFDckUsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPLFdBQVcsWUFBWTtBQUFBLFFBQ2hDLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFFaEIsY0FBTSxPQUFPLEtBQUssSUFBSSxVQUFVLElBQUksT0FBTyxDQUFDLFFBQVEsT0FBTyxDQUFDO0FBQzVELFlBQUksVUFBVTtBQUNaLGVBQUssUUFBUSxPQUFPLEtBQUs7QUFDekIsZUFBSyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDM0MsZUFBSyxHQUFHLGVBQWUsTUFBTSxTQUFTLElBQUksQ0FBQztBQUMzQyxlQUFLLEdBQUcsY0FBYyxNQUFNLFNBQVMsS0FBSyxDQUFDO0FBQzNDLGVBQUssR0FBRyxlQUFlLE1BQU07QUFDM0Isa0JBQU0saUJBQWlCO0FBQ3ZCLGtCQUFNLFVBQVU7QUFDaEIsaUJBQUssVUFBVSxJQUFJLEVBQUU7QUFBQSxVQUN2QixDQUFDO0FBQUEsUUFDSDtBQUNBLGFBQUssT0FBTyxJQUFJLElBQUk7QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsU0FBZTtBQUNyQixZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixXQUFLLFVBQVUsUUFBUSxPQUFPLE1BQU07QUFDcEMsV0FBSyxPQUFPLFlBQVksUUFBUSxHQUFHLFNBQVMsQ0FBQztBQUU3QyxZQUFNLFNBQVMsS0FBSyxJQUFJLFFBQVEsTUFBTSxHQUFHO0FBQ3pDLFdBQUssUUFBUSxZQUFZLFFBQVEsSUFBSSxRQUFRLFNBQVMsR0FBRztBQUN6RCxXQUFLLFNBQVMsWUFBWSxRQUFRLElBQUksUUFBUSxTQUFTLEdBQUc7QUFDMUQsV0FBSyxRQUFRO0FBQUEsSUFDZjtBQUFBLElBRVEsVUFBVSxTQUF1QjtBQUN2QyxVQUFJLEtBQUssU0FBVTtBQUNuQixXQUFLLFdBQVc7QUFDaEIsWUFBTSxpQkFBaUI7QUFDdkIsV0FBSyxNQUFNLE1BQU0sZUFBZSxFQUFFLFFBQVEsQ0FBQztBQUFBLElBQzdDO0FBQUEsSUFFQSxPQUFPLE9BQWUsT0FBcUI7QUFDekMsWUFBTSxLQUFLLEtBQUssSUFBSSxRQUFRLEtBQU0sSUFBSTtBQUN0QyxXQUFLLFdBQVc7QUFHaEIsV0FBSyxVQUFVLGlCQUFpQixLQUFLO0FBQ3JDLFdBQUssVUFBVSxpQkFBaUIsS0FBSztBQUdyQyxZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixXQUFLLFFBQVEsV0FBVyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUN2RCxXQUFLLFNBQVMsV0FBVyxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sR0FBRyxJQUFJO0FBRTlELFlBQU0sUUFBUSxRQUFRLElBQUksS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUksS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQ25GLFlBQU0sUUFBUSxTQUFTLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUk7QUFDN0QsV0FBSyxLQUFLLFlBQVksT0FBTyxLQUFLO0FBQ2xDLFdBQUssS0FBSyxXQUFXLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJLElBQUksT0FBTyxLQUFLLElBQUksS0FBSyxVQUFVLENBQUMsSUFBSSxLQUFLO0FBR2pHLFdBQUssU0FBUyxNQUFNO0FBQ3BCLFdBQUssYUFBYSxLQUFLLFFBQVEsR0FBRyxLQUFLLFFBQVEsR0FBRyxLQUFLLFFBQVEsUUFBUTtBQUN2RSxXQUFLLGFBQWEsS0FBSyxTQUFTLEdBQUcsS0FBSyxTQUFTLEdBQUcsS0FBSyxTQUFTLFFBQVE7QUFBQSxJQUM1RTtBQUFBLElBRVEsYUFBYSxJQUFZLElBQVksT0FBcUI7QUFDaEUsWUFBTSxRQUFRLENBQUMsSUFBSSxJQUFJLEdBQUc7QUFDMUIsWUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLO0FBQzFCLFlBQU0sTUFBTSxLQUFLLElBQUksS0FBSztBQUMxQixXQUFLLFNBQVMsVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUN6QyxpQkFBVyxLQUFLLE9BQU87QUFDckIsbUJBQVcsUUFBUSxDQUFDLElBQUksQ0FBQyxHQUFHO0FBQzFCLGdCQUFNLFFBQVE7QUFDZCxtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUssR0FBRztBQUNqQyxrQkFBTSxLQUFNLElBQUksUUFBUyxLQUFLO0FBQzlCLGtCQUFNLE1BQU8sSUFBSSxLQUFLLFFBQVMsS0FBSztBQUNwQyxrQkFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLElBQUk7QUFDM0Isa0JBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksT0FBTztBQUN0QyxrQkFBTSxNQUFNLEtBQUssSUFBSSxFQUFFLElBQUk7QUFDM0Isa0JBQU0sTUFBTSxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksT0FBTztBQUN0QyxpQkFBSyxTQUFTO0FBQUEsY0FDWixLQUFLLE1BQU0sTUFBTSxNQUFNO0FBQUEsY0FDdkIsS0FBSyxNQUFNLE1BQU0sTUFBTTtBQUFBLGNBQ3ZCLEtBQUssTUFBTSxNQUFNLE1BQU07QUFBQSxjQUN2QixLQUFLLE1BQU0sTUFBTSxNQUFNO0FBQUEsWUFDekI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FUbFNBLFdBQVMsK0JBQStCQyxPQUF5QjtBQUMvRCxVQUFNLFFBQVNBLE1BQUssVUFBNEU7QUFDaEcsVUFBTSxZQUFZLE9BQU8sVUFBVSxxQkFBcUI7QUFDeEQsVUFBTSxXQUFXLE9BQU8sVUFBVSxvQkFBb0I7QUFDdEQsUUFBSSxDQUFDLGFBQWEsQ0FBQyxZQUFZLFNBQVMsaUJBQWtCO0FBQzFELGFBQVMsbUJBQW1CO0FBQzVCLFVBQU0sVUFBVSxTQUFTO0FBQ3pCLGFBQVMsTUFBTSxTQUFxQixLQUFVLElBQVMsSUFBUztBQUM5RCxjQUFRLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRTtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxHQUFHLFFBQVE7QUFDekIsWUFBTSxXQUNKLENBQUMsR0FBRyxhQUNKLE9BQU8sVUFBVSxlQUFBQyxRQUFPLFNBQVMsU0FBUyxVQUMxQyxPQUFPLFVBQVUsZUFBQUEsUUFBTyxTQUFTLFNBQVMsVUFDMUMsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPO0FBQ1gsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU8sY0FBYztBQUFBLElBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsSUFDOUIsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDRCxVQUFzQjtBQUMvQix1Q0FBK0JBLEtBQUk7QUFDbkMsY0FBTSxTQUFTQSxNQUFLO0FBQ3BCLFlBQUksUUFBUTtBQUNWLGlCQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELGNBQUUsZUFBZTtBQUFBLFVBQ25CLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksYUFBYSxlQUFlO0FBQUEsRUFDN0Q7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUssTUFBTTtBQUNuQyx1QkFBcUIsSUFBSTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJnYW1lIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJnYW1lIiwgIlBoYXNlciJdCn0K
