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

  // ../tmp/pf-build-phaser-shim-aOzhMv/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aOzhMv/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var TARGET_PERIOD_SEC = 1;
  var BOB_OPTIONS = [
    {
      id: 0,
      name: "Hollow Brass",
      shortLabel: "0.5 kg",
      massKg: 0.5,
      frameIndex: 0,
      scale: 0.21,
      accentColor: 16042084,
      timbreDetune: 12
    },
    {
      id: 1,
      name: "Polished Bronze",
      shortLabel: "2.0 kg",
      massKg: 2,
      frameIndex: 1,
      scale: 0.23,
      accentColor: 14194242,
      timbreDetune: 0
    },
    {
      id: 2,
      name: "Tungsten-Iron",
      shortLabel: "8.0 kg",
      massKg: 8,
      frameIndex: 2,
      scale: 0.25,
      accentColor: 9347250,
      timbreDetune: -18
    }
  ];
  function computePeriod(lengthMeters, gravity) {
    const safeL = Math.max(1e-3, lengthMeters);
    const safeG = Math.max(0.1, gravity);
    return 2 * Math.PI * Math.sqrt(safeL / safeG);
  }
  function computeTargetLength(gravity, targetPeriod = TARGET_PERIOD_SEC) {
    return gravity * targetPeriod * targetPeriod / (4 * Math.PI * Math.PI);
  }
  var LEVELS = [
    {
      id: 1,
      name: "Greenwich Belltower",
      colony: "Earth",
      gravity: 9.81,
      minLength: 0.08,
      maxLength: 0.5,
      initialLength: 0.42,
      initialBobId: 1,
      toleranceSec: 0.035,
      jamThresholdSec: 0.09,
      hasBlackout: false,
      blackoutIntervalSec: 0,
      blackoutDurationSec: 0,
      windowTint: 16770229,
      ambientBadgeColor: 5088884,
      horologistNote: "Adjust rod length L so the swing matches the 1.00s golden beam."
    },
    {
      id: 2,
      name: "Tycho Lunar Spire",
      colony: "Luna (Moon)",
      gravity: 1.62,
      minLength: 0.015,
      maxLength: 0.14,
      initialLength: 0.115,
      initialBobId: 0,
      toleranceSec: 0.032,
      jamThresholdSec: 0.085,
      hasBlackout: false,
      blackoutIntervalSec: 0,
      blackoutDurationSec: 0,
      windowTint: 13228272,
      ambientBadgeColor: 8100036,
      horologistNote: "Weak lunar gravity slows swings\u2014shorten rod L dramatically!"
    },
    {
      id: 3,
      name: "Olympus Chronometer",
      colony: "Mars",
      gravity: 3.72,
      minLength: 0.03,
      maxLength: 0.24,
      initialLength: 0.19,
      initialBobId: 2,
      toleranceSec: 0.028,
      jamThresholdSec: 0.08,
      hasBlackout: false,
      blackoutIntervalSec: 0,
      blackoutDurationSec: 0,
      windowTint: 15769722,
      ambientBadgeColor: 13920835,
      horologistNote: "A heavy 8 kg bob is fitted. Does swapping mass change T? Test it!"
    },
    {
      id: 4,
      name: "Huygens Observatory",
      colony: "Titan",
      gravity: 1.35,
      minLength: 0.01,
      maxLength: 0.11,
      initialLength: 0.085,
      initialBobId: 1,
      toleranceSec: 0.028,
      jamThresholdSec: 0.08,
      hasBlackout: true,
      blackoutIntervalSec: 7.5,
      blackoutDurationSec: 4.8,
      windowTint: 15122810,
      ambientBadgeColor: 14066744,
      horologistNote: "Lanterns flicker during Titan storms\u2014tune by the harmonic echo pitch!"
    },
    {
      id: 5,
      name: "Aphrodite Cloud-Tower",
      colony: "Venus",
      gravity: 8.87,
      minLength: 0.08,
      maxLength: 0.46,
      initialLength: 0.125,
      initialBobId: 0,
      toleranceSec: 0.022,
      jamThresholdSec: 0.068,
      hasBlackout: true,
      blackoutIntervalSec: 6.5,
      blackoutDurationSec: 5,
      windowTint: 16240778,
      ambientBadgeColor: 14453813,
      horologistNote: "Tight escapement clearance. Listen closely when the lamps dim."
    },
    {
      id: 6,
      name: "Kepler High-G Spire",
      colony: "Kepler-452b",
      gravity: 15.69,
      minLength: 0.16,
      maxLength: 0.65,
      initialLength: 0.21,
      initialBobId: 2,
      toleranceSec: 0.018,
      jamThresholdSec: 0.06,
      hasBlackout: true,
      blackoutIntervalSec: 6,
      blackoutDurationSec: 5.2,
      windowTint: 12113141,
      ambientBadgeColor: 10185684,
      horologistNote: "Intense 1.6g gravity demands a long rod and master-grade precision."
    }
  ];

  // src/platform.ts
  var SAVE_KEY = "clockwork_harmony_save_v1";
  var HIGH_SCORE_KEY = "high_score";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    totalScore: 0,
    muted: false,
    records: {}
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const unlockedRaw = Number(obj.unlockedLevel);
    const unlockedLevel = Number.isFinite(unlockedRaw) ? Math.max(1, Math.min(LEVELS.length, Math.floor(unlockedRaw))) : 1;
    const totalScoreRaw = Number(obj.totalScore);
    const totalScore = Number.isFinite(totalScoreRaw) && totalScoreRaw >= 0 ? Math.floor(totalScoreRaw) : 0;
    const muted = Boolean(obj.muted);
    const records = {};
    if (obj.records && typeof obj.records === "object") {
      for (const [k, v] of Object.entries(obj.records)) {
        const idx = Number(k);
        if (!Number.isFinite(idx) || idx < 1 || idx > LEVELS.length || !v || typeof v !== "object") continue;
        const rec = v;
        const stars = Number.isFinite(Number(rec.stars)) ? Math.max(0, Math.min(3, Math.floor(Number(rec.stars)))) : 0;
        const bestErrorMs = Number.isFinite(Number(rec.bestErrorMs)) ? Math.max(0, Number(rec.bestErrorMs)) : 999;
        const bestScore = Number.isFinite(Number(rec.bestScore)) ? Math.max(0, Math.floor(Number(rec.bestScore))) : 0;
        records[idx] = { stars, bestErrorMs, bestScore };
      }
    }
    return {
      schemaVersion: 1,
      unlockedLevel,
      totalScore,
      muted,
      records
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
    }
    return sanitizeSave(memoryStore.get(SAVE_KEY));
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await Promise.all([
          storage.set(SAVE_KEY, clean),
          storage.set(HIGH_SCORE_KEY, clean.totalScore)
        ]);
        return;
      } catch {
      }
    }
    memoryStore.set(SAVE_KEY, clean);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) return () => {
    };
    return storage.onAutoSave(
      () => {
        const snap = sanitizeSave(getSnapshot());
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.totalScore
        };
      },
      { intervalMs: 1e4 }
    );
  }

  // src/audio.ts
  var SFX_FILES = {
    tick: "assets/audio/tick.wav",
    tock: "assets/audio/tock.wav",
    chime_gold: "assets/audio/chime_gold.wav",
    chime_miss: "assets/audio/chime_miss.wav",
    wrench_snap: "assets/audio/wrench_snap.wav",
    gear_lockup: "assets/audio/gear_lockup.wav",
    blackout_flicker: "assets/audio/blackout_flicker.wav",
    level_complete: "assets/audio/level_complete.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var HorologyAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgmAudio = null;
    bgmGain = null;
    masterGain = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.03);
      }
      if (this.bgmAudio) {
        this.bgmAudio.muted = muted;
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
        this.startBgm();
      } else if (this.bgmAudio && this.bgmAudio.paused) {
        this.bgmAudio.play().catch(() => {
        });
      }
      this.unlocked = true;
    }
    preloadSfx() {
      if (!this.ctx) return;
      for (const [key, url] of Object.entries(SFX_FILES)) {
        fetch(url).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf && this.ctx ? this.ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      }
    }
    startBgm() {
      if (this.bgmAudio) return;
      const audio = new Audio("assets/audio/clockwork_bgm.mp3");
      audio.loop = true;
      audio.volume = 0.24;
      audio.muted = this.muted;
      this.bgmAudio = audio;
      audio.play().catch(() => {
      });
    }
    setBlackoutDampening(active) {
      if (!this.bgmAudio) return;
      this.bgmAudio.volume = active ? 0.1 : 0.24;
    }
    playSfx(key, volume = 0.7, playbackRate = 1) {
      if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = playbackRate;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.masterGain);
        src.start();
      } catch {
      }
    }
    /**
     * Plays a rich resonant acoustic echo for pendulum swings.
     * Especially vital during Sudden Blackouts:
     * - `periodError` = (T - 1.000): negative = too fast (sharp/high), positive = too slow (flat/low).
     * - As |periodError| -> 0, the echo converges to a pure, warm golden D5 + A5 harmonic fifth!
     */
    playAcousticEcho(periodError, blackoutActive, bobTimbreDetune = 0) {
      if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const absErr = Math.abs(periodError);
      const closeness = Math.max(0, 1 - absErr / 0.28);
      const pitchShiftSemitones = Math.max(-6, Math.min(6, -periodError * 18));
      const baseFreq = 587.33 * Math.pow(2, pitchShiftSemitones / 12);
      const vol = blackoutActive ? 0.26 : 0.08 + closeness * 0.07;
      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(baseFreq, now);
      osc1.detune.setValueAtTime(bobTimbreDetune, now);
      const g1 = this.ctx.createGain();
      g1.gain.setValueAtTime(1e-3, now);
      g1.gain.exponentialRampToValueAtTime(vol, now + 0.015);
      g1.gain.exponentialRampToValueAtTime(8e-4, now + (blackoutActive ? 0.95 : 0.45));
      osc1.connect(g1);
      g1.connect(this.masterGain);
      osc1.start(now);
      osc1.stop(now + (blackoutActive ? 1 : 0.5));
      const harmonicRatio = 1.5 + (1 - closeness) * 0.16 * Math.sign(periodError || 1);
      const osc2 = this.ctx.createOscillator();
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(baseFreq * harmonicRatio, now + 0.06);
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(1e-4, now);
      g2.gain.setValueAtTime(1e-3, now + 0.06);
      g2.gain.exponentialRampToValueAtTime(vol * (0.25 + closeness * 0.45), now + 0.09);
      g2.gain.exponentialRampToValueAtTime(8e-4, now + (blackoutActive ? 1.15 : 0.52));
      osc2.connect(g2);
      g2.connect(this.masterGain);
      osc2.start(now + 0.06);
      osc2.stop(now + (blackoutActive ? 1.2 : 0.55));
    }
    /**
     * Subtle pure golden pulse on the exact 1.000s metronome reference beat.
     */
    playMetronomeBeat(blackoutActive) {
      if (!this.unlocked || this.muted || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      const gain = this.ctx.createGain();
      const peak = blackoutActive ? 0.16 : 0.075;
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(8e-4, now + 0.19);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.21);
    }
  };
  var audioManager = new HorologyAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    saveReady = false;
    fontsReady = false;
    transitioned = false;
    constructor() {
      super({ key: "BootScene" });
    }
    init() {
      this.saveReady = false;
      this.fontsReady = false;
      this.transitioned = false;
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("horologist", "assets/sprites/horologist.png");
      this.load.image("clock_case", "assets/sprites/clock_case.png");
      this.load.image("gear_large", "assets/sprites/gear_large.png");
      this.load.image("gear_small", "assets/sprites/gear_small.png");
      this.load.spritesheet("pendulum_bobs", "assets/sprites/pendulum_bobs_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#160e08");
      this.add.text(width / 2, height / 2, "Winding the clockwork...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        color: "#f2d398"
      }).setOrigin(0.5);
      loadSaveData().then((save) => {
        this.registry.set("saveData", save);
        audioManager.setMuted(save.muted);
        this.saveReady = true;
        this.tryProceed();
      }).catch(() => {
        this.saveReady = true;
        this.tryProceed();
      });
      const fontPromise = document.fonts?.ready ?? Promise.resolve();
      Promise.race([fontPromise, new Promise((resolve) => setTimeout(resolve, 600))]).then(() => {
        this.fontsReady = true;
        this.tryProceed();
      }).catch(() => {
        this.fontsReady = true;
        this.tryProceed();
      });
    }
    tryProceed() {
      if (this.transitioned || !this.saveReady || !this.fontsReady) return;
      this.transitioned = true;
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    vignette;
    gearLeft;
    gearRight;
    gearSmall;
    horologist;
    clockCase;
    pendulumGfx;
    titleContainer;
    startBtnBg;
    startBtnText;
    startBtnHit;
    subtitleText;
    formulaText;
    titleText;
    hintText;
    elapsed = 0;
    starting = false;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.elapsed = 0;
      this.starting = false;
    }
    create() {
      this.cameras.main.setBackgroundColor("#160e08");
      this.bg = this.add.image(0, 0, "workshop_bg").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 100, 100, 1182213, 0.42).setOrigin(0.5);
      this.gearLeft = this.add.image(0, 0, "gear_large").setAlpha(0.75);
      this.gearRight = this.add.image(0, 0, "gear_large").setAlpha(0.68);
      this.gearSmall = this.add.image(0, 0, "gear_small").setAlpha(0.85);
      this.clockCase = this.add.image(0, 0, "clock_case").setOrigin(0.5);
      this.pendulumGfx = this.add.graphics();
      this.horologist = this.add.image(0, 0, "horologist").setOrigin(0.5, 1);
      this.titleContainer = this.add.container(0, 0);
      const plaque = this.add.graphics();
      plaque.setName("plaque");
      this.titleContainer.add(plaque);
      this.titleText = this.add.text(0, -68, "CLOCKWORK HARMONY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "46px",
        fontStyle: "bold",
        color: "#fbe3a4",
        stroke: "#2a1608",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.formulaText = this.add.text(0, -18, "T = 2\u03C0 \u221A(L / g)  \xB7  1.00s CHRONOMETER CALIBRATION", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#e5b869"
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 14, "Repair antique tower clocks across Earth & off-world colonies", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        color: "#f2dfc0"
      }).setOrigin(0.5);
      this.startBtnBg = this.add.graphics();
      this.startBtnText = this.add.text(0, 74, "BEGIN REPAIRS", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#231206"
      }).setOrigin(0.5);
      this.startBtnHit = this.add.rectangle(0, 74, 240, 54, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches;
      this.hintText = this.add.text(0, 120, isTouch ? "Tap anywhere to enter the workshop" : "Click or press SPACE to enter the workshop", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#d8be94"
      }).setOrigin(0.5);
      this.titleContainer.add([
        this.titleText,
        this.formulaText,
        this.subtitleText,
        this.startBtnBg,
        this.startBtnText,
        this.startBtnHit,
        this.hintText
      ]);
      this.drawStartButton(false);
      this.startBtnHit.on("pointerover", () => this.drawStartButton(true));
      this.startBtnHit.on("pointerout", () => this.drawStartButton(false));
      this.startBtnHit.on("pointerdown", () => this.launchWorkshop());
      this.input.on("pointerdown", () => this.launchWorkshop());
      this.input.keyboard?.on("keydown-SPACE", () => this.launchWorkshop());
      this.input.keyboard?.on("keydown-ENTER", () => this.launchWorkshop());
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.syncWindowHandle();
    }
    drawStartButton(hover) {
      this.startBtnBg.clear();
      const bw = 246;
      const bh = 54;
      const bx = -bw / 2;
      const by = 74 - bh / 2;
      this.startBtnBg.fillStyle(hover ? 16768901 : 15251796, 1);
      this.startBtnBg.fillRoundedRect(bx, by, bw, bh, 10);
      this.startBtnBg.lineStyle(3, hover ? 16774340 : 8014868, 1);
      this.startBtnBg.strokeRoundedRect(bx, by, bw, bh, 10);
    }
    layout(w, h) {
      const cx = w / 2;
      const cy = h / 2;
      const compact = h < 460 || w < 700;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(cx, cy).setScale(bgScale);
      this.vignette.setPosition(cx, cy).setSize(w, h);
      const gearScale = Math.min(w, h) / 720;
      this.gearLeft.setPosition(cx - w * 0.28, cy + h * 0.08).setScale(0.65 * gearScale);
      this.gearRight.setPosition(cx + w * 0.3, cy - h * 0.05).setScale(0.58 * gearScale);
      this.gearSmall.setPosition(cx + w * 0.19, cy + h * 0.2).setScale(0.65 * gearScale);
      const caseScale = Math.min(h * 0.78 / 512, w * 0.36 / 512);
      this.clockCase.setPosition(cx + w * 0.24, cy + h * 0.04).setScale(caseScale);
      const heroScale = Math.min(h * 0.66 / 512, w * 0.24 / 256);
      this.horologist.setPosition(cx - w * 0.32, cy + h * 0.44).setScale(heroScale);
      const plaqueScale = compact ? Math.min(0.76, (w - 40) / 580) : Math.min(1, (w - 80) / 640);
      this.titleContainer.setPosition(cx, cy).setScale(plaqueScale);
      const plaque = this.titleContainer.getByName("plaque");
      if (plaque) {
        plaque.clear();
        plaque.fillStyle(1839369, 0.86);
        plaque.fillRoundedRect(-310, -118, 620, 266, 16);
        plaque.lineStyle(3, 13145662, 0.92);
        plaque.strokeRoundedRect(-310, -118, 620, 266, 16);
        plaque.lineStyle(1, 16243342, 0.45);
        plaque.strokeRoundedRect(-302, -110, 604, 250, 12);
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.elapsed += dt;
      this.gearLeft.rotation += dt * 0.35;
      this.gearRight.rotation -= dt * 0.42;
      this.gearSmall.rotation += dt * 0.88;
      this.pendulumGfx.clear();
      const caseX = this.clockCase.x;
      const caseY = this.clockCase.y;
      const s = this.clockCase.scaleY;
      const pivotY = caseY - 38 * s;
      const rodLen = 148 * s;
      const angle = Math.sin(this.elapsed * Math.PI * 2) * 0.24;
      const bobX = caseX + Math.sin(angle) * rodLen;
      const bobY = pivotY + Math.cos(angle) * rodLen;
      const beatPulse = Math.pow(Math.max(0, Math.cos(this.elapsed * Math.PI * 2)), 6);
      this.pendulumGfx.fillStyle(16768634, 0.08 + beatPulse * 0.22);
      this.pendulumGfx.fillRect(caseX - 4 * s, pivotY, 8 * s, 185 * s);
      this.pendulumGfx.lineStyle(Math.max(2, 4 * s), 15122024, 1);
      this.pendulumGfx.lineBetween(caseX, pivotY, bobX, bobY);
      this.pendulumGfx.fillStyle(16108396, 1);
      this.pendulumGfx.fillCircle(bobX, bobY, 16 * s);
      this.pendulumGfx.lineStyle(2, 6043152, 1);
      this.pendulumGfx.strokeCircle(bobX, bobY, 16 * s);
    }
    launchWorkshop() {
      if (this.starting) return;
      this.starting = true;
      audioManager.unlock();
      audioManager.playSfx("ui_click", 0.65);
      const save = this.registry.get("saveData") ?? DEFAULT_SAVE;
      const startIdx = Math.max(0, Math.min(5, (save.unlockedLevel || 1) - 1));
      this.scene.start("ClockScene", { levelIndex: startIdx });
    }
    syncWindowHandle() {
      const save = this.registry.get("saveData") ?? DEFAULT_SAVE;
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.score = save.totalScore;
        window.game.startLevel = (idx) => {
          if (!this.starting) {
            this.starting = true;
            this.scene.start("ClockScene", { levelIndex: idx });
          }
        };
      }
    }
  };

  // src/scenes/ClockScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var ClockScene = class extends import_phaser3.default.Scene {
    // Data & state
    levelIndex = 0;
    level;
    saveData;
    rodLength = 0.25;
    bobId = 1;
    simTime = 0;
    pendulumPhase = 0;
    lastHalfCycleIdx = 0;
    lastMetronomeBeat = 0;
    // Calibration & lockup
    calibrating = false;
    beatsLocked = 0;
    gearLockedUp = false;
    gearLockupTimer = 0;
    lockupCountThisLevel = 0;
    levelComplete = false;
    modalOpen = "none";
    // Blackout state
    blackoutTimer = 0;
    blackoutActive = false;
    blackoutAlpha = 0;
    // Magnetic wrench visual arc
    wrenchArcTimer = 0;
    massHintShown = false;
    // Layout anchors
    viewW = 1280;
    viewH = 720;
    caseX = 640;
    caseY = 360;
    caseScale = 1;
    pivotX = 640;
    pivotY = 300;
    maxVisRodPx = 220;
    minVisRodPx = 60;
    // Slider bounds in screen coords
    sliderX = 960;
    sliderTopY = 200;
    sliderBottomY = 420;
    draggingSlider = false;
    // Display objects
    bg;
    skyGlow;
    gearBgLeft;
    gearBgRight;
    gearEscapement;
    clockCase;
    clockHandsGfx;
    beamGfx;
    pendulumRodGfx;
    bobSprite;
    fxGfx;
    horologist;
    blackoutOverlay;
    blackoutEchoGfx;
    // Top HUD
    topHudGfx;
    stageTitleText;
    scoreHudText;
    noteBannerText;
    toastText;
    toastTimer = 0;
    blackoutBanner;
    lockupBanner;
    // Top-right buttons
    coloniesBtn;
    muteBtn;
    muteBtnLabel;
    resetBtn;
    // Right Control Console
    consoleGfx;
    gravityReadout;
    periodReadout;
    formulaReadout;
    syncStatusText;
    lengthReadout;
    bobMassLabel;
    sliderTrackHit;
    sliderMinusBtn;
    sliderPlusBtn;
    bobButtons = [];
    bobBtnBgs = [];
    engageBtn;
    engageBtnBg;
    engageBtnLabel;
    syncMeterGfx;
    sealsGfx;
    // Overlays
    modalContainer;
    // Particles & ripples
    ripples = [];
    sparks = [];
    // Input keys
    cursors;
    keyW;
    keyS;
    keyShift;
    // Cleanup refs
    resizeHandler;
    unsubscribeAutoSave;
    constructor() {
      super({ key: "ClockScene" });
    }
    init(data) {
      this.saveData = this.registry.get("saveData") ?? structuredClone(DEFAULT_SAVE);
      const reqIdx = typeof data?.levelIndex === "number" ? data.levelIndex : 0;
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, reqIdx));
      this.level = LEVELS[this.levelIndex];
      this.rodLength = this.level.initialLength;
      this.bobId = this.level.initialBobId;
      this.simTime = 0;
      this.pendulumPhase = 0;
      this.lastHalfCycleIdx = 0;
      this.lastMetronomeBeat = 0;
      this.calibrating = false;
      this.beatsLocked = 0;
      this.gearLockedUp = false;
      this.gearLockupTimer = 0;
      this.lockupCountThisLevel = 0;
      this.levelComplete = false;
      this.modalOpen = "none";
      this.blackoutTimer = this.level.hasBlackout ? 4.5 : 0;
      this.blackoutActive = false;
      this.blackoutAlpha = 0;
      this.wrenchArcTimer = 0;
      this.massHintShown = false;
      this.draggingSlider = false;
      this.toastTimer = 0;
      this.ripples = [];
      this.sparks = [];
      this.bobButtons = [];
      this.bobBtnBgs = [];
    }
    create() {
      this.cameras.main.setBackgroundColor("#160e08");
      audioManager.setBlackoutDampening(false);
      this.bg = this.add.image(0, 0, "workshop_bg").setOrigin(0.5);
      this.skyGlow = this.add.rectangle(0, 0, 100, 100, this.level.windowTint, 0.1).setOrigin(0.5);
      this.gearBgLeft = this.add.image(0, 0, "gear_large").setAlpha(0.82);
      this.gearBgRight = this.add.image(0, 0, "gear_large").setAlpha(0.75);
      this.gearEscapement = this.add.image(0, 0, "gear_small").setAlpha(0.92);
      this.clockCase = this.add.image(0, 0, "clock_case").setOrigin(0.5);
      this.clockHandsGfx = this.add.graphics();
      this.beamGfx = this.add.graphics();
      this.pendulumRodGfx = this.add.graphics();
      this.bobSprite = this.add.sprite(0, 0, "pendulum_bobs", BOB_OPTIONS[this.bobId].frameIndex).setOrigin(0.5, 0.51);
      this.sealsGfx = this.add.graphics();
      this.horologist = this.add.image(0, 0, "horologist").setOrigin(0.5, 1);
      this.fxGfx = this.add.graphics();
      this.blackoutOverlay = this.add.rectangle(0, 0, 100, 100, 459779, 0).setOrigin(0.5);
      this.blackoutEchoGfx = this.add.graphics();
      this.createHudAndConsole();
      this.modalContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.bindInputs();
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.events.once("shutdown", () => {
        audioManager.setBlackoutDampening(false);
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = void 0;
        }
      });
      this.syncWindowHandle();
    }
    createHudAndConsole() {
      this.topHudGfx = this.add.graphics().setDepth(20);
      this.consoleGfx = this.add.graphics().setDepth(20);
      this.syncMeterGfx = this.add.graphics().setDepth(22);
      this.stageTitleText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fbe3a4"
      }).setDepth(22);
      this.scoreHudText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#e5c17b"
      }).setDepth(22);
      this.noteBannerText = this.add.text(0, 0, this.level.horologistNote, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#f2e0be",
        align: "center",
        backgroundColor: "#1f130acc",
        padding: { x: 12, y: 5 }
      }).setOrigin(0.5).setDepth(22);
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ffe596",
        backgroundColor: "#2a190ce6",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5).setDepth(35).setVisible(false);
      this.blackoutBanner = this.add.text(0, 0, "BLACKOUT \u2014 TUNE BY ECHO PITCH!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#ffd27d",
        backgroundColor: "#1a0c06e6",
        padding: { x: 12, y: 5 }
      }).setOrigin(0.5).setDepth(36).setVisible(false);
      this.lockupBanner = this.add.text(0, 0, "GEAR LOCKUP! TIMING DRIFTED \u2014 RETRYING", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#ff9685",
        backgroundColor: "#3a0e0ae8",
        padding: { x: 14, y: 7 }
      }).setOrigin(0.5).setDepth(37).setVisible(false);
      this.coloniesBtn = this.makePillButton("COLONIES", 102, 36, () => {
        audioManager.unlock();
        audioManager.playSfx("ui_click", 0.6);
        this.openColoniesModal();
      });
      this.muteBtn = this.makePillButton(audioManager.isMuted() ? "SOUND: OFF" : "SOUND: ON", 108, 36, () => {
        audioManager.unlock();
        const muted = audioManager.toggleMute();
        this.saveData.muted = muted;
        this.muteBtnLabel.setText(muted ? "SOUND: OFF" : "SOUND: ON");
        persistSaveData(this.saveData);
      });
      this.muteBtnLabel = this.muteBtn.getByName("label");
      this.resetBtn = this.makePillButton("RESET", 76, 36, () => {
        audioManager.unlock();
        audioManager.playSfx("ui_click", 0.6);
        this.scene.restart({ levelIndex: this.levelIndex });
      });
      this.gravityReadout = this.add.text(0, 0, `GRAVITY  g = ${this.level.gravity.toFixed(2)} m/s\xB2`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#e8c47a"
      }).setOrigin(0.5, 0).setDepth(22);
      this.periodReadout = this.add.text(0, 0, "T = 1.000 s", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "26px",
        color: "#ffe596"
      }).setOrigin(0.5, 0).setDepth(22);
      this.syncStatusText = this.add.text(0, 0, "TARGET: 1.000 s", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e5c17b"
      }).setOrigin(0.5, 0).setDepth(22);
      this.formulaReadout = this.add.text(0, 0, "T = 2\u03C0 \u221A(L / g)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#bfa16c"
      }).setOrigin(0.5, 0).setDepth(22);
      this.lengthReadout = this.add.text(0, 0, "ROD LENGTH L = 0.250 m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#f7de9c"
      }).setOrigin(0.5, 0).setDepth(22);
      this.bobMassLabel = this.add.text(0, 0, "BOB MASS \xB7 MAGNETIC WRENCH", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#c9a66b"
      }).setOrigin(0.5, 0).setDepth(22);
      this.sliderTrackHit = this.add.rectangle(0, 0, 76, 200, 16777215, 1e-3).setDepth(24).setInteractive({ useHandCursor: true });
      this.sliderTrackHit.on("pointerdown", (pointer) => {
        if (this.modalOpen !== "none" || this.gearLockedUp) return;
        audioManager.unlock();
        this.draggingSlider = true;
        this.updateLengthFromPointerY(pointer.y);
      });
      this.sliderMinusBtn = this.makePillButton("\u2212", 44, 38, () => {
        if (this.modalOpen !== "none" || this.gearLockedUp) return;
        audioManager.unlock();
        this.nudgeRodLength(-4e-3);
        audioManager.playSfx("ui_click", 0.45);
      });
      this.sliderPlusBtn = this.makePillButton("+", 44, 38, () => {
        if (this.modalOpen !== "none" || this.gearLockedUp) return;
        audioManager.unlock();
        this.nudgeRodLength(4e-3);
        audioManager.playSfx("ui_click", 0.45);
      });
      for (let i = 0; i < BOB_OPTIONS.length; i++) {
        const opt = BOB_OPTIONS[i];
        const container = this.add.container(0, 0).setDepth(24);
        const bg = this.add.graphics();
        const label = this.add.text(0, 0, `${opt.shortLabel}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#fbe3a4"
        }).setOrigin(0.5);
        const hit = this.add.rectangle(0, 0, 72, 40, 16777215, 1e-3).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", () => {
          if (this.modalOpen !== "none" || this.gearLockedUp) return;
          audioManager.unlock();
          this.selectBob(opt.id);
        });
        container.add([bg, label, hit]);
        this.bobButtons.push(container);
        this.bobBtnBgs.push(bg);
      }
      this.engageBtn = this.add.container(0, 0).setDepth(24);
      this.engageBtnBg = this.add.graphics();
      this.engageBtnLabel = this.add.text(0, 0, "ENGAGE LOCK", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#231206"
      }).setOrigin(0.5);
      const engageHit = this.add.rectangle(0, 0, 220, 48, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      engageHit.on("pointerdown", () => {
        if (this.modalOpen !== "none") return;
        audioManager.unlock();
        this.engageCalibration();
      });
      this.engageBtn.add([this.engageBtnBg, this.engageBtnLabel, engageHit]);
      this.refreshBobButtons();
      this.refreshStageHeader();
    }
    makePillButton(text, w, h, onClick) {
      const c = this.add.container(0, 0).setDepth(25);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 4927254 : 2824460, 0.94);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        g.lineStyle(2, hover ? 16174966 : 11895864, 1);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      };
      draw(false);
      const lbl = this.add.text(0, 0, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#f8e0a4"
      }).setOrigin(0.5).setName("label");
      const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 16777215, 1e-3).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => draw(true));
      hit.on("pointerout", () => draw(false));
      hit.on("pointerdown", onClick);
      c.add([g, lbl, hit]);
      return c;
    }
    bindInputs() {
      this.cursors = this.input.keyboard?.createCursorKeys();
      this.keyW = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S);
      this.keyShift = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.SHIFT);
      this.input.keyboard?.on("keydown-ONE", () => {
        if (this.modalOpen === "none" && !this.gearLockedUp) {
          audioManager.unlock();
          this.selectBob(0);
        }
      });
      this.input.keyboard?.on("keydown-TWO", () => {
        if (this.modalOpen === "none" && !this.gearLockedUp) {
          audioManager.unlock();
          this.selectBob(1);
        }
      });
      this.input.keyboard?.on("keydown-THREE", () => {
        if (this.modalOpen === "none" && !this.gearLockedUp) {
          audioManager.unlock();
          this.selectBob(2);
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.modalOpen === "none") {
          audioManager.unlock();
          this.engageCalibration();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.modalOpen === "none") {
          audioManager.unlock();
          this.engageCalibration();
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.modalOpen === "none") {
          this.scene.restart({ levelIndex: this.levelIndex });
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        const muted = audioManager.toggleMute();
        this.saveData.muted = muted;
        this.muteBtnLabel.setText(muted ? "SOUND: OFF" : "SOUND: ON");
        persistSaveData(this.saveData);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.draggingSlider && pointer.isDown) {
          this.updateLengthFromPointerY(pointer.y);
        }
      });
      this.input.on("pointerup", () => {
        this.draggingSlider = false;
      });
    }
    layout(w, h) {
      this.viewW = w;
      this.viewH = h;
      const compact = h < 480 || w < 860;
      const pad = compact ? 10 : 16;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.skyGlow.setPosition(w / 2, h / 2).setSize(w, h);
      this.blackoutOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      const topBarH = compact ? 44 : 52;
      this.topHudGfx.clear();
      this.topHudGfx.fillStyle(1773576, 0.86);
      this.topHudGfx.fillRect(0, 0, w, topBarH);
      this.topHudGfx.lineStyle(2, 12092982, 0.85);
      this.topHudGfx.lineBetween(0, topBarH, w, topBarH);
      const leftSafe = compact ? 52 : 18;
      this.stageTitleText.setFontSize(compact ? "15px" : "20px").setPosition(leftSafe, compact ? 12 : 13);
      const btnY = topBarH / 2;
      this.resetBtn.setPosition(w - pad - 38, btnY).setScale(compact ? 0.88 : 1);
      this.muteBtn.setPosition(w - pad - (compact ? 124 : 136), btnY).setScale(compact ? 0.88 : 1);
      this.coloniesBtn.setPosition(w - pad - (compact ? 222 : 248), btnY).setScale(compact ? 0.88 : 1);
      this.scoreHudText.setFontSize(compact ? "13px" : "15px").setPosition(w - pad - (compact ? 295 : 330), btnY).setOrigin(1, 0.5);
      const consoleW = compact ? Math.min(250, Math.floor(w * 0.34)) : Math.min(300, Math.floor(w * 0.28));
      const consoleX = w - pad - consoleW;
      const consoleTop = topBarH + (compact ? 8 : 14);
      const consoleH = h - consoleTop - (compact ? 8 : 14);
      const consoleCx = consoleX + consoleW / 2;
      this.consoleGfx.clear();
      this.consoleGfx.fillStyle(1773833, 0.9);
      this.consoleGfx.fillRoundedRect(consoleX, consoleTop, consoleW, consoleH, 12);
      this.consoleGfx.lineStyle(2.5, 13145662, 0.95);
      this.consoleGfx.strokeRoundedRect(consoleX, consoleTop, consoleW, consoleH, 12);
      const stageAreaW = consoleX - pad;
      const stageTop = topBarH + 8;
      const stageH = h - stageTop - 8;
      const stageCy = stageTop + stageH * 0.52;
      this.caseX = stageAreaW * (compact ? 0.58 : 0.56);
      this.caseY = stageCy + (compact ? 4 : 6);
      this.caseScale = Math.min(stageH * 0.92 / 512, stageAreaW * 0.58 / 340);
      this.clockCase.setPosition(this.caseX, this.caseY).setScale(this.caseScale);
      this.pivotX = this.caseX;
      this.pivotY = this.caseY - 40 * this.caseScale;
      this.minVisRodPx = 46 * this.caseScale;
      this.maxVisRodPx = 148 * this.caseScale;
      const gScale = this.caseScale * 0.55;
      this.gearBgLeft.setPosition(this.caseX - 135 * this.caseScale, this.caseY - 95 * this.caseScale).setScale(gScale);
      this.gearBgRight.setPosition(this.caseX + 130 * this.caseScale, this.caseY - 40 * this.caseScale).setScale(gScale * 0.9);
      this.gearEscapement.setPosition(this.caseX + 110 * this.caseScale, this.caseY + 115 * this.caseScale).setScale(gScale * 0.95);
      const heroScale = Math.min(stageH * 0.72 / 512, stageAreaW * 0.3 / 256);
      this.horologist.setPosition(Math.max(58, this.caseX - 210 * this.caseScale), this.caseY + 230 * this.caseScale).setScale(heroScale);
      this.noteBannerText.setFontSize(compact ? "12px" : "15px").setWordWrapWidth(stageAreaW - 24).setPosition(stageAreaW / 2, h - (compact ? 18 : 22));
      this.toastText.setPosition(this.caseX, topBarH + (compact ? 26 : 34));
      this.blackoutBanner.setPosition(this.caseX, topBarH + (compact ? 26 : 34));
      this.lockupBanner.setPosition(this.caseX, this.caseY - 12);
      const y0 = consoleTop + (compact ? 8 : 14);
      this.gravityReadout.setFontSize(compact ? "12px" : "14px").setPosition(consoleCx, y0);
      this.periodReadout.setFontSize(compact ? "20px" : "26px").setPosition(consoleCx, y0 + (compact ? 18 : 24));
      this.syncStatusText.setFontSize(compact ? "12px" : "14px").setPosition(consoleCx, y0 + (compact ? 42 : 56));
      this.formulaReadout.setFontSize(compact ? "11px" : "12px").setPosition(consoleCx, y0 + (compact ? 74 : 96));
      const sliderSectionTop = y0 + (compact ? 94 : 122);
      this.lengthReadout.setFontSize(compact ? "12px" : "14px").setPosition(consoleCx, sliderSectionTop);
      this.sliderX = consoleCx;
      this.sliderTopY = sliderSectionTop + (compact ? 24 : 30);
      const bobSectionH = compact ? 116 : 144;
      this.sliderBottomY = Math.max(this.sliderTopY + 46, consoleTop + consoleH - bobSectionH - 12);
      const sliderH = this.sliderBottomY - this.sliderTopY;
      this.sliderTrackHit.setPosition(this.sliderX, (this.sliderTopY + this.sliderBottomY) / 2).setSize(86, sliderH + 24);
      const btnOffset = Math.min(72, consoleW * 0.3);
      this.sliderMinusBtn.setPosition(consoleCx - btnOffset, (this.sliderTopY + this.sliderBottomY) / 2);
      this.sliderPlusBtn.setPosition(consoleCx + btnOffset, (this.sliderTopY + this.sliderBottomY) / 2);
      const bobRowY = consoleTop + consoleH - (compact ? 72 : 92);
      this.bobMassLabel.setFontSize(compact ? "10px" : "11px").setPosition(consoleCx, bobRowY - (compact ? 30 : 34));
      const bobSpacing = Math.floor((consoleW - 24) / 3);
      for (let i = 0; i < this.bobButtons.length; i++) {
        const bx = consoleCx + (i - 1) * bobSpacing;
        this.bobButtons[i].setPosition(bx, bobRowY);
      }
      const engageY = consoleTop + consoleH - (compact ? 28 : 34);
      this.engageBtn.setPosition(consoleCx, engageY);
      this.drawEngageButton();
      if (this.modalOpen === "complete") {
        this.openCompleteModal(true);
      } else if (this.modalOpen === "colonies") {
        this.openColoniesModal();
      }
    }
    refreshStageHeader() {
      this.stageTitleText.setText(
        `${this.level.id}/${LEVELS.length} \xB7 ${this.level.name} (${this.level.colony})`
      );
      this.scoreHudText.setText(`SCORE ${this.saveData.totalScore}`);
    }
    refreshBobButtons() {
      const compact = this.viewH < 480 || this.viewW < 860;
      const bw = compact ? 66 : 78;
      const bh = compact ? 34 : 38;
      for (let i = 0; i < BOB_OPTIONS.length; i++) {
        const selected = i === this.bobId;
        const g = this.bobBtnBgs[i];
        g.clear();
        g.fillStyle(selected ? 6044696 : 2496267, 0.96);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 7);
        g.lineStyle(selected ? 2.5 : 1.5, selected ? 16768890 : 10054959, 1);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 7);
      }
    }
    drawEngageButton() {
      const compact = this.viewH < 480 || this.viewW < 860;
      const bw = compact ? 200 : 240;
      const bh = compact ? 40 : 46;
      const period = computePeriod(this.rodLength, this.level.gravity);
      const inSync = Math.abs(period - TARGET_PERIOD_SEC) <= this.level.toleranceSec;
      this.engageBtnBg.clear();
      if (this.calibrating) {
        this.engageBtnBg.fillStyle(4947794, 1);
        this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnBg.lineStyle(2.5, 12842952, 1);
        this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnLabel.setText(`CALIBRATING (${this.beatsLocked}/4)`).setColor("#f4ffea");
      } else if (this.gearLockedUp) {
        this.engageBtnBg.fillStyle(8201760, 1);
        this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnBg.lineStyle(2.5, 16751498, 1);
        this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnLabel.setText("GEAR LOCKUP!").setColor("#ffe5e0");
      } else {
        const fill = inSync ? 16239452 : 13079614;
        this.engageBtnBg.fillStyle(fill, 1);
        this.engageBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnBg.lineStyle(2.5, inSync ? 16774078 : 7226901, 1);
        this.engageBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 9);
        this.engageBtnLabel.setText(inSync && !this.blackoutActive ? "LOCK CHIME (READY!)" : "ENGAGE LOCK").setColor("#231206");
      }
    }
    updateLengthFromPointerY(py) {
      const t = import_phaser3.default.Math.Clamp((py - this.sliderTopY) / Math.max(1, this.sliderBottomY - this.sliderTopY), 0, 1);
      this.setRodLength(this.level.minLength + t * (this.level.maxLength - this.level.minLength));
    }
    setRodLength(meters) {
      this.rodLength = import_phaser3.default.Math.Clamp(meters, this.level.minLength, this.level.maxLength);
      this.syncWindowHandle();
    }
    nudgeRodLength(deltaMeters) {
      this.setRodLength(this.rodLength + deltaMeters);
    }
    selectBob(newBobId) {
      if (newBobId < 0 || newBobId >= BOB_OPTIONS.length) return;
      const prevId = this.bobId;
      this.bobId = newBobId;
      const opt = BOB_OPTIONS[this.bobId];
      this.bobSprite.setFrame(opt.frameIndex);
      this.refreshBobButtons();
      this.wrenchArcTimer = 0.32;
      audioManager.playSfx("wrench_snap", 0.72);
      this.spawnSparks(this.bobSprite.x, this.bobSprite.y, 12, 9103615);
      if (prevId !== newBobId) {
        const msg = !this.massHintShown ? `Magnetic wrench: ${opt.massKg.toFixed(1)} kg fitted \u2014 notice Period T is unchanged!` : `Bob swapped to ${opt.name} (${opt.shortLabel}) \u2014 T depends only on L & g`;
        this.massHintShown = true;
        this.showToast(msg, 2.8);
      }
      this.syncWindowHandle();
    }
    engageCalibration() {
      if (this.levelComplete || this.gearLockedUp || this.calibrating) return;
      const period = computePeriod(this.rodLength, this.level.gravity);
      const err = Math.abs(period - TARGET_PERIOD_SEC);
      if (err > this.level.jamThresholdSec) {
        this.triggerGearLockup();
        this.syncWindowHandle();
        return;
      }
      this.calibrating = true;
      this.beatsLocked = 0;
      audioManager.playSfx("ui_click", 0.75, 1.15);
      this.showToast("Escapement engaged! Hold steady for 4 beats...", 2.2);
      this.drawEngageButton();
      this.syncWindowHandle();
    }
    triggerGearLockup() {
      this.calibrating = false;
      this.beatsLocked = 0;
      this.gearLockedUp = true;
      this.gearLockupTimer = 1.15;
      this.lockupCountThisLevel += 1;
      audioManager.playSfx("gear_lockup", 0.85);
      this.cameras.main.shake(260, 8e-3);
      this.spawnSparks(this.gearEscapement.x, this.gearEscapement.y, 20, 16739146);
      this.spawnSparks(this.gearBgLeft.x, this.gearBgLeft.y, 14, 16754250);
      this.lockupBanner.setVisible(true);
      this.drawEngageButton();
    }
    showToast(text, duration = 2.4) {
      this.toastText.setText(text).setVisible(true);
      this.toastTimer = duration;
    }
    spawnRipple(x, y, color, maxRadius) {
      this.ripples.push({
        x,
        y,
        radius: 14,
        maxRadius,
        alpha: 0.9,
        color,
        lineWidth: 3.5
      });
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 55 + Math.random() * 145;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 2.5
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.modalOpen === "none" && !this.gearLockedUp) {
        this.handleContinuousKeyboardAndGamepad(dt);
      }
      this.simTime += dt;
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) {
          this.toastText.setVisible(false);
        }
      }
      if (this.wrenchArcTimer > 0) {
        this.wrenchArcTimer = Math.max(0, this.wrenchArcTimer - dt);
      }
      if (this.gearLockedUp) {
        this.gearLockupTimer -= dt;
        if (this.gearLockupTimer <= 0) {
          this.gearLockedUp = false;
          this.lockupBanner.setVisible(false);
          this.drawEngageButton();
        }
      }
      if (this.level.hasBlackout && !this.levelComplete && this.modalOpen === "none") {
        this.blackoutTimer -= dt;
        if (this.blackoutTimer <= 0) {
          this.blackoutActive = !this.blackoutActive;
          this.blackoutTimer = this.blackoutActive ? this.level.blackoutDurationSec : this.level.blackoutIntervalSec;
          audioManager.playSfx("blackout_flicker", 0.65);
          audioManager.setBlackoutDampening(this.blackoutActive);
          this.blackoutBanner.setVisible(this.blackoutActive);
        }
      } else if (this.blackoutActive) {
        this.blackoutActive = false;
        audioManager.setBlackoutDampening(false);
        this.blackoutBanner.setVisible(false);
      }
      const targetBlackout = this.blackoutActive ? 0.88 : 0;
      this.blackoutAlpha = import_phaser3.default.Math.Linear(this.blackoutAlpha, targetBlackout, Math.min(1, dt * 6));
      this.blackoutOverlay.setAlpha(this.blackoutAlpha);
      const period = computePeriod(this.rodLength, this.level.gravity);
      const periodError = period - TARGET_PERIOD_SEC;
      const absErr = Math.abs(periodError);
      const inSync = absErr <= this.level.toleranceSec;
      if (!this.gearLockedUp) {
        const omega = Math.PI * 2 / period;
        this.pendulumPhase += omega * dt;
      }
      const halfCycleIdx = Math.floor(this.pendulumPhase / Math.PI);
      if (halfCycleIdx > this.lastHalfCycleIdx && !this.gearLockedUp) {
        this.lastHalfCycleIdx = halfCycleIdx;
        const isForwardStroke = halfCycleIdx % 2 === 0;
        const bobOpt = BOB_OPTIONS[this.bobId];
        audioManager.playSfx(isForwardStroke ? "tick" : "tock", 0.42);
        if (isForwardStroke) {
          const rippleColor = inSync ? 16769149 : absErr <= this.level.jamThresholdSec ? 15244104 : 14702666;
          this.spawnRipple(this.bobSprite.x, this.bobSprite.y, rippleColor, 95 * this.caseScale);
          audioManager.playAcousticEcho(periodError, this.blackoutActive, bobOpt.timbreDetune);
          if (this.calibrating) {
            if (absErr <= this.level.toleranceSec) {
              this.beatsLocked += 1;
              const pitchBoost = 1 + (this.beatsLocked - 1) * 0.08;
              audioManager.playSfx("chime_gold", 0.65, pitchBoost);
              this.spawnRipple(this.caseX, this.caseY + 60 * this.caseScale, 16773278, 145 * this.caseScale);
              this.drawEngageButton();
              if (this.beatsLocked >= 4) {
                this.completeCurrentLevel(absErr);
              }
            } else if (absErr > this.level.jamThresholdSec) {
              this.triggerGearLockup();
            } else {
              audioManager.playSfx("chime_miss", 0.55);
              this.beatsLocked = Math.max(0, this.beatsLocked - 1);
              this.drawEngageButton();
            }
          }
        }
      }
      const beatIdx = Math.floor(this.simTime / TARGET_PERIOD_SEC);
      if (beatIdx > this.lastMetronomeBeat) {
        this.lastMetronomeBeat = beatIdx;
        if (this.modalOpen === "none") {
          audioManager.playMetronomeBeat(this.blackoutActive);
        }
      }
      if (this.gearLockedUp) {
        const jitter = Math.sin(this.simTime * 55) * 0.04;
        this.gearBgLeft.rotation += jitter;
        this.gearBgRight.rotation -= jitter;
        this.gearEscapement.rotation += jitter * 1.5;
        this.gearEscapement.setTint(16739154);
      } else {
        this.gearEscapement.clearTint();
        const speedScale = 1 / period;
        this.gearBgLeft.rotation += dt * 0.42 * speedScale;
        this.gearBgRight.rotation -= dt * 0.48 * speedScale;
        this.gearEscapement.rotation += dt * 1.15 * speedScale;
      }
      this.renderClockAndPendulum(period, periodError, inSync);
      this.renderConsoleUI(period, periodError, inSync);
      this.renderFx(dt, periodError);
      this.syncWindowHandle();
    }
    handleContinuousKeyboardAndGamepad(dt) {
      const span = this.level.maxLength - this.level.minLength;
      const fine = this.keyShift?.isDown ? 0.14 : 0.45;
      let dir = 0;
      if (this.cursors?.up?.isDown || this.keyW?.isDown) dir -= 1;
      if (this.cursors?.down?.isDown || this.keyS?.isDown) dir += 1;
      const pads = navigator.getGamepads?.();
      if (pads && pads[0]) {
        const gp = pads[0];
        const axisY = gp.axes[1] ?? 0;
        if (Math.abs(axisY) > 0.2) dir += axisY;
        if (gp.buttons[0]?.pressed && !this.calibrating) {
          this.engageCalibration();
        }
      }
      if (dir !== 0) {
        this.setRodLength(this.rodLength + dir * span * fine * dt);
      }
    }
    renderClockAndPendulum(period, _periodError, inSync) {
      this.clockHandsGfx.clear();
      const dialX = this.caseX;
      const dialY = this.caseY - 137 * this.caseScale;
      const secAngle = this.pendulumPhase - Math.PI / 2;
      const minAngle = this.pendulumPhase / 60 - Math.PI / 2;
      this.clockHandsGfx.lineStyle(Math.max(2, 3 * this.caseScale), 2889481, 1);
      this.clockHandsGfx.lineBetween(
        dialX,
        dialY,
        dialX + Math.cos(minAngle) * 26 * this.caseScale,
        dialY + Math.sin(minAngle) * 26 * this.caseScale
      );
      this.clockHandsGfx.lineStyle(Math.max(1.5, 2 * this.caseScale), 9382168, 1);
      this.clockHandsGfx.lineBetween(
        dialX,
        dialY,
        dialX + Math.cos(secAngle) * 34 * this.caseScale,
        dialY + Math.sin(secAngle) * 34 * this.caseScale
      );
      this.clockHandsGfx.fillStyle(2889481, 1);
      this.clockHandsGfx.fillCircle(dialX, dialY, 4 * this.caseScale);
      this.beamGfx.clear();
      const fracBeat = this.simTime % TARGET_PERIOD_SEC;
      const beatPulse = Math.exp(-fracBeat * 7.5);
      const beamH = 215 * this.caseScale;
      const beamColor = inSync ? 16771471 : 16038226;
      this.beamGfx.fillStyle(beamColor, 0.1 + beatPulse * 0.36);
      this.beamGfx.fillRect(this.pivotX - 9 * this.caseScale, this.pivotY, 18 * this.caseScale, beamH);
      this.beamGfx.fillStyle(16775378, 0.25 + beatPulse * 0.55);
      this.beamGfx.fillRect(this.pivotX - 2.5 * this.caseScale, this.pivotY, 5 * this.caseScale, beamH);
      const normL = import_phaser3.default.Math.Clamp(
        (this.rodLength - this.level.minLength) / Math.max(1e-3, this.level.maxLength - this.level.minLength),
        0,
        1
      );
      const visLen = this.minVisRodPx + normL * (this.maxVisRodPx - this.minVisRodPx);
      const swingAngle = Math.sin(this.pendulumPhase) * 0.28;
      const bobX = this.pivotX + Math.sin(swingAngle) * visLen;
      const bobY = this.pivotY + Math.cos(swingAngle) * visLen;
      this.pendulumRodGfx.clear();
      this.pendulumRodGfx.lineStyle(Math.max(3, 5.5 * this.caseScale), 4925964, 1);
      this.pendulumRodGfx.lineBetween(this.pivotX, this.pivotY, bobX, bobY);
      this.pendulumRodGfx.lineStyle(Math.max(2, 3.2 * this.caseScale), 15977584, 1);
      this.pendulumRodGfx.lineBetween(this.pivotX, this.pivotY, bobX, bobY);
      this.pendulumRodGfx.fillStyle(14262849, 1);
      this.pendulumRodGfx.fillCircle(this.pivotX, this.pivotY, 7 * this.caseScale);
      const bobOpt = BOB_OPTIONS[this.bobId];
      this.bobSprite.setPosition(bobX, bobY).setRotation(-swingAngle).setScale(bobOpt.scale * this.caseScale);
      this.sealsGfx.clear();
      const sealY = this.caseY + 215 * this.caseScale;
      const spacing = 32 * this.caseScale;
      for (let i = 0; i < 4; i++) {
        const sx = this.caseX + (i - 1.5) * spacing;
        const lit = i < this.beatsLocked;
        this.sealsGfx.fillStyle(lit ? 16769400 : 2758667, 1);
        this.sealsGfx.fillCircle(sx, sealY, 9 * this.caseScale);
        this.sealsGfx.lineStyle(2, lit ? 16775375 : 10054444, 1);
        this.sealsGfx.strokeCircle(sx, sealY, 9 * this.caseScale);
      }
      this.horologist.setAngle(Math.sin(this.simTime * 1.4) * 0.8);
      void period;
    }
    renderConsoleUI(period, periodError, inSync) {
      if (this.blackoutActive) {
        this.periodReadout.setText("T = ?.??? s").setColor("#c99557");
        this.syncStatusText.setText("LISTEN TO ECHO PITCH").setColor("#ffd27d");
      } else {
        this.periodReadout.setText(`T = ${period.toFixed(3)} s`);
        if (inSync) {
          this.periodReadout.setColor("#a7f29d");
          this.syncStatusText.setText("SYNCHRONIZED \xB7 1.00s BEAT").setColor("#a7f29d");
        } else if (periodError < 0) {
          this.periodReadout.setColor("#ffbe6b");
          this.syncStatusText.setText("TOO FAST \xB7 LENGTHEN ROD L").setColor("#ffbe6b");
        } else {
          this.periodReadout.setColor("#ff9b73");
          this.syncStatusText.setText("TOO SLOW \xB7 SHORTEN ROD L").setColor("#ff9b73");
        }
      }
      this.lengthReadout.setText(`ROD LENGTH  L = ${this.rodLength.toFixed(3)} m`);
      this.syncMeterGfx.clear();
      const compact = this.viewH < 480 || this.viewW < 860;
      const meterW = compact ? 180 : 220;
      const meterX = this.sliderX - meterW / 2;
      const meterY = this.syncStatusText.y + (compact ? 20 : 24);
      this.syncMeterGfx.fillStyle(2758924, 1);
      this.syncMeterGfx.fillRoundedRect(meterX, meterY, meterW, 10, 5);
      this.syncMeterGfx.lineStyle(1.5, 10383664, 1);
      this.syncMeterGfx.strokeRoundedRect(meterX, meterY, meterW, 10, 5);
      const tolFrac = Math.min(0.45, this.level.toleranceSec / 0.35);
      const zoneW = Math.max(12, meterW * tolFrac);
      this.syncMeterGfx.fillStyle(7914600, this.blackoutActive ? 0.15 : 0.45);
      this.syncMeterGfx.fillRect(this.sliderX - zoneW / 2, meterY + 1, zoneW, 8);
      if (!this.blackoutActive) {
        const clampedErr = import_phaser3.default.Math.Clamp(periodError / 0.35, -1, 1);
        const needleX = this.sliderX + clampedErr * (meterW / 2 - 4);
        this.syncMeterGfx.fillStyle(inSync ? 13696924 : 16765301, 1);
        this.syncMeterGfx.fillCircle(needleX, meterY + 5, 6);
      }
      const railH = this.sliderBottomY - this.sliderTopY;
      this.syncMeterGfx.fillStyle(3021581, 1);
      this.syncMeterGfx.fillRoundedRect(this.sliderX - 6, this.sliderTopY, 12, railH, 6);
      this.syncMeterGfx.lineStyle(2, 12092982, 1);
      this.syncMeterGfx.strokeRoundedRect(this.sliderX - 6, this.sliderTopY, 12, railH, 6);
      for (let i = 0; i <= 4; i++) {
        const ty = this.sliderTopY + railH * i / 4;
        this.syncMeterGfx.lineStyle(1.5, 9397801, 0.7);
        this.syncMeterGfx.lineBetween(this.sliderX - 14, ty, this.sliderX - 8, ty);
        this.syncMeterGfx.lineBetween(this.sliderX + 8, ty, this.sliderX + 14, ty);
      }
      const normL = import_phaser3.default.Math.Clamp(
        (this.rodLength - this.level.minLength) / Math.max(1e-3, this.level.maxLength - this.level.minLength),
        0,
        1
      );
      const thumbY = this.sliderTopY + normL * railH;
      this.syncMeterGfx.fillStyle(16108391, 1);
      this.syncMeterGfx.fillRoundedRect(this.sliderX - 22, thumbY - 10, 44, 20, 6);
      this.syncMeterGfx.lineStyle(2, 4925964, 1);
      this.syncMeterGfx.strokeRoundedRect(this.sliderX - 22, thumbY - 10, 44, 20, 6);
      this.drawEngageButton();
    }
    renderFx(dt, periodError) {
      this.fxGfx.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += dt * 135;
        r.alpha -= dt * 1.15;
        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.fxGfx.lineStyle(r.lineWidth, r.color, r.alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 260 * dt;
        this.fxGfx.fillStyle(sp.color, sp.life / sp.maxLife);
        this.fxGfx.fillCircle(sp.x, sp.y, sp.size);
      }
      if (this.wrenchArcTimer > 0) {
        const alpha = this.wrenchArcTimer / 0.32;
        const sx = this.horologist.x + 56 * this.horologist.scaleX;
        const sy = this.horologist.y - 255 * this.horologist.scaleY;
        const ex = this.bobSprite.x;
        const ey = this.bobSprite.y;
        const mx = (sx + ex) / 2;
        const my = (sy + ey) / 2 - 26 + Math.sin(this.simTime * 60) * 10;
        this.fxGfx.lineStyle(6, 6481407, alpha * 0.45);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(sx, sy);
        this.fxGfx.lineTo(mx, my);
        this.fxGfx.lineTo(ex, ey);
        this.fxGfx.strokePath();
        this.fxGfx.lineStyle(2.5, 16774328, alpha);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(sx, sy);
        this.fxGfx.lineTo(mx, my);
        this.fxGfx.lineTo(ex, ey);
        this.fxGfx.strokePath();
      }
      this.blackoutEchoGfx.clear();
      if (this.blackoutAlpha > 0.2) {
        const closeness = Math.max(0, 1 - Math.abs(periodError) / 0.25);
        const pulse = 0.5 + 0.5 * Math.sin(this.simTime * (3 + (1 - closeness) * 9));
        const ringColor = closeness > 0.82 ? 16770180 : 14061641;
        this.blackoutEchoGfx.lineStyle(2.5, ringColor, this.blackoutAlpha * (0.28 + pulse * 0.35));
        this.blackoutEchoGfx.strokeCircle(this.caseX, this.caseY + 45 * this.caseScale, (35 + pulse * 48) * this.caseScale);
      }
    }
    completeCurrentLevel(finalAbsErr) {
      this.calibrating = false;
      this.levelComplete = true;
      this.blackoutActive = false;
      audioManager.setBlackoutDampening(false);
      this.blackoutBanner.setVisible(false);
      audioManager.playSfx("level_complete", 0.85);
      this.spawnSparks(this.caseX, this.caseY, 28, 16769658);
      const errMs = Math.round(finalAbsErr * 1e3);
      let stars = 1;
      if (errMs <= Math.round(this.level.toleranceSec * 550) && this.lockupCountThisLevel === 0) {
        stars = 3;
      } else if (errMs <= Math.round(this.level.toleranceSec * 800)) {
        stars = 2;
      }
      const levelScore = Math.max(250, 1e3 - errMs * 12 - this.lockupCountThisLevel * 120 + (this.level.hasBlackout ? 250 : 0));
      const prev = this.saveData.records[this.level.id];
      const bestScore = Math.max(prev?.bestScore ?? 0, levelScore);
      const bestStars = Math.max(prev?.stars ?? 0, stars);
      const bestErrorMs = Math.min(prev?.bestErrorMs ?? 999, errMs);
      this.saveData.records[this.level.id] = {
        stars: bestStars,
        bestErrorMs,
        bestScore
      };
      this.saveData.totalScore = Object.values(this.saveData.records).reduce((acc, r) => acc + r.bestScore, 0);
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length, this.level.id + 1));
      this.registry.set("saveData", this.saveData);
      persistSaveData(this.saveData);
      this.refreshStageHeader();
      this.openCompleteModal(false, stars, errMs, levelScore);
    }
    openCompleteModal(relayoutOnly, stars = 3, errMs = 0, earnedScore = 0) {
      this.modalOpen = "complete";
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 460 || w < 700;
      const rec = this.saveData.records[this.level.id];
      const showStars = relayoutOnly ? rec?.stars ?? 3 : stars;
      const showErr = relayoutOnly ? rec?.bestErrorMs ?? 0 : errMs;
      const showScore = relayoutOnly ? rec?.bestScore ?? 0 : earnedScore;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 853764, 0.72).setInteractive();
      const cw = Math.min(500, w - 36);
      const ch = compact ? Math.min(310, h - 28) : 340;
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(2167562, 0.98);
      card.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
      card.lineStyle(3, 15251796, 1);
      card.strokeRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
      const isFinal = this.levelIndex >= LEVELS.length - 1;
      const heading = this.add.text(cx, cy - ch / 2 + 34, isFinal ? "ALL COLONIES SYNCHRONIZED!" : "CLOCK CALIBRATED!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "22px" : "28px",
        fontStyle: "bold",
        color: "#ffe596"
      }).setOrigin(0.5);
      const starStr = "\u2605".repeat(showStars) + "\u2606".repeat(3 - showStars);
      const starsTxt = this.add.text(cx, cy - ch / 2 + 76, starStr, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "28px" : "36px",
        color: "#ffd257"
      }).setOrigin(0.5);
      const targetL = computeTargetLength(this.level.gravity);
      const details = this.add.text(
        cx,
        cy + 4,
        `${this.level.name} (${this.level.colony})
Timing Error: \xB1${showErr} ms   \xB7   Score: +${showScore}
Ideal Length: L = ${targetL.toFixed(3)} m  at  g = ${this.level.gravity.toFixed(2)} m/s\xB2`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "14px",
          color: "#f2dfc0",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnY = cy + ch / 2 - 44;
      const nextBtn = this.makeModalButton(
        cx + 88,
        btnY,
        154,
        44,
        isFinal ? "PLAY AGAIN" : "NEXT COLONY",
        true,
        () => {
          audioManager.playSfx("ui_click", 0.65);
          this.scene.restart({ levelIndex: isFinal ? 0 : this.levelIndex + 1 });
        }
      );
      const replayBtn = this.makeModalButton(cx - 88, btnY, 140, 44, "REPLAY", false, () => {
        audioManager.playSfx("ui_click", 0.65);
        this.scene.restart({ levelIndex: this.levelIndex });
      });
      this.modalContainer.add([dimmer, card, heading, starsTxt, details, nextBtn, replayBtn]);
    }
    openColoniesModal() {
      this.modalOpen = "colonies";
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 460 || w < 760;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 853764, 0.76).setInteractive();
      const cw = Math.min(680, w - 32);
      const ch = Math.min(compact ? 340 : 420, h - 24);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(2036233, 0.98);
      card.fillRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
      card.lineStyle(3, 13935174, 1);
      card.strokeRoundedRect(cx - cw / 2, cy - ch / 2, cw, ch, 14);
      const title = this.add.text(cx, cy - ch / 2 + 28, "OFF-WORLD CLOCKTOWERS", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "20px" : "26px",
        fontStyle: "bold",
        color: "#fbe3a4"
      }).setOrigin(0.5);
      this.modalContainer.add([dimmer, card, title]);
      const cols = 3;
      const rows = 2;
      const cellW = Math.floor((cw - 48) / cols);
      const cellH = Math.floor((ch - 126) / rows);
      const startX = cx - cw / 2 + 24 + cellW / 2;
      const startY = cy - ch / 2 + 64 + cellH / 2;
      for (let i = 0; i < LEVELS.length; i++) {
        const lv = LEVELS[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const bx = startX + col * cellW;
        const by = startY + row * cellH;
        const rec = this.saveData.records[lv.id];
        const stars = rec?.stars ?? 0;
        const tile = this.add.container(bx, by);
        const tg = this.add.graphics();
        const bw = cellW - 12;
        const bh = cellH - 12;
        const isCurrent = i === this.levelIndex;
        tg.fillStyle(isCurrent ? 4532754 : 2824461, 1);
        tg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        tg.lineStyle(2, isCurrent ? 16768890 : 10252337, 1);
        tg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        const nameTxt = this.add.text(0, -bh / 2 + (compact ? 18 : 24), `${lv.id}. ${lv.colony}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "14px" : "17px",
          fontStyle: "bold",
          color: "#fbe3a4"
        }).setOrigin(0.5);
        const gravTxt = this.add.text(0, 0, `g = ${lv.gravity.toFixed(2)} m/s\xB2${lv.hasBlackout ? " \xB7 \u26A1" : ""}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "11px" : "12px",
          color: "#d9b778"
        }).setOrigin(0.5);
        const starTxt = this.add.text(0, bh / 2 - (compact ? 16 : 22), "\u2605".repeat(stars) + "\u2606".repeat(3 - stars), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "15px" : "18px",
          color: "#ffd257"
        }).setOrigin(0.5);
        const hit = this.add.rectangle(0, 0, bw, bh, 16777215, 1e-3).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", () => {
          audioManager.playSfx("ui_click", 0.65);
          this.scene.restart({ levelIndex: i });
        });
        tile.add([tg, nameTxt, gravTxt, starTxt, hit]);
        this.modalContainer.add(tile);
      }
      const closeBtn = this.makeModalButton(cx, cy + ch / 2 - 30, 140, 38, "CLOSE", false, () => {
        audioManager.playSfx("ui_click", 0.55);
        this.modalOpen = "none";
        this.modalContainer.setVisible(false);
      });
      this.modalContainer.add(closeBtn);
    }
    makeModalButton(x, y, w, h, label, primary, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(primary ? 15909458 : 3678738, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2, primary ? 16773821 : 11895864, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const t = this.add.text(0, 0, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: primary ? "#231206" : "#f8e0a4"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, w, h, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      c.add([g, t, hit]);
      return c;
    }
    syncWindowHandle() {
      if (!window.game) return;
      const period = computePeriod(this.rodLength, this.level.gravity);
      window.game.state = {
        screen: this.levelComplete ? "gameover" : "playing",
        score: this.saveData.totalScore,
        lives: 3,
        levelIndex: this.levelIndex,
        levelName: `${this.level.name} (${this.level.colony})`,
        gravity: this.level.gravity,
        rodLength: Number(this.rodLength.toFixed(4)),
        targetLength: Number(computeTargetLength(this.level.gravity).toFixed(4)),
        bobMassKg: BOB_OPTIONS[this.bobId].massKg,
        periodSec: Number(period.toFixed(4)),
        periodErrorSec: Number((period - TARGET_PERIOD_SEC).toFixed(4)),
        calibrating: this.calibrating,
        beatsLocked: this.beatsLocked,
        gearLockedUp: this.gearLockedUp,
        blackoutActive: this.blackoutActive,
        levelComplete: this.levelComplete,
        player: {
          x: Math.round(this.horologist?.x ?? 0),
          y: Math.round(this.horologist?.y ?? 0),
          bobId: this.bobId
        }
      };
      window.game.setLength = (m) => this.setRodLength(m);
      window.game.setBob = (id) => this.selectBob(id);
      window.game.engageCalibration = () => this.engageCalibration();
      window.game.startLevel = (idx) => this.scene.restart({ levelIndex: idx });
    }
  };

  // src/main.ts
  var initialState = {
    screen: "title",
    score: 0,
    lives: 3,
    levelIndex: 0,
    levelName: "Greenwich Belltower (Earth)",
    gravity: 9.81,
    rodLength: 0.42,
    targetLength: 0.2485,
    bobMassKg: 2,
    periodSec: 1.3,
    periodErrorSec: 0.3,
    calibrating: false,
    beatsLocked: 0,
    gearLockedUp: false,
    blackoutActive: false,
    levelComplete: false,
    player: { x: 0, y: 0, bobId: 1 }
  };
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#160e08",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, TitleScene, ClockScene]
  };
  var game = new import_phaser4.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: initialState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const clockScene = game.scene.getScene("ClockScene");
      if (clockScene && clockScene.scene.isActive()) {
        for (let i = 0; i < steps; i++) {
          clockScene.stepSimulation(dt);
        }
      }
    },
    pause() {
      const active = game.scene.getScenes(true);
      for (const s of active) s.scene.pause();
    },
    resume() {
      const paused = game.scene.getScenes(false);
      for (const s of paused) {
        if (s.scene.isPaused()) s.scene.resume();
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFPemhNdi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9DbG9ja1NjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBUaXRsZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGl0bGVTY2VuZSc7XG5pbXBvcnQgeyBDbG9ja1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ2xvY2tTY2VuZSc7XG5pbXBvcnQgeyBHYW1lUnVudGltZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IGluaXRpYWxTdGF0ZTogR2FtZVJ1bnRpbWVTdGF0ZSA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIGxldmVsSW5kZXg6IDAsXG4gIGxldmVsTmFtZTogJ0dyZWVud2ljaCBCZWxsdG93ZXIgKEVhcnRoKScsXG4gIGdyYXZpdHk6IDkuODEsXG4gIHJvZExlbmd0aDogMC40MixcbiAgdGFyZ2V0TGVuZ3RoOiAwLjI0ODUsXG4gIGJvYk1hc3NLZzogMi4wLFxuICBwZXJpb2RTZWM6IDEuMyxcbiAgcGVyaW9kRXJyb3JTZWM6IDAuMyxcbiAgY2FsaWJyYXRpbmc6IGZhbHNlLFxuICBiZWF0c0xvY2tlZDogMCxcbiAgZ2VhckxvY2tlZFVwOiBmYWxzZSxcbiAgYmxhY2tvdXRBY3RpdmU6IGZhbHNlLFxuICBsZXZlbENvbXBsZXRlOiBmYWxzZSxcbiAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIGJvYklkOiAxIH0sXG59O1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNjBlMDgnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIENsb2NrU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbmdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbi8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZTogaW5pdGlhbFN0YXRlLFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGNvbnN0IGNsb2NrU2NlbmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdDbG9ja1NjZW5lJykgYXMgQ2xvY2tTY2VuZSB8IG51bGw7XG4gICAgaWYgKGNsb2NrU2NlbmUgJiYgY2xvY2tTY2VuZS5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY2xvY2tTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lcyh0cnVlKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgYWN0aXZlKSBzLnNjZW5lLnBhdXNlKCk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXVzZWQgPSBnYW1lLnNjZW5lLmdldFNjZW5lcyhmYWxzZSk7XG4gICAgZm9yIChjb25zdCBzIG9mIHBhdXNlZCkge1xuICAgICAgaWYgKHMuc2NlbmUuaXNQYXVzZWQoKSkgcy5zY2VuZS5yZXN1bWUoKTtcbiAgICB9XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzYXZlUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb250c1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgdHJhbnNpdGlvbmVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLmZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLnRyYW5zaXRpb25lZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3Jrc2hvcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ya3Nob3BfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdob3JvbG9naXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2hvcm9sb2dpc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbG9ja19jYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb2NrX2Nhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnZWFyX2xhcmdlJywgJ2Fzc2V0cy9zcHJpdGVzL2dlYXJfbGFyZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnZWFyX3NtYWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2dlYXJfc21hbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwZW5kdWx1bV9ib2JzJywgJ2Fzc2V0cy9zcHJpdGVzL3BlbmR1bHVtX2JvYnNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMxNjBlMDgnKTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdXaW5kaW5nIHRoZSBjbG9ja3dvcmsuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmMmQzOTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGxvYWRTYXZlRGF0YSgpXG4gICAgICAudGhlbigoc2F2ZTogU2F2ZURhdGEpID0+IHtcbiAgICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgICAgIGF1ZGlvTWFuYWdlci5zZXRNdXRlZChzYXZlLm11dGVkKTtcbiAgICAgICAgdGhpcy5zYXZlUmVhZHkgPSB0cnVlO1xuICAgICAgICB0aGlzLnRyeVByb2NlZWQoKTtcbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICB0aGlzLnNhdmVSZWFkeSA9IHRydWU7XG4gICAgICAgIHRoaXMudHJ5UHJvY2VlZCgpO1xuICAgICAgfSk7XG5cbiAgICBjb25zdCBmb250UHJvbWlzZSA9IGRvY3VtZW50LmZvbnRzPy5yZWFkeSA/PyBQcm9taXNlLnJlc29sdmUoKTtcbiAgICBQcm9taXNlLnJhY2UoW2ZvbnRQcm9taXNlLCBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKV0pXG4gICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgIHRoaXMuZm9udHNSZWFkeSA9IHRydWU7XG4gICAgICAgIHRoaXMudHJ5UHJvY2VlZCgpO1xuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIHRoaXMuZm9udHNSZWFkeSA9IHRydWU7XG4gICAgICAgIHRoaXMudHJ5UHJvY2VlZCgpO1xuICAgICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyeVByb2NlZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHJhbnNpdGlvbmVkIHx8ICF0aGlzLnNhdmVSZWFkeSB8fCAhdGhpcy5mb250c1JlYWR5KSByZXR1cm47XG4gICAgdGhpcy50cmFuc2l0aW9uZWQgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJvYk9wdGlvbiwgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRBUkdFVF9QRVJJT0RfU0VDID0gMS4wO1xuXG5leHBvcnQgY29uc3QgQk9CX09QVElPTlM6IEJvYk9wdGlvbltdID0gW1xuICB7XG4gICAgaWQ6IDAsXG4gICAgbmFtZTogJ0hvbGxvdyBCcmFzcycsXG4gICAgc2hvcnRMYWJlbDogJzAuNSBrZycsXG4gICAgbWFzc0tnOiAwLjUsXG4gICAgZnJhbWVJbmRleDogMCxcbiAgICBzY2FsZTogMC4yMSxcbiAgICBhY2NlbnRDb2xvcjogMHhmNGM4NjQsXG4gICAgdGltYnJlRGV0dW5lOiAxMixcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdQb2xpc2hlZCBCcm9uemUnLFxuICAgIHNob3J0TGFiZWw6ICcyLjAga2cnLFxuICAgIG1hc3NLZzogMi4wLFxuICAgIGZyYW1lSW5kZXg6IDEsXG4gICAgc2NhbGU6IDAuMjMsXG4gICAgYWNjZW50Q29sb3I6IDB4ZDg5NjQyLFxuICAgIHRpbWJyZURldHVuZTogMCxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdUdW5nc3Rlbi1Jcm9uJyxcbiAgICBzaG9ydExhYmVsOiAnOC4wIGtnJyxcbiAgICBtYXNzS2c6IDguMCxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIHNjYWxlOiAwLjI1LFxuICAgIGFjY2VudENvbG9yOiAweDhlYTBiMixcbiAgICB0aW1icmVEZXR1bmU6IC0xOCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUGVyaW9kKGxlbmd0aE1ldGVyczogbnVtYmVyLCBncmF2aXR5OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBzYWZlTCA9IE1hdGgubWF4KDAuMDAxLCBsZW5ndGhNZXRlcnMpO1xuICBjb25zdCBzYWZlRyA9IE1hdGgubWF4KDAuMSwgZ3Jhdml0eSk7XG4gIHJldHVybiAyICogTWF0aC5QSSAqIE1hdGguc3FydChzYWZlTCAvIHNhZmVHKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUYXJnZXRMZW5ndGgoZ3Jhdml0eTogbnVtYmVyLCB0YXJnZXRQZXJpb2QgPSBUQVJHRVRfUEVSSU9EX1NFQyk6IG51bWJlciB7XG4gIHJldHVybiAoZ3Jhdml0eSAqIHRhcmdldFBlcmlvZCAqIHRhcmdldFBlcmlvZCkgLyAoNCAqIE1hdGguUEkgKiBNYXRoLlBJKTtcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdHcmVlbndpY2ggQmVsbHRvd2VyJyxcbiAgICBjb2xvbnk6ICdFYXJ0aCcsXG4gICAgZ3Jhdml0eTogOS44MSxcbiAgICBtaW5MZW5ndGg6IDAuMDgsXG4gICAgbWF4TGVuZ3RoOiAwLjUwLFxuICAgIGluaXRpYWxMZW5ndGg6IDAuNDIsXG4gICAgaW5pdGlhbEJvYklkOiAxLFxuICAgIHRvbGVyYW5jZVNlYzogMC4wMzUsXG4gICAgamFtVGhyZXNob2xkU2VjOiAwLjA5LFxuICAgIGhhc0JsYWNrb3V0OiBmYWxzZSxcbiAgICBibGFja291dEludGVydmFsU2VjOiAwLFxuICAgIGJsYWNrb3V0RHVyYXRpb25TZWM6IDAsXG4gICAgd2luZG93VGludDogMHhmZmU0YjUsXG4gICAgYW1iaWVudEJhZGdlQ29sb3I6IDB4NGRhNjc0LFxuICAgIGhvcm9sb2dpc3ROb3RlOiAnQWRqdXN0IHJvZCBsZW5ndGggTCBzbyB0aGUgc3dpbmcgbWF0Y2hlcyB0aGUgMS4wMHMgZ29sZGVuIGJlYW0uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdUeWNobyBMdW5hciBTcGlyZScsXG4gICAgY29sb255OiAnTHVuYSAoTW9vbiknLFxuICAgIGdyYXZpdHk6IDEuNjIsXG4gICAgbWluTGVuZ3RoOiAwLjAxNSxcbiAgICBtYXhMZW5ndGg6IDAuMTQwLFxuICAgIGluaXRpYWxMZW5ndGg6IDAuMTE1LFxuICAgIGluaXRpYWxCb2JJZDogMCxcbiAgICB0b2xlcmFuY2VTZWM6IDAuMDMyLFxuICAgIGphbVRocmVzaG9sZFNlYzogMC4wODUsXG4gICAgaGFzQmxhY2tvdXQ6IGZhbHNlLFxuICAgIGJsYWNrb3V0SW50ZXJ2YWxTZWM6IDAsXG4gICAgYmxhY2tvdXREdXJhdGlvblNlYzogMCxcbiAgICB3aW5kb3dUaW50OiAweGM5ZDhmMCxcbiAgICBhbWJpZW50QmFkZ2VDb2xvcjogMHg3Yjk4YzQsXG4gICAgaG9yb2xvZ2lzdE5vdGU6ICdXZWFrIGx1bmFyIGdyYXZpdHkgc2xvd3Mgc3dpbmdzXHUyMDE0c2hvcnRlbiByb2QgTCBkcmFtYXRpY2FsbHkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdPbHltcHVzIENocm9ub21ldGVyJyxcbiAgICBjb2xvbnk6ICdNYXJzJyxcbiAgICBncmF2aXR5OiAzLjcyLFxuICAgIG1pbkxlbmd0aDogMC4wMzAsXG4gICAgbWF4TGVuZ3RoOiAwLjI0MCxcbiAgICBpbml0aWFsTGVuZ3RoOiAwLjE5MCxcbiAgICBpbml0aWFsQm9iSWQ6IDIsXG4gICAgdG9sZXJhbmNlU2VjOiAwLjAyOCxcbiAgICBqYW1UaHJlc2hvbGRTZWM6IDAuMDgsXG4gICAgaGFzQmxhY2tvdXQ6IGZhbHNlLFxuICAgIGJsYWNrb3V0SW50ZXJ2YWxTZWM6IDAsXG4gICAgYmxhY2tvdXREdXJhdGlvblNlYzogMCxcbiAgICB3aW5kb3dUaW50OiAweGYwYTA3YSxcbiAgICBhbWJpZW50QmFkZ2VDb2xvcjogMHhkNDZhNDMsXG4gICAgaG9yb2xvZ2lzdE5vdGU6ICdBIGhlYXZ5IDgga2cgYm9iIGlzIGZpdHRlZC4gRG9lcyBzd2FwcGluZyBtYXNzIGNoYW5nZSBUPyBUZXN0IGl0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnSHV5Z2VucyBPYnNlcnZhdG9yeScsXG4gICAgY29sb255OiAnVGl0YW4nLFxuICAgIGdyYXZpdHk6IDEuMzUsXG4gICAgbWluTGVuZ3RoOiAwLjAxMCxcbiAgICBtYXhMZW5ndGg6IDAuMTEwLFxuICAgIGluaXRpYWxMZW5ndGg6IDAuMDg1LFxuICAgIGluaXRpYWxCb2JJZDogMSxcbiAgICB0b2xlcmFuY2VTZWM6IDAuMDI4LFxuICAgIGphbVRocmVzaG9sZFNlYzogMC4wOCxcbiAgICBoYXNCbGFja291dDogdHJ1ZSxcbiAgICBibGFja291dEludGVydmFsU2VjOiA3LjUsXG4gICAgYmxhY2tvdXREdXJhdGlvblNlYzogNC44LFxuICAgIHdpbmRvd1RpbnQ6IDB4ZTZjMTdhLFxuICAgIGFtYmllbnRCYWRnZUNvbG9yOiAweGQ2YTQzOCxcbiAgICBob3JvbG9naXN0Tm90ZTogJ0xhbnRlcm5zIGZsaWNrZXIgZHVyaW5nIFRpdGFuIHN0b3Jtc1x1MjAxNHR1bmUgYnkgdGhlIGhhcm1vbmljIGVjaG8gcGl0Y2ghJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdBcGhyb2RpdGUgQ2xvdWQtVG93ZXInLFxuICAgIGNvbG9ueTogJ1ZlbnVzJyxcbiAgICBncmF2aXR5OiA4Ljg3LFxuICAgIG1pbkxlbmd0aDogMC4wODAsXG4gICAgbWF4TGVuZ3RoOiAwLjQ2MCxcbiAgICBpbml0aWFsTGVuZ3RoOiAwLjEyNSxcbiAgICBpbml0aWFsQm9iSWQ6IDAsXG4gICAgdG9sZXJhbmNlU2VjOiAwLjAyMixcbiAgICBqYW1UaHJlc2hvbGRTZWM6IDAuMDY4LFxuICAgIGhhc0JsYWNrb3V0OiB0cnVlLFxuICAgIGJsYWNrb3V0SW50ZXJ2YWxTZWM6IDYuNSxcbiAgICBibGFja291dER1cmF0aW9uU2VjOiA1LjAsXG4gICAgd2luZG93VGludDogMHhmN2QwOGEsXG4gICAgYW1iaWVudEJhZGdlQ29sb3I6IDB4ZGM4YzM1LFxuICAgIGhvcm9sb2dpc3ROb3RlOiAnVGlnaHQgZXNjYXBlbWVudCBjbGVhcmFuY2UuIExpc3RlbiBjbG9zZWx5IHdoZW4gdGhlIGxhbXBzIGRpbS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ0tlcGxlciBIaWdoLUcgU3BpcmUnLFxuICAgIGNvbG9ueTogJ0tlcGxlci00NTJiJyxcbiAgICBncmF2aXR5OiAxNS42OSxcbiAgICBtaW5MZW5ndGg6IDAuMTYwLFxuICAgIG1heExlbmd0aDogMC42NTAsXG4gICAgaW5pdGlhbExlbmd0aDogMC4yMTAsXG4gICAgaW5pdGlhbEJvYklkOiAyLFxuICAgIHRvbGVyYW5jZVNlYzogMC4wMTgsXG4gICAgamFtVGhyZXNob2xkU2VjOiAwLjA2LFxuICAgIGhhc0JsYWNrb3V0OiB0cnVlLFxuICAgIGJsYWNrb3V0SW50ZXJ2YWxTZWM6IDYuMCxcbiAgICBibGFja291dER1cmF0aW9uU2VjOiA1LjIsXG4gICAgd2luZG93VGludDogMHhiOGQ0ZjUsXG4gICAgYW1iaWVudEJhZGdlQ29sb3I6IDB4OWI2YmQ0LFxuICAgIGhvcm9sb2dpc3ROb3RlOiAnSW50ZW5zZSAxLjZnIGdyYXZpdHkgZGVtYW5kcyBhIGxvbmcgcm9kIGFuZCBtYXN0ZXItZ3JhZGUgcHJlY2lzaW9uLicsXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhLCBMZXZlbFJlY29yZCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjbG9ja3dvcmtfaGFybW9ueV9zYXZlX3YxJztcbmNvbnN0IEhJR0hfU0NPUkVfS0VZID0gJ2hpZ2hfc2NvcmUnO1xuXG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRMZXZlbDogMSxcbiAgdG90YWxTY29yZTogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxuICByZWNvcmRzOiB7fSxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgdW5sb2NrZWRSYXcgPSBOdW1iZXIob2JqLnVubG9ja2VkTGV2ZWwpO1xuICBjb25zdCB1bmxvY2tlZExldmVsID0gTnVtYmVyLmlzRmluaXRlKHVubG9ja2VkUmF3KVxuICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgTWF0aC5mbG9vcih1bmxvY2tlZFJhdykpKVxuICAgIDogMTtcbiAgY29uc3QgdG90YWxTY29yZVJhdyA9IE51bWJlcihvYmoudG90YWxTY29yZSk7XG4gIGNvbnN0IHRvdGFsU2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUodG90YWxTY29yZVJhdykgJiYgdG90YWxTY29yZVJhdyA+PSAwID8gTWF0aC5mbG9vcih0b3RhbFNjb3JlUmF3KSA6IDA7XG4gIGNvbnN0IG11dGVkID0gQm9vbGVhbihvYmoubXV0ZWQpO1xuXG4gIGNvbnN0IHJlY29yZHM6IFJlY29yZDxudW1iZXIsIExldmVsUmVjb3JkPiA9IHt9O1xuICBpZiAob2JqLnJlY29yZHMgJiYgdHlwZW9mIG9iai5yZWNvcmRzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5yZWNvcmRzIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGspO1xuICAgICAgaWYgKCFOdW1iZXIuaXNGaW5pdGUoaWR4KSB8fCBpZHggPCAxIHx8IGlkeCA+IExFVkVMUy5sZW5ndGggfHwgIXYgfHwgdHlwZW9mIHYgIT09ICdvYmplY3QnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHJlYyA9IHYgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gICAgICBjb25zdCBzdGFycyA9IE51bWJlci5pc0Zpbml0ZShOdW1iZXIocmVjLnN0YXJzKSkgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKE51bWJlcihyZWMuc3RhcnMpKSkpIDogMDtcbiAgICAgIGNvbnN0IGJlc3RFcnJvck1zID0gTnVtYmVyLmlzRmluaXRlKE51bWJlcihyZWMuYmVzdEVycm9yTXMpKSA/IE1hdGgubWF4KDAsIE51bWJlcihyZWMuYmVzdEVycm9yTXMpKSA6IDk5OTtcbiAgICAgIGNvbnN0IGJlc3RTY29yZSA9IE51bWJlci5pc0Zpbml0ZShOdW1iZXIocmVjLmJlc3RTY29yZSkpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihOdW1iZXIocmVjLmJlc3RTY29yZSkpKSA6IDA7XG4gICAgICByZWNvcmRzW2lkeF0gPSB7IHN0YXJzLCBiZXN0RXJyb3JNcywgYmVzdFNjb3JlIH07XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkTGV2ZWwsXG4gICAgdG90YWxTY29yZSxcbiAgICBtdXRlZCxcbiAgICByZWNvcmRzLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJlc3VsdCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG5cbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpO1xuICAgIGlmIChyYXcpIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShyYXcpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbGJhY2sgdG8gaW4tbWVtb3J5IG1hcFxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtb3J5U3RvcmUuZ2V0KFNBVkVfS0VZKSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVNhdmUoZGF0YSk7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pLFxuICAgICAgICBzdG9yYWdlLnNldChISUdIX1NDT1JFX0tFWSwgY2xlYW4udG90YWxTY29yZSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCBzaWxlbnRseVxuICAgIH1cbiAgfVxuICBtZW1vcnlTdG9yZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9ycyBpbiBzYW5kYm94ZWQgZnJhbWVzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKCFzdG9yYWdlPy5vbkF1dG9TYXZlKSByZXR1cm4gKCkgPT4ge307XG4gIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIFtTQVZFX0tFWV06IHNuYXAsXG4gICAgICAgIFtISUdIX1NDT1JFX0tFWV06IHNuYXAudG90YWxTY29yZSxcbiAgICAgIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgKTtcbn1cbiIsICJleHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICd0aWNrJ1xuICB8ICd0b2NrJ1xuICB8ICdjaGltZV9nb2xkJ1xuICB8ICdjaGltZV9taXNzJ1xuICB8ICd3cmVuY2hfc25hcCdcbiAgfCAnZ2Vhcl9sb2NrdXAnXG4gIHwgJ2JsYWNrb3V0X2ZsaWNrZXInXG4gIHwgJ2xldmVsX2NvbXBsZXRlJ1xuICB8ICd1aV9jbGljayc7XG5cbmNvbnN0IFNGWF9GSUxFUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgdGljazogJ2Fzc2V0cy9hdWRpby90aWNrLndhdicsXG4gIHRvY2s6ICdhc3NldHMvYXVkaW8vdG9jay53YXYnLFxuICBjaGltZV9nb2xkOiAnYXNzZXRzL2F1ZGlvL2NoaW1lX2dvbGQud2F2JyxcbiAgY2hpbWVfbWlzczogJ2Fzc2V0cy9hdWRpby9jaGltZV9taXNzLndhdicsXG4gIHdyZW5jaF9zbmFwOiAnYXNzZXRzL2F1ZGlvL3dyZW5jaF9zbmFwLndhdicsXG4gIGdlYXJfbG9ja3VwOiAnYXNzZXRzL2F1ZGlvL2dlYXJfbG9ja3VwLndhdicsXG4gIGJsYWNrb3V0X2ZsaWNrZXI6ICdhc3NldHMvYXVkaW8vYmxhY2tvdXRfZmxpY2tlci53YXYnLFxuICBsZXZlbF9jb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9sZXZlbF9jb21wbGV0ZS53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEhvcm9sb2d5QXVkaW8ge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21BdWRpbzogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5tYXN0ZXJHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLm1hc3RlckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUobXV0ZWQgPyAwIDogMSwgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDMpO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ21BdWRpbykge1xuICAgICAgdGhpcy5iZ21BdWRpby5tdXRlZCA9IG11dGVkO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmICghQXVkaW9DdHgpIHJldHVybjtcbiAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB0aGlzLm1hc3RlckdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICB0aGlzLm1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IHRoaXMubXV0ZWQgPyAwIDogMTtcbiAgICAgIHRoaXMubWFzdGVyR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgICAgdGhpcy5zdGFydEJnbSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ21BdWRpbyAmJiB0aGlzLmJnbUF1ZGlvLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ21BdWRpby5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHVybF0gb2YgT2JqZWN0LmVudHJpZXMoU0ZYX0ZJTEVTKSBhcyBbU2Z4S2V5LCBzdHJpbmddW10pIHtcbiAgICAgIGZldGNoKHVybClcbiAgICAgICAgLnRoZW4oKHJlcykgPT4gKHJlcy5vayA/IHJlcy5hcnJheUJ1ZmZlcigpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChidWYpID0+IChidWYgJiYgdGhpcy5jdHggPyB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYnVmKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoZGVjb2RlZCkgPT4ge1xuICAgICAgICAgIGlmIChkZWNvZGVkKSB0aGlzLmJ1ZmZlcnMuc2V0KGtleSwgZGVjb2RlZCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ21BdWRpbykgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vY2xvY2t3b3JrX2JnbS5tcDMnKTtcbiAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICBhdWRpby52b2x1bWUgPSAwLjI0O1xuICAgIGF1ZGlvLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICB0aGlzLmJnbUF1ZGlvID0gYXVkaW87XG4gICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRCbGFja291dERhbXBlbmluZyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtQXVkaW8pIHJldHVybjtcbiAgICAvLyBMb3dlciBCR00gc2xpZ2h0bHkgZHVyaW5nIGJsYWNrb3V0cyBzbyB0aGUgcGl0Y2gtc2hpZnRpbmcgYWNvdXN0aWMgZWNob2VzIHNoaW5lIGNsZWFybHlcbiAgICB0aGlzLmJnbUF1ZGlvLnZvbHVtZSA9IGFjdGl2ZSA/IDAuMSA6IDAuMjQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC43LCBwbGF5YmFja1JhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IGJ1ZmZlciA9IHRoaXMuYnVmZmVycy5nZXQoa2V5KTtcbiAgICBpZiAoIWJ1ZmZlcikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gcGxheWJhY2tSYXRlO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgICBzcmMuc3RhcnQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgYXVkaW8gY29udGV4dCBlcnJvcnNcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUGxheXMgYSByaWNoIHJlc29uYW50IGFjb3VzdGljIGVjaG8gZm9yIHBlbmR1bHVtIHN3aW5ncy5cbiAgICogRXNwZWNpYWxseSB2aXRhbCBkdXJpbmcgU3VkZGVuIEJsYWNrb3V0czpcbiAgICogLSBgcGVyaW9kRXJyb3JgID0gKFQgLSAxLjAwMCk6IG5lZ2F0aXZlID0gdG9vIGZhc3QgKHNoYXJwL2hpZ2gpLCBwb3NpdGl2ZSA9IHRvbyBzbG93IChmbGF0L2xvdykuXG4gICAqIC0gQXMgfHBlcmlvZEVycm9yfCAtPiAwLCB0aGUgZWNobyBjb252ZXJnZXMgdG8gYSBwdXJlLCB3YXJtIGdvbGRlbiBENSArIEE1IGhhcm1vbmljIGZpZnRoIVxuICAgKi9cbiAgcHVibGljIHBsYXlBY291c3RpY0VjaG8ocGVyaW9kRXJyb3I6IG51bWJlciwgYmxhY2tvdXRBY3RpdmU6IGJvb2xlYW4sIGJvYlRpbWJyZURldHVuZSA9IDApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCB8fCAhdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbikgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGFic0VyciA9IE1hdGguYWJzKHBlcmlvZEVycm9yKTtcbiAgICAvLyBDbG9zZW5lc3MgMC4uMSAoMSA9IGRlYWQgb24gMS4wMDBzKVxuICAgIGNvbnN0IGNsb3NlbmVzcyA9IE1hdGgubWF4KDAsIDEgLSBhYnNFcnIgLyAwLjI4KTtcblxuICAgIC8vIEJhc2UgdGFyZ2V0IGhhcm1vbmljIGZyZXF1ZW5jeSAoRDUgPSA1ODcuMzMgSHopXG4gICAgLy8gSWYgVCA+IDEuMCAodG9vIHNsb3cpLCBwaXRjaCBkcm9wczsgaWYgVCA8IDEuMCAodG9vIGZhc3QpLCBwaXRjaCByaXNlc1xuICAgIGNvbnN0IHBpdGNoU2hpZnRTZW1pdG9uZXMgPSBNYXRoLm1heCgtNiwgTWF0aC5taW4oNiwgLXBlcmlvZEVycm9yICogMTgpKTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IDU4Ny4zMyAqIE1hdGgucG93KDIsIHBpdGNoU2hpZnRTZW1pdG9uZXMgLyAxMik7XG5cbiAgICBjb25zdCB2b2wgPSBibGFja291dEFjdGl2ZSA/IDAuMjYgOiAwLjA4ICsgY2xvc2VuZXNzICogMC4wNztcblxuICAgIC8vIFByaW1hcnkgcmVzb25hbnQgYmVsbCB0b25lXG4gICAgY29uc3Qgb3NjMSA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBvc2MxLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoYmFzZUZyZXEsIG5vdyk7XG4gICAgb3NjMS5kZXR1bmUuc2V0VmFsdWVBdFRpbWUoYm9iVGltYnJlRGV0dW5lLCBub3cpO1xuXG4gICAgY29uc3QgZzEgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgZzEuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnMS5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUodm9sLCBub3cgKyAwLjAxNSk7XG4gICAgZzEuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgbm93ICsgKGJsYWNrb3V0QWN0aXZlID8gMC45NSA6IDAuNDUpKTtcblxuICAgIG9zYzEuY29ubmVjdChnMSk7XG4gICAgZzEuY29ubmVjdCh0aGlzLm1hc3RlckdhaW4pO1xuICAgIG9zYzEuc3RhcnQobm93KTtcbiAgICBvc2MxLnN0b3Aobm93ICsgKGJsYWNrb3V0QWN0aXZlID8gMS4wIDogMC41KSk7XG5cbiAgICAvLyBIYXJtb25pYyBvdmVydG9uZSAvIGVjaG8gdGFpbCAoY29udmVyZ2VzIHRvIHB1cmUgZmlmdGggMS41eCB3aGVuIGNsb3NlIHRvIDEuMDBzKVxuICAgIGNvbnN0IGhhcm1vbmljUmF0aW8gPSAxLjUgKyAoMSAtIGNsb3NlbmVzcykgKiAwLjE2ICogTWF0aC5zaWduKHBlcmlvZEVycm9yIHx8IDEpO1xuICAgIGNvbnN0IG9zYzIgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjMi50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShiYXNlRnJlcSAqIGhhcm1vbmljUmF0aW8sIG5vdyArIDAuMDYpO1xuXG4gICAgY29uc3QgZzIgPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgZzIuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZzIuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNik7XG4gICAgZzIuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKHZvbCAqICgwLjI1ICsgY2xvc2VuZXNzICogMC40NSksIG5vdyArIDAuMDkpO1xuICAgIGcyLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIG5vdyArIChibGFja291dEFjdGl2ZSA/IDEuMTUgOiAwLjUyKSk7XG5cbiAgICBvc2MyLmNvbm5lY3QoZzIpO1xuICAgIGcyLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICBvc2MyLnN0YXJ0KG5vdyArIDAuMDYpO1xuICAgIG9zYzIuc3RvcChub3cgKyAoYmxhY2tvdXRBY3RpdmUgPyAxLjIgOiAwLjU1KSk7XG4gIH1cblxuICAvKipcbiAgICogU3VidGxlIHB1cmUgZ29sZGVuIHB1bHNlIG9uIHRoZSBleGFjdCAxLjAwMHMgbWV0cm9ub21lIHJlZmVyZW5jZSBiZWF0LlxuICAgKi9cbiAgcHVibGljIHBsYXlNZXRyb25vbWVCZWF0KGJsYWNrb3V0QWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAsIG5vdyk7IC8vIEE1IGNyaXNwIHJlZmVyZW5jZSBjaGltZVxuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3QgcGVhayA9IGJsYWNrb3V0QWN0aXZlID8gMC4xNiA6IDAuMDc1O1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShwZWFrLCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDA4LCBub3cgKyAwLjE5KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjIxKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW9NYW5hZ2VyID0gbmV3IEhvcm9sb2d5QXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBnZWFyTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhclNtYWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhvcm9sb2dpc3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2xvY2tDYXNlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBlbmR1bHVtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJ0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JtdWxhVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMxNjBlMDgnKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29ya3Nob3BfYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnZpZ25ldHRlID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDEyMGEwNSwgMC40Mikuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdlYXJMZWZ0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dlYXJfbGFyZ2UnKS5zZXRBbHBoYSgwLjc1KTtcbiAgICB0aGlzLmdlYXJSaWdodCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX2xhcmdlJykuc2V0QWxwaGEoMC42OCk7XG4gICAgdGhpcy5nZWFyU21hbGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2Vhcl9zbWFsbCcpLnNldEFscGhhKDAuODUpO1xuXG4gICAgdGhpcy5jbG9ja0Nhc2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2xvY2tfY2FzZScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucGVuZHVsdW1HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaG9yb2xvZ2lzdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdob3JvbG9naXN0Jykuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gV2FybSBkYXJrIGJyYXNzIHBsYXF1ZSBiZWhpbmQgdGl0bGUgZm9yIGVmZm9ydGxlc3MgcmVhZGFiaWxpdHlcbiAgICBjb25zdCBwbGFxdWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXF1ZS5zZXROYW1lKCdwbGFxdWUnKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChwbGFxdWUpO1xuXG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY4LCAnQ0xPQ0tXT1JLIEhBUk1PTlknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmJlM2E0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzJhMTYwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xOCwgJ1QgPSAyXHUwM0MwIFx1MjIxQShMIC8gZykgIFx1MDBCNyAgMS4wMHMgQ0hST05PTUVURVIgQ0FMSUJSQVRJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2U1Yjg2OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTQsICdSZXBhaXIgYW50aXF1ZSB0b3dlciBjbG9ja3MgYWNyb3NzIEVhcnRoICYgb2ZmLXdvcmxkIGNvbG9uaWVzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjJkZmMwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YXJ0QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhcnRCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDc0LCAnQkVHSU4gUkVQQUlSUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyMzEyMDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnRCdG5IaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCA3NCwgMjQwLCA1NCwgMHhmZmZmZmYsIDAuMDAxKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzO1xuICAgIHRoaXMuaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIwLCBpc1RvdWNoID8gJ1RhcCBhbnl3aGVyZSB0byBlbnRlciB0aGUgd29ya3Nob3AnIDogJ0NsaWNrIG9yIHByZXNzIFNQQUNFIHRvIGVudGVyIHRoZSB3b3Jrc2hvcCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4YmU5NCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aXRsZVRleHQsXG4gICAgICB0aGlzLmZvcm11bGFUZXh0LFxuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLnN0YXJ0QnRuQmcsXG4gICAgICB0aGlzLnN0YXJ0QnRuVGV4dCxcbiAgICAgIHRoaXMuc3RhcnRCdG5IaXQsXG4gICAgICB0aGlzLmhpbnRUZXh0LFxuICAgIF0pO1xuXG4gICAgdGhpcy5kcmF3U3RhcnRCdXR0b24oZmFsc2UpO1xuXG4gICAgdGhpcy5zdGFydEJ0bkhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB0aGlzLmRyYXdTdGFydEJ1dHRvbih0cnVlKSk7XG4gICAgdGhpcy5zdGFydEJ0bkhpdC5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKSk7XG4gICAgdGhpcy5zdGFydEJ0bkhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmxhdW5jaFdvcmtzaG9wKCkpO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSB0aXRsZSBzY3JlZW4gdG8gc3RhcnRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMubGF1bmNoV29ya3Nob3AoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmxhdW5jaFdvcmtzaG9wKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5sYXVuY2hXb3Jrc2hvcCgpKTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFydEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IGJ3ID0gMjQ2O1xuICAgIGNvbnN0IGJoID0gNTQ7XG4gICAgY29uc3QgYnggPSAtYncgLyAyO1xuICAgIGNvbnN0IGJ5ID0gNzQgLSBiaCAvIDI7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmZpbGxTdHlsZShob3ZlciA/IDB4ZmZkZjg1IDogMHhlOGI5NTQsIDEpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBidywgYmgsIDEwKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcubGluZVN0eWxlKDMsIGhvdmVyID8gMHhmZmY0YzQgOiAweDdhNGMxNCwgMSk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShiZ1NjYWxlKTtcbiAgICB0aGlzLnZpZ25ldHRlLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIERlY29yYXRpdmUgcm90YXRpbmcgZ2VhcnNcbiAgICBjb25zdCBnZWFyU2NhbGUgPSBNYXRoLm1pbih3LCBoKSAvIDcyMDtcbiAgICB0aGlzLmdlYXJMZWZ0LnNldFBvc2l0aW9uKGN4IC0gdyAqIDAuMjgsIGN5ICsgaCAqIDAuMDgpLnNldFNjYWxlKDAuNjUgKiBnZWFyU2NhbGUpO1xuICAgIHRoaXMuZ2VhclJpZ2h0LnNldFBvc2l0aW9uKGN4ICsgdyAqIDAuMzAsIGN5IC0gaCAqIDAuMDUpLnNldFNjYWxlKDAuNTggKiBnZWFyU2NhbGUpO1xuICAgIHRoaXMuZ2VhclNtYWxsLnNldFBvc2l0aW9uKGN4ICsgdyAqIDAuMTksIGN5ICsgaCAqIDAuMjApLnNldFNjYWxlKDAuNjUgKiBnZWFyU2NhbGUpO1xuXG4gICAgLy8gQ2xvY2sgY2FzZSBzbGlnaHRseSByaWdodCBvZiBjZW50ZXIgb24gdGl0bGUsIGhvcm9sb2dpc3Qgb24gbGVmdFxuICAgIGNvbnN0IGNhc2VTY2FsZSA9IE1hdGgubWluKChoICogMC43OCkgLyA1MTIsICh3ICogMC4zNikgLyA1MTIpO1xuICAgIHRoaXMuY2xvY2tDYXNlLnNldFBvc2l0aW9uKGN4ICsgdyAqIDAuMjQsIGN5ICsgaCAqIDAuMDQpLnNldFNjYWxlKGNhc2VTY2FsZSk7XG5cbiAgICBjb25zdCBoZXJvU2NhbGUgPSBNYXRoLm1pbigoaCAqIDAuNjYpIC8gNTEyLCAodyAqIDAuMjQpIC8gMjU2KTtcbiAgICB0aGlzLmhvcm9sb2dpc3Quc2V0UG9zaXRpb24oY3ggLSB3ICogMC4zMiwgY3kgKyBoICogMC40NCkuc2V0U2NhbGUoaGVyb1NjYWxlKTtcblxuICAgIC8vIFRpdGxlIHBsYXF1ZSBjZW50ZXJlZCBzbGlnaHRseSBsZWZ0LW9mLWNlbnRlciBvciBkZWFkIGNlbnRlclxuICAgIGNvbnN0IHBsYXF1ZVNjYWxlID0gY29tcGFjdCA/IE1hdGgubWluKDAuNzYsICh3IC0gNDApIC8gNTgwKSA6IE1hdGgubWluKDEuMCwgKHcgLSA4MCkgLyA2NDApO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShwbGFxdWVTY2FsZSk7XG5cbiAgICBjb25zdCBwbGFxdWUgPSB0aGlzLnRpdGxlQ29udGFpbmVyLmdldEJ5TmFtZSgncGxhcXVlJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbDtcbiAgICBpZiAocGxhcXVlKSB7XG4gICAgICBwbGFxdWUuY2xlYXIoKTtcbiAgICAgIHBsYXF1ZS5maWxsU3R5bGUoMHgxYzExMDksIDAuODYpO1xuICAgICAgcGxhcXVlLmZpbGxSb3VuZGVkUmVjdCgtMzEwLCAtMTE4LCA2MjAsIDI2NiwgMTYpO1xuICAgICAgcGxhcXVlLmxpbmVTdHlsZSgzLCAweGM4OTYzZSwgMC45Mik7XG4gICAgICBwbGFxdWUuc3Ryb2tlUm91bmRlZFJlY3QoLTMxMCwgLTExOCwgNjIwLCAyNjYsIDE2KTtcbiAgICAgIHBsYXF1ZS5saW5lU3R5bGUoMSwgMHhmN2RhOGUsIDAuNDUpO1xuICAgICAgcGxhcXVlLnN0cm9rZVJvdW5kZWRSZWN0KC0zMDIsIC0xMTAsIDYwNCwgMjUwLCAxMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIHRoaXMuZ2VhckxlZnQucm90YXRpb24gKz0gZHQgKiAwLjM1O1xuICAgIHRoaXMuZ2VhclJpZ2h0LnJvdGF0aW9uIC09IGR0ICogMC40MjtcbiAgICB0aGlzLmdlYXJTbWFsbC5yb3RhdGlvbiArPSBkdCAqIDAuODg7XG5cbiAgICAvLyBHZW50bGUgbGl2ZSBzd2luZ2luZyBwZW5kdWx1bSBpbnNpZGUgdGhlIGJhY2tncm91bmQgY2xvY2sgY2FzZVxuICAgIHRoaXMucGVuZHVsdW1HZnguY2xlYXIoKTtcbiAgICBjb25zdCBjYXNlWCA9IHRoaXMuY2xvY2tDYXNlLng7XG4gICAgY29uc3QgY2FzZVkgPSB0aGlzLmNsb2NrQ2FzZS55O1xuICAgIGNvbnN0IHMgPSB0aGlzLmNsb2NrQ2FzZS5zY2FsZVk7XG4gICAgY29uc3QgcGl2b3RZID0gY2FzZVkgLSAzOCAqIHM7XG4gICAgY29uc3Qgcm9kTGVuID0gMTQ4ICogcztcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIE1hdGguUEkgKiAyKSAqIDAuMjQ7XG4gICAgY29uc3QgYm9iWCA9IGNhc2VYICsgTWF0aC5zaW4oYW5nbGUpICogcm9kTGVuO1xuICAgIGNvbnN0IGJvYlkgPSBwaXZvdFkgKyBNYXRoLmNvcyhhbmdsZSkgKiByb2RMZW47XG5cbiAgICAvLyBTdWJ0bGUgZ29sZGVuIG1ldHJvbm9tZSBiZWFtXG4gICAgY29uc3QgYmVhdFB1bHNlID0gTWF0aC5wb3coTWF0aC5tYXgoMCwgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogTWF0aC5QSSAqIDIpKSwgNik7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5maWxsU3R5bGUoMHhmZmRlN2EsIDAuMDggKyBiZWF0UHVsc2UgKiAwLjIyKTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmZpbGxSZWN0KGNhc2VYIC0gNCAqIHMsIHBpdm90WSwgOCAqIHMsIDE4NSAqIHMpO1xuXG4gICAgLy8gQnJhc3Mgcm9kICYgYm9iXG4gICAgdGhpcy5wZW5kdWx1bUdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgNCAqIHMpLCAweGU2YmU2OCwgMSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5saW5lQmV0d2VlbihjYXNlWCwgcGl2b3RZLCBib2JYLCBib2JZKTtcbiAgICB0aGlzLnBlbmR1bHVtR2Z4LmZpbGxTdHlsZSgweGY1Y2I2YywgMSk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5maWxsQ2lyY2xlKGJvYlgsIGJvYlksIDE2ICogcyk7XG4gICAgdGhpcy5wZW5kdWx1bUdmeC5saW5lU3R5bGUoMiwgMHg1YzM2MTAsIDEpO1xuICAgIHRoaXMucGVuZHVsdW1HZnguc3Ryb2tlQ2lyY2xlKGJvYlgsIGJvYlksIDE2ICogcyk7XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaFdvcmtzaG9wKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNjUpO1xuXG4gICAgY29uc3Qgc2F2ZSA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZCkgPz8gREVGQVVMVF9TQVZFO1xuICAgIGNvbnN0IHN0YXJ0SWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oNSwgKHNhdmUudW5sb2NrZWRMZXZlbCB8fCAxKSAtIDEpKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDbG9ja1NjZW5lJywgeyBsZXZlbEluZGV4OiBzdGFydElkeCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gKHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkKSA/PyBERUZBVUxUX1NBVkU7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSBzYXZlLnRvdGFsU2NvcmU7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGFydExldmVsID0gKGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5zdGFydGluZykge1xuICAgICAgICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0Nsb2NrU2NlbmUnLCB7IGxldmVsSW5kZXg6IGlkeCB9KTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBCT0JfT1BUSU9OUyxcbiAgTEVWRUxTLFxuICBUQVJHRVRfUEVSSU9EX1NFQyxcbiAgY29tcHV0ZVBlcmlvZCxcbiAgY29tcHV0ZVRhcmdldExlbmd0aCxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgTGV2ZWxDb25maWcsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUmlwcGxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgbGluZVdpZHRoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFyayB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ2xvY2tTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIERhdGEgJiBzdGF0ZVxuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxDb25maWc7XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSByb2RMZW5ndGggPSAwLjI1O1xuICBwcml2YXRlIGJvYklkID0gMTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwZW5kdWx1bVBoYXNlID0gMDtcbiAgcHJpdmF0ZSBsYXN0SGFsZkN5Y2xlSWR4ID0gMDtcbiAgcHJpdmF0ZSBsYXN0TWV0cm9ub21lQmVhdCA9IDA7XG5cbiAgLy8gQ2FsaWJyYXRpb24gJiBsb2NrdXBcbiAgcHJpdmF0ZSBjYWxpYnJhdGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJlYXRzTG9ja2VkID0gMDtcbiAgcHJpdmF0ZSBnZWFyTG9ja2VkVXAgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnZWFyTG9ja3VwVGltZXIgPSAwO1xuICBwcml2YXRlIGxvY2t1cENvdW50VGhpc0xldmVsID0gMDtcbiAgcHJpdmF0ZSBsZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kYWxPcGVuOiAnbm9uZScgfCAnY29tcGxldGUnIHwgJ2NvbG9uaWVzJyA9ICdub25lJztcblxuICAvLyBCbGFja291dCBzdGF0ZVxuICBwcml2YXRlIGJsYWNrb3V0VGltZXIgPSAwO1xuICBwcml2YXRlIGJsYWNrb3V0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgYmxhY2tvdXRBbHBoYSA9IDA7XG5cbiAgLy8gTWFnbmV0aWMgd3JlbmNoIHZpc3VhbCBhcmNcbiAgcHJpdmF0ZSB3cmVuY2hBcmNUaW1lciA9IDA7XG4gIHByaXZhdGUgbWFzc0hpbnRTaG93biA9IGZhbHNlO1xuXG4gIC8vIExheW91dCBhbmNob3JzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGNhc2VYID0gNjQwO1xuICBwcml2YXRlIGNhc2VZID0gMzYwO1xuICBwcml2YXRlIGNhc2VTY2FsZSA9IDE7XG4gIHByaXZhdGUgcGl2b3RYID0gNjQwO1xuICBwcml2YXRlIHBpdm90WSA9IDMwMDtcbiAgcHJpdmF0ZSBtYXhWaXNSb2RQeCA9IDIyMDtcbiAgcHJpdmF0ZSBtaW5WaXNSb2RQeCA9IDYwO1xuXG4gIC8vIFNsaWRlciBib3VuZHMgaW4gc2NyZWVuIGNvb3Jkc1xuICBwcml2YXRlIHNsaWRlclggPSA5NjA7XG4gIHByaXZhdGUgc2xpZGVyVG9wWSA9IDIwMDtcbiAgcHJpdmF0ZSBzbGlkZXJCb3R0b21ZID0gNDIwO1xuICBwcml2YXRlIGRyYWdnaW5nU2xpZGVyID0gZmFsc2U7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2t5R2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZ2VhckJnTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyQmdSaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyRXNjYXBlbWVudCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjbG9ja0Nhc2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2xvY2tIYW5kc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBlbmR1bHVtUm9kR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJvYlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaG9yb2xvZ2lzdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBibGFja291dE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJsYWNrb3V0RWNob0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBUb3AgSFVEXG4gIHByaXZhdGUgdG9wSHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YWdlVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVIdWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbm90ZUJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBibGFja291dEJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxvY2t1cEJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRvcC1yaWdodCBidXR0b25zXG4gIHByaXZhdGUgY29sb25pZXNCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlc2V0QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBSaWdodCBDb250cm9sIENvbnNvbGVcbiAgcHJpdmF0ZSBjb25zb2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyYXZpdHlSZWFkb3V0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGVyaW9kUmVhZG91dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZvcm11bGFSZWFkb3V0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3luY1N0YXR1c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsZW5ndGhSZWFkb3V0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYm9iTWFzc0xhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2xpZGVyVHJhY2tIaXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNsaWRlck1pbnVzQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzbGlkZXJQbHVzQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBib2JCdXR0b25zOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyW10gPSBbXTtcbiAgcHJpdmF0ZSBib2JCdG5CZ3M6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdID0gW107XG4gIHByaXZhdGUgZW5nYWdlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbmdhZ2VCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbmdhZ2VCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN5bmNNZXRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWFsc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBPdmVybGF5c1xuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBQYXJ0aWNsZXMgJiByaXBwbGVzXG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrW10gPSBbXTtcblxuICAvLyBJbnB1dCBrZXlzXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleVc/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVM/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNoaWZ0PzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICAvLyBDbGVhbnVwIHJlZnNcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ2xvY2tTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBsZXZlbEluZGV4PzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhID0gKHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkKSA/PyBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICBjb25zdCByZXFJZHggPSB0eXBlb2YgZGF0YT8ubGV2ZWxJbmRleCA9PT0gJ251bWJlcicgPyBkYXRhLmxldmVsSW5kZXggOiAwO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCByZXFJZHgpKTtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG5cbiAgICB0aGlzLnJvZExlbmd0aCA9IHRoaXMubGV2ZWwuaW5pdGlhbExlbmd0aDtcbiAgICB0aGlzLmJvYklkID0gdGhpcy5sZXZlbC5pbml0aWFsQm9iSWQ7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnBlbmR1bHVtUGhhc2UgPSAwO1xuICAgIHRoaXMubGFzdEhhbGZDeWNsZUlkeCA9IDA7XG4gICAgdGhpcy5sYXN0TWV0cm9ub21lQmVhdCA9IDA7XG5cbiAgICB0aGlzLmNhbGlicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5iZWF0c0xvY2tlZCA9IDA7XG4gICAgdGhpcy5nZWFyTG9ja2VkVXAgPSBmYWxzZTtcbiAgICB0aGlzLmdlYXJMb2NrdXBUaW1lciA9IDA7XG4gICAgdGhpcy5sb2NrdXBDb3VudFRoaXNMZXZlbCA9IDA7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlID0gZmFsc2U7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSAnbm9uZSc7XG5cbiAgICB0aGlzLmJsYWNrb3V0VGltZXIgPSB0aGlzLmxldmVsLmhhc0JsYWNrb3V0ID8gNC41IDogMDtcbiAgICB0aGlzLmJsYWNrb3V0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ibGFja291dEFscGhhID0gMDtcbiAgICB0aGlzLndyZW5jaEFyY1RpbWVyID0gMDtcbiAgICB0aGlzLm1hc3NIaW50U2hvd24gPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdnaW5nU2xpZGVyID0gZmFsc2U7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMDtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuYm9iQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuYm9iQnRuQmdzID0gW107XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzE2MGUwOCcpO1xuICAgIGF1ZGlvTWFuYWdlci5zZXRCbGFja291dERhbXBlbmluZyhmYWxzZSk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICYgYXRtb3NwaGVyZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29ya3Nob3BfYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNreUdsb3cgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIHRoaXMubGV2ZWwud2luZG93VGludCwgMC4xKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIDIuIE1lY2hhbmljYWwgZ2VhcnMgYmVoaW5kIHRoZSBjbG9ja1xuICAgIHRoaXMuZ2VhckJnTGVmdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX2xhcmdlJykuc2V0QWxwaGEoMC44Mik7XG4gICAgdGhpcy5nZWFyQmdSaWdodCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX2xhcmdlJykuc2V0QWxwaGEoMC43NSk7XG4gICAgdGhpcy5nZWFyRXNjYXBlbWVudCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnZWFyX3NtYWxsJykuc2V0QWxwaGEoMC45Mik7XG5cbiAgICAvLyAzLiBDbG9jayBDYXNlICsgTWV0cm9ub21lIEJlYW0gKyBMaXZlIFBlbmR1bHVtXG4gICAgdGhpcy5jbG9ja0Nhc2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2xvY2tfY2FzZScpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY2xvY2tIYW5kc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBlbmR1bHVtUm9kR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvYlNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAncGVuZHVsdW1fYm9icycsIEJPQl9PUFRJT05TW3RoaXMuYm9iSWRdLmZyYW1lSW5kZXgpLnNldE9yaWdpbigwLjUsIDAuNTEpO1xuICAgIHRoaXMuc2VhbHNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gNC4gTWFzdGVyIEhvcm9sb2dpc3Qgc3RhbmRpbmcgdG8gdGhlIGxlZnQgb2YgdGhlIG1lY2hhbmlzbVxuICAgIHRoaXMuaG9yb2xvZ2lzdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdob3JvbG9naXN0Jykuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICAvLyA1LiBGWCBsYXllciAoY2hpbWUgcmlwcGxlcywgbWFnbmV0aWMgd3JlbmNoIGFyYywgc3BhcmtzKVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gNi4gU3VkZGVuIEJsYWNrb3V0IGRhcmtuZXNzIG92ZXJsYXkgKGNvdmVycyB0aGUgY2xvY2sgJiB3b3Jrc2hvcCwgbGVhdmVzIGFjb3VzdGljIGVjaG9lcyAmIGNvbnRyb2xzIHZpc2libGUpXG4gICAgdGhpcy5ibGFja291dE92ZXJsYXkgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MDcwNDAzLCAwKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJsYWNrb3V0RWNob0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyA3LiBUb3AgSFVEICYgQ29udHJvbCBDb25zb2xlXG4gICAgdGhpcy5jcmVhdGVIdWRBbmRDb25zb2xlKCk7XG5cbiAgICAvLyA4LiBNb2RhbCBjb250YWluZXIgKG9uIHRvcCBvZiBldmVyeXRoaW5nKVxuICAgIHRoaXMubW9kYWxDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gOS4gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIDEwLiBMYXlvdXQgJiByZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyAxMS4gQXV0b3NhdmUgcmVnaXN0cmF0aW9uXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnNldEJsYWNrb3V0RGFtcGVuaW5nKGZhbHNlKTtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWRBbmRDb25zb2xlKCk6IHZvaWQge1xuICAgIHRoaXMudG9wSHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5jb25zb2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5zeW5jTWV0ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuc3RhZ2VUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmUzYTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLnNjb3JlSHVkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNlNWMxN2InLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLm5vdGVCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMubGV2ZWwuaG9yb2xvZ2lzdE5vdGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyZTBiZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFmMTMwYWNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMudG9hc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNTk2JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzJhMTkwY2U2JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5ibGFja291dEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQkxBQ0tPVVQgXHUyMDE0IFRVTkUgQlkgRUNITyBQSVRDSCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDI3ZCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxYTBjMDZlNicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNilcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMubG9ja3VwQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdHRUFSIExPQ0tVUCEgVElNSU5HIERSSUZURUQgXHUyMDE0IFJFVFJZSU5HJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZjk2ODUnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjM2EwZTBhZTgnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDE0LCB5OiA3IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzcpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgc21hbGwgYnJhc3MgYnV0dG9uc1xuICAgIHRoaXMuY29sb25pZXNCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdDT0xPTklFUycsIDEwMiwgMzYsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLm9wZW5Db2xvbmllc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnU09VTkQ6IE9GRicgOiAnU09VTkQ6IE9OJywgMTA4LCAzNiwgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpb01hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdTT1VORDogT0ZGJyA6ICdTT1VORDogT04nKTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVCdG5MYWJlbCA9IHRoaXMubXV0ZUJ0bi5nZXRCeU5hbWUoJ2xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICB0aGlzLnJlc2V0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignUkVTRVQnLCA3NiwgMzYsICgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNik7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggfSk7XG4gICAgfSk7XG5cbiAgICAvLyBSaWdodCBDb25zb2xlIFRleHRzXG4gICAgdGhpcy5ncmF2aXR5UmVhZG91dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBgR1JBVklUWSAgZyA9ICR7dGhpcy5sZXZlbC5ncmF2aXR5LnRvRml4ZWQoMil9IG0vc1x1MDBCMmAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZThjNDdhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMClcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLnBlcmlvZFJlYWRvdXQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1QgPSAxLjAwMCBzJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU1OTYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuc3luY1N0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RBUkdFVDogMS4wMDAgcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlNWMxN2InLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuZm9ybXVsYVJlYWRvdXQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1QgPSAyXHUwM0MwIFx1MjIxQShMIC8gZyknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2JmYTE2YycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5sZW5ndGhSZWFkb3V0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdST0QgTEVOR1RIIEwgPSAwLjI1MCBtJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmN2RlOWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIHRoaXMuYm9iTWFzc0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCT0IgTUFTUyBcdTAwQjcgTUFHTkVUSUMgV1JFTkNIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNjOWE2NmInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIC8vIEludGVyYWN0aXZlIHNsaWRlciBoaXQgem9uZVxuICAgIHRoaXMuc2xpZGVyVHJhY2tIaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA3NiwgMjAwLCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5zbGlkZXJUcmFja0hpdC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiAhPT0gJ25vbmUnIHx8IHRoaXMuZ2VhckxvY2tlZFVwKSByZXR1cm47XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrKCk7XG4gICAgICB0aGlzLmRyYWdnaW5nU2xpZGVyID0gdHJ1ZTtcbiAgICAgIHRoaXMudXBkYXRlTGVuZ3RoRnJvbVBvaW50ZXJZKHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlck1pbnVzQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignXHUyMjEyJywgNDQsIDM4LCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gIT09ICdub25lJyB8fCB0aGlzLmdlYXJMb2NrZWRVcCkgcmV0dXJuO1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgdGhpcy5udWRnZVJvZExlbmd0aCgtMC4wMDQpO1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNsaWRlclBsdXNCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCcrJywgNDQsIDM4LCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gIT09ICdub25lJyB8fCB0aGlzLmdlYXJMb2NrZWRVcCkgcmV0dXJuO1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgdGhpcy5udWRnZVJvZExlbmd0aCgwLjAwNCk7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICB9KTtcblxuICAgIC8vIDMgQm9iIE1hc3MgYnV0dG9ucyAoTWFnbmV0aWMgV3JlbmNoKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQk9CX09QVElPTlMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IG9wdCA9IEJPQl9PUFRJT05TW2ldO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI0KTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7b3B0LnNob3J0TGFiZWx9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmYmUzYTQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgNzIsIDQwLCAweGZmZmZmZiwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiAhPT0gJ25vbmUnIHx8IHRoaXMuZ2VhckxvY2tlZFVwKSByZXR1cm47XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RCb2Iob3B0LmlkKTtcbiAgICAgIH0pO1xuICAgICAgY29udGFpbmVyLmFkZChbYmcsIGxhYmVsLCBoaXRdKTtcbiAgICAgIHRoaXMuYm9iQnV0dG9ucy5wdXNoKGNvbnRhaW5lcik7XG4gICAgICB0aGlzLmJvYkJ0bkJncy5wdXNoKGJnKTtcbiAgICB9XG5cbiAgICAvLyBFbmdhZ2UgQ2FsaWJyYXRpb24gTG9jayBidXR0b25cbiAgICB0aGlzLmVuZ2FnZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy5lbmdhZ2VCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5lbmdhZ2VCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRU5HQUdFIExPQ0snLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjMxMjA2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgZW5nYWdlSGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDIyMCwgNDgsIDB4ZmZmZmZmLCAwLjAwMSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGVuZ2FnZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gIT09ICdub25lJykgcmV0dXJuO1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgdGhpcy5lbmdhZ2VDYWxpYnJhdGlvbigpO1xuICAgIH0pO1xuICAgIHRoaXMuZW5nYWdlQnRuLmFkZChbdGhpcy5lbmdhZ2VCdG5CZywgdGhpcy5lbmdhZ2VCdG5MYWJlbCwgZW5nYWdlSGl0XSk7XG5cbiAgICB0aGlzLnJlZnJlc2hCb2JCdXR0b25zKCk7XG4gICAgdGhpcy5yZWZyZXNoU3RhZ2VIZWFkZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBpbGxCdXR0b24oXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBnLmZpbGxTdHlsZShob3ZlciA/IDB4NGIyZjE2IDogMHgyYjE5MGMsIDAuOTQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgaG92ZXIgPyAweGY2Y2Y3NiA6IDB4YjU4NDM4LCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG4gICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjhlMGE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdsYWJlbCcpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIE1hdGgubWF4KHcsIDQ0KSwgTWF0aC5tYXgoaCwgNDQpLCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3KHRydWUpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIGMuYWRkKFtnLCBsYmwsIGhpdF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB0aGlzLmtleVcgPSB0aGlzLmlucHV0LmtleWJvYXJkPy5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgIHRoaXMua2V5UyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyk7XG4gICAgdGhpcy5rZXlTaGlmdCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQpO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tT05FJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxPcGVuID09PSAnbm9uZScgJiYgIXRoaXMuZ2VhckxvY2tlZFVwKSB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RCb2IoMCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVFdPJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxPcGVuID09PSAnbm9uZScgJiYgIXRoaXMuZ2VhckxvY2tlZFVwKSB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RCb2IoMSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdub25lJyAmJiAhdGhpcy5nZWFyTG9ja2VkVXApIHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgICB0aGlzLnNlbGVjdEJvYigyKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiA9PT0gJ25vbmUnKSB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2soKTtcbiAgICAgICAgdGhpcy5lbmdhZ2VDYWxpYnJhdGlvbigpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubW9kYWxPcGVuID09PSAnbm9uZScpIHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnVubG9jaygpO1xuICAgICAgICB0aGlzLmVuZ2FnZUNhbGlicmF0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiA9PT0gJ25vbmUnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpb01hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy5tdXRlQnRuTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdTT1VORDogT0ZGJyA6ICdTT1VORDogT04nKTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1NsaWRlciAmJiBwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLnVwZGF0ZUxlbmd0aEZyb21Qb2ludGVyWShwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmdTbGlkZXIgPSBmYWxzZTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHc7XG4gICAgdGhpcy52aWV3SCA9IGg7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDg2MDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5za3lHbG93LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLmJsYWNrb3V0T3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBUb3AgSFVEIGJhclxuICAgIGNvbnN0IHRvcEJhckggPSBjb21wYWN0ID8gNDQgOiA1MjtcbiAgICB0aGlzLnRvcEh1ZEdmeC5jbGVhcigpO1xuICAgIHRoaXMudG9wSHVkR2Z4LmZpbGxTdHlsZSgweDFiMTAwOCwgMC44Nik7XG4gICAgdGhpcy50b3BIdWRHZnguZmlsbFJlY3QoMCwgMCwgdywgdG9wQmFySCk7XG4gICAgdGhpcy50b3BIdWRHZngubGluZVN0eWxlKDIsIDB4Yjg4NjM2LCAwLjg1KTtcbiAgICB0aGlzLnRvcEh1ZEdmeC5saW5lQmV0d2VlbigwLCB0b3BCYXJILCB3LCB0b3BCYXJIKTtcblxuICAgIC8vIExlYXZlIHRvcC1sZWZ0IGJyZWF0aGluZyByb29tIG9uIHBob25lcyAoaG9zdCBtZW51KVxuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDUyIDogMTg7XG4gICAgdGhpcy5zdGFnZVRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMjBweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFNhZmUsIGNvbXBhY3QgPyAxMiA6IDEzKTtcblxuICAgIC8vIFRvcC1yaWdodCBidXR0b25zXG4gICAgY29uc3QgYnRuWSA9IHRvcEJhckggLyAyO1xuICAgIHRoaXMucmVzZXRCdG4uc2V0UG9zaXRpb24odyAtIHBhZCAtIDM4LCBidG5ZKS5zZXRTY2FsZShjb21wYWN0ID8gMC44OCA6IDEpO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gcGFkIC0gKGNvbXBhY3QgPyAxMjQgOiAxMzYpLCBidG5ZKS5zZXRTY2FsZShjb21wYWN0ID8gMC44OCA6IDEpO1xuICAgIHRoaXMuY29sb25pZXNCdG4uc2V0UG9zaXRpb24odyAtIHBhZCAtIChjb21wYWN0ID8gMjIyIDogMjQ4KSwgYnRuWSkuc2V0U2NhbGUoY29tcGFjdCA/IDAuODggOiAxKTtcblxuICAgIHRoaXMuc2NvcmVIdWRUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih3IC0gcGFkIC0gKGNvbXBhY3QgPyAyOTUgOiAzMzApLCBidG5ZKVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgLy8gUmlnaHQgY29uc29sZSBkaW1lbnNpb25zXG4gICAgY29uc3QgY29uc29sZVcgPSBjb21wYWN0ID8gTWF0aC5taW4oMjUwLCBNYXRoLmZsb29yKHcgKiAwLjM0KSkgOiBNYXRoLm1pbigzMDAsIE1hdGguZmxvb3IodyAqIDAuMjgpKTtcbiAgICBjb25zdCBjb25zb2xlWCA9IHcgLSBwYWQgLSBjb25zb2xlVztcbiAgICBjb25zdCBjb25zb2xlVG9wID0gdG9wQmFySCArIChjb21wYWN0ID8gOCA6IDE0KTtcbiAgICBjb25zdCBjb25zb2xlSCA9IGggLSBjb25zb2xlVG9wIC0gKGNvbXBhY3QgPyA4IDogMTQpO1xuICAgIGNvbnN0IGNvbnNvbGVDeCA9IGNvbnNvbGVYICsgY29uc29sZVcgLyAyO1xuXG4gICAgLy8gRHJhdyBjb25zb2xlIGJyYXNzIHBsYXRlXG4gICAgdGhpcy5jb25zb2xlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jb25zb2xlR2Z4LmZpbGxTdHlsZSgweDFiMTEwOSwgMC45KTtcbiAgICB0aGlzLmNvbnNvbGVHZnguZmlsbFJvdW5kZWRSZWN0KGNvbnNvbGVYLCBjb25zb2xlVG9wLCBjb25zb2xlVywgY29uc29sZUgsIDEyKTtcbiAgICB0aGlzLmNvbnNvbGVHZngubGluZVN0eWxlKDIuNSwgMHhjODk2M2UsIDAuOTUpO1xuICAgIHRoaXMuY29uc29sZUdmeC5zdHJva2VSb3VuZGVkUmVjdChjb25zb2xlWCwgY29uc29sZVRvcCwgY29uc29sZVcsIGNvbnNvbGVILCAxMik7XG5cbiAgICAvLyBMZWZ0IC8gQ2VudGVyIHBsYXlmaWVsZCBhcmVhIChldmVyeXRoaW5nIGxlZnQgb2YgY29uc29sZVgpXG4gICAgY29uc3Qgc3RhZ2VBcmVhVyA9IGNvbnNvbGVYIC0gcGFkO1xuICAgIGNvbnN0IHN0YWdlVG9wID0gdG9wQmFySCArIDg7XG4gICAgY29uc3Qgc3RhZ2VIID0gaCAtIHN0YWdlVG9wIC0gODtcbiAgICBjb25zdCBzdGFnZUN5ID0gc3RhZ2VUb3AgKyBzdGFnZUggKiAwLjUyO1xuXG4gICAgLy8gQ2xvY2sgY2FzZSBjZW50ZXJlZCBpbiB0aGUgcmlnaHQgfjYyJSBvZiB0aGUgc3RhZ2UgYXJlYSwgaG9yb2xvZ2lzdCBpbiBsZWZ0IH4zNCVcbiAgICB0aGlzLmNhc2VYID0gc3RhZ2VBcmVhVyAqIChjb21wYWN0ID8gMC41OCA6IDAuNTYpO1xuICAgIHRoaXMuY2FzZVkgPSBzdGFnZUN5ICsgKGNvbXBhY3QgPyA0IDogNik7XG4gICAgdGhpcy5jYXNlU2NhbGUgPSBNYXRoLm1pbigoc3RhZ2VIICogMC45MikgLyA1MTIsIChzdGFnZUFyZWFXICogMC41OCkgLyAzNDApO1xuICAgIHRoaXMuY2xvY2tDYXNlLnNldFBvc2l0aW9uKHRoaXMuY2FzZVgsIHRoaXMuY2FzZVkpLnNldFNjYWxlKHRoaXMuY2FzZVNjYWxlKTtcblxuICAgIC8vIFBpdm90IGluc2lkZSBjbG9jayBjYXNlIGFyY2hcbiAgICB0aGlzLnBpdm90WCA9IHRoaXMuY2FzZVg7XG4gICAgdGhpcy5waXZvdFkgPSB0aGlzLmNhc2VZIC0gNDAgKiB0aGlzLmNhc2VTY2FsZTtcbiAgICB0aGlzLm1pblZpc1JvZFB4ID0gNDYgKiB0aGlzLmNhc2VTY2FsZTtcbiAgICB0aGlzLm1heFZpc1JvZFB4ID0gMTQ4ICogdGhpcy5jYXNlU2NhbGU7XG5cbiAgICAvLyBHZWFycyBmbGFua2luZyBiZWhpbmQgY2xvY2sgY2FzZVxuICAgIGNvbnN0IGdTY2FsZSA9IHRoaXMuY2FzZVNjYWxlICogMC41NTtcbiAgICB0aGlzLmdlYXJCZ0xlZnQuc2V0UG9zaXRpb24odGhpcy5jYXNlWCAtIDEzNSAqIHRoaXMuY2FzZVNjYWxlLCB0aGlzLmNhc2VZIC0gOTUgKiB0aGlzLmNhc2VTY2FsZSkuc2V0U2NhbGUoZ1NjYWxlKTtcbiAgICB0aGlzLmdlYXJCZ1JpZ2h0LnNldFBvc2l0aW9uKHRoaXMuY2FzZVggKyAxMzAgKiB0aGlzLmNhc2VTY2FsZSwgdGhpcy5jYXNlWSAtIDQwICogdGhpcy5jYXNlU2NhbGUpLnNldFNjYWxlKGdTY2FsZSAqIDAuOSk7XG4gICAgdGhpcy5nZWFyRXNjYXBlbWVudC5zZXRQb3NpdGlvbih0aGlzLmNhc2VYICsgMTEwICogdGhpcy5jYXNlU2NhbGUsIHRoaXMuY2FzZVkgKyAxMTUgKiB0aGlzLmNhc2VTY2FsZSkuc2V0U2NhbGUoZ1NjYWxlICogMC45NSk7XG5cbiAgICAvLyBNYXN0ZXIgaG9yb2xvZ2lzdCBzdGFuZGluZyB0byB0aGUgbGVmdCBvZiB0aGUgY2xvY2sgY2FzZVxuICAgIGNvbnN0IGhlcm9TY2FsZSA9IE1hdGgubWluKChzdGFnZUggKiAwLjcyKSAvIDUxMiwgKHN0YWdlQXJlYVcgKiAwLjMwKSAvIDI1Nik7XG4gICAgdGhpcy5ob3JvbG9naXN0XG4gICAgICAuc2V0UG9zaXRpb24oTWF0aC5tYXgoNTgsIHRoaXMuY2FzZVggLSAyMTAgKiB0aGlzLmNhc2VTY2FsZSksIHRoaXMuY2FzZVkgKyAyMzAgKiB0aGlzLmNhc2VTY2FsZSlcbiAgICAgIC5zZXRTY2FsZShoZXJvU2NhbGUpO1xuXG4gICAgLy8gQmFubmVyc1xuICAgIHRoaXMubm90ZUJhbm5lclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoc3RhZ2VBcmVhVyAtIDI0KVxuICAgICAgLnNldFBvc2l0aW9uKHN0YWdlQXJlYVcgLyAyLCBoIC0gKGNvbXBhY3QgPyAxOCA6IDIyKSk7XG5cbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRQb3NpdGlvbih0aGlzLmNhc2VYLCB0b3BCYXJIICsgKGNvbXBhY3QgPyAyNiA6IDM0KSk7XG4gICAgdGhpcy5ibGFja291dEJhbm5lci5zZXRQb3NpdGlvbih0aGlzLmNhc2VYLCB0b3BCYXJIICsgKGNvbXBhY3QgPyAyNiA6IDM0KSk7XG4gICAgdGhpcy5sb2NrdXBCYW5uZXIuc2V0UG9zaXRpb24odGhpcy5jYXNlWCwgdGhpcy5jYXNlWSAtIDEyKTtcblxuICAgIC8vIExheW91dCBlbGVtZW50cyBpbnNpZGUgcmlnaHQgY29uc29sZSB2ZXJ0aWNhbGx5XG4gICAgY29uc3QgeTAgPSBjb25zb2xlVG9wICsgKGNvbXBhY3QgPyA4IDogMTQpO1xuICAgIHRoaXMuZ3Jhdml0eVJlYWRvdXQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jykuc2V0UG9zaXRpb24oY29uc29sZUN4LCB5MCk7XG4gICAgdGhpcy5wZXJpb2RSZWFkb3V0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjBweCcgOiAnMjZweCcpLnNldFBvc2l0aW9uKGNvbnNvbGVDeCwgeTAgKyAoY29tcGFjdCA/IDE4IDogMjQpKTtcbiAgICB0aGlzLnN5bmNTdGF0dXNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpLnNldFBvc2l0aW9uKGNvbnNvbGVDeCwgeTAgKyAoY29tcGFjdCA/IDQyIDogNTYpKTtcbiAgICB0aGlzLmZvcm11bGFSZWFkb3V0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpLnNldFBvc2l0aW9uKGNvbnNvbGVDeCwgeTAgKyAoY29tcGFjdCA/IDc0IDogOTYpKTtcblxuICAgIC8vIFJvZCBMZW5ndGggU2xpZGVyIHNlY3Rpb25cbiAgICBjb25zdCBzbGlkZXJTZWN0aW9uVG9wID0geTAgKyAoY29tcGFjdCA/IDk0IDogMTIyKTtcbiAgICB0aGlzLmxlbmd0aFJlYWRvdXQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jykuc2V0UG9zaXRpb24oY29uc29sZUN4LCBzbGlkZXJTZWN0aW9uVG9wKTtcblxuICAgIHRoaXMuc2xpZGVyWCA9IGNvbnNvbGVDeDtcbiAgICB0aGlzLnNsaWRlclRvcFkgPSBzbGlkZXJTZWN0aW9uVG9wICsgKGNvbXBhY3QgPyAyNCA6IDMwKTtcbiAgICBjb25zdCBib2JTZWN0aW9uSCA9IGNvbXBhY3QgPyAxMTYgOiAxNDQ7XG4gICAgdGhpcy5zbGlkZXJCb3R0b21ZID0gTWF0aC5tYXgodGhpcy5zbGlkZXJUb3BZICsgNDYsIGNvbnNvbGVUb3AgKyBjb25zb2xlSCAtIGJvYlNlY3Rpb25IIC0gMTIpO1xuICAgIGNvbnN0IHNsaWRlckggPSB0aGlzLnNsaWRlckJvdHRvbVkgLSB0aGlzLnNsaWRlclRvcFk7XG4gICAgdGhpcy5zbGlkZXJUcmFja0hpdC5zZXRQb3NpdGlvbih0aGlzLnNsaWRlclgsICh0aGlzLnNsaWRlclRvcFkgKyB0aGlzLnNsaWRlckJvdHRvbVkpIC8gMikuc2V0U2l6ZSg4Niwgc2xpZGVySCArIDI0KTtcblxuICAgIC8vIEZpbmUgLSAvICsgYnV0dG9ucyBmbGFua2luZyB0aGUgc2xpZGVyXG4gICAgY29uc3QgYnRuT2Zmc2V0ID0gTWF0aC5taW4oNzIsIGNvbnNvbGVXICogMC4zMCk7XG4gICAgdGhpcy5zbGlkZXJNaW51c0J0bi5zZXRQb3NpdGlvbihjb25zb2xlQ3ggLSBidG5PZmZzZXQsICh0aGlzLnNsaWRlclRvcFkgKyB0aGlzLnNsaWRlckJvdHRvbVkpIC8gMik7XG4gICAgdGhpcy5zbGlkZXJQbHVzQnRuLnNldFBvc2l0aW9uKGNvbnNvbGVDeCArIGJ0bk9mZnNldCwgKHRoaXMuc2xpZGVyVG9wWSArIHRoaXMuc2xpZGVyQm90dG9tWSkgLyAyKTtcblxuICAgIC8vIEJvYiBNYXNzIGxhYmVsICYgYnV0dG9ucyByb3dcbiAgICBjb25zdCBib2JSb3dZID0gY29uc29sZVRvcCArIGNvbnNvbGVIIC0gKGNvbXBhY3QgPyA3MiA6IDkyKTtcbiAgICB0aGlzLmJvYk1hc3NMYWJlbFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAuc2V0UG9zaXRpb24oY29uc29sZUN4LCBib2JSb3dZIC0gKGNvbXBhY3QgPyAzMCA6IDM0KSk7XG4gICAgY29uc3QgYm9iU3BhY2luZyA9IE1hdGguZmxvb3IoKGNvbnNvbGVXIC0gMjQpIC8gMyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJvYkJ1dHRvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ4ID0gY29uc29sZUN4ICsgKGkgLSAxKSAqIGJvYlNwYWNpbmc7XG4gICAgICB0aGlzLmJvYkJ1dHRvbnNbaV0uc2V0UG9zaXRpb24oYngsIGJvYlJvd1kpO1xuICAgIH1cblxuICAgIC8vIEVuZ2FnZSBMb2NrIGJ1dHRvbiBhdCBib3R0b20gb2YgY29uc29sZVxuICAgIGNvbnN0IGVuZ2FnZVkgPSBjb25zb2xlVG9wICsgY29uc29sZUggLSAoY29tcGFjdCA/IDI4IDogMzQpO1xuICAgIHRoaXMuZW5nYWdlQnRuLnNldFBvc2l0aW9uKGNvbnNvbGVDeCwgZW5nYWdlWSk7XG4gICAgdGhpcy5kcmF3RW5nYWdlQnV0dG9uKCk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIG1vZGFsIGlmIG9wZW5cbiAgICBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIHRoaXMub3BlbkNvbXBsZXRlTW9kYWwodHJ1ZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLm1vZGFsT3BlbiA9PT0gJ2NvbG9uaWVzJykge1xuICAgICAgdGhpcy5vcGVuQ29sb25pZXNNb2RhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFN0YWdlSGVhZGVyKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VUaXRsZVRleHQuc2V0VGV4dChcbiAgICAgIGAke3RoaXMubGV2ZWwuaWR9LyR7TEVWRUxTLmxlbmd0aH0gXHUwMEI3ICR7dGhpcy5sZXZlbC5uYW1lfSAoJHt0aGlzLmxldmVsLmNvbG9ueX0pYFxuICAgICk7XG4gICAgdGhpcy5zY29yZUh1ZFRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNhdmVEYXRhLnRvdGFsU2NvcmV9YCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hCb2JCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwIHx8IHRoaXMudmlld1cgPCA4NjA7XG4gICAgY29uc3QgYncgPSBjb21wYWN0ID8gNjYgOiA3ODtcbiAgICBjb25zdCBiaCA9IGNvbXBhY3QgPyAzNCA6IDM4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQk9CX09QVElPTlMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gaSA9PT0gdGhpcy5ib2JJZDtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmJvYkJ0bkJnc1tpXTtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKHNlbGVjdGVkID8gMHg1YzNjMTggOiAweDI2MTcwYiwgMC45Nik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDcpO1xuICAgICAgZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAyLjUgOiAxLjUsIHNlbGVjdGVkID8gMHhmZmRmN2EgOiAweDk5NmQyZiwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgNyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RW5nYWdlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwIHx8IHRoaXMudmlld1cgPCA4NjA7XG4gICAgY29uc3QgYncgPSBjb21wYWN0ID8gMjAwIDogMjQwO1xuICAgIGNvbnN0IGJoID0gY29tcGFjdCA/IDQwIDogNDY7XG4gICAgY29uc3QgcGVyaW9kID0gY29tcHV0ZVBlcmlvZCh0aGlzLnJvZExlbmd0aCwgdGhpcy5sZXZlbC5ncmF2aXR5KTtcbiAgICBjb25zdCBpblN5bmMgPSBNYXRoLmFicyhwZXJpb2QgLSBUQVJHRVRfUEVSSU9EX1NFQykgPD0gdGhpcy5sZXZlbC50b2xlcmFuY2VTZWM7XG5cbiAgICB0aGlzLmVuZ2FnZUJ0bkJnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuY2FsaWJyYXRpbmcpIHtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuZmlsbFN0eWxlKDB4NGI3ZjUyLCAxKTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOSk7XG4gICAgICB0aGlzLmVuZ2FnZUJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4YzNmN2M4LCAxKTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCA5KTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuTGFiZWwuc2V0VGV4dChgQ0FMSUJSQVRJTkcgKCR7dGhpcy5iZWF0c0xvY2tlZH0vNClgKS5zZXRDb2xvcignI2Y0ZmZlYScpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5nZWFyTG9ja2VkVXApIHtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuZmlsbFN0eWxlKDB4N2QyNjIwLCAxKTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOSk7XG4gICAgICB0aGlzLmVuZ2FnZUJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4ZmY5YjhhLCAxKTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCA5KTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuTGFiZWwuc2V0VGV4dCgnR0VBUiBMT0NLVVAhJykuc2V0Q29sb3IoJyNmZmU1ZTAnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZmlsbCA9IGluU3luYyA/IDB4ZjdjYjVjIDogMHhjNzk0M2U7XG4gICAgICB0aGlzLmVuZ2FnZUJ0bkJnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgIHRoaXMuZW5nYWdlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOSk7XG4gICAgICB0aGlzLmVuZ2FnZUJ0bkJnLmxpbmVTdHlsZSgyLjUsIGluU3luYyA/IDB4ZmZmM2JlIDogMHg2ZTQ2MTUsIDEpO1xuICAgICAgdGhpcy5lbmdhZ2VCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDkpO1xuICAgICAgdGhpcy5lbmdhZ2VCdG5MYWJlbC5zZXRUZXh0KGluU3luYyAmJiAhdGhpcy5ibGFja291dEFjdGl2ZSA/ICdMT0NLIENISU1FIChSRUFEWSEpJyA6ICdFTkdBR0UgTE9DSycpLnNldENvbG9yKCcjMjMxMjA2Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVMZW5ndGhGcm9tUG9pbnRlclkocHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcCgocHkgLSB0aGlzLnNsaWRlclRvcFkpIC8gTWF0aC5tYXgoMSwgdGhpcy5zbGlkZXJCb3R0b21ZIC0gdGhpcy5zbGlkZXJUb3BZKSwgMCwgMSk7XG4gICAgdGhpcy5zZXRSb2RMZW5ndGgodGhpcy5sZXZlbC5taW5MZW5ndGggKyB0ICogKHRoaXMubGV2ZWwubWF4TGVuZ3RoIC0gdGhpcy5sZXZlbC5taW5MZW5ndGgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSb2RMZW5ndGgobWV0ZXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvZExlbmd0aCA9IFBoYXNlci5NYXRoLkNsYW1wKG1ldGVycywgdGhpcy5sZXZlbC5taW5MZW5ndGgsIHRoaXMubGV2ZWwubWF4TGVuZ3RoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbnVkZ2VSb2RMZW5ndGgoZGVsdGFNZXRlcnM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2V0Um9kTGVuZ3RoKHRoaXMucm9kTGVuZ3RoICsgZGVsdGFNZXRlcnMpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEJvYihuZXdCb2JJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKG5ld0JvYklkIDwgMCB8fCBuZXdCb2JJZCA+PSBCT0JfT1BUSU9OUy5sZW5ndGgpIHJldHVybjtcbiAgICBjb25zdCBwcmV2SWQgPSB0aGlzLmJvYklkO1xuICAgIHRoaXMuYm9iSWQgPSBuZXdCb2JJZDtcbiAgICBjb25zdCBvcHQgPSBCT0JfT1BUSU9OU1t0aGlzLmJvYklkXTtcbiAgICB0aGlzLmJvYlNwcml0ZS5zZXRGcmFtZShvcHQuZnJhbWVJbmRleCk7XG4gICAgdGhpcy5yZWZyZXNoQm9iQnV0dG9ucygpO1xuXG4gICAgLy8gTWFnbmV0aWMgd3JlbmNoIHNuYXAgVkZYICYgU0ZYXG4gICAgdGhpcy53cmVuY2hBcmNUaW1lciA9IDAuMzI7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3dyZW5jaF9zbmFwJywgMC43Mik7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmJvYlNwcml0ZS54LCB0aGlzLmJvYlNwcml0ZS55LCAxMiwgMHg4YWU4ZmYpO1xuXG4gICAgaWYgKHByZXZJZCAhPT0gbmV3Qm9iSWQpIHtcbiAgICAgIGNvbnN0IG1zZyA9ICF0aGlzLm1hc3NIaW50U2hvd25cbiAgICAgICAgPyBgTWFnbmV0aWMgd3JlbmNoOiAke29wdC5tYXNzS2cudG9GaXhlZCgxKX0ga2cgZml0dGVkIFx1MjAxNCBub3RpY2UgUGVyaW9kIFQgaXMgdW5jaGFuZ2VkIWBcbiAgICAgICAgOiBgQm9iIHN3YXBwZWQgdG8gJHtvcHQubmFtZX0gKCR7b3B0LnNob3J0TGFiZWx9KSBcdTIwMTQgVCBkZXBlbmRzIG9ubHkgb24gTCAmIGdgO1xuICAgICAgdGhpcy5tYXNzSGludFNob3duID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KG1zZywgMi44KTtcbiAgICB9XG4gICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgZW5nYWdlQ2FsaWJyYXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxDb21wbGV0ZSB8fCB0aGlzLmdlYXJMb2NrZWRVcCB8fCB0aGlzLmNhbGlicmF0aW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBwZXJpb2QgPSBjb21wdXRlUGVyaW9kKHRoaXMucm9kTGVuZ3RoLCB0aGlzLmxldmVsLmdyYXZpdHkpO1xuICAgIGNvbnN0IGVyciA9IE1hdGguYWJzKHBlcmlvZCAtIFRBUkdFVF9QRVJJT0RfU0VDKTtcblxuICAgIGlmIChlcnIgPiB0aGlzLmxldmVsLmphbVRocmVzaG9sZFNlYykge1xuICAgICAgdGhpcy50cmlnZ2VyR2VhckxvY2t1cCgpO1xuICAgICAgdGhpcy5zeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jYWxpYnJhdGluZyA9IHRydWU7XG4gICAgdGhpcy5iZWF0c0xvY2tlZCA9IDA7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3VpX2NsaWNrJywgMC43NSwgMS4xNSk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ0VzY2FwZW1lbnQgZW5nYWdlZCEgSG9sZCBzdGVhZHkgZm9yIDQgYmVhdHMuLi4nLCAyLjIpO1xuICAgIHRoaXMuZHJhd0VuZ2FnZUJ1dHRvbigpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2VhckxvY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGlicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5iZWF0c0xvY2tlZCA9IDA7XG4gICAgdGhpcy5nZWFyTG9ja2VkVXAgPSB0cnVlO1xuICAgIHRoaXMuZ2VhckxvY2t1cFRpbWVyID0gMS4xNTtcbiAgICB0aGlzLmxvY2t1cENvdW50VGhpc0xldmVsICs9IDE7XG5cbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCgnZ2Vhcl9sb2NrdXAnLCAwLjg1KTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA4KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuZ2VhckVzY2FwZW1lbnQueCwgdGhpcy5nZWFyRXNjYXBlbWVudC55LCAyMCwgMHhmZjZiNGEpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5nZWFyQmdMZWZ0LngsIHRoaXMuZ2VhckJnTGVmdC55LCAxNCwgMHhmZmE2NGEpO1xuICAgIHRoaXMubG9ja3VwQmFubmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5kcmF3RW5nYWdlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdCh0ZXh0OiBzdHJpbmcsIGR1cmF0aW9uID0gMi40KTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dCh0ZXh0KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpcHBsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICB4LFxuICAgICAgeSxcbiAgICAgIHJhZGl1czogMTQsXG4gICAgICBtYXhSYWRpdXMsXG4gICAgICBhbHBoYTogMC45LFxuICAgICAgY29sb3IsXG4gICAgICBsaW5lV2lkdGg6IDMuNSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDU1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAzMCxcbiAgICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjYsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdub25lJyAmJiAhdGhpcy5nZWFyTG9ja2VkVXApIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29udGludW91c0tleWJvYXJkQW5kR2FtZXBhZChkdCk7XG4gICAgfVxuXG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gVG9hc3QgdGltZXJcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudG9hc3RUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1hZ25ldGljIHdyZW5jaCBhcmMgdGltZXJcbiAgICBpZiAodGhpcy53cmVuY2hBcmNUaW1lciA+IDApIHtcbiAgICAgIHRoaXMud3JlbmNoQXJjVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLndyZW5jaEFyY1RpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIC8vIEdlYXIgbG9ja3VwIHJlY292ZXJ5XG4gICAgaWYgKHRoaXMuZ2VhckxvY2tlZFVwKSB7XG4gICAgICB0aGlzLmdlYXJMb2NrdXBUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmdlYXJMb2NrdXBUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZ2VhckxvY2tlZFVwID0gZmFsc2U7XG4gICAgICAgIHRoaXMubG9ja3VwQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB0aGlzLmRyYXdFbmdhZ2VCdXR0b24oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWRkZW4gQmxhY2tvdXQgY3ljbGUgKFRpdGFuLCBWZW51cywgS2VwbGVyLTQ1MmIpXG4gICAgaWYgKHRoaXMubGV2ZWwuaGFzQmxhY2tvdXQgJiYgIXRoaXMubGV2ZWxDb21wbGV0ZSAmJiB0aGlzLm1vZGFsT3BlbiA9PT0gJ25vbmUnKSB7XG4gICAgICB0aGlzLmJsYWNrb3V0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5ibGFja291dFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5ibGFja291dEFjdGl2ZSA9ICF0aGlzLmJsYWNrb3V0QWN0aXZlO1xuICAgICAgICB0aGlzLmJsYWNrb3V0VGltZXIgPSB0aGlzLmJsYWNrb3V0QWN0aXZlXG4gICAgICAgICAgPyB0aGlzLmxldmVsLmJsYWNrb3V0RHVyYXRpb25TZWNcbiAgICAgICAgICA6IHRoaXMubGV2ZWwuYmxhY2tvdXRJbnRlcnZhbFNlYztcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ2JsYWNrb3V0X2ZsaWNrZXInLCAwLjY1KTtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnNldEJsYWNrb3V0RGFtcGVuaW5nKHRoaXMuYmxhY2tvdXRBY3RpdmUpO1xuICAgICAgICB0aGlzLmJsYWNrb3V0QmFubmVyLnNldFZpc2libGUodGhpcy5ibGFja291dEFjdGl2ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmJsYWNrb3V0QWN0aXZlKSB7XG4gICAgICB0aGlzLmJsYWNrb3V0QWN0aXZlID0gZmFsc2U7XG4gICAgICBhdWRpb01hbmFnZXIuc2V0QmxhY2tvdXREYW1wZW5pbmcoZmFsc2UpO1xuICAgICAgdGhpcy5ibGFja291dEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBjb25zdCB0YXJnZXRCbGFja291dCA9IHRoaXMuYmxhY2tvdXRBY3RpdmUgPyAwLjg4IDogMDtcbiAgICB0aGlzLmJsYWNrb3V0QWxwaGEgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5ibGFja291dEFscGhhLCB0YXJnZXRCbGFja291dCwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgdGhpcy5ibGFja291dE92ZXJsYXkuc2V0QWxwaGEodGhpcy5ibGFja291dEFscGhhKTtcblxuICAgIC8vIFRydWUgcGVuZHVsdW0gcGh5c2ljczogVCA9IDIgKiBwaSAqIHNxcnQoTCAvIGcpIFx1MjAxNCBzdHJpY3RseSBpbmRlcGVuZGVudCBvZiBib2IgbWFzcyFcbiAgICBjb25zdCBwZXJpb2QgPSBjb21wdXRlUGVyaW9kKHRoaXMucm9kTGVuZ3RoLCB0aGlzLmxldmVsLmdyYXZpdHkpO1xuICAgIGNvbnN0IHBlcmlvZEVycm9yID0gcGVyaW9kIC0gVEFSR0VUX1BFUklPRF9TRUM7XG4gICAgY29uc3QgYWJzRXJyID0gTWF0aC5hYnMocGVyaW9kRXJyb3IpO1xuICAgIGNvbnN0IGluU3luYyA9IGFic0VyciA8PSB0aGlzLmxldmVsLnRvbGVyYW5jZVNlYztcblxuICAgIC8vIEFkdmFuY2UgcGVuZHVsdW0gcGhhc2UgdW5sZXNzIGxvY2tlZCB1cFxuICAgIGlmICghdGhpcy5nZWFyTG9ja2VkVXApIHtcbiAgICAgIGNvbnN0IG9tZWdhID0gKE1hdGguUEkgKiAyKSAvIHBlcmlvZDtcbiAgICAgIHRoaXMucGVuZHVsdW1QaGFzZSArPSBvbWVnYSAqIGR0O1xuICAgIH1cblxuICAgIC8vIERldGVjdCBib3R0b20tZGVhZC1jZW50ZXIgY3Jvc3NpbmdzIChldmVyeSBoYWxmLXBlcmlvZCA9IHBpIHJhZGlhbnMpXG4gICAgY29uc3QgaGFsZkN5Y2xlSWR4ID0gTWF0aC5mbG9vcih0aGlzLnBlbmR1bHVtUGhhc2UgLyBNYXRoLlBJKTtcbiAgICBpZiAoaGFsZkN5Y2xlSWR4ID4gdGhpcy5sYXN0SGFsZkN5Y2xlSWR4ICYmICF0aGlzLmdlYXJMb2NrZWRVcCkge1xuICAgICAgdGhpcy5sYXN0SGFsZkN5Y2xlSWR4ID0gaGFsZkN5Y2xlSWR4O1xuICAgICAgY29uc3QgaXNGb3J3YXJkU3Ryb2tlID0gaGFsZkN5Y2xlSWR4ICUgMiA9PT0gMDtcbiAgICAgIGNvbnN0IGJvYk9wdCA9IEJPQl9PUFRJT05TW3RoaXMuYm9iSWRdO1xuXG4gICAgICAvLyBDcmlzcCB0aWNrL3RvY2sgb24gZWFjaCBzd2luZ1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoaXNGb3J3YXJkU3Ryb2tlID8gJ3RpY2snIDogJ3RvY2snLCAwLjQyKTtcblxuICAgICAgLy8gT24gZnVsbC1jeWNsZSBiZWF0IChldmVyeSAyKnBpKSwgZW1pdCBDaGltZSBSaXBwbGUgJiBBY291c3RpYyBFY2hvXG4gICAgICBpZiAoaXNGb3J3YXJkU3Ryb2tlKSB7XG4gICAgICAgIGNvbnN0IHJpcHBsZUNvbG9yID0gaW5TeW5jID8gMHhmZmUwN2QgOiBhYnNFcnIgPD0gdGhpcy5sZXZlbC5qYW1UaHJlc2hvbGRTZWMgPyAweGU4OWI0OCA6IDB4ZTA1ODRhO1xuICAgICAgICB0aGlzLnNwYXduUmlwcGxlKHRoaXMuYm9iU3ByaXRlLngsIHRoaXMuYm9iU3ByaXRlLnksIHJpcHBsZUNvbG9yLCA5NSAqIHRoaXMuY2FzZVNjYWxlKTtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlBY291c3RpY0VjaG8ocGVyaW9kRXJyb3IsIHRoaXMuYmxhY2tvdXRBY3RpdmUsIGJvYk9wdC50aW1icmVEZXR1bmUpO1xuXG4gICAgICAgIC8vIENhbGlicmF0aW9uIGJlYXQgY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY2FsaWJyYXRpbmcpIHtcbiAgICAgICAgICBpZiAoYWJzRXJyIDw9IHRoaXMubGV2ZWwudG9sZXJhbmNlU2VjKSB7XG4gICAgICAgICAgICB0aGlzLmJlYXRzTG9ja2VkICs9IDE7XG4gICAgICAgICAgICBjb25zdCBwaXRjaEJvb3N0ID0gMSArICh0aGlzLmJlYXRzTG9ja2VkIC0gMSkgKiAwLjA4O1xuICAgICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ2NoaW1lX2dvbGQnLCAwLjY1LCBwaXRjaEJvb3N0KTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25SaXBwbGUodGhpcy5jYXNlWCwgdGhpcy5jYXNlWSArIDYwICogdGhpcy5jYXNlU2NhbGUsIDB4ZmZmMDllLCAxNDUgKiB0aGlzLmNhc2VTY2FsZSk7XG4gICAgICAgICAgICB0aGlzLmRyYXdFbmdhZ2VCdXR0b24oKTtcblxuICAgICAgICAgICAgaWYgKHRoaXMuYmVhdHNMb2NrZWQgPj0gNCkge1xuICAgICAgICAgICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudExldmVsKGFic0Vycik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIGlmIChhYnNFcnIgPiB0aGlzLmxldmVsLmphbVRocmVzaG9sZFNlYykge1xuICAgICAgICAgICAgdGhpcy50cmlnZ2VyR2VhckxvY2t1cCgpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBTbGlnaHRseSBvdXRzaWRlIHRvbGVyYW5jZTogY2hpbWUgbWlzcyBhbmQgcmVzZXQgYmVhdCBjb3VudGVyIHNvZnRseVxuICAgICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ2NoaW1lX21pc3MnLCAwLjU1KTtcbiAgICAgICAgICAgIHRoaXMuYmVhdHNMb2NrZWQgPSBNYXRoLm1heCgwLCB0aGlzLmJlYXRzTG9ja2VkIC0gMSk7XG4gICAgICAgICAgICB0aGlzLmRyYXdFbmdhZ2VCdXR0b24oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZWZlcmVuY2UgTWV0cm9ub21lIDEuMDAwcyBleGFjdCBiZWF0XG4gICAgY29uc3QgYmVhdElkeCA9IE1hdGguZmxvb3IodGhpcy5zaW1UaW1lIC8gVEFSR0VUX1BFUklPRF9TRUMpO1xuICAgIGlmIChiZWF0SWR4ID4gdGhpcy5sYXN0TWV0cm9ub21lQmVhdCkge1xuICAgICAgdGhpcy5sYXN0TWV0cm9ub21lQmVhdCA9IGJlYXRJZHg7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdub25lJykge1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheU1ldHJvbm9tZUJlYXQodGhpcy5ibGFja291dEFjdGl2ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUm90YXRlIGdlYXJzIHNtb290aGx5IChvciBzaHVkZGVyIHdoZW4gbG9ja2VkIHVwKVxuICAgIGlmICh0aGlzLmdlYXJMb2NrZWRVcCkge1xuICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNTUpICogMC4wNDtcbiAgICAgIHRoaXMuZ2VhckJnTGVmdC5yb3RhdGlvbiArPSBqaXR0ZXI7XG4gICAgICB0aGlzLmdlYXJCZ1JpZ2h0LnJvdGF0aW9uIC09IGppdHRlcjtcbiAgICAgIHRoaXMuZ2VhckVzY2FwZW1lbnQucm90YXRpb24gKz0gaml0dGVyICogMS41O1xuICAgICAgdGhpcy5nZWFyRXNjYXBlbWVudC5zZXRUaW50KDB4ZmY2YjUyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5nZWFyRXNjYXBlbWVudC5jbGVhclRpbnQoKTtcbiAgICAgIGNvbnN0IHNwZWVkU2NhbGUgPSAxIC8gcGVyaW9kO1xuICAgICAgdGhpcy5nZWFyQmdMZWZ0LnJvdGF0aW9uICs9IGR0ICogMC40MiAqIHNwZWVkU2NhbGU7XG4gICAgICB0aGlzLmdlYXJCZ1JpZ2h0LnJvdGF0aW9uIC09IGR0ICogMC40OCAqIHNwZWVkU2NhbGU7XG4gICAgICB0aGlzLmdlYXJFc2NhcGVtZW50LnJvdGF0aW9uICs9IGR0ICogMS4xNSAqIHNwZWVkU2NhbGU7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHZpc3VhbHNcbiAgICB0aGlzLnJlbmRlckNsb2NrQW5kUGVuZHVsdW0ocGVyaW9kLCBwZXJpb2RFcnJvciwgaW5TeW5jKTtcbiAgICB0aGlzLnJlbmRlckNvbnNvbGVVSShwZXJpb2QsIHBlcmlvZEVycm9yLCBpblN5bmMpO1xuICAgIHRoaXMucmVuZGVyRngoZHQsIHBlcmlvZEVycm9yKTtcblxuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb250aW51b3VzS2V5Ym9hcmRBbmRHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzcGFuID0gdGhpcy5sZXZlbC5tYXhMZW5ndGggLSB0aGlzLmxldmVsLm1pbkxlbmd0aDtcbiAgICBjb25zdCBmaW5lID0gdGhpcy5rZXlTaGlmdD8uaXNEb3duID8gMC4xNCA6IDAuNDU7XG4gICAgbGV0IGRpciA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cD8uaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duKSBkaXIgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duPy5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd24pIGRpciArPSAxO1xuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKHBhZHMgJiYgcGFkc1swXSkge1xuICAgICAgY29uc3QgZ3AgPSBwYWRzWzBdO1xuICAgICAgY29uc3QgYXhpc1kgPSBncC5heGVzWzFdID8/IDA7XG4gICAgICBpZiAoTWF0aC5hYnMoYXhpc1kpID4gMC4yKSBkaXIgKz0gYXhpc1k7XG4gICAgICBpZiAoZ3AuYnV0dG9uc1swXT8ucHJlc3NlZCAmJiAhdGhpcy5jYWxpYnJhdGluZykge1xuICAgICAgICB0aGlzLmVuZ2FnZUNhbGlicmF0aW9uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGRpciAhPT0gMCkge1xuICAgICAgdGhpcy5zZXRSb2RMZW5ndGgodGhpcy5yb2RMZW5ndGggKyBkaXIgKiBzcGFuICogZmluZSAqIGR0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNsb2NrQW5kUGVuZHVsdW0ocGVyaW9kOiBudW1iZXIsIF9wZXJpb2RFcnJvcjogbnVtYmVyLCBpblN5bmM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAvLyBDbG9jayBkaWFsIGhhbmRzXG4gICAgdGhpcy5jbG9ja0hhbmRzR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgZGlhbFggPSB0aGlzLmNhc2VYO1xuICAgIGNvbnN0IGRpYWxZID0gdGhpcy5jYXNlWSAtIDEzNyAqIHRoaXMuY2FzZVNjYWxlO1xuICAgIGNvbnN0IHNlY0FuZ2xlID0gdGhpcy5wZW5kdWx1bVBoYXNlIC0gTWF0aC5QSSAvIDI7XG4gICAgY29uc3QgbWluQW5nbGUgPSB0aGlzLnBlbmR1bHVtUGhhc2UgLyA2MCAtIE1hdGguUEkgLyAyO1xuICAgIHRoaXMuY2xvY2tIYW5kc0dmeC5saW5lU3R5bGUoTWF0aC5tYXgoMiwgMyAqIHRoaXMuY2FzZVNjYWxlKSwgMHgyYzE3MDksIDEpO1xuICAgIHRoaXMuY2xvY2tIYW5kc0dmeC5saW5lQmV0d2VlbihcbiAgICAgIGRpYWxYLFxuICAgICAgZGlhbFksXG4gICAgICBkaWFsWCArIE1hdGguY29zKG1pbkFuZ2xlKSAqIDI2ICogdGhpcy5jYXNlU2NhbGUsXG4gICAgICBkaWFsWSArIE1hdGguc2luKG1pbkFuZ2xlKSAqIDI2ICogdGhpcy5jYXNlU2NhbGVcbiAgICApO1xuICAgIHRoaXMuY2xvY2tIYW5kc0dmeC5saW5lU3R5bGUoTWF0aC5tYXgoMS41LCAyICogdGhpcy5jYXNlU2NhbGUpLCAweDhmMjkxOCwgMSk7XG4gICAgdGhpcy5jbG9ja0hhbmRzR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgZGlhbFgsXG4gICAgICBkaWFsWSxcbiAgICAgIGRpYWxYICsgTWF0aC5jb3Moc2VjQW5nbGUpICogMzQgKiB0aGlzLmNhc2VTY2FsZSxcbiAgICAgIGRpYWxZICsgTWF0aC5zaW4oc2VjQW5nbGUpICogMzQgKiB0aGlzLmNhc2VTY2FsZVxuICAgICk7XG4gICAgdGhpcy5jbG9ja0hhbmRzR2Z4LmZpbGxTdHlsZSgweDJjMTcwOSwgMSk7XG4gICAgdGhpcy5jbG9ja0hhbmRzR2Z4LmZpbGxDaXJjbGUoZGlhbFgsIGRpYWxZLCA0ICogdGhpcy5jYXNlU2NhbGUpO1xuXG4gICAgLy8gR2xvd2luZyBNZXRyb25vbWUgQmVhbSAocHVsc2VzIGJyaWdodGx5IG9uIGV4YWN0IDEuMDAwcyBiZWF0KVxuICAgIHRoaXMuYmVhbUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGZyYWNCZWF0ID0gdGhpcy5zaW1UaW1lICUgVEFSR0VUX1BFUklPRF9TRUM7XG4gICAgY29uc3QgYmVhdFB1bHNlID0gTWF0aC5leHAoLWZyYWNCZWF0ICogNy41KTtcbiAgICBjb25zdCBiZWFtSCA9IDIxNSAqIHRoaXMuY2FzZVNjYWxlO1xuICAgIGNvbnN0IGJlYW1Db2xvciA9IGluU3luYyA/IDB4ZmZlOThmIDogMHhmNGI5NTI7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxTdHlsZShiZWFtQ29sb3IsIDAuMSArIGJlYXRQdWxzZSAqIDAuMzYpO1xuICAgIHRoaXMuYmVhbUdmeC5maWxsUmVjdCh0aGlzLnBpdm90WCAtIDkgKiB0aGlzLmNhc2VTY2FsZSwgdGhpcy5waXZvdFksIDE4ICogdGhpcy5jYXNlU2NhbGUsIGJlYW1IKTtcbiAgICB0aGlzLmJlYW1HZnguZmlsbFN0eWxlKDB4ZmZmOGQyLCAwLjI1ICsgYmVhdFB1bHNlICogMC41NSk7XG4gICAgdGhpcy5iZWFtR2Z4LmZpbGxSZWN0KHRoaXMucGl2b3RYIC0gMi41ICogdGhpcy5jYXNlU2NhbGUsIHRoaXMucGl2b3RZLCA1ICogdGhpcy5jYXNlU2NhbGUsIGJlYW1IKTtcblxuICAgIC8vIFZpc3VhbCByb2QgbGVuZ3RoIG5vcm1hbGl6ZWQgZnJvbSBtaW5MZW5ndGguLm1heExlbmd0aFxuICAgIGNvbnN0IG5vcm1MID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAodGhpcy5yb2RMZW5ndGggLSB0aGlzLmxldmVsLm1pbkxlbmd0aCkgLyBNYXRoLm1heCgwLjAwMSwgdGhpcy5sZXZlbC5tYXhMZW5ndGggLSB0aGlzLmxldmVsLm1pbkxlbmd0aCksXG4gICAgICAwLFxuICAgICAgMVxuICAgICk7XG4gICAgY29uc3QgdmlzTGVuID0gdGhpcy5taW5WaXNSb2RQeCArIG5vcm1MICogKHRoaXMubWF4VmlzUm9kUHggLSB0aGlzLm1pblZpc1JvZFB4KTtcbiAgICBjb25zdCBzd2luZ0FuZ2xlID0gTWF0aC5zaW4odGhpcy5wZW5kdWx1bVBoYXNlKSAqIDAuMjg7XG4gICAgY29uc3QgYm9iWCA9IHRoaXMucGl2b3RYICsgTWF0aC5zaW4oc3dpbmdBbmdsZSkgKiB2aXNMZW47XG4gICAgY29uc3QgYm9iWSA9IHRoaXMucGl2b3RZICsgTWF0aC5jb3Moc3dpbmdBbmdsZSkgKiB2aXNMZW47XG5cbiAgICAvLyBCcmFzcyByb2RcbiAgICB0aGlzLnBlbmR1bHVtUm9kR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5wZW5kdWx1bVJvZEdmeC5saW5lU3R5bGUoTWF0aC5tYXgoMywgNS41ICogdGhpcy5jYXNlU2NhbGUpLCAweDRiMmEwYywgMSk7XG4gICAgdGhpcy5wZW5kdWx1bVJvZEdmeC5saW5lQmV0d2Vlbih0aGlzLnBpdm90WCwgdGhpcy5waXZvdFksIGJvYlgsIGJvYlkpO1xuICAgIHRoaXMucGVuZHVsdW1Sb2RHZngubGluZVN0eWxlKE1hdGgubWF4KDIsIDMuMiAqIHRoaXMuY2FzZVNjYWxlKSwgMHhmM2NjNzAsIDEpO1xuICAgIHRoaXMucGVuZHVsdW1Sb2RHZngubGluZUJldHdlZW4odGhpcy5waXZvdFgsIHRoaXMucGl2b3RZLCBib2JYLCBib2JZKTtcbiAgICB0aGlzLnBlbmR1bHVtUm9kR2Z4LmZpbGxTdHlsZSgweGQ5YTI0MSwgMSk7XG4gICAgdGhpcy5wZW5kdWx1bVJvZEdmeC5maWxsQ2lyY2xlKHRoaXMucGl2b3RYLCB0aGlzLnBpdm90WSwgNyAqIHRoaXMuY2FzZVNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uICYgcm90YXRlIGJvYiBzcHJpdGUgY2xlYW5seVxuICAgIGNvbnN0IGJvYk9wdCA9IEJPQl9PUFRJT05TW3RoaXMuYm9iSWRdO1xuICAgIHRoaXMuYm9iU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oYm9iWCwgYm9iWSlcbiAgICAgIC5zZXRSb3RhdGlvbigtc3dpbmdBbmdsZSlcbiAgICAgIC5zZXRTY2FsZShib2JPcHQuc2NhbGUgKiB0aGlzLmNhc2VTY2FsZSk7XG5cbiAgICAvLyA0IENhbGlicmF0aW9uIFNlYWwgR2VtcyBhdCBjbG9jayBiYXNlXG4gICAgdGhpcy5zZWFsc0dmeC5jbGVhcigpO1xuICAgIGNvbnN0IHNlYWxZID0gdGhpcy5jYXNlWSArIDIxNSAqIHRoaXMuY2FzZVNjYWxlO1xuICAgIGNvbnN0IHNwYWNpbmcgPSAzMiAqIHRoaXMuY2FzZVNjYWxlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuY2FzZVggKyAoaSAtIDEuNSkgKiBzcGFjaW5nO1xuICAgICAgY29uc3QgbGl0ID0gaSA8IHRoaXMuYmVhdHNMb2NrZWQ7XG4gICAgICB0aGlzLnNlYWxzR2Z4LmZpbGxTdHlsZShsaXQgPyAweGZmZTE3OCA6IDB4MmExODBiLCAxKTtcbiAgICAgIHRoaXMuc2VhbHNHZnguZmlsbENpcmNsZShzeCwgc2VhbFksIDkgKiB0aGlzLmNhc2VTY2FsZSk7XG4gICAgICB0aGlzLnNlYWxzR2Z4LmxpbmVTdHlsZSgyLCBsaXQgPyAweGZmZjhjZiA6IDB4OTk2YjJjLCAxKTtcbiAgICAgIHRoaXMuc2VhbHNHZnguc3Ryb2tlQ2lyY2xlKHN4LCBzZWFsWSwgOSAqIHRoaXMuY2FzZVNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgaG9yb2xvZ2lzdCBicmVhdGhpbmcgYW5pbWF0aW9uXG4gICAgdGhpcy5ob3JvbG9naXN0LnNldEFuZ2xlKE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNCkgKiAwLjgpO1xuICAgIHZvaWQgcGVyaW9kO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb25zb2xlVUkocGVyaW9kOiBudW1iZXIsIHBlcmlvZEVycm9yOiBudW1iZXIsIGluU3luYzogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIFBlcmlvZCByZWFkb3V0IChvYnNjdXJlZCBkdXJpbmcgU3VkZGVuIEJsYWNrb3V0IHNvIHlvdSB0dW5lIGJ5IGVhciEpXG4gICAgaWYgKHRoaXMuYmxhY2tvdXRBY3RpdmUpIHtcbiAgICAgIHRoaXMucGVyaW9kUmVhZG91dC5zZXRUZXh0KCdUID0gPy4/Pz8gcycpLnNldENvbG9yKCcjYzk5NTU3Jyk7XG4gICAgICB0aGlzLnN5bmNTdGF0dXNUZXh0LnNldFRleHQoJ0xJU1RFTiBUTyBFQ0hPIFBJVENIJykuc2V0Q29sb3IoJyNmZmQyN2QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wZXJpb2RSZWFkb3V0LnNldFRleHQoYFQgPSAke3BlcmlvZC50b0ZpeGVkKDMpfSBzYCk7XG4gICAgICBpZiAoaW5TeW5jKSB7XG4gICAgICAgIHRoaXMucGVyaW9kUmVhZG91dC5zZXRDb2xvcignI2E3ZjI5ZCcpO1xuICAgICAgICB0aGlzLnN5bmNTdGF0dXNUZXh0LnNldFRleHQoJ1NZTkNIUk9OSVpFRCBcdTAwQjcgMS4wMHMgQkVBVCcpLnNldENvbG9yKCcjYTdmMjlkJyk7XG4gICAgICB9IGVsc2UgaWYgKHBlcmlvZEVycm9yIDwgMCkge1xuICAgICAgICB0aGlzLnBlcmlvZFJlYWRvdXQuc2V0Q29sb3IoJyNmZmJlNmInKTtcbiAgICAgICAgdGhpcy5zeW5jU3RhdHVzVGV4dC5zZXRUZXh0KCdUT08gRkFTVCBcdTAwQjcgTEVOR1RIRU4gUk9EIEwnKS5zZXRDb2xvcignI2ZmYmU2YicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wZXJpb2RSZWFkb3V0LnNldENvbG9yKCcjZmY5YjczJyk7XG4gICAgICAgIHRoaXMuc3luY1N0YXR1c1RleHQuc2V0VGV4dCgnVE9PIFNMT1cgXHUwMEI3IFNIT1JURU4gUk9EIEwnKS5zZXRDb2xvcignI2ZmOWI3MycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubGVuZ3RoUmVhZG91dC5zZXRUZXh0KGBST0QgTEVOR1RIICBMID0gJHt0aGlzLnJvZExlbmd0aC50b0ZpeGVkKDMpfSBtYCk7XG5cbiAgICAvLyBTeW5jIGJhciArIFNsaWRlciByYWlsIGdyYXBoaWNzXG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MCB8fCB0aGlzLnZpZXdXIDwgODYwO1xuICAgIGNvbnN0IG1ldGVyVyA9IGNvbXBhY3QgPyAxODAgOiAyMjA7XG4gICAgY29uc3QgbWV0ZXJYID0gdGhpcy5zbGlkZXJYIC0gbWV0ZXJXIC8gMjtcbiAgICBjb25zdCBtZXRlclkgPSB0aGlzLnN5bmNTdGF0dXNUZXh0LnkgKyAoY29tcGFjdCA/IDIwIDogMjQpO1xuXG4gICAgLy8gU3luYyBtZXRlciBiYWNrZ3JvdW5kXG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbFN0eWxlKDB4MmExOTBjLCAxKTtcbiAgICB0aGlzLnN5bmNNZXRlckdmeC5maWxsUm91bmRlZFJlY3QobWV0ZXJYLCBtZXRlclksIG1ldGVyVywgMTAsIDUpO1xuICAgIHRoaXMuc3luY01ldGVyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4OWU3MTMwLCAxKTtcbiAgICB0aGlzLnN5bmNNZXRlckdmeC5zdHJva2VSb3VuZGVkUmVjdChtZXRlclgsIG1ldGVyWSwgbWV0ZXJXLCAxMCwgNSk7XG5cbiAgICAvLyBDZW50ZXIgZ29sZGVuIHRhcmdldCB6b25lXG4gICAgY29uc3QgdG9sRnJhYyA9IE1hdGgubWluKDAuNDUsIHRoaXMubGV2ZWwudG9sZXJhbmNlU2VjIC8gMC4zNSk7XG4gICAgY29uc3Qgem9uZVcgPSBNYXRoLm1heCgxMiwgbWV0ZXJXICogdG9sRnJhYyk7XG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbFN0eWxlKDB4NzhjNDY4LCB0aGlzLmJsYWNrb3V0QWN0aXZlID8gMC4xNSA6IDAuNDUpO1xuICAgIHRoaXMuc3luY01ldGVyR2Z4LmZpbGxSZWN0KHRoaXMuc2xpZGVyWCAtIHpvbmVXIC8gMiwgbWV0ZXJZICsgMSwgem9uZVcsIDgpO1xuXG4gICAgLy8gTGl2ZSBzeW5jIG5lZWRsZSAoaGlkZGVuIGluIGJsYWNrb3V0KVxuICAgIGlmICghdGhpcy5ibGFja291dEFjdGl2ZSkge1xuICAgICAgY29uc3QgY2xhbXBlZEVyciA9IFBoYXNlci5NYXRoLkNsYW1wKHBlcmlvZEVycm9yIC8gMC4zNSwgLTEsIDEpO1xuICAgICAgY29uc3QgbmVlZGxlWCA9IHRoaXMuc2xpZGVyWCArIGNsYW1wZWRFcnIgKiAobWV0ZXJXIC8gMiAtIDQpO1xuICAgICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbFN0eWxlKGluU3luYyA/IDB4ZDBmZjljIDogMHhmZmQxNzUsIDEpO1xuICAgICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbENpcmNsZShuZWVkbGVYLCBtZXRlclkgKyA1LCA2KTtcbiAgICB9XG5cbiAgICAvLyBWZXJ0aWNhbCBSb2QgTGVuZ3RoIFNsaWRlciBSYWlsXG4gICAgY29uc3QgcmFpbEggPSB0aGlzLnNsaWRlckJvdHRvbVkgLSB0aGlzLnNsaWRlclRvcFk7XG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbFN0eWxlKDB4MmUxYjBkLCAxKTtcbiAgICB0aGlzLnN5bmNNZXRlckdmeC5maWxsUm91bmRlZFJlY3QodGhpcy5zbGlkZXJYIC0gNiwgdGhpcy5zbGlkZXJUb3BZLCAxMiwgcmFpbEgsIDYpO1xuICAgIHRoaXMuc3luY01ldGVyR2Z4LmxpbmVTdHlsZSgyLCAweGI4ODYzNiwgMSk7XG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5zbGlkZXJYIC0gNiwgdGhpcy5zbGlkZXJUb3BZLCAxMiwgcmFpbEgsIDYpO1xuXG4gICAgLy8gVGljayBtYXJrcyBhbG9uZyByYWlsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gNDsgaSsrKSB7XG4gICAgICBjb25zdCB0eSA9IHRoaXMuc2xpZGVyVG9wWSArIChyYWlsSCAqIGkpIC8gNDtcbiAgICAgIHRoaXMuc3luY01ldGVyR2Z4LmxpbmVTdHlsZSgxLjUsIDB4OGY2NjI5LCAwLjcpO1xuICAgICAgdGhpcy5zeW5jTWV0ZXJHZngubGluZUJldHdlZW4odGhpcy5zbGlkZXJYIC0gMTQsIHR5LCB0aGlzLnNsaWRlclggLSA4LCB0eSk7XG4gICAgICB0aGlzLnN5bmNNZXRlckdmeC5saW5lQmV0d2Vlbih0aGlzLnNsaWRlclggKyA4LCB0eSwgdGhpcy5zbGlkZXJYICsgMTQsIHR5KTtcbiAgICB9XG5cbiAgICAvLyBTbGlkZXIgYnJhc3MgaGFuZGxlXG4gICAgY29uc3Qgbm9ybUwgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICh0aGlzLnJvZExlbmd0aCAtIHRoaXMubGV2ZWwubWluTGVuZ3RoKSAvIE1hdGgubWF4KDAuMDAxLCB0aGlzLmxldmVsLm1heExlbmd0aCAtIHRoaXMubGV2ZWwubWluTGVuZ3RoKSxcbiAgICAgIDAsXG4gICAgICAxXG4gICAgKTtcbiAgICBjb25zdCB0aHVtYlkgPSB0aGlzLnNsaWRlclRvcFkgKyBub3JtTCAqIHJhaWxIO1xuICAgIHRoaXMuc3luY01ldGVyR2Z4LmZpbGxTdHlsZSgweGY1Y2I2NywgMSk7XG4gICAgdGhpcy5zeW5jTWV0ZXJHZnguZmlsbFJvdW5kZWRSZWN0KHRoaXMuc2xpZGVyWCAtIDIyLCB0aHVtYlkgLSAxMCwgNDQsIDIwLCA2KTtcbiAgICB0aGlzLnN5bmNNZXRlckdmeC5saW5lU3R5bGUoMiwgMHg0YjJhMGMsIDEpO1xuICAgIHRoaXMuc3luY01ldGVyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHRoaXMuc2xpZGVyWCAtIDIyLCB0aHVtYlkgLSAxMCwgNDQsIDIwLCA2KTtcblxuICAgIC8vIFVwZGF0ZSBFbmdhZ2UgQnV0dG9uIGhpZ2hsaWdodCBzdGF0ZVxuICAgIHRoaXMuZHJhd0VuZ2FnZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGeChkdDogbnVtYmVyLCBwZXJpb2RFcnJvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuXG4gICAgLy8gQ2hpbWUgcmlwcGxlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICByLnJhZGl1cyArPSBkdCAqIDEzNTtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAxLjE1O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCB8fCByLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKHIubGluZVdpZHRoLCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgc3AubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzcC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHNwLnggKz0gc3AudnggKiBkdDtcbiAgICAgIHNwLnkgKz0gc3AudnkgKiBkdDtcbiAgICAgIHNwLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoc3AuY29sb3IsIHNwLmxpZmUgLyBzcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShzcC54LCBzcC55LCBzcC5zaXplKTtcbiAgICB9XG5cbiAgICAvLyBNYWduZXRpYyBXcmVuY2ggZ2xvd2luZyBhcmMgZnJvbSBob3JvbG9naXN0J3Mgd3JlbmNoIHRvIGJvYlxuICAgIGlmICh0aGlzLndyZW5jaEFyY1RpbWVyID4gMCkge1xuICAgICAgY29uc3QgYWxwaGEgPSB0aGlzLndyZW5jaEFyY1RpbWVyIC8gMC4zMjtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ob3JvbG9naXN0LnggKyA1NiAqIHRoaXMuaG9yb2xvZ2lzdC5zY2FsZVg7XG4gICAgICBjb25zdCBzeSA9IHRoaXMuaG9yb2xvZ2lzdC55IC0gMjU1ICogdGhpcy5ob3JvbG9naXN0LnNjYWxlWTtcbiAgICAgIGNvbnN0IGV4ID0gdGhpcy5ib2JTcHJpdGUueDtcbiAgICAgIGNvbnN0IGV5ID0gdGhpcy5ib2JTcHJpdGUueTtcbiAgICAgIGNvbnN0IG14ID0gKHN4ICsgZXgpIC8gMjtcbiAgICAgIGNvbnN0IG15ID0gKHN5ICsgZXkpIC8gMiAtIDI2ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNjApICogMTA7XG5cbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDYsIDB4NjJlNWZmLCBhbHBoYSAqIDAuNDUpO1xuICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZnhHZngubW92ZVRvKHN4LCBzeSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhteCwgbXkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lVG8oZXgsIGV5KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmNGI4LCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVRvKG14LCBteSk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVUbyhleCwgZXkpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQmxhY2tvdXQgYWNvdXN0aWMgcmVzb25hbmNlIHJpbmdzICh2aXN1YWwgY3VlIGZvciBhdWRpbyBlY2hvIHBpdGNoIGNvbnZlcmdlbmNlKVxuICAgIHRoaXMuYmxhY2tvdXRFY2hvR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYmxhY2tvdXRBbHBoYSA+IDAuMikge1xuICAgICAgY29uc3QgY2xvc2VuZXNzID0gTWF0aC5tYXgoMCwgMSAtIE1hdGguYWJzKHBlcmlvZEVycm9yKSAvIDAuMjUpO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAoMyArICgxIC0gY2xvc2VuZXNzKSAqIDkpKTtcbiAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGNsb3NlbmVzcyA+IDAuODIgPyAweGZmZTQ4NCA6IDB4ZDY5MDQ5O1xuICAgICAgdGhpcy5ibGFja291dEVjaG9HZngubGluZVN0eWxlKDIuNSwgcmluZ0NvbG9yLCB0aGlzLmJsYWNrb3V0QWxwaGEgKiAoMC4yOCArIHB1bHNlICogMC4zNSkpO1xuICAgICAgdGhpcy5ibGFja291dEVjaG9HZnguc3Ryb2tlQ2lyY2xlKHRoaXMuY2FzZVgsIHRoaXMuY2FzZVkgKyA0NSAqIHRoaXMuY2FzZVNjYWxlLCAoMzUgKyBwdWxzZSAqIDQ4KSAqIHRoaXMuY2FzZVNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXBsZXRlQ3VycmVudExldmVsKGZpbmFsQWJzRXJyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGlicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlID0gdHJ1ZTtcbiAgICB0aGlzLmJsYWNrb3V0QWN0aXZlID0gZmFsc2U7XG4gICAgYXVkaW9NYW5hZ2VyLnNldEJsYWNrb3V0RGFtcGVuaW5nKGZhbHNlKTtcbiAgICB0aGlzLmJsYWNrb3V0QmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ2xldmVsX2NvbXBsZXRlJywgMC44NSk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmNhc2VYLCB0aGlzLmNhc2VZLCAyOCwgMHhmZmUyN2EpO1xuXG4gICAgY29uc3QgZXJyTXMgPSBNYXRoLnJvdW5kKGZpbmFsQWJzRXJyICogMTAwMCk7XG4gICAgbGV0IHN0YXJzID0gMTtcbiAgICBpZiAoZXJyTXMgPD0gTWF0aC5yb3VuZCh0aGlzLmxldmVsLnRvbGVyYW5jZVNlYyAqIDU1MCkgJiYgdGhpcy5sb2NrdXBDb3VudFRoaXNMZXZlbCA9PT0gMCkge1xuICAgICAgc3RhcnMgPSAzO1xuICAgIH0gZWxzZSBpZiAoZXJyTXMgPD0gTWF0aC5yb3VuZCh0aGlzLmxldmVsLnRvbGVyYW5jZVNlYyAqIDgwMCkpIHtcbiAgICAgIHN0YXJzID0gMjtcbiAgICB9XG5cbiAgICBjb25zdCBsZXZlbFNjb3JlID0gTWF0aC5tYXgoMjUwLCAxMDAwIC0gZXJyTXMgKiAxMiAtIHRoaXMubG9ja3VwQ291bnRUaGlzTGV2ZWwgKiAxMjAgKyAodGhpcy5sZXZlbC5oYXNCbGFja291dCA/IDI1MCA6IDApKTtcblxuICAgIGNvbnN0IHByZXYgPSB0aGlzLnNhdmVEYXRhLnJlY29yZHNbdGhpcy5sZXZlbC5pZF07XG4gICAgY29uc3QgYmVzdFNjb3JlID0gTWF0aC5tYXgocHJldj8uYmVzdFNjb3JlID8/IDAsIGxldmVsU2NvcmUpO1xuICAgIGNvbnN0IGJlc3RTdGFycyA9IE1hdGgubWF4KHByZXY/LnN0YXJzID8/IDAsIHN0YXJzKTtcbiAgICBjb25zdCBiZXN0RXJyb3JNcyA9IE1hdGgubWluKHByZXY/LmJlc3RFcnJvck1zID8/IDk5OSwgZXJyTXMpO1xuXG4gICAgdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RoaXMubGV2ZWwuaWRdID0ge1xuICAgICAgc3RhcnM6IGJlc3RTdGFycyxcbiAgICAgIGJlc3RFcnJvck1zLFxuICAgICAgYmVzdFNjb3JlLFxuICAgIH07XG5cbiAgICAvLyBSZWNvbXB1dGUgdG90YWwgc2NvcmUgJiB1bmxvY2tlZCBsZXZlbFxuICAgIHRoaXMuc2F2ZURhdGEudG90YWxTY29yZSA9IE9iamVjdC52YWx1ZXModGhpcy5zYXZlRGF0YS5yZWNvcmRzKS5yZWR1Y2UoKGFjYywgcikgPT4gYWNjICsgci5iZXN0U2NvcmUsIDApO1xuICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCwgdGhpcy5sZXZlbC5pZCArIDEpKTtcblxuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHRoaXMuc2F2ZURhdGEpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICB0aGlzLnJlZnJlc2hTdGFnZUhlYWRlcigpO1xuXG4gICAgdGhpcy5vcGVuQ29tcGxldGVNb2RhbChmYWxzZSwgc3RhcnMsIGVyck1zLCBsZXZlbFNjb3JlKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbXBsZXRlTW9kYWwocmVsYXlvdXRPbmx5OiBib29sZWFuLCBzdGFycyA9IDMsIGVyck1zID0gMCwgZWFybmVkU2NvcmUgPSAwKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSAnY29tcGxldGUnO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3MDA7XG4gICAgY29uc3QgcmVjID0gdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RoaXMubGV2ZWwuaWRdO1xuICAgIGNvbnN0IHNob3dTdGFycyA9IHJlbGF5b3V0T25seSA/IChyZWM/LnN0YXJzID8/IDMpIDogc3RhcnM7XG4gICAgY29uc3Qgc2hvd0VyciA9IHJlbGF5b3V0T25seSA/IChyZWM/LmJlc3RFcnJvck1zID8/IDApIDogZXJyTXM7XG4gICAgY29uc3Qgc2hvd1Njb3JlID0gcmVsYXlvdXRPbmx5ID8gKHJlYz8uYmVzdFNjb3JlID8/IDApIDogZWFybmVkU2NvcmU7XG5cbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBkMDcwNCwgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBjdyA9IE1hdGgubWluKDUwMCwgdyAtIDM2KTtcbiAgICBjb25zdCBjaCA9IGNvbXBhY3QgPyBNYXRoLm1pbigzMTAsIGggLSAyOCkgOiAzNDA7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgyMTEzMGEsIDAuOTgpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY3cgLyAyLCBjeSAtIGNoIC8gMiwgY3csIGNoLCAxNCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgMHhlOGI5NTQsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjdyAvIDIsIGN5IC0gY2ggLyAyLCBjdywgY2gsIDE0KTtcblxuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjaCAvIDIgKyAzNCwgaXNGaW5hbCA/ICdBTEwgQ09MT05JRVMgU1lOQ0hST05JWkVEIScgOiAnQ0xPQ0sgQ0FMSUJSQVRFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTU5NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhclN0ciA9ICdcdTI2MDUnLnJlcGVhdChzaG93U3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzaG93U3RhcnMpO1xuICAgIGNvbnN0IHN0YXJzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNoIC8gMiArIDc2LCBzdGFyU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyOHB4JyA6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMjU3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0YXJnZXRMID0gY29tcHV0ZVRhcmdldExlbmd0aCh0aGlzLmxldmVsLmdyYXZpdHkpO1xuICAgIGNvbnN0IGRldGFpbHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIDQsXG4gICAgICAgIGAke3RoaXMubGV2ZWwubmFtZX0gKCR7dGhpcy5sZXZlbC5jb2xvbnl9KVxcbmAgK1xuICAgICAgICAgIGBUaW1pbmcgRXJyb3I6IFx1MDBCMSR7c2hvd0Vycn0gbXMgICBcdTAwQjcgICBTY29yZTogKyR7c2hvd1Njb3JlfVxcbmAgK1xuICAgICAgICAgIGBJZGVhbCBMZW5ndGg6IEwgPSAke3RhcmdldEwudG9GaXhlZCgzKX0gbSAgYXQgIGcgPSAke3RoaXMubGV2ZWwuZ3Jhdml0eS50b0ZpeGVkKDIpfSBtL3NcdTAwQjJgLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmMmRmYzAnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2ggLyAyIC0gNDQ7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMubWFrZU1vZGFsQnV0dG9uKFxuICAgICAgY3ggKyA4OCxcbiAgICAgIGJ0blksXG4gICAgICAxNTQsXG4gICAgICA0NCxcbiAgICAgIGlzRmluYWwgPyAnUExBWSBBR0FJTicgOiAnTkVYVCBDT0xPTlknLFxuICAgICAgdHJ1ZSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3VpX2NsaWNrJywgMC42NSk7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IGlzRmluYWwgPyAwIDogdGhpcy5sZXZlbEluZGV4ICsgMSB9KTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgY29uc3QgcmVwbGF5QnRuID0gdGhpcy5tYWtlTW9kYWxCdXR0b24oY3ggLSA4OCwgYnRuWSwgMTQwLCA0NCwgJ1JFUExBWScsIGZhbHNlLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCgndWlfY2xpY2snLCAwLjY1KTtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtkaW1tZXIsIGNhcmQsIGhlYWRpbmcsIHN0YXJzVHh0LCBkZXRhaWxzLCBuZXh0QnRuLCByZXBsYXlCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNvbG9uaWVzTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSAnY29sb25pZXMnO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA3NjA7XG5cbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBkMDcwNCwgMC43Nikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBjdyA9IE1hdGgubWluKDY4MCwgdyAtIDMyKTtcbiAgICBjb25zdCBjaCA9IE1hdGgubWluKGNvbXBhY3QgPyAzNDAgOiA0MjAsIGggLSAyNCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgxZjEyMDksIDAuOTgpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY3cgLyAyLCBjeSAtIGNoIC8gMiwgY3csIGNoLCAxNCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgMHhkNGEyNDYsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjdyAvIDIsIGN5IC0gY2ggLyAyLCBjdywgY2gsIDE0KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNoIC8gMiArIDI4LCAnT0ZGLVdPUkxEIENMT0NLVE9XRVJTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmUzYTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKFtkaW1tZXIsIGNhcmQsIHRpdGxlXSk7XG5cbiAgICBjb25zdCBjb2xzID0gMztcbiAgICBjb25zdCByb3dzID0gMjtcbiAgICBjb25zdCBjZWxsVyA9IE1hdGguZmxvb3IoKGN3IC0gNDgpIC8gY29scyk7XG4gICAgY29uc3QgY2VsbEggPSBNYXRoLmZsb29yKChjaCAtIDEyNikgLyByb3dzKTtcbiAgICBjb25zdCBzdGFydFggPSBjeCAtIGN3IC8gMiArIDI0ICsgY2VsbFcgLyAyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGN5IC0gY2ggLyAyICsgNjQgKyBjZWxsSCAvIDI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IExFVkVMUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbHYgPSBMRVZFTFNbaV07XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBjb2wgKiBjZWxsVztcbiAgICAgIGNvbnN0IGJ5ID0gc3RhcnRZICsgcm93ICogY2VsbEg7XG4gICAgICBjb25zdCByZWMgPSB0aGlzLnNhdmVEYXRhLnJlY29yZHNbbHYuaWRdO1xuICAgICAgY29uc3Qgc3RhcnMgPSByZWM/LnN0YXJzID8/IDA7XG5cbiAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmFkZC5jb250YWluZXIoYngsIGJ5KTtcbiAgICAgIGNvbnN0IHRnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJ3ID0gY2VsbFcgLSAxMjtcbiAgICAgIGNvbnN0IGJoID0gY2VsbEggLSAxMjtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGkgPT09IHRoaXMubGV2ZWxJbmRleDtcbiAgICAgIHRnLmZpbGxTdHlsZShpc0N1cnJlbnQgPyAweDQ1MmExMiA6IDB4MmIxOTBkLCAxKTtcbiAgICAgIHRnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICAgIHRnLmxpbmVTdHlsZSgyLCBpc0N1cnJlbnQgPyAweGZmZGY3YSA6IDB4OWM3MDMxLCAxKTtcbiAgICAgIHRnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuXG4gICAgICBjb25zdCBuYW1lVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLWJoIC8gMiArIChjb21wYWN0ID8gMTggOiAyNCksIGAke2x2LmlkfS4gJHtsdi5jb2xvbnl9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZiZTNhNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgZ3JhdlR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGBnID0gJHtsdi5ncmF2aXR5LnRvRml4ZWQoMil9IG0vc1x1MDBCMiR7bHYuaGFzQmxhY2tvdXQgPyAnIFx1MDBCNyBcdTI2QTEnIDogJyd9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDliNzc4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzdGFyVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgYmggLyAyIC0gKGNvbXBhY3QgPyAxNiA6IDIyKSwgJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMjU3JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgYncsIGJoLCAweGZmZmZmZiwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNjUpO1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiBpIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRpbGUuYWRkKFt0ZywgbmFtZVR4dCwgZ3JhdlR4dCwgc3RhclR4dCwgaGl0XSk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZCh0aWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMubWFrZU1vZGFsQnV0dG9uKGN4LCBjeSArIGNoIC8gMiAtIDMwLCAxNDAsIDM4LCAnQ0xPU0UnLCBmYWxzZSwgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngoJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgICB0aGlzLm1vZGFsT3BlbiA9ICdub25lJztcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoY2xvc2VCdG4pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlTW9kYWxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgcHJpbWFyeTogYm9vbGVhbixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUocHJpbWFyeSA/IDB4ZjJjMjUyIDogMHgzODIyMTIsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBwcmltYXJ5ID8gMHhmZmYyYmQgOiAweGI1ODQzOCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG5cbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHByaW1hcnkgPyAnIzIzMTIwNicgOiAnI2Y4ZTBhNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIHcsIGgsIDB4ZmZmZmZmLCAwLjAwMSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcbiAgICBjLmFkZChbZywgdCwgaGl0XSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHBlcmlvZCA9IGNvbXB1dGVQZXJpb2QodGhpcy5yb2RMZW5ndGgsIHRoaXMubGV2ZWwuZ3Jhdml0eSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMubGV2ZWxDb21wbGV0ZSA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy5zYXZlRGF0YS50b3RhbFNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbE5hbWU6IGAke3RoaXMubGV2ZWwubmFtZX0gKCR7dGhpcy5sZXZlbC5jb2xvbnl9KWAsXG4gICAgICBncmF2aXR5OiB0aGlzLmxldmVsLmdyYXZpdHksXG4gICAgICByb2RMZW5ndGg6IE51bWJlcih0aGlzLnJvZExlbmd0aC50b0ZpeGVkKDQpKSxcbiAgICAgIHRhcmdldExlbmd0aDogTnVtYmVyKGNvbXB1dGVUYXJnZXRMZW5ndGgodGhpcy5sZXZlbC5ncmF2aXR5KS50b0ZpeGVkKDQpKSxcbiAgICAgIGJvYk1hc3NLZzogQk9CX09QVElPTlNbdGhpcy5ib2JJZF0ubWFzc0tnLFxuICAgICAgcGVyaW9kU2VjOiBOdW1iZXIocGVyaW9kLnRvRml4ZWQoNCkpLFxuICAgICAgcGVyaW9kRXJyb3JTZWM6IE51bWJlcigocGVyaW9kIC0gVEFSR0VUX1BFUklPRF9TRUMpLnRvRml4ZWQoNCkpLFxuICAgICAgY2FsaWJyYXRpbmc6IHRoaXMuY2FsaWJyYXRpbmcsXG4gICAgICBiZWF0c0xvY2tlZDogdGhpcy5iZWF0c0xvY2tlZCxcbiAgICAgIGdlYXJMb2NrZWRVcDogdGhpcy5nZWFyTG9ja2VkVXAsXG4gICAgICBibGFja291dEFjdGl2ZTogdGhpcy5ibGFja291dEFjdGl2ZSxcbiAgICAgIGxldmVsQ29tcGxldGU6IHRoaXMubGV2ZWxDb21wbGV0ZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuaG9yb2xvZ2lzdD8ueCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmhvcm9sb2dpc3Q/LnkgPz8gMCksXG4gICAgICAgIGJvYklkOiB0aGlzLmJvYklkLFxuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lLnNldExlbmd0aCA9IChtOiBudW1iZXIpID0+IHRoaXMuc2V0Um9kTGVuZ3RoKG0pO1xuICAgIHdpbmRvdy5nYW1lLnNldEJvYiA9IChpZDogbnVtYmVyKSA9PiB0aGlzLnNlbGVjdEJvYihpZCk7XG4gICAgd2luZG93LmdhbWUuZW5nYWdlQ2FsaWJyYXRpb24gPSAoKSA9PiB0aGlzLmVuZ2FnZUNhbGlicmF0aW9uKCk7XG4gICAgd2luZG93LmdhbWUuc3RhcnRMZXZlbCA9IChpZHg6IG51bWJlcikgPT4gdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogaWR4IH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sb0JBQW9CO0FBRTFCLE1BQU0sY0FBMkI7QUFBQSxJQUN0QztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osT0FBTztBQUFBLE1BQ1AsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osT0FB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QUFHO0FBQzdDLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBVyxlQUFlLEVBQUU7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFjO0FBQ1osWUFBTSxTQUFTLEtBQUssTUFBTSxVQUFVLElBQUk7QUFDeEMsaUJBQVcsS0FBSyxPQUFRLEdBQUUsTUFBTSxNQUFNO0FBQUEsSUFDeEM7QUFBQSxJQUNBLFNBQWU7QUFDYixZQUFNLFNBQVMsS0FBSyxNQUFNLFVBQVUsS0FBSztBQUN6QyxpQkFBVyxLQUFLLFFBQVE7QUFDdEIsWUFBSSxFQUFFLE1BQU0sU0FBUyxFQUFHLEdBQUUsTUFBTSxPQUFPO0FBQUEsTUFDekM7QUFBQSxJQUNGO0FBQUEsRUFDRjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
