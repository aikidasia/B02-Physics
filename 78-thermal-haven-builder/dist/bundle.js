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

  // ../tmp/pf-build-phaser-shim-iKO7Rt/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-iKO7Rt/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    sound;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(sound, initialMuted) {
      this.sound = sound;
      this.muted = initialMuted;
      this.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        if (this.sound.context?.state === "suspended") {
          this.sound.context.resume().catch(() => {
          });
        }
      }
      this.ensureBgm();
    }
    ensureBgm() {
      if (!this.unlocked) return;
      if (!this.sound.get("bgm_cozy")) {
        if (this.sound.game.cache.audio.exists("bgm_cozy")) {
          this.bgm = this.sound.add("bgm_cozy", { loop: true, volume: 0.28 });
          this.bgm.play();
        }
      } else {
        const existing = this.sound.get("bgm_cozy");
        if (existing && !existing.isPlaying) {
          existing.play({ loop: true, volume: 0.28 });
        }
        this.bgm = existing;
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(m) {
      this.muted = m;
      this.sound.mute = m;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playPlace(mat) {
      const keyMap = {
        METAL: "sfx_metal",
        INSULATION: "sfx_foam",
        VENT: "sfx_vent",
        FOIL: "sfx_foil",
        EMPTY: "sfx_erase"
      };
      this.playSfx(keyMap[mat], 0.55, 0.94 + Math.random() * 0.12);
    }
    playClick() {
      this.playSfx("sfx_click", 0.45, 0.96 + Math.random() * 0.08);
    }
    playFlare() {
      this.playSfx("sfx_flare", 0.55, 1);
    }
    playWin() {
      this.playSfx("sfx_win", 0.7, 1);
    }
    playSfx(key, volume, rate) {
      if (this.muted || !this.unlocked) return;
      if (!this.sound.game.cache.audio.exists(key)) return;
      this.sound.play(key, { volume, rate });
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "thermal_haven_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 5,
    // Allow exploring levels freely while tracking stars & progression
    starsByLevel: {},
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  function cloneDefault() {
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      unlockedLevel: DEFAULT_SAVE.unlockedLevel,
      starsByLevel: { ...DEFAULT_SAVE.starsByLevel },
      muted: DEFAULT_SAVE.muted
    };
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return cloneDefault();
    const obj = raw;
    const stars = {};
    if (obj.starsByLevel && typeof obj.starsByLevel === "object") {
      for (const [k, v] of Object.entries(obj.starsByLevel)) {
        const id = Number(k);
        if (Number.isFinite(id) && Number.isFinite(v)) {
          stars[id] = Math.max(0, Math.min(3, Math.floor(v)));
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedLevel: Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(5, Math.floor(obj.unlockedLevel))) : DEFAULT_SAVE.unlockedLevel,
      starsByLevel: stars,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 400));
        const raw = await Promise.race([storage.get(STORAGE_KEY, null), timeout]);
        return hydrateSave(raw);
      } catch {
        return cloneDefault();
      }
    }
    try {
      const rawStr = window.localStorage.getItem(STORAGE_KEY);
      if (rawStr) return hydrateSave(JSON.parse(rawStr));
    } catch {
      if (memFallback.has(STORAGE_KEY)) {
        return hydrateSave(memFallback.get(STORAGE_KEY));
      }
    }
    return cloneDefault();
  }
  function saveProgress(data) {
    const clean = hydrateSave(data);
    memFallback.set(STORAGE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, clean).catch(() => {
      });
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [STORAGE_KEY]: getData() }), { intervalMs: 12e3 });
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
      const w = this.scale.width;
      const h = this.scale.height;
      this.cameras.main.setBackgroundColor("#142030");
      this.add.text(w / 2, h / 2 - 36, "Thermal Haven Builder", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#ffdf9e"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(w / 2, h / 2 + 16, 280, 18, 2373194).setOrigin(0.5);
      barBg.setStrokeStyle(2, 14198876);
      const barFill = this.add.rectangle(w / 2 - 136, h / 2 + 16, 4, 12, 15900477).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 272 * val);
      });
      this.load.image("bg_arctic", "assets/backgrounds/arctic_bg.png");
      this.load.image("bg_desert", "assets/backgrounds/desert_bg.png");
      this.load.image("bg_haven", "assets/backgrounds/haven_bg.png");
      this.load.image("architect", "assets/sprites/architect.png");
      this.load.spritesheet("materials", "assets/sprites/materials_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("appliances", "assets/sprites/appliances_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.audio("bgm_cozy", "assets/audio/cozy_haven_bgm.mp3");
      this.load.audio("sfx_metal", "assets/audio/place_metal.wav");
      this.load.audio("sfx_foam", "assets/audio/place_foam.wav");
      this.load.audio("sfx_vent", "assets/audio/place_vent.wav");
      this.load.audio("sfx_foil", "assets/audio/place_foil.wav");
      this.load.audio("sfx_erase", "assets/audio/erase.wav");
      this.load.audio("sfx_click", "assets/audio/ui_click.wav");
      this.load.audio("sfx_flare", "assets/audio/flare_whoosh.wav");
      this.load.audio("sfx_win", "assets/audio/level_win.wav");
    }
    create() {
      const initialSave = {
        ...DEFAULT_SAVE,
        starsByLevel: {}
      };
      const audio = new AudioManager(this.sound, initialSave.muted);
      this.registry.set("audio", audio);
      this.registry.set("saveData", initialSave);
      this.registry.set("screen", "title");
      loadSaveData().then((loaded) => {
        this.registry.set("saveData", loaded);
        audio.setMuted(loaded.muted);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "Arctic Cabin Basics",
      subtitle: "Stop Conduction Leaks",
      biome: "arctic",
      scienceTopic: "Conduction",
      hint: "Metal beams conduct warmth straight into the -25\xB0C snow! Replace them with Air Gap Insulation.",
      winInsight: "Conduction transfers heat through solid materials. Trapped air gaps conduct very poorly, keeping your cabin cozy!",
      budget: 150,
      threeStarBudgetLeft: 25,
      twoStarBudgetLeft: 10,
      hasSolarFlare: false,
      cols: 12,
      rows: 7,
      layout: [
        "CCCCCCCCCCCC",
        "CC##m##m##CC",
        "CCmAAAAAAmCC",
        "CCmAAAAAAmCC",
        "CCmAASAAAmCC",
        "CC########CC",
        "CCCCCCCCCCCC"
      ],
      zones: [
        { id: "A", label: "Arctic Cabin", minTemp: 18, maxTemp: 30, icon: "cabin" }
      ],
      appliances: [
        { col: 5, row: 4, frame: 0 }
        // Potbelly stove
      ],
      irEmitters: []
    },
    {
      id: 2,
      title: "Loft Convection Drafts",
      subtitle: "Seal Walls & Route Warm Air",
      biome: "arctic",
      scienceTopic: "Convection",
      hint: "Seal the freezing open drafts on the outer walls with Air Gap, then place Convection Vents in the ceiling above the stove so warm air rises to the Loft!",
      winInsight: "Convection moves heat through fluids and air: warm air is less dense and rises upward through open vents!",
      budget: 130,
      threeStarBudgetLeft: 35,
      twoStarBudgetLeft: 15,
      hasSolarFlare: false,
      cols: 12,
      rows: 7,
      layout: [
        "CCCCCCCCCCCC",
        "CC########CC",
        "CC.BBBBBBmCC",
        "CC##iii###CC",
        "CC.AASAAA#CC",
        "CC########CC",
        "CCCCCCCCCCCC"
      ],
      zones: [
        { id: "A", label: "Lower Cabin", minTemp: 18, maxTemp: 32, icon: "cabin" },
        { id: "B", label: "Upper Loft", minTemp: 18, maxTemp: 28, icon: "cabin" }
      ],
      appliances: [
        { col: 5, row: 4, frame: 0 },
        // Stove downstairs
        { col: 7, row: 2, frame: 2 }
        // Research thermometer in loft
      ],
      irEmitters: []
    },
    {
      id: 3,
      title: "Desert Solar Oven",
      subtitle: "Trap Radiation & Isolate Sensors",
      biome: "desert",
      scienceTopic: "Radiation & Conduction",
      hint: "Line the Solar Cooker wall with Mirror Foil to trap heat, replace the Metal divider with Air Gap, and shield the Sensor Bay roof with Mirror Foil!",
      winInsight: "Radiation travels as invisible infrared waves through space and glass. Mirror Foil bounces radiation while Air Gaps stop conduction!",
      budget: 170,
      threeStarBudgetLeft: 30,
      twoStarBudgetLeft: 10,
      hasSolarFlare: false,
      cols: 12,
      rows: 7,
      layout: [
        "HHHHHHHHHHHH",
        "H#GGGGG#..#H",
        "H.KKKKKmBB#H",
        "H.KKKKKmBB#H",
        "H.KKKKKmBB#H",
        "H##########H",
        "HHHHHHHHHHHH"
      ],
      zones: [
        { id: "A", label: "Solar Cooker", minTemp: 125, maxTemp: null, icon: "cooker" },
        { id: "B", label: "Sensor Bay", minTemp: null, maxTemp: 46, icon: "sensor" }
      ],
      appliances: [
        { col: 4, row: 4, frame: 1 },
        // Solar cooking pot
        { col: 9, row: 4, frame: 2 }
        // Sensor console
      ],
      irEmitters: [
        { col: 2, row: 0, dx: 0, dy: 1 },
        { col: 3, row: 0, dx: 0, dy: 1 },
        { col: 4, row: 0, dx: 0, dy: 1 },
        { col: 5, row: 0, dx: 0, dy: 1 },
        { col: 6, row: 0, dx: 0, dy: 1 },
        { col: 8, row: 0, dx: 0, dy: 1 },
        { col: 9, row: 0, dx: 0, dy: 1 }
      ]
    },
    {
      id: 4,
      title: "Solar Flare Spike",
      subtitle: "Survive Intense Radiant Spikes",
      biome: "desert",
      scienceTopic: "Radiation Shielding",
      hint: "A Solar Flare blasts 2.6x IR radiation! Shield the Habitat roof with Mirror Foil, insulate the divider with Air Gap, and trap heat in the Collector!",
      winInsight: "Reflective foil shields bounce away sudden solar flare radiation before it can turn into conducted heat inside your habitat!",
      budget: 215,
      threeStarBudgetLeft: 25,
      twoStarBudgetLeft: 10,
      hasSolarFlare: true,
      cols: 12,
      rows: 7,
      layout: [
        "HHHHHHHHHHHH",
        "H#....##GG#H",
        "H#AAAAmQQQ.H",
        "H#AAAAmQQQ.H",
        "H#AAAAmQQQ.H",
        "H##########H",
        "HHHHHHHHHHHH"
      ],
      zones: [
        { id: "A", label: "Habitat Pod", minTemp: null, maxTemp: 46, icon: "sensor" },
        { id: "B", label: "Solar Collector", minTemp: 120, maxTemp: null, icon: "cooker" }
      ],
      appliances: [
        { col: 3, row: 4, frame: 2 },
        // Habitat sensor console
        { col: 8, row: 4, frame: 1 }
        // Collector pot
      ],
      irEmitters: [
        { col: 2, row: 0, dx: 0, dy: 1 },
        { col: 3, row: 0, dx: 0, dy: 1 },
        { col: 4, row: 0, dx: 0, dy: 1 },
        { col: 5, row: 0, dx: 0, dy: 1 },
        { col: 8, row: 0, dx: 0, dy: 1 },
        { col: 9, row: 0, dx: 0, dy: 1 }
      ]
    },
    {
      id: 5,
      title: "Master Thermal Haven",
      subtitle: "Bridge Arctic Cold & Desert Sun",
      biome: "haven",
      scienceTopic: "All 3 Heat Transfers",
      hint: "Seal the icy left wall with Air Gap, use 1 Metal Bridge in the center divider to share warmth from the Solar Kiln, and insulate the rest of the divider!",
      winInsight: "Master thermal architects combine all three: Air Gaps block Arctic conduction, Foil traps solar radiation, and a tuned Metal Bridge shares just enough warmth!",
      budget: 200,
      threeStarBudgetLeft: 35,
      twoStarBudgetLeft: 15,
      hasSolarFlare: true,
      cols: 14,
      rows: 7,
      layout: [
        "CCCCCCCHHHHHHH",
        "CC####.#GGGG#H",
        "C.AAAA.QQQQQ.H",
        "C.AAAA.QQQQQ.H",
        "C.AAAA.QQQQQ.H",
        "CC###########H",
        "CCCCCCCHHHHHHH"
      ],
      zones: [
        { id: "A", label: "Arctic Quarters", minTemp: 16, maxTemp: 36, icon: "cabin" },
        { id: "B", label: "Solar Kiln", minTemp: 125, maxTemp: null, icon: "cooker" }
      ],
      appliances: [
        { col: 3, row: 4, frame: 2 },
        // Arctic quarters monitor
        { col: 9, row: 4, frame: 1 }
        // Desert kiln cooker
      ],
      irEmitters: [
        { col: 8, row: 0, dx: 0, dy: 1 },
        { col: 9, row: 0, dx: 0, dy: 1 },
        { col: 10, row: 0, dx: 0, dy: 1 },
        { col: 11, row: 0, dx: 0, dy: 1 }
      ]
    }
  ];

  // src/materials.ts
  var MATERIALS = {
    METAL: {
      id: "METAL",
      label: "Metal Bridge",
      shortTag: "Conducts Heat",
      cost: 10,
      frame: 0,
      conductivity: 0.92,
      convectionUp: 0,
      convectionSide: 0,
      irReflect: 0.15,
      irAbsorb: 0.85,
      irTransmit: 0,
      hotkey: "1",
      accentHex: 14252600
    },
    INSULATION: {
      id: "INSULATION",
      label: "Air Gap",
      shortTag: "Stops Conduction",
      cost: 15,
      frame: 1,
      conductivity: 0.015,
      convectionUp: 0,
      convectionSide: 0,
      irReflect: 0.2,
      irAbsorb: 0.15,
      irTransmit: 0,
      hotkey: "2",
      accentHex: 15916992
    },
    VENT: {
      id: "VENT",
      label: "Conv. Vent",
      shortTag: "Rising Warm Air",
      cost: 12,
      frame: 2,
      conductivity: 0.1,
      convectionUp: 1.85,
      convectionSide: 0.55,
      irReflect: 0.15,
      irAbsorb: 0.25,
      irTransmit: 0.35,
      hotkey: "3",
      accentHex: 14198840
    },
    FOIL: {
      id: "FOIL",
      label: "Mirror Foil",
      shortTag: "Reflects IR Rays",
      cost: 20,
      frame: 3,
      conductivity: 0.12,
      convectionUp: 0,
      convectionSide: 0,
      irReflect: 0.95,
      irAbsorb: 0.05,
      irTransmit: 0,
      hotkey: "4",
      accentHex: 12114152
    },
    EMPTY: {
      id: "EMPTY",
      label: "Erase",
      shortTag: "Open Air / Refund",
      cost: 0,
      frame: -1,
      conductivity: 0.35,
      convectionUp: 0.95,
      convectionSide: 0.75,
      irReflect: 0,
      irAbsorb: 0.08,
      irTransmit: 0.92,
      hotkey: "5",
      accentHex: 8164264
    }
  };
  var TOOL_ORDER = [
    "METAL",
    "INSULATION",
    "VENT",
    "FOIL",
    "EMPTY"
  ];

  // src/simulation.ts
  var TEMP_COLD = -25;
  var TEMP_HOT = 45;
  var TEMP_HEATER = 45;
  var COND_SCALE = 1.65;
  var CONV_SCALE = 1.55;
  var BASE_IR_POWER = 64;
  var FLARE_MULTIPLIER = 2.6;
  var ThermalSim = class {
    level;
    cells = [];
    irRays = [];
    creditsSpent = 0;
    simTime = 0;
    flareActive = false;
    flareIntensity = 0;
    // 0..1 smooth blend
    testRunning = false;
    testElapsed = 0;
    testDuration = 6;
    stableHoldTime = 0;
    won = false;
    constructor(level) {
      this.level = level;
      this.reset(level);
    }
    reset(level) {
      if (level) this.level = level;
      this.cells = [];
      this.irRays = [];
      this.creditsSpent = 0;
      this.simTime = 0;
      this.flareActive = false;
      this.flareIntensity = 0;
      this.testRunning = false;
      this.testElapsed = 0;
      this.stableHoldTime = 0;
      this.won = false;
      const startRoomTemp = this.level.biome === "arctic" ? 12 : this.level.biome === "desert" ? 42 : 20;
      for (let r = 0; r < this.level.rows; r++) {
        const rowArr = [];
        const line = this.level.layout[r] || "";
        for (let c = 0; c < this.level.cols; c++) {
          const ch = line[c] || "C";
          let kind = "OUTSIDE_COLD";
          let material = "EMPTY";
          let zoneId = null;
          let absorber = false;
          let temp = startRoomTemp;
          switch (ch) {
            case "C":
              kind = "OUTSIDE_COLD";
              temp = TEMP_COLD;
              break;
            case "H":
              kind = "OUTSIDE_HOT";
              temp = TEMP_HOT;
              break;
            case "#":
              kind = "WOOD_FRAME";
              temp = startRoomTemp;
              break;
            case "G":
              kind = "GLASS";
              temp = TEMP_HOT;
              break;
            case "S":
              kind = "HEATER";
              zoneId = "A";
              temp = TEMP_HEATER;
              break;
            case "A":
              kind = "ROOM";
              zoneId = "A";
              temp = startRoomTemp;
              break;
            case "B":
              kind = "ROOM";
              zoneId = "B";
              temp = startRoomTemp;
              break;
            case "K":
              kind = "ROOM";
              zoneId = "A";
              absorber = true;
              temp = 65;
              break;
            case "Q":
              kind = "ROOM";
              zoneId = "B";
              absorber = true;
              temp = 65;
              break;
            case ".":
              kind = "SLOT";
              material = "EMPTY";
              break;
            case "m":
              kind = "SLOT";
              material = "METAL";
              break;
            case "i":
              kind = "SLOT";
              material = "INSULATION";
              break;
            case "v":
              kind = "SLOT";
              material = "VENT";
              break;
            case "f":
              kind = "SLOT";
              material = "FOIL";
              break;
            default:
              kind = "OUTSIDE_COLD";
              temp = TEMP_COLD;
          }
          if (kind === "SLOT") {
            this.creditsSpent += MATERIALS[material].cost;
          }
          rowArr.push({
            col: c,
            row: r,
            kind,
            material,
            zoneId,
            absorber,
            temp,
            prevTemp: temp,
            condFluxX: 0,
            condFluxY: 0,
            convFluxY: 0,
            irHit: 0,
            irReflected: false
          });
        }
        this.cells.push(rowArr);
      }
      this.step(1.5, false);
    }
    getCreditsLeft() {
      return this.level.budget - this.creditsSpent;
    }
    canPlace(col, row, mat) {
      const cell = this.getCell(col, row);
      if (!cell || cell.kind !== "SLOT") return false;
      if (cell.material === mat) return false;
      const delta = MATERIALS[mat].cost - MATERIALS[cell.material].cost;
      return this.creditsSpent + delta <= this.level.budget;
    }
    placeMaterial(col, row, mat) {
      const cell = this.getCell(col, row);
      if (!cell || cell.kind !== "SLOT") return false;
      if (cell.material === mat) return false;
      const delta = MATERIALS[mat].cost - MATERIALS[cell.material].cost;
      if (this.creditsSpent + delta > this.level.budget) return false;
      cell.material = mat;
      this.creditsSpent += delta;
      this.stableHoldTime = 0;
      return true;
    }
    getCell(col, row) {
      if (row < 0 || row >= this.level.rows || col < 0 || col >= this.level.cols) {
        return null;
      }
      return this.cells[row][col];
    }
    startTest() {
      this.testRunning = true;
      this.testElapsed = 0;
      this.stableHoldTime = 0;
    }
    stopTest() {
      this.testRunning = false;
      this.testElapsed = 0;
      this.flareActive = false;
    }
    step(dtSeconds, allowWinCheck = true) {
      const subSteps = Math.max(1, Math.ceil(dtSeconds / 0.04));
      const subDt = dtSeconds / subSteps;
      for (let s = 0; s < subSteps; s++) {
        this.simTime += subDt;
        this.updateFlare(subDt);
        this.subStepPhysics(subDt);
        if (allowWinCheck && !this.won) {
          const statuses = this.getZoneStatuses();
          const allOk = statuses.every((z) => z.inRange);
          if (this.testRunning) {
            this.testElapsed += subDt;
            if (allOk) {
              this.stableHoldTime += subDt;
            } else {
              this.stableHoldTime = Math.max(0, this.stableHoldTime - subDt * 0.5);
            }
            if (this.testElapsed >= this.testDuration) {
              if (allOk && this.stableHoldTime >= this.testDuration * 0.65) {
                this.won = true;
                this.testRunning = false;
              } else {
                this.testRunning = false;
                this.testElapsed = 0;
                this.flareActive = false;
              }
            }
          } else if (!this.level.hasSolarFlare) {
            if (allOk) {
              this.stableHoldTime += subDt;
              if (this.stableHoldTime >= 3.2) {
                this.won = true;
              }
            } else {
              this.stableHoldTime = 0;
            }
          }
        }
      }
    }
    updateFlare(dt) {
      if (!this.level.hasSolarFlare) {
        this.flareActive = false;
        this.flareIntensity = 0;
        return;
      }
      if (this.testRunning) {
        this.flareActive = this.testElapsed >= 1.5 && this.testElapsed <= 4.8;
      } else {
        const phase = this.simTime % 14;
        this.flareActive = phase >= 7.5 && phase <= 12;
      }
      const target = this.flareActive ? 1 : 0;
      this.flareIntensity += (target - this.flareIntensity) * Math.min(1, dt * 4.5);
    }
    getConductivity(c) {
      switch (c.kind) {
        case "OUTSIDE_COLD":
        case "OUTSIDE_HOT":
          return 0.85;
        case "WOOD_FRAME":
          return 0.032;
        case "GLASS":
          return 0.055;
        case "HEATER":
          return 0.55;
        case "ROOM":
          return 0.34;
        case "SLOT":
          return MATERIALS[c.material].conductivity;
      }
    }
    isAirPermeable(c) {
      if (c.kind === "ROOM" || c.kind === "HEATER") return true;
      if (c.kind === "SLOT") {
        return c.material === "EMPTY" || c.material === "VENT";
      }
      return false;
    }
    isExterior(c) {
      return c.kind === "OUTSIDE_COLD" || c.kind === "OUTSIDE_HOT";
    }
    subStepPhysics(dt) {
      const rows = this.level.rows;
      const cols = this.level.cols;
      const deltaT = Array.from(
        { length: rows },
        () => new Array(cols).fill(0)
      );
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = this.cells[r][c];
          cell.prevTemp = cell.temp;
          cell.condFluxX = 0;
          cell.condFluxY = 0;
          cell.convFluxY = 0;
          cell.irHit = 0;
          cell.irReflected = false;
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const a = this.cells[r][c];
          if (c + 1 < cols) {
            const b = this.cells[r][c + 1];
            const kA = this.getConductivity(a);
            const kB = this.getConductivity(b);
            const kEff = 2 * kA * kB / (kA + kB + 1e-6);
            let flux = kEff * (a.temp - b.temp) * COND_SCALE;
            const airA = this.isAirPermeable(a);
            const airB = this.isAirPermeable(b);
            if (airA && airB) {
              const sideCoeff = a.kind === "SLOT" && a.material === "VENT" || b.kind === "SLOT" && b.material === "VENT" ? 0.65 : 0.55;
              flux += sideCoeff * (a.temp - b.temp);
            } else if (this.isExterior(a) && b.kind === "SLOT" && (b.material === "EMPTY" || b.material === "VENT") || this.isExterior(b) && a.kind === "SLOT" && (a.material === "EMPTY" || a.material === "VENT")) {
              flux += 1.45 * (a.temp - b.temp);
            }
            a.condFluxX = flux;
            deltaT[r][c] -= flux * dt;
            deltaT[r][c + 1] += flux * dt;
          }
          if (r + 1 < rows) {
            const b = this.cells[r + 1][c];
            const kA = this.getConductivity(a);
            const kB = this.getConductivity(b);
            const kEff = 2 * kA * kB / (kA + kB + 1e-6);
            const condFlux = kEff * (a.temp - b.temp) * COND_SCALE;
            a.condFluxY = condFlux;
            deltaT[r][c] -= condFlux * dt;
            deltaT[r + 1][c] += condFlux * dt;
            const airA = this.isAirPermeable(a);
            const airB = this.isAirPermeable(b);
            if (airA && airB) {
              const isVent = a.kind === "SLOT" && a.material === "VENT" || b.kind === "SLOT" && b.material === "VENT";
              const diffUp = b.temp - a.temp;
              if (diffUp > 0) {
                const upCoeff = isVent ? 2.1 : 1.05;
                const convFlux = upCoeff * diffUp * CONV_SCALE;
                a.convFluxY += convFlux;
                b.convFluxY += convFlux;
                deltaT[r][c] += convFlux * dt;
                deltaT[r + 1][c] -= convFlux * dt;
              } else {
                const mixFlux = (isVent ? 0.35 : 0.25) * diffUp;
                deltaT[r][c] += mixFlux * dt;
                deltaT[r + 1][c] -= mixFlux * dt;
              }
            } else if (this.isExterior(a) && b.kind === "SLOT" && (b.material === "EMPTY" || b.material === "VENT") || this.isExterior(b) && a.kind === "SLOT" && (a.material === "EMPTY" || a.material === "VENT")) {
              const draft = 1.35 * (a.temp - b.temp);
              deltaT[r][c] -= draft * dt;
              deltaT[r + 1][c] += draft * dt;
            }
          }
        }
      }
      this.irRays = [];
      const irMult = 1 + this.flareIntensity * (FLARE_MULTIPLIER - 1);
      const baseRayEnergy = BASE_IR_POWER * irMult;
      for (const emitter of this.level.irEmitters) {
        let cx = emitter.col;
        let cy = emitter.row;
        let energy = baseRayEnergy;
        let steps = 0;
        while (steps < 16 && energy > 2) {
          const nx = cx + emitter.dx;
          const ny = cy + emitter.dy;
          const target = this.getCell(nx, ny);
          if (!target) break;
          if (target.kind === "OUTSIDE_HOT" || target.kind === "OUTSIDE_COLD") {
            this.irRays.push({
              x0: cx,
              y0: cy,
              x1: nx,
              y1: ny,
              reflected: false,
              intensity: energy / BASE_IR_POWER
            });
            cx = nx;
            cy = ny;
            steps++;
            continue;
          }
          if (target.kind === "GLASS") {
            this.irRays.push({
              x0: cx,
              y0: cy,
              x1: nx,
              y1: ny,
              reflected: false,
              intensity: energy / BASE_IR_POWER
            });
            deltaT[ny][nx] += energy * 0.06 * dt;
            energy *= 0.92;
            cx = nx;
            cy = ny;
            steps++;
            continue;
          }
          if (target.kind === "ROOM") {
            this.irRays.push({
              x0: cx,
              y0: cy,
              x1: nx,
              y1: ny,
              reflected: false,
              intensity: energy / BASE_IR_POWER
            });
            const absFrac = target.absorber ? 0.58 : 0.42;
            deltaT[ny][nx] += energy * absFrac * dt;
            target.irHit += energy * absFrac;
            energy *= 1 - absFrac * 0.65;
            cx = nx;
            cy = ny;
            steps++;
            continue;
          }
          if (target.kind === "SLOT") {
            const spec = MATERIALS[target.material];
            this.irRays.push({
              x0: cx,
              y0: cy,
              x1: nx,
              y1: ny,
              reflected: false,
              intensity: energy / BASE_IR_POWER
            });
            if (target.material === "FOIL") {
              target.irReflected = true;
              deltaT[ny][nx] += energy * spec.irAbsorb * dt;
              this.irRays.push({
                x0: nx,
                y0: ny,
                x1: cx,
                y1: cy,
                reflected: true,
                intensity: energy * spec.irReflect / BASE_IR_POWER
              });
              break;
            }
            deltaT[ny][nx] += energy * spec.irAbsorb * dt;
            target.irHit += energy * spec.irAbsorb;
            if (spec.irTransmit > 0.1) {
              energy *= spec.irTransmit;
              cx = nx;
              cy = ny;
              steps++;
              continue;
            }
            break;
          }
          this.irRays.push({
            x0: cx,
            y0: cy,
            x1: nx,
            y1: ny,
            reflected: false,
            intensity: energy / BASE_IR_POWER
          });
          deltaT[ny][nx] += energy * 0.16 * dt;
          break;
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cell = this.cells[r][c];
          if (cell.kind === "OUTSIDE_COLD") {
            cell.temp = TEMP_COLD;
            continue;
          }
          if (cell.kind === "OUTSIDE_HOT") {
            cell.temp = TEMP_HOT;
            continue;
          }
          let nextT = cell.temp + deltaT[r][c];
          if (cell.kind === "HEATER") {
            nextT += (TEMP_HEATER - nextT) * Math.min(1, 5.5 * dt);
          }
          if (cell.absorber && nextT > 48) {
            let foilNeighbors = 0;
            const dirs = [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1]
            ];
            for (const [dc, dr] of dirs) {
              const nb = this.getCell(c + dc, r + dr);
              if (nb && nb.kind === "SLOT" && nb.material === "FOIL") {
                foilNeighbors++;
              }
            }
            const trapFactor = Math.max(0.28, 1 - foilNeighbors * 0.36);
            nextT -= (nextT - 45) * 0.14 * trapFactor * dt;
          }
          if (this.level.biome === "desert" && cell.kind === "ROOM" && !cell.absorber) {
            nextT += (32 - nextT) * 0.22 * dt;
          }
          cell.temp = Math.max(-35, Math.min(220, nextT));
        }
      }
    }
    getZoneStatuses() {
      return this.level.zones.map((z) => {
        let sum = 0;
        let count = 0;
        for (let r = 0; r < this.level.rows; r++) {
          for (let c = 0; c < this.level.cols; c++) {
            const cell = this.cells[r][c];
            if (cell.zoneId === z.id && cell.kind === "ROOM") {
              sum += cell.temp;
              count++;
            }
          }
        }
        const avg = count > 0 ? sum / count : 20;
        const tooCold = z.minTemp !== null && avg < z.minTemp;
        const tooHot = z.maxTemp !== null && avg > z.maxTemp;
        return {
          id: z.id,
          label: z.label,
          avgTemp: avg,
          minTemp: z.minTemp,
          maxTemp: z.maxTemp,
          inRange: !tooCold && !tooHot,
          tooCold,
          tooHot
        };
      });
    }
    computeStars() {
      const left = this.getCreditsLeft();
      if (left >= this.level.threeStarBudgetLeft) return 3;
      if (left >= this.level.twoStarBudgetLeft) return 2;
      return 1;
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    levelIndex = 0;
    sim;
    selectedTool = "INSULATION";
    simSpeed = 1;
    paused = false;
    showHint = false;
    victoryShown = false;
    wasFlareActive = false;
    elapsed = 0;
    // Grid geometry computed by layoutScene()
    gridX = 0;
    gridY = 0;
    cellSize = 56;
    hoverCell = null;
    isPainting = false;
    paintMode = "place";
    lastPaintedKey = "";
    // Display layers
    bgImage;
    bgTint;
    houseGraphics;
    materialSprites = [];
    applianceSprites = [];
    thermalGraphics;
    hoverGraphics;
    cellTempLabels = [];
    zoneNameLabels = [];
    architectSprite;
    architectMoodText;
    // HUD Containers
    hudContainer;
    dockContainer;
    hintContainer;
    flareBanner;
    victoryContainer;
    // Dynamic HUD text/graphic refs
    creditsText;
    muteBtnLabel;
    speedBtnLabel;
    testBtnLabel;
    testBarFill;
    testBarMaxW = 100;
    zonePillRefs = [];
    toolButtons = /* @__PURE__ */ new Map();
    // Particles
    particles = [];
    particleAccum = 0;
    // Gamepad cursor
    gpCursor = null;
    gpMoveCooldown = 0;
    gpPrevButtons = [];
    // Listeners cleanup
    resizeHandler = null;
    unsubAutoSave = null;
    constructor() {
      super("GameScene");
    }
    init(data) {
      const reqId = data?.levelId ?? 1;
      const idx = LEVELS.findIndex((l) => l.id === reqId);
      this.levelIndex = idx >= 0 ? idx : 0;
      this.selectedTool = this.levelIndex === 1 ? "VENT" : "INSULATION";
      this.simSpeed = 1;
      this.paused = false;
      this.showHint = this.levelIndex === 0;
      this.victoryShown = false;
      this.wasFlareActive = false;
      this.elapsed = 0;
      this.hoverCell = null;
      this.isPainting = false;
      this.lastPaintedKey = "";
      this.particles = [];
      this.particleAccum = 0;
      this.gpCursor = null;
      this.gpMoveCooldown = 0;
      this.gpPrevButtons = [];
      this.materialSprites = [];
      this.applianceSprites = [];
      this.cellTempLabels = [];
      this.zoneNameLabels = [];
      this.zonePillRefs = [];
      this.toolButtons = /* @__PURE__ */ new Map();
    }
    create() {
      this.registry.set("screen", "playing");
      const level = LEVELS[this.levelIndex];
      this.sim = new ThermalSim(level);
      const bgKey = level.biome === "arctic" ? "bg_arctic" : level.biome === "desert" ? "bg_desert" : "bg_haven";
      this.bgImage = this.add.image(0, 0, bgKey).setOrigin(0.5);
      this.bgTint = this.add.rectangle(0, 0, 100, 100, 726564, 0.2).setOrigin(0.5);
      this.houseGraphics = this.add.graphics();
      this.buildGridSprites(level);
      this.thermalGraphics = this.add.graphics();
      this.hoverGraphics = this.add.graphics();
      this.architectSprite = this.add.image(0, 0, "architect").setOrigin(0.5, 1);
      this.architectMoodText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fff9e6",
        backgroundColor: "#1b2b3d",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 1);
      this.hudContainer = this.add.container(0, 0);
      this.dockContainer = this.add.container(0, 0);
      this.hintContainer = this.add.container(0, 0);
      this.flareBanner = this.add.container(0, 0);
      this.victoryContainer = this.add.container(0, 0).setVisible(false);
      this.layoutScene(this.scale.width, this.scale.height);
      this.syncGridSprites();
      this.syncHudValues();
      this.syncWindowHandle();
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", (pointer) => {
        const audio = this.registry.get("audio");
        audio?.unlockAndStartBgm();
        if (this.victoryShown) return;
        const cellCoord = this.screenToCell(pointer.x, pointer.y);
        if (cellCoord) {
          this.isPainting = true;
          this.paintMode = pointer.rightButtonDown() ? "erase" : "place";
          this.lastPaintedKey = "";
          this.tryPaintCell(cellCoord.col, cellCoord.row);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.victoryShown) {
          this.hoverCell = null;
          return;
        }
        const cellCoord = this.screenToCell(pointer.x, pointer.y);
        this.hoverCell = cellCoord;
        if (this.isPainting && pointer.isDown && cellCoord) {
          this.tryPaintCell(cellCoord.col, cellCoord.row);
        }
      });
      this.input.on("pointerup", () => {
        this.isPainting = false;
        this.lastPaintedKey = "";
      });
      this.bindKeyboard();
      this.resizeHandler = (size) => {
        if (!this.scene.isActive("GameScene")) return;
        this.layoutScene(size.width, size.height);
        this.syncGridSprites();
        this.syncHudValues();
      };
      this.scale.on("resize", this.resizeHandler);
      this.unsubAutoSave = registerAutoSave(() => {
        return this.registry.get("saveData") ?? DEFAULT_SAVE;
      });
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => this.selectTool("METAL"));
      kb.on("keydown-TWO", () => this.selectTool("INSULATION"));
      kb.on("keydown-THREE", () => this.selectTool("VENT"));
      kb.on("keydown-FOUR", () => this.selectTool("FOIL"));
      kb.on("keydown-FIVE", () => this.selectTool("EMPTY"));
      kb.on("keydown-R", () => this.resetLevel());
      kb.on("keydown-F", () => this.toggleSpeed());
      kb.on("keydown-H", () => this.toggleHint());
      kb.on("keydown-M", () => this.toggleMute());
      kb.on("keydown-SPACE", () => {
        if (this.victoryShown) {
          this.goNextLevel();
        } else {
          this.toggleTestBuild();
        }
      });
    }
    buildGridSprites(level) {
      this.materialSprites = [];
      this.cellTempLabels = [];
      for (let r = 0; r < level.rows; r++) {
        const matRow = [];
        const txtRow = [];
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          if (cell.kind === "SLOT") {
            const img = this.add.image(0, 0, "materials", 0).setOrigin(0.5).setVisible(false);
            matRow.push(img);
          } else {
            matRow.push(null);
          }
          if (cell.kind === "ROOM" || cell.kind === "HEATER") {
            const t = this.add.text(0, 0, "", {
              fontFamily: "VarelaRound, sans-serif",
              fontSize: "12px",
              color: "#fffaf0",
              stroke: "#16202c",
              strokeThickness: 3
            }).setOrigin(0.5);
            txtRow.push(t);
          } else {
            txtRow.push(null);
          }
        }
        this.materialSprites.push(matRow);
        this.cellTempLabels.push(txtRow);
      }
      this.applianceSprites = level.appliances.map(
        (app) => this.add.image(0, 0, "appliances", app.frame).setOrigin(0.5, 0.85)
      );
      this.zoneNameLabels = level.zones.map(
        (z) => this.add.text(0, 0, z.label.toUpperCase(), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#fff4d6",
          stroke: "#1a2533",
          strokeThickness: 4
        }).setOrigin(0.5)
      );
    }
    layoutScene(w, h) {
      const level = this.sim.level;
      const compact = h < 480 || w < 780;
      const cover = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setPosition(w / 2, h / 2).setScale(cover);
      this.bgTint.setPosition(w / 2, h / 2).setSize(w, h);
      const topBarH = compact ? 54 : 68;
      const bottomDockH = compact ? 68 : 86;
      const sidePad = compact ? 16 : 36;
      const availW = w - sidePad * 2;
      const availH = h - topBarH - bottomDockH - (compact ? 14 : 26);
      const showArch = w >= 980 && h >= 540;
      const gridMaxW = showArch ? availW - 128 : availW;
      this.cellSize = Math.max(
        26,
        Math.floor(Math.min(gridMaxW / level.cols, availH / level.rows))
      );
      const gridW = this.cellSize * level.cols;
      const gridH = this.cellSize * level.rows;
      this.gridX = Math.floor((w - gridW) / 2 + (showArch ? 36 : 0));
      this.gridY = Math.floor(topBarH + (availH - gridH) / 2 + (compact ? 6 : 12));
      const tileScale = this.cellSize * 0.94 / 256;
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cx = this.gridX + (c + 0.5) * this.cellSize;
          const cy = this.gridY + (r + 0.5) * this.cellSize;
          const img = this.materialSprites[r]?.[c];
          if (img) {
            img.setPosition(cx, cy).setScale(tileScale);
          }
          const lbl = this.cellTempLabels[r]?.[c];
          if (lbl) {
            lbl.setPosition(cx, cy).setFontSize(compact ? "10px" : "12px");
          }
        }
      }
      const appScale = this.cellSize * 1.12 / 256;
      level.appliances.forEach((app, i) => {
        const sp = this.applianceSprites[i];
        if (sp) {
          const cx = this.gridX + (app.col + 0.5) * this.cellSize;
          const cy = this.gridY + (app.row + 0.95) * this.cellSize;
          sp.setPosition(cx, cy).setScale(appScale);
        }
      });
      level.zones.forEach((z, idx) => {
        const lbl = this.zoneNameLabels[idx];
        if (!lbl) return;
        let sumX = 0;
        let minR = 99;
        let count = 0;
        for (let r = 0; r < level.rows; r++) {
          for (let c = 0; c < level.cols; c++) {
            const cell = this.sim.cells[r][c];
            if (cell.zoneId === z.id && cell.kind === "ROOM") {
              sumX += c;
              if (r < minR) minR = r;
              count++;
            }
          }
        }
        if (count > 0) {
          const avgC = sumX / count;
          lbl.setPosition(
            this.gridX + (avgC + 0.5) * this.cellSize,
            this.gridY + (minR + 0.24) * this.cellSize
          ).setFontSize(compact ? "11px" : "14px");
        }
      });
      if (showArch) {
        const archX = Math.max(66, this.gridX - 58);
        const archY = this.gridY + gridH - 4;
        const archScale = Math.min(0.46, gridH * 0.62 / 512);
        this.architectSprite.setVisible(true).setPosition(archX, archY).setScale(archScale);
        this.architectMoodText.setVisible(true).setPosition(archX, archY - 336 * archScale - 8);
      } else {
        this.architectSprite.setVisible(false);
        this.architectMoodText.setVisible(false);
      }
      this.drawCutawayStructure();
      this.buildTopHud(w, topBarH, compact);
      this.buildBottomDock(w, h, bottomDockH, compact);
      this.buildHintBanner(w, h, bottomDockH, compact);
      this.buildFlareBanner(w, topBarH, compact);
      if (this.victoryShown) {
        this.buildVictoryOverlay(w, h);
      }
    }
    drawCutawayStructure() {
      const g = this.houseGraphics;
      g.clear();
      const level = this.sim.level;
      const cs = this.cellSize;
      g.fillStyle(594718, 0.45);
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          if (cell.kind !== "OUTSIDE_COLD" && cell.kind !== "OUTSIDE_HOT") {
            g.fillRect(this.gridX + c * cs + 5, this.gridY + r * cs + 6, cs, cs);
          }
        }
      }
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          const x = this.gridX + c * cs;
          const y = this.gridY + r * cs;
          if (cell.kind === "WOOD_FRAME") {
            g.fillStyle(6504487, 0.96);
            g.fillRect(x, y, cs, cs);
            g.fillStyle(8147508, 0.7);
            g.fillRect(x + 3, y + 3, cs - 6, cs - 6);
            g.lineStyle(2, 3875603, 0.9);
            g.strokeRect(x, y, cs, cs);
            g.lineStyle(1, 4992794, 0.45);
            g.lineBetween(x + 4, y + cs * 0.35, x + cs - 4, y + cs * 0.35);
            g.lineBetween(x + 4, y + cs * 0.68, x + cs - 4, y + cs * 0.68);
          } else if (cell.kind === "GLASS") {
            g.fillStyle(9167615, 0.32);
            g.fillRect(x, y, cs, cs);
            g.lineStyle(2.5, 13956351, 0.9);
            g.strokeRect(x + 1, y + 1, cs - 2, cs - 2);
            g.lineStyle(2, 16777215, 0.55);
            g.lineBetween(x + cs * 0.2, y + cs * 0.78, x + cs * 0.65, y + cs * 0.22);
          } else if (cell.kind === "ROOM" || cell.kind === "HEATER") {
            const baseCol = cell.absorber ? 3089698 : 3484710;
            g.fillStyle(baseCol, 0.84);
            g.fillRect(x, y, cs, cs);
            g.lineStyle(1, 6047544, 0.28);
            g.strokeRect(x, y, cs, cs);
          } else if (cell.kind === "SLOT") {
            g.fillStyle(1452608, 0.58);
            g.fillRect(x + 1, y + 1, cs - 2, cs - 2);
            g.lineStyle(2, 6928614, 0.75);
            g.strokeRect(x + 3, y + 3, cs - 6, cs - 6);
          }
        }
      }
    }
    buildTopHud(w, barH, compact) {
      this.hudContainer.removeAll(true);
      this.zonePillRefs = [];
      const barBg = this.add.graphics();
      barBg.fillStyle(1253422, 0.92);
      barBg.fillRect(0, 0, w, barH);
      barBg.lineStyle(2, 14198876, 0.85);
      barBg.lineBetween(0, barH, w, barH);
      this.hudContainer.add(barBg);
      const pad = compact ? 8 : 14;
      const cy = barH / 2;
      const menuBtn = this.makePillButton(
        pad + (compact ? 26 : 34),
        cy,
        compact ? 52 : 68,
        compact ? 36 : 42,
        "Menu",
        2374226,
        8107224,
        compact ? 12 : 14,
        () => {
          this.playClick();
          this.scene.start("TitleScene");
        }
      );
      this.hudContainer.add(menuBtn.container);
      const lvlX = pad + (compact ? 60 : 78);
      const prevBtn = this.makePillButton(
        lvlX + 19,
        cy,
        38,
        compact ? 38 : 42,
        "<",
        2110022,
        14198876,
        16,
        () => this.switchLevel(-1)
      );
      const nextBtn = this.makePillButton(
        lvlX + (compact ? 128 : 178),
        cy,
        38,
        compact ? 38 : 42,
        ">",
        2110022,
        14198876,
        16,
        () => this.switchLevel(1)
      );
      const lvlCenter = (prevBtn.container.x + nextBtn.container.x) / 2;
      const lvlLabel = this.add.text(
        lvlCenter,
        cy - (compact ? 7 : 9),
        `Lv ${this.sim.level.id}/${LEVELS.length}`,
        {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "13px" : "16px",
          color: "#ffe39c"
        }
      ).setOrigin(0.5);
      const lvlSub = this.add.text(
        lvlCenter,
        cy + (compact ? 9 : 11),
        compact ? this.sim.level.scienceTopic.split(" ")[0] : this.sim.level.title,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: "#b5d6ee"
        }
      ).setOrigin(0.5);
      this.hudContainer.add([prevBtn.container, nextBtn.container, lvlLabel, lvlSub]);
      const muteBtn = this.makePillButton(
        w - pad - 22,
        cy,
        40,
        compact ? 36 : 42,
        this.isMuted() ? "Off" : "Sfx",
        2374226,
        8107224,
        compact ? 11 : 13,
        () => this.toggleMute()
      );
      this.muteBtnLabel = muteBtn.label;
      const hintBtn = this.makePillButton(
        w - pad - 68,
        cy,
        40,
        compact ? 36 : 42,
        "?",
        2834004,
        15777372,
        compact ? 15 : 18,
        () => this.toggleHint()
      );
      const credW = compact ? 92 : 126;
      const credX = w - pad - 96 - credW / 2;
      const credBg = this.add.graphics();
      credBg.fillStyle(2563602, 0.95);
      credBg.fillRoundedRect(credX - credW / 2, cy - (compact ? 18 : 21), credW, compact ? 36 : 42, 10);
      credBg.lineStyle(2, 15775048, 1);
      credBg.strokeRoundedRect(credX - credW / 2, cy - (compact ? 18 : 21), credW, compact ? 36 : 42, 10);
      this.creditsText = this.add.text(credX, cy, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "17px",
        color: "#ffe082"
      }).setOrigin(0.5);
      this.hudContainer.add([credBg, this.creditsText, hintBtn.container, muteBtn.container]);
      const zones = this.sim.level.zones;
      const leftEdge = nextBtn.container.x + 22;
      const rightEdge = credX - credW / 2 - 10;
      const centerAvail = Math.max(140, rightEdge - leftEdge);
      const pillGap = compact ? 6 : 12;
      const pillW = Math.min(compact ? 142 : 196, Math.floor((centerAvail - pillGap * (zones.length - 1)) / zones.length));
      const pillH = compact ? 42 : 48;
      const totalPillsW = zones.length * pillW + (zones.length - 1) * pillGap;
      const startX = leftEdge + (centerAvail - totalPillsW) / 2 + pillW / 2;
      zones.forEach((z, idx) => {
        const px = startX + idx * (pillW + pillGap);
        const pillCont = this.add.container(px, cy);
        const bg = this.add.graphics();
        const targetStr = z.minTemp !== null && z.maxTemp !== null ? `${z.minTemp}\u2013${z.maxTemp}\xB0C` : z.minTemp !== null ? `\u2265${z.minTemp}\xB0C` : `\u2264${z.maxTemp}\xB0C`;
        const tempText = this.add.text(-pillW / 2 + 10, -8, `${z.label}: --\xB0C`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: "#ffffff"
        }).setOrigin(0, 0.5);
        const statusText = this.add.text(-pillW / 2 + 10, 10, `Goal: ${targetStr}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: "#c8e4f8"
        }).setOrigin(0, 0.5);
        pillCont.add([bg, tempText, statusText]);
        this.hudContainer.add(pillCont);
        this.zonePillRefs.push({ bg, tempText, statusText, w: pillW, h: pillH });
      });
    }
    buildBottomDock(w, h, dockH, compact) {
      this.dockContainer.removeAll(true);
      this.toolButtons.clear();
      const dockTop = h - dockH;
      const bg = this.add.graphics();
      bg.fillStyle(1253422, 0.94);
      bg.fillRect(0, dockTop, w, dockH);
      bg.lineStyle(2, 14198876, 0.85);
      bg.lineBetween(0, dockTop, w, dockTop);
      this.dockContainer.add(bg);
      const cy = dockTop + dockH / 2;
      const pad = compact ? 8 : 16;
      const testW = compact ? 114 : 156;
      const speedW = compact ? 48 : 58;
      const resetW = compact ? 58 : 74;
      const actGap = compact ? 6 : 10;
      const testX = w - pad - testW / 2;
      const speedX = testX - testW / 2 - actGap - speedW / 2;
      const resetX = speedX - speedW / 2 - actGap - resetW / 2;
      const resetBtn = this.makePillButton(
        resetX,
        cy,
        resetW,
        compact ? 44 : 52,
        "Reset",
        3811364,
        14255210,
        compact ? 12 : 14,
        () => this.resetLevel()
      );
      const speedBtn = this.makePillButton(
        speedX,
        cy,
        speedW,
        compact ? 44 : 52,
        `${this.simSpeed}x`,
        2242638,
        8177904,
        compact ? 14 : 16,
        () => this.toggleSpeed()
      );
      this.speedBtnLabel = speedBtn.label;
      const testBtn = this.makePillButton(
        testX,
        cy,
        testW,
        compact ? 46 : 54,
        this.sim.level.hasSolarFlare ? "FLARE TEST" : "RUN TEST",
        14253342,
        16773310,
        compact ? 14 : 17,
        () => this.toggleTestBuild()
      );
      this.testBtnLabel = testBtn.label;
      this.testBarMaxW = testW - 14;
      this.testBarFill = this.add.rectangle(
        -this.testBarMaxW / 2,
        (compact ? 46 : 54) / 2 - 7,
        0,
        5,
        8189338
      ).setOrigin(0, 0.5);
      testBtn.container.add(this.testBarFill);
      this.dockContainer.add([resetBtn.container, speedBtn.container, testBtn.container]);
      const rightLimit = resetX - resetW / 2 - 12;
      const availToolsW = Math.max(240, rightLimit - pad);
      const toolGap = compact ? 6 : 10;
      const cardW = Math.min(
        compact ? 94 : 134,
        Math.floor((availToolsW - toolGap * (TOOL_ORDER.length - 1)) / TOOL_ORDER.length)
      );
      const cardH = compact ? 52 : 66;
      const startX = pad + cardW / 2;
      TOOL_ORDER.forEach((matId, idx) => {
        const spec = MATERIALS[matId];
        const tx = startX + idx * (cardW + toolGap);
        const cont = this.add.container(tx, cy);
        const cbg = this.add.graphics();
        cont.add(cbg);
        if (spec.frame >= 0) {
          const iconSize = compact ? 30 : 40;
          const icon = this.add.image(-cardW / 2 + iconSize * 0.65, 0, "materials", spec.frame).setScale(iconSize / 256);
          cont.add(icon);
        } else {
          const iconTxt = this.add.text(-cardW / 2 + (compact ? 18 : 24), 0, "\u2715", {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: compact ? "20px" : "24px",
            color: "#f28b82"
          }).setOrigin(0.5);
          cont.add(iconTxt);
        }
        const textX = -cardW / 2 + (compact ? 36 : 48);
        const lbl = this.add.text(textX, compact ? -9 : -11, compact ? spec.label.split(" ")[0] : spec.label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: "#fff9eb"
        }).setOrigin(0, 0.5);
        const costStr = spec.cost > 0 ? `${spec.cost} Cr` : "Refund";
        const sub = this.add.text(textX, compact ? 9 : 11, costStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: "#ffd984"
        }).setOrigin(0, 0.5);
        cont.add([lbl, sub]);
        cont.setSize(cardW, cardH);
        cont.setInteractive({ useHandCursor: true });
        cont.on("pointerdown", () => this.selectTool(matId));
        this.dockContainer.add(cont);
        this.toolButtons.set(matId, { container: cont, bg: cbg, label: lbl, sub, w: cardW, h: cardH });
      });
      this.refreshToolHighlights();
    }
    buildHintBanner(w, h, dockH, compact) {
      this.hintContainer.removeAll(true);
      const bannerW = Math.min(w - 32, compact ? 520 : 680);
      const bannerH = compact ? 40 : 46;
      const by = h - dockH - bannerH / 2 - 8;
      const bg = this.add.graphics();
      bg.fillStyle(1452091, 0.94);
      bg.fillRoundedRect(w / 2 - bannerW / 2, by - bannerH / 2, bannerW, bannerH, 10);
      bg.lineStyle(2, 15908951, 0.9);
      bg.strokeRoundedRect(w / 2 - bannerW / 2, by - bannerH / 2, bannerW, bannerH, 10);
      const txt = this.add.text(w / 2, by, `Tip: ${this.sim.level.hint}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#fff4d4",
        wordWrap: { width: bannerW - 24 },
        align: "center"
      }).setOrigin(0.5);
      this.hintContainer.add([bg, txt]);
      this.hintContainer.setVisible(this.showHint);
    }
    buildFlareBanner(w, topBarH, compact) {
      this.flareBanner.removeAll(true);
      const bw = compact ? 220 : 280;
      const bh = compact ? 28 : 34;
      const by = topBarH + bh / 2 + 6;
      const bg = this.add.graphics();
      bg.fillStyle(12069140, 0.92);
      bg.fillRoundedRect(w / 2 - bw / 2, by - bh / 2, bw, bh, 12);
      bg.lineStyle(2, 16769126, 1);
      bg.strokeRoundedRect(w / 2 - bw / 2, by - bh / 2, bw, bh, 12);
      const txt = this.add.text(w / 2, by, "SOLAR FLARE SPIKE! (2.6\xD7 IR)", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "16px",
        color: "#fff9cc"
      }).setOrigin(0.5);
      this.flareBanner.add([bg, txt]);
      this.flareBanner.setVisible(false);
    }
    buildVictoryOverlay(w, h) {
      this.victoryContainer.removeAll(true);
      const compact = h < 480 || w < 720;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 726306, 0.68).setOrigin(0.5).setInteractive();
      const cardW = Math.min(w - 32, compact ? 440 : 540);
      const cardH = compact ? 268 : 340;
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(1715263, 0.97);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      card.lineStyle(3, 15908690, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 20);
      const stars = this.sim.computeStars();
      const starStr = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      const heading = this.add.text(cx, cy - cardH / 2 + (compact ? 30 : 40), "Thermal Haven Certified!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "24px" : "32px",
        color: "#ffe294",
        stroke: "#3a1f08",
        strokeThickness: 4
      }).setOrigin(0.5);
      const starText = this.add.text(cx, cy - cardH / 2 + (compact ? 64 : 84), starStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "28px" : "38px",
        color: "#ffd24d"
      }).setOrigin(0.5);
      const budgetText = this.add.text(
        cx,
        cy - cardH / 2 + (compact ? 94 : 124),
        `Credits Saved: ${this.sim.getCreditsLeft()} / ${this.sim.level.budget} Cr`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "13px" : "16px",
          color: "#a8e6ff"
        }
      ).setOrigin(0.5);
      const insightBox = this.add.graphics();
      const ibW = cardW - 40;
      const ibH = compact ? 76 : 94;
      const ibY = cy + (compact ? 14 : 22);
      insightBox.fillStyle(1187886, 0.9);
      insightBox.fillRoundedRect(cx - ibW / 2, ibY - ibH / 2, ibW, ibH, 12);
      insightBox.lineStyle(1.5, 6071500, 0.7);
      insightBox.strokeRoundedRect(cx - ibW / 2, ibY - ibH / 2, ibW, ibH, 12);
      const insightText = this.add.text(cx, ibY, this.sim.level.winInsight, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "15px",
        color: "#eef6fc",
        wordWrap: { width: ibW - 22 },
        align: "center"
      }).setOrigin(0.5);
      const hasNext = this.levelIndex < LEVELS.length - 1;
      const btnY = cy + cardH / 2 - (compact ? 34 : 44);
      const replayBtn = this.makePillButton(
        cx - (compact ? 84 : 102),
        btnY,
        compact ? 136 : 164,
        compact ? 42 : 48,
        "Replay",
        2505812,
        9358054,
        compact ? 15 : 18,
        () => this.resetLevel()
      );
      const nextBtn = this.makePillButton(
        cx + (compact ? 84 : 102),
        btnY,
        compact ? 152 : 184,
        compact ? 42 : 48,
        hasNext ? "Next Level" : "Title Screen",
        14714148,
        16773314,
        compact ? 15 : 18,
        () => this.goNextLevel()
      );
      this.victoryContainer.add([
        backdrop,
        card,
        heading,
        starText,
        budgetText,
        insightBox,
        insightText,
        replayBtn.container,
        nextBtn.container
      ]);
      this.victoryContainer.setVisible(true);
    }
    makePillButton(x, y, w, h, text, fillHex, borderHex, fontSize, onClick) {
      const container = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (hover) => {
        bg.clear();
        bg.fillStyle(fillHex, hover ? 1 : 0.92);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
        bg.lineStyle(2, hover ? 16777215 : borderHex, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      };
      draw(false);
      const label = this.add.text(0, 0, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#fffdf7"
      }).setOrigin(0.5);
      container.add([bg, label]);
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerover", () => draw(true));
      container.on("pointerout", () => draw(false));
      container.on("pointerdown", (p, _lx, _ly, evt) => {
        evt.stopPropagation();
        const audio = this.registry.get("audio");
        audio?.unlockAndStartBgm();
        onClick();
      });
      return { container, bg, label, w, h };
    }
    refreshToolHighlights() {
      for (const [matId, btn] of this.toolButtons.entries()) {
        const selected = matId === this.selectedTool;
        const spec = MATERIALS[matId];
        btn.bg.clear();
        btn.bg.fillStyle(selected ? 2902632 : 1714748, 0.96);
        btn.bg.fillRoundedRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 10);
        btn.bg.lineStyle(selected ? 3 : 2, selected ? 16768888 : spec.accentHex, selected ? 1 : 0.65);
        btn.bg.strokeRoundedRect(-btn.w / 2, -btn.h / 2, btn.w, btn.h, 10);
      }
    }
    selectTool(mat) {
      this.selectedTool = mat;
      this.playClick();
      this.refreshToolHighlights();
      this.syncWindowHandle();
    }
    switchLevel(delta) {
      const nextIdx = (this.levelIndex + delta + LEVELS.length) % LEVELS.length;
      this.playClick();
      this.scene.restart({ levelId: LEVELS[nextIdx].id });
    }
    resetLevel() {
      this.playClick();
      this.victoryShown = false;
      this.victoryContainer.setVisible(false);
      this.sim.reset();
      this.syncGridSprites();
      this.syncHudValues();
      this.syncWindowHandle();
    }
    toggleSpeed() {
      this.simSpeed = this.simSpeed === 1 ? 3 : 1;
      this.playClick();
      if (this.speedBtnLabel) {
        this.speedBtnLabel.setText(`${this.simSpeed}x`);
      }
    }
    toggleHint() {
      this.showHint = !this.showHint;
      this.playClick();
      this.hintContainer.setVisible(this.showHint);
    }
    toggleTestBuild() {
      this.playClick();
      if (this.sim.testRunning) {
        this.sim.stopTest();
      } else {
        this.sim.startTest();
      }
      this.syncHudValues();
    }
    isMuted() {
      const audio = this.registry.get("audio");
      return audio?.isMuted() ?? false;
    }
    toggleMute() {
      const audio = this.registry.get("audio");
      if (!audio) return;
      const m = audio.toggleMute();
      if (this.muteBtnLabel) this.muteBtnLabel.setText(m ? "Off" : "Sfx");
      const save = this.registry.get("saveData");
      if (save) {
        save.muted = m;
        saveProgress(save);
      }
    }
    goNextLevel() {
      this.playClick();
      if (this.levelIndex < LEVELS.length - 1) {
        this.scene.restart({ levelId: LEVELS[this.levelIndex + 1].id });
      } else {
        this.scene.start("TitleScene");
      }
    }
    playClick() {
      const audio = this.registry.get("audio");
      audio?.playClick();
    }
    screenToCell(px, py) {
      const col = Math.floor((px - this.gridX) / this.cellSize);
      const row = Math.floor((py - this.gridY) / this.cellSize);
      if (col < 0 || col >= this.sim.level.cols || row < 0 || row >= this.sim.level.rows) {
        return null;
      }
      return { col, row };
    }
    tryPaintCell(col, row) {
      const key = `${col},${row}`;
      if (key === this.lastPaintedKey) return;
      const mat = this.paintMode === "erase" ? "EMPTY" : this.selectedTool;
      if (this.sim.placeMaterial(col, row, mat)) {
        this.lastPaintedKey = key;
        const audio = this.registry.get("audio");
        audio?.playPlace(mat);
        this.syncGridSprites();
        this.syncHudValues();
        this.syncWindowHandle();
        if (navigator.vibrate) {
          try {
            navigator.vibrate(12);
          } catch {
          }
        }
      }
    }
    syncGridSprites() {
      for (let r = 0; r < this.sim.level.rows; r++) {
        for (let c = 0; c < this.sim.level.cols; c++) {
          const cell = this.sim.cells[r][c];
          const img = this.materialSprites[r]?.[c];
          if (!img) continue;
          const spec = MATERIALS[cell.material];
          if (spec.frame >= 0) {
            img.setFrame(spec.frame).setVisible(true);
          } else {
            img.setVisible(false);
          }
        }
      }
    }
    syncHudValues() {
      const left = this.sim.getCreditsLeft();
      if (this.creditsText) {
        this.creditsText.setText(`${left}/${this.sim.level.budget} Cr`);
        this.creditsText.setColor(left < 15 ? "#ff9e80" : "#ffe082");
      }
      const statuses = this.sim.getZoneStatuses();
      statuses.forEach((st, idx) => {
        const pill = this.zonePillRefs[idx];
        if (!pill) return;
        const fill = st.inRange ? 1458732 : st.tooCold ? 1323858 : 5381398;
        const stroke = st.inRange ? 6222486 : st.tooCold ? 7261183 : 16740434;
        pill.bg.clear();
        pill.bg.fillStyle(fill, 0.94);
        pill.bg.fillRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 10);
        pill.bg.lineStyle(2, stroke, 1);
        pill.bg.strokeRoundedRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, 10);
        const icon = st.inRange ? "\u2713" : st.tooCold ? "\u2744" : "\u25B2";
        pill.tempText.setText(`${icon} ${st.label}: ${Math.round(st.avgTemp)}\xB0C`);
      });
      if (this.architectMoodText && this.architectMoodText.visible) {
        const allOk = statuses.every((s) => s.inRange);
        const anyCold = statuses.some((s) => s.tooCold);
        if (allOk) {
          this.architectMoodText.setText("Cozy & Balanced!").setColor("#9effb8");
        } else if (anyCold) {
          this.architectMoodText.setText("Brr! Losing heat!").setColor("#9ee6ff");
        } else {
          this.architectMoodText.setText("Too hot! Shield it!").setColor("#ffb380");
        }
      }
      if (this.testBtnLabel && this.testBarFill) {
        if (this.sim.testRunning) {
          const pct = Math.min(1, this.sim.testElapsed / this.sim.testDuration);
          this.testBtnLabel.setText("TESTING...");
          this.testBarFill.width = this.testBarMaxW * pct;
        } else {
          this.testBtnLabel.setText(this.sim.level.hasSolarFlare ? "FLARE TEST" : "RUN TEST");
          const autoPct = this.sim.level.hasSolarFlare ? 0 : Math.min(1, this.sim.stableHoldTime / 3.2);
          this.testBarFill.width = this.testBarMaxW * autoPct;
        }
      }
      if (this.flareBanner) {
        this.flareBanner.setVisible(this.sim.flareActive);
      }
    }
    handleVictory() {
      if (this.victoryShown) return;
      this.victoryShown = true;
      const audio = this.registry.get("audio");
      audio?.playWin();
      const stars = this.sim.computeStars();
      const save = this.registry.get("saveData");
      if (save) {
        const prev = save.starsByLevel[this.sim.level.id] ?? 0;
        save.starsByLevel[this.sim.level.id] = Math.max(prev, stars);
        save.unlockedLevel = Math.max(save.unlockedLevel, Math.min(LEVELS.length, this.sim.level.id + 1));
        saveProgress(save);
      }
      this.buildVictoryOverlay(this.scale.width, this.scale.height);
      this.syncWindowHandle();
    }
    update(_time, delta) {
      if (this.paused) return;
      const rawDt = Math.min(delta / 1e3, 0.05);
      this.elapsed += rawDt;
      this.pollGamepad(rawDt);
      const effectiveSpeed = this.sim.testRunning ? Math.max(1.5, this.simSpeed) : this.simSpeed;
      if (!this.victoryShown) {
        this.sim.step(rawDt * effectiveSpeed, true);
        if (this.sim.flareActive && !this.wasFlareActive) {
          const audio = this.registry.get("audio");
          audio?.playFlare();
        }
        this.wasFlareActive = this.sim.flareActive;
        if (this.sim.won) {
          this.handleVictory();
        }
      }
      this.updateParticles(rawDt);
      this.drawThermalVisuals();
      this.drawHoverCursor();
      this.syncHudValues();
      this.syncWindowHandle();
    }
    pollGamepad(dt) {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads && pads[0];
      if (!gp) return;
      this.gpMoveCooldown = Math.max(0, this.gpMoveCooldown - dt);
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      const dx = Math.abs(axX) > 0.5 ? Math.sign(axX) : gp.buttons[15]?.pressed ? 1 : gp.buttons[14]?.pressed ? -1 : 0;
      const dy = Math.abs(axY) > 0.5 ? Math.sign(axY) : gp.buttons[13]?.pressed ? 1 : gp.buttons[12]?.pressed ? -1 : 0;
      if ((dx !== 0 || dy !== 0) && this.gpMoveCooldown <= 0) {
        if (!this.gpCursor) {
          this.gpCursor = { col: Math.floor(this.sim.level.cols / 2), row: Math.floor(this.sim.level.rows / 2) };
        } else {
          this.gpCursor.col = Math.max(0, Math.min(this.sim.level.cols - 1, this.gpCursor.col + dx));
          this.gpCursor.row = Math.max(0, Math.min(this.sim.level.rows - 1, this.gpCursor.row + dy));
        }
        this.hoverCell = { ...this.gpCursor };
        this.gpMoveCooldown = 0.16;
      }
      const justPressed = (idx) => Boolean(gp.buttons[idx]?.pressed && !this.gpPrevButtons[idx]);
      if (this.gpCursor) {
        if (justPressed(0)) {
          this.paintMode = "place";
          this.lastPaintedKey = "";
          this.tryPaintCell(this.gpCursor.col, this.gpCursor.row);
        } else if (justPressed(1)) {
          this.paintMode = "erase";
          this.lastPaintedKey = "";
          this.tryPaintCell(this.gpCursor.col, this.gpCursor.row);
        }
      }
      if (justPressed(4)) {
        const idx = (TOOL_ORDER.indexOf(this.selectedTool) - 1 + TOOL_ORDER.length) % TOOL_ORDER.length;
        this.selectTool(TOOL_ORDER[idx]);
      }
      if (justPressed(5)) {
        const idx = (TOOL_ORDER.indexOf(this.selectedTool) + 1) % TOOL_ORDER.length;
        this.selectTool(TOOL_ORDER[idx]);
      }
      if (justPressed(9)) {
        this.toggleTestBuild();
      }
      this.gpPrevButtons = gp.buttons.map((b) => b.pressed);
    }
    updateParticles(dt) {
      const cs = this.cellSize;
      this.particleAccum += dt;
      if (this.particleAccum >= 0.09) {
        this.particleAccum = 0;
        const level = this.sim.level;
        for (let r = 0; r < level.rows; r++) {
          for (let c = 0; c < level.cols; c++) {
            const cell = this.sim.cells[r][c];
            const cx = this.gridX + (c + 0.5) * cs;
            const cy = this.gridY + (r + 0.5) * cs;
            if (Math.abs(cell.condFluxX) > 10 && this.particles.length < 130 && Math.random() < 0.35) {
              const dir = Math.sign(cell.condFluxX);
              this.particles.push({
                x: cx + dir * cs * 0.1,
                y: cy + (Math.random() - 0.5) * cs * 0.5,
                vx: dir * cs * 0.85,
                vy: (Math.random() - 0.5) * 10,
                life: 0,
                maxLife: 0.75,
                color: 16752696,
                radius: Math.max(2.5, cs * 0.065),
                kind: "cond"
              });
            }
            if (Math.abs(cell.condFluxY) > 10 && this.particles.length < 130 && Math.random() < 0.35) {
              const dir = Math.sign(cell.condFluxY);
              this.particles.push({
                x: cx + (Math.random() - 0.5) * cs * 0.5,
                y: cy + dir * cs * 0.1,
                vx: (Math.random() - 0.5) * 10,
                vy: dir * cs * 0.85,
                life: 0,
                maxLife: 0.75,
                color: 16752696,
                radius: Math.max(2.5, cs * 0.065),
                kind: "cond"
              });
            }
            if (cell.convFluxY > 8 && this.particles.length < 130 && Math.random() < 0.38) {
              this.particles.push({
                x: cx + (Math.random() - 0.5) * cs * 0.45,
                y: cy + cs * 0.3,
                vx: (Math.random() - 0.5) * 14,
                vy: -cs * 0.95,
                life: 0,
                maxLife: 0.9,
                color: 16762967,
                radius: Math.max(2.5, cs * 0.07),
                kind: "conv"
              });
            }
          }
        }
        if ((level.biome === "arctic" || level.biome === "haven") && this.particles.length < 150) {
          const maxX = level.biome === "haven" ? this.scale.width * 0.5 : this.scale.width;
          this.particles.push({
            x: Math.random() * maxX,
            y: 62,
            vx: -10 + Math.random() * 20,
            vy: 28 + Math.random() * 26,
            life: 0,
            maxLife: 4.5,
            color: 14677503,
            radius: 2 + Math.random() * 2,
            kind: "snow"
          });
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        if (p.kind === "conv") {
          p.x += Math.sin(this.elapsed * 8 + p.y * 0.08) * 18 * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }
    tempToTint(temp) {
      if (temp < 10) {
        const t2 = Math.min(1, (10 - temp) / 35);
        return { color: 5032447, alpha: 0.14 + t2 * 0.24 };
      }
      if (temp <= 38) {
        return { color: 16755015, alpha: 0.16 };
      }
      const t = Math.min(1, (temp - 38) / 110);
      return { color: 16734751, alpha: 0.18 + t * 0.34 };
    }
    drawThermalVisuals() {
      const g = this.thermalGraphics;
      g.clear();
      const cs = this.cellSize;
      const level = this.sim.level;
      for (let r = 0; r < level.rows; r++) {
        for (let c = 0; c < level.cols; c++) {
          const cell = this.sim.cells[r][c];
          const x = this.gridX + c * cs;
          const y = this.gridY + r * cs;
          if (cell.kind === "ROOM" || cell.kind === "HEATER" || cell.kind === "SLOT") {
            const tint = this.tempToTint(cell.temp);
            g.fillStyle(tint.color, tint.alpha);
            g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
          }
          if ((cell.kind === "ROOM" || cell.kind === "SLOT" && cell.material !== "EMPTY") && cell.temp < 12) {
            const frost = Math.min(1, (12 - cell.temp) / 22);
            this.drawIceCrystal(g, x + cs * 0.22, y + cs * 0.24, cs * 0.14 * frost, frost * 0.85);
            this.drawIceCrystal(g, x + cs * 0.78, y + cs * 0.76, cs * 0.12 * frost, frost * 0.75);
          }
          if (cell.kind === "ROOM" && cell.temp > 52) {
            const haze = Math.min(1, (cell.temp - 52) / 90);
            g.lineStyle(1.6, 16765565, 0.28 + haze * 0.35);
            for (let w = 0; w < 2; w++) {
              const wy = y + cs * (0.35 + w * 0.35);
              const phase = this.elapsed * 5 + c * 1.1 + w * 2;
              g.beginPath();
              g.moveTo(x + cs * 0.16, wy + Math.sin(phase) * 3);
              g.lineTo(x + cs * 0.5, wy - Math.sin(phase) * 3);
              g.lineTo(x + cs * 0.84, wy + Math.sin(phase) * 3);
              g.strokePath();
            }
          }
          const lbl = this.cellTempLabels[r]?.[c];
          if (lbl) {
            const hasApp = level.appliances.some((a) => a.col === c && a.row === r);
            if (hasApp) {
              lbl.setVisible(false);
            } else {
              lbl.setVisible(true).setText(`${Math.round(cell.temp)}\xB0`);
            }
          }
        }
      }
      for (const seg of this.sim.irRays) {
        const sx = this.gridX + (seg.x0 + 0.5) * cs;
        const sy = this.gridY + (seg.y0 + 0.5) * cs;
        const ex = this.gridX + (seg.x1 + 0.5) * cs;
        const ey = this.gridY + (seg.y1 + 0.5) * cs;
        const isFlare = this.sim.flareIntensity > 0.2;
        const beamCol = seg.reflected ? 16774557 : isFlare ? 16728658 : 16752440;
        const beamW = (seg.reflected ? 2.4 : 2.8) + this.sim.flareIntensity * 2.2;
        g.lineStyle(beamW, beamCol, Math.min(0.95, 0.55 + seg.intensity * 0.2));
        const steps = 6;
        const dx = (ex - sx) / steps;
        const dy = (ey - sy) / steps;
        const perpX = -dy * 0.16;
        const perpY = dx * 0.16;
        g.beginPath();
        for (let i = 0; i <= steps; i++) {
          const wave = Math.sin(this.elapsed * 12 - i * 1.4) * (seg.reflected ? 0.6 : 1);
          const px = sx + dx * i + perpX * wave;
          const py = sy + dy * i + perpY * wave;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
        if (seg.reflected) {
          g.fillStyle(16777215, 0.9);
          g.fillCircle(sx, sy, 4 + Math.sin(this.elapsed * 14) * 1.5);
        }
      }
      if (this.sim.flareIntensity > 0.02) {
        const fx = level.biome === "haven" ? this.scale.width * 0.78 : this.scale.width * 0.5;
        g.fillStyle(16743204, this.sim.flareIntensity * 0.22);
        g.fillCircle(fx, 40, 260 + Math.sin(this.elapsed * 9) * 20);
      }
      for (const p of this.particles) {
        const alpha = Math.sin(p.life / p.maxLife * Math.PI);
        g.fillStyle(p.color, alpha * 0.9);
        g.fillCircle(p.x, p.y, p.radius);
        if (p.kind === "conv") {
          g.lineStyle(1.5, 16770196, alpha * 0.75);
          g.lineBetween(p.x - 3, p.y + 3, p.x, p.y - 2);
          g.lineBetween(p.x + 3, p.y + 3, p.x, p.y - 2);
        }
      }
    }
    drawIceCrystal(g, cx, cy, rad, alpha) {
      if (rad < 2) return;
      g.lineStyle(1.4, 14218751, alpha);
      for (let i = 0; i < 3; i++) {
        const ang = i * Math.PI / 3;
        const dx = Math.cos(ang) * rad;
        const dy = Math.sin(ang) * rad;
        g.lineBetween(cx - dx, cy - dy, cx + dx, cy + dy);
      }
    }
    drawHoverCursor() {
      const g = this.hoverGraphics;
      g.clear();
      if (!this.hoverCell || this.victoryShown) return;
      const cell = this.sim.getCell(this.hoverCell.col, this.hoverCell.row);
      if (!cell || cell.kind !== "SLOT") return;
      const x = this.gridX + cell.col * this.cellSize;
      const y = this.gridY + cell.row * this.cellSize;
      const canAfford = this.sim.canPlace(cell.col, cell.row, this.selectedTool) || cell.material === this.selectedTool;
      const col = canAfford ? 16769656 : 16739179;
      g.lineStyle(3, col, 0.95);
      g.strokeRoundedRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 6);
    }
    // Deterministic test & window.game APIs
    stepSimForTest(seconds) {
      this.sim.step(seconds, true);
      if (this.sim.won && !this.victoryShown) {
        this.handleVictory();
      }
      this.syncGridSprites();
      this.syncHudValues();
      this.syncWindowHandle();
    }
    setPaused(p) {
      this.paused = p;
    }
    apiPlaceMaterial(col, row, mat) {
      const ok = this.sim.placeMaterial(col, row, mat);
      if (ok) {
        this.syncGridSprites();
        this.syncHudValues();
        this.syncWindowHandle();
      }
      return ok;
    }
    apiTriggerTest() {
      this.sim.startTest();
      this.syncHudValues();
      this.syncWindowHandle();
    }
    syncWindowHandle() {
      if (!window.game) return;
      const zones = this.sim.getZoneStatuses();
      const save = this.registry.get("saveData");
      const totalStars = save ? Object.values(save.starsByLevel).reduce((a, b) => a + b, 0) : 0;
      window.game.state = {
        screen: this.victoryShown ? "gameover" : "playing",
        score: totalStars * 100 + this.sim.getCreditsLeft(),
        lives: 1,
        level: this.sim.level.id,
        creditsLeft: this.sim.getCreditsLeft(),
        budget: this.sim.level.budget,
        selectedTool: this.selectedTool,
        flareActive: this.sim.flareActive,
        testProgress: this.sim.testRunning ? Math.min(1, this.sim.testElapsed / this.sim.testDuration) : 0,
        zones,
        player: {
          x: Math.round(this.architectSprite?.x ?? 0),
          y: Math.round(this.architectSprite?.y ?? 0)
        }
      };
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    bg;
    dimOverlay;
    fxGraphics;
    architect;
    uiContainer;
    motes = [];
    starting = false;
    resizeHandler = null;
    elapsed = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
      this.motes = [];
    }
    create() {
      this.registry.set("screen", "title");
      if (window.game) {
        window.game.state.screen = "title";
      }
      const w = this.scale.width;
      const h = this.scale.height;
      this.bg = this.add.image(w / 2, h / 2, "bg_haven").setOrigin(0.5);
      this.dimOverlay = this.add.rectangle(w / 2, h / 2, w, h, 989736, 0.28).setOrigin(0.5);
      this.fxGraphics = this.add.graphics();
      this.initMotes(w, h);
      this.architect = this.add.image(w * 0.2, h * 0.68, "architect").setOrigin(0.5, 1);
      this.uiContainer = this.add.container(0, 0);
      this.buildUI(w, h);
      this.layoutScene(w, h);
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive("TitleScene")) return;
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.input.keyboard?.on("keydown-ENTER", () => this.launchLevel(this.getNextLevelId()));
      this.input.keyboard?.on("keydown-SPACE", () => this.launchLevel(this.getNextLevelId()));
      this.input.once("pointerdown", () => {
        const audio = this.registry.get("audio");
        audio?.unlockAndStartBgm();
      });
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    getNextLevelId() {
      const save = this.registry.get("saveData");
      if (!save) return 1;
      for (const lvl of LEVELS) {
        if (!save.starsByLevel[lvl.id]) return lvl.id;
      }
      return 1;
    }
    initMotes(w, h) {
      this.motes = [];
      for (let i = 0; i < 42; i++) {
        const side = i < 24 ? "cold" : "hot";
        this.motes.push({
          x: side === "cold" ? Math.random() * (w * 0.5) : w * 0.5 + Math.random() * (w * 0.5),
          y: Math.random() * h,
          vx: side === "cold" ? -12 + Math.random() * 24 : -8 + Math.random() * 16,
          vy: side === "cold" ? 18 + Math.random() * 26 : -(16 + Math.random() * 24),
          r: side === "cold" ? 2 + Math.random() * 2.5 : 2.2 + Math.random() * 3,
          side,
          alpha: 0.35 + Math.random() * 0.45
        });
      }
    }
    buildUI(w, h) {
      this.uiContainer.removeAll(true);
      const compact = h < 480 || w < 720;
      const cx = w / 2;
      const plaqueW = Math.min(w - 32, compact ? 460 : 620);
      const plaqueH = compact ? 104 : 148;
      const plaqueY = compact ? h * 0.24 : h * 0.25;
      const shadow = this.add.graphics().fillStyle(726047, 0.55).fillRoundedRect(cx - plaqueW / 2 + 4, plaqueY - plaqueH / 2 + 6, plaqueW, plaqueH, 18);
      const plaque = this.add.graphics().fillStyle(1780541, 0.92).fillRoundedRect(cx - plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 18).lineStyle(3, 15250522, 1).strokeRoundedRect(cx - plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 18);
      const titleText = this.add.text(cx, plaqueY - (compact ? 14 : 22), "Thermal Haven Builder", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "32px" : "48px",
        color: "#ffe5a8",
        stroke: "#2c190a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subText = this.add.text(cx, plaqueY + (compact ? 22 : 30), "Conduction  \u2022  Convection  \u2022  Radiation", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "19px",
        color: "#9ee0ff"
      }).setOrigin(0.5);
      this.uiContainer.add([shadow, plaque, titleText, subText]);
      const btnW = compact ? 200 : 250;
      const btnH = compact ? 50 : 64;
      const btnY = compact ? h * 0.54 : h * 0.54;
      const btnContainer = this.add.container(cx, btnY);
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(1904902, 0.55);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
        btnBg.fillStyle(hover ? 16228923 : 15042084, 1);
        btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
        btnBg.lineStyle(3, 16773314, 1);
        btnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "START BUILDING", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: "#fffdf5",
        stroke: "#5a2b08",
        strokeThickness: 4
      }).setOrigin(0.5);
      btnContainer.add([btnBg, btnLabel]);
      btnContainer.setSize(btnW, btnH);
      btnContainer.setInteractive({ useHandCursor: true });
      btnContainer.on("pointerover", () => {
        drawBtn(true);
        btnContainer.setScale(1.04);
      });
      btnContainer.on("pointerout", () => {
        drawBtn(false);
        btnContainer.setScale(1);
      });
      btnContainer.on("pointerdown", () => {
        this.launchLevel(this.getNextLevelId());
      });
      this.uiContainer.add(btnContainer);
      const save = this.registry.get("saveData");
      const cardW = compact ? 78 : 126;
      const cardH = compact ? 56 : 74;
      const gap = compact ? 8 : 14;
      const totalW = LEVELS.length * cardW + (LEVELS.length - 1) * gap;
      const startX = cx - totalW / 2 + cardW / 2;
      const stripY = compact ? h * 0.8 : h * 0.78;
      const shortTopics = ["Conduction", "Convection", "Radiation", "Solar Flare", "All 3 Modes"];
      LEVELS.forEach((lvl, idx) => {
        const lx = startX + idx * (cardW + gap);
        const stars = save?.starsByLevel[lvl.id] ?? 0;
        const card = this.add.container(lx, stripY);
        const bg = this.add.graphics();
        const borderCol = lvl.biome === "arctic" ? 7784432 : lvl.biome === "desert" ? 15771208 : 10281626;
        const drawCard = (hover) => {
          bg.clear();
          bg.fillStyle(hover ? 2505812 : 1582646, 0.92);
          bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
          bg.lineStyle(2, hover ? 16770204 : borderCol, 1);
          bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 12);
        };
        drawCard(false);
        const numTxt = this.add.text(0, compact ? -13 : -18, `Lv ${lvl.id}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "15px" : "19px",
          color: "#fff4d6"
        }).setOrigin(0.5);
        const tagTxt = this.add.text(0, compact ? 3 : 2, shortTopics[idx] || lvl.scienceTopic, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: "#b9d8ee"
        }).setOrigin(0.5);
        const starStr = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
        const starTxt = this.add.text(0, compact ? 18 : 22, starStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: stars > 0 ? "#ffd24d" : "#536c84"
        }).setOrigin(0.5);
        card.add([bg, numTxt, tagTxt, starTxt]);
        card.setSize(cardW, cardH);
        card.setInteractive({ useHandCursor: true });
        card.on("pointerover", () => {
          drawCard(true);
          card.setScale(1.05);
        });
        card.on("pointerout", () => {
          drawCard(false);
          card.setScale(1);
        });
        card.on("pointerdown", () => {
          this.launchLevel(lvl.id);
        });
        this.uiContainer.add(card);
      });
    }
    layoutScene(w, h) {
      const scaleX = w / this.bg.width;
      const scaleY = h / this.bg.height;
      const cover = Math.max(scaleX, scaleY);
      this.bg.setPosition(w / 2, h / 2).setScale(cover);
      this.dimOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      const compact = h < 480 || w < 720;
      const archScale = Math.min(0.68, h * (compact ? 0.42 : 0.48) / 512);
      this.architect.setPosition(w * (compact ? 0.12 : 0.16), h * (compact ? 0.94 : 0.92)).setScale(archScale).setVisible(w >= 600);
      this.buildUI(w, h);
    }
    launchLevel(levelId) {
      if (this.starting) return;
      this.starting = true;
      const audio = this.registry.get("audio");
      audio?.unlockAndStartBgm();
      audio?.playClick();
      this.scene.start("GameScene", { levelId });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.architect) {
        this.architect.setAngle(Math.sin(this.elapsed * 1.8) * 1.4);
      }
      this.fxGraphics.clear();
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.side === "cold") {
          if (m.y > h + 10) {
            m.y = -10;
            m.x = Math.random() * (w * 0.5);
          }
          if (m.x < 0) m.x = w * 0.5;
          if (m.x > w * 0.5) m.x = 0;
          this.fxGraphics.fillStyle(14480639, m.alpha);
          this.fxGraphics.fillCircle(m.x, m.y, m.r);
        } else {
          if (m.y < -10) {
            m.y = h + 10;
            m.x = w * 0.5 + Math.random() * (w * 0.5);
          }
          this.fxGraphics.fillStyle(16763238, m.alpha * 0.85);
          this.fxGraphics.fillCircle(m.x, m.y, m.r);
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser4.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser4.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#142030",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, GameScene],
    callbacks: {
      postBoot: (game2) => {
        enableTileSpriteHardwareRepeat(game2);
        const canvas = game2.canvas;
        if (canvas) {
          canvas.style.touchAction = "none";
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    }
  };
  var game = new import_phaser4.default.Game(config);
  var handle = {
    state: {
      screen: "title",
      score: 0,
      lives: 1,
      level: 1,
      creditsLeft: 150,
      budget: 150,
      selectedTool: "INSULATION",
      flareActive: false,
      testProgress: 0,
      zones: [],
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const active = game.scene.getScene("GameScene");
      if (active && active.scene.isActive()) {
        active.stepSimForTest(seconds);
      }
    },
    pause() {
      const active = game.scene.getScene("GameScene");
      if (active && active.scene.isActive()) {
        active.setPaused(true);
      }
    },
    resume() {
      const active = game.scene.getScene("GameScene");
      if (active && active.scene.isActive()) {
        active.setPaused(false);
      }
    },
    startLevel(levelId) {
      if (game.scene.isActive("TitleScene")) {
        game.scene.stop("TitleScene");
      }
      game.scene.start("GameScene", { levelId });
    },
    placeMaterial(col, row, mat) {
      const active = game.scene.getScene("GameScene");
      if (active && active.scene.isActive()) {
        return active.apiPlaceMaterial(col, row, mat);
      }
      return false;
    },
    triggerTest() {
      const active = game.scene.getScene("GameScene");
      if (active && active.scene.isActive()) {
        active.apiTriggerTest();
      }
    }
  };
  window.game = handle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWlLTzdSdC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvbWF0ZXJpYWxzLnRzIiwgIi4uL3NyYy9zaW11bGF0aW9uLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIE1hdGVyaWFsVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNDIwMzAnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYW1lU2NlbmVdLFxuICBjYWxsYmFja3M6IHtcbiAgICBwb3N0Qm9vdDogKGdhbWU6IFBoYXNlci5HYW1lKSA9PiB7XG4gICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLnN0eWxlLnRvdWNoQWN0aW9uID0gJ25vbmUnO1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG5jb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiAxLFxuICAgIGxldmVsOiAxLFxuICAgIGNyZWRpdHNMZWZ0OiAxNTAsXG4gICAgYnVkZ2V0OiAxNTAsXG4gICAgc2VsZWN0ZWRUb29sOiAnSU5TVUxBVElPTicsXG4gICAgZmxhcmVBY3RpdmU6IGZhbHNlLFxuICAgIHRlc3RQcm9ncmVzczogMCxcbiAgICB6b25lczogW10sXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBhY3RpdmUuc3RlcFNpbUZvclRlc3Qoc2Vjb25kcyk7XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgYWN0aXZlLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgYWN0aXZlLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfVxuICB9LFxuICBzdGFydExldmVsKGxldmVsSWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChnYW1lLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHtcbiAgICAgIGdhbWUuc2NlbmUuc3RvcCgnVGl0bGVTY2VuZScpO1xuICAgIH1cbiAgICBnYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSWQgfSk7XG4gIH0sXG4gIHBsYWNlTWF0ZXJpYWwoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBtYXQ6IE1hdGVyaWFsVHlwZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGFjdGl2ZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ0dhbWVTY2VuZScpIGFzIEdhbWVTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICByZXR1cm4gYWN0aXZlLmFwaVBsYWNlTWF0ZXJpYWwoY29sLCByb3csIG1hdCk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfSxcbiAgdHJpZ2dlclRlc3QoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIGFjdGl2ZS5hcGlUcmlnZ2VyVGVzdCgpO1xuICAgIH1cbiAgfSxcbn07XG5cbndpbmRvdy5nYW1lID0gaGFuZGxlO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignQm9vdFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMxNDIwMzAnKTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAvIDIgLSAzNiwgJ1RoZXJtYWwgSGF2ZW4gQnVpbGRlcicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZGY5ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyICsgMTYsIDI4MCwgMTgsIDB4MjQzNjRhKS5zZXRPcmlnaW4oMC41KTtcbiAgICBiYXJCZy5zZXRTdHJva2VTdHlsZSgyLCAweGQ4YTg1Yyk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyIC0gMTM2LCBoIC8gMiArIDE2LCA0LCAxMiwgMHhmMjlmM2QpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgMjcyICogdmFsKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmRzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19hcmN0aWMnLCAnYXNzZXRzL2JhY2tncm91bmRzL2FyY3RpY19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX2Rlc2VydCcsICdhc3NldHMvYmFja2dyb3VuZHMvZGVzZXJ0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfaGF2ZW4nLCAnYXNzZXRzL2JhY2tncm91bmRzL2hhdmVuX2JnLnBuZycpO1xuXG4gICAgLy8gU3ByaXRlcyAmIFNoZWV0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJjaGl0ZWN0JywgJ2Fzc2V0cy9zcHJpdGVzL2FyY2hpdGVjdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21hdGVyaWFscycsICdhc3NldHMvc3ByaXRlcy9tYXRlcmlhbHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhcHBsaWFuY2VzJywgJ2Fzc2V0cy9zcHJpdGVzL2FwcGxpYW5jZXNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX2NvenknLCAnYXNzZXRzL2F1ZGlvL2NvenlfaGF2ZW5fYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X21ldGFsJywgJ2Fzc2V0cy9hdWRpby9wbGFjZV9tZXRhbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9mb2FtJywgJ2Fzc2V0cy9hdWRpby9wbGFjZV9mb2FtLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3ZlbnQnLCAnYXNzZXRzL2F1ZGlvL3BsYWNlX3ZlbnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZm9pbCcsICdhc3NldHMvYXVkaW8vcGxhY2VfZm9pbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9lcmFzZScsICdhc3NldHMvYXVkaW8vZXJhc2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2ZsYXJlJywgJ2Fzc2V0cy9hdWRpby9mbGFyZV93aG9vc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2luJywgJ2Fzc2V0cy9hdWRpby9sZXZlbF93aW4ud2F2Jyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGluaXRpYWxTYXZlOiBTYXZlRGF0YSA9IHtcbiAgICAgIC4uLkRFRkFVTFRfU0FWRSxcbiAgICAgIHN0YXJzQnlMZXZlbDoge30sXG4gICAgfTtcbiAgICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcy5zb3VuZCwgaW5pdGlhbFNhdmUubXV0ZWQpO1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdhdWRpbycsIGF1ZGlvKTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBpbml0aWFsU2F2ZSk7XG4gICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NjcmVlbicsICd0aXRsZScpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBzdGF0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGluaXRpYWwgYm9vdFxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgbG9hZGVkKTtcbiAgICAgIGF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBNYXRlcmlhbFR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgc291bmQ6IFBoYXNlci5Tb3VuZC5CYXNlU291bmRNYW5hZ2VyO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkOiBib29sZWFuID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQ6IGJvb2xlYW4gPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXIsIGluaXRpYWxNdXRlZDogYm9vbGVhbikge1xuICAgIHRoaXMuc291bmQgPSBzb3VuZDtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIHRoaXMuc291bmQubXV0ZSA9IGluaXRpYWxNdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKCh0aGlzLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dD8uc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICh0aGlzLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcikuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlQmdtKCk7XG4gIH1cblxuICBwdWJsaWMgZW5zdXJlQmdtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zb3VuZC5nZXQoJ2JnbV9jb3p5JykpIHtcbiAgICAgIGlmICh0aGlzLnNvdW5kLmdhbWUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fY296eScpKSB7XG4gICAgICAgIHRoaXMuYmdtID0gdGhpcy5zb3VuZC5hZGQoJ2JnbV9jb3p5JywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjggfSk7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNvdW5kLmdldCgnYmdtX2NvenknKTtcbiAgICAgIGlmIChleGlzdGluZyAmJiAhZXhpc3RpbmcuaXNQbGF5aW5nKSB7XG4gICAgICAgIGV4aXN0aW5nLnBsYXkoeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjggfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmJnbSA9IGV4aXN0aW5nO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG06IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbTtcbiAgICB0aGlzLnNvdW5kLm11dGUgPSBtO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVBsYWNlKG1hdDogTWF0ZXJpYWxUeXBlKTogdm9pZCB7XG4gICAgY29uc3Qga2V5TWFwOiBSZWNvcmQ8TWF0ZXJpYWxUeXBlLCBzdHJpbmc+ID0ge1xuICAgICAgTUVUQUw6ICdzZnhfbWV0YWwnLFxuICAgICAgSU5TVUxBVElPTjogJ3NmeF9mb2FtJyxcbiAgICAgIFZFTlQ6ICdzZnhfdmVudCcsXG4gICAgICBGT0lMOiAnc2Z4X2ZvaWwnLFxuICAgICAgRU1QVFk6ICdzZnhfZXJhc2UnLFxuICAgIH07XG4gICAgdGhpcy5wbGF5U2Z4KGtleU1hcFttYXRdLCAwLjU1LCAwLjk0ICsgTWF0aC5yYW5kb20oKSAqIDAuMTIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNDUsIDAuOTYgKyBNYXRoLnJhbmRvbSgpICogMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZsYXJlKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X2ZsYXJlJywgMC41NSwgMS4wKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2luKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X3dpbicsIDAuNywgMS4wKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVNmeChrZXk6IHN0cmluZywgdm9sdW1lOiBudW1iZXIsIHJhdGU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNvdW5kLmdhbWUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0aGlzLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3RoZXJtYWxfaGF2ZW5fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiA1LCAvLyBBbGxvdyBleHBsb3JpbmcgbGV2ZWxzIGZyZWVseSB3aGlsZSB0cmFja2luZyBzdGFycyAmIHByb2dyZXNzaW9uXG4gIHN0YXJzQnlMZXZlbDoge30sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIGNsb25lRGVmYXVsdCgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogREVGQVVMVF9TQVZFLnNjaGVtYVZlcnNpb24sXG4gICAgdW5sb2NrZWRMZXZlbDogREVGQVVMVF9TQVZFLnVubG9ja2VkTGV2ZWwsXG4gICAgc3RhcnNCeUxldmVsOiB7IC4uLkRFRkFVTFRfU0FWRS5zdGFyc0J5TGV2ZWwgfSxcbiAgICBtdXRlZDogREVGQVVMVF9TQVZFLm11dGVkLFxuICB9O1xufVxuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gY2xvbmVEZWZhdWx0KCk7XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3Qgc3RhcnM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5zdGFyc0J5TGV2ZWwgJiYgdHlwZW9mIG9iai5zdGFyc0J5TGV2ZWwgPT09ICdvYmplY3QnKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMob2JqLnN0YXJzQnlMZXZlbCkpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgTnVtYmVyLmlzRmluaXRlKHYpKSB7XG4gICAgICAgIHN0YXJzW2lkXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IodiBhcyBudW1iZXIpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZExldmVsOiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkTGV2ZWwpXG4gICAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIE1hdGguZmxvb3Iob2JqLnVubG9ja2VkTGV2ZWwgYXMgbnVtYmVyKSkpXG4gICAgICA6IERFRkFVTFRfU0FWRS51bmxvY2tlZExldmVsLFxuICAgIHN0YXJzQnlMZXZlbDogc3RhcnMsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdGltZW91dCA9IG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDQwMCkpO1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtzdG9yYWdlLmdldChTVE9SQUdFX0tFWSwgbnVsbCksIHRpbWVvdXRdKTtcbiAgICAgIHJldHVybiBoeWRyYXRlU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIGNsb25lRGVmYXVsdCgpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhd1N0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikgcmV0dXJuIGh5ZHJhdGVTYXZlKEpTT04ucGFyc2UocmF3U3RyKSk7XG4gIH0gY2F0Y2gge1xuICAgIGlmIChtZW1GYWxsYmFjay5oYXMoU1RPUkFHRV9LRVkpKSB7XG4gICAgICByZXR1cm4gaHlkcmF0ZVNhdmUobWVtRmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBjbG9uZURlZmF1bHQoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IGh5ZHJhdGVTYXZlKGRhdGEpO1xuICBtZW1GYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICAgIHJldHVybjtcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1vcnlcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXREYXRhOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZSgoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBnZXREYXRhKCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBNQVRFUklBTFMsIFRPT0xfT1JERVIgfSBmcm9tICcuLi9tYXRlcmlhbHMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBUaGVybWFsU2ltIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBMZXZlbERlZiwgTWF0ZXJpYWxUeXBlLCBTYXZlRGF0YSwgU2ltQ2VsbCwgWm9uZVN0YXR1cyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEZsb3dQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGtpbmQ6ICdjb25kJyB8ICdjb252JyB8ICdzbm93JyB8ICdzaGltbWVyJztcbn1cblxuaW50ZXJmYWNlIEJ1dHRvblJlZiB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWI/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxldmVsSW5kZXg6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgc2ltITogVGhlcm1hbFNpbTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRvb2w6IE1hdGVyaWFsVHlwZSA9ICdJTlNVTEFUSU9OJztcbiAgcHJpdmF0ZSBzaW1TcGVlZDogbnVtYmVyID0gMTtcbiAgcHJpdmF0ZSBwYXVzZWQ6IGJvb2xlYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaG93SGludDogYm9vbGVhbiA9IGZhbHNlO1xuICBwcml2YXRlIHZpY3RvcnlTaG93bjogYm9vbGVhbiA9IGZhbHNlO1xuICBwcml2YXRlIHdhc0ZsYXJlQWN0aXZlOiBib29sZWFuID0gZmFsc2U7XG4gIHByaXZhdGUgZWxhcHNlZDogbnVtYmVyID0gMDtcblxuICAvLyBHcmlkIGdlb21ldHJ5IGNvbXB1dGVkIGJ5IGxheW91dFNjZW5lKClcbiAgcHJpdmF0ZSBncmlkWDogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSBncmlkWTogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSBjZWxsU2l6ZTogbnVtYmVyID0gNTY7XG4gIHByaXZhdGUgaG92ZXJDZWxsOiB7IGNvbDogbnVtYmVyOyByb3c6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNQYWludGluZzogYm9vbGVhbiA9IGZhbHNlO1xuICBwcml2YXRlIHBhaW50TW9kZTogJ3BsYWNlJyB8ICdlcmFzZScgPSAncGxhY2UnO1xuICBwcml2YXRlIGxhc3RQYWludGVkS2V5OiBzdHJpbmcgPSAnJztcblxuICAvLyBEaXNwbGF5IGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmdUaW50ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBob3VzZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hdGVyaWFsU3ByaXRlczogKFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwpW11bXSA9IFtdO1xuICBwcml2YXRlIGFwcGxpYW5jZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdGhlcm1hbEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhvdmVyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2VsbFRlbXBMYWJlbHM6IChQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGwpW11bXSA9IFtdO1xuICBwcml2YXRlIHpvbmVOYW1lTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgYXJjaGl0ZWN0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFyY2hpdGVjdE1vb2RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSFVEIENvbnRhaW5lcnNcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGRvY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhpbnRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZsYXJlQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aWN0b3J5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBEeW5hbWljIEhVRCB0ZXh0L2dyYXBoaWMgcmVmc1xuICBwcml2YXRlIGNyZWRpdHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlZWRCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlc3RCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRlc3RCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0ZXN0QmFyTWF4VzogbnVtYmVyID0gMTAwO1xuICBwcml2YXRlIHpvbmVQaWxsUmVmczoge1xuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgdGVtcFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHN0YXR1c1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHc6IG51bWJlcjtcbiAgICBoOiBudW1iZXI7XG4gIH1bXSA9IFtdO1xuICBwcml2YXRlIHRvb2xCdXR0b25zOiBNYXA8TWF0ZXJpYWxUeXBlLCBCdXR0b25SZWY+ID0gbmV3IE1hcCgpO1xuXG4gIC8vIFBhcnRpY2xlc1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvd1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZUFjY3VtOiBudW1iZXIgPSAwO1xuXG4gIC8vIEdhbWVwYWQgY3Vyc29yXG4gIHByaXZhdGUgZ3BDdXJzb3I6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBncE1vdmVDb29sZG93bjogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSBncFByZXZCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBMaXN0ZW5lcnMgY2xlYW51cFxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bnN1YkF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignR2FtZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBsZXZlbElkPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjb25zdCByZXFJZCA9IGRhdGE/LmxldmVsSWQgPz8gMTtcbiAgICBjb25zdCBpZHggPSBMRVZFTFMuZmluZEluZGV4KChsKSA9PiBsLmlkID09PSByZXFJZCk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gaWR4ID49IDAgPyBpZHggOiAwO1xuICAgIHRoaXMuc2VsZWN0ZWRUb29sID0gdGhpcy5sZXZlbEluZGV4ID09PSAxID8gJ1ZFTlQnIDogJ0lOU1VMQVRJT04nO1xuICAgIHRoaXMuc2ltU3BlZWQgPSAxO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zaG93SGludCA9IHRoaXMubGV2ZWxJbmRleCA9PT0gMDtcbiAgICB0aGlzLnZpY3RvcnlTaG93biA9IGZhbHNlO1xuICAgIHRoaXMud2FzRmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuaG92ZXJDZWxsID0gbnVsbDtcbiAgICB0aGlzLmlzUGFpbnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RQYWludGVkS2V5ID0gJyc7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnBhcnRpY2xlQWNjdW0gPSAwO1xuICAgIHRoaXMuZ3BDdXJzb3IgPSBudWxsO1xuICAgIHRoaXMuZ3BNb3ZlQ29vbGRvd24gPSAwO1xuICAgIHRoaXMuZ3BQcmV2QnV0dG9ucyA9IFtdO1xuICAgIHRoaXMubWF0ZXJpYWxTcHJpdGVzID0gW107XG4gICAgdGhpcy5hcHBsaWFuY2VTcHJpdGVzID0gW107XG4gICAgdGhpcy5jZWxsVGVtcExhYmVscyA9IFtdO1xuICAgIHRoaXMuem9uZU5hbWVMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnpvbmVQaWxsUmVmcyA9IFtdO1xuICAgIHRoaXMudG9vbEJ1dHRvbnMgPSBuZXcgTWFwKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzY3JlZW4nLCAncGxheWluZycpO1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5zaW0gPSBuZXcgVGhlcm1hbFNpbShsZXZlbCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGxheWVyXG4gICAgY29uc3QgYmdLZXkgPVxuICAgICAgbGV2ZWwuYmlvbWUgPT09ICdhcmN0aWMnXG4gICAgICAgID8gJ2JnX2FyY3RpYydcbiAgICAgICAgOiBsZXZlbC5iaW9tZSA9PT0gJ2Rlc2VydCdcbiAgICAgICAgPyAnYmdfZGVzZXJ0J1xuICAgICAgICA6ICdiZ19oYXZlbic7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgYmdLZXkpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYmdUaW50ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDBiMTYyNCwgMC4yKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEN1dGF3YXkgaG91c2UgJiBncmlkIGxheWVyc1xuICAgIHRoaXMuaG91c2VHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5idWlsZEdyaWRTcHJpdGVzKGxldmVsKTtcblxuICAgIHRoaXMudGhlcm1hbEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhvdmVyR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gQXJjaGl0ZWN0IGNvbXBhbmlvblxuICAgIHRoaXMuYXJjaGl0ZWN0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FyY2hpdGVjdCcpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMuYXJjaGl0ZWN0TW9vZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWU2JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFiMmIzZCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgIC8vIFVJIENvbnRhaW5lcnNcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5oaW50Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZmxhcmVCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy52aWN0b3J5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jR3JpZFNwcml0ZXMoKTtcbiAgICB0aGlzLnN5bmNIdWRWYWx1ZXMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIElucHV0IGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5yZWdpc3RyeS5nZXQoJ2F1ZGlvJykgYXMgQXVkaW9NYW5hZ2VyIHwgdW5kZWZpbmVkO1xuICAgICAgYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy52aWN0b3J5U2hvd24pIHJldHVybjtcblxuICAgICAgY29uc3QgY2VsbENvb3JkID0gdGhpcy5zY3JlZW5Ub0NlbGwocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGNlbGxDb29yZCkge1xuICAgICAgICB0aGlzLmlzUGFpbnRpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLnBhaW50TW9kZSA9IHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkgPyAnZXJhc2UnIDogJ3BsYWNlJztcbiAgICAgICAgdGhpcy5sYXN0UGFpbnRlZEtleSA9ICcnO1xuICAgICAgICB0aGlzLnRyeVBhaW50Q2VsbChjZWxsQ29vcmQuY29sLCBjZWxsQ29vcmQucm93KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy52aWN0b3J5U2hvd24pIHtcbiAgICAgICAgdGhpcy5ob3ZlckNlbGwgPSBudWxsO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBjZWxsQ29vcmQgPSB0aGlzLnNjcmVlblRvQ2VsbChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmhvdmVyQ2VsbCA9IGNlbGxDb29yZDtcbiAgICAgIGlmICh0aGlzLmlzUGFpbnRpbmcgJiYgcG9pbnRlci5pc0Rvd24gJiYgY2VsbENvb3JkKSB7XG4gICAgICAgIHRoaXMudHJ5UGFpbnRDZWxsKGNlbGxDb29yZC5jb2wsIGNlbGxDb29yZC5yb3cpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1BhaW50aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmxhc3RQYWludGVkS2V5ID0gJyc7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKHNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnR2FtZVNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5zeW5jR3JpZFNwcml0ZXMoKTtcbiAgICAgIHRoaXMuc3luY0h1ZFZhbHVlcygpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBob29rXG4gICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB7XG4gICAgICByZXR1cm4gKHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhKSA/PyBERUZBVUxUX1NBVkU7XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YkF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuc2VsZWN0VG9vbCgnTUVUQUwnKSk7XG4gICAga2Iub24oJ2tleWRvd24tVFdPJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdJTlNVTEFUSU9OJykpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5zZWxlY3RUb29sKCdWRU5UJykpO1xuICAgIGtiLm9uKCdrZXlkb3duLUZPVVInLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2woJ0ZPSUwnKSk7XG4gICAga2Iub24oJ2tleWRvd24tRklWRScsICgpID0+IHRoaXMuc2VsZWN0VG9vbCgnRU1QVFknKSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHRoaXMucmVzZXRMZXZlbCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1GJywgKCkgPT4gdGhpcy50b2dnbGVTcGVlZCgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1IJywgKCkgPT4gdGhpcy50b2dnbGVIaW50KCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSk7XG4gICAga2Iub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy52aWN0b3J5U2hvd24pIHtcbiAgICAgICAgdGhpcy5nb05leHRMZXZlbCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy50b2dnbGVUZXN0QnVpbGQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHcmlkU3ByaXRlcyhsZXZlbDogTGV2ZWxEZWYpOiB2b2lkIHtcbiAgICB0aGlzLm1hdGVyaWFsU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuY2VsbFRlbXBMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IGxldmVsLnJvd3M7IHIrKykge1xuICAgICAgY29uc3QgbWF0Um93OiAoUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbClbXSA9IFtdO1xuICAgICAgY29uc3QgdHh0Um93OiAoUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsKVtdID0gW107XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zaW0uY2VsbHNbcl1bY107XG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdTTE9UJykge1xuICAgICAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtYXRlcmlhbHMnLCAwKS5zZXRPcmlnaW4oMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICBtYXRSb3cucHVzaChpbWcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIG1hdFJvdy5wdXNoKG51bGwpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2hvdyBzdWJ0bGUgdGVtcGVyYXR1cmUgcmVhZG91dCBvbiBrZXkgaW50ZXJpb3Ivc2xvdCBjZWxsc1xuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnUk9PTScgfHwgY2VsbC5raW5kID09PSAnSEVBVEVSJykge1xuICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgICAgY29sb3I6ICcjZmZmYWYwJyxcbiAgICAgICAgICAgICAgc3Ryb2tlOiAnIzE2MjAyYycsXG4gICAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgICAgdHh0Um93LnB1c2godCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdHh0Um93LnB1c2gobnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMubWF0ZXJpYWxTcHJpdGVzLnB1c2gobWF0Um93KTtcbiAgICAgIHRoaXMuY2VsbFRlbXBMYWJlbHMucHVzaCh0eHRSb3cpO1xuICAgIH1cblxuICAgIC8vIEFwcGxpYW5jZXNcbiAgICB0aGlzLmFwcGxpYW5jZVNwcml0ZXMgPSBsZXZlbC5hcHBsaWFuY2VzLm1hcCgoYXBwKSA9PlxuICAgICAgdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FwcGxpYW5jZXMnLCBhcHAuZnJhbWUpLnNldE9yaWdpbigwLjUsIDAuODUpXG4gICAgKTtcblxuICAgIC8vIFpvbmUgZmxvYXRpbmcgbGFiZWxzIGluc2lkZSBjdXRhd2F5XG4gICAgdGhpcy56b25lTmFtZUxhYmVscyA9IGxldmVsLnpvbmVzLm1hcCgoeikgPT5cbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHoubGFiZWwudG9VcHBlckNhc2UoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNGQ2JyxcbiAgICAgICAgICBzdHJva2U6ICcjMWEyNTMzJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnNpbS5sZXZlbDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzgwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgY29uc3QgY292ZXIgPSBNYXRoLm1heCh3IC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoY292ZXIpO1xuICAgIHRoaXMuYmdUaW50LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIFJlc2VydmUgdG9wIEhVRCBiYXIgYW5kIGJvdHRvbSBkb2NrIHdpdGggc2FmZSBtYXJnaW5zXG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA1NCA6IDY4O1xuICAgIGNvbnN0IGJvdHRvbURvY2tIID0gY29tcGFjdCA/IDY4IDogODY7XG4gICAgY29uc3Qgc2lkZVBhZCA9IGNvbXBhY3QgPyAxNiA6IDM2O1xuICAgIGNvbnN0IGF2YWlsVyA9IHcgLSBzaWRlUGFkICogMjtcbiAgICBjb25zdCBhdmFpbEggPSBoIC0gdG9wQmFySCAtIGJvdHRvbURvY2tIIC0gKGNvbXBhY3QgPyAxNCA6IDI2KTtcblxuICAgIC8vIExlYXZlIHJvb20gZm9yIGFyY2hpdGVjdCBvbiB3aWRlIGRlc2t0b3Agc2NyZWVuc1xuICAgIGNvbnN0IHNob3dBcmNoID0gdyA+PSA5ODAgJiYgaCA+PSA1NDA7XG4gICAgY29uc3QgZ3JpZE1heFcgPSBzaG93QXJjaCA/IGF2YWlsVyAtIDEyOCA6IGF2YWlsVztcbiAgICB0aGlzLmNlbGxTaXplID0gTWF0aC5tYXgoXG4gICAgICAyNixcbiAgICAgIE1hdGguZmxvb3IoTWF0aC5taW4oZ3JpZE1heFcgLyBsZXZlbC5jb2xzLCBhdmFpbEggLyBsZXZlbC5yb3dzKSlcbiAgICApO1xuXG4gICAgY29uc3QgZ3JpZFcgPSB0aGlzLmNlbGxTaXplICogbGV2ZWwuY29scztcbiAgICBjb25zdCBncmlkSCA9IHRoaXMuY2VsbFNpemUgKiBsZXZlbC5yb3dzO1xuICAgIHRoaXMuZ3JpZFggPSBNYXRoLmZsb29yKCh3IC0gZ3JpZFcpIC8gMiArIChzaG93QXJjaCA/IDM2IDogMCkpO1xuICAgIHRoaXMuZ3JpZFkgPSBNYXRoLmZsb29yKHRvcEJhckggKyAoYXZhaWxIIC0gZ3JpZEgpIC8gMiArIChjb21wYWN0ID8gNiA6IDEyKSk7XG5cbiAgICAvLyBQb3NpdGlvbiBncmlkIHNwcml0ZXMgJiBsYWJlbHNcbiAgICBjb25zdCB0aWxlU2NhbGUgPSAodGhpcy5jZWxsU2l6ZSAqIDAuOTQpIC8gMjU2O1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjeCA9IHRoaXMuZ3JpZFggKyAoYyArIDAuNSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMuZ3JpZFkgKyAociArIDAuNSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLm1hdGVyaWFsU3ByaXRlc1tyXT8uW2NdO1xuICAgICAgICBpZiAoaW1nKSB7XG4gICAgICAgICAgaW1nLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUodGlsZVNjYWxlKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmNlbGxUZW1wTGFiZWxzW3JdPy5bY107XG4gICAgICAgIGlmIChsYmwpIHtcbiAgICAgICAgICBsYmwuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGFwcGxpYW5jZXNcbiAgICBjb25zdCBhcHBTY2FsZSA9ICh0aGlzLmNlbGxTaXplICogMS4xMikgLyAyNTY7XG4gICAgbGV2ZWwuYXBwbGlhbmNlcy5mb3JFYWNoKChhcHAsIGkpID0+IHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hcHBsaWFuY2VTcHJpdGVzW2ldO1xuICAgICAgaWYgKHNwKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gdGhpcy5ncmlkWCArIChhcHAuY29sICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IGN5ID0gdGhpcy5ncmlkWSArIChhcHAucm93ICsgMC45NSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBzcC5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGFwcFNjYWxlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIHpvbmUgbGFiZWxzIGNlbnRlcmVkIG92ZXIgZWFjaCB6b25lJ3MgdG9wIHJvd1xuICAgIGxldmVsLnpvbmVzLmZvckVhY2goKHosIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy56b25lTmFtZUxhYmVsc1tpZHhdO1xuICAgICAgaWYgKCFsYmwpIHJldHVybjtcbiAgICAgIGxldCBzdW1YID0gMDtcbiAgICAgIGxldCBtaW5SID0gOTk7XG4gICAgICBsZXQgY291bnQgPSAwO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBsZXZlbC5yb3dzOyByKyspIHtcbiAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBsZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zaW0uY2VsbHNbcl1bY107XG4gICAgICAgICAgaWYgKGNlbGwuem9uZUlkID09PSB6LmlkICYmIGNlbGwua2luZCA9PT0gJ1JPT00nKSB7XG4gICAgICAgICAgICBzdW1YICs9IGM7XG4gICAgICAgICAgICBpZiAociA8IG1pblIpIG1pblIgPSByO1xuICAgICAgICAgICAgY291bnQrKztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChjb3VudCA+IDApIHtcbiAgICAgICAgY29uc3QgYXZnQyA9IHN1bVggLyBjb3VudDtcbiAgICAgICAgbGJsXG4gICAgICAgICAgLnNldFBvc2l0aW9uKFxuICAgICAgICAgICAgdGhpcy5ncmlkWCArIChhdmdDICsgMC41KSAqIHRoaXMuY2VsbFNpemUsXG4gICAgICAgICAgICB0aGlzLmdyaWRZICsgKG1pblIgKyAwLjI0KSAqIHRoaXMuY2VsbFNpemVcbiAgICAgICAgICApXG4gICAgICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTRweCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQXJjaGl0ZWN0IGNvbXBhbmlvbiBvbiBsZWZ0IHNpZGVcbiAgICBpZiAoc2hvd0FyY2gpIHtcbiAgICAgIGNvbnN0IGFyY2hYID0gTWF0aC5tYXgoNjYsIHRoaXMuZ3JpZFggLSA1OCk7XG4gICAgICBjb25zdCBhcmNoWSA9IHRoaXMuZ3JpZFkgKyBncmlkSCAtIDQ7XG4gICAgICBjb25zdCBhcmNoU2NhbGUgPSBNYXRoLm1pbigwLjQ2LCAoZ3JpZEggKiAwLjYyKSAvIDUxMik7XG4gICAgICB0aGlzLmFyY2hpdGVjdFNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKGFyY2hYLCBhcmNoWSkuc2V0U2NhbGUoYXJjaFNjYWxlKTtcbiAgICAgIC8vIFZpc2libGUgY2hhcmFjdGVyIG9jY3VwaWVzIGJvdHRvbSB+MzMwcHggb2YgdGhlIDUxMnB4IHBhZGRlZCBzcHJpdGVcbiAgICAgIHRoaXMuYXJjaGl0ZWN0TW9vZFRleHRcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKGFyY2hYLCBhcmNoWSAtIDMzNiAqIGFyY2hTY2FsZSAtIDgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFyY2hpdGVjdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYXJjaGl0ZWN0TW9vZFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3Q3V0YXdheVN0cnVjdHVyZSgpO1xuICAgIHRoaXMuYnVpbGRUb3BIdWQodywgdG9wQmFySCwgY29tcGFjdCk7XG4gICAgdGhpcy5idWlsZEJvdHRvbURvY2sodywgaCwgYm90dG9tRG9ja0gsIGNvbXBhY3QpO1xuICAgIHRoaXMuYnVpbGRIaW50QmFubmVyKHcsIGgsIGJvdHRvbURvY2tILCBjb21wYWN0KTtcbiAgICB0aGlzLmJ1aWxkRmxhcmVCYW5uZXIodywgdG9wQmFySCwgY29tcGFjdCk7XG5cbiAgICBpZiAodGhpcy52aWN0b3J5U2hvd24pIHtcbiAgICAgIHRoaXMuYnVpbGRWaWN0b3J5T3ZlcmxheSh3LCBoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDdXRhd2F5U3RydWN0dXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmhvdXNlR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5zaW0ubGV2ZWw7XG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuXG4gICAgLy8gU3VidGxlIGN1dGF3YXkgZHJvcCBzaGFkb3cgb25seSBiZWhpbmQgbm9uLWV4dGVyaW9yIGJ1aWxkaW5nIGNlbGxzXG4gICAgZy5maWxsU3R5bGUoMHgwOTEzMWUsIDAuNDUpO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zaW0uY2VsbHNbcl1bY107XG4gICAgICAgIGlmIChjZWxsLmtpbmQgIT09ICdPVVRTSURFX0NPTEQnICYmIGNlbGwua2luZCAhPT0gJ09VVFNJREVfSE9UJykge1xuICAgICAgICAgIGcuZmlsbFJlY3QodGhpcy5ncmlkWCArIGMgKiBjcyArIDUsIHRoaXMuZ3JpZFkgKyByICogY3MgKyA2LCBjcywgY3MpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBsZXZlbC5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLnNpbS5jZWxsc1tyXVtjXTtcbiAgICAgICAgY29uc3QgeCA9IHRoaXMuZ3JpZFggKyBjICogY3M7XG4gICAgICAgIGNvbnN0IHkgPSB0aGlzLmdyaWRZICsgciAqIGNzO1xuXG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdXT09EX0ZSQU1FJykge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4NjM0MDI3LCAwLjk2KTtcbiAgICAgICAgICBnLmZpbGxSZWN0KHgsIHksIGNzLCBjcyk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHg3YzUyMzQsIDAuNyk7XG4gICAgICAgICAgZy5maWxsUmVjdCh4ICsgMywgeSArIDMsIGNzIC0gNiwgY3MgLSA2KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDNiMjMxMywgMC45KTtcbiAgICAgICAgICBnLnN0cm9rZVJlY3QoeCwgeSwgY3MsIGNzKTtcbiAgICAgICAgICAvLyBXb29kIGdyYWluIGRldGFpbFxuICAgICAgICAgIGcubGluZVN0eWxlKDEsIDB4NGMyZjFhLCAwLjQ1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHggKyA0LCB5ICsgY3MgKiAwLjM1LCB4ICsgY3MgLSA0LCB5ICsgY3MgKiAwLjM1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHggKyA0LCB5ICsgY3MgKiAwLjY4LCB4ICsgY3MgLSA0LCB5ICsgY3MgKiAwLjY4KTtcbiAgICAgICAgfSBlbHNlIGlmIChjZWxsLmtpbmQgPT09ICdHTEFTUycpIHtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDhiZTJmZiwgMC4zMik7XG4gICAgICAgICAgZy5maWxsUmVjdCh4LCB5LCBjcywgY3MpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhkNGY0ZmYsIDAuOSk7XG4gICAgICAgICAgZy5zdHJva2VSZWN0KHggKyAxLCB5ICsgMSwgY3MgLSAyLCBjcyAtIDIpO1xuICAgICAgICAgIC8vIEdsYXNzIHNoaW5lIHN0cmVha1xuICAgICAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmZmZmLCAwLjU1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKHggKyBjcyAqIDAuMiwgeSArIGNzICogMC43OCwgeCArIGNzICogMC42NSwgeSArIGNzICogMC4yMik7XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5raW5kID09PSAnUk9PTScgfHwgY2VsbC5raW5kID09PSAnSEVBVEVSJykge1xuICAgICAgICAgIGNvbnN0IGJhc2VDb2wgPSBjZWxsLmFic29yYmVyID8gMHgyZjI1MjIgOiAweDM1MmMyNjtcbiAgICAgICAgICBnLmZpbGxTdHlsZShiYXNlQ29sLCAwLjg0KTtcbiAgICAgICAgICBnLmZpbGxSZWN0KHgsIHksIGNzLCBjcyk7XG4gICAgICAgICAgLy8gU3VidGxlIGNvenkgcGFuZWxpbmcgbGluZXNcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLCAweDVjNDczOCwgMC4yOCk7XG4gICAgICAgICAgZy5zdHJva2VSZWN0KHgsIHksIGNzLCBjcyk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2VsbC5raW5kID09PSAnU0xPVCcpIHtcbiAgICAgICAgICAvLyBCbHVlcHJpbnQgYnVpbGRhYmxlIHNsb3QgYmFja2Ryb3BcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDE2MmE0MCwgMC41OCk7XG4gICAgICAgICAgZy5maWxsUmVjdCh4ICsgMSwgeSArIDEsIGNzIC0gMiwgY3MgLSAyKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDY5YjhlNiwgMC43NSk7XG4gICAgICAgICAgZy5zdHJva2VSZWN0KHggKyAzLCB5ICsgMywgY3MgLSA2LCBjcyAtIDYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvcEh1ZCh3OiBudW1iZXIsIGJhckg6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnpvbmVQaWxsUmVmcyA9IFtdO1xuXG4gICAgLy8gVG9wIGJhciBiYWNraW5nIHBsYXRlXG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJhckJnLmZpbGxTdHlsZSgweDEzMjAyZSwgMC45Mik7XG4gICAgYmFyQmcuZmlsbFJlY3QoMCwgMCwgdywgYmFySCk7XG4gICAgYmFyQmcubGluZVN0eWxlKDIsIDB4ZDhhODVjLCAwLjg1KTtcbiAgICBiYXJCZy5saW5lQmV0d2VlbigwLCBiYXJILCB3LCBiYXJIKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoYmFyQmcpO1xuXG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBjeSA9IGJhckggLyAyO1xuXG4gICAgLy8gTGVmdDogTWVudSArIExldmVsIFN3aXRjaGVyXG4gICAgY29uc3QgbWVudUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICBwYWQgKyAoY29tcGFjdCA/IDI2IDogMzQpLFxuICAgICAgY3ksXG4gICAgICBjb21wYWN0ID8gNTIgOiA2OCxcbiAgICAgIGNvbXBhY3QgPyAzNiA6IDQyLFxuICAgICAgJ01lbnUnLFxuICAgICAgMHgyNDNhNTIsXG4gICAgICAweDdiYjRkOCxcbiAgICAgIGNvbXBhY3QgPyAxMiA6IDE0LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQobWVudUJ0bi5jb250YWluZXIpO1xuXG4gICAgY29uc3QgbHZsWCA9IHBhZCArIChjb21wYWN0ID8gNjAgOiA3OCk7XG4gICAgY29uc3QgcHJldkJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICBsdmxYICsgMTksXG4gICAgICBjeSxcbiAgICAgIDM4LFxuICAgICAgY29tcGFjdCA/IDM4IDogNDIsXG4gICAgICAnPCcsXG4gICAgICAweDIwMzI0NixcbiAgICAgIDB4ZDhhODVjLFxuICAgICAgMTYsXG4gICAgICAoKSA9PiB0aGlzLnN3aXRjaExldmVsKC0xKVxuICAgICk7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICBsdmxYICsgKGNvbXBhY3QgPyAxMjggOiAxNzgpLFxuICAgICAgY3ksXG4gICAgICAzOCxcbiAgICAgIGNvbXBhY3QgPyAzOCA6IDQyLFxuICAgICAgJz4nLFxuICAgICAgMHgyMDMyNDYsXG4gICAgICAweGQ4YTg1YyxcbiAgICAgIDE2LFxuICAgICAgKCkgPT4gdGhpcy5zd2l0Y2hMZXZlbCgxKVxuICAgICk7XG4gICAgY29uc3QgbHZsQ2VudGVyID0gKHByZXZCdG4uY29udGFpbmVyLnggKyBuZXh0QnRuLmNvbnRhaW5lci54KSAvIDI7XG4gICAgY29uc3QgbHZsTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGx2bENlbnRlcixcbiAgICAgICAgY3kgLSAoY29tcGFjdCA/IDcgOiA5KSxcbiAgICAgICAgYEx2ICR7dGhpcy5zaW0ubGV2ZWwuaWR9LyR7TEVWRUxTLmxlbmd0aH1gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlMzljJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGx2bFN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgbHZsQ2VudGVyLFxuICAgICAgICBjeSArIChjb21wYWN0ID8gOSA6IDExKSxcbiAgICAgICAgY29tcGFjdCA/IHRoaXMuc2ltLmxldmVsLnNjaWVuY2VUb3BpYy5zcGxpdCgnICcpWzBdIDogdGhpcy5zaW0ubGV2ZWwudGl0bGUsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2I1ZDZlZScsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbcHJldkJ0bi5jb250YWluZXIsIG5leHRCdG4uY29udGFpbmVyLCBsdmxMYWJlbCwgbHZsU3ViXSk7XG5cbiAgICAvLyBSaWdodDogQ3JlZGl0cyArIEhpbnQgKyBNdXRlXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICB3IC0gcGFkIC0gMjIsXG4gICAgICBjeSxcbiAgICAgIDQwLFxuICAgICAgY29tcGFjdCA/IDM2IDogNDIsXG4gICAgICB0aGlzLmlzTXV0ZWQoKSA/ICdPZmYnIDogJ1NmeCcsXG4gICAgICAweDI0M2E1MixcbiAgICAgIDB4N2JiNGQ4LFxuICAgICAgY29tcGFjdCA/IDExIDogMTMsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKVxuICAgICk7XG4gICAgdGhpcy5tdXRlQnRuTGFiZWwgPSBtdXRlQnRuLmxhYmVsO1xuXG4gICAgY29uc3QgaGludEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICB3IC0gcGFkIC0gNjgsXG4gICAgICBjeSxcbiAgICAgIDQwLFxuICAgICAgY29tcGFjdCA/IDM2IDogNDIsXG4gICAgICAnPycsXG4gICAgICAweDJiM2U1NCxcbiAgICAgIDB4ZjBiZTVjLFxuICAgICAgY29tcGFjdCA/IDE1IDogMTgsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZUhpbnQoKVxuICAgICk7XG5cbiAgICBjb25zdCBjcmVkVyA9IGNvbXBhY3QgPyA5MiA6IDEyNjtcbiAgICBjb25zdCBjcmVkWCA9IHcgLSBwYWQgLSA5NiAtIGNyZWRXIC8gMjtcbiAgICBjb25zdCBjcmVkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNyZWRCZy5maWxsU3R5bGUoMHgyNzFlMTIsIDAuOTUpO1xuICAgIGNyZWRCZy5maWxsUm91bmRlZFJlY3QoY3JlZFggLSBjcmVkVyAvIDIsIGN5IC0gKGNvbXBhY3QgPyAxOCA6IDIxKSwgY3JlZFcsIGNvbXBhY3QgPyAzNiA6IDQyLCAxMCk7XG4gICAgY3JlZEJnLmxpbmVTdHlsZSgyLCAweGYwYjU0OCwgMSk7XG4gICAgY3JlZEJnLnN0cm9rZVJvdW5kZWRSZWN0KGNyZWRYIC0gY3JlZFcgLyAyLCBjeSAtIChjb21wYWN0ID8gMTggOiAyMSksIGNyZWRXLCBjb21wYWN0ID8gMzYgOiA0MiwgMTApO1xuXG4gICAgdGhpcy5jcmVkaXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjcmVkWCwgY3ksICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW2NyZWRCZywgdGhpcy5jcmVkaXRzVGV4dCwgaGludEJ0bi5jb250YWluZXIsIG11dGVCdG4uY29udGFpbmVyXSk7XG5cbiAgICAvLyBDZW50ZXI6IFpvbmUgVGhlcm1vbWV0ZXIgUGlsbHNcbiAgICBjb25zdCB6b25lcyA9IHRoaXMuc2ltLmxldmVsLnpvbmVzO1xuICAgIGNvbnN0IGxlZnRFZGdlID0gbmV4dEJ0bi5jb250YWluZXIueCArIDIyO1xuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IGNyZWRYIC0gY3JlZFcgLyAyIC0gMTA7XG4gICAgY29uc3QgY2VudGVyQXZhaWwgPSBNYXRoLm1heCgxNDAsIHJpZ2h0RWRnZSAtIGxlZnRFZGdlKTtcbiAgICBjb25zdCBwaWxsR2FwID0gY29tcGFjdCA/IDYgOiAxMjtcbiAgICBjb25zdCBwaWxsVyA9IE1hdGgubWluKGNvbXBhY3QgPyAxNDIgOiAxOTYsIE1hdGguZmxvb3IoKGNlbnRlckF2YWlsIC0gcGlsbEdhcCAqICh6b25lcy5sZW5ndGggLSAxKSkgLyB6b25lcy5sZW5ndGgpKTtcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyA0MiA6IDQ4O1xuICAgIGNvbnN0IHRvdGFsUGlsbHNXID0gem9uZXMubGVuZ3RoICogcGlsbFcgKyAoem9uZXMubGVuZ3RoIC0gMSkgKiBwaWxsR2FwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IGxlZnRFZGdlICsgKGNlbnRlckF2YWlsIC0gdG90YWxQaWxsc1cpIC8gMiArIHBpbGxXIC8gMjtcblxuICAgIHpvbmVzLmZvckVhY2goKHosIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcHggPSBzdGFydFggKyBpZHggKiAocGlsbFcgKyBwaWxsR2FwKTtcbiAgICAgIGNvbnN0IHBpbGxDb250ID0gdGhpcy5hZGQuY29udGFpbmVyKHB4LCBjeSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0YXJnZXRTdHIgPVxuICAgICAgICB6Lm1pblRlbXAgIT09IG51bGwgJiYgei5tYXhUZW1wICE9PSBudWxsXG4gICAgICAgICAgPyBgJHt6Lm1pblRlbXB9XHUyMDEzJHt6Lm1heFRlbXB9XHUwMEIwQ2BcbiAgICAgICAgICA6IHoubWluVGVtcCAhPT0gbnVsbFxuICAgICAgICAgID8gYFx1MjI2NSR7ei5taW5UZW1wfVx1MDBCMENgXG4gICAgICAgICAgOiBgXHUyMjY0JHt6Lm1heFRlbXB9XHUwMEIwQ2A7XG5cbiAgICAgIGNvbnN0IHRlbXBUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoLXBpbGxXIC8gMiArIDEwLCAtOCwgYCR7ei5sYWJlbH06IC0tXHUwMEIwQ2AsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtcGlsbFcgLyAyICsgMTAsIDEwLCBgR29hbDogJHt0YXJnZXRTdHJ9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjYzhlNGY4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBwaWxsQ29udC5hZGQoW2JnLCB0ZW1wVGV4dCwgc3RhdHVzVGV4dF0pO1xuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKHBpbGxDb250KTtcbiAgICAgIHRoaXMuem9uZVBpbGxSZWZzLnB1c2goeyBiZywgdGVtcFRleHQsIHN0YXR1c1RleHQsIHc6IHBpbGxXLCBoOiBwaWxsSCB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCb3R0b21Eb2NrKHc6IG51bWJlciwgaDogbnVtYmVyLCBkb2NrSDogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnRvb2xCdXR0b25zLmNsZWFyKCk7XG5cbiAgICBjb25zdCBkb2NrVG9wID0gaCAtIGRvY2tIO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgxMzIwMmUsIDAuOTQpO1xuICAgIGJnLmZpbGxSZWN0KDAsIGRvY2tUb3AsIHcsIGRvY2tIKTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhkOGE4NWMsIDAuODUpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKDAsIGRvY2tUb3AsIHcsIGRvY2tUb3ApO1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQoYmcpO1xuXG4gICAgY29uc3QgY3kgPSBkb2NrVG9wICsgZG9ja0ggLyAyO1xuICAgIGNvbnN0IHBhZCA9IGNvbXBhY3QgPyA4IDogMTY7XG5cbiAgICAvLyBSaWdodCBzaWRlIGFjdGlvbiBidXR0b25zXG4gICAgY29uc3QgdGVzdFcgPSBjb21wYWN0ID8gMTE0IDogMTU2O1xuICAgIGNvbnN0IHNwZWVkVyA9IGNvbXBhY3QgPyA0OCA6IDU4O1xuICAgIGNvbnN0IHJlc2V0VyA9IGNvbXBhY3QgPyA1OCA6IDc0O1xuICAgIGNvbnN0IGFjdEdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG5cbiAgICBjb25zdCB0ZXN0WCA9IHcgLSBwYWQgLSB0ZXN0VyAvIDI7XG4gICAgY29uc3Qgc3BlZWRYID0gdGVzdFggLSB0ZXN0VyAvIDIgLSBhY3RHYXAgLSBzcGVlZFcgLyAyO1xuICAgIGNvbnN0IHJlc2V0WCA9IHNwZWVkWCAtIHNwZWVkVyAvIDIgLSBhY3RHYXAgLSByZXNldFcgLyAyO1xuXG4gICAgY29uc3QgcmVzZXRCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgcmVzZXRYLFxuICAgICAgY3ksXG4gICAgICByZXNldFcsXG4gICAgICBjb21wYWN0ID8gNDQgOiA1MixcbiAgICAgICdSZXNldCcsXG4gICAgICAweDNhMjgyNCxcbiAgICAgIDB4ZDk4NDZhLFxuICAgICAgY29tcGFjdCA/IDEyIDogMTQsXG4gICAgICAoKSA9PiB0aGlzLnJlc2V0TGV2ZWwoKVxuICAgICk7XG4gICAgY29uc3Qgc3BlZWRCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgc3BlZWRYLFxuICAgICAgY3ksXG4gICAgICBzcGVlZFcsXG4gICAgICBjb21wYWN0ID8gNDQgOiA1MixcbiAgICAgIGAke3RoaXMuc2ltU3BlZWR9eGAsXG4gICAgICAweDIyMzg0ZSxcbiAgICAgIDB4N2NjOGYwLFxuICAgICAgY29tcGFjdCA/IDE0IDogMTYsXG4gICAgICAoKSA9PiB0aGlzLnRvZ2dsZVNwZWVkKClcbiAgICApO1xuICAgIHRoaXMuc3BlZWRCdG5MYWJlbCA9IHNwZWVkQnRuLmxhYmVsO1xuXG4gICAgY29uc3QgdGVzdEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oXG4gICAgICB0ZXN0WCxcbiAgICAgIGN5LFxuICAgICAgdGVzdFcsXG4gICAgICBjb21wYWN0ID8gNDYgOiA1NCxcbiAgICAgIHRoaXMuc2ltLmxldmVsLmhhc1NvbGFyRmxhcmUgPyAnRkxBUkUgVEVTVCcgOiAnUlVOIFRFU1QnLFxuICAgICAgMHhkOTdkMWUsXG4gICAgICAweGZmZjBiZSxcbiAgICAgIGNvbXBhY3QgPyAxNCA6IDE3LFxuICAgICAgKCkgPT4gdGhpcy50b2dnbGVUZXN0QnVpbGQoKVxuICAgICk7XG4gICAgdGhpcy50ZXN0QnRuTGFiZWwgPSB0ZXN0QnRuLmxhYmVsO1xuXG4gICAgLy8gSW50ZWdyYXRlZCBwcm9ncmVzcyBiYXIgYWxvbmcgYm90dG9tIG9mIFRlc3QgYnV0dG9uXG4gICAgdGhpcy50ZXN0QmFyTWF4VyA9IHRlc3RXIC0gMTQ7XG4gICAgdGhpcy50ZXN0QmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAtdGhpcy50ZXN0QmFyTWF4VyAvIDIsXG4gICAgICAgIChjb21wYWN0ID8gNDYgOiA1NCkgLyAyIC0gNyxcbiAgICAgICAgMCxcbiAgICAgICAgNSxcbiAgICAgICAgMHg3Y2Y1OWFcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0ZXN0QnRuLmNvbnRhaW5lci5hZGQodGhpcy50ZXN0QmFyRmlsbCk7XG5cbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKFtyZXNldEJ0bi5jb250YWluZXIsIHNwZWVkQnRuLmNvbnRhaW5lciwgdGVzdEJ0bi5jb250YWluZXJdKTtcblxuICAgIC8vIExlZnQvQ2VudGVyIE1hdGVyaWFsIFRvb2wgQ2FyZHNcbiAgICBjb25zdCByaWdodExpbWl0ID0gcmVzZXRYIC0gcmVzZXRXIC8gMiAtIDEyO1xuICAgIGNvbnN0IGF2YWlsVG9vbHNXID0gTWF0aC5tYXgoMjQwLCByaWdodExpbWl0IC0gcGFkKTtcbiAgICBjb25zdCB0b29sR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKFxuICAgICAgY29tcGFjdCA/IDk0IDogMTM0LFxuICAgICAgTWF0aC5mbG9vcigoYXZhaWxUb29sc1cgLSB0b29sR2FwICogKFRPT0xfT1JERVIubGVuZ3RoIC0gMSkpIC8gVE9PTF9PUkRFUi5sZW5ndGgpXG4gICAgKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IHN0YXJ0WCA9IHBhZCArIGNhcmRXIC8gMjtcblxuICAgIFRPT0xfT1JERVIuZm9yRWFjaCgobWF0SWQsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3BlYyA9IE1BVEVSSUFMU1ttYXRJZF07XG4gICAgICBjb25zdCB0eCA9IHN0YXJ0WCArIGlkeCAqIChjYXJkVyArIHRvb2xHYXApO1xuICAgICAgY29uc3QgY29udCA9IHRoaXMuYWRkLmNvbnRhaW5lcih0eCwgY3kpO1xuICAgICAgY29uc3QgY2JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnQuYWRkKGNiZyk7XG5cbiAgICAgIGlmIChzcGVjLmZyYW1lID49IDApIHtcbiAgICAgICAgY29uc3QgaWNvblNpemUgPSBjb21wYWN0ID8gMzAgOiA0MDtcbiAgICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKC1jYXJkVyAvIDIgKyBpY29uU2l6ZSAqIDAuNjUsIDAsICdtYXRlcmlhbHMnLCBzcGVjLmZyYW1lKVxuICAgICAgICAgIC5zZXRTY2FsZShpY29uU2l6ZSAvIDI1Nik7XG4gICAgICAgIGNvbnQuYWRkKGljb24pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaWNvblR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoLWNhcmRXIC8gMiArIChjb21wYWN0ID8gMTggOiAyNCksIDAsICdcdTI3MTUnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZjI4YjgyJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgY29udC5hZGQoaWNvblR4dCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHRleHRYID0gLWNhcmRXIC8gMiArIChjb21wYWN0ID8gMzYgOiA0OCk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0ZXh0WCwgY29tcGFjdCA/IC05IDogLTExLCBjb21wYWN0ID8gc3BlYy5sYWJlbC5zcGxpdCgnICcpWzBdIDogc3BlYy5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgY29zdFN0ciA9IHNwZWMuY29zdCA+IDAgPyBgJHtzcGVjLmNvc3R9IENyYCA6ICdSZWZ1bmQnO1xuICAgICAgY29uc3Qgc3ViID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGV4dFgsIGNvbXBhY3QgPyA5IDogMTEsIGNvc3RTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDk4NCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29udC5hZGQoW2xibCwgc3ViXSk7XG4gICAgICBjb250LnNldFNpemUoY2FyZFcsIGNhcmRIKTtcbiAgICAgIGNvbnQuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29udC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnNlbGVjdFRvb2wobWF0SWQpKTtcblxuICAgICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChjb250KTtcbiAgICAgIHRoaXMudG9vbEJ1dHRvbnMuc2V0KG1hdElkLCB7IGNvbnRhaW5lcjogY29udCwgYmc6IGNiZywgbGFiZWw6IGxibCwgc3ViLCB3OiBjYXJkVywgaDogY2FyZEggfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hUb29sSGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhpbnRCYW5uZXIodzogbnVtYmVyLCBoOiBudW1iZXIsIGRvY2tIOiBudW1iZXIsIGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IGJhbm5lclcgPSBNYXRoLm1pbih3IC0gMzIsIGNvbXBhY3QgPyA1MjAgOiA2ODApO1xuICAgIGNvbnN0IGJhbm5lckggPSBjb21wYWN0ID8gNDAgOiA0NjtcbiAgICBjb25zdCBieSA9IGggLSBkb2NrSCAtIGJhbm5lckggLyAyIC0gODtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgxNjI4M2IsIDAuOTQpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIGJhbm5lclcgLyAyLCBieSAtIGJhbm5lckggLyAyLCBiYW5uZXJXLCBiYW5uZXJILCAxMCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4ZjJjMDU3LCAwLjkpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gYmFubmVyVyAvIDIsIGJ5IC0gYmFubmVySCAvIDIsIGJhbm5lclcsIGJhbm5lckgsIDEwKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgYnksIGBUaXA6ICR7dGhpcy5zaW0ubGV2ZWwuaGludH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDQnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogYmFubmVyVyAtIDI0IH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmhpbnRDb250YWluZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgdGhpcy5oaW50Q29udGFpbmVyLnNldFZpc2libGUodGhpcy5zaG93SGludCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRmxhcmVCYW5uZXIodzogbnVtYmVyLCB0b3BCYXJIOiBudW1iZXIsIGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmZsYXJlQmFubmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBidyA9IGNvbXBhY3QgPyAyMjAgOiAyODA7XG4gICAgY29uc3QgYmggPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgICBjb25zdCBieSA9IHRvcEJhckggKyBiaCAvIDIgKyA2O1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweGI4MjkxNCwgMC45Mik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KHcgLyAyIC0gYncgLyAyLCBieSAtIGJoIC8gMiwgYncsIGJoLCAxMik7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4ZmZlMDY2LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCh3IC8gMiAtIGJ3IC8gMiwgYnkgLSBiaCAvIDIsIGJ3LCBiaCwgMTIpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBieSwgJ1NPTEFSIEZMQVJFIFNQSUtFISAoMi42XHUwMEQ3IElSKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5Y2MnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZmxhcmVCYW5uZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgdGhpcy5mbGFyZUJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRWaWN0b3J5T3ZlcmxheSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBiMTUyMiwgMC42OClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDQ0MCA6IDU0MCk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMjY4IDogMzQwO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MWEyYzNmLCAwLjk3KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjApO1xuICAgIGNhcmQubGluZVN0eWxlKDMsIDB4ZjJiZjUyLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMCk7XG5cbiAgICBjb25zdCBzdGFycyA9IHRoaXMuc2ltLmNvbXB1dGVTdGFycygpO1xuICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMzAgOiA0MCksICdUaGVybWFsIEhhdmVuIENlcnRpZmllZCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyNHB4JyA6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMjk0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzNhMWYwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDY0IDogODQpLCBzdGFyU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI4cHgnIDogJzM4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyNGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ1ZGdldFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gOTQgOiAxMjQpLFxuICAgICAgICBgQ3JlZGl0cyBTYXZlZDogJHt0aGlzLnNpbS5nZXRDcmVkaXRzTGVmdCgpfSAvICR7dGhpcy5zaW0ubGV2ZWwuYnVkZ2V0fSBDcmAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2E4ZTZmZicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGluc2lnaHRCb3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGliVyA9IGNhcmRXIC0gNDA7XG4gICAgY29uc3QgaWJIID0gY29tcGFjdCA/IDc2IDogOTQ7XG4gICAgY29uc3QgaWJZID0gY3kgKyAoY29tcGFjdCA/IDE0IDogMjIpO1xuICAgIGluc2lnaHRCb3guZmlsbFN0eWxlKDB4MTIyMDJlLCAwLjkpO1xuICAgIGluc2lnaHRCb3guZmlsbFJvdW5kZWRSZWN0KGN4IC0gaWJXIC8gMiwgaWJZIC0gaWJIIC8gMiwgaWJXLCBpYkgsIDEyKTtcbiAgICBpbnNpZ2h0Qm94LmxpbmVTdHlsZSgxLjUsIDB4NWNhNGNjLCAwLjcpO1xuICAgIGluc2lnaHRCb3guc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBpYlcgLyAyLCBpYlkgLSBpYkggLyAyLCBpYlcsIGliSCwgMTIpO1xuXG4gICAgY29uc3QgaW5zaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGliWSwgdGhpcy5zaW0ubGV2ZWwud2luSW5zaWdodCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZWVmNmZjJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGliVyAtIDIyIH0sXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gdGhpcy5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzNCA6IDQ0KTtcbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgY3ggLSAoY29tcGFjdCA/IDg0IDogMTAyKSxcbiAgICAgIGJ0blksXG4gICAgICBjb21wYWN0ID8gMTM2IDogMTY0LFxuICAgICAgY29tcGFjdCA/IDQyIDogNDgsXG4gICAgICAnUmVwbGF5JyxcbiAgICAgIDB4MjYzYzU0LFxuICAgICAgMHg4ZWNhZTYsXG4gICAgICBjb21wYWN0ID8gMTUgOiAxOCxcbiAgICAgICgpID0+IHRoaXMucmVzZXRMZXZlbCgpXG4gICAgKTtcbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgIGN4ICsgKGNvbXBhY3QgPyA4NCA6IDEwMiksXG4gICAgICBidG5ZLFxuICAgICAgY29tcGFjdCA/IDE1MiA6IDE4NCxcbiAgICAgIGNvbXBhY3QgPyA0MiA6IDQ4LFxuICAgICAgaGFzTmV4dCA/ICdOZXh0IExldmVsJyA6ICdUaXRsZSBTY3JlZW4nLFxuICAgICAgMHhlMDg1MjQsXG4gICAgICAweGZmZjBjMixcbiAgICAgIGNvbXBhY3QgPyAxNSA6IDE4LFxuICAgICAgKCkgPT4gdGhpcy5nb05leHRMZXZlbCgpXG4gICAgKTtcblxuICAgIHRoaXMudmljdG9yeUNvbnRhaW5lci5hZGQoW1xuICAgICAgYmFja2Ryb3AsXG4gICAgICBjYXJkLFxuICAgICAgaGVhZGluZyxcbiAgICAgIHN0YXJUZXh0LFxuICAgICAgYnVkZ2V0VGV4dCxcbiAgICAgIGluc2lnaHRCb3gsXG4gICAgICBpbnNpZ2h0VGV4dCxcbiAgICAgIHJlcGxheUJ0bi5jb250YWluZXIsXG4gICAgICBuZXh0QnRuLmNvbnRhaW5lcixcbiAgICBdKTtcbiAgICB0aGlzLnZpY3RvcnlDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBpbGxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBmaWxsSGV4OiBudW1iZXIsXG4gICAgYm9yZGVySGV4OiBudW1iZXIsXG4gICAgZm9udFNpemU6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IEJ1dHRvblJlZiB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKGZpbGxIZXgsIGhvdmVyID8gMSA6IDAuOTIpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgICBiZy5saW5lU3R5bGUoMiwgaG92ZXIgPyAweGZmZmZmZiA6IGJvcmRlckhleCwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyNmZmZkZjcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfbHg6IG51bWJlciwgX2x5OiBudW1iZXIsIGV2dDogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXZ0LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgYXVkaW8gPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW8nKSBhcyBBdWRpb01hbmFnZXIgfCB1bmRlZmluZWQ7XG4gICAgICBhdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHJldHVybiB7IGNvbnRhaW5lciwgYmcsIGxhYmVsLCB3LCBoIH07XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hUb29sSGlnaGxpZ2h0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IFttYXRJZCwgYnRuXSBvZiB0aGlzLnRvb2xCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgY29uc3Qgc2VsZWN0ZWQgPSBtYXRJZCA9PT0gdGhpcy5zZWxlY3RlZFRvb2w7XG4gICAgICBjb25zdCBzcGVjID0gTUFURVJJQUxTW21hdElkXTtcbiAgICAgIGJ0bi5iZy5jbGVhcigpO1xuICAgICAgYnRuLmJnLmZpbGxTdHlsZShzZWxlY3RlZCA/IDB4MmM0YTY4IDogMHgxYTJhM2MsIDAuOTYpO1xuICAgICAgYnRuLmJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuLncgLyAyLCAtYnRuLmggLyAyLCBidG4udywgYnRuLmgsIDEwKTtcbiAgICAgIGJ0bi5iZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzIDogMiwgc2VsZWN0ZWQgPyAweGZmZGY3OCA6IHNwZWMuYWNjZW50SGV4LCBzZWxlY3RlZCA/IDEgOiAwLjY1KTtcbiAgICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuLncgLyAyLCAtYnRuLmggLyAyLCBidG4udywgYnRuLmgsIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdFRvb2wobWF0OiBNYXRlcmlhbFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkVG9vbCA9IG1hdDtcbiAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgIHRoaXMucmVmcmVzaFRvb2xIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHN3aXRjaExldmVsKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMubGV2ZWxJbmRleCArIGRlbHRhICsgTEVWRUxTLmxlbmd0aCkgJSBMRVZFTFMubGVuZ3RoO1xuICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogTEVWRUxTW25leHRJZHhdLmlkIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgdGhpcy52aWN0b3J5U2hvd24gPSBmYWxzZTtcbiAgICB0aGlzLnZpY3RvcnlDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zaW0ucmVzZXQoKTtcbiAgICB0aGlzLnN5bmNHcmlkU3ByaXRlcygpO1xuICAgIHRoaXMuc3luY0h1ZFZhbHVlcygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVTcGVlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVNwZWVkID0gdGhpcy5zaW1TcGVlZCA9PT0gMSA/IDMgOiAxO1xuICAgIHRoaXMucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMuc3BlZWRCdG5MYWJlbCkge1xuICAgICAgdGhpcy5zcGVlZEJ0bkxhYmVsLnNldFRleHQoYCR7dGhpcy5zaW1TcGVlZH14YCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0hpbnQgPSAhdGhpcy5zaG93SGludDtcbiAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgIHRoaXMuaGludENvbnRhaW5lci5zZXRWaXNpYmxlKHRoaXMuc2hvd0hpbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVUZXN0QnVpbGQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5zaW0udGVzdFJ1bm5pbmcpIHtcbiAgICAgIHRoaXMuc2ltLnN0b3BUZXN0KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2ltLnN0YXJ0VGVzdCgpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIdWRWYWx1ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpbycpIGFzIEF1ZGlvTWFuYWdlciB8IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gYXVkaW8/LmlzTXV0ZWQoKSA/PyBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpbycpIGFzIEF1ZGlvTWFuYWdlciB8IHVuZGVmaW5lZDtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgbSA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAodGhpcy5tdXRlQnRuTGFiZWwpIHRoaXMubXV0ZUJ0bkxhYmVsLnNldFRleHQobSA/ICdPZmYnIDogJ1NmeCcpO1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc2F2ZSkge1xuICAgICAgc2F2ZS5tdXRlZCA9IG07XG4gICAgICBzYXZlUHJvZ3Jlc3Moc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnb05leHRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlDbGljaygpO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogTEVWRUxTW3RoaXMubGV2ZWxJbmRleCArIDFdLmlkIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW8nKSBhcyBBdWRpb01hbmFnZXIgfCB1bmRlZmluZWQ7XG4gICAgYXVkaW8/LnBsYXlDbGljaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5Ub0NlbGwocHg6IG51bWJlciwgcHk6IG51bWJlcik6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKChweCAtIHRoaXMuZ3JpZFgpIC8gdGhpcy5jZWxsU2l6ZSk7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcigocHkgLSB0aGlzLmdyaWRZKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGlmIChjb2wgPCAwIHx8IGNvbCA+PSB0aGlzLnNpbS5sZXZlbC5jb2xzIHx8IHJvdyA8IDAgfHwgcm93ID49IHRoaXMuc2ltLmxldmVsLnJvd3MpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICByZXR1cm4geyBjb2wsIHJvdyB9O1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlQYWludENlbGwoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gYCR7Y29sfSwke3Jvd31gO1xuICAgIGlmIChrZXkgPT09IHRoaXMubGFzdFBhaW50ZWRLZXkpIHJldHVybjtcbiAgICBjb25zdCBtYXQ6IE1hdGVyaWFsVHlwZSA9IHRoaXMucGFpbnRNb2RlID09PSAnZXJhc2UnID8gJ0VNUFRZJyA6IHRoaXMuc2VsZWN0ZWRUb29sO1xuICAgIGlmICh0aGlzLnNpbS5wbGFjZU1hdGVyaWFsKGNvbCwgcm93LCBtYXQpKSB7XG4gICAgICB0aGlzLmxhc3RQYWludGVkS2V5ID0ga2V5O1xuICAgICAgY29uc3QgYXVkaW8gPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW8nKSBhcyBBdWRpb01hbmFnZXIgfCB1bmRlZmluZWQ7XG4gICAgICBhdWRpbz8ucGxheVBsYWNlKG1hdCk7XG4gICAgICB0aGlzLnN5bmNHcmlkU3ByaXRlcygpO1xuICAgICAgdGhpcy5zeW5jSHVkVmFsdWVzKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEyKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gaWdub3JlXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNHcmlkU3ByaXRlcygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMuc2ltLmxldmVsLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLnNpbS5sZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmNlbGxzW3JdW2NdO1xuICAgICAgICBjb25zdCBpbWcgPSB0aGlzLm1hdGVyaWFsU3ByaXRlc1tyXT8uW2NdO1xuICAgICAgICBpZiAoIWltZykgY29udGludWU7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBNQVRFUklBTFNbY2VsbC5tYXRlcmlhbF07XG4gICAgICAgIGlmIChzcGVjLmZyYW1lID49IDApIHtcbiAgICAgICAgICBpbWcuc2V0RnJhbWUoc3BlYy5mcmFtZSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpbWcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWRWYWx1ZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuc2ltLmdldENyZWRpdHNMZWZ0KCk7XG4gICAgaWYgKHRoaXMuY3JlZGl0c1RleHQpIHtcbiAgICAgIHRoaXMuY3JlZGl0c1RleHQuc2V0VGV4dChgJHtsZWZ0fS8ke3RoaXMuc2ltLmxldmVsLmJ1ZGdldH0gQ3JgKTtcbiAgICAgIHRoaXMuY3JlZGl0c1RleHQuc2V0Q29sb3IobGVmdCA8IDE1ID8gJyNmZjllODAnIDogJyNmZmUwODInKTtcbiAgICB9XG5cbiAgICBjb25zdCBzdGF0dXNlcyA9IHRoaXMuc2ltLmdldFpvbmVTdGF0dXNlcygpO1xuICAgIHN0YXR1c2VzLmZvckVhY2goKHN0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLnpvbmVQaWxsUmVmc1tpZHhdO1xuICAgICAgaWYgKCFwaWxsKSByZXR1cm47XG4gICAgICBjb25zdCBmaWxsID0gc3QuaW5SYW5nZSA/IDB4MTY0MjJjIDogc3QudG9vQ29sZCA/IDB4MTQzMzUyIDogMHg1MjFkMTY7XG4gICAgICBjb25zdCBzdHJva2UgPSBzdC5pblJhbmdlID8gMHg1ZWYyOTYgOiBzdC50b29Db2xkID8gMHg2ZWNiZmYgOiAweGZmNzA1MjtcbiAgICAgIHBpbGwuYmcuY2xlYXIoKTtcbiAgICAgIHBpbGwuYmcuZmlsbFN0eWxlKGZpbGwsIDAuOTQpO1xuICAgICAgcGlsbC5iZy5maWxsUm91bmRlZFJlY3QoLXBpbGwudyAvIDIsIC1waWxsLmggLyAyLCBwaWxsLncsIHBpbGwuaCwgMTApO1xuICAgICAgcGlsbC5iZy5saW5lU3R5bGUoMiwgc3Ryb2tlLCAxKTtcbiAgICAgIHBpbGwuYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGwudyAvIDIsIC1waWxsLmggLyAyLCBwaWxsLncsIHBpbGwuaCwgMTApO1xuXG4gICAgICBjb25zdCBpY29uID0gc3QuaW5SYW5nZSA/ICdcdTI3MTMnIDogc3QudG9vQ29sZCA/ICdcdTI3NDQnIDogJ1x1MjVCMic7XG4gICAgICBwaWxsLnRlbXBUZXh0LnNldFRleHQoYCR7aWNvbn0gJHtzdC5sYWJlbH06ICR7TWF0aC5yb3VuZChzdC5hdmdUZW1wKX1cdTAwQjBDYCk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgQXJjaGl0ZWN0IG1vb2RcbiAgICBpZiAodGhpcy5hcmNoaXRlY3RNb29kVGV4dCAmJiB0aGlzLmFyY2hpdGVjdE1vb2RUZXh0LnZpc2libGUpIHtcbiAgICAgIGNvbnN0IGFsbE9rID0gc3RhdHVzZXMuZXZlcnkoKHMpID0+IHMuaW5SYW5nZSk7XG4gICAgICBjb25zdCBhbnlDb2xkID0gc3RhdHVzZXMuc29tZSgocykgPT4gcy50b29Db2xkKTtcbiAgICAgIGlmIChhbGxPaykge1xuICAgICAgICB0aGlzLmFyY2hpdGVjdE1vb2RUZXh0LnNldFRleHQoJ0NvenkgJiBCYWxhbmNlZCEnKS5zZXRDb2xvcignIzllZmZiOCcpO1xuICAgICAgfSBlbHNlIGlmIChhbnlDb2xkKSB7XG4gICAgICAgIHRoaXMuYXJjaGl0ZWN0TW9vZFRleHQuc2V0VGV4dCgnQnJyISBMb3NpbmcgaGVhdCEnKS5zZXRDb2xvcignIzllZTZmZicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hcmNoaXRlY3RNb29kVGV4dC5zZXRUZXh0KCdUb28gaG90ISBTaGllbGQgaXQhJykuc2V0Q29sb3IoJyNmZmIzODAnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgVGVzdCBidXR0b24gJiBwcm9ncmVzcyBiYXJcbiAgICBpZiAodGhpcy50ZXN0QnRuTGFiZWwgJiYgdGhpcy50ZXN0QmFyRmlsbCkge1xuICAgICAgaWYgKHRoaXMuc2ltLnRlc3RSdW5uaW5nKSB7XG4gICAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEsIHRoaXMuc2ltLnRlc3RFbGFwc2VkIC8gdGhpcy5zaW0udGVzdER1cmF0aW9uKTtcbiAgICAgICAgdGhpcy50ZXN0QnRuTGFiZWwuc2V0VGV4dCgnVEVTVElORy4uLicpO1xuICAgICAgICB0aGlzLnRlc3RCYXJGaWxsLndpZHRoID0gdGhpcy50ZXN0QmFyTWF4VyAqIHBjdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudGVzdEJ0bkxhYmVsLnNldFRleHQodGhpcy5zaW0ubGV2ZWwuaGFzU29sYXJGbGFyZSA/ICdGTEFSRSBURVNUJyA6ICdSVU4gVEVTVCcpO1xuICAgICAgICBjb25zdCBhdXRvUGN0ID0gdGhpcy5zaW0ubGV2ZWwuaGFzU29sYXJGbGFyZVxuICAgICAgICAgID8gMFxuICAgICAgICAgIDogTWF0aC5taW4oMSwgdGhpcy5zaW0uc3RhYmxlSG9sZFRpbWUgLyAzLjIpO1xuICAgICAgICB0aGlzLnRlc3RCYXJGaWxsLndpZHRoID0gdGhpcy50ZXN0QmFyTWF4VyAqIGF1dG9QY3Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmxhcmUgYmFubmVyXG4gICAgaWYgKHRoaXMuZmxhcmVCYW5uZXIpIHtcbiAgICAgIHRoaXMuZmxhcmVCYW5uZXIuc2V0VmlzaWJsZSh0aGlzLnNpbS5mbGFyZUFjdGl2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVWaWN0b3J5KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnZpY3RvcnlTaG93bikgcmV0dXJuO1xuICAgIHRoaXMudmljdG9yeVNob3duID0gdHJ1ZTtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpbycpIGFzIEF1ZGlvTWFuYWdlciB8IHVuZGVmaW5lZDtcbiAgICBhdWRpbz8ucGxheVdpbigpO1xuXG4gICAgY29uc3Qgc3RhcnMgPSB0aGlzLnNpbS5jb21wdXRlU3RhcnMoKTtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHNhdmUpIHtcbiAgICAgIGNvbnN0IHByZXYgPSBzYXZlLnN0YXJzQnlMZXZlbFt0aGlzLnNpbS5sZXZlbC5pZF0gPz8gMDtcbiAgICAgIHNhdmUuc3RhcnNCeUxldmVsW3RoaXMuc2ltLmxldmVsLmlkXSA9IE1hdGgubWF4KHByZXYsIHN0YXJzKTtcbiAgICAgIHNhdmUudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHNhdmUudW5sb2NrZWRMZXZlbCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgdGhpcy5zaW0ubGV2ZWwuaWQgKyAxKSk7XG4gICAgICBzYXZlUHJvZ3Jlc3Moc2F2ZSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZFZpY3RvcnlPdmVybGF5KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJhd0R0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gcmF3RHQ7XG5cbiAgICB0aGlzLnBvbGxHYW1lcGFkKHJhd0R0KTtcblxuICAgIGNvbnN0IGVmZmVjdGl2ZVNwZWVkID0gdGhpcy5zaW0udGVzdFJ1bm5pbmcgPyBNYXRoLm1heCgxLjUsIHRoaXMuc2ltU3BlZWQpIDogdGhpcy5zaW1TcGVlZDtcbiAgICBpZiAoIXRoaXMudmljdG9yeVNob3duKSB7XG4gICAgICB0aGlzLnNpbS5zdGVwKHJhd0R0ICogZWZmZWN0aXZlU3BlZWQsIHRydWUpO1xuXG4gICAgICBpZiAodGhpcy5zaW0uZmxhcmVBY3RpdmUgJiYgIXRoaXMud2FzRmxhcmVBY3RpdmUpIHtcbiAgICAgICAgY29uc3QgYXVkaW8gPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW8nKSBhcyBBdWRpb01hbmFnZXIgfCB1bmRlZmluZWQ7XG4gICAgICAgIGF1ZGlvPy5wbGF5RmxhcmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMud2FzRmxhcmVBY3RpdmUgPSB0aGlzLnNpbS5mbGFyZUFjdGl2ZTtcblxuICAgICAgaWYgKHRoaXMuc2ltLndvbikge1xuICAgICAgICB0aGlzLmhhbmRsZVZpY3RvcnkoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhyYXdEdCk7XG4gICAgdGhpcy5kcmF3VGhlcm1hbFZpc3VhbHMoKTtcbiAgICB0aGlzLmRyYXdIb3ZlckN1cnNvcigpO1xuICAgIHRoaXMuc3luY0h1ZFZhbHVlcygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzICYmIHBhZHNbMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgdGhpcy5ncE1vdmVDb29sZG93biA9IE1hdGgubWF4KDAsIHRoaXMuZ3BNb3ZlQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgYXhYID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF4WSA9IGdwLmF4ZXNbMV0gPz8gMDtcbiAgICBjb25zdCBkeCA9IE1hdGguYWJzKGF4WCkgPiAwLjUgPyBNYXRoLnNpZ24oYXhYKSA6IGdwLmJ1dHRvbnNbMTVdPy5wcmVzc2VkID8gMSA6IGdwLmJ1dHRvbnNbMTRdPy5wcmVzc2VkID8gLTEgOiAwO1xuICAgIGNvbnN0IGR5ID0gTWF0aC5hYnMoYXhZKSA+IDAuNSA/IE1hdGguc2lnbihheFkpIDogZ3AuYnV0dG9uc1sxM10/LnByZXNzZWQgPyAxIDogZ3AuYnV0dG9uc1sxMl0/LnByZXNzZWQgPyAtMSA6IDA7XG5cbiAgICBpZiAoKGR4ICE9PSAwIHx8IGR5ICE9PSAwKSAmJiB0aGlzLmdwTW92ZUNvb2xkb3duIDw9IDApIHtcbiAgICAgIGlmICghdGhpcy5ncEN1cnNvcikge1xuICAgICAgICB0aGlzLmdwQ3Vyc29yID0geyBjb2w6IE1hdGguZmxvb3IodGhpcy5zaW0ubGV2ZWwuY29scyAvIDIpLCByb3c6IE1hdGguZmxvb3IodGhpcy5zaW0ubGV2ZWwucm93cyAvIDIpIH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmdwQ3Vyc29yLmNvbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHRoaXMuc2ltLmxldmVsLmNvbHMgLSAxLCB0aGlzLmdwQ3Vyc29yLmNvbCArIGR4KSk7XG4gICAgICAgIHRoaXMuZ3BDdXJzb3Iucm93ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odGhpcy5zaW0ubGV2ZWwucm93cyAtIDEsIHRoaXMuZ3BDdXJzb3Iucm93ICsgZHkpKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaG92ZXJDZWxsID0geyAuLi50aGlzLmdwQ3Vyc29yIH07XG4gICAgICB0aGlzLmdwTW92ZUNvb2xkb3duID0gMC4xNjtcbiAgICB9XG5cbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQgJiYgIXRoaXMuZ3BQcmV2QnV0dG9uc1tpZHhdKTtcbiAgICBpZiAodGhpcy5ncEN1cnNvcikge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIHRoaXMucGFpbnRNb2RlID0gJ3BsYWNlJztcbiAgICAgICAgdGhpcy5sYXN0UGFpbnRlZEtleSA9ICcnO1xuICAgICAgICB0aGlzLnRyeVBhaW50Q2VsbCh0aGlzLmdwQ3Vyc29yLmNvbCwgdGhpcy5ncEN1cnNvci5yb3cpO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSkge1xuICAgICAgICB0aGlzLnBhaW50TW9kZSA9ICdlcmFzZSc7XG4gICAgICAgIHRoaXMubGFzdFBhaW50ZWRLZXkgPSAnJztcbiAgICAgICAgdGhpcy50cnlQYWludENlbGwodGhpcy5ncEN1cnNvci5jb2wsIHRoaXMuZ3BDdXJzb3Iucm93KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGp1c3RQcmVzc2VkKDQpKSB7XG4gICAgICBjb25zdCBpZHggPSAoVE9PTF9PUkRFUi5pbmRleE9mKHRoaXMuc2VsZWN0ZWRUb29sKSAtIDEgKyBUT09MX09SREVSLmxlbmd0aCkgJSBUT09MX09SREVSLmxlbmd0aDtcbiAgICAgIHRoaXMuc2VsZWN0VG9vbChUT09MX09SREVSW2lkeF0pO1xuICAgIH1cbiAgICBpZiAoanVzdFByZXNzZWQoNSkpIHtcbiAgICAgIGNvbnN0IGlkeCA9IChUT09MX09SREVSLmluZGV4T2YodGhpcy5zZWxlY3RlZFRvb2wpICsgMSkgJSBUT09MX09SREVSLmxlbmd0aDtcbiAgICAgIHRoaXMuc2VsZWN0VG9vbChUT09MX09SREVSW2lkeF0pO1xuICAgIH1cbiAgICBpZiAoanVzdFByZXNzZWQoOSkpIHtcbiAgICAgIHRoaXMudG9nZ2xlVGVzdEJ1aWxkKCk7XG4gICAgfVxuXG4gICAgdGhpcy5ncFByZXZCdXR0b25zID0gZ3AuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuICAgIHRoaXMucGFydGljbGVBY2N1bSArPSBkdDtcblxuICAgIC8vIFNwYXduIHRoZXJtYWwgcGFydGljbGVzIGFsb25nIGFjdGl2ZSBjb25kdWN0aW9uICYgY29udmVjdGlvbiBwYXRoc1xuICAgIGlmICh0aGlzLnBhcnRpY2xlQWNjdW0gPj0gMC4wOSkge1xuICAgICAgdGhpcy5wYXJ0aWNsZUFjY3VtID0gMDtcbiAgICAgIGNvbnN0IGxldmVsID0gdGhpcy5zaW0ubGV2ZWw7XG5cbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgbGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmNlbGxzW3JdW2NdO1xuICAgICAgICAgIGNvbnN0IGN4ID0gdGhpcy5ncmlkWCArIChjICsgMC41KSAqIGNzO1xuICAgICAgICAgIGNvbnN0IGN5ID0gdGhpcy5ncmlkWSArIChyICsgMC41KSAqIGNzO1xuXG4gICAgICAgICAgLy8gQ29uZHVjdGlvbiBzcGFya3MgYWNyb3NzIG1ldGFsIC8gaG90LWNvbGQganVuY3Rpb25zXG4gICAgICAgICAgaWYgKE1hdGguYWJzKGNlbGwuY29uZEZsdXhYKSA+IDEwICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDEzMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC4zNSkge1xuICAgICAgICAgICAgY29uc3QgZGlyID0gTWF0aC5zaWduKGNlbGwuY29uZEZsdXhYKTtcbiAgICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiBjeCArIGRpciAqIGNzICogMC4xLFxuICAgICAgICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGNzICogMC41LFxuICAgICAgICAgICAgICB2eDogZGlyICogY3MgKiAwLjg1LFxuICAgICAgICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTAsXG4gICAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICAgIG1heExpZmU6IDAuNzUsXG4gICAgICAgICAgICAgIGNvbG9yOiAweGZmYTAzOCxcbiAgICAgICAgICAgICAgcmFkaXVzOiBNYXRoLm1heCgyLjUsIGNzICogMC4wNjUpLFxuICAgICAgICAgICAgICBraW5kOiAnY29uZCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoTWF0aC5hYnMoY2VsbC5jb25kRmx1eFkpID4gMTAgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgMTMwICYmIE1hdGgucmFuZG9tKCkgPCAwLjM1KSB7XG4gICAgICAgICAgICBjb25zdCBkaXIgPSBNYXRoLnNpZ24oY2VsbC5jb25kRmx1eFkpO1xuICAgICAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogY3MgKiAwLjUsXG4gICAgICAgICAgICAgIHk6IGN5ICsgZGlyICogY3MgKiAwLjEsXG4gICAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgICAgICAgdnk6IGRpciAqIGNzICogMC44NSxcbiAgICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgICAgbWF4TGlmZTogMC43NSxcbiAgICAgICAgICAgICAgY29sb3I6IDB4ZmZhMDM4LFxuICAgICAgICAgICAgICByYWRpdXM6IE1hdGgubWF4KDIuNSwgY3MgKiAwLjA2NSksXG4gICAgICAgICAgICAgIGtpbmQ6ICdjb25kJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJpc2luZyB3YXJtIGNvbnZlY3Rpb24gY3VycmVudHMgdGhyb3VnaCB2ZW50cyAmIHJvb21zXG4gICAgICAgICAgaWYgKGNlbGwuY29udkZsdXhZID4gOCAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCAxMzAgJiYgTWF0aC5yYW5kb20oKSA8IDAuMzgpIHtcbiAgICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGNzICogMC40NSxcbiAgICAgICAgICAgICAgeTogY3kgKyBjcyAqIDAuMyxcbiAgICAgICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICAgICAgICB2eTogLWNzICogMC45NSxcbiAgICAgICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICAgICAgbWF4TGlmZTogMC45LFxuICAgICAgICAgICAgICBjb2xvcjogMHhmZmM4NTcsXG4gICAgICAgICAgICAgIHJhZGl1czogTWF0aC5tYXgoMi41LCBjcyAqIDAuMDcpLFxuICAgICAgICAgICAgICBraW5kOiAnY29udicsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQW1iaWVudCBmYWxsaW5nIHNub3cgb24gQXJjdGljIHNpZGVcbiAgICAgIGlmICgobGV2ZWwuYmlvbWUgPT09ICdhcmN0aWMnIHx8IGxldmVsLmJpb21lID09PSAnaGF2ZW4nKSAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCAxNTApIHtcbiAgICAgICAgY29uc3QgbWF4WCA9IGxldmVsLmJpb21lID09PSAnaGF2ZW4nID8gdGhpcy5zY2FsZS53aWR0aCAqIDAuNSA6IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiBtYXhYLFxuICAgICAgICAgIHk6IDYyLFxuICAgICAgICAgIHZ4OiAtMTAgKyBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICAgICAgdnk6IDI4ICsgTWF0aC5yYW5kb20oKSAqIDI2LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogNC41LFxuICAgICAgICAgIGNvbG9yOiAweGRmZjVmZixcbiAgICAgICAgICByYWRpdXM6IDIgKyBNYXRoLnJhbmRvbSgpICogMixcbiAgICAgICAgICBraW5kOiAnc25vdycsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChwLmtpbmQgPT09ICdjb252Jykge1xuICAgICAgICBwLnggKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOCArIHAueSAqIDAuMDgpICogMTggKiBkdDtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdGVtcFRvVGludCh0ZW1wOiBudW1iZXIpOiB7IGNvbG9yOiBudW1iZXI7IGFscGhhOiBudW1iZXIgfSB7XG4gICAgaWYgKHRlbXAgPCAxMCkge1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsICgxMCAtIHRlbXApIC8gMzUpO1xuICAgICAgcmV0dXJuIHsgY29sb3I6IDB4NGNjOWZmLCBhbHBoYTogMC4xNCArIHQgKiAwLjI0IH07XG4gICAgfVxuICAgIGlmICh0ZW1wIDw9IDM4KSB7XG4gICAgICByZXR1cm4geyBjb2xvcjogMHhmZmE5NDcsIGFscGhhOiAwLjE2IH07XG4gICAgfVxuICAgIGNvbnN0IHQgPSBNYXRoLm1pbigxLCAodGVtcCAtIDM4KSAvIDExMCk7XG4gICAgcmV0dXJuIHsgY29sb3I6IDB4ZmY1YTFmLCBhbHBoYTogMC4xOCArIHQgKiAwLjM0IH07XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaGVybWFsVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy50aGVybWFsR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGNzID0gdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuc2ltLmxldmVsO1xuXG4gICAgLy8gMS4gUGVyLWNlbGwgdGhlcm1hbCBnbG93LCBpY2UgY3J5c3RhbHMsIGFuZCBoZWF0IHNoaW1tZXIgaGF6ZVxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgbGV2ZWwucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjZWxsID0gdGhpcy5zaW0uY2VsbHNbcl1bY107XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmdyaWRYICsgYyAqIGNzO1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5ncmlkWSArIHIgKiBjcztcblxuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnUk9PTScgfHwgY2VsbC5raW5kID09PSAnSEVBVEVSJyB8fCBjZWxsLmtpbmQgPT09ICdTTE9UJykge1xuICAgICAgICAgIGNvbnN0IHRpbnQgPSB0aGlzLnRlbXBUb1RpbnQoY2VsbC50ZW1wKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSh0aW50LmNvbG9yLCB0aW50LmFscGhhKTtcbiAgICAgICAgICBnLmZpbGxSZWN0KHggKyAyLCB5ICsgMiwgY3MgLSA0LCBjcyAtIDQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRGVsaWNhdGUgaWNlIGNyeXN0YWxzIGZvcm1pbmcgb24gY29sZCByb29tcy93YWxscyAoPCAxMlx1MDBCMEMpXG4gICAgICAgIGlmICgoY2VsbC5raW5kID09PSAnUk9PTScgfHwgKGNlbGwua2luZCA9PT0gJ1NMT1QnICYmIGNlbGwubWF0ZXJpYWwgIT09ICdFTVBUWScpKSAmJiBjZWxsLnRlbXAgPCAxMikge1xuICAgICAgICAgIGNvbnN0IGZyb3N0ID0gTWF0aC5taW4oMSwgKDEyIC0gY2VsbC50ZW1wKSAvIDIyKTtcbiAgICAgICAgICB0aGlzLmRyYXdJY2VDcnlzdGFsKGcsIHggKyBjcyAqIDAuMjIsIHkgKyBjcyAqIDAuMjQsIGNzICogMC4xNCAqIGZyb3N0LCBmcm9zdCAqIDAuODUpO1xuICAgICAgICAgIHRoaXMuZHJhd0ljZUNyeXN0YWwoZywgeCArIGNzICogMC43OCwgeSArIGNzICogMC43NiwgY3MgKiAwLjEyICogZnJvc3QsIGZyb3N0ICogMC43NSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBIZWF0IHNoaW1tZXIgaGF6ZSB3YXZlcyBvbiBvdmVyaGVhdGluZyBjZWxscyAoPiA1Mlx1MDBCMEMpXG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdST09NJyAmJiBjZWxsLnRlbXAgPiA1Mikge1xuICAgICAgICAgIGNvbnN0IGhhemUgPSBNYXRoLm1pbigxLCAoY2VsbC50ZW1wIC0gNTIpIC8gOTApO1xuICAgICAgICAgIGcubGluZVN0eWxlKDEuNiwgMHhmZmQyN2QsIDAuMjggKyBoYXplICogMC4zNSk7XG4gICAgICAgICAgZm9yIChsZXQgdyA9IDA7IHcgPCAyOyB3KyspIHtcbiAgICAgICAgICAgIGNvbnN0IHd5ID0geSArIGNzICogKDAuMzUgKyB3ICogMC4zNSk7XG4gICAgICAgICAgICBjb25zdCBwaGFzZSA9IHRoaXMuZWxhcHNlZCAqIDUgKyBjICogMS4xICsgdyAqIDI7XG4gICAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgICAgZy5tb3ZlVG8oeCArIGNzICogMC4xNiwgd3kgKyBNYXRoLnNpbihwaGFzZSkgKiAzKTtcbiAgICAgICAgICAgIGcubGluZVRvKHggKyBjcyAqIDAuNSwgd3kgLSBNYXRoLnNpbihwaGFzZSkgKiAzKTtcbiAgICAgICAgICAgIGcubGluZVRvKHggKyBjcyAqIDAuODQsIHd5ICsgTWF0aC5zaW4ocGhhc2UpICogMyk7XG4gICAgICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTdWJ0bGUgbGl2ZSBjZWxsIHRlbXBlcmF0dXJlIHRleHQgb24gY2VudGVyIG9mIHJvb21zL2hlYXRlcnNcbiAgICAgICAgY29uc3QgbGJsID0gdGhpcy5jZWxsVGVtcExhYmVsc1tyXT8uW2NdO1xuICAgICAgICBpZiAobGJsKSB7XG4gICAgICAgICAgLy8gT25seSBzaG93IG9uIG5vbi1hcHBsaWFuY2UgY2VsbHMgdG8ga2VlcCBpbnRlcmlvciBjbGVhblxuICAgICAgICAgIGNvbnN0IGhhc0FwcCA9IGxldmVsLmFwcGxpYW5jZXMuc29tZSgoYSkgPT4gYS5jb2wgPT09IGMgJiYgYS5yb3cgPT09IHIpO1xuICAgICAgICAgIGlmIChoYXNBcHApIHtcbiAgICAgICAgICAgIGxibC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgbGJsLnNldFZpc2libGUodHJ1ZSkuc2V0VGV4dChgJHtNYXRoLnJvdW5kKGNlbGwudGVtcCl9XHUwMEIwYCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gUmFkaWFudCBJbmZyYXJlZCAoSVIpIEJlYW1zICsgRm9pbCBSZWZsZWN0aW9uc1xuICAgIGZvciAoY29uc3Qgc2VnIG9mIHRoaXMuc2ltLmlyUmF5cykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLmdyaWRYICsgKHNlZy54MCArIDAuNSkgKiBjcztcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5ncmlkWSArIChzZWcueTAgKyAwLjUpICogY3M7XG4gICAgICBjb25zdCBleCA9IHRoaXMuZ3JpZFggKyAoc2VnLngxICsgMC41KSAqIGNzO1xuICAgICAgY29uc3QgZXkgPSB0aGlzLmdyaWRZICsgKHNlZy55MSArIDAuNSkgKiBjcztcblxuICAgICAgY29uc3QgaXNGbGFyZSA9IHRoaXMuc2ltLmZsYXJlSW50ZW5zaXR5ID4gMC4yO1xuICAgICAgY29uc3QgYmVhbUNvbCA9IHNlZy5yZWZsZWN0ZWRcbiAgICAgICAgPyAweGZmZjU5ZFxuICAgICAgICA6IGlzRmxhcmVcbiAgICAgICAgPyAweGZmNDI1MlxuICAgICAgICA6IDB4ZmY5ZjM4O1xuICAgICAgY29uc3QgYmVhbVcgPSAoc2VnLnJlZmxlY3RlZCA/IDIuNCA6IDIuOCkgKyB0aGlzLnNpbS5mbGFyZUludGVuc2l0eSAqIDIuMjtcblxuICAgICAgZy5saW5lU3R5bGUoYmVhbVcsIGJlYW1Db2wsIE1hdGgubWluKDAuOTUsIDAuNTUgKyBzZWcuaW50ZW5zaXR5ICogMC4yKSk7XG4gICAgICBjb25zdCBzdGVwcyA9IDY7XG4gICAgICBjb25zdCBkeCA9IChleCAtIHN4KSAvIHN0ZXBzO1xuICAgICAgY29uc3QgZHkgPSAoZXkgLSBzeSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHBlcnBYID0gLWR5ICogMC4xNjtcbiAgICAgIGNvbnN0IHBlcnBZID0gZHggKiAwLjE2O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEyIC0gaSAqIDEuNCkgKiAoc2VnLnJlZmxlY3RlZCA/IDAuNiA6IDEuMCk7XG4gICAgICAgIGNvbnN0IHB4ID0gc3ggKyBkeCAqIGkgKyBwZXJwWCAqIHdhdmU7XG4gICAgICAgIGNvbnN0IHB5ID0gc3kgKyBkeSAqIGkgKyBwZXJwWSAqIHdhdmU7XG4gICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gU3BhcmtsZSBzdGFyIGF0IHJlZmxlY3Rpb24gcG9pbnQgb24gRm9pbFxuICAgICAgaWYgKHNlZy5yZWZsZWN0ZWQpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuOSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIDQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxNCkgKiAxLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFNvbGFyIEZsYXJlIENvcm9uYSBHbG93IG9uIERlc2VydCAvIEhhdmVuIHRvcC1yaWdodFxuICAgIGlmICh0aGlzLnNpbS5mbGFyZUludGVuc2l0eSA+IDAuMDIpIHtcbiAgICAgIGNvbnN0IGZ4ID0gbGV2ZWwuYmlvbWUgPT09ICdoYXZlbicgPyB0aGlzLnNjYWxlLndpZHRoICogMC43OCA6IHRoaXMuc2NhbGUud2lkdGggKiAwLjU7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmN2IyNCwgdGhpcy5zaW0uZmxhcmVJbnRlbnNpdHkgKiAwLjIyKTtcbiAgICAgIGcuZmlsbENpcmNsZShmeCwgNDAsIDI2MCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDkpICogMjApO1xuICAgIH1cblxuICAgIC8vIDQuIFBhcnRpY2xlcyAoY29uZHVjdGlvbiBzcGFya3MsIHJpc2luZyBjb252ZWN0aW9uIGN1cnJlbnRzLCBzbm93KVxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbigocC5saWZlIC8gcC5tYXhMaWZlKSAqIE1hdGguUEkpO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEgKiAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnJhZGl1cyk7XG4gICAgICBpZiAocC5raW5kID09PSAnY29udicpIHtcbiAgICAgICAgLy8gVGlueSB1cHdhcmQgY2hldnJvbiB0YWlsXG4gICAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZmU0OTQsIGFscGhhICogMC43NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocC54IC0gMywgcC55ICsgMywgcC54LCBwLnkgLSAyKTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihwLnggKyAzLCBwLnkgKyAzLCBwLngsIHAueSAtIDIpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ljZUNyeXN0YWwoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICByYWQ6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChyYWQgPCAyKSByZXR1cm47XG4gICAgZy5saW5lU3R5bGUoMS40LCAweGQ4ZjVmZiwgYWxwaGEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgIGNvbnN0IGR4ID0gTWF0aC5jb3MoYW5nKSAqIHJhZDtcbiAgICAgIGNvbnN0IGR5ID0gTWF0aC5zaW4oYW5nKSAqIHJhZDtcbiAgICAgIGcubGluZUJldHdlZW4oY3ggLSBkeCwgY3kgLSBkeSwgY3ggKyBkeCwgY3kgKyBkeSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SG92ZXJDdXJzb3IoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuaG92ZXJHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmhvdmVyQ2VsbCB8fCB0aGlzLnZpY3RvcnlTaG93bikgcmV0dXJuO1xuXG4gICAgY29uc3QgY2VsbCA9IHRoaXMuc2ltLmdldENlbGwodGhpcy5ob3ZlckNlbGwuY29sLCB0aGlzLmhvdmVyQ2VsbC5yb3cpO1xuICAgIGlmICghY2VsbCB8fCBjZWxsLmtpbmQgIT09ICdTTE9UJykgcmV0dXJuO1xuXG4gICAgY29uc3QgeCA9IHRoaXMuZ3JpZFggKyBjZWxsLmNvbCAqIHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgeSA9IHRoaXMuZ3JpZFkgKyBjZWxsLnJvdyAqIHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgY2FuQWZmb3JkID0gdGhpcy5zaW0uY2FuUGxhY2UoY2VsbC5jb2wsIGNlbGwucm93LCB0aGlzLnNlbGVjdGVkVG9vbCkgfHwgY2VsbC5tYXRlcmlhbCA9PT0gdGhpcy5zZWxlY3RlZFRvb2w7XG4gICAgY29uc3QgY29sID0gY2FuQWZmb3JkID8gMHhmZmUyNzggOiAweGZmNmI2YjtcblxuICAgIGcubGluZVN0eWxlKDMsIGNvbCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgMiwgeSArIDIsIHRoaXMuY2VsbFNpemUgLSA0LCB0aGlzLmNlbGxTaXplIC0gNCwgNik7XG4gIH1cblxuICAvLyBEZXRlcm1pbmlzdGljIHRlc3QgJiB3aW5kb3cuZ2FtZSBBUElzXG4gIHB1YmxpYyBzdGVwU2ltRm9yVGVzdChzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5zdGVwKHNlY29uZHMsIHRydWUpO1xuICAgIGlmICh0aGlzLnNpbS53b24gJiYgIXRoaXMudmljdG9yeVNob3duKSB7XG4gICAgICB0aGlzLmhhbmRsZVZpY3RvcnkoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jR3JpZFNwcml0ZXMoKTtcbiAgICB0aGlzLnN5bmNIdWRWYWx1ZXMoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBhcGlQbGFjZU1hdGVyaWFsKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgbWF0OiBNYXRlcmlhbFR5cGUpOiBib29sZWFuIHtcbiAgICBjb25zdCBvayA9IHRoaXMuc2ltLnBsYWNlTWF0ZXJpYWwoY29sLCByb3csIG1hdCk7XG4gICAgaWYgKG9rKSB7XG4gICAgICB0aGlzLnN5bmNHcmlkU3ByaXRlcygpO1xuICAgICAgdGhpcy5zeW5jSHVkVmFsdWVzKCk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgICB9XG4gICAgcmV0dXJuIG9rO1xuICB9XG5cbiAgcHVibGljIGFwaVRyaWdnZXJUZXN0KCk6IHZvaWQge1xuICAgIHRoaXMuc2ltLnN0YXJ0VGVzdCgpO1xuICAgIHRoaXMuc3luY0h1ZFZhbHVlcygpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCB6b25lczogWm9uZVN0YXR1c1tdID0gdGhpcy5zaW0uZ2V0Wm9uZVN0YXR1c2VzKCk7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHRvdGFsU3RhcnMgPSBzYXZlXG4gICAgICA/IE9iamVjdC52YWx1ZXMoc2F2ZS5zdGFyc0J5TGV2ZWwpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApXG4gICAgICA6IDA7XG5cbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy52aWN0b3J5U2hvd24gPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IHRvdGFsU3RhcnMgKiAxMDAgKyB0aGlzLnNpbS5nZXRDcmVkaXRzTGVmdCgpLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBsZXZlbDogdGhpcy5zaW0ubGV2ZWwuaWQsXG4gICAgICBjcmVkaXRzTGVmdDogdGhpcy5zaW0uZ2V0Q3JlZGl0c0xlZnQoKSxcbiAgICAgIGJ1ZGdldDogdGhpcy5zaW0ubGV2ZWwuYnVkZ2V0LFxuICAgICAgc2VsZWN0ZWRUb29sOiB0aGlzLnNlbGVjdGVkVG9vbCxcbiAgICAgIGZsYXJlQWN0aXZlOiB0aGlzLnNpbS5mbGFyZUFjdGl2ZSxcbiAgICAgIHRlc3RQcm9ncmVzczogdGhpcy5zaW0udGVzdFJ1bm5pbmdcbiAgICAgICAgPyBNYXRoLm1pbigxLCB0aGlzLnNpbS50ZXN0RWxhcHNlZCAvIHRoaXMuc2ltLnRlc3REdXJhdGlvbilcbiAgICAgICAgOiAwLFxuICAgICAgem9uZXMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmFyY2hpdGVjdFNwcml0ZT8ueCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmFyY2hpdGVjdFNwcml0ZT8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0FyY3RpYyBDYWJpbiBCYXNpY3MnLFxuICAgIHN1YnRpdGxlOiAnU3RvcCBDb25kdWN0aW9uIExlYWtzJyxcbiAgICBiaW9tZTogJ2FyY3RpYycsXG4gICAgc2NpZW5jZVRvcGljOiAnQ29uZHVjdGlvbicsXG4gICAgaGludDogJ01ldGFsIGJlYW1zIGNvbmR1Y3Qgd2FybXRoIHN0cmFpZ2h0IGludG8gdGhlIC0yNVx1MDBCMEMgc25vdyEgUmVwbGFjZSB0aGVtIHdpdGggQWlyIEdhcCBJbnN1bGF0aW9uLicsXG4gICAgd2luSW5zaWdodDogJ0NvbmR1Y3Rpb24gdHJhbnNmZXJzIGhlYXQgdGhyb3VnaCBzb2xpZCBtYXRlcmlhbHMuIFRyYXBwZWQgYWlyIGdhcHMgY29uZHVjdCB2ZXJ5IHBvb3JseSwga2VlcGluZyB5b3VyIGNhYmluIGNvenkhJyxcbiAgICBidWRnZXQ6IDE1MCxcbiAgICB0aHJlZVN0YXJCdWRnZXRMZWZ0OiAyNSxcbiAgICB0d29TdGFyQnVkZ2V0TGVmdDogMTAsXG4gICAgaGFzU29sYXJGbGFyZTogZmFsc2UsXG4gICAgY29sczogMTIsXG4gICAgcm93czogNyxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICdDQ0NDQ0NDQ0NDQ0MnLFxuICAgICAgJ0NDIyNtIyNtIyNDQycsXG4gICAgICAnQ0NtQUFBQUFBbUNDJyxcbiAgICAgICdDQ21BQUFBQUFtQ0MnLFxuICAgICAgJ0NDbUFBU0FBQW1DQycsXG4gICAgICAnQ0MjIyMjIyMjI0NDJyxcbiAgICAgICdDQ0NDQ0NDQ0NDQ0MnLFxuICAgIF0sXG4gICAgem9uZXM6IFtcbiAgICAgIHsgaWQ6ICdBJywgbGFiZWw6ICdBcmN0aWMgQ2FiaW4nLCBtaW5UZW1wOiAxOCwgbWF4VGVtcDogMzAsIGljb246ICdjYWJpbicgfSxcbiAgICBdLFxuICAgIGFwcGxpYW5jZXM6IFtcbiAgICAgIHsgY29sOiA1LCByb3c6IDQsIGZyYW1lOiAwIH0sIC8vIFBvdGJlbGx5IHN0b3ZlXG4gICAgXSxcbiAgICBpckVtaXR0ZXJzOiBbXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnTG9mdCBDb252ZWN0aW9uIERyYWZ0cycsXG4gICAgc3VidGl0bGU6ICdTZWFsIFdhbGxzICYgUm91dGUgV2FybSBBaXInLFxuICAgIGJpb21lOiAnYXJjdGljJyxcbiAgICBzY2llbmNlVG9waWM6ICdDb252ZWN0aW9uJyxcbiAgICBoaW50OiAnU2VhbCB0aGUgZnJlZXppbmcgb3BlbiBkcmFmdHMgb24gdGhlIG91dGVyIHdhbGxzIHdpdGggQWlyIEdhcCwgdGhlbiBwbGFjZSBDb252ZWN0aW9uIFZlbnRzIGluIHRoZSBjZWlsaW5nIGFib3ZlIHRoZSBzdG92ZSBzbyB3YXJtIGFpciByaXNlcyB0byB0aGUgTG9mdCEnLFxuICAgIHdpbkluc2lnaHQ6ICdDb252ZWN0aW9uIG1vdmVzIGhlYXQgdGhyb3VnaCBmbHVpZHMgYW5kIGFpcjogd2FybSBhaXIgaXMgbGVzcyBkZW5zZSBhbmQgcmlzZXMgdXB3YXJkIHRocm91Z2ggb3BlbiB2ZW50cyEnLFxuICAgIGJ1ZGdldDogMTMwLFxuICAgIHRocmVlU3RhckJ1ZGdldExlZnQ6IDM1LFxuICAgIHR3b1N0YXJCdWRnZXRMZWZ0OiAxNSxcbiAgICBoYXNTb2xhckZsYXJlOiBmYWxzZSxcbiAgICBjb2xzOiAxMixcbiAgICByb3dzOiA3LFxuICAgIGxheW91dDogW1xuICAgICAgJ0NDQ0NDQ0NDQ0NDQycsXG4gICAgICAnQ0MjIyMjIyMjI0NDJyxcbiAgICAgICdDQy5CQkJCQkJtQ0MnLFxuICAgICAgJ0NDIyNpaWkjIyNDQycsXG4gICAgICAnQ0MuQUFTQUFBI0NDJyxcbiAgICAgICdDQyMjIyMjIyMjQ0MnLFxuICAgICAgJ0NDQ0NDQ0NDQ0NDQycsXG4gICAgXSxcbiAgICB6b25lczogW1xuICAgICAgeyBpZDogJ0EnLCBsYWJlbDogJ0xvd2VyIENhYmluJywgbWluVGVtcDogMTgsIG1heFRlbXA6IDMyLCBpY29uOiAnY2FiaW4nIH0sXG4gICAgICB7IGlkOiAnQicsIGxhYmVsOiAnVXBwZXIgTG9mdCcsIG1pblRlbXA6IDE4LCBtYXhUZW1wOiAyOCwgaWNvbjogJ2NhYmluJyB9LFxuICAgIF0sXG4gICAgYXBwbGlhbmNlczogW1xuICAgICAgeyBjb2w6IDUsIHJvdzogNCwgZnJhbWU6IDAgfSwgLy8gU3RvdmUgZG93bnN0YWlyc1xuICAgICAgeyBjb2w6IDcsIHJvdzogMiwgZnJhbWU6IDIgfSwgLy8gUmVzZWFyY2ggdGhlcm1vbWV0ZXIgaW4gbG9mdFxuICAgIF0sXG4gICAgaXJFbWl0dGVyczogW10sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0Rlc2VydCBTb2xhciBPdmVuJyxcbiAgICBzdWJ0aXRsZTogJ1RyYXAgUmFkaWF0aW9uICYgSXNvbGF0ZSBTZW5zb3JzJyxcbiAgICBiaW9tZTogJ2Rlc2VydCcsXG4gICAgc2NpZW5jZVRvcGljOiAnUmFkaWF0aW9uICYgQ29uZHVjdGlvbicsXG4gICAgaGludDogJ0xpbmUgdGhlIFNvbGFyIENvb2tlciB3YWxsIHdpdGggTWlycm9yIEZvaWwgdG8gdHJhcCBoZWF0LCByZXBsYWNlIHRoZSBNZXRhbCBkaXZpZGVyIHdpdGggQWlyIEdhcCwgYW5kIHNoaWVsZCB0aGUgU2Vuc29yIEJheSByb29mIHdpdGggTWlycm9yIEZvaWwhJyxcbiAgICB3aW5JbnNpZ2h0OiAnUmFkaWF0aW9uIHRyYXZlbHMgYXMgaW52aXNpYmxlIGluZnJhcmVkIHdhdmVzIHRocm91Z2ggc3BhY2UgYW5kIGdsYXNzLiBNaXJyb3IgRm9pbCBib3VuY2VzIHJhZGlhdGlvbiB3aGlsZSBBaXIgR2FwcyBzdG9wIGNvbmR1Y3Rpb24hJyxcbiAgICBidWRnZXQ6IDE3MCxcbiAgICB0aHJlZVN0YXJCdWRnZXRMZWZ0OiAzMCxcbiAgICB0d29TdGFyQnVkZ2V0TGVmdDogMTAsXG4gICAgaGFzU29sYXJGbGFyZTogZmFsc2UsXG4gICAgY29sczogMTIsXG4gICAgcm93czogNyxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICdISEhISEhISEhISEgnLFxuICAgICAgJ0gjR0dHR0cjLi4jSCcsXG4gICAgICAnSC5LS0tLS21CQiNIJyxcbiAgICAgICdILktLS0tLbUJCI0gnLFxuICAgICAgJ0guS0tLS0ttQkIjSCcsXG4gICAgICAnSCMjIyMjIyMjIyNIJyxcbiAgICAgICdISEhISEhISEhISEgnLFxuICAgIF0sXG4gICAgem9uZXM6IFtcbiAgICAgIHsgaWQ6ICdBJywgbGFiZWw6ICdTb2xhciBDb29rZXInLCBtaW5UZW1wOiAxMjUsIG1heFRlbXA6IG51bGwsIGljb246ICdjb29rZXInIH0sXG4gICAgICB7IGlkOiAnQicsIGxhYmVsOiAnU2Vuc29yIEJheScsIG1pblRlbXA6IG51bGwsIG1heFRlbXA6IDQ2LCBpY29uOiAnc2Vuc29yJyB9LFxuICAgIF0sXG4gICAgYXBwbGlhbmNlczogW1xuICAgICAgeyBjb2w6IDQsIHJvdzogNCwgZnJhbWU6IDEgfSwgLy8gU29sYXIgY29va2luZyBwb3RcbiAgICAgIHsgY29sOiA5LCByb3c6IDQsIGZyYW1lOiAyIH0sIC8vIFNlbnNvciBjb25zb2xlXG4gICAgXSxcbiAgICBpckVtaXR0ZXJzOiBbXG4gICAgICB7IGNvbDogMiwgcm93OiAwLCBkeDogMCwgZHk6IDEgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDAsIGR4OiAwLCBkeTogMSB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAwLCBkeDogMCwgZHk6IDEgfSxcbiAgICAgIHsgY29sOiA2LCByb3c6IDAsIGR4OiAwLCBkeTogMSB9LFxuICAgICAgeyBjb2w6IDgsIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgICB7IGNvbDogOSwgcm93OiAwLCBkeDogMCwgZHk6IDEgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdTb2xhciBGbGFyZSBTcGlrZScsXG4gICAgc3VidGl0bGU6ICdTdXJ2aXZlIEludGVuc2UgUmFkaWFudCBTcGlrZXMnLFxuICAgIGJpb21lOiAnZGVzZXJ0JyxcbiAgICBzY2llbmNlVG9waWM6ICdSYWRpYXRpb24gU2hpZWxkaW5nJyxcbiAgICBoaW50OiAnQSBTb2xhciBGbGFyZSBibGFzdHMgMi42eCBJUiByYWRpYXRpb24hIFNoaWVsZCB0aGUgSGFiaXRhdCByb29mIHdpdGggTWlycm9yIEZvaWwsIGluc3VsYXRlIHRoZSBkaXZpZGVyIHdpdGggQWlyIEdhcCwgYW5kIHRyYXAgaGVhdCBpbiB0aGUgQ29sbGVjdG9yIScsXG4gICAgd2luSW5zaWdodDogJ1JlZmxlY3RpdmUgZm9pbCBzaGllbGRzIGJvdW5jZSBhd2F5IHN1ZGRlbiBzb2xhciBmbGFyZSByYWRpYXRpb24gYmVmb3JlIGl0IGNhbiB0dXJuIGludG8gY29uZHVjdGVkIGhlYXQgaW5zaWRlIHlvdXIgaGFiaXRhdCEnLFxuICAgIGJ1ZGdldDogMjE1LFxuICAgIHRocmVlU3RhckJ1ZGdldExlZnQ6IDI1LFxuICAgIHR3b1N0YXJCdWRnZXRMZWZ0OiAxMCxcbiAgICBoYXNTb2xhckZsYXJlOiB0cnVlLFxuICAgIGNvbHM6IDEyLFxuICAgIHJvd3M6IDcsXG4gICAgbGF5b3V0OiBbXG4gICAgICAnSEhISEhISEhISEhIJyxcbiAgICAgICdIIy4uLi4jI0dHI0gnLFxuICAgICAgJ0gjQUFBQW1RUVEuSCcsXG4gICAgICAnSCNBQUFBbVFRUS5IJyxcbiAgICAgICdII0FBQUFtUVFRLkgnLFxuICAgICAgJ0gjIyMjIyMjIyMjSCcsXG4gICAgICAnSEhISEhISEhISEhIJyxcbiAgICBdLFxuICAgIHpvbmVzOiBbXG4gICAgICB7IGlkOiAnQScsIGxhYmVsOiAnSGFiaXRhdCBQb2QnLCBtaW5UZW1wOiBudWxsLCBtYXhUZW1wOiA0NiwgaWNvbjogJ3NlbnNvcicgfSxcbiAgICAgIHsgaWQ6ICdCJywgbGFiZWw6ICdTb2xhciBDb2xsZWN0b3InLCBtaW5UZW1wOiAxMjAsIG1heFRlbXA6IG51bGwsIGljb246ICdjb29rZXInIH0sXG4gICAgXSxcbiAgICBhcHBsaWFuY2VzOiBbXG4gICAgICB7IGNvbDogMywgcm93OiA0LCBmcmFtZTogMiB9LCAvLyBIYWJpdGF0IHNlbnNvciBjb25zb2xlXG4gICAgICB7IGNvbDogOCwgcm93OiA0LCBmcmFtZTogMSB9LCAvLyBDb2xsZWN0b3IgcG90XG4gICAgXSxcbiAgICBpckVtaXR0ZXJzOiBbXG4gICAgICB7IGNvbDogMiwgcm93OiAwLCBkeDogMCwgZHk6IDEgfSxcbiAgICAgIHsgY29sOiAzLCByb3c6IDAsIGR4OiAwLCBkeTogMSB9LFxuICAgICAgeyBjb2w6IDQsIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgICB7IGNvbDogNSwgcm93OiAwLCBkeDogMCwgZHk6IDEgfSxcbiAgICAgIHsgY29sOiA4LCByb3c6IDAsIGR4OiAwLCBkeTogMSB9LFxuICAgICAgeyBjb2w6IDksIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnTWFzdGVyIFRoZXJtYWwgSGF2ZW4nLFxuICAgIHN1YnRpdGxlOiAnQnJpZGdlIEFyY3RpYyBDb2xkICYgRGVzZXJ0IFN1bicsXG4gICAgYmlvbWU6ICdoYXZlbicsXG4gICAgc2NpZW5jZVRvcGljOiAnQWxsIDMgSGVhdCBUcmFuc2ZlcnMnLFxuICAgIGhpbnQ6ICdTZWFsIHRoZSBpY3kgbGVmdCB3YWxsIHdpdGggQWlyIEdhcCwgdXNlIDEgTWV0YWwgQnJpZGdlIGluIHRoZSBjZW50ZXIgZGl2aWRlciB0byBzaGFyZSB3YXJtdGggZnJvbSB0aGUgU29sYXIgS2lsbiwgYW5kIGluc3VsYXRlIHRoZSByZXN0IG9mIHRoZSBkaXZpZGVyIScsXG4gICAgd2luSW5zaWdodDogJ01hc3RlciB0aGVybWFsIGFyY2hpdGVjdHMgY29tYmluZSBhbGwgdGhyZWU6IEFpciBHYXBzIGJsb2NrIEFyY3RpYyBjb25kdWN0aW9uLCBGb2lsIHRyYXBzIHNvbGFyIHJhZGlhdGlvbiwgYW5kIGEgdHVuZWQgTWV0YWwgQnJpZGdlIHNoYXJlcyBqdXN0IGVub3VnaCB3YXJtdGghJyxcbiAgICBidWRnZXQ6IDIwMCxcbiAgICB0aHJlZVN0YXJCdWRnZXRMZWZ0OiAzNSxcbiAgICB0d29TdGFyQnVkZ2V0TGVmdDogMTUsXG4gICAgaGFzU29sYXJGbGFyZTogdHJ1ZSxcbiAgICBjb2xzOiAxNCxcbiAgICByb3dzOiA3LFxuICAgIGxheW91dDogW1xuICAgICAgJ0NDQ0NDQ0NISEhISEhIJyxcbiAgICAgICdDQyMjIyMuI0dHR0cjSCcsXG4gICAgICAnQy5BQUFBLlFRUVFRLkgnLFxuICAgICAgJ0MuQUFBQS5RUVFRUS5IJyxcbiAgICAgICdDLkFBQUEuUVFRUVEuSCcsXG4gICAgICAnQ0MjIyMjIyMjIyMjI0gnLFxuICAgICAgJ0NDQ0NDQ0NISEhISEhIJyxcbiAgICBdLFxuICAgIHpvbmVzOiBbXG4gICAgICB7IGlkOiAnQScsIGxhYmVsOiAnQXJjdGljIFF1YXJ0ZXJzJywgbWluVGVtcDogMTYsIG1heFRlbXA6IDM2LCBpY29uOiAnY2FiaW4nIH0sXG4gICAgICB7IGlkOiAnQicsIGxhYmVsOiAnU29sYXIgS2lsbicsIG1pblRlbXA6IDEyNSwgbWF4VGVtcDogbnVsbCwgaWNvbjogJ2Nvb2tlcicgfSxcbiAgICBdLFxuICAgIGFwcGxpYW5jZXM6IFtcbiAgICAgIHsgY29sOiAzLCByb3c6IDQsIGZyYW1lOiAyIH0sIC8vIEFyY3RpYyBxdWFydGVycyBtb25pdG9yXG4gICAgICB7IGNvbDogOSwgcm93OiA0LCBmcmFtZTogMSB9LCAvLyBEZXNlcnQga2lsbiBjb29rZXJcbiAgICBdLFxuICAgIGlyRW1pdHRlcnM6IFtcbiAgICAgIHsgY29sOiA4LCByb3c6IDAsIGR4OiAwLCBkeTogMSB9LFxuICAgICAgeyBjb2w6IDksIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgICB7IGNvbDogMTAsIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgICB7IGNvbDogMTEsIHJvdzogMCwgZHg6IDAsIGR5OiAxIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgTWF0ZXJpYWxTcGVjLCBNYXRlcmlhbFR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1BVEVSSUFMUzogUmVjb3JkPE1hdGVyaWFsVHlwZSwgTWF0ZXJpYWxTcGVjPiA9IHtcbiAgTUVUQUw6IHtcbiAgICBpZDogJ01FVEFMJyxcbiAgICBsYWJlbDogJ01ldGFsIEJyaWRnZScsXG4gICAgc2hvcnRUYWc6ICdDb25kdWN0cyBIZWF0JyxcbiAgICBjb3N0OiAxMCxcbiAgICBmcmFtZTogMCxcbiAgICBjb25kdWN0aXZpdHk6IDAuOTIsXG4gICAgY29udmVjdGlvblVwOiAwLFxuICAgIGNvbnZlY3Rpb25TaWRlOiAwLFxuICAgIGlyUmVmbGVjdDogMC4xNSxcbiAgICBpckFic29yYjogMC44NSxcbiAgICBpclRyYW5zbWl0OiAwLFxuICAgIGhvdGtleTogJzEnLFxuICAgIGFjY2VudEhleDogMHhkOTdhMzgsXG4gIH0sXG4gIElOU1VMQVRJT046IHtcbiAgICBpZDogJ0lOU1VMQVRJT04nLFxuICAgIGxhYmVsOiAnQWlyIEdhcCcsXG4gICAgc2hvcnRUYWc6ICdTdG9wcyBDb25kdWN0aW9uJyxcbiAgICBjb3N0OiAxNSxcbiAgICBmcmFtZTogMSxcbiAgICBjb25kdWN0aXZpdHk6IDAuMDE1LFxuICAgIGNvbnZlY3Rpb25VcDogMCxcbiAgICBjb252ZWN0aW9uU2lkZTogMCxcbiAgICBpclJlZmxlY3Q6IDAuMixcbiAgICBpckFic29yYjogMC4xNSxcbiAgICBpclRyYW5zbWl0OiAwLFxuICAgIGhvdGtleTogJzInLFxuICAgIGFjY2VudEhleDogMHhmMmRmYzAsXG4gIH0sXG4gIFZFTlQ6IHtcbiAgICBpZDogJ1ZFTlQnLFxuICAgIGxhYmVsOiAnQ29udi4gVmVudCcsXG4gICAgc2hvcnRUYWc6ICdSaXNpbmcgV2FybSBBaXInLFxuICAgIGNvc3Q6IDEyLFxuICAgIGZyYW1lOiAyLFxuICAgIGNvbmR1Y3Rpdml0eTogMC4xLFxuICAgIGNvbnZlY3Rpb25VcDogMS44NSxcbiAgICBjb252ZWN0aW9uU2lkZTogMC41NSxcbiAgICBpclJlZmxlY3Q6IDAuMTUsXG4gICAgaXJBYnNvcmI6IDAuMjUsXG4gICAgaXJUcmFuc21pdDogMC4zNSxcbiAgICBob3RrZXk6ICczJyxcbiAgICBhY2NlbnRIZXg6IDB4ZDhhODM4LFxuICB9LFxuICBGT0lMOiB7XG4gICAgaWQ6ICdGT0lMJyxcbiAgICBsYWJlbDogJ01pcnJvciBGb2lsJyxcbiAgICBzaG9ydFRhZzogJ1JlZmxlY3RzIElSIFJheXMnLFxuICAgIGNvc3Q6IDIwLFxuICAgIGZyYW1lOiAzLFxuICAgIGNvbmR1Y3Rpdml0eTogMC4xMixcbiAgICBjb252ZWN0aW9uVXA6IDAsXG4gICAgY29udmVjdGlvblNpZGU6IDAsXG4gICAgaXJSZWZsZWN0OiAwLjk1LFxuICAgIGlyQWJzb3JiOiAwLjA1LFxuICAgIGlyVHJhbnNtaXQ6IDAsXG4gICAgaG90a2V5OiAnNCcsXG4gICAgYWNjZW50SGV4OiAweGI4ZDhlOCxcbiAgfSxcbiAgRU1QVFk6IHtcbiAgICBpZDogJ0VNUFRZJyxcbiAgICBsYWJlbDogJ0VyYXNlJyxcbiAgICBzaG9ydFRhZzogJ09wZW4gQWlyIC8gUmVmdW5kJyxcbiAgICBjb3N0OiAwLFxuICAgIGZyYW1lOiAtMSxcbiAgICBjb25kdWN0aXZpdHk6IDAuMzUsXG4gICAgY29udmVjdGlvblVwOiAwLjk1LFxuICAgIGNvbnZlY3Rpb25TaWRlOiAwLjc1LFxuICAgIGlyUmVmbGVjdDogMCxcbiAgICBpckFic29yYjogMC4wOCxcbiAgICBpclRyYW5zbWl0OiAwLjkyLFxuICAgIGhvdGtleTogJzUnLFxuICAgIGFjY2VudEhleDogMHg3YzkzYTgsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVE9PTF9PUkRFUjogTWF0ZXJpYWxUeXBlW10gPSBbXG4gICdNRVRBTCcsXG4gICdJTlNVTEFUSU9OJyxcbiAgJ1ZFTlQnLFxuICAnRk9JTCcsXG4gICdFTVBUWScsXG5dO1xuIiwgImltcG9ydCB7IE1BVEVSSUFMUyB9IGZyb20gJy4vbWF0ZXJpYWxzJztcbmltcG9ydCB7XG4gIENlbGxLaW5kLFxuICBJclJheVNlZ21lbnQsXG4gIExldmVsRGVmLFxuICBNYXRlcmlhbFR5cGUsXG4gIFNpbUNlbGwsXG4gIFpvbmVTdGF0dXMsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBURU1QX0NPTEQgPSAtMjU7XG5jb25zdCBURU1QX0hPVCA9IDQ1O1xuY29uc3QgVEVNUF9IRUFURVIgPSA0NTtcbmNvbnN0IENPTkRfU0NBTEUgPSAxLjY1O1xuY29uc3QgQ09OVl9TQ0FMRSA9IDEuNTU7XG5jb25zdCBCQVNFX0lSX1BPV0VSID0gNjQ7XG5jb25zdCBGTEFSRV9NVUxUSVBMSUVSID0gMi42O1xuXG5leHBvcnQgY2xhc3MgVGhlcm1hbFNpbSB7XG4gIHB1YmxpYyBsZXZlbDogTGV2ZWxEZWY7XG4gIHB1YmxpYyBjZWxsczogU2ltQ2VsbFtdW10gPSBbXTtcbiAgcHVibGljIGlyUmF5czogSXJSYXlTZWdtZW50W10gPSBbXTtcbiAgcHVibGljIGNyZWRpdHNTcGVudDogbnVtYmVyID0gMDtcbiAgcHVibGljIHNpbVRpbWU6IG51bWJlciA9IDA7XG4gIHB1YmxpYyBmbGFyZUFjdGl2ZTogYm9vbGVhbiA9IGZhbHNlO1xuICBwdWJsaWMgZmxhcmVJbnRlbnNpdHk6IG51bWJlciA9IDA7IC8vIDAuLjEgc21vb3RoIGJsZW5kXG4gIHB1YmxpYyB0ZXN0UnVubmluZzogYm9vbGVhbiA9IGZhbHNlO1xuICBwdWJsaWMgdGVzdEVsYXBzZWQ6IG51bWJlciA9IDA7XG4gIHB1YmxpYyB0ZXN0RHVyYXRpb246IG51bWJlciA9IDYuMDtcbiAgcHVibGljIHN0YWJsZUhvbGRUaW1lOiBudW1iZXIgPSAwO1xuICBwdWJsaWMgd29uOiBib29sZWFuID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IobGV2ZWw6IExldmVsRGVmKSB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMucmVzZXQobGV2ZWwpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KGxldmVsPzogTGV2ZWxEZWYpOiB2b2lkIHtcbiAgICBpZiAobGV2ZWwpIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmNlbGxzID0gW107XG4gICAgdGhpcy5pclJheXMgPSBbXTtcbiAgICB0aGlzLmNyZWRpdHNTcGVudCA9IDA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLmZsYXJlQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5mbGFyZUludGVuc2l0eSA9IDA7XG4gICAgdGhpcy50ZXN0UnVubmluZyA9IGZhbHNlO1xuICAgIHRoaXMudGVzdEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3RhYmxlSG9sZFRpbWUgPSAwO1xuICAgIHRoaXMud29uID0gZmFsc2U7XG5cbiAgICBjb25zdCBzdGFydFJvb21UZW1wID1cbiAgICAgIHRoaXMubGV2ZWwuYmlvbWUgPT09ICdhcmN0aWMnXG4gICAgICAgID8gMTJcbiAgICAgICAgOiB0aGlzLmxldmVsLmJpb21lID09PSAnZGVzZXJ0J1xuICAgICAgICA/IDQyXG4gICAgICAgIDogMjA7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMubGV2ZWwucm93czsgcisrKSB7XG4gICAgICBjb25zdCByb3dBcnI6IFNpbUNlbGxbXSA9IFtdO1xuICAgICAgY29uc3QgbGluZSA9IHRoaXMubGV2ZWwubGF5b3V0W3JdIHx8ICcnO1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmxldmVsLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjaCA9IGxpbmVbY10gfHwgJ0MnO1xuICAgICAgICBsZXQga2luZDogQ2VsbEtpbmQgPSAnT1VUU0lERV9DT0xEJztcbiAgICAgICAgbGV0IG1hdGVyaWFsOiBNYXRlcmlhbFR5cGUgPSAnRU1QVFknO1xuICAgICAgICBsZXQgem9uZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgICAgbGV0IGFic29yYmVyID0gZmFsc2U7XG4gICAgICAgIGxldCB0ZW1wID0gc3RhcnRSb29tVGVtcDtcblxuICAgICAgICBzd2l0Y2ggKGNoKSB7XG4gICAgICAgICAgY2FzZSAnQyc6XG4gICAgICAgICAgICBraW5kID0gJ09VVFNJREVfQ09MRCc7XG4gICAgICAgICAgICB0ZW1wID0gVEVNUF9DT0xEO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnSCc6XG4gICAgICAgICAgICBraW5kID0gJ09VVFNJREVfSE9UJztcbiAgICAgICAgICAgIHRlbXAgPSBURU1QX0hPVDtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJyMnOlxuICAgICAgICAgICAga2luZCA9ICdXT09EX0ZSQU1FJztcbiAgICAgICAgICAgIHRlbXAgPSBzdGFydFJvb21UZW1wO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnRyc6XG4gICAgICAgICAgICBraW5kID0gJ0dMQVNTJztcbiAgICAgICAgICAgIHRlbXAgPSBURU1QX0hPVDtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ1MnOlxuICAgICAgICAgICAga2luZCA9ICdIRUFURVInO1xuICAgICAgICAgICAgem9uZUlkID0gJ0EnO1xuICAgICAgICAgICAgdGVtcCA9IFRFTVBfSEVBVEVSO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAnQSc6XG4gICAgICAgICAgICBraW5kID0gJ1JPT00nO1xuICAgICAgICAgICAgem9uZUlkID0gJ0EnO1xuICAgICAgICAgICAgdGVtcCA9IHN0YXJ0Um9vbVRlbXA7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdCJzpcbiAgICAgICAgICAgIGtpbmQgPSAnUk9PTSc7XG4gICAgICAgICAgICB6b25lSWQgPSAnQic7XG4gICAgICAgICAgICB0ZW1wID0gc3RhcnRSb29tVGVtcDtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ0snOlxuICAgICAgICAgICAga2luZCA9ICdST09NJztcbiAgICAgICAgICAgIHpvbmVJZCA9ICdBJztcbiAgICAgICAgICAgIGFic29yYmVyID0gdHJ1ZTtcbiAgICAgICAgICAgIHRlbXAgPSA2NTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ1EnOlxuICAgICAgICAgICAga2luZCA9ICdST09NJztcbiAgICAgICAgICAgIHpvbmVJZCA9ICdCJztcbiAgICAgICAgICAgIGFic29yYmVyID0gdHJ1ZTtcbiAgICAgICAgICAgIHRlbXAgPSA2NTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJy4nOlxuICAgICAgICAgICAga2luZCA9ICdTTE9UJztcbiAgICAgICAgICAgIG1hdGVyaWFsID0gJ0VNUFRZJztcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ20nOlxuICAgICAgICAgICAga2luZCA9ICdTTE9UJztcbiAgICAgICAgICAgIG1hdGVyaWFsID0gJ01FVEFMJztcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGNhc2UgJ2knOlxuICAgICAgICAgICAga2luZCA9ICdTTE9UJztcbiAgICAgICAgICAgIG1hdGVyaWFsID0gJ0lOU1VMQVRJT04nO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgY2FzZSAndic6XG4gICAgICAgICAgICBraW5kID0gJ1NMT1QnO1xuICAgICAgICAgICAgbWF0ZXJpYWwgPSAnVkVOVCc7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICBjYXNlICdmJzpcbiAgICAgICAgICAgIGtpbmQgPSAnU0xPVCc7XG4gICAgICAgICAgICBtYXRlcmlhbCA9ICdGT0lMJztcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgICBraW5kID0gJ09VVFNJREVfQ09MRCc7XG4gICAgICAgICAgICB0ZW1wID0gVEVNUF9DT0xEO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGtpbmQgPT09ICdTTE9UJykge1xuICAgICAgICAgIHRoaXMuY3JlZGl0c1NwZW50ICs9IE1BVEVSSUFMU1ttYXRlcmlhbF0uY29zdDtcbiAgICAgICAgfVxuXG4gICAgICAgIHJvd0Fyci5wdXNoKHtcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgcm93OiByLFxuICAgICAgICAgIGtpbmQsXG4gICAgICAgICAgbWF0ZXJpYWwsXG4gICAgICAgICAgem9uZUlkLFxuICAgICAgICAgIGFic29yYmVyLFxuICAgICAgICAgIHRlbXAsXG4gICAgICAgICAgcHJldlRlbXA6IHRlbXAsXG4gICAgICAgICAgY29uZEZsdXhYOiAwLFxuICAgICAgICAgIGNvbmRGbHV4WTogMCxcbiAgICAgICAgICBjb252Rmx1eFk6IDAsXG4gICAgICAgICAgaXJIaXQ6IDAsXG4gICAgICAgICAgaXJSZWZsZWN0ZWQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2VsbHMucHVzaChyb3dBcnIpO1xuICAgIH1cblxuICAgIC8vIFdhcm0tdXAgYSBsaXR0bGUgc28gaW5pdGlhbCBoZWF0IGxlYWtzIGFyZSBpbW1lZGlhdGVseSB2aXNpYmxlIG9uIGZyYW1lIDFcbiAgICB0aGlzLnN0ZXAoMS41LCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3JlZGl0c0xlZnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5sZXZlbC5idWRnZXQgLSB0aGlzLmNyZWRpdHNTcGVudDtcbiAgfVxuXG4gIHB1YmxpYyBjYW5QbGFjZShjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIG1hdDogTWF0ZXJpYWxUeXBlKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2VsbCA9IHRoaXMuZ2V0Q2VsbChjb2wsIHJvdyk7XG4gICAgaWYgKCFjZWxsIHx8IGNlbGwua2luZCAhPT0gJ1NMT1QnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGNlbGwubWF0ZXJpYWwgPT09IG1hdCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlbHRhID0gTUFURVJJQUxTW21hdF0uY29zdCAtIE1BVEVSSUFMU1tjZWxsLm1hdGVyaWFsXS5jb3N0O1xuICAgIHJldHVybiB0aGlzLmNyZWRpdHNTcGVudCArIGRlbHRhIDw9IHRoaXMubGV2ZWwuYnVkZ2V0O1xuICB9XG5cbiAgcHVibGljIHBsYWNlTWF0ZXJpYWwoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBtYXQ6IE1hdGVyaWFsVHlwZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdldENlbGwoY29sLCByb3cpO1xuICAgIGlmICghY2VsbCB8fCBjZWxsLmtpbmQgIT09ICdTTE9UJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChjZWxsLm1hdGVyaWFsID09PSBtYXQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBkZWx0YSA9IE1BVEVSSUFMU1ttYXRdLmNvc3QgLSBNQVRFUklBTFNbY2VsbC5tYXRlcmlhbF0uY29zdDtcbiAgICBpZiAodGhpcy5jcmVkaXRzU3BlbnQgKyBkZWx0YSA+IHRoaXMubGV2ZWwuYnVkZ2V0KSByZXR1cm4gZmFsc2U7XG5cbiAgICBjZWxsLm1hdGVyaWFsID0gbWF0O1xuICAgIHRoaXMuY3JlZGl0c1NwZW50ICs9IGRlbHRhO1xuICAgIHRoaXMuc3RhYmxlSG9sZFRpbWUgPSAwO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGdldENlbGwoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogU2ltQ2VsbCB8IG51bGwge1xuICAgIGlmIChyb3cgPCAwIHx8IHJvdyA+PSB0aGlzLmxldmVsLnJvd3MgfHwgY29sIDwgMCB8fCBjb2wgPj0gdGhpcy5sZXZlbC5jb2xzKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuY2VsbHNbcm93XVtjb2xdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0VGVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnRlc3RSdW5uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnRlc3RFbGFwc2VkID0gMDtcbiAgICB0aGlzLnN0YWJsZUhvbGRUaW1lID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBzdG9wVGVzdCgpOiB2b2lkIHtcbiAgICB0aGlzLnRlc3RSdW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy50ZXN0RWxhcHNlZCA9IDA7XG4gICAgdGhpcy5mbGFyZUFjdGl2ZSA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHRTZWNvbmRzOiBudW1iZXIsIGFsbG93V2luQ2hlY2s6IGJvb2xlYW4gPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3Qgc3ViU3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoZHRTZWNvbmRzIC8gMC4wNCkpO1xuICAgIGNvbnN0IHN1YkR0ID0gZHRTZWNvbmRzIC8gc3ViU3RlcHM7XG5cbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IHN1YlN0ZXBzOyBzKyspIHtcbiAgICAgIHRoaXMuc2ltVGltZSArPSBzdWJEdDtcbiAgICAgIHRoaXMudXBkYXRlRmxhcmUoc3ViRHQpO1xuICAgICAgdGhpcy5zdWJTdGVwUGh5c2ljcyhzdWJEdCk7XG5cbiAgICAgIGlmIChhbGxvd1dpbkNoZWNrICYmICF0aGlzLndvbikge1xuICAgICAgICBjb25zdCBzdGF0dXNlcyA9IHRoaXMuZ2V0Wm9uZVN0YXR1c2VzKCk7XG4gICAgICAgIGNvbnN0IGFsbE9rID0gc3RhdHVzZXMuZXZlcnkoKHopID0+IHouaW5SYW5nZSk7XG5cbiAgICAgICAgaWYgKHRoaXMudGVzdFJ1bm5pbmcpIHtcbiAgICAgICAgICB0aGlzLnRlc3RFbGFwc2VkICs9IHN1YkR0O1xuICAgICAgICAgIGlmIChhbGxPaykge1xuICAgICAgICAgICAgdGhpcy5zdGFibGVIb2xkVGltZSArPSBzdWJEdDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zdGFibGVIb2xkVGltZSA9IE1hdGgubWF4KDAsIHRoaXMuc3RhYmxlSG9sZFRpbWUgLSBzdWJEdCAqIDAuNSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGlmICh0aGlzLnRlc3RFbGFwc2VkID49IHRoaXMudGVzdER1cmF0aW9uKSB7XG4gICAgICAgICAgICBpZiAoYWxsT2sgJiYgdGhpcy5zdGFibGVIb2xkVGltZSA+PSB0aGlzLnRlc3REdXJhdGlvbiAqIDAuNjUpIHtcbiAgICAgICAgICAgICAgdGhpcy53b24gPSB0cnVlO1xuICAgICAgICAgICAgICB0aGlzLnRlc3RSdW5uaW5nID0gZmFsc2U7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAvLyBLZWVwIHRlc3QgZmluaXNoZWQgd2l0aG91dCB3aW5uaW5nIHNvIHBsYXllciBzZWVzIHdoYXQgZmFpbGVkXG4gICAgICAgICAgICAgIHRoaXMudGVzdFJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgICAgICAgICAgdGhpcy50ZXN0RWxhcHNlZCA9IDA7XG4gICAgICAgICAgICAgIHRoaXMuZmxhcmVBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMubGV2ZWwuaGFzU29sYXJGbGFyZSkge1xuICAgICAgICAgIC8vIE5vbi1mbGFyZSBsZXZlbHMgY2FuIGFsc28gYXV0by1jb21wbGV0ZSBhZnRlciAzLjJzIG9mIHN0ZWFkeSBpbi1yYW5nZSBzdGFiaWxpdHlcbiAgICAgICAgICBpZiAoYWxsT2spIHtcbiAgICAgICAgICAgIHRoaXMuc3RhYmxlSG9sZFRpbWUgKz0gc3ViRHQ7XG4gICAgICAgICAgICBpZiAodGhpcy5zdGFibGVIb2xkVGltZSA+PSAzLjIpIHtcbiAgICAgICAgICAgICAgdGhpcy53b24gPSB0cnVlO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnN0YWJsZUhvbGRUaW1lID0gMDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUZsYXJlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGV2ZWwuaGFzU29sYXJGbGFyZSkge1xuICAgICAgdGhpcy5mbGFyZUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5mbGFyZUludGVuc2l0eSA9IDA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGVzdFJ1bm5pbmcpIHtcbiAgICAgIC8vIER1cmluZyB0ZXN0IG9uIGZsYXJlIGxldmVscywgdHJpZ2dlciBhIGd1YXJhbnRlZWQgU29sYXIgRmxhcmUgZnJvbSB0PTEuNXMgdG8gdD00LjhzXG4gICAgICB0aGlzLmZsYXJlQWN0aXZlID0gdGhpcy50ZXN0RWxhcHNlZCA+PSAxLjUgJiYgdGhpcy50ZXN0RWxhcHNlZCA8PSA0Ljg7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBlcmlvZGljIGFtYmllbnQgc29sYXIgZmxhcmUgZXZlcnkgMTRzIChhY3RpdmUgZm9yIDQuNXMpXG4gICAgICBjb25zdCBwaGFzZSA9IHRoaXMuc2ltVGltZSAlIDE0LjA7XG4gICAgICB0aGlzLmZsYXJlQWN0aXZlID0gcGhhc2UgPj0gNy41ICYmIHBoYXNlIDw9IDEyLjA7XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5mbGFyZUFjdGl2ZSA/IDEgOiAwO1xuICAgIHRoaXMuZmxhcmVJbnRlbnNpdHkgKz0gKHRhcmdldCAtIHRoaXMuZmxhcmVJbnRlbnNpdHkpICogTWF0aC5taW4oMSwgZHQgKiA0LjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDb25kdWN0aXZpdHkoYzogU2ltQ2VsbCk6IG51bWJlciB7XG4gICAgc3dpdGNoIChjLmtpbmQpIHtcbiAgICAgIGNhc2UgJ09VVFNJREVfQ09MRCc6XG4gICAgICBjYXNlICdPVVRTSURFX0hPVCc6XG4gICAgICAgIHJldHVybiAwLjg1O1xuICAgICAgY2FzZSAnV09PRF9GUkFNRSc6XG4gICAgICAgIHJldHVybiAwLjAzMjtcbiAgICAgIGNhc2UgJ0dMQVNTJzpcbiAgICAgICAgcmV0dXJuIDAuMDU1O1xuICAgICAgY2FzZSAnSEVBVEVSJzpcbiAgICAgICAgcmV0dXJuIDAuNTU7XG4gICAgICBjYXNlICdST09NJzpcbiAgICAgICAgcmV0dXJuIDAuMzQ7XG4gICAgICBjYXNlICdTTE9UJzpcbiAgICAgICAgcmV0dXJuIE1BVEVSSUFMU1tjLm1hdGVyaWFsXS5jb25kdWN0aXZpdHk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc0FpclBlcm1lYWJsZShjOiBTaW1DZWxsKTogYm9vbGVhbiB7XG4gICAgaWYgKGMua2luZCA9PT0gJ1JPT00nIHx8IGMua2luZCA9PT0gJ0hFQVRFUicpIHJldHVybiB0cnVlO1xuICAgIGlmIChjLmtpbmQgPT09ICdTTE9UJykge1xuICAgICAgcmV0dXJuIGMubWF0ZXJpYWwgPT09ICdFTVBUWScgfHwgYy5tYXRlcmlhbCA9PT0gJ1ZFTlQnO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGlzRXh0ZXJpb3IoYzogU2ltQ2VsbCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBjLmtpbmQgPT09ICdPVVRTSURFX0NPTEQnIHx8IGMua2luZCA9PT0gJ09VVFNJREVfSE9UJztcbiAgfVxuXG4gIHByaXZhdGUgc3ViU3RlcFBoeXNpY3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJvd3MgPSB0aGlzLmxldmVsLnJvd3M7XG4gICAgY29uc3QgY29scyA9IHRoaXMubGV2ZWwuY29scztcbiAgICBjb25zdCBkZWx0YVQ6IG51bWJlcltdW10gPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiByb3dzIH0sICgpID0+XG4gICAgICBuZXcgQXJyYXkoY29scykuZmlsbCgwKVxuICAgICk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuY2VsbHNbcl1bY107XG4gICAgICAgIGNlbGwucHJldlRlbXAgPSBjZWxsLnRlbXA7XG4gICAgICAgIGNlbGwuY29uZEZsdXhYID0gMDtcbiAgICAgICAgY2VsbC5jb25kRmx1eFkgPSAwO1xuICAgICAgICBjZWxsLmNvbnZGbHV4WSA9IDA7XG4gICAgICAgIGNlbGwuaXJIaXQgPSAwO1xuICAgICAgICBjZWxsLmlyUmVmbGVjdGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMS4gQ29uZHVjdGlvbiAmIENvbnZlY3Rpb24gYmV0d2VlbiBhZGphY2VudCBjZWxsc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5jZWxsc1tyXVtjXTtcblxuICAgICAgICAvLyBSaWdodCBuZWlnaGJvciAoYyArIDEsIHIpXG4gICAgICAgIGlmIChjICsgMSA8IGNvbHMpIHtcbiAgICAgICAgICBjb25zdCBiID0gdGhpcy5jZWxsc1tyXVtjICsgMV07XG4gICAgICAgICAgY29uc3Qga0EgPSB0aGlzLmdldENvbmR1Y3Rpdml0eShhKTtcbiAgICAgICAgICBjb25zdCBrQiA9IHRoaXMuZ2V0Q29uZHVjdGl2aXR5KGIpO1xuICAgICAgICAgIGNvbnN0IGtFZmYgPSAoMiAqIGtBICoga0IpIC8gKGtBICsga0IgKyAxZS02KTtcbiAgICAgICAgICBsZXQgZmx1eCA9IGtFZmYgKiAoYS50ZW1wIC0gYi50ZW1wKSAqIENPTkRfU0NBTEU7XG5cbiAgICAgICAgICAvLyBIb3Jpem9udGFsIGFpciBjaXJjdWxhdGlvbiAvIGV4dGVyaW9yIGRyYWZ0c1xuICAgICAgICAgIGNvbnN0IGFpckEgPSB0aGlzLmlzQWlyUGVybWVhYmxlKGEpO1xuICAgICAgICAgIGNvbnN0IGFpckIgPSB0aGlzLmlzQWlyUGVybWVhYmxlKGIpO1xuICAgICAgICAgIGlmIChhaXJBICYmIGFpckIpIHtcbiAgICAgICAgICAgIGNvbnN0IHNpZGVDb2VmZiA9XG4gICAgICAgICAgICAgIChhLmtpbmQgPT09ICdTTE9UJyAmJiBhLm1hdGVyaWFsID09PSAnVkVOVCcpIHx8XG4gICAgICAgICAgICAgIChiLmtpbmQgPT09ICdTTE9UJyAmJiBiLm1hdGVyaWFsID09PSAnVkVOVCcpXG4gICAgICAgICAgICAgICAgPyAwLjY1XG4gICAgICAgICAgICAgICAgOiAwLjU1O1xuICAgICAgICAgICAgZmx1eCArPSBzaWRlQ29lZmYgKiAoYS50ZW1wIC0gYi50ZW1wKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAgICAgKHRoaXMuaXNFeHRlcmlvcihhKSAmJiBiLmtpbmQgPT09ICdTTE9UJyAmJiAoYi5tYXRlcmlhbCA9PT0gJ0VNUFRZJyB8fCBiLm1hdGVyaWFsID09PSAnVkVOVCcpKSB8fFxuICAgICAgICAgICAgKHRoaXMuaXNFeHRlcmlvcihiKSAmJiBhLmtpbmQgPT09ICdTTE9UJyAmJiAoYS5tYXRlcmlhbCA9PT0gJ0VNUFRZJyB8fCBhLm1hdGVyaWFsID09PSAnVkVOVCcpKVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgLy8gRnJlZXppbmcgb3IgaG90IHdpbmQgYmxvd2luZyBzdHJhaWdodCB0aHJvdWdoIGFuIHVuc2VhbGVkIGhvbGUvdmVudCFcbiAgICAgICAgICAgIGZsdXggKz0gMS40NSAqIChhLnRlbXAgLSBiLnRlbXApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGEuY29uZEZsdXhYID0gZmx1eDtcbiAgICAgICAgICBkZWx0YVRbcl1bY10gLT0gZmx1eCAqIGR0O1xuICAgICAgICAgIGRlbHRhVFtyXVtjICsgMV0gKz0gZmx1eCAqIGR0O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQm90dG9tIG5laWdoYm9yIChjLCByICsgMSlcbiAgICAgICAgaWYgKHIgKyAxIDwgcm93cykge1xuICAgICAgICAgIGNvbnN0IGIgPSB0aGlzLmNlbGxzW3IgKyAxXVtjXTsgLy8gYiBpcyBCRUxPVyBhXG4gICAgICAgICAgY29uc3Qga0EgPSB0aGlzLmdldENvbmR1Y3Rpdml0eShhKTtcbiAgICAgICAgICBjb25zdCBrQiA9IHRoaXMuZ2V0Q29uZHVjdGl2aXR5KGIpO1xuICAgICAgICAgIGNvbnN0IGtFZmYgPSAoMiAqIGtBICoga0IpIC8gKGtBICsga0IgKyAxZS02KTtcbiAgICAgICAgICBjb25zdCBjb25kRmx1eCA9IGtFZmYgKiAoYS50ZW1wIC0gYi50ZW1wKSAqIENPTkRfU0NBTEU7XG5cbiAgICAgICAgICBhLmNvbmRGbHV4WSA9IGNvbmRGbHV4O1xuICAgICAgICAgIGRlbHRhVFtyXVtjXSAtPSBjb25kRmx1eCAqIGR0O1xuICAgICAgICAgIGRlbHRhVFtyICsgMV1bY10gKz0gY29uZEZsdXggKiBkdDtcblxuICAgICAgICAgIC8vIEJ1b3lhbnQgQ29udmVjdGlvbjogd2FybSBhaXIgcmlzZXMgZnJvbSBiIChiZWxvdykgaW50byBhIChhYm92ZSkhXG4gICAgICAgICAgY29uc3QgYWlyQSA9IHRoaXMuaXNBaXJQZXJtZWFibGUoYSk7XG4gICAgICAgICAgY29uc3QgYWlyQiA9IHRoaXMuaXNBaXJQZXJtZWFibGUoYik7XG4gICAgICAgICAgaWYgKGFpckEgJiYgYWlyQikge1xuICAgICAgICAgICAgY29uc3QgaXNWZW50ID1cbiAgICAgICAgICAgICAgKGEua2luZCA9PT0gJ1NMT1QnICYmIGEubWF0ZXJpYWwgPT09ICdWRU5UJykgfHxcbiAgICAgICAgICAgICAgKGIua2luZCA9PT0gJ1NMT1QnICYmIGIubWF0ZXJpYWwgPT09ICdWRU5UJyk7XG4gICAgICAgICAgICBjb25zdCBkaWZmVXAgPSBiLnRlbXAgLSBhLnRlbXA7XG4gICAgICAgICAgICBpZiAoZGlmZlVwID4gMCkge1xuICAgICAgICAgICAgICBjb25zdCB1cENvZWZmID0gaXNWZW50ID8gMi4xIDogMS4wNTtcbiAgICAgICAgICAgICAgY29uc3QgY29udkZsdXggPSB1cENvZWZmICogZGlmZlVwICogQ09OVl9TQ0FMRTtcbiAgICAgICAgICAgICAgYS5jb252Rmx1eFkgKz0gY29udkZsdXg7XG4gICAgICAgICAgICAgIGIuY29udkZsdXhZICs9IGNvbnZGbHV4O1xuICAgICAgICAgICAgICBkZWx0YVRbcl1bY10gKz0gY29udkZsdXggKiBkdDtcbiAgICAgICAgICAgICAgZGVsdGFUW3IgKyAxXVtjXSAtPSBjb252Rmx1eCAqIGR0O1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgLy8gR2VudGxlIG1peGluZyBkb3dud2FyZFxuICAgICAgICAgICAgICBjb25zdCBtaXhGbHV4ID0gKGlzVmVudCA/IDAuMzUgOiAwLjI1KSAqIGRpZmZVcDtcbiAgICAgICAgICAgICAgZGVsdGFUW3JdW2NdICs9IG1peEZsdXggKiBkdDtcbiAgICAgICAgICAgICAgZGVsdGFUW3IgKyAxXVtjXSAtPSBtaXhGbHV4ICogZHQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIGlmIChcbiAgICAgICAgICAgICh0aGlzLmlzRXh0ZXJpb3IoYSkgJiYgYi5raW5kID09PSAnU0xPVCcgJiYgKGIubWF0ZXJpYWwgPT09ICdFTVBUWScgfHwgYi5tYXRlcmlhbCA9PT0gJ1ZFTlQnKSkgfHxcbiAgICAgICAgICAgICh0aGlzLmlzRXh0ZXJpb3IoYikgJiYgYS5raW5kID09PSAnU0xPVCcgJiYgKGEubWF0ZXJpYWwgPT09ICdFTVBUWScgfHwgYS5tYXRlcmlhbCA9PT0gJ1ZFTlQnKSlcbiAgICAgICAgICApIHtcbiAgICAgICAgICAgIGNvbnN0IGRyYWZ0ID0gMS4zNSAqIChhLnRlbXAgLSBiLnRlbXApO1xuICAgICAgICAgICAgZGVsdGFUW3JdW2NdIC09IGRyYWZ0ICogZHQ7XG4gICAgICAgICAgICBkZWx0YVRbciArIDFdW2NdICs9IGRyYWZ0ICogZHQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gSW5mcmFyZWQgUmFkaWF0aW9uIFJheWNhc3RpbmdcbiAgICB0aGlzLmlyUmF5cyA9IFtdO1xuICAgIGNvbnN0IGlyTXVsdCA9IDEgKyB0aGlzLmZsYXJlSW50ZW5zaXR5ICogKEZMQVJFX01VTFRJUExJRVIgLSAxKTtcbiAgICBjb25zdCBiYXNlUmF5RW5lcmd5ID0gQkFTRV9JUl9QT1dFUiAqIGlyTXVsdDtcblxuICAgIGZvciAoY29uc3QgZW1pdHRlciBvZiB0aGlzLmxldmVsLmlyRW1pdHRlcnMpIHtcbiAgICAgIGxldCBjeCA9IGVtaXR0ZXIuY29sO1xuICAgICAgbGV0IGN5ID0gZW1pdHRlci5yb3c7XG4gICAgICBsZXQgZW5lcmd5ID0gYmFzZVJheUVuZXJneTtcbiAgICAgIGxldCBzdGVwcyA9IDA7XG5cbiAgICAgIHdoaWxlIChzdGVwcyA8IDE2ICYmIGVuZXJneSA+IDIpIHtcbiAgICAgICAgY29uc3QgbnggPSBjeCArIGVtaXR0ZXIuZHg7XG4gICAgICAgIGNvbnN0IG55ID0gY3kgKyBlbWl0dGVyLmR5O1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmdldENlbGwobngsIG55KTtcbiAgICAgICAgaWYgKCF0YXJnZXQpIGJyZWFrO1xuXG4gICAgICAgIGlmICh0YXJnZXQua2luZCA9PT0gJ09VVFNJREVfSE9UJyB8fCB0YXJnZXQua2luZCA9PT0gJ09VVFNJREVfQ09MRCcpIHtcbiAgICAgICAgICB0aGlzLmlyUmF5cy5wdXNoKHtcbiAgICAgICAgICAgIHgwOiBjeCxcbiAgICAgICAgICAgIHkwOiBjeSxcbiAgICAgICAgICAgIHgxOiBueCxcbiAgICAgICAgICAgIHkxOiBueSxcbiAgICAgICAgICAgIHJlZmxlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBpbnRlbnNpdHk6IGVuZXJneSAvIEJBU0VfSVJfUE9XRVIsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgY3ggPSBueDtcbiAgICAgICAgICBjeSA9IG55O1xuICAgICAgICAgIHN0ZXBzKys7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGFyZ2V0LmtpbmQgPT09ICdHTEFTUycpIHtcbiAgICAgICAgICB0aGlzLmlyUmF5cy5wdXNoKHtcbiAgICAgICAgICAgIHgwOiBjeCxcbiAgICAgICAgICAgIHkwOiBjeSxcbiAgICAgICAgICAgIHgxOiBueCxcbiAgICAgICAgICAgIHkxOiBueSxcbiAgICAgICAgICAgIHJlZmxlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBpbnRlbnNpdHk6IGVuZXJneSAvIEJBU0VfSVJfUE9XRVIsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgZGVsdGFUW255XVtueF0gKz0gZW5lcmd5ICogMC4wNiAqIGR0O1xuICAgICAgICAgIGVuZXJneSAqPSAwLjkyO1xuICAgICAgICAgIGN4ID0gbng7XG4gICAgICAgICAgY3kgPSBueTtcbiAgICAgICAgICBzdGVwcysrO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRhcmdldC5raW5kID09PSAnUk9PTScpIHtcbiAgICAgICAgICB0aGlzLmlyUmF5cy5wdXNoKHtcbiAgICAgICAgICAgIHgwOiBjeCxcbiAgICAgICAgICAgIHkwOiBjeSxcbiAgICAgICAgICAgIHgxOiBueCxcbiAgICAgICAgICAgIHkxOiBueSxcbiAgICAgICAgICAgIHJlZmxlY3RlZDogZmFsc2UsXG4gICAgICAgICAgICBpbnRlbnNpdHk6IGVuZXJneSAvIEJBU0VfSVJfUE9XRVIsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgY29uc3QgYWJzRnJhYyA9IHRhcmdldC5hYnNvcmJlciA/IDAuNTggOiAwLjQyO1xuICAgICAgICAgIGRlbHRhVFtueV1bbnhdICs9IGVuZXJneSAqIGFic0ZyYWMgKiBkdDtcbiAgICAgICAgICB0YXJnZXQuaXJIaXQgKz0gZW5lcmd5ICogYWJzRnJhYztcbiAgICAgICAgICBlbmVyZ3kgKj0gMSAtIGFic0ZyYWMgKiAwLjY1O1xuICAgICAgICAgIGN4ID0gbng7XG4gICAgICAgICAgY3kgPSBueTtcbiAgICAgICAgICBzdGVwcysrO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRhcmdldC5raW5kID09PSAnU0xPVCcpIHtcbiAgICAgICAgICBjb25zdCBzcGVjID0gTUFURVJJQUxTW3RhcmdldC5tYXRlcmlhbF07XG4gICAgICAgICAgdGhpcy5pclJheXMucHVzaCh7XG4gICAgICAgICAgICB4MDogY3gsXG4gICAgICAgICAgICB5MDogY3ksXG4gICAgICAgICAgICB4MTogbngsXG4gICAgICAgICAgICB5MTogbnksXG4gICAgICAgICAgICByZWZsZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgaW50ZW5zaXR5OiBlbmVyZ3kgLyBCQVNFX0lSX1BPV0VSLFxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgaWYgKHRhcmdldC5tYXRlcmlhbCA9PT0gJ0ZPSUwnKSB7XG4gICAgICAgICAgICAvLyBCb3VuY2UgSVIgYmVhbSByaWdodCBiYWNrIVxuICAgICAgICAgICAgdGFyZ2V0LmlyUmVmbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGRlbHRhVFtueV1bbnhdICs9IGVuZXJneSAqIHNwZWMuaXJBYnNvcmIgKiBkdDtcbiAgICAgICAgICAgIHRoaXMuaXJSYXlzLnB1c2goe1xuICAgICAgICAgICAgICB4MDogbngsXG4gICAgICAgICAgICAgIHkwOiBueSxcbiAgICAgICAgICAgICAgeDE6IGN4LFxuICAgICAgICAgICAgICB5MTogY3ksXG4gICAgICAgICAgICAgIHJlZmxlY3RlZDogdHJ1ZSxcbiAgICAgICAgICAgICAgaW50ZW5zaXR5OiAoZW5lcmd5ICogc3BlYy5pclJlZmxlY3QpIC8gQkFTRV9JUl9QT1dFUixcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgZGVsdGFUW255XVtueF0gKz0gZW5lcmd5ICogc3BlYy5pckFic29yYiAqIGR0O1xuICAgICAgICAgIHRhcmdldC5pckhpdCArPSBlbmVyZ3kgKiBzcGVjLmlyQWJzb3JiO1xuXG4gICAgICAgICAgaWYgKHNwZWMuaXJUcmFuc21pdCA+IDAuMSkge1xuICAgICAgICAgICAgZW5lcmd5ICo9IHNwZWMuaXJUcmFuc21pdDtcbiAgICAgICAgICAgIGN4ID0gbng7XG4gICAgICAgICAgICBjeSA9IG55O1xuICAgICAgICAgICAgc3RlcHMrKztcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdPT0RfRlJBTUUgb3IgSEVBVEVSIHN0b3BzIGJlYW1cbiAgICAgICAgdGhpcy5pclJheXMucHVzaCh7XG4gICAgICAgICAgeDA6IGN4LFxuICAgICAgICAgIHkwOiBjeSxcbiAgICAgICAgICB4MTogbngsXG4gICAgICAgICAgeTE6IG55LFxuICAgICAgICAgIHJlZmxlY3RlZDogZmFsc2UsXG4gICAgICAgICAgaW50ZW5zaXR5OiBlbmVyZ3kgLyBCQVNFX0lSX1BPV0VSLFxuICAgICAgICB9KTtcbiAgICAgICAgZGVsdGFUW255XVtueF0gKz0gZW5lcmd5ICogMC4xNiAqIGR0O1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBBcHBseSB0ZW1wZXJhdHVyZSB1cGRhdGVzLCBoZWF0ZXJzLCBhbmQgcmFkaWF0aXZlIGhlYXQtdHJhcHBpbmcgYm9udXMgZm9yIEZvaWxcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBjb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuY2VsbHNbcl1bY107XG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdPVVRTSURFX0NPTEQnKSB7XG4gICAgICAgICAgY2VsbC50ZW1wID0gVEVNUF9DT0xEO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjZWxsLmtpbmQgPT09ICdPVVRTSURFX0hPVCcpIHtcbiAgICAgICAgICBjZWxsLnRlbXAgPSBURU1QX0hPVDtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIGxldCBuZXh0VCA9IGNlbGwudGVtcCArIGRlbHRhVFtyXVtjXTtcblxuICAgICAgICBpZiAoY2VsbC5raW5kID09PSAnSEVBVEVSJykge1xuICAgICAgICAgIC8vIFN0ZWFkeSBjb3p5IHN0b3ZlIG91dHB1dFxuICAgICAgICAgIG5leHRUICs9IChURU1QX0hFQVRFUiAtIG5leHRUKSAqIE1hdGgubWluKDEsIDUuNSAqIGR0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBhc3NpdmUgcmFkaWF0aXZlIGxvc3Mgb24gdmVyeSBob3Qgc29sYXIgYWJzb3JiZXJzIChyZWR1Y2VkIHN0cm9uZ2x5IGlmIG5laWdoYm9yaW5nIEZvaWwgcmVmbGVjdHMgSVIgYmFjayEpXG4gICAgICAgIGlmIChjZWxsLmFic29yYmVyICYmIG5leHRUID4gNDgpIHtcbiAgICAgICAgICBsZXQgZm9pbE5laWdoYm9ycyA9IDA7XG4gICAgICAgICAgY29uc3QgZGlycyA9IFtcbiAgICAgICAgICAgIFsxLCAwXSxcbiAgICAgICAgICAgIFstMSwgMF0sXG4gICAgICAgICAgICBbMCwgMV0sXG4gICAgICAgICAgICBbMCwgLTFdLFxuICAgICAgICAgIF07XG4gICAgICAgICAgZm9yIChjb25zdCBbZGMsIGRyXSBvZiBkaXJzKSB7XG4gICAgICAgICAgICBjb25zdCBuYiA9IHRoaXMuZ2V0Q2VsbChjICsgZGMsIHIgKyBkcik7XG4gICAgICAgICAgICBpZiAobmIgJiYgbmIua2luZCA9PT0gJ1NMT1QnICYmIG5iLm1hdGVyaWFsID09PSAnRk9JTCcpIHtcbiAgICAgICAgICAgICAgZm9pbE5laWdoYm9ycysrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCB0cmFwRmFjdG9yID0gTWF0aC5tYXgoMC4yOCwgMS4wIC0gZm9pbE5laWdoYm9ycyAqIDAuMzYpO1xuICAgICAgICAgIG5leHRUIC09IChuZXh0VCAtIDQ1KSAqIDAuMTQgKiB0cmFwRmFjdG9yICogZHQ7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBHZW50bGUgYW1iaWVudCBzdGFiaWxpemF0aW9uIGZvciBub3JtYWwgZGVzZXJ0IHNoYWRlZCByb29tcyAocmVwcmVzZW50cyB0aGVybWFsIG1hc3MgLyBzaGFkZSlcbiAgICAgICAgaWYgKHRoaXMubGV2ZWwuYmlvbWUgPT09ICdkZXNlcnQnICYmIGNlbGwua2luZCA9PT0gJ1JPT00nICYmICFjZWxsLmFic29yYmVyKSB7XG4gICAgICAgICAgbmV4dFQgKz0gKDMyIC0gbmV4dFQpICogMC4yMiAqIGR0O1xuICAgICAgICB9XG5cbiAgICAgICAgY2VsbC50ZW1wID0gTWF0aC5tYXgoLTM1LCBNYXRoLm1pbigyMjAsIG5leHRUKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFpvbmVTdGF0dXNlcygpOiBab25lU3RhdHVzW10ge1xuICAgIHJldHVybiB0aGlzLmxldmVsLnpvbmVzLm1hcCgoeikgPT4ge1xuICAgICAgbGV0IHN1bSA9IDA7XG4gICAgICBsZXQgY291bnQgPSAwO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLmxldmVsLnJvd3M7IHIrKykge1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMubGV2ZWwuY29sczsgYysrKSB7XG4gICAgICAgICAgY29uc3QgY2VsbCA9IHRoaXMuY2VsbHNbcl1bY107XG4gICAgICAgICAgaWYgKGNlbGwuem9uZUlkID09PSB6LmlkICYmIGNlbGwua2luZCA9PT0gJ1JPT00nKSB7XG4gICAgICAgICAgICBzdW0gKz0gY2VsbC50ZW1wO1xuICAgICAgICAgICAgY291bnQrKztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IGF2ZyA9IGNvdW50ID4gMCA/IHN1bSAvIGNvdW50IDogMjA7XG4gICAgICBjb25zdCB0b29Db2xkID0gei5taW5UZW1wICE9PSBudWxsICYmIGF2ZyA8IHoubWluVGVtcDtcbiAgICAgIGNvbnN0IHRvb0hvdCA9IHoubWF4VGVtcCAhPT0gbnVsbCAmJiBhdmcgPiB6Lm1heFRlbXA7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpZDogei5pZCxcbiAgICAgICAgbGFiZWw6IHoubGFiZWwsXG4gICAgICAgIGF2Z1RlbXA6IGF2ZyxcbiAgICAgICAgbWluVGVtcDogei5taW5UZW1wLFxuICAgICAgICBtYXhUZW1wOiB6Lm1heFRlbXAsXG4gICAgICAgIGluUmFuZ2U6ICF0b29Db2xkICYmICF0b29Ib3QsXG4gICAgICAgIHRvb0NvbGQsXG4gICAgICAgIHRvb0hvdCxcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZVN0YXJzKCk6IG51bWJlciB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZ2V0Q3JlZGl0c0xlZnQoKTtcbiAgICBpZiAobGVmdCA+PSB0aGlzLmxldmVsLnRocmVlU3RhckJ1ZGdldExlZnQpIHJldHVybiAzO1xuICAgIGlmIChsZWZ0ID49IHRoaXMubGV2ZWwudHdvU3RhckJ1ZGdldExlZnQpIHJldHVybiAyO1xuICAgIHJldHVybiAxO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQW1iaWVudE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBzaWRlOiAnY29sZCcgfCAnaG90JztcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRpbU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXJjaGl0ZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb3RlczogQW1iaWVudE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHN0YXJ0aW5nOiBib29sZWFuID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbGFwc2VkOiBudW1iZXIgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzY3JlZW4nLCAndGl0bGUnKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgfVxuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ2JnX2hhdmVuJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5kaW1PdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBmMWEyOCwgMC4yOClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZnhHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5pbml0TW90ZXModywgaCk7XG5cbiAgICB0aGlzLmFyY2hpdGVjdCA9IHRoaXMuYWRkLmltYWdlKHcgKiAwLjIsIGggKiAwLjY4LCAnYXJjaGl0ZWN0Jykuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYnVpbGRVSSh3LCBoKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHcsIGgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1RpdGxlU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBLZXlib2FyZCBxdWljayBzdGFydFxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5sYXVuY2hMZXZlbCh0aGlzLmdldE5leHRMZXZlbElkKCkpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMubGF1bmNoTGV2ZWwodGhpcy5nZXROZXh0TGV2ZWxJZCgpKSk7XG5cbiAgICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgZ2VzdHVyZSBhbnl3aGVyZVxuICAgIHRoaXMuaW5wdXQub25jZSgncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb25zdCBhdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpbycpIGFzIEF1ZGlvTWFuYWdlciB8IHVuZGVmaW5lZDtcbiAgICAgIGF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldE5leHRMZXZlbElkKCk6IG51bWJlciB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkO1xuICAgIGlmICghc2F2ZSkgcmV0dXJuIDE7XG4gICAgZm9yIChjb25zdCBsdmwgb2YgTEVWRUxTKSB7XG4gICAgICBpZiAoIXNhdmUuc3RhcnNCeUxldmVsW2x2bC5pZF0pIHJldHVybiBsdmwuaWQ7XG4gICAgfVxuICAgIHJldHVybiAxO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0TW90ZXModzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1vdGVzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBzaWRlID0gaSA8IDI0ID8gJ2NvbGQnIDogJ2hvdCc7XG4gICAgICB0aGlzLm1vdGVzLnB1c2goe1xuICAgICAgICB4OiBzaWRlID09PSAnY29sZCcgPyBNYXRoLnJhbmRvbSgpICogKHcgKiAwLjUpIDogdyAqIDAuNSArIE1hdGgucmFuZG9tKCkgKiAodyAqIDAuNSksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiBoLFxuICAgICAgICB2eDogc2lkZSA9PT0gJ2NvbGQnID8gLTEyICsgTWF0aC5yYW5kb20oKSAqIDI0IDogLTggKyBNYXRoLnJhbmRvbSgpICogMTYsXG4gICAgICAgIHZ5OiBzaWRlID09PSAnY29sZCcgPyAxOCArIE1hdGgucmFuZG9tKCkgKiAyNiA6IC0oMTYgKyBNYXRoLnJhbmRvbSgpICogMjQpLFxuICAgICAgICByOiBzaWRlID09PSAnY29sZCcgPyAyICsgTWF0aC5yYW5kb20oKSAqIDIuNSA6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICBzaWRlLFxuICAgICAgICBhbHBoYTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVJKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51aUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuXG4gICAgLy8gV2FybSBibHVlcHJpbnQgdGl0bGUgcGxhcXVlXG4gICAgY29uc3QgcGxhcXVlVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDQ2MCA6IDYyMCk7XG4gICAgY29uc3QgcGxhcXVlSCA9IGNvbXBhY3QgPyAxMDQgOiAxNDg7XG4gICAgY29uc3QgcGxhcXVlWSA9IGNvbXBhY3QgPyBoICogMC4yNCA6IGggKiAwLjI1O1xuXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC5ncmFwaGljcygpXG4gICAgICAuZmlsbFN0eWxlKDB4MGIxNDFmLCAwLjU1KVxuICAgICAgLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBsYXF1ZVcgLyAyICsgNCwgcGxhcXVlWSAtIHBsYXF1ZUggLyAyICsgNiwgcGxhcXVlVywgcGxhcXVlSCwgMTgpO1xuICAgIGNvbnN0IHBsYXF1ZSA9IHRoaXMuYWRkXG4gICAgICAuZ3JhcGhpY3MoKVxuICAgICAgLmZpbGxTdHlsZSgweDFiMmIzZCwgMC45MilcbiAgICAgIC5maWxsUm91bmRlZFJlY3QoY3ggLSBwbGFxdWVXIC8gMiwgcGxhcXVlWSAtIHBsYXF1ZUggLyAyLCBwbGFxdWVXLCBwbGFxdWVILCAxOClcbiAgICAgIC5saW5lU3R5bGUoMywgMHhlOGI0NWEsIDEpXG4gICAgICAuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwbGFxdWVXIC8gMiwgcGxhcXVlWSAtIHBsYXF1ZUggLyAyLCBwbGFxdWVXLCBwbGFxdWVILCAxOCk7XG5cbiAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHBsYXF1ZVkgLSAoY29tcGFjdCA/IDE0IDogMjIpLCAnVGhlcm1hbCBIYXZlbiBCdWlsZGVyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzJweCcgOiAnNDhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTVhOCcsXG4gICAgICAgIHN0cm9rZTogJyMyYzE5MGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgcGxhcXVlWSArIChjb21wYWN0ID8gMjIgOiAzMCksICdDb25kdWN0aW9uICBcdTIwMjIgIENvbnZlY3Rpb24gIFx1MjAyMiAgUmFkaWF0aW9uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjOWVlMGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChbc2hhZG93LCBwbGFxdWUsIHRpdGxlVGV4dCwgc3ViVGV4dF0pO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCAvIFBsYXkgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjAwIDogMjUwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNTAgOiA2NDtcbiAgICBjb25zdCBidG5ZID0gY29tcGFjdCA/IGggKiAwLjU0IDogaCAqIDAuNTQ7XG5cbiAgICBjb25zdCBidG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKDB4MWQxMTA2LCAwLjU1KTtcbiAgICAgIGJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiArIDQsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICAgIGJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IDB4ZjdhMjNiIDogMHhlNTg2MjQsIDEpO1xuICAgICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgICBidG5CZy5saW5lU3R5bGUoMywgMHhmZmYwYzIsIDEpO1xuICAgICAgYnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVJUIEJVSUxESU5HJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmRmNScsXG4gICAgICAgIHN0cm9rZTogJyM1YTJiMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYnRuQ29udGFpbmVyLmFkZChbYnRuQmcsIGJ0bkxhYmVsXSk7XG4gICAgYnRuQ29udGFpbmVyLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgYnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3QnRuKHRydWUpO1xuICAgICAgYnRuQ29udGFpbmVyLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIGJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXdCdG4oZmFsc2UpO1xuICAgICAgYnRuQ29udGFpbmVyLnNldFNjYWxlKDEuMCk7XG4gICAgfSk7XG4gICAgYnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMubGF1bmNoTGV2ZWwodGhpcy5nZXROZXh0TGV2ZWxJZCgpKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlDb250YWluZXIuYWRkKGJ0bkNvbnRhaW5lcik7XG5cbiAgICAvLyBDb21wYWN0IDUtTGV2ZWwgU2VsZWN0b3IgU3RyaXBcbiAgICBjb25zdCBzYXZlID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgY2FyZFcgPSBjb21wYWN0ID8gNzggOiAxMjY7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gNTYgOiA3NDtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDE0O1xuICAgIGNvbnN0IHRvdGFsVyA9IExFVkVMUy5sZW5ndGggKiBjYXJkVyArIChMRVZFTFMubGVuZ3RoIC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSB0b3RhbFcgLyAyICsgY2FyZFcgLyAyO1xuICAgIGNvbnN0IHN0cmlwWSA9IGNvbXBhY3QgPyBoICogMC44MCA6IGggKiAwLjc4O1xuICAgIGNvbnN0IHNob3J0VG9waWNzID0gWydDb25kdWN0aW9uJywgJ0NvbnZlY3Rpb24nLCAnUmFkaWF0aW9uJywgJ1NvbGFyIEZsYXJlJywgJ0FsbCAzIE1vZGVzJ107XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGx4ID0gc3RhcnRYICsgaWR4ICogKGNhcmRXICsgZ2FwKTtcbiAgICAgIGNvbnN0IHN0YXJzID0gc2F2ZT8uc3RhcnNCeUxldmVsW2x2bC5pZF0gPz8gMDtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIobHgsIHN0cmlwWSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBib3JkZXJDb2wgPVxuICAgICAgICBsdmwuYmlvbWUgPT09ICdhcmN0aWMnXG4gICAgICAgICAgPyAweDc2YzdmMFxuICAgICAgICAgIDogbHZsLmJpb21lID09PSAnZGVzZXJ0J1xuICAgICAgICAgID8gMHhmMGE2NDhcbiAgICAgICAgICA6IDB4OWNlMjlhO1xuXG4gICAgICBjb25zdCBkcmF3Q2FyZCA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgICBiZy5jbGVhcigpO1xuICAgICAgICBiZy5maWxsU3R5bGUoaG92ZXIgPyAweDI2M2M1NCA6IDB4MTgyNjM2LCAwLjkyKTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTIpO1xuICAgICAgICBiZy5saW5lU3R5bGUoMiwgaG92ZXIgPyAweGZmZTQ5YyA6IGJvcmRlckNvbCwgMSk7XG4gICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTIpO1xuICAgICAgfTtcbiAgICAgIGRyYXdDYXJkKGZhbHNlKTtcblxuICAgICAgY29uc3QgbnVtVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IC0xMyA6IC0xOCwgYEx2ICR7bHZsLmlkfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHRhZ1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIGNvbXBhY3QgPyAzIDogMiwgc2hvcnRUb3BpY3NbaWR4XSB8fCBsdmwuc2NpZW5jZVRvcGljLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNiOWQ4ZWUnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG4gICAgICBjb25zdCBzdGFyVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDE4IDogMjIsIHN0YXJTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBzdGFycyA+IDAgPyAnI2ZmZDI0ZCcgOiAnIzUzNmM4NCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY2FyZC5hZGQoW2JnLCBudW1UeHQsIHRhZ1R4dCwgc3RhclR4dF0pO1xuICAgICAgY2FyZC5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjYXJkLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNhcmQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBkcmF3Q2FyZCh0cnVlKTtcbiAgICAgICAgY2FyZC5zZXRTY2FsZSgxLjA1KTtcbiAgICAgIH0pO1xuICAgICAgY2FyZC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgZHJhd0NhcmQoZmFsc2UpO1xuICAgICAgICBjYXJkLnNldFNjYWxlKDEuMCk7XG4gICAgICB9KTtcbiAgICAgIGNhcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmxhdW5jaExldmVsKGx2bC5pZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy51aUNvbnRhaW5lci5hZGQoY2FyZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuYmcud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmcuaGVpZ2h0O1xuICAgIGNvbnN0IGNvdmVyID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShjb3Zlcik7XG4gICAgdGhpcy5kaW1PdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgYXJjaFNjYWxlID0gTWF0aC5taW4oMC42OCwgKGggKiAoY29tcGFjdCA/IDAuNDIgOiAwLjQ4KSkgLyA1MTIpO1xuICAgIHRoaXMuYXJjaGl0ZWN0XG4gICAgICAuc2V0UG9zaXRpb24odyAqIChjb21wYWN0ID8gMC4xMiA6IDAuMTYpLCBoICogKGNvbXBhY3QgPyAwLjk0IDogMC45MikpXG4gICAgICAuc2V0U2NhbGUoYXJjaFNjYWxlKVxuICAgICAgLnNldFZpc2libGUodyA+PSA2MDApO1xuXG4gICAgdGhpcy5idWlsZFVJKHcsIGgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hMZXZlbChsZXZlbElkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5yZWdpc3RyeS5nZXQoJ2F1ZGlvJykgYXMgQXVkaW9NYW5hZ2VyIHwgdW5kZWZpbmVkO1xuICAgIGF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSWQgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIEdlbnRsZSBhcmNoaXRlY3QgYnJlYXRoaW5nIGJvYlxuICAgIGlmICh0aGlzLmFyY2hpdGVjdCkge1xuICAgICAgdGhpcy5hcmNoaXRlY3Quc2V0QW5nbGUoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS44KSAqIDEuNCk7XG4gICAgfVxuXG4gICAgdGhpcy5meEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgaWYgKG0uc2lkZSA9PT0gJ2NvbGQnKSB7XG4gICAgICAgIGlmIChtLnkgPiBoICsgMTApIHtcbiAgICAgICAgICBtLnkgPSAtMTA7XG4gICAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKSAqICh3ICogMC41KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAobS54IDwgMCkgbS54ID0gdyAqIDAuNTtcbiAgICAgICAgaWYgKG0ueCA+IHcgKiAwLjUpIG0ueCA9IDA7XG4gICAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsU3R5bGUoMHhkY2Y0ZmYsIG0uYWxwaGEpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbENpcmNsZShtLngsIG0ueSwgbS5yKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChtLnkgPCAtMTApIHtcbiAgICAgICAgICBtLnkgPSBoICsgMTA7XG4gICAgICAgICAgbS54ID0gdyAqIDAuNSArIE1hdGgucmFuZG9tKCkgKiAodyAqIDAuNSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmYzk2NiwgbS5hbHBoYSAqIDAuODUpO1xuICAgICAgICB0aGlzLmZ4R3JhcGhpY3MuZmlsbENpcmNsZShtLngsIG0ueSwgbS5yKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDR1osTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEI7QUFBQSxJQUNBLE1BQXFDO0FBQUEsSUFDckMsUUFBaUI7QUFBQSxJQUNqQixXQUFvQjtBQUFBLElBRTVCLFlBQVksT0FBc0MsY0FBdUI7QUFDdkUsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNLE9BQU87QUFBQSxJQUNwQjtBQUFBLElBRU8sb0JBQTBCO0FBQy9CLFVBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsYUFBSyxXQUFXO0FBQ2hCLFlBQUssS0FBSyxNQUE0QyxTQUFTLFVBQVUsYUFBYTtBQUNwRixVQUFDLEtBQUssTUFBNEMsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsVUFBQyxDQUFDO0FBQUEsUUFDbkY7QUFBQSxNQUNGO0FBQ0EsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFVBQUksQ0FBQyxLQUFLLFNBQVU7QUFDcEIsVUFBSSxDQUFDLEtBQUssTUFBTSxJQUFJLFVBQVUsR0FBRztBQUMvQixZQUFJLEtBQUssTUFBTSxLQUFLLE1BQU0sTUFBTSxPQUFPLFVBQVUsR0FBRztBQUNsRCxlQUFLLE1BQU0sS0FBSyxNQUFNLElBQUksWUFBWSxFQUFFLE1BQU0sTUFBTSxRQUFRLEtBQUssQ0FBQztBQUNsRSxlQUFLLElBQUksS0FBSztBQUFBLFFBQ2hCO0FBQUEsTUFDRixPQUFPO0FBQ0wsY0FBTSxXQUFXLEtBQUssTUFBTSxJQUFJLFVBQVU7QUFDMUMsWUFBSSxZQUFZLENBQUMsU0FBUyxXQUFXO0FBQ25DLG1CQUFTLEtBQUssRUFBRSxNQUFNLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxRQUM1QztBQUNBLGFBQUssTUFBTTtBQUFBLE1BQ2I7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxTQUFTLEdBQWtCO0FBQ2hDLFdBQUssUUFBUTtBQUNiLFdBQUssTUFBTSxPQUFPO0FBQUEsSUFDcEI7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFdBQUssU0FBUyxDQUFDLEtBQUssS0FBSztBQUN6QixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFTyxVQUFVLEtBQXlCO0FBQ3hDLFlBQU0sU0FBdUM7QUFBQSxRQUMzQyxPQUFPO0FBQUEsUUFDUCxZQUFZO0FBQUEsUUFDWixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsUUFDTixPQUFPO0FBQUEsTUFDVDtBQUNBLFdBQUssUUFBUSxPQUFPLEdBQUcsR0FBRyxNQUFNLE9BQU8sS0FBSyxPQUFPLElBQUksSUFBSTtBQUFBLElBQzdEO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLFFBQVEsYUFBYSxNQUFNLE9BQU8sS0FBSyxPQUFPLElBQUksSUFBSTtBQUFBLElBQzdEO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLFFBQVEsYUFBYSxNQUFNLENBQUc7QUFBQSxJQUNyQztBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxRQUFRLFdBQVcsS0FBSyxDQUFHO0FBQUEsSUFDbEM7QUFBQSxJQUVRLFFBQVEsS0FBYSxRQUFnQixNQUFvQjtBQUMvRCxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxVQUFJLENBQUMsS0FBSyxNQUFNLEtBQUssTUFBTSxNQUFNLE9BQU8sR0FBRyxFQUFHO0FBQzlDLFdBQUssTUFBTSxLQUFLLEtBQUssRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ3ZDO0FBQUEsRUFDRjs7O0FDakZBLE1BQU0sY0FBYztBQUViLE1BQU0sZUFBeUI7QUFBQSxJQUNwQyxlQUFlO0FBQUEsSUFDZixlQUFlO0FBQUE7QUFBQSxJQUNmLGNBQWMsQ0FBQztBQUFBLElBQ2YsT0FBTztBQUFBLEVBQ1Q7QUFFQSxNQUFNLGNBQWMsb0JBQUksSUFBcUI7QUFFN0MsV0FBUyxlQUF5QjtBQUNoQyxXQUFPO0FBQUEsTUFDTCxlQUFlLGFBQWE7QUFBQSxNQUM1QixlQUFlLGFBQWE7QUFBQSxNQUM1QixjQUFjLEVBQUUsR0FBRyxhQUFhLGFBQWE7QUFBQSxNQUM3QyxPQUFPLGFBQWE7QUFBQSxJQUN0QjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLFlBQVksS0FBd0I7QUFDM0MsUUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFRLFNBQVUsUUFBTyxhQUFhO0FBQ3pELFVBQU0sTUFBTTtBQUNaLFVBQU0sUUFBZ0MsQ0FBQztBQUN2QyxRQUFJLElBQUksZ0JBQWdCLE9BQU8sSUFBSSxpQkFBaUIsVUFBVTtBQUM1RCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUFJLFlBQVksR0FBRztBQUNyRCxjQUFNLEtBQUssT0FBTyxDQUFDO0FBQ25CLFlBQUksT0FBTyxTQUFTLEVBQUUsS0FBSyxPQUFPLFNBQVMsQ0FBQyxHQUFHO0FBQzdDLGdCQUFNLEVBQUUsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sQ0FBVyxDQUFDLENBQUM7QUFBQSxRQUM5RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLE1BQ0wsZUFBZTtBQUFBLE1BQ2YsZUFBZSxPQUFPLFNBQVMsSUFBSSxhQUFhLElBQzVDLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxJQUFJLGFBQXVCLENBQUMsQ0FBQyxJQUNoRSxhQUFhO0FBQUEsTUFDakIsY0FBYztBQUFBLE1BQ2QsT0FBTyxRQUFRLElBQUksS0FBSztBQUFBLElBQzFCO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixlQUFrQztBQUN0RCxVQUFNLFVBQVUsT0FBTyxZQUFZO0FBQ25DLFFBQUksU0FBUztBQUNYLFVBQUk7QUFDRixjQUFNLFVBQVUsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLE1BQU0sUUFBUSxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQ25GLGNBQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxDQUFDLFFBQVEsSUFBSSxhQUFhLElBQUksR0FBRyxPQUFPLENBQUM7QUFDeEUsZUFBTyxZQUFZLEdBQUc7QUFBQSxNQUN4QixRQUFRO0FBQ04sZUFBTyxhQUFhO0FBQUEsTUFDdEI7QUFBQSxJQUNGO0FBQ0EsUUFBSTtBQUNGLFlBQU0sU0FBUyxPQUFPLGFBQWEsUUFBUSxXQUFXO0FBQ3RELFVBQUksT0FBUSxRQUFPLFlBQVksS0FBSyxNQUFNLE1BQU0sQ0FBQztBQUFBLElBQ25ELFFBQVE7QUFDTixVQUFJLFlBQVksSUFBSSxXQUFXLEdBQUc7QUFDaEMsZUFBTyxZQUFZLFlBQVksSUFBSSxXQUFXLENBQUM7QUFBQSxNQUNqRDtBQUFBLElBQ0Y7QUFDQSxXQUFPLGFBQWE7QUFBQSxFQUN0QjtBQUVPLFdBQVMsYUFBYSxNQUFzQjtBQUNqRCxVQUFNLFFBQVEsWUFBWSxJQUFJO0FBQzlCLGdCQUFZLElBQUksYUFBYSxLQUFLO0FBQ2xDLFVBQU0sVUFBVSxPQUFPLFlBQVk7QUFDbkMsUUFBSSxTQUFTO0FBQ1gsY0FBUSxJQUFJLGFBQWEsS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFBLE1BQUMsQ0FBQztBQUM5QztBQUFBLElBQ0Y7QUFDQSxRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsYUFBYSxLQUFLLFVBQVUsS0FBSyxDQUFDO0FBQUEsSUFDaEUsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRU8sV0FBUyxpQkFBaUIsU0FBcUM7QUFDcEUsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVMsWUFBWTtBQUN2QixhQUFPLFFBQVEsV0FBVyxPQUFPLEVBQUUsQ0FBQyxXQUFXLEdBQUcsUUFBUSxFQUFFLElBQUksRUFBRSxZQUFZLEtBQU0sQ0FBQztBQUFBLElBQ3ZGO0FBQ0EsV0FBTyxNQUFNO0FBQUEsSUFBQztBQUFBLEVBQ2hCOzs7QUZsRk8sTUFBTSxZQUFOLGNBQXdCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQzFDLGNBQWM7QUFDWixZQUFNLFdBQVc7QUFBQSxJQUNuQjtBQUFBLElBRU8sVUFBZ0I7QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBRXJCLFdBQUssUUFBUSxLQUFLLG1CQUFtQixTQUFTO0FBRTlDLFdBQUssSUFDRixLQUFLLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSx5QkFBeUI7QUFBQSxRQUNoRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLE9BQVEsRUFBRSxVQUFVLEdBQUc7QUFDcEYsWUFBTSxlQUFlLEdBQUcsUUFBUTtBQUNoQyxZQUFNLFVBQVUsS0FBSyxJQUNsQixVQUFVLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxRQUFRLEVBQ2xELFVBQVUsR0FBRyxHQUFHO0FBRW5CLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxRQUFnQjtBQUN4QyxnQkFBUSxRQUFRLEtBQUssSUFBSSxHQUFHLE1BQU0sR0FBRztBQUFBLE1BQ3ZDLENBQUM7QUFHRCxXQUFLLEtBQUssTUFBTSxhQUFhLGtDQUFrQztBQUMvRCxXQUFLLEtBQUssTUFBTSxhQUFhLGtDQUFrQztBQUMvRCxXQUFLLEtBQUssTUFBTSxZQUFZLGlDQUFpQztBQUc3RCxXQUFLLEtBQUssTUFBTSxhQUFhLDhCQUE4QjtBQUMzRCxXQUFLLEtBQUssWUFBWSxhQUFhLDBDQUEwQztBQUFBLFFBQzNFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFDRCxXQUFLLEtBQUssWUFBWSxjQUFjLDJDQUEyQztBQUFBLFFBQzdFLFlBQVk7QUFBQSxRQUNaLGFBQWE7QUFBQSxNQUNmLENBQUM7QUFHRCxXQUFLLEtBQUssTUFBTSxZQUFZLGlDQUFpQztBQUM3RCxXQUFLLEtBQUssTUFBTSxhQUFhLDhCQUE4QjtBQUMzRCxXQUFLLEtBQUssTUFBTSxZQUFZLDZCQUE2QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxZQUFZLDZCQUE2QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxZQUFZLDZCQUE2QjtBQUN6RCxXQUFLLEtBQUssTUFBTSxhQUFhLHdCQUF3QjtBQUNyRCxXQUFLLEtBQUssTUFBTSxhQUFhLDJCQUEyQjtBQUN4RCxXQUFLLEtBQUssTUFBTSxhQUFhLCtCQUErQjtBQUM1RCxXQUFLLEtBQUssTUFBTSxXQUFXLDRCQUE0QjtBQUFBLElBQ3pEO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFlBQU0sY0FBd0I7QUFBQSxRQUM1QixHQUFHO0FBQUEsUUFDSCxjQUFjLENBQUM7QUFBQSxNQUNqQjtBQUNBLFlBQU0sUUFBUSxJQUFJLGFBQWEsS0FBSyxPQUFPLFlBQVksS0FBSztBQUM1RCxXQUFLLFNBQVMsSUFBSSxTQUFTLEtBQUs7QUFDaEMsV0FBSyxTQUFTLElBQUksWUFBWSxXQUFXO0FBQ3pDLFdBQUssU0FBUyxJQUFJLFVBQVUsT0FBTztBQUduQyxtQkFBYSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzlCLGFBQUssU0FBUyxJQUFJLFlBQVksTUFBTTtBQUNwQyxjQUFNLFNBQVMsT0FBTyxLQUFLO0FBQUEsTUFDN0IsQ0FBQztBQUVELFdBQUssTUFBTSxNQUFNLFlBQVk7QUFBQSxJQUMvQjtBQUFBLEVBQ0Y7OztBR2hGQSxNQUFBQyxpQkFBbUI7OztBQ0VaLE1BQU0sU0FBcUI7QUFBQSxJQUNoQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IscUJBQXFCO0FBQUEsTUFDckIsbUJBQW1CO0FBQUEsTUFDbkIsZUFBZTtBQUFBLE1BQ2YsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ047QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLElBQUksS0FBSyxPQUFPLGdCQUFnQixTQUFTLElBQUksU0FBUyxJQUFJLE1BQU0sUUFBUTtBQUFBLE1BQzVFO0FBQUEsTUFDQSxZQUFZO0FBQUEsUUFDVixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsT0FBTyxFQUFFO0FBQUE7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsWUFBWSxDQUFDO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLHFCQUFxQjtBQUFBLE1BQ3JCLG1CQUFtQjtBQUFBLE1BQ25CLGVBQWU7QUFBQSxNQUNmLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxRQUNOO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxJQUFJLEtBQUssT0FBTyxlQUFlLFNBQVMsSUFBSSxTQUFTLElBQUksTUFBTSxRQUFRO0FBQUEsUUFDekUsRUFBRSxJQUFJLEtBQUssT0FBTyxjQUFjLFNBQVMsSUFBSSxTQUFTLElBQUksTUFBTSxRQUFRO0FBQUEsTUFDMUU7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLFFBQzNCLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZLENBQUM7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IscUJBQXFCO0FBQUEsTUFDckIsbUJBQW1CO0FBQUEsTUFDbkIsZUFBZTtBQUFBLE1BQ2YsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ047QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLElBQUksS0FBSyxPQUFPLGdCQUFnQixTQUFTLEtBQUssU0FBUyxNQUFNLE1BQU0sU0FBUztBQUFBLFFBQzlFLEVBQUUsSUFBSSxLQUFLLE9BQU8sY0FBYyxTQUFTLE1BQU0sU0FBUyxJQUFJLE1BQU0sU0FBUztBQUFBLE1BQzdFO0FBQUEsTUFDQSxZQUFZO0FBQUEsUUFDVixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsT0FBTyxFQUFFO0FBQUE7QUFBQSxRQUMzQixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsT0FBTyxFQUFFO0FBQUE7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsWUFBWTtBQUFBLFFBQ1YsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUMvQixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQy9CLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDL0IsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUMvQixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQy9CLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDL0IsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixxQkFBcUI7QUFBQSxNQUNyQixtQkFBbUI7QUFBQSxNQUNuQixlQUFlO0FBQUEsTUFDZixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLEVBQUUsSUFBSSxLQUFLLE9BQU8sZUFBZSxTQUFTLE1BQU0sU0FBUyxJQUFJLE1BQU0sU0FBUztBQUFBLFFBQzVFLEVBQUUsSUFBSSxLQUFLLE9BQU8sbUJBQW1CLFNBQVMsS0FBSyxTQUFTLE1BQU0sTUFBTSxTQUFTO0FBQUEsTUFDbkY7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLFFBQzNCLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZO0FBQUEsUUFDVixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQy9CLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDL0IsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUMvQixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQy9CLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDL0IsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixxQkFBcUI7QUFBQSxNQUNyQixtQkFBbUI7QUFBQSxNQUNuQixlQUFlO0FBQUEsTUFDZixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsUUFDTjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMLEVBQUUsSUFBSSxLQUFLLE9BQU8sbUJBQW1CLFNBQVMsSUFBSSxTQUFTLElBQUksTUFBTSxRQUFRO0FBQUEsUUFDN0UsRUFBRSxJQUFJLEtBQUssT0FBTyxjQUFjLFNBQVMsS0FBSyxTQUFTLE1BQU0sTUFBTSxTQUFTO0FBQUEsTUFDOUU7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLFFBQzNCLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEVBQUU7QUFBQTtBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZO0FBQUEsUUFDVixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLFFBQy9CLEVBQUUsS0FBSyxHQUFHLEtBQUssR0FBRyxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsUUFDL0IsRUFBRSxLQUFLLElBQUksS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJLEVBQUU7QUFBQSxRQUNoQyxFQUFFLEtBQUssSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLE1BQ2xDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ3hMTyxNQUFNLFlBQWdEO0FBQUEsSUFDM0QsT0FBTztBQUFBLE1BQ0wsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLFlBQVk7QUFBQSxNQUNWLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxNQUFNO0FBQUEsTUFDSixJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxnQkFBZ0I7QUFBQSxNQUNoQixXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0EsTUFBTTtBQUFBLE1BQ0osSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsZ0JBQWdCO0FBQUEsTUFDaEIsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLGNBQWM7QUFBQSxNQUNkLGNBQWM7QUFBQSxNQUNkLGdCQUFnQjtBQUFBLE1BQ2hCLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxJQUNiO0FBQUEsRUFDRjtBQUVPLE1BQU0sYUFBNkI7QUFBQSxJQUN4QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxFQUNGOzs7QUM1RUEsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sV0FBVztBQUNqQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sYUFBYTtBQUNuQixNQUFNLGdCQUFnQjtBQUN0QixNQUFNLG1CQUFtQjtBQUVsQixNQUFNLGFBQU4sTUFBaUI7QUFBQSxJQUNmO0FBQUEsSUFDQSxRQUFxQixDQUFDO0FBQUEsSUFDdEIsU0FBeUIsQ0FBQztBQUFBLElBQzFCLGVBQXVCO0FBQUEsSUFDdkIsVUFBa0I7QUFBQSxJQUNsQixjQUF1QjtBQUFBLElBQ3ZCLGlCQUF5QjtBQUFBO0FBQUEsSUFDekIsY0FBdUI7QUFBQSxJQUN2QixjQUFzQjtBQUFBLElBQ3RCLGVBQXVCO0FBQUEsSUFDdkIsaUJBQXlCO0FBQUEsSUFDekIsTUFBZTtBQUFBLElBRXRCLFlBQVksT0FBaUI7QUFDM0IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNLEtBQUs7QUFBQSxJQUNsQjtBQUFBLElBRU8sTUFBTSxPQUF3QjtBQUNuQyxVQUFJLE1BQU8sTUFBSyxRQUFRO0FBQ3hCLFdBQUssUUFBUSxDQUFDO0FBQ2QsV0FBSyxTQUFTLENBQUM7QUFDZixXQUFLLGVBQWU7QUFDcEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxNQUFNO0FBRVgsWUFBTSxnQkFDSixLQUFLLE1BQU0sVUFBVSxXQUNqQixLQUNBLEtBQUssTUFBTSxVQUFVLFdBQ3JCLEtBQ0E7QUFFTixlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxNQUFNLEtBQUs7QUFDeEMsY0FBTSxTQUFvQixDQUFDO0FBQzNCLGNBQU0sT0FBTyxLQUFLLE1BQU0sT0FBTyxDQUFDLEtBQUs7QUFDckMsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxNQUFNLE1BQU0sS0FBSztBQUN4QyxnQkFBTSxLQUFLLEtBQUssQ0FBQyxLQUFLO0FBQ3RCLGNBQUksT0FBaUI7QUFDckIsY0FBSSxXQUF5QjtBQUM3QixjQUFJLFNBQXdCO0FBQzVCLGNBQUksV0FBVztBQUNmLGNBQUksT0FBTztBQUVYLGtCQUFRLElBQUk7QUFBQSxZQUNWLEtBQUs7QUFDSCxxQkFBTztBQUNQLHFCQUFPO0FBQ1A7QUFBQSxZQUNGLEtBQUs7QUFDSCxxQkFBTztBQUNQLHFCQUFPO0FBQ1A7QUFBQSxZQUNGLEtBQUs7QUFDSCxxQkFBTztBQUNQLHFCQUFPO0FBQ1A7QUFBQSxZQUNGLEtBQUs7QUFDSCxxQkFBTztBQUNQLHFCQUFPO0FBQ1A7QUFBQSxZQUNGLEtBQUs7QUFDSCxxQkFBTztBQUNQLHVCQUFTO0FBQ1QscUJBQU87QUFDUDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AsdUJBQVM7QUFDVCxxQkFBTztBQUNQO0FBQUEsWUFDRixLQUFLO0FBQ0gscUJBQU87QUFDUCx1QkFBUztBQUNULHFCQUFPO0FBQ1A7QUFBQSxZQUNGLEtBQUs7QUFDSCxxQkFBTztBQUNQLHVCQUFTO0FBQ1QseUJBQVc7QUFDWCxxQkFBTztBQUNQO0FBQUEsWUFDRixLQUFLO0FBQ0gscUJBQU87QUFDUCx1QkFBUztBQUNULHlCQUFXO0FBQ1gscUJBQU87QUFDUDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AseUJBQVc7QUFDWDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AseUJBQVc7QUFDWDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AseUJBQVc7QUFDWDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AseUJBQVc7QUFDWDtBQUFBLFlBQ0YsS0FBSztBQUNILHFCQUFPO0FBQ1AseUJBQVc7QUFDWDtBQUFBLFlBQ0Y7QUFDRSxxQkFBTztBQUNQLHFCQUFPO0FBQUEsVUFDWDtBQUVBLGNBQUksU0FBUyxRQUFRO0FBQ25CLGlCQUFLLGdCQUFnQixVQUFVLFFBQVEsRUFBRTtBQUFBLFVBQzNDO0FBRUEsaUJBQU8sS0FBSztBQUFBLFlBQ1YsS0FBSztBQUFBLFlBQ0wsS0FBSztBQUFBLFlBQ0w7QUFBQSxZQUNBO0FBQUEsWUFDQTtBQUFBLFlBQ0E7QUFBQSxZQUNBO0FBQUEsWUFDQSxVQUFVO0FBQUEsWUFDVixXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxXQUFXO0FBQUEsWUFDWCxPQUFPO0FBQUEsWUFDUCxhQUFhO0FBQUEsVUFDZixDQUFDO0FBQUEsUUFDSDtBQUNBLGFBQUssTUFBTSxLQUFLLE1BQU07QUFBQSxNQUN4QjtBQUdBLFdBQUssS0FBSyxLQUFLLEtBQUs7QUFBQSxJQUN0QjtBQUFBLElBRU8saUJBQXlCO0FBQzlCLGFBQU8sS0FBSyxNQUFNLFNBQVMsS0FBSztBQUFBLElBQ2xDO0FBQUEsSUFFTyxTQUFTLEtBQWEsS0FBYSxLQUE0QjtBQUNwRSxZQUFNLE9BQU8sS0FBSyxRQUFRLEtBQUssR0FBRztBQUNsQyxVQUFJLENBQUMsUUFBUSxLQUFLLFNBQVMsT0FBUSxRQUFPO0FBQzFDLFVBQUksS0FBSyxhQUFhLElBQUssUUFBTztBQUNsQyxZQUFNLFFBQVEsVUFBVSxHQUFHLEVBQUUsT0FBTyxVQUFVLEtBQUssUUFBUSxFQUFFO0FBQzdELGFBQU8sS0FBSyxlQUFlLFNBQVMsS0FBSyxNQUFNO0FBQUEsSUFDakQ7QUFBQSxJQUVPLGNBQWMsS0FBYSxLQUFhLEtBQTRCO0FBQ3pFLFlBQU0sT0FBTyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQ2xDLFVBQUksQ0FBQyxRQUFRLEtBQUssU0FBUyxPQUFRLFFBQU87QUFDMUMsVUFBSSxLQUFLLGFBQWEsSUFBSyxRQUFPO0FBQ2xDLFlBQU0sUUFBUSxVQUFVLEdBQUcsRUFBRSxPQUFPLFVBQVUsS0FBSyxRQUFRLEVBQUU7QUFDN0QsVUFBSSxLQUFLLGVBQWUsUUFBUSxLQUFLLE1BQU0sT0FBUSxRQUFPO0FBRTFELFdBQUssV0FBVztBQUNoQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGlCQUFpQjtBQUN0QixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sUUFBUSxLQUFhLEtBQTZCO0FBQ3ZELFVBQUksTUFBTSxLQUFLLE9BQU8sS0FBSyxNQUFNLFFBQVEsTUFBTSxLQUFLLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDMUUsZUFBTztBQUFBLE1BQ1Q7QUFDQSxhQUFPLEtBQUssTUFBTSxHQUFHLEVBQUUsR0FBRztBQUFBLElBQzVCO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVPLFdBQWlCO0FBQ3RCLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLEtBQUssV0FBbUIsZ0JBQXlCLE1BQVk7QUFDbEUsWUFBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxZQUFZLElBQUksQ0FBQztBQUN4RCxZQUFNLFFBQVEsWUFBWTtBQUUxQixlQUFTLElBQUksR0FBRyxJQUFJLFVBQVUsS0FBSztBQUNqQyxhQUFLLFdBQVc7QUFDaEIsYUFBSyxZQUFZLEtBQUs7QUFDdEIsYUFBSyxlQUFlLEtBQUs7QUFFekIsWUFBSSxpQkFBaUIsQ0FBQyxLQUFLLEtBQUs7QUFDOUIsZ0JBQU0sV0FBVyxLQUFLLGdCQUFnQjtBQUN0QyxnQkFBTSxRQUFRLFNBQVMsTUFBTSxDQUFDLE1BQU0sRUFBRSxPQUFPO0FBRTdDLGNBQUksS0FBSyxhQUFhO0FBQ3BCLGlCQUFLLGVBQWU7QUFDcEIsZ0JBQUksT0FBTztBQUNULG1CQUFLLGtCQUFrQjtBQUFBLFlBQ3pCLE9BQU87QUFDTCxtQkFBSyxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxpQkFBaUIsUUFBUSxHQUFHO0FBQUEsWUFDckU7QUFDQSxnQkFBSSxLQUFLLGVBQWUsS0FBSyxjQUFjO0FBQ3pDLGtCQUFJLFNBQVMsS0FBSyxrQkFBa0IsS0FBSyxlQUFlLE1BQU07QUFDNUQscUJBQUssTUFBTTtBQUNYLHFCQUFLLGNBQWM7QUFBQSxjQUNyQixPQUFPO0FBRUwscUJBQUssY0FBYztBQUNuQixxQkFBSyxjQUFjO0FBQ25CLHFCQUFLLGNBQWM7QUFBQSxjQUNyQjtBQUFBLFlBQ0Y7QUFBQSxVQUNGLFdBQVcsQ0FBQyxLQUFLLE1BQU0sZUFBZTtBQUVwQyxnQkFBSSxPQUFPO0FBQ1QsbUJBQUssa0JBQWtCO0FBQ3ZCLGtCQUFJLEtBQUssa0JBQWtCLEtBQUs7QUFDOUIscUJBQUssTUFBTTtBQUFBLGNBQ2I7QUFBQSxZQUNGLE9BQU87QUFDTCxtQkFBSyxpQkFBaUI7QUFBQSxZQUN4QjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsVUFBSSxDQUFDLEtBQUssTUFBTSxlQUFlO0FBQzdCLGFBQUssY0FBYztBQUNuQixhQUFLLGlCQUFpQjtBQUN0QjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssYUFBYTtBQUVwQixhQUFLLGNBQWMsS0FBSyxlQUFlLE9BQU8sS0FBSyxlQUFlO0FBQUEsTUFDcEUsT0FBTztBQUVMLGNBQU0sUUFBUSxLQUFLLFVBQVU7QUFDN0IsYUFBSyxjQUFjLFNBQVMsT0FBTyxTQUFTO0FBQUEsTUFDOUM7QUFFQSxZQUFNLFNBQVMsS0FBSyxjQUFjLElBQUk7QUFDdEMsV0FBSyxtQkFBbUIsU0FBUyxLQUFLLGtCQUFrQixLQUFLLElBQUksR0FBRyxLQUFLLEdBQUc7QUFBQSxJQUM5RTtBQUFBLElBRVEsZ0JBQWdCLEdBQW9CO0FBQzFDLGNBQVEsRUFBRSxNQUFNO0FBQUEsUUFDZCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQ0gsaUJBQU87QUFBQSxRQUNULEtBQUs7QUFDSCxpQkFBTztBQUFBLFFBQ1QsS0FBSztBQUNILGlCQUFPO0FBQUEsUUFDVCxLQUFLO0FBQ0gsaUJBQU87QUFBQSxRQUNULEtBQUs7QUFDSCxpQkFBTztBQUFBLFFBQ1QsS0FBSztBQUNILGlCQUFPLFVBQVUsRUFBRSxRQUFRLEVBQUU7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQWUsR0FBcUI7QUFDMUMsVUFBSSxFQUFFLFNBQVMsVUFBVSxFQUFFLFNBQVMsU0FBVSxRQUFPO0FBQ3JELFVBQUksRUFBRSxTQUFTLFFBQVE7QUFDckIsZUFBTyxFQUFFLGFBQWEsV0FBVyxFQUFFLGFBQWE7QUFBQSxNQUNsRDtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxXQUFXLEdBQXFCO0FBQ3RDLGFBQU8sRUFBRSxTQUFTLGtCQUFrQixFQUFFLFNBQVM7QUFBQSxJQUNqRDtBQUFBLElBRVEsZUFBZSxJQUFrQjtBQUN2QyxZQUFNLE9BQU8sS0FBSyxNQUFNO0FBQ3hCLFlBQU0sT0FBTyxLQUFLLE1BQU07QUFDeEIsWUFBTSxTQUFxQixNQUFNO0FBQUEsUUFBSyxFQUFFLFFBQVEsS0FBSztBQUFBLFFBQUcsTUFDdEQsSUFBSSxNQUFNLElBQUksRUFBRSxLQUFLLENBQUM7QUFBQSxNQUN4QjtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLO0FBQzdCLGlCQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixnQkFBTSxPQUFPLEtBQUssTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUM1QixlQUFLLFdBQVcsS0FBSztBQUNyQixlQUFLLFlBQVk7QUFDakIsZUFBSyxZQUFZO0FBQ2pCLGVBQUssWUFBWTtBQUNqQixlQUFLLFFBQVE7QUFDYixlQUFLLGNBQWM7QUFBQSxRQUNyQjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsZ0JBQU0sSUFBSSxLQUFLLE1BQU0sQ0FBQyxFQUFFLENBQUM7QUFHekIsY0FBSSxJQUFJLElBQUksTUFBTTtBQUNoQixrQkFBTSxJQUFJLEtBQUssTUFBTSxDQUFDLEVBQUUsSUFBSSxDQUFDO0FBQzdCLGtCQUFNLEtBQUssS0FBSyxnQkFBZ0IsQ0FBQztBQUNqQyxrQkFBTSxLQUFLLEtBQUssZ0JBQWdCLENBQUM7QUFDakMsa0JBQU0sT0FBUSxJQUFJLEtBQUssTUFBTyxLQUFLLEtBQUs7QUFDeEMsZ0JBQUksT0FBTyxRQUFRLEVBQUUsT0FBTyxFQUFFLFFBQVE7QUFHdEMsa0JBQU0sT0FBTyxLQUFLLGVBQWUsQ0FBQztBQUNsQyxrQkFBTSxPQUFPLEtBQUssZUFBZSxDQUFDO0FBQ2xDLGdCQUFJLFFBQVEsTUFBTTtBQUNoQixvQkFBTSxZQUNILEVBQUUsU0FBUyxVQUFVLEVBQUUsYUFBYSxVQUNwQyxFQUFFLFNBQVMsVUFBVSxFQUFFLGFBQWEsU0FDakMsT0FDQTtBQUNOLHNCQUFRLGFBQWEsRUFBRSxPQUFPLEVBQUU7QUFBQSxZQUNsQyxXQUNHLEtBQUssV0FBVyxDQUFDLEtBQUssRUFBRSxTQUFTLFdBQVcsRUFBRSxhQUFhLFdBQVcsRUFBRSxhQUFhLFdBQ3JGLEtBQUssV0FBVyxDQUFDLEtBQUssRUFBRSxTQUFTLFdBQVcsRUFBRSxhQUFhLFdBQVcsRUFBRSxhQUFhLFNBQ3RGO0FBRUEsc0JBQVEsUUFBUSxFQUFFLE9BQU8sRUFBRTtBQUFBLFlBQzdCO0FBRUEsY0FBRSxZQUFZO0FBQ2QsbUJBQU8sQ0FBQyxFQUFFLENBQUMsS0FBSyxPQUFPO0FBQ3ZCLG1CQUFPLENBQUMsRUFBRSxJQUFJLENBQUMsS0FBSyxPQUFPO0FBQUEsVUFDN0I7QUFHQSxjQUFJLElBQUksSUFBSSxNQUFNO0FBQ2hCLGtCQUFNLElBQUksS0FBSyxNQUFNLElBQUksQ0FBQyxFQUFFLENBQUM7QUFDN0Isa0JBQU0sS0FBSyxLQUFLLGdCQUFnQixDQUFDO0FBQ2pDLGtCQUFNLEtBQUssS0FBSyxnQkFBZ0IsQ0FBQztBQUNqQyxrQkFBTSxPQUFRLElBQUksS0FBSyxNQUFPLEtBQUssS0FBSztBQUN4QyxrQkFBTSxXQUFXLFFBQVEsRUFBRSxPQUFPLEVBQUUsUUFBUTtBQUU1QyxjQUFFLFlBQVk7QUFDZCxtQkFBTyxDQUFDLEVBQUUsQ0FBQyxLQUFLLFdBQVc7QUFDM0IsbUJBQU8sSUFBSSxDQUFDLEVBQUUsQ0FBQyxLQUFLLFdBQVc7QUFHL0Isa0JBQU0sT0FBTyxLQUFLLGVBQWUsQ0FBQztBQUNsQyxrQkFBTSxPQUFPLEtBQUssZUFBZSxDQUFDO0FBQ2xDLGdCQUFJLFFBQVEsTUFBTTtBQUNoQixvQkFBTSxTQUNILEVBQUUsU0FBUyxVQUFVLEVBQUUsYUFBYSxVQUNwQyxFQUFFLFNBQVMsVUFBVSxFQUFFLGFBQWE7QUFDdkMsb0JBQU0sU0FBUyxFQUFFLE9BQU8sRUFBRTtBQUMxQixrQkFBSSxTQUFTLEdBQUc7QUFDZCxzQkFBTSxVQUFVLFNBQVMsTUFBTTtBQUMvQixzQkFBTSxXQUFXLFVBQVUsU0FBUztBQUNwQyxrQkFBRSxhQUFhO0FBQ2Ysa0JBQUUsYUFBYTtBQUNmLHVCQUFPLENBQUMsRUFBRSxDQUFDLEtBQUssV0FBVztBQUMzQix1QkFBTyxJQUFJLENBQUMsRUFBRSxDQUFDLEtBQUssV0FBVztBQUFBLGNBQ2pDLE9BQU87QUFFTCxzQkFBTSxXQUFXLFNBQVMsT0FBTyxRQUFRO0FBQ3pDLHVCQUFPLENBQUMsRUFBRSxDQUFDLEtBQUssVUFBVTtBQUMxQix1QkFBTyxJQUFJLENBQUMsRUFBRSxDQUFDLEtBQUssVUFBVTtBQUFBLGNBQ2hDO0FBQUEsWUFDRixXQUNHLEtBQUssV0FBVyxDQUFDLEtBQUssRUFBRSxTQUFTLFdBQVcsRUFBRSxhQUFhLFdBQVcsRUFBRSxhQUFhLFdBQ3JGLEtBQUssV0FBVyxDQUFDLEtBQUssRUFBRSxTQUFTLFdBQVcsRUFBRSxhQUFhLFdBQVcsRUFBRSxhQUFhLFNBQ3RGO0FBQ0Esb0JBQU0sUUFBUSxRQUFRLEVBQUUsT0FBTyxFQUFFO0FBQ2pDLHFCQUFPLENBQUMsRUFBRSxDQUFDLEtBQUssUUFBUTtBQUN4QixxQkFBTyxJQUFJLENBQUMsRUFBRSxDQUFDLEtBQUssUUFBUTtBQUFBLFlBQzlCO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsV0FBSyxTQUFTLENBQUM7QUFDZixZQUFNLFNBQVMsSUFBSSxLQUFLLGtCQUFrQixtQkFBbUI7QUFDN0QsWUFBTSxnQkFBZ0IsZ0JBQWdCO0FBRXRDLGlCQUFXLFdBQVcsS0FBSyxNQUFNLFlBQVk7QUFDM0MsWUFBSSxLQUFLLFFBQVE7QUFDakIsWUFBSSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFTO0FBQ2IsWUFBSSxRQUFRO0FBRVosZUFBTyxRQUFRLE1BQU0sU0FBUyxHQUFHO0FBQy9CLGdCQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGdCQUFNLEtBQUssS0FBSyxRQUFRO0FBQ3hCLGdCQUFNLFNBQVMsS0FBSyxRQUFRLElBQUksRUFBRTtBQUNsQyxjQUFJLENBQUMsT0FBUTtBQUViLGNBQUksT0FBTyxTQUFTLGlCQUFpQixPQUFPLFNBQVMsZ0JBQWdCO0FBQ25FLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osV0FBVztBQUFBLGNBQ1gsV0FBVyxTQUFTO0FBQUEsWUFDdEIsQ0FBQztBQUNELGlCQUFLO0FBQ0wsaUJBQUs7QUFDTDtBQUNBO0FBQUEsVUFDRjtBQUVBLGNBQUksT0FBTyxTQUFTLFNBQVM7QUFDM0IsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixXQUFXO0FBQUEsY0FDWCxXQUFXLFNBQVM7QUFBQSxZQUN0QixDQUFDO0FBQ0QsbUJBQU8sRUFBRSxFQUFFLEVBQUUsS0FBSyxTQUFTLE9BQU87QUFDbEMsc0JBQVU7QUFDVixpQkFBSztBQUNMLGlCQUFLO0FBQ0w7QUFDQTtBQUFBLFVBQ0Y7QUFFQSxjQUFJLE9BQU8sU0FBUyxRQUFRO0FBQzFCLGlCQUFLLE9BQU8sS0FBSztBQUFBLGNBQ2YsSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osSUFBSTtBQUFBLGNBQ0osV0FBVztBQUFBLGNBQ1gsV0FBVyxTQUFTO0FBQUEsWUFDdEIsQ0FBQztBQUNELGtCQUFNLFVBQVUsT0FBTyxXQUFXLE9BQU87QUFDekMsbUJBQU8sRUFBRSxFQUFFLEVBQUUsS0FBSyxTQUFTLFVBQVU7QUFDckMsbUJBQU8sU0FBUyxTQUFTO0FBQ3pCLHNCQUFVLElBQUksVUFBVTtBQUN4QixpQkFBSztBQUNMLGlCQUFLO0FBQ0w7QUFDQTtBQUFBLFVBQ0Y7QUFFQSxjQUFJLE9BQU8sU0FBUyxRQUFRO0FBQzFCLGtCQUFNLE9BQU8sVUFBVSxPQUFPLFFBQVE7QUFDdEMsaUJBQUssT0FBTyxLQUFLO0FBQUEsY0FDZixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixJQUFJO0FBQUEsY0FDSixXQUFXO0FBQUEsY0FDWCxXQUFXLFNBQVM7QUFBQSxZQUN0QixDQUFDO0FBRUQsZ0JBQUksT0FBTyxhQUFhLFFBQVE7QUFFOUIscUJBQU8sY0FBYztBQUNyQixxQkFBTyxFQUFFLEVBQUUsRUFBRSxLQUFLLFNBQVMsS0FBSyxXQUFXO0FBQzNDLG1CQUFLLE9BQU8sS0FBSztBQUFBLGdCQUNmLElBQUk7QUFBQSxnQkFDSixJQUFJO0FBQUEsZ0JBQ0osSUFBSTtBQUFBLGdCQUNKLElBQUk7QUFBQSxnQkFDSixXQUFXO0FBQUEsZ0JBQ1gsV0FBWSxTQUFTLEtBQUssWUFBYTtBQUFBLGNBQ3pDLENBQUM7QUFDRDtBQUFBLFlBQ0Y7QUFFQSxtQkFBTyxFQUFFLEVBQUUsRUFBRSxLQUFLLFNBQVMsS0FBSyxXQUFXO0FBQzNDLG1CQUFPLFNBQVMsU0FBUyxLQUFLO0FBRTlCLGdCQUFJLEtBQUssYUFBYSxLQUFLO0FBQ3pCLHdCQUFVLEtBQUs7QUFDZixtQkFBSztBQUNMLG1CQUFLO0FBQ0w7QUFDQTtBQUFBLFlBQ0Y7QUFDQTtBQUFBLFVBQ0Y7QUFHQSxlQUFLLE9BQU8sS0FBSztBQUFBLFlBQ2YsSUFBSTtBQUFBLFlBQ0osSUFBSTtBQUFBLFlBQ0osSUFBSTtBQUFBLFlBQ0osSUFBSTtBQUFBLFlBQ0osV0FBVztBQUFBLFlBQ1gsV0FBVyxTQUFTO0FBQUEsVUFDdEIsQ0FBQztBQUNELGlCQUFPLEVBQUUsRUFBRSxFQUFFLEtBQUssU0FBUyxPQUFPO0FBQ2xDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sS0FBSztBQUM3QixpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUs7QUFDN0IsZ0JBQU0sT0FBTyxLQUFLLE1BQU0sQ0FBQyxFQUFFLENBQUM7QUFDNUIsY0FBSSxLQUFLLFNBQVMsZ0JBQWdCO0FBQ2hDLGlCQUFLLE9BQU87QUFDWjtBQUFBLFVBQ0Y7QUFDQSxjQUFJLEtBQUssU0FBUyxlQUFlO0FBQy9CLGlCQUFLLE9BQU87QUFDWjtBQUFBLFVBQ0Y7QUFFQSxjQUFJLFFBQVEsS0FBSyxPQUFPLE9BQU8sQ0FBQyxFQUFFLENBQUM7QUFFbkMsY0FBSSxLQUFLLFNBQVMsVUFBVTtBQUUxQixzQkFBVSxjQUFjLFNBQVMsS0FBSyxJQUFJLEdBQUcsTUFBTSxFQUFFO0FBQUEsVUFDdkQ7QUFHQSxjQUFJLEtBQUssWUFBWSxRQUFRLElBQUk7QUFDL0IsZ0JBQUksZ0JBQWdCO0FBQ3BCLGtCQUFNLE9BQU87QUFBQSxjQUNYLENBQUMsR0FBRyxDQUFDO0FBQUEsY0FDTCxDQUFDLElBQUksQ0FBQztBQUFBLGNBQ04sQ0FBQyxHQUFHLENBQUM7QUFBQSxjQUNMLENBQUMsR0FBRyxFQUFFO0FBQUEsWUFDUjtBQUNBLHVCQUFXLENBQUMsSUFBSSxFQUFFLEtBQUssTUFBTTtBQUMzQixvQkFBTSxLQUFLLEtBQUssUUFBUSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ3RDLGtCQUFJLE1BQU0sR0FBRyxTQUFTLFVBQVUsR0FBRyxhQUFhLFFBQVE7QUFDdEQ7QUFBQSxjQUNGO0FBQUEsWUFDRjtBQUNBLGtCQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sSUFBTSxnQkFBZ0IsSUFBSTtBQUM1RCxzQkFBVSxRQUFRLE1BQU0sT0FBTyxhQUFhO0FBQUEsVUFDOUM7QUFHQSxjQUFJLEtBQUssTUFBTSxVQUFVLFlBQVksS0FBSyxTQUFTLFVBQVUsQ0FBQyxLQUFLLFVBQVU7QUFDM0Usc0JBQVUsS0FBSyxTQUFTLE9BQU87QUFBQSxVQUNqQztBQUVBLGVBQUssT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxRQUNoRDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxrQkFBZ0M7QUFDckMsYUFBTyxLQUFLLE1BQU0sTUFBTSxJQUFJLENBQUMsTUFBTTtBQUNqQyxZQUFJLE1BQU07QUFDVixZQUFJLFFBQVE7QUFDWixpQkFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sTUFBTSxLQUFLO0FBQ3hDLG1CQUFTLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxNQUFNLEtBQUs7QUFDeEMsa0JBQU0sT0FBTyxLQUFLLE1BQU0sQ0FBQyxFQUFFLENBQUM7QUFDNUIsZ0JBQUksS0FBSyxXQUFXLEVBQUUsTUFBTSxLQUFLLFNBQVMsUUFBUTtBQUNoRCxxQkFBTyxLQUFLO0FBQ1o7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLE1BQU0sUUFBUSxJQUFJLE1BQU0sUUFBUTtBQUN0QyxjQUFNLFVBQVUsRUFBRSxZQUFZLFFBQVEsTUFBTSxFQUFFO0FBQzlDLGNBQU0sU0FBUyxFQUFFLFlBQVksUUFBUSxNQUFNLEVBQUU7QUFDN0MsZUFBTztBQUFBLFVBQ0wsSUFBSSxFQUFFO0FBQUEsVUFDTixPQUFPLEVBQUU7QUFBQSxVQUNULFNBQVM7QUFBQSxVQUNULFNBQVMsRUFBRTtBQUFBLFVBQ1gsU0FBUyxFQUFFO0FBQUEsVUFDWCxTQUFTLENBQUMsV0FBVyxDQUFDO0FBQUEsVUFDdEI7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGVBQXVCO0FBQzVCLFlBQU0sT0FBTyxLQUFLLGVBQWU7QUFDakMsVUFBSSxRQUFRLEtBQUssTUFBTSxvQkFBcUIsUUFBTztBQUNuRCxVQUFJLFFBQVEsS0FBSyxNQUFNLGtCQUFtQixRQUFPO0FBQ2pELGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjs7O0FIcGtCTyxNQUFNLFlBQU4sY0FBd0IsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEMsYUFBcUI7QUFBQSxJQUNyQjtBQUFBLElBQ0EsZUFBNkI7QUFBQSxJQUM3QixXQUFtQjtBQUFBLElBQ25CLFNBQWtCO0FBQUEsSUFDbEIsV0FBb0I7QUFBQSxJQUNwQixlQUF3QjtBQUFBLElBQ3hCLGlCQUEwQjtBQUFBLElBQzFCLFVBQWtCO0FBQUE7QUFBQSxJQUdsQixRQUFnQjtBQUFBLElBQ2hCLFFBQWdCO0FBQUEsSUFDaEIsV0FBbUI7QUFBQSxJQUNuQixZQUFpRDtBQUFBLElBQ2pELGFBQXNCO0FBQUEsSUFDdEIsWUFBK0I7QUFBQSxJQUMvQixpQkFBeUI7QUFBQTtBQUFBLElBR3pCO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGtCQUF5RCxDQUFDO0FBQUEsSUFDMUQsbUJBQStDLENBQUM7QUFBQSxJQUNoRDtBQUFBLElBQ0E7QUFBQSxJQUNBLGlCQUF1RCxDQUFDO0FBQUEsSUFDeEQsaUJBQTRDLENBQUM7QUFBQSxJQUM3QztBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsY0FBc0I7QUFBQSxJQUN0QixlQU1GLENBQUM7QUFBQSxJQUNDLGNBQTRDLG9CQUFJLElBQUk7QUFBQTtBQUFBLElBR3BELFlBQTRCLENBQUM7QUFBQSxJQUM3QixnQkFBd0I7QUFBQTtBQUFBLElBR3hCLFdBQWdEO0FBQUEsSUFDaEQsaUJBQXlCO0FBQUEsSUFDekIsZ0JBQTJCLENBQUM7QUFBQTtBQUFBLElBRzVCLGdCQUE4RDtBQUFBLElBQzlELGdCQUFxQztBQUFBLElBRTdDLGNBQWM7QUFDWixZQUFNLFdBQVc7QUFBQSxJQUNuQjtBQUFBLElBRU8sS0FBSyxNQUFtQztBQUM3QyxZQUFNLFFBQVEsTUFBTSxXQUFXO0FBQy9CLFlBQU0sTUFBTSxPQUFPLFVBQVUsQ0FBQyxNQUFNLEVBQUUsT0FBTyxLQUFLO0FBQ2xELFdBQUssYUFBYSxPQUFPLElBQUksTUFBTTtBQUNuQyxXQUFLLGVBQWUsS0FBSyxlQUFlLElBQUksU0FBUztBQUNyRCxXQUFLLFdBQVc7QUFDaEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxXQUFXLEtBQUssZUFBZTtBQUNwQyxXQUFLLGVBQWU7QUFDcEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxZQUFZO0FBQ2pCLFdBQUssYUFBYTtBQUNsQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGtCQUFrQixDQUFDO0FBQ3hCLFdBQUssbUJBQW1CLENBQUM7QUFDekIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssY0FBYyxvQkFBSSxJQUFJO0FBQUEsSUFDN0I7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxTQUFTLElBQUksVUFBVSxTQUFTO0FBQ3JDLFlBQU0sUUFBUSxPQUFPLEtBQUssVUFBVTtBQUNwQyxXQUFLLE1BQU0sSUFBSSxXQUFXLEtBQUs7QUFHL0IsWUFBTSxRQUNKLE1BQU0sVUFBVSxXQUNaLGNBQ0EsTUFBTSxVQUFVLFdBQ2hCLGNBQ0E7QUFDTixXQUFLLFVBQVUsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLEtBQUssRUFBRSxVQUFVLEdBQUc7QUFDeEQsV0FBSyxTQUFTLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxLQUFLLEtBQUssUUFBVSxHQUFHLEVBQUUsVUFBVSxHQUFHO0FBRzdFLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTO0FBQ3ZDLFdBQUssaUJBQWlCLEtBQUs7QUFFM0IsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLFNBQVM7QUFDekMsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVM7QUFHdkMsV0FBSyxrQkFBa0IsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFdBQVcsRUFBRSxVQUFVLEtBQUssQ0FBQztBQUN6RSxXQUFLLG9CQUFvQixLQUFLLElBQzNCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDeEIsQ0FBQyxFQUNBLFVBQVUsS0FBSyxDQUFDO0FBR25CLFdBQUssZUFBZSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDM0MsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzVDLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUM1QyxXQUFLLGNBQWMsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzFDLFdBQUssbUJBQW1CLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFdBQVcsS0FBSztBQUVqRSxXQUFLLFlBQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDcEQsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCO0FBR3RCLFdBQUssTUFBTSxPQUFPLG1CQUFtQjtBQUNyQyxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsY0FBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsZUFBTyxrQkFBa0I7QUFDekIsWUFBSSxLQUFLLGFBQWM7QUFFdkIsY0FBTSxZQUFZLEtBQUssYUFBYSxRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQ3hELFlBQUksV0FBVztBQUNiLGVBQUssYUFBYTtBQUNsQixlQUFLLFlBQVksUUFBUSxnQkFBZ0IsSUFBSSxVQUFVO0FBQ3ZELGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssYUFBYSxVQUFVLEtBQUssVUFBVSxHQUFHO0FBQUEsUUFDaEQ7QUFBQSxNQUNGLENBQUM7QUFFRCxXQUFLLE1BQU0sR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDOUQsWUFBSSxLQUFLLGNBQWM7QUFDckIsZUFBSyxZQUFZO0FBQ2pCO0FBQUEsUUFDRjtBQUNBLGNBQU0sWUFBWSxLQUFLLGFBQWEsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUN4RCxhQUFLLFlBQVk7QUFDakIsWUFBSSxLQUFLLGNBQWMsUUFBUSxVQUFVLFdBQVc7QUFDbEQsZUFBSyxhQUFhLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFBQSxRQUNoRDtBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGFBQWEsTUFBTTtBQUMvQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QixDQUFDO0FBR0QsV0FBSyxhQUFhO0FBR2xCLFdBQUssZ0JBQWdCLENBQUMsU0FBOEI7QUFDbEQsWUFBSSxDQUFDLEtBQUssTUFBTSxTQUFTLFdBQVcsRUFBRztBQUN2QyxhQUFLLFlBQVksS0FBSyxPQUFPLEtBQUssTUFBTTtBQUN4QyxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGNBQWM7QUFBQSxNQUNyQjtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBRzFDLFdBQUssZ0JBQWdCLGlCQUFpQixNQUFNO0FBQzFDLGVBQVEsS0FBSyxTQUFTLElBQUksVUFBVSxLQUFrQjtBQUFBLE1BQ3hELENBQUM7QUFFRCxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFDM0MsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUNBLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssY0FBYztBQUNuQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQ0EsYUFBSyxNQUFNLFVBQVUsbUJBQW1CO0FBQUEsTUFDMUMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGVBQXFCO0FBQzNCLFlBQU0sS0FBSyxLQUFLLE1BQU07QUFDdEIsVUFBSSxDQUFDLEdBQUk7QUFDVCxTQUFHLEdBQUcsZUFBZSxNQUFNLEtBQUssV0FBVyxPQUFPLENBQUM7QUFDbkQsU0FBRyxHQUFHLGVBQWUsTUFBTSxLQUFLLFdBQVcsWUFBWSxDQUFDO0FBQ3hELFNBQUcsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFdBQVcsTUFBTSxDQUFDO0FBQ3BELFNBQUcsR0FBRyxnQkFBZ0IsTUFBTSxLQUFLLFdBQVcsTUFBTSxDQUFDO0FBQ25ELFNBQUcsR0FBRyxnQkFBZ0IsTUFBTSxLQUFLLFdBQVcsT0FBTyxDQUFDO0FBQ3BELFNBQUcsR0FBRyxhQUFhLE1BQU0sS0FBSyxXQUFXLENBQUM7QUFDMUMsU0FBRyxHQUFHLGFBQWEsTUFBTSxLQUFLLFlBQVksQ0FBQztBQUMzQyxTQUFHLEdBQUcsYUFBYSxNQUFNLEtBQUssV0FBVyxDQUFDO0FBQzFDLFNBQUcsR0FBRyxhQUFhLE1BQU0sS0FBSyxXQUFXLENBQUM7QUFDMUMsU0FBRyxHQUFHLGlCQUFpQixNQUFNO0FBQzNCLFlBQUksS0FBSyxjQUFjO0FBQ3JCLGVBQUssWUFBWTtBQUFBLFFBQ25CLE9BQU87QUFDTCxlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsaUJBQWlCLE9BQXVCO0FBQzlDLFdBQUssa0JBQWtCLENBQUM7QUFDeEIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixlQUFTLElBQUksR0FBRyxJQUFJLE1BQU0sTUFBTSxLQUFLO0FBQ25DLGNBQU0sU0FBOEMsQ0FBQztBQUNyRCxjQUFNLFNBQTZDLENBQUM7QUFDcEQsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsZ0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUNoQyxjQUFJLEtBQUssU0FBUyxRQUFRO0FBQ3hCLGtCQUFNLE1BQU0sS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsQ0FBQyxFQUFFLFVBQVUsR0FBRyxFQUFFLFdBQVcsS0FBSztBQUNoRixtQkFBTyxLQUFLLEdBQUc7QUFBQSxVQUNqQixPQUFPO0FBQ0wsbUJBQU8sS0FBSyxJQUFJO0FBQUEsVUFDbEI7QUFHQSxjQUFJLEtBQUssU0FBUyxVQUFVLEtBQUssU0FBUyxVQUFVO0FBQ2xELGtCQUFNLElBQUksS0FBSyxJQUNaLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxjQUNkLFlBQVk7QUFBQSxjQUNaLFVBQVU7QUFBQSxjQUNWLE9BQU87QUFBQSxjQUNQLFFBQVE7QUFBQSxjQUNSLGlCQUFpQjtBQUFBLFlBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsbUJBQU8sS0FBSyxDQUFDO0FBQUEsVUFDZixPQUFPO0FBQ0wsbUJBQU8sS0FBSyxJQUFJO0FBQUEsVUFDbEI7QUFBQSxRQUNGO0FBQ0EsYUFBSyxnQkFBZ0IsS0FBSyxNQUFNO0FBQ2hDLGFBQUssZUFBZSxLQUFLLE1BQU07QUFBQSxNQUNqQztBQUdBLFdBQUssbUJBQW1CLE1BQU0sV0FBVztBQUFBLFFBQUksQ0FBQyxRQUM1QyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsY0FBYyxJQUFJLEtBQUssRUFBRSxVQUFVLEtBQUssSUFBSTtBQUFBLE1BQ25FO0FBR0EsV0FBSyxpQkFBaUIsTUFBTSxNQUFNO0FBQUEsUUFBSSxDQUFDLE1BQ3JDLEtBQUssSUFDRixLQUFLLEdBQUcsR0FBRyxFQUFFLE1BQU0sWUFBWSxHQUFHO0FBQUEsVUFDakMsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsaUJBQWlCO0FBQUEsUUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxHQUFXLEdBQWlCO0FBQzlDLFlBQU0sUUFBUSxLQUFLLElBQUk7QUFDdkIsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBRy9CLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxLQUFLLFFBQVEsT0FBTyxJQUFJLEtBQUssUUFBUSxNQUFNO0FBQ3RFLFdBQUssUUFBUSxZQUFZLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxTQUFTLEtBQUs7QUFDckQsV0FBSyxPQUFPLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFLFFBQVEsR0FBRyxDQUFDO0FBR2xELFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFDL0IsWUFBTSxjQUFjLFVBQVUsS0FBSztBQUNuQyxZQUFNLFVBQVUsVUFBVSxLQUFLO0FBQy9CLFlBQU0sU0FBUyxJQUFJLFVBQVU7QUFDN0IsWUFBTSxTQUFTLElBQUksVUFBVSxlQUFlLFVBQVUsS0FBSztBQUczRCxZQUFNLFdBQVcsS0FBSyxPQUFPLEtBQUs7QUFDbEMsWUFBTSxXQUFXLFdBQVcsU0FBUyxNQUFNO0FBQzNDLFdBQUssV0FBVyxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBLEtBQUssTUFBTSxLQUFLLElBQUksV0FBVyxNQUFNLE1BQU0sU0FBUyxNQUFNLElBQUksQ0FBQztBQUFBLE1BQ2pFO0FBRUEsWUFBTSxRQUFRLEtBQUssV0FBVyxNQUFNO0FBQ3BDLFlBQU0sUUFBUSxLQUFLLFdBQVcsTUFBTTtBQUNwQyxXQUFLLFFBQVEsS0FBSyxPQUFPLElBQUksU0FBUyxLQUFLLFdBQVcsS0FBSyxFQUFFO0FBQzdELFdBQUssUUFBUSxLQUFLLE1BQU0sV0FBVyxTQUFTLFNBQVMsS0FBSyxVQUFVLElBQUksR0FBRztBQUczRSxZQUFNLFlBQWEsS0FBSyxXQUFXLE9BQVE7QUFDM0MsZUFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE1BQU0sS0FBSztBQUNuQyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE1BQU0sS0FBSztBQUNuQyxnQkFBTSxLQUFLLEtBQUssU0FBUyxJQUFJLE9BQU8sS0FBSztBQUN6QyxnQkFBTSxLQUFLLEtBQUssU0FBUyxJQUFJLE9BQU8sS0FBSztBQUN6QyxnQkFBTSxNQUFNLEtBQUssZ0JBQWdCLENBQUMsSUFBSSxDQUFDO0FBQ3ZDLGNBQUksS0FBSztBQUNQLGdCQUFJLFlBQVksSUFBSSxFQUFFLEVBQUUsU0FBUyxTQUFTO0FBQUEsVUFDNUM7QUFDQSxnQkFBTSxNQUFNLEtBQUssZUFBZSxDQUFDLElBQUksQ0FBQztBQUN0QyxjQUFJLEtBQUs7QUFDUCxnQkFBSSxZQUFZLElBQUksRUFBRSxFQUFFLFlBQVksVUFBVSxTQUFTLE1BQU07QUFBQSxVQUMvRDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxXQUFZLEtBQUssV0FBVyxPQUFRO0FBQzFDLFlBQU0sV0FBVyxRQUFRLENBQUMsS0FBSyxNQUFNO0FBQ25DLGNBQU0sS0FBSyxLQUFLLGlCQUFpQixDQUFDO0FBQ2xDLFlBQUksSUFBSTtBQUNOLGdCQUFNLEtBQUssS0FBSyxTQUFTLElBQUksTUFBTSxPQUFPLEtBQUs7QUFDL0MsZ0JBQU0sS0FBSyxLQUFLLFNBQVMsSUFBSSxNQUFNLFFBQVEsS0FBSztBQUNoRCxhQUFHLFlBQVksSUFBSSxFQUFFLEVBQUUsU0FBUyxRQUFRO0FBQUEsUUFDMUM7QUFBQSxNQUNGLENBQUM7QUFHRCxZQUFNLE1BQU0sUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUM5QixjQUFNLE1BQU0sS0FBSyxlQUFlLEdBQUc7QUFDbkMsWUFBSSxDQUFDLElBQUs7QUFDVixZQUFJLE9BQU87QUFDWCxZQUFJLE9BQU87QUFDWCxZQUFJLFFBQVE7QUFDWixpQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE1BQU0sS0FBSztBQUNuQyxtQkFBUyxJQUFJLEdBQUcsSUFBSSxNQUFNLE1BQU0sS0FBSztBQUNuQyxrQkFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLENBQUMsRUFBRSxDQUFDO0FBQ2hDLGdCQUFJLEtBQUssV0FBVyxFQUFFLE1BQU0sS0FBSyxTQUFTLFFBQVE7QUFDaEQsc0JBQVE7QUFDUixrQkFBSSxJQUFJLEtBQU0sUUFBTztBQUNyQjtBQUFBLFlBQ0Y7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUNBLFlBQUksUUFBUSxHQUFHO0FBQ2IsZ0JBQU0sT0FBTyxPQUFPO0FBQ3BCLGNBQ0c7QUFBQSxZQUNDLEtBQUssU0FBUyxPQUFPLE9BQU8sS0FBSztBQUFBLFlBQ2pDLEtBQUssU0FBUyxPQUFPLFFBQVEsS0FBSztBQUFBLFVBQ3BDLEVBQ0MsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUFBLFFBQzFDO0FBQUEsTUFDRixDQUFDO0FBR0QsVUFBSSxVQUFVO0FBQ1osY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssUUFBUSxFQUFFO0FBQzFDLGNBQU0sUUFBUSxLQUFLLFFBQVEsUUFBUTtBQUNuQyxjQUFNLFlBQVksS0FBSyxJQUFJLE1BQU8sUUFBUSxPQUFRLEdBQUc7QUFDckQsYUFBSyxnQkFBZ0IsV0FBVyxJQUFJLEVBQUUsWUFBWSxPQUFPLEtBQUssRUFBRSxTQUFTLFNBQVM7QUFFbEYsYUFBSyxrQkFDRixXQUFXLElBQUksRUFDZixZQUFZLE9BQU8sUUFBUSxNQUFNLFlBQVksQ0FBQztBQUFBLE1BQ25ELE9BQU87QUFDTCxhQUFLLGdCQUFnQixXQUFXLEtBQUs7QUFDckMsYUFBSyxrQkFBa0IsV0FBVyxLQUFLO0FBQUEsTUFDekM7QUFFQSxXQUFLLHFCQUFxQjtBQUMxQixXQUFLLFlBQVksR0FBRyxTQUFTLE9BQU87QUFDcEMsV0FBSyxnQkFBZ0IsR0FBRyxHQUFHLGFBQWEsT0FBTztBQUMvQyxXQUFLLGdCQUFnQixHQUFHLEdBQUcsYUFBYSxPQUFPO0FBQy9DLFdBQUssaUJBQWlCLEdBQUcsU0FBUyxPQUFPO0FBRXpDLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssb0JBQW9CLEdBQUcsQ0FBQztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsWUFBTSxRQUFRLEtBQUssSUFBSTtBQUN2QixZQUFNLEtBQUssS0FBSztBQUdoQixRQUFFLFVBQVUsUUFBVSxJQUFJO0FBQzFCLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsZ0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUNoQyxjQUFJLEtBQUssU0FBUyxrQkFBa0IsS0FBSyxTQUFTLGVBQWU7QUFDL0QsY0FBRSxTQUFTLEtBQUssUUFBUSxJQUFJLEtBQUssR0FBRyxLQUFLLFFBQVEsSUFBSSxLQUFLLEdBQUcsSUFBSSxFQUFFO0FBQUEsVUFDckU7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsZ0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUNoQyxnQkFBTSxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQzNCLGdCQUFNLElBQUksS0FBSyxRQUFRLElBQUk7QUFFM0IsY0FBSSxLQUFLLFNBQVMsY0FBYztBQUM5QixjQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLGNBQUUsU0FBUyxHQUFHLEdBQUcsSUFBSSxFQUFFO0FBQ3ZCLGNBQUUsVUFBVSxTQUFVLEdBQUc7QUFDekIsY0FBRSxTQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUN2QyxjQUFFLFVBQVUsR0FBRyxTQUFVLEdBQUc7QUFDNUIsY0FBRSxXQUFXLEdBQUcsR0FBRyxJQUFJLEVBQUU7QUFFekIsY0FBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLGNBQUUsWUFBWSxJQUFJLEdBQUcsSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLEdBQUcsSUFBSSxLQUFLLElBQUk7QUFDN0QsY0FBRSxZQUFZLElBQUksR0FBRyxJQUFJLEtBQUssTUFBTSxJQUFJLEtBQUssR0FBRyxJQUFJLEtBQUssSUFBSTtBQUFBLFVBQy9ELFdBQVcsS0FBSyxTQUFTLFNBQVM7QUFDaEMsY0FBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixjQUFFLFNBQVMsR0FBRyxHQUFHLElBQUksRUFBRTtBQUN2QixjQUFFLFVBQVUsS0FBSyxVQUFVLEdBQUc7QUFDOUIsY0FBRSxXQUFXLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUV6QyxjQUFFLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDN0IsY0FBRSxZQUFZLElBQUksS0FBSyxLQUFLLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxJQUFJO0FBQUEsVUFDekUsV0FBVyxLQUFLLFNBQVMsVUFBVSxLQUFLLFNBQVMsVUFBVTtBQUN6RCxrQkFBTSxVQUFVLEtBQUssV0FBVyxVQUFXO0FBQzNDLGNBQUUsVUFBVSxTQUFTLElBQUk7QUFDekIsY0FBRSxTQUFTLEdBQUcsR0FBRyxJQUFJLEVBQUU7QUFFdkIsY0FBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLGNBQUUsV0FBVyxHQUFHLEdBQUcsSUFBSSxFQUFFO0FBQUEsVUFDM0IsV0FBVyxLQUFLLFNBQVMsUUFBUTtBQUUvQixjQUFFLFVBQVUsU0FBVSxJQUFJO0FBQzFCLGNBQUUsU0FBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLENBQUM7QUFDdkMsY0FBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLGNBQUUsV0FBVyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLENBQUM7QUFBQSxVQUMzQztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsWUFBWSxHQUFXLE1BQWMsU0FBd0I7QUFDbkUsV0FBSyxhQUFhLFVBQVUsSUFBSTtBQUNoQyxXQUFLLGVBQWUsQ0FBQztBQUdyQixZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLFNBQVUsSUFBSTtBQUM5QixZQUFNLFNBQVMsR0FBRyxHQUFHLEdBQUcsSUFBSTtBQUM1QixZQUFNLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDakMsWUFBTSxZQUFZLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFDbEMsV0FBSyxhQUFhLElBQUksS0FBSztBQUUzQixZQUFNLE1BQU0sVUFBVSxJQUFJO0FBQzFCLFlBQU0sS0FBSyxPQUFPO0FBR2xCLFlBQU0sVUFBVSxLQUFLO0FBQUEsUUFDbkIsT0FBTyxVQUFVLEtBQUs7QUFBQSxRQUN0QjtBQUFBLFFBQ0EsVUFBVSxLQUFLO0FBQUEsUUFDZixVQUFVLEtBQUs7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLFVBQVUsS0FBSztBQUFBLFFBQ2YsTUFBTTtBQUNKLGVBQUssVUFBVTtBQUNmLGVBQUssTUFBTSxNQUFNLFlBQVk7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGFBQWEsSUFBSSxRQUFRLFNBQVM7QUFFdkMsWUFBTSxPQUFPLE9BQU8sVUFBVSxLQUFLO0FBQ25DLFlBQU0sVUFBVSxLQUFLO0FBQUEsUUFDbkIsT0FBTztBQUFBLFFBQ1A7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNLEtBQUssWUFBWSxFQUFFO0FBQUEsTUFDM0I7QUFDQSxZQUFNLFVBQVUsS0FBSztBQUFBLFFBQ25CLFFBQVEsVUFBVSxNQUFNO0FBQUEsUUFDeEI7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNLEtBQUssWUFBWSxDQUFDO0FBQUEsTUFDMUI7QUFDQSxZQUFNLGFBQWEsUUFBUSxVQUFVLElBQUksUUFBUSxVQUFVLEtBQUs7QUFDaEUsWUFBTSxXQUFXLEtBQUssSUFDbkI7QUFBQSxRQUNDO0FBQUEsUUFDQSxNQUFNLFVBQVUsSUFBSTtBQUFBLFFBQ3BCLE1BQU0sS0FBSyxJQUFJLE1BQU0sRUFBRSxJQUFJLE9BQU8sTUFBTTtBQUFBLFFBQ3hDO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFVBQzdCLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRztBQUNoQixZQUFNLFNBQVMsS0FBSyxJQUNqQjtBQUFBLFFBQ0M7QUFBQSxRQUNBLE1BQU0sVUFBVSxJQUFJO0FBQUEsUUFDcEIsVUFBVSxLQUFLLElBQUksTUFBTSxhQUFhLE1BQU0sR0FBRyxFQUFFLENBQUMsSUFBSSxLQUFLLElBQUksTUFBTTtBQUFBLFFBQ3JFO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFVBQzdCLE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRztBQUVoQixXQUFLLGFBQWEsSUFBSSxDQUFDLFFBQVEsV0FBVyxRQUFRLFdBQVcsVUFBVSxNQUFNLENBQUM7QUFHOUUsWUFBTSxVQUFVLEtBQUs7QUFBQSxRQUNuQixJQUFJLE1BQU07QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxLQUFLO0FBQUEsUUFDZixLQUFLLFFBQVEsSUFBSSxRQUFRO0FBQUEsUUFDekI7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sS0FBSyxXQUFXO0FBQUEsTUFDeEI7QUFDQSxXQUFLLGVBQWUsUUFBUTtBQUU1QixZQUFNLFVBQVUsS0FBSztBQUFBLFFBQ25CLElBQUksTUFBTTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLFVBQVUsS0FBSztBQUFBLFFBQ2YsTUFBTSxLQUFLLFdBQVc7QUFBQSxNQUN4QjtBQUVBLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsWUFBTSxRQUFRLElBQUksTUFBTSxLQUFLLFFBQVE7QUFDckMsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxTQUFVLElBQUk7QUFDL0IsYUFBTyxnQkFBZ0IsUUFBUSxRQUFRLEdBQUcsTUFBTSxVQUFVLEtBQUssS0FBSyxPQUFPLFVBQVUsS0FBSyxJQUFJLEVBQUU7QUFDaEcsYUFBTyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQy9CLGFBQU8sa0JBQWtCLFFBQVEsUUFBUSxHQUFHLE1BQU0sVUFBVSxLQUFLLEtBQUssT0FBTyxVQUFVLEtBQUssSUFBSSxFQUFFO0FBRWxHLFdBQUssY0FBYyxLQUFLLElBQ3JCLEtBQUssT0FBTyxJQUFJLElBQUk7QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxhQUFhLElBQUksQ0FBQyxRQUFRLEtBQUssYUFBYSxRQUFRLFdBQVcsUUFBUSxTQUFTLENBQUM7QUFHdEYsWUFBTSxRQUFRLEtBQUssSUFBSSxNQUFNO0FBQzdCLFlBQU0sV0FBVyxRQUFRLFVBQVUsSUFBSTtBQUN2QyxZQUFNLFlBQVksUUFBUSxRQUFRLElBQUk7QUFDdEMsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLFlBQVksUUFBUTtBQUN0RCxZQUFNLFVBQVUsVUFBVSxJQUFJO0FBQzlCLFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxNQUFNLEtBQUssS0FBSyxPQUFPLGNBQWMsV0FBVyxNQUFNLFNBQVMsTUFBTSxNQUFNLE1BQU0sQ0FBQztBQUNuSCxZQUFNLFFBQVEsVUFBVSxLQUFLO0FBQzdCLFlBQU0sY0FBYyxNQUFNLFNBQVMsU0FBUyxNQUFNLFNBQVMsS0FBSztBQUNoRSxZQUFNLFNBQVMsWUFBWSxjQUFjLGVBQWUsSUFBSSxRQUFRO0FBRXBFLFlBQU0sUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUN4QixjQUFNLEtBQUssU0FBUyxPQUFPLFFBQVE7QUFDbkMsY0FBTSxXQUFXLEtBQUssSUFBSSxVQUFVLElBQUksRUFBRTtBQUMxQyxjQUFNLEtBQUssS0FBSyxJQUFJLFNBQVM7QUFDN0IsY0FBTSxZQUNKLEVBQUUsWUFBWSxRQUFRLEVBQUUsWUFBWSxPQUNoQyxHQUFHLEVBQUUsT0FBTyxTQUFJLEVBQUUsT0FBTyxVQUN6QixFQUFFLFlBQVksT0FDZCxTQUFJLEVBQUUsT0FBTyxVQUNiLFNBQUksRUFBRSxPQUFPO0FBRW5CLGNBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssQ0FBQyxRQUFRLElBQUksSUFBSSxJQUFJLEdBQUcsRUFBRSxLQUFLLGFBQVU7QUFBQSxVQUM3QyxZQUFZO0FBQUEsVUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFVBQzdCLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUVuQixjQUFNLGFBQWEsS0FBSyxJQUNyQixLQUFLLENBQUMsUUFBUSxJQUFJLElBQUksSUFBSSxTQUFTLFNBQVMsSUFBSTtBQUFBLFVBQy9DLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLGlCQUFTLElBQUksQ0FBQyxJQUFJLFVBQVUsVUFBVSxDQUFDO0FBQ3ZDLGFBQUssYUFBYSxJQUFJLFFBQVE7QUFDOUIsYUFBSyxhQUFhLEtBQUssRUFBRSxJQUFJLFVBQVUsWUFBWSxHQUFHLE9BQU8sR0FBRyxNQUFNLENBQUM7QUFBQSxNQUN6RSxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLEdBQVcsR0FBVyxPQUFlLFNBQXdCO0FBQ25GLFdBQUssY0FBYyxVQUFVLElBQUk7QUFDakMsV0FBSyxZQUFZLE1BQU07QUFFdkIsWUFBTSxVQUFVLElBQUk7QUFDcEIsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFNBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsU0FBRyxTQUFTLEdBQUcsU0FBUyxHQUFHLEtBQUs7QUFDaEMsU0FBRyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQzlCLFNBQUcsWUFBWSxHQUFHLFNBQVMsR0FBRyxPQUFPO0FBQ3JDLFdBQUssY0FBYyxJQUFJLEVBQUU7QUFFekIsWUFBTSxLQUFLLFVBQVUsUUFBUTtBQUM3QixZQUFNLE1BQU0sVUFBVSxJQUFJO0FBRzFCLFlBQU0sUUFBUSxVQUFVLE1BQU07QUFDOUIsWUFBTSxTQUFTLFVBQVUsS0FBSztBQUM5QixZQUFNLFNBQVMsVUFBVSxLQUFLO0FBQzlCLFlBQU0sU0FBUyxVQUFVLElBQUk7QUFFN0IsWUFBTSxRQUFRLElBQUksTUFBTSxRQUFRO0FBQ2hDLFlBQU0sU0FBUyxRQUFRLFFBQVEsSUFBSSxTQUFTLFNBQVM7QUFDckQsWUFBTSxTQUFTLFNBQVMsU0FBUyxJQUFJLFNBQVMsU0FBUztBQUV2RCxZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLFVBQVUsS0FBSztBQUFBLFFBQ2Y7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxLQUFLO0FBQUEsUUFDZixNQUFNLEtBQUssV0FBVztBQUFBLE1BQ3hCO0FBQ0EsWUFBTSxXQUFXLEtBQUs7QUFBQSxRQUNwQjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmLEdBQUcsS0FBSyxRQUFRO0FBQUEsUUFDaEI7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sS0FBSyxZQUFZO0FBQUEsTUFDekI7QUFDQSxXQUFLLGdCQUFnQixTQUFTO0FBRTlCLFlBQU0sVUFBVSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxLQUFLO0FBQUEsUUFDZixLQUFLLElBQUksTUFBTSxnQkFBZ0IsZUFBZTtBQUFBLFFBQzlDO0FBQUEsUUFDQTtBQUFBLFFBQ0EsVUFBVSxLQUFLO0FBQUEsUUFDZixNQUFNLEtBQUssZ0JBQWdCO0FBQUEsTUFDN0I7QUFDQSxXQUFLLGVBQWUsUUFBUTtBQUc1QixXQUFLLGNBQWMsUUFBUTtBQUMzQixXQUFLLGNBQWMsS0FBSyxJQUNyQjtBQUFBLFFBQ0MsQ0FBQyxLQUFLLGNBQWM7QUFBQSxTQUNuQixVQUFVLEtBQUssTUFBTSxJQUFJO0FBQUEsUUFDMUI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0YsRUFDQyxVQUFVLEdBQUcsR0FBRztBQUNuQixjQUFRLFVBQVUsSUFBSSxLQUFLLFdBQVc7QUFFdEMsV0FBSyxjQUFjLElBQUksQ0FBQyxTQUFTLFdBQVcsU0FBUyxXQUFXLFFBQVEsU0FBUyxDQUFDO0FBR2xGLFlBQU0sYUFBYSxTQUFTLFNBQVMsSUFBSTtBQUN6QyxZQUFNLGNBQWMsS0FBSyxJQUFJLEtBQUssYUFBYSxHQUFHO0FBQ2xELFlBQU0sVUFBVSxVQUFVLElBQUk7QUFDOUIsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixVQUFVLEtBQUs7QUFBQSxRQUNmLEtBQUssT0FBTyxjQUFjLFdBQVcsV0FBVyxTQUFTLE1BQU0sV0FBVyxNQUFNO0FBQUEsTUFDbEY7QUFDQSxZQUFNLFFBQVEsVUFBVSxLQUFLO0FBQzdCLFlBQU0sU0FBUyxNQUFNLFFBQVE7QUFFN0IsaUJBQVcsUUFBUSxDQUFDLE9BQU8sUUFBUTtBQUNqQyxjQUFNLE9BQU8sVUFBVSxLQUFLO0FBQzVCLGNBQU0sS0FBSyxTQUFTLE9BQU8sUUFBUTtBQUNuQyxjQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsSUFBSSxFQUFFO0FBQ3RDLGNBQU0sTUFBTSxLQUFLLElBQUksU0FBUztBQUM5QixhQUFLLElBQUksR0FBRztBQUVaLFlBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsZ0JBQU0sV0FBVyxVQUFVLEtBQUs7QUFDaEMsZ0JBQU0sT0FBTyxLQUFLLElBQ2YsTUFBTSxDQUFDLFFBQVEsSUFBSSxXQUFXLE1BQU0sR0FBRyxhQUFhLEtBQUssS0FBSyxFQUM5RCxTQUFTLFdBQVcsR0FBRztBQUMxQixlQUFLLElBQUksSUFBSTtBQUFBLFFBQ2YsT0FBTztBQUNMLGdCQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLENBQUMsUUFBUSxLQUFLLFVBQVUsS0FBSyxLQUFLLEdBQUcsVUFBSztBQUFBLFlBQzlDLFlBQVk7QUFBQSxZQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsWUFDN0IsT0FBTztBQUFBLFVBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixlQUFLLElBQUksT0FBTztBQUFBLFFBQ2xCO0FBRUEsY0FBTSxRQUFRLENBQUMsUUFBUSxLQUFLLFVBQVUsS0FBSztBQUMzQyxjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssT0FBTyxVQUFVLEtBQUssS0FBSyxVQUFVLEtBQUssTUFBTSxNQUFNLEdBQUcsRUFBRSxDQUFDLElBQUksS0FBSyxPQUFPO0FBQUEsVUFDaEYsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFFbkIsY0FBTSxVQUFVLEtBQUssT0FBTyxJQUFJLEdBQUcsS0FBSyxJQUFJLFFBQVE7QUFDcEQsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLE9BQU8sVUFBVSxJQUFJLElBQUksU0FBUztBQUFBLFVBQ3RDLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLGFBQUssSUFBSSxDQUFDLEtBQUssR0FBRyxDQUFDO0FBQ25CLGFBQUssUUFBUSxPQUFPLEtBQUs7QUFDekIsYUFBSyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDM0MsYUFBSyxHQUFHLGVBQWUsTUFBTSxLQUFLLFdBQVcsS0FBSyxDQUFDO0FBRW5ELGFBQUssY0FBYyxJQUFJLElBQUk7QUFDM0IsYUFBSyxZQUFZLElBQUksT0FBTyxFQUFFLFdBQVcsTUFBTSxJQUFJLEtBQUssT0FBTyxLQUFLLEtBQUssR0FBRyxPQUFPLEdBQUcsTUFBTSxDQUFDO0FBQUEsTUFDL0YsQ0FBQztBQUVELFdBQUssc0JBQXNCO0FBQUEsSUFDN0I7QUFBQSxJQUVRLGdCQUFnQixHQUFXLEdBQVcsT0FBZSxTQUF3QjtBQUNuRixXQUFLLGNBQWMsVUFBVSxJQUFJO0FBQ2pDLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxJQUFJLFVBQVUsTUFBTSxHQUFHO0FBQ3BELFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFDL0IsWUFBTSxLQUFLLElBQUksUUFBUSxVQUFVLElBQUk7QUFFckMsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFNBQUcsVUFBVSxTQUFVLElBQUk7QUFDM0IsU0FBRyxnQkFBZ0IsSUFBSSxJQUFJLFVBQVUsR0FBRyxLQUFLLFVBQVUsR0FBRyxTQUFTLFNBQVMsRUFBRTtBQUM5RSxTQUFHLFVBQVUsR0FBRyxVQUFVLEdBQUc7QUFDN0IsU0FBRyxrQkFBa0IsSUFBSSxJQUFJLFVBQVUsR0FBRyxLQUFLLFVBQVUsR0FBRyxTQUFTLFNBQVMsRUFBRTtBQUVoRixZQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssSUFBSSxHQUFHLElBQUksUUFBUSxLQUFLLElBQUksTUFBTSxJQUFJLElBQUk7QUFBQSxRQUM5QyxZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxRQUNQLFVBQVUsRUFBRSxPQUFPLFVBQVUsR0FBRztBQUFBLFFBQ2hDLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxjQUFjLElBQUksQ0FBQyxJQUFJLEdBQUcsQ0FBQztBQUNoQyxXQUFLLGNBQWMsV0FBVyxLQUFLLFFBQVE7QUFBQSxJQUM3QztBQUFBLElBRVEsaUJBQWlCLEdBQVcsU0FBaUIsU0FBd0I7QUFDM0UsV0FBSyxZQUFZLFVBQVUsSUFBSTtBQUMvQixZQUFNLEtBQUssVUFBVSxNQUFNO0FBQzNCLFlBQU0sS0FBSyxVQUFVLEtBQUs7QUFDMUIsWUFBTSxLQUFLLFVBQVUsS0FBSyxJQUFJO0FBRTlCLFlBQU0sS0FBSyxLQUFLLElBQUksU0FBUztBQUM3QixTQUFHLFVBQVUsVUFBVSxJQUFJO0FBQzNCLFNBQUcsZ0JBQWdCLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDMUQsU0FBRyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQzNCLFNBQUcsa0JBQWtCLElBQUksSUFBSSxLQUFLLEdBQUcsS0FBSyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFFNUQsWUFBTSxNQUFNLEtBQUssSUFDZCxLQUFLLElBQUksR0FBRyxJQUFJLG1DQUFnQztBQUFBLFFBQy9DLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLFlBQVksSUFBSSxDQUFDLElBQUksR0FBRyxDQUFDO0FBQzlCLFdBQUssWUFBWSxXQUFXLEtBQUs7QUFBQSxJQUNuQztBQUFBLElBRVEsb0JBQW9CLEdBQVcsR0FBaUI7QUFDdEQsV0FBSyxpQkFBaUIsVUFBVSxJQUFJO0FBQ3BDLFlBQU0sVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUUvQixZQUFNLFdBQVcsS0FBSyxJQUNuQixVQUFVLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxHQUFHLFFBQVUsSUFBSSxFQUM1QyxVQUFVLEdBQUcsRUFDYixlQUFlO0FBRWxCLFlBQU0sUUFBUSxLQUFLLElBQUksSUFBSSxJQUFJLFVBQVUsTUFBTSxHQUFHO0FBQ2xELFlBQU0sUUFBUSxVQUFVLE1BQU07QUFDOUIsWUFBTSxLQUFLLElBQUk7QUFDZixZQUFNLEtBQUssSUFBSTtBQUVmLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUztBQUMvQixXQUFLLFVBQVUsU0FBVSxJQUFJO0FBQzdCLFdBQUssZ0JBQWdCLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQ3JFLFdBQUssVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUM3QixXQUFLLGtCQUFrQixLQUFLLFFBQVEsR0FBRyxLQUFLLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUV2RSxZQUFNLFFBQVEsS0FBSyxJQUFJLGFBQWE7QUFDcEMsWUFBTSxVQUFVLFNBQUksT0FBTyxLQUFLLElBQUksU0FBSSxPQUFPLElBQUksS0FBSztBQUV4RCxZQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLElBQUksS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLLEtBQUssNEJBQTRCO0FBQUEsUUFDMUUsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssSUFBSSxLQUFLLFFBQVEsS0FBSyxVQUFVLEtBQUssS0FBSyxTQUFTO0FBQUEsUUFDdkQsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sYUFBYSxLQUFLLElBQ3JCO0FBQUEsUUFDQztBQUFBLFFBQ0EsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQUEsUUFDakMsa0JBQWtCLEtBQUssSUFBSSxlQUFlLENBQUMsTUFBTSxLQUFLLElBQUksTUFBTSxNQUFNO0FBQUEsUUFDdEU7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGLEVBQ0MsVUFBVSxHQUFHO0FBRWhCLFlBQU0sYUFBYSxLQUFLLElBQUksU0FBUztBQUNyQyxZQUFNLE1BQU0sUUFBUTtBQUNwQixZQUFNLE1BQU0sVUFBVSxLQUFLO0FBQzNCLFlBQU0sTUFBTSxNQUFNLFVBQVUsS0FBSztBQUNqQyxpQkFBVyxVQUFVLFNBQVUsR0FBRztBQUNsQyxpQkFBVyxnQkFBZ0IsS0FBSyxNQUFNLEdBQUcsTUFBTSxNQUFNLEdBQUcsS0FBSyxLQUFLLEVBQUU7QUFDcEUsaUJBQVcsVUFBVSxLQUFLLFNBQVUsR0FBRztBQUN2QyxpQkFBVyxrQkFBa0IsS0FBSyxNQUFNLEdBQUcsTUFBTSxNQUFNLEdBQUcsS0FBSyxLQUFLLEVBQUU7QUFFdEUsWUFBTSxjQUFjLEtBQUssSUFDdEIsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJLE1BQU0sWUFBWTtBQUFBLFFBQ3hDLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLFFBQ1AsVUFBVSxFQUFFLE9BQU8sTUFBTSxHQUFHO0FBQUEsUUFDNUIsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixZQUFNLFVBQVUsS0FBSyxhQUFhLE9BQU8sU0FBUztBQUNsRCxZQUFNLE9BQU8sS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQzlDLFlBQU0sWUFBWSxLQUFLO0FBQUEsUUFDckIsTUFBTSxVQUFVLEtBQUs7QUFBQSxRQUNyQjtBQUFBLFFBQ0EsVUFBVSxNQUFNO0FBQUEsUUFDaEIsVUFBVSxLQUFLO0FBQUEsUUFDZjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sS0FBSyxXQUFXO0FBQUEsTUFDeEI7QUFDQSxZQUFNLFVBQVUsS0FBSztBQUFBLFFBQ25CLE1BQU0sVUFBVSxLQUFLO0FBQUEsUUFDckI7QUFBQSxRQUNBLFVBQVUsTUFBTTtBQUFBLFFBQ2hCLFVBQVUsS0FBSztBQUFBLFFBQ2YsVUFBVSxlQUFlO0FBQUEsUUFDekI7QUFBQSxRQUNBO0FBQUEsUUFDQSxVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sS0FBSyxZQUFZO0FBQUEsTUFDekI7QUFFQSxXQUFLLGlCQUFpQixJQUFJO0FBQUEsUUFDeEI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLFVBQVU7QUFBQSxRQUNWLFFBQVE7QUFBQSxNQUNWLENBQUM7QUFDRCxXQUFLLGlCQUFpQixXQUFXLElBQUk7QUFBQSxJQUN2QztBQUFBLElBRVEsZUFDTixHQUNBLEdBQ0EsR0FDQSxHQUNBLE1BQ0EsU0FDQSxXQUNBLFVBQ0EsU0FDVztBQUNYLFlBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDekMsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFlBQU0sT0FBTyxDQUFDLFVBQW1CO0FBQy9CLFdBQUcsTUFBTTtBQUNULFdBQUcsVUFBVSxTQUFTLFFBQVEsSUFBSSxJQUFJO0FBQ3RDLFdBQUcsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQzNDLFdBQUcsVUFBVSxHQUFHLFFBQVEsV0FBVyxXQUFXLENBQUM7QUFDL0MsV0FBRyxrQkFBa0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUMvQztBQUNBLFdBQUssS0FBSztBQUVWLFlBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssR0FBRyxHQUFHLE1BQU07QUFBQSxRQUNoQixZQUFZO0FBQUEsUUFDWixVQUFVLEdBQUcsUUFBUTtBQUFBLFFBQ3JCLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsZ0JBQVUsSUFBSSxDQUFDLElBQUksS0FBSyxDQUFDO0FBQ3pCLGdCQUFVLFFBQVEsR0FBRyxDQUFDO0FBQ3RCLGdCQUFVLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUNoRCxnQkFBVSxHQUFHLGVBQWUsTUFBTSxLQUFLLElBQUksQ0FBQztBQUM1QyxnQkFBVSxHQUFHLGNBQWMsTUFBTSxLQUFLLEtBQUssQ0FBQztBQUM1QyxnQkFBVSxHQUFHLGVBQWUsQ0FBQyxHQUF5QixLQUFhLEtBQWEsUUFBc0M7QUFDcEgsWUFBSSxnQkFBZ0I7QUFDcEIsY0FBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsZUFBTyxrQkFBa0I7QUFDekIsZ0JBQVE7QUFBQSxNQUNWLENBQUM7QUFFRCxhQUFPLEVBQUUsV0FBVyxJQUFJLE9BQU8sR0FBRyxFQUFFO0FBQUEsSUFDdEM7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxpQkFBVyxDQUFDLE9BQU8sR0FBRyxLQUFLLEtBQUssWUFBWSxRQUFRLEdBQUc7QUFDckQsY0FBTSxXQUFXLFVBQVUsS0FBSztBQUNoQyxjQUFNLE9BQU8sVUFBVSxLQUFLO0FBQzVCLFlBQUksR0FBRyxNQUFNO0FBQ2IsWUFBSSxHQUFHLFVBQVUsV0FBVyxVQUFXLFNBQVUsSUFBSTtBQUNyRCxZQUFJLEdBQUcsZ0JBQWdCLENBQUMsSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFDL0QsWUFBSSxHQUFHLFVBQVUsV0FBVyxJQUFJLEdBQUcsV0FBVyxXQUFXLEtBQUssV0FBVyxXQUFXLElBQUksSUFBSTtBQUM1RixZQUFJLEdBQUcsa0JBQWtCLENBQUMsSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFBQSxNQUNuRTtBQUFBLElBQ0Y7QUFBQSxJQUVRLFdBQVcsS0FBeUI7QUFDMUMsV0FBSyxlQUFlO0FBQ3BCLFdBQUssVUFBVTtBQUNmLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVRLFlBQVksT0FBcUI7QUFDdkMsWUFBTSxXQUFXLEtBQUssYUFBYSxRQUFRLE9BQU8sVUFBVSxPQUFPO0FBQ25FLFdBQUssVUFBVTtBQUNmLFdBQUssTUFBTSxRQUFRLEVBQUUsU0FBUyxPQUFPLE9BQU8sRUFBRSxHQUFHLENBQUM7QUFBQSxJQUNwRDtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxlQUFlO0FBQ3BCLFdBQUssaUJBQWlCLFdBQVcsS0FBSztBQUN0QyxXQUFLLElBQUksTUFBTTtBQUNmLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUFBLElBQ3hCO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLFdBQVcsS0FBSyxhQUFhLElBQUksSUFBSTtBQUMxQyxXQUFLLFVBQVU7QUFDZixVQUFJLEtBQUssZUFBZTtBQUN0QixhQUFLLGNBQWMsUUFBUSxHQUFHLEtBQUssUUFBUSxHQUFHO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixXQUFLLFdBQVcsQ0FBQyxLQUFLO0FBQ3RCLFdBQUssVUFBVTtBQUNmLFdBQUssY0FBYyxXQUFXLEtBQUssUUFBUTtBQUFBLElBQzdDO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxVQUFVO0FBQ2YsVUFBSSxLQUFLLElBQUksYUFBYTtBQUN4QixhQUFLLElBQUksU0FBUztBQUFBLE1BQ3BCLE9BQU87QUFDTCxhQUFLLElBQUksVUFBVTtBQUFBLE1BQ3JCO0FBQ0EsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVRLFVBQW1CO0FBQ3pCLFlBQU0sUUFBUSxLQUFLLFNBQVMsSUFBSSxPQUFPO0FBQ3ZDLGFBQU8sT0FBTyxRQUFRLEtBQUs7QUFBQSxJQUM3QjtBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsVUFBSSxDQUFDLE1BQU87QUFDWixZQUFNLElBQUksTUFBTSxXQUFXO0FBQzNCLFVBQUksS0FBSyxhQUFjLE1BQUssYUFBYSxRQUFRLElBQUksUUFBUSxLQUFLO0FBQ2xFLFlBQU0sT0FBTyxLQUFLLFNBQVMsSUFBSSxVQUFVO0FBQ3pDLFVBQUksTUFBTTtBQUNSLGFBQUssUUFBUTtBQUNiLHFCQUFhLElBQUk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFdBQUssVUFBVTtBQUNmLFVBQUksS0FBSyxhQUFhLE9BQU8sU0FBUyxHQUFHO0FBQ3ZDLGFBQUssTUFBTSxRQUFRLEVBQUUsU0FBUyxPQUFPLEtBQUssYUFBYSxDQUFDLEVBQUUsR0FBRyxDQUFDO0FBQUEsTUFDaEUsT0FBTztBQUNMLGFBQUssTUFBTSxNQUFNLFlBQVk7QUFBQSxNQUMvQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFlBQU0sUUFBUSxLQUFLLFNBQVMsSUFBSSxPQUFPO0FBQ3ZDLGFBQU8sVUFBVTtBQUFBLElBQ25CO0FBQUEsSUFFUSxhQUFhLElBQVksSUFBaUQ7QUFDaEYsWUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLEtBQUssU0FBUyxLQUFLLFFBQVE7QUFDeEQsWUFBTSxNQUFNLEtBQUssT0FBTyxLQUFLLEtBQUssU0FBUyxLQUFLLFFBQVE7QUFDeEQsVUFBSSxNQUFNLEtBQUssT0FBTyxLQUFLLElBQUksTUFBTSxRQUFRLE1BQU0sS0FBSyxPQUFPLEtBQUssSUFBSSxNQUFNLE1BQU07QUFDbEYsZUFBTztBQUFBLE1BQ1Q7QUFDQSxhQUFPLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDcEI7QUFBQSxJQUVRLGFBQWEsS0FBYSxLQUFtQjtBQUNuRCxZQUFNLE1BQU0sR0FBRyxHQUFHLElBQUksR0FBRztBQUN6QixVQUFJLFFBQVEsS0FBSyxlQUFnQjtBQUNqQyxZQUFNLE1BQW9CLEtBQUssY0FBYyxVQUFVLFVBQVUsS0FBSztBQUN0RSxVQUFJLEtBQUssSUFBSSxjQUFjLEtBQUssS0FBSyxHQUFHLEdBQUc7QUFDekMsYUFBSyxpQkFBaUI7QUFDdEIsY0FBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsZUFBTyxVQUFVLEdBQUc7QUFDcEIsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxjQUFjO0FBQ25CLGFBQUssaUJBQWlCO0FBQ3RCLFlBQUksVUFBVSxTQUFTO0FBQ3JCLGNBQUk7QUFDRixzQkFBVSxRQUFRLEVBQUU7QUFBQSxVQUN0QixRQUFRO0FBQUEsVUFFUjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxJQUFJLE1BQU0sTUFBTSxLQUFLO0FBQzVDLGlCQUFTLElBQUksR0FBRyxJQUFJLEtBQUssSUFBSSxNQUFNLE1BQU0sS0FBSztBQUM1QyxnQkFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLENBQUMsRUFBRSxDQUFDO0FBQ2hDLGdCQUFNLE1BQU0sS0FBSyxnQkFBZ0IsQ0FBQyxJQUFJLENBQUM7QUFDdkMsY0FBSSxDQUFDLElBQUs7QUFDVixnQkFBTSxPQUFPLFVBQVUsS0FBSyxRQUFRO0FBQ3BDLGNBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsZ0JBQUksU0FBUyxLQUFLLEtBQUssRUFBRSxXQUFXLElBQUk7QUFBQSxVQUMxQyxPQUFPO0FBQ0wsZ0JBQUksV0FBVyxLQUFLO0FBQUEsVUFDdEI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixZQUFNLE9BQU8sS0FBSyxJQUFJLGVBQWU7QUFDckMsVUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBSyxZQUFZLFFBQVEsR0FBRyxJQUFJLElBQUksS0FBSyxJQUFJLE1BQU0sTUFBTSxLQUFLO0FBQzlELGFBQUssWUFBWSxTQUFTLE9BQU8sS0FBSyxZQUFZLFNBQVM7QUFBQSxNQUM3RDtBQUVBLFlBQU0sV0FBVyxLQUFLLElBQUksZ0JBQWdCO0FBQzFDLGVBQVMsUUFBUSxDQUFDLElBQUksUUFBUTtBQUM1QixjQUFNLE9BQU8sS0FBSyxhQUFhLEdBQUc7QUFDbEMsWUFBSSxDQUFDLEtBQU07QUFDWCxjQUFNLE9BQU8sR0FBRyxVQUFVLFVBQVcsR0FBRyxVQUFVLFVBQVc7QUFDN0QsY0FBTSxTQUFTLEdBQUcsVUFBVSxVQUFXLEdBQUcsVUFBVSxVQUFXO0FBQy9ELGFBQUssR0FBRyxNQUFNO0FBQ2QsYUFBSyxHQUFHLFVBQVUsTUFBTSxJQUFJO0FBQzVCLGFBQUssR0FBRyxnQkFBZ0IsQ0FBQyxLQUFLLElBQUksR0FBRyxDQUFDLEtBQUssSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLLEdBQUcsRUFBRTtBQUNwRSxhQUFLLEdBQUcsVUFBVSxHQUFHLFFBQVEsQ0FBQztBQUM5QixhQUFLLEdBQUcsa0JBQWtCLENBQUMsS0FBSyxJQUFJLEdBQUcsQ0FBQyxLQUFLLElBQUksR0FBRyxLQUFLLEdBQUcsS0FBSyxHQUFHLEVBQUU7QUFFdEUsY0FBTSxPQUFPLEdBQUcsVUFBVSxXQUFNLEdBQUcsVUFBVSxXQUFNO0FBQ25ELGFBQUssU0FBUyxRQUFRLEdBQUcsSUFBSSxJQUFJLEdBQUcsS0FBSyxLQUFLLEtBQUssTUFBTSxHQUFHLE9BQU8sQ0FBQyxPQUFJO0FBQUEsTUFDMUUsQ0FBQztBQUdELFVBQUksS0FBSyxxQkFBcUIsS0FBSyxrQkFBa0IsU0FBUztBQUM1RCxjQUFNLFFBQVEsU0FBUyxNQUFNLENBQUMsTUFBTSxFQUFFLE9BQU87QUFDN0MsY0FBTSxVQUFVLFNBQVMsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPO0FBQzlDLFlBQUksT0FBTztBQUNULGVBQUssa0JBQWtCLFFBQVEsa0JBQWtCLEVBQUUsU0FBUyxTQUFTO0FBQUEsUUFDdkUsV0FBVyxTQUFTO0FBQ2xCLGVBQUssa0JBQWtCLFFBQVEsbUJBQW1CLEVBQUUsU0FBUyxTQUFTO0FBQUEsUUFDeEUsT0FBTztBQUNMLGVBQUssa0JBQWtCLFFBQVEscUJBQXFCLEVBQUUsU0FBUyxTQUFTO0FBQUEsUUFDMUU7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGdCQUFnQixLQUFLLGFBQWE7QUFDekMsWUFBSSxLQUFLLElBQUksYUFBYTtBQUN4QixnQkFBTSxNQUFNLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxjQUFjLEtBQUssSUFBSSxZQUFZO0FBQ3BFLGVBQUssYUFBYSxRQUFRLFlBQVk7QUFDdEMsZUFBSyxZQUFZLFFBQVEsS0FBSyxjQUFjO0FBQUEsUUFDOUMsT0FBTztBQUNMLGVBQUssYUFBYSxRQUFRLEtBQUssSUFBSSxNQUFNLGdCQUFnQixlQUFlLFVBQVU7QUFDbEYsZ0JBQU0sVUFBVSxLQUFLLElBQUksTUFBTSxnQkFDM0IsSUFDQSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksaUJBQWlCLEdBQUc7QUFDN0MsZUFBSyxZQUFZLFFBQVEsS0FBSyxjQUFjO0FBQUEsUUFDOUM7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLGFBQWE7QUFDcEIsYUFBSyxZQUFZLFdBQVcsS0FBSyxJQUFJLFdBQVc7QUFBQSxNQUNsRDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixVQUFJLEtBQUssYUFBYztBQUN2QixXQUFLLGVBQWU7QUFDcEIsWUFBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsYUFBTyxRQUFRO0FBRWYsWUFBTSxRQUFRLEtBQUssSUFBSSxhQUFhO0FBQ3BDLFlBQU0sT0FBTyxLQUFLLFNBQVMsSUFBSSxVQUFVO0FBQ3pDLFVBQUksTUFBTTtBQUNSLGNBQU0sT0FBTyxLQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sRUFBRSxLQUFLO0FBQ3JELGFBQUssYUFBYSxLQUFLLElBQUksTUFBTSxFQUFFLElBQUksS0FBSyxJQUFJLE1BQU0sS0FBSztBQUMzRCxhQUFLLGdCQUFnQixLQUFLLElBQUksS0FBSyxlQUFlLEtBQUssSUFBSSxPQUFPLFFBQVEsS0FBSyxJQUFJLE1BQU0sS0FBSyxDQUFDLENBQUM7QUFDaEcscUJBQWEsSUFBSTtBQUFBLE1BQ25CO0FBRUEsV0FBSyxvQkFBb0IsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFDNUQsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFVBQUksS0FBSyxPQUFRO0FBQ2pCLFlBQU0sUUFBUSxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDekMsV0FBSyxXQUFXO0FBRWhCLFdBQUssWUFBWSxLQUFLO0FBRXRCLFlBQU0saUJBQWlCLEtBQUssSUFBSSxjQUFjLEtBQUssSUFBSSxLQUFLLEtBQUssUUFBUSxJQUFJLEtBQUs7QUFDbEYsVUFBSSxDQUFDLEtBQUssY0FBYztBQUN0QixhQUFLLElBQUksS0FBSyxRQUFRLGdCQUFnQixJQUFJO0FBRTFDLFlBQUksS0FBSyxJQUFJLGVBQWUsQ0FBQyxLQUFLLGdCQUFnQjtBQUNoRCxnQkFBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsaUJBQU8sVUFBVTtBQUFBLFFBQ25CO0FBQ0EsYUFBSyxpQkFBaUIsS0FBSyxJQUFJO0FBRS9CLFlBQUksS0FBSyxJQUFJLEtBQUs7QUFDaEIsZUFBSyxjQUFjO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBRUEsV0FBSyxnQkFBZ0IsS0FBSztBQUMxQixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRVEsWUFBWSxJQUFrQjtBQUNwQyxVQUFJLE9BQU8sY0FBYyxlQUFlLENBQUMsVUFBVSxZQUFhO0FBQ2hFLFlBQU0sT0FBTyxVQUFVLFlBQVk7QUFDbkMsWUFBTSxLQUFLLFFBQVEsS0FBSyxDQUFDO0FBQ3pCLFVBQUksQ0FBQyxHQUFJO0FBRVQsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxpQkFBaUIsRUFBRTtBQUMxRCxZQUFNLE1BQU0sR0FBRyxLQUFLLENBQUMsS0FBSztBQUMxQixZQUFNLE1BQU0sR0FBRyxLQUFLLENBQUMsS0FBSztBQUMxQixZQUFNLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSSxNQUFNLEtBQUssS0FBSyxHQUFHLElBQUksR0FBRyxRQUFRLEVBQUUsR0FBRyxVQUFVLElBQUksR0FBRyxRQUFRLEVBQUUsR0FBRyxVQUFVLEtBQUs7QUFDL0csWUFBTSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTSxLQUFLLEtBQUssR0FBRyxJQUFJLEdBQUcsUUFBUSxFQUFFLEdBQUcsVUFBVSxJQUFJLEdBQUcsUUFBUSxFQUFFLEdBQUcsVUFBVSxLQUFLO0FBRS9HLFdBQUssT0FBTyxLQUFLLE9BQU8sTUFBTSxLQUFLLGtCQUFrQixHQUFHO0FBQ3RELFlBQUksQ0FBQyxLQUFLLFVBQVU7QUFDbEIsZUFBSyxXQUFXLEVBQUUsS0FBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLE1BQU0sT0FBTyxDQUFDLEdBQUcsS0FBSyxLQUFLLE1BQU0sS0FBSyxJQUFJLE1BQU0sT0FBTyxDQUFDLEVBQUU7QUFBQSxRQUN2RyxPQUFPO0FBQ0wsZUFBSyxTQUFTLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLE9BQU8sR0FBRyxLQUFLLFNBQVMsTUFBTSxFQUFFLENBQUM7QUFDekYsZUFBSyxTQUFTLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLE9BQU8sR0FBRyxLQUFLLFNBQVMsTUFBTSxFQUFFLENBQUM7QUFBQSxRQUMzRjtBQUNBLGFBQUssWUFBWSxFQUFFLEdBQUcsS0FBSyxTQUFTO0FBQ3BDLGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFFQSxZQUFNLGNBQWMsQ0FBQyxRQUFnQixRQUFRLEdBQUcsUUFBUSxHQUFHLEdBQUcsV0FBVyxDQUFDLEtBQUssY0FBYyxHQUFHLENBQUM7QUFDakcsVUFBSSxLQUFLLFVBQVU7QUFDakIsWUFBSSxZQUFZLENBQUMsR0FBRztBQUNsQixlQUFLLFlBQVk7QUFDakIsZUFBSyxpQkFBaUI7QUFDdEIsZUFBSyxhQUFhLEtBQUssU0FBUyxLQUFLLEtBQUssU0FBUyxHQUFHO0FBQUEsUUFDeEQsV0FBVyxZQUFZLENBQUMsR0FBRztBQUN6QixlQUFLLFlBQVk7QUFDakIsZUFBSyxpQkFBaUI7QUFDdEIsZUFBSyxhQUFhLEtBQUssU0FBUyxLQUFLLEtBQUssU0FBUyxHQUFHO0FBQUEsUUFDeEQ7QUFBQSxNQUNGO0FBQ0EsVUFBSSxZQUFZLENBQUMsR0FBRztBQUNsQixjQUFNLE9BQU8sV0FBVyxRQUFRLEtBQUssWUFBWSxJQUFJLElBQUksV0FBVyxVQUFVLFdBQVc7QUFDekYsYUFBSyxXQUFXLFdBQVcsR0FBRyxDQUFDO0FBQUEsTUFDakM7QUFDQSxVQUFJLFlBQVksQ0FBQyxHQUFHO0FBQ2xCLGNBQU0sT0FBTyxXQUFXLFFBQVEsS0FBSyxZQUFZLElBQUksS0FBSyxXQUFXO0FBQ3JFLGFBQUssV0FBVyxXQUFXLEdBQUcsQ0FBQztBQUFBLE1BQ2pDO0FBQ0EsVUFBSSxZQUFZLENBQUMsR0FBRztBQUNsQixhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCO0FBRUEsV0FBSyxnQkFBZ0IsR0FBRyxRQUFRLElBQUksQ0FBQyxNQUFNLEVBQUUsT0FBTztBQUFBLElBQ3REO0FBQUEsSUFFUSxnQkFBZ0IsSUFBa0I7QUFDeEMsWUFBTSxLQUFLLEtBQUs7QUFDaEIsV0FBSyxpQkFBaUI7QUFHdEIsVUFBSSxLQUFLLGlCQUFpQixNQUFNO0FBQzlCLGFBQUssZ0JBQWdCO0FBQ3JCLGNBQU0sUUFBUSxLQUFLLElBQUk7QUFFdkIsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsbUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsa0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUNoQyxrQkFBTSxLQUFLLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDcEMsa0JBQU0sS0FBSyxLQUFLLFNBQVMsSUFBSSxPQUFPO0FBR3BDLGdCQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsSUFBSSxNQUFNLEtBQUssVUFBVSxTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUksTUFBTTtBQUN4RixvQkFBTSxNQUFNLEtBQUssS0FBSyxLQUFLLFNBQVM7QUFDcEMsbUJBQUssVUFBVSxLQUFLO0FBQUEsZ0JBQ2xCLEdBQUcsS0FBSyxNQUFNLEtBQUs7QUFBQSxnQkFDbkIsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSztBQUFBLGdCQUNyQyxJQUFJLE1BQU0sS0FBSztBQUFBLGdCQUNmLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLGdCQUM1QixNQUFNO0FBQUEsZ0JBQ04sU0FBUztBQUFBLGdCQUNULE9BQU87QUFBQSxnQkFDUCxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssS0FBSztBQUFBLGdCQUNoQyxNQUFNO0FBQUEsY0FDUixDQUFDO0FBQUEsWUFDSDtBQUVBLGdCQUFJLEtBQUssSUFBSSxLQUFLLFNBQVMsSUFBSSxNQUFNLEtBQUssVUFBVSxTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUksTUFBTTtBQUN4RixvQkFBTSxNQUFNLEtBQUssS0FBSyxLQUFLLFNBQVM7QUFDcEMsbUJBQUssVUFBVSxLQUFLO0FBQUEsZ0JBQ2xCLEdBQUcsTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUs7QUFBQSxnQkFDckMsR0FBRyxLQUFLLE1BQU0sS0FBSztBQUFBLGdCQUNuQixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxnQkFDNUIsSUFBSSxNQUFNLEtBQUs7QUFBQSxnQkFDZixNQUFNO0FBQUEsZ0JBQ04sU0FBUztBQUFBLGdCQUNULE9BQU87QUFBQSxnQkFDUCxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUssS0FBSztBQUFBLGdCQUNoQyxNQUFNO0FBQUEsY0FDUixDQUFDO0FBQUEsWUFDSDtBQUdBLGdCQUFJLEtBQUssWUFBWSxLQUFLLEtBQUssVUFBVSxTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUksTUFBTTtBQUM3RSxtQkFBSyxVQUFVLEtBQUs7QUFBQSxnQkFDbEIsR0FBRyxNQUFNLEtBQUssT0FBTyxJQUFJLE9BQU8sS0FBSztBQUFBLGdCQUNyQyxHQUFHLEtBQUssS0FBSztBQUFBLGdCQUNiLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLGdCQUM1QixJQUFJLENBQUMsS0FBSztBQUFBLGdCQUNWLE1BQU07QUFBQSxnQkFDTixTQUFTO0FBQUEsZ0JBQ1QsT0FBTztBQUFBLGdCQUNQLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJO0FBQUEsZ0JBQy9CLE1BQU07QUFBQSxjQUNSLENBQUM7QUFBQSxZQUNIO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFHQSxhQUFLLE1BQU0sVUFBVSxZQUFZLE1BQU0sVUFBVSxZQUFZLEtBQUssVUFBVSxTQUFTLEtBQUs7QUFDeEYsZ0JBQU0sT0FBTyxNQUFNLFVBQVUsVUFBVSxLQUFLLE1BQU0sUUFBUSxNQUFNLEtBQUssTUFBTTtBQUMzRSxlQUFLLFVBQVUsS0FBSztBQUFBLFlBQ2xCLEdBQUcsS0FBSyxPQUFPLElBQUk7QUFBQSxZQUNuQixHQUFHO0FBQUEsWUFDSCxJQUFJLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQixJQUFJLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxZQUN6QixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxPQUFPO0FBQUEsWUFDUCxRQUFRLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxZQUM1QixNQUFNO0FBQUEsVUFDUixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFFQSxlQUFTLElBQUksS0FBSyxVQUFVLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNuRCxjQUFNLElBQUksS0FBSyxVQUFVLENBQUM7QUFDMUIsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLGVBQUssVUFBVSxPQUFPLEdBQUcsQ0FBQztBQUMxQjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEVBQUUsU0FBUyxRQUFRO0FBQ3JCLFlBQUUsS0FBSyxLQUFLLElBQUksS0FBSyxVQUFVLElBQUksRUFBRSxJQUFJLElBQUksSUFBSSxLQUFLO0FBQUEsUUFDeEQ7QUFDQSxVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLElBRVEsV0FBVyxNQUFnRDtBQUNqRSxVQUFJLE9BQU8sSUFBSTtBQUNiLGNBQU1DLEtBQUksS0FBSyxJQUFJLElBQUksS0FBSyxRQUFRLEVBQUU7QUFDdEMsZUFBTyxFQUFFLE9BQU8sU0FBVSxPQUFPLE9BQU9BLEtBQUksS0FBSztBQUFBLE1BQ25EO0FBQ0EsVUFBSSxRQUFRLElBQUk7QUFDZCxlQUFPLEVBQUUsT0FBTyxVQUFVLE9BQU8sS0FBSztBQUFBLE1BQ3hDO0FBQ0EsWUFBTSxJQUFJLEtBQUssSUFBSSxJQUFJLE9BQU8sTUFBTSxHQUFHO0FBQ3ZDLGFBQU8sRUFBRSxPQUFPLFVBQVUsT0FBTyxPQUFPLElBQUksS0FBSztBQUFBLElBQ25EO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFDUixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLFFBQVEsS0FBSyxJQUFJO0FBR3ZCLGVBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxNQUFNLEtBQUs7QUFDbkMsZ0JBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxDQUFDLEVBQUUsQ0FBQztBQUNoQyxnQkFBTSxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQzNCLGdCQUFNLElBQUksS0FBSyxRQUFRLElBQUk7QUFFM0IsY0FBSSxLQUFLLFNBQVMsVUFBVSxLQUFLLFNBQVMsWUFBWSxLQUFLLFNBQVMsUUFBUTtBQUMxRSxrQkFBTSxPQUFPLEtBQUssV0FBVyxLQUFLLElBQUk7QUFDdEMsY0FBRSxVQUFVLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFDbEMsY0FBRSxTQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUFBLFVBQ3pDO0FBR0EsZUFBSyxLQUFLLFNBQVMsVUFBVyxLQUFLLFNBQVMsVUFBVSxLQUFLLGFBQWEsWUFBYSxLQUFLLE9BQU8sSUFBSTtBQUNuRyxrQkFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxRQUFRLEVBQUU7QUFDL0MsaUJBQUssZUFBZSxHQUFHLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxNQUFNLEtBQUssT0FBTyxPQUFPLFFBQVEsSUFBSTtBQUNwRixpQkFBSyxlQUFlLEdBQUcsSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxPQUFPLE9BQU8sUUFBUSxJQUFJO0FBQUEsVUFDdEY7QUFHQSxjQUFJLEtBQUssU0FBUyxVQUFVLEtBQUssT0FBTyxJQUFJO0FBQzFDLGtCQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxPQUFPLE1BQU0sRUFBRTtBQUM5QyxjQUFFLFVBQVUsS0FBSyxVQUFVLE9BQU8sT0FBTyxJQUFJO0FBQzdDLHFCQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixvQkFBTSxLQUFLLElBQUksTUFBTSxPQUFPLElBQUk7QUFDaEMsb0JBQU0sUUFBUSxLQUFLLFVBQVUsSUFBSSxJQUFJLE1BQU0sSUFBSTtBQUMvQyxnQkFBRSxVQUFVO0FBQ1osZ0JBQUUsT0FBTyxJQUFJLEtBQUssTUFBTSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUksQ0FBQztBQUNoRCxnQkFBRSxPQUFPLElBQUksS0FBSyxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQy9DLGdCQUFFLE9BQU8sSUFBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLElBQUksS0FBSyxJQUFJLENBQUM7QUFDaEQsZ0JBQUUsV0FBVztBQUFBLFlBQ2Y7QUFBQSxVQUNGO0FBR0EsZ0JBQU0sTUFBTSxLQUFLLGVBQWUsQ0FBQyxJQUFJLENBQUM7QUFDdEMsY0FBSSxLQUFLO0FBRVAsa0JBQU0sU0FBUyxNQUFNLFdBQVcsS0FBSyxDQUFDLE1BQU0sRUFBRSxRQUFRLEtBQUssRUFBRSxRQUFRLENBQUM7QUFDdEUsZ0JBQUksUUFBUTtBQUNWLGtCQUFJLFdBQVcsS0FBSztBQUFBLFlBQ3RCLE9BQU87QUFDTCxrQkFBSSxXQUFXLElBQUksRUFBRSxRQUFRLEdBQUcsS0FBSyxNQUFNLEtBQUssSUFBSSxDQUFDLE1BQUc7QUFBQSxZQUMxRDtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLGlCQUFXLE9BQU8sS0FBSyxJQUFJLFFBQVE7QUFDakMsY0FBTSxLQUFLLEtBQUssU0FBUyxJQUFJLEtBQUssT0FBTztBQUN6QyxjQUFNLEtBQUssS0FBSyxTQUFTLElBQUksS0FBSyxPQUFPO0FBQ3pDLGNBQU0sS0FBSyxLQUFLLFNBQVMsSUFBSSxLQUFLLE9BQU87QUFDekMsY0FBTSxLQUFLLEtBQUssU0FBUyxJQUFJLEtBQUssT0FBTztBQUV6QyxjQUFNLFVBQVUsS0FBSyxJQUFJLGlCQUFpQjtBQUMxQyxjQUFNLFVBQVUsSUFBSSxZQUNoQixXQUNBLFVBQ0EsV0FDQTtBQUNKLGNBQU0sU0FBUyxJQUFJLFlBQVksTUFBTSxPQUFPLEtBQUssSUFBSSxpQkFBaUI7QUFFdEUsVUFBRSxVQUFVLE9BQU8sU0FBUyxLQUFLLElBQUksTUFBTSxPQUFPLElBQUksWUFBWSxHQUFHLENBQUM7QUFDdEUsY0FBTSxRQUFRO0FBQ2QsY0FBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixjQUFNLE1BQU0sS0FBSyxNQUFNO0FBQ3ZCLGNBQU0sUUFBUSxDQUFDLEtBQUs7QUFDcEIsY0FBTSxRQUFRLEtBQUs7QUFDbkIsVUFBRSxVQUFVO0FBQ1osaUJBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksWUFBWSxNQUFNO0FBQzVFLGdCQUFNLEtBQUssS0FBSyxLQUFLLElBQUksUUFBUTtBQUNqQyxnQkFBTSxLQUFLLEtBQUssS0FBSyxJQUFJLFFBQVE7QUFDakMsY0FBSSxNQUFNLEVBQUcsR0FBRSxPQUFPLElBQUksRUFBRTtBQUFBLGNBQ3ZCLEdBQUUsT0FBTyxJQUFJLEVBQUU7QUFBQSxRQUN0QjtBQUNBLFVBQUUsV0FBVztBQUdiLFlBQUksSUFBSSxXQUFXO0FBQ2pCLFlBQUUsVUFBVSxVQUFVLEdBQUc7QUFDekIsWUFBRSxXQUFXLElBQUksSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLFVBQVUsRUFBRSxJQUFJLEdBQUc7QUFBQSxRQUM1RDtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssSUFBSSxpQkFBaUIsTUFBTTtBQUNsQyxjQUFNLEtBQUssTUFBTSxVQUFVLFVBQVUsS0FBSyxNQUFNLFFBQVEsT0FBTyxLQUFLLE1BQU0sUUFBUTtBQUNsRixVQUFFLFVBQVUsVUFBVSxLQUFLLElBQUksaUJBQWlCLElBQUk7QUFDcEQsVUFBRSxXQUFXLElBQUksSUFBSSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsQ0FBQyxJQUFJLEVBQUU7QUFBQSxNQUM1RDtBQUdBLGlCQUFXLEtBQUssS0FBSyxXQUFXO0FBQzlCLGNBQU0sUUFBUSxLQUFLLElBQUssRUFBRSxPQUFPLEVBQUUsVUFBVyxLQUFLLEVBQUU7QUFDckQsVUFBRSxVQUFVLEVBQUUsT0FBTyxRQUFRLEdBQUc7QUFDaEMsVUFBRSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxNQUFNO0FBQy9CLFlBQUksRUFBRSxTQUFTLFFBQVE7QUFFckIsWUFBRSxVQUFVLEtBQUssVUFBVSxRQUFRLElBQUk7QUFDdkMsWUFBRSxZQUFZLEVBQUUsSUFBSSxHQUFHLEVBQUUsSUFBSSxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQztBQUM1QyxZQUFFLFlBQVksRUFBRSxJQUFJLEdBQUcsRUFBRSxJQUFJLEdBQUcsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDO0FBQUEsUUFDOUM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsZUFDTixHQUNBLElBQ0EsSUFDQSxLQUNBLE9BQ007QUFDTixVQUFJLE1BQU0sRUFBRztBQUNiLFFBQUUsVUFBVSxLQUFLLFVBQVUsS0FBSztBQUNoQyxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLE1BQU8sSUFBSSxLQUFLLEtBQU07QUFDNUIsY0FBTSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDM0IsY0FBTSxLQUFLLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDM0IsVUFBRSxZQUFZLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLEtBQUssRUFBRTtBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsVUFBSSxDQUFDLEtBQUssYUFBYSxLQUFLLGFBQWM7QUFFMUMsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRLEtBQUssVUFBVSxLQUFLLEtBQUssVUFBVSxHQUFHO0FBQ3BFLFVBQUksQ0FBQyxRQUFRLEtBQUssU0FBUyxPQUFRO0FBRW5DLFlBQU0sSUFBSSxLQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUs7QUFDdkMsWUFBTSxJQUFJLEtBQUssUUFBUSxLQUFLLE1BQU0sS0FBSztBQUN2QyxZQUFNLFlBQVksS0FBSyxJQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUssS0FBSyxLQUFLLFlBQVksS0FBSyxLQUFLLGFBQWEsS0FBSztBQUNyRyxZQUFNLE1BQU0sWUFBWSxXQUFXO0FBRW5DLFFBQUUsVUFBVSxHQUFHLEtBQUssSUFBSTtBQUN4QixRQUFFLGtCQUFrQixJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssV0FBVyxHQUFHLEtBQUssV0FBVyxHQUFHLENBQUM7QUFBQSxJQUMzRTtBQUFBO0FBQUEsSUFHTyxlQUFlLFNBQXVCO0FBQzNDLFdBQUssSUFBSSxLQUFLLFNBQVMsSUFBSTtBQUMzQixVQUFJLEtBQUssSUFBSSxPQUFPLENBQUMsS0FBSyxjQUFjO0FBQ3RDLGFBQUssY0FBYztBQUFBLE1BQ3JCO0FBQ0EsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxjQUFjO0FBQ25CLFdBQUssaUJBQWlCO0FBQUEsSUFDeEI7QUFBQSxJQUVPLFVBQVUsR0FBa0I7QUFDakMsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLGlCQUFpQixLQUFhLEtBQWEsS0FBNEI7QUFDNUUsWUFBTSxLQUFLLEtBQUssSUFBSSxjQUFjLEtBQUssS0FBSyxHQUFHO0FBQy9DLFVBQUksSUFBSTtBQUNOLGFBQUssZ0JBQWdCO0FBQ3JCLGFBQUssY0FBYztBQUNuQixhQUFLLGlCQUFpQjtBQUFBLE1BQ3hCO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGlCQUF1QjtBQUM1QixXQUFLLElBQUksVUFBVTtBQUNuQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFVBQUksQ0FBQyxPQUFPLEtBQU07QUFDbEIsWUFBTSxRQUFzQixLQUFLLElBQUksZ0JBQWdCO0FBQ3JELFlBQU0sT0FBTyxLQUFLLFNBQVMsSUFBSSxVQUFVO0FBQ3pDLFlBQU0sYUFBYSxPQUNmLE9BQU8sT0FBTyxLQUFLLFlBQVksRUFBRSxPQUFPLENBQUMsR0FBRyxNQUFNLElBQUksR0FBRyxDQUFDLElBQzFEO0FBRUosYUFBTyxLQUFLLFFBQVE7QUFBQSxRQUNsQixRQUFRLEtBQUssZUFBZSxhQUFhO0FBQUEsUUFDekMsT0FBTyxhQUFhLE1BQU0sS0FBSyxJQUFJLGVBQWU7QUFBQSxRQUNsRCxPQUFPO0FBQUEsUUFDUCxPQUFPLEtBQUssSUFBSSxNQUFNO0FBQUEsUUFDdEIsYUFBYSxLQUFLLElBQUksZUFBZTtBQUFBLFFBQ3JDLFFBQVEsS0FBSyxJQUFJLE1BQU07QUFBQSxRQUN2QixjQUFjLEtBQUs7QUFBQSxRQUNuQixhQUFhLEtBQUssSUFBSTtBQUFBLFFBQ3RCLGNBQWMsS0FBSyxJQUFJLGNBQ25CLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxjQUFjLEtBQUssSUFBSSxZQUFZLElBQ3hEO0FBQUEsUUFDSjtBQUFBLFFBQ0EsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxpQkFBaUIsS0FBSyxDQUFDO0FBQUEsVUFDMUMsR0FBRyxLQUFLLE1BQU0sS0FBSyxpQkFBaUIsS0FBSyxDQUFDO0FBQUEsUUFDNUM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBSXhrREEsTUFBQUMsaUJBQW1CO0FBZVosTUFBTSxhQUFOLGNBQXlCLGVBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ25DO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsUUFBdUIsQ0FBQztBQUFBLElBQ3hCLFdBQW9CO0FBQUEsSUFDcEIsZ0JBQWtFO0FBQUEsSUFDbEUsVUFBa0I7QUFBQSxJQUUxQixjQUFjO0FBQ1osWUFBTSxZQUFZO0FBQUEsSUFDcEI7QUFBQSxJQUVPLE9BQWE7QUFDbEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssVUFBVTtBQUNmLFdBQUssUUFBUSxDQUFDO0FBQUEsSUFDaEI7QUFBQSxJQUVPLFNBQWU7QUFDcEIsV0FBSyxTQUFTLElBQUksVUFBVSxPQUFPO0FBQ25DLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLE1BQU0sU0FBUztBQUFBLE1BQzdCO0FBRUEsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLElBQUksS0FBSyxNQUFNO0FBRXJCLFdBQUssS0FBSyxLQUFLLElBQUksTUFBTSxJQUFJLEdBQUcsSUFBSSxHQUFHLFVBQVUsRUFBRSxVQUFVLEdBQUc7QUFDaEUsV0FBSyxhQUFhLEtBQUssSUFDcEIsVUFBVSxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxRQUFVLElBQUksRUFDNUMsVUFBVSxHQUFHO0FBRWhCLFdBQUssYUFBYSxLQUFLLElBQUksU0FBUztBQUNwQyxXQUFLLFVBQVUsR0FBRyxDQUFDO0FBRW5CLFdBQUssWUFBWSxLQUFLLElBQUksTUFBTSxJQUFJLEtBQUssSUFBSSxNQUFNLFdBQVcsRUFBRSxVQUFVLEtBQUssQ0FBQztBQUVoRixXQUFLLGNBQWMsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzFDLFdBQUssUUFBUSxHQUFHLENBQUM7QUFDakIsV0FBSyxZQUFZLEdBQUcsQ0FBQztBQUVyQixXQUFLLGdCQUFnQixDQUFDLGFBQWtDO0FBQ3RELFlBQUksQ0FBQyxLQUFLLE1BQU0sU0FBUyxZQUFZLEVBQUc7QUFDeEMsYUFBSyxZQUFZLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFBQSxNQUNsRDtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBRzFDLFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxZQUFZLEtBQUssZUFBZSxDQUFDLENBQUM7QUFDdEYsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFlBQVksS0FBSyxlQUFlLENBQUMsQ0FBQztBQUd0RixXQUFLLE1BQU0sS0FBSyxlQUFlLE1BQU07QUFDbkMsY0FBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsZUFBTyxrQkFBa0I7QUFBQSxNQUMzQixDQUFDO0FBRUQsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQzNDLGVBQUssZ0JBQWdCO0FBQUEsUUFDdkI7QUFDQSxhQUFLLE1BQU0sVUFBVSxtQkFBbUI7QUFBQSxNQUMxQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsaUJBQXlCO0FBQy9CLFlBQU0sT0FBTyxLQUFLLFNBQVMsSUFBSSxVQUFVO0FBQ3pDLFVBQUksQ0FBQyxLQUFNLFFBQU87QUFDbEIsaUJBQVcsT0FBTyxRQUFRO0FBQ3hCLFlBQUksQ0FBQyxLQUFLLGFBQWEsSUFBSSxFQUFFLEVBQUcsUUFBTyxJQUFJO0FBQUEsTUFDN0M7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsVUFBVSxHQUFXLEdBQWlCO0FBQzVDLFdBQUssUUFBUSxDQUFDO0FBQ2QsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxPQUFPLElBQUksS0FBSyxTQUFTO0FBQy9CLGFBQUssTUFBTSxLQUFLO0FBQUEsVUFDZCxHQUFHLFNBQVMsU0FBUyxLQUFLLE9BQU8sS0FBSyxJQUFJLE9BQU8sSUFBSSxNQUFNLEtBQUssT0FBTyxLQUFLLElBQUk7QUFBQSxVQUNoRixHQUFHLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDbkIsSUFBSSxTQUFTLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUN0RSxJQUFJLFNBQVMsU0FBUyxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUssRUFBRSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDdkUsR0FBRyxTQUFTLFNBQVMsSUFBSSxLQUFLLE9BQU8sSUFBSSxNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNyRTtBQUFBLFVBQ0EsT0FBTyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxRQUFRLEdBQVcsR0FBaUI7QUFDMUMsV0FBSyxZQUFZLFVBQVUsSUFBSTtBQUMvQixZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFDL0IsWUFBTSxLQUFLLElBQUk7QUFHZixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksSUFBSSxVQUFVLE1BQU0sR0FBRztBQUNwRCxZQUFNLFVBQVUsVUFBVSxNQUFNO0FBQ2hDLFlBQU0sVUFBVSxVQUFVLElBQUksT0FBTyxJQUFJO0FBRXpDLFlBQU0sU0FBUyxLQUFLLElBQ2pCLFNBQVMsRUFDVCxVQUFVLFFBQVUsSUFBSSxFQUN4QixnQkFBZ0IsS0FBSyxVQUFVLElBQUksR0FBRyxVQUFVLFVBQVUsSUFBSSxHQUFHLFNBQVMsU0FBUyxFQUFFO0FBQ3hGLFlBQU0sU0FBUyxLQUFLLElBQ2pCLFNBQVMsRUFDVCxVQUFVLFNBQVUsSUFBSSxFQUN4QixnQkFBZ0IsS0FBSyxVQUFVLEdBQUcsVUFBVSxVQUFVLEdBQUcsU0FBUyxTQUFTLEVBQUUsRUFDN0UsVUFBVSxHQUFHLFVBQVUsQ0FBQyxFQUN4QixrQkFBa0IsS0FBSyxVQUFVLEdBQUcsVUFBVSxVQUFVLEdBQUcsU0FBUyxTQUFTLEVBQUU7QUFFbEYsWUFBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxJQUFJLFdBQVcsVUFBVSxLQUFLLEtBQUsseUJBQXlCO0FBQUEsUUFDaEUsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssSUFBSSxXQUFXLFVBQVUsS0FBSyxLQUFLLHFEQUEyQztBQUFBLFFBQ2xGLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLFlBQVksSUFBSSxDQUFDLFFBQVEsUUFBUSxXQUFXLE9BQU8sQ0FBQztBQUd6RCxZQUFNLE9BQU8sVUFBVSxNQUFNO0FBQzdCLFlBQU0sT0FBTyxVQUFVLEtBQUs7QUFDNUIsWUFBTSxPQUFPLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFFdEMsWUFBTSxlQUFlLEtBQUssSUFBSSxVQUFVLElBQUksSUFBSTtBQUNoRCxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLENBQUMsVUFBbUI7QUFDbEMsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVLFNBQVUsSUFBSTtBQUM5QixjQUFNLGdCQUFnQixDQUFDLE9BQU8sR0FBRyxDQUFDLE9BQU8sSUFBSSxHQUFHLE1BQU0sTUFBTSxFQUFFO0FBQzlELGNBQU0sVUFBVSxRQUFRLFdBQVcsVUFBVSxDQUFDO0FBQzlDLGNBQU0sZ0JBQWdCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxFQUFFO0FBQzFELGNBQU0sVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUM5QixjQUFNLGtCQUFrQixDQUFDLE9BQU8sR0FBRyxDQUFDLE9BQU8sR0FBRyxNQUFNLE1BQU0sRUFBRTtBQUFBLE1BQzlEO0FBQ0EsY0FBUSxLQUFLO0FBRWIsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxHQUFHLEdBQUcsa0JBQWtCO0FBQUEsUUFDNUIsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLG1CQUFhLElBQUksQ0FBQyxPQUFPLFFBQVEsQ0FBQztBQUNsQyxtQkFBYSxRQUFRLE1BQU0sSUFBSTtBQUMvQixtQkFBYSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFbkQsbUJBQWEsR0FBRyxlQUFlLE1BQU07QUFDbkMsZ0JBQVEsSUFBSTtBQUNaLHFCQUFhLFNBQVMsSUFBSTtBQUFBLE1BQzVCLENBQUM7QUFDRCxtQkFBYSxHQUFHLGNBQWMsTUFBTTtBQUNsQyxnQkFBUSxLQUFLO0FBQ2IscUJBQWEsU0FBUyxDQUFHO0FBQUEsTUFDM0IsQ0FBQztBQUNELG1CQUFhLEdBQUcsZUFBZSxNQUFNO0FBQ25DLGFBQUssWUFBWSxLQUFLLGVBQWUsQ0FBQztBQUFBLE1BQ3hDLENBQUM7QUFFRCxXQUFLLFlBQVksSUFBSSxZQUFZO0FBR2pDLFlBQU0sT0FBTyxLQUFLLFNBQVMsSUFBSSxVQUFVO0FBQ3pDLFlBQU0sUUFBUSxVQUFVLEtBQUs7QUFDN0IsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLE1BQU0sVUFBVSxJQUFJO0FBQzFCLFlBQU0sU0FBUyxPQUFPLFNBQVMsU0FBUyxPQUFPLFNBQVMsS0FBSztBQUM3RCxZQUFNLFNBQVMsS0FBSyxTQUFTLElBQUksUUFBUTtBQUN6QyxZQUFNLFNBQVMsVUFBVSxJQUFJLE1BQU8sSUFBSTtBQUN4QyxZQUFNLGNBQWMsQ0FBQyxjQUFjLGNBQWMsYUFBYSxlQUFlLGFBQWE7QUFFMUYsYUFBTyxRQUFRLENBQUMsS0FBSyxRQUFRO0FBQzNCLGNBQU0sS0FBSyxTQUFTLE9BQU8sUUFBUTtBQUNuQyxjQUFNLFFBQVEsTUFBTSxhQUFhLElBQUksRUFBRSxLQUFLO0FBQzVDLGNBQU0sT0FBTyxLQUFLLElBQUksVUFBVSxJQUFJLE1BQU07QUFDMUMsY0FBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLGNBQU0sWUFDSixJQUFJLFVBQVUsV0FDVixVQUNBLElBQUksVUFBVSxXQUNkLFdBQ0E7QUFFTixjQUFNLFdBQVcsQ0FBQyxVQUFtQjtBQUNuQyxhQUFHLE1BQU07QUFDVCxhQUFHLFVBQVUsUUFBUSxVQUFXLFNBQVUsSUFBSTtBQUM5QyxhQUFHLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUMzRCxhQUFHLFVBQVUsR0FBRyxRQUFRLFdBQVcsV0FBVyxDQUFDO0FBQy9DLGFBQUcsa0JBQWtCLENBQUMsUUFBUSxHQUFHLENBQUMsUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQUEsUUFDL0Q7QUFDQSxpQkFBUyxLQUFLO0FBRWQsY0FBTSxTQUFTLEtBQUssSUFDakIsS0FBSyxHQUFHLFVBQVUsTUFBTSxLQUFLLE1BQU0sSUFBSSxFQUFFLElBQUk7QUFBQSxVQUM1QyxZQUFZO0FBQUEsVUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFVBQzdCLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsY0FBTSxTQUFTLEtBQUssSUFDakIsS0FBSyxHQUFHLFVBQVUsSUFBSSxHQUFHLFlBQVksR0FBRyxLQUFLLElBQUksY0FBYztBQUFBLFVBQzlELFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixjQUFNLFVBQVUsU0FBSSxPQUFPLEtBQUssSUFBSSxTQUFJLE9BQU8sSUFBSSxLQUFLO0FBQ3hELGNBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssR0FBRyxVQUFVLEtBQUssSUFBSSxTQUFTO0FBQUEsVUFDbkMsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPLFFBQVEsSUFBSSxZQUFZO0FBQUEsUUFDakMsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixhQUFLLElBQUksQ0FBQyxJQUFJLFFBQVEsUUFBUSxPQUFPLENBQUM7QUFDdEMsYUFBSyxRQUFRLE9BQU8sS0FBSztBQUN6QixhQUFLLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUMzQyxhQUFLLEdBQUcsZUFBZSxNQUFNO0FBQzNCLG1CQUFTLElBQUk7QUFDYixlQUFLLFNBQVMsSUFBSTtBQUFBLFFBQ3BCLENBQUM7QUFDRCxhQUFLLEdBQUcsY0FBYyxNQUFNO0FBQzFCLG1CQUFTLEtBQUs7QUFDZCxlQUFLLFNBQVMsQ0FBRztBQUFBLFFBQ25CLENBQUM7QUFDRCxhQUFLLEdBQUcsZUFBZSxNQUFNO0FBQzNCLGVBQUssWUFBWSxJQUFJLEVBQUU7QUFBQSxRQUN6QixDQUFDO0FBRUQsYUFBSyxZQUFZLElBQUksSUFBSTtBQUFBLE1BQzNCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxZQUFZLEdBQVcsR0FBaUI7QUFDOUMsWUFBTSxTQUFTLElBQUksS0FBSyxHQUFHO0FBQzNCLFlBQU0sU0FBUyxJQUFJLEtBQUssR0FBRztBQUMzQixZQUFNLFFBQVEsS0FBSyxJQUFJLFFBQVEsTUFBTTtBQUNyQyxXQUFLLEdBQUcsWUFBWSxJQUFJLEdBQUcsSUFBSSxDQUFDLEVBQUUsU0FBUyxLQUFLO0FBQ2hELFdBQUssV0FBVyxZQUFZLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxRQUFRLEdBQUcsQ0FBQztBQUV0RCxZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFDL0IsWUFBTSxZQUFZLEtBQUssSUFBSSxNQUFPLEtBQUssVUFBVSxPQUFPLFFBQVMsR0FBRztBQUNwRSxXQUFLLFVBQ0YsWUFBWSxLQUFLLFVBQVUsT0FBTyxPQUFPLEtBQUssVUFBVSxPQUFPLEtBQUssRUFDcEUsU0FBUyxTQUFTLEVBQ2xCLFdBQVcsS0FBSyxHQUFHO0FBRXRCLFdBQUssUUFBUSxHQUFHLENBQUM7QUFBQSxJQUNuQjtBQUFBLElBRVEsWUFBWSxTQUF1QjtBQUN6QyxVQUFJLEtBQUssU0FBVTtBQUNuQixXQUFLLFdBQVc7QUFDaEIsWUFBTSxRQUFRLEtBQUssU0FBUyxJQUFJLE9BQU87QUFDdkMsYUFBTyxrQkFBa0I7QUFDekIsYUFBTyxVQUFVO0FBQ2pCLFdBQUssTUFBTSxNQUFNLGFBQWEsRUFBRSxRQUFRLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxXQUFXO0FBQ2hCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUdyQixVQUFJLEtBQUssV0FBVztBQUNsQixhQUFLLFVBQVUsU0FBUyxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSSxHQUFHO0FBQUEsTUFDNUQ7QUFFQSxXQUFLLFdBQVcsTUFBTTtBQUN0QixpQkFBVyxLQUFLLEtBQUssT0FBTztBQUMxQixVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFlBQUksRUFBRSxTQUFTLFFBQVE7QUFDckIsY0FBSSxFQUFFLElBQUksSUFBSSxJQUFJO0FBQ2hCLGNBQUUsSUFBSTtBQUNOLGNBQUUsSUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQUEsVUFDN0I7QUFDQSxjQUFJLEVBQUUsSUFBSSxFQUFHLEdBQUUsSUFBSSxJQUFJO0FBQ3ZCLGNBQUksRUFBRSxJQUFJLElBQUksSUFBSyxHQUFFLElBQUk7QUFDekIsZUFBSyxXQUFXLFVBQVUsVUFBVSxFQUFFLEtBQUs7QUFDM0MsZUFBSyxXQUFXLFdBQVcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFBQSxRQUMxQyxPQUFPO0FBQ0wsY0FBSSxFQUFFLElBQUksS0FBSztBQUNiLGNBQUUsSUFBSSxJQUFJO0FBQ1YsY0FBRSxJQUFJLElBQUksTUFBTSxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQUEsVUFDdkM7QUFDQSxlQUFLLFdBQVcsVUFBVSxVQUFVLEVBQUUsUUFBUSxJQUFJO0FBQ2xELGVBQUssV0FBVyxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsUUFDMUM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBUnJVQSxXQUFTLCtCQUErQkMsT0FBeUI7QUFDL0QsVUFBTSxRQUFTQSxNQUFLLFVBQWtCO0FBQ3RDLFVBQU0sWUFBWSxPQUFPLFVBQVUscUJBQXFCO0FBQ3hELFVBQU0sV0FBVyxPQUFPLFVBQVUsb0JBQW9CO0FBQ3RELFFBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxTQUFTLGlCQUFrQjtBQUMxRCxhQUFTLG1CQUFtQjtBQUM1QixVQUFNLFVBQVUsU0FBUztBQUN6QixhQUFTLE1BQU0sU0FBcUIsS0FBVSxJQUFTLElBQVM7QUFDOUQsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsT0FBTyxPQUFPO0FBQUEsSUFDZCxRQUFRLE9BQU87QUFBQSxJQUNmLGlCQUFpQjtBQUFBLElBQ2pCLE9BQU87QUFBQSxNQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksU0FBUztBQUFBLElBQ3hDLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQ0QsVUFBc0I7QUFDL0IsdUNBQStCQSxLQUFJO0FBQ25DLGNBQU0sU0FBU0EsTUFBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTyxNQUFNLGNBQWM7QUFDM0IsaUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUssTUFBTTtBQUVuQyxNQUFNLFNBQXFCO0FBQUEsSUFDekIsT0FBTztBQUFBLE1BQ0wsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsT0FBTyxDQUFDO0FBQUEsTUFDUixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLElBQ3ZCO0FBQUEsSUFDQSxJQUFJLFNBQXVCO0FBQ3pCLFlBQU0sU0FBUyxLQUFLLE1BQU0sU0FBUyxXQUFXO0FBQzlDLFVBQUksVUFBVSxPQUFPLE1BQU0sU0FBUyxHQUFHO0FBQ3JDLGVBQU8sZUFBZSxPQUFPO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFjO0FBQ1osWUFBTSxTQUFTLEtBQUssTUFBTSxTQUFTLFdBQVc7QUFDOUMsVUFBSSxVQUFVLE9BQU8sTUFBTSxTQUFTLEdBQUc7QUFDckMsZUFBTyxVQUFVLElBQUk7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQWU7QUFDYixZQUFNLFNBQVMsS0FBSyxNQUFNLFNBQVMsV0FBVztBQUM5QyxVQUFJLFVBQVUsT0FBTyxNQUFNLFNBQVMsR0FBRztBQUNyQyxlQUFPLFVBQVUsS0FBSztBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLElBQ0EsV0FBVyxTQUF1QjtBQUNoQyxVQUFJLEtBQUssTUFBTSxTQUFTLFlBQVksR0FBRztBQUNyQyxhQUFLLE1BQU0sS0FBSyxZQUFZO0FBQUEsTUFDOUI7QUFDQSxXQUFLLE1BQU0sTUFBTSxhQUFhLEVBQUUsUUFBUSxDQUFDO0FBQUEsSUFDM0M7QUFBQSxJQUNBLGNBQWMsS0FBYSxLQUFhLEtBQTRCO0FBQ2xFLFlBQU0sU0FBUyxLQUFLLE1BQU0sU0FBUyxXQUFXO0FBQzlDLFVBQUksVUFBVSxPQUFPLE1BQU0sU0FBUyxHQUFHO0FBQ3JDLGVBQU8sT0FBTyxpQkFBaUIsS0FBSyxLQUFLLEdBQUc7QUFBQSxNQUM5QztBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFDQSxjQUFvQjtBQUNsQixZQUFNLFNBQVMsS0FBSyxNQUFNLFNBQVMsV0FBVztBQUM5QyxVQUFJLFVBQVUsT0FBTyxNQUFNLFNBQVMsR0FBRztBQUNyQyxlQUFPLGVBQWU7QUFBQSxNQUN4QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsU0FBTyxPQUFPOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJ0IiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImdhbWUiLCAiUGhhc2VyIl0KfQo=
