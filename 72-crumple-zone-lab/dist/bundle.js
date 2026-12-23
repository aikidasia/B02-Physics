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

  // ../tmp/pf-build-phaser-shim-ZApiVP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ZApiVP/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    ui_click: "assets/audio/ui_click.wav",
    beep: "assets/audio/beep.wav",
    launch: "assets/audio/launch.wav",
    klaxon: "assets/audio/klaxon.wav",
    airbag_pop: "assets/audio/airbag_pop.wav",
    crumple: "assets/audio/crumple.wav",
    crack: "assets/audio/crack.wav",
    pass_chime: "assets/audio/pass_chime.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
        if (!muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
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
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
      }
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/lab_bgm.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.24;
        this.bgm.muted = this.muted;
      }
      this.unlocked = true;
      if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_PATHS).forEach((key) => {
        fetch(SFX_PATHS[key]).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(key, decoded);
        }).catch(() => {
        });
      });
    }
    play(key, volume = 0.7, rate = 1) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      const buffer = this.buffers.get(key);
      if (!buffer) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "crumple_zone_lab_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    completedLevels: [],
    bestMargins: {},
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, completedLevels: [], bestMargins: {} };
    }
    const parsed = raw;
    return {
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      bestMargins: parsed.bestMargins && typeof parsed.bestMargins === "object" ? parsed.bestMargins : {},
      muted: Boolean(parsed.muted)
    };
  }
  async function loadSaveData() {
    try {
      if (window.pillowfort?.storage) {
        const loaded = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(loaded);
      }
      let raw = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memoryFallback.get(STORAGE_KEY) ?? null;
      }
      if (!raw) return sanitizeSave(null);
      return sanitizeSave(JSON.parse(raw));
    } catch {
      return sanitizeSave(null);
    }
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const serialized = JSON.stringify(clean);
    memoryFallback.set(STORAGE_KEY, serialized);
    try {
      if (window.pillowfort?.storage) {
        await window.pillowfort.storage.set(STORAGE_KEY, clean);
      } else {
        try {
          window.localStorage.setItem(STORAGE_KEY, serialized);
        } catch {
        }
      }
    } catch {
    }
  }

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var BUMPERS = {
    steel: {
      id: "steel",
      name: "Rigid Steel Ram",
      shortName: "Rigid Steel",
      frame: 0,
      cost: 0,
      massKg: 2.5,
      strokeM: 0.06,
      plateauN: 6500,
      stiffness: 95e3,
      damping: 120,
      tag: "6cm \xB7 Rigid"
    },
    honeycomb: {
      id: "honeycomb",
      name: "Honeycomb Alloy",
      shortName: "Honeycomb",
      frame: 1,
      cost: 120,
      massKg: 1.5,
      strokeM: 0.52,
      plateauN: 1550,
      stiffness: 4200,
      damping: 180,
      tag: "52cm \xB7 Crush"
    },
    carbon: {
      id: "carbon",
      name: "Progressive Carbon",
      shortName: "Carbon Cone",
      frame: 2,
      cost: 210,
      massKg: 1,
      strokeM: 0.85,
      plateauN: 1350,
      stiffness: 3e3,
      damping: 220,
      tag: "85cm \xB7 Multi-Stage"
    }
  };
  var AIRBAGS = {
    none: {
      id: "none",
      name: "No Airbag",
      shortName: "None",
      cost: 0,
      massKg: 0,
      cushionMs: 0,
      peakReduction: 0,
      overrideBonus: 0.08,
      tag: "0ms \xB7 Direct"
    },
    standard: {
      id: "standard",
      name: "Nylon Airbag",
      shortName: "Nylon Bag",
      cost: 90,
      massKg: 0.5,
      cushionMs: 24,
      peakReduction: 0.16,
      overrideBonus: 0.14,
      tag: "+24ms \xB7 Cushion"
    },
    dual: {
      id: "dual",
      name: "Dual-Stage Cushion",
      shortName: "Dual-Stage",
      cost: 170,
      massKg: 0.8,
      cushionMs: 42,
      peakReduction: 0.24,
      overrideBonus: 0.2,
      tag: "+42ms \xB7 Adaptive"
    }
  };
  var BARRIERS = {
    concrete: {
      id: "concrete",
      name: "Concrete Wall",
      shortName: "Concrete",
      frame: 0,
      flipX: false,
      cost: 0,
      strokeM: 0.04,
      plateauN: 9500,
      stiffness: 14e4,
      damping: 100,
      tag: "4cm \xB7 Solid"
    },
    medium_foam: {
      id: "medium_foam",
      name: "Medium Foam Block",
      shortName: "Med Foam",
      frame: 1,
      flipX: true,
      cost: 100,
      strokeM: 0.65,
      plateauN: 1450,
      stiffness: 3400,
      damping: 190,
      tag: "65cm \xB7 Foam"
    },
    deep_foam: {
      id: "deep_foam",
      name: "Deep Multi-Foam",
      shortName: "Deep Foam",
      frame: 2,
      flipX: true,
      cost: 190,
      strokeM: 1.15,
      plateauN: 1200,
      stiffness: 2400,
      damping: 240,
      tag: "115cm \xB7 Stepped"
    }
  };
  var SCENARIOS = [
    {
      id: "test_01",
      index: 0,
      name: "Test 01 \xB7 Highway Baseline",
      shortName: "01 \xB7 Baseline",
      speedMs: 20,
      baseMassKg: 6,
      fractureLimitN: 2e3,
      budget: 260,
      barrierShift: false,
      shiftType: "none",
      description: "Extend collision time \u0394t with crushable zones to keep peak force below 2,000 N."
    },
    {
      id: "test_02",
      index: 1,
      name: "Test 02 \xB7 Express Shift",
      shortName: "02 \xB7 Shift",
      speedMs: 24,
      baseMassKg: 7.5,
      fractureLimitN: 2200,
      budget: 350,
      barrierShift: true,
      shiftType: "advance",
      description: "Higher speed! Watch for a mid-run BARRIER SHIFT and hit OVERRIDE in the window."
    },
    {
      id: "test_03",
      index: 2,
      name: "Test 03 \xB7 Heavy Cargo Pod",
      shortName: "03 \xB7 Heavy",
      speedMs: 26,
      baseMassKg: 9.5,
      fractureLimitN: 2400,
      budget: 440,
      barrierShift: true,
      shiftType: "stiffen",
      description: "Heavier pod increases impulse \u0394p = m\xB7v\u2080. Barrier compresses mid-run!"
    },
    {
      id: "test_04",
      index: 3,
      name: "Test 04 \xB7 Autobahn Extreme",
      shortName: "04 \xB7 Extreme",
      speedMs: 31,
      baseMassKg: 10.5,
      fractureLimitN: 2650,
      budget: 570,
      barrierShift: true,
      shiftType: "both",
      description: "Maximum highway momentum! Combine full multi-stage crumple zones + override timing."
    },
    {
      id: "sandbox",
      index: 4,
      name: "Free Lab \xB7 Sandbox",
      shortName: "Free Lab",
      speedMs: 22,
      baseMassKg: 7,
      fractureLimitN: 2e3,
      budget: 9999,
      barrierShift: false,
      shiftType: "advance",
      description: "Experiment freely with speed, mass, fracture limit, and crumple combinations.",
      isSandbox: true
    }
  ];
  var BUMPER_LIST = [BUMPERS.steel, BUMPERS.honeycomb, BUMPERS.carbon];
  var AIRBAG_LIST = [AIRBAGS.none, AIRBAGS.standard, AIRBAGS.dual];
  var BARRIER_LIST = [BARRIERS.concrete, BARRIERS.medium_foam, BARRIERS.deep_foam];

  // src/physics.ts
  function computeImpactSimulation(input) {
    const bumper = BUMPERS[input.loadout.bumper];
    const airbag = AIRBAGS[input.loadout.airbag];
    const barrier = BARRIERS[input.loadout.barrier];
    const totalMassKg = input.baseMassKg + bumper.massKg + airbag.massKg;
    const v0 = Math.max(5, input.speedMs);
    const targetImpulse = totalMassKg * v0;
    const kineticEnergy = 0.5 * totalMassKg * v0 * v0;
    const shiftStrokeFactor = input.barrierShifted && (input.shiftType === "stiffen" || input.shiftType === "both") ? 0.84 : input.barrierShifted && input.shiftType === "advance" ? 0.92 : 1;
    const barrierStroke = barrier.strokeM * shiftStrokeFactor;
    const bumperStroke = bumper.strokeM;
    const airbagStroke = airbag.cushionMs / 1e3 * v0 * 0.52;
    const baseStroke = Math.max(0.06, barrierStroke + bumperStroke + airbagStroke);
    const effectiveStroke = baseStroke * (input.overrideSuccess ? 1 + airbag.overrideBonus : 1);
    const idealAvgForce = kineticEnergy / effectiveStroke;
    const hasSoftStage = bumper.strokeM > 0.2 || barrier.strokeM > 0.2;
    const plateauRatio = hasSoftStage ? 1.12 - airbag.peakReduction * 0.35 : 1.55;
    const targetPlateau = Math.max(idealAvgForce * plateauRatio, Math.min(bumper.plateauN, barrier.plateauN) * 0.72);
    const dt = 25e-5;
    let t = 0;
    let x = 0;
    let v = v0;
    let bottomedOut = false;
    const rawSamples = [];
    rawSamples.push({ tMs: 0, forceN: 0, speedMs: v0, x: 0 });
    const maxSteps = 2600;
    for (let step = 1; step <= maxSteps && v > 0.02; step++) {
      t = step * dt;
      const u = x / effectiveStroke;
      let forceN;
      if (u <= 1) {
        const rampIn = Math.min(1, u / 0.12);
        const shape = hasSoftStage ? 0.88 + 0.22 * Math.sin(Math.min(1, u) * Math.PI) : 1 + 0.45 * u;
        forceN = targetPlateau * rampIn * shape;
      } else {
        bottomedOut = true;
        const overshoot = x - effectiveStroke;
        const kRigid = 18e4 + totalMassKg * 4e3;
        const cRigid = 1400;
        forceN = targetPlateau + kRigid * overshoot + cRigid * v;
      }
      const accel = forceN / totalMassKg;
      v = Math.max(0, v - accel * dt);
      x += v * dt;
      rawSamples.push({
        tMs: t * 1e3,
        forceN,
        speedMs: v,
        x
      });
    }
    const endTimeMs = rawSamples[rawSamples.length - 1].tMs;
    rawSamples.push({ tMs: endTimeMs + 2.5, forceN: 0, speedMs: 0, x });
    let integratedImpulse = 0;
    for (let i = 1; i < rawSamples.length; i++) {
      const dtSec = (rawSamples[i].tMs - rawSamples[i - 1].tMs) / 1e3;
      integratedImpulse += 0.5 * (rawSamples[i].forceN + rawSamples[i - 1].forceN) * dtSec;
    }
    const impulseCorrection = integratedImpulse > 1 ? targetImpulse / integratedImpulse : 1;
    const targetCount = 120;
    const samples = [];
    let peakForceN = 0;
    for (let i = 0; i < targetCount; i++) {
      const idx = Math.min(
        rawSamples.length - 1,
        Math.round(i / (targetCount - 1) * (rawSamples.length - 1))
      );
      const s = rawSamples[idx];
      const correctedForce = s.forceN * impulseCorrection;
      if (correctedForce > peakForceN) peakForceN = correctedForce;
      samples.push({
        tMs: s.tMs,
        forceN: correctedForce,
        speedMs: s.speedMs,
        compressionRatio: Math.min(1, s.x / Math.max(0.05, effectiveStroke))
      });
    }
    for (const s of rawSamples) {
      const f = s.forceN * impulseCorrection;
      if (f > peakForceN) peakForceN = f;
    }
    const durationMs = Math.max(6, endTimeMs);
    const avgForceN = targetImpulse / (durationMs / 1e3);
    const passed = peakForceN <= input.fractureLimitN;
    let eggState = 0;
    if (!passed) {
      eggState = 2;
    } else if (peakForceN > input.fractureLimitN * 0.88) {
      eggState = 1;
    }
    let insight;
    if (passed) {
      const marginPct = Math.round((input.fractureLimitN - peakForceN) / input.fractureLimitN * 100);
      if (input.overrideSuccess) {
        insight = `Clutch override! Extended \u0394t to ${durationMs.toFixed(0)} ms, keeping peak force ${marginPct}% below limit.`;
      } else {
        insight = `Crumple zones stretched \u0394t to ${durationMs.toFixed(0)} ms \u2014 same impulse (${targetImpulse.toFixed(0)} N\xB7s), safely ${marginPct}% under limit!`;
      }
    } else if (bottomedOut) {
      insight = `Crumple zone bottomed out at ${durationMs.toFixed(0)} ms! Add deeper foam or a longer bumper to extend \u0394t.`;
    } else {
      insight = `Impact lasted only ${durationMs.toFixed(0)} ms \u2014 too stiff! Peak force hit ${Math.round(peakForceN).toLocaleString()} N (limit ${input.fractureLimitN.toLocaleString()} N).`;
    }
    return {
      passed,
      peakForceN,
      fractureLimitN: input.fractureLimitN,
      durationMs,
      impulseNs: targetImpulse,
      avgForceN,
      launchSpeedMs: v0,
      totalMassKg,
      overrideSuccess: input.overrideSuccess,
      barrierShifted: input.barrierShifted,
      bottomedOut,
      eggState,
      insight,
      samples
    };
  }
  function getLoadoutCost(loadout) {
    return BUMPERS[loadout.bumper].cost + AIRBAGS[loadout.airbag].cost + BARRIERS[loadout.barrier].cost;
  }
  function getLoadoutTotalMass(baseMassKg, loadout) {
    return Number((baseMassKg + BUMPERS[loadout.bumper].massKg + AIRBAGS[loadout.airbag].massKg).toFixed(1));
  }

  // src/scenes/LabScene.ts
  var LabScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    // Game state
    phase = "title";
    scenarioIndex = 0;
    loadout = {
      bumper: "steel",
      airbag: "none",
      barrier: "concrete"
    };
    sandbox = {
      speedMs: 24,
      baseMassKg: 22,
      fractureLimitN: 2e3,
      barrierShift: false
    };
    // Simulation playback state
    currentSummary = null;
    previousSamples = null;
    score = 0;
    passedCount = 0;
    countdownTimer = 0;
    lastCountdownInt = 4;
    runElapsed = 0;
    podX = 0;
    podStartX = 0;
    impactContactX = 0;
    barrierBaseX = 0;
    barrierCurrentX = 0;
    barrierShiftTriggered = false;
    overrideWindowOpen = false;
    overrideSuccess = false;
    overrideAttempted = false;
    impactElapsed = 0;
    impactPlayDuration = 1.65;
    // Slow-motion playback seconds
    impactCrackedSfxPlayed = false;
    impactAirbagSfxPlayed = false;
    impactCrumpleSfxPlayed = false;
    resultTriggered = false;
    recBlinkTimer = 0;
    cameraZoom = 1;
    cameraTargetZoom = 1;
    cameraFocusX = 0;
    cameraFocusY = 0;
    shakeIntensity = 0;
    redFlashAlpha = 0;
    whiteFlashAlpha = 0;
    // Layout geometry (in screen/world pixels, updated on resize)
    viewW = 1280;
    viewH = 720;
    trackY = 540;
    worldScale = 1;
    // Display objects
    bgImage;
    trackGraphics;
    railGraphics;
    engineerSprite;
    cameraRigSprite;
    recLedGraphics;
    podContainer;
    podBodySprite;
    eggSprite;
    airbagGraphics;
    bumperSprite;
    barrierSprite;
    fxGraphics;
    overlayGraphics;
    speedLinesGraphics;
    debris = [];
    isPaused = false;
    constructor() {
      super({ key: "LabScene" });
    }
    preload() {
      this.load.image("studio_bg", "assets/backgrounds/crash_studio_bg.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
      this.load.image("camera_rig", "assets/sprites/camera_rig.png");
      this.load.image("egg_pod", "assets/sprites/egg_pod.png");
      this.load.spritesheet("egg_states", "assets/sprites/egg_states_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("bumpers", "assets/sprites/bumpers_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("barriers", "assets/sprites/barriers_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.phase = "title";
      this.isPaused = false;
      this.countdownTimer = 0;
      this.lastCountdownInt = 4;
      this.runElapsed = 0;
      this.debris = [];
      this.cameraZoom = 1;
      this.cameraTargetZoom = 1;
      this.shakeIntensity = 0;
      this.redFlashAlpha = 0;
      this.whiteFlashAlpha = 0;
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.trackGraphics = this.add.graphics().setDepth(2);
      this.railGraphics = this.add.graphics().setDepth(3);
      this.engineerSprite = this.add.image(0, 0, "engineer").setOrigin(0.5, 1).setDepth(5);
      this.cameraRigSprite = this.add.image(0, 0, "camera_rig").setOrigin(0.5, 1).setDepth(6);
      this.recLedGraphics = this.add.graphics().setDepth(7);
      this.barrierSprite = this.add.sprite(0, 0, "barriers", 0).setOrigin(0.5, 1).setDepth(8);
      this.podContainer = this.add.container(0, 0).setDepth(10);
      this.bumperSprite = this.add.sprite(0, 0, "bumpers", 0).setOrigin(0.25, 0.72);
      this.podBodySprite = this.add.image(0, 0, "egg_pod").setOrigin(0.5, 1);
      this.eggSprite = this.add.sprite(0, 0, "egg_states", 0).setOrigin(0.5, 0.85);
      this.airbagGraphics = this.add.graphics();
      this.podContainer.add([this.bumperSprite, this.podBodySprite, this.eggSprite, this.airbagGraphics]);
      this.speedLinesGraphics = this.add.graphics().setDepth(12);
      this.fxGraphics = this.add.graphics().setDepth(14);
      this.overlayGraphics = this.add.graphics().setDepth(20).setScrollFactor(0);
      this.applyLayout(this.scale.width, this.scale.height);
      this.refreshVisualLoadout();
      this.scale.off("resize", this.handleResize, this);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.callbacks?.onSceneReady();
    }
    handleResize(gameSize) {
      this.applyLayout(gameSize.width, gameSize.height);
    }
    applyLayout(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      const isCompactH = this.viewH < 480;
      this.trackY = Math.round(this.viewH * (isCompactH ? 0.66 : 0.69));
      this.worldScale = import_phaser.default.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 720), 0.48, 1.28);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024) * 1.04;
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.48).setScale(bgScale);
      const engScale = 0.44 * this.worldScale;
      this.engineerSprite.setPosition(this.viewW * 0.085, this.trackY - 8 * this.worldScale).setScale(engScale);
      const rigScale = 0.42 * this.worldScale;
      this.cameraRigSprite.setPosition(this.viewW * 0.165, this.trackY - 6 * this.worldScale).setScale(rigScale);
      this.podStartX = this.viewW * 0.295;
      this.barrierBaseX = this.viewW * 0.84;
      if (this.phase === "title" || this.phase === "design" || this.phase === "countdown") {
        this.podX = this.podStartX;
        this.barrierCurrentX = this.barrierBaseX;
      }
      const podScale = 0.46 * this.worldScale;
      this.podBodySprite.setScale(podScale);
      this.eggSprite.setPosition(8 * this.worldScale, -62 * this.worldScale).setScale(0.135 * this.worldScale);
      this.bumperSprite.setPosition(88 * this.worldScale, -44 * this.worldScale).setScale(0.24 * this.worldScale);
      this.podContainer.setPosition(this.podX, this.trackY);
      const barrierScale = 0.66 * this.worldScale;
      this.barrierSprite.setPosition(this.barrierCurrentX, this.trackY).setScale(barrierScale);
      this.cameraFocusX = this.viewW * 0.5;
      this.cameraFocusY = this.viewH * 0.5;
      this.cameras.main.setZoom(this.cameraZoom);
      this.cameras.main.centerOn(this.cameraFocusX, this.cameraFocusY);
      this.drawTrackAndRail();
    }
    drawTrackAndRail() {
      const g = this.trackGraphics;
      g.clear();
      const railH = Math.max(6, 9 * this.worldScale);
      g.fillStyle(1976635, 0.92);
      g.fillRect(0, this.trackY - 2, this.viewW, railH);
      g.fillStyle(16436245, 0.9);
      g.fillRect(0, this.trackY - 2, this.viewW, 2);
      const startX = this.podStartX;
      const endX = this.barrierBaseX;
      const span = Math.max(100, endX - startX);
      g.lineStyle(1.5, 988970, 0.45);
      for (let m = 0; m <= 15; m++) {
        const tx = startX + span * m / 15;
        const tickH = m % 5 === 0 ? 16 * this.worldScale : 8 * this.worldScale;
        g.beginPath();
        g.moveTo(tx, this.trackY + railH);
        g.lineTo(tx, this.trackY + railH + tickH);
        g.stroke();
      }
      const zoneW = 140 * this.worldScale;
      const zoneX = this.barrierCurrentX - zoneW * 0.72;
      g.fillStyle(16436245, 0.2);
      g.fillRect(zoneX, this.trackY - 4, zoneW, railH + 8);
      const rg = this.railGraphics;
      rg.clear();
      const railStart = this.barrierBaseX - 180 * this.worldScale;
      const railEnd = this.barrierBaseX + 75 * this.worldScale;
      rg.fillStyle(3359061, 0.95);
      rg.fillRoundedRect(railStart, this.trackY - 6 * this.worldScale, railEnd - railStart, 10 * this.worldScale, 3);
      rg.lineStyle(2, 16436245, 0.75);
      rg.strokeRoundedRect(railStart, this.trackY - 6 * this.worldScale, railEnd - railStart, 10 * this.worldScale, 3);
    }
    getActiveScenario() {
      return SCENARIOS[this.scenarioIndex] ?? SCENARIOS[0];
    }
    getActiveSpeedMs() {
      const sc = this.getActiveScenario();
      return sc.isSandbox ? this.sandbox.speedMs : sc.speedMs;
    }
    getActiveBaseMassKg() {
      const sc = this.getActiveScenario();
      return sc.isSandbox ? this.sandbox.baseMassKg : sc.baseMassKg;
    }
    getActiveFractureLimitN() {
      const sc = this.getActiveScenario();
      return sc.isSandbox ? this.sandbox.fractureLimitN : sc.fractureLimitN;
    }
    isBarrierShiftEnabled() {
      const sc = this.getActiveScenario();
      return sc.isSandbox ? this.sandbox.barrierShift : sc.barrierShift;
    }
    enterLab() {
      this.audio?.unlock();
      this.audio?.play("ui_click", 0.6);
      this.setPhase("design");
      this.resetPodToStart();
    }
    selectScenario(index) {
      this.scenarioIndex = import_phaser.default.Math.Clamp(index, 0, SCENARIOS.length - 1);
      this.previousSamples = null;
      this.currentSummary = null;
      this.setPhase("design");
      this.resetPodToStart();
    }
    setLoadout(partial) {
      this.loadout = { ...this.loadout, ...partial };
      this.refreshVisualLoadout();
      if (this.phase === "result") {
        this.setPhase("design");
        this.resetPodToStart();
      }
    }
    setSandboxParams(partial) {
      this.sandbox = { ...this.sandbox, ...partial };
    }
    refreshVisualLoadout() {
      if (!this.bumperSprite || !this.barrierSprite || !this.eggSprite) return;
      const bumperCfg = BUMPERS[this.loadout.bumper];
      const barrierCfg = BARRIERS[this.loadout.barrier];
      this.bumperSprite.setFrame(bumperCfg.frame);
      this.bumperSprite.setScale(0.25 * this.worldScale, 0.25 * this.worldScale);
      this.barrierSprite.setFrame(barrierCfg.frame);
      this.barrierSprite.setFlipX(barrierCfg.flipX);
      this.barrierSprite.setScale(0.66 * this.worldScale, 0.66 * this.worldScale);
      this.eggSprite.setFrame(0);
      this.airbagGraphics.clear();
    }
    resetPodToStart() {
      this.podX = this.podStartX;
      this.barrierCurrentX = this.barrierBaseX;
      this.barrierShiftTriggered = false;
      this.overrideWindowOpen = false;
      this.overrideSuccess = false;
      this.overrideAttempted = false;
      this.impactElapsed = 0;
      this.impactCrackedSfxPlayed = false;
      this.impactAirbagSfxPlayed = false;
      this.impactCrumpleSfxPlayed = false;
      this.resultTriggered = false;
      this.debris = [];
      this.cameraTargetZoom = 1;
      this.cameraZoom = 1;
      this.cameraFocusX = this.viewW * 0.5;
      this.cameraFocusY = this.viewH * 0.5;
      this.cameras.main.setZoom(1);
      this.cameras.main.centerOn(this.cameraFocusX, this.cameraFocusY);
      this.shakeIntensity = 0;
      this.redFlashAlpha = 0;
      this.whiteFlashAlpha = 0;
      if (this.podContainer) {
        this.podContainer.setPosition(this.podX, this.trackY);
        this.podContainer.setRotation(0);
      }
      if (this.barrierSprite) {
        this.barrierSprite.setPosition(this.barrierCurrentX, this.trackY);
        this.barrierSprite.clearTint();
      }
      this.refreshVisualLoadout();
      this.drawTrackAndRail();
      this.fxGraphics?.clear();
      this.speedLinesGraphics?.clear();
      this.overlayGraphics?.clear();
      this.callbacks?.onBarrierShift(false, false, false);
      const totalMass = getLoadoutTotalMass(this.getActiveBaseMassKg(), this.loadout);
      const speed = this.getActiveSpeedMs();
      this.callbacks?.onTelemetryUpdate(
        [],
        this.previousSamples,
        0,
        speed,
        0,
        0,
        totalMass * speed,
        this.getActiveFractureLimitN(),
        null
      );
    }
    launchTest() {
      if (this.phase !== "design" && this.phase !== "result") return;
      this.audio?.unlock();
      if (this.currentSummary && this.currentSummary.samples.length > 0) {
        this.previousSamples = this.currentSummary.samples;
      }
      this.resetPodToStart();
      this.countdownTimer = 0.78;
      this.lastCountdownInt = 4;
      this.setPhase("countdown");
    }
    triggerOverride() {
      if (this.phase !== "running" || !this.overrideWindowOpen || this.overrideAttempted) {
        return false;
      }
      this.overrideAttempted = true;
      this.overrideSuccess = true;
      this.overrideWindowOpen = false;
      this.audio?.play("airbag_pop", 0.85, 1.15);
      this.whiteFlashAlpha = 0.35;
      this.callbacks?.onBarrierShift(true, false, true);
      return true;
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    stepDeterministic(seconds) {
      const fixedDt = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const step = Math.min(fixedDt, remaining);
        this.stepSimulation(step);
        remaining -= step;
      }
    }
    setPhase(phase) {
      this.phase = phase;
      this.callbacks?.onPhaseChange(phase);
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.recBlinkTimer += dt;
      this.drawCameraRigIndicators();
      if (this.phase === "title" || this.phase === "design") {
        const bob = Math.sin(this.recBlinkTimer * 2.4) * 1.2 * this.worldScale;
        this.podContainer.setPosition(this.podX, this.trackY + bob * 0.3);
        return;
      }
      if (this.phase === "countdown") {
        this.countdownTimer -= dt;
        const countInt = Math.ceil(this.countdownTimer / 0.26);
        if (countInt !== this.lastCountdownInt && countInt >= 1 && countInt <= 3) {
          this.lastCountdownInt = countInt;
          this.audio?.play("beep", 0.65, 1 + (3 - countInt) * 0.12);
          this.callbacks?.onCountdownTick(`${countInt}`);
        }
        this.podContainer.setPosition(
          this.podStartX + (Math.random() - 0.5) * 2.5 * this.worldScale,
          this.trackY
        );
        if (this.countdownTimer <= 0) {
          this.audio?.play("launch", 0.85);
          this.callbacks?.onCountdownTick("LAUNCH!");
          this.runElapsed = 0;
          this.setPhase("running");
        }
        return;
      }
      if (this.phase === "running") {
        this.runElapsed += dt;
        const speedMs = this.getActiveSpeedMs();
        const trackSpan = Math.max(200, this.barrierBaseX - this.podStartX - 118 * this.worldScale);
        const visualSpeedPx = trackSpan * (0.62 + (speedMs - 14) * 0.014);
        this.podX += visualSpeedPx * dt;
        const progress = (this.podX - this.podStartX) / trackSpan;
        if (this.isBarrierShiftEnabled() && !this.barrierShiftTriggered && progress >= 0.34) {
          this.barrierShiftTriggered = true;
          this.overrideWindowOpen = true;
          this.audio?.play("klaxon", 0.72);
          this.redFlashAlpha = 0.32;
          this.callbacks?.onBarrierShift(true, true, false);
        }
        if (this.barrierShiftTriggered) {
          const targetBarrierX = this.barrierBaseX - 96 * this.worldScale;
          this.barrierCurrentX = import_phaser.default.Math.Linear(this.barrierCurrentX, targetBarrierX, Math.min(1, dt * 8));
          this.barrierSprite.setPosition(this.barrierCurrentX, this.trackY);
          if (Math.floor(this.recBlinkTimer * 12) % 2 === 0) {
            this.barrierSprite.setTint(16769154);
          } else {
            this.barrierSprite.clearTint();
          }
        }
        const contactOffset = 128 * this.worldScale;
        const contactX = this.barrierCurrentX - contactOffset;
        if (this.overrideWindowOpen && this.podX >= contactX - 24 * this.worldScale) {
          this.overrideWindowOpen = false;
          this.callbacks?.onBarrierShift(true, false, this.overrideSuccess);
        }
        this.podContainer.setPosition(
          this.podX,
          this.trackY + Math.sin(this.runElapsed * 55) * 1.1 * this.worldScale
        );
        this.drawSpeedLines(speedMs);
        if (this.podX >= contactX) {
          this.podX = contactX;
          this.impactContactX = contactX;
          this.barrierSprite.clearTint();
          this.speedLinesGraphics.clear();
          this.enterImpactPhase();
        }
        return;
      }
      if (this.phase === "impact") {
        this.updateImpactPhase(dt);
        this.updateDebris(dt);
        this.updateCameraAndOverlays(dt);
        return;
      }
      if (this.phase === "result") {
        this.updateDebris(dt);
        this.updateCameraAndOverlays(dt);
      }
    }
    enterImpactPhase() {
      const sc = this.getActiveScenario();
      this.currentSummary = computeImpactSimulation({
        loadout: this.loadout,
        speedMs: this.getActiveSpeedMs(),
        baseMassKg: this.getActiveBaseMassKg(),
        fractureLimitN: this.getActiveFractureLimitN(),
        barrierShifted: this.barrierShiftTriggered,
        shiftType: sc.shiftType,
        overrideSuccess: this.overrideSuccess
      });
      this.impactPlayDuration = import_phaser.default.Math.Clamp(
        1.15 + this.currentSummary.durationMs / 100 * 0.75,
        1.2,
        2.35
      );
      this.impactElapsed = 0;
      this.impactCrackedSfxPlayed = false;
      this.impactAirbagSfxPlayed = false;
      this.impactCrumpleSfxPlayed = false;
      this.resultTriggered = false;
      this.cameraTargetZoom = 1.48;
      this.cameraFocusX = import_phaser.default.Math.Clamp(
        this.impactContactX + 45 * this.worldScale,
        this.viewW * 0.35,
        this.viewW * 0.74
      );
      this.cameraFocusY = this.trackY - 46 * this.worldScale;
      this.setPhase("impact");
    }
    updateImpactPhase(dt) {
      const summary = this.currentSummary;
      if (!summary) return;
      this.impactElapsed += dt;
      const u = import_phaser.default.Math.Clamp(this.impactElapsed / this.impactPlayDuration, 0, 1);
      const sampleIdx = Math.min(
        summary.samples.length - 1,
        Math.floor(u * (summary.samples.length - 1))
      );
      const sample = summary.samples[sampleIdx];
      if (!this.impactCrumpleSfxPlayed && u > 0.02) {
        this.impactCrumpleSfxPlayed = true;
        this.audio?.play("crumple", 0.85, this.loadout.barrier === "concrete" ? 1.25 : 0.9);
        this.spawnDebris(this.impactContactX + 68 * this.worldScale, this.trackY - 40 * this.worldScale, 16, false);
      }
      if (!this.impactAirbagSfxPlayed && this.loadout.airbag !== "none" && u > 0.08) {
        this.impactAirbagSfxPlayed = true;
        this.audio?.play("airbag_pop", 0.8);
      }
      const crush = sample.compressionRatio;
      const bumperCfg = BUMPERS[this.loadout.bumper];
      const barrierCfg = BARRIERS[this.loadout.barrier];
      const bumperSquash = Math.min(0.68, crush * (bumperCfg.strokeM > 0.1 ? 0.62 : 0.12));
      const barrierSquash = Math.min(0.58, crush * (barrierCfg.strokeM > 0.1 ? 0.52 : 0.04));
      this.bumperSprite.setScale(
        0.25 * this.worldScale * (1 - bumperSquash),
        0.25 * this.worldScale * (1 + bumperSquash * 0.18)
      );
      this.barrierSprite.setScale(
        0.66 * this.worldScale * (1 - barrierSquash),
        0.66 * this.worldScale * (1 + barrierSquash * 0.12)
      );
      const maxVisualTravel = (bumperCfg.strokeM + barrierCfg.strokeM) * 42 * this.worldScale;
      const currentTravel = crush * maxVisualTravel;
      const forceRatio = sample.forceN / Math.max(1, summary.fractureLimitN);
      this.shakeIntensity = Math.min(14, forceRatio * 5.5);
      const pitch = -Math.min(0.14, forceRatio * 0.065) * Math.sin(u * Math.PI);
      this.podContainer.setPosition(this.impactContactX + currentTravel, this.trackY);
      this.podContainer.setRotation(pitch);
      this.drawAirbag(u);
      if (forceRatio > 1 && !this.impactCrackedSfxPlayed) {
        this.impactCrackedSfxPlayed = true;
        this.eggSprite.setFrame(2);
        this.audio?.play("crack", 0.95);
        this.redFlashAlpha = 0.42;
        this.shakeIntensity = 16;
        this.spawnDebris(this.podContainer.x + 6 * this.worldScale, this.trackY - 62 * this.worldScale, 24, true);
      } else if (forceRatio > 0.85 && !this.impactCrackedSfxPlayed) {
        this.eggSprite.setFrame(1);
      }
      let livePeak = 0;
      for (let i = 0; i <= sampleIdx; i++) {
        if (summary.samples[i].forceN > livePeak) livePeak = summary.samples[i].forceN;
      }
      this.callbacks?.onTelemetryUpdate(
        summary.samples,
        this.previousSamples,
        sampleIdx + 1,
        sample.speedMs,
        sample.tMs,
        livePeak,
        summary.impulseNs,
        summary.fractureLimitN,
        null
      );
      if (u >= 1 && !this.resultTriggered) {
        this.resultTriggered = true;
        this.eggSprite.setFrame(summary.eggState);
        if (summary.passed) {
          this.audio?.play("pass_chime", 0.85);
          this.passedCount++;
          const margin = Math.max(0, Math.round(summary.fractureLimitN - summary.peakForceN));
          this.score += 100 + Math.round(margin * 0.2);
        } else if (!this.impactCrackedSfxPlayed) {
          this.impactCrackedSfxPlayed = true;
          this.audio?.play("crack", 0.95);
        }
        this.callbacks?.onTelemetryUpdate(
          summary.samples,
          this.previousSamples,
          summary.samples.length,
          0,
          summary.durationMs,
          summary.peakForceN,
          summary.impulseNs,
          summary.fractureLimitN,
          summary.passed
        );
        this.setPhase("result");
        this.callbacks?.onResult(summary);
      }
    }
    drawAirbag(u) {
      const g = this.airbagGraphics;
      g.clear();
      if (this.loadout.airbag === "none") return;
      const inflate = import_phaser.default.Math.Clamp((u - 0.04) / 0.14, 0, 1);
      if (inflate <= 0) return;
      const isDual = this.loadout.airbag === "dual";
      const r = (isDual ? 27 : 21) * this.worldScale * inflate;
      const cx = 22 * this.worldScale;
      const cy = -58 * this.worldScale;
      g.fillStyle(isDual ? 16707722 : 16317180, 0.78);
      g.fillCircle(cx, cy, r);
      g.lineStyle(2, 988970, 0.65);
      g.strokeCircle(cx, cy, r);
      if (isDual) {
        g.fillStyle(16777215, 0.6);
        g.fillCircle(cx - 5 * this.worldScale, cy - 4 * this.worldScale, r * 0.55);
      }
    }
    drawSpeedLines(speedMs) {
      const g = this.speedLinesGraphics;
      g.clear();
      const intensity = import_phaser.default.Math.Clamp((speedMs - 12) / 22, 0.3, 1);
      g.lineStyle(2, 16436245, 0.32 * intensity);
      for (let i = 0; i < 6; i++) {
        const ly = this.trackY - (18 + i * 16) * this.worldScale;
        const lx = this.podX - (90 + (i * 53 + this.runElapsed * 900) % 180) * this.worldScale;
        const len = (45 + i * 14) * this.worldScale * intensity;
        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(lx - len, ly);
        g.stroke();
      }
    }
    drawCameraRigIndicators() {
      const g = this.recLedGraphics;
      g.clear();
      const blinkOn = Math.floor(this.recBlinkTimer * 2.5) % 2 === 0 || this.phase === "impact";
      const camX = this.cameraRigSprite.x + 8 * this.worldScale;
      const camY = this.cameraRigSprite.y - 118 * this.worldScale;
      if (blinkOn) {
        g.fillStyle(15680580, 1);
        g.fillCircle(camX, camY, 4.5 * this.worldScale);
        g.fillStyle(15680580, 0.25);
        g.fillCircle(camX, camY, 10 * this.worldScale);
      }
      if (this.phase === "running" || this.phase === "impact") {
        const lensX = this.cameraRigSprite.x + 36 * this.worldScale;
        const lensY = this.cameraRigSprite.y - 102 * this.worldScale;
        g.lineStyle(1.2, 15680580, 0.28);
        g.beginPath();
        g.moveTo(lensX, lensY);
        g.lineTo(this.podContainer.x, this.trackY - 52 * this.worldScale);
        g.stroke();
      }
    }
    spawnDebris(x, y, count, isEgg) {
      const palette = isEgg ? [16777215, 16707722, 16436245, 14870768] : this.loadout.barrier === "deep_foam" ? [16347926, 16436245, 3359061, 16638023] : [16436245, 9741240, 3359061, 16707722];
      for (let i = 0; i < count; i++) {
        const angle = import_phaser.default.Math.FloatBetween(-Math.PI * 0.95, -Math.PI * 0.08);
        const spd = import_phaser.default.Math.FloatBetween(80, 290) * this.worldScale;
        this.debris.push({
          x,
          y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd - 40 * this.worldScale,
          size: import_phaser.default.Math.FloatBetween(3.5, isEgg ? 7.5 : 6.5) * this.worldScale,
          color: palette[i % palette.length],
          alpha: 1,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.75, 1.55),
          rot: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          vrot: import_phaser.default.Math.FloatBetween(-6, 6)
        });
      }
    }
    updateDebris(dt) {
      const g = this.fxGraphics;
      g.clear();
      const gravity = 420 * this.worldScale;
      const timeScale = this.phase === "impact" ? 0.45 : 1;
      for (let i = this.debris.length - 1; i >= 0; i--) {
        const p = this.debris[i];
        p.life += dt * timeScale;
        if (p.life >= p.maxLife) {
          this.debris.splice(i, 1);
          continue;
        }
        p.vy += gravity * dt * timeScale;
        p.x += p.vx * dt * timeScale;
        p.y += p.vy * dt * timeScale;
        if (p.y > this.trackY - 2) {
          p.y = this.trackY - 2;
          p.vy *= -0.35;
          p.vx *= 0.7;
        }
        p.alpha = 1 - p.life / p.maxLife;
        g.fillStyle(p.color, p.alpha);
        g.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size * 0.85);
      }
    }
    updateCameraAndOverlays(dt) {
      const targetZoom = this.phase === "impact" ? this.cameraTargetZoom : 1.18;
      this.cameraZoom = import_phaser.default.Math.Linear(this.cameraZoom, targetZoom, Math.min(1, dt * 4.5));
      this.shakeIntensity = Math.max(0, this.shakeIntensity - dt * 18);
      const sx = (Math.random() - 0.5) * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * this.shakeIntensity;
      this.cameras.main.setZoom(this.cameraZoom);
      this.cameras.main.centerOn(this.cameraFocusX + sx, this.cameraFocusY + sy);
      this.redFlashAlpha = Math.max(0, this.redFlashAlpha - dt * 1.4);
      this.whiteFlashAlpha = Math.max(0, this.whiteFlashAlpha - dt * 2.2);
      const og = this.overlayGraphics;
      og.clear();
      if (this.redFlashAlpha > 0.01) {
        og.fillStyle(15680580, this.redFlashAlpha);
        og.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (this.whiteFlashAlpha > 0.01) {
        og.fillStyle(16777215, this.whiteFlashAlpha);
        og.fillRect(0, 0, this.viewW, this.viewH);
      }
      if (this.phase === "impact") {
        const m = 22;
        const bLen = 28;
        og.lineStyle(2.5, 16436245, 0.85);
        og.beginPath();
        og.moveTo(m, m + bLen);
        og.lineTo(m, m);
        og.lineTo(m + bLen, m);
        og.moveTo(this.viewW - m - bLen, m);
        og.lineTo(this.viewW - m, m);
        og.lineTo(this.viewW - m, m + bLen);
        og.moveTo(m, this.viewH - m - bLen);
        og.lineTo(m, this.viewH - m);
        og.lineTo(m + bLen, this.viewH - m);
        og.moveTo(this.viewW - m - bLen, this.viewH - m);
        og.lineTo(this.viewW - m, this.viewH - m);
        og.lineTo(this.viewW - m, this.viewH - m - bLen);
        og.stroke();
      }
    }
  };

  // src/ui/ForceGraph.ts
  var ForceGraph = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable for ForceGraph");
      this.ctx = ctx;
    }
    render(state) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const cssW = Math.max(220, Math.round(rect.width || 300));
      const cssH = Math.max(110, Math.round(rect.height || 150));
      if (this.canvas.width !== Math.round(cssW * dpr) || this.canvas.height !== Math.round(cssH * dpr)) {
        this.canvas.width = Math.round(cssW * dpr);
        this.canvas.height = Math.round(cssH * dpr);
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#0f1419";
      ctx.fillRect(0, 0, cssW, cssH);
      const padL = 44;
      const padR = 24;
      const padT = 18;
      const padB = 24;
      const plotW = cssW - padL - padR;
      const plotH = cssH - padT - padB;
      const maxSampleForce = Math.max(
        state.fractureLimitN * 1.35,
        state.peakForceN * 1.12,
        ...state.previousSamples ? state.previousSamples.map((s) => s.forceN * 1.05) : [0]
      );
      const yMax = Math.ceil(maxSampleForce / 500) * 500;
      const lastT = state.samples.length > 0 ? state.samples[state.samples.length - 1].tMs : 100;
      const prevLastT = state.previousSamples && state.previousSamples.length > 0 ? state.previousSamples[state.previousSamples.length - 1].tMs : 0;
      const xMax = Math.max(100, Math.ceil(Math.max(lastT, prevLastT) / 20) * 20);
      const toX = (tMs) => padL + tMs / xMax * plotW;
      const toY = (fN) => padT + plotH - Math.min(fN, yMax) / yMax * plotH;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
      ctx.lineWidth = 1;
      const ySteps = 4;
      for (let i = 0; i <= ySteps; i++) {
        const y = padT + plotH * i / ySteps;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(padL + plotW, y);
        ctx.stroke();
        const val = Math.round(yMax * (1 - i / ySteps));
        ctx.fillStyle = "#94a3b8";
        ctx.font = '10px "Space Mono", monospace';
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(val >= 1e3 ? `${(val / 1e3).toFixed(1)}k` : `${val}`, padL - 6, y);
      }
      const xSteps = 4;
      for (let i = 0; i <= xSteps; i++) {
        const x = padL + plotW * i / xSteps;
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, padT + plotH);
        ctx.stroke();
        const tVal = Math.round(xMax * i / xSteps);
        ctx.fillStyle = "#94a3b8";
        ctx.font = '10px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(`${tVal}ms`, x, padT + plotH + 6);
      }
      if (state.previousSamples && state.previousSamples.length > 1) {
        ctx.save();
        ctx.strokeStyle = "rgba(148, 163, 184, 0.36)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        state.previousSamples.forEach((s, idx) => {
          const px = toX(s.tMs);
          const py = toY(s.forceN);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
        ctx.restore();
      }
      const limitY = toY(state.fractureLimitN);
      ctx.save();
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(padL, limitY);
      ctx.lineTo(padL + plotW, limitY);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#ef4444";
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.fillText(`FRACTURE LIMIT ${state.fractureLimitN} N`, padL + plotW - 2, Math.max(padT + 10, limitY - 3));
      const count = Math.min(state.samples.length, Math.max(0, state.progressIndex));
      if (count > 1) {
        const exceeded = state.samples.slice(0, count).some((s) => s.forceN > state.fractureLimitN);
        const strokeColor = exceeded ? "#f97316" : "#facc15";
        const fillTop = exceeded ? "rgba(239, 68, 68, 0.34)" : "rgba(250, 204, 21, 0.30)";
        const fillBot = exceeded ? "rgba(239, 68, 68, 0.05)" : "rgba(250, 204, 21, 0.04)";
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, fillTop);
        grad.addColorStop(1, fillBot);
        ctx.beginPath();
        ctx.moveTo(toX(state.samples[0].tMs), padT + plotH);
        for (let i = 0; i < count; i++) {
          ctx.lineTo(toX(state.samples[i].tMs), toY(state.samples[i].forceN));
        }
        ctx.lineTo(toX(state.samples[count - 1].tMs), padT + plotH);
        ctx.closePath();
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const px = toX(state.samples[i].tMs);
          const py = toY(state.samples[i].forceN);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.4;
        ctx.lineJoin = "round";
        ctx.stroke();
        let peakIdx = 0;
        for (let i = 1; i < count; i++) {
          if (state.samples[i].forceN > state.samples[peakIdx].forceN) peakIdx = i;
        }
        const peakS = state.samples[peakIdx];
        const peakX = toX(peakS.tMs);
        const peakY = toY(peakS.forceN);
        ctx.fillStyle = peakS.forceN > state.fractureLimitN ? "#ef4444" : "#22c55e";
        ctx.beginPath();
        ctx.arc(peakX, peakY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#0f1419";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (count > 20) {
          const midS = state.samples[Math.floor(count * 0.45)];
          const labelX = Math.min(padL + plotW - 54, Math.max(padL + 46, toX(midS.tMs)));
          const labelY = padT + plotH - 12;
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.font = 'bold 10px "Space Mono", monospace';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(`J = ${Math.round(state.impulseNs)} N\xB7s`, labelX, labelY);
        }
      } else {
        ctx.fillStyle = "rgba(148, 163, 184, 0.65)";
        ctx.font = '11px "Space Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("AWAITING IMPACT TELEMETRY...", padL + plotW / 2, padT + plotH / 2);
      }
      ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padL, padT);
      ctx.lineTo(padL, padT + plotH);
      ctx.lineTo(padL + plotW, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = 'bold 10px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("FORCE (N)", padL + 4, 3);
      ctx.restore();
    }
  };

  // src/ui/LabUI.ts
  var LabUI = class {
    scene;
    audio;
    saveData;
    onSave;
    graph;
    // Root DOM nodes
    titleOverlay;
    startBtn;
    hudTop;
    scenarioTabsEl;
    budgetReadoutEl;
    impulseTargetEl;
    muteBtn;
    designDrawer;
    bumperGroupEl;
    airbagGroupEl;
    barrierGroupEl;
    sandboxControlsEl;
    scenarioDescEl;
    launchBtn;
    countdownEl;
    shiftBannerEl;
    overrideBtn;
    telemetryPanel;
    statSpeedEl;
    statDtEl;
    statPeakEl;
    statImpulseEl;
    slomoBadgeEl;
    resultCard;
    resultVerdictEl;
    resultInsightEl;
    resultMetricsEl;
    retryBtn;
    nextBtn;
    isTouch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    ready = false;
    constructor(scene, audio, saveData, onSave) {
      this.scene = scene;
      this.audio = audio;
      this.saveData = saveData;
      this.onSave = onSave;
      this.titleOverlay = this.req("title-overlay");
      this.startBtn = this.req("btn-start");
      this.hudTop = this.req("hud-top");
      this.scenarioTabsEl = this.req("scenario-tabs");
      this.budgetReadoutEl = this.req("hud-budget");
      this.impulseTargetEl = this.req("hud-impulse");
      this.muteBtn = this.req("btn-mute");
      this.designDrawer = this.req("design-drawer");
      this.bumperGroupEl = this.req("group-bumper");
      this.airbagGroupEl = this.req("group-airbag");
      this.barrierGroupEl = this.req("group-barrier");
      this.sandboxControlsEl = this.req("sandbox-controls");
      this.scenarioDescEl = this.req("scenario-desc");
      this.launchBtn = this.req("btn-launch");
      this.countdownEl = this.req("countdown-badge");
      this.shiftBannerEl = this.req("shift-banner");
      this.overrideBtn = this.req("btn-override");
      this.telemetryPanel = this.req("telemetry-panel");
      this.statSpeedEl = this.req("stat-speed");
      this.statDtEl = this.req("stat-dt");
      this.statPeakEl = this.req("stat-peak");
      this.statImpulseEl = this.req("stat-impulse");
      this.slomoBadgeEl = this.req("slomo-badge");
      this.resultCard = this.req("result-card");
      this.resultVerdictEl = this.req("result-verdict");
      this.resultInsightEl = this.req("result-insight");
      this.resultMetricsEl = this.req("result-metrics");
      this.retryBtn = this.req("btn-retry");
      this.nextBtn = this.req("btn-next");
      const graphCanvas = this.req("force-graph-canvas");
      this.graph = new ForceGraph(graphCanvas);
      this.buildStaticControls();
      this.bindEvents();
      this.syncMuteButton();
      this.syncAll();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required UI element #${id}`);
      return el;
    }
    setSceneReady() {
      this.ready = true;
      this.startBtn.disabled = false;
      this.startBtn.textContent = "ENTER CRASH LAB";
    }
    updateSaveData(data) {
      this.saveData = data;
      this.audio.setMuted(data.muted);
      this.syncMuteButton();
      this.renderScenarioTabs();
    }
    buildStaticControls() {
      this.renderScenarioTabs();
      this.bumperGroupEl.innerHTML = "";
      for (const b of BUMPER_LIST) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "comp-btn";
        btn.dataset.id = b.id;
        btn.innerHTML = `<span class="comp-name">${b.shortName}</span><span class="comp-meta">${b.tag} \xB7 ${b.cost === 0 ? "FREE" : "$" + b.cost}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click", 0.5);
          this.scene.setLoadout({ bumper: b.id });
          this.syncAll();
        });
        this.bumperGroupEl.appendChild(btn);
      }
      this.airbagGroupEl.innerHTML = "";
      for (const a of AIRBAG_LIST) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "comp-btn";
        btn.dataset.id = a.id;
        btn.innerHTML = `<span class="comp-name">${a.shortName}</span><span class="comp-meta">${a.tag} \xB7 ${a.cost === 0 ? "FREE" : "$" + a.cost}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click", 0.5);
          this.scene.setLoadout({ airbag: a.id });
          this.syncAll();
        });
        this.airbagGroupEl.appendChild(btn);
      }
      this.barrierGroupEl.innerHTML = "";
      for (const bar of BARRIER_LIST) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "comp-btn";
        btn.dataset.id = bar.id;
        btn.innerHTML = `<span class="comp-name">${bar.shortName}</span><span class="comp-meta">${bar.tag} \xB7 ${bar.cost === 0 ? "FREE" : "$" + bar.cost}</span>`;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click", 0.5);
          this.scene.setLoadout({ barrier: bar.id });
          this.syncAll();
        });
        this.barrierGroupEl.appendChild(btn);
      }
      const speedSlider = this.req("sb-speed");
      const massSlider = this.req("sb-mass");
      const limitSlider = this.req("sb-limit");
      const shiftCheck = this.req("sb-shift");
      const updateSandbox = () => {
        this.scene.setSandboxParams({
          speedMs: Number(speedSlider.value),
          baseMassKg: Number(massSlider.value),
          fractureLimitN: Number(limitSlider.value),
          barrierShift: shiftCheck.checked
        });
        this.req("sb-speed-val").textContent = `${speedSlider.value} m/s`;
        this.req("sb-mass-val").textContent = `${massSlider.value} kg`;
        this.req("sb-limit-val").textContent = `${limitSlider.value} N`;
        this.syncHeaderReadouts();
      };
      speedSlider.addEventListener("input", updateSandbox);
      massSlider.addEventListener("input", updateSandbox);
      limitSlider.addEventListener("input", updateSandbox);
      shiftCheck.addEventListener("change", updateSandbox);
    }
    renderScenarioTabs() {
      this.scenarioTabsEl.innerHTML = "";
      for (const sc of SCENARIOS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tab-btn";
        if (sc.index === this.scene.scenarioIndex) btn.classList.add("active");
        const done = this.saveData.completedLevels.includes(sc.id);
        btn.textContent = done ? `\u2713 ${sc.shortName}` : sc.shortName;
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("ui_click", 0.55);
          this.scene.selectScenario(sc.index);
          this.syncAll();
        });
        this.scenarioTabsEl.appendChild(btn);
      }
    }
    bindEvents() {
      const startAction = () => {
        if (!this.ready || this.scene.phase !== "title") return;
        this.scene.enterLab();
      };
      this.startBtn.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) startAction();
      });
      this.launchBtn.addEventListener("click", () => {
        if (this.isOverBudget()) return;
        this.audio.unlock();
        this.scene.launchTest();
      });
      this.overrideBtn.addEventListener("click", () => {
        this.scene.triggerOverride();
      });
      this.retryBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.55);
        this.scene.resetPodToStart();
        this.scene.enterLab();
      });
      this.nextBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("ui_click", 0.6);
        const nextIdx = (this.scene.scenarioIndex + 1) % SCENARIOS.length;
        this.scene.selectScenario(nextIdx);
        this.syncAll();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        this.onSave(this.saveData);
        this.syncMuteButton();
      });
      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" || e.code === "Enter") {
          if (this.scene.phase === "title" && this.ready) {
            e.preventDefault();
            this.scene.enterLab();
          } else if (this.scene.phase === "running") {
            e.preventDefault();
            this.scene.triggerOverride();
          } else if (this.scene.phase === "design" && e.code === "Enter" && !this.isOverBudget()) {
            e.preventDefault();
            this.scene.launchTest();
          }
        } else if (e.code === "KeyR" && this.scene.phase === "result") {
          this.scene.resetPodToStart();
          this.scene.enterLab();
        } else if (e.code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          this.onSave(this.saveData);
          this.syncMuteButton();
        }
      });
      this.overrideBtn.textContent = this.isTouch ? "TAP: AIRBAG OVERRIDE!" : "AIRBAG OVERRIDE [SPACE]";
    }
    isOverBudget() {
      const sc = this.scene.getActiveScenario();
      if (sc.isSandbox) return false;
      return getLoadoutCost(this.scene.loadout) > sc.budget;
    }
    syncMuteButton() {
      this.muteBtn.textContent = this.audio.isMuted() ? "AUDIO: OFF" : "AUDIO: ON";
      this.muteBtn.classList.toggle("muted", this.audio.isMuted());
    }
    syncAll() {
      this.renderScenarioTabs();
      const markActive = (container, activeId) => {
        container.querySelectorAll(".comp-btn").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.id === activeId);
        });
      };
      markActive(this.bumperGroupEl, this.scene.loadout.bumper);
      markActive(this.airbagGroupEl, this.scene.loadout.airbag);
      markActive(this.barrierGroupEl, this.scene.loadout.barrier);
      const sc = this.scene.getActiveScenario();
      this.sandboxControlsEl.classList.toggle("hidden", !sc.isSandbox);
      this.scenarioDescEl.textContent = sc.description;
      this.syncHeaderReadouts();
    }
    syncHeaderReadouts() {
      const sc = this.scene.getActiveScenario();
      const cost = getLoadoutCost(this.scene.loadout);
      const over = this.isOverBudget();
      const totalMass = getLoadoutTotalMass(this.scene.getActiveBaseMassKg(), this.scene.loadout);
      const speed = this.scene.getActiveSpeedMs();
      const impulse = Math.round(totalMass * speed);
      const limit = this.scene.getActiveFractureLimitN();
      if (sc.isSandbox) {
        this.budgetReadoutEl.textContent = `BUDGET: UNLIMITED`;
        this.budgetReadoutEl.classList.remove("over");
      } else {
        this.budgetReadoutEl.textContent = `BUDGET: $${cost} / $${sc.budget}`;
        this.budgetReadoutEl.classList.toggle("over", over);
      }
      this.impulseTargetEl.textContent = `v\u2080 ${speed} m/s \xB7 m ${totalMass} kg \xB7 \u0394p ${impulse} N\xB7s \xB7 LIMIT ${limit} N`;
      this.launchBtn.disabled = over;
      this.launchBtn.textContent = over ? "OVER BUDGET" : "LAUNCH TEST";
    }
    handlePhaseChange(phase) {
      this.titleOverlay.classList.toggle("hidden", phase !== "title");
      this.hudTop.classList.toggle("hidden", phase === "title");
      this.designDrawer.classList.toggle("hidden", phase !== "design");
      this.countdownEl.classList.toggle("hidden", phase !== "countdown");
      this.telemetryPanel.classList.toggle(
        "hidden",
        phase === "title" || phase === "design"
      );
      this.resultCard.classList.toggle("hidden", phase !== "result");
      this.slomoBadgeEl.classList.toggle("hidden", phase !== "impact");
      if (phase !== "running") {
        this.shiftBannerEl.classList.add("hidden");
        this.overrideBtn.classList.add("hidden");
      }
      if (phase === "design") {
        this.syncAll();
      }
    }
    handleCountdownTick(label) {
      this.countdownEl.textContent = label;
    }
    handleBarrierShift(active, windowOpen, overrideSuccess) {
      if (!active) {
        this.shiftBannerEl.classList.add("hidden");
        this.overrideBtn.classList.add("hidden");
        return;
      }
      this.shiftBannerEl.classList.remove("hidden");
      if (overrideSuccess) {
        this.shiftBannerEl.textContent = "\u2713 OVERRIDE DEPLOYED \u2014 RETRO-DAMPERS ACTIVE!";
        this.shiftBannerEl.classList.add("success");
        this.overrideBtn.classList.add("hidden");
      } else {
        this.shiftBannerEl.textContent = "\u26A0 BARRIER SHIFT! OBSTACLE ADVANCING!";
        this.shiftBannerEl.classList.remove("success");
        this.overrideBtn.classList.toggle("hidden", !windowOpen);
      }
    }
    handleTelemetryUpdate(samples, previousSamples, progressIndex, liveSpeedMs, liveDurationMs, livePeakForceN, impulseNs, fractureLimitN, passed) {
      this.statSpeedEl.textContent = `${liveSpeedMs.toFixed(1)} m/s`;
      this.statDtEl.textContent = `${liveDurationMs.toFixed(0)} ms`;
      this.statPeakEl.textContent = `${Math.round(livePeakForceN).toLocaleString()} N`;
      this.statPeakEl.classList.toggle("danger", livePeakForceN > fractureLimitN);
      this.statPeakEl.classList.toggle("safe", livePeakForceN > 0 && livePeakForceN <= fractureLimitN);
      this.statImpulseEl.textContent = `${Math.round(impulseNs)} N\xB7s`;
      this.graph.render({
        samples,
        previousSamples,
        progressIndex,
        fractureLimitN,
        impulseNs,
        peakForceN: livePeakForceN,
        passed
      });
    }
    handleResult(summary) {
      const sc = this.scene.getActiveScenario();
      this.resultCard.classList.toggle("pass", summary.passed);
      this.resultCard.classList.toggle("fail", !summary.passed);
      this.resultVerdictEl.textContent = summary.passed ? "PASS \u2014 EGG INTACT!" : "FAIL \u2014 SHELL FRACTURED!";
      this.resultInsightEl.textContent = summary.insight;
      this.resultMetricsEl.textContent = `Peak: ${Math.round(summary.peakForceN).toLocaleString()} / ${summary.fractureLimitN.toLocaleString()} N  \xB7  \u0394t: ${summary.durationMs.toFixed(0)} ms  \xB7  J = \u0394p: ${Math.round(summary.impulseNs)} N\xB7s`;
      const hasNext = sc.index < SCENARIOS.length - 1;
      this.nextBtn.classList.toggle("hidden", !summary.passed || !hasNext);
      if (summary.passed && !sc.isSandbox) {
        if (!this.saveData.completedLevels.includes(sc.id)) {
          this.saveData.completedLevels.push(sc.id);
        }
        const margin = Math.round(summary.fractureLimitN - summary.peakForceN);
        this.saveData.bestMargins[sc.id] = Math.max(this.saveData.bestMargins[sc.id] ?? 0, margin);
        this.onSave(this.saveData);
        this.renderScenarioTabs();
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const audio = new AudioManager();
    const scene = new LabScene();
    scene.audio = audio;
    const ui = new LabUI(scene, audio, { ...DEFAULT_SAVE }, (updated) => {
      persistSaveData(updated);
    });
    loadSaveData().then((loaded) => {
      ui.updateSaveData(loaded);
    });
    scene.callbacks = {
      onPhaseChange: (phase) => ui.handlePhaseChange(phase),
      onCountdownTick: (label) => ui.handleCountdownTick(label),
      onBarrierShift: (active, windowOpen, overrideSuccess) => ui.handleBarrierShift(active, windowOpen, overrideSuccess),
      onTelemetryUpdate: (samples, previousSamples, progressIndex, liveSpeedMs, liveDurationMs, livePeakForceN, impulseNs, fractureLimitN, passed) => ui.handleTelemetryUpdate(
        samples,
        previousSamples,
        progressIndex,
        liveSpeedMs,
        liveDurationMs,
        livePeakForceN,
        impulseNs,
        fractureLimitN,
        passed
      ),
      onResult: (summary) => ui.handleResult(summary),
      onSceneReady: () => ui.setSceneReady()
    };
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#11161c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    let prevBtnA = false;
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const btnA = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
        if (btnA && !prevBtnA) {
          if (scene.phase === "title") scene.enterLab();
          else if (scene.phase === "running") scene.triggerOverride();
          else if (scene.phase === "design") scene.launchTest();
          else if (scene.phase === "result") {
            scene.resetPodToStart();
            scene.enterLab();
          }
        }
        prevBtnA = btnA;
      }
      requestAnimationFrame(pollGamepad);
    };
    requestAnimationFrame(pollGamepad);
    const gameHandle = {
      get state() {
        const screen = scene.phase === "title" ? "title" : scene.phase === "result" && scene.currentSummary && !scene.currentSummary.passed ? "gameover" : "playing";
        return {
          screen,
          phase: scene.phase,
          score: scene.score,
          lives: scene.currentSummary && !scene.currentSummary.passed ? 0 : 1,
          levelIndex: scene.scenarioIndex,
          passed: scene.currentSummary ? scene.currentSummary.passed : null,
          peakForceN: scene.currentSummary ? Math.round(scene.currentSummary.peakForceN) : 0,
          durationMs: scene.currentSummary ? Math.round(scene.currentSummary.durationMs) : 0,
          impulseNs: scene.currentSummary ? Math.round(scene.currentSummary.impulseNs) : 0,
          player: {
            x: Math.round(scene.cameras?.main?.scrollX ?? 0),
            y: 0,
            vx: scene.phase === "running" ? scene.getActiveSpeedMs() : 0
          }
        };
      },
      sim(seconds) {
        scene.stepDeterministic(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.enterLab();
      },
      launchTest() {
        scene.launchTest();
      },
      selectLoadout(loadout) {
        scene.setLoadout(loadout);
        ui.syncAll();
      },
      selectScenario(index) {
        scene.selectScenario(index);
        ui.syncAll();
      },
      triggerOverride() {
        return scene.triggerOverride();
      }
    };
    window.game = gameHandle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVpBcGlWUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9MYWJTY2VuZS50cyIsICIuLi9zcmMvY29uZmlnLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy91aS9Gb3JjZUdyYXBoLnRzIiwgIi4uL3NyYy91aS9MYWJVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTGFiU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSwgTG9hZG91dFN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBMYWJVSSB9IGZyb20gJy4vdWkvTGFiVUknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHRvIGxvYWQgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMvVUlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgTGFiU2NlbmUoKTtcbiAgc2NlbmUuYXVkaW8gPSBhdWRpbztcblxuICBjb25zdCB1aSA9IG5ldyBMYWJVSShzY2VuZSwgYXVkaW8sIHsgLi4uREVGQVVMVF9TQVZFIH0sICh1cGRhdGVkKSA9PiB7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHVwZGF0ZWQpO1xuICB9KTtcblxuICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICB1aS51cGRhdGVTYXZlRGF0YShsb2FkZWQpO1xuICB9KTtcblxuICBzY2VuZS5jYWxsYmFja3MgPSB7XG4gICAgb25QaGFzZUNoYW5nZTogKHBoYXNlKSA9PiB1aS5oYW5kbGVQaGFzZUNoYW5nZShwaGFzZSksXG4gICAgb25Db3VudGRvd25UaWNrOiAobGFiZWwpID0+IHVpLmhhbmRsZUNvdW50ZG93blRpY2sobGFiZWwpLFxuICAgIG9uQmFycmllclNoaWZ0OiAoYWN0aXZlLCB3aW5kb3dPcGVuLCBvdmVycmlkZVN1Y2Nlc3MpID0+XG4gICAgICB1aS5oYW5kbGVCYXJyaWVyU2hpZnQoYWN0aXZlLCB3aW5kb3dPcGVuLCBvdmVycmlkZVN1Y2Nlc3MpLFxuICAgIG9uVGVsZW1ldHJ5VXBkYXRlOiAoXG4gICAgICBzYW1wbGVzLFxuICAgICAgcHJldmlvdXNTYW1wbGVzLFxuICAgICAgcHJvZ3Jlc3NJbmRleCxcbiAgICAgIGxpdmVTcGVlZE1zLFxuICAgICAgbGl2ZUR1cmF0aW9uTXMsXG4gICAgICBsaXZlUGVha0ZvcmNlTixcbiAgICAgIGltcHVsc2VOcyxcbiAgICAgIGZyYWN0dXJlTGltaXROLFxuICAgICAgcGFzc2VkXG4gICAgKSA9PlxuICAgICAgdWkuaGFuZGxlVGVsZW1ldHJ5VXBkYXRlKFxuICAgICAgICBzYW1wbGVzLFxuICAgICAgICBwcmV2aW91c1NhbXBsZXMsXG4gICAgICAgIHByb2dyZXNzSW5kZXgsXG4gICAgICAgIGxpdmVTcGVlZE1zLFxuICAgICAgICBsaXZlRHVyYXRpb25NcyxcbiAgICAgICAgbGl2ZVBlYWtGb3JjZU4sXG4gICAgICAgIGltcHVsc2VOcyxcbiAgICAgICAgZnJhY3R1cmVMaW1pdE4sXG4gICAgICAgIHBhc3NlZFxuICAgICAgKSxcbiAgICBvblJlc3VsdDogKHN1bW1hcnkpID0+IHVpLmhhbmRsZVJlc3VsdChzdW1tYXJ5KSxcbiAgICBvblNjZW5lUmVhZHk6ICgpID0+IHVpLnNldFNjZW5lUmVhZHkoKSxcbiAgfTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxMTE2MWMnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgZ3VhcmRcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZShQaGFzZXIuQ29yZS5FdmVudHMuUkVBRFksICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuc3R5bGUudG91Y2hBY3Rpb24gPSAnbm9uZSc7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nIChBL1N0YXJ0IHRvIGxhdW5jaCBvciB0cmlnZ2VyIG92ZXJyaWRlKVxuICBsZXQgcHJldkJ0bkEgPSBmYWxzZTtcbiAgY29uc3QgcG9sbEdhbWVwYWQgPSAoKSA9PiB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCk7XG4gICAgICBpZiAoYnRuQSAmJiAhcHJldkJ0bkEpIHtcbiAgICAgICAgaWYgKHNjZW5lLnBoYXNlID09PSAndGl0bGUnKSBzY2VuZS5lbnRlckxhYigpO1xuICAgICAgICBlbHNlIGlmIChzY2VuZS5waGFzZSA9PT0gJ3J1bm5pbmcnKSBzY2VuZS50cmlnZ2VyT3ZlcnJpZGUoKTtcbiAgICAgICAgZWxzZSBpZiAoc2NlbmUucGhhc2UgPT09ICdkZXNpZ24nKSBzY2VuZS5sYXVuY2hUZXN0KCk7XG4gICAgICAgIGVsc2UgaWYgKHNjZW5lLnBoYXNlID09PSAncmVzdWx0Jykge1xuICAgICAgICAgIHNjZW5lLnJlc2V0UG9kVG9TdGFydCgpO1xuICAgICAgICAgIHNjZW5lLmVudGVyTGFiKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHByZXZCdG5BID0gYnRuQTtcbiAgICB9XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcbiAgfTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBkZWJ1ZyAmIHBsYXl0ZXN0IGhhbmRsZVxuICBjb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPVxuICAgICAgICBzY2VuZS5waGFzZSA9PT0gJ3RpdGxlJ1xuICAgICAgICAgID8gJ3RpdGxlJ1xuICAgICAgICAgIDogc2NlbmUucGhhc2UgPT09ICdyZXN1bHQnICYmIHNjZW5lLmN1cnJlbnRTdW1tYXJ5ICYmICFzY2VuZS5jdXJyZW50U3VtbWFyeS5wYXNzZWRcbiAgICAgICAgICA/ICdnYW1lb3ZlcidcbiAgICAgICAgICA6ICdwbGF5aW5nJztcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbixcbiAgICAgICAgcGhhc2U6IHNjZW5lLnBoYXNlLFxuICAgICAgICBzY29yZTogc2NlbmUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzY2VuZS5jdXJyZW50U3VtbWFyeSAmJiAhc2NlbmUuY3VycmVudFN1bW1hcnkucGFzc2VkID8gMCA6IDEsXG4gICAgICAgIGxldmVsSW5kZXg6IHNjZW5lLnNjZW5hcmlvSW5kZXgsXG4gICAgICAgIHBhc3NlZDogc2NlbmUuY3VycmVudFN1bW1hcnkgPyBzY2VuZS5jdXJyZW50U3VtbWFyeS5wYXNzZWQgOiBudWxsLFxuICAgICAgICBwZWFrRm9yY2VOOiBzY2VuZS5jdXJyZW50U3VtbWFyeSA/IE1hdGgucm91bmQoc2NlbmUuY3VycmVudFN1bW1hcnkucGVha0ZvcmNlTikgOiAwLFxuICAgICAgICBkdXJhdGlvbk1zOiBzY2VuZS5jdXJyZW50U3VtbWFyeSA/IE1hdGgucm91bmQoc2NlbmUuY3VycmVudFN1bW1hcnkuZHVyYXRpb25NcykgOiAwLFxuICAgICAgICBpbXB1bHNlTnM6IHNjZW5lLmN1cnJlbnRTdW1tYXJ5ID8gTWF0aC5yb3VuZChzY2VuZS5jdXJyZW50U3VtbWFyeS5pbXB1bHNlTnMpIDogMCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgeDogTWF0aC5yb3VuZChzY2VuZS5jYW1lcmFzPy5tYWluPy5zY3JvbGxYID8/IDApLFxuICAgICAgICAgIHk6IDAsXG4gICAgICAgICAgdng6IHNjZW5lLnBoYXNlID09PSAncnVubmluZycgPyBzY2VuZS5nZXRBY3RpdmVTcGVlZE1zKCkgOiAwLFxuICAgICAgICB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuZW50ZXJMYWIoKTtcbiAgICB9LFxuICAgIGxhdW5jaFRlc3QoKSB7XG4gICAgICBzY2VuZS5sYXVuY2hUZXN0KCk7XG4gICAgfSxcbiAgICBzZWxlY3RMb2Fkb3V0KGxvYWRvdXQ6IFBhcnRpYWw8TG9hZG91dFN0YXRlPikge1xuICAgICAgc2NlbmUuc2V0TG9hZG91dChsb2Fkb3V0KTtcbiAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHNlbGVjdFNjZW5hcmlvKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNlbGVjdFNjZW5hcmlvKGluZGV4KTtcbiAgICAgIHVpLnN5bmNBbGwoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJPdmVycmlkZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS50cmlnZ2VyT3ZlcnJpZGUoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gZ2FtZUhhbmRsZTtcbn1cblxuYm9vdCgpO1xuIiwgImV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICdiZWVwJ1xuICB8ICdsYXVuY2gnXG4gIHwgJ2tsYXhvbidcbiAgfCAnYWlyYmFnX3BvcCdcbiAgfCAnY3J1bXBsZSdcbiAgfCAnY3JhY2snXG4gIHwgJ3Bhc3NfY2hpbWUnO1xuXG5jb25zdCBTRlhfUEFUSFM6IFJlY29yZDxTZnhLZXksIHN0cmluZz4gPSB7XG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIGJlZXA6ICdhc3NldHMvYXVkaW8vYmVlcC53YXYnLFxuICBsYXVuY2g6ICdhc3NldHMvYXVkaW8vbGF1bmNoLndhdicsXG4gIGtsYXhvbjogJ2Fzc2V0cy9hdWRpby9rbGF4b24ud2F2JyxcbiAgYWlyYmFnX3BvcDogJ2Fzc2V0cy9hdWRpby9haXJiYWdfcG9wLndhdicsXG4gIGNydW1wbGU6ICdhc3NldHMvYXVkaW8vY3J1bXBsZS53YXYnLFxuICBjcmFjazogJ2Fzc2V0cy9hdWRpby9jcmFjay53YXYnLFxuICBwYXNzX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3Bhc3NfY2hpbWUud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLm11dGVkID0gbXV0ZWQ7XG4gICAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20ucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2xhYl9iZ20ubXAzJyk7XG4gICAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IDAuMjQ7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBmZXRjaChTRlhfUEFUSFNba2V5XSlcbiAgICAgICAgLnRoZW4oKHJlcykgPT4gKHJlcy5vayA/IHJlcy5hcnJheUJ1ZmZlcigpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChidWYpID0+IChidWYgPyBjdHguZGVjb2RlQXVkaW9EYXRhKGJ1ZikgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGRlY29kZWQpID0+IHtcbiAgICAgICAgICBpZiAoZGVjb2RlZCkgdGhpcy5idWZmZXJzLnNldChrZXksIGRlY29kZWQpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHZvbHVtZSA9IDAuNywgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgY29uc3QgYnVmZmVyID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmZmVyKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gcmF0ZTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnY3J1bXBsZV96b25lX2xhYl92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBjb21wbGV0ZWRMZXZlbHM6IFtdLFxuICBiZXN0TWFyZ2luczoge30sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBjb21wbGV0ZWRMZXZlbHM6IFtdLCBiZXN0TWFyZ2luczoge30gfTtcbiAgfVxuICBjb25zdCBwYXJzZWQgPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIHJldHVybiB7XG4gICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5pc0FycmF5KHBhcnNlZC5jb21wbGV0ZWRMZXZlbHMpID8gcGFyc2VkLmNvbXBsZXRlZExldmVscyA6IFtdLFxuICAgIGJlc3RNYXJnaW5zOlxuICAgICAgcGFyc2VkLmJlc3RNYXJnaW5zICYmIHR5cGVvZiBwYXJzZWQuYmVzdE1hcmdpbnMgPT09ICdvYmplY3QnID8gcGFyc2VkLmJlc3RNYXJnaW5zIDoge30sXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocGFyc2VkLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldDxTYXZlRGF0YT4oU1RPUkFHRV9LRVksIERFRkFVTFRfU0FWRSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKGxvYWRlZCk7XG4gICAgfVxuXG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByYXcgPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpID8/IG51bGw7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4gc2FuaXRpemVTYXZlKG51bGwpO1xuICAgIHJldHVybiBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShyYXcpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHNhbml0aXplU2F2ZShudWxsKTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkoY2xlYW4pO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZSkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNsZWFuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIGFscmVhZHkgc3RvcmVkIGluIG1lbW9yeUZhbGxiYWNrXG4gICAgICB9XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBOb24tZmF0YWwgc3RvcmFnZSBlcnJvclxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQUlSQkFHUywgQkFSUklFUlMsIEJVTVBFUlMsIFNDRU5BUklPUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBjb21wdXRlSW1wYWN0U2ltdWxhdGlvbiwgZ2V0TG9hZG91dFRvdGFsTWFzcyB9IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHtcbiAgR2FtZVBoYXNlLFxuICBJbXBhY3RTdW1tYXJ5LFxuICBMb2Fkb3V0U3RhdGUsXG4gIFNhbmRib3hQYXJhbXMsXG4gIFNjZW5hcmlvQ29uZmlnLFxuICBUZWxlbWV0cnlTYW1wbGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBMYWJTY2VuZUNhbGxiYWNrcyB7XG4gIG9uUGhhc2VDaGFuZ2U6IChwaGFzZTogR2FtZVBoYXNlKSA9PiB2b2lkO1xuICBvbkNvdW50ZG93blRpY2s6IChsYWJlbDogc3RyaW5nKSA9PiB2b2lkO1xuICBvbkJhcnJpZXJTaGlmdDogKGFjdGl2ZTogYm9vbGVhbiwgd2luZG93T3BlbjogYm9vbGVhbiwgb3ZlcnJpZGVTdWNjZXNzOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblRlbGVtZXRyeVVwZGF0ZTogKFxuICAgIHNhbXBsZXM6IFRlbGVtZXRyeVNhbXBsZVtdLFxuICAgIHByZXZpb3VzU2FtcGxlczogVGVsZW1ldHJ5U2FtcGxlW10gfCBudWxsLFxuICAgIHByb2dyZXNzSW5kZXg6IG51bWJlcixcbiAgICBsaXZlU3BlZWRNczogbnVtYmVyLFxuICAgIGxpdmVEdXJhdGlvbk1zOiBudW1iZXIsXG4gICAgbGl2ZVBlYWtGb3JjZU46IG51bWJlcixcbiAgICBpbXB1bHNlTnM6IG51bWJlcixcbiAgICBmcmFjdHVyZUxpbWl0TjogbnVtYmVyLFxuICAgIHBhc3NlZDogYm9vbGVhbiB8IG51bGxcbiAgKSA9PiB2b2lkO1xuICBvblJlc3VsdDogKHN1bW1hcnk6IEltcGFjdFN1bW1hcnkpID0+IHZvaWQ7XG4gIG9uU2NlbmVSZWFkeTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIERlYnJpc1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xuICB2cm90OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHVibGljIGNhbGxiYWNrcyE6IExhYlNjZW5lQ2FsbGJhY2tzO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHVibGljIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwdWJsaWMgc2NlbmFyaW9JbmRleCA9IDA7XG4gIHB1YmxpYyBsb2Fkb3V0OiBMb2Fkb3V0U3RhdGUgPSB7XG4gICAgYnVtcGVyOiAnc3RlZWwnLFxuICAgIGFpcmJhZzogJ25vbmUnLFxuICAgIGJhcnJpZXI6ICdjb25jcmV0ZScsXG4gIH07XG4gIHB1YmxpYyBzYW5kYm94OiBTYW5kYm94UGFyYW1zID0ge1xuICAgIHNwZWVkTXM6IDI0LFxuICAgIGJhc2VNYXNzS2c6IDIyLFxuICAgIGZyYWN0dXJlTGltaXROOiAyMDAwLFxuICAgIGJhcnJpZXJTaGlmdDogZmFsc2UsXG4gIH07XG5cbiAgLy8gU2ltdWxhdGlvbiBwbGF5YmFjayBzdGF0ZVxuICBwdWJsaWMgY3VycmVudFN1bW1hcnk6IEltcGFjdFN1bW1hcnkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHByZXZpb3VzU2FtcGxlczogVGVsZW1ldHJ5U2FtcGxlW10gfCBudWxsID0gbnVsbDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHBhc3NlZENvdW50ID0gMDtcblxuICBwcml2YXRlIGNvdW50ZG93blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0Q291bnRkb3duSW50ID0gNDtcbiAgcHJpdmF0ZSBydW5FbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBwb2RYID0gMDtcbiAgcHJpdmF0ZSBwb2RTdGFydFggPSAwO1xuICBwcml2YXRlIGltcGFjdENvbnRhY3RYID0gMDtcbiAgcHJpdmF0ZSBiYXJyaWVyQmFzZVggPSAwO1xuICBwcml2YXRlIGJhcnJpZXJDdXJyZW50WCA9IDA7XG4gIHByaXZhdGUgYmFycmllclNoaWZ0VHJpZ2dlcmVkID0gZmFsc2U7XG4gIHByaXZhdGUgb3ZlcnJpZGVXaW5kb3dPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgb3ZlcnJpZGVTdWNjZXNzID0gZmFsc2U7XG4gIHByaXZhdGUgb3ZlcnJpZGVBdHRlbXB0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbXBhY3RFbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBpbXBhY3RQbGF5RHVyYXRpb24gPSAxLjY1OyAvLyBTbG93LW1vdGlvbiBwbGF5YmFjayBzZWNvbmRzXG4gIHByaXZhdGUgaW1wYWN0Q3JhY2tlZFNmeFBsYXllZCA9IGZhbHNlO1xuICBwcml2YXRlIGltcGFjdEFpcmJhZ1NmeFBsYXllZCA9IGZhbHNlO1xuICBwcml2YXRlIGltcGFjdENydW1wbGVTZnhQbGF5ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXN1bHRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZWNCbGlua1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBjYW1lcmFab29tID0gMTtcbiAgcHJpdmF0ZSBjYW1lcmFUYXJnZXRab29tID0gMTtcbiAgcHJpdmF0ZSBjYW1lcmFGb2N1c1ggPSAwO1xuICBwcml2YXRlIGNhbWVyYUZvY3VzWSA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIHJlZEZsYXNoQWxwaGEgPSAwO1xuICBwcml2YXRlIHdoaXRlRmxhc2hBbHBoYSA9IDA7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IChpbiBzY3JlZW4vd29ybGQgcGl4ZWxzLCB1cGRhdGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgdHJhY2tZID0gNTQwO1xuICBwcml2YXRlIHdvcmxkU2NhbGUgPSAxO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJhY2tHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByYWlsR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZW5naW5lZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FtZXJhUmlnU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlY0xlZEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcG9kQm9keVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlZ2dTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGFpcmJhZ0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJ1bXBlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgYmFycmllclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZnhHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlZWRMaW5lc0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgZGVicmlzOiBEZWJyaXNQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgaXNQYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3R1ZGlvX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jcmFzaF9zdHVkaW9fYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlbmdpbmVlcicsICdhc3NldHMvc3ByaXRlcy9lbmdpbmVlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhbWVyYV9yaWcnLCAnYXNzZXRzL3Nwcml0ZXMvY2FtZXJhX3JpZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VnZ19wb2QnLCAnYXNzZXRzL3Nwcml0ZXMvZWdnX3BvZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2VnZ19zdGF0ZXMnLCAnYXNzZXRzL3Nwcml0ZXMvZWdnX3N0YXRlc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1bXBlcnMnLCAnYXNzZXRzL3Nwcml0ZXMvYnVtcGVyc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2JhcnJpZXJzJywgJ2Fzc2V0cy9zcHJpdGVzL2JhcnJpZXJzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHkgb24gc2NlbmUgY3JlYXRlL3Jlc3RhcnRcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jb3VudGRvd25UaW1lciA9IDA7XG4gICAgdGhpcy5sYXN0Q291bnRkb3duSW50ID0gNDtcbiAgICB0aGlzLnJ1bkVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZGVicmlzID0gW107XG4gICAgdGhpcy5jYW1lcmFab29tID0gMTtcbiAgICB0aGlzLmNhbWVyYVRhcmdldFpvb20gPSAxO1xuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAwO1xuICAgIHRoaXMucmVkRmxhc2hBbHBoYSA9IDA7XG4gICAgdGhpcy53aGl0ZUZsYXNoQWxwaGEgPSAwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBzdHVkaW9cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3R1ZGlvX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFRyYWNrIGNhbGlicmF0aW9uIHRpY2tzICYgaHlkcmF1bGljIGJhcnJpZXIgcmFpbFxuICAgIHRoaXMudHJhY2tHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5yYWlsR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuXG4gICAgLy8gRW5naW5lZXIgJiBIaWdoLXNwZWVkIGNhbWVyYSByaWcgb24gdGhlIGxlZnQgc2lkZSBvZiBzdHVkaW9cbiAgICB0aGlzLmVuZ2luZWVyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VuZ2luZWVyJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5jYW1lcmFSaWdTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FtZXJhX3JpZycpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDYpO1xuICAgIHRoaXMucmVjTGVkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gVHJhY2sgQmFycmllciAocmlnaHQgc2lkZSlcbiAgICB0aGlzLmJhcnJpZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2JhcnJpZXJzJywgMCkuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBFZ2ctUG9kIENvbnRhaW5lciAoc2xlZCArIGVnZyArIGFpcmJhZyArIGZyb250IGJ1bXBlcilcbiAgICB0aGlzLnBvZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5idW1wZXJTcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2J1bXBlcnMnLCAwKS5zZXRPcmlnaW4oMC4yNSwgMC43Mik7XG4gICAgdGhpcy5wb2RCb2R5U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VnZ19wb2QnKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLmVnZ1Nwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnZWdnX3N0YXRlcycsIDApLnNldE9yaWdpbigwLjUsIDAuODUpO1xuICAgIHRoaXMuYWlyYmFnR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIC8vIExheWVyaW5nOiBidW1wZXIgYmVoaW5kL2F0dGFjaGVkIHRvIGZyb250IG5vc2UsIGVnZyBpbnNpZGUgZG9tZSwgYWlyYmFnIGluIGZyb250IG9mIGVnZywgc2xlZCBjaGFzc2lzXG4gICAgdGhpcy5wb2RDb250YWluZXIuYWRkKFt0aGlzLmJ1bXBlclNwcml0ZSwgdGhpcy5wb2RCb2R5U3ByaXRlLCB0aGlzLmVnZ1Nwcml0ZSwgdGhpcy5haXJiYWdHcmFwaGljc10pO1xuXG4gICAgLy8gVkZYIGxheWVyc1xuICAgIHRoaXMuc3BlZWRMaW5lc0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5vdmVybGF5R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKS5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxMb2Fkb3V0KCk7XG5cbiAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzPy5vblNjZW5lUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcblxuICAgIC8vIEtlZXAgdHJhY2sgcG9zaXRpb25lZCBjbGVhbmx5IHNvIGJvdHRvbSBsb2Fkb3V0IGRyYXdlciBoYXMgYnJlYXRoaW5nIHJvb20gZHVyaW5nIGRlc2lnblxuICAgIGNvbnN0IGlzQ29tcGFjdEggPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIHRoaXMudHJhY2tZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogKGlzQ29tcGFjdEggPyAwLjY2IDogMC42OSkpO1xuICAgIHRoaXMud29ybGRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMudmlld1cgLyAxMjgwLCB0aGlzLnZpZXdIIC8gNzIwKSwgMC40OCwgMS4yOCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIGNsZWFubHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIDIwNDgsIHRoaXMudmlld0ggLyAxMDI0KSAqIDEuMDQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjQ4KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEVuZ2luZWVyICYgY2FtZXJhIHJpZyBpbiBzdHVkaW8gYmFja2dyb3VuZC1sZWZ0XG4gICAgY29uc3QgZW5nU2NhbGUgPSAwLjQ0ICogdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMuZW5naW5lZXJTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC4wODUsIHRoaXMudHJhY2tZIC0gOCAqIHRoaXMud29ybGRTY2FsZSlcbiAgICAgIC5zZXRTY2FsZShlbmdTY2FsZSk7XG5cbiAgICBjb25zdCByaWdTY2FsZSA9IDAuNDIgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgdGhpcy5jYW1lcmFSaWdTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC4xNjUsIHRoaXMudHJhY2tZIC0gNiAqIHRoaXMud29ybGRTY2FsZSlcbiAgICAgIC5zZXRTY2FsZShyaWdTY2FsZSk7XG5cbiAgICAvLyBUcmFjayBlbmRwb2ludHNcbiAgICB0aGlzLnBvZFN0YXJ0WCA9IHRoaXMudmlld1cgKiAwLjI5NTtcbiAgICB0aGlzLmJhcnJpZXJCYXNlWCA9IHRoaXMudmlld1cgKiAwLjg0O1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScgfHwgdGhpcy5waGFzZSA9PT0gJ2Rlc2lnbicgfHwgdGhpcy5waGFzZSA9PT0gJ2NvdW50ZG93bicpIHtcbiAgICAgIHRoaXMucG9kWCA9IHRoaXMucG9kU3RhcnRYO1xuICAgICAgdGhpcy5iYXJyaWVyQ3VycmVudFggPSB0aGlzLmJhcnJpZXJCYXNlWDtcbiAgICB9XG5cbiAgICAvLyBQb2QgYXNzZW1ibHkgc2l6aW5nXG4gICAgY29uc3QgcG9kU2NhbGUgPSAwLjQ2ICogdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMucG9kQm9keVNwcml0ZS5zZXRTY2FsZShwb2RTY2FsZSk7XG4gICAgdGhpcy5lZ2dTcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbig4ICogdGhpcy53b3JsZFNjYWxlLCAtNjIgKiB0aGlzLndvcmxkU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoMC4xMzUgKiB0aGlzLndvcmxkU2NhbGUpO1xuICAgIHRoaXMuYnVtcGVyU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oODggKiB0aGlzLndvcmxkU2NhbGUsIC00NCAqIHRoaXMud29ybGRTY2FsZSlcbiAgICAgIC5zZXRTY2FsZSgwLjI0ICogdGhpcy53b3JsZFNjYWxlKTtcblxuICAgIHRoaXMucG9kQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucG9kWCwgdGhpcy50cmFja1kpO1xuXG4gICAgLy8gQmFycmllciBzaXppbmdcbiAgICBjb25zdCBiYXJyaWVyU2NhbGUgPSAwLjY2ICogdGhpcy53b3JsZFNjYWxlO1xuICAgIHRoaXMuYmFycmllclNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuYmFycmllckN1cnJlbnRYLCB0aGlzLnRyYWNrWSlcbiAgICAgIC5zZXRTY2FsZShiYXJyaWVyU2NhbGUpO1xuXG4gICAgdGhpcy5jYW1lcmFGb2N1c1ggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMuY2FtZXJhRm9jdXNZID0gdGhpcy52aWV3SCAqIDAuNTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKHRoaXMuY2FtZXJhWm9vbSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24odGhpcy5jYW1lcmFGb2N1c1gsIHRoaXMuY2FtZXJhRm9jdXNZKTtcblxuICAgIHRoaXMuZHJhd1RyYWNrQW5kUmFpbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2tBbmRSYWlsKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWNrR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gSGVhdnkgc3RlZWwgc2xlZCBndWlkZSB0cmFjayBhbG9uZyB0cmFja1lcbiAgICBjb25zdCByYWlsSCA9IE1hdGgubWF4KDYsIDkgKiB0aGlzLndvcmxkU2NhbGUpO1xuICAgIGcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjkyKTtcbiAgICBnLmZpbGxSZWN0KDAsIHRoaXMudHJhY2tZIC0gMiwgdGhpcy52aWV3VywgcmFpbEgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmFjYzE1LCAwLjkpO1xuICAgIGcuZmlsbFJlY3QoMCwgdGhpcy50cmFja1kgLSAyLCB0aGlzLnZpZXdXLCAyKTtcblxuICAgIC8vIERpc3RhbmNlIGNhbGlicmF0aW9uIHRpY2tzICgwbSAtPiAxNW0pXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5wb2RTdGFydFg7XG4gICAgY29uc3QgZW5kWCA9IHRoaXMuYmFycmllckJhc2VYO1xuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxMDAsIGVuZFggLSBzdGFydFgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgwZjE3MmEsIDAuNDUpO1xuICAgIGZvciAobGV0IG0gPSAwOyBtIDw9IDE1OyBtKyspIHtcbiAgICAgIGNvbnN0IHR4ID0gc3RhcnRYICsgKHNwYW4gKiBtKSAvIDE1O1xuICAgICAgY29uc3QgdGlja0ggPSBtICUgNSA9PT0gMCA/IDE2ICogdGhpcy53b3JsZFNjYWxlIDogOCAqIHRoaXMud29ybGRTY2FsZTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh0eCwgdGhpcy50cmFja1kgKyByYWlsSCk7XG4gICAgICBnLmxpbmVUbyh0eCwgdGhpcy50cmFja1kgKyByYWlsSCArIHRpY2tIKTtcbiAgICAgIGcuc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gSW1wYWN0IHpvbmUgZmxvb3IgaGF6YXJkIGNoZXZyb24gc3RyaXAgbmVhciBiYXJyaWVyXG4gICAgY29uc3Qgem9uZVcgPSAxNDAgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgY29uc3Qgem9uZVggPSB0aGlzLmJhcnJpZXJDdXJyZW50WCAtIHpvbmVXICogMC43MjtcbiAgICBnLmZpbGxTdHlsZSgweGZhY2MxNSwgMC4yKTtcbiAgICBnLmZpbGxSZWN0KHpvbmVYLCB0aGlzLnRyYWNrWSAtIDQsIHpvbmVXLCByYWlsSCArIDgpO1xuXG4gICAgLy8gTW90b3JpemVkIGJhcnJpZXIgc2hpZnQgaHlkcmF1bGljIHJhaWxcbiAgICBjb25zdCByZyA9IHRoaXMucmFpbEdyYXBoaWNzO1xuICAgIHJnLmNsZWFyKCk7XG4gICAgY29uc3QgcmFpbFN0YXJ0ID0gdGhpcy5iYXJyaWVyQmFzZVggLSAxODAgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgY29uc3QgcmFpbEVuZCA9IHRoaXMuYmFycmllckJhc2VYICsgNzUgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgcmcuZmlsbFN0eWxlKDB4MzM0MTU1LCAwLjk1KTtcbiAgICByZy5maWxsUm91bmRlZFJlY3QocmFpbFN0YXJ0LCB0aGlzLnRyYWNrWSAtIDYgKiB0aGlzLndvcmxkU2NhbGUsIHJhaWxFbmQgLSByYWlsU3RhcnQsIDEwICogdGhpcy53b3JsZFNjYWxlLCAzKTtcbiAgICByZy5saW5lU3R5bGUoMiwgMHhmYWNjMTUsIDAuNzUpO1xuICAgIHJnLnN0cm9rZVJvdW5kZWRSZWN0KHJhaWxTdGFydCwgdGhpcy50cmFja1kgLSA2ICogdGhpcy53b3JsZFNjYWxlLCByYWlsRW5kIC0gcmFpbFN0YXJ0LCAxMCAqIHRoaXMud29ybGRTY2FsZSwgMyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlU2NlbmFyaW8oKTogU2NlbmFyaW9Db25maWcge1xuICAgIHJldHVybiBTQ0VOQVJJT1NbdGhpcy5zY2VuYXJpb0luZGV4XSA/PyBTQ0VOQVJJT1NbMF07XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlU3BlZWRNcygpOiBudW1iZXIge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIHJldHVybiBzYy5pc1NhbmRib3ggPyB0aGlzLnNhbmRib3guc3BlZWRNcyA6IHNjLnNwZWVkTXM7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlQmFzZU1hc3NLZygpOiBudW1iZXIge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIHJldHVybiBzYy5pc1NhbmRib3ggPyB0aGlzLnNhbmRib3guYmFzZU1hc3NLZyA6IHNjLmJhc2VNYXNzS2c7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlRnJhY3R1cmVMaW1pdE4oKTogbnVtYmVyIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuZ2V0QWN0aXZlU2NlbmFyaW8oKTtcbiAgICByZXR1cm4gc2MuaXNTYW5kYm94ID8gdGhpcy5zYW5kYm94LmZyYWN0dXJlTGltaXROIDogc2MuZnJhY3R1cmVMaW1pdE47XG4gIH1cblxuICBwdWJsaWMgaXNCYXJyaWVyU2hpZnRFbmFibGVkKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIHJldHVybiBzYy5pc1NhbmRib3ggPyB0aGlzLnNhbmRib3guYmFycmllclNoaWZ0IDogc2MuYmFycmllclNoaWZ0O1xuICB9XG5cbiAgcHVibGljIGVudGVyTGFiKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3VpX2NsaWNrJywgMC42KTtcbiAgICB0aGlzLnNldFBoYXNlKCdkZXNpZ24nKTtcbiAgICB0aGlzLnJlc2V0UG9kVG9TdGFydCgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFNjZW5hcmlvKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgU0NFTkFSSU9TLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMucHJldmlvdXNTYW1wbGVzID0gbnVsbDtcbiAgICB0aGlzLmN1cnJlbnRTdW1tYXJ5ID0gbnVsbDtcbiAgICB0aGlzLnNldFBoYXNlKCdkZXNpZ24nKTtcbiAgICB0aGlzLnJlc2V0UG9kVG9TdGFydCgpO1xuICB9XG5cbiAgcHVibGljIHNldExvYWRvdXQocGFydGlhbDogUGFydGlhbDxMb2Fkb3V0U3RhdGU+KTogdm9pZCB7XG4gICAgdGhpcy5sb2Fkb3V0ID0geyAuLi50aGlzLmxvYWRvdXQsIC4uLnBhcnRpYWwgfTtcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxMb2Fkb3V0KCk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdyZXN1bHQnKSB7XG4gICAgICB0aGlzLnNldFBoYXNlKCdkZXNpZ24nKTtcbiAgICAgIHRoaXMucmVzZXRQb2RUb1N0YXJ0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldFNhbmRib3hQYXJhbXMocGFydGlhbDogUGFydGlhbDxTYW5kYm94UGFyYW1zPik6IHZvaWQge1xuICAgIHRoaXMuc2FuZGJveCA9IHsgLi4udGhpcy5zYW5kYm94LCAuLi5wYXJ0aWFsIH07XG4gIH1cblxuICBwdWJsaWMgcmVmcmVzaFZpc3VhbExvYWRvdXQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJ1bXBlclNwcml0ZSB8fCAhdGhpcy5iYXJyaWVyU3ByaXRlIHx8ICF0aGlzLmVnZ1Nwcml0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGJ1bXBlckNmZyA9IEJVTVBFUlNbdGhpcy5sb2Fkb3V0LmJ1bXBlcl07XG4gICAgY29uc3QgYmFycmllckNmZyA9IEJBUlJJRVJTW3RoaXMubG9hZG91dC5iYXJyaWVyXTtcblxuICAgIHRoaXMuYnVtcGVyU3ByaXRlLnNldEZyYW1lKGJ1bXBlckNmZy5mcmFtZSk7XG4gICAgdGhpcy5idW1wZXJTcHJpdGUuc2V0U2NhbGUoMC4yNSAqIHRoaXMud29ybGRTY2FsZSwgMC4yNSAqIHRoaXMud29ybGRTY2FsZSk7XG5cbiAgICB0aGlzLmJhcnJpZXJTcHJpdGUuc2V0RnJhbWUoYmFycmllckNmZy5mcmFtZSk7XG4gICAgdGhpcy5iYXJyaWVyU3ByaXRlLnNldEZsaXBYKGJhcnJpZXJDZmcuZmxpcFgpO1xuICAgIHRoaXMuYmFycmllclNwcml0ZS5zZXRTY2FsZSgwLjY2ICogdGhpcy53b3JsZFNjYWxlLCAwLjY2ICogdGhpcy53b3JsZFNjYWxlKTtcblxuICAgIHRoaXMuZWdnU3ByaXRlLnNldEZyYW1lKDApO1xuICAgIHRoaXMuYWlyYmFnR3JhcGhpY3MuY2xlYXIoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFBvZFRvU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5wb2RYID0gdGhpcy5wb2RTdGFydFg7XG4gICAgdGhpcy5iYXJyaWVyQ3VycmVudFggPSB0aGlzLmJhcnJpZXJCYXNlWDtcbiAgICB0aGlzLmJhcnJpZXJTaGlmdFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMub3ZlcnJpZGVXaW5kb3dPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5vdmVycmlkZVN1Y2Nlc3MgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJyaWRlQXR0ZW1wdGVkID0gZmFsc2U7XG4gICAgdGhpcy5pbXBhY3RFbGFwc2VkID0gMDtcbiAgICB0aGlzLmltcGFjdENyYWNrZWRTZnhQbGF5ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmltcGFjdEFpcmJhZ1NmeFBsYXllZCA9IGZhbHNlO1xuICAgIHRoaXMuaW1wYWN0Q3J1bXBsZVNmeFBsYXllZCA9IGZhbHNlO1xuICAgIHRoaXMucmVzdWx0VHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5kZWJyaXMgPSBbXTtcbiAgICB0aGlzLmNhbWVyYVRhcmdldFpvb20gPSAxO1xuICAgIHRoaXMuY2FtZXJhWm9vbSA9IDE7XG4gICAgdGhpcy5jYW1lcmFGb2N1c1ggPSB0aGlzLnZpZXdXICogMC41O1xuICAgIHRoaXMuY2FtZXJhRm9jdXNZID0gdGhpcy52aWV3SCAqIDAuNTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKDEpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmNlbnRlck9uKHRoaXMuY2FtZXJhRm9jdXNYLCB0aGlzLmNhbWVyYUZvY3VzWSk7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5yZWRGbGFzaEFscGhhID0gMDtcbiAgICB0aGlzLndoaXRlRmxhc2hBbHBoYSA9IDA7XG5cbiAgICBpZiAodGhpcy5wb2RDb250YWluZXIpIHtcbiAgICAgIHRoaXMucG9kQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMucG9kWCwgdGhpcy50cmFja1kpO1xuICAgICAgdGhpcy5wb2RDb250YWluZXIuc2V0Um90YXRpb24oMCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJhcnJpZXJTcHJpdGUpIHtcbiAgICAgIHRoaXMuYmFycmllclNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmJhcnJpZXJDdXJyZW50WCwgdGhpcy50cmFja1kpO1xuICAgICAgdGhpcy5iYXJyaWVyU3ByaXRlLmNsZWFyVGludCgpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxMb2Fkb3V0KCk7XG4gICAgdGhpcy5kcmF3VHJhY2tBbmRSYWlsKCk7XG4gICAgdGhpcy5meEdyYXBoaWNzPy5jbGVhcigpO1xuICAgIHRoaXMuc3BlZWRMaW5lc0dyYXBoaWNzPy5jbGVhcigpO1xuICAgIHRoaXMub3ZlcmxheUdyYXBoaWNzPy5jbGVhcigpO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uQmFycmllclNoaWZ0KGZhbHNlLCBmYWxzZSwgZmFsc2UpO1xuXG4gICAgY29uc3QgdG90YWxNYXNzID0gZ2V0TG9hZG91dFRvdGFsTWFzcyh0aGlzLmdldEFjdGl2ZUJhc2VNYXNzS2coKSwgdGhpcy5sb2Fkb3V0KTtcbiAgICBjb25zdCBzcGVlZCA9IHRoaXMuZ2V0QWN0aXZlU3BlZWRNcygpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblRlbGVtZXRyeVVwZGF0ZShcbiAgICAgIFtdLFxuICAgICAgdGhpcy5wcmV2aW91c1NhbXBsZXMsXG4gICAgICAwLFxuICAgICAgc3BlZWQsXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgIHRvdGFsTWFzcyAqIHNwZWVkLFxuICAgICAgdGhpcy5nZXRBY3RpdmVGcmFjdHVyZUxpbWl0TigpLFxuICAgICAgbnVsbFxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoVGVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2Rlc2lnbicgJiYgdGhpcy5waGFzZSAhPT0gJ3Jlc3VsdCcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcblxuICAgIC8vIFNhdmUgcHJldmlvdXMgY3VydmUgYXMgZ2hvc3QgY29tcGFyaXNvblxuICAgIGlmICh0aGlzLmN1cnJlbnRTdW1tYXJ5ICYmIHRoaXMuY3VycmVudFN1bW1hcnkuc2FtcGxlcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnByZXZpb3VzU2FtcGxlcyA9IHRoaXMuY3VycmVudFN1bW1hcnkuc2FtcGxlcztcbiAgICB9XG5cbiAgICB0aGlzLnJlc2V0UG9kVG9TdGFydCgpO1xuICAgIHRoaXMuY291bnRkb3duVGltZXIgPSAwLjc4O1xuICAgIHRoaXMubGFzdENvdW50ZG93bkludCA9IDQ7XG4gICAgdGhpcy5zZXRQaGFzZSgnY291bnRkb3duJyk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlck92ZXJyaWRlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncnVubmluZycgfHwgIXRoaXMub3ZlcnJpZGVXaW5kb3dPcGVuIHx8IHRoaXMub3ZlcnJpZGVBdHRlbXB0ZWQpIHtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy5vdmVycmlkZUF0dGVtcHRlZCA9IHRydWU7XG4gICAgdGhpcy5vdmVycmlkZVN1Y2Nlc3MgPSB0cnVlO1xuICAgIHRoaXMub3ZlcnJpZGVXaW5kb3dPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnYWlyYmFnX3BvcCcsIDAuODUsIDEuMTUpO1xuICAgIHRoaXMud2hpdGVGbGFzaEFscGhhID0gMC4zNTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25CYXJyaWVyU2hpZnQodHJ1ZSwgZmFsc2UsIHRydWUpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwYXVzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzUGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHVibGljIHN0ZXBEZXRlcm1pbmlzdGljKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZpeGVkRHQgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbihmaXhlZER0LCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihzdGVwKTtcbiAgICAgIHJlbWFpbmluZyAtPSBzdGVwO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0UGhhc2UocGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSBwaGFzZTtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25QaGFzZUNoYW5nZShwaGFzZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVjQmxpbmtUaW1lciArPSBkdDtcblxuICAgIC8vIEJsaW5raW5nIFJFQyBsaWdodCArIGNhbWVyYSB2aWV3ZmluZGVyIHRyYWNraW5nIGxpbmVcbiAgICB0aGlzLmRyYXdDYW1lcmFSaWdJbmRpY2F0b3JzKCk7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLnBoYXNlID09PSAnZGVzaWduJykge1xuICAgICAgLy8gR2VudGxlIHN0dWRpbyBpZGxlIHNoaW1tZXJcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMucmVjQmxpbmtUaW1lciAqIDIuNCkgKiAxLjIgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgICB0aGlzLnBvZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLnBvZFgsIHRoaXMudHJhY2tZICsgYm9iICogMC4zKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NvdW50ZG93bicpIHtcbiAgICAgIHRoaXMuY291bnRkb3duVGltZXIgLT0gZHQ7XG4gICAgICBjb25zdCBjb3VudEludCA9IE1hdGguY2VpbCh0aGlzLmNvdW50ZG93blRpbWVyIC8gMC4yNik7XG4gICAgICBpZiAoY291bnRJbnQgIT09IHRoaXMubGFzdENvdW50ZG93bkludCAmJiBjb3VudEludCA+PSAxICYmIGNvdW50SW50IDw9IDMpIHtcbiAgICAgICAgdGhpcy5sYXN0Q291bnRkb3duSW50ID0gY291bnRJbnQ7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2JlZXAnLCAwLjY1LCAxLjAgKyAoMyAtIGNvdW50SW50KSAqIDAuMTIpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Db3VudGRvd25UaWNrKGAke2NvdW50SW50fWApO1xuICAgICAgfVxuICAgICAgLy8gU3VidGxlIGVuZ2luZSByZXYgdmlicmF0aW9uIG9uIHNsZWRcbiAgICAgIHRoaXMucG9kQ29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnBvZFN0YXJ0WCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDIuNSAqIHRoaXMud29ybGRTY2FsZSxcbiAgICAgICAgdGhpcy50cmFja1lcbiAgICAgICk7XG4gICAgICBpZiAodGhpcy5jb3VudGRvd25UaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2xhdW5jaCcsIDAuODUpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25Db3VudGRvd25UaWNrKCdMQVVOQ0ghJyk7XG4gICAgICAgIHRoaXMucnVuRWxhcHNlZCA9IDA7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ3J1bm5pbmcnKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICB0aGlzLnJ1bkVsYXBzZWQgKz0gZHQ7XG4gICAgICBjb25zdCBzcGVlZE1zID0gdGhpcy5nZXRBY3RpdmVTcGVlZE1zKCk7XG4gICAgICAvLyBDb252ZXJ0IG0vcyBpbnRvIGNyaXNwIHZpc3VhbCB0cmFjayBzcGVlZCBzbyBydW4gdGFrZXMgfjEuMTVzIC0gMS41NXNcbiAgICAgIGNvbnN0IHRyYWNrU3BhbiA9IE1hdGgubWF4KDIwMCwgdGhpcy5iYXJyaWVyQmFzZVggLSB0aGlzLnBvZFN0YXJ0WCAtIDExOCAqIHRoaXMud29ybGRTY2FsZSk7XG4gICAgICBjb25zdCB2aXN1YWxTcGVlZFB4ID0gdHJhY2tTcGFuICogKDAuNjIgKyAoc3BlZWRNcyAtIDE0KSAqIDAuMDE0KTtcbiAgICAgIHRoaXMucG9kWCArPSB2aXN1YWxTcGVlZFB4ICogZHQ7XG5cbiAgICAgIGNvbnN0IHByb2dyZXNzID0gKHRoaXMucG9kWCAtIHRoaXMucG9kU3RhcnRYKSAvIHRyYWNrU3BhbjtcblxuICAgICAgLy8gVHJpZ2dlciBtaWQtcnVuIEJBUlJJRVIgU0hJRlQgYXQgMzYlIHRyYWNrIHByb2dyZXNzIVxuICAgICAgaWYgKHRoaXMuaXNCYXJyaWVyU2hpZnRFbmFibGVkKCkgJiYgIXRoaXMuYmFycmllclNoaWZ0VHJpZ2dlcmVkICYmIHByb2dyZXNzID49IDAuMzQpIHtcbiAgICAgICAgdGhpcy5iYXJyaWVyU2hpZnRUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm92ZXJyaWRlV2luZG93T3BlbiA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ2tsYXhvbicsIDAuNzIpO1xuICAgICAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPSAwLjMyO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25CYXJyaWVyU2hpZnQodHJ1ZSwgdHJ1ZSwgZmFsc2UpO1xuICAgICAgfVxuXG4gICAgICAvLyBBbmltYXRlIGJhcnJpZXIgc2xpZGluZyBmb3J3YXJkIGR1cmluZyBiYXJyaWVyIHNoaWZ0XG4gICAgICBpZiAodGhpcy5iYXJyaWVyU2hpZnRUcmlnZ2VyZWQpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0QmFycmllclggPSB0aGlzLmJhcnJpZXJCYXNlWCAtIDk2ICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgICB0aGlzLmJhcnJpZXJDdXJyZW50WCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJhcnJpZXJDdXJyZW50WCwgdGFyZ2V0QmFycmllclgsIE1hdGgubWluKDEsIGR0ICogOCkpO1xuICAgICAgICB0aGlzLmJhcnJpZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5iYXJyaWVyQ3VycmVudFgsIHRoaXMudHJhY2tZKTtcbiAgICAgICAgaWYgKE1hdGguZmxvb3IodGhpcy5yZWNCbGlua1RpbWVyICogMTIpICUgMiA9PT0gMCkge1xuICAgICAgICAgIHRoaXMuYmFycmllclNwcml0ZS5zZXRUaW50KDB4ZmZlMDgyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmJhcnJpZXJTcHJpdGUuY2xlYXJUaW50KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gQ29udGFjdCB0aHJlc2hvbGQgYmV0d2VlbiBidW1wZXIgbm9zZSBhbmQgYmFycmllciBmYWNlXG4gICAgICBjb25zdCBjb250YWN0T2Zmc2V0ID0gMTI4ICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgY29uc3QgY29udGFjdFggPSB0aGlzLmJhcnJpZXJDdXJyZW50WCAtIGNvbnRhY3RPZmZzZXQ7XG5cbiAgICAgIC8vIENsb3NlIG92ZXJyaWRlIHdpbmRvdyBqdXN0IGJlZm9yZSBjb250YWN0XG4gICAgICBpZiAodGhpcy5vdmVycmlkZVdpbmRvd09wZW4gJiYgdGhpcy5wb2RYID49IGNvbnRhY3RYIC0gMjQgKiB0aGlzLndvcmxkU2NhbGUpIHtcbiAgICAgICAgdGhpcy5vdmVycmlkZVdpbmRvd09wZW4gPSBmYWxzZTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uQmFycmllclNoaWZ0KHRydWUsIGZhbHNlLCB0aGlzLm92ZXJyaWRlU3VjY2Vzcyk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSBwb2QgdmlzdWFsICYgc3BlZWQgbGluZXNcbiAgICAgIHRoaXMucG9kQ29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnBvZFgsXG4gICAgICAgIHRoaXMudHJhY2tZICsgTWF0aC5zaW4odGhpcy5ydW5FbGFwc2VkICogNTUpICogMS4xICogdGhpcy53b3JsZFNjYWxlXG4gICAgICApO1xuICAgICAgdGhpcy5kcmF3U3BlZWRMaW5lcyhzcGVlZE1zKTtcblxuICAgICAgLy8gQ2hlY2sgaW1wYWN0IGVudHJ5XG4gICAgICBpZiAodGhpcy5wb2RYID49IGNvbnRhY3RYKSB7XG4gICAgICAgIHRoaXMucG9kWCA9IGNvbnRhY3RYO1xuICAgICAgICB0aGlzLmltcGFjdENvbnRhY3RYID0gY29udGFjdFg7XG4gICAgICAgIHRoaXMuYmFycmllclNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgdGhpcy5zcGVlZExpbmVzR3JhcGhpY3MuY2xlYXIoKTtcbiAgICAgICAgdGhpcy5lbnRlckltcGFjdFBoYXNlKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdpbXBhY3QnKSB7XG4gICAgICB0aGlzLnVwZGF0ZUltcGFjdFBoYXNlKGR0KTtcbiAgICAgIHRoaXMudXBkYXRlRGVicmlzKGR0KTtcbiAgICAgIHRoaXMudXBkYXRlQ2FtZXJhQW5kT3ZlcmxheXMoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncmVzdWx0Jykge1xuICAgICAgdGhpcy51cGRhdGVEZWJyaXMoZHQpO1xuICAgICAgdGhpcy51cGRhdGVDYW1lcmFBbmRPdmVybGF5cyhkdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnRlckltcGFjdFBoYXNlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIHRoaXMuY3VycmVudFN1bW1hcnkgPSBjb21wdXRlSW1wYWN0U2ltdWxhdGlvbih7XG4gICAgICBsb2Fkb3V0OiB0aGlzLmxvYWRvdXQsXG4gICAgICBzcGVlZE1zOiB0aGlzLmdldEFjdGl2ZVNwZWVkTXMoKSxcbiAgICAgIGJhc2VNYXNzS2c6IHRoaXMuZ2V0QWN0aXZlQmFzZU1hc3NLZygpLFxuICAgICAgZnJhY3R1cmVMaW1pdE46IHRoaXMuZ2V0QWN0aXZlRnJhY3R1cmVMaW1pdE4oKSxcbiAgICAgIGJhcnJpZXJTaGlmdGVkOiB0aGlzLmJhcnJpZXJTaGlmdFRyaWdnZXJlZCxcbiAgICAgIHNoaWZ0VHlwZTogc2Muc2hpZnRUeXBlLFxuICAgICAgb3ZlcnJpZGVTdWNjZXNzOiB0aGlzLm92ZXJyaWRlU3VjY2VzcyxcbiAgICB9KTtcblxuICAgIC8vIERyYW1hdGljIHNsb3ctbW90aW9uIGR1cmF0aW9uIHNjYWxlZCBzbGlnaHRseSBieSByZWFsIGNvbGxpc2lvbiBcdTAzOTR0XG4gICAgdGhpcy5pbXBhY3RQbGF5RHVyYXRpb24gPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIDEuMTUgKyAodGhpcy5jdXJyZW50U3VtbWFyeS5kdXJhdGlvbk1zIC8gMTAwKSAqIDAuNzUsXG4gICAgICAxLjIsXG4gICAgICAyLjM1XG4gICAgKTtcbiAgICB0aGlzLmltcGFjdEVsYXBzZWQgPSAwO1xuICAgIHRoaXMuaW1wYWN0Q3JhY2tlZFNmeFBsYXllZCA9IGZhbHNlO1xuICAgIHRoaXMuaW1wYWN0QWlyYmFnU2Z4UGxheWVkID0gZmFsc2U7XG4gICAgdGhpcy5pbXBhY3RDcnVtcGxlU2Z4UGxheWVkID0gZmFsc2U7XG4gICAgdGhpcy5yZXN1bHRUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICAgIC8vIERyYW1hdGljIHNsb3ctbW90aW9uIGNhbWVyYSB6b29tIHRvd2FyZCBpbXBhY3Qgem9uZVxuICAgIHRoaXMuY2FtZXJhVGFyZ2V0Wm9vbSA9IDEuNDg7XG4gICAgdGhpcy5jYW1lcmFGb2N1c1ggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIHRoaXMuaW1wYWN0Q29udGFjdFggKyA0NSAqIHRoaXMud29ybGRTY2FsZSxcbiAgICAgIHRoaXMudmlld1cgKiAwLjM1LFxuICAgICAgdGhpcy52aWV3VyAqIDAuNzRcbiAgICApO1xuICAgIHRoaXMuY2FtZXJhRm9jdXNZID0gdGhpcy50cmFja1kgLSA0NiAqIHRoaXMud29ybGRTY2FsZTtcblxuICAgIHRoaXMuc2V0UGhhc2UoJ2ltcGFjdCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVJbXBhY3RQaGFzZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3VtbWFyeSA9IHRoaXMuY3VycmVudFN1bW1hcnk7XG4gICAgaWYgKCFzdW1tYXJ5KSByZXR1cm47XG5cbiAgICB0aGlzLmltcGFjdEVsYXBzZWQgKz0gZHQ7XG4gICAgY29uc3QgdSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuaW1wYWN0RWxhcHNlZCAvIHRoaXMuaW1wYWN0UGxheUR1cmF0aW9uLCAwLCAxKTtcblxuICAgIGNvbnN0IHNhbXBsZUlkeCA9IE1hdGgubWluKFxuICAgICAgc3VtbWFyeS5zYW1wbGVzLmxlbmd0aCAtIDEsXG4gICAgICBNYXRoLmZsb29yKHUgKiAoc3VtbWFyeS5zYW1wbGVzLmxlbmd0aCAtIDEpKVxuICAgICk7XG4gICAgY29uc3Qgc2FtcGxlID0gc3VtbWFyeS5zYW1wbGVzW3NhbXBsZUlkeF07XG5cbiAgICAvLyBQbGF5IGNydW1wbGUgY3J1bmNoIG9uIGltcGFjdCBvbnNldFxuICAgIGlmICghdGhpcy5pbXBhY3RDcnVtcGxlU2Z4UGxheWVkICYmIHUgPiAwLjAyKSB7XG4gICAgICB0aGlzLmltcGFjdENydW1wbGVTZnhQbGF5ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY3J1bXBsZScsIDAuODUsIHRoaXMubG9hZG91dC5iYXJyaWVyID09PSAnY29uY3JldGUnID8gMS4yNSA6IDAuOSk7XG4gICAgICB0aGlzLnNwYXduRGVicmlzKHRoaXMuaW1wYWN0Q29udGFjdFggKyA2OCAqIHRoaXMud29ybGRTY2FsZSwgdGhpcy50cmFja1kgLSA0MCAqIHRoaXMud29ybGRTY2FsZSwgMTYsIGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBQbGF5IGFpcmJhZyBkZXBsb3ltZW50IHBvcCBpZiBlcXVpcHBlZFxuICAgIGlmICghdGhpcy5pbXBhY3RBaXJiYWdTZnhQbGF5ZWQgJiYgdGhpcy5sb2Fkb3V0LmFpcmJhZyAhPT0gJ25vbmUnICYmIHUgPiAwLjA4KSB7XG4gICAgICB0aGlzLmltcGFjdEFpcmJhZ1NmeFBsYXllZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdhaXJiYWdfcG9wJywgMC44KTtcbiAgICB9XG5cbiAgICAvLyBWaXN1YWwgY3J1bXBsZSBkZWZvcm1hdGlvbiAoYnVtcGVyICYgZm9hbSBiYXJyaWVyIGNvbXByZXNzIHJlYWxpc3RpY2FsbHkhKVxuICAgIGNvbnN0IGNydXNoID0gc2FtcGxlLmNvbXByZXNzaW9uUmF0aW87XG4gICAgY29uc3QgYnVtcGVyQ2ZnID0gQlVNUEVSU1t0aGlzLmxvYWRvdXQuYnVtcGVyXTtcbiAgICBjb25zdCBiYXJyaWVyQ2ZnID0gQkFSUklFUlNbdGhpcy5sb2Fkb3V0LmJhcnJpZXJdO1xuXG4gICAgY29uc3QgYnVtcGVyU3F1YXNoID0gTWF0aC5taW4oMC42OCwgY3J1c2ggKiAoYnVtcGVyQ2ZnLnN0cm9rZU0gPiAwLjEgPyAwLjYyIDogMC4xMikpO1xuICAgIGNvbnN0IGJhcnJpZXJTcXVhc2ggPSBNYXRoLm1pbigwLjU4LCBjcnVzaCAqIChiYXJyaWVyQ2ZnLnN0cm9rZU0gPiAwLjEgPyAwLjUyIDogMC4wNCkpO1xuXG4gICAgdGhpcy5idW1wZXJTcHJpdGUuc2V0U2NhbGUoXG4gICAgICAwLjI1ICogdGhpcy53b3JsZFNjYWxlICogKDEgLSBidW1wZXJTcXVhc2gpLFxuICAgICAgMC4yNSAqIHRoaXMud29ybGRTY2FsZSAqICgxICsgYnVtcGVyU3F1YXNoICogMC4xOClcbiAgICApO1xuICAgIHRoaXMuYmFycmllclNwcml0ZS5zZXRTY2FsZShcbiAgICAgIDAuNjYgKiB0aGlzLndvcmxkU2NhbGUgKiAoMSAtIGJhcnJpZXJTcXVhc2gpLFxuICAgICAgMC42NiAqIHRoaXMud29ybGRTY2FsZSAqICgxICsgYmFycmllclNxdWFzaCAqIDAuMTIpXG4gICAgKTtcblxuICAgIC8vIEFkdmFuY2UgcG9kIGZvcndhcmQgaW50byB0aGUgY3J1c2hpbmcgem9uZSBwcm9wb3J0aW9uYWwgdG8gYWN0dWFsIHN0cm9rZVxuICAgIGNvbnN0IG1heFZpc3VhbFRyYXZlbCA9IChidW1wZXJDZmcuc3Ryb2tlTSArIGJhcnJpZXJDZmcuc3Ryb2tlTSkgKiA0MiAqIHRoaXMud29ybGRTY2FsZTtcbiAgICBjb25zdCBjdXJyZW50VHJhdmVsID0gY3J1c2ggKiBtYXhWaXN1YWxUcmF2ZWw7XG4gICAgY29uc3QgZm9yY2VSYXRpbyA9IHNhbXBsZS5mb3JjZU4gLyBNYXRoLm1heCgxLCBzdW1tYXJ5LmZyYWN0dXJlTGltaXROKTtcblxuICAgIC8vIFN1YnRsZSBwaXRjaC11cCAmIGNhbWVyYSBzaGFrZSBwcm9wb3J0aW9uYWwgdG8gaW5zdGFudGFuZW91cyBkZWNlbGVyYXRpb24gZm9yY2VcbiAgICB0aGlzLnNoYWtlSW50ZW5zaXR5ID0gTWF0aC5taW4oMTQsIGZvcmNlUmF0aW8gKiA1LjUpO1xuICAgIGNvbnN0IHBpdGNoID0gLU1hdGgubWluKDAuMTQsIGZvcmNlUmF0aW8gKiAwLjA2NSkgKiBNYXRoLnNpbih1ICogTWF0aC5QSSk7XG4gICAgdGhpcy5wb2RDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5pbXBhY3RDb250YWN0WCArIGN1cnJlbnRUcmF2ZWwsIHRoaXMudHJhY2tZKTtcbiAgICB0aGlzLnBvZENvbnRhaW5lci5zZXRSb3RhdGlvbihwaXRjaCk7XG5cbiAgICAvLyBEcmF3IGludGVybmFsIGFpcmJhZyBpbmZsYXRpb24gaW5zaWRlIGNvY2twaXRcbiAgICB0aGlzLmRyYXdBaXJiYWcodSk7XG5cbiAgICAvLyBFZ2cgc3RyZXNzIC8gZnJhY3R1cmUgdHJhbnNpdGlvbiFcbiAgICBpZiAoZm9yY2VSYXRpbyA+IDEuMCAmJiAhdGhpcy5pbXBhY3RDcmFja2VkU2Z4UGxheWVkKSB7XG4gICAgICB0aGlzLmltcGFjdENyYWNrZWRTZnhQbGF5ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5lZ2dTcHJpdGUuc2V0RnJhbWUoMik7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjcmFjaycsIDAuOTUpO1xuICAgICAgdGhpcy5yZWRGbGFzaEFscGhhID0gMC40MjtcbiAgICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSAxNjtcbiAgICAgIHRoaXMuc3Bhd25EZWJyaXModGhpcy5wb2RDb250YWluZXIueCArIDYgKiB0aGlzLndvcmxkU2NhbGUsIHRoaXMudHJhY2tZIC0gNjIgKiB0aGlzLndvcmxkU2NhbGUsIDI0LCB0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGZvcmNlUmF0aW8gPiAwLjg1ICYmICF0aGlzLmltcGFjdENyYWNrZWRTZnhQbGF5ZWQpIHtcbiAgICAgIHRoaXMuZWdnU3ByaXRlLnNldEZyYW1lKDEpO1xuICAgIH1cblxuICAgIC8vIFRyYWNrIGxpdmUgcGVhayBzbyBmYXJcbiAgICBsZXQgbGl2ZVBlYWsgPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNhbXBsZUlkeDsgaSsrKSB7XG4gICAgICBpZiAoc3VtbWFyeS5zYW1wbGVzW2ldLmZvcmNlTiA+IGxpdmVQZWFrKSBsaXZlUGVhayA9IHN1bW1hcnkuc2FtcGxlc1tpXS5mb3JjZU47XG4gICAgfVxuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uVGVsZW1ldHJ5VXBkYXRlKFxuICAgICAgc3VtbWFyeS5zYW1wbGVzLFxuICAgICAgdGhpcy5wcmV2aW91c1NhbXBsZXMsXG4gICAgICBzYW1wbGVJZHggKyAxLFxuICAgICAgc2FtcGxlLnNwZWVkTXMsXG4gICAgICBzYW1wbGUudE1zLFxuICAgICAgbGl2ZVBlYWssXG4gICAgICBzdW1tYXJ5LmltcHVsc2VOcyxcbiAgICAgIHN1bW1hcnkuZnJhY3R1cmVMaW1pdE4sXG4gICAgICBudWxsXG4gICAgKTtcblxuICAgIGlmICh1ID49IDEgJiYgIXRoaXMucmVzdWx0VHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLnJlc3VsdFRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLmVnZ1Nwcml0ZS5zZXRGcmFtZShzdW1tYXJ5LmVnZ1N0YXRlKTtcblxuICAgICAgaWYgKHN1bW1hcnkucGFzc2VkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3Bhc3NfY2hpbWUnLCAwLjg1KTtcbiAgICAgICAgdGhpcy5wYXNzZWRDb3VudCsrO1xuICAgICAgICBjb25zdCBtYXJnaW4gPSBNYXRoLm1heCgwLCBNYXRoLnJvdW5kKHN1bW1hcnkuZnJhY3R1cmVMaW1pdE4gLSBzdW1tYXJ5LnBlYWtGb3JjZU4pKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxMDAgKyBNYXRoLnJvdW5kKG1hcmdpbiAqIDAuMik7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLmltcGFjdENyYWNrZWRTZnhQbGF5ZWQpIHtcbiAgICAgICAgdGhpcy5pbXBhY3RDcmFja2VkU2Z4UGxheWVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY3JhY2snLCAwLjk1KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uVGVsZW1ldHJ5VXBkYXRlKFxuICAgICAgICBzdW1tYXJ5LnNhbXBsZXMsXG4gICAgICAgIHRoaXMucHJldmlvdXNTYW1wbGVzLFxuICAgICAgICBzdW1tYXJ5LnNhbXBsZXMubGVuZ3RoLFxuICAgICAgICAwLFxuICAgICAgICBzdW1tYXJ5LmR1cmF0aW9uTXMsXG4gICAgICAgIHN1bW1hcnkucGVha0ZvcmNlTixcbiAgICAgICAgc3VtbWFyeS5pbXB1bHNlTnMsXG4gICAgICAgIHN1bW1hcnkuZnJhY3R1cmVMaW1pdE4sXG4gICAgICAgIHN1bW1hcnkucGFzc2VkXG4gICAgICApO1xuXG4gICAgICB0aGlzLnNldFBoYXNlKCdyZXN1bHQnKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlc3VsdChzdW1tYXJ5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBaXJiYWcodTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYWlyYmFnR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmxvYWRvdXQuYWlyYmFnID09PSAnbm9uZScpIHJldHVybjtcbiAgICBjb25zdCBpbmZsYXRlID0gUGhhc2VyLk1hdGguQ2xhbXAoKHUgLSAwLjA0KSAvIDAuMTQsIDAsIDEpO1xuICAgIGlmIChpbmZsYXRlIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IGlzRHVhbCA9IHRoaXMubG9hZG91dC5haXJiYWcgPT09ICdkdWFsJztcbiAgICBjb25zdCByID0gKGlzRHVhbCA/IDI3IDogMjEpICogdGhpcy53b3JsZFNjYWxlICogaW5mbGF0ZTtcbiAgICBjb25zdCBjeCA9IDIyICogdGhpcy53b3JsZFNjYWxlO1xuICAgIGNvbnN0IGN5ID0gLTU4ICogdGhpcy53b3JsZFNjYWxlO1xuXG4gICAgZy5maWxsU3R5bGUoaXNEdWFsID8gMHhmZWYwOGEgOiAweGY4ZmFmYywgMC43OCk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgcik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgwZjE3MmEsIDAuNjUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG4gICAgaWYgKGlzRHVhbCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNik7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggLSA1ICogdGhpcy53b3JsZFNjYWxlLCBjeSAtIDQgKiB0aGlzLndvcmxkU2NhbGUsIHIgKiAwLjU1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcGVlZExpbmVzKHNwZWVkTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnNwZWVkTGluZXNHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNwZWVkTXMgLSAxMikgLyAyMiwgMC4zLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGZhY2MxNSwgMC4zMiAqIGludGVuc2l0eSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGx5ID0gdGhpcy50cmFja1kgLSAoMTggKyBpICogMTYpICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgY29uc3QgbHggPSB0aGlzLnBvZFggLSAoOTAgKyAoKGkgKiA1MyArIHRoaXMucnVuRWxhcHNlZCAqIDkwMCkgJSAxODApKSAqIHRoaXMud29ybGRTY2FsZTtcbiAgICAgIGNvbnN0IGxlbiA9ICg0NSArIGkgKiAxNCkgKiB0aGlzLndvcmxkU2NhbGUgKiBpbnRlbnNpdHk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8obHgsIGx5KTtcbiAgICAgIGcubGluZVRvKGx4IC0gbGVuLCBseSk7XG4gICAgICBnLnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhbWVyYVJpZ0luZGljYXRvcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucmVjTGVkR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGJsaW5rT24gPSBNYXRoLmZsb29yKHRoaXMucmVjQmxpbmtUaW1lciAqIDIuNSkgJSAyID09PSAwIHx8IHRoaXMucGhhc2UgPT09ICdpbXBhY3QnO1xuICAgIGNvbnN0IGNhbVggPSB0aGlzLmNhbWVyYVJpZ1Nwcml0ZS54ICsgOCAqIHRoaXMud29ybGRTY2FsZTtcbiAgICBjb25zdCBjYW1ZID0gdGhpcy5jYW1lcmFSaWdTcHJpdGUueSAtIDExOCAqIHRoaXMud29ybGRTY2FsZTtcblxuICAgIGlmIChibGlua09uKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGVmNDQ0NCwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY2FtWCwgY2FtWSwgNC41ICogdGhpcy53b3JsZFNjYWxlKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZWY0NDQ0LCAwLjI1KTtcbiAgICAgIGcuZmlsbENpcmNsZShjYW1YLCBjYW1ZLCAxMCAqIHRoaXMud29ybGRTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGhpZ2gtc3BlZWQgb3B0aWNhbCB0cmFja2luZyBiZWFtIHRvd2FyZCB0aGUgcG9kIGR1cmluZyBsYXVuY2gvaW1wYWN0XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdydW5uaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnaW1wYWN0Jykge1xuICAgICAgY29uc3QgbGVuc1ggPSB0aGlzLmNhbWVyYVJpZ1Nwcml0ZS54ICsgMzYgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBjb25zdCBsZW5zWSA9IHRoaXMuY2FtZXJhUmlnU3ByaXRlLnkgLSAxMDIgKiB0aGlzLndvcmxkU2NhbGU7XG4gICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4ZWY0NDQ0LCAwLjI4KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhsZW5zWCwgbGVuc1kpO1xuICAgICAgZy5saW5lVG8odGhpcy5wb2RDb250YWluZXIueCwgdGhpcy50cmFja1kgLSA1MiAqIHRoaXMud29ybGRTY2FsZSk7XG4gICAgICBnLnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EZWJyaXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGlzRWdnOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IGlzRWdnXG4gICAgICA/IFsweGZmZmZmZiwgMHhmZWYwOGEsIDB4ZmFjYzE1LCAweGUyZThmMF1cbiAgICAgIDogdGhpcy5sb2Fkb3V0LmJhcnJpZXIgPT09ICdkZWVwX2ZvYW0nXG4gICAgICA/IFsweGY5NzMxNiwgMHhmYWNjMTUsIDB4MzM0MTU1LCAweGZkZTA0N11cbiAgICAgIDogWzB4ZmFjYzE1LCAweDk0YTNiOCwgMHgzMzQxNTUsIDB4ZmVmMDhhXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLU1hdGguUEkgKiAwLjk1LCAtTWF0aC5QSSAqIDAuMDgpO1xuICAgICAgY29uc3Qgc3BkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDgwLCAyOTApICogdGhpcy53b3JsZFNjYWxlO1xuICAgICAgdGhpcy5kZWJyaXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGQgLSA0MCAqIHRoaXMud29ybGRTY2FsZSxcbiAgICAgICAgc2l6ZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMuNSwgaXNFZ2cgPyA3LjUgOiA2LjUpICogdGhpcy53b3JsZFNjYWxlLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNzUsIDEuNTUpLFxuICAgICAgICByb3Q6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICAgIHZyb3Q6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNiwgNiksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURlYnJpcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZnhHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZ3Jhdml0eSA9IDQyMCAqIHRoaXMud29ybGRTY2FsZTtcbiAgICBjb25zdCB0aW1lU2NhbGUgPSB0aGlzLnBoYXNlID09PSAnaW1wYWN0JyA/IDAuNDUgOiAxLjA7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5kZWJyaXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmRlYnJpc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdCAqIHRpbWVTY2FsZTtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuZGVicmlzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IGdyYXZpdHkgKiBkdCAqIHRpbWVTY2FsZTtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQgKiB0aW1lU2NhbGU7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0ICogdGltZVNjYWxlO1xuICAgICAgaWYgKHAueSA+IHRoaXMudHJhY2tZIC0gMikge1xuICAgICAgICBwLnkgPSB0aGlzLnRyYWNrWSAtIDI7XG4gICAgICAgIHAudnkgKj0gLTAuMzU7XG4gICAgICAgIHAudnggKj0gMC43O1xuICAgICAgfVxuICAgICAgcC5hbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBwLmFscGhhKTtcbiAgICAgIGcuZmlsbFJlY3QocC54IC0gcC5zaXplICogMC41LCBwLnkgLSBwLnNpemUgKiAwLjUsIHAuc2l6ZSwgcC5zaXplICogMC44NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFBbmRPdmVybGF5cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gU21vb3RoIHpvb20gJiBjYW1lcmEgd2FycC9zaGFrZVxuICAgIGNvbnN0IHRhcmdldFpvb20gPSB0aGlzLnBoYXNlID09PSAnaW1wYWN0JyA/IHRoaXMuY2FtZXJhVGFyZ2V0Wm9vbSA6IDEuMTg7XG4gICAgdGhpcy5jYW1lcmFab29tID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY2FtZXJhWm9vbSwgdGFyZ2V0Wm9vbSwgTWF0aC5taW4oMSwgZHQgKiA0LjUpKTtcblxuICAgIHRoaXMuc2hha2VJbnRlbnNpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlSW50ZW5zaXR5IC0gZHQgKiAxOCk7XG4gICAgY29uc3Qgc3ggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLnNoYWtlSW50ZW5zaXR5O1xuICAgIGNvbnN0IHN5ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zaGFrZUludGVuc2l0eTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20odGhpcy5jYW1lcmFab29tKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbih0aGlzLmNhbWVyYUZvY3VzWCArIHN4LCB0aGlzLmNhbWVyYUZvY3VzWSArIHN5KTtcblxuICAgIC8vIFNjcmVlbiBmbGFzaGVzICYgc2xvdy1tbyBjYWxpYnJhdGlvbiB2aWV3ZmluZGVyIGJyYWNrZXRzXG4gICAgdGhpcy5yZWRGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5yZWRGbGFzaEFscGhhIC0gZHQgKiAxLjQpO1xuICAgIHRoaXMud2hpdGVGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy53aGl0ZUZsYXNoQWxwaGEgLSBkdCAqIDIuMik7XG5cbiAgICBjb25zdCBvZyA9IHRoaXMub3ZlcmxheUdyYXBoaWNzO1xuICAgIG9nLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5yZWRGbGFzaEFscGhhID4gMC4wMSkge1xuICAgICAgb2cuZmlsbFN0eWxlKDB4ZWY0NDQ0LCB0aGlzLnJlZEZsYXNoQWxwaGEpO1xuICAgICAgb2cuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfVxuICAgIGlmICh0aGlzLndoaXRlRmxhc2hBbHBoYSA+IDAuMDEpIHtcbiAgICAgIG9nLmZpbGxTdHlsZSgweGZmZmZmZiwgdGhpcy53aGl0ZUZsYXNoQWxwaGEpO1xuICAgICAgb2cuZmlsbFJlY3QoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfVxuXG4gICAgLy8gRHJhbWF0aWMgc2xvdy1tb3Rpb24gaGlnaC1zcGVlZCBjYW1lcmEgZnJhbWUgYnJhY2tldHNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2ltcGFjdCcpIHtcbiAgICAgIGNvbnN0IG0gPSAyMjtcbiAgICAgIGNvbnN0IGJMZW4gPSAyODtcbiAgICAgIG9nLmxpbmVTdHlsZSgyLjUsIDB4ZmFjYzE1LCAwLjg1KTtcbiAgICAgIC8vIFRvcC1sZWZ0LCB0b3AtcmlnaHQsIGJvdHRvbS1sZWZ0LCBib3R0b20tcmlnaHQgYnJhY2tldHNcbiAgICAgIG9nLmJlZ2luUGF0aCgpO1xuICAgICAgb2cubW92ZVRvKG0sIG0gKyBiTGVuKTsgb2cubGluZVRvKG0sIG0pOyBvZy5saW5lVG8obSArIGJMZW4sIG0pO1xuICAgICAgb2cubW92ZVRvKHRoaXMudmlld1cgLSBtIC0gYkxlbiwgbSk7IG9nLmxpbmVUbyh0aGlzLnZpZXdXIC0gbSwgbSk7IG9nLmxpbmVUbyh0aGlzLnZpZXdXIC0gbSwgbSArIGJMZW4pO1xuICAgICAgb2cubW92ZVRvKG0sIHRoaXMudmlld0ggLSBtIC0gYkxlbik7IG9nLmxpbmVUbyhtLCB0aGlzLnZpZXdIIC0gbSk7IG9nLmxpbmVUbyhtICsgYkxlbiwgdGhpcy52aWV3SCAtIG0pO1xuICAgICAgb2cubW92ZVRvKHRoaXMudmlld1cgLSBtIC0gYkxlbiwgdGhpcy52aWV3SCAtIG0pOyBvZy5saW5lVG8odGhpcy52aWV3VyAtIG0sIHRoaXMudmlld0ggLSBtKTsgb2cubGluZVRvKHRoaXMudmlld1cgLSBtLCB0aGlzLnZpZXdIIC0gbSAtIGJMZW4pO1xuICAgICAgb2cuc3Ryb2tlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgQWlyYmFnQ29uZmlnLCBCYXJyaWVyQ29uZmlnLCBCdW1wZXJDb25maWcsIFNjZW5hcmlvQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCVU1QRVJTOiBSZWNvcmQ8QnVtcGVyQ29uZmlnWydpZCddLCBCdW1wZXJDb25maWc+ID0ge1xuICBzdGVlbDoge1xuICAgIGlkOiAnc3RlZWwnLFxuICAgIG5hbWU6ICdSaWdpZCBTdGVlbCBSYW0nLFxuICAgIHNob3J0TmFtZTogJ1JpZ2lkIFN0ZWVsJyxcbiAgICBmcmFtZTogMCxcbiAgICBjb3N0OiAwLFxuICAgIG1hc3NLZzogMi41LFxuICAgIHN0cm9rZU06IDAuMDYsXG4gICAgcGxhdGVhdU46IDY1MDAsXG4gICAgc3RpZmZuZXNzOiA5NTAwMCxcbiAgICBkYW1waW5nOiAxMjAsXG4gICAgdGFnOiAnNmNtIFx1MDBCNyBSaWdpZCcsXG4gIH0sXG4gIGhvbmV5Y29tYjoge1xuICAgIGlkOiAnaG9uZXljb21iJyxcbiAgICBuYW1lOiAnSG9uZXljb21iIEFsbG95JyxcbiAgICBzaG9ydE5hbWU6ICdIb25leWNvbWInLFxuICAgIGZyYW1lOiAxLFxuICAgIGNvc3Q6IDEyMCxcbiAgICBtYXNzS2c6IDEuNSxcbiAgICBzdHJva2VNOiAwLjUyLFxuICAgIHBsYXRlYXVOOiAxNTUwLFxuICAgIHN0aWZmbmVzczogNDIwMCxcbiAgICBkYW1waW5nOiAxODAsXG4gICAgdGFnOiAnNTJjbSBcdTAwQjcgQ3J1c2gnLFxuICB9LFxuICBjYXJib246IHtcbiAgICBpZDogJ2NhcmJvbicsXG4gICAgbmFtZTogJ1Byb2dyZXNzaXZlIENhcmJvbicsXG4gICAgc2hvcnROYW1lOiAnQ2FyYm9uIENvbmUnLFxuICAgIGZyYW1lOiAyLFxuICAgIGNvc3Q6IDIxMCxcbiAgICBtYXNzS2c6IDEuMCxcbiAgICBzdHJva2VNOiAwLjg1LFxuICAgIHBsYXRlYXVOOiAxMzUwLFxuICAgIHN0aWZmbmVzczogMzAwMCxcbiAgICBkYW1waW5nOiAyMjAsXG4gICAgdGFnOiAnODVjbSBcdTAwQjcgTXVsdGktU3RhZ2UnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEFJUkJBR1M6IFJlY29yZDxBaXJiYWdDb25maWdbJ2lkJ10sIEFpcmJhZ0NvbmZpZz4gPSB7XG4gIG5vbmU6IHtcbiAgICBpZDogJ25vbmUnLFxuICAgIG5hbWU6ICdObyBBaXJiYWcnLFxuICAgIHNob3J0TmFtZTogJ05vbmUnLFxuICAgIGNvc3Q6IDAsXG4gICAgbWFzc0tnOiAwLFxuICAgIGN1c2hpb25NczogMCxcbiAgICBwZWFrUmVkdWN0aW9uOiAwLFxuICAgIG92ZXJyaWRlQm9udXM6IDAuMDgsXG4gICAgdGFnOiAnMG1zIFx1MDBCNyBEaXJlY3QnLFxuICB9LFxuICBzdGFuZGFyZDoge1xuICAgIGlkOiAnc3RhbmRhcmQnLFxuICAgIG5hbWU6ICdOeWxvbiBBaXJiYWcnLFxuICAgIHNob3J0TmFtZTogJ055bG9uIEJhZycsXG4gICAgY29zdDogOTAsXG4gICAgbWFzc0tnOiAwLjUsXG4gICAgY3VzaGlvbk1zOiAyNCxcbiAgICBwZWFrUmVkdWN0aW9uOiAwLjE2LFxuICAgIG92ZXJyaWRlQm9udXM6IDAuMTQsXG4gICAgdGFnOiAnKzI0bXMgXHUwMEI3IEN1c2hpb24nLFxuICB9LFxuICBkdWFsOiB7XG4gICAgaWQ6ICdkdWFsJyxcbiAgICBuYW1lOiAnRHVhbC1TdGFnZSBDdXNoaW9uJyxcbiAgICBzaG9ydE5hbWU6ICdEdWFsLVN0YWdlJyxcbiAgICBjb3N0OiAxNzAsXG4gICAgbWFzc0tnOiAwLjgsXG4gICAgY3VzaGlvbk1zOiA0MixcbiAgICBwZWFrUmVkdWN0aW9uOiAwLjI0LFxuICAgIG92ZXJyaWRlQm9udXM6IDAuMjAsXG4gICAgdGFnOiAnKzQybXMgXHUwMEI3IEFkYXB0aXZlJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBCQVJSSUVSUzogUmVjb3JkPEJhcnJpZXJDb25maWdbJ2lkJ10sIEJhcnJpZXJDb25maWc+ID0ge1xuICBjb25jcmV0ZToge1xuICAgIGlkOiAnY29uY3JldGUnLFxuICAgIG5hbWU6ICdDb25jcmV0ZSBXYWxsJyxcbiAgICBzaG9ydE5hbWU6ICdDb25jcmV0ZScsXG4gICAgZnJhbWU6IDAsXG4gICAgZmxpcFg6IGZhbHNlLFxuICAgIGNvc3Q6IDAsXG4gICAgc3Ryb2tlTTogMC4wNCxcbiAgICBwbGF0ZWF1TjogOTUwMCxcbiAgICBzdGlmZm5lc3M6IDE0MDAwMCxcbiAgICBkYW1waW5nOiAxMDAsXG4gICAgdGFnOiAnNGNtIFx1MDBCNyBTb2xpZCcsXG4gIH0sXG4gIG1lZGl1bV9mb2FtOiB7XG4gICAgaWQ6ICdtZWRpdW1fZm9hbScsXG4gICAgbmFtZTogJ01lZGl1bSBGb2FtIEJsb2NrJyxcbiAgICBzaG9ydE5hbWU6ICdNZWQgRm9hbScsXG4gICAgZnJhbWU6IDEsXG4gICAgZmxpcFg6IHRydWUsXG4gICAgY29zdDogMTAwLFxuICAgIHN0cm9rZU06IDAuNjUsXG4gICAgcGxhdGVhdU46IDE0NTAsXG4gICAgc3RpZmZuZXNzOiAzNDAwLFxuICAgIGRhbXBpbmc6IDE5MCxcbiAgICB0YWc6ICc2NWNtIFx1MDBCNyBGb2FtJyxcbiAgfSxcbiAgZGVlcF9mb2FtOiB7XG4gICAgaWQ6ICdkZWVwX2ZvYW0nLFxuICAgIG5hbWU6ICdEZWVwIE11bHRpLUZvYW0nLFxuICAgIHNob3J0TmFtZTogJ0RlZXAgRm9hbScsXG4gICAgZnJhbWU6IDIsXG4gICAgZmxpcFg6IHRydWUsXG4gICAgY29zdDogMTkwLFxuICAgIHN0cm9rZU06IDEuMTUsXG4gICAgcGxhdGVhdU46IDEyMDAsXG4gICAgc3RpZmZuZXNzOiAyNDAwLFxuICAgIGRhbXBpbmc6IDI0MCxcbiAgICB0YWc6ICcxMTVjbSBcdTAwQjcgU3RlcHBlZCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb0NvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd0ZXN0XzAxJyxcbiAgICBpbmRleDogMCxcbiAgICBuYW1lOiAnVGVzdCAwMSBcdTAwQjcgSGlnaHdheSBCYXNlbGluZScsXG4gICAgc2hvcnROYW1lOiAnMDEgXHUwMEI3IEJhc2VsaW5lJyxcbiAgICBzcGVlZE1zOiAyMCxcbiAgICBiYXNlTWFzc0tnOiA2LFxuICAgIGZyYWN0dXJlTGltaXROOiAyMDAwLFxuICAgIGJ1ZGdldDogMjYwLFxuICAgIGJhcnJpZXJTaGlmdDogZmFsc2UsXG4gICAgc2hpZnRUeXBlOiAnbm9uZScsXG4gICAgZGVzY3JpcHRpb246ICdFeHRlbmQgY29sbGlzaW9uIHRpbWUgXHUwMzk0dCB3aXRoIGNydXNoYWJsZSB6b25lcyB0byBrZWVwIHBlYWsgZm9yY2UgYmVsb3cgMiwwMDAgTi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0ZXN0XzAyJyxcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnVGVzdCAwMiBcdTAwQjcgRXhwcmVzcyBTaGlmdCcsXG4gICAgc2hvcnROYW1lOiAnMDIgXHUwMEI3IFNoaWZ0JyxcbiAgICBzcGVlZE1zOiAyNCxcbiAgICBiYXNlTWFzc0tnOiA3LjUsXG4gICAgZnJhY3R1cmVMaW1pdE46IDIyMDAsXG4gICAgYnVkZ2V0OiAzNTAsXG4gICAgYmFycmllclNoaWZ0OiB0cnVlLFxuICAgIHNoaWZ0VHlwZTogJ2FkdmFuY2UnLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaGVyIHNwZWVkISBXYXRjaCBmb3IgYSBtaWQtcnVuIEJBUlJJRVIgU0hJRlQgYW5kIGhpdCBPVkVSUklERSBpbiB0aGUgd2luZG93LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rlc3RfMDMnLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdUZXN0IDAzIFx1MDBCNyBIZWF2eSBDYXJnbyBQb2QnLFxuICAgIHNob3J0TmFtZTogJzAzIFx1MDBCNyBIZWF2eScsXG4gICAgc3BlZWRNczogMjYsXG4gICAgYmFzZU1hc3NLZzogOS41LFxuICAgIGZyYWN0dXJlTGltaXROOiAyNDAwLFxuICAgIGJ1ZGdldDogNDQwLFxuICAgIGJhcnJpZXJTaGlmdDogdHJ1ZSxcbiAgICBzaGlmdFR5cGU6ICdzdGlmZmVuJyxcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXZpZXIgcG9kIGluY3JlYXNlcyBpbXB1bHNlIFx1MDM5NHAgPSBtXHUwMEI3dlx1MjA4MC4gQmFycmllciBjb21wcmVzc2VzIG1pZC1ydW4hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGVzdF8wNCcsXG4gICAgaW5kZXg6IDMsXG4gICAgbmFtZTogJ1Rlc3QgMDQgXHUwMEI3IEF1dG9iYWhuIEV4dHJlbWUnLFxuICAgIHNob3J0TmFtZTogJzA0IFx1MDBCNyBFeHRyZW1lJyxcbiAgICBzcGVlZE1zOiAzMSxcbiAgICBiYXNlTWFzc0tnOiAxMC41LFxuICAgIGZyYWN0dXJlTGltaXROOiAyNjUwLFxuICAgIGJ1ZGdldDogNTcwLFxuICAgIGJhcnJpZXJTaGlmdDogdHJ1ZSxcbiAgICBzaGlmdFR5cGU6ICdib3RoJyxcbiAgICBkZXNjcmlwdGlvbjogJ01heGltdW0gaGlnaHdheSBtb21lbnR1bSEgQ29tYmluZSBmdWxsIG11bHRpLXN0YWdlIGNydW1wbGUgem9uZXMgKyBvdmVycmlkZSB0aW1pbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FuZGJveCcsXG4gICAgaW5kZXg6IDQsXG4gICAgbmFtZTogJ0ZyZWUgTGFiIFx1MDBCNyBTYW5kYm94JyxcbiAgICBzaG9ydE5hbWU6ICdGcmVlIExhYicsXG4gICAgc3BlZWRNczogMjIsXG4gICAgYmFzZU1hc3NLZzogNyxcbiAgICBmcmFjdHVyZUxpbWl0TjogMjAwMCxcbiAgICBidWRnZXQ6IDk5OTksXG4gICAgYmFycmllclNoaWZ0OiBmYWxzZSxcbiAgICBzaGlmdFR5cGU6ICdhZHZhbmNlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0V4cGVyaW1lbnQgZnJlZWx5IHdpdGggc3BlZWQsIG1hc3MsIGZyYWN0dXJlIGxpbWl0LCBhbmQgY3J1bXBsZSBjb21iaW5hdGlvbnMuJyxcbiAgICBpc1NhbmRib3g6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQlVNUEVSX0xJU1Q6IEJ1bXBlckNvbmZpZ1tdID0gW0JVTVBFUlMuc3RlZWwsIEJVTVBFUlMuaG9uZXljb21iLCBCVU1QRVJTLmNhcmJvbl07XG5leHBvcnQgY29uc3QgQUlSQkFHX0xJU1Q6IEFpcmJhZ0NvbmZpZ1tdID0gW0FJUkJBR1Mubm9uZSwgQUlSQkFHUy5zdGFuZGFyZCwgQUlSQkFHUy5kdWFsXTtcbmV4cG9ydCBjb25zdCBCQVJSSUVSX0xJU1Q6IEJhcnJpZXJDb25maWdbXSA9IFtCQVJSSUVSUy5jb25jcmV0ZSwgQkFSUklFUlMubWVkaXVtX2ZvYW0sIEJBUlJJRVJTLmRlZXBfZm9hbV07XG4iLCAiaW1wb3J0IHsgQUlSQkFHUywgQkFSUklFUlMsIEJVTVBFUlMgfSBmcm9tICcuL2NvbmZpZyc7XG5pbXBvcnQgeyBJbXBhY3RTdW1tYXJ5LCBMb2Fkb3V0U3RhdGUsIFNjZW5hcmlvQ29uZmlnLCBUZWxlbWV0cnlTYW1wbGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTaW11bGF0aW9uSW5wdXQge1xuICBsb2Fkb3V0OiBMb2Fkb3V0U3RhdGU7XG4gIHNwZWVkTXM6IG51bWJlcjtcbiAgYmFzZU1hc3NLZzogbnVtYmVyO1xuICBmcmFjdHVyZUxpbWl0TjogbnVtYmVyO1xuICBiYXJyaWVyU2hpZnRlZDogYm9vbGVhbjtcbiAgc2hpZnRUeXBlOiBTY2VuYXJpb0NvbmZpZ1snc2hpZnRUeXBlJ107XG4gIG92ZXJyaWRlU3VjY2VzczogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBEZXRlcm1pbmlzdGljIHJlYWwtdGltZSBzcHJpbmctZGFtcGVyIC8gcGxhc3RpYy1jcnVzaCBpbXBhY3QgcGh5c2ljcyBlbmdpbmUuXG4gKiBFbmZvcmNlcyBib3RoIHRoZSBXb3JrLUVuZXJneSBUaGVvcmVtIChXID0gXHUyMjJCIEYgZHggPSBcdTAwQkQgbSB2MFx1MDBCMikgYW5kIHRoZVxuICogSW1wdWxzZS1Nb21lbnR1bSBUaGVvcmVtIChKID0gXHUyMjJCIEYgZHQgPSBcdTAzOTRwID0gbSAqIHYwKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVJbXBhY3RTaW11bGF0aW9uKGlucHV0OiBTaW11bGF0aW9uSW5wdXQpOiBJbXBhY3RTdW1tYXJ5IHtcbiAgY29uc3QgYnVtcGVyID0gQlVNUEVSU1tpbnB1dC5sb2Fkb3V0LmJ1bXBlcl07XG4gIGNvbnN0IGFpcmJhZyA9IEFJUkJBR1NbaW5wdXQubG9hZG91dC5haXJiYWddO1xuICBjb25zdCBiYXJyaWVyID0gQkFSUklFUlNbaW5wdXQubG9hZG91dC5iYXJyaWVyXTtcblxuICBjb25zdCB0b3RhbE1hc3NLZyA9IGlucHV0LmJhc2VNYXNzS2cgKyBidW1wZXIubWFzc0tnICsgYWlyYmFnLm1hc3NLZztcbiAgY29uc3QgdjAgPSBNYXRoLm1heCg1LCBpbnB1dC5zcGVlZE1zKTtcbiAgY29uc3QgdGFyZ2V0SW1wdWxzZSA9IHRvdGFsTWFzc0tnICogdjA7XG4gIGNvbnN0IGtpbmV0aWNFbmVyZ3kgPSAwLjUgKiB0b3RhbE1hc3NLZyAqIHYwICogdjA7XG5cbiAgLy8gQmFycmllciBzaGlmdCBwZW5hbHR5OiBpZiBhIG1pZC1ydW4gc2hpZnQgc3RpZmZlbnMvY29tcHJlc3NlcyB0aGUgYmFycmllciwgc3Ryb2tlIGRyb3BzXG4gIGNvbnN0IHNoaWZ0U3Ryb2tlRmFjdG9yID1cbiAgICBpbnB1dC5iYXJyaWVyU2hpZnRlZCAmJiAoaW5wdXQuc2hpZnRUeXBlID09PSAnc3RpZmZlbicgfHwgaW5wdXQuc2hpZnRUeXBlID09PSAnYm90aCcpXG4gICAgICA/IDAuODRcbiAgICAgIDogaW5wdXQuYmFycmllclNoaWZ0ZWQgJiYgaW5wdXQuc2hpZnRUeXBlID09PSAnYWR2YW5jZSdcbiAgICAgID8gMC45MlxuICAgICAgOiAxLjA7XG5cbiAgLy8gRWZmZWN0aXZlIGNydXNoIHN0cm9rZXMgKG1ldGVycylcbiAgY29uc3QgYmFycmllclN0cm9rZSA9IGJhcnJpZXIuc3Ryb2tlTSAqIHNoaWZ0U3Ryb2tlRmFjdG9yO1xuICBjb25zdCBidW1wZXJTdHJva2UgPSBidW1wZXIuc3Ryb2tlTTtcbiAgLy8gQWlyYmFnIGFkZHMgaW50ZXJuYWwgZGVjZWxlcmF0aW9uIHRyYXZlbCBmb3IgdGhlIGVnZyBpbnNpZGUgdGhlIGNvY2twaXRcbiAgY29uc3QgYWlyYmFnU3Ryb2tlID0gKGFpcmJhZy5jdXNoaW9uTXMgLyAxMDAwKSAqIHYwICogMC41MjtcbiAgY29uc3QgYmFzZVN0cm9rZSA9IE1hdGgubWF4KDAuMDYsIGJhcnJpZXJTdHJva2UgKyBidW1wZXJTdHJva2UgKyBhaXJiYWdTdHJva2UpO1xuXG4gIC8vIElmIHRoZSBwbGF5ZXIgbmFpbGVkIHRoZSBtaWQtcnVuIG92ZXJyaWRlLCByZXRyby1kYW1wZXJzICsgcHJlLWluZmxhdGVkIGFpcmJhZ1xuICAvLyBleHRlbmQgZWZmZWN0aXZlIGRlY2VsZXJhdGlvbiB0cmF2ZWwgYW5kIHNtb290aCBwZWFrcy5cbiAgY29uc3QgZWZmZWN0aXZlU3Ryb2tlID0gYmFzZVN0cm9rZSAqIChpbnB1dC5vdmVycmlkZVN1Y2Nlc3MgPyAxICsgYWlyYmFnLm92ZXJyaWRlQm9udXMgOiAxLjApO1xuXG4gIC8vIElkZWFsIGNvbnN0YW50LWZvcmNlIGRlY2VsZXJhdGlvbiBvdmVyIGVmZmVjdGl2ZVN0cm9rZTogRl9pZGVhbCA9IEVfayAvIGRcbiAgY29uc3QgaWRlYWxBdmdGb3JjZSA9IGtpbmV0aWNFbmVyZ3kgLyBlZmZlY3RpdmVTdHJva2U7XG5cbiAgLy8gUHJvZ3Jlc3NpdmUgY3J1c2ggY3VydmUgc2hhcGUgZGVwZW5kcyBvbiB3aGV0aGVyIHdlIGhhdmUgc29mdCBjcnVzaGFibGUgc3RhZ2VzXG4gIGNvbnN0IGhhc1NvZnRTdGFnZSA9IGJ1bXBlci5zdHJva2VNID4gMC4yIHx8IGJhcnJpZXIuc3Ryb2tlTSA+IDAuMjtcbiAgY29uc3QgcGxhdGVhdVJhdGlvID0gaGFzU29mdFN0YWdlID8gMS4xMiAtIGFpcmJhZy5wZWFrUmVkdWN0aW9uICogMC4zNSA6IDEuNTU7XG4gIGNvbnN0IHRhcmdldFBsYXRlYXUgPSBNYXRoLm1heChpZGVhbEF2Z0ZvcmNlICogcGxhdGVhdVJhdGlvLCBNYXRoLm1pbihidW1wZXIucGxhdGVhdU4sIGJhcnJpZXIucGxhdGVhdU4pICogMC43Mik7XG5cbiAgLy8gRml4ZWQtdGltZXN0ZXAgaW50ZWdyYXRpb24gKGR0ID0gMC4wMDAyNXMgPSAwLjI1bXMpXG4gIGNvbnN0IGR0ID0gMC4wMDAyNTtcbiAgbGV0IHQgPSAwO1xuICBsZXQgeCA9IDA7XG4gIGxldCB2ID0gdjA7XG4gIGxldCBib3R0b21lZE91dCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd1NhbXBsZXM6IEFycmF5PHsgdE1zOiBudW1iZXI7IGZvcmNlTjogbnVtYmVyOyBzcGVlZE1zOiBudW1iZXI7IHg6IG51bWJlciB9PiA9IFtdO1xuICByYXdTYW1wbGVzLnB1c2goeyB0TXM6IDAsIGZvcmNlTjogMCwgc3BlZWRNczogdjAsIHg6IDAgfSk7XG5cbiAgY29uc3QgbWF4U3RlcHMgPSAyNjAwO1xuICBmb3IgKGxldCBzdGVwID0gMTsgc3RlcCA8PSBtYXhTdGVwcyAmJiB2ID4gMC4wMjsgc3RlcCsrKSB7XG4gICAgdCA9IHN0ZXAgKiBkdDtcbiAgICBjb25zdCB1ID0geCAvIGVmZmVjdGl2ZVN0cm9rZTtcblxuICAgIGxldCBmb3JjZU46IG51bWJlcjtcbiAgICBpZiAodSA8PSAxLjApIHtcbiAgICAgIC8vIFNtb290aCByYW1wLWluIC0+IHByb2dyZXNzaXZlIGNydXNoIHBsYXRlYXVcbiAgICAgIGNvbnN0IHJhbXBJbiA9IE1hdGgubWluKDEsIHUgLyAwLjEyKTtcbiAgICAgIGNvbnN0IHNoYXBlID0gaGFzU29mdFN0YWdlXG4gICAgICAgID8gMC44OCArIDAuMjIgKiBNYXRoLnNpbihNYXRoLm1pbigxLCB1KSAqIE1hdGguUEkpXG4gICAgICAgIDogMS4wICsgMC40NSAqIHU7XG4gICAgICBmb3JjZU4gPSB0YXJnZXRQbGF0ZWF1ICogcmFtcEluICogc2hhcGU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEJvdHRvbWVkIG91dCBpbnRvIHJpZ2lkIGJhY2tpbmcgd2FsbCAtPiBzaGFycCBmb3JjZSBzcGlrZSFcbiAgICAgIGJvdHRvbWVkT3V0ID0gdHJ1ZTtcbiAgICAgIGNvbnN0IG92ZXJzaG9vdCA9IHggLSBlZmZlY3RpdmVTdHJva2U7XG4gICAgICBjb25zdCBrUmlnaWQgPSAxODAwMDAgKyB0b3RhbE1hc3NLZyAqIDQwMDA7XG4gICAgICBjb25zdCBjUmlnaWQgPSAxNDAwO1xuICAgICAgZm9yY2VOID0gdGFyZ2V0UGxhdGVhdSArIGtSaWdpZCAqIG92ZXJzaG9vdCArIGNSaWdpZCAqIHY7XG4gICAgfVxuXG4gICAgY29uc3QgYWNjZWwgPSBmb3JjZU4gLyB0b3RhbE1hc3NLZztcbiAgICB2ID0gTWF0aC5tYXgoMCwgdiAtIGFjY2VsICogZHQpO1xuICAgIHggKz0gdiAqIGR0O1xuXG4gICAgcmF3U2FtcGxlcy5wdXNoKHtcbiAgICAgIHRNczogdCAqIDEwMDAsXG4gICAgICBmb3JjZU4sXG4gICAgICBzcGVlZE1zOiB2LFxuICAgICAgeCxcbiAgICB9KTtcbiAgfVxuXG4gIGNvbnN0IGVuZFRpbWVNcyA9IHJhd1NhbXBsZXNbcmF3U2FtcGxlcy5sZW5ndGggLSAxXS50TXM7XG4gIHJhd1NhbXBsZXMucHVzaCh7IHRNczogZW5kVGltZU1zICsgMi41LCBmb3JjZU46IDAsIHNwZWVkTXM6IDAsIHggfSk7XG5cbiAgLy8gRXhhY3QgaW1wdWxzZSBjb25zZXJ2YXRpb24gY2hlY2sgSiA9IFx1MjIyQiBGIGR0ID0gbSAqIHYwXG4gIGxldCBpbnRlZ3JhdGVkSW1wdWxzZSA9IDA7XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgcmF3U2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGR0U2VjID0gKHJhd1NhbXBsZXNbaV0udE1zIC0gcmF3U2FtcGxlc1tpIC0gMV0udE1zKSAvIDEwMDA7XG4gICAgaW50ZWdyYXRlZEltcHVsc2UgKz0gMC41ICogKHJhd1NhbXBsZXNbaV0uZm9yY2VOICsgcmF3U2FtcGxlc1tpIC0gMV0uZm9yY2VOKSAqIGR0U2VjO1xuICB9XG4gIGNvbnN0IGltcHVsc2VDb3JyZWN0aW9uID0gaW50ZWdyYXRlZEltcHVsc2UgPiAxID8gdGFyZ2V0SW1wdWxzZSAvIGludGVncmF0ZWRJbXB1bHNlIDogMTtcblxuICBjb25zdCB0YXJnZXRDb3VudCA9IDEyMDtcbiAgY29uc3Qgc2FtcGxlczogVGVsZW1ldHJ5U2FtcGxlW10gPSBbXTtcbiAgbGV0IHBlYWtGb3JjZU4gPSAwO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0Q291bnQ7IGkrKykge1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWluKFxuICAgICAgcmF3U2FtcGxlcy5sZW5ndGggLSAxLFxuICAgICAgTWF0aC5yb3VuZCgoaSAvICh0YXJnZXRDb3VudCAtIDEpKSAqIChyYXdTYW1wbGVzLmxlbmd0aCAtIDEpKVxuICAgICk7XG4gICAgY29uc3QgcyA9IHJhd1NhbXBsZXNbaWR4XTtcbiAgICBjb25zdCBjb3JyZWN0ZWRGb3JjZSA9IHMuZm9yY2VOICogaW1wdWxzZUNvcnJlY3Rpb247XG4gICAgaWYgKGNvcnJlY3RlZEZvcmNlID4gcGVha0ZvcmNlTikgcGVha0ZvcmNlTiA9IGNvcnJlY3RlZEZvcmNlO1xuICAgIHNhbXBsZXMucHVzaCh7XG4gICAgICB0TXM6IHMudE1zLFxuICAgICAgZm9yY2VOOiBjb3JyZWN0ZWRGb3JjZSxcbiAgICAgIHNwZWVkTXM6IHMuc3BlZWRNcyxcbiAgICAgIGNvbXByZXNzaW9uUmF0aW86IE1hdGgubWluKDEsIHMueCAvIE1hdGgubWF4KDAuMDUsIGVmZmVjdGl2ZVN0cm9rZSkpLFxuICAgIH0pO1xuICB9XG5cbiAgZm9yIChjb25zdCBzIG9mIHJhd1NhbXBsZXMpIHtcbiAgICBjb25zdCBmID0gcy5mb3JjZU4gKiBpbXB1bHNlQ29ycmVjdGlvbjtcbiAgICBpZiAoZiA+IHBlYWtGb3JjZU4pIHBlYWtGb3JjZU4gPSBmO1xuICB9XG5cbiAgY29uc3QgZHVyYXRpb25NcyA9IE1hdGgubWF4KDYsIGVuZFRpbWVNcyk7XG4gIGNvbnN0IGF2Z0ZvcmNlTiA9IHRhcmdldEltcHVsc2UgLyAoZHVyYXRpb25NcyAvIDEwMDApO1xuICBjb25zdCBwYXNzZWQgPSBwZWFrRm9yY2VOIDw9IGlucHV0LmZyYWN0dXJlTGltaXROO1xuXG4gIGxldCBlZ2dTdGF0ZTogMCB8IDEgfCAyID0gMDtcbiAgaWYgKCFwYXNzZWQpIHtcbiAgICBlZ2dTdGF0ZSA9IDI7XG4gIH0gZWxzZSBpZiAocGVha0ZvcmNlTiA+IGlucHV0LmZyYWN0dXJlTGltaXROICogMC44OCkge1xuICAgIGVnZ1N0YXRlID0gMTtcbiAgfVxuXG4gIGxldCBpbnNpZ2h0OiBzdHJpbmc7XG4gIGlmIChwYXNzZWQpIHtcbiAgICBjb25zdCBtYXJnaW5QY3QgPSBNYXRoLnJvdW5kKCgoaW5wdXQuZnJhY3R1cmVMaW1pdE4gLSBwZWFrRm9yY2VOKSAvIGlucHV0LmZyYWN0dXJlTGltaXROKSAqIDEwMCk7XG4gICAgaWYgKGlucHV0Lm92ZXJyaWRlU3VjY2Vzcykge1xuICAgICAgaW5zaWdodCA9IGBDbHV0Y2ggb3ZlcnJpZGUhIEV4dGVuZGVkIFx1MDM5NHQgdG8gJHtkdXJhdGlvbk1zLnRvRml4ZWQoMCl9IG1zLCBrZWVwaW5nIHBlYWsgZm9yY2UgJHttYXJnaW5QY3R9JSBiZWxvdyBsaW1pdC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBpbnNpZ2h0ID0gYENydW1wbGUgem9uZXMgc3RyZXRjaGVkIFx1MDM5NHQgdG8gJHtkdXJhdGlvbk1zLnRvRml4ZWQoMCl9IG1zIFx1MjAxNCBzYW1lIGltcHVsc2UgKCR7dGFyZ2V0SW1wdWxzZS50b0ZpeGVkKDApfSBOXHUwMEI3cyksIHNhZmVseSAke21hcmdpblBjdH0lIHVuZGVyIGxpbWl0IWA7XG4gICAgfVxuICB9IGVsc2UgaWYgKGJvdHRvbWVkT3V0KSB7XG4gICAgaW5zaWdodCA9IGBDcnVtcGxlIHpvbmUgYm90dG9tZWQgb3V0IGF0ICR7ZHVyYXRpb25Ncy50b0ZpeGVkKDApfSBtcyEgQWRkIGRlZXBlciBmb2FtIG9yIGEgbG9uZ2VyIGJ1bXBlciB0byBleHRlbmQgXHUwMzk0dC5gO1xuICB9IGVsc2Uge1xuICAgIGluc2lnaHQgPSBgSW1wYWN0IGxhc3RlZCBvbmx5ICR7ZHVyYXRpb25Ncy50b0ZpeGVkKDApfSBtcyBcdTIwMTQgdG9vIHN0aWZmISBQZWFrIGZvcmNlIGhpdCAke01hdGgucm91bmQocGVha0ZvcmNlTikudG9Mb2NhbGVTdHJpbmcoKX0gTiAobGltaXQgJHtpbnB1dC5mcmFjdHVyZUxpbWl0Ti50b0xvY2FsZVN0cmluZygpfSBOKS5gO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBwYXNzZWQsXG4gICAgcGVha0ZvcmNlTixcbiAgICBmcmFjdHVyZUxpbWl0TjogaW5wdXQuZnJhY3R1cmVMaW1pdE4sXG4gICAgZHVyYXRpb25NcyxcbiAgICBpbXB1bHNlTnM6IHRhcmdldEltcHVsc2UsXG4gICAgYXZnRm9yY2VOLFxuICAgIGxhdW5jaFNwZWVkTXM6IHYwLFxuICAgIHRvdGFsTWFzc0tnLFxuICAgIG92ZXJyaWRlU3VjY2VzczogaW5wdXQub3ZlcnJpZGVTdWNjZXNzLFxuICAgIGJhcnJpZXJTaGlmdGVkOiBpbnB1dC5iYXJyaWVyU2hpZnRlZCxcbiAgICBib3R0b21lZE91dCxcbiAgICBlZ2dTdGF0ZSxcbiAgICBpbnNpZ2h0LFxuICAgIHNhbXBsZXMsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMb2Fkb3V0Q29zdChsb2Fkb3V0OiBMb2Fkb3V0U3RhdGUpOiBudW1iZXIge1xuICByZXR1cm4gKFxuICAgIEJVTVBFUlNbbG9hZG91dC5idW1wZXJdLmNvc3QgK1xuICAgIEFJUkJBR1NbbG9hZG91dC5haXJiYWddLmNvc3QgK1xuICAgIEJBUlJJRVJTW2xvYWRvdXQuYmFycmllcl0uY29zdFxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TG9hZG91dFRvdGFsTWFzcyhiYXNlTWFzc0tnOiBudW1iZXIsIGxvYWRvdXQ6IExvYWRvdXRTdGF0ZSk6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIoKGJhc2VNYXNzS2cgKyBCVU1QRVJTW2xvYWRvdXQuYnVtcGVyXS5tYXNzS2cgKyBBSVJCQUdTW2xvYWRvdXQuYWlyYmFnXS5tYXNzS2cpLnRvRml4ZWQoMSkpO1xufVxuIiwgImltcG9ydCB7IFRlbGVtZXRyeVNhbXBsZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBGb3JjZUdyYXBoUmVuZGVyU3RhdGUge1xuICBzYW1wbGVzOiBUZWxlbWV0cnlTYW1wbGVbXTtcbiAgcHJldmlvdXNTYW1wbGVzOiBUZWxlbWV0cnlTYW1wbGVbXSB8IG51bGw7XG4gIHByb2dyZXNzSW5kZXg6IG51bWJlcjsgLy8gSG93IG1hbnkgc2FtcGxlcyB0byByZXZlYWwgKDAuLnNhbXBsZXMubGVuZ3RoKVxuICBmcmFjdHVyZUxpbWl0TjogbnVtYmVyO1xuICBpbXB1bHNlTnM6IG51bWJlcjtcbiAgcGVha0ZvcmNlTjogbnVtYmVyO1xuICBwYXNzZWQ6IGJvb2xlYW4gfCBudWxsO1xufVxuXG5leHBvcnQgY2xhc3MgRm9yY2VHcmFwaCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZSBmb3IgRm9yY2VHcmFwaCcpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihzdGF0ZTogRm9yY2VHcmFwaFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IGNzc1cgPSBNYXRoLm1heCgyMjAsIE1hdGgucm91bmQocmVjdC53aWR0aCB8fCAzMDApKTtcbiAgICBjb25zdCBjc3NIID0gTWF0aC5tYXgoMTEwLCBNYXRoLnJvdW5kKHJlY3QuaGVpZ2h0IHx8IDE1MCkpO1xuXG4gICAgaWYgKHRoaXMuY2FudmFzLndpZHRoICE9PSBNYXRoLnJvdW5kKGNzc1cgKiBkcHIpIHx8IHRoaXMuY2FudmFzLmhlaWdodCAhPT0gTWF0aC5yb3VuZChjc3NIICogZHByKSkge1xuICAgICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKGNzc1cgKiBkcHIpO1xuICAgICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChjc3NIICogZHByKTtcbiAgICB9XG5cbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZShkcHIsIGRwcik7XG5cbiAgICAvLyBDbGVhciB3aXRoIG1hdHRlIGxhYiBjb25zb2xlIGRhcmsgYmFja2dyb3VuZFxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzBmMTQxOSc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIGNzc1csIGNzc0gpO1xuXG4gICAgY29uc3QgcGFkTCA9IDQ0O1xuICAgIGNvbnN0IHBhZFIgPSAyNDtcbiAgICBjb25zdCBwYWRUID0gMTg7XG4gICAgY29uc3QgcGFkQiA9IDI0O1xuICAgIGNvbnN0IHBsb3RXID0gY3NzVyAtIHBhZEwgLSBwYWRSO1xuICAgIGNvbnN0IHBsb3RIID0gY3NzSCAtIHBhZFQgLSBwYWRCO1xuXG4gICAgLy8gRGV0ZXJtaW5lIFkgJiBYIGF4aXMgc2NhbGVzIGNsZWFubHlcbiAgICBjb25zdCBtYXhTYW1wbGVGb3JjZSA9IE1hdGgubWF4KFxuICAgICAgc3RhdGUuZnJhY3R1cmVMaW1pdE4gKiAxLjM1LFxuICAgICAgc3RhdGUucGVha0ZvcmNlTiAqIDEuMTIsXG4gICAgICAuLi4oc3RhdGUucHJldmlvdXNTYW1wbGVzID8gc3RhdGUucHJldmlvdXNTYW1wbGVzLm1hcCgocykgPT4gcy5mb3JjZU4gKiAxLjA1KSA6IFswXSlcbiAgICApO1xuICAgIGNvbnN0IHlNYXggPSBNYXRoLmNlaWwobWF4U2FtcGxlRm9yY2UgLyA1MDApICogNTAwO1xuXG4gICAgY29uc3QgbGFzdFQgPSBzdGF0ZS5zYW1wbGVzLmxlbmd0aCA+IDAgPyBzdGF0ZS5zYW1wbGVzW3N0YXRlLnNhbXBsZXMubGVuZ3RoIC0gMV0udE1zIDogMTAwO1xuICAgIGNvbnN0IHByZXZMYXN0VCA9XG4gICAgICBzdGF0ZS5wcmV2aW91c1NhbXBsZXMgJiYgc3RhdGUucHJldmlvdXNTYW1wbGVzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBzdGF0ZS5wcmV2aW91c1NhbXBsZXNbc3RhdGUucHJldmlvdXNTYW1wbGVzLmxlbmd0aCAtIDFdLnRNc1xuICAgICAgICA6IDA7XG4gICAgY29uc3QgeE1heCA9IE1hdGgubWF4KDEwMCwgTWF0aC5jZWlsKE1hdGgubWF4KGxhc3RULCBwcmV2TGFzdFQpIC8gMjApICogMjApO1xuXG4gICAgY29uc3QgdG9YID0gKHRNczogbnVtYmVyKSA9PiBwYWRMICsgKHRNcyAvIHhNYXgpICogcGxvdFc7XG4gICAgY29uc3QgdG9ZID0gKGZOOiBudW1iZXIpID0+IHBhZFQgKyBwbG90SCAtIChNYXRoLm1pbihmTiwgeU1heCkgLyB5TWF4KSAqIHBsb3RIO1xuXG4gICAgLy8gQ2FsaWJyYXRpb24gZ3JpZCBsaW5lc1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCB5U3RlcHMgPSA0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHlTdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB5ID0gcGFkVCArIChwbG90SCAqIGkpIC8geVN0ZXBzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhwYWRMLCB5KTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCB5KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY29uc3QgdmFsID0gTWF0aC5yb3VuZCh5TWF4ICogKDEgLSBpIC8geVN0ZXBzKSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgICAgY3R4LmZvbnQgPSAnMTBweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KHZhbCA+PSAxMDAwID8gYCR7KHZhbCAvIDEwMDApLnRvRml4ZWQoMSl9a2AgOiBgJHt2YWx9YCwgcGFkTCAtIDYsIHkpO1xuICAgIH1cblxuICAgIGNvbnN0IHhTdGVwcyA9IDQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0geFN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSBwYWRMICsgKHBsb3RXICogaSkgLyB4U3RlcHM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIHBhZFQpO1xuICAgICAgY3R4LmxpbmVUbyh4LCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCB0VmFsID0gTWF0aC5yb3VuZCgoeE1heCAqIGkpIC8geFN0ZXBzKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgICBjdHguZm9udCA9ICcxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgY3R4LmZpbGxUZXh0KGAke3RWYWx9bXNgLCB4LCBwYWRUICsgcGxvdEggKyA2KTtcbiAgICB9XG5cbiAgICAvLyBQcmV2aW91cyBydW4gZ2hvc3QgY3VydmUgKGZvciB2aXN1YWwgXHUwMzk0dCBjb21wYXJpc29uISlcbiAgICBpZiAoc3RhdGUucHJldmlvdXNTYW1wbGVzICYmIHN0YXRlLnByZXZpb3VzU2FtcGxlcy5sZW5ndGggPiAxKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4zNiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgM10pO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgc3RhdGUucHJldmlvdXNTYW1wbGVzLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBweCA9IHRvWChzLnRNcyk7XG4gICAgICAgIGNvbnN0IHB5ID0gdG9ZKHMuZm9yY2VOKTtcbiAgICAgICAgaWYgKGlkeCA9PT0gMCkgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH0pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBIb3Jpem9udGFsIGRhc2hlZCBGcmFjdHVyZSBMaW1pdCBsaW5lXG4gICAgY29uc3QgbGltaXRZID0gdG9ZKHN0YXRlLmZyYWN0dXJlTGltaXROKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNiwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHBhZEwsIGxpbWl0WSk7XG4gICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIGxpbWl0WSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBMaW1pdCBsYWJlbCBwaWxsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICBjdHguZm9udCA9ICdib2xkIDEwcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdib3R0b20nO1xuICAgIGN0eC5maWxsVGV4dChgRlJBQ1RVUkUgTElNSVQgJHtzdGF0ZS5mcmFjdHVyZUxpbWl0Tn0gTmAsIHBhZEwgKyBwbG90VyAtIDIsIE1hdGgubWF4KHBhZFQgKyAxMCwgbGltaXRZIC0gMykpO1xuXG4gICAgLy8gQ3VycmVudCBhY3RpdmUgZm9yY2UgY3VydmUgKyBzaGFkZWQgSW1wdWxzZSBhcmVhIChKID0gXHUyMjJCRiBkdClcbiAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKHN0YXRlLnNhbXBsZXMubGVuZ3RoLCBNYXRoLm1heCgwLCBzdGF0ZS5wcm9ncmVzc0luZGV4KSk7XG4gICAgaWYgKGNvdW50ID4gMSkge1xuICAgICAgY29uc3QgZXhjZWVkZWQgPSBzdGF0ZS5zYW1wbGVzLnNsaWNlKDAsIGNvdW50KS5zb21lKChzKSA9PiBzLmZvcmNlTiA+IHN0YXRlLmZyYWN0dXJlTGltaXROKTtcbiAgICAgIGNvbnN0IHN0cm9rZUNvbG9yID0gZXhjZWVkZWQgPyAnI2Y5NzMxNicgOiAnI2ZhY2MxNSc7XG4gICAgICBjb25zdCBmaWxsVG9wID0gZXhjZWVkZWQgPyAncmdiYSgyMzksIDY4LCA2OCwgMC4zNCknIDogJ3JnYmEoMjUwLCAyMDQsIDIxLCAwLjMwKSc7XG4gICAgICBjb25zdCBmaWxsQm90ID0gZXhjZWVkZWQgPyAncmdiYSgyMzksIDY4LCA2OCwgMC4wNSknIDogJ3JnYmEoMjUwLCAyMDQsIDIxLCAwLjA0KSc7XG5cbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGZpbGxUb3ApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgZmlsbEJvdCk7XG5cbiAgICAgIC8vIFNoYWRlZCBhcmVhIHVuZGVyIGN1cnZlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRvWChzdGF0ZS5zYW1wbGVzWzBdLnRNcyksIHBhZFQgKyBwbG90SCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY3R4LmxpbmVUbyh0b1goc3RhdGUuc2FtcGxlc1tpXS50TXMpLCB0b1koc3RhdGUuc2FtcGxlc1tpXS5mb3JjZU4pKTtcbiAgICAgIH1cbiAgICAgIGN0eC5saW5lVG8odG9YKHN0YXRlLnNhbXBsZXNbY291bnQgLSAxXS50TXMpLCBwYWRUICsgcGxvdEgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBDdXJ2ZSBzdHJva2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBjb25zdCBweCA9IHRvWChzdGF0ZS5zYW1wbGVzW2ldLnRNcyk7XG4gICAgICAgIGNvbnN0IHB5ID0gdG9ZKHN0YXRlLnNhbXBsZXNbaV0uZm9yY2VOKTtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2VDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjQ7XG4gICAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAvLyBQZWFrIG1hcmtlciBkb3RcbiAgICAgIGxldCBwZWFrSWR4ID0gMDtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgICBpZiAoc3RhdGUuc2FtcGxlc1tpXS5mb3JjZU4gPiBzdGF0ZS5zYW1wbGVzW3BlYWtJZHhdLmZvcmNlTikgcGVha0lkeCA9IGk7XG4gICAgICB9XG4gICAgICBjb25zdCBwZWFrUyA9IHN0YXRlLnNhbXBsZXNbcGVha0lkeF07XG4gICAgICBjb25zdCBwZWFrWCA9IHRvWChwZWFrUy50TXMpO1xuICAgICAgY29uc3QgcGVha1kgPSB0b1kocGVha1MuZm9yY2VOKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwZWFrUy5mb3JjZU4gPiBzdGF0ZS5mcmFjdHVyZUxpbWl0TiA/ICcjZWY0NDQ0JyA6ICcjMjJjNTVlJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocGVha1gsIHBlYWtZLCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwZjE0MTknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gSW1wdWxzZSBhcmVhIGxhYmVsIGluc2lkZSBzaGFkZWQgem9uZVxuICAgICAgaWYgKGNvdW50ID4gMjApIHtcbiAgICAgICAgY29uc3QgbWlkUyA9IHN0YXRlLnNhbXBsZXNbTWF0aC5mbG9vcihjb3VudCAqIDAuNDUpXTtcbiAgICAgICAgY29uc3QgbGFiZWxYID0gTWF0aC5taW4ocGFkTCArIHBsb3RXIC0gNTQsIE1hdGgubWF4KHBhZEwgKyA0NiwgdG9YKG1pZFMudE1zKSkpO1xuICAgICAgICBjb25zdCBsYWJlbFkgPSBwYWRUICsgcGxvdEggLSAxMjtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuODUpJztcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KGBKID0gJHtNYXRoLnJvdW5kKHN0YXRlLmltcHVsc2VOcyl9IE5cdTAwQjdzYCwgbGFiZWxYLCBsYWJlbFkpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC42NSknO1xuICAgICAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgIGN0eC5maWxsVGV4dCgnQVdBSVRJTkcgSU1QQUNUIFRFTEVNRVRSWS4uLicsIHBhZEwgKyBwbG90VyAvIDIsIHBhZFQgKyBwbG90SCAvIDIpO1xuICAgIH1cblxuICAgIC8vIEF4ZXMgYm9yZGVyXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjI2LCAyMzIsIDI0MCwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8ocGFkTCwgcGFkVCk7XG4gICAgY3R4LmxpbmVUbyhwYWRMLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5saW5lVG8ocGFkTCArIHBsb3RXLCBwYWRUICsgcGxvdEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFktYXhpcyB1bml0IGhlYWRlclxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMHB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgIGN0eC5maWxsVGV4dCgnRk9SQ0UgKE4pJywgcGFkTCArIDQsIDMpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IEFJUkJBR19MSVNULCBCQVJSSUVSX0xJU1QsIEJVTVBFUl9MSVNULCBTQ0VOQVJJT1MgfSBmcm9tICcuLi9jb25maWcnO1xuaW1wb3J0IHsgZ2V0TG9hZG91dENvc3QsIGdldExvYWRvdXRUb3RhbE1hc3MgfSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IExhYlNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0xhYlNjZW5lJztcbmltcG9ydCB7XG4gIEFpcmJhZ0lkLFxuICBCYXJyaWVySWQsXG4gIEJ1bXBlcklkLFxuICBHYW1lUGhhc2UsXG4gIEltcGFjdFN1bW1hcnksXG4gIFNhdmVEYXRhLFxuICBUZWxlbWV0cnlTYW1wbGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEZvcmNlR3JhcGggfSBmcm9tICcuL0ZvcmNlR3JhcGgnO1xuXG5leHBvcnQgY2xhc3MgTGFiVUkge1xuICBwcml2YXRlIHNjZW5lOiBMYWJTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBvblNhdmU6IChkYXRhOiBTYXZlRGF0YSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBncmFwaDogRm9yY2VHcmFwaDtcblxuICAvLyBSb290IERPTSBub2Rlc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NlbmFyaW9UYWJzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ1ZGdldFJlYWRvdXRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW1wdWxzZVRhcmdldEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGRlc2lnbkRyYXdlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnVtcGVyR3JvdXBFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYWlyYmFnR3JvdXBFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYmFycmllckdyb3VwRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNhbmRib3hDb250cm9sc0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY2VuYXJpb0Rlc2NFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbGF1bmNoQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvdW50ZG93bkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaGlmdEJhbm5lckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBvdmVycmlkZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0ZWxlbWV0cnlQYW5lbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFNwZWVkRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXREdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0UGVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0SW1wdWxzZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzbG9tb0JhZGdlRWw6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVzdWx0Q2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVzdWx0VmVyZGljdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXN1bHRJbnNpZ2h0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc3VsdE1ldHJpY3NFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmV0cnlCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG5leHRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHNjZW5lOiBMYWJTY2VuZSxcbiAgICBhdWRpbzogQXVkaW9NYW5hZ2VyLFxuICAgIHNhdmVEYXRhOiBTYXZlRGF0YSxcbiAgICBvblNhdmU6IChkYXRhOiBTYXZlRGF0YSkgPT4gdm9pZFxuICApIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlRGF0YTtcbiAgICB0aGlzLm9uU2F2ZSA9IG9uU2F2ZTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yZXEoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5yZXEoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaHVkVG9wID0gdGhpcy5yZXEoJ2h1ZC10b3AnKTtcbiAgICB0aGlzLnNjZW5hcmlvVGFic0VsID0gdGhpcy5yZXEoJ3NjZW5hcmlvLXRhYnMnKTtcbiAgICB0aGlzLmJ1ZGdldFJlYWRvdXRFbCA9IHRoaXMucmVxKCdodWQtYnVkZ2V0Jyk7XG4gICAgdGhpcy5pbXB1bHNlVGFyZ2V0RWwgPSB0aGlzLnJlcSgnaHVkLWltcHVsc2UnKTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJlcSgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuZGVzaWduRHJhd2VyID0gdGhpcy5yZXEoJ2Rlc2lnbi1kcmF3ZXInKTtcbiAgICB0aGlzLmJ1bXBlckdyb3VwRWwgPSB0aGlzLnJlcSgnZ3JvdXAtYnVtcGVyJyk7XG4gICAgdGhpcy5haXJiYWdHcm91cEVsID0gdGhpcy5yZXEoJ2dyb3VwLWFpcmJhZycpO1xuICAgIHRoaXMuYmFycmllckdyb3VwRWwgPSB0aGlzLnJlcSgnZ3JvdXAtYmFycmllcicpO1xuICAgIHRoaXMuc2FuZGJveENvbnRyb2xzRWwgPSB0aGlzLnJlcSgnc2FuZGJveC1jb250cm9scycpO1xuICAgIHRoaXMuc2NlbmFyaW9EZXNjRWwgPSB0aGlzLnJlcSgnc2NlbmFyaW8tZGVzYycpO1xuICAgIHRoaXMubGF1bmNoQnRuID0gdGhpcy5yZXEoJ2J0bi1sYXVuY2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY291bnRkb3duRWwgPSB0aGlzLnJlcSgnY291bnRkb3duLWJhZGdlJyk7XG4gICAgdGhpcy5zaGlmdEJhbm5lckVsID0gdGhpcy5yZXEoJ3NoaWZ0LWJhbm5lcicpO1xuICAgIHRoaXMub3ZlcnJpZGVCdG4gPSB0aGlzLnJlcSgnYnRuLW92ZXJyaWRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRlbGVtZXRyeVBhbmVsID0gdGhpcy5yZXEoJ3RlbGVtZXRyeS1wYW5lbCcpO1xuICAgIHRoaXMuc3RhdFNwZWVkRWwgPSB0aGlzLnJlcSgnc3RhdC1zcGVlZCcpO1xuICAgIHRoaXMuc3RhdER0RWwgPSB0aGlzLnJlcSgnc3RhdC1kdCcpO1xuICAgIHRoaXMuc3RhdFBlYWtFbCA9IHRoaXMucmVxKCdzdGF0LXBlYWsnKTtcbiAgICB0aGlzLnN0YXRJbXB1bHNlRWwgPSB0aGlzLnJlcSgnc3RhdC1pbXB1bHNlJyk7XG4gICAgdGhpcy5zbG9tb0JhZGdlRWwgPSB0aGlzLnJlcSgnc2xvbW8tYmFkZ2UnKTtcblxuICAgIHRoaXMucmVzdWx0Q2FyZCA9IHRoaXMucmVxKCdyZXN1bHQtY2FyZCcpO1xuICAgIHRoaXMucmVzdWx0VmVyZGljdEVsID0gdGhpcy5yZXEoJ3Jlc3VsdC12ZXJkaWN0Jyk7XG4gICAgdGhpcy5yZXN1bHRJbnNpZ2h0RWwgPSB0aGlzLnJlcSgncmVzdWx0LWluc2lnaHQnKTtcbiAgICB0aGlzLnJlc3VsdE1ldHJpY3NFbCA9IHRoaXMucmVxKCdyZXN1bHQtbWV0cmljcycpO1xuICAgIHRoaXMucmV0cnlCdG4gPSB0aGlzLnJlcSgnYnRuLXJldHJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5uZXh0QnRuID0gdGhpcy5yZXEoJ2J0bi1uZXh0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICBjb25zdCBncmFwaENhbnZhcyA9IHRoaXMucmVxKCdmb3JjZS1ncmFwaC1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLmdyYXBoID0gbmV3IEZvcmNlR3JhcGgoZ3JhcGhDYW52YXMpO1xuXG4gICAgdGhpcy5idWlsZFN0YXRpY0NvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIHRoaXMuc3luY0FsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgVUkgZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NlbmVSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdFTlRFUiBDUkFTSCBMQUInO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YSA9IGRhdGE7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChkYXRhLm11dGVkKTtcbiAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5yZW5kZXJTY2VuYXJpb1RhYnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0aWNDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlclNjZW5hcmlvVGFicygpO1xuXG4gICAgLy8gQnVtcGVyIGJ1dHRvbnNcbiAgICB0aGlzLmJ1bXBlckdyb3VwRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBiIG9mIEJVTVBFUl9MSVNUKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NvbXAtYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmlkID0gYi5pZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJjb21wLW5hbWVcIj4ke2Iuc2hvcnROYW1lfTwvc3Bhbj48c3BhbiBjbGFzcz1cImNvbXAtbWV0YVwiPiR7Yi50YWd9IFx1MDBCNyAke2IuY29zdCA9PT0gMCA/ICdGUkVFJyA6ICckJyArIGIuY29zdH08L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0TG9hZG91dCh7IGJ1bXBlcjogYi5pZCBhcyBCdW1wZXJJZCB9KTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYnVtcGVyR3JvdXBFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cblxuICAgIC8vIEFpcmJhZyBidXR0b25zXG4gICAgdGhpcy5haXJiYWdHcm91cEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYSBvZiBBSVJCQUdfTElTVCkge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjb21wLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5pZCA9IGEuaWQ7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY29tcC1uYW1lXCI+JHthLnNob3J0TmFtZX08L3NwYW4+PHNwYW4gY2xhc3M9XCJjb21wLW1ldGFcIj4ke2EudGFnfSBcdTAwQjcgJHthLmNvc3QgPT09IDAgPyAnRlJFRScgOiAnJCcgKyBhLmNvc3R9PC9zcGFuPmA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnNjZW5lLnNldExvYWRvdXQoeyBhaXJiYWc6IGEuaWQgYXMgQWlyYmFnSWQgfSk7XG4gICAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmFpcmJhZ0dyb3VwRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBCYXJyaWVyIGJ1dHRvbnNcbiAgICB0aGlzLmJhcnJpZXJHcm91cEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgYmFyIG9mIEJBUlJJRVJfTElTVCkge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjb21wLWJ0bic7XG4gICAgICBidG4uZGF0YXNldC5pZCA9IGJhci5pZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJjb21wLW5hbWVcIj4ke2Jhci5zaG9ydE5hbWV9PC9zcGFuPjxzcGFuIGNsYXNzPVwiY29tcC1tZXRhXCI+JHtiYXIudGFnfSBcdTAwQjcgJHtiYXIuY29zdCA9PT0gMCA/ICdGUkVFJyA6ICckJyArIGJhci5jb3N0fTwvc3Bhbj5gO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zY2VuZS5zZXRMb2Fkb3V0KHsgYmFycmllcjogYmFyLmlkIGFzIEJhcnJpZXJJZCB9KTtcbiAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmFycmllckdyb3VwRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICAvLyBTYW5kYm94IHNsaWRlcnNcbiAgICBjb25zdCBzcGVlZFNsaWRlciA9IHRoaXMucmVxKCdzYi1zcGVlZCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3QgbWFzc1NsaWRlciA9IHRoaXMucmVxKCdzYi1tYXNzJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICBjb25zdCBsaW1pdFNsaWRlciA9IHRoaXMucmVxKCdzYi1saW1pdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgY29uc3Qgc2hpZnRDaGVjayA9IHRoaXMucmVxKCdzYi1zaGlmdCcpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG5cbiAgICBjb25zdCB1cGRhdGVTYW5kYm94ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zZXRTYW5kYm94UGFyYW1zKHtcbiAgICAgICAgc3BlZWRNczogTnVtYmVyKHNwZWVkU2xpZGVyLnZhbHVlKSxcbiAgICAgICAgYmFzZU1hc3NLZzogTnVtYmVyKG1hc3NTbGlkZXIudmFsdWUpLFxuICAgICAgICBmcmFjdHVyZUxpbWl0TjogTnVtYmVyKGxpbWl0U2xpZGVyLnZhbHVlKSxcbiAgICAgICAgYmFycmllclNoaWZ0OiBzaGlmdENoZWNrLmNoZWNrZWQsXG4gICAgICB9KTtcbiAgICAgIHRoaXMucmVxKCdzYi1zcGVlZC12YWwnKS50ZXh0Q29udGVudCA9IGAke3NwZWVkU2xpZGVyLnZhbHVlfSBtL3NgO1xuICAgICAgdGhpcy5yZXEoJ3NiLW1hc3MtdmFsJykudGV4dENvbnRlbnQgPSBgJHttYXNzU2xpZGVyLnZhbHVlfSBrZ2A7XG4gICAgICB0aGlzLnJlcSgnc2ItbGltaXQtdmFsJykudGV4dENvbnRlbnQgPSBgJHtsaW1pdFNsaWRlci52YWx1ZX0gTmA7XG4gICAgICB0aGlzLnN5bmNIZWFkZXJSZWFkb3V0cygpO1xuICAgIH07XG5cbiAgICBzcGVlZFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHVwZGF0ZVNhbmRib3gpO1xuICAgIG1hc3NTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCB1cGRhdGVTYW5kYm94KTtcbiAgICBsaW1pdFNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHVwZGF0ZVNhbmRib3gpO1xuICAgIHNoaWZ0Q2hlY2suYWRkRXZlbnRMaXN0ZW5lcignY2hhbmdlJywgdXBkYXRlU2FuZGJveCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjZW5hcmlvVGFicygpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5hcmlvVGFic0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc2Mgb2YgU0NFTkFSSU9TKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RhYi1idG4nO1xuICAgICAgaWYgKHNjLmluZGV4ID09PSB0aGlzLnNjZW5lLnNjZW5hcmlvSW5kZXgpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIGNvbnN0IGRvbmUgPSB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhzYy5pZCk7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBkb25lID8gYFx1MjcxMyAke3NjLnNob3J0TmFtZX1gIDogc2Muc2hvcnROYW1lO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41NSk7XG4gICAgICAgIHRoaXMuc2NlbmUuc2VsZWN0U2NlbmFyaW8oc2MuaW5kZXgpO1xuICAgICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zY2VuYXJpb1RhYnNFbC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEFjdGlvbiA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5yZWFkeSB8fCB0aGlzLnNjZW5lLnBoYXNlICE9PSAndGl0bGUnKSByZXR1cm47XG4gICAgICB0aGlzLnNjZW5lLmVudGVyTGFiKCk7XG4gICAgfTtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkpIHN0YXJ0QWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxhdW5jaEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmlzT3ZlckJ1ZGdldCgpKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zY2VuZS5sYXVuY2hUZXN0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJyaWRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyT3ZlcnJpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmV0cnlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5zY2VuZS5yZXNldFBvZFRvU3RhcnQoKTtcbiAgICAgIHRoaXMuc2NlbmUuZW50ZXJMYWIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC42KTtcbiAgICAgIGNvbnN0IG5leHRJZHggPSAodGhpcy5zY2VuZS5zY2VuYXJpb0luZGV4ICsgMSkgJSBTQ0VOQVJJT1MubGVuZ3RoO1xuICAgICAgdGhpcy5zY2VuZS5zZWxlY3RTY2VuYXJpbyhuZXh0SWR4KTtcbiAgICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICB0aGlzLm9uU2F2ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0czogU3BhY2UgLyBFbnRlciB0byBzdGFydCwgbGF1bmNoLCBvciB0cmlnZ2VyIG1pZC1ydW4gb3ZlcnJpZGVcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAodGhpcy5zY2VuZS5waGFzZSA9PT0gJ3RpdGxlJyAmJiB0aGlzLnJlYWR5KSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUuZW50ZXJMYWIoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjZW5lLnBoYXNlID09PSAncnVubmluZycpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyT3ZlcnJpZGUoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjZW5lLnBoYXNlID09PSAnZGVzaWduJyAmJiBlLmNvZGUgPT09ICdFbnRlcicgJiYgIXRoaXMuaXNPdmVyQnVkZ2V0KCkpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5sYXVuY2hUZXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicgJiYgdGhpcy5zY2VuZS5waGFzZSA9PT0gJ3Jlc3VsdCcpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldFBvZFRvU3RhcnQoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5lbnRlckxhYigpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHRoaXMub25TYXZlKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB0aGlzLnN5bmNNdXRlQnV0dG9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJyaWRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5pc1RvdWNoXG4gICAgICA/ICdUQVA6IEFJUkJBRyBPVkVSUklERSEnXG4gICAgICA6ICdBSVJCQUcgT1ZFUlJJREUgW1NQQUNFXSc7XG4gIH1cblxuICBwcml2YXRlIGlzT3ZlckJ1ZGdldCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuc2NlbmUuZ2V0QWN0aXZlU2NlbmFyaW8oKTtcbiAgICBpZiAoc2MuaXNTYW5kYm94KSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIGdldExvYWRvdXRDb3N0KHRoaXMuc2NlbmUubG9hZG91dCkgPiBzYy5idWRnZXQ7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTic7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgdGhpcy5hdWRpby5pc011dGVkKCkpO1xuICB9XG5cbiAgcHVibGljIHN5bmNBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJTY2VuYXJpb1RhYnMoKTtcblxuICAgIC8vIEhpZ2hsaWdodCBhY3RpdmUgY29tcG9uZW50IGNhcmRzXG4gICAgY29uc3QgbWFya0FjdGl2ZSA9IChjb250YWluZXI6IEhUTUxFbGVtZW50LCBhY3RpdmVJZDogc3RyaW5nKSA9PiB7XG4gICAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5jb21wLWJ0bicpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQuaWQgPT09IGFjdGl2ZUlkKTtcbiAgICAgIH0pO1xuICAgIH07XG4gICAgbWFya0FjdGl2ZSh0aGlzLmJ1bXBlckdyb3VwRWwsIHRoaXMuc2NlbmUubG9hZG91dC5idW1wZXIpO1xuICAgIG1hcmtBY3RpdmUodGhpcy5haXJiYWdHcm91cEVsLCB0aGlzLnNjZW5lLmxvYWRvdXQuYWlyYmFnKTtcbiAgICBtYXJrQWN0aXZlKHRoaXMuYmFycmllckdyb3VwRWwsIHRoaXMuc2NlbmUubG9hZG91dC5iYXJyaWVyKTtcblxuICAgIGNvbnN0IHNjID0gdGhpcy5zY2VuZS5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIHRoaXMuc2FuZGJveENvbnRyb2xzRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNjLmlzU2FuZGJveCk7XG4gICAgdGhpcy5zY2VuYXJpb0Rlc2NFbC50ZXh0Q29udGVudCA9IHNjLmRlc2NyaXB0aW9uO1xuXG4gICAgdGhpcy5zeW5jSGVhZGVyUmVhZG91dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hlYWRlclJlYWRvdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjID0gdGhpcy5zY2VuZS5nZXRBY3RpdmVTY2VuYXJpbygpO1xuICAgIGNvbnN0IGNvc3QgPSBnZXRMb2Fkb3V0Q29zdCh0aGlzLnNjZW5lLmxvYWRvdXQpO1xuICAgIGNvbnN0IG92ZXIgPSB0aGlzLmlzT3ZlckJ1ZGdldCgpO1xuICAgIGNvbnN0IHRvdGFsTWFzcyA9IGdldExvYWRvdXRUb3RhbE1hc3ModGhpcy5zY2VuZS5nZXRBY3RpdmVCYXNlTWFzc0tnKCksIHRoaXMuc2NlbmUubG9hZG91dCk7XG4gICAgY29uc3Qgc3BlZWQgPSB0aGlzLnNjZW5lLmdldEFjdGl2ZVNwZWVkTXMoKTtcbiAgICBjb25zdCBpbXB1bHNlID0gTWF0aC5yb3VuZCh0b3RhbE1hc3MgKiBzcGVlZCk7XG4gICAgY29uc3QgbGltaXQgPSB0aGlzLnNjZW5lLmdldEFjdGl2ZUZyYWN0dXJlTGltaXROKCk7XG5cbiAgICBpZiAoc2MuaXNTYW5kYm94KSB7XG4gICAgICB0aGlzLmJ1ZGdldFJlYWRvdXRFbC50ZXh0Q29udGVudCA9IGBCVURHRVQ6IFVOTElNSVRFRGA7XG4gICAgICB0aGlzLmJ1ZGdldFJlYWRvdXRFbC5jbGFzc0xpc3QucmVtb3ZlKCdvdmVyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnVkZ2V0UmVhZG91dEVsLnRleHRDb250ZW50ID0gYEJVREdFVDogJCR7Y29zdH0gLyAkJHtzYy5idWRnZXR9YDtcbiAgICAgIHRoaXMuYnVkZ2V0UmVhZG91dEVsLmNsYXNzTGlzdC50b2dnbGUoJ292ZXInLCBvdmVyKTtcbiAgICB9XG5cbiAgICB0aGlzLmltcHVsc2VUYXJnZXRFbC50ZXh0Q29udGVudCA9IGB2XHUyMDgwICR7c3BlZWR9IG0vcyBcdTAwQjcgbSAke3RvdGFsTWFzc30ga2cgXHUwMEI3IFx1MDM5NHAgJHtpbXB1bHNlfSBOXHUwMEI3cyBcdTAwQjcgTElNSVQgJHtsaW1pdH0gTmA7XG5cbiAgICB0aGlzLmxhdW5jaEJ0bi5kaXNhYmxlZCA9IG92ZXI7XG4gICAgdGhpcy5sYXVuY2hCdG4udGV4dENvbnRlbnQgPSBvdmVyID8gJ09WRVIgQlVER0VUJyA6ICdMQVVOQ0ggVEVTVCc7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUGhhc2VDaGFuZ2UocGhhc2U6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5kZXNpZ25EcmF3ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcGhhc2UgIT09ICdkZXNpZ24nKTtcbiAgICB0aGlzLmNvdW50ZG93bkVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnY291bnRkb3duJyk7XG4gICAgdGhpcy50ZWxlbWV0cnlQYW5lbC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgJ2hpZGRlbicsXG4gICAgICBwaGFzZSA9PT0gJ3RpdGxlJyB8fCBwaGFzZSA9PT0gJ2Rlc2lnbidcbiAgICApO1xuICAgIHRoaXMucmVzdWx0Q2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwaGFzZSAhPT0gJ3Jlc3VsdCcpO1xuICAgIHRoaXMuc2xvbW9CYWRnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBoYXNlICE9PSAnaW1wYWN0Jyk7XG5cbiAgICBpZiAocGhhc2UgIT09ICdydW5uaW5nJykge1xuICAgICAgdGhpcy5zaGlmdEJhbm5lckVsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vdmVycmlkZUJ0bi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAocGhhc2UgPT09ICdkZXNpZ24nKSB7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlQ291bnRkb3duVGljayhsYWJlbDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jb3VudGRvd25FbC50ZXh0Q29udGVudCA9IGxhYmVsO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZUJhcnJpZXJTaGlmdChhY3RpdmU6IGJvb2xlYW4sIHdpbmRvd09wZW46IGJvb2xlYW4sIG92ZXJyaWRlU3VjY2VzczogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnNoaWZ0QmFubmVyRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm92ZXJyaWRlQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNoaWZ0QmFubmVyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKG92ZXJyaWRlU3VjY2Vzcykge1xuICAgICAgdGhpcy5zaGlmdEJhbm5lckVsLnRleHRDb250ZW50ID0gJ1x1MjcxMyBPVkVSUklERSBERVBMT1lFRCBcdTIwMTQgUkVUUk8tREFNUEVSUyBBQ1RJVkUhJztcbiAgICAgIHRoaXMuc2hpZnRCYW5uZXJFbC5jbGFzc0xpc3QuYWRkKCdzdWNjZXNzJyk7XG4gICAgICB0aGlzLm92ZXJyaWRlQnRuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNoaWZ0QmFubmVyRWwudGV4dENvbnRlbnQgPSAnXHUyNkEwIEJBUlJJRVIgU0hJRlQhIE9CU1RBQ0xFIEFEVkFOQ0lORyEnO1xuICAgICAgdGhpcy5zaGlmdEJhbm5lckVsLmNsYXNzTGlzdC5yZW1vdmUoJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMub3ZlcnJpZGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXdpbmRvd09wZW4pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVUZWxlbWV0cnlVcGRhdGUoXG4gICAgc2FtcGxlczogVGVsZW1ldHJ5U2FtcGxlW10sXG4gICAgcHJldmlvdXNTYW1wbGVzOiBUZWxlbWV0cnlTYW1wbGVbXSB8IG51bGwsXG4gICAgcHJvZ3Jlc3NJbmRleDogbnVtYmVyLFxuICAgIGxpdmVTcGVlZE1zOiBudW1iZXIsXG4gICAgbGl2ZUR1cmF0aW9uTXM6IG51bWJlcixcbiAgICBsaXZlUGVha0ZvcmNlTjogbnVtYmVyLFxuICAgIGltcHVsc2VOczogbnVtYmVyLFxuICAgIGZyYWN0dXJlTGltaXROOiBudW1iZXIsXG4gICAgcGFzc2VkOiBib29sZWFuIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRTcGVlZEVsLnRleHRDb250ZW50ID0gYCR7bGl2ZVNwZWVkTXMudG9GaXhlZCgxKX0gbS9zYDtcbiAgICB0aGlzLnN0YXREdEVsLnRleHRDb250ZW50ID0gYCR7bGl2ZUR1cmF0aW9uTXMudG9GaXhlZCgwKX0gbXNgO1xuICAgIHRoaXMuc3RhdFBlYWtFbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQobGl2ZVBlYWtGb3JjZU4pLnRvTG9jYWxlU3RyaW5nKCl9IE5gO1xuICAgIHRoaXMuc3RhdFBlYWtFbC5jbGFzc0xpc3QudG9nZ2xlKCdkYW5nZXInLCBsaXZlUGVha0ZvcmNlTiA+IGZyYWN0dXJlTGltaXROKTtcbiAgICB0aGlzLnN0YXRQZWFrRWwuY2xhc3NMaXN0LnRvZ2dsZSgnc2FmZScsIGxpdmVQZWFrRm9yY2VOID4gMCAmJiBsaXZlUGVha0ZvcmNlTiA8PSBmcmFjdHVyZUxpbWl0Tik7XG4gICAgdGhpcy5zdGF0SW1wdWxzZUVsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChpbXB1bHNlTnMpfSBOXHUwMEI3c2A7XG5cbiAgICB0aGlzLmdyYXBoLnJlbmRlcih7XG4gICAgICBzYW1wbGVzLFxuICAgICAgcHJldmlvdXNTYW1wbGVzLFxuICAgICAgcHJvZ3Jlc3NJbmRleCxcbiAgICAgIGZyYWN0dXJlTGltaXROLFxuICAgICAgaW1wdWxzZU5zLFxuICAgICAgcGVha0ZvcmNlTjogbGl2ZVBlYWtGb3JjZU4sXG4gICAgICBwYXNzZWQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUmVzdWx0KHN1bW1hcnk6IEltcGFjdFN1bW1hcnkpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuc2NlbmUuZ2V0QWN0aXZlU2NlbmFyaW8oKTtcbiAgICB0aGlzLnJlc3VsdENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgncGFzcycsIHN1bW1hcnkucGFzc2VkKTtcbiAgICB0aGlzLnJlc3VsdENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZmFpbCcsICFzdW1tYXJ5LnBhc3NlZCk7XG5cbiAgICB0aGlzLnJlc3VsdFZlcmRpY3RFbC50ZXh0Q29udGVudCA9IHN1bW1hcnkucGFzc2VkXG4gICAgICA/ICdQQVNTIFx1MjAxNCBFR0cgSU5UQUNUISdcbiAgICAgIDogJ0ZBSUwgXHUyMDE0IFNIRUxMIEZSQUNUVVJFRCEnO1xuICAgIHRoaXMucmVzdWx0SW5zaWdodEVsLnRleHRDb250ZW50ID0gc3VtbWFyeS5pbnNpZ2h0O1xuICAgIHRoaXMucmVzdWx0TWV0cmljc0VsLnRleHRDb250ZW50ID1cbiAgICAgIGBQZWFrOiAke01hdGgucm91bmQoc3VtbWFyeS5wZWFrRm9yY2VOKS50b0xvY2FsZVN0cmluZygpfSAvICR7c3VtbWFyeS5mcmFjdHVyZUxpbWl0Ti50b0xvY2FsZVN0cmluZygpfSBOICBcdTAwQjcgIGAgK1xuICAgICAgYFx1MDM5NHQ6ICR7c3VtbWFyeS5kdXJhdGlvbk1zLnRvRml4ZWQoMCl9IG1zICBcdTAwQjcgIEogPSBcdTAzOTRwOiAke01hdGgucm91bmQoc3VtbWFyeS5pbXB1bHNlTnMpfSBOXHUwMEI3c2A7XG5cbiAgICBjb25zdCBoYXNOZXh0ID0gc2MuaW5kZXggPCBTQ0VOQVJJT1MubGVuZ3RoIC0gMTtcbiAgICB0aGlzLm5leHRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXN1bW1hcnkucGFzc2VkIHx8ICFoYXNOZXh0KTtcblxuICAgIGlmIChzdW1tYXJ5LnBhc3NlZCAmJiAhc2MuaXNTYW5kYm94KSB7XG4gICAgICBpZiAoIXRoaXMuc2F2ZURhdGEuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKHNjLmlkKSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZExldmVscy5wdXNoKHNjLmlkKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG1hcmdpbiA9IE1hdGgucm91bmQoc3VtbWFyeS5mcmFjdHVyZUxpbWl0TiAtIHN1bW1hcnkucGVha0ZvcmNlTik7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RNYXJnaW5zW3NjLmlkXSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdE1hcmdpbnNbc2MuaWRdID8/IDAsIG1hcmdpbik7XG4gICAgICB0aGlzLm9uU2F2ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMucmVuZGVyU2NlbmFyaW9UYWJzKCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGlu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O0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFNBQVM7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsTUFDQSxjQUFjLFNBQWdDO0FBQzVDLGNBQU0sV0FBVyxPQUFPO0FBQ3hCLFdBQUcsUUFBUTtBQUFBLE1BQ2I7QUFBQSxNQUNBLGVBQWUsT0FBZTtBQUM1QixjQUFNLGVBQWUsS0FBSztBQUMxQixXQUFHLFFBQVE7QUFBQSxNQUNiO0FBQUEsTUFDQSxrQkFBa0I7QUFDaEIsZUFBTyxNQUFNLGdCQUFnQjtBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
