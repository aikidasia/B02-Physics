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

  // ../tmp/pf-build-phaser-shim-Jcs4zk/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Jcs4zk/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "kinetic_equilibrium_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    completedLevels: [],
    calipersUnlocked: false,
    muted: false,
    bestScore: 0
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const raw = memoryFallback.get(key);
      return raw ? JSON.parse(raw) : null;
    }
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const obj = raw;
    const unlocked = Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.min(6, Math.floor(obj.unlockedLevel))) : DEFAULT_SAVE.unlockedLevel;
    const completed = Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((n) => typeof n === "number" && Number.isFinite(n)).map((n) => Math.floor(n)) : [];
    const bestScore = Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0;
    return {
      schemaVersion: 1,
      unlockedLevel: unlocked,
      completedLevels: Array.from(new Set(completed)),
      calipersUnlocked: Boolean(obj.calipersUnlocked),
      muted: Boolean(obj.muted),
      bestScore
    };
  }
  var cachedSave = { ...DEFAULT_SAVE, completedLevels: [] };
  function getCachedSave() {
    return cachedSave;
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    try {
      if (storage) {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 1200))
        ]);
        cachedSave = hydrateSave(raw);
        return cachedSave;
      }
    } catch {
    }
    cachedSave = hydrateSave(readLocalFallback(SAVE_KEY));
    return cachedSave;
  }
  async function persistSaveData(next) {
    cachedSave = hydrateSave({ ...cachedSave, ...next });
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, cachedSave);
        return cachedSave;
      } catch {
      }
    }
    writeLocalFallback(SAVE_KEY, cachedSave);
    return cachedSave;
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) {
      return () => {
      };
    }
    return storage.onAutoSave(
      () => ({
        [SAVE_KEY]: hydrateSave(getSnapshot())
      }),
      { intervalMs: 1e4 }
    );
  }

  // src/audio/SoundManager.ts
  var SoundManager = class {
    ctx = null;
    bgmEl = null;
    unlocked = false;
    muted = false;
    lastRollAt = 0;
    setMuted(muted, persist = true) {
      this.muted = muted;
      if (this.bgmEl) {
        this.bgmEl.muted = muted;
        if (!muted && this.unlocked && this.bgmEl.paused) {
          this.bgmEl.play().catch(() => {
          });
        }
      }
      if (persist) {
        void persistSaveData({ muted });
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted, true);
      return this.muted;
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
      if (!this.bgmEl) {
        this.bgmEl = new Audio("assets/audio/gallery_ambient.mp3");
        this.bgmEl.loop = true;
        this.bgmEl.volume = 0.28;
        this.bgmEl.muted = this.muted;
      }
      this.unlocked = true;
      if (!this.muted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
    ensureContext() {
      if (this.muted || !this.unlocked) return null;
      if (!this.ctx) return null;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    // Subtle brass clink when placing a counterweight
    playPlaceWeight(mass) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const baseFreq = mass === 1 ? 880 : mass === 2 ? 740 : mass === 3 ? 622 : 523;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc1.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, now + 0.16);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(baseFreq * 2.41, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.22);
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.24);
      osc2.stop(now + 0.24);
    }
    // Soft lift / unhook sound
    playRemoveWeight() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.1);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    // Glassy Scandinavian wind-chime harmonic when a pivot settles into equilibrium
    playEquilibriumChime(tierIndex = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const scale = [1046.5, 1174.66, 1318.51, 1479.98, 1567.98, 1975.53];
      const root = scale[tierIndex % scale.length];
      const overtones = [1, 2, 2.756];
      overtones.forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(root * mult, now + i * 0.025);
        const peak = i === 0 ? 0.085 : i === 1 ? 0.035 : 0.018;
        gain.gain.setValueAtTime(1e-4, now + i * 0.025);
        gain.gain.linearRampToValueAtTime(peak, now + i * 0.025 + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + 1.35 - i * 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.025);
        osc.stop(now + 1.45);
      });
    }
    // Celebratory glassy arpeggio when all pivots achieve rotational equilibrium
    playLevelClear() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 987.77, 1318.51];
      notes.forEach((freq, idx) => {
        const t = now + idx * 0.085;
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        osc2.type = "triangle";
        osc2.frequency.setValueAtTime(freq * 2, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.085, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 1.4);
        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc2.start(t);
        osc.stop(t + 1.45);
        osc2.stop(t + 1.45);
      });
    }
    // Soft airy whoosh when a wind gust begins
    playWindGust() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const dur = 1.6;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.6;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.linearRampToValueAtTime(580, now + dur * 0.45);
      filter.frequency.linearRampToValueAtTime(240, now + dur);
      filter.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.075, now + dur * 0.35);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + dur);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + dur + 0.05);
    }
    // Crisp precision caliper click
    playCaliperClick() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1600, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.035);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.045, now + 4e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.045);
    }
    // Gentle wooden caster click when rolling the ladder
    playLadderRoll() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const nowMs = performance.now();
      if (nowMs - this.lastRollAt < 160) return;
      this.lastRollAt = nowMs;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(175, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.05);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.025, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    // Soft low warning thud on topple
    playTopple() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(85, now + 0.35);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#F4F0E8");
      const loadingText = this.add.text(width / 2, height / 2, "Preparing the Gallery...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#3B3630"
      }).setOrigin(0.5);
      this.load.on("complete", () => {
        loadingText.destroy();
      });
      this.load.image("gallery_bg", "assets/backgrounds/gallery_bg.png");
      this.load.image("harbor_bg", "assets/backgrounds/harbor_bg.png");
      this.load.image("artist_ladder", "assets/sprites/artist_ladder.png");
      this.load.image("weight_1kg", "assets/sprites/weight_1kg.png");
      this.load.image("weight_2kg", "assets/sprites/weight_2kg.png");
      this.load.image("weight_3kg", "assets/sprites/weight_3kg.png");
      this.load.image("weight_5kg", "assets/sprites/weight_5kg.png");
    }
    create() {
      const fontsPromise = typeof document !== "undefined" && document.fonts?.ready ? document.fonts.ready.catch(() => void 0) : Promise.resolve();
      Promise.all([loadSaveData(), fontsPromise]).then(([save]) => {
        soundManager.setMuted(save.muted, false);
        if (this.scene && this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels/levelData.ts
  var SANDBOX_LEVEL = {
    id: "sandbox",
    index: 0,
    title: "Warmup Studio",
    subtitle: "Calm two-tier practice stand \u2014 experiment freely with torque",
    hint: "Hang weights at different distances (r). Notice how \u03C4 = r \xD7 F balances each brass rod!",
    theme: "gallery",
    mode: "sandbox",
    calipersIncluded: true,
    wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
    trayWeights: [1, 2, 3, 5],
    beams: [
      {
        id: "main",
        label: "Upper Rod",
        parentBeamId: null,
        parentSlot: null,
        cableLength: 92,
        leftUnits: -4,
        rightUnits: 4,
        fixedWeights: [{ slot: 3, mass: 2 }]
        // +60 N·m
      },
      {
        id: "sub_left",
        label: "Lower Tier",
        parentBeamId: "main",
        parentSlot: -2,
        cableLength: 106,
        leftUnits: -3,
        rightUnits: 3,
        fixedWeights: [{ slot: -2, mass: 1 }]
        // -20 N·m
      }
    ]
  };
  var WORKSHOP_LEVELS = [
    {
      id: "level_1",
      index: 1,
      title: "01 \xB7 Gallery Cantilever",
      subtitle: "Balance a single brass rod in rotational equilibrium",
      hint: "Torque \u03C4 = r \xD7 F. A 3 kg exhibit at +2 m (+60 N\xB7m) balances with 2 kg at \u22123 m (\u221260 N\xB7m).",
      theme: "gallery",
      mode: "workshop",
      wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
      trayWeights: [2, 1, 3],
      beams: [
        {
          id: "main",
          label: "Gallery Rod",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 120,
          leftUnits: -4,
          rightUnits: 4,
          fixedWeights: [{ slot: 2, mass: 3 }]
          // +60 N·m
        }
      ]
    },
    {
      id: "level_2",
      index: 2,
      title: "02 \xB7 Dual-Tier Mobile",
      subtitle: "Balance the lower tier first \u2014 its total mass pulls on the upper rod!",
      hint: "Lower tier needs +60 N\xB7m (3 kg at +2 m). Its 5 kg total pulls \u2212100 N\xB7m on the upper rod!",
      theme: "gallery",
      mode: "workshop",
      wind: { enabled: false, intervalSec: 99, durationSec: 0, strength: 0 },
      trayWeights: [3, 2, 1, 1],
      beams: [
        {
          id: "main",
          label: "Upper Rod",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 92,
          leftUnits: -4,
          rightUnits: 4,
          fixedWeights: [{ slot: 4, mass: 3 }]
          // +120 N·m
        },
        {
          id: "sub_left",
          label: "Lower Tier",
          parentBeamId: "main",
          parentSlot: -2,
          cableLength: 106,
          leftUnits: -3,
          rightUnits: 3,
          fixedWeights: [{ slot: -3, mass: 2 }]
          // -60 N·m
        }
      ]
    },
    {
      id: "level_3",
      index: 3,
      title: "03 \xB7 Atrium Breeze",
      subtitle: "Periodic gallery drafts sway the mobile \u2014 balance swiftly!",
      hint: "Balance the right tier first (3 kg at \u22121 m), then counter its 4 kg pull at +3 m (+120 N\xB7m).",
      theme: "gallery",
      mode: "workshop",
      wind: { enabled: true, intervalSec: 8.5, durationSec: 3, strength: 22 },
      trayWeights: [3, 3, 2, 1],
      beams: [
        {
          id: "main",
          label: "Main Rod",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 90,
          leftUnits: -4,
          rightUnits: 4,
          fixedWeights: []
        },
        {
          id: "sub_right",
          label: "Right Tier",
          parentBeamId: "main",
          parentSlot: 3,
          cableLength: 108,
          leftUnits: -3,
          rightUnits: 3,
          fixedWeights: [{ slot: 3, mass: 1 }]
          // +30 N·m
        }
      ]
    },
    {
      id: "level_4",
      index: 4,
      title: "04 \xB7 Nordic Harbor Crane",
      subtitle: "Counterbalance an asymmetric waterfront crane jib against coastal gusts",
      hint: "Cargo torque is +120 N\xB7m (2 kg at +5 m & 1 kg at +2 m). Place heavy counterweights on the short left jib!",
      theme: "harbor",
      mode: "workshop",
      wind: { enabled: true, intervalSec: 8, durationSec: 3.2, strength: 26 },
      trayWeights: [5, 3, 2, 1, 1],
      beams: [
        {
          id: "main",
          label: "Crane Jib",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 120,
          leftUnits: -3,
          rightUnits: 5,
          isCrane: true,
          fixedWeights: [
            { slot: 5, mass: 2 },
            // +100 N·m
            { slot: 2, mass: 1 }
            // +20 N·m
          ]
        }
      ]
    },
    {
      id: "level_5",
      index: 5,
      title: "05 \xB7 Three-Tier Sculpture",
      subtitle: "Simultaneous rotational equilibrium across three coupled brass pivots",
      hint: "Balance both sub-tiers (4 kg left at \u22123 m = \u2212120; 5 kg right at +2 m = +100), then add +20 N\xB7m!",
      theme: "gallery",
      mode: "workshop",
      wind: { enabled: true, intervalSec: 9, durationSec: 3, strength: 24 },
      trayWeights: [2, 2, 1, 2, 3],
      beams: [
        {
          id: "main",
          label: "Crown Rod",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 82,
          leftUnits: -4,
          rightUnits: 4,
          fixedWeights: []
        },
        {
          id: "sub_left",
          label: "West Tier",
          parentBeamId: "main",
          parentSlot: -3,
          cableLength: 108,
          leftUnits: -3,
          rightUnits: 3,
          fixedWeights: [{ slot: -2, mass: 2 }]
          // -40 N·m -> balance with 2kg @ +2m (total 4kg)
        },
        {
          id: "sub_right",
          label: "East Tier",
          parentBeamId: "main",
          parentSlot: 2,
          cableLength: 118,
          leftUnits: -3,
          rightUnits: 3,
          fixedWeights: [{ slot: 2, mass: 3 }]
          // +60 N·m -> balance with 2kg @ -3m (total 5kg)
        }
      ]
    },
    {
      id: "level_6",
      index: 6,
      title: "06 \xB7 Fjord Spreader Crane",
      subtitle: "Stabilize a harbor crane boom and suspended spreader bar in fjord gusts",
      hint: "Balance the spreader bar (2 kg at \u22122 m \u2192 4 kg total at +4 m = +160 N\xB7m), then counter with \u2212160 N\xB7m!",
      theme: "harbor",
      mode: "workshop",
      wind: { enabled: true, intervalSec: 7.5, durationSec: 3.2, strength: 28 },
      trayWeights: [5, 2, 2, 1, 3],
      beams: [
        {
          id: "main",
          label: "Harbor Boom",
          parentBeamId: null,
          parentSlot: null,
          cableLength: 108,
          leftUnits: -3,
          rightUnits: 5,
          isCrane: true,
          fixedWeights: []
        },
        {
          id: "spreader",
          label: "Spreader Bar",
          parentBeamId: "main",
          parentSlot: 4,
          cableLength: 112,
          leftUnits: -2,
          rightUnits: 2,
          fixedWeights: [{ slot: 2, mass: 2 }]
          // +40 N·m -> balance 2kg @ -2m (4kg total -> +160 N·m)
        }
      ]
    }
  ];
  function getLevelConfig(mode, levelIndex) {
    if (mode === "sandbox") return SANDBOX_LEVEL;
    const idx = Math.max(1, Math.min(WORKSHOP_LEVELS.length, levelIndex)) - 1;
    return WORKSHOP_LEVELS[idx];
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    mobileGfx;
    decorWeights = [];
    artistSprite;
    uiContainer;
    muteBtnText;
    elapsed = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
      this.decorWeights = [];
    }
    create() {
      this.cameras.main.setBackgroundColor("#F4F0E8");
      if (window.game) {
        window.game.state.screen = "title";
      }
      this.bg = this.add.image(0, 0, "gallery_bg").setOrigin(0.5);
      this.mobileGfx = this.add.graphics();
      const wA = this.add.image(0, 0, "weight_3kg").setOrigin(0.5, 0.08);
      const wB = this.add.image(0, 0, "weight_2kg").setOrigin(0.5, 0.08);
      const wC = this.add.image(0, 0, "weight_1kg").setOrigin(0.5, 0.08);
      const wD = this.add.image(0, 0, "weight_5kg").setOrigin(0.5, 0.08);
      this.decorWeights = [
        { sprite: wA, tier: 0, offset: 1 },
        { sprite: wB, tier: 1, offset: -1 },
        { sprite: wC, tier: 1, offset: 1 },
        { sprite: wD, tier: 0, offset: -0.45 }
      ];
      this.artistSprite = this.add.image(0, 0, "artist_ladder").setOrigin(0.5, 0.99);
      this.uiContainer = this.add.container(0, 0);
      this.buildUI();
      this.layout();
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.launchMode("workshop", 1));
      this.input.keyboard?.on("keydown-SPACE", () => this.launchMode("workshop", 1));
    }
    handleResize() {
      if (!this.scene || !this.scene.isActive("TitleScene")) return;
      this.uiContainer.removeAll(true);
      this.buildUI();
      this.layout();
    }
    buildUI() {
      const { width, height } = this.scale;
      const isCompact = height < 500 || width < 760;
      const cx = width / 2;
      const save = getCachedSave();
      const cardW = Math.min(width - 40, isCompact ? 540 : 620);
      const cardH = isCompact ? 266 : 344;
      const cardY = isCompact ? height * 0.56 : height * 0.58;
      const plate = this.add.graphics();
      plate.fillStyle(16447473, 0.91);
      plate.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
      plate.lineStyle(2, 13214812, 0.85);
      plate.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
      plate.lineStyle(1, 14208440, 0.7);
      plate.strokeRoundedRect(cx - cardW / 2 + 7, cardY - cardH / 2 + 7, cardW - 14, cardH - 14, 11);
      this.uiContainer.add(plate);
      const kicker = this.add.text(cx, cardY - cardH / 2 + (isCompact ? 26 : 36), "SEESAW TORQUE WORKSHOP  \xB7  \u03C4 = rF sin \u03B8", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: isCompact ? "11px" : "13px",
        color: "#8C6D32",
        letterSpacing: 1.5
      }).setOrigin(0.5);
      this.uiContainer.add(kicker);
      const title = this.add.text(cx, cardY - cardH / 2 + (isCompact ? 62 : 84), "KINETIC EQUILIBRIUM", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: isCompact ? "32px" : "46px",
        color: "#23201C"
      }).setOrigin(0.5);
      this.uiContainer.add(title);
      const subtitle = this.add.text(
        cx,
        cardY - cardH / 2 + (isCompact ? 98 : 128),
        "Hang brass art mobiles & harbor cranes in rotational equilibrium.",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: isCompact ? "14px" : "16px",
          color: "#5C5449",
          align: "center",
          wordWrap: { width: cardW - 56 }
        }
      ).setOrigin(0.5);
      this.uiContainer.add(subtitle);
      const btnY = cardY + (isCompact ? 12 : 20);
      const btnW = isCompact ? 215 : 244;
      const btnH = isCompact ? 48 : 54;
      const gap = 18;
      this.createButton(
        cx - btnW / 2 - gap / 2,
        btnY,
        btnW,
        btnH,
        "WORKSHOP LEVELS",
        3100026,
        3891350,
        "#FAF7F1",
        () => this.launchMode("workshop", Math.min(save.unlockedLevel, WORKSHOP_LEVELS.length))
      );
      this.createButton(
        cx + btnW / 2 + gap / 2,
        btnY,
        btnW,
        btnH,
        "WARMUP SANDBOX",
        13135185,
        14253408,
        "#FAF7F1",
        () => this.launchMode("sandbox", 0)
      );
      const rowY = btnY + (isCompact ? 56 : 74);
      const rowLabel = this.add.text(cx, rowY - (isCompact ? 20 : 24), "DIRECT STAGE SELECT", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "11px",
        color: "#7A7062"
      }).setOrigin(0.5);
      this.uiContainer.add(rowLabel);
      const pillW = isCompact ? 52 : 62;
      const pillH = isCompact ? 32 : 36;
      const pillGap = isCompact ? 8 : 12;
      const totalW = WORKSHOP_LEVELS.length * pillW + (WORKSHOP_LEVELS.length - 1) * pillGap;
      const startX = cx - totalW / 2 + pillW / 2;
      WORKSHOP_LEVELS.forEach((lvl, idx) => {
        const px = startX + idx * (pillW + pillGap);
        const completed = save.completedLevels.includes(lvl.index);
        const fill = completed ? 4615002 : lvl.theme === "harbor" ? 15068402 : 15722714;
        const border = completed ? 3560518 : 13214812;
        const textCol = completed ? "#FAF7F1" : "#322D27";
        const label = completed ? `0${lvl.index} \u2713` : `0${lvl.index}`;
        this.createPill(
          px,
          rowY + 6,
          pillW,
          pillH,
          label,
          fill,
          border,
          textCol,
          () => this.launchMode("workshop", lvl.index)
        );
      });
      const muteX = width - 22;
      const muteY = 22;
      const muteBg = this.add.graphics();
      const drawMute = (hover) => {
        muteBg.clear();
        muteBg.fillStyle(hover ? 15722714 : 16447473, 0.92);
        muteBg.fillRoundedRect(muteX - 96, muteY, 96, 38, 10);
        muteBg.lineStyle(1.5, 13214812, 0.9);
        muteBg.strokeRoundedRect(muteX - 96, muteY, 96, 38, 10);
      };
      drawMute(false);
      this.uiContainer.add(muteBg);
      this.muteBtnText = this.add.text(muteX - 48, muteY + 19, soundManager.isMuted() ? "AUDIO OFF" : "AUDIO ON", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "12px",
        color: "#3B3630"
      }).setOrigin(0.5);
      this.uiContainer.add(this.muteBtnText);
      const muteZone = this.add.zone(muteX - 48, muteY + 19, 96, 44).setInteractive({ useHandCursor: true });
      muteZone.on("pointerover", () => drawMute(true));
      muteZone.on("pointerout", () => drawMute(false));
      muteZone.on("pointerdown", () => {
        soundManager.unlock();
        const muted = soundManager.toggleMute();
        this.muteBtnText.setText(muted ? "AUDIO OFF" : "AUDIO ON");
      });
      this.uiContainer.add(muteZone);
    }
    createButton(x, y, w, h, label, color, hoverColor, textColor, onClick) {
      const g = this.add.graphics();
      const draw = (fill, pressed = false) => {
        g.clear();
        const dy = pressed ? 2 : 0;
        g.fillStyle(2301980, 0.14);
        g.fillRoundedRect(x - w / 2, y - h / 2 + 4, w, h, 10);
        g.fillStyle(fill, 1);
        g.fillRoundedRect(x - w / 2, y - h / 2 + dy, w, h, 10);
        g.lineStyle(1.5, 15389851, 0.65);
        g.strokeRoundedRect(x - w / 2 + 1, y - h / 2 + 1 + dy, w - 2, h - 2, 9);
      };
      draw(color);
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "14px",
        color: textColor
      }).setOrigin(0.5);
      const zone = this.add.zone(x, y, w, Math.max(h, 44)).setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => draw(hoverColor));
      zone.on("pointerout", () => draw(color));
      zone.on("pointerdown", () => {
        draw(hoverColor, true);
        soundManager.unlock();
        soundManager.playCaliperClick();
        onClick();
      });
      this.uiContainer.add([g, txt, zone]);
    }
    createPill(x, y, w, h, label, fill, border, textColor, onClick) {
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 13214812 : fill, 1);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
        g.lineStyle(1.5, border, 0.9);
        g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      };
      draw(false);
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "12px",
        color: textColor
      }).setOrigin(0.5);
      const zone = this.add.zone(x, y, Math.max(w, 44), Math.max(h, 44)).setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => draw(true));
      zone.on("pointerout", () => draw(false));
      zone.on("pointerdown", () => {
        soundManager.unlock();
        soundManager.playCaliperClick();
        onClick();
      });
      this.uiContainer.add([g, txt, zone]);
    }
    launchMode(mode, levelIndex = 1) {
      if (this.starting) return;
      this.starting = true;
      soundManager.unlock();
      this.scene.start("WorkshopScene", { mode, levelIndex });
    }
    layout() {
      const { width, height } = this.scale;
      const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
      this.bg.setPosition(width / 2, height / 2).setScale(bgScale);
      const floorY = height * 0.92;
      const artistH = Math.min(height * 0.42, 260);
      const artistScale = artistH / 512;
      this.artistSprite.setScale(artistScale).setPosition(Math.max(84, width * 0.13), floorY);
      const wScale = Math.min(width / 1280, height / 720) * 0.22;
      this.decorWeights.forEach((d) => d.sprite.setScale(Math.max(0.14, wScale)));
    }
    update(_time, delta) {
      this.elapsed += Math.min(delta, 50) / 1e3;
      this.drawAmbientMobile();
    }
    drawAmbientMobile() {
      const { width, height } = this.scale;
      const g = this.mobileGfx;
      g.clear();
      const cx = width * 0.5;
      const topY = 0;
      const pivotY = height * 0.11;
      const armHalf = Math.min(width * 0.24, 240);
      const angle0 = Math.sin(this.elapsed * 0.85) * 0.075;
      g.lineStyle(2, 9136942, 0.75);
      g.lineBetween(cx, topY, cx, pivotY);
      const lx = cx - Math.cos(angle0) * armHalf;
      const ly = pivotY - Math.sin(angle0) * armHalf;
      const rx = cx + Math.cos(angle0) * armHalf;
      const ry = pivotY + Math.sin(angle0) * armHalf;
      g.lineStyle(6, 9136942, 0.85);
      g.lineBetween(lx, ly + 1.5, rx, ry + 1.5);
      g.lineStyle(4, 13214812, 1);
      g.lineBetween(lx, ly, rx, ry);
      g.fillStyle(15389851, 0.4);
      g.fillCircle(cx, pivotY, 13);
      g.fillStyle(13214812, 1);
      g.fillCircle(cx, pivotY, 6);
      const subLen = height * 0.095;
      const subX = lx;
      const subY = ly + subLen;
      const subHalf = armHalf * 0.48;
      const angle1 = Math.sin(this.elapsed * 1.15 + 1.2) * 0.11;
      g.lineStyle(1.5, 9136942, 0.7);
      g.lineBetween(lx, ly, subX, subY);
      const slx = subX - Math.cos(angle1) * subHalf;
      const sly = subY - Math.sin(angle1) * subHalf;
      const srx = subX + Math.cos(angle1) * subHalf;
      const sry = subY + Math.sin(angle1) * subHalf;
      g.lineStyle(4, 13214812, 1);
      g.lineBetween(slx, sly, srx, sry);
      g.fillStyle(13214812, 1);
      g.fillCircle(subX, subY, 5);
      const [wRight, wSubL, wSubR, wMid] = this.decorWeights;
      const hangDrop = 26;
      if (wRight) {
        g.lineStyle(1.5, 9136942, 0.65);
        g.lineBetween(rx, ry, rx, ry + hangDrop);
        wRight.sprite.setPosition(rx, ry + hangDrop).setRotation(Math.sin(this.elapsed * 1.3) * 0.05);
      }
      if (wMid) {
        const mx = cx - Math.cos(angle0) * (armHalf * 0.42);
        const my = pivotY - Math.sin(angle0) * (armHalf * 0.42);
        g.lineStyle(1.5, 9136942, 0.65);
        g.lineBetween(mx, my, mx, my + hangDrop);
        wMid.sprite.setPosition(mx, my + hangDrop).setRotation(Math.sin(this.elapsed * 1.1 + 0.5) * 0.04);
      }
      if (wSubL) {
        g.lineStyle(1.5, 9136942, 0.65);
        g.lineBetween(slx, sly, slx, sly + hangDrop * 0.8);
        wSubL.sprite.setPosition(slx, sly + hangDrop * 0.8).setRotation(Math.sin(this.elapsed * 1.5) * 0.06);
      }
      if (wSubR) {
        g.lineStyle(1.5, 9136942, 0.65);
        g.lineBetween(srx, sry, srx, sry + hangDrop * 0.8);
        wSubR.sprite.setPosition(srx, sry + hangDrop * 0.8).setRotation(Math.sin(this.elapsed * 1.4 + 1) * 0.06);
      }
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/types.ts
  var WEIGHT_SPECS = {
    1: {
      mass: 1,
      textureKey: "weight_1kg",
      label: "1 kg",
      colorHex: "#C9963B",
      colorInt: 13211195,
      displayHeight: 42
    },
    2: {
      mass: 2,
      textureKey: "weight_2kg",
      label: "2 kg",
      colorHex: "#C86D51",
      colorInt: 13135185,
      displayHeight: 48
    },
    3: {
      mass: 3,
      textureKey: "weight_3kg",
      label: "3 kg",
      colorHex: "#2F4D7A",
      colorInt: 3100026,
      displayHeight: 56
    },
    5: {
      mass: 5,
      textureKey: "weight_5kg",
      label: "5 kg",
      colorHex: "#466B5A",
      colorInt: 4615002,
      displayHeight: 58
    }
  };

  // src/physics/mobilePhysics.ts
  var GRAVITY = 10;
  var CRITICAL_ANGLE_RAD = 0.56;
  var EQUILIBRIUM_TORQUE_EPS = 0.5;
  var EQUILIBRIUM_ANGLE_EPS = 0.065;
  var EQUILIBRIUM_VEL_EPS = 0.09;
  var HOLD_TO_CLEAR_SEC = 1.6;
  var MobileSimulation = class {
    level;
    beams = [];
    weights = [];
    availableTray = [];
    windTimer = 0;
    windActive = false;
    windIntensity = 0;
    // 0..1 smooth envelope
    windDirection = 1;
    windCountdown = 0;
    allBalancedHold = 0;
    cleared = false;
    toppled = false;
    toppleStress = 0;
    // 0..1
    elapsedSec = 0;
    weightCounter = 1;
    events;
    constructor(level, events = {}) {
      this.level = level;
      this.events = events;
      this.reset(level);
    }
    reset(level) {
      this.level = level;
      this.beams = level.beams.map((cfg) => ({
        config: cfg,
        angle: 0,
        angularVelocity: 0,
        netTorqueNm: 0,
        windTorqueNm: 0,
        subtreeMassKg: 0,
        balanced: false,
        settledTime: 0,
        wasBalanced: false,
        pivotX: 0,
        pivotY: 0,
        anchorX: 0,
        anchorY: 0,
        unitPx: 54,
        maxTensionRatio: 0
      }));
      this.weights = [];
      this.weightCounter = 1;
      for (const cfg of level.beams) {
        for (const fw of cfg.fixedWeights) {
          this.weights.push({
            id: `fixed_${this.weightCounter++}`,
            beamId: cfg.id,
            slot: fw.slot,
            mass: fw.mass,
            locked: true,
            swingAngle: 0,
            swingVel: 0
          });
        }
      }
      this.availableTray = [...level.trayWeights];
      this.windTimer = level.wind.enabled ? level.wind.intervalSec * 0.55 : 0;
      this.windActive = false;
      this.windIntensity = 0;
      this.windDirection = 1;
      this.windCountdown = level.wind.enabled ? level.wind.intervalSec * 0.45 : 0;
      this.allBalancedHold = 0;
      this.cleared = false;
      this.toppled = false;
      this.toppleStress = 0;
      this.elapsedSec = 0;
      this.computeHierarchyMetrics();
      for (const b of this.beams) {
        if (Math.abs(b.netTorqueNm) > EQUILIBRIUM_TORQUE_EPS) {
          b.angle = Phaser.Math.Clamp(b.netTorqueNm * 22e-4, -0.26, 0.26);
        }
      }
    }
    getBeam(beamId) {
      return this.beams.find((b) => b.config.id === beamId);
    }
    getWeightsOnBeam(beamId) {
      return this.weights.filter((w) => w.beamId === beamId);
    }
    isSlotOccupied(beamId, slot, excludeWeightId) {
      if (slot === 0) return true;
      const hasChild = this.beams.some(
        (b) => b.config.parentBeamId === beamId && b.config.parentSlot === slot
      );
      if (hasChild) return true;
      return this.weights.some(
        (w) => w.beamId === beamId && w.slot === slot && w.id !== excludeWeightId
      );
    }
    placeWeightFromTray(beamId, slot, mass) {
      const beam = this.getBeam(beamId);
      if (!beam) return null;
      if (slot < beam.config.leftUnits || slot > beam.config.rightUnits || slot === 0) return null;
      if (this.isSlotOccupied(beamId, slot)) return null;
      if (this.level.mode === "workshop") {
        const idx = this.availableTray.indexOf(mass);
        if (idx === -1) return null;
        this.availableTray.splice(idx, 1);
      }
      const w = {
        id: `w_${this.weightCounter++}`,
        beamId,
        slot,
        mass,
        locked: false,
        swingAngle: 0,
        swingVel: (Math.random() - 0.5) * 0.8
      };
      this.weights.push(w);
      beam.angularVelocity += Math.sign(slot) * mass * 0.04;
      this.computeHierarchyMetrics();
      return w;
    }
    moveWeight(weightId, targetBeamId, targetSlot) {
      const w = this.weights.find((item) => item.id === weightId);
      if (!w || w.locked) return false;
      const beam = this.getBeam(targetBeamId);
      if (!beam) return false;
      if (targetSlot < beam.config.leftUnits || targetSlot > beam.config.rightUnits || targetSlot === 0) {
        return false;
      }
      if (this.isSlotOccupied(targetBeamId, targetSlot, weightId)) return false;
      w.beamId = targetBeamId;
      w.slot = targetSlot;
      w.swingVel += (Math.random() - 0.5) * 0.7;
      beam.angularVelocity += Math.sign(targetSlot) * w.mass * 0.035;
      this.computeHierarchyMetrics();
      return true;
    }
    removeWeightToTray(weightId) {
      const idx = this.weights.findIndex((item) => item.id === weightId);
      if (idx === -1) return null;
      const w = this.weights[idx];
      if (w.locked) return null;
      this.weights.splice(idx, 1);
      if (this.level.mode === "workshop") {
        this.availableTray.push(w.mass);
        this.availableTray.sort((a, b) => a - b);
      }
      this.computeHierarchyMetrics();
      return w.mass;
    }
    computeHierarchyMetrics() {
      const massMap = /* @__PURE__ */ new Map();
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const b = this.beams[i];
        let totalMass = 0;
        let netTorque = 0;
        let maxWeightTorque = 0;
        for (const w of this.weights) {
          if (w.beamId === b.config.id) {
            totalMass += w.mass;
            const t = w.slot * w.mass * GRAVITY;
            netTorque += t;
            maxWeightTorque = Math.max(maxWeightTorque, Math.abs(t));
          }
        }
        for (const child of this.beams) {
          if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
            const childMass = massMap.get(child.config.id) ?? 0;
            totalMass += childMass;
            const t = child.config.parentSlot * childMass * GRAVITY;
            netTorque += t;
            maxWeightTorque = Math.max(maxWeightTorque, Math.abs(t));
          }
        }
        massMap.set(b.config.id, totalMass);
        b.subtreeMassKg = totalMass;
        b.netTorqueNm = netTorque;
        const tensionNorm = Math.min(1, Math.abs(netTorque) / 90);
        b.maxTensionRatio = tensionNorm;
      }
    }
    step(dt) {
      if (dt <= 0) return;
      const clampedDt = Math.min(dt, 0.05);
      this.elapsedSec += clampedDt;
      if (this.level.wind.enabled && !this.cleared && !this.toppled) {
        this.windTimer += clampedDt;
        const cycle = this.level.wind.intervalSec;
        const dur = this.level.wind.durationSec;
        const phase = this.windTimer % cycle;
        const inGust = phase >= cycle - dur;
        if (inGust && !this.windActive) {
          this.windActive = true;
          this.windDirection = Math.sin(this.windTimer * 1.7) >= 0 ? 1 : -1;
          this.events.onWindGustStart?.(this.windDirection);
        } else if (!inGust && this.windActive) {
          this.windActive = false;
        }
        if (inGust) {
          const u = (phase - (cycle - dur)) / Math.max(0.1, dur);
          this.windIntensity = Math.sin(u * Math.PI);
          this.windCountdown = 0;
        } else {
          this.windIntensity = Math.max(0, this.windIntensity - clampedDt * 2.5);
          this.windCountdown = Math.max(0, cycle - dur - phase);
        }
      } else {
        this.windActive = false;
        this.windIntensity = 0;
        this.windCountdown = 0;
      }
      this.computeHierarchyMetrics();
      let balancedCount = 0;
      let maxAngleRatio = 0;
      let worstBeamId = "";
      for (const b of this.beams) {
        let inertia = 26;
        for (const w of this.weights) {
          if (w.beamId === b.config.id) {
            inertia += w.mass * w.slot * w.slot * 2.2;
          }
        }
        for (const child of this.beams) {
          if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
            inertia += child.subtreeMassKg * child.config.parentSlot * child.config.parentSlot * 2.2;
          }
        }
        const imbalanceFactor = Math.abs(b.netTorqueNm) < EQUILIBRIUM_TORQUE_EPS ? 0.25 : 1;
        const windTorque = this.windIntensity * this.level.wind.strength * this.windDirection * imbalanceFactor;
        b.windTorqueNm = windTorque;
        const gravityTorque = b.netTorqueNm * Math.cos(b.angle);
        const restoringStiffness = 135 + b.subtreeMassKg * 14;
        const restoringTorque = -restoringStiffness * Math.sin(b.angle);
        const damping = -2.85 * inertia * b.angularVelocity;
        const alpha = (gravityTorque + windTorque + restoringTorque + damping) / inertia;
        b.angularVelocity += alpha * clampedDt;
        b.angle += b.angularVelocity * clampedDt;
        const hardLimit = CRITICAL_ANGLE_RAD + 0.08;
        if (b.angle > hardLimit) {
          b.angle = hardLimit;
          if (b.angularVelocity > 0) b.angularVelocity *= -0.25;
        } else if (b.angle < -hardLimit) {
          b.angle = -hardLimit;
          if (b.angularVelocity < 0) b.angularVelocity *= -0.25;
        }
        const angleRatio = Math.abs(b.angle) / CRITICAL_ANGLE_RAD;
        if (angleRatio > maxAngleRatio) {
          maxAngleRatio = angleRatio;
          worstBeamId = b.config.id;
        }
        const isBalancedNow = Math.abs(b.netTorqueNm) <= EQUILIBRIUM_TORQUE_EPS && Math.abs(b.angle) <= EQUILIBRIUM_ANGLE_EPS && Math.abs(b.angularVelocity) <= EQUILIBRIUM_VEL_EPS;
        if (isBalancedNow) {
          b.settledTime += clampedDt;
          b.balanced = true;
          balancedCount++;
          if (!b.wasBalanced) {
            b.wasBalanced = true;
            this.events.onBeamSettled?.(b.config.id, balancedCount, this.beams.length);
          }
        } else {
          b.settledTime = 0;
          b.balanced = false;
          if (Math.abs(b.netTorqueNm) > EQUILIBRIUM_TORQUE_EPS || Math.abs(b.angle) > 0.12) {
            b.wasBalanced = false;
          }
        }
      }
      for (const w of this.weights) {
        const parentBeam = this.getBeam(w.beamId);
        const beamDrive = parentBeam ? -parentBeam.angularVelocity * 0.45 : 0;
        const windDrive = this.windIntensity * this.windDirection * 0.55;
        const swayAccel = -14 * w.swingAngle - 3.6 * w.swingVel + beamDrive + windDrive;
        w.swingVel += swayAccel * clampedDt;
        w.swingAngle = Phaser.Math.Clamp(w.swingAngle + w.swingVel * clampedDt, -0.42, 0.42);
      }
      if (this.level.mode === "workshop" && this.level.wind.enabled && !this.cleared && !this.toppled) {
        if (maxAngleRatio >= 0.96) {
          this.toppleStress = Math.min(1, this.toppleStress + clampedDt * 0.72);
          if (this.toppleStress >= 1) {
            this.toppled = true;
            this.events.onToppled?.(worstBeamId);
          }
        } else {
          this.toppleStress = Math.max(0, this.toppleStress - clampedDt * 0.55);
        }
      } else {
        this.toppleStress = 0;
      }
      if (!this.cleared && !this.toppled) {
        const allBalanced = this.beams.length > 0 && this.beams.every((b) => b.balanced) && this.weights.length > 0;
        if (allBalanced) {
          this.allBalancedHold += clampedDt;
          if (this.level.mode === "workshop" && this.allBalancedHold >= HOLD_TO_CLEAR_SEC) {
            this.cleared = true;
            this.events.onAllBalanced?.();
          }
        } else {
          this.allBalancedHold = Math.max(0, this.allBalancedHold - clampedDt * 2);
        }
      }
    }
    updateWorldTransforms(originX, ceilingY, scale) {
      const baseUnitPx = 56 * scale;
      const beamMap = /* @__PURE__ */ new Map();
      for (const b of this.beams) {
        beamMap.set(b.config.id, b);
      }
      for (const b of this.beams) {
        const isChild = b.config.parentBeamId !== null;
        b.unitPx = isChild ? baseUnitPx * 0.82 : baseUnitPx;
        if (!b.config.parentBeamId) {
          b.anchorX = originX;
          b.anchorY = ceilingY;
          b.pivotX = originX;
          b.pivotY = ceilingY + b.config.cableLength * scale;
        } else {
          const parent = beamMap.get(b.config.parentBeamId);
          if (parent && b.config.parentSlot !== null) {
            const dist = b.config.parentSlot * parent.unitPx;
            b.anchorX = parent.pivotX + Math.cos(parent.angle) * dist;
            b.anchorY = parent.pivotY + Math.sin(parent.angle) * dist;
            b.pivotX = b.anchorX;
            b.pivotY = b.anchorY + b.config.cableLength * scale;
          }
        }
      }
    }
    getSlotWorldPosition(beamId, slot) {
      const b = this.getBeam(beamId);
      if (!b) return null;
      const dist = slot * b.unitPx;
      return {
        x: b.pivotX + Math.cos(b.angle) * dist,
        y: b.pivotY + Math.sin(b.angle) * dist
      };
    }
    getAllAvailableSlots(excludeWeightId) {
      const result = [];
      for (const b of this.beams) {
        for (let s = b.config.leftUnits; s <= b.config.rightUnits; s++) {
          if (s === 0) continue;
          if (this.isSlotOccupied(b.config.id, s, excludeWeightId)) continue;
          const pos = this.getSlotWorldPosition(b.config.id, s);
          if (pos) {
            result.push({ beamId: b.config.id, slot: s, x: pos.x, y: pos.y });
          }
        }
      }
      return result;
    }
    getBalancedCount() {
      return this.beams.filter((b) => b.balanced).length;
    }
  };

  // src/scenes/WorkshopScene.ts
  var WorkshopScene = class extends import_phaser3.default.Scene {
    mode = "workshop";
    levelIndex = 1;
    level;
    sim;
    bg;
    craneGfx;
    mobileGfx;
    tensionGfx;
    caliperGfx;
    windGfx;
    fxGfx;
    trayGfx;
    hudGfx;
    artistSprite;
    artistX = 0;
    artistTargetX = null;
    artistFacingRight = true;
    weightVisuals = /* @__PURE__ */ new Map();
    dynamicLabels = [];
    labelPoolIndex = 0;
    traySprites = [];
    trayTexts = [];
    traySlots = [];
    selectedTrayMass = null;
    dragSprite;
    dragState = {
      active: false,
      source: "tray",
      mass: 1,
      startX: 0,
      startY: 0,
      x: 0,
      y: 0,
      moved: false,
      snapTarget: null
    };
    calipersUnlocked = false;
    calipersOn = false;
    score = 0;
    windStreaks = [];
    motes = [];
    hudContainer;
    modalContainer;
    titleText;
    statusText;
    hintText;
    windPillText;
    caliperBtnText;
    muteBtnText;
    toastText;
    toastTimer = 0;
    cursors;
    keyA;
    keyD;
    unsubscribeAutoSave = () => {
    };
    constructor() {
      super({ key: "WorkshopScene" });
    }
    init(data) {
      this.mode = data?.mode ?? "workshop";
      this.levelIndex = this.mode === "sandbox" ? 0 : data?.levelIndex ?? 1;
      this.selectedTrayMass = null;
      this.dragState.active = false;
      this.motes = [];
      this.windStreaks = [];
      this.toastTimer = 0;
      this.artistTargetX = null;
      this.artistFacingRight = true;
    }
    create() {
      const save = getCachedSave();
      this.calipersUnlocked = save.calipersUnlocked || this.mode === "sandbox";
      this.calipersOn = this.mode === "sandbox" || save.calipersUnlocked;
      this.score = save.bestScore;
      this.level = getLevelConfig(this.mode, this.levelIndex);
      this.cameras.main.setBackgroundColor("#F4F0E8");
      const bgKey = this.level.theme === "harbor" ? "harbor_bg" : "gallery_bg";
      this.bg = this.add.image(0, 0, bgKey).setOrigin(0.5).setDepth(0);
      this.craneGfx = this.add.graphics().setDepth(4);
      this.windGfx = this.add.graphics().setDepth(6);
      this.artistSprite = this.add.image(0, 0, "artist_ladder").setOrigin(0.5, 0.99).setDepth(8);
      this.tensionGfx = this.add.graphics().setDepth(10);
      this.mobileGfx = this.add.graphics().setDepth(12);
      this.caliperGfx = this.add.graphics().setDepth(22);
      this.fxGfx = this.add.graphics().setDepth(25);
      this.trayGfx = this.add.graphics().setDepth(30);
      this.hudGfx = this.add.graphics().setDepth(40);
      this.hudContainer = this.add.container(0, 0).setDepth(45);
      this.modalContainer = this.add.container(0, 0).setDepth(60);
      this.dragSprite = this.add.image(0, 0, "weight_1kg").setOrigin(0.5, 0.14).setAlpha(0.85).setVisible(false).setDepth(55);
      this.dynamicLabels = [];
      for (let i = 0; i < 42; i++) {
        const t = this.add.text(0, 0, "", {
          fontFamily: "SpaceMonoBold, monospace",
          fontSize: "12px",
          color: "#2C2824",
          backgroundColor: "rgba(250, 247, 241, 0.88)",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setDepth(24).setVisible(false);
        this.dynamicLabels.push(t);
      }
      this.sim = new MobileSimulation(this.level, {
        onBeamSettled: (_beamId, balancedCount) => {
          soundManager.playEquilibriumChime(balancedCount - 1);
          const beam = this.sim.getBeam(_beamId);
          if (beam) {
            this.spawnSparkles(beam.pivotX, beam.pivotY, 6003318, 10);
          }
        },
        onWindGustStart: () => {
          soundManager.playWindGust();
        },
        onAllBalanced: () => {
          this.handleLevelClear();
        },
        onToppled: () => {
          this.handleToppled();
        }
      });
      for (let i = 0; i < 16; i++) {
        this.windStreaks.push({
          x: Math.random() * this.scale.width,
          y: 80 + Math.random() * (this.scale.height * 0.58),
          len: 48 + Math.random() * 72,
          speed: 190 + Math.random() * 140,
          alpha: 0.25 + Math.random() * 0.35
        });
      }
      this.artistX = this.scale.width * 0.18;
      this.buildHUD();
      this.syncWeightVisuals();
      this.rebuildTrayUI();
      this.layoutAll();
      this.setupInputs();
      this.syncGameHandle();
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        ...getCachedSave(),
        calipersUnlocked: this.calipersUnlocked,
        bestScore: Math.max(getCachedSave().bestScore, this.score),
        muted: soundManager.isMuted()
      }));
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.unsubscribeAutoSave();
        this.weightVisuals.clear();
        this.dynamicLabels = [];
        this.traySprites = [];
        this.trayTexts = [];
      });
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A);
        this.keyD = this.input.keyboard.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D);
        this.input.keyboard.on("keydown-C", () => this.toggleCalipers());
        this.input.keyboard.on("keydown-R", () => this.restartStage());
        this.input.keyboard.on("keydown-M", () => this.toggleMute());
        this.input.keyboard.on("keydown-ESC", () => this.goToTitle());
      }
      this.input.on("pointerdown", (pointer) => {
        soundManager.unlock();
        if (this.sim.cleared || this.sim.toppled) return;
        if (pointer.y < 66) return;
        for (const slot of this.traySlots) {
          if (pointer.x >= slot.x - slot.w / 2 && pointer.x <= slot.x + slot.w / 2 && pointer.y >= slot.y - slot.h / 2 && pointer.y <= slot.y + slot.h / 2) {
            if (slot.count > 0 || this.mode === "sandbox") {
              this.selectedTrayMass = slot.mass;
              this.dragState = {
                active: true,
                source: "tray",
                mass: slot.mass,
                startX: pointer.x,
                startY: pointer.y,
                x: pointer.x,
                y: pointer.y,
                moved: false,
                snapTarget: null
              };
              this.dragSprite.setTexture(WEIGHT_SPECS[slot.mass].textureKey).setScale(this.getWeightScale(slot.mass)).setPosition(pointer.x, pointer.y - 12).setVisible(true);
              this.rebuildTrayUI();
              return;
            }
          }
        }
        const hitWeight = this.findWeightAtPoint(pointer.x, pointer.y);
        if (hitWeight && !hitWeight.locked) {
          this.dragState = {
            active: true,
            source: "beam",
            mass: hitWeight.mass,
            weightId: hitWeight.id,
            origBeamId: hitWeight.beamId,
            origSlot: hitWeight.slot,
            startX: pointer.x,
            startY: pointer.y,
            x: pointer.x,
            y: pointer.y,
            moved: false,
            snapTarget: null
          };
          this.dragSprite.setTexture(WEIGHT_SPECS[hitWeight.mass].textureKey).setScale(this.getWeightScale(hitWeight.mass)).setPosition(pointer.x, pointer.y - 12).setVisible(true);
          const vis = this.weightVisuals.get(hitWeight.id);
          if (vis) {
            vis.sprite.setAlpha(0.3);
          }
          return;
        }
        if (this.selectedTrayMass !== null) {
          const snap = this.findNearestSlot(pointer.x, pointer.y, 44);
          if (snap) {
            this.placeSelectedWeight(snap.beamId, snap.slot, this.selectedTrayMass);
            return;
          }
        }
        this.artistTargetX = import_phaser3.default.Math.Clamp(pointer.x, 70, this.scale.width - 70);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.dragState.active) return;
        this.dragState.x = pointer.x;
        this.dragState.y = pointer.y;
        if (!this.dragState.moved && import_phaser3.default.Math.Distance.Between(
          this.dragState.startX,
          this.dragState.startY,
          pointer.x,
          pointer.y
        ) > 10) {
          this.dragState.moved = true;
        }
        this.dragSprite.setPosition(pointer.x, pointer.y - 16);
        this.dragState.snapTarget = this.findNearestSlot(
          pointer.x,
          pointer.y,
          46,
          this.dragState.weightId
        );
        if (this.dragState.snapTarget) {
          this.artistTargetX = import_phaser3.default.Math.Clamp(
            this.dragState.snapTarget.x,
            70,
            this.scale.width - 70
          );
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.dragState.active) return;
        const ds = this.dragState;
        this.dragState.active = false;
        this.dragSprite.setVisible(false);
        if (ds.source === "tray") {
          if (ds.moved) {
            const snap = this.findNearestSlot(pointer.x, pointer.y, 48);
            if (snap) {
              this.placeSelectedWeight(snap.beamId, snap.slot, ds.mass);
            }
          }
        } else if (ds.source === "beam" && ds.weightId) {
          const vis = this.weightVisuals.get(ds.weightId);
          if (vis) vis.sprite.setAlpha(1);
          if (!ds.moved) {
            this.sim.removeWeightToTray(ds.weightId);
            soundManager.playRemoveWeight();
            this.syncWeightVisuals();
            this.rebuildTrayUI();
          } else {
            const inTrayZone = pointer.y > this.scale.height - 110;
            const snap = this.findNearestSlot(pointer.x, pointer.y, 48, ds.weightId);
            if (snap && !inTrayZone) {
              const moved = this.sim.moveWeight(ds.weightId, snap.beamId, snap.slot);
              if (moved) {
                soundManager.playPlaceWeight(ds.mass);
                this.spawnSparkles(snap.x, snap.y, WEIGHT_SPECS[ds.mass].colorInt, 8);
                this.artistTargetX = import_phaser3.default.Math.Clamp(snap.x, 70, this.scale.width - 70);
              }
            } else if (inTrayZone) {
              this.sim.removeWeightToTray(ds.weightId);
              soundManager.playRemoveWeight();
            }
            this.syncWeightVisuals();
            this.rebuildTrayUI();
          }
        }
      });
    }
    placeSelectedWeight(beamId, slot, mass) {
      const placed = this.sim.placeWeightFromTray(beamId, slot, mass);
      if (!placed) return;
      soundManager.playPlaceWeight(mass);
      const pos = this.sim.getSlotWorldPosition(beamId, slot);
      if (pos) {
        this.spawnSparkles(pos.x, pos.y, WEIGHT_SPECS[mass].colorInt, 10);
        this.artistTargetX = import_phaser3.default.Math.Clamp(pos.x, 70, this.scale.width - 70);
      }
      if (this.mode === "workshop" && !this.sim.availableTray.includes(mass)) {
        this.selectedTrayMass = this.sim.availableTray[0] ?? null;
      }
      this.syncWeightVisuals();
      this.rebuildTrayUI();
    }
    findWeightAtPoint(x, y) {
      for (const w of this.sim.weights) {
        const vis = this.weightVisuals.get(w.id);
        if (!vis) continue;
        const bounds = vis.sprite.getBounds();
        if (x >= bounds.x - 10 && x <= bounds.right + 10 && y >= bounds.y - 10 && y <= bounds.bottom + 10) {
          return w;
        }
      }
      return null;
    }
    findNearestSlot(x, y, maxDist, excludeWeightId) {
      const slots = this.sim.getAllAvailableSlots(excludeWeightId);
      let best = null;
      let bestDist = maxDist;
      for (const s of slots) {
        const d = import_phaser3.default.Math.Distance.Between(x, y, s.x, s.y);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
      return best;
    }
    getStageScale() {
      const { width, height } = this.scale;
      return Math.min(width / 1180, height / 680, 1.12);
    }
    getWeightScale(mass) {
      const spec = WEIGHT_SPECS[mass];
      const targetH = spec.displayHeight * Math.max(0.72, this.getStageScale());
      return targetH / 256;
    }
    syncWeightVisuals() {
      const activeIds = new Set(this.sim.weights.map((w) => w.id));
      for (const [id, vis] of this.weightVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.sprite.destroy();
          vis.badgeBg.destroy();
          vis.badgeText.destroy();
          this.weightVisuals.delete(id);
        }
      }
      for (const w of this.sim.weights) {
        if (!this.weightVisuals.has(w.id)) {
          const spec = WEIGHT_SPECS[w.mass];
          const sprite = this.add.image(0, 0, spec.textureKey).setOrigin(0.5, 0.08).setDepth(16);
          const badgeBg = this.add.graphics().setDepth(17);
          const badgeText = this.add.text(0, 0, `${w.mass}kg${w.locked ? "\xB7" : ""}`, {
            fontFamily: "SpaceMonoBold, monospace",
            fontSize: "11px",
            color: "#FAF7F1"
          }).setOrigin(0.5).setDepth(18);
          this.weightVisuals.set(w.id, { id: w.id, sprite, badgeBg, badgeText });
        }
      }
    }
    buildHUD() {
      this.hudContainer.removeAll(true);
      const { width, height } = this.scale;
      const isCompact = width < 820 || height < 460;
      const pad = 14;
      const topY = 12;
      const barH = 46;
      const menuX = pad + 44;
      this.createHudButton(
        menuX,
        topY + barH / 2,
        74,
        barH,
        "MENU",
        16447473,
        13214812,
        "#2C2824",
        () => this.goToTitle()
      );
      const titleX = menuX + 46;
      this.titleText = this.add.text(titleX + 10, topY + 6, this.level.title.toUpperCase(), {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: isCompact ? "14px" : "17px",
        color: "#23201C"
      }).setOrigin(0, 0);
      this.statusText = this.add.text(titleX + 10, topY + 27, "0/1 BALANCED", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "11px",
        color: "#5B9A76"
      }).setOrigin(0, 0);
      this.hudContainer.add([this.titleText, this.statusText]);
      let cursorX = width - pad;
      const muteW = isCompact ? 62 : 76;
      this.muteBtnText = this.createHudButton(
        cursorX - muteW / 2,
        topY + barH / 2,
        muteW,
        barH,
        soundManager.isMuted() ? "MUTE" : "SFX",
        16447473,
        13214812,
        "#2C2824",
        () => this.toggleMute()
      );
      cursorX -= muteW + 8;
      const resetW = isCompact ? 64 : 76;
      this.createHudButton(
        cursorX - resetW / 2,
        topY + barH / 2,
        resetW,
        barH,
        "RESET",
        16447473,
        13214812,
        "#2C2824",
        () => this.restartStage()
      );
      cursorX -= resetW + 8;
      const calW = isCompact ? 96 : 118;
      const calLabel = this.calipersUnlocked ? this.calipersOn ? "CALIPERS ON" : "CALIPERS OFF" : "CALIPERS \u{1F512}";
      this.caliperBtnText = this.createHudButton(
        cursorX - calW / 2,
        topY + barH / 2,
        calW,
        barH,
        calLabel,
        this.calipersOn ? 3100026 : 16447473,
        13214812,
        this.calipersOn ? "#FAF7F1" : "#2C2824",
        () => this.toggleCalipers()
      );
      cursorX -= calW + 8;
      this.windPillText = this.add.text(cursorX - 66, topY + barH / 2, "", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "11px",
        color: "#2F4D7A",
        backgroundColor: "rgba(250, 247, 241, 0.92)",
        padding: { x: 8, y: 6 }
      }).setOrigin(0.5).setVisible(this.level.wind.enabled);
      this.hudContainer.add(this.windPillText);
      const isCoarse = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      const controlHint = isCoarse ? "Drag or tap weights onto brass notches" : "Drag or tap weights onto brass notches  \xB7  A/D roll ladder  \xB7  C calipers";
      const hintY = height < 460 ? height - 102 : height - 114;
      this.hintText = this.add.text(width / 2, hintY, isCompact ? controlHint : this.level.hint, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: isCompact ? "12px" : "13px",
        color: "#3B3630",
        backgroundColor: "rgba(250, 247, 241, 0.88)",
        padding: { x: 12, y: 4 }
      }).setOrigin(0.5);
      this.hudContainer.add(this.hintText);
      this.toastText = this.add.text(width / 2, topY + barH + 24, "", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "13px",
        color: "#FAF7F1",
        backgroundColor: "#2F4D7A",
        padding: { x: 14, y: 7 }
      }).setOrigin(0.5).setVisible(false);
      this.hudContainer.add(this.toastText);
    }
    createHudButton(x, y, w, h, label, fill, border, textColor, onClick) {
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 15722714 : fill, 0.94);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 9);
        g.lineStyle(1.5, border, 0.9);
        g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 9);
      };
      draw(false);
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "11px",
        color: textColor
      }).setOrigin(0.5);
      const zone = this.add.zone(x, y, Math.max(w, 44), Math.max(h, 44)).setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => draw(true));
      zone.on("pointerout", () => draw(false));
      zone.on("pointerdown", () => {
        soundManager.unlock();
        soundManager.playCaliperClick();
        onClick();
      });
      this.hudContainer.add([g, txt, zone]);
      return txt;
    }
    rebuildTrayUI() {
      this.traySprites.forEach((s) => s.destroy());
      this.trayTexts.forEach((t) => t.destroy());
      this.traySprites = [];
      this.trayTexts = [];
      this.traySlots = [];
      this.trayGfx.clear();
      const { width, height } = this.scale;
      const isCompact = height < 460;
      const trayH = isCompact ? 76 : 86;
      const trayY = height - trayH / 2 - 10;
      const masses = [1, 2, 3, 5];
      const counts = { 1: 0, 2: 0, 3: 0, 5: 0 };
      if (this.mode === "sandbox") {
        masses.forEach((m) => counts[m] = 99);
      } else {
        for (const m of this.sim.availableTray) {
          counts[m]++;
        }
      }
      const displayMasses = this.mode === "sandbox" ? masses : masses.filter((m) => this.level.trayWeights.includes(m));
      const slotW = isCompact ? 74 : 88;
      const slotH = isCompact ? 62 : 70;
      const gap = isCompact ? 10 : 14;
      const trayW = displayMasses.length * slotW + (displayMasses.length - 1) * gap + 36;
      const trayLeft = width / 2 - trayW / 2;
      this.trayGfx.fillStyle(16447473, 0.94);
      this.trayGfx.fillRoundedRect(trayLeft, trayY - trayH / 2, trayW, trayH, 14);
      this.trayGfx.lineStyle(2, 13214812, 0.9);
      this.trayGfx.strokeRoundedRect(trayLeft, trayY - trayH / 2, trayW, trayH, 14);
      const startX = width / 2 - (displayMasses.length - 1) * (slotW + gap) / 2;
      displayMasses.forEach((mass, idx) => {
        const sx = startX + idx * (slotW + gap);
        const sy = trayY;
        const cnt = counts[mass];
        const isSelected = this.selectedTrayMass === mass && (cnt > 0 || this.mode === "sandbox");
        this.traySlots.push({ mass, x: sx, y: sy, w: slotW, h: slotH, count: cnt });
        this.trayGfx.fillStyle(isSelected ? 15721414 : 15920353, cnt > 0 ? 1 : 0.45);
        this.trayGfx.fillRoundedRect(sx - slotW / 2, sy - slotH / 2, slotW, slotH, 10);
        this.trayGfx.lineStyle(isSelected ? 2.5 : 1, isSelected ? 13135185 : 14010544, 1);
        this.trayGfx.strokeRoundedRect(sx - slotW / 2, sy - slotH / 2, slotW, slotH, 10);
        const spec = WEIGHT_SPECS[mass];
        const spr = this.add.image(sx, sy - 7, spec.textureKey).setOrigin(0.5).setScale(isCompact ? 0.14 : 0.165).setAlpha(cnt > 0 ? 1 : 0.25).setDepth(32);
        this.traySprites.push(spr);
        const qtyText = this.mode === "sandbox" ? `${mass} kg` : `${mass}kg \xD7${cnt}`;
        const lbl = this.add.text(sx, sy + slotH / 2 - 11, qtyText, {
          fontFamily: "SpaceMonoBold, monospace",
          fontSize: "11px",
          color: cnt > 0 ? "#2C2824" : "#9B9082"
        }).setOrigin(0.5).setDepth(33);
        this.trayTexts.push(lbl);
      });
    }
    layoutAll() {
      const { width, height } = this.scale;
      const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
      this.bg.setPosition(width / 2, height / 2).setScale(bgScale);
      const floorY = height * 0.91;
      const artistH = Math.min(height * 0.36, 225);
      this.artistSprite.setScale(artistH / 512).setY(floorY);
      this.artistX = import_phaser3.default.Math.Clamp(this.artistX, 70, width - 70);
      this.artistSprite.setX(this.artistX);
      this.hudGfx.clear();
      this.hudGfx.fillStyle(16447473, 0.86);
      this.hudGfx.fillRoundedRect(104, 14, Math.min(340, width * 0.4), 40, 9);
      this.hudGfx.lineStyle(1.5, 13214812, 0.85);
      this.hudGfx.strokeRoundedRect(104, 14, Math.min(340, width * 0.4), 40, 9);
    }
    handleResize() {
      if (!this.scene || !this.scene.isActive("WorkshopScene")) return;
      this.buildHUD();
      this.rebuildTrayUI();
      this.layoutAll();
      if (this.sim.cleared) {
        this.showClearModal();
      } else if (this.sim.toppled) {
        this.showToppleModal();
      }
    }
    toggleCalipers() {
      if (!this.calipersUnlocked) {
        this.showToast("Complete Stage 01 (or try Warmup Sandbox) to unlock Precision Calipers!");
        return;
      }
      this.calipersOn = !this.calipersOn;
      soundManager.playCaliperClick();
      this.buildHUD();
      this.layoutAll();
      this.syncGameHandle();
    }
    toggleMute() {
      const muted = soundManager.toggleMute();
      if (this.muteBtnText) {
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
      }
    }
    showToast(msg) {
      this.toastText.setText(msg).setVisible(true).setAlpha(1);
      this.toastTimer = 3.2;
    }
    restartStage() {
      this.modalContainer.removeAll(true);
      this.sim.reset(this.level);
      this.selectedTrayMass = null;
      this.syncWeightVisuals();
      this.rebuildTrayUI();
      this.syncGameHandle();
    }
    goToTitle() {
      this.scene.start("TitleScene");
    }
    handleLevelClear() {
      soundManager.playLevelClear();
      const save = getCachedSave();
      const newlyUnlockedCalipers = !save.calipersUnlocked && this.levelIndex === 1;
      this.calipersUnlocked = true;
      const completed = Array.from(/* @__PURE__ */ new Set([...save.completedLevels, this.levelIndex]));
      const nextUnlock = Math.min(WORKSHOP_LEVELS.length, Math.max(save.unlockedLevel, this.levelIndex + 1));
      this.score = Math.max(save.bestScore, completed.length * 100);
      void persistSaveData({
        unlockedLevel: nextUnlock,
        completedLevels: completed,
        calipersUnlocked: true,
        bestScore: this.score
      });
      for (const b of this.sim.beams) {
        this.spawnSparkles(b.pivotX, b.pivotY, 15389851, 16);
      }
      if (newlyUnlockedCalipers) {
        this.showToast("PRECISION CALIPERS UNLOCKED! Press C to toggle exact r & \u03C4 lines");
      }
      this.showClearModal(newlyUnlockedCalipers);
      this.syncGameHandle();
    }
    handleToppled() {
      soundManager.playTopple();
      this.showToppleModal();
      this.syncGameHandle();
    }
    showClearModal(unlockedCalipers = false) {
      this.modalContainer.removeAll(true);
      const { width, height } = this.scale;
      const cx = width / 2;
      const cy = height / 2;
      const cardW = Math.min(width - 40, 440);
      const cardH = unlockedCalipers ? 250 : 214;
      const bg = this.add.graphics();
      bg.fillStyle(2301980, 0.35);
      bg.fillRect(0, 0, width, height);
      bg.fillStyle(16447473, 0.97);
      bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      bg.lineStyle(2, 6003318, 1);
      bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      this.modalContainer.add(bg);
      const kicker = this.add.text(cx, cy - cardH / 2 + 28, "ROTATIONAL EQUILIBRIUM  \xB7  \u03A3\u03C4 = 0", {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "12px",
        color: "#466B5A"
      }).setOrigin(0.5);
      const title = this.add.text(cx, cy - cardH / 2 + 64, "Sculpture Balanced!", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "30px",
        color: "#23201C"
      }).setOrigin(0.5);
      this.modalContainer.add([kicker, title]);
      if (unlockedCalipers) {
        const unlockTxt = this.add.text(cx, cy - 2, "New Tool Unlocked: Precision Calipers (exact r & \u03C4 lines)", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#2F4D7A",
          wordWrap: { width: cardW - 44 },
          align: "center"
        }).setOrigin(0.5);
        this.modalContainer.add(unlockTxt);
      }
      const hasNext = this.levelIndex < WORKSHOP_LEVELS.length;
      const btnY = cy + cardH / 2 - 48;
      this.createModalButton(
        cx - 92,
        btnY,
        156,
        44,
        "STAGE SELECT",
        15722714,
        "#2C2824",
        () => this.goToTitle()
      );
      this.createModalButton(
        cx + 92,
        btnY,
        164,
        44,
        hasNext ? "NEXT STAGE \u2192" : "ALL COMPLETE \u2713",
        4615002,
        "#FAF7F1",
        () => {
          if (hasNext) {
            this.scene.start("WorkshopScene", {
              mode: "workshop",
              levelIndex: this.levelIndex + 1
            });
          } else {
            this.goToTitle();
          }
        }
      );
    }
    showToppleModal() {
      this.modalContainer.removeAll(true);
      const { width, height } = this.scale;
      const cx = width / 2;
      const cy = height / 2;
      const cardW = Math.min(width - 40, 400);
      const cardH = 196;
      const bg = this.add.graphics();
      bg.fillStyle(2301980, 0.35);
      bg.fillRect(0, 0, width, height);
      bg.fillStyle(16447473, 0.97);
      bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      bg.lineStyle(2, 13135185, 1);
      bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      this.modalContainer.add(bg);
      const title = this.add.text(cx, cy - 42, "Gust Toppled the Mobile!", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "26px",
        color: "#23201C"
      }).setOrigin(0.5);
      const desc = this.add.text(cx, cy - 4, "Counterbalance swiftly before the tilt passes 32\xB0.", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#5C5449"
      }).setOrigin(0.5);
      this.modalContainer.add([title, desc]);
      this.createModalButton(
        cx,
        cy + 48,
        176,
        44,
        "RETRY STAGE",
        13135185,
        "#FAF7F1",
        () => this.restartStage()
      );
    }
    createModalButton(x, y, w, h, label, fill, textColor, onClick) {
      const g = this.add.graphics();
      g.fillStyle(fill, 1);
      g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      g.lineStyle(1.5, 13214812, 0.9);
      g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMonoBold, monospace",
        fontSize: "13px",
        color: textColor
      }).setOrigin(0.5);
      const zone = this.add.zone(x, y, Math.max(w, 44), Math.max(h, 44)).setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => {
        soundManager.unlock();
        soundManager.playCaliperClick();
        onClick();
      });
      this.modalContainer.add([g, txt, zone]);
    }
    spawnSparkles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 28 + Math.random() * 68;
        this.motes.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 15,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          color,
          radius: 2 + Math.random() * 2.5
        });
      }
    }
    stepSimulation(seconds) {
      const step = 1 / 60;
      let remaining = seconds;
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.sim.step(dt);
        remaining -= dt;
      }
      this.syncGameHandle();
    }
    syncGameHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: this.sim.cleared ? "level_clear" : this.sim.toppled ? "toppled" : "playing",
        mode: this.mode,
        levelIndex: this.levelIndex,
        score: this.score,
        lives: this.sim.toppled ? 0 : 3,
        balancedBeams: this.sim.getBalancedCount(),
        totalBeams: this.sim.beams.length,
        calipersOn: this.calipersOn,
        calipersUnlocked: this.calipersUnlocked,
        windActive: this.sim.windActive,
        player: { x: Math.round(this.artistX), y: Math.round(this.artistSprite?.y ?? 0) }
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.sim.step(dt);
      const { width, height } = this.scale;
      const scale = this.getStageScale();
      const isCrane = this.sim.beams[0]?.config.isCrane;
      const originX = isCrane ? width * 0.44 : width * 0.5;
      const ceilingY = isCrane ? Math.max(82, height * 0.14) : 64;
      this.sim.updateWorldTransforms(originX, ceilingY, scale);
      let moveDir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) moveDir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) moveDir += 1;
      if (moveDir !== 0) {
        this.artistTargetX = null;
        this.artistX = import_phaser3.default.Math.Clamp(this.artistX + moveDir * 290 * dt, 70, width - 70);
        this.artistFacingRight = moveDir > 0;
        soundManager.playLadderRoll();
      } else if (this.artistTargetX !== null) {
        const dx = this.artistTargetX - this.artistX;
        if (Math.abs(dx) > 4) {
          this.artistX += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
          this.artistFacingRight = dx > 0;
          soundManager.playLadderRoll();
        } else {
          this.artistTargetX = null;
        }
      }
      this.artistSprite.setX(this.artistX).setFlipX(!this.artistFacingRight);
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        } else if (this.toastTimer < 0.6) {
          this.toastText.setAlpha(this.toastTimer / 0.6);
        }
      }
      const bal = this.sim.getBalancedCount();
      const tot = this.sim.beams.length;
      if (this.mode === "sandbox") {
        this.statusText.setText(
          bal === tot ? `EQUILIBRIUM  \xB7  ${bal}/${tot} BALANCED` : `SANDBOX  \xB7  ${bal}/${tot} BALANCED`
        ).setColor(bal === tot ? "#466B5A" : "#8C6D32");
      } else {
        const holdPct = Math.round(this.sim.allBalancedHold / HOLD_TO_CLEAR_SEC * 100);
        this.statusText.setText(
          bal === tot && holdPct > 0 ? `HOLDING EQUILIBRIUM ${holdPct}%` : `${bal}/${tot} PIVOTS BALANCED`
        ).setColor(bal === tot ? "#466B5A" : "#C86D51");
      }
      if (this.level.wind.enabled) {
        if (this.sim.windActive) {
          const arrow = this.sim.windDirection > 0 ? "\u2192" : "\u2190";
          this.windPillText.setText(`GUST ${arrow}  ACTIVE`).setColor("#C86D51");
        } else {
          this.windPillText.setText(`WIND IN ${Math.ceil(this.sim.windCountdown)}s`).setColor("#2F4D7A");
        }
      }
      this.renderScene(dt);
      this.syncGameHandle();
    }
    renderScene(dt) {
      this.labelPoolIndex = 0;
      this.craneGfx.clear();
      this.tensionGfx.clear();
      this.mobileGfx.clear();
      this.caliperGfx.clear();
      this.windGfx.clear();
      this.fxGfx.clear();
      const { width, height } = this.scale;
      if (this.sim.windIntensity > 0.02) {
        for (const s of this.windStreaks) {
          s.x += s.speed * this.sim.windDirection * (0.5 + this.sim.windIntensity) * dt;
          if (s.x > width + 80) s.x = -80;
          if (s.x < -80) s.x = width + 80;
          this.windGfx.lineStyle(2, 8100018, s.alpha * this.sim.windIntensity);
          this.windGfx.beginPath();
          this.windGfx.moveTo(s.x, s.y);
          this.windGfx.lineTo(s.x + s.len * this.sim.windDirection, s.y + Math.sin(s.x * 0.02) * 5);
          this.windGfx.strokePath();
        }
      }
      const rootBeam = this.sim.beams[0];
      if (rootBeam && rootBeam.config.isCrane) {
        this.drawHarborCraneMast(rootBeam, height * 0.955);
      }
      for (const b of this.sim.beams) {
        this.drawBeamAndTension(b);
      }
      if (this.dragState.active && this.dragState.snapTarget) {
        const snap = this.dragState.snapTarget;
        this.drawDottedLine(
          this.tensionGfx,
          this.dragState.x,
          this.dragState.y,
          snap.x,
          snap.y,
          6003318,
          0.85,
          2,
          6
        );
        this.mobileGfx.lineStyle(2.5, 6003318, 0.95);
        this.mobileGfx.strokeCircle(snap.x, snap.y, 12);
      }
      const hangDrop = 24 * Math.max(0.75, this.getStageScale());
      for (const w of this.sim.weights) {
        const vis = this.weightVisuals.get(w.id);
        const pos = this.sim.getSlotWorldPosition(w.beamId, w.slot);
        const beam = this.sim.getBeam(w.beamId);
        if (!vis || !pos || !beam) continue;
        const tensionStretch = 1 + beam.maxTensionRatio * 0.25;
        const drop = hangDrop * tensionStretch;
        const wx = pos.x + Math.sin(w.swingAngle) * drop;
        const wy = pos.y + Math.cos(w.swingAngle) * drop;
        const wireColor = beam.balanced ? 6003318 : beam.maxTensionRatio > 0.45 ? 14248771 : 9136942;
        this.drawDottedLine(
          this.tensionGfx,
          pos.x,
          pos.y,
          wx,
          wy + 4,
          wireColor,
          0.85,
          1.8 + beam.maxTensionRatio * 1.4,
          4 + beam.maxTensionRatio * 3
        );
        vis.sprite.setPosition(wx, wy).setScale(this.getWeightScale(w.mass)).setRotation(w.swingAngle * 0.75);
        const badgeY = wy + vis.sprite.displayHeight * 0.52;
        vis.badgeBg.clear();
        vis.badgeBg.fillStyle(w.locked ? 2301980 : 3880496, 0.78);
        vis.badgeBg.fillRoundedRect(wx - 17, badgeY - 9, 34, 18, 6);
        vis.badgeText.setPosition(wx, badgeY).setText(w.locked ? `${w.mass}kg` : `${w.mass}kg`);
      }
      if (this.calipersOn) {
        for (const b of this.sim.beams) {
          this.drawCalipersForBeam(b);
        }
      }
      for (let i = this.labelPoolIndex; i < this.dynamicLabels.length; i++) {
        this.dynamicLabels[i].setVisible(false);
      }
      for (let i = this.motes.length - 1; i >= 0; i--) {
        const m = this.motes[i];
        m.life += dt;
        if (m.life >= m.maxLife) {
          this.motes.splice(i, 1);
          continue;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.vy += 45 * dt;
        const a = 1 - m.life / m.maxLife;
        this.fxGfx.fillStyle(m.color, a);
        this.fxGfx.fillCircle(m.x, m.y, m.radius * a);
      }
    }
    drawHarborCraneMast(root, pierY) {
      const g = this.craneGfx;
      const mastW = 28;
      const topY = root.pivotY;
      const leftX = root.pivotX - mastW / 2;
      const rightX = root.pivotX + mastW / 2;
      g.lineStyle(4, 4938859, 0.92);
      g.lineBetween(leftX, topY, leftX - 6, pierY);
      g.lineBetween(rightX, topY, rightX + 6, pierY);
      const steps = 8;
      g.lineStyle(2, 7045008, 0.75);
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps;
        const t1 = (i + 1) / steps;
        const y0 = import_phaser3.default.Math.Linear(topY, pierY, t0);
        const y1 = import_phaser3.default.Math.Linear(topY, pierY, t1);
        const lx0 = import_phaser3.default.Math.Linear(leftX, leftX - 6, t0);
        const rx0 = import_phaser3.default.Math.Linear(rightX, rightX + 6, t0);
        const lx1 = import_phaser3.default.Math.Linear(leftX, leftX - 6, t1);
        const rx1 = import_phaser3.default.Math.Linear(rightX, rightX + 6, t1);
        g.lineBetween(lx0, y0, rx1, y1);
        g.lineBetween(rx0, y0, lx1, y1);
        g.lineBetween(lx0, y0, rx0, y0);
      }
      g.fillStyle(3819604, 1);
      g.fillRoundedRect(root.pivotX - 30, pierY - 14, 60, 16, 4);
      const apexY = topY - 42;
      g.lineStyle(3, 4938859, 0.9);
      g.lineBetween(leftX, topY, root.pivotX, apexY);
      g.lineBetween(rightX, topY, root.pivotX, apexY);
      g.fillStyle(13214812, 1);
      g.fillCircle(root.pivotX, apexY, 5);
      const lx = root.pivotX + Math.cos(root.angle) * (root.config.leftUnits * root.unitPx);
      const ly = root.pivotY + Math.sin(root.angle) * (root.config.leftUnits * root.unitPx);
      const rx = root.pivotX + Math.cos(root.angle) * (root.config.rightUnits * root.unitPx);
      const ry = root.pivotY + Math.sin(root.angle) * (root.config.rightUnits * root.unitPx);
      g.lineStyle(1.5, 9136942, 0.55);
      g.lineBetween(root.pivotX, apexY, lx, ly);
      g.lineBetween(root.pivotX, apexY, rx, ry);
    }
    drawBeamAndTension(b) {
      const g = this.mobileGfx;
      const tg = this.tensionGfx;
      if (!b.config.isCrane) {
        if (!b.config.parentBeamId) {
          g.fillStyle(9136942, 0.9);
          g.fillRoundedRect(b.anchorX - 16, b.anchorY - 4, 32, 8, 3);
        }
        const cableCol = b.balanced ? 6003318 : 9136942;
        g.lineStyle(2, cableCol, 0.8);
        g.lineBetween(b.anchorX, b.anchorY, b.pivotX, b.pivotY);
      }
      const leftDist = b.config.leftUnits * b.unitPx;
      const rightDist = b.config.rightUnits * b.unitPx;
      const cos = Math.cos(b.angle);
      const sin = Math.sin(b.angle);
      const lx = b.pivotX + cos * leftDist;
      const ly = b.pivotY + sin * leftDist;
      const rx = b.pivotX + cos * rightDist;
      const ry = b.pivotY + sin * rightDist;
      if (Math.abs(b.netTorqueNm) > 0.5) {
        const heavySign = Math.sign(b.netTorqueNm);
        const endX = heavySign > 0 ? rx : lx;
        const endY = heavySign > 0 ? ry : ly;
        const pullColor = b.maxTensionRatio > 0.5 ? 14248771 : 13211195;
        const dropLen = 22 + b.maxTensionRatio * 34;
        this.drawDottedLine(
          tg,
          endX,
          endY,
          endX,
          endY + dropLen,
          pullColor,
          0.5 + b.maxTensionRatio * 0.45,
          2,
          5 + b.maxTensionRatio * 4
        );
        tg.lineStyle(2, pullColor, 0.75);
        tg.lineBetween(endX - 5, endY + dropLen - 5, endX, endY + dropLen);
        tg.lineBetween(endX + 5, endY + dropLen - 5, endX, endY + dropLen);
      }
      if (b.config.isCrane) {
        const trussH = 14;
        const nx = -sin * trussH;
        const ny = cos * trussH;
        g.lineStyle(4, 3886428, 1);
        g.lineBetween(lx, ly, rx, ry);
        g.lineStyle(3, 13214812, 0.95);
        g.lineBetween(lx + nx, ly + ny, rx + nx, ry + ny);
        g.lineStyle(1.5, 7045008, 0.75);
        for (let u = b.config.leftUnits; u < b.config.rightUnits; u++) {
          const x0 = b.pivotX + cos * (u * b.unitPx);
          const y0 = b.pivotY + sin * (u * b.unitPx);
          const x1 = b.pivotX + cos * ((u + 1) * b.unitPx);
          const y1 = b.pivotY + sin * ((u + 1) * b.unitPx);
          g.lineBetween(x0, y0, x1 + nx, y1 + ny);
          g.lineBetween(x0 + nx, y0 + ny, x1, y1);
        }
      } else {
        g.lineStyle(7, 9136942, 0.75);
        g.lineBetween(lx, ly + 1.5, rx, ry + 1.5);
        g.lineStyle(5, 13214812, 1);
        g.lineBetween(lx, ly, rx, ry);
        g.lineStyle(1.5, 15983800, 0.85);
        g.lineBetween(lx, ly - 1.2, rx, ry - 1.2);
      }
      g.fillStyle(9136942, 1);
      g.fillCircle(lx, ly, 4.5);
      g.fillCircle(rx, ry, 4.5);
      const highlightAvailable = this.dragState.active || this.selectedTrayMass !== null;
      for (let s = b.config.leftUnits; s <= b.config.rightUnits; s++) {
        if (s === 0) continue;
        const sx = b.pivotX + cos * (s * b.unitPx);
        const sy = b.pivotY + sin * (s * b.unitPx);
        const occupied = this.sim.isSlotOccupied(b.config.id, s, this.dragState.weightId);
        if (!occupied && highlightAvailable) {
          g.fillStyle(6003318, 0.22);
          g.fillCircle(sx, sy, 10);
          g.lineStyle(1.5, 6003318, 0.85);
          g.strokeCircle(sx, sy, 6.5);
        } else {
          g.fillStyle(16447473, 0.9);
          g.fillCircle(sx, sy, 3.2);
          g.lineStyle(1.2, 9136942, 0.9);
          g.strokeCircle(sx, sy, 3.8);
        }
        if (highlightAvailable || this.calipersOn) {
          const lbl = this.acquireLabel();
          if (lbl) {
            lbl.setPosition(sx, sy - 16).setText(`${Math.abs(s)}m`).setFontSize("10px").setColor("#6E6254").setBackgroundColor("rgba(250, 247, 241, 0.72)").setVisible(true);
          }
        }
      }
      if (b.balanced) {
        const pulse = 14 + Math.sin(this.sim.elapsedSec * 4.5) * 3;
        g.fillStyle(6003318, 0.24);
        g.fillCircle(b.pivotX, b.pivotY, pulse);
        g.lineStyle(2, 6003318, 0.85);
        g.strokeCircle(b.pivotX, b.pivotY, 10);
      } else if (Math.abs(b.angle) > CRITICAL_ANGLE_RAD * 0.78) {
        g.fillStyle(14248771, 0.28);
        g.fillCircle(b.pivotX, b.pivotY, 16);
      }
      g.fillStyle(16447473, 1);
      g.fillCircle(b.pivotX, b.pivotY, 7);
      g.lineStyle(2.5, b.balanced ? 4615002 : 9136942, 1);
      g.strokeCircle(b.pivotX, b.pivotY, 7);
      if (b === this.sim.beams[0] && this.mode === "workshop" && this.sim.allBalancedHold > 0.05 && !this.sim.cleared) {
        const pct = Math.min(1, this.sim.allBalancedHold / HOLD_TO_CLEAR_SEC);
        g.lineStyle(3.5, 4615002, 0.95);
        g.beginPath();
        g.arc(
          b.pivotX,
          b.pivotY,
          16,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * pct,
          false
        );
        g.strokePath();
      }
    }
    drawCalipersForBeam(b) {
      const cg = this.caliperGfx;
      const cos = Math.cos(b.angle);
      const sin = Math.sin(b.angle);
      const netLabel = this.acquireLabel();
      if (netLabel) {
        const sign = b.netTorqueNm > 0.4 ? "+" : "";
        netLabel.setPosition(b.pivotX, b.pivotY - 30).setText(`\u03A3\u03C4 = ${sign}${Math.round(b.netTorqueNm)} N\xB7m`).setFontSize("11px").setColor(b.balanced ? "#2D5A43" : "#A64628").setBackgroundColor(b.balanced ? "rgba(229, 243, 234, 0.94)" : "rgba(252, 236, 230, 0.94)").setVisible(true);
      }
      const weights = this.sim.getWeightsOnBeam(b.config.id);
      for (const w of weights) {
        const dist = w.slot * b.unitPx;
        const sx = b.pivotX + cos * dist;
        const sy = b.pivotY + sin * dist;
        const offsetY = -10;
        const p0x = b.pivotX;
        const p0y = b.pivotY + offsetY;
        const p1x = sx;
        const p1y = sy + offsetY;
        cg.lineStyle(1.4, 3100026, 0.72);
        cg.lineBetween(p0x, p0y, p1x, p1y);
        cg.lineBetween(p1x, p1y - 4, p1x, p1y + 4);
        const tau = w.slot * w.mass * GRAVITY;
        const tauLbl = this.acquireLabel();
        if (tauLbl) {
          const sign = tau > 0 ? "+" : "";
          tauLbl.setPosition(sx, sy + 72).setText(`r=${Math.abs(w.slot)}m \xB7 ${sign}${tau}N\xB7m`).setFontSize("10px").setColor("#2F4D7A").setBackgroundColor("rgba(250, 247, 241, 0.9)").setVisible(true);
        }
      }
      for (const child of this.sim.beams) {
        if (child.config.parentBeamId === b.config.id && child.config.parentSlot !== null) {
          const dist = child.config.parentSlot * b.unitPx;
          const sx = b.pivotX + cos * dist;
          const sy = b.pivotY + sin * dist;
          const subTau = child.config.parentSlot * child.subtreeMassKg * GRAVITY;
          const lbl = this.acquireLabel();
          if (lbl) {
            const sign = subTau > 0 ? "+" : "";
            lbl.setPosition(sx, sy + 24).setText(`tier ${child.subtreeMassKg}kg (${sign}${subTau}N\xB7m)`).setFontSize("10px").setColor("#8C6D32").setBackgroundColor("rgba(250, 247, 241, 0.9)").setVisible(true);
          }
        }
      }
    }
    drawDottedLine(g, x0, y0, x1, y1, color, alpha, width, dashLen) {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const steps = Math.max(1, Math.floor(dist / (dashLen * 1.8)));
      g.lineStyle(width, color, alpha);
      for (let i = 0; i <= steps; i++) {
        const t0 = i * dashLen * 1.8 / dist;
        const t1 = Math.min(1, (i * dashLen * 1.8 + dashLen) / dist);
        if (t0 >= 1) break;
        g.lineBetween(x0 + dx * t0, y0 + dy * t0, x0 + dx * t1, y0 + dy * t1);
      }
    }
    acquireLabel() {
      if (this.labelPoolIndex >= this.dynamicLabels.length) return null;
      return this.dynamicLabels[this.labelPoolIndex++];
    }
  };

  // src/main.ts
  var gameHandle = {
    state: {
      screen: "title",
      mode: "workshop",
      levelIndex: 1,
      score: 0,
      lives: 3,
      balancedBeams: 0,
      totalBeams: 1,
      calipersOn: false,
      calipersUnlocked: false,
      windActive: false,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const workshop = game.scene.getScene("WorkshopScene");
      if (workshop && workshop.scene.isActive()) {
        workshop.stepSimulation(seconds);
      }
    },
    pause() {
      const workshop = game.scene.getScene("WorkshopScene");
      if (workshop && workshop.scene.isActive()) {
        workshop.scene.pause();
      }
    },
    resume() {
      const workshop = game.scene.getScene("WorkshopScene");
      if (workshop && workshop.scene.isPaused()) {
        workshop.scene.resume();
      }
    },
    startMode(mode, levelIndex = 1) {
      const title = game.scene.getScene("TitleScene");
      if (title && title.scene.isActive()) {
        title.launchMode(mode, levelIndex);
        return;
      }
      const workshop = game.scene.getScene("WorkshopScene");
      if (workshop) {
        workshop.scene.start("WorkshopScene", { mode, levelIndex });
      }
    }
  };
  window.game = gameHandle;
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#F4F0E8",
    antialias: true,
    roundPixels: false,
    render: {
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    scene: [BootScene, TitleScene, WorkshopScene]
  };
  var game = new import_phaser4.default.Game(config);
  game.events.once(import_phaser4.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUpjczR6ay9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8vU291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzL2xldmVsRGF0YS50cyIsICIuLi9zcmMvc2NlbmVzL1dvcmtzaG9wU2NlbmUudHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9waHlzaWNzL21vYmlsZVBoeXNpY3MudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFdvcmtzaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3Jrc2hvcFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIEdhbWVNb2RlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IGdhbWVIYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIG1vZGU6ICd3b3Jrc2hvcCcsXG4gICAgbGV2ZWxJbmRleDogMSxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBiYWxhbmNlZEJlYW1zOiAwLFxuICAgIHRvdGFsQmVhbXM6IDEsXG4gICAgY2FsaXBlcnNPbjogZmFsc2UsXG4gICAgY2FsaXBlcnNVbmxvY2tlZDogZmFsc2UsXG4gICAgd2luZEFjdGl2ZTogZmFsc2UsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHdvcmtzaG9wID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnV29ya3Nob3BTY2VuZScpIGFzIFdvcmtzaG9wU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHdvcmtzaG9wICYmIHdvcmtzaG9wLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHdvcmtzaG9wLnN0ZXBTaW11bGF0aW9uKHNlY29uZHMpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3Qgd29ya3Nob3AgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdXb3Jrc2hvcFNjZW5lJykgYXMgV29ya3Nob3BTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAod29ya3Nob3AgJiYgd29ya3Nob3Auc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgd29ya3Nob3Auc2NlbmUucGF1c2UoKTtcbiAgICB9XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3b3Jrc2hvcCA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1dvcmtzaG9wU2NlbmUnKSBhcyBXb3Jrc2hvcFNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmICh3b3Jrc2hvcCAmJiB3b3Jrc2hvcC5zY2VuZS5pc1BhdXNlZCgpKSB7XG4gICAgICB3b3Jrc2hvcC5zY2VuZS5yZXN1bWUoKTtcbiAgICB9XG4gIH0sXG4gIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSwgbGV2ZWxJbmRleCA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCB0aXRsZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1RpdGxlU2NlbmUnKSBhcyBUaXRsZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmICh0aXRsZSAmJiB0aXRsZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICB0aXRsZS5sYXVuY2hNb2RlKG1vZGUsIGxldmVsSW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCB3b3Jrc2hvcCA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1dvcmtzaG9wU2NlbmUnKSBhcyBXb3Jrc2hvcFNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmICh3b3Jrc2hvcCkge1xuICAgICAgd29ya3Nob3Auc2NlbmUuc3RhcnQoJ1dvcmtzaG9wU2NlbmUnLCB7IG1vZGUsIGxldmVsSW5kZXggfSk7XG4gICAgfVxuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBnYW1lSGFuZGxlO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyNGNEYwRTgnLFxuICBhbnRpYWxpYXM6IHRydWUsXG4gIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgcmVuZGVyOiB7XG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB3aWR0aDogJzEwMCUnLFxuICAgIGhlaWdodDogJzEwMCUnLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgV29ya3Nob3BTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEdyYWNlZnVsIFdlYkdMIGNvbnRleHQgbG9zcyBoYW5kbGluZ1xuZ2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjRjRGMEU4Jyk7XG5cbiAgICBjb25zdCBsb2FkaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdQcmVwYXJpbmcgdGhlIEdhbGxlcnkuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzNCMzYzMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxvYWRpbmdUZXh0LmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2FsbGVyeV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZ2FsbGVyeV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmJvcl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvaGFyYm9yX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXJ0aXN0X2xhZGRlcicsICdhc3NldHMvc3ByaXRlcy9hcnRpc3RfbGFkZGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2VpZ2h0XzFrZycsICdhc3NldHMvc3ByaXRlcy93ZWlnaHRfMWtnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2VpZ2h0XzJrZycsICdhc3NldHMvc3ByaXRlcy93ZWlnaHRfMmtnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2VpZ2h0XzNrZycsICdhc3NldHMvc3ByaXRlcy93ZWlnaHRfM2tnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2VpZ2h0XzVrZycsICdhc3NldHMvc3ByaXRlcy93ZWlnaHRfNWtnLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBmb250c1Byb21pc2UgPVxuICAgICAgdHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cz8ucmVhZHlcbiAgICAgICAgPyBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBQcm9taXNlLmFsbChbbG9hZFNhdmVEYXRhKCksIGZvbnRzUHJvbWlzZV0pLnRoZW4oKFtzYXZlXSkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnNldE11dGVkKHNhdmUubXV0ZWQsIGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLnNjZW5lICYmIHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0Jvb3RTY2VuZScpKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2tpbmV0aWNfZXF1aWxpYnJpdW1fc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICB1bmxvY2tlZExldmVsOiAxLFxuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICBjYWxpcGVyc1VubG9ja2VkOiBmYWxzZSxcbiAgbXV0ZWQ6IGZhbHNlLFxuICBiZXN0U2NvcmU6IDAsXG59O1xuXG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nKTogdW5rbm93biB8IG51bGwge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCByYXcgPSBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGNvbXBsZXRlZExldmVsczogW10gfTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IHVubG9ja2VkID0gTnVtYmVyLmlzRmluaXRlKG9iai51bmxvY2tlZExldmVsIGFzIG51bWJlcilcbiAgICA/IE1hdGgubWF4KDEsIE1hdGgubWluKDYsIE1hdGguZmxvb3Iob2JqLnVubG9ja2VkTGV2ZWwgYXMgbnVtYmVyKSkpXG4gICAgOiBERUZBVUxUX1NBVkUudW5sb2NrZWRMZXZlbDtcbiAgY29uc3QgY29tcGxldGVkID0gQXJyYXkuaXNBcnJheShvYmouY29tcGxldGVkTGV2ZWxzKVxuICAgID8gKG9iai5jb21wbGV0ZWRMZXZlbHMgYXMgdW5rbm93bltdKVxuICAgICAgICAuZmlsdGVyKChuKTogbiBpcyBudW1iZXIgPT4gdHlwZW9mIG4gPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShuKSlcbiAgICAgICAgLm1hcCgobikgPT4gTWF0aC5mbG9vcihuKSlcbiAgICA6IFtdO1xuICBjb25zdCBiZXN0U2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSBhcyBudW1iZXIpXG4gICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5iZXN0U2NvcmUgYXMgbnVtYmVyKSlcbiAgICA6IDA7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkTGV2ZWw6IHVubG9ja2VkLFxuICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbShuZXcgU2V0KGNvbXBsZXRlZCkpLFxuICAgIGNhbGlwZXJzVW5sb2NrZWQ6IEJvb2xlYW4ob2JqLmNhbGlwZXJzVW5sb2NrZWQpLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gICAgYmVzdFNjb3JlLFxuICB9O1xufVxuXG5sZXQgY2FjaGVkU2F2ZTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSwgY29tcGxldGVkTGV2ZWxzOiBbXSB9O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FjaGVkU2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICB0cnkge1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDEyMDApKSxcbiAgICAgIF0pO1xuICAgICAgY2FjaGVkU2F2ZSA9IGh5ZHJhdGVTYXZlKHJhdyk7XG4gICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbCBmYWxsYmFja1xuICB9XG4gIGNhY2hlZFNhdmUgPSBoeWRyYXRlU2F2ZShyZWFkTG9jYWxGYWxsYmFjayhTQVZFX0tFWSkpO1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShuZXh0OiBQYXJ0aWFsPFNhdmVEYXRhPik6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY2FjaGVkU2F2ZSA9IGh5ZHJhdGVTYXZlKHsgLi4uY2FjaGVkU2F2ZSwgLi4ubmV4dCB9KTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gICAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhbmQgZmFsbCBiYWNrXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjayhTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoIXN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gKCkgPT4ge307XG4gIH1cbiAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgW1NBVkVfS0VZXTogaHlkcmF0ZVNhdmUoZ2V0U25hcHNob3QoKSksXG4gICAgfSksXG4gICAgeyBpbnRlcnZhbE1zOiAxMDAwMCB9XG4gICk7XG59XG4iLCAiaW1wb3J0IHsgcGVyc2lzdFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJvbGxBdCA9IDA7XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuLCBwZXJzaXN0ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgdGhpcy5iZ21FbC5tdXRlZCA9IG11dGVkO1xuICAgICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtRWwucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHBlcnNpc3QpIHtcbiAgICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHsgbXV0ZWQgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkLCB0cnVlKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtRWwpIHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9nYWxsZXJ5X2FtYmllbnQubXAzJyk7XG4gICAgICB0aGlzLmJnbUVsLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSAwLjI4O1xuICAgICAgdGhpcy5iZ21FbC5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbUVsLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5jdHg7XG4gIH1cblxuICAvLyBTdWJ0bGUgYnJhc3MgY2xpbmsgd2hlbiBwbGFjaW5nIGEgY291bnRlcndlaWdodFxuICBwdWJsaWMgcGxheVBsYWNlV2VpZ2h0KG1hc3M6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gbWFzcyA9PT0gMSA/IDg4MCA6IG1hc3MgPT09IDIgPyA3NDAgOiBtYXNzID09PSAzID8gNjIyIDogNTIzO1xuXG4gICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MxLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYzEuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoYmFzZUZyZXEgKiAwLjk2LCBub3cgKyAwLjE2KTtcblxuICAgIG9zYzIudHlwZSA9ICdzaW5lJztcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIDIuNDEsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjIyKTtcblxuICAgIG9zYzEuY29ubmVjdChnYWluKTtcbiAgICBvc2MyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjI0KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4yNCk7XG4gIH1cblxuICAvLyBTb2Z0IGxpZnQgLyB1bmhvb2sgc291bmRcbiAgcHVibGljIHBsYXlSZW1vdmVXZWlnaHQoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5lbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDUyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjgwLCBub3cgKyAwLjEpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDYsIG5vdyArIDAuMDEpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4xMik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMyk7XG4gIH1cblxuICAvLyBHbGFzc3kgU2NhbmRpbmF2aWFuIHdpbmQtY2hpbWUgaGFybW9uaWMgd2hlbiBhIHBpdm90IHNldHRsZXMgaW50byBlcXVpbGlicml1bVxuICBwdWJsaWMgcGxheUVxdWlsaWJyaXVtQ2hpbWUodGllckluZGV4ID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIC8vIEx5ZGlhbiBwZW50YXRvbmljIGNoaW1lIGZyZXF1ZW5jaWVzIChDNiwgRDYsIEU2LCBGIzYsIEc2LCBCNilcbiAgICBjb25zdCBzY2FsZSA9IFsxMDQ2LjUsIDExNzQuNjYsIDEzMTguNTEsIDE0NzkuOTgsIDE1NjcuOTgsIDE5NzUuNTNdO1xuICAgIGNvbnN0IHJvb3QgPSBzY2FsZVt0aWVySW5kZXggJSBzY2FsZS5sZW5ndGhdO1xuICAgIGNvbnN0IG92ZXJ0b25lcyA9IFsxLCAyLjAsIDIuNzU2XTtcblxuICAgIG92ZXJ0b25lcy5mb3JFYWNoKChtdWx0LCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUocm9vdCAqIG11bHQsIG5vdyArIGkgKiAwLjAyNSk7XG4gICAgICBjb25zdCBwZWFrID0gaSA9PT0gMCA/IDAuMDg1IDogaSA9PT0gMSA/IDAuMDM1IDogMC4wMTg7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBpICogMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWssIG5vdyArIGkgKiAwLjAyNSArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMS4zNSAtIGkgKiAwLjI1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQobm93ICsgaSAqIDAuMDI1KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDEuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQ2VsZWJyYXRvcnkgZ2xhc3N5IGFycGVnZ2lvIHdoZW4gYWxsIHBpdm90cyBhY2hpZXZlIHJvdGF0aW9uYWwgZXF1aWxpYnJpdW1cbiAgcHVibGljIHBsYXlMZXZlbENsZWFyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDk4Ny43NywgMTMxOC41MV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wODU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIG9zYzIudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMiwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDg1LCB0ICsgMC4wMTgpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMS40KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvc2MyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYzIuc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMS40NSk7XG4gICAgICBvc2MyLnN0b3AodCArIDEuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gU29mdCBhaXJ5IHdob29zaCB3aGVuIGEgd2luZCBndXN0IGJlZ2luc1xuICBwdWJsaWMgcGxheVdpbmRHdXN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGR1ciA9IDEuNjtcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIGR1cik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogMC42O1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSg1ODAsIG5vdyArIGR1ciAqIDAuNDUpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMjQwLCBub3cgKyBkdXIpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS44O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNzUsIG5vdyArIGR1ciAqIDAuMzUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgZHVyKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG4gICAgbm9pc2Uuc3RvcChub3cgKyBkdXIgKyAwLjA1KTtcbiAgfVxuXG4gIC8vIENyaXNwIHByZWNpc2lvbiBjYWxpcGVyIGNsaWNrXG4gIHB1YmxpYyBwbGF5Q2FsaXBlckNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc3F1YXJlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE2MDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDkwMCwgbm93ICsgMC4wMzUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDQ1LCBub3cgKyAwLjAwNCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA0KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA0NSk7XG4gIH1cblxuICAvLyBHZW50bGUgd29vZGVuIGNhc3RlciBjbGljayB3aGVuIHJvbGxpbmcgdGhlIGxhZGRlclxuICBwdWJsaWMgcGxheUxhZGRlclJvbGwoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5lbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3dNcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGlmIChub3dNcyAtIHRoaXMubGFzdFJvbGxBdCA8IDE2MCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFJvbGxBdCA9IG5vd01zO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE3NSwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEwLCBub3cgKyAwLjA1KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjAyNSwgbm93ICsgMC4wMDYpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4wNik7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNjUpO1xuICB9XG5cbiAgLy8gU29mdCBsb3cgd2FybmluZyB0aHVkIG9uIHRvcHBsZVxuICBwdWJsaWMgcGxheVRvcHBsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjEwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4NSwgbm93ICsgMC4zNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMSwgbm93ICsgMC4wMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjM4KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjQpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZE1hbmFnZXIgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBHYW1lTW9kZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFdPUktTSE9QX0xFVkVMUyB9IGZyb20gJy4uL2xldmVscy9sZXZlbERhdGEnO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbW9iaWxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlY29yV2VpZ2h0czogQXJyYXk8e1xuICAgIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgIHRpZXI6IDAgfCAxO1xuICAgIG9mZnNldDogbnVtYmVyO1xuICB9PiA9IFtdO1xuICBwcml2YXRlIGFydGlzdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB1aUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmRlY29yV2VpZ2h0cyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNGNEYwRTgnKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgfVxuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnYWxsZXJ5X2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tb2JpbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gTGl2ZSBkZWNvcmF0aXZlIGhhbmdpbmcga2luZXRpYyBtb2JpbGUgd2VpZ2h0c1xuICAgIGNvbnN0IHdBID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dlaWdodF8za2cnKS5zZXRPcmlnaW4oMC41LCAwLjA4KTtcbiAgICBjb25zdCB3QiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3ZWlnaHRfMmtnJykuc2V0T3JpZ2luKDAuNSwgMC4wOCk7XG4gICAgY29uc3Qgd0MgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd2VpZ2h0XzFrZycpLnNldE9yaWdpbigwLjUsIDAuMDgpO1xuICAgIGNvbnN0IHdEID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dlaWdodF81a2cnKS5zZXRPcmlnaW4oMC41LCAwLjA4KTtcbiAgICB0aGlzLmRlY29yV2VpZ2h0cyA9IFtcbiAgICAgIHsgc3ByaXRlOiB3QSwgdGllcjogMCwgb2Zmc2V0OiAxLjAgfSxcbiAgICAgIHsgc3ByaXRlOiB3QiwgdGllcjogMSwgb2Zmc2V0OiAtMS4wIH0sXG4gICAgICB7IHNwcml0ZTogd0MsIHRpZXI6IDEsIG9mZnNldDogMS4wIH0sXG4gICAgICB7IHNwcml0ZTogd0QsIHRpZXI6IDAsIG9mZnNldDogLTAuNDUgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5hcnRpc3RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXJ0aXN0X2xhZGRlcicpLnNldE9yaWdpbigwLjUsIDAuOTkpO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJ1aWxkVUkoKTtcbiAgICB0aGlzLmxheW91dCgpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHF1aWNrLXN0YXJ0XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLmxhdW5jaE1vZGUoJ3dvcmtzaG9wJywgMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5sYXVuY2hNb2RlKCd3b3Jrc2hvcCcsIDEpKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5zY2VuZS5pc0FjdGl2ZSgnVGl0bGVTY2VuZScpKSByZXR1cm47XG4gICAgdGhpcy51aUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5idWlsZFVJKCk7XG4gICAgdGhpcy5sYXlvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gaGVpZ2h0IDwgNTAwIHx8IHdpZHRoIDwgNzYwO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG5cbiAgICAvLyBTb2Z0IFNjYW5kaW5hdmlhbiBhcmNoaXRlY3R1cmFsIHNjcmltIGJlaGluZCB0aXRsZSBibG9jayBmb3IgcHJpc3RpbmUgY29udHJhc3RcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHdpZHRoIC0gNDAsIGlzQ29tcGFjdCA/IDU0MCA6IDYyMCk7XG4gICAgY29uc3QgY2FyZEggPSBpc0NvbXBhY3QgPyAyNjYgOiAzNDQ7XG4gICAgY29uc3QgY2FyZFkgPSBpc0NvbXBhY3QgPyBoZWlnaHQgKiAwLjU2IDogaGVpZ2h0ICogMC41ODtcblxuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHhmYWY3ZjEsIDAuOTEpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY2FyZFkgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHBsYXRlLmxpbmVTdHlsZSgyLCAweGM5YTQ1YywgMC44NSk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAvLyBTdWJ0bGUgaW5uZXIgaGFpcmxpbmUgZnJhbWVcbiAgICBwbGF0ZS5saW5lU3R5bGUoMSwgMHhkOGNkYjgsIDAuNyk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA3LCBjYXJkWSAtIGNhcmRIIC8gMiArIDcsIGNhcmRXIC0gMTQsIGNhcmRIIC0gMTQsIDExKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChwbGF0ZSk7XG5cbiAgICAvLyBLaWNrZXIgbGFiZWxcbiAgICBjb25zdCBraWNrZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGNhcmRZIC0gY2FyZEggLyAyICsgKGlzQ29tcGFjdCA/IDI2IDogMzYpLCAnU0VFU0FXIFRPUlFVRSBXT1JLU0hPUCAgXHUwMEI3ICBcdTAzQzQgPSByRiBzaW4gXHUwM0I4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vQm9sZCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjOEM2RDMyJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMS41LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChraWNrZXIpO1xuXG4gICAgLy8gTWFpbiBUaXRsZVxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjYXJkWSAtIGNhcmRIIC8gMiArIChpc0NvbXBhY3QgPyA2MiA6IDg0KSwgJ0tJTkVUSUMgRVFVSUxJQlJJVU0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbEJvbGQsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICczMnB4JyA6ICc0NnB4JyxcbiAgICAgICAgY29sb3I6ICcjMjMyMDFDJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodGl0bGUpO1xuXG4gICAgLy8gU3VidGl0bGVcbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGNhcmRZIC0gY2FyZEggLyAyICsgKGlzQ29tcGFjdCA/IDk4IDogMTI4KSxcbiAgICAgICAgJ0hhbmcgYnJhc3MgYXJ0IG1vYmlsZXMgJiBoYXJib3IgY3JhbmVzIGluIHJvdGF0aW9uYWwgZXF1aWxpYnJpdW0uJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1QzU0NDknLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSA1NiB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoc3VidGl0bGUpO1xuXG4gICAgLy8gTW9kZSBTZWxlY3RvciBCdXR0b25zXG4gICAgY29uc3QgYnRuWSA9IGNhcmRZICsgKGlzQ29tcGFjdCA/IDEyIDogMjApO1xuICAgIGNvbnN0IGJ0blcgPSBpc0NvbXBhY3QgPyAyMTUgOiAyNDQ7XG4gICAgY29uc3QgYnRuSCA9IGlzQ29tcGFjdCA/IDQ4IDogNTQ7XG4gICAgY29uc3QgZ2FwID0gMTg7XG5cbiAgICB0aGlzLmNyZWF0ZUJ1dHRvbihcbiAgICAgIGN4IC0gYnRuVyAvIDIgLSBnYXAgLyAyLFxuICAgICAgYnRuWSxcbiAgICAgIGJ0blcsXG4gICAgICBidG5ILFxuICAgICAgJ1dPUktTSE9QIExFVkVMUycsXG4gICAgICAweDJmNGQ3YSxcbiAgICAgIDB4M2I2MDk2LFxuICAgICAgJyNGQUY3RjEnLFxuICAgICAgKCkgPT4gdGhpcy5sYXVuY2hNb2RlKCd3b3Jrc2hvcCcsIE1hdGgubWluKHNhdmUudW5sb2NrZWRMZXZlbCwgV09SS1NIT1BfTEVWRUxTLmxlbmd0aCkpXG4gICAgKTtcblxuICAgIHRoaXMuY3JlYXRlQnV0dG9uKFxuICAgICAgY3ggKyBidG5XIC8gMiArIGdhcCAvIDIsXG4gICAgICBidG5ZLFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICAnV0FSTVVQIFNBTkRCT1gnLFxuICAgICAgMHhjODZkNTEsXG4gICAgICAweGQ5N2Q2MCxcbiAgICAgICcjRkFGN0YxJyxcbiAgICAgICgpID0+IHRoaXMubGF1bmNoTW9kZSgnc2FuZGJveCcsIDApXG4gICAgKTtcblxuICAgIC8vIFF1aWNrIExldmVsIFNlbGVjdG9yIFJvdyAoMDEgLSAwNilcbiAgICBjb25zdCByb3dZID0gYnRuWSArIChpc0NvbXBhY3QgPyA1NiA6IDc0KTtcbiAgICBjb25zdCByb3dMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgcm93WSAtIChpc0NvbXBhY3QgPyAyMCA6IDI0KSwgJ0RJUkVDVCBTVEFHRSBTRUxFQ1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM3QTcwNjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChyb3dMYWJlbCk7XG5cbiAgICBjb25zdCBwaWxsVyA9IGlzQ29tcGFjdCA/IDUyIDogNjI7XG4gICAgY29uc3QgcGlsbEggPSBpc0NvbXBhY3QgPyAzMiA6IDM2O1xuICAgIGNvbnN0IHBpbGxHYXAgPSBpc0NvbXBhY3QgPyA4IDogMTI7XG4gICAgY29uc3QgdG90YWxXID0gV09SS1NIT1BfTEVWRUxTLmxlbmd0aCAqIHBpbGxXICsgKFdPUktTSE9QX0xFVkVMUy5sZW5ndGggLSAxKSAqIHBpbGxHYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSB0b3RhbFcgLyAyICsgcGlsbFcgLyAyO1xuXG4gICAgV09SS1NIT1BfTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBweCA9IHN0YXJ0WCArIGlkeCAqIChwaWxsVyArIHBpbGxHYXApO1xuICAgICAgY29uc3QgY29tcGxldGVkID0gc2F2ZS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmluZGV4KTtcbiAgICAgIGNvbnN0IGZpbGwgPSBjb21wbGV0ZWQgPyAweDQ2NmI1YSA6IGx2bC50aGVtZSA9PT0gJ2hhcmJvcicgPyAweGU1ZWNmMiA6IDB4ZWZlOGRhO1xuICAgICAgY29uc3QgYm9yZGVyID0gY29tcGxldGVkID8gMHgzNjU0NDYgOiAweGM5YTQ1YztcbiAgICAgIGNvbnN0IHRleHRDb2wgPSBjb21wbGV0ZWQgPyAnI0ZBRjdGMScgOiAnIzMyMkQyNyc7XG4gICAgICBjb25zdCBsYWJlbCA9IGNvbXBsZXRlZCA/IGAwJHtsdmwuaW5kZXh9IFx1MjcxM2AgOiBgMCR7bHZsLmluZGV4fWA7XG4gICAgICB0aGlzLmNyZWF0ZVBpbGwocHgsIHJvd1kgKyA2LCBwaWxsVywgcGlsbEgsIGxhYmVsLCBmaWxsLCBib3JkZXIsIHRleHRDb2wsICgpID0+XG4gICAgICAgIHRoaXMubGF1bmNoTW9kZSgnd29ya3Nob3AnLCBsdmwuaW5kZXgpXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IEF1ZGlvIE11dGUgVG9nZ2xlXG4gICAgY29uc3QgbXV0ZVggPSB3aWR0aCAtIDIyO1xuICAgIGNvbnN0IG11dGVZID0gMjI7XG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3TXV0ZSA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgbXV0ZUJnLmNsZWFyKCk7XG4gICAgICBtdXRlQmcuZmlsbFN0eWxlKGhvdmVyID8gMHhlZmU4ZGEgOiAweGZhZjdmMSwgMC45Mik7XG4gICAgICBtdXRlQmcuZmlsbFJvdW5kZWRSZWN0KG11dGVYIC0gOTYsIG11dGVZLCA5NiwgMzgsIDEwKTtcbiAgICAgIG11dGVCZy5saW5lU3R5bGUoMS41LCAweGM5YTQ1YywgMC45KTtcbiAgICAgIG11dGVCZy5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIDk2LCBtdXRlWSwgOTYsIDM4LCAxMCk7XG4gICAgfTtcbiAgICBkcmF3TXV0ZShmYWxzZSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQobXV0ZUJnKTtcblxuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobXV0ZVggLSA0OCwgbXV0ZVkgKyAxOSwgc291bmRNYW5hZ2VyLmlzTXV0ZWQoKSA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vQm9sZCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjM0IzNjMwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodGhpcy5tdXRlQnRuVGV4dCk7XG5cbiAgICBjb25zdCBtdXRlWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZShtdXRlWCAtIDQ4LCBtdXRlWSArIDE5LCA5NiwgNDQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIG11dGVab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdNdXRlKHRydWUpKTtcbiAgICBtdXRlWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdNdXRlKGZhbHNlKSk7XG4gICAgbXV0ZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ0FVRElPIE9GRicgOiAnQVVESU8gT04nKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChtdXRlWm9uZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGhvdmVyQ29sb3I6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoZmlsbDogbnVtYmVyLCBwcmVzc2VkID0gZmFsc2UpID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGR5ID0gcHJlc3NlZCA/IDIgOiAwO1xuICAgICAgZy5maWxsU3R5bGUoMHgyMzIwMWMsIDAuMTQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIgKyA0LCB3LCBoLCAxMCk7XG4gICAgICBnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggLSB3IC8gMiwgeSAtIGggLyAyICsgZHksIHcsIGgsIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhlYWQ0OWIsIDAuNjUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIgKyAxLCB5IC0gaCAvIDIgKyAxICsgZHksIHcgLSAyLCBoIC0gMiwgOSk7XG4gICAgfTtcbiAgICBkcmF3KGNvbG9yKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vQm9sZCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSh4LCB5LCB3LCBNYXRoLm1heChoLCA0NCkpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB6b25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcoaG92ZXJDb2xvcikpO1xuICAgIHpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGNvbG9yKSk7XG4gICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBkcmF3KGhvdmVyQ29sb3IsIHRydWUpO1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9jaygpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXlDYWxpcGVyQ2xpY2soKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlDb250YWluZXIuYWRkKFtnLCB0eHQsIHpvbmVdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGlsbChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgYm9yZGVyOiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBnLmZpbGxTdHlsZShob3ZlciA/IDB4YzlhNDVjIDogZmlsbCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIGJvcmRlciwgMC45KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDgpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCB6b25lID0gdGhpcy5hZGQuem9uZSh4LCB5LCBNYXRoLm1heCh3LCA0NCksIE1hdGgubWF4KGgsIDQ0KSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2soKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5Q2FsaXBlckNsaWNrKCk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW2csIHR4dCwgem9uZV0pO1xuICB9XG5cbiAgcHVibGljIGxhdW5jaE1vZGUobW9kZTogR2FtZU1vZGUsIGxldmVsSW5kZXggPSAxKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnV29ya3Nob3BTY2VuZScsIHsgbW9kZSwgbGV2ZWxJbmRleCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod2lkdGggLyB0aGlzLmJnLndpZHRoLCBoZWlnaHQgLyB0aGlzLmJnLmhlaWdodCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgY29uc3QgZmxvb3JZID0gaGVpZ2h0ICogMC45MjtcbiAgICBjb25zdCBhcnRpc3RIID0gTWF0aC5taW4oaGVpZ2h0ICogMC40MiwgMjYwKTtcbiAgICBjb25zdCBhcnRpc3RTY2FsZSA9IGFydGlzdEggLyA1MTI7XG4gICAgdGhpcy5hcnRpc3RTcHJpdGVcbiAgICAgIC5zZXRTY2FsZShhcnRpc3RTY2FsZSlcbiAgICAgIC5zZXRQb3NpdGlvbihNYXRoLm1heCg4NCwgd2lkdGggKiAwLjEzKSwgZmxvb3JZKTtcblxuICAgIGNvbnN0IHdTY2FsZSA9IE1hdGgubWluKHdpZHRoIC8gMTI4MCwgaGVpZ2h0IC8gNzIwKSAqIDAuMjI7XG4gICAgdGhpcy5kZWNvcldlaWdodHMuZm9yRWFjaCgoZCkgPT4gZC5zcHJpdGUuc2V0U2NhbGUoTWF0aC5tYXgoMC4xNCwgd1NjYWxlKSkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuZHJhd0FtYmllbnRNb2JpbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FtYmllbnRNb2JpbGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGcgPSB0aGlzLm1vYmlsZUdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41O1xuICAgIGNvbnN0IHRvcFkgPSAwO1xuICAgIGNvbnN0IHBpdm90WSA9IGhlaWdodCAqIDAuMTE7XG4gICAgY29uc3QgYXJtSGFsZiA9IE1hdGgubWluKHdpZHRoICogMC4yNCwgMjQwKTtcbiAgICBjb25zdCBhbmdsZTAgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjg1KSAqIDAuMDc1O1xuXG4gICAgLy8gQ2VpbGluZyBzdXNwZW5zaW9uIHdpcmVcbiAgICBnLmxpbmVTdHlsZSgyLCAweDhiNmIyZSwgMC43NSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCwgdG9wWSwgY3gsIHBpdm90WSk7XG5cbiAgICAvLyBNYWluIGJyYXNzIHJvZFxuICAgIGNvbnN0IGx4ID0gY3ggLSBNYXRoLmNvcyhhbmdsZTApICogYXJtSGFsZjtcbiAgICBjb25zdCBseSA9IHBpdm90WSAtIE1hdGguc2luKGFuZ2xlMCkgKiBhcm1IYWxmO1xuICAgIGNvbnN0IHJ4ID0gY3ggKyBNYXRoLmNvcyhhbmdsZTApICogYXJtSGFsZjtcbiAgICBjb25zdCByeSA9IHBpdm90WSArIE1hdGguc2luKGFuZ2xlMCkgKiBhcm1IYWxmO1xuXG4gICAgZy5saW5lU3R5bGUoNiwgMHg4YjZiMmUsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4obHgsIGx5ICsgMS41LCByeCwgcnkgKyAxLjUpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4YzlhNDVjLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGx4LCBseSwgcngsIHJ5KTtcblxuICAgIC8vIFBpdm90IGdsb3dcbiAgICBnLmZpbGxTdHlsZSgweGVhZDQ5YiwgMC40KTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIHBpdm90WSwgMTMpO1xuICAgIGcuZmlsbFN0eWxlKDB4YzlhNDVjLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3gsIHBpdm90WSwgNik7XG5cbiAgICAvLyBTdWItdGllciBoYW5naW5nIGZyb20gbGVmdCBlbmRcbiAgICBjb25zdCBzdWJMZW4gPSBoZWlnaHQgKiAwLjA5NTtcbiAgICBjb25zdCBzdWJYID0gbHg7XG4gICAgY29uc3Qgc3ViWSA9IGx5ICsgc3ViTGVuO1xuICAgIGNvbnN0IHN1YkhhbGYgPSBhcm1IYWxmICogMC40ODtcbiAgICBjb25zdCBhbmdsZTEgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjE1ICsgMS4yKSAqIDAuMTE7XG5cbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4OGI2YjJlLCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4obHgsIGx5LCBzdWJYLCBzdWJZKTtcblxuICAgIGNvbnN0IHNseCA9IHN1YlggLSBNYXRoLmNvcyhhbmdsZTEpICogc3ViSGFsZjtcbiAgICBjb25zdCBzbHkgPSBzdWJZIC0gTWF0aC5zaW4oYW5nbGUxKSAqIHN1YkhhbGY7XG4gICAgY29uc3Qgc3J4ID0gc3ViWCArIE1hdGguY29zKGFuZ2xlMSkgKiBzdWJIYWxmO1xuICAgIGNvbnN0IHNyeSA9IHN1YlkgKyBNYXRoLnNpbihhbmdsZTEpICogc3ViSGFsZjtcblxuICAgIGcubGluZVN0eWxlKDQsIDB4YzlhNDVjLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHNseCwgc2x5LCBzcngsIHNyeSk7XG4gICAgZy5maWxsU3R5bGUoMHhjOWE0NWMsIDEpO1xuICAgIGcuZmlsbENpcmNsZShzdWJYLCBzdWJZLCA1KTtcblxuICAgIC8vIFBvc2l0aW9uIGRlY29yYXRpdmUgaGFuZ2luZyB3ZWlnaHRzXG4gICAgY29uc3QgW3dSaWdodCwgd1N1YkwsIHdTdWJSLCB3TWlkXSA9IHRoaXMuZGVjb3JXZWlnaHRzO1xuICAgIGNvbnN0IGhhbmdEcm9wID0gMjY7XG4gICAgaWYgKHdSaWdodCkge1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweDhiNmIyZSwgMC42NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHJ4LCByeSwgcngsIHJ5ICsgaGFuZ0Ryb3ApO1xuICAgICAgd1JpZ2h0LnNwcml0ZS5zZXRQb3NpdGlvbihyeCwgcnkgKyBoYW5nRHJvcCkuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS4zKSAqIDAuMDUpO1xuICAgIH1cbiAgICBpZiAod01pZCkge1xuICAgICAgY29uc3QgbXggPSBjeCAtIE1hdGguY29zKGFuZ2xlMCkgKiAoYXJtSGFsZiAqIDAuNDIpO1xuICAgICAgY29uc3QgbXkgPSBwaXZvdFkgLSBNYXRoLnNpbihhbmdsZTApICogKGFybUhhbGYgKiAwLjQyKTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHg4YjZiMmUsIDAuNjUpO1xuICAgICAgZy5saW5lQmV0d2VlbihteCwgbXksIG14LCBteSArIGhhbmdEcm9wKTtcbiAgICAgIHdNaWQuc3ByaXRlLnNldFBvc2l0aW9uKG14LCBteSArIGhhbmdEcm9wKS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjEgKyAwLjUpICogMC4wNCk7XG4gICAgfVxuICAgIGlmICh3U3ViTCkge1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweDhiNmIyZSwgMC42NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHNseCwgc2x5LCBzbHgsIHNseSArIGhhbmdEcm9wICogMC44KTtcbiAgICAgIHdTdWJMLnNwcml0ZS5zZXRQb3NpdGlvbihzbHgsIHNseSArIGhhbmdEcm9wICogMC44KS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjUpICogMC4wNik7XG4gICAgfVxuICAgIGlmICh3U3ViUikge1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweDhiNmIyZSwgMC42NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHNyeCwgc3J5LCBzcngsIHNyeSArIGhhbmdEcm9wICogMC44KTtcbiAgICAgIHdTdWJSLnNwcml0ZS5zZXRQb3NpdGlvbihzcngsIHNyeSArIGhhbmdEcm9wICogMC44KS5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQgKyAxKSAqIDAuMDYpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0FOREJPWF9MRVZFTDogTGV2ZWxDb25maWcgPSB7XG4gIGlkOiAnc2FuZGJveCcsXG4gIGluZGV4OiAwLFxuICB0aXRsZTogJ1dhcm11cCBTdHVkaW8nLFxuICBzdWJ0aXRsZTogJ0NhbG0gdHdvLXRpZXIgcHJhY3RpY2Ugc3RhbmQgXHUyMDE0IGV4cGVyaW1lbnQgZnJlZWx5IHdpdGggdG9ycXVlJyxcbiAgaGludDogJ0hhbmcgd2VpZ2h0cyBhdCBkaWZmZXJlbnQgZGlzdGFuY2VzIChyKS4gTm90aWNlIGhvdyBcdTAzQzQgPSByIFx1MDBENyBGIGJhbGFuY2VzIGVhY2ggYnJhc3Mgcm9kIScsXG4gIHRoZW1lOiAnZ2FsbGVyeScsXG4gIG1vZGU6ICdzYW5kYm94JyxcbiAgY2FsaXBlcnNJbmNsdWRlZDogdHJ1ZSxcbiAgd2luZDogeyBlbmFibGVkOiBmYWxzZSwgaW50ZXJ2YWxTZWM6IDk5LCBkdXJhdGlvblNlYzogMCwgc3RyZW5ndGg6IDAgfSxcbiAgdHJheVdlaWdodHM6IFsxLCAyLCAzLCA1XSxcbiAgYmVhbXM6IFtcbiAgICB7XG4gICAgICBpZDogJ21haW4nLFxuICAgICAgbGFiZWw6ICdVcHBlciBSb2QnLFxuICAgICAgcGFyZW50QmVhbUlkOiBudWxsLFxuICAgICAgcGFyZW50U2xvdDogbnVsbCxcbiAgICAgIGNhYmxlTGVuZ3RoOiA5MixcbiAgICAgIGxlZnRVbml0czogLTQsXG4gICAgICByaWdodFVuaXRzOiA0LFxuICAgICAgZml4ZWRXZWlnaHRzOiBbeyBzbG90OiAzLCBtYXNzOiAyIH1dLCAvLyArNjAgTlx1MDBCN21cbiAgICB9LFxuICAgIHtcbiAgICAgIGlkOiAnc3ViX2xlZnQnLFxuICAgICAgbGFiZWw6ICdMb3dlciBUaWVyJyxcbiAgICAgIHBhcmVudEJlYW1JZDogJ21haW4nLFxuICAgICAgcGFyZW50U2xvdDogLTIsXG4gICAgICBjYWJsZUxlbmd0aDogMTA2LFxuICAgICAgbGVmdFVuaXRzOiAtMyxcbiAgICAgIHJpZ2h0VW5pdHM6IDMsXG4gICAgICBmaXhlZFdlaWdodHM6IFt7IHNsb3Q6IC0yLCBtYXNzOiAxIH1dLCAvLyAtMjAgTlx1MDBCN21cbiAgICB9LFxuICBdLFxufTtcblxuZXhwb3J0IGNvbnN0IFdPUktTSE9QX0xFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnbGV2ZWxfMScsXG4gICAgaW5kZXg6IDEsXG4gICAgdGl0bGU6ICcwMSBcdTAwQjcgR2FsbGVyeSBDYW50aWxldmVyJyxcbiAgICBzdWJ0aXRsZTogJ0JhbGFuY2UgYSBzaW5nbGUgYnJhc3Mgcm9kIGluIHJvdGF0aW9uYWwgZXF1aWxpYnJpdW0nLFxuICAgIGhpbnQ6ICdUb3JxdWUgXHUwM0M0ID0gciBcdTAwRDcgRi4gQSAzIGtnIGV4aGliaXQgYXQgKzIgbSAoKzYwIE5cdTAwQjdtKSBiYWxhbmNlcyB3aXRoIDIga2cgYXQgXHUyMjEyMyBtIChcdTIyMTI2MCBOXHUwMEI3bSkuJyxcbiAgICB0aGVtZTogJ2dhbGxlcnknLFxuICAgIG1vZGU6ICd3b3Jrc2hvcCcsXG4gICAgd2luZDogeyBlbmFibGVkOiBmYWxzZSwgaW50ZXJ2YWxTZWM6IDk5LCBkdXJhdGlvblNlYzogMCwgc3RyZW5ndGg6IDAgfSxcbiAgICB0cmF5V2VpZ2h0czogWzIsIDEsIDNdLFxuICAgIGJlYW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFpbicsXG4gICAgICAgIGxhYmVsOiAnR2FsbGVyeSBSb2QnLFxuICAgICAgICBwYXJlbnRCZWFtSWQ6IG51bGwsXG4gICAgICAgIHBhcmVudFNsb3Q6IG51bGwsXG4gICAgICAgIGNhYmxlTGVuZ3RoOiAxMjAsXG4gICAgICAgIGxlZnRVbml0czogLTQsXG4gICAgICAgIHJpZ2h0VW5pdHM6IDQsXG4gICAgICAgIGZpeGVkV2VpZ2h0czogW3sgc2xvdDogMiwgbWFzczogMyB9XSwgLy8gKzYwIE5cdTAwQjdtXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xldmVsXzInLFxuICAgIGluZGV4OiAyLFxuICAgIHRpdGxlOiAnMDIgXHUwMEI3IER1YWwtVGllciBNb2JpbGUnLFxuICAgIHN1YnRpdGxlOiAnQmFsYW5jZSB0aGUgbG93ZXIgdGllciBmaXJzdCBcdTIwMTQgaXRzIHRvdGFsIG1hc3MgcHVsbHMgb24gdGhlIHVwcGVyIHJvZCEnLFxuICAgIGhpbnQ6ICdMb3dlciB0aWVyIG5lZWRzICs2MCBOXHUwMEI3bSAoMyBrZyBhdCArMiBtKS4gSXRzIDUga2cgdG90YWwgcHVsbHMgXHUyMjEyMTAwIE5cdTAwQjdtIG9uIHRoZSB1cHBlciByb2QhJyxcbiAgICB0aGVtZTogJ2dhbGxlcnknLFxuICAgIG1vZGU6ICd3b3Jrc2hvcCcsXG4gICAgd2luZDogeyBlbmFibGVkOiBmYWxzZSwgaW50ZXJ2YWxTZWM6IDk5LCBkdXJhdGlvblNlYzogMCwgc3RyZW5ndGg6IDAgfSxcbiAgICB0cmF5V2VpZ2h0czogWzMsIDIsIDEsIDFdLFxuICAgIGJlYW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbWFpbicsXG4gICAgICAgIGxhYmVsOiAnVXBwZXIgUm9kJyxcbiAgICAgICAgcGFyZW50QmVhbUlkOiBudWxsLFxuICAgICAgICBwYXJlbnRTbG90OiBudWxsLFxuICAgICAgICBjYWJsZUxlbmd0aDogOTIsXG4gICAgICAgIGxlZnRVbml0czogLTQsXG4gICAgICAgIHJpZ2h0VW5pdHM6IDQsXG4gICAgICAgIGZpeGVkV2VpZ2h0czogW3sgc2xvdDogNCwgbWFzczogMyB9XSwgLy8gKzEyMCBOXHUwMEI3bVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdWJfbGVmdCcsXG4gICAgICAgIGxhYmVsOiAnTG93ZXIgVGllcicsXG4gICAgICAgIHBhcmVudEJlYW1JZDogJ21haW4nLFxuICAgICAgICBwYXJlbnRTbG90OiAtMixcbiAgICAgICAgY2FibGVMZW5ndGg6IDEwNixcbiAgICAgICAgbGVmdFVuaXRzOiAtMyxcbiAgICAgICAgcmlnaHRVbml0czogMyxcbiAgICAgICAgZml4ZWRXZWlnaHRzOiBbeyBzbG90OiAtMywgbWFzczogMiB9XSwgLy8gLTYwIE5cdTAwQjdtXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xldmVsXzMnLFxuICAgIGluZGV4OiAzLFxuICAgIHRpdGxlOiAnMDMgXHUwMEI3IEF0cml1bSBCcmVlemUnLFxuICAgIHN1YnRpdGxlOiAnUGVyaW9kaWMgZ2FsbGVyeSBkcmFmdHMgc3dheSB0aGUgbW9iaWxlIFx1MjAxNCBiYWxhbmNlIHN3aWZ0bHkhJyxcbiAgICBoaW50OiAnQmFsYW5jZSB0aGUgcmlnaHQgdGllciBmaXJzdCAoMyBrZyBhdCBcdTIyMTIxIG0pLCB0aGVuIGNvdW50ZXIgaXRzIDQga2cgcHVsbCBhdCArMyBtICgrMTIwIE5cdTAwQjdtKS4nLFxuICAgIHRoZW1lOiAnZ2FsbGVyeScsXG4gICAgbW9kZTogJ3dvcmtzaG9wJyxcbiAgICB3aW5kOiB7IGVuYWJsZWQ6IHRydWUsIGludGVydmFsU2VjOiA4LjUsIGR1cmF0aW9uU2VjOiAzLjAsIHN0cmVuZ3RoOiAyMiB9LFxuICAgIHRyYXlXZWlnaHRzOiBbMywgMywgMiwgMV0sXG4gICAgYmVhbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtYWluJyxcbiAgICAgICAgbGFiZWw6ICdNYWluIFJvZCcsXG4gICAgICAgIHBhcmVudEJlYW1JZDogbnVsbCxcbiAgICAgICAgcGFyZW50U2xvdDogbnVsbCxcbiAgICAgICAgY2FibGVMZW5ndGg6IDkwLFxuICAgICAgICBsZWZ0VW5pdHM6IC00LFxuICAgICAgICByaWdodFVuaXRzOiA0LFxuICAgICAgICBmaXhlZFdlaWdodHM6IFtdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdWJfcmlnaHQnLFxuICAgICAgICBsYWJlbDogJ1JpZ2h0IFRpZXInLFxuICAgICAgICBwYXJlbnRCZWFtSWQ6ICdtYWluJyxcbiAgICAgICAgcGFyZW50U2xvdDogMyxcbiAgICAgICAgY2FibGVMZW5ndGg6IDEwOCxcbiAgICAgICAgbGVmdFVuaXRzOiAtMyxcbiAgICAgICAgcmlnaHRVbml0czogMyxcbiAgICAgICAgZml4ZWRXZWlnaHRzOiBbeyBzbG90OiAzLCBtYXNzOiAxIH1dLCAvLyArMzAgTlx1MDBCN21cbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbGV2ZWxfNCcsXG4gICAgaW5kZXg6IDQsXG4gICAgdGl0bGU6ICcwNCBcdTAwQjcgTm9yZGljIEhhcmJvciBDcmFuZScsXG4gICAgc3VidGl0bGU6ICdDb3VudGVyYmFsYW5jZSBhbiBhc3ltbWV0cmljIHdhdGVyZnJvbnQgY3JhbmUgamliIGFnYWluc3QgY29hc3RhbCBndXN0cycsXG4gICAgaGludDogJ0NhcmdvIHRvcnF1ZSBpcyArMTIwIE5cdTAwQjdtICgyIGtnIGF0ICs1IG0gJiAxIGtnIGF0ICsyIG0pLiBQbGFjZSBoZWF2eSBjb3VudGVyd2VpZ2h0cyBvbiB0aGUgc2hvcnQgbGVmdCBqaWIhJyxcbiAgICB0aGVtZTogJ2hhcmJvcicsXG4gICAgbW9kZTogJ3dvcmtzaG9wJyxcbiAgICB3aW5kOiB7IGVuYWJsZWQ6IHRydWUsIGludGVydmFsU2VjOiA4LjAsIGR1cmF0aW9uU2VjOiAzLjIsIHN0cmVuZ3RoOiAyNiB9LFxuICAgIHRyYXlXZWlnaHRzOiBbNSwgMywgMiwgMSwgMV0sXG4gICAgYmVhbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtYWluJyxcbiAgICAgICAgbGFiZWw6ICdDcmFuZSBKaWInLFxuICAgICAgICBwYXJlbnRCZWFtSWQ6IG51bGwsXG4gICAgICAgIHBhcmVudFNsb3Q6IG51bGwsXG4gICAgICAgIGNhYmxlTGVuZ3RoOiAxMjAsXG4gICAgICAgIGxlZnRVbml0czogLTMsXG4gICAgICAgIHJpZ2h0VW5pdHM6IDUsXG4gICAgICAgIGlzQ3JhbmU6IHRydWUsXG4gICAgICAgIGZpeGVkV2VpZ2h0czogW1xuICAgICAgICAgIHsgc2xvdDogNSwgbWFzczogMiB9LCAvLyArMTAwIE5cdTAwQjdtXG4gICAgICAgICAgeyBzbG90OiAyLCBtYXNzOiAxIH0sIC8vICsyMCBOXHUwMEI3bVxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsZXZlbF81JyxcbiAgICBpbmRleDogNSxcbiAgICB0aXRsZTogJzA1IFx1MDBCNyBUaHJlZS1UaWVyIFNjdWxwdHVyZScsXG4gICAgc3VidGl0bGU6ICdTaW11bHRhbmVvdXMgcm90YXRpb25hbCBlcXVpbGlicml1bSBhY3Jvc3MgdGhyZWUgY291cGxlZCBicmFzcyBwaXZvdHMnLFxuICAgIGhpbnQ6ICdCYWxhbmNlIGJvdGggc3ViLXRpZXJzICg0IGtnIGxlZnQgYXQgXHUyMjEyMyBtID0gXHUyMjEyMTIwOyA1IGtnIHJpZ2h0IGF0ICsyIG0gPSArMTAwKSwgdGhlbiBhZGQgKzIwIE5cdTAwQjdtIScsXG4gICAgdGhlbWU6ICdnYWxsZXJ5JyxcbiAgICBtb2RlOiAnd29ya3Nob3AnLFxuICAgIHdpbmQ6IHsgZW5hYmxlZDogdHJ1ZSwgaW50ZXJ2YWxTZWM6IDkuMCwgZHVyYXRpb25TZWM6IDMuMCwgc3RyZW5ndGg6IDI0IH0sXG4gICAgdHJheVdlaWdodHM6IFsyLCAyLCAxLCAyLCAzXSxcbiAgICBiZWFtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21haW4nLFxuICAgICAgICBsYWJlbDogJ0Nyb3duIFJvZCcsXG4gICAgICAgIHBhcmVudEJlYW1JZDogbnVsbCxcbiAgICAgICAgcGFyZW50U2xvdDogbnVsbCxcbiAgICAgICAgY2FibGVMZW5ndGg6IDgyLFxuICAgICAgICBsZWZ0VW5pdHM6IC00LFxuICAgICAgICByaWdodFVuaXRzOiA0LFxuICAgICAgICBmaXhlZFdlaWdodHM6IFtdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdWJfbGVmdCcsXG4gICAgICAgIGxhYmVsOiAnV2VzdCBUaWVyJyxcbiAgICAgICAgcGFyZW50QmVhbUlkOiAnbWFpbicsXG4gICAgICAgIHBhcmVudFNsb3Q6IC0zLFxuICAgICAgICBjYWJsZUxlbmd0aDogMTA4LFxuICAgICAgICBsZWZ0VW5pdHM6IC0zLFxuICAgICAgICByaWdodFVuaXRzOiAzLFxuICAgICAgICBmaXhlZFdlaWdodHM6IFt7IHNsb3Q6IC0yLCBtYXNzOiAyIH1dLCAvLyAtNDAgTlx1MDBCN20gLT4gYmFsYW5jZSB3aXRoIDJrZyBAICsybSAodG90YWwgNGtnKVxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdWJfcmlnaHQnLFxuICAgICAgICBsYWJlbDogJ0Vhc3QgVGllcicsXG4gICAgICAgIHBhcmVudEJlYW1JZDogJ21haW4nLFxuICAgICAgICBwYXJlbnRTbG90OiAyLFxuICAgICAgICBjYWJsZUxlbmd0aDogMTE4LFxuICAgICAgICBsZWZ0VW5pdHM6IC0zLFxuICAgICAgICByaWdodFVuaXRzOiAzLFxuICAgICAgICBmaXhlZFdlaWdodHM6IFt7IHNsb3Q6IDIsIG1hc3M6IDMgfV0sIC8vICs2MCBOXHUwMEI3bSAtPiBiYWxhbmNlIHdpdGggMmtnIEAgLTNtICh0b3RhbCA1a2cpXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2xldmVsXzYnLFxuICAgIGluZGV4OiA2LFxuICAgIHRpdGxlOiAnMDYgXHUwMEI3IEZqb3JkIFNwcmVhZGVyIENyYW5lJyxcbiAgICBzdWJ0aXRsZTogJ1N0YWJpbGl6ZSBhIGhhcmJvciBjcmFuZSBib29tIGFuZCBzdXNwZW5kZWQgc3ByZWFkZXIgYmFyIGluIGZqb3JkIGd1c3RzJyxcbiAgICBoaW50OiAnQmFsYW5jZSB0aGUgc3ByZWFkZXIgYmFyICgyIGtnIGF0IFx1MjIxMjIgbSBcdTIxOTIgNCBrZyB0b3RhbCBhdCArNCBtID0gKzE2MCBOXHUwMEI3bSksIHRoZW4gY291bnRlciB3aXRoIFx1MjIxMjE2MCBOXHUwMEI3bSEnLFxuICAgIHRoZW1lOiAnaGFyYm9yJyxcbiAgICBtb2RlOiAnd29ya3Nob3AnLFxuICAgIHdpbmQ6IHsgZW5hYmxlZDogdHJ1ZSwgaW50ZXJ2YWxTZWM6IDcuNSwgZHVyYXRpb25TZWM6IDMuMiwgc3RyZW5ndGg6IDI4IH0sXG4gICAgdHJheVdlaWdodHM6IFs1LCAyLCAyLCAxLCAzXSxcbiAgICBiZWFtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21haW4nLFxuICAgICAgICBsYWJlbDogJ0hhcmJvciBCb29tJyxcbiAgICAgICAgcGFyZW50QmVhbUlkOiBudWxsLFxuICAgICAgICBwYXJlbnRTbG90OiBudWxsLFxuICAgICAgICBjYWJsZUxlbmd0aDogMTA4LFxuICAgICAgICBsZWZ0VW5pdHM6IC0zLFxuICAgICAgICByaWdodFVuaXRzOiA1LFxuICAgICAgICBpc0NyYW5lOiB0cnVlLFxuICAgICAgICBmaXhlZFdlaWdodHM6IFtdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzcHJlYWRlcicsXG4gICAgICAgIGxhYmVsOiAnU3ByZWFkZXIgQmFyJyxcbiAgICAgICAgcGFyZW50QmVhbUlkOiAnbWFpbicsXG4gICAgICAgIHBhcmVudFNsb3Q6IDQsXG4gICAgICAgIGNhYmxlTGVuZ3RoOiAxMTIsXG4gICAgICAgIGxlZnRVbml0czogLTIsXG4gICAgICAgIHJpZ2h0VW5pdHM6IDIsXG4gICAgICAgIGZpeGVkV2VpZ2h0czogW3sgc2xvdDogMiwgbWFzczogMiB9XSwgLy8gKzQwIE5cdTAwQjdtIC0+IGJhbGFuY2UgMmtnIEAgLTJtICg0a2cgdG90YWwgLT4gKzE2MCBOXHUwMEI3bSlcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMZXZlbENvbmZpZyhtb2RlOiAnc2FuZGJveCcgfCAnd29ya3Nob3AnLCBsZXZlbEluZGV4OiBudW1iZXIpOiBMZXZlbENvbmZpZyB7XG4gIGlmIChtb2RlID09PSAnc2FuZGJveCcpIHJldHVybiBTQU5EQk9YX0xFVkVMO1xuICBjb25zdCBpZHggPSBNYXRoLm1heCgxLCBNYXRoLm1pbihXT1JLU0hPUF9MRVZFTFMubGVuZ3RoLCBsZXZlbEluZGV4KSkgLSAxO1xuICByZXR1cm4gV09SS1NIT1BfTEVWRUxTW2lkeF07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQmVhbVJ1bnRpbWVTdGF0ZSxcbiAgR2FtZU1vZGUsXG4gIExldmVsQ29uZmlnLFxuICBQbGFjZWRXZWlnaHQsXG4gIFdFSUdIVF9TUEVDUyxcbiAgV2VpZ2h0TWFzcyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0TGV2ZWxDb25maWcsIFdPUktTSE9QX0xFVkVMUyB9IGZyb20gJy4uL2xldmVscy9sZXZlbERhdGEnO1xuaW1wb3J0IHtcbiAgQ1JJVElDQUxfQU5HTEVfUkFELFxuICBHUkFWSVRZLFxuICBIT0xEX1RPX0NMRUFSX1NFQyxcbiAgTW9iaWxlU2ltdWxhdGlvbixcbiAgU2xvdFdvcmxkUG9zaXRpb24sXG59IGZyb20gJy4uL3BoeXNpY3MvbW9iaWxlUGh5c2ljcyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuXG5pbnRlcmZhY2UgV2VpZ2h0VmlzdWFsIHtcbiAgaWQ6IHN0cmluZztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFRyYXlTbG90VUkge1xuICBtYXNzOiBXZWlnaHRNYXNzO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvdW50OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEcmFnU3RhdGUge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIHNvdXJjZTogJ3RyYXknIHwgJ2JlYW0nO1xuICBtYXNzOiBXZWlnaHRNYXNzO1xuICB3ZWlnaHRJZD86IHN0cmluZztcbiAgb3JpZ0JlYW1JZD86IHN0cmluZztcbiAgb3JpZ1Nsb3Q/OiBudW1iZXI7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIG1vdmVkOiBib29sZWFuO1xuICBzbmFwVGFyZ2V0OiBTbG90V29ybGRQb3NpdGlvbiB8IG51bGw7XG59XG5cbmludGVyZmFjZSBXaW5kU3RyZWFrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZU1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnd29ya3Nob3AnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAxO1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxDb25maWc7XG4gIHByaXZhdGUgc2ltITogTW9iaWxlU2ltdWxhdGlvbjtcblxuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNyYW5lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vYmlsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZW5zaW9uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhbGlwZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2luZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIGFydGlzdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhcnRpc3RYID0gMDtcbiAgcHJpdmF0ZSBhcnRpc3RUYXJnZXRYOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhcnRpc3RGYWNpbmdSaWdodCA9IHRydWU7XG5cbiAgcHJpdmF0ZSB3ZWlnaHRWaXN1YWxzID0gbmV3IE1hcDxzdHJpbmcsIFdlaWdodFZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBkeW5hbWljTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbGFiZWxQb29sSW5kZXggPSAwO1xuXG4gIHByaXZhdGUgdHJheVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgdHJheVRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdHJheVNsb3RzOiBUcmF5U2xvdFVJW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFRyYXlNYXNzOiBXZWlnaHRNYXNzIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBkcmFnU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRyYWdTdGF0ZTogRHJhZ1N0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgc291cmNlOiAndHJheScsXG4gICAgbWFzczogMSxcbiAgICBzdGFydFg6IDAsXG4gICAgc3RhcnRZOiAwLFxuICAgIHg6IDAsXG4gICAgeTogMCxcbiAgICBtb3ZlZDogZmFsc2UsXG4gICAgc25hcFRhcmdldDogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIGNhbGlwZXJzVW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjYWxpcGVyc09uID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHdpbmRTdHJlYWtzOiBXaW5kU3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSBtb3RlczogU3BhcmtsZU1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2luZFBpbGxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2FsaXBlckJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRvYXN0VGltZXIgPSAwO1xuXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleUE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1dvcmtzaG9wU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgbW9kZT86IEdhbWVNb2RlOyBsZXZlbEluZGV4PzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBkYXRhPy5tb2RlID8/ICd3b3Jrc2hvcCc7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gdGhpcy5tb2RlID09PSAnc2FuZGJveCcgPyAwIDogZGF0YT8ubGV2ZWxJbmRleCA/PyAxO1xuICAgIHRoaXMuc2VsZWN0ZWRUcmF5TWFzcyA9IG51bGw7XG4gICAgdGhpcy5kcmFnU3RhdGUuYWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMud2luZFN0cmVha3MgPSBbXTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAwO1xuICAgIHRoaXMuYXJ0aXN0VGFyZ2V0WCA9IG51bGw7XG4gICAgdGhpcy5hcnRpc3RGYWNpbmdSaWdodCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgdGhpcy5jYWxpcGVyc1VubG9ja2VkID0gc2F2ZS5jYWxpcGVyc1VubG9ja2VkIHx8IHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnO1xuICAgIHRoaXMuY2FsaXBlcnNPbiA9IHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnIHx8IHNhdmUuY2FsaXBlcnNVbmxvY2tlZDtcbiAgICB0aGlzLnNjb3JlID0gc2F2ZS5iZXN0U2NvcmU7XG5cbiAgICB0aGlzLmxldmVsID0gZ2V0TGV2ZWxDb25maWcodGhpcy5tb2RlLCB0aGlzLmxldmVsSW5kZXgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignI0Y0RjBFOCcpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBsYXllclxuICAgIGNvbnN0IGJnS2V5ID0gdGhpcy5sZXZlbC50aGVtZSA9PT0gJ2hhcmJvcicgPyAnaGFyYm9yX2JnJyA6ICdnYWxsZXJ5X2JnJztcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgYmdLZXkpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQXJjaGl0ZWN0dXJhbCAmIHBoeXNpY3MgbGF5ZXJzXG4gICAgdGhpcy5jcmFuZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy53aW5kR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmFydGlzdFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhcnRpc3RfbGFkZGVyJykuc2V0T3JpZ2luKDAuNSwgMC45OSkuc2V0RGVwdGgoOCk7XG4gICAgdGhpcy50ZW5zaW9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5tb2JpbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmNhbGlwZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyBUcmF5ICYgSFVEIGxheWVyc1xuICAgIHRoaXMudHJheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuXG4gICAgLy8gRHJhZyBnaG9zdCBzcHJpdGVcbiAgICB0aGlzLmRyYWdTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd3ZWlnaHRfMWtnJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjE0KVxuICAgICAgLnNldEFscGhhKDAuODUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXREZXB0aCg1NSk7XG5cbiAgICAvLyBSZXVzYWJsZSB0ZXh0IGxhYmVsIHBvb2wgZm9yIGNhbGlwZXIgJiBub3RjaCByZWFkb3V0c1xuICAgIHRoaXMuZHluYW1pY0xhYmVscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ub0JvbGQsIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMyQzI4MjQnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjUwLCAyNDcsIDI0MSwgMC44OCknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDI0KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmR5bmFtaWNMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICAvLyBJbml0aWFsaXplIHBoeXNpY3Mgc2ltdWxhdGlvblxuICAgIHRoaXMuc2ltID0gbmV3IE1vYmlsZVNpbXVsYXRpb24odGhpcy5sZXZlbCwge1xuICAgICAgb25CZWFtU2V0dGxlZDogKF9iZWFtSWQsIGJhbGFuY2VkQ291bnQpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlFcXVpbGlicml1bUNoaW1lKGJhbGFuY2VkQ291bnQgLSAxKTtcbiAgICAgICAgY29uc3QgYmVhbSA9IHRoaXMuc2ltLmdldEJlYW0oX2JlYW1JZCk7XG4gICAgICAgIGlmIChiZWFtKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrbGVzKGJlYW0ucGl2b3RYLCBiZWFtLnBpdm90WSwgMHg1YjlhNzYsIDEwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uV2luZEd1c3RTdGFydDogKCkgPT4ge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVdpbmRHdXN0KCk7XG4gICAgICB9LFxuICAgICAgb25BbGxCYWxhbmNlZDogKCkgPT4ge1xuICAgICAgICB0aGlzLmhhbmRsZUxldmVsQ2xlYXIoKTtcbiAgICAgIH0sXG4gICAgICBvblRvcHBsZWQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5oYW5kbGVUb3BwbGVkKCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gU2VlZCB3aW5kIHJpYmJvbnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMud2luZFN0cmVha3MucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLndpZHRoLFxuICAgICAgICB5OiA4MCArIE1hdGgucmFuZG9tKCkgKiAodGhpcy5zY2FsZS5oZWlnaHQgKiAwLjU4KSxcbiAgICAgICAgbGVuOiA0OCArIE1hdGgucmFuZG9tKCkgKiA3MixcbiAgICAgICAgc3BlZWQ6IDE5MCArIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIGFscGhhOiAwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmFydGlzdFggPSB0aGlzLnNjYWxlLndpZHRoICogMC4xODtcbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy5zeW5jV2VpZ2h0VmlzdWFscygpO1xuICAgIHRoaXMucmVidWlsZFRyYXlVSSgpO1xuICAgIHRoaXMubGF5b3V0QWxsKCk7XG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBob29rXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4uZ2V0Q2FjaGVkU2F2ZSgpLFxuICAgICAgY2FsaXBlcnNVbmxvY2tlZDogdGhpcy5jYWxpcGVyc1VubG9ja2VkLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heChnZXRDYWNoZWRTYXZlKCkuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIG11dGVkOiBzb3VuZE1hbmFnZXIuaXNNdXRlZCgpLFxuICAgIH0pKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMud2VpZ2h0VmlzdWFscy5jbGVhcigpO1xuICAgICAgdGhpcy5keW5hbWljTGFiZWxzID0gW107XG4gICAgICB0aGlzLnRyYXlTcHJpdGVzID0gW107XG4gICAgICB0aGlzLnRyYXlUZXh0cyA9IFtdO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dC5rZXlib2FyZCkge1xuICAgICAgdGhpcy5jdXJzb3JzID0gdGhpcy5pbnB1dC5rZXlib2FyZC5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleUEgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgICB0aGlzLmtleUQgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUMnLCAoKSA9PiB0aGlzLnRvZ2dsZUNhbGlwZXJzKCkpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bi1SJywgKCkgPT4gdGhpcy5yZXN0YXJ0U3RhZ2UoKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLU0nLCAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkLm9uKCdrZXlkb3duLUVTQycsICgpID0+IHRoaXMuZ29Ub1RpdGxlKCkpO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrKCk7XG4gICAgICBpZiAodGhpcy5zaW0uY2xlYXJlZCB8fCB0aGlzLnNpbS50b3BwbGVkKSByZXR1cm47XG4gICAgICBpZiAocG9pbnRlci55IDwgNjYpIHJldHVybjsgLy8gVG9wIEhVRCBhcmVhIGhhbmRsZWQgYnkgSFVEIHpvbmVzXG5cbiAgICAgIC8vIDEuIENoZWNrIHRyYXkgc2xvdHMgZmlyc3RcbiAgICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnRyYXlTbG90cykge1xuICAgICAgICBpZiAoXG4gICAgICAgICAgcG9pbnRlci54ID49IHNsb3QueCAtIHNsb3QudyAvIDIgJiZcbiAgICAgICAgICBwb2ludGVyLnggPD0gc2xvdC54ICsgc2xvdC53IC8gMiAmJlxuICAgICAgICAgIHBvaW50ZXIueSA+PSBzbG90LnkgLSBzbG90LmggLyAyICYmXG4gICAgICAgICAgcG9pbnRlci55IDw9IHNsb3QueSArIHNsb3QuaCAvIDJcbiAgICAgICAgKSB7XG4gICAgICAgICAgaWYgKHNsb3QuY291bnQgPiAwIHx8IHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVHJheU1hc3MgPSBzbG90Lm1hc3M7XG4gICAgICAgICAgICB0aGlzLmRyYWdTdGF0ZSA9IHtcbiAgICAgICAgICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgICAgICAgICBzb3VyY2U6ICd0cmF5JyxcbiAgICAgICAgICAgICAgbWFzczogc2xvdC5tYXNzLFxuICAgICAgICAgICAgICBzdGFydFg6IHBvaW50ZXIueCxcbiAgICAgICAgICAgICAgc3RhcnRZOiBwb2ludGVyLnksXG4gICAgICAgICAgICAgIHg6IHBvaW50ZXIueCxcbiAgICAgICAgICAgICAgeTogcG9pbnRlci55LFxuICAgICAgICAgICAgICBtb3ZlZDogZmFsc2UsXG4gICAgICAgICAgICAgIHNuYXBUYXJnZXQ6IG51bGwsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgdGhpcy5kcmFnU3ByaXRlXG4gICAgICAgICAgICAgIC5zZXRUZXh0dXJlKFdFSUdIVF9TUEVDU1tzbG90Lm1hc3NdLnRleHR1cmVLZXkpXG4gICAgICAgICAgICAgIC5zZXRTY2FsZSh0aGlzLmdldFdlaWdodFNjYWxlKHNsb3QubWFzcykpXG4gICAgICAgICAgICAgIC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSAtIDEyKVxuICAgICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICAgIHRoaXMucmVidWlsZFRyYXlVSSgpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAyLiBDaGVjayBleGlzdGluZyB1bmxvY2tlZCB3ZWlnaHRzIG9uIGJlYW1zICh0byBkcmFnL3JlcG9zaXRpb24gb3IgdGFwIHRvIHJlbW92ZSlcbiAgICAgIGNvbnN0IGhpdFdlaWdodCA9IHRoaXMuZmluZFdlaWdodEF0UG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGhpdFdlaWdodCAmJiAhaGl0V2VpZ2h0LmxvY2tlZCkge1xuICAgICAgICB0aGlzLmRyYWdTdGF0ZSA9IHtcbiAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgICAgc291cmNlOiAnYmVhbScsXG4gICAgICAgICAgbWFzczogaGl0V2VpZ2h0Lm1hc3MsXG4gICAgICAgICAgd2VpZ2h0SWQ6IGhpdFdlaWdodC5pZCxcbiAgICAgICAgICBvcmlnQmVhbUlkOiBoaXRXZWlnaHQuYmVhbUlkLFxuICAgICAgICAgIG9yaWdTbG90OiBoaXRXZWlnaHQuc2xvdCxcbiAgICAgICAgICBzdGFydFg6IHBvaW50ZXIueCxcbiAgICAgICAgICBzdGFydFk6IHBvaW50ZXIueSxcbiAgICAgICAgICB4OiBwb2ludGVyLngsXG4gICAgICAgICAgeTogcG9pbnRlci55LFxuICAgICAgICAgIG1vdmVkOiBmYWxzZSxcbiAgICAgICAgICBzbmFwVGFyZ2V0OiBudWxsLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmRyYWdTcHJpdGVcbiAgICAgICAgICAuc2V0VGV4dHVyZShXRUlHSFRfU1BFQ1NbaGl0V2VpZ2h0Lm1hc3NdLnRleHR1cmVLZXkpXG4gICAgICAgICAgLnNldFNjYWxlKHRoaXMuZ2V0V2VpZ2h0U2NhbGUoaGl0V2VpZ2h0Lm1hc3MpKVxuICAgICAgICAgIC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSAtIDEyKVxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLndlaWdodFZpc3VhbHMuZ2V0KGhpdFdlaWdodC5pZCk7XG4gICAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgICB2aXMuc3ByaXRlLnNldEFscGhhKDAuMyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyAzLiBJZiBhIHRyYXkgd2VpZ2h0IGlzIHNlbGVjdGVkLCBjaGVjayBpZiBwbGF5ZXIgdGFwcGVkIG5lYXIgYW4gb3BlbiBzbG90XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFRyYXlNYXNzICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLmZpbmROZWFyZXN0U2xvdChwb2ludGVyLngsIHBvaW50ZXIueSwgNDQpO1xuICAgICAgICBpZiAoc25hcCkge1xuICAgICAgICAgIHRoaXMucGxhY2VTZWxlY3RlZFdlaWdodChzbmFwLmJlYW1JZCwgc25hcC5zbG90LCB0aGlzLnNlbGVjdGVkVHJheU1hc3MpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyA0LiBPdGhlcndpc2Ugcm9sbCBhcnRpc3Qgc21vb3RobHkgdG93YXJkIGNsaWNrZWQgWCBvbiB0aGUgZmxvb3JcbiAgICAgIHRoaXMuYXJ0aXN0VGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHBvaW50ZXIueCwgNzAsIHRoaXMuc2NhbGUud2lkdGggLSA3MCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdTdGF0ZS5hY3RpdmUpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLnggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLmRyYWdTdGF0ZS55ID0gcG9pbnRlci55O1xuICAgICAgaWYgKFxuICAgICAgICAhdGhpcy5kcmFnU3RhdGUubW92ZWQgJiZcbiAgICAgICAgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgICB0aGlzLmRyYWdTdGF0ZS5zdGFydFgsXG4gICAgICAgICAgdGhpcy5kcmFnU3RhdGUuc3RhcnRZLFxuICAgICAgICAgIHBvaW50ZXIueCxcbiAgICAgICAgICBwb2ludGVyLnlcbiAgICAgICAgKSA+IDEwXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5kcmFnU3RhdGUubW92ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmFnU3ByaXRlLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55IC0gMTYpO1xuICAgICAgdGhpcy5kcmFnU3RhdGUuc25hcFRhcmdldCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KFxuICAgICAgICBwb2ludGVyLngsXG4gICAgICAgIHBvaW50ZXIueSxcbiAgICAgICAgNDYsXG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlLndlaWdodElkXG4gICAgICApO1xuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlLnNuYXBUYXJnZXQpIHtcbiAgICAgICAgdGhpcy5hcnRpc3RUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgICAgdGhpcy5kcmFnU3RhdGUuc25hcFRhcmdldC54LFxuICAgICAgICAgIDcwLFxuICAgICAgICAgIHRoaXMuc2NhbGUud2lkdGggLSA3MFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlLmFjdGl2ZSkgcmV0dXJuO1xuICAgICAgY29uc3QgZHMgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBpZiAoZHMuc291cmNlID09PSAndHJheScpIHtcbiAgICAgICAgaWYgKGRzLm1vdmVkKSB7XG4gICAgICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KHBvaW50ZXIueCwgcG9pbnRlci55LCA0OCk7XG4gICAgICAgICAgaWYgKHNuYXApIHtcbiAgICAgICAgICAgIHRoaXMucGxhY2VTZWxlY3RlZFdlaWdodChzbmFwLmJlYW1JZCwgc25hcC5zbG90LCBkcy5tYXNzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgLy8gSWYgbm90IG1vdmVkLCBrZWVwIHNlbGVjdGVkVHJheU1hc3MgaGlnaGxpZ2h0ZWQgZm9yIHRhcC10by1wbGFjZSFcbiAgICAgIH0gZWxzZSBpZiAoZHMuc291cmNlID09PSAnYmVhbScgJiYgZHMud2VpZ2h0SWQpIHtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy53ZWlnaHRWaXN1YWxzLmdldChkcy53ZWlnaHRJZCk7XG4gICAgICAgIGlmICh2aXMpIHZpcy5zcHJpdGUuc2V0QWxwaGEoMSk7XG5cbiAgICAgICAgaWYgKCFkcy5tb3ZlZCkge1xuICAgICAgICAgIC8vIFNpbXBsZSB0YXAgb24gYW4gdW5sb2NrZWQgd2VpZ2h0IHJldHVybnMgaXQgdG8gdGhlIHRyYXlcbiAgICAgICAgICB0aGlzLnNpbS5yZW1vdmVXZWlnaHRUb1RyYXkoZHMud2VpZ2h0SWQpO1xuICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5UmVtb3ZlV2VpZ2h0KCk7XG4gICAgICAgICAgdGhpcy5zeW5jV2VpZ2h0VmlzdWFscygpO1xuICAgICAgICAgIHRoaXMucmVidWlsZFRyYXlVSSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIERyYWdnZWQ6IGVpdGhlciBkcm9wIGludG8gdHJheSAoYm90dG9tIHpvbmUpIG9yIHNuYXAgdG8gbmV3IHNsb3RcbiAgICAgICAgICBjb25zdCBpblRyYXlab25lID0gcG9pbnRlci55ID4gdGhpcy5zY2FsZS5oZWlnaHQgLSAxMTA7XG4gICAgICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KHBvaW50ZXIueCwgcG9pbnRlci55LCA0OCwgZHMud2VpZ2h0SWQpO1xuICAgICAgICAgIGlmIChzbmFwICYmICFpblRyYXlab25lKSB7XG4gICAgICAgICAgICBjb25zdCBtb3ZlZCA9IHRoaXMuc2ltLm1vdmVXZWlnaHQoZHMud2VpZ2h0SWQsIHNuYXAuYmVhbUlkLCBzbmFwLnNsb3QpO1xuICAgICAgICAgICAgaWYgKG1vdmVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kTWFuYWdlci5wbGF5UGxhY2VXZWlnaHQoZHMubWFzcyk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhzbmFwLngsIHNuYXAueSwgV0VJR0hUX1NQRUNTW2RzLm1hc3NdLmNvbG9ySW50LCA4KTtcbiAgICAgICAgICAgICAgdGhpcy5hcnRpc3RUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC54LCA3MCwgdGhpcy5zY2FsZS53aWR0aCAtIDcwKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2UgaWYgKGluVHJheVpvbmUpIHtcbiAgICAgICAgICAgIHRoaXMuc2ltLnJlbW92ZVdlaWdodFRvVHJheShkcy53ZWlnaHRJZCk7XG4gICAgICAgICAgICBzb3VuZE1hbmFnZXIucGxheVJlbW92ZVdlaWdodCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnN5bmNXZWlnaHRWaXN1YWxzKCk7XG4gICAgICAgICAgdGhpcy5yZWJ1aWxkVHJheVVJKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VTZWxlY3RlZFdlaWdodChiZWFtSWQ6IHN0cmluZywgc2xvdDogbnVtYmVyLCBtYXNzOiBXZWlnaHRNYXNzKTogdm9pZCB7XG4gICAgY29uc3QgcGxhY2VkID0gdGhpcy5zaW0ucGxhY2VXZWlnaHRGcm9tVHJheShiZWFtSWQsIHNsb3QsIG1hc3MpO1xuICAgIGlmICghcGxhY2VkKSByZXR1cm47XG4gICAgc291bmRNYW5hZ2VyLnBsYXlQbGFjZVdlaWdodChtYXNzKTtcbiAgICBjb25zdCBwb3MgPSB0aGlzLnNpbS5nZXRTbG90V29ybGRQb3NpdGlvbihiZWFtSWQsIHNsb3QpO1xuICAgIGlmIChwb3MpIHtcbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhwb3MueCwgcG9zLnksIFdFSUdIVF9TUEVDU1ttYXNzXS5jb2xvckludCwgMTApO1xuICAgICAgdGhpcy5hcnRpc3RUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAocG9zLngsIDcwLCB0aGlzLnNjYWxlLndpZHRoIC0gNzApO1xuICAgIH1cbiAgICBpZiAodGhpcy5tb2RlID09PSAnd29ya3Nob3AnICYmICF0aGlzLnNpbS5hdmFpbGFibGVUcmF5LmluY2x1ZGVzKG1hc3MpKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkVHJheU1hc3MgPSB0aGlzLnNpbS5hdmFpbGFibGVUcmF5WzBdID8/IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc3luY1dlaWdodFZpc3VhbHMoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmF5VUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZFdlaWdodEF0UG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBQbGFjZWRXZWlnaHQgfCBudWxsIHtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5zaW0ud2VpZ2h0cykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy53ZWlnaHRWaXN1YWxzLmdldCh3LmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGJvdW5kcyA9IHZpcy5zcHJpdGUuZ2V0Qm91bmRzKCk7XG4gICAgICBpZiAoXG4gICAgICAgIHggPj0gYm91bmRzLnggLSAxMCAmJlxuICAgICAgICB4IDw9IGJvdW5kcy5yaWdodCArIDEwICYmXG4gICAgICAgIHkgPj0gYm91bmRzLnkgLSAxMCAmJlxuICAgICAgICB5IDw9IGJvdW5kcy5ib3R0b20gKyAxMFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiB3O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RTbG90KFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbWF4RGlzdDogbnVtYmVyLFxuICAgIGV4Y2x1ZGVXZWlnaHRJZD86IHN0cmluZ1xuICApOiBTbG90V29ybGRQb3NpdGlvbiB8IG51bGwge1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5zaW0uZ2V0QWxsQXZhaWxhYmxlU2xvdHMoZXhjbHVkZVdlaWdodElkKTtcbiAgICBsZXQgYmVzdDogU2xvdFdvcmxkUG9zaXRpb24gfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgcyBvZiBzbG90cykge1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgcy54LCBzLnkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3QgPSBzO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhZ2VTY2FsZSgpOiBudW1iZXIge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICByZXR1cm4gTWF0aC5taW4od2lkdGggLyAxMTgwLCBoZWlnaHQgLyA2ODAsIDEuMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRXZWlnaHRTY2FsZShtYXNzOiBXZWlnaHRNYXNzKTogbnVtYmVyIHtcbiAgICBjb25zdCBzcGVjID0gV0VJR0hUX1NQRUNTW21hc3NdO1xuICAgIGNvbnN0IHRhcmdldEggPSBzcGVjLmRpc3BsYXlIZWlnaHQgKiBNYXRoLm1heCgwLjcyLCB0aGlzLmdldFN0YWdlU2NhbGUoKSk7XG4gICAgcmV0dXJuIHRhcmdldEggLyAyNTY7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXZWlnaHRWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQodGhpcy5zaW0ud2VpZ2h0cy5tYXAoKHcpID0+IHcuaWQpKTtcblxuICAgIC8vIERlc3Ryb3kgcmVtb3ZlZCB3ZWlnaHRzXG4gICAgZm9yIChjb25zdCBbaWQsIHZpc10gb2YgdGhpcy53ZWlnaHRWaXN1YWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVJZHMuaGFzKGlkKSkge1xuICAgICAgICB2aXMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdmlzLmJhZGdlQmcuZGVzdHJveSgpO1xuICAgICAgICB2aXMuYmFkZ2VUZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy53ZWlnaHRWaXN1YWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIHZpc3VhbHMgZm9yIG5ldyB3ZWlnaHRzXG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMuc2ltLndlaWdodHMpIHtcbiAgICAgIGlmICghdGhpcy53ZWlnaHRWaXN1YWxzLmhhcyh3LmlkKSkge1xuICAgICAgICBjb25zdCBzcGVjID0gV0VJR0hUX1NQRUNTW3cubWFzc107XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKDAsIDAsIHNwZWMudGV4dHVyZUtleSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC4wOClcbiAgICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNyk7XG4gICAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgYCR7dy5tYXNzfWtnJHt3LmxvY2tlZCA/ICdcdTAwQjcnIDogJyd9YCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ub0JvbGQsIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjRkFGN0YxJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgICAgIHRoaXMud2VpZ2h0VmlzdWFscy5zZXQody5pZCwgeyBpZDogdy5pZCwgc3ByaXRlLCBiYWRnZUJnLCBiYWRnZVRleHQgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHdpZHRoIDwgODIwIHx8IGhlaWdodCA8IDQ2MDtcbiAgICBjb25zdCBwYWQgPSAxNDtcbiAgICBjb25zdCB0b3BZID0gMTI7XG4gICAgY29uc3QgYmFySCA9IDQ2O1xuXG4gICAgLy8gTWVudSBidXR0b24gKHRvcC1sZWZ0LCBjbGVhciBvZiBob3N0IFBsYXkgYnV0dG9uIG1hcmdpbilcbiAgICBjb25zdCBtZW51WCA9IHBhZCArIDQ0O1xuICAgIHRoaXMuY3JlYXRlSHVkQnV0dG9uKG1lbnVYLCB0b3BZICsgYmFySCAvIDIsIDc0LCBiYXJILCAnTUVOVScsIDB4ZmFmN2YxLCAweGM5YTQ1YywgJyMyQzI4MjQnLCAoKSA9PlxuICAgICAgdGhpcy5nb1RvVGl0bGUoKVxuICAgICk7XG5cbiAgICAvLyBTdGFnZSBUaXRsZSAmIEJhbGFuY2UgUGlsbFxuICAgIGNvbnN0IHRpdGxlWCA9IG1lbnVYICsgNDY7XG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGl0bGVYICsgMTAsIHRvcFkgKyA2LCB0aGlzLmxldmVsLnRpdGxlLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyMyMzIwMUMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5zdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRpdGxlWCArIDEwLCB0b3BZICsgMjcsICcwLzEgQkFMQU5DRUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM1QjlBNzYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFt0aGlzLnRpdGxlVGV4dCwgdGhpcy5zdGF0dXNUZXh0XSk7XG5cbiAgICAvLyBSaWdodC1hbGlnbmVkIGNvbnRyb2xzXG4gICAgbGV0IGN1cnNvclggPSB3aWR0aCAtIHBhZDtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZVcgPSBpc0NvbXBhY3QgPyA2MiA6IDc2O1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmNyZWF0ZUh1ZEJ1dHRvbihcbiAgICAgIGN1cnNvclggLSBtdXRlVyAvIDIsXG4gICAgICB0b3BZICsgYmFySCAvIDIsXG4gICAgICBtdXRlVyxcbiAgICAgIGJhckgsXG4gICAgICBzb3VuZE1hbmFnZXIuaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCcsXG4gICAgICAweGZhZjdmMSxcbiAgICAgIDB4YzlhNDVjLFxuICAgICAgJyMyQzI4MjQnLFxuICAgICAgKCkgPT4gdGhpcy50b2dnbGVNdXRlKClcbiAgICApO1xuICAgIGN1cnNvclggLT0gbXV0ZVcgKyA4O1xuXG4gICAgLy8gUmVzZXQgYnV0dG9uXG4gICAgY29uc3QgcmVzZXRXID0gaXNDb21wYWN0ID8gNjQgOiA3NjtcbiAgICB0aGlzLmNyZWF0ZUh1ZEJ1dHRvbihcbiAgICAgIGN1cnNvclggLSByZXNldFcgLyAyLFxuICAgICAgdG9wWSArIGJhckggLyAyLFxuICAgICAgcmVzZXRXLFxuICAgICAgYmFySCxcbiAgICAgICdSRVNFVCcsXG4gICAgICAweGZhZjdmMSxcbiAgICAgIDB4YzlhNDVjLFxuICAgICAgJyMyQzI4MjQnLFxuICAgICAgKCkgPT4gdGhpcy5yZXN0YXJ0U3RhZ2UoKVxuICAgICk7XG4gICAgY3Vyc29yWCAtPSByZXNldFcgKyA4O1xuXG4gICAgLy8gQ2FsaXBlcnMgdG9nZ2xlIGJ1dHRvblxuICAgIGNvbnN0IGNhbFcgPSBpc0NvbXBhY3QgPyA5NiA6IDExODtcbiAgICBjb25zdCBjYWxMYWJlbCA9IHRoaXMuY2FsaXBlcnNVbmxvY2tlZFxuICAgICAgPyB0aGlzLmNhbGlwZXJzT25cbiAgICAgICAgPyAnQ0FMSVBFUlMgT04nXG4gICAgICAgIDogJ0NBTElQRVJTIE9GRidcbiAgICAgIDogJ0NBTElQRVJTIFx1RDgzRFx1REQxMic7XG4gICAgdGhpcy5jYWxpcGVyQnRuVGV4dCA9IHRoaXMuY3JlYXRlSHVkQnV0dG9uKFxuICAgICAgY3Vyc29yWCAtIGNhbFcgLyAyLFxuICAgICAgdG9wWSArIGJhckggLyAyLFxuICAgICAgY2FsVyxcbiAgICAgIGJhckgsXG4gICAgICBjYWxMYWJlbCxcbiAgICAgIHRoaXMuY2FsaXBlcnNPbiA/IDB4MmY0ZDdhIDogMHhmYWY3ZjEsXG4gICAgICAweGM5YTQ1YyxcbiAgICAgIHRoaXMuY2FsaXBlcnNPbiA/ICcjRkFGN0YxJyA6ICcjMkMyODI0JyxcbiAgICAgICgpID0+IHRoaXMudG9nZ2xlQ2FsaXBlcnMoKVxuICAgICk7XG4gICAgY3Vyc29yWCAtPSBjYWxXICsgODtcblxuICAgIC8vIFdpbmQgc3RhdHVzIHBpbGwgKG9ubHkgaWYgd2luZCBpcyBlbmFibGVkKVxuICAgIHRoaXMud2luZFBpbGxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN1cnNvclggLSA2NiwgdG9wWSArIGJhckggLyAyLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vQm9sZCwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjMkY0RDdBJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNTAsIDI0NywgMjQxLCAwLjkyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUodGhpcy5sZXZlbC53aW5kLmVuYWJsZWQpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLndpbmRQaWxsVGV4dCk7XG5cbiAgICAvLyBIaW50IHN0cmlwIGNsZWFubHkgc2VwYXJhdGVkIGFib3ZlIHRoZSBib3R0b20gdHJheVxuICAgIGNvbnN0IGlzQ29hcnNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYSAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBjb250cm9sSGludCA9IGlzQ29hcnNlXG4gICAgICA/ICdEcmFnIG9yIHRhcCB3ZWlnaHRzIG9udG8gYnJhc3Mgbm90Y2hlcydcbiAgICAgIDogJ0RyYWcgb3IgdGFwIHdlaWdodHMgb250byBicmFzcyBub3RjaGVzICBcdTAwQjcgIEEvRCByb2xsIGxhZGRlciAgXHUwMEI3ICBDIGNhbGlwZXJzJztcbiAgICBjb25zdCBoaW50WSA9IGhlaWdodCA8IDQ2MCA/IGhlaWdodCAtIDEwMiA6IGhlaWdodCAtIDExNDtcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGludFksIGlzQ29tcGFjdCA/IGNvbnRyb2xIaW50IDogdGhpcy5sZXZlbC5oaW50LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzNCMzYzMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjUwLCAyNDcsIDI0MSwgMC44OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEyLCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmhpbnRUZXh0KTtcblxuICAgIC8vIEZsb2F0aW5nIHRvYXN0IChlLmcuIFByZWNpc2lvbiBDYWxpcGVycyBVbmxvY2tlZClcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIHRvcFkgKyBiYXJIICsgMjQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNGQUY3RjEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMkY0RDdBJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLnRvYXN0VGV4dCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgYm9yZGVyOiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgZy5maWxsU3R5bGUoaG92ZXIgPyAweGVmZThkYSA6IGZpbGwsIDAuOTQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCBib3JkZXIsIDAuOSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggLSB3IC8gMiwgeSAtIGggLyAyLCB3LCBoLCA5KTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoeCwgeSwgTWF0aC5tYXgodywgNDQpLCBNYXRoLm1heChoLCA0NCkpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHpvbmUub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICB6b25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2soKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5Q2FsaXBlckNsaWNrKCk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW2csIHR4dCwgem9uZV0pO1xuICAgIHJldHVybiB0eHQ7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUcmF5VUkoKTogdm9pZCB7XG4gICAgdGhpcy50cmF5U3ByaXRlcy5mb3JFYWNoKChzKSA9PiBzLmRlc3Ryb3koKSk7XG4gICAgdGhpcy50cmF5VGV4dHMuZm9yRWFjaCgodCkgPT4gdC5kZXN0cm95KCkpO1xuICAgIHRoaXMudHJheVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnRyYXlUZXh0cyA9IFtdO1xuICAgIHRoaXMudHJheVNsb3RzID0gW107XG4gICAgdGhpcy50cmF5R2Z4LmNsZWFyKCk7XG5cbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IHRyYXlIID0gaXNDb21wYWN0ID8gNzYgOiA4NjtcbiAgICBjb25zdCB0cmF5WSA9IGhlaWdodCAtIHRyYXlIIC8gMiAtIDEwO1xuXG4gICAgLy8gR3JvdXAgbWFzc2VzXG4gICAgY29uc3QgbWFzc2VzOiBXZWlnaHRNYXNzW10gPSBbMSwgMiwgMywgNV07XG4gICAgY29uc3QgY291bnRzOiBSZWNvcmQ8V2VpZ2h0TWFzcywgbnVtYmVyPiA9IHsgMTogMCwgMjogMCwgMzogMCwgNTogMCB9O1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdzYW5kYm94Jykge1xuICAgICAgbWFzc2VzLmZvckVhY2goKG0pID0+IChjb3VudHNbbV0gPSA5OSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5zaW0uYXZhaWxhYmxlVHJheSkge1xuICAgICAgICBjb3VudHNbbV0rKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBkaXNwbGF5TWFzc2VzID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnXG4gICAgICAgID8gbWFzc2VzXG4gICAgICAgIDogbWFzc2VzLmZpbHRlcigobSkgPT4gdGhpcy5sZXZlbC50cmF5V2VpZ2h0cy5pbmNsdWRlcyhtKSk7XG5cbiAgICBjb25zdCBzbG90VyA9IGlzQ29tcGFjdCA/IDc0IDogODg7XG4gICAgY29uc3Qgc2xvdEggPSBpc0NvbXBhY3QgPyA2MiA6IDcwO1xuICAgIGNvbnN0IGdhcCA9IGlzQ29tcGFjdCA/IDEwIDogMTQ7XG4gICAgY29uc3QgdHJheVcgPVxuICAgICAgZGlzcGxheU1hc3Nlcy5sZW5ndGggKiBzbG90VyArIChkaXNwbGF5TWFzc2VzLmxlbmd0aCAtIDEpICogZ2FwICsgMzY7XG4gICAgY29uc3QgdHJheUxlZnQgPSB3aWR0aCAvIDIgLSB0cmF5VyAvIDI7XG5cbiAgICAvLyBUcmF5IHdvb2Rlbi9hbGFiYXN0ZXIgcGxpbnRoXG4gICAgdGhpcy50cmF5R2Z4LmZpbGxTdHlsZSgweGZhZjdmMSwgMC45NCk7XG4gICAgdGhpcy50cmF5R2Z4LmZpbGxSb3VuZGVkUmVjdCh0cmF5TGVmdCwgdHJheVkgLSB0cmF5SCAvIDIsIHRyYXlXLCB0cmF5SCwgMTQpO1xuICAgIHRoaXMudHJheUdmeC5saW5lU3R5bGUoMiwgMHhjOWE0NWMsIDAuOSk7XG4gICAgdGhpcy50cmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHRyYXlMZWZ0LCB0cmF5WSAtIHRyYXlIIC8gMiwgdHJheVcsIHRyYXlILCAxNCk7XG5cbiAgICBjb25zdCBzdGFydFggPSB3aWR0aCAvIDIgLSAoKGRpc3BsYXlNYXNzZXMubGVuZ3RoIC0gMSkgKiAoc2xvdFcgKyBnYXApKSAvIDI7XG4gICAgZGlzcGxheU1hc3Nlcy5mb3JFYWNoKChtYXNzLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gc3RhcnRYICsgaWR4ICogKHNsb3RXICsgZ2FwKTtcbiAgICAgIGNvbnN0IHN5ID0gdHJheVk7XG4gICAgICBjb25zdCBjbnQgPSBjb3VudHNbbWFzc107XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFRyYXlNYXNzID09PSBtYXNzICYmIChjbnQgPiAwIHx8IHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKTtcblxuICAgICAgdGhpcy50cmF5U2xvdHMucHVzaCh7IG1hc3MsIHg6IHN4LCB5OiBzeSwgdzogc2xvdFcsIGg6IHNsb3RILCBjb3VudDogY250IH0pO1xuXG4gICAgICB0aGlzLnRyYXlHZnguZmlsbFN0eWxlKGlzU2VsZWN0ZWQgPyAweGVmZTNjNiA6IDB4ZjJlY2UxLCBjbnQgPiAwID8gMSA6IDAuNDUpO1xuICAgICAgdGhpcy50cmF5R2Z4LmZpbGxSb3VuZGVkUmVjdChzeCAtIHNsb3RXIC8gMiwgc3kgLSBzbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgMTApO1xuICAgICAgdGhpcy50cmF5R2Z4LmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMi41IDogMSwgaXNTZWxlY3RlZCA/IDB4Yzg2ZDUxIDogMHhkNWM4YjAsIDEpO1xuICAgICAgdGhpcy50cmF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gc2xvdFcgLyAyLCBzeSAtIHNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG5cbiAgICAgIGNvbnN0IHNwZWMgPSBXRUlHSFRfU1BFQ1NbbWFzc107XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3gsIHN5IC0gNywgc3BlYy50ZXh0dXJlS2V5KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFNjYWxlKGlzQ29tcGFjdCA/IDAuMTQgOiAwLjE2NSlcbiAgICAgICAgLnNldEFscGhhKGNudCA+IDAgPyAxIDogMC4yNSlcbiAgICAgICAgLnNldERlcHRoKDMyKTtcbiAgICAgIHRoaXMudHJheVNwcml0ZXMucHVzaChzcHIpO1xuXG4gICAgICBjb25zdCBxdHlUZXh0ID0gdGhpcy5tb2RlID09PSAnc2FuZGJveCcgPyBgJHttYXNzfSBrZ2AgOiBgJHttYXNzfWtnIFx1MDBENyR7Y250fWA7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzeCwgc3kgKyBzbG90SCAvIDIgLSAxMSwgcXR5VGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6IGNudCA+IDAgPyAnIzJDMjgyNCcgOiAnIzlCOTA4MicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMzMpO1xuICAgICAgdGhpcy50cmF5VGV4dHMucHVzaChsYmwpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbGwoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRoaXMuYmcud2lkdGgsIGhlaWdodCAvIHRoaXMuYmcuaGVpZ2h0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBmbG9vclkgPSBoZWlnaHQgKiAwLjkxO1xuICAgIGNvbnN0IGFydGlzdEggPSBNYXRoLm1pbihoZWlnaHQgKiAwLjM2LCAyMjUpO1xuICAgIHRoaXMuYXJ0aXN0U3ByaXRlLnNldFNjYWxlKGFydGlzdEggLyA1MTIpLnNldFkoZmxvb3JZKTtcbiAgICB0aGlzLmFydGlzdFggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmFydGlzdFgsIDcwLCB3aWR0aCAtIDcwKTtcbiAgICB0aGlzLmFydGlzdFNwcml0ZS5zZXRYKHRoaXMuYXJ0aXN0WCk7XG5cbiAgICAvLyBUb3AgSFVEIGJhY2tpbmcgcGxhdGVcbiAgICB0aGlzLmh1ZEdmeC5jbGVhcigpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweGZhZjdmMSwgMC44Nik7XG4gICAgdGhpcy5odWRHZnguZmlsbFJvdW5kZWRSZWN0KDEwNCwgMTQsIE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjQpLCA0MCwgOSk7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDEuNSwgMHhjOWE0NWMsIDAuODUpO1xuICAgIHRoaXMuaHVkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDEwNCwgMTQsIE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjQpLCA0MCwgOSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1dvcmtzaG9wU2NlbmUnKSkgcmV0dXJuO1xuICAgIHRoaXMuYnVpbGRIVUQoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmF5VUkoKTtcbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIGlmICh0aGlzLnNpbS5jbGVhcmVkKSB7XG4gICAgICB0aGlzLnNob3dDbGVhck1vZGFsKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNpbS50b3BwbGVkKSB7XG4gICAgICB0aGlzLnNob3dUb3BwbGVNb2RhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVDYWxpcGVycygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FsaXBlcnNVbmxvY2tlZCkge1xuICAgICAgdGhpcy5zaG93VG9hc3QoJ0NvbXBsZXRlIFN0YWdlIDAxIChvciB0cnkgV2FybXVwIFNhbmRib3gpIHRvIHVubG9jayBQcmVjaXNpb24gQ2FsaXBlcnMhJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY2FsaXBlcnNPbiA9ICF0aGlzLmNhbGlwZXJzT247XG4gICAgc291bmRNYW5hZ2VyLnBsYXlDYWxpcGVyQ2xpY2soKTtcbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICh0aGlzLm11dGVCdG5UZXh0KSB7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobXNnOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRUZXh0KG1zZykuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAzLjI7XG4gIH1cblxuICBwcml2YXRlIHJlc3RhcnRTdGFnZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnNpbS5yZXNldCh0aGlzLmxldmVsKTtcbiAgICB0aGlzLnNlbGVjdGVkVHJheU1hc3MgPSBudWxsO1xuICAgIHRoaXMuc3luY1dlaWdodFZpc3VhbHMoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmF5VUkoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGdvVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldmVsQ2xlYXIoKTogdm9pZCB7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlMZXZlbENsZWFyKCk7XG4gICAgY29uc3Qgc2F2ZSA9IGdldENhY2hlZFNhdmUoKTtcbiAgICBjb25zdCBuZXdseVVubG9ja2VkQ2FsaXBlcnMgPSAhc2F2ZS5jYWxpcGVyc1VubG9ja2VkICYmIHRoaXMubGV2ZWxJbmRleCA9PT0gMTtcbiAgICB0aGlzLmNhbGlwZXJzVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgY29uc3QgY29tcGxldGVkID0gQXJyYXkuZnJvbShuZXcgU2V0KFsuLi5zYXZlLmNvbXBsZXRlZExldmVscywgdGhpcy5sZXZlbEluZGV4XSkpO1xuICAgIGNvbnN0IG5leHRVbmxvY2sgPSBNYXRoLm1pbihXT1JLU0hPUF9MRVZFTFMubGVuZ3RoLCBNYXRoLm1heChzYXZlLnVubG9ja2VkTGV2ZWwsIHRoaXMubGV2ZWxJbmRleCArIDEpKTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoc2F2ZS5iZXN0U2NvcmUsIGNvbXBsZXRlZC5sZW5ndGggKiAxMDApO1xuXG4gICAgdm9pZCBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgdW5sb2NrZWRMZXZlbDogbmV4dFVubG9jayxcbiAgICAgIGNvbXBsZXRlZExldmVsczogY29tcGxldGVkLFxuICAgICAgY2FsaXBlcnNVbmxvY2tlZDogdHJ1ZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5zY29yZSxcbiAgICB9KTtcblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnNpbS5iZWFtcykge1xuICAgICAgdGhpcy5zcGF3blNwYXJrbGVzKGIucGl2b3RYLCBiLnBpdm90WSwgMHhlYWQ0OWIsIDE2KTtcbiAgICB9XG5cbiAgICBpZiAobmV3bHlVbmxvY2tlZENhbGlwZXJzKSB7XG4gICAgICB0aGlzLnNob3dUb2FzdCgnUFJFQ0lTSU9OIENBTElQRVJTIFVOTE9DS0VEISBQcmVzcyBDIHRvIHRvZ2dsZSBleGFjdCByICYgXHUwM0M0IGxpbmVzJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zaG93Q2xlYXJNb2RhbChuZXdseVVubG9ja2VkQ2FsaXBlcnMpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVG9wcGxlZCgpOiB2b2lkIHtcbiAgICBzb3VuZE1hbmFnZXIucGxheVRvcHBsZSgpO1xuICAgIHRoaXMuc2hvd1RvcHBsZU1vZGFsKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q2xlYXJNb2RhbCh1bmxvY2tlZENhbGlwZXJzID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgY3ggPSB3aWR0aCAvIDI7XG4gICAgY29uc3QgY3kgPSBoZWlnaHQgLyAyO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4od2lkdGggLSA0MCwgNDQwKTtcbiAgICBjb25zdCBjYXJkSCA9IHVubG9ja2VkQ2FsaXBlcnMgPyAyNTAgOiAyMTQ7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MjMyMDFjLCAwLjM1KTtcbiAgICBiZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgICBiZy5maWxsU3R5bGUoMHhmYWY3ZjEsIDAuOTcpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIGJnLmxpbmVTdHlsZSgyLCAweDViOWE3NiwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChiZyk7XG5cbiAgICBjb25zdCBraWNrZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggLyAyICsgMjgsICdST1RBVElPTkFMIEVRVUlMSUJSSVVNICBcdTAwQjcgIFx1MDNBM1x1MDNDNCA9IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm9Cb2xkLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM0NjZCNUEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAvIDIgKyA2NCwgJ1NjdWxwdHVyZSBCYWxhbmNlZCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbEJvbGQsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjMjMyMDFDJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2tpY2tlciwgdGl0bGVdKTtcblxuICAgIGlmICh1bmxvY2tlZENhbGlwZXJzKSB7XG4gICAgICBjb25zdCB1bmxvY2tUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSAyLCAnTmV3IFRvb2wgVW5sb2NrZWQ6IFByZWNpc2lvbiBDYWxpcGVycyAoZXhhY3QgciAmIFx1MDNDNCBsaW5lcyknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJGNEQ3QScsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKHVubG9ja1R4dCk7XG4gICAgfVxuXG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMubGV2ZWxJbmRleCA8IFdPUktTSE9QX0xFVkVMUy5sZW5ndGg7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gNDg7XG5cbiAgICB0aGlzLmNyZWF0ZU1vZGFsQnV0dG9uKFxuICAgICAgY3ggLSA5MixcbiAgICAgIGJ0blksXG4gICAgICAxNTYsXG4gICAgICA0NCxcbiAgICAgICdTVEFHRSBTRUxFQ1QnLFxuICAgICAgMHhlZmU4ZGEsXG4gICAgICAnIzJDMjgyNCcsXG4gICAgICAoKSA9PiB0aGlzLmdvVG9UaXRsZSgpXG4gICAgKTtcbiAgICB0aGlzLmNyZWF0ZU1vZGFsQnV0dG9uKFxuICAgICAgY3ggKyA5MixcbiAgICAgIGJ0blksXG4gICAgICAxNjQsXG4gICAgICA0NCxcbiAgICAgIGhhc05leHQgPyAnTkVYVCBTVEFHRSBcdTIxOTInIDogJ0FMTCBDT01QTEVURSBcdTI3MTMnLFxuICAgICAgMHg0NjZiNWEsXG4gICAgICAnI0ZBRjdGMScsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmIChoYXNOZXh0KSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnV29ya3Nob3BTY2VuZScsIHtcbiAgICAgICAgICAgIG1vZGU6ICd3b3Jrc2hvcCcsXG4gICAgICAgICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggKyAxLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZ29Ub1RpdGxlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9wcGxlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHdpZHRoIC0gNDAsIDQwMCk7XG4gICAgY29uc3QgY2FyZEggPSAxOTY7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MjMyMDFjLCAwLjM1KTtcbiAgICBiZy5maWxsUmVjdCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgICBiZy5maWxsU3R5bGUoMHhmYWY3ZjEsIDAuOTcpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIGJnLmxpbmVTdHlsZSgyLCAweGM4NmQ1MSwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChiZyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSA0MiwgJ0d1c3QgVG9wcGxlZCB0aGUgTW9iaWxlIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyMyMzIwMUMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDQsICdDb3VudGVyYmFsYW5jZSBzd2lmdGx5IGJlZm9yZSB0aGUgdGlsdCBwYXNzZXMgMzJcdTAwQjAuJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM1QzU0NDknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbdGl0bGUsIGRlc2NdKTtcblxuICAgIHRoaXMuY3JlYXRlTW9kYWxCdXR0b24oY3gsIGN5ICsgNDgsIDE3NiwgNDQsICdSRVRSWSBTVEFHRScsIDB4Yzg2ZDUxLCAnI0ZBRjdGMScsICgpID0+XG4gICAgICB0aGlzLnJlc3RhcnRTdGFnZSgpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTW9kYWxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbDogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4YzlhNDVjLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ub0JvbGQsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiB0ZXh0Q29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoeCwgeSwgTWF0aC5tYXgodywgNDQpLCBNYXRoLm1heChoLCA0NCkpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9jaygpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXlDYWxpcGVyQ2xpY2soKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbZywgdHh0LCB6b25lXSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAyOCArIE1hdGgucmFuZG9tKCkgKiA2ODtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkIC0gMTUsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gc2Vjb25kcztcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zaW0uc3RlcChkdCk7XG4gICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgfVxuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0dhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNpbS5jbGVhcmVkID8gJ2xldmVsX2NsZWFyJyA6IHRoaXMuc2ltLnRvcHBsZWQgPyAndG9wcGxlZCcgOiAncGxheWluZycsXG4gICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLnNpbS50b3BwbGVkID8gMCA6IDMsXG4gICAgICBiYWxhbmNlZEJlYW1zOiB0aGlzLnNpbS5nZXRCYWxhbmNlZENvdW50KCksXG4gICAgICB0b3RhbEJlYW1zOiB0aGlzLnNpbS5iZWFtcy5sZW5ndGgsXG4gICAgICBjYWxpcGVyc09uOiB0aGlzLmNhbGlwZXJzT24sXG4gICAgICBjYWxpcGVyc1VubG9ja2VkOiB0aGlzLmNhbGlwZXJzVW5sb2NrZWQsXG4gICAgICB3aW5kQWN0aXZlOiB0aGlzLnNpbS53aW5kQWN0aXZlLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5hcnRpc3RYKSwgeTogTWF0aC5yb3VuZCh0aGlzLmFydGlzdFNwcml0ZT8ueSA/PyAwKSB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gVXBkYXRlIHdvcmxkIHRyYW5zZm9ybXMgb2YgdGhlIG1vYmlsZSAvIGNyYW5lXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IHNjYWxlID0gdGhpcy5nZXRTdGFnZVNjYWxlKCk7XG4gICAgY29uc3QgaXNDcmFuZSA9IHRoaXMuc2ltLmJlYW1zWzBdPy5jb25maWcuaXNDcmFuZTtcbiAgICBjb25zdCBvcmlnaW5YID0gaXNDcmFuZSA/IHdpZHRoICogMC40NCA6IHdpZHRoICogMC41O1xuICAgIGNvbnN0IGNlaWxpbmdZID0gaXNDcmFuZSA/IE1hdGgubWF4KDgyLCBoZWlnaHQgKiAwLjE0KSA6IDY0O1xuICAgIHRoaXMuc2ltLnVwZGF0ZVdvcmxkVHJhbnNmb3JtcyhvcmlnaW5YLCBjZWlsaW5nWSwgc2NhbGUpO1xuXG4gICAgLy8gQXJ0aXN0IHJvbGxpbmcgbGFkZGVyIG1vdmVtZW50IChrZXlib2FyZCArIHNtb290aCBjbGljay9kcmFnIGF1dG8tcm9sbClcbiAgICBsZXQgbW92ZURpciA9IDA7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIG1vdmVEaXIgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlEPy5pc0Rvd24pIG1vdmVEaXIgKz0gMTtcblxuICAgIGlmIChtb3ZlRGlyICE9PSAwKSB7XG4gICAgICB0aGlzLmFydGlzdFRhcmdldFggPSBudWxsO1xuICAgICAgdGhpcy5hcnRpc3RYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hcnRpc3RYICsgbW92ZURpciAqIDI5MCAqIGR0LCA3MCwgd2lkdGggLSA3MCk7XG4gICAgICB0aGlzLmFydGlzdEZhY2luZ1JpZ2h0ID0gbW92ZURpciA+IDA7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheUxhZGRlclJvbGwoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYXJ0aXN0VGFyZ2V0WCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgZHggPSB0aGlzLmFydGlzdFRhcmdldFggLSB0aGlzLmFydGlzdFg7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpID4gNCkge1xuICAgICAgICB0aGlzLmFydGlzdFggKz0gTWF0aC5zaWduKGR4KSAqIE1hdGgubWluKE1hdGguYWJzKGR4KSwgMjYwICogZHQpO1xuICAgICAgICB0aGlzLmFydGlzdEZhY2luZ1JpZ2h0ID0gZHggPiAwO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheUxhZGRlclJvbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXJ0aXN0VGFyZ2V0WCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYXJ0aXN0U3ByaXRlLnNldFgodGhpcy5hcnRpc3RYKS5zZXRGbGlwWCghdGhpcy5hcnRpc3RGYWNpbmdSaWdodCk7XG5cbiAgICAvLyBUb2FzdCBmYWRlXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRvYXN0VGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy50b2FzdFRpbWVyIDwgMC42KSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldEFscGhhKHRoaXMudG9hc3RUaW1lciAvIDAuNik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIEhVRCBzdGF0dXMgdGV4dFxuICAgIGNvbnN0IGJhbCA9IHRoaXMuc2ltLmdldEJhbGFuY2VkQ291bnQoKTtcbiAgICBjb25zdCB0b3QgPSB0aGlzLnNpbS5iZWFtcy5sZW5ndGg7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3NhbmRib3gnKSB7XG4gICAgICB0aGlzLnN0YXR1c1RleHRcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgYmFsID09PSB0b3RcbiAgICAgICAgICAgID8gYEVRVUlMSUJSSVVNICBcdTAwQjcgICR7YmFsfS8ke3RvdH0gQkFMQU5DRURgXG4gICAgICAgICAgICA6IGBTQU5EQk9YICBcdTAwQjcgICR7YmFsfS8ke3RvdH0gQkFMQU5DRURgXG4gICAgICAgIClcbiAgICAgICAgLnNldENvbG9yKGJhbCA9PT0gdG90ID8gJyM0NjZCNUEnIDogJyM4QzZEMzInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgaG9sZFBjdCA9IE1hdGgucm91bmQoKHRoaXMuc2ltLmFsbEJhbGFuY2VkSG9sZCAvIEhPTERfVE9fQ0xFQVJfU0VDKSAqIDEwMCk7XG4gICAgICB0aGlzLnN0YXR1c1RleHRcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgYmFsID09PSB0b3QgJiYgaG9sZFBjdCA+IDBcbiAgICAgICAgICAgID8gYEhPTERJTkcgRVFVSUxJQlJJVU0gJHtob2xkUGN0fSVgXG4gICAgICAgICAgICA6IGAke2JhbH0vJHt0b3R9IFBJVk9UUyBCQUxBTkNFRGBcbiAgICAgICAgKVxuICAgICAgICAuc2V0Q29sb3IoYmFsID09PSB0b3QgPyAnIzQ2NkI1QScgOiAnI0M4NkQ1MScpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmxldmVsLndpbmQuZW5hYmxlZCkge1xuICAgICAgaWYgKHRoaXMuc2ltLndpbmRBY3RpdmUpIHtcbiAgICAgICAgY29uc3QgYXJyb3cgPSB0aGlzLnNpbS53aW5kRGlyZWN0aW9uID4gMCA/ICdcdTIxOTInIDogJ1x1MjE5MCc7XG4gICAgICAgIHRoaXMud2luZFBpbGxUZXh0XG4gICAgICAgICAgLnNldFRleHQoYEdVU1QgJHthcnJvd30gIEFDVElWRWApXG4gICAgICAgICAgLnNldENvbG9yKCcjQzg2RDUxJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLndpbmRQaWxsVGV4dFxuICAgICAgICAgIC5zZXRUZXh0KGBXSU5EIElOICR7TWF0aC5jZWlsKHRoaXMuc2ltLndpbmRDb3VudGRvd24pfXNgKVxuICAgICAgICAgIC5zZXRDb2xvcignIzJGNEQ3QScpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyU2NlbmUoZHQpO1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NlbmUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGFiZWxQb29sSW5kZXggPSAwO1xuICAgIHRoaXMuY3JhbmVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRlbnNpb25HZnguY2xlYXIoKTtcbiAgICB0aGlzLm1vYmlsZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuY2FsaXBlckdmeC5jbGVhcigpO1xuICAgIHRoaXMud2luZEdmeC5jbGVhcigpO1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIDEuIFdpbmQgcmliYm9uc1xuICAgIGlmICh0aGlzLnNpbS53aW5kSW50ZW5zaXR5ID4gMC4wMikge1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgICAgcy54ICs9IHMuc3BlZWQgKiB0aGlzLnNpbS53aW5kRGlyZWN0aW9uICogKDAuNSArIHRoaXMuc2ltLndpbmRJbnRlbnNpdHkpICogZHQ7XG4gICAgICAgIGlmIChzLnggPiB3aWR0aCArIDgwKSBzLnggPSAtODA7XG4gICAgICAgIGlmIChzLnggPCAtODApIHMueCA9IHdpZHRoICsgODA7XG4gICAgICAgIHRoaXMud2luZEdmeC5saW5lU3R5bGUoMiwgMHg3Yjk4YjIsIHMuYWxwaGEgKiB0aGlzLnNpbS53aW5kSW50ZW5zaXR5KTtcbiAgICAgICAgdGhpcy53aW5kR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICB0aGlzLndpbmRHZngubW92ZVRvKHMueCwgcy55KTtcbiAgICAgICAgdGhpcy53aW5kR2Z4LmxpbmVUbyhzLnggKyBzLmxlbiAqIHRoaXMuc2ltLndpbmREaXJlY3Rpb24sIHMueSArIE1hdGguc2luKHMueCAqIDAuMDIpICogNSk7XG4gICAgICAgIHRoaXMud2luZEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ3JhbmUgTWFzdCAoZm9yIEhhcmJvciBDcmFuZSBzdGFnZXMpXG4gICAgY29uc3Qgcm9vdEJlYW0gPSB0aGlzLnNpbS5iZWFtc1swXTtcbiAgICBpZiAocm9vdEJlYW0gJiYgcm9vdEJlYW0uY29uZmlnLmlzQ3JhbmUpIHtcbiAgICAgIHRoaXMuZHJhd0hhcmJvckNyYW5lTWFzdChyb290QmVhbSwgaGVpZ2h0ICogMC45NTUpO1xuICAgIH1cblxuICAgIC8vIDMuIEJlYW1zLCBTdXNwZW5zaW9uIFdpcmVzLCBTdHJldGNoeSBEb3R0ZWQgVGVuc2lvbiBMaW5lcywgYW5kIFNsb3RzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuc2ltLmJlYW1zKSB7XG4gICAgICB0aGlzLmRyYXdCZWFtQW5kVGVuc2lvbihiKTtcbiAgICB9XG5cbiAgICAvLyA0LiBEcmFnIHNuYXAgcHJldmlld1xuICAgIGlmICh0aGlzLmRyYWdTdGF0ZS5hY3RpdmUgJiYgdGhpcy5kcmFnU3RhdGUuc25hcFRhcmdldCkge1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZHJhZ1N0YXRlLnNuYXBUYXJnZXQ7XG4gICAgICB0aGlzLmRyYXdEb3R0ZWRMaW5lKFxuICAgICAgICB0aGlzLnRlbnNpb25HZngsXG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlLngsXG4gICAgICAgIHRoaXMuZHJhZ1N0YXRlLnksXG4gICAgICAgIHNuYXAueCxcbiAgICAgICAgc25hcC55LFxuICAgICAgICAweDViOWE3NixcbiAgICAgICAgMC44NSxcbiAgICAgICAgMixcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICAgIHRoaXMubW9iaWxlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4NWI5YTc2LCAwLjk1KTtcbiAgICAgIHRoaXMubW9iaWxlR2Z4LnN0cm9rZUNpcmNsZShzbmFwLngsIHNuYXAueSwgMTIpO1xuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBIYW5naW5nIFdlaWdodCBTcHJpdGVzXG4gICAgY29uc3QgaGFuZ0Ryb3AgPSAyNCAqIE1hdGgubWF4KDAuNzUsIHRoaXMuZ2V0U3RhZ2VTY2FsZSgpKTtcbiAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy5zaW0ud2VpZ2h0cykge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy53ZWlnaHRWaXN1YWxzLmdldCh3LmlkKTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2ltLmdldFNsb3RXb3JsZFBvc2l0aW9uKHcuYmVhbUlkLCB3LnNsb3QpO1xuICAgICAgY29uc3QgYmVhbSA9IHRoaXMuc2ltLmdldEJlYW0ody5iZWFtSWQpO1xuICAgICAgaWYgKCF2aXMgfHwgIXBvcyB8fCAhYmVhbSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IHRlbnNpb25TdHJldGNoID0gMSArIGJlYW0ubWF4VGVuc2lvblJhdGlvICogMC4yNTtcbiAgICAgIGNvbnN0IGRyb3AgPSBoYW5nRHJvcCAqIHRlbnNpb25TdHJldGNoO1xuICAgICAgY29uc3Qgd3ggPSBwb3MueCArIE1hdGguc2luKHcuc3dpbmdBbmdsZSkgKiBkcm9wO1xuICAgICAgY29uc3Qgd3kgPSBwb3MueSArIE1hdGguY29zKHcuc3dpbmdBbmdsZSkgKiBkcm9wO1xuXG4gICAgICAvLyBTdHJldGNoeSBkb3R0ZWQgdGVuc2lvbiB3aXJlIGZyb20gcm9kIHNsb3QgdG8gd2VpZ2h0XG4gICAgICBjb25zdCB3aXJlQ29sb3IgPSBiZWFtLmJhbGFuY2VkXG4gICAgICAgID8gMHg1YjlhNzZcbiAgICAgICAgOiBiZWFtLm1heFRlbnNpb25SYXRpbyA+IDAuNDVcbiAgICAgICAgICA/IDB4ZDk2YjQzXG4gICAgICAgICAgOiAweDhiNmIyZTtcbiAgICAgIHRoaXMuZHJhd0RvdHRlZExpbmUoXG4gICAgICAgIHRoaXMudGVuc2lvbkdmeCxcbiAgICAgICAgcG9zLngsXG4gICAgICAgIHBvcy55LFxuICAgICAgICB3eCxcbiAgICAgICAgd3kgKyA0LFxuICAgICAgICB3aXJlQ29sb3IsXG4gICAgICAgIDAuODUsXG4gICAgICAgIDEuOCArIGJlYW0ubWF4VGVuc2lvblJhdGlvICogMS40LFxuICAgICAgICA0ICsgYmVhbS5tYXhUZW5zaW9uUmF0aW8gKiAzXG4gICAgICApO1xuXG4gICAgICB2aXMuc3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbih3eCwgd3kpXG4gICAgICAgIC5zZXRTY2FsZSh0aGlzLmdldFdlaWdodFNjYWxlKHcubWFzcykpXG4gICAgICAgIC5zZXRSb3RhdGlvbih3LnN3aW5nQW5nbGUgKiAwLjc1KTtcblxuICAgICAgY29uc3QgYmFkZ2VZID0gd3kgKyB2aXMuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjUyO1xuICAgICAgdmlzLmJhZGdlQmcuY2xlYXIoKTtcbiAgICAgIHZpcy5iYWRnZUJnLmZpbGxTdHlsZSh3LmxvY2tlZCA/IDB4MjMyMDFjIDogMHgzYjM2MzAsIDAuNzgpO1xuICAgICAgdmlzLmJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KHd4IC0gMTcsIGJhZGdlWSAtIDksIDM0LCAxOCwgNik7XG4gICAgICB2aXMuYmFkZ2VUZXh0LnNldFBvc2l0aW9uKHd4LCBiYWRnZVkpLnNldFRleHQody5sb2NrZWQgPyBgJHt3Lm1hc3N9a2dgIDogYCR7dy5tYXNzfWtnYCk7XG4gICAgfVxuXG4gICAgLy8gNi4gUHJlY2lzaW9uIENhbGlwZXJzIERyYWZ0aW5nIE92ZXJsYXlcbiAgICBpZiAodGhpcy5jYWxpcGVyc09uKSB7XG4gICAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5zaW0uYmVhbXMpIHtcbiAgICAgICAgdGhpcy5kcmF3Q2FsaXBlcnNGb3JCZWFtKGIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhpZGUgdW51c2VkIHBvb2xlZCBsYWJlbHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5sYWJlbFBvb2xJbmRleDsgaSA8IHRoaXMuZHluYW1pY0xhYmVscy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5keW5hbWljTGFiZWxzW2ldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIDcuIFNwYXJrbGUgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5tb3Rlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbSA9IHRoaXMubW90ZXNbaV07XG4gICAgICBtLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAobS5saWZlID49IG0ubWF4TGlmZSkge1xuICAgICAgICB0aGlzLm1vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBtLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS55ICs9IG0udnkgKiBkdDtcbiAgICAgIG0udnkgKz0gNDUgKiBkdDtcbiAgICAgIGNvbnN0IGEgPSAxIC0gbS5saWZlIC8gbS5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUobS5jb2xvciwgYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzICogYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGFyYm9yQ3JhbmVNYXN0KHJvb3Q6IEJlYW1SdW50aW1lU3RhdGUsIHBpZXJZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5jcmFuZUdmeDtcbiAgICBjb25zdCBtYXN0VyA9IDI4O1xuICAgIGNvbnN0IHRvcFkgPSByb290LnBpdm90WTtcbiAgICBjb25zdCBsZWZ0WCA9IHJvb3QucGl2b3RYIC0gbWFzdFcgLyAyO1xuICAgIGNvbnN0IHJpZ2h0WCA9IHJvb3QucGl2b3RYICsgbWFzdFcgLyAyO1xuXG4gICAgLy8gU3RlZWwgdG93ZXIgcmFpbHNcbiAgICBnLmxpbmVTdHlsZSg0LCAweDRiNWM2YiwgMC45Mik7XG4gICAgZy5saW5lQmV0d2VlbihsZWZ0WCwgdG9wWSwgbGVmdFggLSA2LCBwaWVyWSk7XG4gICAgZy5saW5lQmV0d2VlbihyaWdodFgsIHRvcFksIHJpZ2h0WCArIDYsIHBpZXJZKTtcblxuICAgIC8vIEFyY2hpdGVjdHVyYWwgbGF0dGljZSBjcm9zcy1icmFjaW5nXG4gICAgY29uc3Qgc3RlcHMgPSA4O1xuICAgIGcubGluZVN0eWxlKDIsIDB4NmI3ZjkwLCAwLjc1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQwID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgdDEgPSAoaSArIDEpIC8gc3RlcHM7XG4gICAgICBjb25zdCB5MCA9IFBoYXNlci5NYXRoLkxpbmVhcih0b3BZLCBwaWVyWSwgdDApO1xuICAgICAgY29uc3QgeTEgPSBQaGFzZXIuTWF0aC5MaW5lYXIodG9wWSwgcGllclksIHQxKTtcbiAgICAgIGNvbnN0IGx4MCA9IFBoYXNlci5NYXRoLkxpbmVhcihsZWZ0WCwgbGVmdFggLSA2LCB0MCk7XG4gICAgICBjb25zdCByeDAgPSBQaGFzZXIuTWF0aC5MaW5lYXIocmlnaHRYLCByaWdodFggKyA2LCB0MCk7XG4gICAgICBjb25zdCBseDEgPSBQaGFzZXIuTWF0aC5MaW5lYXIobGVmdFgsIGxlZnRYIC0gNiwgdDEpO1xuICAgICAgY29uc3QgcngxID0gUGhhc2VyLk1hdGguTGluZWFyKHJpZ2h0WCwgcmlnaHRYICsgNiwgdDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihseDAsIHkwLCByeDEsIHkxKTtcbiAgICAgIGcubGluZUJldHdlZW4ocngwLCB5MCwgbHgxLCB5MSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGx4MCwgeTAsIHJ4MCwgeTApO1xuICAgIH1cblxuICAgIC8vIFBpZXIgYmFzZSBmb290aW5nXG4gICAgZy5maWxsU3R5bGUoMHgzYTQ4NTQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHJvb3QucGl2b3RYIC0gMzAsIHBpZXJZIC0gMTQsIDYwLCAxNiwgNCk7XG5cbiAgICAvLyBUb3AgQS1mcmFtZSBhcGV4IGFib3ZlIGNyYW5lIHBpdm90XG4gICAgY29uc3QgYXBleFkgPSB0b3BZIC0gNDI7XG4gICAgZy5saW5lU3R5bGUoMywgMHg0YjVjNmIsIDAuOSk7XG4gICAgZy5saW5lQmV0d2VlbihsZWZ0WCwgdG9wWSwgcm9vdC5waXZvdFgsIGFwZXhZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHJpZ2h0WCwgdG9wWSwgcm9vdC5waXZvdFgsIGFwZXhZKTtcbiAgICBnLmZpbGxTdHlsZSgweGM5YTQ1YywgMSk7XG4gICAgZy5maWxsQ2lyY2xlKHJvb3QucGl2b3RYLCBhcGV4WSwgNSk7XG5cbiAgICAvLyBTdWJ0bGUgc3RheSBjYWJsZXMgdG8gY3JhbmUgamliIGVuZHNcbiAgICBjb25zdCBseCA9IHJvb3QucGl2b3RYICsgTWF0aC5jb3Mocm9vdC5hbmdsZSkgKiAocm9vdC5jb25maWcubGVmdFVuaXRzICogcm9vdC51bml0UHgpO1xuICAgIGNvbnN0IGx5ID0gcm9vdC5waXZvdFkgKyBNYXRoLnNpbihyb290LmFuZ2xlKSAqIChyb290LmNvbmZpZy5sZWZ0VW5pdHMgKiByb290LnVuaXRQeCk7XG4gICAgY29uc3QgcnggPSByb290LnBpdm90WCArIE1hdGguY29zKHJvb3QuYW5nbGUpICogKHJvb3QuY29uZmlnLnJpZ2h0VW5pdHMgKiByb290LnVuaXRQeCk7XG4gICAgY29uc3QgcnkgPSByb290LnBpdm90WSArIE1hdGguc2luKHJvb3QuYW5nbGUpICogKHJvb3QuY29uZmlnLnJpZ2h0VW5pdHMgKiByb290LnVuaXRQeCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDhiNmIyZSwgMC41NSk7XG4gICAgZy5saW5lQmV0d2Vlbihyb290LnBpdm90WCwgYXBleFksIGx4LCBseSk7XG4gICAgZy5saW5lQmV0d2Vlbihyb290LnBpdm90WCwgYXBleFksIHJ4LCByeSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCZWFtQW5kVGVuc2lvbihiOiBCZWFtUnVudGltZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubW9iaWxlR2Z4O1xuICAgIGNvbnN0IHRnID0gdGhpcy50ZW5zaW9uR2Z4O1xuXG4gICAgLy8gU3VzcGVuc2lvbiBjYWJsZSBmcm9tIGNlaWxpbmcgb3IgcGFyZW50IHNsb3QgKHNraXAgZm9yIGNyYW5lIHJvb3Qgd2hpY2ggc2l0cyBvbiBtYXN0KVxuICAgIGlmICghYi5jb25maWcuaXNDcmFuZSkge1xuICAgICAgaWYgKCFiLmNvbmZpZy5wYXJlbnRCZWFtSWQpIHtcbiAgICAgICAgLy8gQ2VpbGluZyBicmFzcyBtb3VudFxuICAgICAgICBnLmZpbGxTdHlsZSgweDhiNmIyZSwgMC45KTtcbiAgICAgICAgZy5maWxsUm91bmRlZFJlY3QoYi5hbmNob3JYIC0gMTYsIGIuYW5jaG9yWSAtIDQsIDMyLCA4LCAzKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNhYmxlQ29sID0gYi5iYWxhbmNlZCA/IDB4NWI5YTc2IDogMHg4YjZiMmU7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBjYWJsZUNvbCwgMC44KTtcbiAgICAgIGcubGluZUJldHdlZW4oYi5hbmNob3JYLCBiLmFuY2hvclksIGIucGl2b3RYLCBiLnBpdm90WSk7XG4gICAgfVxuXG4gICAgY29uc3QgbGVmdERpc3QgPSBiLmNvbmZpZy5sZWZ0VW5pdHMgKiBiLnVuaXRQeDtcbiAgICBjb25zdCByaWdodERpc3QgPSBiLmNvbmZpZy5yaWdodFVuaXRzICogYi51bml0UHg7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoYi5hbmdsZSk7XG4gICAgY29uc3Qgc2luID0gTWF0aC5zaW4oYi5hbmdsZSk7XG5cbiAgICBjb25zdCBseCA9IGIucGl2b3RYICsgY29zICogbGVmdERpc3Q7XG4gICAgY29uc3QgbHkgPSBiLnBpdm90WSArIHNpbiAqIGxlZnREaXN0O1xuICAgIGNvbnN0IHJ4ID0gYi5waXZvdFggKyBjb3MgKiByaWdodERpc3Q7XG4gICAgY29uc3QgcnkgPSBiLnBpdm90WSArIHNpbiAqIHJpZ2h0RGlzdDtcblxuICAgIC8vIFN0cmV0Y2h5IGRvdHRlZCB0b3JxdWUtcHVsbCBsaW5lcyBvbiB0aGUgaGVhdmllciBzaWRlIG9mIHRoZSBiZWFtXG4gICAgaWYgKE1hdGguYWJzKGIubmV0VG9ycXVlTm0pID4gMC41KSB7XG4gICAgICBjb25zdCBoZWF2eVNpZ24gPSBNYXRoLnNpZ24oYi5uZXRUb3JxdWVObSk7XG4gICAgICBjb25zdCBlbmRYID0gaGVhdnlTaWduID4gMCA/IHJ4IDogbHg7XG4gICAgICBjb25zdCBlbmRZID0gaGVhdnlTaWduID4gMCA/IHJ5IDogbHk7XG4gICAgICBjb25zdCBwdWxsQ29sb3IgPSBiLm1heFRlbnNpb25SYXRpbyA+IDAuNSA/IDB4ZDk2YjQzIDogMHhjOTk2M2I7XG4gICAgICBjb25zdCBkcm9wTGVuID0gMjIgKyBiLm1heFRlbnNpb25SYXRpbyAqIDM0O1xuICAgICAgdGhpcy5kcmF3RG90dGVkTGluZShcbiAgICAgICAgdGcsXG4gICAgICAgIGVuZFgsXG4gICAgICAgIGVuZFksXG4gICAgICAgIGVuZFgsXG4gICAgICAgIGVuZFkgKyBkcm9wTGVuLFxuICAgICAgICBwdWxsQ29sb3IsXG4gICAgICAgIDAuNSArIGIubWF4VGVuc2lvblJhdGlvICogMC40NSxcbiAgICAgICAgMixcbiAgICAgICAgNSArIGIubWF4VGVuc2lvblJhdGlvICogNFxuICAgICAgKTtcbiAgICAgIC8vIFNtYWxsIGRvd253YXJkIHRlbnNpb24gY2hldnJvblxuICAgICAgdGcubGluZVN0eWxlKDIsIHB1bGxDb2xvciwgMC43NSk7XG4gICAgICB0Zy5saW5lQmV0d2VlbihlbmRYIC0gNSwgZW5kWSArIGRyb3BMZW4gLSA1LCBlbmRYLCBlbmRZICsgZHJvcExlbik7XG4gICAgICB0Zy5saW5lQmV0d2VlbihlbmRYICsgNSwgZW5kWSArIGRyb3BMZW4gLSA1LCBlbmRYLCBlbmRZICsgZHJvcExlbik7XG4gICAgfVxuXG4gICAgLy8gUm9kIHJlbmRlcmluZzogSGFyYm9yIGNyYW5lIHRydXNzIHZzIFNjYW5kaW5hdmlhbiBicnVzaGVkIGJyYXNzIHJvZFxuICAgIGlmIChiLmNvbmZpZy5pc0NyYW5lKSB7XG4gICAgICAvLyBBcmNoaXRlY3R1cmFsIE5vcmRpYyBjcmFuZSBib29tXG4gICAgICBjb25zdCB0cnVzc0ggPSAxNDtcbiAgICAgIGNvbnN0IG54ID0gLXNpbiAqIHRydXNzSDtcbiAgICAgIGNvbnN0IG55ID0gY29zICogdHJ1c3NIO1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHgzYjRkNWMsIDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihseCwgbHksIHJ4LCByeSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGM5YTQ1YywgMC45NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGx4ICsgbngsIGx5ICsgbnksIHJ4ICsgbngsIHJ5ICsgbnkpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweDZiN2Y5MCwgMC43NSk7XG4gICAgICBmb3IgKGxldCB1ID0gYi5jb25maWcubGVmdFVuaXRzOyB1IDwgYi5jb25maWcucmlnaHRVbml0czsgdSsrKSB7XG4gICAgICAgIGNvbnN0IHgwID0gYi5waXZvdFggKyBjb3MgKiAodSAqIGIudW5pdFB4KTtcbiAgICAgICAgY29uc3QgeTAgPSBiLnBpdm90WSArIHNpbiAqICh1ICogYi51bml0UHgpO1xuICAgICAgICBjb25zdCB4MSA9IGIucGl2b3RYICsgY29zICogKCh1ICsgMSkgKiBiLnVuaXRQeCk7XG4gICAgICAgIGNvbnN0IHkxID0gYi5waXZvdFkgKyBzaW4gKiAoKHUgKyAxKSAqIGIudW5pdFB4KTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4MCwgeTAsIHgxICsgbngsIHkxICsgbnkpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgwICsgbngsIHkwICsgbnksIHgxLCB5MSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNoYWRvdyArIGJydXNoZWQgYnJhc3MgYm9keSArIGhpZ2hsaWdodFxuICAgICAgZy5saW5lU3R5bGUoNywgMHg4YjZiMmUsIDAuNzUpO1xuICAgICAgZy5saW5lQmV0d2VlbihseCwgbHkgKyAxLjUsIHJ4LCByeSArIDEuNSk7XG4gICAgICBnLmxpbmVTdHlsZSg1LCAweGM5YTQ1YywgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGx4LCBseSwgcngsIHJ5KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhmM2U0YjgsIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2VlbihseCwgbHkgLSAxLjIsIHJ4LCByeSAtIDEuMik7XG4gICAgfVxuXG4gICAgLy8gTWFjaGluZWQgYnJhc3MgZW5kIGNhcHNcbiAgICBnLmZpbGxTdHlsZSgweDhiNmIyZSwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGx4LCBseSwgNC41KTtcbiAgICBnLmZpbGxDaXJjbGUocngsIHJ5LCA0LjUpO1xuXG4gICAgLy8gU2xvdCBub3RjaGVzIGFsb25nIHRoZSByb2RcbiAgICBjb25zdCBoaWdobGlnaHRBdmFpbGFibGUgPSB0aGlzLmRyYWdTdGF0ZS5hY3RpdmUgfHwgdGhpcy5zZWxlY3RlZFRyYXlNYXNzICE9PSBudWxsO1xuICAgIGZvciAobGV0IHMgPSBiLmNvbmZpZy5sZWZ0VW5pdHM7IHMgPD0gYi5jb25maWcucmlnaHRVbml0czsgcysrKSB7XG4gICAgICBpZiAocyA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBzeCA9IGIucGl2b3RYICsgY29zICogKHMgKiBiLnVuaXRQeCk7XG4gICAgICBjb25zdCBzeSA9IGIucGl2b3RZICsgc2luICogKHMgKiBiLnVuaXRQeCk7XG4gICAgICBjb25zdCBvY2N1cGllZCA9IHRoaXMuc2ltLmlzU2xvdE9jY3VwaWVkKGIuY29uZmlnLmlkLCBzLCB0aGlzLmRyYWdTdGF0ZS53ZWlnaHRJZCk7XG5cbiAgICAgIGlmICghb2NjdXBpZWQgJiYgaGlnaGxpZ2h0QXZhaWxhYmxlKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NWI5YTc2LCAwLjIyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgMTApO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NWI5YTc2LCAwLjg1KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUoc3gsIHN5LCA2LjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmYWY3ZjEsIDAuOSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIDMuMik7XG4gICAgICAgIGcubGluZVN0eWxlKDEuMiwgMHg4YjZiMmUsIDAuOSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHN4LCBzeSwgMy44KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIHNsb3QgbnVtYmVyIHdoZW4gcGxhY2luZyBvciBjYWxpcGVycyBlbmFibGVkXG4gICAgICBpZiAoaGlnaGxpZ2h0QXZhaWxhYmxlIHx8IHRoaXMuY2FsaXBlcnNPbikge1xuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFjcXVpcmVMYWJlbCgpO1xuICAgICAgICBpZiAobGJsKSB7XG4gICAgICAgICAgbGJsXG4gICAgICAgICAgICAuc2V0UG9zaXRpb24oc3gsIHN5IC0gMTYpXG4gICAgICAgICAgICAuc2V0VGV4dChgJHtNYXRoLmFicyhzKX1tYClcbiAgICAgICAgICAgIC5zZXRGb250U2l6ZSgnMTBweCcpXG4gICAgICAgICAgICAuc2V0Q29sb3IoJyM2RTYyNTQnKVxuICAgICAgICAgICAgLnNldEJhY2tncm91bmRDb2xvcigncmdiYSgyNTAsIDI0NywgMjQxLCAwLjcyKScpXG4gICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdsb3dpbmcgUGl2b3QgSHViXG4gICAgaWYgKGIuYmFsYW5jZWQpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMTQgKyBNYXRoLnNpbih0aGlzLnNpbS5lbGFwc2VkU2VjICogNC41KSAqIDM7XG4gICAgICBnLmZpbGxTdHlsZSgweDViOWE3NiwgMC4yNCk7XG4gICAgICBnLmZpbGxDaXJjbGUoYi5waXZvdFgsIGIucGl2b3RZLCBwdWxzZSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDViOWE3NiwgMC44NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShiLnBpdm90WCwgYi5waXZvdFksIDEwKTtcbiAgICB9IGVsc2UgaWYgKE1hdGguYWJzKGIuYW5nbGUpID4gQ1JJVElDQUxfQU5HTEVfUkFEICogMC43OCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhkOTZiNDMsIDAuMjgpO1xuICAgICAgZy5maWxsQ2lyY2xlKGIucGl2b3RYLCBiLnBpdm90WSwgMTYpO1xuICAgIH1cblxuICAgIGcuZmlsbFN0eWxlKDB4ZmFmN2YxLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoYi5waXZvdFgsIGIucGl2b3RZLCA3KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGIuYmFsYW5jZWQgPyAweDQ2NmI1YSA6IDB4OGI2YjJlLCAxKTtcbiAgICBnLnN0cm9rZUNpcmNsZShiLnBpdm90WCwgYi5waXZvdFksIDcpO1xuXG4gICAgLy8gSG9sZC10by1jbGVhciBlcXVpbGlicml1bSBhcmMgYXJvdW5kIHJvb3QgcGl2b3RcbiAgICBpZiAoXG4gICAgICBiID09PSB0aGlzLnNpbS5iZWFtc1swXSAmJlxuICAgICAgdGhpcy5tb2RlID09PSAnd29ya3Nob3AnICYmXG4gICAgICB0aGlzLnNpbS5hbGxCYWxhbmNlZEhvbGQgPiAwLjA1ICYmXG4gICAgICAhdGhpcy5zaW0uY2xlYXJlZFxuICAgICkge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMSwgdGhpcy5zaW0uYWxsQmFsYW5jZWRIb2xkIC8gSE9MRF9UT19DTEVBUl9TRUMpO1xuICAgICAgZy5saW5lU3R5bGUoMy41LCAweDQ2NmI1YSwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoXG4gICAgICAgIGIucGl2b3RYLFxuICAgICAgICBiLnBpdm90WSxcbiAgICAgICAgMTYsXG4gICAgICAgIC1NYXRoLlBJIC8gMixcbiAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBwY3QsXG4gICAgICAgIGZhbHNlXG4gICAgICApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FsaXBlcnNGb3JCZWFtKGI6IEJlYW1SdW50aW1lU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBjZyA9IHRoaXMuY2FsaXBlckdmeDtcbiAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyhiLmFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbihiLmFuZ2xlKTtcblxuICAgIC8vIE5ldCB0b3JxdWUgYmFkZ2UgcmlnaHQgYWJvdmUgdGhlIHBpdm90XG4gICAgY29uc3QgbmV0TGFiZWwgPSB0aGlzLmFjcXVpcmVMYWJlbCgpO1xuICAgIGlmIChuZXRMYWJlbCkge1xuICAgICAgY29uc3Qgc2lnbiA9IGIubmV0VG9ycXVlTm0gPiAwLjQgPyAnKycgOiAnJztcbiAgICAgIG5ldExhYmVsXG4gICAgICAgIC5zZXRQb3NpdGlvbihiLnBpdm90WCwgYi5waXZvdFkgLSAzMClcbiAgICAgICAgLnNldFRleHQoYFx1MDNBM1x1MDNDNCA9ICR7c2lnbn0ke01hdGgucm91bmQoYi5uZXRUb3JxdWVObSl9IE5cdTAwQjdtYClcbiAgICAgICAgLnNldEZvbnRTaXplKCcxMXB4JylcbiAgICAgICAgLnNldENvbG9yKGIuYmFsYW5jZWQgPyAnIzJENUE0MycgOiAnI0E2NDYyOCcpXG4gICAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IoYi5iYWxhbmNlZCA/ICdyZ2JhKDIyOSwgMjQzLCAyMzQsIDAuOTQpJyA6ICdyZ2JhKDI1MiwgMjM2LCAyMzAsIDAuOTQpJylcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gQ2FsaXBlciBsZXZlci1hcm0gYnJhY2tldHMgZm9yIGVhY2ggd2VpZ2h0IG9uIHRoaXMgYmVhbVxuICAgIGNvbnN0IHdlaWdodHMgPSB0aGlzLnNpbS5nZXRXZWlnaHRzT25CZWFtKGIuY29uZmlnLmlkKTtcbiAgICBmb3IgKGNvbnN0IHcgb2Ygd2VpZ2h0cykge1xuICAgICAgY29uc3QgZGlzdCA9IHcuc2xvdCAqIGIudW5pdFB4O1xuICAgICAgY29uc3Qgc3ggPSBiLnBpdm90WCArIGNvcyAqIGRpc3Q7XG4gICAgICBjb25zdCBzeSA9IGIucGl2b3RZICsgc2luICogZGlzdDtcbiAgICAgIGNvbnN0IG9mZnNldFkgPSAtMTA7XG4gICAgICBjb25zdCBwMHggPSBiLnBpdm90WDtcbiAgICAgIGNvbnN0IHAweSA9IGIucGl2b3RZICsgb2Zmc2V0WTtcbiAgICAgIGNvbnN0IHAxeCA9IHN4O1xuICAgICAgY29uc3QgcDF5ID0gc3kgKyBvZmZzZXRZO1xuXG4gICAgICBjZy5saW5lU3R5bGUoMS40LCAweDJmNGQ3YSwgMC43Mik7XG4gICAgICBjZy5saW5lQmV0d2VlbihwMHgsIHAweSwgcDF4LCBwMXkpO1xuICAgICAgY2cubGluZUJldHdlZW4ocDF4LCBwMXkgLSA0LCBwMXgsIHAxeSArIDQpO1xuXG4gICAgICBjb25zdCB0YXUgPSB3LnNsb3QgKiB3Lm1hc3MgKiBHUkFWSVRZO1xuICAgICAgY29uc3QgdGF1TGJsID0gdGhpcy5hY3F1aXJlTGFiZWwoKTtcbiAgICAgIGlmICh0YXVMYmwpIHtcbiAgICAgICAgY29uc3Qgc2lnbiA9IHRhdSA+IDAgPyAnKycgOiAnJztcbiAgICAgICAgdGF1TGJsXG4gICAgICAgICAgLnNldFBvc2l0aW9uKHN4LCBzeSArIDcyKVxuICAgICAgICAgIC5zZXRUZXh0KGByPSR7TWF0aC5hYnMody5zbG90KX1tIFx1MDBCNyAke3NpZ259JHt0YXV9Tlx1MDBCN21gKVxuICAgICAgICAgIC5zZXRGb250U2l6ZSgnMTBweCcpXG4gICAgICAgICAgLnNldENvbG9yKCcjMkY0RDdBJylcbiAgICAgICAgICAuc2V0QmFja2dyb3VuZENvbG9yKCdyZ2JhKDI1MCwgMjQ3LCAyNDEsIDAuOSknKVxuICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENhbGlwZXIgdGFnIGZvciBoYW5naW5nIHN1Yi1iZWFtc1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgdGhpcy5zaW0uYmVhbXMpIHtcbiAgICAgIGlmIChjaGlsZC5jb25maWcucGFyZW50QmVhbUlkID09PSBiLmNvbmZpZy5pZCAmJiBjaGlsZC5jb25maWcucGFyZW50U2xvdCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gY2hpbGQuY29uZmlnLnBhcmVudFNsb3QgKiBiLnVuaXRQeDtcbiAgICAgICAgY29uc3Qgc3ggPSBiLnBpdm90WCArIGNvcyAqIGRpc3Q7XG4gICAgICAgIGNvbnN0IHN5ID0gYi5waXZvdFkgKyBzaW4gKiBkaXN0O1xuICAgICAgICBjb25zdCBzdWJUYXUgPSBjaGlsZC5jb25maWcucGFyZW50U2xvdCAqIGNoaWxkLnN1YnRyZWVNYXNzS2cgKiBHUkFWSVRZO1xuICAgICAgICBjb25zdCBsYmwgPSB0aGlzLmFjcXVpcmVMYWJlbCgpO1xuICAgICAgICBpZiAobGJsKSB7XG4gICAgICAgICAgY29uc3Qgc2lnbiA9IHN1YlRhdSA+IDAgPyAnKycgOiAnJztcbiAgICAgICAgICBsYmxcbiAgICAgICAgICAgIC5zZXRQb3NpdGlvbihzeCwgc3kgKyAyNClcbiAgICAgICAgICAgIC5zZXRUZXh0KGB0aWVyICR7Y2hpbGQuc3VidHJlZU1hc3NLZ31rZyAoJHtzaWdufSR7c3ViVGF1fU5cdTAwQjdtKWApXG4gICAgICAgICAgICAuc2V0Rm9udFNpemUoJzEwcHgnKVxuICAgICAgICAgICAgLnNldENvbG9yKCcjOEM2RDMyJylcbiAgICAgICAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IoJ3JnYmEoMjUwLCAyNDcsIDI0MSwgMC45KScpXG4gICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RvdHRlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgwOiBudW1iZXIsXG4gICAgeTA6IG51bWJlcixcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgZGFzaExlbjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0geDEgLSB4MDtcbiAgICBjb25zdCBkeSA9IHkxIC0geTA7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBpZiAoZGlzdCA8IDEpIHJldHVybjtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoZGlzdCAvIChkYXNoTGVuICogMS44KSkpO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQwID0gKGkgKiBkYXNoTGVuICogMS44KSAvIGRpc3Q7XG4gICAgICBjb25zdCB0MSA9IE1hdGgubWluKDEsIChpICogZGFzaExlbiAqIDEuOCArIGRhc2hMZW4pIC8gZGlzdCk7XG4gICAgICBpZiAodDAgPj0gMSkgYnJlYWs7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgwICsgZHggKiB0MCwgeTAgKyBkeSAqIHQwLCB4MCArIGR4ICogdDEsIHkwICsgZHkgKiB0MSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhY3F1aXJlTGFiZWwoKTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsIHtcbiAgICBpZiAodGhpcy5sYWJlbFBvb2xJbmRleCA+PSB0aGlzLmR5bmFtaWNMYWJlbHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy5keW5hbWljTGFiZWxzW3RoaXMubGFiZWxQb29sSW5kZXgrK107XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBHYW1lTW9kZSA9ICdzYW5kYm94JyB8ICd3b3Jrc2hvcCc7XG5leHBvcnQgdHlwZSBTdGFnZVRoZW1lID0gJ2dhbGxlcnknIHwgJ2hhcmJvcic7XG5leHBvcnQgdHlwZSBTY3JlZW5TdGF0ZSA9ICd0aXRsZScgfCAncGxheWluZycgfCAnbGV2ZWxfY2xlYXInIHwgJ3RvcHBsZWQnIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IHR5cGUgV2VpZ2h0TWFzcyA9IDEgfCAyIHwgMyB8IDU7XG5cbmV4cG9ydCBpbnRlcmZhY2UgV2VpZ2h0U3BlYyB7XG4gIG1hc3M6IFdlaWdodE1hc3M7XG4gIHRleHR1cmVLZXk6IHN0cmluZztcbiAgbGFiZWw6IHN0cmluZztcbiAgY29sb3JIZXg6IHN0cmluZztcbiAgY29sb3JJbnQ6IG51bWJlcjtcbiAgZGlzcGxheUhlaWdodDogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgV0VJR0hUX1NQRUNTOiBSZWNvcmQ8V2VpZ2h0TWFzcywgV2VpZ2h0U3BlYz4gPSB7XG4gIDE6IHtcbiAgICBtYXNzOiAxLFxuICAgIHRleHR1cmVLZXk6ICd3ZWlnaHRfMWtnJyxcbiAgICBsYWJlbDogJzEga2cnLFxuICAgIGNvbG9ySGV4OiAnI0M5OTYzQicsXG4gICAgY29sb3JJbnQ6IDB4Yzk5NjNiLFxuICAgIGRpc3BsYXlIZWlnaHQ6IDQyLFxuICB9LFxuICAyOiB7XG4gICAgbWFzczogMixcbiAgICB0ZXh0dXJlS2V5OiAnd2VpZ2h0XzJrZycsXG4gICAgbGFiZWw6ICcyIGtnJyxcbiAgICBjb2xvckhleDogJyNDODZENTEnLFxuICAgIGNvbG9ySW50OiAweGM4NmQ1MSxcbiAgICBkaXNwbGF5SGVpZ2h0OiA0OCxcbiAgfSxcbiAgMzoge1xuICAgIG1hc3M6IDMsXG4gICAgdGV4dHVyZUtleTogJ3dlaWdodF8za2cnLFxuICAgIGxhYmVsOiAnMyBrZycsXG4gICAgY29sb3JIZXg6ICcjMkY0RDdBJyxcbiAgICBjb2xvckludDogMHgyZjRkN2EsXG4gICAgZGlzcGxheUhlaWdodDogNTYsXG4gIH0sXG4gIDU6IHtcbiAgICBtYXNzOiA1LFxuICAgIHRleHR1cmVLZXk6ICd3ZWlnaHRfNWtnJyxcbiAgICBsYWJlbDogJzUga2cnLFxuICAgIGNvbG9ySGV4OiAnIzQ2NkI1QScsXG4gICAgY29sb3JJbnQ6IDB4NDY2YjVhLFxuICAgIGRpc3BsYXlIZWlnaHQ6IDU4LFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBQbGFjZWRXZWlnaHQge1xuICBpZDogc3RyaW5nO1xuICBiZWFtSWQ6IHN0cmluZztcbiAgc2xvdDogbnVtYmVyOyAvLyBsZXZlci1hcm0gciBpbiBtZXRlcnMgKG5lZ2F0aXZlID0gbGVmdCwgcG9zaXRpdmUgPSByaWdodClcbiAgbWFzczogV2VpZ2h0TWFzcztcbiAgbG9ja2VkOiBib29sZWFuO1xuICBzd2luZ0FuZ2xlOiBudW1iZXI7XG4gIHN3aW5nVmVsOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQmVhbUNvbmZpZyB7XG4gIGlkOiBzdHJpbmc7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHBhcmVudEJlYW1JZDogc3RyaW5nIHwgbnVsbDtcbiAgcGFyZW50U2xvdDogbnVtYmVyIHwgbnVsbDtcbiAgY2FibGVMZW5ndGg6IG51bWJlcjsgLy8gbm9ybWFsaXplZCB2ZXJ0aWNhbCBkcm9wIGluIGRlc2lnbiB1bml0c1xuICBsZWZ0VW5pdHM6IG51bWJlcjsgLy8gZS5nLiAtNFxuICByaWdodFVuaXRzOiBudW1iZXI7IC8vIGUuZy4gNFxuICBpc0NyYW5lPzogYm9vbGVhbjtcbiAgZml4ZWRXZWlnaHRzOiBBcnJheTx7IHNsb3Q6IG51bWJlcjsgbWFzczogV2VpZ2h0TWFzcyB9Pjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBXaW5kQ29uZmlnIHtcbiAgZW5hYmxlZDogYm9vbGVhbjtcbiAgaW50ZXJ2YWxTZWM6IG51bWJlcjtcbiAgZHVyYXRpb25TZWM6IG51bWJlcjtcbiAgc3RyZW5ndGg6IG51bWJlcjsgLy8gdG9ycXVlIHBlcnR1cmJhdGlvbiBmYWN0b3Jcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMZXZlbENvbmZpZyB7XG4gIGlkOiBzdHJpbmc7XG4gIGluZGV4OiBudW1iZXI7IC8vIDAgZm9yIHNhbmRib3gsIDEuLjYgZm9yIHdvcmtzaG9wXG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGhpbnQ6IHN0cmluZztcbiAgdGhlbWU6IFN0YWdlVGhlbWU7XG4gIG1vZGU6IEdhbWVNb2RlO1xuICBiZWFtczogQmVhbUNvbmZpZ1tdO1xuICB0cmF5V2VpZ2h0czogV2VpZ2h0TWFzc1tdOyAvLyBmaW5pdGUgcG9vbCBpbiB3b3Jrc2hvcDsgaW5maW5pdGUgcGFsZXR0ZSBpbiBzYW5kYm94XG4gIHdpbmQ6IFdpbmRDb25maWc7XG4gIGNhbGlwZXJzSW5jbHVkZWQ/OiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEJlYW1SdW50aW1lU3RhdGUge1xuICBjb25maWc6IEJlYW1Db25maWc7XG4gIGFuZ2xlOiBudW1iZXI7IC8vIHJhZGlhbnMsIDAgPSBob3Jpem9udGFsXG4gIGFuZ3VsYXJWZWxvY2l0eTogbnVtYmVyO1xuICBuZXRUb3JxdWVObTogbnVtYmVyOyAvLyBOKm0gKHVzaW5nIGcgPSAxMCBtL3NeMiBmb3IgY3Jpc3AgSFMgcGh5c2ljcyBtZW50YWwgbWF0aClcbiAgd2luZFRvcnF1ZU5tOiBudW1iZXI7XG4gIHN1YnRyZWVNYXNzS2c6IG51bWJlcjtcbiAgYmFsYW5jZWQ6IGJvb2xlYW47XG4gIHNldHRsZWRUaW1lOiBudW1iZXI7XG4gIHdhc0JhbGFuY2VkOiBib29sZWFuO1xuICBwaXZvdFg6IG51bWJlcjtcbiAgcGl2b3RZOiBudW1iZXI7XG4gIGFuY2hvclg6IG51bWJlcjtcbiAgYW5jaG9yWTogbnVtYmVyO1xuICB1bml0UHg6IG51bWJlcjtcbiAgbWF4VGVuc2lvblJhdGlvOiBudW1iZXI7IC8vIDAuLjEgZm9yIHN0cmV0Y2h5IGRvdHRlZCB0ZW5zaW9uIGxpbmVzXG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIHVubG9ja2VkTGV2ZWw6IG51bWJlcjsgLy8gMS4uNlxuICBjb21wbGV0ZWRMZXZlbHM6IG51bWJlcltdO1xuICBjYWxpcGVyc1VubG9ja2VkOiBib29sZWFuO1xuICBtdXRlZDogYm9vbGVhbjtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiBTY3JlZW5TdGF0ZTtcbiAgICBtb2RlOiBHYW1lTW9kZTtcbiAgICBsZXZlbEluZGV4OiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIGJhbGFuY2VkQmVhbXM6IG51bWJlcjtcbiAgICB0b3RhbEJlYW1zOiBudW1iZXI7XG4gICAgY2FsaXBlcnNPbjogYm9vbGVhbjtcbiAgICBjYWxpcGVyc1VubG9ja2VkOiBib29sZWFuO1xuICAgIHdpbmRBY3RpdmU6IGJvb2xlYW47XG4gICAgcGxheWVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG4gIH07XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRNb2RlPyhtb2RlOiBHYW1lTW9kZSwgbGV2ZWxJbmRleD86IG51bWJlcik6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgICAgICAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gICAgICAgIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIGNsZWFyKCk6IFByb21pc2U8dm9pZD47XG4gICAgICAgIGtleXMoKTogUHJvbWlzZTxzdHJpbmdbXT47XG4gICAgICAgIG9uQXV0b1NhdmUoXG4gICAgICAgICAgY2FsbGJhY2s6IChyZWFzb246IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZCxcbiAgICAgICAgICBvcHRpb25zPzogeyBpbnRlcnZhbE1zPzogbnVtYmVyOyBrZXk/OiBzdHJpbmcgfVxuICAgICAgICApOiAoKSA9PiB2b2lkO1xuICAgICAgfTtcbiAgICAgIGdhbWVwYWQ/OiB7XG4gICAgICAgIHNldENvbnRyb2xzPyhjb25maWc6IHVua25vd24pOiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQmVhbVJ1bnRpbWVTdGF0ZSxcbiAgTGV2ZWxDb25maWcsXG4gIFBsYWNlZFdlaWdodCxcbiAgV2VpZ2h0TWFzcyxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JBVklUWSA9IDEwOyAvLyAxMCBtL3NeMiBmb3IgY2xlYW4gSFMgUGh5c2ljcyB0b3JxdWUgbWF0aCAoXHUwM0M0ID0gciAqIG0gKiAxMClcbmV4cG9ydCBjb25zdCBDUklUSUNBTF9BTkdMRV9SQUQgPSAwLjU2OyAvLyB+MzIgZGVncmVlc1xuZXhwb3J0IGNvbnN0IEVRVUlMSUJSSVVNX1RPUlFVRV9FUFMgPSAwLjU7IC8vIE4qbVxuZXhwb3J0IGNvbnN0IEVRVUlMSUJSSVVNX0FOR0xFX0VQUyA9IDAuMDY1OyAvLyB+My43IGRlZ1xuZXhwb3J0IGNvbnN0IEVRVUlMSUJSSVVNX1ZFTF9FUFMgPSAwLjA5OyAvLyByYWQvc1xuZXhwb3J0IGNvbnN0IEhPTERfVE9fQ0xFQVJfU0VDID0gMS42O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNsb3RXb3JsZFBvc2l0aW9uIHtcbiAgYmVhbUlkOiBzdHJpbmc7XG4gIHNsb3Q6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2ltdWxhdGlvbkV2ZW50cyB7XG4gIG9uQmVhbVNldHRsZWQ/OiAoYmVhbUlkOiBzdHJpbmcsIGJhbGFuY2VkQ291bnQ6IG51bWJlciwgdG90YWxCZWFtczogbnVtYmVyKSA9PiB2b2lkO1xuICBvbldpbmRHdXN0U3RhcnQ/OiAoZGlyZWN0aW9uOiAxIHwgLTEpID0+IHZvaWQ7XG4gIG9uQWxsQmFsYW5jZWQ/OiAoKSA9PiB2b2lkO1xuICBvblRvcHBsZWQ/OiAoYmVhbUlkOiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBNb2JpbGVTaW11bGF0aW9uIHtcbiAgcHVibGljIGxldmVsOiBMZXZlbENvbmZpZztcbiAgcHVibGljIGJlYW1zOiBCZWFtUnVudGltZVN0YXRlW10gPSBbXTtcbiAgcHVibGljIHdlaWdodHM6IFBsYWNlZFdlaWdodFtdID0gW107XG4gIHB1YmxpYyBhdmFpbGFibGVUcmF5OiBXZWlnaHRNYXNzW10gPSBbXTtcbiAgcHVibGljIHdpbmRUaW1lciA9IDA7XG4gIHB1YmxpYyB3aW5kQWN0aXZlID0gZmFsc2U7XG4gIHB1YmxpYyB3aW5kSW50ZW5zaXR5ID0gMDsgLy8gMC4uMSBzbW9vdGggZW52ZWxvcGVcbiAgcHVibGljIHdpbmREaXJlY3Rpb246IDEgfCAtMSA9IDE7XG4gIHB1YmxpYyB3aW5kQ291bnRkb3duID0gMDtcbiAgcHVibGljIGFsbEJhbGFuY2VkSG9sZCA9IDA7XG4gIHB1YmxpYyBjbGVhcmVkID0gZmFsc2U7XG4gIHB1YmxpYyB0b3BwbGVkID0gZmFsc2U7XG4gIHB1YmxpYyB0b3BwbGVTdHJlc3MgPSAwOyAvLyAwLi4xXG4gIHB1YmxpYyBlbGFwc2VkU2VjID0gMDtcblxuICBwcml2YXRlIHdlaWdodENvdW50ZXIgPSAxO1xuICBwcml2YXRlIGV2ZW50czogU2ltdWxhdGlvbkV2ZW50cztcblxuICBjb25zdHJ1Y3RvcihsZXZlbDogTGV2ZWxDb25maWcsIGV2ZW50czogU2ltdWxhdGlvbkV2ZW50cyA9IHt9KSB7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIHRoaXMuZXZlbnRzID0gZXZlbnRzO1xuICAgIHRoaXMucmVzZXQobGV2ZWwpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmJlYW1zID0gbGV2ZWwuYmVhbXMubWFwKChjZmcpID0+ICh7XG4gICAgICBjb25maWc6IGNmZyxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgYW5ndWxhclZlbG9jaXR5OiAwLFxuICAgICAgbmV0VG9ycXVlTm06IDAsXG4gICAgICB3aW5kVG9ycXVlTm06IDAsXG4gICAgICBzdWJ0cmVlTWFzc0tnOiAwLFxuICAgICAgYmFsYW5jZWQ6IGZhbHNlLFxuICAgICAgc2V0dGxlZFRpbWU6IDAsXG4gICAgICB3YXNCYWxhbmNlZDogZmFsc2UsXG4gICAgICBwaXZvdFg6IDAsXG4gICAgICBwaXZvdFk6IDAsXG4gICAgICBhbmNob3JYOiAwLFxuICAgICAgYW5jaG9yWTogMCxcbiAgICAgIHVuaXRQeDogNTQsXG4gICAgICBtYXhUZW5zaW9uUmF0aW86IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy53ZWlnaHRzID0gW107XG4gICAgdGhpcy53ZWlnaHRDb3VudGVyID0gMTtcbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBsZXZlbC5iZWFtcykge1xuICAgICAgZm9yIChjb25zdCBmdyBvZiBjZmcuZml4ZWRXZWlnaHRzKSB7XG4gICAgICAgIHRoaXMud2VpZ2h0cy5wdXNoKHtcbiAgICAgICAgICBpZDogYGZpeGVkXyR7dGhpcy53ZWlnaHRDb3VudGVyKyt9YCxcbiAgICAgICAgICBiZWFtSWQ6IGNmZy5pZCxcbiAgICAgICAgICBzbG90OiBmdy5zbG90LFxuICAgICAgICAgIG1hc3M6IGZ3Lm1hc3MsXG4gICAgICAgICAgbG9ja2VkOiB0cnVlLFxuICAgICAgICAgIHN3aW5nQW5nbGU6IDAsXG4gICAgICAgICAgc3dpbmdWZWw6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYXZhaWxhYmxlVHJheSA9IFsuLi5sZXZlbC50cmF5V2VpZ2h0c107XG4gICAgdGhpcy53aW5kVGltZXIgPSBsZXZlbC53aW5kLmVuYWJsZWQgPyBsZXZlbC53aW5kLmludGVydmFsU2VjICogMC41NSA6IDA7XG4gICAgdGhpcy53aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy53aW5kSW50ZW5zaXR5ID0gMDtcbiAgICB0aGlzLndpbmREaXJlY3Rpb24gPSAxO1xuICAgIHRoaXMud2luZENvdW50ZG93biA9IGxldmVsLndpbmQuZW5hYmxlZCA/IGxldmVsLndpbmQuaW50ZXJ2YWxTZWMgKiAwLjQ1IDogMDtcbiAgICB0aGlzLmFsbEJhbGFuY2VkSG9sZCA9IDA7XG4gICAgdGhpcy5jbGVhcmVkID0gZmFsc2U7XG4gICAgdGhpcy50b3BwbGVkID0gZmFsc2U7XG4gICAgdGhpcy50b3BwbGVTdHJlc3MgPSAwO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICAvLyBJbml0aWFsaXplIHRvcnF1ZSAmIGluaXRpYWwgZ2VudGxlIHRpbHQgc28gcGxheWVyIGltbWVkaWF0ZWx5IHNlZXMgaW1iYWxhbmNlXG4gICAgdGhpcy5jb21wdXRlSGllcmFyY2h5TWV0cmljcygpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICBpZiAoTWF0aC5hYnMoYi5uZXRUb3JxdWVObSkgPiBFUVVJTElCUklVTV9UT1JRVUVfRVBTKSB7XG4gICAgICAgIGIuYW5nbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChiLm5ldFRvcnF1ZU5tICogMC4wMDIyLCAtMC4yNiwgMC4yNik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEJlYW0oYmVhbUlkOiBzdHJpbmcpOiBCZWFtUnVudGltZVN0YXRlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5iZWFtcy5maW5kKChiKSA9PiBiLmNvbmZpZy5pZCA9PT0gYmVhbUlkKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRXZWlnaHRzT25CZWFtKGJlYW1JZDogc3RyaW5nKTogUGxhY2VkV2VpZ2h0W10ge1xuICAgIHJldHVybiB0aGlzLndlaWdodHMuZmlsdGVyKCh3KSA9PiB3LmJlYW1JZCA9PT0gYmVhbUlkKTtcbiAgfVxuXG4gIHB1YmxpYyBpc1Nsb3RPY2N1cGllZChiZWFtSWQ6IHN0cmluZywgc2xvdDogbnVtYmVyLCBleGNsdWRlV2VpZ2h0SWQ/OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAoc2xvdCA9PT0gMCkgcmV0dXJuIHRydWU7XG4gICAgY29uc3QgaGFzQ2hpbGQgPSB0aGlzLmJlYW1zLnNvbWUoXG4gICAgICAoYikgPT4gYi5jb25maWcucGFyZW50QmVhbUlkID09PSBiZWFtSWQgJiYgYi5jb25maWcucGFyZW50U2xvdCA9PT0gc2xvdFxuICAgICk7XG4gICAgaWYgKGhhc0NoaWxkKSByZXR1cm4gdHJ1ZTtcbiAgICByZXR1cm4gdGhpcy53ZWlnaHRzLnNvbWUoXG4gICAgICAodykgPT4gdy5iZWFtSWQgPT09IGJlYW1JZCAmJiB3LnNsb3QgPT09IHNsb3QgJiYgdy5pZCAhPT0gZXhjbHVkZVdlaWdodElkXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZVdlaWdodEZyb21UcmF5KGJlYW1JZDogc3RyaW5nLCBzbG90OiBudW1iZXIsIG1hc3M6IFdlaWdodE1hc3MpOiBQbGFjZWRXZWlnaHQgfCBudWxsIHtcbiAgICBjb25zdCBiZWFtID0gdGhpcy5nZXRCZWFtKGJlYW1JZCk7XG4gICAgaWYgKCFiZWFtKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoc2xvdCA8IGJlYW0uY29uZmlnLmxlZnRVbml0cyB8fCBzbG90ID4gYmVhbS5jb25maWcucmlnaHRVbml0cyB8fCBzbG90ID09PSAwKSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5pc1Nsb3RPY2N1cGllZChiZWFtSWQsIHNsb3QpKSByZXR1cm4gbnVsbDtcblxuICAgIGlmICh0aGlzLmxldmVsLm1vZGUgPT09ICd3b3Jrc2hvcCcpIHtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMuYXZhaWxhYmxlVHJheS5pbmRleE9mKG1hc3MpO1xuICAgICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBudWxsO1xuICAgICAgdGhpcy5hdmFpbGFibGVUcmF5LnNwbGljZShpZHgsIDEpO1xuICAgIH1cblxuICAgIGNvbnN0IHc6IFBsYWNlZFdlaWdodCA9IHtcbiAgICAgIGlkOiBgd18ke3RoaXMud2VpZ2h0Q291bnRlcisrfWAsXG4gICAgICBiZWFtSWQsXG4gICAgICBzbG90LFxuICAgICAgbWFzcyxcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgICBzd2luZ0FuZ2xlOiAwLFxuICAgICAgc3dpbmdWZWw6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuOCxcbiAgICB9O1xuICAgIHRoaXMud2VpZ2h0cy5wdXNoKHcpO1xuICAgIC8vIEdlbnRsZSBpbXB1bHNlIG9uIHBsYWNlbWVudCBmb3IgdGFjdGlsZSBmZWVsXG4gICAgYmVhbS5hbmd1bGFyVmVsb2NpdHkgKz0gTWF0aC5zaWduKHNsb3QpICogbWFzcyAqIDAuMDQ7XG4gICAgdGhpcy5jb21wdXRlSGllcmFyY2h5TWV0cmljcygpO1xuICAgIHJldHVybiB3O1xuICB9XG5cbiAgcHVibGljIG1vdmVXZWlnaHQod2VpZ2h0SWQ6IHN0cmluZywgdGFyZ2V0QmVhbUlkOiBzdHJpbmcsIHRhcmdldFNsb3Q6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHcgPSB0aGlzLndlaWdodHMuZmluZCgoaXRlbSkgPT4gaXRlbS5pZCA9PT0gd2VpZ2h0SWQpO1xuICAgIGlmICghdyB8fCB3LmxvY2tlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJlYW0gPSB0aGlzLmdldEJlYW0odGFyZ2V0QmVhbUlkKTtcbiAgICBpZiAoIWJlYW0pIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGFyZ2V0U2xvdCA8IGJlYW0uY29uZmlnLmxlZnRVbml0cyB8fCB0YXJnZXRTbG90ID4gYmVhbS5jb25maWcucmlnaHRVbml0cyB8fCB0YXJnZXRTbG90ID09PSAwKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGlmICh0aGlzLmlzU2xvdE9jY3VwaWVkKHRhcmdldEJlYW1JZCwgdGFyZ2V0U2xvdCwgd2VpZ2h0SWQpKSByZXR1cm4gZmFsc2U7XG5cbiAgICB3LmJlYW1JZCA9IHRhcmdldEJlYW1JZDtcbiAgICB3LnNsb3QgPSB0YXJnZXRTbG90O1xuICAgIHcuc3dpbmdWZWwgKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC43O1xuICAgIGJlYW0uYW5ndWxhclZlbG9jaXR5ICs9IE1hdGguc2lnbih0YXJnZXRTbG90KSAqIHcubWFzcyAqIDAuMDM1O1xuICAgIHRoaXMuY29tcHV0ZUhpZXJhcmNoeU1ldHJpY3MoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZW1vdmVXZWlnaHRUb1RyYXkod2VpZ2h0SWQ6IHN0cmluZyk6IFdlaWdodE1hc3MgfCBudWxsIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLndlaWdodHMuZmluZEluZGV4KChpdGVtKSA9PiBpdGVtLmlkID09PSB3ZWlnaHRJZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHcgPSB0aGlzLndlaWdodHNbaWR4XTtcbiAgICBpZiAody5sb2NrZWQpIHJldHVybiBudWxsO1xuICAgIHRoaXMud2VpZ2h0cy5zcGxpY2UoaWR4LCAxKTtcbiAgICBpZiAodGhpcy5sZXZlbC5tb2RlID09PSAnd29ya3Nob3AnKSB7XG4gICAgICB0aGlzLmF2YWlsYWJsZVRyYXkucHVzaCh3Lm1hc3MpO1xuICAgICAgdGhpcy5hdmFpbGFibGVUcmF5LnNvcnQoKGEsIGIpID0+IGEgLSBiKTtcbiAgICB9XG4gICAgdGhpcy5jb21wdXRlSGllcmFyY2h5TWV0cmljcygpO1xuICAgIHJldHVybiB3Lm1hc3M7XG4gIH1cblxuICBwdWJsaWMgY29tcHV0ZUhpZXJhcmNoeU1ldHJpY3MoKTogdm9pZCB7XG4gICAgLy8gQm90dG9tLXVwIHBhc3M6IGNoaWxkcmVuIGJlZm9yZSBwYXJlbnRzIChiZWFtcyBhcmUgb3JkZXJlZCBwYXJlbnQtZmlyc3QgaW4gbGV2ZWxEYXRhLCBzbyBpdGVyYXRlIHJldmVyc2UpXG4gICAgY29uc3QgbWFzc01hcCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5iZWFtcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuYmVhbXNbaV07XG4gICAgICBsZXQgdG90YWxNYXNzID0gMDtcbiAgICAgIGxldCBuZXRUb3JxdWUgPSAwO1xuICAgICAgbGV0IG1heFdlaWdodFRvcnF1ZSA9IDA7XG5cbiAgICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndlaWdodHMpIHtcbiAgICAgICAgaWYgKHcuYmVhbUlkID09PSBiLmNvbmZpZy5pZCkge1xuICAgICAgICAgIHRvdGFsTWFzcyArPSB3Lm1hc3M7XG4gICAgICAgICAgY29uc3QgdCA9IHcuc2xvdCAqIHcubWFzcyAqIEdSQVZJVFk7XG4gICAgICAgICAgbmV0VG9ycXVlICs9IHQ7XG4gICAgICAgICAgbWF4V2VpZ2h0VG9ycXVlID0gTWF0aC5tYXgobWF4V2VpZ2h0VG9ycXVlLCBNYXRoLmFicyh0KSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICAgIGlmIChjaGlsZC5jb25maWcucGFyZW50QmVhbUlkID09PSBiLmNvbmZpZy5pZCAmJiBjaGlsZC5jb25maWcucGFyZW50U2xvdCAhPT0gbnVsbCkge1xuICAgICAgICAgIGNvbnN0IGNoaWxkTWFzcyA9IG1hc3NNYXAuZ2V0KGNoaWxkLmNvbmZpZy5pZCkgPz8gMDtcbiAgICAgICAgICB0b3RhbE1hc3MgKz0gY2hpbGRNYXNzO1xuICAgICAgICAgIGNvbnN0IHQgPSBjaGlsZC5jb25maWcucGFyZW50U2xvdCAqIGNoaWxkTWFzcyAqIEdSQVZJVFk7XG4gICAgICAgICAgbmV0VG9ycXVlICs9IHQ7XG4gICAgICAgICAgbWF4V2VpZ2h0VG9ycXVlID0gTWF0aC5tYXgobWF4V2VpZ2h0VG9ycXVlLCBNYXRoLmFicyh0KSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgbWFzc01hcC5zZXQoYi5jb25maWcuaWQsIHRvdGFsTWFzcyk7XG4gICAgICBiLnN1YnRyZWVNYXNzS2cgPSB0b3RhbE1hc3M7XG4gICAgICBiLm5ldFRvcnF1ZU5tID0gbmV0VG9ycXVlO1xuICAgICAgY29uc3QgdGVuc2lvbk5vcm0gPSBNYXRoLm1pbigxLCBNYXRoLmFicyhuZXRUb3JxdWUpIC8gOTApO1xuICAgICAgYi5tYXhUZW5zaW9uUmF0aW8gPSB0ZW5zaW9uTm9ybTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGR0IDw9IDApIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGNsYW1wZWREdDtcblxuICAgIC8vIFdpbmQgZ3VzdCBjeWNsZVxuICAgIGlmICh0aGlzLmxldmVsLndpbmQuZW5hYmxlZCAmJiAhdGhpcy5jbGVhcmVkICYmICF0aGlzLnRvcHBsZWQpIHtcbiAgICAgIHRoaXMud2luZFRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGN5Y2xlID0gdGhpcy5sZXZlbC53aW5kLmludGVydmFsU2VjO1xuICAgICAgY29uc3QgZHVyID0gdGhpcy5sZXZlbC53aW5kLmR1cmF0aW9uU2VjO1xuICAgICAgY29uc3QgcGhhc2UgPSB0aGlzLndpbmRUaW1lciAlIGN5Y2xlO1xuICAgICAgY29uc3QgaW5HdXN0ID0gcGhhc2UgPj0gY3ljbGUgLSBkdXI7XG5cbiAgICAgIGlmIChpbkd1c3QgJiYgIXRoaXMud2luZEFjdGl2ZSkge1xuICAgICAgICB0aGlzLndpbmRBY3RpdmUgPSB0cnVlO1xuICAgICAgICB0aGlzLndpbmREaXJlY3Rpb24gPSBNYXRoLnNpbih0aGlzLndpbmRUaW1lciAqIDEuNykgPj0gMCA/IDEgOiAtMTtcbiAgICAgICAgdGhpcy5ldmVudHMub25XaW5kR3VzdFN0YXJ0Py4odGhpcy53aW5kRGlyZWN0aW9uKTtcbiAgICAgIH0gZWxzZSBpZiAoIWluR3VzdCAmJiB0aGlzLndpbmRBY3RpdmUpIHtcbiAgICAgICAgdGhpcy53aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIGlmIChpbkd1c3QpIHtcbiAgICAgICAgY29uc3QgdSA9IChwaGFzZSAtIChjeWNsZSAtIGR1cikpIC8gTWF0aC5tYXgoMC4xLCBkdXIpO1xuICAgICAgICB0aGlzLndpbmRJbnRlbnNpdHkgPSBNYXRoLnNpbih1ICogTWF0aC5QSSk7XG4gICAgICAgIHRoaXMud2luZENvdW50ZG93biA9IDA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLndpbmRJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLndpbmRJbnRlbnNpdHkgLSBjbGFtcGVkRHQgKiAyLjUpO1xuICAgICAgICB0aGlzLndpbmRDb3VudGRvd24gPSBNYXRoLm1heCgwLCBjeWNsZSAtIGR1ciAtIHBoYXNlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53aW5kQWN0aXZlID0gZmFsc2U7XG4gICAgICB0aGlzLndpbmRJbnRlbnNpdHkgPSAwO1xuICAgICAgdGhpcy53aW5kQ291bnRkb3duID0gMDtcbiAgICB9XG5cbiAgICB0aGlzLmNvbXB1dGVIaWVyYXJjaHlNZXRyaWNzKCk7XG5cbiAgICBsZXQgYmFsYW5jZWRDb3VudCA9IDA7XG4gICAgbGV0IG1heEFuZ2xlUmF0aW8gPSAwO1xuICAgIGxldCB3b3JzdEJlYW1JZCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIC8vIE1vbWVudCBvZiBpbmVydGlhIEkgPSBJX3JvZCArIHN1bShtICogcl4yKVxuICAgICAgbGV0IGluZXJ0aWEgPSAyNjtcbiAgICAgIGZvciAoY29uc3QgdyBvZiB0aGlzLndlaWdodHMpIHtcbiAgICAgICAgaWYgKHcuYmVhbUlkID09PSBiLmNvbmZpZy5pZCkge1xuICAgICAgICAgIGluZXJ0aWEgKz0gdy5tYXNzICogdy5zbG90ICogdy5zbG90ICogMi4yO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgICAgaWYgKGNoaWxkLmNvbmZpZy5wYXJlbnRCZWFtSWQgPT09IGIuY29uZmlnLmlkICYmIGNoaWxkLmNvbmZpZy5wYXJlbnRTbG90ICE9PSBudWxsKSB7XG4gICAgICAgICAgaW5lcnRpYSArPSBjaGlsZC5zdWJ0cmVlTWFzc0tnICogY2hpbGQuY29uZmlnLnBhcmVudFNsb3QgKiBjaGlsZC5jb25maWcucGFyZW50U2xvdCAqIDIuMjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBXaW5kIHRvcnF1ZTogcHVzaGVzIG1vcmUgc3Ryb25nbHkgaWYgYmVhbSBpcyB1bmJhbGFuY2VkOyBzbWFsbCByZWFsaXN0aWMgc3dheSB3aGVuIGJhbGFuY2VkXG4gICAgICBjb25zdCBpbWJhbGFuY2VGYWN0b3IgPSBNYXRoLmFicyhiLm5ldFRvcnF1ZU5tKSA8IEVRVUlMSUJSSVVNX1RPUlFVRV9FUFMgPyAwLjI1IDogMS4wO1xuICAgICAgY29uc3Qgd2luZFRvcnF1ZSA9XG4gICAgICAgIHRoaXMud2luZEludGVuc2l0eSAqXG4gICAgICAgIHRoaXMubGV2ZWwud2luZC5zdHJlbmd0aCAqXG4gICAgICAgIHRoaXMud2luZERpcmVjdGlvbiAqXG4gICAgICAgIGltYmFsYW5jZUZhY3RvcjtcbiAgICAgIGIud2luZFRvcnF1ZU5tID0gd2luZFRvcnF1ZTtcblxuICAgICAgLy8gRXhhY3Qgcm90YXRpb25hbCBwaHlzaWNzOiB0YXUgPSByICogRiAqIHNpbih0aGV0YSkgd2hlcmUgc2luKHRoZXRhKSA9IGNvcyhwaGkpXG4gICAgICBjb25zdCBncmF2aXR5VG9ycXVlID0gYi5uZXRUb3JxdWVObSAqIE1hdGguY29zKGIuYW5nbGUpO1xuXG4gICAgICAvLyBHZW50bGUgcGVuZHVsdW0gcmVzdG9yaW5nIHRvcnF1ZSAocGl2b3Qgc2xpZ2h0bHkgYWJvdmUgYmVhbSBDb00pXG4gICAgICBjb25zdCByZXN0b3JpbmdTdGlmZm5lc3MgPSAxMzUgKyBiLnN1YnRyZWVNYXNzS2cgKiAxNDtcbiAgICAgIGNvbnN0IHJlc3RvcmluZ1RvcnF1ZSA9IC1yZXN0b3JpbmdTdGlmZm5lc3MgKiBNYXRoLnNpbihiLmFuZ2xlKTtcblxuICAgICAgLy8gU21vb3RoIHZpc2NvdXMgZGFtcGluZ1xuICAgICAgY29uc3QgZGFtcGluZyA9IC0yLjg1ICogaW5lcnRpYSAqIGIuYW5ndWxhclZlbG9jaXR5O1xuXG4gICAgICBjb25zdCBhbHBoYSA9IChncmF2aXR5VG9ycXVlICsgd2luZFRvcnF1ZSArIHJlc3RvcmluZ1RvcnF1ZSArIGRhbXBpbmcpIC8gaW5lcnRpYTtcbiAgICAgIGIuYW5ndWxhclZlbG9jaXR5ICs9IGFscGhhICogY2xhbXBlZER0O1xuICAgICAgYi5hbmdsZSArPSBiLmFuZ3VsYXJWZWxvY2l0eSAqIGNsYW1wZWREdDtcblxuICAgICAgLy8gU29mdCBwaHlzaWNhbCBzdG9wIGF0IFx1MDBCMShDUklUSUNBTF9BTkdMRV9SQUQgKyAwLjA4KVxuICAgICAgY29uc3QgaGFyZExpbWl0ID0gQ1JJVElDQUxfQU5HTEVfUkFEICsgMC4wODtcbiAgICAgIGlmIChiLmFuZ2xlID4gaGFyZExpbWl0KSB7XG4gICAgICAgIGIuYW5nbGUgPSBoYXJkTGltaXQ7XG4gICAgICAgIGlmIChiLmFuZ3VsYXJWZWxvY2l0eSA+IDApIGIuYW5ndWxhclZlbG9jaXR5ICo9IC0wLjI1O1xuICAgICAgfSBlbHNlIGlmIChiLmFuZ2xlIDwgLWhhcmRMaW1pdCkge1xuICAgICAgICBiLmFuZ2xlID0gLWhhcmRMaW1pdDtcbiAgICAgICAgaWYgKGIuYW5ndWxhclZlbG9jaXR5IDwgMCkgYi5hbmd1bGFyVmVsb2NpdHkgKj0gLTAuMjU7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGFuZ2xlUmF0aW8gPSBNYXRoLmFicyhiLmFuZ2xlKSAvIENSSVRJQ0FMX0FOR0xFX1JBRDtcbiAgICAgIGlmIChhbmdsZVJhdGlvID4gbWF4QW5nbGVSYXRpbykge1xuICAgICAgICBtYXhBbmdsZVJhdGlvID0gYW5nbGVSYXRpbztcbiAgICAgICAgd29yc3RCZWFtSWQgPSBiLmNvbmZpZy5pZDtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaXNCYWxhbmNlZE5vdyA9XG4gICAgICAgIE1hdGguYWJzKGIubmV0VG9ycXVlTm0pIDw9IEVRVUlMSUJSSVVNX1RPUlFVRV9FUFMgJiZcbiAgICAgICAgTWF0aC5hYnMoYi5hbmdsZSkgPD0gRVFVSUxJQlJJVU1fQU5HTEVfRVBTICYmXG4gICAgICAgIE1hdGguYWJzKGIuYW5ndWxhclZlbG9jaXR5KSA8PSBFUVVJTElCUklVTV9WRUxfRVBTO1xuXG4gICAgICBpZiAoaXNCYWxhbmNlZE5vdykge1xuICAgICAgICBiLnNldHRsZWRUaW1lICs9IGNsYW1wZWREdDtcbiAgICAgICAgYi5iYWxhbmNlZCA9IHRydWU7XG4gICAgICAgIGJhbGFuY2VkQ291bnQrKztcbiAgICAgICAgaWYgKCFiLndhc0JhbGFuY2VkKSB7XG4gICAgICAgICAgYi53YXNCYWxhbmNlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ldmVudHMub25CZWFtU2V0dGxlZD8uKGIuY29uZmlnLmlkLCBiYWxhbmNlZENvdW50LCB0aGlzLmJlYW1zLmxlbmd0aCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGIuc2V0dGxlZFRpbWUgPSAwO1xuICAgICAgICBiLmJhbGFuY2VkID0gZmFsc2U7XG4gICAgICAgIGlmIChNYXRoLmFicyhiLm5ldFRvcnF1ZU5tKSA+IEVRVUlMSUJSSVVNX1RPUlFVRV9FUFMgfHwgTWF0aC5hYnMoYi5hbmdsZSkgPiAwLjEyKSB7XG4gICAgICAgICAgYi53YXNCYWxhbmNlZCA9IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2Vjb25kYXJ5IHBlbmR1bHVtIHN3YXkgb24gaGFuZ2luZyB3ZWlnaHRzXG4gICAgZm9yIChjb25zdCB3IG9mIHRoaXMud2VpZ2h0cykge1xuICAgICAgY29uc3QgcGFyZW50QmVhbSA9IHRoaXMuZ2V0QmVhbSh3LmJlYW1JZCk7XG4gICAgICBjb25zdCBiZWFtRHJpdmUgPSBwYXJlbnRCZWFtID8gLXBhcmVudEJlYW0uYW5ndWxhclZlbG9jaXR5ICogMC40NSA6IDA7XG4gICAgICBjb25zdCB3aW5kRHJpdmUgPSB0aGlzLndpbmRJbnRlbnNpdHkgKiB0aGlzLndpbmREaXJlY3Rpb24gKiAwLjU1O1xuICAgICAgY29uc3Qgc3dheUFjY2VsID0gLTE0ICogdy5zd2luZ0FuZ2xlIC0gMy42ICogdy5zd2luZ1ZlbCArIGJlYW1Ecml2ZSArIHdpbmREcml2ZTtcbiAgICAgIHcuc3dpbmdWZWwgKz0gc3dheUFjY2VsICogY2xhbXBlZER0O1xuICAgICAgdy5zd2luZ0FuZ2xlID0gUGhhc2VyLk1hdGguQ2xhbXAody5zd2luZ0FuZ2xlICsgdy5zd2luZ1ZlbCAqIGNsYW1wZWREdCwgLTAuNDIsIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIFRvcHBsZSBkZXRlY3Rpb24gKG9ubHkgaW4gYWN0aXZlIHdpbmQgd29ya3Nob3AgbGV2ZWxzIGlmIGNyaXRpY2FsbHkgdGlsdGVkIHBhc3QgbGltaXQpXG4gICAgaWYgKHRoaXMubGV2ZWwubW9kZSA9PT0gJ3dvcmtzaG9wJyAmJiB0aGlzLmxldmVsLndpbmQuZW5hYmxlZCAmJiAhdGhpcy5jbGVhcmVkICYmICF0aGlzLnRvcHBsZWQpIHtcbiAgICAgIGlmIChtYXhBbmdsZVJhdGlvID49IDAuOTYpIHtcbiAgICAgICAgdGhpcy50b3BwbGVTdHJlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnRvcHBsZVN0cmVzcyArIGNsYW1wZWREdCAqIDAuNzIpO1xuICAgICAgICBpZiAodGhpcy50b3BwbGVTdHJlc3MgPj0gMSkge1xuICAgICAgICAgIHRoaXMudG9wcGxlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ldmVudHMub25Ub3BwbGVkPy4od29yc3RCZWFtSWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRvcHBsZVN0cmVzcyA9IE1hdGgubWF4KDAsIHRoaXMudG9wcGxlU3RyZXNzIC0gY2xhbXBlZER0ICogMC41NSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudG9wcGxlU3RyZXNzID0gMDtcbiAgICB9XG5cbiAgICAvLyBMZXZlbCBlcXVpbGlicml1bSBjbGVhciBjaGVja1xuICAgIGlmICghdGhpcy5jbGVhcmVkICYmICF0aGlzLnRvcHBsZWQpIHtcbiAgICAgIGNvbnN0IGFsbEJhbGFuY2VkID1cbiAgICAgICAgdGhpcy5iZWFtcy5sZW5ndGggPiAwICYmXG4gICAgICAgIHRoaXMuYmVhbXMuZXZlcnkoKGIpID0+IGIuYmFsYW5jZWQpICYmXG4gICAgICAgIHRoaXMud2VpZ2h0cy5sZW5ndGggPiAwO1xuICAgICAgaWYgKGFsbEJhbGFuY2VkKSB7XG4gICAgICAgIHRoaXMuYWxsQmFsYW5jZWRIb2xkICs9IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHRoaXMubGV2ZWwubW9kZSA9PT0gJ3dvcmtzaG9wJyAmJiB0aGlzLmFsbEJhbGFuY2VkSG9sZCA+PSBIT0xEX1RPX0NMRUFSX1NFQykge1xuICAgICAgICAgIHRoaXMuY2xlYXJlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5ldmVudHMub25BbGxCYWxhbmNlZD8uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWxsQmFsYW5jZWRIb2xkID0gTWF0aC5tYXgoMCwgdGhpcy5hbGxCYWxhbmNlZEhvbGQgLSBjbGFtcGVkRHQgKiAyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlV29ybGRUcmFuc2Zvcm1zKFxuICAgIG9yaWdpblg6IG51bWJlcixcbiAgICBjZWlsaW5nWTogbnVtYmVyLFxuICAgIHNjYWxlOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYmFzZVVuaXRQeCA9IDU2ICogc2NhbGU7XG4gICAgY29uc3QgYmVhbU1hcCA9IG5ldyBNYXA8c3RyaW5nLCBCZWFtUnVudGltZVN0YXRlPigpO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYW1zKSB7XG4gICAgICBiZWFtTWFwLnNldChiLmNvbmZpZy5pZCwgYik7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIGNvbnN0IGlzQ2hpbGQgPSBiLmNvbmZpZy5wYXJlbnRCZWFtSWQgIT09IG51bGw7XG4gICAgICBiLnVuaXRQeCA9IGlzQ2hpbGQgPyBiYXNlVW5pdFB4ICogMC44MiA6IGJhc2VVbml0UHg7XG5cbiAgICAgIGlmICghYi5jb25maWcucGFyZW50QmVhbUlkKSB7XG4gICAgICAgIGIuYW5jaG9yWCA9IG9yaWdpblg7XG4gICAgICAgIGIuYW5jaG9yWSA9IGNlaWxpbmdZO1xuICAgICAgICBiLnBpdm90WCA9IG9yaWdpblg7XG4gICAgICAgIGIucGl2b3RZID0gY2VpbGluZ1kgKyBiLmNvbmZpZy5jYWJsZUxlbmd0aCAqIHNjYWxlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcGFyZW50ID0gYmVhbU1hcC5nZXQoYi5jb25maWcucGFyZW50QmVhbUlkKTtcbiAgICAgICAgaWYgKHBhcmVudCAmJiBiLmNvbmZpZy5wYXJlbnRTbG90ICE9PSBudWxsKSB7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IGIuY29uZmlnLnBhcmVudFNsb3QgKiBwYXJlbnQudW5pdFB4O1xuICAgICAgICAgIGIuYW5jaG9yWCA9IHBhcmVudC5waXZvdFggKyBNYXRoLmNvcyhwYXJlbnQuYW5nbGUpICogZGlzdDtcbiAgICAgICAgICBiLmFuY2hvclkgPSBwYXJlbnQucGl2b3RZICsgTWF0aC5zaW4ocGFyZW50LmFuZ2xlKSAqIGRpc3Q7XG4gICAgICAgICAgYi5waXZvdFggPSBiLmFuY2hvclg7XG4gICAgICAgICAgYi5waXZvdFkgPSBiLmFuY2hvclkgKyBiLmNvbmZpZy5jYWJsZUxlbmd0aCAqIHNjYWxlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNsb3RXb3JsZFBvc2l0aW9uKGJlYW1JZDogc3RyaW5nLCBzbG90OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRCZWFtKGJlYW1JZCk7XG4gICAgaWYgKCFiKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBkaXN0ID0gc2xvdCAqIGIudW5pdFB4O1xuICAgIHJldHVybiB7XG4gICAgICB4OiBiLnBpdm90WCArIE1hdGguY29zKGIuYW5nbGUpICogZGlzdCxcbiAgICAgIHk6IGIucGl2b3RZICsgTWF0aC5zaW4oYi5hbmdsZSkgKiBkaXN0LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZ2V0QWxsQXZhaWxhYmxlU2xvdHMoZXhjbHVkZVdlaWdodElkPzogc3RyaW5nKTogU2xvdFdvcmxkUG9zaXRpb25bXSB7XG4gICAgY29uc3QgcmVzdWx0OiBTbG90V29ybGRQb3NpdGlvbltdID0gW107XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhbXMpIHtcbiAgICAgIGZvciAobGV0IHMgPSBiLmNvbmZpZy5sZWZ0VW5pdHM7IHMgPD0gYi5jb25maWcucmlnaHRVbml0czsgcysrKSB7XG4gICAgICAgIGlmIChzID09PSAwKSBjb250aW51ZTtcbiAgICAgICAgaWYgKHRoaXMuaXNTbG90T2NjdXBpZWQoYi5jb25maWcuaWQsIHMsIGV4Y2x1ZGVXZWlnaHRJZCkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RXb3JsZFBvc2l0aW9uKGIuY29uZmlnLmlkLCBzKTtcbiAgICAgICAgaWYgKHBvcykge1xuICAgICAgICAgIHJlc3VsdC5wdXNoKHsgYmVhbUlkOiBiLmNvbmZpZy5pZCwgc2xvdDogcywgeDogcG9zLngsIHk6IHBvcy55IH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0QmFsYW5jZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmJlYW1zLmZpbHRlcigoYikgPT4gYi5iYWxhbmNlZCkubGVuZ3RoO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VuQixNQUFNLFdBQVc7QUFFVixNQUFNLGVBQXlCO0FBQUEsSUFDcEMsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsaUJBQWlCLENBQUM7QUFBQSxJQUNsQixrQkFBa0I7QUFBQSxJQUNsQixPQUFPO0FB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
