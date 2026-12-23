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

  // ../tmp/pf-build-phaser-shim-bhGWXG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bhGWXG/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var AudioController = class {
    soundMgr = null;
    bgm = null;
    muted = false;
    unlocked = false;
    attach(scene, muted) {
      this.soundMgr = scene.sound;
      this.muted = muted;
      this.soundMgr.mute = muted;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      if (!this.soundMgr) return;
      if (this.soundMgr.locked) {
        this.soundMgr.once(import_phaser.default.Sound.Events.UNLOCKED, () => {
          this.ensureBgmPlaying();
        });
      } else {
        this.ensureBgmPlaying();
      }
    }
    ensureBgmPlaying() {
      if (!this.soundMgr || !this.unlocked) return;
      if (!this.bgm && this.soundMgr.game.cache.audio.exists("studio_bgm")) {
        this.bgm = this.soundMgr.add("studio_bgm", {
          loop: true,
          volume: 0.28
        });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    play(key, volume = 0.55) {
      if (this.muted || !this.soundMgr) return;
      if (!this.soundMgr.game.cache.audio.exists(key)) return;
      try {
        this.soundMgr.play(key, { volume });
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.soundMgr) {
        this.soundMgr.mute = muted;
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.unlockAndStartBgm();
        this.play("sfx_ui", 0.4);
      }
      return this.muted;
    }
  };
  var audio = new AudioController();

  // src/platform.ts
  var SAVE_KEY = "acoustic_architect_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    muted: false,
    unlockedLevel: 1,
    levelStars: {},
    bestDb: {}
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return {
        ...DEFAULT_SAVE,
        levelStars: {},
        bestDb: {}
      };
    }
    const obj = raw;
    const levelStars = {};
    if (obj.levelStars && typeof obj.levelStars === "object") {
      for (const [k, v] of Object.entries(obj.levelStars)) {
        const id = Number(k);
        if (Number.isFinite(id) && typeof v === "number" && Number.isFinite(v)) {
          levelStars[id] = Math.max(0, Math.min(3, Math.floor(v)));
        }
      }
    }
    const bestDb = {};
    if (obj.bestDb && typeof obj.bestDb === "object") {
      for (const [k, v] of Object.entries(obj.bestDb)) {
        const id = Number(k);
        if (Number.isFinite(id) && typeof v === "number" && Number.isFinite(v)) {
          bestDb[id] = Math.max(0, Math.min(120, v));
        }
      }
    }
    const unlockedLevel = typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(4, Math.floor(obj.unlockedLevel))) : 1;
    return {
      schemaVersion: 1,
      muted: Boolean(obj.muted),
      unlockedLevel,
      levelStars,
      bestDb
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 900));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        return sanitizeSave(raw);
      } catch {
        return sanitizeSave(memoryStore.get(SAVE_KEY));
      }
    }
    try {
      const str = window.localStorage.getItem(SAVE_KEY);
      if (str) return sanitizeSave(JSON.parse(str));
    } catch {
    }
    return sanitizeSave(memoryStore.get(SAVE_KEY));
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    memoryStore.set(SAVE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function totalMetronomes(save) {
    return Object.values(save.levelStars).reduce((sum, s) => sum + (Number.isFinite(s) ? s : 0), 0);
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getData()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser2.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const barBg = this.add.rectangle(cx, cy + 16, 260, 14, 1977400).setStrokeStyle(2, 4546936);
      const barFill = this.add.rectangle(cx - 126, cy + 16, 4, 8, 4379848).setOrigin(0, 0.5);
      const label = this.add.text(cx, cy - 14, "CALIBRATING STUDIO...", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "18px",
        color: "#dbe8f4"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 252 * val);
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("studio_bg", "assets/backgrounds/studio_bg.png");
      this.load.image("amp_guitar", "assets/sprites/amp_guitar.png");
      this.load.image("drum_kit", "assets/sprites/drum_kit.png");
      this.load.image("bass_stack", "assets/sprites/bass_stack.png");
      this.load.image("vocal_mic", "assets/sprites/vocal_mic.png");
      this.load.image("library_shelf", "assets/sprites/library_shelf.png");
      this.load.image("architect", "assets/sprites/architect.png");
      this.load.image("golden_metronome", "assets/sprites/golden_metronome.png");
      this.load.audio("studio_bgm", "assets/audio/studio_bgm.mp3");
      this.load.audio("sfx_place", "assets/audio/sfx_place.wav");
      this.load.audio("sfx_remove", "assets/audio/sfx_remove.wav");
      this.load.audio("sfx_rotate", "assets/audio/sfx_rotate.wav");
      this.load.audio("sfx_ui", "assets/audio/sfx_ui.wav");
      this.load.audio("sfx_test_sweep", "assets/audio/sfx_test_sweep.wav");
      this.load.audio("sfx_resonance_clear", "assets/audio/sfx_resonance_clear.wav");
      this.load.audio("sfx_win", "assets/audio/sfx_win.wav");
      this.load.audio("sfx_fail", "assets/audio/sfx_fail.wav");
    }
    create() {
      this.registry.set("saveData", { ...DEFAULT_SAVE, levelStars: {}, bestDb: {} });
      const finishBoot = (save) => {
        this.registry.set("saveData", save);
        audio.attach(this, save.muted);
        this.scene.start("TitleScene");
      };
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      Promise.all([
        fontsReady.catch(() => void 0),
        loadSaveData().catch(() => ({ ...DEFAULT_SAVE, levelStars: {}, bestDb: {} }))
      ]).then(([, save]) => {
        finishBoot(save);
      });
    }
  };

  // src/scenes/StudioScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var MATERIALS = {
    tile: {
      id: "tile",
      name: "Hard Tile",
      shortName: "Tile (Clear)",
      cost: 0,
      color: 6452357,
      accentColor: 10269124,
      description: "Default studio tile. Reflects echoes back inside; lets bass & mids leak.",
      bestFor: "Reflects echoes (Default)",
      coeffs: {
        low: { reflect: 0.2, transmit: 0.78, absorb: 0.02 },
        mid: { reflect: 0.3, transmit: 0.68, absorb: 0.02 },
        high: { reflect: 0.4, transmit: 0.58, absorb: 0.02 }
      }
    },
    foam: {
      id: "foam",
      name: "Acoustic Foam",
      shortName: "Foam Wedge",
      cost: 40,
      color: 2849400,
      accentColor: 5431508,
      description: "Porous pyramid wedges. Strongly absorbs high-frequency chatter & cymbals.",
      bestFor: "Absorbs HIGH freq",
      coeffs: {
        low: { reflect: 0.24, transmit: 0.48, absorb: 0.28 },
        mid: { reflect: 0.14, transmit: 0.06, absorb: 0.8 },
        high: { reflect: 0.04, transmit: 6e-3, absorb: 0.954 }
      }
    },
    drywall: {
      id: "drywall",
      name: "Dense Drywall",
      shortName: "Drywall",
      cost: 60,
      color: 12745544,
      accentColor: 16037500,
      description: "High-mass gypsum barrier. Blocks low bass transmission through shared walls.",
      bestFor: "Blocks LOW bass",
      coeffs: {
        low: { reflect: 0.6, transmit: 0.01, absorb: 0.39 },
        mid: { reflect: 0.52, transmit: 0.035, absorb: 0.445 },
        high: { reflect: 0.56, transmit: 0.03, absorb: 0.41 }
      }
    },
    airgap: {
      id: "airgap",
      name: "Double-Pane Gap",
      shortName: "Air Gap",
      cost: 75,
      color: 3903170,
      accentColor: 9298687,
      description: "Decoupled dual-pane air cavity. Stops mid & bass transmission cleanly.",
      bestFor: "Stops MID + LOW",
      coeffs: {
        low: { reflect: 0.3, transmit: 0.018, absorb: 0.682 },
        mid: { reflect: 0.18, transmit: 7e-3, absorb: 0.813 },
        high: { reflect: 0.2, transmit: 0.01, absorb: 0.79 }
      }
    },
    diffuser: {
      id: "diffuser",
      name: "Angled Diffuser",
      shortName: "Diffuser",
      cost: 55,
      color: 14261030,
      accentColor: 16769149,
      description: "Rotatable cedar slats. Redirects rays away from walls & clears Corner Resonance.",
      bestFor: "Redirects & Clears Traps",
      rotatable: true,
      coeffs: {
        low: { reflect: 0.72, transmit: 0.035, absorb: 0.245 },
        mid: { reflect: 0.76, transmit: 0.025, absorb: 0.215 },
        high: { reflect: 0.7, transmit: 0.025, absorb: 0.275 }
      }
    }
  };
  var PLACEABLE_MATERIALS = ["foam", "drywall", "airgap", "diffuser", "tile"];
  var METRONOME_UPGRADES = [
    {
      id: "gold_backing",
      name: "Gold-Leaf Foam Backing",
      requiredMetronomes: 3,
      description: "+6% extra absorption on all Acoustic Foam panels."
    },
    {
      id: "precision_rail",
      name: "Precision Diffuser Rail",
      requiredMetronomes: 6,
      description: "+$40 bonus architectural budget on every level."
    },
    {
      id: "master_seal",
      name: "Master Acoustic Door Seal",
      requiredMetronomes: 9,
      description: "-2.0 dB noise floor reduction at the Library sensor."
    }
  ];
  var LEVELS = [
    {
      id: 1,
      title: "Level 1: Acoustic Warm-Up",
      subtitle: "Vocal & Guitar Rehearsal",
      briefing: "High-frequency vocals and mid-range guitar are leaking into the library. Line the shared wall with Foam & Air Gaps!",
      targetDb: 35,
      budget: 340,
      timeLimitSec: 120,
      studioCols: 5,
      studioRows: 5,
      libraryCols: 3,
      twoStarDb: 30,
      threeStarDb: 26,
      sources: [
        {
          id: "vocals",
          name: "Vocal Mic",
          spriteKey: "vocal_mic",
          u: 2.2,
          v: 1.5,
          powerDb: 74,
          bands: { low: 0.12, mid: 0.45, high: 0.95 },
          rayCount: 16
        },
        {
          id: "guitar",
          name: "Guitar Amp",
          spriteKey: "amp_guitar",
          u: 2.8,
          v: 3.4,
          powerDb: 76,
          bands: { low: 0.22, mid: 0.92, high: 0.62 },
          rayCount: 16
        }
      ],
      traps: []
    },
    {
      id: 2,
      title: "Level 2: Low-End Rumble",
      subtitle: "Bass Stack & Studio Drums",
      briefing: "Foam alone cannot stop deep bass! Use Dense Drywall & Double-Pane Air Gaps to block low-frequency rumble.",
      targetDb: 35,
      budget: 440,
      timeLimitSec: 140,
      studioCols: 5,
      studioRows: 5,
      libraryCols: 3,
      twoStarDb: 30,
      threeStarDb: 26.5,
      sources: [
        {
          id: "bass",
          name: "Bass Stack",
          spriteKey: "bass_stack",
          u: 1.8,
          v: 3.5,
          powerDb: 82,
          bands: { low: 1, mid: 0.42, high: 0.14 },
          rayCount: 16
        },
        {
          id: "drums",
          name: "Drum Kit",
          spriteKey: "drum_kit",
          u: 2.9,
          v: 1.7,
          powerDb: 83,
          bands: { low: 0.78, mid: 0.55, high: 0.88 },
          rayCount: 16
        }
      ],
      traps: []
    },
    {
      id: 3,
      title: "Level 3: Corner Echoes",
      subtitle: "Band Practice + Corner Resonance",
      briefing: "A harmonic Resonance Trap is shimmering in the upper shared corner (+13 dB)! Place & rotate an Angled Diffuser nearby to clear it.",
      targetDb: 35,
      budget: 520,
      timeLimitSec: 160,
      studioCols: 5,
      studioRows: 5,
      libraryCols: 3,
      twoStarDb: 30.5,
      threeStarDb: 27,
      sources: [
        {
          id: "guitar",
          name: "Guitar Amp",
          spriteKey: "amp_guitar",
          u: 2.3,
          v: 3.6,
          powerDb: 78,
          bands: { low: 0.28, mid: 0.95, high: 0.65 },
          rayCount: 16
        },
        {
          id: "bass",
          name: "Bass Stack",
          spriteKey: "bass_stack",
          u: 1.5,
          v: 1.6,
          powerDb: 81,
          bands: { low: 0.95, mid: 0.35, high: 0.15 },
          rayCount: 16
        },
        {
          id: "vocals",
          name: "Vocal Mic",
          spriteKey: "vocal_mic",
          u: 3.3,
          v: 2.4,
          powerDb: 75,
          bands: { low: 0.12, mid: 0.55, high: 0.92 },
          rayCount: 14
        }
      ],
      traps: [
        {
          id: "trap_ne",
          label: "NE Corner Harmonic",
          u: 5,
          v: 5,
          band: "mid",
          boostDb: 13,
          adjacentSlotIds: ["backRight_4", "shared_4"],
          clearingAngles: {
            backRight_4: [0, 1],
            shared_4: [2, 3]
          }
        }
      ]
    },
    {
      id: 4,
      title: "Level 4: Downtown Finale",
      subtitle: "Full Quartet + Dual Resonance",
      briefing: "Quiet hours start soon! Silence a full 4-piece band and clear BOTH corner resonance traps before the library clock hits zero.",
      targetDb: 35,
      budget: 640,
      timeLimitSec: 180,
      studioCols: 5,
      studioRows: 5,
      libraryCols: 3,
      twoStarDb: 31,
      threeStarDb: 27.5,
      sources: [
        {
          id: "drums",
          name: "Drum Kit",
          spriteKey: "drum_kit",
          u: 1.6,
          v: 2.7,
          powerDb: 84,
          bands: { low: 0.8, mid: 0.55, high: 0.88 },
          rayCount: 14
        },
        {
          id: "bass",
          name: "Bass Stack",
          spriteKey: "bass_stack",
          u: 1.5,
          v: 4,
          powerDb: 83,
          bands: { low: 1, mid: 0.38, high: 0.12 },
          rayCount: 14
        },
        {
          id: "guitar",
          name: "Guitar Amp",
          spriteKey: "amp_guitar",
          u: 3.2,
          v: 3.6,
          powerDb: 79,
          bands: { low: 0.25, mid: 0.94, high: 0.65 },
          rayCount: 14
        },
        {
          id: "vocals",
          name: "Vocal Mic",
          spriteKey: "vocal_mic",
          u: 3.1,
          v: 1.3,
          powerDb: 76,
          bands: { low: 0.12, mid: 0.58, high: 0.95 },
          rayCount: 14
        }
      ],
      traps: [
        {
          id: "trap_ne",
          label: "Upper Shared Harmonic",
          u: 5,
          v: 5,
          band: "low",
          boostDb: 11,
          adjacentSlotIds: ["backRight_4", "shared_4"],
          clearingAngles: {
            backRight_4: [0, 1],
            shared_4: [2, 3]
          }
        },
        {
          id: "trap_se",
          label: "Lower Shared Harmonic",
          u: 5,
          v: 0,
          band: "high",
          boostDb: 10,
          adjacentSlotIds: ["frontLeft_4", "shared_0"],
          clearingAngles: {
            frontLeft_4: [2, 3],
            shared_0: [0, 1]
          }
        }
      ]
    }
  ];

  // src/acoustics.ts
  var BANDS = ["low", "mid", "high"];
  var DIFFUSER_ANGLES_RAD = [-0.66, -0.26, 0.26, 0.66];
  var DIFFUSER_ANGLE_LABELS = ["-38\xB0", "-15\xB0", "+15\xB0", "+38\xB0"];
  function createLevelSlots(level) {
    const cols = level.studioCols;
    const rows = level.studioRows;
    const slots = [];
    for (let i = 0; i < rows; i++) {
      slots.push({
        id: `backLeft_${i}`,
        side: "backLeft",
        index: i,
        u1: 0,
        v1: i,
        u2: 0,
        v2: i + 1,
        nx: 1,
        ny: 0,
        material: "tile",
        angleIndex: 1
      });
    }
    for (let i = 0; i < cols; i++) {
      slots.push({
        id: `backRight_${i}`,
        side: "backRight",
        index: i,
        u1: i,
        v1: rows,
        u2: i + 1,
        v2: rows,
        nx: 0,
        ny: -1,
        material: "tile",
        angleIndex: 1
      });
    }
    for (let i = 0; i < rows; i++) {
      slots.push({
        id: `shared_${i}`,
        side: "shared",
        index: i,
        u1: cols,
        v1: i,
        u2: cols,
        v2: i + 1,
        nx: -1,
        ny: 0,
        material: "tile",
        angleIndex: 2
      });
    }
    for (let i = 0; i < cols; i++) {
      slots.push({
        id: `frontLeft_${i}`,
        side: "frontLeft",
        index: i,
        u1: i,
        v1: 0,
        u2: i + 1,
        v2: 0,
        nx: 0,
        ny: 1,
        material: "tile",
        angleIndex: 2
      });
    }
    if (level.presetSlots) {
      for (const slot of slots) {
        const preset = level.presetSlots[slot.id];
        if (preset) {
          slot.material = preset.material;
          if (preset.angleIndex !== void 0) slot.angleIndex = preset.angleIndex;
          if (preset.locked) slot.locked = true;
        }
      }
    }
    return slots;
  }
  function intersectRaySegment(ou, ov, du, dv, u1, v1, u2, v2) {
    const su = u2 - u1;
    const sv = v2 - v1;
    const denom = du * sv - dv * su;
    if (Math.abs(denom) < 1e-7) return null;
    const qpx = u1 - ou;
    const qpy = v1 - ov;
    const t = (qpx * sv - qpy * su) / denom;
    const s = (qpx * dv - qpy * du) / denom;
    if (t > 1e-4 && s >= -1e-4 && s <= 1 + 1e-4) {
      return t;
    }
    return null;
  }
  function rotateVec(x, y, angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [x * c - y * s, x * s + y * c];
  }
  function getUpgradeBonuses(metronomeCount) {
    return {
      extraFoamAbsorb: metronomeCount >= 3 ? 0.06 : 0,
      extraBudget: metronomeCount >= 6 ? 40 : 0,
      floorDbReduction: metronomeCount >= 9 ? 2 : 0
    };
  }
  function runAcousticSimulation(level, slots, bonuses) {
    const studioCols = level.studioCols;
    const studioRows = level.studioRows;
    const totalU = studioCols + level.libraryCols;
    const totalV = studioRows;
    const gridEnergy = Array.from(
      { length: totalU },
      () => Array.from({ length: totalV }, () => 0)
    );
    const libBandEnergy = { low: 0, mid: 0, high: 0 };
    const segments = [];
    const slotMap = /* @__PURE__ */ new Map();
    for (const s of slots) slotMap.set(s.id, s);
    const resonances = level.traps.map((trap) => {
      let clearedByDiffuser = false;
      for (const slotId of trap.adjacentSlotIds) {
        const slot = slotMap.get(slotId);
        if (slot && slot.material === "diffuser") {
          const validAngles = trap.clearingAngles[slotId] ?? [0, 1, 2, 3];
          if (validAngles.includes(slot.angleIndex)) {
            clearedByDiffuser = true;
            break;
          }
        }
      }
      return {
        trap,
        active: !clearedByDiffuser,
        clearedByDiffuser,
        intensity: clearedByDiffuser ? 0 : 1
      };
    });
    const depositSegmentEnergy = (u1, v1, u2, v2, energy, band, transmitted) => {
      const dist = Math.hypot(u2 - u1, v2 - v1);
      const steps = Math.max(2, Math.ceil(dist * 3));
      const perStep = energy / (steps + 1);
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const u = u1 + (u2 - u1) * f;
        const v = v1 + (v2 - v1) * f;
        const iu = transmitted ? Math.max(studioCols, Math.min(totalU - 1, Math.floor(u))) : Math.max(0, Math.min(studioCols - 1, Math.floor(u)));
        const iv = Math.max(0, Math.min(totalV - 1, Math.floor(v)));
        gridEnergy[iu][iv] += perStep * (transmitted ? 1.8 : 3.2);
        if (transmitted) {
          libBandEnergy[band] += perStep * 3.5;
        }
      }
    };
    const MAX_BOUNCES = 3;
    for (const src of level.sources) {
      const baseLinear = Math.pow(10, (src.powerDb - 40) / 10);
      for (const band of BANDS) {
        const weight = src.bands[band];
        if (weight < 0.08) continue;
        const count = src.rayCount;
        const rayEnergyInit = baseLinear * weight / count;
        for (let r = 0; r < count; r++) {
          const bandOffset = band === "low" ? 0.07 : band === "mid" ? 0.19 : 0.31;
          const angle = r / count * Math.PI * 2 + bandOffset;
          let ou = src.u;
          let ov = src.v;
          let du = Math.cos(angle);
          let dv = Math.sin(angle);
          let energy = rayEnergyInit;
          let amp = Math.min(1, weight);
          for (let bounce = 0; bounce <= MAX_BOUNCES; bounce++) {
            if (amp < 0.04 || energy < 1e-4) break;
            let bestT = Infinity;
            let hitSlot = null;
            for (const slot of slots) {
              const dot = du * slot.nx + dv * slot.ny;
              if (dot >= -1e-4) continue;
              const t = intersectRaySegment(ou, ov, du, dv, slot.u1, slot.v1, slot.u2, slot.v2);
              if (t !== null && t < bestT) {
                bestT = t;
                hitSlot = slot;
              }
            }
            if (!hitSlot || !Number.isFinite(bestT)) break;
            const hu = ou + du * bestT;
            const hv = ov + dv * bestT;
            const distFactor = 1 / (1 + 0.12 * bestT);
            const segEnergy = energy * distFactor;
            const isShared = hitSlot.side === "shared";
            if (r % 2 === 0 || isShared && bounce <= 1) {
              segments.push({
                u1: ou,
                v1: ov,
                u2: hu,
                v2: hv,
                band,
                amplitude: Math.min(1, amp),
                transmitted: false,
                bounceIndex: bounce
              });
            }
            depositSegmentEnergy(ou, ov, hu, hv, segEnergy, band, false);
            const mat = MATERIALS[hitSlot.material];
            const baseCoeff = mat.coeffs[band];
            const absorbBonus = hitSlot.material === "foam" ? bonuses.extraFoamAbsorb : 0;
            const reflectCoeff = Math.max(0.03, baseCoeff.reflect - absorbBonus * 0.5);
            const transmitCoeff = Math.max(0.02, baseCoeff.transmit - absorbBonus * 0.5);
            if (isShared) {
              const transAmp = amp * Math.sqrt(transmitCoeff);
              const transEnergy = segEnergy * transmitCoeff;
              const libLen = Math.min(level.libraryCols - 0.15, (totalU - hu) / Math.max(0.25, du));
              const lu = Math.min(totalU - 0.08, hu + du * libLen);
              const lv = Math.max(0.1, Math.min(totalV - 0.1, hv + dv * libLen));
              if (transAmp > 0.045) {
                segments.push({
                  u1: hu,
                  v1: hv,
                  u2: lu,
                  v2: lv,
                  band,
                  amplitude: Math.min(1, transAmp),
                  transmitted: true,
                  bounceIndex: bounce + 1
                });
              }
              depositSegmentEnergy(hu, hv, lu, lv, transEnergy * 1.45, band, true);
            }
            let nx = hitSlot.nx;
            let ny = hitSlot.ny;
            if (hitSlot.material === "diffuser") {
              const tilt = DIFFUSER_ANGLES_RAD[hitSlot.angleIndex % DIFFUSER_ANGLES_RAD.length];
              [nx, ny] = rotateVec(nx, ny, tilt);
            }
            const dotN = du * nx + dv * ny;
            let rdu = du - 2 * dotN * nx;
            let rdv = dv - 2 * dotN * ny;
            const rLen = Math.hypot(rdu, rdv) || 1;
            rdu /= rLen;
            rdv /= rLen;
            if (rdu * hitSlot.nx + rdv * hitSlot.ny <= 0.05) {
              rdu = hitSlot.nx * 0.75 + rdu * 0.25;
              rdv = hitSlot.ny * 0.75 + rdv * 0.25;
              const l2 = Math.hypot(rdu, rdv) || 1;
              rdu /= l2;
              rdv /= l2;
            }
            ou = hu + hitSlot.nx * 0.02;
            ov = hv + hitSlot.ny * 0.02;
            du = rdu;
            dv = rdv;
            energy = segEnergy * reflectCoeff;
            amp = amp * Math.sqrt(reflectCoeff);
          }
        }
      }
    }
    let resonanceBoostDbTotal = 0;
    for (const res of resonances) {
      if (!res.active) continue;
      resonanceBoostDbTotal += res.trap.boostDb;
      const cu = Math.min(totalU - 1, Math.max(0, Math.floor(res.trap.u - 0.1)));
      const cv = Math.min(totalV - 1, Math.max(0, Math.floor(res.trap.v - 0.1)));
      const boostEnergy = Math.pow(10, (res.trap.boostDb + 20) / 10);
      gridEnergy[cu][cv] += boostEnergy * 1.8;
      if (cu + 1 < totalU) {
        gridEnergy[cu + 1][cv] += boostEnergy * 0.85;
      }
      libBandEnergy[res.trap.band] += boostEnergy * 1.1;
    }
    const heatmap = Array.from(
      { length: totalU },
      () => Array.from({ length: totalV }, () => 18)
    );
    let studioPeakDb = 20;
    let libEnergySum = 0;
    let libCells = 0;
    for (let u = 0; u < totalU; u++) {
      for (let v = 0; v < totalV; v++) {
        const e = gridEnergy[u][v];
        let db = 16 + 10 * Math.log10(1 + e * 0.85);
        if (u >= studioCols) {
          db = Math.max(18, db - bonuses.floorDbReduction);
          libEnergySum += Math.pow(10, db / 10);
          libCells++;
        } else {
          studioPeakDb = Math.max(studioPeakDb, db);
        }
        heatmap[u][v] = Math.min(92, Math.max(18, db));
      }
    }
    const avgLibEnergy = libCells > 0 ? libEnergySum / libCells : 100;
    let libraryDb = 10 * Math.log10(Math.max(1, avgLibEnergy));
    if (resonanceBoostDbTotal > 0) {
      libraryDb += resonanceBoostDbTotal * 0.72;
    }
    libraryDb = Math.max(19, Math.min(88, Number(libraryDb.toFixed(1))));
    const libraryBandDb = {
      low: Math.max(
        18,
        Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.low * 0.25) - bonuses.floorDbReduction)
      ),
      mid: Math.max(
        18,
        Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.mid * 0.25) - bonuses.floorDbReduction)
      ),
      high: Math.max(
        18,
        Math.min(82, 16 + 10 * Math.log10(1 + libBandEnergy.high * 0.25) - bonuses.floorDbReduction)
      )
    };
    return {
      segments,
      heatmap,
      gridU: totalU,
      gridV: totalV,
      libraryDb,
      libraryBandDb,
      studioDb: Number(studioPeakDb.toFixed(1)),
      resonances,
      activeResonanceCount: resonances.filter((r) => r.active).length
    };
  }
  function calculateBudgetSpent(slots) {
    let spent = 0;
    for (const s of slots) {
      if (!s.locked) {
        spent += MATERIALS[s.material].cost;
      }
    }
    return spent;
  }

  // src/iso.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  function isoToScreen(u, v, z, cfg) {
    return new import_phaser3.default.Math.Vector2(
      cfg.originX + (u + v) * cfg.halfW,
      cfg.originY + (u - v) * cfg.halfH - z
    );
  }
  function screenToIso(x, y, cfg) {
    const dx = (x - cfg.originX) / cfg.halfW;
    const dy = (y - cfg.originY) / cfg.halfH;
    return {
      u: (dx + dy) * 0.5,
      v: (dx - dy) * 0.5
    };
  }
  function bandColorHex(band) {
    switch (band) {
      case "low":
        return 16732120;
      // Deep magenta bass
      case "mid":
        return 16755251;
      // Warm amber mids
      case "high":
        return 3732223;
    }
  }
  function dbToHeatmapColor(db) {
    if (db < 28) return 1936632;
    if (db < 35) return 2279831;
    if (db < 44) return 15320120;
    if (db < 56) return 15891758;
    return 15087979;
  }
  function dbToCssColor(db) {
    if (db < 28) return "#42c6ff";
    if (db < 35) return "#38e8a8";
    if (db < 44) return "#ffd24d";
    if (db < 56) return "#ff8838";
    return "#ff4b72";
  }
  function formatTime(seconds) {
    const clamped = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  }

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser4.default.Scene {
    level;
    slots = [];
    simResult;
    selectedMaterial = "foam";
    hoveredSlotId = null;
    lastEditedSlotId = null;
    inspectDb = null;
    showHeatmap = true;
    // Timers & state
    timeLeft = 120;
    animTime = 0;
    testRunning = false;
    testProgress = 0;
    modalOpen = false;
    prevActiveResonances = 0;
    toastMessage = "";
    toastTimer = 0;
    isPaused = false;
    unsubscribeAutoSave;
    resizeHandler;
    // Layers & display objects
    bgImage;
    floorGraphics;
    heatmapGraphics;
    wallGraphics;
    rayGraphics;
    shimmerGraphics;
    roomLabelGroup;
    propContainer;
    hudContainer;
    modalContainer;
    // Live HUD references updated every frame / sim
    timerText;
    budgetText;
    dbValueText;
    inspectText;
    meterFillGraphics;
    toastBg;
    toastText;
    resonanceBadgeText;
    resonanceBadgeBg;
    // Prop sprites for subtle pulse during sound test
    sourceSprites = [];
    architectSprite;
    constructor() {
      super({ key: "StudioScene" });
    }
    init(data) {
      const reqId = data?.levelId ?? 1;
      this.level = LEVELS.find((l) => l.id === reqId) ?? LEVELS[0];
      this.slots = createLevelSlots(this.level);
      this.selectedMaterial = this.level.id === 2 ? "drywall" : "foam";
      this.hoveredSlotId = null;
      this.lastEditedSlotId = null;
      this.inspectDb = null;
      this.showHeatmap = true;
      this.timeLeft = this.level.timeLimitSec;
      this.animTime = 0;
      this.testRunning = false;
      this.testProgress = 0;
      this.modalOpen = false;
      this.toastMessage = "";
      this.toastTimer = 0;
      this.isPaused = false;
    }
    create() {
      const save = this.registry.get("saveData");
      audio.attach(this, save.muted);
      this.unsubscribeAutoSave = registerAutoSave(() => this.registry.get("saveData"));
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5);
      this.floorGraphics = this.add.graphics();
      this.heatmapGraphics = this.add.graphics();
      this.roomLabelGroup = this.add.container(0, 0);
      this.wallGraphics = this.add.graphics();
      this.propContainer = this.add.container(0, 0);
      this.rayGraphics = this.add.graphics();
      this.shimmerGraphics = this.add.graphics();
      this.hudContainer = this.add.container(0, 0);
      this.modalContainer = this.add.container(0, 0);
      this.recomputeAcoustics(false);
      this.prevActiveResonances = this.simResult.activeResonanceCount;
      this.buildLayout();
      this.input.on("pointermove", (ptr) => {
        if (this.modalOpen) return;
        this.handlePointerMove(ptr.x, ptr.y);
      });
      this.input.on("pointerdown", (ptr) => {
        audio.unlockAndStartBgm();
        if (this.modalOpen || this.testRunning) return;
        const h = this.scale.height;
        const compact = this.scale.width < 900 || h < 500;
        if (ptr.y < (compact ? 48 : 58) || ptr.y > h - (compact ? 78 : 96)) return;
        this.handleWorldClick(ptr.x, ptr.y, ptr.rightButtonDown());
      });
      this.input.mouse?.disableContextMenu();
      this.input.keyboard?.on("keydown-R", () => {
        if (!this.modalOpen && !this.testRunning) this.rotateActiveDiffuser();
      });
      this.input.keyboard?.on("keydown-ONE", () => this.selectMaterial("foam"));
      this.input.keyboard?.on("keydown-TWO", () => this.selectMaterial("drywall"));
      this.input.keyboard?.on("keydown-THREE", () => this.selectMaterial("airgap"));
      this.input.keyboard?.on("keydown-FOUR", () => this.selectMaterial("diffuser"));
      this.input.keyboard?.on("keydown-FIVE", () => this.selectMaterial("tile"));
      this.input.keyboard?.on("keydown-H", () => this.toggleHeatmap());
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (!this.modalOpen && !this.testRunning) this.startSoundTest();
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (!this.modalOpen && !this.testRunning) this.startSoundTest();
      });
      this.resizeHandler = () => {
        if (this.scene.isActive()) {
          this.buildLayout();
        }
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.unsubscribeAutoSave) this.unsubscribeAutoSave();
      });
      this.syncWindowGameHandle();
      if (window.game) {
        window.game.runTest = () => this.startSoundTest();
        window.game.selectLevel = (id) => this.scene.restart({ levelId: id });
      }
      this.showToast(this.level.briefing, 5.2);
    }
    getEffectiveBudget() {
      const save = this.registry.get("saveData");
      const bonuses = getUpgradeBonuses(totalMetronomes(save));
      return this.level.budget + bonuses.extraBudget;
    }
    getBudgetRemaining() {
      return this.getEffectiveBudget() - calculateBudgetSpent(this.slots);
    }
    getIsoConfig() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      const meterReserve = compact ? 168 : 226;
      const availW = Math.max(320, w - meterReserve - 24);
      const availH = Math.max(200, h - (compact ? 136 : 168));
      const halfW = Math.max(24, Math.min(availW / 12.2, availH / 6.5, 55));
      const halfH = halfW * 0.5;
      const centerX = (w - meterReserve) * 0.5 + 14;
      const originX = centerX - 6.5 * halfW;
      const originY = (compact ? 56 : 70) + availH * 0.46;
      return {
        originX,
        originY,
        halfW,
        halfH,
        wallH: halfH * 2.45
      };
    }
    recomputeAcoustics(checkResonanceToast) {
      const save = this.registry.get("saveData");
      const bonuses = getUpgradeBonuses(totalMetronomes(save));
      this.simResult = runAcousticSimulation(this.level, this.slots, bonuses);
      if (checkResonanceToast && this.simResult.activeResonanceCount < this.prevActiveResonances) {
        audio.play("sfx_resonance_clear", 0.65);
        this.showToast("RESONANCE TRAP CLEARED! Standing wave dispersed.", 3.4);
      }
      this.prevActiveResonances = this.simResult.activeResonanceCount;
      this.syncWindowGameHandle();
    }
    syncWindowGameHandle() {
      if (!window.game) return;
      const save = this.registry.get("saveData");
      const archPos = this.architectSprite ? { x: Math.round(this.architectSprite.x), y: Math.round(this.architectSprite.y) } : { x: 0, y: 0 };
      window.game.state.screen = this.modalOpen && this.timeLeft <= 0 ? "gameover" : "playing";
      window.game.state.level = this.level.id;
      window.game.state.libraryDb = this.simResult.libraryDb;
      window.game.state.targetDb = this.level.targetDb;
      window.game.state.budgetLeft = this.getBudgetRemaining();
      window.game.state.timeLeft = Math.ceil(this.timeLeft);
      window.game.state.activeResonances = this.simResult.activeResonanceCount;
      window.game.state.metronomes = totalMetronomes(save);
      window.game.state.score = Math.max(0, Math.round((70 - this.simResult.libraryDb) * 20));
      window.game.state.lives = 1;
      window.game.state.player = archPos;
    }
    buildLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setScale(bgScale);
      this.drawFloorAndHeatmap();
      this.buildPropsAndLabels();
      this.drawWalls();
      this.buildHud();
      this.updateLiveHudValues();
    }
    drawFloorAndHeatmap() {
      const cfg = this.getIsoConfig();
      const fg = this.floorGraphics;
      const hg = this.heatmapGraphics;
      fg.clear();
      hg.clear();
      const sCols = this.level.studioCols;
      const sRows = this.level.studioRows;
      const totalU = sCols + this.level.libraryCols;
      const slabDepth = Math.round(cfg.halfH * 0.65);
      const cSW = isoToScreen(0, 0, 0, cfg);
      const cSE = isoToScreen(totalU, 0, 0, cfg);
      const cNE = isoToScreen(totalU, sRows, 0, cfg);
      fg.fillStyle(1450283, 1);
      fg.fillPoints(
        [
          cSW,
          cSE,
          new import_phaser4.default.Math.Vector2(cSE.x, cSE.y + slabDepth),
          new import_phaser4.default.Math.Vector2(cSW.x, cSW.y + slabDepth)
        ],
        true
      );
      fg.fillStyle(1055010, 1);
      fg.fillPoints(
        [
          cSE,
          cNE,
          new import_phaser4.default.Math.Vector2(cNE.x, cNE.y + slabDepth),
          new import_phaser4.default.Math.Vector2(cSE.x, cSE.y + slabDepth)
        ],
        true
      );
      for (let u = 0; u < totalU; u++) {
        for (let v = 0; v < sRows; v++) {
          const p0 = isoToScreen(u, v, 0, cfg);
          const p1 = isoToScreen(u + 1, v, 0, cfg);
          const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
          const p3 = isoToScreen(u, v + 1, 0, cfg);
          const isStudio = u < sCols;
          const baseColor = isStudio ? (u + v) % 2 === 0 ? 5389356 : 4731942 : (u + v) % 2 === 0 ? 2111301 : 1781564;
          fg.fillStyle(baseColor, 0.96);
          fg.fillPoints([p0, p1, p2, p3], true);
          fg.lineStyle(1, isStudio ? 2891542 : 1056295, 0.55);
          fg.strokePoints([p0, p1, p2, p3], true);
          if (this.showHeatmap) {
            const db = this.simResult.heatmap[u]?.[v] ?? 20;
            const heatColor = dbToHeatmapColor(db);
            const alpha = isStudio ? 0.34 : 0.42;
            hg.fillStyle(heatColor, alpha);
            hg.fillPoints([p0, p1, p2, p3], true);
          }
        }
      }
      const sh0 = isoToScreen(sCols, 0, 0, cfg);
      const sh1 = isoToScreen(sCols, sRows, 0, cfg);
      fg.lineStyle(3, 5431508, 0.6);
      fg.lineBetween(sh0.x, sh0.y, sh1.x, sh1.y);
    }
    buildPropsAndLabels() {
      const cfg = this.getIsoConfig();
      this.propContainer.removeAll(true);
      this.roomLabelGroup.removeAll(true);
      this.sourceSprites = [];
      const spriteScale = cfg.halfW / 128;
      const studioLblPos = isoToScreen(2.2, -0.55, 0, cfg);
      const libLblPos = isoToScreen(6.5, -0.55, 0, cfg);
      const sharedLblPos = isoToScreen(5, 5.25, cfg.wallH * 0.9, cfg);
      const studioLbl = this.add.text(studioLblPos.x, studioLblPos.y + 8, "REHEARSAL STUDIO", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        color: "#f2cba0",
        backgroundColor: "#141d26cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const libLbl = this.add.text(libLblPos.x, libLblPos.y + 8, "QUIET LIBRARY (<35 dB)", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: "12px",
        color: "#6ff2e4",
        backgroundColor: "#141d26cc",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const sharedLbl = this.add.text(sharedLblPos.x, sharedLblPos.y - 8, "SHARED WALL", {
        fontFamily: "Space Mono, monospace",
        fontSize: "10px",
        color: "#8de2ff",
        backgroundColor: "#101922cc",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      this.roomLabelGroup.add([studioLbl, libLbl, sharedLbl]);
      const items = [];
      for (const src of this.level.sources) {
        const pos = isoToScreen(src.u, src.v, 0, cfg);
        const sp = this.add.image(pos.x, pos.y, src.spriteKey).setOrigin(0.5, 0.85);
        if (src.spriteKey !== "drum_kit") {
          sp.setFlipX(true);
        }
        const scaleMul = src.spriteKey === "drum_kit" ? 1.05 : 0.86;
        sp.setScale(spriteScale * scaleMul);
        this.sourceSprites.push(sp);
        const dominant = src.bands.low >= src.bands.mid && src.bands.low >= src.bands.high ? "low" : src.bands.mid >= src.bands.high ? "mid" : "high";
        const badgeColor = dominant === "low" ? "#ff7ce6" : dominant === "mid" ? "#ffc266" : "#6cf7ff";
        const badge = this.add.text(pos.x, pos.y + 4, `${dominant.toUpperCase()}`, {
          fontFamily: "Space Mono, monospace",
          fontSize: "9px",
          color: badgeColor,
          backgroundColor: "#0e161ecc",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0);
        items.push({ depth: src.u - src.v, sprite: sp, badge });
      }
      const shelf1Pos = isoToScreen(7.45, 4.15, 0, cfg);
      const shelf1 = this.add.image(shelf1Pos.x, shelf1Pos.y, "library_shelf").setOrigin(0.5, 0.86).setScale(spriteScale * 1.02);
      items.push({ depth: 7.45 - 4.15, sprite: shelf1 });
      const shelf2Pos = isoToScreen(7.45, 1.35, 0, cfg);
      const shelf2 = this.add.image(shelf2Pos.x, shelf2Pos.y, "library_shelf").setOrigin(0.5, 0.86).setScale(spriteScale * 1.02);
      items.push({ depth: 7.45 - 1.35, sprite: shelf2 });
      const archPos = isoToScreen(6.25, 2.55, 0, cfg);
      const arch = this.add.image(archPos.x, archPos.y, "architect").setOrigin(0.5, 0.88).setScale(spriteScale * 1.02);
      this.architectSprite = arch;
      items.push({ depth: 6.25 - 2.55, sprite: arch });
      items.sort((a, b) => a.depth - b.depth);
      for (const it of items) {
        this.propContainer.add(it.sprite);
        if (it.badge) this.propContainer.add(it.badge);
      }
    }
    drawWalls() {
      const cfg = this.getIsoConfig();
      const g = this.wallGraphics;
      g.clear();
      const order = [
        ...this.slots.filter((s) => s.side === "backLeft"),
        ...this.slots.filter((s) => s.side === "backRight"),
        ...this.slots.filter((s) => s.side === "shared"),
        ...this.slots.filter((s) => s.side === "frontLeft")
      ];
      for (const slot of order) {
        const mat = MATERIALS[slot.material];
        const isHovered = slot.id === this.hoveredSlotId;
        const isFront = slot.side === "frontLeft";
        const isShared = slot.side === "shared";
        const hMul = isFront ? 0.34 : isShared ? 0.72 : 0.96;
        const wh = cfg.wallH * hMul;
        const b1 = isoToScreen(slot.u1, slot.v1, 0, cfg);
        const b2 = isoToScreen(slot.u2, slot.v2, 0, cfg);
        const t2 = isoToScreen(slot.u2, slot.v2, wh, cfg);
        const t1 = isoToScreen(slot.u1, slot.v1, wh, cfg);
        const fillAlpha = slot.material === "airgap" ? 0.58 : isFront ? 0.88 : 0.94;
        g.fillStyle(mat.color, fillAlpha);
        g.fillPoints([b1, b2, t2, t1], true);
        if (slot.material === "foam") {
          g.lineStyle(1.5, mat.accentColor, 0.75);
          for (let k = 1; k <= 3; k++) {
            const frac = k / 4;
            const m1 = { x: b1.x + (b2.x - b1.x) * frac, y: b1.y + (b2.y - b1.y) * frac };
            const m2 = { x: t1.x + (t2.x - t1.x) * frac, y: t1.y + (t2.y - t1.y) * frac };
            g.lineBetween(m1.x, m1.y, m2.x, m2.y);
          }
          const midL = { x: (b1.x + t1.x) * 0.5, y: (b1.y + t1.y) * 0.5 };
          const midR = { x: (b2.x + t2.x) * 0.5, y: (b2.y + t2.y) * 0.5 };
          g.lineBetween(midL.x, midL.y, midR.x, midR.y);
        } else if (slot.material === "drywall") {
          g.lineStyle(3, mat.accentColor, 0.9);
          g.lineBetween(t1.x, t1.y, t2.x, t2.y);
          const q1 = { x: b1.x + (t1.x - b1.x) * 0.22, y: b1.y + (t1.y - b1.y) * 0.22 };
          const q2 = { x: b2.x + (t2.x - b2.x) * 0.22, y: b2.y + (t2.y - b2.y) * 0.22 };
          g.lineStyle(1.5, 7027227, 0.8);
          g.lineBetween(q1.x, q1.y, q2.x, q2.y);
        } else if (slot.material === "airgap") {
          g.lineStyle(2.5, mat.accentColor, 0.95);
          g.strokePoints([b1, b2, t2, t1], true);
          g.lineStyle(1.5, 14219519, 0.7);
          g.lineBetween(
            b1.x + (b2.x - b1.x) * 0.25,
            b1.y + (b2.y - b1.y) * 0.25 - wh * 0.15,
            b1.x + (b2.x - b1.x) * 0.72,
            b1.y + (b2.y - b1.y) * 0.72 - wh * 0.85
          );
        } else if (slot.material === "diffuser") {
          g.lineStyle(2, 7029776, 0.75);
          for (let k = 1; k <= 2; k++) {
            const frac = k / 3;
            g.lineBetween(
              b1.x + (b2.x - b1.x) * frac,
              b1.y + (b2.y - b1.y) * frac,
              t1.x + (t2.x - t1.x) * frac,
              t1.y + (t2.y - t1.y) * frac
            );
          }
          const midU = (slot.u1 + slot.u2) * 0.5;
          const midV = (slot.v1 + slot.v2) * 0.5;
          const tilt = DIFFUSER_ANGLES_RAD[slot.angleIndex % DIFFUSER_ANGLES_RAD.length];
          const c = Math.cos(tilt);
          const s = Math.sin(tilt);
          const dnx = slot.nx * c - slot.ny * s;
          const dny = slot.nx * s + slot.ny * c;
          const aStart = isoToScreen(midU, midV, wh * 0.45, cfg);
          const aEnd = isoToScreen(midU + dnx * 0.65, midV + dny * 0.65, wh * 0.45, cfg);
          g.lineStyle(3, 16770180, 1);
          g.lineBetween(aStart.x, aStart.y, aEnd.x, aEnd.y);
          g.fillStyle(16770180, 1);
          g.fillCircle(aEnd.x, aEnd.y, 4);
        }
        const borderColor = isHovered ? 16777215 : isShared ? 8320490 : 1450026;
        g.lineStyle(isHovered ? 3 : isShared ? 2 : 1.5, borderColor, isHovered ? 1 : 0.9);
        g.strokePoints([b1, b2, t2, t1], true);
        if (slot.material === "tile" && !slot.locked) {
          const mid = {
            x: (b1.x + b2.x + t1.x + t2.x) * 0.25,
            y: (b1.y + b2.y + t1.y + t2.y) * 0.25
          };
          g.fillStyle(isHovered ? 16777215 : 10271180, isHovered ? 0.95 : 0.45);
          g.fillCircle(mid.x, mid.y, isHovered ? 4 : 2.5);
        }
      }
    }
    findWallSlotAt(x, y) {
      const cfg = this.getIsoConfig();
      let best = null;
      let bestDist = Infinity;
      for (const slot of this.slots) {
        const hMul = slot.side === "frontLeft" ? 0.34 : slot.side === "shared" ? 0.72 : 0.96;
        const wh = cfg.wallH * hMul;
        const midU = (slot.u1 + slot.u2) * 0.5;
        const midV = (slot.v1 + slot.v2) * 0.5;
        const center = isoToScreen(midU, midV, wh * 0.5, cfg);
        const dist = Math.hypot(x - center.x, y - center.y);
        const hitRadius = Math.max(24, cfg.halfW * 0.68);
        if (dist < hitRadius && dist < bestDist) {
          bestDist = dist;
          best = slot;
        }
      }
      return best;
    }
    handlePointerMove(x, y) {
      const cfg = this.getIsoConfig();
      const slot = this.findWallSlotAt(x, y);
      const nextHover = slot ? slot.id : null;
      if (nextHover !== this.hoveredSlotId) {
        this.hoveredSlotId = nextHover;
        this.drawWalls();
      }
      const iso = screenToIso(x, y, cfg);
      const iu = Math.floor(iso.u);
      const iv = Math.floor(iso.v);
      if (iu >= 0 && iu < this.simResult.gridU && iv >= 0 && iv < this.simResult.gridV) {
        this.inspectDb = this.simResult.heatmap[iu][iv];
      } else {
        this.inspectDb = null;
      }
      this.updateLiveHudValues();
    }
    handleWorldClick(x, y, isRightClick) {
      const slot = this.findWallSlotAt(x, y);
      if (!slot) return;
      if (slot.locked) {
        this.showToast("This structural wall segment is locked.", 2);
        return;
      }
      this.lastEditedSlotId = slot.id;
      if (isRightClick || this.selectedMaterial === "tile") {
        if (slot.material !== "tile") {
          slot.material = "tile";
          audio.play("sfx_remove", 0.5);
          this.onSlotsChanged();
        }
        return;
      }
      if (slot.material === "diffuser" && this.selectedMaterial === "diffuser") {
        slot.angleIndex = (slot.angleIndex + 1) % DIFFUSER_ANGLES_RAD.length;
        audio.play("sfx_rotate", 0.55);
        this.showToast(
          `Diffuser rotated to ${DIFFUSER_ANGLE_LABELS[slot.angleIndex]}`,
          1.6
        );
        this.onSlotsChanged();
        return;
      }
      const oldCost = MATERIALS[slot.material].cost;
      const newCost = MATERIALS[this.selectedMaterial].cost;
      const delta = newCost - oldCost;
      if (delta > this.getBudgetRemaining()) {
        audio.play("sfx_fail", 0.4);
        this.showToast(`Not enough budget! Need $${delta} more (clear a tile to refund).`, 2.4);
        return;
      }
      slot.material = this.selectedMaterial;
      if (this.selectedMaterial === "diffuser") {
        slot.angleIndex = slot.index >= 3 ? 0 : 2;
      }
      audio.play("sfx_place", 0.6);
      this.onSlotsChanged();
    }
    rotateActiveDiffuser() {
      const targetId = this.hoveredSlotId ?? this.lastEditedSlotId;
      let slot = targetId ? this.slots.find((s) => s.id === targetId && s.material === "diffuser") : void 0;
      if (!slot) {
        slot = this.slots.find((s) => s.material === "diffuser");
      }
      if (!slot) {
        this.showToast("Place an Angled Diffuser on a wall first, then press R to rotate it.", 2.4);
        return;
      }
      slot.angleIndex = (slot.angleIndex + 1) % DIFFUSER_ANGLES_RAD.length;
      audio.play("sfx_rotate", 0.55);
      this.showToast(`Diffuser angle: ${DIFFUSER_ANGLE_LABELS[slot.angleIndex]}`, 1.6);
      this.onSlotsChanged();
    }
    selectMaterial(mat) {
      this.selectedMaterial = mat;
      audio.play("sfx_ui", 0.4);
      this.buildHud();
      this.updateLiveHudValues();
    }
    toggleHeatmap() {
      this.showHeatmap = !this.showHeatmap;
      audio.play("sfx_ui", 0.4);
      this.drawFloorAndHeatmap();
      this.buildHud();
      this.updateLiveHudValues();
    }
    onSlotsChanged() {
      this.recomputeAcoustics(true);
      this.drawFloorAndHeatmap();
      this.drawWalls();
      this.updateLiveHudValues();
    }
    buildHud() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      this.hudContainer.removeAll(true);
      const topH = compact ? 44 : 52;
      const topBg = this.add.rectangle(w * 0.5, topH * 0.5, w, topH, 989217, 0.92);
      const topBorder = this.add.rectangle(w * 0.5, topH, w, 2, 3495278, 1);
      this.hudContainer.add([topBg, topBorder]);
      const menuX = compact ? 92 : 96;
      const menuBtn = this.makeButton(menuX, topH * 0.5, 76, 32, "MENU", 1912123, 4944012, 13, () => {
        this.scene.start("TitleScene");
      });
      this.hudContainer.add(menuBtn);
      const lvlLabel = compact ? `LVL ${this.level.id}` : this.level.title.toUpperCase();
      const lvlTxt = this.add.text(menuX + 50, topH * 0.5, lvlLabel, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#f4e8d4"
      }).setOrigin(0, 0.5);
      this.hudContainer.add(lvlTxt);
      const centerX = compact ? w * 0.52 : w * 0.54;
      this.timerText = this.add.text(centerX - (compact ? 58 : 74), topH * 0.5, "", {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "13px" : "15px",
        color: "#ffe082"
      }).setOrigin(0.5);
      this.budgetText = this.add.text(centerX + (compact ? 58 : 78), topH * 0.5, "", {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "13px" : "15px",
        color: "#7ef5ea"
      }).setOrigin(0.5);
      this.hudContainer.add([this.timerText, this.budgetText]);
      const heatBtn = this.makeButton(
        w - (compact ? 128 : 148),
        topH * 0.5,
        compact ? 86 : 104,
        32,
        this.showHeatmap ? "HEAT: ON" : "HEAT: OFF",
        this.showHeatmap ? 2123877 : 1912123,
        this.showHeatmap ? 6482904 : 4944012,
        12,
        () => this.toggleHeatmap()
      );
      const muteBtn = this.makeButton(
        w - (compact ? 42 : 48),
        topH * 0.5,
        72,
        32,
        audio.isMuted() ? "MUTE" : "AUDIO",
        1912123,
        4944012,
        12,
        () => {
          const save = this.registry.get("saveData");
          save.muted = audio.toggleMute();
          persistSaveData(save);
          this.buildHud();
          this.updateLiveHudValues();
        }
      );
      this.hudContainer.add([heatBtn, muteBtn]);
      const meterW = compact ? 156 : 206;
      const meterH = compact ? 196 : 246;
      const meterX = w - meterW * 0.5 - 12;
      const meterY = topH + meterH * 0.5 + (compact ? 10 : 18);
      const meterShell = this.add.rectangle(meterX, meterY, meterW, meterH, 1186853, 0.95).setStrokeStyle(2, 4813967);
      const meterHeader = this.add.text(meterX, meterY - meterH * 0.5 + 16, "LIBRARY dB METER", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: compact ? "12px" : "14px",
        color: "#8de2ff"
      }).setOrigin(0.5);
      const screenRect = this.add.rectangle(meterX, meterY - meterH * 0.5 + (compact ? 56 : 64), meterW - 22, compact ? 48 : 58, 659736, 1).setStrokeStyle(1.5, 2902881);
      this.dbValueText = this.add.text(meterX, meterY - meterH * 0.5 + (compact ? 50 : 56), "42.0 dB", {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "22px" : "28px",
        color: "#ffd24d"
      }).setOrigin(0.5);
      const targetLbl = this.add.text(meterX, meterY - meterH * 0.5 + (compact ? 72 : 82), `TARGET < ${this.level.targetDb}.0 dB`, {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "10px" : "11px",
        color: "#9db6c9"
      }).setOrigin(0.5);
      this.meterFillGraphics = this.add.graphics();
      this.inspectText = this.add.text(meterX, meterY + meterH * 0.5 - (compact ? 16 : 20), "HOVER TILE TO INSPECT", {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "9px" : "10px",
        color: "#8aa4b8"
      }).setOrigin(0.5);
      this.hudContainer.add([
        meterShell,
        meterHeader,
        screenRect,
        this.dbValueText,
        targetLbl,
        this.meterFillGraphics,
        this.inspectText
      ]);
      const barW = meterW - 26;
      const barX = meterX - barW * 0.5;
      const bandTop = meterY - meterH * 0.5 + (compact ? 94 : 108) + (compact ? 22 : 28);
      const rowStep = compact ? 18 : 24;
      const bandLabels = [
        { text: "LOW", color: "#ff7ce6" },
        { text: "MID", color: "#ffc266" },
        { text: "HI", color: "#6cf7ff" }
      ];
      bandLabels.forEach((bl, idx) => {
        const ly = bandTop + idx * rowStep + 4;
        const lbl = this.add.text(barX, ly, bl.text, {
          fontFamily: "Space Mono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: bl.color
        }).setOrigin(0, 0.5);
        this.hudContainer.add(lbl);
      });
      if (this.level.traps.length > 0) {
        const badgeY = meterY + meterH * 0.5 + 22;
        this.resonanceBadgeBg = this.add.rectangle(meterX, badgeY, meterW, 28, 3872552, 0.94).setStrokeStyle(1.5, 16735383);
        this.resonanceBadgeText = this.add.text(meterX, badgeY, "", {
          fontFamily: "Space Mono, monospace",
          fontSize: "10px",
          color: "#ffb0cc"
        }).setOrigin(0.5);
        this.hudContainer.add([this.resonanceBadgeBg, this.resonanceBadgeText]);
      } else {
        this.resonanceBadgeBg = void 0;
        this.resonanceBadgeText = void 0;
      }
      const botH = compact ? 74 : 92;
      const botY = h - botH * 0.5;
      const botBg = this.add.rectangle(w * 0.5, botY, w, botH, 989217, 0.95);
      const botTopLine = this.add.rectangle(w * 0.5, h - botH, w, 2, 3495278, 1);
      this.hudContainer.add([botBg, botTopLine]);
      const testW = compact ? 132 : 168;
      const rotW = compact ? 84 : 102;
      const testX = w - testW * 0.5 - 12;
      const rotX = testX - testW * 0.5 - rotW * 0.5 - 8;
      const testBtn = this.makeButton(
        testX,
        botY,
        testW,
        compact ? 50 : 58,
        "RUN TEST",
        1935998,
        7402982,
        compact ? 15 : 18,
        () => this.startSoundTest()
      );
      const rotBtn = this.makeButton(
        rotX,
        botY,
        rotW,
        compact ? 50 : 58,
        "ROTATE (R)",
        6177556,
        16106579,
        compact ? 11 : 13,
        () => this.rotateActiveDiffuser()
      );
      this.hudContainer.add([testBtn, rotBtn]);
      const paletteRight = rotX - rotW * 0.5 - 12;
      const paletteLeft = 12;
      const availPalW = Math.max(240, paletteRight - paletteLeft);
      const cardGap = compact ? 6 : 10;
      const cardW = Math.min(
        compact ? 114 : 148,
        (availPalW - cardGap * (PLACEABLE_MATERIALS.length - 1)) / PLACEABLE_MATERIALS.length
      );
      const cardH = compact ? 58 : 70;
      const compactNames = {
        foam: "Foam",
        drywall: "Drywall",
        airgap: "Air Gap",
        diffuser: "Diffuser",
        tile: "Clear"
      };
      PLACEABLE_MATERIALS.forEach((matId, idx) => {
        const mat = MATERIALS[matId];
        const cx = paletteLeft + cardW * 0.5 + idx * (cardW + cardGap);
        const selected = matId === this.selectedMaterial;
        const card = this.add.container(cx, botY);
        const bg = this.add.rectangle(0, 0, cardW, cardH, selected ? 2111562 : 1450541, 0.98).setStrokeStyle(selected ? 2.5 : 1.5, selected ? mat.accentColor : 3888747);
        const swatch = this.add.rectangle(-cardW * 0.5 + 10, 0, 8, cardH - 12, mat.color).setStrokeStyle(1, mat.accentColor);
        const nameTxt = this.add.text(-cardW * 0.5 + 20, compact ? -14 : -17, compact ? compactNames[matId] : mat.shortName, {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: selected ? "#ffffff" : "#dce8f2"
        }).setOrigin(0, 0.5);
        const costTxt = this.add.text(cardW * 0.5 - 7, compact ? -14 : -17, mat.cost > 0 ? `$${mat.cost}` : "FREE", {
          fontFamily: "Space Mono, monospace",
          fontSize: compact ? "10px" : "11px",
          color: mat.cost > 0 ? "#ffe082" : "#7ef5ea"
        }).setOrigin(1, 0.5);
        const descTxt = this.add.text(-cardW * 0.5 + 22, compact ? 10 : 12, mat.bestFor, {
          fontFamily: "Space Mono, monospace",
          fontSize: compact ? "9px" : "10px",
          color: "#9db7ca",
          wordWrap: { width: cardW - 28 }
        }).setOrigin(0, 0.5);
        card.add([bg, swatch, nameTxt, costTxt, descTxt]);
        bg.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          audio.unlockAndStartBgm();
          this.selectMaterial(matId);
        });
        this.hudContainer.add(card);
      });
      const toastY = topH + 26;
      this.toastBg = this.add.rectangle(w * 0.5 - (compact ? 60 : 80), toastY, Math.min(w - 220, 580), 40, 1055782, 0.92).setStrokeStyle(1.5, 5431508).setVisible(this.toastTimer > 0);
      this.toastText = this.add.text(w * 0.5 - (compact ? 60 : 80), toastY, this.toastMessage, {
        fontFamily: "Space Mono, monospace",
        fontSize: compact ? "10px" : "12px",
        color: "#e8f7f5",
        align: "center",
        wordWrap: { width: Math.min(w - 240, 550) }
      }).setOrigin(0.5).setVisible(this.toastTimer > 0);
      this.hudContainer.add([this.toastBg, this.toastText]);
    }
    updateLiveHudValues() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      const topH = compact ? 44 : 52;
      const meterW = compact ? 156 : 206;
      const meterH = compact ? 196 : 246;
      const meterX = w - meterW * 0.5 - 12;
      const meterY = topH + meterH * 0.5 + (compact ? 10 : 18);
      if (this.timerText) {
        this.timerText.setText(`QUIET HRS ${formatTime(this.timeLeft)}`);
        this.timerText.setColor(this.timeLeft <= 25 ? "#ff5c7c" : "#ffe082");
      }
      if (this.budgetText) {
        const rem = this.getBudgetRemaining();
        this.budgetText.setText(`BUDGET $${rem}`);
        this.budgetText.setColor(rem < 40 ? "#ffaa44" : "#7ef5ea");
      }
      const db = this.simResult.libraryDb;
      if (this.dbValueText) {
        this.dbValueText.setText(`${db.toFixed(1)} dB`);
        this.dbValueText.setColor(dbToCssColor(db));
      }
      if (this.inspectText) {
        if (this.inspectDb !== null) {
          this.inspectText.setText(`INSPECT: ${this.inspectDb.toFixed(1)} dB`);
          this.inspectText.setColor(dbToCssColor(this.inspectDb));
        } else {
          this.inspectText.setText("CLICK WALL TO BUILD");
          this.inspectText.setColor("#8aa4b8");
        }
      }
      if (this.resonanceBadgeBg && this.resonanceBadgeText) {
        const active = this.simResult.activeResonanceCount;
        if (active > 0) {
          this.resonanceBadgeBg.setFillStyle(3872552, 0.94).setStrokeStyle(1.5, 16735383);
          this.resonanceBadgeText.setText(`! ${active} RESONANCE TRAP${active > 1 ? "S" : ""}`).setColor("#ffb0cc");
        } else {
          this.resonanceBadgeBg.setFillStyle(1323821, 0.94).setStrokeStyle(1.5, 3729576);
          this.resonanceBadgeText.setText("\u2713 RESONANCE CLEARED").setColor("#7cf5c7");
        }
      }
      if (this.meterFillGraphics) {
        const mg = this.meterFillGraphics;
        mg.clear();
        const barW = meterW - 26;
        const barX = meterX - barW * 0.5;
        const barY = meterY - meterH * 0.5 + (compact ? 94 : 108);
        const barH = 12;
        mg.fillStyle(725787, 1);
        mg.fillRect(barX, barY, barW, barH);
        const norm = import_phaser4.default.Math.Clamp((db - 18) / (75 - 18), 0, 1);
        mg.fillStyle(dbToHeatmapColor(db), 1);
        mg.fillRect(barX, barY, barW * norm, barH);
        const targetNorm = import_phaser4.default.Math.Clamp((this.level.targetDb - 18) / (75 - 18), 0, 1);
        const tx = barX + barW * targetNorm;
        mg.lineStyle(2, 16777215, 0.95);
        mg.lineBetween(tx, barY - 3, tx, barY + barH + 3);
        const bands = [
          { key: "low", label: "LOW" },
          { key: "mid", label: "MID" },
          { key: "high", label: "HI" }
        ];
        const bandTop = barY + (compact ? 22 : 28);
        const rowStep = compact ? 18 : 24;
        bands.forEach((b, idx) => {
          const y = bandTop + idx * rowStep;
          const bDb = this.simResult.libraryBandDb[b.key];
          const bNorm = import_phaser4.default.Math.Clamp((bDb - 18) / (68 - 18), 0.04, 1);
          const color = bandColorHex(b.key);
          mg.fillStyle(725787, 1);
          mg.fillRect(barX + 30, y, barW - 30, 8);
          mg.fillStyle(color, 0.92);
          mg.fillRect(barX + 30, y, (barW - 30) * bNorm, 8);
        });
      }
    }
    showToast(msg, duration = 2.6) {
      this.toastMessage = msg;
      this.toastTimer = duration;
      if (this.toastBg && this.toastText) {
        this.toastText.setText(msg);
        this.toastBg.setVisible(true);
        this.toastText.setVisible(true);
      }
    }
    startSoundTest() {
      if (this.testRunning || this.modalOpen) return;
      audio.unlockAndStartBgm();
      audio.play("sfx_test_sweep", 0.6);
      this.testRunning = true;
      this.testProgress = 0;
      this.showToast("Running Acoustic Sweep Test...", 1.7);
    }
    completeSoundTest() {
      this.testRunning = false;
      this.testProgress = 0;
      const db = this.simResult.libraryDb;
      const passed = db < this.level.targetDb;
      if (passed) {
        audio.play("sfx_win", 0.7);
        let stars = 1;
        if (db <= this.level.twoStarDb) stars = 2;
        if (db <= this.level.threeStarDb && this.simResult.activeResonanceCount === 0) stars = 3;
        const save = this.registry.get("saveData");
        const prevStars = totalMetronomes(save);
        save.levelStars[this.level.id] = Math.max(save.levelStars[this.level.id] ?? 0, stars);
        const prevBest = save.bestDb[this.level.id];
        save.bestDb[this.level.id] = prevBest === void 0 ? db : Math.min(prevBest, db);
        if (this.level.id < LEVELS.length) {
          save.unlockedLevel = Math.max(save.unlockedLevel, this.level.id + 1);
        }
        this.registry.set("saveData", save);
        persistSaveData(save);
        const newStars = totalMetronomes(save);
        const unlockedUpgrade = METRONOME_UPGRADES.find(
          (u) => prevStars < u.requiredMetronomes && newStars >= u.requiredMetronomes
        );
        this.showResultModal(true, stars, unlockedUpgrade?.name);
      } else {
        audio.play("sfx_fail", 0.65);
        const { low, mid, high } = this.simResult.libraryBandDb;
        let tip = `Still too loud (${db.toFixed(1)} dB >= ${this.level.targetDb} dB). `;
        if (this.simResult.activeResonanceCount > 0) {
          tip += "Clear the shimmering Corner Resonance Trap with a rotated Diffuser!";
        } else if (low >= mid && low >= high) {
          tip += "LOW bass is leaking \u2014 add Dense Drywall or Air Gaps on the shared wall!";
        } else if (high >= mid) {
          tip += "HIGH frequency chatter is leaking \u2014 add Acoustic Foam Wedges!";
        } else {
          tip += "MID frequencies are leaking \u2014 use Double-Pane Air Gaps on the shared wall!";
        }
        this.showToast(tip, 5);
      }
      this.syncWindowGameHandle();
    }
    showResultModal(passed, stars = 0, unlockedUpgradeName) {
      this.modalOpen = true;
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      const scrim = this.add.rectangle(w * 0.5, h * 0.5, w, h, 593943, 0.72).setInteractive();
      const cardW = Math.min(w - 36, 480);
      const cardH = compact ? 290 : 340;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const card = this.add.rectangle(cx, cy, cardW, cardH, 1253162, 0.98).setStrokeStyle(3, passed ? 4974792 : 16735356);
      const heading = this.add.text(
        cx,
        cy - cardH * 0.5 + 34,
        passed ? "STUDIO CERTIFIED QUIET!" : "QUIET HOURS EXCEEDED",
        {
          fontFamily: "Chakra Petch, sans-serif",
          fontSize: compact ? "22px" : "26px",
          color: passed ? "#6cf7de" : "#ff7590"
        }
      ).setOrigin(0.5);
      const dbReadout = this.add.text(
        cx,
        cy - cardH * 0.5 + 72,
        `Library Sensor: ${this.simResult.libraryDb.toFixed(1)} dB  (Target < ${this.level.targetDb}.0 dB)`,
        {
          fontFamily: "Space Mono, monospace",
          fontSize: compact ? "12px" : "14px",
          color: "#e5eff7"
        }
      ).setOrigin(0.5);
      this.modalContainer.add([scrim, card, heading, dbReadout]);
      if (passed) {
        const spacing = 68;
        for (let i = 0; i < 3; i++) {
          const mx = cx + (i - 1) * spacing;
          const my = cy - 12;
          const icon = this.add.image(mx, my, "golden_metronome").setScale(0.24);
          if (i >= stars) {
            icon.setAlpha(0.22).setTint(4610153);
          }
          this.modalContainer.add(icon);
        }
        const subMsg = unlockedUpgradeName ? `NEW UPGRADE UNLOCKED: ${unlockedUpgradeName}!` : stars === 3 ? "Pristine Acoustic Rating! All 3 Golden Metronomes earned!" : `Drop below ${this.level.threeStarDb} dB for 3 Golden Metronomes.`;
        const subText = this.add.text(cx, cy + 52, subMsg, {
          fontFamily: "Space Mono, monospace",
          fontSize: compact ? "11px" : "12px",
          color: unlockedUpgradeName ? "#ffe082" : "#9cc2d9",
          align: "center",
          wordWrap: { width: cardW - 44 }
        }).setOrigin(0.5);
        this.modalContainer.add(subText);
      } else {
        const failText = this.add.text(
          cx,
          cy + 4,
          "The downtown library closed for Quiet Hours before the studio passed below 35 dB.\nAdjust your acoustic panels and try again!",
          {
            fontFamily: "Space Mono, monospace",
            fontSize: compact ? "12px" : "13px",
            color: "#d2dee8",
            align: "center",
            wordWrap: { width: cardW - 48 }
          }
        ).setOrigin(0.5);
        this.modalContainer.add(failText);
      }
      const btnY = cy + cardH * 0.5 - 42;
      const hasNext = passed && this.level.id < LEVELS.length;
      if (hasNext) {
        const nextBtn = this.makeButton(cx + 88, btnY, 154, 44, "NEXT LEVEL", 1935998, 7402982, 15, () => {
          this.scene.restart({ levelId: this.level.id + 1 });
        });
        const retryBtn = this.makeButton(cx - 88, btnY, 136, 44, "REPLAY", 2241604, 6062238, 14, () => {
          this.scene.restart({ levelId: this.level.id });
        });
        this.modalContainer.add([nextBtn, retryBtn]);
      } else {
        const retryBtn = this.makeButton(
          cx - 82,
          btnY,
          144,
          44,
          passed ? "REPLAY" : "TRY AGAIN",
          1935998,
          7402982,
          15,
          () => this.scene.restart({ levelId: this.level.id })
        );
        const menuBtn = this.makeButton(cx + 82, btnY, 144, 44, "TITLE MENU", 2241604, 6062238, 14, () => {
          this.scene.start("TitleScene");
        });
        this.modalContainer.add([retryBtn, menuBtn]);
      }
      this.syncWindowGameHandle();
    }
    makeButton(x, y, width, height, label, fillColor, borderColor, fontSize, onClick) {
      const c = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, width, height, fillColor, 0.96).setStrokeStyle(2, borderColor);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#f8f2e8"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      bg.setInteractive({ useHandCursor: true }).on("pointerover", () => {
        bg.setFillStyle(import_phaser4.default.Display.Color.ValueToColor(fillColor).brighten(16).color, 1);
      }).on("pointerout", () => {
        bg.setFillStyle(fillColor, 0.96);
      }).on("pointerdown", () => {
        audio.unlockAndStartBgm();
        audio.play("sfx_ui", 0.45);
        onClick();
      });
      return c;
    }
    stepSimulation(dtSec) {
      if (this.isPaused) return;
      this.animTime += dtSec;
      if (this.toastTimer > 0) {
        this.toastTimer -= dtSec;
        if (this.toastTimer <= 0 && this.toastBg && this.toastText) {
          this.toastBg.setVisible(false);
          this.toastText.setVisible(false);
        }
      }
      if (!this.modalOpen) {
        if (this.testRunning) {
          this.testProgress += dtSec / 1.65;
          if (this.testProgress >= 1) {
            this.completeSoundTest();
          }
        } else {
          this.timeLeft = Math.max(0, this.timeLeft - dtSec);
          if (this.timeLeft <= 0) {
            audio.play("sfx_fail", 0.65);
            this.showResultModal(false);
          }
        }
      }
      this.drawDynamicWavesAndShimmer();
      this.updateLiveHudValues();
      this.syncWindowGameHandle();
    }
    drawDynamicWavesAndShimmer() {
      const cfg = this.getIsoConfig();
      const rg = this.rayGraphics;
      const sg = this.shimmerGraphics;
      rg.clear();
      sg.clear();
      const waveZ = cfg.wallH * 0.34;
      const testBoost = this.testRunning ? 1.55 : 1;
      for (const src of this.level.sources) {
        const pos = isoToScreen(src.u, src.v, waveZ * 0.4, cfg);
        const dominant = src.bands.low >= src.bands.mid && src.bands.low >= src.bands.high ? "low" : src.bands.mid >= src.bands.high ? "mid" : "high";
        const color = bandColorHex(dominant);
        for (let i = 0; i < 2; i++) {
          const phase = (this.animTime * (this.testRunning ? 1.3 : 0.7) + i * 0.5) % 1;
          const rx = phase * cfg.halfW * 2.1;
          const ry = rx * 0.5;
          rg.lineStyle(2.2 * testBoost, color, (1 - phase) * 0.42);
          rg.strokeEllipse(pos.x, pos.y, rx * 2, ry * 2);
        }
      }
      for (const seg of this.simResult.segments) {
        const p1 = isoToScreen(seg.u1, seg.v1, waveZ, cfg);
        const p2 = isoToScreen(seg.u2, seg.v2, waveZ, cfg);
        const color = bandColorHex(seg.band);
        const baseAlpha = Math.min(0.65, seg.amplitude * (seg.transmitted ? 0.58 : 0.34) * testBoost);
        const lineW = Math.max(1, seg.amplitude * (seg.transmitted ? 2.6 : 1.9) * testBoost);
        rg.lineStyle(lineW, color, baseAlpha);
        rg.lineBetween(p1.x, p1.y, p2.x, p2.y);
        const speed = this.testRunning ? 1.5 : 0.78;
        const t = (this.animTime * speed - seg.bounceIndex * 0.28 + 10) % 1;
        const px = p1.x + (p2.x - p1.x) * t;
        const py = p1.y + (p2.y - p1.y) * t;
        rg.fillStyle(color, Math.min(0.95, baseAlpha * 1.9));
        rg.fillCircle(px, py, Math.max(2, lineW * 1.35));
      }
      for (const res of this.simResult.resonances) {
        if (!res.active) continue;
        const cornerBase = isoToScreen(res.trap.u, res.trap.v, 0, cfg);
        const bandHex = bandColorHex(res.trap.band);
        for (let wIdx = 0; wIdx < 4; wIdx++) {
          const phase = (this.animTime * 2.4 + wIdx * 0.25) % 1;
          const z = phase * cfg.wallH * 0.85;
          const shimmerX = cornerBase.x + Math.sin(this.animTime * 7 + wIdx * 1.7) * 5;
          const shimmerY = cornerBase.y - z;
          const radX = 14 + phase * 18;
          const radY = radX * 0.45;
          sg.lineStyle(2.4, 16777215, (1 - phase) * 0.55);
          sg.strokeEllipse(shimmerX, shimmerY, radX * 2, radY * 2);
          sg.lineStyle(2, bandHex, (1 - phase) * 0.72);
          sg.strokeEllipse(shimmerX + 2, shimmerY - 2, radX * 2.2, radY * 2.2);
        }
        for (const adjId of res.trap.adjacentSlotIds) {
          const adjSlot = this.slots.find((s) => s.id === adjId);
          if (!adjSlot) continue;
          const midU = (adjSlot.u1 + adjSlot.u2) * 0.5;
          const midV = (adjSlot.v1 + adjSlot.v2) * 0.5;
          const pt = isoToScreen(midU, midV, cfg.wallH * 0.45, cfg);
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 6);
          sg.lineStyle(2, 16769149, 0.45 + pulse * 0.45);
          sg.strokeCircle(pt.x, pt.y, 11 + pulse * 4);
        }
      }
      const bob = this.testRunning ? Math.sin(this.animTime * 22) * 2.5 : 0;
      this.sourceSprites.forEach((sp, i) => {
        sp.setAngle(this.testRunning ? Math.sin(this.animTime * 18 + i) * 2.2 : 0);
        sp.y += bob * 0.02;
      });
    }
    update(_time, delta) {
      const dtSec = Math.min(0.1, delta * 1e-3);
      this.stepSimulation(dtSec);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser5.default.Scene {
    bgImage;
    previewGraphics;
    waveGraphics;
    uiContainer;
    previewSprites = [];
    animTime = 0;
    starting = false;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.animTime = 0;
    }
    create() {
      const save = this.registry.get("saveData");
      audio.attach(this, save.muted);
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5);
      this.previewGraphics = this.add.graphics();
      this.waveGraphics = this.add.graphics();
      this.previewSprites = [
        this.add.image(0, 0, "drum_kit").setOrigin(0.5, 0.85),
        this.add.image(0, 0, "amp_guitar").setOrigin(0.5, 0.85).setFlipX(true),
        this.add.image(0, 0, "library_shelf").setOrigin(0.5, 0.85),
        this.add.image(0, 0, "architect").setOrigin(0.5, 0.88)
      ];
      this.uiContainer = this.add.container(0, 0);
      this.buildLayout();
      this.input.keyboard?.on("keydown-ENTER", () => this.startLevel(save.unlockedLevel || 1));
      this.input.keyboard?.on("keydown-SPACE", () => this.startLevel(save.unlockedLevel || 1));
      this.resizeHandler = () => {
        if (this.scene.isActive()) {
          this.buildLayout();
        }
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.metronomes = totalMetronomes(save);
      }
    }
    getPreviewIso() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      const halfW = compact ? Math.min(34, w * 0.042) : Math.min(48, w * 0.038);
      const halfH = halfW * 0.5;
      const originX = w * 0.5 - 6.5 * halfW;
      const originY = h * 0.56;
      return { originX, originY, halfW, halfH, wallH: halfH * 2.5 };
    }
    buildLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 900 || h < 500;
      const save = this.registry.get("saveData");
      const stars = totalMetronomes(save);
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const bgScale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setScale(bgScale);
      this.drawPreviewStudio();
      this.uiContainer.removeAll(true);
      const topBand = this.add.rectangle(w * 0.5, compact ? 54 : 84, w, compact ? 108 : 168, 1054752, 0.72);
      this.uiContainer.add(topBand);
      const titleSize = compact ? 26 : Math.min(46, Math.round(w * 0.036));
      const title = this.add.text(w * 0.5, compact ? 32 : 52, "ACOUSTIC STUDIO ARCHITECT", {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: `${titleSize}px`,
        color: "#f6ead7",
        stroke: "#0d151d",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subSize = compact ? 13 : 16;
      const subtitle = this.add.text(
        w * 0.5,
        compact ? 62 : 96,
        "Soundproof the downtown rehearsal studio below 35 dB before Library Quiet Hours",
        {
          fontFamily: "Space Mono, monospace",
          fontSize: `${subSize}px`,
          color: "#7ee6dc",
          align: "center",
          wordWrap: { width: Math.max(300, w - 64) }
        }
      ).setOrigin(0.5);
      this.uiContainer.add([title, subtitle]);
      const muteBtn = this.createPillButton(
        w - 58,
        compact ? 26 : 32,
        88,
        36,
        audio.isMuted() ? "MUTED" : "AUDIO",
        1911608,
        5208212,
        13,
        () => {
          const nextMuted = audio.toggleMute();
          save.muted = nextMuted;
          persistSaveData(save);
          this.buildLayout();
        }
      );
      this.uiContainer.add(muteBtn);
      const metroX = compact ? 128 : 138;
      const metroY = compact ? 26 : 32;
      const metroBg = this.add.rectangle(metroX, metroY, 162, 36, 1779249, 0.92).setStrokeStyle(2, 14263352);
      const metroIcon = this.add.image(metroX - 60, metroY, "golden_metronome").setScale(0.11);
      const metroText = this.add.text(metroX + 12, metroY, `${stars} / 12 METRONOMES`, {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        color: "#ffe082"
      }).setOrigin(0.5);
      this.uiContainer.add([metroBg, metroIcon, metroText]);
      const panelH = compact ? 132 : 178;
      const panelY = h - panelH * 0.5 - (compact ? 8 : 16);
      const panelW = Math.min(w - 28, 760);
      const panel = this.add.rectangle(w * 0.5, panelY, panelW, panelH, 1120803, 0.9).setStrokeStyle(2, 3891322);
      this.uiContainer.add(panel);
      const startBtn = this.createPillButton(
        w * 0.5,
        panelY - (compact ? 30 : 42),
        compact ? 230 : 270,
        compact ? 44 : 50,
        "START DESIGNING",
        2067071,
        7140068,
        compact ? 17 : 20,
        () => this.startLevel(save.unlockedLevel || 1)
      );
      this.uiContainer.add(startBtn);
      const lvlCount = LEVELS.length;
      const gap = compact ? 8 : 12;
      const btnW = Math.min(compact ? 140 : 162, (panelW - 40 - gap * (lvlCount - 1)) / lvlCount);
      const btnH = compact ? 40 : 48;
      const totalRowW = lvlCount * btnW + (lvlCount - 1) * gap;
      const startX = w * 0.5 - totalRowW * 0.5 + btnW * 0.5;
      const rowY = panelY + (compact ? 24 : 20);
      LEVELS.forEach((lvl, idx) => {
        const bx = startX + idx * (btnW + gap);
        const earned = save.levelStars[lvl.id] ?? 0;
        const starStr = "\u2605".repeat(earned) + "\u2606".repeat(3 - earned);
        const label = compact ? `L${lvl.id} ${starStr}` : `LVL ${lvl.id}  ${starStr}`;
        const btn = this.createPillButton(
          bx,
          rowY,
          btnW,
          btnH,
          label,
          1911608,
          earned > 0 ? 15119434 : 5403532,
          compact ? 12 : 14,
          () => this.startLevel(lvl.id)
        );
        this.uiContainer.add(btn);
      });
      if (!compact) {
        const nextUpg = METRONOME_UPGRADES.find((u) => stars < u.requiredMetronomes);
        const upgMsg = nextUpg ? `Next Upgrade (${stars}/${nextUpg.requiredMetronomes}): ${nextUpg.name} \u2014 ${nextUpg.description}` : "All 3 Golden Metronome Studio Upgrades Unlocked!";
        const upgText = this.add.text(w * 0.5, panelY + 64, upgMsg, {
          fontFamily: "Space Mono, monospace",
          fontSize: "11px",
          color: "#d8b467",
          align: "center",
          wordWrap: { width: panelW - 36 }
        }).setOrigin(0.5);
        this.uiContainer.add(upgText);
      }
    }
    createPillButton(x, y, width, height, label, fillColor, borderColor, fontSize, onClick) {
      const container = this.add.container(x, y);
      const bg = this.add.rectangle(0, 0, width, height, fillColor, 0.96).setStrokeStyle(2, borderColor);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "Chakra Petch, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#f8f2e8"
      }).setOrigin(0.5);
      container.add([bg, txt]);
      bg.setInteractive({ useHandCursor: true }).on("pointerover", () => {
        bg.setFillStyle(import_phaser5.default.Display.Color.ValueToColor(fillColor).brighten(16).color, 1);
      }).on("pointerout", () => {
        bg.setFillStyle(fillColor, 0.96);
      }).on("pointerdown", () => {
        audio.unlockAndStartBgm();
        audio.play("sfx_ui", 0.5);
        onClick();
      });
      return container;
    }
    drawPreviewStudio() {
      const g = this.previewGraphics;
      g.clear();
      const cfg = this.getPreviewIso();
      const cols = 5;
      const rows = 5;
      const libCols = 3;
      for (let u = 0; u < cols; u++) {
        for (let v = 0; v < rows; v++) {
          const p0 = isoToScreen(u, v, 0, cfg);
          const p1 = isoToScreen(u + 1, v, 0, cfg);
          const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
          const p3 = isoToScreen(u, v + 1, 0, cfg);
          g.fillStyle((u + v) % 2 === 0 ? 5126442 : 4600613, 0.95);
          g.fillPoints([p0, p1, p2, p3], true);
          g.lineStyle(1, 2759956, 0.5);
          g.strokePoints([p0, p1, p2, p3], true);
        }
      }
      for (let u = cols; u < cols + libCols; u++) {
        for (let v = 0; v < rows; v++) {
          const p0 = isoToScreen(u, v, 0, cfg);
          const p1 = isoToScreen(u + 1, v, 0, cfg);
          const p2 = isoToScreen(u + 1, v + 1, 0, cfg);
          const p3 = isoToScreen(u, v + 1, 0, cfg);
          g.fillStyle((u + v) % 2 === 0 ? 2242631 : 1913150, 0.95);
          g.fillPoints([p0, p1, p2, p3], true);
          g.lineStyle(1, 1121832, 0.55);
          g.strokePoints([p0, p1, p2, p3], true);
        }
      }
      const drawWall = (u1, v1, u2, v2, color, hMul = 1) => {
        const wh = cfg.wallH * hMul;
        const b1 = isoToScreen(u1, v1, 0, cfg);
        const b2 = isoToScreen(u2, v2, 0, cfg);
        const t2 = isoToScreen(u2, v2, wh, cfg);
        const t1 = isoToScreen(u1, v1, wh, cfg);
        g.fillStyle(color, 0.92);
        g.fillPoints([b1, b2, t2, t1], true);
        g.lineStyle(2, 1054752, 0.9);
        g.strokePoints([b1, b2, t2, t1], true);
      };
      drawWall(0, 0, 0, rows, 3886428, 1);
      drawWall(0, rows, cols, rows, 4939632, 1);
      drawWall(cols, 0, cols, rows, 2914421, 0.72);
      const spriteScale = cfg.halfW / 128;
      const drumPos = isoToScreen(2.2, 2.2, 0, cfg);
      const ampPos = isoToScreen(2.6, 3.8, 0, cfg);
      const shelfPos = isoToScreen(7.3, 4.1, 0, cfg);
      const archPos = isoToScreen(6.4, 2.1, 0, cfg);
      this.previewSprites[0].setPosition(drumPos.x, drumPos.y).setScale(spriteScale * 1.15);
      this.previewSprites[1].setPosition(ampPos.x, ampPos.y).setScale(spriteScale * 0.92);
      this.previewSprites[2].setPosition(shelfPos.x, shelfPos.y).setScale(spriteScale * 1.1);
      this.previewSprites[3].setPosition(archPos.x, archPos.y).setScale(spriteScale * 1.05);
    }
    startLevel(levelId) {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndStartBgm();
      this.scene.start("StudioScene", { levelId });
    }
    update(_time, delta) {
      this.animTime += delta * 1e-3;
      const cfg = this.getPreviewIso();
      const g = this.waveGraphics;
      g.clear();
      const bands = ["low", "mid", "high"];
      const center = isoToScreen(2.4, 2.7, 14, cfg);
      for (let i = 0; i < 6; i++) {
        const phase = (this.animTime * 0.55 + i / 6) % 1;
        const rx = phase * cfg.halfW * 5.2;
        const ry = rx * 0.5;
        const alpha = (1 - phase) * 0.45;
        const color = bandColorHex(bands[i % 3]);
        g.lineStyle(3 - phase * 1.5, color, alpha);
        g.strokeEllipse(center.x, center.y, rx * 2, ry * 2);
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser6.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#141c24",
    scale: {
      mode: import_phaser6.default.Scale.RESIZE,
      autoCenter: import_phaser6.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, TitleScene, StudioScene]
  };
  var game = new import_phaser6.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 1,
      level: 1,
      libraryDb: 50,
      targetDb: 35,
      budgetLeft: 340,
      timeLeft: 120,
      activeResonances: 0,
      metronomes: 0,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const studio = game.scene.getScene("StudioScene");
      if (studio && studio.scene.isActive()) {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          studio.stepSimulation(dt);
        }
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJoR1dYRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9TdHVkaW9TY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9hY291c3RpY3MudHMiLCAiLi4vc3JjL2lzby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFN0dWRpb1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3R1ZGlvU2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNDFjMjQnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIFN0dWRpb1NjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG4vLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDEsXG4gICAgbGV2ZWw6IDEsXG4gICAgbGlicmFyeURiOiA1MCxcbiAgICB0YXJnZXREYjogMzUsXG4gICAgYnVkZ2V0TGVmdDogMzQwLFxuICAgIHRpbWVMZWZ0OiAxMjAsXG4gICAgYWN0aXZlUmVzb25hbmNlczogMCxcbiAgICBtZXRyb25vbWVzOiAwLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdHVkaW8gPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdTdHVkaW9TY2VuZScpIGFzIFN0dWRpb1NjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChzdHVkaW8gJiYgc3R1ZGlvLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzdHVkaW8uc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgZ2FtZS5sb29wLnNsZWVwKCk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBnYW1lLmxvb3Aud2FrZSgpO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgKiAwLjU7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3kgKyAxNiwgMjYwLCAxNCwgMHgxZTJjMzgpLnNldFN0cm9rZVN0eWxlKDIsIDB4NDU2MTc4KTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4IC0gMTI2LCBjeSArIDE2LCA0LCA4LCAweDQyZDRjOCkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gMTQsICdDQUxJQlJBVElORyBTVFVESU8uLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNkYmU4ZjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNTIgKiB2YWwpO1xuICAgIH0pO1xuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCAmIGlzb21ldHJpYyBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdHVkaW9fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FtcF9ndWl0YXInLCAnYXNzZXRzL3Nwcml0ZXMvYW1wX2d1aXRhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RydW1fa2l0JywgJ2Fzc2V0cy9zcHJpdGVzL2RydW1fa2l0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFzc19zdGFjaycsICdhc3NldHMvc3ByaXRlcy9iYXNzX3N0YWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndm9jYWxfbWljJywgJ2Fzc2V0cy9zcHJpdGVzL3ZvY2FsX21pYy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpYnJhcnlfc2hlbGYnLCAnYXNzZXRzL3Nwcml0ZXMvbGlicmFyeV9zaGVsZi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FyY2hpdGVjdCcsICdhc3NldHMvc3ByaXRlcy9hcmNoaXRlY3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2xkZW5fbWV0cm9ub21lJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGRlbl9tZXRyb25vbWUucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnc3R1ZGlvX2JnbScsICdhc3NldHMvYXVkaW8vc3R1ZGlvX2JnbS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9wbGFjZScsICdhc3NldHMvYXVkaW8vc2Z4X3BsYWNlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3JlbW92ZScsICdhc3NldHMvYXVkaW8vc2Z4X3JlbW92ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yb3RhdGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9yb3RhdGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdWknLCAnYXNzZXRzL2F1ZGlvL3NmeF91aS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF90ZXN0X3N3ZWVwJywgJ2Fzc2V0cy9hdWRpby9zZnhfdGVzdF9zd2VlcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9yZXNvbmFuY2VfY2xlYXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9yZXNvbmFuY2VfY2xlYXIud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2luJywgJ2Fzc2V0cy9hdWRpby9zZnhfd2luLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2ZhaWwnLCAnYXNzZXRzL2F1ZGlvL3NmeF9mYWlsLndhdicpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFN0b3JlIGRlZmF1bHQgc2F2ZSBpbW1lZGlhdGVseSBzbyBUaXRsZVNjZW5lIG5ldmVyIGJsb2Nrc1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHsgLi4uREVGQVVMVF9TQVZFLCBsZXZlbFN0YXJzOiB7fSwgYmVzdERiOiB7fSB9KTtcblxuICAgIGNvbnN0IGZpbmlzaEJvb3QgPSAoc2F2ZTogU2F2ZURhdGEpID0+IHtcbiAgICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHNhdmUpO1xuICAgICAgYXVkaW8uYXR0YWNoKHRoaXMsIHNhdmUubXV0ZWQpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH07XG5cbiAgICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzICYgc3RvcmFnZSBoeWRyYXRpb25cbiAgICBjb25zdCBmb250c1JlYWR5ID0gZG9jdW1lbnQuZm9udHMgPyBkb2N1bWVudC5mb250cy5yZWFkeSA6IFByb21pc2UucmVzb2x2ZSgpO1xuICAgIFByb21pc2UuYWxsKFtcbiAgICAgIGZvbnRzUmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICAgIGxvYWRTYXZlRGF0YSgpLmNhdGNoKCgpID0+ICh7IC4uLkRFRkFVTFRfU0FWRSwgbGV2ZWxTdGFyczoge30sIGJlc3REYjoge30gfSkpLFxuICAgIF0pLnRoZW4oKFssIHNhdmVdKSA9PiB7XG4gICAgICBmaW5pc2hCb290KHNhdmUpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdzZnhfcGxhY2UnXG4gIHwgJ3NmeF9yZW1vdmUnXG4gIHwgJ3NmeF9yb3RhdGUnXG4gIHwgJ3NmeF91aSdcbiAgfCAnc2Z4X3Rlc3Rfc3dlZXAnXG4gIHwgJ3NmeF9yZXNvbmFuY2VfY2xlYXInXG4gIHwgJ3NmeF93aW4nXG4gIHwgJ3NmeF9mYWlsJztcblxuY2xhc3MgQXVkaW9Db250cm9sbGVyIHtcbiAgcHJpdmF0ZSBzb3VuZE1ncjogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgYXR0YWNoKHNjZW5lOiBQaGFzZXIuU2NlbmUsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICB0aGlzLnNvdW5kTWdyLm11dGUgPSBtdXRlZDtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5zb3VuZE1ncikgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNvdW5kTWdyLmxvY2tlZCkge1xuICAgICAgdGhpcy5zb3VuZE1nci5vbmNlKFBoYXNlci5Tb3VuZC5FdmVudHMuVU5MT0NLRUQsICgpID0+IHtcbiAgICAgICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lbnN1cmVCZ21QbGF5aW5nKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVCZ21QbGF5aW5nKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zb3VuZE1nciB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5iZ20gJiYgdGhpcy5zb3VuZE1nci5nYW1lLmNhY2hlLmF1ZGlvLmV4aXN0cygnc3R1ZGlvX2JnbScpKSB7XG4gICAgICB0aGlzLmJnbSA9IHRoaXMuc291bmRNZ3IuYWRkKCdzdHVkaW9fYmdtJywge1xuICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICB2b2x1bWU6IDAuMjgsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBBdXRvcGxheSBwb2xpY3kgd2lsbCByZXRyeSBvbiBuZXh0IGdlc3R1cmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjU1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuc291bmRNZ3IpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmRNZ3IuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBhdWRpbyBjb250ZXh0IG5vdCB5ZXQgdW5sb2NrZWRcbiAgICB9XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5zb3VuZE1ncikge1xuICAgICAgdGhpcy5zb3VuZE1nci5tdXRlID0gbXV0ZWQ7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBsYXkoJ3NmeF91aScsIDAuNCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2Fjb3VzdGljX2FyY2hpdGVjdF9zYXZlX3YxJztcblxuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIG11dGVkOiBmYWxzZSxcbiAgdW5sb2NrZWRMZXZlbDogMSxcbiAgbGV2ZWxTdGFyczoge30sXG4gIGJlc3REYjoge30sXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICBsZXZlbFN0YXJzOiB7fSxcbiAgICAgIGJlc3REYjoge30sXG4gICAgfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IGxldmVsU3RhcnM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5sZXZlbFN0YXJzICYmIHR5cGVvZiBvYmoubGV2ZWxTdGFycyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmoubGV2ZWxTdGFycyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgdHlwZW9mIHYgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2KSkge1xuICAgICAgICBsZXZlbFN0YXJzW2lkXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IodikpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgY29uc3QgYmVzdERiOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmouYmVzdERiICYmIHR5cGVvZiBvYmouYmVzdERiID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5iZXN0RGIgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgICAgYmVzdERiW2lkXSA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEyMCwgdikpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICBjb25zdCB1bmxvY2tlZExldmVsID1cbiAgICB0eXBlb2Ygb2JqLnVubG9ja2VkTGV2ZWwgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmoudW5sb2NrZWRMZXZlbClcbiAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNCwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRMZXZlbCkpKVxuICAgICAgOiAxO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICAgIHVubG9ja2VkTGV2ZWwsXG4gICAgbGV2ZWxTdGFycyxcbiAgICBiZXN0RGIsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA5MDApKTtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLCB0aW1lb3V0XSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKG1lbW9yeVN0b3JlLmdldChTQVZFX0tFWSkpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHN0ciA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHN0cikgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHN0cikpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrXG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShtZW1vcnlTdG9yZS5nZXQoU0FWRV9LRVkpKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgbWVtb3J5U3RvcmUuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvdGFsTWV0cm9ub21lcyhzYXZlOiBTYXZlRGF0YSk6IG51bWJlciB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKHNhdmUubGV2ZWxTdGFycykucmVkdWNlKChzdW0sIHMpID0+IHN1bSArIChOdW1iZXIuaXNGaW5pdGUocykgPyBzIDogMCksIDApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXREYXRhOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7IFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXREYXRhKCkpIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgY2FsY3VsYXRlQnVkZ2V0U3BlbnQsXG4gIGNyZWF0ZUxldmVsU2xvdHMsXG4gIERJRkZVU0VSX0FOR0xFX0xBQkVMUyxcbiAgRElGRlVTRVJfQU5HTEVTX1JBRCxcbiAgZ2V0VXBncmFkZUJvbnVzZXMsXG4gIHJ1bkFjb3VzdGljU2ltdWxhdGlvbixcbn0gZnJvbSAnLi4vYWNvdXN0aWNzJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgYmFuZENvbG9ySGV4LFxuICBkYlRvQ3NzQ29sb3IsXG4gIGRiVG9IZWF0bWFwQ29sb3IsXG4gIGZvcm1hdFRpbWUsXG4gIGlzb1RvU2NyZWVuLFxuICBzY3JlZW5Ub0lzbyxcbiAgdHlwZSBJc29Db25maWcsXG59IGZyb20gJy4uL2lzbyc7XG5pbXBvcnQgeyBMRVZFTFMsIE1BVEVSSUFMUywgTUVUUk9OT01FX1VQR1JBREVTLCBQTEFDRUFCTEVfTUFURVJJQUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IHBlcnNpc3RTYXZlRGF0YSwgcmVnaXN0ZXJBdXRvU2F2ZSwgdG90YWxNZXRyb25vbWVzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUge1xuICBBY291c3RpY1NpbVJlc3VsdCxcbiAgRnJlcUJhbmQsXG4gIExldmVsRGVmLFxuICBNYXRlcmlhbElkLFxuICBTYXZlRGF0YSxcbiAgV2FsbFNsb3RTdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxEZWY7XG4gIHByaXZhdGUgc2xvdHM6IFdhbGxTbG90U3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIHNpbVJlc3VsdCE6IEFjb3VzdGljU2ltUmVzdWx0O1xuICBwcml2YXRlIHNlbGVjdGVkTWF0ZXJpYWw6IE1hdGVyaWFsSWQgPSAnZm9hbSc7XG4gIHByaXZhdGUgaG92ZXJlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdEVkaXRlZFNsb3RJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaW5zcGVjdERiOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzaG93SGVhdG1hcCA9IHRydWU7XG5cbiAgLy8gVGltZXJzICYgc3RhdGVcbiAgcHJpdmF0ZSB0aW1lTGVmdCA9IDEyMDtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgdGVzdFJ1bm5pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0ZXN0UHJvZ3Jlc3MgPSAwO1xuICBwcml2YXRlIG1vZGFsT3BlbiA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZBY3RpdmVSZXNvbmFuY2VzID0gMDtcbiAgcHJpdmF0ZSB0b2FzdE1lc3NhZ2UgPSAnJztcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIExheWVycyAmIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmxvb3JHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWF0bWFwR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2FsbEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJheUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNoaW1tZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb29tTGFiZWxHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJvcENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gTGl2ZSBIVUQgcmVmZXJlbmNlcyB1cGRhdGVkIGV2ZXJ5IGZyYW1lIC8gc2ltXG4gIHByaXZhdGUgdGltZXJUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnVkZ2V0VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRiVmFsdWVUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW5zcGVjdFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtZXRlckZpbGxHcmFwaGljcz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b2FzdEJnPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0b2FzdFRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXNvbmFuY2VCYWRnZVRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXNvbmFuY2VCYWRnZUJnPzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBQcm9wIHNwcml0ZXMgZm9yIHN1YnRsZSBwdWxzZSBkdXJpbmcgc291bmQgdGVzdFxuICBwcml2YXRlIHNvdXJjZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYXJjaGl0ZWN0U3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3R1ZGlvU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBsZXZlbElkPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjb25zdCByZXFJZCA9IGRhdGE/LmxldmVsSWQgPz8gMTtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTLmZpbmQoKGwpID0+IGwuaWQgPT09IHJlcUlkKSA/PyBMRVZFTFNbMF07XG4gICAgdGhpcy5zbG90cyA9IGNyZWF0ZUxldmVsU2xvdHModGhpcy5sZXZlbCk7XG4gICAgdGhpcy5zZWxlY3RlZE1hdGVyaWFsID0gdGhpcy5sZXZlbC5pZCA9PT0gMiA/ICdkcnl3YWxsJyA6ICdmb2FtJztcbiAgICB0aGlzLmhvdmVyZWRTbG90SWQgPSBudWxsO1xuICAgIHRoaXMubGFzdEVkaXRlZFNsb3RJZCA9IG51bGw7XG4gICAgdGhpcy5pbnNwZWN0RGIgPSBudWxsO1xuICAgIHRoaXMuc2hvd0hlYXRtYXAgPSB0cnVlO1xuICAgIHRoaXMudGltZUxlZnQgPSB0aGlzLmxldmVsLnRpbWVMaW1pdFNlYztcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLnRlc3RSdW5uaW5nID0gZmFsc2U7XG4gICAgdGhpcy50ZXN0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMubW9kYWxPcGVuID0gZmFsc2U7XG4gICAgdGhpcy50b2FzdE1lc3NhZ2UgPSAnJztcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAwO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGE7XG4gICAgYXVkaW8uYXR0YWNoKHRoaXMsIHNhdmUubXV0ZWQpO1xuXG4gICAgLy8gQXV0by1zYXZlIHJlZ2lzdHJhdGlvblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEpO1xuXG4gICAgLy8gTGF5ZXIgc3RhY2sgKGJhY2sgdG8gZnJvbnQpXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0dWRpb19iZycpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZmxvb3JHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oZWF0bWFwR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucm9vbUxhYmVsR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy53YWxsR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJvcENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJheUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNoaW1tZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIFJ1biBpbml0aWFsIGFjb3VzdGljIHNpbXVsYXRpb25cbiAgICB0aGlzLnJlY29tcHV0ZUFjb3VzdGljcyhmYWxzZSk7XG4gICAgdGhpcy5wcmV2QWN0aXZlUmVzb25hbmNlcyA9IHRoaXMuc2ltUmVzdWx0LmFjdGl2ZVJlc29uYW5jZUNvdW50O1xuXG4gICAgLy8gQnVpbGQgcmVzcG9uc2l2ZSBsYXlvdXQgJiBIVURcbiAgICB0aGlzLmJ1aWxkTGF5b3V0KCk7XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uIG9uIHRoZSBpc29tZXRyaWMgcm9vbVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbikgcmV0dXJuO1xuICAgICAgdGhpcy5oYW5kbGVQb2ludGVyTW92ZShwdHIueCwgcHRyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiB8fCB0aGlzLnRlc3RSdW5uaW5nKSByZXR1cm47XG4gICAgICAvLyBJZ25vcmUgY2xpY2tzIGluIHRvcCBvciBib3R0b20gSFVEIGJhcnNcbiAgICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLndpZHRoIDwgOTAwIHx8IGggPCA1MDA7XG4gICAgICBpZiAocHRyLnkgPCAoY29tcGFjdCA/IDQ4IDogNTgpIHx8IHB0ci55ID4gaCAtIChjb21wYWN0ID8gNzggOiA5NikpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlV29ybGRDbGljayhwdHIueCwgcHRyLnksIHB0ci5yaWdodEJ1dHRvbkRvd24oKSk7XG4gICAgfSk7XG5cbiAgICAvLyBEaXNhYmxlIGJyb3dzZXIgY29udGV4dCBtZW51IG9uIHJpZ2h0LWNsaWNrIGNsZWFyXG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMubW9kYWxPcGVuICYmICF0aGlzLnRlc3RSdW5uaW5nKSB0aGlzLnJvdGF0ZUFjdGl2ZURpZmZ1c2VyKCk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy5zZWxlY3RNYXRlcmlhbCgnZm9hbScpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLnNlbGVjdE1hdGVyaWFsKCdkcnl3YWxsJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5zZWxlY3RNYXRlcmlhbCgnYWlyZ2FwJykpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUZPVVInLCAoKSA9PiB0aGlzLnNlbGVjdE1hdGVyaWFsKCdkaWZmdXNlcicpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1GSVZFJywgKCkgPT4gdGhpcy5zZWxlY3RNYXRlcmlhbCgndGlsZScpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1IJywgKCkgPT4gdGhpcy50b2dnbGVIZWF0bWFwKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLm1vZGFsT3BlbiAmJiAhdGhpcy50ZXN0UnVubmluZykgdGhpcy5zdGFydFNvdW5kVGVzdCgpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLm1vZGFsT3BlbiAmJiAhdGhpcy50ZXN0UnVubmluZykgdGhpcy5zdGFydFNvdW5kVGVzdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgICB0aGlzLmJ1aWxkTGF5b3V0KCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmluZCB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5ydW5UZXN0ID0gKCkgPT4gdGhpcy5zdGFydFNvdW5kVGVzdCgpO1xuICAgICAgd2luZG93LmdhbWUuc2VsZWN0TGV2ZWwgPSAoaWQ6IG51bWJlcikgPT4gdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogaWQgfSk7XG4gICAgfVxuXG4gICAgLy8gU2hvdyBicmllZiBsZXZlbCBicmllZmluZyB0b2FzdFxuICAgIHRoaXMuc2hvd1RvYXN0KHRoaXMubGV2ZWwuYnJpZWZpbmcsIDUuMik7XG4gIH1cblxuICBwcml2YXRlIGdldEVmZmVjdGl2ZUJ1ZGdldCgpOiBudW1iZXIge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YTtcbiAgICBjb25zdCBib251c2VzID0gZ2V0VXBncmFkZUJvbnVzZXModG90YWxNZXRyb25vbWVzKHNhdmUpKTtcbiAgICByZXR1cm4gdGhpcy5sZXZlbC5idWRnZXQgKyBib251c2VzLmV4dHJhQnVkZ2V0O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCdWRnZXRSZW1haW5pbmcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5nZXRFZmZlY3RpdmVCdWRnZXQoKSAtIGNhbGN1bGF0ZUJ1ZGdldFNwZW50KHRoaXMuc2xvdHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRJc29Db25maWcoKTogSXNvQ29uZmlnIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDUwMDtcbiAgICBjb25zdCBtZXRlclJlc2VydmUgPSBjb21wYWN0ID8gMTY4IDogMjI2O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMyMCwgdyAtIG1ldGVyUmVzZXJ2ZSAtIDI0KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgyMDAsIGggLSAoY29tcGFjdCA/IDEzNiA6IDE2OCkpO1xuXG4gICAgY29uc3QgaGFsZlcgPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oYXZhaWxXIC8gMTIuMiwgYXZhaWxIIC8gNi41LCA1NSkpO1xuICAgIGNvbnN0IGhhbGZIID0gaGFsZlcgKiAwLjU7XG4gICAgY29uc3QgY2VudGVyWCA9ICh3IC0gbWV0ZXJSZXNlcnZlKSAqIDAuNSArIDE0O1xuICAgIGNvbnN0IG9yaWdpblggPSBjZW50ZXJYIC0gNi41ICogaGFsZlc7XG4gICAgY29uc3Qgb3JpZ2luWSA9IChjb21wYWN0ID8gNTYgOiA3MCkgKyBhdmFpbEggKiAwLjQ2O1xuICAgIHJldHVybiB7XG4gICAgICBvcmlnaW5YLFxuICAgICAgb3JpZ2luWSxcbiAgICAgIGhhbGZXLFxuICAgICAgaGFsZkgsXG4gICAgICB3YWxsSDogaGFsZkggKiAyLjQ1LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUFjb3VzdGljcyhjaGVja1Jlc29uYW5jZVRvYXN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhO1xuICAgIGNvbnN0IGJvbnVzZXMgPSBnZXRVcGdyYWRlQm9udXNlcyh0b3RhbE1ldHJvbm9tZXMoc2F2ZSkpO1xuICAgIHRoaXMuc2ltUmVzdWx0ID0gcnVuQWNvdXN0aWNTaW11bGF0aW9uKHRoaXMubGV2ZWwsIHRoaXMuc2xvdHMsIGJvbnVzZXMpO1xuXG4gICAgaWYgKGNoZWNrUmVzb25hbmNlVG9hc3QgJiYgdGhpcy5zaW1SZXN1bHQuYWN0aXZlUmVzb25hbmNlQ291bnQgPCB0aGlzLnByZXZBY3RpdmVSZXNvbmFuY2VzKSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfcmVzb25hbmNlX2NsZWFyJywgMC42NSk7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnUkVTT05BTkNFIFRSQVAgQ0xFQVJFRCEgU3RhbmRpbmcgd2F2ZSBkaXNwZXJzZWQuJywgMy40KTtcbiAgICB9XG4gICAgdGhpcy5wcmV2QWN0aXZlUmVzb25hbmNlcyA9IHRoaXMuc2ltUmVzdWx0LmFjdGl2ZVJlc29uYW5jZUNvdW50O1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0dhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YTtcbiAgICBjb25zdCBhcmNoUG9zID0gdGhpcy5hcmNoaXRlY3RTcHJpdGVcbiAgICAgID8geyB4OiBNYXRoLnJvdW5kKHRoaXMuYXJjaGl0ZWN0U3ByaXRlLngpLCB5OiBNYXRoLnJvdW5kKHRoaXMuYXJjaGl0ZWN0U3ByaXRlLnkpIH1cbiAgICAgIDogeyB4OiAwLCB5OiAwIH07XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gdGhpcy5tb2RhbE9wZW4gJiYgdGhpcy50aW1lTGVmdCA8PSAwID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5sZXZlbCA9IHRoaXMubGV2ZWwuaWQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGlicmFyeURiID0gdGhpcy5zaW1SZXN1bHQubGlicmFyeURiO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnRhcmdldERiID0gdGhpcy5sZXZlbC50YXJnZXREYjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5idWRnZXRMZWZ0ID0gdGhpcy5nZXRCdWRnZXRSZW1haW5pbmcoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50aW1lTGVmdCA9IE1hdGguY2VpbCh0aGlzLnRpbWVMZWZ0KTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hY3RpdmVSZXNvbmFuY2VzID0gdGhpcy5zaW1SZXN1bHQuYWN0aXZlUmVzb25hbmNlQ291bnQ7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubWV0cm9ub21lcyA9IHRvdGFsTWV0cm9ub21lcyhzYXZlKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IE1hdGgubWF4KDAsIE1hdGgucm91bmQoKDcwIC0gdGhpcy5zaW1SZXN1bHQubGlicmFyeURiKSAqIDIwKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSAxO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBsYXllciA9IGFyY2hQb3M7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGgsIGggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICB0aGlzLmRyYXdGbG9vckFuZEhlYXRtYXAoKTtcbiAgICB0aGlzLmJ1aWxkUHJvcHNBbmRMYWJlbHMoKTtcbiAgICB0aGlzLmRyYXdXYWxscygpO1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVIdWRWYWx1ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Zsb29yQW5kSGVhdG1hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldElzb0NvbmZpZygpO1xuICAgIGNvbnN0IGZnID0gdGhpcy5mbG9vckdyYXBoaWNzO1xuICAgIGNvbnN0IGhnID0gdGhpcy5oZWF0bWFwR3JhcGhpY3M7XG4gICAgZmcuY2xlYXIoKTtcbiAgICBoZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc0NvbHMgPSB0aGlzLmxldmVsLnN0dWRpb0NvbHM7XG4gICAgY29uc3Qgc1Jvd3MgPSB0aGlzLmxldmVsLnN0dWRpb1Jvd3M7XG4gICAgY29uc3QgdG90YWxVID0gc0NvbHMgKyB0aGlzLmxldmVsLmxpYnJhcnlDb2xzO1xuXG4gICAgLy8gT3V0ZXIgYXJjaGl0ZWN0dXJhbCBzbGFiIGRyb3AtYmFzZSBmb3IgY3Jpc3AgMi41RCBpc29tZXRyaWMgY3Jvc3Mtc2VjdGlvbiBkZXB0aFxuICAgIGNvbnN0IHNsYWJEZXB0aCA9IE1hdGgucm91bmQoY2ZnLmhhbGZIICogMC42NSk7XG4gICAgY29uc3QgY1NXID0gaXNvVG9TY3JlZW4oMCwgMCwgMCwgY2ZnKTtcbiAgICBjb25zdCBjU0UgPSBpc29Ub1NjcmVlbih0b3RhbFUsIDAsIDAsIGNmZyk7XG4gICAgY29uc3QgY05FID0gaXNvVG9TY3JlZW4odG90YWxVLCBzUm93cywgMCwgY2ZnKTtcbiAgICBmZy5maWxsU3R5bGUoMHgxNjIxMmIsIDEpO1xuICAgIGZnLmZpbGxQb2ludHMoXG4gICAgICBbXG4gICAgICAgIGNTVyxcbiAgICAgICAgY1NFLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjU0UueCwgY1NFLnkgKyBzbGFiRGVwdGgpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjU1cueCwgY1NXLnkgKyBzbGFiRGVwdGgpLFxuICAgICAgXSxcbiAgICAgIHRydWVcbiAgICApO1xuICAgIGZnLmZpbGxTdHlsZSgweDEwMTkyMiwgMSk7XG4gICAgZmcuZmlsbFBvaW50cyhcbiAgICAgIFtcbiAgICAgICAgY1NFLFxuICAgICAgICBjTkUsXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGNORS54LCBjTkUueSArIHNsYWJEZXB0aCksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGNTRS54LCBjU0UueSArIHNsYWJEZXB0aCksXG4gICAgICBdLFxuICAgICAgdHJ1ZVxuICAgICk7XG5cbiAgICAvLyBEcmF3IGZsb29yIHRpbGVzICsgb3B0aW9uYWwgdHJhbnNsdWNlbnQgZEIgaGVhdG1hcFxuICAgIGZvciAobGV0IHUgPSAwOyB1IDwgdG90YWxVOyB1KyspIHtcbiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgc1Jvd3M7IHYrKykge1xuICAgICAgICBjb25zdCBwMCA9IGlzb1RvU2NyZWVuKHUsIHYsIDAsIGNmZyk7XG4gICAgICAgIGNvbnN0IHAxID0gaXNvVG9TY3JlZW4odSArIDEsIHYsIDAsIGNmZyk7XG4gICAgICAgIGNvbnN0IHAyID0gaXNvVG9TY3JlZW4odSArIDEsIHYgKyAxLCAwLCBjZmcpO1xuICAgICAgICBjb25zdCBwMyA9IGlzb1RvU2NyZWVuKHUsIHYgKyAxLCAwLCBjZmcpO1xuXG4gICAgICAgIGNvbnN0IGlzU3R1ZGlvID0gdSA8IHNDb2xzO1xuICAgICAgICBjb25zdCBiYXNlQ29sb3IgPSBpc1N0dWRpb1xuICAgICAgICAgID8gKHUgKyB2KSAlIDIgPT09IDBcbiAgICAgICAgICAgID8gMHg1MjNjMmNcbiAgICAgICAgICAgIDogMHg0ODM0MjZcbiAgICAgICAgICA6ICh1ICsgdikgJSAyID09PSAwXG4gICAgICAgICAgICA/IDB4MjAzNzQ1XG4gICAgICAgICAgICA6IDB4MWIyZjNjO1xuXG4gICAgICAgIGZnLmZpbGxTdHlsZShiYXNlQ29sb3IsIDAuOTYpO1xuICAgICAgICBmZy5maWxsUG9pbnRzKFtwMCwgcDEsIHAyLCBwM10sIHRydWUpO1xuICAgICAgICBmZy5saW5lU3R5bGUoMSwgaXNTdHVkaW8gPyAweDJjMWYxNiA6IDB4MTAxZTI3LCAwLjU1KTtcbiAgICAgICAgZmcuc3Ryb2tlUG9pbnRzKFtwMCwgcDEsIHAyLCBwM10sIHRydWUpO1xuXG4gICAgICAgIGlmICh0aGlzLnNob3dIZWF0bWFwKSB7XG4gICAgICAgICAgY29uc3QgZGIgPSB0aGlzLnNpbVJlc3VsdC5oZWF0bWFwW3VdPy5bdl0gPz8gMjA7XG4gICAgICAgICAgY29uc3QgaGVhdENvbG9yID0gZGJUb0hlYXRtYXBDb2xvcihkYik7XG4gICAgICAgICAgY29uc3QgYWxwaGEgPSBpc1N0dWRpbyA/IDAuMzQgOiAwLjQyO1xuICAgICAgICAgIGhnLmZpbGxTdHlsZShoZWF0Q29sb3IsIGFscGhhKTtcbiAgICAgICAgICBoZy5maWxsUG9pbnRzKFtwMCwgcDEsIHAyLCBwM10sIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IHNoYXJlZCBib3VuZGFyeSBmbG9vciBsaW5lXG4gICAgY29uc3Qgc2gwID0gaXNvVG9TY3JlZW4oc0NvbHMsIDAsIDAsIGNmZyk7XG4gICAgY29uc3Qgc2gxID0gaXNvVG9TY3JlZW4oc0NvbHMsIHNSb3dzLCAwLCBjZmcpO1xuICAgIGZnLmxpbmVTdHlsZSgzLCAweDUyZTBkNCwgMC42KTtcbiAgICBmZy5saW5lQmV0d2VlbihzaDAueCwgc2gwLnksIHNoMS54LCBzaDEueSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUHJvcHNBbmRMYWJlbHMoKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRJc29Db25maWcoKTtcbiAgICB0aGlzLnByb3BDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucm9vbUxhYmVsR3JvdXAucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuc291cmNlU3ByaXRlcyA9IFtdO1xuXG4gICAgY29uc3Qgc3ByaXRlU2NhbGUgPSBjZmcuaGFsZlcgLyAxMjg7XG5cbiAgICAvLyBSb29tIGxhYmVsc1xuICAgIGNvbnN0IHN0dWRpb0xibFBvcyA9IGlzb1RvU2NyZWVuKDIuMiwgLTAuNTUsIDAsIGNmZyk7XG4gICAgY29uc3QgbGliTGJsUG9zID0gaXNvVG9TY3JlZW4oNi41LCAtMC41NSwgMCwgY2ZnKTtcbiAgICBjb25zdCBzaGFyZWRMYmxQb3MgPSBpc29Ub1NjcmVlbig1LjAsIDUuMjUsIGNmZy53YWxsSCAqIDAuOSwgY2ZnKTtcblxuICAgIGNvbnN0IHN0dWRpb0xibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzdHVkaW9MYmxQb3MueCwgc3R1ZGlvTGJsUG9zLnkgKyA4LCAnUkVIRUFSU0FMIFNUVURJTycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyY2JhMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDFkMjZjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGxpYkxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsaWJMYmxQb3MueCwgbGliTGJsUG9zLnkgKyA4LCAnUVVJRVQgTElCUkFSWSAoPDM1IGRCKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzZmZjJlNCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDFkMjZjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNoYXJlZExibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChzaGFyZWRMYmxQb3MueCwgc2hhcmVkTGJsUG9zLnkgLSA4LCAnU0hBUkVEIFdBTEwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM4ZGUyZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTAxOTIyY2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJvb21MYWJlbEdyb3VwLmFkZChbc3R1ZGlvTGJsLCBsaWJMYmwsIHNoYXJlZExibF0pO1xuXG4gICAgLy8gQ29sbGVjdCBwcm9wcyBhbmQgc29ydCBieSBpc29tZXRyaWMgZGVwdGggKHUgLSB2IGFzY2VuZGluZyA9IGJhY2stdG8tZnJvbnQpXG4gICAgaW50ZXJmYWNlIFByb3BJdGVtIHtcbiAgICAgIGRlcHRoOiBudW1iZXI7XG4gICAgICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICAgIGJhZGdlPzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgfVxuICAgIGNvbnN0IGl0ZW1zOiBQcm9wSXRlbVtdID0gW107XG5cbiAgICAvLyBJbnN0cnVtZW50cyAoc291bmQgc291cmNlcylcbiAgICBmb3IgKGNvbnN0IHNyYyBvZiB0aGlzLmxldmVsLnNvdXJjZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IGlzb1RvU2NyZWVuKHNyYy51LCBzcmMudiwgMCwgY2ZnKTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UocG9zLngsIHBvcy55LCBzcmMuc3ByaXRlS2V5KS5zZXRPcmlnaW4oMC41LCAwLjg1KTtcbiAgICAgIC8vIEZsaXAgZ3VpdGFyIGFtcCwgYmFzcyBzdGFjaywgdm9jYWwgbWljIHRvIGZhY2UgU0UgdG93YXJkIHNoYXJlZCB3YWxsXG4gICAgICBpZiAoc3JjLnNwcml0ZUtleSAhPT0gJ2RydW1fa2l0Jykge1xuICAgICAgICBzcC5zZXRGbGlwWCh0cnVlKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNjYWxlTXVsID0gc3JjLnNwcml0ZUtleSA9PT0gJ2RydW1fa2l0JyA/IDEuMDUgOiAwLjg2O1xuICAgICAgc3Auc2V0U2NhbGUoc3ByaXRlU2NhbGUgKiBzY2FsZU11bCk7XG4gICAgICB0aGlzLnNvdXJjZVNwcml0ZXMucHVzaChzcCk7XG5cbiAgICAgIC8vIFRpbnkgZnJlcXVlbmN5IGluZGljYXRvciBwaWxsIGJlbmVhdGggaW5zdHJ1bWVudFxuICAgICAgY29uc3QgZG9taW5hbnQ6IEZyZXFCYW5kID1cbiAgICAgICAgc3JjLmJhbmRzLmxvdyA+PSBzcmMuYmFuZHMubWlkICYmIHNyYy5iYW5kcy5sb3cgPj0gc3JjLmJhbmRzLmhpZ2hcbiAgICAgICAgICA/ICdsb3cnXG4gICAgICAgICAgOiBzcmMuYmFuZHMubWlkID49IHNyYy5iYW5kcy5oaWdoXG4gICAgICAgICAgICA/ICdtaWQnXG4gICAgICAgICAgICA6ICdoaWdoJztcbiAgICAgIGNvbnN0IGJhZGdlQ29sb3IgPSBkb21pbmFudCA9PT0gJ2xvdycgPyAnI2ZmN2NlNicgOiBkb21pbmFudCA9PT0gJ21pZCcgPyAnI2ZmYzI2NicgOiAnIzZjZjdmZic7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHBvcy54LCBwb3MueSArIDQsIGAke2RvbWluYW50LnRvVXBwZXJDYXNlKCl9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnOXB4JyxcbiAgICAgICAgICBjb2xvcjogYmFkZ2VDb2xvcixcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGUxNjFlY2MnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICAgIGl0ZW1zLnB1c2goeyBkZXB0aDogc3JjLnUgLSBzcmMudiwgc3ByaXRlOiBzcCwgYmFkZ2UgfSk7XG4gICAgfVxuXG4gICAgLy8gTGlicmFyeSBmdXJuaXR1cmUgKGJvb2tzaGVsdmVzKVxuICAgIGNvbnN0IHNoZWxmMVBvcyA9IGlzb1RvU2NyZWVuKDcuNDUsIDQuMTUsIDAsIGNmZyk7XG4gICAgY29uc3Qgc2hlbGYxID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzaGVsZjFQb3MueCwgc2hlbGYxUG9zLnksICdsaWJyYXJ5X3NoZWxmJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjg2KVxuICAgICAgLnNldFNjYWxlKHNwcml0ZVNjYWxlICogMS4wMik7XG4gICAgaXRlbXMucHVzaCh7IGRlcHRoOiA3LjQ1IC0gNC4xNSwgc3ByaXRlOiBzaGVsZjEgfSk7XG5cbiAgICBjb25zdCBzaGVsZjJQb3MgPSBpc29Ub1NjcmVlbig3LjQ1LCAxLjM1LCAwLCBjZmcpO1xuICAgIGNvbnN0IHNoZWxmMiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc2hlbGYyUG9zLngsIHNoZWxmMlBvcy55LCAnbGlicmFyeV9zaGVsZicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NilcbiAgICAgIC5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDEuMDIpO1xuICAgIGl0ZW1zLnB1c2goeyBkZXB0aDogNy40NSAtIDEuMzUsIHNwcml0ZTogc2hlbGYyIH0pO1xuXG4gICAgLy8gQWNvdXN0aWMgQXJjaGl0ZWN0IHdpdGggaGFuZGhlbGQgZEIgbWV0ZXIgaW4gdGhlIExpYnJhcnlcbiAgICBjb25zdCBhcmNoUG9zID0gaXNvVG9TY3JlZW4oNi4yNSwgMi41NSwgMCwgY2ZnKTtcbiAgICBjb25zdCBhcmNoID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShhcmNoUG9zLngsIGFyY2hQb3MueSwgJ2FyY2hpdGVjdCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgIC5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDEuMDIpO1xuICAgIHRoaXMuYXJjaGl0ZWN0U3ByaXRlID0gYXJjaDtcbiAgICBpdGVtcy5wdXNoKHsgZGVwdGg6IDYuMjUgLSAyLjU1LCBzcHJpdGU6IGFyY2ggfSk7XG5cbiAgICBpdGVtcy5zb3J0KChhLCBiKSA9PiBhLmRlcHRoIC0gYi5kZXB0aCk7XG4gICAgZm9yIChjb25zdCBpdCBvZiBpdGVtcykge1xuICAgICAgdGhpcy5wcm9wQ29udGFpbmVyLmFkZChpdC5zcHJpdGUpO1xuICAgICAgaWYgKGl0LmJhZGdlKSB0aGlzLnByb3BDb250YWluZXIuYWRkKGl0LmJhZGdlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYWxscygpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldElzb0NvbmZpZygpO1xuICAgIGNvbnN0IGcgPSB0aGlzLndhbGxHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBEcmF3IG9yZGVyOiBiYWNrTGVmdCAmIGJhY2tSaWdodCBmaXJzdCwgdGhlbiBzaGFyZWQgd2FsbCwgdGhlbiBmcm9udExlZnQgY3V0YXdheVxuICAgIGNvbnN0IG9yZGVyOiBXYWxsU2xvdFN0YXRlW10gPSBbXG4gICAgICAuLi50aGlzLnNsb3RzLmZpbHRlcigocykgPT4gcy5zaWRlID09PSAnYmFja0xlZnQnKSxcbiAgICAgIC4uLnRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnNpZGUgPT09ICdiYWNrUmlnaHQnKSxcbiAgICAgIC4uLnRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnNpZGUgPT09ICdzaGFyZWQnKSxcbiAgICAgIC4uLnRoaXMuc2xvdHMuZmlsdGVyKChzKSA9PiBzLnNpZGUgPT09ICdmcm9udExlZnQnKSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBzbG90IG9mIG9yZGVyKSB7XG4gICAgICBjb25zdCBtYXQgPSBNQVRFUklBTFNbc2xvdC5tYXRlcmlhbF07XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSBzbG90LmlkID09PSB0aGlzLmhvdmVyZWRTbG90SWQ7XG4gICAgICBjb25zdCBpc0Zyb250ID0gc2xvdC5zaWRlID09PSAnZnJvbnRMZWZ0JztcbiAgICAgIGNvbnN0IGlzU2hhcmVkID0gc2xvdC5zaWRlID09PSAnc2hhcmVkJztcbiAgICAgIGNvbnN0IGhNdWwgPSBpc0Zyb250ID8gMC4zNCA6IGlzU2hhcmVkID8gMC43MiA6IDAuOTY7XG4gICAgICBjb25zdCB3aCA9IGNmZy53YWxsSCAqIGhNdWw7XG5cbiAgICAgIGNvbnN0IGIxID0gaXNvVG9TY3JlZW4oc2xvdC51MSwgc2xvdC52MSwgMCwgY2ZnKTtcbiAgICAgIGNvbnN0IGIyID0gaXNvVG9TY3JlZW4oc2xvdC51Miwgc2xvdC52MiwgMCwgY2ZnKTtcbiAgICAgIGNvbnN0IHQyID0gaXNvVG9TY3JlZW4oc2xvdC51Miwgc2xvdC52Miwgd2gsIGNmZyk7XG4gICAgICBjb25zdCB0MSA9IGlzb1RvU2NyZWVuKHNsb3QudTEsIHNsb3QudjEsIHdoLCBjZmcpO1xuXG4gICAgICAvLyBCYXNlIHBhbmVsIGZpbGxcbiAgICAgIGNvbnN0IGZpbGxBbHBoYSA9IHNsb3QubWF0ZXJpYWwgPT09ICdhaXJnYXAnID8gMC41OCA6IGlzRnJvbnQgPyAwLjg4IDogMC45NDtcbiAgICAgIGcuZmlsbFN0eWxlKG1hdC5jb2xvciwgZmlsbEFscGhhKTtcbiAgICAgIGcuZmlsbFBvaW50cyhbYjEsIGIyLCB0MiwgdDFdLCB0cnVlKTtcblxuICAgICAgLy8gTWF0ZXJpYWwtc3BlY2lmaWMgYXJjaGl0ZWN0dXJhbCBwYXR0ZXJuXG4gICAgICBpZiAoc2xvdC5tYXRlcmlhbCA9PT0gJ2ZvYW0nKSB7XG4gICAgICAgIC8vIFB5cmFtaWQgYWNvdXN0aWMgZm9hbSByaWRnZSBsaW5lc1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIG1hdC5hY2NlbnRDb2xvciwgMC43NSk7XG4gICAgICAgIGZvciAobGV0IGsgPSAxOyBrIDw9IDM7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSBrIC8gNDtcbiAgICAgICAgICBjb25zdCBtMSA9IHsgeDogYjEueCArIChiMi54IC0gYjEueCkgKiBmcmFjLCB5OiBiMS55ICsgKGIyLnkgLSBiMS55KSAqIGZyYWMgfTtcbiAgICAgICAgICBjb25zdCBtMiA9IHsgeDogdDEueCArICh0Mi54IC0gdDEueCkgKiBmcmFjLCB5OiB0MS55ICsgKHQyLnkgLSB0MS55KSAqIGZyYWMgfTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKG0xLngsIG0xLnksIG0yLngsIG0yLnkpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IG1pZEwgPSB7IHg6IChiMS54ICsgdDEueCkgKiAwLjUsIHk6IChiMS55ICsgdDEueSkgKiAwLjUgfTtcbiAgICAgICAgY29uc3QgbWlkUiA9IHsgeDogKGIyLnggKyB0Mi54KSAqIDAuNSwgeTogKGIyLnkgKyB0Mi55KSAqIDAuNSB9O1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKG1pZEwueCwgbWlkTC55LCBtaWRSLngsIG1pZFIueSk7XG4gICAgICB9IGVsc2UgaWYgKHNsb3QubWF0ZXJpYWwgPT09ICdkcnl3YWxsJykge1xuICAgICAgICAvLyBUaGljayBkb3VibGUtbWFzcyB0b3AgY2FwICYgc2VhbVxuICAgICAgICBnLmxpbmVTdHlsZSgzLCBtYXQuYWNjZW50Q29sb3IsIDAuOSk7XG4gICAgICAgIGcubGluZUJldHdlZW4odDEueCwgdDEueSwgdDIueCwgdDIueSk7XG4gICAgICAgIGNvbnN0IHExID0geyB4OiBiMS54ICsgKHQxLnggLSBiMS54KSAqIDAuMjIsIHk6IGIxLnkgKyAodDEueSAtIGIxLnkpICogMC4yMiB9O1xuICAgICAgICBjb25zdCBxMiA9IHsgeDogYjIueCArICh0Mi54IC0gYjIueCkgKiAwLjIyLCB5OiBiMi55ICsgKHQyLnkgLSBiMi55KSAqIDAuMjIgfTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDZiM2ExYiwgMC44KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihxMS54LCBxMS55LCBxMi54LCBxMi55KTtcbiAgICAgIH0gZWxzZSBpZiAoc2xvdC5tYXRlcmlhbCA9PT0gJ2FpcmdhcCcpIHtcbiAgICAgICAgLy8gRGVjb3VwbGVkIGRvdWJsZS1wYW5lIGdsYXNzIGZyYW1lIHdpdGggYWlyLWdhcCBkaWFnb25hbCBzaGVlblxuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIG1hdC5hY2NlbnRDb2xvciwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlUG9pbnRzKFtiMSwgYjIsIHQyLCB0MV0sIHRydWUpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4ZDhmOGZmLCAwLjcpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIGIxLnggKyAoYjIueCAtIGIxLngpICogMC4yNSxcbiAgICAgICAgICBiMS55ICsgKGIyLnkgLSBiMS55KSAqIDAuMjUgLSB3aCAqIDAuMTUsXG4gICAgICAgICAgYjEueCArIChiMi54IC0gYjEueCkgKiAwLjcyLFxuICAgICAgICAgIGIxLnkgKyAoYjIueSAtIGIxLnkpICogMC43MiAtIHdoICogMC44NVxuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChzbG90Lm1hdGVyaWFsID09PSAnZGlmZnVzZXInKSB7XG4gICAgICAgIC8vIENlZGFyIHNsYXRzICsgY3Jpc3AgZGlyZWN0aW9uYWwgYm91bmNlIGFycm93IHNob3dpbmcgZGlmZnVzZXIgdGlsdFxuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDZiNDQxMCwgMC43NSk7XG4gICAgICAgIGZvciAobGV0IGsgPSAxOyBrIDw9IDI7IGsrKykge1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSBrIC8gMztcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgICAgYjEueCArIChiMi54IC0gYjEueCkgKiBmcmFjLFxuICAgICAgICAgICAgYjEueSArIChiMi55IC0gYjEueSkgKiBmcmFjLFxuICAgICAgICAgICAgdDEueCArICh0Mi54IC0gdDEueCkgKiBmcmFjLFxuICAgICAgICAgICAgdDEueSArICh0Mi55IC0gdDEueSkgKiBmcmFjXG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIERyYXcgcmVmbGVjdGlvbiBkaXJlY3Rpb24gYXJyb3cgb24gdGhlIGZsb29yIHBvaW50aW5nIGFsb25nIHRpbHRlZCBub3JtYWxcbiAgICAgICAgY29uc3QgbWlkVSA9IChzbG90LnUxICsgc2xvdC51MikgKiAwLjU7XG4gICAgICAgIGNvbnN0IG1pZFYgPSAoc2xvdC52MSArIHNsb3QudjIpICogMC41O1xuICAgICAgICBjb25zdCB0aWx0ID0gRElGRlVTRVJfQU5HTEVTX1JBRFtzbG90LmFuZ2xlSW5kZXggJSBESUZGVVNFUl9BTkdMRVNfUkFELmxlbmd0aF07XG4gICAgICAgIGNvbnN0IGMgPSBNYXRoLmNvcyh0aWx0KTtcbiAgICAgICAgY29uc3QgcyA9IE1hdGguc2luKHRpbHQpO1xuICAgICAgICBjb25zdCBkbnggPSBzbG90Lm54ICogYyAtIHNsb3QubnkgKiBzO1xuICAgICAgICBjb25zdCBkbnkgPSBzbG90Lm54ICogcyArIHNsb3QubnkgKiBjO1xuXG4gICAgICAgIGNvbnN0IGFTdGFydCA9IGlzb1RvU2NyZWVuKG1pZFUsIG1pZFYsIHdoICogMC40NSwgY2ZnKTtcbiAgICAgICAgY29uc3QgYUVuZCA9IGlzb1RvU2NyZWVuKG1pZFUgKyBkbnggKiAwLjY1LCBtaWRWICsgZG55ICogMC42NSwgd2ggKiAwLjQ1LCBjZmcpO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZmZTQ4NCwgMSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oYVN0YXJ0LngsIGFTdGFydC55LCBhRW5kLngsIGFFbmQueSk7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlNDg0LCAxKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGFFbmQueCwgYUVuZC55LCA0KTtcbiAgICAgIH1cblxuICAgICAgLy8gT3V0bGluZSAmIGhvdmVyIGhpZ2hsaWdodFxuICAgICAgY29uc3QgYm9yZGVyQ29sb3IgPSBpc0hvdmVyZWRcbiAgICAgICAgPyAweGZmZmZmZlxuICAgICAgICA6IGlzU2hhcmVkXG4gICAgICAgICAgPyAweDdlZjVlYVxuICAgICAgICAgIDogMHgxNjIwMmE7XG4gICAgICBnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAzIDogaXNTaGFyZWQgPyAyIDogMS41LCBib3JkZXJDb2xvciwgaXNIb3ZlcmVkID8gMSA6IDAuOSk7XG4gICAgICBnLnN0cm9rZVBvaW50cyhbYjEsIGIyLCB0MiwgdDFdLCB0cnVlKTtcblxuICAgICAgLy8gU3VidGxlIGludGVyYWN0aXZlIHNsb3QgZG90IG9uIHNoYXJlZC91bnRyZWF0ZWQgd2FsbHMgc28gcGxheWVycyBpbW1lZGlhdGVseSBzZWUgY2xpY2thYmxlIHNlZ21lbnRzXG4gICAgICBpZiAoc2xvdC5tYXRlcmlhbCA9PT0gJ3RpbGUnICYmICFzbG90LmxvY2tlZCkge1xuICAgICAgICBjb25zdCBtaWQgPSB7XG4gICAgICAgICAgeDogKGIxLnggKyBiMi54ICsgdDEueCArIHQyLngpICogMC4yNSxcbiAgICAgICAgICB5OiAoYjEueSArIGIyLnkgKyB0MS55ICsgdDIueSkgKiAwLjI1LFxuICAgICAgICB9O1xuICAgICAgICBnLmZpbGxTdHlsZShpc0hvdmVyZWQgPyAweGZmZmZmZiA6IDB4OWNiOWNjLCBpc0hvdmVyZWQgPyAwLjk1IDogMC40NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShtaWQueCwgbWlkLnksIGlzSG92ZXJlZCA/IDQgOiAyLjUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluZFdhbGxTbG90QXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBXYWxsU2xvdFN0YXRlIHwgbnVsbCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRJc29Db25maWcoKTtcbiAgICBsZXQgYmVzdDogV2FsbFNsb3RTdGF0ZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuXG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGNvbnN0IGhNdWwgPSBzbG90LnNpZGUgPT09ICdmcm9udExlZnQnID8gMC4zNCA6IHNsb3Quc2lkZSA9PT0gJ3NoYXJlZCcgPyAwLjcyIDogMC45NjtcbiAgICAgIGNvbnN0IHdoID0gY2ZnLndhbGxIICogaE11bDtcbiAgICAgIGNvbnN0IG1pZFUgPSAoc2xvdC51MSArIHNsb3QudTIpICogMC41O1xuICAgICAgY29uc3QgbWlkViA9IChzbG90LnYxICsgc2xvdC52MikgKiAwLjU7XG4gICAgICBjb25zdCBjZW50ZXIgPSBpc29Ub1NjcmVlbihtaWRVLCBtaWRWLCB3aCAqIDAuNSwgY2ZnKTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHggLSBjZW50ZXIueCwgeSAtIGNlbnRlci55KTtcbiAgICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDI0LCBjZmcuaGFsZlcgKiAwLjY4KTtcbiAgICAgIGlmIChkaXN0IDwgaGl0UmFkaXVzICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIGJlc3QgPSBzbG90O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldElzb0NvbmZpZygpO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmZpbmRXYWxsU2xvdEF0KHgsIHkpO1xuICAgIGNvbnN0IG5leHRIb3ZlciA9IHNsb3QgPyBzbG90LmlkIDogbnVsbDtcbiAgICBpZiAobmV4dEhvdmVyICE9PSB0aGlzLmhvdmVyZWRTbG90SWQpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFNsb3RJZCA9IG5leHRIb3ZlcjtcbiAgICAgIHRoaXMuZHJhd1dhbGxzKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Vyc29yIGRCIGluc3BlY3Rpb24gb24gZmxvb3IgdGlsZXNcbiAgICBjb25zdCBpc28gPSBzY3JlZW5Ub0lzbyh4LCB5LCBjZmcpO1xuICAgIGNvbnN0IGl1ID0gTWF0aC5mbG9vcihpc28udSk7XG4gICAgY29uc3QgaXYgPSBNYXRoLmZsb29yKGlzby52KTtcbiAgICBpZiAoaXUgPj0gMCAmJiBpdSA8IHRoaXMuc2ltUmVzdWx0LmdyaWRVICYmIGl2ID49IDAgJiYgaXYgPCB0aGlzLnNpbVJlc3VsdC5ncmlkVikge1xuICAgICAgdGhpcy5pbnNwZWN0RGIgPSB0aGlzLnNpbVJlc3VsdC5oZWF0bWFwW2l1XVtpdl07XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaW5zcGVjdERiID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVMaXZlSHVkVmFsdWVzKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdvcmxkQ2xpY2soeDogbnVtYmVyLCB5OiBudW1iZXIsIGlzUmlnaHRDbGljazogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmZpbmRXYWxsU2xvdEF0KHgsIHkpO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIGlmIChzbG90LmxvY2tlZCkge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1RoaXMgc3RydWN0dXJhbCB3YWxsIHNlZ21lbnQgaXMgbG9ja2VkLicsIDIuMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5sYXN0RWRpdGVkU2xvdElkID0gc2xvdC5pZDtcblxuICAgIC8vIFJpZ2h0LWNsaWNrIGFsd2F5cyBjbGVhcnMgdG8gSGFyZCBUaWxlXG4gICAgaWYgKGlzUmlnaHRDbGljayB8fCB0aGlzLnNlbGVjdGVkTWF0ZXJpYWwgPT09ICd0aWxlJykge1xuICAgICAgaWYgKHNsb3QubWF0ZXJpYWwgIT09ICd0aWxlJykge1xuICAgICAgICBzbG90Lm1hdGVyaWFsID0gJ3RpbGUnO1xuICAgICAgICBhdWRpby5wbGF5KCdzZnhfcmVtb3ZlJywgMC41KTtcbiAgICAgICAgdGhpcy5vblNsb3RzQ2hhbmdlZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENsaWNraW5nIGFuIGV4aXN0aW5nIGRpZmZ1c2VyIHJvdGF0ZXMgaXQhXG4gICAgaWYgKHNsb3QubWF0ZXJpYWwgPT09ICdkaWZmdXNlcicgJiYgdGhpcy5zZWxlY3RlZE1hdGVyaWFsID09PSAnZGlmZnVzZXInKSB7XG4gICAgICBzbG90LmFuZ2xlSW5kZXggPSAoc2xvdC5hbmdsZUluZGV4ICsgMSkgJSBESUZGVVNFUl9BTkdMRVNfUkFELmxlbmd0aDtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NmeF9yb3RhdGUnLCAwLjU1KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgICBgRGlmZnVzZXIgcm90YXRlZCB0byAke0RJRkZVU0VSX0FOR0xFX0xBQkVMU1tzbG90LmFuZ2xlSW5kZXhdfWAsXG4gICAgICAgIDEuNlxuICAgICAgKTtcbiAgICAgIHRoaXMub25TbG90c0NoYW5nZWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBidWRnZXQgZGVsdGFcbiAgICBjb25zdCBvbGRDb3N0ID0gTUFURVJJQUxTW3Nsb3QubWF0ZXJpYWxdLmNvc3Q7XG4gICAgY29uc3QgbmV3Q29zdCA9IE1BVEVSSUFMU1t0aGlzLnNlbGVjdGVkTWF0ZXJpYWxdLmNvc3Q7XG4gICAgY29uc3QgZGVsdGEgPSBuZXdDb3N0IC0gb2xkQ29zdDtcbiAgICBpZiAoZGVsdGEgPiB0aGlzLmdldEJ1ZGdldFJlbWFpbmluZygpKSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfZmFpbCcsIDAuNCk7XG4gICAgICB0aGlzLnNob3dUb2FzdChgTm90IGVub3VnaCBidWRnZXQhIE5lZWQgJCR7ZGVsdGF9IG1vcmUgKGNsZWFyIGEgdGlsZSB0byByZWZ1bmQpLmAsIDIuNCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUGxhY2Ugc2VsZWN0ZWQgbWF0ZXJpYWxcbiAgICBzbG90Lm1hdGVyaWFsID0gdGhpcy5zZWxlY3RlZE1hdGVyaWFsO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkTWF0ZXJpYWwgPT09ICdkaWZmdXNlcicpIHtcbiAgICAgIC8vIFBpY2sgYSBzbWFydCBpbml0aWFsIGFuZ2xlIHRoYXQgcG9pbnRzIGF3YXkgZnJvbSB0aGUgbmVhcmVzdCBjb3JuZXJcbiAgICAgIHNsb3QuYW5nbGVJbmRleCA9IHNsb3QuaW5kZXggPj0gMyA/IDAgOiAyO1xuICAgIH1cbiAgICBhdWRpby5wbGF5KCdzZnhfcGxhY2UnLCAwLjYpO1xuICAgIHRoaXMub25TbG90c0NoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcm90YXRlQWN0aXZlRGlmZnVzZXIoKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0SWQgPSB0aGlzLmhvdmVyZWRTbG90SWQgPz8gdGhpcy5sYXN0RWRpdGVkU2xvdElkO1xuICAgIGxldCBzbG90ID0gdGFyZ2V0SWQgPyB0aGlzLnNsb3RzLmZpbmQoKHMpID0+IHMuaWQgPT09IHRhcmdldElkICYmIHMubWF0ZXJpYWwgPT09ICdkaWZmdXNlcicpIDogdW5kZWZpbmVkO1xuICAgIGlmICghc2xvdCkge1xuICAgICAgc2xvdCA9IHRoaXMuc2xvdHMuZmluZCgocykgPT4gcy5tYXRlcmlhbCA9PT0gJ2RpZmZ1c2VyJyk7XG4gICAgfVxuICAgIGlmICghc2xvdCkge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ1BsYWNlIGFuIEFuZ2xlZCBEaWZmdXNlciBvbiBhIHdhbGwgZmlyc3QsIHRoZW4gcHJlc3MgUiB0byByb3RhdGUgaXQuJywgMi40KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc2xvdC5hbmdsZUluZGV4ID0gKHNsb3QuYW5nbGVJbmRleCArIDEpICUgRElGRlVTRVJfQU5HTEVTX1JBRC5sZW5ndGg7XG4gICAgYXVkaW8ucGxheSgnc2Z4X3JvdGF0ZScsIDAuNTUpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBEaWZmdXNlciBhbmdsZTogJHtESUZGVVNFUl9BTkdMRV9MQUJFTFNbc2xvdC5hbmdsZUluZGV4XX1gLCAxLjYpO1xuICAgIHRoaXMub25TbG90c0NoYW5nZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0TWF0ZXJpYWwobWF0OiBNYXRlcmlhbElkKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZE1hdGVyaWFsID0gbWF0O1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF91aScsIDAuNCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMudXBkYXRlTGl2ZUh1ZFZhbHVlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVIZWF0bWFwKCk6IHZvaWQge1xuICAgIHRoaXMuc2hvd0hlYXRtYXAgPSAhdGhpcy5zaG93SGVhdG1hcDtcbiAgICBhdWRpby5wbGF5KCdzZnhfdWknLCAwLjQpO1xuICAgIHRoaXMuZHJhd0Zsb29yQW5kSGVhdG1hcCgpO1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVIdWRWYWx1ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25TbG90c0NoYW5nZWQoKTogdm9pZCB7XG4gICAgdGhpcy5yZWNvbXB1dGVBY291c3RpY3ModHJ1ZSk7XG4gICAgdGhpcy5kcmF3Rmxvb3JBbmRIZWF0bWFwKCk7XG4gICAgdGhpcy5kcmF3V2FsbHMoKTtcbiAgICB0aGlzLnVwZGF0ZUxpdmVIdWRWYWx1ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MDA7XG4gICAgdGhpcy5odWRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFRPUCBCQVIgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gICAgY29uc3QgdG9wSCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IHRvcEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgKiAwLjUsIHRvcEggKiAwLjUsIHcsIHRvcEgsIDB4MGYxODIxLCAwLjkyKTtcbiAgICBjb25zdCB0b3BCb3JkZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAqIDAuNSwgdG9wSCwgdywgMiwgMHgzNTU1NmUsIDEpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbdG9wQmcsIHRvcEJvcmRlcl0pO1xuXG4gICAgLy8gTWVudSBidXR0b24gKG9mZnNldCByaWdodCBvZiB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSBzYWZlIHpvbmUpXG4gICAgY29uc3QgbWVudVggPSBjb21wYWN0ID8gOTIgOiA5NjtcbiAgICBjb25zdCBtZW51QnRuID0gdGhpcy5tYWtlQnV0dG9uKG1lbnVYLCB0b3BIICogMC41LCA3NiwgMzIsICdNRU5VJywgMHgxZDJkM2IsIDB4NGI3MDhjLCAxMywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChtZW51QnRuKTtcblxuICAgIC8vIExldmVsIHRpdGxlXG4gICAgY29uc3QgbHZsTGFiZWwgPSBjb21wYWN0ID8gYExWTCAke3RoaXMubGV2ZWwuaWR9YCA6IHRoaXMubGV2ZWwudGl0bGUudG9VcHBlckNhc2UoKTtcbiAgICBjb25zdCBsdmxUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobWVudVggKyA1MCwgdG9wSCAqIDAuNSwgbHZsTGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmNGU4ZDQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQobHZsVHh0KTtcblxuICAgIC8vIENlbnRlci1yaWdodCBzdGF0czogUXVpZXQgSG91cnMgVGltZXIgKyBCdWRnZXRcbiAgICBjb25zdCBjZW50ZXJYID0gY29tcGFjdCA/IHcgKiAwLjUyIDogdyAqIDAuNTQ7XG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCAtIChjb21wYWN0ID8gNTggOiA3NCksIHRvcEggKiAwLjUsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmJ1ZGdldFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCArIChjb21wYWN0ID8gNTggOiA3OCksIHRvcEggKiAwLjUsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2VmNWVhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RoaXMudGltZXJUZXh0LCB0aGlzLmJ1ZGdldFRleHRdKTtcblxuICAgIC8vIFRvcC1yaWdodCBidXR0b25zOiBIZWF0bWFwIHRvZ2dsZSAmIEF1ZGlvIHRvZ2dsZVxuICAgIGNvbnN0IGhlYXRCdG4gPSB0aGlzLm1ha2VCdXR0b24oXG4gICAgICB3IC0gKGNvbXBhY3QgPyAxMjggOiAxNDgpLFxuICAgICAgdG9wSCAqIDAuNSxcbiAgICAgIGNvbXBhY3QgPyA4NiA6IDEwNCxcbiAgICAgIDMyLFxuICAgICAgdGhpcy5zaG93SGVhdG1hcCA/ICdIRUFUOiBPTicgOiAnSEVBVDogT0ZGJyxcbiAgICAgIHRoaXMuc2hvd0hlYXRtYXAgPyAweDIwNjg2NSA6IDB4MWQyZDNiLFxuICAgICAgdGhpcy5zaG93SGVhdG1hcCA/IDB4NjJlYmQ4IDogMHg0YjcwOGMsXG4gICAgICAxMixcbiAgICAgICgpID0+IHRoaXMudG9nZ2xlSGVhdG1hcCgpXG4gICAgKTtcbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5tYWtlQnV0dG9uKFxuICAgICAgdyAtIChjb21wYWN0ID8gNDIgOiA0OCksXG4gICAgICB0b3BIICogMC41LFxuICAgICAgNzIsXG4gICAgICAzMixcbiAgICAgIGF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdBVURJTycsXG4gICAgICAweDFkMmQzYixcbiAgICAgIDB4NGI3MDhjLFxuICAgICAgMTIsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YTtcbiAgICAgICAgc2F2ZS5tdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHNhdmUpO1xuICAgICAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTGl2ZUh1ZFZhbHVlcygpO1xuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtoZWF0QnRuLCBtdXRlQnRuXSk7XG5cbiAgICAvLyBcdTI1MDBcdTI1MDBcdTI1MDAgSEFOREhFTEQgREVDSUJFTCBNRVRFUiBQQU5FTCAoUklHSFQgU0lERSkgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gICAgY29uc3QgbWV0ZXJXID0gY29tcGFjdCA/IDE1NiA6IDIwNjtcbiAgICBjb25zdCBtZXRlckggPSBjb21wYWN0ID8gMTk2IDogMjQ2O1xuICAgIGNvbnN0IG1ldGVyWCA9IHcgLSBtZXRlclcgKiAwLjUgLSAxMjtcbiAgICBjb25zdCBtZXRlclkgPSB0b3BIICsgbWV0ZXJIICogMC41ICsgKGNvbXBhY3QgPyAxMCA6IDE4KTtcblxuICAgIGNvbnN0IG1ldGVyU2hlbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShtZXRlclgsIG1ldGVyWSwgbWV0ZXJXLCBtZXRlckgsIDB4MTIxYzI1LCAwLjk1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4NDk3NDhmKTtcbiAgICBjb25zdCBtZXRlckhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtZXRlclgsIG1ldGVyWSAtIG1ldGVySCAqIDAuNSArIDE2LCAnTElCUkFSWSBkQiBNRVRFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM4ZGUyZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNjcmVlblJlY3QgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShtZXRlclgsIG1ldGVyWSAtIG1ldGVySCAqIDAuNSArIChjb21wYWN0ID8gNTYgOiA2NCksIG1ldGVyVyAtIDIyLCBjb21wYWN0ID8gNDggOiA1OCwgMHgwYTExMTgsIDEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDJjNGI2MSk7XG5cbiAgICB0aGlzLmRiVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG1ldGVyWCwgbWV0ZXJZIC0gbWV0ZXJIICogMC41ICsgKGNvbXBhY3QgPyA1MCA6IDU2KSwgJzQyLjAgZEInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMjRkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0YXJnZXRMYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobWV0ZXJYLCBtZXRlclkgLSBtZXRlckggKiAwLjUgKyAoY29tcGFjdCA/IDcyIDogODIpLCBgVEFSR0VUIDwgJHt0aGlzLmxldmVsLnRhcmdldERifS4wIGRCYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzlkYjZjOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tZXRlckZpbGxHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmluc3BlY3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG1ldGVyWCwgbWV0ZXJZICsgbWV0ZXJIICogMC41IC0gKGNvbXBhY3QgPyAxNiA6IDIwKSwgJ0hPVkVSIFRJTEUgVE8gSU5TUEVDVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzlweCcgOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnIzhhYTRiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIG1ldGVyU2hlbGwsXG4gICAgICBtZXRlckhlYWRlcixcbiAgICAgIHNjcmVlblJlY3QsXG4gICAgICB0aGlzLmRiVmFsdWVUZXh0LFxuICAgICAgdGFyZ2V0TGJsLFxuICAgICAgdGhpcy5tZXRlckZpbGxHcmFwaGljcyxcbiAgICAgIHRoaXMuaW5zcGVjdFRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBGcmVxdWVuY3kgYmFuZCBsYWJlbHMgbmV4dCB0byB0aGUgMyBtaW5pIGJhcnMgaW5zaWRlIHRoZSBtZXRlciAoYWRkZWQgQUZURVIgbWV0ZXJTaGVsbCBzbyB0aGV5IHN0YXkgY3Jpc3Agb24gdG9wKVxuICAgIGNvbnN0IGJhclcgPSBtZXRlclcgLSAyNjtcbiAgICBjb25zdCBiYXJYID0gbWV0ZXJYIC0gYmFyVyAqIDAuNTtcbiAgICBjb25zdCBiYW5kVG9wID0gbWV0ZXJZIC0gbWV0ZXJIICogMC41ICsgKGNvbXBhY3QgPyA5NCA6IDEwOCkgKyAoY29tcGFjdCA/IDIyIDogMjgpO1xuICAgIGNvbnN0IHJvd1N0ZXAgPSBjb21wYWN0ID8gMTggOiAyNDtcbiAgICBjb25zdCBiYW5kTGFiZWxzOiB7IHRleHQ6IHN0cmluZzsgY29sb3I6IHN0cmluZyB9W10gPSBbXG4gICAgICB7IHRleHQ6ICdMT1cnLCBjb2xvcjogJyNmZjdjZTYnIH0sXG4gICAgICB7IHRleHQ6ICdNSUQnLCBjb2xvcjogJyNmZmMyNjYnIH0sXG4gICAgICB7IHRleHQ6ICdISScsIGNvbG9yOiAnIzZjZjdmZicgfSxcbiAgICBdO1xuICAgIGJhbmRMYWJlbHMuZm9yRWFjaCgoYmwsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbHkgPSBiYW5kVG9wICsgaWR4ICogcm93U3RlcCArIDQ7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChiYXJYLCBseSwgYmwudGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzlweCcgOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6IGJsLmNvbG9yLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQobGJsKTtcbiAgICB9KTtcblxuICAgIC8vIFJlc29uYW5jZSB3YXJuaW5nIGJhZGdlIHVuZGVyIG1ldGVyIChvbmx5IHdoZW4gbGV2ZWwgaGFzIHJlc29uYW5jZSB0cmFwcylcbiAgICBpZiAodGhpcy5sZXZlbC50cmFwcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBiYWRnZVkgPSBtZXRlclkgKyBtZXRlckggKiAwLjUgKyAyMjtcbiAgICAgIHRoaXMucmVzb25hbmNlQmFkZ2VCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUobWV0ZXJYLCBiYWRnZVksIG1ldGVyVywgMjgsIDB4M2IxNzI4LCAwLjk0KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmNWM5Nyk7XG4gICAgICB0aGlzLnJlc29uYW5jZUJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG1ldGVyWCwgYmFkZ2VZLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZiMGNjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKFt0aGlzLnJlc29uYW5jZUJhZGdlQmcsIHRoaXMucmVzb25hbmNlQmFkZ2VUZXh0XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVzb25hbmNlQmFkZ2VCZyA9IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMucmVzb25hbmNlQmFkZ2VUZXh0ID0gdW5kZWZpbmVkO1xuICAgIH1cblxuICAgIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBCT1RUT00gTUFURVJJQUwgUEFMRVRURSAmIFJVTiBURVNUIEJBUiBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAgICBjb25zdCBib3RIID0gY29tcGFjdCA/IDc0IDogOTI7XG4gICAgY29uc3QgYm90WSA9IGggLSBib3RIICogMC41O1xuICAgIGNvbnN0IGJvdEJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgKiAwLjUsIGJvdFksIHcsIGJvdEgsIDB4MGYxODIxLCAwLjk1KTtcbiAgICBjb25zdCBib3RUb3BMaW5lID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgKiAwLjUsIGggLSBib3RILCB3LCAyLCAweDM1NTU2ZSwgMSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtib3RCZywgYm90VG9wTGluZV0pO1xuXG4gICAgLy8gUmlnaHQtc2lkZSBhY3Rpb24gYnV0dG9uczogUm90YXRlICsgUnVuIFNvdW5kIFRlc3RcbiAgICBjb25zdCB0ZXN0VyA9IGNvbXBhY3QgPyAxMzIgOiAxNjg7XG4gICAgY29uc3Qgcm90VyA9IGNvbXBhY3QgPyA4NCA6IDEwMjtcbiAgICBjb25zdCB0ZXN0WCA9IHcgLSB0ZXN0VyAqIDAuNSAtIDEyO1xuICAgIGNvbnN0IHJvdFggPSB0ZXN0WCAtIHRlc3RXICogMC41IC0gcm90VyAqIDAuNSAtIDg7XG5cbiAgICBjb25zdCB0ZXN0QnRuID0gdGhpcy5tYWtlQnV0dG9uKFxuICAgICAgdGVzdFgsXG4gICAgICBib3RZLFxuICAgICAgdGVzdFcsXG4gICAgICBjb21wYWN0ID8gNTAgOiA1OCxcbiAgICAgICdSVU4gVEVTVCcsXG4gICAgICAweDFkOGE3ZSxcbiAgICAgIDB4NzBmNWU2LFxuICAgICAgY29tcGFjdCA/IDE1IDogMTgsXG4gICAgICAoKSA9PiB0aGlzLnN0YXJ0U291bmRUZXN0KClcbiAgICApO1xuICAgIGNvbnN0IHJvdEJ0biA9IHRoaXMubWFrZUJ1dHRvbihcbiAgICAgIHJvdFgsXG4gICAgICBib3RZLFxuICAgICAgcm90VyxcbiAgICAgIGNvbXBhY3QgPyA1MCA6IDU4LFxuICAgICAgJ1JPVEFURSAoUiknLFxuICAgICAgMHg1ZTQzMTQsXG4gICAgICAweGY1YzQ1MyxcbiAgICAgIGNvbXBhY3QgPyAxMSA6IDEzLFxuICAgICAgKCkgPT4gdGhpcy5yb3RhdGVBY3RpdmVEaWZmdXNlcigpXG4gICAgKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3Rlc3RCdG4sIHJvdEJ0bl0pO1xuXG4gICAgLy8gTWF0ZXJpYWwgcGFsZXR0ZSBjYXJkcyBvbiB0aGUgbGVmdC9jZW50ZXIgb2YgYm90dG9tIGJhclxuICAgIGNvbnN0IHBhbGV0dGVSaWdodCA9IHJvdFggLSByb3RXICogMC41IC0gMTI7XG4gICAgY29uc3QgcGFsZXR0ZUxlZnQgPSAxMjtcbiAgICBjb25zdCBhdmFpbFBhbFcgPSBNYXRoLm1heCgyNDAsIHBhbGV0dGVSaWdodCAtIHBhbGV0dGVMZWZ0KTtcbiAgICBjb25zdCBjYXJkR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKFxuICAgICAgY29tcGFjdCA/IDExNCA6IDE0OCxcbiAgICAgIChhdmFpbFBhbFcgLSBjYXJkR2FwICogKFBMQUNFQUJMRV9NQVRFUklBTFMubGVuZ3RoIC0gMSkpIC8gUExBQ0VBQkxFX01BVEVSSUFMUy5sZW5ndGhcbiAgICApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDU4IDogNzA7XG4gICAgY29uc3QgY29tcGFjdE5hbWVzOiBSZWNvcmQ8TWF0ZXJpYWxJZCwgc3RyaW5nPiA9IHtcbiAgICAgIGZvYW06ICdGb2FtJyxcbiAgICAgIGRyeXdhbGw6ICdEcnl3YWxsJyxcbiAgICAgIGFpcmdhcDogJ0FpciBHYXAnLFxuICAgICAgZGlmZnVzZXI6ICdEaWZmdXNlcicsXG4gICAgICB0aWxlOiAnQ2xlYXInLFxuICAgIH07XG5cbiAgICBQTEFDRUFCTEVfTUFURVJJQUxTLmZvckVhY2goKG1hdElkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG1hdCA9IE1BVEVSSUFMU1ttYXRJZF07XG4gICAgICBjb25zdCBjeCA9IHBhbGV0dGVMZWZ0ICsgY2FyZFcgKiAwLjUgKyBpZHggKiAoY2FyZFcgKyBjYXJkR2FwKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gbWF0SWQgPT09IHRoaXMuc2VsZWN0ZWRNYXRlcmlhbDtcblxuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYm90WSk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoMCwgMCwgY2FyZFcsIGNhcmRILCBzZWxlY3RlZCA/IDB4MjAzODRhIDogMHgxNjIyMmQsIDAuOTgpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZShzZWxlY3RlZCA/IDIuNSA6IDEuNSwgc2VsZWN0ZWQgPyBtYXQuYWNjZW50Q29sb3IgOiAweDNiNTY2Yik7XG4gICAgICBjb25zdCBzd2F0Y2ggPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKC1jYXJkVyAqIDAuNSArIDEwLCAwLCA4LCBjYXJkSCAtIDEyLCBtYXQuY29sb3IpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLCBtYXQuYWNjZW50Q29sb3IpO1xuICAgICAgY29uc3QgbmFtZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1jYXJkVyAqIDAuNSArIDIwLCBjb21wYWN0ID8gLTE0IDogLTE3LCBjb21wYWN0ID8gY29tcGFjdE5hbWVzW21hdElkXSA6IG1hdC5zaG9ydE5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogc2VsZWN0ZWQgPyAnI2ZmZmZmZicgOiAnI2RjZThmMicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIGNvbnN0IGNvc3RUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjYXJkVyAqIDAuNSAtIDcsIGNvbXBhY3QgPyAtMTQgOiAtMTcsIG1hdC5jb3N0ID4gMCA/IGAkJHttYXQuY29zdH1gIDogJ0ZSRUUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IG1hdC5jb3N0ID4gMCA/ICcjZmZlMDgyJyA6ICcjN2VmNWVhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgY29uc3QgZGVzY1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1jYXJkVyAqIDAuNSArIDIyLCBjb21wYWN0ID8gMTAgOiAxMiwgbWF0LmJlc3RGb3IsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzlkYjdjYScsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gMjggfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjYXJkLmFkZChbYmcsIHN3YXRjaCwgbmFtZVR4dCwgY29zdFR4dCwgZGVzY1R4dF0pO1xuICAgICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RNYXRlcmlhbChtYXRJZCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5odWRDb250YWluZXIuYWRkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFRPQVNUIEJBTk5FUiAoVE9QLUNFTlRFUiBCRUxPVyBUT1AgQkFSKSBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAgICBjb25zdCB0b2FzdFkgPSB0b3BIICsgMjY7XG4gICAgdGhpcy50b2FzdEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAqIDAuNSAtIChjb21wYWN0ID8gNjAgOiA4MCksIHRvYXN0WSwgTWF0aC5taW4odyAtIDIyMCwgNTgwKSwgNDAsIDB4MTAxYzI2LCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg1MmUwZDQpXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLnRvYXN0VGltZXIgPiAwKTtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3ICogMC41IC0gKGNvbXBhY3QgPyA2MCA6IDgwKSwgdG9hc3RZLCB0aGlzLnRvYXN0TWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZjdmNScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IE1hdGgubWluKHcgLSAyNDAsIDU1MCkgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKHRoaXMudG9hc3RUaW1lciA+IDApO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbdGhpcy50b2FzdEJnLCB0aGlzLnRvYXN0VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMaXZlSHVkVmFsdWVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNTAwO1xuICAgIGNvbnN0IHRvcEggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICBjb25zdCBtZXRlclcgPSBjb21wYWN0ID8gMTU2IDogMjA2O1xuICAgIGNvbnN0IG1ldGVySCA9IGNvbXBhY3QgPyAxOTYgOiAyNDY7XG4gICAgY29uc3QgbWV0ZXJYID0gdyAtIG1ldGVyVyAqIDAuNSAtIDEyO1xuICAgIGNvbnN0IG1ldGVyWSA9IHRvcEggKyBtZXRlckggKiAwLjUgKyAoY29tcGFjdCA/IDEwIDogMTgpO1xuXG4gICAgaWYgKHRoaXMudGltZXJUZXh0KSB7XG4gICAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGBRVUlFVCBIUlMgJHtmb3JtYXRUaW1lKHRoaXMudGltZUxlZnQpfWApO1xuICAgICAgdGhpcy50aW1lclRleHQuc2V0Q29sb3IodGhpcy50aW1lTGVmdCA8PSAyNSA/ICcjZmY1YzdjJyA6ICcjZmZlMDgyJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYnVkZ2V0VGV4dCkge1xuICAgICAgY29uc3QgcmVtID0gdGhpcy5nZXRCdWRnZXRSZW1haW5pbmcoKTtcbiAgICAgIHRoaXMuYnVkZ2V0VGV4dC5zZXRUZXh0KGBCVURHRVQgJCR7cmVtfWApO1xuICAgICAgdGhpcy5idWRnZXRUZXh0LnNldENvbG9yKHJlbSA8IDQwID8gJyNmZmFhNDQnIDogJyM3ZWY1ZWEnKTtcbiAgICB9XG5cbiAgICBjb25zdCBkYiA9IHRoaXMuc2ltUmVzdWx0LmxpYnJhcnlEYjtcbiAgICBpZiAodGhpcy5kYlZhbHVlVGV4dCkge1xuICAgICAgdGhpcy5kYlZhbHVlVGV4dC5zZXRUZXh0KGAke2RiLnRvRml4ZWQoMSl9IGRCYCk7XG4gICAgICB0aGlzLmRiVmFsdWVUZXh0LnNldENvbG9yKGRiVG9Dc3NDb2xvcihkYikpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmluc3BlY3RUZXh0KSB7XG4gICAgICBpZiAodGhpcy5pbnNwZWN0RGIgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5pbnNwZWN0VGV4dC5zZXRUZXh0KGBJTlNQRUNUOiAke3RoaXMuaW5zcGVjdERiLnRvRml4ZWQoMSl9IGRCYCk7XG4gICAgICAgIHRoaXMuaW5zcGVjdFRleHQuc2V0Q29sb3IoZGJUb0Nzc0NvbG9yKHRoaXMuaW5zcGVjdERiKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmluc3BlY3RUZXh0LnNldFRleHQoJ0NMSUNLIFdBTEwgVE8gQlVJTEQnKTtcbiAgICAgICAgdGhpcy5pbnNwZWN0VGV4dC5zZXRDb2xvcignIzhhYTRiOCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnJlc29uYW5jZUJhZGdlQmcgJiYgdGhpcy5yZXNvbmFuY2VCYWRnZVRleHQpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2ltUmVzdWx0LmFjdGl2ZVJlc29uYW5jZUNvdW50O1xuICAgICAgaWYgKGFjdGl2ZSA+IDApIHtcbiAgICAgICAgdGhpcy5yZXNvbmFuY2VCYWRnZUJnLnNldEZpbGxTdHlsZSgweDNiMTcyOCwgMC45NCkuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZmNWM5Nyk7XG4gICAgICAgIHRoaXMucmVzb25hbmNlQmFkZ2VUZXh0XG4gICAgICAgICAgLnNldFRleHQoYCEgJHthY3RpdmV9IFJFU09OQU5DRSBUUkFQJHthY3RpdmUgPiAxID8gJ1MnIDogJyd9YClcbiAgICAgICAgICAuc2V0Q29sb3IoJyNmZmIwY2MnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVzb25hbmNlQmFkZ2VCZy5zZXRGaWxsU3R5bGUoMHgxNDMzMmQsIDAuOTQpLnNldFN0cm9rZVN0eWxlKDEuNSwgMHgzOGU4YTgpO1xuICAgICAgICB0aGlzLnJlc29uYW5jZUJhZGdlVGV4dC5zZXRUZXh0KCdcdTI3MTMgUkVTT05BTkNFIENMRUFSRUQnKS5zZXRDb2xvcignIzdjZjVjNycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgTEVEIGJhciArIDMgZnJlcXVlbmN5IGJhbmQgbWluaSBiYXJzIGluc2lkZSBtZXRlclxuICAgIGlmICh0aGlzLm1ldGVyRmlsbEdyYXBoaWNzKSB7XG4gICAgICBjb25zdCBtZyA9IHRoaXMubWV0ZXJGaWxsR3JhcGhpY3M7XG4gICAgICBtZy5jbGVhcigpO1xuXG4gICAgICBjb25zdCBiYXJXID0gbWV0ZXJXIC0gMjY7XG4gICAgICBjb25zdCBiYXJYID0gbWV0ZXJYIC0gYmFyVyAqIDAuNTtcbiAgICAgIGNvbnN0IGJhclkgPSBtZXRlclkgLSBtZXRlckggKiAwLjUgKyAoY29tcGFjdCA/IDk0IDogMTA4KTtcbiAgICAgIGNvbnN0IGJhckggPSAxMjtcblxuICAgICAgLy8gVHJhY2tcbiAgICAgIG1nLmZpbGxTdHlsZSgweDBiMTMxYiwgMSk7XG4gICAgICBtZy5maWxsUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJIKTtcblxuICAgICAgLy8gRmlsbCBub3JtYWxpemVkIDE4Li43NSBkQlxuICAgICAgY29uc3Qgbm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKChkYiAtIDE4KSAvICg3NSAtIDE4KSwgMCwgMSk7XG4gICAgICBtZy5maWxsU3R5bGUoZGJUb0hlYXRtYXBDb2xvcihkYiksIDEpO1xuICAgICAgbWcuZmlsbFJlY3QoYmFyWCwgYmFyWSwgYmFyVyAqIG5vcm0sIGJhckgpO1xuXG4gICAgICAvLyAzNSBkQiBUYXJnZXQgdGhyZXNob2xkIHRpY2tcbiAgICAgIGNvbnN0IHRhcmdldE5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5sZXZlbC50YXJnZXREYiAtIDE4KSAvICg3NSAtIDE4KSwgMCwgMSk7XG4gICAgICBjb25zdCB0eCA9IGJhclggKyBiYXJXICogdGFyZ2V0Tm9ybTtcbiAgICAgIG1nLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC45NSk7XG4gICAgICBtZy5saW5lQmV0d2Vlbih0eCwgYmFyWSAtIDMsIHR4LCBiYXJZICsgYmFySCArIDMpO1xuXG4gICAgICAvLyBQZXItYmFuZCBicmVha2Rvd24gYmFycyAoTE9XIC8gTUlEIC8gSElHSClcbiAgICAgIGNvbnN0IGJhbmRzOiB7IGtleTogRnJlcUJhbmQ7IGxhYmVsOiBzdHJpbmcgfVtdID0gW1xuICAgICAgICB7IGtleTogJ2xvdycsIGxhYmVsOiAnTE9XJyB9LFxuICAgICAgICB7IGtleTogJ21pZCcsIGxhYmVsOiAnTUlEJyB9LFxuICAgICAgICB7IGtleTogJ2hpZ2gnLCBsYWJlbDogJ0hJJyB9LFxuICAgICAgXTtcbiAgICAgIGNvbnN0IGJhbmRUb3AgPSBiYXJZICsgKGNvbXBhY3QgPyAyMiA6IDI4KTtcbiAgICAgIGNvbnN0IHJvd1N0ZXAgPSBjb21wYWN0ID8gMTggOiAyNDtcblxuICAgICAgYmFuZHMuZm9yRWFjaCgoYiwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IHkgPSBiYW5kVG9wICsgaWR4ICogcm93U3RlcDtcbiAgICAgICAgY29uc3QgYkRiID0gdGhpcy5zaW1SZXN1bHQubGlicmFyeUJhbmREYltiLmtleV07XG4gICAgICAgIGNvbnN0IGJOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoKGJEYiAtIDE4KSAvICg2OCAtIDE4KSwgMC4wNCwgMSk7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gYmFuZENvbG9ySGV4KGIua2V5KTtcbiAgICAgICAgbWcuZmlsbFN0eWxlKDB4MGIxMzFiLCAxKTtcbiAgICAgICAgbWcuZmlsbFJlY3QoYmFyWCArIDMwLCB5LCBiYXJXIC0gMzAsIDgpO1xuICAgICAgICBtZy5maWxsU3R5bGUoY29sb3IsIDAuOTIpO1xuICAgICAgICBtZy5maWxsUmVjdChiYXJYICsgMzAsIHksIChiYXJXIC0gMzApICogYk5vcm0sIDgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcsIGR1cmF0aW9uID0gMi42KTogdm9pZCB7XG4gICAgdGhpcy50b2FzdE1lc3NhZ2UgPSBtc2c7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gZHVyYXRpb247XG4gICAgaWYgKHRoaXMudG9hc3RCZyAmJiB0aGlzLnRvYXN0VGV4dCkge1xuICAgICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtc2cpO1xuICAgICAgdGhpcy50b2FzdEJnLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnRvYXN0VGV4dC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRTb3VuZFRlc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGVzdFJ1bm5pbmcgfHwgdGhpcy5tb2RhbE9wZW4pIHJldHVybjtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF90ZXN0X3N3ZWVwJywgMC42KTtcbiAgICB0aGlzLnRlc3RSdW5uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnRlc3RQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zaG93VG9hc3QoJ1J1bm5pbmcgQWNvdXN0aWMgU3dlZXAgVGVzdC4uLicsIDEuNyk7XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlU291bmRUZXN0KCk6IHZvaWQge1xuICAgIHRoaXMudGVzdFJ1bm5pbmcgPSBmYWxzZTtcbiAgICB0aGlzLnRlc3RQcm9ncmVzcyA9IDA7XG5cbiAgICBjb25zdCBkYiA9IHRoaXMuc2ltUmVzdWx0LmxpYnJhcnlEYjtcbiAgICBjb25zdCBwYXNzZWQgPSBkYiA8IHRoaXMubGV2ZWwudGFyZ2V0RGI7XG5cbiAgICBpZiAocGFzc2VkKSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfd2luJywgMC43KTtcbiAgICAgIGxldCBzdGFycyA9IDE7XG4gICAgICBpZiAoZGIgPD0gdGhpcy5sZXZlbC50d29TdGFyRGIpIHN0YXJzID0gMjtcbiAgICAgIGlmIChkYiA8PSB0aGlzLmxldmVsLnRocmVlU3RhckRiICYmIHRoaXMuc2ltUmVzdWx0LmFjdGl2ZVJlc29uYW5jZUNvdW50ID09PSAwKSBzdGFycyA9IDM7XG5cbiAgICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YTtcbiAgICAgIGNvbnN0IHByZXZTdGFycyA9IHRvdGFsTWV0cm9ub21lcyhzYXZlKTtcbiAgICAgIHNhdmUubGV2ZWxTdGFyc1t0aGlzLmxldmVsLmlkXSA9IE1hdGgubWF4KHNhdmUubGV2ZWxTdGFyc1t0aGlzLmxldmVsLmlkXSA/PyAwLCBzdGFycyk7XG4gICAgICBjb25zdCBwcmV2QmVzdCA9IHNhdmUuYmVzdERiW3RoaXMubGV2ZWwuaWRdO1xuICAgICAgc2F2ZS5iZXN0RGJbdGhpcy5sZXZlbC5pZF0gPSBwcmV2QmVzdCA9PT0gdW5kZWZpbmVkID8gZGIgOiBNYXRoLm1pbihwcmV2QmVzdCwgZGIpO1xuICAgICAgaWYgKHRoaXMubGV2ZWwuaWQgPCBMRVZFTFMubGVuZ3RoKSB7XG4gICAgICAgIHNhdmUudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHNhdmUudW5sb2NrZWRMZXZlbCwgdGhpcy5sZXZlbC5pZCArIDEpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEoc2F2ZSk7XG5cbiAgICAgIGNvbnN0IG5ld1N0YXJzID0gdG90YWxNZXRyb25vbWVzKHNhdmUpO1xuICAgICAgY29uc3QgdW5sb2NrZWRVcGdyYWRlID0gTUVUUk9OT01FX1VQR1JBREVTLmZpbmQoXG4gICAgICAgICh1KSA9PiBwcmV2U3RhcnMgPCB1LnJlcXVpcmVkTWV0cm9ub21lcyAmJiBuZXdTdGFycyA+PSB1LnJlcXVpcmVkTWV0cm9ub21lc1xuICAgICAgKTtcbiAgICAgIHRoaXMuc2hvd1Jlc3VsdE1vZGFsKHRydWUsIHN0YXJzLCB1bmxvY2tlZFVwZ3JhZGU/Lm5hbWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfZmFpbCcsIDAuNjUpO1xuICAgICAgLy8gRGlhZ25vc3RpYyBjb2FjaGluZyB0aXBcbiAgICAgIGNvbnN0IHsgbG93LCBtaWQsIGhpZ2ggfSA9IHRoaXMuc2ltUmVzdWx0LmxpYnJhcnlCYW5kRGI7XG4gICAgICBsZXQgdGlwID0gYFN0aWxsIHRvbyBsb3VkICgke2RiLnRvRml4ZWQoMSl9IGRCID49ICR7dGhpcy5sZXZlbC50YXJnZXREYn0gZEIpLiBgO1xuICAgICAgaWYgKHRoaXMuc2ltUmVzdWx0LmFjdGl2ZVJlc29uYW5jZUNvdW50ID4gMCkge1xuICAgICAgICB0aXAgKz0gJ0NsZWFyIHRoZSBzaGltbWVyaW5nIENvcm5lciBSZXNvbmFuY2UgVHJhcCB3aXRoIGEgcm90YXRlZCBEaWZmdXNlciEnO1xuICAgICAgfSBlbHNlIGlmIChsb3cgPj0gbWlkICYmIGxvdyA+PSBoaWdoKSB7XG4gICAgICAgIHRpcCArPSAnTE9XIGJhc3MgaXMgbGVha2luZyBcdTIwMTQgYWRkIERlbnNlIERyeXdhbGwgb3IgQWlyIEdhcHMgb24gdGhlIHNoYXJlZCB3YWxsISc7XG4gICAgICB9IGVsc2UgaWYgKGhpZ2ggPj0gbWlkKSB7XG4gICAgICAgIHRpcCArPSAnSElHSCBmcmVxdWVuY3kgY2hhdHRlciBpcyBsZWFraW5nIFx1MjAxNCBhZGQgQWNvdXN0aWMgRm9hbSBXZWRnZXMhJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRpcCArPSAnTUlEIGZyZXF1ZW5jaWVzIGFyZSBsZWFraW5nIFx1MjAxNCB1c2UgRG91YmxlLVBhbmUgQWlyIEdhcHMgb24gdGhlIHNoYXJlZCB3YWxsISc7XG4gICAgICB9XG4gICAgICB0aGlzLnNob3dUb2FzdCh0aXAsIDUuMCk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93UmVzdWx0TW9kYWwocGFzc2VkOiBib29sZWFuLCBzdGFycyA9IDAsIHVubG9ja2VkVXBncmFkZU5hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDUwMDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgKiAwLjUsIGggKiAwLjUsIHcsIGgsIDB4MDkxMDE3LCAwLjcyKS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDM2LCA0ODApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDI5MCA6IDM0MDtcbiAgICBjb25zdCBjeCA9IHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBoICogMC41O1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGN4LCBjeSwgY2FyZFcsIGNhcmRILCAweDEzMWYyYSwgMC45OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBwYXNzZWQgPyAweDRiZThjOCA6IDB4ZmY1YzdjKTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIGNhcmRIICogMC41ICsgMzQsXG4gICAgICAgIHBhc3NlZCA/ICdTVFVESU8gQ0VSVElGSUVEIFFVSUVUIScgOiAnUVVJRVQgSE9VUlMgRVhDRUVERUQnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYSBQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMjZweCcsXG4gICAgICAgICAgY29sb3I6IHBhc3NlZCA/ICcjNmNmN2RlJyA6ICcjZmY3NTkwJyxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZGJSZWFkb3V0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgLSBjYXJkSCAqIDAuNSArIDcyLFxuICAgICAgICBgTGlicmFyeSBTZW5zb3I6ICR7dGhpcy5zaW1SZXN1bHQubGlicmFyeURiLnRvRml4ZWQoMSl9IGRCICAoVGFyZ2V0IDwgJHt0aGlzLmxldmVsLnRhcmdldERifS4wIGRCKWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlNWVmZjcnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbc2NyaW0sIGNhcmQsIGhlYWRpbmcsIGRiUmVhZG91dF0pO1xuXG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgLy8gR29sZGVuIE1ldHJvbm9tZSB0cm9waGllc1xuICAgICAgY29uc3Qgc3BhY2luZyA9IDY4O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgbXggPSBjeCArIChpIC0gMSkgKiBzcGFjaW5nO1xuICAgICAgICBjb25zdCBteSA9IGN5IC0gMTI7XG4gICAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZShteCwgbXksICdnb2xkZW5fbWV0cm9ub21lJykuc2V0U2NhbGUoMC4yNCk7XG4gICAgICAgIGlmIChpID49IHN0YXJzKSB7XG4gICAgICAgICAgaWNvbi5zZXRBbHBoYSgwLjIyKS5zZXRUaW50KDB4NDY1ODY5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChpY29uKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3ViTXNnID0gdW5sb2NrZWRVcGdyYWRlTmFtZVxuICAgICAgICA/IGBORVcgVVBHUkFERSBVTkxPQ0tFRDogJHt1bmxvY2tlZFVwZ3JhZGVOYW1lfSFgXG4gICAgICAgIDogc3RhcnMgPT09IDNcbiAgICAgICAgICA/ICdQcmlzdGluZSBBY291c3RpYyBSYXRpbmchIEFsbCAzIEdvbGRlbiBNZXRyb25vbWVzIGVhcm5lZCEnXG4gICAgICAgICAgOiBgRHJvcCBiZWxvdyAke3RoaXMubGV2ZWwudGhyZWVTdGFyRGJ9IGRCIGZvciAzIEdvbGRlbiBNZXRyb25vbWVzLmA7XG5cbiAgICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgKyA1Miwgc3ViTXNnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6IHVubG9ja2VkVXBncmFkZU5hbWUgPyAnI2ZmZTA4MicgOiAnIzljYzJkOScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ0IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKHN1YlRleHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBmYWlsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KFxuICAgICAgICAgIGN4LFxuICAgICAgICAgIGN5ICsgNCxcbiAgICAgICAgICAnVGhlIGRvd250b3duIGxpYnJhcnkgY2xvc2VkIGZvciBRdWlldCBIb3VycyBiZWZvcmUgdGhlIHN0dWRpbyBwYXNzZWQgYmVsb3cgMzUgZEIuXFxuQWRqdXN0IHlvdXIgYWNvdXN0aWMgcGFuZWxzIGFuZCB0cnkgYWdhaW4hJyxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZDJkZWU4JyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ4IH0sXG4gICAgICAgICAgfVxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKGZhaWxUZXh0KTtcbiAgICB9XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9uc1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC41IC0gNDI7XG4gICAgY29uc3QgaGFzTmV4dCA9IHBhc3NlZCAmJiB0aGlzLmxldmVsLmlkIDwgTEVWRUxTLmxlbmd0aDtcblxuICAgIGlmIChoYXNOZXh0KSB7XG4gICAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5tYWtlQnV0dG9uKGN4ICsgODgsIGJ0blksIDE1NCwgNDQsICdORVhUIExFVkVMJywgMHgxZDhhN2UsIDB4NzBmNWU2LCAxNSwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbElkOiB0aGlzLmxldmVsLmlkICsgMSB9KTtcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcmV0cnlCdG4gPSB0aGlzLm1ha2VCdXR0b24oY3ggLSA4OCwgYnRuWSwgMTM2LCA0NCwgJ1JFUExBWScsIDB4MjIzNDQ0LCAweDVjODA5ZSwgMTQsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJZDogdGhpcy5sZXZlbC5pZCB9KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW25leHRCdG4sIHJldHJ5QnRuXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHJldHJ5QnRuID0gdGhpcy5tYWtlQnV0dG9uKFxuICAgICAgICBjeCAtIDgyLFxuICAgICAgICBidG5ZLFxuICAgICAgICAxNDQsXG4gICAgICAgIDQ0LFxuICAgICAgICBwYXNzZWQgPyAnUkVQTEFZJyA6ICdUUlkgQUdBSU4nLFxuICAgICAgICAweDFkOGE3ZSxcbiAgICAgICAgMHg3MGY1ZTYsXG4gICAgICAgIDE1LFxuICAgICAgICAoKSA9PiB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbElkOiB0aGlzLmxldmVsLmlkIH0pXG4gICAgICApO1xuICAgICAgY29uc3QgbWVudUJ0biA9IHRoaXMubWFrZUJ1dHRvbihjeCArIDgyLCBidG5ZLCAxNDQsIDQ0LCAnVElUTEUgTUVOVScsIDB4MjIzNDQ0LCAweDVjODA5ZSwgMTQsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbcmV0cnlCdG4sIG1lbnVCdG5dKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IG51bWJlcixcbiAgICBmb250U2l6ZTogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHdpZHRoLCBoZWlnaHQsIGZpbGxDb2xvciwgMC45NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBib3JkZXJDb2xvcik7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmEgUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyNmOGYyZTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbYmcsIHR4dF0pO1xuXG4gICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBiZy5zZXRGaWxsU3R5bGUoUGhhc2VyLkRpc3BsYXkuQ29sb3IuVmFsdWVUb0NvbG9yKGZpbGxDb2xvcikuYnJpZ2h0ZW4oMTYpLmNvbG9yLCAxKTtcbiAgICAgIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGJnLnNldEZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTYpO1xuICAgICAgfSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3NmeF91aScsIDAuNDUpO1xuICAgICAgICBvbkNsaWNrKCk7XG4gICAgICB9KTtcblxuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYW5pbVRpbWUgKz0gZHRTZWM7XG5cbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0U2VjO1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwICYmIHRoaXMudG9hc3RCZyAmJiB0aGlzLnRvYXN0VGV4dCkge1xuICAgICAgICB0aGlzLnRvYXN0Qmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy5tb2RhbE9wZW4pIHtcbiAgICAgIGlmICh0aGlzLnRlc3RSdW5uaW5nKSB7XG4gICAgICAgIHRoaXMudGVzdFByb2dyZXNzICs9IGR0U2VjIC8gMS42NTtcbiAgICAgICAgaWYgKHRoaXMudGVzdFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLmNvbXBsZXRlU291bmRUZXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gZHRTZWMpO1xuICAgICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgICAgYXVkaW8ucGxheSgnc2Z4X2ZhaWwnLCAwLjY1KTtcbiAgICAgICAgICB0aGlzLnNob3dSZXN1bHRNb2RhbChmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRyYXdEeW5hbWljV2F2ZXNBbmRTaGltbWVyKCk7XG4gICAgdGhpcy51cGRhdGVMaXZlSHVkVmFsdWVzKCk7XG4gICAgdGhpcy5zeW5jV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY1dhdmVzQW5kU2hpbW1lcigpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldElzb0NvbmZpZygpO1xuICAgIGNvbnN0IHJnID0gdGhpcy5yYXlHcmFwaGljcztcbiAgICBjb25zdCBzZyA9IHRoaXMuc2hpbW1lckdyYXBoaWNzO1xuICAgIHJnLmNsZWFyKCk7XG4gICAgc2cuY2xlYXIoKTtcblxuICAgIGNvbnN0IHdhdmVaID0gY2ZnLndhbGxIICogMC4zNDtcbiAgICBjb25zdCB0ZXN0Qm9vc3QgPSB0aGlzLnRlc3RSdW5uaW5nID8gMS41NSA6IDEuMDtcblxuICAgIC8vIDEuIFB1bHNpbmcgdHJhbnNsdWNlbnQgY29uY2VudHJpYyBzb3VuZCB3YXZlIHJpbmdzIGFyb3VuZCBlYWNoIGluc3RydW1lbnRcbiAgICBmb3IgKGNvbnN0IHNyYyBvZiB0aGlzLmxldmVsLnNvdXJjZXMpIHtcbiAgICAgIGNvbnN0IHBvcyA9IGlzb1RvU2NyZWVuKHNyYy51LCBzcmMudiwgd2F2ZVogKiAwLjQsIGNmZyk7XG4gICAgICBjb25zdCBkb21pbmFudDogRnJlcUJhbmQgPVxuICAgICAgICBzcmMuYmFuZHMubG93ID49IHNyYy5iYW5kcy5taWQgJiYgc3JjLmJhbmRzLmxvdyA+PSBzcmMuYmFuZHMuaGlnaFxuICAgICAgICAgID8gJ2xvdydcbiAgICAgICAgICA6IHNyYy5iYW5kcy5taWQgPj0gc3JjLmJhbmRzLmhpZ2hcbiAgICAgICAgICAgID8gJ21pZCdcbiAgICAgICAgICAgIDogJ2hpZ2gnO1xuICAgICAgY29uc3QgY29sb3IgPSBiYW5kQ29sb3JIZXgoZG9taW5hbnQpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAodGhpcy5hbmltVGltZSAqICh0aGlzLnRlc3RSdW5uaW5nID8gMS4zIDogMC43KSArIGkgKiAwLjUpICUgMTtcbiAgICAgICAgY29uc3QgcnggPSBwaGFzZSAqIGNmZy5oYWxmVyAqIDIuMTtcbiAgICAgICAgY29uc3QgcnkgPSByeCAqIDAuNTtcbiAgICAgICAgcmcubGluZVN0eWxlKDIuMiAqIHRlc3RCb29zdCwgY29sb3IsICgxIC0gcGhhc2UpICogMC40Mik7XG4gICAgICAgIHJnLnN0cm9rZUVsbGlwc2UocG9zLngsIHBvcy55LCByeCAqIDIsIHJ5ICogMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gU2ltdWxhdGVkIHNvdW5kIHJheXMgKyBtb3Zpbmcgd2F2ZSBwdWxzZXMgYWxvbmcgZWFjaCBzZWdtZW50XG4gICAgZm9yIChjb25zdCBzZWcgb2YgdGhpcy5zaW1SZXN1bHQuc2VnbWVudHMpIHtcbiAgICAgIGNvbnN0IHAxID0gaXNvVG9TY3JlZW4oc2VnLnUxLCBzZWcudjEsIHdhdmVaLCBjZmcpO1xuICAgICAgY29uc3QgcDIgPSBpc29Ub1NjcmVlbihzZWcudTIsIHNlZy52Miwgd2F2ZVosIGNmZyk7XG4gICAgICBjb25zdCBjb2xvciA9IGJhbmRDb2xvckhleChzZWcuYmFuZCk7XG4gICAgICBjb25zdCBiYXNlQWxwaGEgPSBNYXRoLm1pbigwLjY1LCBzZWcuYW1wbGl0dWRlICogKHNlZy50cmFuc21pdHRlZCA/IDAuNTggOiAwLjM0KSAqIHRlc3RCb29zdCk7XG4gICAgICBjb25zdCBsaW5lVyA9IE1hdGgubWF4KDEsIHNlZy5hbXBsaXR1ZGUgKiAoc2VnLnRyYW5zbWl0dGVkID8gMi42IDogMS45KSAqIHRlc3RCb29zdCk7XG5cbiAgICAgIHJnLmxpbmVTdHlsZShsaW5lVywgY29sb3IsIGJhc2VBbHBoYSk7XG4gICAgICByZy5saW5lQmV0d2VlbihwMS54LCBwMS55LCBwMi54LCBwMi55KTtcblxuICAgICAgLy8gVHJhdmVsbGluZyB0cmFuc2x1Y2VudCBhY291c3RpYyBwdWxzZSBiZWFkIGFsb25nIHRoZSByYXlcbiAgICAgIGNvbnN0IHNwZWVkID0gdGhpcy50ZXN0UnVubmluZyA/IDEuNSA6IDAuNzg7XG4gICAgICBjb25zdCB0ID0gKHRoaXMuYW5pbVRpbWUgKiBzcGVlZCAtIHNlZy5ib3VuY2VJbmRleCAqIDAuMjggKyAxMCkgJSAxO1xuICAgICAgY29uc3QgcHggPSBwMS54ICsgKHAyLnggLSBwMS54KSAqIHQ7XG4gICAgICBjb25zdCBweSA9IHAxLnkgKyAocDIueSAtIHAxLnkpICogdDtcbiAgICAgIHJnLmZpbGxTdHlsZShjb2xvciwgTWF0aC5taW4oMC45NSwgYmFzZUFscGhhICogMS45KSk7XG4gICAgICByZy5maWxsQ2lyY2xlKHB4LCBweSwgTWF0aC5tYXgoMiwgbGluZVcgKiAxLjM1KSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ29ybmVyIFJlc29uYW5jZSBUcmFwIGdsYXNzLXNoaW1tZXIgZGlzdG9ydGlvbiB3YXZlc1xuICAgIGZvciAoY29uc3QgcmVzIG9mIHRoaXMuc2ltUmVzdWx0LnJlc29uYW5jZXMpIHtcbiAgICAgIGlmICghcmVzLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBjb3JuZXJCYXNlID0gaXNvVG9TY3JlZW4ocmVzLnRyYXAudSwgcmVzLnRyYXAudiwgMCwgY2ZnKTtcbiAgICAgIGNvbnN0IGJhbmRIZXggPSBiYW5kQ29sb3JIZXgocmVzLnRyYXAuYmFuZCk7XG5cbiAgICAgIC8vIFZlcnRpY2FsIHNoaW1tZXJpbmcgZ2xhc3MgZGlzdG9ydGlvbiByaWJib25zIGFsb25nIHRoZSBjb3JuZXIgd2FsbHNcbiAgICAgIGZvciAobGV0IHdJZHggPSAwOyB3SWR4IDwgNDsgd0lkeCsrKSB7XG4gICAgICAgIGNvbnN0IHBoYXNlID0gKHRoaXMuYW5pbVRpbWUgKiAyLjQgKyB3SWR4ICogMC4yNSkgJSAxO1xuICAgICAgICBjb25zdCB6ID0gcGhhc2UgKiBjZmcud2FsbEggKiAwLjg1O1xuICAgICAgICBjb25zdCBzaGltbWVyWCA9IGNvcm5lckJhc2UueCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA3ICsgd0lkeCAqIDEuNykgKiA1O1xuICAgICAgICBjb25zdCBzaGltbWVyWSA9IGNvcm5lckJhc2UueSAtIHo7XG4gICAgICAgIGNvbnN0IHJhZFggPSAxNCArIHBoYXNlICogMTg7XG4gICAgICAgIGNvbnN0IHJhZFkgPSByYWRYICogMC40NTtcbiAgICAgICAgc2cubGluZVN0eWxlKDIuNCwgMHhmZmZmZmYsICgxIC0gcGhhc2UpICogMC41NSk7XG4gICAgICAgIHNnLnN0cm9rZUVsbGlwc2Uoc2hpbW1lclgsIHNoaW1tZXJZLCByYWRYICogMiwgcmFkWSAqIDIpO1xuICAgICAgICBzZy5saW5lU3R5bGUoMi4wLCBiYW5kSGV4LCAoMSAtIHBoYXNlKSAqIDAuNzIpO1xuICAgICAgICBzZy5zdHJva2VFbGxpcHNlKHNoaW1tZXJYICsgMiwgc2hpbW1lclkgLSAyLCByYWRYICogMi4yLCByYWRZICogMi4yKTtcbiAgICAgIH1cblxuICAgICAgLy8gSGlnaGxpZ2h0IGFkamFjZW50IHNsb3RzIHdoZXJlIGEgZGlmZnVzZXIgY2FuIGNsZWFyIHRoaXMgdHJhcFxuICAgICAgZm9yIChjb25zdCBhZGpJZCBvZiByZXMudHJhcC5hZGphY2VudFNsb3RJZHMpIHtcbiAgICAgICAgY29uc3QgYWRqU2xvdCA9IHRoaXMuc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gYWRqSWQpO1xuICAgICAgICBpZiAoIWFkalNsb3QpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBtaWRVID0gKGFkalNsb3QudTEgKyBhZGpTbG90LnUyKSAqIDAuNTtcbiAgICAgICAgY29uc3QgbWlkViA9IChhZGpTbG90LnYxICsgYWRqU2xvdC52MikgKiAwLjU7XG4gICAgICAgIGNvbnN0IHB0ID0gaXNvVG9TY3JlZW4obWlkVSwgbWlkViwgY2ZnLndhbGxIICogMC40NSwgY2ZnKTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNik7XG4gICAgICAgIHNnLmxpbmVTdHlsZSgyLCAweGZmZTA3ZCwgMC40NSArIHB1bHNlICogMC40NSk7XG4gICAgICAgIHNnLnN0cm9rZUNpcmNsZShwdC54LCBwdC55LCAxMSArIHB1bHNlICogNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGluc3RydW1lbnQgYm9iYmluZyBkdXJpbmcgU291bmQgVGVzdFxuICAgIGNvbnN0IGJvYiA9IHRoaXMudGVzdFJ1bm5pbmcgPyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMjIpICogMi41IDogMDtcbiAgICB0aGlzLnNvdXJjZVNwcml0ZXMuZm9yRWFjaCgoc3AsIGkpID0+IHtcbiAgICAgIHNwLnNldEFuZ2xlKHRoaXMudGVzdFJ1bm5pbmcgPyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTggKyBpKSAqIDIuMiA6IDApO1xuICAgICAgc3AueSArPSBib2IgKiAwLjAyOyAvLyBrZWVwcyBhbmNob3Igc3RlYWR5XG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0U2VjID0gTWF0aC5taW4oMC4xLCBkZWx0YSAqIDAuMDAxKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0U2VjKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgTGV2ZWxEZWYsIE1hdGVyaWFsSWQsIE1hdGVyaWFsU3BlYywgTWV0cm9ub21lVXBncmFkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTUFURVJJQUxTOiBSZWNvcmQ8TWF0ZXJpYWxJZCwgTWF0ZXJpYWxTcGVjPiA9IHtcbiAgdGlsZToge1xuICAgIGlkOiAndGlsZScsXG4gICAgbmFtZTogJ0hhcmQgVGlsZScsXG4gICAgc2hvcnROYW1lOiAnVGlsZSAoQ2xlYXIpJyxcbiAgICBjb3N0OiAwLFxuICAgIGNvbG9yOiAweDYyNzQ4NSxcbiAgICBhY2NlbnRDb2xvcjogMHg5Y2IxYzQsXG4gICAgZGVzY3JpcHRpb246ICdEZWZhdWx0IHN0dWRpbyB0aWxlLiBSZWZsZWN0cyBlY2hvZXMgYmFjayBpbnNpZGU7IGxldHMgYmFzcyAmIG1pZHMgbGVhay4nLFxuICAgIGJlc3RGb3I6ICdSZWZsZWN0cyBlY2hvZXMgKERlZmF1bHQpJyxcbiAgICBjb2VmZnM6IHtcbiAgICAgIGxvdzogeyByZWZsZWN0OiAwLjIwLCB0cmFuc21pdDogMC43OCwgYWJzb3JiOiAwLjAyIH0sXG4gICAgICBtaWQ6IHsgcmVmbGVjdDogMC4zMCwgdHJhbnNtaXQ6IDAuNjgsIGFic29yYjogMC4wMiB9LFxuICAgICAgaGlnaDogeyByZWZsZWN0OiAwLjQwLCB0cmFuc21pdDogMC41OCwgYWJzb3JiOiAwLjAyIH0sXG4gICAgfSxcbiAgfSxcbiAgZm9hbToge1xuICAgIGlkOiAnZm9hbScsXG4gICAgbmFtZTogJ0Fjb3VzdGljIEZvYW0nLFxuICAgIHNob3J0TmFtZTogJ0ZvYW0gV2VkZ2UnLFxuICAgIGNvc3Q6IDQwLFxuICAgIGNvbG9yOiAweDJiN2E3OCxcbiAgICBhY2NlbnRDb2xvcjogMHg1MmUwZDQsXG4gICAgZGVzY3JpcHRpb246ICdQb3JvdXMgcHlyYW1pZCB3ZWRnZXMuIFN0cm9uZ2x5IGFic29yYnMgaGlnaC1mcmVxdWVuY3kgY2hhdHRlciAmIGN5bWJhbHMuJyxcbiAgICBiZXN0Rm9yOiAnQWJzb3JicyBISUdIIGZyZXEnLFxuICAgIGNvZWZmczoge1xuICAgICAgbG93OiB7IHJlZmxlY3Q6IDAuMjQsIHRyYW5zbWl0OiAwLjQ4LCBhYnNvcmI6IDAuMjggfSxcbiAgICAgIG1pZDogeyByZWZsZWN0OiAwLjE0LCB0cmFuc21pdDogMC4wNiwgYWJzb3JiOiAwLjgwIH0sXG4gICAgICBoaWdoOiB7IHJlZmxlY3Q6IDAuMDQsIHRyYW5zbWl0OiAwLjAwNiwgYWJzb3JiOiAwLjk1NCB9LFxuICAgIH0sXG4gIH0sXG4gIGRyeXdhbGw6IHtcbiAgICBpZDogJ2RyeXdhbGwnLFxuICAgIG5hbWU6ICdEZW5zZSBEcnl3YWxsJyxcbiAgICBzaG9ydE5hbWU6ICdEcnl3YWxsJyxcbiAgICBjb3N0OiA2MCxcbiAgICBjb2xvcjogMHhjMjdiNDgsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjRiNjdjLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaC1tYXNzIGd5cHN1bSBiYXJyaWVyLiBCbG9ja3MgbG93IGJhc3MgdHJhbnNtaXNzaW9uIHRocm91Z2ggc2hhcmVkIHdhbGxzLicsXG4gICAgYmVzdEZvcjogJ0Jsb2NrcyBMT1cgYmFzcycsXG4gICAgY29lZmZzOiB7XG4gICAgICBsb3c6IHsgcmVmbGVjdDogMC42MCwgdHJhbnNtaXQ6IDAuMDEwLCBhYnNvcmI6IDAuMzkgfSxcbiAgICAgIG1pZDogeyByZWZsZWN0OiAwLjUyLCB0cmFuc21pdDogMC4wMzUsIGFic29yYjogMC40NDUgfSxcbiAgICAgIGhpZ2g6IHsgcmVmbGVjdDogMC41NiwgdHJhbnNtaXQ6IDAuMDMwLCBhYnNvcmI6IDAuNDEgfSxcbiAgICB9LFxuICB9LFxuICBhaXJnYXA6IHtcbiAgICBpZDogJ2FpcmdhcCcsXG4gICAgbmFtZTogJ0RvdWJsZS1QYW5lIEdhcCcsXG4gICAgc2hvcnROYW1lOiAnQWlyIEdhcCcsXG4gICAgY29zdDogNzUsXG4gICAgY29sb3I6IDB4M2I4ZWMyLFxuICAgIGFjY2VudENvbG9yOiAweDhkZTJmZixcbiAgICBkZXNjcmlwdGlvbjogJ0RlY291cGxlZCBkdWFsLXBhbmUgYWlyIGNhdml0eS4gU3RvcHMgbWlkICYgYmFzcyB0cmFuc21pc3Npb24gY2xlYW5seS4nLFxuICAgIGJlc3RGb3I6ICdTdG9wcyBNSUQgKyBMT1cnLFxuICAgIGNvZWZmczoge1xuICAgICAgbG93OiB7IHJlZmxlY3Q6IDAuMzAsIHRyYW5zbWl0OiAwLjAxOCwgYWJzb3JiOiAwLjY4MiB9LFxuICAgICAgbWlkOiB7IHJlZmxlY3Q6IDAuMTgsIHRyYW5zbWl0OiAwLjAwNywgYWJzb3JiOiAwLjgxMyB9LFxuICAgICAgaGlnaDogeyByZWZsZWN0OiAwLjIwLCB0cmFuc21pdDogMC4wMTAsIGFic29yYjogMC43OSB9LFxuICAgIH0sXG4gIH0sXG4gIGRpZmZ1c2VyOiB7XG4gICAgaWQ6ICdkaWZmdXNlcicsXG4gICAgbmFtZTogJ0FuZ2xlZCBEaWZmdXNlcicsXG4gICAgc2hvcnROYW1lOiAnRGlmZnVzZXInLFxuICAgIGNvc3Q6IDU1LFxuICAgIGNvbG9yOiAweGQ5OWIyNixcbiAgICBhY2NlbnRDb2xvcjogMHhmZmUwN2QsXG4gICAgZGVzY3JpcHRpb246ICdSb3RhdGFibGUgY2VkYXIgc2xhdHMuIFJlZGlyZWN0cyByYXlzIGF3YXkgZnJvbSB3YWxscyAmIGNsZWFycyBDb3JuZXIgUmVzb25hbmNlLicsXG4gICAgYmVzdEZvcjogJ1JlZGlyZWN0cyAmIENsZWFycyBUcmFwcycsXG4gICAgcm90YXRhYmxlOiB0cnVlLFxuICAgIGNvZWZmczoge1xuICAgICAgbG93OiB7IHJlZmxlY3Q6IDAuNzIsIHRyYW5zbWl0OiAwLjAzNSwgYWJzb3JiOiAwLjI0NSB9LFxuICAgICAgbWlkOiB7IHJlZmxlY3Q6IDAuNzYsIHRyYW5zbWl0OiAwLjAyNSwgYWJzb3JiOiAwLjIxNSB9LFxuICAgICAgaGlnaDogeyByZWZsZWN0OiAwLjcwLCB0cmFuc21pdDogMC4wMjUsIGFic29yYjogMC4yNzUgfSxcbiAgICB9LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFBMQUNFQUJMRV9NQVRFUklBTFM6IE1hdGVyaWFsSWRbXSA9IFsnZm9hbScsICdkcnl3YWxsJywgJ2FpcmdhcCcsICdkaWZmdXNlcicsICd0aWxlJ107XG5cbmV4cG9ydCBjb25zdCBNRVRST05PTUVfVVBHUkFERVM6IE1ldHJvbm9tZVVwZ3JhZGVbXSA9IFtcbiAge1xuICAgIGlkOiAnZ29sZF9iYWNraW5nJyxcbiAgICBuYW1lOiAnR29sZC1MZWFmIEZvYW0gQmFja2luZycsXG4gICAgcmVxdWlyZWRNZXRyb25vbWVzOiAzLFxuICAgIGRlc2NyaXB0aW9uOiAnKzYlIGV4dHJhIGFic29ycHRpb24gb24gYWxsIEFjb3VzdGljIEZvYW0gcGFuZWxzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3ByZWNpc2lvbl9yYWlsJyxcbiAgICBuYW1lOiAnUHJlY2lzaW9uIERpZmZ1c2VyIFJhaWwnLFxuICAgIHJlcXVpcmVkTWV0cm9ub21lczogNixcbiAgICBkZXNjcmlwdGlvbjogJyskNDAgYm9udXMgYXJjaGl0ZWN0dXJhbCBidWRnZXQgb24gZXZlcnkgbGV2ZWwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFzdGVyX3NlYWwnLFxuICAgIG5hbWU6ICdNYXN0ZXIgQWNvdXN0aWMgRG9vciBTZWFsJyxcbiAgICByZXF1aXJlZE1ldHJvbm9tZXM6IDksXG4gICAgZGVzY3JpcHRpb246ICctMi4wIGRCIG5vaXNlIGZsb29yIHJlZHVjdGlvbiBhdCB0aGUgTGlicmFyeSBzZW5zb3IuJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0xldmVsIDE6IEFjb3VzdGljIFdhcm0tVXAnLFxuICAgIHN1YnRpdGxlOiAnVm9jYWwgJiBHdWl0YXIgUmVoZWFyc2FsJyxcbiAgICBicmllZmluZzogJ0hpZ2gtZnJlcXVlbmN5IHZvY2FscyBhbmQgbWlkLXJhbmdlIGd1aXRhciBhcmUgbGVha2luZyBpbnRvIHRoZSBsaWJyYXJ5LiBMaW5lIHRoZSBzaGFyZWQgd2FsbCB3aXRoIEZvYW0gJiBBaXIgR2FwcyEnLFxuICAgIHRhcmdldERiOiAzNSxcbiAgICBidWRnZXQ6IDM0MCxcbiAgICB0aW1lTGltaXRTZWM6IDEyMCxcbiAgICBzdHVkaW9Db2xzOiA1LFxuICAgIHN0dWRpb1Jvd3M6IDUsXG4gICAgbGlicmFyeUNvbHM6IDMsXG4gICAgdHdvU3RhckRiOiAzMCxcbiAgICB0aHJlZVN0YXJEYjogMjYsXG4gICAgc291cmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3ZvY2FscycsXG4gICAgICAgIG5hbWU6ICdWb2NhbCBNaWMnLFxuICAgICAgICBzcHJpdGVLZXk6ICd2b2NhbF9taWMnLFxuICAgICAgICB1OiAyLjIsXG4gICAgICAgIHY6IDEuNSxcbiAgICAgICAgcG93ZXJEYjogNzQsXG4gICAgICAgIGJhbmRzOiB7IGxvdzogMC4xMiwgbWlkOiAwLjQ1LCBoaWdoOiAwLjk1IH0sXG4gICAgICAgIHJheUNvdW50OiAxNixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ3VpdGFyJyxcbiAgICAgICAgbmFtZTogJ0d1aXRhciBBbXAnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhbXBfZ3VpdGFyJyxcbiAgICAgICAgdTogMi44LFxuICAgICAgICB2OiAzLjQsXG4gICAgICAgIHBvd2VyRGI6IDc2LFxuICAgICAgICBiYW5kczogeyBsb3c6IDAuMjIsIG1pZDogMC45MiwgaGlnaDogMC42MiB9LFxuICAgICAgICByYXlDb3VudDogMTYsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdHJhcHM6IFtdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdMZXZlbCAyOiBMb3ctRW5kIFJ1bWJsZScsXG4gICAgc3VidGl0bGU6ICdCYXNzIFN0YWNrICYgU3R1ZGlvIERydW1zJyxcbiAgICBicmllZmluZzogJ0ZvYW0gYWxvbmUgY2Fubm90IHN0b3AgZGVlcCBiYXNzISBVc2UgRGVuc2UgRHJ5d2FsbCAmIERvdWJsZS1QYW5lIEFpciBHYXBzIHRvIGJsb2NrIGxvdy1mcmVxdWVuY3kgcnVtYmxlLicsXG4gICAgdGFyZ2V0RGI6IDM1LFxuICAgIGJ1ZGdldDogNDQwLFxuICAgIHRpbWVMaW1pdFNlYzogMTQwLFxuICAgIHN0dWRpb0NvbHM6IDUsXG4gICAgc3R1ZGlvUm93czogNSxcbiAgICBsaWJyYXJ5Q29sczogMyxcbiAgICB0d29TdGFyRGI6IDMwLFxuICAgIHRocmVlU3RhckRiOiAyNi41LFxuICAgIHNvdXJjZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYXNzJyxcbiAgICAgICAgbmFtZTogJ0Jhc3MgU3RhY2snLFxuICAgICAgICBzcHJpdGVLZXk6ICdiYXNzX3N0YWNrJyxcbiAgICAgICAgdTogMS44LFxuICAgICAgICB2OiAzLjUsXG4gICAgICAgIHBvd2VyRGI6IDgyLFxuICAgICAgICBiYW5kczogeyBsb3c6IDEuMCwgbWlkOiAwLjQyLCBoaWdoOiAwLjE0IH0sXG4gICAgICAgIHJheUNvdW50OiAxNixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZHJ1bXMnLFxuICAgICAgICBuYW1lOiAnRHJ1bSBLaXQnLFxuICAgICAgICBzcHJpdGVLZXk6ICdkcnVtX2tpdCcsXG4gICAgICAgIHU6IDIuOSxcbiAgICAgICAgdjogMS43LFxuICAgICAgICBwb3dlckRiOiA4MyxcbiAgICAgICAgYmFuZHM6IHsgbG93OiAwLjc4LCBtaWQ6IDAuNTUsIGhpZ2g6IDAuODggfSxcbiAgICAgICAgcmF5Q291bnQ6IDE2LFxuICAgICAgfSxcbiAgICBdLFxuICAgIHRyYXBzOiBbXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnTGV2ZWwgMzogQ29ybmVyIEVjaG9lcycsXG4gICAgc3VidGl0bGU6ICdCYW5kIFByYWN0aWNlICsgQ29ybmVyIFJlc29uYW5jZScsXG4gICAgYnJpZWZpbmc6ICdBIGhhcm1vbmljIFJlc29uYW5jZSBUcmFwIGlzIHNoaW1tZXJpbmcgaW4gdGhlIHVwcGVyIHNoYXJlZCBjb3JuZXIgKCsxMyBkQikhIFBsYWNlICYgcm90YXRlIGFuIEFuZ2xlZCBEaWZmdXNlciBuZWFyYnkgdG8gY2xlYXIgaXQuJyxcbiAgICB0YXJnZXREYjogMzUsXG4gICAgYnVkZ2V0OiA1MjAsXG4gICAgdGltZUxpbWl0U2VjOiAxNjAsXG4gICAgc3R1ZGlvQ29sczogNSxcbiAgICBzdHVkaW9Sb3dzOiA1LFxuICAgIGxpYnJhcnlDb2xzOiAzLFxuICAgIHR3b1N0YXJEYjogMzAuNSxcbiAgICB0aHJlZVN0YXJEYjogMjcsXG4gICAgc291cmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2d1aXRhcicsXG4gICAgICAgIG5hbWU6ICdHdWl0YXIgQW1wJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYW1wX2d1aXRhcicsXG4gICAgICAgIHU6IDIuMyxcbiAgICAgICAgdjogMy42LFxuICAgICAgICBwb3dlckRiOiA3OCxcbiAgICAgICAgYmFuZHM6IHsgbG93OiAwLjI4LCBtaWQ6IDAuOTUsIGhpZ2g6IDAuNjUgfSxcbiAgICAgICAgcmF5Q291bnQ6IDE2LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYXNzJyxcbiAgICAgICAgbmFtZTogJ0Jhc3MgU3RhY2snLFxuICAgICAgICBzcHJpdGVLZXk6ICdiYXNzX3N0YWNrJyxcbiAgICAgICAgdTogMS41LFxuICAgICAgICB2OiAxLjYsXG4gICAgICAgIHBvd2VyRGI6IDgxLFxuICAgICAgICBiYW5kczogeyBsb3c6IDAuOTUsIG1pZDogMC4zNSwgaGlnaDogMC4xNSB9LFxuICAgICAgICByYXlDb3VudDogMTYsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3ZvY2FscycsXG4gICAgICAgIG5hbWU6ICdWb2NhbCBNaWMnLFxuICAgICAgICBzcHJpdGVLZXk6ICd2b2NhbF9taWMnLFxuICAgICAgICB1OiAzLjMsXG4gICAgICAgIHY6IDIuNCxcbiAgICAgICAgcG93ZXJEYjogNzUsXG4gICAgICAgIGJhbmRzOiB7IGxvdzogMC4xMiwgbWlkOiAwLjU1LCBoaWdoOiAwLjkyIH0sXG4gICAgICAgIHJheUNvdW50OiAxNCxcbiAgICAgIH0sXG4gICAgXSxcbiAgICB0cmFwczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3RyYXBfbmUnLFxuICAgICAgICBsYWJlbDogJ05FIENvcm5lciBIYXJtb25pYycsXG4gICAgICAgIHU6IDUuMCxcbiAgICAgICAgdjogNS4wLFxuICAgICAgICBiYW5kOiAnbWlkJyxcbiAgICAgICAgYm9vc3REYjogMTMsXG4gICAgICAgIGFkamFjZW50U2xvdElkczogWydiYWNrUmlnaHRfNCcsICdzaGFyZWRfNCddLFxuICAgICAgICBjbGVhcmluZ0FuZ2xlczoge1xuICAgICAgICAgIGJhY2tSaWdodF80OiBbMCwgMV0sXG4gICAgICAgICAgc2hhcmVkXzQ6IFsyLCAzXSxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnTGV2ZWwgNDogRG93bnRvd24gRmluYWxlJyxcbiAgICBzdWJ0aXRsZTogJ0Z1bGwgUXVhcnRldCArIER1YWwgUmVzb25hbmNlJyxcbiAgICBicmllZmluZzogJ1F1aWV0IGhvdXJzIHN0YXJ0IHNvb24hIFNpbGVuY2UgYSBmdWxsIDQtcGllY2UgYmFuZCBhbmQgY2xlYXIgQk9USCBjb3JuZXIgcmVzb25hbmNlIHRyYXBzIGJlZm9yZSB0aGUgbGlicmFyeSBjbG9jayBoaXRzIHplcm8uJyxcbiAgICB0YXJnZXREYjogMzUsXG4gICAgYnVkZ2V0OiA2NDAsXG4gICAgdGltZUxpbWl0U2VjOiAxODAsXG4gICAgc3R1ZGlvQ29sczogNSxcbiAgICBzdHVkaW9Sb3dzOiA1LFxuICAgIGxpYnJhcnlDb2xzOiAzLFxuICAgIHR3b1N0YXJEYjogMzEsXG4gICAgdGhyZWVTdGFyRGI6IDI3LjUsXG4gICAgc291cmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2RydW1zJyxcbiAgICAgICAgbmFtZTogJ0RydW0gS2l0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnZHJ1bV9raXQnLFxuICAgICAgICB1OiAxLjYsXG4gICAgICAgIHY6IDIuNyxcbiAgICAgICAgcG93ZXJEYjogODQsXG4gICAgICAgIGJhbmRzOiB7IGxvdzogMC44MCwgbWlkOiAwLjU1LCBoaWdoOiAwLjg4IH0sXG4gICAgICAgIHJheUNvdW50OiAxNCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFzcycsXG4gICAgICAgIG5hbWU6ICdCYXNzIFN0YWNrJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYmFzc19zdGFjaycsXG4gICAgICAgIHU6IDEuNSxcbiAgICAgICAgdjogNC4wLFxuICAgICAgICBwb3dlckRiOiA4MyxcbiAgICAgICAgYmFuZHM6IHsgbG93OiAxLjAsIG1pZDogMC4zOCwgaGlnaDogMC4xMiB9LFxuICAgICAgICByYXlDb3VudDogMTQsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2d1aXRhcicsXG4gICAgICAgIG5hbWU6ICdHdWl0YXIgQW1wJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYW1wX2d1aXRhcicsXG4gICAgICAgIHU6IDMuMixcbiAgICAgICAgdjogMy42LFxuICAgICAgICBwb3dlckRiOiA3OSxcbiAgICAgICAgYmFuZHM6IHsgbG93OiAwLjI1LCBtaWQ6IDAuOTQsIGhpZ2g6IDAuNjUgfSxcbiAgICAgICAgcmF5Q291bnQ6IDE0LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd2b2NhbHMnLFxuICAgICAgICBuYW1lOiAnVm9jYWwgTWljJyxcbiAgICAgICAgc3ByaXRlS2V5OiAndm9jYWxfbWljJyxcbiAgICAgICAgdTogMy4xLFxuICAgICAgICB2OiAxLjMsXG4gICAgICAgIHBvd2VyRGI6IDc2LFxuICAgICAgICBiYW5kczogeyBsb3c6IDAuMTIsIG1pZDogMC41OCwgaGlnaDogMC45NSB9LFxuICAgICAgICByYXlDb3VudDogMTQsXG4gICAgICB9LFxuICAgIF0sXG4gICAgdHJhcHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0cmFwX25lJyxcbiAgICAgICAgbGFiZWw6ICdVcHBlciBTaGFyZWQgSGFybW9uaWMnLFxuICAgICAgICB1OiA1LjAsXG4gICAgICAgIHY6IDUuMCxcbiAgICAgICAgYmFuZDogJ2xvdycsXG4gICAgICAgIGJvb3N0RGI6IDExLFxuICAgICAgICBhZGphY2VudFNsb3RJZHM6IFsnYmFja1JpZ2h0XzQnLCAnc2hhcmVkXzQnXSxcbiAgICAgICAgY2xlYXJpbmdBbmdsZXM6IHtcbiAgICAgICAgICBiYWNrUmlnaHRfNDogWzAsIDFdLFxuICAgICAgICAgIHNoYXJlZF80OiBbMiwgM10sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RyYXBfc2UnLFxuICAgICAgICBsYWJlbDogJ0xvd2VyIFNoYXJlZCBIYXJtb25pYycsXG4gICAgICAgIHU6IDUuMCxcbiAgICAgICAgdjogMC4wLFxuICAgICAgICBiYW5kOiAnaGlnaCcsXG4gICAgICAgIGJvb3N0RGI6IDEwLFxuICAgICAgICBhZGphY2VudFNsb3RJZHM6IFsnZnJvbnRMZWZ0XzQnLCAnc2hhcmVkXzAnXSxcbiAgICAgICAgY2xlYXJpbmdBbmdsZXM6IHtcbiAgICAgICAgICBmcm9udExlZnRfNDogWzIsIDNdLFxuICAgICAgICAgIHNoYXJlZF8wOiBbMCwgMV0sXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IE1BVEVSSUFMUyB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB0eXBlIHtcbiAgQWNvdXN0aWNTaW1SZXN1bHQsXG4gIEZyZXFCYW5kLFxuICBMZXZlbERlZixcbiAgUmF5U2VnbWVudCxcbiAgUmVzb25hbmNlU3RhdHVzLFxuICBXYWxsU2xvdFN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQkFORFM6IEZyZXFCYW5kW10gPSBbJ2xvdycsICdtaWQnLCAnaGlnaCddO1xuXG4vKiogRGlmZnVzZXIgYW5ndWxhciB0aWx0cyBpbiByYWRpYW5zIHJlbGF0aXZlIHRvIHdhbGwgaW53YXJkIG5vcm1hbCAqL1xuZXhwb3J0IGNvbnN0IERJRkZVU0VSX0FOR0xFU19SQUQgPSBbLTAuNjYsIC0wLjI2LCAwLjI2LCAwLjY2XTtcbmV4cG9ydCBjb25zdCBESUZGVVNFUl9BTkdMRV9MQUJFTFMgPSBbJy0zOFx1MDBCMCcsICctMTVcdTAwQjAnLCAnKzE1XHUwMEIwJywgJyszOFx1MDBCMCddO1xuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlTGV2ZWxTbG90cyhsZXZlbDogTGV2ZWxEZWYpOiBXYWxsU2xvdFN0YXRlW10ge1xuICBjb25zdCBjb2xzID0gbGV2ZWwuc3R1ZGlvQ29scztcbiAgY29uc3Qgcm93cyA9IGxldmVsLnN0dWRpb1Jvd3M7XG4gIGNvbnN0IHNsb3RzOiBXYWxsU2xvdFN0YXRlW10gPSBbXTtcblxuICAvLyBCYWNrLUxlZnQgV2FsbDogdSA9IDAsIHYgPSAwLi5yb3dzIChpbndhcmQgbm9ybWFsICt1ID0gKDEsIDApKVxuICBmb3IgKGxldCBpID0gMDsgaSA8IHJvd3M7IGkrKykge1xuICAgIHNsb3RzLnB1c2goe1xuICAgICAgaWQ6IGBiYWNrTGVmdF8ke2l9YCxcbiAgICAgIHNpZGU6ICdiYWNrTGVmdCcsXG4gICAgICBpbmRleDogaSxcbiAgICAgIHUxOiAwLFxuICAgICAgdjE6IGksXG4gICAgICB1MjogMCxcbiAgICAgIHYyOiBpICsgMSxcbiAgICAgIG54OiAxLFxuICAgICAgbnk6IDAsXG4gICAgICBtYXRlcmlhbDogJ3RpbGUnLFxuICAgICAgYW5nbGVJbmRleDogMSxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEJhY2stUmlnaHQgV2FsbDogdiA9IHJvd3MsIHUgPSAwLi5jb2xzIChpbndhcmQgbm9ybWFsIC12ID0gKDAsIC0xKSlcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb2xzOyBpKyspIHtcbiAgICBzbG90cy5wdXNoKHtcbiAgICAgIGlkOiBgYmFja1JpZ2h0XyR7aX1gLFxuICAgICAgc2lkZTogJ2JhY2tSaWdodCcsXG4gICAgICBpbmRleDogaSxcbiAgICAgIHUxOiBpLFxuICAgICAgdjE6IHJvd3MsXG4gICAgICB1MjogaSArIDEsXG4gICAgICB2Mjogcm93cyxcbiAgICAgIG54OiAwLFxuICAgICAgbnk6IC0xLFxuICAgICAgbWF0ZXJpYWw6ICd0aWxlJyxcbiAgICAgIGFuZ2xlSW5kZXg6IDEsXG4gICAgfSk7XG4gIH1cblxuICAvLyBTaGFyZWQgTGlicmFyeSBXYWxsOiB1ID0gY29scywgdiA9IDAuLnJvd3MgKGlud2FyZCBub3JtYWwgLXUgPSAoLTEsIDApKVxuICBmb3IgKGxldCBpID0gMDsgaSA8IHJvd3M7IGkrKykge1xuICAgIHNsb3RzLnB1c2goe1xuICAgICAgaWQ6IGBzaGFyZWRfJHtpfWAsXG4gICAgICBzaWRlOiAnc2hhcmVkJyxcbiAgICAgIGluZGV4OiBpLFxuICAgICAgdTE6IGNvbHMsXG4gICAgICB2MTogaSxcbiAgICAgIHUyOiBjb2xzLFxuICAgICAgdjI6IGkgKyAxLFxuICAgICAgbng6IC0xLFxuICAgICAgbnk6IDAsXG4gICAgICBtYXRlcmlhbDogJ3RpbGUnLFxuICAgICAgYW5nbGVJbmRleDogMixcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEZyb250LUxlZnQgV2FsbDogdiA9IDAsIHUgPSAwLi5jb2xzIChpbndhcmQgbm9ybWFsICt2ID0gKDAsIDEpKVxuICBmb3IgKGxldCBpID0gMDsgaSA8IGNvbHM7IGkrKykge1xuICAgIHNsb3RzLnB1c2goe1xuICAgICAgaWQ6IGBmcm9udExlZnRfJHtpfWAsXG4gICAgICBzaWRlOiAnZnJvbnRMZWZ0JyxcbiAgICAgIGluZGV4OiBpLFxuICAgICAgdTE6IGksXG4gICAgICB2MTogMCxcbiAgICAgIHUyOiBpICsgMSxcbiAgICAgIHYyOiAwLFxuICAgICAgbng6IDAsXG4gICAgICBueTogMSxcbiAgICAgIG1hdGVyaWFsOiAndGlsZScsXG4gICAgICBhbmdsZUluZGV4OiAyLFxuICAgIH0pO1xuICB9XG5cbiAgaWYgKGxldmVsLnByZXNldFNsb3RzKSB7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHNsb3RzKSB7XG4gICAgICBjb25zdCBwcmVzZXQgPSBsZXZlbC5wcmVzZXRTbG90c1tzbG90LmlkXTtcbiAgICAgIGlmIChwcmVzZXQpIHtcbiAgICAgICAgc2xvdC5tYXRlcmlhbCA9IHByZXNldC5tYXRlcmlhbDtcbiAgICAgICAgaWYgKHByZXNldC5hbmdsZUluZGV4ICE9PSB1bmRlZmluZWQpIHNsb3QuYW5nbGVJbmRleCA9IHByZXNldC5hbmdsZUluZGV4O1xuICAgICAgICBpZiAocHJlc2V0LmxvY2tlZCkgc2xvdC5sb2NrZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBzbG90cztcbn1cblxuZnVuY3Rpb24gaW50ZXJzZWN0UmF5U2VnbWVudChcbiAgb3U6IG51bWJlcixcbiAgb3Y6IG51bWJlcixcbiAgZHU6IG51bWJlcixcbiAgZHY6IG51bWJlcixcbiAgdTE6IG51bWJlcixcbiAgdjE6IG51bWJlcixcbiAgdTI6IG51bWJlcixcbiAgdjI6IG51bWJlclxuKTogbnVtYmVyIHwgbnVsbCB7XG4gIGNvbnN0IHN1ID0gdTIgLSB1MTtcbiAgY29uc3Qgc3YgPSB2MiAtIHYxO1xuICBjb25zdCBkZW5vbSA9IGR1ICogc3YgLSBkdiAqIHN1O1xuICBpZiAoTWF0aC5hYnMoZGVub20pIDwgMWUtNykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHFweCA9IHUxIC0gb3U7XG4gIGNvbnN0IHFweSA9IHYxIC0gb3Y7XG4gIGNvbnN0IHQgPSAocXB4ICogc3YgLSBxcHkgKiBzdSkgLyBkZW5vbTtcbiAgY29uc3QgcyA9IChxcHggKiBkdiAtIHFweSAqIGR1KSAvIGRlbm9tO1xuICBpZiAodCA+IDFlLTQgJiYgcyA+PSAtMWUtNCAmJiBzIDw9IDEgKyAxZS00KSB7XG4gICAgcmV0dXJuIHQ7XG4gIH1cbiAgcmV0dXJuIG51bGw7XG59XG5cbmZ1bmN0aW9uIHJvdGF0ZVZlYyh4OiBudW1iZXIsIHk6IG51bWJlciwgYW5nbGU6IG51bWJlcik6IFtudW1iZXIsIG51bWJlcl0ge1xuICBjb25zdCBjID0gTWF0aC5jb3MoYW5nbGUpO1xuICBjb25zdCBzID0gTWF0aC5zaW4oYW5nbGUpO1xuICByZXR1cm4gW3ggKiBjIC0geSAqIHMsIHggKiBzICsgeSAqIGNdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVCb251c2VzIHtcbiAgZXh0cmFGb2FtQWJzb3JiOiBudW1iZXI7IC8vIGUuZy4gMC4wNlxuICBleHRyYUJ1ZGdldDogbnVtYmVyOyAvLyBlLmcuIDQwXG4gIGZsb29yRGJSZWR1Y3Rpb246IG51bWJlcjsgLy8gZS5nLiAyLjBcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFVwZ3JhZGVCb251c2VzKG1ldHJvbm9tZUNvdW50OiBudW1iZXIpOiBVcGdyYWRlQm9udXNlcyB7XG4gIHJldHVybiB7XG4gICAgZXh0cmFGb2FtQWJzb3JiOiBtZXRyb25vbWVDb3VudCA+PSAzID8gMC4wNiA6IDAsXG4gICAgZXh0cmFCdWRnZXQ6IG1ldHJvbm9tZUNvdW50ID49IDYgPyA0MCA6IDAsXG4gICAgZmxvb3JEYlJlZHVjdGlvbjogbWV0cm9ub21lQ291bnQgPj0gOSA/IDIuMCA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5BY291c3RpY1NpbXVsYXRpb24oXG4gIGxldmVsOiBMZXZlbERlZixcbiAgc2xvdHM6IFdhbGxTbG90U3RhdGVbXSxcbiAgYm9udXNlczogVXBncmFkZUJvbnVzZXNcbik6IEFjb3VzdGljU2ltUmVzdWx0IHtcbiAgY29uc3Qgc3R1ZGlvQ29scyA9IGxldmVsLnN0dWRpb0NvbHM7XG4gIGNvbnN0IHN0dWRpb1Jvd3MgPSBsZXZlbC5zdHVkaW9Sb3dzO1xuICBjb25zdCB0b3RhbFUgPSBzdHVkaW9Db2xzICsgbGV2ZWwubGlicmFyeUNvbHM7XG4gIGNvbnN0IHRvdGFsViA9IHN0dWRpb1Jvd3M7XG5cbiAgLy8gSW5pdGlhbGl6ZSBlbmVyZ3kgZ3JpZCAobGluZWFyIGFjb3VzdGljIGVuZXJneSBwZXIgdGlsZSlcbiAgY29uc3QgZ3JpZEVuZXJneTogbnVtYmVyW11bXSA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHRvdGFsVSB9LCAoKSA9PlxuICAgIEFycmF5LmZyb20oeyBsZW5ndGg6IHRvdGFsViB9LCAoKSA9PiAwKVxuICApO1xuICBjb25zdCBsaWJCYW5kRW5lcmd5OiBSZWNvcmQ8RnJlcUJhbmQsIG51bWJlcj4gPSB7IGxvdzogMCwgbWlkOiAwLCBoaWdoOiAwIH07XG5cbiAgY29uc3Qgc2VnbWVudHM6IFJheVNlZ21lbnRbXSA9IFtdO1xuICBjb25zdCBzbG90TWFwID0gbmV3IE1hcDxzdHJpbmcsIFdhbGxTbG90U3RhdGU+KCk7XG4gIGZvciAoY29uc3QgcyBvZiBzbG90cykgc2xvdE1hcC5zZXQocy5pZCwgcyk7XG5cbiAgLy8gRXZhbHVhdGUgY29ybmVyIHJlc29uYW5jZSB0cmFwcyBmaXJzdCBzbyB3ZSBrbm93IHdoaWNoIG9uZXMgYW1wbGlmeSBzb3VuZFxuICBjb25zdCByZXNvbmFuY2VzOiBSZXNvbmFuY2VTdGF0dXNbXSA9IGxldmVsLnRyYXBzLm1hcCgodHJhcCkgPT4ge1xuICAgIGxldCBjbGVhcmVkQnlEaWZmdXNlciA9IGZhbHNlO1xuICAgIGZvciAoY29uc3Qgc2xvdElkIG9mIHRyYXAuYWRqYWNlbnRTbG90SWRzKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2xvdE1hcC5nZXQoc2xvdElkKTtcbiAgICAgIGlmIChzbG90ICYmIHNsb3QubWF0ZXJpYWwgPT09ICdkaWZmdXNlcicpIHtcbiAgICAgICAgY29uc3QgdmFsaWRBbmdsZXMgPSB0cmFwLmNsZWFyaW5nQW5nbGVzW3Nsb3RJZF0gPz8gWzAsIDEsIDIsIDNdO1xuICAgICAgICBpZiAodmFsaWRBbmdsZXMuaW5jbHVkZXMoc2xvdC5hbmdsZUluZGV4KSkge1xuICAgICAgICAgIGNsZWFyZWRCeURpZmZ1c2VyID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgdHJhcCxcbiAgICAgIGFjdGl2ZTogIWNsZWFyZWRCeURpZmZ1c2VyLFxuICAgICAgY2xlYXJlZEJ5RGlmZnVzZXIsXG4gICAgICBpbnRlbnNpdHk6IGNsZWFyZWRCeURpZmZ1c2VyID8gMCA6IDEsXG4gICAgfTtcbiAgfSk7XG5cbiAgY29uc3QgZGVwb3NpdFNlZ21lbnRFbmVyZ3kgPSAoXG4gICAgdTE6IG51bWJlcixcbiAgICB2MTogbnVtYmVyLFxuICAgIHUyOiBudW1iZXIsXG4gICAgdjI6IG51bWJlcixcbiAgICBlbmVyZ3k6IG51bWJlcixcbiAgICBiYW5kOiBGcmVxQmFuZCxcbiAgICB0cmFuc21pdHRlZDogYm9vbGVhblxuICApID0+IHtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh1MiAtIHUxLCB2MiAtIHYxKTtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDIsIE1hdGguY2VpbChkaXN0ICogMykpO1xuICAgIGNvbnN0IHBlclN0ZXAgPSBlbmVyZ3kgLyAoc3RlcHMgKyAxKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCBmID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgdSA9IHUxICsgKHUyIC0gdTEpICogZjtcbiAgICAgIGNvbnN0IHYgPSB2MSArICh2MiAtIHYxKSAqIGY7XG4gICAgICBjb25zdCBpdSA9IHRyYW5zbWl0dGVkXG4gICAgICAgID8gTWF0aC5tYXgoc3R1ZGlvQ29scywgTWF0aC5taW4odG90YWxVIC0gMSwgTWF0aC5mbG9vcih1KSkpXG4gICAgICAgIDogTWF0aC5tYXgoMCwgTWF0aC5taW4oc3R1ZGlvQ29scyAtIDEsIE1hdGguZmxvb3IodSkpKTtcbiAgICAgIGNvbnN0IGl2ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odG90YWxWIC0gMSwgTWF0aC5mbG9vcih2KSkpO1xuICAgICAgZ3JpZEVuZXJneVtpdV1baXZdICs9IHBlclN0ZXAgKiAodHJhbnNtaXR0ZWQgPyAxLjggOiAzLjIpO1xuICAgICAgaWYgKHRyYW5zbWl0dGVkKSB7XG4gICAgICAgIGxpYkJhbmRFbmVyZ3lbYmFuZF0gKz0gcGVyU3RlcCAqIDMuNTtcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLy8gVHJhY2UgcmF5cyBmcm9tIGVhY2ggc291bmQgc291cmNlXG4gIGNvbnN0IE1BWF9CT1VOQ0VTID0gMztcblxuICBmb3IgKGNvbnN0IHNyYyBvZiBsZXZlbC5zb3VyY2VzKSB7XG4gICAgLy8gQ29udmVydCBzb3VyY2UgcG93ZXJEYiBpbnRvIHJlbGF0aXZlIGxpbmVhciBwb3dlciBzY2FsZVxuICAgIGNvbnN0IGJhc2VMaW5lYXIgPSBNYXRoLnBvdygxMCwgKHNyYy5wb3dlckRiIC0gNDApIC8gMTApO1xuXG4gICAgZm9yIChjb25zdCBiYW5kIG9mIEJBTkRTKSB7XG4gICAgICBjb25zdCB3ZWlnaHQgPSBzcmMuYmFuZHNbYmFuZF07XG4gICAgICBpZiAod2VpZ2h0IDwgMC4wOCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNvdW50ID0gc3JjLnJheUNvdW50O1xuICAgICAgY29uc3QgcmF5RW5lcmd5SW5pdCA9IChiYXNlTGluZWFyICogd2VpZ2h0KSAvIGNvdW50O1xuXG4gICAgICBmb3IgKGxldCByID0gMDsgciA8IGNvdW50OyByKyspIHtcbiAgICAgICAgLy8gRGV0ZXJtaW5pc3RpYyBhbmd1bGFyIHNwcmVhZCBzbGlnaHRseSBvZmZzZXQgcGVyIGJhbmQgc28gcmF5cyBkb24ndCBvdmVybGFwIGlkZW50aWNhbGx5XG4gICAgICAgIGNvbnN0IGJhbmRPZmZzZXQgPSBiYW5kID09PSAnbG93JyA/IDAuMDcgOiBiYW5kID09PSAnbWlkJyA/IDAuMTkgOiAwLjMxO1xuICAgICAgICBjb25zdCBhbmdsZSA9IChyIC8gY291bnQpICogTWF0aC5QSSAqIDIgKyBiYW5kT2Zmc2V0O1xuICAgICAgICBsZXQgb3UgPSBzcmMudTtcbiAgICAgICAgbGV0IG92ID0gc3JjLnY7XG4gICAgICAgIGxldCBkdSA9IE1hdGguY29zKGFuZ2xlKTtcbiAgICAgICAgbGV0IGR2ID0gTWF0aC5zaW4oYW5nbGUpO1xuICAgICAgICBsZXQgZW5lcmd5ID0gcmF5RW5lcmd5SW5pdDtcbiAgICAgICAgbGV0IGFtcCA9IE1hdGgubWluKDEsIHdlaWdodCk7XG5cbiAgICAgICAgZm9yIChsZXQgYm91bmNlID0gMDsgYm91bmNlIDw9IE1BWF9CT1VOQ0VTOyBib3VuY2UrKykge1xuICAgICAgICAgIGlmIChhbXAgPCAwLjA0IHx8IGVuZXJneSA8IDFlLTQpIGJyZWFrO1xuXG4gICAgICAgICAgLy8gRmluZCBuZWFyZXN0IHdhbGwgc2xvdCBoaXQgaW5zaWRlIHRoZSBzdHVkaW9cbiAgICAgICAgICBsZXQgYmVzdFQgPSBJbmZpbml0eTtcbiAgICAgICAgICBsZXQgaGl0U2xvdDogV2FsbFNsb3RTdGF0ZSB8IG51bGwgPSBudWxsO1xuICAgICAgICAgIGZvciAoY29uc3Qgc2xvdCBvZiBzbG90cykge1xuICAgICAgICAgICAgLy8gT25seSBjb2xsaWRlIHdpdGggd2FsbHMgZmFjaW5nIGFnYWluc3QgdGhlIHJheSBkaXJlY3Rpb25cbiAgICAgICAgICAgIGNvbnN0IGRvdCA9IGR1ICogc2xvdC5ueCArIGR2ICogc2xvdC5ueTtcbiAgICAgICAgICAgIGlmIChkb3QgPj0gLTFlLTQpIGNvbnRpbnVlO1xuICAgICAgICAgICAgY29uc3QgdCA9IGludGVyc2VjdFJheVNlZ21lbnQob3UsIG92LCBkdSwgZHYsIHNsb3QudTEsIHNsb3QudjEsIHNsb3QudTIsIHNsb3QudjIpO1xuICAgICAgICAgICAgaWYgKHQgIT09IG51bGwgJiYgdCA8IGJlc3RUKSB7XG4gICAgICAgICAgICAgIGJlc3RUID0gdDtcbiAgICAgICAgICAgICAgaGl0U2xvdCA9IHNsb3Q7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFoaXRTbG90IHx8ICFOdW1iZXIuaXNGaW5pdGUoYmVzdFQpKSBicmVhaztcblxuICAgICAgICAgIGNvbnN0IGh1ID0gb3UgKyBkdSAqIGJlc3RUO1xuICAgICAgICAgIGNvbnN0IGh2ID0gb3YgKyBkdiAqIGJlc3RUO1xuXG4gICAgICAgICAgLy8gRGlzdGFuY2UgYXR0ZW51YXRpb24gaW5zaWRlIHN0dWRpb1xuICAgICAgICAgIGNvbnN0IGRpc3RGYWN0b3IgPSAxIC8gKDEgKyAwLjEyICogYmVzdFQpO1xuICAgICAgICAgIGNvbnN0IHNlZ0VuZXJneSA9IGVuZXJneSAqIGRpc3RGYWN0b3I7XG5cbiAgICAgICAgICAvLyBTdG9yZSByZXByZXNlbnRhdGl2ZSB2aXN1YWwgc2VnbWVudHMgKGV2ZXJ5IDJuZCByYXkgZm9yIGNsZWFuIHJlYWRhYmlsaXR5LCBwbHVzIGFsbCBzdHJvbmcgc2hhcmVkLXdhbGwgaGl0cylcbiAgICAgICAgICBjb25zdCBpc1NoYXJlZCA9IGhpdFNsb3Quc2lkZSA9PT0gJ3NoYXJlZCc7XG4gICAgICAgICAgaWYgKHIgJSAyID09PSAwIHx8IChpc1NoYXJlZCAmJiBib3VuY2UgPD0gMSkpIHtcbiAgICAgICAgICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgICAgICAgICB1MTogb3UsXG4gICAgICAgICAgICAgIHYxOiBvdixcbiAgICAgICAgICAgICAgdTI6IGh1LFxuICAgICAgICAgICAgICB2MjogaHYsXG4gICAgICAgICAgICAgIGJhbmQsXG4gICAgICAgICAgICAgIGFtcGxpdHVkZTogTWF0aC5taW4oMSwgYW1wKSxcbiAgICAgICAgICAgICAgdHJhbnNtaXR0ZWQ6IGZhbHNlLFxuICAgICAgICAgICAgICBib3VuY2VJbmRleDogYm91bmNlLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgZGVwb3NpdFNlZ21lbnRFbmVyZ3kob3UsIG92LCBodSwgaHYsIHNlZ0VuZXJneSwgYmFuZCwgZmFsc2UpO1xuXG4gICAgICAgICAgY29uc3QgbWF0ID0gTUFURVJJQUxTW2hpdFNsb3QubWF0ZXJpYWxdO1xuICAgICAgICAgIGNvbnN0IGJhc2VDb2VmZiA9IG1hdC5jb2VmZnNbYmFuZF07XG4gICAgICAgICAgY29uc3QgYWJzb3JiQm9udXMgPSBoaXRTbG90Lm1hdGVyaWFsID09PSAnZm9hbScgPyBib251c2VzLmV4dHJhRm9hbUFic29yYiA6IDA7XG4gICAgICAgICAgY29uc3QgcmVmbGVjdENvZWZmID0gTWF0aC5tYXgoMC4wMywgYmFzZUNvZWZmLnJlZmxlY3QgLSBhYnNvcmJCb251cyAqIDAuNSk7XG4gICAgICAgICAgY29uc3QgdHJhbnNtaXRDb2VmZiA9IE1hdGgubWF4KDAuMDIsIGJhc2VDb2VmZi50cmFuc21pdCAtIGFic29yYkJvbnVzICogMC41KTtcblxuICAgICAgICAgIC8vIFRyYW5zbWlzc2lvbiB0aHJvdWdoIHRoZSBTaGFyZWQgV2FsbCBpbnRvIHRoZSBMaWJyYXJ5IVxuICAgICAgICAgIGlmIChpc1NoYXJlZCkge1xuICAgICAgICAgICAgY29uc3QgdHJhbnNBbXAgPSBhbXAgKiBNYXRoLnNxcnQodHJhbnNtaXRDb2VmZik7XG4gICAgICAgICAgICBjb25zdCB0cmFuc0VuZXJneSA9IHNlZ0VuZXJneSAqIHRyYW5zbWl0Q29lZmY7XG5cbiAgICAgICAgICAgIC8vIENvbXB1dGUgZXhpdCBzZWdtZW50IGluc2lkZSB0aGUgbGlicmFyeSAoc3RvcHMgYXQgZmFyIGxpYnJhcnkgd2FsbCB1ID0gdG90YWxVIG9yIHYgPSAwL3Jvd3MpXG4gICAgICAgICAgICBjb25zdCBsaWJMZW4gPSBNYXRoLm1pbihsZXZlbC5saWJyYXJ5Q29scyAtIDAuMTUsICh0b3RhbFUgLSBodSkgLyBNYXRoLm1heCgwLjI1LCBkdSkpO1xuICAgICAgICAgICAgY29uc3QgbHUgPSBNYXRoLm1pbih0b3RhbFUgLSAwLjA4LCBodSArIGR1ICogbGliTGVuKTtcbiAgICAgICAgICAgIGNvbnN0IGx2ID0gTWF0aC5tYXgoMC4xLCBNYXRoLm1pbih0b3RhbFYgLSAwLjEsIGh2ICsgZHYgKiBsaWJMZW4pKTtcblxuICAgICAgICAgICAgaWYgKHRyYW5zQW1wID4gMC4wNDUpIHtcbiAgICAgICAgICAgICAgc2VnbWVudHMucHVzaCh7XG4gICAgICAgICAgICAgICAgdTE6IGh1LFxuICAgICAgICAgICAgICAgIHYxOiBodixcbiAgICAgICAgICAgICAgICB1MjogbHUsXG4gICAgICAgICAgICAgICAgdjI6IGx2LFxuICAgICAgICAgICAgICAgIGJhbmQsXG4gICAgICAgICAgICAgICAgYW1wbGl0dWRlOiBNYXRoLm1pbigxLCB0cmFuc0FtcCksXG4gICAgICAgICAgICAgICAgdHJhbnNtaXR0ZWQ6IHRydWUsXG4gICAgICAgICAgICAgICAgYm91bmNlSW5kZXg6IGJvdW5jZSArIDEsXG4gICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBkZXBvc2l0U2VnbWVudEVuZXJneShodSwgaHYsIGx1LCBsdiwgdHJhbnNFbmVyZ3kgKiAxLjQ1LCBiYW5kLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZWZsZWN0aW9uIGJhY2sgaW50byBzdHVkaW9cbiAgICAgICAgICBsZXQgbnggPSBoaXRTbG90Lm54O1xuICAgICAgICAgIGxldCBueSA9IGhpdFNsb3Qubnk7XG5cbiAgICAgICAgICBpZiAoaGl0U2xvdC5tYXRlcmlhbCA9PT0gJ2RpZmZ1c2VyJykge1xuICAgICAgICAgICAgY29uc3QgdGlsdCA9IERJRkZVU0VSX0FOR0xFU19SQURbaGl0U2xvdC5hbmdsZUluZGV4ICUgRElGRlVTRVJfQU5HTEVTX1JBRC5sZW5ndGhdO1xuICAgICAgICAgICAgW254LCBueV0gPSByb3RhdGVWZWMobngsIG55LCB0aWx0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjb25zdCBkb3ROID0gZHUgKiBueCArIGR2ICogbnk7XG4gICAgICAgICAgbGV0IHJkdSA9IGR1IC0gMiAqIGRvdE4gKiBueDtcbiAgICAgICAgICBsZXQgcmR2ID0gZHYgLSAyICogZG90TiAqIG55O1xuICAgICAgICAgIGNvbnN0IHJMZW4gPSBNYXRoLmh5cG90KHJkdSwgcmR2KSB8fCAxO1xuICAgICAgICAgIHJkdSAvPSByTGVuO1xuICAgICAgICAgIHJkdiAvPSByTGVuO1xuXG4gICAgICAgICAgLy8gRW5zdXJlIHJlZmxlY3RlZCByYXkgc3RheXMgZGlyZWN0ZWQgaW50byBzdHVkaW9cbiAgICAgICAgICBpZiAocmR1ICogaGl0U2xvdC5ueCArIHJkdiAqIGhpdFNsb3QubnkgPD0gMC4wNSkge1xuICAgICAgICAgICAgcmR1ID0gaGl0U2xvdC5ueCAqIDAuNzUgKyByZHUgKiAwLjI1O1xuICAgICAgICAgICAgcmR2ID0gaGl0U2xvdC5ueSAqIDAuNzUgKyByZHYgKiAwLjI1O1xuICAgICAgICAgICAgY29uc3QgbDIgPSBNYXRoLmh5cG90KHJkdSwgcmR2KSB8fCAxO1xuICAgICAgICAgICAgcmR1IC89IGwyO1xuICAgICAgICAgICAgcmR2IC89IGwyO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIG91ID0gaHUgKyBoaXRTbG90Lm54ICogMC4wMjtcbiAgICAgICAgICBvdiA9IGh2ICsgaGl0U2xvdC5ueSAqIDAuMDI7XG4gICAgICAgICAgZHUgPSByZHU7XG4gICAgICAgICAgZHYgPSByZHY7XG4gICAgICAgICAgZW5lcmd5ID0gc2VnRW5lcmd5ICogcmVmbGVjdENvZWZmO1xuICAgICAgICAgIGFtcCA9IGFtcCAqIE1hdGguc3FydChyZWZsZWN0Q29lZmYpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gQXBwbHkgYWN0aXZlIENvcm5lciBSZXNvbmFuY2UgVHJhcCBzdGFuZGluZy13YXZlIGFtcGxpZmljYXRpb25cbiAgbGV0IHJlc29uYW5jZUJvb3N0RGJUb3RhbCA9IDA7XG4gIGZvciAoY29uc3QgcmVzIG9mIHJlc29uYW5jZXMpIHtcbiAgICBpZiAoIXJlcy5hY3RpdmUpIGNvbnRpbnVlO1xuICAgIHJlc29uYW5jZUJvb3N0RGJUb3RhbCArPSByZXMudHJhcC5ib29zdERiO1xuICAgIC8vIEluamVjdCBsb2NhbGl6ZWQgc3RhbmRpbmctd2F2ZSBlbmVyZ3kgaW50byB0aGUgY29ybmVyIGFuZCBhZGphY2VudCBsaWJyYXJ5IHRpbGVzXG4gICAgY29uc3QgY3UgPSBNYXRoLm1pbih0b3RhbFUgLSAxLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJlcy50cmFwLnUgLSAwLjEpKSk7XG4gICAgY29uc3QgY3YgPSBNYXRoLm1pbih0b3RhbFYgLSAxLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJlcy50cmFwLnYgLSAwLjEpKSk7XG4gICAgY29uc3QgYm9vc3RFbmVyZ3kgPSBNYXRoLnBvdygxMCwgKHJlcy50cmFwLmJvb3N0RGIgKyAyMCkgLyAxMCk7XG4gICAgZ3JpZEVuZXJneVtjdV1bY3ZdICs9IGJvb3N0RW5lcmd5ICogMS44O1xuICAgIGlmIChjdSArIDEgPCB0b3RhbFUpIHtcbiAgICAgIGdyaWRFbmVyZ3lbY3UgKyAxXVtjdl0gKz0gYm9vc3RFbmVyZ3kgKiAwLjg1O1xuICAgIH1cbiAgICBsaWJCYW5kRW5lcmd5W3Jlcy50cmFwLmJhbmRdICs9IGJvb3N0RW5lcmd5ICogMS4xO1xuICB9XG5cbiAgLy8gQ29udmVydCBsaW5lYXIgZW5lcmd5IGdyaWQgdG8gZEIgaGVhdG1hcCAoYW1iaWVudCBmbG9vciA9IDE4IGRCKVxuICBjb25zdCBoZWF0bWFwOiBudW1iZXJbXVtdID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogdG90YWxVIH0sICgpID0+XG4gICAgQXJyYXkuZnJvbSh7IGxlbmd0aDogdG90YWxWIH0sICgpID0+IDE4KVxuICApO1xuXG4gIGxldCBzdHVkaW9QZWFrRGIgPSAyMDtcbiAgbGV0IGxpYkVuZXJneVN1bSA9IDA7XG4gIGxldCBsaWJDZWxscyA9IDA7XG5cbiAgZm9yIChsZXQgdSA9IDA7IHUgPCB0b3RhbFU7IHUrKykge1xuICAgIGZvciAobGV0IHYgPSAwOyB2IDwgdG90YWxWOyB2KyspIHtcbiAgICAgIGNvbnN0IGUgPSBncmlkRW5lcmd5W3VdW3ZdO1xuICAgICAgbGV0IGRiID0gMTYgKyAxMCAqIE1hdGgubG9nMTAoMSArIGUgKiAwLjg1KTtcbiAgICAgIGlmICh1ID49IHN0dWRpb0NvbHMpIHtcbiAgICAgICAgZGIgPSBNYXRoLm1heCgxOCwgZGIgLSBib251c2VzLmZsb29yRGJSZWR1Y3Rpb24pO1xuICAgICAgICBsaWJFbmVyZ3lTdW0gKz0gTWF0aC5wb3coMTAsIGRiIC8gMTApO1xuICAgICAgICBsaWJDZWxscysrO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3R1ZGlvUGVha0RiID0gTWF0aC5tYXgoc3R1ZGlvUGVha0RiLCBkYik7XG4gICAgICB9XG4gICAgICBoZWF0bWFwW3VdW3ZdID0gTWF0aC5taW4oOTIsIE1hdGgubWF4KDE4LCBkYikpO1xuICAgIH1cbiAgfVxuXG4gIC8vIExpYnJhcnkgRGVjaWJlbCBNZXRlciByZWFkaW5nOiBlbmVyZ2V0aWMgYXZlcmFnZSBhY3Jvc3MgbGlicmFyeSArIHJlc29uYW5jZSBib29zdFxuICBjb25zdCBhdmdMaWJFbmVyZ3kgPSBsaWJDZWxscyA+IDAgPyBsaWJFbmVyZ3lTdW0gLyBsaWJDZWxscyA6IDEwMDtcbiAgbGV0IGxpYnJhcnlEYiA9IDEwICogTWF0aC5sb2cxMChNYXRoLm1heCgxLCBhdmdMaWJFbmVyZ3kpKTtcbiAgaWYgKHJlc29uYW5jZUJvb3N0RGJUb3RhbCA+IDApIHtcbiAgICBsaWJyYXJ5RGIgKz0gcmVzb25hbmNlQm9vc3REYlRvdGFsICogMC43MjtcbiAgfVxuICBsaWJyYXJ5RGIgPSBNYXRoLm1heCgxOS4wLCBNYXRoLm1pbig4OC4wLCBOdW1iZXIobGlicmFyeURiLnRvRml4ZWQoMSkpKSk7XG5cbiAgY29uc3QgbGlicmFyeUJhbmREYjogUmVjb3JkPEZyZXFCYW5kLCBudW1iZXI+ID0ge1xuICAgIGxvdzogTWF0aC5tYXgoXG4gICAgICAxOCxcbiAgICAgIE1hdGgubWluKDgyLCAxNiArIDEwICogTWF0aC5sb2cxMCgxICsgbGliQmFuZEVuZXJneS5sb3cgKiAwLjI1KSAtIGJvbnVzZXMuZmxvb3JEYlJlZHVjdGlvbilcbiAgICApLFxuICAgIG1pZDogTWF0aC5tYXgoXG4gICAgICAxOCxcbiAgICAgIE1hdGgubWluKDgyLCAxNiArIDEwICogTWF0aC5sb2cxMCgxICsgbGliQmFuZEVuZXJneS5taWQgKiAwLjI1KSAtIGJvbnVzZXMuZmxvb3JEYlJlZHVjdGlvbilcbiAgICApLFxuICAgIGhpZ2g6IE1hdGgubWF4KFxuICAgICAgMTgsXG4gICAgICBNYXRoLm1pbig4MiwgMTYgKyAxMCAqIE1hdGgubG9nMTAoMSArIGxpYkJhbmRFbmVyZ3kuaGlnaCAqIDAuMjUpIC0gYm9udXNlcy5mbG9vckRiUmVkdWN0aW9uKVxuICAgICksXG4gIH07XG5cbiAgcmV0dXJuIHtcbiAgICBzZWdtZW50cyxcbiAgICBoZWF0bWFwLFxuICAgIGdyaWRVOiB0b3RhbFUsXG4gICAgZ3JpZFY6IHRvdGFsVixcbiAgICBsaWJyYXJ5RGIsXG4gICAgbGlicmFyeUJhbmREYixcbiAgICBzdHVkaW9EYjogTnVtYmVyKHN0dWRpb1BlYWtEYi50b0ZpeGVkKDEpKSxcbiAgICByZXNvbmFuY2VzLFxuICAgIGFjdGl2ZVJlc29uYW5jZUNvdW50OiByZXNvbmFuY2VzLmZpbHRlcigocikgPT4gci5hY3RpdmUpLmxlbmd0aCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhbGN1bGF0ZUJ1ZGdldFNwZW50KHNsb3RzOiBXYWxsU2xvdFN0YXRlW10pOiBudW1iZXIge1xuICBsZXQgc3BlbnQgPSAwO1xuICBmb3IgKGNvbnN0IHMgb2Ygc2xvdHMpIHtcbiAgICBpZiAoIXMubG9ja2VkKSB7XG4gICAgICBzcGVudCArPSBNQVRFUklBTFNbcy5tYXRlcmlhbF0uY29zdDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNwZW50O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgRnJlcUJhbmQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBJc29Db25maWcge1xuICBvcmlnaW5YOiBudW1iZXI7XG4gIG9yaWdpblk6IG51bWJlcjtcbiAgaGFsZlc6IG51bWJlcjtcbiAgaGFsZkg6IG51bWJlcjtcbiAgd2FsbEg6IG51bWJlcjtcbn1cblxuLyoqXG4gKiBQcm9qZWN0cyBsb2dpY2FsIHJvb20gY29vcmRpbmF0ZXMgKHUsIHYsIHopIHRvIDJEIHNjcmVlbiBjb29yZGluYXRlcy5cbiAqIEluY3JlYXNpbmcgdSBtb3ZlcyBTRSAoU3R1ZGlvIC0+IFNoYXJlZCBXYWxsIC0+IExpYnJhcnkpLlxuICogSW5jcmVhc2luZyB2IG1vdmVzIE5FIChGcm9udC1MZWZ0IC0+IEJhY2stUmlnaHQpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gaXNvVG9TY3JlZW4oXG4gIHU6IG51bWJlcixcbiAgdjogbnVtYmVyLFxuICB6OiBudW1iZXIsXG4gIGNmZzogSXNvQ29uZmlnXG4pOiBQaGFzZXIuTWF0aC5WZWN0b3IyIHtcbiAgcmV0dXJuIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKFxuICAgIGNmZy5vcmlnaW5YICsgKHUgKyB2KSAqIGNmZy5oYWxmVyxcbiAgICBjZmcub3JpZ2luWSArICh1IC0gdikgKiBjZmcuaGFsZkggLSB6XG4gICk7XG59XG5cbi8qKlxuICogSW52ZXJzZSBwcm9qZWN0aW9uIGZyb20gMkQgc2NyZWVuIGNvb3JkaW5hdGVzIChhdCB6ID0gMCBmbG9vciBwbGFuZSkgdG8gKHUsIHYpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2NyZWVuVG9Jc28oXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICBjZmc6IElzb0NvbmZpZ1xuKTogeyB1OiBudW1iZXI7IHY6IG51bWJlciB9IHtcbiAgY29uc3QgZHggPSAoeCAtIGNmZy5vcmlnaW5YKSAvIGNmZy5oYWxmVztcbiAgY29uc3QgZHkgPSAoeSAtIGNmZy5vcmlnaW5ZKSAvIGNmZy5oYWxmSDtcbiAgcmV0dXJuIHtcbiAgICB1OiAoZHggKyBkeSkgKiAwLjUsXG4gICAgdjogKGR4IC0gZHkpICogMC41LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmFuZENvbG9ySGV4KGJhbmQ6IEZyZXFCYW5kKTogbnVtYmVyIHtcbiAgc3dpdGNoIChiYW5kKSB7XG4gICAgY2FzZSAnbG93JzpcbiAgICAgIHJldHVybiAweGZmNGZkODsgLy8gRGVlcCBtYWdlbnRhIGJhc3NcbiAgICBjYXNlICdtaWQnOlxuICAgICAgcmV0dXJuIDB4ZmZhYTMzOyAvLyBXYXJtIGFtYmVyIG1pZHNcbiAgICBjYXNlICdoaWdoJzpcbiAgICAgIHJldHVybiAweDM4ZjJmZjsgLy8gRWxlY3RyaWMgY3lhbiBoaWdoc1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYW5kQ29sb3JDc3MoYmFuZDogRnJlcUJhbmQpOiBzdHJpbmcge1xuICBzd2l0Y2ggKGJhbmQpIHtcbiAgICBjYXNlICdsb3cnOlxuICAgICAgcmV0dXJuICcjZmY0ZmQ4JztcbiAgICBjYXNlICdtaWQnOlxuICAgICAgcmV0dXJuICcjZmZhYTMzJztcbiAgICBjYXNlICdoaWdoJzpcbiAgICAgIHJldHVybiAnIzM4ZjJmZic7XG4gIH1cbn1cblxuLyoqXG4gKiBNYXBzIGEgZGVjaWJlbCB2YWx1ZSAoMTguLjg1IGRCKSB0byBhIGNsZWFuIGFjb3VzdGljIGhlYXRtYXAgUkdCIGhleCBjb2xvci5cbiAqIDwgMzAgZEI6IGNvb2wgYmx1ZXByaW50IGN5YW4tYmx1ZVxuICogMzAuLjM1IGRCOiBzYWZlIGVtZXJhbGQgZ3JlZW5cbiAqIDM1Li40OCBkQjogY2F1dGlvbiBnb2xkZW4geWVsbG93XG4gKiA0OC4uNjIgZEI6IGxvdWQgYW1iZXItb3JhbmdlXG4gKiA+IDYyIGRCOiBob3QgY3JpbXNvbi1tYWdlbnRhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkYlRvSGVhdG1hcENvbG9yKGRiOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoZGIgPCAyOCkgcmV0dXJuIDB4MWQ4Y2Y4O1xuICBpZiAoZGIgPCAzNSkgcmV0dXJuIDB4MjJjOTk3O1xuICBpZiAoZGIgPCA0NCkgcmV0dXJuIDB4ZTljNDM4O1xuICBpZiAoZGIgPCA1NikgcmV0dXJuIDB4ZjI3ZDJlO1xuICByZXR1cm4gMHhlNjM5NmI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkYlRvQ3NzQ29sb3IoZGI6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChkYiA8IDI4KSByZXR1cm4gJyM0MmM2ZmYnO1xuICBpZiAoZGIgPCAzNSkgcmV0dXJuICcjMzhlOGE4JztcbiAgaWYgKGRiIDwgNDQpIHJldHVybiAnI2ZmZDI0ZCc7XG4gIGlmIChkYiA8IDU2KSByZXR1cm4gJyNmZjg4MzgnO1xuICByZXR1cm4gJyNmZjRiNzInO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0VGltZShzZWNvbmRzOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHNlY29uZHMpKTtcbiAgY29uc3QgbSA9IE1hdGguZmxvb3IoY2xhbXBlZCAvIDYwKTtcbiAgY29uc3QgcyA9IGNsYW1wZWQgJSA2MDtcbiAgcmV0dXJuIGAke219OiR7cyA8IDEwID8gJzAnIDogJyd9JHtzfWA7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBiYW5kQ29sb3JIZXgsIGlzb1RvU2NyZWVuLCB0eXBlIElzb0NvbmZpZyB9IGZyb20gJy4uL2lzbyc7XG5pbXBvcnQgeyBMRVZFTFMsIE1FVFJPTk9NRV9VUEdSQURFUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEsIHRvdGFsTWV0cm9ub21lcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgRnJlcUJhbmQsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmV2aWV3R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2F2ZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwcmV2aWV3U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhO1xuICAgIGF1ZGlvLmF0dGFjaCh0aGlzLCBzYXZlLm11dGVkKTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdHVkaW9fYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnByZXZpZXdHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YXZlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBsaXZlIHN0dWRpbyBzcHJpdGVzIGluIHRoZSBiYWNrZ3JvdW5kXG4gICAgdGhpcy5wcmV2aWV3U3ByaXRlcyA9IFtcbiAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdkcnVtX2tpdCcpLnNldE9yaWdpbigwLjUsIDAuODUpLFxuICAgICAgdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2FtcF9ndWl0YXInKS5zZXRPcmlnaW4oMC41LCAwLjg1KS5zZXRGbGlwWCh0cnVlKSxcbiAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdsaWJyYXJ5X3NoZWxmJykuc2V0T3JpZ2luKDAuNSwgMC44NSksXG4gICAgICB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXJjaGl0ZWN0Jykuc2V0T3JpZ2luKDAuNSwgMC44OCksXG4gICAgXTtcblxuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLmJ1aWxkTGF5b3V0KCk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgdG8gc3RhcnQgaW1tZWRpYXRlbHlcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRMZXZlbChzYXZlLnVubG9ja2VkTGV2ZWwgfHwgMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5zdGFydExldmVsKHNhdmUudW5sb2NrZWRMZXZlbCB8fCAxKSk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICAgIHRoaXMuYnVpbGRMYXlvdXQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIHdpbmRvdy5nYW1lIHN0YXRlIGhhbmRsZVxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLm1ldHJvbm9tZXMgPSB0b3RhbE1ldHJvbm9tZXMoc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQcmV2aWV3SXNvKCk6IElzb0NvbmZpZyB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MDA7XG4gICAgY29uc3QgaGFsZlcgPSBjb21wYWN0ID8gTWF0aC5taW4oMzQsIHcgKiAwLjA0MikgOiBNYXRoLm1pbig0OCwgdyAqIDAuMDM4KTtcbiAgICBjb25zdCBoYWxmSCA9IGhhbGZXICogMC41O1xuICAgIGNvbnN0IG9yaWdpblggPSB3ICogMC41IC0gNi41ICogaGFsZlc7XG4gICAgY29uc3Qgb3JpZ2luWSA9IGggKiAwLjU2O1xuICAgIHJldHVybiB7IG9yaWdpblgsIG9yaWdpblksIGhhbGZXLCBoYWxmSCwgd2FsbEg6IGhhbGZIICogMi41IH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNTAwO1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YTtcbiAgICBjb25zdCBzdGFycyA9IHRvdGFsTWV0cm9ub21lcyhzYXZlKTtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXIgZml0XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy5iZ0ltYWdlLndpZHRoLCBoIC8gdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gRHJhdyBsaXZlIGlzb21ldHJpYyBzdHVkaW8gcHJldmlldyBmbG9vciAmIHdhbGxzXG4gICAgdGhpcy5kcmF3UHJldmlld1N0dWRpbygpO1xuXG4gICAgLy8gUmVidWlsZCBVSVxuICAgIHRoaXMudWlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgYmx1ZXByaW50IHZpZ25ldHRlIGJlaGluZCB0aXRsZSBmb3IgY3Jpc3AgbGVnaWJpbGl0eVxuICAgIGNvbnN0IHRvcEJhbmQgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAqIDAuNSwgY29tcGFjdCA/IDU0IDogODQsIHcsIGNvbXBhY3QgPyAxMDggOiAxNjgsIDB4MTAxODIwLCAwLjcyKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZCh0b3BCYW5kKTtcblxuICAgIC8vIFRpdGxlXG4gICAgY29uc3QgdGl0bGVTaXplID0gY29tcGFjdCA/IDI2IDogTWF0aC5taW4oNDYsIE1hdGgucm91bmQodyAqIDAuMDM2KSk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAqIDAuNSwgY29tcGFjdCA/IDMyIDogNTIsICdBQ09VU1RJQyBTVFVESU8gQVJDSElURUNUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke3RpdGxlU2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2Y2ZWFkNycsXG4gICAgICAgIHN0cm9rZTogJyMwZDE1MWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViU2l6ZSA9IGNvbXBhY3QgPyAxMyA6IDE2O1xuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3ICogMC41LFxuICAgICAgICBjb21wYWN0ID8gNjIgOiA5NixcbiAgICAgICAgJ1NvdW5kcHJvb2YgdGhlIGRvd250b3duIHJlaGVhcnNhbCBzdHVkaW8gYmVsb3cgMzUgZEIgYmVmb3JlIExpYnJhcnkgUXVpZXQgSG91cnMnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGAke3N1YlNpemV9cHhgLFxuICAgICAgICAgIGNvbG9yOiAnIzdlZTZkYycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBNYXRoLm1heCgzMDAsIHcgLSA2NCkgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW3RpdGxlLCBzdWJ0aXRsZV0pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IE11dGUgdG9nZ2xlICYgTWV0cm9ub21lIGJhZGdlXG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbihcbiAgICAgIHcgLSA1OCxcbiAgICAgIGNvbXBhY3QgPyAyNiA6IDMyLFxuICAgICAgODgsXG4gICAgICAzNixcbiAgICAgIGF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFRCcgOiAnQVVESU8nLFxuICAgICAgMHgxZDJiMzgsXG4gICAgICAweDRmNzg5NCxcbiAgICAgIDEzLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBuZXh0TXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHNhdmUubXV0ZWQgPSBuZXh0TXV0ZWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlRGF0YShzYXZlKTtcbiAgICAgICAgdGhpcy5idWlsZExheW91dCgpO1xuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQobXV0ZUJ0bik7XG5cbiAgICAvLyBHb2xkZW4gTWV0cm9ub21lIGNvdW50ZXIgcGlsbCAodG9wLWxlZnQsIGNsZWFyIG9mIGhvc3QgbWVudSBzYWZlIHpvbmUpXG4gICAgY29uc3QgbWV0cm9YID0gY29tcGFjdCA/IDEyOCA6IDEzODtcbiAgICBjb25zdCBtZXRyb1kgPSBjb21wYWN0ID8gMjYgOiAzMjtcbiAgICBjb25zdCBtZXRyb0JnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUobWV0cm9YLCBtZXRyb1ksIDE2MiwgMzYsIDB4MWIyNjMxLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDlhNDM4KTtcbiAgICBjb25zdCBtZXRyb0ljb24gPSB0aGlzLmFkZC5pbWFnZShtZXRyb1ggLSA2MCwgbWV0cm9ZLCAnZ29sZGVuX21ldHJvbm9tZScpLnNldFNjYWxlKDAuMTEpO1xuICAgIGNvbnN0IG1ldHJvVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtZXRyb1ggKyAxMiwgbWV0cm9ZLCBgJHtzdGFyc30gLyAxMiBNRVRST05PTUVTYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDgyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW21ldHJvQmcsIG1ldHJvSWNvbiwgbWV0cm9UZXh0XSk7XG5cbiAgICAvLyBCb3R0b20gY29udHJvbCBwYW5lbCAoU3RhcnQgQ1RBICsgTGV2ZWwgU2VsZWN0IHN0cmlwICsgR2VhciBVcGdyYWRlIHN1bW1hcnkpXG4gICAgY29uc3QgcGFuZWxIID0gY29tcGFjdCA/IDEzMiA6IDE3ODtcbiAgICBjb25zdCBwYW5lbFkgPSBoIC0gcGFuZWxIICogMC41IC0gKGNvbXBhY3QgPyA4IDogMTYpO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSAyOCwgNzYwKTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAqIDAuNSwgcGFuZWxZLCBwYW5lbFcsIHBhbmVsSCwgMHgxMTFhMjMsIDAuOSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDNiNjA3YSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQocGFuZWwpO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEFcbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbihcbiAgICAgIHcgKiAwLjUsXG4gICAgICBwYW5lbFkgLSAoY29tcGFjdCA/IDMwIDogNDIpLFxuICAgICAgY29tcGFjdCA/IDIzMCA6IDI3MCxcbiAgICAgIGNvbXBhY3QgPyA0NCA6IDUwLFxuICAgICAgJ1NUQVJUIERFU0lHTklORycsXG4gICAgICAweDFmOGE3ZixcbiAgICAgIDB4NmNmMmU0LFxuICAgICAgY29tcGFjdCA/IDE3IDogMjAsXG4gICAgICAoKSA9PiB0aGlzLnN0YXJ0TGV2ZWwoc2F2ZS51bmxvY2tlZExldmVsIHx8IDEpXG4gICAgKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChzdGFydEJ0bik7XG5cbiAgICAvLyBMZXZlbCBzZWxlY3QgYnV0dG9uc1xuICAgIGNvbnN0IGx2bENvdW50ID0gTEVWRUxTLmxlbmd0aDtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1pbihjb21wYWN0ID8gMTQwIDogMTYyLCAocGFuZWxXIC0gNDAgLSBnYXAgKiAobHZsQ291bnQgLSAxKSkgLyBsdmxDb3VudCk7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0MCA6IDQ4O1xuICAgIGNvbnN0IHRvdGFsUm93VyA9IGx2bENvdW50ICogYnRuVyArIChsdmxDb3VudCAtIDEpICogZ2FwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHcgKiAwLjUgLSB0b3RhbFJvd1cgKiAwLjUgKyBidG5XICogMC41O1xuICAgIGNvbnN0IHJvd1kgPSBwYW5lbFkgKyAoY29tcGFjdCA/IDI0IDogMjApO1xuXG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBieCA9IHN0YXJ0WCArIGlkeCAqIChidG5XICsgZ2FwKTtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IHNhdmUubGV2ZWxTdGFyc1tsdmwuaWRdID8/IDA7XG4gICAgICBjb25zdCBzdGFyU3RyID0gJ1x1MjYwNScucmVwZWF0KGVhcm5lZCkgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIGVhcm5lZCk7XG4gICAgICBjb25zdCBsYWJlbCA9IGNvbXBhY3QgPyBgTCR7bHZsLmlkfSAke3N0YXJTdHJ9YCA6IGBMVkwgJHtsdmwuaWR9ICAke3N0YXJTdHJ9YDtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbihcbiAgICAgICAgYngsXG4gICAgICAgIHJvd1ksXG4gICAgICAgIGJ0blcsXG4gICAgICAgIGJ0bkgsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICAweDFkMmIzOCxcbiAgICAgICAgZWFybmVkID4gMCA/IDB4ZTZiNDRhIDogMHg1MjczOGMsXG4gICAgICAgIGNvbXBhY3QgPyAxMiA6IDE0LFxuICAgICAgICAoKSA9PiB0aGlzLnN0YXJ0TGV2ZWwobHZsLmlkKVxuICAgICAgKTtcbiAgICAgIHRoaXMudWlDb250YWluZXIuYWRkKGJ0bik7XG4gICAgfSk7XG5cbiAgICAvLyBVbmxvY2tlZCBnZWFyIHVwZ3JhZGUgdGlja2VyIGF0IGJvdHRvbSBvZiBwYW5lbCAoZGVza3RvcClcbiAgICBpZiAoIWNvbXBhY3QpIHtcbiAgICAgIGNvbnN0IG5leHRVcGcgPSBNRVRST05PTUVfVVBHUkFERVMuZmluZCgodSkgPT4gc3RhcnMgPCB1LnJlcXVpcmVkTWV0cm9ub21lcyk7XG4gICAgICBjb25zdCB1cGdNc2cgPSBuZXh0VXBnXG4gICAgICAgID8gYE5leHQgVXBncmFkZSAoJHtzdGFyc30vJHtuZXh0VXBnLnJlcXVpcmVkTWV0cm9ub21lc30pOiAke25leHRVcGcubmFtZX0gXHUyMDE0ICR7bmV4dFVwZy5kZXNjcmlwdGlvbn1gXG4gICAgICAgIDogJ0FsbCAzIEdvbGRlbiBNZXRyb25vbWUgU3R1ZGlvIFVwZ3JhZGVzIFVubG9ja2VkISc7XG4gICAgICBjb25zdCB1cGdUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodyAqIDAuNSwgcGFuZWxZICsgNjQsIHVwZ01zZywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDhiNDY3JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBhbmVsVyAtIDM2IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMudWlDb250YWluZXIuYWRkKHVwZ1RleHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGlsbEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgaGVpZ2h0OiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICAgIGZvbnRTaXplOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCBmaWxsQ29sb3IsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgYm9yZGVyQ29sb3IpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhIFBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjZjhmMmU4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgYmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgICBiZy5zZXRGaWxsU3R5bGUoUGhhc2VyLkRpc3BsYXkuQ29sb3IuVmFsdWVUb0NvbG9yKGZpbGxDb2xvcikuYnJpZ2h0ZW4oMTYpLmNvbG9yLCAxKTtcbiAgICAgIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGJnLnNldEZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTYpO1xuICAgICAgfSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3NmeF91aScsIDAuNSk7XG4gICAgICAgIG9uQ2xpY2soKTtcbiAgICAgIH0pO1xuXG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ByZXZpZXdTdHVkaW8oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucHJldmlld0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBjZmcgPSB0aGlzLmdldFByZXZpZXdJc28oKTtcbiAgICBjb25zdCBjb2xzID0gNTtcbiAgICBjb25zdCByb3dzID0gNTtcbiAgICBjb25zdCBsaWJDb2xzID0gMztcblxuICAgIC8vIFN0dWRpbyBmbG9vciAod2FybSBjZWRhciB3b29kKVxuICAgIGZvciAobGV0IHUgPSAwOyB1IDwgY29sczsgdSsrKSB7XG4gICAgICBmb3IgKGxldCB2ID0gMDsgdiA8IHJvd3M7IHYrKykge1xuICAgICAgICBjb25zdCBwMCA9IGlzb1RvU2NyZWVuKHUsIHYsIDAsIGNmZyk7XG4gICAgICAgIGNvbnN0IHAxID0gaXNvVG9TY3JlZW4odSArIDEsIHYsIDAsIGNmZyk7XG4gICAgICAgIGNvbnN0IHAyID0gaXNvVG9TY3JlZW4odSArIDEsIHYgKyAxLCAwLCBjZmcpO1xuICAgICAgICBjb25zdCBwMyA9IGlzb1RvU2NyZWVuKHUsIHYgKyAxLCAwLCBjZmcpO1xuICAgICAgICBnLmZpbGxTdHlsZSgodSArIHYpICUgMiA9PT0gMCA/IDB4NGUzOTJhIDogMHg0NjMzMjUsIDAuOTUpO1xuICAgICAgICBnLmZpbGxQb2ludHMoW3AwLCBwMSwgcDIsIHAzXSwgdHJ1ZSk7XG4gICAgICAgIGcubGluZVN0eWxlKDEsIDB4MmExZDE0LCAwLjUpO1xuICAgICAgICBnLnN0cm9rZVBvaW50cyhbcDAsIHAxLCBwMiwgcDNdLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMaWJyYXJ5IGZsb29yIChxdWlldCBzbGF0ZS10ZWFsIGNhcnBldClcbiAgICBmb3IgKGxldCB1ID0gY29sczsgdSA8IGNvbHMgKyBsaWJDb2xzOyB1KyspIHtcbiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgcm93czsgdisrKSB7XG4gICAgICAgIGNvbnN0IHAwID0gaXNvVG9TY3JlZW4odSwgdiwgMCwgY2ZnKTtcbiAgICAgICAgY29uc3QgcDEgPSBpc29Ub1NjcmVlbih1ICsgMSwgdiwgMCwgY2ZnKTtcbiAgICAgICAgY29uc3QgcDIgPSBpc29Ub1NjcmVlbih1ICsgMSwgdiArIDEsIDAsIGNmZyk7XG4gICAgICAgIGNvbnN0IHAzID0gaXNvVG9TY3JlZW4odSwgdiArIDEsIDAsIGNmZyk7XG4gICAgICAgIGcuZmlsbFN0eWxlKCh1ICsgdikgJSAyID09PSAwID8gMHgyMjM4NDcgOiAweDFkMzEzZSwgMC45NSk7XG4gICAgICAgIGcuZmlsbFBvaW50cyhbcDAsIHAxLCBwMiwgcDNdLCB0cnVlKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHgxMTFlMjgsIDAuNTUpO1xuICAgICAgICBnLnN0cm9rZVBvaW50cyhbcDAsIHAxLCBwMiwgcDNdLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCYWNrIHdhbGxzICYgc2hhcmVkIHdhbGwgc2lsaG91ZXR0ZVxuICAgIGNvbnN0IGRyYXdXYWxsID0gKHUxOiBudW1iZXIsIHYxOiBudW1iZXIsIHUyOiBudW1iZXIsIHYyOiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGhNdWwgPSAxKSA9PiB7XG4gICAgICBjb25zdCB3aCA9IGNmZy53YWxsSCAqIGhNdWw7XG4gICAgICBjb25zdCBiMSA9IGlzb1RvU2NyZWVuKHUxLCB2MSwgMCwgY2ZnKTtcbiAgICAgIGNvbnN0IGIyID0gaXNvVG9TY3JlZW4odTIsIHYyLCAwLCBjZmcpO1xuICAgICAgY29uc3QgdDIgPSBpc29Ub1NjcmVlbih1MiwgdjIsIHdoLCBjZmcpO1xuICAgICAgY29uc3QgdDEgPSBpc29Ub1NjcmVlbih1MSwgdjEsIHdoLCBjZmcpO1xuICAgICAgZy5maWxsU3R5bGUoY29sb3IsIDAuOTIpO1xuICAgICAgZy5maWxsUG9pbnRzKFtiMSwgYjIsIHQyLCB0MV0sIHRydWUpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgxMDE4MjAsIDAuOSk7XG4gICAgICBnLnN0cm9rZVBvaW50cyhbYjEsIGIyLCB0MiwgdDFdLCB0cnVlKTtcbiAgICB9O1xuXG4gICAgZHJhd1dhbGwoMCwgMCwgMCwgcm93cywgMHgzYjRkNWMsIDEpO1xuICAgIGRyYXdXYWxsKDAsIHJvd3MsIGNvbHMsIHJvd3MsIDB4NGI1ZjcwLCAxKTtcbiAgICBkcmF3V2FsbChjb2xzLCAwLCBjb2xzLCByb3dzLCAweDJjNzg3NSwgMC43Mik7IC8vIFNoYXJlZCBhY291c3RpYyB3YWxsXG5cbiAgICAvLyBQb3NpdGlvbiBkZWNvcmF0aXZlIHNwcml0ZXNcbiAgICBjb25zdCBzcHJpdGVTY2FsZSA9IGNmZy5oYWxmVyAvIDEyODtcbiAgICBjb25zdCBkcnVtUG9zID0gaXNvVG9TY3JlZW4oMi4yLCAyLjIsIDAsIGNmZyk7XG4gICAgY29uc3QgYW1wUG9zID0gaXNvVG9TY3JlZW4oMi42LCAzLjgsIDAsIGNmZyk7XG4gICAgY29uc3Qgc2hlbGZQb3MgPSBpc29Ub1NjcmVlbig3LjMsIDQuMSwgMCwgY2ZnKTtcbiAgICBjb25zdCBhcmNoUG9zID0gaXNvVG9TY3JlZW4oNi40LCAyLjEsIDAsIGNmZyk7XG5cbiAgICB0aGlzLnByZXZpZXdTcHJpdGVzWzBdLnNldFBvc2l0aW9uKGRydW1Qb3MueCwgZHJ1bVBvcy55KS5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDEuMTUpO1xuICAgIHRoaXMucHJldmlld1Nwcml0ZXNbMV0uc2V0UG9zaXRpb24oYW1wUG9zLngsIGFtcFBvcy55KS5zZXRTY2FsZShzcHJpdGVTY2FsZSAqIDAuOTIpO1xuICAgIHRoaXMucHJldmlld1Nwcml0ZXNbMl0uc2V0UG9zaXRpb24oc2hlbGZQb3MueCwgc2hlbGZQb3MueSkuc2V0U2NhbGUoc3ByaXRlU2NhbGUgKiAxLjEpO1xuICAgIHRoaXMucHJldmlld1Nwcml0ZXNbM10uc2V0UG9zaXRpb24oYXJjaFBvcy54LCBhcmNoUG9zLnkpLnNldFNjYWxlKHNwcml0ZVNjYWxlICogMS4wNSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TGV2ZWwobGV2ZWxJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1N0dWRpb1NjZW5lJywgeyBsZXZlbElkIH0pO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGRlbHRhICogMC4wMDE7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRQcmV2aWV3SXNvKCk7XG4gICAgY29uc3QgZyA9IHRoaXMud2F2ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIEFuaW1hdGVkIHB1bHNpbmcgdHJhbnNsdWNlbnQgc291bmQgcmluZ3MgcmFkaWF0aW5nIGZyb20gdGhlIHN0dWRpb1xuICAgIGNvbnN0IGJhbmRzOiBGcmVxQmFuZFtdID0gWydsb3cnLCAnbWlkJywgJ2hpZ2gnXTtcbiAgICBjb25zdCBjZW50ZXIgPSBpc29Ub1NjcmVlbigyLjQsIDIuNywgMTQsIGNmZyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHBoYXNlID0gKHRoaXMuYW5pbVRpbWUgKiAwLjU1ICsgaSAvIDYpICUgMTtcbiAgICAgIGNvbnN0IHJ4ID0gcGhhc2UgKiBjZmcuaGFsZlcgKiA1LjI7XG4gICAgICBjb25zdCByeSA9IHJ4ICogMC41O1xuICAgICAgY29uc3QgYWxwaGEgPSAoMSAtIHBoYXNlKSAqIDAuNDU7XG4gICAgICBjb25zdCBjb2xvciA9IGJhbmRDb2xvckhleChiYW5kc1tpICUgM10pO1xuICAgICAgZy5saW5lU3R5bGUoMyAtIHBoYXNlICogMS41LCBjb2xvciwgYWxwaGEpO1xuICAgICAgZy5zdHJva2VFbGxpcHNlKGNlbnRlci54LCBjZW50ZXIueSwgcnggKiAyLCByeSAqIDIpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QztBQUFBLE1BQ3BEO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBUjdXQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksV0FBVztBQUFBLEVBQzVDO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsT0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksUUFBUTtBQUNWLGFBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGLENBQUM7QUFHRCxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxNQUNMLFFBQVE7QUFBQSxNQUNSLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFdBQVc7QUFBQSxNQUNYLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFVBQVU7QUFBQSxNQUNWLGtCQUFrQjtBQUFBLE1BQ2xCLFlBQVk7QUFBQSxNQUNaLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDdkI7QUFBQSxJQUNBLElBQUksU0FBdUI7QUFDekIsWUFBTSxTQUFTLEtBQUssTUFBTSxTQUFTLGFBQWE7QUFDaEQsVUFBSSxVQUFVLE9BQU8sTUFBTSxTQUFTLEdBQUc7QUFDckMsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLElBQUksQ0FBQztBQUNuRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQU8sZUFBZSxFQUFFO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBYztBQUNaLFdBQUssS0FBSyxNQUFNO0FBQUEsSUFDbEI7QUFBQSxJQUNBLFNBQWU7QUFDYixXQUFLLEtBQUssS0FBSztBQUFBLElBQ2pCO0FBQUEsRUFDRjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
