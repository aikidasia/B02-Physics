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

  // ../tmp/pf-build-phaser-shim-j5q1Rl/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-j5q1Rl/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/rallyData.ts
  var TERRAIN_ORDER = ["ice", "mud", "gravel", "rubber"];
  var LEG_ORDER = ["ice", "mud", "gravel", "rubber", "endurance"];
  var TERRAINS = {
    ice: {
      id: "ice",
      name: "Ice Sheets",
      shortName: "Ice",
      baseMu: 0.22,
      rollingDrag: 0.025,
      roughness: 0.28,
      hillAmp: 34,
      lengthMeters: 900,
      starTimes: [44, 34, 27],
      bgKey: "bg_ice",
      texKey: "tex_ice",
      accentColor: 3718648,
      crustColor: "#e0f7ff",
      crustBorderColor: "#0284c7",
      particleColors: [16777215, 12248829, 8246268],
      badgeHex: "#0284c7",
      scienceTip: "Ice has super low friction! Studded tires bite in, and extra weight boosts grip."
    },
    mud: {
      id: "mud",
      name: "Wet Mud",
      shortName: "Mud",
      baseMu: 0.36,
      rollingDrag: 0.145,
      roughness: 0.62,
      hillAmp: 46,
      lengthMeters: 900,
      starTimes: [48, 38, 30],
      bgKey: "bg_mud",
      texKey: "tex_mud",
      accentColor: 10576391,
      crustColor: "#784421",
      crustBorderColor: "#3f220e",
      particleColors: [7028254, 4860178, 9197100],
      badgeHex: "#854d0e",
      scienceTip: "Wet mud clogs slick tires and adds heavy drag. Knobby treads dig right through!"
    },
    gravel: {
      id: "gravel",
      name: "Gravel Roads",
      shortName: "Gravel",
      baseMu: 0.58,
      rollingDrag: 0.085,
      roughness: 0.85,
      hillAmp: 56,
      lengthMeters: 950,
      starTimes: [45, 35, 28],
      bgKey: "bg_gravel",
      texKey: "tex_gravel",
      accentColor: 14251782,
      crustColor: "#e6c28b",
      crustBorderColor: "#8c5a2b",
      particleColors: [14070396, 11042120, 15983040],
      badgeHex: "#c2410c",
      scienceTip: "Loose gravel kicks pebbles and bounces hard. Upgrade shocks to keep tires planted!"
    },
    rubber: {
      id: "rubber",
      name: "Rubber Tracks",
      shortName: "Rubber",
      baseMu: 0.92,
      rollingDrag: 0.03,
      roughness: 0.16,
      hillAmp: 24,
      lengthMeters: 1050,
      starTimes: [40, 31, 24],
      bgKey: "bg_rubber",
      texKey: "tex_rubber",
      accentColor: 15680580,
      crustColor: "#374151",
      crustBorderColor: "#ef4444",
      particleColors: [2042167, 4937059, 10265519],
      badgeHex: "#dc2626",
      scienceTip: "High-grip rubber rewards Smooth tires and Light cargo for maximum top speed!"
    }
  };
  var ENDURANCE_CONFIG = {
    id: "endurance",
    name: "Endurance Rally",
    shortName: "Endurance",
    segmentMeters: 550,
    // 4 x 550 = 2200m nonstop across all 4 terrains!
    lengthMeters: 2200,
    starTimes: [105, 84, 68],
    badgeHex: "#7c3aed",
    scienceTip: "All 4 terrains nonstop! Balance traction & rolling resistance for every surface."
  };
  var TIRES = {
    smooth: {
      id: "smooth",
      name: "Smooth Slick",
      shortName: "Smooth",
      frameIndex: 0,
      muByTerrain: { ice: 0.14, mud: 0.22, gravel: 0.52, rubber: 1.06 },
      rollingDrag: 0.015,
      maxSpeedBonus: 1.16,
      accentHex: "#ef4444",
      desc: "Fastest on Rubber; slides wildly on Ice & Mud!"
    },
    allterrain: {
      id: "allterrain",
      name: "All-Terrain",
      shortName: "All-Terrain",
      frameIndex: 1,
      muByTerrain: { ice: 0.52, mud: 0.64, gravel: 0.8, rubber: 0.88 },
      rollingDrag: 0.048,
      maxSpeedBonus: 1,
      accentHex: "#64748b",
      desc: "Balanced grip & speed across all 4 terrains."
    },
    knobby: {
      id: "knobby",
      name: "Knobby Mud",
      shortName: "Knobby",
      frameIndex: 2,
      muByTerrain: { ice: 0.44, mud: 0.92, gravel: 0.94, rubber: 0.72 },
      rollingDrag: 0.095,
      maxSpeedBonus: 0.91,
      accentHex: "#f97316",
      desc: "Deep lugs grip Mud & Gravel; higher drag."
    },
    studded: {
      id: "studded",
      name: "Studded Ice",
      shortName: "Studded",
      frameIndex: 3,
      muByTerrain: { ice: 0.92, mud: 0.58, gravel: 0.74, rubber: 0.64 },
      rollingDrag: 0.088,
      maxSpeedBonus: 0.9,
      accentHex: "#0ea5e9",
      desc: "Metal studs bite into Ice; noisy on Rubber."
    }
  };
  var TIRE_ORDER = ["smooth", "allterrain", "knobby", "studded"];
  var WEIGHTS = {
    light: {
      id: "light",
      name: "Light Load",
      frameIndex: 0,
      mass: 1,
      slipperyGripBonus: 0,
      bounceMultiplier: 1.12,
      desc: "Fastest accel, lighter grip on slick ice."
    },
    medium: {
      id: "medium",
      name: "Medium Crate",
      frameIndex: 1,
      mass: 1.26,
      slipperyGripBonus: 0.14,
      bounceMultiplier: 1,
      desc: "Steady balance of traction & acceleration."
    },
    heavy: {
      id: "heavy",
      name: "Heavy Ballast",
      frameIndex: 2,
      mass: 1.56,
      slipperyGripBonus: 0.28,
      bounceMultiplier: 0.9,
      desc: "High normal-force grip; slower climb & accel."
    }
  };
  var WEIGHT_ORDER = ["light", "medium", "heavy"];
  var SHOCK_TIERS = [
    {
      level: 1,
      name: "Stock Springs",
      cost: 0,
      damping: 0.35,
      contactRetention: 0.62,
      desc: "Basic springs. Bounces on rough gravel & mud."
    },
    {
      level: 2,
      name: "Twin-Tube Shocks",
      cost: 40,
      damping: 0.54,
      contactRetention: 0.76,
      desc: "+25% bump damping for steadier traction."
    },
    {
      level: 3,
      name: "Gas Coilovers",
      cost: 90,
      damping: 0.72,
      contactRetention: 0.88,
      desc: "+50% bump absorption & crisp crest landings."
    },
    {
      level: 4,
      name: "Pro Hydraulic Boosters",
      cost: 160,
      damping: 0.88,
      contactRetention: 0.96,
      desc: "Max suspension! Tires stay glued over bumps."
    }
  ];
  function getShockTier(level) {
    const idx = Math.max(0, Math.min(SHOCK_TIERS.length - 1, Math.floor(level) - 1));
    return SHOCK_TIERS[idx];
  }
  function getLegLength(legId) {
    return legId === "endurance" ? ENDURANCE_CONFIG.lengthMeters : TERRAINS[legId].lengthMeters;
  }
  function getLegName(legId) {
    return legId === "endurance" ? ENDURANCE_CONFIG.name : TERRAINS[legId].name;
  }
  function getLegStarTimes(legId) {
    return legId === "endurance" ? ENDURANCE_CONFIG.starTimes : TERRAINS[legId].starTimes;
  }
  function getLegScienceTip(legId) {
    return legId === "endurance" ? ENDURANCE_CONFIG.scienceTip : TERRAINS[legId].scienceTip;
  }
  function getTerrainAtDistance(legId, meters) {
    if (legId !== "endurance") return legId;
    const idx = Math.min(
      TERRAIN_ORDER.length - 1,
      Math.max(0, Math.floor(meters / ENDURANCE_CONFIG.segmentMeters))
    );
    return TERRAIN_ORDER[idx];
  }
  function computeEffectiveMu(terrainId, tireId, weightId, onOil) {
    if (onOil) return 0.06;
    const tire = TIRES[tireId];
    const weight = WEIGHTS[weightId];
    const basePairMu = tire.muByTerrain[terrainId];
    const slipperiness = Math.max(0, 1 - basePairMu);
    const weightBonus = weight.slipperyGripBonus * (0.45 + 0.55 * slipperiness);
    return Math.min(1.08, Math.max(0.1, basePairMu + weightBonus));
  }
  function computeRollingResistance(terrainId, tireId, weightId) {
    const terrain = TERRAINS[terrainId];
    const tire = TIRES[tireId];
    const weight = WEIGHTS[weightId];
    let extra = 0;
    if (tireId === "studded" && terrainId === "rubber") extra = 0.055;
    if (tireId === "smooth" && terrainId === "mud") extra = 0.06;
    return (terrain.rollingDrag + tire.rollingDrag + extra) * (0.85 + 0.15 * weight.mass);
  }
  function computePreviewStats(legId, tireId, weightId, shockLevel) {
    const terrains = legId === "endurance" ? TERRAIN_ORDER : [legId];
    let sumMu = 0;
    let sumDrag = 0;
    for (const t of terrains) {
      sumMu += computeEffectiveMu(t, tireId, weightId, false);
      sumDrag += computeRollingResistance(t, tireId, weightId);
    }
    const avgMu = sumMu / terrains.length;
    const avgDrag = sumDrag / terrains.length;
    const tire = TIRES[tireId];
    const weight = WEIGHTS[weightId];
    const shock = getShockTier(shockLevel);
    const traction = Math.min(1, Math.max(0.08, avgMu / 1.05));
    const rawSpeed = tire.maxSpeedBonus / (0.82 + 0.18 * weight.mass) - avgDrag * 2.1;
    const speed = Math.min(1, Math.max(0.15, (rawSpeed - 0.35) / 0.8));
    const stability = Math.min(1, Math.max(0.2, shock.contactRetention * (0.92 + 0.08 * weight.mass)));
    return { traction, speed, stability, avgMu };
  }

  // src/platform.ts
  var SAVE_KEY = "friction_rally_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 0,
    shockLevel: 1,
    selectedLeg: "ice",
    selectedTire: "allterrain",
    selectedWeight: "medium",
    starsByLeg: {
      ice: 0,
      mud: 0,
      gravel: 0,
      rubber: 0,
      endurance: 0
    },
    bestTimeByLeg: {},
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  var currentSave = structuredClone(DEFAULT_SAVE);
  var autoSaveUnsub = null;
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") return structuredClone(DEFAULT_SAVE);
    const obj = raw;
    const starsRaw = obj.starsByLeg && typeof obj.starsByLeg === "object" ? obj.starsByLeg : {};
    const bestRaw = obj.bestTimeByLeg && typeof obj.bestTimeByLeg === "object" ? obj.bestTimeByLeg : {};
    const starsByLeg = {
      ice: 0,
      mud: 0,
      gravel: 0,
      rubber: 0,
      endurance: 0
    };
    for (const leg of LEG_ORDER) {
      const v = starsRaw[leg];
      starsByLeg[leg] = typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(3, Math.floor(v))) : 0;
    }
    const bestTimeByLeg = {};
    for (const leg of LEG_ORDER) {
      const v = bestRaw[leg];
      if (typeof v === "number" && Number.isFinite(v) && v > 0) {
        bestTimeByLeg[leg] = v;
      }
    }
    const selectedLeg = LEG_ORDER.includes(obj.selectedLeg) ? obj.selectedLeg : DEFAULT_SAVE.selectedLeg;
    const selectedTire = TIRE_ORDER.includes(obj.selectedTire) ? obj.selectedTire : DEFAULT_SAVE.selectedTire;
    const selectedWeight = WEIGHT_ORDER.includes(obj.selectedWeight) ? obj.selectedWeight : DEFAULT_SAVE.selectedWeight;
    return {
      schemaVersion: 1,
      coins: typeof obj.coins === "number" && Number.isFinite(obj.coins) ? Math.max(0, Math.floor(obj.coins)) : 0,
      shockLevel: typeof obj.shockLevel === "number" && Number.isFinite(obj.shockLevel) ? Math.max(1, Math.min(4, Math.floor(obj.shockLevel))) : 1,
      selectedLeg,
      selectedTire,
      selectedWeight,
      starsByLeg,
      bestTimeByLeg,
      muted: Boolean(obj.muted)
    };
  }
  function getSave() {
    return currentSave;
  }
  async function hydrateSave() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw) {
          currentSave = sanitizeSave(raw);
        }
        if (!autoSaveUnsub && storage.onAutoSave) {
          autoSaveUnsub = storage.onAutoSave(
            () => ({ [SAVE_KEY]: currentSave }),
            { intervalMs: 12e3 }
          );
        }
        return currentSave;
      }
    } catch {
    }
    try {
      const local = window.localStorage.getItem(SAVE_KEY);
      if (local) {
        currentSave = sanitizeSave(JSON.parse(local));
      }
    } catch {
      const mem = memFallback.get(SAVE_KEY);
      if (mem) currentSave = sanitizeSave(mem);
    }
    return currentSave;
  }
  function persistSave() {
    const snapshot = structuredClone(currentSave);
    memFallback.set(SAVE_KEY, snapshot);
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        void storage.set(SAVE_KEY, snapshot);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch {
    }
  }
  function isTouchDevice() {
    if (typeof window === "undefined") return false;
    return window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window || (navigator.maxTouchPoints ?? 0) > 0;
  }
  function setGamepadControls(controls) {
    try {
      window.pillowfort?.gamepad?.setControls?.(controls);
    } catch {
    }
  }

  // src/audio/SoundManager.ts
  var SoundManager = class {
    bgm = null;
    unlocked = false;
    muted = false;
    // Live procedural WebAudio nodes for engine hum & tire slip
    ctx = null;
    engineOsc = null;
    engineSubOsc = null;
    engineGain = null;
    slipNoise = null;
    slipFilter = null;
    slipGain = null;
    engineRunning = false;
    initFromSave() {
      this.muted = getSave().muted;
    }
    isMuted() {
      return this.muted;
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      getSave().muted = this.muted;
      persistSave();
      scene.sound.mute = this.muted;
      if (this.engineGain && this.ctx) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
      if (this.slipGain && this.ctx) {
        this.slipGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
      }
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      scene.sound.mute = this.muted;
      if (!this.unlocked) {
        this.unlocked = true;
        const webAudioSound = scene.sound;
        if (webAudioSound.context && webAudioSound.context.state === "suspended") {
          void webAudioSound.context.resume().catch(() => {
          });
        }
      }
      if (!this.bgm && scene.cache.audio.exists("bgm_rally")) {
        this.bgm = scene.sound.add("bgm_rally", { loop: true, volume: 0.34 });
      }
      if (this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(scene, key, volume = 0.55, rate = 1) {
      if (this.muted) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    startEngineLoop(scene) {
      if (this.engineRunning) return;
      const webAudioSound = scene.sound;
      const ctx = webAudioSound.context;
      if (!ctx) return;
      try {
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {
          });
        }
        this.ctx = ctx;
        const engineGain = ctx.createGain();
        engineGain.gain.value = 0;
        const engineFilter = ctx.createBiquadFilter();
        engineFilter.type = "lowpass";
        engineFilter.frequency.value = 420;
        const osc1 = ctx.createOscillator();
        osc1.type = "sawtooth";
        osc1.frequency.value = 62;
        const osc2 = ctx.createOscillator();
        osc2.type = "triangle";
        osc2.frequency.value = 124;
        osc1.connect(engineFilter);
        osc2.connect(engineFilter);
        engineFilter.connect(engineGain);
        engineGain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        const bufLen = ctx.sampleRate * 1.5;
        const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const slipNoise = ctx.createBufferSource();
        slipNoise.buffer = noiseBuf;
        slipNoise.loop = true;
        const slipFilter = ctx.createBiquadFilter();
        slipFilter.type = "bandpass";
        slipFilter.frequency.value = 1200;
        slipFilter.Q.value = 1.5;
        const slipGain = ctx.createGain();
        slipGain.gain.value = 0;
        slipNoise.connect(slipFilter);
        slipFilter.connect(slipGain);
        slipGain.connect(ctx.destination);
        slipNoise.start();
        this.engineOsc = osc1;
        this.engineSubOsc = osc2;
        this.engineGain = engineGain;
        this.slipNoise = slipNoise;
        this.slipFilter = slipFilter;
        this.slipGain = slipGain;
        this.engineRunning = true;
      } catch {
        this.engineRunning = false;
      }
    }
    updateEngine(speedRatio, throttle, slip, terrain, active) {
      if (!this.engineRunning || !this.ctx || !this.engineOsc || !this.engineSubOsc || !this.engineGain || !this.slipGain || !this.slipFilter) {
        return;
      }
      const now = this.ctx.currentTime;
      if (this.muted || !active) {
        this.engineGain.gain.setTargetAtTime(0, now, 0.06);
        this.slipGain.gain.setTargetAtTime(0, now, 0.06);
        return;
      }
      const rpmFreq = 58 + speedRatio * 110 + throttle * 32 + slip * 48;
      this.engineOsc.frequency.setTargetAtTime(rpmFreq, now, 0.05);
      this.engineSubOsc.frequency.setTargetAtTime(rpmFreq * 2.01, now, 0.05);
      const vol = 0.032 + throttle * 0.028 + speedRatio * 0.022;
      this.engineGain.gain.setTargetAtTime(vol, now, 0.05);
      let freq = 1100;
      let q = 1.4;
      if (terrain === "ice") {
        freq = 2400;
        q = 2.6;
      } else if (terrain === "mud") {
        freq = 520;
        q = 1.1;
      } else if (terrain === "gravel") {
        freq = 950;
        q = 0.8;
      } else {
        freq = 1650;
        q = 4.2;
      }
      this.slipFilter.frequency.setTargetAtTime(freq, now, 0.06);
      this.slipFilter.Q.setTargetAtTime(q, now, 0.06);
      const slipVol = Math.min(0.11, slip * 0.095 + speedRatio * 0.012);
      this.slipGain.gain.setTargetAtTime(slipVol, now, 0.05);
    }
    stopEngineLoop() {
      if (!this.engineRunning) return;
      try {
        this.engineOsc?.stop();
        this.engineSubOsc?.stop();
        this.slipNoise?.stop();
        this.engineOsc?.disconnect();
        this.engineSubOsc?.disconnect();
        this.engineGain?.disconnect();
        this.slipNoise?.disconnect();
        this.slipFilter?.disconnect();
        this.slipGain?.disconnect();
      } catch {
      }
      this.engineOsc = null;
      this.engineSubOsc = null;
      this.engineGain = null;
      this.slipNoise = null;
      this.slipFilter = null;
      this.slipGain = null;
      this.engineRunning = false;
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.cameras.main.setBackgroundColor("#1e3a5f");
      const title = this.add.text(w / 2, h / 2 - 46, "FRICTION TERRAIN RALLY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#fde047",
        stroke: "#0f172a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(w / 2, h / 2 + 12, 320, 22, 988970, 0.85).setStrokeStyle(3, 3718648);
      const barFill = this.add.rectangle(w / 2 - 156, h / 2 + 12, 0, 14, 2278750).setOrigin(0, 0.5);
      const status = this.add.text(w / 2, h / 2 + 44, "Tuning rover & loading terrains...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      this.load.on("progress", (p) => {
        barFill.width = 312 * p;
      });
      this.load.once("complete", () => {
        title.destroy();
        barBg.destroy();
        barFill.destroy();
        status.destroy();
      });
      this.load.image("bg_ice", "assets/backgrounds/bg_ice.png");
      this.load.image("bg_mud", "assets/backgrounds/bg_mud.png");
      this.load.image("bg_gravel", "assets/backgrounds/bg_gravel.png");
      this.load.image("bg_rubber", "assets/backgrounds/bg_rubber.png");
      this.load.image("tex_ice", "assets/terrain/tex_ice.png");
      this.load.image("tex_mud", "assets/terrain/tex_mud.png");
      this.load.image("tex_gravel", "assets/terrain/tex_gravel.png");
      this.load.image("tex_rubber", "assets/terrain/tex_rubber.png");
      this.load.image("mechanic", "assets/sprites/mechanic.png");
      this.load.image("rover_body", "assets/sprites/rover_body.png");
      this.load.image("oil_patch", "assets/sprites/oil_patch.png");
      this.load.image("finish_arch", "assets/sprites/finish_arch.png");
      this.load.spritesheet("wheels", "assets/sprites/wheels_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("cargo", "assets/sprites/cargo_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_rally", "assets/audio/bgm_rally.mp3");
      this.load.audio("sfx_swap", "assets/audio/sfx_swap.wav");
      this.load.audio("sfx_upgrade", "assets/audio/sfx_upgrade.wav");
      this.load.audio("sfx_oil", "assets/audio/sfx_oil.wav");
      this.load.audio("sfx_finish", "assets/audio/sfx_finish.wav");
      this.load.audio("sfx_bounce", "assets/audio/sfx_bounce.wav");
      this.load.audio("sfx_beep", "assets/audio/sfx_beep.wav");
      this.load.audio("sfx_go", "assets/audio/sfx_go.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    async create() {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 400))
        ]);
      } catch {
      }
      await hydrateSave();
      soundManager.initFromSave();
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    bgTile;
    groundTile;
    roverGroup;
    wheelRear;
    wheelFront;
    mechanicImg;
    uiContainer;
    muteBtnText;
    scrollX = 0;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this.starting = false;
      this.scrollX = 0;
      setGamepadControls(null);
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.coins = getSave().coins;
        window.game.state.shockLevel = getSave().shockLevel;
      }
      this.bgTile = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, "bg_gravel").setOrigin(0, 0);
      this.groundTile = this.add.tileSprite(0, 0, this.scale.width, 140, "tex_gravel").setOrigin(0, 0);
      this.roverGroup = this.add.container(0, 0);
      const body = this.add.image(0, 0, "rover_body").setScale(0.46);
      const cargo = this.add.sprite(-24, -44, "cargo", 1).setOrigin(0.5, 0.96).setScale(0.32);
      this.wheelRear = this.add.sprite(-52, 42, "wheels", 1).setOrigin(0.5, 0.742).setScale(0.24);
      this.wheelFront = this.add.sprite(50, 42, "wheels", 1).setOrigin(0.5, 0.742).setScale(0.24);
      this.roverGroup.add([cargo, body, this.wheelRear, this.wheelFront]);
      this.mechanicImg = this.add.image(0, 0, "mechanic").setOrigin(0.5, 1);
      this.uiContainer = this.add.container(0, 0);
      this.buildTitleUI();
      this.layoutScene();
      const onResize = () => {
        if (!this.scene.isActive()) return;
        this.layoutScene();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.goToGarage(false));
      this.input.keyboard?.on("keydown-SPACE", () => this.goToGarage(false));
    }
    buildTitleUI() {
      this.uiContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 720 || h < 440;
      const titleSize = compact ? "38px" : "58px";
      const titleText = this.add.text(0, -110, "FRICTION TERRAIN RALLY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: titleSize,
        color: "#fde047",
        stroke: "#0f172a",
        strokeThickness: compact ? 8 : 11,
        align: "center"
      }).setOrigin(0.5);
      const subText = this.add.text(0, compact ? -72 : -56, "Swap Tires \u2022 Balance Weight \u2022 Master Surface Friction (\u03BC)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "19px",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5);
      const playBtn = this.makePillButton(0, compact ? 4 : 20, compact ? 230 : 270, compact ? 54 : 64, "PLAY RALLY!", 2278750, 1409085, () => {
        this.goToGarage(false);
      });
      const endBtn = this.makePillButton(0, compact ? 68 : 96, compact ? 210 : 240, compact ? 44 : 48, "\u2605 ENDURANCE MODE", 8141549, 5972406, () => {
        this.goToGarage(true);
      });
      this.uiContainer.add([titleText, subText, playBtn, endBtn]);
      const muteBg = this.add.rectangle(w - 58, 34, 92, 38, 988970, 0.78).setStrokeStyle(2, 16638023).setInteractive({ useHandCursor: true });
      this.muteBtnText = this.add.text(w - 58, 34, soundManager.isMuted() ? "SFX: OFF" : "SFX: ON", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffffff"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", () => {
        soundManager.unlockAndStartBgm(this);
        const m = soundManager.toggleMute(this);
        this.muteBtnText.setText(m ? "SFX: OFF" : "SFX: ON");
      });
      muteBg.setName("muteBg");
      this.muteBtnText.setName("muteTxt");
    }
    makePillButton(x, y, w, h, label, fill, border, onClick) {
      const c = this.add.container(x, y);
      const shadow = this.add.rectangle(0, 5, w, h, 988970, 0.45);
      const bg = this.add.rectangle(0, 0, w, h, fill).setStrokeStyle(4, border);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: h >= 58 ? "28px" : "20px",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 5
      }).setOrigin(0.5);
      c.add([shadow, bg, txt]);
      bg.setInteractive({ useHandCursor: true });
      bg.on("pointerover", () => c.setScale(1.04));
      bg.on("pointerout", () => c.setScale(1));
      bg.on("pointerdown", () => {
        c.setScale(0.96);
        onClick();
      });
      return c;
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 720 || h < 440;
      const bgScale = Math.max(h / 1024, 0.5);
      this.bgTile.setSize(w, h);
      this.bgTile.setTileScale(bgScale, bgScale);
      const groundH = compact ? 92 : 124;
      this.groundTile.setPosition(0, h - groundH);
      this.groundTile.setSize(w, groundH);
      this.groundTile.setTileScale(0.32, 0.32);
      const roverScale = compact ? 0.72 : 1;
      this.roverGroup.setScale(roverScale);
      this.roverGroup.setPosition(w * 0.28, h - groundH - 56 * roverScale);
      const mechHeight = Math.min(h * 0.58, compact ? 210 : 320);
      const mechScale = mechHeight / 512;
      this.mechanicImg.setScale(mechScale);
      this.mechanicImg.setPosition(w * 0.84, h - groundH + 22);
      this.uiContainer.setPosition(w * 0.48, h * (compact ? 0.44 : 0.43));
      const muteBg = this.children.getByName("muteBg");
      const muteTxt = this.children.getByName("muteTxt");
      if (muteBg && muteTxt) {
        muteBg.setPosition(w - 60, 32);
        muteTxt.setPosition(w - 60, 32);
      }
    }
    goToGarage(enduranceMode) {
      if (this.starting) return;
      this.starting = true;
      soundManager.unlockAndStartBgm(this);
      soundManager.playSfx(this, "sfx_click", 0.6);
      if (enduranceMode) {
        getSave().selectedLeg = "endurance";
        persistSave();
      }
      this.scene.start("GarageScene");
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.scrollX += 190 * dt;
      this.bgTile.tilePositionX = this.scrollX * 0.25;
      this.groundTile.tilePositionX = this.scrollX * 1.15;
      this.wheelRear.rotation += 7.5 * dt;
      this.wheelFront.rotation += 7.5 * dt;
      const bob = Math.sin(this.scrollX * 0.05) * 3.5;
      const h = this.scale.height;
      const compact = this.scale.width < 720 || h < 440;
      const groundH = compact ? 92 : 124;
      const roverScale = compact ? 0.72 : 1;
      this.roverGroup.y = h - groundH - 56 * roverScale + bob;
      this.roverGroup.rotation = Math.cos(this.scrollX * 0.05) * 0.025;
    }
  };

  // src/scenes/GarageScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GarageScene = class extends import_phaser3.default.Scene {
    rootContainer;
    roverPreview;
    wheelRear;
    wheelFront;
    cargoSprite;
    roverBaseY = 0;
    bounceVel = 0;
    bounceOffset = 0;
    starting = false;
    constructor() {
      super({ key: "GarageScene" });
    }
    create() {
      this.starting = false;
      this.bounceVel = 0;
      this.bounceOffset = 0;
      setGamepadControls(null);
      soundManager.stopEngineLoop();
      const save = getSave();
      if (window.game) {
        window.game.state.screen = "garage";
        window.game.state.leg = save.selectedLeg;
        window.game.state.tire = save.selectedTire;
        window.game.state.weight = save.selectedWeight;
        window.game.state.coins = save.coins;
        window.game.state.shockLevel = save.shockLevel;
      }
      this.cameras.main.setBackgroundColor("#16263b");
      this.rootContainer = this.add.container(0, 0);
      this.rebuildUI();
      const onResize = () => {
        if (!this.scene.isActive()) return;
        this.rebuildUI();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.startRace());
      this.input.keyboard?.on("keydown-SPACE", () => this.startRace());
    }
    rebuildUI() {
      this.rootContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 780 || h < 460;
      const save = getSave();
      const pad = compact ? 10 : 18;
      const topBarH = compact ? 44 : 56;
      const bgRect = this.add.rectangle(w / 2, h / 2, w, h, 1583940);
      this.rootContainer.add(bgRect);
      const topBg = this.add.rectangle(w / 2, topBarH / 2, w, topBarH, 988970, 0.92);
      this.rootContainer.add(topBg);
      const coinsBoxW = compact ? 94 : 126;
      const legAreaW = w - pad * 2 - coinsBoxW - 10;
      const tabGap = compact ? 5 : 8;
      const tabW = Math.floor((legAreaW - tabGap * (LEG_ORDER.length - 1)) / LEG_ORDER.length);
      const tabH = compact ? 32 : 40;
      LEG_ORDER.forEach((legId, idx) => {
        const tx = pad + idx * (tabW + tabGap) + tabW / 2;
        const ty = topBarH / 2;
        const isSelected = save.selectedLeg === legId;
        const stars = save.starsByLeg[legId] ?? 0;
        const badgeHex = legId === "endurance" ? ENDURANCE_CONFIG.badgeHex : TERRAINS[legId].badgeHex;
        const fillCol = isSelected ? import_phaser3.default.Display.Color.HexStringToColor(badgeHex).color : 1976635;
        const tabRect = this.add.rectangle(tx, ty, tabW, tabH, fillCol).setStrokeStyle(isSelected ? 3 : 1.5, isSelected ? 16638023 : 4674921).setInteractive({ useHandCursor: true });
        const shortName = legId === "endurance" ? compact ? "\u2605 ALL 4" : "\u2605 Endurance" : TERRAINS[legId].shortName;
        const starStr = stars > 0 ? " " + "\u2605".repeat(stars) : "";
        const tabTxt = this.add.text(tx, ty, `${shortName}${starStr}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "13px" : "16px",
          color: isSelected ? "#ffffff" : "#cbd5e1",
          stroke: "#0f172a",
          strokeThickness: 3
        }).setOrigin(0.5);
        tabRect.on("pointerdown", () => {
          soundManager.unlockAndStartBgm(this);
          soundManager.playSfx(this, "sfx_click", 0.5);
          save.selectedLeg = legId;
          persistSave();
          this.rebuildUI();
        });
        this.rootContainer.add([tabRect, tabTxt]);
      });
      const coinX = w - pad - coinsBoxW / 2;
      const coinBg = this.add.rectangle(coinX, topBarH / 2, coinsBoxW, tabH, 1976635).setStrokeStyle(2, 16436245);
      const coinTxt = this.add.text(coinX, topBarH / 2, `\u2605 ${save.coins} CR`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "14px" : "18px",
        color: "#fde047",
        stroke: "#0f172a",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.rootContainer.add([coinBg, coinTxt]);
      const contentTop = topBarH + pad;
      const contentH = h - contentTop - pad;
      const leftW = Math.floor((w - pad * 3) * 0.45);
      const rightW = w - pad * 3 - leftW;
      const leftX = pad;
      const rightX = pad * 2 + leftW;
      const previewH = Math.floor(contentH * (compact ? 0.56 : 0.6));
      const statsH = contentH - previewH - (compact ? 8 : 12);
      const previewTerrain = save.selectedLeg === "endurance" ? "gravel" : save.selectedLeg;
      const tCfg = TERRAINS[previewTerrain];
      const previewFrame = this.add.rectangle(leftX + leftW / 2, contentTop + previewH / 2, leftW, previewH, 988970).setStrokeStyle(3, 3718648);
      this.rootContainer.add(previewFrame);
      const bgPreview = this.add.image(leftX + leftW / 2, contentTop + previewH / 2, tCfg.bgKey).setDisplaySize(leftW - 6, previewH - 6);
      this.rootContainer.add(bgPreview);
      const stripH = Math.floor(previewH * 0.24);
      const groundStrip = this.add.tileSprite(leftX + 3, contentTop + previewH - stripH - 3, leftW - 6, stripH, tCfg.texKey).setOrigin(0, 0).setTileScale(0.24, 0.24);
      this.rootContainer.add(groundStrip);
      const legTitleBg = this.add.rectangle(leftX + 12, contentTop + 10, Math.min(leftW - 24, compact ? 190 : 250), compact ? 26 : 32, 988970, 0.84).setOrigin(0, 0).setStrokeStyle(2, 16638023);
      const legTitleTxt = this.add.text(leftX + 20, contentTop + (compact ? 15 : 17), getLegName(save.selectedLeg).toUpperCase(), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "14px" : "18px",
        color: "#fde047"
      }).setOrigin(0, 0);
      this.rootContainer.add([legTitleBg, legTitleTxt]);
      const mechH = Math.min(previewH * 0.68, compact ? 115 : 175);
      const mech = this.add.image(leftX + leftW - (compact ? 42 : 62), contentTop + previewH - stripH + 16, "mechanic").setOrigin(0.5, 1).setScale(mechH / 512);
      this.rootContainer.add(mech);
      const roverScale = Math.min(leftW * 0.56 / 380, compact ? 0.54 : 0.78);
      this.roverBaseY = contentTop + previewH - stripH - 48 * roverScale;
      this.roverPreview = this.add.container(leftX + leftW * 0.4, this.roverBaseY);
      this.roverPreview.setScale(roverScale);
      const body = this.add.image(0, 0, "rover_body").setScale(0.72);
      const tireFrame = TIRES[save.selectedTire].frameIndex;
      const cargoFrame = WEIGHTS[save.selectedWeight].frameIndex;
      this.cargoSprite = this.add.sprite(-36, -68, "cargo", cargoFrame).setOrigin(0.5, 0.96).setScale(0.5);
      this.wheelRear = this.add.sprite(-82, 66, "wheels", tireFrame).setOrigin(0.5, 0.742).setScale(0.36);
      this.wheelFront = this.add.sprite(78, 66, "wheels", tireFrame).setOrigin(0.5, 0.742).setScale(0.36);
      this.roverPreview.add([this.cargoSprite, body, this.wheelRear, this.wheelFront]);
      this.rootContainer.add(this.roverPreview);
      const tipH = compact ? 32 : 38;
      const tipBg = this.add.rectangle(leftX + leftW / 2, contentTop + previewH - tipH / 2 - 3, leftW - 6, tipH, 988970, 0.86);
      const tipTxt = this.add.text(leftX + leftW / 2, contentTop + previewH - tipH / 2 - 3, getLegScienceTip(save.selectedLeg), {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#fef08a",
        align: "center",
        wordWrap: { width: leftW - 22 }
      }).setOrigin(0.5);
      this.rootContainer.add([tipBg, tipTxt]);
      const statsTop = contentTop + previewH + (compact ? 8 : 12);
      const statsBg = this.add.rectangle(leftX + leftW / 2, statsTop + statsH / 2, leftW, statsH, 988970, 0.88).setStrokeStyle(2, 3359061);
      this.rootContainer.add(statsBg);
      const stats = computePreviewStats(save.selectedLeg, save.selectedTire, save.selectedWeight, save.shockLevel);
      const barRows = [
        {
          label: `Traction (\u03BC = ${stats.avgMu.toFixed(2)})`,
          value: stats.traction,
          color: stats.avgMu >= 0.72 ? 2278750 : stats.avgMu >= 0.45 ? 16096779 : 15680580
        },
        {
          label: "Rolling Speed",
          value: stats.speed,
          color: 3718648
        },
        {
          label: `Shock Grip (Lv.${save.shockLevel})`,
          value: stats.stability,
          color: 11032055
        }
      ];
      const rowStep = statsH / 3;
      barRows.forEach((row, i) => {
        const ry = statsTop + rowStep * i + rowStep * 0.5;
        const lbl = this.add.text(leftX + 12, ry - (compact ? 9 : 11), row.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: "#f8fafc"
        }).setOrigin(0, 0.5);
        const barW = leftW - 24;
        const barH = compact ? 10 : 13;
        const barY = ry + (compact ? 7 : 9);
        const track = this.add.rectangle(leftX + 12, barY, barW, barH, 1976635).setOrigin(0, 0.5);
        const fill = this.add.rectangle(leftX + 12, barY, Math.max(8, barW * row.value), barH, row.color).setOrigin(0, 0.5);
        this.rootContainer.add([lbl, track, fill]);
      });
      const sectionGap = compact ? 6 : 10;
      const tireSecH = Math.floor(contentH * 0.44);
      const weightSecH = Math.floor(contentH * 0.21);
      const shockSecH = Math.floor(contentH * 0.16);
      const ctaH = contentH - tireSecH - weightSecH - shockSecH - sectionGap * 3;
      const tirePanel = this.add.rectangle(rightX + rightW / 2, contentTop + tireSecH / 2, rightW, tireSecH, 988970, 0.88).setStrokeStyle(2, 3359061);
      const tireHdr = this.add.text(rightX + 12, contentTop + (compact ? 6 : 8), "TIRE TREADS (Traction vs Rolling Drag)", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "16px",
        color: "#38bdf8"
      }).setOrigin(0, 0);
      this.rootContainer.add([tirePanel, tireHdr]);
      const headerOff = compact ? 24 : 32;
      const cardGap = compact ? 6 : 8;
      const cardW = Math.floor((rightW - 24 - cardGap) / 2);
      const cardH = Math.floor((tireSecH - headerOff - 10 - cardGap) / 2);
      TIRE_ORDER.forEach((tireId, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const cx = rightX + 12 + col * (cardW + cardGap) + cardW / 2;
        const cy = contentTop + headerOff + row * (cardH + cardGap) + cardH / 2;
        const t = TIRES[tireId];
        const active = save.selectedTire === tireId;
        const card = this.add.rectangle(cx, cy, cardW, cardH, active ? 1981023 : 1976635).setStrokeStyle(active ? 3 : 1.5, active ? 16638023 : 4674921).setInteractive({ useHandCursor: true });
        const iconSize = Math.min(cardH - 10, compact ? 42 : 56);
        const icon = this.add.sprite(cx - cardW / 2 + iconSize * 0.58 + 4, cy, "wheels", t.frameIndex).setOrigin(0.5, 0.742).setScale(iconSize / 260);
        const textX = cx - cardW / 2 + iconSize + 12;
        const nameTxt = this.add.text(textX, cy - (compact ? 10 : 12), t.shortName, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "14px" : "17px",
          color: active ? "#fde047" : "#ffffff"
        }).setOrigin(0, 0.5);
        const descTxt = this.add.text(textX, cy + (compact ? 8 : 11), t.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: "#cbd5e1",
          wordWrap: { width: cardW - iconSize - 18 }
        }).setOrigin(0, 0.5);
        card.on("pointerdown", () => {
          soundManager.unlockAndStartBgm(this);
          soundManager.playSfx(this, "sfx_swap", 0.58);
          save.selectedTire = tireId;
          persistSave();
          this.triggerRoverBounce();
          this.rebuildUI();
        });
        this.rootContainer.add([card, icon, nameTxt, descTxt]);
      });
      const weightTop = contentTop + tireSecH + sectionGap;
      const weightPanel = this.add.rectangle(rightX + rightW / 2, weightTop + weightSecH / 2, rightW, weightSecH, 988970, 0.88).setStrokeStyle(2, 3359061);
      const weightHdr = this.add.text(rightX + 12, weightTop + (compact ? 5 : 7), "WEIGHT LOAD (Normal Force vs Acceleration)", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#facc15"
      }).setOrigin(0, 0);
      this.rootContainer.add([weightPanel, weightHdr]);
      const wBtnTop = weightTop + (compact ? 24 : 30);
      const wBtnH = weightSecH - (compact ? 30 : 38);
      const wBtnW = Math.floor((rightW - 24 - cardGap * 2) / 3);
      WEIGHT_ORDER.forEach((wId, idx) => {
        const bx = rightX + 12 + idx * (wBtnW + cardGap) + wBtnW / 2;
        const by = wBtnTop + wBtnH / 2;
        const wCfg = WEIGHTS[wId];
        const active = save.selectedWeight === wId;
        const btn = this.add.rectangle(bx, by, wBtnW, wBtnH, active ? 1981023 : 1976635).setStrokeStyle(active ? 3 : 1.5, active ? 16638023 : 4674921).setInteractive({ useHandCursor: true });
        const lbl = this.add.text(bx, by - (compact ? 7 : 8), wCfg.name, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "13px" : "15px",
          color: active ? "#fde047" : "#ffffff"
        }).setOrigin(0.5);
        const sub = this.add.text(bx, by + (compact ? 9 : 11), wId === "light" ? "Fast Accel" : wId === "medium" ? "Balanced" : "+Grip Force", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: "#94a3b8"
        }).setOrigin(0.5);
        btn.on("pointerdown", () => {
          soundManager.unlockAndStartBgm(this);
          soundManager.playSfx(this, "sfx_swap", 0.55, 0.9);
          save.selectedWeight = wId;
          persistSave();
          this.triggerRoverBounce();
          this.rebuildUI();
        });
        this.rootContainer.add([btn, lbl, sub]);
      });
      const shockTop = weightTop + weightSecH + sectionGap;
      const shockPanel = this.add.rectangle(rightX + rightW / 2, shockTop + shockSecH / 2, rightW, shockSecH, 988970, 0.88).setStrokeStyle(2, 8141549);
      const curShock = getShockTier(save.shockLevel);
      const nextShock = SHOCK_TIERS.find((s) => s.level === save.shockLevel + 1) ?? null;
      const shockTitle = this.add.text(rightX + 12, shockTop + shockSecH * 0.34, `SHOCKS Lv.${curShock.level}: ${curShock.name}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "16px",
        color: "#e9d5ff"
      }).setOrigin(0, 0.5);
      const shockSub = this.add.text(rightX + 12, shockTop + shockSecH * 0.72, curShock.desc, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "10px" : "12px",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5);
      this.rootContainer.add([shockPanel, shockTitle, shockSub]);
      const upgW = compact ? 116 : 148;
      const upgH = Math.max(32, shockSecH - 14);
      const upgX = rightX + rightW - upgW / 2 - 10;
      const upgY = shockTop + shockSecH / 2;
      if (nextShock) {
        const canAfford = save.coins >= nextShock.cost;
        const upgBtn = this.add.rectangle(upgX, upgY, upgW, upgH, canAfford ? 9647082 : 3359061).setStrokeStyle(2, canAfford ? 16638023 : 6583435).setInteractive({ useHandCursor: canAfford });
        const upgTxt = this.add.text(upgX, upgY, `UPGRADE \u2605${nextShock.cost}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: canAfford ? "#ffffff" : "#94a3b8"
        }).setOrigin(0.5);
        upgBtn.on("pointerdown", () => {
          if (!canAfford) return;
          soundManager.unlockAndStartBgm(this);
          soundManager.playSfx(this, "sfx_upgrade", 0.65);
          save.coins -= nextShock.cost;
          save.shockLevel = nextShock.level;
          persistSave();
          this.triggerRoverBounce();
          this.rebuildUI();
        });
        this.rootContainer.add([upgBtn, upgTxt]);
      } else {
        const maxBadge = this.add.rectangle(upgX, upgY, upgW, upgH, 1332013).setStrokeStyle(2, 4906624);
        const maxTxt = this.add.text(upgX, upgY, "MAX LEVEL!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "13px" : "15px",
          color: "#86efac"
        }).setOrigin(0.5);
        this.rootContainer.add([maxBadge, maxTxt]);
      }
      const ctaTop = shockTop + shockSecH + sectionGap;
      const ctaCenterY = ctaTop + ctaH / 2;
      const raceBtn = this.add.rectangle(rightX + rightW / 2, ctaCenterY, rightW, Math.max(40, ctaH), 2278750).setStrokeStyle(4, 1409085).setInteractive({ useHandCursor: true });
      const raceLbl = this.add.text(rightX + rightW / 2, ctaCenterY, `START ${getLegName(save.selectedLeg).toUpperCase()}! \u25B6`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "18px" : "24px",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 5
      }).setOrigin(0.5);
      raceBtn.on("pointerover", () => raceBtn.setFillStyle(1483594));
      raceBtn.on("pointerout", () => raceBtn.setFillStyle(2278750));
      raceBtn.on("pointerdown", () => this.startRace());
      this.rootContainer.add([raceBtn, raceLbl]);
    }
    triggerRoverBounce() {
      this.bounceVel = -210;
    }
    startRace() {
      if (this.starting) return;
      this.starting = true;
      soundManager.unlockAndStartBgm(this);
      soundManager.playSfx(this, "sfx_go", 0.6);
      const save = getSave();
      this.scene.start("RaceScene", {
        legId: save.selectedLeg,
        tireId: save.selectedTire,
        weightId: save.selectedWeight,
        shockLevel: save.shockLevel
      });
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      if (Math.abs(this.bounceOffset) > 0.1 || Math.abs(this.bounceVel) > 0.5) {
        this.bounceVel += -this.bounceOffset * 180 * dt;
        this.bounceVel *= Math.exp(-9 * dt);
        this.bounceOffset += this.bounceVel * dt;
        if (this.roverPreview) {
          this.roverPreview.y = this.roverBaseY + this.bounceOffset;
        }
      }
    }
  };

  // src/scenes/RaceScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/physics/RoverPhysics.ts
  var PIXELS_PER_METER = 18;
  var RoverPhysics = class {
    legId;
    tireId;
    weightId;
    shockLevel;
    lengthMeters;
    // Position & motion in meters and m/s
    xMeters = 0;
    speed = 0;
    // m/s (1 m/s = 3.6 km/h)
    wheelSpeed = 0;
    // m/s equivalent tangential wheel speed
    wheelAngle = 0;
    // radians
    // Vertical suspension & airborne state (pixels relative to terrain height)
    yOffsetPx = 0;
    // <= 0 means airborne above ground
    vyPx = 0;
    pitchRad = 0;
    pitchVel = 0;
    suspensionCompression = 0;
    // -1..+1
    grounded = true;
    // Live friction & telemetry
    currentTerrain;
    effectiveMu = 0.5;
    wheelSlip = 0;
    // 0..1
    onOilTimer = 0;
    oilWobblePhase = 0;
    boostCharge = 0.5;
    // 0..1
    boostActive = false;
    // Run stats
    elapsedTime = 0;
    finished = false;
    maxSpeed = 0;
    muSamples = 0;
    muSum = 0;
    oilHits = 0;
    airTime = 0;
    oilPatches = [];
    constructor(legId, tireId, weightId, shockLevel) {
      this.legId = legId;
      this.tireId = tireId;
      this.weightId = weightId;
      this.shockLevel = shockLevel;
      this.lengthMeters = getLegLength(legId);
      this.currentTerrain = getTerrainAtDistance(legId, 0);
      this.effectiveMu = computeEffectiveMu(this.currentTerrain, tireId, weightId, false);
      this.oilPatches = this.generateOilPatches();
    }
    generateOilPatches() {
      const patches = [];
      const count = this.legId === "endurance" ? 9 : 4;
      const usableStart = 135;
      const usableEnd = this.lengthMeters - 120;
      const step = (usableEnd - usableStart) / count;
      for (let i = 0; i < count; i++) {
        const jitter = Math.sin((i + 1) * 3.7 + this.legId.length * 1.9) * (step * 0.22);
        const x = Math.round(usableStart + step * (i + 0.45) + jitter);
        patches.push({
          xMeters: x,
          widthMeters: 16,
          triggered: false
        });
      }
      return patches;
    }
    /**
     * Returns vertical terrain height offset in pixels (positive = lower on screen, negative = higher hill).
     */
    getTerrainHeightPx(meters) {
      if (meters <= 25) return 0;
      if (meters >= this.lengthMeters - 30) return 0;
      const fadeIn = Math.min(1, (meters - 25) / 40);
      const fadeOut = Math.min(1, (this.lengthMeters - 30 - meters) / 45);
      const env = fadeIn * fadeOut;
      const tId = getTerrainAtDistance(this.legId, meters);
      const cfg = TERRAINS[tId];
      const hill1 = Math.sin(meters * 0.032) * cfg.hillAmp;
      const hill2 = Math.sin(meters * 0.078 + 1.4) * (cfg.hillAmp * 0.42);
      const bumps = Math.sin(meters * 0.36) * (7.5 * cfg.roughness) + Math.sin(meters * 0.67 + 0.9) * (4.2 * cfg.roughness);
      return -(hill1 + hill2 + bumps) * env;
    }
    /**
     * Returns terrain slope dy/dx (in pixels per pixel, negative = uphill going right).
     */
    getTerrainSlope(meters) {
      const dm = 0.8;
      const h1 = this.getTerrainHeightPx(meters - dm);
      const h2 = this.getTerrainHeightPx(meters + dm);
      return (h2 - h1) / (2 * dm * PIXELS_PER_METER);
    }
    /**
     * Returns local terrain bump curvature (second derivative) to trigger suspension impulses.
     */
    getTerrainCurvature(meters) {
      const dm = 1.2;
      const h0 = this.getTerrainHeightPx(meters - dm);
      const h1 = this.getTerrainHeightPx(meters);
      const h2 = this.getTerrainHeightPx(meters + dm);
      return (h2 - 2 * h1 + h0) / (dm * dm);
    }
    step(dt, input) {
      const events = {
        hitOil: false,
        landedHard: false,
        terrainChanged: null,
        finished: false
      };
      const clampedDt = Math.min(0.05, Math.max(1e-3, dt));
      if (!this.finished) {
        this.elapsedTime += clampedDt;
      }
      const prevTerrain = this.currentTerrain;
      this.currentTerrain = getTerrainAtDistance(this.legId, this.xMeters);
      if (this.currentTerrain !== prevTerrain) {
        events.terrainChanged = this.currentTerrain;
      }
      for (const patch of this.oilPatches) {
        if (this.xMeters >= patch.xMeters - 2 && this.xMeters <= patch.xMeters + patch.widthMeters) {
          if (!patch.triggered) {
            patch.triggered = true;
            this.oilHits += 1;
            events.hitOil = true;
          }
          this.onOilTimer = Math.max(this.onOilTimer, 0.72);
        }
      }
      if (this.onOilTimer > 0) {
        this.onOilTimer = Math.max(0, this.onOilTimer - clampedDt);
        this.oilWobblePhase += clampedDt * 18;
      }
      const onOil = this.onOilTimer > 0;
      const tire = TIRES[this.tireId];
      const weight = WEIGHTS[this.weightId];
      const shock = getShockTier(this.shockLevel);
      const terrainCfg = TERRAINS[this.currentTerrain];
      const baseMu = computeEffectiveMu(this.currentTerrain, this.tireId, this.weightId, onOil);
      const contactFactor = this.grounded ? shock.contactRetention + (1 - shock.contactRetention) * (1 - Math.abs(this.suspensionCompression) * 0.5) : 0;
      this.effectiveMu = baseMu * contactFactor;
      const rollingC = computeRollingResistance(this.currentTerrain, this.tireId, this.weightId);
      const g = 9.81;
      if (input.boost && this.boostCharge > 0.12 && this.grounded && !onOil && !this.finished) {
        this.boostActive = true;
        this.boostCharge = Math.max(0, this.boostCharge - clampedDt * 0.58);
      } else {
        this.boostActive = false;
        if (this.grounded && this.speed > 5 && this.effectiveMu > 0.42 && !onOil) {
          this.boostCharge = Math.min(1, this.boostCharge + clampedDt * 0.14 * this.effectiveMu);
        }
      }
      const slope = this.getTerrainSlope(this.xMeters);
      const slopeAngle = Math.atan(slope);
      const gravityAccel = Math.sin(slopeAngle) * g * 1.35;
      const maxTractionAccel = this.effectiveMu * g * 2.15;
      const maxSpeed = 38 * tire.maxSpeedBonus * (this.boostActive ? 1.24 : 1);
      const enginePowerAccel = 26.5 / weight.mass * (this.boostActive ? 1.48 : 1);
      const brakePowerAccel = 28 / Math.sqrt(weight.mass);
      let desiredAccel = 0;
      let targetWheelSpeed = this.speed;
      if (!this.finished) {
        if (input.throttle) {
          const speedFalloff = Math.max(0.12, 1 - Math.max(0, this.speed) / (maxSpeed * 1.15));
          desiredAccel += enginePowerAccel * speedFalloff;
          targetWheelSpeed = Math.min(maxSpeed * 1.3, this.speed + enginePowerAccel * 0.45);
        }
        if (input.brake) {
          if (this.speed > 0.8) {
            desiredAccel -= brakePowerAccel;
            targetWheelSpeed = Math.max(0, this.speed * 0.25);
          } else {
            desiredAccel -= enginePowerAccel * 0.42;
            targetWheelSpeed = -6;
          }
        }
      } else {
        desiredAccel -= Math.sign(this.speed) * Math.min(Math.abs(this.speed) * 2.2, 14);
        targetWheelSpeed = this.speed * 0.8;
      }
      let appliedDriveAccel = 0;
      let slipNow = 0;
      if (this.grounded) {
        if (Math.abs(desiredAccel) > maxTractionAccel) {
          const excessRatio = (Math.abs(desiredAccel) - maxTractionAccel) / Math.max(1, Math.abs(desiredAccel));
          slipNow = Math.min(1, excessRatio * 1.35 + (onOil ? 0.65 : 0));
          const kineticEfficiency = onOil ? 0.45 : 0.78;
          appliedDriveAccel = Math.sign(desiredAccel) * maxTractionAccel * kineticEfficiency;
        } else {
          appliedDriveAccel = desiredAccel;
          slipNow = onOil && Math.abs(this.speed) > 4 ? 0.6 : 0;
        }
      } else {
        appliedDriveAccel = 0;
        slipNow = input.throttle ? 0.5 : 0;
      }
      const rollingDecel = this.grounded && Math.abs(this.speed) > 0.05 ? Math.sign(this.speed) * rollingC * g * 2.4 : 0;
      const aeroDecel = 85e-4 * this.speed * Math.abs(this.speed);
      const oilPenalty = onOil && (input.throttle || input.brake) ? -Math.sign(this.speed) * 3.2 : 0;
      const totalAccel = appliedDriveAccel + gravityAccel - rollingDecel - aeroDecel + oilPenalty;
      this.speed += totalAccel * clampedDt;
      if (this.speed < -7) this.speed = -7;
      if (!input.throttle && !input.brake && Math.abs(this.speed) < 0.15 && Math.abs(gravityAccel) < 0.8) {
        this.speed = 0;
      }
      this.xMeters = Math.max(0, this.xMeters + this.speed * clampedDt);
      this.wheelSpeed += (targetWheelSpeed - this.wheelSpeed) * Math.min(1, clampedDt * 9);
      this.wheelAngle += this.wheelSpeed * PIXELS_PER_METER * clampedDt / 28;
      this.wheelSlip += (slipNow - this.wheelSlip) * Math.min(1, clampedDt * 12);
      const curvature = this.getTerrainCurvature(this.xMeters);
      if (this.grounded) {
        const bumpImpulse = curvature * this.speed * this.speed * 0.022 * weight.bounceMultiplier * (1 - shock.damping * 0.78);
        if (bumpImpulse < -75 && this.speed > 14 && terrainCfg.roughness > 0.22) {
          this.grounded = false;
          this.vyPx = Math.max(-290, bumpImpulse);
          this.pitchVel = -0.8;
        } else {
          const targetComp = Math.max(-0.8, Math.min(0.9, curvature * this.speed * 0.04 * (1 - shock.damping * 0.55)));
          this.suspensionCompression += (targetComp - this.suspensionCompression) * Math.min(1, clampedDt * 14);
          this.yOffsetPx = 0;
          this.vyPx = 0;
        }
      } else {
        this.airTime += clampedDt;
        this.vyPx += 780 * clampedDt;
        this.yOffsetPx += this.vyPx * clampedDt;
        if (this.yOffsetPx >= 0) {
          const impactVy = this.vyPx;
          this.yOffsetPx = 0;
          this.vyPx = 0;
          this.grounded = true;
          this.suspensionCompression = Math.min(1, impactVy / 320);
          if (impactVy > 155) {
            events.landedHard = true;
            const speedScrub = (1 - shock.damping) * 0.16;
            this.speed *= 1 - speedScrub;
          }
        }
      }
      const squatPitch = (input.throttle ? -0.055 : 0) + (input.brake && this.speed > 2 ? 0.065 : 0);
      const oilWobble = onOil ? Math.sin(this.oilWobblePhase) * 0.08 : 0;
      const targetPitch = (this.grounded ? slopeAngle : slopeAngle * 0.55) + squatPitch + oilWobble;
      const pitchStiffness = this.grounded ? 16 : 4;
      this.pitchVel += (targetPitch - this.pitchRad) * pitchStiffness * clampedDt;
      this.pitchVel *= Math.exp(-8.5 * clampedDt);
      this.pitchRad += this.pitchVel * clampedDt;
      if (!this.finished) {
        if (this.speed > this.maxSpeed) this.maxSpeed = this.speed;
        this.muSum += this.effectiveMu;
        this.muSamples += 1;
        if (this.xMeters >= this.lengthMeters) {
          this.finished = true;
          events.finished = true;
        }
      }
      return events;
    }
    getSpeedKmh() {
      return Math.max(0, Math.round(this.speed * 3.6));
    }
    getProgress() {
      return Math.min(1, Math.max(0, this.xMeters / this.lengthMeters));
    }
    getAvgMu() {
      return this.muSamples > 0 ? this.muSum / this.muSamples : this.effectiveMu;
    }
    getEnduranceSegmentIndex() {
      if (this.legId !== "endurance") return 0;
      return Math.min(3, Math.floor(this.xMeters / ENDURANCE_CONFIG.segmentMeters));
    }
  };

  // src/scenes/RaceScene.ts
  var RaceScene = class extends import_phaser4.default.Scene {
    physicsSim;
    legId = "ice";
    tireId = "allterrain";
    weightId = "medium";
    shockLevel = 1;
    // Parallax & terrain rendering
    bgPrimary;
    bgSecondary;
    currentBgKey = "bg_ice";
    terrainCanvasKey = "race_terrain_canvas";
    terrainCanvasTex;
    terrainImage;
    terrainPatterns = {};
    // World objects
    worldContainer;
    oilSprites = [];
    finishArch;
    particleGfx;
    particles = [];
    skidMarks = [];
    // Rover visual assembly
    roverContainer;
    roverChassisGroup;
    roverBodyImg;
    roverCargoImg;
    wheelRear;
    wheelFront;
    shockGfx;
    // HUD
    hudContainer;
    muBarFill;
    muText;
    slipAlertText;
    terrainBadgeBg;
    terrainBadgeText;
    speedText;
    boostBarFill;
    progressMarker;
    progressTrackX = 0;
    progressTrackW = 240;
    timerText;
    zoneBannerText;
    // Touch / keyboard input
    keys;
    touchState = { gas: false, brake: false, boost: false };
    touchControlsContainer;
    // Finish modal
    finishOverlay = null;
    transitioning = false;
    cameraWorldX = 0;
    baseGroundY = 480;
    lastCountdownBeep = -1;
    countdownTimer = 0;
    // brief 0.8s ready-go feel, or immediate control!
    constructor() {
      super({ key: "RaceScene" });
    }
    init(data) {
      const save = getSave();
      this.legId = data?.legId ?? save.selectedLeg;
      this.tireId = data?.tireId ?? save.selectedTire;
      this.weightId = data?.weightId ?? save.selectedWeight;
      this.shockLevel = data?.shockLevel ?? save.shockLevel;
      this.transitioning = false;
      this.particles = [];
      this.skidMarks = [];
      this.touchState = { gas: false, brake: false, boost: false };
      this.finishOverlay = null;
      this.countdownTimer = 0;
      this.lastCountdownBeep = -1;
    }
    create() {
      setGamepadControls(null);
      this.physicsSim = new RoverPhysics(this.legId, this.tireId, this.weightId, this.shockLevel);
      this.cameraWorldX = 0;
      this.baseGroundY = Math.round(this.scale.height * 0.74);
      const initTerrain = this.physicsSim.currentTerrain;
      this.currentBgKey = TERRAINS[initTerrain].bgKey;
      this.bgPrimary = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, this.currentBgKey).setOrigin(0, 0);
      this.bgSecondary = this.add.tileSprite(0, 0, this.scale.width, this.scale.height, this.currentBgKey).setOrigin(0, 0).setAlpha(0);
      this.createOrResizeTerrainCanvas(this.scale.width, this.scale.height);
      this.terrainImage = this.add.image(0, 0, this.terrainCanvasKey).setOrigin(0, 0);
      this.worldContainer = this.add.container(0, 0);
      this.oilSprites = [];
      for (const patch of this.physicsSim.oilPatches) {
        const sprite = this.add.image(0, 0, "oil_patch").setOrigin(0.5, 0.58);
        sprite.setDisplaySize(patch.widthMeters * PIXELS_PER_METER * 0.95, 36);
        const warn = this.add.text(0, 0, "\u26A0 OIL", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#fde047",
          stroke: "#0f172a",
          strokeThickness: 4
        }).setOrigin(0.5);
        this.worldContainer.add([sprite, warn]);
        this.oilSprites.push({ sprite, warn, xMeters: patch.xMeters + patch.widthMeters * 0.5 });
      }
      this.finishArch = this.add.image(0, 0, "finish_arch").setOrigin(0.5, 0.92).setScale(0.68);
      this.worldContainer.add(this.finishArch);
      this.particleGfx = this.add.graphics();
      this.roverContainer = this.add.container(0, 0);
      this.shockGfx = this.add.graphics();
      this.roverChassisGroup = this.add.container(0, 0);
      const tireFrame = TIRES[this.tireId].frameIndex;
      const cargoFrame = WEIGHTS[this.weightId].frameIndex;
      this.roverCargoImg = this.add.sprite(-24, -46, "cargo", cargoFrame).setOrigin(0.5, 0.96).setScale(0.34);
      this.roverBodyImg = this.add.image(0, 0, "rover_body").setScale(0.48);
      this.roverChassisGroup.add([this.roverCargoImg, this.roverBodyImg]);
      this.wheelRear = this.add.sprite(-54, 44, "wheels", tireFrame).setOrigin(0.5, 0.742).setScale(0.245);
      this.wheelFront = this.add.sprite(52, 44, "wheels", tireFrame).setOrigin(0.5, 0.742).setScale(0.245);
      this.roverContainer.add([this.shockGfx, this.roverChassisGroup, this.wheelRear, this.wheelFront]);
      this.hudContainer = this.add.container(0, 0);
      this.touchControlsContainer = this.add.container(0, 0);
      this.buildHUD();
      this.buildTouchControls();
      const kb = this.input.keyboard;
      this.keys = {
        right: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.RIGHT),
        left: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.LEFT),
        up: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.UP),
        down: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.DOWN),
        d: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.D),
        a: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.A),
        w: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.W),
        s: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.S),
        space: kb.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.SPACE)
      };
      kb.on("keydown-R", () => this.restartRace());
      kb.on("keydown-ESC", () => this.goToGarage());
      this.input.once("pointerdown", () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.startEngineLoop(this);
      });
      kb.once("keydown", () => {
        soundManager.unlockAndStartBgm(this);
        soundManager.startEngineLoop(this);
      });
      soundManager.startEngineLoop(this);
      this.layoutScene();
      this.renderTerrainSlice();
      this.syncWorldVisuals(0);
      this.syncGameHandle();
      const onResize = () => {
        if (!this.scene.isActive()) return;
        this.createOrResizeTerrainCanvas(this.scale.width, this.scale.height);
        this.terrainImage.setTexture(this.terrainCanvasKey);
        this.buildHUD();
        this.buildTouchControls();
        this.layoutScene();
        this.renderTerrainSlice();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        soundManager.stopEngineLoop();
      });
    }
    createOrResizeTerrainCanvas(w, h) {
      const cw = Math.max(320, Math.ceil(w));
      const ch = Math.max(240, Math.ceil(h));
      if (this.textures.exists(this.terrainCanvasKey)) {
        this.textures.remove(this.terrainCanvasKey);
      }
      this.terrainCanvasTex = this.textures.createCanvas(this.terrainCanvasKey, cw, ch);
      this.terrainPatterns = {};
      const ctx = this.terrainCanvasTex.context;
      const allTerrains = ["ice", "mud", "gravel", "rubber"];
      for (const tId of allTerrains) {
        const tex = this.textures.get(TERRAINS[tId].texKey);
        const src = tex?.getSourceImage();
        if (src) {
          this.terrainPatterns[tId] = ctx.createPattern(src, "repeat");
        }
      }
    }
    buildHUD() {
      this.hudContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 780 || h < 450;
      const safeLeft = compact ? 14 : 18;
      const safeTop = compact ? 10 : 14;
      const leftW = compact ? 186 : 230;
      const leftH = compact ? 66 : 78;
      const leftPlate = this.add.rectangle(safeLeft, safeTop, leftW, leftH, 988970, 0.84).setOrigin(0, 0).setStrokeStyle(2, 3718648);
      const tCfg = TERRAINS[this.physicsSim.currentTerrain];
      this.terrainBadgeBg = this.add.rectangle(safeLeft + 8, safeTop + 7, compact ? 92 : 112, compact ? 22 : 25, import_phaser4.default.Display.Color.HexStringToColor(tCfg.badgeHex).color).setOrigin(0, 0);
      this.terrainBadgeText = this.add.text(safeLeft + (compact ? 54 : 64), safeTop + (compact ? 18 : 19), tCfg.shortName.toUpperCase(), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.muText = this.add.text(safeLeft + leftW - 8, safeTop + (compact ? 18 : 19), "\u03BC = 0.50", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "14px" : "17px",
        color: "#fde047"
      }).setOrigin(1, 0.5);
      const muLbl = this.add.text(safeLeft + 8, safeTop + (compact ? 38 : 44), "GRIP", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "12px",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5);
      const muBarW = leftW - 56;
      const muTrack = this.add.rectangle(safeLeft + 46, safeTop + (compact ? 38 : 44), muBarW, compact ? 12 : 14, 1976635).setOrigin(0, 0.5);
      this.muBarFill = this.add.rectangle(safeLeft + 46, safeTop + (compact ? 38 : 44), muBarW * 0.5, compact ? 12 : 14, 2278750).setOrigin(0, 0.5);
      this.slipAlertText = this.add.text(safeLeft + leftW / 2, safeTop + leftH - 11, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "12px" : "14px",
        color: "#f87171"
      }).setOrigin(0.5);
      this.hudContainer.add([
        leftPlate,
        this.terrainBadgeBg,
        this.terrainBadgeText,
        this.muText,
        muLbl,
        muTrack,
        this.muBarFill,
        this.slipAlertText
      ]);
      const centerW = Math.min(compact ? 210 : 300, Math.max(150, w - leftW - (compact ? 210 : 280) - 48));
      const centerX = w / 2;
      const centerPlate = this.add.rectangle(centerX, safeTop, centerW, compact ? 52 : 60, 988970, 0.84).setOrigin(0.5, 0).setStrokeStyle(2, 16638023);
      this.timerText = this.add.text(centerX, safeTop + (compact ? 15 : 18), "00:00.0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "17px" : "21px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.progressTrackW = centerW - 28;
      this.progressTrackX = centerX - this.progressTrackW / 2;
      const barY = safeTop + (compact ? 36 : 42);
      this.hudContainer.add([centerPlate, this.timerText]);
      if (this.legId === "endurance") {
        const segColors = [3718648, 10576391, 14251782, 15680580];
        const segW = this.progressTrackW / 4;
        segColors.forEach((col, i) => {
          const seg = this.add.rectangle(this.progressTrackX + i * segW, barY, segW - 1, 9, col, 0.85).setOrigin(0, 0.5);
          this.hudContainer.add(seg);
        });
      } else {
        const progTrack = this.add.rectangle(this.progressTrackX, barY, this.progressTrackW, 9, 3359061).setOrigin(0, 0.5);
        this.hudContainer.add(progTrack);
      }
      const finishDot = this.add.rectangle(this.progressTrackX + this.progressTrackW, barY, 6, 14, 16777215).setOrigin(0.5);
      this.progressMarker = this.add.circle(this.progressTrackX, barY, 6, 16638023).setStrokeStyle(2, 988970);
      this.hudContainer.add([finishDot, this.progressMarker]);
      const rightW = compact ? 182 : 224;
      const rightX = w - safeLeft - rightW;
      const rightPlate = this.add.rectangle(rightX, safeTop, rightW, compact ? 66 : 78, 988970, 0.84).setOrigin(0, 0).setStrokeStyle(2, 3718648);
      this.speedText = this.add.text(rightX + 10, safeTop + (compact ? 18 : 21), "0 km/h", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "18px" : "22px",
        color: "#38bdf8"
      }).setOrigin(0, 0.5);
      const garageBtn = this.add.rectangle(rightX + rightW - 36, safeTop + (compact ? 18 : 20), 60, compact ? 24 : 26, 3359061).setStrokeStyle(1.5, 16638023).setInteractive({ useHandCursor: true });
      const garageLbl = this.add.text(rightX + rightW - 36, safeTop + (compact ? 18 : 20), "GARAGE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "11px",
        color: "#fde047"
      }).setOrigin(0.5);
      garageBtn.on("pointerdown", () => this.goToGarage());
      const boostLbl = this.add.text(rightX + 10, safeTop + (compact ? 45 : 53), "BOOST", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "10px" : "12px",
        color: "#facc15"
      }).setOrigin(0, 0.5);
      const boostTrackW = rightW - 64;
      const boostTrack = this.add.rectangle(rightX + 54, safeTop + (compact ? 45 : 53), boostTrackW, compact ? 11 : 13, 1976635).setOrigin(0, 0.5);
      this.boostBarFill = this.add.rectangle(rightX + 54, safeTop + (compact ? 45 : 53), boostTrackW * 0.5, compact ? 11 : 13, 16096779).setOrigin(0, 0.5);
      this.hudContainer.add([
        rightPlate,
        this.speedText,
        garageBtn,
        garageLbl,
        boostLbl,
        boostTrack,
        this.boostBarFill
      ]);
      this.zoneBannerText = this.add.text(w / 2, safeTop + (compact ? 74 : 90), "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "30px",
        color: "#fde047",
        stroke: "#0f172a",
        strokeThickness: 6
      }).setOrigin(0.5).setAlpha(0);
      this.hudContainer.add(this.zoneBannerText);
      const hintStr = isTouchDevice() ? "Hold GAS to drive \u2022 BRAKE on oil patches \u2022 BOOST on high grip" : "Hold \u2192 / D: Gas  \u2022  \u2190 / A: Brake  \u2022  SPACE: Grip Boost  \u2022  R: Retry";
      const hintBg = this.add.rectangle(w / 2, h - 16, Math.min(w - 220, compact ? 380 : 490), 22, 988970, 0.65);
      const hintTxt = this.add.text(w / 2, h - 16, hintStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      this.hudContainer.add([hintBg, hintTxt]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    buildTouchControls() {
      this.touchControlsContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 780 || h < 450;
      const btnW = compact ? 84 : 96;
      const btnH = compact ? 58 : 66;
      const margin = compact ? 14 : 22;
      const makePedal = (x, y, pw, ph, label, color, border, onChange) => {
        const bg = this.add.rectangle(x, y, pw, ph, color, 0.82).setStrokeStyle(3, border).setInteractive({ useHandCursor: true });
        const txt = this.add.text(x, y, label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "16px" : "18px",
          color: "#ffffff",
          stroke: "#0f172a",
          strokeThickness: 4
        }).setOrigin(0.5);
        bg.on("pointerdown", () => {
          soundManager.unlockAndStartBgm(this);
          soundManager.startEngineLoop(this);
          bg.setScale(0.94);
          onChange(true);
        });
        bg.on("pointerup", () => {
          bg.setScale(1);
          onChange(false);
        });
        bg.on("pointerout", () => {
          bg.setScale(1);
          onChange(false);
        });
        this.touchControlsContainer.add([bg, txt]);
      };
      makePedal(margin + btnW / 2, h - margin - btnH / 2, btnW, btnH, "BRAKE", 15680580, 10033947, (d) => {
        this.touchState.brake = d;
      });
      makePedal(w - margin - btnW / 2, h - margin - btnH / 2, btnW, btnH, "GAS \u25B6", 2278750, 1409085, (d) => {
        this.touchState.gas = d;
      });
      makePedal(
        w - margin - btnW - 12 - btnW * 0.44,
        h - margin - btnH / 2,
        Math.round(btnW * 0.86),
        btnH,
        "BOOST",
        16096779,
        11817737,
        (d) => {
          this.touchState.boost = d;
        }
      );
      this.touchControlsContainer.setScrollFactor(0, 0, true);
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.baseGroundY = Math.round(h * 0.72);
      const bgScale = Math.max(h / 1024, 0.5);
      this.bgPrimary.setSize(w, h).setTileScale(bgScale, bgScale);
      this.bgSecondary.setSize(w, h).setTileScale(bgScale, bgScale);
      const roverScale = w < 720 || h < 440 ? 0.76 : 0.96;
      this.roverContainer.setScale(roverScale);
    }
    readInput() {
      let gpThrottle = false;
      let gpBrake = false;
      let gpBoost = false;
      try {
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const pad of pads) {
            if (!pad) continue;
            if (pad.axes[0] > 0.25 || pad.buttons[7]?.pressed || pad.buttons[0]?.pressed || pad.buttons[15]?.pressed) {
              gpThrottle = true;
            }
            if (pad.axes[0] < -0.25 || pad.buttons[6]?.pressed || pad.buttons[1]?.pressed || pad.buttons[14]?.pressed) {
              gpBrake = true;
            }
            if (pad.buttons[2]?.pressed || pad.buttons[5]?.pressed) {
              gpBoost = true;
            }
          }
        }
      } catch {
      }
      return {
        throttle: this.keys.right.isDown || this.keys.d.isDown || this.keys.up.isDown || this.keys.w.isDown || this.touchState.gas || gpThrottle,
        brake: this.keys.left.isDown || this.keys.a.isDown || this.keys.down.isDown || this.keys.s.isDown || this.touchState.brake || gpBrake,
        boost: this.keys.space.isDown || this.touchState.boost || gpBoost
      };
    }
    /**
     * Public deterministic step used both by Phaser update() and window.game.sim(seconds).
     */
    stepSimulation(dt, forcedInput) {
      const input = forcedInput ?? this.readInput();
      const events = this.physicsSim.step(dt, input);
      if (events.hitOil) {
        soundManager.playSfx(this, "sfx_oil", 0.65);
        this.spawnOilSplash();
      }
      if (events.landedHard) {
        soundManager.playSfx(this, "sfx_bounce", 0.55);
        this.cameras.main.shake(110, 4e-3);
      }
      if (events.terrainChanged) {
        this.onTerrainZoneChanged(events.terrainChanged);
      }
      if (events.finished && !this.finishOverlay) {
        this.handleRaceFinished();
      }
      this.emitSurfaceParticles(dt, input);
      this.updateParticles(dt);
      const speedRatio = Math.min(1, Math.abs(this.physicsSim.speed) / 36);
      soundManager.updateEngine(
        speedRatio,
        input.throttle ? 1 : 0,
        this.physicsSim.wheelSlip,
        this.physicsSim.currentTerrain,
        !this.physicsSim.finished
      );
      this.syncWorldVisuals(dt);
      this.renderTerrainSlice();
      this.updateHUD();
      this.syncGameHandle();
    }
    onTerrainZoneChanged(nextTerrain) {
      const cfg = TERRAINS[nextTerrain];
      if (cfg.bgKey !== this.currentBgKey) {
        this.bgSecondary.setTexture(cfg.bgKey).setAlpha(0);
        this.tweens.add({
          targets: this.bgSecondary,
          alpha: 1,
          duration: 650,
          onComplete: () => {
            this.bgPrimary.setTexture(cfg.bgKey);
            this.bgSecondary.setAlpha(0);
            this.currentBgKey = cfg.bgKey;
          }
        });
      }
      this.zoneBannerText.setText(`ENTERING ${cfg.name.toUpperCase()}!`).setAlpha(1).setScale(0.85);
      this.tweens.killTweensOf(this.zoneBannerText);
      this.tweens.add({
        targets: this.zoneBannerText,
        scale: 1.05,
        duration: 240,
        yoyo: false,
        onComplete: () => {
          this.tweens.add({
            targets: this.zoneBannerText,
            alpha: 0,
            delay: 1100,
            duration: 450
          });
        }
      });
    }
    spawnOilSplash() {
      const rx = this.roverContainer.x;
      const ry = this.roverContainer.y + 42 * this.roverContainer.scaleY;
      const rainbow = [1973067, 2282478, 15235577, 4906624, 16436245];
      for (let i = 0; i < 16; i++) {
        this.particles.push({
          x: rx + (Math.random() - 0.5) * 60,
          y: ry,
          vx: -60 - Math.random() * 140,
          vy: -90 - Math.random() * 160,
          size: 4 + Math.random() * 5,
          color: rainbow[i % rainbow.length],
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8
        });
      }
    }
    emitSurfaceParticles(dt, input) {
      const sim = this.physicsSim;
      if (!sim.grounded || Math.abs(sim.speed) < 1.5) return;
      const tCfg = TERRAINS[sim.currentTerrain];
      const scale = this.roverContainer.scaleY;
      const rearWheelX = this.roverContainer.x - 54 * scale;
      const rearWheelY = this.roverContainer.y + 48 * scale;
      const intensity = Math.min(1, Math.abs(sim.speed) / 28) * 0.45 + sim.wheelSlip * 1.1;
      if (Math.random() < intensity * dt * 42 && this.particles.length < 110) {
        const col = tCfg.particleColors[Math.floor(Math.random() * tCfg.particleColors.length)];
        this.particles.push({
          x: rearWheelX + (Math.random() - 0.5) * 14,
          y: rearWheelY,
          vx: -90 - Math.abs(sim.speed) * 4.5 - Math.random() * 70,
          vy: -45 - sim.wheelSlip * 110 - Math.random() * 60,
          size: sim.currentTerrain === "mud" ? 5 + Math.random() * 5 : 3.5 + Math.random() * 4,
          color: col,
          life: 0.38 + Math.random() * 0.28,
          maxLife: 0.66
        });
      }
      if (sim.boostActive && this.particles.length < 110) {
        this.particles.push({
          x: rearWheelX - 18,
          y: rearWheelY - 20 * scale,
          vx: -180 - Math.random() * 90,
          vy: (Math.random() - 0.5) * 40,
          size: 6 + Math.random() * 5,
          color: Math.random() > 0.5 ? 16347926 : 16638023,
          life: 0.22,
          maxLife: 0.22
        });
      }
      if ((sim.wheelSlip > 0.28 || input.brake && sim.speed > 8) && this.skidMarks.length < 70) {
        const worldX = sim.xMeters * PIXELS_PER_METER - 45;
        const yPx = this.baseGroundY + sim.getTerrainHeightPx(sim.xMeters - 2.2);
        const skidCol = sim.currentTerrain === "rubber" ? 1120295 : sim.currentTerrain === "ice" ? 16777215 : sim.currentTerrain === "mud" ? 3874571 : 7884839;
        this.skidMarks.push({ worldX, yPx, alpha: 0.65, color: skidCol });
      }
    }
    updateParticles(dt) {
      this.particleGfx.clear();
      for (let i = this.skidMarks.length - 1; i >= 0; i--) {
        const sm = this.skidMarks[i];
        sm.alpha -= dt * 0.24;
        const sx = sm.worldX - this.cameraWorldX;
        if (sm.alpha <= 0 || sx < -40) {
          this.skidMarks.splice(i, 1);
          continue;
        }
        this.particleGfx.fillStyle(sm.color, sm.alpha);
        this.particleGfx.fillRect(sx, sm.yPx - 2, 16, 4);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = Math.max(0, p.life / p.maxLife);
        this.particleGfx.fillStyle(p.color, a);
        this.particleGfx.fillCircle(p.x, p.y, p.size * (0.6 + 0.4 * a));
      }
    }
    syncWorldVisuals(_dt) {
      const w = this.scale.width;
      const sim = this.physicsSim;
      const roverScreenAnchorX = Math.round(w * 0.26);
      const roverWorldX = sim.xMeters * PIXELS_PER_METER;
      this.cameraWorldX = roverWorldX - roverScreenAnchorX;
      this.bgPrimary.tilePositionX = this.cameraWorldX * 0.22;
      this.bgSecondary.tilePositionX = this.cameraWorldX * 0.22;
      const groundY = this.baseGroundY + sim.getTerrainHeightPx(sim.xMeters);
      const scale = this.roverContainer.scaleY;
      const wheelRadiusOffset = 68 * scale;
      this.roverContainer.setPosition(roverScreenAnchorX, groundY - wheelRadiusOffset + sim.yOffsetPx);
      this.roverContainer.rotation = sim.pitchRad;
      const compPx = sim.suspensionCompression * 12;
      this.roverChassisGroup.y = compPx;
      this.wheelRear.rotation = sim.wheelAngle;
      this.wheelFront.rotation = sim.wheelAngle;
      this.shockGfx.clear();
      const strutColor = this.shockLevel >= 4 ? 16436245 : this.shockLevel === 3 ? 11032055 : 9741240;
      this.shockGfx.lineStyle(5, strutColor, 1);
      this.shockGfx.lineBetween(-54, 14 + compPx, -54, 42);
      this.shockGfx.lineBetween(52, 14 + compPx, 52, 42);
      for (const item of this.oilSprites) {
        const sx = item.xMeters * PIXELS_PER_METER - this.cameraWorldX;
        const visible = sx > -200 && sx < w + 200;
        item.sprite.setVisible(visible);
        item.warn.setVisible(visible);
        if (visible) {
          const sy = this.baseGroundY + sim.getTerrainHeightPx(item.xMeters);
          const slopeAngle = Math.atan(sim.getTerrainSlope(item.xMeters));
          item.sprite.setPosition(sx, sy + 2).setRotation(slopeAngle);
          item.warn.setPosition(sx, sy - 26 + Math.sin(this.time.now * 8e-3) * 3);
        }
      }
      const finishScreenX = sim.lengthMeters * PIXELS_PER_METER - this.cameraWorldX;
      const finishVisible = finishScreenX > -280 && finishScreenX < w + 280;
      this.finishArch.setVisible(finishVisible);
      if (finishVisible) {
        const fy = this.baseGroundY + sim.getTerrainHeightPx(sim.lengthMeters);
        this.finishArch.setPosition(finishScreenX, fy + 16);
      }
    }
    /**
     * Renders the hilly road silhouette filled with the actual seamless raster terrain texture
     * (tex_ice, tex_mud, tex_gravel, tex_rubber) + distinct surface crust & distance signposts.
     */
    renderTerrainSlice() {
      const ctx = this.terrainCanvasTex.context;
      const cw = this.terrainCanvasTex.width;
      const ch = this.terrainCanvasTex.height;
      ctx.clearRect(0, 0, cw, ch);
      const sim = this.physicsSim;
      const stepPx = 12;
      const activeTerrain = sim.currentTerrain;
      const tCfg = TERRAINS[activeTerrain];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (let sx = 0; sx <= cw + stepPx; sx += stepPx) {
        const meters = (this.cameraWorldX + sx) / PIXELS_PER_METER;
        const gy = this.baseGroundY + sim.getTerrainHeightPx(meters);
        ctx.lineTo(sx, gy);
      }
      ctx.lineTo(cw + stepPx, ch);
      ctx.closePath();
      const pat = this.terrainPatterns[activeTerrain];
      if (pat) {
        ctx.save();
        const patScale = 0.34;
        const offsetX = -(this.cameraWorldX % (1024 * patScale) + 1024 * patScale) % (1024 * patScale);
        ctx.translate(offsetX, this.baseGroundY - 120);
        ctx.scale(patScale, patScale);
        ctx.fillStyle = pat;
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = tCfg.crustColor;
        ctx.fill();
      }
      ctx.beginPath();
      for (let sx = 0; sx <= cw + stepPx; sx += stepPx) {
        const meters = (this.cameraWorldX + sx) / PIXELS_PER_METER;
        const gy = this.baseGroundY + sim.getTerrainHeightPx(meters);
        if (sx === 0) ctx.moveTo(sx, gy);
        else ctx.lineTo(sx, gy);
      }
      ctx.lineWidth = 10;
      ctx.strokeStyle = tCfg.crustColor;
      ctx.stroke();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = tCfg.crustBorderColor;
      ctx.stroke();
      if (this.legId === "endurance") {
        for (let seg = 1; seg <= 3; seg++) {
          const segM = seg * ENDURANCE_CONFIG.segmentMeters;
          const sx = segM * PIXELS_PER_METER - this.cameraWorldX;
          if (sx >= -40 && sx <= cw + 40) {
            const gy = this.baseGroundY + sim.getTerrainHeightPx(segM);
            const nextT = getTerrainAtDistance("endurance", segM + 1);
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(sx - 3, gy - 64, 6, 66);
            ctx.fillStyle = TERRAINS[nextT].badgeHex;
            ctx.fillRect(sx - 44, gy - 84, 88, 24);
            ctx.strokeStyle = "#fde047";
            ctx.lineWidth = 2;
            ctx.strokeRect(sx - 44, gy - 84, 88, 24);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 12px VarelaRound, sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(TERRAINS[nextT].shortName.toUpperCase(), sx, gy - 68);
          }
        }
      }
      const firstM = Math.max(200, Math.floor(this.cameraWorldX / PIXELS_PER_METER / 200) * 200);
      for (let m = firstM; m < sim.lengthMeters - 60; m += 200) {
        const sx = m * PIXELS_PER_METER - this.cameraWorldX;
        if (sx < -40 || sx > cw + 40) continue;
        const gy = this.baseGroundY + sim.getTerrainHeightPx(m);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(sx - 2, gy - 34, 4, 34);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(sx - 22, gy - 48, 44, 18);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 22, gy - 48, 44, 18);
        ctx.fillStyle = "#0f172a";
        ctx.font = "bold 11px VarelaRound, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${m}m`, sx, gy - 35);
      }
      ctx.restore();
      this.terrainCanvasTex.refresh();
    }
    updateHUD() {
      const sim = this.physicsSim;
      const tCfg = TERRAINS[sim.currentTerrain];
      this.terrainBadgeBg.setFillStyle(import_phaser4.default.Display.Color.HexStringToColor(tCfg.badgeHex).color);
      this.terrainBadgeText.setText(tCfg.shortName.toUpperCase());
      const mu = sim.effectiveMu;
      this.muText.setText(`\u03BC = ${mu.toFixed(2)}`);
      const compact = this.scale.width < 780 || this.scale.height < 450;
      const leftW = compact ? 186 : 230;
      const maxBarW = leftW - 56;
      this.muBarFill.width = Math.max(6, Math.min(1, mu / 1.05) * maxBarW);
      const muColor = sim.onOilTimer > 0 ? 15235577 : mu >= 0.65 ? 2278750 : mu >= 0.36 ? 16096779 : 15680580;
      this.muBarFill.setFillStyle(muColor);
      if (sim.onOilTimer > 0) {
        this.slipAlertText.setText("\u26A0 OIL SLICK! FEATHER GAS!").setColor("#f0abfc");
      } else if (!sim.grounded) {
        this.slipAlertText.setText("AIRBORNE \u2014 0 GRIP!").setColor("#fde047");
      } else if (sim.wheelSlip > 0.32) {
        this.slipAlertText.setText("WHEEL SLIP!").setColor("#f87171");
      } else {
        this.slipAlertText.setText("");
      }
      const mins = Math.floor(sim.elapsedTime / 60);
      const secs = sim.elapsedTime % 60;
      const secStr = secs < 10 ? `0${secs.toFixed(1)}` : secs.toFixed(1);
      this.timerText.setText(`${mins > 0 ? `${mins}:` : ""}${secStr}s`);
      this.progressMarker.x = this.progressTrackX + sim.getProgress() * this.progressTrackW;
      this.speedText.setText(`${sim.getSpeedKmh()} km/h`);
      const rightW = compact ? 182 : 224;
      const boostMaxW = rightW - 64;
      this.boostBarFill.width = Math.max(4, sim.boostCharge * boostMaxW);
      this.boostBarFill.setFillStyle(sim.boostActive ? 2278750 : 16096779);
    }
    handleRaceFinished() {
      soundManager.playSfx(this, "sfx_finish", 0.68);
      const sim = this.physicsSim;
      const [t1, t2, t3] = getLegStarTimes(this.legId);
      const stars = sim.elapsedTime <= t3 ? 3 : sim.elapsedTime <= t2 ? 2 : sim.elapsedTime <= t1 ? 1 : 1;
      const baseCoins = this.legId === "endurance" ? 55 : 25;
      const coinsEarned = baseCoins + stars * (this.legId === "endurance" ? 25 : 15);
      const save = getSave();
      const prevBest = save.bestTimeByLeg[this.legId];
      const isNewBest = !prevBest || sim.elapsedTime < prevBest;
      if (isNewBest) {
        save.bestTimeByLeg[this.legId] = Math.round(sim.elapsedTime * 100) / 100;
      }
      if (stars > (save.starsByLeg[this.legId] ?? 0)) {
        save.starsByLeg[this.legId] = stars;
      }
      save.coins += coinsEarned;
      persistSave();
      const summary = {
        legId: this.legId,
        tireId: this.tireId,
        weightId: this.weightId,
        timeSeconds: sim.elapsedTime,
        stars,
        coinsEarned,
        isNewBest,
        avgMu: sim.getAvgMu(),
        maxSpeedKmh: Math.round(sim.maxSpeed * 3.6),
        oilHits: sim.oilHits,
        airTimeSeconds: sim.airTime
      };
      this.showFinishOverlay(summary);
    }
    showFinishOverlay(summary) {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 740 || h < 440;
      const overlay = this.add.container(0, 0);
      const dim = this.add.rectangle(w / 2, h / 2, w, h, 988970, 0.72);
      const cardW = Math.min(w - 28, compact ? 480 : 580);
      const cardH = Math.min(h - 24, compact ? 310 : 380);
      const card = this.add.rectangle(w / 2, h / 2, cardW, cardH, 1451579).setStrokeStyle(4, 16638023);
      const mechH = Math.min(cardH * 0.62, compact ? 150 : 210);
      const mech = this.add.image(w / 2 - cardW * 0.34, h / 2 + cardH * 0.32, "mechanic").setOrigin(0.5, 1).setScale(mechH / 512);
      const textColX = w / 2 + cardW * 0.08;
      const title = this.add.text(textColX, h / 2 - cardH * 0.36, `${getLegName(summary.legId).toUpperCase()} CLEAR!`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "30px",
        color: "#fde047",
        stroke: "#0f172a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const starStr = "\u2605".repeat(summary.stars) + "\u2606".repeat(3 - summary.stars);
      const starsTxt = this.add.text(textColX, h / 2 - cardH * 0.2, starStr, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "28px" : "36px",
        color: "#facc15",
        stroke: "#0f172a",
        strokeThickness: 5
      }).setOrigin(0.5);
      const statsLines = [
        `Time: ${summary.timeSeconds.toFixed(1)}s ${summary.isNewBest ? "(NEW BEST!)" : ""}`,
        `Avg Grip (\u03BC): ${summary.avgMu.toFixed(2)}  \u2022  Top: ${summary.maxSpeedKmh} km/h`,
        `Oil Patches Hit: ${summary.oilHits}  \u2022  Earned: +${summary.coinsEarned} CR`
      ];
      const statsTxt = this.add.text(textColX, h / 2 + cardH * 0.02, statsLines.join("\n"), {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "16px",
        color: "#f1f5f9",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      const btnY = h / 2 + cardH * 0.32;
      const btnW = compact ? 136 : 162;
      const btnH = compact ? 42 : 48;
      const nextIdx = LEG_ORDER.indexOf(this.legId) + 1;
      const hasNext = nextIdx < LEG_ORDER.length;
      const nextLabel = hasNext ? "NEXT LEG \u25B6" : "GARAGE";
      const nextBtn = this.add.rectangle(textColX + btnW * 0.54, btnY, btnW, btnH, 2278750).setStrokeStyle(3, 1409085).setInteractive({ useHandCursor: true });
      const nextTxt = this.add.text(textColX + btnW * 0.54, btnY, nextLabel, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "16px" : "19px",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5);
      nextBtn.on("pointerdown", () => {
        if (hasNext) {
          getSave().selectedLeg = LEG_ORDER[nextIdx];
          persistSave();
        }
        this.goToGarage();
      });
      const retryBtn = this.add.rectangle(textColX - btnW * 0.54, btnY, btnW, btnH, 3900150).setStrokeStyle(3, 1920728).setInteractive({ useHandCursor: true });
      const retryTxt = this.add.text(textColX - btnW * 0.54, btnY, "RETRY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "16px" : "19px",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5);
      retryBtn.on("pointerdown", () => this.restartRace());
      overlay.add([dim, card, mech, title, starsTxt, statsTxt, nextBtn, nextTxt, retryBtn, retryTxt]);
      overlay.setScrollFactor(0, 0, true);
      this.finishOverlay = overlay;
    }
    restartRace() {
      if (this.transitioning) return;
      this.transitioning = true;
      soundManager.playSfx(this, "sfx_click", 0.5);
      this.scene.restart({
        legId: this.legId,
        tireId: this.tireId,
        weightId: this.weightId,
        shockLevel: this.shockLevel
      });
    }
    goToGarage() {
      if (this.transitioning) return;
      this.transitioning = true;
      soundManager.playSfx(this, "sfx_click", 0.5);
      this.scene.start("GarageScene");
    }
    syncGameHandle() {
      if (!window.game) return;
      const sim = this.physicsSim;
      const save = getSave();
      window.game.state = {
        screen: sim.finished ? "gameover" : "playing",
        score: Math.round(sim.xMeters),
        lives: 3,
        leg: this.legId,
        terrain: sim.currentTerrain,
        speedKmh: sim.getSpeedKmh(),
        mu: Math.round(sim.effectiveMu * 100) / 100,
        progress: Math.round(sim.getProgress() * 1e3) / 1e3,
        time: Math.round(sim.elapsedTime * 100) / 100,
        coins: save.coins,
        shockLevel: save.shockLevel,
        tire: this.tireId,
        weight: this.weightId,
        onOil: sim.onOilTimer > 0,
        player: {
          x: Math.round(sim.xMeters * 10) / 10,
          y: Math.round(sim.yOffsetPx * 10) / 10,
          vx: Math.round(sim.speed * 10) / 10,
          vy: Math.round(sim.vyPx * 10) / 10
        }
      };
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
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
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1b2d45",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, GarageScene, RaceScene]
  };
  var phaserGame = new import_phaser5.default.Game(config);
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 3,
      leg: "ice",
      terrain: "ice",
      speedKmh: 0,
      mu: 0.5,
      progress: 0,
      time: 0,
      coins: 0,
      shockLevel: 1,
      tire: "allterrain",
      weight: "medium",
      onOil: false,
      player: { x: 0, y: 0, vx: 0, vy: 0 }
    },
    sim(seconds) {
      const race = phaserGame.scene.getScene("RaceScene");
      if (race && phaserGame.scene.isActive("RaceScene")) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          race.stepSimulation(dt, { throttle: true, brake: false, boost: false });
        }
      }
    },
    pause() {
      phaserGame.loop.sleep();
    },
    resume() {
      phaserGame.loop.wake();
    },
    setConfig(tire, weight, leg) {
      const save = getSave();
      save.selectedTire = tire;
      save.selectedWeight = weight;
      if (leg) save.selectedLeg = leg;
      persistSave();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWo1cTFSbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3JhbGx5RGF0YS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kTWFuYWdlci50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9HYXJhZ2VTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1JhY2VTY2VuZS50cyIsICIuLi9zcmMvcGh5c2ljcy9Sb3ZlclBoeXNpY3MudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhcmFnZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FyYWdlU2NlbmUnO1xuaW1wb3J0IHsgUmFjZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmFjZVNjZW5lJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMZWdJZCwgVGlyZUlkLCBXZWlnaHRJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIEVuYWJsZXMgY29udGludW91cyBoYXJkd2FyZS1yZXBlYXRlZCBVVnMgb24gZnVsbC1mcmFtZSBSRVBFQVQgVGlsZVNwcml0ZXNcbiAqIHNvIFBoYXNlciA0IFdlYkdMIDEgdHJpbGluZWFyIG1pcG1hcHBpbmcgcmVuZGVycyB6ZXJvIHRpbGUgc2VhbXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IGFueSB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxYjJkNDUnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhcmFnZVNjZW5lLCBSYWNlU2NlbmVdLFxufTtcblxuY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgbGVnOiAnaWNlJyxcbiAgICB0ZXJyYWluOiAnaWNlJyxcbiAgICBzcGVlZEttaDogMCxcbiAgICBtdTogMC41LFxuICAgIHByb2dyZXNzOiAwLFxuICAgIHRpbWU6IDAsXG4gICAgY29pbnM6IDAsXG4gICAgc2hvY2tMZXZlbDogMSxcbiAgICB0aXJlOiAnYWxsdGVycmFpbicsXG4gICAgd2VpZ2h0OiAnbWVkaXVtJyxcbiAgICBvbk9pbDogZmFsc2UsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHZ4OiAwLCB2eTogMCB9LFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFjZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1JhY2VTY2VuZScpIGFzIFJhY2VTY2VuZSB8IG51bGw7XG4gICAgaWYgKHJhY2UgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnUmFjZVNjZW5lJykpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHJhY2Uuc3RlcFNpbXVsYXRpb24oZHQsIHsgdGhyb3R0bGU6IHRydWUsIGJyYWtlOiBmYWxzZSwgYm9vc3Q6IGZhbHNlIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKTogdm9pZCB7XG4gICAgcGhhc2VyR2FtZS5sb29wLnNsZWVwKCk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBwaGFzZXJHYW1lLmxvb3Aud2FrZSgpO1xuICB9LFxuICBzZXRDb25maWcodGlyZTogVGlyZUlkLCB3ZWlnaHQ6IFdlaWdodElkLCBsZWc/OiBMZWdJZCk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgc2F2ZS5zZWxlY3RlZFRpcmUgPSB0aXJlO1xuICAgIHNhdmUuc2VsZWN0ZWRXZWlnaHQgPSB3ZWlnaHQ7XG4gICAgaWYgKGxlZykgc2F2ZS5zZWxlY3RlZExlZyA9IGxlZztcbiAgICBwZXJzaXN0U2F2ZSgpO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFlM2E1ZicpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLyAyIC0gNDYsICdGUklDVElPTiBURVJSQUlOIFJBTExZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIgKyAxMiwgMzIwLCAyMiwgMHgwZjE3MmEsIDAuODUpLnNldFN0cm9rZVN0eWxlKDMsIDB4MzhiZGY4KTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyIC0gMTU2LCBoIC8gMiArIDEyLCAwLCAxNCwgMHgyMmM1NWUpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHVzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoIC8gMiArIDQ0LCAnVHVuaW5nIHJvdmVyICYgbG9hZGluZyB0ZXJyYWlucy4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHA6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IDMxMiAqIHA7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQub25jZSgnY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICB0aXRsZS5kZXN0cm95KCk7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICAgIHN0YXR1cy5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAoMjA0OHgxMDI0IHNlYW1sZXNzIGhvcml6b250YWwgcGFyYWxsYXgpXG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19pY2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX2ljZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX211ZCcsICdhc3NldHMvYmFja2dyb3VuZHMvYmdfbXVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfZ3JhdmVsJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iZ19ncmF2ZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19ydWJiZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL2JnX3J1YmJlci5wbmcnKTtcblxuICAgIC8vIFRlcnJhaW4gc2VhbWxlc3MgMTAyNHgxMDI0IHN1cmZhY2UgdGV4dHVyZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RleF9pY2UnLCAnYXNzZXRzL3RlcnJhaW4vdGV4X2ljZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RleF9tdWQnLCAnYXNzZXRzL3RlcnJhaW4vdGV4X211ZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RleF9ncmF2ZWwnLCAnYXNzZXRzL3RlcnJhaW4vdGV4X2dyYXZlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RleF9ydWJiZXInLCAnYXNzZXRzL3RlcnJhaW4vdGV4X3J1YmJlci5wbmcnKTtcblxuICAgIC8vIEZvcmVncm91bmQgc3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVjaGFuaWMnLCAnYXNzZXRzL3Nwcml0ZXMvbWVjaGFuaWMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb3Zlcl9ib2R5JywgJ2Fzc2V0cy9zcHJpdGVzL3JvdmVyX2JvZHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvaWxfcGF0Y2gnLCAnYXNzZXRzL3Nwcml0ZXMvb2lsX3BhdGNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmluaXNoX2FyY2gnLCAnYXNzZXRzL3Nwcml0ZXMvZmluaXNoX2FyY2gucG5nJyk7XG5cbiAgICAvLyBNdWx0aS1zdGF0ZSBzcHJpdGVzaGVldHMgKDIwNDh4NTEyLCA1MTJ4NTEyIGZyYW1lcylcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3doZWVscycsICdhc3NldHMvc3ByaXRlcy93aGVlbHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjYXJnbycsICdhc3NldHMvc3ByaXRlcy9jYXJnb19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fcmFsbHknLCAnYXNzZXRzL2F1ZGlvL2JnbV9yYWxseS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zd2FwJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3dhcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF91cGdyYWRlJywgJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9vaWwnLCAnYXNzZXRzL2F1ZGlvL3NmeF9vaWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZmluaXNoJywgJ2Fzc2V0cy9hdWRpby9zZnhfZmluaXNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JvdW5jZScsICdhc3NldHMvYXVkaW8vc2Z4X2JvdW5jZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9iZWVwJywgJ2Fzc2V0cy9hdWRpby9zZnhfYmVlcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9nbycsICdhc3NldHMvYXVkaW8vc2Z4X2dvLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBhc3luYyBjcmVhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCB1c2VzIExpbGl0YU9uZSAmIFZhcmVsYVJvdW5kIGNsZWFubHlcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG5cbiAgICBhd2FpdCBoeWRyYXRlU2F2ZSgpO1xuICAgIHNvdW5kTWFuYWdlci5pbml0RnJvbVNhdmUoKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBMZWdJZCxcbiAgU2hvY2tVcGdyYWRlVGllcixcbiAgVGVycmFpbkNvbmZpZyxcbiAgVGVycmFpbklkLFxuICBUaXJlQ29uZmlnLFxuICBUaXJlSWQsXG4gIFdlaWdodENvbmZpZyxcbiAgV2VpZ2h0SWQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRFUlJBSU5fT1JERVI6IFRlcnJhaW5JZFtdID0gWydpY2UnLCAnbXVkJywgJ2dyYXZlbCcsICdydWJiZXInXTtcbmV4cG9ydCBjb25zdCBMRUdfT1JERVI6IExlZ0lkW10gPSBbJ2ljZScsICdtdWQnLCAnZ3JhdmVsJywgJ3J1YmJlcicsICdlbmR1cmFuY2UnXTtcblxuZXhwb3J0IGNvbnN0IFRFUlJBSU5TOiBSZWNvcmQ8VGVycmFpbklkLCBUZXJyYWluQ29uZmlnPiA9IHtcbiAgaWNlOiB7XG4gICAgaWQ6ICdpY2UnLFxuICAgIG5hbWU6ICdJY2UgU2hlZXRzJyxcbiAgICBzaG9ydE5hbWU6ICdJY2UnLFxuICAgIGJhc2VNdTogMC4yMixcbiAgICByb2xsaW5nRHJhZzogMC4wMjUsXG4gICAgcm91Z2huZXNzOiAwLjI4LFxuICAgIGhpbGxBbXA6IDM0LFxuICAgIGxlbmd0aE1ldGVyczogOTAwLFxuICAgIHN0YXJUaW1lczogWzQ0LCAzNCwgMjddLFxuICAgIGJnS2V5OiAnYmdfaWNlJyxcbiAgICB0ZXhLZXk6ICd0ZXhfaWNlJyxcbiAgICBhY2NlbnRDb2xvcjogMHgzOGJkZjgsXG4gICAgY3J1c3RDb2xvcjogJyNlMGY3ZmYnLFxuICAgIGNydXN0Qm9yZGVyQ29sb3I6ICcjMDI4NGM3JyxcbiAgICBwYXJ0aWNsZUNvbG9yczogWzB4ZmZmZmZmLCAweGJhZTZmZCwgMHg3ZGQzZmNdLFxuICAgIGJhZGdlSGV4OiAnIzAyODRjNycsXG4gICAgc2NpZW5jZVRpcDogJ0ljZSBoYXMgc3VwZXIgbG93IGZyaWN0aW9uISBTdHVkZGVkIHRpcmVzIGJpdGUgaW4sIGFuZCBleHRyYSB3ZWlnaHQgYm9vc3RzIGdyaXAuJyxcbiAgfSxcbiAgbXVkOiB7XG4gICAgaWQ6ICdtdWQnLFxuICAgIG5hbWU6ICdXZXQgTXVkJyxcbiAgICBzaG9ydE5hbWU6ICdNdWQnLFxuICAgIGJhc2VNdTogMC4zNixcbiAgICByb2xsaW5nRHJhZzogMC4xNDUsXG4gICAgcm91Z2huZXNzOiAwLjYyLFxuICAgIGhpbGxBbXA6IDQ2LFxuICAgIGxlbmd0aE1ldGVyczogOTAwLFxuICAgIHN0YXJUaW1lczogWzQ4LCAzOCwgMzBdLFxuICAgIGJnS2V5OiAnYmdfbXVkJyxcbiAgICB0ZXhLZXk6ICd0ZXhfbXVkJyxcbiAgICBhY2NlbnRDb2xvcjogMHhhMTYyMDcsXG4gICAgY3J1c3RDb2xvcjogJyM3ODQ0MjEnLFxuICAgIGNydXN0Qm9yZGVyQ29sb3I6ICcjM2YyMjBlJyxcbiAgICBwYXJ0aWNsZUNvbG9yczogWzB4NmIzZTFlLCAweDRhMjkxMiwgMHg4YzU2MmNdLFxuICAgIGJhZGdlSGV4OiAnIzg1NGQwZScsXG4gICAgc2NpZW5jZVRpcDogJ1dldCBtdWQgY2xvZ3Mgc2xpY2sgdGlyZXMgYW5kIGFkZHMgaGVhdnkgZHJhZy4gS25vYmJ5IHRyZWFkcyBkaWcgcmlnaHQgdGhyb3VnaCEnLFxuICB9LFxuICBncmF2ZWw6IHtcbiAgICBpZDogJ2dyYXZlbCcsXG4gICAgbmFtZTogJ0dyYXZlbCBSb2FkcycsXG4gICAgc2hvcnROYW1lOiAnR3JhdmVsJyxcbiAgICBiYXNlTXU6IDAuNTgsXG4gICAgcm9sbGluZ0RyYWc6IDAuMDg1LFxuICAgIHJvdWdobmVzczogMC44NSxcbiAgICBoaWxsQW1wOiA1NixcbiAgICBsZW5ndGhNZXRlcnM6IDk1MCxcbiAgICBzdGFyVGltZXM6IFs0NSwgMzUsIDI4XSxcbiAgICBiZ0tleTogJ2JnX2dyYXZlbCcsXG4gICAgdGV4S2V5OiAndGV4X2dyYXZlbCcsXG4gICAgYWNjZW50Q29sb3I6IDB4ZDk3NzA2LFxuICAgIGNydXN0Q29sb3I6ICcjZTZjMjhiJyxcbiAgICBjcnVzdEJvcmRlckNvbG9yOiAnIzhjNWEyYicsXG4gICAgcGFydGljbGVDb2xvcnM6IFsweGQ2YjI3YywgMHhhODdkNDgsIDB4ZjNlMWMwXSxcbiAgICBiYWRnZUhleDogJyNjMjQxMGMnLFxuICAgIHNjaWVuY2VUaXA6ICdMb29zZSBncmF2ZWwga2lja3MgcGViYmxlcyBhbmQgYm91bmNlcyBoYXJkLiBVcGdyYWRlIHNob2NrcyB0byBrZWVwIHRpcmVzIHBsYW50ZWQhJyxcbiAgfSxcbiAgcnViYmVyOiB7XG4gICAgaWQ6ICdydWJiZXInLFxuICAgIG5hbWU6ICdSdWJiZXIgVHJhY2tzJyxcbiAgICBzaG9ydE5hbWU6ICdSdWJiZXInLFxuICAgIGJhc2VNdTogMC45MixcbiAgICByb2xsaW5nRHJhZzogMC4wMyxcbiAgICByb3VnaG5lc3M6IDAuMTYsXG4gICAgaGlsbEFtcDogMjQsXG4gICAgbGVuZ3RoTWV0ZXJzOiAxMDUwLFxuICAgIHN0YXJUaW1lczogWzQwLCAzMSwgMjRdLFxuICAgIGJnS2V5OiAnYmdfcnViYmVyJyxcbiAgICB0ZXhLZXk6ICd0ZXhfcnViYmVyJyxcbiAgICBhY2NlbnRDb2xvcjogMHhlZjQ0NDQsXG4gICAgY3J1c3RDb2xvcjogJyMzNzQxNTEnLFxuICAgIGNydXN0Qm9yZGVyQ29sb3I6ICcjZWY0NDQ0JyxcbiAgICBwYXJ0aWNsZUNvbG9yczogWzB4MWYyOTM3LCAweDRiNTU2MywgMHg5Y2EzYWZdLFxuICAgIGJhZGdlSGV4OiAnI2RjMjYyNicsXG4gICAgc2NpZW5jZVRpcDogJ0hpZ2gtZ3JpcCBydWJiZXIgcmV3YXJkcyBTbW9vdGggdGlyZXMgYW5kIExpZ2h0IGNhcmdvIGZvciBtYXhpbXVtIHRvcCBzcGVlZCEnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEVORFVSQU5DRV9DT05GSUcgPSB7XG4gIGlkOiAnZW5kdXJhbmNlJyBhcyBjb25zdCxcbiAgbmFtZTogJ0VuZHVyYW5jZSBSYWxseScsXG4gIHNob3J0TmFtZTogJ0VuZHVyYW5jZScsXG4gIHNlZ21lbnRNZXRlcnM6IDU1MCwgLy8gNCB4IDU1MCA9IDIyMDBtIG5vbnN0b3AgYWNyb3NzIGFsbCA0IHRlcnJhaW5zIVxuICBsZW5ndGhNZXRlcnM6IDIyMDAsXG4gIHN0YXJUaW1lczogWzEwNSwgODQsIDY4XSBhcyBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0sXG4gIGJhZGdlSGV4OiAnIzdjM2FlZCcsXG4gIHNjaWVuY2VUaXA6ICdBbGwgNCB0ZXJyYWlucyBub25zdG9wISBCYWxhbmNlIHRyYWN0aW9uICYgcm9sbGluZyByZXNpc3RhbmNlIGZvciBldmVyeSBzdXJmYWNlLicsXG59O1xuXG5leHBvcnQgY29uc3QgVElSRVM6IFJlY29yZDxUaXJlSWQsIFRpcmVDb25maWc+ID0ge1xuICBzbW9vdGg6IHtcbiAgICBpZDogJ3Ntb290aCcsXG4gICAgbmFtZTogJ1Ntb290aCBTbGljaycsXG4gICAgc2hvcnROYW1lOiAnU21vb3RoJyxcbiAgICBmcmFtZUluZGV4OiAwLFxuICAgIG11QnlUZXJyYWluOiB7IGljZTogMC4xNCwgbXVkOiAwLjIyLCBncmF2ZWw6IDAuNTIsIHJ1YmJlcjogMS4wNiB9LFxuICAgIHJvbGxpbmdEcmFnOiAwLjAxNSxcbiAgICBtYXhTcGVlZEJvbnVzOiAxLjE2LFxuICAgIGFjY2VudEhleDogJyNlZjQ0NDQnLFxuICAgIGRlc2M6ICdGYXN0ZXN0IG9uIFJ1YmJlcjsgc2xpZGVzIHdpbGRseSBvbiBJY2UgJiBNdWQhJyxcbiAgfSxcbiAgYWxsdGVycmFpbjoge1xuICAgIGlkOiAnYWxsdGVycmFpbicsXG4gICAgbmFtZTogJ0FsbC1UZXJyYWluJyxcbiAgICBzaG9ydE5hbWU6ICdBbGwtVGVycmFpbicsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICBtdUJ5VGVycmFpbjogeyBpY2U6IDAuNTIsIG11ZDogMC42NCwgZ3JhdmVsOiAwLjgwLCBydWJiZXI6IDAuODggfSxcbiAgICByb2xsaW5nRHJhZzogMC4wNDgsXG4gICAgbWF4U3BlZWRCb251czogMS4wLFxuICAgIGFjY2VudEhleDogJyM2NDc0OGInLFxuICAgIGRlc2M6ICdCYWxhbmNlZCBncmlwICYgc3BlZWQgYWNyb3NzIGFsbCA0IHRlcnJhaW5zLicsXG4gIH0sXG4gIGtub2JieToge1xuICAgIGlkOiAna25vYmJ5JyxcbiAgICBuYW1lOiAnS25vYmJ5IE11ZCcsXG4gICAgc2hvcnROYW1lOiAnS25vYmJ5JyxcbiAgICBmcmFtZUluZGV4OiAyLFxuICAgIG11QnlUZXJyYWluOiB7IGljZTogMC40NCwgbXVkOiAwLjkyLCBncmF2ZWw6IDAuOTQsIHJ1YmJlcjogMC43MiB9LFxuICAgIHJvbGxpbmdEcmFnOiAwLjA5NSxcbiAgICBtYXhTcGVlZEJvbnVzOiAwLjkxLFxuICAgIGFjY2VudEhleDogJyNmOTczMTYnLFxuICAgIGRlc2M6ICdEZWVwIGx1Z3MgZ3JpcCBNdWQgJiBHcmF2ZWw7IGhpZ2hlciBkcmFnLicsXG4gIH0sXG4gIHN0dWRkZWQ6IHtcbiAgICBpZDogJ3N0dWRkZWQnLFxuICAgIG5hbWU6ICdTdHVkZGVkIEljZScsXG4gICAgc2hvcnROYW1lOiAnU3R1ZGRlZCcsXG4gICAgZnJhbWVJbmRleDogMyxcbiAgICBtdUJ5VGVycmFpbjogeyBpY2U6IDAuOTIsIG11ZDogMC41OCwgZ3JhdmVsOiAwLjc0LCBydWJiZXI6IDAuNjQgfSxcbiAgICByb2xsaW5nRHJhZzogMC4wODgsXG4gICAgbWF4U3BlZWRCb251czogMC45MCxcbiAgICBhY2NlbnRIZXg6ICcjMGVhNWU5JyxcbiAgICBkZXNjOiAnTWV0YWwgc3R1ZHMgYml0ZSBpbnRvIEljZTsgbm9pc3kgb24gUnViYmVyLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgVElSRV9PUkRFUjogVGlyZUlkW10gPSBbJ3Ntb290aCcsICdhbGx0ZXJyYWluJywgJ2tub2JieScsICdzdHVkZGVkJ107XG5cbmV4cG9ydCBjb25zdCBXRUlHSFRTOiBSZWNvcmQ8V2VpZ2h0SWQsIFdlaWdodENvbmZpZz4gPSB7XG4gIGxpZ2h0OiB7XG4gICAgaWQ6ICdsaWdodCcsXG4gICAgbmFtZTogJ0xpZ2h0IExvYWQnLFxuICAgIGZyYW1lSW5kZXg6IDAsXG4gICAgbWFzczogMS4wLFxuICAgIHNsaXBwZXJ5R3JpcEJvbnVzOiAwLjAsXG4gICAgYm91bmNlTXVsdGlwbGllcjogMS4xMixcbiAgICBkZXNjOiAnRmFzdGVzdCBhY2NlbCwgbGlnaHRlciBncmlwIG9uIHNsaWNrIGljZS4nLFxuICB9LFxuICBtZWRpdW06IHtcbiAgICBpZDogJ21lZGl1bScsXG4gICAgbmFtZTogJ01lZGl1bSBDcmF0ZScsXG4gICAgZnJhbWVJbmRleDogMSxcbiAgICBtYXNzOiAxLjI2LFxuICAgIHNsaXBwZXJ5R3JpcEJvbnVzOiAwLjE0LFxuICAgIGJvdW5jZU11bHRpcGxpZXI6IDEuMCxcbiAgICBkZXNjOiAnU3RlYWR5IGJhbGFuY2Ugb2YgdHJhY3Rpb24gJiBhY2NlbGVyYXRpb24uJyxcbiAgfSxcbiAgaGVhdnk6IHtcbiAgICBpZDogJ2hlYXZ5JyxcbiAgICBuYW1lOiAnSGVhdnkgQmFsbGFzdCcsXG4gICAgZnJhbWVJbmRleDogMixcbiAgICBtYXNzOiAxLjU2LFxuICAgIHNsaXBwZXJ5R3JpcEJvbnVzOiAwLjI4LFxuICAgIGJvdW5jZU11bHRpcGxpZXI6IDAuOTAsXG4gICAgZGVzYzogJ0hpZ2ggbm9ybWFsLWZvcmNlIGdyaXA7IHNsb3dlciBjbGltYiAmIGFjY2VsLicsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV0VJR0hUX09SREVSOiBXZWlnaHRJZFtdID0gWydsaWdodCcsICdtZWRpdW0nLCAnaGVhdnknXTtcblxuZXhwb3J0IGNvbnN0IFNIT0NLX1RJRVJTOiBTaG9ja1VwZ3JhZGVUaWVyW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICBuYW1lOiAnU3RvY2sgU3ByaW5ncycsXG4gICAgY29zdDogMCxcbiAgICBkYW1waW5nOiAwLjM1LFxuICAgIGNvbnRhY3RSZXRlbnRpb246IDAuNjIsXG4gICAgZGVzYzogJ0Jhc2ljIHNwcmluZ3MuIEJvdW5jZXMgb24gcm91Z2ggZ3JhdmVsICYgbXVkLicsXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogMixcbiAgICBuYW1lOiAnVHdpbi1UdWJlIFNob2NrcycsXG4gICAgY29zdDogNDAsXG4gICAgZGFtcGluZzogMC41NCxcbiAgICBjb250YWN0UmV0ZW50aW9uOiAwLjc2LFxuICAgIGRlc2M6ICcrMjUlIGJ1bXAgZGFtcGluZyBmb3Igc3RlYWRpZXIgdHJhY3Rpb24uJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiAzLFxuICAgIG5hbWU6ICdHYXMgQ29pbG92ZXJzJyxcbiAgICBjb3N0OiA5MCxcbiAgICBkYW1waW5nOiAwLjcyLFxuICAgIGNvbnRhY3RSZXRlbnRpb246IDAuODgsXG4gICAgZGVzYzogJys1MCUgYnVtcCBhYnNvcnB0aW9uICYgY3Jpc3AgY3Jlc3QgbGFuZGluZ3MuJyxcbiAgfSxcbiAge1xuICAgIGxldmVsOiA0LFxuICAgIG5hbWU6ICdQcm8gSHlkcmF1bGljIEJvb3N0ZXJzJyxcbiAgICBjb3N0OiAxNjAsXG4gICAgZGFtcGluZzogMC44OCxcbiAgICBjb250YWN0UmV0ZW50aW9uOiAwLjk2LFxuICAgIGRlc2M6ICdNYXggc3VzcGVuc2lvbiEgVGlyZXMgc3RheSBnbHVlZCBvdmVyIGJ1bXBzLicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2hvY2tUaWVyKGxldmVsOiBudW1iZXIpOiBTaG9ja1VwZ3JhZGVUaWVyIHtcbiAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU0hPQ0tfVElFUlMubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihsZXZlbCkgLSAxKSk7XG4gIHJldHVybiBTSE9DS19USUVSU1tpZHhdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGVnTGVuZ3RoKGxlZ0lkOiBMZWdJZCk6IG51bWJlciB7XG4gIHJldHVybiBsZWdJZCA9PT0gJ2VuZHVyYW5jZScgPyBFTkRVUkFOQ0VfQ09ORklHLmxlbmd0aE1ldGVycyA6IFRFUlJBSU5TW2xlZ0lkXS5sZW5ndGhNZXRlcnM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMZWdOYW1lKGxlZ0lkOiBMZWdJZCk6IHN0cmluZyB7XG4gIHJldHVybiBsZWdJZCA9PT0gJ2VuZHVyYW5jZScgPyBFTkRVUkFOQ0VfQ09ORklHLm5hbWUgOiBURVJSQUlOU1tsZWdJZF0ubmFtZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExlZ1N0YXJUaW1lcyhsZWdJZDogTGVnSWQpOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0ge1xuICByZXR1cm4gbGVnSWQgPT09ICdlbmR1cmFuY2UnID8gRU5EVVJBTkNFX0NPTkZJRy5zdGFyVGltZXMgOiBURVJSQUlOU1tsZWdJZF0uc3RhclRpbWVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGVnU2NpZW5jZVRpcChsZWdJZDogTGVnSWQpOiBzdHJpbmcge1xuICByZXR1cm4gbGVnSWQgPT09ICdlbmR1cmFuY2UnID8gRU5EVVJBTkNFX0NPTkZJRy5zY2llbmNlVGlwIDogVEVSUkFJTlNbbGVnSWRdLnNjaWVuY2VUaXA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUZXJyYWluQXREaXN0YW5jZShsZWdJZDogTGVnSWQsIG1ldGVyczogbnVtYmVyKTogVGVycmFpbklkIHtcbiAgaWYgKGxlZ0lkICE9PSAnZW5kdXJhbmNlJykgcmV0dXJuIGxlZ0lkO1xuICBjb25zdCBpZHggPSBNYXRoLm1pbihcbiAgICBURVJSQUlOX09SREVSLmxlbmd0aCAtIDEsXG4gICAgTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihtZXRlcnMgLyBFTkRVUkFOQ0VfQ09ORklHLnNlZ21lbnRNZXRlcnMpKVxuICApO1xuICByZXR1cm4gVEVSUkFJTl9PUkRFUltpZHhdO1xufVxuXG4vKipcbiAqIENvbXB1dGUgZWZmZWN0aXZlIGZyaWN0aW9uIGNvZWZmaWNpZW50IChtdSkgZm9yIGEgZ2l2ZW4gdGlyZSArIHdlaWdodCArIHRlcnJhaW4uXG4gKiBTaG93cyB0aGUgcGh5c2ljcyBvZiBzdXJmYWNlLXRpcmUgcGFpcmluZyArIHdlaWdodCBub3JtYWwtZm9yY2UgYXNzaXN0YW5jZSBvbiBzbGlwcGVyeSBzdXJmYWNlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVFZmZlY3RpdmVNdShcbiAgdGVycmFpbklkOiBUZXJyYWluSWQsXG4gIHRpcmVJZDogVGlyZUlkLFxuICB3ZWlnaHRJZDogV2VpZ2h0SWQsXG4gIG9uT2lsOiBib29sZWFuXG4pOiBudW1iZXIge1xuICBpZiAob25PaWwpIHJldHVybiAwLjA2O1xuICBjb25zdCB0aXJlID0gVElSRVNbdGlyZUlkXTtcbiAgY29uc3Qgd2VpZ2h0ID0gV0VJR0hUU1t3ZWlnaHRJZF07XG4gIGNvbnN0IGJhc2VQYWlyTXUgPSB0aXJlLm11QnlUZXJyYWluW3RlcnJhaW5JZF07XG4gIC8vIEV4dHJhIHdlaWdodCBpbmNyZWFzZXMgbm9ybWFsIGZvcmNlIChOID0gbWcpLCBoZWxwaW5nIGJpdGUgb24gbG93LWZyaWN0aW9uIHN1cmZhY2VzXG4gIGNvbnN0IHNsaXBwZXJpbmVzcyA9IE1hdGgubWF4KDAsIDEgLSBiYXNlUGFpck11KTtcbiAgY29uc3Qgd2VpZ2h0Qm9udXMgPSB3ZWlnaHQuc2xpcHBlcnlHcmlwQm9udXMgKiAoMC40NSArIDAuNTUgKiBzbGlwcGVyaW5lc3MpO1xuICByZXR1cm4gTWF0aC5taW4oMS4wOCwgTWF0aC5tYXgoMC4xMCwgYmFzZVBhaXJNdSArIHdlaWdodEJvbnVzKSk7XG59XG5cbi8qKlxuICogQ29tcHV0ZSBlZmZlY3RpdmUgcm9sbGluZyByZXNpc3RhbmNlIGZvciBhIHRpcmUgKyB0ZXJyYWluICsgd2VpZ2h0IGNvbWJvLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVJvbGxpbmdSZXNpc3RhbmNlKFxuICB0ZXJyYWluSWQ6IFRlcnJhaW5JZCxcbiAgdGlyZUlkOiBUaXJlSWQsXG4gIHdlaWdodElkOiBXZWlnaHRJZFxuKTogbnVtYmVyIHtcbiAgY29uc3QgdGVycmFpbiA9IFRFUlJBSU5TW3RlcnJhaW5JZF07XG4gIGNvbnN0IHRpcmUgPSBUSVJFU1t0aXJlSWRdO1xuICBjb25zdCB3ZWlnaHQgPSBXRUlHSFRTW3dlaWdodElkXTtcbiAgLy8gU3R1ZGRlZCB0aXJlcyBkcmFnIGV4dHJhIG9uIHJ1YmJlcjsga25vYmJ5IHRpcmVzIGRyYWcgbGVzcyBpbiBtdWQgdGhhbiBzbW9vdGggdGlyZXMgYm9nZ2luZyBkb3duXG4gIGxldCBleHRyYSA9IDA7XG4gIGlmICh0aXJlSWQgPT09ICdzdHVkZGVkJyAmJiB0ZXJyYWluSWQgPT09ICdydWJiZXInKSBleHRyYSA9IDAuMDU1O1xuICBpZiAodGlyZUlkID09PSAnc21vb3RoJyAmJiB0ZXJyYWluSWQgPT09ICdtdWQnKSBleHRyYSA9IDAuMDY7XG4gIHJldHVybiAodGVycmFpbi5yb2xsaW5nRHJhZyArIHRpcmUucm9sbGluZ0RyYWcgKyBleHRyYSkgKiAoMC44NSArIDAuMTUgKiB3ZWlnaHQubWFzcyk7XG59XG5cbi8qKlxuICogUHJldmlldyBzdGF0cyAoMC4uMSkgZm9yIHRoZSBHYXJhZ2UgVUkgYmFycy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQcmV2aWV3U3RhdHMoXG4gIGxlZ0lkOiBMZWdJZCxcbiAgdGlyZUlkOiBUaXJlSWQsXG4gIHdlaWdodElkOiBXZWlnaHRJZCxcbiAgc2hvY2tMZXZlbDogbnVtYmVyXG4pOiB7IHRyYWN0aW9uOiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHN0YWJpbGl0eTogbnVtYmVyOyBhdmdNdTogbnVtYmVyIH0ge1xuICBjb25zdCB0ZXJyYWluczogVGVycmFpbklkW10gPSBsZWdJZCA9PT0gJ2VuZHVyYW5jZScgPyBURVJSQUlOX09SREVSIDogW2xlZ0lkXTtcbiAgbGV0IHN1bU11ID0gMDtcbiAgbGV0IHN1bURyYWcgPSAwO1xuICBmb3IgKGNvbnN0IHQgb2YgdGVycmFpbnMpIHtcbiAgICBzdW1NdSArPSBjb21wdXRlRWZmZWN0aXZlTXUodCwgdGlyZUlkLCB3ZWlnaHRJZCwgZmFsc2UpO1xuICAgIHN1bURyYWcgKz0gY29tcHV0ZVJvbGxpbmdSZXNpc3RhbmNlKHQsIHRpcmVJZCwgd2VpZ2h0SWQpO1xuICB9XG4gIGNvbnN0IGF2Z011ID0gc3VtTXUgLyB0ZXJyYWlucy5sZW5ndGg7XG4gIGNvbnN0IGF2Z0RyYWcgPSBzdW1EcmFnIC8gdGVycmFpbnMubGVuZ3RoO1xuICBjb25zdCB0aXJlID0gVElSRVNbdGlyZUlkXTtcbiAgY29uc3Qgd2VpZ2h0ID0gV0VJR0hUU1t3ZWlnaHRJZF07XG4gIGNvbnN0IHNob2NrID0gZ2V0U2hvY2tUaWVyKHNob2NrTGV2ZWwpO1xuXG4gIGNvbnN0IHRyYWN0aW9uID0gTWF0aC5taW4oMSwgTWF0aC5tYXgoMC4wOCwgYXZnTXUgLyAxLjA1KSk7XG4gIGNvbnN0IHJhd1NwZWVkID0gKHRpcmUubWF4U3BlZWRCb251cyAvICgwLjgyICsgMC4xOCAqIHdlaWdodC5tYXNzKSkgLSBhdmdEcmFnICogMi4xO1xuICBjb25zdCBzcGVlZCA9IE1hdGgubWluKDEsIE1hdGgubWF4KDAuMTUsIChyYXdTcGVlZCAtIDAuMzUpIC8gMC44MCkpO1xuICBjb25zdCBzdGFiaWxpdHkgPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjIsIHNob2NrLmNvbnRhY3RSZXRlbnRpb24gKiAoMC45MiArIDAuMDggKiB3ZWlnaHQubWFzcykpKTtcblxuICByZXR1cm4geyB0cmFjdGlvbiwgc3BlZWQsIHN0YWJpbGl0eSwgYXZnTXUgfTtcbn1cbiIsICJpbXBvcnQgeyBMZWdJZCwgU2F2ZURhdGEsIFRpcmVJZCwgV2VpZ2h0SWQgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IExFR19PUkRFUiwgVElSRV9PUkRFUiwgV0VJR0hUX09SREVSIH0gZnJvbSAnLi9kYXRhL3JhbGx5RGF0YSc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2ZyaWN0aW9uX3JhbGx5X3NhdmVfdjEnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogMCxcbiAgc2hvY2tMZXZlbDogMSxcbiAgc2VsZWN0ZWRMZWc6ICdpY2UnLFxuICBzZWxlY3RlZFRpcmU6ICdhbGx0ZXJyYWluJyxcbiAgc2VsZWN0ZWRXZWlnaHQ6ICdtZWRpdW0nLFxuICBzdGFyc0J5TGVnOiB7XG4gICAgaWNlOiAwLFxuICAgIG11ZDogMCxcbiAgICBncmF2ZWw6IDAsXG4gICAgcnViYmVyOiAwLFxuICAgIGVuZHVyYW5jZTogMCxcbiAgfSxcbiAgYmVzdFRpbWVCeUxlZzoge30sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmxldCBjdXJyZW50U2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbmxldCBhdXRvU2F2ZVVuc3ViOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBzdGFyc1JhdyA9IChvYmouc3RhcnNCeUxlZyAmJiB0eXBlb2Ygb2JqLnN0YXJzQnlMZWcgPT09ICdvYmplY3QnID8gb2JqLnN0YXJzQnlMZWcgOiB7fSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IGJlc3RSYXcgPSAob2JqLmJlc3RUaW1lQnlMZWcgJiYgdHlwZW9mIG9iai5iZXN0VGltZUJ5TGVnID09PSAnb2JqZWN0JyA/IG9iai5iZXN0VGltZUJ5TGVnIDoge30pIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuXG4gIGNvbnN0IHN0YXJzQnlMZWc6IFJlY29yZDxMZWdJZCwgbnVtYmVyPiA9IHtcbiAgICBpY2U6IDAsXG4gICAgbXVkOiAwLFxuICAgIGdyYXZlbDogMCxcbiAgICBydWJiZXI6IDAsXG4gICAgZW5kdXJhbmNlOiAwLFxuICB9O1xuICBmb3IgKGNvbnN0IGxlZyBvZiBMRUdfT1JERVIpIHtcbiAgICBjb25zdCB2ID0gc3RhcnNSYXdbbGVnXTtcbiAgICBzdGFyc0J5TGVnW2xlZ10gPSB0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5mbG9vcih2KSkpIDogMDtcbiAgfVxuXG4gIGNvbnN0IGJlc3RUaW1lQnlMZWc6IFBhcnRpYWw8UmVjb3JkPExlZ0lkLCBudW1iZXI+PiA9IHt9O1xuICBmb3IgKGNvbnN0IGxlZyBvZiBMRUdfT1JERVIpIHtcbiAgICBjb25zdCB2ID0gYmVzdFJhd1tsZWddO1xuICAgIGlmICh0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPiAwKSB7XG4gICAgICBiZXN0VGltZUJ5TGVnW2xlZ10gPSB2O1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNlbGVjdGVkTGVnID0gTEVHX09SREVSLmluY2x1ZGVzKG9iai5zZWxlY3RlZExlZyBhcyBMZWdJZCkgPyAob2JqLnNlbGVjdGVkTGVnIGFzIExlZ0lkKSA6IERFRkFVTFRfU0FWRS5zZWxlY3RlZExlZztcbiAgY29uc3Qgc2VsZWN0ZWRUaXJlID0gVElSRV9PUkRFUi5pbmNsdWRlcyhvYmouc2VsZWN0ZWRUaXJlIGFzIFRpcmVJZCkgPyAob2JqLnNlbGVjdGVkVGlyZSBhcyBUaXJlSWQpIDogREVGQVVMVF9TQVZFLnNlbGVjdGVkVGlyZTtcbiAgY29uc3Qgc2VsZWN0ZWRXZWlnaHQgPSBXRUlHSFRfT1JERVIuaW5jbHVkZXMob2JqLnNlbGVjdGVkV2VpZ2h0IGFzIFdlaWdodElkKSA/IChvYmouc2VsZWN0ZWRXZWlnaHQgYXMgV2VpZ2h0SWQpIDogREVGQVVMVF9TQVZFLnNlbGVjdGVkV2VpZ2h0O1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBjb2luczogdHlwZW9mIG9iai5jb2lucyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5jb2lucykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5jb2lucykpIDogMCxcbiAgICBzaG9ja0xldmVsOlxuICAgICAgdHlwZW9mIG9iai5zaG9ja0xldmVsID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnNob2NrTGV2ZWwpXG4gICAgICAgID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oNCwgTWF0aC5mbG9vcihvYmouc2hvY2tMZXZlbCkpKVxuICAgICAgICA6IDEsXG4gICAgc2VsZWN0ZWRMZWcsXG4gICAgc2VsZWN0ZWRUaXJlLFxuICAgIHNlbGVjdGVkV2VpZ2h0LFxuICAgIHN0YXJzQnlMZWcsXG4gICAgYmVzdFRpbWVCeUxlZyxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjdXJyZW50U2F2ZTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNBVkVfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcpIHtcbiAgICAgICAgY3VycmVudFNhdmUgPSBzYW5pdGl6ZVNhdmUocmF3KTtcbiAgICAgIH1cbiAgICAgIGlmICghYXV0b1NhdmVVbnN1YiAmJiBzdG9yYWdlLm9uQXV0b1NhdmUpIHtcbiAgICAgICAgYXV0b1NhdmVVbnN1YiA9IHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBjdXJyZW50U2F2ZSB9KSxcbiAgICAgICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBjdXJyZW50U2F2ZTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgYmFjayBzYWZlbHlcbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oU0FWRV9LRVkpO1xuICAgIGlmIChsb2NhbCkge1xuICAgICAgY3VycmVudFNhdmUgPSBzYW5pdGl6ZVNhdmUoSlNPTi5wYXJzZShsb2NhbCkpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtRmFsbGJhY2suZ2V0KFNBVkVfS0VZKTtcbiAgICBpZiAobWVtKSBjdXJyZW50U2F2ZSA9IHNhbml0aXplU2F2ZShtZW0pO1xuICB9XG4gIHJldHVybiBjdXJyZW50U2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICBjb25zdCBzbmFwc2hvdCA9IHN0cnVjdHVyZWRDbG9uZShjdXJyZW50U2F2ZSk7XG4gIG1lbUZhbGxiYWNrLnNldChTQVZFX0tFWSwgc25hcHNob3QpO1xuICB0cnkge1xuICAgIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAoc3RvcmFnZSkge1xuICAgICAgdm9pZCBzdG9yYWdlLnNldChTQVZFX0tFWSwgc25hcHNob3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlXG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KHNuYXBzaG90KSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3ggaWZyYW1lIHdpdGhvdXQgbG9jYWxTdG9yYWdlOyBtZW1GYWxsYmFjayBob2xkcyBzdGF0ZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1RvdWNoRGV2aWNlKCk6IGJvb2xlYW4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcpIHJldHVybiBmYWxzZTtcbiAgcmV0dXJuIChcbiAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHxcbiAgICAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3cgfHxcbiAgICAobmF2aWdhdG9yLm1heFRvdWNoUG9pbnRzID8/IDApID4gMFxuICApO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2V0R2FtZXBhZENvbnRyb2xzKGNvbnRyb2xzOiB1bmtub3duIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scz8uKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIHdoZW4gcnVubmluZyBzdGFuZGFsb25lXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBUZXJyYWluSWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRTYXZlLCBwZXJzaXN0U2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuLyoqXG4gKiBNYW5hZ2VzIEJHTSwgbGF5ZXJlZCBXQVYgc291bmQgZWZmZWN0cywgYW5kIGEgbGl2ZSBXZWJBdWRpbyBlbmdpbmUgKyBzdXJmYWNlLXNsaXAgc3ludGguXG4gKiBBdWRpbyBzdGFydHMgc3RyaWN0bHkgYWZ0ZXIgdGhlIGZpcnN0IHVzZXIgZ2VzdHVyZSBzbyBicm93c2VyIGF1dG9wbGF5IHBvbGljaWVzIG5ldmVyIGJsb2NrIGl0LlxuICovXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGJnbTogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcblxuICAvLyBMaXZlIHByb2NlZHVyYWwgV2ViQXVkaW8gbm9kZXMgZm9yIGVuZ2luZSBodW0gJiB0aXJlIHNsaXBcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGVuZ2luZU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbmdpbmVTdWJPc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZW5naW5lR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbGlwTm9pc2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNsaXBGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbGlwR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBlbmdpbmVSdW5uaW5nID0gZmFsc2U7XG5cbiAgcHVibGljIGluaXRGcm9tU2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gZ2V0U2F2ZSgpLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZShzY2VuZTogUGhhc2VyLlNjZW5lKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGdldFNhdmUoKS5tdXRlZCA9IHRoaXMubXV0ZWQ7XG4gICAgcGVyc2lzdFNhdmUoKTtcbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAodGhpcy5lbmdpbmVHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLmVuZ2luZUdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zbGlwR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5zbGlwR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wNCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICBzY2VuZS5zb3VuZC5tdXRlID0gdGhpcy5tdXRlZDtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgY29uc3Qgd2ViQXVkaW9Tb3VuZCA9IHNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICAgIGlmICh3ZWJBdWRpb1NvdW5kLmNvbnRleHQgJiYgd2ViQXVkaW9Tb3VuZC5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICB2b2lkIHdlYkF1ZGlvU291bmQuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ20gJiYgc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fcmFsbHknKSkge1xuICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2JnbV9yYWxseScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0IH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIFdpbGwgcmV0cnkgb24gbmV4dCBnZXN0dXJlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoc2NlbmU6IFBoYXNlci5TY2VuZSwga2V5OiBzdHJpbmcsIHZvbHVtZSA9IDAuNTUsIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lLCByYXRlIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGJsb2NrcyBiZWZvcmUgZmlyc3QgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydEVuZ2luZUxvb3Aoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmVuZ2luZVJ1bm5pbmcpIHJldHVybjtcbiAgICBjb25zdCB3ZWJBdWRpb1NvdW5kID0gc2NlbmUuc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgIGNvbnN0IGN0eCA9IHdlYkF1ZGlvU291bmQuY29udGV4dDtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuXG4gICAgdHJ5IHtcbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgICBjb25zdCBlbmdpbmVHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGVuZ2luZUdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG5cbiAgICAgIGNvbnN0IGVuZ2luZUZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGVuZ2luZUZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZW5naW5lRmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDQyMDtcblxuICAgICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MxLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjMS5mcmVxdWVuY3kudmFsdWUgPSA2MjtcblxuICAgICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBvc2MyLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjMi5mcmVxdWVuY3kudmFsdWUgPSAxMjQ7XG5cbiAgICAgIG9zYzEuY29ubmVjdChlbmdpbmVGaWx0ZXIpO1xuICAgICAgb3NjMi5jb25uZWN0KGVuZ2luZUZpbHRlcik7XG4gICAgICBlbmdpbmVGaWx0ZXIuY29ubmVjdChlbmdpbmVHYWluKTtcbiAgICAgIGVuZ2luZUdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuXG4gICAgICBvc2MxLnN0YXJ0KCk7XG4gICAgICBvc2MyLnN0YXJ0KCk7XG5cbiAgICAgIC8vIFN1cmZhY2Ugc2xpcCAvIHRpcmUgc2tpZCBub2lzZVxuICAgICAgY29uc3QgYnVmTGVuID0gY3R4LnNhbXBsZVJhdGUgKiAxLjU7XG4gICAgICBjb25zdCBub2lzZUJ1ZiA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmTGVuLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgICBjb25zdCBkYXRhID0gbm9pc2VCdWYuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZkxlbjsgaSsrKSB7XG4gICAgICAgIGRhdGFbaV0gPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgICB9XG4gICAgICBjb25zdCBzbGlwTm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzbGlwTm9pc2UuYnVmZmVyID0gbm9pc2VCdWY7XG4gICAgICBzbGlwTm9pc2UubG9vcCA9IHRydWU7XG5cbiAgICAgIGNvbnN0IHNsaXBGaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBzbGlwRmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgc2xpcEZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxMjAwO1xuICAgICAgc2xpcEZpbHRlci5RLnZhbHVlID0gMS41O1xuXG4gICAgICBjb25zdCBzbGlwR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzbGlwR2Fpbi5nYWluLnZhbHVlID0gMDtcblxuICAgICAgc2xpcE5vaXNlLmNvbm5lY3Qoc2xpcEZpbHRlcik7XG4gICAgICBzbGlwRmlsdGVyLmNvbm5lY3Qoc2xpcEdhaW4pO1xuICAgICAgc2xpcEdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc2xpcE5vaXNlLnN0YXJ0KCk7XG5cbiAgICAgIHRoaXMuZW5naW5lT3NjID0gb3NjMTtcbiAgICAgIHRoaXMuZW5naW5lU3ViT3NjID0gb3NjMjtcbiAgICAgIHRoaXMuZW5naW5lR2FpbiA9IGVuZ2luZUdhaW47XG4gICAgICB0aGlzLnNsaXBOb2lzZSA9IHNsaXBOb2lzZTtcbiAgICAgIHRoaXMuc2xpcEZpbHRlciA9IHNsaXBGaWx0ZXI7XG4gICAgICB0aGlzLnNsaXBHYWluID0gc2xpcEdhaW47XG4gICAgICB0aGlzLmVuZ2luZVJ1bm5pbmcgPSB0cnVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5lbmdpbmVSdW5uaW5nID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUVuZ2luZShcbiAgICBzcGVlZFJhdGlvOiBudW1iZXIsXG4gICAgdGhyb3R0bGU6IG51bWJlcixcbiAgICBzbGlwOiBudW1iZXIsXG4gICAgdGVycmFpbjogVGVycmFpbklkLFxuICAgIGFjdGl2ZTogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZW5naW5lUnVubmluZyB8fCAhdGhpcy5jdHggfHwgIXRoaXMuZW5naW5lT3NjIHx8ICF0aGlzLmVuZ2luZVN1Yk9zYyB8fCAhdGhpcy5lbmdpbmVHYWluIHx8ICF0aGlzLnNsaXBHYWluIHx8ICF0aGlzLnNsaXBGaWx0ZXIpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIWFjdGl2ZSkge1xuICAgICAgdGhpcy5lbmdpbmVHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICB0aGlzLnNsaXBHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcnBtRnJlcSA9IDU4ICsgc3BlZWRSYXRpbyAqIDExMCArIHRocm90dGxlICogMzIgKyBzbGlwICogNDg7XG4gICAgdGhpcy5lbmdpbmVPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShycG1GcmVxLCBub3csIDAuMDUpO1xuICAgIHRoaXMuZW5naW5lU3ViT3NjLmZyZXF1ZW5jeS5zZXRUYXJnZXRBdFRpbWUocnBtRnJlcSAqIDIuMDEsIG5vdywgMC4wNSk7XG4gICAgY29uc3Qgdm9sID0gMC4wMzIgKyB0aHJvdHRsZSAqIDAuMDI4ICsgc3BlZWRSYXRpbyAqIDAuMDIyO1xuICAgIHRoaXMuZW5naW5lR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh2b2wsIG5vdywgMC4wNSk7XG5cbiAgICAvLyBUZXJyYWluLXNwZWNpZmljIHN1cmZhY2Ugc2xpcCB0ZXh0dXJlXG4gICAgbGV0IGZyZXEgPSAxMTAwO1xuICAgIGxldCBxID0gMS40O1xuICAgIGlmICh0ZXJyYWluID09PSAnaWNlJykge1xuICAgICAgZnJlcSA9IDI0MDA7XG4gICAgICBxID0gMi42O1xuICAgIH0gZWxzZSBpZiAodGVycmFpbiA9PT0gJ211ZCcpIHtcbiAgICAgIGZyZXEgPSA1MjA7XG4gICAgICBxID0gMS4xO1xuICAgIH0gZWxzZSBpZiAodGVycmFpbiA9PT0gJ2dyYXZlbCcpIHtcbiAgICAgIGZyZXEgPSA5NTA7XG4gICAgICBxID0gMC44O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBydWJiZXIgc2NyZWVjaFxuICAgICAgZnJlcSA9IDE2NTA7XG4gICAgICBxID0gNC4yO1xuICAgIH1cbiAgICB0aGlzLnNsaXBGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShmcmVxLCBub3csIDAuMDYpO1xuICAgIHRoaXMuc2xpcEZpbHRlci5RLnNldFRhcmdldEF0VGltZShxLCBub3csIDAuMDYpO1xuICAgIGNvbnN0IHNsaXBWb2wgPSBNYXRoLm1pbigwLjExLCBzbGlwICogMC4wOTUgKyBzcGVlZFJhdGlvICogMC4wMTIpO1xuICAgIHRoaXMuc2xpcEdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoc2xpcFZvbCwgbm93LCAwLjA1KTtcbiAgfVxuXG4gIHB1YmxpYyBzdG9wRW5naW5lTG9vcCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZW5naW5lUnVubmluZykgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmVuZ2luZU9zYz8uc3RvcCgpO1xuICAgICAgdGhpcy5lbmdpbmVTdWJPc2M/LnN0b3AoKTtcbiAgICAgIHRoaXMuc2xpcE5vaXNlPy5zdG9wKCk7XG4gICAgICB0aGlzLmVuZ2luZU9zYz8uZGlzY29ubmVjdCgpO1xuICAgICAgdGhpcy5lbmdpbmVTdWJPc2M/LmRpc2Nvbm5lY3QoKTtcbiAgICAgIHRoaXMuZW5naW5lR2Fpbj8uZGlzY29ubmVjdCgpO1xuICAgICAgdGhpcy5zbGlwTm9pc2U/LmRpc2Nvbm5lY3QoKTtcbiAgICAgIHRoaXMuc2xpcEZpbHRlcj8uZGlzY29ubmVjdCgpO1xuICAgICAgdGhpcy5zbGlwR2Fpbj8uZGlzY29ubmVjdCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICAgIHRoaXMuZW5naW5lT3NjID0gbnVsbDtcbiAgICB0aGlzLmVuZ2luZVN1Yk9zYyA9IG51bGw7XG4gICAgdGhpcy5lbmdpbmVHYWluID0gbnVsbDtcbiAgICB0aGlzLnNsaXBOb2lzZSA9IG51bGw7XG4gICAgdGhpcy5zbGlwRmlsdGVyID0gbnVsbDtcbiAgICB0aGlzLnNsaXBHYWluID0gbnVsbDtcbiAgICB0aGlzLmVuZ2luZVJ1bm5pbmcgPSBmYWxzZTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmRNYW5hZ2VyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlLCBzZXRHYW1lcGFkQ29udHJvbHMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ3JvdW5kVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJvdmVyR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdoZWVsUmVhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgd2hlZWxGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgbWVjaGFuaWNJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2Nyb2xsWCA9IDA7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNjcm9sbFggPSAwO1xuICAgIHNldEdhbWVwYWRDb250cm9scyhudWxsKTtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmNvaW5zID0gZ2V0U2F2ZSgpLmNvaW5zO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2hvY2tMZXZlbCA9IGdldFNhdmUoKS5zaG9ja0xldmVsO1xuICAgIH1cblxuICAgIC8vIFBhcmFsbGF4IGJyaWdodCB2YWxsZXkgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgJ2JnX2dyYXZlbCcpLnNldE9yaWdpbigwLCAwKTtcbiAgICAvLyBUZXh0dXJlZCBncm91bmQgc3RyaXAgYXQgYm90dG9tXG4gICAgdGhpcy5ncm91bmRUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCAxNDAsICd0ZXhfZ3JhdmVsJykuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gTGl2ZSBjcnVpc2luZyByb3ZlciBpbiB0aGUgYmFja2dyb3VuZCB3b3JsZFxuICAgIHRoaXMucm92ZXJHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvdmVyX2JvZHknKS5zZXRTY2FsZSgwLjQ2KTtcbiAgICBjb25zdCBjYXJnbyA9IHRoaXMuYWRkLnNwcml0ZSgtMjQsIC00NCwgJ2NhcmdvJywgMSkuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0U2NhbGUoMC4zMik7XG4gICAgdGhpcy53aGVlbFJlYXIgPSB0aGlzLmFkZC5zcHJpdGUoLTUyLCA0MiwgJ3doZWVscycsIDEpLnNldE9yaWdpbigwLjUsIDAuNzQyKS5zZXRTY2FsZSgwLjI0KTtcbiAgICB0aGlzLndoZWVsRnJvbnQgPSB0aGlzLmFkZC5zcHJpdGUoNTAsIDQyLCAnd2hlZWxzJywgMSkuc2V0T3JpZ2luKDAuNSwgMC43NDIpLnNldFNjYWxlKDAuMjQpO1xuICAgIHRoaXMucm92ZXJHcm91cC5hZGQoW2NhcmdvLCBib2R5LCB0aGlzLndoZWVsUmVhciwgdGhpcy53aGVlbEZyb250XSk7XG5cbiAgICAvLyBDaGVlcmZ1bCBtZWNoYW5pYyBwb3J0cmFpdCBpbiB5ZWxsb3cgdXRpbGl0eSB2ZXN0XG4gICAgdGhpcy5tZWNoYW5pY0ltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtZWNoYW5pYycpLnNldE9yaWdpbigwLjUsIDEpO1xuXG4gICAgLy8gVUkgY29udGFpbmVyXG4gICAgdGhpcy51aUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVVSSgpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgdG8gc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuZ29Ub0dhcmFnZShmYWxzZSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5nb1RvR2FyYWdlKGZhbHNlKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnVpQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA3MjAgfHwgaCA8IDQ0MDtcblxuICAgIC8vIFRpdGxlIEJhbm5lclxuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IGNvbXBhY3QgPyAnMzhweCcgOiAnNThweCc7XG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMTAsICdGUklDVElPTiBURVJSQUlOIFJBTExZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpdGxlU2l6ZSxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogY29tcGFjdCA/IDggOiAxMSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgY29tcGFjdCA/IC03MiA6IC01NiwgJ1N3YXAgVGlyZXMgXHUyMDIyIEJhbGFuY2UgV2VpZ2h0IFx1MjAyMiBNYXN0ZXIgU3VyZmFjZSBGcmljdGlvbiAoXHUwM0JDKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBQbGF5IFJhbGx5IENUQSBCdXR0b25cbiAgICBjb25zdCBwbGF5QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbigwLCBjb21wYWN0ID8gNCA6IDIwLCBjb21wYWN0ID8gMjMwIDogMjcwLCBjb21wYWN0ID8gNTQgOiA2NCwgJ1BMQVkgUkFMTFkhJywgMHgyMmM1NWUsIDB4MTU4MDNkLCAoKSA9PiB7XG4gICAgICB0aGlzLmdvVG9HYXJhZ2UoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gRW5kdXJhbmNlIFJhbGx5IHNob3J0Y3V0IGJ1dHRvblxuICAgIGNvbnN0IGVuZEJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oMCwgY29tcGFjdCA/IDY4IDogOTYsIGNvbXBhY3QgPyAyMTAgOiAyNDAsIGNvbXBhY3QgPyA0NCA6IDQ4LCAnXHUyNjA1IEVORFVSQU5DRSBNT0RFJywgMHg3YzNhZWQsIDB4NWIyMWI2LCAoKSA9PiB7XG4gICAgICB0aGlzLmdvVG9HYXJhZ2UodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChbdGl0bGVUZXh0LCBzdWJUZXh0LCBwbGF5QnRuLCBlbmRCdG5dKTtcblxuICAgIC8vIE11dGUgdG9nZ2xlIHRvcC1yaWdodFxuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLSA1OCwgMzQsIDkyLCAzOCwgMHgwZjE3MmEsIDAuNzgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZGUwNDcpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAtIDU4LCAzNCwgc291bmRNYW5hZ2VyLmlzTXV0ZWQoKSA/ICdTRlg6IE9GRicgOiAnU0ZYOiBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbXV0ZUJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgIGNvbnN0IG0gPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtID8gJ1NGWDogT0ZGJyA6ICdTRlg6IE9OJyk7XG4gICAgfSk7XG4gICAgbXV0ZUJnLnNldE5hbWUoJ211dGVCZycpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0TmFtZSgnbXV0ZVR4dCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlUGlsbEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgYm9yZGVyOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA1LCB3LCBoLCAweDBmMTcyYSwgMC40NSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgdywgaCwgZmlsbCkuc2V0U3Ryb2tlU3R5bGUoNCwgYm9yZGVyKTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBoID49IDU4ID8gJzI4cHgnIDogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGMuYWRkKFtzaGFkb3csIGJnLCB0eHRdKTtcbiAgICBiZy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYmcub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gYy5zZXRTY2FsZSgxLjA0KSk7XG4gICAgYmcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBjLnNldFNjYWxlKDEuMCkpO1xuICAgIGJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGMuc2V0U2NhbGUoMC45Nik7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDcyMCB8fCBoIDwgNDQwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBmaWxscyB2aWV3cG9ydCBwcmVzZXJ2aW5nIGFzcGVjdCByYXRpbyBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KGggLyAxMDI0LCAwLjUpO1xuICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKGJnU2NhbGUsIGJnU2NhbGUpO1xuXG4gICAgY29uc3QgZ3JvdW5kSCA9IGNvbXBhY3QgPyA5MiA6IDEyNDtcbiAgICB0aGlzLmdyb3VuZFRpbGUuc2V0UG9zaXRpb24oMCwgaCAtIGdyb3VuZEgpO1xuICAgIHRoaXMuZ3JvdW5kVGlsZS5zZXRTaXplKHcsIGdyb3VuZEgpO1xuICAgIHRoaXMuZ3JvdW5kVGlsZS5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMik7XG5cbiAgICAvLyBQb3NpdGlvbiBjcnVpc2luZyByb3ZlciBvbiB0aGUgZ3JvdW5kIHN0cmlwXG4gICAgY29uc3Qgcm92ZXJTY2FsZSA9IGNvbXBhY3QgPyAwLjcyIDogMS4wO1xuICAgIHRoaXMucm92ZXJHcm91cC5zZXRTY2FsZShyb3ZlclNjYWxlKTtcbiAgICB0aGlzLnJvdmVyR3JvdXAuc2V0UG9zaXRpb24odyAqIDAuMjgsIGggLSBncm91bmRIIC0gNTYgKiByb3ZlclNjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIG1lY2hhbmljIHNtaWxpbmcgb24gdGhlIHJpZ2h0IHNpZGVcbiAgICBjb25zdCBtZWNoSGVpZ2h0ID0gTWF0aC5taW4oaCAqIDAuNTgsIGNvbXBhY3QgPyAyMTAgOiAzMjApO1xuICAgIGNvbnN0IG1lY2hTY2FsZSA9IG1lY2hIZWlnaHQgLyA1MTI7XG4gICAgdGhpcy5tZWNoYW5pY0ltZy5zZXRTY2FsZShtZWNoU2NhbGUpO1xuICAgIHRoaXMubWVjaGFuaWNJbWcuc2V0UG9zaXRpb24odyAqIDAuODQsIGggLSBncm91bmRIICsgMjIpO1xuXG4gICAgLy8gQ2VudGVyIHRpdGxlIFVJIHNsaWdodGx5IGFib3ZlIG1pZFxuICAgIHRoaXMudWlDb250YWluZXIuc2V0UG9zaXRpb24odyAqIDAuNDgsIGggKiAoY29tcGFjdCA/IDAuNDQgOiAwLjQzKSk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIG11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5jaGlsZHJlbi5nZXRCeU5hbWUoJ211dGVCZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUgfCBudWxsO1xuICAgIGNvbnN0IG11dGVUeHQgPSB0aGlzLmNoaWxkcmVuLmdldEJ5TmFtZSgnbXV0ZVR4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbDtcbiAgICBpZiAobXV0ZUJnICYmIG11dGVUeHQpIHtcbiAgICAgIG11dGVCZy5zZXRQb3NpdGlvbih3IC0gNjAsIDMyKTtcbiAgICAgIG11dGVUeHQuc2V0UG9zaXRpb24odyAtIDYwLCAzMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnb1RvR2FyYWdlKGVuZHVyYW5jZU1vZGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC42KTtcbiAgICBpZiAoZW5kdXJhbmNlTW9kZSkge1xuICAgICAgZ2V0U2F2ZSgpLnNlbGVjdGVkTGVnID0gJ2VuZHVyYW5jZSc7XG4gICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgIH1cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYXJhZ2VTY2VuZScpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zY3JvbGxYICs9IDE5MCAqIGR0O1xuICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLnNjcm9sbFggKiAwLjI1O1xuICAgIHRoaXMuZ3JvdW5kVGlsZS50aWxlUG9zaXRpb25YID0gdGhpcy5zY3JvbGxYICogMS4xNTtcblxuICAgIC8vIFNwaW4gd2hlZWxzIGFuZCBnZW50bGUgc3VzcGVuc2lvbiBib2JcbiAgICB0aGlzLndoZWVsUmVhci5yb3RhdGlvbiArPSA3LjUgKiBkdDtcbiAgICB0aGlzLndoZWVsRnJvbnQucm90YXRpb24gKz0gNy41ICogZHQ7XG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5zY3JvbGxYICogMC4wNSkgKiAzLjU7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLndpZHRoIDwgNzIwIHx8IGggPCA0NDA7XG4gICAgY29uc3QgZ3JvdW5kSCA9IGNvbXBhY3QgPyA5MiA6IDEyNDtcbiAgICBjb25zdCByb3ZlclNjYWxlID0gY29tcGFjdCA/IDAuNzIgOiAxLjA7XG4gICAgdGhpcy5yb3Zlckdyb3VwLnkgPSBoIC0gZ3JvdW5kSCAtIDU2ICogcm92ZXJTY2FsZSArIGJvYjtcbiAgICB0aGlzLnJvdmVyR3JvdXAucm90YXRpb24gPSBNYXRoLmNvcyh0aGlzLnNjcm9sbFggKiAwLjA1KSAqIDAuMDI1O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgRU5EVVJBTkNFX0NPTkZJRyxcbiAgTEVHX09SREVSLFxuICBTSE9DS19USUVSUyxcbiAgVEVSUkFJTlMsXG4gIFRJUkVfT1JERVIsXG4gIFRJUkVTLFxuICBXRUlHSFRfT1JERVIsXG4gIFdFSUdIVFMsXG4gIGNvbXB1dGVQcmV2aWV3U3RhdHMsXG4gIGdldExlZ05hbWUsXG4gIGdldExlZ1NjaWVuY2VUaXAsXG4gIGdldFNob2NrVGllcixcbn0gZnJvbSAnLi4vZGF0YS9yYWxseURhdGEnO1xuaW1wb3J0IHsgTGVnSWQsIFRpcmVJZCwgV2VpZ2h0SWQgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRTYXZlLCBwZXJzaXN0U2F2ZSwgc2V0R2FtZXBhZENvbnRyb2xzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcblxuZXhwb3J0IGNsYXNzIEdhcmFnZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSByb290Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByb3ZlclByZXZpZXchOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdoZWVsUmVhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgd2hlZWxGcm9udCE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgY2FyZ29TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHJvdmVyQmFzZVkgPSAwO1xuICBwcml2YXRlIGJvdW5jZVZlbCA9IDA7XG4gIHByaXZhdGUgYm91bmNlT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FyYWdlU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJvdW5jZVZlbCA9IDA7XG4gICAgdGhpcy5ib3VuY2VPZmZzZXQgPSAwO1xuICAgIHNldEdhbWVwYWRDb250cm9scyhudWxsKTtcbiAgICBzb3VuZE1hbmFnZXIuc3RvcEVuZ2luZUxvb3AoKTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlKCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAnZ2FyYWdlJztcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxlZyA9IHNhdmUuc2VsZWN0ZWRMZWc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50aXJlID0gc2F2ZS5zZWxlY3RlZFRpcmU7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS53ZWlnaHQgPSBzYXZlLnNlbGVjdGVkV2VpZ2h0O1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuY29pbnMgPSBzYXZlLmNvaW5zO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2hvY2tMZXZlbCA9IHNhdmUuc2hvY2tMZXZlbDtcbiAgICB9XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMxNjI2M2InKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5yZWJ1aWxkVUkoKTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB0aGlzLnN0YXJ0UmFjZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRSYWNlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVUkoKTogdm9pZCB7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA3ODAgfHwgaCA8IDQ2MDtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuXG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0NCA6IDU2O1xuXG4gICAgLy8gU3VidGxlIHdhcm0gd29ya3Nob3AgYmFja2Ryb3AgcGFuZWxcbiAgICBjb25zdCBiZ1JlY3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDE4MmI0NCk7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChiZ1JlY3QpO1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFRPUCBCQVI6IExlZyBUYWJzICsgQ29pbnMgXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXHUyNTAwXG4gICAgY29uc3QgdG9wQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIHRvcEJhckggLyAyLCB3LCB0b3BCYXJILCAweDBmMTcyYSwgMC45Mik7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLmFkZCh0b3BCZyk7XG5cbiAgICBjb25zdCBjb2luc0JveFcgPSBjb21wYWN0ID8gOTQgOiAxMjY7XG4gICAgY29uc3QgbGVnQXJlYVcgPSB3IC0gcGFkICogMiAtIGNvaW5zQm94VyAtIDEwO1xuICAgIGNvbnN0IHRhYkdhcCA9IGNvbXBhY3QgPyA1IDogODtcbiAgICBjb25zdCB0YWJXID0gTWF0aC5mbG9vcigobGVnQXJlYVcgLSB0YWJHYXAgKiAoTEVHX09SREVSLmxlbmd0aCAtIDEpKSAvIExFR19PUkRFUi5sZW5ndGgpO1xuICAgIGNvbnN0IHRhYkggPSBjb21wYWN0ID8gMzIgOiA0MDtcblxuICAgIExFR19PUkRFUi5mb3JFYWNoKChsZWdJZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0eCA9IHBhZCArIGlkeCAqICh0YWJXICsgdGFiR2FwKSArIHRhYlcgLyAyO1xuICAgICAgY29uc3QgdHkgPSB0b3BCYXJIIC8gMjtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzYXZlLnNlbGVjdGVkTGVnID09PSBsZWdJZDtcbiAgICAgIGNvbnN0IHN0YXJzID0gc2F2ZS5zdGFyc0J5TGVnW2xlZ0lkXSA/PyAwO1xuICAgICAgY29uc3QgYmFkZ2VIZXggPSBsZWdJZCA9PT0gJ2VuZHVyYW5jZScgPyBFTkRVUkFOQ0VfQ09ORklHLmJhZGdlSGV4IDogVEVSUkFJTlNbbGVnSWRdLmJhZGdlSGV4O1xuICAgICAgY29uc3QgZmlsbENvbCA9IGlzU2VsZWN0ZWQgPyBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKGJhZGdlSGV4KS5jb2xvciA6IDB4MWUyOTNiO1xuXG4gICAgICBjb25zdCB0YWJSZWN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSh0eCwgdHksIHRhYlcsIHRhYkgsIGZpbGxDb2wpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZShpc1NlbGVjdGVkID8gMyA6IDEuNSwgaXNTZWxlY3RlZCA/IDB4ZmRlMDQ3IDogMHg0NzU1NjkpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IHNob3J0TmFtZSA9IGxlZ0lkID09PSAnZW5kdXJhbmNlJyA/IChjb21wYWN0ID8gJ1x1MjYwNSBBTEwgNCcgOiAnXHUyNjA1IEVuZHVyYW5jZScpIDogVEVSUkFJTlNbbGVnSWRdLnNob3J0TmFtZTtcbiAgICAgIGNvbnN0IHN0YXJTdHIgPSBzdGFycyA+IDAgPyAnICcgKyAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpIDogJyc7XG4gICAgICBjb25zdCB0YWJUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0eCwgdHksIGAke3Nob3J0TmFtZX0ke3N0YXJTdHJ9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiBpc1NlbGVjdGVkID8gJyNmZmZmZmYnIDogJyNjYmQ1ZTEnLFxuICAgICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICB0YWJSZWN0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgICAgc2F2ZS5zZWxlY3RlZExlZyA9IGxlZ0lkO1xuICAgICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW3RhYlJlY3QsIHRhYlR4dF0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ29pbnMgcGlsbCB0b3AtcmlnaHRcbiAgICBjb25zdCBjb2luWCA9IHcgLSBwYWQgLSBjb2luc0JveFcgLyAyO1xuICAgIGNvbnN0IGNvaW5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGNvaW5YLCB0b3BCYXJIIC8gMiwgY29pbnNCb3hXLCB0YWJILCAweDFlMjkzYilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZhY2MxNSk7XG4gICAgY29uc3QgY29pblR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjb2luWCwgdG9wQmFySCAvIDIsIGBcdTI2MDUgJHtzYXZlLmNvaW5zfSBDUmAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFtjb2luQmcsIGNvaW5UeHRdKTtcblxuICAgIC8vIFx1MjUwMFx1MjUwMFx1MjUwMCBNQUlOIFRXTy1DT0xVTU4gQ09OVEVOVCBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAgICBjb25zdCBjb250ZW50VG9wID0gdG9wQmFySCArIHBhZDtcbiAgICBjb25zdCBjb250ZW50SCA9IGggLSBjb250ZW50VG9wIC0gcGFkO1xuICAgIGNvbnN0IGxlZnRXID0gTWF0aC5mbG9vcigodyAtIHBhZCAqIDMpICogMC40NSk7XG4gICAgY29uc3QgcmlnaHRXID0gdyAtIHBhZCAqIDMgLSBsZWZ0VztcbiAgICBjb25zdCBsZWZ0WCA9IHBhZDtcbiAgICBjb25zdCByaWdodFggPSBwYWQgKiAyICsgbGVmdFc7XG5cbiAgICAvLyBMRUZUIENPTFVNTjogTGl2ZSBUZXJyYWluICsgUm92ZXIgUHJldmlldyArIE1lY2hhbmljICsgU3RhdHNcbiAgICBjb25zdCBwcmV2aWV3SCA9IE1hdGguZmxvb3IoY29udGVudEggKiAoY29tcGFjdCA/IDAuNTYgOiAwLjYwKSk7XG4gICAgY29uc3Qgc3RhdHNIID0gY29udGVudEggLSBwcmV2aWV3SCAtIChjb21wYWN0ID8gOCA6IDEyKTtcblxuICAgIC8vIFRlcnJhaW4gcHJldmlldyBjYXJkXG4gICAgY29uc3QgcHJldmlld1RlcnJhaW4gPSBzYXZlLnNlbGVjdGVkTGVnID09PSAnZW5kdXJhbmNlJyA/ICdncmF2ZWwnIDogc2F2ZS5zZWxlY3RlZExlZztcbiAgICBjb25zdCB0Q2ZnID0gVEVSUkFJTlNbcHJldmlld1RlcnJhaW5dO1xuXG4gICAgY29uc3QgcHJldmlld0ZyYW1lID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUobGVmdFggKyBsZWZ0VyAvIDIsIGNvbnRlbnRUb3AgKyBwcmV2aWV3SCAvIDIsIGxlZnRXLCBwcmV2aWV3SCwgMHgwZjE3MmEpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgzOGJkZjgpO1xuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQocHJldmlld0ZyYW1lKTtcblxuICAgIC8vIENsaXBwZWQgYmFja2dyb3VuZCBpbnNpZGUgcHJldmlldyBjYXJkXG4gICAgY29uc3QgYmdQcmV2aWV3ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShsZWZ0WCArIGxlZnRXIC8gMiwgY29udGVudFRvcCArIHByZXZpZXdIIC8gMiwgdENmZy5iZ0tleSlcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShsZWZ0VyAtIDYsIHByZXZpZXdIIC0gNik7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChiZ1ByZXZpZXcpO1xuXG4gICAgLy8gR3JvdW5kIHN0cmlwIGF0IGJvdHRvbSBvZiBwcmV2aWV3XG4gICAgY29uc3Qgc3RyaXBIID0gTWF0aC5mbG9vcihwcmV2aWV3SCAqIDAuMjQpO1xuICAgIGNvbnN0IGdyb3VuZFN0cmlwID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKGxlZnRYICsgMywgY29udGVudFRvcCArIHByZXZpZXdIIC0gc3RyaXBIIC0gMywgbGVmdFcgLSA2LCBzdHJpcEgsIHRDZmcudGV4S2V5KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjI0LCAwLjI0KTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKGdyb3VuZFN0cmlwKTtcblxuICAgIC8vIExlZyB0aXRsZSByaWJib24gYXQgdG9wLWxlZnQgb2YgcHJldmlld1xuICAgIGNvbnN0IGxlZ1RpdGxlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShsZWZ0WCArIDEyLCBjb250ZW50VG9wICsgMTAsIE1hdGgubWluKGxlZnRXIC0gMjQsIGNvbXBhY3QgPyAxOTAgOiAyNTApLCBjb21wYWN0ID8gMjYgOiAzMiwgMHgwZjE3MmEsIDAuODQpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZGUwNDcpO1xuICAgIGNvbnN0IGxlZ1RpdGxlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGxlZnRYICsgMjAsIGNvbnRlbnRUb3AgKyAoY29tcGFjdCA/IDE1IDogMTcpLCBnZXRMZWdOYW1lKHNhdmUuc2VsZWN0ZWRMZWcpLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChbbGVnVGl0bGVCZywgbGVnVGl0bGVUeHRdKTtcblxuICAgIC8vIE1lY2hhbmljIHN0YW5kaW5nIG9uIHRoZSByaWdodCBvZiB0aGUgcHJldmlldyBjYXJkXG4gICAgY29uc3QgbWVjaEggPSBNYXRoLm1pbihwcmV2aWV3SCAqIDAuNjgsIGNvbXBhY3QgPyAxMTUgOiAxNzUpO1xuICAgIGNvbnN0IG1lY2ggPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGxlZnRYICsgbGVmdFcgLSAoY29tcGFjdCA/IDQyIDogNjIpLCBjb250ZW50VG9wICsgcHJldmlld0ggLSBzdHJpcEggKyAxNiwgJ21lY2hhbmljJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKG1lY2hIIC8gNTEyKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKG1lY2gpO1xuXG4gICAgLy8gTGl2ZSBSb3ZlciBQcmV2aWV3IHdpdGggc2VsZWN0ZWQgdGlyZXMgJiBjYXJnb1xuICAgIGNvbnN0IHJvdmVyU2NhbGUgPSBNYXRoLm1pbigobGVmdFcgKiAwLjU2KSAvIDM4MCwgY29tcGFjdCA/IDAuNTQgOiAwLjc4KTtcbiAgICB0aGlzLnJvdmVyQmFzZVkgPSBjb250ZW50VG9wICsgcHJldmlld0ggLSBzdHJpcEggLSA0OCAqIHJvdmVyU2NhbGU7XG4gICAgdGhpcy5yb3ZlclByZXZpZXcgPSB0aGlzLmFkZC5jb250YWluZXIobGVmdFggKyBsZWZ0VyAqIDAuNDAsIHRoaXMucm92ZXJCYXNlWSk7XG4gICAgdGhpcy5yb3ZlclByZXZpZXcuc2V0U2NhbGUocm92ZXJTY2FsZSk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvdmVyX2JvZHknKS5zZXRTY2FsZSgwLjcyKTtcbiAgICBjb25zdCB0aXJlRnJhbWUgPSBUSVJFU1tzYXZlLnNlbGVjdGVkVGlyZV0uZnJhbWVJbmRleDtcbiAgICBjb25zdCBjYXJnb0ZyYW1lID0gV0VJR0hUU1tzYXZlLnNlbGVjdGVkV2VpZ2h0XS5mcmFtZUluZGV4O1xuXG4gICAgdGhpcy5jYXJnb1Nwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgtMzYsIC02OCwgJ2NhcmdvJywgY2FyZ29GcmFtZSkuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0U2NhbGUoMC41MCk7XG4gICAgdGhpcy53aGVlbFJlYXIgPSB0aGlzLmFkZC5zcHJpdGUoLTgyLCA2NiwgJ3doZWVscycsIHRpcmVGcmFtZSkuc2V0T3JpZ2luKDAuNSwgMC43NDIpLnNldFNjYWxlKDAuMzYpO1xuICAgIHRoaXMud2hlZWxGcm9udCA9IHRoaXMuYWRkLnNwcml0ZSg3OCwgNjYsICd3aGVlbHMnLCB0aXJlRnJhbWUpLnNldE9yaWdpbigwLjUsIDAuNzQyKS5zZXRTY2FsZSgwLjM2KTtcbiAgICB0aGlzLnJvdmVyUHJldmlldy5hZGQoW3RoaXMuY2FyZ29TcHJpdGUsIGJvZHksIHRoaXMud2hlZWxSZWFyLCB0aGlzLndoZWVsRnJvbnRdKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKHRoaXMucm92ZXJQcmV2aWV3KTtcblxuICAgIC8vIE1lY2hhbmljIFNjaWVuY2UgVGlwIGJhbm5lciBhdCBib3R0b20gb2YgcHJldmlld1xuICAgIGNvbnN0IHRpcEggPSBjb21wYWN0ID8gMzIgOiAzODtcbiAgICBjb25zdCB0aXBCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGxlZnRYICsgbGVmdFcgLyAyLCBjb250ZW50VG9wICsgcHJldmlld0ggLSB0aXBIIC8gMiAtIDMsIGxlZnRXIC0gNiwgdGlwSCwgMHgwZjE3MmEsIDAuODYpO1xuICAgIGNvbnN0IHRpcFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0WCArIGxlZnRXIC8gMiwgY29udGVudFRvcCArIHByZXZpZXdIIC0gdGlwSCAvIDIgLSAzLCBnZXRMZWdTY2llbmNlVGlwKHNhdmUuc2VsZWN0ZWRMZWcpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBsZWZ0VyAtIDIyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW3RpcEJnLCB0aXBUeHRdKTtcblxuICAgIC8vIFNUQVRTIFBBTkVMIChCb3R0b20gTGVmdCk6IFRyYWN0aW9uIChtdSksIFJvbGxpbmcgU3BlZWQsIFN1c3BlbnNpb25cbiAgICBjb25zdCBzdGF0c1RvcCA9IGNvbnRlbnRUb3AgKyBwcmV2aWV3SCArIChjb21wYWN0ID8gOCA6IDEyKTtcbiAgICBjb25zdCBzdGF0c0JnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUobGVmdFggKyBsZWZ0VyAvIDIsIHN0YXRzVG9wICsgc3RhdHNIIC8gMiwgbGVmdFcsIHN0YXRzSCwgMHgwZjE3MmEsIDAuODgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzMzQxNTUpO1xuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoc3RhdHNCZyk7XG5cbiAgICBjb25zdCBzdGF0cyA9IGNvbXB1dGVQcmV2aWV3U3RhdHMoc2F2ZS5zZWxlY3RlZExlZywgc2F2ZS5zZWxlY3RlZFRpcmUsIHNhdmUuc2VsZWN0ZWRXZWlnaHQsIHNhdmUuc2hvY2tMZXZlbCk7XG4gICAgY29uc3QgYmFyUm93cyA9IFtcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IGBUcmFjdGlvbiAoXHUwM0JDID0gJHtzdGF0cy5hdmdNdS50b0ZpeGVkKDIpfSlgLFxuICAgICAgICB2YWx1ZTogc3RhdHMudHJhY3Rpb24sXG4gICAgICAgIGNvbG9yOiBzdGF0cy5hdmdNdSA+PSAwLjcyID8gMHgyMmM1NWUgOiBzdGF0cy5hdmdNdSA+PSAwLjQ1ID8gMHhmNTllMGIgOiAweGVmNDQ0NCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnUm9sbGluZyBTcGVlZCcsXG4gICAgICAgIHZhbHVlOiBzdGF0cy5zcGVlZCxcbiAgICAgICAgY29sb3I6IDB4MzhiZGY4LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6IGBTaG9jayBHcmlwIChMdi4ke3NhdmUuc2hvY2tMZXZlbH0pYCxcbiAgICAgICAgdmFsdWU6IHN0YXRzLnN0YWJpbGl0eSxcbiAgICAgICAgY29sb3I6IDB4YTg1NWY3LFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgcm93U3RlcCA9IHN0YXRzSCAvIDM7XG4gICAgYmFyUm93cy5mb3JFYWNoKChyb3csIGkpID0+IHtcbiAgICAgIGNvbnN0IHJ5ID0gc3RhdHNUb3AgKyByb3dTdGVwICogaSArIHJvd1N0ZXAgKiAwLjU7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChsZWZ0WCArIDEyLCByeSAtIChjb21wYWN0ID8gOSA6IDExKSwgcm93LmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGJhclcgPSBsZWZ0VyAtIDI0O1xuICAgICAgY29uc3QgYmFySCA9IGNvbXBhY3QgPyAxMCA6IDEzO1xuICAgICAgY29uc3QgYmFyWSA9IHJ5ICsgKGNvbXBhY3QgPyA3IDogOSk7XG4gICAgICBjb25zdCB0cmFjayA9IHRoaXMuYWRkLnJlY3RhbmdsZShsZWZ0WCArIDEyLCBiYXJZLCBiYXJXLCBiYXJILCAweDFlMjkzYikuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICBjb25zdCBmaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKGxlZnRYICsgMTIsIGJhclksIE1hdGgubWF4KDgsIGJhclcgKiByb3cudmFsdWUpLCBiYXJILCByb3cuY29sb3IpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChbbGJsLCB0cmFjaywgZmlsbF0pO1xuICAgIH0pO1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFJJR0hUIENPTFVNTjogVGlyZXMsIFdlaWdodCwgU2hvY2tzIFVwZ3JhZGUsIFJhY2UgQ1RBIFx1MjUwMFx1MjUwMFxuICAgIGNvbnN0IHNlY3Rpb25HYXAgPSBjb21wYWN0ID8gNiA6IDEwO1xuICAgIGNvbnN0IHRpcmVTZWNIID0gTWF0aC5mbG9vcihjb250ZW50SCAqIDAuNDQpO1xuICAgIGNvbnN0IHdlaWdodFNlY0ggPSBNYXRoLmZsb29yKGNvbnRlbnRIICogMC4yMSk7XG4gICAgY29uc3Qgc2hvY2tTZWNIID0gTWF0aC5mbG9vcihjb250ZW50SCAqIDAuMTYpO1xuICAgIGNvbnN0IGN0YUggPSBjb250ZW50SCAtIHRpcmVTZWNIIC0gd2VpZ2h0U2VjSCAtIHNob2NrU2VjSCAtIHNlY3Rpb25HYXAgKiAzO1xuXG4gICAgLy8gMS4gVElSRVMgU0VDVElPTiAoMngyIGdyaWQpXG4gICAgY29uc3QgdGlyZVBhbmVsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocmlnaHRYICsgcmlnaHRXIC8gMiwgY29udGVudFRvcCArIHRpcmVTZWNIIC8gMiwgcmlnaHRXLCB0aXJlU2VjSCwgMHgwZjE3MmEsIDAuODgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzMzQxNTUpO1xuICAgIGNvbnN0IHRpcmVIZHIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocmlnaHRYICsgMTIsIGNvbnRlbnRUb3AgKyAoY29tcGFjdCA/IDYgOiA4KSwgJ1RJUkUgVFJFQURTIChUcmFjdGlvbiB2cyBSb2xsaW5nIERyYWcpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFt0aXJlUGFuZWwsIHRpcmVIZHJdKTtcblxuICAgIGNvbnN0IGhlYWRlck9mZiA9IGNvbXBhY3QgPyAyNCA6IDMyO1xuICAgIGNvbnN0IGNhcmRHYXAgPSBjb21wYWN0ID8gNiA6IDg7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLmZsb29yKChyaWdodFcgLSAyNCAtIGNhcmRHYXApIC8gMik7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLmZsb29yKCh0aXJlU2VjSCAtIGhlYWRlck9mZiAtIDEwIC0gY2FyZEdhcCkgLyAyKTtcblxuICAgIFRJUkVfT1JERVIuZm9yRWFjaCgodGlyZUlkOiBUaXJlSWQsIGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpZHggJSAyO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpZHggLyAyKTtcbiAgICAgIGNvbnN0IGN4ID0gcmlnaHRYICsgMTIgKyBjb2wgKiAoY2FyZFcgKyBjYXJkR2FwKSArIGNhcmRXIC8gMjtcbiAgICAgIGNvbnN0IGN5ID0gY29udGVudFRvcCArIGhlYWRlck9mZiArIHJvdyAqIChjYXJkSCArIGNhcmRHYXApICsgY2FyZEggLyAyO1xuICAgICAgY29uc3QgdCA9IFRJUkVTW3RpcmVJZF07XG4gICAgICBjb25zdCBhY3RpdmUgPSBzYXZlLnNlbGVjdGVkVGlyZSA9PT0gdGlyZUlkO1xuXG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShjeCwgY3ksIGNhcmRXLCBjYXJkSCwgYWN0aXZlID8gMHgxZTNhNWYgOiAweDFlMjkzYilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKGFjdGl2ZSA/IDMgOiAxLjUsIGFjdGl2ZSA/IDB4ZmRlMDQ3IDogMHg0NzU1NjkpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IGljb25TaXplID0gTWF0aC5taW4oY2FyZEggLSAxMCwgY29tcGFjdCA/IDQyIDogNTYpO1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoY3ggLSBjYXJkVyAvIDIgKyBpY29uU2l6ZSAqIDAuNTggKyA0LCBjeSwgJ3doZWVscycsIHQuZnJhbWVJbmRleClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNzQyKVxuICAgICAgICAuc2V0U2NhbGUoaWNvblNpemUgLyAyNjApO1xuXG4gICAgICBjb25zdCB0ZXh0WCA9IGN4IC0gY2FyZFcgLyAyICsgaWNvblNpemUgKyAxMjtcbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0ZXh0WCwgY3kgLSAoY29tcGFjdCA/IDEwIDogMTIpLCB0LnNob3J0TmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiBhY3RpdmUgPyAnI2ZkZTA0NycgOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgICAgY29uc3QgZGVzY1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRleHRYLCBjeSArIChjb21wYWN0ID8gOCA6IDExKSwgdC5kZXNjLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIGljb25TaXplIC0gMTggfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjYXJkLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3N3YXAnLCAwLjU4KTtcbiAgICAgICAgc2F2ZS5zZWxlY3RlZFRpcmUgPSB0aXJlSWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlclJvdmVyQm91bmNlKCk7XG4gICAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChbY2FyZCwgaWNvbiwgbmFtZVR4dCwgZGVzY1R4dF0pO1xuICAgIH0pO1xuXG4gICAgLy8gMi4gV0VJR0hUIExPQUQgU0VDVElPTiAoMyBob3Jpem9udGFsIGJ1dHRvbnMpXG4gICAgY29uc3Qgd2VpZ2h0VG9wID0gY29udGVudFRvcCArIHRpcmVTZWNIICsgc2VjdGlvbkdhcDtcbiAgICBjb25zdCB3ZWlnaHRQYW5lbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHJpZ2h0WCArIHJpZ2h0VyAvIDIsIHdlaWdodFRvcCArIHdlaWdodFNlY0ggLyAyLCByaWdodFcsIHdlaWdodFNlY0gsIDB4MGYxNzJhLCAwLjg4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MzM0MTU1KTtcbiAgICBjb25zdCB3ZWlnaHRIZHIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocmlnaHRYICsgMTIsIHdlaWdodFRvcCArIChjb21wYWN0ID8gNSA6IDcpLCAnV0VJR0hUIExPQUQgKE5vcm1hbCBGb3JjZSB2cyBBY2NlbGVyYXRpb24pJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZhY2MxNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFt3ZWlnaHRQYW5lbCwgd2VpZ2h0SGRyXSk7XG5cbiAgICBjb25zdCB3QnRuVG9wID0gd2VpZ2h0VG9wICsgKGNvbXBhY3QgPyAyNCA6IDMwKTtcbiAgICBjb25zdCB3QnRuSCA9IHdlaWdodFNlY0ggLSAoY29tcGFjdCA/IDMwIDogMzgpO1xuICAgIGNvbnN0IHdCdG5XID0gTWF0aC5mbG9vcigocmlnaHRXIC0gMjQgLSBjYXJkR2FwICogMikgLyAzKTtcblxuICAgIFdFSUdIVF9PUkRFUi5mb3JFYWNoKCh3SWQ6IFdlaWdodElkLCBpZHg6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgYnggPSByaWdodFggKyAxMiArIGlkeCAqICh3QnRuVyArIGNhcmRHYXApICsgd0J0blcgLyAyO1xuICAgICAgY29uc3QgYnkgPSB3QnRuVG9wICsgd0J0bkggLyAyO1xuICAgICAgY29uc3Qgd0NmZyA9IFdFSUdIVFNbd0lkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHNhdmUuc2VsZWN0ZWRXZWlnaHQgPT09IHdJZDtcblxuICAgICAgY29uc3QgYnRuID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShieCwgYnksIHdCdG5XLCB3QnRuSCwgYWN0aXZlID8gMHgxZTNhNWYgOiAweDFlMjkzYilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKGFjdGl2ZSA/IDMgOiAxLjUsIGFjdGl2ZSA/IDB4ZmRlMDQ3IDogMHg0NzU1NjkpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCBieSAtIChjb21wYWN0ID8gNyA6IDgpLCB3Q2ZnLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogYWN0aXZlID8gJyNmZGUwNDcnIDogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHN1YiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCBieSArIChjb21wYWN0ID8gOSA6IDExKSwgd0lkID09PSAnbGlnaHQnID8gJ0Zhc3QgQWNjZWwnIDogd0lkID09PSAnbWVkaXVtJyA/ICdCYWxhbmNlZCcgOiAnK0dyaXAgRm9yY2UnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSh0aGlzKTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9zd2FwJywgMC41NSwgMC45KTtcbiAgICAgICAgc2F2ZS5zZWxlY3RlZFdlaWdodCA9IHdJZDtcbiAgICAgICAgcGVyc2lzdFNhdmUoKTtcbiAgICAgICAgdGhpcy50cmlnZ2VyUm92ZXJCb3VuY2UoKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFtidG4sIGxibCwgc3ViXSk7XG4gICAgfSk7XG5cbiAgICAvLyAzLiBTSE9DSyBBQlNPUkJFUlMgVVBHUkFERSBST1dcbiAgICBjb25zdCBzaG9ja1RvcCA9IHdlaWdodFRvcCArIHdlaWdodFNlY0ggKyBzZWN0aW9uR2FwO1xuICAgIGNvbnN0IHNob2NrUGFuZWwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShyaWdodFggKyByaWdodFcgLyAyLCBzaG9ja1RvcCArIHNob2NrU2VjSCAvIDIsIHJpZ2h0Vywgc2hvY2tTZWNILCAweDBmMTcyYSwgMC44OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDdjM2FlZCk7XG5cbiAgICBjb25zdCBjdXJTaG9jayA9IGdldFNob2NrVGllcihzYXZlLnNob2NrTGV2ZWwpO1xuICAgIGNvbnN0IG5leHRTaG9jayA9IFNIT0NLX1RJRVJTLmZpbmQoKHMpID0+IHMubGV2ZWwgPT09IHNhdmUuc2hvY2tMZXZlbCArIDEpID8/IG51bGw7XG5cbiAgICBjb25zdCBzaG9ja1RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0WCArIDEyLCBzaG9ja1RvcCArIHNob2NrU2VjSCAqIDAuMzQsIGBTSE9DS1MgTHYuJHtjdXJTaG9jay5sZXZlbH06ICR7Y3VyU2hvY2submFtZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTlkNWZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBzaG9ja1N1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChyaWdodFggKyAxMiwgc2hvY2tUb3AgKyBzaG9ja1NlY0ggKiAwLjcyLCBjdXJTaG9jay5kZXNjLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMucm9vdENvbnRhaW5lci5hZGQoW3Nob2NrUGFuZWwsIHNob2NrVGl0bGUsIHNob2NrU3ViXSk7XG5cbiAgICBjb25zdCB1cGdXID0gY29tcGFjdCA/IDExNiA6IDE0ODtcbiAgICBjb25zdCB1cGdIID0gTWF0aC5tYXgoMzIsIHNob2NrU2VjSCAtIDE0KTtcbiAgICBjb25zdCB1cGdYID0gcmlnaHRYICsgcmlnaHRXIC0gdXBnVyAvIDIgLSAxMDtcbiAgICBjb25zdCB1cGdZID0gc2hvY2tUb3AgKyBzaG9ja1NlY0ggLyAyO1xuXG4gICAgaWYgKG5leHRTaG9jaykge1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gc2F2ZS5jb2lucyA+PSBuZXh0U2hvY2suY29zdDtcbiAgICAgIGNvbnN0IHVwZ0J0biA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUodXBnWCwgdXBnWSwgdXBnVywgdXBnSCwgY2FuQWZmb3JkID8gMHg5MzMzZWEgOiAweDMzNDE1NSlcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIGNhbkFmZm9yZCA/IDB4ZmRlMDQ3IDogMHg2NDc0OGIpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IGNhbkFmZm9yZCB9KTtcbiAgICAgIGNvbnN0IHVwZ1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHVwZ1gsIHVwZ1ksIGBVUEdSQURFIFx1MjYwNSR7bmV4dFNob2NrLmNvc3R9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiBjYW5BZmZvcmQgPyAnI2ZmZmZmZicgOiAnIzk0YTNiOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdXBnQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKCFjYW5BZmZvcmQpIHJldHVybjtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3VwZ3JhZGUnLCAwLjY1KTtcbiAgICAgICAgc2F2ZS5jb2lucyAtPSBuZXh0U2hvY2suY29zdDtcbiAgICAgICAgc2F2ZS5zaG9ja0xldmVsID0gbmV4dFNob2NrLmxldmVsO1xuICAgICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgICB0aGlzLnRyaWdnZXJSb3ZlckJvdW5jZSgpO1xuICAgICAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFt1cGdCdG4sIHVwZ1R4dF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtYXhCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUodXBnWCwgdXBnWSwgdXBnVywgdXBnSCwgMHgxNDUzMmQpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDRhZGU4MCk7XG4gICAgICBjb25zdCBtYXhUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh1cGdYLCB1cGdZLCAnTUFYIExFVkVMIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM4NmVmYWMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnJvb3RDb250YWluZXIuYWRkKFttYXhCYWRnZSwgbWF4VHh0XSk7XG4gICAgfVxuXG4gICAgLy8gNC4gQklHIFNUQVJUIFJBQ0UgQlVUVE9OXG4gICAgY29uc3QgY3RhVG9wID0gc2hvY2tUb3AgKyBzaG9ja1NlY0ggKyBzZWN0aW9uR2FwO1xuICAgIGNvbnN0IGN0YUNlbnRlclkgPSBjdGFUb3AgKyBjdGFIIC8gMjtcbiAgICBjb25zdCByYWNlQnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocmlnaHRYICsgcmlnaHRXIC8gMiwgY3RhQ2VudGVyWSwgcmlnaHRXLCBNYXRoLm1heCg0MCwgY3RhSCksIDB4MjJjNTVlKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIDB4MTU4MDNkKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnN0IHJhY2VMYmwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocmlnaHRYICsgcmlnaHRXIC8gMiwgY3RhQ2VudGVyWSwgYFNUQVJUICR7Z2V0TGVnTmFtZShzYXZlLnNlbGVjdGVkTGVnKS50b1VwcGVyQ2FzZSgpfSEgXHUyNUI2YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMThweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgcmFjZUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiByYWNlQnRuLnNldEZpbGxTdHlsZSgweDE2YTM0YSkpO1xuICAgIHJhY2VCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiByYWNlQnRuLnNldEZpbGxTdHlsZSgweDIyYzU1ZSkpO1xuICAgIHJhY2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydFJhY2UoKSk7XG4gICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChbcmFjZUJ0biwgcmFjZUxibF0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUm92ZXJCb3VuY2UoKTogdm9pZCB7XG4gICAgdGhpcy5ib3VuY2VWZWwgPSAtMjEwO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFJhY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9nbycsIDAuNik7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdSYWNlU2NlbmUnLCB7XG4gICAgICBsZWdJZDogc2F2ZS5zZWxlY3RlZExlZyxcbiAgICAgIHRpcmVJZDogc2F2ZS5zZWxlY3RlZFRpcmUsXG4gICAgICB3ZWlnaHRJZDogc2F2ZS5zZWxlY3RlZFdlaWdodCxcbiAgICAgIHNob2NrTGV2ZWw6IHNhdmUuc2hvY2tMZXZlbCxcbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIC8vIFNwcmluZ3kgYm91bmNlIHByZXZpZXcgd2hlbiBzd2FwcGluZyB0aXJlcy93ZWlnaHQvc2hvY2tzXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuYm91bmNlT2Zmc2V0KSA+IDAuMSB8fCBNYXRoLmFicyh0aGlzLmJvdW5jZVZlbCkgPiAwLjUpIHtcbiAgICAgIHRoaXMuYm91bmNlVmVsICs9IC10aGlzLmJvdW5jZU9mZnNldCAqIDE4MCAqIGR0O1xuICAgICAgdGhpcy5ib3VuY2VWZWwgKj0gTWF0aC5leHAoLTkgKiBkdCk7XG4gICAgICB0aGlzLmJvdW5jZU9mZnNldCArPSB0aGlzLmJvdW5jZVZlbCAqIGR0O1xuICAgICAgaWYgKHRoaXMucm92ZXJQcmV2aWV3KSB7XG4gICAgICAgIHRoaXMucm92ZXJQcmV2aWV3LnkgPSB0aGlzLnJvdmVyQmFzZVkgKyB0aGlzLmJvdW5jZU9mZnNldDtcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBFTkRVUkFOQ0VfQ09ORklHLFxuICBMRUdfT1JERVIsXG4gIFRFUlJBSU5TLFxuICBUSVJFUyxcbiAgV0VJR0hUUyxcbiAgZ2V0TGVnTmFtZSxcbiAgZ2V0TGVnU3RhclRpbWVzLFxuICBnZXRUZXJyYWluQXREaXN0YW5jZSxcbn0gZnJvbSAnLi4vZGF0YS9yYWxseURhdGEnO1xuaW1wb3J0IHsgTGVnSWQsIFJ1blN1bW1hcnksIFRlcnJhaW5JZCwgVGlyZUlkLCBXZWlnaHRJZCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFBJWEVMU19QRVJfTUVURVIsIFJvdmVySW5wdXQsIFJvdmVyUGh5c2ljcyB9IGZyb20gJy4uL3BoeXNpY3MvUm92ZXJQaHlzaWNzJztcbmltcG9ydCB7IGdldFNhdmUsIGlzVG91Y2hEZXZpY2UsIHBlcnNpc3RTYXZlLCBzZXRHYW1lcGFkQ29udHJvbHMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuXG5pbnRlcmZhY2UgUmFjZUluaXREYXRhIHtcbiAgbGVnSWQ/OiBMZWdJZDtcbiAgdGlyZUlkPzogVGlyZUlkO1xuICB3ZWlnaHRJZD86IFdlaWdodElkO1xuICBzaG9ja0xldmVsPzogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTa2lkTWFyayB7XG4gIHdvcmxkWDogbnVtYmVyO1xuICB5UHg6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJhY2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgcGh5c2ljc1NpbSE6IFJvdmVyUGh5c2ljcztcbiAgcHJpdmF0ZSBsZWdJZDogTGVnSWQgPSAnaWNlJztcbiAgcHJpdmF0ZSB0aXJlSWQ6IFRpcmVJZCA9ICdhbGx0ZXJyYWluJztcbiAgcHJpdmF0ZSB3ZWlnaHRJZDogV2VpZ2h0SWQgPSAnbWVkaXVtJztcbiAgcHJpdmF0ZSBzaG9ja0xldmVsID0gMTtcblxuICAvLyBQYXJhbGxheCAmIHRlcnJhaW4gcmVuZGVyaW5nXG4gIHByaXZhdGUgYmdQcmltYXJ5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdTZWNvbmRhcnkhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBjdXJyZW50QmdLZXkgPSAnYmdfaWNlJztcbiAgcHJpdmF0ZSB0ZXJyYWluQ2FudmFzS2V5ID0gJ3JhY2VfdGVycmFpbl9jYW52YXMnO1xuICBwcml2YXRlIHRlcnJhaW5DYW52YXNUZXghOiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSB0ZXJyYWluSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdGVycmFpblBhdHRlcm5zOiBQYXJ0aWFsPFJlY29yZDxUZXJyYWluSWQsIENhbnZhc1BhdHRlcm4gfCBudWxsPj4gPSB7fTtcblxuICAvLyBXb3JsZCBvYmplY3RzXG4gIHByaXZhdGUgd29ybGRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG9pbFNwcml0ZXM6IEFycmF5PHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IHdhcm46IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0OyB4TWV0ZXJzOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBmaW5pc2hBcmNoITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlczogRHVzdFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBza2lkTWFya3M6IFNraWRNYXJrW10gPSBbXTtcblxuICAvLyBSb3ZlciB2aXN1YWwgYXNzZW1ibHlcbiAgcHJpdmF0ZSByb3ZlckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcm92ZXJDaGFzc2lzR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJvdmVyQm9keUltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb3ZlckNhcmdvSW1nITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSB3aGVlbFJlYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHdoZWVsRnJvbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHNob2NrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXVCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBtdVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzbGlwQWxlcnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGVycmFpbkJhZGdlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRlcnJhaW5CYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzcGVlZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBib29zdEJhckZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHByb2dyZXNzTWFya2VyITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBwcm9ncmVzc1RyYWNrWCA9IDA7XG4gIHByaXZhdGUgcHJvZ3Jlc3NUcmFja1cgPSAyNDA7XG4gIHByaXZhdGUgdGltZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgem9uZUJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb3VjaCAvIGtleWJvYXJkIGlucHV0XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBsZWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzcGFjZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSB0b3VjaFN0YXRlID0geyBnYXM6IGZhbHNlLCBicmFrZTogZmFsc2UsIGJvb3N0OiBmYWxzZSB9O1xuICBwcml2YXRlIHRvdWNoQ29udHJvbHNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEZpbmlzaCBtb2RhbFxuICBwcml2YXRlIGZpbmlzaE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0cmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgY2FtZXJhV29ybGRYID0gMDtcbiAgcHJpdmF0ZSBiYXNlR3JvdW5kWSA9IDQ4MDtcbiAgcHJpdmF0ZSBsYXN0Q291bnRkb3duQmVlcCA9IC0xO1xuICBwcml2YXRlIGNvdW50ZG93blRpbWVyID0gMDsgLy8gYnJpZWYgMC44cyByZWFkeS1nbyBmZWVsLCBvciBpbW1lZGlhdGUgY29udHJvbCFcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1JhY2VTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KGRhdGE/OiBSYWNlSW5pdERhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHRoaXMubGVnSWQgPSBkYXRhPy5sZWdJZCA/PyBzYXZlLnNlbGVjdGVkTGVnO1xuICAgIHRoaXMudGlyZUlkID0gZGF0YT8udGlyZUlkID8/IHNhdmUuc2VsZWN0ZWRUaXJlO1xuICAgIHRoaXMud2VpZ2h0SWQgPSBkYXRhPy53ZWlnaHRJZCA/PyBzYXZlLnNlbGVjdGVkV2VpZ2h0O1xuICAgIHRoaXMuc2hvY2tMZXZlbCA9IGRhdGE/LnNob2NrTGV2ZWwgPz8gc2F2ZS5zaG9ja0xldmVsO1xuICAgIHRoaXMudHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5za2lkTWFya3MgPSBbXTtcbiAgICB0aGlzLnRvdWNoU3RhdGUgPSB7IGdhczogZmFsc2UsIGJyYWtlOiBmYWxzZSwgYm9vc3Q6IGZhbHNlIH07XG4gICAgdGhpcy5maW5pc2hPdmVybGF5ID0gbnVsbDtcbiAgICB0aGlzLmNvdW50ZG93blRpbWVyID0gMDtcbiAgICB0aGlzLmxhc3RDb3VudGRvd25CZWVwID0gLTE7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gV2UgcmVuZGVyIGN1c3RvbSBnYW1lLXN0eWxlZCBCcmFrZS9HYXMvQm9vc3QgcGVkYWxzIG5hdGl2ZWx5IGZvciBwaG9uZXNcbiAgICBzZXRHYW1lcGFkQ29udHJvbHMobnVsbCk7XG5cbiAgICB0aGlzLnBoeXNpY3NTaW0gPSBuZXcgUm92ZXJQaHlzaWNzKHRoaXMubGVnSWQsIHRoaXMudGlyZUlkLCB0aGlzLndlaWdodElkLCB0aGlzLnNob2NrTGV2ZWwpO1xuICAgIHRoaXMuY2FtZXJhV29ybGRYID0gMDtcbiAgICB0aGlzLmJhc2VHcm91bmRZID0gTWF0aC5yb3VuZCh0aGlzLnNjYWxlLmhlaWdodCAqIDAuNzQpO1xuXG4gICAgLy8gMS4gUGFyYWxsYXggQmFja2dyb3VuZHNcbiAgICBjb25zdCBpbml0VGVycmFpbiA9IHRoaXMucGh5c2ljc1NpbS5jdXJyZW50VGVycmFpbjtcbiAgICB0aGlzLmN1cnJlbnRCZ0tleSA9IFRFUlJBSU5TW2luaXRUZXJyYWluXS5iZ0tleTtcbiAgICB0aGlzLmJnUHJpbWFyeSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsIHRoaXMuY3VycmVudEJnS2V5KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1NlY29uZGFyeSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgdGhpcy5jdXJyZW50QmdLZXkpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAvLyAyLiBEeW5hbWljIHRleHR1cmVkIGhpbGx5IHRlcnJhaW4gQ2FudmFzVGV4dHVyZVxuICAgIHRoaXMuY3JlYXRlT3JSZXNpemVUZXJyYWluQ2FudmFzKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnRlcnJhaW5JbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRoaXMudGVycmFpbkNhbnZhc0tleSkuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgLy8gMy4gV29ybGQgY29udGFpbmVyIGZvciBvaWwgcGF0Y2hlcywgZmluaXNoIGFyY2gsIHBhcnRpY2xlc1xuICAgIHRoaXMud29ybGRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5vaWxTcHJpdGVzID0gW107XG4gICAgZm9yIChjb25zdCBwYXRjaCBvZiB0aGlzLnBoeXNpY3NTaW0ub2lsUGF0Y2hlcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29pbF9wYXRjaCcpLnNldE9yaWdpbigwLjUsIDAuNTgpO1xuICAgICAgc3ByaXRlLnNldERpc3BsYXlTaXplKHBhdGNoLndpZHRoTWV0ZXJzICogUElYRUxTX1BFUl9NRVRFUiAqIDAuOTUsIDM2KTtcbiAgICAgIGNvbnN0IHdhcm4gPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnXHUyNkEwIE9JTCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChbc3ByaXRlLCB3YXJuXSk7XG4gICAgICB0aGlzLm9pbFNwcml0ZXMucHVzaCh7IHNwcml0ZSwgd2FybiwgeE1ldGVyczogcGF0Y2gueE1ldGVycyArIHBhdGNoLndpZHRoTWV0ZXJzICogMC41IH0pO1xuICAgIH1cblxuICAgIHRoaXMuZmluaXNoQXJjaCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmaW5pc2hfYXJjaCcpLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldFNjYWxlKDAuNjgpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMuZmluaXNoQXJjaCk7XG5cbiAgICB0aGlzLnBhcnRpY2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDQuIFJvdmVyIHZpc3VhbCBhc3NlbWJseVxuICAgIHRoaXMucm92ZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5zaG9ja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5yb3ZlckNoYXNzaXNHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIGNvbnN0IHRpcmVGcmFtZSA9IFRJUkVTW3RoaXMudGlyZUlkXS5mcmFtZUluZGV4O1xuICAgIGNvbnN0IGNhcmdvRnJhbWUgPSBXRUlHSFRTW3RoaXMud2VpZ2h0SWRdLmZyYW1lSW5kZXg7XG5cbiAgICB0aGlzLnJvdmVyQ2FyZ29JbWcgPSB0aGlzLmFkZC5zcHJpdGUoLTI0LCAtNDYsICdjYXJnbycsIGNhcmdvRnJhbWUpLnNldE9yaWdpbigwLjUsIDAuOTYpLnNldFNjYWxlKDAuMzQpO1xuICAgIHRoaXMucm92ZXJCb2R5SW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvdmVyX2JvZHknKS5zZXRTY2FsZSgwLjQ4KTtcbiAgICB0aGlzLnJvdmVyQ2hhc3Npc0dyb3VwLmFkZChbdGhpcy5yb3ZlckNhcmdvSW1nLCB0aGlzLnJvdmVyQm9keUltZ10pO1xuXG4gICAgdGhpcy53aGVlbFJlYXIgPSB0aGlzLmFkZC5zcHJpdGUoLTU0LCA0NCwgJ3doZWVscycsIHRpcmVGcmFtZSkuc2V0T3JpZ2luKDAuNSwgMC43NDIpLnNldFNjYWxlKDAuMjQ1KTtcbiAgICB0aGlzLndoZWVsRnJvbnQgPSB0aGlzLmFkZC5zcHJpdGUoNTIsIDQ0LCAnd2hlZWxzJywgdGlyZUZyYW1lKS5zZXRPcmlnaW4oMC41LCAwLjc0Mikuc2V0U2NhbGUoMC4yNDUpO1xuXG4gICAgdGhpcy5yb3ZlckNvbnRhaW5lci5hZGQoW3RoaXMuc2hvY2tHZngsIHRoaXMucm92ZXJDaGFzc2lzR3JvdXAsIHRoaXMud2hlZWxSZWFyLCB0aGlzLndoZWVsRnJvbnRdKTtcblxuICAgIC8vIDUuIEhVRCAmIFRvdWNoIFBlZGFsc1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudG91Y2hDb250cm9sc0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJ1aWxkSFVEKCk7XG4gICAgdGhpcy5idWlsZFRvdWNoQ29udHJvbHMoKTtcblxuICAgIC8vIDYuIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkITtcbiAgICB0aGlzLmtleXMgPSB7XG4gICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICBsZWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgdXA6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgZG93bjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgIGQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICBhOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgdzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgIHM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICBzcGFjZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgfTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVInLCAoKSA9PiB0aGlzLnJlc3RhcnRSYWNlKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUVTQycsICgpID0+IHRoaXMuZ29Ub0dhcmFnZSgpKTtcblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBpbnRlcmFjdGlvblxuICAgIHRoaXMuaW5wdXQub25jZSgncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBzb3VuZE1hbmFnZXIuc3RhcnRFbmdpbmVMb29wKHRoaXMpO1xuICAgIH0pO1xuICAgIGtiLm9uY2UoJ2tleWRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBzb3VuZE1hbmFnZXIuc3RhcnRFbmdpbmVMb29wKHRoaXMpO1xuICAgIH0pO1xuICAgIHNvdW5kTWFuYWdlci5zdGFydEVuZ2luZUxvb3AodGhpcyk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5yZW5kZXJUZXJyYWluU2xpY2UoKTtcbiAgICB0aGlzLnN5bmNXb3JsZFZpc3VhbHMoMCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5jcmVhdGVPclJlc2l6ZVRlcnJhaW5DYW52YXModGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgICAgdGhpcy50ZXJyYWluSW1hZ2Uuc2V0VGV4dHVyZSh0aGlzLnRlcnJhaW5DYW52YXNLZXkpO1xuICAgICAgdGhpcy5idWlsZEhVRCgpO1xuICAgICAgdGhpcy5idWlsZFRvdWNoQ29udHJvbHMoKTtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICAgIHRoaXMucmVuZGVyVGVycmFpblNsaWNlKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgc291bmRNYW5hZ2VyLnN0b3BFbmdpbmVMb29wKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU9yUmVzaXplVGVycmFpbkNhbnZhcyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGN3ID0gTWF0aC5tYXgoMzIwLCBNYXRoLmNlaWwodykpO1xuICAgIGNvbnN0IGNoID0gTWF0aC5tYXgoMjQwLCBNYXRoLmNlaWwoaCkpO1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyh0aGlzLnRlcnJhaW5DYW52YXNLZXkpKSB7XG4gICAgICB0aGlzLnRleHR1cmVzLnJlbW92ZSh0aGlzLnRlcnJhaW5DYW52YXNLZXkpO1xuICAgIH1cbiAgICB0aGlzLnRlcnJhaW5DYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyh0aGlzLnRlcnJhaW5DYW52YXNLZXksIGN3LCBjaCkhO1xuICAgIHRoaXMudGVycmFpblBhdHRlcm5zID0ge307XG4gICAgY29uc3QgY3R4ID0gdGhpcy50ZXJyYWluQ2FudmFzVGV4LmNvbnRleHQ7XG4gICAgY29uc3QgYWxsVGVycmFpbnM6IFRlcnJhaW5JZFtdID0gWydpY2UnLCAnbXVkJywgJ2dyYXZlbCcsICdydWJiZXInXTtcbiAgICBmb3IgKGNvbnN0IHRJZCBvZiBhbGxUZXJyYWlucykge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoVEVSUkFJTlNbdElkXS50ZXhLZXkpO1xuICAgICAgY29uc3Qgc3JjID0gdGV4Py5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChzcmMpIHtcbiAgICAgICAgdGhpcy50ZXJyYWluUGF0dGVybnNbdElkXSA9IGN0eC5jcmVhdGVQYXR0ZXJuKHNyYywgJ3JlcGVhdCcpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIVUQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDc4MCB8fCBoIDwgNDUwO1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gY29tcGFjdCA/IDE0IDogMTg7XG4gICAgY29uc3Qgc2FmZVRvcCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFRPUC1MRUZUOiBUZXJyYWluIEJhZGdlICsgTGl2ZSBHcmlwIChcdTAzQkMpIE1ldGVyIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFxuICAgIGNvbnN0IGxlZnRXID0gY29tcGFjdCA/IDE4NiA6IDIzMDtcbiAgICBjb25zdCBsZWZ0SCA9IGNvbXBhY3QgPyA2NiA6IDc4O1xuICAgIGNvbnN0IGxlZnRQbGF0ZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHNhZmVMZWZ0LCBzYWZlVG9wLCBsZWZ0VywgbGVmdEgsIDB4MGYxNzJhLCAwLjg0KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4MzhiZGY4KTtcblxuICAgIGNvbnN0IHRDZmcgPSBURVJSQUlOU1t0aGlzLnBoeXNpY3NTaW0uY3VycmVudFRlcnJhaW5dO1xuICAgIHRoaXMudGVycmFpbkJhZGdlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShzYWZlTGVmdCArIDgsIHNhZmVUb3AgKyA3LCBjb21wYWN0ID8gOTIgOiAxMTIsIGNvbXBhY3QgPyAyMiA6IDI1LCBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKHRDZmcuYmFkZ2VIZXgpLmNvbG9yKVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLnRlcnJhaW5CYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2FmZUxlZnQgKyAoY29tcGFjdCA/IDU0IDogNjQpLCBzYWZlVG9wICsgKGNvbXBhY3QgPyAxOCA6IDE5KSwgdENmZy5zaG9ydE5hbWUudG9VcHBlckNhc2UoKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tdVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2FmZUxlZnQgKyBsZWZ0VyAtIDgsIHNhZmVUb3AgKyAoY29tcGFjdCA/IDE4IDogMTkpLCAnXHUwM0JDID0gMC41MCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIGNvbnN0IG11TGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNhZmVMZWZ0ICsgOCwgc2FmZVRvcCArIChjb21wYWN0ID8gMzggOiA0NCksICdHUklQJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBtdUJhclcgPSBsZWZ0VyAtIDU2O1xuICAgIGNvbnN0IG11VHJhY2sgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShzYWZlTGVmdCArIDQ2LCBzYWZlVG9wICsgKGNvbXBhY3QgPyAzOCA6IDQ0KSwgbXVCYXJXLCBjb21wYWN0ID8gMTIgOiAxNCwgMHgxZTI5M2IpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5tdUJhckZpbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShzYWZlTGVmdCArIDQ2LCBzYWZlVG9wICsgKGNvbXBhY3QgPyAzOCA6IDQ0KSwgbXVCYXJXICogMC41LCBjb21wYWN0ID8gMTIgOiAxNCwgMHgyMmM1NWUpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnNsaXBBbGVydFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2FmZUxlZnQgKyBsZWZ0VyAvIDIsIHNhZmVUb3AgKyBsZWZ0SCAtIDExLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4NzE3MScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIGxlZnRQbGF0ZSxcbiAgICAgIHRoaXMudGVycmFpbkJhZGdlQmcsXG4gICAgICB0aGlzLnRlcnJhaW5CYWRnZVRleHQsXG4gICAgICB0aGlzLm11VGV4dCxcbiAgICAgIG11TGJsLFxuICAgICAgbXVUcmFjayxcbiAgICAgIHRoaXMubXVCYXJGaWxsLFxuICAgICAgdGhpcy5zbGlwQWxlcnRUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gXHUyNTAwXHUyNTAwXHUyNTAwIFRPUC1DRU5URVI6IFByb2dyZXNzIEJhciArIFRpbWVyIFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFx1MjUwMFxuICAgIGNvbnN0IGNlbnRlclcgPSBNYXRoLm1pbihjb21wYWN0ID8gMjEwIDogMzAwLCBNYXRoLm1heCgxNTAsIHcgLSBsZWZ0VyAtIChjb21wYWN0ID8gMjEwIDogMjgwKSAtIDQ4KSk7XG4gICAgY29uc3QgY2VudGVyWCA9IHcgLyAyO1xuICAgIGNvbnN0IGNlbnRlclBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY2VudGVyWCwgc2FmZVRvcCwgY2VudGVyVywgY29tcGFjdCA/IDUyIDogNjAsIDB4MGYxNzJhLCAwLjg0KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZGUwNDcpO1xuXG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2VudGVyWCwgc2FmZVRvcCArIChjb21wYWN0ID8gMTUgOiAxOCksICcwMDowMC4wJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTdweCcgOiAnMjFweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5wcm9ncmVzc1RyYWNrVyA9IGNlbnRlclcgLSAyODtcbiAgICB0aGlzLnByb2dyZXNzVHJhY2tYID0gY2VudGVyWCAtIHRoaXMucHJvZ3Jlc3NUcmFja1cgLyAyO1xuICAgIGNvbnN0IGJhclkgPSBzYWZlVG9wICsgKGNvbXBhY3QgPyAzNiA6IDQyKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbY2VudGVyUGxhdGUsIHRoaXMudGltZXJUZXh0XSk7XG5cbiAgICBpZiAodGhpcy5sZWdJZCA9PT0gJ2VuZHVyYW5jZScpIHtcbiAgICAgIGNvbnN0IHNlZ0NvbG9ycyA9IFsweDM4YmRmOCwgMHhhMTYyMDcsIDB4ZDk3NzA2LCAweGVmNDQ0NF07XG4gICAgICBjb25zdCBzZWdXID0gdGhpcy5wcm9ncmVzc1RyYWNrVyAvIDQ7XG4gICAgICBzZWdDb2xvcnMuZm9yRWFjaCgoY29sLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHNlZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh0aGlzLnByb2dyZXNzVHJhY2tYICsgaSAqIHNlZ1csIGJhclksIHNlZ1cgLSAxLCA5LCBjb2wsIDAuODUpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoc2VnKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcm9nVHJhY2sgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHRoaXMucHJvZ3Jlc3NUcmFja1gsIGJhclksIHRoaXMucHJvZ3Jlc3NUcmFja1csIDksIDB4MzM0MTU1KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQocHJvZ1RyYWNrKTtcbiAgICB9XG5cbiAgICBjb25zdCBmaW5pc2hEb3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUodGhpcy5wcm9ncmVzc1RyYWNrWCArIHRoaXMucHJvZ3Jlc3NUcmFja1csIGJhclksIDYsIDE0LCAweGZmZmZmZikuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wcm9ncmVzc01hcmtlciA9IHRoaXMuYWRkLmNpcmNsZSh0aGlzLnByb2dyZXNzVHJhY2tYLCBiYXJZLCA2LCAweGZkZTA0Nykuc2V0U3Ryb2tlU3R5bGUoMiwgMHgwZjE3MmEpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbZmluaXNoRG90LCB0aGlzLnByb2dyZXNzTWFya2VyXSk7XG5cbiAgICAvLyBcdTI1MDBcdTI1MDBcdTI1MDAgVE9QLVJJR0hUOiBTcGVlZG9tZXRlciArIEJvb3N0ICsgUXVpY2sgQnV0dG9ucyBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcdTI1MDBcbiAgICBjb25zdCByaWdodFcgPSBjb21wYWN0ID8gMTgyIDogMjI0O1xuICAgIGNvbnN0IHJpZ2h0WCA9IHcgLSBzYWZlTGVmdCAtIHJpZ2h0VztcbiAgICBjb25zdCByaWdodFBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUocmlnaHRYLCBzYWZlVG9wLCByaWdodFcsIGNvbXBhY3QgPyA2NiA6IDc4LCAweDBmMTcyYSwgMC44NClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDM4YmRmOCk7XG5cbiAgICB0aGlzLnNwZWVkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChyaWdodFggKyAxMCwgc2FmZVRvcCArIChjb21wYWN0ID8gMTggOiAyMSksICcwIGttL2gnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICAvLyBDb21wYWN0IEdhcmFnZSAmIFJldHJ5IGJ1dHRvbnNcbiAgICBjb25zdCBnYXJhZ2VCdG4gPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShyaWdodFggKyByaWdodFcgLSAzNiwgc2FmZVRvcCArIChjb21wYWN0ID8gMTggOiAyMCksIDYwLCBjb21wYWN0ID8gMjQgOiAyNiwgMHgzMzQxNTUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGZkZTA0NylcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgZ2FyYWdlTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0WCArIHJpZ2h0VyAtIDM2LCBzYWZlVG9wICsgKGNvbXBhY3QgPyAxOCA6IDIwKSwgJ0dBUkFHRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGdhcmFnZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmdvVG9HYXJhZ2UoKSk7XG5cbiAgICAvLyBCb29zdCBtZXRlclxuICAgIGNvbnN0IGJvb3N0TGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0WCArIDEwLCBzYWZlVG9wICsgKGNvbXBhY3QgPyA0NSA6IDUzKSwgJ0JPT1NUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmFjYzE1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBib29zdFRyYWNrVyA9IHJpZ2h0VyAtIDY0O1xuICAgIGNvbnN0IGJvb3N0VHJhY2sgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShyaWdodFggKyA1NCwgc2FmZVRvcCArIChjb21wYWN0ID8gNDUgOiA1MyksIGJvb3N0VHJhY2tXLCBjb21wYWN0ID8gMTEgOiAxMywgMHgxZTI5M2IpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5ib29zdEJhckZpbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShyaWdodFggKyA1NCwgc2FmZVRvcCArIChjb21wYWN0ID8gNDUgOiA1MyksIGJvb3N0VHJhY2tXICogMC41LCBjb21wYWN0ID8gMTEgOiAxMywgMHhmNTllMGIpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgcmlnaHRQbGF0ZSxcbiAgICAgIHRoaXMuc3BlZWRUZXh0LFxuICAgICAgZ2FyYWdlQnRuLFxuICAgICAgZ2FyYWdlTGJsLFxuICAgICAgYm9vc3RMYmwsXG4gICAgICBib29zdFRyYWNrLFxuICAgICAgdGhpcy5ib29zdEJhckZpbGwsXG4gICAgXSk7XG5cbiAgICAvLyBab25lIHRyYW5zaXRpb24gYmFubmVyIChjZW50ZXItbWlkKVxuICAgIHRoaXMuem9uZUJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIHNhZmVUb3AgKyAoY29tcGFjdCA/IDc0IDogOTApLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjJweCcgOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuem9uZUJhbm5lclRleHQpO1xuXG4gICAgLy8gU3VidGxlIGNvbnRyb2wgaGludCBhdCBib3R0b20tY2VudGVyIChkZXNrdG9wIHZzIHRvdWNoKVxuICAgIGNvbnN0IGhpbnRTdHIgPSBpc1RvdWNoRGV2aWNlKClcbiAgICAgID8gJ0hvbGQgR0FTIHRvIGRyaXZlIFx1MjAyMiBCUkFLRSBvbiBvaWwgcGF0Y2hlcyBcdTIwMjIgQk9PU1Qgb24gaGlnaCBncmlwJ1xuICAgICAgOiAnSG9sZCBcdTIxOTIgLyBEOiBHYXMgIFx1MjAyMiAgXHUyMTkwIC8gQTogQnJha2UgIFx1MjAyMiAgU1BBQ0U6IEdyaXAgQm9vc3QgIFx1MjAyMiAgUjogUmV0cnknO1xuICAgIGNvbnN0IGhpbnRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC0gMTYsIE1hdGgubWluKHcgLSAyMjAsIGNvbXBhY3QgPyAzODAgOiA0OTApLCAyMiwgMHgwZjE3MmEsIDAuNjUpO1xuICAgIGNvbnN0IGhpbnRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGggLSAxNiwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtoaW50QmcsIGhpbnRUeHRdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3VjaENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMudG91Y2hDb250cm9sc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNzgwIHx8IGggPCA0NTA7XG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyA4NCA6IDk2O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNTggOiA2NjtcbiAgICBjb25zdCBtYXJnaW4gPSBjb21wYWN0ID8gMTQgOiAyMjtcblxuICAgIGNvbnN0IG1ha2VQZWRhbCA9IChcbiAgICAgIHg6IG51bWJlcixcbiAgICAgIHk6IG51bWJlcixcbiAgICAgIHB3OiBudW1iZXIsXG4gICAgICBwaDogbnVtYmVyLFxuICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgIGNvbG9yOiBudW1iZXIsXG4gICAgICBib3JkZXI6IG51bWJlcixcbiAgICAgIG9uQ2hhbmdlOiAoZG93bjogYm9vbGVhbikgPT4gdm9pZFxuICAgICkgPT4ge1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHgsIHksIHB3LCBwaCwgY29sb3IsIDAuODIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBib3JkZXIpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBzb3VuZE1hbmFnZXIuc3RhcnRFbmdpbmVMb29wKHRoaXMpO1xuICAgICAgICBiZy5zZXRTY2FsZSgwLjk0KTtcbiAgICAgICAgb25DaGFuZ2UodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGJnLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgIGJnLnNldFNjYWxlKDEuMCk7XG4gICAgICAgIG9uQ2hhbmdlKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgICAgYmcub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGJnLnNldFNjYWxlKDEuMCk7XG4gICAgICAgIG9uQ2hhbmdlKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy50b3VjaENvbnRyb2xzQ29udGFpbmVyLmFkZChbYmcsIHR4dF0pO1xuICAgIH07XG5cbiAgICAvLyBMZWZ0IHRodW1iOiBCUkFLRVxuICAgIG1ha2VQZWRhbChtYXJnaW4gKyBidG5XIC8gMiwgaCAtIG1hcmdpbiAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAnQlJBS0UnLCAweGVmNDQ0NCwgMHg5OTFiMWIsIChkKSA9PiB7XG4gICAgICB0aGlzLnRvdWNoU3RhdGUuYnJha2UgPSBkO1xuICAgIH0pO1xuXG4gICAgLy8gUmlnaHQgdGh1bWI6IEdBUyArIEJPT1NUXG4gICAgbWFrZVBlZGFsKHcgLSBtYXJnaW4gLSBidG5XIC8gMiwgaCAtIG1hcmdpbiAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAnR0FTIFx1MjVCNicsIDB4MjJjNTVlLCAweDE1ODAzZCwgKGQpID0+IHtcbiAgICAgIHRoaXMudG91Y2hTdGF0ZS5nYXMgPSBkO1xuICAgIH0pO1xuICAgIG1ha2VQZWRhbChcbiAgICAgIHcgLSBtYXJnaW4gLSBidG5XIC0gMTIgLSBidG5XICogMC40NCxcbiAgICAgIGggLSBtYXJnaW4gLSBidG5IIC8gMixcbiAgICAgIE1hdGgucm91bmQoYnRuVyAqIDAuODYpLFxuICAgICAgYnRuSCxcbiAgICAgICdCT09TVCcsXG4gICAgICAweGY1OWUwYixcbiAgICAgIDB4YjQ1MzA5LFxuICAgICAgKGQpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaFN0YXRlLmJvb3N0ID0gZDtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy50b3VjaENvbnRyb2xzQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMuYmFzZUdyb3VuZFkgPSBNYXRoLnJvdW5kKGggKiAwLjcyKTtcblxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChoIC8gMTAyNCwgMC41KTtcbiAgICB0aGlzLmJnUHJpbWFyeS5zZXRTaXplKHcsIGgpLnNldFRpbGVTY2FsZShiZ1NjYWxlLCBiZ1NjYWxlKTtcbiAgICB0aGlzLmJnU2Vjb25kYXJ5LnNldFNpemUodywgaCkuc2V0VGlsZVNjYWxlKGJnU2NhbGUsIGJnU2NhbGUpO1xuXG4gICAgY29uc3Qgcm92ZXJTY2FsZSA9IHcgPCA3MjAgfHwgaCA8IDQ0MCA/IDAuNzYgOiAwLjk2O1xuICAgIHRoaXMucm92ZXJDb250YWluZXIuc2V0U2NhbGUocm92ZXJTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIHJlYWRJbnB1dCgpOiBSb3ZlcklucHV0IHtcbiAgICBsZXQgZ3BUaHJvdHRsZSA9IGZhbHNlO1xuICAgIGxldCBncEJyYWtlID0gZmFsc2U7XG4gICAgbGV0IGdwQm9vc3QgPSBmYWxzZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgICBpZiAocGFkcykge1xuICAgICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgICAgIGlmIChwYWQuYXhlc1swXSA+IDAuMjUgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgICBncFRocm90dGxlID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHBhZC5heGVzWzBdIDwgLTAuMjUgfHwgcGFkLmJ1dHRvbnNbNl0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgICBncEJyYWtlID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzVdPy5wcmVzc2VkKSB7XG4gICAgICAgICAgICBncEJvb3N0ID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZVxuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICB0aHJvdHRsZTpcbiAgICAgICAgdGhpcy5rZXlzLnJpZ2h0LmlzRG93biB8fFxuICAgICAgICB0aGlzLmtleXMuZC5pc0Rvd24gfHxcbiAgICAgICAgdGhpcy5rZXlzLnVwLmlzRG93biB8fFxuICAgICAgICB0aGlzLmtleXMudy5pc0Rvd24gfHxcbiAgICAgICAgdGhpcy50b3VjaFN0YXRlLmdhcyB8fFxuICAgICAgICBncFRocm90dGxlLFxuICAgICAgYnJha2U6XG4gICAgICAgIHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fFxuICAgICAgICB0aGlzLmtleXMuYS5pc0Rvd24gfHxcbiAgICAgICAgdGhpcy5rZXlzLmRvd24uaXNEb3duIHx8XG4gICAgICAgIHRoaXMua2V5cy5zLmlzRG93biB8fFxuICAgICAgICB0aGlzLnRvdWNoU3RhdGUuYnJha2UgfHxcbiAgICAgICAgZ3BCcmFrZSxcbiAgICAgIGJvb3N0OiB0aGlzLmtleXMuc3BhY2UuaXNEb3duIHx8IHRoaXMudG91Y2hTdGF0ZS5ib29zdCB8fCBncEJvb3N0LFxuICAgIH07XG4gIH1cblxuICAvKipcbiAgICogUHVibGljIGRldGVybWluaXN0aWMgc3RlcCB1c2VkIGJvdGggYnkgUGhhc2VyIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlciwgZm9yY2VkSW5wdXQ/OiBSb3ZlcklucHV0KTogdm9pZCB7XG4gICAgY29uc3QgaW5wdXQgPSBmb3JjZWRJbnB1dCA/PyB0aGlzLnJlYWRJbnB1dCgpO1xuICAgIGNvbnN0IGV2ZW50cyA9IHRoaXMucGh5c2ljc1NpbS5zdGVwKGR0LCBpbnB1dCk7XG5cbiAgICBpZiAoZXZlbnRzLmhpdE9pbCkge1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9vaWwnLCAwLjY1KTtcbiAgICAgIHRoaXMuc3Bhd25PaWxTcGxhc2goKTtcbiAgICB9XG4gICAgaWYgKGV2ZW50cy5sYW5kZWRIYXJkKSB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2JvdW5jZScsIDAuNTUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTEwLCAwLjAwNCk7XG4gICAgfVxuICAgIGlmIChldmVudHMudGVycmFpbkNoYW5nZWQpIHtcbiAgICAgIHRoaXMub25UZXJyYWluWm9uZUNoYW5nZWQoZXZlbnRzLnRlcnJhaW5DaGFuZ2VkKTtcbiAgICB9XG4gICAgaWYgKGV2ZW50cy5maW5pc2hlZCAmJiAhdGhpcy5maW5pc2hPdmVybGF5KSB7XG4gICAgICB0aGlzLmhhbmRsZVJhY2VGaW5pc2hlZCgpO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHRlcnJhaW4tc3BlY2lmaWMgdGlyZSBwYXJ0aWNsZXMgKHNub3cgc3ByYXlzLCBtdWQgc3BsYXNoZXMsIGdyYXZlbCBraWNrcywgcnViYmVyIHNraWRzKVxuICAgIHRoaXMuZW1pdFN1cmZhY2VQYXJ0aWNsZXMoZHQsIGlucHV0KTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCk7XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSBlbmdpbmUgJiBzbGlwIGF1ZGlvXG4gICAgY29uc3Qgc3BlZWRSYXRpbyA9IE1hdGgubWluKDEsIE1hdGguYWJzKHRoaXMucGh5c2ljc1NpbS5zcGVlZCkgLyAzNik7XG4gICAgc291bmRNYW5hZ2VyLnVwZGF0ZUVuZ2luZShcbiAgICAgIHNwZWVkUmF0aW8sXG4gICAgICBpbnB1dC50aHJvdHRsZSA/IDEgOiAwLFxuICAgICAgdGhpcy5waHlzaWNzU2ltLndoZWVsU2xpcCxcbiAgICAgIHRoaXMucGh5c2ljc1NpbS5jdXJyZW50VGVycmFpbixcbiAgICAgICF0aGlzLnBoeXNpY3NTaW0uZmluaXNoZWRcbiAgICApO1xuXG4gICAgdGhpcy5zeW5jV29ybGRWaXN1YWxzKGR0KTtcbiAgICB0aGlzLnJlbmRlclRlcnJhaW5TbGljZSgpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblRlcnJhaW5ab25lQ2hhbmdlZChuZXh0VGVycmFpbjogVGVycmFpbklkKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gVEVSUkFJTlNbbmV4dFRlcnJhaW5dO1xuICAgIGlmIChjZmcuYmdLZXkgIT09IHRoaXMuY3VycmVudEJnS2V5KSB7XG4gICAgICB0aGlzLmJnU2Vjb25kYXJ5LnNldFRleHR1cmUoY2ZnLmJnS2V5KS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYmdTZWNvbmRhcnksXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBkdXJhdGlvbjogNjUwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5iZ1ByaW1hcnkuc2V0VGV4dHVyZShjZmcuYmdLZXkpO1xuICAgICAgICAgIHRoaXMuYmdTZWNvbmRhcnkuc2V0QWxwaGEoMCk7XG4gICAgICAgICAgdGhpcy5jdXJyZW50QmdLZXkgPSBjZmcuYmdLZXk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBGbGFzaCB6b25lIGJhbm5lclxuICAgIHRoaXMuem9uZUJhbm5lclRleHQuc2V0VGV4dChgRU5URVJJTkcgJHtjZmcubmFtZS50b1VwcGVyQ2FzZSgpfSFgKS5zZXRBbHBoYSgxKS5zZXRTY2FsZSgwLjg1KTtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy56b25lQmFubmVyVGV4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuem9uZUJhbm5lclRleHQsXG4gICAgICBzY2FsZTogMS4wNSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICB5b3lvOiBmYWxzZSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLnpvbmVCYW5uZXJUZXh0LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGRlbGF5OiAxMTAwLFxuICAgICAgICAgIGR1cmF0aW9uOiA0NTAsXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25PaWxTcGxhc2goKTogdm9pZCB7XG4gICAgY29uc3QgcnggPSB0aGlzLnJvdmVyQ29udGFpbmVyLng7XG4gICAgY29uc3QgcnkgPSB0aGlzLnJvdmVyQ29udGFpbmVyLnkgKyA0MiAqIHRoaXMucm92ZXJDb250YWluZXIuc2NhbGVZO1xuICAgIGNvbnN0IHJhaW5ib3cgPSBbMHgxZTFiNGIsIDB4MjJkM2VlLCAweGU4NzlmOSwgMHg0YWRlODAsIDB4ZmFjYzE1XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiByeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDYwLFxuICAgICAgICB5OiByeSxcbiAgICAgICAgdng6IC02MCAtIE1hdGgucmFuZG9tKCkgKiAxNDAsXG4gICAgICAgIHZ5OiAtOTAgLSBNYXRoLnJhbmRvbSgpICogMTYwLFxuICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiByYWluYm93W2kgJSByYWluYm93Lmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3VyZmFjZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBpbnB1dDogUm92ZXJJbnB1dCk6IHZvaWQge1xuICAgIGNvbnN0IHNpbSA9IHRoaXMucGh5c2ljc1NpbTtcbiAgICBpZiAoIXNpbS5ncm91bmRlZCB8fCBNYXRoLmFicyhzaW0uc3BlZWQpIDwgMS41KSByZXR1cm47XG5cbiAgICBjb25zdCB0Q2ZnID0gVEVSUkFJTlNbc2ltLmN1cnJlbnRUZXJyYWluXTtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMucm92ZXJDb250YWluZXIuc2NhbGVZO1xuICAgIGNvbnN0IHJlYXJXaGVlbFggPSB0aGlzLnJvdmVyQ29udGFpbmVyLnggLSA1NCAqIHNjYWxlO1xuICAgIGNvbnN0IHJlYXJXaGVlbFkgPSB0aGlzLnJvdmVyQ29udGFpbmVyLnkgKyA0OCAqIHNjYWxlO1xuXG4gICAgLy8gRW1pdCByYXRlIHNjYWxlcyB3aXRoIHNwZWVkICsgd2hlZWwgc2xpcFxuICAgIGNvbnN0IGludGVuc2l0eSA9IE1hdGgubWluKDEsIE1hdGguYWJzKHNpbS5zcGVlZCkgLyAyOCkgKiAwLjQ1ICsgc2ltLndoZWVsU2xpcCAqIDEuMTtcbiAgICBpZiAoTWF0aC5yYW5kb20oKSA8IGludGVuc2l0eSAqIGR0ICogNDIgJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgMTEwKSB7XG4gICAgICBjb25zdCBjb2wgPSB0Q2ZnLnBhcnRpY2xlQ29sb3JzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHRDZmcucGFydGljbGVDb2xvcnMubGVuZ3RoKV07XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogcmVhcldoZWVsWCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB5OiByZWFyV2hlZWxZLFxuICAgICAgICB2eDogLTkwIC0gTWF0aC5hYnMoc2ltLnNwZWVkKSAqIDQuNSAtIE1hdGgucmFuZG9tKCkgKiA3MCxcbiAgICAgICAgdnk6IC00NSAtIHNpbS53aGVlbFNsaXAgKiAxMTAgLSBNYXRoLnJhbmRvbSgpICogNjAsXG4gICAgICAgIHNpemU6IHNpbS5jdXJyZW50VGVycmFpbiA9PT0gJ211ZCcgPyA1ICsgTWF0aC5yYW5kb20oKSAqIDUgOiAzLjUgKyBNYXRoLnJhbmRvbSgpICogNCxcbiAgICAgICAgY29sb3I6IGNvbCxcbiAgICAgICAgbGlmZTogMC4zOCArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgICBtYXhMaWZlOiAwLjY2LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVHVyYm8gYm9vc3QgZmxhbWUgcHVmZnNcbiAgICBpZiAoc2ltLmJvb3N0QWN0aXZlICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDExMCkge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHJlYXJXaGVlbFggLSAxOCxcbiAgICAgICAgeTogcmVhcldoZWVsWSAtIDIwICogc2NhbGUsXG4gICAgICAgIHZ4OiAtMTgwIC0gTWF0aC5yYW5kb20oKSAqIDkwLFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAsXG4gICAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjUgPyAweGY5NzMxNiA6IDB4ZmRlMDQ3LFxuICAgICAgICBsaWZlOiAwLjIyLFxuICAgICAgICBtYXhMaWZlOiAwLjIyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUnViYmVyIHNraWQgbWFya3MgLyBpY2UgdHJhY2tzIG9uIGhlYXZ5IHNsaXAgb3IgYnJha2luZ1xuICAgIGlmICgoc2ltLndoZWVsU2xpcCA+IDAuMjggfHwgKGlucHV0LmJyYWtlICYmIHNpbS5zcGVlZCA+IDgpKSAmJiB0aGlzLnNraWRNYXJrcy5sZW5ndGggPCA3MCkge1xuICAgICAgY29uc3Qgd29ybGRYID0gc2ltLnhNZXRlcnMgKiBQSVhFTFNfUEVSX01FVEVSIC0gNDU7XG4gICAgICBjb25zdCB5UHggPSB0aGlzLmJhc2VHcm91bmRZICsgc2ltLmdldFRlcnJhaW5IZWlnaHRQeChzaW0ueE1ldGVycyAtIDIuMik7XG4gICAgICBjb25zdCBza2lkQ29sID1cbiAgICAgICAgc2ltLmN1cnJlbnRUZXJyYWluID09PSAncnViYmVyJ1xuICAgICAgICAgID8gMHgxMTE4MjdcbiAgICAgICAgICA6IHNpbS5jdXJyZW50VGVycmFpbiA9PT0gJ2ljZSdcbiAgICAgICAgICA/IDB4ZmZmZmZmXG4gICAgICAgICAgOiBzaW0uY3VycmVudFRlcnJhaW4gPT09ICdtdWQnXG4gICAgICAgICAgPyAweDNiMWYwYlxuICAgICAgICAgIDogMHg3ODUwMjc7XG4gICAgICB0aGlzLnNraWRNYXJrcy5wdXNoKHsgd29ybGRYLCB5UHgsIGFscGhhOiAwLjY1LCBjb2xvcjogc2tpZENvbCB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZUdmeC5jbGVhcigpO1xuXG4gICAgLy8gRHJhdyBza2lkIG1hcmtzIGluIHNjcmVlbiBzcGFjZVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNraWRNYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc20gPSB0aGlzLnNraWRNYXJrc1tpXTtcbiAgICAgIHNtLmFscGhhIC09IGR0ICogMC4yNDtcbiAgICAgIGNvbnN0IHN4ID0gc20ud29ybGRYIC0gdGhpcy5jYW1lcmFXb3JsZFg7XG4gICAgICBpZiAoc20uYWxwaGEgPD0gMCB8fCBzeCA8IC00MCkge1xuICAgICAgICB0aGlzLnNraWRNYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsU3R5bGUoc20uY29sb3IsIHNtLmFscGhhKTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFJlY3Qoc3gsIHNtLnlQeCAtIDIsIDE2LCA0KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgJiBkcmF3IHNwcmF5IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlIC09IGR0O1xuICAgICAgaWYgKHAubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZ5ICs9IDQyMCAqIGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhID0gTWF0aC5tYXgoMCwgcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIHRoaXMucGFydGljbGVHZnguZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiAoMC42ICsgMC40ICogYSkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1dvcmxkVmlzdWFscyhfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHNpbSA9IHRoaXMucGh5c2ljc1NpbTtcbiAgICBjb25zdCByb3ZlclNjcmVlbkFuY2hvclggPSBNYXRoLnJvdW5kKHcgKiAwLjI2KTtcbiAgICBjb25zdCByb3ZlcldvcmxkWCA9IHNpbS54TWV0ZXJzICogUElYRUxTX1BFUl9NRVRFUjtcbiAgICB0aGlzLmNhbWVyYVdvcmxkWCA9IHJvdmVyV29ybGRYIC0gcm92ZXJTY3JlZW5BbmNob3JYO1xuXG4gICAgLy8gUGFyYWxsYXggYmFja2dyb3VuZHNcbiAgICB0aGlzLmJnUHJpbWFyeS50aWxlUG9zaXRpb25YID0gdGhpcy5jYW1lcmFXb3JsZFggKiAwLjIyO1xuICAgIHRoaXMuYmdTZWNvbmRhcnkudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtZXJhV29ybGRYICogMC4yMjtcblxuICAgIC8vIFJvdmVyIHNjcmVlbiBwb3NpdGlvbiAmIHBpdGNoXG4gICAgY29uc3QgZ3JvdW5kWSA9IHRoaXMuYmFzZUdyb3VuZFkgKyBzaW0uZ2V0VGVycmFpbkhlaWdodFB4KHNpbS54TWV0ZXJzKTtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMucm92ZXJDb250YWluZXIuc2NhbGVZO1xuICAgIGNvbnN0IHdoZWVsUmFkaXVzT2Zmc2V0ID0gNjggKiBzY2FsZTtcbiAgICB0aGlzLnJvdmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHJvdmVyU2NyZWVuQW5jaG9yWCwgZ3JvdW5kWSAtIHdoZWVsUmFkaXVzT2Zmc2V0ICsgc2ltLnlPZmZzZXRQeCk7XG4gICAgdGhpcy5yb3ZlckNvbnRhaW5lci5yb3RhdGlvbiA9IHNpbS5waXRjaFJhZDtcblxuICAgIC8vIFN1c3BlbnNpb24gYm91bmNlIG1vdmVzIGNoYXNzaXMgcmVsYXRpdmUgdG8gd2hlZWwgYXhsZXMhXG4gICAgY29uc3QgY29tcFB4ID0gc2ltLnN1c3BlbnNpb25Db21wcmVzc2lvbiAqIDEyO1xuICAgIHRoaXMucm92ZXJDaGFzc2lzR3JvdXAueSA9IGNvbXBQeDtcbiAgICB0aGlzLndoZWVsUmVhci5yb3RhdGlvbiA9IHNpbS53aGVlbEFuZ2xlO1xuICAgIHRoaXMud2hlZWxGcm9udC5yb3RhdGlvbiA9IHNpbS53aGVlbEFuZ2xlO1xuXG4gICAgLy8gRHJhdyBjb2lsIHNob2NrIHN0cnV0cyBjb25uZWN0aW5nIGNoYXNzaXMgdG8gYXhsZXNcbiAgICB0aGlzLnNob2NrR2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc3RydXRDb2xvciA9IHRoaXMuc2hvY2tMZXZlbCA+PSA0ID8gMHhmYWNjMTUgOiB0aGlzLnNob2NrTGV2ZWwgPT09IDMgPyAweGE4NTVmNyA6IDB4OTRhM2I4O1xuICAgIHRoaXMuc2hvY2tHZngubGluZVN0eWxlKDUsIHN0cnV0Q29sb3IsIDEpO1xuICAgIHRoaXMuc2hvY2tHZngubGluZUJldHdlZW4oLTU0LCAxNCArIGNvbXBQeCwgLTU0LCA0Mik7XG4gICAgdGhpcy5zaG9ja0dmeC5saW5lQmV0d2Vlbig1MiwgMTQgKyBjb21wUHgsIDUyLCA0Mik7XG5cbiAgICAvLyBQb3NpdGlvbiBvaWwgcGF0Y2hlcyBvbiB0aGUgdGVycmFpbiBzdXJmYWNlXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIHRoaXMub2lsU3ByaXRlcykge1xuICAgICAgY29uc3Qgc3ggPSBpdGVtLnhNZXRlcnMgKiBQSVhFTFNfUEVSX01FVEVSIC0gdGhpcy5jYW1lcmFXb3JsZFg7XG4gICAgICBjb25zdCB2aXNpYmxlID0gc3ggPiAtMjAwICYmIHN4IDwgdyArIDIwMDtcbiAgICAgIGl0ZW0uc3ByaXRlLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICBpdGVtLndhcm4uc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICAgIGlmICh2aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5iYXNlR3JvdW5kWSArIHNpbS5nZXRUZXJyYWluSGVpZ2h0UHgoaXRlbS54TWV0ZXJzKTtcbiAgICAgICAgY29uc3Qgc2xvcGVBbmdsZSA9IE1hdGguYXRhbihzaW0uZ2V0VGVycmFpblNsb3BlKGl0ZW0ueE1ldGVycykpO1xuICAgICAgICBpdGVtLnNwcml0ZS5zZXRQb3NpdGlvbihzeCwgc3kgKyAyKS5zZXRSb3RhdGlvbihzbG9wZUFuZ2xlKTtcbiAgICAgICAgaXRlbS53YXJuLnNldFBvc2l0aW9uKHN4LCBzeSAtIDI2ICsgTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA4KSAqIDMpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGZpbmlzaCBhcmNoIGF0IGZpbmlzaCBsaW5lXG4gICAgY29uc3QgZmluaXNoU2NyZWVuWCA9IHNpbS5sZW5ndGhNZXRlcnMgKiBQSVhFTFNfUEVSX01FVEVSIC0gdGhpcy5jYW1lcmFXb3JsZFg7XG4gICAgY29uc3QgZmluaXNoVmlzaWJsZSA9IGZpbmlzaFNjcmVlblggPiAtMjgwICYmIGZpbmlzaFNjcmVlblggPCB3ICsgMjgwO1xuICAgIHRoaXMuZmluaXNoQXJjaC5zZXRWaXNpYmxlKGZpbmlzaFZpc2libGUpO1xuICAgIGlmIChmaW5pc2hWaXNpYmxlKSB7XG4gICAgICBjb25zdCBmeSA9IHRoaXMuYmFzZUdyb3VuZFkgKyBzaW0uZ2V0VGVycmFpbkhlaWdodFB4KHNpbS5sZW5ndGhNZXRlcnMpO1xuICAgICAgdGhpcy5maW5pc2hBcmNoLnNldFBvc2l0aW9uKGZpbmlzaFNjcmVlblgsIGZ5ICsgMTYpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBSZW5kZXJzIHRoZSBoaWxseSByb2FkIHNpbGhvdWV0dGUgZmlsbGVkIHdpdGggdGhlIGFjdHVhbCBzZWFtbGVzcyByYXN0ZXIgdGVycmFpbiB0ZXh0dXJlXG4gICAqICh0ZXhfaWNlLCB0ZXhfbXVkLCB0ZXhfZ3JhdmVsLCB0ZXhfcnViYmVyKSArIGRpc3RpbmN0IHN1cmZhY2UgY3J1c3QgJiBkaXN0YW5jZSBzaWducG9zdHMuXG4gICAqL1xuICBwcml2YXRlIHJlbmRlclRlcnJhaW5TbGljZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLnRlcnJhaW5DYW52YXNUZXguY29udGV4dDtcbiAgICBjb25zdCBjdyA9IHRoaXMudGVycmFpbkNhbnZhc1RleC53aWR0aDtcbiAgICBjb25zdCBjaCA9IHRoaXMudGVycmFpbkNhbnZhc1RleC5oZWlnaHQ7XG4gICAgY3R4LmNsZWFyUmVjdCgwLCAwLCBjdywgY2gpO1xuXG4gICAgY29uc3Qgc2ltID0gdGhpcy5waHlzaWNzU2ltO1xuICAgIGNvbnN0IHN0ZXBQeCA9IDEyO1xuICAgIGNvbnN0IGFjdGl2ZVRlcnJhaW4gPSBzaW0uY3VycmVudFRlcnJhaW47XG4gICAgY29uc3QgdENmZyA9IFRFUlJBSU5TW2FjdGl2ZVRlcnJhaW5dO1xuXG4gICAgLy8gRHJhdyB0ZXh0dXJlZCBncm91bmQgZmlsbCBwb2x5Z29uXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbygwLCBjaCk7XG4gICAgZm9yIChsZXQgc3ggPSAwOyBzeCA8PSBjdyArIHN0ZXBQeDsgc3ggKz0gc3RlcFB4KSB7XG4gICAgICBjb25zdCBtZXRlcnMgPSAodGhpcy5jYW1lcmFXb3JsZFggKyBzeCkgLyBQSVhFTFNfUEVSX01FVEVSO1xuICAgICAgY29uc3QgZ3kgPSB0aGlzLmJhc2VHcm91bmRZICsgc2ltLmdldFRlcnJhaW5IZWlnaHRQeChtZXRlcnMpO1xuICAgICAgY3R4LmxpbmVUbyhzeCwgZ3kpO1xuICAgIH1cbiAgICBjdHgubGluZVRvKGN3ICsgc3RlcFB4LCBjaCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuXG4gICAgY29uc3QgcGF0ID0gdGhpcy50ZXJyYWluUGF0dGVybnNbYWN0aXZlVGVycmFpbl07XG4gICAgaWYgKHBhdCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IHBhdFNjYWxlID0gMC4zNDtcbiAgICAgIGNvbnN0IG9mZnNldFggPSAtKCh0aGlzLmNhbWVyYVdvcmxkWCAlICgxMDI0ICogcGF0U2NhbGUpKSArIDEwMjQgKiBwYXRTY2FsZSkgJSAoMTAyNCAqIHBhdFNjYWxlKTtcbiAgICAgIGN0eC50cmFuc2xhdGUob2Zmc2V0WCwgdGhpcy5iYXNlR3JvdW5kWSAtIDEyMCk7XG4gICAgICBjdHguc2NhbGUocGF0U2NhbGUsIHBhdFNjYWxlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBwYXQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRDZmcuY3J1c3RDb2xvcjtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgY2FydG9vbiB0b3Agc3VyZmFjZSBjcnVzdCByaWJib25cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgc3ggPSAwOyBzeCA8PSBjdyArIHN0ZXBQeDsgc3ggKz0gc3RlcFB4KSB7XG4gICAgICBjb25zdCBtZXRlcnMgPSAodGhpcy5jYW1lcmFXb3JsZFggKyBzeCkgLyBQSVhFTFNfUEVSX01FVEVSO1xuICAgICAgY29uc3QgZ3kgPSB0aGlzLmJhc2VHcm91bmRZICsgc2ltLmdldFRlcnJhaW5IZWlnaHRQeChtZXRlcnMpO1xuICAgICAgaWYgKHN4ID09PSAwKSBjdHgubW92ZVRvKHN4LCBneSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oc3gsIGd5KTtcbiAgICB9XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRDZmcuY3J1c3RDb2xvcjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHRDZmcuY3J1c3RCb3JkZXJDb2xvcjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBFbmR1cmFuY2UgbW9kZSB0ZXJyYWluLWNoYW5nZSBzaWducG9zdCBsaW5lc1xuICAgIGlmICh0aGlzLmxlZ0lkID09PSAnZW5kdXJhbmNlJykge1xuICAgICAgZm9yIChsZXQgc2VnID0gMTsgc2VnIDw9IDM7IHNlZysrKSB7XG4gICAgICAgIGNvbnN0IHNlZ00gPSBzZWcgKiBFTkRVUkFOQ0VfQ09ORklHLnNlZ21lbnRNZXRlcnM7XG4gICAgICAgIGNvbnN0IHN4ID0gc2VnTSAqIFBJWEVMU19QRVJfTUVURVIgLSB0aGlzLmNhbWVyYVdvcmxkWDtcbiAgICAgICAgaWYgKHN4ID49IC00MCAmJiBzeCA8PSBjdyArIDQwKSB7XG4gICAgICAgICAgY29uc3QgZ3kgPSB0aGlzLmJhc2VHcm91bmRZICsgc2ltLmdldFRlcnJhaW5IZWlnaHRQeChzZWdNKTtcbiAgICAgICAgICBjb25zdCBuZXh0VCA9IGdldFRlcnJhaW5BdERpc3RhbmNlKCdlbmR1cmFuY2UnLCBzZWdNICsgMSk7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMGYxNzJhJztcbiAgICAgICAgICBjdHguZmlsbFJlY3Qoc3ggLSAzLCBneSAtIDY0LCA2LCA2Nik7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9IFRFUlJBSU5TW25leHRUXS5iYWRnZUhleDtcbiAgICAgICAgICBjdHguZmlsbFJlY3Qoc3ggLSA0NCwgZ3kgLSA4NCwgODgsIDI0KTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgICAgY3R4LnN0cm9rZVJlY3Qoc3ggLSA0NCwgZ3kgLSA4NCwgODgsIDI0KTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTJweCBWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZic7XG4gICAgICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICAgIGN0eC5maWxsVGV4dChURVJSQUlOU1tuZXh0VF0uc2hvcnROYW1lLnRvVXBwZXJDYXNlKCksIHN4LCBneSAtIDY4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpc3RhbmNlIG1hcmtlcnMgZXZlcnkgMjAwbVxuICAgIGNvbnN0IGZpcnN0TSA9IE1hdGgubWF4KDIwMCwgTWF0aC5mbG9vcigodGhpcy5jYW1lcmFXb3JsZFggLyBQSVhFTFNfUEVSX01FVEVSKSAvIDIwMCkgKiAyMDApO1xuICAgIGZvciAobGV0IG0gPSBmaXJzdE07IG0gPCBzaW0ubGVuZ3RoTWV0ZXJzIC0gNjA7IG0gKz0gMjAwKSB7XG4gICAgICBjb25zdCBzeCA9IG0gKiBQSVhFTFNfUEVSX01FVEVSIC0gdGhpcy5jYW1lcmFXb3JsZFg7XG4gICAgICBpZiAoc3ggPCAtNDAgfHwgc3ggPiBjdyArIDQwKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGd5ID0gdGhpcy5iYXNlR3JvdW5kWSArIHNpbS5nZXRUZXJyYWluSGVpZ2h0UHgobSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgY3R4LmZpbGxSZWN0KHN4IC0gMiwgZ3kgLSAzNCwgNCwgMzQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5maWxsUmVjdChzeCAtIDIyLCBneSAtIDQ4LCA0NCwgMTgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMwZjE3MmEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlUmVjdChzeCAtIDIyLCBneSAtIDQ4LCA0NCwgMTgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMGYxNzJhJztcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMTFweCBWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHguZmlsbFRleHQoYCR7bX1tYCwgc3gsIGd5IC0gMzUpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgdGhpcy50ZXJyYWluQ2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSFVEKCk6IHZvaWQge1xuICAgIGNvbnN0IHNpbSA9IHRoaXMucGh5c2ljc1NpbTtcbiAgICBjb25zdCB0Q2ZnID0gVEVSUkFJTlNbc2ltLmN1cnJlbnRUZXJyYWluXTtcblxuICAgIC8vIFRlcnJhaW4gYmFkZ2VcbiAgICB0aGlzLnRlcnJhaW5CYWRnZUJnLnNldEZpbGxTdHlsZShQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKHRDZmcuYmFkZ2VIZXgpLmNvbG9yKTtcbiAgICB0aGlzLnRlcnJhaW5CYWRnZVRleHQuc2V0VGV4dCh0Q2ZnLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpKTtcblxuICAgIC8vIExpdmUgR3JpcCAobXUpIG1ldGVyXG4gICAgY29uc3QgbXUgPSBzaW0uZWZmZWN0aXZlTXU7XG4gICAgdGhpcy5tdVRleHQuc2V0VGV4dChgXHUwM0JDID0gJHttdS50b0ZpeGVkKDIpfWApO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLndpZHRoIDwgNzgwIHx8IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDUwO1xuICAgIGNvbnN0IGxlZnRXID0gY29tcGFjdCA/IDE4NiA6IDIzMDtcbiAgICBjb25zdCBtYXhCYXJXID0gbGVmdFcgLSA1NjtcbiAgICB0aGlzLm11QmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDYsIE1hdGgubWluKDEsIG11IC8gMS4wNSkgKiBtYXhCYXJXKTtcbiAgICBjb25zdCBtdUNvbG9yID0gc2ltLm9uT2lsVGltZXIgPiAwID8gMHhlODc5ZjkgOiBtdSA+PSAwLjY1ID8gMHgyMmM1NWUgOiBtdSA+PSAwLjM2ID8gMHhmNTllMGIgOiAweGVmNDQ0NDtcbiAgICB0aGlzLm11QmFyRmlsbC5zZXRGaWxsU3R5bGUobXVDb2xvcik7XG5cbiAgICBpZiAoc2ltLm9uT2lsVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNsaXBBbGVydFRleHQuc2V0VGV4dCgnXHUyNkEwIE9JTCBTTElDSyEgRkVBVEhFUiBHQVMhJykuc2V0Q29sb3IoJyNmMGFiZmMnKTtcbiAgICB9IGVsc2UgaWYgKCFzaW0uZ3JvdW5kZWQpIHtcbiAgICAgIHRoaXMuc2xpcEFsZXJ0VGV4dC5zZXRUZXh0KCdBSVJCT1JORSBcdTIwMTQgMCBHUklQIScpLnNldENvbG9yKCcjZmRlMDQ3Jyk7XG4gICAgfSBlbHNlIGlmIChzaW0ud2hlZWxTbGlwID4gMC4zMikge1xuICAgICAgdGhpcy5zbGlwQWxlcnRUZXh0LnNldFRleHQoJ1dIRUVMIFNMSVAhJykuc2V0Q29sb3IoJyNmODcxNzEnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zbGlwQWxlcnRUZXh0LnNldFRleHQoJycpO1xuICAgIH1cblxuICAgIC8vIFRpbWVyICYgUHJvZ3Jlc3NcbiAgICBjb25zdCBtaW5zID0gTWF0aC5mbG9vcihzaW0uZWxhcHNlZFRpbWUgLyA2MCk7XG4gICAgY29uc3Qgc2VjcyA9IHNpbS5lbGFwc2VkVGltZSAlIDYwO1xuICAgIGNvbnN0IHNlY1N0ciA9IHNlY3MgPCAxMCA/IGAwJHtzZWNzLnRvRml4ZWQoMSl9YCA6IHNlY3MudG9GaXhlZCgxKTtcbiAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGAke21pbnMgPiAwID8gYCR7bWluc306YCA6ICcnfSR7c2VjU3RyfXNgKTtcbiAgICB0aGlzLnByb2dyZXNzTWFya2VyLnggPSB0aGlzLnByb2dyZXNzVHJhY2tYICsgc2ltLmdldFByb2dyZXNzKCkgKiB0aGlzLnByb2dyZXNzVHJhY2tXO1xuXG4gICAgLy8gU3BlZWQgJiBCb29zdFxuICAgIHRoaXMuc3BlZWRUZXh0LnNldFRleHQoYCR7c2ltLmdldFNwZWVkS21oKCl9IGttL2hgKTtcbiAgICBjb25zdCByaWdodFcgPSBjb21wYWN0ID8gMTgyIDogMjI0O1xuICAgIGNvbnN0IGJvb3N0TWF4VyA9IHJpZ2h0VyAtIDY0O1xuICAgIHRoaXMuYm9vc3RCYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgc2ltLmJvb3N0Q2hhcmdlICogYm9vc3RNYXhXKTtcbiAgICB0aGlzLmJvb3N0QmFyRmlsbC5zZXRGaWxsU3R5bGUoc2ltLmJvb3N0QWN0aXZlID8gMHgyMmM1NWUgOiAweGY1OWUwYik7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJhY2VGaW5pc2hlZCgpOiB2b2lkIHtcbiAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2ZpbmlzaCcsIDAuNjgpO1xuICAgIGNvbnN0IHNpbSA9IHRoaXMucGh5c2ljc1NpbTtcbiAgICBjb25zdCBbdDEsIHQyLCB0M10gPSBnZXRMZWdTdGFyVGltZXModGhpcy5sZWdJZCk7XG4gICAgY29uc3Qgc3RhcnMgPSBzaW0uZWxhcHNlZFRpbWUgPD0gdDMgPyAzIDogc2ltLmVsYXBzZWRUaW1lIDw9IHQyID8gMiA6IHNpbS5lbGFwc2VkVGltZSA8PSB0MSA/IDEgOiAxO1xuICAgIGNvbnN0IGJhc2VDb2lucyA9IHRoaXMubGVnSWQgPT09ICdlbmR1cmFuY2UnID8gNTUgOiAyNTtcbiAgICBjb25zdCBjb2luc0Vhcm5lZCA9IGJhc2VDb2lucyArIHN0YXJzICogKHRoaXMubGVnSWQgPT09ICdlbmR1cmFuY2UnID8gMjUgOiAxNSk7XG5cbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHByZXZCZXN0ID0gc2F2ZS5iZXN0VGltZUJ5TGVnW3RoaXMubGVnSWRdO1xuICAgIGNvbnN0IGlzTmV3QmVzdCA9ICFwcmV2QmVzdCB8fCBzaW0uZWxhcHNlZFRpbWUgPCBwcmV2QmVzdDtcbiAgICBpZiAoaXNOZXdCZXN0KSB7XG4gICAgICBzYXZlLmJlc3RUaW1lQnlMZWdbdGhpcy5sZWdJZF0gPSBNYXRoLnJvdW5kKHNpbS5lbGFwc2VkVGltZSAqIDEwMCkgLyAxMDA7XG4gICAgfVxuICAgIGlmIChzdGFycyA+IChzYXZlLnN0YXJzQnlMZWdbdGhpcy5sZWdJZF0gPz8gMCkpIHtcbiAgICAgIHNhdmUuc3RhcnNCeUxlZ1t0aGlzLmxlZ0lkXSA9IHN0YXJzO1xuICAgIH1cbiAgICBzYXZlLmNvaW5zICs9IGNvaW5zRWFybmVkO1xuICAgIHBlcnNpc3RTYXZlKCk7XG5cbiAgICBjb25zdCBzdW1tYXJ5OiBSdW5TdW1tYXJ5ID0ge1xuICAgICAgbGVnSWQ6IHRoaXMubGVnSWQsXG4gICAgICB0aXJlSWQ6IHRoaXMudGlyZUlkLFxuICAgICAgd2VpZ2h0SWQ6IHRoaXMud2VpZ2h0SWQsXG4gICAgICB0aW1lU2Vjb25kczogc2ltLmVsYXBzZWRUaW1lLFxuICAgICAgc3RhcnMsXG4gICAgICBjb2luc0Vhcm5lZCxcbiAgICAgIGlzTmV3QmVzdCxcbiAgICAgIGF2Z011OiBzaW0uZ2V0QXZnTXUoKSxcbiAgICAgIG1heFNwZWVkS21oOiBNYXRoLnJvdW5kKHNpbS5tYXhTcGVlZCAqIDMuNiksXG4gICAgICBvaWxIaXRzOiBzaW0ub2lsSGl0cyxcbiAgICAgIGFpclRpbWVTZWNvbmRzOiBzaW0uYWlyVGltZSxcbiAgICB9O1xuXG4gICAgdGhpcy5zaG93RmluaXNoT3ZlcmxheShzdW1tYXJ5KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZpbmlzaE92ZXJsYXkoc3VtbWFyeTogUnVuU3VtbWFyeSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDc0MCB8fCBoIDwgNDQwO1xuXG4gICAgY29uc3Qgb3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBkaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBmMTcyYSwgMC43Mik7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMjgsIGNvbXBhY3QgPyA0ODAgOiA1ODApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBjb21wYWN0ID8gMzEwIDogMzgwKTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgY2FyZFcsIGNhcmRILCAweDE2MjYzYikuc2V0U3Ryb2tlU3R5bGUoNCwgMHhmZGUwNDcpO1xuXG4gICAgY29uc3QgbWVjaEggPSBNYXRoLm1pbihjYXJkSCAqIDAuNjIsIGNvbXBhY3QgPyAxNTAgOiAyMTApO1xuICAgIGNvbnN0IG1lY2ggPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHcgLyAyIC0gY2FyZFcgKiAwLjM0LCBoIC8gMiArIGNhcmRIICogMC4zMiwgJ21lY2hhbmljJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKG1lY2hIIC8gNTEyKTtcblxuICAgIGNvbnN0IHRleHRDb2xYID0gdyAvIDIgKyBjYXJkVyAqIDAuMDg7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGV4dENvbFgsIGggLyAyIC0gY2FyZEggKiAwLjM2LCBgJHtnZXRMZWdOYW1lKHN1bW1hcnkubGVnSWQpLnRvVXBwZXJDYXNlKCl9IENMRUFSIWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIycHgnIDogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoc3VtbWFyeS5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN1bW1hcnkuc3RhcnMpO1xuICAgIGNvbnN0IHN0YXJzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRleHRDb2xYLCBoIC8gMiAtIGNhcmRIICogMC4yMCwgc3RhclN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjhweCcgOiAnMzZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZhY2MxNScsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHNMaW5lcyA9IFtcbiAgICAgIGBUaW1lOiAke3N1bW1hcnkudGltZVNlY29uZHMudG9GaXhlZCgxKX1zICR7c3VtbWFyeS5pc05ld0Jlc3QgPyAnKE5FVyBCRVNUISknIDogJyd9YCxcbiAgICAgIGBBdmcgR3JpcCAoXHUwM0JDKTogJHtzdW1tYXJ5LmF2Z011LnRvRml4ZWQoMil9ICBcdTIwMjIgIFRvcDogJHtzdW1tYXJ5Lm1heFNwZWVkS21ofSBrbS9oYCxcbiAgICAgIGBPaWwgUGF0Y2hlcyBIaXQ6ICR7c3VtbWFyeS5vaWxIaXRzfSAgXHUyMDIyICBFYXJuZWQ6ICske3N1bW1hcnkuY29pbnNFYXJuZWR9IENSYCxcbiAgICBdO1xuICAgIGNvbnN0IHN0YXRzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRleHRDb2xYLCBoIC8gMiArIGNhcmRIICogMC4wMiwgc3RhdHNMaW5lcy5qb2luKCdcXG4nKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjFmNWY5JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBCdXR0b25zOiBHQVJBR0UgLyBORVhUIExFRyBhbmQgUkVUUllcbiAgICBjb25zdCBidG5ZID0gaCAvIDIgKyBjYXJkSCAqIDAuMzI7XG4gICAgY29uc3QgYnRuVyA9IGNvbXBhY3QgPyAxMzYgOiAxNjI7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0MiA6IDQ4O1xuXG4gICAgY29uc3QgbmV4dElkeCA9IExFR19PUkRFUi5pbmRleE9mKHRoaXMubGVnSWQpICsgMTtcbiAgICBjb25zdCBoYXNOZXh0ID0gbmV4dElkeCA8IExFR19PUkRFUi5sZW5ndGg7XG4gICAgY29uc3QgbmV4dExhYmVsID0gaGFzTmV4dCA/ICdORVhUIExFRyBcdTI1QjYnIDogJ0dBUkFHRSc7XG5cbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodGV4dENvbFggKyBidG5XICogMC41NCwgYnRuWSwgYnRuVywgYnRuSCwgMHgyMmM1NWUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgxNTgwM2QpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IG5leHRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodGV4dENvbFggKyBidG5XICogMC41NCwgYnRuWSwgbmV4dExhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbmV4dEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoaGFzTmV4dCkge1xuICAgICAgICBnZXRTYXZlKCkuc2VsZWN0ZWRMZWcgPSBMRUdfT1JERVJbbmV4dElkeF07XG4gICAgICAgIHBlcnNpc3RTYXZlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmdvVG9HYXJhZ2UoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHJldHJ5QnRuID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodGV4dENvbFggLSBidG5XICogMC41NCwgYnRuWSwgYnRuVywgYnRuSCwgMHgzYjgyZjYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHgxZDRlZDgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnN0IHJldHJ5VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRleHRDb2xYIC0gYnRuVyAqIDAuNTQsIGJ0blksICdSRVRSWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByZXRyeUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnJlc3RhcnRSYWNlKCkpO1xuXG4gICAgb3ZlcmxheS5hZGQoW2RpbSwgY2FyZCwgbWVjaCwgdGl0bGUsIHN0YXJzVHh0LCBzdGF0c1R4dCwgbmV4dEJ0biwgbmV4dFR4dCwgcmV0cnlCdG4sIHJldHJ5VHh0XSk7XG4gICAgb3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5maW5pc2hPdmVybGF5ID0gb3ZlcmxheTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFJhY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHJhbnNpdGlvbmluZykgcmV0dXJuO1xuICAgIHRoaXMudHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNSk7XG4gICAgdGhpcy5zY2VuZS5yZXN0YXJ0KHtcbiAgICAgIGxlZ0lkOiB0aGlzLmxlZ0lkLFxuICAgICAgdGlyZUlkOiB0aGlzLnRpcmVJZCxcbiAgICAgIHdlaWdodElkOiB0aGlzLndlaWdodElkLFxuICAgICAgc2hvY2tMZXZlbDogdGhpcy5zaG9ja0xldmVsLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnb1RvR2FyYWdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICB0aGlzLnRyYW5zaXRpb25pbmcgPSB0cnVlO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snLCAwLjUpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhcmFnZVNjZW5lJyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzaW0gPSB0aGlzLnBoeXNpY3NTaW07XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogc2ltLmZpbmlzaGVkID8gJ2dhbWVvdmVyJyA6ICdwbGF5aW5nJyxcbiAgICAgIHNjb3JlOiBNYXRoLnJvdW5kKHNpbS54TWV0ZXJzKSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgbGVnOiB0aGlzLmxlZ0lkLFxuICAgICAgdGVycmFpbjogc2ltLmN1cnJlbnRUZXJyYWluLFxuICAgICAgc3BlZWRLbWg6IHNpbS5nZXRTcGVlZEttaCgpLFxuICAgICAgbXU6IE1hdGgucm91bmQoc2ltLmVmZmVjdGl2ZU11ICogMTAwKSAvIDEwMCxcbiAgICAgIHByb2dyZXNzOiBNYXRoLnJvdW5kKHNpbS5nZXRQcm9ncmVzcygpICogMTAwMCkgLyAxMDAwLFxuICAgICAgdGltZTogTWF0aC5yb3VuZChzaW0uZWxhcHNlZFRpbWUgKiAxMDApIC8gMTAwLFxuICAgICAgY29pbnM6IHNhdmUuY29pbnMsXG4gICAgICBzaG9ja0xldmVsOiBzYXZlLnNob2NrTGV2ZWwsXG4gICAgICB0aXJlOiB0aGlzLnRpcmVJZCxcbiAgICAgIHdlaWdodDogdGhpcy53ZWlnaHRJZCxcbiAgICAgIG9uT2lsOiBzaW0ub25PaWxUaW1lciA+IDAsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZChzaW0ueE1ldGVycyAqIDEwKSAvIDEwLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHNpbS55T2Zmc2V0UHggKiAxMCkgLyAxMCxcbiAgICAgICAgdng6IE1hdGgucm91bmQoc2ltLnNwZWVkICogMTApIC8gMTAsXG4gICAgICAgIHZ5OiBNYXRoLnJvdW5kKHNpbS52eVB4ICogMTApIC8gMTAsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIEVORFVSQU5DRV9DT05GSUcsXG4gIFRFUlJBSU5TLFxuICBUSVJFUyxcbiAgV0VJR0hUUyxcbiAgY29tcHV0ZUVmZmVjdGl2ZU11LFxuICBjb21wdXRlUm9sbGluZ1Jlc2lzdGFuY2UsXG4gIGdldExlZ0xlbmd0aCxcbiAgZ2V0U2hvY2tUaWVyLFxuICBnZXRUZXJyYWluQXREaXN0YW5jZSxcbn0gZnJvbSAnLi4vZGF0YS9yYWxseURhdGEnO1xuaW1wb3J0IHsgTGVnSWQsIE9pbFBhdGNoLCBUZXJyYWluSWQsIFRpcmVJZCwgV2VpZ2h0SWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm92ZXJJbnB1dCB7XG4gIHRocm90dGxlOiBib29sZWFuO1xuICBicmFrZTogYm9vbGVhbjtcbiAgYm9vc3Q6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGh5c2ljc0V2ZW50cyB7XG4gIGhpdE9pbDogYm9vbGVhbjtcbiAgbGFuZGVkSGFyZDogYm9vbGVhbjtcbiAgdGVycmFpbkNoYW5nZWQ6IFRlcnJhaW5JZCB8IG51bGw7XG4gIGZpbmlzaGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY29uc3QgUElYRUxTX1BFUl9NRVRFUiA9IDE4O1xuXG4vKipcbiAqIERldGVybWluaXN0aWMgc2lkZS1zY3JvbGxpbmcgdmVoaWNsZSBwaHlzaWNzIHNpbXVsYXRpb24gZm9jdXNlZCBvblxuICogRnJpY3Rpb24gQ29lZmZpY2llbnQgKG11KSwgUm9sbGluZyBSZXNpc3RhbmNlLCBXZWlnaHQgTm9ybWFsIEZvcmNlLFxuICogT2lsIFBhdGNoIGdyaXAgb3ZlcnJpZGUsIGFuZCBTaG9jayBBYnNvcmJlciBidW1wIGRhbXBpbmcuXG4gKi9cbmV4cG9ydCBjbGFzcyBSb3ZlclBoeXNpY3Mge1xuICBwdWJsaWMgcmVhZG9ubHkgbGVnSWQ6IExlZ0lkO1xuICBwdWJsaWMgcmVhZG9ubHkgdGlyZUlkOiBUaXJlSWQ7XG4gIHB1YmxpYyByZWFkb25seSB3ZWlnaHRJZDogV2VpZ2h0SWQ7XG4gIHB1YmxpYyByZWFkb25seSBzaG9ja0xldmVsOiBudW1iZXI7XG4gIHB1YmxpYyByZWFkb25seSBsZW5ndGhNZXRlcnM6IG51bWJlcjtcblxuICAvLyBQb3NpdGlvbiAmIG1vdGlvbiBpbiBtZXRlcnMgYW5kIG0vc1xuICBwdWJsaWMgeE1ldGVycyA9IDA7XG4gIHB1YmxpYyBzcGVlZCA9IDA7IC8vIG0vcyAoMSBtL3MgPSAzLjYga20vaClcbiAgcHVibGljIHdoZWVsU3BlZWQgPSAwOyAvLyBtL3MgZXF1aXZhbGVudCB0YW5nZW50aWFsIHdoZWVsIHNwZWVkXG4gIHB1YmxpYyB3aGVlbEFuZ2xlID0gMDsgLy8gcmFkaWFuc1xuXG4gIC8vIFZlcnRpY2FsIHN1c3BlbnNpb24gJiBhaXJib3JuZSBzdGF0ZSAocGl4ZWxzIHJlbGF0aXZlIHRvIHRlcnJhaW4gaGVpZ2h0KVxuICBwdWJsaWMgeU9mZnNldFB4ID0gMDsgLy8gPD0gMCBtZWFucyBhaXJib3JuZSBhYm92ZSBncm91bmRcbiAgcHVibGljIHZ5UHggPSAwO1xuICBwdWJsaWMgcGl0Y2hSYWQgPSAwO1xuICBwdWJsaWMgcGl0Y2hWZWwgPSAwO1xuICBwdWJsaWMgc3VzcGVuc2lvbkNvbXByZXNzaW9uID0gMDsgLy8gLTEuLisxXG4gIHB1YmxpYyBncm91bmRlZCA9IHRydWU7XG5cbiAgLy8gTGl2ZSBmcmljdGlvbiAmIHRlbGVtZXRyeVxuICBwdWJsaWMgY3VycmVudFRlcnJhaW46IFRlcnJhaW5JZDtcbiAgcHVibGljIGVmZmVjdGl2ZU11ID0gMC41O1xuICBwdWJsaWMgd2hlZWxTbGlwID0gMDsgLy8gMC4uMVxuICBwdWJsaWMgb25PaWxUaW1lciA9IDA7XG4gIHB1YmxpYyBvaWxXb2JibGVQaGFzZSA9IDA7XG4gIHB1YmxpYyBib29zdENoYXJnZSA9IDAuNTsgLy8gMC4uMVxuICBwdWJsaWMgYm9vc3RBY3RpdmUgPSBmYWxzZTtcblxuICAvLyBSdW4gc3RhdHNcbiAgcHVibGljIGVsYXBzZWRUaW1lID0gMDtcbiAgcHVibGljIGZpbmlzaGVkID0gZmFsc2U7XG4gIHB1YmxpYyBtYXhTcGVlZCA9IDA7XG4gIHB1YmxpYyBtdVNhbXBsZXMgPSAwO1xuICBwdWJsaWMgbXVTdW0gPSAwO1xuICBwdWJsaWMgb2lsSGl0cyA9IDA7XG4gIHB1YmxpYyBhaXJUaW1lID0gMDtcblxuICBwdWJsaWMgb2lsUGF0Y2hlczogT2lsUGF0Y2hbXSA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKGxlZ0lkOiBMZWdJZCwgdGlyZUlkOiBUaXJlSWQsIHdlaWdodElkOiBXZWlnaHRJZCwgc2hvY2tMZXZlbDogbnVtYmVyKSB7XG4gICAgdGhpcy5sZWdJZCA9IGxlZ0lkO1xuICAgIHRoaXMudGlyZUlkID0gdGlyZUlkO1xuICAgIHRoaXMud2VpZ2h0SWQgPSB3ZWlnaHRJZDtcbiAgICB0aGlzLnNob2NrTGV2ZWwgPSBzaG9ja0xldmVsO1xuICAgIHRoaXMubGVuZ3RoTWV0ZXJzID0gZ2V0TGVnTGVuZ3RoKGxlZ0lkKTtcbiAgICB0aGlzLmN1cnJlbnRUZXJyYWluID0gZ2V0VGVycmFpbkF0RGlzdGFuY2UobGVnSWQsIDApO1xuICAgIHRoaXMuZWZmZWN0aXZlTXUgPSBjb21wdXRlRWZmZWN0aXZlTXUodGhpcy5jdXJyZW50VGVycmFpbiwgdGlyZUlkLCB3ZWlnaHRJZCwgZmFsc2UpO1xuICAgIHRoaXMub2lsUGF0Y2hlcyA9IHRoaXMuZ2VuZXJhdGVPaWxQYXRjaGVzKCk7XG4gIH1cblxuICBwcml2YXRlIGdlbmVyYXRlT2lsUGF0Y2hlcygpOiBPaWxQYXRjaFtdIHtcbiAgICBjb25zdCBwYXRjaGVzOiBPaWxQYXRjaFtdID0gW107XG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBvaWwgcGF0Y2hlcyBwbGFjZWQgYWNyb3NzIHRoZSB0cmFjayAoYXZvaWRpbmcgc3RhcnQvZmluaXNoKVxuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5sZWdJZCA9PT0gJ2VuZHVyYW5jZScgPyA5IDogNDtcbiAgICBjb25zdCB1c2FibGVTdGFydCA9IDEzNTtcbiAgICBjb25zdCB1c2FibGVFbmQgPSB0aGlzLmxlbmd0aE1ldGVycyAtIDEyMDtcbiAgICBjb25zdCBzdGVwID0gKHVzYWJsZUVuZCAtIHVzYWJsZVN0YXJ0KSAvIGNvdW50O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgaml0dGVyID0gTWF0aC5zaW4oKGkgKyAxKSAqIDMuNyArIHRoaXMubGVnSWQubGVuZ3RoICogMS45KSAqIChzdGVwICogMC4yMik7XG4gICAgICBjb25zdCB4ID0gTWF0aC5yb3VuZCh1c2FibGVTdGFydCArIHN0ZXAgKiAoaSArIDAuNDUpICsgaml0dGVyKTtcbiAgICAgIHBhdGNoZXMucHVzaCh7XG4gICAgICAgIHhNZXRlcnM6IHgsXG4gICAgICAgIHdpZHRoTWV0ZXJzOiAxNixcbiAgICAgICAgdHJpZ2dlcmVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gcGF0Y2hlcztcbiAgfVxuXG4gIC8qKlxuICAgKiBSZXR1cm5zIHZlcnRpY2FsIHRlcnJhaW4gaGVpZ2h0IG9mZnNldCBpbiBwaXhlbHMgKHBvc2l0aXZlID0gbG93ZXIgb24gc2NyZWVuLCBuZWdhdGl2ZSA9IGhpZ2hlciBoaWxsKS5cbiAgICovXG4gIHB1YmxpYyBnZXRUZXJyYWluSGVpZ2h0UHgobWV0ZXJzOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmIChtZXRlcnMgPD0gMjUpIHJldHVybiAwOyAvLyBmbGF0IHN0YXJ0aW5nIHBhZFxuICAgIGlmIChtZXRlcnMgPj0gdGhpcy5sZW5ndGhNZXRlcnMgLSAzMCkgcmV0dXJuIDA7IC8vIGZsYXQgZmluaXNoIHBhZFxuXG4gICAgY29uc3QgZmFkZUluID0gTWF0aC5taW4oMSwgKG1ldGVycyAtIDI1KSAvIDQwKTtcbiAgICBjb25zdCBmYWRlT3V0ID0gTWF0aC5taW4oMSwgKHRoaXMubGVuZ3RoTWV0ZXJzIC0gMzAgLSBtZXRlcnMpIC8gNDUpO1xuICAgIGNvbnN0IGVudiA9IGZhZGVJbiAqIGZhZGVPdXQ7XG5cbiAgICBjb25zdCB0SWQgPSBnZXRUZXJyYWluQXREaXN0YW5jZSh0aGlzLmxlZ0lkLCBtZXRlcnMpO1xuICAgIGNvbnN0IGNmZyA9IFRFUlJBSU5TW3RJZF07XG5cbiAgICAvLyBTbW9vdGggcm9sbGluZyBoaWxscyArIHRlcnJhaW4tc3BlY2lmaWMgcm91Z2huZXNzIGJ1bXBzXG4gICAgY29uc3QgaGlsbDEgPSBNYXRoLnNpbihtZXRlcnMgKiAwLjAzMikgKiBjZmcuaGlsbEFtcDtcbiAgICBjb25zdCBoaWxsMiA9IE1hdGguc2luKG1ldGVycyAqIDAuMDc4ICsgMS40KSAqIChjZmcuaGlsbEFtcCAqIDAuNDIpO1xuICAgIGNvbnN0IGJ1bXBzID1cbiAgICAgIE1hdGguc2luKG1ldGVycyAqIDAuMzYpICogKDcuNSAqIGNmZy5yb3VnaG5lc3MpICtcbiAgICAgIE1hdGguc2luKG1ldGVycyAqIDAuNjcgKyAwLjkpICogKDQuMiAqIGNmZy5yb3VnaG5lc3MpO1xuXG4gICAgcmV0dXJuIC0oaGlsbDEgKyBoaWxsMiArIGJ1bXBzKSAqIGVudjtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZXR1cm5zIHRlcnJhaW4gc2xvcGUgZHkvZHggKGluIHBpeGVscyBwZXIgcGl4ZWwsIG5lZ2F0aXZlID0gdXBoaWxsIGdvaW5nIHJpZ2h0KS5cbiAgICovXG4gIHB1YmxpYyBnZXRUZXJyYWluU2xvcGUobWV0ZXJzOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGRtID0gMC44O1xuICAgIGNvbnN0IGgxID0gdGhpcy5nZXRUZXJyYWluSGVpZ2h0UHgobWV0ZXJzIC0gZG0pO1xuICAgIGNvbnN0IGgyID0gdGhpcy5nZXRUZXJyYWluSGVpZ2h0UHgobWV0ZXJzICsgZG0pO1xuICAgIHJldHVybiAoaDIgLSBoMSkgLyAoMiAqIGRtICogUElYRUxTX1BFUl9NRVRFUik7XG4gIH1cblxuICAvKipcbiAgICogUmV0dXJucyBsb2NhbCB0ZXJyYWluIGJ1bXAgY3VydmF0dXJlIChzZWNvbmQgZGVyaXZhdGl2ZSkgdG8gdHJpZ2dlciBzdXNwZW5zaW9uIGltcHVsc2VzLlxuICAgKi9cbiAgcHJpdmF0ZSBnZXRUZXJyYWluQ3VydmF0dXJlKG1ldGVyczogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBkbSA9IDEuMjtcbiAgICBjb25zdCBoMCA9IHRoaXMuZ2V0VGVycmFpbkhlaWdodFB4KG1ldGVycyAtIGRtKTtcbiAgICBjb25zdCBoMSA9IHRoaXMuZ2V0VGVycmFpbkhlaWdodFB4KG1ldGVycyk7XG4gICAgY29uc3QgaDIgPSB0aGlzLmdldFRlcnJhaW5IZWlnaHRQeChtZXRlcnMgKyBkbSk7XG4gICAgcmV0dXJuIChoMiAtIDIgKiBoMSArIGgwKSAvIChkbSAqIGRtKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIsIGlucHV0OiBSb3ZlcklucHV0KTogUGh5c2ljc0V2ZW50cyB7XG4gICAgY29uc3QgZXZlbnRzOiBQaHlzaWNzRXZlbnRzID0ge1xuICAgICAgaGl0T2lsOiBmYWxzZSxcbiAgICAgIGxhbmRlZEhhcmQ6IGZhbHNlLFxuICAgICAgdGVycmFpbkNoYW5nZWQ6IG51bGwsXG4gICAgICBmaW5pc2hlZDogZmFsc2UsXG4gICAgfTtcblxuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMDUsIE1hdGgubWF4KDAuMDAxLCBkdCkpO1xuICAgIGlmICghdGhpcy5maW5pc2hlZCkge1xuICAgICAgdGhpcy5lbGFwc2VkVGltZSArPSBjbGFtcGVkRHQ7XG4gICAgfVxuXG4gICAgY29uc3QgcHJldlRlcnJhaW4gPSB0aGlzLmN1cnJlbnRUZXJyYWluO1xuICAgIHRoaXMuY3VycmVudFRlcnJhaW4gPSBnZXRUZXJyYWluQXREaXN0YW5jZSh0aGlzLmxlZ0lkLCB0aGlzLnhNZXRlcnMpO1xuICAgIGlmICh0aGlzLmN1cnJlbnRUZXJyYWluICE9PSBwcmV2VGVycmFpbikge1xuICAgICAgZXZlbnRzLnRlcnJhaW5DaGFuZ2VkID0gdGhpcy5jdXJyZW50VGVycmFpbjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBvaWwgcGF0Y2hlc1xuICAgIGZvciAoY29uc3QgcGF0Y2ggb2YgdGhpcy5vaWxQYXRjaGVzKSB7XG4gICAgICBpZiAodGhpcy54TWV0ZXJzID49IHBhdGNoLnhNZXRlcnMgLSAyICYmIHRoaXMueE1ldGVycyA8PSBwYXRjaC54TWV0ZXJzICsgcGF0Y2gud2lkdGhNZXRlcnMpIHtcbiAgICAgICAgaWYgKCFwYXRjaC50cmlnZ2VyZWQpIHtcbiAgICAgICAgICBwYXRjaC50cmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMub2lsSGl0cyArPSAxO1xuICAgICAgICAgIGV2ZW50cy5oaXRPaWwgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMub25PaWxUaW1lciA9IE1hdGgubWF4KHRoaXMub25PaWxUaW1lciwgMC43Mik7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLm9uT2lsVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLm9uT2lsVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLm9uT2lsVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgdGhpcy5vaWxXb2JibGVQaGFzZSArPSBjbGFtcGVkRHQgKiAxODtcbiAgICB9XG5cbiAgICBjb25zdCBvbk9pbCA9IHRoaXMub25PaWxUaW1lciA+IDA7XG4gICAgY29uc3QgdGlyZSA9IFRJUkVTW3RoaXMudGlyZUlkXTtcbiAgICBjb25zdCB3ZWlnaHQgPSBXRUlHSFRTW3RoaXMud2VpZ2h0SWRdO1xuICAgIGNvbnN0IHNob2NrID0gZ2V0U2hvY2tUaWVyKHRoaXMuc2hvY2tMZXZlbCk7XG4gICAgY29uc3QgdGVycmFpbkNmZyA9IFRFUlJBSU5TW3RoaXMuY3VycmVudFRlcnJhaW5dO1xuXG4gICAgLy8gRWZmZWN0aXZlIGZyaWN0aW9uIGNvZWZmaWNpZW50IG11XG4gICAgY29uc3QgYmFzZU11ID0gY29tcHV0ZUVmZmVjdGl2ZU11KHRoaXMuY3VycmVudFRlcnJhaW4sIHRoaXMudGlyZUlkLCB0aGlzLndlaWdodElkLCBvbk9pbCk7XG4gICAgY29uc3QgY29udGFjdEZhY3RvciA9IHRoaXMuZ3JvdW5kZWQgPyBzaG9jay5jb250YWN0UmV0ZW50aW9uICsgKDEgLSBzaG9jay5jb250YWN0UmV0ZW50aW9uKSAqICgxIC0gTWF0aC5hYnModGhpcy5zdXNwZW5zaW9uQ29tcHJlc3Npb24pICogMC41KSA6IDAuMDtcbiAgICB0aGlzLmVmZmVjdGl2ZU11ID0gYmFzZU11ICogY29udGFjdEZhY3RvcjtcblxuICAgIC8vIFJvbGxpbmcgcmVzaXN0YW5jZSAmIGFlcm8gZHJhZ1xuICAgIGNvbnN0IHJvbGxpbmdDID0gY29tcHV0ZVJvbGxpbmdSZXNpc3RhbmNlKHRoaXMuY3VycmVudFRlcnJhaW4sIHRoaXMudGlyZUlkLCB0aGlzLndlaWdodElkKTtcbiAgICBjb25zdCBnID0gOS44MTtcblxuICAgIC8vIEJvb3N0IG1lY2hhbmljOiBjaGFyZ2VzIHdoZW4gZHJpdmluZyB3aXRoIGdvb2QgZ3JpcCAoPjAuNDUpLCBhY3RpdmF0ZXMgb24gU3BhY2UvQm9vc3QgYnV0dG9uXG4gICAgaWYgKGlucHV0LmJvb3N0ICYmIHRoaXMuYm9vc3RDaGFyZ2UgPiAwLjEyICYmIHRoaXMuZ3JvdW5kZWQgJiYgIW9uT2lsICYmICF0aGlzLmZpbmlzaGVkKSB7XG4gICAgICB0aGlzLmJvb3N0QWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuYm9vc3RDaGFyZ2UgPSBNYXRoLm1heCgwLCB0aGlzLmJvb3N0Q2hhcmdlIC0gY2xhbXBlZER0ICogMC41OCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYm9vc3RBY3RpdmUgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLmdyb3VuZGVkICYmIHRoaXMuc3BlZWQgPiA1ICYmIHRoaXMuZWZmZWN0aXZlTXUgPiAwLjQyICYmICFvbk9pbCkge1xuICAgICAgICB0aGlzLmJvb3N0Q2hhcmdlID0gTWF0aC5taW4oMSwgdGhpcy5ib29zdENoYXJnZSArIGNsYW1wZWREdCAqIDAuMTQgKiB0aGlzLmVmZmVjdGl2ZU11KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbG9wZSBncmF2aXR5IGFsb25nIHRyYWNrIChzbG9wZSA8IDAgbWVhbnMgdXBoaWxsIHRvIHRoZSByaWdodCwgc28gZ3Jhdml0eSBwdWxscyBiYWNrd2FyZClcbiAgICBjb25zdCBzbG9wZSA9IHRoaXMuZ2V0VGVycmFpblNsb3BlKHRoaXMueE1ldGVycyk7XG4gICAgY29uc3Qgc2xvcGVBbmdsZSA9IE1hdGguYXRhbihzbG9wZSk7XG4gICAgY29uc3QgZ3Jhdml0eUFjY2VsID0gTWF0aC5zaW4oc2xvcGVBbmdsZSkgKiBnICogMS4zNTsgLy8gcG9zaXRpdmUgd2hlbiBkb3duaGlsbCwgbmVnYXRpdmUgd2hlbiB1cGhpbGxcblxuICAgIC8vIEVuZ2luZSBkcml2ZSAmIGJyYWtpbmcgZm9yY2UgY2FwcGVkIGJ5IHRyYWN0aW9uIChGX21heCA9IG11ICogTiA9IG11ICogbSAqIGcpXG4gICAgY29uc3QgbWF4VHJhY3Rpb25BY2NlbCA9IHRoaXMuZWZmZWN0aXZlTXUgKiBnICogMi4xNTtcbiAgICBjb25zdCBtYXhTcGVlZCA9IDM4ICogdGlyZS5tYXhTcGVlZEJvbnVzICogKHRoaXMuYm9vc3RBY3RpdmUgPyAxLjI0IDogMS4wKTtcbiAgICBjb25zdCBlbmdpbmVQb3dlckFjY2VsID0gKDI2LjUgLyB3ZWlnaHQubWFzcykgKiAodGhpcy5ib29zdEFjdGl2ZSA/IDEuNDggOiAxLjApO1xuICAgIGNvbnN0IGJyYWtlUG93ZXJBY2NlbCA9IDI4LjAgLyBNYXRoLnNxcnQod2VpZ2h0Lm1hc3MpO1xuXG4gICAgbGV0IGRlc2lyZWRBY2NlbCA9IDA7XG4gICAgbGV0IHRhcmdldFdoZWVsU3BlZWQgPSB0aGlzLnNwZWVkO1xuXG4gICAgaWYgKCF0aGlzLmZpbmlzaGVkKSB7XG4gICAgICBpZiAoaW5wdXQudGhyb3R0bGUpIHtcbiAgICAgICAgY29uc3Qgc3BlZWRGYWxsb2ZmID0gTWF0aC5tYXgoMC4xMiwgMSAtIE1hdGgubWF4KDAsIHRoaXMuc3BlZWQpIC8gKG1heFNwZWVkICogMS4xNSkpO1xuICAgICAgICBkZXNpcmVkQWNjZWwgKz0gZW5naW5lUG93ZXJBY2NlbCAqIHNwZWVkRmFsbG9mZjtcbiAgICAgICAgdGFyZ2V0V2hlZWxTcGVlZCA9IE1hdGgubWluKG1heFNwZWVkICogMS4zLCB0aGlzLnNwZWVkICsgZW5naW5lUG93ZXJBY2NlbCAqIDAuNDUpO1xuICAgICAgfVxuICAgICAgaWYgKGlucHV0LmJyYWtlKSB7XG4gICAgICAgIGlmICh0aGlzLnNwZWVkID4gMC44KSB7XG4gICAgICAgICAgZGVzaXJlZEFjY2VsIC09IGJyYWtlUG93ZXJBY2NlbDtcbiAgICAgICAgICB0YXJnZXRXaGVlbFNwZWVkID0gTWF0aC5tYXgoMCwgdGhpcy5zcGVlZCAqIDAuMjUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEdlbnRsZSByZXZlcnNlXG4gICAgICAgICAgZGVzaXJlZEFjY2VsIC09IGVuZ2luZVBvd2VyQWNjZWwgKiAwLjQyO1xuICAgICAgICAgIHRhcmdldFdoZWVsU3BlZWQgPSAtNjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bHkgY29hc3QgdG8gYSBzdG9wIGFmdGVyIGNyb3NzaW5nIGZpbmlzaFxuICAgICAgZGVzaXJlZEFjY2VsIC09IE1hdGguc2lnbih0aGlzLnNwZWVkKSAqIE1hdGgubWluKE1hdGguYWJzKHRoaXMuc3BlZWQpICogMi4yLCAxNCk7XG4gICAgICB0YXJnZXRXaGVlbFNwZWVkID0gdGhpcy5zcGVlZCAqIDAuODtcbiAgICB9XG5cbiAgICAvLyBBcHBseSB0cmFjdGlvbiBsaW1pdCAoZnJpY3Rpb24gcGh5c2ljcyEpXG4gICAgbGV0IGFwcGxpZWREcml2ZUFjY2VsID0gMDtcbiAgICBsZXQgc2xpcE5vdyA9IDA7XG4gICAgaWYgKHRoaXMuZ3JvdW5kZWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhkZXNpcmVkQWNjZWwpID4gbWF4VHJhY3Rpb25BY2NlbCkge1xuICAgICAgICAvLyBUaXJlIGV4Y2VlZHMgc3RhdGljIGZyaWN0aW9uIGxpbWl0IC0+IGtpbmV0aWMgc2xpcCFcbiAgICAgICAgLy8gT24gb2lsIG9yIGljZSwgZXhjZXNzIHRocm90dGxlIGNhdXNlcyBub3RpY2VhYmxlIHdoZWVsc3BpbiAmIHJlZHVjZWQgZWZmZWN0aXZlIHRocnVzdFxuICAgICAgICBjb25zdCBleGNlc3NSYXRpbyA9IChNYXRoLmFicyhkZXNpcmVkQWNjZWwpIC0gbWF4VHJhY3Rpb25BY2NlbCkgLyBNYXRoLm1heCgxLCBNYXRoLmFicyhkZXNpcmVkQWNjZWwpKTtcbiAgICAgICAgc2xpcE5vdyA9IE1hdGgubWluKDEsIGV4Y2Vzc1JhdGlvICogMS4zNSArIChvbk9pbCA/IDAuNjUgOiAwKSk7XG4gICAgICAgIGNvbnN0IGtpbmV0aWNFZmZpY2llbmN5ID0gb25PaWwgPyAwLjQ1IDogMC43ODtcbiAgICAgICAgYXBwbGllZERyaXZlQWNjZWwgPSBNYXRoLnNpZ24oZGVzaXJlZEFjY2VsKSAqIG1heFRyYWN0aW9uQWNjZWwgKiBraW5ldGljRWZmaWNpZW5jeTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFwcGxpZWREcml2ZUFjY2VsID0gZGVzaXJlZEFjY2VsO1xuICAgICAgICBzbGlwTm93ID0gb25PaWwgJiYgTWF0aC5hYnModGhpcy5zcGVlZCkgPiA0ID8gMC42IDogMDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQWlyYm9ybmU6IG5vIHRpcmUgdHJhY3Rpb25cbiAgICAgIGFwcGxpZWREcml2ZUFjY2VsID0gMDtcbiAgICAgIHNsaXBOb3cgPSBpbnB1dC50aHJvdHRsZSA/IDAuNSA6IDA7XG4gICAgfVxuXG4gICAgLy8gUm9sbGluZyByZXNpc3RhbmNlICsgYWVyb2R5bmFtaWMgZHJhZ1xuICAgIGNvbnN0IHJvbGxpbmdEZWNlbCA9IHRoaXMuZ3JvdW5kZWQgJiYgTWF0aC5hYnModGhpcy5zcGVlZCkgPiAwLjA1ID8gTWF0aC5zaWduKHRoaXMuc3BlZWQpICogcm9sbGluZ0MgKiBnICogMi40IDogMDtcbiAgICBjb25zdCBhZXJvRGVjZWwgPSAwLjAwODUgKiB0aGlzLnNwZWVkICogTWF0aC5hYnModGhpcy5zcGVlZCk7XG5cbiAgICAvLyBPaWwgc2xpY2sgZGVzdGFiaWxpemF0aW9uOiBzbGFtbWluZyB0aHJvdHRsZS9icmFrZSBvbiBvaWwgYmxlZWRzIHNwZWVkIHNsaWdodGx5IGFuZCBwaXRjaGVzIHJvdmVyXG4gICAgY29uc3Qgb2lsUGVuYWx0eSA9IG9uT2lsICYmIChpbnB1dC50aHJvdHRsZSB8fCBpbnB1dC5icmFrZSkgPyAtTWF0aC5zaWduKHRoaXMuc3BlZWQpICogMy4yIDogMDtcblxuICAgIGNvbnN0IHRvdGFsQWNjZWwgPSBhcHBsaWVkRHJpdmVBY2NlbCArIGdyYXZpdHlBY2NlbCAtIHJvbGxpbmdEZWNlbCAtIGFlcm9EZWNlbCArIG9pbFBlbmFsdHk7XG4gICAgdGhpcy5zcGVlZCArPSB0b3RhbEFjY2VsICogY2xhbXBlZER0O1xuXG4gICAgLy8gQ2xhbXAgcmV2ZXJzZSAmIHN0b3AgdGlueSBjcmF3bFxuICAgIGlmICh0aGlzLnNwZWVkIDwgLTcpIHRoaXMuc3BlZWQgPSAtNztcbiAgICBpZiAoIWlucHV0LnRocm90dGxlICYmICFpbnB1dC5icmFrZSAmJiBNYXRoLmFicyh0aGlzLnNwZWVkKSA8IDAuMTUgJiYgTWF0aC5hYnMoZ3Jhdml0eUFjY2VsKSA8IDAuOCkge1xuICAgICAgdGhpcy5zcGVlZCA9IDA7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSB3b3JsZCBwb3NpdGlvblxuICAgIHRoaXMueE1ldGVycyA9IE1hdGgubWF4KDAsIHRoaXMueE1ldGVycyArIHRoaXMuc3BlZWQgKiBjbGFtcGVkRHQpO1xuICAgIHRoaXMud2hlZWxTcGVlZCArPSAodGFyZ2V0V2hlZWxTcGVlZCAtIHRoaXMud2hlZWxTcGVlZCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA5KTtcbiAgICB0aGlzLndoZWVsQW5nbGUgKz0gKHRoaXMud2hlZWxTcGVlZCAqIFBJWEVMU19QRVJfTUVURVIgKiBjbGFtcGVkRHQpIC8gMjg7XG4gICAgdGhpcy53aGVlbFNsaXAgKz0gKHNsaXBOb3cgLSB0aGlzLndoZWVsU2xpcCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxMik7XG5cbiAgICAvLyBWZXJ0aWNhbCBzdXNwZW5zaW9uICYgYnVtcCBsYXVuY2ggcGh5c2ljc1xuICAgIGNvbnN0IGN1cnZhdHVyZSA9IHRoaXMuZ2V0VGVycmFpbkN1cnZhdHVyZSh0aGlzLnhNZXRlcnMpO1xuICAgIGlmICh0aGlzLmdyb3VuZGVkKSB7XG4gICAgICAvLyBDcmVzdGluZyBhIGJ1bXAgYXQgaGlnaCBzcGVlZCBjcmVhdGVzIHVwd2FyZCBsYXVuY2ggaW1wdWxzZTsgdXBncmFkZWQgc2hvY2tzIGRhbXAgaXQhXG4gICAgICBjb25zdCBidW1wSW1wdWxzZSA9IGN1cnZhdHVyZSAqIHRoaXMuc3BlZWQgKiB0aGlzLnNwZWVkICogMC4wMjIgKiB3ZWlnaHQuYm91bmNlTXVsdGlwbGllciAqICgxIC0gc2hvY2suZGFtcGluZyAqIDAuNzgpO1xuICAgICAgaWYgKGJ1bXBJbXB1bHNlIDwgLTc1ICYmIHRoaXMuc3BlZWQgPiAxNCAmJiB0ZXJyYWluQ2ZnLnJvdWdobmVzcyA+IDAuMjIpIHtcbiAgICAgICAgdGhpcy5ncm91bmRlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnZ5UHggPSBNYXRoLm1heCgtMjkwLCBidW1wSW1wdWxzZSk7XG4gICAgICAgIHRoaXMucGl0Y2hWZWwgPSAtMC44O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU3ByaW5nLWRhbXBlciBjb21wcmVzc2lvbiBmcm9tIGJ1bXBzXG4gICAgICAgIGNvbnN0IHRhcmdldENvbXAgPSBNYXRoLm1heCgtMC44LCBNYXRoLm1pbigwLjksIGN1cnZhdHVyZSAqIHRoaXMuc3BlZWQgKiAwLjA0ICogKDEgLSBzaG9jay5kYW1waW5nICogMC41NSkpKTtcbiAgICAgICAgdGhpcy5zdXNwZW5zaW9uQ29tcHJlc3Npb24gKz0gKHRhcmdldENvbXAgLSB0aGlzLnN1c3BlbnNpb25Db21wcmVzc2lvbikgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiAxNCk7XG4gICAgICAgIHRoaXMueU9mZnNldFB4ID0gMDtcbiAgICAgICAgdGhpcy52eVB4ID0gMDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5haXJUaW1lICs9IGNsYW1wZWREdDtcbiAgICAgIHRoaXMudnlQeCArPSA3ODAgKiBjbGFtcGVkRHQ7IC8vIGdyYXZpdHkgaW4gcHgvc14yXG4gICAgICB0aGlzLnlPZmZzZXRQeCArPSB0aGlzLnZ5UHggKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy55T2Zmc2V0UHggPj0gMCkge1xuICAgICAgICBjb25zdCBpbXBhY3RWeSA9IHRoaXMudnlQeDtcbiAgICAgICAgdGhpcy55T2Zmc2V0UHggPSAwO1xuICAgICAgICB0aGlzLnZ5UHggPSAwO1xuICAgICAgICB0aGlzLmdyb3VuZGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zdXNwZW5zaW9uQ29tcHJlc3Npb24gPSBNYXRoLm1pbigxLCBpbXBhY3RWeSAvIDMyMCk7XG4gICAgICAgIC8vIEhhcmQgbGFuZGluZ3Mgd2l0aCB3ZWFrIHNob2NrcyBzY3J1YiBhIGxpdHRsZSBtb21lbnR1bVxuICAgICAgICBpZiAoaW1wYWN0VnkgPiAxNTUpIHtcbiAgICAgICAgICBldmVudHMubGFuZGVkSGFyZCA9IHRydWU7XG4gICAgICAgICAgY29uc3Qgc3BlZWRTY3J1YiA9ICgxIC0gc2hvY2suZGFtcGluZykgKiAwLjE2O1xuICAgICAgICAgIHRoaXMuc3BlZWQgKj0gMSAtIHNwZWVkU2NydWI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTbW9vdGggcGl0Y2ggYWxpZ25tZW50IHRvIHRlcnJhaW4gc2xvcGUgKyBvaWwgd29iYmxlICsgYWNjZWxlcmF0aW9uIHNxdWF0XG4gICAgY29uc3Qgc3F1YXRQaXRjaCA9IChpbnB1dC50aHJvdHRsZSA/IC0wLjA1NSA6IDApICsgKGlucHV0LmJyYWtlICYmIHRoaXMuc3BlZWQgPiAyID8gMC4wNjUgOiAwKTtcbiAgICBjb25zdCBvaWxXb2JibGUgPSBvbk9pbCA/IE1hdGguc2luKHRoaXMub2lsV29iYmxlUGhhc2UpICogMC4wOCA6IDA7XG4gICAgY29uc3QgdGFyZ2V0UGl0Y2ggPSAodGhpcy5ncm91bmRlZCA/IHNsb3BlQW5nbGUgOiBzbG9wZUFuZ2xlICogMC41NSkgKyBzcXVhdFBpdGNoICsgb2lsV29iYmxlO1xuICAgIGNvbnN0IHBpdGNoU3RpZmZuZXNzID0gdGhpcy5ncm91bmRlZCA/IDE2IDogNDtcbiAgICB0aGlzLnBpdGNoVmVsICs9ICh0YXJnZXRQaXRjaCAtIHRoaXMucGl0Y2hSYWQpICogcGl0Y2hTdGlmZm5lc3MgKiBjbGFtcGVkRHQ7XG4gICAgdGhpcy5waXRjaFZlbCAqPSBNYXRoLmV4cCgtOC41ICogY2xhbXBlZER0KTtcbiAgICB0aGlzLnBpdGNoUmFkICs9IHRoaXMucGl0Y2hWZWwgKiBjbGFtcGVkRHQ7XG5cbiAgICAvLyBUcmFjayB0ZWxlbWV0cnkgc3RhdHNcbiAgICBpZiAoIXRoaXMuZmluaXNoZWQpIHtcbiAgICAgIGlmICh0aGlzLnNwZWVkID4gdGhpcy5tYXhTcGVlZCkgdGhpcy5tYXhTcGVlZCA9IHRoaXMuc3BlZWQ7XG4gICAgICB0aGlzLm11U3VtICs9IHRoaXMuZWZmZWN0aXZlTXU7XG4gICAgICB0aGlzLm11U2FtcGxlcyArPSAxO1xuXG4gICAgICBpZiAodGhpcy54TWV0ZXJzID49IHRoaXMubGVuZ3RoTWV0ZXJzKSB7XG4gICAgICAgIHRoaXMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgICBldmVudHMuZmluaXNoZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBldmVudHM7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3BlZWRLbWgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCh0aGlzLnNwZWVkICogMy42KSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UHJvZ3Jlc3MoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdGhpcy54TWV0ZXJzIC8gdGhpcy5sZW5ndGhNZXRlcnMpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBdmdNdSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLm11U2FtcGxlcyA+IDAgPyB0aGlzLm11U3VtIC8gdGhpcy5tdVNhbXBsZXMgOiB0aGlzLmVmZmVjdGl2ZU11O1xuICB9XG5cbiAgcHVibGljIGdldEVuZHVyYW5jZVNlZ21lbnRJbmRleCgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmxlZ0lkICE9PSAnZW5kdXJhbmNlJykgcmV0dXJuIDA7XG4gICAgcmV0dXJuIE1hdGgubWluKDMsIE1hdGguZmxvb3IodGhpcy54TWV0ZXJzIC8gRU5EVVJBTkNFX0NPTkZJRy5zZWdtZW50TWV0ZXJzKSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDV1osTUFBTSxnQkFBNkIsQ0FBQyxPQUFPLE9BQU8sVUFBVSxRQUFRO0FBQ3BFLE1BQU0sWUFBcUIsQ0FBQyxPQUFPLE9BQU8sVUFBVSxVQUFVLFdBQVc7QUFFekUsTUFBTSxXQUE2QztBQUFBLElBQ3hELEtBQUs7QUFBQSxNQUNILElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLFFBQVE7QUFBQSxNQUNSLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLFNBQVM7QUFBQSxNQUNULGNBQWM7QUFBQSxNQUNkLFdBQVcsQ0FBQyxJQUFJLElBQUksRUFBRTtBQUFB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
