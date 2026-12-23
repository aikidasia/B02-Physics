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

  // ../tmp/pf-build-phaser-shim-I0t8jx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-I0t8jx/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    assetsLoaded = false;
    startedNext = false;
    constructor() {
      super({ key: "BootScene" });
    }
    init() {
      this.fontsReady = false;
      this.assetsLoaded = false;
      this.startedNext = false;
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#d8c8a8");
      const title = this.add.text(width / 2, height / 2 - 36, "DESERT ROCKET LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "30px",
        color: "#2c1d11"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 12, 280, 14, 2891025, 0.25);
      const barFill = this.add.rectangle(width / 2 - 138, height / 2 + 12, 4, 10, 14239782, 1).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        barFill.width = Math.max(4, Math.floor(276 * p));
      });
      this.load.on("complete", () => {
        title.setText("CALIBRATING SENSORS...");
        barBg.setAlpha(0.35);
      });
      this.load.image("desert_sky", "assets/backgrounds/desert_sky.png");
      this.load.image("salt_flat_track", "assets/backgrounds/salt_flat_track.png");
      this.load.image("rocket_sled", "assets/sprites/rocket_sled.png");
      this.load.image("rocket_sled_alloy", "assets/sprites/rocket_sled_alloy.png");
      this.load.image("engineer", "assets/sprites/engineer.png");
      this.load.image("thruster_std", "assets/sprites/thruster_std.png");
      this.load.image("thruster_high", "assets/sprites/thruster_high.png");
      this.load.image("cargo_crate", "assets/sprites/cargo_crate.png");
      this.load.image("sensor_payload", "assets/sprites/sensor_payload.png");
      this.load.image("sensor_broken", "assets/sprites/sensor_broken.png");
      this.load.image("dust_devil", "assets/sprites/dust_devil.png");
      this.load.image("release_lever", "assets/sprites/release_lever.png");
      this.load.audio("bgm_desert_lab", "assets/audio/bgm_desert_lab.mp3");
      this.load.audio("sfx_snap", "assets/audio/sfx_snap.wav");
      this.load.audio("sfx_remove", "assets/audio/sfx_remove.wav");
      this.load.audio("sfx_lever", "assets/audio/sfx_lever.wav");
      this.load.audio("sfx_rocket_loop", "assets/audio/sfx_rocket_loop.wav");
      this.load.audio("sfx_alarm", "assets/audio/sfx_alarm.wav");
      this.load.audio("sfx_snap_glass", "assets/audio/sfx_snap_glass.wav");
      this.load.audio("sfx_finish", "assets/audio/sfx_finish.wav");
      this.load.audio("sfx_dust_devil", "assets/audio/sfx_dust_devil.wav");
      this.load.audio("sfx_blueprint", "assets/audio/sfx_blueprint.wav");
      this.load.audio("sfx_fail", "assets/audio/sfx_fail.wav");
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 900))
        ]).then(() => {
          this.fontsReady = true;
          this.tryStartLab();
        });
      } else {
        this.fontsReady = true;
      }
    }
    create() {
      this.assetsLoaded = true;
      this.tryStartLab();
    }
    tryStartLab() {
      if (this.startedNext || !this.assetsLoaded || !this.fontsReady) return;
      this.startedNext = true;
      this.scene.start("LabScene");
    }
  };

  // src/scenes/LabScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var LabAudio = class {
    scene;
    bgm;
    rocketLoop;
    muted = false;
    unlocked = false;
    constructor(scene, muted = false) {
      this.scene = scene;
      this.muted = muted;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      const sm = this.scene.sound;
      if (sm && "context" in sm) {
        const ctx = sm.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      }
      this.scene.sound.mute = this.muted;
      if (!this.bgm && this.scene.cache.audio.exists("bgm_desert_lab")) {
        this.bgm = this.scene.sound.add("bgm_desert_lab", {
          loop: true,
          volume: 0.34
        });
        this.bgm.play();
      } else if (this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    }
    setMuted(mute) {
      this.muted = mute;
      this.scene.sound.mute = mute;
    }
    isMuted() {
      return this.muted;
    }
    playSfx(key, volume = 0.65, rate = 1) {
      if (!this.unlocked || this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate });
      } catch {
      }
    }
    startRocketRoar(forceRatio) {
      if (!this.unlocked || this.muted) return;
      if (!this.scene.cache.audio.exists("sfx_rocket_loop")) return;
      this.stopRocketRoar();
      const rate = import_phaser2.default.Math.Clamp(0.82 + forceRatio * 0.45, 0.75, 1.45);
      this.rocketLoop = this.scene.sound.add("sfx_rocket_loop", {
        loop: true,
        volume: 0.48,
        rate
      });
      this.rocketLoop.play();
    }
    updateRocketRoar(speedRatio) {
      if (this.rocketLoop && this.rocketLoop.isPlaying && "setRate" in this.rocketLoop) {
        const rate = import_phaser2.default.Math.Clamp(0.85 + speedRatio * 0.5, 0.8, 1.55);
        this.rocketLoop.setRate(rate);
      }
    }
    stopRocketRoar() {
      if (this.rocketLoop) {
        try {
          this.rocketLoop.stop();
          this.rocketLoop.destroy();
        } catch {
        }
        this.rocketLoop = void 0;
      }
    }
    destroy() {
      this.stopRocketRoar();
      if (this.bgm) {
        try {
          this.bgm.stop();
          this.bgm.destroy();
        } catch {
        }
        this.bgm = void 0;
      }
    }
  };

  // src/data.ts
  var GRAVITY_MS2 = 9.8;
  var FRAMES = [
    {
      id: "mk1_aluminum",
      name: "Mk-I Aluminum Sled",
      shortName: "MK-I ALUM",
      baseMassKg: 100,
      thrusterSlots: 2,
      cargoSlots: 3,
      dustResistance: 0,
      textureKey: "rocket_sled",
      unlockTrialIndex: 0,
      description: "100 kg base \u2022 2 Thrusters \u2022 3 Cargo"
    },
    {
      id: "mk2_alloy",
      name: "Mk-II Reinforced Alloy",
      shortName: "MK-II ALLOY",
      baseMassKg: 150,
      thrusterSlots: 3,
      cargoSlots: 3,
      dustResistance: 0.55,
      textureKey: "rocket_sled_alloy",
      unlockTrialIndex: 2,
      description: "150 kg base \u2022 3 Thrusters \u2022 Clamped Deck"
    },
    {
      id: "mk3_titanium",
      name: "Mk-III Heavy Titanium",
      shortName: "MK-III TI",
      baseMassKg: 200,
      thrusterSlots: 3,
      cargoSlots: 4,
      dustResistance: 0.9,
      textureKey: "rocket_sled_alloy",
      unlockTrialIndex: 4,
      description: "200 kg base \u2022 3 Thrusters \u2022 Max Clamps"
    }
  ];
  var THRUSTERS = [
    {
      id: "std_500",
      name: "Standard Thruster",
      shortName: "+500 N",
      forceN: 500,
      textureKey: "thruster_std",
      unlockTrialIndex: 0,
      description: "Reliable 500 N solid-fuel booster"
    },
    {
      id: "high_1000",
      name: "High-Output Nozzle",
      shortName: "+1000 N",
      forceN: 1e3,
      textureKey: "thruster_high",
      unlockTrialIndex: 1,
      description: "Twin-bell 1000 N aerospace nozzle"
    },
    {
      id: "afterburner_1500",
      name: "Afterburner Nozzle",
      shortName: "+1500 N",
      forceN: 1500,
      textureKey: "thruster_high",
      tint: 16755302,
      unlockTrialIndex: 3,
      description: "High-thrust 1500 N desert burner"
    },
    {
      id: "vernier_250",
      name: "Micro-Vernier",
      shortName: "+250 N",
      forceN: 250,
      textureKey: "thruster_std",
      tint: 10083839,
      unlockTrialIndex: 5,
      description: "Precision 250 N trim thruster"
    }
  ];
  var CARGOS = [
    {
      id: "crate_50",
      name: "50 kg Ballast",
      shortName: "50 kg",
      massKg: 50,
      textureKey: "cargo_crate",
      scale: 0.86
    },
    {
      id: "crate_100",
      name: "100 kg Crate",
      shortName: "100 kg",
      massKg: 100,
      textureKey: "cargo_crate",
      tint: 15127459,
      scale: 0.98
    },
    {
      id: "crate_200",
      name: "200 kg Steel Block",
      shortName: "200 kg",
      massKg: 200,
      textureKey: "cargo_crate",
      tint: 11583173,
      scale: 1.08
    }
  ];
  var TRIALS = [
    {
      index: 0,
      id: "trial_1",
      title: "TRIAL 1: SALT-FLAT CALIBRATION",
      subtitle: "Tune F_net and m to hit 5.0 m/s\xB2",
      targetAccelMs2: 5,
      toleranceMs2: 0.5,
      maxGLimit: 0.75,
      // 7.35 m/s²
      sensorMassKg: 50,
      trackLengthM: 320,
      mirages: [],
      dustDevils: [],
      rewardText: "BLUEPRINT UNLOCKED: HIGH-OUTPUT NOZZLE (+1000 N)",
      unlocksThrusterId: "high_1000",
      hint: "Base (100 kg) + Sensor (50 kg) + 50 kg Crate = 200 kg. Try 1000 N \xF7 200 kg = 5.0 m/s\xB2!"
    },
    {
      index: 1,
      id: "trial_2",
      title: "TRIAL 2: DOUBLE MASS, HALF ACCEL",
      subtitle: "Halve acceleration to 2.5 m/s\xB2 \u2014 watch the mirage!",
      targetAccelMs2: 2.5,
      toleranceMs2: 0.3,
      maxGLimit: 0.42,
      // 4.11 m/s²
      sensorMassKg: 50,
      trackLengthM: 280,
      mirages: [{ startM: 100, endM: 210, opticalFactor: 1.55 }],
      dustDevils: [],
      rewardText: "FRAME UNLOCKED: MK-II REINFORCED ALLOY",
      unlocksFrameId: "mk2_alloy",
      hint: "Doubling mass halves acceleration! Try 500 N \xF7 200 kg or 1000 N \xF7 400 kg = 2.5 m/s\xB2."
    },
    {
      index: 2,
      id: "trial_3",
      title: "TRIAL 3: DUST DEVIL CORRIDOR",
      subtitle: "Hit 8.0 m/s\xB2 under 0.95 G \u2014 stabilize through gusts!",
      targetAccelMs2: 8,
      toleranceMs2: 0.6,
      maxGLimit: 0.95,
      // 9.31 m/s²
      sensorMassKg: 50,
      trackLengthM: 460,
      mirages: [{ startM: 120, endM: 220, opticalFactor: 0.68 }],
      dustDevils: [{ positionM: 280, widthM: 55, intensity: 0.85 }],
      rewardText: "BLUEPRINT UNLOCKED: AFTERBURNER NOZZLE (+1500 N)",
      unlocksThrusterId: "afterburner_1500",
      hint: "2000 N \xF7 250 kg = 8.0 m/s\xB2. Hold STABILIZE (Space / Touch) in dust devils so cargo stays put!"
    },
    {
      index: 3,
      id: "trial_4",
      title: "TRIAL 4: HEAVY PAYLOAD HAUL",
      subtitle: "Carry at least 400 kg total at 5.0 m/s\xB2",
      targetAccelMs2: 5,
      toleranceMs2: 0.45,
      maxGLimit: 0.65,
      // 6.37 m/s²
      sensorMassKg: 50,
      minTotalMassKg: 400,
      trackLengthM: 440,
      mirages: [{ startM: 170, endM: 270, opticalFactor: 1.48 }],
      dustDevils: [
        { positionM: 130, widthM: 50, intensity: 0.8 },
        { positionM: 330, widthM: 55, intensity: 0.9 }
      ],
      rewardText: "FRAME UNLOCKED: MK-III HEAVY TITANIUM",
      unlocksFrameId: "mk3_titanium",
      hint: "With 400 kg total mass, you need F = m\xB7a = 400 \xD7 5.0 = 2000 N!"
    },
    {
      index: 4,
      id: "trial_5",
      title: "TRIAL 5: MIRAGE PRECISION RUN",
      subtitle: "Thread 6.25 m/s\xB2 through twin heat mirages",
      targetAccelMs2: 6.25,
      toleranceMs2: 0.4,
      maxGLimit: 0.78,
      // 7.64 m/s²
      sensorMassKg: 50,
      trackLengthM: 520,
      mirages: [
        { startM: 90, endM: 190, opticalFactor: 1.55 },
        { startM: 320, endM: 430, opticalFactor: 0.62 }
      ],
      dustDevils: [
        { positionM: 240, widthM: 55, intensity: 0.9 },
        { positionM: 440, widthM: 55, intensity: 0.95 }
      ],
      rewardText: "BLUEPRINT UNLOCKED: MICRO-VERNIER (+250 N)",
      unlocksThrusterId: "vernier_250",
      hint: "Try 2500 N \xF7 400 kg = 6.25 m/s\xB2 using Afterburner + High-Output Nozzle!"
    },
    {
      index: 5,
      id: "trial_6",
      title: "TRIAL 6: MACH SALT-FLAT FINALE",
      subtitle: "Hit 10.0 m/s\xB2 with >= 300 kg under 1.15 G!",
      targetAccelMs2: 10,
      toleranceMs2: 0.5,
      maxGLimit: 1.15,
      // 11.27 m/s²
      sensorMassKg: 50,
      minTotalMassKg: 300,
      trackLengthM: 660,
      mirages: [
        { startM: 140, endM: 250, opticalFactor: 1.5 },
        { startM: 420, endM: 540, opticalFactor: 0.65 }
      ],
      dustDevils: [
        { positionM: 180, widthM: 55, intensity: 0.9 },
        { positionM: 350, widthM: 60, intensity: 0.95 },
        { positionM: 540, widthM: 60, intensity: 1 }
      ],
      rewardText: "CERTIFIED MASTER SALT-FLAT ENGINEER!",
      hint: "3000 N \xF7 300 kg = 10.0 m/s\xB2. Equip Mk-II or Mk-III frame + dual Afterburners!"
    }
  ];
  function getFrameById(id) {
    return FRAMES.find((f) => f.id === id) ?? FRAMES[0];
  }
  function getThrusterById(id) {
    return THRUSTERS.find((t) => t.id === id);
  }
  function getCargoById(id) {
    return CARGOS.find((c) => c.id === id);
  }

  // src/physics.ts
  function computePhysicsSummary(config2, trial) {
    const frame = getFrameById(config2.frameId);
    let totalForceN = 0;
    for (let i = 0; i < frame.thrusterSlots; i++) {
      const tid = config2.thrusterIds[i];
      if (tid) {
        const spec = getThrusterById(tid);
        if (spec) totalForceN += spec.forceN;
      }
    }
    let totalMassKg = frame.baseMassKg + trial.sensorMassKg;
    for (let i = 0; i < frame.cargoSlots; i++) {
      const cid = config2.cargoIds[i];
      if (cid) {
        const spec = getCargoById(cid);
        if (spec) totalMassKg += spec.massKg;
      }
    }
    const accelMs2 = totalMassKg > 0 ? totalForceN / totalMassKg : 0;
    const gForce = accelMs2 / GRAVITY_MS2;
    const maxAccelMs2 = trial.maxGLimit * GRAVITY_MS2;
    const overGLimit = accelMs2 > maxAccelMs2 + 1e-3;
    const inTargetWindow = !overGLimit && totalForceN > 0 && Math.abs(accelMs2 - trial.targetAccelMs2) <= trial.toleranceMs2 + 1e-3;
    const meetsMinMass = !trial.minTotalMassKg || totalMassKg >= trial.minTotalMassKg;
    return {
      totalForceN,
      totalMassKg,
      accelMs2,
      gForce,
      maxAccelMs2,
      overGLimit,
      inTargetWindow,
      meetsMinMass
    };
  }
  function interpolateGhostX(ghost, t) {
    if (!ghost || ghost.length === 0) return null;
    if (t <= ghost[0].t) return ghost[0].xM;
    const last = ghost[ghost.length - 1];
    if (t >= last.t) return last.xM;
    for (let i = 0; i < ghost.length - 1; i++) {
      const a = ghost[i];
      const b = ghost[i + 1];
      if (t >= a.t && t <= b.t) {
        const span = Math.max(1e-4, b.t - a.t);
        const frac = (t - a.t) / span;
        return a.xM + (b.xM - a.xM) * frac;
      }
    }
    return last.xM;
  }
  function gradeRun(trial, measuredAccelMs2, peakG, finalMassKg, totalForceN, runTimeSec, cratesLost, sensorSnappedAt) {
    if (sensorSnappedAt === "launch") {
      return {
        passed: false,
        reason: "sensor_snapped_launch",
        stars: 0,
        measuredAccelMs2,
        peakG,
        finalMassKg,
        totalForceN,
        runTimeSec,
        cratesLost
      };
    }
    if (sensorSnappedAt === "midrun") {
      return {
        passed: false,
        reason: "sensor_snapped_midrun",
        stars: 0,
        measuredAccelMs2,
        peakG,
        finalMassKg,
        totalForceN,
        runTimeSec,
        cratesLost
      };
    }
    if (trial.minTotalMassKg && finalMassKg < trial.minTotalMassKg) {
      return {
        passed: false,
        reason: "min_mass",
        stars: 0,
        measuredAccelMs2,
        peakG,
        finalMassKg,
        totalForceN,
        runTimeSec,
        cratesLost
      };
    }
    const diff = measuredAccelMs2 - trial.targetAccelMs2;
    if (Math.abs(diff) <= trial.toleranceMs2 + 0.01) {
      const absErr = Math.abs(diff);
      let stars = 1;
      if (absErr <= trial.toleranceMs2 * 0.25 && cratesLost === 0) {
        stars = 3;
      } else if (absErr <= trial.toleranceMs2 * 0.6) {
        stars = 2;
      }
      return {
        passed: true,
        reason: "pass",
        stars,
        measuredAccelMs2,
        peakG,
        finalMassKg,
        totalForceN,
        runTimeSec,
        cratesLost
      };
    }
    return {
      passed: false,
      reason: diff < 0 ? "too_slow" : "too_fast",
      stars: 0,
      measuredAccelMs2,
      peakG,
      finalMassKg,
      totalForceN,
      runTimeSec,
      cratesLost
    };
  }

  // src/platform.ts
  var SAVE_KEY = "desert_rocket_lab_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedTrialMax: 0,
    unlockedFrames: ["mk1_aluminum"],
    unlockedThrusters: ["std_500"],
    records: {},
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      unlockedTrialMax: typeof obj.unlockedTrialMax === "number" && Number.isFinite(obj.unlockedTrialMax) ? Math.max(0, Math.min(5, Math.floor(obj.unlockedTrialMax))) : 0,
      unlockedFrames: Array.isArray(obj.unlockedFrames) && obj.unlockedFrames.length > 0 ? Array.from(/* @__PURE__ */ new Set(["mk1_aluminum", ...obj.unlockedFrames])) : ["mk1_aluminum"],
      unlockedThrusters: Array.isArray(obj.unlockedThrusters) && obj.unlockedThrusters.length > 0 ? Array.from(/* @__PURE__ */ new Set(["std_500", ...obj.unlockedThrusters])) : ["std_500"],
      records: obj.records && typeof obj.records === "object" ? { ...obj.records } : {},
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, void 0),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) {
        return sanitizeSave(JSON.parse(raw));
      }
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
        return;
      }
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(getSnapshot())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }
  function clearTouchGamepad() {
    try {
      window.pillowfort?.gamepad?.setControls(null);
    } catch {
    }
  }

  // src/ui/GForceDial.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GForceDial = class extends import_phaser3.default.GameObjects.Container {
    bgGfx;
    needleGfx;
    gText;
    aText;
    alarmBadge;
    radius;
    displayedG = 0;
    pulseTime = 0;
    lastState;
    constructor(scene, x, y, radius = 58) {
      super(scene, x, y);
      this.radius = radius;
      this.bgGfx = scene.add.graphics();
      this.needleGfx = scene.add.graphics();
      this.gText = scene.add.text(0, 14, "0.00 G", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#f8e9c8",
        stroke: "#16110d",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.aText = scene.add.text(0, 31, "0.0 m/s\xB2", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#f5b041"
      }).setOrigin(0.5);
      this.alarmBadge = scene.add.text(0, radius + 13, "G-LIMIT ALARM!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#ffffff",
        backgroundColor: "#d92626",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5).setVisible(false);
      this.add([this.bgGfx, this.needleGfx, this.gText, this.aText, this.alarmBadge]);
      this.lastState = {
        currentG: 0,
        currentAccelMs2: 0,
        targetAccelMs2: 5,
        toleranceMs2: 0.5,
        maxGLimit: 0.75,
        alarmActive: false
      };
      this.redrawDialFace();
      this.redrawNeedle();
    }
    setDialState(state, snap = false) {
      const faceChanged = Math.abs(state.targetAccelMs2 - this.lastState.targetAccelMs2) > 1e-3 || Math.abs(state.toleranceMs2 - this.lastState.toleranceMs2) > 1e-3 || Math.abs(state.maxGLimit - this.lastState.maxGLimit) > 1e-3;
      this.lastState = { ...state };
      if (snap) {
        this.displayedG = state.currentG;
      }
      if (faceChanged) {
        this.redrawDialFace();
      }
      this.gText.setText(`${state.currentG.toFixed(2)} G`);
      this.aText.setText(`${state.currentAccelMs2.toFixed(1)} m/s\xB2`);
      this.gText.setColor(state.alarmActive ? "#ff5c5c" : "#f8e9c8");
      this.alarmBadge.setVisible(state.alarmActive);
    }
    tick(dt) {
      this.pulseTime += dt;
      const lerp = 1 - Math.exp(-dt * 12);
      this.displayedG += (this.lastState.currentG - this.displayedG) * lerp;
      this.redrawNeedle();
      if (this.lastState.alarmActive) {
        const flash = Math.sin(this.pulseTime * 16) > 0;
        this.alarmBadge.setAlpha(flash ? 1 : 0.35);
      }
    }
    getMaxScaleG() {
      return Math.max(1.5, Math.ceil(this.lastState.maxGLimit * 1.35 * 4) / 4);
    }
    gToAngle(g) {
      const startDeg = 145;
      const sweepDeg = 250;
      const frac = import_phaser3.default.Math.Clamp(g / this.getMaxScaleG(), 0, 1.05);
      return import_phaser3.default.Math.DegToRad(startDeg + sweepDeg * frac);
    }
    redrawDialFace() {
      const g = this.bgGfx;
      const r = this.radius;
      g.clear();
      g.fillStyle(2038038, 0.94);
      g.fillCircle(0, 0, r + 5);
      g.lineStyle(3, 12097896, 0.9);
      g.strokeCircle(0, 0, r + 4);
      g.fillStyle(1249552, 0.96);
      g.fillCircle(0, 0, r - 1);
      const maxScaleG = this.getMaxScaleG();
      const arcR = r - 10;
      g.lineStyle(8, 3682862, 1);
      g.beginPath();
      g.arc(0, 0, arcR, import_phaser3.default.Math.DegToRad(145), import_phaser3.default.Math.DegToRad(395), false);
      g.strokePath();
      const targetMinG = Math.max(0, (this.lastState.targetAccelMs2 - this.lastState.toleranceMs2) / GRAVITY_MS2);
      const targetMaxG = (this.lastState.targetAccelMs2 + this.lastState.toleranceMs2) / GRAVITY_MS2;
      g.lineStyle(8, 3066993, 0.95);
      g.beginPath();
      g.arc(0, 0, arcR, this.gToAngle(targetMinG), this.gToAngle(targetMaxG), false);
      g.strokePath();
      const dangerStart = this.gToAngle(this.lastState.maxGLimit);
      const dangerEnd = import_phaser3.default.Math.DegToRad(395);
      g.lineStyle(8, 15158332, 0.95);
      g.beginPath();
      g.arc(0, 0, arcR, dangerStart, dangerEnd, false);
      g.strokePath();
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const val = maxScaleG * i / steps;
        const ang = this.gToAngle(val);
        const inner = i % 2 === 0 ? r - 17 : r - 14;
        const outer = r - 5;
        g.lineStyle(i % 2 === 0 ? 2 : 1, 15391680, 0.85);
        g.beginPath();
        g.moveTo(Math.cos(ang) * inner, Math.sin(ang) * inner);
        g.lineTo(Math.cos(ang) * outer, Math.sin(ang) * outer);
        g.strokePath();
      }
    }
    redrawNeedle() {
      const g = this.needleGfx;
      const r = this.radius;
      g.clear();
      const ang = this.gToAngle(this.displayedG);
      const needleLen = r - 13;
      const color = this.lastState.alarmActive ? 16726832 : 16758578;
      g.lineStyle(3, color, 1);
      g.beginPath();
      g.moveTo(-Math.cos(ang) * 8, -Math.sin(ang) * 8);
      g.lineTo(Math.cos(ang) * needleLen, Math.sin(ang) * needleLen);
      g.strokePath();
      g.fillStyle(14207144, 1);
      g.fillCircle(0, 0, 5);
      g.fillStyle(color, 1);
      g.fillCircle(0, 0, 2.5);
    }
  };

  // src/scenes/LabScene.ts
  var PX_PER_METER = 18;
  var SLED_LAUNCH_X = 350;
  var LabScene = class extends import_phaser4.default.Scene {
    audio;
    saveData = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = () => {
    };
    resizeHandler;
    phase = "title";
    trialIndex = 0;
    sledConfig = {
      frameId: "mk1_aluminum",
      thrusterIds: ["std_500", null],
      cargoIds: ["crate_50", null, null]
    };
    // World & parallax
    skyTile;
    saltFloorRect;
    trackTile;
    heatWaveGfx;
    trackMarkersGroup;
    finishGantryContainer;
    finishLedText;
    finishFlashRect;
    // Launch rig & engineer
    engineerSprite;
    leverSprite;
    leverPromptText;
    // Sled & modular slots
    sledContainer;
    sledBodySprite;
    sensorSprite;
    slotVisuals = [];
    thrusterSprites = [];
    cargoSprites = [];
    exhaustGfx;
    downforceGfx;
    // Ghost trace overlay
    ghostContainer;
    ghostSledSprite;
    ghostTrailGfx;
    // Hazards & debris
    worldDustDevils = [];
    worldMirages = [];
    flyingCrates = [];
    sparkParticles = [];
    sparkGfx;
    // HUD & Overlays (scrollFactor 0)
    hudContainer;
    topLeftPlate;
    trialTitleText;
    trialGoalText;
    equationPlate;
    equationText;
    equationStatusText;
    gDial;
    muteBtn;
    trialsBtn;
    // Assembly dock
    dockContainer;
    launchBtnContainer;
    launchBtnBg;
    launchBtnText;
    hintBannerText;
    // Running HUD
    runHudContainer;
    runProgressBg;
    runProgressFill;
    runProgressText;
    mirageBadge;
    stabilizeBtn;
    stabilizeBtnBg;
    stabilizeBtnLabel;
    // Overlays
    titleOverlay;
    resultOverlay;
    trialSelectOverlay;
    dragGhostSprite;
    draggingItem = null;
    // Simulation state
    simTime = 0;
    runTime = 0;
    sledDistM = 0;
    sledVelMs = 0;
    sledAccelMs2 = 0;
    sledLiftY = 0;
    sledLiftVy = 0;
    peakG = 0;
    currentMassKg = 200;
    currentForceN = 500;
    activeCargoIndices = [];
    cratesLost = 0;
    sensorSnappedAt = "none";
    snapAbortTimer = 0;
    finishHoldTimer = 0;
    finishedTrack = false;
    isStabilizing = false;
    inMirageOpticalFactor = 1;
    alarmBeepCooldown = 0;
    currentGhostLog = [];
    ghostSampleTimer = 0;
    totalScore = 0;
    paused = false;
    // Layout geometry cache
    railY = 460;
    viewW = 1280;
    viewH = 720;
    // Keys
    spaceKey;
    enterKey;
    constructor() {
      super({ key: "LabScene" });
    }
    init() {
      this.phase = "title";
      this.paused = false;
      this.simTime = 0;
      this.runTime = 0;
      this.sledDistM = 0;
      this.sledVelMs = 0;
      this.sledAccelMs2 = 0;
      this.finishedTrack = false;
      this.sensorSnappedAt = "none";
      this.isStabilizing = false;
      this.draggingItem = null;
      this.slotVisuals = [];
      this.thrusterSprites = [];
      this.cargoSprites = [];
      this.worldDustDevils = [];
      this.worldMirages = [];
      this.flyingCrates = [];
      this.sparkParticles = [];
    }
    create() {
      clearTouchGamepad();
      this.audio = new LabAudio(this, this.saveData.muted);
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.skyTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, "desert_sky").setOrigin(0, 0).setScrollFactor(0).setDepth(0);
      this.saltFloorRect = this.add.rectangle(0, this.railY, this.viewW, this.viewH, 15721416, 1).setOrigin(0, 0).setScrollFactor(0).setDepth(1);
      this.heatWaveGfx = this.add.graphics().setScrollFactor(0).setDepth(2);
      this.trackTile = this.add.tileSprite(0, 0, this.viewW, 512, "salt_flat_track").setOrigin(0, 1).setScrollFactor(0).setDepth(4);
      this.trackMarkersGroup = this.add.container(0, 0).setDepth(5);
      this.finishGantryContainer = this.add.container(0, 0).setDepth(7);
      this.engineerSprite = this.add.image(SLED_LAUNCH_X - 265, this.railY, "engineer").setOrigin(0.5, 1).setScale(0.32).setDepth(10);
      this.leverSprite = this.add.image(SLED_LAUNCH_X - 195, this.railY + 4, "release_lever").setOrigin(0.5, 1).setScale(0.34).setDepth(11).setInteractive({ useHandCursor: true });
      this.leverSprite.on("pointerdown", () => {
        if (this.phase === "assembly") {
          this.audio.unlockAndStartBgm();
          this.launchRun();
        }
      });
      this.leverPromptText = this.add.text(SLED_LAUNCH_X - 195, this.railY - 94, "PULL LEVER", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#fff6e0",
        backgroundColor: "#c0392b",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5).setDepth(12);
      this.ghostTrailGfx = this.add.graphics().setDepth(8);
      this.ghostContainer = this.add.container(SLED_LAUNCH_X, this.railY).setDepth(9).setVisible(false);
      this.ghostSledSprite = this.add.image(0, 0, "rocket_sled").setOrigin(0.5, 0.85).setScale(0.48).setAlpha(0.36).setTint(5107434);
      const ghostTag = this.add.text(0, -56, "PREV BEST", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#4deeea",
        backgroundColor: "#0c1c24cc",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5);
      this.ghostContainer.add([this.ghostSledSprite, ghostTag]);
      this.exhaustGfx = this.add.graphics().setDepth(13);
      this.downforceGfx = this.add.graphics().setDepth(13);
      this.sparkGfx = this.add.graphics().setDepth(22);
      this.sledContainer = this.add.container(SLED_LAUNCH_X, this.railY).setDepth(14);
      this.sledBodySprite = this.add.image(0, 0, "rocket_sled").setOrigin(0.5, 0.85).setScale(0.48);
      this.sensorSprite = this.add.image(28, -42, "sensor_payload").setOrigin(0.5, 1).setScale(0.2);
      this.sledContainer.add([this.sledBodySprite, this.sensorSprite]);
      this.finishFlashRect = this.add.rectangle(0, 0, this.viewW, this.viewH, 16775398, 0).setOrigin(0, 0).setScrollFactor(0).setDepth(45);
      this.buildHud();
      this.buildAssemblyDock();
      this.buildRunHud();
      this.buildTitleOverlay();
      this.resultOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(60).setVisible(false);
      this.trialSelectOverlay = this.add.container(0, 0).setScrollFactor(0).setDepth(65).setVisible(false);
      if (this.input.keyboard) {
        this.spaceKey = this.input.keyboard.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(import_phaser4.default.Input.Keyboard.KeyCodes.ENTER);
      }
      this.input.on("pointermove", (p) => {
        if (this.dragGhostSprite && this.draggingItem) {
          this.dragGhostSprite.setPosition(p.x, p.y);
        }
      });
      this.input.on("pointerup", (p) => {
        if (this.draggingItem) {
          this.finishDragDrop(p.x, p.y);
        }
        if (this.phase === "running") {
          this.isStabilizing = false;
        }
      });
      this.input.on("pointerdown", (p) => {
        this.audio.unlockAndStartBgm();
        if (this.phase === "running" && p.y > 105) {
          this.isStabilizing = true;
        }
      });
      this.applyLayout(this.viewW, this.viewH);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.unsubscribeAutoSave();
        this.audio.destroy();
      });
      this.loadTrial(0, true);
      this.setPhase("title");
      loadSaveData().then((loaded) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateMuteLabel();
        this.recomputeTotalScore();
        this.rebuildAssemblyDock();
        this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      });
      this.registerGameHandle();
    }
    getCurrentTrial() {
      return TRIALS[this.trialIndex] ?? TRIALS[0];
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.topLeftPlate = this.add.graphics();
      this.trialTitleText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: "#ffdd88"
      });
      this.trialGoalText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#f5efe6"
      });
      this.equationPlate = this.add.graphics();
      this.equationText = this.add.text(0, 0, "F = 500 N  \xF7  m = 200 kg  =  2.5 m/s\xB2", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.equationStatusText = this.add.text(0, 0, "CALIBRATING", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#ffd166"
      }).setOrigin(0.5);
      this.gDial = new GForceDial(this, 0, 0, 52);
      this.trialsBtn = this.add.text(0, 0, "TRIALS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#fff6e0",
        backgroundColor: "#3a2b20",
        padding: { x: 10, y: 6 }
      }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
      this.trialsBtn.on("pointerdown", () => {
        if (this.phase === "assembly" || this.phase === "result") {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_snap", 0.45, 1.2);
          this.showTrialSelectOverlay();
        }
      });
      this.muteBtn = this.add.text(0, 0, "SFX ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#fff6e0",
        backgroundColor: "#3a2b20",
        padding: { x: 10, y: 6 }
      }).setOrigin(1, 0).setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.saveData.muted = next;
        persistSaveData(this.saveData);
        this.updateMuteLabel();
      });
      this.hudContainer.add([
        this.topLeftPlate,
        this.trialTitleText,
        this.trialGoalText,
        this.equationPlate,
        this.equationText,
        this.equationStatusText,
        this.gDial,
        this.trialsBtn,
        this.muteBtn
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    updateMuteLabel() {
      if (this.muteBtn) {
        this.muteBtn.setText(this.audio.isMuted() ? "MUTED" : "SFX ON");
      }
    }
    buildAssemblyDock() {
      this.dockContainer = this.add.container(0, 0).setDepth(32);
      this.hintBannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#ffecc4",
        backgroundColor: "#1f1814dd",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5);
      this.launchBtnContainer = this.add.container(0, 0);
      this.launchBtnBg = this.add.graphics();
      this.launchBtnText = this.add.text(0, 0, "LAUNCH\nSLED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        color: "#ffffff",
        align: "center"
      }).setOrigin(0.5);
      this.launchBtnContainer.add([this.launchBtnBg, this.launchBtnText]);
      this.launchBtnContainer.setSize(124, 72);
      this.launchBtnContainer.setInteractive({ useHandCursor: true });
      this.launchBtnContainer.on("pointerdown", () => {
        if (this.phase === "assembly") {
          this.audio.unlockAndStartBgm();
          this.launchRun();
        }
      });
      this.dockContainer.add([this.hintBannerText, this.launchBtnContainer]);
      this.dockContainer.setScrollFactor(0, 0, true);
      this.rebuildAssemblyDock();
    }
    rebuildAssemblyDock() {
      const keep = /* @__PURE__ */ new Set([this.hintBannerText, this.launchBtnContainer]);
      for (const child of [...this.dockContainer.list]) {
        if (!keep.has(child)) {
          child.destroy();
        }
      }
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480 || w < 900;
      const dockH = compact ? 104 : 122;
      const dockY = h - dockH;
      const plate = this.add.graphics();
      plate.fillStyle(1774866, 0.92);
      plate.fillRoundedRect(12, dockY, w - 24, dockH - 8, 12);
      plate.lineStyle(2, 13081694, 0.85);
      plate.strokeRoundedRect(12, dockY, w - 24, dockH - 8, 12);
      this.dockContainer.addAt(plate, 0);
      this.hintBannerText.setPosition(w / 2, dockY - 16);
      this.hintBannerText.setFontSize(compact ? "12px" : "13px");
      const leftX = 24;
      const frameTitle = this.add.text(leftX, dockY + 8, "CHASSIS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#c79c5e"
      });
      this.dockContainer.add(frameTitle);
      const frameBtnW = compact ? 86 : 102;
      const frameBtnH = compact ? 22 : 25;
      FRAMES.forEach((f, idx) => {
        const unlocked = this.saveData.unlockedFrames.includes(f.id);
        const selected = this.sledConfig.frameId === f.id;
        const fy = dockY + 25 + idx * (frameBtnH + 4);
        const bg = this.add.graphics();
        bg.fillStyle(selected ? 14248743 : unlocked ? 3352866 : 2235674, 1);
        bg.fillRoundedRect(leftX, fy, frameBtnW, frameBtnH, 6);
        bg.lineStyle(1.5, selected ? 16765286 : unlocked ? 8021328 : 4471347, 1);
        bg.strokeRoundedRect(leftX, fy, frameBtnW, frameBtnH, 6);
        const label = this.add.text(leftX + frameBtnW / 2, fy + frameBtnH / 2, unlocked ? f.shortName : `LOCK T${f.unlockTrialIndex}`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: unlocked ? "#fff6e0" : "#776c62"
        }).setOrigin(0.5);
        this.dockContainer.add([bg, label]);
        if (unlocked) {
          const hit = this.add.rectangle(leftX + frameBtnW / 2, fy + frameBtnH / 2, frameBtnW, frameBtnH, 0, 0).setInteractive({ useHandCursor: true });
          hit.on("pointerdown", () => {
            this.audio.unlockAndStartBgm();
            this.selectFrame(f.id);
          });
          this.dockContainer.add(hit);
        }
      });
      const launchW = compact ? 104 : 126;
      const launchH = compact ? 74 : 84;
      this.launchBtnContainer.setPosition(w - 22 - launchW / 2, dockY + (dockH - 8) / 2);
      this.launchBtnContainer.setSize(launchW, launchH);
      this.redrawLaunchButton();
      const cardsStartX = leftX + frameBtnW + 14;
      const cardsEndX = w - 22 - launchW - 14;
      const availW = Math.max(300, cardsEndX - cardsStartX);
      const totalCards = THRUSTERS.length + CARGOS.length;
      const gap = compact ? 6 : 10;
      const cardW = Math.min(compact ? 78 : 100, Math.floor((availW - gap * (totalCards - 1) - 16) / totalCards));
      const cardH = compact ? 74 : 84;
      const cardY = dockY + (dockH - 8 - cardH) / 2 + 5;
      const thrustHeader = this.add.text(cardsStartX, dockY + 6, "THRUSTERS (+FORCE N)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#ff9f43"
      });
      this.dockContainer.add(thrustHeader);
      let cx = cardsStartX;
      THRUSTERS.forEach((thr) => {
        const unlocked = this.saveData.unlockedThrusters.includes(thr.id);
        this.createPartCard(cx, cardY, cardW, cardH, "thruster", thr.id, thr.shortName, thr.textureKey, thr.tint, unlocked, thr.unlockTrialIndex, 16752451);
        cx += cardW + gap;
      });
      cx += 10;
      const cargoHeader = this.add.text(cx, dockY + 6, "CARGO (+MASS kg)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        color: "#54d2d2"
      });
      this.dockContainer.add(cargoHeader);
      CARGOS.forEach((crg) => {
        this.createPartCard(cx, cardY, cardW, cardH, "cargo", crg.id, crg.shortName, crg.textureKey, crg.tint, true, 0, 5558994);
        cx += cardW + gap;
      });
      this.dockContainer.setScrollFactor(0, 0, true);
    }
    createPartCard(x, y, w, h, kind, id, label, textureKey, tint, unlocked, unlockTrialIndex, accentColor) {
      const bg = this.add.graphics();
      bg.fillStyle(unlocked ? 2827037 : 1972502, 1);
      bg.fillRoundedRect(x, y, w, h, 8);
      bg.lineStyle(1.5, unlocked ? accentColor : 4866104, unlocked ? 0.85 : 0.5);
      bg.strokeRoundedRect(x, y, w, h, 8);
      const icon = this.add.image(x + w / 2, y + h * 0.4, textureKey).setOrigin(0.5).setAlpha(unlocked ? 1 : 0.28);
      const maxIconDim = Math.min(w - 14, h * 0.52);
      const scale = Math.min(maxIconDim / icon.width, maxIconDim / icon.height);
      icon.setScale(scale);
      if (tint !== void 0) icon.setTint(tint);
      const txt = this.add.text(x + w / 2, y + h - 14, unlocked ? label : `TRIAL ${unlockTrialIndex}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: w < 82 ? "11px" : "12px",
        color: unlocked ? "#fff6e0" : "#85786c"
      }).setOrigin(0.5);
      this.dockContainer.add([bg, icon, txt]);
      if (unlocked) {
        const hit = this.add.rectangle(x + w / 2, y + h / 2, w, h, 0, 0).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", (p) => {
          if (this.phase !== "assembly") return;
          this.audio.unlockAndStartBgm();
          this.draggingItem = { kind, id };
          if (this.dragGhostSprite) this.dragGhostSprite.destroy();
          this.dragGhostSprite = this.add.image(p.x, p.y, textureKey).setScale(scale * 1.15).setAlpha(0.82).setScrollFactor(0).setDepth(80);
          if (tint !== void 0) this.dragGhostSprite.setTint(tint);
        });
        this.dockContainer.add(hit);
      }
    }
    finishDragDrop(px, py) {
      const item = this.draggingItem;
      this.draggingItem = null;
      if (this.dragGhostSprite) {
        this.dragGhostSprite.destroy();
        this.dragGhostSprite = void 0;
      }
      if (!item || this.phase !== "assembly") return;
      const frame = getFrameById(this.sledConfig.frameId);
      if (item.kind === "thruster") {
        let emptyIdx = this.sledConfig.thrusterIds.findIndex((t, i) => i < frame.thrusterSlots && !t);
        if (emptyIdx === -1) {
          emptyIdx = frame.thrusterSlots - 1;
        }
        this.sledConfig.thrusterIds[emptyIdx] = item.id;
        this.audio.playSfx("sfx_snap", 0.65, 1 + emptyIdx * 0.08);
        this.tweens.add({
          targets: this.sledContainer,
          y: this.railY + 3,
          duration: 60,
          yoyo: true
        });
      } else {
        let emptyIdx = this.sledConfig.cargoIds.findIndex((c, i) => i < frame.cargoSlots && !c);
        if (emptyIdx === -1) {
          emptyIdx = frame.cargoSlots - 1;
        }
        this.sledConfig.cargoIds[emptyIdx] = item.id;
        this.audio.playSfx("sfx_snap", 0.65, 0.85 + emptyIdx * 0.05);
        this.tweens.add({
          targets: this.sledContainer,
          y: this.railY + 4,
          duration: 70,
          yoyo: true
        });
      }
      void px;
      void py;
      this.refreshSledVisuals();
      this.updateAssemblyTelemetry();
    }
    selectFrame(frameId) {
      if (this.sledConfig.frameId === frameId) return;
      const frame = getFrameById(frameId);
      this.sledConfig.frameId = frameId;
      while (this.sledConfig.thrusterIds.length < frame.thrusterSlots) {
        this.sledConfig.thrusterIds.push(null);
      }
      while (this.sledConfig.cargoIds.length < frame.cargoSlots) {
        this.sledConfig.cargoIds.push(null);
      }
      this.sledConfig.thrusterIds = this.sledConfig.thrusterIds.slice(0, frame.thrusterSlots);
      this.sledConfig.cargoIds = this.sledConfig.cargoIds.slice(0, frame.cargoSlots);
      this.audio.playSfx("sfx_snap", 0.7, 0.8);
      this.rebuildAssemblyDock();
      this.refreshSledVisuals();
      this.updateAssemblyTelemetry();
    }
    redrawLaunchButton() {
      const summary = computePhysicsSummary(this.sledConfig, this.getCurrentTrial());
      const w = this.launchBtnContainer.width || 120;
      const h = this.launchBtnContainer.height || 80;
      const g = this.launchBtnBg;
      g.clear();
      const hasThrust = summary.totalForceN > 0;
      const bgColor = !hasThrust ? 5589312 : summary.overGLimit ? 12597547 : summary.inTargetWindow ? 2600544 : 14248743;
      const borderColor = !hasThrust ? 8747116 : summary.overGLimit ? 16742005 : 16771751;
      g.fillStyle(bgColor, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(2.5, borderColor, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.launchBtnText.setText(
        !hasThrust ? "ADD\nTHRUST" : summary.overGLimit ? "OVER G!\nLAUNCH?" : "PULL\nLEVER"
      );
    }
    buildRunHud() {
      this.runHudContainer = this.add.container(0, 0).setDepth(34).setVisible(false);
      this.runProgressBg = this.add.rectangle(0, 0, 320, 14, 1774866, 0.85).setOrigin(0.5);
      this.runProgressFill = this.add.rectangle(0, 0, 4, 10, 15965202, 1).setOrigin(0, 0.5);
      this.runProgressText = this.add.text(0, 0, "0 m / 320 m", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fff6e0",
        stroke: "#1b1512",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.mirageBadge = this.add.text(0, 0, "OPTICAL MIRAGE ZONE \u2014 TRUST YOUR DIALS!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#1b1512",
        backgroundColor: "#ffdd59",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5).setVisible(false);
      this.stabilizeBtn = this.add.container(0, 0);
      this.stabilizeBtnBg = this.add.graphics();
      this.stabilizeBtnLabel = this.add.text(0, 0, "HOLD STABILIZE\n(SPACE / HOLD)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        color: "#e8fbff",
        align: "center"
      }).setOrigin(0.5);
      this.stabilizeBtn.add([this.stabilizeBtnBg, this.stabilizeBtnLabel]);
      this.stabilizeBtn.setSize(166, 56);
      this.stabilizeBtn.setInteractive({ useHandCursor: true });
      this.stabilizeBtn.on("pointerdown", () => {
        if (this.phase === "running") this.isStabilizing = true;
      });
      this.stabilizeBtn.on("pointerup", () => {
        this.isStabilizing = false;
      });
      this.stabilizeBtn.on("pointerout", () => {
        this.isStabilizing = false;
      });
      this.runHudContainer.add([
        this.runProgressBg,
        this.runProgressFill,
        this.runProgressText,
        this.mirageBadge,
        this.stabilizeBtn
      ]);
      this.runHudContainer.setScrollFactor(0, 0, true);
    }
    redrawStabilizeButton() {
      const g = this.stabilizeBtnBg;
      g.clear();
      const w = 166;
      const h = 56;
      g.fillStyle(this.isStabilizing ? 1482885 : 1780532, 0.92);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(2, this.isStabilizing ? 5631940 : 5107434, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(55);
      const w = this.viewW;
      const h = this.viewH;
      const bannerBg = this.add.graphics();
      const bw = Math.min(540, w - 32);
      const bh = h < 480 ? 190 : 230;
      const bx = w / 2 - bw / 2;
      const by = h < 480 ? 22 : Math.max(36, h * 0.12);
      bannerBg.fillStyle(1774608, 0.86);
      bannerBg.fillRoundedRect(bx, by, bw, bh, 16);
      bannerBg.lineStyle(3, 15247433, 0.95);
      bannerBg.strokeRoundedRect(bx, by, bw, bh, 16);
      const tag = this.add.text(w / 2, by + 26, "NEWTON'S SECOND LAW  \u2022  F_net = m \xB7 a", {
        fontFamily: "SpaceMono, monospace",
        fontSize: h < 480 ? "12px" : "14px",
        color: "#f5b041"
      }).setOrigin(0.5);
      const title = this.add.text(w / 2, by + (h < 480 ? 64 : 74), "DESERT ROCKET LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: h < 480 ? "34px" : "44px",
        color: "#fff6e0",
        stroke: "#2c180c",
        strokeThickness: 5
      }).setOrigin(0.5);
      const desc = this.add.text(
        w / 2,
        by + (h < 480 ? 104 : 122),
        "Snap thrusters & cargo crates to hit exact target accelerations\nwithout snapping the fragile gyroscope payload!",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: h < 480 ? "13px" : "15px",
          color: "#e5d5bc",
          align: "center"
        }
      ).setOrigin(0.5);
      const btnW = 210;
      const btnH = 50;
      const btnY = by + bh - 38;
      const btnGfx = this.add.graphics();
      btnGfx.fillStyle(14239782, 1);
      btnGfx.fillRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      btnGfx.lineStyle(2.5, 16768392, 1);
      btnGfx.strokeRoundedRect(w / 2 - btnW / 2, btnY - btnH / 2, btnW, btnH, 10);
      const btnTxt = this.add.text(w / 2, btnY, "START LAB", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "21px",
        color: "#ffffff"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(w / 2, btnY, btnW, btnH, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        this.startFromTitle();
      });
      this.titleOverlay.add([bannerBg, tag, title, desc, btnGfx, btnTxt, hit]);
      this.titleOverlay.setScrollFactor(0, 0, true);
    }
    startFromTitle() {
      if (this.phase !== "title") return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("sfx_lever", 0.6);
      this.setPhase("assembly");
    }
    setPhase(next) {
      this.phase = next;
      this.titleOverlay.setVisible(next === "title");
      this.hudContainer.setVisible(next !== "title");
      this.dockContainer.setVisible(next === "assembly");
      this.runHudContainer.setVisible(next === "running");
      this.leverPromptText.setVisible(next === "assembly");
      if (next !== "result") {
        this.resultOverlay.setVisible(false);
      }
      if (next !== "assembly") {
        this.trialSelectOverlay.setVisible(false);
      }
      if (next === "assembly" || next === "title") {
        this.audio.stopRocketRoar();
        this.resetSledToLaunchPad();
      }
      this.syncGameHandleState();
    }
    loadTrial(index, keepConfig = false) {
      this.trialIndex = import_phaser4.default.Math.Clamp(index, 0, TRIALS.length - 1);
      const trial = this.getCurrentTrial();
      if (!keepConfig) {
        const frame = getFrameById(this.sledConfig.frameId);
        this.sledConfig.thrusterIds = Array.from(
          { length: frame.thrusterSlots },
          (_, i) => i === 0 ? "std_500" : null
        );
        this.sledConfig.cargoIds = Array.from({ length: frame.cargoSlots }, () => null);
      }
      this.buildTrackWorld(trial);
      this.resetSledToLaunchPad();
      this.refreshSledVisuals();
      this.updateAssemblyTelemetry();
      this.rebuildAssemblyDock();
    }
    buildTrackWorld(trial) {
      this.trackMarkersGroup.removeAll(true);
      this.finishGantryContainer.removeAll(true);
      for (const dd of this.worldDustDevils) dd.sprite.destroy();
      for (const m of this.worldMirages) m.gfx.destroy();
      this.worldDustDevils = [];
      this.worldMirages = [];
      for (let m = 50; m < trial.trackLengthM; m += 50) {
        const wx = SLED_LAUNCH_X + m * PX_PER_METER;
        const post = this.add.rectangle(wx, this.railY - 22, 5, 44, 3878178).setOrigin(0.5, 1);
        const sign = this.add.rectangle(wx, this.railY - 52, 54, 22, 16314073).setStrokeStyle(2, 12597547);
        const lbl = this.add.text(wx, this.railY - 52, `${m}m`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#2c1d11"
        }).setOrigin(0.5);
        this.trackMarkersGroup.add([post, sign, lbl]);
      }
      for (const mz of trial.mirages) {
        const startX = SLED_LAUNCH_X + mz.startM * PX_PER_METER;
        const widthPx = (mz.endM - mz.startM) * PX_PER_METER;
        const gfx = this.add.graphics().setDepth(6);
        gfx.fillStyle(7664383, 0.14);
        gfx.fillRect(startX, this.railY - 120, widthPx, 130);
        gfx.lineStyle(2, 16771751, 0.55);
        gfx.strokeRect(startX, this.railY - 120, widthPx, 130);
        const tag = this.add.text(startX + widthPx / 2, this.railY - 134, "MIRAGE PATCH", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "13px",
          color: "#1b1512",
          backgroundColor: "#ffdd59cc",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        this.trackMarkersGroup.add(tag);
        this.worldMirages.push({
          startM: mz.startM,
          endM: mz.endM,
          opticalFactor: mz.opticalFactor,
          gfx
        });
      }
      for (const dz of trial.dustDevils) {
        const wx = SLED_LAUNCH_X + dz.positionM * PX_PER_METER;
        const sprite = this.add.image(wx, this.railY + 8, "dust_devil").setOrigin(0.5, 1).setScale(0.46).setAlpha(0.92).setDepth(16);
        this.worldDustDevils.push({
          positionM: dz.positionM,
          widthM: dz.widthM,
          intensity: dz.intensity,
          sprite,
          triggered: false
        });
      }
      const finishX = SLED_LAUNCH_X + trial.trackLengthM * PX_PER_METER;
      const leftPillar = this.add.rectangle(finishX - 18, this.railY + 8, 14, 210, 3813934).setOrigin(0.5, 1);
      const rightPillar = this.add.rectangle(finishX + 18, this.railY + 8, 14, 210, 3813934).setOrigin(0.5, 1);
      const beam = this.add.rectangle(finishX, this.railY - 186, 176, 48, 1446416).setStrokeStyle(3, 15247433);
      const checker = this.add.rectangle(finishX, this.railY - 156, 176, 8, 14239782);
      this.finishLedText = this.add.text(finishX, this.railY - 186, `FINISH ${trial.trackLengthM}m`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#2ecc71"
      }).setOrigin(0.5);
      this.finishGantryContainer.add([leftPillar, rightPillar, beam, checker, this.finishLedText]);
      this.redrawGhostTrail(trial);
    }
    redrawGhostTrail(trial) {
      this.ghostTrailGfx.clear();
      const rec = this.saveData.records[trial.id];
      if (!rec || !rec.ghost || rec.ghost.length < 2) {
        this.ghostContainer.setVisible(false);
        return;
      }
      this.ghostTrailGfx.lineStyle(2, 5107434, 0.35);
      for (let i = 0; i < rec.ghost.length - 1; i += 2) {
        const x1 = SLED_LAUNCH_X + rec.ghost[i].xM * PX_PER_METER;
        const x2 = SLED_LAUNCH_X + rec.ghost[i + 1].xM * PX_PER_METER;
        this.ghostTrailGfx.beginPath();
        this.ghostTrailGfx.moveTo(x1, this.railY - 20);
        this.ghostTrailGfx.lineTo(x2, this.railY - 20);
        this.ghostTrailGfx.strokePath();
      }
    }
    resetSledToLaunchPad() {
      this.sledDistM = 0;
      this.sledVelMs = 0;
      this.sledAccelMs2 = 0;
      this.sledLiftY = 0;
      this.sledLiftVy = 0;
      this.runTime = 0;
      this.peakG = 0;
      this.cratesLost = 0;
      this.sensorSnappedAt = "none";
      this.finishedTrack = false;
      this.isStabilizing = false;
      this.inMirageOpticalFactor = 1;
      this.currentGhostLog = [];
      this.ghostSampleTimer = 0;
      for (const fc of this.flyingCrates) fc.sprite.destroy();
      this.flyingCrates = [];
      this.sparkParticles = [];
      this.sparkGfx.clear();
      this.exhaustGfx.clear();
      this.downforceGfx.clear();
      for (const dd of this.worldDustDevils) {
        dd.triggered = false;
      }
      this.sledContainer.setPosition(SLED_LAUNCH_X, this.railY);
      this.sledContainer.setRotation(0);
      this.sensorSprite.setTexture("sensor_payload");
      this.leverSprite.setRotation(0);
      this.cameras.main.scrollX = 0;
      this.skyTile.tilePositionX = 0;
      this.trackTile.tilePositionX = 0;
      this.ghostContainer.setVisible(false);
    }
    refreshSledVisuals() {
      const frame = getFrameById(this.sledConfig.frameId);
      this.sledBodySprite.setTexture(frame.textureKey);
      this.ghostSledSprite.setTexture(frame.textureKey);
      for (const obj of this.slotVisuals) obj.destroy();
      for (const ts of this.thrusterSprites) ts?.destroy();
      for (const cs of this.cargoSprites) cs?.destroy();
      this.slotVisuals = [];
      this.thrusterSprites = [];
      this.cargoSprites = [];
      const thrusterYOffsets = frame.thrusterSlots === 2 ? [-26, -4] : [-38, -18, 2];
      for (let i = 0; i < frame.thrusterSlots; i++) {
        const tx = -124;
        const ty = thrusterYOffsets[i];
        const tid = this.sledConfig.thrusterIds[i];
        if (this.phase === "assembly") {
          const slotGfx = this.add.graphics();
          slotGfx.lineStyle(2, tid ? 16752451 : 16771751, tid ? 0.45 : 0.85);
          slotGfx.strokeRoundedRect(tx - 32, ty - 13, 56, 26, 5);
          this.sledContainer.addAt(slotGfx, 0);
          this.slotVisuals.push(slotGfx);
        }
        if (tid) {
          const spec = getThrusterById(tid);
          if (spec) {
            const spr = this.add.image(tx - 4, ty, spec.textureKey).setOrigin(0.5).setScale(0.24).setInteractive({ useHandCursor: true });
            if (spec.tint !== void 0) spr.setTint(spec.tint);
            spr.on("pointerdown", () => {
              if (this.phase !== "assembly") return;
              this.audio.unlockAndStartBgm();
              this.sledConfig.thrusterIds[i] = null;
              this.audio.playSfx("sfx_remove", 0.6);
              this.refreshSledVisuals();
              this.updateAssemblyTelemetry();
            });
            this.sledContainer.addAt(spr, 0);
            this.thrusterSprites.push(spr);
          } else {
            this.thrusterSprites.push(null);
          }
        } else {
          this.thrusterSprites.push(null);
        }
      }
      this.sensorSprite.setPosition(34, -26);
      const cargoStartX = -62;
      const cargoSpacing = frame.cargoSlots === 4 ? 26 : 34;
      for (let i = 0; i < frame.cargoSlots; i++) {
        const cx = cargoStartX + i * cargoSpacing;
        const cy = -26;
        const cid = this.sledConfig.cargoIds[i];
        if (this.phase === "assembly") {
          const slotGfx = this.add.graphics();
          slotGfx.lineStyle(2, cid ? 5558994 : 10090212, cid ? 0.4 : 0.85);
          slotGfx.strokeRoundedRect(cx - 14, cy - 30, 28, 28, 4);
          this.sledContainer.add(slotGfx);
          this.slotVisuals.push(slotGfx);
        }
        if (cid) {
          const spec = getCargoById(cid);
          if (spec) {
            const spr = this.add.image(cx, cy + 2, spec.textureKey).setOrigin(0.5, 1).setScale(0.145 * (spec.scale ?? 1)).setInteractive({ useHandCursor: true });
            if (spec.tint !== void 0) spr.setTint(spec.tint);
            spr.on("pointerdown", () => {
              if (this.phase !== "assembly") return;
              this.audio.unlockAndStartBgm();
              this.sledConfig.cargoIds[i] = null;
              this.audio.playSfx("sfx_remove", 0.6);
              this.refreshSledVisuals();
              this.updateAssemblyTelemetry();
            });
            this.sledContainer.add(spr);
            this.cargoSprites.push(spr);
          } else {
            this.cargoSprites.push(null);
          }
        } else {
          this.cargoSprites.push(null);
        }
      }
    }
    updateAssemblyTelemetry() {
      const trial = this.getCurrentTrial();
      const summary = computePhysicsSummary(this.sledConfig, trial);
      this.trialTitleText.setText(trial.title);
      const minMassStr = trial.minTotalMassKg ? `  |  MIN MASS: ${trial.minTotalMassKg} kg` : "";
      this.trialGoalText.setText(
        `TARGET a: ${trial.targetAccelMs2.toFixed(2)} \xB1${trial.toleranceMs2.toFixed(2)} m/s\xB2  |  MAX G: ${trial.maxGLimit.toFixed(2)} G${minMassStr}`
      );
      this.equationText.setText(
        `F = ${summary.totalForceN} N  \xF7  m = ${summary.totalMassKg} kg  =  a = ${summary.accelMs2.toFixed(2)} m/s\xB2`
      );
      if (summary.totalForceN === 0) {
        this.equationStatusText.setText("SNAP A THRUSTER TO ADD FORCE").setColor("#ffd166");
      } else if (summary.overGLimit) {
        this.equationStatusText.setText("WARNING: G-LIMIT EXCEEDED! SENSOR WILL SNAP!").setColor("#ff5c5c");
        if (this.phase === "assembly") {
          this.audio.playSfx("sfx_alarm", 0.45);
        }
      } else if (!summary.meetsMinMass) {
        this.equationStatusText.setText(`ADD CARGO: NEED >= ${trial.minTotalMassKg} kg TOTAL MASS`).setColor("#ff9f43");
      } else if (summary.inTargetWindow) {
        this.equationStatusText.setText("CALIBRATION IN TARGET WINDOW \u2014 READY TO LAUNCH!").setColor("#2ecc71");
      } else if (summary.accelMs2 < trial.targetAccelMs2) {
        this.equationStatusText.setText("ACCEL TOO LOW \u2014 ADD THRUST OR REMOVE MASS").setColor("#74b9ff");
      } else {
        this.equationStatusText.setText("ACCEL TOO HIGH \u2014 ADD MASS OR REDUCE THRUST").setColor("#ff9f43");
      }
      this.hintBannerText.setText(trial.hint);
      this.gDial.setDialState({
        currentG: summary.gForce,
        currentAccelMs2: summary.accelMs2,
        targetAccelMs2: trial.targetAccelMs2,
        toleranceMs2: trial.toleranceMs2,
        maxGLimit: trial.maxGLimit,
        alarmActive: summary.overGLimit
      });
      this.redrawLaunchButton();
      this.syncGameHandleState();
    }
    launchRun() {
      if (this.phase !== "assembly") return;
      const trial = this.getCurrentTrial();
      const summary = computePhysicsSummary(this.sledConfig, trial);
      if (summary.totalForceN <= 0) {
        this.audio.playSfx("sfx_fail", 0.5);
        this.tweens.add({
          targets: this.equationText,
          scaleX: 1.08,
          scaleY: 1.08,
          duration: 90,
          yoyo: true
        });
        return;
      }
      this.audio.playSfx("sfx_lever", 0.75);
      this.tweens.add({
        targets: this.leverSprite,
        rotation: 0.45,
        duration: 160,
        ease: "Back.easeOut"
      });
      this.currentForceN = summary.totalForceN;
      this.currentMassKg = summary.totalMassKg;
      this.sledAccelMs2 = summary.accelMs2;
      this.peakG = summary.gForce;
      this.activeCargoIndices = [];
      this.sledConfig.cargoIds.forEach((cid, idx) => {
        if (cid) this.activeCargoIndices.push(idx);
      });
      this.setPhase("running");
      this.refreshSledVisuals();
      this.redrawStabilizeButton();
      const rec = this.saveData.records[trial.id];
      if (rec && rec.ghost && rec.ghost.length > 0) {
        this.ghostContainer.setVisible(true);
        this.ghostContainer.setPosition(SLED_LAUNCH_X, this.railY);
      }
      if (summary.overGLimit) {
        this.triggerSensorSnap("launch");
        return;
      }
      this.audio.startRocketRoar(Math.min(1, this.currentForceN / 3e3));
      this.currentGhostLog = [{ t: 0, xM: 0 }];
    }
    triggerSensorSnap(when) {
      this.sensorSnappedAt = when;
      this.snapAbortTimer = 1.25;
      this.sensorSprite.setTexture("sensor_broken");
      this.audio.stopRocketRoar();
      this.audio.playSfx("sfx_alarm", 0.75);
      this.audio.playSfx("sfx_snap_glass", 0.85);
      this.cameras.main.shake(280, 0.012);
      const sx = this.sledContainer.x + 48;
      const sy = this.sledContainer.y - 46;
      for (let i = 0; i < 24; i++) {
        const ang = import_phaser4.default.Math.FloatBetween(-Math.PI, 0);
        const spd = import_phaser4.default.Math.FloatBetween(80, 290);
        this.sparkParticles.push({
          x: sx,
          y: sy,
          vx: Math.cos(ang) * spd + this.sledVelMs * 5,
          vy: Math.sin(ang) * spd - 40,
          life: import_phaser4.default.Math.FloatBetween(0.35, 0.85),
          color: i % 2 === 0 ? 16765286 : 16735324
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      if (this.paused) return;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      this.gDial.tick(dt);
      this.drawHeatWaves();
      if (this.spaceKey && import_phaser4.default.Input.Keyboard.JustDown(this.spaceKey)) {
        if (this.phase === "title") {
          this.startFromTitle();
          return;
        } else if (this.phase === "assembly") {
          this.audio.unlockAndStartBgm();
          this.launchRun();
          return;
        }
      }
      if (this.enterKey && import_phaser4.default.Input.Keyboard.JustDown(this.enterKey)) {
        if (this.phase === "title") {
          this.startFromTitle();
          return;
        }
      }
      if (this.phase === "running") {
        if (this.spaceKey) {
          if (this.spaceKey.isDown) {
            this.isStabilizing = true;
          } else if (!this.input.activePointer.isDown) {
            this.isStabilizing = false;
          }
        }
        this.stepRunningPhase(dt);
      } else {
        this.leverPromptText.y = this.railY - 94 + Math.sin(this.simTime * 4) * 3;
      }
      this.stepSparksAndDebris(dt);
      this.syncGameHandleState();
    }
    stepRunningPhase(dt) {
      const trial = this.getCurrentTrial();
      const frame = getFrameById(this.sledConfig.frameId);
      for (const dd of this.worldDustDevils) {
        dd.sprite.scaleX = 0.46 * (1 + 0.08 * Math.sin(this.simTime * 11 + dd.positionM));
        dd.sprite.rotation = Math.sin(this.simTime * 9 + dd.positionM) * 0.06;
      }
      if (this.sensorSnappedAt !== "none") {
        this.snapAbortTimer -= dt;
        this.sledVelMs = Math.max(0, this.sledVelMs - 14 * dt);
        this.sledDistM += this.sledVelMs * dt;
        this.updateSledAndCamera();
        this.exhaustGfx.clear();
        this.downforceGfx.clear();
        if (this.snapAbortTimer <= 0) {
          this.concludeRun();
        }
        return;
      }
      if (this.finishedTrack) {
        this.finishHoldTimer -= dt;
        this.sledVelMs = Math.max(0, this.sledVelMs * (1 - dt * 2.4));
        this.sledDistM += this.sledVelMs * dt;
        this.updateSledAndCamera();
        this.exhaustGfx.clear();
        this.downforceGfx.clear();
        if (this.finishHoldTimer <= 0) {
          this.concludeRun();
        }
        return;
      }
      this.runTime += dt;
      this.sledAccelMs2 = this.currentMassKg > 0 ? this.currentForceN / this.currentMassKg : 0;
      const currentG = this.sledAccelMs2 / GRAVITY_MS2;
      if (currentG > this.peakG) this.peakG = currentG;
      if (this.sledAccelMs2 > trial.maxGLimit * GRAVITY_MS2 + 0.01) {
        this.triggerSensorSnap("midrun");
        return;
      }
      this.sledVelMs += this.sledAccelMs2 * dt;
      this.sledDistM += this.sledVelMs * dt;
      this.ghostSampleTimer += dt;
      if (this.ghostSampleTimer >= 0.12) {
        this.ghostSampleTimer = 0;
        this.currentGhostLog.push({
          t: Math.round(this.runTime * 100) / 100,
          xM: Math.round(this.sledDistM * 10) / 10
        });
      }
      const rec = this.saveData.records[trial.id];
      if (rec && rec.ghost && rec.ghost.length > 0) {
        const gxM = interpolateGhostX(rec.ghost, this.runTime);
        if (gxM !== null) {
          this.ghostContainer.setPosition(SLED_LAUNCH_X + gxM * PX_PER_METER, this.railY);
        }
      }
      let optical = 1;
      for (const mz of this.worldMirages) {
        if (this.sledDistM >= mz.startM && this.sledDistM <= mz.endM) {
          optical = mz.opticalFactor;
          break;
        }
      }
      this.inMirageOpticalFactor = optical;
      this.mirageBadge.setVisible(Math.abs(optical - 1) > 0.05);
      for (const dd of this.worldDustDevils) {
        const dist = Math.abs(this.sledDistM - dd.positionM);
        if (dist < dd.widthM * 0.5 && !dd.triggered) {
          dd.triggered = true;
          this.audio.playSfx("sfx_dust_devil", 0.72);
          const stabilized = this.isStabilizing || frame.dustResistance >= 0.85;
          const liftImpulse = stabilized ? -65 : -195 * dd.intensity;
          this.sledLiftVy = liftImpulse;
          this.cameras.main.shake(180, stabilized ? 3e-3 : 8e-3);
          if (!stabilized && this.activeCargoIndices.length > 0 && frame.dustResistance < 0.8) {
            const scatterChance = 1 - frame.dustResistance;
            if (scatterChance > 0.35) {
              this.scatterOneCargoCrate();
            }
          }
        }
      }
      this.sledLiftVy += 520 * dt;
      this.sledLiftY += this.sledLiftVy * dt;
      if (this.sledLiftY > 0) {
        this.sledLiftY = 0;
        this.sledLiftVy = 0;
      }
      this.equationText.setText(
        `F = ${this.currentForceN} N  \xF7  m = ${this.currentMassKg} kg  =  a = ${this.sledAccelMs2.toFixed(2)} m/s\xB2`
      );
      const inWin = Math.abs(this.sledAccelMs2 - trial.targetAccelMs2) <= trial.toleranceMs2 + 0.01;
      this.equationStatusText.setText(inWin ? "ON TARGET \u2014 KEEP IT STEADY!" : "RUNNING TEST TRACK...").setColor(inWin ? "#2ecc71" : "#ffd166");
      const nearLimit = currentG > trial.maxGLimit * 0.9;
      if (nearLimit) {
        this.alarmBeepCooldown -= dt;
        if (this.alarmBeepCooldown <= 0) {
          this.alarmBeepCooldown = 0.55;
          this.audio.playSfx("sfx_alarm", 0.35);
        }
      }
      this.gDial.setDialState({
        currentG,
        currentAccelMs2: this.sledAccelMs2,
        targetAccelMs2: trial.targetAccelMs2,
        toleranceMs2: trial.toleranceMs2,
        maxGLimit: trial.maxGLimit,
        alarmActive: currentG > trial.maxGLimit
      });
      this.audio.updateRocketRoar(Math.min(1, this.sledVelMs / 65));
      this.redrawStabilizeButton();
      this.updateSledAndCamera();
      this.drawRocketExhaust();
      const frac = import_phaser4.default.Math.Clamp(this.sledDistM / trial.trackLengthM, 0, 1);
      this.runProgressFill.width = Math.max(4, Math.floor(316 * frac));
      this.runProgressText.setText(
        `${Math.min(trial.trackLengthM, Math.round(this.sledDistM))} m / ${trial.trackLengthM} m  \u2022  v = ${this.sledVelMs.toFixed(1)} m/s`
      );
      if (this.sledDistM >= trial.trackLengthM) {
        this.finishedTrack = true;
        this.finishHoldTimer = 0.95;
        this.currentGhostLog.push({
          t: Math.round(this.runTime * 100) / 100,
          xM: trial.trackLengthM
        });
        this.audio.stopRocketRoar();
        this.audio.playSfx("sfx_finish", 0.8);
        this.finishLedText.setText(`a = ${this.sledAccelMs2.toFixed(2)} m/s\xB2`);
        this.finishFlashRect.setAlpha(0.75);
        this.tweens.add({
          targets: this.finishFlashRect,
          alpha: 0,
          duration: 420,
          ease: "Cubic.easeOut"
        });
      }
    }
    scatterOneCargoCrate() {
      const slotIdx = this.activeCargoIndices.pop();
      if (slotIdx === void 0) return;
      const cid = this.sledConfig.cargoIds[slotIdx];
      const spec = cid ? getCargoById(cid) : void 0;
      if (!spec) return;
      this.currentMassKg = Math.max(50, this.currentMassKg - spec.massKg);
      this.cratesLost += 1;
      const spr = this.cargoSprites[slotIdx];
      if (spr) {
        const worldX = this.sledContainer.x + spr.x;
        const worldY = this.sledContainer.y + spr.y;
        spr.setVisible(false);
        const flying = this.add.image(worldX, worldY, spec.textureKey).setOrigin(0.5).setScale(spr.scaleX).setDepth(18);
        if (spec.tint !== void 0) flying.setTint(spec.tint);
        this.flyingCrates.push({
          sprite: flying,
          vx: this.sledVelMs * PX_PER_METER * 0.35 - 120,
          vy: -240,
          vrot: -4.5
        });
      }
    }
    updateSledAndCamera() {
      const worldX = SLED_LAUNCH_X + this.sledDistM * PX_PER_METER;
      this.sledContainer.setPosition(worldX, this.railY + this.sledLiftY);
      this.sledContainer.setRotation(import_phaser4.default.Math.Clamp(this.sledLiftVy * 5e-4, -0.14, 0.08));
      const targetCamX = Math.max(0, worldX - this.viewW * 0.3);
      this.cameras.main.scrollX = targetCamX;
      const mirageFactor = this.inMirageOpticalFactor;
      this.skyTile.tilePositionX = targetCamX * 0.14 * mirageFactor;
      this.trackTile.tilePositionX = targetCamX * mirageFactor;
    }
    drawRocketExhaust() {
      const g = this.exhaustGfx;
      g.clear();
      const frame = getFrameById(this.sledConfig.frameId);
      const thrusterYOffsets = frame.thrusterSlots === 2 ? [-26, -4] : [-38, -18, 2];
      for (let i = 0; i < frame.thrusterSlots; i++) {
        const tid = this.sledConfig.thrusterIds[i];
        if (!tid) continue;
        const spec = getThrusterById(tid);
        if (!spec) continue;
        const fx = this.sledContainer.x - 146;
        const fy = this.sledContainer.y + thrusterYOffsets[i];
        const len = 54 + spec.forceN / 500 * 34 + Math.sin(this.simTime * 52 + i * 2) * 16;
        g.fillStyle(15087895, 0.55);
        g.fillTriangle(fx + 4, fy - 16, fx + 4, fy + 16, fx - len * 1.18, fy);
        g.fillStyle(16747546, 0.9);
        g.fillTriangle(fx + 2, fy - 12, fx + 2, fy + 12, fx - len, fy);
        g.fillStyle(16775096, 0.98);
        g.fillTriangle(fx, fy - 6, fx, fy + 6, fx - len * 0.6, fy);
      }
      if (Math.random() < 0.45 && this.sparkParticles.length < 40) {
        this.sparkParticles.push({
          x: this.sledContainer.x - 150,
          y: this.sledContainer.y - 12 + import_phaser4.default.Math.FloatBetween(-10, 12),
          vx: -import_phaser4.default.Math.FloatBetween(140, 320),
          vy: import_phaser4.default.Math.FloatBetween(-35, 25),
          life: import_phaser4.default.Math.FloatBetween(0.18, 0.38),
          color: Math.random() < 0.5 ? 16758578 : 16116694
        });
      }
      const dg = this.downforceGfx;
      dg.clear();
      if (this.isStabilizing) {
        const sx = this.sledContainer.x;
        const sy = this.sledContainer.y - 46;
        dg.fillStyle(5107434, 0.78);
        dg.fillTriangle(sx - 28, sy, sx - 12, sy, sx - 20, sy - 34 - Math.sin(this.simTime * 50) * 6);
        dg.fillTriangle(sx + 10, sy, sx + 26, sy, sx + 18, sy - 34 - Math.cos(this.simTime * 50) * 6);
      }
    }
    drawHeatWaves() {
      const g = this.heatWaveGfx;
      g.clear();
      const intensity = Math.abs(this.inMirageOpticalFactor - 1) > 0.05 ? 0.36 : 0.14;
      const waveCount = Math.abs(this.inMirageOpticalFactor - 1) > 0.05 ? 6 : 3;
      const baseY = this.railY - 50;
      g.lineStyle(2, 16775388, intensity);
      for (let i = 0; i < waveCount; i++) {
        const y = baseY - i * 18;
        g.beginPath();
        for (let x = 0; x <= this.viewW; x += 48) {
          const wy = y + Math.sin(x * 0.02 + this.simTime * (3.5 + i * 0.6) + i) * 4;
          if (x === 0) g.moveTo(x, wy);
          else g.lineTo(x, wy);
        }
        g.strokePath();
      }
    }
    stepSparksAndDebris(dt) {
      for (let i = this.flyingCrates.length - 1; i >= 0; i--) {
        const fc = this.flyingCrates[i];
        fc.vy += 680 * dt;
        fc.sprite.x += fc.vx * dt;
        fc.sprite.y += fc.vy * dt;
        fc.sprite.rotation += fc.vrot * dt;
        if (fc.sprite.y > this.railY + 80) {
          fc.sprite.destroy();
          this.flyingCrates.splice(i, 1);
        }
      }
      this.sparkGfx.clear();
      for (let i = this.sparkParticles.length - 1; i >= 0; i--) {
        const sp = this.sparkParticles[i];
        sp.life -= dt;
        if (sp.life <= 0) {
          this.sparkParticles.splice(i, 1);
          continue;
        }
        sp.vy += 520 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        this.sparkGfx.fillStyle(sp.color, import_phaser4.default.Math.Clamp(sp.life * 2, 0, 1));
        this.sparkGfx.fillCircle(sp.x, sp.y, 3.5);
      }
    }
    concludeRun() {
      const trial = this.getCurrentTrial();
      const avgAccel = this.runTime > 0.1 && this.finishedTrack ? 2 * trial.trackLengthM / (this.runTime * this.runTime) : this.sledAccelMs2;
      const result = gradeRun(
        trial,
        avgAccel,
        this.peakG,
        this.currentMassKg,
        this.currentForceN,
        this.runTime,
        this.cratesLost,
        this.sensorSnappedAt
      );
      const existing = this.saveData.records[trial.id];
      const err = Math.abs(result.measuredAccelMs2 - trial.targetAccelMs2);
      if (this.currentGhostLog.length > 2 && (!existing || result.passed && err < existing.bestErrorMs2)) {
        this.saveData.records[trial.id] = {
          stars: Math.max(existing?.stars ?? 0, result.stars),
          bestErrorMs2: err,
          bestAccelMs2: result.measuredAccelMs2,
          ghost: this.currentGhostLog
        };
      }
      if (result.passed) {
        if (trial.index + 1 > this.saveData.unlockedTrialMax && trial.index + 1 < TRIALS.length) {
          this.saveData.unlockedTrialMax = trial.index + 1;
        }
        let unlockedSomething = false;
        if (trial.unlocksThrusterId && !this.saveData.unlockedThrusters.includes(trial.unlocksThrusterId)) {
          this.saveData.unlockedThrusters.push(trial.unlocksThrusterId);
          unlockedSomething = true;
        }
        if (trial.unlocksFrameId && !this.saveData.unlockedFrames.includes(trial.unlocksFrameId)) {
          this.saveData.unlockedFrames.push(trial.unlocksFrameId);
          unlockedSomething = true;
        }
        if (unlockedSomething && trial.rewardText) {
          result.newUnlockText = trial.rewardText;
          this.audio.playSfx("sfx_blueprint", 0.8);
        }
        this.recomputeTotalScore();
        persistSaveData(this.saveData);
      } else {
        this.audio.playSfx("sfx_fail", 0.7);
      }
      this.setPhase("result");
      this.showResultOverlay(result);
    }
    recomputeTotalScore() {
      let stars = 0;
      for (const rec of Object.values(this.saveData.records)) {
        stars += rec.stars || 0;
      }
      this.totalScore = stars * 100;
    }
    showResultOverlay(result) {
      this.resultOverlay.removeAll(true);
      const trial = this.getCurrentTrial();
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480;
      const scrim = this.add.rectangle(0, 0, w, h, 985865, 0.58).setOrigin(0, 0);
      const pw = Math.min(540, w - 32);
      const ph = compact ? Math.min(340, h - 24) : 390;
      const px = w / 2 - pw / 2;
      const py = h / 2 - ph / 2;
      const card = this.add.graphics();
      card.fillStyle(1971987, 0.96);
      card.fillRoundedRect(px, py, pw, ph, 14);
      card.lineStyle(3, result.passed ? 3066993 : 15158332, 1);
      card.strokeRoundedRect(px, py, pw, ph, 14);
      const headerText = result.passed ? `TEST PASSED!  ${"\u2605".repeat(result.stars)}${"\u2606".repeat(3 - result.stars)}` : result.reason === "sensor_snapped_launch" || result.reason === "sensor_snapped_midrun" ? "SENSOR PAYLOAD SNAPPED!" : "CALIBRATION MISSED";
      const title = this.add.text(w / 2, py + 32, headerText, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "22px" : "28px",
        color: result.passed ? "#2ecc71" : "#ff5c5c"
      }).setOrigin(0.5);
      let diag = "";
      if (result.passed) {
        diag = `Precision telemetry verified! F_net = ${result.totalForceN} N \xF7 ${result.finalMassKg} kg = ${result.measuredAccelMs2.toFixed(2)} m/s\xB2.`;
      } else if (result.reason === "sensor_snapped_launch") {
        diag = `Launch acceleration (${result.measuredAccelMs2.toFixed(1)} m/s\xB2 / ${result.peakG.toFixed(2)} G) exceeded the ${trial.maxGLimit.toFixed(2)} G sensor limit! Reduce thrust or add mass.`;
      } else if (result.reason === "sensor_snapped_midrun") {
        diag = `A dust devil scattered ${result.cratesLost} crate(s)! Dropping mass spiked a = F/m past ${trial.maxGLimit.toFixed(2)} G! Hold STABILIZE through dust devils!`;
      } else if (result.reason === "min_mass") {
        diag = `Final mass (${result.finalMassKg} kg) was below the required ${trial.minTotalMassKg} kg. Add heavier cargo crates or stabilize through gusts!`;
      } else if (result.reason === "too_slow") {
        diag = `Measured a = ${result.measuredAccelMs2.toFixed(2)} m/s\xB2 was below target ${trial.targetAccelMs2.toFixed(2)} m/s\xB2. Add thrust or remove mass!`;
      } else {
        diag = `Measured a = ${result.measuredAccelMs2.toFixed(2)} m/s\xB2 was above target ${trial.targetAccelMs2.toFixed(2)} m/s\xB2. Add mass or reduce thrust!`;
      }
      const diagTxt = this.add.text(w / 2, py + (compact ? 74 : 88), diag, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#f2e6d0",
        align: "center",
        wordWrap: { width: pw - 44 }
      }).setOrigin(0.5);
      const boxY = py + (compact ? 114 : 138);
      const boxH = compact ? 92 : 108;
      const statsBox = this.add.graphics();
      statsBox.fillStyle(1183244, 0.9);
      statsBox.fillRoundedRect(px + 22, boxY, pw - 44, boxH, 8);
      statsBox.lineStyle(1, 7034948, 0.8);
      statsBox.strokeRoundedRect(px + 22, boxY, pw - 44, boxH, 8);
      const col1 = px + 38;
      const col2 = w / 2 + 12;
      const sStyle = { fontFamily: "SpaceMono, monospace", fontSize: compact ? "12px" : "13px", color: "#ffeaa7" };
      const st1 = this.add.text(col1, boxY + 14, `F_net:    ${result.totalForceN} N`, sStyle);
      const st2 = this.add.text(col1, boxY + 40, `Mass m:   ${result.finalMassKg} kg`, sStyle);
      const st3 = this.add.text(col1, boxY + 66, `Peak G:   ${result.peakG.toFixed(2)} / ${trial.maxGLimit.toFixed(2)} G`, sStyle);
      const st4 = this.add.text(col2, boxY + 14, `Target a: ${trial.targetAccelMs2.toFixed(2)} m/s\xB2`, sStyle);
      const st5 = this.add.text(col2, boxY + 40, `Actual a: ${result.measuredAccelMs2.toFixed(2)} m/s\xB2`, sStyle);
      const st6 = this.add.text(col2, boxY + 66, `Run Time: ${result.runTimeSec.toFixed(2)} s`, sStyle);
      this.resultOverlay.add([scrim, card, title, diagTxt, statsBox, st1, st2, st3, st4, st5, st6]);
      if (result.newUnlockText) {
        const unlockTxt = this.add.text(w / 2, boxY + boxH + 24, `\u2605 ${result.newUnlockText} \u2605`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "13px" : "15px",
          color: "#1b1512",
          backgroundColor: "#ffd166",
          padding: { x: 10, y: 4 }
        }).setOrigin(0.5);
        this.resultOverlay.add(unlockTxt);
      }
      const btnY = py + ph - 38;
      const hasNext = result.passed && this.trialIndex + 1 < TRIALS.length;
      const retryX = hasNext ? w / 2 - 96 : w / 2;
      this.addOverlayButton(this.resultOverlay, retryX, btnY, 168, 44, "TUNE SLED", 14248743, () => {
        this.audio.playSfx("sfx_snap", 0.5);
        this.setPhase("assembly");
        this.refreshSledVisuals();
        this.updateAssemblyTelemetry();
        this.rebuildAssemblyDock();
      });
      if (hasNext) {
        this.addOverlayButton(this.resultOverlay, w / 2 + 96, btnY, 168, 44, "NEXT TRIAL", 2600544, () => {
          this.audio.playSfx("sfx_lever", 0.55);
          this.loadTrial(this.trialIndex + 1, false);
          this.setPhase("assembly");
        });
      }
      this.resultOverlay.setScrollFactor(0, 0, true);
      this.resultOverlay.setVisible(true);
    }
    showTrialSelectOverlay() {
      this.trialSelectOverlay.removeAll(true);
      const w = this.viewW;
      const h = this.viewH;
      const compact = h < 480;
      const scrim = this.add.rectangle(0, 0, w, h, 985865, 0.65).setOrigin(0, 0).setInteractive();
      const pw = Math.min(580, w - 32);
      const ph = compact ? Math.min(340, h - 24) : 410;
      const px = w / 2 - pw / 2;
      const py = h / 2 - ph / 2;
      const card = this.add.graphics();
      card.fillStyle(1971987, 0.97);
      card.fillRoundedRect(px, py, pw, ph, 14);
      card.lineStyle(2.5, 15247433, 1);
      card.strokeRoundedRect(px, py, pw, ph, 14);
      const hdr = this.add.text(w / 2, py + 28, "SELECT TEST-TRACK TRIAL", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: "#ffeaa7"
      }).setOrigin(0.5);
      this.trialSelectOverlay.add([scrim, card, hdr]);
      const rowH = compact ? 38 : 46;
      const startY = py + 54;
      TRIALS.forEach((tr, idx) => {
        const unlocked = idx <= this.saveData.unlockedTrialMax;
        const rec = this.saveData.records[tr.id];
        const ry = startY + idx * (rowH + 6);
        const rowGfx = this.add.graphics();
        rowGfx.fillStyle(idx === this.trialIndex ? 4863269 : unlocked ? 2826780 : 1709330, 1);
        rowGfx.fillRoundedRect(px + 20, ry, pw - 40, rowH, 8);
        rowGfx.lineStyle(1.5, idx === this.trialIndex ? 16765286 : unlocked ? 8021328 : 3879467, 1);
        rowGfx.strokeRoundedRect(px + 20, ry, pw - 40, rowH, 8);
        const starsStr = rec ? "\u2605".repeat(rec.stars) + "\u2606".repeat(3 - rec.stars) : unlocked ? "READY" : "LOCKED";
        const lbl = this.add.text(px + 34, ry + rowH / 2, `${tr.title}  (${tr.targetAccelMs2} m/s\xB2)`, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: unlocked ? "#fff6e0" : "#73675c"
        }).setOrigin(0, 0.5);
        const st = this.add.text(px + pw - 34, ry + rowH / 2, starsStr, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "12px" : "13px",
          color: rec ? "#ffd166" : unlocked ? "#54d2d2" : "#5e534a"
        }).setOrigin(1, 0.5);
        this.trialSelectOverlay.add([rowGfx, lbl, st]);
        if (unlocked) {
          const hit = this.add.rectangle(w / 2, ry + rowH / 2, pw - 40, rowH, 0, 0).setInteractive({ useHandCursor: true });
          hit.on("pointerdown", () => {
            this.audio.playSfx("sfx_snap", 0.55);
            this.trialSelectOverlay.setVisible(false);
            this.loadTrial(idx, false);
            this.setPhase("assembly");
          });
          this.trialSelectOverlay.add(hit);
        }
      });
      this.addOverlayButton(this.trialSelectOverlay, w / 2, py + ph - 30, 130, 38, "CLOSE", 5589312, () => {
        this.trialSelectOverlay.setVisible(false);
      });
      this.trialSelectOverlay.setScrollFactor(0, 0, true);
      this.trialSelectOverlay.setVisible(true);
    }
    addOverlayButton(container, x, y, w, h, label, color, onClick) {
      const bg = this.add.graphics();
      bg.fillStyle(color, 1);
      bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      bg.lineStyle(2, 16771751, 0.9);
      bg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 8);
      const txt = this.add.text(x, y, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#ffffff"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(x, y, w, h, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      container.add([bg, txt, hit]);
    }
    applyLayout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      const compact = this.viewH < 480 || this.viewW < 900;
      const dockReserve = compact ? 116 : 142;
      this.railY = Math.round(this.viewH - dockReserve - (compact ? 42 : 70));
      this.skyTile.setSize(this.viewW, this.viewH);
      const skyScale = Math.max(this.viewH / 1024, 0.58);
      this.skyTile.setTileScale(skyScale, skyScale);
      const trackScale = compact ? 0.34 : 0.44;
      const trackTopY = this.railY + Math.round(240 * trackScale) - Math.round(520 * trackScale);
      const desiredSkyY = 640 - (trackTopY + 18) / skyScale;
      this.skyTile.tilePositionY = Math.max(0, desiredSkyY);
      this.saltFloorRect.setPosition(0, this.railY - 20).setSize(this.viewW, this.viewH - this.railY + 40);
      this.trackTile.setSize(this.viewW, Math.round(1024 * trackScale));
      this.trackTile.setTileScale(trackScale, trackScale);
      this.trackTile.setPosition(0, this.railY + Math.round(240 * trackScale));
      this.finishFlashRect.setSize(this.viewW, this.viewH);
      this.engineerSprite.setPosition(SLED_LAUNCH_X - 265, this.railY + 8);
      this.leverSprite.setPosition(SLED_LAUNCH_X - 195, this.railY + 10);
      this.leverPromptText.setPosition(SLED_LAUNCH_X - 195, this.railY - 88);
      if (this.phase === "assembly" || this.phase === "title") {
        this.sledContainer.setPosition(SLED_LAUNCH_X, this.railY);
      }
      const padX = 16;
      const padY = 12;
      const plateW = Math.min(compact ? 380 : 470, this.viewW - 220);
      const plateH = compact ? 54 : 62;
      this.topLeftPlate.clear();
      this.topLeftPlate.fillStyle(1774866, 0.88);
      this.topLeftPlate.fillRoundedRect(padX, padY, plateW, plateH, 10);
      this.topLeftPlate.lineStyle(2, 13081694, 0.85);
      this.topLeftPlate.strokeRoundedRect(padX, padY, plateW, plateH, 10);
      this.trialTitleText.setPosition(padX + 12, padY + 7).setFontSize(compact ? "14px" : "17px");
      this.trialGoalText.setPosition(padX + 12, padY + (compact ? 29 : 34)).setFontSize(compact ? "11px" : "12px");
      this.muteBtn.setPosition(this.viewW - 14, padY);
      this.trialsBtn.setPosition(this.viewW - 92, padY);
      const dialScale = compact ? 0.78 : 0.96;
      this.gDial.setScale(dialScale);
      this.gDial.setPosition(this.viewW - (compact ? 62 : 76), padY + (compact ? 84 : 102));
      const eqW = Math.min(compact ? 430 : 520, this.viewW - 190);
      const eqH = compact ? 44 : 52;
      const eqX = Math.max(padX, (this.viewW - eqW) / 2 - (compact ? 25 : 20));
      const eqY = padY + plateH + 8;
      this.equationPlate.clear();
      this.equationPlate.fillStyle(1446158, 0.88);
      this.equationPlate.fillRoundedRect(eqX, eqY, eqW, eqH, 8);
      this.equationPlate.lineStyle(1.5, 9400909, 0.85);
      this.equationPlate.strokeRoundedRect(eqX, eqY, eqW, eqH, 8);
      this.equationText.setPosition(eqX + eqW / 2, eqY + (compact ? 14 : 17)).setFontSize(compact ? "13px" : "15px");
      this.equationStatusText.setPosition(eqX + eqW / 2, eqY + (compact ? 32 : 37)).setFontSize(compact ? "11px" : "12px");
      this.runProgressBg.setPosition(this.viewW / 2, this.viewH - 36);
      this.runProgressFill.setPosition(this.viewW / 2 - 158, this.viewH - 36);
      this.runProgressText.setPosition(this.viewW / 2, this.viewH - 56);
      this.mirageBadge.setPosition(this.viewW / 2, eqY + eqH + 22);
      this.stabilizeBtn.setPosition(this.viewW - 102, this.viewH - 46);
      this.rebuildAssemblyDock();
      if (this.phase === "title") {
        this.titleOverlay.removeAll(true);
        this.buildTitleOverlay();
      }
      this.buildTrackWorld(this.getCurrentTrial());
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        state: {
          screen: "title",
          phase: "title",
          score: 0,
          lives: 1,
          trialIndex: 0,
          forceN: 500,
          massKg: 200,
          accelMs2: 2.5,
          gForce: 0.25,
          distanceM: 0,
          player: { x: SLED_LAUNCH_X, y: this.railY }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startLab() {
          self.startFromTitle();
        },
        launch() {
          self.launchRun();
        },
        selectTrial(index) {
          self.loadTrial(index, false);
          self.setPhase("assembly");
        }
      };
      this.syncGameHandleState();
    }
    syncGameHandleState() {
      if (!window.game) return;
      const summary = computePhysicsSummary(this.sledConfig, this.getCurrentTrial());
      const screen = this.phase === "title" ? "title" : this.phase === "result" ? "gameover" : "playing";
      window.game.state = {
        screen,
        phase: this.phase,
        score: this.totalScore,
        lives: this.sensorSnappedAt === "none" ? 1 : 0,
        trialIndex: this.trialIndex,
        forceN: this.phase === "running" ? this.currentForceN : summary.totalForceN,
        massKg: this.phase === "running" ? this.currentMassKg : summary.totalMassKg,
        accelMs2: this.phase === "running" ? this.sledAccelMs2 : summary.accelMs2,
        gForce: (this.phase === "running" ? this.sledAccelMs2 : summary.accelMs2) / GRAVITY_MS2,
        distanceM: this.sledDistM,
        player: {
          x: Math.round(this.sledContainer?.x ?? SLED_LAUNCH_X),
          y: Math.round(this.sledContainer?.y ?? this.railY)
        }
      };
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
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#d8c8a8",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, LabScene],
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
    }
  };
  new import_phaser5.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUkwdDhqeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9kYXRhLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkvR0ZvcmNlRGlhbC50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODAsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgYmFja2dyb3VuZENvbG9yOiAnI2Q4YzhhOCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIExhYlNjZW5lXSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhc3NldHNMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFydGVkTmV4dCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5mb250c1JlYWR5ID0gZmFsc2U7XG4gICAgdGhpcy5hc3NldHNMb2FkZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXJ0ZWROZXh0ID0gZmFsc2U7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyNkOGM4YTgnKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDM2LCAnREVTRVJUIFJPQ0tFVCBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWQxMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyICsgMTIsIDI4MCwgMTQsIDB4MmMxZDExLCAwLjI1KTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTM4LCBoZWlnaHQgLyAyICsgMTIsIDQsIDEwLCAweGQ5NDgyNiwgMSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAocDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgTWF0aC5mbG9vcigyNzYgKiBwKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGl0bGUuc2V0VGV4dCgnQ0FMSUJSQVRJTkcgU0VOU09SUy4uLicpO1xuICAgICAgYmFyQmcuc2V0QWxwaGEoMC4zNSk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVzZXJ0X3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvZGVzZXJ0X3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhbHRfZmxhdF90cmFjaycsICdhc3NldHMvYmFja2dyb3VuZHMvc2FsdF9mbGF0X3RyYWNrLnBuZycpO1xuXG4gICAgLy8gU3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ja2V0X3NsZWQnLCAnYXNzZXRzL3Nwcml0ZXMvcm9ja2V0X3NsZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyb2NrZXRfc2xlZF9hbGxveScsICdhc3NldHMvc3ByaXRlcy9yb2NrZXRfc2xlZF9hbGxveS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VuZ2luZWVyJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZ2luZWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGhydXN0ZXJfc3RkJywgJ2Fzc2V0cy9zcHJpdGVzL3RocnVzdGVyX3N0ZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RocnVzdGVyX2hpZ2gnLCAnYXNzZXRzL3Nwcml0ZXMvdGhydXN0ZXJfaGlnaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NhcmdvX2NyYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL2NhcmdvX2NyYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2Vuc29yX3BheWxvYWQnLCAnYXNzZXRzL3Nwcml0ZXMvc2Vuc29yX3BheWxvYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzZW5zb3JfYnJva2VuJywgJ2Fzc2V0cy9zcHJpdGVzL3NlbnNvcl9icm9rZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkdXN0X2RldmlsJywgJ2Fzc2V0cy9zcHJpdGVzL2R1c3RfZGV2aWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyZWxlYXNlX2xldmVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JlbGVhc2VfbGV2ZXIucG5nJyk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtX2Rlc2VydF9sYWInLCAnYXNzZXRzL2F1ZGlvL2JnbV9kZXNlcnRfbGFiLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NuYXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3JlbW92ZScsICdhc3NldHMvYXVkaW8vc2Z4X3JlbW92ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9sZXZlcicsICdhc3NldHMvYXVkaW8vc2Z4X2xldmVyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3JvY2tldF9sb29wJywgJ2Fzc2V0cy9hdWRpby9zZnhfcm9ja2V0X2xvb3Aud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYWxhcm0nLCAnYXNzZXRzL2F1ZGlvL3NmeF9hbGFybS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zbmFwX2dsYXNzJywgJ2Fzc2V0cy9hdWRpby9zZnhfc25hcF9nbGFzcy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9maW5pc2gnLCAnYXNzZXRzL2F1ZGlvL3NmeF9maW5pc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZHVzdF9kZXZpbCcsICdhc3NldHMvYXVkaW8vc2Z4X2R1c3RfZGV2aWwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYmx1ZXByaW50JywgJ2Fzc2V0cy9hdWRpby9zZnhfYmx1ZXByaW50LndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2ZhaWwnLCAnYXNzZXRzL2F1ZGlvL3NmeF9mYWlsLndhdicpO1xuXG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgOTAwKSksXG4gICAgICBdKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5mb250c1JlYWR5ID0gdHJ1ZTtcbiAgICAgICAgdGhpcy50cnlTdGFydExhYigpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm9udHNSZWFkeSA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXNzZXRzTG9hZGVkID0gdHJ1ZTtcbiAgICB0aGlzLnRyeVN0YXJ0TGFiKCk7XG4gIH1cblxuICBwcml2YXRlIHRyeVN0YXJ0TGFiKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0ZWROZXh0IHx8ICF0aGlzLmFzc2V0c0xvYWRlZCB8fCAhdGhpcy5mb250c1JlYWR5KSByZXR1cm47XG4gICAgdGhpcy5zdGFydGVkTmV4dCA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnTGFiU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgQ0FSR09TLFxuICBGUkFNRVMsXG4gIEdSQVZJVFlfTVMyLFxuICBUSFJVU1RFUlMsXG4gIFRSSUFMUyxcbiAgZ2V0Q2FyZ29CeUlkLFxuICBnZXRGcmFtZUJ5SWQsXG4gIGdldFRocnVzdGVyQnlJZCxcbn0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQgeyBjb21wdXRlUGh5c2ljc1N1bW1hcnksIGdyYWRlUnVuLCBpbnRlcnBvbGF0ZUdob3N0WCB9IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBjbGVhclRvdWNoR2FtZXBhZCxcbiAgbG9hZFNhdmVEYXRhLFxuICBwZXJzaXN0U2F2ZURhdGEsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEdhbWVQaGFzZSxcbiAgR2hvc3RTYW1wbGUsXG4gIFBoeXNpY3NTdW1tYXJ5LFxuICBSdW5SZXN1bHQsXG4gIFNhdmVEYXRhLFxuICBTbGVkQ29uZmlnLFxuICBUcmlhbFNwZWMsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEdGb3JjZURpYWwgfSBmcm9tICcuLi91aS9HRm9yY2VEaWFsJztcblxuY29uc3QgUFhfUEVSX01FVEVSID0gMTg7XG5jb25zdCBTTEVEX0xBVU5DSF9YID0gMzUwO1xuXG5pbnRlcmZhY2UgV29ybGREdXN0RGV2aWwge1xuICBwb3NpdGlvbk06IG51bWJlcjtcbiAgd2lkdGhNOiBudW1iZXI7XG4gIGludGVuc2l0eTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdHJpZ2dlcmVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgV29ybGRNaXJhZ2Uge1xuICBzdGFydE06IG51bWJlcjtcbiAgZW5kTTogbnVtYmVyO1xuICBvcHRpY2FsRmFjdG9yOiBudW1iZXI7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgRmx5aW5nQ3JhdGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTGFiU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogTGFiQXVkaW87XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCkgPT4gdm9pZCA9ICgpID0+IHt9O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBwaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB0cmlhbEluZGV4OiBudW1iZXIgPSAwO1xuICBwcml2YXRlIHNsZWRDb25maWc6IFNsZWRDb25maWcgPSB7XG4gICAgZnJhbWVJZDogJ21rMV9hbHVtaW51bScsXG4gICAgdGhydXN0ZXJJZHM6IFsnc3RkXzUwMCcsIG51bGxdLFxuICAgIGNhcmdvSWRzOiBbJ2NyYXRlXzUwJywgbnVsbCwgbnVsbF0sXG4gIH07XG5cbiAgLy8gV29ybGQgJiBwYXJhbGxheFxuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBzYWx0Rmxvb3JSZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0cmFja1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBoZWF0V2F2ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFja01hcmtlcnNHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmluaXNoR2FudHJ5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmaW5pc2hMZWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmluaXNoRmxhc2hSZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBMYXVuY2ggcmlnICYgZW5naW5lZXJcbiAgcHJpdmF0ZSBlbmdpbmVlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZXZlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZXZlclByb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTbGVkICYgbW9kdWxhciBzbG90c1xuICBwcml2YXRlIHNsZWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNsZWRCb2R5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNlbnNvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzbG90VmlzdWFsczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIHRocnVzdGVyU3ByaXRlczogKFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwpW10gPSBbXTtcbiAgcHJpdmF0ZSBjYXJnb1Nwcml0ZXM6IChQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgZXhoYXVzdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkb3duZm9yY2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gR2hvc3QgdHJhY2Ugb3ZlcmxheVxuICBwcml2YXRlIGdob3N0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnaG9zdFNsZWRTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2hvc3RUcmFpbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBIYXphcmRzICYgZGVicmlzXG4gIHByaXZhdGUgd29ybGREdXN0RGV2aWxzOiBXb3JsZER1c3REZXZpbFtdID0gW107XG4gIHByaXZhdGUgd29ybGRNaXJhZ2VzOiBXb3JsZE1pcmFnZVtdID0gW107XG4gIHByaXZhdGUgZmx5aW5nQ3JhdGVzOiBGbHlpbmdDcmF0ZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtQYXJ0aWNsZXM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHZ4OiBudW1iZXI7IHZ5OiBudW1iZXI7IGxpZmU6IG51bWJlcjsgY29sb3I6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBIVUQgJiBPdmVybGF5cyAoc2Nyb2xsRmFjdG9yIDApXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3BMZWZ0UGxhdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJpYWxUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmlhbEdvYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXF1YXRpb25QbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlcXVhdGlvblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlcXVhdGlvblN0YXR1c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnRGlhbCE6IEdGb3JjZURpYWw7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyaWFsc0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEFzc2VtYmx5IGRvY2tcbiAgcHJpdmF0ZSBkb2NrQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsYXVuY2hCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxhdW5jaEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhdW5jaEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFJ1bm5pbmcgSFVEXG4gIHByaXZhdGUgcnVuSHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBydW5Qcm9ncmVzc0JnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBydW5Qcm9ncmVzc0ZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHJ1blByb2dyZXNzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1pcmFnZUJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhYmlsaXplQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFiaWxpemVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFiaWxpemVCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZXN1bHRPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cmlhbFNlbGVjdE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGRyYWdHaG9zdFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0l0ZW06IHsga2luZDogJ3RocnVzdGVyJyB8ICdjYXJnbyc7IGlkOiBzdHJpbmcgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzaW1UaW1lOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIHJ1blRpbWU6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgc2xlZERpc3RNOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIHNsZWRWZWxNczogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSBzbGVkQWNjZWxNczI6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgc2xlZExpZnRZOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIHNsZWRMaWZ0Vnk6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgcGVha0c6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgY3VycmVudE1hc3NLZzogbnVtYmVyID0gMjAwO1xuICBwcml2YXRlIGN1cnJlbnRGb3JjZU46IG51bWJlciA9IDUwMDtcbiAgcHJpdmF0ZSBhY3RpdmVDYXJnb0luZGljZXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgY3JhdGVzTG9zdDogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSBzZW5zb3JTbmFwcGVkQXQ6ICdub25lJyB8ICdsYXVuY2gnIHwgJ21pZHJ1bicgPSAnbm9uZSc7XG4gIHByaXZhdGUgc25hcEFib3J0VGltZXI6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgZmluaXNoSG9sZFRpbWVyOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIGZpbmlzaGVkVHJhY2s6IGJvb2xlYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1N0YWJpbGl6aW5nOiBib29sZWFuID0gZmFsc2U7XG4gIHByaXZhdGUgaW5NaXJhZ2VPcHRpY2FsRmFjdG9yOiBudW1iZXIgPSAxLjA7XG4gIHByaXZhdGUgYWxhcm1CZWVwQ29vbGRvd246IG51bWJlciA9IDA7XG4gIHByaXZhdGUgY3VycmVudEdob3N0TG9nOiBHaG9zdFNhbXBsZVtdID0gW107XG4gIHByaXZhdGUgZ2hvc3RTYW1wbGVUaW1lcjogbnVtYmVyID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFNjb3JlOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIHBhdXNlZDogYm9vbGVhbiA9IGZhbHNlO1xuXG4gIC8vIExheW91dCBnZW9tZXRyeSBjYWNoZVxuICBwcml2YXRlIHJhaWxZOiBudW1iZXIgPSA0NjA7XG4gIHByaXZhdGUgdmlld1c6IG51bWJlciA9IDEyODA7XG4gIHByaXZhdGUgdmlld0g6IG51bWJlciA9IDcyMDtcblxuICAvLyBLZXlzXG4gIHByaXZhdGUgc3BhY2VLZXk/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGVudGVyS2V5PzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0xhYlNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMucnVuVGltZSA9IDA7XG4gICAgdGhpcy5zbGVkRGlzdE0gPSAwO1xuICAgIHRoaXMuc2xlZFZlbE1zID0gMDtcbiAgICB0aGlzLnNsZWRBY2NlbE1zMiA9IDA7XG4gICAgdGhpcy5maW5pc2hlZFRyYWNrID0gZmFsc2U7XG4gICAgdGhpcy5zZW5zb3JTbmFwcGVkQXQgPSAnbm9uZSc7XG4gICAgdGhpcy5pc1N0YWJpbGl6aW5nID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnZ2luZ0l0ZW0gPSBudWxsO1xuICAgIHRoaXMuc2xvdFZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnRocnVzdGVyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuY2FyZ29TcHJpdGVzID0gW107XG4gICAgdGhpcy53b3JsZER1c3REZXZpbHMgPSBbXTtcbiAgICB0aGlzLndvcmxkTWlyYWdlcyA9IFtdO1xuICAgIHRoaXMuZmx5aW5nQ3JhdGVzID0gW107XG4gICAgdGhpcy5zcGFya1BhcnRpY2xlcyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNsZWFyVG91Y2hHYW1lcGFkKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBMYWJBdWRpbyh0aGlzLCB0aGlzLnNhdmVEYXRhLm11dGVkKTtcbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICYgVHJhY2sgTGF5ZXJzXG4gICAgdGhpcy5za3lUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdILCAnZGVzZXJ0X3NreScpLnNldE9yaWdpbigwLCAwKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5zYWx0Rmxvb3JSZWN0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIHRoaXMucmFpbFksIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4ZWZlM2M4LCAxKS5zZXRPcmlnaW4oMCwgMCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDEpO1xuICAgIHRoaXMuaGVhdFdhdmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLnRyYWNrVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdGhpcy52aWV3VywgNTEyLCAnc2FsdF9mbGF0X3RyYWNrJykuc2V0T3JpZ2luKDAsIDEpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIDIuIFdvcmxkIGNvbnRhaW5lcnMgKHNjcm9sbCB3aXRoIGNhbWVyYSlcbiAgICB0aGlzLnRyYWNrTWFya2Vyc0dyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZmluaXNoR2FudHJ5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcpO1xuXG4gICAgLy8gTGF1bmNoIHJpZzogRW5naW5lZXIgKyBQbmV1bWF0aWMgUmVsZWFzZSBMZXZlclxuICAgIHRoaXMuZW5naW5lZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShTTEVEX0xBVU5DSF9YIC0gMjY1LCB0aGlzLnJhaWxZLCAnZW5naW5lZXInKS5zZXRPcmlnaW4oMC41LCAxKS5zZXRTY2FsZSgwLjMyKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5sZXZlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoU0xFRF9MQVVOQ0hfWCAtIDE5NSwgdGhpcy5yYWlsWSArIDQsICdyZWxlYXNlX2xldmVyJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldFNjYWxlKDAuMzQpXG4gICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGV2ZXJTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdhc3NlbWJseScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmxhdW5jaFJ1bigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sZXZlclByb21wdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoU0xFRF9MQVVOQ0hfWCAtIDE5NSwgdGhpcy5yYWlsWSAtIDk0LCAnUFVMTCBMRVZFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2MwMzkyYicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEdob3N0IHRyYWNlIG92ZXJsYXlcbiAgICB0aGlzLmdob3N0VHJhaWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICAgIHRoaXMuZ2hvc3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoU0xFRF9MQVVOQ0hfWCwgdGhpcy5yYWlsWSkuc2V0RGVwdGgoOSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5naG9zdFNsZWRTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyb2NrZXRfc2xlZCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgIC5zZXRTY2FsZSgwLjQ4KVxuICAgICAgLnNldEFscGhhKDAuMzYpXG4gICAgICAuc2V0VGludCgweDRkZWVlYSk7XG4gICAgY29uc3QgZ2hvc3RUYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTU2LCAnUFJFViBCRVNUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM0ZGVlZWEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGMxYzI0Y2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDEgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5naG9zdENvbnRhaW5lci5hZGQoW3RoaXMuZ2hvc3RTbGVkU3ByaXRlLCBnaG9zdFRhZ10pO1xuXG4gICAgLy8gRXhoYXVzdCwgZG93bmZvcmNlLCBzcGFya3NcbiAgICB0aGlzLmV4aGF1c3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEzKTtcbiAgICB0aGlzLmRvd25mb3JjZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMuc3BhcmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIyKTtcblxuICAgIC8vIFJvY2tldCBTbGVkIENvbnRhaW5lclxuICAgIHRoaXMuc2xlZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihTTEVEX0xBVU5DSF9YLCB0aGlzLnJhaWxZKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zbGVkQm9keVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb2NrZXRfc2xlZCcpLnNldE9yaWdpbigwLjUsIDAuODUpLnNldFNjYWxlKDAuNDgpO1xuICAgIHRoaXMuc2Vuc29yU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMjgsIC00MiwgJ3NlbnNvcl9wYXlsb2FkJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0U2NhbGUoMC4yKTtcbiAgICB0aGlzLnNsZWRDb250YWluZXIuYWRkKFt0aGlzLnNsZWRCb2R5U3ByaXRlLCB0aGlzLnNlbnNvclNwcml0ZV0pO1xuXG4gICAgLy8gRmluaXNoIHN0cm9iZSBmbGFzaCAoc2NyZWVuIHNwYWNlKVxuICAgIHRoaXMuZmluaXNoRmxhc2hSZWN0ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgdGhpcy52aWV3VywgdGhpcy52aWV3SCwgMHhmZmY4ZTYsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0RGVwdGgoNDUpO1xuXG4gICAgLy8gMy4gSFVEICYgVUkgQ29udGFpbmVycyAoc2Nyb2xsRmFjdG9yIDApXG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRBc3NlbWJseURvY2soKTtcbiAgICB0aGlzLmJ1aWxkUnVuSHVkKCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRTY3JvbGxGYWN0b3IoMCkuc2V0RGVwdGgoNjApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudHJpYWxTZWxlY3RPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg2NSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA0LiBJbnB1dCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLnNwYWNlS2V5ID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKTtcbiAgICAgIHRoaXMuZW50ZXJLZXkgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnR2hvc3RTcHJpdGUgJiYgdGhpcy5kcmFnZ2luZ0l0ZW0pIHtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3RTcHJpdGUuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0l0ZW0pIHtcbiAgICAgICAgdGhpcy5maW5pc2hEcmFnRHJvcChwLngsIHAueSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICAgIHRoaXMuaXNTdGFiaWxpemluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncnVubmluZycgJiYgcC55ID4gMTA1KSB7XG4gICAgICAgIHRoaXMuaXNTdGFiaWxpemluZyA9IHRydWU7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA1LiBMYXlvdXQgJiBSZXNpemVcbiAgICB0aGlzLmFwcGx5TGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gNi4gSW5pdGlhbGl6ZSBkZWZhdWx0IFRyaWFsIDEgdmlzdWFsIHN0YXRlIGltbWVkaWF0ZWx5IChub24tYmxvY2tpbmcpXG4gICAgdGhpcy5sb2FkVHJpYWwoMCwgdHJ1ZSk7XG4gICAgdGhpcy5zZXRQaGFzZSgndGl0bGUnKTtcblxuICAgIC8vIDcuIEh5ZHJhdGUgcGVyc2lzdGVudCBzYXZlIGRhdGEgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGxvYWRlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobG9hZGVkLm11dGVkKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB0aGlzLnJlY29tcHV0ZVRvdGFsU2NvcmUoKTtcbiAgICAgIHRoaXMucmVidWlsZEFzc2VtYmx5RG9jaygpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmVEYXRhKTtcbiAgICB9KTtcblxuICAgIC8vIDguIEV4cG9zZSB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50VHJpYWwoKTogVHJpYWxTcGVjIHtcbiAgICByZXR1cm4gVFJJQUxTW3RoaXMudHJpYWxJbmRleF0gPz8gVFJJQUxTWzBdO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy50b3BMZWZ0UGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJpYWxUaXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZGQ4OCcsXG4gICAgfSk7XG4gICAgdGhpcy50cmlhbEdvYWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyNmNWVmZTYnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5lcXVhdGlvblBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmVxdWF0aW9uVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRiA9IDUwMCBOICBcdTAwRjcgIG0gPSAyMDAga2cgID0gIDIuNSBtL3NcdTAwQjInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZXF1YXRpb25TdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDQUxJQlJBVElORycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdEaWFsID0gbmV3IEdGb3JjZURpYWwodGhpcywgMCwgMCwgNTIpO1xuXG4gICAgdGhpcy50cmlhbHNCdG4gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RSSUFMUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzNhMmIyMCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudHJpYWxzQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXNzZW1ibHknIHx8IHRoaXMucGhhc2UgPT09ICdyZXN1bHQnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc25hcCcsIDAuNDUsIDEuMik7XG4gICAgICAgIHRoaXMuc2hvd1RyaWFsU2VsZWN0T3ZlcmxheSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzYTJiMjAnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbmV4dCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dCk7XG4gICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbmV4dDtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50b3BMZWZ0UGxhdGUsXG4gICAgICB0aGlzLnRyaWFsVGl0bGVUZXh0LFxuICAgICAgdGhpcy50cmlhbEdvYWxUZXh0LFxuICAgICAgdGhpcy5lcXVhdGlvblBsYXRlLFxuICAgICAgdGhpcy5lcXVhdGlvblRleHQsXG4gICAgICB0aGlzLmVxdWF0aW9uU3RhdHVzVGV4dCxcbiAgICAgIHRoaXMuZ0RpYWwsXG4gICAgICB0aGlzLnRyaWFsc0J0bixcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlQnRuKSB7XG4gICAgICB0aGlzLm11dGVCdG4uc2V0VGV4dCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEFzc2VtYmx5RG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmRvY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzIpO1xuICAgIHRoaXMuaGludEJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlY2M0JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFmMTgxNGRkJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubGF1bmNoQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubGF1bmNoQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubGF1bmNoQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTEFVTkNIXFxuU0xFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmxhdW5jaEJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubGF1bmNoQnRuQmcsIHRoaXMubGF1bmNoQnRuVGV4dF0pO1xuICAgIHRoaXMubGF1bmNoQnRuQ29udGFpbmVyLnNldFNpemUoMTI0LCA3Mik7XG4gICAgdGhpcy5sYXVuY2hCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGF1bmNoQnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXNzZW1ibHknKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5sYXVuY2hSdW4oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQoW3RoaXMuaGludEJhbm5lclRleHQsIHRoaXMubGF1bmNoQnRuQ29udGFpbmVyXSk7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLnJlYnVpbGRBc3NlbWJseURvY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEFzc2VtYmx5RG9jaygpOiB2b2lkIHtcbiAgICAvLyBSZW1vdmUgcHJldmlvdXNseSBnZW5lcmF0ZWQgZHluYW1pYyBwYXJ0IGNhcmRzIChrZWVwIGhpbnRCYW5uZXJUZXh0IGFuZCBsYXVuY2hCdG5Db250YWluZXIpXG4gICAgY29uc3Qga2VlcCA9IG5ldyBTZXQ8UGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3Q+KFt0aGlzLmhpbnRCYW5uZXJUZXh0LCB0aGlzLmxhdW5jaEJ0bkNvbnRhaW5lcl0pO1xuICAgIGZvciAoY29uc3QgY2hpbGQgb2YgWy4uLnRoaXMuZG9ja0NvbnRhaW5lci5saXN0XSkge1xuICAgICAgaWYgKCFrZWVwLmhhcyhjaGlsZCkpIHtcbiAgICAgICAgY2hpbGQuZGVzdHJveSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA5MDA7XG4gICAgY29uc3QgZG9ja0ggPSBjb21wYWN0ID8gMTA0IDogMTIyO1xuICAgIGNvbnN0IGRvY2tZID0gaCAtIGRvY2tIO1xuXG4gICAgLy8gRG9jayBiYWNraW5nIHBsYXRlXG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXRlLmZpbGxTdHlsZSgweDFiMTUxMiwgMC45Mik7XG4gICAgcGxhdGUuZmlsbFJvdW5kZWRSZWN0KDEyLCBkb2NrWSwgdyAtIDI0LCBkb2NrSCAtIDgsIDEyKTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMiwgMHhjNzljNWUsIDAuODUpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KDEyLCBkb2NrWSwgdyAtIDI0LCBkb2NrSCAtIDgsIDEyKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkQXQocGxhdGUsIDApO1xuXG4gICAgLy8gSGludCBiYW5uZXIgcmlnaHQgYWJvdmUgZG9ja1xuICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0UG9zaXRpb24odyAvIDIsIGRvY2tZIC0gMTYpO1xuICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4Jyk7XG5cbiAgICAvLyBGcmFtZSBzZWxlY3RvciBwaWxscyBvbiBmYXIgbGVmdFxuICAgIGNvbnN0IGxlZnRYID0gMjQ7XG4gICAgY29uc3QgZnJhbWVUaXRsZSA9IHRoaXMuYWRkLnRleHQobGVmdFgsIGRvY2tZICsgOCwgJ0NIQVNTSVMnLCB7XG4gICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnI2M3OWM1ZScsXG4gICAgfSk7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChmcmFtZVRpdGxlKTtcblxuICAgIGNvbnN0IGZyYW1lQnRuVyA9IGNvbXBhY3QgPyA4NiA6IDEwMjtcbiAgICBjb25zdCBmcmFtZUJ0bkggPSBjb21wYWN0ID8gMjIgOiAyNTtcbiAgICBGUkFNRVMuZm9yRWFjaCgoZiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRGcmFtZXMuaW5jbHVkZXMoZi5pZCk7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2xlZENvbmZpZy5mcmFtZUlkID09PSBmLmlkO1xuICAgICAgY29uc3QgZnkgPSBkb2NrWSArIDI1ICsgaWR4ICogKGZyYW1lQnRuSCArIDQpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYmcuZmlsbFN0eWxlKHNlbGVjdGVkID8gMHhkOTZiMjcgOiB1bmxvY2tlZCA/IDB4MzMyOTIyIDogMHgyMjFkMWEsIDEpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KGxlZnRYLCBmeSwgZnJhbWVCdG5XLCBmcmFtZUJ0bkgsIDYpO1xuICAgICAgYmcubGluZVN0eWxlKDEuNSwgc2VsZWN0ZWQgPyAweGZmZDE2NiA6IHVubG9ja2VkID8gMHg3YTY1NTAgOiAweDQ0M2EzMywgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0WCwgZnksIGZyYW1lQnRuVywgZnJhbWVCdG5ILCA2KTtcblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChsZWZ0WCArIGZyYW1lQnRuVyAvIDIsIGZ5ICsgZnJhbWVCdG5IIC8gMiwgdW5sb2NrZWQgPyBmLnNob3J0TmFtZSA6IGBMT0NLIFQke2YudW5sb2NrVHJpYWxJbmRleH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogdW5sb2NrZWQgPyAnI2ZmZjZlMCcgOiAnIzc3NmM2MicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG5cbiAgICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgICAgIC5yZWN0YW5nbGUobGVmdFggKyBmcmFtZUJ0blcgLyAyLCBmeSArIGZyYW1lQnRuSCAvIDIsIGZyYW1lQnRuVywgZnJhbWVCdG5ILCAweDAwMDAwMCwgMClcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdEZyYW1lKGYuaWQpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5kb2NrQ29udGFpbmVyLmFkZChoaXQpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ29tcHV0ZSBhdmFpbGFibGUgd2lkdGggZm9yIFRocnVzdGVycyArIENhcmdvIGNhcmRzIGJldHdlZW4gZnJhbWUgcGlsbHMgYW5kIExhdW5jaCBidXR0b25cbiAgICBjb25zdCBsYXVuY2hXID0gY29tcGFjdCA/IDEwNCA6IDEyNjtcbiAgICBjb25zdCBsYXVuY2hIID0gY29tcGFjdCA/IDc0IDogODQ7XG4gICAgdGhpcy5sYXVuY2hCdG5Db250YWluZXIuc2V0UG9zaXRpb24odyAtIDIyIC0gbGF1bmNoVyAvIDIsIGRvY2tZICsgKGRvY2tIIC0gOCkgLyAyKTtcbiAgICB0aGlzLmxhdW5jaEJ0bkNvbnRhaW5lci5zZXRTaXplKGxhdW5jaFcsIGxhdW5jaEgpO1xuICAgIHRoaXMucmVkcmF3TGF1bmNoQnV0dG9uKCk7XG5cbiAgICBjb25zdCBjYXJkc1N0YXJ0WCA9IGxlZnRYICsgZnJhbWVCdG5XICsgMTQ7XG4gICAgY29uc3QgY2FyZHNFbmRYID0gdyAtIDIyIC0gbGF1bmNoVyAtIDE0O1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDMwMCwgY2FyZHNFbmRYIC0gY2FyZHNTdGFydFgpO1xuICAgIGNvbnN0IHRvdGFsQ2FyZHMgPSBUSFJVU1RFUlMubGVuZ3RoICsgQ0FSR09TLmxlbmd0aDsgLy8gNCArIDMgPSA3XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKGNvbXBhY3QgPyA3OCA6IDEwMCwgTWF0aC5mbG9vcigoYXZhaWxXIC0gZ2FwICogKHRvdGFsQ2FyZHMgLSAxKSAtIDE2KSAvIHRvdGFsQ2FyZHMpKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyA3NCA6IDg0O1xuICAgIGNvbnN0IGNhcmRZID0gZG9ja1kgKyAoZG9ja0ggLSA4IC0gY2FyZEgpIC8gMiArIDU7XG5cbiAgICAvLyBTZWN0aW9uIGhlYWRlcnNcbiAgICBjb25zdCB0aHJ1c3RIZWFkZXIgPSB0aGlzLmFkZC50ZXh0KGNhcmRzU3RhcnRYLCBkb2NrWSArIDYsICdUSFJVU1RFUlMgKCtGT1JDRSBOKScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgY29sb3I6ICcjZmY5ZjQzJyxcbiAgICB9KTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKHRocnVzdEhlYWRlcik7XG5cbiAgICBsZXQgY3ggPSBjYXJkc1N0YXJ0WDtcbiAgICBUSFJVU1RFUlMuZm9yRWFjaCgodGhyKSA9PiB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRUaHJ1c3RlcnMuaW5jbHVkZXModGhyLmlkKTtcbiAgICAgIHRoaXMuY3JlYXRlUGFydENhcmQoY3gsIGNhcmRZLCBjYXJkVywgY2FyZEgsICd0aHJ1c3RlcicsIHRoci5pZCwgdGhyLnNob3J0TmFtZSwgdGhyLnRleHR1cmVLZXksIHRoci50aW50LCB1bmxvY2tlZCwgdGhyLnVubG9ja1RyaWFsSW5kZXgsIDB4ZmY5ZjQzKTtcbiAgICAgIGN4ICs9IGNhcmRXICsgZ2FwO1xuICAgIH0pO1xuXG4gICAgY3ggKz0gMTA7XG4gICAgY29uc3QgY2FyZ29IZWFkZXIgPSB0aGlzLmFkZC50ZXh0KGN4LCBkb2NrWSArIDYsICdDQVJHTyAoK01BU1Mga2cpJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICBjb2xvcjogJyM1NGQyZDInLFxuICAgIH0pO1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQoY2FyZ29IZWFkZXIpO1xuXG4gICAgQ0FSR09TLmZvckVhY2goKGNyZykgPT4ge1xuICAgICAgdGhpcy5jcmVhdGVQYXJ0Q2FyZChjeCwgY2FyZFksIGNhcmRXLCBjYXJkSCwgJ2NhcmdvJywgY3JnLmlkLCBjcmcuc2hvcnROYW1lLCBjcmcudGV4dHVyZUtleSwgY3JnLnRpbnQsIHRydWUsIDAsIDB4NTRkMmQyKTtcbiAgICAgIGN4ICs9IGNhcmRXICsgZ2FwO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydENhcmQoXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGtpbmQ6ICd0aHJ1c3RlcicgfCAnY2FyZ28nLFxuICAgIGlkOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICB0ZXh0dXJlS2V5OiBzdHJpbmcsXG4gICAgdGludDogbnVtYmVyIHwgdW5kZWZpbmVkLFxuICAgIHVubG9ja2VkOiBib29sZWFuLFxuICAgIHVubG9ja1RyaWFsSW5kZXg6IG51bWJlcixcbiAgICBhY2NlbnRDb2xvcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUodW5sb2NrZWQgPyAweDJiMjMxZCA6IDB4MWUxOTE2LCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgOCk7XG4gICAgYmcubGluZVN0eWxlKDEuNSwgdW5sb2NrZWQgPyBhY2NlbnRDb2xvciA6IDB4NGE0MDM4LCB1bmxvY2tlZCA/IDAuODUgOiAwLjUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDgpO1xuXG4gICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCArIHcgLyAyLCB5ICsgaCAqIDAuNCwgdGV4dHVyZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEFscGhhKHVubG9ja2VkID8gMSA6IDAuMjgpO1xuICAgIGNvbnN0IG1heEljb25EaW0gPSBNYXRoLm1pbih3IC0gMTQsIGggKiAwLjUyKTtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKG1heEljb25EaW0gLyBpY29uLndpZHRoLCBtYXhJY29uRGltIC8gaWNvbi5oZWlnaHQpO1xuICAgIGljb24uc2V0U2NhbGUoc2NhbGUpO1xuICAgIGlmICh0aW50ICE9PSB1bmRlZmluZWQpIGljb24uc2V0VGludCh0aW50KTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4ICsgdyAvIDIsIHkgKyBoIC0gMTQsIHVubG9ja2VkID8gbGFiZWwgOiBgVFJJQUwgJHt1bmxvY2tUcmlhbEluZGV4fWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IHcgPCA4MiA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IHVubG9ja2VkID8gJyNmZmY2ZTAnIDogJyM4NTc4NmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQoW2JnLCBpY29uLCB0eHRdKTtcblxuICAgIGlmICh1bmxvY2tlZCkge1xuICAgICAgY29uc3QgaGl0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSh4ICsgdyAvIDIsIHkgKyBoIC8gMiwgdywgaCwgMHgwMDAwMDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdhc3NlbWJseScpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nSXRlbSA9IHsga2luZCwgaWQgfTtcbiAgICAgICAgaWYgKHRoaXMuZHJhZ0dob3N0U3ByaXRlKSB0aGlzLmRyYWdHaG9zdFNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocC54LCBwLnksIHRleHR1cmVLZXkpXG4gICAgICAgICAgLnNldFNjYWxlKHNjYWxlICogMS4xNSlcbiAgICAgICAgICAuc2V0QWxwaGEoMC44MilcbiAgICAgICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAgICAgLnNldERlcHRoKDgwKTtcbiAgICAgICAgaWYgKHRpbnQgIT09IHVuZGVmaW5lZCkgdGhpcy5kcmFnR2hvc3RTcHJpdGUuc2V0VGludCh0aW50KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKGhpdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hEcmFnRHJvcChweDogbnVtYmVyLCBweTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbSA9IHRoaXMuZHJhZ2dpbmdJdGVtO1xuICAgIHRoaXMuZHJhZ2dpbmdJdGVtID0gbnVsbDtcbiAgICBpZiAodGhpcy5kcmFnR2hvc3RTcHJpdGUpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0U3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0U3ByaXRlID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgICBpZiAoIWl0ZW0gfHwgdGhpcy5waGFzZSAhPT0gJ2Fzc2VtYmx5JykgcmV0dXJuO1xuXG4gICAgLy8gQm90aCBxdWljayB0YXAvY2xpY2sgb24gYSBjYXJkIEFORCBkcmFnLWFuZC1kcm9wIG9udG8gdGhlIHNsZWQgc25hcCBpbnRvIHRoZSBuZXh0IG9wZW4gc2xvdCFcbiAgICBjb25zdCBmcmFtZSA9IGdldEZyYW1lQnlJZCh0aGlzLnNsZWRDb25maWcuZnJhbWVJZCk7XG4gICAgaWYgKGl0ZW0ua2luZCA9PT0gJ3RocnVzdGVyJykge1xuICAgICAgbGV0IGVtcHR5SWR4ID0gdGhpcy5zbGVkQ29uZmlnLnRocnVzdGVySWRzLmZpbmRJbmRleCgodCwgaSkgPT4gaSA8IGZyYW1lLnRocnVzdGVyU2xvdHMgJiYgIXQpO1xuICAgICAgaWYgKGVtcHR5SWR4ID09PSAtMSkge1xuICAgICAgICAvLyBSZXBsYWNlIGxhc3Qgc2xvdCBpZiBmdWxsIHNvIGNsaWNraW5nIGFsd2F5cyBnaXZlcyBmZWVkYmFja1xuICAgICAgICBlbXB0eUlkeCA9IGZyYW1lLnRocnVzdGVyU2xvdHMgLSAxO1xuICAgICAgfVxuICAgICAgdGhpcy5zbGVkQ29uZmlnLnRocnVzdGVySWRzW2VtcHR5SWR4XSA9IGl0ZW0uaWQ7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9zbmFwJywgMC42NSwgMS4wICsgZW1wdHlJZHggKiAwLjA4KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc2xlZENvbnRhaW5lcixcbiAgICAgICAgeTogdGhpcy5yYWlsWSArIDMsXG4gICAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBsZXQgZW1wdHlJZHggPSB0aGlzLnNsZWRDb25maWcuY2FyZ29JZHMuZmluZEluZGV4KChjLCBpKSA9PiBpIDwgZnJhbWUuY2FyZ29TbG90cyAmJiAhYyk7XG4gICAgICBpZiAoZW1wdHlJZHggPT09IC0xKSB7XG4gICAgICAgIGVtcHR5SWR4ID0gZnJhbWUuY2FyZ29TbG90cyAtIDE7XG4gICAgICB9XG4gICAgICB0aGlzLnNsZWRDb25maWcuY2FyZ29JZHNbZW1wdHlJZHhdID0gaXRlbS5pZDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3NuYXAnLCAwLjY1LCAwLjg1ICsgZW1wdHlJZHggKiAwLjA1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc2xlZENvbnRhaW5lcixcbiAgICAgICAgeTogdGhpcy5yYWlsWSArIDQsXG4gICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICAvLyBVbnVzZWQgY29vcmRzIGd1YXJkXG4gICAgdm9pZCBweDtcbiAgICB2b2lkIHB5O1xuICAgIHRoaXMucmVmcmVzaFNsZWRWaXN1YWxzKCk7XG4gICAgdGhpcy51cGRhdGVBc3NlbWJseVRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RGcmFtZShmcmFtZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zbGVkQ29uZmlnLmZyYW1lSWQgPT09IGZyYW1lSWQpIHJldHVybjtcbiAgICBjb25zdCBmcmFtZSA9IGdldEZyYW1lQnlJZChmcmFtZUlkKTtcbiAgICB0aGlzLnNsZWRDb25maWcuZnJhbWVJZCA9IGZyYW1lSWQ7XG4gICAgd2hpbGUgKHRoaXMuc2xlZENvbmZpZy50aHJ1c3Rlcklkcy5sZW5ndGggPCBmcmFtZS50aHJ1c3RlclNsb3RzKSB7XG4gICAgICB0aGlzLnNsZWRDb25maWcudGhydXN0ZXJJZHMucHVzaChudWxsKTtcbiAgICB9XG4gICAgd2hpbGUgKHRoaXMuc2xlZENvbmZpZy5jYXJnb0lkcy5sZW5ndGggPCBmcmFtZS5jYXJnb1Nsb3RzKSB7XG4gICAgICB0aGlzLnNsZWRDb25maWcuY2FyZ29JZHMucHVzaChudWxsKTtcbiAgICB9XG4gICAgdGhpcy5zbGVkQ29uZmlnLnRocnVzdGVySWRzID0gdGhpcy5zbGVkQ29uZmlnLnRocnVzdGVySWRzLnNsaWNlKDAsIGZyYW1lLnRocnVzdGVyU2xvdHMpO1xuICAgIHRoaXMuc2xlZENvbmZpZy5jYXJnb0lkcyA9IHRoaXMuc2xlZENvbmZpZy5jYXJnb0lkcy5zbGljZSgwLCBmcmFtZS5jYXJnb1Nsb3RzKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9zbmFwJywgMC43LCAwLjgpO1xuICAgIHRoaXMucmVidWlsZEFzc2VtYmx5RG9jaygpO1xuICAgIHRoaXMucmVmcmVzaFNsZWRWaXN1YWxzKCk7XG4gICAgdGhpcy51cGRhdGVBc3NlbWJseVRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdMYXVuY2hCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3Qgc3VtbWFyeSA9IGNvbXB1dGVQaHlzaWNzU3VtbWFyeSh0aGlzLnNsZWRDb25maWcsIHRoaXMuZ2V0Q3VycmVudFRyaWFsKCkpO1xuICAgIGNvbnN0IHcgPSB0aGlzLmxhdW5jaEJ0bkNvbnRhaW5lci53aWR0aCB8fCAxMjA7XG4gICAgY29uc3QgaCA9IHRoaXMubGF1bmNoQnRuQ29udGFpbmVyLmhlaWdodCB8fCA4MDtcbiAgICBjb25zdCBnID0gdGhpcy5sYXVuY2hCdG5CZztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBoYXNUaHJ1c3QgPSBzdW1tYXJ5LnRvdGFsRm9yY2VOID4gMDtcbiAgICBjb25zdCBiZ0NvbG9yID0gIWhhc1RocnVzdCA/IDB4NTU0OTQwIDogc3VtbWFyeS5vdmVyR0xpbWl0ID8gMHhjMDM5MmIgOiBzdW1tYXJ5LmluVGFyZ2V0V2luZG93ID8gMHgyN2FlNjAgOiAweGQ5NmIyNztcbiAgICBjb25zdCBib3JkZXJDb2xvciA9ICFoYXNUaHJ1c3QgPyAweDg1Nzg2YyA6IHN1bW1hcnkub3ZlckdMaW1pdCA/IDB4ZmY3Njc1IDogMHhmZmVhYTc7XG5cbiAgICBnLmZpbGxTdHlsZShiZ0NvbG9yLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIuNSwgYm9yZGVyQ29sb3IsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcblxuICAgIHRoaXMubGF1bmNoQnRuVGV4dC5zZXRUZXh0KFxuICAgICAgIWhhc1RocnVzdCA/ICdBRERcXG5USFJVU1QnIDogc3VtbWFyeS5vdmVyR0xpbWl0ID8gJ09WRVIgRyFcXG5MQVVOQ0g/JyA6ICdQVUxMXFxuTEVWRVInXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSdW5IdWQoKTogdm9pZCB7XG4gICAgdGhpcy5ydW5IdWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzQpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5ydW5Qcm9ncmVzc0JnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDMyMCwgMTQsIDB4MWIxNTEyLCAwLjg1KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJ1blByb2dyZXNzRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA0LCAxMCwgMHhmMzljMTIsIDEpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMucnVuUHJvZ3Jlc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwIG0gLyAzMjAgbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMTUxMicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1pcmFnZUJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPUFRJQ0FMIE1JUkFHRSBaT05FIFx1MjAxNCBUUlVTVCBZT1VSIERJQUxTIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMWIxNTEyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZmZGQ1OScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuc3RhYmlsaXplQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc3RhYmlsaXplQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhYmlsaXplQnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hPTEQgU1RBQklMSVpFXFxuKFNQQUNFIC8gSE9MRCknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4uYWRkKFt0aGlzLnN0YWJpbGl6ZUJ0bkJnLCB0aGlzLnN0YWJpbGl6ZUJ0bkxhYmVsXSk7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4uc2V0U2l6ZSgxNjYsIDU2KTtcbiAgICB0aGlzLnN0YWJpbGl6ZUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdydW5uaW5nJykgdGhpcy5pc1N0YWJpbGl6aW5nID0gdHJ1ZTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YWJpbGl6ZUJ0bi5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgdGhpcy5pc1N0YWJpbGl6aW5nID0gZmFsc2U7XG4gICAgfSk7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmlzU3RhYmlsaXppbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMucnVuSHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnJ1blByb2dyZXNzQmcsXG4gICAgICB0aGlzLnJ1blByb2dyZXNzRmlsbCxcbiAgICAgIHRoaXMucnVuUHJvZ3Jlc3NUZXh0LFxuICAgICAgdGhpcy5taXJhZ2VCYWRnZSxcbiAgICAgIHRoaXMuc3RhYmlsaXplQnRuLFxuICAgIF0pO1xuICAgIHRoaXMucnVuSHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U3RhYmlsaXplQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnN0YWJpbGl6ZUJ0bkJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gMTY2O1xuICAgIGNvbnN0IGggPSA1NjtcbiAgICBnLmZpbGxTdHlsZSh0aGlzLmlzU3RhYmlsaXppbmcgPyAweDE2YTA4NSA6IDB4MWIyYjM0LCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIsIHRoaXMuaXNTdGFiaWxpemluZyA/IDB4NTVlZmM0IDogMHg0ZGVlZWEsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnZpZXdXO1xuICAgIGNvbnN0IGggPSB0aGlzLnZpZXdIO1xuXG4gICAgLy8gU3VidGxlIHRvcC9jZW50ZXIgc2NyaW0gc28gbGl2ZSBkZXNlcnQgc2xlZCAmIGVuZ2luZWVyIHN0YXkgdmlzaWJsZSBiZWxvdyFcbiAgICBjb25zdCBiYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYncgPSBNYXRoLm1pbig1NDAsIHcgLSAzMik7XG4gICAgY29uc3QgYmggPSBoIDwgNDgwID8gMTkwIDogMjMwO1xuICAgIGNvbnN0IGJ4ID0gdyAvIDIgLSBidyAvIDI7XG4gICAgY29uc3QgYnkgPSBoIDwgNDgwID8gMjIgOiBNYXRoLm1heCgzNiwgaCAqIDAuMTIpO1xuXG4gICAgYmFubmVyQmcuZmlsbFN0eWxlKDB4MWIxNDEwLCAwLjg2KTtcbiAgICBiYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBidywgYmgsIDE2KTtcbiAgICBiYW5uZXJCZy5saW5lU3R5bGUoMywgMHhlOGE4NDksIDAuOTUpO1xuICAgIGJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIGJoLCAxNik7XG5cbiAgICBjb25zdCB0YWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIGJ5ICsgMjYsIFwiTkVXVE9OJ1MgU0VDT05EIExBVyAgXHUyMDIyICBGX25ldCA9IG0gXHUwMEI3IGFcIiwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogaCA8IDQ4MCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjViMDQxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgYnkgKyAoaCA8IDQ4MCA/IDY0IDogNzQpLCAnREVTRVJUIFJPQ0tFVCBMQUInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBoIDwgNDgwID8gJzM0cHgnIDogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBzdHJva2U6ICcjMmMxODBjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHcgLyAyLFxuICAgICAgICBieSArIChoIDwgNDgwID8gMTA0IDogMTIyKSxcbiAgICAgICAgJ1NuYXAgdGhydXN0ZXJzICYgY2FyZ28gY3JhdGVzIHRvIGhpdCBleGFjdCB0YXJnZXQgYWNjZWxlcmF0aW9uc1xcbndpdGhvdXQgc25hcHBpbmcgdGhlIGZyYWdpbGUgZ3lyb3Njb3BlIHBheWxvYWQhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGggPCA0ODAgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTVkNWJjJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSAyMTA7XG4gICAgY29uc3QgYnRuSCA9IDUwO1xuICAgIGNvbnN0IGJ0blkgPSBieSArIGJoIC0gMzg7XG4gICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBidG5HZnguZmlsbFN0eWxlKDB4ZDk0ODI2LCAxKTtcbiAgICBidG5HZnguZmlsbFJvdW5kZWRSZWN0KHcgLyAyIC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgIGJ0bkdmeC5saW5lU3R5bGUoMi41LCAweGZmZGQ4OCwgMSk7XG4gICAgYnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuXG4gICAgY29uc3QgYnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBidG5ZLCAnU1RBUlQgTEFCJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBidG5ZLCBidG5XLCBidG5ILCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZChbYmFubmVyQmcsIHRhZywgdGl0bGUsIGRlc2MsIGJ0bkdmeCwgYnRuVHh0LCBoaXRdKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGcm9tVGl0bGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd0aXRsZScpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfbGV2ZXInLCAwLjYpO1xuICAgIHRoaXMuc2V0UGhhc2UoJ2Fzc2VtYmx5Jyk7XG4gIH1cblxuICBwcml2YXRlIHNldFBoYXNlKG5leHQ6IEdhbWVQaGFzZSk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSBuZXh0O1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUobmV4dCA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ID09PSAnYXNzZW1ibHknKTtcbiAgICB0aGlzLnJ1bkh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKG5leHQgPT09ICdydW5uaW5nJyk7XG4gICAgdGhpcy5sZXZlclByb21wdFRleHQuc2V0VmlzaWJsZShuZXh0ID09PSAnYXNzZW1ibHknKTtcbiAgICBpZiAobmV4dCAhPT0gJ3Jlc3VsdCcpIHtcbiAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgaWYgKG5leHQgIT09ICdhc3NlbWJseScpIHtcbiAgICAgIHRoaXMudHJpYWxTZWxlY3RPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIGlmIChuZXh0ID09PSAnYXNzZW1ibHknIHx8IG5leHQgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMucmVzZXRTbGVkVG9MYXVuY2hQYWQoKTtcbiAgICB9XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRUcmlhbChpbmRleDogbnVtYmVyLCBrZWVwQ29uZmlnID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRyaWFsSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgVFJJQUxTLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IHRyaWFsID0gdGhpcy5nZXRDdXJyZW50VHJpYWwoKTtcblxuICAgIGlmICgha2VlcENvbmZpZykge1xuICAgICAgLy8gUHJlc2VydmUgdW5sb2NrZWQgZnJhbWUsIHJlc2V0IHNsb3RzIGNsZWFubHkgZm9yIGZyZXNoIGNhbGlicmF0aW9uXG4gICAgICBjb25zdCBmcmFtZSA9IGdldEZyYW1lQnlJZCh0aGlzLnNsZWRDb25maWcuZnJhbWVJZCk7XG4gICAgICB0aGlzLnNsZWRDb25maWcudGhydXN0ZXJJZHMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBmcmFtZS50aHJ1c3RlclNsb3RzIH0sIChfLCBpKSA9PlxuICAgICAgICBpID09PSAwID8gJ3N0ZF81MDAnIDogbnVsbFxuICAgICAgKTtcbiAgICAgIHRoaXMuc2xlZENvbmZpZy5jYXJnb0lkcyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IGZyYW1lLmNhcmdvU2xvdHMgfSwgKCkgPT4gbnVsbCk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZFRyYWNrV29ybGQodHJpYWwpO1xuICAgIHRoaXMucmVzZXRTbGVkVG9MYXVuY2hQYWQoKTtcbiAgICB0aGlzLnJlZnJlc2hTbGVkVmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlQXNzZW1ibHlUZWxlbWV0cnkoKTtcbiAgICB0aGlzLnJlYnVpbGRBc3NlbWJseURvY2soKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUcmFja1dvcmxkKHRyaWFsOiBUcmlhbFNwZWMpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBwcmV2aW91cyBtYXJrZXJzICYgaGF6YXJkc1xuICAgIHRoaXMudHJhY2tNYXJrZXJzR3JvdXAucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZmluaXNoR2FudHJ5Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGRkIG9mIHRoaXMud29ybGREdXN0RGV2aWxzKSBkZC5zcHJpdGUuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLndvcmxkTWlyYWdlcykgbS5nZnguZGVzdHJveSgpO1xuICAgIHRoaXMud29ybGREdXN0RGV2aWxzID0gW107XG4gICAgdGhpcy53b3JsZE1pcmFnZXMgPSBbXTtcblxuICAgIC8vIERpc3RhbmNlIG1hcmtlcnMgZXZlcnkgNTAgbVxuICAgIGZvciAobGV0IG0gPSA1MDsgbSA8IHRyaWFsLnRyYWNrTGVuZ3RoTTsgbSArPSA1MCkge1xuICAgICAgY29uc3Qgd3ggPSBTTEVEX0xBVU5DSF9YICsgbSAqIFBYX1BFUl9NRVRFUjtcbiAgICAgIGNvbnN0IHBvc3QgPSB0aGlzLmFkZC5yZWN0YW5nbGUod3gsIHRoaXMucmFpbFkgLSAyMiwgNSwgNDQsIDB4M2IyZDIyKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICAgIGNvbnN0IHNpZ24gPSB0aGlzLmFkZC5yZWN0YW5nbGUod3gsIHRoaXMucmFpbFkgLSA1MiwgNTQsIDIyLCAweGY4ZWVkOSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHhjMDM5MmIpO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQod3gsIHRoaXMucmFpbFkgLSA1MiwgYCR7bX1tYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMyYzFkMTEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLnRyYWNrTWFya2Vyc0dyb3VwLmFkZChbcG9zdCwgc2lnbiwgbGJsXSk7XG4gICAgfVxuXG4gICAgLy8gT3B0aWNhbCBNaXJhZ2UgcGF0Y2hlc1xuICAgIGZvciAoY29uc3QgbXogb2YgdHJpYWwubWlyYWdlcykge1xuICAgICAgY29uc3Qgc3RhcnRYID0gU0xFRF9MQVVOQ0hfWCArIG16LnN0YXJ0TSAqIFBYX1BFUl9NRVRFUjtcbiAgICAgIGNvbnN0IHdpZHRoUHggPSAobXouZW5kTSAtIG16LnN0YXJ0TSkgKiBQWF9QRVJfTUVURVI7XG4gICAgICBjb25zdCBnZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgICAgZ2Z4LmZpbGxTdHlsZSgweDc0ZjJmZiwgMC4xNCk7XG4gICAgICBnZnguZmlsbFJlY3Qoc3RhcnRYLCB0aGlzLnJhaWxZIC0gMTIwLCB3aWR0aFB4LCAxMzApO1xuICAgICAgZ2Z4LmxpbmVTdHlsZSgyLCAweGZmZWFhNywgMC41NSk7XG4gICAgICBnZnguc3Ryb2tlUmVjdChzdGFydFgsIHRoaXMucmFpbFkgLSAxMjAsIHdpZHRoUHgsIDEzMCk7XG5cbiAgICAgIGNvbnN0IHRhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHN0YXJ0WCArIHdpZHRoUHggLyAyLCB0aGlzLnJhaWxZIC0gMTM0LCAnTUlSQUdFIFBBVENIJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyMxYjE1MTInLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmZmRkNTljYycsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMudHJhY2tNYXJrZXJzR3JvdXAuYWRkKHRhZyk7XG5cbiAgICAgIHRoaXMud29ybGRNaXJhZ2VzLnB1c2goe1xuICAgICAgICBzdGFydE06IG16LnN0YXJ0TSxcbiAgICAgICAgZW5kTTogbXouZW5kTSxcbiAgICAgICAgb3B0aWNhbEZhY3RvcjogbXoub3B0aWNhbEZhY3RvcixcbiAgICAgICAgZ2Z4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3dpcmxpbmcgRHVzdCBEZXZpbHNcbiAgICBmb3IgKGNvbnN0IGR6IG9mIHRyaWFsLmR1c3REZXZpbHMpIHtcbiAgICAgIGNvbnN0IHd4ID0gU0xFRF9MQVVOQ0hfWCArIGR6LnBvc2l0aW9uTSAqIFBYX1BFUl9NRVRFUjtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh3eCwgdGhpcy5yYWlsWSArIDgsICdkdXN0X2RldmlsJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ2KVxuICAgICAgICAuc2V0QWxwaGEoMC45MilcbiAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMud29ybGREdXN0RGV2aWxzLnB1c2goe1xuICAgICAgICBwb3NpdGlvbk06IGR6LnBvc2l0aW9uTSxcbiAgICAgICAgd2lkdGhNOiBkei53aWR0aE0sXG4gICAgICAgIGludGVuc2l0eTogZHouaW50ZW5zaXR5LFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHRyaWdnZXJlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBPdmVyaGVhZCBEaWdpdGFsIEZpbmlzaC1MaW5lIEdhbnRyeVxuICAgIGNvbnN0IGZpbmlzaFggPSBTTEVEX0xBVU5DSF9YICsgdHJpYWwudHJhY2tMZW5ndGhNICogUFhfUEVSX01FVEVSO1xuICAgIGNvbnN0IGxlZnRQaWxsYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoZmluaXNoWCAtIDE4LCB0aGlzLnJhaWxZICsgOCwgMTQsIDIxMCwgMHgzYTMyMmUpLnNldE9yaWdpbigwLjUsIDEpO1xuICAgIGNvbnN0IHJpZ2h0UGlsbGFyID0gdGhpcy5hZGQucmVjdGFuZ2xlKGZpbmlzaFggKyAxOCwgdGhpcy5yYWlsWSArIDgsIDE0LCAyMTAsIDB4M2EzMjJlKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICBjb25zdCBiZWFtID0gdGhpcy5hZGQucmVjdGFuZ2xlKGZpbmlzaFgsIHRoaXMucmFpbFkgLSAxODYsIDE3NiwgNDgsIDB4MTYxMjEwKS5zZXRTdHJva2VTdHlsZSgzLCAweGU4YTg0OSk7XG4gICAgY29uc3QgY2hlY2tlciA9IHRoaXMuYWRkLnJlY3RhbmdsZShmaW5pc2hYLCB0aGlzLnJhaWxZIC0gMTU2LCAxNzYsIDgsIDB4ZDk0ODI2KTtcbiAgICB0aGlzLmZpbmlzaExlZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoZmluaXNoWCwgdGhpcy5yYWlsWSAtIDE4NiwgYEZJTklTSCAke3RyaWFsLnRyYWNrTGVuZ3RoTX1tYCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyMyZWNjNzEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZmluaXNoR2FudHJ5Q29udGFpbmVyLmFkZChbbGVmdFBpbGxhciwgcmlnaHRQaWxsYXIsIGJlYW0sIGNoZWNrZXIsIHRoaXMuZmluaXNoTGVkVGV4dF0pO1xuXG4gICAgLy8gRHJhdyBnaG9zdCBkb3R0ZWQgcGF0aCBpZiByZWNvcmQgZXhpc3RzXG4gICAgdGhpcy5yZWRyYXdHaG9zdFRyYWlsKHRyaWFsKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3R2hvc3RUcmFpbCh0cmlhbDogVHJpYWxTcGVjKTogdm9pZCB7XG4gICAgdGhpcy5naG9zdFRyYWlsR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgcmVjID0gdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RyaWFsLmlkXTtcbiAgICBpZiAoIXJlYyB8fCAhcmVjLmdob3N0IHx8IHJlYy5naG9zdC5sZW5ndGggPCAyKSB7XG4gICAgICB0aGlzLmdob3N0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmdob3N0VHJhaWxHZngubGluZVN0eWxlKDIsIDB4NGRlZWVhLCAwLjM1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJlYy5naG9zdC5sZW5ndGggLSAxOyBpICs9IDIpIHtcbiAgICAgIGNvbnN0IHgxID0gU0xFRF9MQVVOQ0hfWCArIHJlYy5naG9zdFtpXS54TSAqIFBYX1BFUl9NRVRFUjtcbiAgICAgIGNvbnN0IHgyID0gU0xFRF9MQVVOQ0hfWCArIHJlYy5naG9zdFtpICsgMV0ueE0gKiBQWF9QRVJfTUVURVI7XG4gICAgICB0aGlzLmdob3N0VHJhaWxHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmdob3N0VHJhaWxHZngubW92ZVRvKHgxLCB0aGlzLnJhaWxZIC0gMjApO1xuICAgICAgdGhpcy5naG9zdFRyYWlsR2Z4LmxpbmVUbyh4MiwgdGhpcy5yYWlsWSAtIDIwKTtcbiAgICAgIHRoaXMuZ2hvc3RUcmFpbEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFNsZWRUb0xhdW5jaFBhZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNsZWREaXN0TSA9IDA7XG4gICAgdGhpcy5zbGVkVmVsTXMgPSAwO1xuICAgIHRoaXMuc2xlZEFjY2VsTXMyID0gMDtcbiAgICB0aGlzLnNsZWRMaWZ0WSA9IDA7XG4gICAgdGhpcy5zbGVkTGlmdFZ5ID0gMDtcbiAgICB0aGlzLnJ1blRpbWUgPSAwO1xuICAgIHRoaXMucGVha0cgPSAwO1xuICAgIHRoaXMuY3JhdGVzTG9zdCA9IDA7XG4gICAgdGhpcy5zZW5zb3JTbmFwcGVkQXQgPSAnbm9uZSc7XG4gICAgdGhpcy5maW5pc2hlZFRyYWNrID0gZmFsc2U7XG4gICAgdGhpcy5pc1N0YWJpbGl6aW5nID0gZmFsc2U7XG4gICAgdGhpcy5pbk1pcmFnZU9wdGljYWxGYWN0b3IgPSAxLjA7XG4gICAgdGhpcy5jdXJyZW50R2hvc3RMb2cgPSBbXTtcbiAgICB0aGlzLmdob3N0U2FtcGxlVGltZXIgPSAwO1xuXG4gICAgZm9yIChjb25zdCBmYyBvZiB0aGlzLmZseWluZ0NyYXRlcykgZmMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLmZseWluZ0NyYXRlcyA9IFtdO1xuICAgIHRoaXMuc3BhcmtQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnNwYXJrR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5leGhhdXN0R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5kb3duZm9yY2VHZnguY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgZGQgb2YgdGhpcy53b3JsZER1c3REZXZpbHMpIHtcbiAgICAgIGRkLnRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMuc2xlZENvbnRhaW5lci5zZXRQb3NpdGlvbihTTEVEX0xBVU5DSF9YLCB0aGlzLnJhaWxZKTtcbiAgICB0aGlzLnNsZWRDb250YWluZXIuc2V0Um90YXRpb24oMCk7XG4gICAgdGhpcy5zZW5zb3JTcHJpdGUuc2V0VGV4dHVyZSgnc2Vuc29yX3BheWxvYWQnKTtcbiAgICB0aGlzLmxldmVyU3ByaXRlLnNldFJvdGF0aW9uKDApO1xuXG4gICAgLy8gQ2VudGVyIGNhbWVyYSBuaWNlbHkgb24gbGF1bmNoIHBhZFxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggPSAwO1xuICAgIHRoaXMuc2t5VGlsZS50aWxlUG9zaXRpb25YID0gMDtcbiAgICB0aGlzLnRyYWNrVGlsZS50aWxlUG9zaXRpb25YID0gMDtcbiAgICB0aGlzLmdob3N0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoU2xlZFZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgZnJhbWUgPSBnZXRGcmFtZUJ5SWQodGhpcy5zbGVkQ29uZmlnLmZyYW1lSWQpO1xuICAgIHRoaXMuc2xlZEJvZHlTcHJpdGUuc2V0VGV4dHVyZShmcmFtZS50ZXh0dXJlS2V5KTtcbiAgICB0aGlzLmdob3N0U2xlZFNwcml0ZS5zZXRUZXh0dXJlKGZyYW1lLnRleHR1cmVLZXkpO1xuXG4gICAgLy8gQ2xlYXIgb2xkIHNsb3QgaW5kaWNhdG9ycyBhbmQgYXR0YWNoZWQgc3ByaXRlc1xuICAgIGZvciAoY29uc3Qgb2JqIG9mIHRoaXMuc2xvdFZpc3VhbHMpIG9iai5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCB0cyBvZiB0aGlzLnRocnVzdGVyU3ByaXRlcykgdHM/LmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IGNzIG9mIHRoaXMuY2FyZ29TcHJpdGVzKSBjcz8uZGVzdHJveSgpO1xuICAgIHRoaXMuc2xvdFZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnRocnVzdGVyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuY2FyZ29TcHJpdGVzID0gW107XG5cbiAgICAvLyBUaHJ1c3RlciBtb3VudCBwb3NpdGlvbnMgYXQgcmVhciBvZiBzbGVkXG4gICAgY29uc3QgdGhydXN0ZXJZT2Zmc2V0cyA9XG4gICAgICBmcmFtZS50aHJ1c3RlclNsb3RzID09PSAyID8gWy0yNiwgLTRdIDogWy0zOCwgLTE4LCAyXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZnJhbWUudGhydXN0ZXJTbG90czsgaSsrKSB7XG4gICAgICBjb25zdCB0eCA9IC0xMjQ7XG4gICAgICBjb25zdCB0eSA9IHRocnVzdGVyWU9mZnNldHNbaV07XG4gICAgICBjb25zdCB0aWQgPSB0aGlzLnNsZWRDb25maWcudGhydXN0ZXJJZHNbaV07XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXNzZW1ibHknKSB7XG4gICAgICAgIGNvbnN0IHNsb3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBzbG90R2Z4LmxpbmVTdHlsZSgyLCB0aWQgPyAweGZmOWY0MyA6IDB4ZmZlYWE3LCB0aWQgPyAwLjQ1IDogMC44NSk7XG4gICAgICAgIHNsb3RHZnguc3Ryb2tlUm91bmRlZFJlY3QodHggLSAzMiwgdHkgLSAxMywgNTYsIDI2LCA1KTtcbiAgICAgICAgdGhpcy5zbGVkQ29udGFpbmVyLmFkZEF0KHNsb3RHZngsIDApO1xuICAgICAgICB0aGlzLnNsb3RWaXN1YWxzLnB1c2goc2xvdEdmeCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aWQpIHtcbiAgICAgICAgY29uc3Qgc3BlYyA9IGdldFRocnVzdGVyQnlJZCh0aWQpO1xuICAgICAgICBpZiAoc3BlYykge1xuICAgICAgICAgIGNvbnN0IHNwciA9IHRoaXMuYWRkXG4gICAgICAgICAgICAuaW1hZ2UodHggLSA0LCB0eSwgc3BlYy50ZXh0dXJlS2V5KVxuICAgICAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgICAgICAuc2V0U2NhbGUoMC4yNClcbiAgICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICAgICAgaWYgKHNwZWMudGludCAhPT0gdW5kZWZpbmVkKSBzcHIuc2V0VGludChzcGVjLnRpbnQpO1xuICAgICAgICAgIHNwci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2Fzc2VtYmx5JykgcmV0dXJuO1xuICAgICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgICAgdGhpcy5zbGVkQ29uZmlnLnRocnVzdGVySWRzW2ldID0gbnVsbDtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3JlbW92ZScsIDAuNik7XG4gICAgICAgICAgICB0aGlzLnJlZnJlc2hTbGVkVmlzdWFscygpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVBc3NlbWJseVRlbGVtZXRyeSgpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc2xlZENvbnRhaW5lci5hZGRBdChzcHIsIDApO1xuICAgICAgICAgIHRoaXMudGhydXN0ZXJTcHJpdGVzLnB1c2goc3ByKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRocnVzdGVyU3ByaXRlcy5wdXNoKG51bGwpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRocnVzdGVyU3ByaXRlcy5wdXNoKG51bGwpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENhcmdvIGRlY2sgc2xvdHMgKGZsdXNoIG9uIGZsYXQgaG9yaXpvbnRhbCBkZWNrLCBzZW5zb3IgYXQgZnJvbnQgb2YgZGVjaylcbiAgICB0aGlzLnNlbnNvclNwcml0ZS5zZXRQb3NpdGlvbigzNCwgLTI2KTtcbiAgICBjb25zdCBjYXJnb1N0YXJ0WCA9IC02MjtcbiAgICBjb25zdCBjYXJnb1NwYWNpbmcgPSBmcmFtZS5jYXJnb1Nsb3RzID09PSA0ID8gMjYgOiAzNDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZnJhbWUuY2FyZ29TbG90czsgaSsrKSB7XG4gICAgICBjb25zdCBjeCA9IGNhcmdvU3RhcnRYICsgaSAqIGNhcmdvU3BhY2luZztcbiAgICAgIGNvbnN0IGN5ID0gLTI2O1xuICAgICAgY29uc3QgY2lkID0gdGhpcy5zbGVkQ29uZmlnLmNhcmdvSWRzW2ldO1xuXG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2Fzc2VtYmx5Jykge1xuICAgICAgICBjb25zdCBzbG90R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgc2xvdEdmeC5saW5lU3R5bGUoMiwgY2lkID8gMHg1NGQyZDIgOiAweDk5ZjZlNCwgY2lkID8gMC40IDogMC44NSk7XG4gICAgICAgIHNsb3RHZnguc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAxNCwgY3kgLSAzMCwgMjgsIDI4LCA0KTtcbiAgICAgICAgdGhpcy5zbGVkQ29udGFpbmVyLmFkZChzbG90R2Z4KTtcbiAgICAgICAgdGhpcy5zbG90VmlzdWFscy5wdXNoKHNsb3RHZngpO1xuICAgICAgfVxuXG4gICAgICBpZiAoY2lkKSB7XG4gICAgICAgIGNvbnN0IHNwZWMgPSBnZXRDYXJnb0J5SWQoY2lkKTtcbiAgICAgICAgaWYgKHNwZWMpIHtcbiAgICAgICAgICBjb25zdCBzcHIgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLmltYWdlKGN4LCBjeSArIDIsIHNwZWMudGV4dHVyZUtleSlcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAgICAgLnNldFNjYWxlKDAuMTQ1ICogKHNwZWMuc2NhbGUgPz8gMSkpXG4gICAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICAgIGlmIChzcGVjLnRpbnQgIT09IHVuZGVmaW5lZCkgc3ByLnNldFRpbnQoc3BlYy50aW50KTtcbiAgICAgICAgICBzcHIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdhc3NlbWJseScpIHJldHVybjtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICAgIHRoaXMuc2xlZENvbmZpZy5jYXJnb0lkc1tpXSA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9yZW1vdmUnLCAwLjYpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoU2xlZFZpc3VhbHMoKTtcbiAgICAgICAgICAgIHRoaXMudXBkYXRlQXNzZW1ibHlUZWxlbWV0cnkoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLnNsZWRDb250YWluZXIuYWRkKHNwcik7XG4gICAgICAgICAgdGhpcy5jYXJnb1Nwcml0ZXMucHVzaChzcHIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2FyZ29TcHJpdGVzLnB1c2gobnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FyZ29TcHJpdGVzLnB1c2gobnVsbCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBc3NlbWJseVRlbGVtZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCB0cmlhbCA9IHRoaXMuZ2V0Q3VycmVudFRyaWFsKCk7XG4gICAgY29uc3Qgc3VtbWFyeTogUGh5c2ljc1N1bW1hcnkgPSBjb21wdXRlUGh5c2ljc1N1bW1hcnkodGhpcy5zbGVkQ29uZmlnLCB0cmlhbCk7XG5cbiAgICB0aGlzLnRyaWFsVGl0bGVUZXh0LnNldFRleHQodHJpYWwudGl0bGUpO1xuICAgIGNvbnN0IG1pbk1hc3NTdHIgPSB0cmlhbC5taW5Ub3RhbE1hc3NLZyA/IGAgIHwgIE1JTiBNQVNTOiAke3RyaWFsLm1pblRvdGFsTWFzc0tnfSBrZ2AgOiAnJztcbiAgICB0aGlzLnRyaWFsR29hbFRleHQuc2V0VGV4dChcbiAgICAgIGBUQVJHRVQgYTogJHt0cmlhbC50YXJnZXRBY2NlbE1zMi50b0ZpeGVkKDIpfSBcdTAwQjEke3RyaWFsLnRvbGVyYW5jZU1zMi50b0ZpeGVkKDIpfSBtL3NcdTAwQjIgIHwgIE1BWCBHOiAke3RyaWFsLm1heEdMaW1pdC50b0ZpeGVkKDIpfSBHJHttaW5NYXNzU3RyfWBcbiAgICApO1xuXG4gICAgdGhpcy5lcXVhdGlvblRleHQuc2V0VGV4dChcbiAgICAgIGBGID0gJHtzdW1tYXJ5LnRvdGFsRm9yY2VOfSBOICBcdTAwRjcgIG0gPSAke3N1bW1hcnkudG90YWxNYXNzS2d9IGtnICA9ICBhID0gJHtzdW1tYXJ5LmFjY2VsTXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMmBcbiAgICApO1xuXG4gICAgaWYgKHN1bW1hcnkudG90YWxGb3JjZU4gPT09IDApIHtcbiAgICAgIHRoaXMuZXF1YXRpb25TdGF0dXNUZXh0LnNldFRleHQoJ1NOQVAgQSBUSFJVU1RFUiBUTyBBREQgRk9SQ0UnKS5zZXRDb2xvcignI2ZmZDE2NicpO1xuICAgIH0gZWxzZSBpZiAoc3VtbWFyeS5vdmVyR0xpbWl0KSB7XG4gICAgICB0aGlzLmVxdWF0aW9uU3RhdHVzVGV4dC5zZXRUZXh0KCdXQVJOSU5HOiBHLUxJTUlUIEVYQ0VFREVEISBTRU5TT1IgV0lMTCBTTkFQIScpLnNldENvbG9yKCcjZmY1YzVjJyk7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2Fzc2VtYmx5Jykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9hbGFybScsIDAuNDUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoIXN1bW1hcnkubWVldHNNaW5NYXNzKSB7XG4gICAgICB0aGlzLmVxdWF0aW9uU3RhdHVzVGV4dFxuICAgICAgICAuc2V0VGV4dChgQUREIENBUkdPOiBORUVEID49ICR7dHJpYWwubWluVG90YWxNYXNzS2d9IGtnIFRPVEFMIE1BU1NgKVxuICAgICAgICAuc2V0Q29sb3IoJyNmZjlmNDMnKTtcbiAgICB9IGVsc2UgaWYgKHN1bW1hcnkuaW5UYXJnZXRXaW5kb3cpIHtcbiAgICAgIHRoaXMuZXF1YXRpb25TdGF0dXNUZXh0LnNldFRleHQoJ0NBTElCUkFUSU9OIElOIFRBUkdFVCBXSU5ET1cgXHUyMDE0IFJFQURZIFRPIExBVU5DSCEnKS5zZXRDb2xvcignIzJlY2M3MScpO1xuICAgIH0gZWxzZSBpZiAoc3VtbWFyeS5hY2NlbE1zMiA8IHRyaWFsLnRhcmdldEFjY2VsTXMyKSB7XG4gICAgICB0aGlzLmVxdWF0aW9uU3RhdHVzVGV4dC5zZXRUZXh0KCdBQ0NFTCBUT08gTE9XIFx1MjAxNCBBREQgVEhSVVNUIE9SIFJFTU9WRSBNQVNTJykuc2V0Q29sb3IoJyM3NGI5ZmYnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5lcXVhdGlvblN0YXR1c1RleHQuc2V0VGV4dCgnQUNDRUwgVE9PIEhJR0ggXHUyMDE0IEFERCBNQVNTIE9SIFJFRFVDRSBUSFJVU1QnKS5zZXRDb2xvcignI2ZmOWY0MycpO1xuICAgIH1cblxuICAgIHRoaXMuaGludEJhbm5lclRleHQuc2V0VGV4dCh0cmlhbC5oaW50KTtcblxuICAgIHRoaXMuZ0RpYWwuc2V0RGlhbFN0YXRlKHtcbiAgICAgIGN1cnJlbnRHOiBzdW1tYXJ5LmdGb3JjZSxcbiAgICAgIGN1cnJlbnRBY2NlbE1zMjogc3VtbWFyeS5hY2NlbE1zMixcbiAgICAgIHRhcmdldEFjY2VsTXMyOiB0cmlhbC50YXJnZXRBY2NlbE1zMixcbiAgICAgIHRvbGVyYW5jZU1zMjogdHJpYWwudG9sZXJhbmNlTXMyLFxuICAgICAgbWF4R0xpbWl0OiB0cmlhbC5tYXhHTGltaXQsXG4gICAgICBhbGFybUFjdGl2ZTogc3VtbWFyeS5vdmVyR0xpbWl0LFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWRyYXdMYXVuY2hCdXR0b24oKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hSdW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdhc3NlbWJseScpIHJldHVybjtcbiAgICBjb25zdCB0cmlhbCA9IHRoaXMuZ2V0Q3VycmVudFRyaWFsKCk7XG4gICAgY29uc3Qgc3VtbWFyeSA9IGNvbXB1dGVQaHlzaWNzU3VtbWFyeSh0aGlzLnNsZWRDb25maWcsIHRyaWFsKTtcbiAgICBpZiAoc3VtbWFyeS50b3RhbEZvcmNlTiA8PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9mYWlsJywgMC41KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuZXF1YXRpb25UZXh0LFxuICAgICAgICBzY2FsZVg6IDEuMDgsXG4gICAgICAgIHNjYWxlWTogMS4wOCxcbiAgICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBwbmV1bWF0aWMgbGV2ZXIgcHVsbFxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2xldmVyJywgMC43NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMubGV2ZXJTcHJpdGUsXG4gICAgICByb3RhdGlvbjogMC40NSxcbiAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuY3VycmVudEZvcmNlTiA9IHN1bW1hcnkudG90YWxGb3JjZU47XG4gICAgdGhpcy5jdXJyZW50TWFzc0tnID0gc3VtbWFyeS50b3RhbE1hc3NLZztcbiAgICB0aGlzLnNsZWRBY2NlbE1zMiA9IHN1bW1hcnkuYWNjZWxNczI7XG4gICAgdGhpcy5wZWFrRyA9IHN1bW1hcnkuZ0ZvcmNlO1xuICAgIHRoaXMuYWN0aXZlQ2FyZ29JbmRpY2VzID0gW107XG4gICAgdGhpcy5zbGVkQ29uZmlnLmNhcmdvSWRzLmZvckVhY2goKGNpZCwgaWR4KSA9PiB7XG4gICAgICBpZiAoY2lkKSB0aGlzLmFjdGl2ZUNhcmdvSW5kaWNlcy5wdXNoKGlkeCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNldFBoYXNlKCdydW5uaW5nJyk7XG4gICAgdGhpcy5yZWZyZXNoU2xlZFZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZHJhd1N0YWJpbGl6ZUJ1dHRvbigpO1xuXG4gICAgLy8gU2hvdyBnaG9zdCB0cmFjZSBzbGVkIGlmIHByZXZpb3VzIGJlc3QgZXhpc3RzXG4gICAgY29uc3QgcmVjID0gdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RyaWFsLmlkXTtcbiAgICBpZiAocmVjICYmIHJlYy5naG9zdCAmJiByZWMuZ2hvc3QubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5naG9zdENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5naG9zdENvbnRhaW5lci5zZXRQb3NpdGlvbihTTEVEX0xBVU5DSF9YLCB0aGlzLnJhaWxZKTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpbW1lZGlhdGUgRy1saW1pdCBzbmFwIG9uIGxhdW5jaCFcbiAgICBpZiAoc3VtbWFyeS5vdmVyR0xpbWl0KSB7XG4gICAgICB0aGlzLnRyaWdnZXJTZW5zb3JTbmFwKCdsYXVuY2gnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnN0YXJ0Um9ja2V0Um9hcihNYXRoLm1pbigxLCB0aGlzLmN1cnJlbnRGb3JjZU4gLyAzMDAwKSk7XG4gICAgdGhpcy5jdXJyZW50R2hvc3RMb2cgPSBbeyB0OiAwLCB4TTogMCB9XTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNlbnNvclNuYXAod2hlbjogJ2xhdW5jaCcgfCAnbWlkcnVuJyk6IHZvaWQge1xuICAgIHRoaXMuc2Vuc29yU25hcHBlZEF0ID0gd2hlbjtcbiAgICB0aGlzLnNuYXBBYm9ydFRpbWVyID0gMS4yNTtcbiAgICB0aGlzLnNlbnNvclNwcml0ZS5zZXRUZXh0dXJlKCdzZW5zb3JfYnJva2VuJyk7XG4gICAgdGhpcy5hdWRpby5zdG9wUm9ja2V0Um9hcigpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2FsYXJtJywgMC43NSk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc25hcF9nbGFzcycsIDAuODUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI4MCwgMC4wMTIpO1xuXG4gICAgLy8gQnVyc3Qgc3BhcmtzIGZyb20gc2Vuc29yXG4gICAgY29uc3Qgc3ggPSB0aGlzLnNsZWRDb250YWluZXIueCArIDQ4O1xuICAgIGNvbnN0IHN5ID0gdGhpcy5zbGVkQ29udGFpbmVyLnkgLSA0NjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtTWF0aC5QSSwgMCk7XG4gICAgICBjb25zdCBzcGQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oODAsIDI5MCk7XG4gICAgICB0aGlzLnNwYXJrUGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBzeCxcbiAgICAgICAgeTogc3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkICsgdGhpcy5zbGVkVmVsTXMgKiA1LFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDQwLFxuICAgICAgICBsaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC44NSksXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IDB4ZmZkMTY2IDogMHhmZjVjNWMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuZ0RpYWwudGljayhkdCk7XG4gICAgdGhpcy5kcmF3SGVhdFdhdmVzKCk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICBpZiAodGhpcy5zcGFjZUtleSAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5zcGFjZUtleSkpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYXNzZW1ibHknKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5sYXVuY2hSdW4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5lbnRlcktleSAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5lbnRlcktleSkpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncnVubmluZycpIHtcbiAgICAgIGlmICh0aGlzLnNwYWNlS2V5KSB7XG4gICAgICAgIGlmICh0aGlzLnNwYWNlS2V5LmlzRG93bikge1xuICAgICAgICAgIHRoaXMuaXNTdGFiaWxpemluZyA9IHRydWU7XG4gICAgICAgIH0gZWxzZSBpZiAoIXRoaXMuaW5wdXQuYWN0aXZlUG9pbnRlci5pc0Rvd24pIHtcbiAgICAgICAgICB0aGlzLmlzU3RhYmlsaXppbmcgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zdGVwUnVubmluZ1BoYXNlKGR0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3VidGxlIGlkbGUgYm9iIG9uIGVuZ2luZWVyICYgbGV2ZXIgcHJvbXB0XG4gICAgICB0aGlzLmxldmVyUHJvbXB0VGV4dC55ID0gdGhpcy5yYWlsWSAtIDk0ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNCkgKiAzO1xuICAgIH1cblxuICAgIHRoaXMuc3RlcFNwYXJrc0FuZERlYnJpcyhkdCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBSdW5uaW5nUGhhc2UoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHRyaWFsID0gdGhpcy5nZXRDdXJyZW50VHJpYWwoKTtcbiAgICBjb25zdCBmcmFtZSA9IGdldEZyYW1lQnlJZCh0aGlzLnNsZWRDb25maWcuZnJhbWVJZCk7XG5cbiAgICAvLyBBbmltYXRlIGR1c3QgZGV2aWxzIHN3aXJsaW5nXG4gICAgZm9yIChjb25zdCBkZCBvZiB0aGlzLndvcmxkRHVzdERldmlscykge1xuICAgICAgZGQuc3ByaXRlLnNjYWxlWCA9IDAuNDYgKiAoMSArIDAuMDggKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxMSArIGRkLnBvc2l0aW9uTSkpO1xuICAgICAgZGQuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogOSArIGRkLnBvc2l0aW9uTSkgKiAwLjA2O1xuICAgIH1cblxuICAgIC8vIElmIHNlbnNvciBzbmFwcGVkLCBjb2FzdCB0byBhIHN0b3AgYnJpZWZseSB0aGVuIHNob3cgcmVzdWx0XG4gICAgaWYgKHRoaXMuc2Vuc29yU25hcHBlZEF0ICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMuc25hcEFib3J0VGltZXIgLT0gZHQ7XG4gICAgICB0aGlzLnNsZWRWZWxNcyA9IE1hdGgubWF4KDAsIHRoaXMuc2xlZFZlbE1zIC0gMTQgKiBkdCk7XG4gICAgICB0aGlzLnNsZWREaXN0TSArPSB0aGlzLnNsZWRWZWxNcyAqIGR0O1xuICAgICAgdGhpcy51cGRhdGVTbGVkQW5kQ2FtZXJhKCk7XG4gICAgICB0aGlzLmV4aGF1c3RHZnguY2xlYXIoKTtcbiAgICAgIHRoaXMuZG93bmZvcmNlR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5zbmFwQWJvcnRUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY29uY2x1ZGVSdW4oKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBJZiBjcm9zc2VkIGZpbmlzaCBsaW5lLCBob2xkIGJyaWVmIGNlbGVicmF0b3J5IGZsYXNoIHRoZW4gc2hvdyByZXN1bHRcbiAgICBpZiAodGhpcy5maW5pc2hlZFRyYWNrKSB7XG4gICAgICB0aGlzLmZpbmlzaEhvbGRUaW1lciAtPSBkdDtcbiAgICAgIHRoaXMuc2xlZFZlbE1zID0gTWF0aC5tYXgoMCwgdGhpcy5zbGVkVmVsTXMgKiAoMSAtIGR0ICogMi40KSk7XG4gICAgICB0aGlzLnNsZWREaXN0TSArPSB0aGlzLnNsZWRWZWxNcyAqIGR0O1xuICAgICAgdGhpcy51cGRhdGVTbGVkQW5kQ2FtZXJhKCk7XG4gICAgICB0aGlzLmV4aGF1c3RHZnguY2xlYXIoKTtcbiAgICAgIHRoaXMuZG93bmZvcmNlR2Z4LmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5maW5pc2hIb2xkVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmNvbmNsdWRlUnVuKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVhbC10aW1lIEZfbmV0ID0gbSAqIGEga2luZW1hdGljc1xuICAgIHRoaXMucnVuVGltZSArPSBkdDtcbiAgICB0aGlzLnNsZWRBY2NlbE1zMiA9IHRoaXMuY3VycmVudE1hc3NLZyA+IDAgPyB0aGlzLmN1cnJlbnRGb3JjZU4gLyB0aGlzLmN1cnJlbnRNYXNzS2cgOiAwO1xuICAgIGNvbnN0IGN1cnJlbnRHID0gdGhpcy5zbGVkQWNjZWxNczIgLyBHUkFWSVRZX01TMjtcbiAgICBpZiAoY3VycmVudEcgPiB0aGlzLnBlYWtHKSB0aGlzLnBlYWtHID0gY3VycmVudEc7XG5cbiAgICAvLyBDaGVjayBtaWQtcnVuIEctbGltaXQgdmlvbGF0aW9uIChlLmcuLCBhZnRlciBsb3NpbmcgY2FyZ28gaW4gZHVzdCBkZXZpbCEpXG4gICAgaWYgKHRoaXMuc2xlZEFjY2VsTXMyID4gdHJpYWwubWF4R0xpbWl0ICogR1JBVklUWV9NUzIgKyAwLjAxKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTZW5zb3JTbmFwKCdtaWRydW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNsZWRWZWxNcyArPSB0aGlzLnNsZWRBY2NlbE1zMiAqIGR0O1xuICAgIHRoaXMuc2xlZERpc3RNICs9IHRoaXMuc2xlZFZlbE1zICogZHQ7XG5cbiAgICAvLyBMb2cgZ2hvc3QgdHJhY2UgZXZlcnkgMC4xMnNcbiAgICB0aGlzLmdob3N0U2FtcGxlVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuZ2hvc3RTYW1wbGVUaW1lciA+PSAwLjEyKSB7XG4gICAgICB0aGlzLmdob3N0U2FtcGxlVGltZXIgPSAwO1xuICAgICAgdGhpcy5jdXJyZW50R2hvc3RMb2cucHVzaCh7XG4gICAgICAgIHQ6IE1hdGgucm91bmQodGhpcy5ydW5UaW1lICogMTAwKSAvIDEwMCxcbiAgICAgICAgeE06IE1hdGgucm91bmQodGhpcy5zbGVkRGlzdE0gKiAxMCkgLyAxMCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBnaG9zdCBzbGVkIHBvc2l0aW9uXG4gICAgY29uc3QgcmVjID0gdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RyaWFsLmlkXTtcbiAgICBpZiAocmVjICYmIHJlYy5naG9zdCAmJiByZWMuZ2hvc3QubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgZ3hNID0gaW50ZXJwb2xhdGVHaG9zdFgocmVjLmdob3N0LCB0aGlzLnJ1blRpbWUpO1xuICAgICAgaWYgKGd4TSAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLmdob3N0Q29udGFpbmVyLnNldFBvc2l0aW9uKFNMRURfTEFVTkNIX1ggKyBneE0gKiBQWF9QRVJfTUVURVIsIHRoaXMucmFpbFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIE9wdGljYWwgTWlyYWdlIFpvbmVzXG4gICAgbGV0IG9wdGljYWwgPSAxLjA7XG4gICAgZm9yIChjb25zdCBteiBvZiB0aGlzLndvcmxkTWlyYWdlcykge1xuICAgICAgaWYgKHRoaXMuc2xlZERpc3RNID49IG16LnN0YXJ0TSAmJiB0aGlzLnNsZWREaXN0TSA8PSBtei5lbmRNKSB7XG4gICAgICAgIG9wdGljYWwgPSBtei5vcHRpY2FsRmFjdG9yO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5pbk1pcmFnZU9wdGljYWxGYWN0b3IgPSBvcHRpY2FsO1xuICAgIHRoaXMubWlyYWdlQmFkZ2Uuc2V0VmlzaWJsZShNYXRoLmFicyhvcHRpY2FsIC0gMS4wKSA+IDAuMDUpO1xuXG4gICAgLy8gQ2hlY2sgRHVzdCBEZXZpbHNcbiAgICBmb3IgKGNvbnN0IGRkIG9mIHRoaXMud29ybGREdXN0RGV2aWxzKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnModGhpcy5zbGVkRGlzdE0gLSBkZC5wb3NpdGlvbk0pO1xuICAgICAgaWYgKGRpc3QgPCBkZC53aWR0aE0gKiAwLjUgJiYgIWRkLnRyaWdnZXJlZCkge1xuICAgICAgICBkZC50cmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9kdXN0X2RldmlsJywgMC43Mik7XG4gICAgICAgIGNvbnN0IHN0YWJpbGl6ZWQgPSB0aGlzLmlzU3RhYmlsaXppbmcgfHwgZnJhbWUuZHVzdFJlc2lzdGFuY2UgPj0gMC44NTtcbiAgICAgICAgY29uc3QgbGlmdEltcHVsc2UgPSBzdGFiaWxpemVkID8gLTY1IDogLTE5NSAqIGRkLmludGVuc2l0eTtcbiAgICAgICAgdGhpcy5zbGVkTGlmdFZ5ID0gbGlmdEltcHVsc2U7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgc3RhYmlsaXplZCA/IDAuMDAzIDogMC4wMDgpO1xuXG4gICAgICAgIC8vIFNjYXR0ZXIgdW5zZWN1cmVkIGNhcmdvIGNyYXRlIGlmIG5vdCBzdGFiaWxpemVkIGFuZCBub3QgY2xhbXBlZCFcbiAgICAgICAgaWYgKCFzdGFiaWxpemVkICYmIHRoaXMuYWN0aXZlQ2FyZ29JbmRpY2VzLmxlbmd0aCA+IDAgJiYgZnJhbWUuZHVzdFJlc2lzdGFuY2UgPCAwLjgpIHtcbiAgICAgICAgICBjb25zdCBzY2F0dGVyQ2hhbmNlID0gMSAtIGZyYW1lLmR1c3RSZXNpc3RhbmNlO1xuICAgICAgICAgIGlmIChzY2F0dGVyQ2hhbmNlID4gMC4zNSkge1xuICAgICAgICAgICAgdGhpcy5zY2F0dGVyT25lQ2FyZ29DcmF0ZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFZlcnRpY2FsIHN1c3BlbnNpb24gc3ByaW5nIGZvciBzbGVkIGxpZnRcbiAgICB0aGlzLnNsZWRMaWZ0VnkgKz0gNTIwICogZHQ7XG4gICAgdGhpcy5zbGVkTGlmdFkgKz0gdGhpcy5zbGVkTGlmdFZ5ICogZHQ7XG4gICAgaWYgKHRoaXMuc2xlZExpZnRZID4gMCkge1xuICAgICAgdGhpcy5zbGVkTGlmdFkgPSAwO1xuICAgICAgdGhpcy5zbGVkTGlmdFZ5ID0gMDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgbGl2ZSB0ZWxlbWV0cnkgJiBHLWZvcmNlIGRpYWxcbiAgICB0aGlzLmVxdWF0aW9uVGV4dC5zZXRUZXh0KFxuICAgICAgYEYgPSAke3RoaXMuY3VycmVudEZvcmNlTn0gTiAgXHUwMEY3ICBtID0gJHt0aGlzLmN1cnJlbnRNYXNzS2d9IGtnICA9ICBhID0gJHt0aGlzLnNsZWRBY2NlbE1zMi50b0ZpeGVkKDIpfSBtL3NcdTAwQjJgXG4gICAgKTtcbiAgICBjb25zdCBpbldpbiA9IE1hdGguYWJzKHRoaXMuc2xlZEFjY2VsTXMyIC0gdHJpYWwudGFyZ2V0QWNjZWxNczIpIDw9IHRyaWFsLnRvbGVyYW5jZU1zMiArIDAuMDE7XG4gICAgdGhpcy5lcXVhdGlvblN0YXR1c1RleHRcbiAgICAgIC5zZXRUZXh0KGluV2luID8gJ09OIFRBUkdFVCBcdTIwMTQgS0VFUCBJVCBTVEVBRFkhJyA6ICdSVU5OSU5HIFRFU1QgVFJBQ0suLi4nKVxuICAgICAgLnNldENvbG9yKGluV2luID8gJyMyZWNjNzEnIDogJyNmZmQxNjYnKTtcblxuICAgIGNvbnN0IG5lYXJMaW1pdCA9IGN1cnJlbnRHID4gdHJpYWwubWF4R0xpbWl0ICogMC45O1xuICAgIGlmIChuZWFyTGltaXQpIHtcbiAgICAgIHRoaXMuYWxhcm1CZWVwQ29vbGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5hbGFybUJlZXBDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWxhcm1CZWVwQ29vbGRvd24gPSAwLjU1O1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9hbGFybScsIDAuMzUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZ0RpYWwuc2V0RGlhbFN0YXRlKHtcbiAgICAgIGN1cnJlbnRHLFxuICAgICAgY3VycmVudEFjY2VsTXMyOiB0aGlzLnNsZWRBY2NlbE1zMixcbiAgICAgIHRhcmdldEFjY2VsTXMyOiB0cmlhbC50YXJnZXRBY2NlbE1zMixcbiAgICAgIHRvbGVyYW5jZU1zMjogdHJpYWwudG9sZXJhbmNlTXMyLFxuICAgICAgbWF4R0xpbWl0OiB0cmlhbC5tYXhHTGltaXQsXG4gICAgICBhbGFybUFjdGl2ZTogY3VycmVudEcgPiB0cmlhbC5tYXhHTGltaXQsXG4gICAgfSk7XG5cbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZVJvY2tldFJvYXIoTWF0aC5taW4oMSwgdGhpcy5zbGVkVmVsTXMgLyA2NSkpO1xuICAgIHRoaXMucmVkcmF3U3RhYmlsaXplQnV0dG9uKCk7XG4gICAgdGhpcy51cGRhdGVTbGVkQW5kQ2FtZXJhKCk7XG4gICAgdGhpcy5kcmF3Um9ja2V0RXhoYXVzdCgpO1xuXG4gICAgLy8gVXBkYXRlIHByb2dyZXNzIGJhclxuICAgIGNvbnN0IGZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNsZWREaXN0TSAvIHRyaWFsLnRyYWNrTGVuZ3RoTSwgMCwgMSk7XG4gICAgdGhpcy5ydW5Qcm9ncmVzc0ZpbGwud2lkdGggPSBNYXRoLm1heCg0LCBNYXRoLmZsb29yKDMxNiAqIGZyYWMpKTtcbiAgICB0aGlzLnJ1blByb2dyZXNzVGV4dC5zZXRUZXh0KFxuICAgICAgYCR7TWF0aC5taW4odHJpYWwudHJhY2tMZW5ndGhNLCBNYXRoLnJvdW5kKHRoaXMuc2xlZERpc3RNKSl9IG0gLyAke3RyaWFsLnRyYWNrTGVuZ3RoTX0gbSAgXHUyMDIyICB2ID0gJHt0aGlzLnNsZWRWZWxNcy50b0ZpeGVkKDEpfSBtL3NgXG4gICAgKTtcblxuICAgIC8vIENoZWNrIEZpbmlzaCBMaW5lIGNyb3NzaW5nXG4gICAgaWYgKHRoaXMuc2xlZERpc3RNID49IHRyaWFsLnRyYWNrTGVuZ3RoTSkge1xuICAgICAgdGhpcy5maW5pc2hlZFRyYWNrID0gdHJ1ZTtcbiAgICAgIHRoaXMuZmluaXNoSG9sZFRpbWVyID0gMC45NTtcbiAgICAgIHRoaXMuY3VycmVudEdob3N0TG9nLnB1c2goe1xuICAgICAgICB0OiBNYXRoLnJvdW5kKHRoaXMucnVuVGltZSAqIDEwMCkgLyAxMDAsXG4gICAgICAgIHhNOiB0cmlhbC50cmFja0xlbmd0aE0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYXVkaW8uc3RvcFJvY2tldFJvYXIoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2ZpbmlzaCcsIDAuOCk7XG5cbiAgICAgIC8vIERpZ2l0YWwgRmluaXNoLUxpbmUgU3Ryb2JlIEZsYXNoIVxuICAgICAgdGhpcy5maW5pc2hMZWRUZXh0LnNldFRleHQoYGEgPSAke3RoaXMuc2xlZEFjY2VsTXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMmApO1xuICAgICAgdGhpcy5maW5pc2hGbGFzaFJlY3Quc2V0QWxwaGEoMC43NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmZpbmlzaEZsYXNoUmVjdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2NhdHRlck9uZUNhcmdvQ3JhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdElkeCA9IHRoaXMuYWN0aXZlQ2FyZ29JbmRpY2VzLnBvcCgpO1xuICAgIGlmIChzbG90SWR4ID09PSB1bmRlZmluZWQpIHJldHVybjtcbiAgICBjb25zdCBjaWQgPSB0aGlzLnNsZWRDb25maWcuY2FyZ29JZHNbc2xvdElkeF07XG4gICAgY29uc3Qgc3BlYyA9IGNpZCA/IGdldENhcmdvQnlJZChjaWQpIDogdW5kZWZpbmVkO1xuICAgIGlmICghc3BlYykgcmV0dXJuO1xuXG4gICAgdGhpcy5jdXJyZW50TWFzc0tnID0gTWF0aC5tYXgoNTAsIHRoaXMuY3VycmVudE1hc3NLZyAtIHNwZWMubWFzc0tnKTtcbiAgICB0aGlzLmNyYXRlc0xvc3QgKz0gMTtcblxuICAgIGNvbnN0IHNwciA9IHRoaXMuY2FyZ29TcHJpdGVzW3Nsb3RJZHhdO1xuICAgIGlmIChzcHIpIHtcbiAgICAgIGNvbnN0IHdvcmxkWCA9IHRoaXMuc2xlZENvbnRhaW5lci54ICsgc3ByLng7XG4gICAgICBjb25zdCB3b3JsZFkgPSB0aGlzLnNsZWRDb250YWluZXIueSArIHNwci55O1xuICAgICAgc3ByLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBmbHlpbmcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uod29ybGRYLCB3b3JsZFksIHNwZWMudGV4dHVyZUtleSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY2FsZShzcHIuc2NhbGVYKVxuICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgaWYgKHNwZWMudGludCAhPT0gdW5kZWZpbmVkKSBmbHlpbmcuc2V0VGludChzcGVjLnRpbnQpO1xuXG4gICAgICB0aGlzLmZseWluZ0NyYXRlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBmbHlpbmcsXG4gICAgICAgIHZ4OiB0aGlzLnNsZWRWZWxNcyAqIFBYX1BFUl9NRVRFUiAqIDAuMzUgLSAxMjAsXG4gICAgICAgIHZ5OiAtMjQwLFxuICAgICAgICB2cm90OiAtNC41LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTbGVkQW5kQ2FtZXJhKCk6IHZvaWQge1xuICAgIGNvbnN0IHdvcmxkWCA9IFNMRURfTEFVTkNIX1ggKyB0aGlzLnNsZWREaXN0TSAqIFBYX1BFUl9NRVRFUjtcbiAgICB0aGlzLnNsZWRDb250YWluZXIuc2V0UG9zaXRpb24od29ybGRYLCB0aGlzLnJhaWxZICsgdGhpcy5zbGVkTGlmdFkpO1xuICAgIHRoaXMuc2xlZENvbnRhaW5lci5zZXRSb3RhdGlvbihQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNsZWRMaWZ0VnkgKiAwLjAwMDUsIC0wLjE0LCAwLjA4KSk7XG5cbiAgICBjb25zdCB0YXJnZXRDYW1YID0gTWF0aC5tYXgoMCwgd29ybGRYIC0gdGhpcy52aWV3VyAqIDAuMyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2Nyb2xsWCA9IHRhcmdldENhbVg7XG5cbiAgICAvLyBPcHRpY2FsIG1pcmFnZSBzdWJ0bHkgc2hpZnRzIGFwcGFyZW50IHNjcm9sbCBzcGVlZCBvZiBza3kgJiB0cmFjayFcbiAgICBjb25zdCBtaXJhZ2VGYWN0b3IgPSB0aGlzLmluTWlyYWdlT3B0aWNhbEZhY3RvcjtcbiAgICB0aGlzLnNreVRpbGUudGlsZVBvc2l0aW9uWCA9IHRhcmdldENhbVggKiAwLjE0ICogbWlyYWdlRmFjdG9yO1xuICAgIHRoaXMudHJhY2tUaWxlLnRpbGVQb3NpdGlvblggPSB0YXJnZXRDYW1YICogbWlyYWdlRmFjdG9yO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Um9ja2V0RXhoYXVzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5leGhhdXN0R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBmcmFtZSA9IGdldEZyYW1lQnlJZCh0aGlzLnNsZWRDb25maWcuZnJhbWVJZCk7XG4gICAgY29uc3QgdGhydXN0ZXJZT2Zmc2V0cyA9IGZyYW1lLnRocnVzdGVyU2xvdHMgPT09IDIgPyBbLTI2LCAtNF0gOiBbLTM4LCAtMTgsIDJdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmcmFtZS50aHJ1c3RlclNsb3RzOyBpKyspIHtcbiAgICAgIGNvbnN0IHRpZCA9IHRoaXMuc2xlZENvbmZpZy50aHJ1c3Rlcklkc1tpXTtcbiAgICAgIGlmICghdGlkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHNwZWMgPSBnZXRUaHJ1c3RlckJ5SWQodGlkKTtcbiAgICAgIGlmICghc3BlYykgY29udGludWU7XG4gICAgICBjb25zdCBmeCA9IHRoaXMuc2xlZENvbnRhaW5lci54IC0gMTQ2O1xuICAgICAgY29uc3QgZnkgPSB0aGlzLnNsZWRDb250YWluZXIueSArIHRocnVzdGVyWU9mZnNldHNbaV07XG4gICAgICBjb25zdCBsZW4gPSA1NCArIChzcGVjLmZvcmNlTiAvIDUwMCkgKiAzNCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDUyICsgaSAqIDIpICogMTY7XG5cbiAgICAgIC8vIE91dGVyIGRlZXAgb3JhbmdlLXJlZCBmbGFtZSBnbG93XG4gICAgICBnLmZpbGxTdHlsZSgweGU2MzkxNywgMC41NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShmeCArIDQsIGZ5IC0gMTYsIGZ4ICsgNCwgZnkgKyAxNiwgZnggLSBsZW4gKiAxLjE4LCBmeSk7XG4gICAgICAvLyBNaWQgYnJpZ2h0IGZsYW1lXG4gICAgICBnLmZpbGxTdHlsZSgweGZmOGMxYSwgMC45KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKGZ4ICsgMiwgZnkgLSAxMiwgZnggKyAyLCBmeSArIDEyLCBmeCAtIGxlbiwgZnkpO1xuICAgICAgLy8gSW5uZXIgd2hpdGUteWVsbG93IGhvdCBjb3JlXG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjdiOCwgMC45OCk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShmeCwgZnkgLSA2LCBmeCwgZnkgKyA2LCBmeCAtIGxlbiAqIDAuNiwgZnkpO1xuICAgIH1cblxuICAgIC8vIFNwYXduIG9jY2FzaW9uYWwgaG90IGV4aGF1c3QgZW1iZXIgLyBzYWx0IHNwcmF5XG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjQ1ICYmIHRoaXMuc3BhcmtQYXJ0aWNsZXMubGVuZ3RoIDwgNDApIHtcbiAgICAgIHRoaXMuc3BhcmtQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuc2xlZENvbnRhaW5lci54IC0gMTUwLFxuICAgICAgICB5OiB0aGlzLnNsZWRDb250YWluZXIueSAtIDEyICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMCwgMTIpLFxuICAgICAgICB2eDogLVBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxNDAsIDMyMCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTM1LCAyNSksXG4gICAgICAgIGxpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjE4LCAwLjM4KSxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAweGZmYjczMiA6IDB4ZjVlYmQ2LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gRG93bmZvcmNlIHN0YWJpbGl6ZXIgY3lhbiB2ZW50IGpldHNcbiAgICBjb25zdCBkZyA9IHRoaXMuZG93bmZvcmNlR2Z4O1xuICAgIGRnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuaXNTdGFiaWxpemluZykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnNsZWRDb250YWluZXIueDtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy5zbGVkQ29udGFpbmVyLnkgLSA0NjtcbiAgICAgIGRnLmZpbGxTdHlsZSgweDRkZWVlYSwgMC43OCk7XG4gICAgICBkZy5maWxsVHJpYW5nbGUoc3ggLSAyOCwgc3ksIHN4IC0gMTIsIHN5LCBzeCAtIDIwLCBzeSAtIDM0IC0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNTApICogNik7XG4gICAgICBkZy5maWxsVHJpYW5nbGUoc3ggKyAxMCwgc3ksIHN4ICsgMjYsIHN5LCBzeCArIDE4LCBzeSAtIDM0IC0gTWF0aC5jb3ModGhpcy5zaW1UaW1lICogNTApICogNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGVhdFdhdmVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmhlYXRXYXZlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBpbnRlbnNpdHkgPSBNYXRoLmFicyh0aGlzLmluTWlyYWdlT3B0aWNhbEZhY3RvciAtIDEuMCkgPiAwLjA1ID8gMC4zNiA6IDAuMTQ7XG4gICAgY29uc3Qgd2F2ZUNvdW50ID0gTWF0aC5hYnModGhpcy5pbk1pcmFnZU9wdGljYWxGYWN0b3IgLSAxLjApID4gMC4wNSA/IDYgOiAzO1xuICAgIGNvbnN0IGJhc2VZID0gdGhpcy5yYWlsWSAtIDUwO1xuXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZmY4ZGMsIGludGVuc2l0eSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3YXZlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgeSA9IGJhc2VZIC0gaSAqIDE4O1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IHggPSAwOyB4IDw9IHRoaXMudmlld1c7IHggKz0gNDgpIHtcbiAgICAgICAgY29uc3Qgd3kgPSB5ICsgTWF0aC5zaW4oeCAqIDAuMDIgKyB0aGlzLnNpbVRpbWUgKiAoMy41ICsgaSAqIDAuNikgKyBpKSAqIDQ7XG4gICAgICAgIGlmICh4ID09PSAwKSBnLm1vdmVUbyh4LCB3eSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8oeCwgd3kpO1xuICAgICAgfVxuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU3BhcmtzQW5kRGVicmlzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBGbHlpbmcgY3JhdGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmx5aW5nQ3JhdGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmYyA9IHRoaXMuZmx5aW5nQ3JhdGVzW2ldO1xuICAgICAgZmMudnkgKz0gNjgwICogZHQ7XG4gICAgICBmYy5zcHJpdGUueCArPSBmYy52eCAqIGR0O1xuICAgICAgZmMuc3ByaXRlLnkgKz0gZmMudnkgKiBkdDtcbiAgICAgIGZjLnNwcml0ZS5yb3RhdGlvbiArPSBmYy52cm90ICogZHQ7XG4gICAgICBpZiAoZmMuc3ByaXRlLnkgPiB0aGlzLnJhaWxZICsgODApIHtcbiAgICAgICAgZmMuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbHlpbmdDcmF0ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNwYXJrc1xuICAgIHRoaXMuc3BhcmtHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya1BhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLnNwYXJrUGFydGljbGVzW2ldO1xuICAgICAgc3AubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzcC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya1BhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AudnkgKz0gNTIwICogZHQ7XG4gICAgICBzcC54ICs9IHNwLnZ4ICogZHQ7XG4gICAgICBzcC55ICs9IHNwLnZ5ICogZHQ7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxTdHlsZShzcC5jb2xvciwgUGhhc2VyLk1hdGguQ2xhbXAoc3AubGlmZSAqIDIsIDAsIDEpKTtcbiAgICAgIHRoaXMuc3BhcmtHZnguZmlsbENpcmNsZShzcC54LCBzcC55LCAzLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29uY2x1ZGVSdW4oKTogdm9pZCB7XG4gICAgY29uc3QgdHJpYWwgPSB0aGlzLmdldEN1cnJlbnRUcmlhbCgpO1xuICAgIGNvbnN0IGF2Z0FjY2VsID1cbiAgICAgIHRoaXMucnVuVGltZSA+IDAuMSAmJiB0aGlzLmZpbmlzaGVkVHJhY2tcbiAgICAgICAgPyAoMiAqIHRyaWFsLnRyYWNrTGVuZ3RoTSkgLyAodGhpcy5ydW5UaW1lICogdGhpcy5ydW5UaW1lKVxuICAgICAgICA6IHRoaXMuc2xlZEFjY2VsTXMyO1xuXG4gICAgY29uc3QgcmVzdWx0ID0gZ3JhZGVSdW4oXG4gICAgICB0cmlhbCxcbiAgICAgIGF2Z0FjY2VsLFxuICAgICAgdGhpcy5wZWFrRyxcbiAgICAgIHRoaXMuY3VycmVudE1hc3NLZyxcbiAgICAgIHRoaXMuY3VycmVudEZvcmNlTixcbiAgICAgIHRoaXMucnVuVGltZSxcbiAgICAgIHRoaXMuY3JhdGVzTG9zdCxcbiAgICAgIHRoaXMuc2Vuc29yU25hcHBlZEF0XG4gICAgKTtcblxuICAgIC8vIFNhdmUgcHJvZ3Jlc3Npb24gJiBHaG9zdCBUcmFjZSFcbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuc2F2ZURhdGEucmVjb3Jkc1t0cmlhbC5pZF07XG4gICAgY29uc3QgZXJyID0gTWF0aC5hYnMocmVzdWx0Lm1lYXN1cmVkQWNjZWxNczIgLSB0cmlhbC50YXJnZXRBY2NlbE1zMik7XG4gICAgaWYgKHRoaXMuY3VycmVudEdob3N0TG9nLmxlbmd0aCA+IDIgJiYgKCFleGlzdGluZyB8fCAocmVzdWx0LnBhc3NlZCAmJiBlcnIgPCBleGlzdGluZy5iZXN0RXJyb3JNczIpKSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5yZWNvcmRzW3RyaWFsLmlkXSA9IHtcbiAgICAgICAgc3RhcnM6IE1hdGgubWF4KGV4aXN0aW5nPy5zdGFycyA/PyAwLCByZXN1bHQuc3RhcnMpLFxuICAgICAgICBiZXN0RXJyb3JNczI6IGVycixcbiAgICAgICAgYmVzdEFjY2VsTXMyOiByZXN1bHQubWVhc3VyZWRBY2NlbE1zMixcbiAgICAgICAgZ2hvc3Q6IHRoaXMuY3VycmVudEdob3N0TG9nLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAocmVzdWx0LnBhc3NlZCkge1xuICAgICAgaWYgKHRyaWFsLmluZGV4ICsgMSA+IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRUcmlhbE1heCAmJiB0cmlhbC5pbmRleCArIDEgPCBUUklBTFMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRUcmlhbE1heCA9IHRyaWFsLmluZGV4ICsgMTtcbiAgICAgIH1cbiAgICAgIGxldCB1bmxvY2tlZFNvbWV0aGluZyA9IGZhbHNlO1xuICAgICAgaWYgKHRyaWFsLnVubG9ja3NUaHJ1c3RlcklkICYmICF0aGlzLnNhdmVEYXRhLnVubG9ja2VkVGhydXN0ZXJzLmluY2x1ZGVzKHRyaWFsLnVubG9ja3NUaHJ1c3RlcklkKSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkVGhydXN0ZXJzLnB1c2godHJpYWwudW5sb2Nrc1RocnVzdGVySWQpO1xuICAgICAgICB1bmxvY2tlZFNvbWV0aGluZyA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodHJpYWwudW5sb2Nrc0ZyYW1lSWQgJiYgIXRoaXMuc2F2ZURhdGEudW5sb2NrZWRGcmFtZXMuaW5jbHVkZXModHJpYWwudW5sb2Nrc0ZyYW1lSWQpKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRGcmFtZXMucHVzaCh0cmlhbC51bmxvY2tzRnJhbWVJZCk7XG4gICAgICAgIHVubG9ja2VkU29tZXRoaW5nID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmICh1bmxvY2tlZFNvbWV0aGluZyAmJiB0cmlhbC5yZXdhcmRUZXh0KSB7XG4gICAgICAgIHJlc3VsdC5uZXdVbmxvY2tUZXh0ID0gdHJpYWwucmV3YXJkVGV4dDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfYmx1ZXByaW50JywgMC44KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVjb21wdXRlVG90YWxTY29yZSgpO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9mYWlsJywgMC43KTtcbiAgICB9XG5cbiAgICB0aGlzLnNldFBoYXNlKCdyZXN1bHQnKTtcbiAgICB0aGlzLnNob3dSZXN1bHRPdmVybGF5KHJlc3VsdCk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVRvdGFsU2NvcmUoKTogdm9pZCB7XG4gICAgbGV0IHN0YXJzID0gMDtcbiAgICBmb3IgKGNvbnN0IHJlYyBvZiBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZURhdGEucmVjb3JkcykpIHtcbiAgICAgIHN0YXJzICs9IHJlYy5zdGFycyB8fCAwO1xuICAgIH1cbiAgICB0aGlzLnRvdGFsU2NvcmUgPSBzdGFycyAqIDEwMDtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1Jlc3VsdE92ZXJsYXkocmVzdWx0OiBSdW5SZXN1bHQpOiB2b2lkIHtcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHRyaWFsID0gdGhpcy5nZXRDdXJyZW50VHJpYWwoKTtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIHcsIGgsIDB4MGYwYjA5LCAwLjU4KS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgY29uc3QgcHcgPSBNYXRoLm1pbig1NDAsIHcgLSAzMik7XG4gICAgY29uc3QgcGggPSBjb21wYWN0ID8gTWF0aC5taW4oMzQwLCBoIC0gMjQpIDogMzkwO1xuICAgIGNvbnN0IHB4ID0gdyAvIDIgLSBwdyAvIDI7XG4gICAgY29uc3QgcHkgPSBoIC8gMiAtIHBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MWUxNzEzLCAwLjk2KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChweCwgcHksIHB3LCBwaCwgMTQpO1xuICAgIGNhcmQubGluZVN0eWxlKDMsIHJlc3VsdC5wYXNzZWQgPyAweDJlY2M3MSA6IDB4ZTc0YzNjLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxNCk7XG5cbiAgICBjb25zdCBoZWFkZXJUZXh0ID0gcmVzdWx0LnBhc3NlZFxuICAgICAgPyBgVEVTVCBQQVNTRUQhICAkeydcdTI2MDUnLnJlcGVhdChyZXN1bHQuc3RhcnMpfSR7J1x1MjYwNicucmVwZWF0KDMgLSByZXN1bHQuc3RhcnMpfWBcbiAgICAgIDogcmVzdWx0LnJlYXNvbiA9PT0gJ3NlbnNvcl9zbmFwcGVkX2xhdW5jaCcgfHwgcmVzdWx0LnJlYXNvbiA9PT0gJ3NlbnNvcl9zbmFwcGVkX21pZHJ1bidcbiAgICAgID8gJ1NFTlNPUiBQQVlMT0FEIFNOQVBQRUQhJ1xuICAgICAgOiAnQ0FMSUJSQVRJT04gTUlTU0VEJztcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBweSArIDMyLCBoZWFkZXJUZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIycHgnIDogJzI4cHgnLFxuICAgICAgICBjb2xvcjogcmVzdWx0LnBhc3NlZCA/ICcjMmVjYzcxJyA6ICcjZmY1YzVjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBsZXQgZGlhZyA9ICcnO1xuICAgIGlmIChyZXN1bHQucGFzc2VkKSB7XG4gICAgICBkaWFnID0gYFByZWNpc2lvbiB0ZWxlbWV0cnkgdmVyaWZpZWQhIEZfbmV0ID0gJHtyZXN1bHQudG90YWxGb3JjZU59IE4gXHUwMEY3ICR7cmVzdWx0LmZpbmFsTWFzc0tnfSBrZyA9ICR7cmVzdWx0Lm1lYXN1cmVkQWNjZWxNczIudG9GaXhlZCgyKX0gbS9zXHUwMEIyLmA7XG4gICAgfSBlbHNlIGlmIChyZXN1bHQucmVhc29uID09PSAnc2Vuc29yX3NuYXBwZWRfbGF1bmNoJykge1xuICAgICAgZGlhZyA9IGBMYXVuY2ggYWNjZWxlcmF0aW9uICgke3Jlc3VsdC5tZWFzdXJlZEFjY2VsTXMyLnRvRml4ZWQoMSl9IG0vc1x1MDBCMiAvICR7cmVzdWx0LnBlYWtHLnRvRml4ZWQoMil9IEcpIGV4Y2VlZGVkIHRoZSAke3RyaWFsLm1heEdMaW1pdC50b0ZpeGVkKDIpfSBHIHNlbnNvciBsaW1pdCEgUmVkdWNlIHRocnVzdCBvciBhZGQgbWFzcy5gO1xuICAgIH0gZWxzZSBpZiAocmVzdWx0LnJlYXNvbiA9PT0gJ3NlbnNvcl9zbmFwcGVkX21pZHJ1bicpIHtcbiAgICAgIGRpYWcgPSBgQSBkdXN0IGRldmlsIHNjYXR0ZXJlZCAke3Jlc3VsdC5jcmF0ZXNMb3N0fSBjcmF0ZShzKSEgRHJvcHBpbmcgbWFzcyBzcGlrZWQgYSA9IEYvbSBwYXN0ICR7dHJpYWwubWF4R0xpbWl0LnRvRml4ZWQoMil9IEchIEhvbGQgU1RBQklMSVpFIHRocm91Z2ggZHVzdCBkZXZpbHMhYDtcbiAgICB9IGVsc2UgaWYgKHJlc3VsdC5yZWFzb24gPT09ICdtaW5fbWFzcycpIHtcbiAgICAgIGRpYWcgPSBgRmluYWwgbWFzcyAoJHtyZXN1bHQuZmluYWxNYXNzS2d9IGtnKSB3YXMgYmVsb3cgdGhlIHJlcXVpcmVkICR7dHJpYWwubWluVG90YWxNYXNzS2d9IGtnLiBBZGQgaGVhdmllciBjYXJnbyBjcmF0ZXMgb3Igc3RhYmlsaXplIHRocm91Z2ggZ3VzdHMhYDtcbiAgICB9IGVsc2UgaWYgKHJlc3VsdC5yZWFzb24gPT09ICd0b29fc2xvdycpIHtcbiAgICAgIGRpYWcgPSBgTWVhc3VyZWQgYSA9ICR7cmVzdWx0Lm1lYXN1cmVkQWNjZWxNczIudG9GaXhlZCgyKX0gbS9zXHUwMEIyIHdhcyBiZWxvdyB0YXJnZXQgJHt0cmlhbC50YXJnZXRBY2NlbE1zMi50b0ZpeGVkKDIpfSBtL3NcdTAwQjIuIEFkZCB0aHJ1c3Qgb3IgcmVtb3ZlIG1hc3MhYDtcbiAgICB9IGVsc2Uge1xuICAgICAgZGlhZyA9IGBNZWFzdXJlZCBhID0gJHtyZXN1bHQubWVhc3VyZWRBY2NlbE1zMi50b0ZpeGVkKDIpfSBtL3NcdTAwQjIgd2FzIGFib3ZlIHRhcmdldCAke3RyaWFsLnRhcmdldEFjY2VsTXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMi4gQWRkIG1hc3Mgb3IgcmVkdWNlIHRocnVzdCFgO1xuICAgIH1cblxuICAgIGNvbnN0IGRpYWdUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQodyAvIDIsIHB5ICsgKGNvbXBhY3QgPyA3NCA6IDg4KSwgZGlhZywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjJlNmQwJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcHcgLSA0NCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFRlbGVtZXRyeSBncmlkIGJveFxuICAgIGNvbnN0IGJveFkgPSBweSArIChjb21wYWN0ID8gMTE0IDogMTM4KTtcbiAgICBjb25zdCBib3hIID0gY29tcGFjdCA/IDkyIDogMTA4O1xuICAgIGNvbnN0IHN0YXRzQm94ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzdGF0c0JveC5maWxsU3R5bGUoMHgxMjBlMGMsIDAuOSk7XG4gICAgc3RhdHNCb3guZmlsbFJvdW5kZWRSZWN0KHB4ICsgMjIsIGJveFksIHB3IC0gNDQsIGJveEgsIDgpO1xuICAgIHN0YXRzQm94LmxpbmVTdHlsZSgxLCAweDZiNTg0NCwgMC44KTtcbiAgICBzdGF0c0JveC5zdHJva2VSb3VuZGVkUmVjdChweCArIDIyLCBib3hZLCBwdyAtIDQ0LCBib3hILCA4KTtcblxuICAgIGNvbnN0IGNvbDEgPSBweCArIDM4O1xuICAgIGNvbnN0IGNvbDIgPSB3IC8gMiArIDEyO1xuICAgIGNvbnN0IHNTdHlsZSA9IHsgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJywgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcsIGNvbG9yOiAnI2ZmZWFhNycgfTtcblxuICAgIGNvbnN0IHN0MSA9IHRoaXMuYWRkLnRleHQoY29sMSwgYm94WSArIDE0LCBgRl9uZXQ6ICAgICR7cmVzdWx0LnRvdGFsRm9yY2VOfSBOYCwgc1N0eWxlKTtcbiAgICBjb25zdCBzdDIgPSB0aGlzLmFkZC50ZXh0KGNvbDEsIGJveFkgKyA0MCwgYE1hc3MgbTogICAke3Jlc3VsdC5maW5hbE1hc3NLZ30ga2dgLCBzU3R5bGUpO1xuICAgIGNvbnN0IHN0MyA9IHRoaXMuYWRkLnRleHQoY29sMSwgYm94WSArIDY2LCBgUGVhayBHOiAgICR7cmVzdWx0LnBlYWtHLnRvRml4ZWQoMil9IC8gJHt0cmlhbC5tYXhHTGltaXQudG9GaXhlZCgyKX0gR2AsIHNTdHlsZSk7XG5cbiAgICBjb25zdCBzdDQgPSB0aGlzLmFkZC50ZXh0KGNvbDIsIGJveFkgKyAxNCwgYFRhcmdldCBhOiAke3RyaWFsLnRhcmdldEFjY2VsTXMyLnRvRml4ZWQoMil9IG0vc1x1MDBCMmAsIHNTdHlsZSk7XG4gICAgY29uc3Qgc3Q1ID0gdGhpcy5hZGQudGV4dChjb2wyLCBib3hZICsgNDAsIGBBY3R1YWwgYTogJHtyZXN1bHQubWVhc3VyZWRBY2NlbE1zMi50b0ZpeGVkKDIpfSBtL3NcdTAwQjJgLCBzU3R5bGUpO1xuICAgIGNvbnN0IHN0NiA9IHRoaXMuYWRkLnRleHQoY29sMiwgYm94WSArIDY2LCBgUnVuIFRpbWU6ICR7cmVzdWx0LnJ1blRpbWVTZWMudG9GaXhlZCgyKX0gc2AsIHNTdHlsZSk7XG5cbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuYWRkKFtzY3JpbSwgY2FyZCwgdGl0bGUsIGRpYWdUeHQsIHN0YXRzQm94LCBzdDEsIHN0Miwgc3QzLCBzdDQsIHN0NSwgc3Q2XSk7XG5cbiAgICAvLyBCbHVlcHJpbnQgLyBGcmFtZSB1bmxvY2sgY2FsbG91dFxuICAgIGlmIChyZXN1bHQubmV3VW5sb2NrVGV4dCkge1xuICAgICAgY29uc3QgdW5sb2NrVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodyAvIDIsIGJveFkgKyBib3hIICsgMjQsIGBcdTI2MDUgJHtyZXN1bHQubmV3VW5sb2NrVGV4dH0gXHUyNjA1YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjMWIxNTEyJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA0IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMucmVzdWx0T3ZlcmxheS5hZGQodW5sb2NrVHh0KTtcbiAgICB9XG5cbiAgICAvLyBBY3Rpb24gYnV0dG9uc1xuICAgIGNvbnN0IGJ0blkgPSBweSArIHBoIC0gMzg7XG4gICAgY29uc3QgaGFzTmV4dCA9IHJlc3VsdC5wYXNzZWQgJiYgdGhpcy50cmlhbEluZGV4ICsgMSA8IFRSSUFMUy5sZW5ndGg7XG5cbiAgICBjb25zdCByZXRyeVggPSBoYXNOZXh0ID8gdyAvIDIgLSA5NiA6IHcgLyAyO1xuICAgIHRoaXMuYWRkT3ZlcmxheUJ1dHRvbih0aGlzLnJlc3VsdE92ZXJsYXksIHJldHJ5WCwgYnRuWSwgMTY4LCA0NCwgJ1RVTkUgU0xFRCcsIDB4ZDk2YjI3LCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9zbmFwJywgMC41KTtcbiAgICAgIHRoaXMuc2V0UGhhc2UoJ2Fzc2VtYmx5Jyk7XG4gICAgICB0aGlzLnJlZnJlc2hTbGVkVmlzdWFscygpO1xuICAgICAgdGhpcy51cGRhdGVBc3NlbWJseVRlbGVtZXRyeSgpO1xuICAgICAgdGhpcy5yZWJ1aWxkQXNzZW1ibHlEb2NrKCk7XG4gICAgfSk7XG5cbiAgICBpZiAoaGFzTmV4dCkge1xuICAgICAgdGhpcy5hZGRPdmVybGF5QnV0dG9uKHRoaXMucmVzdWx0T3ZlcmxheSwgdyAvIDIgKyA5NiwgYnRuWSwgMTY4LCA0NCwgJ05FWFQgVFJJQUwnLCAweDI3YWU2MCwgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9sZXZlcicsIDAuNTUpO1xuICAgICAgICB0aGlzLmxvYWRUcmlhbCh0aGlzLnRyaWFsSW5kZXggKyAxLCBmYWxzZSk7XG4gICAgICAgIHRoaXMuc2V0UGhhc2UoJ2Fzc2VtYmx5Jyk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMucmVzdWx0T3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VHJpYWxTZWxlY3RPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudHJpYWxTZWxlY3RPdmVybGF5LnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBoID0gdGhpcy52aWV3SDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIHcsIGgsIDB4MGYwYjA5LCAwLjY1KS5zZXRPcmlnaW4oMCwgMCkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBwdyA9IE1hdGgubWluKDU4MCwgdyAtIDMyKTtcbiAgICBjb25zdCBwaCA9IGNvbXBhY3QgPyBNYXRoLm1pbigzNDAsIGggLSAyNCkgOiA0MTA7XG4gICAgY29uc3QgcHggPSB3IC8gMiAtIHB3IC8gMjtcbiAgICBjb25zdCBweSA9IGggLyAyIC0gcGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgxZTE3MTMsIDAuOTcpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcHcsIHBoLCAxNCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMi41LCAweGU4YTg0OSwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHB3LCBwaCwgMTQpO1xuXG4gICAgY29uc3QgaGRyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBweSArIDI4LCAnU0VMRUNUIFRFU1QtVFJBQ0sgVFJJQUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmVhYTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudHJpYWxTZWxlY3RPdmVybGF5LmFkZChbc2NyaW0sIGNhcmQsIGhkcl0pO1xuXG4gICAgY29uc3Qgcm93SCA9IGNvbXBhY3QgPyAzOCA6IDQ2O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHB5ICsgNTQ7XG4gICAgVFJJQUxTLmZvckVhY2goKHRyLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gaWR4IDw9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRUcmlhbE1heDtcbiAgICAgIGNvbnN0IHJlYyA9IHRoaXMuc2F2ZURhdGEucmVjb3Jkc1t0ci5pZF07XG4gICAgICBjb25zdCByeSA9IHN0YXJ0WSArIGlkeCAqIChyb3dIICsgNik7XG4gICAgICBjb25zdCByb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgcm93R2Z4LmZpbGxTdHlsZShpZHggPT09IHRoaXMudHJpYWxJbmRleCA/IDB4NGEzNTI1IDogdW5sb2NrZWQgPyAweDJiMjIxYyA6IDB4MWExNTEyLCAxKTtcbiAgICAgIHJvd0dmeC5maWxsUm91bmRlZFJlY3QocHggKyAyMCwgcnksIHB3IC0gNDAsIHJvd0gsIDgpO1xuICAgICAgcm93R2Z4LmxpbmVTdHlsZSgxLjUsIGlkeCA9PT0gdGhpcy50cmlhbEluZGV4ID8gMHhmZmQxNjYgOiB1bmxvY2tlZCA/IDB4N2E2NTUwIDogMHgzYjMyMmIsIDEpO1xuICAgICAgcm93R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHB4ICsgMjAsIHJ5LCBwdyAtIDQwLCByb3dILCA4KTtcblxuICAgICAgY29uc3Qgc3RhcnNTdHIgPSByZWMgPyAnXHUyNjA1Jy5yZXBlYXQocmVjLnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gcmVjLnN0YXJzKSA6IHVubG9ja2VkID8gJ1JFQURZJyA6ICdMT0NLRUQnO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHggKyAzNCwgcnkgKyByb3dIIC8gMiwgYCR7dHIudGl0bGV9ICAoJHt0ci50YXJnZXRBY2NlbE1zMn0gbS9zXHUwMEIyKWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiB1bmxvY2tlZCA/ICcjZmZmNmUwJyA6ICcjNzM2NzVjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgICBjb25zdCBzdCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHB4ICsgcHcgLSAzNCwgcnkgKyByb3dIIC8gMiwgc3RhcnNTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiByZWMgPyAnI2ZmZDE2NicgOiB1bmxvY2tlZCA/ICcjNTRkMmQyJyA6ICcjNWU1MzRhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgICB0aGlzLnRyaWFsU2VsZWN0T3ZlcmxheS5hZGQoW3Jvd0dmeCwgbGJsLCBzdF0pO1xuXG4gICAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgICAgY29uc3QgaGl0ID0gdGhpcy5hZGRcbiAgICAgICAgICAucmVjdGFuZ2xlKHcgLyAyLCByeSArIHJvd0ggLyAyLCBwdyAtIDQwLCByb3dILCAweDAwMDAwMCwgMClcbiAgICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3NuYXAnLCAwLjU1KTtcbiAgICAgICAgICB0aGlzLnRyaWFsU2VsZWN0T3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmxvYWRUcmlhbChpZHgsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNldFBoYXNlKCdhc3NlbWJseScpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy50cmlhbFNlbGVjdE92ZXJsYXkuYWRkKGhpdCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmFkZE92ZXJsYXlCdXR0b24odGhpcy50cmlhbFNlbGVjdE92ZXJsYXksIHcgLyAyLCBweSArIHBoIC0gMzAsIDEzMCwgMzgsICdDTE9TRScsIDB4NTU0OTQwLCAoKSA9PiB7XG4gICAgICB0aGlzLnRyaWFsU2VsZWN0T3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMudHJpYWxTZWxlY3RPdmVybGF5LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLnRyaWFsU2VsZWN0T3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRPdmVybGF5QnV0dG9uKFxuICAgIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcixcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KHggLSB3IC8gMiwgeSAtIGggLyAyLCB3LCBoLCA4KTtcbiAgICBiZy5saW5lU3R5bGUoMiwgMHhmZmVhYTcsIDAuOSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDgpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKHgsIHksIHcsIGgsIDB4MDAwMDAwLCAwKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIGNvbnRhaW5lci5hZGQoW2JnLCB0eHQsIGhpdF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgzMDAsIGgpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwIHx8IHRoaXMudmlld1cgPCA5MDA7XG5cbiAgICAvLyBQb3NpdGlvbiBzYWx0LWZsYXQgcmFpbCBjbGVhbmx5IGFib3ZlIGJvdHRvbSBkb2NrXG4gICAgY29uc3QgZG9ja1Jlc2VydmUgPSBjb21wYWN0ID8gMTE2IDogMTQyO1xuICAgIHRoaXMucmFpbFkgPSBNYXRoLnJvdW5kKHRoaXMudmlld0ggLSBkb2NrUmVzZXJ2ZSAtIChjb21wYWN0ID8gNDIgOiA3MCkpO1xuXG4gICAgLy8gUmVzaXplIGJhY2tncm91bmQgbGF5ZXJzIFx1MjAxNCBwb3NpdGlvbiBob3Jpem9uIG1lc2FzIHJpZ2h0IGFib3ZlIHRoZSBzYWx0LWZsYXQgdHJhY2sgdG9wIGVkZ2UhXG4gICAgdGhpcy5za3lUaWxlLnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgY29uc3Qgc2t5U2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdIIC8gMTAyNCwgMC41OCk7XG4gICAgdGhpcy5za3lUaWxlLnNldFRpbGVTY2FsZShza3lTY2FsZSwgc2t5U2NhbGUpO1xuICAgIGNvbnN0IHRyYWNrU2NhbGUgPSBjb21wYWN0ID8gMC4zNCA6IDAuNDQ7XG4gICAgY29uc3QgdHJhY2tUb3BZID0gdGhpcy5yYWlsWSArIE1hdGgucm91bmQoMjQwICogdHJhY2tTY2FsZSkgLSBNYXRoLnJvdW5kKDUyMCAqIHRyYWNrU2NhbGUpO1xuICAgIC8vIEluIGRlc2VydF9za3kucG5nICgxMDI0cHggdGFsbCksIG1lc2FzIHNpdCBhcm91bmQgeSA9IDYzMHB4IC0+IGFsaWduIDY0MCAqIHNreVNjYWxlIHRvIHRyYWNrVG9wWSArIDE4XG4gICAgY29uc3QgZGVzaXJlZFNreVkgPSA2NDAgLSAodHJhY2tUb3BZICsgMTgpIC8gc2t5U2NhbGU7XG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblkgPSBNYXRoLm1heCgwLCBkZXNpcmVkU2t5WSk7XG5cbiAgICAvLyBQb3NpdGlvbiBzYWx0X2ZsYXRfdHJhY2sgc28gaXRzIHRvcCByYWlsIGFsaWducyBjbGVhbmx5IHdpdGggcmFpbFlcbiAgICB0aGlzLnNhbHRGbG9vclJlY3Quc2V0UG9zaXRpb24oMCwgdGhpcy5yYWlsWSAtIDIwKS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0ggLSB0aGlzLnJhaWxZICsgNDApO1xuICAgIHRoaXMudHJhY2tUaWxlLnNldFNpemUodGhpcy52aWV3VywgTWF0aC5yb3VuZCgxMDI0ICogdHJhY2tTY2FsZSkpO1xuICAgIHRoaXMudHJhY2tUaWxlLnNldFRpbGVTY2FsZSh0cmFja1NjYWxlLCB0cmFja1NjYWxlKTtcbiAgICB0aGlzLnRyYWNrVGlsZS5zZXRQb3NpdGlvbigwLCB0aGlzLnJhaWxZICsgTWF0aC5yb3VuZCgyNDAgKiB0cmFja1NjYWxlKSk7XG5cbiAgICB0aGlzLmZpbmlzaEZsYXNoUmVjdC5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBsYXVuY2ggcGFkIGVudGl0aWVzXG4gICAgdGhpcy5lbmdpbmVlclNwcml0ZS5zZXRQb3NpdGlvbihTTEVEX0xBVU5DSF9YIC0gMjY1LCB0aGlzLnJhaWxZICsgOCk7XG4gICAgdGhpcy5sZXZlclNwcml0ZS5zZXRQb3NpdGlvbihTTEVEX0xBVU5DSF9YIC0gMTk1LCB0aGlzLnJhaWxZICsgMTApO1xuICAgIHRoaXMubGV2ZXJQcm9tcHRUZXh0LnNldFBvc2l0aW9uKFNMRURfTEFVTkNIX1ggLSAxOTUsIHRoaXMucmFpbFkgLSA4OCk7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdhc3NlbWJseScgfHwgdGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zbGVkQ29udGFpbmVyLnNldFBvc2l0aW9uKFNMRURfTEFVTkNIX1gsIHRoaXMucmFpbFkpO1xuICAgIH1cblxuICAgIC8vIFRvcC1sZWZ0IFRyaWFsIGluZm8gcGxhdGUgKGNsZWFyIG9mIHRvcC1sZWZ0IHNhZmUgbWFyZ2luKVxuICAgIGNvbnN0IHBhZFggPSAxNjtcbiAgICBjb25zdCBwYWRZID0gMTI7XG4gICAgY29uc3QgcGxhdGVXID0gTWF0aC5taW4oY29tcGFjdCA/IDM4MCA6IDQ3MCwgdGhpcy52aWV3VyAtIDIyMCk7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDU0IDogNjI7XG4gICAgdGhpcy50b3BMZWZ0UGxhdGUuY2xlYXIoKTtcbiAgICB0aGlzLnRvcExlZnRQbGF0ZS5maWxsU3R5bGUoMHgxYjE1MTIsIDAuODgpO1xuICAgIHRoaXMudG9wTGVmdFBsYXRlLmZpbGxSb3VuZGVkUmVjdChwYWRYLCBwYWRZLCBwbGF0ZVcsIHBsYXRlSCwgMTApO1xuICAgIHRoaXMudG9wTGVmdFBsYXRlLmxpbmVTdHlsZSgyLCAweGM3OWM1ZSwgMC44NSk7XG4gICAgdGhpcy50b3BMZWZ0UGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QocGFkWCwgcGFkWSwgcGxhdGVXLCBwbGF0ZUgsIDEwKTtcblxuICAgIHRoaXMudHJpYWxUaXRsZVRleHQuc2V0UG9zaXRpb24ocGFkWCArIDEyLCBwYWRZICsgNykuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy50cmlhbEdvYWxUZXh0LnNldFBvc2l0aW9uKHBhZFggKyAxMiwgcGFkWSArIChjb21wYWN0ID8gMjkgOiAzNCkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gVG9wLXJpZ2h0IENvbnRyb2xzICYgRy1Gb3JjZSBEaWFsXG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLSAxNCwgcGFkWSk7XG4gICAgdGhpcy50cmlhbHNCdG4uc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIDkyLCBwYWRZKTtcbiAgICBjb25zdCBkaWFsU2NhbGUgPSBjb21wYWN0ID8gMC43OCA6IDAuOTY7XG4gICAgdGhpcy5nRGlhbC5zZXRTY2FsZShkaWFsU2NhbGUpO1xuICAgIHRoaXMuZ0RpYWwuc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIChjb21wYWN0ID8gNjIgOiA3NiksIHBhZFkgKyAoY29tcGFjdCA/IDg0IDogMTAyKSk7XG5cbiAgICAvLyBFcXVhdGlvbiBiYXIgY2VudGVyZWQgYmVsb3cgdG9wIGJhclxuICAgIGNvbnN0IGVxVyA9IE1hdGgubWluKGNvbXBhY3QgPyA0MzAgOiA1MjAsIHRoaXMudmlld1cgLSAxOTApO1xuICAgIGNvbnN0IGVxSCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuICAgIGNvbnN0IGVxWCA9IE1hdGgubWF4KHBhZFgsICh0aGlzLnZpZXdXIC0gZXFXKSAvIDIgLSAoY29tcGFjdCA/IDI1IDogMjApKTtcbiAgICBjb25zdCBlcVkgPSBwYWRZICsgcGxhdGVIICsgODtcbiAgICB0aGlzLmVxdWF0aW9uUGxhdGUuY2xlYXIoKTtcbiAgICB0aGlzLmVxdWF0aW9uUGxhdGUuZmlsbFN0eWxlKDB4MTYxMTBlLCAwLjg4KTtcbiAgICB0aGlzLmVxdWF0aW9uUGxhdGUuZmlsbFJvdW5kZWRSZWN0KGVxWCwgZXFZLCBlcVcsIGVxSCwgOCk7XG4gICAgdGhpcy5lcXVhdGlvblBsYXRlLmxpbmVTdHlsZSgxLjUsIDB4OGY3MjRkLCAwLjg1KTtcbiAgICB0aGlzLmVxdWF0aW9uUGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoZXFYLCBlcVksIGVxVywgZXFILCA4KTtcblxuICAgIHRoaXMuZXF1YXRpb25UZXh0LnNldFBvc2l0aW9uKGVxWCArIGVxVyAvIDIsIGVxWSArIChjb21wYWN0ID8gMTQgOiAxNykpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIHRoaXMuZXF1YXRpb25TdGF0dXNUZXh0LnNldFBvc2l0aW9uKGVxWCArIGVxVyAvIDIsIGVxWSArIChjb21wYWN0ID8gMzIgOiAzNykpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gUnVuIEhVRCBwb3NpdGlvbmluZ1xuICAgIHRoaXMucnVuUHJvZ3Jlc3NCZy5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAtIDM2KTtcbiAgICB0aGlzLnJ1blByb2dyZXNzRmlsbC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiAtIDE1OCwgdGhpcy52aWV3SCAtIDM2KTtcbiAgICB0aGlzLnJ1blByb2dyZXNzVGV4dC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAtIDU2KTtcbiAgICB0aGlzLm1pcmFnZUJhZGdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCBlcVkgKyBlcUggKyAyMik7XG4gICAgdGhpcy5zdGFiaWxpemVCdG4uc2V0UG9zaXRpb24odGhpcy52aWV3VyAtIDEwMiwgdGhpcy52aWV3SCAtIDQ2KTtcblxuICAgIC8vIFJlYnVpbGQgZG9jayAmIHRpdGxlIG92ZXJsYXkgdG8gbWF0Y2ggbmV3IHZpZXdwb3J0IGRpbWVuc2lvbnNcbiAgICB0aGlzLnJlYnVpbGRBc3NlbWJseURvY2soKTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy50aXRsZU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIH1cbiAgICB0aGlzLmJ1aWxkVHJhY2tXb3JsZCh0aGlzLmdldEN1cnJlbnRUcmlhbCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBwaGFzZTogJ3RpdGxlJyxcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiAxLFxuICAgICAgICB0cmlhbEluZGV4OiAwLFxuICAgICAgICBmb3JjZU46IDUwMCxcbiAgICAgICAgbWFzc0tnOiAyMDAsXG4gICAgICAgIGFjY2VsTXMyOiAyLjUsXG4gICAgICAgIGdGb3JjZTogMC4yNSxcbiAgICAgICAgZGlzdGFuY2VNOiAwLFxuICAgICAgICBwbGF5ZXI6IHsgeDogU0xFRF9MQVVOQ0hfWCwgeTogdGhpcy5yYWlsWSB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydExhYigpIHtcbiAgICAgICAgc2VsZi5zdGFydEZyb21UaXRsZSgpO1xuICAgICAgfSxcbiAgICAgIGxhdW5jaCgpIHtcbiAgICAgICAgc2VsZi5sYXVuY2hSdW4oKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RUcmlhbChpbmRleDogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYubG9hZFRyaWFsKGluZGV4LCBmYWxzZSk7XG4gICAgICAgIHNlbGYuc2V0UGhhc2UoJ2Fzc2VtYmx5Jyk7XG4gICAgICB9LFxuICAgIH07XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNHYW1lSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHN1bW1hcnkgPSBjb21wdXRlUGh5c2ljc1N1bW1hcnkodGhpcy5zbGVkQ29uZmlnLCB0aGlzLmdldEN1cnJlbnRUcmlhbCgpKTtcbiAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZScgPyAndGl0bGUnIDogdGhpcy5waGFzZSA9PT0gJ3Jlc3VsdCcgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBzY29yZTogdGhpcy50b3RhbFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMuc2Vuc29yU25hcHBlZEF0ID09PSAnbm9uZScgPyAxIDogMCxcbiAgICAgIHRyaWFsSW5kZXg6IHRoaXMudHJpYWxJbmRleCxcbiAgICAgIGZvcmNlTjogdGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnID8gdGhpcy5jdXJyZW50Rm9yY2VOIDogc3VtbWFyeS50b3RhbEZvcmNlTixcbiAgICAgIG1hc3NLZzogdGhpcy5waGFzZSA9PT0gJ3J1bm5pbmcnID8gdGhpcy5jdXJyZW50TWFzc0tnIDogc3VtbWFyeS50b3RhbE1hc3NLZyxcbiAgICAgIGFjY2VsTXMyOiB0aGlzLnBoYXNlID09PSAncnVubmluZycgPyB0aGlzLnNsZWRBY2NlbE1zMiA6IHN1bW1hcnkuYWNjZWxNczIsXG4gICAgICBnRm9yY2U6ICh0aGlzLnBoYXNlID09PSAncnVubmluZycgPyB0aGlzLnNsZWRBY2NlbE1zMiA6IHN1bW1hcnkuYWNjZWxNczIpIC8gR1JBVklUWV9NUzIsXG4gICAgICBkaXN0YW5jZU06IHRoaXMuc2xlZERpc3RNLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5zbGVkQ29udGFpbmVyPy54ID8/IFNMRURfTEFVTkNIX1gpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuc2xlZENvbnRhaW5lcj8ueSA/PyB0aGlzLnJhaWxZKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIExhYkF1ZGlvIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGJnbT86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgcm9ja2V0TG9vcD86IFBoYXNlci5Tb3VuZC5CYXNlU291bmQ7XG4gIHByaXZhdGUgbXV0ZWQ6IGJvb2xlYW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZDogYm9vbGVhbiA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIG11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGNvbnN0IHNtID0gdGhpcy5zY2VuZS5zb3VuZDtcbiAgICBpZiAoc20gJiYgJ2NvbnRleHQnIGluIHNtKSB7XG4gICAgICBjb25zdCBjdHggPSAoc20gYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyKS5jb250ZXh0O1xuICAgICAgaWYgKGN0eCAmJiBjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gICAgaWYgKCF0aGlzLmJnbSAmJiB0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cygnYmdtX2Rlc2VydF9sYWInKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX2Rlc2VydF9sYWInLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgdGhpcy5zY2VuZS5zb3VuZC5tdXRlID0gbXV0ZTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBzdHJpbmcsIHZvbHVtZSA9IDAuNjUsIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSwgcmF0ZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEF1ZGlvIGRlY29kZSBvciBnZXN0dXJlIGd1YXJkXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0Um9ja2V0Um9hcihmb3JjZVJhdGlvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3NmeF9yb2NrZXRfbG9vcCcpKSByZXR1cm47XG4gICAgdGhpcy5zdG9wUm9ja2V0Um9hcigpO1xuICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjgyICsgZm9yY2VSYXRpbyAqIDAuNDUsIDAuNzUsIDEuNDUpO1xuICAgIHRoaXMucm9ja2V0TG9vcCA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCdzZnhfcm9ja2V0X2xvb3AnLCB7XG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjQ4LFxuICAgICAgcmF0ZSxcbiAgICB9KTtcbiAgICB0aGlzLnJvY2tldExvb3AucGxheSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVJvY2tldFJvYXIoc3BlZWRSYXRpbzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucm9ja2V0TG9vcCAmJiB0aGlzLnJvY2tldExvb3AuaXNQbGF5aW5nICYmICdzZXRSYXRlJyBpbiB0aGlzLnJvY2tldExvb3ApIHtcbiAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgwLjg1ICsgc3BlZWRSYXRpbyAqIDAuNSwgMC44LCAxLjU1KTtcbiAgICAgICh0aGlzLnJvY2tldExvb3AgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmQpLnNldFJhdGUocmF0ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0b3BSb2NrZXRSb2FyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJvY2tldExvb3ApIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMucm9ja2V0TG9vcC5zdG9wKCk7XG4gICAgICAgIHRoaXMucm9ja2V0TG9vcC5kZXN0cm95KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIGNsZWFudXAgZXJyb3JzXG4gICAgICB9XG4gICAgICB0aGlzLnJvY2tldExvb3AgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgdGhpcy5zdG9wUm9ja2V0Um9hcigpO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgICB0aGlzLmJnbS5kZXN0cm95KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlXG4gICAgICB9XG4gICAgICB0aGlzLmJnbSA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDYXJnb1NwZWMsIEZyYW1lU3BlYywgVGhydXN0ZXJTcGVjLCBUcmlhbFNwZWMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdSQVZJVFlfTVMyID0gOS44O1xuXG5leHBvcnQgY29uc3QgRlJBTUVTOiBGcmFtZVNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnbWsxX2FsdW1pbnVtJyxcbiAgICBuYW1lOiAnTWstSSBBbHVtaW51bSBTbGVkJyxcbiAgICBzaG9ydE5hbWU6ICdNSy1JIEFMVU0nLFxuICAgIGJhc2VNYXNzS2c6IDEwMCxcbiAgICB0aHJ1c3RlclNsb3RzOiAyLFxuICAgIGNhcmdvU2xvdHM6IDMsXG4gICAgZHVzdFJlc2lzdGFuY2U6IDAsXG4gICAgdGV4dHVyZUtleTogJ3JvY2tldF9zbGVkJyxcbiAgICB1bmxvY2tUcmlhbEluZGV4OiAwLFxuICAgIGRlc2NyaXB0aW9uOiAnMTAwIGtnIGJhc2UgXHUyMDIyIDIgVGhydXN0ZXJzIFx1MjAyMiAzIENhcmdvJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWsyX2FsbG95JyxcbiAgICBuYW1lOiAnTWstSUkgUmVpbmZvcmNlZCBBbGxveScsXG4gICAgc2hvcnROYW1lOiAnTUstSUkgQUxMT1knLFxuICAgIGJhc2VNYXNzS2c6IDE1MCxcbiAgICB0aHJ1c3RlclNsb3RzOiAzLFxuICAgIGNhcmdvU2xvdHM6IDMsXG4gICAgZHVzdFJlc2lzdGFuY2U6IDAuNTUsXG4gICAgdGV4dHVyZUtleTogJ3JvY2tldF9zbGVkX2FsbG95JyxcbiAgICB1bmxvY2tUcmlhbEluZGV4OiAyLFxuICAgIGRlc2NyaXB0aW9uOiAnMTUwIGtnIGJhc2UgXHUyMDIyIDMgVGhydXN0ZXJzIFx1MjAyMiBDbGFtcGVkIERlY2snLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtazNfdGl0YW5pdW0nLFxuICAgIG5hbWU6ICdNay1JSUkgSGVhdnkgVGl0YW5pdW0nLFxuICAgIHNob3J0TmFtZTogJ01LLUlJSSBUSScsXG4gICAgYmFzZU1hc3NLZzogMjAwLFxuICAgIHRocnVzdGVyU2xvdHM6IDMsXG4gICAgY2FyZ29TbG90czogNCxcbiAgICBkdXN0UmVzaXN0YW5jZTogMC45LFxuICAgIHRleHR1cmVLZXk6ICdyb2NrZXRfc2xlZF9hbGxveScsXG4gICAgdW5sb2NrVHJpYWxJbmRleDogNCxcbiAgICBkZXNjcmlwdGlvbjogJzIwMCBrZyBiYXNlIFx1MjAyMiAzIFRocnVzdGVycyBcdTIwMjIgTWF4IENsYW1wcycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVEhSVVNURVJTOiBUaHJ1c3RlclNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnc3RkXzUwMCcsXG4gICAgbmFtZTogJ1N0YW5kYXJkIFRocnVzdGVyJyxcbiAgICBzaG9ydE5hbWU6ICcrNTAwIE4nLFxuICAgIGZvcmNlTjogNTAwLFxuICAgIHRleHR1cmVLZXk6ICd0aHJ1c3Rlcl9zdGQnLFxuICAgIHVubG9ja1RyaWFsSW5kZXg6IDAsXG4gICAgZGVzY3JpcHRpb246ICdSZWxpYWJsZSA1MDAgTiBzb2xpZC1mdWVsIGJvb3N0ZXInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoaWdoXzEwMDAnLFxuICAgIG5hbWU6ICdIaWdoLU91dHB1dCBOb3p6bGUnLFxuICAgIHNob3J0TmFtZTogJysxMDAwIE4nLFxuICAgIGZvcmNlTjogMTAwMCxcbiAgICB0ZXh0dXJlS2V5OiAndGhydXN0ZXJfaGlnaCcsXG4gICAgdW5sb2NrVHJpYWxJbmRleDogMSxcbiAgICBkZXNjcmlwdGlvbjogJ1R3aW4tYmVsbCAxMDAwIE4gYWVyb3NwYWNlIG5venpsZScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FmdGVyYnVybmVyXzE1MDAnLFxuICAgIG5hbWU6ICdBZnRlcmJ1cm5lciBOb3p6bGUnLFxuICAgIHNob3J0TmFtZTogJysxNTAwIE4nLFxuICAgIGZvcmNlTjogMTUwMCxcbiAgICB0ZXh0dXJlS2V5OiAndGhydXN0ZXJfaGlnaCcsXG4gICAgdGludDogMHhmZmFhNjYsXG4gICAgdW5sb2NrVHJpYWxJbmRleDogMyxcbiAgICBkZXNjcmlwdGlvbjogJ0hpZ2gtdGhydXN0IDE1MDAgTiBkZXNlcnQgYnVybmVyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVybmllcl8yNTAnLFxuICAgIG5hbWU6ICdNaWNyby1WZXJuaWVyJyxcbiAgICBzaG9ydE5hbWU6ICcrMjUwIE4nLFxuICAgIGZvcmNlTjogMjUwLFxuICAgIHRleHR1cmVLZXk6ICd0aHJ1c3Rlcl9zdGQnLFxuICAgIHRpbnQ6IDB4OTlkZGZmLFxuICAgIHVubG9ja1RyaWFsSW5kZXg6IDUsXG4gICAgZGVzY3JpcHRpb246ICdQcmVjaXNpb24gMjUwIE4gdHJpbSB0aHJ1c3RlcicsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQ0FSR09TOiBDYXJnb1NwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnY3JhdGVfNTAnLFxuICAgIG5hbWU6ICc1MCBrZyBCYWxsYXN0JyxcbiAgICBzaG9ydE5hbWU6ICc1MCBrZycsXG4gICAgbWFzc0tnOiA1MCxcbiAgICB0ZXh0dXJlS2V5OiAnY2FyZ29fY3JhdGUnLFxuICAgIHNjYWxlOiAwLjg2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcmF0ZV8xMDAnLFxuICAgIG5hbWU6ICcxMDAga2cgQ3JhdGUnLFxuICAgIHNob3J0TmFtZTogJzEwMCBrZycsXG4gICAgbWFzc0tnOiAxMDAsXG4gICAgdGV4dHVyZUtleTogJ2NhcmdvX2NyYXRlJyxcbiAgICB0aW50OiAweGU2ZDNhMyxcbiAgICBzY2FsZTogMC45OCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY3JhdGVfMjAwJyxcbiAgICBuYW1lOiAnMjAwIGtnIFN0ZWVsIEJsb2NrJyxcbiAgICBzaG9ydE5hbWU6ICcyMDAga2cnLFxuICAgIG1hc3NLZzogMjAwLFxuICAgIHRleHR1cmVLZXk6ICdjYXJnb19jcmF0ZScsXG4gICAgdGludDogMHhiMGJlYzUsXG4gICAgc2NhbGU6IDEuMDgsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVFJJQUxTOiBUcmlhbFNwZWNbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIGlkOiAndHJpYWxfMScsXG4gICAgdGl0bGU6ICdUUklBTCAxOiBTQUxULUZMQVQgQ0FMSUJSQVRJT04nLFxuICAgIHN1YnRpdGxlOiAnVHVuZSBGX25ldCBhbmQgbSB0byBoaXQgNS4wIG0vc1x1MDBCMicsXG4gICAgdGFyZ2V0QWNjZWxNczI6IDUuMCxcbiAgICB0b2xlcmFuY2VNczI6IDAuNSxcbiAgICBtYXhHTGltaXQ6IDAuNzUsIC8vIDcuMzUgbS9zXHUwMEIyXG4gICAgc2Vuc29yTWFzc0tnOiA1MCxcbiAgICB0cmFja0xlbmd0aE06IDMyMCxcbiAgICBtaXJhZ2VzOiBbXSxcbiAgICBkdXN0RGV2aWxzOiBbXSxcbiAgICByZXdhcmRUZXh0OiAnQkxVRVBSSU5UIFVOTE9DS0VEOiBISUdILU9VVFBVVCBOT1paTEUgKCsxMDAwIE4pJyxcbiAgICB1bmxvY2tzVGhydXN0ZXJJZDogJ2hpZ2hfMTAwMCcsXG4gICAgaGludDogJ0Jhc2UgKDEwMCBrZykgKyBTZW5zb3IgKDUwIGtnKSArIDUwIGtnIENyYXRlID0gMjAwIGtnLiBUcnkgMTAwMCBOIFx1MDBGNyAyMDAga2cgPSA1LjAgbS9zXHUwMEIyIScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBpZDogJ3RyaWFsXzInLFxuICAgIHRpdGxlOiAnVFJJQUwgMjogRE9VQkxFIE1BU1MsIEhBTEYgQUNDRUwnLFxuICAgIHN1YnRpdGxlOiAnSGFsdmUgYWNjZWxlcmF0aW9uIHRvIDIuNSBtL3NcdTAwQjIgXHUyMDE0IHdhdGNoIHRoZSBtaXJhZ2UhJyxcbiAgICB0YXJnZXRBY2NlbE1zMjogMi41LFxuICAgIHRvbGVyYW5jZU1zMjogMC4zLFxuICAgIG1heEdMaW1pdDogMC40MiwgLy8gNC4xMSBtL3NcdTAwQjJcbiAgICBzZW5zb3JNYXNzS2c6IDUwLFxuICAgIHRyYWNrTGVuZ3RoTTogMjgwLFxuICAgIG1pcmFnZXM6IFt7IHN0YXJ0TTogMTAwLCBlbmRNOiAyMTAsIG9wdGljYWxGYWN0b3I6IDEuNTUgfV0sXG4gICAgZHVzdERldmlsczogW10sXG4gICAgcmV3YXJkVGV4dDogJ0ZSQU1FIFVOTE9DS0VEOiBNSy1JSSBSRUlORk9SQ0VEIEFMTE9ZJyxcbiAgICB1bmxvY2tzRnJhbWVJZDogJ21rMl9hbGxveScsXG4gICAgaGludDogJ0RvdWJsaW5nIG1hc3MgaGFsdmVzIGFjY2VsZXJhdGlvbiEgVHJ5IDUwMCBOIFx1MDBGNyAyMDAga2cgb3IgMTAwMCBOIFx1MDBGNyA0MDAga2cgPSAyLjUgbS9zXHUwMEIyLicsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICBpZDogJ3RyaWFsXzMnLFxuICAgIHRpdGxlOiAnVFJJQUwgMzogRFVTVCBERVZJTCBDT1JSSURPUicsXG4gICAgc3VidGl0bGU6ICdIaXQgOC4wIG0vc1x1MDBCMiB1bmRlciAwLjk1IEcgXHUyMDE0IHN0YWJpbGl6ZSB0aHJvdWdoIGd1c3RzIScsXG4gICAgdGFyZ2V0QWNjZWxNczI6IDguMCxcbiAgICB0b2xlcmFuY2VNczI6IDAuNixcbiAgICBtYXhHTGltaXQ6IDAuOTUsIC8vIDkuMzEgbS9zXHUwMEIyXG4gICAgc2Vuc29yTWFzc0tnOiA1MCxcbiAgICB0cmFja0xlbmd0aE06IDQ2MCxcbiAgICBtaXJhZ2VzOiBbeyBzdGFydE06IDEyMCwgZW5kTTogMjIwLCBvcHRpY2FsRmFjdG9yOiAwLjY4IH1dLFxuICAgIGR1c3REZXZpbHM6IFt7IHBvc2l0aW9uTTogMjgwLCB3aWR0aE06IDU1LCBpbnRlbnNpdHk6IDAuODUgfV0sXG4gICAgcmV3YXJkVGV4dDogJ0JMVUVQUklOVCBVTkxPQ0tFRDogQUZURVJCVVJORVIgTk9aWkxFICgrMTUwMCBOKScsXG4gICAgdW5sb2Nrc1RocnVzdGVySWQ6ICdhZnRlcmJ1cm5lcl8xNTAwJyxcbiAgICBoaW50OiAnMjAwMCBOIFx1MDBGNyAyNTAga2cgPSA4LjAgbS9zXHUwMEIyLiBIb2xkIFNUQUJJTElaRSAoU3BhY2UgLyBUb3VjaCkgaW4gZHVzdCBkZXZpbHMgc28gY2FyZ28gc3RheXMgcHV0IScsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICBpZDogJ3RyaWFsXzQnLFxuICAgIHRpdGxlOiAnVFJJQUwgNDogSEVBVlkgUEFZTE9BRCBIQVVMJyxcbiAgICBzdWJ0aXRsZTogJ0NhcnJ5IGF0IGxlYXN0IDQwMCBrZyB0b3RhbCBhdCA1LjAgbS9zXHUwMEIyJyxcbiAgICB0YXJnZXRBY2NlbE1zMjogNS4wLFxuICAgIHRvbGVyYW5jZU1zMjogMC40NSxcbiAgICBtYXhHTGltaXQ6IDAuNjUsIC8vIDYuMzcgbS9zXHUwMEIyXG4gICAgc2Vuc29yTWFzc0tnOiA1MCxcbiAgICBtaW5Ub3RhbE1hc3NLZzogNDAwLFxuICAgIHRyYWNrTGVuZ3RoTTogNDQwLFxuICAgIG1pcmFnZXM6IFt7IHN0YXJ0TTogMTcwLCBlbmRNOiAyNzAsIG9wdGljYWxGYWN0b3I6IDEuNDggfV0sXG4gICAgZHVzdERldmlsczogW1xuICAgICAgeyBwb3NpdGlvbk06IDEzMCwgd2lkdGhNOiA1MCwgaW50ZW5zaXR5OiAwLjggfSxcbiAgICAgIHsgcG9zaXRpb25NOiAzMzAsIHdpZHRoTTogNTUsIGludGVuc2l0eTogMC45IH0sXG4gICAgXSxcbiAgICByZXdhcmRUZXh0OiAnRlJBTUUgVU5MT0NLRUQ6IE1LLUlJSSBIRUFWWSBUSVRBTklVTScsXG4gICAgdW5sb2Nrc0ZyYW1lSWQ6ICdtazNfdGl0YW5pdW0nLFxuICAgIGhpbnQ6ICdXaXRoIDQwMCBrZyB0b3RhbCBtYXNzLCB5b3UgbmVlZCBGID0gbVx1MDBCN2EgPSA0MDAgXHUwMEQ3IDUuMCA9IDIwMDAgTiEnLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDQsXG4gICAgaWQ6ICd0cmlhbF81JyxcbiAgICB0aXRsZTogJ1RSSUFMIDU6IE1JUkFHRSBQUkVDSVNJT04gUlVOJyxcbiAgICBzdWJ0aXRsZTogJ1RocmVhZCA2LjI1IG0vc1x1MDBCMiB0aHJvdWdoIHR3aW4gaGVhdCBtaXJhZ2VzJyxcbiAgICB0YXJnZXRBY2NlbE1zMjogNi4yNSxcbiAgICB0b2xlcmFuY2VNczI6IDAuNCxcbiAgICBtYXhHTGltaXQ6IDAuNzgsIC8vIDcuNjQgbS9zXHUwMEIyXG4gICAgc2Vuc29yTWFzc0tnOiA1MCxcbiAgICB0cmFja0xlbmd0aE06IDUyMCxcbiAgICBtaXJhZ2VzOiBbXG4gICAgICB7IHN0YXJ0TTogOTAsIGVuZE06IDE5MCwgb3B0aWNhbEZhY3RvcjogMS41NSB9LFxuICAgICAgeyBzdGFydE06IDMyMCwgZW5kTTogNDMwLCBvcHRpY2FsRmFjdG9yOiAwLjYyIH0sXG4gICAgXSxcbiAgICBkdXN0RGV2aWxzOiBbXG4gICAgICB7IHBvc2l0aW9uTTogMjQwLCB3aWR0aE06IDU1LCBpbnRlbnNpdHk6IDAuOSB9LFxuICAgICAgeyBwb3NpdGlvbk06IDQ0MCwgd2lkdGhNOiA1NSwgaW50ZW5zaXR5OiAwLjk1IH0sXG4gICAgXSxcbiAgICByZXdhcmRUZXh0OiAnQkxVRVBSSU5UIFVOTE9DS0VEOiBNSUNSTy1WRVJOSUVSICgrMjUwIE4pJyxcbiAgICB1bmxvY2tzVGhydXN0ZXJJZDogJ3Zlcm5pZXJfMjUwJyxcbiAgICBoaW50OiAnVHJ5IDI1MDAgTiBcdTAwRjcgNDAwIGtnID0gNi4yNSBtL3NcdTAwQjIgdXNpbmcgQWZ0ZXJidXJuZXIgKyBIaWdoLU91dHB1dCBOb3p6bGUhJyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA1LFxuICAgIGlkOiAndHJpYWxfNicsXG4gICAgdGl0bGU6ICdUUklBTCA2OiBNQUNIIFNBTFQtRkxBVCBGSU5BTEUnLFxuICAgIHN1YnRpdGxlOiAnSGl0IDEwLjAgbS9zXHUwMEIyIHdpdGggPj0gMzAwIGtnIHVuZGVyIDEuMTUgRyEnLFxuICAgIHRhcmdldEFjY2VsTXMyOiAxMC4wLFxuICAgIHRvbGVyYW5jZU1zMjogMC41LFxuICAgIG1heEdMaW1pdDogMS4xNSwgLy8gMTEuMjcgbS9zXHUwMEIyXG4gICAgc2Vuc29yTWFzc0tnOiA1MCxcbiAgICBtaW5Ub3RhbE1hc3NLZzogMzAwLFxuICAgIHRyYWNrTGVuZ3RoTTogNjYwLFxuICAgIG1pcmFnZXM6IFtcbiAgICAgIHsgc3RhcnRNOiAxNDAsIGVuZE06IDI1MCwgb3B0aWNhbEZhY3RvcjogMS41IH0sXG4gICAgICB7IHN0YXJ0TTogNDIwLCBlbmRNOiA1NDAsIG9wdGljYWxGYWN0b3I6IDAuNjUgfSxcbiAgICBdLFxuICAgIGR1c3REZXZpbHM6IFtcbiAgICAgIHsgcG9zaXRpb25NOiAxODAsIHdpZHRoTTogNTUsIGludGVuc2l0eTogMC45IH0sXG4gICAgICB7IHBvc2l0aW9uTTogMzUwLCB3aWR0aE06IDYwLCBpbnRlbnNpdHk6IDAuOTUgfSxcbiAgICAgIHsgcG9zaXRpb25NOiA1NDAsIHdpZHRoTTogNjAsIGludGVuc2l0eTogMS4wIH0sXG4gICAgXSxcbiAgICByZXdhcmRUZXh0OiAnQ0VSVElGSUVEIE1BU1RFUiBTQUxULUZMQVQgRU5HSU5FRVIhJyxcbiAgICBoaW50OiAnMzAwMCBOIFx1MDBGNyAzMDAga2cgPSAxMC4wIG0vc1x1MDBCMi4gRXF1aXAgTWstSUkgb3IgTWstSUlJIGZyYW1lICsgZHVhbCBBZnRlcmJ1cm5lcnMhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRGcmFtZUJ5SWQoaWQ6IHN0cmluZyk6IEZyYW1lU3BlYyB7XG4gIHJldHVybiBGUkFNRVMuZmluZCgoZikgPT4gZi5pZCA9PT0gaWQpID8/IEZSQU1FU1swXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRocnVzdGVyQnlJZChpZDogc3RyaW5nKTogVGhydXN0ZXJTcGVjIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIFRIUlVTVEVSUy5maW5kKCh0KSA9PiB0LmlkID09PSBpZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDYXJnb0J5SWQoaWQ6IHN0cmluZyk6IENhcmdvU3BlYyB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiBDQVJHT1MuZmluZCgoYykgPT4gYy5pZCA9PT0gaWQpO1xufVxuIiwgImltcG9ydCB7IEdSQVZJVFlfTVMyLCBnZXRDYXJnb0J5SWQsIGdldEZyYW1lQnlJZCwgZ2V0VGhydXN0ZXJCeUlkIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IEdob3N0U2FtcGxlLCBQaHlzaWNzU3VtbWFyeSwgUnVuUmVzdWx0LCBTbGVkQ29uZmlnLCBUcmlhbFNwZWMgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVQaHlzaWNzU3VtbWFyeShjb25maWc6IFNsZWRDb25maWcsIHRyaWFsOiBUcmlhbFNwZWMpOiBQaHlzaWNzU3VtbWFyeSB7XG4gIGNvbnN0IGZyYW1lID0gZ2V0RnJhbWVCeUlkKGNvbmZpZy5mcmFtZUlkKTtcbiAgbGV0IHRvdGFsRm9yY2VOID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBmcmFtZS50aHJ1c3RlclNsb3RzOyBpKyspIHtcbiAgICBjb25zdCB0aWQgPSBjb25maWcudGhydXN0ZXJJZHNbaV07XG4gICAgaWYgKHRpZCkge1xuICAgICAgY29uc3Qgc3BlYyA9IGdldFRocnVzdGVyQnlJZCh0aWQpO1xuICAgICAgaWYgKHNwZWMpIHRvdGFsRm9yY2VOICs9IHNwZWMuZm9yY2VOO1xuICAgIH1cbiAgfVxuXG4gIGxldCB0b3RhbE1hc3NLZyA9IGZyYW1lLmJhc2VNYXNzS2cgKyB0cmlhbC5zZW5zb3JNYXNzS2c7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgZnJhbWUuY2FyZ29TbG90czsgaSsrKSB7XG4gICAgY29uc3QgY2lkID0gY29uZmlnLmNhcmdvSWRzW2ldO1xuICAgIGlmIChjaWQpIHtcbiAgICAgIGNvbnN0IHNwZWMgPSBnZXRDYXJnb0J5SWQoY2lkKTtcbiAgICAgIGlmIChzcGVjKSB0b3RhbE1hc3NLZyArPSBzcGVjLm1hc3NLZztcbiAgICB9XG4gIH1cblxuICBjb25zdCBhY2NlbE1zMiA9IHRvdGFsTWFzc0tnID4gMCA/IHRvdGFsRm9yY2VOIC8gdG90YWxNYXNzS2cgOiAwO1xuICBjb25zdCBnRm9yY2UgPSBhY2NlbE1zMiAvIEdSQVZJVFlfTVMyO1xuICBjb25zdCBtYXhBY2NlbE1zMiA9IHRyaWFsLm1heEdMaW1pdCAqIEdSQVZJVFlfTVMyO1xuICBjb25zdCBvdmVyR0xpbWl0ID0gYWNjZWxNczIgPiBtYXhBY2NlbE1zMiArIDAuMDAxO1xuICBjb25zdCBpblRhcmdldFdpbmRvdyA9XG4gICAgIW92ZXJHTGltaXQgJiZcbiAgICB0b3RhbEZvcmNlTiA+IDAgJiZcbiAgICBNYXRoLmFicyhhY2NlbE1zMiAtIHRyaWFsLnRhcmdldEFjY2VsTXMyKSA8PSB0cmlhbC50b2xlcmFuY2VNczIgKyAwLjAwMTtcbiAgY29uc3QgbWVldHNNaW5NYXNzID0gIXRyaWFsLm1pblRvdGFsTWFzc0tnIHx8IHRvdGFsTWFzc0tnID49IHRyaWFsLm1pblRvdGFsTWFzc0tnO1xuXG4gIHJldHVybiB7XG4gICAgdG90YWxGb3JjZU4sXG4gICAgdG90YWxNYXNzS2csXG4gICAgYWNjZWxNczIsXG4gICAgZ0ZvcmNlLFxuICAgIG1heEFjY2VsTXMyLFxuICAgIG92ZXJHTGltaXQsXG4gICAgaW5UYXJnZXRXaW5kb3csXG4gICAgbWVldHNNaW5NYXNzLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJwb2xhdGVHaG9zdFgoZ2hvc3Q6IEdob3N0U2FtcGxlW10gfCB1bmRlZmluZWQsIHQ6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICBpZiAoIWdob3N0IHx8IGdob3N0Lmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG4gIGlmICh0IDw9IGdob3N0WzBdLnQpIHJldHVybiBnaG9zdFswXS54TTtcbiAgY29uc3QgbGFzdCA9IGdob3N0W2dob3N0Lmxlbmd0aCAtIDFdO1xuICBpZiAodCA+PSBsYXN0LnQpIHJldHVybiBsYXN0LnhNO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGdob3N0Lmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGNvbnN0IGEgPSBnaG9zdFtpXTtcbiAgICBjb25zdCBiID0gZ2hvc3RbaSArIDFdO1xuICAgIGlmICh0ID49IGEudCAmJiB0IDw9IGIudCkge1xuICAgICAgY29uc3Qgc3BhbiA9IE1hdGgubWF4KDAuMDAwMSwgYi50IC0gYS50KTtcbiAgICAgIGNvbnN0IGZyYWMgPSAodCAtIGEudCkgLyBzcGFuO1xuICAgICAgcmV0dXJuIGEueE0gKyAoYi54TSAtIGEueE0pICogZnJhYztcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGxhc3QueE07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBncmFkZVJ1bihcbiAgdHJpYWw6IFRyaWFsU3BlYyxcbiAgbWVhc3VyZWRBY2NlbE1zMjogbnVtYmVyLFxuICBwZWFrRzogbnVtYmVyLFxuICBmaW5hbE1hc3NLZzogbnVtYmVyLFxuICB0b3RhbEZvcmNlTjogbnVtYmVyLFxuICBydW5UaW1lU2VjOiBudW1iZXIsXG4gIGNyYXRlc0xvc3Q6IG51bWJlcixcbiAgc2Vuc29yU25hcHBlZEF0OiAnbm9uZScgfCAnbGF1bmNoJyB8ICdtaWRydW4nXG4pOiBSdW5SZXN1bHQge1xuICBpZiAoc2Vuc29yU25hcHBlZEF0ID09PSAnbGF1bmNoJykge1xuICAgIHJldHVybiB7XG4gICAgICBwYXNzZWQ6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnc2Vuc29yX3NuYXBwZWRfbGF1bmNoJyxcbiAgICAgIHN0YXJzOiAwLFxuICAgICAgbWVhc3VyZWRBY2NlbE1zMixcbiAgICAgIHBlYWtHLFxuICAgICAgZmluYWxNYXNzS2csXG4gICAgICB0b3RhbEZvcmNlTixcbiAgICAgIHJ1blRpbWVTZWMsXG4gICAgICBjcmF0ZXNMb3N0LFxuICAgIH07XG4gIH1cbiAgaWYgKHNlbnNvclNuYXBwZWRBdCA9PT0gJ21pZHJ1bicpIHtcbiAgICByZXR1cm4ge1xuICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogJ3NlbnNvcl9zbmFwcGVkX21pZHJ1bicsXG4gICAgICBzdGFyczogMCxcbiAgICAgIG1lYXN1cmVkQWNjZWxNczIsXG4gICAgICBwZWFrRyxcbiAgICAgIGZpbmFsTWFzc0tnLFxuICAgICAgdG90YWxGb3JjZU4sXG4gICAgICBydW5UaW1lU2VjLFxuICAgICAgY3JhdGVzTG9zdCxcbiAgICB9O1xuICB9XG4gIGlmICh0cmlhbC5taW5Ub3RhbE1hc3NLZyAmJiBmaW5hbE1hc3NLZyA8IHRyaWFsLm1pblRvdGFsTWFzc0tnKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBhc3NlZDogZmFsc2UsXG4gICAgICByZWFzb246ICdtaW5fbWFzcycsXG4gICAgICBzdGFyczogMCxcbiAgICAgIG1lYXN1cmVkQWNjZWxNczIsXG4gICAgICBwZWFrRyxcbiAgICAgIGZpbmFsTWFzc0tnLFxuICAgICAgdG90YWxGb3JjZU4sXG4gICAgICBydW5UaW1lU2VjLFxuICAgICAgY3JhdGVzTG9zdCxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgZGlmZiA9IG1lYXN1cmVkQWNjZWxNczIgLSB0cmlhbC50YXJnZXRBY2NlbE1zMjtcbiAgaWYgKE1hdGguYWJzKGRpZmYpIDw9IHRyaWFsLnRvbGVyYW5jZU1zMiArIDAuMDEpIHtcbiAgICBjb25zdCBhYnNFcnIgPSBNYXRoLmFicyhkaWZmKTtcbiAgICBsZXQgc3RhcnMgPSAxO1xuICAgIGlmIChhYnNFcnIgPD0gdHJpYWwudG9sZXJhbmNlTXMyICogMC4yNSAmJiBjcmF0ZXNMb3N0ID09PSAwKSB7XG4gICAgICBzdGFycyA9IDM7XG4gICAgfSBlbHNlIGlmIChhYnNFcnIgPD0gdHJpYWwudG9sZXJhbmNlTXMyICogMC42KSB7XG4gICAgICBzdGFycyA9IDI7XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBwYXNzZWQ6IHRydWUsXG4gICAgICByZWFzb246ICdwYXNzJyxcbiAgICAgIHN0YXJzLFxuICAgICAgbWVhc3VyZWRBY2NlbE1zMixcbiAgICAgIHBlYWtHLFxuICAgICAgZmluYWxNYXNzS2csXG4gICAgICB0b3RhbEZvcmNlTixcbiAgICAgIHJ1blRpbWVTZWMsXG4gICAgICBjcmF0ZXNMb3N0LFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHBhc3NlZDogZmFsc2UsXG4gICAgcmVhc29uOiBkaWZmIDwgMCA/ICd0b29fc2xvdycgOiAndG9vX2Zhc3QnLFxuICAgIHN0YXJzOiAwLFxuICAgIG1lYXN1cmVkQWNjZWxNczIsXG4gICAgcGVha0csXG4gICAgZmluYWxNYXNzS2csXG4gICAgdG90YWxGb3JjZU4sXG4gICAgcnVuVGltZVNlYyxcbiAgICBjcmF0ZXNMb3N0LFxuICB9O1xufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2Rlc2VydF9yb2NrZXRfbGFiX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHVubG9ja2VkVHJpYWxNYXg6IDAsXG4gIHVubG9ja2VkRnJhbWVzOiBbJ21rMV9hbHVtaW51bSddLFxuICB1bmxvY2tlZFRocnVzdGVyczogWydzdGRfNTAwJ10sXG4gIHJlY29yZHM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZFRyaWFsTWF4OlxuICAgICAgdHlwZW9mIG9iai51bmxvY2tlZFRyaWFsTWF4ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUob2JqLnVubG9ja2VkVHJpYWxNYXgpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNSwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRUcmlhbE1heCkpKVxuICAgICAgICA6IDAsXG4gICAgdW5sb2NrZWRGcmFtZXM6XG4gICAgICBBcnJheS5pc0FycmF5KG9iai51bmxvY2tlZEZyYW1lcykgJiYgb2JqLnVubG9ja2VkRnJhbWVzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBBcnJheS5mcm9tKG5ldyBTZXQoWydtazFfYWx1bWludW0nLCAuLi5vYmoudW5sb2NrZWRGcmFtZXNdKSlcbiAgICAgICAgOiBbJ21rMV9hbHVtaW51bSddLFxuICAgIHVubG9ja2VkVGhydXN0ZXJzOlxuICAgICAgQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRUaHJ1c3RlcnMpICYmIG9iai51bmxvY2tlZFRocnVzdGVycy5sZW5ndGggPiAwXG4gICAgICAgID8gQXJyYXkuZnJvbShuZXcgU2V0KFsnc3RkXzUwMCcsIC4uLm9iai51bmxvY2tlZFRocnVzdGVyc10pKVxuICAgICAgICA6IFsnc3RkXzUwMCddLFxuICAgIHJlY29yZHM6IG9iai5yZWNvcmRzICYmIHR5cGVvZiBvYmoucmVjb3JkcyA9PT0gJ29iamVjdCcgPyB7IC4uLm9iai5yZWNvcmRzIH0gOiB7fSxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldDxTYXZlRGF0YT4oU0FWRV9LRVksIHVuZGVmaW5lZCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJlc3VsdCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICBpZiAocmF3KSB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3KSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrXG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShtZW1vcnlTdG9yZS5nZXQoU0FWRV9LRVkpKTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgbWVtb3J5U3RvcmUuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIC8gc2FuZGJveCBlcnJvcnNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U25hcHNob3QoKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xlYXJUb3VjaEdhbWVwYWQoKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKG51bGwpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBPcHRpb25hbCBwbGF0Zm9ybSBicmlkZ2VcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdSQVZJVFlfTVMyIH0gZnJvbSAnLi4vZGF0YSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR0ZvcmNlRGlhbFN0YXRlIHtcbiAgY3VycmVudEc6IG51bWJlcjtcbiAgY3VycmVudEFjY2VsTXMyOiBudW1iZXI7XG4gIHRhcmdldEFjY2VsTXMyOiBudW1iZXI7XG4gIHRvbGVyYW5jZU1zMjogbnVtYmVyO1xuICBtYXhHTGltaXQ6IG51bWJlcjtcbiAgYWxhcm1BY3RpdmU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBHRm9yY2VEaWFsIGV4dGVuZHMgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gIHByaXZhdGUgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBuZWVkbGVHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFsYXJtQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJhZGl1czogbnVtYmVyO1xuICBwcml2YXRlIGRpc3BsYXllZEc6IG51bWJlciA9IDA7XG4gIHByaXZhdGUgcHVsc2VUaW1lOiBudW1iZXIgPSAwO1xuICBwcml2YXRlIGxhc3RTdGF0ZTogR0ZvcmNlRGlhbFN0YXRlO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIHg6IG51bWJlciwgeTogbnVtYmVyLCByYWRpdXMgPSA1OCkge1xuICAgIHN1cGVyKHNjZW5lLCB4LCB5KTtcbiAgICB0aGlzLnJhZGl1cyA9IHJhZGl1cztcblxuICAgIHRoaXMuYmdHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm5lZWRsZUdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5nVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMTQsICcwLjAwIEcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTljOCcsXG4gICAgICAgIHN0cm9rZTogJyMxNjExMGQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5hVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMzEsICcwLjAgbS9zXHUwMEIyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWIwNDEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuYWxhcm1CYWRnZSA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgcmFkaXVzICsgMTMsICdHLUxJTUlUIEFMQVJNIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Q5MjYyNicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hZGQoW3RoaXMuYmdHZngsIHRoaXMubmVlZGxlR2Z4LCB0aGlzLmdUZXh0LCB0aGlzLmFUZXh0LCB0aGlzLmFsYXJtQmFkZ2VdKTtcblxuICAgIHRoaXMubGFzdFN0YXRlID0ge1xuICAgICAgY3VycmVudEc6IDAsXG4gICAgICBjdXJyZW50QWNjZWxNczI6IDAsXG4gICAgICB0YXJnZXRBY2NlbE1zMjogNS4wLFxuICAgICAgdG9sZXJhbmNlTXMyOiAwLjUsXG4gICAgICBtYXhHTGltaXQ6IDAuNzUsXG4gICAgICBhbGFybUFjdGl2ZTogZmFsc2UsXG4gICAgfTtcblxuICAgIHRoaXMucmVkcmF3RGlhbEZhY2UoKTtcbiAgICB0aGlzLnJlZHJhd05lZWRsZSgpO1xuICB9XG5cbiAgcHVibGljIHNldERpYWxTdGF0ZShzdGF0ZTogR0ZvcmNlRGlhbFN0YXRlLCBzbmFwID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBmYWNlQ2hhbmdlZCA9XG4gICAgICBNYXRoLmFicyhzdGF0ZS50YXJnZXRBY2NlbE1zMiAtIHRoaXMubGFzdFN0YXRlLnRhcmdldEFjY2VsTXMyKSA+IDAuMDAxIHx8XG4gICAgICBNYXRoLmFicyhzdGF0ZS50b2xlcmFuY2VNczIgLSB0aGlzLmxhc3RTdGF0ZS50b2xlcmFuY2VNczIpID4gMC4wMDEgfHxcbiAgICAgIE1hdGguYWJzKHN0YXRlLm1heEdMaW1pdCAtIHRoaXMubGFzdFN0YXRlLm1heEdMaW1pdCkgPiAwLjAwMTtcblxuICAgIHRoaXMubGFzdFN0YXRlID0geyAuLi5zdGF0ZSB9O1xuICAgIGlmIChzbmFwKSB7XG4gICAgICB0aGlzLmRpc3BsYXllZEcgPSBzdGF0ZS5jdXJyZW50RztcbiAgICB9XG4gICAgaWYgKGZhY2VDaGFuZ2VkKSB7XG4gICAgICB0aGlzLnJlZHJhd0RpYWxGYWNlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5nVGV4dC5zZXRUZXh0KGAke3N0YXRlLmN1cnJlbnRHLnRvRml4ZWQoMil9IEdgKTtcbiAgICB0aGlzLmFUZXh0LnNldFRleHQoYCR7c3RhdGUuY3VycmVudEFjY2VsTXMyLnRvRml4ZWQoMSl9IG0vc1x1MDBCMmApO1xuICAgIHRoaXMuZ1RleHQuc2V0Q29sb3Ioc3RhdGUuYWxhcm1BY3RpdmUgPyAnI2ZmNWM1YycgOiAnI2Y4ZTljOCcpO1xuICAgIHRoaXMuYWxhcm1CYWRnZS5zZXRWaXNpYmxlKHN0YXRlLmFsYXJtQWN0aXZlKTtcbiAgfVxuXG4gIHB1YmxpYyB0aWNrKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcbiAgICBjb25zdCBsZXJwID0gMSAtIE1hdGguZXhwKC1kdCAqIDEyKTtcbiAgICB0aGlzLmRpc3BsYXllZEcgKz0gKHRoaXMubGFzdFN0YXRlLmN1cnJlbnRHIC0gdGhpcy5kaXNwbGF5ZWRHKSAqIGxlcnA7XG4gICAgdGhpcy5yZWRyYXdOZWVkbGUoKTtcblxuICAgIGlmICh0aGlzLmxhc3RTdGF0ZS5hbGFybUFjdGl2ZSkge1xuICAgICAgY29uc3QgZmxhc2ggPSBNYXRoLnNpbih0aGlzLnB1bHNlVGltZSAqIDE2KSA+IDA7XG4gICAgICB0aGlzLmFsYXJtQmFkZ2Uuc2V0QWxwaGEoZmxhc2ggPyAxIDogMC4zNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRNYXhTY2FsZUcoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMS41LCBNYXRoLmNlaWwoKHRoaXMubGFzdFN0YXRlLm1heEdMaW1pdCAqIDEuMzUpICogNCkgLyA0KTtcbiAgfVxuXG4gIHByaXZhdGUgZ1RvQW5nbGUoZzogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBzdGFydERlZyA9IDE0NTtcbiAgICBjb25zdCBzd2VlcERlZyA9IDI1MDtcbiAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAoZyAvIHRoaXMuZ2V0TWF4U2NhbGVHKCksIDAsIDEuMDUpO1xuICAgIHJldHVybiBQaGFzZXIuTWF0aC5EZWdUb1JhZChzdGFydERlZyArIHN3ZWVwRGVnICogZnJhYyk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0RpYWxGYWNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJnR2Z4O1xuICAgIGNvbnN0IHIgPSB0aGlzLnJhZGl1cztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBPdXRlciBndW5tZXRhbCBiZXplbFxuICAgIGcuZmlsbFN0eWxlKDB4MWYxOTE2LCAwLjk0KTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgciArIDUpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4Yjg5OTY4LCAwLjkpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHIgKyA0KTtcblxuICAgIC8vIElubmVyIGRpYWwgZmFjZVxuICAgIGcuZmlsbFN0eWxlKDB4MTMxMTEwLCAwLjk2KTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgMCwgciAtIDEpO1xuXG4gICAgY29uc3QgbWF4U2NhbGVHID0gdGhpcy5nZXRNYXhTY2FsZUcoKTtcbiAgICBjb25zdCBhcmNSID0gciAtIDEwO1xuXG4gICAgLy8gQmFzZSB0cmFjayBhcmNcbiAgICBnLmxpbmVTdHlsZSg4LCAweDM4MzIyZSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYygwLCAwLCBhcmNSLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgxNDUpLCBQaGFzZXIuTWF0aC5EZWdUb1JhZCgzOTUpLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHcmVlbiB0YXJnZXQgd2luZG93IGFyY1xuICAgIGNvbnN0IHRhcmdldE1pbkcgPSBNYXRoLm1heCgwLCAodGhpcy5sYXN0U3RhdGUudGFyZ2V0QWNjZWxNczIgLSB0aGlzLmxhc3RTdGF0ZS50b2xlcmFuY2VNczIpIC8gR1JBVklUWV9NUzIpO1xuICAgIGNvbnN0IHRhcmdldE1heEcgPSAodGhpcy5sYXN0U3RhdGUudGFyZ2V0QWNjZWxNczIgKyB0aGlzLmxhc3RTdGF0ZS50b2xlcmFuY2VNczIpIC8gR1JBVklUWV9NUzI7XG4gICAgZy5saW5lU3R5bGUoOCwgMHgyZWNjNzEsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoMCwgMCwgYXJjUiwgdGhpcy5nVG9BbmdsZSh0YXJnZXRNaW5HKSwgdGhpcy5nVG9BbmdsZSh0YXJnZXRNYXhHKSwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUmVkIEctbGltaXQgZGFuZ2VyIHpvbmUgYXJjXG4gICAgY29uc3QgZGFuZ2VyU3RhcnQgPSB0aGlzLmdUb0FuZ2xlKHRoaXMubGFzdFN0YXRlLm1heEdMaW1pdCk7XG4gICAgY29uc3QgZGFuZ2VyRW5kID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMzk1KTtcbiAgICBnLmxpbmVTdHlsZSg4LCAweGU3NGMzYywgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYygwLCAwLCBhcmNSLCBkYW5nZXJTdGFydCwgZGFuZ2VyRW5kLCBmYWxzZSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBUaWNrIG1hcmtzXG4gICAgY29uc3Qgc3RlcHMgPSA4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHZhbCA9IChtYXhTY2FsZUcgKiBpKSAvIHN0ZXBzO1xuICAgICAgY29uc3QgYW5nID0gdGhpcy5nVG9BbmdsZSh2YWwpO1xuICAgICAgY29uc3QgaW5uZXIgPSBpICUgMiA9PT0gMCA/IHIgLSAxNyA6IHIgLSAxNDtcbiAgICAgIGNvbnN0IG91dGVyID0gciAtIDU7XG4gICAgICBnLmxpbmVTdHlsZShpICUgMiA9PT0gMCA/IDIgOiAxLCAweGVhZGJjMCwgMC44NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oTWF0aC5jb3MoYW5nKSAqIGlubmVyLCBNYXRoLnNpbihhbmcpICogaW5uZXIpO1xuICAgICAgZy5saW5lVG8oTWF0aC5jb3MoYW5nKSAqIG91dGVyLCBNYXRoLnNpbihhbmcpICogb3V0ZXIpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdOZWVkbGUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubmVlZGxlR2Z4O1xuICAgIGNvbnN0IHIgPSB0aGlzLnJhZGl1cztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBhbmcgPSB0aGlzLmdUb0FuZ2xlKHRoaXMuZGlzcGxheWVkRyk7XG4gICAgY29uc3QgbmVlZGxlTGVuID0gciAtIDEzO1xuICAgIGNvbnN0IGNvbG9yID0gdGhpcy5sYXN0U3RhdGUuYWxhcm1BY3RpdmUgPyAweGZmM2IzMCA6IDB4ZmZiNzMyO1xuXG4gICAgZy5saW5lU3R5bGUoMywgY29sb3IsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oLU1hdGguY29zKGFuZykgKiA4LCAtTWF0aC5zaW4oYW5nKSAqIDgpO1xuICAgIGcubGluZVRvKE1hdGguY29zKGFuZykgKiBuZWVkbGVMZW4sIE1hdGguc2luKGFuZykgKiBuZWVkbGVMZW4pO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhkOGM4YTgsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAwLCA1KTtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKDAsIDAsIDIuNSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNsQyxhQUFhO0FBQUEsSUFDYixlQUFlO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFFdEIsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFQSxPQUFhO0FBQ1gsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZUFBZTtBQUNwQixXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRUEsVUFBZ0I7QUFDZCxZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixXQUFLLFFBQVEsS0FBSyxtQkFBbUIsU0FBUztBQUU5QyxZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLFFBQVEsR0FBRyxTQUFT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SSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsT0FBTyxPQUFPLGNBQWM7QUFBQSxJQUM1QixRQUFRLE9BQU8sZUFBZTtBQUFBLElBQzlCLGlCQUFpQjtBQUFBLElBQ2pCLE9BQU87QUFBQSxNQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFFBQVE7QUFBQSxJQUMzQixXQUFXO0FBQUEsTUFDVCxVQUFVLENBQUMsU0FBc0I7QUFDL0IsdUNBQStCLElBQUk7QUFDbkMsY0FBTSxTQUFTLEtBQUs7QUFDcEIsWUFBSSxRQUFRO0FBQ1YsaUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImNvbmZpZyIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
