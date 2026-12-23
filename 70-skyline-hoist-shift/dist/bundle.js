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

  // ../tmp/pf-build-phaser-shim-6xidfg/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6xidfg/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "skyline_hoist_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestShift: 1,
    credits: 0,
    bestScore: 0,
    muted: false,
    upgrades: {
      wattage: 0,
      cooling: 0,
      trolley: 0
    }
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const upRaw = obj.upgrades && typeof obj.upgrades === "object" ? obj.upgrades : {};
    const clampLvl = (v) => Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(Number(v)))) : 0;
    return {
      schemaVersion: 1,
      highestShift: Number.isFinite(obj.highestShift) ? Math.max(1, Math.min(5, Math.floor(Number(obj.highestShift)))) : 1,
      credits: Number.isFinite(obj.credits) ? Math.max(0, Math.floor(Number(obj.credits))) : 0,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(Number(obj.bestScore))) : 0,
      muted: Boolean(obj.muted),
      upgrades: {
        wattage: clampLvl(upRaw.wattage),
        cooling: clampLvl(upRaw.cooling),
        trolley: clampLvl(upRaw.trolley)
      }
    };
  }
  var cachedSave = structuredClone(DEFAULT_SAVE);
  function getCachedSave() {
    return cachedSave;
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, void 0),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        cachedSave = sanitizeSave(raw);
        return cachedSave;
      } catch {
        cachedSave = structuredClone(DEFAULT_SAVE);
        return cachedSave;
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      cachedSave = rawStr ? sanitizeSave(JSON.parse(rawStr)) : structuredClone(DEFAULT_SAVE);
    } catch {
      const mem = memoryFallback.get(SAVE_KEY);
      cachedSave = mem ? sanitizeSave(JSON.parse(mem)) : structuredClone(DEFAULT_SAVE);
    }
    return cachedSave;
  }
  function persistSaveData(next) {
    cachedSave = sanitizeSave(next);
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, cachedSave).catch(() => {
      });
      return;
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(cachedSave));
    } catch {
      memoryFallback.set(SAVE_KEY, JSON.stringify(cachedSave));
    }
  }
  function registerAutoSave() {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) return () => {
    };
    return storage.onAutoSave(
      () => ({ [SAVE_KEY]: cachedSave }),
      { intervalMs: 12e3 }
    );
  }

  // src/systems/AudioManager.ts
  var AudioManagerClass = class {
    soundMgr;
    bgm;
    winchLoop;
    unlocked = false;
    muted = false;
    init(scene) {
      this.soundMgr = scene.sound;
      this.muted = getCachedSave().muted;
      this.soundMgr.mute = this.muted;
    }
    unlockAndStartBgm(scene) {
      this.soundMgr = scene.sound;
      this.soundMgr.mute = this.muted;
      if (!this.unlocked) {
        this.unlocked = true;
        const webAudio = this.soundMgr;
        if (webAudio.context && webAudio.context.state === "suspended") {
          void webAudio.context.resume().catch(() => {
          });
        }
      }
      if (!this.bgm && scene.cache.audio.exists("bgm_skyline")) {
        this.bgm = scene.sound.add("bgm_skyline", { loop: true, volume: 0.28 });
      }
      if (this.bgm && !this.bgm.isPlaying) {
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
      const save = getCachedSave();
      persistSaveData({ ...save, muted: this.muted });
      return this.muted;
    }
    playSfx(scene, key, volume = 0.55, rate = 1) {
      if (this.muted || !scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    updateWinchHum(scene, active, loadRatio) {
      if (!scene.cache.audio.exists("sfx_winch_loop")) return;
      if (!this.winchLoop) {
        this.winchLoop = scene.sound.add("sfx_winch_loop", {
          loop: true,
          volume: 0
        });
      }
      if (active && !this.muted && this.unlocked) {
        if (!this.winchLoop.isPlaying) {
          try {
            this.winchLoop.play();
          } catch {
            return;
          }
        }
        const clamped = Math.max(0, Math.min(1.6, loadRatio));
        const webSound = this.winchLoop;
        if (typeof webSound.setVolume === "function") {
          webSound.setVolume(0.08 + clamped * 0.16);
        }
        if (typeof webSound.setRate === "function") {
          webSound.setRate(0.85 + clamped * 0.55);
        }
      } else if (this.winchLoop.isPlaying) {
        this.winchLoop.stop();
      }
    }
    stopWinchHum() {
      if (this.winchLoop && this.winchLoop.isPlaying) {
        this.winchLoop.stop();
      }
    }
  };
  var AudioManager = new AudioManagerClass();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    _booted = false;
    constructor() {
      super({ key: "BootScene" });
    }
    init() {
      this._booted = false;
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1775144);
      bg.setOrigin(0.5);
      const barW = Math.min(340, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 14, 2893117).setStrokeStyle(2, 16758531);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2 + 24, 2, 10, 16758531).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 14, "LOADING SKYLINE CRANE...", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffd166"
      }).setOrigin(0.5);
      this.load.on("progress", (v) => {
        barFill.width = Math.max(4, (barW - 4) * v);
      });
      this.load.on("complete", () => {
        label.setText("CALIBRATING WINCH...");
        barBg.setAlpha(0.7);
      });
      this.load.image("skyline_sunset", "assets/backgrounds/skyline_sunset.png");
      this.load.image("crane_cab", "assets/sprites/crane_cab.png");
      this.load.image("crane_hook", "assets/sprites/crane_hook.png");
      this.load.image("girder_steel", "assets/sprites/girder_steel.png");
      this.load.image("girder_rusted", "assets/sprites/girder_rusted.png");
      this.load.audio("bgm_skyline", "assets/audio/bgm_skyline.mp3");
      this.load.audio("sfx_hook", "assets/audio/sfx_hook.wav");
      this.load.audio("sfx_place", "assets/audio/sfx_place.wav");
      this.load.audio("sfx_breaker_trip", "assets/audio/sfx_breaker_trip.wav");
      this.load.audio("sfx_brake_slam", "assets/audio/sfx_brake_slam.wav");
      this.load.audio("sfx_crash", "assets/audio/sfx_crash.wav");
      this.load.audio("sfx_switch", "assets/audio/sfx_switch.wav");
      this.load.audio("sfx_shift_clear", "assets/audio/sfx_shift_clear.wav");
      this.load.audio("sfx_rust_creak", "assets/audio/sfx_rust_creak.wav");
      this.load.audio("sfx_winch_loop", "assets/audio/sfx_winch_loop.wav");
    }
    create() {
      if (this._booted) return;
      this._booted = true;
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]) : Promise.resolve();
      void Promise.all([fontsReady, loadSaveData()]).then(() => {
        AudioManager.init(this);
        this.scene.start("TitleScene");
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/shifts.ts
  var GRAVITY = 9.8;
  var MOTOR_GEARS = {
    eco: {
      id: "eco",
      keyNum: 1,
      label: "ECO",
      baseRatedKw: 10,
      hoistSpeedMps: 2,
      efficiencyMult: 1.25,
      ambientHeatPerSec: 0,
      color: 3725737,
      hexColor: "#38d9a9"
    },
    std: {
      id: "std",
      keyNum: 2,
      label: "STD",
      baseRatedKw: 22,
      hoistSpeedMps: 2.7,
      efficiencyMult: 1,
      ambientHeatPerSec: 1.5,
      color: 16758531,
      hexColor: "#ffb703"
    },
    turbo: {
      id: "turbo",
      keyNum: 3,
      label: "TURBO",
      baseRatedKw: 42,
      hoistSpeedMps: 3.6,
      efficiencyMult: 0.82,
      ambientHeatPerSec: 4.5,
      color: 16734558,
      hexColor: "#ff595e"
    }
  };
  var GEAR_ORDER = ["eco", "std", "turbo"];
  var UPGRADES = [
    {
      key: "wattage",
      name: "Copper Coil Rewind",
      desc: "+20% motor wattage ceiling across all gears",
      costs: [120, 220, 360],
      maxLevel: 3
    },
    {
      key: "cooling",
      name: "Liquid Thermal Cooler",
      desc: "+35% heat dissipation & faster breaker reset",
      costs: [100, 190, 320],
      maxLevel: 3
    },
    {
      key: "trolley",
      name: "High-Speed Trolley",
      desc: "+25% horizontal trolley speed (0 J gravity work!)",
      costs: [90, 170, 290],
      maxLevel: 3
    }
  ];
  var SHIFTS = [
    {
      shiftNumber: 1,
      name: "Golden Hour Framing",
      subtitle: "Match wattage to beam mass. Horizontal carry = 0 J gravity work!",
      maxFloors: 3,
      metersPerFloor: 10,
      timeLimitSec: 95,
      parEfficiency: 80,
      girders: [
        { id: "s1-1", massKg: 450, targetFloor: 1, rusted: false, label: "Light I-Beam" },
        { id: "s1-2", massKg: 750, targetFloor: 2, rusted: false, label: "Core Girder" },
        { id: "s1-3", massKg: 950, targetFloor: 3, rusted: false, label: "Heavy Truss" }
      ]
    },
    {
      shiftNumber: 2,
      name: "Mid-Rise Rush",
      subtitle: "Watch for rusted steel \u2014 its effective mass surges mid-lift!",
      maxFloors: 4,
      metersPerFloor: 10,
      timeLimitSec: 115,
      parEfficiency: 80,
      girders: [
        { id: "s2-1", massKg: 500, targetFloor: 2, rusted: false, label: "Floor Beam" },
        { id: "s2-2", massKg: 820, targetFloor: 3, rusted: true, label: "Rusted Girder" },
        { id: "s2-3", massKg: 1100, targetFloor: 4, rusted: false, label: "Heavy Spine" },
        { id: "s2-4", massKg: 420, targetFloor: 1, rusted: false, label: "Cross Brace" }
      ]
    },
    {
      shiftNumber: 3,
      name: "Salvage Steel",
      subtitle: "High floors multiply Work (W = mgh). Keep E-Brake [E] ready!",
      maxFloors: 5,
      metersPerFloor: 10,
      timeLimitSec: 130,
      parEfficiency: 78,
      girders: [
        { id: "s3-1", massKg: 780, targetFloor: 3, rusted: false, label: "Std Girder" },
        { id: "s3-2", massKg: 1050, targetFloor: 4, rusted: true, label: "Rusted Beam" },
        { id: "s3-3", massKg: 480, targetFloor: 2, rusted: false, label: "Light Rib" },
        { id: "s3-4", massKg: 1200, targetFloor: 5, rusted: true, label: "Rusted Spine" }
      ]
    },
    {
      shiftNumber: 4,
      name: "Skyline Spire",
      subtitle: "Tight sunset margins! Upgrade coils & coolers between shifts.",
      maxFloors: 5,
      metersPerFloor: 12,
      timeLimitSec: 135,
      parEfficiency: 78,
      girders: [
        { id: "s4-1", massKg: 850, targetFloor: 3, rusted: true, label: "Rusted Core" },
        { id: "s4-2", massKg: 1250, targetFloor: 4, rusted: false, label: "Box Girder" },
        { id: "s4-3", massKg: 1150, targetFloor: 5, rusted: true, label: "Rusted Crown" },
        { id: "s4-4", massKg: 750, targetFloor: 2, rusted: false, label: "Deck Beam" },
        { id: "s4-5", massKg: 1300, targetFloor: 5, rusted: false, label: "Spire Cap" }
      ]
    },
    {
      shiftNumber: 5,
      name: "Sunset Finale",
      subtitle: "Maximum height & heavy rusted steel before nightfall!",
      maxFloors: 6,
      metersPerFloor: 10,
      timeLimitSec: 145,
      parEfficiency: 75,
      girders: [
        { id: "s5-1", massKg: 900, targetFloor: 3, rusted: true, label: "Rusted Truss" },
        { id: "s5-2", massKg: 1350, targetFloor: 5, rusted: false, label: "Mega Girder" },
        { id: "s5-3", massKg: 1100, targetFloor: 4, rusted: true, label: "Rusted Spine" },
        { id: "s5-4", massKg: 1450, targetFloor: 6, rusted: true, label: "Rusted Crown" },
        { id: "s5-5", massKg: 800, targetFloor: 2, rusted: false, label: "Brace Beam" }
      ]
    }
  ];
  function getShiftConfig(shiftNum) {
    const idx = Math.max(0, Math.min(SHIFTS.length - 1, shiftNum - 1));
    return SHIFTS[idx];
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    _starting = false;
    selectedShift = 1;
    uiRoot;
    swayGroup;
    swayTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init(data) {
      this._starting = false;
      const save = getCachedSave();
      this.selectedShift = data?.shiftNumber ? Math.max(1, Math.min(SHIFTS.length, data.shiftNumber)) : Math.max(1, Math.min(SHIFTS.length, save.highestShift));
    }
    create() {
      AudioManager.init(this);
      AudioManager.stopWinchHum();
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.shift = this.selectedShift;
      }
      this.buildScene();
      this.resizeHandler = () => {
        if (!this.scene.isActive("TitleScene")) return;
        this.buildScene();
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.keyboard?.on("keydown-ENTER", () => this.launchSelectedShift());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchSelectedShift());
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    buildScene() {
      this.children.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const isCompact = w < 900 || h < 480;
      const bg = this.add.image(w / 2, h / 2, "skyline_sunset");
      const bgScale = Math.max(w / bg.width, h / bg.height);
      bg.setScale(bgScale);
      const grad = this.add.graphics();
      grad.fillStyle(1314078, 0.36);
      grad.fillRect(0, 0, w, h);
      const mastX = Math.max(44, w * 0.11);
      const jibY = Math.max(46, h * 0.15);
      const craneGfx = this.add.graphics();
      this.drawLatticeMast(craneGfx, mastX, jibY, h);
      this.drawLatticeJib(craneGfx, mastX - 40, jibY, w * 0.86);
      const cab = this.add.image(mastX + 26, jibY + 46, "crane_cab");
      const cabScale = Math.min(0.28, h * 0.24 / cab.height);
      cab.setScale(cabScale);
      const trolleyX = w * 0.78;
      const cableLen = Math.max(60, h * 0.22);
      this.swayGroup = this.add.container(trolleyX, jibY + 12);
      const cable = this.add.rectangle(0, cableLen / 2, 3, cableLen, 2499382);
      const hook = this.add.image(0, cableLen, "crane_hook");
      const hookScale = Math.min(0.24, h * 0.14 / hook.height);
      hook.setScale(hookScale).setOrigin(0.5, 0.15);
      const girder = this.add.image(0, cableLen + hook.displayHeight * 0.92, "girder_steel");
      const girderScale = Math.min(0.36, w * 0.2 / girder.width);
      girder.setScale(girderScale);
      this.swayGroup.add([cable, hook, girder]);
      this.uiRoot = this.add.container(0, 0);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const plateW = Math.min(620, w - 48);
      const plateH = isCompact ? Math.min(310, h - 32) : 370;
      const plate = this.add.graphics();
      plate.fillStyle(1446436, 0.82);
      plate.fillRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
      plate.lineStyle(3, 16758531, 0.92);
      plate.strokeRoundedRect(cx - plateW / 2, cy - plateH / 2, plateW, plateH, 14);
      plate.fillStyle(16758531, 1);
      plate.fillRect(cx - plateW / 2 + 20, cy - plateH / 2, plateW - 40, 5);
      this.uiRoot.add(plate);
      const topY = cy - plateH / 2;
      const ktag = this.add.text(cx, topY + (isCompact ? 24 : 30), "HS PHYSICS  \u2022  WORK & POWER SIM", {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? "12px" : "14px",
        fontStyle: "bold",
        color: "#ffb703"
      }).setOrigin(0.5);
      const title = this.add.text(cx, topY + (isCompact ? 62 : 78), "SKYLINE HOIST SHIFT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "34px" : "48px",
        fontStyle: "bold",
        color: "#fff6e0",
        stroke: "#1b1126",
        strokeThickness: 6
      }).setOrigin(0.5);
      const formulaPlate = this.add.rectangle(cx, topY + (isCompact ? 104 : 128), Math.min(plateW - 50, 460), isCompact ? 30 : 34, 2498363, 0.95).setStrokeStyle(1.5, 3725737, 0.7);
      const formulaText = this.add.text(cx, topY + (isCompact ? 104 : 128), "W = F d cos \u03B8    |    P = W / t = mgh / t", {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? "13px" : "16px",
        fontStyle: "bold",
        color: "#38d9a9"
      }).setOrigin(0.5);
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      const descCopy = isTouch ? "Match motor kW to girder mass & height before sunset.\nHorizontal trolley = 0 J gravity work. Slam E-BRAKE if overloaded!" : "Move [WASD / Arrows]  \u2022  Motor Gear [1/2/3]  \u2022  Hook [SPACE]  \u2022  E-Brake [E]\nMatch motor wattage to girder weight & lift speed before sunset!";
      const desc = this.add.text(cx, topY + (isCompact ? 148 : 178), descCopy, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "13px" : "15px",
        color: "#e5dfd3",
        align: "center",
        lineSpacing: 5,
        wordWrap: { width: plateW - 44 }
      }).setOrigin(0.5);
      this.uiRoot.add([ktag, title, formulaPlate, formulaText, desc]);
      const save = getCachedSave();
      const shiftCfg = SHIFTS[this.selectedShift - 1];
      const selY = topY + (isCompact ? 196 : 232);
      const shiftInfo = this.add.text(
        cx,
        selY,
        `SHIFT ${shiftCfg.shiftNumber}: ${shiftCfg.name.toUpperCase()}  (${shiftCfg.girders.length} Girders \u2022 ${shiftCfg.timeLimitSec}s)`,
        {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? "14px" : "16px",
          fontStyle: "bold",
          color: "#ffd166"
        }
      ).setOrigin(0.5);
      this.uiRoot.add(shiftInfo);
      if (save.highestShift > 1) {
        const prevBtn = this.makeMiniButton(cx - plateW * 0.38, selY, "\u25C0", () => {
          this.selectedShift = this.selectedShift > 1 ? this.selectedShift - 1 : save.highestShift;
          AudioManager.playSfx(this, "sfx_switch", 0.4);
          this.buildScene();
        });
        const nextBtn = this.makeMiniButton(cx + plateW * 0.38, selY, "\u25B6", () => {
          this.selectedShift = this.selectedShift < save.highestShift ? this.selectedShift + 1 : 1;
          AudioManager.playSfx(this, "sfx_switch", 0.4);
          this.buildScene();
        });
        this.uiRoot.add([prevBtn, nextBtn]);
      }
      const btnY = topY + plateH - (isCompact ? 46 : 56);
      const btnW = isCompact ? 220 : 260;
      const btnH = isCompact ? 48 : 54;
      const startBtn = this.add.container(cx, btnY);
      const btnBg = this.add.rectangle(0, 0, btnW, btnH, 16758531).setStrokeStyle(3, 16774084);
      const btnLbl = this.add.text(0, 0, `START SHIFT ${this.selectedShift}`, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "20px" : "24px",
        fontStyle: "bold",
        color: "#191326"
      }).setOrigin(0.5);
      startBtn.add([btnBg, btnLbl]);
      startBtn.setSize(btnW, btnH);
      startBtn.setInteractive({ useHandCursor: true });
      startBtn.on("pointerover", () => btnBg.setFillStyle(16765286));
      startBtn.on("pointerout", () => btnBg.setFillStyle(16758531));
      startBtn.on("pointerdown", () => this.launchSelectedShift());
      this.uiRoot.add(startBtn);
      const muteBtn = this.makeMiniButton(w - 34, 30, AudioManager.isMuted() ? "\u{1F507}" : "\u{1F50A}", () => {
        AudioManager.unlockAndStartBgm(this);
        AudioManager.toggleMute();
        this.buildScene();
      });
      this.uiRoot.add(muteBtn);
      if (save.bestScore > 0 || save.credits > 0) {
        const statBadge = this.add.text(w - 64, 30, `BEST ${save.bestScore}  \u2022  \u26A1${save.credits}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffd166",
          backgroundColor: "#161224cc",
          padding: { x: 10, y: 6 }
        }).setOrigin(1, 0.5);
        this.uiRoot.add(statBadge);
      }
    }
    makeMiniButton(x, y, label, onClick) {
      const c = this.add.container(x, y);
      const r = this.add.rectangle(0, 0, 44, 38, 2498363, 0.95).setStrokeStyle(2, 16758531);
      const t = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fff6e0"
      }).setOrigin(0.5);
      c.add([r, t]);
      c.setSize(44, 38);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => r.setFillStyle(3813209));
      c.on("pointerout", () => r.setFillStyle(2498363));
      c.on("pointerdown", onClick);
      return c;
    }
    drawLatticeMast(g, x, topY, bottomY) {
      const halfW = 18;
      g.lineStyle(4, 2301235, 1);
      g.lineBetween(x - halfW, topY, x - halfW, bottomY);
      g.lineBetween(x + halfW, topY, x + halfW, bottomY);
      g.lineStyle(3, 15245084, 0.95);
      g.lineBetween(x - halfW + 2, topY, x - halfW + 2, bottomY);
      g.lineBetween(x + halfW - 2, topY, x + halfW - 2, bottomY);
      const step = 32;
      for (let y = topY; y < bottomY; y += step) {
        g.lineStyle(2, 13928213, 0.85);
        g.lineBetween(x - halfW, y, x + halfW, y + step);
        g.lineBetween(x + halfW, y, x - halfW, y + step);
        g.lineBetween(x - halfW, y, x + halfW, y);
      }
    }
    drawLatticeJib(g, startX, y, length) {
      const jibH = 24;
      g.lineStyle(4, 2301235, 1);
      g.lineBetween(startX, y - jibH / 2, startX + length, y - jibH / 2);
      g.lineBetween(startX, y + jibH / 2, startX + length, y + jibH / 2);
      g.lineStyle(3, 16758531, 0.95);
      g.lineBetween(startX, y - jibH / 2 + 2, startX + length, y - jibH / 2 + 2);
      g.lineBetween(startX, y + jibH / 2 - 2, startX + length, y + jibH / 2 - 2);
      const step = 28;
      for (let x = startX; x < startX + length - step; x += step) {
        g.lineStyle(2, 15245084, 0.85);
        g.lineBetween(x, y - jibH / 2, x + step, y + jibH / 2);
        g.lineBetween(x + step, y - jibH / 2, x, y + jibH / 2);
      }
    }
    launchSelectedShift() {
      if (this._starting) return;
      this._starting = true;
      AudioManager.unlockAndStartBgm(this);
      AudioManager.playSfx(this, "sfx_switch", 0.55);
      this.scene.start("PlayScene", { shiftNumber: this.selectedShift });
    }
    update(_time, delta) {
      this.swayTime += delta * 1e-3;
      if (this.swayGroup) {
        this.swayGroup.rotation = Math.sin(this.swayTime * 1.1) * 0.045;
      }
    }
  };

  // src/scenes/PlayScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var PlayScene = class extends import_phaser3.default.Scene {
    shiftCfg;
    layout;
    resizeHandler;
    // Game state
    paused = false;
    finished = false;
    timeRemaining = 95;
    score = 0;
    totalWorkKj = 0;
    peakPowerKw = 0;
    efficiencyWeightedSum = 0;
    efficiencySamples = 0;
    brakeSaves = 0;
    drops = 0;
    // Queue & delivered
    girderQueue = [];
    stagedGirder = null;
    carriedGirder = null;
    deliveredFloors = /* @__PURE__ */ new Map();
    currentLiftWorkKj = 0;
    currentLiftStartTime = 0;
    // Crane kinematics (normalized/world coordinates)
    trolleyX = 0;
    // px
    hookY = 0;
    // px
    cableVy = 0;
    // px/s (positive = falling down)
    activeGear = "eco";
    thermalPct = 0;
    // 0..100
    breakerTripped = false;
    brakeEngaged = false;
    requiredPowerKw = 0;
    ratedPowerKw = 10;
    horizontalZeroWorkTimer = 0;
    rustPhase = 0;
    rustSurgeCooldown = 0;
    currentEffectiveMassKg = 0;
    pulseTime = 0;
    // Input state
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    touchMove = { left: false, right: false, up: false, down: false };
    prevGamepadButtons = { hook: false, brake: false, gearNext: false };
    // Visual layers
    bgImage;
    sunsetTint;
    worldGfx;
    dynamicGfx;
    particleGfx;
    cabSprite;
    hookSprite;
    carriedSprite;
    stagedSprite;
    installedSprites = [];
    floorLabels = [];
    stagedTagText;
    carriedTagText;
    zeroWorkPill;
    alertBanner;
    // HUD elements
    hudContainer;
    shiftBadgeText;
    timerText;
    timerBarFill;
    timerBarMaxW = 180;
    telemetryLeftText;
    telemetryPowerText;
    powerBarFill;
    powerBarMaxW = 140;
    thermalBarFill;
    thermalText;
    thermalBarMaxW = 140;
    gearButtons = /* @__PURE__ */ new Map();
    hookBtnBg;
    hookBtnTxt;
    brakeBtnBg;
    brakeBtnTxt;
    sparks = [];
    constructor() {
      super({ key: "PlayScene" });
    }
    init(data) {
      const shiftNum = data?.shiftNumber ?? 1;
      this.shiftCfg = getShiftConfig(shiftNum);
      this.paused = false;
      this.finished = false;
      this.timeRemaining = this.shiftCfg.timeLimitSec;
      this.score = 0;
      this.totalWorkKj = 0;
      this.peakPowerKw = 0;
      this.efficiencyWeightedSum = 0;
      this.efficiencySamples = 0;
      this.brakeSaves = 0;
      this.drops = 0;
      this.girderQueue = this.shiftCfg.girders.map((g) => ({ ...g }));
      this.stagedGirder = this.girderQueue.shift() ?? null;
      this.carriedGirder = null;
      this.deliveredFloors.clear();
      this.currentLiftWorkKj = 0;
      this.currentLiftStartTime = 0;
      this.activeGear = "eco";
      this.thermalPct = 0;
      this.breakerTripped = false;
      this.brakeEngaged = false;
      this.cableVy = 0;
      this.requiredPowerKw = 0;
      this.horizontalZeroWorkTimer = 0;
      this.rustPhase = 0;
      this.rustSurgeCooldown = 0;
      this.currentEffectiveMassKg = 0;
      this.pulseTime = 0;
      this.sparks = [];
      this.touchMove = { left: false, right: false, up: false, down: false };
      this.prevGamepadButtons = { hook: false, brake: false, gearNext: false };
    }
    create() {
      AudioManager.init(this);
      AudioManager.unlockAndStartBgm(this);
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.trolleyX = this.layout.stagingX;
      this.hookY = Math.max(this.layout.hookMinY + 30, this.layout.hookMaxY - 78);
      this.rebuildVisuals();
      this.bindKeyboard();
      this.syncWindowState();
      this.resizeHandler = () => {
        if (!this.scene.isActive("PlayScene")) return;
        const prevNormX = (this.trolleyX - this.layout.trolleyMinX) / Math.max(1, this.layout.trolleyMaxX - this.layout.trolleyMinX);
        const prevNormY = (this.hookY - this.layout.hookMinY) / Math.max(1, this.layout.hookMaxY - this.layout.hookMinY);
        this.layout = this.computeLayout(this.scale.width, this.scale.height);
        this.trolleyX = this.layout.trolleyMinX + import_phaser3.default.Math.Clamp(prevNormX, 0, 1) * (this.layout.trolleyMaxX - this.layout.trolleyMinX);
        this.hookY = this.layout.hookMinY + import_phaser3.default.Math.Clamp(prevNormY, 0, 1) * (this.layout.hookMaxY - this.layout.hookMinY);
        this.rebuildVisuals();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        AudioManager.stopWinchHum();
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    computeLayout(w, h) {
      const isCompact = w < 900 || h < 480;
      const isTouch = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches) || h < 440;
      const topHudH = isCompact ? 42 : 50;
      const bottomHudH = isCompact ? 86 : 108;
      const mastX = Math.max(36, w * 0.065);
      const jibY = topHudH + (isCompact ? 18 : 26);
      const groundY = h - bottomHudH - (isCompact ? 16 : 24);
      const towerW = Math.min(240, Math.max(145, w * 0.24));
      const towerRightX = w - Math.max(18, w * 0.035);
      const towerLeftX = towerRightX - towerW;
      const stagingW = Math.min(200, Math.max(125, w * 0.2));
      const stagingX = mastX + Math.max(90, w * 0.17);
      const trolleyMinX = mastX + 46;
      const trolleyMaxX = towerLeftX + towerW * 0.5;
      const hookMinY = jibY + (isCompact ? 26 : 36);
      const hookMaxY = groundY - (isCompact ? 24 : 32);
      const maxHeightMeters = this.shiftCfg.maxFloors * this.shiftCfg.metersPerFloor;
      const usableLiftPx = Math.max(100, hookMaxY - (hookMinY + 26));
      const pixelsPerMeter = usableLiftPx / Math.max(10, maxHeightMeters);
      return {
        w,
        h,
        isCompact,
        isTouch,
        topHudH,
        bottomHudH,
        mastX,
        jibY,
        jibStartX: mastX - 28,
        jibEndX: towerRightX + 10,
        groundY,
        stagingX,
        stagingW,
        towerLeftX,
        towerW,
        towerRightX,
        trolleyMinX,
        trolleyMaxX,
        hookMinY,
        hookMaxY,
        pixelsPerMeter
      };
    }
    getFloorY(floorNum) {
      const meters = floorNum * this.shiftCfg.metersPerFloor;
      return this.layout.hookMaxY - meters * this.layout.pixelsPerMeter;
    }
    getHookHeightMeters() {
      const dy = Math.max(0, this.layout.hookMaxY - this.hookY);
      return dy / Math.max(0.01, this.layout.pixelsPerMeter);
    }
    getRatedKw(gearId = this.activeGear) {
      const save = getCachedSave();
      const mult = 1 + save.upgrades.wattage * 0.2;
      return MOTOR_GEARS[gearId].baseRatedKw * mult;
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keyW = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W);
      this.keyA = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A);
      this.keyS = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S);
      this.keyD = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D);
      kb.on("keydown-ONE", () => this.selectGear("eco"));
      kb.on("keydown-TWO", () => this.selectGear("std"));
      kb.on("keydown-THREE", () => this.selectGear("turbo"));
      kb.on("keydown-SPACE", () => this.tryHookOrPlace());
      kb.on("keydown-E", () => this.triggerEmergencyBrake());
      kb.on("keydown-SHIFT", () => this.triggerEmergencyBrake());
      kb.on("keydown-M", () => {
        AudioManager.toggleMute();
        this.rebuildVisuals();
      });
    }
    rebuildVisuals() {
      this.children.removeAll(true);
      this.installedSprites = [];
      this.floorLabels = [];
      this.gearButtons.clear();
      const L = this.layout;
      this.bgImage = this.add.image(L.w / 2, L.h / 2, "skyline_sunset");
      this.bgImage.setScale(Math.max(L.w / this.bgImage.width, L.h / this.bgImage.height));
      this.sunsetTint = this.add.rectangle(L.w / 2, L.h / 2, L.w, L.h, 2822200, 0.08);
      this.worldGfx = this.add.graphics();
      this.drawStaticWorld(this.worldGfx);
      for (let f = 1; f <= this.shiftCfg.maxFloors; f++) {
        const fy = this.getFloorY(f);
        const meters = f * this.shiftCfg.metersPerFloor;
        const lbl = this.add.text(L.towerRightX - 6, fy - 12, `F${f} \u2022 ${meters}m`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: L.isCompact ? "10px" : "12px",
          fontStyle: "bold",
          color: "#ffd166",
          backgroundColor: "#161224cc",
          padding: { x: 4, y: 2 }
        }).setOrigin(1, 0.5);
        this.floorLabels.push(lbl);
      }
      this.cabSprite = this.add.image(L.mastX + (L.isCompact ? 18 : 26), L.jibY + (L.isCompact ? 28 : 42), "crane_cab");
      const cabScale = Math.min(0.22, L.h * 0.16 / this.cabSprite.height);
      this.cabSprite.setScale(cabScale);
      this.dynamicGfx = this.add.graphics();
      const girderTargetW = L.towerW - 22;
      this.deliveredFloors.forEach((spec, floorNum) => {
        const fy = this.getFloorY(floorNum);
        const sp = this.add.image(
          L.towerLeftX + L.towerW / 2,
          fy,
          spec.rusted ? "girder_rusted" : "girder_steel"
        );
        sp.setScale(girderTargetW / sp.width);
        this.installedSprites.push(sp);
      });
      this.stagedSprite = this.add.image(L.stagingX, L.groundY - 14, "girder_steel");
      this.stagedSprite.setScale(Math.min(girderTargetW, L.stagingW - 14) / this.stagedSprite.width);
      this.stagedTagText = this.add.text(L.stagingX, L.groundY - 46, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#fff6e0",
        backgroundColor: "#161224dd",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5);
      this.hookSprite = this.add.image(this.trolleyX, this.hookY, "crane_hook");
      const hookScale = Math.min(0.2, L.h * 0.1 / this.hookSprite.height);
      this.hookSprite.setScale(hookScale).setOrigin(0.5, 0.25);
      this.carriedSprite = this.add.image(this.trolleyX, this.hookY + 26, "girder_steel");
      this.carriedSprite.setScale(girderTargetW / this.carriedSprite.width);
      this.carriedSprite.setVisible(false);
      this.carriedTagText = this.add.text(this.trolleyX, this.hookY - 26, "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "11px" : "12px",
        fontStyle: "bold",
        color: "#ffd166",
        backgroundColor: "#161224e6",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setVisible(false);
      this.zeroWorkPill = this.add.text(this.trolleyX, L.jibY + 28, "\u03B8=90\xB0 \u2022 W=0 J (ZERO GRAVITY WORK)", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "10px" : "12px",
        fontStyle: "bold",
        color: "#111820",
        backgroundColor: "#38d9a9",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5).setVisible(false);
      this.alertBanner = this.add.text(L.w * 0.5, L.topHudH + (L.isCompact ? 42 : 56), "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? "16px" : "22px",
        fontStyle: "bold",
        color: "#fff6e0",
        backgroundColor: "#c1121fe8",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5).setVisible(false);
      this.particleGfx = this.add.graphics();
      this.buildHUD();
      this.refreshDynamicVisuals();
    }
    drawStaticWorld(g) {
      const L = this.layout;
      const halfM = L.isCompact ? 11 : 15;
      g.fillStyle(1446436, 0.45);
      g.fillRect(L.mastX - halfM, L.jibY, halfM * 2, L.groundY - L.jibY + 12);
      g.lineStyle(3, 2235443, 1);
      g.lineBetween(L.mastX - halfM, L.jibY, L.mastX - halfM, L.groundY + 12);
      g.lineBetween(L.mastX + halfM, L.jibY, L.mastX + halfM, L.groundY + 12);
      g.lineStyle(2.5, 16032294, 0.95);
      g.lineBetween(L.mastX - halfM + 2, L.jibY, L.mastX - halfM + 2, L.groundY + 12);
      g.lineBetween(L.mastX + halfM - 2, L.jibY, L.mastX + halfM - 2, L.groundY + 12);
      for (let y = L.jibY; y < L.groundY; y += 26) {
        g.lineStyle(1.8, 13928213, 0.85);
        g.lineBetween(L.mastX - halfM, y, L.mastX + halfM, y + 26);
        g.lineBetween(L.mastX + halfM, y, L.mastX - halfM, y + 26);
        g.lineBetween(L.mastX - halfM, y, L.mastX + halfM, y);
      }
      const jibH = L.isCompact ? 16 : 20;
      g.lineStyle(3, 2235443, 1);
      g.lineBetween(L.jibStartX, L.jibY - jibH / 2, L.jibEndX, L.jibY - jibH / 2);
      g.lineBetween(L.jibStartX, L.jibY + jibH / 2, L.jibEndX, L.jibY + jibH / 2);
      g.lineStyle(2.5, 16758531, 0.96);
      g.lineBetween(L.jibStartX, L.jibY - jibH / 2 + 1.5, L.jibEndX, L.jibY - jibH / 2 + 1.5);
      g.lineBetween(L.jibStartX, L.jibY + jibH / 2 - 1.5, L.jibEndX, L.jibY + jibH / 2 - 1.5);
      for (let x = L.jibStartX; x < L.jibEndX - 24; x += 24) {
        g.lineStyle(1.6, 15245084, 0.85);
        g.lineBetween(x, L.jibY - jibH / 2, x + 24, L.jibY + jibH / 2);
        g.lineBetween(x + 24, L.jibY - jibH / 2, x, L.jibY + jibH / 2);
      }
      g.fillStyle(2169648, 0.96);
      g.fillRect(0, L.groundY, L.w, L.h - L.groundY);
      g.lineStyle(3, 16758531, 0.9);
      g.lineBetween(0, L.groundY, L.w, L.groundY);
      const stLeft = L.stagingX - L.stagingW / 2;
      g.fillStyle(3090244, 1);
      g.fillRect(stLeft, L.groundY, L.stagingW, 14);
      for (let sx = stLeft; sx < stLeft + L.stagingW - 10; sx += 18) {
        g.fillStyle(16758531, 0.9);
        g.fillRect(sx, L.groundY + 2, 9, 6);
      }
      const topFloorY = this.getFloorY(this.shiftCfg.maxFloors) - 18;
      const colW = 10;
      g.fillStyle(1446436, 0.45);
      g.fillRect(L.towerLeftX, topFloorY, L.towerW, L.groundY - topFloorY);
      g.fillStyle(4279654, 1);
      g.fillRect(L.towerLeftX, topFloorY, colW, L.groundY - topFloorY);
      g.fillRect(L.towerRightX - colW, topFloorY, colW, L.groundY - topFloorY);
      g.lineStyle(2, 9348296, 0.8);
      g.strokeRect(L.towerLeftX, topFloorY, colW, L.groundY - topFloorY);
      g.strokeRect(L.towerRightX - colW, topFloorY, colW, L.groundY - topFloorY);
      for (let f = 1; f <= this.shiftCfg.maxFloors; f++) {
        const fy = this.getFloorY(f);
        const prevY = f === 1 ? L.groundY : this.getFloorY(f - 1);
        g.lineStyle(1.5, 6057356, 0.45);
        g.lineBetween(L.towerLeftX + colW, prevY, L.towerRightX - colW, fy);
        g.lineBetween(L.towerRightX - colW, prevY, L.towerLeftX + colW, fy);
        g.lineStyle(2.5, 7308198, 0.8);
        g.lineBetween(L.towerLeftX, fy + 10, L.towerRightX, fy + 10);
      }
    }
    buildHUD() {
      const L = this.layout;
      this.hudContainer = this.add.container(0, 0);
      const topBg = this.add.rectangle(L.w / 2, L.topHudH / 2, L.w, L.topHudH, 1314850, 0.88);
      const topLine = this.add.rectangle(L.w / 2, L.topHudH, L.w, 2, 16758531, 0.75);
      this.hudContainer.add([topBg, topLine]);
      const leftSafeX = L.isCompact ? 62 : 18;
      this.shiftBadgeText = this.add.text(leftSafeX, L.topHudH / 2, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? "13px" : "16px",
        fontStyle: "bold",
        color: "#ffd166"
      }).setOrigin(0, 0.5);
      this.hudContainer.add(this.shiftBadgeText);
      const timerCx = L.w * 0.52;
      this.timerBarMaxW = L.isCompact ? Math.min(140, L.w * 0.2) : 210;
      const tBarBg = this.add.rectangle(timerCx - 24, L.topHudH / 2, this.timerBarMaxW, L.isCompact ? 12 : 14, 2892864).setStrokeStyle(1.5, 16752412);
      this.timerBarFill = this.add.rectangle(
        timerCx - 24 - this.timerBarMaxW / 2 + 2,
        L.topHudH / 2,
        this.timerBarMaxW - 4,
        L.isCompact ? 8 : 10,
        16752412
      ).setOrigin(0, 0.5);
      this.timerText = this.add.text(timerCx - 24 + this.timerBarMaxW / 2 + 10, L.topHudH / 2, "\u2600 01:35", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "13px" : "16px",
        fontStyle: "bold",
        color: "#fff6e0"
      }).setOrigin(0, 0.5);
      this.hudContainer.add([tBarBg, this.timerBarFill, this.timerText]);
      const muteBtn = this.makeHudPill(L.w - 76, L.topHudH / 2, 36, 30, AudioManager.isMuted() ? "\u{1F507}" : "\u{1F50A}", () => {
        AudioManager.toggleMute();
        this.rebuildVisuals();
      });
      const menuBtn = this.makeHudPill(L.w - 30, L.topHudH / 2, 42, 30, "MENU", () => {
        AudioManager.stopWinchHum();
        this.scene.start("TitleScene");
      });
      this.hudContainer.add([muteBtn, menuBtn]);
      const botTop = L.h - L.bottomHudH;
      const botBg = this.add.rectangle(L.w / 2, botTop + L.bottomHudH / 2, L.w, L.bottomHudH, 1380644, 0.95);
      const botLine = this.add.rectangle(L.w / 2, botTop, L.w, 3, 16758531, 0.9);
      this.hudContainer.add([botBg, botLine]);
      const padOffset = L.isTouch ? 132 : 14;
      if (L.isTouch) {
        this.buildTouchDpad(14, botTop + 6, L.bottomHudH - 12);
      }
      const telemW = Math.min(270, L.w * (L.isTouch ? 0.24 : 0.3));
      this.telemetryLeftText = this.add.text(padOffset, botTop + (L.isCompact ? 8 : 12), "", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "11px" : "13px",
        fontStyle: "bold",
        color: "#e5dfd3",
        lineSpacing: L.isCompact ? 2 : 4
      }).setOrigin(0, 0);
      this.hudContainer.add(this.telemetryLeftText);
      const centerLeft = padOffset + telemW + 8;
      const rightBlockW = L.isCompact ? 186 : 230;
      const centerW = Math.max(210, L.w - centerLeft - rightBlockW - 14);
      const gearBtnW = Math.floor((centerW - 12) / 3);
      const gearBtnH = L.isCompact ? 34 : 40;
      const gearBtnY = botTop + (L.isCompact ? 22 : 28);
      GEAR_ORDER.forEach((gearId, idx) => {
        const g = MOTOR_GEARS[gearId];
        const gx = centerLeft + idx * (gearBtnW + 6) + gearBtnW / 2;
        const rated = Math.round(this.getRatedKw(gearId));
        const bg = this.add.rectangle(gx, gearBtnY, gearBtnW, gearBtnH, 2498363).setStrokeStyle(2, g.color);
        const txt = this.add.text(gx, gearBtnY, `[${g.keyNum}] ${g.label}
${rated} kW`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: L.isCompact ? "10px" : "12px",
          fontStyle: "bold",
          color: "#fff6e0",
          align: "center"
        }).setOrigin(0.5);
        bg.setInteractive({ useHandCursor: true });
        bg.on("pointerdown", () => this.selectGear(gearId));
        this.gearButtons.set(gearId, { bg, txt });
        this.hudContainer.add([bg, txt]);
      });
      const barsY = botTop + (L.isCompact ? 54 : 66);
      const halfBarW = Math.floor((centerW - 12) / 2);
      this.powerBarMaxW = halfBarW;
      this.thermalBarMaxW = halfBarW;
      const pBarBg = this.add.rectangle(centerLeft + halfBarW / 2, barsY + 12, halfBarW, 12, 2432568).setStrokeStyle(1.5, 6050426);
      this.powerBarFill = this.add.rectangle(centerLeft + 2, barsY + 12, 2, 8, 3725737).setOrigin(0, 0.5);
      this.telemetryPowerText = this.add.text(centerLeft, barsY - 6, "P: 0.0 / 10 kW", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "10px" : "11px",
        fontStyle: "bold",
        color: "#38d9a9"
      }).setOrigin(0, 0.5);
      const thLeft = centerLeft + halfBarW + 12;
      const thBarBg = this.add.rectangle(thLeft + halfBarW / 2, barsY + 12, halfBarW, 12, 2432568).setStrokeStyle(1.5, 6050426);
      this.thermalBarFill = this.add.rectangle(thLeft + 2, barsY + 12, 2, 8, 16758531).setOrigin(0, 0.5);
      this.thermalText = this.add.text(thLeft, barsY - 6, "THERMAL: 0%", {
        fontFamily: '"Space Mono", monospace',
        fontSize: L.isCompact ? "10px" : "11px",
        fontStyle: "bold",
        color: "#ffd166"
      }).setOrigin(0, 0.5);
      this.hudContainer.add([
        pBarBg,
        this.powerBarFill,
        this.telemetryPowerText,
        thBarBg,
        this.thermalBarFill,
        this.thermalText
      ]);
      const rightX = L.w - rightBlockW - 10;
      const actionW = Math.floor((rightBlockW - 8) / 2);
      const actionH = L.bottomHudH - (L.isCompact ? 16 : 22);
      const actionY = botTop + L.bottomHudH / 2;
      this.hookBtnBg = this.add.rectangle(rightX + actionW / 2, actionY, actionW, actionH, 2832981).setStrokeStyle(2.5, 3725737);
      this.hookBtnTxt = this.add.text(rightX + actionW / 2, actionY, "HOOK\n[SPACE]", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#fff6e0",
        align: "center"
      }).setOrigin(0.5);
      this.hookBtnBg.setInteractive({ useHandCursor: true });
      this.hookBtnBg.on("pointerdown", () => this.tryHookOrPlace());
      const brakeX = rightX + actionW + 8 + actionW / 2;
      this.brakeBtnBg = this.add.rectangle(brakeX, actionY, actionW, actionH, 6035492).setStrokeStyle(2.5, 16734558);
      this.brakeBtnTxt = this.add.text(brakeX, actionY, "E-BRAKE\n[E]", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: L.isCompact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffd6d6",
        align: "center"
      }).setOrigin(0.5);
      this.brakeBtnBg.setInteractive({ useHandCursor: true });
      this.brakeBtnBg.on("pointerdown", () => this.triggerEmergencyBrake());
      this.hudContainer.add([
        this.hookBtnBg,
        this.hookBtnTxt,
        this.brakeBtnBg,
        this.brakeBtnTxt
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    buildTouchDpad(x, y, size) {
      const cx = x + 52;
      const cy = y + size / 2;
      const btnS = Math.max(24, Math.min(28, Math.floor(size * 0.36)));
      const off = btnS + 3;
      const dirs = [
        { dx: 0, dy: -off * 0.88, lbl: "\u25B2", key: "up" },
        { dx: 0, dy: off * 0.88, lbl: "\u25BC", key: "down" },
        { dx: -off, dy: 0, lbl: "\u25C0", key: "left" },
        { dx: off, dy: 0, lbl: "\u25B6", key: "right" }
      ];
      dirs.forEach((d) => {
        const r = this.add.rectangle(cx + d.dx, cy + d.dy, btnS, btnS, 2498363, 0.95).setStrokeStyle(2, 16758531);
        const t = this.add.text(cx + d.dx, cy + d.dy, d.lbl, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "15px",
          fontStyle: "bold",
          color: "#ffd166"
        }).setOrigin(0.5);
        r.setInteractive({ useHandCursor: true });
        r.on("pointerdown", () => {
          this.touchMove[d.key] = true;
          r.setFillStyle(4930931);
        });
        r.on("pointerup", () => {
          this.touchMove[d.key] = false;
          r.setFillStyle(2498363);
        });
        r.on("pointerout", () => {
          this.touchMove[d.key] = false;
          r.setFillStyle(2498363);
        });
        this.hudContainer.add([r, t]);
      });
    }
    makeHudPill(x, y, w, h, label, onClick) {
      const c = this.add.container(x, y);
      const r = this.add.rectangle(0, 0, w, h, 2498363).setStrokeStyle(1.5, 16758531);
      const t = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fff6e0"
      }).setOrigin(0.5);
      c.add([r, t]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", onClick);
      return c;
    }
    selectGear(gearId) {
      if (this.finished || this.activeGear === gearId) return;
      this.activeGear = gearId;
      AudioManager.playSfx(this, "sfx_switch", 0.45);
      this.refreshDynamicVisuals();
    }
    triggerEmergencyBrake() {
      if (this.finished) return;
      if (!this.carriedGirder) return;
      if (this.brakeEngaged) {
        if (!this.breakerTripped) {
          this.brakeEngaged = false;
          AudioManager.playSfx(this, "sfx_switch", 0.4);
        }
        return;
      }
      const wasFalling = this.breakerTripped || this.cableVy > 15;
      this.brakeEngaged = true;
      this.cableVy = 0;
      AudioManager.playSfx(this, "sfx_brake_slam", 0.75);
      this.cameras.main.shake(140, 6e-3);
      this.spawnSparks(this.trolleyX, this.layout.jibY + 8, 16, 16765286);
      this.spawnSparks(this.trolleyX, this.hookY, 12, 16734558);
      if (wasFalling) {
        this.brakeSaves++;
        this.score += 75;
        this.spawnFloatingText(this.trolleyX, this.hookY - 30, "E-BRAKE SAVED! +75", "#38d9a9");
      } else {
        this.spawnFloatingText(this.trolleyX, this.hookY - 30, "BRAKE CLAMPED", "#ffd166");
      }
    }
    tryHookOrPlace() {
      if (this.finished) return;
      const L = this.layout;
      if (!this.carriedGirder) {
        if (!this.stagedGirder) return;
        const distX2 = Math.abs(this.trolleyX - L.stagingX);
        const distY2 = Math.abs(this.hookY - (L.groundY - 24));
        if (distX2 <= L.stagingW * 0.55 && distY2 <= 66) {
          this.carriedGirder = this.stagedGirder;
          this.stagedGirder = null;
          this.currentEffectiveMassKg = this.carriedGirder.massKg;
          this.currentLiftWorkKj = 0;
          this.currentLiftStartTime = this.shiftCfg.timeLimitSec - this.timeRemaining;
          this.brakeEngaged = false;
          AudioManager.playSfx(this, "sfx_hook", 0.65);
          this.spawnSparks(this.trolleyX, this.hookY + 12, 8, 16758531);
          this.spawnFloatingText(
            this.trolleyX,
            this.hookY - 30,
            `HOOKED ${this.carriedGirder.massKg} kg \u2192 F${this.carriedGirder.targetFloor}`,
            "#ffd166"
          );
          this.refreshDynamicVisuals();
        } else {
          this.spawnFloatingText(this.trolleyX, this.hookY - 24, "MOVE HOOK OVER BEAM", "#ffb703");
        }
        return;
      }
      const targetFloor = this.carriedGirder.targetFloor;
      const slotCenterX = L.towerLeftX + L.towerW / 2;
      const slotY = this.getFloorY(targetFloor);
      const distX = Math.abs(this.trolleyX - slotCenterX);
      const distY = Math.abs(this.hookY + 24 - slotY);
      if (distX <= L.towerW * 0.42 && distY <= 44) {
        const placed = this.carriedGirder;
        this.carriedGirder = null;
        this.brakeEngaged = false;
        this.cableVy = 0;
        this.deliveredFloors.set(targetFloor, placed);
        const exactWorkKj = placed.massKg * GRAVITY * (targetFloor * this.shiftCfg.metersPerFloor) / 1e3;
        const liftDuration = Math.max(
          1,
          this.shiftCfg.timeLimitSec - this.timeRemaining - this.currentLiftStartTime
        );
        const avgPowerKw = exactWorkKj / liftDuration;
        this.score += Math.round(200 + exactWorkKj * 0.6);
        AudioManager.playSfx(this, "sfx_place", 0.75);
        this.spawnSparks(slotCenterX - 40, slotY, 10, 3725737);
        this.spawnSparks(slotCenterX + 40, slotY, 10, 16765286);
        this.spawnFloatingText(
          slotCenterX,
          slotY - 28,
          `F${targetFloor} LOCKED! W=${exactWorkKj.toFixed(0)} kJ \u2022 P_avg=${avgPowerKw.toFixed(1)} kW`,
          "#38d9a9"
        );
        const sp = this.add.image(
          slotCenterX,
          slotY,
          placed.rusted ? "girder_rusted" : "girder_steel"
        );
        sp.setScale((L.towerW - 22) / sp.width);
        this.installedSprites.push(sp);
        this.stagedGirder = this.girderQueue.shift() ?? null;
        if (!this.stagedGirder && !this.carriedGirder) {
          this.completeShift(true, "ALL GIRDERS INSTALLED BEFORE SUNSET!");
        } else {
          this.refreshDynamicVisuals();
        }
        return;
      }
      const stDistX = Math.abs(this.trolleyX - L.stagingX);
      const stDistY = Math.abs(this.hookY - (L.groundY - 28));
      if (stDistX <= L.stagingW * 0.5 && stDistY <= 52 && !this.stagedGirder) {
        this.stagedGirder = this.carriedGirder;
        this.carriedGirder = null;
        this.brakeEngaged = false;
        AudioManager.playSfx(this, "sfx_hook", 0.45, 0.85);
        this.refreshDynamicVisuals();
      } else {
        this.spawnFloatingText(
          this.trolleyX,
          this.hookY - 24,
          `ALIGN WITH F${targetFloor} SLOT`,
          "#ff9f1c"
        );
      }
    }
    pollInputs() {
      let moveX = 0;
      let moveY = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown || this.touchMove.left) moveX -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown || this.touchMove.right) moveX += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown || this.touchMove.up) moveY -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown || this.touchMove.down) moveY += 1;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const ax0 = pad.axes[0] ?? 0;
        const ax1 = pad.axes[1] ?? 0;
        if (Math.abs(ax0) > 0.25) moveX = Math.sign(ax0);
        if (Math.abs(ax1) > 0.25) moveY = Math.sign(ax1);
        if (pad.buttons[14]?.pressed) moveX = -1;
        if (pad.buttons[15]?.pressed) moveX = 1;
        if (pad.buttons[12]?.pressed) moveY = -1;
        if (pad.buttons[13]?.pressed) moveY = 1;
        const hookDown = Boolean(pad.buttons[0]?.pressed);
        const brakeDown = Boolean(pad.buttons[1]?.pressed || pad.buttons[5]?.pressed);
        const gearDown = Boolean(pad.buttons[2]?.pressed || pad.buttons[3]?.pressed);
        if (hookDown && !this.prevGamepadButtons.hook) this.tryHookOrPlace();
        if (brakeDown && !this.prevGamepadButtons.brake) this.triggerEmergencyBrake();
        if (gearDown && !this.prevGamepadButtons.gearNext) {
          const nextIdx = (GEAR_ORDER.indexOf(this.activeGear) + 1) % GEAR_ORDER.length;
          this.selectGear(GEAR_ORDER[nextIdx]);
        }
        this.prevGamepadButtons = { hook: hookDown, brake: brakeDown, gearNext: gearDown };
      }
      return { moveX, moveY };
    }
    setPaused(p) {
      this.paused = p;
      if (p) AudioManager.stopWinchHum();
    }
    simStep(seconds) {
      const dt = 1 / 60;
      let rem = Math.max(0, seconds);
      while (rem > 0) {
        const step = Math.min(dt, rem);
        this.stepSimulation(step);
        rem -= step;
      }
    }
    update(_time, delta) {
      if (this.paused || this.finished) return;
      const dt = Math.min(0.05, delta * 1e-3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      const L = this.layout;
      const save = getCachedSave();
      this.pulseTime += dt;
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 0) {
        this.completeShift(false, "SUNSET FELL BEFORE ALL GIRDERS WERE PLACED");
        return;
      }
      const { moveX, moveY } = this.pollInputs();
      if (this.brakeEngaged && !this.breakerTripped && moveY !== 0) {
        this.brakeEngaged = false;
      }
      const trolleySpeedPx = (165 + save.upgrades.trolley * 42) * (L.w / 1100);
      if (moveX !== 0 && !this.brakeEngaged) {
        this.trolleyX = import_phaser3.default.Math.Clamp(
          this.trolleyX + moveX * trolleySpeedPx * dt,
          L.trolleyMinX,
          L.trolleyMaxX
        );
        if (this.carriedGirder && moveY === 0) {
          this.horizontalZeroWorkTimer = 0.45;
        }
      }
      if (this.horizontalZeroWorkTimer > 0) {
        this.horizontalZeroWorkTimer = Math.max(0, this.horizontalZeroWorkTimer - dt);
      }
      if (this.carriedGirder) {
        if (this.carriedGirder.rusted) {
          this.rustPhase += dt * 2.4;
          const surge = Math.sin(this.rustPhase) * 0.16 + Math.sin(this.rustPhase * 2.3) * 0.12;
          this.currentEffectiveMassKg = Math.round(this.carriedGirder.massKg * (1 + surge + 0.05));
          this.rustSurgeCooldown -= dt;
          if (surge > 0.16 && this.rustSurgeCooldown <= 0) {
            this.rustSurgeCooldown = 1.6;
            AudioManager.playSfx(this, "sfx_rust_creak", 0.42);
            this.spawnSparks(this.trolleyX, this.hookY + 26, 5, 13197096);
          }
        } else {
          this.currentEffectiveMassKg = this.carriedGirder.massKg;
        }
      } else {
        this.currentEffectiveMassKg = 0;
      }
      const gear = MOTOR_GEARS[this.activeGear];
      this.ratedPowerKw = this.getRatedKw(this.activeGear);
      const coolRate = 17 * (1 + save.upgrades.cooling * 0.35);
      this.requiredPowerKw = 0;
      let winchActive = false;
      if (this.breakerTripped) {
        if (this.carriedGirder && !this.brakeEngaged) {
          this.cableVy += GRAVITY * L.pixelsPerMeter * 0.65 * dt;
          this.hookY += this.cableVy * dt;
          if (this.hookY >= L.hookMaxY) {
            this.handleGirderCrash();
          }
        } else {
          this.cableVy = 0;
        }
        this.thermalPct = Math.max(0, this.thermalPct - coolRate * 1.15 * dt);
        if (this.thermalPct <= 22) {
          this.breakerTripped = false;
          this.spawnFloatingText(this.trolleyX, this.hookY - 30, "BREAKER RESET!", "#38d9a9");
        }
      } else if (!this.brakeEngaged) {
        this.cableVy = 0;
        const hoistSpeedMps = this.carriedGirder ? gear.hoistSpeedMps : 9.5;
        const hoistSpeedPx = hoistSpeedMps * L.pixelsPerMeter;
        if (moveY < 0) {
          const prevY = this.hookY;
          this.hookY = Math.max(L.hookMinY, this.hookY - hoistSpeedPx * dt);
          const deltaMeters = Math.max(0, (prevY - this.hookY) / L.pixelsPerMeter);
          if (this.carriedGirder && deltaMeters > 0) {
            winchActive = true;
            this.requiredPowerKw = this.currentEffectiveMassKg * GRAVITY * hoistSpeedMps / 1e3;
            const dWorkKj = this.currentEffectiveMassKg * GRAVITY * deltaMeters / 1e3;
            this.totalWorkKj += dWorkKj;
            this.currentLiftWorkKj += dWorkKj;
            this.peakPowerKw = Math.max(this.peakPowerKw, this.requiredPowerKw);
            const utilization = this.requiredPowerKw / this.ratedPowerKw;
            let effScore = 100;
            if (utilization > 1) {
              effScore = Math.max(45, 100 - (utilization - 1) * 60);
            } else if (utilization < 0.45 && this.activeGear !== "eco") {
              effScore = 72;
            } else {
              effScore = Math.min(100, 88 * gear.efficiencyMult);
            }
            this.efficiencyWeightedSum += effScore * dt;
            this.efficiencySamples += dt;
            if (this.requiredPowerKw > this.ratedPowerKw) {
              const overloadRatio = (this.requiredPowerKw - this.ratedPowerKw) / this.ratedPowerKw;
              const heatGain = (26 + overloadRatio * 68) * dt;
              this.thermalPct = Math.min(100, this.thermalPct + heatGain);
              if (Math.random() < 0.35) {
                this.spawnSparks(this.trolleyX, L.jibY + 8, 2, 16734558);
              }
            } else {
              const netHeat = (gear.ambientHeatPerSec - coolRate * 0.45) * dt;
              this.thermalPct = import_phaser3.default.Math.Clamp(this.thermalPct + netHeat, 0, 100);
            }
            if (this.thermalPct >= 100) {
              this.breakerTripped = true;
              this.cableVy = 40;
              AudioManager.playSfx(this, "sfx_breaker_trip", 0.8);
              this.cameras.main.shake(220, 0.01);
              this.spawnSparks(this.trolleyX, L.jibY + 8, 22, 16734558);
              this.spawnFloatingText(this.trolleyX, this.hookY - 36, "BREAKER TRIPPED! HIT [E]!", "#ff595e");
            }
          }
        } else if (moveY > 0) {
          winchActive = Boolean(this.carriedGirder);
          this.hookY = Math.min(L.hookMaxY, this.hookY + hoistSpeedPx * 1.15 * dt);
          this.thermalPct = Math.max(0, this.thermalPct - coolRate * 0.8 * dt);
        } else {
          this.thermalPct = Math.max(0, this.thermalPct - coolRate * dt);
        }
      } else {
        this.thermalPct = Math.max(0, this.thermalPct - coolRate * 1.1 * dt);
      }
      const loadRatio = this.ratedPowerKw > 0 ? this.requiredPowerKw / this.ratedPowerKw : 0;
      AudioManager.updateWinchHum(this, winchActive && !this.breakerTripped, loadRatio);
      this.updateSparks(dt);
      this.refreshDynamicVisuals();
      this.syncWindowState();
    }
    handleGirderCrash() {
      const L = this.layout;
      AudioManager.playSfx(this, "sfx_crash", 0.85);
      this.cameras.main.shake(300, 0.015);
      this.spawnSparks(this.trolleyX, L.groundY - 8, 28, 16752412);
      this.spawnFloatingText(this.trolleyX, L.groundY - 56, "GIRDER DROPPED! RESPAWNED", "#ff595e");
      this.drops++;
      this.score = Math.max(0, this.score - 120);
      if (this.carriedGirder) {
        if (this.stagedGirder) {
          this.girderQueue.unshift(this.stagedGirder);
        }
        this.stagedGirder = this.carriedGirder;
        this.carriedGirder = null;
      }
      this.cableVy = 0;
      this.brakeEngaged = false;
      this.hookY = L.hookMaxY - 12;
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 45,
          life: 0.35 + Math.random() * 0.35,
          maxLife: 0.7,
          color,
          size: 2.5 + Math.random() * 2.5
        });
      }
    }
    updateSparks(dt) {
      if (!this.particleGfx) return;
      this.particleGfx.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.vy += 260 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = Math.max(0, s.life / s.maxLife);
        this.particleGfx.fillStyle(s.color, alpha);
        this.particleGfx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
      }
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(import_phaser3.default.Math.Clamp(x, 120, this.layout.w - 120), y, msg, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: this.layout.isCompact ? "13px" : "15px",
        fontStyle: "bold",
        color,
        stroke: "#140e20",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 1250,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    refreshDynamicVisuals() {
      const L = this.layout;
      const g = this.dynamicGfx;
      if (!g) return;
      g.clear();
      if (this.sunsetTint) {
        const elapsedRatio = 1 - this.timeRemaining / this.shiftCfg.timeLimitSec;
        this.sunsetTint.setAlpha(0.06 + elapsedRatio * 0.28);
      }
      const activeTargetSpec = this.carriedGirder ?? this.stagedGirder;
      if (activeTargetSpec) {
        const fy = this.getFloorY(activeTargetSpec.targetFloor);
        const pulse = 0.55 + 0.4 * Math.sin(this.pulseTime * 5.2);
        const slotColor = this.carriedGirder ? 3725737 : 16758531;
        g.fillStyle(slotColor, 0.18 * pulse);
        g.fillRoundedRect(L.towerLeftX + 12, fy - 15, L.towerW - 24, 30, 5);
        g.lineStyle(2.5, slotColor, 0.85 * pulse);
        g.strokeRoundedRect(L.towerLeftX + 12, fy - 15, L.towerW - 24, 30, 5);
      }
      const trW = 34;
      const trH = 14;
      g.fillStyle(this.breakerTripped ? 16734558 : 2892864, 1);
      g.fillRoundedRect(this.trolleyX - trW / 2, L.jibY + 2, trW, trH, 3);
      g.lineStyle(2, this.brakeEngaged ? 16734558 : 16758531, 1);
      g.strokeRoundedRect(this.trolleyX - trW / 2, L.jibY + 2, trW, trH, 3);
      const cableColor = this.brakeEngaged ? 16734558 : this.breakerTripped ? 16752412 : 14410992;
      g.lineStyle(this.brakeEngaged ? 3.5 : 2.5, cableColor, 0.95);
      g.lineBetween(this.trolleyX, L.jibY + trH + 2, this.trolleyX, this.hookY);
      if (this.hookSprite) {
        this.hookSprite.setPosition(this.trolleyX, this.hookY);
      }
      if (this.carriedSprite && this.carriedTagText) {
        if (this.carriedGirder) {
          const texKey = this.carriedGirder.rusted ? "girder_rusted" : "girder_steel";
          if (this.carriedSprite.texture.key !== texKey) {
            this.carriedSprite.setTexture(texKey);
            this.carriedSprite.setScale((L.towerW - 22) / this.carriedSprite.width);
          }
          this.carriedSprite.setPosition(this.trolleyX, this.hookY + 24).setVisible(true);
          const rustIcon = this.carriedGirder.rusted ? "\u26A0RUST " : "";
          this.carriedTagText.setPosition(this.trolleyX, this.hookY - 22).setText(`${rustIcon}${this.currentEffectiveMassKg} kg \u2192 F${this.carriedGirder.targetFloor}`).setColor(this.carriedGirder.rusted ? "#ff9f1c" : "#ffd166").setVisible(true);
        } else {
          this.carriedSprite.setVisible(false);
          this.carriedTagText.setVisible(false);
        }
      }
      if (this.stagedSprite && this.stagedTagText) {
        if (this.stagedGirder) {
          const texKey = this.stagedGirder.rusted ? "girder_rusted" : "girder_steel";
          if (this.stagedSprite.texture.key !== texKey) {
            this.stagedSprite.setTexture(texKey);
            this.stagedSprite.setScale(
              Math.min(L.towerW - 22, L.stagingW - 14) / this.stagedSprite.width
            );
          }
          this.stagedSprite.setPosition(L.stagingX, L.groundY - 14).setVisible(true);
          const rustLbl = this.stagedGirder.rusted ? "\u26A0 RUSTED " : "";
          const hMeters = this.stagedGirder.targetFloor * this.shiftCfg.metersPerFloor;
          this.stagedTagText.setPosition(L.stagingX, L.groundY - 44).setText(`${rustLbl}${this.stagedGirder.massKg} kg \u2192 F${this.stagedGirder.targetFloor} (${hMeters}m)`).setColor(this.stagedGirder.rusted ? "#ff9f1c" : "#fff6e0").setVisible(true);
        } else {
          this.stagedSprite.setVisible(false);
          this.stagedTagText.setVisible(false);
        }
      }
      if (this.zeroWorkPill) {
        if (this.horizontalZeroWorkTimer > 0 && this.carriedGirder) {
          this.zeroWorkPill.setPosition(import_phaser3.default.Math.Clamp(this.trolleyX, 150, L.w - 150), L.jibY + 34).setVisible(true);
        } else {
          this.zeroWorkPill.setVisible(false);
        }
      }
      if (this.alertBanner) {
        if (this.breakerTripped && !this.brakeEngaged) {
          this.alertBanner.setText("\u26A1 BREAKER TRIPPED! SLAM E-BRAKE [E] TO FREEZE LOAD!").setBackgroundColor("#c1121fe8").setVisible(Math.sin(this.pulseTime * 16) > -0.3);
        } else if (this.brakeEngaged) {
          this.alertBanner.setText(
            this.breakerTripped ? `\u{1F512} E-BRAKE LOCKED \u2014 COOLING BREAKER (${Math.round(this.thermalPct)}%)` : "\u{1F512} E-BRAKE LOCKED \u2014 PRESS UP/DOWN OR [E] TO RESUME"
          ).setBackgroundColor("#7a280be8").setVisible(true);
        } else if (this.requiredPowerKw > this.ratedPowerKw) {
          this.alertBanner.setText(
            `\u26A0 MOTOR OVERLOAD! P=${this.requiredPowerKw.toFixed(1)} kW > ${this.ratedPowerKw.toFixed(0)} kW \u2014 SHIFT GEAR UP!`
          ).setBackgroundColor("#b54708e8").setVisible(true);
        } else {
          this.alertBanner.setVisible(false);
        }
      }
      this.refreshHUD();
    }
    refreshHUD() {
      const total = this.shiftCfg.girders.length;
      const deliv = this.deliveredFloors.size;
      if (this.shiftBadgeText) {
        this.shiftBadgeText.setText(
          `SHIFT ${this.shiftCfg.shiftNumber}  \u2022  ${deliv}/${total} GIRDERS  \u2022  SCORE ${this.score}`
        );
      }
      if (this.timerText && this.timerBarFill) {
        const mins = Math.floor(this.timeRemaining / 60);
        const secs = Math.floor(this.timeRemaining % 60);
        const ratio = import_phaser3.default.Math.Clamp(this.timeRemaining / this.shiftCfg.timeLimitSec, 0, 1);
        this.timerText.setText(`\u2600 ${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`);
        this.timerText.setColor(this.timeRemaining < 20 ? "#ff6b6b" : "#fff6e0");
        this.timerBarFill.width = Math.max(2, (this.timerBarMaxW - 4) * ratio);
        this.timerBarFill.setFillStyle(this.timeRemaining < 20 ? 16734558 : 16752412);
      }
      if (this.telemetryLeftText) {
        const hM = this.getHookHeightMeters();
        const massStr = this.carriedGirder ? `${this.currentEffectiveMassKg} kg` : "-- kg";
        const workStr = `${this.totalWorkKj.toFixed(0)} kJ`;
        const targetStr = this.carriedGirder ? `F${this.carriedGirder.targetFloor} (${this.carriedGirder.targetFloor * this.shiftCfg.metersPerFloor}m)` : this.stagedGirder ? `NEXT: F${this.stagedGirder.targetFloor}` : "DONE";
        this.telemetryLeftText.setText(
          `LOAD: ${massStr}   TGT: ${targetStr}
h: ${hM.toFixed(1)} m   W=mgh: ${workStr}
P = mgh/t = ${this.requiredPowerKw.toFixed(1)} kW`
        );
      }
      GEAR_ORDER.forEach((id) => {
        const entry = this.gearButtons.get(id);
        if (!entry) return;
        const g = MOTOR_GEARS[id];
        const active = this.activeGear === id;
        entry.bg.setFillStyle(active ? g.color : 2498363);
        entry.txt.setColor(active ? "#161124" : "#e5dfd3");
      });
      if (this.powerBarFill && this.telemetryPowerText) {
        const pRatio = import_phaser3.default.Math.Clamp(this.requiredPowerKw / Math.max(1, this.ratedPowerKw), 0, 1.35);
        const overloaded = this.requiredPowerKw > this.ratedPowerKw;
        this.powerBarFill.width = Math.max(2, (this.powerBarMaxW - 4) * Math.min(1, pRatio));
        this.powerBarFill.setFillStyle(overloaded ? 16734558 : pRatio > 0.8 ? 16758531 : 3725737);
        this.telemetryPowerText.setText(`P: ${this.requiredPowerKw.toFixed(1)} / ${this.ratedPowerKw.toFixed(0)} kW`).setColor(overloaded ? "#ff6b6b" : "#38d9a9");
      }
      if (this.thermalBarFill && this.thermalText) {
        const thRatio = import_phaser3.default.Math.Clamp(this.thermalPct / 100, 0, 1);
        this.thermalBarFill.width = Math.max(2, (this.thermalBarMaxW - 4) * thRatio);
        this.thermalBarFill.setFillStyle(
          this.breakerTripped || thRatio > 0.78 ? 16734558 : thRatio > 0.45 ? 16758531 : 3725737
        );
        this.thermalText.setText(
          this.breakerTripped ? `TRIPPED! ${Math.round(this.thermalPct)}%` : `THERMAL: ${Math.round(this.thermalPct)}%`
        ).setColor(this.breakerTripped || thRatio > 0.78 ? "#ff6b6b" : "#ffd166");
      }
      if (this.hookBtnTxt && this.hookBtnBg) {
        this.hookBtnTxt.setText(this.carriedGirder ? "PLACE\n[SPACE]" : "HOOK\n[SPACE]");
        this.hookBtnBg.setFillStyle(this.carriedGirder ? 1989706 : 2832981);
      }
      if (this.brakeBtnBg && this.brakeBtnTxt) {
        const flash = this.breakerTripped && !this.brakeEngaged && Math.sin(this.pulseTime * 18) > 0;
        this.brakeBtnBg.setFillStyle(this.brakeEngaged ? 14034984 : flash ? 16734558 : 6035492);
        this.brakeBtnTxt.setText(this.brakeEngaged ? "LOCKED\n[E]" : "E-BRAKE\n[E]");
      }
    }
    completeShift(won, reason) {
      if (this.finished) return;
      this.finished = true;
      AudioManager.stopWinchHum();
      if (won) {
        AudioManager.playSfx(this, "sfx_shift_clear", 0.8);
      } else {
        AudioManager.playSfx(this, "sfx_breaker_trip", 0.7);
      }
      const avgEff = this.efficiencySamples > 0 ? import_phaser3.default.Math.Clamp(this.efficiencyWeightedSum / this.efficiencySamples, 40, 100) : 85;
      const timeBonusPct = this.timeRemaining / this.shiftCfg.timeLimitSec * 100;
      const dropPenalty = this.drops * 12;
      const finalEff = import_phaser3.default.Math.Clamp(avgEff - dropPenalty, 30, 100);
      let stars = 0;
      if (won) {
        stars = 1;
        if (finalEff >= 75 && this.drops <= 1) stars = 2;
        if (finalEff >= this.shiftCfg.parEfficiency && timeBonusPct >= 20 && this.drops === 0) {
          stars = 3;
        }
      }
      const timeBonusScore = won ? Math.round(this.timeRemaining * 8) : 0;
      const totalScore = this.score + timeBonusScore + (won ? stars * 150 : 0);
      const creditsEarned = won ? Math.round(80 + stars * 45 + this.shiftCfg.shiftNumber * 20 + this.brakeSaves * 15) : Math.round(this.deliveredFloors.size * 20);
      const save = getCachedSave();
      const nextHighest = won ? Math.min(5, Math.max(save.highestShift, this.shiftCfg.shiftNumber + 1)) : save.highestShift;
      persistSaveData({
        ...save,
        highestShift: nextHighest,
        credits: save.credits + creditsEarned,
        bestScore: Math.max(save.bestScore, totalScore)
      });
      const result = {
        shiftNumber: this.shiftCfg.shiftNumber,
        shiftName: this.shiftCfg.name,
        won,
        reason,
        delivered: this.deliveredFloors.size,
        totalGirders: this.shiftCfg.girders.length,
        timeRemainingSec: this.timeRemaining,
        timeLimitSec: this.shiftCfg.timeLimitSec,
        totalWorkKj: this.totalWorkKj,
        peakPowerKw: this.peakPowerKw,
        efficiencyPct: finalEff,
        brakeSaves: this.brakeSaves,
        drops: this.drops,
        stars,
        creditsEarned,
        scoreEarned: totalScore
      };
      this.time.delayedCall(550, () => {
        if (this.scene.isActive("PlayScene")) {
          this.scene.start("ShiftSummaryScene", result);
        }
      });
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state = {
        screen: this.finished ? "gameover" : "playing",
        shift: this.shiftCfg.shiftNumber,
        score: this.score,
        lives: Math.max(0, 3 - this.drops),
        credits: getCachedSave().credits,
        delivered: this.deliveredFloors.size,
        totalGirders: this.shiftCfg.girders.length,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        thermalPct: Math.round(this.thermalPct),
        breakerTripped: this.breakerTripped,
        brakeEngaged: this.brakeEngaged,
        activeGear: this.activeGear,
        requiredPowerKw: Math.round(this.requiredPowerKw * 10) / 10,
        ratedPowerKw: Math.round(this.ratedPowerKw * 10) / 10,
        workDoneKj: Math.round(this.totalWorkKj * 10) / 10,
        carryingGirder: Boolean(this.carriedGirder),
        player: {
          x: Math.round(this.trolleyX),
          y: Math.round(this.hookY),
          heightMeters: Math.round(this.getHookHeightMeters() * 10) / 10
        }
      };
    }
  };

  // src/scenes/ShiftSummaryScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var ShiftSummaryScene = class extends import_phaser4.default.Scene {
    result;
    resizeHandler;
    _transitioning = false;
    constructor() {
      super({ key: "ShiftSummaryScene" });
    }
    init(data) {
      this._transitioning = false;
      this.result = {
        shiftNumber: data?.shiftNumber ?? 1,
        shiftName: data?.shiftName ?? "Golden Hour Framing",
        won: data?.won ?? true,
        reason: data?.reason ?? "SHIFT COMPLETE",
        delivered: data?.delivered ?? 3,
        totalGirders: data?.totalGirders ?? 3,
        timeRemainingSec: data?.timeRemainingSec ?? 42,
        timeLimitSec: data?.timeLimitSec ?? 95,
        totalWorkKj: data?.totalWorkKj ?? 485,
        peakPowerKw: data?.peakPowerKw ?? 24.5,
        efficiencyPct: data?.efficiencyPct ?? 88,
        brakeSaves: data?.brakeSaves ?? 0,
        drops: data?.drops ?? 0,
        stars: data?.stars ?? 3,
        creditsEarned: data?.creditsEarned ?? 215,
        scoreEarned: data?.scoreEarned ?? 1450
      };
    }
    create() {
      AudioManager.stopWinchHum();
      if (window.game) {
        window.game.state.screen = this.result.won ? "summary" : "gameover";
        window.game.state.score = this.result.scoreEarned;
        window.game.state.credits = getCachedSave().credits;
      }
      this.buildUI();
      this.resizeHandler = () => {
        if (!this.scene.isActive("ShiftSummaryScene")) return;
        this.buildUI();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    buildUI() {
      this.children.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const isCompact = w < 900 || h < 480;
      const save = getCachedSave();
      const bg = this.add.image(w / 2, h / 2, "skyline_sunset");
      bg.setScale(Math.max(w / bg.width, h / bg.height));
      this.add.rectangle(w / 2, h / 2, w, h, 1183005, 0.72);
      const panelW = Math.min(780, w - 32);
      const panelH = Math.min(isCompact ? h - 24 : 520, h - 24);
      const px = w / 2 - panelW / 2;
      const py = h / 2 - panelH / 2;
      const card = this.add.graphics();
      card.fillStyle(1577766, 0.94);
      card.fillRoundedRect(px, py, panelW, panelH, 14);
      card.lineStyle(3, this.result.won ? 16758531 : 16734558, 1);
      card.strokeRoundedRect(px, py, panelW, panelH, 14);
      const headerTitle = this.result.won ? `SHIFT ${this.result.shiftNumber} COMPLETE!` : `SUNSET DEADLINE MISSED`;
      this.add.text(w / 2, py + (isCompact ? 26 : 34), headerTitle, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "24px" : "32px",
        fontStyle: "bold",
        color: this.result.won ? "#ffd166" : "#ff6b6b"
      }).setOrigin(0.5);
      const starsStr = this.result.won ? "\u2605".repeat(this.result.stars) + "\u2606".repeat(3 - this.result.stars) : this.result.reason;
      this.add.text(w / 2, py + (isCompact ? 54 : 68), starsStr, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "18px" : "22px",
        fontStyle: "bold",
        color: this.result.won ? "#ffb703" : "#e5dfd3"
      }).setOrigin(0.5);
      const statsY = py + (isCompact ? 86 : 112);
      const stats = [
        { label: "GIRDERS", val: `${this.result.delivered}/${this.result.totalGirders}` },
        { label: "WORK (W=mgh)", val: `${this.result.totalWorkKj.toFixed(0)} kJ` },
        { label: "PEAK POWER", val: `${this.result.peakPowerKw.toFixed(1)} kW` },
        { label: "EFFICIENCY", val: `${Math.round(this.result.efficiencyPct)}%` },
        { label: "CREDITS", val: `+\u26A1${this.result.creditsEarned}` }
      ];
      const colW = (panelW - 40) / stats.length;
      stats.forEach((st, i) => {
        const sx = px + 20 + colW * i + colW / 2;
        this.add.rectangle(sx, statsY + 22, colW - 8, isCompact ? 46 : 56, 2432570, 0.95).setStrokeStyle(1.5, 4537187);
        this.add.text(sx, statsY + (isCompact ? 11 : 13), st.label, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? "10px" : "11px",
          fontStyle: "bold",
          color: "#a9a2be"
        }).setOrigin(0.5);
        this.add.text(sx, statsY + (isCompact ? 31 : 36), st.val, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? "14px" : "16px",
          fontStyle: "bold",
          color: i === 4 ? "#38d9a9" : "#fff6e0"
        }).setOrigin(0.5);
      });
      const shopHeaderY = statsY + (isCompact ? 62 : 76);
      this.add.text(px + 24, shopHeaderY, "MOTOR TUNING BAY", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: isCompact ? "15px" : "18px",
        fontStyle: "bold",
        color: "#ffb703"
      }).setOrigin(0, 0.5);
      this.add.text(px + panelW - 24, shopHeaderY, `BANK: \u26A1${save.credits}`, {
        fontFamily: '"Space Mono", monospace',
        fontSize: isCompact ? "14px" : "16px",
        fontStyle: "bold",
        color: "#38d9a9"
      }).setOrigin(1, 0.5);
      const cardStartY = shopHeaderY + (isCompact ? 16 : 22);
      const upCardW = (panelW - 56) / 3;
      const upCardH = isCompact ? Math.max(96, panelH - (cardStartY - py) - 70) : 168;
      UPGRADES.forEach((up, idx) => {
        const ux = px + 20 + idx * (upCardW + 8);
        const lvl = save.upgrades[up.key];
        const maxed = lvl >= up.maxLevel;
        const cost = maxed ? 0 : up.costs[lvl];
        const canAfford = !maxed && save.credits >= cost;
        const box = this.add.graphics();
        box.fillStyle(2301238, 0.96);
        box.fillRoundedRect(ux, cardStartY, upCardW, upCardH, 10);
        box.lineStyle(2, canAfford ? 3725737 : 4537187, 1);
        box.strokeRoundedRect(ux, cardStartY, upCardW, upCardH, 10);
        this.add.text(ux + 12, cardStartY + 12, up.name, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: isCompact ? "13px" : "16px",
          fontStyle: "bold",
          color: "#fff6e0",
          wordWrap: { width: upCardW - 24 }
        });
        for (let p = 0; p < up.maxLevel; p++) {
          this.add.rectangle(
            ux + 18 + p * 22,
            cardStartY + (isCompact ? 38 : 44),
            16,
            6,
            p < lvl ? 16758531 : 3813970
          );
        }
        if (!isCompact) {
          this.add.text(ux + 12, cardStartY + 58, up.desc, {
            fontFamily: '"Chakra Petch", sans-serif',
            fontSize: "13px",
            color: "#c9c1db",
            wordWrap: { width: upCardW - 24 }
          });
        }
        const buyBtnY = cardStartY + upCardH - (isCompact ? 22 : 28);
        const buyBtn = this.add.container(ux + upCardW / 2, buyBtnY);
        const buyW = upCardW - 24;
        const buyH = isCompact ? 32 : 36;
        const buyBg = this.add.rectangle(
          0,
          0,
          buyW,
          buyH,
          maxed ? 3419466 : canAfford ? 3725737 : 3813970
        ).setStrokeStyle(1.5, canAfford ? 10747874 : 5655669);
        const buyLbl = this.add.text(0, 0, maxed ? "MAXED" : `UPGRADE \u26A1${cost}`, {
          fontFamily: '"Space Mono", monospace',
          fontSize: isCompact ? "12px" : "13px",
          fontStyle: "bold",
          color: maxed ? "#948cab" : canAfford ? "#111820" : "#948cab"
        }).setOrigin(0.5);
        buyBtn.add([buyBg, buyLbl]);
        if (canAfford) {
          buyBtn.setSize(buyW, buyH);
          buyBtn.setInteractive({ useHandCursor: true });
          buyBtn.on("pointerdown", () => this.purchaseUpgrade(up.key, cost));
        }
      });
      const footerY = py + panelH - (isCompact ? 30 : 38);
      const hasNext = this.result.won && this.result.shiftNumber < SHIFTS.length;
      const primaryLabel = hasNext ? `NEXT: SHIFT ${this.result.shiftNumber + 1}` : this.result.won ? "REPLAY SHIFT 5" : `RETRY SHIFT ${this.result.shiftNumber}`;
      this.makeActionButton(w / 2 + 95, footerY, 210, isCompact ? 40 : 46, primaryLabel, 16758531, "#191326", () => {
        if (this._transitioning) return;
        this._transitioning = true;
        AudioManager.playSfx(this, "sfx_switch", 0.5);
        const nextShift = hasNext ? this.result.shiftNumber + 1 : this.result.shiftNumber;
        this.scene.start("PlayScene", { shiftNumber: nextShift });
      });
      this.makeActionButton(w / 2 - 115, footerY, 160, isCompact ? 40 : 46, "TITLE MENU", 2892866, "#fff6e0", () => {
        if (this._transitioning) return;
        this._transitioning = true;
        AudioManager.playSfx(this, "sfx_switch", 0.45);
        this.scene.start("TitleScene");
      });
    }
    purchaseUpgrade(key, cost) {
      const save = getCachedSave();
      if (save.credits < cost || save.upgrades[key] >= 3) return;
      AudioManager.playSfx(this, "sfx_place", 0.55);
      persistSaveData({
        ...save,
        credits: save.credits - cost,
        upgrades: {
          ...save.upgrades,
          [key]: save.upgrades[key] + 1
        }
      });
      this.buildUI();
    }
    makeActionButton(x, y, w, h, label, fill, textColor, onClick) {
      const c = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, w, h, fill).setStrokeStyle(2, 16765286);
      const txt = this.add.text(0, 0, label, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        fontStyle: "bold",
        color: textColor
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", onClick);
      return c;
    }
  };

  // src/main.ts
  var initialState = {
    screen: "title",
    shift: 1,
    score: 0,
    lives: 3,
    credits: 0,
    delivered: 0,
    totalGirders: 3,
    timeRemaining: 95,
    thermalPct: 0,
    breakerTripped: false,
    brakeEngaged: false,
    activeGear: "eco",
    requiredPowerKw: 0,
    ratedPowerKw: 10,
    workDoneKj: 0,
    carryingGirder: false,
    player: { x: 0, y: 0, heightMeters: 0 }
  };
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1b1628",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, TitleScene, PlayScene, ShiftSummaryScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once(import_phaser5.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  registerAutoSave();
  window.game = {
    state: initialState,
    sim(seconds) {
      const play = game.scene.getScene("PlayScene");
      if (play && game.scene.isActive("PlayScene")) {
        play.simStep(seconds);
      }
    },
    pause() {
      const play = game.scene.getScene("PlayScene");
      if (play && game.scene.isActive("PlayScene")) {
        play.setPaused(true);
      }
    },
    resume() {
      const play = game.scene.getScene("PlayScene");
      if (play && game.scene.isActive("PlayScene")) {
        play.setPaused(false);
      }
    },
    startShift(shiftNum = 1) {
      game.scene.stop("TitleScene");
      game.scene.stop("ShiftSummaryScene");
      game.scene.start("PlayScene", { shiftNumber: shiftNum });
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZ4aWRmZy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3lzdGVtcy9BdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3NoaWZ0cy50cyIsICIuLi9zcmMvc2NlbmVzL1BsYXlTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1NoaWZ0U3VtbWFyeVNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBQbGF5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9QbGF5U2NlbmUnO1xuaW1wb3J0IHsgU2hpZnRTdW1tYXJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TaGlmdFN1bW1hcnlTY2VuZSc7XG5pbXBvcnQgeyByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBpbml0aWFsU3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90ID0ge1xuICBzY3JlZW46ICd0aXRsZScsXG4gIHNoaWZ0OiAxLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIGNyZWRpdHM6IDAsXG4gIGRlbGl2ZXJlZDogMCxcbiAgdG90YWxHaXJkZXJzOiAzLFxuICB0aW1lUmVtYWluaW5nOiA5NSxcbiAgdGhlcm1hbFBjdDogMCxcbiAgYnJlYWtlclRyaXBwZWQ6IGZhbHNlLFxuICBicmFrZUVuZ2FnZWQ6IGZhbHNlLFxuICBhY3RpdmVHZWFyOiAnZWNvJyxcbiAgcmVxdWlyZWRQb3dlckt3OiAwLFxuICByYXRlZFBvd2VyS3c6IDEwLFxuICB3b3JrRG9uZUtqOiAwLFxuICBjYXJyeWluZ0dpcmRlcjogZmFsc2UsXG4gIHBsYXllcjogeyB4OiAwLCB5OiAwLCBoZWlnaHRNZXRlcnM6IDAgfSxcbn07XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzFiMTYyOCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgUGxheVNjZW5lLCBTaGlmdFN1bW1hcnlTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG5yZWdpc3RlckF1dG9TYXZlKCk7XG5cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZTogaW5pdGlhbFN0YXRlLFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGxheSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1BsYXlTY2VuZScpIGFzIFBsYXlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAocGxheSAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgcGxheS5zaW1TdGVwKHNlY29uZHMpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3QgcGxheSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1BsYXlTY2VuZScpIGFzIFBsYXlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAocGxheSAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgcGxheS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfVxuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgY29uc3QgcGxheSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1BsYXlTY2VuZScpIGFzIFBsYXlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAocGxheSAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgcGxheS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH1cbiAgfSxcbiAgc3RhcnRTaGlmdChzaGlmdE51bSA9IDEpOiB2b2lkIHtcbiAgICBnYW1lLnNjZW5lLnN0b3AoJ1RpdGxlU2NlbmUnKTtcbiAgICBnYW1lLnNjZW5lLnN0b3AoJ1NoaWZ0U3VtbWFyeVNjZW5lJyk7XG4gICAgZ2FtZS5zY2VuZS5zdGFydCgnUGxheVNjZW5lJywgeyBzaGlmdE51bWJlcjogc2hpZnROdW0gfSk7XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9NYW5hZ2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgX2Jvb3RlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuX2Jvb3RlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgxYjE2MjgpO1xuICAgIGJnLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjYpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCBiYXJXLCAxNCwgMHgyYzI1M2QpLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZiNzAzKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIGJhclcgLyAyICsgMiwgaGVpZ2h0IC8gMiArIDI0LCAyLCAxMCwgMHhmZmI3MDMpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyIC0gMTQsICdMT0FESU5HIFNLWUxJTkUgQ1JBTkUuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2OiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAoYmFyVyAtIDQpICogdik7XG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxhYmVsLnNldFRleHQoJ0NBTElCUkFUSU5HIFdJTkNILi4uJyk7XG4gICAgICBiYXJCZy5zZXRBbHBoYSgwLjcpO1xuICAgIH0pO1xuXG4gICAgLy8gUmFzdGVyIGFydCBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NreWxpbmVfc3Vuc2V0JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9za3lsaW5lX3N1bnNldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYW5lX2NhYicsICdhc3NldHMvc3ByaXRlcy9jcmFuZV9jYWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmFuZV9ob29rJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYW5lX2hvb2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnaXJkZXJfc3RlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvZ2lyZGVyX3N0ZWVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2lyZGVyX3J1c3RlZCcsICdhc3NldHMvc3ByaXRlcy9naXJkZXJfcnVzdGVkLnBuZycpO1xuXG4gICAgLy8gQXVkaW8gYXNzZXRzXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fc2t5bGluZScsICdhc3NldHMvYXVkaW8vYmdtX3NreWxpbmUubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfaG9vaycsICdhc3NldHMvYXVkaW8vc2Z4X2hvb2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGxhY2UnLCAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9icmVha2VyX3RyaXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9icmVha2VyX3RyaXAud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYnJha2Vfc2xhbScsICdhc3NldHMvYXVkaW8vc2Z4X2JyYWtlX3NsYW0ud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY3Jhc2gnLCAnYXNzZXRzL2F1ZGlvL3NmeF9jcmFzaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zd2l0Y2gnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zd2l0Y2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc2hpZnRfY2xlYXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9zaGlmdF9jbGVhci53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ydXN0X2NyZWFrJywgJ2Fzc2V0cy9hdWRpby9zZnhfcnVzdF9jcmVhay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93aW5jaF9sb29wJywgJ2Fzc2V0cy9hdWRpby9zZnhfd2luY2hfbG9vcC53YXYnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX2Jvb3RlZCkgcmV0dXJuO1xuICAgIHRoaXMuX2Jvb3RlZCA9IHRydWU7XG5cbiAgICBjb25zdCBmb250c1JlYWR5ID1cbiAgICAgIHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgZG9jdW1lbnQuZm9udHM/LnJlYWR5XG4gICAgICAgID8gUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICAgICAgXSlcbiAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIHZvaWQgUHJvbWlzZS5hbGwoW2ZvbnRzUmVhZHksIGxvYWRTYXZlRGF0YSgpXSkudGhlbigoKSA9PiB7XG4gICAgICBBdWRpb01hbmFnZXIuaW5pdCh0aGlzKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NreWxpbmVfaG9pc3Rfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoZXN0U2hpZnQ6IDEsXG4gIGNyZWRpdHM6IDAsXG4gIGJlc3RTY29yZTogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxuICB1cGdyYWRlczoge1xuICAgIHdhdHRhZ2U6IDAsXG4gICAgY29vbGluZzogMCxcbiAgICB0cm9sbGV5OiAwLFxuICB9LFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCB1cFJhdyA9IChvYmoudXBncmFkZXMgJiYgdHlwZW9mIG9iai51cGdyYWRlcyA9PT0gJ29iamVjdCdcbiAgICA/IG9iai51cGdyYWRlc1xuICAgIDoge30pIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBjbGFtcEx2bCA9ICh2OiB1bmtub3duKSA9PlxuICAgIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IoTnVtYmVyKHYpKSkpIDogMDtcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaGVzdFNoaWZ0OiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hlc3RTaGlmdClcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNSwgTWF0aC5mbG9vcihOdW1iZXIob2JqLmhpZ2hlc3RTaGlmdCkpKSlcbiAgICAgIDogMSxcbiAgICBjcmVkaXRzOiBOdW1iZXIuaXNGaW5pdGUob2JqLmNyZWRpdHMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIob2JqLmNyZWRpdHMpKSkgOiAwLFxuICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0U2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIob2JqLmJlc3RTY29yZSkpKSA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgICB1cGdyYWRlczoge1xuICAgICAgd2F0dGFnZTogY2xhbXBMdmwodXBSYXcud2F0dGFnZSksXG4gICAgICBjb29saW5nOiBjbGFtcEx2bCh1cFJhdy5jb29saW5nKSxcbiAgICAgIHRyb2xsZXk6IGNsYW1wTHZsKHVwUmF3LnRyb2xsZXkpLFxuICAgIH0sXG4gIH07XG59XG5cbmxldCBjYWNoZWRTYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FjaGVkU2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxTYXZlRGF0YT4oU0FWRV9LRVksIHVuZGVmaW5lZCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBjYWNoZWRTYXZlID0gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGNhY2hlZFNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgIH1cbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICBjYWNoZWRTYXZlID0gcmF3U3RyID8gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3U3RyKSkgOiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KFNBVkVfS0VZKTtcbiAgICBjYWNoZWRTYXZlID0gbWVtID8gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UobWVtKSkgOiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShuZXh0OiBTYXZlRGF0YSk6IHZvaWQge1xuICBjYWNoZWRTYXZlID0gc2FuaXRpemVTYXZlKG5leHQpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdm9pZCBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2FjaGVkU2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2FjaGVkU2F2ZSkpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNhY2hlZFNhdmUpKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZSgpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoIXN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHJldHVybiAoKSA9PiB7fTtcbiAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBjYWNoZWRTYXZlIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICApO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuY2xhc3MgQXVkaW9NYW5hZ2VyQ2xhc3Mge1xuICBwcml2YXRlIHNvdW5kTWdyPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgYmdtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSB3aW5jaExvb3A/OiBQaGFzZXIuU291bmQuQmFzZVNvdW5kO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5pdChzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMubXV0ZWQgPSBnZXRDYWNoZWRTYXZlKCkubXV0ZWQ7XG4gICAgdGhpcy5zb3VuZE1nci5tdXRlID0gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbShzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG5cbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgY29uc3Qgd2ViQXVkaW8gPSB0aGlzLnNvdW5kTWdyIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICAgIGlmICh3ZWJBdWRpby5jb250ZXh0ICYmIHdlYkF1ZGlvLmNvbnRleHQuc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgd2ViQXVkaW8uY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbSAmJiBzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9za3lsaW5lJykpIHtcbiAgICAgIHRoaXMuYmdtID0gc2NlbmUuc291bmQuYWRkKCdiZ21fc2t5bGluZScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4IH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIEF1dG9wbGF5IHBvbGljeSB3aWxsIHJldHJ5IG9uIG5leHQgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLnNvdW5kTWdyKSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh7IC4uLnNhdmUsIG11dGVkOiB0aGlzLm11dGVkIH0pO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgICBrZXk6IHN0cmluZyxcbiAgICB2b2x1bWUgPSAwLjU1LFxuICAgIHJhdGUgPSAxLjBcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBjb250ZXh0IGVycm9ycyBiZWZvcmUgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVXaW5jaEh1bShcbiAgICBzY2VuZTogUGhhc2VyLlNjZW5lLFxuICAgIGFjdGl2ZTogYm9vbGVhbixcbiAgICBsb2FkUmF0aW86IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBpZiAoIXNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnc2Z4X3dpbmNoX2xvb3AnKSkgcmV0dXJuO1xuICAgIGlmICghdGhpcy53aW5jaExvb3ApIHtcbiAgICAgIHRoaXMud2luY2hMb29wID0gc2NlbmUuc291bmQuYWRkKCdzZnhfd2luY2hfbG9vcCcsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGFjdGl2ZSAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAoIXRoaXMud2luY2hMb29wLmlzUGxheWluZykge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMud2luY2hMb29wLnBsYXkoKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMS42LCBsb2FkUmF0aW8pKTtcbiAgICAgIGNvbnN0IHdlYlNvdW5kID0gdGhpcy53aW5jaExvb3AgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQ7XG4gICAgICBpZiAodHlwZW9mIHdlYlNvdW5kLnNldFZvbHVtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICB3ZWJTb3VuZC5zZXRWb2x1bWUoMC4wOCArIGNsYW1wZWQgKiAwLjE2KTtcbiAgICAgIH1cbiAgICAgIGlmICh0eXBlb2Ygd2ViU291bmQuc2V0UmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICB3ZWJTb3VuZC5zZXRSYXRlKDAuODUgKyBjbGFtcGVkICogMC41NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLndpbmNoTG9vcC5pc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMud2luY2hMb29wLnN0b3AoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RvcFdpbmNoSHVtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLndpbmNoTG9vcCAmJiB0aGlzLndpbmNoTG9vcC5pc1BsYXlpbmcpIHtcbiAgICAgIHRoaXMud2luY2hMb29wLnN0b3AoKTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IEF1ZGlvTWFuYWdlciA9IG5ldyBBdWRpb01hbmFnZXJDbGFzcygpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTSElGVFMgfSBmcm9tICcuLi9kYXRhL3NoaWZ0cyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9zeXN0ZW1zL0F1ZGlvTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBfc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNoaWZ0ID0gMTtcbiAgcHJpdmF0ZSB1aVJvb3Q/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN3YXlHcm91cD86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3dheVRpbWUgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzaGlmdE51bWJlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5fc3RhcnRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgIHRoaXMuc2VsZWN0ZWRTaGlmdCA9IGRhdGE/LnNoaWZ0TnVtYmVyXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKFNISUZUUy5sZW5ndGgsIGRhdGEuc2hpZnROdW1iZXIpKVxuICAgICAgOiBNYXRoLm1heCgxLCBNYXRoLm1pbihTSElGVFMubGVuZ3RoLCBzYXZlLmhpZ2hlc3RTaGlmdCkpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBBdWRpb01hbmFnZXIuaW5pdCh0aGlzKTtcbiAgICBBdWRpb01hbmFnZXIuc3RvcFdpbmNoSHVtKCk7XG5cbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zaGlmdCA9IHRoaXMuc2VsZWN0ZWRTaGlmdDtcbiAgICB9XG5cbiAgICB0aGlzLmJ1aWxkU2NlbmUoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnVGl0bGVTY2VuZScpKSByZXR1cm47XG4gICAgICB0aGlzLmJ1aWxkU2NlbmUoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMubGF1bmNoU2VsZWN0ZWRTaGlmdCgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMubGF1bmNoU2VsZWN0ZWRTaGlmdCgpKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2NlbmUoKTogdm9pZCB7XG4gICAgdGhpcy5jaGlsZHJlbi5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ4MDtcblxuICAgIC8vIDEuIEdvbGRlbi1ob3VyIHNreWxpbmUgYmFja2Ryb3AgKGNvdmVyLWZpdClcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ3NreWxpbmVfc3Vuc2V0Jyk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyBiZy53aWR0aCwgaCAvIGJnLmhlaWdodCk7XG4gICAgYmcuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBXYXJtIGdvbGRlbiBhdG1vc3BoZXJpYyB2aWduZXR0ZVxuICAgIGNvbnN0IGdyYWQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGdyYWQuZmlsbFN0eWxlKDB4MTQwZDFlLCAwLjM2KTtcbiAgICBncmFkLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gMi4gTGl2ZSBhbmltYXRlZCBjcmFuZSBsYXR0aWNlIHNpbGhvdWV0dGUgKyBnbGFzcyBza3ktY2FiIG9uIGxlZnRcbiAgICBjb25zdCBtYXN0WCA9IE1hdGgubWF4KDQ0LCB3ICogMC4xMSk7XG4gICAgY29uc3QgamliWSA9IE1hdGgubWF4KDQ2LCBoICogMC4xNSk7XG4gICAgY29uc3QgY3JhbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd0xhdHRpY2VNYXN0KGNyYW5lR2Z4LCBtYXN0WCwgamliWSwgaCk7XG4gICAgdGhpcy5kcmF3TGF0dGljZUppYihjcmFuZUdmeCwgbWFzdFggLSA0MCwgamliWSwgdyAqIDAuODYpO1xuXG4gICAgLy8gQ3JhbmUgZ2xhc3Mgc2t5LWNhYiBtb3VudGVkIGF0IG1hc3QtamliIGp1bmN0aW9uXG4gICAgY29uc3QgY2FiID0gdGhpcy5hZGQuaW1hZ2UobWFzdFggKyAyNiwgamliWSArIDQ2LCAnY3JhbmVfY2FiJyk7XG4gICAgY29uc3QgY2FiU2NhbGUgPSBNYXRoLm1pbigwLjI4LCAoaCAqIDAuMjQpIC8gY2FiLmhlaWdodCk7XG4gICAgY2FiLnNldFNjYWxlKGNhYlNjYWxlKTtcblxuICAgIC8vIFN3YXlpbmcgc3VzcGVuZGVkIGdpcmRlciBvbiByaWdodC1jZW50ZXIgZm9yIGxpdmUgYXRtb3NwaGVyaWMgbW90aW9uXG4gICAgY29uc3QgdHJvbGxleVggPSB3ICogMC43ODtcbiAgICBjb25zdCBjYWJsZUxlbiA9IE1hdGgubWF4KDYwLCBoICogMC4yMik7XG4gICAgdGhpcy5zd2F5R3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIodHJvbGxleVgsIGppYlkgKyAxMik7XG5cbiAgICBjb25zdCBjYWJsZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCBjYWJsZUxlbiAvIDIsIDMsIGNhYmxlTGVuLCAweDI2MjMzNik7XG4gICAgY29uc3QgaG9vayA9IHRoaXMuYWRkLmltYWdlKDAsIGNhYmxlTGVuLCAnY3JhbmVfaG9vaycpO1xuICAgIGNvbnN0IGhvb2tTY2FsZSA9IE1hdGgubWluKDAuMjQsIChoICogMC4xNCkgLyBob29rLmhlaWdodCk7XG4gICAgaG9vay5zZXRTY2FsZShob29rU2NhbGUpLnNldE9yaWdpbigwLjUsIDAuMTUpO1xuXG4gICAgY29uc3QgZ2lyZGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgY2FibGVMZW4gKyBob29rLmRpc3BsYXlIZWlnaHQgKiAwLjkyLCAnZ2lyZGVyX3N0ZWVsJyk7XG4gICAgY29uc3QgZ2lyZGVyU2NhbGUgPSBNYXRoLm1pbigwLjM2LCAodyAqIDAuMikgLyBnaXJkZXIud2lkdGgpO1xuICAgIGdpcmRlci5zZXRTY2FsZShnaXJkZXJTY2FsZSk7XG5cbiAgICB0aGlzLnN3YXlHcm91cC5hZGQoW2NhYmxlLCBob29rLCBnaXJkZXJdKTtcblxuICAgIC8vIDMuIFRpdGxlICYgQ1RBIFVJIGNlbnRlcmVkIGNsZWFubHkgb3ZlciBvcGVuIHNreVxuICAgIHRoaXMudWlSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGggKiAwLjU7XG5cbiAgICAvLyBJbmR1c3RyaWFsIGJhZGdlIGhlYWRlciBwbGF0ZVxuICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWluKDYyMCwgdyAtIDQ4KTtcbiAgICBjb25zdCBwbGF0ZUggPSBpc0NvbXBhY3QgPyBNYXRoLm1pbigzMTAsIGggLSAzMikgOiAzNzA7XG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXRlLmZpbGxTdHlsZSgweDE2MTIyNCwgMC44Mik7XG4gICAgcGxhdGUuZmlsbFJvdW5kZWRSZWN0KGN4IC0gcGxhdGVXIC8gMiwgY3kgLSBwbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgMTQpO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgzLCAweGZmYjcwMywgMC45Mik7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwbGF0ZVcgLyAyLCBjeSAtIHBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCAxNCk7XG4gICAgLy8gSGF6YXJkIGNvcm5lciBhY2NlbnQgYmFyXG4gICAgcGxhdGUuZmlsbFN0eWxlKDB4ZmZiNzAzLCAxKTtcbiAgICBwbGF0ZS5maWxsUmVjdChjeCAtIHBsYXRlVyAvIDIgKyAyMCwgY3kgLSBwbGF0ZUggLyAyLCBwbGF0ZVcgLSA0MCwgNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHBsYXRlKTtcblxuICAgIGNvbnN0IHRvcFkgPSBjeSAtIHBsYXRlSCAvIDI7XG5cbiAgICBjb25zdCBrdGFnID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGlzQ29tcGFjdCA/IDI0IDogMzApLCAnSFMgUEhZU0lDUyAgXHUyMDIyICBXT1JLICYgUE9XRVIgU0lNJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGlzQ29tcGFjdCA/IDYyIDogNzgpLCAnU0tZTElORSBIT0lTVCBTSElGVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzM0cHgnIDogJzQ4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMTEyNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBmb3JtdWxhUGxhdGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShjeCwgdG9wWSArIChpc0NvbXBhY3QgPyAxMDQgOiAxMjgpLCBNYXRoLm1pbihwbGF0ZVcgLSA1MCwgNDYwKSwgaXNDb21wYWN0ID8gMzAgOiAzNCwgMHgyNjFmM2IsIDAuOTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDM4ZDlhOSwgMC43KTtcbiAgICBjb25zdCBmb3JtdWxhVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9wWSArIChpc0NvbXBhY3QgPyAxMDQgOiAxMjgpLCAnVyA9IEYgZCBjb3MgXHUwM0I4ICAgIHwgICAgUCA9IFcgLyB0ID0gbWdoIC8gdCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhkOWE5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBjb25zdCBkZXNjQ29weSA9IGlzVG91Y2hcbiAgICAgID8gJ01hdGNoIG1vdG9yIGtXIHRvIGdpcmRlciBtYXNzICYgaGVpZ2h0IGJlZm9yZSBzdW5zZXQuXFxuSG9yaXpvbnRhbCB0cm9sbGV5ID0gMCBKIGdyYXZpdHkgd29yay4gU2xhbSBFLUJSQUtFIGlmIG92ZXJsb2FkZWQhJ1xuICAgICAgOiAnTW92ZSBbV0FTRCAvIEFycm93c10gIFx1MjAyMiAgTW90b3IgR2VhciBbMS8yLzNdICBcdTIwMjIgIEhvb2sgW1NQQUNFXSAgXHUyMDIyICBFLUJyYWtlIFtFXVxcbk1hdGNoIG1vdG9yIHdhdHRhZ2UgdG8gZ2lyZGVyIHdlaWdodCAmIGxpZnQgc3BlZWQgYmVmb3JlIHN1bnNldCEnO1xuXG4gICAgY29uc3QgZGVzYyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9wWSArIChpc0NvbXBhY3QgPyAxNDggOiAxNzgpLCBkZXNjQ29weSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2U1ZGZkMycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwbGF0ZVcgLSA0NCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudWlSb290LmFkZChba3RhZywgdGl0bGUsIGZvcm11bGFQbGF0ZSwgZm9ybXVsYVRleHQsIGRlc2NdKTtcblxuICAgIC8vIFNoaWZ0IHNlbGVjdG9yIHJvd1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3Qgc2hpZnRDZmcgPSBTSElGVFNbdGhpcy5zZWxlY3RlZFNoaWZ0IC0gMV07XG4gICAgY29uc3Qgc2VsWSA9IHRvcFkgKyAoaXNDb21wYWN0ID8gMTk2IDogMjMyKTtcblxuICAgIGNvbnN0IHNoaWZ0SW5mbyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIHNlbFksXG4gICAgICAgIGBTSElGVCAke3NoaWZ0Q2ZnLnNoaWZ0TnVtYmVyfTogJHtzaGlmdENmZy5uYW1lLnRvVXBwZXJDYXNlKCl9ICAoJHtzaGlmdENmZy5naXJkZXJzLmxlbmd0aH0gR2lyZGVycyBcdTIwMjIgJHtzaGlmdENmZy50aW1lTGltaXRTZWN9cylgLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZChzaGlmdEluZm8pO1xuXG4gICAgaWYgKHNhdmUuaGlnaGVzdFNoaWZ0ID4gMSkge1xuICAgICAgY29uc3QgcHJldkJ0biA9IHRoaXMubWFrZU1pbmlCdXR0b24oY3ggLSBwbGF0ZVcgKiAwLjM4LCBzZWxZLCAnXHUyNUMwJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdGVkU2hpZnQgPSB0aGlzLnNlbGVjdGVkU2hpZnQgPiAxID8gdGhpcy5zZWxlY3RlZFNoaWZ0IC0gMSA6IHNhdmUuaGlnaGVzdFNoaWZ0O1xuICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3N3aXRjaCcsIDAuNCk7XG4gICAgICAgIHRoaXMuYnVpbGRTY2VuZSgpO1xuICAgICAgfSk7XG4gICAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5tYWtlTWluaUJ1dHRvbihjeCArIHBsYXRlVyAqIDAuMzgsIHNlbFksICdcdTI1QjYnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTaGlmdCA9IHRoaXMuc2VsZWN0ZWRTaGlmdCA8IHNhdmUuaGlnaGVzdFNoaWZ0ID8gdGhpcy5zZWxlY3RlZFNoaWZ0ICsgMSA6IDE7XG4gICAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3dpdGNoJywgMC40KTtcbiAgICAgICAgdGhpcy5idWlsZFNjZW5lKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudWlSb290LmFkZChbcHJldkJ0biwgbmV4dEJ0bl0pO1xuICAgIH1cblxuICAgIC8vIFByaW1hcnkgU1RBUlQgU0hJRlQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blkgPSB0b3BZICsgcGxhdGVIIC0gKGlzQ29tcGFjdCA/IDQ2IDogNTYpO1xuICAgIGNvbnN0IGJ0blcgPSBpc0NvbXBhY3QgPyAyMjAgOiAyNjA7XG4gICAgY29uc3QgYnRuSCA9IGlzQ29tcGFjdCA/IDQ4IDogNTQ7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgYnRuVywgYnRuSCwgMHhmZmI3MDMpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmYzYzQpO1xuICAgIGNvbnN0IGJ0bkxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgU1RBUlQgU0hJRlQgJHt0aGlzLnNlbGVjdGVkU2hpZnR9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxOTEzMjYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBzdGFydEJ0bi5hZGQoW2J0bkJnLCBidG5MYmxdKTtcbiAgICBzdGFydEJ0bi5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgIHN0YXJ0QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBidG5CZy5zZXRGaWxsU3R5bGUoMHhmZmQxNjYpKTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGJ0bkJnLnNldEZpbGxTdHlsZSgweGZmYjcwMykpO1xuICAgIHN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoU2VsZWN0ZWRTaGlmdCgpKTtcbiAgICB0aGlzLnVpUm9vdC5hZGQoc3RhcnRCdG4pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IG11dGUgJiBiZXN0IHNjb3JlIGJhZGdlXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMubWFrZU1pbmlCdXR0b24odyAtIDM0LCAzMCwgQXVkaW9NYW5hZ2VyLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScsICgpID0+IHtcbiAgICAgIEF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIEF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmJ1aWxkU2NlbmUoKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQobXV0ZUJ0bik7XG5cbiAgICBpZiAoc2F2ZS5iZXN0U2NvcmUgPiAwIHx8IHNhdmUuY3JlZGl0cyA+IDApIHtcbiAgICAgIGNvbnN0IHN0YXRCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHcgLSA2NCwgMzAsIGBCRVNUICR7c2F2ZS5iZXN0U2NvcmV9ICBcdTIwMjIgIFx1MjZBMSR7c2F2ZS5jcmVkaXRzfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNjEyMjRjYycsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgICB0aGlzLnVpUm9vdC5hZGQoc3RhdEJhZGdlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VNaW5pQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA0NCwgMzgsIDB4MjYxZjNiLCAwLjk1KS5zZXRTdHJva2VTdHlsZSgyLCAweGZmYjcwMyk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbciwgdF0pO1xuICAgIGMuc2V0U2l6ZSg0NCwgMzgpO1xuICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGMub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gci5zZXRGaWxsU3R5bGUoMHgzYTJmNTkpKTtcbiAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gci5zZXRGaWxsU3R5bGUoMHgyNjFmM2IpKTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGF0dGljZU1hc3QoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB4OiBudW1iZXIsIHRvcFk6IG51bWJlciwgYm90dG9tWTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaGFsZlcgPSAxODtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDIzMWQzMywgMSk7XG4gICAgZy5saW5lQmV0d2Vlbih4IC0gaGFsZlcsIHRvcFksIHggLSBoYWxmVywgYm90dG9tWSk7XG4gICAgZy5saW5lQmV0d2Vlbih4ICsgaGFsZlcsIHRvcFksIHggKyBoYWxmVywgYm90dG9tWSk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhlODlmMWMsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4oeCAtIGhhbGZXICsgMiwgdG9wWSwgeCAtIGhhbGZXICsgMiwgYm90dG9tWSk7XG4gICAgZy5saW5lQmV0d2Vlbih4ICsgaGFsZlcgLSAyLCB0b3BZLCB4ICsgaGFsZlcgLSAyLCBib3R0b21ZKTtcblxuICAgIGNvbnN0IHN0ZXAgPSAzMjtcbiAgICBmb3IgKGxldCB5ID0gdG9wWTsgeSA8IGJvdHRvbVk7IHkgKz0gc3RlcCkge1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhkNDg3MTUsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4IC0gaGFsZlcsIHksIHggKyBoYWxmVywgeSArIHN0ZXApO1xuICAgICAgZy5saW5lQmV0d2Vlbih4ICsgaGFsZlcsIHksIHggLSBoYWxmVywgeSArIHN0ZXApO1xuICAgICAgZy5saW5lQmV0d2Vlbih4IC0gaGFsZlcsIHksIHggKyBoYWxmVywgeSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TGF0dGljZUppYihnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHN0YXJ0WDogbnVtYmVyLCB5OiBudW1iZXIsIGxlbmd0aDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgamliSCA9IDI0O1xuICAgIGcubGluZVN0eWxlKDQsIDB4MjMxZDMzLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHN0YXJ0WCwgeSAtIGppYkggLyAyLCBzdGFydFggKyBsZW5ndGgsIHkgLSBqaWJIIC8gMik7XG4gICAgZy5saW5lQmV0d2VlbihzdGFydFgsIHkgKyBqaWJIIC8gMiwgc3RhcnRYICsgbGVuZ3RoLCB5ICsgamliSCAvIDIpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZmZiNzAzLCAwLjk1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHN0YXJ0WCwgeSAtIGppYkggLyAyICsgMiwgc3RhcnRYICsgbGVuZ3RoLCB5IC0gamliSCAvIDIgKyAyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHN0YXJ0WCwgeSArIGppYkggLyAyIC0gMiwgc3RhcnRYICsgbGVuZ3RoLCB5ICsgamliSCAvIDIgLSAyKTtcblxuICAgIGNvbnN0IHN0ZXAgPSAyODtcbiAgICBmb3IgKGxldCB4ID0gc3RhcnRYOyB4IDwgc3RhcnRYICsgbGVuZ3RoIC0gc3RlcDsgeCArPSBzdGVwKSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGU4OWYxYywgMC44NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgsIHkgLSBqaWJIIC8gMiwgeCArIHN0ZXAsIHkgKyBqaWJIIC8gMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHggKyBzdGVwLCB5IC0gamliSCAvIDIsIHgsIHkgKyBqaWJIIC8gMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxhdW5jaFNlbGVjdGVkU2hpZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX3N0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5fc3RhcnRpbmcgPSB0cnVlO1xuICAgIEF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3N3aXRjaCcsIDAuNTUpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1BsYXlTY2VuZScsIHsgc2hpZnROdW1iZXI6IHRoaXMuc2VsZWN0ZWRTaGlmdCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3dheVRpbWUgKz0gZGVsdGEgKiAwLjAwMTtcbiAgICBpZiAodGhpcy5zd2F5R3JvdXApIHtcbiAgICAgIHRoaXMuc3dheUdyb3VwLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5zd2F5VGltZSAqIDEuMSkgKiAwLjA0NTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBNb3RvckdlYXIsIFNoaWZ0Q29uZmlnLCBVcGdyYWRlRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JBVklUWSA9IDkuODsgLy8gbS9zXjJcblxuZXhwb3J0IGNvbnN0IE1PVE9SX0dFQVJTOiBSZWNvcmQ8TW90b3JHZWFyWydpZCddLCBNb3RvckdlYXI+ID0ge1xuICBlY286IHtcbiAgICBpZDogJ2VjbycsXG4gICAga2V5TnVtOiAxLFxuICAgIGxhYmVsOiAnRUNPJyxcbiAgICBiYXNlUmF0ZWRLdzogMTAsXG4gICAgaG9pc3RTcGVlZE1wczogMi4wLFxuICAgIGVmZmljaWVuY3lNdWx0OiAxLjI1LFxuICAgIGFtYmllbnRIZWF0UGVyU2VjOiAwLFxuICAgIGNvbG9yOiAweDM4ZDlhOSxcbiAgICBoZXhDb2xvcjogJyMzOGQ5YTknLFxuICB9LFxuICBzdGQ6IHtcbiAgICBpZDogJ3N0ZCcsXG4gICAga2V5TnVtOiAyLFxuICAgIGxhYmVsOiAnU1REJyxcbiAgICBiYXNlUmF0ZWRLdzogMjIsXG4gICAgaG9pc3RTcGVlZE1wczogMi43LFxuICAgIGVmZmljaWVuY3lNdWx0OiAxLjAsXG4gICAgYW1iaWVudEhlYXRQZXJTZWM6IDEuNSxcbiAgICBjb2xvcjogMHhmZmI3MDMsXG4gICAgaGV4Q29sb3I6ICcjZmZiNzAzJyxcbiAgfSxcbiAgdHVyYm86IHtcbiAgICBpZDogJ3R1cmJvJyxcbiAgICBrZXlOdW06IDMsXG4gICAgbGFiZWw6ICdUVVJCTycsXG4gICAgYmFzZVJhdGVkS3c6IDQyLFxuICAgIGhvaXN0U3BlZWRNcHM6IDMuNixcbiAgICBlZmZpY2llbmN5TXVsdDogMC44MixcbiAgICBhbWJpZW50SGVhdFBlclNlYzogNC41LFxuICAgIGNvbG9yOiAweGZmNTk1ZSxcbiAgICBoZXhDb2xvcjogJyNmZjU5NWUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdFQVJfT1JERVI6IE1vdG9yR2VhclsnaWQnXVtdID0gWydlY28nLCAnc3RkJywgJ3R1cmJvJ107XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZURlZltdID0gW1xuICB7XG4gICAga2V5OiAnd2F0dGFnZScsXG4gICAgbmFtZTogJ0NvcHBlciBDb2lsIFJld2luZCcsXG4gICAgZGVzYzogJysyMCUgbW90b3Igd2F0dGFnZSBjZWlsaW5nIGFjcm9zcyBhbGwgZ2VhcnMnLFxuICAgIGNvc3RzOiBbMTIwLCAyMjAsIDM2MF0sXG4gICAgbWF4TGV2ZWw6IDMsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICdjb29saW5nJyxcbiAgICBuYW1lOiAnTGlxdWlkIFRoZXJtYWwgQ29vbGVyJyxcbiAgICBkZXNjOiAnKzM1JSBoZWF0IGRpc3NpcGF0aW9uICYgZmFzdGVyIGJyZWFrZXIgcmVzZXQnLFxuICAgIGNvc3RzOiBbMTAwLCAxOTAsIDMyMF0sXG4gICAgbWF4TGV2ZWw6IDMsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICd0cm9sbGV5JyxcbiAgICBuYW1lOiAnSGlnaC1TcGVlZCBUcm9sbGV5JyxcbiAgICBkZXNjOiAnKzI1JSBob3Jpem9udGFsIHRyb2xsZXkgc3BlZWQgKDAgSiBncmF2aXR5IHdvcmshKScsXG4gICAgY29zdHM6IFs5MCwgMTcwLCAyOTBdLFxuICAgIG1heExldmVsOiAzLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNISUZUUzogU2hpZnRDb25maWdbXSA9IFtcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAxLFxuICAgIG5hbWU6ICdHb2xkZW4gSG91ciBGcmFtaW5nJyxcbiAgICBzdWJ0aXRsZTogJ01hdGNoIHdhdHRhZ2UgdG8gYmVhbSBtYXNzLiBIb3Jpem9udGFsIGNhcnJ5ID0gMCBKIGdyYXZpdHkgd29yayEnLFxuICAgIG1heEZsb29yczogMyxcbiAgICBtZXRlcnNQZXJGbG9vcjogMTAsXG4gICAgdGltZUxpbWl0U2VjOiA5NSxcbiAgICBwYXJFZmZpY2llbmN5OiA4MCxcbiAgICBnaXJkZXJzOiBbXG4gICAgICB7IGlkOiAnczEtMScsIG1hc3NLZzogNDUwLCB0YXJnZXRGbG9vcjogMSwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdMaWdodCBJLUJlYW0nIH0sXG4gICAgICB7IGlkOiAnczEtMicsIG1hc3NLZzogNzUwLCB0YXJnZXRGbG9vcjogMiwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdDb3JlIEdpcmRlcicgfSxcbiAgICAgIHsgaWQ6ICdzMS0zJywgbWFzc0tnOiA5NTAsIHRhcmdldEZsb29yOiAzLCBydXN0ZWQ6IGZhbHNlLCBsYWJlbDogJ0hlYXZ5IFRydXNzJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMixcbiAgICBuYW1lOiAnTWlkLVJpc2UgUnVzaCcsXG4gICAgc3VidGl0bGU6ICdXYXRjaCBmb3IgcnVzdGVkIHN0ZWVsIFx1MjAxNCBpdHMgZWZmZWN0aXZlIG1hc3Mgc3VyZ2VzIG1pZC1saWZ0IScsXG4gICAgbWF4Rmxvb3JzOiA0LFxuICAgIG1ldGVyc1BlckZsb29yOiAxMCxcbiAgICB0aW1lTGltaXRTZWM6IDExNSxcbiAgICBwYXJFZmZpY2llbmN5OiA4MCxcbiAgICBnaXJkZXJzOiBbXG4gICAgICB7IGlkOiAnczItMScsIG1hc3NLZzogNTAwLCB0YXJnZXRGbG9vcjogMiwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdGbG9vciBCZWFtJyB9LFxuICAgICAgeyBpZDogJ3MyLTInLCBtYXNzS2c6IDgyMCwgdGFyZ2V0Rmxvb3I6IDMsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgR2lyZGVyJyB9LFxuICAgICAgeyBpZDogJ3MyLTMnLCBtYXNzS2c6IDExMDAsIHRhcmdldEZsb29yOiA0LCBydXN0ZWQ6IGZhbHNlLCBsYWJlbDogJ0hlYXZ5IFNwaW5lJyB9LFxuICAgICAgeyBpZDogJ3MyLTQnLCBtYXNzS2c6IDQyMCwgdGFyZ2V0Rmxvb3I6IDEsIHJ1c3RlZDogZmFsc2UsIGxhYmVsOiAnQ3Jvc3MgQnJhY2UnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAzLFxuICAgIG5hbWU6ICdTYWx2YWdlIFN0ZWVsJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2ggZmxvb3JzIG11bHRpcGx5IFdvcmsgKFcgPSBtZ2gpLiBLZWVwIEUtQnJha2UgW0VdIHJlYWR5IScsXG4gICAgbWF4Rmxvb3JzOiA1LFxuICAgIG1ldGVyc1BlckZsb29yOiAxMCxcbiAgICB0aW1lTGltaXRTZWM6IDEzMCxcbiAgICBwYXJFZmZpY2llbmN5OiA3OCxcbiAgICBnaXJkZXJzOiBbXG4gICAgICB7IGlkOiAnczMtMScsIG1hc3NLZzogNzgwLCB0YXJnZXRGbG9vcjogMywgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdTdGQgR2lyZGVyJyB9LFxuICAgICAgeyBpZDogJ3MzLTInLCBtYXNzS2c6IDEwNTAsIHRhcmdldEZsb29yOiA0LCBydXN0ZWQ6IHRydWUsIGxhYmVsOiAnUnVzdGVkIEJlYW0nIH0sXG4gICAgICB7IGlkOiAnczMtMycsIG1hc3NLZzogNDgwLCB0YXJnZXRGbG9vcjogMiwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdMaWdodCBSaWInIH0sXG4gICAgICB7IGlkOiAnczMtNCcsIG1hc3NLZzogMTIwMCwgdGFyZ2V0Rmxvb3I6IDUsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgU3BpbmUnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA0LFxuICAgIG5hbWU6ICdTa3lsaW5lIFNwaXJlJyxcbiAgICBzdWJ0aXRsZTogJ1RpZ2h0IHN1bnNldCBtYXJnaW5zISBVcGdyYWRlIGNvaWxzICYgY29vbGVycyBiZXR3ZWVuIHNoaWZ0cy4nLFxuICAgIG1heEZsb29yczogNSxcbiAgICBtZXRlcnNQZXJGbG9vcjogMTIsXG4gICAgdGltZUxpbWl0U2VjOiAxMzUsXG4gICAgcGFyRWZmaWNpZW5jeTogNzgsXG4gICAgZ2lyZGVyczogW1xuICAgICAgeyBpZDogJ3M0LTEnLCBtYXNzS2c6IDg1MCwgdGFyZ2V0Rmxvb3I6IDMsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgQ29yZScgfSxcbiAgICAgIHsgaWQ6ICdzNC0yJywgbWFzc0tnOiAxMjUwLCB0YXJnZXRGbG9vcjogNCwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdCb3ggR2lyZGVyJyB9LFxuICAgICAgeyBpZDogJ3M0LTMnLCBtYXNzS2c6IDExNTAsIHRhcmdldEZsb29yOiA1LCBydXN0ZWQ6IHRydWUsIGxhYmVsOiAnUnVzdGVkIENyb3duJyB9LFxuICAgICAgeyBpZDogJ3M0LTQnLCBtYXNzS2c6IDc1MCwgdGFyZ2V0Rmxvb3I6IDIsIHJ1c3RlZDogZmFsc2UsIGxhYmVsOiAnRGVjayBCZWFtJyB9LFxuICAgICAgeyBpZDogJ3M0LTUnLCBtYXNzS2c6IDEzMDAsIHRhcmdldEZsb29yOiA1LCBydXN0ZWQ6IGZhbHNlLCBsYWJlbDogJ1NwaXJlIENhcCcgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDUsXG4gICAgbmFtZTogJ1N1bnNldCBGaW5hbGUnLFxuICAgIHN1YnRpdGxlOiAnTWF4aW11bSBoZWlnaHQgJiBoZWF2eSBydXN0ZWQgc3RlZWwgYmVmb3JlIG5pZ2h0ZmFsbCEnLFxuICAgIG1heEZsb29yczogNixcbiAgICBtZXRlcnNQZXJGbG9vcjogMTAsXG4gICAgdGltZUxpbWl0U2VjOiAxNDUsXG4gICAgcGFyRWZmaWNpZW5jeTogNzUsXG4gICAgZ2lyZGVyczogW1xuICAgICAgeyBpZDogJ3M1LTEnLCBtYXNzS2c6IDkwMCwgdGFyZ2V0Rmxvb3I6IDMsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgVHJ1c3MnIH0sXG4gICAgICB7IGlkOiAnczUtMicsIG1hc3NLZzogMTM1MCwgdGFyZ2V0Rmxvb3I6IDUsIHJ1c3RlZDogZmFsc2UsIGxhYmVsOiAnTWVnYSBHaXJkZXInIH0sXG4gICAgICB7IGlkOiAnczUtMycsIG1hc3NLZzogMTEwMCwgdGFyZ2V0Rmxvb3I6IDQsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgU3BpbmUnIH0sXG4gICAgICB7IGlkOiAnczUtNCcsIG1hc3NLZzogMTQ1MCwgdGFyZ2V0Rmxvb3I6IDYsIHJ1c3RlZDogdHJ1ZSwgbGFiZWw6ICdSdXN0ZWQgQ3Jvd24nIH0sXG4gICAgICB7IGlkOiAnczUtNScsIG1hc3NLZzogODAwLCB0YXJnZXRGbG9vcjogMiwgcnVzdGVkOiBmYWxzZSwgbGFiZWw6ICdCcmFjZSBCZWFtJyB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2hpZnRDb25maWcoc2hpZnROdW06IG51bWJlcik6IFNoaWZ0Q29uZmlnIHtcbiAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU0hJRlRTLmxlbmd0aCAtIDEsIHNoaWZ0TnVtIC0gMSkpO1xuICByZXR1cm4gU0hJRlRTW2lkeF07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgR0VBUl9PUkRFUixcbiAgR1JBVklUWSxcbiAgTU9UT1JfR0VBUlMsXG4gIGdldFNoaWZ0Q29uZmlnLFxufSBmcm9tICcuLi9kYXRhL3NoaWZ0cyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBHaXJkZXJTcGVjLFxuICBNb3RvckdlYXJJZCxcbiAgU2hpZnRDb25maWcsXG4gIFNoaWZ0UmVzdWx0LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9zeXN0ZW1zL0F1ZGlvTWFuYWdlcic7XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGlzQ29tcGFjdDogYm9vbGVhbjtcbiAgaXNUb3VjaDogYm9vbGVhbjtcbiAgdG9wSHVkSDogbnVtYmVyO1xuICBib3R0b21IdWRIOiBudW1iZXI7XG4gIG1hc3RYOiBudW1iZXI7XG4gIGppYlk6IG51bWJlcjtcbiAgamliU3RhcnRYOiBudW1iZXI7XG4gIGppYkVuZFg6IG51bWJlcjtcbiAgZ3JvdW5kWTogbnVtYmVyO1xuICBzdGFnaW5nWDogbnVtYmVyO1xuICBzdGFnaW5nVzogbnVtYmVyO1xuICB0b3dlckxlZnRYOiBudW1iZXI7XG4gIHRvd2VyVzogbnVtYmVyO1xuICB0b3dlclJpZ2h0WDogbnVtYmVyO1xuICB0cm9sbGV5TWluWDogbnVtYmVyO1xuICB0cm9sbGV5TWF4WDogbnVtYmVyO1xuICBob29rTWluWTogbnVtYmVyO1xuICBob29rTWF4WTogbnVtYmVyO1xuICBwaXhlbHNQZXJNZXRlcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3Bhcmsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFBsYXlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2hpZnRDZmchOiBTaGlmdENvbmZpZztcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmaW5pc2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmcgPSA5NTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgdG90YWxXb3JrS2ogPSAwO1xuICBwcml2YXRlIHBlYWtQb3dlckt3ID0gMDtcbiAgcHJpdmF0ZSBlZmZpY2llbmN5V2VpZ2h0ZWRTdW0gPSAwO1xuICBwcml2YXRlIGVmZmljaWVuY3lTYW1wbGVzID0gMDtcbiAgcHJpdmF0ZSBicmFrZVNhdmVzID0gMDtcbiAgcHJpdmF0ZSBkcm9wcyA9IDA7XG5cbiAgLy8gUXVldWUgJiBkZWxpdmVyZWRcbiAgcHJpdmF0ZSBnaXJkZXJRdWV1ZTogR2lyZGVyU3BlY1tdID0gW107XG4gIHByaXZhdGUgc3RhZ2VkR2lyZGVyOiBHaXJkZXJTcGVjIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FycmllZEdpcmRlcjogR2lyZGVyU3BlYyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRlbGl2ZXJlZEZsb29ycyA9IG5ldyBNYXA8bnVtYmVyLCBHaXJkZXJTcGVjPigpO1xuICBwcml2YXRlIGN1cnJlbnRMaWZ0V29ya0tqID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50TGlmdFN0YXJ0VGltZSA9IDA7XG5cbiAgLy8gQ3JhbmUga2luZW1hdGljcyAobm9ybWFsaXplZC93b3JsZCBjb29yZGluYXRlcylcbiAgcHJpdmF0ZSB0cm9sbGV5WCA9IDA7IC8vIHB4XG4gIHByaXZhdGUgaG9va1kgPSAwOyAvLyBweFxuICBwcml2YXRlIGNhYmxlVnkgPSAwOyAvLyBweC9zIChwb3NpdGl2ZSA9IGZhbGxpbmcgZG93bilcbiAgcHJpdmF0ZSBhY3RpdmVHZWFyOiBNb3RvckdlYXJJZCA9ICdlY28nO1xuICBwcml2YXRlIHRoZXJtYWxQY3QgPSAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBicmVha2VyVHJpcHBlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlcXVpcmVkUG93ZXJLdyA9IDA7XG4gIHByaXZhdGUgcmF0ZWRQb3dlckt3ID0gMTA7XG4gIHByaXZhdGUgaG9yaXpvbnRhbFplcm9Xb3JrVGltZXIgPSAwO1xuICBwcml2YXRlIHJ1c3RQaGFzZSA9IDA7XG4gIHByaXZhdGUgcnVzdFN1cmdlQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGN1cnJlbnRFZmZlY3RpdmVNYXNzS2cgPSAwO1xuICBwcml2YXRlIHB1bHNlVGltZSA9IDA7XG5cbiAgLy8gSW5wdXQgc3RhdGVcbiAgcHJpdmF0ZSBjdXJzb3JzPzogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5Vz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5QT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5Uz86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5RD86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUgdG91Y2hNb3ZlID0geyBsZWZ0OiBmYWxzZSwgcmlnaHQ6IGZhbHNlLCB1cDogZmFsc2UsIGRvd246IGZhbHNlIH07XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zID0geyBob29rOiBmYWxzZSwgYnJha2U6IGZhbHNlLCBnZWFyTmV4dDogZmFsc2UgfTtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdW5zZXRUaW50PzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB3b3JsZEdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkeW5hbWljR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhYlNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBob29rU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcnJpZWRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhZ2VkU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGluc3RhbGxlZFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgZmxvb3JMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBzdGFnZWRUYWdUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2FycmllZFRhZ1RleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6ZXJvV29ya1BpbGw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2hpZnRCYWRnZVRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lclRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lckJhckZpbGw/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpbWVyQmFyTWF4VyA9IDE4MDtcbiAgcHJpdmF0ZSB0ZWxlbWV0cnlMZWZ0VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlbGVtZXRyeVBvd2VyVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBvd2VyQmFyRmlsbD86IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcG93ZXJCYXJNYXhXID0gMTQwO1xuICBwcml2YXRlIHRoZXJtYWxCYXJGaWxsPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aGVybWFsVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRoZXJtYWxCYXJNYXhXID0gMTQwO1xuICBwcml2YXRlIGdlYXJCdXR0b25zID0gbmV3IE1hcDxNb3RvckdlYXJJZCwgeyBiZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTsgdHh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB9PigpO1xuICBwcml2YXRlIGhvb2tCdG5CZz86IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaG9va0J0blR4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJyYWtlQnRuQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJyYWtlQnRuVHh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzaGlmdE51bWJlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgY29uc3Qgc2hpZnROdW0gPSBkYXRhPy5zaGlmdE51bWJlciA/PyAxO1xuICAgIHRoaXMuc2hpZnRDZmcgPSBnZXRTaGlmdENvbmZpZyhzaGlmdE51bSk7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmZpbmlzaGVkID0gZmFsc2U7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gdGhpcy5zaGlmdENmZy50aW1lTGltaXRTZWM7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbFdvcmtLaiA9IDA7XG4gICAgdGhpcy5wZWFrUG93ZXJLdyA9IDA7XG4gICAgdGhpcy5lZmZpY2llbmN5V2VpZ2h0ZWRTdW0gPSAwO1xuICAgIHRoaXMuZWZmaWNpZW5jeVNhbXBsZXMgPSAwO1xuICAgIHRoaXMuYnJha2VTYXZlcyA9IDA7XG4gICAgdGhpcy5kcm9wcyA9IDA7XG5cbiAgICB0aGlzLmdpcmRlclF1ZXVlID0gdGhpcy5zaGlmdENmZy5naXJkZXJzLm1hcCgoZykgPT4gKHsgLi4uZyB9KSk7XG4gICAgdGhpcy5zdGFnZWRHaXJkZXIgPSB0aGlzLmdpcmRlclF1ZXVlLnNoaWZ0KCkgPz8gbnVsbDtcbiAgICB0aGlzLmNhcnJpZWRHaXJkZXIgPSBudWxsO1xuICAgIHRoaXMuZGVsaXZlcmVkRmxvb3JzLmNsZWFyKCk7XG4gICAgdGhpcy5jdXJyZW50TGlmdFdvcmtLaiA9IDA7XG4gICAgdGhpcy5jdXJyZW50TGlmdFN0YXJ0VGltZSA9IDA7XG5cbiAgICB0aGlzLmFjdGl2ZUdlYXIgPSAnZWNvJztcbiAgICB0aGlzLnRoZXJtYWxQY3QgPSAwO1xuICAgIHRoaXMuYnJlYWtlclRyaXBwZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2FibGVWeSA9IDA7XG4gICAgdGhpcy5yZXF1aXJlZFBvd2VyS3cgPSAwO1xuICAgIHRoaXMuaG9yaXpvbnRhbFplcm9Xb3JrVGltZXIgPSAwO1xuICAgIHRoaXMucnVzdFBoYXNlID0gMDtcbiAgICB0aGlzLnJ1c3RTdXJnZUNvb2xkb3duID0gMDtcbiAgICB0aGlzLmN1cnJlbnRFZmZlY3RpdmVNYXNzS2cgPSAwO1xuICAgIHRoaXMucHVsc2VUaW1lID0gMDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMudG91Y2hNb3ZlID0geyBsZWZ0OiBmYWxzZSwgcmlnaHQ6IGZhbHNlLCB1cDogZmFsc2UsIGRvd246IGZhbHNlIH07XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSB7IGhvb2s6IGZhbHNlLCBicmFrZTogZmFsc2UsIGdlYXJOZXh0OiBmYWxzZSB9O1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBBdWRpb01hbmFnZXIuaW5pdCh0aGlzKTtcbiAgICBBdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG5cbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy50cm9sbGV5WCA9IHRoaXMubGF5b3V0LnN0YWdpbmdYO1xuICAgIHRoaXMuaG9va1kgPSBNYXRoLm1heCh0aGlzLmxheW91dC5ob29rTWluWSArIDMwLCB0aGlzLmxheW91dC5ob29rTWF4WSAtIDc4KTtcblxuICAgIHRoaXMucmVidWlsZFZpc3VhbHMoKTtcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1BsYXlTY2VuZScpKSByZXR1cm47XG4gICAgICBjb25zdCBwcmV2Tm9ybVggPVxuICAgICAgICAodGhpcy50cm9sbGV5WCAtIHRoaXMubGF5b3V0LnRyb2xsZXlNaW5YKSAvXG4gICAgICAgIE1hdGgubWF4KDEsIHRoaXMubGF5b3V0LnRyb2xsZXlNYXhYIC0gdGhpcy5sYXlvdXQudHJvbGxleU1pblgpO1xuICAgICAgY29uc3QgcHJldk5vcm1ZID1cbiAgICAgICAgKHRoaXMuaG9va1kgLSB0aGlzLmxheW91dC5ob29rTWluWSkgL1xuICAgICAgICBNYXRoLm1heCgxLCB0aGlzLmxheW91dC5ob29rTWF4WSAtIHRoaXMubGF5b3V0Lmhvb2tNaW5ZKTtcblxuICAgICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgICAgdGhpcy50cm9sbGV5WCA9XG4gICAgICAgIHRoaXMubGF5b3V0LnRyb2xsZXlNaW5YICtcbiAgICAgICAgUGhhc2VyLk1hdGguQ2xhbXAocHJldk5vcm1YLCAwLCAxKSAqICh0aGlzLmxheW91dC50cm9sbGV5TWF4WCAtIHRoaXMubGF5b3V0LnRyb2xsZXlNaW5YKTtcbiAgICAgIHRoaXMuaG9va1kgPVxuICAgICAgICB0aGlzLmxheW91dC5ob29rTWluWSArXG4gICAgICAgIFBoYXNlci5NYXRoLkNsYW1wKHByZXZOb3JtWSwgMCwgMSkgKiAodGhpcy5sYXlvdXQuaG9va01heFkgLSB0aGlzLmxheW91dC5ob29rTWluWSk7XG4gICAgICB0aGlzLnJlYnVpbGRWaXN1YWxzKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBBdWRpb01hbmFnZXIuc3RvcFdpbmNoSHVtKCk7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5yZW1vdmVBbGxMaXN0ZW5lcnMoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCBpc1RvdWNoID0gQm9vbGVhbih3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzKSB8fCBoIDwgNDQwO1xuICAgIGNvbnN0IHRvcEh1ZEggPSBpc0NvbXBhY3QgPyA0MiA6IDUwO1xuICAgIGNvbnN0IGJvdHRvbUh1ZEggPSBpc0NvbXBhY3QgPyA4NiA6IDEwODtcblxuICAgIGNvbnN0IG1hc3RYID0gTWF0aC5tYXgoMzYsIHcgKiAwLjA2NSk7XG4gICAgY29uc3QgamliWSA9IHRvcEh1ZEggKyAoaXNDb21wYWN0ID8gMTggOiAyNik7XG4gICAgY29uc3QgZ3JvdW5kWSA9IGggLSBib3R0b21IdWRIIC0gKGlzQ29tcGFjdCA/IDE2IDogMjQpO1xuXG4gICAgY29uc3QgdG93ZXJXID0gTWF0aC5taW4oMjQwLCBNYXRoLm1heCgxNDUsIHcgKiAwLjI0KSk7XG4gICAgY29uc3QgdG93ZXJSaWdodFggPSB3IC0gTWF0aC5tYXgoMTgsIHcgKiAwLjAzNSk7XG4gICAgY29uc3QgdG93ZXJMZWZ0WCA9IHRvd2VyUmlnaHRYIC0gdG93ZXJXO1xuXG4gICAgY29uc3Qgc3RhZ2luZ1cgPSBNYXRoLm1pbigyMDAsIE1hdGgubWF4KDEyNSwgdyAqIDAuMikpO1xuICAgIGNvbnN0IHN0YWdpbmdYID0gbWFzdFggKyBNYXRoLm1heCg5MCwgdyAqIDAuMTcpO1xuXG4gICAgY29uc3QgdHJvbGxleU1pblggPSBtYXN0WCArIDQ2O1xuICAgIGNvbnN0IHRyb2xsZXlNYXhYID0gdG93ZXJMZWZ0WCArIHRvd2VyVyAqIDAuNTtcbiAgICBjb25zdCBob29rTWluWSA9IGppYlkgKyAoaXNDb21wYWN0ID8gMjYgOiAzNik7XG4gICAgY29uc3QgaG9va01heFkgPSBncm91bmRZIC0gKGlzQ29tcGFjdCA/IDI0IDogMzIpO1xuXG4gICAgY29uc3QgbWF4SGVpZ2h0TWV0ZXJzID0gdGhpcy5zaGlmdENmZy5tYXhGbG9vcnMgKiB0aGlzLnNoaWZ0Q2ZnLm1ldGVyc1BlckZsb29yO1xuICAgIGNvbnN0IHVzYWJsZUxpZnRQeCA9IE1hdGgubWF4KDEwMCwgaG9va01heFkgLSAoaG9va01pblkgKyAyNikpO1xuICAgIGNvbnN0IHBpeGVsc1Blck1ldGVyID0gdXNhYmxlTGlmdFB4IC8gTWF0aC5tYXgoMTAsIG1heEhlaWdodE1ldGVycyk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgICBpc1RvdWNoLFxuICAgICAgdG9wSHVkSCxcbiAgICAgIGJvdHRvbUh1ZEgsXG4gICAgICBtYXN0WCxcbiAgICAgIGppYlksXG4gICAgICBqaWJTdGFydFg6IG1hc3RYIC0gMjgsXG4gICAgICBqaWJFbmRYOiB0b3dlclJpZ2h0WCArIDEwLFxuICAgICAgZ3JvdW5kWSxcbiAgICAgIHN0YWdpbmdYLFxuICAgICAgc3RhZ2luZ1csXG4gICAgICB0b3dlckxlZnRYLFxuICAgICAgdG93ZXJXLFxuICAgICAgdG93ZXJSaWdodFgsXG4gICAgICB0cm9sbGV5TWluWCxcbiAgICAgIHRyb2xsZXlNYXhYLFxuICAgICAgaG9va01pblksXG4gICAgICBob29rTWF4WSxcbiAgICAgIHBpeGVsc1Blck1ldGVyLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldEZsb29yWShmbG9vck51bTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBtZXRlcnMgPSBmbG9vck51bSAqIHRoaXMuc2hpZnRDZmcubWV0ZXJzUGVyRmxvb3I7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0Lmhvb2tNYXhZIC0gbWV0ZXJzICogdGhpcy5sYXlvdXQucGl4ZWxzUGVyTWV0ZXI7XG4gIH1cblxuICBwcml2YXRlIGdldEhvb2tIZWlnaHRNZXRlcnMoKTogbnVtYmVyIHtcbiAgICBjb25zdCBkeSA9IE1hdGgubWF4KDAsIHRoaXMubGF5b3V0Lmhvb2tNYXhZIC0gdGhpcy5ob29rWSk7XG4gICAgcmV0dXJuIGR5IC8gTWF0aC5tYXgoMC4wMSwgdGhpcy5sYXlvdXQucGl4ZWxzUGVyTWV0ZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSYXRlZEt3KGdlYXJJZDogTW90b3JHZWFySWQgPSB0aGlzLmFjdGl2ZUdlYXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3QgbXVsdCA9IDEgKyBzYXZlLnVwZ3JhZGVzLndhdHRhZ2UgKiAwLjI7XG4gICAgcmV0dXJuIE1PVE9SX0dFQVJTW2dlYXJJZF0uYmFzZVJhdGVkS3cgKiBtdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcbiAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgdGhpcy5rZXlXID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKTtcbiAgICB0aGlzLmtleUEgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgIHRoaXMua2V5UyA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgdGhpcy5rZXlEID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcblxuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuc2VsZWN0R2VhcignZWNvJykpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMuc2VsZWN0R2Vhcignc3RkJykpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5zZWxlY3RHZWFyKCd0dXJibycpKTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMudHJ5SG9va09yUGxhY2UoKSk7XG4gICAga2Iub24oJ2tleWRvd24tRScsICgpID0+IHRoaXMudHJpZ2dlckVtZXJnZW5jeUJyYWtlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVNISUZUJywgKCkgPT4gdGhpcy50cmlnZ2VyRW1lcmdlbmN5QnJha2UoKSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIEF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlYnVpbGRWaXN1YWxzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuY2hpbGRyZW4ucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuaW5zdGFsbGVkU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmxvb3JMYWJlbHMgPSBbXTtcbiAgICB0aGlzLmdlYXJCdXR0b25zLmNsZWFyKCk7XG5cbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyAxLiBHb2xkZW4taG91ciBza3lsaW5lIGJhY2tkcm9wXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoTC53IC8gMiwgTC5oIC8gMiwgJ3NreWxpbmVfc3Vuc2V0Jyk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KEwudyAvIHRoaXMuYmdJbWFnZS53aWR0aCwgTC5oIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCkpO1xuXG4gICAgLy8gRHluYW1pYyBzdW5zZXQgcHJvZ3Jlc3Npb24gb3ZlcmxheSAoZ2V0cyB3YXJtZXIvZGVlcGVyIGFzIHRpbWVyIGRyb3BzKVxuICAgIHRoaXMuc3Vuc2V0VGludCA9IHRoaXMuYWRkLnJlY3RhbmdsZShMLncgLyAyLCBMLmggLyAyLCBMLncsIEwuaCwgMHgyYjEwMzgsIDAuMDgpO1xuXG4gICAgLy8gMi4gU3RhdGljIHdvcmxkIHN0cnVjdHVyZXMgKGNyYW5lIGxhdHRpY2UsIHN0YWdpbmcgZGVjaywgc2t5c2NyYXBlciBmcmFtZSlcbiAgICB0aGlzLndvcmxkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdTdGF0aWNXb3JsZCh0aGlzLndvcmxkR2Z4KTtcblxuICAgIC8vIEZsb29yIGhlaWdodCBsYWJlbHMgb24gc2t5c2NyYXBlclxuICAgIGZvciAobGV0IGYgPSAxOyBmIDw9IHRoaXMuc2hpZnRDZmcubWF4Rmxvb3JzOyBmKyspIHtcbiAgICAgIGNvbnN0IGZ5ID0gdGhpcy5nZXRGbG9vclkoZik7XG4gICAgICBjb25zdCBtZXRlcnMgPSBmICogdGhpcy5zaGlmdENmZy5tZXRlcnNQZXJGbG9vcjtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KEwudG93ZXJSaWdodFggLSA2LCBmeSAtIDEyLCBgRiR7Zn0gXHUyMDIyICR7bWV0ZXJzfW1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNjEyMjRjYycsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICAgIHRoaXMuZmxvb3JMYWJlbHMucHVzaChsYmwpO1xuICAgIH1cblxuICAgIC8vIENyYW5lIEdsYXNzIFNreS1DYWIgc3ByaXRlIG1vdW50ZWQgYXQgbWFzdC9qaWIganVuY3Rpb25cbiAgICB0aGlzLmNhYlNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKEwubWFzdFggKyAoTC5pc0NvbXBhY3QgPyAxOCA6IDI2KSwgTC5qaWJZICsgKEwuaXNDb21wYWN0ID8gMjggOiA0MiksICdjcmFuZV9jYWInKTtcbiAgICBjb25zdCBjYWJTY2FsZSA9IE1hdGgubWluKDAuMjIsIChMLmggKiAwLjE2KSAvIHRoaXMuY2FiU3ByaXRlLmhlaWdodCk7XG4gICAgdGhpcy5jYWJTcHJpdGUuc2V0U2NhbGUoY2FiU2NhbGUpO1xuXG4gICAgLy8gMy4gRHluYW1pYyB3b3JsZCBncmFwaGljcyAodHJvbGxleSwgY2FibGUsIHRhcmdldCBzbG90IGdsb3csIGJyYWtlIGNsYW1wKVxuICAgIHRoaXMuZHluYW1pY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBJbnN0YWxsZWQgZ2lyZGVycyBhbHJlYWR5IHBsYWNlZCBvbiBmbG9vcnNcbiAgICBjb25zdCBnaXJkZXJUYXJnZXRXID0gTC50b3dlclcgLSAyMjtcbiAgICB0aGlzLmRlbGl2ZXJlZEZsb29ycy5mb3JFYWNoKChzcGVjLCBmbG9vck51bSkgPT4ge1xuICAgICAgY29uc3QgZnkgPSB0aGlzLmdldEZsb29yWShmbG9vck51bSk7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKFxuICAgICAgICBMLnRvd2VyTGVmdFggKyBMLnRvd2VyVyAvIDIsXG4gICAgICAgIGZ5LFxuICAgICAgICBzcGVjLnJ1c3RlZCA/ICdnaXJkZXJfcnVzdGVkJyA6ICdnaXJkZXJfc3RlZWwnXG4gICAgICApO1xuICAgICAgc3Auc2V0U2NhbGUoZ2lyZGVyVGFyZ2V0VyAvIHNwLndpZHRoKTtcbiAgICAgIHRoaXMuaW5zdGFsbGVkU3ByaXRlcy5wdXNoKHNwKTtcbiAgICB9KTtcblxuICAgIC8vIFN0YWdlZCBnaXJkZXIgc3ByaXRlIG9uIGdyb3VuZCBkZWNrXG4gICAgdGhpcy5zdGFnZWRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShMLnN0YWdpbmdYLCBMLmdyb3VuZFkgLSAxNCwgJ2dpcmRlcl9zdGVlbCcpO1xuICAgIHRoaXMuc3RhZ2VkU3ByaXRlLnNldFNjYWxlKE1hdGgubWluKGdpcmRlclRhcmdldFcsIEwuc3RhZ2luZ1cgLSAxNCkgLyB0aGlzLnN0YWdlZFNwcml0ZS53aWR0aCk7XG4gICAgdGhpcy5zdGFnZWRUYWdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KEwuc3RhZ2luZ1gsIEwuZ3JvdW5kWSAtIDQ2LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNjEyMjRkZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEhvb2sgJiBjYXJyaWVkIGdpcmRlciBzcHJpdGVzXG4gICAgdGhpcy5ob29rU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy50cm9sbGV5WCwgdGhpcy5ob29rWSwgJ2NyYW5lX2hvb2snKTtcbiAgICBjb25zdCBob29rU2NhbGUgPSBNYXRoLm1pbigwLjIsIChMLmggKiAwLjEpIC8gdGhpcy5ob29rU3ByaXRlLmhlaWdodCk7XG4gICAgdGhpcy5ob29rU3ByaXRlLnNldFNjYWxlKGhvb2tTY2FsZSkuc2V0T3JpZ2luKDAuNSwgMC4yNSk7XG5cbiAgICB0aGlzLmNhcnJpZWRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZICsgMjYsICdnaXJkZXJfc3RlZWwnKTtcbiAgICB0aGlzLmNhcnJpZWRTcHJpdGUuc2V0U2NhbGUoZ2lyZGVyVGFyZ2V0VyAvIHRoaXMuY2FycmllZFNwcml0ZS53aWR0aCk7XG4gICAgdGhpcy5jYXJyaWVkU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5jYXJyaWVkVGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZIC0gMjYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IEwuaXNDb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzE2MTIyNGU2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBaZXJvLWdyYXZpdHktd29yayBpbmRpY2F0b3IgcGlsbFxuICAgIHRoaXMuemVyb1dvcmtQaWxsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMudHJvbGxleVgsIEwuamliWSArIDI4LCAnXHUwM0I4PTkwXHUwMEIwIFx1MjAyMiBXPTAgSiAoWkVSTyBHUkFWSVRZIFdPUkspJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzExMTgyMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzOGQ5YTknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEFsZXJ0IGJhbm5lciAoYnJlYWtlciB0cmlwIC8gb3ZlcmxvYWQgLyBicmFrZSBsb2NrZWQpXG4gICAgdGhpcy5hbGVydEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChMLncgKiAwLjUsIEwudG9wSHVkSCArIChMLmlzQ29tcGFjdCA/IDQyIDogNTYpLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxNnB4JyA6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNjMTEyMWZlOCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTQsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucGFydGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gNC4gRGllZ2V0aWMgU2t5LUNhYiBIVURcbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy5yZWZyZXNoRHluYW1pY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY1dvcmxkKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIENyYW5lIHZlcnRpY2FsIGxhdHRpY2UgbWFzdFxuICAgIGNvbnN0IGhhbGZNID0gTC5pc0NvbXBhY3QgPyAxMSA6IDE1O1xuICAgIGcuZmlsbFN0eWxlKDB4MTYxMjI0LCAwLjQ1KTtcbiAgICBnLmZpbGxSZWN0KEwubWFzdFggLSBoYWxmTSwgTC5qaWJZLCBoYWxmTSAqIDIsIEwuZ3JvdW5kWSAtIEwuamliWSArIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDIyMWMzMywgMSk7XG4gICAgZy5saW5lQmV0d2VlbihMLm1hc3RYIC0gaGFsZk0sIEwuamliWSwgTC5tYXN0WCAtIGhhbGZNLCBMLmdyb3VuZFkgKyAxMik7XG4gICAgZy5saW5lQmV0d2VlbihMLm1hc3RYICsgaGFsZk0sIEwuamliWSwgTC5tYXN0WCArIGhhbGZNLCBMLmdyb3VuZFkgKyAxMik7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGY0YTIyNiwgMC45NSk7XG4gICAgZy5saW5lQmV0d2VlbihMLm1hc3RYIC0gaGFsZk0gKyAyLCBMLmppYlksIEwubWFzdFggLSBoYWxmTSArIDIsIEwuZ3JvdW5kWSArIDEyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKEwubWFzdFggKyBoYWxmTSAtIDIsIEwuamliWSwgTC5tYXN0WCArIGhhbGZNIC0gMiwgTC5ncm91bmRZICsgMTIpO1xuICAgIGZvciAobGV0IHkgPSBMLmppYlk7IHkgPCBMLmdyb3VuZFk7IHkgKz0gMjYpIHtcbiAgICAgIGcubGluZVN0eWxlKDEuOCwgMHhkNDg3MTUsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2VlbihMLm1hc3RYIC0gaGFsZk0sIHksIEwubWFzdFggKyBoYWxmTSwgeSArIDI2KTtcbiAgICAgIGcubGluZUJldHdlZW4oTC5tYXN0WCArIGhhbGZNLCB5LCBMLm1hc3RYIC0gaGFsZk0sIHkgKyAyNik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKEwubWFzdFggLSBoYWxmTSwgeSwgTC5tYXN0WCArIGhhbGZNLCB5KTtcbiAgICB9XG5cbiAgICAvLyBDcmFuZSBob3Jpem9udGFsIGxhdHRpY2UgamliIGJvb21cbiAgICBjb25zdCBqaWJIID0gTC5pc0NvbXBhY3QgPyAxNiA6IDIwO1xuICAgIGcubGluZVN0eWxlKDMsIDB4MjIxYzMzLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKEwuamliU3RhcnRYLCBMLmppYlkgLSBqaWJIIC8gMiwgTC5qaWJFbmRYLCBMLmppYlkgLSBqaWJIIC8gMik7XG4gICAgZy5saW5lQmV0d2VlbihMLmppYlN0YXJ0WCwgTC5qaWJZICsgamliSCAvIDIsIEwuamliRW5kWCwgTC5qaWJZICsgamliSCAvIDIpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmI3MDMsIDAuOTYpO1xuICAgIGcubGluZUJldHdlZW4oTC5qaWJTdGFydFgsIEwuamliWSAtIGppYkggLyAyICsgMS41LCBMLmppYkVuZFgsIEwuamliWSAtIGppYkggLyAyICsgMS41KTtcbiAgICBnLmxpbmVCZXR3ZWVuKEwuamliU3RhcnRYLCBMLmppYlkgKyBqaWJIIC8gMiAtIDEuNSwgTC5qaWJFbmRYLCBMLmppYlkgKyBqaWJIIC8gMiAtIDEuNSk7XG4gICAgZm9yIChsZXQgeCA9IEwuamliU3RhcnRYOyB4IDwgTC5qaWJFbmRYIC0gMjQ7IHggKz0gMjQpIHtcbiAgICAgIGcubGluZVN0eWxlKDEuNiwgMHhlODlmMWMsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCBMLmppYlkgLSBqaWJIIC8gMiwgeCArIDI0LCBMLmppYlkgKyBqaWJIIC8gMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHggKyAyNCwgTC5qaWJZIC0gamliSCAvIDIsIHgsIEwuamliWSArIGppYkggLyAyKTtcbiAgICB9XG5cbiAgICAvLyBHcm91bmQgY29uY3JldGUgJiBoYXphcmQgc3RhZ2luZyBkZWNrXG4gICAgZy5maWxsU3R5bGUoMHgyMTFiMzAsIDAuOTYpO1xuICAgIGcuZmlsbFJlY3QoMCwgTC5ncm91bmRZLCBMLncsIEwuaCAtIEwuZ3JvdW5kWSk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhmZmI3MDMsIDAuOSk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBMLmdyb3VuZFksIEwudywgTC5ncm91bmRZKTtcblxuICAgIC8vIFN0YWdpbmcgYmF5IHpvbmUgaGlnaGxpZ2h0XG4gICAgY29uc3Qgc3RMZWZ0ID0gTC5zdGFnaW5nWCAtIEwuc3RhZ2luZ1cgLyAyO1xuICAgIGcuZmlsbFN0eWxlKDB4MmYyNzQ0LCAxKTtcbiAgICBnLmZpbGxSZWN0KHN0TGVmdCwgTC5ncm91bmRZLCBMLnN0YWdpbmdXLCAxNCk7XG4gICAgZm9yIChsZXQgc3ggPSBzdExlZnQ7IHN4IDwgc3RMZWZ0ICsgTC5zdGFnaW5nVyAtIDEwOyBzeCArPSAxOCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmI3MDMsIDAuOSk7XG4gICAgICBnLmZpbGxSZWN0KHN4LCBMLmdyb3VuZFkgKyAyLCA5LCA2KTtcbiAgICB9XG5cbiAgICAvLyBNdWx0aS1zdG9yeSBTa3lzY3JhcGVyIFN0ZWVsIEZyYW1lIG9uIHJpZ2h0XG4gICAgY29uc3QgdG9wRmxvb3JZID0gdGhpcy5nZXRGbG9vclkodGhpcy5zaGlmdENmZy5tYXhGbG9vcnMpIC0gMTg7XG4gICAgY29uc3QgY29sVyA9IDEwO1xuICAgIC8vIFRyYW5zbHVjZW50IGJsdWVwcmludCBiYWNraW5nXG4gICAgZy5maWxsU3R5bGUoMHgxNjEyMjQsIDAuNDUpO1xuICAgIGcuZmlsbFJlY3QoTC50b3dlckxlZnRYLCB0b3BGbG9vclksIEwudG93ZXJXLCBMLmdyb3VuZFkgLSB0b3BGbG9vclkpO1xuXG4gICAgLy8gVmVydGljYWwgc3RydWN0dXJhbCBzdGVlbCBjb2x1bW5zXG4gICAgZy5maWxsU3R5bGUoMHg0MTRkNjYsIDEpO1xuICAgIGcuZmlsbFJlY3QoTC50b3dlckxlZnRYLCB0b3BGbG9vclksIGNvbFcsIEwuZ3JvdW5kWSAtIHRvcEZsb29yWSk7XG4gICAgZy5maWxsUmVjdChMLnRvd2VyUmlnaHRYIC0gY29sVywgdG9wRmxvb3JZLCBjb2xXLCBMLmdyb3VuZFkgLSB0b3BGbG9vclkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4OGVhNGM4LCAwLjgpO1xuICAgIGcuc3Ryb2tlUmVjdChMLnRvd2VyTGVmdFgsIHRvcEZsb29yWSwgY29sVywgTC5ncm91bmRZIC0gdG9wRmxvb3JZKTtcbiAgICBnLnN0cm9rZVJlY3QoTC50b3dlclJpZ2h0WCAtIGNvbFcsIHRvcEZsb29yWSwgY29sVywgTC5ncm91bmRZIC0gdG9wRmxvb3JZKTtcblxuICAgIC8vIEZsb29yIGRlY2tzICYgY3Jvc3MtYnJhY2luZ1xuICAgIGZvciAobGV0IGYgPSAxOyBmIDw9IHRoaXMuc2hpZnRDZmcubWF4Rmxvb3JzOyBmKyspIHtcbiAgICAgIGNvbnN0IGZ5ID0gdGhpcy5nZXRGbG9vclkoZik7XG4gICAgICBjb25zdCBwcmV2WSA9IGYgPT09IDEgPyBMLmdyb3VuZFkgOiB0aGlzLmdldEZsb29yWShmIC0gMSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NWM2ZDhjLCAwLjQ1KTtcbiAgICAgIGcubGluZUJldHdlZW4oTC50b3dlckxlZnRYICsgY29sVywgcHJldlksIEwudG93ZXJSaWdodFggLSBjb2xXLCBmeSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKEwudG93ZXJSaWdodFggLSBjb2xXLCBwcmV2WSwgTC50b3dlckxlZnRYICsgY29sVywgZnkpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4NmY4M2E2LCAwLjgpO1xuICAgICAgZy5saW5lQmV0d2VlbihMLnRvd2VyTGVmdFgsIGZ5ICsgMTAsIEwudG93ZXJSaWdodFgsIGZ5ICsgMTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIVUQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gPT09IFRPUCBCQVIgPT09XG4gICAgY29uc3QgdG9wQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoTC53IC8gMiwgTC50b3BIdWRIIC8gMiwgTC53LCBMLnRvcEh1ZEgsIDB4MTQxMDIyLCAwLjg4KTtcbiAgICBjb25zdCB0b3BMaW5lID0gdGhpcy5hZGQucmVjdGFuZ2xlKEwudyAvIDIsIEwudG9wSHVkSCwgTC53LCAyLCAweGZmYjcwMywgMC43NSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFt0b3BCZywgdG9wTGluZV0pO1xuXG4gICAgLy8gTGVmdCBzYWZlIG1hcmdpbiA+PSA2NHB4IG9uIGNvbXBhY3QgbW9iaWxlIHNvIGhvc3QgUGxheSBtZW51IG5ldmVyIG92ZXJsYXBzXG4gICAgY29uc3QgbGVmdFNhZmVYID0gTC5pc0NvbXBhY3QgPyA2MiA6IDE4O1xuICAgIHRoaXMuc2hpZnRCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGVmdFNhZmVYLCBMLnRvcEh1ZEggLyAyLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLnNoaWZ0QmFkZ2VUZXh0KTtcblxuICAgIC8vIENlbnRlcjogU3Vuc2V0IGNvdW50ZG93biBiYXJcbiAgICBjb25zdCB0aW1lckN4ID0gTC53ICogMC41MjtcbiAgICB0aGlzLnRpbWVyQmFyTWF4VyA9IEwuaXNDb21wYWN0ID8gTWF0aC5taW4oMTQwLCBMLncgKiAwLjIpIDogMjEwO1xuICAgIGNvbnN0IHRCYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHRpbWVyQ3ggLSAyNCwgTC50b3BIdWRIIC8gMiwgdGhpcy50aW1lckJhck1heFcsIEwuaXNDb21wYWN0ID8gMTIgOiAxNCwgMHgyYzI0NDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmOWYxYyk7XG4gICAgdGhpcy50aW1lckJhckZpbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShcbiAgICAgICAgdGltZXJDeCAtIDI0IC0gdGhpcy50aW1lckJhck1heFcgLyAyICsgMixcbiAgICAgICAgTC50b3BIdWRIIC8gMixcbiAgICAgICAgdGhpcy50aW1lckJhck1heFcgLSA0LFxuICAgICAgICBMLmlzQ29tcGFjdCA/IDggOiAxMCxcbiAgICAgICAgMHhmZjlmMWNcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnRpbWVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aW1lckN4IC0gMjQgKyB0aGlzLnRpbWVyQmFyTWF4VyAvIDIgKyAxMCwgTC50b3BIdWRIIC8gMiwgJ1x1MjYwMCAwMTozNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RCYXJCZywgdGhpcy50aW1lckJhckZpbGwsIHRoaXMudGltZXJUZXh0XSk7XG5cbiAgICAvLyBUb3AtcmlnaHQ6IE11dGUgJiBNZW51IGJ1dHRvbnNcbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5tYWtlSHVkUGlsbChMLncgLSA3NiwgTC50b3BIdWRIIC8gMiwgMzYsIDMwLCBBdWRpb01hbmFnZXIuaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJywgKCkgPT4ge1xuICAgICAgQXVkaW9NYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVidWlsZFZpc3VhbHMoKTtcbiAgICB9KTtcbiAgICBjb25zdCBtZW51QnRuID0gdGhpcy5tYWtlSHVkUGlsbChMLncgLSAzMCwgTC50b3BIdWRIIC8gMiwgNDIsIDMwLCAnTUVOVScsICgpID0+IHtcbiAgICAgIEF1ZGlvTWFuYWdlci5zdG9wV2luY2hIdW0oKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW211dGVCdG4sIG1lbnVCdG5dKTtcblxuICAgIC8vID09PSBCT1RUT00gU0tZLUNBQiBDT05UUk9MIENPTlNPTEUgPT09XG4gICAgY29uc3QgYm90VG9wID0gTC5oIC0gTC5ib3R0b21IdWRIO1xuICAgIGNvbnN0IGJvdEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKEwudyAvIDIsIGJvdFRvcCArIEwuYm90dG9tSHVkSCAvIDIsIEwudywgTC5ib3R0b21IdWRILCAweDE1MTEyNCwgMC45NSk7XG4gICAgY29uc3QgYm90TGluZSA9IHRoaXMuYWRkLnJlY3RhbmdsZShMLncgLyAyLCBib3RUb3AsIEwudywgMywgMHhmZmI3MDMsIDAuOSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtib3RCZywgYm90TGluZV0pO1xuXG4gICAgLy8gTGVmdCBzZWN0aW9uOiBQaHlzaWNzIFRlbGVtZXRyeSAob3IgY29tcGFjdCBELVBhZCArIHRlbGVtZXRyeSBvbiB0b3VjaClcbiAgICBjb25zdCBwYWRPZmZzZXQgPSBMLmlzVG91Y2ggPyAxMzIgOiAxNDtcbiAgICBpZiAoTC5pc1RvdWNoKSB7XG4gICAgICB0aGlzLmJ1aWxkVG91Y2hEcGFkKDE0LCBib3RUb3AgKyA2LCBMLmJvdHRvbUh1ZEggLSAxMik7XG4gICAgfVxuXG4gICAgY29uc3QgdGVsZW1XID0gTWF0aC5taW4oMjcwLCBMLncgKiAoTC5pc1RvdWNoID8gMC4yNCA6IDAuMykpO1xuICAgIHRoaXMudGVsZW1ldHJ5TGVmdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkT2Zmc2V0LCBib3RUb3AgKyAoTC5pc0NvbXBhY3QgPyA4IDogMTIpLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U1ZGZkMycsXG4gICAgICAgIGxpbmVTcGFjaW5nOiBMLmlzQ29tcGFjdCA/IDIgOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMudGVsZW1ldHJ5TGVmdFRleHQpO1xuXG4gICAgLy8gQ2VudGVyIHNlY3Rpb246IE1vdG9yIFdhdHRhZ2UgR2VhcnMgKyBMaXZlIFBvd2VyICYgVGhlcm1hbCBHYXVnZXNcbiAgICBjb25zdCBjZW50ZXJMZWZ0ID0gcGFkT2Zmc2V0ICsgdGVsZW1XICsgODtcbiAgICBjb25zdCByaWdodEJsb2NrVyA9IEwuaXNDb21wYWN0ID8gMTg2IDogMjMwO1xuICAgIGNvbnN0IGNlbnRlclcgPSBNYXRoLm1heCgyMTAsIEwudyAtIGNlbnRlckxlZnQgLSByaWdodEJsb2NrVyAtIDE0KTtcblxuICAgIC8vIDMgV2F0dGFnZSBCdXR0b25zXG4gICAgY29uc3QgZ2VhckJ0blcgPSBNYXRoLmZsb29yKChjZW50ZXJXIC0gMTIpIC8gMyk7XG4gICAgY29uc3QgZ2VhckJ0bkggPSBMLmlzQ29tcGFjdCA/IDM0IDogNDA7XG4gICAgY29uc3QgZ2VhckJ0blkgPSBib3RUb3AgKyAoTC5pc0NvbXBhY3QgPyAyMiA6IDI4KTtcblxuICAgIEdFQVJfT1JERVIuZm9yRWFjaCgoZ2VhcklkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGcgPSBNT1RPUl9HRUFSU1tnZWFySWRdO1xuICAgICAgY29uc3QgZ3ggPSBjZW50ZXJMZWZ0ICsgaWR4ICogKGdlYXJCdG5XICsgNikgKyBnZWFyQnRuVyAvIDI7XG4gICAgICBjb25zdCByYXRlZCA9IE1hdGgucm91bmQodGhpcy5nZXRSYXRlZEt3KGdlYXJJZCkpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGd4LCBnZWFyQnRuWSwgZ2VhckJ0blcsIGdlYXJCdG5ILCAweDI2MWYzYilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIGcuY29sb3IpO1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoZ3gsIGdlYXJCdG5ZLCBgWyR7Zy5rZXlOdW19XSAke2cubGFiZWx9XFxuJHtyYXRlZH0ga1dgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zZWxlY3RHZWFyKGdlYXJJZCkpO1xuICAgICAgdGhpcy5nZWFyQnV0dG9ucy5zZXQoZ2VhcklkLCB7IGJnLCB0eHQgfSk7XG4gICAgICB0aGlzLmh1ZENvbnRhaW5lciEuYWRkKFtiZywgdHh0XSk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3dlciAmIFRoZXJtYWwgQmFycyBiZWxvdyBnZWFyIGJ1dHRvbnNcbiAgICBjb25zdCBiYXJzWSA9IGJvdFRvcCArIChMLmlzQ29tcGFjdCA/IDU0IDogNjYpO1xuICAgIGNvbnN0IGhhbGZCYXJXID0gTWF0aC5mbG9vcigoY2VudGVyVyAtIDEyKSAvIDIpO1xuICAgIHRoaXMucG93ZXJCYXJNYXhXID0gaGFsZkJhclc7XG4gICAgdGhpcy50aGVybWFsQmFyTWF4VyA9IGhhbGZCYXJXO1xuXG4gICAgLy8gUG93ZXIgQmFyXG4gICAgY29uc3QgcEJhckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY2VudGVyTGVmdCArIGhhbGZCYXJXIC8gMiwgYmFyc1kgKyAxMiwgaGFsZkJhclcsIDEyLCAweDI1MWUzOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4NWM1MjdhKTtcbiAgICB0aGlzLnBvd2VyQmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGNlbnRlckxlZnQgKyAyLCBiYXJzWSArIDEyLCAyLCA4LCAweDM4ZDlhOSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnRlbGVtZXRyeVBvd2VyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjZW50ZXJMZWZ0LCBiYXJzWSAtIDYsICdQOiAwLjAgLyAxMCBrVycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzOGQ5YTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIFRoZXJtYWwgQmFyXG4gICAgY29uc3QgdGhMZWZ0ID0gY2VudGVyTGVmdCArIGhhbGZCYXJXICsgMTI7XG4gICAgY29uc3QgdGhCYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHRoTGVmdCArIGhhbGZCYXJXIC8gMiwgYmFyc1kgKyAxMiwgaGFsZkJhclcsIDEyLCAweDI1MWUzOClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4NWM1MjdhKTtcbiAgICB0aGlzLnRoZXJtYWxCYXJGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodGhMZWZ0ICsgMiwgYmFyc1kgKyAxMiwgMiwgOCwgMHhmZmI3MDMpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy50aGVybWFsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aExlZnQsIGJhcnNZIC0gNiwgJ1RIRVJNQUw6IDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDE2NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHBCYXJCZyxcbiAgICAgIHRoaXMucG93ZXJCYXJGaWxsLFxuICAgICAgdGhpcy50ZWxlbWV0cnlQb3dlclRleHQsXG4gICAgICB0aEJhckJnLFxuICAgICAgdGhpcy50aGVybWFsQmFyRmlsbCxcbiAgICAgIHRoaXMudGhlcm1hbFRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBSaWdodCBzZWN0aW9uOiBIT09LL1BMQUNFICsgRS1CUkFLRSB0YWN0aWxlIGJ1dHRvbnNcbiAgICBjb25zdCByaWdodFggPSBMLncgLSByaWdodEJsb2NrVyAtIDEwO1xuICAgIGNvbnN0IGFjdGlvblcgPSBNYXRoLmZsb29yKChyaWdodEJsb2NrVyAtIDgpIC8gMik7XG4gICAgY29uc3QgYWN0aW9uSCA9IEwuYm90dG9tSHVkSCAtIChMLmlzQ29tcGFjdCA/IDE2IDogMjIpO1xuICAgIGNvbnN0IGFjdGlvblkgPSBib3RUb3AgKyBMLmJvdHRvbUh1ZEggLyAyO1xuXG4gICAgdGhpcy5ob29rQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShyaWdodFggKyBhY3Rpb25XIC8gMiwgYWN0aW9uWSwgYWN0aW9uVywgYWN0aW9uSCwgMHgyYjNhNTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDM4ZDlhOSk7XG4gICAgdGhpcy5ob29rQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0WCArIGFjdGlvblcgLyAyLCBhY3Rpb25ZLCAnSE9PS1xcbltTUEFDRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuaXNDb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmhvb2tCdG5CZy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5ob29rQnRuQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50cnlIb29rT3JQbGFjZSgpKTtcblxuICAgIGNvbnN0IGJyYWtlWCA9IHJpZ2h0WCArIGFjdGlvblcgKyA4ICsgYWN0aW9uVyAvIDI7XG4gICAgdGhpcy5icmFrZUJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoYnJha2VYLCBhY3Rpb25ZLCBhY3Rpb25XLCBhY3Rpb25ILCAweDVjMTgyNClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmY1OTVlKTtcbiAgICB0aGlzLmJyYWtlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGJyYWtlWCwgYWN0aW9uWSwgJ0UtQlJBS0VcXG5bRV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuaXNDb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkNmQ2JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJyYWtlQnRuQmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuYnJha2VCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRyaWdnZXJFbWVyZ2VuY3lCcmFrZSgpKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmhvb2tCdG5CZyxcbiAgICAgIHRoaXMuaG9va0J0blR4dCxcbiAgICAgIHRoaXMuYnJha2VCdG5CZyxcbiAgICAgIHRoaXMuYnJha2VCdG5UeHQsXG4gICAgXSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG91Y2hEcGFkKHg6IG51bWJlciwgeTogbnVtYmVyLCBzaXplOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHggKyA1MjtcbiAgICBjb25zdCBjeSA9IHkgKyBzaXplIC8gMjtcbiAgICBjb25zdCBidG5TID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKDI4LCBNYXRoLmZsb29yKHNpemUgKiAwLjM2KSkpO1xuICAgIGNvbnN0IG9mZiA9IGJ0blMgKyAzO1xuICAgIGNvbnN0IGRpcnM6IEFycmF5PHtcbiAgICAgIGR4OiBudW1iZXI7XG4gICAgICBkeTogbnVtYmVyO1xuICAgICAgbGJsOiBzdHJpbmc7XG4gICAgICBrZXk6IGtleW9mIHR5cGVvZiB0aGlzLnRvdWNoTW92ZTtcbiAgICB9PiA9IFtcbiAgICAgIHsgZHg6IDAsIGR5OiAtb2ZmICogMC44OCwgbGJsOiAnXHUyNUIyJywga2V5OiAndXAnIH0sXG4gICAgICB7IGR4OiAwLCBkeTogb2ZmICogMC44OCwgbGJsOiAnXHUyNUJDJywga2V5OiAnZG93bicgfSxcbiAgICAgIHsgZHg6IC1vZmYsIGR5OiAwLCBsYmw6ICdcdTI1QzAnLCBrZXk6ICdsZWZ0JyB9LFxuICAgICAgeyBkeDogb2ZmLCBkeTogMCwgbGJsOiAnXHUyNUI2Jywga2V5OiAncmlnaHQnIH0sXG4gICAgXTtcbiAgICBkaXJzLmZvckVhY2goKGQpID0+IHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGN4ICsgZC5keCwgY3kgKyBkLmR5LCBidG5TLCBidG5TLCAweDI2MWYzYiwgMC45NSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZmZiNzAzKTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCArIGQuZHgsIGN5ICsgZC5keSwgZC5sYmwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICByLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnRvdWNoTW92ZVtkLmtleV0gPSB0cnVlO1xuICAgICAgICByLnNldEZpbGxTdHlsZSgweDRiM2Q3Myk7XG4gICAgICB9KTtcbiAgICAgIHIub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaE1vdmVbZC5rZXldID0gZmFsc2U7XG4gICAgICAgIHIuc2V0RmlsbFN0eWxlKDB4MjYxZjNiKTtcbiAgICAgIH0pO1xuICAgICAgci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaE1vdmVbZC5rZXldID0gZmFsc2U7XG4gICAgICAgIHIuc2V0RmlsbFN0eWxlKDB4MjYxZjNiKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5odWRDb250YWluZXIhLmFkZChbciwgdF0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlSHVkUGlsbChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgciA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCAweDI2MWYzYikuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmYjcwMyk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbciwgdF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEdlYXIoZ2VhcklkOiBNb3RvckdlYXJJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZpbmlzaGVkIHx8IHRoaXMuYWN0aXZlR2VhciA9PT0gZ2VhcklkKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVHZWFyID0gZ2VhcklkO1xuICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3dpdGNoJywgMC40NSk7XG4gICAgdGhpcy5yZWZyZXNoRHluYW1pY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRW1lcmdlbmN5QnJha2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmluaXNoZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuY2FycmllZEdpcmRlcikgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuYnJha2VFbmdhZ2VkKSB7XG4gICAgICAvLyBSZWxlYXNlIGJyYWtlIGlmIGJyZWFrZXIgaXMgbm8gbG9uZ2VyIHRyaXBwZWRcbiAgICAgIGlmICghdGhpcy5icmVha2VyVHJpcHBlZCkge1xuICAgICAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3N3aXRjaCcsIDAuNCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU2xhbSBlbWVyZ2VuY3kgYnJha2UgY2xhbXAhXG4gICAgY29uc3Qgd2FzRmFsbGluZyA9IHRoaXMuYnJlYWtlclRyaXBwZWQgfHwgdGhpcy5jYWJsZVZ5ID4gMTU7XG4gICAgdGhpcy5icmFrZUVuZ2FnZWQgPSB0cnVlO1xuICAgIHRoaXMuY2FibGVWeSA9IDA7XG4gICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9icmFrZV9zbGFtJywgMC43NSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNik7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnRyb2xsZXlYLCB0aGlzLmxheW91dC5qaWJZICsgOCwgMTYsIDB4ZmZkMTY2KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMudHJvbGxleVgsIHRoaXMuaG9va1ksIDEyLCAweGZmNTk1ZSk7XG5cbiAgICBpZiAod2FzRmFsbGluZykge1xuICAgICAgdGhpcy5icmFrZVNhdmVzKys7XG4gICAgICB0aGlzLnNjb3JlICs9IDc1O1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZIC0gMzAsICdFLUJSQUtFIFNBVkVEISArNzUnLCAnIzM4ZDlhOScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMudHJvbGxleVgsIHRoaXMuaG9va1kgLSAzMCwgJ0JSQUtFIENMQU1QRUQnLCAnI2ZmZDE2NicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cnlIb29rT3JQbGFjZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCkgcmV0dXJuO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIGlmICghdGhpcy5jYXJyaWVkR2lyZGVyKSB7XG4gICAgICAvLyBBdHRlbXB0IHRvIGhvb2sgc3RhZ2VkIGdpcmRlclxuICAgICAgaWYgKCF0aGlzLnN0YWdlZEdpcmRlcikgcmV0dXJuO1xuICAgICAgY29uc3QgZGlzdFggPSBNYXRoLmFicyh0aGlzLnRyb2xsZXlYIC0gTC5zdGFnaW5nWCk7XG4gICAgICBjb25zdCBkaXN0WSA9IE1hdGguYWJzKHRoaXMuaG9va1kgLSAoTC5ncm91bmRZIC0gMjQpKTtcbiAgICAgIGlmIChkaXN0WCA8PSBMLnN0YWdpbmdXICogMC41NSAmJiBkaXN0WSA8PSA2Nikge1xuICAgICAgICB0aGlzLmNhcnJpZWRHaXJkZXIgPSB0aGlzLnN0YWdlZEdpcmRlcjtcbiAgICAgICAgdGhpcy5zdGFnZWRHaXJkZXIgPSBudWxsO1xuICAgICAgICB0aGlzLmN1cnJlbnRFZmZlY3RpdmVNYXNzS2cgPSB0aGlzLmNhcnJpZWRHaXJkZXIubWFzc0tnO1xuICAgICAgICB0aGlzLmN1cnJlbnRMaWZ0V29ya0tqID0gMDtcbiAgICAgICAgdGhpcy5jdXJyZW50TGlmdFN0YXJ0VGltZSA9IHRoaXMuc2hpZnRDZmcudGltZUxpbWl0U2VjIC0gdGhpcy50aW1lUmVtYWluaW5nO1xuICAgICAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2hvb2snLCAwLjY1KTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZICsgMTIsIDgsIDB4ZmZiNzAzKTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgICB0aGlzLnRyb2xsZXlYLFxuICAgICAgICAgIHRoaXMuaG9va1kgLSAzMCxcbiAgICAgICAgICBgSE9PS0VEICR7dGhpcy5jYXJyaWVkR2lyZGVyLm1hc3NLZ30ga2cgXHUyMTkyIEYke3RoaXMuY2FycmllZEdpcmRlci50YXJnZXRGbG9vcn1gLFxuICAgICAgICAgICcjZmZkMTY2J1xuICAgICAgICApO1xuICAgICAgICB0aGlzLnJlZnJlc2hEeW5hbWljVmlzdWFscygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZIC0gMjQsICdNT1ZFIEhPT0sgT1ZFUiBCRUFNJywgJyNmZmI3MDMnKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDYXJyeWluZyBhIGdpcmRlciAtPiBjaGVjayBpZiBhbGlnbmVkIHdpdGggaXRzIHRhcmdldCBza3lzY3JhcGVyIGZsb29yIHNsb3RcbiAgICBjb25zdCB0YXJnZXRGbG9vciA9IHRoaXMuY2FycmllZEdpcmRlci50YXJnZXRGbG9vcjtcbiAgICBjb25zdCBzbG90Q2VudGVyWCA9IEwudG93ZXJMZWZ0WCArIEwudG93ZXJXIC8gMjtcbiAgICBjb25zdCBzbG90WSA9IHRoaXMuZ2V0Rmxvb3JZKHRhcmdldEZsb29yKTtcbiAgICBjb25zdCBkaXN0WCA9IE1hdGguYWJzKHRoaXMudHJvbGxleVggLSBzbG90Q2VudGVyWCk7XG4gICAgY29uc3QgZGlzdFkgPSBNYXRoLmFicyh0aGlzLmhvb2tZICsgMjQgLSBzbG90WSk7XG5cbiAgICBpZiAoZGlzdFggPD0gTC50b3dlclcgKiAwLjQyICYmIGRpc3RZIDw9IDQ0KSB7XG4gICAgICAvLyBTdWNjZXNzZnVsIHBsYWNlbWVudCFcbiAgICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuY2FycmllZEdpcmRlcjtcbiAgICAgIHRoaXMuY2FycmllZEdpcmRlciA9IG51bGw7XG4gICAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5jYWJsZVZ5ID0gMDtcbiAgICAgIHRoaXMuZGVsaXZlcmVkRmxvb3JzLnNldCh0YXJnZXRGbG9vciwgcGxhY2VkKTtcblxuICAgICAgY29uc3QgZXhhY3RXb3JrS2ogPSAocGxhY2VkLm1hc3NLZyAqIEdSQVZJVFkgKiAodGFyZ2V0Rmxvb3IgKiB0aGlzLnNoaWZ0Q2ZnLm1ldGVyc1BlckZsb29yKSkgLyAxMDAwO1xuICAgICAgY29uc3QgbGlmdER1cmF0aW9uID0gTWF0aC5tYXgoXG4gICAgICAgIDEsXG4gICAgICAgIHRoaXMuc2hpZnRDZmcudGltZUxpbWl0U2VjIC0gdGhpcy50aW1lUmVtYWluaW5nIC0gdGhpcy5jdXJyZW50TGlmdFN0YXJ0VGltZVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGF2Z1Bvd2VyS3cgPSBleGFjdFdvcmtLaiAvIGxpZnREdXJhdGlvbjtcblxuICAgICAgdGhpcy5zY29yZSArPSBNYXRoLnJvdW5kKDIwMCArIGV4YWN0V29ya0tqICogMC42KTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfcGxhY2UnLCAwLjc1KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3Moc2xvdENlbnRlclggLSA0MCwgc2xvdFksIDEwLCAweDM4ZDlhOSk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHNsb3RDZW50ZXJYICsgNDAsIHNsb3RZLCAxMCwgMHhmZmQxNjYpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgc2xvdENlbnRlclgsXG4gICAgICAgIHNsb3RZIC0gMjgsXG4gICAgICAgIGBGJHt0YXJnZXRGbG9vcn0gTE9DS0VEISBXPSR7ZXhhY3RXb3JrS2oudG9GaXhlZCgwKX0ga0ogXHUyMDIyIFBfYXZnPSR7YXZnUG93ZXJLdy50b0ZpeGVkKDEpfSBrV2AsXG4gICAgICAgICcjMzhkOWE5J1xuICAgICAgKTtcblxuICAgICAgLy8gQWRkIGluc3RhbGxlZCBzcHJpdGVcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoXG4gICAgICAgIHNsb3RDZW50ZXJYLFxuICAgICAgICBzbG90WSxcbiAgICAgICAgcGxhY2VkLnJ1c3RlZCA/ICdnaXJkZXJfcnVzdGVkJyA6ICdnaXJkZXJfc3RlZWwnXG4gICAgICApO1xuICAgICAgc3Auc2V0U2NhbGUoKEwudG93ZXJXIC0gMjIpIC8gc3Aud2lkdGgpO1xuICAgICAgdGhpcy5pbnN0YWxsZWRTcHJpdGVzLnB1c2goc3ApO1xuXG4gICAgICAvLyBTdGFnZSBuZXh0IGdpcmRlciBmcm9tIHF1ZXVlXG4gICAgICB0aGlzLnN0YWdlZEdpcmRlciA9IHRoaXMuZ2lyZGVyUXVldWUuc2hpZnQoKSA/PyBudWxsO1xuXG4gICAgICAvLyBDaGVjayBzaGlmdCB3aW4hXG4gICAgICBpZiAoIXRoaXMuc3RhZ2VkR2lyZGVyICYmICF0aGlzLmNhcnJpZWRHaXJkZXIpIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZVNoaWZ0KHRydWUsICdBTEwgR0lSREVSUyBJTlNUQUxMRUQgQkVGT1JFIFNVTlNFVCEnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVmcmVzaER5bmFtaWNWaXN1YWxzKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gU2FmZSBzZXQtZG93biBiYWNrIG9uIHN0YWdpbmcgZGVja1xuICAgIGNvbnN0IHN0RGlzdFggPSBNYXRoLmFicyh0aGlzLnRyb2xsZXlYIC0gTC5zdGFnaW5nWCk7XG4gICAgY29uc3Qgc3REaXN0WSA9IE1hdGguYWJzKHRoaXMuaG9va1kgLSAoTC5ncm91bmRZIC0gMjgpKTtcbiAgICBpZiAoc3REaXN0WCA8PSBMLnN0YWdpbmdXICogMC41ICYmIHN0RGlzdFkgPD0gNTIgJiYgIXRoaXMuc3RhZ2VkR2lyZGVyKSB7XG4gICAgICB0aGlzLnN0YWdlZEdpcmRlciA9IHRoaXMuY2FycmllZEdpcmRlcjtcbiAgICAgIHRoaXMuY2FycmllZEdpcmRlciA9IG51bGw7XG4gICAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgICAgQXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9ob29rJywgMC40NSwgMC44NSk7XG4gICAgICB0aGlzLnJlZnJlc2hEeW5hbWljVmlzdWFscygpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLnRyb2xsZXlYLFxuICAgICAgICB0aGlzLmhvb2tZIC0gMjQsXG4gICAgICAgIGBBTElHTiBXSVRIIEYke3RhcmdldEZsb29yfSBTTE9UYCxcbiAgICAgICAgJyNmZjlmMWMnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbElucHV0cygpOiB7IG1vdmVYOiBudW1iZXI7IG1vdmVZOiBudW1iZXIgfSB7XG4gICAgbGV0IG1vdmVYID0gMDtcbiAgICBsZXQgbW92ZVkgPSAwO1xuXG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24gfHwgdGhpcy50b3VjaE1vdmUubGVmdCkgbW92ZVggLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24gfHwgdGhpcy50b3VjaE1vdmUucmlnaHQpIG1vdmVYICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duIHx8IHRoaXMudG91Y2hNb3ZlLnVwKSBtb3ZlWSAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMua2V5Uz8uaXNEb3duIHx8IHRoaXMudG91Y2hNb3ZlLmRvd24pIG1vdmVZICs9IDE7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYXgwID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGNvbnN0IGF4MSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMoYXgwKSA+IDAuMjUpIG1vdmVYID0gTWF0aC5zaWduKGF4MCk7XG4gICAgICBpZiAoTWF0aC5hYnMoYXgxKSA+IDAuMjUpIG1vdmVZID0gTWF0aC5zaWduKGF4MSk7XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBtb3ZlWCA9IC0xO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgbW92ZVggPSAxO1xuICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgbW92ZVkgPSAtMTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIG1vdmVZID0gMTtcblxuICAgICAgY29uc3QgaG9va0Rvd24gPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IGJyYWtlRG93biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbNV0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgZ2VhckRvd24gPSBCb29sZWFuKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcblxuICAgICAgaWYgKGhvb2tEb3duICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9ucy5ob29rKSB0aGlzLnRyeUhvb2tPclBsYWNlKCk7XG4gICAgICBpZiAoYnJha2VEb3duICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9ucy5icmFrZSkgdGhpcy50cmlnZ2VyRW1lcmdlbmN5QnJha2UoKTtcbiAgICAgIGlmIChnZWFyRG93biAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMuZ2Vhck5leHQpIHtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IChHRUFSX09SREVSLmluZGV4T2YodGhpcy5hY3RpdmVHZWFyKSArIDEpICUgR0VBUl9PUkRFUi5sZW5ndGg7XG4gICAgICAgIHRoaXMuc2VsZWN0R2VhcihHRUFSX09SREVSW25leHRJZHhdKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0geyBob29rOiBob29rRG93biwgYnJha2U6IGJyYWtlRG93biwgZ2Vhck5leHQ6IGdlYXJEb3duIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgbW92ZVgsIG1vdmVZIH07XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgaWYgKHApIEF1ZGlvTWFuYWdlci5zdG9wV2luY2hIdW0oKTtcbiAgfVxuXG4gIHB1YmxpYyBzaW1TdGVwKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gMSAvIDYwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMCkge1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKGR0LCByZW0pO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgIHJlbSAtPSBzdGVwO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCB0aGlzLmZpbmlzaGVkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAqIDAuMDAxKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gU3Vuc2V0IGNvdW50ZG93blxuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuY29tcGxldGVTaGlmdChmYWxzZSwgJ1NVTlNFVCBGRUxMIEJFRk9SRSBBTEwgR0lSREVSUyBXRVJFIFBMQUNFRCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIElucHV0c1xuICAgIGNvbnN0IHsgbW92ZVgsIG1vdmVZIH0gPSB0aGlzLnBvbGxJbnB1dHMoKTtcblxuICAgIC8vIEF1dG8tcmVsZWFzZSBicmFrZSBpZiBwbGF5ZXIgY29tbWFuZHMgdmVydGljYWwgaG9pc3QgYWZ0ZXIgYnJlYWtlciBjb29sc1xuICAgIGlmICh0aGlzLmJyYWtlRW5nYWdlZCAmJiAhdGhpcy5icmVha2VyVHJpcHBlZCAmJiBtb3ZlWSAhPT0gMCkge1xuICAgICAgdGhpcy5icmFrZUVuZ2FnZWQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyAzLiBIb3Jpem9udGFsIHRyb2xsZXkgbW92ZW1lbnQgKFpFUk8gR1JBVklUWSBXT1JLOiBXID0gRmQgY29zIDkwXHUwMEIwID0gMCBKKVxuICAgIGNvbnN0IHRyb2xsZXlTcGVlZFB4ID0gKDE2NSArIHNhdmUudXBncmFkZXMudHJvbGxleSAqIDQyKSAqIChMLncgLyAxMTAwKTtcbiAgICBpZiAobW92ZVggIT09IDAgJiYgIXRoaXMuYnJha2VFbmdhZ2VkKSB7XG4gICAgICB0aGlzLnRyb2xsZXlYID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgIHRoaXMudHJvbGxleVggKyBtb3ZlWCAqIHRyb2xsZXlTcGVlZFB4ICogZHQsXG4gICAgICAgIEwudHJvbGxleU1pblgsXG4gICAgICAgIEwudHJvbGxleU1heFhcbiAgICAgICk7XG4gICAgICBpZiAodGhpcy5jYXJyaWVkR2lyZGVyICYmIG1vdmVZID09PSAwKSB7XG4gICAgICAgIHRoaXMuaG9yaXpvbnRhbFplcm9Xb3JrVGltZXIgPSAwLjQ1O1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5ob3Jpem9udGFsWmVyb1dvcmtUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaG9yaXpvbnRhbFplcm9Xb3JrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmhvcml6b250YWxaZXJvV29ya1RpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIDQuIEVmZmVjdGl2ZSBtYXNzICh3aXRoIGR5bmFtaWMgZmx1Y3R1YXRpb25zIG9uIHJ1c3RlZCBiZWFtcyEpXG4gICAgaWYgKHRoaXMuY2FycmllZEdpcmRlcikge1xuICAgICAgaWYgKHRoaXMuY2FycmllZEdpcmRlci5ydXN0ZWQpIHtcbiAgICAgICAgdGhpcy5ydXN0UGhhc2UgKz0gZHQgKiAyLjQ7XG4gICAgICAgIGNvbnN0IHN1cmdlID0gTWF0aC5zaW4odGhpcy5ydXN0UGhhc2UpICogMC4xNiArIE1hdGguc2luKHRoaXMucnVzdFBoYXNlICogMi4zKSAqIDAuMTI7XG4gICAgICAgIHRoaXMuY3VycmVudEVmZmVjdGl2ZU1hc3NLZyA9IE1hdGgucm91bmQodGhpcy5jYXJyaWVkR2lyZGVyLm1hc3NLZyAqICgxICsgc3VyZ2UgKyAwLjA1KSk7XG4gICAgICAgIHRoaXMucnVzdFN1cmdlQ29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmIChzdXJnZSA+IDAuMTYgJiYgdGhpcy5ydXN0U3VyZ2VDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5ydXN0U3VyZ2VDb29sZG93biA9IDEuNjtcbiAgICAgICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3J1c3RfY3JlYWsnLCAwLjQyKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMudHJvbGxleVgsIHRoaXMuaG9va1kgKyAyNiwgNSwgMHhjOTVmMjgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmN1cnJlbnRFZmZlY3RpdmVNYXNzS2cgPSB0aGlzLmNhcnJpZWRHaXJkZXIubWFzc0tnO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmN1cnJlbnRFZmZlY3RpdmVNYXNzS2cgPSAwO1xuICAgIH1cblxuICAgIC8vIDUuIFZlcnRpY2FsIEhvaXN0LCBXb3JrIChXID0gbWdoKSwgUG93ZXIgKFAgPSBtZ2gvdCA9IG1ndiksIGFuZCBUaGVybWFsIEJyZWFrZXJcbiAgICBjb25zdCBnZWFyID0gTU9UT1JfR0VBUlNbdGhpcy5hY3RpdmVHZWFyXTtcbiAgICB0aGlzLnJhdGVkUG93ZXJLdyA9IHRoaXMuZ2V0UmF0ZWRLdyh0aGlzLmFjdGl2ZUdlYXIpO1xuICAgIGNvbnN0IGNvb2xSYXRlID0gMTcgKiAoMSArIHNhdmUudXBncmFkZXMuY29vbGluZyAqIDAuMzUpO1xuXG4gICAgdGhpcy5yZXF1aXJlZFBvd2VyS3cgPSAwO1xuICAgIGxldCB3aW5jaEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuYnJlYWtlclRyaXBwZWQpIHtcbiAgICAgIC8vIE1vdG9yIHBvd2VyIGN1dCEgR2lyZGVyIGZhbGxzIHVubGVzcyBlbWVyZ2VuY3kgYnJha2UgaXMgY2xhbXBlZFxuICAgICAgaWYgKHRoaXMuY2FycmllZEdpcmRlciAmJiAhdGhpcy5icmFrZUVuZ2FnZWQpIHtcbiAgICAgICAgdGhpcy5jYWJsZVZ5ICs9IEdSQVZJVFkgKiBMLnBpeGVsc1Blck1ldGVyICogMC42NSAqIGR0O1xuICAgICAgICB0aGlzLmhvb2tZICs9IHRoaXMuY2FibGVWeSAqIGR0O1xuXG4gICAgICAgIC8vIENoZWNrIGdyb3VuZCBjcmFzaFxuICAgICAgICBpZiAodGhpcy5ob29rWSA+PSBMLmhvb2tNYXhZKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVHaXJkZXJDcmFzaCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhYmxlVnkgPSAwO1xuICAgICAgfVxuXG4gICAgICAvLyBDb29sIGRvd24gdG93YXJkIHJlc2V0XG4gICAgICB0aGlzLnRoZXJtYWxQY3QgPSBNYXRoLm1heCgwLCB0aGlzLnRoZXJtYWxQY3QgLSBjb29sUmF0ZSAqIDEuMTUgKiBkdCk7XG4gICAgICBpZiAodGhpcy50aGVybWFsUGN0IDw9IDIyKSB7XG4gICAgICAgIHRoaXMuYnJlYWtlclRyaXBwZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZIC0gMzAsICdCUkVBS0VSIFJFU0VUIScsICcjMzhkOWE5Jyk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghdGhpcy5icmFrZUVuZ2FnZWQpIHtcbiAgICAgIHRoaXMuY2FibGVWeSA9IDA7XG4gICAgICBjb25zdCBob2lzdFNwZWVkTXBzID0gdGhpcy5jYXJyaWVkR2lyZGVyID8gZ2Vhci5ob2lzdFNwZWVkTXBzIDogOS41O1xuICAgICAgY29uc3QgaG9pc3RTcGVlZFB4ID0gaG9pc3RTcGVlZE1wcyAqIEwucGl4ZWxzUGVyTWV0ZXI7XG5cbiAgICAgIGlmIChtb3ZlWSA8IDApIHtcbiAgICAgICAgLy8gSG9pc3RpbmcgVVBXQVJEIGFnYWluc3QgZ3Jhdml0eSAodGhldGEgPSAwIGRlZyAtPiBjb3MgMCA9IDEpXG4gICAgICAgIGNvbnN0IHByZXZZID0gdGhpcy5ob29rWTtcbiAgICAgICAgdGhpcy5ob29rWSA9IE1hdGgubWF4KEwuaG9va01pblksIHRoaXMuaG9va1kgLSBob2lzdFNwZWVkUHggKiBkdCk7XG4gICAgICAgIGNvbnN0IGRlbHRhTWV0ZXJzID0gTWF0aC5tYXgoMCwgKHByZXZZIC0gdGhpcy5ob29rWSkgLyBMLnBpeGVsc1Blck1ldGVyKTtcblxuICAgICAgICBpZiAodGhpcy5jYXJyaWVkR2lyZGVyICYmIGRlbHRhTWV0ZXJzID4gMCkge1xuICAgICAgICAgIHdpbmNoQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgICAvLyBFeGFjdCBwaHlzaWNzOiBQID0gbSAqIGcgKiB2IChpbiBrVyksIGRXID0gbSAqIGcgKiBkaCAoaW4ga0opXG4gICAgICAgICAgdGhpcy5yZXF1aXJlZFBvd2VyS3cgPSAodGhpcy5jdXJyZW50RWZmZWN0aXZlTWFzc0tnICogR1JBVklUWSAqIGhvaXN0U3BlZWRNcHMpIC8gMTAwMDtcbiAgICAgICAgICBjb25zdCBkV29ya0tqID0gKHRoaXMuY3VycmVudEVmZmVjdGl2ZU1hc3NLZyAqIEdSQVZJVFkgKiBkZWx0YU1ldGVycykgLyAxMDAwO1xuICAgICAgICAgIHRoaXMudG90YWxXb3JrS2ogKz0gZFdvcmtLajtcbiAgICAgICAgICB0aGlzLmN1cnJlbnRMaWZ0V29ya0tqICs9IGRXb3JrS2o7XG4gICAgICAgICAgdGhpcy5wZWFrUG93ZXJLdyA9IE1hdGgubWF4KHRoaXMucGVha1Bvd2VyS3csIHRoaXMucmVxdWlyZWRQb3dlckt3KTtcblxuICAgICAgICAgIC8vIEVmZmljaWVuY3kgc2NvcmluZzogYmVzdCB3aGVuIHJhdGVkIHBvd2VyIG1hdGNoZXMgbG9hZCB3aXRob3V0IGh1Z2Ugd2FzdGVcbiAgICAgICAgICBjb25zdCB1dGlsaXphdGlvbiA9IHRoaXMucmVxdWlyZWRQb3dlckt3IC8gdGhpcy5yYXRlZFBvd2VyS3c7XG4gICAgICAgICAgbGV0IGVmZlNjb3JlID0gMTAwO1xuICAgICAgICAgIGlmICh1dGlsaXphdGlvbiA+IDEuMCkge1xuICAgICAgICAgICAgZWZmU2NvcmUgPSBNYXRoLm1heCg0NSwgMTAwIC0gKHV0aWxpemF0aW9uIC0gMS4wKSAqIDYwKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHV0aWxpemF0aW9uIDwgMC40NSAmJiB0aGlzLmFjdGl2ZUdlYXIgIT09ICdlY28nKSB7XG4gICAgICAgICAgICAvLyBPdmVycG93ZXJlZCBtb3RvciB3YXN0ZWQgb24gbGlnaHQgYmVhbVxuICAgICAgICAgICAgZWZmU2NvcmUgPSA3MjtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZWZmU2NvcmUgPSBNYXRoLm1pbigxMDAsIDg4ICogZ2Vhci5lZmZpY2llbmN5TXVsdCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuZWZmaWNpZW5jeVdlaWdodGVkU3VtICs9IGVmZlNjb3JlICogZHQ7XG4gICAgICAgICAgdGhpcy5lZmZpY2llbmN5U2FtcGxlcyArPSBkdDtcblxuICAgICAgICAgIC8vIFRoZXJtYWwgbG9hZCBjYWxjdWxhdGlvblxuICAgICAgICAgIGlmICh0aGlzLnJlcXVpcmVkUG93ZXJLdyA+IHRoaXMucmF0ZWRQb3dlckt3KSB7XG4gICAgICAgICAgICBjb25zdCBvdmVybG9hZFJhdGlvID0gKHRoaXMucmVxdWlyZWRQb3dlckt3IC0gdGhpcy5yYXRlZFBvd2VyS3cpIC8gdGhpcy5yYXRlZFBvd2VyS3c7XG4gICAgICAgICAgICBjb25zdCBoZWF0R2FpbiA9ICgyNiArIG92ZXJsb2FkUmF0aW8gKiA2OCkgKiBkdDtcbiAgICAgICAgICAgIHRoaXMudGhlcm1hbFBjdCA9IE1hdGgubWluKDEwMCwgdGhpcy50aGVybWFsUGN0ICsgaGVhdEdhaW4pO1xuICAgICAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjM1KSB7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy50cm9sbGV5WCwgTC5qaWJZICsgOCwgMiwgMHhmZjU5NWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBTYWZlIG9wZXJhdGlvbjogdGlueSBhbWJpZW50IHdhcm10aCBvbiBUdXJibywgY29vbGluZyBvbiBFY29cbiAgICAgICAgICAgIGNvbnN0IG5ldEhlYXQgPSAoZ2Vhci5hbWJpZW50SGVhdFBlclNlYyAtIGNvb2xSYXRlICogMC40NSkgKiBkdDtcbiAgICAgICAgICAgIHRoaXMudGhlcm1hbFBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGhlcm1hbFBjdCArIG5ldEhlYXQsIDAsIDEwMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gVHJpcCB0aGVybWFsIGJyZWFrZXIgYXQgMTAwJSFcbiAgICAgICAgICBpZiAodGhpcy50aGVybWFsUGN0ID49IDEwMCkge1xuICAgICAgICAgICAgdGhpcy5icmVha2VyVHJpcHBlZCA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmNhYmxlVnkgPSA0MDtcbiAgICAgICAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfYnJlYWtlcl90cmlwJywgMC44KTtcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMudHJvbGxleVgsIEwuamliWSArIDgsIDIyLCAweGZmNTk1ZSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMudHJvbGxleVgsIHRoaXMuaG9va1kgLSAzNiwgJ0JSRUFLRVIgVFJJUFBFRCEgSElUIFtFXSEnLCAnI2ZmNTk1ZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChtb3ZlWSA+IDApIHtcbiAgICAgICAgLy8gTG93ZXJpbmcgaG9vay9naXJkZXIgZ2VudGx5XG4gICAgICAgIHdpbmNoQWN0aXZlID0gQm9vbGVhbih0aGlzLmNhcnJpZWRHaXJkZXIpO1xuICAgICAgICB0aGlzLmhvb2tZID0gTWF0aC5taW4oTC5ob29rTWF4WSwgdGhpcy5ob29rWSArIGhvaXN0U3BlZWRQeCAqIDEuMTUgKiBkdCk7XG4gICAgICAgIHRoaXMudGhlcm1hbFBjdCA9IE1hdGgubWF4KDAsIHRoaXMudGhlcm1hbFBjdCAtIGNvb2xSYXRlICogMC44ICogZHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gSWRsZSBjb29saW5nXG4gICAgICAgIHRoaXMudGhlcm1hbFBjdCA9IE1hdGgubWF4KDAsIHRoaXMudGhlcm1hbFBjdCAtIGNvb2xSYXRlICogZHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBCcmFrZSBsb2NrZWQ6IGNvb2wgcmFwaWRseVxuICAgICAgdGhpcy50aGVybWFsUGN0ID0gTWF0aC5tYXgoMCwgdGhpcy50aGVybWFsUGN0IC0gY29vbFJhdGUgKiAxLjEgKiBkdCk7XG4gICAgfVxuXG4gICAgLy8gNi4gQXVkaW8gd2luY2ggaHVtIG1vZHVsYXRpb25cbiAgICBjb25zdCBsb2FkUmF0aW8gPSB0aGlzLnJhdGVkUG93ZXJLdyA+IDAgPyB0aGlzLnJlcXVpcmVkUG93ZXJLdyAvIHRoaXMucmF0ZWRQb3dlckt3IDogMDtcbiAgICBBdWRpb01hbmFnZXIudXBkYXRlV2luY2hIdW0odGhpcywgd2luY2hBY3RpdmUgJiYgIXRoaXMuYnJlYWtlclRyaXBwZWQsIGxvYWRSYXRpbyk7XG5cbiAgICAvLyA3LiBVcGRhdGUgc3BhcmtzICYgdmlzdWFsc1xuICAgIHRoaXMudXBkYXRlU3BhcmtzKGR0KTtcbiAgICB0aGlzLnJlZnJlc2hEeW5hbWljVmlzdWFscygpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdpcmRlckNyYXNoKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NyYXNoJywgMC44NSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMzAwLCAwLjAxNSk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnRyb2xsZXlYLCBMLmdyb3VuZFkgLSA4LCAyOCwgMHhmZjlmMWMpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy50cm9sbGV5WCwgTC5ncm91bmRZIC0gNTYsICdHSVJERVIgRFJPUFBFRCEgUkVTUEFXTkVEJywgJyNmZjU5NWUnKTtcblxuICAgIHRoaXMuZHJvcHMrKztcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDEyMCk7XG4gICAgaWYgKHRoaXMuY2FycmllZEdpcmRlcikge1xuICAgICAgLy8gUHV0IGRyb3BwZWQgZ2lyZGVyIGJhY2sgb24gc3RhZ2luZyBkZWNrIChwdXNoaW5nIGFueSBleGlzdGluZyBzdGFnZWQgZ2lyZGVyIGJhY2sgdG8gZnJvbnQgb2YgcXVldWUpXG4gICAgICBpZiAodGhpcy5zdGFnZWRHaXJkZXIpIHtcbiAgICAgICAgdGhpcy5naXJkZXJRdWV1ZS51bnNoaWZ0KHRoaXMuc3RhZ2VkR2lyZGVyKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3RhZ2VkR2lyZGVyID0gdGhpcy5jYXJyaWVkR2lyZGVyO1xuICAgICAgdGhpcy5jYXJyaWVkR2lyZGVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5jYWJsZVZ5ID0gMDtcbiAgICB0aGlzLmJyYWtlRW5nYWdlZCA9IGZhbHNlO1xuICAgIHRoaXMuaG9va1kgPSBMLmhvb2tNYXhZIC0gMTI7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNDUsXG4gICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgbWF4TGlmZTogMC43LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3BhcmtzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGFydGljbGVHZngpIHJldHVybjtcbiAgICB0aGlzLnBhcnRpY2xlR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocy5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMudnkgKz0gMjYwICogZHQ7XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgcy5saWZlIC8gcy5tYXhMaWZlKTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKHMuY29sb3IsIGFscGhhKTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFJlY3Qocy54IC0gcy5zaXplIC8gMiwgcy55IC0gcy5zaXplIC8gMiwgcy5zaXplLCBzLnNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFBoYXNlci5NYXRoLkNsYW1wKHgsIDEyMCwgdGhpcy5sYXlvdXQudyAtIDEyMCksIHksIG1zZywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzE0MGUyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTI1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hEeW5hbWljVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZyA9IHRoaXMuZHluYW1pY0dmeDtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBTdW5zZXQgcHJvZ3Jlc3Npb24gdGludFxuICAgIGlmICh0aGlzLnN1bnNldFRpbnQpIHtcbiAgICAgIGNvbnN0IGVsYXBzZWRSYXRpbyA9IDEgLSB0aGlzLnRpbWVSZW1haW5pbmcgLyB0aGlzLnNoaWZ0Q2ZnLnRpbWVMaW1pdFNlYztcbiAgICAgIHRoaXMuc3Vuc2V0VGludC5zZXRBbHBoYSgwLjA2ICsgZWxhcHNlZFJhdGlvICogMC4yOCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IGFjdGl2ZSB0YXJnZXQgc2t5c2NyYXBlciBmbG9vciBzbG90XG4gICAgY29uc3QgYWN0aXZlVGFyZ2V0U3BlYyA9IHRoaXMuY2FycmllZEdpcmRlciA/PyB0aGlzLnN0YWdlZEdpcmRlcjtcbiAgICBpZiAoYWN0aXZlVGFyZ2V0U3BlYykge1xuICAgICAgY29uc3QgZnkgPSB0aGlzLmdldEZsb29yWShhY3RpdmVUYXJnZXRTcGVjLnRhcmdldEZsb29yKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNCAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNS4yKTtcbiAgICAgIGNvbnN0IHNsb3RDb2xvciA9IHRoaXMuY2FycmllZEdpcmRlciA/IDB4MzhkOWE5IDogMHhmZmI3MDM7XG4gICAgICBnLmZpbGxTdHlsZShzbG90Q29sb3IsIDAuMTggKiBwdWxzZSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChMLnRvd2VyTGVmdFggKyAxMiwgZnkgLSAxNSwgTC50b3dlclcgLSAyNCwgMzAsIDUpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBzbG90Q29sb3IsIDAuODUgKiBwdWxzZSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KEwudG93ZXJMZWZ0WCArIDEyLCBmeSAtIDE1LCBMLnRvd2VyVyAtIDI0LCAzMCwgNSk7XG4gICAgfVxuXG4gICAgLy8gQ3JhbmUgVHJvbGxleSBDYXJyaWFnZSBvbiBKaWJcbiAgICBjb25zdCB0clcgPSAzNDtcbiAgICBjb25zdCB0ckggPSAxNDtcbiAgICBnLmZpbGxTdHlsZSh0aGlzLmJyZWFrZXJUcmlwcGVkID8gMHhmZjU5NWUgOiAweDJjMjQ0MCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodGhpcy50cm9sbGV5WCAtIHRyVyAvIDIsIEwuamliWSArIDIsIHRyVywgdHJILCAzKTtcbiAgICBnLmxpbmVTdHlsZSgyLCB0aGlzLmJyYWtlRW5nYWdlZCA/IDB4ZmY1OTVlIDogMHhmZmI3MDMsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy50cm9sbGV5WCAtIHRyVyAvIDIsIEwuamliWSArIDIsIHRyVywgdHJILCAzKTtcblxuICAgIC8vIFN0ZWVsIGhvaXN0IGNhYmxlXG4gICAgY29uc3QgY2FibGVDb2xvciA9IHRoaXMuYnJha2VFbmdhZ2VkID8gMHhmZjU5NWUgOiB0aGlzLmJyZWFrZXJUcmlwcGVkID8gMHhmZjlmMWMgOiAweGRiZTRmMDtcbiAgICBnLmxpbmVTdHlsZSh0aGlzLmJyYWtlRW5nYWdlZCA/IDMuNSA6IDIuNSwgY2FibGVDb2xvciwgMC45NSk7XG4gICAgZy5saW5lQmV0d2Vlbih0aGlzLnRyb2xsZXlYLCBMLmppYlkgKyB0ckggKyAyLCB0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZKTtcblxuICAgIC8vIFVwZGF0ZSBIb29rICYgQ2FycmllZCBHaXJkZXIgc3ByaXRlc1xuICAgIGlmICh0aGlzLmhvb2tTcHJpdGUpIHtcbiAgICAgIHRoaXMuaG9va1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnRyb2xsZXlYLCB0aGlzLmhvb2tZKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2FycmllZFNwcml0ZSAmJiB0aGlzLmNhcnJpZWRUYWdUZXh0KSB7XG4gICAgICBpZiAodGhpcy5jYXJyaWVkR2lyZGVyKSB7XG4gICAgICAgIGNvbnN0IHRleEtleSA9IHRoaXMuY2FycmllZEdpcmRlci5ydXN0ZWQgPyAnZ2lyZGVyX3J1c3RlZCcgOiAnZ2lyZGVyX3N0ZWVsJztcbiAgICAgICAgaWYgKHRoaXMuY2FycmllZFNwcml0ZS50ZXh0dXJlLmtleSAhPT0gdGV4S2V5KSB7XG4gICAgICAgICAgdGhpcy5jYXJyaWVkU3ByaXRlLnNldFRleHR1cmUodGV4S2V5KTtcbiAgICAgICAgICB0aGlzLmNhcnJpZWRTcHJpdGUuc2V0U2NhbGUoKEwudG93ZXJXIC0gMjIpIC8gdGhpcy5jYXJyaWVkU3ByaXRlLndpZHRoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmNhcnJpZWRTcHJpdGUuc2V0UG9zaXRpb24odGhpcy50cm9sbGV5WCwgdGhpcy5ob29rWSArIDI0KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBjb25zdCBydXN0SWNvbiA9IHRoaXMuY2FycmllZEdpcmRlci5ydXN0ZWQgPyAnXHUyNkEwUlVTVCAnIDogJyc7XG4gICAgICAgIHRoaXMuY2FycmllZFRhZ1RleHRcbiAgICAgICAgICAuc2V0UG9zaXRpb24odGhpcy50cm9sbGV5WCwgdGhpcy5ob29rWSAtIDIyKVxuICAgICAgICAgIC5zZXRUZXh0KGAke3J1c3RJY29ufSR7dGhpcy5jdXJyZW50RWZmZWN0aXZlTWFzc0tnfSBrZyBcdTIxOTIgRiR7dGhpcy5jYXJyaWVkR2lyZGVyLnRhcmdldEZsb29yfWApXG4gICAgICAgICAgLnNldENvbG9yKHRoaXMuY2FycmllZEdpcmRlci5ydXN0ZWQgPyAnI2ZmOWYxYycgOiAnI2ZmZDE2NicpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhcnJpZWRTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuY2FycmllZFRhZ1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIFN0YWdlZCBHaXJkZXIgb24gR3JvdW5kXG4gICAgaWYgKHRoaXMuc3RhZ2VkU3ByaXRlICYmIHRoaXMuc3RhZ2VkVGFnVGV4dCkge1xuICAgICAgaWYgKHRoaXMuc3RhZ2VkR2lyZGVyKSB7XG4gICAgICAgIGNvbnN0IHRleEtleSA9IHRoaXMuc3RhZ2VkR2lyZGVyLnJ1c3RlZCA/ICdnaXJkZXJfcnVzdGVkJyA6ICdnaXJkZXJfc3RlZWwnO1xuICAgICAgICBpZiAodGhpcy5zdGFnZWRTcHJpdGUudGV4dHVyZS5rZXkgIT09IHRleEtleSkge1xuICAgICAgICAgIHRoaXMuc3RhZ2VkU3ByaXRlLnNldFRleHR1cmUodGV4S2V5KTtcbiAgICAgICAgICB0aGlzLnN0YWdlZFNwcml0ZS5zZXRTY2FsZShcbiAgICAgICAgICAgIE1hdGgubWluKEwudG93ZXJXIC0gMjIsIEwuc3RhZ2luZ1cgLSAxNCkgLyB0aGlzLnN0YWdlZFNwcml0ZS53aWR0aFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zdGFnZWRTcHJpdGUuc2V0UG9zaXRpb24oTC5zdGFnaW5nWCwgTC5ncm91bmRZIC0gMTQpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGNvbnN0IHJ1c3RMYmwgPSB0aGlzLnN0YWdlZEdpcmRlci5ydXN0ZWQgPyAnXHUyNkEwIFJVU1RFRCAnIDogJyc7XG4gICAgICAgIGNvbnN0IGhNZXRlcnMgPSB0aGlzLnN0YWdlZEdpcmRlci50YXJnZXRGbG9vciAqIHRoaXMuc2hpZnRDZmcubWV0ZXJzUGVyRmxvb3I7XG4gICAgICAgIHRoaXMuc3RhZ2VkVGFnVGV4dFxuICAgICAgICAgIC5zZXRQb3NpdGlvbihMLnN0YWdpbmdYLCBMLmdyb3VuZFkgLSA0NClcbiAgICAgICAgICAuc2V0VGV4dChgJHtydXN0TGJsfSR7dGhpcy5zdGFnZWRHaXJkZXIubWFzc0tnfSBrZyBcdTIxOTIgRiR7dGhpcy5zdGFnZWRHaXJkZXIudGFyZ2V0Rmxvb3J9ICgke2hNZXRlcnN9bSlgKVxuICAgICAgICAgIC5zZXRDb2xvcih0aGlzLnN0YWdlZEdpcmRlci5ydXN0ZWQgPyAnI2ZmOWYxYycgOiAnI2ZmZjZlMCcpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YWdlZFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zdGFnZWRUYWdUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFplcm8gR3Jhdml0eSBXb3JrIFBpbGxcbiAgICBpZiAodGhpcy56ZXJvV29ya1BpbGwpIHtcbiAgICAgIGlmICh0aGlzLmhvcml6b250YWxaZXJvV29ya1RpbWVyID4gMCAmJiB0aGlzLmNhcnJpZWRHaXJkZXIpIHtcbiAgICAgICAgdGhpcy56ZXJvV29ya1BpbGxcbiAgICAgICAgICAuc2V0UG9zaXRpb24oUGhhc2VyLk1hdGguQ2xhbXAodGhpcy50cm9sbGV5WCwgMTUwLCBMLncgLSAxNTApLCBMLmppYlkgKyAzNClcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuemVyb1dvcmtQaWxsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFsZXJ0IEJhbm5lclxuICAgIGlmICh0aGlzLmFsZXJ0QmFubmVyKSB7XG4gICAgICBpZiAodGhpcy5icmVha2VyVHJpcHBlZCAmJiAhdGhpcy5icmFrZUVuZ2FnZWQpIHtcbiAgICAgICAgdGhpcy5hbGVydEJhbm5lclxuICAgICAgICAgIC5zZXRUZXh0KCdcdTI2QTEgQlJFQUtFUiBUUklQUEVEISBTTEFNIEUtQlJBS0UgW0VdIFRPIEZSRUVaRSBMT0FEIScpXG4gICAgICAgICAgLnNldEJhY2tncm91bmRDb2xvcignI2MxMTIxZmU4JylcbiAgICAgICAgICAuc2V0VmlzaWJsZShNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDE2KSA+IC0wLjMpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmJyYWtlRW5nYWdlZCkge1xuICAgICAgICB0aGlzLmFsZXJ0QmFubmVyXG4gICAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgICB0aGlzLmJyZWFrZXJUcmlwcGVkXG4gICAgICAgICAgICAgID8gYFx1RDgzRFx1REQxMiBFLUJSQUtFIExPQ0tFRCBcdTIwMTQgQ09PTElORyBCUkVBS0VSICgke01hdGgucm91bmQodGhpcy50aGVybWFsUGN0KX0lKWBcbiAgICAgICAgICAgICAgOiAnXHVEODNEXHVERDEyIEUtQlJBS0UgTE9DS0VEIFx1MjAxNCBQUkVTUyBVUC9ET1dOIE9SIFtFXSBUTyBSRVNVTUUnXG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IoJyM3YTI4MGJlOCcpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucmVxdWlyZWRQb3dlckt3ID4gdGhpcy5yYXRlZFBvd2VyS3cpIHtcbiAgICAgICAgdGhpcy5hbGVydEJhbm5lclxuICAgICAgICAgIC5zZXRUZXh0KFxuICAgICAgICAgICAgYFx1MjZBMCBNT1RPUiBPVkVSTE9BRCEgUD0ke3RoaXMucmVxdWlyZWRQb3dlckt3LnRvRml4ZWQoMSl9IGtXID4gJHt0aGlzLnJhdGVkUG93ZXJLdy50b0ZpeGVkKDApfSBrVyBcdTIwMTQgU0hJRlQgR0VBUiBVUCFgXG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNiNTQ3MDhlOCcpXG4gICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFsZXJ0QmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEhVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5zaGlmdENmZy5naXJkZXJzLmxlbmd0aDtcbiAgICBjb25zdCBkZWxpdiA9IHRoaXMuZGVsaXZlcmVkRmxvb3JzLnNpemU7XG5cbiAgICBpZiAodGhpcy5zaGlmdEJhZGdlVGV4dCkge1xuICAgICAgdGhpcy5zaGlmdEJhZGdlVGV4dC5zZXRUZXh0KFxuICAgICAgICBgU0hJRlQgJHt0aGlzLnNoaWZ0Q2ZnLnNoaWZ0TnVtYmVyfSAgXHUyMDIyICAke2RlbGl2fS8ke3RvdGFsfSBHSVJERVJTICBcdTIwMjIgIFNDT1JFICR7dGhpcy5zY29yZX1gXG4gICAgICApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRpbWVyVGV4dCAmJiB0aGlzLnRpbWVyQmFyRmlsbCkge1xuICAgICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy50aW1lUmVtYWluaW5nIC8gNjApO1xuICAgICAgY29uc3Qgc2VjcyA9IE1hdGguZmxvb3IodGhpcy50aW1lUmVtYWluaW5nICUgNjApO1xuICAgICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRpbWVSZW1haW5pbmcgLyB0aGlzLnNoaWZ0Q2ZnLnRpbWVMaW1pdFNlYywgMCwgMSk7XG4gICAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGBcdTI2MDAgJHtTdHJpbmcobWlucykucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcoc2VjcykucGFkU3RhcnQoMiwgJzAnKX1gKTtcbiAgICAgIHRoaXMudGltZXJUZXh0LnNldENvbG9yKHRoaXMudGltZVJlbWFpbmluZyA8IDIwID8gJyNmZjZiNmInIDogJyNmZmY2ZTAnKTtcbiAgICAgIHRoaXMudGltZXJCYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoMiwgKHRoaXMudGltZXJCYXJNYXhXIC0gNCkgKiByYXRpbyk7XG4gICAgICB0aGlzLnRpbWVyQmFyRmlsbC5zZXRGaWxsU3R5bGUodGhpcy50aW1lUmVtYWluaW5nIDwgMjAgPyAweGZmNTk1ZSA6IDB4ZmY5ZjFjKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50ZWxlbWV0cnlMZWZ0VGV4dCkge1xuICAgICAgY29uc3QgaE0gPSB0aGlzLmdldEhvb2tIZWlnaHRNZXRlcnMoKTtcbiAgICAgIGNvbnN0IG1hc3NTdHIgPSB0aGlzLmNhcnJpZWRHaXJkZXIgPyBgJHt0aGlzLmN1cnJlbnRFZmZlY3RpdmVNYXNzS2d9IGtnYCA6ICctLSBrZyc7XG4gICAgICBjb25zdCB3b3JrU3RyID0gYCR7dGhpcy50b3RhbFdvcmtLai50b0ZpeGVkKDApfSBrSmA7XG4gICAgICBjb25zdCB0YXJnZXRTdHIgPSB0aGlzLmNhcnJpZWRHaXJkZXJcbiAgICAgICAgPyBgRiR7dGhpcy5jYXJyaWVkR2lyZGVyLnRhcmdldEZsb29yfSAoJHt0aGlzLmNhcnJpZWRHaXJkZXIudGFyZ2V0Rmxvb3IgKiB0aGlzLnNoaWZ0Q2ZnLm1ldGVyc1BlckZsb29yfW0pYFxuICAgICAgICA6IHRoaXMuc3RhZ2VkR2lyZGVyXG4gICAgICAgID8gYE5FWFQ6IEYke3RoaXMuc3RhZ2VkR2lyZGVyLnRhcmdldEZsb29yfWBcbiAgICAgICAgOiAnRE9ORSc7XG4gICAgICB0aGlzLnRlbGVtZXRyeUxlZnRUZXh0LnNldFRleHQoXG4gICAgICAgIGBMT0FEOiAke21hc3NTdHJ9ICAgVEdUOiAke3RhcmdldFN0cn1cXG5gICtcbiAgICAgICAgICBgaDogJHtoTS50b0ZpeGVkKDEpfSBtICAgVz1tZ2g6ICR7d29ya1N0cn1cXG5gICtcbiAgICAgICAgICBgUCA9IG1naC90ID0gJHt0aGlzLnJlcXVpcmVkUG93ZXJLdy50b0ZpeGVkKDEpfSBrV2BcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHdhdHRhZ2UgZ2VhciBidXR0b24gaGlnaGxpZ2h0c1xuICAgIEdFQVJfT1JERVIuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5nZWFyQnV0dG9ucy5nZXQoaWQpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgY29uc3QgZyA9IE1PVE9SX0dFQVJTW2lkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuYWN0aXZlR2VhciA9PT0gaWQ7XG4gICAgICBlbnRyeS5iZy5zZXRGaWxsU3R5bGUoYWN0aXZlID8gZy5jb2xvciA6IDB4MjYxZjNiKTtcbiAgICAgIGVudHJ5LnR4dC5zZXRDb2xvcihhY3RpdmUgPyAnIzE2MTEyNCcgOiAnI2U1ZGZkMycpO1xuICAgIH0pO1xuXG4gICAgLy8gUG93ZXIgYmFyXG4gICAgaWYgKHRoaXMucG93ZXJCYXJGaWxsICYmIHRoaXMudGVsZW1ldHJ5UG93ZXJUZXh0KSB7XG4gICAgICBjb25zdCBwUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnJlcXVpcmVkUG93ZXJLdyAvIE1hdGgubWF4KDEsIHRoaXMucmF0ZWRQb3dlckt3KSwgMCwgMS4zNSk7XG4gICAgICBjb25zdCBvdmVybG9hZGVkID0gdGhpcy5yZXF1aXJlZFBvd2VyS3cgPiB0aGlzLnJhdGVkUG93ZXJLdztcbiAgICAgIHRoaXMucG93ZXJCYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoMiwgKHRoaXMucG93ZXJCYXJNYXhXIC0gNCkgKiBNYXRoLm1pbigxLCBwUmF0aW8pKTtcbiAgICAgIHRoaXMucG93ZXJCYXJGaWxsLnNldEZpbGxTdHlsZShvdmVybG9hZGVkID8gMHhmZjU5NWUgOiBwUmF0aW8gPiAwLjggPyAweGZmYjcwMyA6IDB4MzhkOWE5KTtcbiAgICAgIHRoaXMudGVsZW1ldHJ5UG93ZXJUZXh0XG4gICAgICAgIC5zZXRUZXh0KGBQOiAke3RoaXMucmVxdWlyZWRQb3dlckt3LnRvRml4ZWQoMSl9IC8gJHt0aGlzLnJhdGVkUG93ZXJLdy50b0ZpeGVkKDApfSBrV2ApXG4gICAgICAgIC5zZXRDb2xvcihvdmVybG9hZGVkID8gJyNmZjZiNmInIDogJyMzOGQ5YTknKTtcbiAgICB9XG5cbiAgICAvLyBUaGVybWFsIGJhclxuICAgIGlmICh0aGlzLnRoZXJtYWxCYXJGaWxsICYmIHRoaXMudGhlcm1hbFRleHQpIHtcbiAgICAgIGNvbnN0IHRoUmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRoZXJtYWxQY3QgLyAxMDAsIDAsIDEpO1xuICAgICAgdGhpcy50aGVybWFsQmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDIsICh0aGlzLnRoZXJtYWxCYXJNYXhXIC0gNCkgKiB0aFJhdGlvKTtcbiAgICAgIHRoaXMudGhlcm1hbEJhckZpbGwuc2V0RmlsbFN0eWxlKFxuICAgICAgICB0aGlzLmJyZWFrZXJUcmlwcGVkIHx8IHRoUmF0aW8gPiAwLjc4ID8gMHhmZjU5NWUgOiB0aFJhdGlvID4gMC40NSA/IDB4ZmZiNzAzIDogMHgzOGQ5YTlcbiAgICAgICk7XG4gICAgICB0aGlzLnRoZXJtYWxUZXh0XG4gICAgICAgIC5zZXRUZXh0KFxuICAgICAgICAgIHRoaXMuYnJlYWtlclRyaXBwZWQgPyBgVFJJUFBFRCEgJHtNYXRoLnJvdW5kKHRoaXMudGhlcm1hbFBjdCl9JWAgOiBgVEhFUk1BTDogJHtNYXRoLnJvdW5kKHRoaXMudGhlcm1hbFBjdCl9JWBcbiAgICAgICAgKVxuICAgICAgICAuc2V0Q29sb3IodGhpcy5icmVha2VyVHJpcHBlZCB8fCB0aFJhdGlvID4gMC43OCA/ICcjZmY2YjZiJyA6ICcjZmZkMTY2Jyk7XG4gICAgfVxuXG4gICAgLy8gSG9vayAmIEJyYWtlIGFjdGlvbiBidXR0b24gc3RhdGVzXG4gICAgaWYgKHRoaXMuaG9va0J0blR4dCAmJiB0aGlzLmhvb2tCdG5CZykge1xuICAgICAgdGhpcy5ob29rQnRuVHh0LnNldFRleHQodGhpcy5jYXJyaWVkR2lyZGVyID8gJ1BMQUNFXFxuW1NQQUNFXScgOiAnSE9PS1xcbltTUEFDRV0nKTtcbiAgICAgIHRoaXMuaG9va0J0bkJnLnNldEZpbGxTdHlsZSh0aGlzLmNhcnJpZWRHaXJkZXIgPyAweDFlNWM0YSA6IDB4MmIzYTU1KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYnJha2VCdG5CZyAmJiB0aGlzLmJyYWtlQnRuVHh0KSB7XG4gICAgICBjb25zdCBmbGFzaCA9IHRoaXMuYnJlYWtlclRyaXBwZWQgJiYgIXRoaXMuYnJha2VFbmdhZ2VkICYmIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogMTgpID4gMDtcbiAgICAgIHRoaXMuYnJha2VCdG5CZy5zZXRGaWxsU3R5bGUodGhpcy5icmFrZUVuZ2FnZWQgPyAweGQ2MjgyOCA6IGZsYXNoID8gMHhmZjU5NWUgOiAweDVjMTgyNCk7XG4gICAgICB0aGlzLmJyYWtlQnRuVHh0LnNldFRleHQodGhpcy5icmFrZUVuZ2FnZWQgPyAnTE9DS0VEXFxuW0VdJyA6ICdFLUJSQUtFXFxuW0VdJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNoaWZ0KHdvbjogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5maW5pc2hlZCkgcmV0dXJuO1xuICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgIEF1ZGlvTWFuYWdlci5zdG9wV2luY2hIdW0oKTtcblxuICAgIGlmICh3b24pIHtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc2hpZnRfY2xlYXInLCAwLjgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2JyZWFrZXJfdHJpcCcsIDAuNyk7XG4gICAgfVxuXG4gICAgY29uc3QgYXZnRWZmID1cbiAgICAgIHRoaXMuZWZmaWNpZW5jeVNhbXBsZXMgPiAwXG4gICAgICAgID8gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5lZmZpY2llbmN5V2VpZ2h0ZWRTdW0gLyB0aGlzLmVmZmljaWVuY3lTYW1wbGVzLCA0MCwgMTAwKVxuICAgICAgICA6IDg1O1xuICAgIGNvbnN0IHRpbWVCb251c1BjdCA9ICh0aGlzLnRpbWVSZW1haW5pbmcgLyB0aGlzLnNoaWZ0Q2ZnLnRpbWVMaW1pdFNlYykgKiAxMDA7XG4gICAgY29uc3QgZHJvcFBlbmFsdHkgPSB0aGlzLmRyb3BzICogMTI7XG4gICAgY29uc3QgZmluYWxFZmYgPSBQaGFzZXIuTWF0aC5DbGFtcChhdmdFZmYgLSBkcm9wUGVuYWx0eSwgMzAsIDEwMCk7XG5cbiAgICBsZXQgc3RhcnM6IDAgfCAxIHwgMiB8IDMgPSAwO1xuICAgIGlmICh3b24pIHtcbiAgICAgIHN0YXJzID0gMTtcbiAgICAgIGlmIChmaW5hbEVmZiA+PSA3NSAmJiB0aGlzLmRyb3BzIDw9IDEpIHN0YXJzID0gMjtcbiAgICAgIGlmIChmaW5hbEVmZiA+PSB0aGlzLnNoaWZ0Q2ZnLnBhckVmZmljaWVuY3kgJiYgdGltZUJvbnVzUGN0ID49IDIwICYmIHRoaXMuZHJvcHMgPT09IDApIHtcbiAgICAgICAgc3RhcnMgPSAzO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRpbWVCb251c1Njb3JlID0gd29uID8gTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiA4KSA6IDA7XG4gICAgY29uc3QgdG90YWxTY29yZSA9IHRoaXMuc2NvcmUgKyB0aW1lQm9udXNTY29yZSArICh3b24gPyBzdGFycyAqIDE1MCA6IDApO1xuICAgIGNvbnN0IGNyZWRpdHNFYXJuZWQgPSB3b25cbiAgICAgID8gTWF0aC5yb3VuZCg4MCArIHN0YXJzICogNDUgKyB0aGlzLnNoaWZ0Q2ZnLnNoaWZ0TnVtYmVyICogMjAgKyB0aGlzLmJyYWtlU2F2ZXMgKiAxNSlcbiAgICAgIDogTWF0aC5yb3VuZCh0aGlzLmRlbGl2ZXJlZEZsb29ycy5zaXplICogMjApO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldENhY2hlZFNhdmUoKTtcbiAgICBjb25zdCBuZXh0SGlnaGVzdCA9IHdvblxuICAgICAgPyBNYXRoLm1pbig1LCBNYXRoLm1heChzYXZlLmhpZ2hlc3RTaGlmdCwgdGhpcy5zaGlmdENmZy5zaGlmdE51bWJlciArIDEpKVxuICAgICAgOiBzYXZlLmhpZ2hlc3RTaGlmdDtcblxuICAgIHBlcnNpc3RTYXZlRGF0YSh7XG4gICAgICAuLi5zYXZlLFxuICAgICAgaGlnaGVzdFNoaWZ0OiBuZXh0SGlnaGVzdCxcbiAgICAgIGNyZWRpdHM6IHNhdmUuY3JlZGl0cyArIGNyZWRpdHNFYXJuZWQsXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHNhdmUuYmVzdFNjb3JlLCB0b3RhbFNjb3JlKSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlc3VsdDogU2hpZnRSZXN1bHQgPSB7XG4gICAgICBzaGlmdE51bWJlcjogdGhpcy5zaGlmdENmZy5zaGlmdE51bWJlcixcbiAgICAgIHNoaWZ0TmFtZTogdGhpcy5zaGlmdENmZy5uYW1lLFxuICAgICAgd29uLFxuICAgICAgcmVhc29uLFxuICAgICAgZGVsaXZlcmVkOiB0aGlzLmRlbGl2ZXJlZEZsb29ycy5zaXplLFxuICAgICAgdG90YWxHaXJkZXJzOiB0aGlzLnNoaWZ0Q2ZnLmdpcmRlcnMubGVuZ3RoLFxuICAgICAgdGltZVJlbWFpbmluZ1NlYzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgdGltZUxpbWl0U2VjOiB0aGlzLnNoaWZ0Q2ZnLnRpbWVMaW1pdFNlYyxcbiAgICAgIHRvdGFsV29ya0tqOiB0aGlzLnRvdGFsV29ya0tqLFxuICAgICAgcGVha1Bvd2VyS3c6IHRoaXMucGVha1Bvd2VyS3csXG4gICAgICBlZmZpY2llbmN5UGN0OiBmaW5hbEVmZixcbiAgICAgIGJyYWtlU2F2ZXM6IHRoaXMuYnJha2VTYXZlcyxcbiAgICAgIGRyb3BzOiB0aGlzLmRyb3BzLFxuICAgICAgc3RhcnMsXG4gICAgICBjcmVkaXRzRWFybmVkLFxuICAgICAgc2NvcmVFYXJuZWQ6IHRvdGFsU2NvcmUsXG4gICAgfTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1NTAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdTaGlmdFN1bW1hcnlTY2VuZScsIHJlc3VsdCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuZmluaXNoZWQgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnRDZmcuc2hpZnROdW1iZXIsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCAzIC0gdGhpcy5kcm9wcyksXG4gICAgICBjcmVkaXRzOiBnZXRDYWNoZWRTYXZlKCkuY3JlZGl0cyxcbiAgICAgIGRlbGl2ZXJlZDogdGhpcy5kZWxpdmVyZWRGbG9vcnMuc2l6ZSxcbiAgICAgIHRvdGFsR2lyZGVyczogdGhpcy5zaGlmdENmZy5naXJkZXJzLmxlbmd0aCxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICB0aGVybWFsUGN0OiBNYXRoLnJvdW5kKHRoaXMudGhlcm1hbFBjdCksXG4gICAgICBicmVha2VyVHJpcHBlZDogdGhpcy5icmVha2VyVHJpcHBlZCxcbiAgICAgIGJyYWtlRW5nYWdlZDogdGhpcy5icmFrZUVuZ2FnZWQsXG4gICAgICBhY3RpdmVHZWFyOiB0aGlzLmFjdGl2ZUdlYXIsXG4gICAgICByZXF1aXJlZFBvd2VyS3c6IE1hdGgucm91bmQodGhpcy5yZXF1aXJlZFBvd2VyS3cgKiAxMCkgLyAxMCxcbiAgICAgIHJhdGVkUG93ZXJLdzogTWF0aC5yb3VuZCh0aGlzLnJhdGVkUG93ZXJLdyAqIDEwKSAvIDEwLFxuICAgICAgd29ya0RvbmVLajogTWF0aC5yb3VuZCh0aGlzLnRvdGFsV29ya0tqICogMTApIC8gMTAsXG4gICAgICBjYXJyeWluZ0dpcmRlcjogQm9vbGVhbih0aGlzLmNhcnJpZWRHaXJkZXIpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy50cm9sbGV5WCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5ob29rWSksXG4gICAgICAgIGhlaWdodE1ldGVyczogTWF0aC5yb3VuZCh0aGlzLmdldEhvb2tIZWlnaHRNZXRlcnMoKSAqIDEwKSAvIDEwLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU0hJRlRTLCBVUEdSQURFUyB9IGZyb20gJy4uL2RhdGEvc2hpZnRzJztcbmltcG9ydCB7IGdldENhY2hlZFNhdmUsIHBlcnNpc3RTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNoaWZ0UmVzdWx0LCBVcGdyYWRlS2V5IH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vc3lzdGVtcy9BdWRpb01hbmFnZXInO1xuXG5leHBvcnQgY2xhc3MgU2hpZnRTdW1tYXJ5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHJlc3VsdCE6IFNoaWZ0UmVzdWx0O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIF90cmFuc2l0aW9uaW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTaGlmdFN1bW1hcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogUGFydGlhbDxTaGlmdFJlc3VsdD4pOiB2b2lkIHtcbiAgICB0aGlzLl90cmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gICAgdGhpcy5yZXN1bHQgPSB7XG4gICAgICBzaGlmdE51bWJlcjogZGF0YT8uc2hpZnROdW1iZXIgPz8gMSxcbiAgICAgIHNoaWZ0TmFtZTogZGF0YT8uc2hpZnROYW1lID8/ICdHb2xkZW4gSG91ciBGcmFtaW5nJyxcbiAgICAgIHdvbjogZGF0YT8ud29uID8/IHRydWUsXG4gICAgICByZWFzb246IGRhdGE/LnJlYXNvbiA/PyAnU0hJRlQgQ09NUExFVEUnLFxuICAgICAgZGVsaXZlcmVkOiBkYXRhPy5kZWxpdmVyZWQgPz8gMyxcbiAgICAgIHRvdGFsR2lyZGVyczogZGF0YT8udG90YWxHaXJkZXJzID8/IDMsXG4gICAgICB0aW1lUmVtYWluaW5nU2VjOiBkYXRhPy50aW1lUmVtYWluaW5nU2VjID8/IDQyLFxuICAgICAgdGltZUxpbWl0U2VjOiBkYXRhPy50aW1lTGltaXRTZWMgPz8gOTUsXG4gICAgICB0b3RhbFdvcmtLajogZGF0YT8udG90YWxXb3JrS2ogPz8gNDg1LFxuICAgICAgcGVha1Bvd2VyS3c6IGRhdGE/LnBlYWtQb3dlckt3ID8/IDI0LjUsXG4gICAgICBlZmZpY2llbmN5UGN0OiBkYXRhPy5lZmZpY2llbmN5UGN0ID8/IDg4LFxuICAgICAgYnJha2VTYXZlczogZGF0YT8uYnJha2VTYXZlcyA/PyAwLFxuICAgICAgZHJvcHM6IGRhdGE/LmRyb3BzID8/IDAsXG4gICAgICBzdGFyczogZGF0YT8uc3RhcnMgPz8gMyxcbiAgICAgIGNyZWRpdHNFYXJuZWQ6IGRhdGE/LmNyZWRpdHNFYXJuZWQgPz8gMjE1LFxuICAgICAgc2NvcmVFYXJuZWQ6IGRhdGE/LnNjb3JlRWFybmVkID8/IDE0NTAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgQXVkaW9NYW5hZ2VyLnN0b3BXaW5jaEh1bSgpO1xuXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnJlc3VsdC53b24gPyAnc3VtbWFyeScgOiAnZ2FtZW92ZXInO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnJlc3VsdC5zY29yZUVhcm5lZDtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNyZWRpdHMgPSBnZXRDYWNoZWRTYXZlKCkuY3JlZGl0cztcbiAgICB9XG5cbiAgICB0aGlzLmJ1aWxkVUkoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnU2hpZnRTdW1tYXJ5U2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5idWlsZFVJKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVUkoKTogdm9pZCB7XG4gICAgdGhpcy5jaGlsZHJlbi5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCBzYXZlID0gZ2V0Q2FjaGVkU2F2ZSgpO1xuXG4gICAgLy8gQmFja2Ryb3BcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ3NreWxpbmVfc3Vuc2V0Jyk7XG4gICAgYmcuc2V0U2NhbGUoTWF0aC5tYXgodyAvIGJnLndpZHRoLCBoIC8gYmcuaGVpZ2h0KSk7XG4gICAgdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgxMjBkMWQsIDAuNzIpO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4oNzgwLCB3IC0gMzIpO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGlzQ29tcGFjdCA/IGggLSAyNCA6IDUyMCwgaCAtIDI0KTtcbiAgICBjb25zdCBweCA9IHcgLyAyIC0gcGFuZWxXIC8gMjtcbiAgICBjb25zdCBweSA9IGggLyAyIC0gcGFuZWxIIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MTgxMzI2LCAwLjk0KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChweCwgcHksIHBhbmVsVywgcGFuZWxILCAxNCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgdGhpcy5yZXN1bHQud29uID8gMHhmZmI3MDMgOiAweGZmNTk1ZSwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHBhbmVsVywgcGFuZWxILCAxNCk7XG5cbiAgICAvLyBIZWFkZXJcbiAgICBjb25zdCBoZWFkZXJUaXRsZSA9IHRoaXMucmVzdWx0LndvblxuICAgICAgPyBgU0hJRlQgJHt0aGlzLnJlc3VsdC5zaGlmdE51bWJlcn0gQ09NUExFVEUhYFxuICAgICAgOiBgU1VOU0VUIERFQURMSU5FIE1JU1NFRGA7XG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBweSArIChpc0NvbXBhY3QgPyAyNiA6IDM0KSwgaGVhZGVyVGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzI0cHgnIDogJzMycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHRoaXMucmVzdWx0LndvbiA/ICcjZmZkMTY2JyA6ICcjZmY2YjZiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFyc1N0ciA9IHRoaXMucmVzdWx0LndvblxuICAgICAgPyAnXHUyNjA1Jy5yZXBlYXQodGhpcy5yZXN1bHQuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSB0aGlzLnJlc3VsdC5zdGFycylcbiAgICAgIDogdGhpcy5yZXN1bHQucmVhc29uO1xuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgcHkgKyAoaXNDb21wYWN0ID8gNTQgOiA2OCksIHN0YXJzU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0aGlzLnJlc3VsdC53b24gPyAnI2ZmYjcwMycgOiAnI2U1ZGZkMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3RhdHMgZ3JpZFxuICAgIGNvbnN0IHN0YXRzWSA9IHB5ICsgKGlzQ29tcGFjdCA/IDg2IDogMTEyKTtcbiAgICBjb25zdCBzdGF0cyA9IFtcbiAgICAgIHsgbGFiZWw6ICdHSVJERVJTJywgdmFsOiBgJHt0aGlzLnJlc3VsdC5kZWxpdmVyZWR9LyR7dGhpcy5yZXN1bHQudG90YWxHaXJkZXJzfWAgfSxcbiAgICAgIHsgbGFiZWw6ICdXT1JLIChXPW1naCknLCB2YWw6IGAke3RoaXMucmVzdWx0LnRvdGFsV29ya0tqLnRvRml4ZWQoMCl9IGtKYCB9LFxuICAgICAgeyBsYWJlbDogJ1BFQUsgUE9XRVInLCB2YWw6IGAke3RoaXMucmVzdWx0LnBlYWtQb3dlckt3LnRvRml4ZWQoMSl9IGtXYCB9LFxuICAgICAgeyBsYWJlbDogJ0VGRklDSUVOQ1knLCB2YWw6IGAke01hdGgucm91bmQodGhpcy5yZXN1bHQuZWZmaWNpZW5jeVBjdCl9JWAgfSxcbiAgICAgIHsgbGFiZWw6ICdDUkVESVRTJywgdmFsOiBgK1x1MjZBMSR7dGhpcy5yZXN1bHQuY3JlZGl0c0Vhcm5lZH1gIH0sXG4gICAgXTtcbiAgICBjb25zdCBjb2xXID0gKHBhbmVsVyAtIDQwKSAvIHN0YXRzLmxlbmd0aDtcbiAgICBzdGF0cy5mb3JFYWNoKChzdCwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3ggPSBweCArIDIwICsgY29sVyAqIGkgKyBjb2xXIC8gMjtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoc3gsIHN0YXRzWSArIDIyLCBjb2xXIC0gOCwgaXNDb21wYWN0ID8gNDYgOiA1NiwgMHgyNTFlM2EsIDAuOTUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4NDUzYjYzKTtcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN4LCBzdGF0c1kgKyAoaXNDb21wYWN0ID8gMTEgOiAxMyksIHN0LmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjYTlhMmJlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIHN0YXRzWSArIChpc0NvbXBhY3QgPyAzMSA6IDM2KSwgc3QudmFsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6IGkgPT09IDQgPyAnIzM4ZDlhOScgOiAnI2ZmZjZlMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB9KTtcblxuICAgIC8vIE1vdG9yIFR1bmluZyBVcGdyYWRlIFNob3BcbiAgICBjb25zdCBzaG9wSGVhZGVyWSA9IHN0YXRzWSArIChpc0NvbXBhY3QgPyA2MiA6IDc2KTtcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQocHggKyAyNCwgc2hvcEhlYWRlclksICdNT1RPUiBUVU5JTkcgQkFZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmI3MDMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dChweCArIHBhbmVsVyAtIDI0LCBzaG9wSGVhZGVyWSwgYEJBTks6IFx1MjZBMSR7c2F2ZS5jcmVkaXRzfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhkOWE5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICBjb25zdCBjYXJkU3RhcnRZID0gc2hvcEhlYWRlclkgKyAoaXNDb21wYWN0ID8gMTYgOiAyMik7XG4gICAgY29uc3QgdXBDYXJkVyA9IChwYW5lbFcgLSA1NikgLyAzO1xuICAgIGNvbnN0IHVwQ2FyZEggPSBpc0NvbXBhY3QgPyBNYXRoLm1heCg5NiwgcGFuZWxIIC0gKGNhcmRTdGFydFkgLSBweSkgLSA3MCkgOiAxNjg7XG5cbiAgICBVUEdSQURFUy5mb3JFYWNoKCh1cCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1eCA9IHB4ICsgMjAgKyBpZHggKiAodXBDYXJkVyArIDgpO1xuICAgICAgY29uc3QgbHZsID0gc2F2ZS51cGdyYWRlc1t1cC5rZXldO1xuICAgICAgY29uc3QgbWF4ZWQgPSBsdmwgPj0gdXAubWF4TGV2ZWw7XG4gICAgICBjb25zdCBjb3N0ID0gbWF4ZWQgPyAwIDogdXAuY29zdHNbbHZsXTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9ICFtYXhlZCAmJiBzYXZlLmNyZWRpdHMgPj0gY29zdDtcblxuICAgICAgY29uc3QgYm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJveC5maWxsU3R5bGUoMHgyMzFkMzYsIDAuOTYpO1xuICAgICAgYm94LmZpbGxSb3VuZGVkUmVjdCh1eCwgY2FyZFN0YXJ0WSwgdXBDYXJkVywgdXBDYXJkSCwgMTApO1xuICAgICAgYm94LmxpbmVTdHlsZSgyLCBjYW5BZmZvcmQgPyAweDM4ZDlhOSA6IDB4NDUzYjYzLCAxKTtcbiAgICAgIGJveC5zdHJva2VSb3VuZGVkUmVjdCh1eCwgY2FyZFN0YXJ0WSwgdXBDYXJkVywgdXBDYXJkSCwgMTApO1xuXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dCh1eCArIDEyLCBjYXJkU3RhcnRZICsgMTIsIHVwLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB1cENhcmRXIC0gMjQgfSxcbiAgICAgICAgfSk7XG5cbiAgICAgIC8vIExldmVsIHBpcHNcbiAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgdXAubWF4TGV2ZWw7IHArKykge1xuICAgICAgICB0aGlzLmFkZC5yZWN0YW5nbGUoXG4gICAgICAgICAgdXggKyAxOCArIHAgKiAyMixcbiAgICAgICAgICBjYXJkU3RhcnRZICsgKGlzQ29tcGFjdCA/IDM4IDogNDQpLFxuICAgICAgICAgIDE2LFxuICAgICAgICAgIDYsXG4gICAgICAgICAgcCA8IGx2bCA/IDB4ZmZiNzAzIDogMHgzYTMyNTJcbiAgICAgICAgKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFpc0NvbXBhY3QpIHtcbiAgICAgICAgdGhpcy5hZGQudGV4dCh1eCArIDEyLCBjYXJkU3RhcnRZICsgNTgsIHVwLmRlc2MsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNjOWMxZGInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB1cENhcmRXIC0gMjQgfSxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJ1eUJ0blkgPSBjYXJkU3RhcnRZICsgdXBDYXJkSCAtIChpc0NvbXBhY3QgPyAyMiA6IDI4KTtcbiAgICAgIGNvbnN0IGJ1eUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcih1eCArIHVwQ2FyZFcgLyAyLCBidXlCdG5ZKTtcbiAgICAgIGNvbnN0IGJ1eVcgPSB1cENhcmRXIC0gMjQ7XG4gICAgICBjb25zdCBidXlIID0gaXNDb21wYWN0ID8gMzIgOiAzNjtcbiAgICAgIGNvbnN0IGJ1eUJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShcbiAgICAgICAgICAwLFxuICAgICAgICAgIDAsXG4gICAgICAgICAgYnV5VyxcbiAgICAgICAgICBidXlILFxuICAgICAgICAgIG1heGVkID8gMHgzNDJkNGEgOiBjYW5BZmZvcmQgPyAweDM4ZDlhOSA6IDB4M2EzMjUyXG4gICAgICAgIClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgY2FuQWZmb3JkID8gMHhhM2ZmZTIgOiAweDU2NGM3NSk7XG4gICAgICBjb25zdCBidXlMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBtYXhlZCA/ICdNQVhFRCcgOiBgVVBHUkFERSBcdTI2QTEke2Nvc3R9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiBtYXhlZCA/ICcjOTQ4Y2FiJyA6IGNhbkFmZm9yZCA/ICcjMTExODIwJyA6ICcjOTQ4Y2FiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYnV5QnRuLmFkZChbYnV5QmcsIGJ1eUxibF0pO1xuICAgICAgaWYgKGNhbkFmZm9yZCkge1xuICAgICAgICBidXlCdG4uc2V0U2l6ZShidXlXLCBidXlIKTtcbiAgICAgICAgYnV5QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgYnV5QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucHVyY2hhc2VVcGdyYWRlKHVwLmtleSwgY29zdCkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIG5hdmlnYXRpb24gYnV0dG9uc1xuICAgIGNvbnN0IGZvb3RlclkgPSBweSArIHBhbmVsSCAtIChpc0NvbXBhY3QgPyAzMCA6IDM4KTtcbiAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5yZXN1bHQud29uICYmIHRoaXMucmVzdWx0LnNoaWZ0TnVtYmVyIDwgU0hJRlRTLmxlbmd0aDtcbiAgICBjb25zdCBwcmltYXJ5TGFiZWwgPSBoYXNOZXh0XG4gICAgICA/IGBORVhUOiBTSElGVCAke3RoaXMucmVzdWx0LnNoaWZ0TnVtYmVyICsgMX1gXG4gICAgICA6IHRoaXMucmVzdWx0LndvblxuICAgICAgPyAnUkVQTEFZIFNISUZUIDUnXG4gICAgICA6IGBSRVRSWSBTSElGVCAke3RoaXMucmVzdWx0LnNoaWZ0TnVtYmVyfWA7XG5cbiAgICB0aGlzLm1ha2VBY3Rpb25CdXR0b24odyAvIDIgKyA5NSwgZm9vdGVyWSwgMjEwLCBpc0NvbXBhY3QgPyA0MCA6IDQ2LCBwcmltYXJ5TGFiZWwsIDB4ZmZiNzAzLCAnIzE5MTMyNicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLl90cmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgICB0aGlzLl90cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3dpdGNoJywgMC41KTtcbiAgICAgIGNvbnN0IG5leHRTaGlmdCA9IGhhc05leHQgPyB0aGlzLnJlc3VsdC5zaGlmdE51bWJlciArIDEgOiB0aGlzLnJlc3VsdC5zaGlmdE51bWJlcjtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1BsYXlTY2VuZScsIHsgc2hpZnROdW1iZXI6IG5leHRTaGlmdCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMubWFrZUFjdGlvbkJ1dHRvbih3IC8gMiAtIDExNSwgZm9vdGVyWSwgMTYwLCBpc0NvbXBhY3QgPyA0MCA6IDQ2LCAnVElUTEUgTUVOVScsIDB4MmMyNDQyLCAnI2ZmZjZlMCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLl90cmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgICB0aGlzLl90cmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICAgIEF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfc3dpdGNoJywgMC40NSk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHB1cmNoYXNlVXBncmFkZShrZXk6IFVwZ3JhZGVLZXksIGNvc3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgaWYgKHNhdmUuY3JlZGl0cyA8IGNvc3QgfHwgc2F2ZS51cGdyYWRlc1trZXldID49IDMpIHJldHVybjtcbiAgICBBdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3BsYWNlJywgMC41NSk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHtcbiAgICAgIC4uLnNhdmUsXG4gICAgICBjcmVkaXRzOiBzYXZlLmNyZWRpdHMgLSBjb3N0LFxuICAgICAgdXBncmFkZXM6IHtcbiAgICAgICAgLi4uc2F2ZS51cGdyYWRlcyxcbiAgICAgICAgW2tleV06IHNhdmUudXBncmFkZXNba2V5XSArIDEsXG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuYnVpbGRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlQWN0aW9uQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgdywgaCwgZmlsbCkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmQxNjYpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIHR4dF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztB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UyxXQUFXO0FBQzVDLFVBQUksUUFBUSxLQUFLLE1BQU0sU0FBUyxXQUFXLEdBQUc7QUFDNUMsYUFBSyxVQUFVLElBQUk7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQWU7QUFDYixZQUFNLE9BQU8sS0FBSyxNQUFNLFNBQVMsV0FBVztBQUM1QyxVQUFJLFFBQVEsS0FBSyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQzVDLGFBQUssVUFBVSxLQUFLO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQUEsSUFDQSxXQUFXLFdBQVcsR0FBUztBQUM3QixXQUFLLE1BQU0sS0FBSyxZQUFZO0FBQzVCLFdBQUssTUFBTSxLQUFLLG1CQUFtQjtBQUNuQyxXQUFLLE1BQU0sTUFBTSxhQUFhLEVBQUUsYUFBYSxTQUFTLENBQUM7QUFBQSxJQUN6RDtBQUFBLEVBQ0Y7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImRpc3RYIiwgImRpc3RZIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
