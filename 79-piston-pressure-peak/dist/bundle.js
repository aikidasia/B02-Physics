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

  // ../tmp/pf-build-phaser-shim-atjKSs/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-atjKSs/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "piston_pressure_peak_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScoreLocomotive: 0,
    bestScoreGeothermal: 0,
    bestWorkPerFuelLocomotive: 0,
    bestWorkPerFuelGeothermal: 0,
    muted: false
  };
  var memStore = /* @__PURE__ */ new Map();
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return memStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memStore.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const r = raw;
    const num = (v, fallback) => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : fallback;
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      bestScoreLocomotive: num(r.bestScoreLocomotive, 0),
      bestScoreGeothermal: num(r.bestScoreGeothermal, 0),
      bestWorkPerFuelLocomotive: num(r.bestWorkPerFuelLocomotive, 0),
      bestWorkPerFuelGeothermal: num(r.bestWorkPerFuelGeothermal, 0),
      muted: typeof r.muted === "boolean" ? r.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
    return sanitizeSave(safeLocalGet(SAVE_KEY));
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, clean).catch(() => {
      });
    } else {
      safeLocalSet(SAVE_KEY, clean);
    }
  }
  function registerAutoSave(provider) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(provider())
        }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function isTouchPrimary() {
    return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
  }

  // src/systems/AudioManager.ts
  var AudioManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    lastChugAt = 0;
    lastLockBeepAt = 0;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      const soundMgr = this.scene.sound;
      if (soundMgr && "context" in soundMgr) {
        const ctx = soundMgr.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      }
      if (this.scene.cache.audio.exists("bgm")) {
        try {
          this.bgm = this.scene.sound.add("bgm", {
            loop: true,
            volume: 0.26
          });
          if (!this.muted) {
            this.bgm.play();
          }
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        if (muted && this.bgm.isPlaying) {
          this.bgm.pause();
        } else if (!muted && this.unlocked) {
          if (this.bgm.isPaused) {
            this.bgm.resume();
          } else if (!this.bgm.isPlaying) {
            this.bgm.play();
          }
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    playSfx(key, volume = 0.55, rate = 1, detune = 0) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, rate, detune });
      } catch {
      }
    }
    playCoalShovel() {
      const rate = 0.94 + Math.random() * 0.14;
      this.playSfx("sfx_coal", 0.62, rate);
    }
    playSteamVent() {
      this.playSfx("sfx_vent", 0.58, 0.96 + Math.random() * 0.08);
    }
    playWaterPump() {
      this.playSfx("sfx_pump", 0.54, 0.95 + Math.random() * 0.1);
    }
    playUiClick() {
      this.playSfx("sfx_click", 0.45, 1);
    }
    playPistonChug(rpmNormalized, isGeothermal) {
      const now = this.scene.time.now;
      if (now - this.lastChugAt < 110) return;
      this.lastChugAt = now;
      const baseRate = isGeothermal ? 1.25 : 0.85;
      const rate = baseRate + rpmNormalized * 0.45;
      const vol = 0.24 + rpmNormalized * 0.22;
      this.playSfx("sfx_chug", vol, rate);
    }
    playThermalLockAlarm() {
      const now = this.scene.time.now;
      if (now - this.lastLockBeepAt < 1300) return;
      this.lastLockBeepAt = now;
      this.playSfx("sfx_lock", 0.52, 1);
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/systems/ThermoSim.ts
  var MODE_CONFIGS = {
    locomotive: {
      id: "locomotive",
      name: "Vintage Locomotive",
      shortName: "LOCOMOTIVE",
      subtitle: "1889 Coal-Fired Brass Steam Engine",
      fuelLabel: "Coal",
      fuelActionLabel: "SHOVEL COAL",
      bgKey: "bg_locomotive",
      accentColor: 16096779,
      accentHex: "#f59e0b",
      tHotMin: 340,
      tHotMax: 760,
      tHotOptimalMin: 570,
      tHotOptimalMax: 690,
      tHotStart: 560,
      tColdMin: 290,
      tColdMax: 445,
      tColdStart: 318,
      tColdLock: 408,
      tColdRecover: 372,
      maxSafePressure: 14,
      blowoffPressure: 16.2,
      optimalPressureMin: 7.5,
      optimalPressureMax: 12.2,
      fuelHeatBoost: 54,
      fuelPressureBoost: 2.35,
      ambientHotDecay: 12.5,
      wasteHeatRate: 13.5,
      coolPumpPower: 46,
      ventPressureDrop: 3.6,
      ventRpmFactor: 0.62,
      baseCycleWorkScale: 1,
      maxRpm: 135,
      shiftDuration: 90
    },
    geothermal: {
      id: "geothermal",
      name: "Geothermal Turbine",
      shortName: "GEOTHERMAL",
      subtitle: "Modern Deep-Earth Rankine Power Plant",
      fuelLabel: "Charge",
      fuelActionLabel: "BOOST HEAT",
      bgKey: "bg_geothermal",
      accentColor: 3718648,
      accentHex: "#38bdf8",
      tHotMin: 370,
      tHotMax: 840,
      tHotOptimalMin: 640,
      tHotOptimalMax: 775,
      tHotStart: 625,
      tColdMin: 285,
      tColdMax: 455,
      tColdStart: 315,
      tColdLock: 418,
      tColdRecover: 380,
      maxSafePressure: 17.5,
      blowoffPressure: 20,
      optimalPressureMin: 10,
      optimalPressureMax: 15.6,
      fuelHeatBoost: 62,
      fuelPressureBoost: 2.75,
      ambientHotDecay: 14,
      wasteHeatRate: 16.2,
      coolPumpPower: 52,
      ventPressureDrop: 4.3,
      ventRpmFactor: 0.65,
      baseCycleWorkScale: 1.24,
      maxRpm: 165,
      shiftDuration: 90
    }
  };
  var PV_SAMPLES = 48;
  var V_MIN = 0.16;
  var V_MAX = 1;
  var ThermoSim = class {
    config;
    mode;
    timeRemaining = 90;
    elapsed = 0;
    tHot = 560;
    tCold = 318;
    pressure = 8.4;
    rpm = 62;
    crankAngle = 0;
    carnotEfficiency = 0;
    actualEfficiency = 0;
    cycleWorkKJ = 0;
    powerKW = 0;
    totalWorkKJ = 0;
    fuelUnits = 1;
    // Initial firebox charge so work/fuel is immediately meaningful
    score = 0;
    thermalLock = false;
    overpressure = false;
    coolingFlow = 0;
    ventingAmount = 0;
    fireIntensity = 0.5;
    cycleCount = 0;
    ventCount = 0;
    lockCount = 0;
    pvLoop = [];
    currentPV = { v: V_MIN, p: 1.5 };
    // Callbacks for audio/VFX events triggered during simulation steps
    onCycleStroke;
    onThermalLockStart;
    onThermalLockClear;
    onEmergencyBlowoff;
    coolingBuffer = 0;
    ventPenaltyTimer = 0;
    constructor(mode = "locomotive") {
      this.mode = mode;
      this.config = MODE_CONFIGS[mode];
      this.reset(mode);
    }
    reset(mode = this.mode) {
      this.mode = mode;
      this.config = MODE_CONFIGS[mode];
      this.timeRemaining = this.config.shiftDuration;
      this.elapsed = 0;
      this.tHot = this.config.tHotStart;
      this.tCold = this.config.tColdStart;
      this.pressure = (this.config.optimalPressureMin + this.config.optimalPressureMax) * 0.48;
      this.rpm = this.config.maxRpm * 0.45;
      this.crankAngle = 0;
      this.totalWorkKJ = 0;
      this.fuelUnits = 1;
      this.score = 0;
      this.thermalLock = false;
      this.overpressure = false;
      this.coolingFlow = 0;
      this.coolingBuffer = 0;
      this.ventingAmount = 0;
      this.ventPenaltyTimer = 0;
      this.fireIntensity = 0.55;
      this.cycleCount = 0;
      this.ventCount = 0;
      this.lockCount = 0;
      this.recomputeThermodynamics();
    }
    shovelCoal() {
      const c = this.config;
      this.fuelUnits += 1;
      const headroom = Math.max(0.25, (c.tHotMax - this.tHot) / (c.tHotMax - c.tHotMin));
      this.tHot = Math.min(c.tHotMax, this.tHot + c.fuelHeatBoost * (0.55 + 0.55 * headroom));
      this.pressure = Math.min(
        c.blowoffPressure + 0.6,
        this.pressure + c.fuelPressureBoost
      );
      this.fireIntensity = Math.min(1, this.fireIntensity + 0.42);
      this.recomputeThermodynamics();
      return true;
    }
    pumpCoolant() {
      this.coolingBuffer = Math.min(2.2, this.coolingBuffer + 0.95);
      this.coolingFlow = 1;
      return true;
    }
    ventSteam() {
      const c = this.config;
      if (this.pressure <= 1.8) return false;
      this.pressure = Math.max(1.5, this.pressure - c.ventPressureDrop);
      this.rpm = Math.max(0, this.rpm * c.ventRpmFactor);
      this.tHot = Math.max(c.tHotMin, this.tHot - 14);
      this.ventingAmount = 1;
      this.ventPenaltyTimer = 1.6;
      this.ventCount += 1;
      this.recomputeThermodynamics();
      return true;
    }
    step(dt, advanceTimer = true) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (clampedDt <= 0) return false;
      const c = this.config;
      if (advanceTimer) {
        this.elapsed += clampedDt;
        this.timeRemaining = Math.max(0, this.timeRemaining - clampedDt);
      }
      this.fireIntensity = Math.max(
        Math.max(0.15, (this.tHot - c.tHotMin) / (c.tHotMax - c.tHotMin) * 0.72),
        this.fireIntensity - clampedDt * 0.38
      );
      this.ventingAmount = Math.max(0, this.ventingAmount - clampedDt * 1.6);
      this.ventPenaltyTimer = Math.max(0, this.ventPenaltyTimer - clampedDt);
      if (this.coolingBuffer > 0) {
        const activeCool = Math.min(this.coolingBuffer, clampedDt);
        this.coolingBuffer = Math.max(0, this.coolingBuffer - clampedDt);
        this.coolingFlow = Math.min(1, 0.35 + this.coolingBuffer * 0.65);
        const coolDelta = Math.max(0.35, (this.tCold - c.tColdMin) / 90);
        this.tCold = Math.max(c.tColdMin, this.tCold - c.coolPumpPower * coolDelta * activeCool);
      } else {
        this.coolingFlow = Math.max(0, this.coolingFlow - clampedDt * 2.5);
      }
      if (!this.thermalLock && this.tCold >= c.tColdLock) {
        this.thermalLock = true;
        this.lockCount += 1;
        this.onThermalLockStart?.();
      } else if (this.thermalLock && this.tCold <= c.tColdRecover) {
        this.thermalLock = false;
        this.onThermalLockClear?.();
      }
      const runningFactor = this.thermalLock ? 0.15 : Math.max(0.25, this.rpm / c.maxRpm);
      const hotDrain = c.ambientHotDecay * (0.45 + 0.75 * runningFactor);
      this.tHot = Math.max(c.tHotMin, this.tHot - hotDrain * clampedDt);
      const targetPressure = 1.6 + (this.tHot - c.tHotMin) / (c.tHotMax - c.tHotMin) * (c.maxSafePressure * 1.12);
      const pressureRate = this.thermalLock ? 0.55 : 0.75;
      this.pressure += (targetPressure - this.pressure) * pressureRate * clampedDt;
      if (this.thermalLock && this.tHot > c.tHotMin + 60) {
        this.pressure += 0.38 * clampedDt;
      }
      this.overpressure = this.pressure >= c.maxSafePressure * 0.88;
      if (this.pressure >= c.blowoffPressure) {
        this.pressure = c.maxSafePressure * 0.78;
        this.rpm *= 0.45;
        this.ventingAmount = 1;
        this.ventPenaltyTimer = 2;
        this.onEmergencyBlowoff?.();
      }
      this.recomputeThermodynamics();
      const deltaT = Math.max(0, this.tHot - this.tCold);
      if (this.thermalLock || deltaT < 45 || this.pressure < 2) {
        this.rpm = Math.max(0, this.rpm - 140 * clampedDt);
      } else {
        const pressureDrive = Math.min(1.15, (this.pressure - 1.5) / (c.optimalPressureMax - 1.5));
        const thermalDrive = Math.min(1, deltaT / 320);
        const ventDrag = this.ventPenaltyTimer > 0 ? 0.76 : 1;
        const targetRpm = c.maxRpm * pressureDrive * thermalDrive * ventDrag;
        const accel = targetRpm > this.rpm ? 1.8 : 2.6;
        this.rpm += (targetRpm - this.rpm) * accel * clampedDt;
      }
      const prevAngle = this.crankAngle;
      const radPerSec = this.rpm / 60 * Math.PI * 2;
      this.crankAngle = (this.crankAngle + radPerSec * clampedDt) % (Math.PI * 2);
      if (!this.thermalLock && this.rpm > 12 && this.crankAngle < prevAngle) {
        this.cycleCount += 1;
        this.onCycleStroke?.();
      }
      const cyclesPerSec = this.rpm / 60;
      if (!this.thermalLock && cyclesPerSec > 0.05) {
        const workDelta = this.cycleWorkKJ * cyclesPerSec * clampedDt;
        this.powerKW = this.cycleWorkKJ * cyclesPerSec;
        this.totalWorkKJ += workDelta;
        const eff = Math.max(0.08, this.actualEfficiency);
        const wasteRatio = Math.min(4.5, (1 - eff) / eff);
        const wasteHeat = c.wasteHeatRate * (0.35 + 0.65 * (this.rpm / c.maxRpm)) * (0.65 + 0.14 * wasteRatio);
        this.tCold = Math.min(c.tColdMax, this.tCold + wasteHeat * clampedDt);
      } else {
        this.powerKW = 0;
        if (this.tHot > this.tCold + 80 && this.coolingBuffer <= 0) {
          this.tCold = Math.min(c.tColdMax, this.tCold + 1.8 * clampedDt);
        }
      }
      const wpf = this.getWorkPerFuel();
      this.score = Math.round(this.totalWorkKJ * 10 + wpf * 18);
      this.currentPV = this.samplePVPoint(this.crankAngle);
      return advanceTimer && this.timeRemaining <= 0;
    }
    getWorkPerFuel() {
      return this.totalWorkKJ / Math.max(1, this.fuelUnits);
    }
    samplePVPoint(angle) {
      const c = this.config;
      const normV = 0.5 * (1 - Math.cos(angle));
      const v = V_MIN + (V_MAX - V_MIN) * normV;
      const coldNorm = Math.max(0, (this.tCold - c.tColdMin) / (c.tColdMax - c.tColdMin));
      const pLow = 1 + coldNorm * (this.thermalLock ? 4.8 : 3.2);
      const effectiveHigh = this.thermalLock ? pLow + 0.35 : Math.max(pLow + 0.4, this.pressure);
      const gamma = 1.32;
      let p;
      if (angle <= Math.PI) {
        const cutoff = 0.32;
        if (normV <= cutoff) {
          p = effectiveHigh - 0.15 * (normV / cutoff);
        } else {
          const vCutoff = V_MIN + (V_MAX - V_MIN) * cutoff;
          const expanded = effectiveHigh * Math.pow(vCutoff / v, gamma);
          const exhaustBlend = Math.max(0, (normV - 0.82) / 0.18);
          p = expanded * (1 - exhaustBlend) + (pLow + 0.55) * exhaustBlend;
        }
      } else {
        const compressionT = Math.max(0, (0.22 - normV) / 0.22);
        p = pLow + Math.pow(compressionT, 2.2) * (effectiveHigh - pLow) * 0.72;
      }
      return {
        v,
        p: Math.max(0.6, Math.min(c.blowoffPressure + 0.5, p))
      };
    }
    recomputeThermodynamics() {
      const c = this.config;
      const rawCarnot = this.tHot > this.tCold ? 1 - this.tCold / this.tHot : 0;
      this.carnotEfficiency = Math.max(0, Math.min(0.85, rawCarnot));
      let mechFactor = 0.84;
      if (this.pressure > c.maxSafePressure) {
        const excess = (this.pressure - c.maxSafePressure) / (c.blowoffPressure - c.maxSafePressure);
        mechFactor -= 0.22 * Math.min(1, excess);
      } else if (this.pressure < c.optimalPressureMin) {
        const deficit = (c.optimalPressureMin - this.pressure) / c.optimalPressureMin;
        mechFactor -= 0.18 * Math.min(1, deficit);
      }
      if (this.ventPenaltyTimer > 0) {
        mechFactor -= 0.12 * (this.ventPenaltyTimer / 1.6);
      }
      if (this.thermalLock) {
        mechFactor = 0;
      }
      mechFactor = Math.max(0, Math.min(0.88, mechFactor));
      this.actualEfficiency = Math.min(
        this.carnotEfficiency * 0.9,
        this.carnotEfficiency * mechFactor
      );
      const pts = [];
      for (let i = 0; i < PV_SAMPLES; i++) {
        const theta = i / PV_SAMPLES * Math.PI * 2;
        pts.push(this.samplePVPoint(theta));
      }
      this.pvLoop = pts;
      let area = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        area += a.v * b.p - b.v * a.p;
      }
      const rawBarLiters = Math.abs(area) * 0.5;
      this.cycleWorkKJ = this.thermalLock ? 0 : rawBarLiters * 1.45 * c.baseCycleWorkScale;
      this.currentPV = this.samplePVPoint(this.crankAngle);
    }
    getSnapshot() {
      return {
        mode: this.mode,
        timeRemaining: this.timeRemaining,
        elapsed: this.elapsed,
        tHot: this.tHot,
        tCold: this.tCold,
        pressure: this.pressure,
        rpm: this.rpm,
        crankAngle: this.crankAngle,
        pistonNorm: 0.5 * (1 - Math.cos(this.crankAngle)),
        carnotEfficiency: this.carnotEfficiency,
        actualEfficiency: this.actualEfficiency,
        cycleWorkKJ: this.cycleWorkKJ,
        powerKW: this.powerKW,
        totalWorkKJ: this.totalWorkKJ,
        fuelUnits: this.fuelUnits,
        workPerFuel: this.getWorkPerFuel(),
        score: this.score,
        thermalLock: this.thermalLock,
        overpressure: this.overpressure,
        coolingFlow: this.coolingFlow,
        ventingAmount: this.ventingAmount,
        fireIntensity: this.fireIntensity,
        cycleCount: this.cycleCount,
        ventCount: this.ventCount,
        lockCount: this.lockCount,
        currentPV: { ...this.currentPV },
        pvLoop: this.pvLoop
      };
    }
  };

  // src/systems/EngineRoomRenderer.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var EngineRoomRenderer = class {
    scene;
    gfx;
    fxGfx;
    gaugeSprites = [];
    gaugeLabels = [];
    gaugeValues = [];
    sectionLabels = [];
    rect = { x: 20, y: 76, w: 760, h: 480 };
    coalArcs = [];
    particles = [];
    waterPhase = 0;
    flamePhase = 0;
    // Key anchor coordinates for VFX spawning
    fireboxCenter = { x: 160, y: 360 };
    ventNozzle = { x: 170, y: 180 };
    condenserCenter = { x: 640, y: 310 };
    constructor(scene) {
      this.scene = scene;
      this.gfx = scene.add.graphics().setDepth(10);
      this.fxGfx = scene.add.graphics().setDepth(16);
      const gaugeTitles = ["BOILER T_HOT", "PRESSURE", "SINK T_COLD"];
      for (let i = 0; i < 3; i++) {
        const img = scene.add.image(0, 0, "brass_gauge").setDepth(12);
        this.gaugeSprites.push(img);
        const lbl = scene.add.text(0, 0, gaugeTitles[i], {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#f8e7c2",
          stroke: "#0b0d12",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(14);
        this.gaugeLabels.push(lbl);
        const val = scene.add.text(0, 0, "--", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#1b1610"
        }).setOrigin(0.5, 0.5).setDepth(14);
        this.gaugeValues.push(val);
      }
      const secNames = ["HOT BOILER", "PISTON & FLYWHEEL", "COLD CONDENSER"];
      for (let i = 0; i < 3; i++) {
        const t = scene.add.text(0, 0, secNames[i], {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "12px",
          color: "#cbd5e1",
          backgroundColor: "#0f172acc",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0.5).setDepth(14);
        this.sectionLabels.push(t);
      }
    }
    setBounds(rect) {
      this.rect = rect;
    }
    spawnCoalThrow(fromX, fromY) {
      const sx = fromX ?? this.rect.x + this.rect.w * 0.14;
      const sy = fromY ?? this.rect.y + this.rect.h + 24;
      const img = this.scene.add.image(sx, sy, "coal_chunk").setDepth(18).setScale(0.14);
      this.coalArcs.push({
        sprite: img,
        startX: sx,
        startY: sy,
        targetX: this.fireboxCenter.x + (Math.random() - 0.5) * 26,
        targetY: this.fireboxCenter.y + (Math.random() - 0.5) * 14,
        t: 0,
        duration: 0.34
      });
    }
    spawnSteamVentBurst() {
      for (let i = 0; i < 16; i++) {
        this.particles.push({
          x: this.ventNozzle.x + (Math.random() - 0.5) * 10,
          y: this.ventNozzle.y,
          vx: (Math.random() - 0.5) * 75,
          vy: -95 - Math.random() * 110,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          size: 7 + Math.random() * 10,
          color: 14870768,
          alpha: 0.78
        });
      }
    }
    spawnCoolantSplash() {
      for (let i = 0; i < 12; i++) {
        this.particles.push({
          x: this.condenserCenter.x + (Math.random() - 0.5) * 54,
          y: this.condenserCenter.y + (Math.random() - 0.5) * 44,
          vx: (Math.random() - 0.5) * 40,
          vy: -20 - Math.random() * 35,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.3,
          size: 4 + Math.random() * 5,
          color: 3718648,
          alpha: 0.85
        });
      }
    }
    updateAndDraw(snap, dt) {
      const g = this.gfx;
      const fg = this.fxGfx;
      g.clear();
      fg.clear();
      this.flamePhase += dt * (6 + snap.fireIntensity * 9);
      this.waterPhase += dt * (2.5 + snap.coolingFlow * 10);
      const { x, y, w, h } = this.rect;
      const isGeo = snap.mode === "geothermal";
      const cfg = MODE_CONFIGS[snap.mode];
      g.fillStyle(724759, 0.72);
      g.fillRoundedRect(x, y, w, h, 14);
      g.lineStyle(2.5, isGeo ? 4674921 : 9593387, 0.92);
      g.strokeRoundedRect(x, y, w, h, 14);
      const gaugeRadius = Math.max(28, Math.min(44, h * 0.115, w * 0.068));
      const gaugeY = y + gaugeRadius + 14;
      const gaugeXs = [x + w * 0.18, x + w * 0.5, x + w * 0.82];
      const tHotNorm = import_phaser.default.Math.Clamp(
        (snap.tHot - cfg.tHotMin) / (cfg.tHotMax - cfg.tHotMin),
        0,
        1
      );
      const pNorm = import_phaser.default.Math.Clamp(snap.pressure / cfg.blowoffPressure, 0, 1);
      const tColdNorm = import_phaser.default.Math.Clamp(
        (snap.tCold - cfg.tColdMin) / (cfg.tColdMax - cfg.tColdMin),
        0,
        1
      );
      this.drawGauge(
        0,
        gaugeXs[0],
        gaugeY,
        gaugeRadius,
        tHotNorm,
        `${Math.round(snap.tHot)}K`,
        16347926,
        false,
        g
      );
      this.drawGauge(
        1,
        gaugeXs[1],
        gaugeY,
        gaugeRadius,
        pNorm,
        `${snap.pressure.toFixed(1)}b`,
        snap.overpressure ? 15680580 : 2278750,
        snap.overpressure,
        g
      );
      this.drawGauge(
        2,
        gaugeXs[2],
        gaugeY,
        gaugeRadius,
        tColdNorm,
        `${Math.round(snap.tCold)}K`,
        snap.thermalLock ? 15680580 : 3718648,
        snap.thermalLock,
        g
      );
      const machTop = gaugeY + gaugeRadius + 24;
      const machH = Math.max(120, y + h - machTop - 22);
      const machMidY = machTop + machH * 0.52;
      const boilerW = w * 0.24;
      const boilerH = machH * 0.84;
      const boilerX = x + w * 0.04;
      const boilerY = machTop + (machH - boilerH) * 0.5;
      this.drawBoiler(g, boilerX, boilerY, boilerW, boilerH, snap, isGeo);
      const condW = w * 0.22;
      const condH = machH * 0.82;
      const condX = x + w - condW - w * 0.04;
      const condY = machTop + (machH - condH) * 0.5;
      this.drawCondenser(g, condX, condY, condW, condH, snap, isGeo);
      const cylLeftX = boilerX + boilerW + w * 0.035;
      const cylW = w * 0.19;
      const cylH = Math.min(machH * 0.44, 86);
      const cylY = machMidY - cylH * 0.5;
      g.lineStyle(12, 3359061, 1);
      g.lineBetween(boilerX + boilerW - 2, cylY + cylH * 0.35, cylLeftX + 4, cylY + cylH * 0.35);
      g.lineStyle(6, snap.thermalLock ? 6583435 : 16096779, 0.85);
      g.lineBetween(boilerX + boilerW - 2, cylY + cylH * 0.35, cylLeftX + 4, cylY + cylH * 0.35);
      const exhaustY = cylY + cylH + 16;
      g.lineStyle(10, 3359061, 1);
      g.beginPath();
      g.moveTo(cylLeftX + cylW * 0.35, cylY + cylH);
      g.lineTo(cylLeftX + cylW * 0.35, exhaustY);
      g.lineTo(condX + 4, exhaustY);
      g.strokePath();
      g.lineStyle(4, snap.thermalLock ? 15680580 : 9741240, 0.85);
      g.beginPath();
      g.moveTo(cylLeftX + cylW * 0.35, cylY + cylH);
      g.lineTo(cylLeftX + cylW * 0.35, exhaustY);
      g.lineTo(condX + 4, exhaustY);
      g.strokePath();
      const wheelR = Math.min(machH * 0.34, w * 0.095, 68);
      const wheelX = Math.min(condX - wheelR - 16, cylLeftX + cylW + wheelR * 1.45);
      const wheelY = machMidY;
      this.drawPistonAndFlywheel(
        g,
        cylLeftX,
        cylY,
        cylW,
        cylH,
        wheelX,
        wheelY,
        wheelR,
        snap,
        isGeo
      );
      const labelY = y + h - 13;
      const labelFont = w < 540 ? "10px" : "12px";
      this.sectionLabels[0].setFontSize(labelFont).setText(isGeo ? "GEOTHERMAL CORE" : "HOT BOILER").setPosition(boilerX + boilerW * 0.5, labelY);
      this.sectionLabels[1].setFontSize(labelFont).setText(isGeo ? "TURBINE PISTON" : "PISTON & FLYWHEEL").setPosition((cylLeftX + wheelX + wheelR * 0.4) * 0.5, labelY);
      this.sectionLabels[2].setFontSize(labelFont).setText("COLD CONDENSER").setPosition(condX + condW * 0.5, labelY);
      if (snap.fireIntensity > 0.35 && Math.random() < snap.fireIntensity * 0.45) {
        this.particles.push({
          x: this.fireboxCenter.x + (Math.random() - 0.5) * (boilerW * 0.5),
          y: this.fireboxCenter.y + 8,
          vx: (Math.random() - 0.5) * 18,
          vy: -28 - Math.random() * 35,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35,
          size: 2.2 + Math.random() * 2.5,
          color: Math.random() < 0.5 ? 16498468 : 16347926,
          alpha: 0.9
        });
      }
      if (snap.ventingAmount > 0.15 && Math.random() < 0.7) {
        this.particles.push({
          x: this.ventNozzle.x + (Math.random() - 0.5) * 6,
          y: this.ventNozzle.y,
          vx: (Math.random() - 0.5) * 35,
          vy: -80 - Math.random() * 60,
          life: 0,
          maxLife: 0.45,
          size: 6 + Math.random() * 7,
          color: 15857145,
          alpha: 0.65 * snap.ventingAmount
        });
      }
      this.updateCoalArcs(dt);
      this.updateParticles(dt, fg);
    }
    drawGauge(idx, cx, cy, radius, normValue, valueText, arcColor, alertFlash, g) {
      const img = this.gaugeSprites[idx];
      const scale = radius * 2 / 256;
      img.setPosition(cx, cy).setScale(scale);
      const startRad = import_phaser.default.Math.DegToRad(135);
      const sweepRad = import_phaser.default.Math.DegToRad(270);
      const valRad = startRad + sweepRad * normValue;
      const innerR = radius * 0.64;
      g.lineStyle(Math.max(3, radius * 0.11), arcColor, alertFlash ? 0.95 : 0.72);
      g.beginPath();
      g.arc(cx, cy, innerR, startRad, valRad, false);
      g.strokePath();
      const needleLen = radius * 0.58;
      const nx = cx + Math.cos(valRad) * needleLen;
      const ny = cy + Math.sin(valRad) * needleLen;
      this.fxGfx.lineStyle(Math.max(2.2, radius * 0.075), alertFlash ? 14427686 : 1976635, 1);
      this.fxGfx.lineBetween(cx, cy, nx, ny);
      this.fxGfx.fillStyle(11817737, 1);
      this.fxGfx.fillCircle(cx, cy, Math.max(3.5, radius * 0.11));
      const valFont = radius < 34 ? "10px" : "12px";
      this.gaugeValues[idx].setFontSize(valFont).setText(valueText).setPosition(cx, cy + radius * 0.34);
      this.gaugeLabels[idx].setFontSize(radius < 34 ? "10px" : "11px").setPosition(cx, cy + radius + 3);
    }
    drawBoiler(g, bx, by, bw, bh, snap, isGeo) {
      const hullColor = isGeo ? 3359061 : 4533278;
      const trimColor = isGeo ? 6583435 : 11828024;
      g.fillStyle(hullColor, 1);
      g.fillRoundedRect(bx, by, bw, bh, 12);
      g.lineStyle(3, trimColor, 1);
      g.strokeRoundedRect(bx, by, bw, bh, 12);
      const nozzleX = bx + bw * 0.84;
      const nozzleY = by - 10;
      this.ventNozzle = { x: nozzleX, y: nozzleY };
      g.fillStyle(snap.overpressure ? 15680580 : 14251782, 1);
      g.fillRect(nozzleX - 9, by - 11, 18, 12);
      g.lineStyle(2, 16708551, 0.9);
      g.strokeRect(nozzleX - 9, by - 11, 18, 12);
      const steamX = bx + 8;
      const steamY = by + 10;
      const steamW = bw - 16;
      const steamH = bh * 0.44;
      g.fillStyle(1976635, 0.95);
      g.fillRoundedRect(steamX, steamY, steamW, steamH, 6);
      const pRatio = import_phaser.default.Math.Clamp(snap.pressure / MODE_CONFIGS[snap.mode].maxSafePressure, 0, 1);
      const steamColor = snap.overpressure ? 16281969 : 16498468;
      g.fillStyle(steamColor, 0.18 + pRatio * 0.45);
      g.fillRoundedRect(steamX + 2, steamY + 2, steamW - 4, steamH - 4, 5);
      const waterH = steamH * 0.32;
      g.fillStyle(isGeo ? 959977 : 3900150, 0.65);
      g.fillRect(steamX + 2, steamY + steamH - waterH - 2, steamW - 4, waterH);
      const fireX = bx + 8;
      const fireY = steamY + steamH + 8;
      const fireW = bw - 16;
      const fireH = bh - steamH - 26;
      this.fireboxCenter = { x: fireX + fireW * 0.5, y: fireY + fireH * 0.62 };
      g.fillStyle(1314058, 1);
      g.fillRoundedRect(fireX, fireY, fireW, fireH, 6);
      g.lineStyle(2, isGeo ? 16347926 : 7877903, 0.9);
      g.strokeRoundedRect(fireX, fireY, fireW, fireH, 6);
      const heatGlow = import_phaser.default.Math.Clamp(snap.fireIntensity, 0.15, 1);
      g.fillStyle(15357964, 0.35 + heatGlow * 0.55);
      g.fillRoundedRect(fireX + 3, fireY + fireH * 0.52, fireW - 6, fireH * 0.44, 4);
      const flameCount = 5;
      for (let i = 0; i < flameCount; i++) {
        const fx = fireX + 10 + (fireW - 20) * i / (flameCount - 1);
        const sway = Math.sin(this.flamePhase + i * 1.4) * 4;
        const fh = (fireH * 0.3 + fireH * 0.5 * heatGlow) * (0.8 + 0.25 * Math.sin(this.flamePhase * 1.3 + i));
        const baseY = fireY + fireH - 5;
        g.fillStyle(16347926, 0.85);
        g.fillTriangle(fx - 9, baseY, fx + 9, baseY, fx + sway, baseY - fh);
        g.fillStyle(16638023, 0.88);
        g.fillTriangle(fx - 5, baseY, fx + 5, baseY, fx + sway * 0.6, baseY - fh * 0.62);
      }
    }
    drawPistonAndFlywheel(g, cx, cy, cw, ch, wx, wy, wr, snap, isGeo) {
      g.fillStyle(1976635, 0.95);
      g.fillRoundedRect(cx, cy, cw, ch, 8);
      g.lineStyle(3.5, isGeo ? 9741240 : 14261059, 1);
      g.strokeRoundedRect(cx, cy, cw, ch, 8);
      const pistonW = Math.max(14, cw * 0.16);
      const minPistonX = cx + 12;
      const maxPistonX = cx + cw - pistonW - 10;
      const pistonX = minPistonX + (maxPistonX - minPistonX) * snap.pistonNorm;
      const chamberW = Math.max(4, pistonX - (cx + 4));
      const isExpanding = snap.crankAngle <= Math.PI;
      const steamTint = snap.thermalLock ? 15680580 : isExpanding ? 16096779 : 6583435;
      const steamAlpha = snap.thermalLock ? 0.42 : isExpanding ? 0.58 : 0.3;
      g.fillStyle(steamTint, steamAlpha);
      g.fillRect(cx + 4, cy + 4, chamberW, ch - 8);
      g.lineStyle(7, isGeo ? 3718648 : 11828024, 1);
      g.strokeCircle(wx, wy, wr);
      g.lineStyle(2, 16708551, 0.65);
      g.strokeCircle(wx, wy, wr - 4);
      g.fillStyle(988970, 0.72);
      g.fillCircle(wx, wy, wr - 6);
      const spokeCount = isGeo ? 6 : 5;
      for (let i = 0; i < spokeCount; i++) {
        const a = snap.crankAngle + i * Math.PI * 2 / spokeCount;
        g.lineStyle(isGeo ? 3.5 : 4.5, isGeo ? 8246268 : 14261059, 0.92);
        g.lineBetween(wx, wy, wx + Math.cos(a) * (wr - 6), wy + Math.sin(a) * (wr - 6));
      }
      const crankR = wr * 0.56;
      const pinX = wx + Math.cos(snap.crankAngle + Math.PI) * crankR;
      const pinY = wy + Math.sin(snap.crankAngle + Math.PI) * crankR;
      const wristX = pistonX + pistonW * 0.5;
      const wristY = cy + ch * 0.5;
      g.lineStyle(6, 9741240, 1);
      g.lineBetween(wristX, wristY, pinX, pinY);
      g.lineStyle(2, 16317180, 0.85);
      g.lineBetween(wristX, wristY, pinX, pinY);
      g.fillStyle(isGeo ? 13358561 : 15381256, 1);
      g.fillRoundedRect(pistonX, cy + 5, pistonW, ch - 10, 3);
      g.lineStyle(2, 1976635, 0.9);
      g.strokeRoundedRect(pistonX, cy + 5, pistonW, ch - 10, 3);
      g.lineBetween(pistonX + 4, cy + 6, pistonX + 4, cy + ch - 6);
      g.fillStyle(16096779, 1);
      g.fillCircle(wx, wy, 7);
      g.fillStyle(16707722, 1);
      g.fillCircle(pinX, pinY, 5);
    }
    drawCondenser(g, cx, cy, cw, ch, snap, isGeo) {
      const cfg = MODE_CONFIGS[snap.mode];
      this.condenserCenter = { x: cx + cw * 0.5, y: cy + ch * 0.5 };
      const heatNorm = import_phaser.default.Math.Clamp(
        (snap.tCold - cfg.tColdMin) / (cfg.tColdLock - cfg.tColdMin),
        0,
        1
      );
      g.fillStyle(988970, 0.96);
      g.fillRoundedRect(cx, cy, cw, ch, 12);
      g.lineStyle(
        3,
        snap.thermalLock ? 15680580 : isGeo ? 3718648 : 6333946,
        1
      );
      g.strokeRoundedRect(cx, cy, cw, ch, 12);
      const waterColor = snap.thermalLock ? 14427686 : heatNorm > 0.72 ? 16096779 : 165063;
      const fillH = ch * 0.78;
      const fillY = cy + ch - fillH - 6;
      g.fillStyle(waterColor, 0.42 + snap.coolingFlow * 0.28);
      g.fillRoundedRect(cx + 6, fillY, cw - 12, fillH, 6);
      const coils = 4;
      const coilTop = cy + 18;
      const coilSpan = ch - 36;
      g.lineStyle(5, snap.coolingFlow > 0.15 ? 3718648 : 6583435, 0.95);
      g.beginPath();
      for (let i = 0; i <= coils; i++) {
        const py = coilTop + coilSpan * i / coils;
        const left = cx + 14;
        const right = cx + cw - 14;
        if (i === 0) {
          g.moveTo(left, py);
        } else {
          g.lineTo(i % 2 === 1 ? right : left, py);
        }
        if (i < coils) {
          const nextY = coilTop + coilSpan * (i + 1) / coils;
          g.lineTo(i % 2 === 1 ? right : left, nextY);
        }
      }
      g.strokePath();
      if (snap.coolingFlow > 0.08) {
        g.fillStyle(14742270, 0.95);
        for (let i = 0; i < 8; i++) {
          const t = (this.waterPhase * 0.16 + i / 8) % 1;
          const seg = Math.min(coils, Math.floor(t * (coils + 1)));
          const segT = t * (coils + 1) % 1;
          const py = coilTop + coilSpan * seg / coils;
          const px = seg % 2 === 0 ? cx + 14 + (cw - 28) * segT : cx + cw - 14 - (cw - 28) * segT;
          g.fillCircle(px, py, 3.6);
        }
      }
      if (snap.thermalLock) {
        const pulse = 0.55 + 0.45 * Math.sin(this.flamePhase * 1.4);
        g.lineStyle(4, 16708338, pulse);
        g.lineBetween(cx + 18, cy + 18, cx + cw - 18, cy + ch - 18);
        g.lineBetween(cx + cw - 18, cy + 18, cx + 18, cy + ch - 18);
      }
    }
    updateCoalArcs(dt) {
      for (let i = this.coalArcs.length - 1; i >= 0; i--) {
        const arc = this.coalArcs[i];
        arc.t += dt;
        const u = Math.min(1, arc.t / arc.duration);
        const px = import_phaser.default.Math.Linear(arc.startX, arc.targetX, u);
        const py = import_phaser.default.Math.Linear(arc.startY, arc.targetY, u) - Math.sin(u * Math.PI) * 70;
        arc.sprite.setPosition(px, py);
        arc.sprite.setRotation(u * Math.PI * 2.2);
        arc.sprite.setScale(0.14 * (1 - u * 0.35));
        if (u >= 1) {
          for (let k = 0; k < 8; k++) {
            this.particles.push({
              x: arc.targetX,
              y: arc.targetY,
              vx: (Math.random() - 0.5) * 90,
              vy: -30 - Math.random() * 80,
              life: 0,
              maxLife: 0.35 + Math.random() * 0.25,
              size: 3 + Math.random() * 3,
              color: k % 2 === 0 ? 16498468 : 16347926,
              alpha: 1
            });
          }
          arc.sprite.destroy();
          this.coalArcs.splice(i, 1);
        }
      }
    }
    updateParticles(dt, fg) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = p.alpha * (1 - p.life / p.maxLife);
        fg.fillStyle(p.color, a);
        fg.fillCircle(p.x, p.y, p.size * (0.7 + 0.5 * (p.life / p.maxLife)));
      }
    }
    destroy() {
      this.gfx.destroy();
      this.fxGfx.destroy();
      this.gaugeSprites.forEach((s) => s.destroy());
      this.gaugeLabels.forEach((t) => t.destroy());
      this.gaugeValues.forEach((t) => t.destroy());
      this.sectionLabels.forEach((t) => t.destroy());
      this.coalArcs.forEach((a) => a.sprite.destroy());
      this.coalArcs = [];
      this.particles = [];
    }
  };

  // src/systems/PVMonitor.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var PVMonitor = class {
    scene;
    gfx;
    rect = { x: 800, y: 76, w: 460, h: 480 };
    titleText;
    pAxisText;
    vAxisText;
    areaLabel;
    effHeaderText;
    actualEffText;
    carnotEffText;
    formulaText;
    rpmText;
    constructor(scene) {
      this.scene = scene;
      this.gfx = scene.add.graphics().setDepth(12);
      this.titleText = scene.add.text(0, 0, "LIVE P-V DIAGRAM", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#f8e7c2"
      }).setOrigin(0, 0.5).setDepth(14);
      this.rpmText = scene.add.text(0, 0, "0 RPM", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#38bdf8"
      }).setOrigin(1, 0.5).setDepth(14);
      this.pAxisText = scene.add.text(0, 0, "P (bar)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(0, 0.5).setDepth(14);
      this.vAxisText = scene.add.text(0, 0, "Volume V (L)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#94a3b8"
      }).setOrigin(1, 0.5).setDepth(14);
      this.areaLabel = scene.add.text(0, 0, "WORK: 0.0 kJ", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#fef08a",
        stroke: "#091118",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(15);
      this.effHeaderText = scene.add.text(0, 0, "EFFICIENCY vs CARNOT LIMIT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#cbd5e1"
      }).setOrigin(0, 0.5).setDepth(14);
      this.actualEffText = scene.add.text(0, 0, "ACTUAL: 0%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#4ade80"
      }).setOrigin(0, 0.5).setDepth(14);
      this.carnotEffText = scene.add.text(0, 0, "CARNOT: 0%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#fbbf24"
      }).setOrigin(1, 0.5).setDepth(14);
      this.formulaText = scene.add.text(0, 0, "Carnot Max = 1 - T_cold / T_hot", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        color: "#94a3b8"
      }).setOrigin(0.5, 0.5).setDepth(14);
    }
    setBounds(rect) {
      this.rect = rect;
    }
    draw(snap) {
      const g = this.gfx;
      g.clear();
      const { x, y, w, h } = this.rect;
      const cfg = MODE_CONFIGS[snap.mode];
      const compact = h < 270 || w < 290;
      g.fillStyle(594200, 0.9);
      g.fillRoundedRect(x, y, w, h, 14);
      g.lineStyle(2.5, snap.thermalLock ? 15680580 : 11828024, 0.95);
      g.strokeRoundedRect(x, y, w, h, 14);
      const headerY = y + (compact ? 16 : 20);
      this.titleText.setFontSize(compact ? "12px" : "14px").setPosition(x + 14, headerY);
      this.rpmText.setFontSize(compact ? "11px" : "13px").setText(snap.thermalLock ? "STALLED" : `${Math.round(snap.rpm)} RPM`).setColor(snap.thermalLock ? "#f87171" : "#38bdf8").setPosition(x + w - 14, headerY);
      const effSectionH = compact ? 72 : 94;
      const plotLeft = x + (compact ? 26 : 34);
      const plotRight = x + w - 16;
      const plotTop = headerY + (compact ? 18 : 24);
      const plotBottom = y + h - effSectionH - 18;
      const plotW = Math.max(80, plotRight - plotLeft);
      const plotH = Math.max(70, plotBottom - plotTop);
      g.fillStyle(465440, 0.95);
      g.fillRoundedRect(plotLeft, plotTop, plotW, plotH, 6);
      g.lineStyle(1, 1461859, 0.55);
      for (let i = 1; i < 5; i++) {
        const gx = plotLeft + plotW * i / 5;
        const gy = plotTop + plotH * i / 5;
        g.lineBetween(gx, plotTop, gx, plotBottom);
        g.lineBetween(plotLeft, gy, plotRight, gy);
      }
      g.lineStyle(2, 6583435, 0.9);
      g.lineBetween(plotLeft, plotTop, plotLeft, plotBottom);
      g.lineBetween(plotLeft, plotBottom, plotRight, plotBottom);
      this.pAxisText.setFontSize(compact ? "9px" : "10px").setPosition(plotLeft + 4, plotTop + 8);
      this.vAxisText.setFontSize(compact ? "9px" : "10px").setPosition(plotRight - 2, plotBottom + 9);
      const maxP = cfg.blowoffPressure + 1;
      const mapX = (v) => plotLeft + (v - 0.1) / 0.95 * plotW;
      const mapY = (p) => plotBottom - import_phaser2.default.Math.Clamp(p / maxP, 0, 1) * plotH;
      const safeY = mapY(cfg.maxSafePressure);
      g.lineStyle(1.5, 15680580, 0.55);
      for (let sx = plotLeft + 4; sx < plotRight - 6; sx += 12) {
        g.lineBetween(sx, safeY, Math.min(plotRight - 2, sx + 6), safeY);
      }
      if (snap.pvLoop.length > 2) {
        const polyPts = snap.pvLoop.map((pt) => new import_phaser2.default.Math.Vector2(mapX(pt.v), mapY(pt.p)));
        const fillCol = snap.thermalLock ? 15680580 : 1096065;
        const strokeCol = snap.thermalLock ? 16281969 : 3462041;
        g.fillStyle(fillCol, snap.thermalLock ? 0.22 : 0.34);
        g.fillPoints(polyPts, true);
        g.lineStyle(2.5, strokeCol, 0.96);
        g.strokePoints(polyPts, true);
        let cx = 0;
        let cy = 0;
        for (const p of polyPts) {
          cx += p.x;
          cy += p.y;
        }
        cx /= polyPts.length;
        cy /= polyPts.length;
        this.areaLabel.setFontSize(compact ? "11px" : "13px").setText(
          snap.thermalLock ? "LOCKED (0 kJ)" : `W = ${snap.cycleWorkKJ.toFixed(1)} kJ`
        ).setColor(snap.thermalLock ? "#fca5a5" : "#fef08a").setPosition(
          import_phaser2.default.Math.Clamp(cx, plotLeft + 52, plotRight - 52),
          import_phaser2.default.Math.Clamp(cy, plotTop + 20, plotBottom - 16)
        );
      }
      const dotX = mapX(snap.currentPV.v);
      const dotY = mapY(snap.currentPV.p);
      g.fillStyle(16707722, 0.35);
      g.fillCircle(dotX, dotY, 9);
      g.fillStyle(16777215, 1);
      g.fillCircle(dotX, dotY, 4.5);
      const effTop = plotBottom + (compact ? 22 : 26);
      const barX = x + 14;
      const barW = w - 28;
      const barH = compact ? 14 : 18;
      this.effHeaderText.setFontSize(compact ? "10px" : "12px").setPosition(barX, effTop);
      const barY = effTop + (compact ? 14 : 18);
      g.fillStyle(1976635, 1);
      g.fillRoundedRect(barX, barY, barW, barH, 5);
      const carnotW = Math.max(0, barW * snap.carnotEfficiency);
      if (carnotW > 2) {
        g.fillStyle(16096779, 0.32);
        g.fillRoundedRect(barX, barY, carnotW, barH, 5);
      }
      const actualW = Math.max(0, Math.min(carnotW - 1, barW * snap.actualEfficiency));
      if (actualW > 2) {
        g.fillStyle(snap.thermalLock ? 15680580 : 2278750, 0.95);
        g.fillRoundedRect(barX, barY, actualW, barH, 5);
      }
      const carnotX = barX + carnotW;
      g.lineStyle(3, 16498468, 1);
      g.lineBetween(carnotX, barY - 3, carnotX, barY + barH + 3);
      g.lineStyle(1.5, 4674921, 0.9);
      g.strokeRoundedRect(barX, barY, barW, barH, 5);
      const pctY = barY + barH + (compact ? 12 : 16);
      const actualPct = (snap.actualEfficiency * 100).toFixed(1);
      const carnotPct = (snap.carnotEfficiency * 100).toFixed(1);
      this.actualEffText.setFontSize(compact ? "10px" : "12px").setText(`ACTUAL: ${actualPct}%`).setPosition(barX, pctY);
      this.carnotEffText.setFontSize(compact ? "10px" : "12px").setText(`CARNOT MAX: ${carnotPct}%`).setPosition(barX + barW, pctY);
      this.formulaText.setFontSize(compact ? "9px" : "10px").setVisible(!compact || h >= 255).setPosition(x + w * 0.5, pctY + (compact ? 14 : 18));
    }
    destroy() {
      this.gfx.destroy();
      this.titleText.destroy();
      this.pAxisText.destroy();
      this.vAxisText.destroy();
      this.areaLabel.destroy();
      this.effHeaderText.destroy();
      this.actualEffText.destroy();
      this.carnotEffText.destroy();
      this.formulaText.destroy();
      this.rpmText.destroy();
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser3.default.Scene {
    sim;
    audio;
    engineRenderer;
    pvMonitor;
    screen = "title";
    paused = false;
    saveData = { ...DEFAULT_SAVE };
    unsubscribeAutoSave = null;
    // Backdrop
    bgImage;
    // Top HUD elements
    hudGfx;
    hudModeText;
    hudWorkPerFuelText;
    hudTotalWorkText;
    hudTimerText;
    hudSwitchBtn;
    hudMuteBtn;
    // Alert banner
    alertBg;
    alertText;
    // Bottom 3 control buttons (Shovel Coal, Pump Coolant, Vent Steam)
    actionButtons = [];
    // Title overlay
    titleContainer;
    titleScrim;
    titlePanelGfx;
    titleEngineer;
    titleHeading;
    titleSub;
    titleDesc;
    titleModeLocoBtn;
    titleModeGeoBtn;
    titleStartBtn;
    titleBestText;
    selectedTitleMode = "locomotive";
    // Game Over / Shift Summary overlay
    overContainer;
    overScrim;
    overPanelGfx;
    overTitle;
    overGrade;
    overStats;
    overInsight;
    overReplayBtn;
    overSwitchBtn;
    // Bound resize handler reference for clean teardown
    boundResizeHandler = null;
    keyHandlersBound = false;
    constructor() {
      super({ key: "GameScene" });
    }
    preload() {
      this.load.image("bg_locomotive", "assets/backgrounds/locomotive_room.png");
      this.load.image("bg_geothermal", "assets/backgrounds/geothermal_room.png");
      this.load.image("engineer_portrait", "assets/sprites/engineer_portrait.png");
      this.load.image("coal_chunk", "assets/sprites/coal_chunk.png");
      this.load.image("brass_gauge", "assets/sprites/brass_gauge.png");
      this.load.audio("bgm", "assets/audio/engine_bgm.mp3");
      this.load.audio("sfx_coal", "assets/audio/coal_shovel.wav");
      this.load.audio("sfx_chug", "assets/audio/piston_chug.wav");
      this.load.audio("sfx_vent", "assets/audio/steam_vent.wav");
      this.load.audio("sfx_pump", "assets/audio/water_pump.wav");
      this.load.audio("sfx_lock", "assets/audio/thermal_lock.wav");
      this.load.audio("sfx_click", "assets/audio/ui_click.wav");
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.selectedTitleMode = "locomotive";
      this.actionButtons = [];
      this.keyHandlersBound = false;
      this.sim = new ThermoSim("locomotive");
      this.audio = new AudioManager(this, this.saveData.muted);
      this.sim.onCycleStroke = () => {
        if (this.screen === "playing") {
          const norm = import_phaser3.default.Math.Clamp(this.sim.rpm / this.sim.config.maxRpm, 0, 1);
          this.audio.playPistonChug(norm, this.sim.mode === "geothermal");
        }
      };
      this.sim.onThermalLockStart = () => {
        if (this.screen === "playing") {
          this.audio.playThermalLockAlarm();
          this.cameras.main.shake(180, 4e-3);
        }
      };
      this.sim.onEmergencyBlowoff = () => {
        if (this.screen === "playing") {
          this.audio.playSteamVent();
          this.engineRenderer.spawnSteamVentBurst();
          this.cameras.main.shake(220, 6e-3);
        }
      };
      loadSaveData().then((loaded) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.refreshMuteLabel();
        this.refreshTitleBestText();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.bgImage = this.add.image(0, 0, "bg_locomotive").setDepth(0);
      this.engineRenderer = new EngineRoomRenderer(this);
      this.pvMonitor = new PVMonitor(this);
      this.createTopHud();
      this.createAlertBanner();
      this.createActionBar();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.bindInputs();
      this.layoutAll();
      this.boundResizeHandler = () => this.layoutAll();
      this.scale.on("resize", this.boundResizeHandler);
      this.input.once("pointerdown", () => this.audio.unlockAndStartBgm());
      this.input.keyboard?.once("keydown", () => this.audio.unlockAndStartBgm());
      this.registerGameHandle();
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
        this.audio.destroy();
        this.engineRenderer.destroy();
        this.pvMonitor.destroy();
      });
    }
    createTopHud() {
      this.hudGfx = this.add.graphics().setDepth(20);
      this.hudModeText = this.add.text(0, 0, "LOCOMOTIVE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#fbbf24"
      }).setOrigin(0, 0.5).setDepth(22);
      this.hudWorkPerFuelText = this.add.text(0, 0, "WORK/FUEL: 0.0 kJ", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#4ade80"
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.hudTotalWorkText = this.add.text(0, 0, "WORK: 0 kJ | FUEL: 1", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#e2e8f0"
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.hudTimerText = this.add.text(0, 0, "01:30", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#fef08a"
      }).setOrigin(0.5, 0.5).setDepth(22);
      this.hudSwitchBtn = this.add.text(0, 0, "SWITCH ENGINE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#e0f2fe",
        backgroundColor: "#1e3a5f",
        padding: { x: 10, y: 6 }
      }).setOrigin(1, 0.5).setDepth(22).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        const next = this.sim.mode === "locomotive" ? "geothermal" : "locomotive";
        this.switchEngineMode(next);
      });
      this.hudMuteBtn = this.add.text(0, 0, "SFX ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#f8fafc",
        backgroundColor: "#334155",
        padding: { x: 10, y: 6 }
      }).setOrigin(1, 0.5).setDepth(22).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.refreshMuteLabel();
        if (!muted) this.audio.playUiClick();
      });
    }
    refreshMuteLabel() {
      if (!this.hudMuteBtn) return;
      this.hudMuteBtn.setText(this.audio.isMuted() ? "MUTED" : "SFX ON");
      this.hudMuteBtn.setBackgroundColor(this.audio.isMuted() ? "#7f1d1d" : "#334155");
    }
    createAlertBanner() {
      this.alertBg = this.add.graphics().setDepth(28).setVisible(false);
      this.alertText = this.add.text(0, 0, "THERMAL LOCK \u2014 PUMP COOLING WATER!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#fef2f2"
      }).setOrigin(0.5, 0.5).setDepth(29).setVisible(false);
    }
    createActionBar() {
      const touch = isTouchPrimary();
      const specs = [
        {
          label: "SHOVEL COAL",
          sub: touch ? "Tap to heat boiler" : "[SPACE / F] Raise T_hot",
          baseColor: 10105874,
          borderColor: 16347926,
          onPress: () => this.handleShovelCoal()
        },
        {
          label: "PUMP COOLANT",
          sub: touch ? "Tap to cool condenser" : "[C / W] Lower T_cold",
          baseColor: 481669,
          borderColor: 3718648,
          onPress: () => this.handlePumpCoolant()
        },
        {
          label: "VENT STEAM",
          sub: touch ? "Tap to drop pressure" : "[V / S] Safe relief (-RPM)",
          baseColor: 4144966,
          borderColor: 14870768,
          onPress: () => this.handleVentSteam()
        }
      ];
      for (const s of specs) {
        const container = this.add.container(0, 0).setDepth(24);
        const bg = this.add.graphics();
        const label = this.add.text(0, -8, s.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "17px",
          color: "#ffffff"
        }).setOrigin(0.5, 0.5);
        const subLabel = this.add.text(0, 12, s.sub, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#e2e8f0"
        }).setOrigin(0.5, 0.5);
        container.add([bg, label, subLabel]);
        const btn = {
          container,
          bg,
          label,
          subLabel,
          width: 220,
          height: 54,
          baseColor: s.baseColor,
          borderColor: s.borderColor,
          onPress: s.onPress
        };
        this.actionButtons.push(btn);
      }
    }
    drawActionButton(btn, hovered = false, pressed = false) {
      const w = btn.width;
      const h = btn.height;
      btn.bg.clear();
      btn.bg.fillStyle(btn.baseColor, pressed ? 1 : hovered ? 0.96 : 0.88);
      btn.bg.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
      btn.bg.lineStyle(2.5, btn.borderColor, 1);
      btn.bg.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
    }
    createTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(50);
      this.titleScrim = this.add.rectangle(0, 0, 1280, 720, 395535, 0.72).setOrigin(0.5, 0.5).setInteractive();
      this.titlePanelGfx = this.add.graphics();
      this.titleEngineer = this.add.image(0, 0, "engineer_portrait").setOrigin(0.5, 0.5);
      this.titleHeading = this.add.text(0, 0, "PISTON PRESSURE PEAK", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "36px",
        color: "#fef08a",
        stroke: "#1c1208",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.titleSub = this.add.text(0, 0, "THERMODYNAMICS HEAT ENGINE SIMULATOR", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#38bdf8"
      }).setOrigin(0.5, 0.5);
      this.titleDesc = this.add.text(
        0,
        0,
        "Maximize mechanical Work per Fuel unit on the live P-V loop.\nKeep T_hot high, pump cooling water to avoid Thermal Lock, and vent excess steam!",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "14px",
          color: "#e2e8f0",
          align: "center",
          wordWrap: { width: 520 }
        }
      ).setOrigin(0.5, 0.5);
      this.titleModeLocoBtn = this.makePillButton(
        "VINTAGE LOCOMOTIVE",
        9584654,
        16096779,
        210,
        44,
        () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.selectTitleMode("locomotive");
        }
      );
      this.titleModeGeoBtn = this.makePillButton(
        "GEOTHERMAL TURBINE",
        805486,
        3718648,
        210,
        44,
        () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.selectTitleMode("geothermal");
        }
      );
      this.titleStartBtn = this.makePillButton(
        "START SHIFT",
        1409085,
        4906624,
        240,
        52,
        () => {
          this.audio.unlockAndStartBgm();
          this.audio.playUiClick();
          this.startShift(this.selectedTitleMode);
        }
      );
      this.titleBestText = this.add.text(0, 0, "BEST WORK/FUEL: --", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0.5);
      this.titleContainer.add([
        this.titleScrim,
        this.titlePanelGfx,
        this.titleEngineer,
        this.titleHeading,
        this.titleSub,
        this.titleDesc,
        this.titleModeLocoBtn,
        this.titleModeGeoBtn,
        this.titleStartBtn,
        this.titleBestText
      ]);
      this.selectTitleMode("locomotive");
    }
    selectTitleMode(mode) {
      this.selectedTitleMode = mode;
      this.sim.reset(mode);
      this.bgImage.setTexture(MODE_CONFIGS[mode].bgKey);
      this.titleModeLocoBtn.setAlpha(mode === "locomotive" ? 1 : 0.58);
      this.titleModeGeoBtn.setAlpha(mode === "geothermal" ? 1 : 0.58);
      this.refreshTitleBestText();
    }
    refreshTitleBestText() {
      if (!this.titleBestText) return;
      const bestWpf = this.selectedTitleMode === "locomotive" ? this.saveData.bestWorkPerFuelLocomotive : this.saveData.bestWorkPerFuelGeothermal;
      const bestScore = this.selectedTitleMode === "locomotive" ? this.saveData.bestScoreLocomotive : this.saveData.bestScoreGeothermal;
      this.titleBestText.setText(
        bestScore > 0 ? `RECORD: ${bestWpf.toFixed(1)} kJ/FUEL  |  SCORE ${bestScore}` : `Carnot Limit: \u03B7_max = 1 - T_cold / T_hot`
      );
    }
    createGameOverOverlay() {
      this.overContainer = this.add.container(0, 0).setDepth(55).setVisible(false);
      this.overScrim = this.add.rectangle(0, 0, 1280, 720, 329742, 0.8).setOrigin(0.5, 0.5).setInteractive();
      this.overPanelGfx = this.add.graphics();
      this.overTitle = this.add.text(0, 0, "SHIFT COMPLETE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "30px",
        color: "#fef08a"
      }).setOrigin(0.5, 0.5);
      this.overGrade = this.add.text(0, 0, "GRADE A", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "26px",
        color: "#4ade80"
      }).setOrigin(0.5, 0.5);
      this.overStats = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#f1f5f9",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5, 0.5);
      this.overInsight = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#7dd3fc",
        align: "center",
        wordWrap: { width: 460 }
      }).setOrigin(0.5, 0.5);
      this.overReplayBtn = this.makePillButton(
        "RUN AGAIN",
        1409085,
        4906624,
        190,
        46,
        () => {
          this.audio.playUiClick();
          this.startShift(this.sim.mode);
        }
      );
      this.overSwitchBtn = this.makePillButton(
        "SWITCH ENGINE",
        223649,
        3718648,
        200,
        46,
        () => {
          this.audio.playUiClick();
          const other = this.sim.mode === "locomotive" ? "geothermal" : "locomotive";
          this.startShift(other);
        }
      );
      this.overContainer.add([
        this.overScrim,
        this.overPanelGfx,
        this.overTitle,
        this.overGrade,
        this.overStats,
        this.overInsight,
        this.overReplayBtn,
        this.overSwitchBtn
      ]);
    }
    makePillButton(text, fillColor, strokeColor, w, h, onClick) {
      const c = this.add.container(0, 0);
      const g = this.add.graphics();
      const redraw = (hover) => {
        g.clear();
        g.fillStyle(fillColor, hover ? 1 : 0.9);
        g.fillRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
        g.lineStyle(2.5, strokeColor, 1);
        g.strokeRoundedRect(-w * 0.5, -h * 0.5, w, h, 10);
      };
      redraw(false);
      const lbl = this.add.text(0, 0, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      const hit = this.add.rectangle(0, 0, w, h, 16777215, 1e-3).setInteractive({ useHandCursor: true }).on("pointerover", () => redraw(true)).on("pointerout", () => redraw(false)).on("pointerdown", onClick);
      c.add([g, lbl, hit]);
      return c;
    }
    bindInputs() {
      if (this.keyHandlersBound) return;
      this.keyHandlersBound = true;
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-SPACE", (ev) => {
        ev.preventDefault();
        if (this.screen === "title") {
          this.audio.unlockAndStartBgm();
          this.startShift(this.selectedTitleMode);
        } else if (this.screen === "playing") {
          this.handleShovelCoal();
        } else if (this.screen === "gameover") {
          this.startShift(this.sim.mode);
        }
      });
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title") {
          this.audio.unlockAndStartBgm();
          this.startShift(this.selectedTitleMode);
        } else if (this.screen === "gameover") {
          this.startShift(this.sim.mode);
        }
      });
      kb.on("keydown-F", () => {
        if (this.screen === "playing") this.handleShovelCoal();
      });
      kb.on("keydown-C", () => {
        if (this.screen === "playing") this.handlePumpCoolant();
      });
      kb.on("keydown-W", () => {
        if (this.screen === "playing") this.handlePumpCoolant();
      });
      kb.on("keydown-V", () => {
        if (this.screen === "playing") this.handleVentSteam();
      });
      kb.on("keydown-S", () => {
        if (this.screen === "playing") this.handleVentSteam();
      });
      kb.on("keydown-M", () => {
        if (this.screen === "playing") {
          const next = this.sim.mode === "locomotive" ? "geothermal" : "locomotive";
          this.switchEngineMode(next);
        }
      });
      kb.on("keydown-ONE", () => {
        if (this.screen === "title") this.selectTitleMode("locomotive");
        else if (this.screen === "playing") this.switchEngineMode("locomotive");
      });
      kb.on("keydown-TWO", () => {
        if (this.screen === "title") this.selectTitleMode("geothermal");
        else if (this.screen === "playing") this.switchEngineMode("geothermal");
      });
      kb.on("keydown-R", () => {
        if (this.screen === "playing" || this.screen === "gameover") {
          this.startShift(this.sim.mode);
        }
      });
    }
    startShift(mode) {
      this.screen = "playing";
      this.paused = false;
      this.sim.reset(mode);
      this.bgImage.setTexture(MODE_CONFIGS[mode].bgKey);
      this.titleContainer.setVisible(false);
      this.overContainer.setVisible(false);
      this.updateActionLabelsForMode();
      this.syncWindowState();
    }
    switchEngineMode(mode) {
      if (this.sim.mode === mode && this.screen === "playing") return;
      this.startShift(mode);
    }
    updateActionLabelsForMode() {
      if (this.actionButtons.length < 3) return;
      const cfg = MODE_CONFIGS[this.sim.mode];
      this.actionButtons[0].label.setText(cfg.fuelActionLabel);
      this.hudModeText.setText(cfg.shortName).setColor(cfg.accentHex);
    }
    handleShovelCoal() {
      if (this.screen !== "playing" || this.paused) return;
      this.audio.unlockAndStartBgm();
      this.sim.shovelCoal();
      this.audio.playCoalShovel();
      const btn = this.actionButtons[0];
      this.engineRenderer.spawnCoalThrow(btn?.container.x, btn?.container.y - 16);
      if (navigator.vibrate) navigator.vibrate(12);
      this.pulseButton(0);
      this.syncWindowState();
    }
    handlePumpCoolant() {
      if (this.screen !== "playing" || this.paused) return;
      this.audio.unlockAndStartBgm();
      this.sim.pumpCoolant();
      this.audio.playWaterPump();
      this.engineRenderer.spawnCoolantSplash();
      if (navigator.vibrate) navigator.vibrate(10);
      this.pulseButton(1);
      this.syncWindowState();
    }
    handleVentSteam() {
      if (this.screen !== "playing" || this.paused) return;
      this.audio.unlockAndStartBgm();
      if (this.sim.ventSteam()) {
        this.audio.playSteamVent();
        this.engineRenderer.spawnSteamVentBurst();
        if (navigator.vibrate) navigator.vibrate(15);
        this.pulseButton(2);
        this.syncWindowState();
      }
    }
    pulseButton(idx) {
      const btn = this.actionButtons[idx];
      if (!btn) return;
      this.tweens.killTweensOf(btn.container);
      btn.container.setScale(0.95);
      this.tweens.add({
        targets: btn.container,
        scaleX: 1,
        scaleY: 1,
        duration: 120,
        ease: "Back.easeOut"
      });
    }
    finishShift() {
      this.screen = "gameover";
      const snap = this.sim.getSnapshot();
      if (snap.mode === "locomotive") {
        this.saveData.bestScoreLocomotive = Math.max(
          this.saveData.bestScoreLocomotive,
          snap.score
        );
        this.saveData.bestWorkPerFuelLocomotive = Math.max(
          this.saveData.bestWorkPerFuelLocomotive,
          snap.workPerFuel
        );
      } else {
        this.saveData.bestScoreGeothermal = Math.max(
          this.saveData.bestScoreGeothermal,
          snap.score
        );
        this.saveData.bestWorkPerFuelGeothermal = Math.max(
          this.saveData.bestWorkPerFuelGeothermal,
          snap.workPerFuel
        );
      }
      persistSaveData(this.saveData);
      const wpf = snap.workPerFuel;
      let grade = "C \u2014 APPRENTICE STOKER";
      let gradeColor = "#f59e0b";
      if (wpf >= 48 && snap.totalWorkKJ >= 420) {
        grade = "S \u2014 MASTER THERMODYNAMICIST";
        gradeColor = "#4ade80";
      } else if (wpf >= 34 && snap.totalWorkKJ >= 280) {
        grade = "A \u2014 CHIEF ENGINEER";
        gradeColor = "#38bdf8";
      } else if (wpf >= 22 && snap.totalWorkKJ >= 160) {
        grade = "B \u2014 SKILLED OPERATOR";
        gradeColor = "#fde047";
      }
      this.overTitle.setText(`${MODE_CONFIGS[snap.mode].shortName} SHIFT COMPLETE`);
      this.overGrade.setText(grade).setColor(gradeColor);
      this.overStats.setText(
        `WORK PER FUEL: ${wpf.toFixed(1)} kJ / unit
TOTAL WORK: ${Math.round(snap.totalWorkKJ)} kJ   |   FUEL USED: ${snap.fuelUnits}
CYCLES: ${snap.cycleCount}   |   LOCKS: ${snap.lockCount}   |   SCORE: ${snap.score}`
      );
      const insight = snap.lockCount > 0 ? "Tip: Waste heat warms the cold condenser. Pump cooling water early to keep T_cold low and prevent Thermal Lock!" : snap.ventCount > 4 ? "Tip: Frequent steam venting drops momentum. Pace coal shoveling to stay right inside the optimal pressure zone!" : "Great control! Keeping a wide \u0394T = T_hot - T_cold maximizes the Carnot ceiling and enclosed P-V work area.";
      this.overInsight.setText(insight);
      this.overContainer.setVisible(true);
      this.syncWindowState();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (!this.paused) {
        if (this.screen === "playing") {
          const finished = this.sim.step(dt, true);
          if (finished) {
            this.finishShift();
          }
        } else if (this.screen === "title") {
          this.sim.step(dt, false);
          if (this.sim.tHot < this.sim.config.tHotStart) {
            this.sim.tHot = this.sim.config.tHotStart;
          }
          if (this.sim.tCold > this.sim.config.tColdStart + 18) {
            this.sim.tCold = this.sim.config.tColdStart;
          }
        }
      }
      const snap = this.sim.getSnapshot();
      this.engineRenderer.updateAndDraw(snap, dt);
      this.pvMonitor.draw(snap);
      this.updateTopHud(snap);
      this.updateAlertBanner(snap);
      this.syncWindowState();
    }
    updateTopHud(snap) {
      const mins = Math.floor(snap.timeRemaining / 60);
      const secs = Math.floor(snap.timeRemaining % 60);
      const mmss = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
      this.hudWorkPerFuelText.setText(`WORK/FUEL: ${snap.workPerFuel.toFixed(1)} kJ`);
      this.hudTotalWorkText.setText(
        `WORK: ${Math.round(snap.totalWorkKJ)} kJ | ${MODE_CONFIGS[snap.mode].fuelLabel.toUpperCase()}: ${snap.fuelUnits}`
      );
      this.hudTimerText.setText(mmss).setColor(snap.timeRemaining <= 15 ? "#f87171" : "#fef08a");
    }
    updateAlertBanner(snap) {
      const showLock = this.screen === "playing" && snap.thermalLock;
      const showOver = this.screen === "playing" && !snap.thermalLock && snap.overpressure;
      const visible = showLock || showOver;
      this.alertBg.setVisible(visible);
      this.alertText.setVisible(visible);
      if (!visible) return;
      const w = this.scale.width;
      const barW = Math.min(w - 40, 440);
      const barH = 34;
      const cx = w * 0.5;
      const cy = 66;
      const pulse = 0.72 + 0.28 * Math.sin(this.time.now * 0.012);
      this.alertBg.clear();
      this.alertBg.fillStyle(showLock ? 10033947 : 10105874, pulse);
      this.alertBg.fillRoundedRect(cx - barW * 0.5, cy - barH * 0.5, barW, barH, 8);
      this.alertBg.lineStyle(2, showLock ? 16557477 : 16628340, 1);
      this.alertBg.strokeRoundedRect(cx - barW * 0.5, cy - barH * 0.5, barW, barH, 8);
      this.alertText.setText(
        showLock ? "THERMAL LOCK! PUMP COOLING WATER!" : "HIGH PRESSURE! VENT STEAM OR EASE FUEL!"
      ).setPosition(cx, cy);
    }
    layoutAll() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 860;
      const scaleX = w / 2048;
      const scaleY = h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const hudH = compact ? 42 : 48;
      this.hudGfx.clear();
      this.hudGfx.fillStyle(593172, 0.88);
      this.hudGfx.fillRect(0, 0, w, hudH);
      this.hudGfx.lineStyle(2, 11828024, 0.85);
      this.hudGfx.lineBetween(0, hudH, w, hudH);
      const hudY = hudH * 0.5;
      const leftPad = compact ? 52 : 18;
      this.hudModeText.setFontSize(compact ? "13px" : "16px").setPosition(leftPad, hudY);
      this.hudWorkPerFuelText.setFontSize(compact ? "12px" : "14px").setPosition(w * (compact ? 0.36 : 0.34), hudY);
      this.hudTotalWorkText.setVisible(w >= 760).setFontSize(compact ? "11px" : "13px").setPosition(w * 0.56, hudY);
      this.hudTimerText.setFontSize(compact ? "14px" : "16px").setPosition(w * (w >= 760 ? 0.72 : 0.62), hudY);
      this.hudMuteBtn.setFontSize(compact ? "11px" : "13px").setPosition(w - 14, hudY);
      const muteW = this.hudMuteBtn.width;
      this.hudSwitchBtn.setFontSize(compact ? "11px" : "13px").setText(compact ? "SWITCH" : "SWITCH ENGINE").setPosition(w - 14 - muteW - 8, hudY);
      const btnH = compact ? 48 : 58;
      const bottomPad = compact ? 10 : 14;
      const gap = compact ? 10 : 16;
      const sidePad = compact ? 14 : 20;
      const totalBtnW = Math.min(w - sidePad * 2, 920);
      const btnW = (totalBtnW - gap * 2) / 3;
      const btnY = h - bottomPad - btnH * 0.5;
      const startX = (w - totalBtnW) * 0.5 + btnW * 0.5;
      for (let i = 0; i < this.actionButtons.length; i++) {
        const btn = this.actionButtons[i];
        btn.width = btnW;
        btn.height = btnH;
        btn.container.setPosition(startX + i * (btnW + gap), btnY);
        btn.label.setFontSize(compact ? "13px" : "16px").setPosition(0, compact ? -6 : -8);
        btn.subLabel.setFontSize(compact ? "9px" : "11px").setPosition(0, compact ? 10 : 12);
        this.drawActionButton(btn, false, false);
        btn.container.removeInteractive();
        btn.container.setInteractive(
          new import_phaser3.default.Geom.Rectangle(-btnW * 0.5, -btnH * 0.5, btnW, btnH),
          import_phaser3.default.Geom.Rectangle.Contains
        );
        btn.container.removeAllListeners();
        btn.container.on("pointerover", () => this.drawActionButton(btn, true, false)).on("pointerout", () => this.drawActionButton(btn, false, false)).on("pointerdown", () => {
          this.drawActionButton(btn, true, true);
          btn.onPress();
        }).on("pointerup", () => this.drawActionButton(btn, true, false));
      }
      const contentTop = hudH + (compact ? 10 : 16);
      const contentBottom = h - bottomPad - btnH - (compact ? 10 : 16);
      const contentH = Math.max(180, contentBottom - contentTop);
      const contentW = w - sidePad * 2;
      const splitGap = compact ? 10 : 16;
      const engineW = Math.floor((contentW - splitGap) * 0.62);
      const pvW = contentW - splitGap - engineW;
      this.engineRenderer.setBounds({
        x: sidePad,
        y: contentTop,
        w: engineW,
        h: contentH
      });
      this.pvMonitor.setBounds({
        x: sidePad + engineW + splitGap,
        y: contentTop,
        w: pvW,
        h: contentH
      });
      this.titleContainer.setPosition(w * 0.5, h * 0.5);
      this.titleScrim.setSize(w, h);
      const panelW = Math.min(w - 32, 620);
      const panelH = Math.min(h - 24, compact ? 340 : 450);
      this.titlePanelGfx.clear();
      this.titlePanelGfx.fillStyle(791069, 0.94);
      this.titlePanelGfx.fillRoundedRect(-panelW * 0.5, -panelH * 0.5, panelW, panelH, 16);
      this.titlePanelGfx.lineStyle(3, 14261059, 1);
      this.titlePanelGfx.strokeRoundedRect(-panelW * 0.5, -panelH * 0.5, panelW, panelH, 16);
      const engScale = compact ? 0.34 : 0.48;
      this.titleEngineer.setScale(engScale).setPosition(0, -panelH * 0.5 + (compact ? 52 : 76));
      this.titleHeading.setFontSize(compact ? "24px" : "34px").setPosition(0, -panelH * 0.5 + (compact ? 108 : 154));
      this.titleSub.setFontSize(compact ? "10px" : "12px").setPosition(0, -panelH * 0.5 + (compact ? 132 : 184));
      this.titleDesc.setFontSize(compact ? "11px" : "14px").setWordWrapWidth(panelW - 44).setPosition(0, -panelH * 0.5 + (compact ? 168 : 230));
      const modeBtnY = panelH * 0.5 - (compact ? 114 : 148);
      const modeOffset = Math.min(115, panelW * 0.22);
      const modeBtnScale = compact ? 0.85 : 1;
      this.titleModeLocoBtn.setScale(modeBtnScale).setPosition(-modeOffset, modeBtnY);
      this.titleModeGeoBtn.setScale(modeBtnScale).setPosition(modeOffset, modeBtnY);
      this.titleStartBtn.setScale(compact ? 0.9 : 1).setPosition(0, panelH * 0.5 - (compact ? 56 : 74));
      this.titleBestText.setFontSize(compact ? "10px" : "12px").setPosition(0, panelH * 0.5 - (compact ? 18 : 22));
      this.overContainer.setPosition(w * 0.5, h * 0.5);
      this.overScrim.setSize(w, h);
      const overW = Math.min(w - 32, 540);
      const overH = Math.min(h - 24, compact ? 310 : 370);
      this.overPanelGfx.clear();
      this.overPanelGfx.fillStyle(791069, 0.96);
      this.overPanelGfx.fillRoundedRect(-overW * 0.5, -overH * 0.5, overW, overH, 16);
      this.overPanelGfx.lineStyle(3, 3718648, 1);
      this.overPanelGfx.strokeRoundedRect(-overW * 0.5, -overH * 0.5, overW, overH, 16);
      this.overTitle.setFontSize(compact ? "22px" : "28px").setPosition(0, -overH * 0.5 + 38);
      this.overGrade.setFontSize(compact ? "18px" : "22px").setPosition(0, -overH * 0.5 + 76);
      this.overStats.setFontSize(compact ? "12px" : "14px").setPosition(0, -overH * 0.5 + (compact ? 136 : 156));
      this.overInsight.setFontSize(compact ? "11px" : "13px").setWordWrapWidth(overW - 44).setPosition(0, overH * 0.5 - (compact ? 96 : 112));
      const overBtnY = overH * 0.5 - 42;
      const overOff = Math.min(106, overW * 0.22);
      this.overReplayBtn.setScale(compact ? 0.85 : 1).setPosition(-overOff, overBtnY);
      this.overSwitchBtn.setScale(compact ? 0.85 : 1).setPosition(overOff, overBtnY);
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        state: {
          screen: this.screen,
          mode: this.sim.mode,
          score: 0,
          lives: 1,
          tHot: this.sim.tHot,
          tCold: this.sim.tCold,
          pressure: this.sim.pressure,
          rpm: this.sim.rpm,
          carnotEfficiency: this.sim.carnotEfficiency,
          actualEfficiency: this.sim.actualEfficiency,
          workPerFuel: this.sim.getWorkPerFuel(),
          totalWorkKJ: this.sim.totalWorkKJ,
          fuelUnits: this.sim.fuelUnits,
          thermalLock: this.sim.thermalLock,
          timeRemaining: this.sim.timeRemaining,
          player: { x: 0, y: 0 }
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            if (self.screen === "playing" && !self.paused) {
              const done = self.sim.step(dt, true);
              if (done) {
                self.finishShift();
                break;
              }
            }
          }
          const snap = self.sim.getSnapshot();
          self.engineRenderer.updateAndDraw(snap, 0.016);
          self.pvMonitor.draw(snap);
          self.updateTopHud(snap);
          self.updateAlertBanner(snap);
          self.syncWindowState();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        shovelCoal() {
          self.handleShovelCoal();
        },
        pumpCoolant() {
          self.handlePumpCoolant();
        },
        ventSteam() {
          self.handleVentSteam();
        },
        switchMode(mode) {
          self.switchEngineMode(mode);
        },
        startGame(mode) {
          self.startShift(mode ?? self.selectedTitleMode);
        }
      };
    }
    syncWindowState() {
      if (!window.game) return;
      const s = window.game.state;
      s.screen = this.screen;
      s.mode = this.sim.mode;
      s.score = this.sim.score;
      s.tHot = Math.round(this.sim.tHot * 10) / 10;
      s.tCold = Math.round(this.sim.tCold * 10) / 10;
      s.pressure = Math.round(this.sim.pressure * 100) / 100;
      s.rpm = Math.round(this.sim.rpm * 10) / 10;
      s.carnotEfficiency = Math.round(this.sim.carnotEfficiency * 1e3) / 1e3;
      s.actualEfficiency = Math.round(this.sim.actualEfficiency * 1e3) / 1e3;
      s.workPerFuel = Math.round(this.sim.getWorkPerFuel() * 100) / 100;
      s.totalWorkKJ = Math.round(this.sim.totalWorkKJ * 10) / 10;
      s.fuelUnits = this.sim.fuelUnits;
      s.thermalLock = this.sim.thermalLock;
      s.timeRemaining = Math.round(this.sim.timeRemaining * 10) / 10;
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
    const config = {
      type: import_phaser4.default.AUTO,
      parent: "game-container",
      backgroundColor: "#0c0e12",
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [GameScene]
    };
    const game = new import_phaser4.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener(
        "webglcontextlost",
        (e) => {
          e.preventDefault();
        },
        false
      );
    }
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWF0aktTcy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3lzdGVtcy9BdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3N5c3RlbXMvVGhlcm1vU2ltLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL0VuZ2luZVJvb21SZW5kZXJlci50cyIsICIuLi9zcmMvc3lzdGVtcy9QVk1vbml0b3IudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwYzBlMTInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbR2FtZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAgICd3ZWJnbGNvbnRleHRsb3N0JyxcbiAgICAgIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0sXG4gICAgICBmYWxzZVxuICAgICk7XG4gIH1cbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEVuZ2luZU1vZGUsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBpc1RvdWNoUHJpbWFyeSxcbiAgbG9hZFNhdmVEYXRhLFxuICBwZXJzaXN0U2F2ZURhdGEsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG59IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL3N5c3RlbXMvQXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IE1PREVfQ09ORklHUywgVGhlcm1vU2ltIH0gZnJvbSAnLi4vc3lzdGVtcy9UaGVybW9TaW0nO1xuaW1wb3J0IHsgRW5naW5lUm9vbVJlbmRlcmVyIH0gZnJvbSAnLi4vc3lzdGVtcy9FbmdpbmVSb29tUmVuZGVyZXInO1xuaW1wb3J0IHsgUFZNb25pdG9yIH0gZnJvbSAnLi4vc3lzdGVtcy9QVk1vbml0b3InO1xuXG5pbnRlcmZhY2UgQWN0aW9uQnV0dG9uIHtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN1YkxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGJhc2VDb2xvcjogbnVtYmVyO1xuICBib3JkZXJDb2xvcjogbnVtYmVyO1xuICBvblByZXNzOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaW0hOiBUaGVybW9TaW07XG4gIHByaXZhdGUgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgZW5naW5lUmVuZGVyZXIhOiBFbmdpbmVSb29tUmVuZGVyZXI7XG4gIHByaXZhdGUgcHZNb25pdG9yITogUFZNb25pdG9yO1xuXG4gIHByaXZhdGUgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBCYWNrZHJvcFxuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gVG9wIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRNb2RlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFdvcmtQZXJGdWVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFRvdGFsV29ya1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUaW1lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTd2l0Y2hCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRNdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQWxlcnQgYmFubmVyXG4gIHByaXZhdGUgYWxlcnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhbGVydFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gMyBjb250cm9sIGJ1dHRvbnMgKFNob3ZlbCBDb2FsLCBQdW1wIENvb2xhbnQsIFZlbnQgU3RlYW0pXG4gIHByaXZhdGUgYWN0aW9uQnV0dG9uczogQWN0aW9uQnV0dG9uW10gPSBbXTtcblxuICAvLyBUaXRsZSBvdmVybGF5XG4gIHByaXZhdGUgdGl0bGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlU2NyaW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlUGFuZWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVFbmdpbmVlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aXRsZUhlYWRpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlRGVzYyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlTW9kZUxvY29CdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlTW9kZUdlb0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVTdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCZXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlbGVjdGVkVGl0bGVNb2RlOiBFbmdpbmVNb2RlID0gJ2xvY29tb3RpdmUnO1xuXG4gIC8vIEdhbWUgT3ZlciAvIFNoaWZ0IFN1bW1hcnkgb3ZlcmxheVxuICBwcml2YXRlIG92ZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG92ZXJTY3JpbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgb3ZlclBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJHcmFkZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJTdGF0cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJJbnNpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlclJlcGxheUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlclN3aXRjaEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgcmVmZXJlbmNlIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIGJvdW5kUmVzaXplSGFuZGxlcjogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUga2V5SGFuZGxlcnNCb3VuZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfbG9jb21vdGl2ZScsICdhc3NldHMvYmFja2dyb3VuZHMvbG9jb21vdGl2ZV9yb29tLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfZ2VvdGhlcm1hbCcsICdhc3NldHMvYmFja2dyb3VuZHMvZ2VvdGhlcm1hbF9yb29tLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5naW5lZXJfcG9ydHJhaXQnLCAnYXNzZXRzL3Nwcml0ZXMvZW5naW5lZXJfcG9ydHJhaXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2FsX2NodW5rJywgJ2Fzc2V0cy9zcHJpdGVzL2NvYWxfY2h1bmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19nYXVnZScsICdhc3NldHMvc3ByaXRlcy9icmFzc19nYXVnZS5wbmcnKTtcblxuICAgIHRoaXMubG9hZC5hdWRpbygnYmdtJywgJ2Fzc2V0cy9hdWRpby9lbmdpbmVfYmdtLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvYWwnLCAnYXNzZXRzL2F1ZGlvL2NvYWxfc2hvdmVsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NodWcnLCAnYXNzZXRzL2F1ZGlvL3Bpc3Rvbl9jaHVnLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3ZlbnQnLCAnYXNzZXRzL2F1ZGlvL3N0ZWFtX3ZlbnQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcHVtcCcsICdhc3NldHMvYXVkaW8vd2F0ZXJfcHVtcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9sb2NrJywgJ2Fzc2V0cy9hdWRpby90aGVybWFsX2xvY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkVGl0bGVNb2RlID0gJ2xvY29tb3RpdmUnO1xuICAgIHRoaXMuYWN0aW9uQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMua2V5SGFuZGxlcnNCb3VuZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgVGhlcm1vU2ltKCdsb2NvbW90aXZlJyk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcywgdGhpcy5zYXZlRGF0YS5tdXRlZCk7XG5cbiAgICAvLyBXaXJlIHNpbXVsYXRpb24gYXVkaW8vVkZYIGNhbGxiYWNrc1xuICAgIHRoaXMuc2ltLm9uQ3ljbGVTdHJva2UgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBub3JtID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zaW0ucnBtIC8gdGhpcy5zaW0uY29uZmlnLm1heFJwbSwgMCwgMSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBpc3RvbkNodWcobm9ybSwgdGhpcy5zaW0ubW9kZSA9PT0gJ2dlb3RoZXJtYWwnKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuc2ltLm9uVGhlcm1hbExvY2tTdGFydCA9ICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVRoZXJtYWxMb2NrQWxhcm0oKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLnNpbS5vbkVtZXJnZW5jeUJsb3dvZmYgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTdGVhbVZlbnQoKTtcbiAgICAgICAgdGhpcy5lbmdpbmVSZW5kZXJlci5zcGF3blN0ZWFtVmVudEJ1cnN0KCk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDYpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHJlY29yZHMgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBmaXJzdCBmcmFtZVxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lIHx8ICF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlTGFiZWwoKTtcbiAgICAgIHRoaXMucmVmcmVzaFRpdGxlQmVzdFRleHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBCYWNrZHJvcCBpbWFnZVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19sb2NvbW90aXZlJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBNYWluIGN1dGF3YXkgbWFjaGluZXJ5ICYgUC1WIGRpYWdyYW0gcmVuZGVyZXJzXG4gICAgdGhpcy5lbmdpbmVSZW5kZXJlciA9IG5ldyBFbmdpbmVSb29tUmVuZGVyZXIodGhpcyk7XG4gICAgdGhpcy5wdk1vbml0b3IgPSBuZXcgUFZNb25pdG9yKHRoaXMpO1xuXG4gICAgLy8gQnVpbGQgSFVELCBhY3Rpb24gYmFyLCB0aXRsZSBvdmVybGF5LCBhbmQgc2hpZnQtc3VtbWFyeSBvdmVybGF5XG4gICAgdGhpcy5jcmVhdGVUb3BIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZUFsZXJ0QmFubmVyKCk7XG4gICAgdGhpcy5jcmVhdGVBY3Rpb25CYXIoKTtcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuY3JlYXRlR2FtZU92ZXJPdmVybGF5KCk7XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICAvLyBGaXJzdCBsYXlvdXQgcGFzcyArIHJlc2l6ZSBzdWJzY3JpcHRpb25cbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBVbmxvY2sgYXVkaW8gb24gZmlyc3QgcG9pbnRlciBvciBrZXkgcHJlc3NcbiAgICB0aGlzLmlucHV0Lm9uY2UoJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbmNlKCdrZXlkb3duJywgKCkgPT4gdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpKTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG5cbiAgICAvLyBDbGVhbnVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5ib3VuZFJlc2l6ZUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgICAgdGhpcy5lbmdpbmVSZW5kZXJlci5kZXN0cm95KCk7XG4gICAgICB0aGlzLnB2TW9uaXRvci5kZXN0cm95KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRvcEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuXG4gICAgdGhpcy5odWRNb2RlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTE9DT01PVElWRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmh1ZFdvcmtQZXJGdWVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnV09SSy9GVUVMOiAwLjAga0onLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzRhZGU4MCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLmh1ZFRvdGFsV29ya1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1dPUks6IDAga0ogfCBGVUVMOiAxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5odWRUaW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAxOjMwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgdGhpcy5odWRTd2l0Y2hCdG4gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NXSVRDSCBFTkdJTkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxZTNhNWYnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiA2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgY29uc3QgbmV4dDogRW5naW5lTW9kZSA9XG4gICAgICAgICAgdGhpcy5zaW0ubW9kZSA9PT0gJ2xvY29tb3RpdmUnID8gJ2dlb3RoZXJtYWwnIDogJ2xvY29tb3RpdmUnO1xuICAgICAgICB0aGlzLnN3aXRjaEVuZ2luZU1vZGUobmV4dCk7XG4gICAgICB9KTtcblxuICAgIHRoaXMuaHVkTXV0ZUJ0biA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMzM0MTU1JyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoTXV0ZUxhYmVsKCk7XG4gICAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5odWRNdXRlQnRuKSByZXR1cm47XG4gICAgdGhpcy5odWRNdXRlQnRuLnNldFRleHQodGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICAgIHRoaXMuaHVkTXV0ZUJ0bi5zZXRCYWNrZ3JvdW5kQ29sb3IodGhpcy5hdWRpby5pc011dGVkKCkgPyAnIzdmMWQxZCcgOiAnIzMzNDE1NScpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbGVydEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmFsZXJ0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFsZXJ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVEhFUk1BTCBMT0NLIFx1MjAxNCBQVU1QIENPT0xJTkcgV0FURVIhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYyZjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjkpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFjdGlvbkJhcigpOiB2b2lkIHtcbiAgICBjb25zdCB0b3VjaCA9IGlzVG91Y2hQcmltYXJ5KCk7XG4gICAgY29uc3Qgc3BlY3MgPSBbXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnU0hPVkVMIENPQUwnLFxuICAgICAgICBzdWI6IHRvdWNoID8gJ1RhcCB0byBoZWF0IGJvaWxlcicgOiAnW1NQQUNFIC8gRl0gUmFpc2UgVF9ob3QnLFxuICAgICAgICBiYXNlQ29sb3I6IDB4OWEzNDEyLFxuICAgICAgICBib3JkZXJDb2xvcjogMHhmOTczMTYsXG4gICAgICAgIG9uUHJlc3M6ICgpID0+IHRoaXMuaGFuZGxlU2hvdmVsQ29hbCgpLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGFiZWw6ICdQVU1QIENPT0xBTlQnLFxuICAgICAgICBzdWI6IHRvdWNoID8gJ1RhcCB0byBjb29sIGNvbmRlbnNlcicgOiAnW0MgLyBXXSBMb3dlciBUX2NvbGQnLFxuICAgICAgICBiYXNlQ29sb3I6IDB4MDc1OTg1LFxuICAgICAgICBib3JkZXJDb2xvcjogMHgzOGJkZjgsXG4gICAgICAgIG9uUHJlc3M6ICgpID0+IHRoaXMuaGFuZGxlUHVtcENvb2xhbnQoKSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxhYmVsOiAnVkVOVCBTVEVBTScsXG4gICAgICAgIHN1YjogdG91Y2ggPyAnVGFwIHRvIGRyb3AgcHJlc3N1cmUnIDogJ1tWIC8gU10gU2FmZSByZWxpZWYgKC1SUE0pJyxcbiAgICAgICAgYmFzZUNvbG9yOiAweDNmM2Y0NixcbiAgICAgICAgYm9yZGVyQ29sb3I6IDB4ZTJlOGYwLFxuICAgICAgICBvblByZXNzOiAoKSA9PiB0aGlzLmhhbmRsZVZlbnRTdGVhbSgpLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHNwZWNzKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjQpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtOCwgcy5sYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIGNvbnN0IHN1YkxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTIsIHMuc3ViLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWwsIHN1YkxhYmVsXSk7XG5cbiAgICAgIGNvbnN0IGJ0bjogQWN0aW9uQnV0dG9uID0ge1xuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgc3ViTGFiZWwsXG4gICAgICAgIHdpZHRoOiAyMjAsXG4gICAgICAgIGhlaWdodDogNTQsXG4gICAgICAgIGJhc2VDb2xvcjogcy5iYXNlQ29sb3IsXG4gICAgICAgIGJvcmRlckNvbG9yOiBzLmJvcmRlckNvbG9yLFxuICAgICAgICBvblByZXNzOiBzLm9uUHJlc3MsXG4gICAgICB9O1xuICAgICAgdGhpcy5hY3Rpb25CdXR0b25zLnB1c2goYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdBY3Rpb25CdXR0b24oYnRuOiBBY3Rpb25CdXR0b24sIGhvdmVyZWQgPSBmYWxzZSwgcHJlc3NlZCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IGJ0bi53aWR0aDtcbiAgICBjb25zdCBoID0gYnRuLmhlaWdodDtcbiAgICBidG4uYmcuY2xlYXIoKTtcbiAgICBidG4uYmcuZmlsbFN0eWxlKGJ0bi5iYXNlQ29sb3IsIHByZXNzZWQgPyAxIDogaG92ZXJlZCA/IDAuOTYgOiAwLjg4KTtcbiAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KC13ICogMC41LCAtaCAqIDAuNSwgdywgaCwgMTApO1xuICAgIGJ0bi5iZy5saW5lU3R5bGUoMi41LCBidG4uYm9yZGVyQ29sb3IsIDEpO1xuICAgIGJ0bi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAqIDAuNSwgLWggKiAwLjUsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy50aXRsZVNjcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDA2MDkwZiwgMC43MilcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy50aXRsZUVuZ2luZWVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VuZ2luZWVyX3BvcnRyYWl0Jykuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVIZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQSVNUT04gUFJFU1NVUkUgUEVBSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFjMTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RIRVJNT0RZTkFNSUNTIEhFQVQgRU5HSU5FIFNJTVVMQVRPUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVEZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAwLFxuICAgICAgICAnTWF4aW1pemUgbWVjaGFuaWNhbCBXb3JrIHBlciBGdWVsIHVuaXQgb24gdGhlIGxpdmUgUC1WIGxvb3AuXFxuS2VlcCBUX2hvdCBoaWdoLCBwdW1wIGNvb2xpbmcgd2F0ZXIgdG8gYXZvaWQgVGhlcm1hbCBMb2NrLCBhbmQgdmVudCBleGNlc3Mgc3RlYW0hJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogNTIwIH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gTW9kZSBzZWxlY3RvciBidXR0b25zXG4gICAgdGhpcy50aXRsZU1vZGVMb2NvQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgICdWSU5UQUdFIExPQ09NT1RJVkUnLFxuICAgICAgMHg5MjQwMGUsXG4gICAgICAweGY1OWUwYixcbiAgICAgIDIxMCxcbiAgICAgIDQ0LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZWxlY3RUaXRsZU1vZGUoJ2xvY29tb3RpdmUnKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy50aXRsZU1vZGVHZW9CdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgJ0dFT1RIRVJNQUwgVFVSQklORScsXG4gICAgICAweDBjNGE2ZSxcbiAgICAgIDB4MzhiZGY4LFxuICAgICAgMjEwLFxuICAgICAgNDQsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNlbGVjdFRpdGxlTW9kZSgnZ2VvdGhlcm1hbCcpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLnRpdGxlU3RhcnRCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKFxuICAgICAgJ1NUQVJUIFNISUZUJyxcbiAgICAgIDB4MTU4MDNkLFxuICAgICAgMHg0YWRlODAsXG4gICAgICAyNDAsXG4gICAgICA1MixcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNlbGVjdGVkVGl0bGVNb2RlKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy50aXRsZUJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCRVNUIFdPUksvRlVFTDogLS0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnRpdGxlU2NyaW0sXG4gICAgICB0aGlzLnRpdGxlUGFuZWxHZngsXG4gICAgICB0aGlzLnRpdGxlRW5naW5lZXIsXG4gICAgICB0aGlzLnRpdGxlSGVhZGluZyxcbiAgICAgIHRoaXMudGl0bGVTdWIsXG4gICAgICB0aGlzLnRpdGxlRGVzYyxcbiAgICAgIHRoaXMudGl0bGVNb2RlTG9jb0J0bixcbiAgICAgIHRoaXMudGl0bGVNb2RlR2VvQnRuLFxuICAgICAgdGhpcy50aXRsZVN0YXJ0QnRuLFxuICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LFxuICAgIF0pO1xuXG4gICAgdGhpcy5zZWxlY3RUaXRsZU1vZGUoJ2xvY29tb3RpdmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VGl0bGVNb2RlKG1vZGU6IEVuZ2luZU1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkVGl0bGVNb2RlID0gbW9kZTtcbiAgICB0aGlzLnNpbS5yZXNldChtb2RlKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0VGV4dHVyZShNT0RFX0NPTkZJR1NbbW9kZV0uYmdLZXkpO1xuICAgIHRoaXMudGl0bGVNb2RlTG9jb0J0bi5zZXRBbHBoYShtb2RlID09PSAnbG9jb21vdGl2ZScgPyAxIDogMC41OCk7XG4gICAgdGhpcy50aXRsZU1vZGVHZW9CdG4uc2V0QWxwaGEobW9kZSA9PT0gJ2dlb3RoZXJtYWwnID8gMSA6IDAuNTgpO1xuICAgIHRoaXMucmVmcmVzaFRpdGxlQmVzdFRleHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRpdGxlQmVzdFRleHQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRpdGxlQmVzdFRleHQpIHJldHVybjtcbiAgICBjb25zdCBiZXN0V3BmID1cbiAgICAgIHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUgPT09ICdsb2NvbW90aXZlJ1xuICAgICAgICA/IHRoaXMuc2F2ZURhdGEuYmVzdFdvcmtQZXJGdWVsTG9jb21vdGl2ZVxuICAgICAgICA6IHRoaXMuc2F2ZURhdGEuYmVzdFdvcmtQZXJGdWVsR2VvdGhlcm1hbDtcbiAgICBjb25zdCBiZXN0U2NvcmUgPVxuICAgICAgdGhpcy5zZWxlY3RlZFRpdGxlTW9kZSA9PT0gJ2xvY29tb3RpdmUnXG4gICAgICAgID8gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVMb2NvbW90aXZlXG4gICAgICAgIDogdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVHZW90aGVybWFsO1xuICAgIHRoaXMudGl0bGVCZXN0VGV4dC5zZXRUZXh0KFxuICAgICAgYmVzdFNjb3JlID4gMFxuICAgICAgICA/IGBSRUNPUkQ6ICR7YmVzdFdwZi50b0ZpeGVkKDEpfSBrSi9GVUVMICB8ICBTQ09SRSAke2Jlc3RTY29yZX1gXG4gICAgICAgIDogYENhcm5vdCBMaW1pdDogXHUwM0I3X21heCA9IDEgLSBUX2NvbGQgLyBUX2hvdGBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5vdmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDU1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm92ZXJTY3JpbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwNTA4MGUsIDAuOClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLm92ZXJQYW5lbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm92ZXJUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgQ09NUExFVEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm92ZXJHcmFkZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR1JBREUgQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlclN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2YxZjVmOScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm92ZXJJbnNpZ2h0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzdkZDNmYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ2MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5vdmVyUmVwbGF5QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgICdSVU4gQUdBSU4nLFxuICAgICAgMHgxNTgwM2QsXG4gICAgICAweDRhZGU4MCxcbiAgICAgIDE5MCxcbiAgICAgIDQ2LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNpbS5tb2RlKTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5vdmVyU3dpdGNoQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbihcbiAgICAgICdTV0lUQ0ggRU5HSU5FJyxcbiAgICAgIDB4MDM2OWExLFxuICAgICAgMHgzOGJkZjgsXG4gICAgICAyMDAsXG4gICAgICA0NixcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgICBjb25zdCBvdGhlcjogRW5naW5lTW9kZSA9XG4gICAgICAgICAgdGhpcy5zaW0ubW9kZSA9PT0gJ2xvY29tb3RpdmUnID8gJ2dlb3RoZXJtYWwnIDogJ2xvY29tb3RpdmUnO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQob3RoZXIpO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMub3ZlclNjcmltLFxuICAgICAgdGhpcy5vdmVyUGFuZWxHZngsXG4gICAgICB0aGlzLm92ZXJUaXRsZSxcbiAgICAgIHRoaXMub3ZlckdyYWRlLFxuICAgICAgdGhpcy5vdmVyU3RhdHMsXG4gICAgICB0aGlzLm92ZXJJbnNpZ2h0LFxuICAgICAgdGhpcy5vdmVyUmVwbGF5QnRuLFxuICAgICAgdGhpcy5vdmVyU3dpdGNoQnRuLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlUGlsbEJ1dHRvbihcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCByZWRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgaG92ZXIgPyAxIDogMC45KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13ICogMC41LCAtaCAqIDAuNSwgdywgaCwgMTApO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCBzdHJva2VDb2xvciwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13ICogMC41LCAtaCAqIDAuNSwgdywgaCwgMTApO1xuICAgIH07XG4gICAgcmVkcmF3KGZhbHNlKTtcblxuICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gcmVkcmF3KHRydWUpKVxuICAgICAgLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gcmVkcmF3KGZhbHNlKSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcblxuICAgIGMuYWRkKFtnLCBsYmwsIGhpdF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmtleUhhbmRsZXJzQm91bmQpIHJldHVybjtcbiAgICB0aGlzLmtleUhhbmRsZXJzQm91bmQgPSB0cnVlO1xuXG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcblxuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2VsZWN0ZWRUaXRsZU1vZGUpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2hvdmVsQ29hbCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaW0ubW9kZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNpbS5tb2RlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1GJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaGFuZGxlU2hvdmVsQ29hbCgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUMnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVQdW1wQ29vbGFudCgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVcnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVQdW1wQ29vbGFudCgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVYnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVWZW50U3RlYW0oKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1TJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaGFuZGxlVmVudFN0ZWFtKCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IG5leHQ6IEVuZ2luZU1vZGUgPVxuICAgICAgICAgIHRoaXMuc2ltLm1vZGUgPT09ICdsb2NvbW90aXZlJyA/ICdnZW90aGVybWFsJyA6ICdsb2NvbW90aXZlJztcbiAgICAgICAgdGhpcy5zd2l0Y2hFbmdpbmVNb2RlKG5leHQpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zZWxlY3RUaXRsZU1vZGUoJ2xvY29tb3RpdmUnKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3dpdGNoRW5naW5lTW9kZSgnbG9jb21vdGl2ZScpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zZWxlY3RUaXRsZU1vZGUoJ2dlb3RoZXJtYWwnKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc3dpdGNoRW5naW5lTW9kZSgnZ2VvdGhlcm1hbCcpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaW0ubW9kZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdChtb2RlOiBFbmdpbmVNb2RlKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNpbS5yZXNldChtb2RlKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0VGV4dHVyZShNT0RFX0NPTkZJR1NbbW9kZV0uYmdLZXkpO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5vdmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlQWN0aW9uTGFiZWxzRm9yTW9kZSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3dpdGNoRW5naW5lTW9kZShtb2RlOiBFbmdpbmVNb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2ltLm1vZGUgPT09IG1vZGUgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRTaGlmdChtb2RlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWN0aW9uTGFiZWxzRm9yTW9kZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3Rpb25CdXR0b25zLmxlbmd0aCA8IDMpIHJldHVybjtcbiAgICBjb25zdCBjZmcgPSBNT0RFX0NPTkZJR1NbdGhpcy5zaW0ubW9kZV07XG4gICAgdGhpcy5hY3Rpb25CdXR0b25zWzBdLmxhYmVsLnNldFRleHQoY2ZnLmZ1ZWxBY3Rpb25MYWJlbCk7XG4gICAgdGhpcy5odWRNb2RlVGV4dFxuICAgICAgLnNldFRleHQoY2ZnLnNob3J0TmFtZSlcbiAgICAgIC5zZXRDb2xvcihjZmcuYWNjZW50SGV4KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2hvdmVsQ29hbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNpbS5zaG92ZWxDb2FsKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q29hbFNob3ZlbCgpO1xuICAgIGNvbnN0IGJ0biA9IHRoaXMuYWN0aW9uQnV0dG9uc1swXTtcbiAgICB0aGlzLmVuZ2luZVJlbmRlcmVyLnNwYXduQ29hbFRocm93KGJ0bj8uY29udGFpbmVyLngsIGJ0bj8uY29udGFpbmVyLnkgLSAxNik7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgdGhpcy5wdWxzZUJ1dHRvbigwKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQdW1wQ29vbGFudCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNpbS5wdW1wQ29vbGFudCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVdhdGVyUHVtcCgpO1xuICAgIHRoaXMuZW5naW5lUmVuZGVyZXIuc3Bhd25Db29sYW50U3BsYXNoKCk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxMCk7XG4gICAgdGhpcy5wdWxzZUJ1dHRvbigxKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVWZW50U3RlYW0oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMuc2ltLnZlbnRTdGVhbSgpKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTdGVhbVZlbnQoKTtcbiAgICAgIHRoaXMuZW5naW5lUmVuZGVyZXIuc3Bhd25TdGVhbVZlbnRCdXJzdCgpO1xuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZSgxNSk7XG4gICAgICB0aGlzLnB1bHNlQnV0dG9uKDIpO1xuICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHB1bHNlQnV0dG9uKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hY3Rpb25CdXR0b25zW2lkeF07XG4gICAgaWYgKCFidG4pIHJldHVybjtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoYnRuLmNvbnRhaW5lcik7XG4gICAgYnRuLmNvbnRhaW5lci5zZXRTY2FsZSgwLjk1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYnRuLmNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoU2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNpbS5nZXRTbmFwc2hvdCgpO1xuXG4gICAgLy8gVXBkYXRlIGxpZmV0aW1lIGJlc3QgcmVjb3Jkc1xuICAgIGlmIChzbmFwLm1vZGUgPT09ICdsb2NvbW90aXZlJykge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVMb2NvbW90aXZlID0gTWF0aC5tYXgoXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlTG9jb21vdGl2ZSxcbiAgICAgICAgc25hcC5zY29yZVxuICAgICAgKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFdvcmtQZXJGdWVsTG9jb21vdGl2ZSA9IE1hdGgubWF4KFxuICAgICAgICB0aGlzLnNhdmVEYXRhLmJlc3RXb3JrUGVyRnVlbExvY29tb3RpdmUsXG4gICAgICAgIHNuYXAud29ya1BlckZ1ZWxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlR2VvdGhlcm1hbCA9IE1hdGgubWF4KFxuICAgICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZUdlb3RoZXJtYWwsXG4gICAgICAgIHNuYXAuc2NvcmVcbiAgICAgICk7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RXb3JrUGVyRnVlbEdlb3RoZXJtYWwgPSBNYXRoLm1heChcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0V29ya1BlckZ1ZWxHZW90aGVybWFsLFxuICAgICAgICBzbmFwLndvcmtQZXJGdWVsXG4gICAgICApO1xuICAgIH1cbiAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBDb21wdXRlIGVuZ2luZWVyaW5nIGdyYWRlXG4gICAgY29uc3Qgd3BmID0gc25hcC53b3JrUGVyRnVlbDtcbiAgICBsZXQgZ3JhZGUgPSAnQyBcdTIwMTQgQVBQUkVOVElDRSBTVE9LRVInO1xuICAgIGxldCBncmFkZUNvbG9yID0gJyNmNTllMGInO1xuICAgIGlmICh3cGYgPj0gNDggJiYgc25hcC50b3RhbFdvcmtLSiA+PSA0MjApIHtcbiAgICAgIGdyYWRlID0gJ1MgXHUyMDE0IE1BU1RFUiBUSEVSTU9EWU5BTUlDSVNUJztcbiAgICAgIGdyYWRlQ29sb3IgPSAnIzRhZGU4MCc7XG4gICAgfSBlbHNlIGlmICh3cGYgPj0gMzQgJiYgc25hcC50b3RhbFdvcmtLSiA+PSAyODApIHtcbiAgICAgIGdyYWRlID0gJ0EgXHUyMDE0IENISUVGIEVOR0lORUVSJztcbiAgICAgIGdyYWRlQ29sb3IgPSAnIzM4YmRmOCc7XG4gICAgfSBlbHNlIGlmICh3cGYgPj0gMjIgJiYgc25hcC50b3RhbFdvcmtLSiA+PSAxNjApIHtcbiAgICAgIGdyYWRlID0gJ0IgXHUyMDE0IFNLSUxMRUQgT1BFUkFUT1InO1xuICAgICAgZ3JhZGVDb2xvciA9ICcjZmRlMDQ3JztcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJUaXRsZS5zZXRUZXh0KGAke01PREVfQ09ORklHU1tzbmFwLm1vZGVdLnNob3J0TmFtZX0gU0hJRlQgQ09NUExFVEVgKTtcbiAgICB0aGlzLm92ZXJHcmFkZS5zZXRUZXh0KGdyYWRlKS5zZXRDb2xvcihncmFkZUNvbG9yKTtcbiAgICB0aGlzLm92ZXJTdGF0cy5zZXRUZXh0KFxuICAgICAgYFdPUksgUEVSIEZVRUw6ICR7d3BmLnRvRml4ZWQoMSl9IGtKIC8gdW5pdFxcbmAgK1xuICAgICAgICBgVE9UQUwgV09SSzogJHtNYXRoLnJvdW5kKHNuYXAudG90YWxXb3JrS0opfSBrSiAgIHwgICBGVUVMIFVTRUQ6ICR7c25hcC5mdWVsVW5pdHN9XFxuYCArXG4gICAgICAgIGBDWUNMRVM6ICR7c25hcC5jeWNsZUNvdW50fSAgIHwgICBMT0NLUzogJHtzbmFwLmxvY2tDb3VudH0gICB8ICAgU0NPUkU6ICR7c25hcC5zY29yZX1gXG4gICAgKTtcblxuICAgIGNvbnN0IGluc2lnaHQgPVxuICAgICAgc25hcC5sb2NrQ291bnQgPiAwXG4gICAgICAgID8gJ1RpcDogV2FzdGUgaGVhdCB3YXJtcyB0aGUgY29sZCBjb25kZW5zZXIuIFB1bXAgY29vbGluZyB3YXRlciBlYXJseSB0byBrZWVwIFRfY29sZCBsb3cgYW5kIHByZXZlbnQgVGhlcm1hbCBMb2NrISdcbiAgICAgICAgOiBzbmFwLnZlbnRDb3VudCA+IDRcbiAgICAgICAgICA/ICdUaXA6IEZyZXF1ZW50IHN0ZWFtIHZlbnRpbmcgZHJvcHMgbW9tZW50dW0uIFBhY2UgY29hbCBzaG92ZWxpbmcgdG8gc3RheSByaWdodCBpbnNpZGUgdGhlIG9wdGltYWwgcHJlc3N1cmUgem9uZSEnXG4gICAgICAgICAgOiAnR3JlYXQgY29udHJvbCEgS2VlcGluZyBhIHdpZGUgXHUwMzk0VCA9IFRfaG90IC0gVF9jb2xkIG1heGltaXplcyB0aGUgQ2Fybm90IGNlaWxpbmcgYW5kIGVuY2xvc2VkIFAtViB3b3JrIGFyZWEuJztcbiAgICB0aGlzLm92ZXJJbnNpZ2h0LnNldFRleHQoaW5zaWdodCk7XG5cbiAgICB0aGlzLm92ZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgY29uc3QgZmluaXNoZWQgPSB0aGlzLnNpbS5zdGVwKGR0LCB0cnVlKTtcbiAgICAgICAgaWYgKGZpbmlzaGVkKSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hTaGlmdCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIC8vIEdlbnRsZSBpZGxlIGVuZ2luZSBhbmltYXRpb24gYmVoaW5kIHRoZSB0aXRsZSBvdmVybGF5XG4gICAgICAgIHRoaXMuc2ltLnN0ZXAoZHQsIGZhbHNlKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnRIb3QgPCB0aGlzLnNpbS5jb25maWcudEhvdFN0YXJ0KSB7XG4gICAgICAgICAgdGhpcy5zaW0udEhvdCA9IHRoaXMuc2ltLmNvbmZpZy50SG90U3RhcnQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2ltLnRDb2xkID4gdGhpcy5zaW0uY29uZmlnLnRDb2xkU3RhcnQgKyAxOCkge1xuICAgICAgICAgIHRoaXMuc2ltLnRDb2xkID0gdGhpcy5zaW0uY29uZmlnLnRDb2xkU3RhcnQ7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmVuZ2luZVJlbmRlcmVyLnVwZGF0ZUFuZERyYXcoc25hcCwgZHQpO1xuICAgIHRoaXMucHZNb25pdG9yLmRyYXcoc25hcCk7XG4gICAgdGhpcy51cGRhdGVUb3BIdWQoc25hcCk7XG4gICAgdGhpcy51cGRhdGVBbGVydEJhbm5lcihzbmFwKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUb3BIdWQoc25hcDogUmV0dXJuVHlwZTxUaGVybW9TaW1bJ2dldFNuYXBzaG90J10+KTogdm9pZCB7XG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3Ioc25hcC50aW1lUmVtYWluaW5nIC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBNYXRoLmZsb29yKHNuYXAudGltZVJlbWFpbmluZyAlIDYwKTtcbiAgICBjb25zdCBtbXNzID0gYCR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNlY3MpLnBhZFN0YXJ0KDIsICcwJyl9YDtcblxuICAgIHRoaXMuaHVkV29ya1BlckZ1ZWxUZXh0LnNldFRleHQoYFdPUksvRlVFTDogJHtzbmFwLndvcmtQZXJGdWVsLnRvRml4ZWQoMSl9IGtKYCk7XG4gICAgdGhpcy5odWRUb3RhbFdvcmtUZXh0LnNldFRleHQoXG4gICAgICBgV09SSzogJHtNYXRoLnJvdW5kKHNuYXAudG90YWxXb3JrS0opfSBrSiB8ICR7TU9ERV9DT05GSUdTW3NuYXAubW9kZV0uZnVlbExhYmVsLnRvVXBwZXJDYXNlKCl9OiAke3NuYXAuZnVlbFVuaXRzfWBcbiAgICApO1xuICAgIHRoaXMuaHVkVGltZXJUZXh0XG4gICAgICAuc2V0VGV4dChtbXNzKVxuICAgICAgLnNldENvbG9yKHNuYXAudGltZVJlbWFpbmluZyA8PSAxNSA/ICcjZjg3MTcxJyA6ICcjZmVmMDhhJyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFsZXJ0QmFubmVyKHNuYXA6IFJldHVyblR5cGU8VGhlcm1vU2ltWydnZXRTbmFwc2hvdCddPik6IHZvaWQge1xuICAgIGNvbnN0IHNob3dMb2NrID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBzbmFwLnRoZXJtYWxMb2NrO1xuICAgIGNvbnN0IHNob3dPdmVyID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhc25hcC50aGVybWFsTG9jayAmJiBzbmFwLm92ZXJwcmVzc3VyZTtcbiAgICBjb25zdCB2aXNpYmxlID0gc2hvd0xvY2sgfHwgc2hvd092ZXI7XG5cbiAgICB0aGlzLmFsZXJ0Qmcuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmFsZXJ0VGV4dC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIGlmICghdmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKHcgLSA0MCwgNDQwKTtcbiAgICBjb25zdCBiYXJIID0gMzQ7XG4gICAgY29uc3QgY3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGN5ID0gNjY7XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgMC4yOCAqIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxMik7XG5cbiAgICB0aGlzLmFsZXJ0QmcuY2xlYXIoKTtcbiAgICB0aGlzLmFsZXJ0QmcuZmlsbFN0eWxlKHNob3dMb2NrID8gMHg5OTFiMWIgOiAweDlhMzQxMiwgcHVsc2UpO1xuICAgIHRoaXMuYWxlcnRCZy5maWxsUm91bmRlZFJlY3QoY3ggLSBiYXJXICogMC41LCBjeSAtIGJhckggKiAwLjUsIGJhclcsIGJhckgsIDgpO1xuICAgIHRoaXMuYWxlcnRCZy5saW5lU3R5bGUoMiwgc2hvd0xvY2sgPyAweGZjYTVhNSA6IDB4ZmRiYTc0LCAxKTtcbiAgICB0aGlzLmFsZXJ0Qmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBiYXJXICogMC41LCBjeSAtIGJhckggKiAwLjUsIGJhclcsIGJhckgsIDgpO1xuXG4gICAgdGhpcy5hbGVydFRleHRcbiAgICAgIC5zZXRUZXh0KFxuICAgICAgICBzaG93TG9ja1xuICAgICAgICAgID8gJ1RIRVJNQUwgTE9DSyEgUFVNUCBDT09MSU5HIFdBVEVSISdcbiAgICAgICAgICA6ICdISUdIIFBSRVNTVVJFISBWRU5UIFNURUFNIE9SIEVBU0UgRlVFTCEnXG4gICAgICApXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgODYwO1xuXG4gICAgLy8gQ292ZXItZml0IGJhY2tkcm9wIGltYWdlIGNsZWFubHlcbiAgICBjb25zdCBzY2FsZVggPSB3IC8gMjA0ODtcbiAgICBjb25zdCBzY2FsZVkgPSBoIC8gMTAyNDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFRvcCBIVUQgYmFyIChzYWZlIHRvcCBtYXJnaW4gJiBicmVhdGhpbmcgcm9vbSlcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDQyIDogNDg7XG4gICAgdGhpcy5odWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwOTBkMTQsIDAuODgpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGh1ZEgpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVTdHlsZSgyLCAweGI0N2IzOCwgMC44NSk7XG4gICAgdGhpcy5odWRHZngubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICBjb25zdCBodWRZID0gaHVkSCAqIDAuNTtcbiAgICAvLyBMZWF2ZSB0b3AtbGVmdCBjbGVhcmFuY2Ugb24gbW9iaWxlL2hvc3QgbWVudSAofjQ2cHgpXG4gICAgY29uc3QgbGVmdFBhZCA9IGNvbXBhY3QgPyA1MiA6IDE4O1xuICAgIHRoaXMuaHVkTW9kZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRQYWQsIGh1ZFkpO1xuXG4gICAgdGhpcy5odWRXb3JrUGVyRnVlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAoY29tcGFjdCA/IDAuMzYgOiAwLjM0KSwgaHVkWSk7XG5cbiAgICB0aGlzLmh1ZFRvdGFsV29ya1RleHRcbiAgICAgIC5zZXRWaXNpYmxlKHcgPj0gNzYwKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNTYsIGh1ZFkpO1xuXG4gICAgdGhpcy5odWRUaW1lclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgKiAodyA+PSA3NjAgPyAwLjcyIDogMC42MiksIGh1ZFkpO1xuXG4gICAgdGhpcy5odWRNdXRlQnRuXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbih3IC0gMTQsIGh1ZFkpO1xuXG4gICAgY29uc3QgbXV0ZVcgPSB0aGlzLmh1ZE11dGVCdG4ud2lkdGg7XG4gICAgdGhpcy5odWRTd2l0Y2hCdG5cbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFRleHQoY29tcGFjdCA/ICdTV0lUQ0gnIDogJ1NXSVRDSCBFTkdJTkUnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgLSAxNCAtIG11dGVXIC0gOCwgaHVkWSk7XG5cbiAgICAvLyBCb3R0b20gQWN0aW9uIEJhciAoNDRweCsgY29tZm9ydGFibGUgdGFwIHRhcmdldHMpXG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU4O1xuICAgIGNvbnN0IGJvdHRvbVBhZCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxMCA6IDE2O1xuICAgIGNvbnN0IHNpZGVQYWQgPSBjb21wYWN0ID8gMTQgOiAyMDtcbiAgICBjb25zdCB0b3RhbEJ0blcgPSBNYXRoLm1pbih3IC0gc2lkZVBhZCAqIDIsIDkyMCk7XG4gICAgY29uc3QgYnRuVyA9ICh0b3RhbEJ0blcgLSBnYXAgKiAyKSAvIDM7XG4gICAgY29uc3QgYnRuWSA9IGggLSBib3R0b21QYWQgLSBidG5IICogMC41O1xuICAgIGNvbnN0IHN0YXJ0WCA9ICh3IC0gdG90YWxCdG5XKSAqIDAuNSArIGJ0blcgKiAwLjU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYWN0aW9uQnV0dG9ucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5hY3Rpb25CdXR0b25zW2ldO1xuICAgICAgYnRuLndpZHRoID0gYnRuVztcbiAgICAgIGJ0bi5oZWlnaHQgPSBidG5IO1xuICAgICAgYnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGFydFggKyBpICogKGJ0blcgKyBnYXApLCBidG5ZKTtcbiAgICAgIGJ0bi5sYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKS5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gLTYgOiAtOCk7XG4gICAgICBidG4uc3ViTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKS5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gMTAgOiAxMik7XG4gICAgICB0aGlzLmRyYXdBY3Rpb25CdXR0b24oYnRuLCBmYWxzZSwgZmFsc2UpO1xuXG4gICAgICAvLyBSZWZyZXNoIGludGVyYWN0aXZlIGhpdEFyZWEgY2xlYW5seVxuICAgICAgYnRuLmNvbnRhaW5lci5yZW1vdmVJbnRlcmFjdGl2ZSgpO1xuICAgICAgYnRuLmNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtYnRuVyAqIDAuNSwgLWJ0bkggKiAwLjUsIGJ0blcsIGJ0bkgpLFxuICAgICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICAgICk7XG4gICAgICBidG4uY29udGFpbmVyLnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgICAgYnRuLmNvbnRhaW5lclxuICAgICAgICAub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5kcmF3QWN0aW9uQnV0dG9uKGJ0biwgdHJ1ZSwgZmFsc2UpKVxuICAgICAgICAub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB0aGlzLmRyYXdBY3Rpb25CdXR0b24oYnRuLCBmYWxzZSwgZmFsc2UpKVxuICAgICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZHJhd0FjdGlvbkJ1dHRvbihidG4sIHRydWUsIHRydWUpO1xuICAgICAgICAgIGJ0bi5vblByZXNzKCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5vbigncG9pbnRlcnVwJywgKCkgPT4gdGhpcy5kcmF3QWN0aW9uQnV0dG9uKGJ0biwgdHJ1ZSwgZmFsc2UpKTtcbiAgICB9XG5cbiAgICAvLyBNYWluIGNvbnRlbnQgYmFuZCBiZXR3ZWVuIFRvcCBIVUQgYW5kIEJvdHRvbSBBY3Rpb24gQmFyXG4gICAgY29uc3QgY29udGVudFRvcCA9IGh1ZEggKyAoY29tcGFjdCA/IDEwIDogMTYpO1xuICAgIGNvbnN0IGNvbnRlbnRCb3R0b20gPSBoIC0gYm90dG9tUGFkIC0gYnRuSCAtIChjb21wYWN0ID8gMTAgOiAxNik7XG4gICAgY29uc3QgY29udGVudEggPSBNYXRoLm1heCgxODAsIGNvbnRlbnRCb3R0b20gLSBjb250ZW50VG9wKTtcbiAgICBjb25zdCBjb250ZW50VyA9IHcgLSBzaWRlUGFkICogMjtcbiAgICBjb25zdCBzcGxpdEdhcCA9IGNvbXBhY3QgPyAxMCA6IDE2O1xuXG4gICAgLy8gNjIlIGxlZnQgZm9yIEN1dGF3YXkgRW5naW5lIFJvb20sIDM4JSByaWdodCBmb3IgTGl2ZSBQLVYgTW9uaXRvclxuICAgIGNvbnN0IGVuZ2luZVcgPSBNYXRoLmZsb29yKChjb250ZW50VyAtIHNwbGl0R2FwKSAqIDAuNjIpO1xuICAgIGNvbnN0IHB2VyA9IGNvbnRlbnRXIC0gc3BsaXRHYXAgLSBlbmdpbmVXO1xuXG4gICAgdGhpcy5lbmdpbmVSZW5kZXJlci5zZXRCb3VuZHMoe1xuICAgICAgeDogc2lkZVBhZCxcbiAgICAgIHk6IGNvbnRlbnRUb3AsXG4gICAgICB3OiBlbmdpbmVXLFxuICAgICAgaDogY29udGVudEgsXG4gICAgfSk7XG4gICAgdGhpcy5wdk1vbml0b3Iuc2V0Qm91bmRzKHtcbiAgICAgIHg6IHNpZGVQYWQgKyBlbmdpbmVXICsgc3BsaXRHYXAsXG4gICAgICB5OiBjb250ZW50VG9wLFxuICAgICAgdzogcHZXLFxuICAgICAgaDogY29udGVudEgsXG4gICAgfSk7XG5cbiAgICAvLyBMYXlvdXQgVGl0bGUgT3ZlcmxheVxuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0UG9zaXRpb24odyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgdGhpcy50aXRsZVNjcmltLnNldFNpemUodywgaCk7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDMyLCA2MjApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKGggLSAyNCwgY29tcGFjdCA/IDM0MCA6IDQ1MCk7XG5cbiAgICB0aGlzLnRpdGxlUGFuZWxHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZnguZmlsbFN0eWxlKDB4MGMxMjFkLCAwLjk0KTtcbiAgICB0aGlzLnRpdGxlUGFuZWxHZnguZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgKiAwLjUsIC1wYW5lbEggKiAwLjUsIHBhbmVsVywgcGFuZWxILCAxNik7XG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LmxpbmVTdHlsZSgzLCAweGQ5OWI0MywgMSk7XG4gICAgdGhpcy50aXRsZVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgKiAwLjUsIC1wYW5lbEggKiAwLjUsIHBhbmVsVywgcGFuZWxILCAxNik7XG5cbiAgICBjb25zdCBlbmdTY2FsZSA9IGNvbXBhY3QgPyAwLjM0IDogMC40ODtcbiAgICB0aGlzLnRpdGxlRW5naW5lZXJcbiAgICAgIC5zZXRTY2FsZShlbmdTY2FsZSlcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtcGFuZWxIICogMC41ICsgKGNvbXBhY3QgPyA1MiA6IDc2KSk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGluZ1xuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjRweCcgOiAnMzRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgLXBhbmVsSCAqIDAuNSArIChjb21wYWN0ID8gMTA4IDogMTU0KSk7XG5cbiAgICB0aGlzLnRpdGxlU3ViXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtcGFuZWxIICogMC41ICsgKGNvbXBhY3QgPyAxMzIgOiAxODQpKTtcblxuICAgIHRoaXMudGl0bGVEZXNjXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHBhbmVsVyAtIDQ0KVxuICAgICAgLnNldFBvc2l0aW9uKDAsIC1wYW5lbEggKiAwLjUgKyAoY29tcGFjdCA/IDE2OCA6IDIzMCkpO1xuXG4gICAgY29uc3QgbW9kZUJ0blkgPSBwYW5lbEggKiAwLjUgLSAoY29tcGFjdCA/IDExNCA6IDE0OCk7XG4gICAgY29uc3QgbW9kZU9mZnNldCA9IE1hdGgubWluKDExNSwgcGFuZWxXICogMC4yMik7XG4gICAgY29uc3QgbW9kZUJ0blNjYWxlID0gY29tcGFjdCA/IDAuODUgOiAxO1xuICAgIHRoaXMudGl0bGVNb2RlTG9jb0J0bi5zZXRTY2FsZShtb2RlQnRuU2NhbGUpLnNldFBvc2l0aW9uKC1tb2RlT2Zmc2V0LCBtb2RlQnRuWSk7XG4gICAgdGhpcy50aXRsZU1vZGVHZW9CdG4uc2V0U2NhbGUobW9kZUJ0blNjYWxlKS5zZXRQb3NpdGlvbihtb2RlT2Zmc2V0LCBtb2RlQnRuWSk7XG5cbiAgICB0aGlzLnRpdGxlU3RhcnRCdG5cbiAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC45IDogMSlcbiAgICAgIC5zZXRQb3NpdGlvbigwLCBwYW5lbEggKiAwLjUgLSAoY29tcGFjdCA/IDU2IDogNzQpKTtcblxuICAgIHRoaXMudGl0bGVCZXN0VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgcGFuZWxIICogMC41IC0gKGNvbXBhY3QgPyAxOCA6IDIyKSk7XG5cbiAgICAvLyBMYXlvdXQgR2FtZSBPdmVyIC8gU2hpZnQgU3VtbWFyeSBPdmVybGF5XG4gICAgdGhpcy5vdmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgIHRoaXMub3ZlclNjcmltLnNldFNpemUodywgaCk7XG4gICAgY29uc3Qgb3ZlclcgPSBNYXRoLm1pbih3IC0gMzIsIDU0MCk7XG4gICAgY29uc3Qgb3ZlckggPSBNYXRoLm1pbihoIC0gMjQsIGNvbXBhY3QgPyAzMTAgOiAzNzApO1xuXG4gICAgdGhpcy5vdmVyUGFuZWxHZnguY2xlYXIoKTtcbiAgICB0aGlzLm92ZXJQYW5lbEdmeC5maWxsU3R5bGUoMHgwYzEyMWQsIDAuOTYpO1xuICAgIHRoaXMub3ZlclBhbmVsR2Z4LmZpbGxSb3VuZGVkUmVjdCgtb3ZlclcgKiAwLjUsIC1vdmVySCAqIDAuNSwgb3ZlclcsIG92ZXJILCAxNik7XG4gICAgdGhpcy5vdmVyUGFuZWxHZngubGluZVN0eWxlKDMsIDB4MzhiZGY4LCAxKTtcbiAgICB0aGlzLm92ZXJQYW5lbEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtb3ZlclcgKiAwLjUsIC1vdmVySCAqIDAuNSwgb3ZlclcsIG92ZXJILCAxNik7XG5cbiAgICB0aGlzLm92ZXJUaXRsZVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgLW92ZXJIICogMC41ICsgMzgpO1xuICAgIHRoaXMub3ZlckdyYWRlXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtb3ZlckggKiAwLjUgKyA3Nik7XG4gICAgdGhpcy5vdmVyU3RhdHNcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKDAsIC1vdmVySCAqIDAuNSArIChjb21wYWN0ID8gMTM2IDogMTU2KSk7XG4gICAgdGhpcy5vdmVySW5zaWdodFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChvdmVyVyAtIDQ0KVxuICAgICAgLnNldFBvc2l0aW9uKDAsIG92ZXJIICogMC41IC0gKGNvbXBhY3QgPyA5NiA6IDExMikpO1xuXG4gICAgY29uc3Qgb3ZlckJ0blkgPSBvdmVySCAqIDAuNSAtIDQyO1xuICAgIGNvbnN0IG92ZXJPZmYgPSBNYXRoLm1pbigxMDYsIG92ZXJXICogMC4yMik7XG4gICAgdGhpcy5vdmVyUmVwbGF5QnRuLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg1IDogMSkuc2V0UG9zaXRpb24oLW92ZXJPZmYsIG92ZXJCdG5ZKTtcbiAgICB0aGlzLm92ZXJTd2l0Y2hCdG4uc2V0U2NhbGUoY29tcGFjdCA/IDAuODUgOiAxKS5zZXRQb3NpdGlvbihvdmVyT2ZmLCBvdmVyQnRuWSk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIG1vZGU6IHRoaXMuc2ltLm1vZGUsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgdEhvdDogdGhpcy5zaW0udEhvdCxcbiAgICAgICAgdENvbGQ6IHRoaXMuc2ltLnRDb2xkLFxuICAgICAgICBwcmVzc3VyZTogdGhpcy5zaW0ucHJlc3N1cmUsXG4gICAgICAgIHJwbTogdGhpcy5zaW0ucnBtLFxuICAgICAgICBjYXJub3RFZmZpY2llbmN5OiB0aGlzLnNpbS5jYXJub3RFZmZpY2llbmN5LFxuICAgICAgICBhY3R1YWxFZmZpY2llbmN5OiB0aGlzLnNpbS5hY3R1YWxFZmZpY2llbmN5LFxuICAgICAgICB3b3JrUGVyRnVlbDogdGhpcy5zaW0uZ2V0V29ya1BlckZ1ZWwoKSxcbiAgICAgICAgdG90YWxXb3JrS0o6IHRoaXMuc2ltLnRvdGFsV29ya0tKLFxuICAgICAgICBmdWVsVW5pdHM6IHRoaXMuc2ltLmZ1ZWxVbml0cyxcbiAgICAgICAgdGhlcm1hbExvY2s6IHRoaXMuc2ltLnRoZXJtYWxMb2NrLFxuICAgICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnNpbS50aW1lUmVtYWluaW5nLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgaWYgKHNlbGYuc2NyZWVuID09PSAncGxheWluZycgJiYgIXNlbGYucGF1c2VkKSB7XG4gICAgICAgICAgICBjb25zdCBkb25lID0gc2VsZi5zaW0uc3RlcChkdCwgdHJ1ZSk7XG4gICAgICAgICAgICBpZiAoZG9uZSkge1xuICAgICAgICAgICAgICBzZWxmLmZpbmlzaFNoaWZ0KCk7XG4gICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb25zdCBzbmFwID0gc2VsZi5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICAgICAgc2VsZi5lbmdpbmVSZW5kZXJlci51cGRhdGVBbmREcmF3KHNuYXAsIDAuMDE2KTtcbiAgICAgICAgc2VsZi5wdk1vbml0b3IuZHJhdyhzbmFwKTtcbiAgICAgICAgc2VsZi51cGRhdGVUb3BIdWQoc25hcCk7XG4gICAgICAgIHNlbGYudXBkYXRlQWxlcnRCYW5uZXIoc25hcCk7XG4gICAgICAgIHNlbGYuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc2hvdmVsQ29hbCgpIHtcbiAgICAgICAgc2VsZi5oYW5kbGVTaG92ZWxDb2FsKCk7XG4gICAgICB9LFxuICAgICAgcHVtcENvb2xhbnQoKSB7XG4gICAgICAgIHNlbGYuaGFuZGxlUHVtcENvb2xhbnQoKTtcbiAgICAgIH0sXG4gICAgICB2ZW50U3RlYW0oKSB7XG4gICAgICAgIHNlbGYuaGFuZGxlVmVudFN0ZWFtKCk7XG4gICAgICB9LFxuICAgICAgc3dpdGNoTW9kZShtb2RlOiBFbmdpbmVNb2RlKSB7XG4gICAgICAgIHNlbGYuc3dpdGNoRW5naW5lTW9kZShtb2RlKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUobW9kZT86IEVuZ2luZU1vZGUpIHtcbiAgICAgICAgc2VsZi5zdGFydFNoaWZ0KG1vZGUgPz8gc2VsZi5zZWxlY3RlZFRpdGxlTW9kZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3QgcyA9IHdpbmRvdy5nYW1lLnN0YXRlO1xuICAgIHMuc2NyZWVuID0gdGhpcy5zY3JlZW47XG4gICAgcy5tb2RlID0gdGhpcy5zaW0ubW9kZTtcbiAgICBzLnNjb3JlID0gdGhpcy5zaW0uc2NvcmU7XG4gICAgcy50SG90ID0gTWF0aC5yb3VuZCh0aGlzLnNpbS50SG90ICogMTApIC8gMTA7XG4gICAgcy50Q29sZCA9IE1hdGgucm91bmQodGhpcy5zaW0udENvbGQgKiAxMCkgLyAxMDtcbiAgICBzLnByZXNzdXJlID0gTWF0aC5yb3VuZCh0aGlzLnNpbS5wcmVzc3VyZSAqIDEwMCkgLyAxMDA7XG4gICAgcy5ycG0gPSBNYXRoLnJvdW5kKHRoaXMuc2ltLnJwbSAqIDEwKSAvIDEwO1xuICAgIHMuY2Fybm90RWZmaWNpZW5jeSA9IE1hdGgucm91bmQodGhpcy5zaW0uY2Fybm90RWZmaWNpZW5jeSAqIDEwMDApIC8gMTAwMDtcbiAgICBzLmFjdHVhbEVmZmljaWVuY3kgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLmFjdHVhbEVmZmljaWVuY3kgKiAxMDAwKSAvIDEwMDA7XG4gICAgcy53b3JrUGVyRnVlbCA9IE1hdGgucm91bmQodGhpcy5zaW0uZ2V0V29ya1BlckZ1ZWwoKSAqIDEwMCkgLyAxMDA7XG4gICAgcy50b3RhbFdvcmtLSiA9IE1hdGgucm91bmQodGhpcy5zaW0udG90YWxXb3JrS0ogKiAxMCkgLyAxMDtcbiAgICBzLmZ1ZWxVbml0cyA9IHRoaXMuc2ltLmZ1ZWxVbml0cztcbiAgICBzLnRoZXJtYWxMb2NrID0gdGhpcy5zaW0udGhlcm1hbExvY2s7XG4gICAgcy50aW1lUmVtYWluaW5nID0gTWF0aC5yb3VuZCh0aGlzLnNpbS50aW1lUmVtYWluaW5nICogMTApIC8gMTA7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdwaXN0b25fcHJlc3N1cmVfcGVha19yZWNvcmRzX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZUxvY29tb3RpdmU6IDAsXG4gIGJlc3RTY29yZUdlb3RoZXJtYWw6IDAsXG4gIGJlc3RXb3JrUGVyRnVlbExvY29tb3RpdmU6IDAsXG4gIGJlc3RXb3JrUGVyRnVlbEdlb3RoZXJtYWw6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtU3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIG1lbVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCBpbi1tZW1vcnkgZmFsbGJhY2sgYWxyZWFkeSBwb3B1bGF0ZWQuXG4gIH1cbn1cblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxuICBjb25zdCByID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBudW0gPSAodjogdW5rbm93biwgZmFsbGJhY2s6IG51bWJlcik6IG51bWJlciA9PlxuICAgIHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikgJiYgdiA+PSAwID8gdiA6IGZhbGxiYWNrO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IERFRkFVTFRfU0FWRS5zY2hlbWFWZXJzaW9uLFxuICAgIGJlc3RTY29yZUxvY29tb3RpdmU6IG51bShyLmJlc3RTY29yZUxvY29tb3RpdmUsIDApLFxuICAgIGJlc3RTY29yZUdlb3RoZXJtYWw6IG51bShyLmJlc3RTY29yZUdlb3RoZXJtYWwsIDApLFxuICAgIGJlc3RXb3JrUGVyRnVlbExvY29tb3RpdmU6IG51bShyLmJlc3RXb3JrUGVyRnVlbExvY29tb3RpdmUsIDApLFxuICAgIGJlc3RXb3JrUGVyRnVlbEdlb3RoZXJtYWw6IG51bShyLmJlc3RXb3JrUGVyRnVlbEdlb3RoZXJtYWwsIDApLFxuICAgIG11dGVkOiB0eXBlb2Ygci5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gci5tdXRlZCA6IGZhbHNlLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNBVkVfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVzdWx0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gc2FuaXRpemVTYXZlKHNhZmVMb2NhbEdldChTQVZFX0tFWSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBzYWZlTG9jYWxTZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShwcm92aWRlcjogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUocHJvdmlkZXIoKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNUb3VjaFByaW1hcnkoKTogYm9vbGVhbiB7XG4gIHJldHVybiAoXG4gICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPT09IHRydWVcbiAgKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RDaHVnQXQgPSAwO1xuICBwcml2YXRlIGxhc3RMb2NrQmVlcEF0ID0gMDtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLmlzUGxheWluZyAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgY29uc3Qgc291bmRNZ3IgPSB0aGlzLnNjZW5lLnNvdW5kO1xuICAgIGlmIChzb3VuZE1nciAmJiAnY29udGV4dCcgaW4gc291bmRNZ3IpIHtcbiAgICAgIGNvbnN0IGN0eCA9IChzb3VuZE1nciBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXIpLmNvbnRleHQ7XG4gICAgICBpZiAoY3R4ICYmIGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbScpKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCdiZ20nLCB7XG4gICAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgICB2b2x1bWU6IDAuMjYsXG4gICAgICAgIH0pO1xuICAgICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgYXVkaW8gZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgaWYgKG11dGVkICYmIHRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCkge1xuICAgICAgICBpZiAodGhpcy5iZ20uaXNQYXVzZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbS5yZXN1bWUoKTtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTZngoXG4gICAga2V5OiBzdHJpbmcsXG4gICAgdm9sdW1lID0gMC41NSxcbiAgICByYXRlID0gMS4wLFxuICAgIGRldHVuZSA9IDBcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUsIGRldHVuZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBkZWNvZGUvcGxheWJhY2sgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDb2FsU2hvdmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSAwLjk0ICsgTWF0aC5yYW5kb20oKSAqIDAuMTQ7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfY29hbCcsIDAuNjIsIHJhdGUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGVhbVZlbnQoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfdmVudCcsIDAuNTgsIDAuOTYgKyBNYXRoLnJhbmRvbSgpICogMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdhdGVyUHVtcCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9wdW1wJywgMC41NCwgMC45NSArIE1hdGgucmFuZG9tKCkgKiAwLjEpO1xuICB9XG5cbiAgcHVibGljIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X2NsaWNrJywgMC40NSwgMS4wKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGlzdG9uQ2h1ZyhycG1Ob3JtYWxpemVkOiBudW1iZXIsIGlzR2VvdGhlcm1hbDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuc2NlbmUudGltZS5ub3c7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdENodWdBdCA8IDExMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdENodWdBdCA9IG5vdztcbiAgICBjb25zdCBiYXNlUmF0ZSA9IGlzR2VvdGhlcm1hbCA/IDEuMjUgOiAwLjg1O1xuICAgIGNvbnN0IHJhdGUgPSBiYXNlUmF0ZSArIHJwbU5vcm1hbGl6ZWQgKiAwLjQ1O1xuICAgIGNvbnN0IHZvbCA9IDAuMjQgKyBycG1Ob3JtYWxpemVkICogMC4yMjtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF9jaHVnJywgdm9sLCByYXRlKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VGhlcm1hbExvY2tBbGFybSgpOiB2b2lkIHtcbiAgICBjb25zdCBub3cgPSB0aGlzLnNjZW5lLnRpbWUubm93O1xuICAgIGlmIChub3cgLSB0aGlzLmxhc3RMb2NrQmVlcEF0IDwgMTMwMCkgcmV0dXJuO1xuICAgIHRoaXMubGFzdExvY2tCZWVwQXQgPSBub3c7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfbG9jaycsIDAuNTIsIDEuMCk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBFbmdpbmVNb2RlLCBNb2RlQ29uZmlnLCBQVlBvaW50LCBUaGVybW9TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1PREVfQ09ORklHUzogUmVjb3JkPEVuZ2luZU1vZGUsIE1vZGVDb25maWc+ID0ge1xuICBsb2NvbW90aXZlOiB7XG4gICAgaWQ6ICdsb2NvbW90aXZlJyxcbiAgICBuYW1lOiAnVmludGFnZSBMb2NvbW90aXZlJyxcbiAgICBzaG9ydE5hbWU6ICdMT0NPTU9USVZFJyxcbiAgICBzdWJ0aXRsZTogJzE4ODkgQ29hbC1GaXJlZCBCcmFzcyBTdGVhbSBFbmdpbmUnLFxuICAgIGZ1ZWxMYWJlbDogJ0NvYWwnLFxuICAgIGZ1ZWxBY3Rpb25MYWJlbDogJ1NIT1ZFTCBDT0FMJyxcbiAgICBiZ0tleTogJ2JnX2xvY29tb3RpdmUnLFxuICAgIGFjY2VudENvbG9yOiAweGY1OWUwYixcbiAgICBhY2NlbnRIZXg6ICcjZjU5ZTBiJyxcbiAgICB0SG90TWluOiAzNDAsXG4gICAgdEhvdE1heDogNzYwLFxuICAgIHRIb3RPcHRpbWFsTWluOiA1NzAsXG4gICAgdEhvdE9wdGltYWxNYXg6IDY5MCxcbiAgICB0SG90U3RhcnQ6IDU2MCxcbiAgICB0Q29sZE1pbjogMjkwLFxuICAgIHRDb2xkTWF4OiA0NDUsXG4gICAgdENvbGRTdGFydDogMzE4LFxuICAgIHRDb2xkTG9jazogNDA4LFxuICAgIHRDb2xkUmVjb3ZlcjogMzcyLFxuICAgIG1heFNhZmVQcmVzc3VyZTogMTQuMCxcbiAgICBibG93b2ZmUHJlc3N1cmU6IDE2LjIsXG4gICAgb3B0aW1hbFByZXNzdXJlTWluOiA3LjUsXG4gICAgb3B0aW1hbFByZXNzdXJlTWF4OiAxMi4yLFxuICAgIGZ1ZWxIZWF0Qm9vc3Q6IDU0LFxuICAgIGZ1ZWxQcmVzc3VyZUJvb3N0OiAyLjM1LFxuICAgIGFtYmllbnRIb3REZWNheTogMTIuNSxcbiAgICB3YXN0ZUhlYXRSYXRlOiAxMy41LFxuICAgIGNvb2xQdW1wUG93ZXI6IDQ2LFxuICAgIHZlbnRQcmVzc3VyZURyb3A6IDMuNixcbiAgICB2ZW50UnBtRmFjdG9yOiAwLjYyLFxuICAgIGJhc2VDeWNsZVdvcmtTY2FsZTogMS4wLFxuICAgIG1heFJwbTogMTM1LFxuICAgIHNoaWZ0RHVyYXRpb246IDkwLFxuICB9LFxuICBnZW90aGVybWFsOiB7XG4gICAgaWQ6ICdnZW90aGVybWFsJyxcbiAgICBuYW1lOiAnR2VvdGhlcm1hbCBUdXJiaW5lJyxcbiAgICBzaG9ydE5hbWU6ICdHRU9USEVSTUFMJyxcbiAgICBzdWJ0aXRsZTogJ01vZGVybiBEZWVwLUVhcnRoIFJhbmtpbmUgUG93ZXIgUGxhbnQnLFxuICAgIGZ1ZWxMYWJlbDogJ0NoYXJnZScsXG4gICAgZnVlbEFjdGlvbkxhYmVsOiAnQk9PU1QgSEVBVCcsXG4gICAgYmdLZXk6ICdiZ19nZW90aGVybWFsJyxcbiAgICBhY2NlbnRDb2xvcjogMHgzOGJkZjgsXG4gICAgYWNjZW50SGV4OiAnIzM4YmRmOCcsXG4gICAgdEhvdE1pbjogMzcwLFxuICAgIHRIb3RNYXg6IDg0MCxcbiAgICB0SG90T3B0aW1hbE1pbjogNjQwLFxuICAgIHRIb3RPcHRpbWFsTWF4OiA3NzUsXG4gICAgdEhvdFN0YXJ0OiA2MjUsXG4gICAgdENvbGRNaW46IDI4NSxcbiAgICB0Q29sZE1heDogNDU1LFxuICAgIHRDb2xkU3RhcnQ6IDMxNSxcbiAgICB0Q29sZExvY2s6IDQxOCxcbiAgICB0Q29sZFJlY292ZXI6IDM4MCxcbiAgICBtYXhTYWZlUHJlc3N1cmU6IDE3LjUsXG4gICAgYmxvd29mZlByZXNzdXJlOiAyMC4wLFxuICAgIG9wdGltYWxQcmVzc3VyZU1pbjogMTAuMCxcbiAgICBvcHRpbWFsUHJlc3N1cmVNYXg6IDE1LjYsXG4gICAgZnVlbEhlYXRCb29zdDogNjIsXG4gICAgZnVlbFByZXNzdXJlQm9vc3Q6IDIuNzUsXG4gICAgYW1iaWVudEhvdERlY2F5OiAxNC4wLFxuICAgIHdhc3RlSGVhdFJhdGU6IDE2LjIsXG4gICAgY29vbFB1bXBQb3dlcjogNTIsXG4gICAgdmVudFByZXNzdXJlRHJvcDogNC4zLFxuICAgIHZlbnRScG1GYWN0b3I6IDAuNjUsXG4gICAgYmFzZUN5Y2xlV29ya1NjYWxlOiAxLjI0LFxuICAgIG1heFJwbTogMTY1LFxuICAgIHNoaWZ0RHVyYXRpb246IDkwLFxuICB9LFxufTtcblxuY29uc3QgUFZfU0FNUExFUyA9IDQ4O1xuY29uc3QgVl9NSU4gPSAwLjE2O1xuY29uc3QgVl9NQVggPSAxLjA7XG5cbmV4cG9ydCBjbGFzcyBUaGVybW9TaW0ge1xuICBwdWJsaWMgY29uZmlnOiBNb2RlQ29uZmlnO1xuICBwdWJsaWMgbW9kZTogRW5naW5lTW9kZTtcblxuICBwdWJsaWMgdGltZVJlbWFpbmluZyA9IDkwO1xuICBwdWJsaWMgZWxhcHNlZCA9IDA7XG4gIHB1YmxpYyB0SG90ID0gNTYwO1xuICBwdWJsaWMgdENvbGQgPSAzMTg7XG4gIHB1YmxpYyBwcmVzc3VyZSA9IDguNDtcbiAgcHVibGljIHJwbSA9IDYyO1xuICBwdWJsaWMgY3JhbmtBbmdsZSA9IDA7XG5cbiAgcHVibGljIGNhcm5vdEVmZmljaWVuY3kgPSAwO1xuICBwdWJsaWMgYWN0dWFsRWZmaWNpZW5jeSA9IDA7XG4gIHB1YmxpYyBjeWNsZVdvcmtLSiA9IDA7XG4gIHB1YmxpYyBwb3dlcktXID0gMDtcbiAgcHVibGljIHRvdGFsV29ya0tKID0gMDtcbiAgcHVibGljIGZ1ZWxVbml0cyA9IDE7IC8vIEluaXRpYWwgZmlyZWJveCBjaGFyZ2Ugc28gd29yay9mdWVsIGlzIGltbWVkaWF0ZWx5IG1lYW5pbmdmdWxcbiAgcHVibGljIHNjb3JlID0gMDtcblxuICBwdWJsaWMgdGhlcm1hbExvY2sgPSBmYWxzZTtcbiAgcHVibGljIG92ZXJwcmVzc3VyZSA9IGZhbHNlO1xuICBwdWJsaWMgY29vbGluZ0Zsb3cgPSAwO1xuICBwdWJsaWMgdmVudGluZ0Ftb3VudCA9IDA7XG4gIHB1YmxpYyBmaXJlSW50ZW5zaXR5ID0gMC41O1xuICBwdWJsaWMgY3ljbGVDb3VudCA9IDA7XG4gIHB1YmxpYyB2ZW50Q291bnQgPSAwO1xuICBwdWJsaWMgbG9ja0NvdW50ID0gMDtcblxuICBwdWJsaWMgcHZMb29wOiBQVlBvaW50W10gPSBbXTtcbiAgcHVibGljIGN1cnJlbnRQVjogUFZQb2ludCA9IHsgdjogVl9NSU4sIHA6IDEuNSB9O1xuXG4gIC8vIENhbGxiYWNrcyBmb3IgYXVkaW8vVkZYIGV2ZW50cyB0cmlnZ2VyZWQgZHVyaW5nIHNpbXVsYXRpb24gc3RlcHNcbiAgcHVibGljIG9uQ3ljbGVTdHJva2U/OiAoKSA9PiB2b2lkO1xuICBwdWJsaWMgb25UaGVybWFsTG9ja1N0YXJ0PzogKCkgPT4gdm9pZDtcbiAgcHVibGljIG9uVGhlcm1hbExvY2tDbGVhcj86ICgpID0+IHZvaWQ7XG4gIHB1YmxpYyBvbkVtZXJnZW5jeUJsb3dvZmY/OiAoKSA9PiB2b2lkO1xuXG4gIHByaXZhdGUgY29vbGluZ0J1ZmZlciA9IDA7XG4gIHByaXZhdGUgdmVudFBlbmFsdHlUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IobW9kZTogRW5naW5lTW9kZSA9ICdsb2NvbW90aXZlJykge1xuICAgIHRoaXMubW9kZSA9IG1vZGU7XG4gICAgdGhpcy5jb25maWcgPSBNT0RFX0NPTkZJR1NbbW9kZV07XG4gICAgdGhpcy5yZXNldChtb2RlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldChtb2RlOiBFbmdpbmVNb2RlID0gdGhpcy5tb2RlKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgICB0aGlzLmNvbmZpZyA9IE1PREVfQ09ORklHU1ttb2RlXTtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLmNvbmZpZy5zaGlmdER1cmF0aW9uO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy50SG90ID0gdGhpcy5jb25maWcudEhvdFN0YXJ0O1xuICAgIHRoaXMudENvbGQgPSB0aGlzLmNvbmZpZy50Q29sZFN0YXJ0O1xuICAgIHRoaXMucHJlc3N1cmUgPVxuICAgICAgKHRoaXMuY29uZmlnLm9wdGltYWxQcmVzc3VyZU1pbiArIHRoaXMuY29uZmlnLm9wdGltYWxQcmVzc3VyZU1heCkgKiAwLjQ4O1xuICAgIHRoaXMucnBtID0gdGhpcy5jb25maWcubWF4UnBtICogMC40NTtcbiAgICB0aGlzLmNyYW5rQW5nbGUgPSAwO1xuXG4gICAgdGhpcy50b3RhbFdvcmtLSiA9IDA7XG4gICAgdGhpcy5mdWVsVW5pdHMgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMudGhlcm1hbExvY2sgPSBmYWxzZTtcbiAgICB0aGlzLm92ZXJwcmVzc3VyZSA9IGZhbHNlO1xuICAgIHRoaXMuY29vbGluZ0Zsb3cgPSAwO1xuICAgIHRoaXMuY29vbGluZ0J1ZmZlciA9IDA7XG4gICAgdGhpcy52ZW50aW5nQW1vdW50ID0gMDtcbiAgICB0aGlzLnZlbnRQZW5hbHR5VGltZXIgPSAwO1xuICAgIHRoaXMuZmlyZUludGVuc2l0eSA9IDAuNTU7XG4gICAgdGhpcy5jeWNsZUNvdW50ID0gMDtcbiAgICB0aGlzLnZlbnRDb3VudCA9IDA7XG4gICAgdGhpcy5sb2NrQ291bnQgPSAwO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVUaGVybW9keW5hbWljcygpO1xuICB9XG5cbiAgcHVibGljIHNob3ZlbENvYWwoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgYyA9IHRoaXMuY29uZmlnO1xuICAgIHRoaXMuZnVlbFVuaXRzICs9IDE7XG4gICAgLy8gRGltaW5pc2hpbmcgdGhlcm1hbCBib29zdCBhcyB3ZSBuZWFyIHRIb3RNYXhcbiAgICBjb25zdCBoZWFkcm9vbSA9IE1hdGgubWF4KDAuMjUsIChjLnRIb3RNYXggLSB0aGlzLnRIb3QpIC8gKGMudEhvdE1heCAtIGMudEhvdE1pbikpO1xuICAgIHRoaXMudEhvdCA9IE1hdGgubWluKGMudEhvdE1heCwgdGhpcy50SG90ICsgYy5mdWVsSGVhdEJvb3N0ICogKDAuNTUgKyAwLjU1ICogaGVhZHJvb20pKTtcbiAgICB0aGlzLnByZXNzdXJlID0gTWF0aC5taW4oXG4gICAgICBjLmJsb3dvZmZQcmVzc3VyZSArIDAuNixcbiAgICAgIHRoaXMucHJlc3N1cmUgKyBjLmZ1ZWxQcmVzc3VyZUJvb3N0XG4gICAgKTtcbiAgICB0aGlzLmZpcmVJbnRlbnNpdHkgPSBNYXRoLm1pbigxLCB0aGlzLmZpcmVJbnRlbnNpdHkgKyAwLjQyKTtcbiAgICB0aGlzLnJlY29tcHV0ZVRoZXJtb2R5bmFtaWNzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcHVtcENvb2xhbnQoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5jb29saW5nQnVmZmVyID0gTWF0aC5taW4oMi4yLCB0aGlzLmNvb2xpbmdCdWZmZXIgKyAwLjk1KTtcbiAgICB0aGlzLmNvb2xpbmdGbG93ID0gMS4wO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHZlbnRTdGVhbSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBjID0gdGhpcy5jb25maWc7XG4gICAgaWYgKHRoaXMucHJlc3N1cmUgPD0gMS44KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWF4KDEuNSwgdGhpcy5wcmVzc3VyZSAtIGMudmVudFByZXNzdXJlRHJvcCk7XG4gICAgLy8gVmVudGluZyByZWxlYXNlcyBwcmVzc3VyZSBzYWZlbHkgYXQgdGhlIGNvc3Qgb2YgaW1tZWRpYXRlIG1vbWVudHVtICYgd29yayB0ZW1wb1xuICAgIHRoaXMucnBtID0gTWF0aC5tYXgoMCwgdGhpcy5ycG0gKiBjLnZlbnRScG1GYWN0b3IpO1xuICAgIHRoaXMudEhvdCA9IE1hdGgubWF4KGMudEhvdE1pbiwgdGhpcy50SG90IC0gMTQpO1xuICAgIHRoaXMudmVudGluZ0Ftb3VudCA9IDEuMDtcbiAgICB0aGlzLnZlbnRQZW5hbHR5VGltZXIgPSAxLjY7XG4gICAgdGhpcy52ZW50Q291bnQgKz0gMTtcbiAgICB0aGlzLnJlY29tcHV0ZVRoZXJtb2R5bmFtaWNzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyLCBhZHZhbmNlVGltZXIgPSB0cnVlKTogYm9vbGVhbiB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuICAgIGlmIChjbGFtcGVkRHQgPD0gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuY29uZmlnO1xuICAgIGlmIChhZHZhbmNlVGltZXIpIHtcbiAgICAgIHRoaXMuZWxhcHNlZCArPSBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIFZpc3VhbCAmIGFjdGlvbiBkZWNheSB0aW1lcnNcbiAgICB0aGlzLmZpcmVJbnRlbnNpdHkgPSBNYXRoLm1heChcbiAgICAgIE1hdGgubWF4KDAuMTUsICh0aGlzLnRIb3QgLSBjLnRIb3RNaW4pIC8gKGMudEhvdE1heCAtIGMudEhvdE1pbikgKiAwLjcyKSxcbiAgICAgIHRoaXMuZmlyZUludGVuc2l0eSAtIGNsYW1wZWREdCAqIDAuMzhcbiAgICApO1xuICAgIHRoaXMudmVudGluZ0Ftb3VudCA9IE1hdGgubWF4KDAsIHRoaXMudmVudGluZ0Ftb3VudCAtIGNsYW1wZWREdCAqIDEuNik7XG4gICAgdGhpcy52ZW50UGVuYWx0eVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy52ZW50UGVuYWx0eVRpbWVyIC0gY2xhbXBlZER0KTtcblxuICAgIC8vIENvb2xpbmcgd2F0ZXIgY2lyY3VsYXRpb25cbiAgICBpZiAodGhpcy5jb29saW5nQnVmZmVyID4gMCkge1xuICAgICAgY29uc3QgYWN0aXZlQ29vbCA9IE1hdGgubWluKHRoaXMuY29vbGluZ0J1ZmZlciwgY2xhbXBlZER0KTtcbiAgICAgIHRoaXMuY29vbGluZ0J1ZmZlciA9IE1hdGgubWF4KDAsIHRoaXMuY29vbGluZ0J1ZmZlciAtIGNsYW1wZWREdCk7XG4gICAgICB0aGlzLmNvb2xpbmdGbG93ID0gTWF0aC5taW4oMSwgMC4zNSArIHRoaXMuY29vbGluZ0J1ZmZlciAqIDAuNjUpO1xuICAgICAgLy8gU3Ryb25nZXIgY29vbGluZyBlZmZlY3Qgd2hlbiBjb25kZW5zZXIgaXMgd2FybWVyIHRoYW4gY29sZCByaXZlciBpbnRha2VcbiAgICAgIGNvbnN0IGNvb2xEZWx0YSA9IE1hdGgubWF4KDAuMzUsICh0aGlzLnRDb2xkIC0gYy50Q29sZE1pbikgLyA5MCk7XG4gICAgICB0aGlzLnRDb2xkID0gTWF0aC5tYXgoYy50Q29sZE1pbiwgdGhpcy50Q29sZCAtIGMuY29vbFB1bXBQb3dlciAqIGNvb2xEZWx0YSAqIGFjdGl2ZUNvb2wpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvb2xpbmdGbG93ID0gTWF0aC5tYXgoMCwgdGhpcy5jb29saW5nRmxvdyAtIGNsYW1wZWREdCAqIDIuNSk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgVGhlcm1hbCBMb2NrIHRocmVzaG9sZFxuICAgIGlmICghdGhpcy50aGVybWFsTG9jayAmJiB0aGlzLnRDb2xkID49IGMudENvbGRMb2NrKSB7XG4gICAgICB0aGlzLnRoZXJtYWxMb2NrID0gdHJ1ZTtcbiAgICAgIHRoaXMubG9ja0NvdW50ICs9IDE7XG4gICAgICB0aGlzLm9uVGhlcm1hbExvY2tTdGFydD8uKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnRoZXJtYWxMb2NrICYmIHRoaXMudENvbGQgPD0gYy50Q29sZFJlY292ZXIpIHtcbiAgICAgIHRoaXMudGhlcm1hbExvY2sgPSBmYWxzZTtcbiAgICAgIHRoaXMub25UaGVybWFsTG9ja0NsZWFyPy4oKTtcbiAgICB9XG5cbiAgICAvLyBIb3QgYm9pbGVyIHRoZXJtYWwgbG9zcyAoYW1iaWVudCArIHN0ZWFtIGV4dHJhY3Rpb24gd2hlbiBydW5uaW5nKVxuICAgIGNvbnN0IHJ1bm5pbmdGYWN0b3IgPSB0aGlzLnRoZXJtYWxMb2NrID8gMC4xNSA6IE1hdGgubWF4KDAuMjUsIHRoaXMucnBtIC8gYy5tYXhScG0pO1xuICAgIGNvbnN0IGhvdERyYWluID0gYy5hbWJpZW50SG90RGVjYXkgKiAoMC40NSArIDAuNzUgKiBydW5uaW5nRmFjdG9yKTtcbiAgICB0aGlzLnRIb3QgPSBNYXRoLm1heChjLnRIb3RNaW4sIHRoaXMudEhvdCAtIGhvdERyYWluICogY2xhbXBlZER0KTtcblxuICAgIC8vIEJvaWxlciBwcmVzc3VyZSBlcXVpbGlicml1bSBkcml2ZW4gYnkgVF9ob3QgbWludXMgc3RlYW0gY29uc3VtZWQgYnkgcGlzdG9uXG4gICAgY29uc3QgdGFyZ2V0UHJlc3N1cmUgPVxuICAgICAgMS42ICtcbiAgICAgICgodGhpcy50SG90IC0gYy50SG90TWluKSAvIChjLnRIb3RNYXggLSBjLnRIb3RNaW4pKSAqIChjLm1heFNhZmVQcmVzc3VyZSAqIDEuMTIpO1xuICAgIGNvbnN0IHByZXNzdXJlUmF0ZSA9IHRoaXMudGhlcm1hbExvY2sgPyAwLjU1IDogMC43NTtcbiAgICB0aGlzLnByZXNzdXJlICs9ICh0YXJnZXRQcmVzc3VyZSAtIHRoaXMucHJlc3N1cmUpICogcHJlc3N1cmVSYXRlICogY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLnRoZXJtYWxMb2NrICYmIHRoaXMudEhvdCA+IGMudEhvdE1pbiArIDYwKSB7XG4gICAgICAvLyBUcmFwcGVkIHN0ZWFtIGJ1aWxkcyBwcmVzc3VyZSBzbGlnaHRseSB3aGVuIHN0YWxsZWQgYW5kIGhvdFxuICAgICAgdGhpcy5wcmVzc3VyZSArPSAwLjM4ICogY2xhbXBlZER0O1xuICAgIH1cblxuICAgIC8vIEVtZXJnZW5jeSBvdmVycHJlc3N1cmUgYmxvd29mZiBzYWZlZ3VhcmRcbiAgICB0aGlzLm92ZXJwcmVzc3VyZSA9IHRoaXMucHJlc3N1cmUgPj0gYy5tYXhTYWZlUHJlc3N1cmUgKiAwLjg4O1xuICAgIGlmICh0aGlzLnByZXNzdXJlID49IGMuYmxvd29mZlByZXNzdXJlKSB7XG4gICAgICB0aGlzLnByZXNzdXJlID0gYy5tYXhTYWZlUHJlc3N1cmUgKiAwLjc4O1xuICAgICAgdGhpcy5ycG0gKj0gMC40NTtcbiAgICAgIHRoaXMudmVudGluZ0Ftb3VudCA9IDEuMDtcbiAgICAgIHRoaXMudmVudFBlbmFsdHlUaW1lciA9IDIuMDtcbiAgICAgIHRoaXMub25FbWVyZ2VuY3lCbG93b2ZmPy4oKTtcbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIGVmZmljaWVuY3kgJiB0YXJnZXQgUlBNXG4gICAgdGhpcy5yZWNvbXB1dGVUaGVybW9keW5hbWljcygpO1xuXG4gICAgY29uc3QgZGVsdGFUID0gTWF0aC5tYXgoMCwgdGhpcy50SG90IC0gdGhpcy50Q29sZCk7XG4gICAgaWYgKHRoaXMudGhlcm1hbExvY2sgfHwgZGVsdGFUIDwgNDUgfHwgdGhpcy5wcmVzc3VyZSA8IDIuMCkge1xuICAgICAgLy8gU3RhbGxlZCFcbiAgICAgIHRoaXMucnBtID0gTWF0aC5tYXgoMCwgdGhpcy5ycG0gLSAxNDAgKiBjbGFtcGVkRHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBwcmVzc3VyZURyaXZlID0gTWF0aC5taW4oMS4xNSwgKHRoaXMucHJlc3N1cmUgLSAxLjUpIC8gKGMub3B0aW1hbFByZXNzdXJlTWF4IC0gMS41KSk7XG4gICAgICBjb25zdCB0aGVybWFsRHJpdmUgPSBNYXRoLm1pbigxLjAsIGRlbHRhVCAvIDMyMCk7XG4gICAgICBjb25zdCB2ZW50RHJhZyA9IHRoaXMudmVudFBlbmFsdHlUaW1lciA+IDAgPyAwLjc2IDogMS4wO1xuICAgICAgY29uc3QgdGFyZ2V0UnBtID0gYy5tYXhScG0gKiBwcmVzc3VyZURyaXZlICogdGhlcm1hbERyaXZlICogdmVudERyYWc7XG4gICAgICBjb25zdCBhY2NlbCA9IHRhcmdldFJwbSA+IHRoaXMucnBtID8gMS44IDogMi42O1xuICAgICAgdGhpcy5ycG0gKz0gKHRhcmdldFJwbSAtIHRoaXMucnBtKSAqIGFjY2VsICogY2xhbXBlZER0O1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgY3JhbmsgYW5nbGUgYW5kIGhhcnZlc3QgbWVjaGFuaWNhbCB3b3JrXG4gICAgY29uc3QgcHJldkFuZ2xlID0gdGhpcy5jcmFua0FuZ2xlO1xuICAgIGNvbnN0IHJhZFBlclNlYyA9ICh0aGlzLnJwbSAvIDYwKSAqIE1hdGguUEkgKiAyO1xuICAgIHRoaXMuY3JhbmtBbmdsZSA9ICh0aGlzLmNyYW5rQW5nbGUgKyByYWRQZXJTZWMgKiBjbGFtcGVkRHQpICUgKE1hdGguUEkgKiAyKTtcblxuICAgIC8vIERldGVjdCB0b3AtZGVhZC1jZW50ZXIgcG93ZXIgc3Ryb2tlIGNyb3NzaW5nXG4gICAgaWYgKCF0aGlzLnRoZXJtYWxMb2NrICYmIHRoaXMucnBtID4gMTIgJiYgdGhpcy5jcmFua0FuZ2xlIDwgcHJldkFuZ2xlKSB7XG4gICAgICB0aGlzLmN5Y2xlQ291bnQgKz0gMTtcbiAgICAgIHRoaXMub25DeWNsZVN0cm9rZT8uKCk7XG4gICAgfVxuXG4gICAgLy8gQ29udGludW91cyB3b3JrIGludGVncmF0aW9uIHByb3BvcnRpb25hbCB0byBSUE0gKiBlbmNsb3NlZCBQLVYgbG9vcCBhcmVhXG4gICAgY29uc3QgY3ljbGVzUGVyU2VjID0gdGhpcy5ycG0gLyA2MDtcbiAgICBpZiAoIXRoaXMudGhlcm1hbExvY2sgJiYgY3ljbGVzUGVyU2VjID4gMC4wNSkge1xuICAgICAgY29uc3Qgd29ya0RlbHRhID0gdGhpcy5jeWNsZVdvcmtLSiAqIGN5Y2xlc1BlclNlYyAqIGNsYW1wZWREdDtcbiAgICAgIHRoaXMucG93ZXJLVyA9IHRoaXMuY3ljbGVXb3JrS0ogKiBjeWNsZXNQZXJTZWM7XG4gICAgICB0aGlzLnRvdGFsV29ya0tKICs9IHdvcmtEZWx0YTtcblxuICAgICAgLy8gU2Vjb25kIExhdzogUmVqZWN0ZWQgd2FzdGUgaGVhdCBRX291dCA9IFcgKiAoMSAtIGV0YSkgLyBldGEgd2FybXMgdGhlIGNvbGQgY29uZGVuc2VyIVxuICAgICAgY29uc3QgZWZmID0gTWF0aC5tYXgoMC4wOCwgdGhpcy5hY3R1YWxFZmZpY2llbmN5KTtcbiAgICAgIGNvbnN0IHdhc3RlUmF0aW8gPSBNYXRoLm1pbig0LjUsICgxIC0gZWZmKSAvIGVmZik7XG4gICAgICBjb25zdCB3YXN0ZUhlYXQgPVxuICAgICAgICBjLndhc3RlSGVhdFJhdGUgKiAoMC4zNSArIDAuNjUgKiAodGhpcy5ycG0gLyBjLm1heFJwbSkpICogKDAuNjUgKyAwLjE0ICogd2FzdGVSYXRpbyk7XG4gICAgICB0aGlzLnRDb2xkID0gTWF0aC5taW4oYy50Q29sZE1heCwgdGhpcy50Q29sZCArIHdhc3RlSGVhdCAqIGNsYW1wZWREdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucG93ZXJLVyA9IDA7XG4gICAgICAvLyBFdmVuIHdoZW4gc3RhbGxlZCwgcmVzaWR1YWwgaG90IHN0ZWFtIHNsb3dseSBjcmVlcHMgaGVhdCBpbnRvIGNvbmRlbnNlciB1bmxlc3MgY29vbGVkXG4gICAgICBpZiAodGhpcy50SG90ID4gdGhpcy50Q29sZCArIDgwICYmIHRoaXMuY29vbGluZ0J1ZmZlciA8PSAwKSB7XG4gICAgICAgIHRoaXMudENvbGQgPSBNYXRoLm1pbihjLnRDb2xkTWF4LCB0aGlzLnRDb2xkICsgMS44ICogY2xhbXBlZER0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2NvcmU6IHJld2FyZHMgdG90YWwgbWVjaGFuaWNhbCB3b3JrIEFORCBoaWdoIHdvcmstcGVyLWZ1ZWwgZWZmaWNpZW5jeVxuICAgIGNvbnN0IHdwZiA9IHRoaXMuZ2V0V29ya1BlckZ1ZWwoKTtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5yb3VuZCh0aGlzLnRvdGFsV29ya0tKICogMTAgKyB3cGYgKiAxOCk7XG5cbiAgICAvLyBSZWZyZXNoIGN1cnJlbnQgUC1WIHBvaW50IG9uIGxvb3BcbiAgICB0aGlzLmN1cnJlbnRQViA9IHRoaXMuc2FtcGxlUFZQb2ludCh0aGlzLmNyYW5rQW5nbGUpO1xuXG4gICAgcmV0dXJuIGFkdmFuY2VUaW1lciAmJiB0aGlzLnRpbWVSZW1haW5pbmcgPD0gMDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRXb3JrUGVyRnVlbCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnRvdGFsV29ya0tKIC8gTWF0aC5tYXgoMSwgdGhpcy5mdWVsVW5pdHMpO1xuICB9XG5cbiAgcHJpdmF0ZSBzYW1wbGVQVlBvaW50KGFuZ2xlOiBudW1iZXIpOiBQVlBvaW50IHtcbiAgICBjb25zdCBjID0gdGhpcy5jb25maWc7XG4gICAgY29uc3Qgbm9ybVYgPSAwLjUgKiAoMSAtIE1hdGguY29zKGFuZ2xlKSk7IC8vIDAgYXQgVERDICgwKSwgMSBhdCBCREMgKHBpKVxuICAgIGNvbnN0IHYgPSBWX01JTiArIChWX01BWCAtIFZfTUlOKSAqIG5vcm1WO1xuXG4gICAgLy8gQ29uZGVuc2VyIGJhY2stcHJlc3N1cmUgcmlzZXMgc2hhcnBseSB3aXRoIFRfY29sZFxuICAgIGNvbnN0IGNvbGROb3JtID0gTWF0aC5tYXgoMCwgKHRoaXMudENvbGQgLSBjLnRDb2xkTWluKSAvIChjLnRDb2xkTWF4IC0gYy50Q29sZE1pbikpO1xuICAgIGNvbnN0IHBMb3cgPSAxLjAgKyBjb2xkTm9ybSAqICh0aGlzLnRoZXJtYWxMb2NrID8gNC44IDogMy4yKTtcblxuICAgIC8vIFBlYWsgaW50YWtlIHByZXNzdXJlIGRyaXZlbiBieSBib2lsZXIgcHJlc3N1cmUsIGNvbGxhcHNlZCBkdXJpbmcgdGhlcm1hbCBsb2NrXG4gICAgY29uc3QgZWZmZWN0aXZlSGlnaCA9IHRoaXMudGhlcm1hbExvY2tcbiAgICAgID8gcExvdyArIDAuMzVcbiAgICAgIDogTWF0aC5tYXgocExvdyArIDAuNCwgdGhpcy5wcmVzc3VyZSk7XG5cbiAgICBjb25zdCBnYW1tYSA9IDEuMzI7XG4gICAgbGV0IHA6IG51bWJlcjtcblxuICAgIGlmIChhbmdsZSA8PSBNYXRoLlBJKSB7XG4gICAgICAvLyBFeHBhbnNpb24gc3Ryb2tlICgwIC0+IHBpKTogaXNvYmFyaWMgc3RlYW0gYWRtaXNzaW9uIHVwIHRvIGN1dG9mZiwgdGhlbiBwb2x5dHJvcGljIGV4cGFuc2lvblxuICAgICAgY29uc3QgY3V0b2ZmID0gMC4zMjtcbiAgICAgIGlmIChub3JtViA8PSBjdXRvZmYpIHtcbiAgICAgICAgLy8gQWRtaXNzaW9uIGZyb20gYm9pbGVyIGF0IGhpZ2ggcHJlc3N1cmUgKHNtb290aCBzaG91bGRlcilcbiAgICAgICAgcCA9IGVmZmVjdGl2ZUhpZ2ggLSAwLjE1ICogKG5vcm1WIC8gY3V0b2ZmKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFBvbHl0cm9waWMgZXhwYW5zaW9uIFAgKiBWXmdhbW1hID0gY29uc3QsIHRhcGVyaW5nIHRvd2FyZCBleGhhdXN0XG4gICAgICAgIGNvbnN0IHZDdXRvZmYgPSBWX01JTiArIChWX01BWCAtIFZfTUlOKSAqIGN1dG9mZjtcbiAgICAgICAgY29uc3QgZXhwYW5kZWQgPSBlZmZlY3RpdmVIaWdoICogTWF0aC5wb3codkN1dG9mZiAvIHYsIGdhbW1hKTtcbiAgICAgICAgY29uc3QgZXhoYXVzdEJsZW5kID0gTWF0aC5tYXgoMCwgKG5vcm1WIC0gMC44MikgLyAwLjE4KTtcbiAgICAgICAgcCA9IGV4cGFuZGVkICogKDEgLSBleGhhdXN0QmxlbmQpICsgKHBMb3cgKyAwLjU1KSAqIGV4aGF1c3RCbGVuZDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRXhoYXVzdCAmIGNvbXByZXNzaW9uIHJldHVybiBzdHJva2UgKHBpIC0+IDJwaSk6IG5lYXIgY29uZGVuc2VyIHByZXNzdXJlLCBzbGlnaHQgY29tcHJlc3Npb24gbmVhciBURENcbiAgICAgIGNvbnN0IGNvbXByZXNzaW9uVCA9IE1hdGgubWF4KDAsICgwLjIyIC0gbm9ybVYpIC8gMC4yMik7XG4gICAgICBwID0gcExvdyArIE1hdGgucG93KGNvbXByZXNzaW9uVCwgMi4yKSAqIChlZmZlY3RpdmVIaWdoIC0gcExvdykgKiAwLjcyO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICB2LFxuICAgICAgcDogTWF0aC5tYXgoMC42LCBNYXRoLm1pbihjLmJsb3dvZmZQcmVzc3VyZSArIDAuNSwgcCkpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVRoZXJtb2R5bmFtaWNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGMgPSB0aGlzLmNvbmZpZztcblxuICAgIC8vIENhcm5vdCBsaW1pdDogZXRhX0Nhcm5vdCA9IDEgLSBUX2NvbGQgLyBUX2hvdFxuICAgIGNvbnN0IHJhd0Nhcm5vdCA9IHRoaXMudEhvdCA+IHRoaXMudENvbGQgPyAxIC0gdGhpcy50Q29sZCAvIHRoaXMudEhvdCA6IDA7XG4gICAgdGhpcy5jYXJub3RFZmZpY2llbmN5ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMC44NSwgcmF3Q2Fybm90KSk7XG5cbiAgICAvLyBNZWNoYW5pY2FsICYgY3ljbGUgcXVhbGl0eSBmYWN0b3IgKHN0cmljdGx5IDwgMSBzbyBhY3R1YWxFZmZpY2llbmN5IDwgY2Fybm90RWZmaWNpZW5jeSBBTFdBWVMpXG4gICAgbGV0IG1lY2hGYWN0b3IgPSAwLjg0O1xuXG4gICAgLy8gUHJlc3N1cmUgc3dlZXQtc3BvdCBib251cy9wZW5hbHR5XG4gICAgaWYgKHRoaXMucHJlc3N1cmUgPiBjLm1heFNhZmVQcmVzc3VyZSkge1xuICAgICAgY29uc3QgZXhjZXNzID0gKHRoaXMucHJlc3N1cmUgLSBjLm1heFNhZmVQcmVzc3VyZSkgLyAoYy5ibG93b2ZmUHJlc3N1cmUgLSBjLm1heFNhZmVQcmVzc3VyZSk7XG4gICAgICBtZWNoRmFjdG9yIC09IDAuMjIgKiBNYXRoLm1pbigxLCBleGNlc3MpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5wcmVzc3VyZSA8IGMub3B0aW1hbFByZXNzdXJlTWluKSB7XG4gICAgICBjb25zdCBkZWZpY2l0ID0gKGMub3B0aW1hbFByZXNzdXJlTWluIC0gdGhpcy5wcmVzc3VyZSkgLyBjLm9wdGltYWxQcmVzc3VyZU1pbjtcbiAgICAgIG1lY2hGYWN0b3IgLT0gMC4xOCAqIE1hdGgubWluKDEsIGRlZmljaXQpO1xuICAgIH1cblxuICAgIC8vIFZlbnRpbmcgdGVtcG9yYXJpbHkgbG93ZXJzIGN5Y2xlIGVmZmljaWVuY3lcbiAgICBpZiAodGhpcy52ZW50UGVuYWx0eVRpbWVyID4gMCkge1xuICAgICAgbWVjaEZhY3RvciAtPSAwLjEyICogKHRoaXMudmVudFBlbmFsdHlUaW1lciAvIDEuNik7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGhlcm1hbExvY2spIHtcbiAgICAgIG1lY2hGYWN0b3IgPSAwO1xuICAgIH1cblxuICAgIG1lY2hGYWN0b3IgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigwLjg4LCBtZWNoRmFjdG9yKSk7XG4gICAgLy8gR3VhcmFudGVlIGFjdHVhbCBlZmZpY2llbmN5IE5FVkVSIGV4Y2VlZHMgQ2Fybm90IGxpbWl0XG4gICAgdGhpcy5hY3R1YWxFZmZpY2llbmN5ID0gTWF0aC5taW4oXG4gICAgICB0aGlzLmNhcm5vdEVmZmljaWVuY3kgKiAwLjksXG4gICAgICB0aGlzLmNhcm5vdEVmZmljaWVuY3kgKiBtZWNoRmFjdG9yXG4gICAgKTtcblxuICAgIC8vIEJ1aWxkIGNsb3NlZCBQLVYgbG9vcCBhbmQgY29tcHV0ZSBleGFjdCBlbmNsb3NlZCBhcmVhIHZpYSBzaG9lbGFjZSBmb3JtdWxhXG4gICAgY29uc3QgcHRzOiBQVlBvaW50W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFBWX1NBTVBMRVM7IGkrKykge1xuICAgICAgY29uc3QgdGhldGEgPSAoaSAvIFBWX1NBTVBMRVMpICogTWF0aC5QSSAqIDI7XG4gICAgICBwdHMucHVzaCh0aGlzLnNhbXBsZVBWUG9pbnQodGhldGEpKTtcbiAgICB9XG4gICAgdGhpcy5wdkxvb3AgPSBwdHM7XG5cbiAgICBsZXQgYXJlYSA9IDA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBwdHNbaV07XG4gICAgICBjb25zdCBiID0gcHRzWyhpICsgMSkgJSBwdHMubGVuZ3RoXTtcbiAgICAgIGFyZWEgKz0gKGEudiAqIGIucCAtIGIudiAqIGEucCk7XG4gICAgfVxuICAgIC8vIENsb2Nrd2lzZSBQLVYgbG9vcCBoYXMgbmVnYXRpdmUgc2lnbmVkIGFyZWEgaW4gc3RhbmRhcmQgKFYsIFApIGNvb3JkaW5hdGVzIC0+IHRha2UgYWJzXG4gICAgY29uc3QgcmF3QmFyTGl0ZXJzID0gTWF0aC5hYnMoYXJlYSkgKiAwLjU7XG4gICAgLy8gU2NhbGUgdG8ga0ogcGVyIGN5Y2xlICgxIGJhcipMID0gMC4xIGtKLCBzY2FsZWQgZm9yIGZ1bGwgbG9jb21vdGl2ZS90dXJiaW5lIGN5bGluZGVyIGJhbmspXG4gICAgdGhpcy5jeWNsZVdvcmtLSiA9IHRoaXMudGhlcm1hbExvY2tcbiAgICAgID8gMFxuICAgICAgOiByYXdCYXJMaXRlcnMgKiAxLjQ1ICogYy5iYXNlQ3ljbGVXb3JrU2NhbGU7XG5cbiAgICB0aGlzLmN1cnJlbnRQViA9IHRoaXMuc2FtcGxlUFZQb2ludCh0aGlzLmNyYW5rQW5nbGUpO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IFRoZXJtb1NuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgZWxhcHNlZDogdGhpcy5lbGFwc2VkLFxuICAgICAgdEhvdDogdGhpcy50SG90LFxuICAgICAgdENvbGQ6IHRoaXMudENvbGQsXG4gICAgICBwcmVzc3VyZTogdGhpcy5wcmVzc3VyZSxcbiAgICAgIHJwbTogdGhpcy5ycG0sXG4gICAgICBjcmFua0FuZ2xlOiB0aGlzLmNyYW5rQW5nbGUsXG4gICAgICBwaXN0b25Ob3JtOiAwLjUgKiAoMSAtIE1hdGguY29zKHRoaXMuY3JhbmtBbmdsZSkpLFxuICAgICAgY2Fybm90RWZmaWNpZW5jeTogdGhpcy5jYXJub3RFZmZpY2llbmN5LFxuICAgICAgYWN0dWFsRWZmaWNpZW5jeTogdGhpcy5hY3R1YWxFZmZpY2llbmN5LFxuICAgICAgY3ljbGVXb3JrS0o6IHRoaXMuY3ljbGVXb3JrS0osXG4gICAgICBwb3dlcktXOiB0aGlzLnBvd2VyS1csXG4gICAgICB0b3RhbFdvcmtLSjogdGhpcy50b3RhbFdvcmtLSixcbiAgICAgIGZ1ZWxVbml0czogdGhpcy5mdWVsVW5pdHMsXG4gICAgICB3b3JrUGVyRnVlbDogdGhpcy5nZXRXb3JrUGVyRnVlbCgpLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICB0aGVybWFsTG9jazogdGhpcy50aGVybWFsTG9jayxcbiAgICAgIG92ZXJwcmVzc3VyZTogdGhpcy5vdmVycHJlc3N1cmUsXG4gICAgICBjb29saW5nRmxvdzogdGhpcy5jb29saW5nRmxvdyxcbiAgICAgIHZlbnRpbmdBbW91bnQ6IHRoaXMudmVudGluZ0Ftb3VudCxcbiAgICAgIGZpcmVJbnRlbnNpdHk6IHRoaXMuZmlyZUludGVuc2l0eSxcbiAgICAgIGN5Y2xlQ291bnQ6IHRoaXMuY3ljbGVDb3VudCxcbiAgICAgIHZlbnRDb3VudDogdGhpcy52ZW50Q291bnQsXG4gICAgICBsb2NrQ291bnQ6IHRoaXMubG9ja0NvdW50LFxuICAgICAgY3VycmVudFBWOiB7IC4uLnRoaXMuY3VycmVudFBWIH0sXG4gICAgICBwdkxvb3A6IHRoaXMucHZMb29wLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBFbmdpbmVNb2RlLCBUaGVybW9TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE1PREVfQ09ORklHUyB9IGZyb20gJy4vVGhlcm1vU2ltJztcblxuaW50ZXJmYWNlIENvYWxBcmMge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2ltcGxlUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBFbmdpbmVMYXlvdXRSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRW5naW5lUm9vbVJlbmRlcmVyIHtcbiAgcHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lO1xuICBwcml2YXRlIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2F1Z2VTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGdhdWdlTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgZ2F1Z2VWYWx1ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBzZWN0aW9uTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSByZWN0OiBFbmdpbmVMYXlvdXRSZWN0ID0geyB4OiAyMCwgeTogNzYsIHc6IDc2MCwgaDogNDgwIH07XG4gIHByaXZhdGUgY29hbEFyY3M6IENvYWxBcmNbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlczogU2ltcGxlUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHdhdGVyUGhhc2UgPSAwO1xuICBwcml2YXRlIGZsYW1lUGhhc2UgPSAwO1xuXG4gIC8vIEtleSBhbmNob3IgY29vcmRpbmF0ZXMgZm9yIFZGWCBzcGF3bmluZ1xuICBwcml2YXRlIGZpcmVib3hDZW50ZXIgPSB7IHg6IDE2MCwgeTogMzYwIH07XG4gIHByaXZhdGUgdmVudE5venpsZSA9IHsgeDogMTcwLCB5OiAxODAgfTtcbiAgcHJpdmF0ZSBjb25kZW5zZXJDZW50ZXIgPSB7IHg6IDY0MCwgeTogMzEwIH07XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4R2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuXG4gICAgY29uc3QgZ2F1Z2VUaXRsZXMgPSBbJ0JPSUxFUiBUX0hPVCcsICdQUkVTU1VSRScsICdTSU5LIFRfQ09MRCddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBpbWcgPSBzY2VuZS5hZGQuaW1hZ2UoMCwgMCwgJ2JyYXNzX2dhdWdlJykuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5nYXVnZVNwcml0ZXMucHVzaChpbWcpO1xuXG4gICAgICBjb25zdCBsYmwgPSBzY2VuZS5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZ2F1Z2VUaXRsZXNbaV0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjhlN2MyJyxcbiAgICAgICAgICBzdHJva2U6ICcjMGIwZDEyJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoMTQpO1xuICAgICAgdGhpcy5nYXVnZUxhYmVscy5wdXNoKGxibCk7XG5cbiAgICAgIGNvbnN0IHZhbCA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnLS0nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiMTYxMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgICB0aGlzLmdhdWdlVmFsdWVzLnB1c2godmFsKTtcbiAgICB9XG5cbiAgICBjb25zdCBzZWNOYW1lcyA9IFsnSE9UIEJPSUxFUicsICdQSVNUT04gJiBGTFlXSEVFTCcsICdDT0xEIENPTkRFTlNFUiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHNlY05hbWVzW2ldLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBmMTcyYWNjJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgIHRoaXMuc2VjdGlvbkxhYmVscy5wdXNoKHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRCb3VuZHMocmVjdDogRW5naW5lTGF5b3V0UmVjdCk6IHZvaWQge1xuICAgIHRoaXMucmVjdCA9IHJlY3Q7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25Db2FsVGhyb3coZnJvbVg/OiBudW1iZXIsIGZyb21ZPzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3ggPSBmcm9tWCA/PyB0aGlzLnJlY3QueCArIHRoaXMucmVjdC53ICogMC4xNDtcbiAgICBjb25zdCBzeSA9IGZyb21ZID8/IHRoaXMucmVjdC55ICsgdGhpcy5yZWN0LmggKyAyNDtcbiAgICBjb25zdCBpbWcgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLmltYWdlKHN4LCBzeSwgJ2NvYWxfY2h1bmsnKVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFNjYWxlKDAuMTQpO1xuICAgIHRoaXMuY29hbEFyY3MucHVzaCh7XG4gICAgICBzcHJpdGU6IGltZyxcbiAgICAgIHN0YXJ0WDogc3gsXG4gICAgICBzdGFydFk6IHN5LFxuICAgICAgdGFyZ2V0WDogdGhpcy5maXJlYm94Q2VudGVyLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNixcbiAgICAgIHRhcmdldFk6IHRoaXMuZmlyZWJveENlbnRlci55ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICB0OiAwLFxuICAgICAgZHVyYXRpb246IDAuMzQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TdGVhbVZlbnRCdXJzdCgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLnZlbnROb3p6bGUueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICB5OiB0aGlzLnZlbnROb3p6bGUueSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDc1LFxuICAgICAgICB2eTogLTk1IC0gTWF0aC5yYW5kb20oKSAqIDExMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiA3ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICBjb2xvcjogMHhlMmU4ZjAsXG4gICAgICAgIGFscGhhOiAwLjc4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNwYXduQ29vbGFudFNwbGFzaCgpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmNvbmRlbnNlckNlbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNTQsXG4gICAgICAgIHk6IHRoaXMuY29uZGVuc2VyQ2VudGVyLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICB2eTogLTIwIC0gTWF0aC5yYW5kb20oKSAqIDM1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuMyxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogMHgzOGJkZjgsXG4gICAgICAgIGFscGhhOiAwLjg1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUFuZERyYXcoc25hcDogVGhlcm1vU25hcHNob3QsIGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZng7XG4gICAgY29uc3QgZmcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBmZy5jbGVhcigpO1xuXG4gICAgdGhpcy5mbGFtZVBoYXNlICs9IGR0ICogKDYgKyBzbmFwLmZpcmVJbnRlbnNpdHkgKiA5KTtcbiAgICB0aGlzLndhdGVyUGhhc2UgKz0gZHQgKiAoMi41ICsgc25hcC5jb29saW5nRmxvdyAqIDEwKTtcblxuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5yZWN0O1xuICAgIGNvbnN0IGlzR2VvID0gc25hcC5tb2RlID09PSAnZ2VvdGhlcm1hbCc7XG4gICAgY29uc3QgY2ZnID0gTU9ERV9DT05GSUdTW3NuYXAubW9kZV07XG5cbiAgICAvLyBTdWJ0bGUgZGFyayBjdXRhd2F5IGJhY2tpbmcgZnJhbWUgc28gbWFjaGluZXJ5IHBvcHMgY3Jpc3BseSBvdmVyIGJhY2tkcm9wXG4gICAgZy5maWxsU3R5bGUoMHgwYjBmMTcsIDAuNzIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIDE0KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGlzR2VvID8gMHg0NzU1NjkgOiAweDkyNjIyYiwgMC45Mik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxNCk7XG5cbiAgICAvLyBUb3AgQnJhc3MgR2F1Z2VzIHJvd1xuICAgIGNvbnN0IGdhdWdlUmFkaXVzID0gTWF0aC5tYXgoMjgsIE1hdGgubWluKDQ0LCBoICogMC4xMTUsIHcgKiAwLjA2OCkpO1xuICAgIGNvbnN0IGdhdWdlWSA9IHkgKyBnYXVnZVJhZGl1cyArIDE0O1xuICAgIGNvbnN0IGdhdWdlWHMgPSBbeCArIHcgKiAwLjE4LCB4ICsgdyAqIDAuNSwgeCArIHcgKiAwLjgyXTtcblxuICAgIGNvbnN0IHRIb3ROb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICAoc25hcC50SG90IC0gY2ZnLnRIb3RNaW4pIC8gKGNmZy50SG90TWF4IC0gY2ZnLnRIb3RNaW4pLFxuICAgICAgMCxcbiAgICAgIDFcbiAgICApO1xuICAgIGNvbnN0IHBOb3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5wcmVzc3VyZSAvIGNmZy5ibG93b2ZmUHJlc3N1cmUsIDAsIDEpO1xuICAgIGNvbnN0IHRDb2xkTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgKHNuYXAudENvbGQgLSBjZmcudENvbGRNaW4pIC8gKGNmZy50Q29sZE1heCAtIGNmZy50Q29sZE1pbiksXG4gICAgICAwLFxuICAgICAgMVxuICAgICk7XG5cbiAgICB0aGlzLmRyYXdHYXVnZShcbiAgICAgIDAsXG4gICAgICBnYXVnZVhzWzBdLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgZ2F1Z2VSYWRpdXMsXG4gICAgICB0SG90Tm9ybSxcbiAgICAgIGAke01hdGgucm91bmQoc25hcC50SG90KX1LYCxcbiAgICAgIDB4Zjk3MzE2LFxuICAgICAgZmFsc2UsXG4gICAgICBnXG4gICAgKTtcbiAgICB0aGlzLmRyYXdHYXVnZShcbiAgICAgIDEsXG4gICAgICBnYXVnZVhzWzFdLFxuICAgICAgZ2F1Z2VZLFxuICAgICAgZ2F1Z2VSYWRpdXMsXG4gICAgICBwTm9ybSxcbiAgICAgIGAke3NuYXAucHJlc3N1cmUudG9GaXhlZCgxKX1iYCxcbiAgICAgIHNuYXAub3ZlcnByZXNzdXJlID8gMHhlZjQ0NDQgOiAweDIyYzU1ZSxcbiAgICAgIHNuYXAub3ZlcnByZXNzdXJlLFxuICAgICAgZ1xuICAgICk7XG4gICAgdGhpcy5kcmF3R2F1Z2UoXG4gICAgICAyLFxuICAgICAgZ2F1Z2VYc1syXSxcbiAgICAgIGdhdWdlWSxcbiAgICAgIGdhdWdlUmFkaXVzLFxuICAgICAgdENvbGROb3JtLFxuICAgICAgYCR7TWF0aC5yb3VuZChzbmFwLnRDb2xkKX1LYCxcbiAgICAgIHNuYXAudGhlcm1hbExvY2sgPyAweGVmNDQ0NCA6IDB4MzhiZGY4LFxuICAgICAgc25hcC50aGVybWFsTG9jayxcbiAgICAgIGdcbiAgICApO1xuXG4gICAgLy8gTWFjaGluZXJ5IGN1dGF3YXkgYmFuZCBiZW5lYXRoIGdhdWdlc1xuICAgIGNvbnN0IG1hY2hUb3AgPSBnYXVnZVkgKyBnYXVnZVJhZGl1cyArIDI0O1xuICAgIGNvbnN0IG1hY2hIID0gTWF0aC5tYXgoMTIwLCB5ICsgaCAtIG1hY2hUb3AgLSAyMik7XG4gICAgY29uc3QgbWFjaE1pZFkgPSBtYWNoVG9wICsgbWFjaEggKiAwLjUyO1xuXG4gICAgLy8gMS4gSE9UIEJPSUxFUiAmIEZJUkVCT1ggKExlZnQgfjI3JSBvZiBiYXkpXG4gICAgY29uc3QgYm9pbGVyVyA9IHcgKiAwLjI0O1xuICAgIGNvbnN0IGJvaWxlckggPSBtYWNoSCAqIDAuODQ7XG4gICAgY29uc3QgYm9pbGVyWCA9IHggKyB3ICogMC4wNDtcbiAgICBjb25zdCBib2lsZXJZID0gbWFjaFRvcCArIChtYWNoSCAtIGJvaWxlckgpICogMC41O1xuICAgIHRoaXMuZHJhd0JvaWxlcihnLCBib2lsZXJYLCBib2lsZXJZLCBib2lsZXJXLCBib2lsZXJILCBzbmFwLCBpc0dlbyk7XG5cbiAgICAvLyAyLiBDT0xEIENPTkRFTlNFUiAoUmlnaHQgfjI0JSBvZiBiYXkpXG4gICAgY29uc3QgY29uZFcgPSB3ICogMC4yMjtcbiAgICBjb25zdCBjb25kSCA9IG1hY2hIICogMC44MjtcbiAgICBjb25zdCBjb25kWCA9IHggKyB3IC0gY29uZFcgLSB3ICogMC4wNDtcbiAgICBjb25zdCBjb25kWSA9IG1hY2hUb3AgKyAobWFjaEggLSBjb25kSCkgKiAwLjU7XG4gICAgdGhpcy5kcmF3Q29uZGVuc2VyKGcsIGNvbmRYLCBjb25kWSwgY29uZFcsIGNvbmRILCBzbmFwLCBpc0dlbyk7XG5cbiAgICAvLyAzLiBDT05ORUNUSU5HIFBJUEVTIChCb2lsZXIgLT4gQ3lsaW5kZXIgLT4gQ29uZGVuc2VyKVxuICAgIGNvbnN0IGN5bExlZnRYID0gYm9pbGVyWCArIGJvaWxlclcgKyB3ICogMC4wMzU7XG4gICAgY29uc3QgY3lsVyA9IHcgKiAwLjE5O1xuICAgIGNvbnN0IGN5bEggPSBNYXRoLm1pbihtYWNoSCAqIDAuNDQsIDg2KTtcbiAgICBjb25zdCBjeWxZID0gbWFjaE1pZFkgLSBjeWxIICogMC41O1xuXG4gICAgLy8gSGlnaC1wcmVzc3VyZSBob3Qgc3RlYW0gcGlwZSAoQm9pbGVyIC0+IEN5bGluZGVyKVxuICAgIGcubGluZVN0eWxlKDEyLCAweDMzNDE1NSwgMSk7XG4gICAgZy5saW5lQmV0d2Vlbihib2lsZXJYICsgYm9pbGVyVyAtIDIsIGN5bFkgKyBjeWxIICogMC4zNSwgY3lsTGVmdFggKyA0LCBjeWxZICsgY3lsSCAqIDAuMzUpO1xuICAgIGcubGluZVN0eWxlKDYsIHNuYXAudGhlcm1hbExvY2sgPyAweDY0NzQ4YiA6IDB4ZjU5ZTBiLCAwLjg1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGJvaWxlclggKyBib2lsZXJXIC0gMiwgY3lsWSArIGN5bEggKiAwLjM1LCBjeWxMZWZ0WCArIDQsIGN5bFkgKyBjeWxIICogMC4zNSk7XG5cbiAgICAvLyBFeGhhdXN0IHN0ZWFtIHBpcGUgKEN5bGluZGVyIGJvdHRvbSAtPiBDb25kZW5zZXIpXG4gICAgY29uc3QgZXhoYXVzdFkgPSBjeWxZICsgY3lsSCArIDE2O1xuICAgIGcubGluZVN0eWxlKDEwLCAweDMzNDE1NSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhjeWxMZWZ0WCArIGN5bFcgKiAwLjM1LCBjeWxZICsgY3lsSCk7XG4gICAgZy5saW5lVG8oY3lsTGVmdFggKyBjeWxXICogMC4zNSwgZXhoYXVzdFkpO1xuICAgIGcubGluZVRvKGNvbmRYICsgNCwgZXhoYXVzdFkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIGcubGluZVN0eWxlKDQsIHNuYXAudGhlcm1hbExvY2sgPyAweGVmNDQ0NCA6IDB4OTRhM2I4LCAwLjg1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGN5bExlZnRYICsgY3lsVyAqIDAuMzUsIGN5bFkgKyBjeWxIKTtcbiAgICBnLmxpbmVUbyhjeWxMZWZ0WCArIGN5bFcgKiAwLjM1LCBleGhhdXN0WSk7XG4gICAgZy5saW5lVG8oY29uZFggKyA0LCBleGhhdXN0WSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyA0LiBQSVNUT04gQ1lMSU5ERVIsIENPTk5FQ1RJTkcgUk9EICYgRkxZV0hFRUwgKENlbnRlcilcbiAgICBjb25zdCB3aGVlbFIgPSBNYXRoLm1pbihtYWNoSCAqIDAuMzQsIHcgKiAwLjA5NSwgNjgpO1xuICAgIGNvbnN0IHdoZWVsWCA9IE1hdGgubWluKGNvbmRYIC0gd2hlZWxSIC0gMTYsIGN5bExlZnRYICsgY3lsVyArIHdoZWVsUiAqIDEuNDUpO1xuICAgIGNvbnN0IHdoZWVsWSA9IG1hY2hNaWRZO1xuICAgIHRoaXMuZHJhd1Bpc3RvbkFuZEZseXdoZWVsKFxuICAgICAgZyxcbiAgICAgIGN5bExlZnRYLFxuICAgICAgY3lsWSxcbiAgICAgIGN5bFcsXG4gICAgICBjeWxILFxuICAgICAgd2hlZWxYLFxuICAgICAgd2hlZWxZLFxuICAgICAgd2hlZWxSLFxuICAgICAgc25hcCxcbiAgICAgIGlzR2VvXG4gICAgKTtcblxuICAgIC8vIFNlY3Rpb24gbGFiZWxzIGFsb25nIGJvdHRvbSBvZiBtYWNoaW5lcnkgYmF5XG4gICAgY29uc3QgbGFiZWxZID0geSArIGggLSAxMztcbiAgICBjb25zdCBsYWJlbEZvbnQgPSB3IDwgNTQwID8gJzEwcHgnIDogJzEycHgnO1xuICAgIHRoaXMuc2VjdGlvbkxhYmVsc1swXVxuICAgICAgLnNldEZvbnRTaXplKGxhYmVsRm9udClcbiAgICAgIC5zZXRUZXh0KGlzR2VvID8gJ0dFT1RIRVJNQUwgQ09SRScgOiAnSE9UIEJPSUxFUicpXG4gICAgICAuc2V0UG9zaXRpb24oYm9pbGVyWCArIGJvaWxlclcgKiAwLjUsIGxhYmVsWSk7XG4gICAgdGhpcy5zZWN0aW9uTGFiZWxzWzFdXG4gICAgICAuc2V0Rm9udFNpemUobGFiZWxGb250KVxuICAgICAgLnNldFRleHQoaXNHZW8gPyAnVFVSQklORSBQSVNUT04nIDogJ1BJU1RPTiAmIEZMWVdIRUVMJylcbiAgICAgIC5zZXRQb3NpdGlvbigoY3lsTGVmdFggKyB3aGVlbFggKyB3aGVlbFIgKiAwLjQpICogMC41LCBsYWJlbFkpO1xuICAgIHRoaXMuc2VjdGlvbkxhYmVsc1syXVxuICAgICAgLnNldEZvbnRTaXplKGxhYmVsRm9udClcbiAgICAgIC5zZXRUZXh0KCdDT0xEIENPTkRFTlNFUicpXG4gICAgICAuc2V0UG9zaXRpb24oY29uZFggKyBjb25kVyAqIDAuNSwgbGFiZWxZKTtcblxuICAgIC8vIEFtYmllbnQgZW1iZXJzIHdoZW4gZmlyZWJveCBpcyBob3RcbiAgICBpZiAoc25hcC5maXJlSW50ZW5zaXR5ID4gMC4zNSAmJiBNYXRoLnJhbmRvbSgpIDwgc25hcC5maXJlSW50ZW5zaXR5ICogMC40NSkge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMuZmlyZWJveENlbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogKGJvaWxlclcgKiAwLjUpLFxuICAgICAgICB5OiB0aGlzLmZpcmVib3hDZW50ZXIueSArIDgsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IC0yOCAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiAyLjIgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBjb2xvcjogTWF0aC5yYW5kb20oKSA8IDAuNSA/IDB4ZmJiZjI0IDogMHhmOTczMTYsXG4gICAgICAgIGFscGhhOiAwLjksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBDb250aW51b3VzIHN0ZWFtIHdpc3Agd2hlbiB2ZW50aW5nXG4gICAgaWYgKHNuYXAudmVudGluZ0Ftb3VudCA+IDAuMTUgJiYgTWF0aC5yYW5kb20oKSA8IDAuNykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHRoaXMudmVudE5venpsZS54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgICAgeTogdGhpcy52ZW50Tm96emxlLnksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNSxcbiAgICAgICAgdnk6IC04MCAtIE1hdGgucmFuZG9tKCkgKiA2MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSxcbiAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgICBjb2xvcjogMHhmMWY1ZjksXG4gICAgICAgIGFscGhhOiAwLjY1ICogc25hcC52ZW50aW5nQW1vdW50LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZseWluZyBjb2FsIGFyY3MgJiBwYXJ0aWNsZXNcbiAgICB0aGlzLnVwZGF0ZUNvYWxBcmNzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVBhcnRpY2xlcyhkdCwgZmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2F1Z2UoXG4gICAgaWR4OiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHJhZGl1czogbnVtYmVyLFxuICAgIG5vcm1WYWx1ZTogbnVtYmVyLFxuICAgIHZhbHVlVGV4dDogc3RyaW5nLFxuICAgIGFyY0NvbG9yOiBudW1iZXIsXG4gICAgYWxlcnRGbGFzaDogYm9vbGVhbixcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3NcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgaW1nID0gdGhpcy5nYXVnZVNwcml0ZXNbaWR4XTtcbiAgICBjb25zdCBzY2FsZSA9IChyYWRpdXMgKiAyKSAvIDI1NjtcbiAgICBpbWcuc2V0UG9zaXRpb24oY3gsIGN5KS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAvLyBDb2xvcmVkIHN0YXR1cyBhcmMgb24gaW5uZXIgcGFyY2htZW50IHJpbVxuICAgIGNvbnN0IHN0YXJ0UmFkID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMTM1KTtcbiAgICBjb25zdCBzd2VlcFJhZCA9IFBoYXNlci5NYXRoLkRlZ1RvUmFkKDI3MCk7XG4gICAgY29uc3QgdmFsUmFkID0gc3RhcnRSYWQgKyBzd2VlcFJhZCAqIG5vcm1WYWx1ZTtcblxuICAgIGNvbnN0IGlubmVyUiA9IHJhZGl1cyAqIDAuNjQ7XG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMywgcmFkaXVzICogMC4xMSksIGFyY0NvbG9yLCBhbGVydEZsYXNoID8gMC45NSA6IDAuNzIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGN5LCBpbm5lclIsIHN0YXJ0UmFkLCB2YWxSYWQsIGZhbHNlKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFuaW1hdGVkIGRpYWwgbmVlZGxlXG4gICAgY29uc3QgbmVlZGxlTGVuID0gcmFkaXVzICogMC41ODtcbiAgICBjb25zdCBueCA9IGN4ICsgTWF0aC5jb3ModmFsUmFkKSAqIG5lZWRsZUxlbjtcbiAgICBjb25zdCBueSA9IGN5ICsgTWF0aC5zaW4odmFsUmFkKSAqIG5lZWRsZUxlbjtcbiAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZShNYXRoLm1heCgyLjIsIHJhZGl1cyAqIDAuMDc1KSwgYWxlcnRGbGFzaCA/IDB4ZGMyNjI2IDogMHgxZTI5M2IsIDEpO1xuICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oY3gsIGN5LCBueCwgbnkpO1xuICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4YjQ1MzA5LCAxKTtcbiAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoY3gsIGN5LCBNYXRoLm1heCgzLjUsIHJhZGl1cyAqIDAuMTEpKTtcblxuICAgIC8vIFJlYWRvdXQgJiB0aXRsZVxuICAgIGNvbnN0IHZhbEZvbnQgPSByYWRpdXMgPCAzNCA/ICcxMHB4JyA6ICcxMnB4JztcbiAgICB0aGlzLmdhdWdlVmFsdWVzW2lkeF1cbiAgICAgIC5zZXRGb250U2l6ZSh2YWxGb250KVxuICAgICAgLnNldFRleHQodmFsdWVUZXh0KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIHJhZGl1cyAqIDAuMzQpO1xuICAgIHRoaXMuZ2F1Z2VMYWJlbHNbaWR4XVxuICAgICAgLnNldEZvbnRTaXplKHJhZGl1cyA8IDM0ID8gJzEwcHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIHJhZGl1cyArIDMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qm9pbGVyKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBieDogbnVtYmVyLFxuICAgIGJ5OiBudW1iZXIsXG4gICAgYnc6IG51bWJlcixcbiAgICBiaDogbnVtYmVyLFxuICAgIHNuYXA6IFRoZXJtb1NuYXBzaG90LFxuICAgIGlzR2VvOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGh1bGxDb2xvciA9IGlzR2VvID8gMHgzMzQxNTUgOiAweDQ1MmMxZTtcbiAgICBjb25zdCB0cmltQ29sb3IgPSBpc0dlbyA/IDB4NjQ3NDhiIDogMHhiNDdiMzg7XG5cbiAgICAvLyBPdXRlciBib2lsZXIgdGFua1xuICAgIGcuZmlsbFN0eWxlKGh1bGxDb2xvciwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBidywgYmgsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgzLCB0cmltQ29sb3IsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYngsIGJ5LCBidywgYmgsIDEyKTtcblxuICAgIC8vIFRvcCBzdGVhbSB2ZW50IHZhbHZlIG5venpsZSAob24gdXBwZXItcmlnaHQgYm9pbGVyIHNob3VsZGVyLCBjbGVhciBvZiBUX0hPVCBkaWFsKVxuICAgIGNvbnN0IG5venpsZVggPSBieCArIGJ3ICogMC44NDtcbiAgICBjb25zdCBub3p6bGVZID0gYnkgLSAxMDtcbiAgICB0aGlzLnZlbnROb3p6bGUgPSB7IHg6IG5venpsZVgsIHk6IG5venpsZVkgfTtcbiAgICBnLmZpbGxTdHlsZShzbmFwLm92ZXJwcmVzc3VyZSA/IDB4ZWY0NDQ0IDogMHhkOTc3MDYsIDEpO1xuICAgIGcuZmlsbFJlY3Qobm96emxlWCAtIDksIGJ5IC0gMTEsIDE4LCAxMik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZWYzYzcsIDAuOSk7XG4gICAgZy5zdHJva2VSZWN0KG5venpsZVggLSA5LCBieSAtIDExLCAxOCwgMTIpO1xuXG4gICAgLy8gVXBwZXIgc3RlYW0gY2hhbWJlciBjdXRhd2F5XG4gICAgY29uc3Qgc3RlYW1YID0gYnggKyA4O1xuICAgIGNvbnN0IHN0ZWFtWSA9IGJ5ICsgMTA7XG4gICAgY29uc3Qgc3RlYW1XID0gYncgLSAxNjtcbiAgICBjb25zdCBzdGVhbUggPSBiaCAqIDAuNDQ7XG4gICAgZy5maWxsU3R5bGUoMHgxZTI5M2IsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHN0ZWFtWCwgc3RlYW1ZLCBzdGVhbVcsIHN0ZWFtSCwgNik7XG5cbiAgICAvLyBQcmVzc3VyaXplZCBzdGVhbSBnbG93IGluc2lkZSB1cHBlciBjaGFtYmVyXG4gICAgY29uc3QgcFJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5wcmVzc3VyZSAvIE1PREVfQ09ORklHU1tzbmFwLm1vZGVdLm1heFNhZmVQcmVzc3VyZSwgMCwgMSk7XG4gICAgY29uc3Qgc3RlYW1Db2xvciA9IHNuYXAub3ZlcnByZXNzdXJlID8gMHhmODcxNzEgOiAweGZiYmYyNDtcbiAgICBnLmZpbGxTdHlsZShzdGVhbUNvbG9yLCAwLjE4ICsgcFJhdGlvICogMC40NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3Qoc3RlYW1YICsgMiwgc3RlYW1ZICsgMiwgc3RlYW1XIC0gNCwgc3RlYW1IIC0gNCwgNSk7XG5cbiAgICAvLyBCb2lsaW5nIHdhdGVyIGJhbmQgYXQgYmFzZSBvZiBzdGVhbSBjaGFtYmVyXG4gICAgY29uc3Qgd2F0ZXJIID0gc3RlYW1IICogMC4zMjtcbiAgICBnLmZpbGxTdHlsZShpc0dlbyA/IDB4MGVhNWU5IDogMHgzYjgyZjYsIDAuNjUpO1xuICAgIGcuZmlsbFJlY3Qoc3RlYW1YICsgMiwgc3RlYW1ZICsgc3RlYW1IIC0gd2F0ZXJIIC0gMiwgc3RlYW1XIC0gNCwgd2F0ZXJIKTtcblxuICAgIC8vIExvd2VyIGZpcmVib3ggY2hhbWJlclxuICAgIGNvbnN0IGZpcmVYID0gYnggKyA4O1xuICAgIGNvbnN0IGZpcmVZID0gc3RlYW1ZICsgc3RlYW1IICsgODtcbiAgICBjb25zdCBmaXJlVyA9IGJ3IC0gMTY7XG4gICAgY29uc3QgZmlyZUggPSBiaCAtIHN0ZWFtSCAtIDI2O1xuICAgIHRoaXMuZmlyZWJveENlbnRlciA9IHsgeDogZmlyZVggKyBmaXJlVyAqIDAuNSwgeTogZmlyZVkgKyBmaXJlSCAqIDAuNjIgfTtcblxuICAgIGcuZmlsbFN0eWxlKDB4MTQwZDBhLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChmaXJlWCwgZmlyZVksIGZpcmVXLCBmaXJlSCwgNik7XG4gICAgZy5saW5lU3R5bGUoMiwgaXNHZW8gPyAweGY5NzMxNiA6IDB4NzgzNTBmLCAwLjkpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoZmlyZVgsIGZpcmVZLCBmaXJlVywgZmlyZUgsIDYpO1xuXG4gICAgLy8gR2xvd2luZyBjb2FsIGJlZCAvIGdlb3RoZXJtYWwgY29yZVxuICAgIGNvbnN0IGhlYXRHbG93ID0gUGhhc2VyLk1hdGguQ2xhbXAoc25hcC5maXJlSW50ZW5zaXR5LCAwLjE1LCAxKTtcbiAgICBnLmZpbGxTdHlsZSgweGVhNTgwYywgMC4zNSArIGhlYXRHbG93ICogMC41NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoZmlyZVggKyAzLCBmaXJlWSArIGZpcmVIICogMC41MiwgZmlyZVcgLSA2LCBmaXJlSCAqIDAuNDQsIDQpO1xuXG4gICAgLy8gQW5pbWF0ZWQgcm9hcmluZyBmbGFtZXNcbiAgICBjb25zdCBmbGFtZUNvdW50ID0gNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGZsYW1lQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZnggPSBmaXJlWCArIDEwICsgKChmaXJlVyAtIDIwKSAqIGkpIC8gKGZsYW1lQ291bnQgLSAxKTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmZsYW1lUGhhc2UgKyBpICogMS40KSAqIDQ7XG4gICAgICBjb25zdCBmaCA9IChmaXJlSCAqIDAuMyArIGZpcmVIICogMC41ICogaGVhdEdsb3cpICogKDAuOCArIDAuMjUgKiBNYXRoLnNpbih0aGlzLmZsYW1lUGhhc2UgKiAxLjMgKyBpKSk7XG4gICAgICBjb25zdCBiYXNlWSA9IGZpcmVZICsgZmlyZUggLSA1O1xuXG4gICAgICBnLmZpbGxTdHlsZSgweGY5NzMxNiwgMC44NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShmeCAtIDksIGJhc2VZLCBmeCArIDksIGJhc2VZLCBmeCArIHN3YXksIGJhc2VZIC0gZmgpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZGUwNDcsIDAuODgpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoZnggLSA1LCBiYXNlWSwgZnggKyA1LCBiYXNlWSwgZnggKyBzd2F5ICogMC42LCBiYXNlWSAtIGZoICogMC42Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGlzdG9uQW5kRmx5d2hlZWwoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICBjdzogbnVtYmVyLFxuICAgIGNoOiBudW1iZXIsXG4gICAgd3g6IG51bWJlcixcbiAgICB3eTogbnVtYmVyLFxuICAgIHdyOiBudW1iZXIsXG4gICAgc25hcDogVGhlcm1vU25hcHNob3QsXG4gICAgaXNHZW86IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgLy8gQ3V0YXdheSBjeWxpbmRlciBob3VzaW5nXG4gICAgZy5maWxsU3R5bGUoMHgxZTI5M2IsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4LCBjeSwgY3csIGNoLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgzLjUsIGlzR2VvID8gMHg5NGEzYjggOiAweGQ5OWI0MywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCwgY3ksIGN3LCBjaCwgOCk7XG5cbiAgICAvLyBQaXN0b24gdHJhdmVsIHJhbmdlIGluc2lkZSBjeWxpbmRlclxuICAgIGNvbnN0IHBpc3RvblcgPSBNYXRoLm1heCgxNCwgY3cgKiAwLjE2KTtcbiAgICBjb25zdCBtaW5QaXN0b25YID0gY3ggKyAxMjtcbiAgICBjb25zdCBtYXhQaXN0b25YID0gY3ggKyBjdyAtIHBpc3RvblcgLSAxMDtcbiAgICBjb25zdCBwaXN0b25YID0gbWluUGlzdG9uWCArIChtYXhQaXN0b25YIC0gbWluUGlzdG9uWCkgKiBzbmFwLnBpc3Rvbk5vcm07XG5cbiAgICAvLyBQcmVzc3VyaXplZCB3b3JraW5nIHN0ZWFtIGluc2lkZSBsZWZ0IGNoYW1iZXIgb2YgY3lsaW5kZXJcbiAgICBjb25zdCBjaGFtYmVyVyA9IE1hdGgubWF4KDQsIHBpc3RvblggLSAoY3ggKyA0KSk7XG4gICAgY29uc3QgaXNFeHBhbmRpbmcgPSBzbmFwLmNyYW5rQW5nbGUgPD0gTWF0aC5QSTtcbiAgICBjb25zdCBzdGVhbVRpbnQgPSBzbmFwLnRoZXJtYWxMb2NrXG4gICAgICA/IDB4ZWY0NDQ0XG4gICAgICA6IGlzRXhwYW5kaW5nXG4gICAgICAgID8gMHhmNTllMGJcbiAgICAgICAgOiAweDY0NzQ4YjtcbiAgICBjb25zdCBzdGVhbUFscGhhID0gc25hcC50aGVybWFsTG9jayA/IDAuNDIgOiBpc0V4cGFuZGluZyA/IDAuNTggOiAwLjM7XG4gICAgZy5maWxsU3R5bGUoc3RlYW1UaW50LCBzdGVhbUFscGhhKTtcbiAgICBnLmZpbGxSZWN0KGN4ICsgNCwgY3kgKyA0LCBjaGFtYmVyVywgY2ggLSA4KTtcblxuICAgIC8vIEZseXdoZWVsIHJpbSAmIHNwb2tlc1xuICAgIGcubGluZVN0eWxlKDcsIGlzR2VvID8gMHgzOGJkZjggOiAweGI0N2IzOCwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUod3gsIHd5LCB3cik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmZWYzYzcsIDAuNjUpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHd4LCB3eSwgd3IgLSA0KTtcbiAgICBnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC43Mik7XG4gICAgZy5maWxsQ2lyY2xlKHd4LCB3eSwgd3IgLSA2KTtcblxuICAgIC8vIFJvdGF0aW5nIHNwb2tlc1xuICAgIGNvbnN0IHNwb2tlQ291bnQgPSBpc0dlbyA/IDYgOiA1O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3Bva2VDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gc25hcC5jcmFua0FuZ2xlICsgKGkgKiBNYXRoLlBJICogMikgLyBzcG9rZUNvdW50O1xuICAgICAgZy5saW5lU3R5bGUoaXNHZW8gPyAzLjUgOiA0LjUsIGlzR2VvID8gMHg3ZGQzZmMgOiAweGQ5OWI0MywgMC45Mik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHd4LCB3eSwgd3ggKyBNYXRoLmNvcyhhKSAqICh3ciAtIDYpLCB3eSArIE1hdGguc2luKGEpICogKHdyIC0gNikpO1xuICAgIH1cblxuICAgIC8vIENyYW5rcGluIG9uIGZseXdoZWVsXG4gICAgY29uc3QgY3JhbmtSID0gd3IgKiAwLjU2O1xuICAgIGNvbnN0IHBpblggPSB3eCArIE1hdGguY29zKHNuYXAuY3JhbmtBbmdsZSArIE1hdGguUEkpICogY3JhbmtSO1xuICAgIGNvbnN0IHBpblkgPSB3eSArIE1hdGguc2luKHNuYXAuY3JhbmtBbmdsZSArIE1hdGguUEkpICogY3JhbmtSO1xuXG4gICAgLy8gUGlzdG9uIHJvZCAmIGFydGljdWxhdGVkIGNvbm5lY3Rpbmcgcm9kXG4gICAgY29uc3Qgd3Jpc3RYID0gcGlzdG9uWCArIHBpc3RvblcgKiAwLjU7XG4gICAgY29uc3Qgd3Jpc3RZID0gY3kgKyBjaCAqIDAuNTtcbiAgICBnLmxpbmVTdHlsZSg2LCAweDk0YTNiOCwgMSk7XG4gICAgZy5saW5lQmV0d2Vlbih3cmlzdFgsIHdyaXN0WSwgcGluWCwgcGluWSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmOGZhZmMsIDAuODUpO1xuICAgIGcubGluZUJldHdlZW4od3Jpc3RYLCB3cmlzdFksIHBpblgsIHBpblkpO1xuXG4gICAgLy8gUGlzdG9uIGhlYWQgd2l0aCBicmFzcyByaW5nc1xuICAgIGcuZmlsbFN0eWxlKGlzR2VvID8gMHhjYmQ1ZTEgOiAweGVhYjMwOCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocGlzdG9uWCwgY3kgKyA1LCBwaXN0b25XLCBjaCAtIDEwLCAzKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDFlMjkzYiwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHBpc3RvblgsIGN5ICsgNSwgcGlzdG9uVywgY2ggLSAxMCwgMyk7XG4gICAgZy5saW5lQmV0d2VlbihwaXN0b25YICsgNCwgY3kgKyA2LCBwaXN0b25YICsgNCwgY3kgKyBjaCAtIDYpO1xuXG4gICAgLy8gRmx5d2hlZWwgY2VudGVyIGh1YiAmIGNyYW5rcGluIHJpdmV0c1xuICAgIGcuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUod3gsIHd5LCA3KTtcbiAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKHBpblgsIHBpblksIDUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29uZGVuc2VyKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgY3c6IG51bWJlcixcbiAgICBjaDogbnVtYmVyLFxuICAgIHNuYXA6IFRoZXJtb1NuYXBzaG90LFxuICAgIGlzR2VvOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IE1PREVfQ09ORklHU1tzbmFwLm1vZGVdO1xuICAgIHRoaXMuY29uZGVuc2VyQ2VudGVyID0geyB4OiBjeCArIGN3ICogMC41LCB5OiBjeSArIGNoICogMC41IH07XG5cbiAgICBjb25zdCBoZWF0Tm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgKHNuYXAudENvbGQgLSBjZmcudENvbGRNaW4pIC8gKGNmZy50Q29sZExvY2sgLSBjZmcudENvbGRNaW4pLFxuICAgICAgMCxcbiAgICAgIDFcbiAgICApO1xuXG4gICAgLy8gVGFuayBob3VzaW5nXG4gICAgZy5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4LCBjeSwgY3csIGNoLCAxMik7XG4gICAgZy5saW5lU3R5bGUoXG4gICAgICAzLFxuICAgICAgc25hcC50aGVybWFsTG9jayA/IDB4ZWY0NDQ0IDogaXNHZW8gPyAweDM4YmRmOCA6IDB4NjBhNWZhLFxuICAgICAgMVxuICAgICk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCwgY3ksIGN3LCBjaCwgMTIpO1xuXG4gICAgLy8gQ29uZGVuc2VyIGNvb2xhbnQgd2F0ZXIgZmlsbCAoY29sb3Igc2hpZnRzIGZyb20gY3Jpc3AgY3lhbiAtPiB3YXJtIGFtYmVyIC0+IGRhbmdlciByZWQpXG4gICAgY29uc3Qgd2F0ZXJDb2xvciA9IHNuYXAudGhlcm1hbExvY2tcbiAgICAgID8gMHhkYzI2MjZcbiAgICAgIDogaGVhdE5vcm0gPiAwLjcyXG4gICAgICAgID8gMHhmNTllMGJcbiAgICAgICAgOiAweDAyODRjNztcbiAgICBjb25zdCBmaWxsSCA9IGNoICogMC43ODtcbiAgICBjb25zdCBmaWxsWSA9IGN5ICsgY2ggLSBmaWxsSCAtIDY7XG4gICAgZy5maWxsU3R5bGUod2F0ZXJDb2xvciwgMC40MiArIHNuYXAuY29vbGluZ0Zsb3cgKiAwLjI4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCArIDYsIGZpbGxZLCBjdyAtIDEyLCBmaWxsSCwgNik7XG5cbiAgICAvLyBTZXJwZW50aW5lIGNvb2xpbmcgY29pbCBwaXBlcyBpbnNpZGUgY29uZGVuc2VyXG4gICAgY29uc3QgY29pbHMgPSA0O1xuICAgIGNvbnN0IGNvaWxUb3AgPSBjeSArIDE4O1xuICAgIGNvbnN0IGNvaWxTcGFuID0gY2ggLSAzNjtcbiAgICBnLmxpbmVTdHlsZSg1LCBzbmFwLmNvb2xpbmdGbG93ID4gMC4xNSA/IDB4MzhiZGY4IDogMHg2NDc0OGIsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gY29pbHM7IGkrKykge1xuICAgICAgY29uc3QgcHkgPSBjb2lsVG9wICsgKGNvaWxTcGFuICogaSkgLyBjb2lscztcbiAgICAgIGNvbnN0IGxlZnQgPSBjeCArIDE0O1xuICAgICAgY29uc3QgcmlnaHQgPSBjeCArIGN3IC0gMTQ7XG4gICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICBnLm1vdmVUbyhsZWZ0LCBweSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLmxpbmVUbyhpICUgMiA9PT0gMSA/IHJpZ2h0IDogbGVmdCwgcHkpO1xuICAgICAgfVxuICAgICAgaWYgKGkgPCBjb2lscykge1xuICAgICAgICBjb25zdCBuZXh0WSA9IGNvaWxUb3AgKyAoY29pbFNwYW4gKiAoaSArIDEpKSAvIGNvaWxzO1xuICAgICAgICBnLmxpbmVUbyhpICUgMiA9PT0gMSA/IHJpZ2h0IDogbGVmdCwgbmV4dFkpO1xuICAgICAgfVxuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIEFuaW1hdGVkIGZsb3dpbmcgY29vbGFudCBwdWxzZXMgZGlyZWN0bHkgYWxvbmcgdGhlIGhvcml6b250YWwgY29pbHMgd2hlbiBwdW1waW5nXG4gICAgaWYgKHNuYXAuY29vbGluZ0Zsb3cgPiAwLjA4KSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGUwZjJmZSwgMC45NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCB0ID0gKHRoaXMud2F0ZXJQaGFzZSAqIDAuMTYgKyBpIC8gOCkgJSAxO1xuICAgICAgICBjb25zdCBzZWcgPSBNYXRoLm1pbihjb2lscywgTWF0aC5mbG9vcih0ICogKGNvaWxzICsgMSkpKTtcbiAgICAgICAgY29uc3Qgc2VnVCA9ICh0ICogKGNvaWxzICsgMSkpICUgMTtcbiAgICAgICAgY29uc3QgcHkgPSBjb2lsVG9wICsgKGNvaWxTcGFuICogc2VnKSAvIGNvaWxzO1xuICAgICAgICBjb25zdCBweCA9XG4gICAgICAgICAgc2VnICUgMiA9PT0gMFxuICAgICAgICAgICAgPyBjeCArIDE0ICsgKGN3IC0gMjgpICogc2VnVFxuICAgICAgICAgICAgOiBjeCArIGN3IC0gMTQgLSAoY3cgLSAyOCkgKiBzZWdUO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHB5LCAzLjYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRoZXJtYWwgTG9jayBmbGFzaGluZyB3YXJuaW5nIFggb3ZlcmxheSBpbnNpZGUgY29uZGVuc2VyXG4gICAgaWYgKHNuYXAudGhlcm1hbExvY2spIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmZsYW1lUGhhc2UgKiAxLjQpO1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHhmZWYyZjIsIHB1bHNlKTtcbiAgICAgIGcubGluZUJldHdlZW4oY3ggKyAxOCwgY3kgKyAxOCwgY3ggKyBjdyAtIDE4LCBjeSArIGNoIC0gMTgpO1xuICAgICAgZy5saW5lQmV0d2VlbihjeCArIGN3IC0gMTgsIGN5ICsgMTgsIGN4ICsgMTgsIGN5ICsgY2ggLSAxOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb2FsQXJjcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29hbEFyY3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGFyYyA9IHRoaXMuY29hbEFyY3NbaV07XG4gICAgICBhcmMudCArPSBkdDtcbiAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCBhcmMudCAvIGFyYy5kdXJhdGlvbik7XG4gICAgICBjb25zdCBweCA9IFBoYXNlci5NYXRoLkxpbmVhcihhcmMuc3RhcnRYLCBhcmMudGFyZ2V0WCwgdSk7XG4gICAgICBjb25zdCBweSA9XG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihhcmMuc3RhcnRZLCBhcmMudGFyZ2V0WSwgdSkgLSBNYXRoLnNpbih1ICogTWF0aC5QSSkgKiA3MDtcbiAgICAgIGFyYy5zcHJpdGUuc2V0UG9zaXRpb24ocHgsIHB5KTtcbiAgICAgIGFyYy5zcHJpdGUuc2V0Um90YXRpb24odSAqIE1hdGguUEkgKiAyLjIpO1xuICAgICAgYXJjLnNwcml0ZS5zZXRTY2FsZSgwLjE0ICogKDEgLSB1ICogMC4zNSkpO1xuXG4gICAgICBpZiAodSA+PSAxKSB7XG4gICAgICAgIC8vIEVtYmVyIGJ1cnN0IG9uIGltcGFjdFxuICAgICAgICBmb3IgKGxldCBrID0gMDsgayA8IDg7IGsrKykge1xuICAgICAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICAgICAgeDogYXJjLnRhcmdldFgsXG4gICAgICAgICAgICB5OiBhcmMudGFyZ2V0WSxcbiAgICAgICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCxcbiAgICAgICAgICAgIHZ5OiAtMzAgLSBNYXRoLnJhbmRvbSgpICogODAsXG4gICAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgICAgbWF4TGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgICAgY29sb3I6IGsgJSAyID09PSAwID8gMHhmYmJmMjQgOiAweGY5NzMxNixcbiAgICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIGFyYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNvYWxBcmNzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyLCBmZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBjb25zdCBhID0gcC5hbHBoYSAqICgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGZnLmZpbGxTdHlsZShwLmNvbG9yLCBhKTtcbiAgICAgIGZnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjcgKyAwLjUgKiAocC5saWZlIC8gcC5tYXhMaWZlKSkpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMuZ2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLmZ4R2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLmdhdWdlU3ByaXRlcy5mb3JFYWNoKChzKSA9PiBzLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5nYXVnZUxhYmVscy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5nYXVnZVZhbHVlcy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5zZWN0aW9uTGFiZWxzLmZvckVhY2goKHQpID0+IHQuZGVzdHJveSgpKTtcbiAgICB0aGlzLmNvYWxBcmNzLmZvckVhY2goKGEpID0+IGEuc3ByaXRlLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5jb2FsQXJjcyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBUaGVybW9TbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IE1PREVfQ09ORklHUyB9IGZyb20gJy4vVGhlcm1vU2ltJztcbmltcG9ydCB7IEVuZ2luZUxheW91dFJlY3QgfSBmcm9tICcuL0VuZ2luZVJvb21SZW5kZXJlcic7XG5cbmV4cG9ydCBjbGFzcyBQVk1vbml0b3Ige1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVjdDogRW5naW5lTGF5b3V0UmVjdCA9IHsgeDogODAwLCB5OiA3NiwgdzogNDYwLCBoOiA0ODAgfTtcblxuICBwcml2YXRlIHRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcEF4aXNUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2QXhpc1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFyZWFMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZWZmSGVhZGVyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYWN0dWFsRWZmVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2Fybm90RWZmVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZm9ybXVsYVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJwbVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5nZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG5cbiAgICB0aGlzLnRpdGxlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xJVkUgUC1WIERJQUdSQU0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTdjMicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5ycG1UZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCBSUE0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5wQXhpc1RleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQIChiYXIpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMudkF4aXNUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVm9sdW1lIFYgKEwpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuYXJlYUxhYmVsID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnV09SSzogMC4wIGtKJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjMDkxMTE4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgdGhpcy5lZmZIZWFkZXJUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRUZGSUNJRU5DWSB2cyBDQVJOT1QgTElNSVQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5hY3R1YWxFZmZUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQUNUVUFMOiAwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG5cbiAgICB0aGlzLmNhcm5vdEVmZlRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDQVJOT1Q6IDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIHRoaXMuZm9ybXVsYVRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdDYXJub3QgTWF4ID0gMSAtIFRfY29sZCAvIFRfaG90Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuICB9XG5cbiAgcHVibGljIHNldEJvdW5kcyhyZWN0OiBFbmdpbmVMYXlvdXRSZWN0KTogdm9pZCB7XG4gICAgdGhpcy5yZWN0ID0gcmVjdDtcbiAgfVxuXG4gIHB1YmxpYyBkcmF3KHNuYXA6IFRoZXJtb1NuYXBzaG90KTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5yZWN0O1xuICAgIGNvbnN0IGNmZyA9IE1PREVfQ09ORklHU1tzbmFwLm1vZGVdO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgMjcwIHx8IHcgPCAyOTA7XG5cbiAgICAvLyBNb25pdG9yIGJlemVsXG4gICAgZy5maWxsU3R5bGUoMHgwOTExMTgsIDAuOSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTQpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgc25hcC50aGVybWFsTG9jayA/IDB4ZWY0NDQ0IDogMHhiNDdiMzgsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTQpO1xuXG4gICAgLy8gSGVhZGVyIGJhclxuICAgIGNvbnN0IGhlYWRlclkgPSB5ICsgKGNvbXBhY3QgPyAxNiA6IDIwKTtcbiAgICB0aGlzLnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpXG4gICAgICAuc2V0UG9zaXRpb24oeCArIDE0LCBoZWFkZXJZKTtcbiAgICB0aGlzLnJwbVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFRleHQoc25hcC50aGVybWFsTG9jayA/ICdTVEFMTEVEJyA6IGAke01hdGgucm91bmQoc25hcC5ycG0pfSBSUE1gKVxuICAgICAgLnNldENvbG9yKHNuYXAudGhlcm1hbExvY2sgPyAnI2Y4NzE3MScgOiAnIzM4YmRmOCcpXG4gICAgICAuc2V0UG9zaXRpb24oeCArIHcgLSAxNCwgaGVhZGVyWSk7XG5cbiAgICAvLyBQbG90IGJveFxuICAgIGNvbnN0IGVmZlNlY3Rpb25IID0gY29tcGFjdCA/IDcyIDogOTQ7XG4gICAgY29uc3QgcGxvdExlZnQgPSB4ICsgKGNvbXBhY3QgPyAyNiA6IDM0KTtcbiAgICBjb25zdCBwbG90UmlnaHQgPSB4ICsgdyAtIDE2O1xuICAgIGNvbnN0IHBsb3RUb3AgPSBoZWFkZXJZICsgKGNvbXBhY3QgPyAxOCA6IDI0KTtcbiAgICBjb25zdCBwbG90Qm90dG9tID0geSArIGggLSBlZmZTZWN0aW9uSCAtIDE4O1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoODAsIHBsb3RSaWdodCAtIHBsb3RMZWZ0KTtcbiAgICBjb25zdCBwbG90SCA9IE1hdGgubWF4KDcwLCBwbG90Qm90dG9tIC0gcGxvdFRvcCk7XG5cbiAgICAvLyBPc2NpbGxvc2NvcGUgZ3JpZCBiYWNrZ3JvdW5kXG4gICAgZy5maWxsU3R5bGUoMHgwNzFhMjAsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBsb3RMZWZ0LCBwbG90VG9wLCBwbG90VywgcGxvdEgsIDYpO1xuICAgIGcubGluZVN0eWxlKDEsIDB4MTY0ZTYzLCAwLjU1KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSBwbG90TGVmdCArIChwbG90VyAqIGkpIC8gNTtcbiAgICAgIGNvbnN0IGd5ID0gcGxvdFRvcCArIChwbG90SCAqIGkpIC8gNTtcbiAgICAgIGcubGluZUJldHdlZW4oZ3gsIHBsb3RUb3AsIGd4LCBwbG90Qm90dG9tKTtcbiAgICAgIGcubGluZUJldHdlZW4ocGxvdExlZnQsIGd5LCBwbG90UmlnaHQsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBBeGVzIGxpbmVzXG4gICAgZy5saW5lU3R5bGUoMiwgMHg2NDc0OGIsIDAuOSk7XG4gICAgZy5saW5lQmV0d2VlbihwbG90TGVmdCwgcGxvdFRvcCwgcGxvdExlZnQsIHBsb3RCb3R0b20pO1xuICAgIGcubGluZUJldHdlZW4ocGxvdExlZnQsIHBsb3RCb3R0b20sIHBsb3RSaWdodCwgcGxvdEJvdHRvbSk7XG5cbiAgICB0aGlzLnBBeGlzVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihwbG90TGVmdCArIDQsIHBsb3RUb3AgKyA4KTtcbiAgICB0aGlzLnZBeGlzVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihwbG90UmlnaHQgLSAyLCBwbG90Qm90dG9tICsgOSk7XG5cbiAgICAvLyBNYXAgKFYsIFApIC0+IHNjcmVlbiBjb29yZGluYXRlc1xuICAgIGNvbnN0IG1heFAgPSBjZmcuYmxvd29mZlByZXNzdXJlICsgMS4wO1xuICAgIGNvbnN0IG1hcFggPSAodjogbnVtYmVyKSA9PiBwbG90TGVmdCArICgodiAtIDAuMSkgLyAwLjk1KSAqIHBsb3RXO1xuICAgIGNvbnN0IG1hcFkgPSAocDogbnVtYmVyKSA9PiBwbG90Qm90dG9tIC0gUGhhc2VyLk1hdGguQ2xhbXAocCAvIG1heFAsIDAsIDEpICogcGxvdEg7XG5cbiAgICAvLyBTYWZlIHByZXNzdXJlIGNlaWxpbmcgZGFzaGVkIGxpbmVcbiAgICBjb25zdCBzYWZlWSA9IG1hcFkoY2ZnLm1heFNhZmVQcmVzc3VyZSk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGVmNDQ0NCwgMC41NSk7XG4gICAgZm9yIChsZXQgc3ggPSBwbG90TGVmdCArIDQ7IHN4IDwgcGxvdFJpZ2h0IC0gNjsgc3ggKz0gMTIpIHtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHNhZmVZLCBNYXRoLm1pbihwbG90UmlnaHQgLSAyLCBzeCArIDYpLCBzYWZlWSk7XG4gICAgfVxuXG4gICAgLy8gRHJhdyBlbmNsb3NlZCBQLVYgd29yayBhcmVhIHBvbHlnb25cbiAgICBpZiAoc25hcC5wdkxvb3AubGVuZ3RoID4gMikge1xuICAgICAgY29uc3QgcG9seVB0cyA9IHNuYXAucHZMb29wLm1hcCgocHQpID0+IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG1hcFgocHQudiksIG1hcFkocHQucCkpKTtcbiAgICAgIGNvbnN0IGZpbGxDb2wgPSBzbmFwLnRoZXJtYWxMb2NrID8gMHhlZjQ0NDQgOiAweDEwYjk4MTtcbiAgICAgIGNvbnN0IHN0cm9rZUNvbCA9IHNuYXAudGhlcm1hbExvY2sgPyAweGY4NzE3MSA6IDB4MzRkMzk5O1xuXG4gICAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCBzbmFwLnRoZXJtYWxMb2NrID8gMC4yMiA6IDAuMzQpO1xuICAgICAgZy5maWxsUG9pbnRzKHBvbHlQdHMsIHRydWUpO1xuXG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIHN0cm9rZUNvbCwgMC45Nik7XG4gICAgICBnLnN0cm9rZVBvaW50cyhwb2x5UHRzLCB0cnVlKTtcblxuICAgICAgLy8gQ29tcHV0ZSBjZW50cm9pZCBmb3IgbGl2ZSBXb3JrIEFyZWEgYmFkZ2VcbiAgICAgIGxldCBjeCA9IDA7XG4gICAgICBsZXQgY3kgPSAwO1xuICAgICAgZm9yIChjb25zdCBwIG9mIHBvbHlQdHMpIHtcbiAgICAgICAgY3ggKz0gcC54O1xuICAgICAgICBjeSArPSBwLnk7XG4gICAgICB9XG4gICAgICBjeCAvPSBwb2x5UHRzLmxlbmd0aDtcbiAgICAgIGN5IC89IHBvbHlQdHMubGVuZ3RoO1xuXG4gICAgICB0aGlzLmFyZWFMYWJlbFxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgICAgLnNldFRleHQoXG4gICAgICAgICAgc25hcC50aGVybWFsTG9ja1xuICAgICAgICAgICAgPyAnTE9DS0VEICgwIGtKKSdcbiAgICAgICAgICAgIDogYFcgPSAke3NuYXAuY3ljbGVXb3JrS0oudG9GaXhlZCgxKX0ga0pgXG4gICAgICAgIClcbiAgICAgICAgLnNldENvbG9yKHNuYXAudGhlcm1hbExvY2sgPyAnI2ZjYTVhNScgOiAnI2ZlZjA4YScpXG4gICAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgICBQaGFzZXIuTWF0aC5DbGFtcChjeCwgcGxvdExlZnQgKyA1MiwgcGxvdFJpZ2h0IC0gNTIpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkNsYW1wKGN5LCBwbG90VG9wICsgMjAsIHBsb3RCb3R0b20gLSAxNilcbiAgICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IGxpdmUgc3RhdGUgZG90IG1vdmluZyBhcm91bmQgdGhlIFAtViBsb29wXG4gICAgY29uc3QgZG90WCA9IG1hcFgoc25hcC5jdXJyZW50UFYudik7XG4gICAgY29uc3QgZG90WSA9IG1hcFkoc25hcC5jdXJyZW50UFYucCk7XG4gICAgZy5maWxsU3R5bGUoMHhmZWYwOGEsIDAuMzUpO1xuICAgIGcuZmlsbENpcmNsZShkb3RYLCBkb3RZLCA5KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGRvdFgsIGRvdFksIDQuNSk7XG5cbiAgICAvLyBFZmZpY2llbmN5IHZzLiBDYXJub3QgTGltaXQgc2VjdGlvblxuICAgIGNvbnN0IGVmZlRvcCA9IHBsb3RCb3R0b20gKyAoY29tcGFjdCA/IDIyIDogMjYpO1xuICAgIGNvbnN0IGJhclggPSB4ICsgMTQ7XG4gICAgY29uc3QgYmFyVyA9IHcgLSAyODtcbiAgICBjb25zdCBiYXJIID0gY29tcGFjdCA/IDE0IDogMTg7XG5cbiAgICB0aGlzLmVmZkhlYWRlclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKGJhclgsIGVmZlRvcCk7XG5cbiAgICBjb25zdCBiYXJZID0gZWZmVG9wICsgKGNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICAvLyBCYXIgdHJhY2tcbiAgICBnLmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNSk7XG5cbiAgICAvLyBDYXJub3QgbGltaXQgem9uZSAodHJhbnNsdWNlbnQgYW1iZXIgY2VpbGluZylcbiAgICBjb25zdCBjYXJub3RXID0gTWF0aC5tYXgoMCwgYmFyVyAqIHNuYXAuY2Fybm90RWZmaWNpZW5jeSk7XG4gICAgaWYgKGNhcm5vdFcgPiAyKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1OWUwYiwgMC4zMik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBjYXJub3RXLCBiYXJILCA1KTtcbiAgICB9XG5cbiAgICAvLyBBY3R1YWwgZWZmaWNpZW5jeSBiYXIgKGVtZXJhbGQgZ3JlZW4sIEFMV0FZUyBzdHJpY3RseSBpbnNpZGUgQ2Fybm90IGxpbWl0KVxuICAgIGNvbnN0IGFjdHVhbFcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihjYXJub3RXIC0gMSwgYmFyVyAqIHNuYXAuYWN0dWFsRWZmaWNpZW5jeSkpO1xuICAgIGlmIChhY3R1YWxXID4gMikge1xuICAgICAgZy5maWxsU3R5bGUoc25hcC50aGVybWFsTG9jayA/IDB4ZWY0NDQ0IDogMHgyMmM1NWUsIDAuOTUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYWN0dWFsVywgYmFySCwgNSk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgQ2Fybm90IGNlaWxpbmcgdGljayBsaW5lXG4gICAgY29uc3QgY2Fybm90WCA9IGJhclggKyBjYXJub3RXO1xuICAgIGcubGluZVN0eWxlKDMsIDB4ZmJiZjI0LCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGNhcm5vdFgsIGJhclkgLSAzLCBjYXJub3RYLCBiYXJZICsgYmFySCArIDMpO1xuXG4gICAgLy8gQmFyIGJvcmRlclxuICAgIGcubGluZVN0eWxlKDEuNSwgMHg0NzU1NjksIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBiYXJXLCBiYXJILCA1KTtcblxuICAgIC8vIEVmZmljaWVuY3kgcGVyY2VudGFnZXNcbiAgICBjb25zdCBwY3RZID0gYmFyWSArIGJhckggKyAoY29tcGFjdCA/IDEyIDogMTYpO1xuICAgIGNvbnN0IGFjdHVhbFBjdCA9IChzbmFwLmFjdHVhbEVmZmljaWVuY3kgKiAxMDApLnRvRml4ZWQoMSk7XG4gICAgY29uc3QgY2Fybm90UGN0ID0gKHNuYXAuY2Fybm90RWZmaWNpZW5jeSAqIDEwMCkudG9GaXhlZCgxKTtcbiAgICB0aGlzLmFjdHVhbEVmZlRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFRleHQoYEFDVFVBTDogJHthY3R1YWxQY3R9JWApXG4gICAgICAuc2V0UG9zaXRpb24oYmFyWCwgcGN0WSk7XG4gICAgdGhpcy5jYXJub3RFZmZUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRUZXh0KGBDQVJOT1QgTUFYOiAke2Nhcm5vdFBjdH0lYClcbiAgICAgIC5zZXRQb3NpdGlvbihiYXJYICsgYmFyVywgcGN0WSk7XG5cbiAgICB0aGlzLmZvcm11bGFUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnKVxuICAgICAgLnNldFZpc2libGUoIWNvbXBhY3QgfHwgaCA+PSAyNTUpXG4gICAgICAuc2V0UG9zaXRpb24oeCArIHcgKiAwLjUsIHBjdFkgKyAoY29tcGFjdCA/IDE0IDogMTgpKTtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHRoaXMuZ2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLnRpdGxlVGV4dC5kZXN0cm95KCk7XG4gICAgdGhpcy5wQXhpc1RleHQuZGVzdHJveSgpO1xuICAgIHRoaXMudkF4aXNUZXh0LmRlc3Ryb3koKTtcbiAgICB0aGlzLmFyZWFMYWJlbC5kZXN0cm95KCk7XG4gICAgdGhpcy5lZmZIZWFkZXJUZXh0LmRlc3Ryb3koKTtcbiAgICB0aGlzLmFjdHVhbEVmZlRleHQuZGVzdHJveSgpO1xuICAgIHRoaXMuY2Fybm90RWZmVGV4dC5kZXN0cm95KCk7XG4gICAgdGhpcy5mb3JtdWxhVGV4dC5kZXN0cm95KCk7XG4gICAgdGhpcy5ycG1UZXh0LmRlc3Ryb3koKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNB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UUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksUUFBUTtBQUNWLGFBQU87QUFBQSxRQUNMO0FBQUEsUUFDQSxDQUFDLE1BQU07QUFDTCxZQUFFLGVBQWU7QUFBQSxRQUNuQjtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
