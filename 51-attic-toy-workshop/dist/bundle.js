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

  // ../tmp/pf-build-phaser-shim-VySPij/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-VySPij/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "attic_toy_workshop_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    completedLevels: [],
    slopeUnlocked: false,
    muted: false
  };
  var memoryStore = /* @__PURE__ */ new Map();
  function localFallbackGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryStore.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function localFallbackSet(key, value) {
    const serialized = JSON.stringify(value);
    memoryStore.set(key, serialized);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const obj = raw;
    const unlocked = typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(5, Math.floor(obj.unlockedLevel))) : DEFAULT_SAVE.unlockedLevel;
    const completed = Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((n) => typeof n === "number" && Number.isFinite(n)).map((n) => Math.floor(n)) : [];
    const slopeUnlocked = Boolean(obj.slopeUnlocked) || completed.includes(2) || unlocked >= 3;
    return {
      schemaVersion: 1,
      unlockedLevel: unlocked,
      completedLevels: Array.from(new Set(completed)),
      slopeUnlocked,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        if (raw) return sanitizeSave(raw);
      } catch {
      }
    }
    return sanitizeSave(localFallbackGet(SAVE_KEY));
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    localFallbackSet(SAVE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(SAVE_KEY, clean);
      } catch {
      }
    }
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      try {
        return storage.onAutoSave(
          () => ({ [SAVE_KEY]: sanitizeSave(getSave()) }),
          { intervalMs: 12e3 }
        );
      } catch {
        return () => {
        };
      }
    }
    return () => {
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#2c1b10");
      const barBg = this.add.rectangle(width / 2, height / 2 + 20, 260, 14, 5058845);
      const barFill = this.add.rectangle(width / 2 - 128, height / 2 + 20, 4, 10, 15906891).setOrigin(0, 0.5);
      const loadingText = this.add.text(width / 2, height / 2 - 14, "Opening Attic Workshop...", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#f9ebd2"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 256 * val);
      });
      this.load.on("complete", () => {
        barBg.destroy();
        barFill.destroy();
        loadingText.destroy();
      });
      this.load.image("attic_floor", "assets/backgrounds/attic_floor.png");
      this.load.image("toymaker", "assets/sprites/toymaker.png");
      this.load.image("crate", "assets/sprites/crate.png");
      this.load.image("delivery_pad", "assets/sprites/delivery_pad.png");
      this.load.image("spring_bumper", "assets/sprites/spring_bumper.png");
      this.load.image("wind_fan", "assets/sprites/wind_fan.png");
      this.load.image("pull_magnet", "assets/sprites/pull_magnet.png");
      this.load.image("angled_ramp", "assets/sprites/angled_ramp.png");
      this.load.image("launch_slope", "assets/sprites/launch_slope.png");
      this.load.image("domino", "assets/sprites/domino.png");
      this.load.image("cog", "assets/sprites/cog.png");
      this.load.audio("workshop_bgm", "assets/audio/workshop_bgm.mp3");
      this.load.audio("wood_clack", "assets/audio/wood_clack.wav");
      this.load.audio("spring_boing", "assets/audio/spring_boing.wav");
      this.load.audio("wind_whoosh", "assets/audio/wind_whoosh.wav");
      this.load.audio("magnet_hum", "assets/audio/magnet_hum.wav");
      this.load.audio("ramp_launch", "assets/audio/ramp_launch.wav");
      this.load.audio("domino_clatter", "assets/audio/domino_clatter.wav");
      this.load.audio("music_box_chime", "assets/audio/music_box_chime.wav");
      this.load.audio("level_fanfare", "assets/audio/level_fanfare.wav");
      this.load.audio("chalk_draw", "assets/audio/chalk_draw.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      Promise.all([
        Promise.race([fontsReady, new Promise((r) => setTimeout(r, 800))]),
        loadSaveData()
      ]).then(([, save]) => {
        const saveData = save;
        this.registry.set("saveData", saveData);
        this.scene.start("TitleScene");
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio/SoundManager.ts
  var SoundManager = class _SoundManager {
    static instance = null;
    bgm = null;
    muted = false;
    unlocked = false;
    lastPlayed = /* @__PURE__ */ new Map();
    static get() {
      if (!_SoundManager.instance) {
        _SoundManager.instance = new _SoundManager();
      }
      return _SoundManager.instance;
    }
    setMuted(muted, scene) {
      this.muted = muted;
      if (scene?.sound) {
        scene.sound.mute = muted;
      }
      if (this.bgm) {
        if (muted) {
          if (this.bgm.isPlaying) this.bgm.pause();
        } else if (this.unlocked) {
          if (this.bgm.isPaused) this.bgm.resume();
          else if (!this.bgm.isPlaying) this.bgm.play();
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      if (!scene?.sound) return;
      scene.sound.mute = this.muted;
      try {
        const ctx = scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      if (!this.bgm && scene.cache.audio.exists("workshop_bgm")) {
        this.bgm = scene.sound.add("workshop_bgm", {
          loop: true,
          volume: 0.28
        });
      }
      if (this.bgm && !this.muted) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else if (!this.bgm.isPlaying) {
          try {
            this.bgm.play();
          } catch {
          }
        }
      }
    }
    play(scene, key, volume = 0.65, cooldownMs = 80) {
      if (this.muted || !scene?.sound) return;
      if (!scene.cache.audio.exists(key)) return;
      const now = performance.now();
      const prev = this.lastPlayed.get(key) ?? 0;
      if (now - prev < cooldownMs) return;
      this.lastPlayed.set(key, now);
      try {
        scene.sound.play(key, { volume });
      } catch {
      }
    }
  };

  // src/levels/levels.ts
  var BOARD_W = 1040;
  var BOARD_H = 560;
  var LEVELS = [
    {
      id: 1,
      name: "First Push",
      subtitle: "Give the crate a sturdy push to the star pad!",
      conceptTag: "PUSH FORCES",
      hint: "Place a Spring Bumper or Wind Fan behind the crate, aim it right, then press Play!",
      victoryLesson: "A push force sets a heavy crate in motion \u2014 stronger pushes send it farther!",
      crates: [{ x: 230, y: 280 }],
      pads: [{ id: "pad_1", x: 790, y: 280 }],
      dominoes: [
        { x: 520, y: 125 },
        { x: 560, y: 125 },
        { x: 600, y: 125 },
        { x: 520, y: 435 },
        { x: 560, y: 435 },
        { x: 600, y: 435 }
      ],
      cogs: [],
      inventory: {
        spring: 2,
        fan: 1
      }
    },
    {
      id: 2,
      name: "Pull & Steer",
      subtitle: "Change direction around the fragile domino wall!",
      conceptTag: "PULLS & DIRECTION",
      hint: "Push the crate right, then use a Pull Magnet or Angled Ramp to curve around the dominoes.",
      victoryLesson: "Sideways pulls and angled ramps change the direction of a moving crate!",
      unlocksSlopeAfter: true,
      crates: [{ x: 185, y: 170 }],
      pads: [{ id: "pad_1", x: 830, y: 405 }],
      dominoes: [
        { x: 515, y: 155 },
        { x: 515, y: 205 },
        { x: 515, y: 255 },
        { x: 515, y: 305 },
        { x: 515, y: 355 }
      ],
      cogs: [
        {
          id: "cog_2a",
          x1: 350,
          y1: 445,
          x2: 675,
          y2: 445,
          speed: 1.05,
          phaseOffset: 0,
          radius: 33
        }
      ],
      inventory: {
        spring: 1,
        fan: 1,
        magnet: 2,
        ramp: 1
      }
    },
    {
      id: 3,
      name: "Over the Dominoes",
      subtitle: "Use your new Sturdy Launch Slope to soar over hazards!",
      conceptTag: "LAUNCH SLOPES",
      hint: "Place the Sturdy Launch Slope facing the domino wall and push the crate up it to leap right over!",
      victoryLesson: "Sturdy slopes redirect forward force upward so crates leap safely over obstacles!",
      crates: [{ x: 180, y: 280 }],
      pads: [{ id: "pad_1", x: 850, y: 280 }],
      dominoes: [
        { x: 530, y: 130 },
        { x: 530, y: 180 },
        { x: 530, y: 230 },
        { x: 530, y: 280 },
        { x: 530, y: 330 },
        { x: 530, y: 380 },
        { x: 530, y: 430 }
      ],
      cogs: [
        {
          id: "cog_3a",
          x1: 680,
          y1: 120,
          x2: 680,
          y2: 440,
          speed: 1.25,
          phaseOffset: 1.1,
          radius: 34
        }
      ],
      inventory: {
        spring: 2,
        fan: 1,
        magnet: 1,
        slope: 1
      }
    },
    {
      id: 4,
      name: "Force Tug-of-War",
      subtitle: "Counter the workshop crosswind by combining forces!",
      conceptTag: "COMBINING FORCES",
      hint: "A built-in attic fan blows downward! Aim a fan or magnet upward to balance it and reach the pad.",
      victoryLesson: "Forces add together or oppose each other \u2014 balanced forces keep a crate on course!",
      crates: [{ x: 175, y: 265 }],
      pads: [{ id: "pad_1", x: 855, y: 240 }],
      dominoes: [
        { x: 470, y: 420 },
        { x: 515, y: 420 },
        { x: 560, y: 420 },
        { x: 605, y: 420 },
        { x: 515, y: 465 },
        { x: 560, y: 465 }
      ],
      cogs: [
        {
          id: "cog_4a",
          x1: 710,
          y1: 130,
          x2: 710,
          y2: 390,
          speed: 1.35,
          phaseOffset: 0.4,
          radius: 34
        }
      ],
      fixedGadgets: [
        {
          type: "fan",
          x: 525,
          y: 88,
          angleDeg: 90
        }
      ],
      inventory: {
        spring: 1,
        fan: 2,
        magnet: 2,
        ramp: 1,
        slope: 1
      }
    },
    {
      id: 5,
      name: "Grand Clockwork Delivery",
      subtitle: "Deliver both toy crates safely to their star pads!",
      conceptTag: "MASTER WORKSHOP",
      hint: "Combine springs, fans, magnets, and slopes to guide both crates past the cogs and dominoes!",
      victoryLesson: "Master Toy-Maker! You combined pushes, pulls, and slopes with precision!",
      crates: [
        { x: 175, y: 175 },
        { x: 175, y: 390 }
      ],
      pads: [
        { id: "pad_1", x: 860, y: 175 },
        { id: "pad_2", x: 860, y: 390 }
      ],
      dominoes: [
        { x: 515, y: 165 },
        { x: 515, y: 215 },
        { x: 515, y: 265 },
        { x: 515, y: 315 },
        { x: 515, y: 365 },
        { x: 515, y: 415 }
      ],
      cogs: [
        {
          id: "cog_5a",
          x1: 365,
          y1: 120,
          x2: 365,
          y2: 440,
          speed: 1.2,
          phaseOffset: 0,
          radius: 32
        },
        {
          id: "cog_5b",
          x1: 690,
          y1: 120,
          x2: 690,
          y2: 440,
          speed: 1.2,
          phaseOffset: Math.PI,
          radius: 32
        }
      ],
      inventory: {
        spring: 2,
        fan: 2,
        magnet: 2,
        ramp: 2,
        slope: 2
      }
    }
  ];

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bgImage;
    decorLayer;
    uiLayer;
    cogs = [];
    toymaker;
    dustMotes = [];
    starting = false;
    animTime = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.animTime = 0;
      this.cogs = [];
      this.dustMotes = [];
    }
    create() {
      const save = this.registry.get("saveData") ?? { ...DEFAULT_SAVE };
      SoundManager.get().setMuted(save.muted, this);
      this.cameras.main.setBackgroundColor("#2c1b10");
      this.bgImage = this.add.image(0, 0, "attic_floor").setOrigin(0.5);
      this.decorLayer = this.add.container(0, 0);
      this.buildDecor();
      for (let i = 0; i < 24; i++) {
        const r = 1.5 + Math.random() * 2.8;
        const mote = this.add.circle(
          Math.random() * this.scale.width,
          Math.random() * this.scale.height,
          r,
          16773314,
          0.35
        );
        this.dustMotes.push({
          sprite: mote,
          vx: 6 + Math.random() * 10,
          vy: -4 - Math.random() * 7,
          baseAlpha: 0.22 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.uiLayer = this.add.container(0, 0);
      this.buildUI(save);
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.startWorkshop(save.unlockedLevel));
      this.input.keyboard?.on("keydown-SPACE", () => this.startWorkshop(save.unlockedLevel));
      this.syncGameHandle();
    }
    buildDecor() {
      const cogA = this.add.image(-385, -145, "cog").setScale(0.38).setAlpha(0.92);
      const cogB = this.add.image(385, -135, "cog").setScale(0.32).setAlpha(0.92);
      const cogC = this.add.image(405, 130, "cog").setScale(0.42).setAlpha(0.92);
      this.cogs = [cogA, cogB, cogC];
      const crateLeft = this.add.image(-385, 135, "crate").setScale(0.31).setAngle(-7);
      const padRight = this.add.image(330, 165, "delivery_pad").setScale(0.31);
      const springDecor = this.add.image(-305, 165, "spring_bumper").setScale(0.27).setAngle(-12);
      this.toymaker = this.add.image(-365, 10, "toymaker").setScale(0.36);
      this.decorLayer.add([cogA, cogB, cogC, padRight, springDecor, crateLeft, this.toymaker]);
    }
    buildUI(save) {
      this.uiLayer.removeAll(true);
      const plaqueW = 540;
      const plaqueH = 310;
      const g = this.add.graphics();
      g.fillStyle(1838855, 0.55);
      g.fillRoundedRect(-plaqueW / 2 + 6, -plaqueH / 2 + 8, plaqueW, plaqueH, 22);
      g.fillStyle(4927003, 0.96);
      g.fillRoundedRect(-plaqueW / 2, -plaqueH / 2, plaqueW, plaqueH, 20);
      g.fillStyle(16379348, 0.97);
      g.fillRoundedRect(-plaqueW / 2 + 12, -plaqueH / 2 + 12, plaqueW - 24, plaqueH - 24, 14);
      g.lineStyle(4, 13208110, 1);
      g.strokeRoundedRect(-plaqueW / 2 + 4, -plaqueH / 2 + 4, plaqueW - 8, plaqueH - 8, 18);
      const rivets = [
        [-plaqueW / 2 + 22, -plaqueH / 2 + 22],
        [plaqueW / 2 - 22, -plaqueH / 2 + 22],
        [-plaqueW / 2 + 22, plaqueH / 2 - 22],
        [plaqueW / 2 - 22, plaqueH / 2 - 22]
      ];
      g.fillStyle(12088868, 1);
      for (const [rx, ry] of rivets) {
        g.fillCircle(rx, ry, 5);
      }
      this.uiLayer.add(g);
      const badge = this.add.text(0, -108, "PUSH \u2022 PULL \u2022 RAMP PHYSICS", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#9c5819",
        letterSpacing: 2
      }).setOrigin(0.5);
      const title = this.add.text(0, -64, "Attic Toy Workshop", {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: "46px",
        fontStyle: "bold",
        color: "#3d2211"
      }).setOrigin(0.5);
      const subtitle = this.add.text(
        0,
        -16,
        "Guide heavy wooden crates to their star pads\nusing springs, fans, magnets & slopes!",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "16px",
          color: "#634025",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const playBtn = this.createWoodButton(0, 52, 240, 54, "PLAY WORKSHOP", 3902546, 2515767, () => {
        this.startWorkshop(Math.min(save.unlockedLevel, LEVELS.length));
      });
      const pillsY = 114;
      const pillSpacing = 66;
      const startX = -((LEVELS.length - 1) * pillSpacing) / 2;
      const pillsLabel = this.add.text(startX - 58, pillsY, "Round:", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#6e492a"
      }).setOrigin(0.5);
      this.uiLayer.add([badge, title, subtitle, playBtn, pillsLabel]);
      for (let i = 0; i < LEVELS.length; i++) {
        const lvl = LEVELS[i];
        const unlocked = lvl.id <= save.unlockedLevel || save.completedLevels.includes(lvl.id);
        const completed = save.completedLevels.includes(lvl.id);
        const px = startX + i * pillSpacing + 22;
        const pill = this.add.container(px, pillsY);
        const bg = this.add.graphics();
        const fillCol = completed ? 14259755 : unlocked ? 8080425 : 12562844;
        bg.fillStyle(fillCol, 1);
        bg.fillRoundedRect(-24, -18, 48, 36, 10);
        bg.lineStyle(2, unlocked ? 4006417 : 9338733, 1);
        bg.strokeRoundedRect(-24, -18, 48, 36, 10);
        const label = this.add.text(0, 0, completed ? `${lvl.id}\u2605` : `${lvl.id}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "15px",
          color: unlocked ? "#fff7e6" : "#6c5f50"
        }).setOrigin(0.5);
        pill.add([bg, label]);
        if (unlocked) {
          const hit = this.add.rectangle(0, 0, 52, 44, 0, 0).setInteractive({ useHandCursor: true });
          hit.on("pointerdown", () => {
            this.startWorkshop(lvl.id);
          });
          pill.add(hit);
        }
        this.uiLayer.add(pill);
      }
    }
    createWoodButton(x, y, w, h, label, fillColor, shadowColor, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (pressed, hover) => {
        g.clear();
        const offsetY = pressed ? 3 : 0;
        g.fillStyle(shadowColor, 1);
        g.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 14);
        g.fillStyle(hover ? import_phaser2.default.Display.Color.ValueToColor(fillColor).brighten(12).color : fillColor, 1);
        g.fillRoundedRect(-w / 2, -h / 2 + offsetY, w, h, 14);
        g.lineStyle(3, 15913356, 0.95);
        g.strokeRoundedRect(-w / 2 + 2, -h / 2 + 2 + offsetY, w - 4, h - 4, 12);
      };
      draw(false, false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "20px",
        color: "#fff9eb",
        stroke: "#1d3b24",
        strokeThickness: 3
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, w, h, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => draw(false, true));
      hit.on("pointerout", () => {
        draw(false, false);
        txt.y = 0;
      });
      hit.on("pointerdown", () => {
        draw(true, true);
        txt.y = 3;
        SoundManager.get().unlockAndStartBgm(this);
        SoundManager.get().play(this, "ui_click", 0.6);
        onClick();
      });
      hit.on("pointerup", () => {
        draw(false, true);
        txt.y = 0;
      });
      c.add([g, txt, hit]);
      return c;
    }
    startWorkshop(levelId) {
      if (this.starting) return;
      this.starting = true;
      SoundManager.get().unlockAndStartBgm(this);
      this.scene.start("WorkshopScene", { levelId });
    }
    layout(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setPosition(cx, cy).setScale(bgScale);
      const uiScale = Math.min(1, (w - 48) / 560, (h - 36) / 340);
      this.uiLayer.setPosition(cx, cy).setScale(uiScale);
      const decorScale = Math.min(1, w / 960, h / 540);
      this.decorLayer.setPosition(cx, cy).setScale(decorScale);
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animTime += dt;
      if (this.cogs[0]) this.cogs[0].rotation += dt * 0.45;
      if (this.cogs[1]) this.cogs[1].rotation -= dt * 0.6;
      if (this.cogs[2]) this.cogs[2].rotation += dt * 0.35;
      if (this.toymaker) {
        this.toymaker.y = 15 + Math.sin(this.animTime * 2.6) * 5;
        this.toymaker.rotation = Math.sin(this.animTime * 1.8) * 0.04;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        m.phase += dt * 1.8;
        m.sprite.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(m.phase));
        if (m.sprite.x > w + 10) m.sprite.x = -10;
        if (m.sprite.y < -10) m.sprite.y = h + 10;
      }
    }
    syncGameHandle() {
      if (!window.game) return;
      window.game.state.screen = "title";
      window.game.state.mode = "build";
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/physics/WorkshopSim.ts
  var CRATE_RADIUS = 26;
  var PAD_RADIUS = 36;
  var DOMINO_RADIUS = 16;
  var WALL_MARGIN = 46;
  var FAN_RANGE = 350;
  var FAN_HALF_WIDTH = 62;
  var FAN_FORCE = 420;
  var MAGNET_RANGE = 270;
  var MAGNET_FORCE = 380;
  var SPRING_IMPULSE = 425;
  var SPRING_COOLDOWN = 0.85;
  var FLOOR_FRICTION = 128;
  var AIR_DRAG = 18;
  var GRAVITY_Z = 560;
  var LAUNCH_VZ = 310;
  var LAUNCH_BOOST = 165;
  var WorkshopSim = class {
    level;
    gadgets = [];
    crates = [];
    dominoes = [];
    cogs = [];
    simTime = 0;
    running = false;
    won = false;
    failed = false;
    dominoesToppledCount = 0;
    nextGadgetUid = 1;
    eventQueue = [];
    constructor(level) {
      this.level = level;
      this.loadLevel(level);
    }
    loadLevel(level) {
      this.level = level;
      this.gadgets = [];
      this.nextGadgetUid = 1;
      if (level.fixedGadgets) {
        for (const fg of level.fixedGadgets) {
          this.gadgets.push({
            id: `fixed_${this.nextGadgetUid++}`,
            type: fg.type,
            x: fg.x,
            y: fg.y,
            angle: fg.angleDeg * Math.PI / 180,
            fixed: true,
            cooldown: 0,
            pulsePhase: 0,
            triggerAnim: 0
          });
        }
      }
      this.resetSimulation();
    }
    resetSimulation() {
      this.running = false;
      this.won = false;
      this.failed = false;
      this.simTime = 0;
      this.dominoesToppledCount = 0;
      this.eventQueue = [];
      for (const g of this.gadgets) {
        g.cooldown = 0;
        g.triggerAnim = 0;
      }
      this.crates = this.level.crates.map((pos, idx) => ({
        id: `crate_${idx}`,
        startX: pos.x,
        startY: pos.y,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        z: 0,
        vz: 0,
        rotation: 0,
        settled: false,
        settledPadId: null,
        forces: [],
        netFx: 0,
        netFy: 0
      }));
      this.dominoes = this.level.dominoes.map((pos, idx) => ({
        id: `dom_${idx}`,
        startX: pos.x,
        startY: pos.y,
        x: pos.x,
        y: pos.y,
        vx: 0,
        vy: 0,
        angle: 0,
        vAngle: 0,
        toppled: false,
        toppleTime: 0
      }));
      this.cogs = this.level.cogs.map((c) => {
        const s = 0.5 + 0.5 * Math.sin(c.phaseOffset);
        return {
          ...c,
          x: c.x1 + (c.x2 - c.x1) * s,
          y: c.y1 + (c.y2 - c.y1) * s,
          spinAngle: 0
        };
      });
    }
    getRemainingInventory(type) {
      const total = this.level.inventory[type] ?? 0;
      const placed = this.gadgets.filter((g) => !g.fixed && g.type === type).length;
      return Math.max(0, total - placed);
    }
    canPlaceAt(x, y, ignoreId) {
      if (x < WALL_MARGIN + 18 || x > BOARD_W - WALL_MARGIN - 18 || y < WALL_MARGIN + 18 || y > BOARD_H - WALL_MARGIN - 18) {
        return false;
      }
      for (const pad of this.level.pads) {
        if (Math.hypot(x - pad.x, y - pad.y) < 54) return false;
      }
      for (const dom of this.level.dominoes) {
        if (Math.hypot(x - dom.x, y - dom.y) < 38) return false;
      }
      for (const g of this.gadgets) {
        if (g.id === ignoreId) continue;
        if (Math.hypot(x - g.x, y - g.y) < 50) return false;
      }
      return true;
    }
    addGadget(type, x, y, angle = 0) {
      if (this.running) return null;
      if (this.getRemainingInventory(type) <= 0) return null;
      const clampedX = Math.max(WALL_MARGIN + 22, Math.min(BOARD_W - WALL_MARGIN - 22, x));
      const clampedY = Math.max(WALL_MARGIN + 22, Math.min(BOARD_H - WALL_MARGIN - 22, y));
      if (!this.canPlaceAt(clampedX, clampedY)) return null;
      const gadget = {
        id: `g_${this.nextGadgetUid++}`,
        type,
        x: clampedX,
        y: clampedY,
        angle,
        cooldown: 0,
        pulsePhase: Math.random() * Math.PI * 2,
        triggerAnim: 0
      };
      this.gadgets.push(gadget);
      return gadget;
    }
    moveGadget(id, x, y) {
      if (this.running) return false;
      const g = this.gadgets.find((item) => item.id === id);
      if (!g || g.fixed) return false;
      const clampedX = Math.max(WALL_MARGIN + 22, Math.min(BOARD_W - WALL_MARGIN - 22, x));
      const clampedY = Math.max(WALL_MARGIN + 22, Math.min(BOARD_H - WALL_MARGIN - 22, y));
      if (!this.canPlaceAt(clampedX, clampedY, id)) return false;
      g.x = clampedX;
      g.y = clampedY;
      return true;
    }
    rotateGadget(id, deltaRad = Math.PI / 4) {
      if (this.running) return false;
      const g = this.gadgets.find((item) => item.id === id);
      if (!g || g.fixed) return false;
      g.angle = (g.angle + deltaRad + Math.PI * 2) % (Math.PI * 2);
      return true;
    }
    removeGadget(id) {
      if (this.running) return false;
      const idx = this.gadgets.findIndex((item) => item.id === id && !item.fixed);
      if (idx === -1) return false;
      this.gadgets.splice(idx, 1);
      return true;
    }
    clearPlacedGadgets() {
      if (this.running) return;
      this.gadgets = this.gadgets.filter((g) => g.fixed);
    }
    start() {
      this.resetSimulation();
      this.running = true;
    }
    drainEvents() {
      const out = this.eventQueue;
      this.eventQueue = [];
      return out;
    }
    emit(type, x, y) {
      this.eventQueue.push({ type, x, y });
    }
    step(dt) {
      for (const g of this.gadgets) {
        g.pulsePhase += dt * 3.6;
        if (g.triggerAnim > 0) {
          g.triggerAnim = Math.max(0, g.triggerAnim - dt * 3.2);
        }
      }
      if (!this.running) return;
      this.simTime += dt;
      for (const cog of this.cogs) {
        const s = 0.5 + 0.5 * Math.sin(this.simTime * cog.speed + cog.phaseOffset);
        cog.x = cog.x1 + (cog.x2 - cog.x1) * s;
        cog.y = cog.y1 + (cog.y2 - cog.y1) * s;
        cog.spinAngle += dt * 2.8;
      }
      for (const g of this.gadgets) {
        if (g.cooldown > 0) {
          g.cooldown = Math.max(0, g.cooldown - dt);
        }
      }
      for (const crate of this.crates) {
        crate.forces = [];
        crate.netFx = 0;
        crate.netFy = 0;
        if (crate.settled) {
          const pad = this.level.pads.find((p) => p.id === crate.settledPadId);
          if (pad) {
            crate.x += (pad.x - crate.x) * Math.min(1, dt * 8);
            crate.y += (pad.y - crate.y) * Math.min(1, dt * 8);
          }
          crate.vx = 0;
          crate.vy = 0;
          continue;
        }
        let fx = 0;
        let fy = 0;
        for (const g of this.gadgets) {
          const dx = crate.x - g.x;
          const dy = crate.y - g.y;
          const dist = Math.hypot(dx, dy);
          const dirX = Math.cos(g.angle);
          const dirY = Math.sin(g.angle);
          if (g.type === "fan") {
            const along = dx * dirX + dy * dirY;
            const perp = Math.abs(-dx * dirY + dy * dirX);
            if (along > -12 && along < FAN_RANGE && perp < FAN_HALF_WIDTH + along * 0.08) {
              const distFactor = Math.max(0.28, 1 - along / FAN_RANGE * 0.65);
              const perpFactor = Math.max(0.35, 1 - perp / (FAN_HALF_WIDTH + along * 0.08 + 1));
              const mag = FAN_FORCE * distFactor * perpFactor;
              const pushX = dirX * mag;
              const pushY = dirY * mag;
              fx += pushX;
              fy += pushY;
              crate.forces.push({ kind: "push", fx: pushX, fy: pushY });
              if (Math.hypot(crate.vx, crate.vy) > 25) {
                this.emit("wind", crate.x, crate.y);
              }
            }
          } else if (g.type === "magnet") {
            if (dist > 28 && dist < MAGNET_RANGE) {
              const dot = dx / dist * dirX + dy / dist * dirY;
              if (dot > 0.05 || dist < 115) {
                const falloff = 0.45 + 0.55 * (1 - dist / MAGNET_RANGE);
                const coneBoost = dot > 0.05 ? 1 : 0.62;
                const mag = MAGNET_FORCE * falloff * coneBoost;
                const pullX = -dx / dist * mag;
                const pullY = -dy / dist * mag;
                fx += pullX;
                fy += pullY;
                crate.forces.push({ kind: "pull", fx: pullX, fy: pullY });
                this.emit("magnet", g.x, g.y);
              }
            }
          } else if (g.type === "spring") {
            if (crate.z < 18 && g.cooldown <= 0 && dist < CRATE_RADIUS + 42) {
              const dot = dist > 1 ? dx / dist * dirX + dy / dist * dirY : 1;
              if (dot > -0.35 || dist < CRATE_RADIUS + 26) {
                const perpDot = -crate.vx * dirY + crate.vy * dirX;
                crate.vx = dirX * SPRING_IMPULSE + -dirY * perpDot * 0.45;
                crate.vy = dirY * SPRING_IMPULSE + dirX * perpDot * 0.45;
                g.cooldown = SPRING_COOLDOWN;
                g.triggerAnim = 1;
                crate.forces.push({
                  kind: "push",
                  fx: dirX * SPRING_IMPULSE * 1.1,
                  fy: dirY * SPRING_IMPULSE * 1.1
                });
                this.emit("spring", g.x, g.y);
              }
            }
          } else if (g.type === "ramp") {
            if (crate.z < 18) {
              const localX = dx * dirX + dy * dirY;
              const localY = -dx * dirY + dy * dirX;
              const halfLen = 46;
              const halfThick = 15;
              const closestX = Math.max(-halfLen, Math.min(halfLen, localX));
              const closestY = Math.max(-halfThick, Math.min(halfThick, localY));
              const diffX = localX - closestX;
              const diffY = localY - closestY;
              const d = Math.hypot(diffX, diffY);
              if (d < CRATE_RADIUS && d > 1e-4) {
                const nLocalX = diffX / d;
                const nLocalY = diffY / d;
                const nx = nLocalX * dirX - nLocalY * dirY;
                const ny = nLocalX * dirY + nLocalY * dirX;
                const pen = CRATE_RADIUS - d;
                crate.x += nx * pen;
                crate.y += ny * pen;
                const vn = crate.vx * nx + crate.vy * ny;
                if (vn < 0) {
                  const restitution = 0.94;
                  crate.vx -= (1 + restitution) * vn * nx;
                  crate.vy -= (1 + restitution) * vn * ny;
                  const spd = Math.hypot(crate.vx, crate.vy);
                  if (spd > 10 && spd < 340) {
                    crate.vx += crate.vx / spd * 42;
                    crate.vy += crate.vy / spd * 42;
                  }
                  g.triggerAnim = 0.85;
                  this.emit("ramp", g.x, g.y);
                }
              }
            }
          } else if (g.type === "slope") {
            if (crate.z <= 4 && crate.vz <= 0) {
              const localX = dx * dirX + dy * dirY;
              const localY = -dx * dirY + dy * dirX;
              if (Math.abs(localX) < 38 && Math.abs(localY) < 32) {
                const vAlong = crate.vx * dirX + crate.vy * dirY;
                const speed2 = Math.hypot(crate.vx, crate.vy);
                if (vAlong > 35 || speed2 > 55) {
                  const launchSpeed = Math.max(330, Math.min(480, speed2 + LAUNCH_BOOST));
                  crate.vx = dirX * launchSpeed;
                  crate.vy = dirY * launchSpeed;
                  crate.vz = LAUNCH_VZ;
                  crate.z = 5;
                  g.triggerAnim = 1;
                  crate.forces.push({
                    kind: "launch",
                    fx: dirX * 420,
                    fy: dirY * 420
                  });
                  this.emit("launch", g.x, g.y);
                }
              }
            }
          }
        }
        crate.netFx = fx;
        crate.netFy = fy;
        crate.vx += fx * dt;
        crate.vy += fy * dt;
        const speed = Math.hypot(crate.vx, crate.vy);
        if (speed > 0.01) {
          const drag = crate.z > 2 ? AIR_DRAG : FLOOR_FRICTION;
          const drop = drag * dt;
          const newSpeed = Math.max(0, speed - drop);
          const scale = newSpeed / speed;
          crate.vx *= scale;
          crate.vy *= scale;
        }
        const curSpeed = Math.hypot(crate.vx, crate.vy);
        if (curSpeed > 560) {
          crate.vx = crate.vx / curSpeed * 560;
          crate.vy = crate.vy / curSpeed * 560;
        }
        crate.x += crate.vx * dt;
        crate.y += crate.vy * dt;
        if (crate.z > 0 || crate.vz > 0) {
          crate.vz -= GRAVITY_Z * dt;
          crate.z += crate.vz * dt;
          if (crate.z <= 0) {
            crate.z = 0;
            crate.vz = 0;
            this.emit("wall", crate.x, crate.y);
          }
        }
        if (curSpeed > 20) {
          crate.rotation += crate.vx * 55e-5 * dt * 60;
          crate.rotation = Math.max(-0.22, Math.min(0.22, crate.rotation));
        } else {
          crate.rotation *= 0.9;
        }
        const minX = WALL_MARGIN + CRATE_RADIUS;
        const maxX = BOARD_W - WALL_MARGIN - CRATE_RADIUS;
        const minY = WALL_MARGIN + CRATE_RADIUS;
        const maxY = BOARD_H - WALL_MARGIN - CRATE_RADIUS;
        if (crate.x < minX) {
          crate.x = minX;
          crate.vx = Math.abs(crate.vx) * 0.72;
          this.emit("wall", crate.x, crate.y);
        } else if (crate.x > maxX) {
          crate.x = maxX;
          crate.vx = -Math.abs(crate.vx) * 0.72;
          this.emit("wall", crate.x, crate.y);
        }
        if (crate.y < minY) {
          crate.y = minY;
          crate.vy = Math.abs(crate.vy) * 0.72;
          this.emit("wall", crate.x, crate.y);
        } else if (crate.y > maxY) {
          crate.y = maxY;
          crate.vy = -Math.abs(crate.vy) * 0.72;
          this.emit("wall", crate.x, crate.y);
        }
        if (crate.z < 24) {
          for (const cog of this.cogs) {
            const dx = crate.x - cog.x;
            const dy = crate.y - cog.y;
            const d = Math.hypot(dx, dy);
            const minDist = CRATE_RADIUS + cog.radius;
            if (d < minDist && d > 1e-3) {
              const nx = dx / d;
              const ny = dy / d;
              crate.x = cog.x + nx * minDist;
              crate.y = cog.y + ny * minDist;
              const tx = -ny;
              const ty = nx;
              const vn = crate.vx * nx + crate.vy * ny;
              if (vn < 0) {
                crate.vx -= 1.75 * vn * nx;
                crate.vy -= 1.75 * vn * ny;
              }
              crate.vx += nx * 95 + tx * 75;
              crate.vy += ny * 95 + ty * 75;
              this.emit("cog", cog.x, cog.y);
            }
          }
        }
        if (crate.z < 22) {
          for (const dom of this.dominoes) {
            if (dom.toppled) continue;
            const dx = dom.x - crate.x;
            const dy = dom.y - crate.y;
            const d = Math.hypot(dx, dy);
            if (d < CRATE_RADIUS + DOMINO_RADIUS) {
              const nx = d > 0.01 ? dx / d : 1;
              const ny = d > 0.01 ? dy / d : 0;
              this.toppleDomino(dom, nx * 170 + crate.vx * 0.35, ny * 170 + crate.vy * 0.35);
            }
          }
        }
        if (crate.z < 8) {
          for (const pad of this.level.pads) {
            const claimed = this.crates.some(
              (other) => other.id !== crate.id && other.settledPadId === pad.id
            );
            if (claimed) continue;
            const dx = pad.x - crate.x;
            const dy = pad.y - crate.y;
            const d = Math.hypot(dx, dy);
            if (d < PAD_RADIUS + 20) {
              crate.vx *= Math.pow(0.06, dt);
              crate.vy *= Math.pow(0.06, dt);
              crate.vx += dx * 4.5 * dt;
              crate.vy += dy * 4.5 * dt;
              const spd = Math.hypot(crate.vx, crate.vy);
              if (d < PAD_RADIUS + 4 && spd < 240) {
                crate.settled = true;
                crate.settledPadId = pad.id;
                crate.vx = 0;
                crate.vy = 0;
                crate.rotation = 0;
                this.emit("settle", pad.x, pad.y);
                break;
              }
            }
          }
        }
      }
      for (let i = 0; i < this.crates.length; i++) {
        for (let j = i + 1; j < this.crates.length; j++) {
          const a = this.crates[i];
          const b = this.crates[j];
          if (Math.abs(a.z - b.z) > 22) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy);
          const minDist = CRATE_RADIUS * 2;
          if (d < minDist && d > 1e-3) {
            const nx = dx / d;
            const ny = dy / d;
            const overlap = (minDist - d) * 0.5;
            if (!a.settled) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
            }
            if (!b.settled) {
              b.x += nx * overlap;
              b.y += ny * overlap;
            }
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const vn = rvx * nx + rvy * ny;
            if (vn < 0) {
              const imp = -0.85 * vn;
              if (!a.settled) {
                a.vx -= imp * nx;
                a.vy -= imp * ny;
              }
              if (!b.settled) {
                b.vx += imp * nx;
                b.vy += imp * ny;
              }
              this.emit("wall", (a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
            }
          }
        }
      }
      for (const dom of this.dominoes) {
        if (!dom.toppled) continue;
        dom.toppleTime += dt;
        dom.x += dom.vx * dt;
        dom.y += dom.vy * dt;
        dom.vx *= Math.pow(0.08, dt);
        dom.vy *= Math.pow(0.08, dt);
        dom.angle += dom.vAngle * dt;
        dom.vAngle *= Math.pow(0.12, dt);
        if (dom.toppleTime > 0.05 && dom.toppleTime < 0.35) {
          for (const other of this.dominoes) {
            if (other.toppled) continue;
            const dx = other.x - dom.x;
            const dy = other.y - dom.y;
            const d = Math.hypot(dx, dy);
            if (d < 58) {
              const nx = d > 0.01 ? dx / d : 0;
              const ny = d > 0.01 ? dy / d : 1;
              this.toppleDomino(other, nx * 130, ny * 130);
            }
          }
        }
      }
      if (!this.won && !this.failed) {
        const allSettled = this.crates.length > 0 && this.crates.every((c) => c.settled);
        if (allSettled && this.dominoesToppledCount === 0) {
          this.won = true;
          this.emit("win", BOARD_W * 0.5, BOARD_H * 0.5);
        }
      }
    }
    toppleDomino(dom, vx, vy) {
      if (dom.toppled) return;
      dom.toppled = true;
      dom.toppleTime = 0;
      dom.vx = vx + (Math.random() - 0.5) * 45;
      dom.vy = vy + (Math.random() - 0.5) * 45;
      dom.vAngle = (Math.random() < 0.5 ? -1 : 1) * (4.5 + Math.random() * 4);
      this.dominoesToppledCount++;
      this.failed = true;
      this.emit("domino", dom.x, dom.y);
    }
  };

  // src/scenes/WorkshopScene.ts
  var GADGET_META = {
    spring: {
      label: "Spring",
      sprite: "spring_bumper",
      color: 15049266,
      shortTip: "Spring Bumper: Fires a strong push when a crate touches it!"
    },
    fan: {
      label: "Fan",
      sprite: "wind_fan",
      color: 6071480,
      shortTip: "Wind Fan: Blows a steady push force along its arrow!"
    },
    magnet: {
      label: "Magnet",
      sprite: "pull_magnet",
      color: 13189690,
      shortTip: "Pull Magnet: Pulls nearby crates toward its glowing poles!"
    },
    ramp: {
      label: "Ramp",
      sprite: "angled_ramp",
      color: 12089917,
      shortTip: "Angled Ramp: Deflects moving crates to change direction!"
    },
    slope: {
      label: "Slope",
      sprite: "launch_slope",
      color: 14261030,
      shortTip: "Sturdy Slope: Launches moving crates into the air over dominoes!"
    },
    chalk: {
      label: "Chalk",
      sprite: "toymaker",
      color: 16051160,
      shortTip: "Workshop Chalk: Drag on the floor to draw a glowing path guide!"
    }
  };
  var WorkshopScene = class extends import_phaser3.default.Scene {
    sim;
    levelIndex = 0;
    saveData;
    unsubscribeAutoSave = null;
    // Board & scaling
    boardContainer;
    boardScale = 1;
    boardOffsetX = 0;
    boardOffsetY = 0;
    // Board layers
    floorImg;
    trackGraphics;
    fieldGraphics;
    chalkGraphics;
    entityLayer;
    vectorGraphics;
    fxGraphics;
    selectionLayer;
    // Display object pools mapped by id
    padSprites = /* @__PURE__ */ new Map();
    gadgetSprites = /* @__PURE__ */ new Map();
    dominoSprites = /* @__PURE__ */ new Map();
    cogSprites = /* @__PURE__ */ new Map();
    crateSprites = /* @__PURE__ */ new Map();
    crateShadows = /* @__PURE__ */ new Map();
    toymakerSprite;
    // Toy-maker animation state
    toymakerCheerTimer = 0;
    toymakerGaspTimer = 0;
    toymakerTapTimer = 0;
    // Build / interaction state
    activeTool = "spring";
    selectedGadgetId = null;
    draggingGadgetId = null;
    dragOffsetX = 0;
    dragOffsetY = 0;
    dragMoved = false;
    // Chalk state (1 chalk stick per run/level)
    chalkPoints = [];
    isDrawingChalk = false;
    chalkSparkles = [];
    // Visual particles & dust
    dustMotes = [];
    particles = [];
    animTime = 0;
    simAccumulator = 0;
    // HUD layers
    topHud;
    bottomTray;
    bannerContainer;
    bannerText;
    bannerBg;
    modalLayer;
    // Selection gizmo buttons
    rotateBtn;
    removeBtn;
    selRingGraphics;
    constructor() {
      super("WorkshopScene");
    }
    init(data) {
      const requestedId = data?.levelId ?? 1;
      const idx = LEVELS.findIndex((l) => l.id === requestedId);
      this.levelIndex = idx >= 0 ? idx : 0;
      this.activeTool = "spring";
      this.selectedGadgetId = null;
      this.draggingGadgetId = null;
      this.chalkPoints = [];
      this.isDrawingChalk = false;
      this.chalkSparkles = [];
      this.particles = [];
      this.animTime = 0;
      this.simAccumulator = 0;
      this.toymakerCheerTimer = 0;
      this.toymakerGaspTimer = 0;
      this.toymakerTapTimer = 0;
    }
    create() {
      this.saveData = this.registry.get("saveData") ?? { ...DEFAULT_SAVE };
      SoundManager.get().setMuted(this.saveData.muted, this);
      this.cameras.main.setBackgroundColor("#2b1a0f");
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.sim = new WorkshopSim(LEVELS[this.levelIndex]);
      this.boardContainer = this.add.container(0, 0);
      this.floorImg = this.add.image(BOARD_W / 2, BOARD_H / 2, "attic_floor").setDisplaySize(BOARD_W, BOARD_H);
      this.trackGraphics = this.add.graphics();
      this.chalkGraphics = this.add.graphics();
      this.fieldGraphics = this.add.graphics();
      this.entityLayer = this.add.container(0, 0);
      this.vectorGraphics = this.add.graphics();
      this.fxGraphics = this.add.graphics();
      this.selectionLayer = this.add.container(0, 0);
      this.boardContainer.add([
        this.floorImg,
        this.trackGraphics,
        this.chalkGraphics,
        this.fieldGraphics,
        this.entityLayer,
        this.vectorGraphics,
        this.fxGraphics,
        this.selectionLayer
      ]);
      this.buildSelectionGizmo();
      this.dustMotes = [];
      for (let i = 0; i < 22; i++) {
        this.dustMotes.push({
          x: Math.random() * BOARD_W,
          y: Math.random() * BOARD_H,
          r: 1.4 + Math.random() * 2.4,
          vx: 7 + Math.random() * 11,
          vy: -3 - Math.random() * 6,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.topHud = this.add.container(0, 0);
      this.bottomTray = this.add.container(0, 0);
      this.bannerContainer = this.add.container(0, 0);
      this.modalLayer = this.add.container(0, 0);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#fff5e0",
        align: "center"
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
      this.rebuildLevelEntities();
      this.selectFirstAvailableTool();
      this.rebuildHud();
      this.layoutAll(this.scale.width, this.scale.height);
      this.setupInput();
      this.setupKeyboard();
      this.registerWindowHandle();
      const onResize = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layoutAll(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
    }
    get currentLevel() {
      return LEVELS[this.levelIndex];
    }
    selectFirstAvailableTool() {
      const order = ["spring", "fan", "magnet", "ramp", "slope"];
      for (const t of order) {
        if (t === "slope" && !this.isSlopeAvailable()) continue;
        if (this.sim.getRemainingInventory(t) > 0) {
          this.activeTool = t;
          return;
        }
      }
      this.activeTool = null;
    }
    isSlopeAvailable() {
      return this.saveData.slopeUnlocked || this.currentLevel.id >= 3;
    }
    buildSelectionGizmo() {
      this.selectionLayer.removeAll(true);
      this.selRingGraphics = this.add.graphics();
      this.rotateBtn = this.createMiniCircleButton(0, 0, "\u21BB", 13208110, () => {
        if (this.selectedGadgetId && !this.sim.running) {
          this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
          SoundManager.get().play(this, "wood_clack", 0.55);
          this.toymakerTapTimer = 0.25;
        }
      });
      this.removeBtn = this.createMiniCircleButton(0, 0, "\u2715", 12075830, () => {
        if (this.selectedGadgetId && !this.sim.running) {
          const id = this.selectedGadgetId;
          this.sim.removeGadget(id);
          const spr = this.gadgetSprites.get(id);
          if (spr) {
            spr.destroy();
            this.gadgetSprites.delete(id);
          }
          this.selectedGadgetId = null;
          SoundManager.get().play(this, "ui_click", 0.55);
          this.rebuildBottomTray();
        }
      });
      this.selectionLayer.add([this.selRingGraphics, this.rotateBtn, this.removeBtn]);
      this.selectionLayer.setVisible(false);
    }
    createMiniCircleButton(x, y, symbol, color, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(2823947, 0.5);
      g.fillCircle(2, 3, 21);
      g.fillStyle(color, 1);
      g.fillCircle(0, 0, 20);
      g.lineStyle(2.5, 16774102, 1);
      g.strokeCircle(0, 0, 20);
      const txt = this.add.text(0, 0, symbol, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "20px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      const hit = this.add.circle(0, 0, 24, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        SoundManager.get().unlockAndStartBgm(this);
        onClick();
      });
      c.add([g, txt, hit]);
      return c;
    }
    rebuildLevelEntities() {
      this.entityLayer.removeAll(true);
      this.padSprites.clear();
      this.gadgetSprites.clear();
      this.dominoSprites.clear();
      this.cogSprites.clear();
      this.crateSprites.clear();
      this.crateShadows.clear();
      for (const pad of this.currentLevel.pads) {
        const spr = this.add.image(pad.x, pad.y, "delivery_pad").setDisplaySize(76, 76);
        this.entityLayer.add(spr);
        this.padSprites.set(pad.id, spr);
      }
      for (const g of this.sim.gadgets) {
        this.spawnGadgetSprite(g);
      }
      for (const dom of this.sim.dominoes) {
        const spr = this.add.image(dom.x, dom.y, "domino").setDisplaySize(38, 38);
        this.entityLayer.add(spr);
        this.dominoSprites.set(dom.id, spr);
      }
      for (const cog of this.sim.cogs) {
        const spr = this.add.image(cog.x, cog.y, "cog").setDisplaySize(cog.radius * 2.15, cog.radius * 2.15);
        this.entityLayer.add(spr);
        this.cogSprites.set(cog.id, spr);
      }
      for (const crate of this.sim.crates) {
        const shadow = this.add.ellipse(crate.x + 4, crate.y + 6, 54, 48, 2363912, 0.32);
        const spr = this.add.image(crate.x, crate.y, "crate").setDisplaySize(56, 56);
        this.entityLayer.add([shadow, spr]);
        this.crateShadows.set(crate.id, shadow);
        this.crateSprites.set(crate.id, spr);
      }
      this.toymakerSprite = this.add.image(76, BOARD_H - 72, "toymaker").setDisplaySize(102, 102);
      this.entityLayer.add(this.toymakerSprite);
      this.drawCogTracks();
      this.setBanner(this.currentLevel.hint, 4532760);
    }
    spawnGadgetSprite(g) {
      const key = GADGET_META[g.type].sprite;
      const size = g.type === "ramp" || g.type === "slope" ? 88 : 74;
      const spr = this.add.image(g.x, g.y, key).setDisplaySize(size, size).setRotation(g.angle);
      if (g.fixed) {
        spr.setTint(14215410);
      }
      this.entityLayer.add(spr);
      for (const shadow of this.crateShadows.values()) {
        this.entityLayer.bringToTop(shadow);
      }
      for (const crate of this.crateSprites.values()) {
        this.entityLayer.bringToTop(crate);
      }
      if (this.toymakerSprite) {
        this.entityLayer.bringToTop(this.toymakerSprite);
      }
      this.gadgetSprites.set(g.id, spr);
    }
    drawCogTracks() {
      this.trackGraphics.clear();
      for (const cog of this.sim.cogs) {
        this.trackGraphics.lineStyle(16, 3875603, 0.85);
        this.trackGraphics.beginPath();
        this.trackGraphics.moveTo(cog.x1, cog.y1);
        this.trackGraphics.lineTo(cog.x2, cog.y2);
        this.trackGraphics.strokePath();
        this.trackGraphics.lineStyle(8, 1970440, 0.9);
        this.trackGraphics.beginPath();
        this.trackGraphics.moveTo(cog.x1, cog.y1);
        this.trackGraphics.lineTo(cog.x2, cog.y2);
        this.trackGraphics.strokePath();
        this.trackGraphics.fillStyle(12090926, 1);
        this.trackGraphics.fillCircle(cog.x1, cog.y1, 10);
        this.trackGraphics.fillCircle(cog.x2, cog.y2, 10);
        this.trackGraphics.fillStyle(4663829, 1);
        this.trackGraphics.fillCircle(cog.x1, cog.y1, 4);
        this.trackGraphics.fillCircle(cog.x2, cog.y2, 4);
      }
    }
    screenToBoard(sx, sy) {
      return {
        x: (sx - this.boardOffsetX) / this.boardScale,
        y: (sy - this.boardOffsetY) / this.boardScale
      };
    }
    isInsideBoard(bx, by) {
      return bx >= 24 && bx <= BOARD_W - 24 && by >= 24 && by <= BOARD_H - 24;
    }
    setupInput() {
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        SoundManager.get().unlockAndStartBgm(this);
        if (this.modalLayer.list.length > 0) return;
        if (currentlyOver.length > 0) return;
        const pt = this.screenToBoard(pointer.x, pointer.y);
        if (!this.isInsideBoard(pt.x, pt.y)) return;
        if (this.activeTool === "chalk" && !this.sim.running) {
          this.selectedGadgetId = null;
          this.chalkPoints = [{ x: pt.x, y: pt.y }];
          this.isDrawingChalk = true;
          SoundManager.get().play(this, "chalk_draw", 0.5, 60);
          this.rebuildBottomTray();
          return;
        }
        if (this.sim.running) return;
        for (let i = this.sim.gadgets.length - 1; i >= 0; i--) {
          const g = this.sim.gadgets[i];
          if (g.fixed) continue;
          if (Math.hypot(pt.x - g.x, pt.y - g.y) < 38) {
            this.selectedGadgetId = g.id;
            this.draggingGadgetId = g.id;
            this.dragOffsetX = g.x - pt.x;
            this.dragOffsetY = g.y - pt.y;
            this.dragMoved = false;
            SoundManager.get().play(this, "ui_click", 0.45);
            return;
          }
        }
        if (this.activeTool && this.activeTool !== "chalk") {
          const type = this.activeTool;
          if (type === "slope" && !this.isSlopeAvailable()) {
            this.setBanner("Clear Round 2 to unlock Sturdy Launch Slopes!", 7027228);
            return;
          }
          if (this.sim.getRemainingInventory(type) > 0) {
            const placed = this.sim.addGadget(type, pt.x, pt.y, 0);
            if (placed) {
              this.spawnGadgetSprite(placed);
              this.selectedGadgetId = placed.id;
              this.toymakerTapTimer = 0.35;
              this.spawnBurst(placed.x, placed.y, 16769694, 8);
              SoundManager.get().play(this, "wood_clack", 0.65);
              this.setBanner(
                `${GADGET_META[type].label} placed! Tap \u21BB or press R to aim, or drag to move.`,
                4532760
              );
              this.rebuildBottomTray();
              return;
            } else {
              this.setBanner("Keep gadgets clear of pads, dominoes, and other gadgets!", 8205858);
              return;
            }
          }
        }
        this.selectedGadgetId = null;
      });
      this.input.on("pointermove", (pointer) => {
        if (!pointer.isDown) return;
        const pt = this.screenToBoard(pointer.x, pointer.y);
        if (this.isDrawingChalk) {
          const last = this.chalkPoints[this.chalkPoints.length - 1];
          const clampedX = Math.max(46, Math.min(BOARD_W - 46, pt.x));
          const clampedY = Math.max(46, Math.min(BOARD_H - 46, pt.y));
          if (!last || Math.hypot(clampedX - last.x, clampedY - last.y) >= 10) {
            if (this.chalkPoints.length < 180) {
              this.chalkPoints.push({ x: clampedX, y: clampedY });
              SoundManager.get().play(this, "chalk_draw", 0.35, 95);
            }
          }
          return;
        }
        if (this.draggingGadgetId && !this.sim.running) {
          const targetX = pt.x + this.dragOffsetX;
          const targetY = pt.y + this.dragOffsetY;
          if (this.sim.moveGadget(this.draggingGadgetId, targetX, targetY)) {
            this.dragMoved = true;
          }
        }
      });
      this.input.on("pointerup", () => {
        if (this.isDrawingChalk) {
          this.isDrawingChalk = false;
          if (this.chalkPoints.length >= 2) {
            this.setBanner("Chalk guide drawn! Stars will sparkle along it when crates settle.", 4532760);
          }
        }
        if (this.draggingGadgetId) {
          if (this.dragMoved) {
            SoundManager.get().play(this, "wood_clack", 0.5);
          }
          this.draggingGadgetId = null;
          this.dragMoved = false;
        }
      });
    }
    setupKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-R", () => {
        if (this.selectedGadgetId && !this.sim.running) {
          this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
          SoundManager.get().play(this, "wood_clack", 0.55);
        }
      });
      kb.on("keydown-Q", () => {
        if (this.selectedGadgetId && !this.sim.running) {
          this.sim.rotateGadget(this.selectedGadgetId, -Math.PI / 4);
          SoundManager.get().play(this, "wood_clack", 0.55);
        }
      });
      kb.on("keydown-E", () => {
        if (this.selectedGadgetId && !this.sim.running) {
          this.sim.rotateGadget(this.selectedGadgetId, Math.PI / 4);
          SoundManager.get().play(this, "wood_clack", 0.55);
        }
      });
      kb.on("keydown-DELETE", () => this.deleteSelectedGadget());
      kb.on("keydown-BACKSPACE", () => this.deleteSelectedGadget());
      kb.on("keydown-SPACE", () => {
        if (this.modalLayer.list.length > 0) return;
        this.togglePlayReset();
      });
    }
    deleteSelectedGadget() {
      if (!this.selectedGadgetId || this.sim.running) return;
      const id = this.selectedGadgetId;
      if (this.sim.removeGadget(id)) {
        const spr = this.gadgetSprites.get(id);
        if (spr) {
          spr.destroy();
          this.gadgetSprites.delete(id);
        }
        this.selectedGadgetId = null;
        SoundManager.get().play(this, "ui_click", 0.5);
        this.rebuildBottomTray();
      }
    }
    togglePlayReset() {
      SoundManager.get().unlockAndStartBgm(this);
      this.modalLayer.removeAll(true);
      if (this.sim.running) {
        this.sim.resetSimulation();
        this.chalkSparkles = [];
        this.setBanner(this.currentLevel.hint, 4532760);
        SoundManager.get().play(this, "ui_click", 0.55);
      } else {
        this.selectedGadgetId = null;
        this.sim.start();
        this.toymakerTapTimer = 0.3;
        this.setBanner("Testing contraption! Watch the force arrows in action.", 3103292);
        SoundManager.get().play(this, "wood_clack", 0.6);
      }
      this.rebuildBottomTray();
    }
    setBanner(message, bgColor = 4532760) {
      this.bannerText.setText(message);
      const padX = 20;
      const w = Math.min(this.scale.width - 36, Math.max(260, this.bannerText.width + padX * 2));
      const h = 30;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(bgColor, 0.92);
      this.bannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.bannerBg.lineStyle(2, 13208110, 0.85);
      this.bannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    rebuildHud() {
      this.rebuildTopHud();
      this.rebuildBottomTray();
    }
    rebuildTopHud() {
      this.topHud.removeAll(true);
      const w = this.scale.width;
      const barH = 48;
      const bg = this.add.graphics();
      bg.fillStyle(3809811, 0.96);
      bg.fillRect(0, 0, w, barH);
      bg.lineStyle(2, 12090410, 0.9);
      bg.lineBetween(0, barH, w, barH);
      this.topHud.add(bg);
      const compact = w < 760;
      const leftX = compact ? 64 : 20;
      const roundLabel = this.add.text(
        leftX,
        barH / 2,
        `Round ${this.currentLevel.id}/${LEVELS.length}: ${this.currentLevel.name}`,
        {
          fontFamily: '"Spectral", Georgia, serif',
          fontSize: compact ? "17px" : "22px",
          fontStyle: "bold",
          color: "#fae8c8"
        }
      ).setOrigin(0, 0.5);
      this.topHud.add(roundLabel);
      if (!compact) {
        const tagX = leftX + roundLabel.width + 16;
        const tagTxt = this.add.text(tagX, barH / 2, this.currentLevel.conceptTag, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "12px",
          color: "#3d2211"
        }).setOrigin(0, 0.5);
        const tagBg = this.add.graphics();
        tagBg.fillStyle(15909467, 1);
        tagBg.fillRoundedRect(tagX - 8, barH / 2 - 11, tagTxt.width + 16, 22, 8);
        this.topHud.add([tagBg, tagTxt]);
      }
      const btnGap = 8;
      let cursorX = w - 14;
      const muteBtn = this.createTopBtn(
        cursorX - 46,
        barH / 2,
        92,
        36,
        SoundManager.get().isMuted() ? "Sound: Off" : "Sound: On",
        6175266,
        () => {
          const nextMuted = !SoundManager.get().isMuted();
          SoundManager.get().setMuted(nextMuted, this);
          this.saveData.muted = nextMuted;
          persistSaveData(this.saveData);
          this.rebuildTopHud();
        }
      );
      cursorX -= 92 + btnGap;
      const clearBtn = this.createTopBtn(
        cursorX - 38,
        barH / 2,
        76,
        36,
        "Clear",
        8010538,
        () => {
          if (this.sim.running) this.sim.resetSimulation();
          this.sim.clearPlacedGadgets();
          this.chalkPoints = [];
          this.chalkSparkles = [];
          this.selectedGadgetId = null;
          this.rebuildLevelEntities();
          this.rebuildBottomTray();
          SoundManager.get().play(this, "ui_click", 0.55);
        }
      );
      cursorX -= 76 + btnGap;
      const levelsBtn = this.createTopBtn(
        cursorX - 42,
        barH / 2,
        84,
        36,
        "Rounds",
        7030054,
        () => {
          SoundManager.get().play(this, "ui_click", 0.55);
          this.openLevelSelectModal();
        }
      );
      this.topHud.add([levelsBtn, clearBtn, muteBtn]);
    }
    createTopBtn(x, y, w, h, text, color, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(color, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(1.5, 13933640, 0.9);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const lbl = this.add.text(0, 0, text, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#fff4df"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, Math.max(44, w), Math.max(44, h), 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        SoundManager.get().unlockAndStartBgm(this);
        onClick();
      });
      c.add([g, lbl, hit]);
      return c;
    }
    rebuildBottomTray() {
      this.bottomTray.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 450 || w < 780;
      const trayH = compact ? 68 : 80;
      const trayY = h - trayH;
      const bg = this.add.graphics();
      bg.fillStyle(3809811, 0.97);
      bg.fillRect(0, trayY, w, trayH);
      bg.lineStyle(2.5, 12748333, 0.95);
      bg.lineBetween(0, trayY, w, trayY);
      this.bottomTray.add(bg);
      const tools = ["spring", "fan", "magnet", "ramp", "slope", "chalk"];
      const playBtnW = compact ? 116 : 148;
      const availW = w - playBtnW - 32;
      const slotW = Math.min(compact ? 82 : 104, Math.floor((availW - (tools.length - 1) * 8) / tools.length));
      const slotH = compact ? 54 : 62;
      const gap = 8;
      const totalSlotsW = tools.length * slotW + (tools.length - 1) * gap;
      const startX = Math.max(14, (availW - totalSlotsW) / 2 + 10);
      const centerY = trayY + trayH / 2;
      for (let i = 0; i < tools.length; i++) {
        const tool = tools[i];
        const sx = startX + i * (slotW + gap) + slotW / 2;
        const meta = GADGET_META[tool];
        const isSelected = this.activeTool === tool && !this.sim.running;
        const isChalk = tool === "chalk";
        const isSlopeLocked = tool === "slope" && !this.isSlopeAvailable();
        const totalForLevel = isChalk ? 1 : this.currentLevel.inventory[tool] ?? 0;
        const remaining = isChalk ? this.chalkPoints.length > 1 ? 0 : 1 : this.sim.getRemainingInventory(tool);
        const disabled = this.sim.running || isSlopeLocked || !isChalk && totalForLevel === 0;
        const slot = this.add.container(sx, centerY);
        const g = this.add.graphics();
        const fillCol = isSelected ? 8080420 : disabled ? 2890512 : 5386780;
        g.fillStyle(fillCol, 1);
        g.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        g.lineStyle(isSelected ? 3 : 1.5, isSelected ? 16766315 : 10710572, disabled ? 0.4 : 0.95);
        g.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        const iconSize = compact ? 28 : 34;
        const icon = this.add.image(0, compact ? -8 : -9, meta.sprite).setDisplaySize(iconSize, iconSize).setAlpha(disabled ? 0.35 : 1);
        const lbl = this.add.text(0, compact ? 15 : 18, meta.label, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "12px" : "13px",
          color: disabled ? "#8d745c" : "#fae8c8"
        }).setOrigin(0.5);
        slot.add([g, icon, lbl]);
        if (isSlopeLocked) {
          const lockTxt = this.add.text(slotW / 2 - 6, -slotH / 2 + 6, "\u{1F512}", { fontSize: "12px" }).setOrigin(1, 0);
          slot.add(lockTxt);
        } else if (isChalk || totalForLevel > 0) {
          const badgeCol = remaining > 0 ? 14917163 : 7033664;
          const badgeBg = this.add.graphics();
          badgeBg.fillStyle(badgeCol, 1);
          badgeBg.fillRoundedRect(slotW / 2 - 26, -slotH / 2 + 4, 22, 18, 6);
          const badgeTxt = this.add.text(slotW / 2 - 15, -slotH / 2 + 13, isChalk ? remaining > 0 ? "1" : "\u2713" : `${remaining}`, {
            fontFamily: '"Varela Round", sans-serif',
            fontSize: "12px",
            color: "#2b1608"
          }).setOrigin(0.5);
          slot.add([badgeBg, badgeTxt]);
        }
        const hit = this.add.rectangle(0, 0, Math.max(44, slotW), Math.max(44, slotH), 0, 0).setInteractive({ useHandCursor: !disabled });
        hit.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          SoundManager.get().unlockAndStartBgm(this);
          if (this.sim.running) return;
          if (isSlopeLocked) {
            this.setBanner("Clear Round 2 to unlock Sturdy Launch Slopes!", 7027228);
            SoundManager.get().play(this, "ui_click", 0.4);
            return;
          }
          if (!isChalk && totalForLevel === 0) {
            this.setBanner(`${meta.label} is not needed in this round.`, 6043166);
            return;
          }
          this.activeTool = tool;
          this.selectedGadgetId = null;
          SoundManager.get().play(this, "ui_click", 0.55);
          this.setBanner(meta.shortTip, 4532760);
          this.rebuildBottomTray();
        });
        slot.add(hit);
        this.bottomTray.add(slot);
      }
      const playX = w - playBtnW / 2 - 14;
      const isRunning = this.sim.running;
      const playContainer = this.add.container(playX, centerY);
      const pg = this.add.graphics();
      const fill = isRunning ? 13204260 : 3639117;
      const dark = isRunning ? 8867346 : 2251057;
      pg.fillStyle(dark, 1);
      pg.fillRoundedRect(-playBtnW / 2, -slotH / 2 + 3, playBtnW, slotH, 12);
      pg.fillStyle(fill, 1);
      pg.fillRoundedRect(-playBtnW / 2, -slotH / 2, playBtnW, slotH - 3, 12);
      pg.lineStyle(2.5, 16242836, 0.95);
      pg.strokeRoundedRect(-playBtnW / 2 + 2, -slotH / 2 + 2, playBtnW - 4, slotH - 7, 10);
      const playTxt = this.add.text(0, -1, isRunning ? "\u21BA EDIT" : "\u25B6 PLAY", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: compact ? "17px" : "20px",
        color: "#fff9eb",
        stroke: "#241409",
        strokeThickness: 3
      }).setOrigin(0.5);
      const playHit = this.add.rectangle(0, 0, Math.max(44, playBtnW), Math.max(44, slotH), 0, 0).setInteractive({ useHandCursor: true });
      playHit.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.togglePlayReset();
      });
      playContainer.add([pg, playTxt, playHit]);
      this.bottomTray.add(playContainer);
    }
    openLevelSelectModal() {
      this.modalLayer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 1576198, 0.72).setInteractive();
      this.modalLayer.add(backdrop);
      const cardW = Math.min(540, w - 36);
      const cardH = Math.min(350, h - 36);
      const card = this.add.container(w / 2, h / 2);
      const g = this.add.graphics();
      g.fillStyle(4927003, 0.98);
      g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      g.fillStyle(16379348, 0.98);
      g.fillRoundedRect(-cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 12);
      g.lineStyle(3, 13208110, 1);
      g.strokeRoundedRect(-cardW / 2 + 3, -cardH / 2 + 3, cardW - 6, cardH - 6, 16);
      card.add(g);
      const heading = this.add.text(0, -cardH / 2 + 34, "Workshop Rounds", {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: "28px",
        fontStyle: "bold",
        color: "#3d2211"
      }).setOrigin(0.5);
      card.add(heading);
      const rowStartY = -cardH / 2 + 84;
      const rowStep = 44;
      for (let i = 0; i < LEVELS.length; i++) {
        const lvl = LEVELS[i];
        const unlocked = lvl.id <= this.saveData.unlockedLevel || this.saveData.completedLevels.includes(lvl.id);
        const completed = this.saveData.completedLevels.includes(lvl.id);
        const ry = rowStartY + i * rowStep;
        const rw = cardW - 52;
        const row = this.add.container(0, ry);
        const rg = this.add.graphics();
        const active = i === this.levelIndex;
        rg.fillStyle(active ? 15321479 : unlocked ? 15720641 : 14273976, 1);
        rg.fillRoundedRect(-rw / 2, -18, rw, 36, 9);
        rg.lineStyle(2, active ? 10246680 : 12098674, 1);
        rg.strokeRoundedRect(-rw / 2, -18, rw, 36, 9);
        const leftText = this.add.text(-rw / 2 + 14, 0, `${lvl.id}. ${lvl.name}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "15px",
          color: unlocked ? "#3d2211" : "#857563"
        }).setOrigin(0, 0.5);
        const rightText = this.add.text(rw / 2 - 14, 0, completed ? "\u2605 Cleared" : unlocked ? lvl.conceptTag : "\u{1F512} Locked", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: completed ? "#b86c14" : unlocked ? "#6b4728" : "#857563"
        }).setOrigin(1, 0.5);
        row.add([rg, leftText, rightText]);
        if (unlocked) {
          const hit = this.add.rectangle(0, 0, rw, 40, 0, 0).setInteractive({ useHandCursor: true });
          hit.on("pointerdown", (pointer) => {
            pointer.event?.stopPropagation?.();
            SoundManager.get().play(this, "ui_click", 0.55);
            this.modalLayer.removeAll(true);
            this.loadRound(i);
          });
          row.add(hit);
        }
        card.add(row);
      }
      const closeBtn = this.createTopBtn(0, cardH / 2 - 32, 120, 36, "Close", 7030054, () => {
        SoundManager.get().play(this, "ui_click", 0.5);
        this.modalLayer.removeAll(true);
      });
      card.add(closeBtn);
      this.modalLayer.add(card);
    }
    openVictoryModal(justUnlockedSlope) {
      this.modalLayer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 1576198, 0.65).setInteractive();
      this.modalLayer.add(backdrop);
      const cardW = Math.min(500, w - 36);
      const cardH = Math.min(justUnlockedSlope ? 310 : 268, h - 32);
      const card = this.add.container(w / 2, h / 2);
      const g = this.add.graphics();
      g.fillStyle(4927003, 0.98);
      g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
      g.fillStyle(16445656, 0.98);
      g.fillRoundedRect(-cardW / 2 + 10, -cardH / 2 + 10, cardW - 20, cardH - 20, 14);
      g.lineStyle(3.5, 13932076, 1);
      g.strokeRoundedRect(-cardW / 2 + 3, -cardH / 2 + 3, cardW - 6, cardH - 6, 18);
      card.add(g);
      const stars = this.add.text(0, -cardH / 2 + 34, "\u2605  \u2605  \u2605", {
        fontFamily: '"Spectral", serif',
        fontSize: "28px",
        color: "#e09922"
      }).setOrigin(0.5);
      const isLast = this.levelIndex >= LEVELS.length - 1;
      const title = this.add.text(0, -cardH / 2 + 72, isLast ? "Workshop Mastered!" : "Delivery Complete!", {
        fontFamily: '"Spectral", Georgia, serif',
        fontSize: "30px",
        fontStyle: "bold",
        color: "#3d2211"
      }).setOrigin(0.5);
      const lesson = this.add.text(0, -cardH / 2 + 118, this.currentLevel.victoryLesson, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "15px",
        color: "#5c3c22",
        align: "center",
        wordWrap: { width: cardW - 64 }
      }).setOrigin(0.5);
      card.add([stars, title, lesson]);
      if (justUnlockedSlope) {
        const unlockY = -cardH / 2 + 178;
        const ug = this.add.graphics();
        ug.fillStyle(16111242, 1);
        ug.fillRoundedRect(-cardW / 2 + 28, unlockY - 22, cardW - 56, 44, 10);
        ug.lineStyle(2, 12088605, 1);
        ug.strokeRoundedRect(-cardW / 2 + 28, unlockY - 22, cardW - 56, 44, 10);
        const uIcon = this.add.image(-cardW / 2 + 56, unlockY, "launch_slope").setDisplaySize(36, 36);
        const uTxt = this.add.text(14, unlockY, "NEW UNLOCK: Sturdy Launch Slope!", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "15px",
          color: "#4a270b"
        }).setOrigin(0.5);
        card.add([ug, uIcon, uTxt]);
      }
      const btnY = cardH / 2 - 42;
      const replayBtn = this.createTopBtn(-86, btnY, 136, 42, "\u21BA Replay", 7030054, () => {
        SoundManager.get().play(this, "ui_click", 0.55);
        this.modalLayer.removeAll(true);
        this.sim.resetSimulation();
        this.rebuildBottomTray();
      });
      const nextBtn = this.createTopBtn(
        86,
        btnY,
        152,
        42,
        isLast ? "Play Round 1" : "Next Round \u25B6",
        3639117,
        () => {
          SoundManager.get().play(this, "ui_click", 0.55);
          this.modalLayer.removeAll(true);
          this.loadRound(isLast ? 0 : this.levelIndex + 1);
        }
      );
      card.add([replayBtn, nextBtn]);
      this.modalLayer.add(card);
    }
    loadRound(index) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.selectedGadgetId = null;
      this.draggingGadgetId = null;
      this.chalkPoints = [];
      this.chalkSparkles = [];
      this.particles = [];
      this.modalLayer.removeAll(true);
      this.sim.loadLevel(LEVELS[this.levelIndex]);
      this.rebuildLevelEntities();
      this.selectFirstAvailableTool();
      this.rebuildHud();
      this.layoutAll(this.scale.width, this.scale.height);
    }
    layoutAll(w, h) {
      const compact = h < 450 || w < 780;
      const topH = 48;
      const bottomH = compact ? 68 : 80;
      const bannerH = 34;
      const availW = Math.max(200, w - 20);
      const availH = Math.max(160, h - topH - bottomH - bannerH - 10);
      this.boardScale = Math.min(availW / BOARD_W, availH / BOARD_H);
      const scaledW = BOARD_W * this.boardScale;
      const scaledH = BOARD_H * this.boardScale;
      this.boardOffsetX = (w - scaledW) / 2;
      this.boardOffsetY = topH + bannerH + (availH - scaledH) / 2 + 4;
      this.boardContainer.setPosition(this.boardOffsetX, this.boardOffsetY).setScale(this.boardScale);
      this.bannerContainer.setPosition(w / 2, topH + bannerH / 2 + 3);
      this.rebuildTopHud();
      this.rebuildBottomTray();
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.4;
        const spd = 45 + Math.random() * 95;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3,
          color,
          size: 3 + Math.random() * 3.5
        });
      }
    }
    handleSimEvents() {
      const events = this.sim.drainEvents();
      for (const ev of events) {
        switch (ev.type) {
          case "spring":
            SoundManager.get().play(this, "spring_boing", 0.72, 120);
            this.spawnBurst(ev.x, ev.y, 16765530, 12);
            break;
          case "wind":
            SoundManager.get().play(this, "wind_whoosh", 0.35, 380);
            break;
          case "magnet":
            SoundManager.get().play(this, "magnet_hum", 0.32, 360);
            break;
          case "ramp":
            SoundManager.get().play(this, "wood_clack", 0.65, 90);
            this.spawnBurst(ev.x, ev.y, 16111268, 7);
            break;
          case "launch":
            SoundManager.get().play(this, "ramp_launch", 0.72, 150);
            this.spawnBurst(ev.x, ev.y, 16770178, 14);
            break;
          case "cog":
            SoundManager.get().play(this, "wood_clack", 0.7, 110);
            this.spawnBurst(ev.x, ev.y, 15247176, 9);
            break;
          case "wall":
            SoundManager.get().play(this, "wood_clack", 0.42, 110);
            break;
          case "domino":
            SoundManager.get().play(this, "domino_clatter", 0.72, 220);
            this.toymakerGaspTimer = 0.85;
            this.setBanner("Oops! Dominoes tumbled \u2014 tap \u21BA EDIT to reset instantly!", 8860194);
            break;
          case "settle":
            SoundManager.get().play(this, "music_box_chime", 0.8, 120);
            this.toymakerCheerTimer = 1.4;
            this.spawnBurst(ev.x, ev.y, 16770682, 18);
            if (this.chalkPoints.length >= 2) {
              for (let i = 0; i < 14; i++) {
                this.chalkSparkles.push({
                  t: i / 14 * 0.6,
                  speed: 0.32 + Math.random() * 0.2,
                  size: 4 + Math.random() * 3.5,
                  alpha: 1
                });
              }
            }
            break;
          case "win":
            this.onLevelWin();
            break;
        }
      }
    }
    onLevelWin() {
      SoundManager.get().play(this, "level_fanfare", 0.85, 200);
      this.toymakerCheerTimer = 2.4;
      const lvl = this.currentLevel;
      if (!this.saveData.completedLevels.includes(lvl.id)) {
        this.saveData.completedLevels.push(lvl.id);
      }
      if (lvl.id < LEVELS.length && this.saveData.unlockedLevel < lvl.id + 1) {
        this.saveData.unlockedLevel = lvl.id + 1;
      }
      let justUnlockedSlope = false;
      if (lvl.unlocksSlopeAfter && !this.saveData.slopeUnlocked) {
        this.saveData.slopeUnlocked = true;
        justUnlockedSlope = true;
      }
      persistSaveData(this.saveData);
      this.time.delayedCall(650, () => {
        if (this.scene.isActive() && this.sim.won) {
          this.openVictoryModal(justUnlockedSlope);
        }
      });
    }
    stepDeterministic(seconds) {
      const fixedDt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / fixedDt));
      for (let i = 0; i < steps; i++) {
        this.sim.step(fixedDt);
        this.handleSimEvents();
      }
      this.syncVisuals(fixedDt);
      this.syncWindowState();
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animTime += dt;
      const fixedDt = 1 / 60;
      this.simAccumulator += dt;
      while (this.simAccumulator >= fixedDt) {
        this.sim.step(fixedDt);
        this.handleSimEvents();
        this.simAccumulator -= fixedDt;
      }
      this.syncVisuals(dt);
      this.syncWindowState();
    }
    syncVisuals(dt) {
      for (const g of this.sim.gadgets) {
        const spr = this.gadgetSprites.get(g.id);
        if (!spr) continue;
        spr.setPosition(g.x, g.y).setRotation(g.angle);
        const baseSize = g.type === "ramp" || g.type === "slope" ? 88 : 74;
        const kick = g.triggerAnim > 0 ? 1 + Math.sin(g.triggerAnim * Math.PI) * 0.16 : 1;
        spr.setDisplaySize(baseSize * kick, baseSize * kick);
      }
      for (const dom of this.sim.dominoes) {
        const spr = this.dominoSprites.get(dom.id);
        if (!spr) continue;
        spr.setPosition(dom.x, dom.y).setRotation(dom.angle);
        spr.setAlpha(dom.toppled ? 0.78 : 1);
      }
      for (const cog of this.sim.cogs) {
        const spr = this.cogSprites.get(cog.id);
        if (!spr) continue;
        spr.setPosition(cog.x, cog.y).setRotation(cog.spinAngle);
      }
      for (const crate of this.sim.crates) {
        const spr = this.crateSprites.get(crate.id);
        const shadow = this.crateShadows.get(crate.id);
        if (!spr || !shadow) continue;
        const liftScale = 1 + crate.z * 48e-4;
        spr.setPosition(crate.x, crate.y - crate.z * 0.72).setDisplaySize(56 * liftScale, 56 * liftScale).setRotation(crate.rotation);
        const shadowShrink = Math.max(0.55, 1 - crate.z * 45e-4);
        shadow.setPosition(crate.x + 4 + crate.z * 0.18, crate.y + 6 + crate.z * 0.15).setScale(shadowShrink).setAlpha(Math.max(0.14, 0.34 - crate.z * 2e-3));
      }
      if (this.toymakerSprite) {
        if (this.toymakerCheerTimer > 0) {
          this.toymakerCheerTimer = Math.max(0, this.toymakerCheerTimer - dt);
          const hop = Math.abs(Math.sin(this.animTime * 10)) * 16;
          this.toymakerSprite.setPosition(76, BOARD_H - 72 - hop);
          this.toymakerSprite.setRotation(Math.sin(this.animTime * 12) * 0.12);
        } else if (this.toymakerGaspTimer > 0) {
          this.toymakerGaspTimer = Math.max(0, this.toymakerGaspTimer - dt);
          this.toymakerSprite.setPosition(
            76 + Math.sin(this.animTime * 28) * 4,
            BOARD_H - 72
          );
          this.toymakerSprite.setRotation(-0.08);
        } else if (this.toymakerTapTimer > 0) {
          this.toymakerTapTimer = Math.max(0, this.toymakerTapTimer - dt);
          this.toymakerSprite.setPosition(76, BOARD_H - 72);
          this.toymakerSprite.setRotation(Math.sin(this.toymakerTapTimer * 18) * 0.14);
        } else {
          this.toymakerSprite.setPosition(
            76,
            BOARD_H - 72 + Math.sin(this.animTime * 2.5) * 3
          );
          this.toymakerSprite.setRotation(Math.sin(this.animTime * 1.6) * 0.03);
        }
      }
      this.drawChalk(dt);
      this.drawFields();
      this.drawCrateForceVectors();
      this.updateSelectionGizmo();
      this.drawFx(dt);
    }
    drawChalk(dt) {
      this.chalkGraphics.clear();
      if (this.chalkPoints.length < 2) return;
      this.chalkGraphics.lineStyle(9, 16775398, 0.22);
      this.chalkGraphics.beginPath();
      this.chalkGraphics.moveTo(this.chalkPoints[0].x, this.chalkPoints[0].y);
      for (let i = 1; i < this.chalkPoints.length; i++) {
        this.chalkGraphics.lineTo(this.chalkPoints[i].x, this.chalkPoints[i].y);
      }
      this.chalkGraphics.strokePath();
      this.chalkGraphics.lineStyle(4, 16774620, 0.85);
      for (let i = 0; i < this.chalkPoints.length - 1; i += 2) {
        const a = this.chalkPoints[i];
        const b = this.chalkPoints[i + 1];
        this.chalkGraphics.lineBetween(a.x, a.y, b.x, b.y);
      }
      for (let i = this.chalkSparkles.length - 1; i >= 0; i--) {
        const sp = this.chalkSparkles[i];
        sp.t += sp.speed * dt;
        if (sp.t >= 1) {
          this.chalkSparkles.splice(i, 1);
          continue;
        }
        const idxF = sp.t * (this.chalkPoints.length - 1);
        const idx = Math.min(this.chalkPoints.length - 2, Math.floor(idxF));
        const frac = idxF - idx;
        const a = this.chalkPoints[idx];
        const b = this.chalkPoints[idx + 1];
        const px = a.x + (b.x - a.x) * frac;
        const py = a.y + (b.y - a.y) * frac;
        const alpha = Math.sin(sp.t * Math.PI);
        this.drawStar(this.chalkGraphics, px, py, sp.size, 16773798, alpha);
      }
    }
    drawStar(g, cx, cy, r, color, alpha) {
      g.fillStyle(color, alpha);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const ang = Math.PI * i / 4;
        const x = cx + Math.cos(ang) * rad;
        const y = cy + Math.sin(ang) * rad;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fillPath();
    }
    drawFields() {
      this.fieldGraphics.clear();
      for (const pad of this.currentLevel.pads) {
        const settled = this.sim.crates.some((c) => c.settledPadId === pad.id);
        const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 3.2);
        this.fieldGraphics.lineStyle(
          settled ? 4 : 2.5,
          settled ? 16770168 : 16107611,
          settled ? 0.9 : 0.35 + pulse * 0.28
        );
        this.fieldGraphics.strokeCircle(pad.x, pad.y, settled ? 46 : 42 + pulse * 5);
      }
      for (const g of this.sim.gadgets) {
        const cos = Math.cos(g.angle);
        const sin = Math.sin(g.angle);
        if (g.type === "spring") {
          if (g.cooldown <= 0) {
            const pulse = 0.5 + 0.5 * Math.sin(g.pulsePhase);
            this.fieldGraphics.fillStyle(16765530, 0.14 + pulse * 0.16);
            this.fieldGraphics.fillCircle(g.x, g.y, 38 + pulse * 7);
            this.fieldGraphics.lineStyle(2.5, 16768890, 0.55 + pulse * 0.35);
            this.fieldGraphics.strokeCircle(g.x, g.y, 35 + pulse * 5);
          }
          this.drawArrow(
            this.fieldGraphics,
            g.x + cos * 30,
            g.y + sin * 30,
            g.x + cos * 92,
            g.y + sin * 92,
            16763210,
            4860172,
            4.5
          );
        } else if (g.type === "fan") {
          const perpX = -sin;
          const perpY = cos;
          const p1x = g.x + cos * 24 + perpX * (FAN_HALF_WIDTH * 0.72);
          const p1y = g.y + sin * 24 + perpY * (FAN_HALF_WIDTH * 0.72);
          const p2x = g.x + cos * 24 - perpX * (FAN_HALF_WIDTH * 0.72);
          const p2y = g.y + sin * 24 - perpY * (FAN_HALF_WIDTH * 0.72);
          const p3x = g.x + cos * FAN_RANGE - perpX * (FAN_HALF_WIDTH * 1.15);
          const p3y = g.y + sin * FAN_RANGE - perpY * (FAN_HALF_WIDTH * 1.15);
          const p4x = g.x + cos * FAN_RANGE + perpX * (FAN_HALF_WIDTH * 1.15);
          const p4y = g.y + sin * FAN_RANGE + perpY * (FAN_HALF_WIDTH * 1.15);
          this.fieldGraphics.fillStyle(10216178, 0.14);
          this.fieldGraphics.beginPath();
          this.fieldGraphics.moveTo(p1x, p1y);
          this.fieldGraphics.lineTo(p4x, p4y);
          this.fieldGraphics.lineTo(p3x, p3y);
          this.fieldGraphics.lineTo(p2x, p2y);
          this.fieldGraphics.closePath();
          this.fieldGraphics.fillPath();
          const flow = this.animTime * 1.6 % 1;
          for (let lane = -1; lane <= 1; lane++) {
            const offset = lane * 26;
            for (let seg = 0; seg < 3; seg++) {
              const frac = (seg / 3 + flow) % 1;
              const d0 = 36 + frac * (FAN_RANGE - 70);
              const d1 = d0 + 34;
              const sx = g.x + cos * d0 + perpX * offset;
              const sy = g.y + sin * d0 + perpY * offset;
              const ex = g.x + cos * d1 + perpX * offset;
              const ey = g.y + sin * d1 + perpY * offset;
              this.fieldGraphics.lineStyle(2.5, 13957119, Math.sin(frac * Math.PI) * 0.75);
              this.fieldGraphics.lineBetween(sx, sy, ex, ey);
            }
          }
          this.drawArrow(
            this.fieldGraphics,
            g.x + cos * 36,
            g.y + sin * 36,
            g.x + cos * 116,
            g.y + sin * 116,
            7329003,
            1854041,
            4
          );
        } else if (g.type === "magnet") {
          const pullWave = 1 - this.animTime * 0.85 % 1;
          const r = 45 + pullWave * (MAGNET_RANGE - 60);
          this.fieldGraphics.lineStyle(2, 15227471, (1 - pullWave) * 0.45);
          this.fieldGraphics.strokeCircle(g.x, g.y, r);
          this.fieldGraphics.lineStyle(1.5, 15227471, 0.22);
          this.fieldGraphics.strokeCircle(g.x, g.y, MAGNET_RANGE);
          for (const spread of [-0.45, 0.45]) {
            const a = g.angle + spread;
            const ox = g.x + Math.cos(a) * 124;
            const oy = g.y + Math.sin(a) * 124;
            const ix = g.x + Math.cos(a) * 52;
            const iy = g.y + Math.sin(a) * 52;
            this.drawArrow(this.fieldGraphics, ox, oy, ix, iy, 15885399, 6035474, 3.5);
          }
        } else if (g.type === "ramp") {
          const nx = -sin;
          const ny = cos;
          this.drawArrow(
            this.fieldGraphics,
            g.x + nx * 18,
            g.y + ny * 18,
            g.x + nx * 52,
            g.y + ny * 52,
            16241291,
            4860172,
            3
          );
          this.drawArrow(
            this.fieldGraphics,
            g.x - nx * 18,
            g.y - ny * 18,
            g.x - nx * 52,
            g.y - ny * 52,
            16241291,
            4860172,
            3
          );
        } else if (g.type === "slope") {
          this.drawArrow(
            this.fieldGraphics,
            g.x + cos * 32,
            g.y + sin * 32,
            g.x + cos * 110,
            g.y + sin * 110,
            16769385,
            5846025,
            4.5
          );
        }
      }
    }
    drawCrateForceVectors() {
      this.vectorGraphics.clear();
      if (!this.sim.running) return;
      for (const crate of this.sim.crates) {
        if (crate.settled) continue;
        const cx = crate.x;
        const cy = crate.y - crate.z * 0.72;
        const spd = Math.hypot(crate.vx, crate.vy);
        if (spd > 32) {
          const vLen = Math.min(72, 24 + spd * 0.12);
          this.drawArrow(
            this.vectorGraphics,
            cx,
            cy,
            cx + crate.vx / spd * vLen,
            cy + crate.vy / spd * vLen,
            16774876,
            5386520,
            2.5
          );
        }
        for (const f of crate.forces) {
          const mag = Math.hypot(f.fx, f.fy);
          if (mag < 25) continue;
          const len = Math.min(95, 24 + mag * 0.14);
          const ux = f.fx / mag;
          const uy = f.fy / mag;
          const fill = f.kind === "pull" ? 15885399 : f.kind === "launch" ? 16770155 : 7329003;
          const stroke = f.kind === "pull" ? 6035474 : 1850698;
          this.drawArrow(this.vectorGraphics, cx, cy, cx + ux * len, cy + uy * len, fill, stroke, 3.5);
        }
        const netMag = Math.hypot(crate.netFx, crate.netFy);
        if (netMag > 35) {
          const len = Math.min(110, 28 + netMag * 0.15);
          const ux = crate.netFx / netMag;
          const uy = crate.netFy / netMag;
          this.drawArrow(
            this.vectorGraphics,
            cx,
            cy,
            cx + ux * len,
            cy + uy * len,
            16773800,
            4859402,
            5
          );
        }
      }
    }
    drawArrow(g, x1, y1, x2, y2, fillColor, outlineColor, thickness) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = 11 + thickness;
      const headSpread = 0.52;
      g.lineStyle(thickness + 3, outlineColor, 0.85);
      g.lineBetween(x1, y1, x2, y2);
      g.lineStyle(thickness, fillColor, 0.96);
      g.lineBetween(x1, y1, x2, y2);
      const ax = x2 - Math.cos(angle - headSpread) * headLen;
      const ay = y2 - Math.sin(angle - headSpread) * headLen;
      const bx = x2 - Math.cos(angle + headSpread) * headLen;
      const by = y2 - Math.sin(angle + headSpread) * headLen;
      g.fillStyle(fillColor, 0.98);
      g.lineStyle(2, outlineColor, 0.9);
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(ax, ay);
      g.lineTo(bx, by);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    updateSelectionGizmo() {
      if (!this.selectedGadgetId || this.sim.running) {
        this.selectionLayer.setVisible(false);
        return;
      }
      const g = this.sim.gadgets.find((item) => item.id === this.selectedGadgetId);
      if (!g) {
        this.selectionLayer.setVisible(false);
        return;
      }
      this.selectionLayer.setVisible(true);
      this.selRingGraphics.clear();
      this.selRingGraphics.lineStyle(3, 16769149, 0.95);
      this.selRingGraphics.strokeCircle(g.x, g.y, 44);
      const offsetY = g.y < 110 ? 54 : -54;
      this.rotateBtn.setPosition(g.x - 28, g.y + offsetY);
      this.removeBtn.setPosition(g.x + 28, g.y + offsetY);
    }
    drawFx(dt) {
      this.fxGraphics.clear();
      for (const m of this.dustMotes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.phase += dt * 1.9;
        if (m.x > BOARD_W) m.x = 0;
        if (m.y < 0) m.y = BOARD_H;
        const a = 0.18 + 0.25 * (0.5 + 0.5 * Math.sin(m.phase));
        this.fxGraphics.fillStyle(16773572, a);
        this.fxGraphics.fillCircle(m.x, m.y, m.r);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        const alpha = 1 - p.life / p.maxLife;
        this.fxGraphics.fillStyle(p.color, alpha);
        this.fxGraphics.fillCircle(p.x, p.y, p.size * alpha);
      }
    }
    registerWindowHandle() {
      if (!window.game) return;
      window.game.sim = (seconds) => {
        this.stepDeterministic(seconds);
      };
      window.game.startLevel = (levelId) => {
        const idx = LEVELS.findIndex((l) => l.id === levelId);
        if (idx >= 0) this.loadRound(idx);
      };
      window.game.triggerPlay = () => {
        if (!this.sim.running) this.togglePlayReset();
      };
      window.game.triggerReset = () => {
        if (this.sim.running) this.togglePlayReset();
      };
      window.game.placeGadget = (type, x, y, angleDeg = 0) => {
        if (this.sim.running) return null;
        const placed = this.sim.addGadget(type, x, y, angleDeg * Math.PI / 180);
        if (placed) {
          this.spawnGadgetSprite(placed);
          this.rebuildBottomTray();
          this.syncWindowState();
          return placed.id;
        }
        return null;
      };
      this.syncWindowState();
    }
    syncWindowState() {
      if (!window.game) return;
      const settled = this.sim.crates.filter((c) => c.settled).length;
      window.game.state.screen = "playing";
      window.game.state.mode = this.sim.won ? "won" : this.sim.failed ? "failed" : this.sim.running ? "running" : "build";
      window.game.state.level = this.currentLevel.id;
      window.game.state.levelName = this.currentLevel.name;
      window.game.state.score = this.saveData.completedLevels.length * 100 + settled * 25;
      window.game.state.lives = this.sim.failed ? 0 : 1;
      window.game.state.cratesSettled = settled;
      window.game.state.totalCrates = this.sim.crates.length;
      window.game.state.dominoesToppled = this.sim.dominoesToppledCount;
      window.game.state.gadgetsPlaced = this.sim.gadgets.filter((g) => !g.fixed).length;
      window.game.state.slopeUnlocked = this.isSlopeAvailable();
      window.game.state.chalkDrawn = this.chalkPoints.length >= 2;
      const firstCrate = this.sim.crates[0];
      window.game.state.player = firstCrate ? { x: Math.round(firstCrate.x), y: Math.round(firstCrate.y) } : { x: 76, y: BOARD_H - 72 };
    }
  };

  // src/main.ts
  var gameHandle = {
    state: {
      screen: "title",
      mode: "build",
      level: 1,
      levelName: "First Push",
      score: 0,
      lives: 1,
      cratesSettled: 0,
      totalCrates: 1,
      dominoesToppled: 0,
      gadgetsPlaced: 0,
      slopeUnlocked: false,
      chalkDrawn: false,
      player: { x: 230, y: 280 }
    },
    sim: () => {
    },
    pause: () => {
      phaserGame.scene.getScenes(true).forEach((s) => s.scene.pause());
    },
    resume: () => {
      phaserGame.scene.getScenes(false).forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    }
  };
  window.game = gameHandle;
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#2c1b10",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      pixelArt: false,
      roundPixels: false
    },
    audio: {
      disableWebAudio: false
    },
    scene: [BootScene, TitleScene, WorkshopScene]
  };
  var phaserGame = new import_phaser4.default.Game(config);
  phaserGame.events.once("ready", () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZ5U1Bpai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvbGV2ZWxzL2xldmVscy50cyIsICIuLi9zcmMvc2NlbmVzL1dvcmtzaG9wU2NlbmUudHMiLCAiLi4vc3JjL3BoeXNpY3MvV29ya3Nob3BTaW0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFdvcmtzaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3Jrc2hvcFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgbW9kZTogJ2J1aWxkJyxcbiAgICBsZXZlbDogMSxcbiAgICBsZXZlbE5hbWU6ICdGaXJzdCBQdXNoJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMSxcbiAgICBjcmF0ZXNTZXR0bGVkOiAwLFxuICAgIHRvdGFsQ3JhdGVzOiAxLFxuICAgIGRvbWlub2VzVG9wcGxlZDogMCxcbiAgICBnYWRnZXRzUGxhY2VkOiAwLFxuICAgIHNsb3BlVW5sb2NrZWQ6IGZhbHNlLFxuICAgIGNoYWxrRHJhd246IGZhbHNlLFxuICAgIHBsYXllcjogeyB4OiAyMzAsIHk6IDI4MCB9LFxuICB9LFxuICBzaW06ICgpID0+IHt9LFxuICBwYXVzZTogKCkgPT4ge1xuICAgIHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmVzKHRydWUpLmZvckVhY2goKHMpID0+IHMuc2NlbmUucGF1c2UoKSk7XG4gIH0sXG4gIHJlc3VtZTogKCkgPT4ge1xuICAgIHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmVzKGZhbHNlKS5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc1BhdXNlZCgpKSBzLnNjZW5lLnJlc3VtZSgpO1xuICAgIH0pO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBnYW1lSGFuZGxlO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gIGJhY2tncm91bmRDb2xvcjogJyMyYzFiMTAnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB3aWR0aDogJzEwMCUnLFxuICAgIGhlaWdodDogJzEwMCUnLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHBpeGVsQXJ0OiBmYWxzZSxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIGF1ZGlvOiB7XG4gICAgZGlzYWJsZVdlYkF1ZGlvOiBmYWxzZSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIFdvcmtzaG9wU2NlbmVdLFxufTtcblxuY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbnBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMyYzFiMTAnKTtcblxuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDIwLCAyNjAsIDE0LCAweDRkMzExZCk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIDEyOCwgaGVpZ2h0IC8gMiArIDIwLCA0LCAxMCwgMHhmMmI4NGIpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBsb2FkaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAxNCwgJ09wZW5pbmcgQXR0aWMgV29ya3Nob3AuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjllYmQyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgMjU2ICogdmFsKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgICBsb2FkaW5nVGV4dC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kICYgc3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXR0aWNfZmxvb3InLCAnYXNzZXRzL2JhY2tncm91bmRzL2F0dGljX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG95bWFrZXInLCAnYXNzZXRzL3Nwcml0ZXMvdG95bWFrZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZScsICdhc3NldHMvc3ByaXRlcy9jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlbGl2ZXJ5X3BhZCcsICdhc3NldHMvc3ByaXRlcy9kZWxpdmVyeV9wYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpbmdfYnVtcGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3NwcmluZ19idW1wZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aW5kX2ZhbicsICdhc3NldHMvc3ByaXRlcy93aW5kX2Zhbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3B1bGxfbWFnbmV0JywgJ2Fzc2V0cy9zcHJpdGVzL3B1bGxfbWFnbmV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYW5nbGVkX3JhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvYW5nbGVkX3JhbXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYXVuY2hfc2xvcGUnLCAnYXNzZXRzL3Nwcml0ZXMvbGF1bmNoX3Nsb3BlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9taW5vJywgJ2Fzc2V0cy9zcHJpdGVzL2RvbWluby5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvZycsICdhc3NldHMvc3ByaXRlcy9jb2cucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnd29ya3Nob3BfYmdtJywgJ2Fzc2V0cy9hdWRpby93b3Jrc2hvcF9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd3b29kX2NsYWNrJywgJ2Fzc2V0cy9hdWRpby93b29kX2NsYWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc3ByaW5nX2JvaW5nJywgJ2Fzc2V0cy9hdWRpby9zcHJpbmdfYm9pbmcud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd3aW5kX3dob29zaCcsICdhc3NldHMvYXVkaW8vd2luZF93aG9vc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdtYWduZXRfaHVtJywgJ2Fzc2V0cy9hdWRpby9tYWduZXRfaHVtLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygncmFtcF9sYXVuY2gnLCAnYXNzZXRzL2F1ZGlvL3JhbXBfbGF1bmNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnZG9taW5vX2NsYXR0ZXInLCAnYXNzZXRzL2F1ZGlvL2RvbWlub19jbGF0dGVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnbXVzaWNfYm94X2NoaW1lJywgJ2Fzc2V0cy9hdWRpby9tdXNpY19ib3hfY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdsZXZlbF9mYW5mYXJlJywgJ2Fzc2V0cy9hdWRpby9sZXZlbF9mYW5mYXJlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnY2hhbGtfZHJhdycsICdhc3NldHMvYXVkaW8vY2hhbGtfZHJhdy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3VpX2NsaWNrJywgJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBMb2FkIGZvbnRzICsgc2F2ZSBkYXRhIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgaGFuZ2luZ1xuICAgIGNvbnN0IGZvbnRzUmVhZHkgPSBkb2N1bWVudC5mb250cyA/IGRvY3VtZW50LmZvbnRzLnJlYWR5IDogUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgUHJvbWlzZS5hbGwoW1xuICAgICAgUHJvbWlzZS5yYWNlKFtmb250c1JlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA4MDApKV0pLFxuICAgICAgbG9hZFNhdmVEYXRhKCksXG4gICAgXSkudGhlbigoWywgc2F2ZV0pID0+IHtcbiAgICAgIGNvbnN0IHNhdmVEYXRhID0gc2F2ZSBhcyBTYXZlRGF0YTtcbiAgICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHNhdmVEYXRhKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2F0dGljX3RveV93b3Jrc2hvcF9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIHNsb3BlVW5sb2NrZWQ6IGZhbHNlLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIGxvY2FsRmFsbGJhY2tHZXQoa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5U3RvcmUuZ2V0KGtleSk7XG4gICAgcmV0dXJuIG1lbSA/IEpTT04ucGFyc2UobWVtKSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gbG9jYWxGYWxsYmFja1NldChrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgc2VyaWFsaXplZCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzOyBtZW1vcnlTdG9yZSBob2xkcyBzdGF0ZS5cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHVubG9ja2VkID1cbiAgICB0eXBlb2Ygb2JqLnVubG9ja2VkTGV2ZWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmoudW5sb2NrZWRMZXZlbClcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNSwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRMZXZlbCkpKVxuICAgICAgOiBERUZBVUxUX1NBVkUudW5sb2NrZWRMZXZlbDtcbiAgY29uc3QgY29tcGxldGVkID0gQXJyYXkuaXNBcnJheShvYmouY29tcGxldGVkTGV2ZWxzKVxuICAgID8gb2JqLmNvbXBsZXRlZExldmVsc1xuICAgICAgICAuZmlsdGVyKChuKTogbiBpcyBudW1iZXIgPT4gdHlwZW9mIG4gPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShuKSlcbiAgICAgICAgLm1hcCgobikgPT4gTWF0aC5mbG9vcihuKSlcbiAgICA6IFtdO1xuICBjb25zdCBzbG9wZVVubG9ja2VkID1cbiAgICBCb29sZWFuKG9iai5zbG9wZVVubG9ja2VkKSB8fCBjb21wbGV0ZWQuaW5jbHVkZXMoMikgfHwgdW5sb2NrZWQgPj0gMztcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkTGV2ZWw6IHVubG9ja2VkLFxuICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZCkpLFxuICAgIHNsb3BlVW5sb2NrZWQsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB0aW1lb3V0ID0gbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSk7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3N0b3JhZ2UuZ2V0KFNBVkVfS0VZLCBudWxsKSwgdGltZW91dF0pO1xuICAgICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCBiYWNrIGJlbG93XG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUobG9jYWxGYWxsYmFja0dldChTQVZFX0tFWSkpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBsb2NhbEZhbGxiYWNrU2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGxvY2FsIHByZXZpZXdcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U2F2ZTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U2F2ZSgpKSB9KSxcbiAgICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgICApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuICgpID0+IHt9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscy9sZXZlbHMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYmFzZUFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRlY29yTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHVpTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNvZ3M6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdG95bWFrZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1RpdGxlU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYW5pbVRpbWUgPSAwO1xuICAgIHRoaXMuY29ncyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZTogU2F2ZURhdGEgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSA/PyB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIFNvdW5kTWFuYWdlci5nZXQoKS5zZXRNdXRlZChzYXZlLm11dGVkLCB0aGlzKTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzJjMWIxMCcpO1xuXG4gICAgLy8gRnVsbC1ibGVlZCBzdW5saXQgYXR0aWMgd29ya3Nob3AgZmxvb3JcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXR0aWNfZmxvb3InKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIERlY29yYXRpdmUgbGl2ZSB3b3Jrc2hvcCBwcm9wc1xuICAgIHRoaXMuZGVjb3JMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJ1aWxkRGVjb3IoKTtcblxuICAgIC8vIEZsb2F0aW5nIHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCByID0gMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuODtcbiAgICAgIGNvbnN0IG1vdGUgPSB0aGlzLmFkZC5jaXJjbGUoXG4gICAgICAgIE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLndpZHRoLFxuICAgICAgICBNYXRoLnJhbmRvbSgpICogdGhpcy5zY2FsZS5oZWlnaHQsXG4gICAgICAgIHIsXG4gICAgICAgIDB4ZmZmMGMyLFxuICAgICAgICAwLjM1XG4gICAgICApO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbW90ZSxcbiAgICAgICAgdng6IDYgKyBNYXRoLnJhbmRvbSgpICogMTAsXG4gICAgICAgIHZ5OiAtNCAtIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgICBiYXNlQWxwaGE6IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFN0b3J5Ym9vayB0aXRsZSBwbGFxdWUgJiBidXR0b25zXG4gICAgdGhpcy51aUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYnVpbGRVSShzYXZlKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRXb3Jrc2hvcChzYXZlLnVubG9ja2VkTGV2ZWwpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRXb3Jrc2hvcChzYXZlLnVubG9ja2VkTGV2ZWwpKTtcblxuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREZWNvcigpOiB2b2lkIHtcbiAgICBjb25zdCBjb2dBID0gdGhpcy5hZGQuaW1hZ2UoLTM4NSwgLTE0NSwgJ2NvZycpLnNldFNjYWxlKDAuMzgpLnNldEFscGhhKDAuOTIpO1xuICAgIGNvbnN0IGNvZ0IgPSB0aGlzLmFkZC5pbWFnZSgzODUsIC0xMzUsICdjb2cnKS5zZXRTY2FsZSgwLjMyKS5zZXRBbHBoYSgwLjkyKTtcbiAgICBjb25zdCBjb2dDID0gdGhpcy5hZGQuaW1hZ2UoNDA1LCAxMzAsICdjb2cnKS5zZXRTY2FsZSgwLjQyKS5zZXRBbHBoYSgwLjkyKTtcbiAgICB0aGlzLmNvZ3MgPSBbY29nQSwgY29nQiwgY29nQ107XG5cbiAgICBjb25zdCBjcmF0ZUxlZnQgPSB0aGlzLmFkZC5pbWFnZSgtMzg1LCAxMzUsICdjcmF0ZScpLnNldFNjYWxlKDAuMzEpLnNldEFuZ2xlKC03KTtcbiAgICBjb25zdCBwYWRSaWdodCA9IHRoaXMuYWRkLmltYWdlKDMzMCwgMTY1LCAnZGVsaXZlcnlfcGFkJykuc2V0U2NhbGUoMC4zMSk7XG4gICAgY29uc3Qgc3ByaW5nRGVjb3IgPSB0aGlzLmFkZC5pbWFnZSgtMzA1LCAxNjUsICdzcHJpbmdfYnVtcGVyJykuc2V0U2NhbGUoMC4yNykuc2V0QW5nbGUoLTEyKTtcblxuICAgIHRoaXMudG95bWFrZXIgPSB0aGlzLmFkZC5pbWFnZSgtMzY1LCAxMCwgJ3RveW1ha2VyJykuc2V0U2NhbGUoMC4zNik7XG5cbiAgICB0aGlzLmRlY29yTGF5ZXIuYWRkKFtjb2dBLCBjb2dCLCBjb2dDLCBwYWRSaWdodCwgc3ByaW5nRGVjb3IsIGNyYXRlTGVmdCwgdGhpcy50b3ltYWtlcl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVJKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy51aUxheWVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIC8vIFdhcm0gd29vZGVuIHBsYXF1ZSB3aXRoIGJyYXNzIGZyYW1lXG4gICAgY29uc3QgcGxhcXVlVyA9IDU0MDtcbiAgICBjb25zdCBwbGFxdWVIID0gMzEwO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIC8vIERyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgxYzBmMDcsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1wbGFxdWVXIC8gMiArIDYsIC1wbGFxdWVIIC8gMiArIDgsIHBsYXF1ZVcsIHBsYXF1ZUgsIDIyKTtcbiAgICAvLyBXYXJtIHdhbG51dCBib2R5XG4gICAgZy5maWxsU3R5bGUoMHg0YjJlMWIsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1wbGFxdWVXIC8gMiwgLXBsYXF1ZUggLyAyLCBwbGFxdWVXLCBwbGFxdWVILCAyMCk7XG4gICAgLy8gSW5uZXIgY3JlYW0gcGFyY2htZW50IHBhbmVsXG4gICAgZy5maWxsU3R5bGUoMHhmOWVkZDQsIDAuOTcpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1wbGFxdWVXIC8gMiArIDEyLCAtcGxhcXVlSCAvIDIgKyAxMiwgcGxhcXVlVyAtIDI0LCBwbGFxdWVIIC0gMjQsIDE0KTtcbiAgICAvLyBCcmFzcyBib3JkZXIgdHJpbVxuICAgIGcubGluZVN0eWxlKDQsIDB4Yzk4YTJlLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1wbGFxdWVXIC8gMiArIDQsIC1wbGFxdWVIIC8gMiArIDQsIHBsYXF1ZVcgLSA4LCBwbGFxdWVIIC0gOCwgMTgpO1xuICAgIC8vIENvcm5lciByaXZldHNcbiAgICBjb25zdCByaXZldHMgPSBbXG4gICAgICBbLXBsYXF1ZVcgLyAyICsgMjIsIC1wbGFxdWVIIC8gMiArIDIyXSxcbiAgICAgIFtwbGFxdWVXIC8gMiAtIDIyLCAtcGxhcXVlSCAvIDIgKyAyMl0sXG4gICAgICBbLXBsYXF1ZVcgLyAyICsgMjIsIHBsYXF1ZUggLyAyIC0gMjJdLFxuICAgICAgW3BsYXF1ZVcgLyAyIC0gMjIsIHBsYXF1ZUggLyAyIC0gMjJdLFxuICAgIF07XG4gICAgZy5maWxsU3R5bGUoMHhiODc2MjQsIDEpO1xuICAgIGZvciAoY29uc3QgW3J4LCByeV0gb2Ygcml2ZXRzKSB7XG4gICAgICBnLmZpbGxDaXJjbGUocngsIHJ5LCA1KTtcbiAgICB9XG4gICAgdGhpcy51aUxheWVyLmFkZChnKTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDgsICdQVVNIIFx1MjAyMiBQVUxMIFx1MjAyMiBSQU1QIFBIWVNJQ1MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjOWM1ODE5JyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjQsICdBdHRpYyBUb3kgV29ya3Nob3AnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNkMjIxMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC0xNixcbiAgICAgICAgJ0d1aWRlIGhlYXZ5IHdvb2RlbiBjcmF0ZXMgdG8gdGhlaXIgc3RhciBwYWRzXFxudXNpbmcgc3ByaW5ncywgZmFucywgbWFnbmV0cyAmIHNsb3BlcyEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjNjM0MDI1JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFByaW1hcnkgUExBWSBidXR0b25cbiAgICBjb25zdCBwbGF5QnRuID0gdGhpcy5jcmVhdGVXb29kQnV0dG9uKDAsIDUyLCAyNDAsIDU0LCAnUExBWSBXT1JLU0hPUCcsIDB4M2I4YzUyLCAweDI2NjMzNywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydFdvcmtzaG9wKE1hdGgubWluKHNhdmUudW5sb2NrZWRMZXZlbCwgTEVWRUxTLmxlbmd0aCkpO1xuICAgIH0pO1xuXG4gICAgLy8gUXVpY2sgcm91bmQgc2VsZWN0IHBpbGxzXG4gICAgY29uc3QgcGlsbHNZID0gMTE0O1xuICAgIGNvbnN0IHBpbGxTcGFjaW5nID0gNjY7XG4gICAgY29uc3Qgc3RhcnRYID0gLSgoTEVWRUxTLmxlbmd0aCAtIDEpICogcGlsbFNwYWNpbmcpIC8gMjtcblxuICAgIGNvbnN0IHBpbGxzTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc3RhcnRYIC0gNTgsIHBpbGxzWSwgJ1JvdW5kOicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM2ZTQ5MmEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudWlMYXllci5hZGQoW2JhZGdlLCB0aXRsZSwgc3VidGl0bGUsIHBsYXlCdG4sIHBpbGxzTGFiZWxdKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTEVWRUxTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsdmwgPSBMRVZFTFNbaV07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGx2bC5pZCA8PSBzYXZlLnVubG9ja2VkTGV2ZWwgfHwgc2F2ZS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHNhdmUuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCk7XG4gICAgICBjb25zdCBweCA9IHN0YXJ0WCArIGkgKiBwaWxsU3BhY2luZyArIDIyO1xuXG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5hZGQuY29udGFpbmVyKHB4LCBwaWxsc1kpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZmlsbENvbCA9IGNvbXBsZXRlZCA/IDB4ZDk5NjJiIDogdW5sb2NrZWQgPyAweDdiNGMyOSA6IDB4YmZiMTljO1xuICAgICAgYmcuZmlsbFN0eWxlKGZpbGxDb2wsIDEpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0yNCwgLTE4LCA0OCwgMzYsIDEwKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCB1bmxvY2tlZCA/IDB4M2QyMjExIDogMHg4ZTdmNmQsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI0LCAtMTgsIDQ4LCAzNiwgMTApO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGNvbXBsZXRlZCA/IGAke2x2bC5pZH1cdTI2MDVgIDogYCR7bHZsLmlkfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogdW5sb2NrZWQgPyAnI2ZmZjdlNicgOiAnIzZjNWY1MCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgcGlsbC5hZGQoW2JnLCBsYWJlbF0pO1xuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1MiwgNDQsIDB4MDAwMDAwLCAwKVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zdGFydFdvcmtzaG9wKGx2bC5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICBwaWxsLmFkZChoaXQpO1xuICAgICAgfVxuICAgICAgdGhpcy51aUxheWVyLmFkZChwaWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVdvb2RCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgc2hhZG93Q29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChwcmVzc2VkOiBib29sZWFuLCBob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgY29uc3Qgb2Zmc2V0WSA9IHByZXNzZWQgPyAzIDogMDtcbiAgICAgIGcuZmlsbFN0eWxlKHNoYWRvd0NvbG9yLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgNSwgdywgaCwgMTQpO1xuICAgICAgZy5maWxsU3R5bGUoaG92ZXIgPyBQaGFzZXIuRGlzcGxheS5Db2xvci5WYWx1ZVRvQ29sb3IoZmlsbENvbG9yKS5icmlnaHRlbigxMikuY29sb3IgOiBmaWxsQ29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyBvZmZzZXRZLCB3LCBoLCAxNCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGYyZDE4YywgMC45NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDIsIC1oIC8gMiArIDIgKyBvZmZzZXRZLCB3IC0gNCwgaCAtIDQsIDEyKTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UsIGZhbHNlKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICAgIHN0cm9rZTogJyMxZDNiMjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgdywgaCwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgaGl0Lm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcoZmFsc2UsIHRydWUpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlLCBmYWxzZSk7XG4gICAgICB0eHQueSA9IDA7XG4gICAgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGRyYXcodHJ1ZSwgdHJ1ZSk7XG4gICAgICB0eHQueSA9IDM7XG4gICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjYpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgZHJhdyhmYWxzZSwgdHJ1ZSk7XG4gICAgICB0eHQueSA9IDA7XG4gICAgfSk7XG5cbiAgICBjLmFkZChbZywgdHh0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRXb3Jrc2hvcChsZXZlbElkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIFNvdW5kTWFuYWdlci5nZXQoKS51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdXb3Jrc2hvcFNjZW5lJywgeyBsZXZlbElkIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU2NhbGUgVUkgcGxhcXVlICYgZGVjb3IgcmVzcG9uc2l2ZWx5IGZvciBkZXNrdG9wIGFuZCBtb2JpbGUgbGFuZHNjYXBlXG4gICAgY29uc3QgdWlTY2FsZSA9IE1hdGgubWluKDEsICh3IC0gNDgpIC8gNTYwLCAoaCAtIDM2KSAvIDM0MCk7XG4gICAgdGhpcy51aUxheWVyLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUodWlTY2FsZSk7XG5cbiAgICBjb25zdCBkZWNvclNjYWxlID0gTWF0aC5taW4oMSwgdyAvIDk2MCwgaCAvIDU0MCk7XG4gICAgdGhpcy5kZWNvckxheWVyLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoZGVjb3JTY2FsZSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gU3BpbiBkZWNvcmF0aXZlIGJyYXNzIGNvZ3NcbiAgICBpZiAodGhpcy5jb2dzWzBdKSB0aGlzLmNvZ3NbMF0ucm90YXRpb24gKz0gZHQgKiAwLjQ1O1xuICAgIGlmICh0aGlzLmNvZ3NbMV0pIHRoaXMuY29nc1sxXS5yb3RhdGlvbiAtPSBkdCAqIDAuNjtcbiAgICBpZiAodGhpcy5jb2dzWzJdKSB0aGlzLmNvZ3NbMl0ucm90YXRpb24gKz0gZHQgKiAwLjM1O1xuXG4gICAgLy8gR2VudGxlIGNoZWVyZnVsIGJvYiBvbiBjbG9ja3dvcmsgdG95LW1ha2VyXG4gICAgaWYgKHRoaXMudG95bWFrZXIpIHtcbiAgICAgIHRoaXMudG95bWFrZXIueSA9IDE1ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDIuNikgKiA1O1xuICAgICAgdGhpcy50b3ltYWtlci5yb3RhdGlvbiA9IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjgpICogMC4wNDtcbiAgICB9XG5cbiAgICAvLyBEcmlmdCBzdW5saXQgZHVzdCBtb3Rlc1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0uc3ByaXRlLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5zcHJpdGUueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLnBoYXNlICs9IGR0ICogMS44O1xuICAgICAgbS5zcHJpdGUuYWxwaGEgPSBtLmJhc2VBbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKG0ucGhhc2UpKTtcbiAgICAgIGlmIChtLnNwcml0ZS54ID4gdyArIDEwKSBtLnNwcml0ZS54ID0gLTEwO1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPCAtMTApIG0uc3ByaXRlLnkgPSBoICsgMTA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5tb2RlID0gJ2J1aWxkJztcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnd29vZF9jbGFjaydcbiAgfCAnc3ByaW5nX2JvaW5nJ1xuICB8ICd3aW5kX3dob29zaCdcbiAgfCAnbWFnbmV0X2h1bSdcbiAgfCAncmFtcF9sYXVuY2gnXG4gIHwgJ2RvbWlub19jbGF0dGVyJ1xuICB8ICdtdXNpY19ib3hfY2hpbWUnXG4gIHwgJ2xldmVsX2ZhbmZhcmUnXG4gIHwgJ2NoYWxrX2RyYXcnXG4gIHwgJ3VpX2NsaWNrJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgc3RhdGljIGluc3RhbmNlOiBTb3VuZE1hbmFnZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBsYXllZCA9IG5ldyBNYXA8U2Z4S2V5LCBudW1iZXI+KCk7XG5cbiAgc3RhdGljIGdldCgpOiBTb3VuZE1hbmFnZXIge1xuICAgIGlmICghU291bmRNYW5hZ2VyLmluc3RhbmNlKSB7XG4gICAgICBTb3VuZE1hbmFnZXIuaW5zdGFuY2UgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gICAgfVxuICAgIHJldHVybiBTb3VuZE1hbmFnZXIuaW5zdGFuY2U7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbiwgc2NlbmU/OiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHNjZW5lPy5zb3VuZCkge1xuICAgICAgc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICBpZiAodGhpcy5iZ20uaXNQbGF5aW5nKSB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIGlmICh0aGlzLmJnbS5pc1BhdXNlZCkgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgIGVsc2UgaWYgKCF0aGlzLmJnbS5pc1BsYXlpbmcpIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghc2NlbmU/LnNvdW5kKSByZXR1cm47XG4gICAgc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgY3R4ID0gKHNjZW5lLnNvdW5kIGFzIHVua25vd24gYXMgeyBjb250ZXh0PzogQXVkaW9Db250ZXh0IH0pLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBjb250ZXh0IHJlc3VtZSBlcnJvcnNcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtICYmIHNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnd29ya3Nob3BfYmdtJykpIHtcbiAgICAgIHRoaXMuYmdtID0gc2NlbmUuc291bmQuYWRkKCd3b3Jrc2hvcF9iZ20nLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbS5pc1BhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbS5yZXN1bWUoKTtcbiAgICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gV2lsbCBwbGF5IG9uIG5leHQgZ2VzdHVyZVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcGxheShzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgY29vbGRvd25NcyA9IDgwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXNjZW5lPy5zb3VuZCkgcmV0dXJuO1xuICAgIGlmICghc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmxhc3RQbGF5ZWQuZ2V0KGtleSkgPz8gMDtcbiAgICBpZiAobm93IC0gcHJldiA8IGNvb2xkb3duTXMpIHJldHVybjtcbiAgICB0aGlzLmxhc3RQbGF5ZWQuc2V0KGtleSwgbm93KTtcblxuICAgIHRyeSB7XG4gICAgICBzY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgYmxvY2tzIHByaW9yIHRvIHVzZXIgZ2VzdHVyZVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQk9BUkRfVyA9IDEwNDA7XG5leHBvcnQgY29uc3QgQk9BUkRfSCA9IDU2MDtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdGaXJzdCBQdXNoJyxcbiAgICBzdWJ0aXRsZTogJ0dpdmUgdGhlIGNyYXRlIGEgc3R1cmR5IHB1c2ggdG8gdGhlIHN0YXIgcGFkIScsXG4gICAgY29uY2VwdFRhZzogJ1BVU0ggRk9SQ0VTJyxcbiAgICBoaW50OiAnUGxhY2UgYSBTcHJpbmcgQnVtcGVyIG9yIFdpbmQgRmFuIGJlaGluZCB0aGUgY3JhdGUsIGFpbSBpdCByaWdodCwgdGhlbiBwcmVzcyBQbGF5IScsXG4gICAgdmljdG9yeUxlc3NvbjogJ0EgcHVzaCBmb3JjZSBzZXRzIGEgaGVhdnkgY3JhdGUgaW4gbW90aW9uIFx1MjAxNCBzdHJvbmdlciBwdXNoZXMgc2VuZCBpdCBmYXJ0aGVyIScsXG4gICAgY3JhdGVzOiBbeyB4OiAyMzAsIHk6IDI4MCB9XSxcbiAgICBwYWRzOiBbeyBpZDogJ3BhZF8xJywgeDogNzkwLCB5OiAyODAgfV0sXG4gICAgZG9taW5vZXM6IFtcbiAgICAgIHsgeDogNTIwLCB5OiAxMjUgfSxcbiAgICAgIHsgeDogNTYwLCB5OiAxMjUgfSxcbiAgICAgIHsgeDogNjAwLCB5OiAxMjUgfSxcbiAgICAgIHsgeDogNTIwLCB5OiA0MzUgfSxcbiAgICAgIHsgeDogNTYwLCB5OiA0MzUgfSxcbiAgICAgIHsgeDogNjAwLCB5OiA0MzUgfSxcbiAgICBdLFxuICAgIGNvZ3M6IFtdLFxuICAgIGludmVudG9yeToge1xuICAgICAgc3ByaW5nOiAyLFxuICAgICAgZmFuOiAxLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnUHVsbCAmIFN0ZWVyJyxcbiAgICBzdWJ0aXRsZTogJ0NoYW5nZSBkaXJlY3Rpb24gYXJvdW5kIHRoZSBmcmFnaWxlIGRvbWlubyB3YWxsIScsXG4gICAgY29uY2VwdFRhZzogJ1BVTExTICYgRElSRUNUSU9OJyxcbiAgICBoaW50OiAnUHVzaCB0aGUgY3JhdGUgcmlnaHQsIHRoZW4gdXNlIGEgUHVsbCBNYWduZXQgb3IgQW5nbGVkIFJhbXAgdG8gY3VydmUgYXJvdW5kIHRoZSBkb21pbm9lcy4nLFxuICAgIHZpY3RvcnlMZXNzb246ICdTaWRld2F5cyBwdWxscyBhbmQgYW5nbGVkIHJhbXBzIGNoYW5nZSB0aGUgZGlyZWN0aW9uIG9mIGEgbW92aW5nIGNyYXRlIScsXG4gICAgdW5sb2Nrc1Nsb3BlQWZ0ZXI6IHRydWUsXG4gICAgY3JhdGVzOiBbeyB4OiAxODUsIHk6IDE3MCB9XSxcbiAgICBwYWRzOiBbeyBpZDogJ3BhZF8xJywgeDogODMwLCB5OiA0MDUgfV0sXG4gICAgZG9taW5vZXM6IFtcbiAgICAgIHsgeDogNTE1LCB5OiAxNTUgfSxcbiAgICAgIHsgeDogNTE1LCB5OiAyMDUgfSxcbiAgICAgIHsgeDogNTE1LCB5OiAyNTUgfSxcbiAgICAgIHsgeDogNTE1LCB5OiAzMDUgfSxcbiAgICAgIHsgeDogNTE1LCB5OiAzNTUgfSxcbiAgICBdLFxuICAgIGNvZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb2dfMmEnLFxuICAgICAgICB4MTogMzUwLFxuICAgICAgICB5MTogNDQ1LFxuICAgICAgICB4MjogNjc1LFxuICAgICAgICB5MjogNDQ1LFxuICAgICAgICBzcGVlZDogMS4wNSxcbiAgICAgICAgcGhhc2VPZmZzZXQ6IDAsXG4gICAgICAgIHJhZGl1czogMzMsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW52ZW50b3J5OiB7XG4gICAgICBzcHJpbmc6IDEsXG4gICAgICBmYW46IDEsXG4gICAgICBtYWduZXQ6IDIsXG4gICAgICByYW1wOiAxLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnT3ZlciB0aGUgRG9taW5vZXMnLFxuICAgIHN1YnRpdGxlOiAnVXNlIHlvdXIgbmV3IFN0dXJkeSBMYXVuY2ggU2xvcGUgdG8gc29hciBvdmVyIGhhemFyZHMhJyxcbiAgICBjb25jZXB0VGFnOiAnTEFVTkNIIFNMT1BFUycsXG4gICAgaGludDogJ1BsYWNlIHRoZSBTdHVyZHkgTGF1bmNoIFNsb3BlIGZhY2luZyB0aGUgZG9taW5vIHdhbGwgYW5kIHB1c2ggdGhlIGNyYXRlIHVwIGl0IHRvIGxlYXAgcmlnaHQgb3ZlciEnLFxuICAgIHZpY3RvcnlMZXNzb246ICdTdHVyZHkgc2xvcGVzIHJlZGlyZWN0IGZvcndhcmQgZm9yY2UgdXB3YXJkIHNvIGNyYXRlcyBsZWFwIHNhZmVseSBvdmVyIG9ic3RhY2xlcyEnLFxuICAgIGNyYXRlczogW3sgeDogMTgwLCB5OiAyODAgfV0sXG4gICAgcGFkczogW3sgaWQ6ICdwYWRfMScsIHg6IDg1MCwgeTogMjgwIH1dLFxuICAgIGRvbWlub2VzOiBbXG4gICAgICB7IHg6IDUzMCwgeTogMTMwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMTgwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMjMwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMjgwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMzMwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogMzgwIH0sXG4gICAgICB7IHg6IDUzMCwgeTogNDMwIH0sXG4gICAgXSxcbiAgICBjb2dzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29nXzNhJyxcbiAgICAgICAgeDE6IDY4MCxcbiAgICAgICAgeTE6IDEyMCxcbiAgICAgICAgeDI6IDY4MCxcbiAgICAgICAgeTI6IDQ0MCxcbiAgICAgICAgc3BlZWQ6IDEuMjUsXG4gICAgICAgIHBoYXNlT2Zmc2V0OiAxLjEsXG4gICAgICAgIHJhZGl1czogMzQsXG4gICAgICB9LFxuICAgIF0sXG4gICAgaW52ZW50b3J5OiB7XG4gICAgICBzcHJpbmc6IDIsXG4gICAgICBmYW46IDEsXG4gICAgICBtYWduZXQ6IDEsXG4gICAgICBzbG9wZTogMSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ0ZvcmNlIFR1Zy1vZi1XYXInLFxuICAgIHN1YnRpdGxlOiAnQ291bnRlciB0aGUgd29ya3Nob3AgY3Jvc3N3aW5kIGJ5IGNvbWJpbmluZyBmb3JjZXMhJyxcbiAgICBjb25jZXB0VGFnOiAnQ09NQklOSU5HIEZPUkNFUycsXG4gICAgaGludDogJ0EgYnVpbHQtaW4gYXR0aWMgZmFuIGJsb3dzIGRvd253YXJkISBBaW0gYSBmYW4gb3IgbWFnbmV0IHVwd2FyZCB0byBiYWxhbmNlIGl0IGFuZCByZWFjaCB0aGUgcGFkLicsXG4gICAgdmljdG9yeUxlc3NvbjogJ0ZvcmNlcyBhZGQgdG9nZXRoZXIgb3Igb3Bwb3NlIGVhY2ggb3RoZXIgXHUyMDE0IGJhbGFuY2VkIGZvcmNlcyBrZWVwIGEgY3JhdGUgb24gY291cnNlIScsXG4gICAgY3JhdGVzOiBbeyB4OiAxNzUsIHk6IDI2NSB9XSxcbiAgICBwYWRzOiBbeyBpZDogJ3BhZF8xJywgeDogODU1LCB5OiAyNDAgfV0sXG4gICAgZG9taW5vZXM6IFtcbiAgICAgIHsgeDogNDcwLCB5OiA0MjAgfSxcbiAgICAgIHsgeDogNTE1LCB5OiA0MjAgfSxcbiAgICAgIHsgeDogNTYwLCB5OiA0MjAgfSxcbiAgICAgIHsgeDogNjA1LCB5OiA0MjAgfSxcbiAgICAgIHsgeDogNTE1LCB5OiA0NjUgfSxcbiAgICAgIHsgeDogNTYwLCB5OiA0NjUgfSxcbiAgICBdLFxuICAgIGNvZ3M6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb2dfNGEnLFxuICAgICAgICB4MTogNzEwLFxuICAgICAgICB5MTogMTMwLFxuICAgICAgICB4MjogNzEwLFxuICAgICAgICB5MjogMzkwLFxuICAgICAgICBzcGVlZDogMS4zNSxcbiAgICAgICAgcGhhc2VPZmZzZXQ6IDAuNCxcbiAgICAgICAgcmFkaXVzOiAzNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBmaXhlZEdhZGdldHM6IFtcbiAgICAgIHtcbiAgICAgICAgdHlwZTogJ2ZhbicsXG4gICAgICAgIHg6IDUyNSxcbiAgICAgICAgeTogODgsXG4gICAgICAgIGFuZ2xlRGVnOiA5MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbnZlbnRvcnk6IHtcbiAgICAgIHNwcmluZzogMSxcbiAgICAgIGZhbjogMixcbiAgICAgIG1hZ25ldDogMixcbiAgICAgIHJhbXA6IDEsXG4gICAgICBzbG9wZTogMSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ0dyYW5kIENsb2Nrd29yayBEZWxpdmVyeScsXG4gICAgc3VidGl0bGU6ICdEZWxpdmVyIGJvdGggdG95IGNyYXRlcyBzYWZlbHkgdG8gdGhlaXIgc3RhciBwYWRzIScsXG4gICAgY29uY2VwdFRhZzogJ01BU1RFUiBXT1JLU0hPUCcsXG4gICAgaGludDogJ0NvbWJpbmUgc3ByaW5ncywgZmFucywgbWFnbmV0cywgYW5kIHNsb3BlcyB0byBndWlkZSBib3RoIGNyYXRlcyBwYXN0IHRoZSBjb2dzIGFuZCBkb21pbm9lcyEnLFxuICAgIHZpY3RvcnlMZXNzb246ICdNYXN0ZXIgVG95LU1ha2VyISBZb3UgY29tYmluZWQgcHVzaGVzLCBwdWxscywgYW5kIHNsb3BlcyB3aXRoIHByZWNpc2lvbiEnLFxuICAgIGNyYXRlczogW1xuICAgICAgeyB4OiAxNzUsIHk6IDE3NSB9LFxuICAgICAgeyB4OiAxNzUsIHk6IDM5MCB9LFxuICAgIF0sXG4gICAgcGFkczogW1xuICAgICAgeyBpZDogJ3BhZF8xJywgeDogODYwLCB5OiAxNzUgfSxcbiAgICAgIHsgaWQ6ICdwYWRfMicsIHg6IDg2MCwgeTogMzkwIH0sXG4gICAgXSxcbiAgICBkb21pbm9lczogW1xuICAgICAgeyB4OiA1MTUsIHk6IDE2NSB9LFxuICAgICAgeyB4OiA1MTUsIHk6IDIxNSB9LFxuICAgICAgeyB4OiA1MTUsIHk6IDI2NSB9LFxuICAgICAgeyB4OiA1MTUsIHk6IDMxNSB9LFxuICAgICAgeyB4OiA1MTUsIHk6IDM2NSB9LFxuICAgICAgeyB4OiA1MTUsIHk6IDQxNSB9LFxuICAgIF0sXG4gICAgY29nczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NvZ181YScsXG4gICAgICAgIHgxOiAzNjUsXG4gICAgICAgIHkxOiAxMjAsXG4gICAgICAgIHgyOiAzNjUsXG4gICAgICAgIHkyOiA0NDAsXG4gICAgICAgIHNwZWVkOiAxLjIsXG4gICAgICAgIHBoYXNlT2Zmc2V0OiAwLFxuICAgICAgICByYWRpdXM6IDMyLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb2dfNWInLFxuICAgICAgICB4MTogNjkwLFxuICAgICAgICB5MTogMTIwLFxuICAgICAgICB4MjogNjkwLFxuICAgICAgICB5MjogNDQwLFxuICAgICAgICBzcGVlZDogMS4yLFxuICAgICAgICBwaGFzZU9mZnNldDogTWF0aC5QSSxcbiAgICAgICAgcmFkaXVzOiAzMixcbiAgICAgIH0sXG4gICAgXSxcbiAgICBpbnZlbnRvcnk6IHtcbiAgICAgIHNwcmluZzogMixcbiAgICAgIGZhbjogMixcbiAgICAgIG1hZ25ldDogMixcbiAgICAgIHJhbXA6IDIsXG4gICAgICBzbG9wZTogMixcbiAgICB9LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgQk9BUkRfSCwgQk9BUkRfVywgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzL2xldmVscyc7XG5pbXBvcnQge1xuICBGQU5fSEFMRl9XSURUSCxcbiAgRkFOX1JBTkdFLFxuICBNQUdORVRfUkFOR0UsXG4gIFdvcmtzaG9wU2ltLFxufSBmcm9tICcuLi9waHlzaWNzL1dvcmtzaG9wU2ltJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgR2FkZ2V0VHlwZSxcbiAgTGV2ZWxEZWYsXG4gIFBsYWNlZEdhZGdldCxcbiAgU2F2ZURhdGEsXG4gIFRvb2xUeXBlLFxuICBWZWMyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDaGFsa1NwYXJrbGUge1xuICB0OiBudW1iZXI7IC8vIDAuLjEgcHJvZ3Jlc3MgYWxvbmcgY2hhbGsgcG9seWxpbmVcbiAgc3BlZWQ6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5jb25zdCBHQURHRVRfTUVUQTogUmVjb3JkPFxuICBUb29sVHlwZSxcbiAgeyBsYWJlbDogc3RyaW5nOyBzcHJpdGU6IHN0cmluZzsgY29sb3I6IG51bWJlcjsgc2hvcnRUaXA6IHN0cmluZyB9XG4+ID0ge1xuICBzcHJpbmc6IHtcbiAgICBsYWJlbDogJ1NwcmluZycsXG4gICAgc3ByaXRlOiAnc3ByaW5nX2J1bXBlcicsXG4gICAgY29sb3I6IDB4ZTVhMjMyLFxuICAgIHNob3J0VGlwOiAnU3ByaW5nIEJ1bXBlcjogRmlyZXMgYSBzdHJvbmcgcHVzaCB3aGVuIGEgY3JhdGUgdG91Y2hlcyBpdCEnLFxuICB9LFxuICBmYW46IHtcbiAgICBsYWJlbDogJ0ZhbicsXG4gICAgc3ByaXRlOiAnd2luZF9mYW4nLFxuICAgIGNvbG9yOiAweDVjYTRiOCxcbiAgICBzaG9ydFRpcDogJ1dpbmQgRmFuOiBCbG93cyBhIHN0ZWFkeSBwdXNoIGZvcmNlIGFsb25nIGl0cyBhcnJvdyEnLFxuICB9LFxuICBtYWduZXQ6IHtcbiAgICBsYWJlbDogJ01hZ25ldCcsXG4gICAgc3ByaXRlOiAncHVsbF9tYWduZXQnLFxuICAgIGNvbG9yOiAweGM5NDIzYSxcbiAgICBzaG9ydFRpcDogJ1B1bGwgTWFnbmV0OiBQdWxscyBuZWFyYnkgY3JhdGVzIHRvd2FyZCBpdHMgZ2xvd2luZyBwb2xlcyEnLFxuICB9LFxuICByYW1wOiB7XG4gICAgbGFiZWw6ICdSYW1wJyxcbiAgICBzcHJpdGU6ICdhbmdsZWRfcmFtcCcsXG4gICAgY29sb3I6IDB4Yjg3YTNkLFxuICAgIHNob3J0VGlwOiAnQW5nbGVkIFJhbXA6IERlZmxlY3RzIG1vdmluZyBjcmF0ZXMgdG8gY2hhbmdlIGRpcmVjdGlvbiEnLFxuICB9LFxuICBzbG9wZToge1xuICAgIGxhYmVsOiAnU2xvcGUnLFxuICAgIHNwcml0ZTogJ2xhdW5jaF9zbG9wZScsXG4gICAgY29sb3I6IDB4ZDk5YjI2LFxuICAgIHNob3J0VGlwOiAnU3R1cmR5IFNsb3BlOiBMYXVuY2hlcyBtb3ZpbmcgY3JhdGVzIGludG8gdGhlIGFpciBvdmVyIGRvbWlub2VzIScsXG4gIH0sXG4gIGNoYWxrOiB7XG4gICAgbGFiZWw6ICdDaGFsaycsXG4gICAgc3ByaXRlOiAndG95bWFrZXInLFxuICAgIGNvbG9yOiAweGY0ZWJkOCxcbiAgICBzaG9ydFRpcDogJ1dvcmtzaG9wIENoYWxrOiBEcmFnIG9uIHRoZSBmbG9vciB0byBkcmF3IGEgZ2xvd2luZyBwYXRoIGd1aWRlIScsXG4gIH0sXG59O1xuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2ltITogV29ya3Nob3BTaW07XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBCb2FyZCAmIHNjYWxpbmdcbiAgcHJpdmF0ZSBib2FyZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9hcmRTY2FsZSA9IDE7XG4gIHByaXZhdGUgYm9hcmRPZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBib2FyZE9mZnNldFkgPSAwO1xuXG4gIC8vIEJvYXJkIGxheWVyc1xuICBwcml2YXRlIGZsb29ySW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYWNrR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmllbGRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaGFsa0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVudGl0eUxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2ZWN0b3JHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlbGVjdGlvbkxheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBEaXNwbGF5IG9iamVjdCBwb29scyBtYXBwZWQgYnkgaWRcbiAgcHJpdmF0ZSBwYWRTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBnYWRnZXRTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBkb21pbm9TcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBjb2dTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBjcmF0ZVNwcml0ZXMgPSBuZXcgTWFwPHN0cmluZywgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGNyYXRlU2hhZG93cyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZT4oKTtcbiAgcHJpdmF0ZSB0b3ltYWtlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBUb3ktbWFrZXIgYW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgdG95bWFrZXJDaGVlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0b3ltYWtlckdhc3BUaW1lciA9IDA7XG4gIHByaXZhdGUgdG95bWFrZXJUYXBUaW1lciA9IDA7XG5cbiAgLy8gQnVpbGQgLyBpbnRlcmFjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZVRvb2w6IFRvb2xUeXBlIHwgbnVsbCA9ICdzcHJpbmcnO1xuICBwcml2YXRlIHNlbGVjdGVkR2FkZ2V0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nR2FkZ2V0SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdPZmZzZXRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnT2Zmc2V0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgLy8gQ2hhbGsgc3RhdGUgKDEgY2hhbGsgc3RpY2sgcGVyIHJ1bi9sZXZlbClcbiAgcHJpdmF0ZSBjaGFsa1BvaW50czogVmVjMltdID0gW107XG4gIHByaXZhdGUgaXNEcmF3aW5nQ2hhbGsgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjaGFsa1NwYXJrbGVzOiBDaGFsa1NwYXJrbGVbXSA9IFtdO1xuXG4gIC8vIFZpc3VhbCBwYXJ0aWNsZXMgJiBkdXN0XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBGbG9hdGluZ1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgc2ltQWNjdW11bGF0b3IgPSAwO1xuXG4gIC8vIEhVRCBsYXllcnNcbiAgcHJpdmF0ZSB0b3BIdWQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJvdHRvbVRyYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJhbm5lckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vZGFsTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFNlbGVjdGlvbiBnaXptbyBidXR0b25zXG4gIHByaXZhdGUgcm90YXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZW1vdmVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNlbFJpbmdHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignV29ya3Nob3BTY2VuZScpO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBsZXZlbElkPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjb25zdCByZXF1ZXN0ZWRJZCA9IGRhdGE/LmxldmVsSWQgPz8gMTtcbiAgICBjb25zdCBpZHggPSBMRVZFTFMuZmluZEluZGV4KChsKSA9PiBsLmlkID09PSByZXF1ZXN0ZWRJZCk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gaWR4ID49IDAgPyBpZHggOiAwO1xuXG4gICAgdGhpcy5hY3RpdmVUb29sID0gJ3NwcmluZyc7XG4gICAgdGhpcy5zZWxlY3RlZEdhZGdldElkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nR2FkZ2V0SWQgPSBudWxsO1xuICAgIHRoaXMuY2hhbGtQb2ludHMgPSBbXTtcbiAgICB0aGlzLmlzRHJhd2luZ0NoYWxrID0gZmFsc2U7XG4gICAgdGhpcy5jaGFsa1NwYXJrbGVzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLnNpbUFjY3VtdWxhdG9yID0gMDtcbiAgICB0aGlzLnRveW1ha2VyQ2hlZXJUaW1lciA9IDA7XG4gICAgdGhpcy50b3ltYWtlckdhc3BUaW1lciA9IDA7XG4gICAgdGhpcy50b3ltYWtlclRhcFRpbWVyID0gMDtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgPz8geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICBTb3VuZE1hbmFnZXIuZ2V0KCkuc2V0TXV0ZWQodGhpcy5zYXZlRGF0YS5tdXRlZCwgdGhpcyk7XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMyYjFhMGYnKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBob29rXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIEluaXRpYWxpemUgc2ltdWxhdGlvbiBmb3IgY3VycmVudCBsZXZlbFxuICAgIHRoaXMuc2ltID0gbmV3IFdvcmtzaG9wU2ltKExFVkVMU1t0aGlzLmxldmVsSW5kZXhdKTtcblxuICAgIC8vIEJ1aWxkIGJvYXJkIGNvbnRhaW5lciBhbmQgc3ViLWxheWVyc1xuICAgIHRoaXMuYm9hcmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5mbG9vckltZyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoQk9BUkRfVyAvIDIsIEJPQVJEX0ggLyAyLCAnYXR0aWNfZmxvb3InKVxuICAgICAgLnNldERpc3BsYXlTaXplKEJPQVJEX1csIEJPQVJEX0gpO1xuXG4gICAgdGhpcy50cmFja0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNoYWxrR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmllbGRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbnRpdHlMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnZlY3RvckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2VsZWN0aW9uTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmZsb29ySW1nLFxuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLFxuICAgICAgdGhpcy5jaGFsa0dyYXBoaWNzLFxuICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLFxuICAgICAgdGhpcy5lbnRpdHlMYXllcixcbiAgICAgIHRoaXMudmVjdG9yR3JhcGhpY3MsXG4gICAgICB0aGlzLmZ4R3JhcGhpY3MsXG4gICAgICB0aGlzLnNlbGVjdGlvbkxheWVyLFxuICAgIF0pO1xuXG4gICAgdGhpcy5idWlsZFNlbGVjdGlvbkdpem1vKCk7XG5cbiAgICAvLyBTdW5saXQgZHVzdCBtb3RlcyBpbnNpZGUgYm9hcmQgY29vcmRpbmF0ZXNcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBCT0FSRF9XLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogQk9BUkRfSCxcbiAgICAgICAgcjogMS40ICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgdng6IDcgKyBNYXRoLnJhbmRvbSgpICogMTEsXG4gICAgICAgIHZ5OiAtMyAtIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSFVEIGNvbnRhaW5lcnMgKHNjcmVlbi1zcGFjZSlcbiAgICB0aGlzLnRvcEh1ZCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJvdHRvbVRyYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tb2RhbExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNWUwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5hZGQoW3RoaXMuYmFubmVyQmcsIHRoaXMuYmFubmVyVGV4dF0pO1xuXG4gICAgLy8gUG9wdWxhdGUgbGV2ZWwgZW50aXRpZXMgJiBIVURcbiAgICB0aGlzLnJlYnVpbGRMZXZlbEVudGl0aWVzKCk7XG4gICAgdGhpcy5zZWxlY3RGaXJzdEF2YWlsYWJsZVRvb2woKTtcbiAgICB0aGlzLnJlYnVpbGRIdWQoKTtcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBJbnB1dCBoYW5kbGVyc1xuICAgIHRoaXMuc2V0dXBJbnB1dCgpO1xuICAgIHRoaXMuc2V0dXBLZXlib2FyZCgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dEFsbChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldCBjdXJyZW50TGV2ZWwoKTogTGV2ZWxEZWYge1xuICAgIHJldHVybiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Rmlyc3RBdmFpbGFibGVUb29sKCk6IHZvaWQge1xuICAgIGNvbnN0IG9yZGVyOiBHYWRnZXRUeXBlW10gPSBbJ3NwcmluZycsICdmYW4nLCAnbWFnbmV0JywgJ3JhbXAnLCAnc2xvcGUnXTtcbiAgICBmb3IgKGNvbnN0IHQgb2Ygb3JkZXIpIHtcbiAgICAgIGlmICh0ID09PSAnc2xvcGUnICYmICF0aGlzLmlzU2xvcGVBdmFpbGFibGUoKSkgY29udGludWU7XG4gICAgICBpZiAodGhpcy5zaW0uZ2V0UmVtYWluaW5nSW52ZW50b3J5KHQpID4gMCkge1xuICAgICAgICB0aGlzLmFjdGl2ZVRvb2wgPSB0O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlVG9vbCA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGlzU2xvcGVBdmFpbGFibGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc2F2ZURhdGEuc2xvcGVVbmxvY2tlZCB8fCB0aGlzLmN1cnJlbnRMZXZlbC5pZCA+PSAzO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNlbGVjdGlvbkdpem1vKCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0aW9uTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuc2VsUmluZ0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFJvdGF0ZSBidXR0b25cbiAgICB0aGlzLnJvdGF0ZUJ0biA9IHRoaXMuY3JlYXRlTWluaUNpcmNsZUJ1dHRvbigwLCAwLCAnXHUyMUJCJywgMHhjOThhMmUsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkR2FkZ2V0SWQgJiYgIXRoaXMuc2ltLnJ1bm5pbmcpIHtcbiAgICAgICAgdGhpcy5zaW0ucm90YXRlR2FkZ2V0KHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCwgTWF0aC5QSSAvIDQpO1xuICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnd29vZF9jbGFjaycsIDAuNTUpO1xuICAgICAgICB0aGlzLnRveW1ha2VyVGFwVGltZXIgPSAwLjI1O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVtb3ZlIGJ1dHRvblxuICAgIHRoaXMucmVtb3ZlQnRuID0gdGhpcy5jcmVhdGVNaW5pQ2lyY2xlQnV0dG9uKDAsIDAsICdcdTI3MTUnLCAweGI4NDMzNiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCAmJiAhdGhpcy5zaW0ucnVubmluZykge1xuICAgICAgICBjb25zdCBpZCA9IHRoaXMuc2VsZWN0ZWRHYWRnZXRJZDtcbiAgICAgICAgdGhpcy5zaW0ucmVtb3ZlR2FkZ2V0KGlkKTtcbiAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5nYWRnZXRTcHJpdGVzLmdldChpZCk7XG4gICAgICAgIGlmIChzcHIpIHtcbiAgICAgICAgICBzcHIuZGVzdHJveSgpO1xuICAgICAgICAgIHRoaXMuZ2FkZ2V0U3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNTUpO1xuICAgICAgICB0aGlzLnJlYnVpbGRCb3R0b21UcmF5KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNlbGVjdGlvbkxheWVyLmFkZChbdGhpcy5zZWxSaW5nR3JhcGhpY3MsIHRoaXMucm90YXRlQnRuLCB0aGlzLnJlbW92ZUJ0bl0pO1xuICAgIHRoaXMuc2VsZWN0aW9uTGF5ZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU1pbmlDaXJjbGVCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBzeW1ib2w6IHN0cmluZyxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZSgweDJiMTcwYiwgMC41KTtcbiAgICBnLmZpbGxDaXJjbGUoMiwgMywgMjEpO1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgMjApO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmYzZDYsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDIwKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzeW1ib2wsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDI0LCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgYy5hZGQoW2csIHR4dCwgaGl0XSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRMZXZlbEVudGl0aWVzKCk6IHZvaWQge1xuICAgIHRoaXMuZW50aXR5TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucGFkU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuZ2FkZ2V0U3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuZG9taW5vU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuY29nU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMuY3JhdGVTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5jcmF0ZVNoYWRvd3MuY2xlYXIoKTtcblxuICAgIC8vIDEuIERlbGl2ZXJ5IHBhZHNcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiB0aGlzLmN1cnJlbnRMZXZlbC5wYWRzKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocGFkLngsIHBhZC55LCAnZGVsaXZlcnlfcGFkJylcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDc2LCA3Nik7XG4gICAgICB0aGlzLmVudGl0eUxheWVyLmFkZChzcHIpO1xuICAgICAgdGhpcy5wYWRTcHJpdGVzLnNldChwYWQuaWQsIHNwcik7XG4gICAgfVxuXG4gICAgLy8gMi4gUGxhY2VkIC8gZml4ZWQgZ2FkZ2V0c1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLnNpbS5nYWRnZXRzKSB7XG4gICAgICB0aGlzLnNwYXduR2FkZ2V0U3ByaXRlKGcpO1xuICAgIH1cblxuICAgIC8vIDMuIERvbWlub2VzXG4gICAgZm9yIChjb25zdCBkb20gb2YgdGhpcy5zaW0uZG9taW5vZXMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShkb20ueCwgZG9tLnksICdkb21pbm8nKVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoMzgsIDM4KTtcbiAgICAgIHRoaXMuZW50aXR5TGF5ZXIuYWRkKHNwcik7XG4gICAgICB0aGlzLmRvbWlub1Nwcml0ZXMuc2V0KGRvbS5pZCwgc3ByKTtcbiAgICB9XG5cbiAgICAvLyA0LiBTcGlubmluZyBDb2dzXG4gICAgZm9yIChjb25zdCBjb2cgb2YgdGhpcy5zaW0uY29ncykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGNvZy54LCBjb2cueSwgJ2NvZycpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZShjb2cucmFkaXVzICogMi4xNSwgY29nLnJhZGl1cyAqIDIuMTUpO1xuICAgICAgdGhpcy5lbnRpdHlMYXllci5hZGQoc3ByKTtcbiAgICAgIHRoaXMuY29nU3ByaXRlcy5zZXQoY29nLmlkLCBzcHIpO1xuICAgIH1cblxuICAgIC8vIDUuIENyYXRlcyAmIHNoYWRvd3NcbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuc2ltLmNyYXRlcykge1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZShjcmF0ZS54ICsgNCwgY3JhdGUueSArIDYsIDU0LCA0OCwgMHgyNDEyMDgsIDAuMzIpO1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGNyYXRlLngsIGNyYXRlLnksICdjcmF0ZScpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSg1NiwgNTYpO1xuICAgICAgdGhpcy5lbnRpdHlMYXllci5hZGQoW3NoYWRvdywgc3ByXSk7XG4gICAgICB0aGlzLmNyYXRlU2hhZG93cy5zZXQoY3JhdGUuaWQsIHNoYWRvdyk7XG4gICAgICB0aGlzLmNyYXRlU3ByaXRlcy5zZXQoY3JhdGUuaWQsIHNwcik7XG4gICAgfVxuXG4gICAgLy8gNi4gQ2xvY2t3b3JrIFRveS1NYWtlciBzdXBlcnZpc2luZyBpbiBib3R0b20tbGVmdCB3b3Jrc2hvcCBjb3JuZXJcbiAgICB0aGlzLnRveW1ha2VyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSg3NiwgQk9BUkRfSCAtIDcyLCAndG95bWFrZXInKVxuICAgICAgLnNldERpc3BsYXlTaXplKDEwMiwgMTAyKTtcbiAgICB0aGlzLmVudGl0eUxheWVyLmFkZCh0aGlzLnRveW1ha2VyU3ByaXRlKTtcblxuICAgIHRoaXMuZHJhd0NvZ1RyYWNrcygpO1xuICAgIHRoaXMuc2V0QmFubmVyKHRoaXMuY3VycmVudExldmVsLmhpbnQsIDB4NDUyYTE4KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25HYWRnZXRTcHJpdGUoZzogUGxhY2VkR2FkZ2V0KTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gR0FER0VUX01FVEFbZy50eXBlXS5zcHJpdGU7XG4gICAgY29uc3Qgc2l6ZSA9IGcudHlwZSA9PT0gJ3JhbXAnIHx8IGcudHlwZSA9PT0gJ3Nsb3BlJyA/IDg4IDogNzQ7XG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShnLngsIGcueSwga2V5KVxuICAgICAgLnNldERpc3BsYXlTaXplKHNpemUsIHNpemUpXG4gICAgICAuc2V0Um90YXRpb24oZy5hbmdsZSk7XG4gICAgaWYgKGcuZml4ZWQpIHtcbiAgICAgIHNwci5zZXRUaW50KDB4ZDhlOGYyKTtcbiAgICB9XG4gICAgdGhpcy5lbnRpdHlMYXllci5hZGQoc3ByKTtcbiAgICAvLyBLZWVwIGNyYXRlcyAmIHRveS1tYWtlciBhYm92ZSBuZXdseSBwbGFjZWQgZ2FkZ2V0c1xuICAgIGZvciAoY29uc3Qgc2hhZG93IG9mIHRoaXMuY3JhdGVTaGFkb3dzLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLmVudGl0eUxheWVyLmJyaW5nVG9Ub3Aoc2hhZG93KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjcmF0ZSBvZiB0aGlzLmNyYXRlU3ByaXRlcy52YWx1ZXMoKSkge1xuICAgICAgdGhpcy5lbnRpdHlMYXllci5icmluZ1RvVG9wKGNyYXRlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMudG95bWFrZXJTcHJpdGUpIHtcbiAgICAgIHRoaXMuZW50aXR5TGF5ZXIuYnJpbmdUb1RvcCh0aGlzLnRveW1ha2VyU3ByaXRlKTtcbiAgICB9XG4gICAgdGhpcy5nYWRnZXRTcHJpdGVzLnNldChnLmlkLCBzcHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29nVHJhY2tzKCk6IHZvaWQge1xuICAgIHRoaXMudHJhY2tHcmFwaGljcy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgY29nIG9mIHRoaXMuc2ltLmNvZ3MpIHtcbiAgICAgIC8vIFJlY2Vzc2VkIGRhcmsgYnJhc3Mgc2xvdCB0cmFja1xuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLmxpbmVTdHlsZSgxNiwgMHgzYjIzMTMsIDAuODUpO1xuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLm1vdmVUbyhjb2cueDEsIGNvZy55MSk7XG4gICAgICB0aGlzLnRyYWNrR3JhcGhpY3MubGluZVRvKGNvZy54MiwgY29nLnkyKTtcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5saW5lU3R5bGUoOCwgMHgxZTExMDgsIDAuOSk7XG4gICAgICB0aGlzLnRyYWNrR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnRyYWNrR3JhcGhpY3MubW92ZVRvKGNvZy54MSwgY29nLnkxKTtcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5saW5lVG8oY29nLngyLCBjb2cueTIpO1xuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQnJhc3MgZW5kIGNhcHNcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsU3R5bGUoMHhiODdlMmUsIDEpO1xuICAgICAgdGhpcy50cmFja0dyYXBoaWNzLmZpbGxDaXJjbGUoY29nLngxLCBjb2cueTEsIDEwKTtcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsQ2lyY2xlKGNvZy54MiwgY29nLnkyLCAxMCk7XG4gICAgICB0aGlzLnRyYWNrR3JhcGhpY3MuZmlsbFN0eWxlKDB4NDcyYTE1LCAxKTtcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsQ2lyY2xlKGNvZy54MSwgY29nLnkxLCA0KTtcbiAgICAgIHRoaXMudHJhY2tHcmFwaGljcy5maWxsQ2lyY2xlKGNvZy54MiwgY29nLnkyLCA0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvQm9hcmQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IFZlYzIge1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoc3ggLSB0aGlzLmJvYXJkT2Zmc2V0WCkgLyB0aGlzLmJvYXJkU2NhbGUsXG4gICAgICB5OiAoc3kgLSB0aGlzLmJvYXJkT2Zmc2V0WSkgLyB0aGlzLmJvYXJkU2NhbGUsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaXNJbnNpZGVCb2FyZChieDogbnVtYmVyLCBieTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIGJ4ID49IDI0ICYmIGJ4IDw9IEJPQVJEX1cgLSAyNCAmJiBieSA+PSAyNCAmJiBieSA8PSBCT0FSRF9IIC0gMjQ7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXQoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIC8vIElnbm9yZSBjbGlja3MgaGFuZGxlZCBieSBVSSBidXR0b25zIG9yIG1vZGFsc1xuICAgICAgaWYgKHRoaXMubW9kYWxMYXllci5saXN0Lmxlbmd0aCA+IDApIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmxlbmd0aCA+IDApIHJldHVybjtcblxuICAgICAgY29uc3QgcHQgPSB0aGlzLnNjcmVlblRvQm9hcmQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKCF0aGlzLmlzSW5zaWRlQm9hcmQocHQueCwgcHQueSkpIHJldHVybjtcblxuICAgICAgLy8gQ2hhbGsgZHJhd2luZyBtb2RlIChhbGxvd2VkIGluIGJ1aWxkIG1vZGUpXG4gICAgICBpZiAodGhpcy5hY3RpdmVUb29sID09PSAnY2hhbGsnICYmICF0aGlzLnNpbS5ydW5uaW5nKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2hhbGtQb2ludHMgPSBbeyB4OiBwdC54LCB5OiBwdC55IH1dO1xuICAgICAgICB0aGlzLmlzRHJhd2luZ0NoYWxrID0gdHJ1ZTtcbiAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ2NoYWxrX2RyYXcnLCAwLjUsIDYwKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkQm90dG9tVHJheSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNpbS5ydW5uaW5nKSByZXR1cm47XG5cbiAgICAgIC8vIENoZWNrIGlmIGNsaWNraW5nIGFuIGV4aXN0aW5nIHBsYWNlZCBnYWRnZXRcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnNpbS5nYWRnZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbS5nYWRnZXRzW2ldO1xuICAgICAgICBpZiAoZy5maXhlZCkgY29udGludWU7XG4gICAgICAgIGlmIChNYXRoLmh5cG90KHB0LnggLSBnLngsIHB0LnkgLSBnLnkpIDwgMzgpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkR2FkZ2V0SWQgPSBnLmlkO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdHYWRnZXRJZCA9IGcuaWQ7XG4gICAgICAgICAgdGhpcy5kcmFnT2Zmc2V0WCA9IGcueCAtIHB0Lng7XG4gICAgICAgICAgdGhpcy5kcmFnT2Zmc2V0WSA9IGcueSAtIHB0Lnk7XG4gICAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBpZiBhIGdhZGdldCB0b29sIGlzIHNlbGVjdGVkIGFuZCBoYXMgaW52ZW50b3J5LCBwbGFjZSBpdCFcbiAgICAgIGlmICh0aGlzLmFjdGl2ZVRvb2wgJiYgdGhpcy5hY3RpdmVUb29sICE9PSAnY2hhbGsnKSB7XG4gICAgICAgIGNvbnN0IHR5cGUgPSB0aGlzLmFjdGl2ZVRvb2w7XG4gICAgICAgIGlmICh0eXBlID09PSAnc2xvcGUnICYmICF0aGlzLmlzU2xvcGVBdmFpbGFibGUoKSkge1xuICAgICAgICAgIHRoaXMuc2V0QmFubmVyKCdDbGVhciBSb3VuZCAyIHRvIHVubG9jayBTdHVyZHkgTGF1bmNoIFNsb3BlcyEnLCAweDZiM2ExYyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNpbS5nZXRSZW1haW5pbmdJbnZlbnRvcnkodHlwZSkgPiAwKSB7XG4gICAgICAgICAgY29uc3QgcGxhY2VkID0gdGhpcy5zaW0uYWRkR2FkZ2V0KHR5cGUsIHB0LngsIHB0LnksIDApO1xuICAgICAgICAgIGlmIChwbGFjZWQpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25HYWRnZXRTcHJpdGUocGxhY2VkKTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IHBsYWNlZC5pZDtcbiAgICAgICAgICAgIHRoaXMudG95bWFrZXJUYXBUaW1lciA9IDAuMzU7XG4gICAgICAgICAgICB0aGlzLnNwYXduQnVyc3QocGxhY2VkLngsIHBsYWNlZC55LCAweGZmZTI5ZSwgOCk7XG4gICAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnd29vZF9jbGFjaycsIDAuNjUpO1xuICAgICAgICAgICAgdGhpcy5zZXRCYW5uZXIoXG4gICAgICAgICAgICAgIGAke0dBREdFVF9NRVRBW3R5cGVdLmxhYmVsfSBwbGFjZWQhIFRhcCBcdTIxQkIgb3IgcHJlc3MgUiB0byBhaW0sIG9yIGRyYWcgdG8gbW92ZS5gLFxuICAgICAgICAgICAgICAweDQ1MmExOFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHRoaXMucmVidWlsZEJvdHRvbVRyYXkoKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zZXRCYW5uZXIoJ0tlZXAgZ2FkZ2V0cyBjbGVhciBvZiBwYWRzLCBkb21pbm9lcywgYW5kIG90aGVyIGdhZGdldHMhJywgMHg3ZDM2MjIpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEZXNlbGVjdCBpZiB0YXBwaW5nIG9wZW4gZmxvb3JcbiAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCFwb2ludGVyLmlzRG93bikgcmV0dXJuO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnNjcmVlblRvQm9hcmQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuXG4gICAgICBpZiAodGhpcy5pc0RyYXdpbmdDaGFsaykge1xuICAgICAgICBjb25zdCBsYXN0ID0gdGhpcy5jaGFsa1BvaW50c1t0aGlzLmNoYWxrUG9pbnRzLmxlbmd0aCAtIDFdO1xuICAgICAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbihCT0FSRF9XIC0gNDYsIHB0LngpKTtcbiAgICAgICAgY29uc3QgY2xhbXBlZFkgPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oQk9BUkRfSCAtIDQ2LCBwdC55KSk7XG4gICAgICAgIGlmICghbGFzdCB8fCBNYXRoLmh5cG90KGNsYW1wZWRYIC0gbGFzdC54LCBjbGFtcGVkWSAtIGxhc3QueSkgPj0gMTApIHtcbiAgICAgICAgICBpZiAodGhpcy5jaGFsa1BvaW50cy5sZW5ndGggPCAxODApIHtcbiAgICAgICAgICAgIHRoaXMuY2hhbGtQb2ludHMucHVzaCh7IHg6IGNsYW1wZWRYLCB5OiBjbGFtcGVkWSB9KTtcbiAgICAgICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICdjaGFsa19kcmF3JywgMC4zNSwgOTUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nR2FkZ2V0SWQgJiYgIXRoaXMuc2ltLnJ1bm5pbmcpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0WCA9IHB0LnggKyB0aGlzLmRyYWdPZmZzZXRYO1xuICAgICAgICBjb25zdCB0YXJnZXRZID0gcHQueSArIHRoaXMuZHJhZ09mZnNldFk7XG4gICAgICAgIGlmICh0aGlzLnNpbS5tb3ZlR2FkZ2V0KHRoaXMuZHJhZ2dpbmdHYWRnZXRJZCwgdGFyZ2V0WCwgdGFyZ2V0WSkpIHtcbiAgICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzRHJhd2luZ0NoYWxrKSB7XG4gICAgICAgIHRoaXMuaXNEcmF3aW5nQ2hhbGsgPSBmYWxzZTtcbiAgICAgICAgaWYgKHRoaXMuY2hhbGtQb2ludHMubGVuZ3RoID49IDIpIHtcbiAgICAgICAgICB0aGlzLnNldEJhbm5lcignQ2hhbGsgZ3VpZGUgZHJhd24hIFN0YXJzIHdpbGwgc3BhcmtsZSBhbG9uZyBpdCB3aGVuIGNyYXRlcyBzZXR0bGUuJywgMHg0NTJhMTgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0dhZGdldElkKSB7XG4gICAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd3b29kX2NsYWNrJywgMC41KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYWdnaW5nR2FkZ2V0SWQgPSBudWxsO1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCAmJiAhdGhpcy5zaW0ucnVubmluZykge1xuICAgICAgICB0aGlzLnNpbS5yb3RhdGVHYWRnZXQodGhpcy5zZWxlY3RlZEdhZGdldElkLCBNYXRoLlBJIC8gNCk7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd3b29kX2NsYWNrJywgMC41NSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkR2FkZ2V0SWQgJiYgIXRoaXMuc2ltLnJ1bm5pbmcpIHtcbiAgICAgICAgdGhpcy5zaW0ucm90YXRlR2FkZ2V0KHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCwgLU1hdGguUEkgLyA0KTtcbiAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ3dvb2RfY2xhY2snLCAwLjU1KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCAmJiAhdGhpcy5zaW0ucnVubmluZykge1xuICAgICAgICB0aGlzLnNpbS5yb3RhdGVHYWRnZXQodGhpcy5zZWxlY3RlZEdhZGdldElkLCBNYXRoLlBJIC8gNCk7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd3b29kX2NsYWNrJywgMC41NSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tREVMRVRFJywgKCkgPT4gdGhpcy5kZWxldGVTZWxlY3RlZEdhZGdldCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1CQUNLU1BBQ0UnLCAoKSA9PiB0aGlzLmRlbGV0ZVNlbGVjdGVkR2FkZ2V0KCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxMYXllci5saXN0Lmxlbmd0aCA+IDApIHJldHVybjtcbiAgICAgIHRoaXMudG9nZ2xlUGxheVJlc2V0KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRlbGV0ZVNlbGVjdGVkR2FkZ2V0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZEdhZGdldElkIHx8IHRoaXMuc2ltLnJ1bm5pbmcpIHJldHVybjtcbiAgICBjb25zdCBpZCA9IHRoaXMuc2VsZWN0ZWRHYWRnZXRJZDtcbiAgICBpZiAodGhpcy5zaW0ucmVtb3ZlR2FkZ2V0KGlkKSkge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5nYWRnZXRTcHJpdGVzLmdldChpZCk7XG4gICAgICBpZiAoc3ByKSB7XG4gICAgICAgIHNwci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZ2FkZ2V0U3ByaXRlcy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZWxlY3RlZEdhZGdldElkID0gbnVsbDtcbiAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNSk7XG4gICAgICB0aGlzLnJlYnVpbGRCb3R0b21UcmF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZVBsYXlSZXNldCgpOiB2b2lkIHtcbiAgICBTb3VuZE1hbmFnZXIuZ2V0KCkudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGlmICh0aGlzLnNpbS5ydW5uaW5nKSB7XG4gICAgICAvLyBJbnN0YW50IEVkaXQgLyBSZXNldFxuICAgICAgdGhpcy5zaW0ucmVzZXRTaW11bGF0aW9uKCk7XG4gICAgICB0aGlzLmNoYWxrU3BhcmtsZXMgPSBbXTtcbiAgICAgIHRoaXMuc2V0QmFubmVyKHRoaXMuY3VycmVudExldmVsLmhpbnQsIDB4NDUyYTE4KTtcbiAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTdGFydCBwaHlzaWNzIHNpbXVsYXRpb25cbiAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgICB0aGlzLnNpbS5zdGFydCgpO1xuICAgICAgdGhpcy50b3ltYWtlclRhcFRpbWVyID0gMC4zO1xuICAgICAgdGhpcy5zZXRCYW5uZXIoJ1Rlc3RpbmcgY29udHJhcHRpb24hIFdhdGNoIHRoZSBmb3JjZSBhcnJvd3MgaW4gYWN0aW9uLicsIDB4MmY1YTNjKTtcbiAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd3b29kX2NsYWNrJywgMC42KTtcbiAgICB9XG4gICAgdGhpcy5yZWJ1aWxkQm90dG9tVHJheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRCYW5uZXIobWVzc2FnZTogc3RyaW5nLCBiZ0NvbG9yID0gMHg0NTJhMTgpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VGV4dChtZXNzYWdlKTtcbiAgICBjb25zdCBwYWRYID0gMjA7XG4gICAgY29uc3QgdyA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLSAzNiwgTWF0aC5tYXgoMjYwLCB0aGlzLmJhbm5lclRleHQud2lkdGggKyBwYWRYICogMikpO1xuICAgIGNvbnN0IGggPSAzMDtcbiAgICB0aGlzLmJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5iYW5uZXJCZy5maWxsU3R5bGUoYmdDb2xvciwgMC45Mik7XG4gICAgdGhpcy5iYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgyLCAweGM5OGEyZSwgMC44NSk7XG4gICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMucmVidWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMucmVidWlsZEJvdHRvbVRyYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRvcEh1ZC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgYmFySCA9IDQ4O1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDNhMjIxMywgMC45Nik7XG4gICAgYmcuZmlsbFJlY3QoMCwgMCwgdywgYmFySCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4Yjg3YzJhLCAwLjkpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKDAsIGJhckgsIHcsIGJhckgpO1xuICAgIHRoaXMudG9wSHVkLmFkZChiZyk7XG5cbiAgICAvLyBMZWF2ZSBzYWZlIG1hcmdpbiBvbiB0b3AtbGVmdCBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDc2MDtcbiAgICBjb25zdCBsZWZ0WCA9IGNvbXBhY3QgPyA2NCA6IDIwO1xuXG4gICAgY29uc3Qgcm91bmRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgbGVmdFgsXG4gICAgICAgIGJhckggLyAyLFxuICAgICAgICBgUm91bmQgJHt0aGlzLmN1cnJlbnRMZXZlbC5pZH0vJHtMRVZFTFMubGVuZ3RofTogJHt0aGlzLmN1cnJlbnRMZXZlbC5uYW1lfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGVjdHJhbFwiLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmFlOGM4JyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudG9wSHVkLmFkZChyb3VuZExhYmVsKTtcblxuICAgIGlmICghY29tcGFjdCkge1xuICAgICAgY29uc3QgdGFnWCA9IGxlZnRYICsgcm91bmRMYWJlbC53aWR0aCArIDE2O1xuICAgICAgY29uc3QgdGFnVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGFnWCwgYmFySCAvIDIsIHRoaXMuY3VycmVudExldmVsLmNvbmNlcHRUYWcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzZDIyMTEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCB0YWdCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICB0YWdCZy5maWxsU3R5bGUoMHhmMmMyNWIsIDEpO1xuICAgICAgdGFnQmcuZmlsbFJvdW5kZWRSZWN0KHRhZ1ggLSA4LCBiYXJIIC8gMiAtIDExLCB0YWdUeHQud2lkdGggKyAxNiwgMjIsIDgpO1xuICAgICAgdGhpcy50b3BIdWQuYWRkKFt0YWdCZywgdGFnVHh0XSk7XG4gICAgfVxuXG4gICAgLy8gUmlnaHQtc2lkZSB1dGlsaXR5IGJ1dHRvbnMgKDQ0cHgrIGNvbWZvcnRhYmxlIHRhcCB0YXJnZXRzKVxuICAgIGNvbnN0IGJ0bkdhcCA9IDg7XG4gICAgbGV0IGN1cnNvclggPSB3IC0gMTQ7XG5cbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5jcmVhdGVUb3BCdG4oXG4gICAgICBjdXJzb3JYIC0gNDYsXG4gICAgICBiYXJIIC8gMixcbiAgICAgIDkyLFxuICAgICAgMzYsXG4gICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkuaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbicsXG4gICAgICAweDVlM2EyMixcbiAgICAgICgpID0+IHtcbiAgICAgICAgY29uc3QgbmV4dE11dGVkID0gIVNvdW5kTWFuYWdlci5nZXQoKS5pc011dGVkKCk7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5zZXRNdXRlZChuZXh0TXV0ZWQsIHRoaXMpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbmV4dE11dGVkO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgIHRoaXMucmVidWlsZFRvcEh1ZCgpO1xuICAgICAgfVxuICAgICk7XG4gICAgY3Vyc29yWCAtPSA5MiArIGJ0bkdhcDtcblxuICAgIGNvbnN0IGNsZWFyQnRuID0gdGhpcy5jcmVhdGVUb3BCdG4oXG4gICAgICBjdXJzb3JYIC0gMzgsXG4gICAgICBiYXJIIC8gMixcbiAgICAgIDc2LFxuICAgICAgMzYsXG4gICAgICAnQ2xlYXInLFxuICAgICAgMHg3YTNiMmEsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNpbS5ydW5uaW5nKSB0aGlzLnNpbS5yZXNldFNpbXVsYXRpb24oKTtcbiAgICAgICAgdGhpcy5zaW0uY2xlYXJQbGFjZWRHYWRnZXRzKCk7XG4gICAgICAgIHRoaXMuY2hhbGtQb2ludHMgPSBbXTtcbiAgICAgICAgdGhpcy5jaGFsa1NwYXJrbGVzID0gW107XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVidWlsZExldmVsRW50aXRpZXMoKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkQm90dG9tVHJheSgpO1xuICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjU1KTtcbiAgICAgIH1cbiAgICApO1xuICAgIGN1cnNvclggLT0gNzYgKyBidG5HYXA7XG5cbiAgICBjb25zdCBsZXZlbHNCdG4gPSB0aGlzLmNyZWF0ZVRvcEJ0bihcbiAgICAgIGN1cnNvclggLSA0MixcbiAgICAgIGJhckggLyAyLFxuICAgICAgODQsXG4gICAgICAzNixcbiAgICAgICdSb3VuZHMnLFxuICAgICAgMHg2YjQ1MjYsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNTUpO1xuICAgICAgICB0aGlzLm9wZW5MZXZlbFNlbGVjdE1vZGFsKCk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIHRoaXMudG9wSHVkLmFkZChbbGV2ZWxzQnRuLCBjbGVhckJ0biwgbXV0ZUJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUb3BCdG4oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHhkNDljNDgsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG5cbiAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgTWF0aC5tYXgoNDQsIHcpLCBNYXRoLm1heCg0NCwgaCksIDB4MDAwMDAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgYy5hZGQoW2csIGxibCwgaGl0XSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRCb3R0b21UcmF5KCk6IHZvaWQge1xuICAgIHRoaXMuYm90dG9tVHJheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgdHJheUggPSBjb21wYWN0ID8gNjggOiA4MDtcbiAgICBjb25zdCB0cmF5WSA9IGggLSB0cmF5SDtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgzYTIyMTMsIDAuOTcpO1xuICAgIGJnLmZpbGxSZWN0KDAsIHRyYXlZLCB3LCB0cmF5SCk7XG4gICAgYmcubGluZVN0eWxlKDIuNSwgMHhjMjg2MmQsIDAuOTUpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKDAsIHRyYXlZLCB3LCB0cmF5WSk7XG4gICAgdGhpcy5ib3R0b21UcmF5LmFkZChiZyk7XG5cbiAgICAvLyBUb29sIHNsb3RzOiBhbGwgZ2FkZ2V0cyByZWxldmFudCB0byBsZXZlbCArIFNsb3BlIChzaG93cyBsb2NrIGlmIG5vdCB1bmxvY2tlZCB5ZXQpICsgQ2hhbGtcbiAgICBjb25zdCB0b29sczogVG9vbFR5cGVbXSA9IFsnc3ByaW5nJywgJ2ZhbicsICdtYWduZXQnLCAncmFtcCcsICdzbG9wZScsICdjaGFsayddO1xuICAgIGNvbnN0IHBsYXlCdG5XID0gY29tcGFjdCA/IDExNiA6IDE0ODtcbiAgICBjb25zdCBhdmFpbFcgPSB3IC0gcGxheUJ0blcgLSAzMjtcbiAgICBjb25zdCBzbG90VyA9IE1hdGgubWluKGNvbXBhY3QgPyA4MiA6IDEwNCwgTWF0aC5mbG9vcigoYXZhaWxXIC0gKHRvb2xzLmxlbmd0aCAtIDEpICogOCkgLyB0b29scy5sZW5ndGgpKTtcbiAgICBjb25zdCBzbG90SCA9IGNvbXBhY3QgPyA1NCA6IDYyO1xuICAgIGNvbnN0IGdhcCA9IDg7XG4gICAgY29uc3QgdG90YWxTbG90c1cgPSB0b29scy5sZW5ndGggKiBzbG90VyArICh0b29scy5sZW5ndGggLSAxKSAqIGdhcDtcbiAgICBjb25zdCBzdGFydFggPSBNYXRoLm1heCgxNCwgKGF2YWlsVyAtIHRvdGFsU2xvdHNXKSAvIDIgKyAxMCk7XG4gICAgY29uc3QgY2VudGVyWSA9IHRyYXlZICsgdHJheUggLyAyO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b29scy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgdG9vbCA9IHRvb2xzW2ldO1xuICAgICAgY29uc3Qgc3ggPSBzdGFydFggKyBpICogKHNsb3RXICsgZ2FwKSArIHNsb3RXIC8gMjtcbiAgICAgIGNvbnN0IG1ldGEgPSBHQURHRVRfTUVUQVt0b29sXTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLmFjdGl2ZVRvb2wgPT09IHRvb2wgJiYgIXRoaXMuc2ltLnJ1bm5pbmc7XG5cbiAgICAgIGNvbnN0IGlzQ2hhbGsgPSB0b29sID09PSAnY2hhbGsnO1xuICAgICAgY29uc3QgaXNTbG9wZUxvY2tlZCA9IHRvb2wgPT09ICdzbG9wZScgJiYgIXRoaXMuaXNTbG9wZUF2YWlsYWJsZSgpO1xuICAgICAgY29uc3QgdG90YWxGb3JMZXZlbCA9IGlzQ2hhbGsgPyAxIDogKHRoaXMuY3VycmVudExldmVsLmludmVudG9yeVt0b29sXSA/PyAwKTtcbiAgICAgIGNvbnN0IHJlbWFpbmluZyA9IGlzQ2hhbGtcbiAgICAgICAgPyB0aGlzLmNoYWxrUG9pbnRzLmxlbmd0aCA+IDFcbiAgICAgICAgICA/IDBcbiAgICAgICAgICA6IDFcbiAgICAgICAgOiB0aGlzLnNpbS5nZXRSZW1haW5pbmdJbnZlbnRvcnkodG9vbCk7XG4gICAgICBjb25zdCBkaXNhYmxlZCA9IHRoaXMuc2ltLnJ1bm5pbmcgfHwgaXNTbG9wZUxvY2tlZCB8fCAoIWlzQ2hhbGsgJiYgdG90YWxGb3JMZXZlbCA9PT0gMCk7XG5cbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLmFkZC5jb250YWluZXIoc3gsIGNlbnRlclkpO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBmaWxsQ29sID0gaXNTZWxlY3RlZCA/IDB4N2I0YzI0IDogZGlzYWJsZWQgPyAweDJjMWIxMCA6IDB4NTIzMjFjO1xuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtc2xvdFcgLyAyLCAtc2xvdEggLyAyLCBzbG90Vywgc2xvdEgsIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAzIDogMS41LCBpc1NlbGVjdGVkID8gMHhmZmQ1NmIgOiAweGEzNmUyYywgZGlzYWJsZWQgPyAwLjQgOiAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXNsb3RXIC8gMiwgLXNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG5cbiAgICAgIC8vIEljb25cbiAgICAgIGNvbnN0IGljb25TaXplID0gY29tcGFjdCA/IDI4IDogMzQ7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIGNvbXBhY3QgPyAtOCA6IC05LCBtZXRhLnNwcml0ZSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKGljb25TaXplLCBpY29uU2l6ZSlcbiAgICAgICAgLnNldEFscGhhKGRpc2FibGVkID8gMC4zNSA6IDEpO1xuXG4gICAgICAvLyBMYWJlbFxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDE1IDogMTgsIG1ldGEubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6IGRpc2FibGVkID8gJyM4ZDc0NWMnIDogJyNmYWU4YzgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHNsb3QuYWRkKFtnLCBpY29uLCBsYmxdKTtcblxuICAgICAgLy8gQ291bnQgb3IgbG9jayBiYWRnZVxuICAgICAgaWYgKGlzU2xvcGVMb2NrZWQpIHtcbiAgICAgICAgY29uc3QgbG9ja1R4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoc2xvdFcgLyAyIC0gNiwgLXNsb3RIIC8gMiArIDYsICdcdUQ4M0RcdUREMTInLCB7IGZvbnRTaXplOiAnMTJweCcgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgICAgICBzbG90LmFkZChsb2NrVHh0KTtcbiAgICAgIH0gZWxzZSBpZiAoaXNDaGFsayB8fCB0b3RhbEZvckxldmVsID4gMCkge1xuICAgICAgICBjb25zdCBiYWRnZUNvbCA9IHJlbWFpbmluZyA+IDAgPyAweGUzOWUyYiA6IDB4NmI1MzQwO1xuICAgICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgYmFkZ2VCZy5maWxsU3R5bGUoYmFkZ2VDb2wsIDEpO1xuICAgICAgICBiYWRnZUJnLmZpbGxSb3VuZGVkUmVjdChzbG90VyAvIDIgLSAyNiwgLXNsb3RIIC8gMiArIDQsIDIyLCAxOCwgNik7XG4gICAgICAgIGNvbnN0IGJhZGdlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChzbG90VyAvIDIgLSAxNSwgLXNsb3RIIC8gMiArIDEzLCBpc0NoYWxrID8gKHJlbWFpbmluZyA+IDAgPyAnMScgOiAnXHUyNzEzJykgOiBgJHtyZW1haW5pbmd9YCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzJiMTYwOCcsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHNsb3QuYWRkKFtiYWRnZUJnLCBiYWRnZVR4dF0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIE1hdGgubWF4KDQ0LCBzbG90VyksIE1hdGgubWF4KDQ0LCBzbG90SCksIDB4MDAwMDAwLCAwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiAhZGlzYWJsZWQgfSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnJ1bm5pbmcpIHJldHVybjtcbiAgICAgICAgaWYgKGlzU2xvcGVMb2NrZWQpIHtcbiAgICAgICAgICB0aGlzLnNldEJhbm5lcignQ2xlYXIgUm91bmQgMiB0byB1bmxvY2sgU3R1cmR5IExhdW5jaCBTbG9wZXMhJywgMHg2YjNhMWMpO1xuICAgICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd1aV9jbGljaycsIDAuNCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICghaXNDaGFsayAmJiB0b3RhbEZvckxldmVsID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5zZXRCYW5uZXIoYCR7bWV0YS5sYWJlbH0gaXMgbm90IG5lZWRlZCBpbiB0aGlzIHJvdW5kLmAsIDB4NWMzNjFlKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hY3RpdmVUb29sID0gdG9vbDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZEdhZGdldElkID0gbnVsbDtcbiAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgICAgIHRoaXMuc2V0QmFubmVyKG1ldGEuc2hvcnRUaXAsIDB4NDUyYTE4KTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkQm90dG9tVHJheSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHNsb3QuYWRkKGhpdCk7XG4gICAgICB0aGlzLmJvdHRvbVRyYXkuYWRkKHNsb3QpO1xuICAgIH1cblxuICAgIC8vIFBsYXkgLyBFZGl0LVJlc2V0IGJ1dHRvbiBvbiB0aGUgcmlnaHRcbiAgICBjb25zdCBwbGF5WCA9IHcgLSBwbGF5QnRuVyAvIDIgLSAxNDtcbiAgICBjb25zdCBpc1J1bm5pbmcgPSB0aGlzLnNpbS5ydW5uaW5nO1xuICAgIGNvbnN0IHBsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocGxheVgsIGNlbnRlclkpO1xuICAgIGNvbnN0IHBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBmaWxsID0gaXNSdW5uaW5nID8gMHhjOTdiMjQgOiAweDM3ODc0ZDtcbiAgICBjb25zdCBkYXJrID0gaXNSdW5uaW5nID8gMHg4NzRlMTIgOiAweDIyNTkzMTtcbiAgICBwZy5maWxsU3R5bGUoZGFyaywgMSk7XG4gICAgcGcuZmlsbFJvdW5kZWRSZWN0KC1wbGF5QnRuVyAvIDIsIC1zbG90SCAvIDIgKyAzLCBwbGF5QnRuVywgc2xvdEgsIDEyKTtcbiAgICBwZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgcGcuZmlsbFJvdW5kZWRSZWN0KC1wbGF5QnRuVyAvIDIsIC1zbG90SCAvIDIsIHBsYXlCdG5XLCBzbG90SCAtIDMsIDEyKTtcbiAgICBwZy5saW5lU3R5bGUoMi41LCAweGY3ZDg5NCwgMC45NSk7XG4gICAgcGcuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXlCdG5XIC8gMiArIDIsIC1zbG90SCAvIDIgKyAyLCBwbGF5QnRuVyAtIDQsIHNsb3RIIC0gNywgMTApO1xuXG4gICAgY29uc3QgcGxheVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgaXNSdW5uaW5nID8gJ1x1MjFCQSBFRElUJyA6ICdcdTI1QjYgUExBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxN3B4JyA6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTQwOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBwbGF5SGl0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgTWF0aC5tYXgoNDQsIHBsYXlCdG5XKSwgTWF0aC5tYXgoNDQsIHNsb3RIKSwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHBsYXlIaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy50b2dnbGVQbGF5UmVzZXQoKTtcbiAgICB9KTtcblxuICAgIHBsYXlDb250YWluZXIuYWRkKFtwZywgcGxheVR4dCwgcGxheUhpdF0pO1xuICAgIHRoaXMuYm90dG9tVHJheS5hZGQocGxheUNvbnRhaW5lcik7XG4gIH1cblxuICBwcml2YXRlIG9wZW5MZXZlbFNlbGVjdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MTgwZDA2LCAwLjcyKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5tb2RhbExheWVyLmFkZChiYWNrZHJvcCk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDU0MCwgdyAtIDM2KTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKDM1MCwgaCAtIDM2KTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuY29udGFpbmVyKHcgLyAyLCBoIC8gMik7XG5cbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZSgweDRiMmUxYiwgMC45OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgZy5maWxsU3R5bGUoMHhmOWVkZDQsIDAuOTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyAxMCwgLWNhcmRIIC8gMiArIDEwLCBjYXJkVyAtIDIwLCBjYXJkSCAtIDIwLCAxMik7XG4gICAgZy5saW5lU3R5bGUoMywgMHhjOThhMmUsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiArIDMsIC1jYXJkSCAvIDIgKyAzLCBjYXJkVyAtIDYsIGNhcmRIIC0gNiwgMTYpO1xuICAgIGNhcmQuYWRkKGcpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggLyAyICsgMzQsICdXb3Jrc2hvcCBSb3VuZHMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNkMjIxMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNhcmQuYWRkKGhlYWRpbmcpO1xuXG4gICAgY29uc3Qgcm93U3RhcnRZID0gLWNhcmRIIC8gMiArIDg0O1xuICAgIGNvbnN0IHJvd1N0ZXAgPSA0NDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgTEVWRUxTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBsdmwgPSBMRVZFTFNbaV07XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IGx2bC5pZCA8PSB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgfHwgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKTtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCk7XG4gICAgICBjb25zdCByeSA9IHJvd1N0YXJ0WSArIGkgKiByb3dTdGVwO1xuICAgICAgY29uc3QgcncgPSBjYXJkVyAtIDUyO1xuXG4gICAgICBjb25zdCByb3cgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgcnkpO1xuICAgICAgY29uc3QgcmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgYWN0aXZlID0gaSA9PT0gdGhpcy5sZXZlbEluZGV4O1xuICAgICAgcmcuZmlsbFN0eWxlKGFjdGl2ZSA/IDB4ZTljOTg3IDogdW5sb2NrZWQgPyAweGVmZTBjMSA6IDB4ZDljZGI4LCAxKTtcbiAgICAgIHJnLmZpbGxSb3VuZGVkUmVjdCgtcncgLyAyLCAtMTgsIHJ3LCAzNiwgOSk7XG4gICAgICByZy5saW5lU3R5bGUoMiwgYWN0aXZlID8gMHg5YzVhMTggOiAweGI4OWM3MiwgMSk7XG4gICAgICByZy5zdHJva2VSb3VuZGVkUmVjdCgtcncgLyAyLCAtMTgsIHJ3LCAzNiwgOSk7XG5cbiAgICAgIGNvbnN0IGxlZnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoLXJ3IC8gMiArIDE0LCAwLCBgJHtsdmwuaWR9LiAke2x2bC5uYW1lfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogdW5sb2NrZWQgPyAnIzNkMjIxMScgOiAnIzg1NzU2MycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgcmlnaHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocncgLyAyIC0gMTQsIDAsIGNvbXBsZXRlZCA/ICdcdTI2MDUgQ2xlYXJlZCcgOiB1bmxvY2tlZCA/IGx2bC5jb25jZXB0VGFnIDogJ1x1RDgzRFx1REQxMiBMb2NrZWQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6IGNvbXBsZXRlZCA/ICcjYjg2YzE0JyA6IHVubG9ja2VkID8gJyM2YjQ3MjgnIDogJyM4NTc1NjMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICAgIHJvdy5hZGQoW3JnLCBsZWZ0VGV4dCwgcmlnaHRUZXh0XSk7XG5cbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgcncsIDQwLCAweDAwMDAwMCwgMClcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgICAgIHRoaXMubG9hZFJvdW5kKGkpO1xuICAgICAgICB9KTtcbiAgICAgICAgcm93LmFkZChoaXQpO1xuICAgICAgfVxuXG4gICAgICBjYXJkLmFkZChyb3cpO1xuICAgIH1cblxuICAgIGNvbnN0IGNsb3NlQnRuID0gdGhpcy5jcmVhdGVUb3BCdG4oMCwgY2FyZEggLyAyIC0gMzIsIDEyMCwgMzYsICdDbG9zZScsIDB4NmI0NTI2LCAoKSA9PiB7XG4gICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjUpO1xuICAgICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB9KTtcbiAgICBjYXJkLmFkZChjbG9zZUJ0bik7XG5cbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKGNhcmQpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuVmljdG9yeU1vZGFsKGp1c3RVbmxvY2tlZFNsb3BlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgxODBkMDYsIDAuNjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIuYWRkKGJhY2tkcm9wKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNTAwLCB3IC0gMzYpO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oanVzdFVubG9ja2VkU2xvcGUgPyAzMTAgOiAyNjgsIGggLSAzMik7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIpO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHg0YjJlMWIsIDAuOTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjApO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmFmMGQ4LCAwLjk4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyICsgMTAsIC1jYXJkSCAvIDIgKyAxMCwgY2FyZFcgLSAyMCwgY2FyZEggLSAyMCwgMTQpO1xuICAgIGcubGluZVN0eWxlKDMuNSwgMHhkNDk2MmMsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiArIDMsIC1jYXJkSCAvIDIgKyAzLCBjYXJkVyAtIDYsIGNhcmRIIC0gNiwgMTgpO1xuICAgIGNhcmQuYWRkKGcpO1xuXG4gICAgY29uc3Qgc3RhcnMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIIC8gMiArIDM0LCAnXHUyNjA1ICBcdTI2MDUgIFx1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BlY3RyYWxcIiwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyNlMDk5MjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMubGV2ZWxJbmRleCA+PSBMRVZFTFMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggLyAyICsgNzIsIGlzTGFzdCA/ICdXb3Jrc2hvcCBNYXN0ZXJlZCEnIDogJ0RlbGl2ZXJ5IENvbXBsZXRlIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjM2QyMjExJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBsZXNzb24gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIIC8gMiArIDExOCwgdGhpcy5jdXJyZW50TGV2ZWwudmljdG9yeUxlc3Nvbiwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzVjM2MyMicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNjQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjYXJkLmFkZChbc3RhcnMsIHRpdGxlLCBsZXNzb25dKTtcblxuICAgIGlmIChqdXN0VW5sb2NrZWRTbG9wZSkge1xuICAgICAgY29uc3QgdW5sb2NrWSA9IC1jYXJkSCAvIDIgKyAxNzg7XG4gICAgICBjb25zdCB1ZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICB1Zy5maWxsU3R5bGUoMHhmNWQ2OGEsIDEpO1xuICAgICAgdWcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyAyOCwgdW5sb2NrWSAtIDIyLCBjYXJkVyAtIDU2LCA0NCwgMTApO1xuICAgICAgdWcubGluZVN0eWxlKDIsIDB4Yjg3NTFkLCAxKTtcbiAgICAgIHVnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyAyOCwgdW5sb2NrWSAtIDIyLCBjYXJkVyAtIDU2LCA0NCwgMTApO1xuXG4gICAgICBjb25zdCB1SWNvbiA9IHRoaXMuYWRkLmltYWdlKC1jYXJkVyAvIDIgKyA1NiwgdW5sb2NrWSwgJ2xhdW5jaF9zbG9wZScpLnNldERpc3BsYXlTaXplKDM2LCAzNik7XG4gICAgICBjb25zdCB1VHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMTQsIHVubG9ja1ksICdORVcgVU5MT0NLOiBTdHVyZHkgTGF1bmNoIFNsb3BlIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM0YTI3MGInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjYXJkLmFkZChbdWcsIHVJY29uLCB1VHh0XSk7XG4gICAgfVxuXG4gICAgY29uc3QgYnRuWSA9IGNhcmRIIC8gMiAtIDQyO1xuICAgIGNvbnN0IHJlcGxheUJ0biA9IHRoaXMuY3JlYXRlVG9wQnRuKC04NiwgYnRuWSwgMTM2LCA0MiwgJ1x1MjFCQSBSZXBsYXknLCAweDZiNDUyNiwgKCkgPT4ge1xuICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgdGhpcy5zaW0ucmVzZXRTaW11bGF0aW9uKCk7XG4gICAgICB0aGlzLnJlYnVpbGRCb3R0b21UcmF5KCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5jcmVhdGVUb3BCdG4oXG4gICAgICA4NixcbiAgICAgIGJ0blksXG4gICAgICAxNTIsXG4gICAgICA0MixcbiAgICAgIGlzTGFzdCA/ICdQbGF5IFJvdW5kIDEnIDogJ05leHQgUm91bmQgXHUyNUI2JyxcbiAgICAgIDB4Mzc4NzRkLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAndWlfY2xpY2snLCAwLjU1KTtcbiAgICAgICAgdGhpcy5tb2RhbExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICAgICAgdGhpcy5sb2FkUm91bmQoaXNMYXN0ID8gMCA6IHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICBjYXJkLmFkZChbcmVwbGF5QnRuLCBuZXh0QnRuXSk7XG4gICAgdGhpcy5tb2RhbExheWVyLmFkZChjYXJkKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkUm91bmQoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2VsZWN0ZWRHYWRnZXRJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ0dhZGdldElkID0gbnVsbDtcbiAgICB0aGlzLmNoYWxrUG9pbnRzID0gW107XG4gICAgdGhpcy5jaGFsa1NwYXJrbGVzID0gW107XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLm1vZGFsTGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgdGhpcy5zaW0ubG9hZExldmVsKExFVkVMU1t0aGlzLmxldmVsSW5kZXhdKTtcbiAgICB0aGlzLnJlYnVpbGRMZXZlbEVudGl0aWVzKCk7XG4gICAgdGhpcy5zZWxlY3RGaXJzdEF2YWlsYWJsZVRvb2woKTtcbiAgICB0aGlzLnJlYnVpbGRIdWQoKTtcbiAgICB0aGlzLmxheW91dEFsbCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsbCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwIHx8IHcgPCA3ODA7XG4gICAgY29uc3QgdG9wSCA9IDQ4O1xuICAgIGNvbnN0IGJvdHRvbUggPSBjb21wYWN0ID8gNjggOiA4MDtcbiAgICBjb25zdCBiYW5uZXJIID0gMzQ7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIHcgLSAyMCk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTYwLCBoIC0gdG9wSCAtIGJvdHRvbUggLSBiYW5uZXJIIC0gMTApO1xuXG4gICAgdGhpcy5ib2FyZFNjYWxlID0gTWF0aC5taW4oYXZhaWxXIC8gQk9BUkRfVywgYXZhaWxIIC8gQk9BUkRfSCk7XG4gICAgY29uc3Qgc2NhbGVkVyA9IEJPQVJEX1cgKiB0aGlzLmJvYXJkU2NhbGU7XG4gICAgY29uc3Qgc2NhbGVkSCA9IEJPQVJEX0ggKiB0aGlzLmJvYXJkU2NhbGU7XG5cbiAgICB0aGlzLmJvYXJkT2Zmc2V0WCA9ICh3IC0gc2NhbGVkVykgLyAyO1xuICAgIHRoaXMuYm9hcmRPZmZzZXRZID0gdG9wSCArIGJhbm5lckggKyAoYXZhaWxIIC0gc2NhbGVkSCkgLyAyICsgNDtcblxuICAgIHRoaXMuYm9hcmRDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5ib2FyZE9mZnNldFgsIHRoaXMuYm9hcmRPZmZzZXRZKS5zZXRTY2FsZSh0aGlzLmJvYXJkU2NhbGUpO1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCB0b3BIICsgYmFubmVySCAvIDIgKyAzKTtcblxuICAgIHRoaXMucmVidWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMucmVidWlsZEJvdHRvbVRyYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNpbUV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBldmVudHMgPSB0aGlzLnNpbS5kcmFpbkV2ZW50cygpO1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBzd2l0Y2ggKGV2LnR5cGUpIHtcbiAgICAgICAgY2FzZSAnc3ByaW5nJzpcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnc3ByaW5nX2JvaW5nJywgMC43MiwgMTIwKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoZXYueCwgZXYueSwgMHhmZmQyNWEsIDEyKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnd2luZCc6XG4gICAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ3dpbmRfd2hvb3NoJywgMC4zNSwgMzgwKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnbWFnbmV0JzpcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnbWFnbmV0X2h1bScsIDAuMzIsIDM2MCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3JhbXAnOlxuICAgICAgICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICd3b29kX2NsYWNrJywgMC42NSwgOTApO1xuICAgICAgICAgIHRoaXMuc3Bhd25CdXJzdChldi54LCBldi55LCAweGY1ZDZhNCwgNyk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2xhdW5jaCc6XG4gICAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ3JhbXBfbGF1bmNoJywgMC43MiwgMTUwKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoZXYueCwgZXYueSwgMHhmZmU0ODIsIDE0KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnY29nJzpcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnd29vZF9jbGFjaycsIDAuNywgMTEwKTtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoZXYueCwgZXYueSwgMHhlOGE3NDgsIDkpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICd3YWxsJzpcbiAgICAgICAgICBTb3VuZE1hbmFnZXIuZ2V0KCkucGxheSh0aGlzLCAnd29vZF9jbGFjaycsIDAuNDIsIDExMCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2RvbWlubyc6XG4gICAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ2RvbWlub19jbGF0dGVyJywgMC43MiwgMjIwKTtcbiAgICAgICAgICB0aGlzLnRveW1ha2VyR2FzcFRpbWVyID0gMC44NTtcbiAgICAgICAgICB0aGlzLnNldEJhbm5lcignT29wcyEgRG9taW5vZXMgdHVtYmxlZCBcdTIwMTQgdGFwIFx1MjFCQSBFRElUIHRvIHJlc2V0IGluc3RhbnRseSEnLCAweDg3MzIyMik7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3NldHRsZSc6XG4gICAgICAgICAgU291bmRNYW5hZ2VyLmdldCgpLnBsYXkodGhpcywgJ211c2ljX2JveF9jaGltZScsIDAuOCwgMTIwKTtcbiAgICAgICAgICB0aGlzLnRveW1ha2VyQ2hlZXJUaW1lciA9IDEuNDtcbiAgICAgICAgICB0aGlzLnNwYXduQnVyc3QoZXYueCwgZXYueSwgMHhmZmU2N2EsIDE4KTtcbiAgICAgICAgICAvLyBUcmlnZ2VyIHRpbnkgZ2xvd2luZyBzdGFycyBzcGFya2xpbmcgYWxvbmcgY2hhbGsgbGluZXMhXG4gICAgICAgICAgaWYgKHRoaXMuY2hhbGtQb2ludHMubGVuZ3RoID49IDIpIHtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgICAgICAgICB0aGlzLmNoYWxrU3BhcmtsZXMucHVzaCh7XG4gICAgICAgICAgICAgICAgdDogKGkgLyAxNCkgKiAwLjYsXG4gICAgICAgICAgICAgICAgc3BlZWQ6IDAuMzIgKyBNYXRoLnJhbmRvbSgpICogMC4yLFxuICAgICAgICAgICAgICAgIHNpemU6IDQgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3dpbic6XG4gICAgICAgICAgdGhpcy5vbkxldmVsV2luKCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkxldmVsV2luKCk6IHZvaWQge1xuICAgIFNvdW5kTWFuYWdlci5nZXQoKS5wbGF5KHRoaXMsICdsZXZlbF9mYW5mYXJlJywgMC44NSwgMjAwKTtcbiAgICB0aGlzLnRveW1ha2VyQ2hlZXJUaW1lciA9IDIuNDtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsO1xuICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMucHVzaChsdmwuaWQpO1xuICAgIH1cbiAgICBpZiAobHZsLmlkIDwgTEVWRUxTLmxlbmd0aCAmJiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgPCBsdmwuaWQgKyAxKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgPSBsdmwuaWQgKyAxO1xuICAgIH1cblxuICAgIGxldCBqdXN0VW5sb2NrZWRTbG9wZSA9IGZhbHNlO1xuICAgIGlmIChsdmwudW5sb2Nrc1Nsb3BlQWZ0ZXIgJiYgIXRoaXMuc2F2ZURhdGEuc2xvcGVVbmxvY2tlZCkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5zbG9wZVVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGp1c3RVbmxvY2tlZFNsb3BlID0gdHJ1ZTtcbiAgICB9XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoKSAmJiB0aGlzLnNpbS53b24pIHtcbiAgICAgICAgdGhpcy5vcGVuVmljdG9yeU1vZGFsKGp1c3RVbmxvY2tlZFNsb3BlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmaXhlZER0ID0gMSAvIDYwO1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gZml4ZWREdCkpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5zaW0uc3RlcChmaXhlZER0KTtcbiAgICAgIHRoaXMuaGFuZGxlU2ltRXZlbnRzKCk7XG4gICAgfVxuICAgIHRoaXMuc3luY1Zpc3VhbHMoZml4ZWREdCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBGaXhlZC10aW1lc3RlcCBwaHlzaWNzXG4gICAgY29uc3QgZml4ZWREdCA9IDEgLyA2MDtcbiAgICB0aGlzLnNpbUFjY3VtdWxhdG9yICs9IGR0O1xuICAgIHdoaWxlICh0aGlzLnNpbUFjY3VtdWxhdG9yID49IGZpeGVkRHQpIHtcbiAgICAgIHRoaXMuc2ltLnN0ZXAoZml4ZWREdCk7XG4gICAgICB0aGlzLmhhbmRsZVNpbUV2ZW50cygpO1xuICAgICAgdGhpcy5zaW1BY2N1bXVsYXRvciAtPSBmaXhlZER0O1xuICAgIH1cblxuICAgIHRoaXMuc3luY1Zpc3VhbHMoZHQpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBVcGRhdGUgZ2FkZ2V0IHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5zaW0uZ2FkZ2V0cykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5nYWRnZXRTcHJpdGVzLmdldChnLmlkKTtcbiAgICAgIGlmICghc3ByKSBjb250aW51ZTtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihnLngsIGcueSkuc2V0Um90YXRpb24oZy5hbmdsZSk7XG4gICAgICBjb25zdCBiYXNlU2l6ZSA9IGcudHlwZSA9PT0gJ3JhbXAnIHx8IGcudHlwZSA9PT0gJ3Nsb3BlJyA/IDg4IDogNzQ7XG4gICAgICBjb25zdCBraWNrID0gZy50cmlnZ2VyQW5pbSA+IDAgPyAxICsgTWF0aC5zaW4oZy50cmlnZ2VyQW5pbSAqIE1hdGguUEkpICogMC4xNiA6IDE7XG4gICAgICBzcHIuc2V0RGlzcGxheVNpemUoYmFzZVNpemUgKiBraWNrLCBiYXNlU2l6ZSAqIGtpY2spO1xuICAgIH1cblxuICAgIC8vIDIuIFVwZGF0ZSBkb21pbm9lc1xuICAgIGZvciAoY29uc3QgZG9tIG9mIHRoaXMuc2ltLmRvbWlub2VzKSB7XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmRvbWlub1Nwcml0ZXMuZ2V0KGRvbS5pZCk7XG4gICAgICBpZiAoIXNwcikgY29udGludWU7XG4gICAgICBzcHIuc2V0UG9zaXRpb24oZG9tLngsIGRvbS55KS5zZXRSb3RhdGlvbihkb20uYW5nbGUpO1xuICAgICAgc3ByLnNldEFscGhhKGRvbS50b3BwbGVkID8gMC43OCA6IDEpO1xuICAgIH1cblxuICAgIC8vIDMuIFVwZGF0ZSBzcGlubmluZyBjb2dzXG4gICAgZm9yIChjb25zdCBjb2cgb2YgdGhpcy5zaW0uY29ncykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5jb2dTcHJpdGVzLmdldChjb2cuaWQpO1xuICAgICAgaWYgKCFzcHIpIGNvbnRpbnVlO1xuICAgICAgc3ByLnNldFBvc2l0aW9uKGNvZy54LCBjb2cueSkuc2V0Um90YXRpb24oY29nLnNwaW5BbmdsZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gVXBkYXRlIGNyYXRlcyAmIDNEIGFpcmJvcm5lIHNoYWRvdy9lbGV2YXRpb25cbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuc2ltLmNyYXRlcykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5jcmF0ZVNwcml0ZXMuZ2V0KGNyYXRlLmlkKTtcbiAgICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuY3JhdGVTaGFkb3dzLmdldChjcmF0ZS5pZCk7XG4gICAgICBpZiAoIXNwciB8fCAhc2hhZG93KSBjb250aW51ZTtcblxuICAgICAgY29uc3QgbGlmdFNjYWxlID0gMSArIGNyYXRlLnogKiAwLjAwNDg7XG4gICAgICBzcHJcbiAgICAgICAgLnNldFBvc2l0aW9uKGNyYXRlLngsIGNyYXRlLnkgLSBjcmF0ZS56ICogMC43MilcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDU2ICogbGlmdFNjYWxlLCA1NiAqIGxpZnRTY2FsZSlcbiAgICAgICAgLnNldFJvdGF0aW9uKGNyYXRlLnJvdGF0aW9uKTtcblxuICAgICAgY29uc3Qgc2hhZG93U2hyaW5rID0gTWF0aC5tYXgoMC41NSwgMSAtIGNyYXRlLnogKiAwLjAwNDUpO1xuICAgICAgc2hhZG93XG4gICAgICAgIC5zZXRQb3NpdGlvbihjcmF0ZS54ICsgNCArIGNyYXRlLnogKiAwLjE4LCBjcmF0ZS55ICsgNiArIGNyYXRlLnogKiAwLjE1KVxuICAgICAgICAuc2V0U2NhbGUoc2hhZG93U2hyaW5rKVxuICAgICAgICAuc2V0QWxwaGEoTWF0aC5tYXgoMC4xNCwgMC4zNCAtIGNyYXRlLnogKiAwLjAwMikpO1xuICAgIH1cblxuICAgIC8vIDUuIEFuaW1hdGUgY2xvY2t3b3JrIHRveS1tYWtlclxuICAgIGlmICh0aGlzLnRveW1ha2VyU3ByaXRlKSB7XG4gICAgICBpZiAodGhpcy50b3ltYWtlckNoZWVyVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMudG95bWFrZXJDaGVlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy50b3ltYWtlckNoZWVyVGltZXIgLSBkdCk7XG4gICAgICAgIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxMCkpICogMTY7XG4gICAgICAgIHRoaXMudG95bWFrZXJTcHJpdGUuc2V0UG9zaXRpb24oNzYsIEJPQVJEX0ggLSA3MiAtIGhvcCk7XG4gICAgICAgIHRoaXMudG95bWFrZXJTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEyKSAqIDAuMTIpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnRveW1ha2VyR2FzcFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnRveW1ha2VyR2FzcFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy50b3ltYWtlckdhc3BUaW1lciAtIGR0KTtcbiAgICAgICAgdGhpcy50b3ltYWtlclNwcml0ZS5zZXRQb3NpdGlvbihcbiAgICAgICAgICA3NiArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyOCkgKiA0LFxuICAgICAgICAgIEJPQVJEX0ggLSA3MlxuICAgICAgICApO1xuICAgICAgICB0aGlzLnRveW1ha2VyU3ByaXRlLnNldFJvdGF0aW9uKC0wLjA4KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50b3ltYWtlclRhcFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnRveW1ha2VyVGFwVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnRveW1ha2VyVGFwVGltZXIgLSBkdCk7XG4gICAgICAgIHRoaXMudG95bWFrZXJTcHJpdGUuc2V0UG9zaXRpb24oNzYsIEJPQVJEX0ggLSA3Mik7XG4gICAgICAgIHRoaXMudG95bWFrZXJTcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy50b3ltYWtlclRhcFRpbWVyICogMTgpICogMC4xNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRveW1ha2VyU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgICAgIDc2LFxuICAgICAgICAgIEJPQVJEX0ggLSA3MiArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAyLjUpICogM1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnRveW1ha2VyU3ByaXRlLnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAxLjYpICogMC4wMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gRHJhdyBjaGFsayBsaW5lICYgc3BhcmtsZXNcbiAgICB0aGlzLmRyYXdDaGFsayhkdCk7XG5cbiAgICAvLyA3LiBEcmF3IGdhZGdldCBmb3JjZSBmaWVsZHMsIHNwcmluZyBnb2xkZW4gcHVsc2UsIGFuZCBwYWQgYXVyYVxuICAgIHRoaXMuZHJhd0ZpZWxkcygpO1xuXG4gICAgLy8gOC4gRHJhdyByZWFsLXRpbWUgZm9yY2UgdmVjdG9ycyBvbiBtb3ZpbmcgY3JhdGVzXG4gICAgdGhpcy5kcmF3Q3JhdGVGb3JjZVZlY3RvcnMoKTtcblxuICAgIC8vIDkuIFVwZGF0ZSBzZWxlY3Rpb24gZ2l6bW9cbiAgICB0aGlzLnVwZGF0ZVNlbGVjdGlvbkdpem1vKCk7XG5cbiAgICAvLyAxMC4gRHJhdyBkdXN0IG1vdGVzICYgYnVyc3QgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3RngoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hhbGsoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2hhbGtHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmNoYWxrUG9pbnRzLmxlbmd0aCA8IDIpIHJldHVybjtcblxuICAgIC8vIFNvZnQgaGFuZC1kcmF3biBjaGFsayBnbG93ICsgY3JlYW0gbGluZVxuICAgIHRoaXMuY2hhbGtHcmFwaGljcy5saW5lU3R5bGUoOSwgMHhmZmY4ZTYsIDAuMjIpO1xuICAgIHRoaXMuY2hhbGtHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmNoYWxrR3JhcGhpY3MubW92ZVRvKHRoaXMuY2hhbGtQb2ludHNbMF0ueCwgdGhpcy5jaGFsa1BvaW50c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHRoaXMuY2hhbGtQb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuY2hhbGtHcmFwaGljcy5saW5lVG8odGhpcy5jaGFsa1BvaW50c1tpXS54LCB0aGlzLmNoYWxrUG9pbnRzW2ldLnkpO1xuICAgIH1cbiAgICB0aGlzLmNoYWxrR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRGFzaGVkIGNoYWxrIHN0cm9rZXNcbiAgICB0aGlzLmNoYWxrR3JhcGhpY3MubGluZVN0eWxlKDQsIDB4ZmZmNWRjLCAwLjg1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2hhbGtQb2ludHMubGVuZ3RoIC0gMTsgaSArPSAyKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5jaGFsa1BvaW50c1tpXTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmNoYWxrUG9pbnRzW2kgKyAxXTtcbiAgICAgIHRoaXMuY2hhbGtHcmFwaGljcy5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIGRyYXcgZ2xvd2luZyBzdGFycyBzcGFya2xpbmcgYWxvbmcgY2hhbGsgbGluZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5jaGFsa1NwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuY2hhbGtTcGFya2xlc1tpXTtcbiAgICAgIHNwLnQgKz0gc3Auc3BlZWQgKiBkdDtcbiAgICAgIGlmIChzcC50ID49IDEpIHtcbiAgICAgICAgdGhpcy5jaGFsa1NwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBpZHhGID0gc3AudCAqICh0aGlzLmNoYWxrUG9pbnRzLmxlbmd0aCAtIDEpO1xuICAgICAgY29uc3QgaWR4ID0gTWF0aC5taW4odGhpcy5jaGFsa1BvaW50cy5sZW5ndGggLSAyLCBNYXRoLmZsb29yKGlkeEYpKTtcbiAgICAgIGNvbnN0IGZyYWMgPSBpZHhGIC0gaWR4O1xuICAgICAgY29uc3QgYSA9IHRoaXMuY2hhbGtQb2ludHNbaWR4XTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmNoYWxrUG9pbnRzW2lkeCArIDFdO1xuICAgICAgY29uc3QgcHggPSBhLnggKyAoYi54IC0gYS54KSAqIGZyYWM7XG4gICAgICBjb25zdCBweSA9IGEueSArIChiLnkgLSBhLnkpICogZnJhYztcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5zaW4oc3AudCAqIE1hdGguUEkpO1xuICAgICAgdGhpcy5kcmF3U3Rhcih0aGlzLmNoYWxrR3JhcGhpY3MsIHB4LCBweSwgc3Auc2l6ZSwgMHhmZmYyYTYsIGFscGhhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFyKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgcjogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9IGkgJSAyID09PSAwID8gciA6IHIgKiAwLjQyO1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiBpKSAvIDQ7XG4gICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhhbmcpICogcmFkO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYW5nKSAqIHJhZDtcbiAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmllbGRzKCk6IHZvaWQge1xuICAgIHRoaXMuZmllbGRHcmFwaGljcy5jbGVhcigpO1xuXG4gICAgLy8gV2FybSBkZWxpdmVyeSBwYWQgc3VidGxlIGJlYWNvbiByaW5nXG4gICAgZm9yIChjb25zdCBwYWQgb2YgdGhpcy5jdXJyZW50TGV2ZWwucGFkcykge1xuICAgICAgY29uc3Qgc2V0dGxlZCA9IHRoaXMuc2ltLmNyYXRlcy5zb21lKChjKSA9PiBjLnNldHRsZWRQYWRJZCA9PT0gcGFkLmlkKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMuMik7XG4gICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZVN0eWxlKFxuICAgICAgICBzZXR0bGVkID8gNCA6IDIuNSxcbiAgICAgICAgc2V0dGxlZCA/IDB4ZmZlNDc4IDogMHhmNWM4NWIsXG4gICAgICAgIHNldHRsZWQgPyAwLjkgOiAwLjM1ICsgcHVsc2UgKiAwLjI4XG4gICAgICApO1xuICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLnN0cm9rZUNpcmNsZShwYWQueCwgcGFkLnksIHNldHRsZWQgPyA0NiA6IDQyICsgcHVsc2UgKiA1KTtcbiAgICB9XG5cbiAgICAvLyBHYWRnZXQgZm9yY2UgZmllbGRzICYgY3Jpc3AgZGlyZWN0aW9uYWwgYXJyb3dzXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuc2ltLmdhZGdldHMpIHtcbiAgICAgIGNvbnN0IGNvcyA9IE1hdGguY29zKGcuYW5nbGUpO1xuICAgICAgY29uc3Qgc2luID0gTWF0aC5zaW4oZy5hbmdsZSk7XG5cbiAgICAgIGlmIChnLnR5cGUgPT09ICdzcHJpbmcnKSB7XG4gICAgICAgIC8vIFdhcm0gZ29sZGVuIHB1bHNlIHdoZW4gZnVsbHkgd291bmQhXG4gICAgICAgIGlmIChnLmNvb2xkb3duIDw9IDApIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKGcucHVsc2VQaGFzZSk7XG4gICAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZDI1YSwgMC4xNCArIHB1bHNlICogMC4xNik7XG4gICAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLmZpbGxDaXJjbGUoZy54LCBnLnksIDM4ICsgcHVsc2UgKiA3KTtcbiAgICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZVN0eWxlKDIuNSwgMHhmZmRmN2EsIDAuNTUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICAgIHRoaXMuZmllbGRHcmFwaGljcy5zdHJva2VDaXJjbGUoZy54LCBnLnksIDM1ICsgcHVsc2UgKiA1KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmRyYXdBcnJvdyhcbiAgICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MsXG4gICAgICAgICAgZy54ICsgY29zICogMzAsXG4gICAgICAgICAgZy55ICsgc2luICogMzAsXG4gICAgICAgICAgZy54ICsgY29zICogOTIsXG4gICAgICAgICAgZy55ICsgc2luICogOTIsXG4gICAgICAgICAgMHhmZmM5NGEsXG4gICAgICAgICAgMHg0YTI5MGMsXG4gICAgICAgICAgNC41XG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKGcudHlwZSA9PT0gJ2ZhbicpIHtcbiAgICAgICAgLy8gQWlyZmxvdyBjb3JyaWRvclxuICAgICAgICBjb25zdCBwZXJwWCA9IC1zaW47XG4gICAgICAgIGNvbnN0IHBlcnBZID0gY29zO1xuICAgICAgICBjb25zdCBwMXggPSBnLnggKyBjb3MgKiAyNCArIHBlcnBYICogKEZBTl9IQUxGX1dJRFRIICogMC43Mik7XG4gICAgICAgIGNvbnN0IHAxeSA9IGcueSArIHNpbiAqIDI0ICsgcGVycFkgKiAoRkFOX0hBTEZfV0lEVEggKiAwLjcyKTtcbiAgICAgICAgY29uc3QgcDJ4ID0gZy54ICsgY29zICogMjQgLSBwZXJwWCAqIChGQU5fSEFMRl9XSURUSCAqIDAuNzIpO1xuICAgICAgICBjb25zdCBwMnkgPSBnLnkgKyBzaW4gKiAyNCAtIHBlcnBZICogKEZBTl9IQUxGX1dJRFRIICogMC43Mik7XG4gICAgICAgIGNvbnN0IHAzeCA9IGcueCArIGNvcyAqIEZBTl9SQU5HRSAtIHBlcnBYICogKEZBTl9IQUxGX1dJRFRIICogMS4xNSk7XG4gICAgICAgIGNvbnN0IHAzeSA9IGcueSArIHNpbiAqIEZBTl9SQU5HRSAtIHBlcnBZICogKEZBTl9IQUxGX1dJRFRIICogMS4xNSk7XG4gICAgICAgIGNvbnN0IHA0eCA9IGcueCArIGNvcyAqIEZBTl9SQU5HRSArIHBlcnBYICogKEZBTl9IQUxGX1dJRFRIICogMS4xNSk7XG4gICAgICAgIGNvbnN0IHA0eSA9IGcueSArIHNpbiAqIEZBTl9SQU5HRSArIHBlcnBZICogKEZBTl9IQUxGX1dJRFRIICogMS4xNSk7XG5cbiAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLmZpbGxTdHlsZSgweDliZTJmMiwgMC4xNCk7XG4gICAgICAgIHRoaXMuZmllbGRHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLm1vdmVUbyhwMXgsIHAxeSk7XG4gICAgICAgIHRoaXMuZmllbGRHcmFwaGljcy5saW5lVG8ocDR4LCBwNHkpO1xuICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZVRvKHAzeCwgcDN5KTtcbiAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLmxpbmVUbyhwMngsIHAyeSk7XG4gICAgICAgIHRoaXMuZmllbGRHcmFwaGljcy5jbG9zZVBhdGgoKTtcbiAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLmZpbGxQYXRoKCk7XG5cbiAgICAgICAgLy8gQW5pbWF0ZWQgYWlyZmxvdyBzdHJlYWtzXG4gICAgICAgIGNvbnN0IGZsb3cgPSAodGhpcy5hbmltVGltZSAqIDEuNikgJSAxO1xuICAgICAgICBmb3IgKGxldCBsYW5lID0gLTE7IGxhbmUgPD0gMTsgbGFuZSsrKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gbGFuZSAqIDI2O1xuICAgICAgICAgIGZvciAobGV0IHNlZyA9IDA7IHNlZyA8IDM7IHNlZysrKSB7XG4gICAgICAgICAgICBjb25zdCBmcmFjID0gKChzZWcgLyAzKSArIGZsb3cpICUgMTtcbiAgICAgICAgICAgIGNvbnN0IGQwID0gMzYgKyBmcmFjICogKEZBTl9SQU5HRSAtIDcwKTtcbiAgICAgICAgICAgIGNvbnN0IGQxID0gZDAgKyAzNDtcbiAgICAgICAgICAgIGNvbnN0IHN4ID0gZy54ICsgY29zICogZDAgKyBwZXJwWCAqIG9mZnNldDtcbiAgICAgICAgICAgIGNvbnN0IHN5ID0gZy55ICsgc2luICogZDAgKyBwZXJwWSAqIG9mZnNldDtcbiAgICAgICAgICAgIGNvbnN0IGV4ID0gZy54ICsgY29zICogZDEgKyBwZXJwWCAqIG9mZnNldDtcbiAgICAgICAgICAgIGNvbnN0IGV5ID0gZy55ICsgc2luICogZDEgKyBwZXJwWSAqIG9mZnNldDtcbiAgICAgICAgICAgIHRoaXMuZmllbGRHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGQ0ZjdmZiwgTWF0aC5zaW4oZnJhYyAqIE1hdGguUEkpICogMC43NSk7XG4gICAgICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZUJldHdlZW4oc3gsIHN5LCBleCwgZXkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENyaXNwIHB1c2ggYXJyb3dcbiAgICAgICAgdGhpcy5kcmF3QXJyb3coXG4gICAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLFxuICAgICAgICAgIGcueCArIGNvcyAqIDM2LFxuICAgICAgICAgIGcueSArIHNpbiAqIDM2LFxuICAgICAgICAgIGcueCArIGNvcyAqIDExNixcbiAgICAgICAgICBnLnkgKyBzaW4gKiAxMTYsXG4gICAgICAgICAgMHg2ZmQ0ZWIsXG4gICAgICAgICAgMHgxYzRhNTksXG4gICAgICAgICAgNFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChnLnR5cGUgPT09ICdtYWduZXQnKSB7XG4gICAgICAgIC8vIE1hZ25ldGljIHB1bGwgcmluZ3MgcHVsbGluZyBpbndhcmRcbiAgICAgICAgY29uc3QgcHVsbFdhdmUgPSAxIC0gKCh0aGlzLmFuaW1UaW1lICogMC44NSkgJSAxKTtcbiAgICAgICAgY29uc3QgciA9IDQ1ICsgcHVsbFdhdmUgKiAoTUFHTkVUX1JBTkdFIC0gNjApO1xuICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4ZTg1YTRmLCAoMSAtIHB1bGxXYXZlKSAqIDAuNDUpO1xuICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGcueCwgZy55LCByKTtcblxuICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgMHhlODVhNGYsIDAuMjIpO1xuICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGcueCwgZy55LCBNQUdORVRfUkFOR0UpO1xuXG4gICAgICAgIC8vIFR3byBjcmlzcCBpbndhcmQgcHVsbCBhcnJvd3MgaW4gZnJvbnQgb2YgcG9sZXNcbiAgICAgICAgZm9yIChjb25zdCBzcHJlYWQgb2YgWy0wLjQ1LCAwLjQ1XSkge1xuICAgICAgICAgIGNvbnN0IGEgPSBnLmFuZ2xlICsgc3ByZWFkO1xuICAgICAgICAgIGNvbnN0IG94ID0gZy54ICsgTWF0aC5jb3MoYSkgKiAxMjQ7XG4gICAgICAgICAgY29uc3Qgb3kgPSBnLnkgKyBNYXRoLnNpbihhKSAqIDEyNDtcbiAgICAgICAgICBjb25zdCBpeCA9IGcueCArIE1hdGguY29zKGEpICogNTI7XG4gICAgICAgICAgY29uc3QgaXkgPSBnLnkgKyBNYXRoLnNpbihhKSAqIDUyO1xuICAgICAgICAgIHRoaXMuZHJhd0Fycm93KHRoaXMuZmllbGRHcmFwaGljcywgb3gsIG95LCBpeCwgaXksIDB4ZjI2NDU3LCAweDVjMTgxMiwgMy41KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChnLnR5cGUgPT09ICdyYW1wJykge1xuICAgICAgICAvLyBCb3VuY2Ugbm9ybWFsIGluZGljYXRvcnMgb24gYm90aCBzaWRlcyBvZiBhbmdsZWQgZGVmbGVjdG9yIGJhclxuICAgICAgICBjb25zdCBueCA9IC1zaW47XG4gICAgICAgIGNvbnN0IG55ID0gY29zO1xuICAgICAgICB0aGlzLmRyYXdBcnJvdyhcbiAgICAgICAgICB0aGlzLmZpZWxkR3JhcGhpY3MsXG4gICAgICAgICAgZy54ICsgbnggKiAxOCxcbiAgICAgICAgICBnLnkgKyBueSAqIDE4LFxuICAgICAgICAgIGcueCArIG54ICogNTIsXG4gICAgICAgICAgZy55ICsgbnkgKiA1MixcbiAgICAgICAgICAweGY3ZDI4YixcbiAgICAgICAgICAweDRhMjkwYyxcbiAgICAgICAgICAzXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZHJhd0Fycm93KFxuICAgICAgICAgIHRoaXMuZmllbGRHcmFwaGljcyxcbiAgICAgICAgICBnLnggLSBueCAqIDE4LFxuICAgICAgICAgIGcueSAtIG55ICogMTgsXG4gICAgICAgICAgZy54IC0gbnggKiA1MixcbiAgICAgICAgICBnLnkgLSBueSAqIDUyLFxuICAgICAgICAgIDB4ZjdkMjhiLFxuICAgICAgICAgIDB4NGEyOTBjLFxuICAgICAgICAgIDNcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAoZy50eXBlID09PSAnc2xvcGUnKSB7XG4gICAgICAgIC8vIEdvbGRlbiBqdW1wIGFyYyBpbmRpY2F0b3JcbiAgICAgICAgdGhpcy5kcmF3QXJyb3coXG4gICAgICAgICAgdGhpcy5maWVsZEdyYXBoaWNzLFxuICAgICAgICAgIGcueCArIGNvcyAqIDMyLFxuICAgICAgICAgIGcueSArIHNpbiAqIDMyLFxuICAgICAgICAgIGcueCArIGNvcyAqIDExMCxcbiAgICAgICAgICBnLnkgKyBzaW4gKiAxMTAsXG4gICAgICAgICAgMHhmZmUxNjksXG4gICAgICAgICAgMHg1OTM0MDksXG4gICAgICAgICAgNC41XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3JhdGVGb3JjZVZlY3RvcnMoKTogdm9pZCB7XG4gICAgdGhpcy52ZWN0b3JHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5zaW0ucnVubmluZykgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCBjcmF0ZSBvZiB0aGlzLnNpbS5jcmF0ZXMpIHtcbiAgICAgIGlmIChjcmF0ZS5zZXR0bGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGN4ID0gY3JhdGUueDtcbiAgICAgIGNvbnN0IGN5ID0gY3JhdGUueSAtIGNyYXRlLnogKiAwLjcyO1xuXG4gICAgICAvLyBTdWJ0bGUgbW90aW9uIGFycm93IHdoZW4gY3JhdGUgaXMgZ2xpZGluZyBhY3Jvc3MgdGhlIGZsb29yXG4gICAgICBjb25zdCBzcGQgPSBNYXRoLmh5cG90KGNyYXRlLnZ4LCBjcmF0ZS52eSk7XG4gICAgICBpZiAoc3BkID4gMzIpIHtcbiAgICAgICAgY29uc3QgdkxlbiA9IE1hdGgubWluKDcyLCAyNCArIHNwZCAqIDAuMTIpO1xuICAgICAgICB0aGlzLmRyYXdBcnJvdyhcbiAgICAgICAgICB0aGlzLnZlY3RvckdyYXBoaWNzLFxuICAgICAgICAgIGN4LFxuICAgICAgICAgIGN5LFxuICAgICAgICAgIGN4ICsgKGNyYXRlLnZ4IC8gc3BkKSAqIHZMZW4sXG4gICAgICAgICAgY3kgKyAoY3JhdGUudnkgLyBzcGQpICogdkxlbixcbiAgICAgICAgICAweGZmZjZkYyxcbiAgICAgICAgICAweDUyMzExOCxcbiAgICAgICAgICAyLjVcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcG9uZW50IGZvcmNlIGFycm93cyAocHVzaCA9IHdhcm0gYW1iZXIvY3lhbiwgcHVsbCA9IGNyaW1zb24pXG4gICAgICBmb3IgKGNvbnN0IGYgb2YgY3JhdGUuZm9yY2VzKSB7XG4gICAgICAgIGNvbnN0IG1hZyA9IE1hdGguaHlwb3QoZi5meCwgZi5meSk7XG4gICAgICAgIGlmIChtYWcgPCAyNSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGgubWluKDk1LCAyNCArIG1hZyAqIDAuMTQpO1xuICAgICAgICBjb25zdCB1eCA9IGYuZnggLyBtYWc7XG4gICAgICAgIGNvbnN0IHV5ID0gZi5meSAvIG1hZztcbiAgICAgICAgY29uc3QgZmlsbCA9IGYua2luZCA9PT0gJ3B1bGwnID8gMHhmMjY0NTcgOiBmLmtpbmQgPT09ICdsYXVuY2gnID8gMHhmZmU0NmIgOiAweDZmZDRlYjtcbiAgICAgICAgY29uc3Qgc3Ryb2tlID0gZi5raW5kID09PSAncHVsbCcgPyAweDVjMTgxMiA6IDB4MWMzZDRhO1xuICAgICAgICB0aGlzLmRyYXdBcnJvdyh0aGlzLnZlY3RvckdyYXBoaWNzLCBjeCwgY3ksIGN4ICsgdXggKiBsZW4sIGN5ICsgdXkgKiBsZW4sIGZpbGwsIHN0cm9rZSwgMy41KTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3Jpc3AgTmV0IEZvcmNlIGFycm93IGlmIG11bHRpcGxlIG9yIHN0cm9uZyBmb3JjZXMgYWN0XG4gICAgICBjb25zdCBuZXRNYWcgPSBNYXRoLmh5cG90KGNyYXRlLm5ldEZ4LCBjcmF0ZS5uZXRGeSk7XG4gICAgICBpZiAobmV0TWFnID4gMzUpIHtcbiAgICAgICAgY29uc3QgbGVuID0gTWF0aC5taW4oMTEwLCAyOCArIG5ldE1hZyAqIDAuMTUpO1xuICAgICAgICBjb25zdCB1eCA9IGNyYXRlLm5ldEZ4IC8gbmV0TWFnO1xuICAgICAgICBjb25zdCB1eSA9IGNyYXRlLm5ldEZ5IC8gbmV0TWFnO1xuICAgICAgICB0aGlzLmRyYXdBcnJvdyhcbiAgICAgICAgICB0aGlzLnZlY3RvckdyYXBoaWNzLFxuICAgICAgICAgIGN4LFxuICAgICAgICAgIGN5LFxuICAgICAgICAgIGN4ICsgdXggKiBsZW4sXG4gICAgICAgICAgY3kgKyB1eSAqIGxlbixcbiAgICAgICAgICAweGZmZjJhOCxcbiAgICAgICAgICAweDRhMjYwYSxcbiAgICAgICAgICA1XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QXJyb3coXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgb3V0bGluZUNvbG9yOiBudW1iZXIsXG4gICAgdGhpY2tuZXNzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHkyIC0geTEsIHgyIC0geDEpO1xuICAgIGNvbnN0IGhlYWRMZW4gPSAxMSArIHRoaWNrbmVzcztcbiAgICBjb25zdCBoZWFkU3ByZWFkID0gMC41MjtcblxuICAgIC8vIERhcmsgd2FybSBvdXRsaW5lIGZvciBjcmlzcCBzdG9yeWJvb2sgcmVhZGFiaWxpdHlcbiAgICBnLmxpbmVTdHlsZSh0aGlja25lc3MgKyAzLCBvdXRsaW5lQ29sb3IsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuXG4gICAgZy5saW5lU3R5bGUodGhpY2tuZXNzLCBmaWxsQ29sb3IsIDAuOTYpO1xuICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuXG4gICAgY29uc3QgYXggPSB4MiAtIE1hdGguY29zKGFuZ2xlIC0gaGVhZFNwcmVhZCkgKiBoZWFkTGVuO1xuICAgIGNvbnN0IGF5ID0geTIgLSBNYXRoLnNpbihhbmdsZSAtIGhlYWRTcHJlYWQpICogaGVhZExlbjtcbiAgICBjb25zdCBieCA9IHgyIC0gTWF0aC5jb3MoYW5nbGUgKyBoZWFkU3ByZWFkKSAqIGhlYWRMZW47XG4gICAgY29uc3QgYnkgPSB5MiAtIE1hdGguc2luKGFuZ2xlICsgaGVhZFNwcmVhZCkgKiBoZWFkTGVuO1xuXG4gICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjk4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBvdXRsaW5lQ29sb3IsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4MiwgeTIpO1xuICAgIGcubGluZVRvKGF4LCBheSk7XG4gICAgZy5saW5lVG8oYngsIGJ5KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2VsZWN0aW9uR2l6bW8oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkR2FkZ2V0SWQgfHwgdGhpcy5zaW0ucnVubmluZykge1xuICAgICAgdGhpcy5zZWxlY3Rpb25MYXllci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgZyA9IHRoaXMuc2ltLmdhZGdldHMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gdGhpcy5zZWxlY3RlZEdhZGdldElkKTtcbiAgICBpZiAoIWcpIHtcbiAgICAgIHRoaXMuc2VsZWN0aW9uTGF5ZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3Rpb25MYXllci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuc2VsUmluZ0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxSaW5nR3JhcGhpY3MubGluZVN0eWxlKDMsIDB4ZmZlMDdkLCAwLjk1KTtcbiAgICB0aGlzLnNlbFJpbmdHcmFwaGljcy5zdHJva2VDaXJjbGUoZy54LCBnLnksIDQ0KTtcblxuICAgIC8vIFBvc2l0aW9uIFJvdGF0ZSAmIFJlbW92ZSBidXR0b25zIGNsZWFubHkgd2l0aG91dCBnb2luZyBvZmYtYm9hcmRcbiAgICBjb25zdCBvZmZzZXRZID0gZy55IDwgMTEwID8gNTQgOiAtNTQ7XG4gICAgdGhpcy5yb3RhdGVCdG4uc2V0UG9zaXRpb24oZy54IC0gMjgsIGcueSArIG9mZnNldFkpO1xuICAgIHRoaXMucmVtb3ZlQnRuLnNldFBvc2l0aW9uKGcueCArIDI4LCBnLnkgKyBvZmZzZXRZKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Z4KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4R3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIFN1bmxpdCBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuZHVzdE1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgIG0ucGhhc2UgKz0gZHQgKiAxLjk7XG4gICAgICBpZiAobS54ID4gQk9BUkRfVykgbS54ID0gMDtcbiAgICAgIGlmIChtLnkgPCAwKSBtLnkgPSBCT0FSRF9IO1xuICAgICAgY29uc3QgYSA9IDAuMTggKyAwLjI1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKG0ucGhhc2UpKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoMHhmZmYxYzQsIGEpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxDaXJjbGUobS54LCBtLnksIG0ucik7XG4gICAgfVxuXG4gICAgLy8gSW1wYWN0ICYgY2VsZWJyYXRpb24gcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ4ICo9IDAuOTQ7XG4gICAgICBwLnZ5ICo9IDAuOTQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc2ltID0gKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgdGhpcy5zdGVwRGV0ZXJtaW5pc3RpYyhzZWNvbmRzKTtcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lLnN0YXJ0TGV2ZWwgPSAobGV2ZWxJZDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBpZHggPSBMRVZFTFMuZmluZEluZGV4KChsKSA9PiBsLmlkID09PSBsZXZlbElkKTtcbiAgICAgIGlmIChpZHggPj0gMCkgdGhpcy5sb2FkUm91bmQoaWR4KTtcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lLnRyaWdnZXJQbGF5ID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNpbS5ydW5uaW5nKSB0aGlzLnRvZ2dsZVBsYXlSZXNldCgpO1xuICAgIH07XG4gICAgd2luZG93LmdhbWUudHJpZ2dlclJlc2V0ID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnJ1bm5pbmcpIHRoaXMudG9nZ2xlUGxheVJlc2V0KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuZ2FtZS5wbGFjZUdhZGdldCA9ICh0eXBlOiBHYWRnZXRUeXBlLCB4OiBudW1iZXIsIHk6IG51bWJlciwgYW5nbGVEZWcgPSAwKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0ucnVubmluZykgcmV0dXJuIG51bGw7XG4gICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnNpbS5hZGRHYWRnZXQodHlwZSwgeCwgeSwgKGFuZ2xlRGVnICogTWF0aC5QSSkgLyAxODApO1xuICAgICAgaWYgKHBsYWNlZCkge1xuICAgICAgICB0aGlzLnNwYXduR2FkZ2V0U3ByaXRlKHBsYWNlZCk7XG4gICAgICAgIHRoaXMucmVidWlsZEJvdHRvbVRyYXkoKTtcbiAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgICAgcmV0dXJuIHBsYWNlZC5pZDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH07XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzZXR0bGVkID0gdGhpcy5zaW0uY3JhdGVzLmZpbHRlcigoYykgPT4gYy5zZXR0bGVkKS5sZW5ndGg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1vZGUgPSB0aGlzLnNpbS53b25cbiAgICAgID8gJ3dvbidcbiAgICAgIDogdGhpcy5zaW0uZmFpbGVkXG4gICAgICA/ICdmYWlsZWQnXG4gICAgICA6IHRoaXMuc2ltLnJ1bm5pbmdcbiAgICAgID8gJ3J1bm5pbmcnXG4gICAgICA6ICdidWlsZCc7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbC5pZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5sZXZlbE5hbWUgPSB0aGlzLmN1cnJlbnRMZXZlbC5uYW1lO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRMZXZlbHMubGVuZ3RoICogMTAwICsgc2V0dGxlZCAqIDI1O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gdGhpcy5zaW0uZmFpbGVkID8gMCA6IDE7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY3JhdGVzU2V0dGxlZCA9IHNldHRsZWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUudG90YWxDcmF0ZXMgPSB0aGlzLnNpbS5jcmF0ZXMubGVuZ3RoO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmRvbWlub2VzVG9wcGxlZCA9IHRoaXMuc2ltLmRvbWlub2VzVG9wcGxlZENvdW50O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmdhZGdldHNQbGFjZWQgPSB0aGlzLnNpbS5nYWRnZXRzLmZpbHRlcigoZykgPT4gIWcuZml4ZWQpLmxlbmd0aDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zbG9wZVVubG9ja2VkID0gdGhpcy5pc1Nsb3BlQXZhaWxhYmxlKCk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY2hhbGtEcmF3biA9IHRoaXMuY2hhbGtQb2ludHMubGVuZ3RoID49IDI7XG4gICAgY29uc3QgZmlyc3RDcmF0ZSA9IHRoaXMuc2ltLmNyYXRlc1swXTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSBmaXJzdENyYXRlXG4gICAgICA/IHsgeDogTWF0aC5yb3VuZChmaXJzdENyYXRlLngpLCB5OiBNYXRoLnJvdW5kKGZpcnN0Q3JhdGUueSkgfVxuICAgICAgOiB7IHg6IDc2LCB5OiBCT0FSRF9IIC0gNzIgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJPQVJEX0gsIEJPQVJEX1cgfSBmcm9tICcuLi9sZXZlbHMvbGV2ZWxzJztcbmltcG9ydCB7XG4gIENvZ1N0YXRlLFxuICBDcmF0ZVN0YXRlLFxuICBEb21pbm9TdGF0ZSxcbiAgRm9yY2VBcnJvdyxcbiAgR2FkZ2V0VHlwZSxcbiAgTGV2ZWxEZWYsXG4gIFBsYWNlZEdhZGdldCxcbiAgU2ltRXZlbnQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENSQVRFX1JBRElVUyA9IDI2O1xuZXhwb3J0IGNvbnN0IFBBRF9SQURJVVMgPSAzNjtcbmV4cG9ydCBjb25zdCBET01JTk9fUkFESVVTID0gMTY7XG5leHBvcnQgY29uc3QgR0FER0VUX1JBRElVUyA9IDMwO1xuZXhwb3J0IGNvbnN0IFdBTExfTUFSR0lOID0gNDY7XG5cbmV4cG9ydCBjb25zdCBGQU5fUkFOR0UgPSAzNTA7XG5leHBvcnQgY29uc3QgRkFOX0hBTEZfV0lEVEggPSA2MjtcbmV4cG9ydCBjb25zdCBGQU5fRk9SQ0UgPSA0MjA7XG5cbmV4cG9ydCBjb25zdCBNQUdORVRfUkFOR0UgPSAyNzA7XG5leHBvcnQgY29uc3QgTUFHTkVUX0ZPUkNFID0gMzgwO1xuXG5leHBvcnQgY29uc3QgU1BSSU5HX0lNUFVMU0UgPSA0MjU7XG5leHBvcnQgY29uc3QgU1BSSU5HX0NPT0xET1dOID0gMC44NTtcblxuZXhwb3J0IGNvbnN0IEZMT09SX0ZSSUNUSU9OID0gMTI4O1xuZXhwb3J0IGNvbnN0IEFJUl9EUkFHID0gMTg7XG5leHBvcnQgY29uc3QgR1JBVklUWV9aID0gNTYwO1xuZXhwb3J0IGNvbnN0IExBVU5DSF9WWiA9IDMxMDtcbmV4cG9ydCBjb25zdCBMQVVOQ0hfQk9PU1QgPSAxNjU7XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNpbSB7XG4gIGxldmVsOiBMZXZlbERlZjtcbiAgZ2FkZ2V0czogUGxhY2VkR2FkZ2V0W10gPSBbXTtcbiAgY3JhdGVzOiBDcmF0ZVN0YXRlW10gPSBbXTtcbiAgZG9taW5vZXM6IERvbWlub1N0YXRlW10gPSBbXTtcbiAgY29nczogQ29nU3RhdGVbXSA9IFtdO1xuXG4gIHNpbVRpbWUgPSAwO1xuICBydW5uaW5nID0gZmFsc2U7XG4gIHdvbiA9IGZhbHNlO1xuICBmYWlsZWQgPSBmYWxzZTtcbiAgZG9taW5vZXNUb3BwbGVkQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgbmV4dEdhZGdldFVpZCA9IDE7XG4gIHByaXZhdGUgZXZlbnRRdWV1ZTogU2ltRXZlbnRbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGxldmVsOiBMZXZlbERlZikge1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmxvYWRMZXZlbChsZXZlbCk7XG4gIH1cblxuICBsb2FkTGV2ZWwobGV2ZWw6IExldmVsRGVmKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMuZ2FkZ2V0cyA9IFtdO1xuICAgIHRoaXMubmV4dEdhZGdldFVpZCA9IDE7XG5cbiAgICBpZiAobGV2ZWwuZml4ZWRHYWRnZXRzKSB7XG4gICAgICBmb3IgKGNvbnN0IGZnIG9mIGxldmVsLmZpeGVkR2FkZ2V0cykge1xuICAgICAgICB0aGlzLmdhZGdldHMucHVzaCh7XG4gICAgICAgICAgaWQ6IGBmaXhlZF8ke3RoaXMubmV4dEdhZGdldFVpZCsrfWAsXG4gICAgICAgICAgdHlwZTogZmcudHlwZSxcbiAgICAgICAgICB4OiBmZy54LFxuICAgICAgICAgIHk6IGZnLnksXG4gICAgICAgICAgYW5nbGU6IChmZy5hbmdsZURlZyAqIE1hdGguUEkpIC8gMTgwLFxuICAgICAgICAgIGZpeGVkOiB0cnVlLFxuICAgICAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgICAgIHB1bHNlUGhhc2U6IDAsXG4gICAgICAgICAgdHJpZ2dlckFuaW06IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVzZXRTaW11bGF0aW9uKCk7XG4gIH1cblxuICByZXNldFNpbXVsYXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5ydW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICB0aGlzLmZhaWxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5kb21pbm9lc1RvcHBsZWRDb3VudCA9IDA7XG4gICAgdGhpcy5ldmVudFF1ZXVlID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5nYWRnZXRzKSB7XG4gICAgICBnLmNvb2xkb3duID0gMDtcbiAgICAgIGcudHJpZ2dlckFuaW0gPSAwO1xuICAgIH1cblxuICAgIHRoaXMuY3JhdGVzID0gdGhpcy5sZXZlbC5jcmF0ZXMubWFwKChwb3MsIGlkeCkgPT4gKHtcbiAgICAgIGlkOiBgY3JhdGVfJHtpZHh9YCxcbiAgICAgIHN0YXJ0WDogcG9zLngsXG4gICAgICBzdGFydFk6IHBvcy55LFxuICAgICAgeDogcG9zLngsXG4gICAgICB5OiBwb3MueSxcbiAgICAgIHZ4OiAwLFxuICAgICAgdnk6IDAsXG4gICAgICB6OiAwLFxuICAgICAgdno6IDAsXG4gICAgICByb3RhdGlvbjogMCxcbiAgICAgIHNldHRsZWQ6IGZhbHNlLFxuICAgICAgc2V0dGxlZFBhZElkOiBudWxsLFxuICAgICAgZm9yY2VzOiBbXSxcbiAgICAgIG5ldEZ4OiAwLFxuICAgICAgbmV0Rnk6IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy5kb21pbm9lcyA9IHRoaXMubGV2ZWwuZG9taW5vZXMubWFwKChwb3MsIGlkeCkgPT4gKHtcbiAgICAgIGlkOiBgZG9tXyR7aWR4fWAsXG4gICAgICBzdGFydFg6IHBvcy54LFxuICAgICAgc3RhcnRZOiBwb3MueSxcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgYW5nbGU6IDAsXG4gICAgICB2QW5nbGU6IDAsXG4gICAgICB0b3BwbGVkOiBmYWxzZSxcbiAgICAgIHRvcHBsZVRpbWU6IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy5jb2dzID0gdGhpcy5sZXZlbC5jb2dzLm1hcCgoYykgPT4ge1xuICAgICAgY29uc3QgcyA9IDAuNSArIDAuNSAqIE1hdGguc2luKGMucGhhc2VPZmZzZXQpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgLi4uYyxcbiAgICAgICAgeDogYy54MSArIChjLngyIC0gYy54MSkgKiBzLFxuICAgICAgICB5OiBjLnkxICsgKGMueTIgLSBjLnkxKSAqIHMsXG4gICAgICAgIHNwaW5BbmdsZTogMCxcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICBnZXRSZW1haW5pbmdJbnZlbnRvcnkodHlwZTogR2FkZ2V0VHlwZSk6IG51bWJlciB7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLmxldmVsLmludmVudG9yeVt0eXBlXSA/PyAwO1xuICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuZ2FkZ2V0cy5maWx0ZXIoKGcpID0+ICFnLmZpeGVkICYmIGcudHlwZSA9PT0gdHlwZSkubGVuZ3RoO1xuICAgIHJldHVybiBNYXRoLm1heCgwLCB0b3RhbCAtIHBsYWNlZCk7XG4gIH1cblxuICBjYW5QbGFjZUF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBpZ25vcmVJZD86IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmIChcbiAgICAgIHggPCBXQUxMX01BUkdJTiArIDE4IHx8XG4gICAgICB4ID4gQk9BUkRfVyAtIFdBTExfTUFSR0lOIC0gMTggfHxcbiAgICAgIHkgPCBXQUxMX01BUkdJTiArIDE4IHx8XG4gICAgICB5ID4gQk9BUkRfSCAtIFdBTExfTUFSR0lOIC0gMThcbiAgICApIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgLy8gS2VlcCBjbGVhciBvZiBkZWxpdmVyeSBwYWRzXG4gICAgZm9yIChjb25zdCBwYWQgb2YgdGhpcy5sZXZlbC5wYWRzKSB7XG4gICAgICBpZiAoTWF0aC5oeXBvdCh4IC0gcGFkLngsIHkgLSBwYWQueSkgPCA1NCkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICAvLyBLZWVwIGNsZWFyIG9mIGRvbWlub2VzXG4gICAgZm9yIChjb25zdCBkb20gb2YgdGhpcy5sZXZlbC5kb21pbm9lcykge1xuICAgICAgaWYgKE1hdGguaHlwb3QoeCAtIGRvbS54LCB5IC0gZG9tLnkpIDwgMzgpIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgLy8gS2VlcCBjbGVhciBvZiBvdGhlciBnYWRnZXRzXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2FkZ2V0cykge1xuICAgICAgaWYgKGcuaWQgPT09IGlnbm9yZUlkKSBjb250aW51ZTtcbiAgICAgIGlmIChNYXRoLmh5cG90KHggLSBnLngsIHkgLSBnLnkpIDwgNTApIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBhZGRHYWRnZXQodHlwZTogR2FkZ2V0VHlwZSwgeDogbnVtYmVyLCB5OiBudW1iZXIsIGFuZ2xlID0gMCk6IFBsYWNlZEdhZGdldCB8IG51bGwge1xuICAgIGlmICh0aGlzLnJ1bm5pbmcpIHJldHVybiBudWxsO1xuICAgIGlmICh0aGlzLmdldFJlbWFpbmluZ0ludmVudG9yeSh0eXBlKSA8PSAwKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KFdBTExfTUFSR0lOICsgMjIsIE1hdGgubWluKEJPQVJEX1cgLSBXQUxMX01BUkdJTiAtIDIyLCB4KSk7XG4gICAgY29uc3QgY2xhbXBlZFkgPSBNYXRoLm1heChXQUxMX01BUkdJTiArIDIyLCBNYXRoLm1pbihCT0FSRF9IIC0gV0FMTF9NQVJHSU4gLSAyMiwgeSkpO1xuICAgIGlmICghdGhpcy5jYW5QbGFjZUF0KGNsYW1wZWRYLCBjbGFtcGVkWSkpIHJldHVybiBudWxsO1xuXG4gICAgY29uc3QgZ2FkZ2V0OiBQbGFjZWRHYWRnZXQgPSB7XG4gICAgICBpZDogYGdfJHt0aGlzLm5leHRHYWRnZXRVaWQrK31gLFxuICAgICAgdHlwZSxcbiAgICAgIHg6IGNsYW1wZWRYLFxuICAgICAgeTogY2xhbXBlZFksXG4gICAgICBhbmdsZSxcbiAgICAgIGNvb2xkb3duOiAwLFxuICAgICAgcHVsc2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgdHJpZ2dlckFuaW06IDAsXG4gICAgfTtcbiAgICB0aGlzLmdhZGdldHMucHVzaChnYWRnZXQpO1xuICAgIHJldHVybiBnYWRnZXQ7XG4gIH1cblxuICBtb3ZlR2FkZ2V0KGlkOiBzdHJpbmcsIHg6IG51bWJlciwgeTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucnVubmluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGcgPSB0aGlzLmdhZGdldHMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gaWQpO1xuICAgIGlmICghZyB8fCBnLmZpeGVkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgY2xhbXBlZFggPSBNYXRoLm1heChXQUxMX01BUkdJTiArIDIyLCBNYXRoLm1pbihCT0FSRF9XIC0gV0FMTF9NQVJHSU4gLSAyMiwgeCkpO1xuICAgIGNvbnN0IGNsYW1wZWRZID0gTWF0aC5tYXgoV0FMTF9NQVJHSU4gKyAyMiwgTWF0aC5taW4oQk9BUkRfSCAtIFdBTExfTUFSR0lOIC0gMjIsIHkpKTtcbiAgICBpZiAoIXRoaXMuY2FuUGxhY2VBdChjbGFtcGVkWCwgY2xhbXBlZFksIGlkKSkgcmV0dXJuIGZhbHNlO1xuICAgIGcueCA9IGNsYW1wZWRYO1xuICAgIGcueSA9IGNsYW1wZWRZO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcm90YXRlR2FkZ2V0KGlkOiBzdHJpbmcsIGRlbHRhUmFkID0gTWF0aC5QSSAvIDQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5ydW5uaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2FkZ2V0cy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBpZCk7XG4gICAgaWYgKCFnIHx8IGcuZml4ZWQpIHJldHVybiBmYWxzZTtcbiAgICBnLmFuZ2xlID0gKGcuYW5nbGUgKyBkZWx0YVJhZCArIE1hdGguUEkgKiAyKSAlIChNYXRoLlBJICogMik7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICByZW1vdmVHYWRnZXQoaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnJ1bm5pbmcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBpZHggPSB0aGlzLmdhZGdldHMuZmluZEluZGV4KChpdGVtKSA9PiBpdGVtLmlkID09PSBpZCAmJiAhaXRlbS5maXhlZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmdhZGdldHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBjbGVhclBsYWNlZEdhZGdldHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucnVubmluZykgcmV0dXJuO1xuICAgIHRoaXMuZ2FkZ2V0cyA9IHRoaXMuZ2FkZ2V0cy5maWx0ZXIoKGcpID0+IGcuZml4ZWQpO1xuICB9XG5cbiAgc3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFNpbXVsYXRpb24oKTtcbiAgICB0aGlzLnJ1bm5pbmcgPSB0cnVlO1xuICB9XG5cbiAgZHJhaW5FdmVudHMoKTogU2ltRXZlbnRbXSB7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5ldmVudFF1ZXVlO1xuICAgIHRoaXMuZXZlbnRRdWV1ZSA9IFtdO1xuICAgIHJldHVybiBvdXQ7XG4gIH1cblxuICBwcml2YXRlIGVtaXQodHlwZTogU2ltRXZlbnRbJ3R5cGUnXSwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmV2ZW50UXVldWUucHVzaCh7IHR5cGUsIHgsIHkgfSk7XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBVcGRhdGUgaWRsZSB2aXN1YWwgdGltZXJzIGV2ZW4gaW4gYnVpbGQgbW9kZVxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdhZGdldHMpIHtcbiAgICAgIGcucHVsc2VQaGFzZSArPSBkdCAqIDMuNjtcbiAgICAgIGlmIChnLnRyaWdnZXJBbmltID4gMCkge1xuICAgICAgICBnLnRyaWdnZXJBbmltID0gTWF0aC5tYXgoMCwgZy50cmlnZ2VyQW5pbSAtIGR0ICogMy4yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMucnVubmluZykgcmV0dXJuO1xuXG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gVXBkYXRlIHNwaW5uaW5nIGNvZ3MgYWxvbmcgdHJhY2tzXG4gICAgZm9yIChjb25zdCBjb2cgb2YgdGhpcy5jb2dzKSB7XG4gICAgICBjb25zdCBzID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogY29nLnNwZWVkICsgY29nLnBoYXNlT2Zmc2V0KTtcbiAgICAgIGNvZy54ID0gY29nLngxICsgKGNvZy54MiAtIGNvZy54MSkgKiBzO1xuICAgICAgY29nLnkgPSBjb2cueTEgKyAoY29nLnkyIC0gY29nLnkxKSAqIHM7XG4gICAgICBjb2cuc3BpbkFuZ2xlICs9IGR0ICogMi44O1xuICAgIH1cblxuICAgIC8vIDIuIFVwZGF0ZSBzcHJpbmcgY29vbGRvd25zXG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMuZ2FkZ2V0cykge1xuICAgICAgaWYgKGcuY29vbGRvd24gPiAwKSB7XG4gICAgICAgIGcuY29vbGRvd24gPSBNYXRoLm1heCgwLCBnLmNvb2xkb3duIC0gZHQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFN0ZXAgZWFjaCBjcmF0ZVxuICAgIGZvciAoY29uc3QgY3JhdGUgb2YgdGhpcy5jcmF0ZXMpIHtcbiAgICAgIGNyYXRlLmZvcmNlcyA9IFtdO1xuICAgICAgY3JhdGUubmV0RnggPSAwO1xuICAgICAgY3JhdGUubmV0RnkgPSAwO1xuXG4gICAgICBpZiAoY3JhdGUuc2V0dGxlZCkge1xuICAgICAgICAvLyBHZW50bHkgZWFzZSBvbnRvIHBhZCBjZW50ZXJcbiAgICAgICAgY29uc3QgcGFkID0gdGhpcy5sZXZlbC5wYWRzLmZpbmQoKHApID0+IHAuaWQgPT09IGNyYXRlLnNldHRsZWRQYWRJZCk7XG4gICAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgICBjcmF0ZS54ICs9IChwYWQueCAtIGNyYXRlLngpICogTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICAgICAgICBjcmF0ZS55ICs9IChwYWQueSAtIGNyYXRlLnkpICogTWF0aC5taW4oMSwgZHQgKiA4KTtcbiAgICAgICAgfVxuICAgICAgICBjcmF0ZS52eCA9IDA7XG4gICAgICAgIGNyYXRlLnZ5ID0gMDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIGxldCBmeCA9IDA7XG4gICAgICBsZXQgZnkgPSAwO1xuXG4gICAgICAvLyBBcHBseSBjb250aW51b3VzIGdhZGdldCBmb3JjZXMgKEZhbnMgJiBNYWduZXRzKSBhbmQgY29udGFjdCBpbXB1bHNlcyAoU3ByaW5ncywgUmFtcHMsIFNsb3BlcylcbiAgICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmdhZGdldHMpIHtcbiAgICAgICAgY29uc3QgZHggPSBjcmF0ZS54IC0gZy54O1xuICAgICAgICBjb25zdCBkeSA9IGNyYXRlLnkgLSBnLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGNvbnN0IGRpclggPSBNYXRoLmNvcyhnLmFuZ2xlKTtcbiAgICAgICAgY29uc3QgZGlyWSA9IE1hdGguc2luKGcuYW5nbGUpO1xuXG4gICAgICAgIGlmIChnLnR5cGUgPT09ICdmYW4nKSB7XG4gICAgICAgICAgLy8gUHJvamVjdCBjcmF0ZSByZWxhdGl2ZSB0byBmYW4gbm96emxlIGRpcmVjdGlvblxuICAgICAgICAgIGNvbnN0IGFsb25nID0gZHggKiBkaXJYICsgZHkgKiBkaXJZO1xuICAgICAgICAgIGNvbnN0IHBlcnAgPSBNYXRoLmFicygtZHggKiBkaXJZICsgZHkgKiBkaXJYKTtcbiAgICAgICAgICBpZiAoYWxvbmcgPiAtMTIgJiYgYWxvbmcgPCBGQU5fUkFOR0UgJiYgcGVycCA8IEZBTl9IQUxGX1dJRFRIICsgYWxvbmcgKiAwLjA4KSB7XG4gICAgICAgICAgICBjb25zdCBkaXN0RmFjdG9yID0gTWF0aC5tYXgoMC4yOCwgMSAtIChhbG9uZyAvIEZBTl9SQU5HRSkgKiAwLjY1KTtcbiAgICAgICAgICAgIGNvbnN0IHBlcnBGYWN0b3IgPSBNYXRoLm1heCgwLjM1LCAxIC0gcGVycCAvIChGQU5fSEFMRl9XSURUSCArIGFsb25nICogMC4wOCArIDEpKTtcbiAgICAgICAgICAgIGNvbnN0IG1hZyA9IEZBTl9GT1JDRSAqIGRpc3RGYWN0b3IgKiBwZXJwRmFjdG9yO1xuICAgICAgICAgICAgY29uc3QgcHVzaFggPSBkaXJYICogbWFnO1xuICAgICAgICAgICAgY29uc3QgcHVzaFkgPSBkaXJZICogbWFnO1xuICAgICAgICAgICAgZnggKz0gcHVzaFg7XG4gICAgICAgICAgICBmeSArPSBwdXNoWTtcbiAgICAgICAgICAgIGNyYXRlLmZvcmNlcy5wdXNoKHsga2luZDogJ3B1c2gnLCBmeDogcHVzaFgsIGZ5OiBwdXNoWSB9KTtcbiAgICAgICAgICAgIGlmIChNYXRoLmh5cG90KGNyYXRlLnZ4LCBjcmF0ZS52eSkgPiAyNSkge1xuICAgICAgICAgICAgICB0aGlzLmVtaXQoJ3dpbmQnLCBjcmF0ZS54LCBjcmF0ZS55KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoZy50eXBlID09PSAnbWFnbmV0Jykge1xuICAgICAgICAgIGlmIChkaXN0ID4gMjggJiYgZGlzdCA8IE1BR05FVF9SQU5HRSkge1xuICAgICAgICAgICAgLy8gUHVsbHMgc3Ryb25nbHkgaW4gZnJvbnQgb2Ygb3BlbiBob3JzZXNob2UgcG9sZXMgKFx1MDBCMTg1XHUwMEIwKSwgZ2VudGx5IGFsbCBhcm91bmQgd2l0aGluIDExNXB4XG4gICAgICAgICAgICBjb25zdCBkb3QgPSAoZHggLyBkaXN0KSAqIGRpclggKyAoZHkgLyBkaXN0KSAqIGRpclk7XG4gICAgICAgICAgICBpZiAoZG90ID4gMC4wNSB8fCBkaXN0IDwgMTE1KSB7XG4gICAgICAgICAgICAgIGNvbnN0IGZhbGxvZmYgPSAwLjQ1ICsgMC41NSAqICgxIC0gZGlzdCAvIE1BR05FVF9SQU5HRSk7XG4gICAgICAgICAgICAgIGNvbnN0IGNvbmVCb29zdCA9IGRvdCA+IDAuMDUgPyAxLjAgOiAwLjYyO1xuICAgICAgICAgICAgICBjb25zdCBtYWcgPSBNQUdORVRfRk9SQ0UgKiBmYWxsb2ZmICogY29uZUJvb3N0O1xuICAgICAgICAgICAgICBjb25zdCBwdWxsWCA9ICgtZHggLyBkaXN0KSAqIG1hZztcbiAgICAgICAgICAgICAgY29uc3QgcHVsbFkgPSAoLWR5IC8gZGlzdCkgKiBtYWc7XG4gICAgICAgICAgICAgIGZ4ICs9IHB1bGxYO1xuICAgICAgICAgICAgICBmeSArPSBwdWxsWTtcbiAgICAgICAgICAgICAgY3JhdGUuZm9yY2VzLnB1c2goeyBraW5kOiAncHVsbCcsIGZ4OiBwdWxsWCwgZnk6IHB1bGxZIH0pO1xuICAgICAgICAgICAgICB0aGlzLmVtaXQoJ21hZ25ldCcsIGcueCwgZy55KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoZy50eXBlID09PSAnc3ByaW5nJykge1xuICAgICAgICAgIC8vIFNwcmluZyBmaXJlcyB3aGVuIGNyYXRlIGlzIGdyb3VuZGVkIGFuZCB3aXRoaW4gdHJpZ2dlciB6b25lIChuZWFyIGJhc2Ugb3Igc3RyaWtlcilcbiAgICAgICAgICBpZiAoY3JhdGUueiA8IDE4ICYmIGcuY29vbGRvd24gPD0gMCAmJiBkaXN0IDwgQ1JBVEVfUkFESVVTICsgNDIpIHtcbiAgICAgICAgICAgIGNvbnN0IGRvdCA9IGRpc3QgPiAxID8gKGR4IC8gZGlzdCkgKiBkaXJYICsgKGR5IC8gZGlzdCkgKiBkaXJZIDogMTtcbiAgICAgICAgICAgIC8vIFRyaWdnZXIgaWYgY3JhdGUgaXMgaW4gZnJvbnQvYmVzaWRlIHRoZSBzcHJpbmcgb3Igb3ZlcmxhcHBpbmcgaXRzIGJ1bXBlclxuICAgICAgICAgICAgaWYgKGRvdCA+IC0wLjM1IHx8IGRpc3QgPCBDUkFURV9SQURJVVMgKyAyNikge1xuICAgICAgICAgICAgICAvLyBQcmVzZXJ2ZSBwZXJwZW5kaWN1bGFyIHNwZWVkIHNsaWdodGx5LCBsYXVuY2ggc3Ryb25nbHkgYWxvbmcgc3ByaW5nIGRpcmVjdGlvblxuICAgICAgICAgICAgICBjb25zdCBwZXJwRG90ID0gLWNyYXRlLnZ4ICogZGlyWSArIGNyYXRlLnZ5ICogZGlyWDtcbiAgICAgICAgICAgICAgY3JhdGUudnggPSBkaXJYICogU1BSSU5HX0lNUFVMU0UgKyAtZGlyWSAqIHBlcnBEb3QgKiAwLjQ1O1xuICAgICAgICAgICAgICBjcmF0ZS52eSA9IGRpclkgKiBTUFJJTkdfSU1QVUxTRSArIGRpclggKiBwZXJwRG90ICogMC40NTtcbiAgICAgICAgICAgICAgZy5jb29sZG93biA9IFNQUklOR19DT09MRE9XTjtcbiAgICAgICAgICAgICAgZy50cmlnZ2VyQW5pbSA9IDE7XG4gICAgICAgICAgICAgIGNyYXRlLmZvcmNlcy5wdXNoKHtcbiAgICAgICAgICAgICAgICBraW5kOiAncHVzaCcsXG4gICAgICAgICAgICAgICAgZng6IGRpclggKiBTUFJJTkdfSU1QVUxTRSAqIDEuMSxcbiAgICAgICAgICAgICAgICBmeTogZGlyWSAqIFNQUklOR19JTVBVTFNFICogMS4xLFxuICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgICAgdGhpcy5lbWl0KCdzcHJpbmcnLCBnLngsIGcueSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGcudHlwZSA9PT0gJ3JhbXAnKSB7XG4gICAgICAgICAgLy8gQW5nbGVkIHdvb2RlbiBkZWZsZWN0b3IgYmFyIG9yaWVudGVkIGFsb25nIGFuZ2xlXG4gICAgICAgICAgaWYgKGNyYXRlLnogPCAxOCkge1xuICAgICAgICAgICAgY29uc3QgbG9jYWxYID0gZHggKiBkaXJYICsgZHkgKiBkaXJZO1xuICAgICAgICAgICAgY29uc3QgbG9jYWxZID0gLWR4ICogZGlyWSArIGR5ICogZGlyWDtcbiAgICAgICAgICAgIGNvbnN0IGhhbGZMZW4gPSA0NjtcbiAgICAgICAgICAgIGNvbnN0IGhhbGZUaGljayA9IDE1O1xuICAgICAgICAgICAgY29uc3QgY2xvc2VzdFggPSBNYXRoLm1heCgtaGFsZkxlbiwgTWF0aC5taW4oaGFsZkxlbiwgbG9jYWxYKSk7XG4gICAgICAgICAgICBjb25zdCBjbG9zZXN0WSA9IE1hdGgubWF4KC1oYWxmVGhpY2ssIE1hdGgubWluKGhhbGZUaGljaywgbG9jYWxZKSk7XG4gICAgICAgICAgICBjb25zdCBkaWZmWCA9IGxvY2FsWCAtIGNsb3Nlc3RYO1xuICAgICAgICAgICAgY29uc3QgZGlmZlkgPSBsb2NhbFkgLSBjbG9zZXN0WTtcbiAgICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGRpZmZYLCBkaWZmWSk7XG4gICAgICAgICAgICBpZiAoZCA8IENSQVRFX1JBRElVUyAmJiBkID4gMC4wMDAxKSB7XG4gICAgICAgICAgICAgIC8vIE5vcm1hbCBpbiBsb2NhbCBzcGFjZVxuICAgICAgICAgICAgICBjb25zdCBuTG9jYWxYID0gZGlmZlggLyBkO1xuICAgICAgICAgICAgICBjb25zdCBuTG9jYWxZID0gZGlmZlkgLyBkO1xuICAgICAgICAgICAgICAvLyBSb3RhdGUgbm9ybWFsIGJhY2sgdG8gd29ybGQgc3BhY2VcbiAgICAgICAgICAgICAgY29uc3QgbnggPSBuTG9jYWxYICogZGlyWCAtIG5Mb2NhbFkgKiBkaXJZO1xuICAgICAgICAgICAgICBjb25zdCBueSA9IG5Mb2NhbFggKiBkaXJZICsgbkxvY2FsWSAqIGRpclg7XG5cbiAgICAgICAgICAgICAgLy8gUHVzaCBjcmF0ZSBvdXQgb2YgcGVuZXRyYXRpb25cbiAgICAgICAgICAgICAgY29uc3QgcGVuID0gQ1JBVEVfUkFESVVTIC0gZDtcbiAgICAgICAgICAgICAgY3JhdGUueCArPSBueCAqIHBlbjtcbiAgICAgICAgICAgICAgY3JhdGUueSArPSBueSAqIHBlbjtcblxuICAgICAgICAgICAgICAvLyBSZWZsZWN0IHZlbG9jaXR5IHdpdGggY3Jpc3AgZWxhc3RpY2l0eSArIHNsaWdodCBzbGlkZSBib29zdFxuICAgICAgICAgICAgICBjb25zdCB2biA9IGNyYXRlLnZ4ICogbnggKyBjcmF0ZS52eSAqIG55O1xuICAgICAgICAgICAgICBpZiAodm4gPCAwKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgcmVzdGl0dXRpb24gPSAwLjk0O1xuICAgICAgICAgICAgICAgIGNyYXRlLnZ4IC09ICgxICsgcmVzdGl0dXRpb24pICogdm4gKiBueDtcbiAgICAgICAgICAgICAgICBjcmF0ZS52eSAtPSAoMSArIHJlc3RpdHV0aW9uKSAqIHZuICogbnk7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3BkID0gTWF0aC5oeXBvdChjcmF0ZS52eCwgY3JhdGUudnkpO1xuICAgICAgICAgICAgICAgIGlmIChzcGQgPiAxMCAmJiBzcGQgPCAzNDApIHtcbiAgICAgICAgICAgICAgICAgIGNyYXRlLnZ4ICs9IChjcmF0ZS52eCAvIHNwZCkgKiA0MjtcbiAgICAgICAgICAgICAgICAgIGNyYXRlLnZ5ICs9IChjcmF0ZS52eSAvIHNwZCkgKiA0MjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZy50cmlnZ2VyQW5pbSA9IDAuODU7XG4gICAgICAgICAgICAgICAgdGhpcy5lbWl0KCdyYW1wJywgZy54LCBnLnkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGcudHlwZSA9PT0gJ3Nsb3BlJykge1xuICAgICAgICAgIC8vIFN0dXJkeSBMYXVuY2ggU2xvcGU6IGxhdW5jaGVzIG1vdmluZyBncm91bmRlZCBjcmF0ZXMgaW50byBhIDNEIGFyYyBvdmVyIG9ic3RhY2xlcyFcbiAgICAgICAgICBpZiAoY3JhdGUueiA8PSA0ICYmIGNyYXRlLnZ6IDw9IDApIHtcbiAgICAgICAgICAgIGNvbnN0IGxvY2FsWCA9IGR4ICogZGlyWCArIGR5ICogZGlyWTtcbiAgICAgICAgICAgIGNvbnN0IGxvY2FsWSA9IC1keCAqIGRpclkgKyBkeSAqIGRpclg7XG4gICAgICAgICAgICBpZiAoTWF0aC5hYnMobG9jYWxYKSA8IDM4ICYmIE1hdGguYWJzKGxvY2FsWSkgPCAzMikge1xuICAgICAgICAgICAgICBjb25zdCB2QWxvbmcgPSBjcmF0ZS52eCAqIGRpclggKyBjcmF0ZS52eSAqIGRpclk7XG4gICAgICAgICAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdChjcmF0ZS52eCwgY3JhdGUudnkpO1xuICAgICAgICAgICAgICBpZiAodkFsb25nID4gMzUgfHwgc3BlZWQgPiA1NSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGxhdW5jaFNwZWVkID0gTWF0aC5tYXgoMzMwLCBNYXRoLm1pbig0ODAsIHNwZWVkICsgTEFVTkNIX0JPT1NUKSk7XG4gICAgICAgICAgICAgICAgY3JhdGUudnggPSBkaXJYICogbGF1bmNoU3BlZWQ7XG4gICAgICAgICAgICAgICAgY3JhdGUudnkgPSBkaXJZICogbGF1bmNoU3BlZWQ7XG4gICAgICAgICAgICAgICAgY3JhdGUudnogPSBMQVVOQ0hfVlo7XG4gICAgICAgICAgICAgICAgY3JhdGUueiA9IDU7XG4gICAgICAgICAgICAgICAgZy50cmlnZ2VyQW5pbSA9IDE7XG4gICAgICAgICAgICAgICAgY3JhdGUuZm9yY2VzLnB1c2goe1xuICAgICAgICAgICAgICAgICAga2luZDogJ2xhdW5jaCcsXG4gICAgICAgICAgICAgICAgICBmeDogZGlyWCAqIDQyMCxcbiAgICAgICAgICAgICAgICAgIGZ5OiBkaXJZICogNDIwLFxuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgICAgIHRoaXMuZW1pdCgnbGF1bmNoJywgZy54LCBnLnkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlY29yZCBuZXQgZm9yY2UgZm9yIHZpc3VhbGl6YXRpb25cbiAgICAgIGNyYXRlLm5ldEZ4ID0gZng7XG4gICAgICBjcmF0ZS5uZXRGeSA9IGZ5O1xuXG4gICAgICAvLyBJbnRlZ3JhdGUgdmVsb2NpdHlcbiAgICAgIGNyYXRlLnZ4ICs9IGZ4ICogZHQ7XG4gICAgICBjcmF0ZS52eSArPSBmeSAqIGR0O1xuXG4gICAgICAvLyBBcHBseSB3b29kIGZsb29yIGZyaWN0aW9uIG9yIGdlbnRsZSBhaXIgZHJhZ1xuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLmh5cG90KGNyYXRlLnZ4LCBjcmF0ZS52eSk7XG4gICAgICBpZiAoc3BlZWQgPiAwLjAxKSB7XG4gICAgICAgIGNvbnN0IGRyYWcgPSBjcmF0ZS56ID4gMiA/IEFJUl9EUkFHIDogRkxPT1JfRlJJQ1RJT047XG4gICAgICAgIGNvbnN0IGRyb3AgPSBkcmFnICogZHQ7XG4gICAgICAgIGNvbnN0IG5ld1NwZWVkID0gTWF0aC5tYXgoMCwgc3BlZWQgLSBkcm9wKTtcbiAgICAgICAgY29uc3Qgc2NhbGUgPSBuZXdTcGVlZCAvIHNwZWVkO1xuICAgICAgICBjcmF0ZS52eCAqPSBzY2FsZTtcbiAgICAgICAgY3JhdGUudnkgKj0gc2NhbGU7XG4gICAgICB9XG5cbiAgICAgIC8vIENsYW1wIG1heCBzcGVlZCBmb3IgcmVhZGFibGUgcGh5c2ljc1xuICAgICAgY29uc3QgY3VyU3BlZWQgPSBNYXRoLmh5cG90KGNyYXRlLnZ4LCBjcmF0ZS52eSk7XG4gICAgICBpZiAoY3VyU3BlZWQgPiA1NjApIHtcbiAgICAgICAgY3JhdGUudnggPSAoY3JhdGUudnggLyBjdXJTcGVlZCkgKiA1NjA7XG4gICAgICAgIGNyYXRlLnZ5ID0gKGNyYXRlLnZ5IC8gY3VyU3BlZWQpICogNTYwO1xuICAgICAgfVxuXG4gICAgICAvLyBJbnRlZ3JhdGUgcG9zaXRpb25cbiAgICAgIGNyYXRlLnggKz0gY3JhdGUudnggKiBkdDtcbiAgICAgIGNyYXRlLnkgKz0gY3JhdGUudnkgKiBkdDtcblxuICAgICAgLy8gVmVydGljYWwgYXJjIHBoeXNpY3MgKHopXG4gICAgICBpZiAoY3JhdGUueiA+IDAgfHwgY3JhdGUudnogPiAwKSB7XG4gICAgICAgIGNyYXRlLnZ6IC09IEdSQVZJVFlfWiAqIGR0O1xuICAgICAgICBjcmF0ZS56ICs9IGNyYXRlLnZ6ICogZHQ7XG4gICAgICAgIGlmIChjcmF0ZS56IDw9IDApIHtcbiAgICAgICAgICBjcmF0ZS56ID0gMDtcbiAgICAgICAgICBjcmF0ZS52eiA9IDA7XG4gICAgICAgICAgdGhpcy5lbWl0KCd3YWxsJywgY3JhdGUueCwgY3JhdGUueSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGNyYXRlIHdvYmJsZS9yb3RhdGlvbiB3aGVuIHNsaWRpbmdcbiAgICAgIGlmIChjdXJTcGVlZCA+IDIwKSB7XG4gICAgICAgIGNyYXRlLnJvdGF0aW9uICs9IChjcmF0ZS52eCAqIDAuMDAwNTUpICogZHQgKiA2MDtcbiAgICAgICAgY3JhdGUucm90YXRpb24gPSBNYXRoLm1heCgtMC4yMiwgTWF0aC5taW4oMC4yMiwgY3JhdGUucm90YXRpb24pKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNyYXRlLnJvdGF0aW9uICo9IDAuOTtcbiAgICAgIH1cblxuICAgICAgLy8gV2FsbCBib3VuY2UgaW5zaWRlIHdvb2RlbiB3b3Jrc2hvcCBmcmFtZVxuICAgICAgY29uc3QgbWluWCA9IFdBTExfTUFSR0lOICsgQ1JBVEVfUkFESVVTO1xuICAgICAgY29uc3QgbWF4WCA9IEJPQVJEX1cgLSBXQUxMX01BUkdJTiAtIENSQVRFX1JBRElVUztcbiAgICAgIGNvbnN0IG1pblkgPSBXQUxMX01BUkdJTiArIENSQVRFX1JBRElVUztcbiAgICAgIGNvbnN0IG1heFkgPSBCT0FSRF9IIC0gV0FMTF9NQVJHSU4gLSBDUkFURV9SQURJVVM7XG5cbiAgICAgIGlmIChjcmF0ZS54IDwgbWluWCkge1xuICAgICAgICBjcmF0ZS54ID0gbWluWDtcbiAgICAgICAgY3JhdGUudnggPSBNYXRoLmFicyhjcmF0ZS52eCkgKiAwLjcyO1xuICAgICAgICB0aGlzLmVtaXQoJ3dhbGwnLCBjcmF0ZS54LCBjcmF0ZS55KTtcbiAgICAgIH0gZWxzZSBpZiAoY3JhdGUueCA+IG1heFgpIHtcbiAgICAgICAgY3JhdGUueCA9IG1heFg7XG4gICAgICAgIGNyYXRlLnZ4ID0gLU1hdGguYWJzKGNyYXRlLnZ4KSAqIDAuNzI7XG4gICAgICAgIHRoaXMuZW1pdCgnd2FsbCcsIGNyYXRlLngsIGNyYXRlLnkpO1xuICAgICAgfVxuICAgICAgaWYgKGNyYXRlLnkgPCBtaW5ZKSB7XG4gICAgICAgIGNyYXRlLnkgPSBtaW5ZO1xuICAgICAgICBjcmF0ZS52eSA9IE1hdGguYWJzKGNyYXRlLnZ5KSAqIDAuNzI7XG4gICAgICAgIHRoaXMuZW1pdCgnd2FsbCcsIGNyYXRlLngsIGNyYXRlLnkpO1xuICAgICAgfSBlbHNlIGlmIChjcmF0ZS55ID4gbWF4WSkge1xuICAgICAgICBjcmF0ZS55ID0gbWF4WTtcbiAgICAgICAgY3JhdGUudnkgPSAtTWF0aC5hYnMoY3JhdGUudnkpICogMC43MjtcbiAgICAgICAgdGhpcy5lbWl0KCd3YWxsJywgY3JhdGUueCwgY3JhdGUueSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNwaW5uaW5nIGNvZyBjb2xsaXNpb24gKG9ubHkgaWYgZ3JvdW5kZWQgLyBsb3cpXG4gICAgICBpZiAoY3JhdGUueiA8IDI0KSB7XG4gICAgICAgIGZvciAoY29uc3QgY29nIG9mIHRoaXMuY29ncykge1xuICAgICAgICAgIGNvbnN0IGR4ID0gY3JhdGUueCAtIGNvZy54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gY3JhdGUueSAtIGNvZy55O1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgICAgY29uc3QgbWluRGlzdCA9IENSQVRFX1JBRElVUyArIGNvZy5yYWRpdXM7XG4gICAgICAgICAgaWYgKGQgPCBtaW5EaXN0ICYmIGQgPiAwLjAwMSkge1xuICAgICAgICAgICAgY29uc3QgbnggPSBkeCAvIGQ7XG4gICAgICAgICAgICBjb25zdCBueSA9IGR5IC8gZDtcbiAgICAgICAgICAgIGNyYXRlLnggPSBjb2cueCArIG54ICogbWluRGlzdDtcbiAgICAgICAgICAgIGNyYXRlLnkgPSBjb2cueSArIG55ICogbWluRGlzdDtcbiAgICAgICAgICAgIC8vIEJvdW5jZSArIHRhbmdlbnRpYWwgY29nIHNwaW4ga2lja1xuICAgICAgICAgICAgY29uc3QgdHggPSAtbnk7XG4gICAgICAgICAgICBjb25zdCB0eSA9IG54O1xuICAgICAgICAgICAgY29uc3Qgdm4gPSBjcmF0ZS52eCAqIG54ICsgY3JhdGUudnkgKiBueTtcbiAgICAgICAgICAgIGlmICh2biA8IDApIHtcbiAgICAgICAgICAgICAgY3JhdGUudnggLT0gMS43NSAqIHZuICogbng7XG4gICAgICAgICAgICAgIGNyYXRlLnZ5IC09IDEuNzUgKiB2biAqIG55O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY3JhdGUudnggKz0gbnggKiA5NSArIHR4ICogNzU7XG4gICAgICAgICAgICBjcmF0ZS52eSArPSBueSAqIDk1ICsgdHkgKiA3NTtcbiAgICAgICAgICAgIHRoaXMuZW1pdCgnY29nJywgY29nLngsIGNvZy55KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRG9taW5vIGNvbGxpc2lvbiAob25seSBpZiBncm91bmRlZCAvIGxvdyEpXG4gICAgICBpZiAoY3JhdGUueiA8IDIyKSB7XG4gICAgICAgIGZvciAoY29uc3QgZG9tIG9mIHRoaXMuZG9taW5vZXMpIHtcbiAgICAgICAgICBpZiAoZG9tLnRvcHBsZWQpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IGR4ID0gZG9tLnggLSBjcmF0ZS54O1xuICAgICAgICAgIGNvbnN0IGR5ID0gZG9tLnkgLSBjcmF0ZS55O1xuICAgICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgICAgaWYgKGQgPCBDUkFURV9SQURJVVMgKyBET01JTk9fUkFESVVTKSB7XG4gICAgICAgICAgICBjb25zdCBueCA9IGQgPiAwLjAxID8gZHggLyBkIDogMTtcbiAgICAgICAgICAgIGNvbnN0IG55ID0gZCA+IDAuMDEgPyBkeSAvIGQgOiAwO1xuICAgICAgICAgICAgdGhpcy50b3BwbGVEb21pbm8oZG9tLCBueCAqIDE3MCArIGNyYXRlLnZ4ICogMC4zNSwgbnkgKiAxNzAgKyBjcmF0ZS52eSAqIDAuMzUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEZWxpdmVyeSBwYWQgY3VzaGlvbiAmIHNldHRsZSBkZXRlY3Rpb25cbiAgICAgIGlmIChjcmF0ZS56IDwgOCkge1xuICAgICAgICBmb3IgKGNvbnN0IHBhZCBvZiB0aGlzLmxldmVsLnBhZHMpIHtcbiAgICAgICAgICAvLyBFbnN1cmUgcGFkIGlzbid0IGFscmVhZHkgY2xhaW1lZCBieSBhbm90aGVyIGNyYXRlXG4gICAgICAgICAgY29uc3QgY2xhaW1lZCA9IHRoaXMuY3JhdGVzLnNvbWUoXG4gICAgICAgICAgICAob3RoZXIpID0+IG90aGVyLmlkICE9PSBjcmF0ZS5pZCAmJiBvdGhlci5zZXR0bGVkUGFkSWQgPT09IHBhZC5pZFxuICAgICAgICAgICk7XG4gICAgICAgICAgaWYgKGNsYWltZWQpIGNvbnRpbnVlO1xuXG4gICAgICAgICAgY29uc3QgZHggPSBwYWQueCAtIGNyYXRlLng7XG4gICAgICAgICAgY29uc3QgZHkgPSBwYWQueSAtIGNyYXRlLnk7XG4gICAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgICBpZiAoZCA8IFBBRF9SQURJVVMgKyAyMCkge1xuICAgICAgICAgICAgLy8gU29mdCBmZWx0IGN1c2hpb24gc2xvd3MgYW5kIGd1aWRlcyB0aGUgY3JhdGUgY2xlYW5seSBvbnRvIHRoZSBzdGFyIHBhZFxuICAgICAgICAgICAgY3JhdGUudnggKj0gTWF0aC5wb3coMC4wNiwgZHQpO1xuICAgICAgICAgICAgY3JhdGUudnkgKj0gTWF0aC5wb3coMC4wNiwgZHQpO1xuICAgICAgICAgICAgY3JhdGUudnggKz0gZHggKiA0LjUgKiBkdDtcbiAgICAgICAgICAgIGNyYXRlLnZ5ICs9IGR5ICogNC41ICogZHQ7XG5cbiAgICAgICAgICAgIGNvbnN0IHNwZCA9IE1hdGguaHlwb3QoY3JhdGUudngsIGNyYXRlLnZ5KTtcbiAgICAgICAgICAgIGlmIChkIDwgUEFEX1JBRElVUyArIDQgJiYgc3BkIDwgMjQwKSB7XG4gICAgICAgICAgICAgIGNyYXRlLnNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICBjcmF0ZS5zZXR0bGVkUGFkSWQgPSBwYWQuaWQ7XG4gICAgICAgICAgICAgIGNyYXRlLnZ4ID0gMDtcbiAgICAgICAgICAgICAgY3JhdGUudnkgPSAwO1xuICAgICAgICAgICAgICBjcmF0ZS5yb3RhdGlvbiA9IDA7XG4gICAgICAgICAgICAgIHRoaXMuZW1pdCgnc2V0dGxlJywgcGFkLngsIHBhZC55KTtcbiAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQ3JhdGUtdG8tY3JhdGUgZ2VudGxlIGVsYXN0aWMgYnVtcCAoZm9yIG11bHRpLWNyYXRlIGxldmVscylcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY3JhdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBmb3IgKGxldCBqID0gaSArIDE7IGogPCB0aGlzLmNyYXRlcy5sZW5ndGg7IGorKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5jcmF0ZXNbaV07XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmNyYXRlc1tqXTtcbiAgICAgICAgaWYgKE1hdGguYWJzKGEueiAtIGIueikgPiAyMikgY29udGludWU7XG4gICAgICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgICAgICBjb25zdCBkeSA9IGIueSAtIGEueTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgY29uc3QgbWluRGlzdCA9IENSQVRFX1JBRElVUyAqIDI7XG4gICAgICAgIGlmIChkIDwgbWluRGlzdCAmJiBkID4gMC4wMDEpIHtcbiAgICAgICAgICBjb25zdCBueCA9IGR4IC8gZDtcbiAgICAgICAgICBjb25zdCBueSA9IGR5IC8gZDtcbiAgICAgICAgICBjb25zdCBvdmVybGFwID0gKG1pbkRpc3QgLSBkKSAqIDAuNTtcbiAgICAgICAgICBpZiAoIWEuc2V0dGxlZCkge1xuICAgICAgICAgICAgYS54IC09IG54ICogb3ZlcmxhcDtcbiAgICAgICAgICAgIGEueSAtPSBueSAqIG92ZXJsYXA7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICghYi5zZXR0bGVkKSB7XG4gICAgICAgICAgICBiLnggKz0gbnggKiBvdmVybGFwO1xuICAgICAgICAgICAgYi55ICs9IG55ICogb3ZlcmxhcDtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgcnZ4ID0gYi52eCAtIGEudng7XG4gICAgICAgICAgY29uc3QgcnZ5ID0gYi52eSAtIGEudnk7XG4gICAgICAgICAgY29uc3Qgdm4gPSBydnggKiBueCArIHJ2eSAqIG55O1xuICAgICAgICAgIGlmICh2biA8IDApIHtcbiAgICAgICAgICAgIGNvbnN0IGltcCA9IC0wLjg1ICogdm47XG4gICAgICAgICAgICBpZiAoIWEuc2V0dGxlZCkge1xuICAgICAgICAgICAgICBhLnZ4IC09IGltcCAqIG54O1xuICAgICAgICAgICAgICBhLnZ5IC09IGltcCAqIG55O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKCFiLnNldHRsZWQpIHtcbiAgICAgICAgICAgICAgYi52eCArPSBpbXAgKiBueDtcbiAgICAgICAgICAgICAgYi52eSArPSBpbXAgKiBueTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMuZW1pdCgnd2FsbCcsIChhLnggKyBiLngpICogMC41LCAoYS55ICsgYi55KSAqIDAuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gU3RlcCB0b3BwbGVkIGRvbWlubyBzY2F0dGVyICYgY2FzY2FkaW5nIGNoYWluIHJlYWN0aW9uXG4gICAgZm9yIChjb25zdCBkb20gb2YgdGhpcy5kb21pbm9lcykge1xuICAgICAgaWYgKCFkb20udG9wcGxlZCkgY29udGludWU7XG4gICAgICBkb20udG9wcGxlVGltZSArPSBkdDtcbiAgICAgIGRvbS54ICs9IGRvbS52eCAqIGR0O1xuICAgICAgZG9tLnkgKz0gZG9tLnZ5ICogZHQ7XG4gICAgICBkb20udnggKj0gTWF0aC5wb3coMC4wOCwgZHQpO1xuICAgICAgZG9tLnZ5ICo9IE1hdGgucG93KDAuMDgsIGR0KTtcbiAgICAgIGRvbS5hbmdsZSArPSBkb20udkFuZ2xlICogZHQ7XG4gICAgICBkb20udkFuZ2xlICo9IE1hdGgucG93KDAuMTIsIGR0KTtcblxuICAgICAgLy8gQ2FzY2FkZSB0byBhZGphY2VudCB1cHJpZ2h0IGRvbWlub2VzIGR1cmluZyBlYXJseSB0dW1ibGVcbiAgICAgIGlmIChkb20udG9wcGxlVGltZSA+IDAuMDUgJiYgZG9tLnRvcHBsZVRpbWUgPCAwLjM1KSB7XG4gICAgICAgIGZvciAoY29uc3Qgb3RoZXIgb2YgdGhpcy5kb21pbm9lcykge1xuICAgICAgICAgIGlmIChvdGhlci50b3BwbGVkKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBkeCA9IG90aGVyLnggLSBkb20ueDtcbiAgICAgICAgICBjb25zdCBkeSA9IG90aGVyLnkgLSBkb20ueTtcbiAgICAgICAgICBjb25zdCBkID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgICAgIGlmIChkIDwgNTgpIHtcbiAgICAgICAgICAgIGNvbnN0IG54ID0gZCA+IDAuMDEgPyBkeCAvIGQgOiAwO1xuICAgICAgICAgICAgY29uc3QgbnkgPSBkID4gMC4wMSA/IGR5IC8gZCA6IDE7XG4gICAgICAgICAgICB0aGlzLnRvcHBsZURvbWlubyhvdGhlciwgbnggKiAxMzAsIG55ICogMTMwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDaGVjayB3aW4gY29uZGl0aW9uIChhbGwgY3JhdGVzIHNldHRsZWQgJiB6ZXJvIGRvbWlub2VzIHRvcHBsZWQpXG4gICAgaWYgKCF0aGlzLndvbiAmJiAhdGhpcy5mYWlsZWQpIHtcbiAgICAgIGNvbnN0IGFsbFNldHRsZWQgPVxuICAgICAgICB0aGlzLmNyYXRlcy5sZW5ndGggPiAwICYmIHRoaXMuY3JhdGVzLmV2ZXJ5KChjKSA9PiBjLnNldHRsZWQpO1xuICAgICAgaWYgKGFsbFNldHRsZWQgJiYgdGhpcy5kb21pbm9lc1RvcHBsZWRDb3VudCA9PT0gMCkge1xuICAgICAgICB0aGlzLndvbiA9IHRydWU7XG4gICAgICAgIHRoaXMuZW1pdCgnd2luJywgQk9BUkRfVyAqIDAuNSwgQk9BUkRfSCAqIDAuNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b3BwbGVEb21pbm8oZG9tOiBEb21pbm9TdGF0ZSwgdng6IG51bWJlciwgdnk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChkb20udG9wcGxlZCkgcmV0dXJuO1xuICAgIGRvbS50b3BwbGVkID0gdHJ1ZTtcbiAgICBkb20udG9wcGxlVGltZSA9IDA7XG4gICAgZG9tLnZ4ID0gdnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NTtcbiAgICBkb20udnkgPSB2eSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ1O1xuICAgIGRvbS52QW5nbGUgPSAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMSkgKiAoNC41ICsgTWF0aC5yYW5kb20oKSAqIDQuMCk7XG4gICAgdGhpcy5kb21pbm9lc1RvcHBsZWRDb3VudCsrO1xuICAgIHRoaXMuZmFpbGVkID0gdHJ1ZTtcbiAgICB0aGlzLmVtaXQoJ2RvbWlubycsIGRvbS54LCBkb20ueSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRW5CLE1BQU0sV0FBVztBQUVWLE1BQU0sZUFBeUI7QUFBQSxJQUNwQyxlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUEsSUFDZixpQkFBaUIsQ0FBQztBQUFBLElBQ2xCLGVBQWU7QUFBQSxJQUNmLE9BQU87QUFBQSxFQUNUO0FBRUEsTUFBTSxjQUFjLG9CQUFJLElBQW9CO0FBRTVDLFdBQVMsaUJBQWlCLEtBQXNCO0FBQzlDLFFBQUk7QUFDRixZQUFNLE1BQU0sT0FBTyxhQUFhLFFBQVEsR0FBRztBQUMzQyxhQUFPLE1BQU0sS0FBSyxNQUFNLEdBQUcsSUFBSTtBQUFBLElBQ2pDLFFBQVE7QUFDTixZQUFNLE1BQU0sWUFBWSxJQUFJLEdBQUc7QUFDL0IsYUFBTyxNQUFNLEtBQUssTUFBTSxHQUFHLElBQUk7QUFBQSxJQUNqQztBQUFBLEVBQ0Y7QUFFQSxXQUFTLGlCQUFpQixLQUFhLE9BQXNCO0FBQzNELFVBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxnQkFBWSxJQUFJLEtBQUssVUFBVTtBQUMvQixRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsS0FBSyxVQUFVO0FBQUEsSUFDN0MsUUFBUTtBQUFBLElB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QUFBLElBQ2pFO0FBQUEsSUFDQSxRQUFRLE1BQU07QUFDWixpQkFBVyxNQUFNLFVBQVUsS0FBSyxFQUFFLFFBQVEsQ0FBQyxNQUFNO0FBQy9DLFlBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sT0FBTztBQUFBLE1BQ3pDLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUVBLFNBQU8sT0FBTztBQUVkLE1BQU0sU0FBdUM7QUFBQSxJQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxJQUNiLFFBQVE7QUFBQSxJQUNSLE9BQU8sT0FBTyxjQUFjO0FBQUEsSUFDNUIsUUFBUSxPQUFPLGVBQWU7QUFBQSxJQUM5QixpQkFBaUI7QUFBQSxJQUNqQixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDekIsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxpQkFBaUI7QUFBQSxJQUNuQjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxhQUFhO0FBQUEsRUFDOUM7QUFFQSxNQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUd6QyxhQUFXLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDcEMsVUFBTSxTQUFTLFdBQVc7QUFDMUIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJzcGVlZCIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
