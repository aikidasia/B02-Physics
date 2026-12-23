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

  // ../tmp/pf-build-phaser-shim-bCFpH7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bCFpH7/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var TANK_LENGTH = 720;
  var TANK_HALF_HEIGHT = 110;
  var FREQ_MIN = 0.5;
  var FREQ_MAX = 3;
  var AMP_MIN = 10;
  var AMP_MAX = 100;
  var LEVELS = [
    {
      id: 1,
      title: "Amplitude Calibration",
      subtitle: "Control wave height (A) without changing speed",
      medium: "water",
      waveSpeed: 240,
      rimLimit: 88,
      initialFrequency: 1.2,
      initialAmplitude: 20,
      phaseToleranceRad: 0.36,
      hint: "Raise Amplitude (A) so crests vault the hurdle, hit the buoy gate, and duck under the beam.",
      takeaway: "Amplitude (A) controls wave height and energy (E \u221D A\xB2) without changing wave speed.",
      gates: [
        { id: "g1", x: 340, kind: "crest", minA: 42, maxA: 64 }
      ],
      hurdles: [
        { x: 340, topY: 32, width: 34 }
      ],
      beams: [
        { x: 540, bottomY: 70, width: 36 }
      ]
    },
    {
      id: 2,
      title: "Wavelength Spacing",
      subtitle: "Tune frequency (f) to match \u03BB = v / f",
      medium: "water",
      waveSpeed: 240,
      rimLimit: 88,
      initialFrequency: 0.7,
      initialAmplitude: 52,
      phaseToleranceRad: 0.34,
      hint: "Gate spacing is 200 px. Increase Frequency (f) to shorten wavelength \u03BB = v/f until both gates lock.",
      takeaway: "At constant wave speed v, increasing frequency f shortens wavelength \u03BB = v / f.",
      gates: [
        { id: "g1", x: 200, kind: "crest", minA: 40, maxA: 68 },
        { id: "g2", x: 400, kind: "crest", minA: 40, maxA: 68 }
      ],
      hurdles: [
        { x: 200, topY: 30, width: 32 }
      ],
      beams: [
        { x: 580, bottomY: 74, width: 36 }
      ]
    },
    {
      id: 3,
      title: "Crest & Trough Weave",
      subtitle: "Sync crests over hurdles and troughs under beams",
      medium: "water",
      waveSpeed: 240,
      rimLimit: 88,
      initialFrequency: 1.65,
      initialAmplitude: 28,
      phaseToleranceRad: 0.34,
      hint: "Gates alternate CREST \u25B2 and TROUGH \u25BC every 120 px (\u03BB/2 = 120 px \u2192 \u03BB = 240 px). Tune f and A!",
      takeaway: "Crests and troughs are separated by half a wavelength (\u03BB/2), reversing phase by 180\xB0.",
      gates: [
        { id: "g1", x: 180, kind: "crest", minA: 42, maxA: 62 },
        { id: "g2", x: 300, kind: "trough", minA: 42, maxA: 62 },
        { id: "g3", x: 420, kind: "crest", minA: 42, maxA: 62 }
      ],
      hurdles: [
        { x: 180, topY: 34, width: 32 }
      ],
      beams: [
        { x: 300, bottomY: 66, width: 36 }
      ]
    },
    {
      id: 4,
      title: "Narrow Corridor",
      subtitle: "Manage energy (E \u221D A\xB2) and prevent overflow",
      medium: "water",
      waveSpeed: 240,
      rimLimit: 84,
      initialFrequency: 0.85,
      initialAmplitude: 74,
      phaseToleranceRad: 0.32,
      hint: "Lower A to stop beam splashes, then raise f so \u03BB = 160 px (80 px half-wave gate spacing).",
      takeaway: "Doubling amplitude quadruples wave energy (E \u221D A\xB2), risking collisions and tank overflow.",
      gates: [
        { id: "g1", x: 180, kind: "crest", minA: 42, maxA: 55 },
        { id: "g2", x: 260, kind: "trough", minA: 42, maxA: 55 },
        { id: "g3", x: 340, kind: "crest", minA: 42, maxA: 55 }
      ],
      hurdles: [
        { x: 180, topY: 38, width: 32 }
      ],
      beams: [
        { x: 500, bottomY: 59, width: 38 }
      ]
    },
    {
      id: 5,
      title: "Tension Rope Lab",
      subtitle: "Faster medium (v = 300 px/s) shifts wavelength",
      medium: "rope",
      waveSpeed: 300,
      rimLimit: 88,
      initialFrequency: 1.2,
      initialAmplitude: 32,
      phaseToleranceRad: 0.32,
      hint: "Wave speed is now v = 300 px/s! Match 150 px crest spacing using f = v / \u03BB = 300 / 150.",
      takeaway: "Wave speed v depends on the medium; a faster medium stretches \u03BB longer at the same frequency.",
      gates: [
        { id: "g1", x: 160, kind: "crest", minA: 46, maxA: 64 },
        { id: "g2", x: 310, kind: "crest", minA: 46, maxA: 64 },
        { id: "g3", x: 460, kind: "crest", minA: 46, maxA: 64 }
      ],
      hurdles: [
        { x: 310, topY: 40, width: 32 }
      ],
      beams: [
        { x: 600, bottomY: 68, width: 36 }
      ]
    },
    {
      id: 6,
      title: "Harmonic Gauntlet",
      subtitle: "Full-tank multi-gate resonance calibration",
      medium: "water",
      waveSpeed: 240,
      rimLimit: 86,
      initialFrequency: 0.9,
      initialAmplitude: 30,
      phaseToleranceRad: 0.3,
      hint: "Alternating gates every 60 px (\u03BB = 120 px \u2192 f = 2.00 Hz) with tight 44\u201356 px vertical clearance.",
      takeaway: "Mastering both f (wavelength) and A (energy/height) unlocks precision wave engineering!",
      gates: [
        { id: "g1", x: 150, kind: "crest", minA: 44, maxA: 56 },
        { id: "g2", x: 210, kind: "trough", minA: 44, maxA: 56 },
        { id: "g3", x: 270, kind: "crest", minA: 44, maxA: 56 },
        { id: "g4", x: 330, kind: "trough", minA: 44, maxA: 56 },
        { id: "g5", x: 390, kind: "crest", minA: 44, maxA: 56 }
      ],
      hurdles: [
        { x: 150, topY: 40, width: 30 },
        { x: 390, topY: 40, width: 30 }
      ],
      beams: [
        { x: 210, bottomY: 60, width: 34 },
        { x: 540, bottomY: 60, width: 36 }
      ]
    }
  ];

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "wave_tank_sculptor_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var GRADE_RANK = { S: 4, A: 3, B: 2, C: 1 };
  function cloneDefault() {
    return {
      schemaVersion: 1,
      unlockedLevel: 1,
      bestGrades: {},
      bestScores: {},
      muted: false
    };
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") return cloneDefault();
    const obj = raw;
    const bestGrades = {};
    if (obj.bestGrades && typeof obj.bestGrades === "object") {
      for (const [k, v] of Object.entries(obj.bestGrades)) {
        const id = Number(k);
        if (Number.isFinite(id) && (v === "S" || v === "A" || v === "B" || v === "C")) {
          bestGrades[id] = v;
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
      unlockedLevel: typeof obj.unlockedLevel === "number" && Number.isFinite(obj.unlockedLevel) ? Math.max(1, Math.floor(obj.unlockedLevel)) : 1,
      bestGrades,
      bestScores,
      muted: Boolean(obj.muted)
    };
  }
  var PlatformAdapter = class {
    cached = cloneDefault();
    autoSaveUnsub = null;
    get save() {
      return this.cached;
    }
    async load() {
      try {
        const pfStorage = window.pillowfort?.storage;
        if (pfStorage) {
          const raw = await Promise.race([
            pfStorage.get(STORAGE_KEY, null),
            new Promise((resolve) => setTimeout(() => resolve(null), 600))
          ]);
          this.cached = sanitizeSave(raw);
        } else {
          let str = null;
          try {
            str = window.localStorage.getItem(STORAGE_KEY);
          } catch {
            str = memoryFallback.get(STORAGE_KEY) ?? null;
          }
          this.cached = str ? sanitizeSave(JSON.parse(str)) : cloneDefault();
        }
      } catch {
        this.cached = cloneDefault();
      }
      this.registerAutoSave();
      return this.cached;
    }
    registerAutoSave() {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.onAutoSave && !this.autoSaveUnsub) {
        this.autoSaveUnsub = pfStorage.onAutoSave(
          () => ({ [STORAGE_KEY]: this.cached }),
          { intervalMs: 12e3 }
        );
      }
    }
    async persist() {
      try {
        const pfStorage = window.pillowfort?.storage;
        if (pfStorage) {
          await pfStorage.set(STORAGE_KEY, this.cached);
        } else {
          const serialized = JSON.stringify(this.cached);
          try {
            window.localStorage.setItem(STORAGE_KEY, serialized);
          } catch {
            memoryFallback.set(STORAGE_KEY, serialized);
          }
        }
      } catch {
      }
    }
    recordLevelWin(levelId, grade, score, totalLevels) {
      const prevGrade = this.cached.bestGrades[levelId];
      if (!prevGrade || GRADE_RANK[grade] > GRADE_RANK[prevGrade]) {
        this.cached.bestGrades[levelId] = grade;
      }
      const prevScore = this.cached.bestScores[levelId] ?? 0;
      if (score > prevScore) {
        this.cached.bestScores[levelId] = score;
      }
      if (levelId >= this.cached.unlockedLevel && levelId < totalLevels) {
        this.cached.unlockedLevel = levelId + 1;
      }
      void this.persist();
    }
    setMuted(muted) {
      this.cached.muted = muted;
      void this.persist();
    }
    getTotalScore() {
      return Object.values(this.cached.bestScores).reduce((sum, s) => sum + s, 0);
    }
  };
  var platform = new PlatformAdapter();

  // src/audio.ts
  var SoundManager = class {
    soundMgr = null;
    bgm = null;
    muted = false;
    unlocked = false;
    lastSplashTime = 0;
    lastClickTime = 0;
    init(scene) {
      this.soundMgr = scene.sound;
      this.muted = platform.save.muted;
      if (this.soundMgr) {
        this.soundMgr.mute = this.muted;
      }
    }
    unlockAndStartBgm(scene) {
      if (!scene.sound) return;
      this.soundMgr = scene.sound;
      this.soundMgr.mute = this.muted;
      this.unlocked = true;
      try {
        const ctx = scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          void ctx.resume();
        }
      } catch {
      }
      if (!this.bgm && scene.cache.audio.exists("bgm_lab")) {
        try {
          this.bgm = scene.sound.add("bgm_lab", { loop: true, volume: 0.28 });
          this.bgm.play();
        } catch {
          this.bgm = null;
        }
      } else if (this.bgm && !this.bgm.isPlaying) {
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
      platform.setMuted(this.muted);
      return this.muted;
    }
    playClick() {
      if (!this.unlocked || this.muted || !this.soundMgr) return;
      const now = performance.now();
      if (now - this.lastClickTime < 55) return;
      this.lastClickTime = now;
      this.safePlay("sfx_click", 0.35);
    }
    playGatePing() {
      if (!this.unlocked || this.muted || !this.soundMgr) return;
      this.safePlay("sfx_gate_ping", 0.45);
    }
    playTuningFork() {
      if (!this.unlocked || this.muted || !this.soundMgr) return;
      this.safePlay("sfx_tuning_fork", 0.62);
    }
    playLevelWin() {
      if (!this.unlocked || this.muted || !this.soundMgr) return;
      this.safePlay("sfx_level_win", 0.68);
    }
    playSplash() {
      if (!this.unlocked || this.muted || !this.soundMgr) return;
      const now = performance.now();
      if (now - this.lastSplashTime < 420) return;
      this.lastSplashTime = now;
      this.safePlay("sfx_splash", 0.42);
    }
    safePlay(key, volume) {
      if (!this.soundMgr) return;
      try {
        this.soundMgr.play(key, { volume });
      } catch {
      }
    }
  };
  var audio = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(340, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, barW, 10, 732221);
      const barFill = this.add.rectangle(width / 2 - barW / 2, height / 2 + 24, 2, 10, 3729663).setOrigin(0, 0.5);
      this.add.text(width / 2, height / 2 - 14, "INITIALIZING WAVE TANK LAB...", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#8cf4ff"
      }).setOrigin(0.5);
      this.load.on("progress", (v) => {
        barFill.width = Math.max(4, barW * v);
      });
      this.load.image("lab_backdrop", "assets/backgrounds/lab_backdrop.png");
      this.load.image("researcher", "assets/sprites/researcher.png");
      this.load.image("paddle_wheel", "assets/sprites/paddle_wheel.png");
      this.load.image("buoy_yellow", "assets/sprites/buoy_yellow.png");
      this.load.image("hurdle_baffle", "assets/sprites/hurdle_baffle.png");
      this.load.image("beam_overhead", "assets/sprites/beam_overhead.png");
      this.load.audio("bgm_lab", "assets/audio/bgm_lab.mp3");
      this.load.audio("sfx_tuning_fork", "assets/audio/sfx_tuning_fork.wav");
      this.load.audio("sfx_level_win", "assets/audio/sfx_level_win.wav");
      this.load.audio("sfx_splash", "assets/audio/sfx_splash.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_gate_ping", "assets/audio/sfx_gate_ping.wav");
    }
    create() {
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 400))
      ]) : Promise.resolve();
      void Promise.all([fontsReady, platform.load()]).finally(() => {
        audio.init(this);
        this.scene.start("TitleScene");
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/physics.ts
  function computeWavelength(waveSpeed, frequency) {
    return waveSpeed / Math.max(0.1, frequency);
  }
  function computeWaveEnergy(amplitude) {
    const norm = amplitude / 10;
    return norm * norm;
  }
  function wrapAngle(rad) {
    let a = (rad + Math.PI) % (2 * Math.PI);
    if (a < 0) a += 2 * Math.PI;
    return a - Math.PI;
  }
  function evaluateWaveY(x, amplitude, wavelength, phase, frontX) {
    if (x > frontX + 24) return 0;
    const paddleRamp = Math.min(1, Math.max(0, x / 28));
    const frontEnv = x <= frontX - 24 ? 1 : Math.max(0, Math.min(1, (frontX + 24 - x) / 48));
    return amplitude * paddleRamp * frontEnv * Math.sin(2 * Math.PI * x / wavelength - phase);
  }
  function evaluateWaveSlope(x, amplitude, wavelength, phase, frontX) {
    if (x > frontX) return 0;
    const k = 2 * Math.PI / wavelength;
    return amplitude * k * Math.cos(k * x - phase);
  }
  function evaluateTankState(level, frequency, amplitude) {
    const wavelength = computeWavelength(level.waveSpeed, frequency);
    const energy = computeWaveEnergy(amplitude);
    const overflowing = amplitude > level.rimLimit;
    const collidingHurdleIndices = [];
    level.hurdles.forEach((h, idx) => {
      if (amplitude <= h.topY + 1) {
        collidingHurdleIndices.push(idx);
      }
    });
    const hurdleColliding = collidingHurdleIndices.length > 0;
    const collidingBeamIndices = [];
    level.beams.forEach((b, idx) => {
      if (amplitude >= b.bottomY - 1) {
        collidingBeamIndices.push(idx);
      }
    });
    const beamColliding = collidingBeamIndices.length > 0;
    const refGate = level.gates[0];
    const refTargetPhase = refGate ? refGate.kind === "crest" ? Math.PI / 2 : -Math.PI / 2 : Math.PI / 2;
    const gateResults = level.gates.map((gate, index) => {
      const ampOk = amplitude >= gate.minA && amplitude <= gate.maxA;
      if (index === 0 || level.gates.length <= 1) {
        return {
          id: gate.id,
          ampOk,
          phaseOk: true,
          satisfied: ampOk && !overflowing && !hurdleColliding && !beamColliding,
          phaseErrorRad: 0,
          wavelengthHint: 0
        };
      }
      const dx = gate.x - refGate.x;
      const expectedPhaseDelta = (gate.kind === "crest" ? Math.PI / 2 : -Math.PI / 2) - refTargetPhase;
      const actualPhaseDelta = 2 * Math.PI * dx / wavelength;
      const err = wrapAngle(actualPhaseDelta - expectedPhaseDelta);
      const phaseOk = Math.abs(err) <= level.phaseToleranceRad;
      const wavelengthHint = phaseOk ? 0 : err < 0 ? 1 : -1;
      return {
        id: gate.id,
        ampOk,
        phaseOk,
        satisfied: ampOk && phaseOk && !overflowing && !hurdleColliding && !beamColliding,
        phaseErrorRad: err,
        wavelengthHint
      };
    });
    const gatesSatisfied = gateResults.filter((g) => g.satisfied).length;
    const totalGates = gateResults.length;
    const allSatisfied = gatesSatisfied === totalGates && !overflowing && !hurdleColliding && !beamColliding;
    let statusMessage = "Tune f and A to align all buoy gates";
    let statusSeverity = "info";
    if (overflowing) {
      statusMessage = "OVERFLOW! Lower Amplitude (A) to save energy";
      statusSeverity = "error";
    } else if (beamColliding) {
      statusMessage = "BEAM STRIKE! Lower Amplitude (A) to duck under";
      statusSeverity = "error";
    } else if (hurdleColliding) {
      statusMessage = "HURDLE BLOCK! Raise Amplitude (A) to vault over";
      statusSeverity = "warn";
    } else if (allSatisfied) {
      statusMessage = "RESONANCE ALIGNED \u2014 Hold steady to lock!";
      statusSeverity = "ok";
    } else {
      const ampFailed = gateResults.find((g) => !g.ampOk);
      const phaseFailed = gateResults.find((g) => !g.phaseOk);
      if (ampFailed) {
        const gateDef = level.gates.find((g) => g.id === ampFailed.id);
        if (amplitude < gateDef.minA) {
          statusMessage = `Crests too low \u2014 raise Amplitude above ${gateDef.minA} px`;
        } else {
          statusMessage = `Crests too high \u2014 lower Amplitude below ${gateDef.maxA} px`;
        }
        statusSeverity = "warn";
      } else if (phaseFailed) {
        if (phaseFailed.wavelengthHint === 1) {
          statusMessage = "Wavelength \u03BB too long \u2014 increase Frequency (f)";
        } else {
          statusMessage = "Wavelength \u03BB too short \u2014 decrease Frequency (f)";
        }
        statusSeverity = "info";
      }
    }
    return {
      wavelength,
      energy,
      gateResults,
      gatesSatisfied,
      totalGates,
      hurdleColliding,
      collidingHurdleIndices,
      beamColliding,
      collidingBeamIndices,
      overflowing,
      allSatisfied,
      statusMessage,
      statusSeverity
    };
  }
  function computeGrade(energyIntegrity) {
    if (energyIntegrity >= 90) return "S";
    if (energyIntegrity >= 75) return "A";
    if (energyIntegrity >= 55) return "B";
    return "C";
  }
  function gradeToScore(grade, energyIntegrity) {
    const base = grade === "S" ? 1e3 : grade === "A" ? 800 : grade === "B" ? 600 : 400;
    return Math.round(base + energyIntegrity * 5);
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bgImage;
    researcher;
    paddleWheel;
    buoys = [];
    waveGfx;
    tankGfx;
    uiContainer;
    phase = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.phase = 0;
    }
    create() {
      const { width, height } = this.scale;
      this.bgImage = this.add.image(width / 2, height / 2, "lab_backdrop");
      this.tankGfx = this.add.graphics();
      this.waveGfx = this.add.graphics();
      this.researcher = this.add.image(0, 0, "researcher").setOrigin(0.5, 1);
      this.paddleWheel = this.add.image(0, 0, "paddle_wheel").setOrigin(0.5, 0.5);
      this.buoys = [
        this.add.image(0, 0, "buoy_yellow").setOrigin(0.5, 0.62),
        this.add.image(0, 0, "buoy_yellow").setOrigin(0.5, 0.62),
        this.add.image(0, 0, "buoy_yellow").setOrigin(0.5, 0.62)
      ];
      this.uiContainer = this.add.container(0, 0);
      this.buildLayout(width, height);
      const onResize = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.buildLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.launchGame(0));
      this.input.keyboard?.on("keydown-SPACE", () => this.launchGame(0));
      this.syncWindowGame();
    }
    syncWindowGame() {
      if (!window.game) return;
      window.game.state.screen = "title";
      window.game.state.score = platform.getTotalScore();
      window.game.state.level = 1;
      window.game.state.totalLevels = LEVELS.length;
    }
    buildLayout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale).setTint(8960204);
      const compact = h < 480 || w < 700;
      const tankLeft = Math.max(compact ? 95 : 155, w * 0.14);
      const tankRight = w - Math.max(24, w * 0.05);
      const tankBottom = h - (compact ? 18 : 34);
      const tankHeight = Math.min(compact ? 150 : 250, h * 0.38);
      const tankTop = tankBottom - tankHeight;
      const waterlineY = tankTop + tankHeight * 0.52;
      const researcherH = Math.min(compact ? 160 : 250, h * 0.42);
      this.researcher.setScale(researcherH / 320).setPosition(tankLeft * 0.46, tankBottom + 4);
      const wheelSize = Math.min(compact ? 62 : 96, tankHeight * 0.48);
      this.paddleWheel.setScale(wheelSize / 256).setPosition(tankLeft + wheelSize * 0.12, waterlineY);
      const buoyScale = Math.min(compact ? 0.15 : 0.22, tankHeight / 1050);
      this.buoys.forEach((b) => b.setScale(buoyScale));
      this.tankGfx.clear();
      this.tankGfx.fillStyle(202790, 0.52);
      this.tankGfx.fillRoundedRect(tankLeft, tankTop, tankRight - tankLeft, tankHeight, 10);
      this.tankGfx.lineStyle(3, 3991807, 0.65);
      this.tankGfx.strokeRoundedRect(tankLeft, tankTop, tankRight - tankLeft, tankHeight, 10);
      this.tankGfx.lineStyle(1, 8320767, 0.28);
      this.tankGfx.lineBetween(tankLeft + 8, waterlineY, tankRight - 8, waterlineY);
      this.uiContainer.removeAll(true);
      const centerX = w / 2;
      const titleY = compact ? h * 0.22 : h * 0.25;
      const plateW = Math.min(w - 32, compact ? 540 : 660);
      const plateH = compact ? 165 : 225;
      const plateGfx = this.add.graphics();
      plateGfx.fillStyle(268841, 0.84);
      plateGfx.fillRoundedRect(centerX - plateW / 2, titleY - plateH * 0.36, plateW, plateH, 16);
      plateGfx.lineStyle(2, 3007231, 0.72);
      plateGfx.strokeRoundedRect(centerX - plateW / 2, titleY - plateH * 0.36, plateW, plateH, 16);
      plateGfx.lineStyle(3, 16766269, 0.9);
      const lx = centerX - plateW / 2 + 12;
      const rx = centerX + plateW / 2 - 12;
      const ty = titleY - plateH * 0.36 + 10;
      plateGfx.lineBetween(lx, ty, lx + 24, ty);
      plateGfx.lineBetween(rx - 24, ty, rx, ty);
      this.uiContainer.add(plateGfx);
      const badgeText = this.add.text(centerX, titleY - (compact ? 42 : 56), "MARINE HYDRODYNAMICS LAB \u2022 v = f\u03BB", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "12px" : "14px",
        fontStyle: "bold",
        color: "#ffd84d",
        letterSpacing: 1.5
      }).setOrigin(0.5);
      this.uiContainer.add(badgeText);
      const titleText = this.add.text(centerX, titleY - (compact ? 8 : 10), "WAVE TANK SCULPTOR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "34px" : "50px",
        fontStyle: "bold",
        color: "#e8fbff",
        stroke: "#042a3d",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiContainer.add(titleText);
      const subtitleText = this.add.text(
        centerX,
        titleY + (compact ? 26 : 36),
        "Tune Frequency (f) & Amplitude (A) to guide waves through buoy gates",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "14px" : "17px",
          color: "#9ee9f8",
          align: "center",
          wordWrap: { width: plateW - 36 }
        }
      ).setOrigin(0.5);
      this.uiContainer.add(subtitleText);
      const btnY = titleY + (compact ? 74 : 98);
      const btnW = compact ? 200 : 240;
      const btnH = compact ? 46 : 54;
      const startBtn = this.createLabButton(
        centerX,
        btnY,
        btnW,
        btnH,
        "START LAB",
        1358036,
        5829887,
        "#031a26",
        () => this.launchGame(0)
      );
      this.uiContainer.add(startBtn);
      const clearedCount = Object.keys(platform.save.bestGrades).length;
      if (clearedCount > 0) {
        const progText = this.add.text(
          centerX,
          btnY + (compact ? 34 : 42),
          `LABS CLEARED: ${clearedCount}/${LEVELS.length}  \u2022  TOTAL SCORE: ${platform.getTotalScore()}`,
          {
            fontFamily: "SpaceMono, monospace",
            fontSize: "12px",
            color: "#7ee6f5"
          }
        ).setOrigin(0.5);
        this.uiContainer.add(progText);
      }
      this.data.set("tankRect", {
        left: tankLeft,
        right: tankRight,
        top: tankTop,
        bottom: tankBottom,
        waterlineY,
        height: tankHeight
      });
    }
    createLabButton(x, y, w, h, label, fillColor, borderColor, textColor, onClick) {
      const container = this.add.container(x, y);
      const gfx = this.add.graphics();
      const draw = (hovered, pressed) => {
        gfx.clear();
        const col = pressed ? 955565 : hovered ? 3531002 : fillColor;
        gfx.fillStyle(col, 1);
        gfx.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
        gfx.lineStyle(2.5, borderColor, 1);
        gfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      };
      draw(false, false);
      const text = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: h > 48 ? "22px" : "18px",
        fontStyle: "bold",
        color: textColor
      }).setOrigin(0.5);
      container.add([gfx, text]);
      container.setSize(w, h);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerover", () => draw(true, false));
      container.on("pointerout", () => draw(false, false));
      container.on("pointerdown", () => {
        draw(true, true);
        onClick();
      });
      return container;
    }
    launchGame(levelIndex) {
      if (this.starting) return;
      this.starting = true;
      audio.unlockAndStartBgm(this);
      audio.playClick();
      this.scene.start("GameScene", { levelIndex });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepAnimation(dt);
    }
    stepAnimation(dt) {
      const freq = 1.1;
      const amp = 28;
      const lambda = 220;
      this.phase += 2 * Math.PI * freq * dt;
      this.paddleWheel.rotation += 2 * Math.PI * freq * dt * 0.45;
      const rect = this.data.get("tankRect");
      if (!rect) return;
      const tankW = rect.right - rect.left;
      const scaleY = rect.height / 210;
      this.waveGfx.clear();
      this.waveGfx.fillStyle(833752, 0.36);
      this.waveGfx.beginPath();
      this.waveGfx.moveTo(rect.left + 4, rect.bottom - 4);
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lx = t * 720;
        const sx = rect.left + 4 + t * (tankW - 8);
        const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
        const sy = rect.waterlineY - wy * scaleY;
        this.waveGfx.lineTo(sx, sy);
      }
      this.waveGfx.lineTo(rect.right - 4, rect.bottom - 4);
      this.waveGfx.closePath();
      this.waveGfx.fillPath();
      this.waveGfx.lineStyle(7, 2024447, 0.25);
      this.waveGfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lx = t * 720;
        const sx = rect.left + 4 + t * (tankW - 8);
        const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
        const sy = rect.waterlineY - wy * scaleY;
        if (i === 0) this.waveGfx.moveTo(sx, sy);
        else this.waveGfx.lineTo(sx, sy);
      }
      this.waveGfx.strokePath();
      this.waveGfx.lineStyle(3, 10287871, 0.95);
      this.waveGfx.strokePath();
      const buoyXs = [180, 380, 560];
      this.buoys.forEach((b, i) => {
        const lx = buoyXs[i];
        const t = lx / 720;
        const sx = rect.left + 4 + t * (tankW - 8);
        const wy = evaluateWaveY(lx, amp, lambda, this.phase, 900);
        const slope = evaluateWaveSlope(lx, amp, lambda, this.phase, 900);
        b.setPosition(sx, rect.waterlineY - wy * scaleY);
        b.setRotation(import_phaser2.default.Math.Clamp(-Math.atan(slope * 0.45), -0.35, 0.35));
      });
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser3.default.Scene {
    levelIndex = 0;
    level;
    // Wave state
    frequency = 1.2;
    amplitude = 24;
    phase = 0;
    frontX = 0;
    lockProgress = 0;
    energyIntegrity = 100;
    levelWon = false;
    winGrade = null;
    prevGateSatisfied = [];
    prevAllSatisfied = false;
    splashTimer = 0;
    hintFlashTimer = 0;
    // Interactive slider state
    activeSlider = null;
    modalOpen = "none";
    // Display objects
    bgImage;
    researcher;
    paddleWheel;
    tankBackGfx;
    waveGfx;
    tankFrontGfx;
    vfxGfx;
    sliderGfx;
    hurdleSprites = [];
    beamSprites = [];
    buoySprites = [];
    gateLabels = [];
    // Static & dynamic UI containers
    hudContainer;
    consoleContainer;
    overlayContainer;
    // Dynamic HUD texts
    txtLevelTitle;
    txtMediumBadge;
    txtFormula;
    txtEnergy;
    txtFreqVal;
    txtAmpVal;
    txtStatus;
    txtLockPct;
    txtHintBanner;
    txtMuteLabel;
    txtCaliper;
    // Keyboard cursors
    cursors;
    keyW;
    keyS;
    keyA;
    keyD;
    // Particles & ripples
    particles = [];
    ripples = [];
    layout;
    lastEval;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.levelIndex = Math.max(
        0,
        Math.min(LEVELS.length - 1, data?.levelIndex ?? 0)
      );
      this.level = LEVELS[this.levelIndex];
      this.frequency = this.level.initialFrequency;
      this.amplitude = this.level.initialAmplitude;
      this.phase = 0;
      this.frontX = 40;
      this.lockProgress = 0;
      this.energyIntegrity = 100;
      this.levelWon = false;
      this.winGrade = null;
      this.prevGateSatisfied = this.level.gates.map(() => false);
      this.prevAllSatisfied = false;
      this.splashTimer = 0;
      this.hintFlashTimer = 0;
      this.activeSlider = null;
      this.modalOpen = "none";
      this.particles = [];
      this.ripples = [];
      this.hurdleSprites = [];
      this.beamSprites = [];
      this.buoySprites = [];
      this.gateLabels = [];
    }
    create() {
      const { width, height } = this.scale;
      this.bgImage = this.add.image(width / 2, height / 2, "lab_backdrop");
      this.tankBackGfx = this.add.graphics();
      this.level.hurdles.forEach(() => {
        const sp = this.add.image(0, 0, "hurdle_baffle").setOrigin(0.5, 0);
        this.hurdleSprites.push(sp);
      });
      this.waveGfx = this.add.graphics();
      this.level.beams.forEach(() => {
        const sp = this.add.image(0, 0, "beam_overhead").setOrigin(0.5, 1);
        this.beamSprites.push(sp);
      });
      this.level.gates.forEach((g) => {
        const buoy = this.add.image(0, 0, "buoy_yellow").setOrigin(0.5, 0.62);
        this.buoySprites.push(buoy);
        const lbl = this.add.text(0, 0, g.kind === "crest" ? "CREST \u25B2" : "TROUGH \u25BC", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#ffd84d",
          backgroundColor: "#041a29cc",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5);
        this.gateLabels.push(lbl);
      });
      this.researcher = this.add.image(0, 0, "researcher").setOrigin(0.5, 1);
      this.paddleWheel = this.add.image(0, 0, "paddle_wheel").setOrigin(0.5, 0.5);
      this.tankFrontGfx = this.add.graphics();
      this.vfxGfx = this.add.graphics();
      this.txtCaliper = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#8ff7ff",
        backgroundColor: "#031a29d9",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      this.hudContainer = this.add.container(0, 0);
      this.consoleContainer = this.add.container(0, 0);
      this.sliderGfx = this.add.graphics();
      this.overlayContainer = this.add.container(0, 0).setDepth(50);
      this.cursors = this.input.keyboard?.createCursorKeys();
      this.keyW = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.W);
      this.keyS = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.S);
      this.keyA = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard?.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D);
      this.input.keyboard?.on("keydown-R", () => {
        if (this.modalOpen === "none") {
          audio.playClick();
          this.scene.restart({ levelIndex: this.levelIndex });
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => this.handlePrimaryAction());
      this.input.keyboard?.on("keydown-ENTER", () => this.handlePrimaryAction());
      this.input.on("pointerdown", (pointer) => {
        audio.unlockAndStartBgm(this);
        if (this.modalOpen !== "none") return;
        if (this.hitTestTrack(pointer.x, pointer.y, this.layout.freqTrack)) {
          this.activeSlider = "freq";
          this.updateSliderFromPointer(pointer.x);
        } else if (this.hitTestTrack(pointer.x, pointer.y, this.layout.ampTrack)) {
          this.activeSlider = "amp";
          this.updateSliderFromPointer(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.activeSlider || !pointer.isDown || this.modalOpen !== "none") return;
        this.updateSliderFromPointer(pointer.x);
      });
      this.input.on("pointerup", () => {
        this.activeSlider = null;
      });
      this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
      this.rebuildLayout(width, height);
      const onResize = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.rebuildLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.syncWindowGame();
    }
    setWaveParameters(freq, amp) {
      this.frequency = import_phaser3.default.Math.Clamp(Math.round(freq * 100) / 100, FREQ_MIN, FREQ_MAX);
      this.amplitude = import_phaser3.default.Math.Clamp(Math.round(amp), AMP_MIN, AMP_MAX);
      this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
      this.syncWindowGame();
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 760;
      const topH = compact ? 52 : 66;
      const consoleH = compact ? 92 : 116;
      const hintH = compact ? 20 : 26;
      const tankTop = topH + hintH + (compact ? 6 : 12);
      const tankBottom = h - consoleH - (compact ? 8 : 14);
      const tankH = Math.max(130, tankBottom - tankTop);
      const leftStageMargin = Math.max(compact ? 100 : 158, Math.min(200, w * 0.145));
      const rightStageMargin = compact ? 16 : 28;
      const tankLeft = leftStageMargin;
      const tankRight = w - rightStageMargin;
      const tankW = Math.max(280, tankRight - tankLeft);
      const waterlineY = tankTop + tankH * 0.5;
      const scaleX = tankW / TANK_LENGTH;
      const scaleY = tankH * 0.45 / 100;
      const consoleTop = h - consoleH;
      const padX = compact ? 14 : 24;
      const colGap = compact ? 14 : 24;
      const col1W = Math.floor((w - padX * 2 - colGap * 2) * 0.35);
      const col2W = col1W;
      const trackY = consoleTop + (compact ? 54 : 68);
      const trackH = compact ? 14 : 16;
      const stepBtnW = compact ? 34 : 40;
      const freqTrack = {
        x: padX + stepBtnW + 10,
        y: trackY,
        w: Math.max(90, col1W - (stepBtnW + 10) * 2),
        h: trackH
      };
      const col2Left = padX + col1W + colGap;
      const ampTrack = {
        x: col2Left + stepBtnW + 10,
        y: trackY,
        w: Math.max(90, col2W - (stepBtnW + 10) * 2),
        h: trackH
      };
      return {
        w,
        h,
        compact,
        topH,
        consoleH,
        tankLeft,
        tankRight,
        tankTop,
        tankBottom,
        tankW,
        tankH,
        waterlineY,
        scaleX,
        scaleY,
        freqTrack,
        ampTrack
      };
    }
    tankToScreenX(lx) {
      return this.layout.tankLeft + lx * this.layout.scaleX;
    }
    tankToScreenY(ly) {
      return this.layout.waterlineY - ly * this.layout.scaleY;
    }
    rebuildLayout(w, h) {
      this.layout = this.computeLayout(w, h);
      const L = this.layout;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale).setTint(8170176);
      const researcherH = Math.min(L.compact ? 145 : 225, L.tankH * 0.85);
      this.researcher.setScale(researcherH / 320).setPosition(L.tankLeft * 0.44, L.tankBottom + 6);
      const wheelSize = Math.min(L.compact ? 56 : 86, L.tankH * 0.36);
      this.paddleWheel.setScale(wheelSize / 256).setPosition(L.tankLeft + wheelSize * 0.08, L.waterlineY);
      this.level.hurdles.forEach((hurdle, i) => {
        const sp = this.hurdleSprites[i];
        const sx = this.tankToScreenX(hurdle.x);
        const topSy = this.tankToScreenY(hurdle.topY);
        const neededH = Math.max(24, L.tankBottom - 4 - topSy);
        const targetW = Math.max(24, hurdle.width * L.scaleX);
        const scaleX = targetW / 90;
        const scaleY = neededH / 248;
        sp.setPosition(sx, topSy - 2).setScale(scaleX, scaleY);
      });
      this.level.beams.forEach((beam, i) => {
        const sp = this.beamSprites[i];
        const sx = this.tankToScreenX(beam.x);
        const botSy = this.tankToScreenY(beam.bottomY);
        const neededH = Math.max(24, botSy - (L.tankTop + 4));
        const targetW = Math.max(24, beam.width * L.scaleX);
        const scaleX = targetW / 86;
        const scaleY = neededH / 248;
        sp.setPosition(sx, botSy + 2).setScale(scaleX, scaleY);
      });
      const buoyScale = import_phaser3.default.Math.Clamp(L.tankH / 1280, 0.12, 0.21);
      this.buoySprites.forEach((b) => b.setScale(buoyScale));
      this.drawTankBackdrop();
      this.buildTopHud();
      this.buildBottomConsole();
      if (this.modalOpen === "victory") {
        this.showVictoryOverlay();
      } else if (this.modalOpen === "levels") {
        this.showLevelSelectOverlay();
      }
    }
    drawTankBackdrop() {
      const L = this.layout;
      const g = this.tankBackGfx;
      g.clear();
      g.fillStyle(466476, 0.92);
      g.fillRect(0, L.tankBottom, L.tankLeft, L.h - L.consoleH - L.tankBottom);
      g.lineStyle(2, 2386818, 0.7);
      g.lineBetween(0, L.tankBottom, L.tankLeft, L.tankBottom);
      g.fillStyle(202790, 0.72);
      g.fillRoundedRect(L.tankLeft, L.tankTop, L.tankW, L.tankH, 10);
      g.lineStyle(1, 1727349, 0.32);
      for (let lx = 100; lx < TANK_LENGTH; lx += 100) {
        const sx = this.tankToScreenX(lx);
        g.lineBetween(sx, L.tankTop + 8, sx, L.tankBottom - 8);
      }
      for (const ly of [-80, -40, 40, 80]) {
        const sy = this.tankToScreenY(ly);
        g.lineBetween(L.tankLeft + 8, sy, L.tankRight - 8, sy);
      }
      g.lineStyle(1.5, 6482175, 0.42);
      for (let sx = L.tankLeft + 10; sx < L.tankRight - 10; sx += 16) {
        g.lineBetween(sx, L.waterlineY, Math.min(sx + 8, L.tankRight - 10), L.waterlineY);
      }
      const rimSy = this.tankToScreenY(this.level.rimLimit);
      g.lineStyle(1.5, 16734815, 0.55);
      for (let sx = L.tankLeft + 10; sx < L.tankRight - 10; sx += 14) {
        g.lineBetween(sx, rimSy, Math.min(sx + 7, L.tankRight - 10), rimSy);
      }
      if (this.level.gates.length > 1) {
        const x1 = this.tankToScreenX(this.level.gates[0].x);
        const x2 = this.tankToScreenX(this.level.gates[this.level.gates.length - 1].x);
        const busY = L.tankTop + 14;
        g.lineStyle(2, 3532543, 0.45);
        g.lineBetween(x1, busY, x2, busY);
        this.level.gates.forEach((gate) => {
          const gx = this.tankToScreenX(gate.x);
          g.fillStyle(16767053, 0.85);
          g.fillCircle(gx, busY, 4);
        });
      }
    }
    buildTopHud() {
      const L = this.layout;
      this.hudContainer.removeAll(true);
      const bg = this.add.graphics();
      bg.fillStyle(267553, 0.94);
      bg.fillRect(0, 0, L.w, L.topH);
      bg.lineStyle(2, 1796741, 0.8);
      bg.lineBetween(0, L.topH, L.w, L.topH);
      this.hudContainer.add(bg);
      const cy = L.topH / 2;
      const padX = L.compact ? 10 : 18;
      this.txtLevelTitle = this.add.text(padX, L.compact ? 8 : 10, `LAB ${this.level.id}/${LEVELS.length} \u2022 ${this.level.title.toUpperCase()}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "14px" : "18px",
        fontStyle: "bold",
        color: "#e8fbff"
      }).setOrigin(0, 0);
      const medLabel = this.level.medium === "rope" ? `ROPE MEDIUM \u2022 v = ${this.level.waveSpeed} px/s` : `WATER TANK \u2022 v = ${this.level.waveSpeed} px/s`;
      this.txtMediumBadge = this.add.text(padX, L.compact ? 28 : 35, medLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: L.compact ? "11px" : "12px",
        fontStyle: "bold",
        color: this.level.medium === "rope" ? "#ffb84d" : "#58ecff"
      }).setOrigin(0, 0);
      this.hudContainer.add([this.txtLevelTitle, this.txtMediumBadge]);
      const btnH = L.compact ? 34 : 38;
      const btnGap = L.compact ? 6 : 8;
      const muteW = L.compact ? 42 : 46;
      const resetW = L.compact ? 42 : 46;
      const labsW = L.compact ? 62 : 76;
      const muteX = L.w - padX - muteW / 2;
      const resetX = muteX - muteW / 2 - btnGap - resetW / 2;
      const labsX = resetX - resetW / 2 - btnGap - labsW / 2;
      const labsBtn = this.createSmallButton(labsX, cy, labsW, btnH, "LABS", () => {
        audio.playClick();
        this.showLevelSelectOverlay();
      });
      const resetBtn = this.createSmallButton(resetX, cy, resetW, btnH, "\u21BA", () => {
        audio.playClick();
        this.scene.restart({ levelIndex: this.levelIndex });
      });
      const muteBtn = this.createSmallButton(
        muteX,
        cy,
        muteW,
        btnH,
        audio.isMuted() ? "OFF" : "SFX",
        () => {
          const muted = audio.toggleMute();
          this.txtMuteLabel.setText(muted ? "OFF" : "SFX");
          this.txtMuteLabel.setColor(muted ? "#ff7c7c" : "#8ff7ff");
        }
      );
      this.txtMuteLabel = muteBtn.list[1];
      if (audio.isMuted()) this.txtMuteLabel.setColor("#ff7c7c");
      this.hudContainer.add([labsBtn, resetBtn, muteBtn]);
      const rightEdgeOfLeft = padX + (L.compact ? 250 : 310);
      const leftEdgeOfButtons = labsX - labsW / 2 - 12;
      const centerAvailW = leftEdgeOfButtons - rightEdgeOfLeft;
      const telemetryX = rightEdgeOfLeft + centerAvailW * 0.5;
      this.txtFormula = this.add.text(telemetryX, L.compact ? 11 : 12, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: L.compact ? "11px" : "14px",
        fontStyle: "bold",
        color: "#8cf5ff"
      }).setOrigin(0.5, 0);
      this.txtEnergy = this.add.text(telemetryX, L.compact ? 30 : 36, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: L.compact ? "10.5px" : "13px",
        color: "#ffd84d"
      }).setOrigin(0.5, 0);
      this.hudContainer.add([this.txtFormula, this.txtEnergy]);
      this.txtHintBanner = this.add.text(L.tankLeft + L.tankW / 2, L.topH + (L.compact ? 11 : 14), this.level.hint, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "12px" : "14px",
        color: "#b6effa",
        align: "center"
      }).setOrigin(0.5);
      this.hudContainer.add(this.txtHintBanner);
      for (const ly of [80, 40, 0, -40, -80]) {
        const sy = this.tankToScreenY(ly);
        const tick = this.add.text(L.tankLeft + 6, sy, `${ly > 0 ? "+" : ""}${ly}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          color: "#6ec4d9"
        }).setOrigin(0, 0.5);
        this.hudContainer.add(tick);
      }
      const rimSy = this.tankToScreenY(this.level.rimLimit);
      const rimLbl = this.add.text(L.tankRight - 8, rimSy - 3, "OVERFLOW RIM", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#ff7b7f"
      }).setOrigin(1, 1);
      this.hudContainer.add(rimLbl);
    }
    buildBottomConsole() {
      const L = this.layout;
      this.consoleContainer.removeAll(true);
      const consoleTop = L.h - L.consoleH;
      const bg = this.add.graphics();
      bg.fillStyle(267811, 0.96);
      bg.fillRect(0, consoleTop, L.w, L.consoleH);
      bg.lineStyle(2, 1931926, 0.85);
      bg.lineBetween(0, consoleTop, L.w, consoleTop);
      this.consoleContainer.add(bg);
      const padX = L.compact ? 14 : 24;
      const colGap = L.compact ? 14 : 24;
      const col1W = Math.floor((L.w - padX * 2 - colGap * 2) * 0.35);
      const col2W = col1W;
      const col3Left = padX + col1W + colGap + col2W + colGap;
      const col3W = L.w - padX - col3Left;
      const labelY = consoleTop + (L.compact ? 12 : 16);
      const stepBtnW = L.compact ? 34 : 40;
      const stepBtnH = L.compact ? 36 : 42;
      const freqTitle = this.add.text(padX, labelY, "FREQUENCY (f)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#79f0ff"
      }).setOrigin(0, 0);
      this.txtFreqVal = this.add.text(padX + col1W, labelY, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: L.compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(1, 0);
      const freqMinus = this.createSmallButton(
        padX + stepBtnW / 2,
        L.freqTrack.y,
        stepBtnW,
        stepBtnH,
        "\u2212",
        () => this.nudgeFrequency(-0.05)
      );
      const freqPlus = this.createSmallButton(
        L.freqTrack.x + L.freqTrack.w + 10 + stepBtnW / 2,
        L.freqTrack.y,
        stepBtnW,
        stepBtnH,
        "+",
        () => this.nudgeFrequency(0.05)
      );
      this.consoleContainer.add([freqTitle, this.txtFreqVal, freqMinus, freqPlus]);
      const col2Left = padX + col1W + colGap;
      const ampTitle = this.add.text(col2Left, labelY, "AMPLITUDE (A)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffd84d"
      }).setOrigin(0, 0);
      this.txtAmpVal = this.add.text(col2Left + col2W, labelY, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: L.compact ? "13px" : "15px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(1, 0);
      const ampMinus = this.createSmallButton(
        col2Left + stepBtnW / 2,
        L.ampTrack.y,
        stepBtnW,
        stepBtnH,
        "\u2212",
        () => this.nudgeAmplitude(-2)
      );
      const ampPlus = this.createSmallButton(
        L.ampTrack.x + L.ampTrack.w + 10 + stepBtnW / 2,
        L.ampTrack.y,
        stepBtnW,
        stepBtnH,
        "+",
        () => this.nudgeAmplitude(2)
      );
      this.consoleContainer.add([ampTitle, this.txtAmpVal, ampMinus, ampPlus]);
      this.txtStatus = this.add.text(col3Left + col3W / 2, labelY, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "12px" : "13px",
        fontStyle: "bold",
        color: "#9ee9f8",
        align: "center",
        wordWrap: { width: col3W }
      }).setOrigin(0.5, 0);
      const lockBtnY = consoleTop + L.consoleH - (L.compact ? 27 : 34);
      const lockBtnH = L.compact ? 38 : 44;
      const lockBtn = this.createActionButton(
        col3Left + col3W / 2,
        lockBtnY,
        Math.max(120, col3W),
        lockBtnH,
        "LOCK & MEASURE",
        () => this.handlePrimaryAction()
      );
      this.txtLockPct = lockBtn.list[1];
      this.consoleContainer.add([this.txtStatus, lockBtn]);
    }
    createSmallButton(x, y, w, h, label, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 1461606 : 732221, 1);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        g.lineStyle(1.5, hover ? 5829887 : 2788264, 0.9);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: h < 36 ? "13px" : "16px",
        fontStyle: "bold",
        color: "#d9faff"
      }).setOrigin(0.5);
      const hitRect = this.add.rectangle(0, 0, w, h, 0, 0);
      c.add([g, txt, hitRect]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", (p, _lx, _ly, ev) => {
        ev.stopPropagation();
        audio.unlockAndStartBgm(this);
        onClick();
      });
      return c;
    }
    createActionButton(x, y, w, h, label, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(hover ? 2480373 : 1221823, 1);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
        g.lineStyle(2, 9370111, 1);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: h < 42 ? "13px" : "15px",
        fontStyle: "bold",
        color: "#031924"
      }).setOrigin(0.5);
      c.add([g, txt]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", (p, _lx, _ly, ev) => {
        ev.stopPropagation();
        audio.unlockAndStartBgm(this);
        onClick();
      });
      return c;
    }
    hitTestTrack(px, py, track) {
      const padY = 22;
      const padX = 10;
      return px >= track.x - padX && px <= track.x + track.w + padX && py >= track.y - padY && py <= track.y + padY;
    }
    updateSliderFromPointer(px) {
      if (this.activeSlider === "freq") {
        const t = import_phaser3.default.Math.Clamp(
          (px - this.layout.freqTrack.x) / this.layout.freqTrack.w,
          0,
          1
        );
        const raw = FREQ_MIN + t * (FREQ_MAX - FREQ_MIN);
        this.frequency = Math.round(raw * 20) / 20;
      } else if (this.activeSlider === "amp") {
        const t = import_phaser3.default.Math.Clamp(
          (px - this.layout.ampTrack.x) / this.layout.ampTrack.w,
          0,
          1
        );
        const raw = AMP_MIN + t * (AMP_MAX - AMP_MIN);
        this.amplitude = Math.round(raw);
      }
    }
    nudgeFrequency(delta) {
      if (this.modalOpen !== "none") return;
      audio.playClick();
      this.frequency = import_phaser3.default.Math.Clamp(
        Math.round((this.frequency + delta) * 20) / 20,
        FREQ_MIN,
        FREQ_MAX
      );
    }
    nudgeAmplitude(delta) {
      if (this.modalOpen !== "none") return;
      audio.playClick();
      this.amplitude = import_phaser3.default.Math.Clamp(Math.round(this.amplitude + delta), AMP_MIN, AMP_MAX);
    }
    handlePrimaryAction() {
      audio.unlockAndStartBgm(this);
      if (this.modalOpen === "victory") {
        audio.playClick();
        const nextIdx = (this.levelIndex + 1) % LEVELS.length;
        this.scene.restart({ levelIndex: nextIdx });
        return;
      }
      if (this.modalOpen === "levels") {
        this.closeOverlay();
        return;
      }
      if (this.lastEval.allSatisfied) {
        this.lockProgress = 1;
        this.triggerLevelWin();
      } else {
        audio.playClick();
        this.hintFlashTimer = 0.8;
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.handleContinuousInput(dt);
      this.stepSimulation(dt);
    }
    handleContinuousInput(dt) {
      if (this.modalOpen !== "none") return;
      let fDir = 0;
      let aDir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) fDir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) fDir += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown) aDir += 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) aDir -= 1;
      try {
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const pad of pads) {
            if (!pad) continue;
            if (Math.abs(pad.axes[0] ?? 0) > 0.25) fDir += pad.axes[0];
            if (Math.abs(pad.axes[1] ?? 0) > 0.25) aDir -= pad.axes[1];
            if (pad.buttons[14]?.pressed) fDir -= 1;
            if (pad.buttons[15]?.pressed) fDir += 1;
            if (pad.buttons[12]?.pressed) aDir += 1;
            if (pad.buttons[13]?.pressed) aDir -= 1;
          }
        }
      } catch {
      }
      if (fDir !== 0) {
        this.frequency = import_phaser3.default.Math.Clamp(this.frequency + fDir * 0.75 * dt, FREQ_MIN, FREQ_MAX);
      }
      if (aDir !== 0) {
        this.amplitude = import_phaser3.default.Math.Clamp(this.amplitude + aDir * 48 * dt, AMP_MIN, AMP_MAX);
      }
    }
    stepSimulation(dt) {
      this.phase += 2 * Math.PI * this.frequency * dt;
      if (this.frontX < TANK_LENGTH + 60) {
        this.frontX += this.level.waveSpeed * dt * 1.4;
      }
      this.paddleWheel.rotation += 2 * Math.PI * this.frequency * dt * 0.48;
      this.lastEval = evaluateTankState(this.level, this.frequency, this.amplitude);
      const ev = this.lastEval;
      ev.gateResults.forEach((gr, i) => {
        if (gr.satisfied && !this.prevGateSatisfied[i]) {
          const gDef = this.level.gates[i];
          const sx = this.tankToScreenX(gDef.x);
          const sy = this.tankToScreenY(
            gDef.kind === "crest" ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
          );
          this.spawnRipple(sx, sy, 48, 4126648);
          this.spawnSparkles(sx, sy, 8, 6488026);
          audio.playGatePing();
        }
        this.prevGateSatisfied[i] = gr.satisfied;
      });
      if (ev.allSatisfied && !this.prevAllSatisfied && !this.levelWon) {
        audio.playTuningFork();
        this.level.gates.forEach((gDef) => {
          const sx = this.tankToScreenX(gDef.x);
          const sy = this.tankToScreenY(
            gDef.kind === "crest" ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
          );
          this.spawnRipple(sx, sy, 68, 5046224);
        });
      }
      this.prevAllSatisfied = ev.allSatisfied;
      this.splashTimer = Math.max(0, this.splashTimer - dt);
      if (!this.levelWon && (ev.overflowing || ev.beamColliding || ev.hurdleColliding)) {
        const wasteRate = ev.overflowing ? 16 : ev.beamColliding ? 9 : 4;
        this.energyIntegrity = Math.max(20, this.energyIntegrity - wasteRate * dt);
        if (this.splashTimer <= 0) {
          this.splashTimer = 0.16;
          if (ev.overflowing) {
            const sx = this.tankToScreenX(import_phaser3.default.Math.Between(120, TANK_LENGTH - 80));
            const sy = this.tankToScreenY(this.level.rimLimit);
            this.spawnSplash(sx, sy, 7, 10287871);
            audio.playSplash();
          } else if (ev.beamColliding) {
            ev.collidingBeamIndices.forEach((bi) => {
              const b = this.level.beams[bi];
              this.spawnSplash(this.tankToScreenX(b.x), this.tankToScreenY(b.bottomY), 6, 16762980);
            });
            audio.playSplash();
          } else if (ev.hurdleColliding) {
            ev.collidingHurdleIndices.forEach((hi) => {
              const h = this.level.hurdles[hi];
              this.spawnSplash(this.tankToScreenX(h.x), this.tankToScreenY(h.topY), 5, 8319743);
            });
          }
        }
      }
      const waveReachedGates = this.frontX >= (this.level.gates[this.level.gates.length - 1]?.x ?? 200);
      if (!this.levelWon) {
        if (ev.allSatisfied && waveReachedGates) {
          this.lockProgress = Math.min(1, this.lockProgress + dt / 1.55);
          if (this.lockProgress >= 1) {
            this.triggerLevelWin();
          }
        } else {
          this.lockProgress = Math.max(0, this.lockProgress - dt * 1.2);
        }
      }
      if (this.hintFlashTimer > 0) {
        this.hintFlashTimer = Math.max(0, this.hintFlashTimer - dt);
      }
      this.updateParticles(dt);
      this.renderFrame();
      this.syncWindowGame();
    }
    triggerLevelWin() {
      if (this.levelWon) return;
      this.levelWon = true;
      this.winGrade = computeGrade(this.energyIntegrity);
      const score = gradeToScore(this.winGrade, this.energyIntegrity);
      platform.recordLevelWin(this.level.id, this.winGrade, score, LEVELS.length);
      audio.playLevelWin();
      this.level.gates.forEach((gDef) => {
        const sx = this.tankToScreenX(gDef.x);
        const sy = this.tankToScreenY(
          gDef.kind === "crest" ? (gDef.minA + gDef.maxA) / 2 : -(gDef.minA + gDef.maxA) / 2
        );
        this.spawnRipple(sx, sy, 92, 16770142);
        this.spawnSparkles(sx, sy, 14, 8191978);
      });
      this.showVictoryOverlay();
    }
    spawnSplash(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 140) break;
        const angle = import_phaser3.default.Math.FloatBetween(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = import_phaser3.default.Math.FloatBetween(65, 175);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: import_phaser3.default.Math.FloatBetween(0.35, 0.7),
          size: import_phaser3.default.Math.FloatBetween(2.5, 5),
          color,
          gravity: 380
        });
      }
    }
    spawnSparkles(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        if (this.particles.length > 140) break;
        const angle = Math.PI * 2 * i / count + import_phaser3.default.Math.FloatBetween(-0.2, 0.2);
        const speed = import_phaser3.default.Math.FloatBetween(40, 115);
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: import_phaser3.default.Math.FloatBetween(0.35, 0.65),
          size: import_phaser3.default.Math.FloatBetween(2.5, 4.5),
          color,
          gravity: 40
        });
      }
    }
    spawnRipple(x, y, maxRadius, color) {
      this.ripples.push({
        x,
        y,
        radius: 10,
        maxRadius,
        life: 0,
        maxLife: 0.65,
        color
      });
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
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.life += dt;
        if (r.life >= r.maxLife) {
          this.ripples.splice(i, 1);
          continue;
        }
        r.radius = import_phaser3.default.Math.Linear(10, r.maxRadius, r.life / r.maxLife);
      }
    }
    renderFrame() {
      const L = this.layout;
      const ev = this.lastEval;
      const lambda = ev.wavelength;
      const wg = this.waveGfx;
      wg.clear();
      const samples = 110;
      const pts = [];
      for (let i = 0; i <= samples; i++) {
        const lx = i / samples * TANK_LENGTH;
        const wy = evaluateWaveY(lx, this.amplitude, lambda, this.phase, this.frontX);
        const clampedWy = import_phaser3.default.Math.Clamp(wy, -TANK_HALF_HEIGHT + 6, TANK_HALF_HEIGHT - 4);
        pts.push({
          x: this.tankToScreenX(lx),
          y: this.tankToScreenY(clampedWy)
        });
      }
      if (this.level.medium === "water") {
        const fillColor = ev.overflowing ? 2081768 : ev.allSatisfied ? 1497541 : 833241;
        wg.fillStyle(fillColor, 0.36);
        wg.beginPath();
        wg.moveTo(L.tankLeft + 4, L.tankBottom - 4);
        for (const pt of pts) wg.lineTo(pt.x, pt.y);
        wg.lineTo(L.tankRight - 4, L.tankBottom - 4);
        wg.closePath();
        wg.fillPath();
        wg.fillStyle(286074, 0.28);
        wg.beginPath();
        wg.moveTo(L.tankLeft + 4, L.tankBottom - 4);
        for (const pt of pts) wg.lineTo(pt.x, Math.min(L.tankBottom - 6, pt.y + 18));
        wg.lineTo(L.tankRight - 4, L.tankBottom - 4);
        wg.closePath();
        wg.fillPath();
        wg.lineStyle(9, ev.allSatisfied ? 4126661 : 1892607, 0.24);
        wg.beginPath();
        pts.forEach((pt, idx) => idx === 0 ? wg.moveTo(pt.x, pt.y) : wg.lineTo(pt.x, pt.y));
        wg.strokePath();
        wg.lineStyle(3.5, ev.allSatisfied ? 11927530 : 10287871, 0.98);
        wg.strokePath();
      } else {
        wg.lineStyle(10, 2550015, 0.22);
        wg.beginPath();
        pts.forEach((pt, idx) => idx === 0 ? wg.moveTo(pt.x, pt.y) : wg.lineTo(pt.x, pt.y));
        wg.strokePath();
        wg.lineStyle(4.5, ev.allSatisfied ? 8323028 : 14220287, 0.96);
        wg.strokePath();
        for (let i = 0; i <= samples; i += 4) {
          const pt = pts[i];
          wg.fillStyle(i % 8 === 0 ? 16767053 : 5566719, 0.95);
          wg.fillCircle(pt.x, pt.y, 3.2);
        }
      }
      if (this.level.gates.length > 1) {
        const refGate = this.level.gates[0];
        const refAngle = refGate.kind === "crest" ? Math.PI / 2 : -Math.PI / 2;
        const snapPhase = 2 * Math.PI * refGate.x / lambda - refAngle;
        wg.lineStyle(1.5, ev.allSatisfied ? 5046212 : 16767053, 0.35);
        for (let lx = 20; lx < TANK_LENGTH - 12; lx += 12) {
          const y1 = this.amplitude * Math.sin(2 * Math.PI * lx / lambda - snapPhase);
          const y2 = this.amplitude * Math.sin(2 * Math.PI * (lx + 6) / lambda - snapPhase);
          wg.lineBetween(
            this.tankToScreenX(lx),
            this.tankToScreenY(import_phaser3.default.Math.Clamp(y1, -TANK_HALF_HEIGHT + 8, TANK_HALF_HEIGHT - 8)),
            this.tankToScreenX(lx + 6),
            this.tankToScreenY(import_phaser3.default.Math.Clamp(y2, -TANK_HALF_HEIGHT + 8, TANK_HALF_HEIGHT - 8))
          );
        }
      }
      const fg = this.tankFrontGfx;
      fg.clear();
      this.level.gates.forEach((gate, i) => {
        const gr = ev.gateResults[i];
        const sx = this.tankToScreenX(gate.x);
        const wy = evaluateWaveY(gate.x, this.amplitude, lambda, this.phase, this.frontX);
        const slope = evaluateWaveSlope(gate.x, this.amplitude, lambda, this.phase, this.frontX);
        const buoy = this.buoySprites[i];
        buoy.setPosition(sx, this.tankToScreenY(wy));
        buoy.setRotation(import_phaser3.default.Math.Clamp(-Math.atan(slope * 0.42), -0.38, 0.38));
        const sign = gate.kind === "crest" ? 1 : -1;
        const yInner = this.tankToScreenY(sign * gate.minA);
        const yOuter = this.tankToScreenY(sign * gate.maxA);
        const topY = Math.min(yInner, yOuter);
        const boxH = Math.max(12, Math.abs(yOuter - yInner));
        const boxW = Math.max(28, 34 * L.scaleX);
        const gateColor = gr.satisfied ? 4126648 : gr.ampOk ? 16767053 : 16743252;
        fg.fillStyle(gateColor, gr.satisfied ? 0.28 : 0.16);
        fg.fillRoundedRect(sx - boxW / 2, topY, boxW, boxH, 6);
        fg.lineStyle(2.5, gateColor, 0.95);
        fg.strokeRoundedRect(sx - boxW / 2, topY, boxW, boxH, 6);
        fg.lineStyle(1, gateColor, 0.35);
        fg.lineBetween(sx, L.tankTop + 16, sx, L.tankBottom - 8);
        const lbl = this.gateLabels[i];
        const lblY = gate.kind === "crest" ? topY - 14 : topY + boxH + 14;
        lbl.setPosition(sx, import_phaser3.default.Math.Clamp(lblY, L.tankTop + 26, L.tankBottom - 16));
        lbl.setText(
          gr.satisfied ? gate.kind === "crest" ? "\u2713 CREST" : "\u2713 TROUGH" : gate.kind === "crest" ? "CREST \u25B2" : "TROUGH \u25BC"
        );
        lbl.setColor(gr.satisfied ? "#5bffcb" : "#ffd84d");
      });
      const c1 = (this.phase + Math.PI / 2) / (2 * Math.PI) * lambda;
      let firstCrestX = (c1 % lambda + lambda) % lambda;
      if (firstCrestX < 70) firstCrestX += lambda;
      const secondCrestX = firstCrestX + lambda;
      if (secondCrestX <= TANK_LENGTH - 20) {
        const sx1 = this.tankToScreenX(firstCrestX);
        const sx2 = this.tankToScreenX(secondCrestX);
        const calY = Math.max(L.tankTop + 34, this.tankToScreenY(this.amplitude) - 18);
        fg.lineStyle(2, 7534079, 0.85);
        fg.lineBetween(sx1, calY, sx2, calY);
        fg.lineBetween(sx1, calY - 5, sx1, calY + 6);
        fg.lineBetween(sx2, calY - 5, sx2, calY + 6);
        this.txtCaliper.setVisible(true).setPosition((sx1 + sx2) / 2, calY - 12).setText(`\u03BB = ${Math.round(lambda)} px`);
      } else {
        this.txtCaliper.setVisible(false);
      }
      const frameColor = ev.overflowing ? 16734815 : ev.allSatisfied ? 4126648 : 3991807;
      fg.lineStyle(3, frameColor, 0.85);
      fg.strokeRoundedRect(L.tankLeft, L.tankTop, L.tankW, L.tankH, 10);
      const vg = this.vfxGfx;
      vg.clear();
      for (const r of this.ripples) {
        const alpha = 1 - r.life / r.maxLife;
        vg.lineStyle(3, r.color, alpha * 0.9);
        vg.strokeCircle(r.x, r.y, r.radius);
      }
      for (const p of this.particles) {
        const alpha = 1 - p.life / p.maxLife;
        vg.fillStyle(p.color, alpha);
        vg.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
      this.renderSliders();
      this.txtFormula.setText(
        `v = f\xB7\u03BB   |   f: ${this.frequency.toFixed(2)} Hz   \u03BB: ${Math.round(lambda)} px   A: ${Math.round(this.amplitude)} px`
      );
      this.txtEnergy.setText(
        `E \u221D A\xB2: ${ev.energy.toFixed(1)} u   |   GATES: ${ev.gatesSatisfied}/${ev.totalGates}   |   INTEGRITY: ${Math.round(this.energyIntegrity)}%`
      );
      this.txtFreqVal.setText(`${this.frequency.toFixed(2)} Hz`);
      this.txtAmpVal.setText(`${Math.round(this.amplitude)} px`);
      const statusCol = ev.statusSeverity === "ok" ? "#5bffcb" : ev.statusSeverity === "error" ? "#ff7578" : ev.statusSeverity === "warn" ? "#ffd84d" : "#9ee9f8";
      this.txtStatus.setText(ev.statusMessage).setColor(statusCol);
      if (this.lockProgress > 0.02 && !this.levelWon) {
        this.txtLockPct.setText(`LOCKING ${Math.round(this.lockProgress * 100)}%`);
      } else if (ev.allSatisfied) {
        this.txtLockPct.setText("LOCK NOW \u2713");
      } else {
        this.txtLockPct.setText("LOCK & MEASURE");
      }
      if (this.hintFlashTimer > 0) {
        this.txtHintBanner.setColor("#ffe866");
      } else {
        this.txtHintBanner.setColor("#b6effa");
      }
    }
    renderSliders() {
      const L = this.layout;
      const g = this.sliderGfx;
      g.clear();
      const ft = L.freqTrack;
      const fNorm = (this.frequency - FREQ_MIN) / (FREQ_MAX - FREQ_MIN);
      g.fillStyle(666429, 1);
      g.fillRoundedRect(ft.x, ft.y - ft.h / 2, ft.w, ft.h, ft.h / 2);
      g.fillStyle(2676725, 1);
      g.fillRoundedRect(ft.x, ft.y - ft.h / 2, Math.max(ft.h, ft.w * fNorm), ft.h, ft.h / 2);
      g.lineStyle(1.5, 7534079, 0.8);
      g.strokeRoundedRect(ft.x, ft.y - ft.h / 2, ft.w, ft.h, ft.h / 2);
      const fThumbX = ft.x + ft.w * fNorm;
      g.fillStyle(15268863, 1);
      g.fillCircle(fThumbX, ft.y, L.compact ? 11 : 13);
      g.lineStyle(2.5, 1221823, 1);
      g.strokeCircle(fThumbX, ft.y, L.compact ? 11 : 13);
      const at = L.ampTrack;
      const aNorm = (this.amplitude - AMP_MIN) / (AMP_MAX - AMP_MIN);
      g.fillStyle(666429, 1);
      g.fillRoundedRect(at.x, at.y - at.h / 2, at.w, at.h, at.h / 2);
      const aCol = this.lastEval.overflowing ? 16734815 : 16766269;
      g.fillStyle(aCol, 1);
      g.fillRoundedRect(at.x, at.y - at.h / 2, Math.max(at.h, at.w * aNorm), at.h, at.h / 2);
      g.lineStyle(1.5, 16771205, 0.8);
      g.strokeRoundedRect(at.x, at.y - at.h / 2, at.w, at.h, at.h / 2);
      const aThumbX = at.x + at.w * aNorm;
      g.fillStyle(16776166, 1);
      g.fillCircle(aThumbX, at.y, L.compact ? 11 : 13);
      g.lineStyle(2.5, 13078528, 1);
      g.strokeCircle(aThumbX, at.y, L.compact ? 11 : 13);
      if (this.lockProgress > 0.01) {
        const barW = L.tankW * this.lockProgress;
        g.fillStyle(4126648, 0.92);
        g.fillRect(L.tankLeft + 4, L.tankBottom - 6, Math.max(0, barW - 8), 5);
      }
    }
    showVictoryOverlay() {
      this.modalOpen = "victory";
      this.overlayContainer.removeAll(true);
      const { w, h, compact } = this.layout;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 134422, 0.72).setInteractive();
      this.overlayContainer.add(dimmer);
      const cardW = Math.min(w - 32, compact ? 460 : 540);
      const cardH = compact ? 270 : 320;
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(334892, 0.97);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      card.lineStyle(3, 4126648, 0.95);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      this.overlayContainer.add(card);
      const grade = this.winGrade ?? "A";
      const gradeCol = grade === "S" ? "#5bffcb" : grade === "A" ? "#ffd84d" : grade === "B" ? "#6be8ff" : "#ff9f6b";
      const hdr = this.add.text(cx, cy - cardH / 2 + (compact ? 24 : 32), `LAB ${this.level.id} CALIBRATION COMPLETE`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "25px",
        fontStyle: "bold",
        color: "#e8fbff"
      }).setOrigin(0.5);
      const gradeTxt = this.add.text(cx, cy - (compact ? 36 : 44), `GRADE ${grade}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "40px" : "50px",
        fontStyle: "bold",
        color: gradeCol
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy + (compact ? 8 : 14),
        `f = ${this.frequency.toFixed(2)} Hz   \u2022   \u03BB = ${Math.round(this.lastEval.wavelength)} px   \u2022   A = ${Math.round(this.amplitude)} px
Energy Integrity: ${Math.round(this.energyIntegrity)}%   \u2022   Score: ${gradeToScore(grade, this.energyIntegrity)}`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "13px",
          color: "#b4f2ff",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const takeaway = this.add.text(cx, cy + (compact ? 54 : 68), this.level.takeaway, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "13px" : "14px",
        color: "#8ee6d2",
        align: "center",
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      const isLast = this.levelIndex >= LEVELS.length - 1;
      const btnY = cy + cardH / 2 - (compact ? 34 : 42);
      const replayBtn = this.createSmallButton(cx - 95, btnY, 150, 44, "REPLAY LAB", () => {
        audio.playClick();
        this.scene.restart({ levelIndex: this.levelIndex });
      });
      const nextBtn = this.createActionButton(
        cx + 95,
        btnY,
        170,
        44,
        isLast ? "PLAY AGAIN" : "NEXT LAB \u2192",
        () => {
          audio.playClick();
          const nextIdx = isLast ? 0 : this.levelIndex + 1;
          this.scene.restart({ levelIndex: nextIdx });
        }
      );
      this.overlayContainer.add([hdr, gradeTxt, stats, takeaway, replayBtn, nextBtn]);
    }
    showLevelSelectOverlay() {
      this.modalOpen = "levels";
      this.overlayContainer.removeAll(true);
      const { w, h, compact } = this.layout;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 134422, 0.78).setInteractive();
      this.overlayContainer.add(dimmer);
      const cardW = Math.min(w - 28, compact ? 580 : 680);
      const cardH = Math.min(h - 24, compact ? 310 : 380);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(334892, 0.97);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      card.lineStyle(2.5, 3532543, 0.9);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      this.overlayContainer.add(card);
      const hdr = this.add.text(cx, cy - cardH / 2 + 26, "SELECT WAVE TANK EXPERIMENT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "18px" : "22px",
        fontStyle: "bold",
        color: "#e8fbff"
      }).setOrigin(0.5);
      this.overlayContainer.add(hdr);
      const cols = 3;
      const rows = 2;
      const gap = compact ? 10 : 14;
      const cellW = Math.floor((cardW - 40 - gap * (cols - 1)) / cols);
      const cellH = Math.floor((cardH - 116 - gap * (rows - 1)) / rows);
      const startX = cx - cardW / 2 + 20 + cellW / 2;
      const startY = cy - cardH / 2 + 56 + cellH / 2;
      LEVELS.forEach((lvl, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const bx = startX + col * (cellW + gap);
        const by = startY + row * (cellH + gap);
        const tile = this.add.container(bx, by);
        const g = this.add.graphics();
        const isCurrent = idx === this.levelIndex;
        const bestGrade = platform.save.bestGrades[lvl.id];
        const draw = (hover) => {
          g.clear();
          g.fillStyle(hover ? 1065047 : isCurrent ? 799815 : 468020, 1);
          g.fillRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 10);
          g.lineStyle(2, isCurrent ? 5829887 : bestGrade ? 4126648 : 2520463, 0.95);
          g.strokeRoundedRect(-cellW / 2, -cellH / 2, cellW, cellH, 10);
        };
        draw(false);
        const numTxt = this.add.text(-cellW / 2 + 10, -cellH / 2 + 8, `LAB ${lvl.id}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#7ef2ff"
        }).setOrigin(0, 0);
        const gradeTxt = this.add.text(cellW / 2 - 10, -cellH / 2 + 8, bestGrade ? `GRADE ${bestGrade}` : lvl.medium.toUpperCase(), {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: bestGrade ? "#5bffcb" : "#ffd84d"
        }).setOrigin(1, 0);
        const titleTxt = this.add.text(0, 8, lvl.title, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "13px" : "15px",
          fontStyle: "bold",
          color: "#ffffff",
          align: "center",
          wordWrap: { width: cellW - 16 }
        }).setOrigin(0.5);
        tile.add([g, numTxt, gradeTxt, titleTxt]);
        tile.setSize(cellW, cellH);
        tile.setInteractive({ useHandCursor: true });
        tile.on("pointerover", () => draw(true));
        tile.on("pointerout", () => draw(false));
        tile.on("pointerdown", () => {
          audio.playClick();
          this.scene.restart({ levelIndex: idx });
        });
        this.overlayContainer.add(tile);
      });
      const closeBtn = this.createSmallButton(
        cx,
        cy + cardH / 2 - 28,
        140,
        38,
        "CLOSE",
        () => {
          audio.playClick();
          this.closeOverlay();
        }
      );
      this.overlayContainer.add(closeBtn);
    }
    closeOverlay() {
      this.modalOpen = "none";
      this.overlayContainer.removeAll(true);
    }
    syncWindowGame() {
      if (!window.game) return;
      const s = window.game.state;
      s.screen = this.levelWon ? "victory" : "playing";
      s.score = platform.getTotalScore();
      s.lives = Math.max(1, Math.ceil(this.energyIntegrity / 34));
      s.level = this.level.id;
      s.totalLevels = LEVELS.length;
      s.frequency = Number(this.frequency.toFixed(2));
      s.amplitude = Math.round(this.amplitude);
      s.wavelength = Math.round(this.lastEval.wavelength);
      s.waveSpeed = this.level.waveSpeed;
      s.energy = Number(this.lastEval.energy.toFixed(1));
      s.gatesSatisfied = this.lastEval.gatesSatisfied;
      s.totalGates = this.lastEval.totalGates;
      s.lockProgress = Number(this.lockProgress.toFixed(2));
      s.overflowing = this.lastEval.overflowing;
      s.energyIntegrity = Math.round(this.energyIntegrity);
      s.grade = this.winGrade;
      s.player = {
        x: this.researcher?.x ?? 0,
        y: this.researcher?.y ?? 0,
        frequency: s.frequency,
        amplitude: s.amplitude
      };
    }
  };

  // src/main.ts
  var initialDebugState = {
    screen: "title",
    score: 0,
    lives: 3,
    level: 1,
    totalLevels: LEVELS.length,
    frequency: LEVELS[0].initialFrequency,
    amplitude: LEVELS[0].initialAmplitude,
    wavelength: LEVELS[0].waveSpeed / LEVELS[0].initialFrequency,
    waveSpeed: LEVELS[0].waveSpeed,
    energy: (LEVELS[0].initialAmplitude / 10) ** 2,
    gatesSatisfied: 0,
    totalGates: LEVELS[0].gates.length,
    lockProgress: 0,
    overflowing: false,
    energyIntegrity: 100,
    grade: null,
    player: {
      x: 0,
      y: 0,
      frequency: LEVELS[0].initialFrequency,
      amplitude: LEVELS[0].initialAmplitude
    }
  };
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-root",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#061722",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      pixelArt: false
    },
    scene: [BootScene, TitleScene, GameScene]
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
  window.game = {
    state: initialDebugState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const gameScene = phaserGame.scene.getScene("GameScene");
      const titleScene = phaserGame.scene.getScene("TitleScene");
      for (let i = 0; i < steps; i++) {
        if (gameScene && gameScene.scene.isActive()) {
          gameScene.stepSimulation(dt);
        } else if (titleScene && titleScene.scene.isActive()) {
          titleScene.stepAnimation(dt);
        }
      }
    },
    pause() {
      const active = phaserGame.scene.getScenes(true);
      active.forEach((s) => s.scene.pause());
    },
    resume() {
      const paused = phaserGame.scene.getScenes(false);
      paused.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
    startLevel(levelIndex) {
      const idx = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
      phaserGame.scene.stop("TitleScene");
      phaserGame.scene.start("GameScene", { levelIndex: idx });
    },
    setWaveParams(frequency, amplitude) {
      const gameScene = phaserGame.scene.getScene("GameScene");
      if (gameScene && gameScene.scene.isActive()) {
        gameScene.setWaveParameters(frequency, amplitude);
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJDRnBINy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3NjZW5lcy9Cb290U2NlbmUudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lRGVidWdTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBpbml0aWFsRGVidWdTdGF0ZTogR2FtZURlYnVnU3RhdGUgPSB7XG4gIHNjcmVlbjogJ3RpdGxlJyxcbiAgc2NvcmU6IDAsXG4gIGxpdmVzOiAzLFxuICBsZXZlbDogMSxcbiAgdG90YWxMZXZlbHM6IExFVkVMUy5sZW5ndGgsXG4gIGZyZXF1ZW5jeTogTEVWRUxTWzBdLmluaXRpYWxGcmVxdWVuY3ksXG4gIGFtcGxpdHVkZTogTEVWRUxTWzBdLmluaXRpYWxBbXBsaXR1ZGUsXG4gIHdhdmVsZW5ndGg6IExFVkVMU1swXS53YXZlU3BlZWQgLyBMRVZFTFNbMF0uaW5pdGlhbEZyZXF1ZW5jeSxcbiAgd2F2ZVNwZWVkOiBMRVZFTFNbMF0ud2F2ZVNwZWVkLFxuICBlbmVyZ3k6IChMRVZFTFNbMF0uaW5pdGlhbEFtcGxpdHVkZSAvIDEwKSAqKiAyLFxuICBnYXRlc1NhdGlzZmllZDogMCxcbiAgdG90YWxHYXRlczogTEVWRUxTWzBdLmdhdGVzLmxlbmd0aCxcbiAgbG9ja1Byb2dyZXNzOiAwLFxuICBvdmVyZmxvd2luZzogZmFsc2UsXG4gIGVuZXJneUludGVncml0eTogMTAwLFxuICBncmFkZTogbnVsbCxcbiAgcGxheWVyOiB7XG4gICAgeDogMCxcbiAgICB5OiAwLFxuICAgIGZyZXF1ZW5jeTogTEVWRUxTWzBdLmluaXRpYWxGcmVxdWVuY3ksXG4gICAgYW1wbGl0dWRlOiBMRVZFTFNbMF0uaW5pdGlhbEFtcGxpdHVkZSxcbiAgfSxcbn07XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMwNjE3MjInLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICBwaXhlbEFydDogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBHYW1lU2NlbmVdLFxufTtcblxuY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbnBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbi8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZTogaW5pdGlhbERlYnVnU3RhdGUsXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgY29uc3QgZ2FtZVNjZW5lID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnR2FtZVNjZW5lJykgYXMgR2FtZVNjZW5lIHwgbnVsbDtcbiAgICBjb25zdCB0aXRsZVNjZW5lID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZSgnVGl0bGVTY2VuZScpIGFzIFRpdGxlU2NlbmUgfCBudWxsO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgaWYgKGdhbWVTY2VuZSAmJiBnYW1lU2NlbmUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgICBnYW1lU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfSBlbHNlIGlmICh0aXRsZVNjZW5lICYmIHRpdGxlU2NlbmUuc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgICB0aXRsZVNjZW5lLnN0ZXBBbmltYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZXModHJ1ZSk7XG4gICAgYWN0aXZlLmZvckVhY2goKHMpID0+IHMuc2NlbmUucGF1c2UoKSk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXVzZWQgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lcyhmYWxzZSk7XG4gICAgcGF1c2VkLmZvckVhY2goKHMpID0+IHtcbiAgICAgIGlmIChzLnNjZW5lLmlzUGF1c2VkKCkpIHMuc2NlbmUucmVzdW1lKCk7XG4gICAgfSk7XG4gIH0sXG4gIHN0YXJ0TGV2ZWwobGV2ZWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxldmVsSW5kZXgpKTtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnN0b3AoJ1RpdGxlU2NlbmUnKTtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSW5kZXg6IGlkeCB9KTtcbiAgfSxcbiAgc2V0V2F2ZVBhcmFtcyhmcmVxdWVuY3k6IG51bWJlciwgYW1wbGl0dWRlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnYW1lU2NlbmUgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdHYW1lU2NlbmUnKSBhcyBHYW1lU2NlbmUgfCBudWxsO1xuICAgIGlmIChnYW1lU2NlbmUgJiYgZ2FtZVNjZW5lLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIGdhbWVTY2VuZS5zZXRXYXZlUGFyYW1ldGVycyhmcmVxdWVuY3ksIGFtcGxpdHVkZSk7XG4gICAgfVxuICB9LFxufTtcbiIsICJpbXBvcnQgeyBMZXZlbERlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVEFOS19MRU5HVEggPSA3MjA7XG5leHBvcnQgY29uc3QgVEFOS19IQUxGX0hFSUdIVCA9IDExMDtcbmV4cG9ydCBjb25zdCBGUkVRX01JTiA9IDAuNTtcbmV4cG9ydCBjb25zdCBGUkVRX01BWCA9IDMuMDtcbmV4cG9ydCBjb25zdCBBTVBfTUlOID0gMTA7XG5leHBvcnQgY29uc3QgQU1QX01BWCA9IDEwMDtcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnQW1wbGl0dWRlIENhbGlicmF0aW9uJyxcbiAgICBzdWJ0aXRsZTogJ0NvbnRyb2wgd2F2ZSBoZWlnaHQgKEEpIHdpdGhvdXQgY2hhbmdpbmcgc3BlZWQnLFxuICAgIG1lZGl1bTogJ3dhdGVyJyxcbiAgICB3YXZlU3BlZWQ6IDI0MCxcbiAgICByaW1MaW1pdDogODgsXG4gICAgaW5pdGlhbEZyZXF1ZW5jeTogMS4yLFxuICAgIGluaXRpYWxBbXBsaXR1ZGU6IDIwLFxuICAgIHBoYXNlVG9sZXJhbmNlUmFkOiAwLjM2LFxuICAgIGhpbnQ6ICdSYWlzZSBBbXBsaXR1ZGUgKEEpIHNvIGNyZXN0cyB2YXVsdCB0aGUgaHVyZGxlLCBoaXQgdGhlIGJ1b3kgZ2F0ZSwgYW5kIGR1Y2sgdW5kZXIgdGhlIGJlYW0uJyxcbiAgICB0YWtlYXdheTogJ0FtcGxpdHVkZSAoQSkgY29udHJvbHMgd2F2ZSBoZWlnaHQgYW5kIGVuZXJneSAoRSBcdTIyMUQgQVx1MDBCMikgd2l0aG91dCBjaGFuZ2luZyB3YXZlIHNwZWVkLicsXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnMScsIHg6IDM0MCwga2luZDogJ2NyZXN0JywgbWluQTogNDIsIG1heEE6IDY0IH0sXG4gICAgXSxcbiAgICBodXJkbGVzOiBbXG4gICAgICB7IHg6IDM0MCwgdG9wWTogMzIsIHdpZHRoOiAzNCB9LFxuICAgIF0sXG4gICAgYmVhbXM6IFtcbiAgICAgIHsgeDogNTQwLCBib3R0b21ZOiA3MCwgd2lkdGg6IDM2IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnV2F2ZWxlbmd0aCBTcGFjaW5nJyxcbiAgICBzdWJ0aXRsZTogJ1R1bmUgZnJlcXVlbmN5IChmKSB0byBtYXRjaCBcdTAzQkIgPSB2IC8gZicsXG4gICAgbWVkaXVtOiAnd2F0ZXInLFxuICAgIHdhdmVTcGVlZDogMjQwLFxuICAgIHJpbUxpbWl0OiA4OCxcbiAgICBpbml0aWFsRnJlcXVlbmN5OiAwLjcsXG4gICAgaW5pdGlhbEFtcGxpdHVkZTogNTIsXG4gICAgcGhhc2VUb2xlcmFuY2VSYWQ6IDAuMzQsXG4gICAgaGludDogJ0dhdGUgc3BhY2luZyBpcyAyMDAgcHguIEluY3JlYXNlIEZyZXF1ZW5jeSAoZikgdG8gc2hvcnRlbiB3YXZlbGVuZ3RoIFx1MDNCQiA9IHYvZiB1bnRpbCBib3RoIGdhdGVzIGxvY2suJyxcbiAgICB0YWtlYXdheTogJ0F0IGNvbnN0YW50IHdhdmUgc3BlZWQgdiwgaW5jcmVhc2luZyBmcmVxdWVuY3kgZiBzaG9ydGVucyB3YXZlbGVuZ3RoIFx1MDNCQiA9IHYgLyBmLicsXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnMScsIHg6IDIwMCwga2luZDogJ2NyZXN0JywgbWluQTogNDAsIG1heEE6IDY4IH0sXG4gICAgICB7IGlkOiAnZzInLCB4OiA0MDAsIGtpbmQ6ICdjcmVzdCcsIG1pbkE6IDQwLCBtYXhBOiA2OCB9LFxuICAgIF0sXG4gICAgaHVyZGxlczogW1xuICAgICAgeyB4OiAyMDAsIHRvcFk6IDMwLCB3aWR0aDogMzIgfSxcbiAgICBdLFxuICAgIGJlYW1zOiBbXG4gICAgICB7IHg6IDU4MCwgYm90dG9tWTogNzQsIHdpZHRoOiAzNiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0NyZXN0ICYgVHJvdWdoIFdlYXZlJyxcbiAgICBzdWJ0aXRsZTogJ1N5bmMgY3Jlc3RzIG92ZXIgaHVyZGxlcyBhbmQgdHJvdWdocyB1bmRlciBiZWFtcycsXG4gICAgbWVkaXVtOiAnd2F0ZXInLFxuICAgIHdhdmVTcGVlZDogMjQwLFxuICAgIHJpbUxpbWl0OiA4OCxcbiAgICBpbml0aWFsRnJlcXVlbmN5OiAxLjY1LFxuICAgIGluaXRpYWxBbXBsaXR1ZGU6IDI4LFxuICAgIHBoYXNlVG9sZXJhbmNlUmFkOiAwLjM0LFxuICAgIGhpbnQ6ICdHYXRlcyBhbHRlcm5hdGUgQ1JFU1QgXHUyNUIyIGFuZCBUUk9VR0ggXHUyNUJDIGV2ZXJ5IDEyMCBweCAoXHUwM0JCLzIgPSAxMjAgcHggXHUyMTkyIFx1MDNCQiA9IDI0MCBweCkuIFR1bmUgZiBhbmQgQSEnLFxuICAgIHRha2Vhd2F5OiAnQ3Jlc3RzIGFuZCB0cm91Z2hzIGFyZSBzZXBhcmF0ZWQgYnkgaGFsZiBhIHdhdmVsZW5ndGggKFx1MDNCQi8yKSwgcmV2ZXJzaW5nIHBoYXNlIGJ5IDE4MFx1MDBCMC4nLFxuICAgIGdhdGVzOiBbXG4gICAgICB7IGlkOiAnZzEnLCB4OiAxODAsIGtpbmQ6ICdjcmVzdCcsIG1pbkE6IDQyLCBtYXhBOiA2MiB9LFxuICAgICAgeyBpZDogJ2cyJywgeDogMzAwLCBraW5kOiAndHJvdWdoJywgbWluQTogNDIsIG1heEE6IDYyIH0sXG4gICAgICB7IGlkOiAnZzMnLCB4OiA0MjAsIGtpbmQ6ICdjcmVzdCcsIG1pbkE6IDQyLCBtYXhBOiA2MiB9LFxuICAgIF0sXG4gICAgaHVyZGxlczogW1xuICAgICAgeyB4OiAxODAsIHRvcFk6IDM0LCB3aWR0aDogMzIgfSxcbiAgICBdLFxuICAgIGJlYW1zOiBbXG4gICAgICB7IHg6IDMwMCwgYm90dG9tWTogNjYsIHdpZHRoOiAzNiB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICB0aXRsZTogJ05hcnJvdyBDb3JyaWRvcicsXG4gICAgc3VidGl0bGU6ICdNYW5hZ2UgZW5lcmd5IChFIFx1MjIxRCBBXHUwMEIyKSBhbmQgcHJldmVudCBvdmVyZmxvdycsXG4gICAgbWVkaXVtOiAnd2F0ZXInLFxuICAgIHdhdmVTcGVlZDogMjQwLFxuICAgIHJpbUxpbWl0OiA4NCxcbiAgICBpbml0aWFsRnJlcXVlbmN5OiAwLjg1LFxuICAgIGluaXRpYWxBbXBsaXR1ZGU6IDc0LFxuICAgIHBoYXNlVG9sZXJhbmNlUmFkOiAwLjMyLFxuICAgIGhpbnQ6ICdMb3dlciBBIHRvIHN0b3AgYmVhbSBzcGxhc2hlcywgdGhlbiByYWlzZSBmIHNvIFx1MDNCQiA9IDE2MCBweCAoODAgcHggaGFsZi13YXZlIGdhdGUgc3BhY2luZykuJyxcbiAgICB0YWtlYXdheTogJ0RvdWJsaW5nIGFtcGxpdHVkZSBxdWFkcnVwbGVzIHdhdmUgZW5lcmd5IChFIFx1MjIxRCBBXHUwMEIyKSwgcmlza2luZyBjb2xsaXNpb25zIGFuZCB0YW5rIG92ZXJmbG93LicsXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnMScsIHg6IDE4MCwga2luZDogJ2NyZXN0JywgbWluQTogNDIsIG1heEE6IDU1IH0sXG4gICAgICB7IGlkOiAnZzInLCB4OiAyNjAsIGtpbmQ6ICd0cm91Z2gnLCBtaW5BOiA0MiwgbWF4QTogNTUgfSxcbiAgICAgIHsgaWQ6ICdnMycsIHg6IDM0MCwga2luZDogJ2NyZXN0JywgbWluQTogNDIsIG1heEE6IDU1IH0sXG4gICAgXSxcbiAgICBodXJkbGVzOiBbXG4gICAgICB7IHg6IDE4MCwgdG9wWTogMzgsIHdpZHRoOiAzMiB9LFxuICAgIF0sXG4gICAgYmVhbXM6IFtcbiAgICAgIHsgeDogNTAwLCBib3R0b21ZOiA1OSwgd2lkdGg6IDM4IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnVGVuc2lvbiBSb3BlIExhYicsXG4gICAgc3VidGl0bGU6ICdGYXN0ZXIgbWVkaXVtICh2ID0gMzAwIHB4L3MpIHNoaWZ0cyB3YXZlbGVuZ3RoJyxcbiAgICBtZWRpdW06ICdyb3BlJyxcbiAgICB3YXZlU3BlZWQ6IDMwMCxcbiAgICByaW1MaW1pdDogODgsXG4gICAgaW5pdGlhbEZyZXF1ZW5jeTogMS4yLFxuICAgIGluaXRpYWxBbXBsaXR1ZGU6IDMyLFxuICAgIHBoYXNlVG9sZXJhbmNlUmFkOiAwLjMyLFxuICAgIGhpbnQ6ICdXYXZlIHNwZWVkIGlzIG5vdyB2ID0gMzAwIHB4L3MhIE1hdGNoIDE1MCBweCBjcmVzdCBzcGFjaW5nIHVzaW5nIGYgPSB2IC8gXHUwM0JCID0gMzAwIC8gMTUwLicsXG4gICAgdGFrZWF3YXk6ICdXYXZlIHNwZWVkIHYgZGVwZW5kcyBvbiB0aGUgbWVkaXVtOyBhIGZhc3RlciBtZWRpdW0gc3RyZXRjaGVzIFx1MDNCQiBsb25nZXIgYXQgdGhlIHNhbWUgZnJlcXVlbmN5LicsXG4gICAgZ2F0ZXM6IFtcbiAgICAgIHsgaWQ6ICdnMScsIHg6IDE2MCwga2luZDogJ2NyZXN0JywgbWluQTogNDYsIG1heEE6IDY0IH0sXG4gICAgICB7IGlkOiAnZzInLCB4OiAzMTAsIGtpbmQ6ICdjcmVzdCcsIG1pbkE6IDQ2LCBtYXhBOiA2NCB9LFxuICAgICAgeyBpZDogJ2czJywgeDogNDYwLCBraW5kOiAnY3Jlc3QnLCBtaW5BOiA0NiwgbWF4QTogNjQgfSxcbiAgICBdLFxuICAgIGh1cmRsZXM6IFtcbiAgICAgIHsgeDogMzEwLCB0b3BZOiA0MCwgd2lkdGg6IDMyIH0sXG4gICAgXSxcbiAgICBiZWFtczogW1xuICAgICAgeyB4OiA2MDAsIGJvdHRvbVk6IDY4LCB3aWR0aDogMzYgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdIYXJtb25pYyBHYXVudGxldCcsXG4gICAgc3VidGl0bGU6ICdGdWxsLXRhbmsgbXVsdGktZ2F0ZSByZXNvbmFuY2UgY2FsaWJyYXRpb24nLFxuICAgIG1lZGl1bTogJ3dhdGVyJyxcbiAgICB3YXZlU3BlZWQ6IDI0MCxcbiAgICByaW1MaW1pdDogODYsXG4gICAgaW5pdGlhbEZyZXF1ZW5jeTogMC45LFxuICAgIGluaXRpYWxBbXBsaXR1ZGU6IDMwLFxuICAgIHBoYXNlVG9sZXJhbmNlUmFkOiAwLjMwLFxuICAgIGhpbnQ6ICdBbHRlcm5hdGluZyBnYXRlcyBldmVyeSA2MCBweCAoXHUwM0JCID0gMTIwIHB4IFx1MjE5MiBmID0gMi4wMCBIeikgd2l0aCB0aWdodCA0NFx1MjAxMzU2IHB4IHZlcnRpY2FsIGNsZWFyYW5jZS4nLFxuICAgIHRha2Vhd2F5OiAnTWFzdGVyaW5nIGJvdGggZiAod2F2ZWxlbmd0aCkgYW5kIEEgKGVuZXJneS9oZWlnaHQpIHVubG9ja3MgcHJlY2lzaW9uIHdhdmUgZW5naW5lZXJpbmchJyxcbiAgICBnYXRlczogW1xuICAgICAgeyBpZDogJ2cxJywgeDogMTUwLCBraW5kOiAnY3Jlc3QnLCBtaW5BOiA0NCwgbWF4QTogNTYgfSxcbiAgICAgIHsgaWQ6ICdnMicsIHg6IDIxMCwga2luZDogJ3Ryb3VnaCcsIG1pbkE6IDQ0LCBtYXhBOiA1NiB9LFxuICAgICAgeyBpZDogJ2czJywgeDogMjcwLCBraW5kOiAnY3Jlc3QnLCBtaW5BOiA0NCwgbWF4QTogNTYgfSxcbiAgICAgIHsgaWQ6ICdnNCcsIHg6IDMzMCwga2luZDogJ3Ryb3VnaCcsIG1pbkE6IDQ0LCBtYXhBOiA1NiB9LFxuICAgICAgeyBpZDogJ2c1JywgeDogMzkwLCBraW5kOiAnY3Jlc3QnLCBtaW5BOiA0NCwgbWF4QTogNTYgfSxcbiAgICBdLFxuICAgIGh1cmRsZXM6IFtcbiAgICAgIHsgeDogMTUwLCB0b3BZOiA0MCwgd2lkdGg6IDMwIH0sXG4gICAgICB7IHg6IDM5MCwgdG9wWTogNDAsIHdpZHRoOiAzMCB9LFxuICAgIF0sXG4gICAgYmVhbXM6IFtcbiAgICAgIHsgeDogMjEwLCBib3R0b21ZOiA2MCwgd2lkdGg6IDM0IH0sXG4gICAgICB7IHg6IDU0MCwgYm90dG9tWTogNjAsIHdpZHRoOiAzNiB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgcGxhdGZvcm0gfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIFN1YnRsZSBsb2FkaW5nIGJhclxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC42KTtcbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIgKyAyNCwgYmFyVywgMTAsIDB4MGIyYzNkKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyIC0gYmFyVyAvIDIsIGhlaWdodCAvIDIgKyAyNCwgMiwgMTAsIDB4MzhlOGZmKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDE0LCAnSU5JVElBTElaSU5HIFdBVkUgVEFOSyBMQUIuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4Y2Y0ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodjogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgYmFyVyAqIHYpO1xuICAgIH0pO1xuXG4gICAgLy8gUmFzdGVyIGFydCBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhYl9iYWNrZHJvcCcsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2JhY2tkcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVzZWFyY2hlcicsICdhc3NldHMvc3ByaXRlcy9yZXNlYXJjaGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFkZGxlX3doZWVsJywgJ2Fzc2V0cy9zcHJpdGVzL3BhZGRsZV93aGVlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1b3lfeWVsbG93JywgJ2Fzc2V0cy9zcHJpdGVzL2J1b3lfeWVsbG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaHVyZGxlX2JhZmZsZScsICdhc3NldHMvc3ByaXRlcy9odXJkbGVfYmFmZmxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmVhbV9vdmVyaGVhZCcsICdhc3NldHMvc3ByaXRlcy9iZWFtX292ZXJoZWFkLnBuZycpO1xuXG4gICAgLy8gQXVkaW8gYXNzZXRzXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fbGFiJywgJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3R1bmluZ19mb3JrJywgJ2Fzc2V0cy9hdWRpby9zZnhfdHVuaW5nX2Zvcmsud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfbGV2ZWxfd2luJywgJ2Fzc2V0cy9hdWRpby9zZnhfbGV2ZWxfd2luLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NwbGFzaCcsICdhc3NldHMvYXVkaW8vc2Z4X3NwbGFzaC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2dhdGVfcGluZycsICdhc3NldHMvYXVkaW8vc2Z4X2dhdGVfcGluZy53YXYnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzICsgc2F2ZSBkYXRhIGh5ZHJhdGlvbiB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBjb25zdCBmb250c1JlYWR5ID1cbiAgICAgIHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgZG9jdW1lbnQuZm9udHM/LnJlYWR5XG4gICAgICAgID8gUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHIpID0+IHNldFRpbWVvdXQociwgNDAwKSksXG4gICAgICAgICAgXSlcbiAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIHZvaWQgUHJvbWlzZS5hbGwoW2ZvbnRzUmVhZHksIHBsYXRmb3JtLmxvYWQoKV0pLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgYXVkaW8uaW5pdCh0aGlzKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdyYWRlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICd3YXZlX3Rhbmtfc2N1bHB0b3Jfc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkTGV2ZWw6IDEsXG4gIGJlc3RHcmFkZXM6IHt9LFxuICBiZXN0U2NvcmVzOiB7fSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBHUkFERV9SQU5LOiBSZWNvcmQ8R3JhZGUsIG51bWJlcj4gPSB7IFM6IDQsIEE6IDMsIEI6IDIsIEM6IDEgfTtcblxuZnVuY3Rpb24gY2xvbmVEZWZhdWx0KCk6IFNhdmVEYXRhIHtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkTGV2ZWw6IDEsXG4gICAgYmVzdEdyYWRlczoge30sXG4gICAgYmVzdFNjb3Jlczoge30sXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICB9O1xufVxuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0JykgcmV0dXJuIGNsb25lRGVmYXVsdCgpO1xuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IGJlc3RHcmFkZXM6IFJlY29yZDxudW1iZXIsIEdyYWRlPiA9IHt9O1xuICBpZiAob2JqLmJlc3RHcmFkZXMgJiYgdHlwZW9mIG9iai5iZXN0R3JhZGVzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5iZXN0R3JhZGVzIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKGlkKSAmJiAodiA9PT0gJ1MnIHx8IHYgPT09ICdBJyB8fCB2ID09PSAnQicgfHwgdiA9PT0gJ0MnKSkge1xuICAgICAgICBiZXN0R3JhZGVzW2lkXSA9IHY7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGNvbnN0IGJlc3RTY29yZXM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5iZXN0U2NvcmVzICYmIHR5cGVvZiBvYmouYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmouYmVzdFNjb3JlcyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgdHlwZW9mIHYgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2KSkge1xuICAgICAgICBiZXN0U2NvcmVzW2lkXSA9IHY7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZExldmVsOlxuICAgICAgdHlwZW9mIG9iai51bmxvY2tlZExldmVsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkTGV2ZWwpXG4gICAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRMZXZlbCkpXG4gICAgICAgIDogMSxcbiAgICBiZXN0R3JhZGVzLFxuICAgIGJlc3RTY29yZXMsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuY2xhc3MgUGxhdGZvcm1BZGFwdGVyIHtcbiAgcHJpdmF0ZSBjYWNoZWQ6IFNhdmVEYXRhID0gY2xvbmVEZWZhdWx0KCk7XG4gIHByaXZhdGUgYXV0b1NhdmVVbnN1YjogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgZ2V0IHNhdmUoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB0aGlzLmNhY2hlZDtcbiAgfVxuXG4gIGFzeW5jIGxvYWQoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICBwZlN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgICAgXSk7XG4gICAgICAgIHRoaXMuY2FjaGVkID0gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgc3RyOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICBzdHIgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICBzdHIgPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpID8/IG51bGw7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYWNoZWQgPSBzdHIgPyBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShzdHIpKSA6IGNsb25lRGVmYXVsdCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5jYWNoZWQgPSBjbG9uZURlZmF1bHQoKTtcbiAgICB9XG4gICAgdGhpcy5yZWdpc3RlckF1dG9TYXZlKCk7XG4gICAgcmV0dXJuIHRoaXMuY2FjaGVkO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckF1dG9TYXZlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRoaXMuYXV0b1NhdmVVbnN1Yikge1xuICAgICAgdGhpcy5hdXRvU2F2ZVVuc3ViID0gcGZTdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IHRoaXMuY2FjaGVkIH0pLFxuICAgICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgcGVyc2lzdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgICBpZiAocGZTdG9yYWdlKSB7XG4gICAgICAgIGF3YWl0IHBmU3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHRoaXMuY2FjaGVkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh0aGlzLmNhY2hlZCk7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzIGdyYWNlZnVsbHlcbiAgICB9XG4gIH1cblxuICByZWNvcmRMZXZlbFdpbihsZXZlbElkOiBudW1iZXIsIGdyYWRlOiBHcmFkZSwgc2NvcmU6IG51bWJlciwgdG90YWxMZXZlbHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXZHcmFkZSA9IHRoaXMuY2FjaGVkLmJlc3RHcmFkZXNbbGV2ZWxJZF07XG4gICAgaWYgKCFwcmV2R3JhZGUgfHwgR1JBREVfUkFOS1tncmFkZV0gPiBHUkFERV9SQU5LW3ByZXZHcmFkZV0pIHtcbiAgICAgIHRoaXMuY2FjaGVkLmJlc3RHcmFkZXNbbGV2ZWxJZF0gPSBncmFkZTtcbiAgICB9XG4gICAgY29uc3QgcHJldlNjb3JlID0gdGhpcy5jYWNoZWQuYmVzdFNjb3Jlc1tsZXZlbElkXSA/PyAwO1xuICAgIGlmIChzY29yZSA+IHByZXZTY29yZSkge1xuICAgICAgdGhpcy5jYWNoZWQuYmVzdFNjb3Jlc1tsZXZlbElkXSA9IHNjb3JlO1xuICAgIH1cbiAgICBpZiAobGV2ZWxJZCA+PSB0aGlzLmNhY2hlZC51bmxvY2tlZExldmVsICYmIGxldmVsSWQgPCB0b3RhbExldmVscykge1xuICAgICAgdGhpcy5jYWNoZWQudW5sb2NrZWRMZXZlbCA9IGxldmVsSWQgKyAxO1xuICAgIH1cbiAgICB2b2lkIHRoaXMucGVyc2lzdCgpO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmNhY2hlZC5tdXRlZCA9IG11dGVkO1xuICAgIHZvaWQgdGhpcy5wZXJzaXN0KCk7XG4gIH1cblxuICBnZXRUb3RhbFNjb3JlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE9iamVjdC52YWx1ZXModGhpcy5jYWNoZWQuYmVzdFNjb3JlcykucmVkdWNlKChzdW0sIHMpID0+IHN1bSArIHMsIDApO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBwbGF0Zm9ybSA9IG5ldyBQbGF0Zm9ybUFkYXB0ZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBwbGF0Zm9ybSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIHNvdW5kTWdyOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kTWFuYWdlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0U3BsYXNoVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdENsaWNrVGltZSA9IDA7XG5cbiAgaW5pdChzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMubXV0ZWQgPSBwbGF0Zm9ybS5zYXZlLm11dGVkO1xuICAgIGlmICh0aGlzLnNvdW5kTWdyKSB7XG4gICAgICB0aGlzLnNvdW5kTWdyLm11dGUgPSB0aGlzLm11dGVkO1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICBpZiAoIXNjZW5lLnNvdW5kKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgY3R4ID0gKHNjZW5lLnNvdW5kIGFzIHVua25vd24gYXMgeyBjb250ZXh0PzogQXVkaW9Db250ZXh0IH0pLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBjdHgucmVzdW1lKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gY29udGV4dCByZXN1bWUgZXJyb3JzXG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJnbSAmJiBzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9sYWInKSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2JnbV9sYWInLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCB9KTtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuc291bmRNZ3IpIHtcbiAgICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgfVxuICAgIHBsYXRmb3JtLnNldE11dGVkKHRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkIHx8ICF0aGlzLnNvdW5kTWdyKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdENsaWNrVGltZSA8IDU1KSByZXR1cm47XG4gICAgdGhpcy5sYXN0Q2xpY2tUaW1lID0gbm93O1xuICAgIHRoaXMuc2FmZVBsYXkoJ3NmeF9jbGljaycsIDAuMzUpO1xuICB9XG5cbiAgcGxheUdhdGVQaW5nKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkIHx8ICF0aGlzLnNvdW5kTWdyKSByZXR1cm47XG4gICAgdGhpcy5zYWZlUGxheSgnc2Z4X2dhdGVfcGluZycsIDAuNDUpO1xuICB9XG5cbiAgcGxheVR1bmluZ0ZvcmsoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQgfHwgIXRoaXMuc291bmRNZ3IpIHJldHVybjtcbiAgICB0aGlzLnNhZmVQbGF5KCdzZnhfdHVuaW5nX2ZvcmsnLCAwLjYyKTtcbiAgfVxuXG4gIHBsYXlMZXZlbFdpbigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCB8fCAhdGhpcy5zb3VuZE1ncikgcmV0dXJuO1xuICAgIHRoaXMuc2FmZVBsYXkoJ3NmeF9sZXZlbF93aW4nLCAwLjY4KTtcbiAgfVxuXG4gIHBsYXlTcGxhc2goKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQgfHwgIXRoaXMuc291bmRNZ3IpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBpZiAobm93IC0gdGhpcy5sYXN0U3BsYXNoVGltZSA8IDQyMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdFNwbGFzaFRpbWUgPSBub3c7XG4gICAgdGhpcy5zYWZlUGxheSgnc2Z4X3NwbGFzaCcsIDAuNDIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYWZlUGxheShrZXk6IHN0cmluZywgdm9sdW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc291bmRNZ3IpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgcGxheWJhY2sgZXJyb3JzIGluIHJlc3RyaWN0ZWQgY29udGV4dHNcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IHBsYXRmb3JtIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgZXZhbHVhdGVXYXZlU2xvcGUsIGV2YWx1YXRlV2F2ZVkgfSBmcm9tICcuLi9waHlzaWNzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVzZWFyY2hlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYWRkbGVXaGVlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBidW95czogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSB3YXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhbmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBoYXNlID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnBoYXNlID0gMDtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsICdsYWJfYmFja2Ryb3AnKTtcbiAgICB0aGlzLnRhbmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud2F2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnJlc2VhcmNoZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmVzZWFyY2hlcicpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIHRoaXMucGFkZGxlV2hlZWwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGFkZGxlX3doZWVsJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuYnVveXMgPSBbXG4gICAgICB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnVveV95ZWxsb3cnKS5zZXRPcmlnaW4oMC41LCAwLjYyKSxcbiAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdidW95X3llbGxvdycpLnNldE9yaWdpbigwLjUsIDAuNjIpLFxuICAgICAgdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2J1b3lfeWVsbG93Jykuc2V0T3JpZ2luKDAuNSwgMC42MiksXG4gICAgXTtcblxuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idWlsZExheW91dCh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5idWlsZExheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgdG8gc3RhcnQgaW1tZWRpYXRlbHlcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMubGF1bmNoR2FtZSgwKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmxhdW5jaEdhbWUoMCkpO1xuXG4gICAgLy8gUmVnaXN0ZXIgZGVidWcgc3RhdGVcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gcGxhdGZvcm0uZ2V0VG90YWxTY29yZSgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxldmVsID0gMTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50b3RhbExldmVscyA9IExFVkVMUy5sZW5ndGg7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSkuc2V0VGludCgweDg4YjhjYyk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gUG9zaXRpb24gZGVjb3JhdGl2ZSBsaXZlIHdhdmUgdGFuayBpbiB0aGUgbG93ZXIgaGFsZlxuICAgIGNvbnN0IHRhbmtMZWZ0ID0gTWF0aC5tYXgoY29tcGFjdCA/IDk1IDogMTU1LCB3ICogMC4xNCk7XG4gICAgY29uc3QgdGFua1JpZ2h0ID0gdyAtIE1hdGgubWF4KDI0LCB3ICogMC4wNSk7XG4gICAgY29uc3QgdGFua0JvdHRvbSA9IGggLSAoY29tcGFjdCA/IDE4IDogMzQpO1xuICAgIGNvbnN0IHRhbmtIZWlnaHQgPSBNYXRoLm1pbihjb21wYWN0ID8gMTUwIDogMjUwLCBoICogMC4zOCk7XG4gICAgY29uc3QgdGFua1RvcCA9IHRhbmtCb3R0b20gLSB0YW5rSGVpZ2h0O1xuICAgIGNvbnN0IHdhdGVybGluZVkgPSB0YW5rVG9wICsgdGFua0hlaWdodCAqIDAuNTI7XG5cbiAgICAvLyBSZXNlYXJjaGVyICYgcGFkZGxlIHdoZWVsXG4gICAgY29uc3QgcmVzZWFyY2hlckggPSBNYXRoLm1pbihjb21wYWN0ID8gMTYwIDogMjUwLCBoICogMC40Mik7XG4gICAgLy8gVmlzaWJsZSBjaGFyYWN0ZXIgaGVpZ2h0IGlzIH4zMjBweCBpbnNpZGUgNTEycHggY2FudmFzXG4gICAgdGhpcy5yZXNlYXJjaGVyXG4gICAgICAuc2V0U2NhbGUocmVzZWFyY2hlckggLyAzMjApXG4gICAgICAuc2V0UG9zaXRpb24odGFua0xlZnQgKiAwLjQ2LCB0YW5rQm90dG9tICsgNCk7XG5cbiAgICBjb25zdCB3aGVlbFNpemUgPSBNYXRoLm1pbihjb21wYWN0ID8gNjIgOiA5NiwgdGFua0hlaWdodCAqIDAuNDgpO1xuICAgIHRoaXMucGFkZGxlV2hlZWxcbiAgICAgIC5zZXRTY2FsZSh3aGVlbFNpemUgLyAyNTYpXG4gICAgICAuc2V0UG9zaXRpb24odGFua0xlZnQgKyB3aGVlbFNpemUgKiAwLjEyLCB3YXRlcmxpbmVZKTtcblxuICAgIGNvbnN0IGJ1b3lTY2FsZSA9IE1hdGgubWluKGNvbXBhY3QgPyAwLjE1IDogMC4yMiwgdGFua0hlaWdodCAvIDEwNTApO1xuICAgIHRoaXMuYnVveXMuZm9yRWFjaCgoYikgPT4gYi5zZXRTY2FsZShidW95U2NhbGUpKTtcblxuICAgIC8vIERyYXcgdGFuayBnbGFzcyBmcmFtZVxuICAgIHRoaXMudGFua0dmeC5jbGVhcigpO1xuICAgIHRoaXMudGFua0dmeC5maWxsU3R5bGUoMHgwMzE4MjYsIDAuNTIpO1xuICAgIHRoaXMudGFua0dmeC5maWxsUm91bmRlZFJlY3QodGFua0xlZnQsIHRhbmtUb3AsIHRhbmtSaWdodCAtIHRhbmtMZWZ0LCB0YW5rSGVpZ2h0LCAxMCk7XG4gICAgdGhpcy50YW5rR2Z4LmxpbmVTdHlsZSgzLCAweDNjZThmZiwgMC42NSk7XG4gICAgdGhpcy50YW5rR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHRhbmtMZWZ0LCB0YW5rVG9wLCB0YW5rUmlnaHQgLSB0YW5rTGVmdCwgdGFua0hlaWdodCwgMTApO1xuXG4gICAgLy8gU3VidGxlIHdhdGVybGluZVxuICAgIHRoaXMudGFua0dmeC5saW5lU3R5bGUoMSwgMHg3ZWY2ZmYsIDAuMjgpO1xuICAgIHRoaXMudGFua0dmeC5saW5lQmV0d2Vlbih0YW5rTGVmdCArIDgsIHdhdGVybGluZVksIHRhbmtSaWdodCAtIDgsIHdhdGVybGluZVkpO1xuXG4gICAgLy8gUmVidWlsZCBjZW50ZXJlZCBUaXRsZSBVSVxuICAgIHRoaXMudWlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgY2VudGVyWCA9IHcgLyAyO1xuICAgIGNvbnN0IHRpdGxlWSA9IGNvbXBhY3QgPyBoICogMC4yMiA6IGggKiAwLjI1O1xuXG4gICAgLy8gU2xlZWsgZGFyay10ZWFsIGxhYiBoZWFkZXIgYmFja2luZyBwbGF0ZVxuICAgIGNvbnN0IHBsYXRlVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDU0MCA6IDY2MCk7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDE2NSA6IDIyNTtcbiAgICBjb25zdCBwbGF0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhdGVHZnguZmlsbFN0eWxlKDB4MDQxYTI5LCAwLjg0KTtcbiAgICBwbGF0ZUdmeC5maWxsUm91bmRlZFJlY3QoY2VudGVyWCAtIHBsYXRlVyAvIDIsIHRpdGxlWSAtIHBsYXRlSCAqIDAuMzYsIHBsYXRlVywgcGxhdGVILCAxNik7XG4gICAgcGxhdGVHZngubGluZVN0eWxlKDIsIDB4MmRlMmZmLCAwLjcyKTtcbiAgICBwbGF0ZUdmeC5zdHJva2VSb3VuZGVkUmVjdChjZW50ZXJYIC0gcGxhdGVXIC8gMiwgdGl0bGVZIC0gcGxhdGVIICogMC4zNiwgcGxhdGVXLCBwbGF0ZUgsIDE2KTtcbiAgICAvLyBDb3JuZXIgYWNjZW50IHRpY2tzXG4gICAgcGxhdGVHZngubGluZVN0eWxlKDMsIDB4ZmZkNTNkLCAwLjkpO1xuICAgIGNvbnN0IGx4ID0gY2VudGVyWCAtIHBsYXRlVyAvIDIgKyAxMjtcbiAgICBjb25zdCByeCA9IGNlbnRlclggKyBwbGF0ZVcgLyAyIC0gMTI7XG4gICAgY29uc3QgdHkgPSB0aXRsZVkgLSBwbGF0ZUggKiAwLjM2ICsgMTA7XG4gICAgcGxhdGVHZngubGluZUJldHdlZW4obHgsIHR5LCBseCArIDI0LCB0eSk7XG4gICAgcGxhdGVHZngubGluZUJldHdlZW4ocnggLSAyNCwgdHksIHJ4LCB0eSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQocGxhdGVHZngpO1xuXG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNlbnRlclgsIHRpdGxlWSAtIChjb21wYWN0ID8gNDIgOiA1NiksICdNQVJJTkUgSFlEUk9EWU5BTUlDUyBMQUIgXHUyMDIyIHYgPSBmXHUwM0JCJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDg0ZCcsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEuNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoYmFkZ2VUZXh0KTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjZW50ZXJYLCB0aXRsZVkgLSAoY29tcGFjdCA/IDggOiAxMCksICdXQVZFIFRBTksgU0NVTFBUT1InLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzM0cHgnIDogJzUwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZThmYmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA0MmEzZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodGl0bGVUZXh0KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY2VudGVyWCxcbiAgICAgICAgdGl0bGVZICsgKGNvbXBhY3QgPyAyNiA6IDM2KSxcbiAgICAgICAgJ1R1bmUgRnJlcXVlbmN5IChmKSAmIEFtcGxpdHVkZSAoQSkgdG8gZ3VpZGUgd2F2ZXMgdGhyb3VnaCBidW95IGdhdGVzJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWVlOWY4JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHBsYXRlVyAtIDM2IH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChzdWJ0aXRsZVRleHQpO1xuXG4gICAgLy8gUHJpbWFyeSBTVEFSVCBidXR0b25cbiAgICBjb25zdCBidG5ZID0gdGl0bGVZICsgKGNvbXBhY3QgPyA3NCA6IDk4KTtcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDIwMCA6IDI0MDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ2IDogNTQ7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlTGFiQnV0dG9uKFxuICAgICAgY2VudGVyWCxcbiAgICAgIGJ0blksXG4gICAgICBidG5XLFxuICAgICAgYnRuSCxcbiAgICAgICdTVEFSVCBMQUInLFxuICAgICAgMHgxNGI4ZDQsXG4gICAgICAweDU4ZjRmZixcbiAgICAgICcjMDMxYTI2JyxcbiAgICAgICgpID0+IHRoaXMubGF1bmNoR2FtZSgwKVxuICAgICk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoc3RhcnRCdG4pO1xuXG4gICAgLy8gU3VidGxlIHNhdmVkIHByb2dyZXNzIGluZGljYXRvciBpZiBwbGF5ZXIgYWxyZWFkeSBjb21wbGV0ZWQgbGV2ZWxzXG4gICAgY29uc3QgY2xlYXJlZENvdW50ID0gT2JqZWN0LmtleXMocGxhdGZvcm0uc2F2ZS5iZXN0R3JhZGVzKS5sZW5ndGg7XG4gICAgaWYgKGNsZWFyZWRDb3VudCA+IDApIHtcbiAgICAgIGNvbnN0IHByb2dUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgY2VudGVyWCxcbiAgICAgICAgICBidG5ZICsgKGNvbXBhY3QgPyAzNCA6IDQyKSxcbiAgICAgICAgICBgTEFCUyBDTEVBUkVEOiAke2NsZWFyZWRDb3VudH0vJHtMRVZFTFMubGVuZ3RofSAgXHUyMDIyICBUT1RBTCBTQ09SRTogJHtwbGF0Zm9ybS5nZXRUb3RhbFNjb3JlKCl9YCxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzdlZTZmNScsXG4gICAgICAgICAgfVxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMudWlDb250YWluZXIuYWRkKHByb2dUZXh0KTtcbiAgICB9XG5cbiAgICAvLyBTdG9yZSB0YW5rIHJlY3Qgb24gc2NlbmUgZGF0YSBmb3IgdXBkYXRlIGxvb3BcbiAgICB0aGlzLmRhdGEuc2V0KCd0YW5rUmVjdCcsIHtcbiAgICAgIGxlZnQ6IHRhbmtMZWZ0LFxuICAgICAgcmlnaHQ6IHRhbmtSaWdodCxcbiAgICAgIHRvcDogdGFua1RvcCxcbiAgICAgIGJvdHRvbTogdGFua0JvdHRvbSxcbiAgICAgIHdhdGVybGluZVksXG4gICAgICBoZWlnaHQ6IHRhbmtIZWlnaHQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUxhYkJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChob3ZlcmVkOiBib29sZWFuLCBwcmVzc2VkOiBib29sZWFuKSA9PiB7XG4gICAgICBnZnguY2xlYXIoKTtcbiAgICAgIGNvbnN0IGNvbCA9IHByZXNzZWQgPyAweDBlOTRhZCA6IGhvdmVyZWQgPyAweDM1ZTBmYSA6IGZpbGxDb2xvcjtcbiAgICAgIGdmeC5maWxsU3R5bGUoY29sLCAxKTtcbiAgICAgIGdmeC5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICAgIGdmeC5saW5lU3R5bGUoMi41LCBib3JkZXJDb2xvciwgMSk7XG4gICAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UsIGZhbHNlKTtcblxuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGggPiA0OCA/ICcyMnB4JyA6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0ZXh0Q29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbZ2Z4LCB0ZXh0XSk7XG4gICAgY29udGFpbmVyLnNldFNpemUodywgaCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3KHRydWUsIGZhbHNlKSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhdyhmYWxzZSwgZmFsc2UpKTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgZHJhdyh0cnVlLCB0cnVlKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIHJldHVybiBjb250YWluZXI7XG4gIH1cblxuICBwcml2YXRlIGxhdW5jaEdhbWUobGV2ZWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSW5kZXggfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBBbmltYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBBbmltYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZyZXEgPSAxLjE7XG4gICAgY29uc3QgYW1wID0gMjg7XG4gICAgY29uc3QgbGFtYmRhID0gMjIwO1xuICAgIHRoaXMucGhhc2UgKz0gMiAqIE1hdGguUEkgKiBmcmVxICogZHQ7XG4gICAgdGhpcy5wYWRkbGVXaGVlbC5yb3RhdGlvbiArPSAyICogTWF0aC5QSSAqIGZyZXEgKiBkdCAqIDAuNDU7XG5cbiAgICBjb25zdCByZWN0ID0gdGhpcy5kYXRhLmdldCgndGFua1JlY3QnKSBhc1xuICAgICAgfCB7XG4gICAgICAgICAgbGVmdDogbnVtYmVyO1xuICAgICAgICAgIHJpZ2h0OiBudW1iZXI7XG4gICAgICAgICAgdG9wOiBudW1iZXI7XG4gICAgICAgICAgYm90dG9tOiBudW1iZXI7XG4gICAgICAgICAgd2F0ZXJsaW5lWTogbnVtYmVyO1xuICAgICAgICAgIGhlaWdodDogbnVtYmVyO1xuICAgICAgICB9XG4gICAgICB8IHVuZGVmaW5lZDtcbiAgICBpZiAoIXJlY3QpIHJldHVybjtcblxuICAgIGNvbnN0IHRhbmtXID0gcmVjdC5yaWdodCAtIHJlY3QubGVmdDtcbiAgICBjb25zdCBzY2FsZVkgPSByZWN0LmhlaWdodCAvIDIxMDtcblxuICAgIHRoaXMud2F2ZUdmeC5jbGVhcigpO1xuXG4gICAgLy8gVHJhbnNsdWNlbnQgY3lhbiB3YXRlciBwb2x5Z29uXG4gICAgdGhpcy53YXZlR2Z4LmZpbGxTdHlsZSgweDBjYjhkOCwgMC4zNik7XG4gICAgdGhpcy53YXZlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMud2F2ZUdmeC5tb3ZlVG8ocmVjdC5sZWZ0ICsgNCwgcmVjdC5ib3R0b20gLSA0KTtcbiAgICBjb25zdCBzdGVwcyA9IDgwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBseCA9IHQgKiA3MjA7XG4gICAgICBjb25zdCBzeCA9IHJlY3QubGVmdCArIDQgKyB0ICogKHRhbmtXIC0gOCk7XG4gICAgICBjb25zdCB3eSA9IGV2YWx1YXRlV2F2ZVkobHgsIGFtcCwgbGFtYmRhLCB0aGlzLnBoYXNlLCA5MDApO1xuICAgICAgY29uc3Qgc3kgPSByZWN0LndhdGVybGluZVkgLSB3eSAqIHNjYWxlWTtcbiAgICAgIHRoaXMud2F2ZUdmeC5saW5lVG8oc3gsIHN5KTtcbiAgICB9XG4gICAgdGhpcy53YXZlR2Z4LmxpbmVUbyhyZWN0LnJpZ2h0IC0gNCwgcmVjdC5ib3R0b20gLSA0KTtcbiAgICB0aGlzLndhdmVHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy53YXZlR2Z4LmZpbGxQYXRoKCk7XG5cbiAgICAvLyBPdXRlciBnbG93IHN0cm9rZVxuICAgIHRoaXMud2F2ZUdmeC5saW5lU3R5bGUoNywgMHgxZWUzZmYsIDAuMjUpO1xuICAgIHRoaXMud2F2ZUdmeC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgbHggPSB0ICogNzIwO1xuICAgICAgY29uc3Qgc3ggPSByZWN0LmxlZnQgKyA0ICsgdCAqICh0YW5rVyAtIDgpO1xuICAgICAgY29uc3Qgd3kgPSBldmFsdWF0ZVdhdmVZKGx4LCBhbXAsIGxhbWJkYSwgdGhpcy5waGFzZSwgOTAwKTtcbiAgICAgIGNvbnN0IHN5ID0gcmVjdC53YXRlcmxpbmVZIC0gd3kgKiBzY2FsZVk7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy53YXZlR2Z4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgZWxzZSB0aGlzLndhdmVHZngubGluZVRvKHN4LCBzeSk7XG4gICAgfVxuICAgIHRoaXMud2F2ZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDcmlzcCBicmlnaHQgY3lhbiBjcmVzdCBsaW5lXG4gICAgdGhpcy53YXZlR2Z4LmxpbmVTdHlsZSgzLCAweDljZmFmZiwgMC45NSk7XG4gICAgdGhpcy53YXZlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEJvYmJpbmcgeWVsbG93IGJ1b3lzIHJpZGluZyB0aGUgd2F2ZVxuICAgIGNvbnN0IGJ1b3lYcyA9IFsxODAsIDM4MCwgNTYwXTtcbiAgICB0aGlzLmJ1b3lzLmZvckVhY2goKGIsIGkpID0+IHtcbiAgICAgIGNvbnN0IGx4ID0gYnVveVhzW2ldO1xuICAgICAgY29uc3QgdCA9IGx4IC8gNzIwO1xuICAgICAgY29uc3Qgc3ggPSByZWN0LmxlZnQgKyA0ICsgdCAqICh0YW5rVyAtIDgpO1xuICAgICAgY29uc3Qgd3kgPSBldmFsdWF0ZVdhdmVZKGx4LCBhbXAsIGxhbWJkYSwgdGhpcy5waGFzZSwgOTAwKTtcbiAgICAgIGNvbnN0IHNsb3BlID0gZXZhbHVhdGVXYXZlU2xvcGUobHgsIGFtcCwgbGFtYmRhLCB0aGlzLnBoYXNlLCA5MDApO1xuICAgICAgYi5zZXRQb3NpdGlvbihzeCwgcmVjdC53YXRlcmxpbmVZIC0gd3kgKiBzY2FsZVkpO1xuICAgICAgYi5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5DbGFtcCgtTWF0aC5hdGFuKHNsb3BlICogMC40NSksIC0wLjM1LCAwLjM1KSk7XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHYXRlRXZhbCwgR3JhZGUsIExldmVsRGVmLCBUYW5rRXZhbHVhdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVdhdmVsZW5ndGgod2F2ZVNwZWVkOiBudW1iZXIsIGZyZXF1ZW5jeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIHdhdmVTcGVlZCAvIE1hdGgubWF4KDAuMSwgZnJlcXVlbmN5KTtcbn1cblxuLyoqIFJlbGF0aXZlIHdhdmUgZW5lcmd5IEUgcHJvcG9ydGlvbmFsIHRvIEFeMiAobm9ybWFsaXplZCBzbyBBPTEwID0+IEU9MS4wKSAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVXYXZlRW5lcmd5KGFtcGxpdHVkZTogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3Qgbm9ybSA9IGFtcGxpdHVkZSAvIDEwO1xuICByZXR1cm4gbm9ybSAqIG5vcm07XG59XG5cbi8qKiBXcmFwIGFuZ2xlIGludG8gWy1QSSwgUEldICovXG5leHBvcnQgZnVuY3Rpb24gd3JhcEFuZ2xlKHJhZDogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IGEgPSAocmFkICsgTWF0aC5QSSkgJSAoMiAqIE1hdGguUEkpO1xuICBpZiAoYSA8IDApIGEgKz0gMiAqIE1hdGguUEk7XG4gIHJldHVybiBhIC0gTWF0aC5QSTtcbn1cblxuLyoqXG4gKiBDb21wdXRlIHdhdmUgZGlzcGxhY2VtZW50IHkoeCwgcGhhc2UpIGluIHRhbmsgY29vcmRpbmF0ZXMgKCt5IGlzIFVQKS5cbiAqIEluY2x1ZGVzIGEgc21vb3RoIHJhbXAtaW4gbmVhciB0aGUgcGFkZGxlIHdoZWVsICh4ID0gMC4uMjgpIGFuZCBvcHRpb25hbFxuICogd2F2ZWZyb250IHByb3BhZ2F0aW9uIGVudmVsb3BlIHdoZW4gYSBsZXZlbCBzdGFydHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVdhdmVZKFxuICB4OiBudW1iZXIsXG4gIGFtcGxpdHVkZTogbnVtYmVyLFxuICB3YXZlbGVuZ3RoOiBudW1iZXIsXG4gIHBoYXNlOiBudW1iZXIsXG4gIGZyb250WDogbnVtYmVyXG4pOiBudW1iZXIge1xuICBpZiAoeCA+IGZyb250WCArIDI0KSByZXR1cm4gMDtcbiAgY29uc3QgcGFkZGxlUmFtcCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHggLyAyOCkpO1xuICBjb25zdCBmcm9udEVudiA9XG4gICAgeCA8PSBmcm9udFggLSAyNFxuICAgICAgPyAxXG4gICAgICA6IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIChmcm9udFggKyAyNCAtIHgpIC8gNDgpKTtcbiAgcmV0dXJuIGFtcGxpdHVkZSAqIHBhZGRsZVJhbXAgKiBmcm9udEVudiAqIE1hdGguc2luKCgyICogTWF0aC5QSSAqIHgpIC8gd2F2ZWxlbmd0aCAtIHBoYXNlKTtcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZSB0aGUgc2xvcGUgZHkvZHggYXQgeCBmb3IgdGlsdGluZyBib2JiaW5nIGJ1b3lzIHJlYWxpc3RpY2FsbHkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVdhdmVTbG9wZShcbiAgeDogbnVtYmVyLFxuICBhbXBsaXR1ZGU6IG51bWJlcixcbiAgd2F2ZWxlbmd0aDogbnVtYmVyLFxuICBwaGFzZTogbnVtYmVyLFxuICBmcm9udFg6IG51bWJlclxuKTogbnVtYmVyIHtcbiAgaWYgKHggPiBmcm9udFgpIHJldHVybiAwO1xuICBjb25zdCBrID0gKDIgKiBNYXRoLlBJKSAvIHdhdmVsZW5ndGg7XG4gIHJldHVybiBhbXBsaXR1ZGUgKiBrICogTWF0aC5jb3MoayAqIHggLSBwaGFzZSk7XG59XG5cbi8qKlxuICogRXZhbHVhdGUgYWxsIGdhdGVzLCBodXJkbGVzLCBvdmVyaGVhZCBiZWFtcywgYW5kIG92ZXJmbG93IGNvbmRpdGlvbnMgZm9yIGEgbGV2ZWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVRhbmtTdGF0ZShcbiAgbGV2ZWw6IExldmVsRGVmLFxuICBmcmVxdWVuY3k6IG51bWJlcixcbiAgYW1wbGl0dWRlOiBudW1iZXJcbik6IFRhbmtFdmFsdWF0aW9uIHtcbiAgY29uc3Qgd2F2ZWxlbmd0aCA9IGNvbXB1dGVXYXZlbGVuZ3RoKGxldmVsLndhdmVTcGVlZCwgZnJlcXVlbmN5KTtcbiAgY29uc3QgZW5lcmd5ID0gY29tcHV0ZVdhdmVFbmVyZ3koYW1wbGl0dWRlKTtcbiAgY29uc3Qgb3ZlcmZsb3dpbmcgPSBhbXBsaXR1ZGUgPiBsZXZlbC5yaW1MaW1pdDtcblxuICBjb25zdCBjb2xsaWRpbmdIdXJkbGVJbmRpY2VzOiBudW1iZXJbXSA9IFtdO1xuICBsZXZlbC5odXJkbGVzLmZvckVhY2goKGgsIGlkeCkgPT4ge1xuICAgIGlmIChhbXBsaXR1ZGUgPD0gaC50b3BZICsgMSkge1xuICAgICAgY29sbGlkaW5nSHVyZGxlSW5kaWNlcy5wdXNoKGlkeCk7XG4gICAgfVxuICB9KTtcbiAgY29uc3QgaHVyZGxlQ29sbGlkaW5nID0gY29sbGlkaW5nSHVyZGxlSW5kaWNlcy5sZW5ndGggPiAwO1xuXG4gIGNvbnN0IGNvbGxpZGluZ0JlYW1JbmRpY2VzOiBudW1iZXJbXSA9IFtdO1xuICBsZXZlbC5iZWFtcy5mb3JFYWNoKChiLCBpZHgpID0+IHtcbiAgICBpZiAoYW1wbGl0dWRlID49IGIuYm90dG9tWSAtIDEpIHtcbiAgICAgIGNvbGxpZGluZ0JlYW1JbmRpY2VzLnB1c2goaWR4KTtcbiAgICB9XG4gIH0pO1xuICBjb25zdCBiZWFtQ29sbGlkaW5nID0gY29sbGlkaW5nQmVhbUluZGljZXMubGVuZ3RoID4gMDtcblxuICAvLyBQaGFzZSByZWZlcmVuY2UgaXMgR2F0ZSAwXG4gIGNvbnN0IHJlZkdhdGUgPSBsZXZlbC5nYXRlc1swXTtcbiAgY29uc3QgcmVmVGFyZ2V0UGhhc2UgPSByZWZHYXRlID8gKHJlZkdhdGUua2luZCA9PT0gJ2NyZXN0JyA/IE1hdGguUEkgLyAyIDogLU1hdGguUEkgLyAyKSA6IE1hdGguUEkgLyAyO1xuXG4gIGNvbnN0IGdhdGVSZXN1bHRzOiBHYXRlRXZhbFtdID0gbGV2ZWwuZ2F0ZXMubWFwKChnYXRlLCBpbmRleCkgPT4ge1xuICAgIGNvbnN0IGFtcE9rID0gYW1wbGl0dWRlID49IGdhdGUubWluQSAmJiBhbXBsaXR1ZGUgPD0gZ2F0ZS5tYXhBO1xuICAgIGlmIChpbmRleCA9PT0gMCB8fCBsZXZlbC5nYXRlcy5sZW5ndGggPD0gMSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaWQ6IGdhdGUuaWQsXG4gICAgICAgIGFtcE9rLFxuICAgICAgICBwaGFzZU9rOiB0cnVlLFxuICAgICAgICBzYXRpc2ZpZWQ6IGFtcE9rICYmICFvdmVyZmxvd2luZyAmJiAhaHVyZGxlQ29sbGlkaW5nICYmICFiZWFtQ29sbGlkaW5nLFxuICAgICAgICBwaGFzZUVycm9yUmFkOiAwLFxuICAgICAgICB3YXZlbGVuZ3RoSGludDogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgZHggPSBnYXRlLnggLSByZWZHYXRlLng7XG4gICAgY29uc3QgZXhwZWN0ZWRQaGFzZURlbHRhID1cbiAgICAgIChnYXRlLmtpbmQgPT09ICdjcmVzdCcgPyBNYXRoLlBJIC8gMiA6IC1NYXRoLlBJIC8gMikgLSByZWZUYXJnZXRQaGFzZTtcbiAgICAvLyBBcyB3YXZlIHRyYXZlbHMgcmlnaHQsIHNwYXRpYWwgcGhhc2UgaW5jcmVhc2VzIGJ5IDIqUEkqZHgvbGFtYmRhLlxuICAgIC8vIFdlIHdhbnQgMipQSSpkeC9sYW1iZGEgXHUyMjYxIGV4cGVjdGVkUGhhc2VEZWx0YSAobW9kIDIqUEkpXG4gICAgY29uc3QgYWN0dWFsUGhhc2VEZWx0YSA9ICgyICogTWF0aC5QSSAqIGR4KSAvIHdhdmVsZW5ndGg7XG4gICAgY29uc3QgZXJyID0gd3JhcEFuZ2xlKGFjdHVhbFBoYXNlRGVsdGEgLSBleHBlY3RlZFBoYXNlRGVsdGEpO1xuICAgIGNvbnN0IHBoYXNlT2sgPSBNYXRoLmFicyhlcnIpIDw9IGxldmVsLnBoYXNlVG9sZXJhbmNlUmFkO1xuXG4gICAgLy8gRGV0ZXJtaW5lIGhlbHBmdWwgZGlyZWN0aW9uIGhpbnQ6XG4gICAgLy8gSWYgZXJyIDwgMCwgYWN0dWFsUGhhc2VEZWx0YSBpcyBzbGlnaHRseSBiZWxvdyB0YXJnZXQgPT4gbGFtYmRhIGlzIHRvbyBsb25nID0+IGluY3JlYXNlIGYhXG4gICAgLy8gSWYgZXJyID4gMCwgYWN0dWFsUGhhc2VEZWx0YSBpcyBzbGlnaHRseSBhYm92ZSB0YXJnZXQgPT4gbGFtYmRhIGlzIHRvbyBzaG9ydCA9PiBkZWNyZWFzZSBmIVxuICAgIGNvbnN0IHdhdmVsZW5ndGhIaW50OiAtMSB8IDAgfCAxID0gcGhhc2VPayA/IDAgOiBlcnIgPCAwID8gMSA6IC0xO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBnYXRlLmlkLFxuICAgICAgYW1wT2ssXG4gICAgICBwaGFzZU9rLFxuICAgICAgc2F0aXNmaWVkOiBhbXBPayAmJiBwaGFzZU9rICYmICFvdmVyZmxvd2luZyAmJiAhaHVyZGxlQ29sbGlkaW5nICYmICFiZWFtQ29sbGlkaW5nLFxuICAgICAgcGhhc2VFcnJvclJhZDogZXJyLFxuICAgICAgd2F2ZWxlbmd0aEhpbnQsXG4gICAgfTtcbiAgfSk7XG5cbiAgY29uc3QgZ2F0ZXNTYXRpc2ZpZWQgPSBnYXRlUmVzdWx0cy5maWx0ZXIoKGcpID0+IGcuc2F0aXNmaWVkKS5sZW5ndGg7XG4gIGNvbnN0IHRvdGFsR2F0ZXMgPSBnYXRlUmVzdWx0cy5sZW5ndGg7XG4gIGNvbnN0IGFsbFNhdGlzZmllZCA9XG4gICAgZ2F0ZXNTYXRpc2ZpZWQgPT09IHRvdGFsR2F0ZXMgJiZcbiAgICAhb3ZlcmZsb3dpbmcgJiZcbiAgICAhaHVyZGxlQ29sbGlkaW5nICYmXG4gICAgIWJlYW1Db2xsaWRpbmc7XG5cbiAgLy8gQnVpbGQgY29uY2lzZSwgYWN0aW9uYWJsZSBsYWIgc3RhdHVzIG1lc3NhZ2VcbiAgbGV0IHN0YXR1c01lc3NhZ2UgPSAnVHVuZSBmIGFuZCBBIHRvIGFsaWduIGFsbCBidW95IGdhdGVzJztcbiAgbGV0IHN0YXR1c1NldmVyaXR5OiAnb2snIHwgJ3dhcm4nIHwgJ2Vycm9yJyB8ICdpbmZvJyA9ICdpbmZvJztcblxuICBpZiAob3ZlcmZsb3dpbmcpIHtcbiAgICBzdGF0dXNNZXNzYWdlID0gJ09WRVJGTE9XISBMb3dlciBBbXBsaXR1ZGUgKEEpIHRvIHNhdmUgZW5lcmd5JztcbiAgICBzdGF0dXNTZXZlcml0eSA9ICdlcnJvcic7XG4gIH0gZWxzZSBpZiAoYmVhbUNvbGxpZGluZykge1xuICAgIHN0YXR1c01lc3NhZ2UgPSAnQkVBTSBTVFJJS0UhIExvd2VyIEFtcGxpdHVkZSAoQSkgdG8gZHVjayB1bmRlcic7XG4gICAgc3RhdHVzU2V2ZXJpdHkgPSAnZXJyb3InO1xuICB9IGVsc2UgaWYgKGh1cmRsZUNvbGxpZGluZykge1xuICAgIHN0YXR1c01lc3NhZ2UgPSAnSFVSRExFIEJMT0NLISBSYWlzZSBBbXBsaXR1ZGUgKEEpIHRvIHZhdWx0IG92ZXInO1xuICAgIHN0YXR1c1NldmVyaXR5ID0gJ3dhcm4nO1xuICB9IGVsc2UgaWYgKGFsbFNhdGlzZmllZCkge1xuICAgIHN0YXR1c01lc3NhZ2UgPSAnUkVTT05BTkNFIEFMSUdORUQgXHUyMDE0IEhvbGQgc3RlYWR5IHRvIGxvY2shJztcbiAgICBzdGF0dXNTZXZlcml0eSA9ICdvayc7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgYW1wRmFpbGVkID0gZ2F0ZVJlc3VsdHMuZmluZCgoZykgPT4gIWcuYW1wT2spO1xuICAgIGNvbnN0IHBoYXNlRmFpbGVkID0gZ2F0ZVJlc3VsdHMuZmluZCgoZykgPT4gIWcucGhhc2VPayk7XG4gICAgaWYgKGFtcEZhaWxlZCkge1xuICAgICAgY29uc3QgZ2F0ZURlZiA9IGxldmVsLmdhdGVzLmZpbmQoKGcpID0+IGcuaWQgPT09IGFtcEZhaWxlZC5pZCkhO1xuICAgICAgaWYgKGFtcGxpdHVkZSA8IGdhdGVEZWYubWluQSkge1xuICAgICAgICBzdGF0dXNNZXNzYWdlID0gYENyZXN0cyB0b28gbG93IFx1MjAxNCByYWlzZSBBbXBsaXR1ZGUgYWJvdmUgJHtnYXRlRGVmLm1pbkF9IHB4YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXR1c01lc3NhZ2UgPSBgQ3Jlc3RzIHRvbyBoaWdoIFx1MjAxNCBsb3dlciBBbXBsaXR1ZGUgYmVsb3cgJHtnYXRlRGVmLm1heEF9IHB4YDtcbiAgICAgIH1cbiAgICAgIHN0YXR1c1NldmVyaXR5ID0gJ3dhcm4nO1xuICAgIH0gZWxzZSBpZiAocGhhc2VGYWlsZWQpIHtcbiAgICAgIGlmIChwaGFzZUZhaWxlZC53YXZlbGVuZ3RoSGludCA9PT0gMSkge1xuICAgICAgICBzdGF0dXNNZXNzYWdlID0gJ1dhdmVsZW5ndGggXHUwM0JCIHRvbyBsb25nIFx1MjAxNCBpbmNyZWFzZSBGcmVxdWVuY3kgKGYpJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXR1c01lc3NhZ2UgPSAnV2F2ZWxlbmd0aCBcdTAzQkIgdG9vIHNob3J0IFx1MjAxNCBkZWNyZWFzZSBGcmVxdWVuY3kgKGYpJztcbiAgICAgIH1cbiAgICAgIHN0YXR1c1NldmVyaXR5ID0gJ2luZm8nO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgd2F2ZWxlbmd0aCxcbiAgICBlbmVyZ3ksXG4gICAgZ2F0ZVJlc3VsdHMsXG4gICAgZ2F0ZXNTYXRpc2ZpZWQsXG4gICAgdG90YWxHYXRlcyxcbiAgICBodXJkbGVDb2xsaWRpbmcsXG4gICAgY29sbGlkaW5nSHVyZGxlSW5kaWNlcyxcbiAgICBiZWFtQ29sbGlkaW5nLFxuICAgIGNvbGxpZGluZ0JlYW1JbmRpY2VzLFxuICAgIG92ZXJmbG93aW5nLFxuICAgIGFsbFNhdGlzZmllZCxcbiAgICBzdGF0dXNNZXNzYWdlLFxuICAgIHN0YXR1c1NldmVyaXR5LFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZUdyYWRlKGVuZXJneUludGVncml0eTogbnVtYmVyKTogR3JhZGUge1xuICBpZiAoZW5lcmd5SW50ZWdyaXR5ID49IDkwKSByZXR1cm4gJ1MnO1xuICBpZiAoZW5lcmd5SW50ZWdyaXR5ID49IDc1KSByZXR1cm4gJ0EnO1xuICBpZiAoZW5lcmd5SW50ZWdyaXR5ID49IDU1KSByZXR1cm4gJ0InO1xuICByZXR1cm4gJ0MnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ3JhZGVUb1Njb3JlKGdyYWRlOiBHcmFkZSwgZW5lcmd5SW50ZWdyaXR5OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBiYXNlID0gZ3JhZGUgPT09ICdTJyA/IDEwMDAgOiBncmFkZSA9PT0gJ0EnID8gODAwIDogZ3JhZGUgPT09ICdCJyA/IDYwMCA6IDQwMDtcbiAgcmV0dXJuIE1hdGgucm91bmQoYmFzZSArIGVuZXJneUludGVncml0eSAqIDUpO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQU1QX01BWCxcbiAgQU1QX01JTixcbiAgRlJFUV9NQVgsXG4gIEZSRVFfTUlOLFxuICBMRVZFTFMsXG4gIFRBTktfSEFMRl9IRUlHSFQsXG4gIFRBTktfTEVOR1RILFxufSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgY29tcHV0ZUdyYWRlLFxuICBldmFsdWF0ZVRhbmtTdGF0ZSxcbiAgZXZhbHVhdGVXYXZlU2xvcGUsXG4gIGV2YWx1YXRlV2F2ZVksXG4gIGdyYWRlVG9TY29yZSxcbn0gZnJvbSAnLi4vcGh5c2ljcyc7XG5pbXBvcnQgeyBwbGF0Zm9ybSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEdyYWRlLCBMZXZlbERlZiwgVGFua0V2YWx1YXRpb24gfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSaXBwbGVSaW5nIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEg6IG51bWJlcjtcbiAgY29uc29sZUg6IG51bWJlcjtcbiAgdGFua0xlZnQ6IG51bWJlcjtcbiAgdGFua1JpZ2h0OiBudW1iZXI7XG4gIHRhbmtUb3A6IG51bWJlcjtcbiAgdGFua0JvdHRvbTogbnVtYmVyO1xuICB0YW5rVzogbnVtYmVyO1xuICB0YW5rSDogbnVtYmVyO1xuICB3YXRlcmxpbmVZOiBudW1iZXI7XG4gIHNjYWxlWDogbnVtYmVyO1xuICBzY2FsZVk6IG51bWJlcjtcbiAgZnJlcVRyYWNrOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB3OiBudW1iZXI7IGg6IG51bWJlciB9O1xuICBhbXBUcmFjazogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfTtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbGV2ZWwhOiBMZXZlbERlZjtcblxuICAvLyBXYXZlIHN0YXRlXG4gIHByaXZhdGUgZnJlcXVlbmN5ID0gMS4yO1xuICBwcml2YXRlIGFtcGxpdHVkZSA9IDI0O1xuICBwcml2YXRlIHBoYXNlID0gMDtcbiAgcHJpdmF0ZSBmcm9udFggPSAwO1xuICBwcml2YXRlIGxvY2tQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgZW5lcmd5SW50ZWdyaXR5ID0gMTAwO1xuICBwcml2YXRlIGxldmVsV29uID0gZmFsc2U7XG4gIHByaXZhdGUgd2luR3JhZGU6IEdyYWRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJldkdhdGVTYXRpc2ZpZWQ6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHByZXZBbGxTYXRpc2ZpZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcGxhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgaGludEZsYXNoVGltZXIgPSAwO1xuXG4gIC8vIEludGVyYWN0aXZlIHNsaWRlciBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZVNsaWRlcjogJ2ZyZXEnIHwgJ2FtcCcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb2RhbE9wZW46ICdub25lJyB8ICd2aWN0b3J5JyB8ICdsZXZlbHMnID0gJ25vbmUnO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmVzZWFyY2hlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwYWRkbGVXaGVlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0YW5rQmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRhbmtGcm9udEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB2ZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2xpZGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgaHVyZGxlU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBiZWFtU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBidW95U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBnYXRlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gU3RhdGljICYgZHluYW1pYyBVSSBjb250YWluZXJzXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjb25zb2xlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBEeW5hbWljIEhVRCB0ZXh0c1xuICBwcml2YXRlIHR4dExldmVsVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRNZWRpdW1CYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEZvcm11bGEhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRFbmVyZ3khOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRGcmVxVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0QW1wVmFsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0U3RhdHVzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHh0TG9ja1BjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHR4dEhpbnRCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRNdXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0eHRDYWxpcGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gS2V5Ym9hcmQgY3Vyc29yc1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlXPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlTPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICAvLyBQYXJ0aWNsZXMgJiByaXBwbGVzXG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlUmluZ1tdID0gW107XG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBsYXN0RXZhbCE6IFRhbmtFdmFsdWF0aW9uO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgbGV2ZWxJbmRleD86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGRhdGE/LmxldmVsSW5kZXggPz8gMClcbiAgICApO1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICB0aGlzLmZyZXF1ZW5jeSA9IHRoaXMubGV2ZWwuaW5pdGlhbEZyZXF1ZW5jeTtcbiAgICB0aGlzLmFtcGxpdHVkZSA9IHRoaXMubGV2ZWwuaW5pdGlhbEFtcGxpdHVkZTtcbiAgICB0aGlzLnBoYXNlID0gMDtcbiAgICB0aGlzLmZyb250WCA9IDQwO1xuICAgIHRoaXMubG9ja1Byb2dyZXNzID0gMDtcbiAgICB0aGlzLmVuZXJneUludGVncml0eSA9IDEwMDtcbiAgICB0aGlzLmxldmVsV29uID0gZmFsc2U7XG4gICAgdGhpcy53aW5HcmFkZSA9IG51bGw7XG4gICAgdGhpcy5wcmV2R2F0ZVNhdGlzZmllZCA9IHRoaXMubGV2ZWwuZ2F0ZXMubWFwKCgpID0+IGZhbHNlKTtcbiAgICB0aGlzLnByZXZBbGxTYXRpc2ZpZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmhpbnRGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmFjdGl2ZVNsaWRlciA9IG51bGw7XG4gICAgdGhpcy5tb2RhbE9wZW4gPSAnbm9uZSc7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmh1cmRsZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmJlYW1TcHJpdGVzID0gW107XG4gICAgdGhpcy5idW95U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZ2F0ZUxhYmVscyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgJ2xhYl9iYWNrZHJvcCcpO1xuICAgIHRoaXMudGFua0JhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gTGV2ZWwgb2JzdGFjbGUgc3ByaXRlcyAoY3JlYXRlZCBiZWhpbmQgd2F2ZSBjcmVzdCBnbG93IGZvciBodXJkbGVzLCBvdmVyIHdhdGVyIGZvciBiZWFtcy9idW95cylcbiAgICB0aGlzLmxldmVsLmh1cmRsZXMuZm9yRWFjaCgoKSA9PiB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdodXJkbGVfYmFmZmxlJykuc2V0T3JpZ2luKDAuNSwgMCk7XG4gICAgICB0aGlzLmh1cmRsZVNwcml0ZXMucHVzaChzcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLndhdmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5sZXZlbC5iZWFtcy5mb3JFYWNoKCgpID0+IHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JlYW1fb3ZlcmhlYWQnKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICAgIHRoaXMuYmVhbVNwcml0ZXMucHVzaChzcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxldmVsLmdhdGVzLmZvckVhY2goKGcpID0+IHtcbiAgICAgIGNvbnN0IGJ1b3kgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnVveV95ZWxsb3cnKS5zZXRPcmlnaW4oMC41LCAwLjYyKTtcbiAgICAgIHRoaXMuYnVveVNwcml0ZXMucHVzaChidW95KTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGcua2luZCA9PT0gJ2NyZXN0JyA/ICdDUkVTVCBcdTI1QjInIDogJ1RST1VHSCBcdTI1QkMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZDg0ZCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA0MWEyOWNjJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5nYXRlTGFiZWxzLnB1c2gobGJsKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVzZWFyY2hlciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyZXNlYXJjaGVyJykuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgdGhpcy5wYWRkbGVXaGVlbCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwYWRkbGVfd2hlZWwnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50YW5rRnJvbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMudHh0Q2FsaXBlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGZmN2ZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzAzMWEyOWQ5JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc2xpZGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkPy5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgdGhpcy5rZXlXID0gdGhpcy5pbnB1dC5rZXlib2FyZD8uYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKTtcbiAgICB0aGlzLmtleVMgPSB0aGlzLmlucHV0LmtleWJvYXJkPy5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpO1xuICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ/LmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSk7XG4gICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZD8uYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdub25lJykge1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4IH0pO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5oYW5kbGVQcmltYXJ5QWN0aW9uKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5oYW5kbGVQcmltYXJ5QWN0aW9uKCkpO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgaGFuZGxlcnMgZm9yIGJ1dHRlcnktc21vb3RoIHNsaWRlciBkcmFnZ2luZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIGlmICh0aGlzLm1vZGFsT3BlbiAhPT0gJ25vbmUnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5oaXRUZXN0VHJhY2socG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMubGF5b3V0LmZyZXFUcmFjaykpIHtcbiAgICAgICAgdGhpcy5hY3RpdmVTbGlkZXIgPSAnZnJlcSc7XG4gICAgICAgIHRoaXMudXBkYXRlU2xpZGVyRnJvbVBvaW50ZXIocG9pbnRlci54KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5oaXRUZXN0VHJhY2socG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMubGF5b3V0LmFtcFRyYWNrKSkge1xuICAgICAgICB0aGlzLmFjdGl2ZVNsaWRlciA9ICdhbXAnO1xuICAgICAgICB0aGlzLnVwZGF0ZVNsaWRlckZyb21Qb2ludGVyKHBvaW50ZXIueCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmFjdGl2ZVNsaWRlciB8fCAhcG9pbnRlci5pc0Rvd24gfHwgdGhpcy5tb2RhbE9wZW4gIT09ICdub25lJykgcmV0dXJuO1xuICAgICAgdGhpcy51cGRhdGVTbGlkZXJGcm9tUG9pbnRlcihwb2ludGVyLngpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3RpdmVTbGlkZXIgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXN0RXZhbCA9IGV2YWx1YXRlVGFua1N0YXRlKHRoaXMubGV2ZWwsIHRoaXMuZnJlcXVlbmN5LCB0aGlzLmFtcGxpdHVkZSk7XG4gICAgdGhpcy5yZWJ1aWxkTGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLnJlYnVpbGRMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jV2luZG93R2FtZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFdhdmVQYXJhbWV0ZXJzKGZyZXE6IG51bWJlciwgYW1wOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZyZXF1ZW5jeSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoZnJlcSAqIDEwMCkgLyAxMDAsIEZSRVFfTUlOLCBGUkVRX01BWCk7XG4gICAgdGhpcy5hbXBsaXR1ZGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGFtcCksIEFNUF9NSU4sIEFNUF9NQVgpO1xuICAgIHRoaXMubGFzdEV2YWwgPSBldmFsdWF0ZVRhbmtTdGF0ZSh0aGlzLmxldmVsLCB0aGlzLmZyZXF1ZW5jeSwgdGhpcy5hbXBsaXR1ZGUpO1xuICAgIHRoaXMuc3luY1dpbmRvd0dhbWUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3NjA7XG4gICAgY29uc3QgdG9wSCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGNvbnNvbGVIID0gY29tcGFjdCA/IDkyIDogMTE2O1xuICAgIGNvbnN0IGhpbnRIID0gY29tcGFjdCA/IDIwIDogMjY7XG5cbiAgICBjb25zdCB0YW5rVG9wID0gdG9wSCArIGhpbnRIICsgKGNvbXBhY3QgPyA2IDogMTIpO1xuICAgIGNvbnN0IHRhbmtCb3R0b20gPSBoIC0gY29uc29sZUggLSAoY29tcGFjdCA/IDggOiAxNCk7XG4gICAgY29uc3QgdGFua0ggPSBNYXRoLm1heCgxMzAsIHRhbmtCb3R0b20gLSB0YW5rVG9wKTtcblxuICAgIGNvbnN0IGxlZnRTdGFnZU1hcmdpbiA9IE1hdGgubWF4KGNvbXBhY3QgPyAxMDAgOiAxNTgsIE1hdGgubWluKDIwMCwgdyAqIDAuMTQ1KSk7XG4gICAgY29uc3QgcmlnaHRTdGFnZU1hcmdpbiA9IGNvbXBhY3QgPyAxNiA6IDI4O1xuICAgIGNvbnN0IHRhbmtMZWZ0ID0gbGVmdFN0YWdlTWFyZ2luO1xuICAgIGNvbnN0IHRhbmtSaWdodCA9IHcgLSByaWdodFN0YWdlTWFyZ2luO1xuICAgIGNvbnN0IHRhbmtXID0gTWF0aC5tYXgoMjgwLCB0YW5rUmlnaHQgLSB0YW5rTGVmdCk7XG4gICAgY29uc3Qgd2F0ZXJsaW5lWSA9IHRhbmtUb3AgKyB0YW5rSCAqIDAuNTtcblxuICAgIGNvbnN0IHNjYWxlWCA9IHRhbmtXIC8gVEFOS19MRU5HVEg7XG4gICAgY29uc3Qgc2NhbGVZID0gKHRhbmtIICogMC40NSkgLyAxMDA7IC8vIFx1MDBCMTEwMCB0YW5rIHVuaXRzIGZpdHMgY29tZm9ydGFibHkgaW5zaWRlIFx1MDBCMTQ1JSBvZiB0YW5rIGhlaWdodFxuXG4gICAgLy8gQm90dG9tIGNvbnNvbGUgc2xpZGVyIHRyYWNrc1xuICAgIGNvbnN0IGNvbnNvbGVUb3AgPSBoIC0gY29uc29sZUg7XG4gICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyAxNCA6IDI0O1xuICAgIGNvbnN0IGNvbEdhcCA9IGNvbXBhY3QgPyAxNCA6IDI0O1xuICAgIGNvbnN0IGNvbDFXID0gTWF0aC5mbG9vcigodyAtIHBhZFggKiAyIC0gY29sR2FwICogMikgKiAwLjM1KTtcbiAgICBjb25zdCBjb2wyVyA9IGNvbDFXO1xuICAgIGNvbnN0IHRyYWNrWSA9IGNvbnNvbGVUb3AgKyAoY29tcGFjdCA/IDU0IDogNjgpO1xuICAgIGNvbnN0IHRyYWNrSCA9IGNvbXBhY3QgPyAxNCA6IDE2O1xuICAgIGNvbnN0IHN0ZXBCdG5XID0gY29tcGFjdCA/IDM0IDogNDA7XG5cbiAgICBjb25zdCBmcmVxVHJhY2sgPSB7XG4gICAgICB4OiBwYWRYICsgc3RlcEJ0blcgKyAxMCxcbiAgICAgIHk6IHRyYWNrWSxcbiAgICAgIHc6IE1hdGgubWF4KDkwLCBjb2wxVyAtIChzdGVwQnRuVyArIDEwKSAqIDIpLFxuICAgICAgaDogdHJhY2tILFxuICAgIH07XG5cbiAgICBjb25zdCBjb2wyTGVmdCA9IHBhZFggKyBjb2wxVyArIGNvbEdhcDtcbiAgICBjb25zdCBhbXBUcmFjayA9IHtcbiAgICAgIHg6IGNvbDJMZWZ0ICsgc3RlcEJ0blcgKyAxMCxcbiAgICAgIHk6IHRyYWNrWSxcbiAgICAgIHc6IE1hdGgubWF4KDkwLCBjb2wyVyAtIChzdGVwQnRuVyArIDEwKSAqIDIpLFxuICAgICAgaDogdHJhY2tILFxuICAgIH07XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjb21wYWN0LFxuICAgICAgdG9wSCxcbiAgICAgIGNvbnNvbGVILFxuICAgICAgdGFua0xlZnQsXG4gICAgICB0YW5rUmlnaHQsXG4gICAgICB0YW5rVG9wLFxuICAgICAgdGFua0JvdHRvbSxcbiAgICAgIHRhbmtXLFxuICAgICAgdGFua0gsXG4gICAgICB3YXRlcmxpbmVZLFxuICAgICAgc2NhbGVYLFxuICAgICAgc2NhbGVZLFxuICAgICAgZnJlcVRyYWNrLFxuICAgICAgYW1wVHJhY2ssXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdGFua1RvU2NyZWVuWChseDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXQudGFua0xlZnQgKyBseCAqIHRoaXMubGF5b3V0LnNjYWxlWDtcbiAgfVxuXG4gIHByaXZhdGUgdGFua1RvU2NyZWVuWShseTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5sYXlvdXQud2F0ZXJsaW5lWSAtIGx5ICogdGhpcy5sYXlvdXQuc2NhbGVZO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodywgaCk7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpLnNldFRpbnQoMHg3Y2FhYzApO1xuXG4gICAgLy8gUmVzZWFyY2hlciAmIHBhZGRsZSB3aGVlbFxuICAgIGNvbnN0IHJlc2VhcmNoZXJIID0gTWF0aC5taW4oTC5jb21wYWN0ID8gMTQ1IDogMjI1LCBMLnRhbmtIICogMC44NSk7XG4gICAgdGhpcy5yZXNlYXJjaGVyXG4gICAgICAuc2V0U2NhbGUocmVzZWFyY2hlckggLyAzMjApXG4gICAgICAuc2V0UG9zaXRpb24oTC50YW5rTGVmdCAqIDAuNDQsIEwudGFua0JvdHRvbSArIDYpO1xuXG4gICAgY29uc3Qgd2hlZWxTaXplID0gTWF0aC5taW4oTC5jb21wYWN0ID8gNTYgOiA4NiwgTC50YW5rSCAqIDAuMzYpO1xuICAgIHRoaXMucGFkZGxlV2hlZWxcbiAgICAgIC5zZXRTY2FsZSh3aGVlbFNpemUgLyAyNTYpXG4gICAgICAuc2V0UG9zaXRpb24oTC50YW5rTGVmdCArIHdoZWVsU2l6ZSAqIDAuMDgsIEwud2F0ZXJsaW5lWSk7XG5cbiAgICAvLyBQb3NpdGlvbiBodXJkbGVzIHJpc2luZyBmcm9tIHRhbmsgZmxvb3IgdXAgdG8gdG9wWVxuICAgIHRoaXMubGV2ZWwuaHVyZGxlcy5mb3JFYWNoKChodXJkbGUsIGkpID0+IHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5odXJkbGVTcHJpdGVzW2ldO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnRhbmtUb1NjcmVlblgoaHVyZGxlLngpO1xuICAgICAgY29uc3QgdG9wU3kgPSB0aGlzLnRhbmtUb1NjcmVlblkoaHVyZGxlLnRvcFkpO1xuICAgICAgY29uc3QgbmVlZGVkSCA9IE1hdGgubWF4KDI0LCBMLnRhbmtCb3R0b20gLSA0IC0gdG9wU3kpO1xuICAgICAgY29uc3QgdGFyZ2V0VyA9IE1hdGgubWF4KDI0LCBodXJkbGUud2lkdGggKiBMLnNjYWxlWCk7XG4gICAgICBjb25zdCBzY2FsZVggPSB0YXJnZXRXIC8gOTA7XG4gICAgICBjb25zdCBzY2FsZVkgPSBuZWVkZWRIIC8gMjQ4O1xuICAgICAgc3Auc2V0UG9zaXRpb24oc3gsIHRvcFN5IC0gMikuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9zaXRpb24gb3ZlcmhlYWQgYmVhbXMgaGFuZ2luZyBmcm9tIHRhbmsgdG9wIGRvd24gdG8gYm90dG9tWVxuICAgIHRoaXMubGV2ZWwuYmVhbXMuZm9yRWFjaCgoYmVhbSwgaSkgPT4ge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmJlYW1TcHJpdGVzW2ldO1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnRhbmtUb1NjcmVlblgoYmVhbS54KTtcbiAgICAgIGNvbnN0IGJvdFN5ID0gdGhpcy50YW5rVG9TY3JlZW5ZKGJlYW0uYm90dG9tWSk7XG4gICAgICBjb25zdCBuZWVkZWRIID0gTWF0aC5tYXgoMjQsIGJvdFN5IC0gKEwudGFua1RvcCArIDQpKTtcbiAgICAgIGNvbnN0IHRhcmdldFcgPSBNYXRoLm1heCgyNCwgYmVhbS53aWR0aCAqIEwuc2NhbGVYKTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHRhcmdldFcgLyA4NjtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IG5lZWRlZEggLyAyNDg7XG4gICAgICBzcC5zZXRQb3NpdGlvbihzeCwgYm90U3kgKyAyKS5zZXRTY2FsZShzY2FsZVgsIHNjYWxlWSk7XG4gICAgfSk7XG5cbiAgICAvLyBTY2FsZSBidW95cyBwcm9wb3J0aW9uYWxseVxuICAgIGNvbnN0IGJ1b3lTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKEwudGFua0ggLyAxMjgwLCAwLjEyLCAwLjIxKTtcbiAgICB0aGlzLmJ1b3lTcHJpdGVzLmZvckVhY2goKGIpID0+IGIuc2V0U2NhbGUoYnVveVNjYWxlKSk7XG5cbiAgICB0aGlzLmRyYXdUYW5rQmFja2Ryb3AoKTtcbiAgICB0aGlzLmJ1aWxkVG9wSHVkKCk7XG4gICAgdGhpcy5idWlsZEJvdHRvbUNvbnNvbGUoKTtcblxuICAgIGlmICh0aGlzLm1vZGFsT3BlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICB0aGlzLnNob3dWaWN0b3J5T3ZlcmxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tb2RhbE9wZW4gPT09ICdsZXZlbHMnKSB7XG4gICAgICB0aGlzLnNob3dMZXZlbFNlbGVjdE92ZXJsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYW5rQmFja2Ryb3AoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLnRhbmtCYWNrR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIERhcmstdGVhbCBsYWJvcmF0b3J5IGZsb29yIHBsYXRmb3JtIGJlbmVhdGggcmVzZWFyY2hlclxuICAgIGcuZmlsbFN0eWxlKDB4MDcxZTJjLCAwLjkyKTtcbiAgICBnLmZpbGxSZWN0KDAsIEwudGFua0JvdHRvbSwgTC50YW5rTGVmdCwgTC5oIC0gTC5jb25zb2xlSCAtIEwudGFua0JvdHRvbSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgyNDZiODIsIDAuNyk7XG4gICAgZy5saW5lQmV0d2VlbigwLCBMLnRhbmtCb3R0b20sIEwudGFua0xlZnQsIEwudGFua0JvdHRvbSk7XG5cbiAgICAvLyBUYW5rIGdsYXNzIGludGVyaW9yXG4gICAgZy5maWxsU3R5bGUoMHgwMzE4MjYsIDAuNzIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KEwudGFua0xlZnQsIEwudGFua1RvcCwgTC50YW5rVywgTC50YW5rSCwgMTApO1xuXG4gICAgLy8gU3VidGxlIG1lYXN1cmVtZW50IGdyaWRcbiAgICBnLmxpbmVTdHlsZSgxLCAweDFhNWI3NSwgMC4zMik7XG4gICAgZm9yIChsZXQgbHggPSAxMDA7IGx4IDwgVEFOS19MRU5HVEg7IGx4ICs9IDEwMCkge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnRhbmtUb1NjcmVlblgobHgpO1xuICAgICAgZy5saW5lQmV0d2VlbihzeCwgTC50YW5rVG9wICsgOCwgc3gsIEwudGFua0JvdHRvbSAtIDgpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGx5IG9mIFstODAsIC00MCwgNDAsIDgwXSkge1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLnRhbmtUb1NjcmVlblkobHkpO1xuICAgICAgZy5saW5lQmV0d2VlbihMLnRhbmtMZWZ0ICsgOCwgc3ksIEwudGFua1JpZ2h0IC0gOCwgc3kpO1xuICAgIH1cblxuICAgIC8vIEVxdWlsaWJyaXVtIHdhdGVybGluZSAoeSA9IDApXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDYyZThmZiwgMC40Mik7XG4gICAgZm9yIChsZXQgc3ggPSBMLnRhbmtMZWZ0ICsgMTA7IHN4IDwgTC50YW5rUmlnaHQgLSAxMDsgc3ggKz0gMTYpIHtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIEwud2F0ZXJsaW5lWSwgTWF0aC5taW4oc3ggKyA4LCBMLnRhbmtSaWdodCAtIDEwKSwgTC53YXRlcmxpbmVZKTtcbiAgICB9XG5cbiAgICAvLyBPdmVyZmxvdyByaW0gbGluZVxuICAgIGNvbnN0IHJpbVN5ID0gdGhpcy50YW5rVG9TY3JlZW5ZKHRoaXMubGV2ZWwucmltTGltaXQpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHhmZjVhNWYsIDAuNTUpO1xuICAgIGZvciAobGV0IHN4ID0gTC50YW5rTGVmdCArIDEwOyBzeCA8IEwudGFua1JpZ2h0IC0gMTA7IHN4ICs9IDE0KSB7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHN4LCByaW1TeSwgTWF0aC5taW4oc3ggKyA3LCBMLnRhbmtSaWdodCAtIDEwKSwgcmltU3kpO1xuICAgIH1cblxuICAgIC8vIFJlc29uYW5jZSBidXMgbGluZSBjb25uZWN0aW5nIG11bHRpLWdhdGUgc2V0dXBzXG4gICAgaWYgKHRoaXMubGV2ZWwuZ2F0ZXMubGVuZ3RoID4gMSkge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLnRhbmtUb1NjcmVlblgodGhpcy5sZXZlbC5nYXRlc1swXS54KTtcbiAgICAgIGNvbnN0IHgyID0gdGhpcy50YW5rVG9TY3JlZW5YKHRoaXMubGV2ZWwuZ2F0ZXNbdGhpcy5sZXZlbC5nYXRlcy5sZW5ndGggLSAxXS54KTtcbiAgICAgIGNvbnN0IGJ1c1kgPSBMLnRhbmtUb3AgKyAxNDtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MzVlNmZmLCAwLjQ1KTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIGJ1c1ksIHgyLCBidXNZKTtcbiAgICAgIHRoaXMubGV2ZWwuZ2F0ZXMuZm9yRWFjaCgoZ2F0ZSkgPT4ge1xuICAgICAgICBjb25zdCBneCA9IHRoaXMudGFua1RvU2NyZWVuWChnYXRlLngpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZDg0ZCwgMC44NSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShneCwgYnVzWSwgNCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICAvLyBUb3AgYmFyIGJhY2tpbmdcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MDQxNTIxLCAwLjk0KTtcbiAgICBiZy5maWxsUmVjdCgwLCAwLCBMLncsIEwudG9wSCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4MWI2YTg1LCAwLjgpO1xuICAgIGJnLmxpbmVCZXR3ZWVuKDAsIEwudG9wSCwgTC53LCBMLnRvcEgpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChiZyk7XG5cbiAgICBjb25zdCBjeSA9IEwudG9wSCAvIDI7XG4gICAgY29uc3QgcGFkWCA9IEwuY29tcGFjdCA/IDEwIDogMTg7XG5cbiAgICAvLyBMZWZ0OiBMZXZlbCBUaXRsZSArIE1lZGl1bVxuICAgIHRoaXMudHh0TGV2ZWxUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwYWRYLCBMLmNvbXBhY3QgPyA4IDogMTAsIGBMQUIgJHt0aGlzLmxldmVsLmlkfS8ke0xFVkVMUy5sZW5ndGh9IFx1MjAyMiAke3RoaXMubGV2ZWwudGl0bGUudG9VcHBlckNhc2UoKX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICBjb25zdCBtZWRMYWJlbCA9XG4gICAgICB0aGlzLmxldmVsLm1lZGl1bSA9PT0gJ3JvcGUnXG4gICAgICAgID8gYFJPUEUgTUVESVVNIFx1MjAyMiB2ID0gJHt0aGlzLmxldmVsLndhdmVTcGVlZH0gcHgvc2BcbiAgICAgICAgOiBgV0FURVIgVEFOSyBcdTIwMjIgdiA9ICR7dGhpcy5sZXZlbC53YXZlU3BlZWR9IHB4L3NgO1xuICAgIHRoaXMudHh0TWVkaXVtQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCwgTC5jb21wYWN0ID8gMjggOiAzNSwgbWVkTGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiB0aGlzLmxldmVsLm1lZGl1bSA9PT0gJ3JvcGUnID8gJyNmZmI4NGQnIDogJyM1OGVjZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RoaXMudHh0TGV2ZWxUaXRsZSwgdGhpcy50eHRNZWRpdW1CYWRnZV0pO1xuXG4gICAgLy8gUmlnaHQgYnV0dG9uczogTEFCUywgUkVTRVQsIE1VVEVcbiAgICBjb25zdCBidG5IID0gTC5jb21wYWN0ID8gMzQgOiAzODtcbiAgICBjb25zdCBidG5HYXAgPSBMLmNvbXBhY3QgPyA2IDogODtcbiAgICBjb25zdCBtdXRlVyA9IEwuY29tcGFjdCA/IDQyIDogNDY7XG4gICAgY29uc3QgcmVzZXRXID0gTC5jb21wYWN0ID8gNDIgOiA0NjtcbiAgICBjb25zdCBsYWJzVyA9IEwuY29tcGFjdCA/IDYyIDogNzY7XG5cbiAgICBjb25zdCBtdXRlWCA9IEwudyAtIHBhZFggLSBtdXRlVyAvIDI7XG4gICAgY29uc3QgcmVzZXRYID0gbXV0ZVggLSBtdXRlVyAvIDIgLSBidG5HYXAgLSByZXNldFcgLyAyO1xuICAgIGNvbnN0IGxhYnNYID0gcmVzZXRYIC0gcmVzZXRXIC8gMiAtIGJ0bkdhcCAtIGxhYnNXIC8gMjtcblxuICAgIGNvbnN0IGxhYnNCdG4gPSB0aGlzLmNyZWF0ZVNtYWxsQnV0dG9uKGxhYnNYLCBjeSwgbGFic1csIGJ0bkgsICdMQUJTJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNob3dMZXZlbFNlbGVjdE92ZXJsYXkoKTtcbiAgICB9KTtcbiAgICBjb25zdCByZXNldEJ0biA9IHRoaXMuY3JlYXRlU21hbGxCdXR0b24ocmVzZXRYLCBjeSwgcmVzZXRXLCBidG5ILCAnXHUyMUJBJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggfSk7XG4gICAgfSk7XG4gICAgY29uc3QgbXV0ZUJ0biA9IHRoaXMuY3JlYXRlU21hbGxCdXR0b24oXG4gICAgICBtdXRlWCxcbiAgICAgIGN5LFxuICAgICAgbXV0ZVcsXG4gICAgICBidG5ILFxuICAgICAgYXVkaW8uaXNNdXRlZCgpID8gJ09GRicgOiAnU0ZYJyxcbiAgICAgICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudHh0TXV0ZUxhYmVsLnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgICAgdGhpcy50eHRNdXRlTGFiZWwuc2V0Q29sb3IobXV0ZWQgPyAnI2ZmN2M3YycgOiAnIzhmZjdmZicpO1xuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy50eHRNdXRlTGFiZWwgPSBtdXRlQnRuLmxpc3RbMV0gYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgaWYgKGF1ZGlvLmlzTXV0ZWQoKSkgdGhpcy50eHRNdXRlTGFiZWwuc2V0Q29sb3IoJyNmZjdjN2MnKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbbGFic0J0biwgcmVzZXRCdG4sIG11dGVCdG5dKTtcblxuICAgIC8vIENlbnRlci1yaWdodCBUZWxlbWV0cnkgU3RyaXAgKHYgPSBmKmxhbWJkYSAmIEVuZXJneSBJbnRlZ3JpdHkpXG4gICAgY29uc3QgcmlnaHRFZGdlT2ZMZWZ0ID0gcGFkWCArIChMLmNvbXBhY3QgPyAyNTAgOiAzMTApO1xuICAgIGNvbnN0IGxlZnRFZGdlT2ZCdXR0b25zID0gbGFic1ggLSBsYWJzVyAvIDIgLSAxMjtcbiAgICBjb25zdCBjZW50ZXJBdmFpbFcgPSBsZWZ0RWRnZU9mQnV0dG9ucyAtIHJpZ2h0RWRnZU9mTGVmdDtcbiAgICBjb25zdCB0ZWxlbWV0cnlYID0gcmlnaHRFZGdlT2ZMZWZ0ICsgY2VudGVyQXZhaWxXICogMC41O1xuXG4gICAgdGhpcy50eHRGb3JtdWxhID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRlbGVtZXRyeVgsIEwuY29tcGFjdCA/IDExIDogMTIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM4Y2Y1ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMudHh0RW5lcmd5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRlbGVtZXRyeVgsIEwuY29tcGFjdCA/IDMwIDogMzYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTAuNXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkODRkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RoaXMudHh0Rm9ybXVsYSwgdGhpcy50eHRFbmVyZ3ldKTtcblxuICAgIC8vIEhpbnQgc3RyaXAgcmlnaHQgYmVsb3cgVG9wIEhVRCwgYWJvdmUgVGFua1xuICAgIHRoaXMudHh0SGludEJhbm5lciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChMLnRhbmtMZWZ0ICsgTC50YW5rVyAvIDIsIEwudG9wSCArIChMLmNvbXBhY3QgPyAxMSA6IDE0KSwgdGhpcy5sZXZlbC5oaW50LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2I2ZWZmYScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMudHh0SGludEJhbm5lcik7XG5cbiAgICAvLyBUYW5rIGF4aXMgbGFiZWxzIChzdGF0aWMsIGluIGh1ZENvbnRhaW5lcilcbiAgICBmb3IgKGNvbnN0IGx5IG9mIFs4MCwgNDAsIDAsIC00MCwgLTgwXSkge1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLnRhbmtUb1NjcmVlblkobHkpO1xuICAgICAgY29uc3QgdGljayA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KEwudGFua0xlZnQgKyA2LCBzeSwgYCR7bHkgPiAwID8gJysnIDogJyd9JHtseX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzZlYzRkOScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aWNrKTtcbiAgICB9XG5cbiAgICBjb25zdCByaW1TeSA9IHRoaXMudGFua1RvU2NyZWVuWSh0aGlzLmxldmVsLnJpbUxpbWl0KTtcbiAgICBjb25zdCByaW1MYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoTC50YW5rUmlnaHQgLSA4LCByaW1TeSAtIDMsICdPVkVSRkxPVyBSSU0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZjdiN2YnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHJpbUxibCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQm90dG9tQ29uc29sZSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IGNvbnNvbGVUb3AgPSBMLmggLSBMLmNvbnNvbGVIO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwNDE2MjMsIDAuOTYpO1xuICAgIGJnLmZpbGxSZWN0KDAsIGNvbnNvbGVUb3AsIEwudywgTC5jb25zb2xlSCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4MWQ3YTk2LCAwLjg1KTtcbiAgICBiZy5saW5lQmV0d2VlbigwLCBjb25zb2xlVG9wLCBMLncsIGNvbnNvbGVUb3ApO1xuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQoYmcpO1xuXG4gICAgY29uc3QgcGFkWCA9IEwuY29tcGFjdCA/IDE0IDogMjQ7XG4gICAgY29uc3QgY29sR2FwID0gTC5jb21wYWN0ID8gMTQgOiAyNDtcbiAgICBjb25zdCBjb2wxVyA9IE1hdGguZmxvb3IoKEwudyAtIHBhZFggKiAyIC0gY29sR2FwICogMikgKiAwLjM1KTtcbiAgICBjb25zdCBjb2wyVyA9IGNvbDFXO1xuICAgIGNvbnN0IGNvbDNMZWZ0ID0gcGFkWCArIGNvbDFXICsgY29sR2FwICsgY29sMlcgKyBjb2xHYXA7XG4gICAgY29uc3QgY29sM1cgPSBMLncgLSBwYWRYIC0gY29sM0xlZnQ7XG5cbiAgICBjb25zdCBsYWJlbFkgPSBjb25zb2xlVG9wICsgKEwuY29tcGFjdCA/IDEyIDogMTYpO1xuICAgIGNvbnN0IHN0ZXBCdG5XID0gTC5jb21wYWN0ID8gMzQgOiA0MDtcbiAgICBjb25zdCBzdGVwQnRuSCA9IEwuY29tcGFjdCA/IDM2IDogNDI7XG5cbiAgICAvLyAtLS0gQ29sdW1uIDE6IEZyZXF1ZW5jeSBTbGlkZXIgLS0tXG4gICAgY29uc3QgZnJlcVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHBhZFgsIGxhYmVsWSwgJ0ZSRVFVRU5DWSAoZiknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM3OWYwZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnR4dEZyZXFWYWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCArIGNvbDFXLCBsYWJlbFksICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICBjb25zdCBmcmVxTWludXMgPSB0aGlzLmNyZWF0ZVNtYWxsQnV0dG9uKFxuICAgICAgcGFkWCArIHN0ZXBCdG5XIC8gMixcbiAgICAgIEwuZnJlcVRyYWNrLnksXG4gICAgICBzdGVwQnRuVyxcbiAgICAgIHN0ZXBCdG5ILFxuICAgICAgJ1x1MjIxMicsXG4gICAgICAoKSA9PiB0aGlzLm51ZGdlRnJlcXVlbmN5KC0wLjA1KVxuICAgICk7XG4gICAgY29uc3QgZnJlcVBsdXMgPSB0aGlzLmNyZWF0ZVNtYWxsQnV0dG9uKFxuICAgICAgTC5mcmVxVHJhY2sueCArIEwuZnJlcVRyYWNrLncgKyAxMCArIHN0ZXBCdG5XIC8gMixcbiAgICAgIEwuZnJlcVRyYWNrLnksXG4gICAgICBzdGVwQnRuVyxcbiAgICAgIHN0ZXBCdG5ILFxuICAgICAgJysnLFxuICAgICAgKCkgPT4gdGhpcy5udWRnZUZyZXF1ZW5jeSgwLjA1KVxuICAgICk7XG5cbiAgICB0aGlzLmNvbnNvbGVDb250YWluZXIuYWRkKFtmcmVxVGl0bGUsIHRoaXMudHh0RnJlcVZhbCwgZnJlcU1pbnVzLCBmcmVxUGx1c10pO1xuXG4gICAgLy8gLS0tIENvbHVtbiAyOiBBbXBsaXR1ZGUgU2xpZGVyIC0tLVxuICAgIGNvbnN0IGNvbDJMZWZ0ID0gcGFkWCArIGNvbDFXICsgY29sR2FwO1xuICAgIGNvbnN0IGFtcFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNvbDJMZWZ0LCBsYWJlbFksICdBTVBMSVRVREUgKEEpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkODRkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy50eHRBbXBWYWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY29sMkxlZnQgKyBjb2wyVywgbGFiZWxZLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgY29uc3QgYW1wTWludXMgPSB0aGlzLmNyZWF0ZVNtYWxsQnV0dG9uKFxuICAgICAgY29sMkxlZnQgKyBzdGVwQnRuVyAvIDIsXG4gICAgICBMLmFtcFRyYWNrLnksXG4gICAgICBzdGVwQnRuVyxcbiAgICAgIHN0ZXBCdG5ILFxuICAgICAgJ1x1MjIxMicsXG4gICAgICAoKSA9PiB0aGlzLm51ZGdlQW1wbGl0dWRlKC0yKVxuICAgICk7XG4gICAgY29uc3QgYW1wUGx1cyA9IHRoaXMuY3JlYXRlU21hbGxCdXR0b24oXG4gICAgICBMLmFtcFRyYWNrLnggKyBMLmFtcFRyYWNrLncgKyAxMCArIHN0ZXBCdG5XIC8gMixcbiAgICAgIEwuYW1wVHJhY2sueSxcbiAgICAgIHN0ZXBCdG5XLFxuICAgICAgc3RlcEJ0bkgsXG4gICAgICAnKycsXG4gICAgICAoKSA9PiB0aGlzLm51ZGdlQW1wbGl0dWRlKDIpXG4gICAgKTtcblxuICAgIHRoaXMuY29uc29sZUNvbnRhaW5lci5hZGQoW2FtcFRpdGxlLCB0aGlzLnR4dEFtcFZhbCwgYW1wTWludXMsIGFtcFBsdXNdKTtcblxuICAgIC8vIC0tLSBDb2x1bW4gMzogU3RhdHVzICYgTG9jay9UZXN0IEJ1dHRvbiAtLS1cbiAgICB0aGlzLnR4dFN0YXR1cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjb2wzTGVmdCArIGNvbDNXIC8gMiwgbGFiZWxZLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOWVlOWY4JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY29sM1cgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICBjb25zdCBsb2NrQnRuWSA9IGNvbnNvbGVUb3AgKyBMLmNvbnNvbGVIIC0gKEwuY29tcGFjdCA/IDI3IDogMzQpO1xuICAgIGNvbnN0IGxvY2tCdG5IID0gTC5jb21wYWN0ID8gMzggOiA0NDtcbiAgICBjb25zdCBsb2NrQnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICBjb2wzTGVmdCArIGNvbDNXIC8gMixcbiAgICAgIGxvY2tCdG5ZLFxuICAgICAgTWF0aC5tYXgoMTIwLCBjb2wzVyksXG4gICAgICBsb2NrQnRuSCxcbiAgICAgICdMT0NLICYgTUVBU1VSRScsXG4gICAgICAoKSA9PiB0aGlzLmhhbmRsZVByaW1hcnlBY3Rpb24oKVxuICAgICk7XG4gICAgdGhpcy50eHRMb2NrUGN0ID0gbG9ja0J0bi5saXN0WzFdIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgdGhpcy5jb25zb2xlQ29udGFpbmVyLmFkZChbdGhpcy50eHRTdGF0dXMsIGxvY2tCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU21hbGxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKGhvdmVyID8gMHgxNjRkNjYgOiAweDBiMmMzZCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIGhvdmVyID8gMHg1OGY0ZmYgOiAweDJhOGJhOCwgMC45KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGggPCAzNiA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5ZmFmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0UmVjdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCAweDAwMDAwMCwgMCk7XG4gICAgYy5hZGQoW2csIHR4dCwgaGl0UmVjdF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9seDogbnVtYmVyLCBfbHk6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFjdGlvbkJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChob3ZlcjogYm9vbGVhbikgPT4ge1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgZy5maWxsU3R5bGUoaG92ZXIgPyAweDI1ZDhmNSA6IDB4MTJhNGJmLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA5KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4OGVmOWZmLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGggPCA0MiA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzAzMTkyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2csIHR4dF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9seDogbnVtYmVyLCBfbHk6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGhpdFRlc3RUcmFjayhcbiAgICBweDogbnVtYmVyLFxuICAgIHB5OiBudW1iZXIsXG4gICAgdHJhY2s6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH1cbiAgKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcGFkWSA9IDIyO1xuICAgIGNvbnN0IHBhZFggPSAxMDtcbiAgICByZXR1cm4gKFxuICAgICAgcHggPj0gdHJhY2sueCAtIHBhZFggJiZcbiAgICAgIHB4IDw9IHRyYWNrLnggKyB0cmFjay53ICsgcGFkWCAmJlxuICAgICAgcHkgPj0gdHJhY2sueSAtIHBhZFkgJiZcbiAgICAgIHB5IDw9IHRyYWNrLnkgKyBwYWRZXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2xpZGVyRnJvbVBvaW50ZXIocHg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZVNsaWRlciA9PT0gJ2ZyZXEnKSB7XG4gICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAgIChweCAtIHRoaXMubGF5b3V0LmZyZXFUcmFjay54KSAvIHRoaXMubGF5b3V0LmZyZXFUcmFjay53LFxuICAgICAgICAwLFxuICAgICAgICAxXG4gICAgICApO1xuICAgICAgY29uc3QgcmF3ID0gRlJFUV9NSU4gKyB0ICogKEZSRVFfTUFYIC0gRlJFUV9NSU4pO1xuICAgICAgdGhpcy5mcmVxdWVuY3kgPSBNYXRoLnJvdW5kKHJhdyAqIDIwKSAvIDIwOyAvLyAwLjA1IEh6IGNsZWFuIHNuYXBwaW5nXG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVNsaWRlciA9PT0gJ2FtcCcpIHtcbiAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgKHB4IC0gdGhpcy5sYXlvdXQuYW1wVHJhY2sueCkgLyB0aGlzLmxheW91dC5hbXBUcmFjay53LFxuICAgICAgICAwLFxuICAgICAgICAxXG4gICAgICApO1xuICAgICAgY29uc3QgcmF3ID0gQU1QX01JTiArIHQgKiAoQU1QX01BWCAtIEFNUF9NSU4pO1xuICAgICAgdGhpcy5hbXBsaXR1ZGUgPSBNYXRoLnJvdW5kKHJhdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBudWRnZUZyZXF1ZW5jeShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxPcGVuICE9PSAnbm9uZScpIHJldHVybjtcbiAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmZyZXF1ZW5jeSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5yb3VuZCgodGhpcy5mcmVxdWVuY3kgKyBkZWx0YSkgKiAyMCkgLyAyMCxcbiAgICAgIEZSRVFfTUlOLFxuICAgICAgRlJFUV9NQVhcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBudWRnZUFtcGxpdHVkZShkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kYWxPcGVuICE9PSAnbm9uZScpIHJldHVybjtcbiAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmFtcGxpdHVkZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQodGhpcy5hbXBsaXR1ZGUgKyBkZWx0YSksIEFNUF9NSU4sIEFNUF9NQVgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQcmltYXJ5QWN0aW9uKCk6IHZvaWQge1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGlmICh0aGlzLm1vZGFsT3BlbiA9PT0gJ3ZpY3RvcnknKSB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5sZXZlbEluZGV4ICsgMSkgJSBMRVZFTFMubGVuZ3RoO1xuICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogbmV4dElkeCB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMubW9kYWxPcGVuID09PSAnbGV2ZWxzJykge1xuICAgICAgdGhpcy5jbG9zZU92ZXJsYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJbiBhY3RpdmUgZ2FtZXBsYXk6IGlmIGFscmVhZHkgc2F0aXNmaWVkLCBpbW1lZGlhdGVseSBjb21wbGV0ZSBsb2NrLWluIVxuICAgIGlmICh0aGlzLmxhc3RFdmFsLmFsbFNhdGlzZmllZCkge1xuICAgICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSAxO1xuICAgICAgdGhpcy50cmlnZ2VyTGV2ZWxXaW4oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmhpbnRGbGFzaFRpbWVyID0gMC44O1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuaGFuZGxlQ29udGludW91c0lucHV0KGR0KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29udGludW91c0lucHV0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RhbE9wZW4gIT09ICdub25lJykgcmV0dXJuO1xuXG4gICAgbGV0IGZEaXIgPSAwO1xuICAgIGxldCBhRGlyID0gMDtcblxuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5QT8uaXNEb3duKSBmRGlyIC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5RD8uaXNEb3duKSBmRGlyICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duKSBhRGlyICs9IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd24pIGFEaXIgLT0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICAgIGlmIChwYWRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgICAgICBpZiAoIXBhZCkgY29udGludWU7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yNSkgZkRpciArPSBwYWQuYXhlc1swXTtcbiAgICAgICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMV0gPz8gMCkgPiAwLjI1KSBhRGlyIC09IHBhZC5heGVzWzFdO1xuICAgICAgICAgIGlmIChwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGZEaXIgLT0gMTtcbiAgICAgICAgICBpZiAocGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSBmRGlyICs9IDE7XG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgYURpciArPSAxO1xuICAgICAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIGFEaXIgLT0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGdhbWVwYWQgQVBJIGVycm9yc1xuICAgIH1cblxuICAgIGlmIChmRGlyICE9PSAwKSB7XG4gICAgICB0aGlzLmZyZXF1ZW5jeSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZnJlcXVlbmN5ICsgZkRpciAqIDAuNzUgKiBkdCwgRlJFUV9NSU4sIEZSRVFfTUFYKTtcbiAgICB9XG4gICAgaWYgKGFEaXIgIT09IDApIHtcbiAgICAgIHRoaXMuYW1wbGl0dWRlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hbXBsaXR1ZGUgKyBhRGlyICogNDggKiBkdCwgQU1QX01JTiwgQU1QX01BWCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBZHZhbmNlIHdhdmUgcGhhc2UgJiB3YXZlZnJvbnRcbiAgICB0aGlzLnBoYXNlICs9IDIgKiBNYXRoLlBJICogdGhpcy5mcmVxdWVuY3kgKiBkdDtcbiAgICBpZiAodGhpcy5mcm9udFggPCBUQU5LX0xFTkdUSCArIDYwKSB7XG4gICAgICB0aGlzLmZyb250WCArPSB0aGlzLmxldmVsLndhdmVTcGVlZCAqIGR0ICogMS40O1xuICAgIH1cblxuICAgIC8vIFJvdGF0ZSBtb3Rvcml6ZWQgcGFkZGxlIHdoZWVsIHByb3BvcnRpb25hbGx5IHRvIGZyZXF1ZW5jeVxuICAgIHRoaXMucGFkZGxlV2hlZWwucm90YXRpb24gKz0gMiAqIE1hdGguUEkgKiB0aGlzLmZyZXF1ZW5jeSAqIGR0ICogMC40ODtcblxuICAgIC8vIEV2YWx1YXRlIHBoeXNpY3Mgc3RhdGVcbiAgICB0aGlzLmxhc3RFdmFsID0gZXZhbHVhdGVUYW5rU3RhdGUodGhpcy5sZXZlbCwgdGhpcy5mcmVxdWVuY3ksIHRoaXMuYW1wbGl0dWRlKTtcbiAgICBjb25zdCBldiA9IHRoaXMubGFzdEV2YWw7XG5cbiAgICAvLyBEZXRlY3QgaW5kaXZpZHVhbCBnYXRlIHRyYW5zaXRpb25zIGZvciBnbG93aW5nIHJpcHBsZSBmbGFzaGVzICYgZ2F0ZSBwaW5nc1xuICAgIGV2LmdhdGVSZXN1bHRzLmZvckVhY2goKGdyLCBpKSA9PiB7XG4gICAgICBpZiAoZ3Iuc2F0aXNmaWVkICYmICF0aGlzLnByZXZHYXRlU2F0aXNmaWVkW2ldKSB7XG4gICAgICAgIGNvbnN0IGdEZWYgPSB0aGlzLmxldmVsLmdhdGVzW2ldO1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMudGFua1RvU2NyZWVuWChnRGVmLngpO1xuICAgICAgICBjb25zdCBzeSA9IHRoaXMudGFua1RvU2NyZWVuWShcbiAgICAgICAgICBnRGVmLmtpbmQgPT09ICdjcmVzdCcgPyAoZ0RlZi5taW5BICsgZ0RlZi5tYXhBKSAvIDIgOiAtKGdEZWYubWluQSArIGdEZWYubWF4QSkgLyAyXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUoc3gsIHN5LCA0OCwgMHgzZWY3YjgpO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtsZXMoc3gsIHN5LCA4LCAweDYyZmZkYSk7XG4gICAgICAgIGF1ZGlvLnBsYXlHYXRlUGluZygpO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmV2R2F0ZVNhdGlzZmllZFtpXSA9IGdyLnNhdGlzZmllZDtcbiAgICB9KTtcblxuICAgIGlmIChldi5hbGxTYXRpc2ZpZWQgJiYgIXRoaXMucHJldkFsbFNhdGlzZmllZCAmJiAhdGhpcy5sZXZlbFdvbikge1xuICAgICAgYXVkaW8ucGxheVR1bmluZ0ZvcmsoKTtcbiAgICAgIHRoaXMubGV2ZWwuZ2F0ZXMuZm9yRWFjaCgoZ0RlZikgPT4ge1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMudGFua1RvU2NyZWVuWChnRGVmLngpO1xuICAgICAgICBjb25zdCBzeSA9IHRoaXMudGFua1RvU2NyZWVuWShcbiAgICAgICAgICBnRGVmLmtpbmQgPT09ICdjcmVzdCcgPyAoZ0RlZi5taW5BICsgZ0RlZi5tYXhBKSAvIDIgOiAtKGdEZWYubWluQSArIGdEZWYubWF4QSkgLyAyXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuc3Bhd25SaXBwbGUoc3gsIHN5LCA2OCwgMHg0Y2ZmZDApO1xuICAgICAgfSk7XG4gICAgfVxuICAgIHRoaXMucHJldkFsbFNhdGlzZmllZCA9IGV2LmFsbFNhdGlzZmllZDtcblxuICAgIC8vIFNwbGFzaCBwYXJ0aWNsZXMgJiBlbmVyZ3kgd2FzdGUgb24gb3ZlcmZsb3cgb3Igb2JzdGFjbGUgY29sbGlzaW9uc1xuICAgIHRoaXMuc3BsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNwbGFzaFRpbWVyIC0gZHQpO1xuICAgIGlmICghdGhpcy5sZXZlbFdvbiAmJiAoZXYub3ZlcmZsb3dpbmcgfHwgZXYuYmVhbUNvbGxpZGluZyB8fCBldi5odXJkbGVDb2xsaWRpbmcpKSB7XG4gICAgICBjb25zdCB3YXN0ZVJhdGUgPSBldi5vdmVyZmxvd2luZyA/IDE2IDogZXYuYmVhbUNvbGxpZGluZyA/IDkgOiA0O1xuICAgICAgdGhpcy5lbmVyZ3lJbnRlZ3JpdHkgPSBNYXRoLm1heCgyMCwgdGhpcy5lbmVyZ3lJbnRlZ3JpdHkgLSB3YXN0ZVJhdGUgKiBkdCk7XG5cbiAgICAgIGlmICh0aGlzLnNwbGFzaFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGxhc2hUaW1lciA9IDAuMTY7XG4gICAgICAgIGlmIChldi5vdmVyZmxvd2luZykge1xuICAgICAgICAgIGNvbnN0IHN4ID0gdGhpcy50YW5rVG9TY3JlZW5YKFBoYXNlci5NYXRoLkJldHdlZW4oMTIwLCBUQU5LX0xFTkdUSCAtIDgwKSk7XG4gICAgICAgICAgY29uc3Qgc3kgPSB0aGlzLnRhbmtUb1NjcmVlblkodGhpcy5sZXZlbC5yaW1MaW1pdCk7XG4gICAgICAgICAgdGhpcy5zcGF3blNwbGFzaChzeCwgc3ksIDcsIDB4OWNmYWZmKTtcbiAgICAgICAgICBhdWRpby5wbGF5U3BsYXNoKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYuYmVhbUNvbGxpZGluZykge1xuICAgICAgICAgIGV2LmNvbGxpZGluZ0JlYW1JbmRpY2VzLmZvckVhY2goKGJpKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBiID0gdGhpcy5sZXZlbC5iZWFtc1tiaV07XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BsYXNoKHRoaXMudGFua1RvU2NyZWVuWChiLngpLCB0aGlzLnRhbmtUb1NjcmVlblkoYi5ib3R0b21ZKSwgNiwgMHhmZmM4NjQpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIGF1ZGlvLnBsYXlTcGxhc2goKTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5odXJkbGVDb2xsaWRpbmcpIHtcbiAgICAgICAgICBldi5jb2xsaWRpbmdIdXJkbGVJbmRpY2VzLmZvckVhY2goKGhpKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBoID0gdGhpcy5sZXZlbC5odXJkbGVzW2hpXTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25TcGxhc2godGhpcy50YW5rVG9TY3JlZW5YKGgueCksIHRoaXMudGFua1RvU2NyZWVuWShoLnRvcFkpLCA1LCAweDdlZjJmZik7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdGVhZHktc3RhdGUgcmVzb25hbmNlIGxvY2staW5cbiAgICBjb25zdCB3YXZlUmVhY2hlZEdhdGVzID1cbiAgICAgIHRoaXMuZnJvbnRYID49ICh0aGlzLmxldmVsLmdhdGVzW3RoaXMubGV2ZWwuZ2F0ZXMubGVuZ3RoIC0gMV0/LnggPz8gMjAwKTtcbiAgICBpZiAoIXRoaXMubGV2ZWxXb24pIHtcbiAgICAgIGlmIChldi5hbGxTYXRpc2ZpZWQgJiYgd2F2ZVJlYWNoZWRHYXRlcykge1xuICAgICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubG9ja1Byb2dyZXNzICsgZHQgLyAxLjU1KTtcbiAgICAgICAgaWYgKHRoaXMubG9ja1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJMZXZlbFdpbigpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHRoaXMubG9ja1Byb2dyZXNzIC0gZHQgKiAxLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmhpbnRGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oaW50Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGludEZsYXNoVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJMZXZlbFdpbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZXZlbFdvbikgcmV0dXJuO1xuICAgIHRoaXMubGV2ZWxXb24gPSB0cnVlO1xuICAgIHRoaXMud2luR3JhZGUgPSBjb21wdXRlR3JhZGUodGhpcy5lbmVyZ3lJbnRlZ3JpdHkpO1xuICAgIGNvbnN0IHNjb3JlID0gZ3JhZGVUb1Njb3JlKHRoaXMud2luR3JhZGUsIHRoaXMuZW5lcmd5SW50ZWdyaXR5KTtcbiAgICBwbGF0Zm9ybS5yZWNvcmRMZXZlbFdpbih0aGlzLmxldmVsLmlkLCB0aGlzLndpbkdyYWRlLCBzY29yZSwgTEVWRUxTLmxlbmd0aCk7XG4gICAgYXVkaW8ucGxheUxldmVsV2luKCk7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSByaXBwbGVzIGFjcm9zcyBhbGwgZ2F0ZXNcbiAgICB0aGlzLmxldmVsLmdhdGVzLmZvckVhY2goKGdEZWYpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy50YW5rVG9TY3JlZW5YKGdEZWYueCk7XG4gICAgICBjb25zdCBzeSA9IHRoaXMudGFua1RvU2NyZWVuWShcbiAgICAgICAgZ0RlZi5raW5kID09PSAnY3Jlc3QnID8gKGdEZWYubWluQSArIGdEZWYubWF4QSkgLyAyIDogLShnRGVmLm1pbkEgKyBnRGVmLm1heEEpIC8gMlxuICAgICAgKTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUoc3gsIHN5LCA5MiwgMHhmZmU0NWUpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrbGVzKHN4LCBzeSwgMTQsIDB4N2NmZmVhKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvd1ZpY3RvcnlPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BsYXNoKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZXMubGVuZ3RoID4gMTQwKSBicmVhaztcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1NYXRoLlBJICogMC44OCwgLU1hdGguUEkgKiAwLjEyKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDY1LCAxNzUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC43KSxcbiAgICAgICAgc2l6ZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIuNSwgNS4wKSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGdyYXZpdHk6IDM4MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgaWYgKHRoaXMucGFydGljbGVzLmxlbmd0aCA+IDE0MCkgYnJlYWs7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMiwgMC4yKTtcbiAgICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQwLCAxMTUpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC42NSksXG4gICAgICAgIHNpemU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyLjUsIDQuNSksXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBncmF2aXR5OiA0MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25SaXBwbGUoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heFJhZGl1czogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICByYWRpdXM6IDEwLFxuICAgICAgbWF4UmFkaXVzLFxuICAgICAgbGlmZTogMCxcbiAgICAgIG1heExpZmU6IDAuNjUsXG4gICAgICBjb2xvcixcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IHAuZ3Jhdml0eSAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIubGlmZSArPSBkdDtcbiAgICAgIGlmIChyLmxpZmUgPj0gci5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucmlwcGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgci5yYWRpdXMgPSBQaGFzZXIuTWF0aC5MaW5lYXIoMTAsIHIubWF4UmFkaXVzLCByLmxpZmUgLyByLm1heExpZmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGV2ID0gdGhpcy5sYXN0RXZhbDtcbiAgICBjb25zdCBsYW1iZGEgPSBldi53YXZlbGVuZ3RoO1xuXG4gICAgLy8gMS4gRHJhdyBXYXZlIChXYXRlciBvciBSb3BlKVxuICAgIGNvbnN0IHdnID0gdGhpcy53YXZlR2Z4O1xuICAgIHdnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzYW1wbGVzID0gMTEwO1xuICAgIGNvbnN0IHB0czogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzYW1wbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IGx4ID0gKGkgLyBzYW1wbGVzKSAqIFRBTktfTEVOR1RIO1xuICAgICAgY29uc3Qgd3kgPSBldmFsdWF0ZVdhdmVZKGx4LCB0aGlzLmFtcGxpdHVkZSwgbGFtYmRhLCB0aGlzLnBoYXNlLCB0aGlzLmZyb250WCk7XG4gICAgICBjb25zdCBjbGFtcGVkV3kgPSBQaGFzZXIuTWF0aC5DbGFtcCh3eSwgLVRBTktfSEFMRl9IRUlHSFQgKyA2LCBUQU5LX0hBTEZfSEVJR0hUIC0gNCk7XG4gICAgICBwdHMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMudGFua1RvU2NyZWVuWChseCksXG4gICAgICAgIHk6IHRoaXMudGFua1RvU2NyZWVuWShjbGFtcGVkV3kpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGV2ZWwubWVkaXVtID09PSAnd2F0ZXInKSB7XG4gICAgICAvLyBUcmFuc2x1Y2VudCBjeWFuIHdhdGVyIGZpbGxcbiAgICAgIGNvbnN0IGZpbGxDb2xvciA9IGV2Lm92ZXJmbG93aW5nID8gMHgxZmMzZTggOiBldi5hbGxTYXRpc2ZpZWQgPyAweDE2ZDljNSA6IDB4MGNiNmQ5O1xuICAgICAgd2cuZmlsbFN0eWxlKGZpbGxDb2xvciwgMC4zNik7XG4gICAgICB3Zy5iZWdpblBhdGgoKTtcbiAgICAgIHdnLm1vdmVUbyhMLnRhbmtMZWZ0ICsgNCwgTC50YW5rQm90dG9tIC0gNCk7XG4gICAgICBmb3IgKGNvbnN0IHB0IG9mIHB0cykgd2cubGluZVRvKHB0LngsIHB0LnkpO1xuICAgICAgd2cubGluZVRvKEwudGFua1JpZ2h0IC0gNCwgTC50YW5rQm90dG9tIC0gNCk7XG4gICAgICB3Zy5jbG9zZVBhdGgoKTtcbiAgICAgIHdnLmZpbGxQYXRoKCk7XG5cbiAgICAgIC8vIFNlY29uZGFyeSBkZWVwZXIgd2F0ZXIgYmFuZFxuICAgICAgd2cuZmlsbFN0eWxlKDB4MDQ1ZDdhLCAwLjI4KTtcbiAgICAgIHdnLmJlZ2luUGF0aCgpO1xuICAgICAgd2cubW92ZVRvKEwudGFua0xlZnQgKyA0LCBMLnRhbmtCb3R0b20gLSA0KTtcbiAgICAgIGZvciAoY29uc3QgcHQgb2YgcHRzKSB3Zy5saW5lVG8ocHQueCwgTWF0aC5taW4oTC50YW5rQm90dG9tIC0gNiwgcHQueSArIDE4KSk7XG4gICAgICB3Zy5saW5lVG8oTC50YW5rUmlnaHQgLSA0LCBMLnRhbmtCb3R0b20gLSA0KTtcbiAgICAgIHdnLmNsb3NlUGF0aCgpO1xuICAgICAgd2cuZmlsbFBhdGgoKTtcblxuICAgICAgLy8gT3V0ZXIgZ2xvd2luZyBzaW51c29pZGFsIGF1cmFcbiAgICAgIHdnLmxpbmVTdHlsZSg5LCBldi5hbGxTYXRpc2ZpZWQgPyAweDNlZjdjNSA6IDB4MWNlMGZmLCAwLjI0KTtcbiAgICAgIHdnLmJlZ2luUGF0aCgpO1xuICAgICAgcHRzLmZvckVhY2goKHB0LCBpZHgpID0+IChpZHggPT09IDAgPyB3Zy5tb3ZlVG8ocHQueCwgcHQueSkgOiB3Zy5saW5lVG8ocHQueCwgcHQueSkpKTtcbiAgICAgIHdnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ3Jpc3AgYnJpZ2h0IHNpbnVzb2lkYWwgY3Jlc3QgbGluZVxuICAgICAgd2cubGluZVN0eWxlKDMuNSwgZXYuYWxsU2F0aXNmaWVkID8gMHhiNWZmZWEgOiAweDljZmFmZiwgMC45OCk7XG4gICAgICB3Zy5zdHJva2VQYXRoKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFRlbnNpb24gUm9wZSBtb2RlOiBnbG93aW5nIGN5YW4tZ29sZCBicmFpZGVkIHdhdmUgcm9wZSArIG5vZGUgYmVhZHNcbiAgICAgIHdnLmxpbmVTdHlsZSgxMCwgMHgyNmU4ZmYsIDAuMjIpO1xuICAgICAgd2cuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocHQsIGlkeCkgPT4gKGlkeCA9PT0gMCA/IHdnLm1vdmVUbyhwdC54LCBwdC55KSA6IHdnLmxpbmVUbyhwdC54LCBwdC55KSkpO1xuICAgICAgd2cuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICB3Zy5saW5lU3R5bGUoNC41LCBldi5hbGxTYXRpc2ZpZWQgPyAweDdlZmZkNCA6IDB4ZDhmYmZmLCAwLjk2KTtcbiAgICAgIHdnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSArPSA0KSB7XG4gICAgICAgIGNvbnN0IHB0ID0gcHRzW2ldO1xuICAgICAgICB3Zy5maWxsU3R5bGUoaSAlIDggPT09IDAgPyAweGZmZDg0ZCA6IDB4NTRmMGZmLCAwLjk1KTtcbiAgICAgICAgd2cuZmlsbENpcmNsZShwdC54LCBwdC55LCAzLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIFN1YnRsZSBQaGFzZS1TbmFwc2hvdCBHdWlkZSBDdXJ2ZSAoc2hvd3MgZXhhY3QgY3Jlc3QvdHJvdWdoIGFsaWdubWVudCBmcm9tIEdhdGUgMCEpXG4gICAgaWYgKHRoaXMubGV2ZWwuZ2F0ZXMubGVuZ3RoID4gMSkge1xuICAgICAgY29uc3QgcmVmR2F0ZSA9IHRoaXMubGV2ZWwuZ2F0ZXNbMF07XG4gICAgICBjb25zdCByZWZBbmdsZSA9IHJlZkdhdGUua2luZCA9PT0gJ2NyZXN0JyA/IE1hdGguUEkgLyAyIDogLU1hdGguUEkgLyAyO1xuICAgICAgY29uc3Qgc25hcFBoYXNlID0gKDIgKiBNYXRoLlBJICogcmVmR2F0ZS54KSAvIGxhbWJkYSAtIHJlZkFuZ2xlO1xuICAgICAgd2cubGluZVN0eWxlKDEuNSwgZXYuYWxsU2F0aXNmaWVkID8gMHg0Y2ZmYzQgOiAweGZmZDg0ZCwgMC4zNSk7XG4gICAgICBmb3IgKGxldCBseCA9IDIwOyBseCA8IFRBTktfTEVOR1RIIC0gMTI7IGx4ICs9IDEyKSB7XG4gICAgICAgIGNvbnN0IHkxID0gdGhpcy5hbXBsaXR1ZGUgKiBNYXRoLnNpbigoMiAqIE1hdGguUEkgKiBseCkgLyBsYW1iZGEgLSBzbmFwUGhhc2UpO1xuICAgICAgICBjb25zdCB5MiA9IHRoaXMuYW1wbGl0dWRlICogTWF0aC5zaW4oKDIgKiBNYXRoLlBJICogKGx4ICsgNikpIC8gbGFtYmRhIC0gc25hcFBoYXNlKTtcbiAgICAgICAgd2cubGluZUJldHdlZW4oXG4gICAgICAgICAgdGhpcy50YW5rVG9TY3JlZW5YKGx4KSxcbiAgICAgICAgICB0aGlzLnRhbmtUb1NjcmVlblkoUGhhc2VyLk1hdGguQ2xhbXAoeTEsIC1UQU5LX0hBTEZfSEVJR0hUICsgOCwgVEFOS19IQUxGX0hFSUdIVCAtIDgpKSxcbiAgICAgICAgICB0aGlzLnRhbmtUb1NjcmVlblgobHggKyA2KSxcbiAgICAgICAgICB0aGlzLnRhbmtUb1NjcmVlblkoUGhhc2VyLk1hdGguQ2xhbXAoeTIsIC1UQU5LX0hBTEZfSEVJR0hUICsgOCwgVEFOS19IQUxGX0hFSUdIVCAtIDgpKVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIERyYXcgQnVveSBHYXRlcywgVGFyZ2V0IFJpbmdzLCBUYW5rIEZyYW1lLCAmIFdhdmVsZW5ndGggQ2FsaXBlclxuICAgIGNvbnN0IGZnID0gdGhpcy50YW5rRnJvbnRHZng7XG4gICAgZmcuY2xlYXIoKTtcblxuICAgIHRoaXMubGV2ZWwuZ2F0ZXMuZm9yRWFjaCgoZ2F0ZSwgaSkgPT4ge1xuICAgICAgY29uc3QgZ3IgPSBldi5nYXRlUmVzdWx0c1tpXTtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy50YW5rVG9TY3JlZW5YKGdhdGUueCk7XG4gICAgICBjb25zdCB3eSA9IGV2YWx1YXRlV2F2ZVkoZ2F0ZS54LCB0aGlzLmFtcGxpdHVkZSwgbGFtYmRhLCB0aGlzLnBoYXNlLCB0aGlzLmZyb250WCk7XG4gICAgICBjb25zdCBzbG9wZSA9IGV2YWx1YXRlV2F2ZVNsb3BlKGdhdGUueCwgdGhpcy5hbXBsaXR1ZGUsIGxhbWJkYSwgdGhpcy5waGFzZSwgdGhpcy5mcm9udFgpO1xuXG4gICAgICAvLyBVcGRhdGUgYm9iYmluZyB5ZWxsb3cgYnVveSBzcHJpdGVcbiAgICAgIGNvbnN0IGJ1b3kgPSB0aGlzLmJ1b3lTcHJpdGVzW2ldO1xuICAgICAgYnVveS5zZXRQb3NpdGlvbihzeCwgdGhpcy50YW5rVG9TY3JlZW5ZKHd5KSk7XG4gICAgICBidW95LnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkNsYW1wKC1NYXRoLmF0YW4oc2xvcGUgKiAwLjQyKSwgLTAuMzgsIDAuMzgpKTtcblxuICAgICAgLy8gRHJhdyBUYXJnZXQgR2F0ZSBSaW5nIC8gV2luZG93IGF0IFttaW5BLCBtYXhBXSBvbiAreSAoY3Jlc3QpIG9yIC15ICh0cm91Z2gpXG4gICAgICBjb25zdCBzaWduID0gZ2F0ZS5raW5kID09PSAnY3Jlc3QnID8gMSA6IC0xO1xuICAgICAgY29uc3QgeUlubmVyID0gdGhpcy50YW5rVG9TY3JlZW5ZKHNpZ24gKiBnYXRlLm1pbkEpO1xuICAgICAgY29uc3QgeU91dGVyID0gdGhpcy50YW5rVG9TY3JlZW5ZKHNpZ24gKiBnYXRlLm1heEEpO1xuICAgICAgY29uc3QgdG9wWSA9IE1hdGgubWluKHlJbm5lciwgeU91dGVyKTtcbiAgICAgIGNvbnN0IGJveEggPSBNYXRoLm1heCgxMiwgTWF0aC5hYnMoeU91dGVyIC0geUlubmVyKSk7XG4gICAgICBjb25zdCBib3hXID0gTWF0aC5tYXgoMjgsIDM0ICogTC5zY2FsZVgpO1xuXG4gICAgICBjb25zdCBnYXRlQ29sb3IgPSBnci5zYXRpc2ZpZWQgPyAweDNlZjdiOCA6IGdyLmFtcE9rID8gMHhmZmQ4NGQgOiAweGZmN2I1NDtcbiAgICAgIGZnLmZpbGxTdHlsZShnYXRlQ29sb3IsIGdyLnNhdGlzZmllZCA/IDAuMjggOiAwLjE2KTtcbiAgICAgIGZnLmZpbGxSb3VuZGVkUmVjdChzeCAtIGJveFcgLyAyLCB0b3BZLCBib3hXLCBib3hILCA2KTtcbiAgICAgIGZnLmxpbmVTdHlsZSgyLjUsIGdhdGVDb2xvciwgMC45NSk7XG4gICAgICBmZy5zdHJva2VSb3VuZGVkUmVjdChzeCAtIGJveFcgLyAyLCB0b3BZLCBib3hXLCBib3hILCA2KTtcblxuICAgICAgLy8gVmVydGljYWwgYWxpZ25tZW50IGxhc2VyIGxpbmUgdGhyb3VnaCBnYXRlXG4gICAgICBmZy5saW5lU3R5bGUoMSwgZ2F0ZUNvbG9yLCAwLjM1KTtcbiAgICAgIGZnLmxpbmVCZXR3ZWVuKHN4LCBMLnRhbmtUb3AgKyAxNiwgc3gsIEwudGFua0JvdHRvbSAtIDgpO1xuXG4gICAgICAvLyBMYWJlbCBhYm92ZS9iZWxvdyBnYXRlXG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmdhdGVMYWJlbHNbaV07XG4gICAgICBjb25zdCBsYmxZID0gZ2F0ZS5raW5kID09PSAnY3Jlc3QnID8gdG9wWSAtIDE0IDogdG9wWSArIGJveEggKyAxNDtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihzeCwgUGhhc2VyLk1hdGguQ2xhbXAobGJsWSwgTC50YW5rVG9wICsgMjYsIEwudGFua0JvdHRvbSAtIDE2KSk7XG4gICAgICBsYmwuc2V0VGV4dChcbiAgICAgICAgZ3Iuc2F0aXNmaWVkXG4gICAgICAgICAgPyBnYXRlLmtpbmQgPT09ICdjcmVzdCdcbiAgICAgICAgICAgID8gJ1x1MjcxMyBDUkVTVCdcbiAgICAgICAgICAgIDogJ1x1MjcxMyBUUk9VR0gnXG4gICAgICAgICAgOiBnYXRlLmtpbmQgPT09ICdjcmVzdCdcbiAgICAgICAgICAgID8gJ0NSRVNUIFx1MjVCMidcbiAgICAgICAgICAgIDogJ1RST1VHSCBcdTI1QkMnXG4gICAgICApO1xuICAgICAgbGJsLnNldENvbG9yKGdyLnNhdGlzZmllZCA/ICcjNWJmZmNiJyA6ICcjZmZkODRkJyk7XG4gICAgfSk7XG5cbiAgICAvLyBMaXZlIFdhdmVsZW5ndGggQ2FsaXBlciBiZXR3ZWVuIHR3byBhZGphY2VudCBjcmVzdHNcbiAgICBjb25zdCBjMSA9ICgodGhpcy5waGFzZSArIE1hdGguUEkgLyAyKSAvICgyICogTWF0aC5QSSkpICogbGFtYmRhO1xuICAgIGxldCBmaXJzdENyZXN0WCA9ICgoYzEgJSBsYW1iZGEpICsgbGFtYmRhKSAlIGxhbWJkYTtcbiAgICBpZiAoZmlyc3RDcmVzdFggPCA3MCkgZmlyc3RDcmVzdFggKz0gbGFtYmRhO1xuICAgIGNvbnN0IHNlY29uZENyZXN0WCA9IGZpcnN0Q3Jlc3RYICsgbGFtYmRhO1xuICAgIGlmIChzZWNvbmRDcmVzdFggPD0gVEFOS19MRU5HVEggLSAyMCkge1xuICAgICAgY29uc3Qgc3gxID0gdGhpcy50YW5rVG9TY3JlZW5YKGZpcnN0Q3Jlc3RYKTtcbiAgICAgIGNvbnN0IHN4MiA9IHRoaXMudGFua1RvU2NyZWVuWChzZWNvbmRDcmVzdFgpO1xuICAgICAgY29uc3QgY2FsWSA9IE1hdGgubWF4KEwudGFua1RvcCArIDM0LCB0aGlzLnRhbmtUb1NjcmVlblkodGhpcy5hbXBsaXR1ZGUpIC0gMTgpO1xuICAgICAgZmcubGluZVN0eWxlKDIsIDB4NzJmNWZmLCAwLjg1KTtcbiAgICAgIGZnLmxpbmVCZXR3ZWVuKHN4MSwgY2FsWSwgc3gyLCBjYWxZKTtcbiAgICAgIGZnLmxpbmVCZXR3ZWVuKHN4MSwgY2FsWSAtIDUsIHN4MSwgY2FsWSArIDYpO1xuICAgICAgZmcubGluZUJldHdlZW4oc3gyLCBjYWxZIC0gNSwgc3gyLCBjYWxZICsgNik7XG4gICAgICB0aGlzLnR4dENhbGlwZXJcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKChzeDEgKyBzeDIpIC8gMiwgY2FsWSAtIDEyKVxuICAgICAgICAuc2V0VGV4dChgXHUwM0JCID0gJHtNYXRoLnJvdW5kKGxhbWJkYSl9IHB4YCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHh0Q2FsaXBlci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBPdXRlciBnbGFzcyB0YW5rIHJpbVxuICAgIGNvbnN0IGZyYW1lQ29sb3IgPSBldi5vdmVyZmxvd2luZ1xuICAgICAgPyAweGZmNWE1ZlxuICAgICAgOiBldi5hbGxTYXRpc2ZpZWRcbiAgICAgICAgPyAweDNlZjdiOFxuICAgICAgICA6IDB4M2NlOGZmO1xuICAgIGZnLmxpbmVTdHlsZSgzLCBmcmFtZUNvbG9yLCAwLjg1KTtcbiAgICBmZy5zdHJva2VSb3VuZGVkUmVjdChMLnRhbmtMZWZ0LCBMLnRhbmtUb3AsIEwudGFua1csIEwudGFua0gsIDEwKTtcblxuICAgIC8vIDQuIERyYXcgUGFydGljbGVzICYgUmlwcGxlc1xuICAgIGNvbnN0IHZnID0gdGhpcy52ZnhHZng7XG4gICAgdmcuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSByLmxpZmUgLyByLm1heExpZmU7XG4gICAgICB2Zy5saW5lU3R5bGUoMywgci5jb2xvciwgYWxwaGEgKiAwLjkpO1xuICAgICAgdmcuc3Ryb2tlQ2lyY2xlKHIueCwgci55LCByLnJhZGl1cyk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgdmcuZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgIHZnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSkpO1xuICAgIH1cblxuICAgIC8vIDUuIERyYXcgU2xpZGVycyAmIExvY2sgUHJvZ3Jlc3MgQmFyXG4gICAgdGhpcy5yZW5kZXJTbGlkZXJzKCk7XG5cbiAgICAvLyA2LiBVcGRhdGUgVGVsZW1ldHJ5IFRleHRzXG4gICAgdGhpcy50eHRGb3JtdWxhLnNldFRleHQoXG4gICAgICBgdiA9IGZcdTAwQjdcdTAzQkIgICB8ICAgZjogJHt0aGlzLmZyZXF1ZW5jeS50b0ZpeGVkKDIpfSBIeiAgIFx1MDNCQjogJHtNYXRoLnJvdW5kKGxhbWJkYSl9IHB4ICAgQTogJHtNYXRoLnJvdW5kKHRoaXMuYW1wbGl0dWRlKX0gcHhgXG4gICAgKTtcbiAgICB0aGlzLnR4dEVuZXJneS5zZXRUZXh0KFxuICAgICAgYEUgXHUyMjFEIEFcdTAwQjI6ICR7ZXYuZW5lcmd5LnRvRml4ZWQoMSl9IHUgICB8ICAgR0FURVM6ICR7ZXYuZ2F0ZXNTYXRpc2ZpZWR9LyR7ZXYudG90YWxHYXRlc30gICB8ICAgSU5URUdSSVRZOiAke01hdGgucm91bmQodGhpcy5lbmVyZ3lJbnRlZ3JpdHkpfSVgXG4gICAgKTtcbiAgICB0aGlzLnR4dEZyZXFWYWwuc2V0VGV4dChgJHt0aGlzLmZyZXF1ZW5jeS50b0ZpeGVkKDIpfSBIemApO1xuICAgIHRoaXMudHh0QW1wVmFsLnNldFRleHQoYCR7TWF0aC5yb3VuZCh0aGlzLmFtcGxpdHVkZSl9IHB4YCk7XG5cbiAgICBjb25zdCBzdGF0dXNDb2wgPVxuICAgICAgZXYuc3RhdHVzU2V2ZXJpdHkgPT09ICdvaydcbiAgICAgICAgPyAnIzViZmZjYidcbiAgICAgICAgOiBldi5zdGF0dXNTZXZlcml0eSA9PT0gJ2Vycm9yJ1xuICAgICAgICAgID8gJyNmZjc1NzgnXG4gICAgICAgICAgOiBldi5zdGF0dXNTZXZlcml0eSA9PT0gJ3dhcm4nXG4gICAgICAgICAgICA/ICcjZmZkODRkJ1xuICAgICAgICAgICAgOiAnIzllZTlmOCc7XG4gICAgdGhpcy50eHRTdGF0dXMuc2V0VGV4dChldi5zdGF0dXNNZXNzYWdlKS5zZXRDb2xvcihzdGF0dXNDb2wpO1xuXG4gICAgaWYgKHRoaXMubG9ja1Byb2dyZXNzID4gMC4wMiAmJiAhdGhpcy5sZXZlbFdvbikge1xuICAgICAgdGhpcy50eHRMb2NrUGN0LnNldFRleHQoYExPQ0tJTkcgJHtNYXRoLnJvdW5kKHRoaXMubG9ja1Byb2dyZXNzICogMTAwKX0lYCk7XG4gICAgfSBlbHNlIGlmIChldi5hbGxTYXRpc2ZpZWQpIHtcbiAgICAgIHRoaXMudHh0TG9ja1BjdC5zZXRUZXh0KCdMT0NLIE5PVyBcdTI3MTMnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50eHRMb2NrUGN0LnNldFRleHQoJ0xPQ0sgJiBNRUFTVVJFJyk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaGludEZsYXNoVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnR4dEhpbnRCYW5uZXIuc2V0Q29sb3IoJyNmZmU4NjYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50eHRIaW50QmFubmVyLnNldENvbG9yKCcjYjZlZmZhJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTbGlkZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBnID0gdGhpcy5zbGlkZXJHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gRnJlcXVlbmN5IFRyYWNrXG4gICAgY29uc3QgZnQgPSBMLmZyZXFUcmFjaztcbiAgICBjb25zdCBmTm9ybSA9ICh0aGlzLmZyZXF1ZW5jeSAtIEZSRVFfTUlOKSAvIChGUkVRX01BWCAtIEZSRVFfTUlOKTtcbiAgICBnLmZpbGxTdHlsZSgweDBhMmIzZCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZnQueCwgZnQueSAtIGZ0LmggLyAyLCBmdC53LCBmdC5oLCBmdC5oIC8gMik7XG4gICAgZy5maWxsU3R5bGUoMHgyOGQ3ZjUsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGZ0LngsIGZ0LnkgLSBmdC5oIC8gMiwgTWF0aC5tYXgoZnQuaCwgZnQudyAqIGZOb3JtKSwgZnQuaCwgZnQuaCAvIDIpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg3MmY1ZmYsIDAuOCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChmdC54LCBmdC55IC0gZnQuaCAvIDIsIGZ0LncsIGZ0LmgsIGZ0LmggLyAyKTtcbiAgICBjb25zdCBmVGh1bWJYID0gZnQueCArIGZ0LncgKiBmTm9ybTtcbiAgICBnLmZpbGxTdHlsZSgweGU4ZmJmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGZUaHVtYlgsIGZ0LnksIEwuY29tcGFjdCA/IDExIDogMTMpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHgxMmE0YmYsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGZUaHVtYlgsIGZ0LnksIEwuY29tcGFjdCA/IDExIDogMTMpO1xuXG4gICAgLy8gQW1wbGl0dWRlIFRyYWNrXG4gICAgY29uc3QgYXQgPSBMLmFtcFRyYWNrO1xuICAgIGNvbnN0IGFOb3JtID0gKHRoaXMuYW1wbGl0dWRlIC0gQU1QX01JTikgLyAoQU1QX01BWCAtIEFNUF9NSU4pO1xuICAgIGcuZmlsbFN0eWxlKDB4MGEyYjNkLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChhdC54LCBhdC55IC0gYXQuaCAvIDIsIGF0LncsIGF0LmgsIGF0LmggLyAyKTtcbiAgICBjb25zdCBhQ29sID0gdGhpcy5sYXN0RXZhbC5vdmVyZmxvd2luZyA/IDB4ZmY1YTVmIDogMHhmZmQ1M2Q7XG4gICAgZy5maWxsU3R5bGUoYUNvbCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYXQueCwgYXQueSAtIGF0LmggLyAyLCBNYXRoLm1heChhdC5oLCBhdC53ICogYU5vcm0pLCBhdC5oLCBhdC5oIC8gMik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGZmZTg4NSwgMC44KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGF0LngsIGF0LnkgLSBhdC5oIC8gMiwgYXQudywgYXQuaCwgYXQuaCAvIDIpO1xuICAgIGNvbnN0IGFUaHVtYlggPSBhdC54ICsgYXQudyAqIGFOb3JtO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmYmU2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoYVRodW1iWCwgYXQueSwgTC5jb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweGM3OTAwMCwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoYVRodW1iWCwgYXQueSwgTC5jb21wYWN0ID8gMTEgOiAxMyk7XG5cbiAgICAvLyBTdWJ0bGUgTG9jay1JbiBQcm9ncmVzcyBiYXIgYWxvbmcgYm90dG9tIG9mIHRhbmtcbiAgICBpZiAodGhpcy5sb2NrUHJvZ3Jlc3MgPiAwLjAxKSB7XG4gICAgICBjb25zdCBiYXJXID0gTC50YW5rVyAqIHRoaXMubG9ja1Byb2dyZXNzO1xuICAgICAgZy5maWxsU3R5bGUoMHgzZWY3YjgsIDAuOTIpO1xuICAgICAgZy5maWxsUmVjdChMLnRhbmtMZWZ0ICsgNCwgTC50YW5rQm90dG9tIC0gNiwgTWF0aC5tYXgoMCwgYmFyVyAtIDgpLCA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgdywgaCwgY29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBEaW0gYmFja2Ryb3BcbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDAyMGQxNiwgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGRpbW1lcik7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKHcgLSAzMiwgY29tcGFjdCA/IDQ2MCA6IDU0MCk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMjcwIDogMzIwO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MDUxYzJjLCAwLjk3KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIGNhcmQubGluZVN0eWxlKDMsIDB4M2VmN2I4LCAwLjk1KTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgIGNvbnN0IGdyYWRlID0gdGhpcy53aW5HcmFkZSA/PyAnQSc7XG4gICAgY29uc3QgZ3JhZGVDb2wgPVxuICAgICAgZ3JhZGUgPT09ICdTJyA/ICcjNWJmZmNiJyA6IGdyYWRlID09PSAnQScgPyAnI2ZmZDg0ZCcgOiBncmFkZSA9PT0gJ0InID8gJyM2YmU4ZmYnIDogJyNmZjlmNmInO1xuXG4gICAgY29uc3QgaGRyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gMjQgOiAzMiksIGBMQUIgJHt0aGlzLmxldmVsLmlkfSBDQUxJQlJBVElPTiBDT01QTEVURWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGZiZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGdyYWRlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIChjb21wYWN0ID8gMzYgOiA0NCksIGBHUkFERSAke2dyYWRlfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnNDBweCcgOiAnNTBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogZ3JhZGVDb2wsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSArIChjb21wYWN0ID8gOCA6IDE0KSxcbiAgICAgICAgYGYgPSAke3RoaXMuZnJlcXVlbmN5LnRvRml4ZWQoMil9IEh6ICAgXHUyMDIyICAgXHUwM0JCID0gJHtNYXRoLnJvdW5kKHRoaXMubGFzdEV2YWwud2F2ZWxlbmd0aCl9IHB4ICAgXHUyMDIyICAgQSA9ICR7TWF0aC5yb3VuZCh0aGlzLmFtcGxpdHVkZSl9IHB4XFxuRW5lcmd5IEludGVncml0eTogJHtNYXRoLnJvdW5kKHRoaXMuZW5lcmd5SW50ZWdyaXR5KX0lICAgXHUyMDIyICAgU2NvcmU6ICR7Z3JhZGVUb1Njb3JlKGdyYWRlLCB0aGlzLmVuZXJneUludGVncml0eSl9YCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjYjRmMmZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRha2Vhd2F5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSArIChjb21wYWN0ID8gNTQgOiA2OCksIHRoaXMubGV2ZWwudGFrZWF3YXksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzhlZTZkMicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzNCA6IDQyKTtcbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLmNyZWF0ZVNtYWxsQnV0dG9uKGN4IC0gOTUsIGJ0blksIDE1MCwgNDQsICdSRVBMQVkgTEFCJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggfSk7XG4gICAgfSk7XG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMuY3JlYXRlQWN0aW9uQnV0dG9uKFxuICAgICAgY3ggKyA5NSxcbiAgICAgIGJ0blksXG4gICAgICAxNzAsXG4gICAgICA0NCxcbiAgICAgIGlzTGFzdCA/ICdQTEFZIEFHQUlOJyA6ICdORVhUIExBQiBcdTIxOTInLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IGlzTGFzdCA/IDAgOiB0aGlzLmxldmVsSW5kZXggKyAxO1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBsZXZlbEluZGV4OiBuZXh0SWR4IH0pO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFtoZHIsIGdyYWRlVHh0LCBzdGF0cywgdGFrZWF3YXksIHJlcGxheUJ0biwgbmV4dEJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TGV2ZWxTZWxlY3RPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxPcGVuID0gJ2xldmVscyc7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgY29uc3QgZGltbWVyID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgwMjBkMTYsIDAuNzgpLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChkaW1tZXIpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMjgsIGNvbXBhY3QgPyA1ODAgOiA2ODApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBjb21wYWN0ID8gMzEwIDogMzgwKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDA1MWMyYywgMC45Nyk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICBjYXJkLmxpbmVTdHlsZSgyLjUsIDB4MzVlNmZmLCAwLjkpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKGNhcmQpO1xuXG4gICAgY29uc3QgaGRyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIIC8gMiArIDI2LCAnU0VMRUNUIFdBVkUgVEFOSyBFWFBFUklNRU5UJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoaGRyKTtcblxuICAgIC8vIDN4MiBHcmlkIG9mIDYgTGFic1xuICAgIGNvbnN0IGNvbHMgPSAzO1xuICAgIGNvbnN0IHJvd3MgPSAyO1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IGNlbGxXID0gTWF0aC5mbG9vcigoY2FyZFcgLSA0MCAtIGdhcCAqIChjb2xzIC0gMSkpIC8gY29scyk7XG4gICAgY29uc3QgY2VsbEggPSBNYXRoLmZsb29yKChjYXJkSCAtIDExNiAtIGdhcCAqIChyb3dzIC0gMSkpIC8gcm93cyk7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSBjYXJkVyAvIDIgKyAyMCArIGNlbGxXIC8gMjtcbiAgICBjb25zdCBzdGFydFkgPSBjeSAtIGNhcmRIIC8gMiArIDU2ICsgY2VsbEggLyAyO1xuXG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSBjb2xzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyBjb2xzKTtcbiAgICAgIGNvbnN0IGJ4ID0gc3RhcnRYICsgY29sICogKGNlbGxXICsgZ2FwKTtcbiAgICAgIGNvbnN0IGJ5ID0gc3RhcnRZICsgcm93ICogKGNlbGxIICsgZ2FwKTtcblxuICAgICAgY29uc3QgdGlsZSA9IHRoaXMuYWRkLmNvbnRhaW5lcihieCwgYnkpO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBpZHggPT09IHRoaXMubGV2ZWxJbmRleDtcbiAgICAgIGNvbnN0IGJlc3RHcmFkZSA9IHBsYXRmb3JtLnNhdmUuYmVzdEdyYWRlc1tsdmwuaWRdO1xuXG4gICAgICBjb25zdCBkcmF3ID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICAgIGcuY2xlYXIoKTtcbiAgICAgICAgZy5maWxsU3R5bGUoaG92ZXIgPyAweDEwNDA1NyA6IGlzQ3VycmVudCA/IDB4MGMzNDQ3IDogMHgwNzI0MzQsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtY2VsbFcgLyAyLCAtY2VsbEggLyAyLCBjZWxsVywgY2VsbEgsIDEwKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgaXNDdXJyZW50ID8gMHg1OGY0ZmYgOiBiZXN0R3JhZGUgPyAweDNlZjdiOCA6IDB4MjY3NThmLCAwLjk1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtY2VsbFcgLyAyLCAtY2VsbEggLyAyLCBjZWxsVywgY2VsbEgsIDEwKTtcbiAgICAgIH07XG4gICAgICBkcmF3KGZhbHNlKTtcblxuICAgICAgY29uc3QgbnVtVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoLWNlbGxXIC8gMiArIDEwLCAtY2VsbEggLyAyICsgOCwgYExBQiAke2x2bC5pZH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzdlZjJmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAgIGNvbnN0IGdyYWRlVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY2VsbFcgLyAyIC0gMTAsIC1jZWxsSCAvIDIgKyA4LCBiZXN0R3JhZGUgPyBgR1JBREUgJHtiZXN0R3JhZGV9YCA6IGx2bC5tZWRpdW0udG9VcHBlckNhc2UoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogYmVzdEdyYWRlID8gJyM1YmZmY2InIDogJyNmZmQ4NGQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgICBjb25zdCB0aXRsZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDgsIGx2bC50aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNlbGxXIC0gMTYgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICB0aWxlLmFkZChbZywgbnVtVHh0LCBncmFkZVR4dCwgdGl0bGVUeHRdKTtcbiAgICAgIHRpbGUuc2V0U2l6ZShjZWxsVywgY2VsbEgpO1xuICAgICAgdGlsZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICB0aWxlLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgICAgdGlsZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcbiAgICAgIHRpbGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbGV2ZWxJbmRleDogaWR4IH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQodGlsZSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuY3JlYXRlU21hbGxCdXR0b24oXG4gICAgICBjeCxcbiAgICAgIGN5ICsgY2FyZEggLyAyIC0gMjgsXG4gICAgICAxNDAsXG4gICAgICAzOCxcbiAgICAgICdDTE9TRScsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgICB0aGlzLmNsb3NlT3ZlcmxheSgpO1xuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChjbG9zZUJ0bik7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsT3BlbiA9ICdub25lJztcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHdpbmRvdy5nYW1lLnN0YXRlO1xuICAgIHMuc2NyZWVuID0gdGhpcy5sZXZlbFdvbiA/ICd2aWN0b3J5JyA6ICdwbGF5aW5nJztcbiAgICBzLnNjb3JlID0gcGxhdGZvcm0uZ2V0VG90YWxTY29yZSgpO1xuICAgIHMubGl2ZXMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwodGhpcy5lbmVyZ3lJbnRlZ3JpdHkgLyAzNCkpO1xuICAgIHMubGV2ZWwgPSB0aGlzLmxldmVsLmlkO1xuICAgIHMudG90YWxMZXZlbHMgPSBMRVZFTFMubGVuZ3RoO1xuICAgIHMuZnJlcXVlbmN5ID0gTnVtYmVyKHRoaXMuZnJlcXVlbmN5LnRvRml4ZWQoMikpO1xuICAgIHMuYW1wbGl0dWRlID0gTWF0aC5yb3VuZCh0aGlzLmFtcGxpdHVkZSk7XG4gICAgcy53YXZlbGVuZ3RoID0gTWF0aC5yb3VuZCh0aGlzLmxhc3RFdmFsLndhdmVsZW5ndGgpO1xuICAgIHMud2F2ZVNwZWVkID0gdGhpcy5sZXZlbC53YXZlU3BlZWQ7XG4gICAgcy5lbmVyZ3kgPSBOdW1iZXIodGhpcy5sYXN0RXZhbC5lbmVyZ3kudG9GaXhlZCgxKSk7XG4gICAgcy5nYXRlc1NhdGlzZmllZCA9IHRoaXMubGFzdEV2YWwuZ2F0ZXNTYXRpc2ZpZWQ7XG4gICAgcy50b3RhbEdhdGVzID0gdGhpcy5sYXN0RXZhbC50b3RhbEdhdGVzO1xuICAgIHMubG9ja1Byb2dyZXNzID0gTnVtYmVyKHRoaXMubG9ja1Byb2dyZXNzLnRvRml4ZWQoMikpO1xuICAgIHMub3ZlcmZsb3dpbmcgPSB0aGlzLmxhc3RFdmFsLm92ZXJmbG93aW5nO1xuICAgIHMuZW5lcmd5SW50ZWdyaXR5ID0gTWF0aC5yb3VuZCh0aGlzLmVuZXJneUludGVncml0eSk7XG4gICAgcy5ncmFkZSA9IHRoaXMud2luR3JhZGU7XG4gICAgcy5wbGF5ZXIgPSB7XG4gICAgICB4OiB0aGlzLnJlc2VhcmNoZXI/LnggPz8gMCxcbiAgICAgIHk6IHRoaXMucmVzZWFyY2hlcj8ueSA/PyAwLFxuICAgICAgZnJlcXVlbmN5OiBzLmZyZXF1ZW5jeSxcbiAgICAgIGFtcGxpdHVkZTogcy5hbXBsaXR1ZGUsXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNFWixNQUFNLGNBQWM7QUFDcEIsTUFBTSxtQkFBbUI7QUFDekIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0sV0FBVztBQUNqQixNQUFNLFVBQVU7QUFDaEIsTUFBTSxVQUFVO0FBRWhCLE1BQU0sU0FBcUI7QUFBQSxJQUNoQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFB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
