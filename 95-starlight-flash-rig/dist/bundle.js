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

  // ../tmp/pf-build-phaser-shim-LLjKQ7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LLjKQ7/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_URLS = {
    click: "assets/audio/sfx_click.wav",
    shutter_flash: "assets/audio/sfx_shutter_flash.wav",
    dim_flash: "assets/audio/sfx_dim_flash.wav",
    spark: "assets/audio/sfx_spark.wav",
    fuse_blow: "assets/audio/sfx_fuse_blow.wav",
    capture_chime: "assets/audio/sfx_capture_chime.wav",
    journal_unlock: "assets/audio/sfx_journal_unlock.wav",
    meteor_alert: "assets/audio/sfx_meteor_alert.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    whineOsc = null;
    whineGain = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    lastSparkTime = 0;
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
      if (this.whineGain && this.ctx) {
        this.whineGain.gain.setTargetAtTime(muted ? 0 : 8e-3, this.ctx.currentTime, 0.08);
      }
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
        this.initBgm();
        this.initWhine();
      }
      this.unlocked = true;
      if (this.bgm && !this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    initBgm() {
      const audio = new Audio("assets/audio/bgm_starlight.mp3");
      audio.loop = true;
      audio.volume = 0.28;
      audio.muted = this.muted;
      this.bgm = audio;
      if (!this.muted) {
        audio.play().catch(() => {
        });
      }
    }
    initWhine() {
      if (!this.ctx || this.whineOsc) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 320;
        gain.gain.value = 0;
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.whineOsc = osc;
        this.whineGain = gain;
      } catch {
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_URLS).forEach((name) => {
        fetch(SFX_URLS[name]).then((res) => res.ok ? res.arrayBuffer() : null).then((buf) => buf ? ctx.decodeAudioData(buf) : null).then((decoded) => {
          if (decoded) this.buffers.set(name, decoded);
        }).catch(() => {
        });
      });
    }
    updateChargeWhine(chargeRatio, isCharging, fuseBurnout) {
      if (!this.ctx || !this.whineOsc || !this.whineGain || !this.unlocked) return;
      const now = this.ctx.currentTime;
      if (this.muted || fuseBurnout || !isCharging || chargeRatio > 0.985 || chargeRatio < 0.02) {
        this.whineGain.gain.setTargetAtTime(0, now, 0.12);
        return;
      }
      const freq = 260 + Math.pow(chargeRatio, 1.35) * 1450;
      const targetGain = 0.012 * (1 - chargeRatio * 0.65);
      this.whineOsc.frequency.setTargetAtTime(freq, now, 0.08);
      this.whineGain.gain.setTargetAtTime(targetGain, now, 0.08);
    }
    play(name, volume = 0.65) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (name === "spark") {
        const now = performance.now();
        if (now - this.lastSparkTime < 420) return;
        this.lastSparkTime = now;
      }
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start();
      } catch {
      }
    }
  };

  // src/data.ts
  var SUPPLY_VOLTAGE_V = 400;
  var BASE_CAP_PER_CM2_UF = 50;
  var OVERRIDE_FLASH_ENERGY_J = 120;
  var FUSE_BURNOUT_DURATION_SEC = 4.5;
  var DIELECTRICS = {
    air: {
      id: "air",
      name: "Dry Air Gap",
      shortName: "Air (\u03BA=1)",
      kappa: 1,
      leakSensitivity: 0.35,
      driftSensitivity: 0.25,
      colorHex: "#66d9ff",
      colorInt: 6740479,
      description: "Lowest capacitance (\u03BA=1.0) for ultra-fast \u03C4=RC recharge, minimal weather drift."
    },
    glass: {
      id: "glass",
      name: "Borosilicate Glass",
      shortName: "Glass (\u03BA=2.5)",
      kappa: 2.5,
      leakSensitivity: 0.75,
      driftSensitivity: 0.65,
      colorHex: "#52f2b8",
      colorInt: 5436088,
      description: "Balanced dielectric (\u03BA=2.5) storing 2.5\xD7 charge Q=CV with moderate recharge speed."
    },
    ceramic: {
      id: "ceramic",
      name: "Barium Titanate",
      shortName: "Ceramic (\u03BA=5)",
      kappa: 5,
      leakSensitivity: 1.35,
      driftSensitivity: 1.25,
      colorHex: "#ffb84d",
      colorInt: 16758861,
      description: "High-permittivity ceramic (\u03BA=5.0) for massive sprite bursts, but leaks more in humid storms."
    }
  };
  var DIELECTRIC_LIST = [
    DIELECTRICS.air,
    DIELECTRICS.glass,
    DIELECTRICS.ceramic
  ];
  var WEATHERS = {
    clear: {
      id: "clear",
      name: "Clear Alpine",
      humidityPct: 22,
      baseLeakRate: 0.015,
      driftAmplitude: 0.01,
      glareAlpha: 0.14,
      badgeColor: "#52f2b8"
    },
    mist: {
      id: "mist",
      name: "Coastal Mist",
      humidityPct: 68,
      baseLeakRate: 0.11,
      driftAmplitude: 0.055,
      glareAlpha: 0.32,
      badgeColor: "#66d9ff"
    },
    storm: {
      id: "storm",
      name: "Ionized Storm",
      humidityPct: 92,
      baseLeakRate: 0.24,
      driftAmplitude: 0.1,
      glareAlpha: 0.48,
      badgeColor: "#ff7b54"
    }
  };
  var WEATHER_CYCLE = ["clear", "mist", "storm"];
  var SPECIMENS = [
    {
      id: "moth",
      name: "Luna Moth",
      scientificName: "Actias luna",
      category: "wildlife",
      spriteKey: "spr_moth",
      spritePath: "assets/sprites/moth.png",
      energyRequiredJ: 12,
      durationSec: 4.8,
      requiresPolarizer: false,
      scoreValue: 120,
      renownValue: 15,
      altitudeBand: "mid",
      motionStyle: "flutter",
      fieldNotes: "Translucent jade wings flutter briefly near the observatory deck. Its swift erratic flight rewards a nimble, low-\u03C4 circuit.",
      physicsTip: "Low energy (12 J): use Air or Glass dielectric with low R for rapid \u03C4 = RC recharge."
    },
    {
      id: "owl",
      name: "Alpine Barn Owl",
      scientificName: "Tyto alba",
      category: "wildlife",
      spriteKey: "spr_owl",
      spritePath: "assets/sprites/owl.png",
      energyRequiredJ: 24,
      durationSec: 6.2,
      requiresPolarizer: false,
      scoreValue: 160,
      renownValue: 20,
      altitudeBand: "mid",
      motionStyle: "glide",
      fieldNotes: "Glides silently over the pine canopy on serrated flight feathers. Requires a steady mid-energy xenon strobe to freeze wingtip motion.",
      physicsTip: "Medium energy (24 J): ~300\u2013500 \xB5F charged near 400 V delivers crisp plumage detail."
    },
    {
      id: "fox",
      name: "Silver Ridge Fox",
      scientificName: "Vulpes vulpes",
      category: "wildlife",
      spriteKey: "spr_fox",
      spritePath: "assets/sprites/fox.png",
      energyRequiredJ: 34,
      durationSec: 5.8,
      requiresPolarizer: false,
      scoreValue: 200,
      renownValue: 25,
      altitudeBand: "ridge",
      motionStyle: "perch",
      fieldNotes: "Pauses alert along the dark granite ridge. Distant ridge illumination demands higher stored charge Q = CV.",
      physicsTip: "34 J threshold: increase Plate Area A or step up to Glass (\u03BA=2.5) dielectric."
    },
    {
      id: "plasma_blue",
      name: "Blue Jet Filament",
      scientificName: "Stratospheric Blue Jet",
      category: "plasma",
      spriteKey: "spr_plasma_blue",
      spritePath: "assets/sprites/plasma_blue.png",
      energyRequiredJ: 44,
      durationSec: 5.5,
      requiresPolarizer: true,
      scoreValue: 280,
      renownValue: 35,
      altitudeBand: "high",
      motionStyle: "filament",
      fieldNotes: "An elusive upward cone of ionized nitrogen shooting from thunderhead tops. Hidden by atmospheric glare until the Polarized Quartz Filter is engaged.",
      physicsTip: "Engage Quartz Polarizer + store \u226544 J (Glass or Ceramic plates)."
    },
    {
      id: "sprite_red",
      name: "Crimson Lightning Sprite",
      scientificName: "Mesospheric Red Sprite",
      category: "sprite",
      spriteKey: "spr_sprite_red",
      spritePath: "assets/sprites/sprite_red.png",
      energyRequiredJ: 68,
      durationSec: 5,
      requiresPolarizer: false,
      scoreValue: 360,
      renownValue: 45,
      altitudeBand: "high",
      motionStyle: "flicker",
      fieldNotes: "A towering jellyfish of mesospheric plasma 75 km above storm clouds. Capturing its tendrils demands a high-capacitance Ceramic bank or an emergency Fuse Override.",
      physicsTip: "High energy (68 J): Ceramic (\u03BA=5) + large Plate Area A, or risk Manual Fuse Override!"
    },
    {
      id: "meteor_elve",
      name: "Meteor-Chain Elve Ring",
      scientificName: "Ionospheric ELVE Halo",
      category: "meteor_chain",
      spriteKey: "spr_meteor_elve",
      spritePath: "assets/sprites/meteor_elve.png",
      energyRequiredJ: 38,
      durationSec: 4.2,
      requiresPolarizer: false,
      scoreValue: 320,
      renownValue: 40,
      altitudeBand: "high",
      motionStyle: "pulse",
      fieldNotes: "Triggered in rapid chains when falling meteoroids ionize the upper atmosphere. Oversized charging resistors (large \u03C4 = RC) recharge too slowly to catch consecutive rings.",
      physicsTip: "Chain event (38 J, fast window): minimize R to shrink \u03C4 = RC while keeping C \u2265 500 \xB5F!"
    }
  ];
  var SPECIMEN_MAP = Object.fromEntries(
    SPECIMENS.map((s) => [s.id, s])
  );
  var JOURNAL_COVERS = [
    {
      id: "cover_nocturne",
      issueNumber: "VOL. 42 \xB7 NO. 01",
      publication: "ALPINE FIELD NATURALIST",
      headline: "SILENT WINGS AT 400 VOLTS",
      subheadline: "High-speed xenon strobe studies of nocturnal ridge fauna using custom RC flash banks.",
      renownThreshold: 40,
      featuredSpecimenId: "owl",
      accentColor: "#52f2b8"
    },
    {
      id: "cover_polar",
      issueNumber: "VOL. 18 \xB7 NO. 07",
      publication: "OPTICS & ATMOSPHERE",
      headline: "THROUGH THE GLARE: BLUE JETS",
      subheadline: "Polarized quartz filtration reveals stratospheric nitrogen filaments above midnight storms.",
      renownThreshold: 110,
      featuredSpecimenId: "plasma_blue",
      accentColor: "#66d9ff"
    },
    {
      id: "cover_sprites",
      issueNumber: "VOL. 94 \xB7 NO. 12",
      publication: "JOURNAL OF GEOPHYSICS",
      headline: "MESOSPHERIC JELLYFISH CAPTURED",
      subheadline: "Barium titanate capacitor arrays unlock high-energy imaging of crimson lightning sprites.",
      renownThreshold: 210,
      featuredSpecimenId: "sprite_red",
      accentColor: "#ff6b6b"
    },
    {
      id: "cover_meteor",
      issueNumber: "SPECIAL EDITION",
      publication: "GLOBAL ASTRO-DISPATCH",
      headline: "CHAIN-REACTION METEOR ELVES",
      subheadline: "Low-\u03C4 RC tuning achieves rapid-fire broadcast captures during peak Perseid debris showers.",
      renownThreshold: 340,
      featuredSpecimenId: "meteor_elve",
      accentColor: "#ffb84d"
    }
  ];

  // src/physics.ts
  var CapacitorCircuit = class {
    plateAreaCm2 = 4.5;
    dielectricId = "glass";
    resistanceKOhm = 2;
    polarizerOn = false;
    weatherId = "clear";
    voltageV = 0;
    fuseBurnoutSec = 0;
    dischargeVisualTimer = 0;
    simTime = 0;
    lastDischargeStartTime = 0;
    history = [];
    sampleAccum = 0;
    maxHistory = 140;
    constructor() {
      this.reset(true);
    }
    reset(precharge = true) {
      this.plateAreaCm2 = 4.5;
      this.dielectricId = "glass";
      this.resistanceKOhm = 2;
      this.polarizerOn = false;
      this.weatherId = "clear";
      this.fuseBurnoutSec = 0;
      this.dischargeVisualTimer = 0;
      this.simTime = 0;
      this.lastDischargeStartTime = 0;
      this.voltageV = precharge ? SUPPLY_VOLTAGE_V * 0.82 : 0;
      this.history = [];
      this.sampleAccum = 0;
      this.seedInitialHistory();
    }
    seedInitialHistory() {
      const snap = this.getSnapshot();
      const tau = Math.max(0.15, snap.tauSec);
      for (let i = 0; i < 60; i++) {
        const ratio = i / 59;
        const tLocal = ratio * Math.min(6, tau * 2.2);
        const vRatio = (1 - Math.exp(-tLocal / tau)) * (this.voltageV / SUPPLY_VOLTAGE_V);
        const eJ = 0.5 * (snap.capacitanceUF * 1e-6) * Math.pow(vRatio * SUPPLY_VOLTAGE_V, 2);
        this.history.push({
          t: -((59 - i) * 0.05),
          chargeRatio: vRatio,
          energyJ: eJ,
          leakage: snap.leakageRate
        });
      }
    }
    setPlateArea(areaCm2) {
      const clamped = Math.max(1, Math.min(10, areaCm2));
      const oldC = this.getEffectiveCapacitanceUF();
      this.plateAreaCm2 = Math.round(clamped * 10) / 10;
      const newC = this.getEffectiveCapacitanceUF();
      if (oldC > 0 && newC > 0) {
        this.voltageV = Math.min(SUPPLY_VOLTAGE_V, this.voltageV * (oldC / newC));
      }
    }
    setDielectric(id) {
      if (this.dielectricId === id) return;
      const oldC = this.getEffectiveCapacitanceUF();
      this.dielectricId = id;
      const newC = this.getEffectiveCapacitanceUF();
      if (oldC > 0 && newC > 0) {
        this.voltageV = Math.min(SUPPLY_VOLTAGE_V, this.voltageV * (oldC / newC));
      }
    }
    setResistance(kOhm) {
      const clamped = Math.max(0.5, Math.min(10, kOhm));
      this.resistanceKOhm = Math.round(clamped * 10) / 10;
    }
    setPolarizer(on) {
      this.polarizerOn = on;
    }
    setWeather(id) {
      this.weatherId = id;
    }
    getDielectricDriftFraction() {
      const diel = DIELECTRICS[this.dielectricId];
      const weather = WEATHERS[this.weatherId];
      const wave = Math.sin(this.simTime * 0.9) * 0.65 + Math.cos(this.simTime * 2.1) * 0.35;
      return wave * weather.driftAmplitude * diel.driftSensitivity;
    }
    getNominalCapacitanceUF() {
      const diel = DIELECTRICS[this.dielectricId];
      return BASE_CAP_PER_CM2_UF * this.plateAreaCm2 * diel.kappa;
    }
    getEffectiveCapacitanceUF() {
      const nominal = this.getNominalCapacitanceUF();
      const drift = this.getDielectricDriftFraction();
      return Math.max(25, nominal * (1 + drift));
    }
    getTauSeconds() {
      const cUF = this.getEffectiveCapacitanceUF();
      return Math.max(0.05, this.resistanceKOhm * cUF * 1e-3);
    }
    getLeakageRate() {
      const diel = DIELECTRICS[this.dielectricId];
      const weather = WEATHERS[this.weatherId];
      return weather.baseLeakRate * diel.leakSensitivity;
    }
    step(dt) {
      if (dt <= 0) return;
      this.simTime += dt;
      if (this.dischargeVisualTimer > 0) {
        this.dischargeVisualTimer = Math.max(0, this.dischargeVisualTimer - dt);
      }
      if (this.fuseBurnoutSec > 0) {
        this.fuseBurnoutSec = Math.max(0, this.fuseBurnoutSec - dt);
        this.voltageV = Math.max(0, this.voltageV * Math.exp(-dt * 4.5));
      } else if (this.dischargeVisualTimer > 0) {
        this.voltageV = Math.max(0, this.voltageV * Math.exp(-dt * 26));
      } else {
        const tau = this.getTauSeconds();
        const kLeak = this.getLeakageRate();
        const totalRate = 1 / tau + kLeak;
        const vEq = SUPPLY_VOLTAGE_V / tau / totalRate;
        const decay = Math.exp(-totalRate * dt);
        this.voltageV = vEq + (this.voltageV - vEq) * decay;
        if (this.voltageV < 0) this.voltageV = 0;
        if (this.voltageV > SUPPLY_VOLTAGE_V) this.voltageV = SUPPLY_VOLTAGE_V;
      }
      this.sampleAccum += dt;
      if (this.sampleAccum >= 0.045) {
        this.sampleAccum = 0;
        const snap = this.getSnapshot();
        this.history.push({
          t: this.simTime,
          chargeRatio: snap.chargeRatio,
          energyJ: snap.energyJ,
          leakage: snap.leakageRate
        });
        if (this.history.length > this.maxHistory) {
          this.history.shift();
        }
      }
    }
    fireFlash() {
      if (this.fuseBurnoutSec > 0) {
        return { energyJ: 0, blockedByBurnout: true };
      }
      const snap = this.getSnapshot();
      const delivered = snap.energyJ;
      this.dischargeVisualTimer = 0.14;
      this.lastDischargeStartTime = this.simTime;
      this.voltageV = Math.max(0, this.voltageV * 0.06);
      this.history.push({
        t: this.simTime,
        chargeRatio: this.voltageV / SUPPLY_VOLTAGE_V,
        energyJ: 0,
        leakage: snap.leakageRate
      });
      return { energyJ: delivered, blockedByBurnout: false };
    }
    fireManualOverride() {
      if (this.fuseBurnoutSec > 0) {
        return { energyJ: 0, blockedByBurnout: true };
      }
      this.fuseBurnoutSec = FUSE_BURNOUT_DURATION_SEC;
      this.dischargeVisualTimer = 0.22;
      this.lastDischargeStartTime = this.simTime;
      this.voltageV = 0;
      this.history.push({
        t: this.simTime,
        chargeRatio: 0,
        energyJ: 0,
        leakage: this.getLeakageRate()
      });
      return { energyJ: OVERRIDE_FLASH_ENERGY_J, blockedByBurnout: false };
    }
    getTimeSinceLastDischarge() {
      return Math.max(0, this.simTime - this.lastDischargeStartTime);
    }
    getHistory() {
      return this.history;
    }
    getSnapshot() {
      const cNominal = this.getNominalCapacitanceUF();
      const cEff = this.getEffectiveCapacitanceUF();
      const cFarads = cEff * 1e-6;
      const tauSec = this.getTauSeconds();
      const chargeRatio = Math.max(0, Math.min(1, this.voltageV / SUPPLY_VOLTAGE_V));
      const chargeMC = cEff * this.voltageV * 1e-3;
      const energyJ = 0.5 * cFarads * this.voltageV * this.voltageV;
      const maxEnergyJ = 0.5 * cFarads * SUPPLY_VOLTAGE_V * SUPPLY_VOLTAGE_V;
      const weather = WEATHERS[this.weatherId];
      return {
        plateAreaCm2: this.plateAreaCm2,
        dielectricId: this.dielectricId,
        resistanceKOhm: this.resistanceKOhm,
        capacitanceUF: cEff,
        nominalCapacitanceUF: cNominal,
        tauSec,
        supplyVoltageV: SUPPLY_VOLTAGE_V,
        voltageV: this.voltageV,
        chargeRatio,
        chargeMC,
        energyJ,
        maxEnergyJ,
        leakageRate: this.getLeakageRate(),
        dielectricDriftPct: this.getDielectricDriftFraction() * 100,
        isSparking: this.fuseBurnoutSec <= 0 && chargeRatio >= 0.78,
        isDischarging: this.dischargeVisualTimer > 0,
        fuseBurnoutSec: this.fuseBurnoutSec,
        polarizerOn: this.polarizerOn,
        weatherId: this.weatherId,
        humidityPct: weather.humidityPct
      };
    }
  };

  // src/platform.ts
  var SAVE_KEY = "starlight_flash_rig_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestRenown: 0,
    discoveredIds: [],
    captureCounts: {},
    unlockedJournalIds: [],
    muted: false
  };
  var memFallback = /* @__PURE__ */ new Map();
  function localRead(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {
      const mem = memFallback.get(key);
      if (mem) return JSON.parse(mem);
    }
    return null;
  }
  function localWrite(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memFallback.set(key, serialized);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const counts = {};
    if (obj.captureCounts && typeof obj.captureCounts === "object") {
      for (const [k, v] of Object.entries(obj.captureCounts)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          counts[k] = Math.floor(v);
        }
      }
    }
    return {
      schemaVersion: 1,
      highScore: typeof obj.highScore === "number" && Number.isFinite(obj.highScore) ? Math.max(0, Math.floor(obj.highScore)) : 0,
      bestRenown: typeof obj.bestRenown === "number" && Number.isFinite(obj.bestRenown) ? Math.max(0, Math.floor(obj.bestRenown)) : 0,
      discoveredIds: Array.isArray(obj.discoveredIds) ? obj.discoveredIds.filter((x) => typeof x === "string") : [],
      captureCounts: counts,
      unlockedJournalIds: Array.isArray(obj.unlockedJournalIds) ? obj.unlockedJournalIds.filter((x) => typeof x === "string") : [],
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const loaded = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (loaded) return sanitizeSave(loaded);
      } catch {
      }
    }
    return sanitizeSave(localRead(SAVE_KEY));
  }
  function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, clean).catch(() => {
        localWrite(SAVE_KEY, clean);
      });
    } else {
      localWrite(SAVE_KEY, clean);
    }
  }
  function registerAutoSave(getSave) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: sanitizeSave(getSave()) }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WorkbenchScene = class extends import_phaser.default.Scene {
    circuit;
    callbacks;
    nightSkyBg;
    workbenchBg;
    skyFxGfx;
    glareOverlay;
    polarizerTint;
    benchRigGfx;
    sparkGfx;
    flashOverlay;
    viewfinderFrameGfx;
    stars = [];
    meteors = [];
    activeTargets = [];
    targetVisuals = /* @__PURE__ */ new Map();
    nextTargetUid = 1;
    screenMode = "title";
    paused = false;
    score = 0;
    renown = 0;
    captures = 0;
    meteorShowerActive = false;
    spawnTimer = 1;
    weatherTimer = 26;
    weatherIdx = 0;
    meteorCycleTimer = 22;
    meteorDurationTimer = 0;
    meteorChainRemaining = 0;
    flashAlpha = 0;
    flashColor = 16777215;
    sceneTime = 0;
    sparkAccum = 0;
    isSceneReady = false;
    // Layout metrics updated on resize
    skyRect = new import_phaser.default.Geom.Rectangle(0, 0, 1280, 420);
    benchRect = new import_phaser.default.Geom.Rectangle(0, 420, 1280, 300);
    constructor() {
      super("WorkbenchScene");
    }
    bindExternal(circuit, callbacks) {
      this.circuit = circuit;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("bg_night_sky", "assets/backgrounds/night_sky.png");
      this.load.image("bg_workbench", "assets/backgrounds/workbench_surface.png");
      for (const spec of SPECIMENS) {
        this.load.image(spec.spriteKey, spec.spritePath);
      }
    }
    create() {
      this.isSceneReady = true;
      this.activeTargets = [];
      this.targetVisuals.clear();
      this.meteors = [];
      this.stars = [];
      this.sceneTime = 0;
      this.flashAlpha = 0;
      for (let i = 0; i < 65; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          r: 0.9 + Math.random() * 1.6,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.4
        });
      }
      this.nightSkyBg = this.add.image(0, 0, "bg_night_sky").setOrigin(0.5, 0.5).setDepth(1);
      this.skyFxGfx = this.add.graphics().setDepth(3);
      this.glareOverlay = this.add.rectangle(0, 0, 100, 100, 10406399, 0.14).setOrigin(0, 0).setDepth(5);
      this.polarizerTint = this.add.rectangle(0, 0, 100, 100, 1458779, 0).setOrigin(0, 0).setDepth(6);
      this.viewfinderFrameGfx = this.add.graphics().setDepth(12);
      this.workbenchBg = this.add.image(0, 0, "bg_workbench").setOrigin(0.5, 0.5).setDepth(14);
      this.benchRigGfx = this.add.graphics().setDepth(16);
      this.sparkGfx = this.add.graphics().setDepth(18);
      this.flashOverlay = this.add.rectangle(0, 0, 100, 100, 16777215, 0).setOrigin(0, 0).setDepth(30);
      this.handleResize(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.isSceneReady = false;
      });
      this.spawnSpecimen("owl");
    }
    handleResize(width, height) {
      if (!this.isSceneReady) return;
      const w = Math.max(320, width);
      const h = Math.max(240, height);
      const isCompact = h < 500;
      const skyH = Math.round(h * (isCompact ? 0.5 : 0.56));
      const benchH = h - skyH;
      this.skyRect.setTo(0, 0, w, skyH);
      this.benchRect.setTo(0, skyH, w, benchH);
      this.nightSkyBg.setOrigin(0.5, 1).setPosition(w * 0.5, skyH);
      const skyScale = Math.max(w / this.nightSkyBg.width, skyH / this.nightSkyBg.height);
      this.nightSkyBg.setScale(skyScale);
      this.workbenchBg.setPosition(w * 0.5, skyH + benchH * 0.5);
      const benchScale = Math.max(w / this.workbenchBg.width, benchH / this.workbenchBg.height);
      this.workbenchBg.setScale(benchScale);
      this.glareOverlay.setPosition(0, 0).setSize(w, skyH);
      this.polarizerTint.setPosition(0, 0).setSize(w, skyH);
      this.flashOverlay.setPosition(0, 0).setSize(w, skyH);
      this.drawViewfinderChrome();
    }
    drawViewfinderChrome() {
      const g = this.viewfinderFrameGfx;
      g.clear();
      const { width: w, height: skyH } = this.skyRect;
      g.fillStyle(725792, 1);
      g.fillRect(0, skyH - 4, w, 8);
      g.lineStyle(2, 13212754, 0.78);
      g.lineBetween(0, skyH, w, skyH);
      const m = Math.min(28, w * 0.03);
      const topSafe = 54;
      const botSafe = skyH - 18;
      const arm = 22;
      g.lineStyle(2, 8320980, 0.45);
      g.lineBetween(m, topSafe, m + arm, topSafe);
      g.lineBetween(m, topSafe, m, topSafe + arm);
      g.lineBetween(w - m, topSafe, w - m - arm, topSafe);
      g.lineBetween(w - m, topSafe, w - m, topSafe + arm);
      g.lineBetween(m, botSafe, m + arm, botSafe);
      g.lineBetween(m, botSafe, m, botSafe - arm);
      g.lineBetween(w - m, botSafe, w - m - arm, botSafe);
      g.lineBetween(w - m, botSafe, w - m, botSafe - arm);
      const cx = w * 0.5;
      const cy = topSafe + (botSafe - topSafe) * 0.5;
      g.lineStyle(1, 8320980, 0.22);
      g.strokeCircle(cx, cy, 24);
      g.lineBetween(cx - 32, cy, cx - 14, cy);
      g.lineBetween(cx + 14, cy, cx + 32, cy);
      g.lineBetween(cx, cy - 32, cx, cy - 14);
      g.lineBetween(cx, cy + 14, cx, cy + 32);
    }
    startRun() {
      this.screenMode = "playing";
      this.paused = false;
      this.score = 0;
      this.renown = 0;
      this.captures = 0;
      this.weatherIdx = 0;
      this.weatherTimer = 26;
      this.meteorShowerActive = false;
      this.meteorCycleTimer = 18;
      this.meteorDurationTimer = 0;
      this.meteorChainRemaining = 0;
      this.circuit.reset(true);
      this.clearAllTargets();
      this.spawnSpecimen("owl");
      this.spawnTimer = 3.5;
    }
    clearAllTargets() {
      for (const vis of this.targetVisuals.values()) {
        vis.container.destroy();
      }
      this.targetVisuals.clear();
      this.activeTargets = [];
    }
    spawnSpecimen(forcedId, chainIndex = 0) {
      let spec;
      if (forcedId && SPECIMEN_MAP[forcedId]) {
        spec = SPECIMEN_MAP[forcedId];
      } else if (this.meteorShowerActive) {
        spec = SPECIMEN_MAP.meteor_elve;
      } else {
        const pool = [
          SPECIMEN_MAP.moth,
          SPECIMEN_MAP.owl,
          SPECIMEN_MAP.fox,
          SPECIMEN_MAP.plasma_blue,
          SPECIMEN_MAP.sprite_red
        ];
        if (this.circuit.weatherId === "storm") {
          pool.push(SPECIMEN_MAP.sprite_red, SPECIMEN_MAP.plasma_blue);
        }
        spec = pool[Math.floor(Math.random() * pool.length)];
      }
      let normY = 0.45;
      if (spec.altitudeBand === "high") normY = 0.22 + Math.random() * 0.16;
      else if (spec.altitudeBand === "mid") normY = 0.36 + Math.random() * 0.2;
      else normY = 0.68 + Math.random() * 0.08;
      const fromLeft = Math.random() < 0.5;
      let normX = 0.24 + Math.random() * 0.52;
      let vx = 0;
      let vy = 0;
      if (spec.motionStyle === "glide") {
        normX = fromLeft ? 0.16 : 0.84;
        vx = fromLeft ? 0.085 : -0.085;
      } else if (spec.motionStyle === "flutter") {
        normX = 0.24 + Math.random() * 0.52;
        vx = (Math.random() - 0.5) * 0.11;
        vy = (Math.random() - 0.5) * 0.04;
      } else if (spec.motionStyle === "perch") {
        normX = 0.22 + Math.random() * 0.56;
      } else if (spec.motionStyle === "pulse") {
        normX = 0.2 + Math.random() * 0.6;
        normY = 0.22 + Math.random() * 0.24;
      }
      const target = {
        uid: this.nextTargetUid++,
        spec,
        normX,
        normY,
        vx,
        vy,
        age: 0,
        maxAge: spec.durationSec,
        captured: false,
        missed: false,
        fadeOut: 1,
        chainIndex
      };
      this.activeTargets.push(target);
      this.createTargetVisual(target);
      return target;
    }
    createTargetVisual(target) {
      const px = this.skyRect.x + target.normX * this.skyRect.width;
      const py = this.skyRect.y + target.normY * this.skyRect.height;
      const container = this.add.container(px, py).setDepth(8);
      const sprite = this.add.image(0, 0, target.spec.spriteKey).setOrigin(0.5, 0.5);
      const desiredH = Math.max(58, Math.min(118, this.skyRect.height * 0.28));
      const scale = desiredH / Math.max(1, sprite.height);
      sprite.setScale(scale);
      if (target.vx < 0 && (target.spec.id === "owl" || target.spec.id === "fox")) {
        sprite.setFlipX(true);
      }
      const reticle = this.add.graphics();
      const labelText = target.spec.requiresPolarizer ? `${target.spec.name} \xB7 ${target.spec.energyRequiredJ}J [QUARTZ]` : `${target.spec.name} \xB7 ${target.spec.energyRequiredJ}J`;
      const label = this.add.text(0, desiredH * 0.5 + 10, labelText, {
        fontFamily: '"SpaceMono", monospace',
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e8f7ff",
        backgroundColor: "rgba(8, 18, 32, 0.78)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0);
      const barW = 72;
      const barBg = this.add.rectangle(0, desiredH * 0.5 + 30, barW, 4, 726566, 0.85).setOrigin(0.5, 0.5);
      const barFill = this.add.rectangle(-barW * 0.5, desiredH * 0.5 + 30, barW, 4, 5436088, 0.95).setOrigin(0, 0.5);
      container.add([sprite, reticle, label, barBg, barFill]);
      this.targetVisuals.set(target.uid, { container, sprite, reticle, label, barBg, barFill });
    }
    getPrimaryTarget() {
      const live = this.activeTargets.filter((t) => !t.captured && !t.missed);
      if (live.length === 0) return null;
      live.sort((a, b) => a.maxAge - a.age - (b.maxAge - b.age));
      return live[0];
    }
    getActiveTargetCount() {
      return this.activeTargets.filter((t) => !t.captured && !t.missed).length;
    }
    attemptCapture(isOverride) {
      const res = isOverride ? this.circuit.fireManualOverride() : this.circuit.fireFlash();
      if (res.blockedByBurnout) {
        const fb2 = {
          outcome: "fuse_blackout",
          title: "FUSE BURNOUT BLACKOUT",
          detail: `Wait ${this.circuit.fuseBurnoutSec.toFixed(1)}s for thermal fuse reset.`,
          energyDeliveredJ: 0,
          energyRequiredJ: 0,
          scoreDelta: 0,
          renownDelta: 0
        };
        this.callbacks.onCaptureFeedback(fb2);
        return fb2;
      }
      const energy = res.energyJ;
      this.flashColor = isOverride ? 16770216 : 15661567;
      this.flashAlpha = Math.min(0.95, 0.18 + Math.min(1, energy / 70) * 0.77);
      const target = this.getPrimaryTarget();
      if (!target) {
        const fb2 = {
          outcome: "no_target",
          title: "EMPTY SKY EXPOSURE",
          detail: `Discharged ${energy.toFixed(1)} J \u2014 wait for a subject in the viewfinder.`,
          energyDeliveredJ: energy,
          energyRequiredJ: 0,
          scoreDelta: 0,
          renownDelta: 0
        };
        this.callbacks.onCaptureFeedback(fb2);
        return fb2;
      }
      if (target.spec.requiresPolarizer && !this.circuit.polarizerOn) {
        const fb2 = {
          outcome: "glare_blocked",
          title: "ATMOSPHERIC GLARE WASHED OUT",
          detail: `${target.spec.name} requires the Polarized Quartz Filter ON!`,
          energyDeliveredJ: energy,
          energyRequiredJ: target.spec.energyRequiredJ,
          specimenId: target.spec.id,
          scoreDelta: 0,
          renownDelta: 0
        };
        this.callbacks.onCaptureFeedback(fb2);
        return fb2;
      }
      if (energy < target.spec.energyRequiredJ) {
        const fb2 = {
          outcome: "underexposed",
          title: "UNDEREXPOSED \u2014 DIM FLASH",
          detail: `Delivered ${energy.toFixed(1)} J < ${target.spec.energyRequiredJ} J needed. Increase C (Area/\u03BA) or let \u03C4=RC charge!`,
          energyDeliveredJ: energy,
          energyRequiredJ: target.spec.energyRequiredJ,
          specimenId: target.spec.id,
          scoreDelta: 0,
          renownDelta: 0
        };
        this.callbacks.onCaptureFeedback(fb2);
        return fb2;
      }
      target.captured = true;
      const timingBonus = Math.round((target.maxAge - target.age) / target.maxAge * 50);
      const scoreDelta = target.spec.scoreValue + timingBonus;
      const renownDelta = target.spec.renownValue;
      this.score += scoreDelta;
      this.renown += renownDelta;
      this.captures += 1;
      const fb = {
        outcome: isOverride ? "override_capture" : "capture",
        title: isOverride ? `OVERRIDE CAPTURE: ${target.spec.name.toUpperCase()}!` : `CAPTURED: ${target.spec.name.toUpperCase()}!`,
        detail: isOverride ? `Emergency 120 J burst succeeded \u2014 fuse blown for 4.5s! (+${scoreDelta} pts)` : `Crisp ${energy.toFixed(1)} J exposure! (+${scoreDelta} pts \xB7 +${renownDelta} Renown)`,
        energyDeliveredJ: energy,
        energyRequiredJ: target.spec.energyRequiredJ,
        specimenId: target.spec.id,
        scoreDelta,
        renownDelta
      };
      this.callbacks.onCaptureFeedback(fb);
      return fb;
    }
    stepSimulation(dt) {
      if (!this.isSceneReady || this.paused) return;
      const safeDt = Math.min(0.05, Math.max(0, dt));
      this.sceneTime += safeDt;
      this.circuit.step(safeDt);
      const snap = this.circuit.getSnapshot();
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - safeDt * 2.8);
      }
      if (this.screenMode === "playing") {
        this.weatherTimer -= safeDt;
        if (this.weatherTimer <= 0) {
          this.weatherIdx = (this.weatherIdx + 1) % WEATHER_CYCLE.length;
          this.circuit.setWeather(WEATHER_CYCLE[this.weatherIdx]);
          this.weatherTimer = 28;
        }
        if (!this.meteorShowerActive) {
          this.meteorCycleTimer -= safeDt;
          if (this.meteorCycleTimer <= 0) {
            this.meteorShowerActive = true;
            this.meteorDurationTimer = 15;
            this.meteorChainRemaining = 3;
            this.spawnTimer = 0.6;
            this.callbacks.onMeteorShowerChange(true);
          }
        } else {
          this.meteorDurationTimer -= safeDt;
          if (Math.random() < safeDt * 3.8) {
            this.meteors.push({
              x: 0.1 + Math.random() * 0.85,
              y: -0.05,
              vx: -0.25 - Math.random() * 0.2,
              vy: 0.42 + Math.random() * 0.25,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.45
            });
          }
          if (this.meteorDurationTimer <= 0) {
            this.meteorShowerActive = false;
            this.meteorCycleTimer = 28;
            this.callbacks.onMeteorShowerChange(false);
          }
        }
        this.spawnTimer -= safeDt;
        const liveCount = this.getActiveTargetCount();
        if (this.spawnTimer <= 0 && liveCount < 2) {
          if (this.meteorShowerActive && this.meteorChainRemaining > 0) {
            this.spawnSpecimen("meteor_elve", 4 - this.meteorChainRemaining);
            this.meteorChainRemaining -= 1;
            this.spawnTimer = 2.6;
          } else if (liveCount === 0) {
            this.spawnSpecimen();
            this.spawnTimer = 4.2;
          } else {
            this.spawnTimer = 2.8;
          }
        }
      } else if (this.screenMode === "title") {
        if (this.getActiveTargetCount() === 0) {
          this.spawnSpecimen("owl");
        }
      }
      for (let i = this.meteors.length - 1; i >= 0; i--) {
        const m = this.meteors[i];
        m.life += safeDt;
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;
        if (m.life >= m.maxLife) {
          this.meteors.splice(i, 1);
        }
      }
      for (let i = this.activeTargets.length - 1; i >= 0; i--) {
        const t = this.activeTargets[i];
        if (!t.captured && !t.missed) {
          t.age += safeDt;
          t.normX += t.vx * safeDt;
          t.normY += t.vy * safeDt;
          if (t.normX < 0.14 || t.normX > 0.86) t.vx *= -1;
          if (t.normY < 0.16 || t.normY > 0.76) t.vy *= -1;
          if (t.age >= t.maxAge) {
            if (this.screenMode === "title") {
              t.age = 0;
            } else {
              t.missed = true;
            }
          }
        } else {
          t.fadeOut = Math.max(0, t.fadeOut - safeDt * 2.4);
          if (t.fadeOut <= 0) {
            const vis = this.targetVisuals.get(t.uid);
            if (vis) vis.container.destroy();
            this.targetVisuals.delete(t.uid);
            this.activeTargets.splice(i, 1);
            continue;
          }
        }
        this.syncTargetVisual(t, snap);
      }
      this.renderSkyFx(snap);
      this.renderWorkbenchRig(snap);
      this.renderSparks(snap, safeDt);
      const weather = WEATHERS[snap.weatherId];
      this.glareOverlay.setAlpha(snap.polarizerOn ? weather.glareAlpha * 0.14 : weather.glareAlpha);
      this.polarizerTint.setAlpha(snap.polarizerOn ? 0.18 : 0);
      this.flashOverlay.setFillStyle(this.flashColor, this.flashAlpha);
      this.callbacks.onStateTick(snap, this.getPrimaryTarget(), this.sceneTime);
    }
    syncTargetVisual(t, snap) {
      const vis = this.targetVisuals.get(t.uid);
      if (!vis) return;
      const bob = t.spec.motionStyle === "flutter" ? Math.sin(this.sceneTime * 7 + t.uid) * 9 : t.spec.motionStyle === "glide" ? Math.sin(this.sceneTime * 3.2 + t.uid) * 5 : 0;
      const px = this.skyRect.x + t.normX * this.skyRect.width;
      const py = this.skyRect.y + t.normY * this.skyRect.height + bob;
      vis.container.setPosition(px, py);
      const glareObscured = t.spec.requiresPolarizer && !snap.polarizerOn;
      const pulseAlpha = t.spec.motionStyle === "flicker" ? 0.78 + Math.sin(this.sceneTime * 18) * 0.18 : t.spec.motionStyle === "pulse" ? 0.85 + Math.sin(this.sceneTime * 8) * 0.15 : 1;
      const baseAlpha = glareObscured ? 0.24 : pulseAlpha;
      vis.sprite.setAlpha(baseAlpha * t.fadeOut);
      vis.container.setAlpha(t.fadeOut);
      if (t.spec.id === "owl" || t.spec.id === "fox") {
        vis.sprite.setFlipX(t.vx < 0);
      }
      const energyReady = snap.energyJ >= t.spec.energyRequiredJ;
      const fullyReady = energyReady && !glareObscured && snap.fuseBurnoutSec <= 0;
      const reticleColor = t.captured ? 5436088 : fullyReady ? 5436088 : glareObscured ? 6740479 : 16758861;
      const r = Math.max(32, vis.sprite.displayHeight * 0.52);
      vis.reticle.clear();
      vis.reticle.lineStyle(2, reticleColor, t.captured ? 0.95 : 0.72);
      const arc = 12;
      vis.reticle.lineBetween(-r, -r, -r + arc, -r);
      vis.reticle.lineBetween(-r, -r, -r, -r + arc);
      vis.reticle.lineBetween(r, -r, r - arc, -r);
      vis.reticle.lineBetween(r, -r, r, -r + arc);
      vis.reticle.lineBetween(-r, r, -r + arc, r);
      vis.reticle.lineBetween(-r, r, -r, r - arc);
      vis.reticle.lineBetween(r, r, r - arc, r);
      vis.reticle.lineBetween(r, r, r, r - arc);
      const remain = Math.max(0, 1 - t.age / t.maxAge);
      vis.barFill.setScale(remain, 1);
      vis.barFill.setFillStyle(remain < 0.28 ? 16739179 : reticleColor, 0.95);
      vis.label.setText(
        glareObscured ? `GLARE OBSCURED \xB7 ENABLE QUARTZ FILTER` : `${t.spec.name} \xB7 ${t.spec.energyRequiredJ}J`
      );
      vis.label.setColor(fullyReady ? "#7ef7d4" : glareObscured ? "#7fd8ff" : "#ffd285");
    }
    renderSkyFx(snap) {
      const g = this.skyFxGfx;
      g.clear();
      const { width: w, height: skyH } = this.skyRect;
      for (const s of this.stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.sceneTime * s.speed + s.phase));
        g.fillStyle(14216447, a);
        g.fillCircle(s.x * w, s.y * skyH, s.r);
      }
      for (const m of this.meteors) {
        const a = 1 - m.life / m.maxLife;
        const sx = m.x * w;
        const sy = m.y * skyH;
        g.lineStyle(2.5, 16765573, a * 0.9);
        g.lineBetween(sx, sy, sx - m.vx * w * 0.14, sy - m.vy * skyH * 0.14);
        g.fillStyle(16777215, a);
        g.fillCircle(sx, sy, 2.2);
      }
      if (snap.weatherId === "storm") {
        g.lineStyle(1, 9025766, 0.14);
        for (let i = 0; i < 18; i++) {
          const rx = (i * 83 + this.sceneTime * 190) % (w + 60) - 30;
          const ry = (i * 57 + this.sceneTime * 340) % skyH;
          g.lineBetween(rx, ry, rx - 8, ry + 18);
        }
      }
    }
    renderWorkbenchRig(snap) {
      const g = this.benchRigGfx;
      g.clear();
      const { x, y, width: w, height: h } = this.benchRect;
      const diel = DIELECTRICS[snap.dielectricId];
      const cx = x + w * 0.5;
      const cy = y + h * 0.2;
      const plateW = Math.min(w * 0.22, 62 + snap.plateAreaCm2 * 13);
      const plateH = 9;
      const gap = 16;
      if (snap.chargeRatio > 0.05 && snap.fuseBurnoutSec <= 0) {
        g.fillStyle(diel.colorInt, 0.1 + snap.chargeRatio * 0.18);
        g.fillRoundedRect(cx - plateW * 0.58, cy - gap - 10, plateW * 1.16, gap * 2 + 20, 10);
      }
      const slabAlpha = snap.dielectricId === "air" ? 0.16 : 0.45;
      g.fillStyle(diel.colorInt, slabAlpha);
      g.fillRect(cx - plateW * 0.48, cy - gap * 0.5, plateW * 0.96, gap);
      const plateColor = snap.fuseBurnoutSec > 0 ? 7027258 : 13212754;
      g.fillStyle(plateColor, 0.92);
      g.fillRoundedRect(cx - plateW * 0.5, cy - gap * 0.5 - plateH, plateW, plateH, 3);
      g.fillRoundedRect(cx - plateW * 0.5, cy + gap * 0.5, plateW, plateH, 3);
      const wireColor = snap.fuseBurnoutSec > 0 ? 16733525 : diel.colorInt;
      g.lineStyle(2, wireColor, 0.4 + snap.chargeRatio * 0.55);
      g.lineBetween(cx - plateW * 0.5 - 60, cy, cx - plateW * 0.5, cy);
      g.lineBetween(cx + plateW * 0.5, cy, cx + plateW * 0.5 + 60, cy);
    }
    renderSparks(snap, dt) {
      const g = this.sparkGfx;
      g.clear();
      const { x, y, width: w, height: h } = this.benchRect;
      if (snap.isSparking) {
        this.sparkAccum += dt;
        const intensity = (snap.chargeRatio - 0.78) / 0.22;
        const arcCount = 2 + Math.floor(intensity * 4);
        const diel = DIELECTRICS[snap.dielectricId];
        if (this.sparkAccum > 0.35) {
          this.sparkAccum = 0;
          this.callbacks.onSparkSound();
        }
        for (let a = 0; a < arcCount; a++) {
          const edge = a % 3;
          let sx;
          let sy;
          let ex;
          let ey;
          if (edge === 0) {
            sx = x + w * (0.2 + Math.random() * 0.6);
            sy = y + 3;
            ex = sx + (Math.random() - 0.5) * 90;
            ey = y + 18 + Math.random() * 24;
          } else if (edge === 1) {
            sx = x + 6;
            sy = y + h * (0.15 + Math.random() * 0.65);
            ex = x + 28 + Math.random() * 26;
            ey = sy + (Math.random() - 0.5) * 55;
          } else {
            sx = x + w - 6;
            sy = y + h * (0.15 + Math.random() * 0.65);
            ex = x + w - 28 - Math.random() * 26;
            ey = sy + (Math.random() - 0.5) * 55;
          }
          const leakFade = snap.leakageRate > 0.1 ? 0.45 + 0.55 * Math.random() : 0.92;
          g.lineStyle(2, diel.colorInt, leakFade);
          this.drawJaggedBolt(g, sx, sy, ex, ey, 5);
          g.lineStyle(1, 16777215, leakFade * 0.85);
          this.drawJaggedBolt(g, sx, sy, ex, ey, 5);
        }
      } else if (snap.fuseBurnoutSec > 0) {
        g.lineStyle(2, 16733525, 0.75);
        const cx = x + w * 0.5;
        const cy = y + 20;
        for (let i = 0; i < 3; i++) {
          this.drawJaggedBolt(
            g,
            cx + (Math.random() - 0.5) * 40,
            cy,
            cx + (Math.random() - 0.5) * 95,
            cy + 14 + Math.random() * 24,
            4
          );
        }
      }
    }
    drawJaggedBolt(g, x0, y0, x1, y1, segments) {
      g.beginPath();
      g.moveTo(x0, y0);
      for (let i = 1; i < segments; i++) {
        const f = i / segments;
        const jx = x0 + (x1 - x0) * f + (Math.random() - 0.5) * 14;
        const jy = y0 + (y1 - y0) * f + (Math.random() - 0.5) * 14;
        g.lineTo(jx, jy);
      }
      g.lineTo(x1, y1);
      g.strokePath();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
  };

  // src/oscilloscope.ts
  var OscilloscopeRenderer = class {
    canvas;
    ctx;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Oscilloscope 2D context unavailable");
      this.ctx = ctx;
    }
    render(circuit, snap, primaryTarget, timeSec) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(64, Math.round(rect.height));
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
      }
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#07111c";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(72, 168, 212, 0.14)";
      ctx.lineWidth = 1;
      const cols = 6;
      const rows = 4;
      for (let i = 1; i < cols; i++) {
        const x = w / cols * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let j = 1; j < rows; j++) {
        const y = h / rows * j;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      const padL = 8;
      const padR = 8;
      const padT = 14;
      const padB = 14;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const windowSec = 6;
      const tau = Math.max(0.05, snap.tauSec);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(130, 195, 255, 0.32)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const frac = i / 48;
        const t = frac * windowSec;
        const yVal = 1 - Math.exp(-t / tau);
        const px = padL + frac * plotW;
        const py = padT + (1 - yVal) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
      if (tau <= windowSec) {
        const tauX = padL + tau / windowSec * plotW;
        const tauY = padT + (1 - 0.632) * plotH;
        ctx.strokeStyle = "rgba(255, 184, 77, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tauX, padT + plotH);
        ctx.lineTo(tauX, tauY);
        ctx.stroke();
        ctx.fillStyle = "#ffb84d";
        ctx.beginPath();
        ctx.arc(tauX, tauY, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = 'bold 9px "SpaceMono", monospace';
        ctx.fillStyle = "rgba(255, 200, 110, 0.9)";
        ctx.fillText("1\u03C4", Math.min(w - 18, tauX + 3), Math.max(10, tauY - 3));
      }
      if (primaryTarget && !primaryTarget.captured) {
        const cFarads = snap.capacitanceUF * 1e-6;
        const vReq = Math.sqrt(2 * primaryTarget.spec.energyRequiredJ / Math.max(1e-9, cFarads));
        const reqRatio = vReq / SUPPLY_VOLTAGE_V;
        if (reqRatio <= 1) {
          const ty = padT + (1 - reqRatio) * plotH;
          const met = snap.energyJ >= primaryTarget.spec.energyRequiredJ;
          ctx.save();
          ctx.setLineDash([5, 3]);
          ctx.strokeStyle = met ? "rgba(82, 242, 184, 0.85)" : "rgba(255, 107, 107, 0.85)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(padL, ty);
          ctx.lineTo(padL + plotW, ty);
          ctx.stroke();
          ctx.restore();
          ctx.font = 'bold 9px "SpaceMono", monospace';
          ctx.fillStyle = met ? "#52f2b8" : "#ff7b7b";
          ctx.fillText(
            `REQ ${primaryTarget.spec.energyRequiredJ}J`,
            padL + 3,
            Math.max(10, ty - 3)
          );
        } else {
          ctx.font = 'bold 9px "SpaceMono", monospace';
          ctx.fillStyle = "#ff6b6b";
          ctx.fillText(
            `CAP TOO SMALL (MAX ${snap.maxEnergyJ.toFixed(0)}J < ${primaryTarget.spec.energyRequiredJ}J)`,
            padL + 3,
            padT + 9
          );
        }
      }
      const history = circuit.getHistory();
      if (history.length > 1) {
        const diel = DIELECTRICS[snap.dielectricId];
        const traceColor = snap.fuseBurnoutSec > 0 ? "#ff5555" : diel.colorHex;
        ctx.beginPath();
        for (let i = 0; i < history.length; i++) {
          const px = padL + i / (history.length - 1) * plotW;
          const py = padT + (1 - history[i].chargeRatio) * plotH;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.lineTo(padL + plotW, padT + plotH);
        ctx.lineTo(padL, padT + plotH);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
        grad.addColorStop(0, snap.fuseBurnoutSec > 0 ? "rgba(255, 70, 70, 0.30)" : "rgba(82, 242, 184, 0.28)");
        grad.addColorStop(1, "rgba(82, 242, 184, 0.0)");
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.save();
        ctx.shadowColor = traceColor;
        ctx.shadowBlur = 7;
        ctx.strokeStyle = traceColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < history.length; i++) {
          const px = padL + i / (history.length - 1) * plotW;
          const jitter = snap.leakageRate > 0.08 ? Math.sin(timeSec * 37 + i * 2.1) * Math.min(2.2, snap.leakageRate * 7) : 0;
          const py = padT + (1 - history[i].chargeRatio) * plotH + jitter;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
        const last = history[history.length - 1];
        const dotX = padL + plotW;
        const dotY = padT + (1 - last.chargeRatio) * plotH;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (snap.leakageRate > 0.08) {
        const intensity = Math.min(1, snap.leakageRate * 3.5);
        ctx.strokeStyle = `rgba(255, 130, 90, ${0.18 * intensity})`;
        ctx.lineWidth = 1;
        for (let s = 0; s < 5; s++) {
          const sy = (timeSec * 80 + s * 29) % h;
          ctx.beginPath();
          ctx.moveTo(0, sy);
          ctx.lineTo(w, sy);
          ctx.stroke();
        }
      }
      ctx.font = 'bold 9px "SpaceMono", monospace';
      ctx.fillStyle = "rgba(175, 215, 240, 0.72)";
      ctx.fillText("V(t)=V\u2080(1-e\u207B\u1D57/\u1D40)", padL, h - 4);
      ctx.fillStyle = snap.fuseBurnoutSec > 0 ? "#ff6b6b" : "#7ef7d4";
      const rightLabel = snap.fuseBurnoutSec > 0 ? `FUSE BLOWN ${snap.fuseBurnoutSec.toFixed(1)}s` : `${Math.round(snap.chargeRatio * 100)}% CHG`;
      const m = ctx.measureText(rightLabel);
      ctx.fillText(rightLabel, w - padR - m.width, h - 4);
      ctx.restore();
    }
  };

  // src/ui.ts
  var WorkbenchUI = class {
    circuit;
    audio;
    save;
    actions;
    osc;
    titleOverlay;
    startBtn;
    scoreVal;
    renownVal;
    weatherBadge;
    meteorBanner;
    feedbackToast;
    feedbackTitle;
    feedbackDetail;
    areaSlider;
    areaReadout;
    resSlider;
    resReadout;
    dielButtons = /* @__PURE__ */ new Map();
    polarizerBtn;
    flashBtn;
    overrideBtn;
    capReadout;
    tauReadout;
    chargeReadout;
    energyReadout;
    chargeBarFill;
    chargeBarStatic;
    guideBtn;
    journalBtn;
    muteBtn;
    modalBackdrop;
    modalTitle;
    modalBody;
    modalCloseBtn;
    feedbackTimer = null;
    constructor(circuit, audio, save, actions) {
      this.circuit = circuit;
      this.audio = audio;
      this.save = save;
      this.actions = actions;
      this.titleOverlay = this.req("title-overlay");
      this.startBtn = this.req("btn-start");
      this.scoreVal = this.req("hud-score");
      this.renownVal = this.req("hud-renown");
      this.weatherBadge = this.req("hud-weather");
      this.meteorBanner = this.req("meteor-banner");
      this.feedbackToast = this.req("feedback-toast");
      this.feedbackTitle = this.req("feedback-title");
      this.feedbackDetail = this.req("feedback-detail");
      this.areaSlider = this.req("slider-area");
      this.areaReadout = this.req("val-area");
      this.resSlider = this.req("slider-res");
      this.resReadout = this.req("val-res");
      this.polarizerBtn = this.req("btn-polarizer");
      this.flashBtn = this.req("btn-flash");
      this.overrideBtn = this.req("btn-override");
      this.capReadout = this.req("readout-c");
      this.tauReadout = this.req("readout-tau");
      this.chargeReadout = this.req("readout-q");
      this.energyReadout = this.req("readout-e");
      this.chargeBarFill = this.req("charge-bar-fill");
      this.chargeBarStatic = this.req("charge-bar-static");
      this.guideBtn = this.req("btn-guide");
      this.journalBtn = this.req("btn-journal");
      this.muteBtn = this.req("btn-mute");
      this.modalBackdrop = this.req("modal-backdrop");
      this.modalTitle = this.req("modal-title");
      this.modalBody = this.req("modal-body");
      this.modalCloseBtn = this.req("btn-modal-close");
      const oscCanvas = this.req("oscilloscope-canvas");
      this.osc = new OscilloscopeRenderer(oscCanvas);
      for (const d of DIELECTRIC_LIST) {
        const btn = this.req(`btn-diel-${d.id}`);
        this.dielButtons.set(d.id, btn);
      }
      this.bindEvents();
      this.syncControlsFromCircuit();
      this.updateMuteLabel();
      this.updateControlCopy();
    }
    req(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    updateControlCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      const hint = document.getElementById("flash-shortcut-hint");
      if (hint) {
        hint.textContent = isTouch ? "TAP" : "SPACE";
      }
    }
    bindEvents() {
      const unlockAudio = () => this.audio.unlock();
      window.addEventListener("pointerdown", unlockAudio, { once: true });
      window.addEventListener("keydown", unlockAudio, { once: true });
      this.startBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("click", 0.6);
        this.hideTitleOverlay();
        this.actions.onStartGame();
      });
      this.areaSlider.addEventListener("input", () => {
        this.audio.unlock();
        this.circuit.setPlateArea(parseFloat(this.areaSlider.value));
        this.syncControlsFromCircuit();
      });
      this.areaSlider.addEventListener("change", () => this.audio.play("click", 0.45));
      this.resSlider.addEventListener("input", () => {
        this.audio.unlock();
        this.circuit.setResistance(parseFloat(this.resSlider.value));
        this.syncControlsFromCircuit();
      });
      this.resSlider.addEventListener("change", () => this.audio.play("click", 0.45));
      for (const [id, btn] of this.dielButtons.entries()) {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          this.audio.play("click", 0.55);
          this.circuit.setDielectric(id);
          this.syncControlsFromCircuit();
        });
      }
      this.polarizerBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("click", 0.55);
        this.circuit.setPolarizer(!this.circuit.polarizerOn);
        this.syncControlsFromCircuit();
      });
      this.flashBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.actions.onTriggerFlash();
      });
      this.overrideBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.actions.onTriggerOverride();
      });
      this.guideBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("click", 0.5);
        this.openFieldGuide();
      });
      this.journalBtn.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.play("click", 0.5);
        this.openJournalCovers();
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.unlock();
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.save.muted = next;
        this.updateMuteLabel();
        this.actions.onSaveChanged();
      });
      this.modalCloseBtn.addEventListener("click", () => {
        this.audio.play("click", 0.45);
        this.closeModal();
      });
      this.modalBackdrop.addEventListener("click", (e) => {
        if (e.target === this.modalBackdrop) {
          this.closeModal();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.titleOverlay.classList.contains("visible")) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startBtn.click();
          }
          return;
        }
        if (e.code === "Escape" && this.modalBackdrop.classList.contains("open")) {
          this.closeModal();
          return;
        }
        if (this.modalBackdrop.classList.contains("open")) return;
        if (e.code === "Space") {
          e.preventDefault();
          this.actions.onTriggerFlash();
        } else if (e.code === "KeyF") {
          this.polarizerBtn.click();
        } else if (e.code === "KeyO") {
          this.actions.onTriggerOverride();
        } else if (e.code === "Digit1") {
          this.circuit.setDielectric("air");
          this.audio.play("click", 0.5);
          this.syncControlsFromCircuit();
        } else if (e.code === "Digit2") {
          this.circuit.setDielectric("glass");
          this.audio.play("click", 0.5);
          this.syncControlsFromCircuit();
        } else if (e.code === "Digit3") {
          this.circuit.setDielectric("ceramic");
          this.audio.play("click", 0.5);
          this.syncControlsFromCircuit();
        }
      });
    }
    hideTitleOverlay() {
      document.body.classList.remove("on-title");
      this.titleOverlay.classList.remove("visible");
      this.titleOverlay.setAttribute("aria-hidden", "true");
    }
    syncControlsFromCircuit() {
      this.areaSlider.value = this.circuit.plateAreaCm2.toFixed(1);
      this.areaReadout.textContent = `${this.circuit.plateAreaCm2.toFixed(1)} cm\xB2`;
      this.resSlider.value = this.circuit.resistanceKOhm.toFixed(1);
      this.resReadout.textContent = `${this.circuit.resistanceKOhm.toFixed(1)} k\u03A9`;
      for (const [id, btn] of this.dielButtons.entries()) {
        btn.classList.toggle("active", id === this.circuit.dielectricId);
      }
      this.polarizerBtn.classList.toggle("active", this.circuit.polarizerOn);
      this.polarizerBtn.textContent = this.circuit.polarizerOn ? "QUARTZ FILTER: ON" : "QUARTZ FILTER: OFF";
    }
    updateMuteLabel() {
      this.muteBtn.textContent = this.audio.isMuted() ? "AUDIO: OFF" : "AUDIO: ON";
    }
    setMeteorShowerBanner(active) {
      this.meteorBanner.classList.toggle("visible", active);
    }
    showFeedback(fb) {
      this.feedbackTitle.textContent = fb.title;
      this.feedbackDetail.textContent = fb.detail;
      this.feedbackToast.className = "feedback-toast visible " + fb.outcome;
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
      }
      this.feedbackTimer = window.setTimeout(() => {
        this.feedbackToast.classList.remove("visible");
      }, 3200);
    }
    renderFrame(snap, primaryTarget, score, renown, timeSec) {
      this.scoreVal.textContent = `${score}`;
      this.renownVal.textContent = `${renown}`;
      const weather = WEATHERS[snap.weatherId];
      const driftStr = Math.abs(snap.dielectricDriftPct) >= 1.5 ? ` \xB7 DRIFT ${snap.dielectricDriftPct > 0 ? "+" : ""}${snap.dielectricDriftPct.toFixed(0)}%` : "";
      this.weatherBadge.textContent = `${weather.name.toUpperCase()} \xB7 ${snap.humidityPct}% RH${driftStr}`;
      this.weatherBadge.style.borderColor = weather.badgeColor;
      this.weatherBadge.style.color = weather.badgeColor;
      this.capReadout.textContent = `${Math.round(snap.capacitanceUF)} \xB5F`;
      this.tauReadout.textContent = `${snap.tauSec.toFixed(2)} s`;
      this.chargeReadout.textContent = `${snap.chargeMC.toFixed(0)} mC`;
      this.energyReadout.textContent = `${snap.energyJ.toFixed(1)} J`;
      const pct = Math.round(snap.chargeRatio * 100);
      this.chargeBarFill.style.width = `${pct}%`;
      const diel = DIELECTRICS[snap.dielectricId];
      this.chargeBarFill.style.background = snap.fuseBurnoutSec > 0 ? "linear-gradient(90deg, #8b2020, #ff5555)" : `linear-gradient(90deg, #1b7895, ${diel.colorHex})`;
      this.chargeBarStatic.style.opacity = snap.leakageRate > 0.08 ? `${Math.min(0.85, snap.leakageRate * 3.2)}` : "0";
      const burned = snap.fuseBurnoutSec > 0;
      this.flashBtn.disabled = burned;
      this.overrideBtn.disabled = burned;
      if (burned) {
        this.overrideBtn.textContent = `FUSE RESET ${snap.fuseBurnoutSec.toFixed(1)}s`;
      } else {
        this.overrideBtn.textContent = "BLOW FUSE (120J)";
      }
      const readyForTarget = !burned && primaryTarget !== null && snap.energyJ >= primaryTarget.spec.energyRequiredJ && (!primaryTarget.spec.requiresPolarizer || snap.polarizerOn);
      this.flashBtn.classList.toggle("ready-pulse", readyForTarget);
      this.guideBtn.textContent = `FIELD GUIDE (${this.save.discoveredIds.length}/${SPECIMENS.length})`;
      this.journalBtn.textContent = `JOURNALS (${this.save.unlockedJournalIds.length}/${JOURNAL_COVERS.length})`;
      this.osc.render(this.circuit, snap, primaryTarget, timeSec);
    }
    openFieldGuide() {
      this.modalTitle.textContent = "NOCTURNAL FIELD GUIDE & SPECIMEN SKETCHES";
      this.modalBody.innerHTML = "";
      const grid = document.createElement("div");
      grid.className = "guide-grid";
      for (const spec of SPECIMENS) {
        const discovered = this.save.discoveredIds.includes(spec.id);
        const count = this.save.captureCounts[spec.id] || 0;
        const card = document.createElement("div");
        card.className = "guide-card" + (discovered ? " unlocked" : " locked");
        card.innerHTML = `
        <div class="guide-thumb">
          <img src="${spec.spritePath}" alt="${spec.name}" class="${discovered ? "" : "silhouette"}" />
        </div>
        <div class="guide-info">
          <div class="guide-head">
            <span class="guide-name">${discovered ? spec.name : "UNDISCOVERED SPECIMEN"}</span>
            <span class="guide-tag">${spec.energyRequiredJ} J${spec.requiresPolarizer ? " \xB7 QUARTZ" : ""}</span>
          </div>
          <div class="guide-sci">${discovered ? spec.scientificName + ` \xB7 Captured \xD7${count}` : "Capture in night viewfinder to unlock sketch & notes"}</div>
          <p class="guide-notes">${discovered ? spec.fieldNotes : spec.physicsTip}</p>
        </div>
      `;
        grid.appendChild(card);
      }
      this.modalBody.appendChild(grid);
      this.modalBackdrop.classList.add("open");
    }
    openJournalCovers() {
      this.modalTitle.textContent = "SCIENTIFIC JOURNAL COVERS \xB7 GLOBAL BROADCAST RENOWN";
      this.modalBody.innerHTML = "";
      const grid = document.createElement("div");
      grid.className = "journal-grid";
      for (const cover of JOURNAL_COVERS) {
        const unlocked = this.save.unlockedJournalIds.includes(cover.id);
        const spec = SPECIMEN_MAP[cover.featuredSpecimenId];
        const card = document.createElement("div");
        card.className = "journal-card" + (unlocked ? " unlocked" : " locked");
        card.style.borderColor = unlocked ? cover.accentColor : "rgba(130, 170, 200, 0.22)";
        card.innerHTML = `
        <div class="journal-mast" style="color:${unlocked ? cover.accentColor : "#7a95ad"}">
          <span>${cover.publication}</span>
          <span>${cover.issueNumber}</span>
        </div>
        <div class="journal-art">
          <img src="${spec.spritePath}" alt="${cover.headline}" class="${unlocked ? "" : "silhouette"}" />
        </div>
        <div class="journal-headline">${unlocked ? cover.headline : `LOCKED \xB7 ${cover.renownThreshold} RENOWN`}</div>
        <p class="journal-sub">${unlocked ? cover.subheadline : "Earn broadcast renown from successful night-sky captures to earn this front cover."}</p>
      `;
        grid.appendChild(card);
      }
      this.modalBody.appendChild(grid);
      this.modalBackdrop.classList.add("open");
    }
    closeModal() {
      this.modalBackdrop.classList.remove("open");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    const circuit = new CapacitorCircuit();
    const audio = new AudioManager();
    const save = structuredClone(DEFAULT_SAVE);
    loadSaveData().then((loaded) => {
      Object.assign(save, loaded);
      audio.setMuted(save.muted);
    });
    registerAutoSave(() => save);
    const scene = new WorkbenchScene();
    let ui;
    const handleCaptureFeedback = (fb) => {
      let unlockedNewJournal = false;
      if (fb.outcome === "capture" || fb.outcome === "override_capture") {
        audio.play(fb.outcome === "override_capture" ? "fuse_blow" : "shutter_flash", 0.78);
        audio.play("capture_chime", 0.72);
        navigator.vibrate?.(18);
        if (fb.specimenId) {
          if (!save.discoveredIds.includes(fb.specimenId)) {
            save.discoveredIds.push(fb.specimenId);
            fb.isNewDiscovery = true;
            fb.detail = `NEW FIELD GUIDE ENTRY! ${fb.detail}`;
          }
          save.captureCounts[fb.specimenId] = (save.captureCounts[fb.specimenId] || 0) + 1;
        }
        save.highScore = Math.max(save.highScore, scene.score);
        save.bestRenown = Math.max(save.bestRenown, scene.renown);
        for (const cover of JOURNAL_COVERS) {
          if (scene.renown >= cover.renownThreshold && !save.unlockedJournalIds.includes(cover.id)) {
            save.unlockedJournalIds.push(cover.id);
            unlockedNewJournal = true;
          }
        }
        if (unlockedNewJournal) {
          audio.play("journal_unlock", 0.8);
          fb.detail = `${fb.detail} \xB7 JOURNAL COVER UNLOCKED!`;
        }
        persistSaveData(save);
      } else if (fb.outcome === "underexposed" || fb.outcome === "glare_blocked" || fb.outcome === "no_target") {
        audio.play("dim_flash", 0.65);
      } else if (fb.outcome === "fuse_blackout") {
        audio.play("click", 0.5);
      }
      ui.showFeedback(fb);
    };
    scene.bindExternal(circuit, {
      onCaptureFeedback: handleCaptureFeedback,
      onMeteorShowerChange: (active) => {
        ui.setMeteorShowerBanner(active);
        if (active) audio.play("meteor_alert", 0.72);
      },
      onSparkSound: () => {
        audio.play("spark", 0.28);
      },
      onStateTick: (snap, primaryTarget, timeSec) => {
        audio.updateChargeWhine(snap.chargeRatio, !snap.isDischarging, snap.fuseBurnoutSec > 0);
        ui.renderFrame(snap, primaryTarget, scene.score, scene.renown, timeSec);
        pollHardwareGamepad(circuit, scene, ui);
      }
    });
    ui = new WorkbenchUI(circuit, audio, save, {
      onStartGame: () => {
        scene.startRun();
      },
      onTriggerFlash: () => {
        if (scene.screenMode !== "playing") return;
        scene.attemptCapture(false);
      },
      onTriggerOverride: () => {
        if (scene.screenMode !== "playing") return;
        scene.attemptCapture(true);
      },
      onSaveChanged: () => {
        persistSaveData(save);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#050b16",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true,
        powerPreference: "high-performance"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.style.touchAction = "none";
        canvas.addEventListener("webglcontextlost", (ev) => {
          ev.preventDefault();
          scene.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.paused = false;
        });
      }
    });
    const handle = {
      get state() {
        const snap = circuit.getSnapshot();
        const target = scene.getPrimaryTarget();
        return {
          screen: scene.screenMode,
          score: scene.score,
          renown: scene.renown,
          captures: scene.captures,
          lives: 1,
          circuit: snap,
          activeTargetCount: scene.getActiveTargetCount(),
          activeTargetName: target ? target.spec.name : null,
          meteorShowerActive: scene.meteorShowerActive,
          discoveredCount: save.discoveredIds.length,
          totalSpecimens: SPECIMENS.length,
          player: {
            plateAreaCm2: circuit.plateAreaCm2,
            dielectricId: circuit.dielectricId,
            resistanceKOhm: circuit.resistanceKOhm,
            polarizerOn: circuit.polarizerOn
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.paused = true;
      },
      resume() {
        scene.paused = false;
      },
      startGame() {
        ui.hideTitleOverlay();
        scene.startRun();
      },
      triggerFlash() {
        if (scene.screenMode !== "playing") return null;
        return scene.attemptCapture(false);
      },
      triggerOverride() {
        if (scene.screenMode !== "playing") return null;
        return scene.attemptCapture(true);
      },
      setCircuit(params) {
        if (typeof params.plateAreaCm2 === "number") circuit.setPlateArea(params.plateAreaCm2);
        if (params.dielectricId) circuit.setDielectric(params.dielectricId);
        if (typeof params.resistanceKOhm === "number") circuit.setResistance(params.resistanceKOhm);
        if (typeof params.polarizerOn === "boolean") circuit.setPolarizer(params.polarizerOn);
        ui.syncControlsFromCircuit();
      },
      spawnSpecimen(specimenId) {
        scene.spawnSpecimen(specimenId);
      }
    };
    window.game = handle;
  }
  var prevPadButtons = [false, false, false, false];
  function pollHardwareGamepad(circuit, scene, ui) {
    if (scene.screenMode !== "playing" || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;
    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnX = Boolean(pad.buttons[2]?.pressed);
    const btnY = Boolean(pad.buttons[3]?.pressed);
    if (btnA && !prevPadButtons[0]) scene.attemptCapture(false);
    if (btnX && !prevPadButtons[2]) {
      circuit.setPolarizer(!circuit.polarizerOn);
      ui.syncControlsFromCircuit();
    }
    if (btnY && !prevPadButtons[3]) scene.attemptCapture(true);
    const ax0 = pad.axes[0] || 0;
    const ax2 = pad.axes[2] || 0;
    if (Math.abs(ax0) > 0.25) {
      circuit.setPlateArea(circuit.plateAreaCm2 + ax0 * 0.08);
      ui.syncControlsFromCircuit();
    }
    if (Math.abs(ax2) > 0.25) {
      circuit.setResistance(circuit.resistanceKOhm + ax2 * 0.08);
      ui.syncControlsFromCircuit();
    }
    prevPadButtons = [btnA, false, btnX, btnY];
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxMaktRNy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lLnRzIiwgIi4uL3NyYy9vc2NpbGxvc2NvcGUudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgSk9VUk5BTF9DT1ZFUlMsIFNQRUNJTUVOUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgeyBDYXBhY2l0b3JDaXJjdWl0IH0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFdvcmtiZW5jaFNjZW5lIH0gZnJvbSAnLi9zY2VuZSc7XG5pbXBvcnQgdHlwZSB7IENhcHR1cmVGZWVkYmFjaywgRGllbGVjdHJpY0lkLCBHYW1lSGFuZGxlLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgV29ya2JlbmNoVUkgfSBmcm9tICcuL3VpJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgYmVmb3JlIHJlbmRlcmluZyBDYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgODAwKSldKTtcbiAgfVxuXG4gIGNvbnN0IGNpcmN1aXQgPSBuZXcgQ2FwYWNpdG9yQ2lyY3VpdCgpO1xuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiAgY29uc3Qgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuICAvLyBIeWRyYXRlIHBlcnNpc3RlbnQgc2F2ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIHN0YXJ0dXBcbiAgbG9hZFNhdmVEYXRhKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgT2JqZWN0LmFzc2lnbihzYXZlLCBsb2FkZWQpO1xuICAgIGF1ZGlvLnNldE11dGVkKHNhdmUubXV0ZWQpO1xuICB9KTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHNhdmUpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IFdvcmtiZW5jaFNjZW5lKCk7XG4gIGxldCB1aSE6IFdvcmtiZW5jaFVJO1xuXG4gIGNvbnN0IGhhbmRsZUNhcHR1cmVGZWVkYmFjayA9IChmYjogQ2FwdHVyZUZlZWRiYWNrKTogdm9pZCA9PiB7XG4gICAgbGV0IHVubG9ja2VkTmV3Sm91cm5hbCA9IGZhbHNlO1xuXG4gICAgaWYgKGZiLm91dGNvbWUgPT09ICdjYXB0dXJlJyB8fCBmYi5vdXRjb21lID09PSAnb3ZlcnJpZGVfY2FwdHVyZScpIHtcbiAgICAgIGF1ZGlvLnBsYXkoZmIub3V0Y29tZSA9PT0gJ292ZXJyaWRlX2NhcHR1cmUnID8gJ2Z1c2VfYmxvdycgOiAnc2h1dHRlcl9mbGFzaCcsIDAuNzgpO1xuICAgICAgYXVkaW8ucGxheSgnY2FwdHVyZV9jaGltZScsIDAuNzIpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAgIGlmIChmYi5zcGVjaW1lbklkKSB7XG4gICAgICAgIGlmICghc2F2ZS5kaXNjb3ZlcmVkSWRzLmluY2x1ZGVzKGZiLnNwZWNpbWVuSWQpKSB7XG4gICAgICAgICAgc2F2ZS5kaXNjb3ZlcmVkSWRzLnB1c2goZmIuc3BlY2ltZW5JZCk7XG4gICAgICAgICAgZmIuaXNOZXdEaXNjb3ZlcnkgPSB0cnVlO1xuICAgICAgICAgIGZiLmRldGFpbCA9IGBORVcgRklFTEQgR1VJREUgRU5UUlkhICR7ZmIuZGV0YWlsfWA7XG4gICAgICAgIH1cbiAgICAgICAgc2F2ZS5jYXB0dXJlQ291bnRzW2ZiLnNwZWNpbWVuSWRdID0gKHNhdmUuY2FwdHVyZUNvdW50c1tmYi5zcGVjaW1lbklkXSB8fCAwKSArIDE7XG4gICAgICB9XG5cbiAgICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIHNjZW5lLnNjb3JlKTtcbiAgICAgIHNhdmUuYmVzdFJlbm93biA9IE1hdGgubWF4KHNhdmUuYmVzdFJlbm93biwgc2NlbmUucmVub3duKTtcblxuICAgICAgZm9yIChjb25zdCBjb3ZlciBvZiBKT1VSTkFMX0NPVkVSUykge1xuICAgICAgICBpZiAoc2NlbmUucmVub3duID49IGNvdmVyLnJlbm93blRocmVzaG9sZCAmJiAhc2F2ZS51bmxvY2tlZEpvdXJuYWxJZHMuaW5jbHVkZXMoY292ZXIuaWQpKSB7XG4gICAgICAgICAgc2F2ZS51bmxvY2tlZEpvdXJuYWxJZHMucHVzaChjb3Zlci5pZCk7XG4gICAgICAgICAgdW5sb2NrZWROZXdKb3VybmFsID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAodW5sb2NrZWROZXdKb3VybmFsKSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ2pvdXJuYWxfdW5sb2NrJywgMC44KTtcbiAgICAgICAgZmIuZGV0YWlsID0gYCR7ZmIuZGV0YWlsfSBcdTAwQjcgSk9VUk5BTCBDT1ZFUiBVTkxPQ0tFRCFgO1xuICAgICAgfVxuXG4gICAgICBwZXJzaXN0U2F2ZURhdGEoc2F2ZSk7XG4gICAgfSBlbHNlIGlmIChmYi5vdXRjb21lID09PSAndW5kZXJleHBvc2VkJyB8fCBmYi5vdXRjb21lID09PSAnZ2xhcmVfYmxvY2tlZCcgfHwgZmIub3V0Y29tZSA9PT0gJ25vX3RhcmdldCcpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2RpbV9mbGFzaCcsIDAuNjUpO1xuICAgIH0gZWxzZSBpZiAoZmIub3V0Y29tZSA9PT0gJ2Z1c2VfYmxhY2tvdXQnKSB7XG4gICAgICBhdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgfVxuXG4gICAgdWkuc2hvd0ZlZWRiYWNrKGZiKTtcbiAgfTtcblxuICBzY2VuZS5iaW5kRXh0ZXJuYWwoY2lyY3VpdCwge1xuICAgIG9uQ2FwdHVyZUZlZWRiYWNrOiBoYW5kbGVDYXB0dXJlRmVlZGJhY2ssXG4gICAgb25NZXRlb3JTaG93ZXJDaGFuZ2U6IChhY3RpdmUpID0+IHtcbiAgICAgIHVpLnNldE1ldGVvclNob3dlckJhbm5lcihhY3RpdmUpO1xuICAgICAgaWYgKGFjdGl2ZSkgYXVkaW8ucGxheSgnbWV0ZW9yX2FsZXJ0JywgMC43Mik7XG4gICAgfSxcbiAgICBvblNwYXJrU291bmQ6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NwYXJrJywgMC4yOCk7XG4gICAgfSxcbiAgICBvblN0YXRlVGljazogKHNuYXAsIHByaW1hcnlUYXJnZXQsIHRpbWVTZWMpID0+IHtcbiAgICAgIGF1ZGlvLnVwZGF0ZUNoYXJnZVdoaW5lKHNuYXAuY2hhcmdlUmF0aW8sICFzbmFwLmlzRGlzY2hhcmdpbmcsIHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwKTtcbiAgICAgIHVpLnJlbmRlckZyYW1lKHNuYXAsIHByaW1hcnlUYXJnZXQsIHNjZW5lLnNjb3JlLCBzY2VuZS5yZW5vd24sIHRpbWVTZWMpO1xuICAgICAgcG9sbEhhcmR3YXJlR2FtZXBhZChjaXJjdWl0LCBzY2VuZSwgdWkpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpID0gbmV3IFdvcmtiZW5jaFVJKGNpcmN1aXQsIGF1ZGlvLCBzYXZlLCB7XG4gICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgIHNjZW5lLnN0YXJ0UnVuKCk7XG4gICAgfSxcbiAgICBvblRyaWdnZXJGbGFzaDogKCkgPT4ge1xuICAgICAgaWYgKHNjZW5lLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgc2NlbmUuYXR0ZW1wdENhcHR1cmUoZmFsc2UpO1xuICAgIH0sXG4gICAgb25UcmlnZ2VyT3ZlcnJpZGU6ICgpID0+IHtcbiAgICAgIGlmIChzY2VuZS5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHNjZW5lLmF0dGVtcHRDYXB0dXJlKHRydWUpO1xuICAgIH0sXG4gICAgb25TYXZlQ2hhbmdlZDogKCkgPT4ge1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHNhdmUpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA1MGIxNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLnN0eWxlLnRvdWNoQWN0aW9uID0gJ25vbmUnO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBjaXJjdWl0LmdldFNuYXBzaG90KCk7XG4gICAgICBjb25zdCB0YXJnZXQgPSBzY2VuZS5nZXRQcmltYXJ5VGFyZ2V0KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNjZW5lLnNjcmVlbk1vZGUsXG4gICAgICAgIHNjb3JlOiBzY2VuZS5zY29yZSxcbiAgICAgICAgcmVub3duOiBzY2VuZS5yZW5vd24sXG4gICAgICAgIGNhcHR1cmVzOiBzY2VuZS5jYXB0dXJlcyxcbiAgICAgICAgbGl2ZXM6IDEsXG4gICAgICAgIGNpcmN1aXQ6IHNuYXAsXG4gICAgICAgIGFjdGl2ZVRhcmdldENvdW50OiBzY2VuZS5nZXRBY3RpdmVUYXJnZXRDb3VudCgpLFxuICAgICAgICBhY3RpdmVUYXJnZXROYW1lOiB0YXJnZXQgPyB0YXJnZXQuc3BlYy5uYW1lIDogbnVsbCxcbiAgICAgICAgbWV0ZW9yU2hvd2VyQWN0aXZlOiBzY2VuZS5tZXRlb3JTaG93ZXJBY3RpdmUsXG4gICAgICAgIGRpc2NvdmVyZWRDb3VudDogc2F2ZS5kaXNjb3ZlcmVkSWRzLmxlbmd0aCxcbiAgICAgICAgdG90YWxTcGVjaW1lbnM6IFNQRUNJTUVOUy5sZW5ndGgsXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHBsYXRlQXJlYUNtMjogY2lyY3VpdC5wbGF0ZUFyZWFDbTIsXG4gICAgICAgICAgZGllbGVjdHJpY0lkOiBjaXJjdWl0LmRpZWxlY3RyaWNJZCxcbiAgICAgICAgICByZXNpc3RhbmNlS09obTogY2lyY3VpdC5yZXNpc3RhbmNlS09obSxcbiAgICAgICAgICBwb2xhcml6ZXJPbjogY2lyY3VpdC5wb2xhcml6ZXJPbixcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgdWkuaGlkZVRpdGxlT3ZlcmxheSgpO1xuICAgICAgc2NlbmUuc3RhcnRSdW4oKTtcbiAgICB9LFxuICAgIHRyaWdnZXJGbGFzaCgpIHtcbiAgICAgIGlmIChzY2VuZS5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIHNjZW5lLmF0dGVtcHRDYXB0dXJlKGZhbHNlKTtcbiAgICB9LFxuICAgIHRyaWdnZXJPdmVycmlkZSgpIHtcbiAgICAgIGlmIChzY2VuZS5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIHNjZW5lLmF0dGVtcHRDYXB0dXJlKHRydWUpO1xuICAgIH0sXG4gICAgc2V0Q2lyY3VpdChwYXJhbXM6IHsgcGxhdGVBcmVhQ20yPzogbnVtYmVyOyBkaWVsZWN0cmljSWQ/OiBEaWVsZWN0cmljSWQ7IHJlc2lzdGFuY2VLT2htPzogbnVtYmVyOyBwb2xhcml6ZXJPbj86IGJvb2xlYW4gfSkge1xuICAgICAgaWYgKHR5cGVvZiBwYXJhbXMucGxhdGVBcmVhQ20yID09PSAnbnVtYmVyJykgY2lyY3VpdC5zZXRQbGF0ZUFyZWEocGFyYW1zLnBsYXRlQXJlYUNtMik7XG4gICAgICBpZiAocGFyYW1zLmRpZWxlY3RyaWNJZCkgY2lyY3VpdC5zZXREaWVsZWN0cmljKHBhcmFtcy5kaWVsZWN0cmljSWQpO1xuICAgICAgaWYgKHR5cGVvZiBwYXJhbXMucmVzaXN0YW5jZUtPaG0gPT09ICdudW1iZXInKSBjaXJjdWl0LnNldFJlc2lzdGFuY2UocGFyYW1zLnJlc2lzdGFuY2VLT2htKTtcbiAgICAgIGlmICh0eXBlb2YgcGFyYW1zLnBvbGFyaXplck9uID09PSAnYm9vbGVhbicpIGNpcmN1aXQuc2V0UG9sYXJpemVyKHBhcmFtcy5wb2xhcml6ZXJPbik7XG4gICAgICB1aS5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICAgIH0sXG4gICAgc3Bhd25TcGVjaW1lbihzcGVjaW1lbklkPzogc3RyaW5nKSB7XG4gICAgICBzY2VuZS5zcGF3blNwZWNpbWVuKHNwZWNpbWVuSWQpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbi8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydCAoQSA9IEZsYXNoLCBYID0gUG9sYXJpemVyLCBZID0gT3ZlcnJpZGUsIEQtcGFkL1N0aWNrcyBhZGp1c3QgQXJlYSAmIFJlc2lzdGFuY2UpXG5sZXQgcHJldlBhZEJ1dHRvbnMgPSBbZmFsc2UsIGZhbHNlLCBmYWxzZSwgZmFsc2VdO1xuZnVuY3Rpb24gcG9sbEhhcmR3YXJlR2FtZXBhZChcbiAgY2lyY3VpdDogQ2FwYWNpdG9yQ2lyY3VpdCxcbiAgc2NlbmU6IFdvcmtiZW5jaFNjZW5lLFxuICB1aTogV29ya2JlbmNoVUlcbik6IHZvaWQge1xuICBpZiAoc2NlbmUuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gIGlmICghcGFkKSByZXR1cm47XG5cbiAgY29uc3QgYnRuQSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICBjb25zdCBidG5YID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG4gIGNvbnN0IGJ0blkgPSBCb29sZWFuKHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcblxuICBpZiAoYnRuQSAmJiAhcHJldlBhZEJ1dHRvbnNbMF0pIHNjZW5lLmF0dGVtcHRDYXB0dXJlKGZhbHNlKTtcbiAgaWYgKGJ0blggJiYgIXByZXZQYWRCdXR0b25zWzJdKSB7XG4gICAgY2lyY3VpdC5zZXRQb2xhcml6ZXIoIWNpcmN1aXQucG9sYXJpemVyT24pO1xuICAgIHVpLnN5bmNDb250cm9sc0Zyb21DaXJjdWl0KCk7XG4gIH1cbiAgaWYgKGJ0blkgJiYgIXByZXZQYWRCdXR0b25zWzNdKSBzY2VuZS5hdHRlbXB0Q2FwdHVyZSh0cnVlKTtcblxuICBjb25zdCBheDAgPSBwYWQuYXhlc1swXSB8fCAwO1xuICBjb25zdCBheDIgPSBwYWQuYXhlc1syXSB8fCAwO1xuICBpZiAoTWF0aC5hYnMoYXgwKSA+IDAuMjUpIHtcbiAgICBjaXJjdWl0LnNldFBsYXRlQXJlYShjaXJjdWl0LnBsYXRlQXJlYUNtMiArIGF4MCAqIDAuMDgpO1xuICAgIHVpLnN5bmNDb250cm9sc0Zyb21DaXJjdWl0KCk7XG4gIH1cbiAgaWYgKE1hdGguYWJzKGF4MikgPiAwLjI1KSB7XG4gICAgY2lyY3VpdC5zZXRSZXNpc3RhbmNlKGNpcmN1aXQucmVzaXN0YW5jZUtPaG0gKyBheDIgKiAwLjA4KTtcbiAgICB1aS5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICB9XG5cbiAgcHJldlBhZEJ1dHRvbnMgPSBbYnRuQSwgZmFsc2UsIGJ0blgsIGJ0blldO1xufVxuXG5ib290KCk7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdzaHV0dGVyX2ZsYXNoJ1xuICB8ICdkaW1fZmxhc2gnXG4gIHwgJ3NwYXJrJ1xuICB8ICdmdXNlX2Jsb3cnXG4gIHwgJ2NhcHR1cmVfY2hpbWUnXG4gIHwgJ2pvdXJuYWxfdW5sb2NrJ1xuICB8ICdtZXRlb3JfYWxlcnQnO1xuXG5jb25zdCBTRlhfVVJMUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICBzaHV0dGVyX2ZsYXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zaHV0dGVyX2ZsYXNoLndhdicsXG4gIGRpbV9mbGFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZGltX2ZsYXNoLndhdicsXG4gIHNwYXJrOiAnYXNzZXRzL2F1ZGlvL3NmeF9zcGFyay53YXYnLFxuICBmdXNlX2Jsb3c6ICdhc3NldHMvYXVkaW8vc2Z4X2Z1c2VfYmxvdy53YXYnLFxuICBjYXB0dXJlX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXB0dXJlX2NoaW1lLndhdicsXG4gIGpvdXJuYWxfdW5sb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9qb3VybmFsX3VubG9jay53YXYnLFxuICBtZXRlb3JfYWxlcnQ6ICdhc3NldHMvYXVkaW8vc2Z4X21ldGVvcl9hbGVydC53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhOYW1lLCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3aGluZU9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3aGluZUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFNwYXJrVGltZSA9IDA7XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS5tdXRlZCA9IG11dGVkO1xuICAgICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy53aGluZUdhaW4gJiYgdGhpcy5jdHgpIHtcbiAgICAgIHRoaXMud2hpbmVHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKG11dGVkID8gMCA6IDAuMDA4LCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wOCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jdHggJiYgdGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmxvYWRpbmdTdGFydGVkKSB7XG4gICAgICB0aGlzLmxvYWRpbmdTdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgICAgdGhpcy5pbml0QmdtKCk7XG4gICAgICB0aGlzLmluaXRXaGluZSgpO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5tdXRlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbml0QmdtKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3N0YXJsaWdodC5tcDMnKTtcbiAgICBhdWRpby5sb29wID0gdHJ1ZTtcbiAgICBhdWRpby52b2x1bWUgPSAwLjI4O1xuICAgIGF1ZGlvLm11dGVkID0gdGhpcy5tdXRlZDtcbiAgICB0aGlzLmJnbSA9IGF1ZGlvO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgYXVkaW8ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGluaXRXaGluZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8IHRoaXMud2hpbmVPc2MpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDMyMDtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IDA7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQoKTtcbiAgICAgIHRoaXMud2hpbmVPc2MgPSBvc2M7XG4gICAgICB0aGlzLndoaW5lR2FpbiA9IGdhaW47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXVkaW8gaGFyZHdhcmUgbGltaXRhdGlvbnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1VSTFMpIGFzIFNmeE5hbWVbXSkuZm9yRWFjaCgobmFtZSkgPT4ge1xuICAgICAgZmV0Y2goU0ZYX1VSTFNbbmFtZV0pXG4gICAgICAgIC50aGVuKChyZXMpID0+IChyZXMub2sgPyByZXMuYXJyYXlCdWZmZXIoKSA6IG51bGwpKVxuICAgICAgICAudGhlbigoYnVmKSA9PiAoYnVmID8gY3R4LmRlY29kZUF1ZGlvRGF0YShidWYpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChkZWNvZGVkKSA9PiB7XG4gICAgICAgICAgaWYgKGRlY29kZWQpIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgZGVjb2RlZCk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ2hhcmdlV2hpbmUoY2hhcmdlUmF0aW86IG51bWJlciwgaXNDaGFyZ2luZzogYm9vbGVhbiwgZnVzZUJ1cm5vdXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLndoaW5lT3NjIHx8ICF0aGlzLndoaW5lR2FpbiB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGlmICh0aGlzLm11dGVkIHx8IGZ1c2VCdXJub3V0IHx8ICFpc0NoYXJnaW5nIHx8IGNoYXJnZVJhdGlvID4gMC45ODUgfHwgY2hhcmdlUmF0aW8gPCAwLjAyKSB7XG4gICAgICB0aGlzLndoaW5lR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCBub3csIDAuMTIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdXRoZW50aWMgY2FtZXJhIGZsYXNoIGNhcGFjaXRvciB3aGluZTogZ2VudGxlIHJpc2luZyBzaW5lIHBpdGNoIGFzIHZvbHRhZ2UgY2xpbWJzXG4gICAgY29uc3QgZnJlcSA9IDI2MCArIE1hdGgucG93KGNoYXJnZVJhdGlvLCAxLjM1KSAqIDE0NTA7XG4gICAgY29uc3QgdGFyZ2V0R2FpbiA9IDAuMDEyICogKDEgLSBjaGFyZ2VSYXRpbyAqIDAuNjUpO1xuICAgIHRoaXMud2hpbmVPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZShmcmVxLCBub3csIDAuMDgpO1xuICAgIHRoaXMud2hpbmVHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKG5hbWUgPT09ICdzcGFyaycpIHtcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgaWYgKG5vdyAtIHRoaXMubGFzdFNwYXJrVGltZSA8IDQyMCkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0U3BhcmtUaW1lID0gbm93O1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IERpZWxlY3RyaWNJZCwgRGllbGVjdHJpY1NwZWMsIEpvdXJuYWxDb3ZlclNwZWMsIFNwZWNpbWVuU3BlYywgV2VhdGhlcklkLCBXZWF0aGVyU3BlYyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1VQUExZX1ZPTFRBR0VfViA9IDQwMDsgLy8gNDAwViBwaG90b2ZsYXNoIGNhcGFjaXRvciBiYW5rXG5leHBvcnQgY29uc3QgQkFTRV9DQVBfUEVSX0NNMl9VRiA9IDUwOyAvLyA1MCB1RiBwZXIgY21eMiBlZmZlY3RpdmUgZm9pbCBzdGFja1xuZXhwb3J0IGNvbnN0IE9WRVJSSURFX0ZMQVNIX0VORVJHWV9KID0gMTIwOyAvLyBGdWxsLXBvd2VyIGVtZXJnZW5jeSBmdXNlLWJsb3cgYnVyc3RcbmV4cG9ydCBjb25zdCBGVVNFX0JVUk5PVVRfRFVSQVRJT05fU0VDID0gNC41OyAvLyBCbGFja291dCBwZW5hbHR5IGFmdGVyIGJsb3dpbmcgZnVzZVxuXG5leHBvcnQgY29uc3QgRElFTEVDVFJJQ1M6IFJlY29yZDxEaWVsZWN0cmljSWQsIERpZWxlY3RyaWNTcGVjPiA9IHtcbiAgYWlyOiB7XG4gICAgaWQ6ICdhaXInLFxuICAgIG5hbWU6ICdEcnkgQWlyIEdhcCcsXG4gICAgc2hvcnROYW1lOiAnQWlyIChcdTAzQkE9MSknLFxuICAgIGthcHBhOiAxLjAsXG4gICAgbGVha1NlbnNpdGl2aXR5OiAwLjM1LFxuICAgIGRyaWZ0U2Vuc2l0aXZpdHk6IDAuMjUsXG4gICAgY29sb3JIZXg6ICcjNjZkOWZmJyxcbiAgICBjb2xvckludDogMHg2NmQ5ZmYsXG4gICAgZGVzY3JpcHRpb246ICdMb3dlc3QgY2FwYWNpdGFuY2UgKFx1MDNCQT0xLjApIGZvciB1bHRyYS1mYXN0IFx1MDNDND1SQyByZWNoYXJnZSwgbWluaW1hbCB3ZWF0aGVyIGRyaWZ0LicsXG4gIH0sXG4gIGdsYXNzOiB7XG4gICAgaWQ6ICdnbGFzcycsXG4gICAgbmFtZTogJ0Jvcm9zaWxpY2F0ZSBHbGFzcycsXG4gICAgc2hvcnROYW1lOiAnR2xhc3MgKFx1MDNCQT0yLjUpJyxcbiAgICBrYXBwYTogMi41LFxuICAgIGxlYWtTZW5zaXRpdml0eTogMC43NSxcbiAgICBkcmlmdFNlbnNpdGl2aXR5OiAwLjY1LFxuICAgIGNvbG9ySGV4OiAnIzUyZjJiOCcsXG4gICAgY29sb3JJbnQ6IDB4NTJmMmI4LFxuICAgIGRlc2NyaXB0aW9uOiAnQmFsYW5jZWQgZGllbGVjdHJpYyAoXHUwM0JBPTIuNSkgc3RvcmluZyAyLjVcdTAwRDcgY2hhcmdlIFE9Q1Ygd2l0aCBtb2RlcmF0ZSByZWNoYXJnZSBzcGVlZC4nLFxuICB9LFxuICBjZXJhbWljOiB7XG4gICAgaWQ6ICdjZXJhbWljJyxcbiAgICBuYW1lOiAnQmFyaXVtIFRpdGFuYXRlJyxcbiAgICBzaG9ydE5hbWU6ICdDZXJhbWljIChcdTAzQkE9NSknLFxuICAgIGthcHBhOiA1LjAsXG4gICAgbGVha1NlbnNpdGl2aXR5OiAxLjM1LFxuICAgIGRyaWZ0U2Vuc2l0aXZpdHk6IDEuMjUsXG4gICAgY29sb3JIZXg6ICcjZmZiODRkJyxcbiAgICBjb2xvckludDogMHhmZmI4NGQsXG4gICAgZGVzY3JpcHRpb246ICdIaWdoLXBlcm1pdHRpdml0eSBjZXJhbWljIChcdTAzQkE9NS4wKSBmb3IgbWFzc2l2ZSBzcHJpdGUgYnVyc3RzLCBidXQgbGVha3MgbW9yZSBpbiBodW1pZCBzdG9ybXMuJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBESUVMRUNUUklDX0xJU1Q6IERpZWxlY3RyaWNTcGVjW10gPSBbXG4gIERJRUxFQ1RSSUNTLmFpcixcbiAgRElFTEVDVFJJQ1MuZ2xhc3MsXG4gIERJRUxFQ1RSSUNTLmNlcmFtaWMsXG5dO1xuXG5leHBvcnQgY29uc3QgV0VBVEhFUlM6IFJlY29yZDxXZWF0aGVySWQsIFdlYXRoZXJTcGVjPiA9IHtcbiAgY2xlYXI6IHtcbiAgICBpZDogJ2NsZWFyJyxcbiAgICBuYW1lOiAnQ2xlYXIgQWxwaW5lJyxcbiAgICBodW1pZGl0eVBjdDogMjIsXG4gICAgYmFzZUxlYWtSYXRlOiAwLjAxNSxcbiAgICBkcmlmdEFtcGxpdHVkZTogMC4wMSxcbiAgICBnbGFyZUFscGhhOiAwLjE0LFxuICAgIGJhZGdlQ29sb3I6ICcjNTJmMmI4JyxcbiAgfSxcbiAgbWlzdDoge1xuICAgIGlkOiAnbWlzdCcsXG4gICAgbmFtZTogJ0NvYXN0YWwgTWlzdCcsXG4gICAgaHVtaWRpdHlQY3Q6IDY4LFxuICAgIGJhc2VMZWFrUmF0ZTogMC4xMSxcbiAgICBkcmlmdEFtcGxpdHVkZTogMC4wNTUsXG4gICAgZ2xhcmVBbHBoYTogMC4zMixcbiAgICBiYWRnZUNvbG9yOiAnIzY2ZDlmZicsXG4gIH0sXG4gIHN0b3JtOiB7XG4gICAgaWQ6ICdzdG9ybScsXG4gICAgbmFtZTogJ0lvbml6ZWQgU3Rvcm0nLFxuICAgIGh1bWlkaXR5UGN0OiA5MixcbiAgICBiYXNlTGVha1JhdGU6IDAuMjQsXG4gICAgZHJpZnRBbXBsaXR1ZGU6IDAuMTAsXG4gICAgZ2xhcmVBbHBoYTogMC40OCxcbiAgICBiYWRnZUNvbG9yOiAnI2ZmN2I1NCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV0VBVEhFUl9DWUNMRTogV2VhdGhlcklkW10gPSBbJ2NsZWFyJywgJ21pc3QnLCAnc3Rvcm0nXTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJTUVOUzogU3BlY2ltZW5TcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ21vdGgnLFxuICAgIG5hbWU6ICdMdW5hIE1vdGgnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnQWN0aWFzIGx1bmEnLFxuICAgIGNhdGVnb3J5OiAnd2lsZGxpZmUnLFxuICAgIHNwcml0ZUtleTogJ3Nwcl9tb3RoJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbW90aC5wbmcnLFxuICAgIGVuZXJneVJlcXVpcmVkSjogMTIsXG4gICAgZHVyYXRpb25TZWM6IDQuOCxcbiAgICByZXF1aXJlc1BvbGFyaXplcjogZmFsc2UsXG4gICAgc2NvcmVWYWx1ZTogMTIwLFxuICAgIHJlbm93blZhbHVlOiAxNSxcbiAgICBhbHRpdHVkZUJhbmQ6ICdtaWQnLFxuICAgIG1vdGlvblN0eWxlOiAnZmx1dHRlcicsXG4gICAgZmllbGROb3RlczpcbiAgICAgICdUcmFuc2x1Y2VudCBqYWRlIHdpbmdzIGZsdXR0ZXIgYnJpZWZseSBuZWFyIHRoZSBvYnNlcnZhdG9yeSBkZWNrLiBJdHMgc3dpZnQgZXJyYXRpYyBmbGlnaHQgcmV3YXJkcyBhIG5pbWJsZSwgbG93LVx1MDNDNCBjaXJjdWl0LicsXG4gICAgcGh5c2ljc1RpcDogJ0xvdyBlbmVyZ3kgKDEyIEopOiB1c2UgQWlyIG9yIEdsYXNzIGRpZWxlY3RyaWMgd2l0aCBsb3cgUiBmb3IgcmFwaWQgXHUwM0M0ID0gUkMgcmVjaGFyZ2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnb3dsJyxcbiAgICBuYW1lOiAnQWxwaW5lIEJhcm4gT3dsJyxcbiAgICBzY2llbnRpZmljTmFtZTogJ1R5dG8gYWxiYScsXG4gICAgY2F0ZWdvcnk6ICd3aWxkbGlmZScsXG4gICAgc3ByaXRlS2V5OiAnc3ByX293bCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL293bC5wbmcnLFxuICAgIGVuZXJneVJlcXVpcmVkSjogMjQsXG4gICAgZHVyYXRpb25TZWM6IDYuMixcbiAgICByZXF1aXJlc1BvbGFyaXplcjogZmFsc2UsXG4gICAgc2NvcmVWYWx1ZTogMTYwLFxuICAgIHJlbm93blZhbHVlOiAyMCxcbiAgICBhbHRpdHVkZUJhbmQ6ICdtaWQnLFxuICAgIG1vdGlvblN0eWxlOiAnZ2xpZGUnLFxuICAgIGZpZWxkTm90ZXM6XG4gICAgICAnR2xpZGVzIHNpbGVudGx5IG92ZXIgdGhlIHBpbmUgY2Fub3B5IG9uIHNlcnJhdGVkIGZsaWdodCBmZWF0aGVycy4gUmVxdWlyZXMgYSBzdGVhZHkgbWlkLWVuZXJneSB4ZW5vbiBzdHJvYmUgdG8gZnJlZXplIHdpbmd0aXAgbW90aW9uLicsXG4gICAgcGh5c2ljc1RpcDogJ01lZGl1bSBlbmVyZ3kgKDI0IEopOiB+MzAwXHUyMDEzNTAwIFx1MDBCNUYgY2hhcmdlZCBuZWFyIDQwMCBWIGRlbGl2ZXJzIGNyaXNwIHBsdW1hZ2UgZGV0YWlsLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZveCcsXG4gICAgbmFtZTogJ1NpbHZlciBSaWRnZSBGb3gnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnVnVscGVzIHZ1bHBlcycsXG4gICAgY2F0ZWdvcnk6ICd3aWxkbGlmZScsXG4gICAgc3ByaXRlS2V5OiAnc3ByX2ZveCcsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2ZveC5wbmcnLFxuICAgIGVuZXJneVJlcXVpcmVkSjogMzQsXG4gICAgZHVyYXRpb25TZWM6IDUuOCxcbiAgICByZXF1aXJlc1BvbGFyaXplcjogZmFsc2UsXG4gICAgc2NvcmVWYWx1ZTogMjAwLFxuICAgIHJlbm93blZhbHVlOiAyNSxcbiAgICBhbHRpdHVkZUJhbmQ6ICdyaWRnZScsXG4gICAgbW90aW9uU3R5bGU6ICdwZXJjaCcsXG4gICAgZmllbGROb3RlczpcbiAgICAgICdQYXVzZXMgYWxlcnQgYWxvbmcgdGhlIGRhcmsgZ3Jhbml0ZSByaWRnZS4gRGlzdGFudCByaWRnZSBpbGx1bWluYXRpb24gZGVtYW5kcyBoaWdoZXIgc3RvcmVkIGNoYXJnZSBRID0gQ1YuJyxcbiAgICBwaHlzaWNzVGlwOiAnMzQgSiB0aHJlc2hvbGQ6IGluY3JlYXNlIFBsYXRlIEFyZWEgQSBvciBzdGVwIHVwIHRvIEdsYXNzIChcdTAzQkE9Mi41KSBkaWVsZWN0cmljLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BsYXNtYV9ibHVlJyxcbiAgICBuYW1lOiAnQmx1ZSBKZXQgRmlsYW1lbnQnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnU3RyYXRvc3BoZXJpYyBCbHVlIEpldCcsXG4gICAgY2F0ZWdvcnk6ICdwbGFzbWEnLFxuICAgIHNwcml0ZUtleTogJ3Nwcl9wbGFzbWFfYmx1ZScsXG4gICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BsYXNtYV9ibHVlLnBuZycsXG4gICAgZW5lcmd5UmVxdWlyZWRKOiA0NCxcbiAgICBkdXJhdGlvblNlYzogNS41LFxuICAgIHJlcXVpcmVzUG9sYXJpemVyOiB0cnVlLFxuICAgIHNjb3JlVmFsdWU6IDI4MCxcbiAgICByZW5vd25WYWx1ZTogMzUsXG4gICAgYWx0aXR1ZGVCYW5kOiAnaGlnaCcsXG4gICAgbW90aW9uU3R5bGU6ICdmaWxhbWVudCcsXG4gICAgZmllbGROb3RlczpcbiAgICAgICdBbiBlbHVzaXZlIHVwd2FyZCBjb25lIG9mIGlvbml6ZWQgbml0cm9nZW4gc2hvb3RpbmcgZnJvbSB0aHVuZGVyaGVhZCB0b3BzLiBIaWRkZW4gYnkgYXRtb3NwaGVyaWMgZ2xhcmUgdW50aWwgdGhlIFBvbGFyaXplZCBRdWFydHogRmlsdGVyIGlzIGVuZ2FnZWQuJyxcbiAgICBwaHlzaWNzVGlwOiAnRW5nYWdlIFF1YXJ0eiBQb2xhcml6ZXIgKyBzdG9yZSBcdTIyNjU0NCBKIChHbGFzcyBvciBDZXJhbWljIHBsYXRlcykuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3ByaXRlX3JlZCcsXG4gICAgbmFtZTogJ0NyaW1zb24gTGlnaHRuaW5nIFNwcml0ZScsXG4gICAgc2NpZW50aWZpY05hbWU6ICdNZXNvc3BoZXJpYyBSZWQgU3ByaXRlJyxcbiAgICBjYXRlZ29yeTogJ3Nwcml0ZScsXG4gICAgc3ByaXRlS2V5OiAnc3ByX3Nwcml0ZV9yZWQnLFxuICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9zcHJpdGVfcmVkLnBuZycsXG4gICAgZW5lcmd5UmVxdWlyZWRKOiA2OCxcbiAgICBkdXJhdGlvblNlYzogNS4wLFxuICAgIHJlcXVpcmVzUG9sYXJpemVyOiBmYWxzZSxcbiAgICBzY29yZVZhbHVlOiAzNjAsXG4gICAgcmVub3duVmFsdWU6IDQ1LFxuICAgIGFsdGl0dWRlQmFuZDogJ2hpZ2gnLFxuICAgIG1vdGlvblN0eWxlOiAnZmxpY2tlcicsXG4gICAgZmllbGROb3RlczpcbiAgICAgICdBIHRvd2VyaW5nIGplbGx5ZmlzaCBvZiBtZXNvc3BoZXJpYyBwbGFzbWEgNzUga20gYWJvdmUgc3Rvcm0gY2xvdWRzLiBDYXB0dXJpbmcgaXRzIHRlbmRyaWxzIGRlbWFuZHMgYSBoaWdoLWNhcGFjaXRhbmNlIENlcmFtaWMgYmFuayBvciBhbiBlbWVyZ2VuY3kgRnVzZSBPdmVycmlkZS4nLFxuICAgIHBoeXNpY3NUaXA6ICdIaWdoIGVuZXJneSAoNjggSik6IENlcmFtaWMgKFx1MDNCQT01KSArIGxhcmdlIFBsYXRlIEFyZWEgQSwgb3IgcmlzayBNYW51YWwgRnVzZSBPdmVycmlkZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXRlb3JfZWx2ZScsXG4gICAgbmFtZTogJ01ldGVvci1DaGFpbiBFbHZlIFJpbmcnLFxuICAgIHNjaWVudGlmaWNOYW1lOiAnSW9ub3NwaGVyaWMgRUxWRSBIYWxvJyxcbiAgICBjYXRlZ29yeTogJ21ldGVvcl9jaGFpbicsXG4gICAgc3ByaXRlS2V5OiAnc3ByX21ldGVvcl9lbHZlJyxcbiAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvbWV0ZW9yX2VsdmUucG5nJyxcbiAgICBlbmVyZ3lSZXF1aXJlZEo6IDM4LFxuICAgIGR1cmF0aW9uU2VjOiA0LjIsXG4gICAgcmVxdWlyZXNQb2xhcml6ZXI6IGZhbHNlLFxuICAgIHNjb3JlVmFsdWU6IDMyMCxcbiAgICByZW5vd25WYWx1ZTogNDAsXG4gICAgYWx0aXR1ZGVCYW5kOiAnaGlnaCcsXG4gICAgbW90aW9uU3R5bGU6ICdwdWxzZScsXG4gICAgZmllbGROb3RlczpcbiAgICAgICdUcmlnZ2VyZWQgaW4gcmFwaWQgY2hhaW5zIHdoZW4gZmFsbGluZyBtZXRlb3JvaWRzIGlvbml6ZSB0aGUgdXBwZXIgYXRtb3NwaGVyZS4gT3ZlcnNpemVkIGNoYXJnaW5nIHJlc2lzdG9ycyAobGFyZ2UgXHUwM0M0ID0gUkMpIHJlY2hhcmdlIHRvbyBzbG93bHkgdG8gY2F0Y2ggY29uc2VjdXRpdmUgcmluZ3MuJyxcbiAgICBwaHlzaWNzVGlwOiAnQ2hhaW4gZXZlbnQgKDM4IEosIGZhc3Qgd2luZG93KTogbWluaW1pemUgUiB0byBzaHJpbmsgXHUwM0M0ID0gUkMgd2hpbGUga2VlcGluZyBDIFx1MjI2NSA1MDAgXHUwMEI1RiEnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNQRUNJTUVOX01BUDogUmVjb3JkPHN0cmluZywgU3BlY2ltZW5TcGVjPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgU1BFQ0lNRU5TLm1hcCgocykgPT4gW3MuaWQsIHNdKVxuKTtcblxuZXhwb3J0IGNvbnN0IEpPVVJOQUxfQ09WRVJTOiBKb3VybmFsQ292ZXJTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2NvdmVyX25vY3R1cm5lJyxcbiAgICBpc3N1ZU51bWJlcjogJ1ZPTC4gNDIgXHUwMEI3IE5PLiAwMScsXG4gICAgcHVibGljYXRpb246ICdBTFBJTkUgRklFTEQgTkFUVVJBTElTVCcsXG4gICAgaGVhZGxpbmU6ICdTSUxFTlQgV0lOR1MgQVQgNDAwIFZPTFRTJyxcbiAgICBzdWJoZWFkbGluZTogJ0hpZ2gtc3BlZWQgeGVub24gc3Ryb2JlIHN0dWRpZXMgb2Ygbm9jdHVybmFsIHJpZGdlIGZhdW5hIHVzaW5nIGN1c3RvbSBSQyBmbGFzaCBiYW5rcy4nLFxuICAgIHJlbm93blRocmVzaG9sZDogNDAsXG4gICAgZmVhdHVyZWRTcGVjaW1lbklkOiAnb3dsJyxcbiAgICBhY2NlbnRDb2xvcjogJyM1MmYyYjgnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3Zlcl9wb2xhcicsXG4gICAgaXNzdWVOdW1iZXI6ICdWT0wuIDE4IFx1MDBCNyBOTy4gMDcnLFxuICAgIHB1YmxpY2F0aW9uOiAnT1BUSUNTICYgQVRNT1NQSEVSRScsXG4gICAgaGVhZGxpbmU6ICdUSFJPVUdIIFRIRSBHTEFSRTogQkxVRSBKRVRTJyxcbiAgICBzdWJoZWFkbGluZTogJ1BvbGFyaXplZCBxdWFydHogZmlsdHJhdGlvbiByZXZlYWxzIHN0cmF0b3NwaGVyaWMgbml0cm9nZW4gZmlsYW1lbnRzIGFib3ZlIG1pZG5pZ2h0IHN0b3Jtcy4nLFxuICAgIHJlbm93blRocmVzaG9sZDogMTEwLFxuICAgIGZlYXR1cmVkU3BlY2ltZW5JZDogJ3BsYXNtYV9ibHVlJyxcbiAgICBhY2NlbnRDb2xvcjogJyM2NmQ5ZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3Zlcl9zcHJpdGVzJyxcbiAgICBpc3N1ZU51bWJlcjogJ1ZPTC4gOTQgXHUwMEI3IE5PLiAxMicsXG4gICAgcHVibGljYXRpb246ICdKT1VSTkFMIE9GIEdFT1BIWVNJQ1MnLFxuICAgIGhlYWRsaW5lOiAnTUVTT1NQSEVSSUMgSkVMTFlGSVNIIENBUFRVUkVEJyxcbiAgICBzdWJoZWFkbGluZTogJ0Jhcml1bSB0aXRhbmF0ZSBjYXBhY2l0b3IgYXJyYXlzIHVubG9jayBoaWdoLWVuZXJneSBpbWFnaW5nIG9mIGNyaW1zb24gbGlnaHRuaW5nIHNwcml0ZXMuJyxcbiAgICByZW5vd25UaHJlc2hvbGQ6IDIxMCxcbiAgICBmZWF0dXJlZFNwZWNpbWVuSWQ6ICdzcHJpdGVfcmVkJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZjZiNmInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3Zlcl9tZXRlb3InLFxuICAgIGlzc3VlTnVtYmVyOiAnU1BFQ0lBTCBFRElUSU9OJyxcbiAgICBwdWJsaWNhdGlvbjogJ0dMT0JBTCBBU1RSTy1ESVNQQVRDSCcsXG4gICAgaGVhZGxpbmU6ICdDSEFJTi1SRUFDVElPTiBNRVRFT1IgRUxWRVMnLFxuICAgIHN1YmhlYWRsaW5lOiAnTG93LVx1MDNDNCBSQyB0dW5pbmcgYWNoaWV2ZXMgcmFwaWQtZmlyZSBicm9hZGNhc3QgY2FwdHVyZXMgZHVyaW5nIHBlYWsgUGVyc2VpZCBkZWJyaXMgc2hvd2Vycy4nLFxuICAgIHJlbm93blRocmVzaG9sZDogMzQwLFxuICAgIGZlYXR1cmVkU3BlY2ltZW5JZDogJ21ldGVvcl9lbHZlJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmZmI4NGQnLFxuICB9LFxuXTtcbiIsICJpbXBvcnQge1xuICBCQVNFX0NBUF9QRVJfQ00yX1VGLFxuICBESUVMRUNUUklDUyxcbiAgRlVTRV9CVVJOT1VUX0RVUkFUSU9OX1NFQyxcbiAgT1ZFUlJJREVfRkxBU0hfRU5FUkdZX0osXG4gIFNVUFBMWV9WT0xUQUdFX1YsXG4gIFdFQVRIRVJTLFxufSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBDaXJjdWl0U25hcHNob3QsIERpZWxlY3RyaWNJZCwgV2VhdGhlcklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSGlzdG9yeVNhbXBsZSB7XG4gIHQ6IG51bWJlcjtcbiAgY2hhcmdlUmF0aW86IG51bWJlcjtcbiAgZW5lcmd5SjogbnVtYmVyO1xuICBsZWFrYWdlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDYXBhY2l0b3JDaXJjdWl0IHtcbiAgcHVibGljIHBsYXRlQXJlYUNtMiA9IDQuNTtcbiAgcHVibGljIGRpZWxlY3RyaWNJZDogRGllbGVjdHJpY0lkID0gJ2dsYXNzJztcbiAgcHVibGljIHJlc2lzdGFuY2VLT2htID0gMi4wO1xuICBwdWJsaWMgcG9sYXJpemVyT24gPSBmYWxzZTtcbiAgcHVibGljIHdlYXRoZXJJZDogV2VhdGhlcklkID0gJ2NsZWFyJztcblxuICBwdWJsaWMgdm9sdGFnZVYgPSAwO1xuICBwdWJsaWMgZnVzZUJ1cm5vdXRTZWMgPSAwO1xuICBwdWJsaWMgZGlzY2hhcmdlVmlzdWFsVGltZXIgPSAwO1xuICBwdWJsaWMgc2ltVGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBsYXN0RGlzY2hhcmdlU3RhcnRUaW1lID0gMDtcbiAgcHJpdmF0ZSBoaXN0b3J5OiBIaXN0b3J5U2FtcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBzYW1wbGVBY2N1bSA9IDA7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4SGlzdG9yeSA9IDE0MDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnJlc2V0KHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHByZWNoYXJnZSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXRlQXJlYUNtMiA9IDQuNTtcbiAgICB0aGlzLmRpZWxlY3RyaWNJZCA9ICdnbGFzcyc7XG4gICAgdGhpcy5yZXNpc3RhbmNlS09obSA9IDIuMDtcbiAgICB0aGlzLnBvbGFyaXplck9uID0gZmFsc2U7XG4gICAgdGhpcy53ZWF0aGVySWQgPSAnY2xlYXInO1xuICAgIHRoaXMuZnVzZUJ1cm5vdXRTZWMgPSAwO1xuICAgIHRoaXMuZGlzY2hhcmdlVmlzdWFsVGltZXIgPSAwO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5sYXN0RGlzY2hhcmdlU3RhcnRUaW1lID0gMDtcbiAgICB0aGlzLnZvbHRhZ2VWID0gcHJlY2hhcmdlID8gU1VQUExZX1ZPTFRBR0VfViAqIDAuODIgOiAwO1xuICAgIHRoaXMuaGlzdG9yeSA9IFtdO1xuICAgIHRoaXMuc2FtcGxlQWNjdW0gPSAwO1xuICAgIHRoaXMuc2VlZEluaXRpYWxIaXN0b3J5KCk7XG4gIH1cblxuICBwcml2YXRlIHNlZWRJbml0aWFsSGlzdG9yeSgpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHRhdSA9IE1hdGgubWF4KDAuMTUsIHNuYXAudGF1U2VjKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDYwOyBpKyspIHtcbiAgICAgIGNvbnN0IHJhdGlvID0gaSAvIDU5O1xuICAgICAgY29uc3QgdExvY2FsID0gcmF0aW8gKiBNYXRoLm1pbig2LCB0YXUgKiAyLjIpO1xuICAgICAgY29uc3QgdlJhdGlvID0gKDEgLSBNYXRoLmV4cCgtdExvY2FsIC8gdGF1KSkgKiAodGhpcy52b2x0YWdlViAvIFNVUFBMWV9WT0xUQUdFX1YpO1xuICAgICAgY29uc3QgZUogPSAwLjUgKiAoc25hcC5jYXBhY2l0YW5jZVVGICogMWUtNikgKiBNYXRoLnBvdyh2UmF0aW8gKiBTVVBQTFlfVk9MVEFHRV9WLCAyKTtcbiAgICAgIHRoaXMuaGlzdG9yeS5wdXNoKHtcbiAgICAgICAgdDogLSgoNTkgLSBpKSAqIDAuMDUpLFxuICAgICAgICBjaGFyZ2VSYXRpbzogdlJhdGlvLFxuICAgICAgICBlbmVyZ3lKOiBlSixcbiAgICAgICAgbGVha2FnZTogc25hcC5sZWFrYWdlUmF0ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQbGF0ZUFyZWEoYXJlYUNtMjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDEuMCwgTWF0aC5taW4oMTAuMCwgYXJlYUNtMikpO1xuICAgIC8vIENvbnNlcnZhdGlvbiBvZiBjaGFyZ2UgUSA9IEMqViB3aGVuIHBoeXNpY2FsbHkgc2xpZGluZyBwbGF0ZXMgYXBhcnQvdG9nZXRoZXI6XG4gICAgLy8gSWYgQyBpbmNyZWFzZXMgcmFwaWRseSwgdm9sdGFnZSBkaXBzIHByb3BvcnRpb25hbGx5IChjYXBwZWQgYXQgVjApLlxuICAgIGNvbnN0IG9sZEMgPSB0aGlzLmdldEVmZmVjdGl2ZUNhcGFjaXRhbmNlVUYoKTtcbiAgICB0aGlzLnBsYXRlQXJlYUNtMiA9IE1hdGgucm91bmQoY2xhbXBlZCAqIDEwKSAvIDEwO1xuICAgIGNvbnN0IG5ld0MgPSB0aGlzLmdldEVmZmVjdGl2ZUNhcGFjaXRhbmNlVUYoKTtcbiAgICBpZiAob2xkQyA+IDAgJiYgbmV3QyA+IDApIHtcbiAgICAgIHRoaXMudm9sdGFnZVYgPSBNYXRoLm1pbihTVVBQTFlfVk9MVEFHRV9WLCB0aGlzLnZvbHRhZ2VWICogKG9sZEMgLyBuZXdDKSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldERpZWxlY3RyaWMoaWQ6IERpZWxlY3RyaWNJZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRpZWxlY3RyaWNJZCA9PT0gaWQpIHJldHVybjtcbiAgICBjb25zdCBvbGRDID0gdGhpcy5nZXRFZmZlY3RpdmVDYXBhY2l0YW5jZVVGKCk7XG4gICAgdGhpcy5kaWVsZWN0cmljSWQgPSBpZDtcbiAgICBjb25zdCBuZXdDID0gdGhpcy5nZXRFZmZlY3RpdmVDYXBhY2l0YW5jZVVGKCk7XG4gICAgaWYgKG9sZEMgPiAwICYmIG5ld0MgPiAwKSB7XG4gICAgICB0aGlzLnZvbHRhZ2VWID0gTWF0aC5taW4oU1VQUExZX1ZPTFRBR0VfViwgdGhpcy52b2x0YWdlViAqIChvbGRDIC8gbmV3QykpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRSZXNpc3RhbmNlKGtPaG06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLjUsIE1hdGgubWluKDEwLjAsIGtPaG0pKTtcbiAgICB0aGlzLnJlc2lzdGFuY2VLT2htID0gTWF0aC5yb3VuZChjbGFtcGVkICogMTApIC8gMTA7XG4gIH1cblxuICBwdWJsaWMgc2V0UG9sYXJpemVyKG9uOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wb2xhcml6ZXJPbiA9IG9uO1xuICB9XG5cbiAgcHVibGljIHNldFdlYXRoZXIoaWQ6IFdlYXRoZXJJZCk6IHZvaWQge1xuICAgIHRoaXMud2VhdGhlcklkID0gaWQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0RGllbGVjdHJpY0RyaWZ0RnJhY3Rpb24oKTogbnVtYmVyIHtcbiAgICBjb25zdCBkaWVsID0gRElFTEVDVFJJQ1NbdGhpcy5kaWVsZWN0cmljSWRdO1xuICAgIGNvbnN0IHdlYXRoZXIgPSBXRUFUSEVSU1t0aGlzLndlYXRoZXJJZF07XG4gICAgY29uc3Qgd2F2ZSA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDAuOSkgKiAwLjY1ICsgTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMi4xKSAqIDAuMzU7XG4gICAgcmV0dXJuIHdhdmUgKiB3ZWF0aGVyLmRyaWZ0QW1wbGl0dWRlICogZGllbC5kcmlmdFNlbnNpdGl2aXR5O1xuICB9XG5cbiAgcHVibGljIGdldE5vbWluYWxDYXBhY2l0YW5jZVVGKCk6IG51bWJlciB7XG4gICAgY29uc3QgZGllbCA9IERJRUxFQ1RSSUNTW3RoaXMuZGllbGVjdHJpY0lkXTtcbiAgICByZXR1cm4gQkFTRV9DQVBfUEVSX0NNMl9VRiAqIHRoaXMucGxhdGVBcmVhQ20yICogZGllbC5rYXBwYTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFZmZlY3RpdmVDYXBhY2l0YW5jZVVGKCk6IG51bWJlciB7XG4gICAgY29uc3Qgbm9taW5hbCA9IHRoaXMuZ2V0Tm9taW5hbENhcGFjaXRhbmNlVUYoKTtcbiAgICBjb25zdCBkcmlmdCA9IHRoaXMuZ2V0RGllbGVjdHJpY0RyaWZ0RnJhY3Rpb24oKTtcbiAgICByZXR1cm4gTWF0aC5tYXgoMjUsIG5vbWluYWwgKiAoMSArIGRyaWZ0KSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0VGF1U2Vjb25kcygpOiBudW1iZXIge1xuICAgIC8vIFIgaW4ga09obXMgKDFlMykgKiBDIGluIHVGICgxZS02KSA9IDFlLTMgc2Vjb25kcyBwZXIga09obSp1RlxuICAgIGNvbnN0IGNVRiA9IHRoaXMuZ2V0RWZmZWN0aXZlQ2FwYWNpdGFuY2VVRigpO1xuICAgIHJldHVybiBNYXRoLm1heCgwLjA1LCB0aGlzLnJlc2lzdGFuY2VLT2htICogY1VGICogMWUtMyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TGVha2FnZVJhdGUoKTogbnVtYmVyIHtcbiAgICBjb25zdCBkaWVsID0gRElFTEVDVFJJQ1NbdGhpcy5kaWVsZWN0cmljSWRdO1xuICAgIGNvbnN0IHdlYXRoZXIgPSBXRUFUSEVSU1t0aGlzLndlYXRoZXJJZF07XG4gICAgcmV0dXJuIHdlYXRoZXIuYmFzZUxlYWtSYXRlICogZGllbC5sZWFrU2Vuc2l0aXZpdHk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGR0IDw9IDApIHJldHVybjtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5kaXNjaGFyZ2VWaXN1YWxUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZGlzY2hhcmdlVmlzdWFsVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmRpc2NoYXJnZVZpc3VhbFRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmZ1c2VCdXJub3V0U2VjID4gMCkge1xuICAgICAgdGhpcy5mdXNlQnVybm91dFNlYyA9IE1hdGgubWF4KDAsIHRoaXMuZnVzZUJ1cm5vdXRTZWMgLSBkdCk7XG4gICAgICAvLyBWb2x0YWdlIGRyYWlucyByYXBpZGx5IHdoaWxlIGZ1c2UgaXMgYmxvd25cbiAgICAgIHRoaXMudm9sdGFnZVYgPSBNYXRoLm1heCgwLCB0aGlzLnZvbHRhZ2VWICogTWF0aC5leHAoLWR0ICogNC41KSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmRpc2NoYXJnZVZpc3VhbFRpbWVyID4gMCkge1xuICAgICAgLy8gUmFwaWQgZXhwb25lbnRpYWwgZmxhc2ggdHViZSBkaXNjaGFyZ2VcbiAgICAgIHRoaXMudm9sdGFnZVYgPSBNYXRoLm1heCgwLCB0aGlzLnZvbHRhZ2VWICogTWF0aC5leHAoLWR0ICogMjYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRXhwb25lbnRpYWwgUkMgY2hhcmdpbmcgd2l0aCBodW1pZGl0eSBkaWVsZWN0cmljIGxlYWthZ2U6XG4gICAgICAvLyBkVi9kdCA9IChWMCAtIFYpIC8gdGF1IC0ga19sZWFrICogVlxuICAgICAgY29uc3QgdGF1ID0gdGhpcy5nZXRUYXVTZWNvbmRzKCk7XG4gICAgICBjb25zdCBrTGVhayA9IHRoaXMuZ2V0TGVha2FnZVJhdGUoKTtcbiAgICAgIGNvbnN0IHRvdGFsUmF0ZSA9IDEgLyB0YXUgKyBrTGVhaztcbiAgICAgIGNvbnN0IHZFcSA9IChTVVBQTFlfVk9MVEFHRV9WIC8gdGF1KSAvIHRvdGFsUmF0ZTtcbiAgICAgIGNvbnN0IGRlY2F5ID0gTWF0aC5leHAoLXRvdGFsUmF0ZSAqIGR0KTtcbiAgICAgIHRoaXMudm9sdGFnZVYgPSB2RXEgKyAodGhpcy52b2x0YWdlViAtIHZFcSkgKiBkZWNheTtcbiAgICAgIGlmICh0aGlzLnZvbHRhZ2VWIDwgMCkgdGhpcy52b2x0YWdlViA9IDA7XG4gICAgICBpZiAodGhpcy52b2x0YWdlViA+IFNVUFBMWV9WT0xUQUdFX1YpIHRoaXMudm9sdGFnZVYgPSBTVVBQTFlfVk9MVEFHRV9WO1xuICAgIH1cblxuICAgIHRoaXMuc2FtcGxlQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuc2FtcGxlQWNjdW0gPj0gMC4wNDUpIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW0gPSAwO1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuZ2V0U25hcHNob3QoKTtcbiAgICAgIHRoaXMuaGlzdG9yeS5wdXNoKHtcbiAgICAgICAgdDogdGhpcy5zaW1UaW1lLFxuICAgICAgICBjaGFyZ2VSYXRpbzogc25hcC5jaGFyZ2VSYXRpbyxcbiAgICAgICAgZW5lcmd5Sjogc25hcC5lbmVyZ3lKLFxuICAgICAgICBsZWFrYWdlOiBzbmFwLmxlYWthZ2VSYXRlLFxuICAgICAgfSk7XG4gICAgICBpZiAodGhpcy5oaXN0b3J5Lmxlbmd0aCA+IHRoaXMubWF4SGlzdG9yeSkge1xuICAgICAgICB0aGlzLmhpc3Rvcnkuc2hpZnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZmlyZUZsYXNoKCk6IHsgZW5lcmd5SjogbnVtYmVyOyBibG9ja2VkQnlCdXJub3V0OiBib29sZWFuIH0ge1xuICAgIGlmICh0aGlzLmZ1c2VCdXJub3V0U2VjID4gMCkge1xuICAgICAgcmV0dXJuIHsgZW5lcmd5SjogMCwgYmxvY2tlZEJ5QnVybm91dDogdHJ1ZSB9O1xuICAgIH1cbiAgICBjb25zdCBzbmFwID0gdGhpcy5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IGRlbGl2ZXJlZCA9IHNuYXAuZW5lcmd5SjtcbiAgICB0aGlzLmRpc2NoYXJnZVZpc3VhbFRpbWVyID0gMC4xNDtcbiAgICB0aGlzLmxhc3REaXNjaGFyZ2VTdGFydFRpbWUgPSB0aGlzLnNpbVRpbWU7XG4gICAgdGhpcy52b2x0YWdlViA9IE1hdGgubWF4KDAsIHRoaXMudm9sdGFnZVYgKiAwLjA2KTtcbiAgICB0aGlzLmhpc3RvcnkucHVzaCh7XG4gICAgICB0OiB0aGlzLnNpbVRpbWUsXG4gICAgICBjaGFyZ2VSYXRpbzogdGhpcy52b2x0YWdlViAvIFNVUFBMWV9WT0xUQUdFX1YsXG4gICAgICBlbmVyZ3lKOiAwLFxuICAgICAgbGVha2FnZTogc25hcC5sZWFrYWdlUmF0ZSxcbiAgICB9KTtcbiAgICByZXR1cm4geyBlbmVyZ3lKOiBkZWxpdmVyZWQsIGJsb2NrZWRCeUJ1cm5vdXQ6IGZhbHNlIH07XG4gIH1cblxuICBwdWJsaWMgZmlyZU1hbnVhbE92ZXJyaWRlKCk6IHsgZW5lcmd5SjogbnVtYmVyOyBibG9ja2VkQnlCdXJub3V0OiBib29sZWFuIH0ge1xuICAgIGlmICh0aGlzLmZ1c2VCdXJub3V0U2VjID4gMCkge1xuICAgICAgcmV0dXJuIHsgZW5lcmd5SjogMCwgYmxvY2tlZEJ5QnVybm91dDogdHJ1ZSB9O1xuICAgIH1cbiAgICB0aGlzLmZ1c2VCdXJub3V0U2VjID0gRlVTRV9CVVJOT1VUX0RVUkFUSU9OX1NFQztcbiAgICB0aGlzLmRpc2NoYXJnZVZpc3VhbFRpbWVyID0gMC4yMjtcbiAgICB0aGlzLmxhc3REaXNjaGFyZ2VTdGFydFRpbWUgPSB0aGlzLnNpbVRpbWU7XG4gICAgdGhpcy52b2x0YWdlViA9IDA7XG4gICAgdGhpcy5oaXN0b3J5LnB1c2goe1xuICAgICAgdDogdGhpcy5zaW1UaW1lLFxuICAgICAgY2hhcmdlUmF0aW86IDAsXG4gICAgICBlbmVyZ3lKOiAwLFxuICAgICAgbGVha2FnZTogdGhpcy5nZXRMZWFrYWdlUmF0ZSgpLFxuICAgIH0pO1xuICAgIHJldHVybiB7IGVuZXJneUo6IE9WRVJSSURFX0ZMQVNIX0VORVJHWV9KLCBibG9ja2VkQnlCdXJub3V0OiBmYWxzZSB9O1xuICB9XG5cbiAgcHVibGljIGdldFRpbWVTaW5jZUxhc3REaXNjaGFyZ2UoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5tYXgoMCwgdGhpcy5zaW1UaW1lIC0gdGhpcy5sYXN0RGlzY2hhcmdlU3RhcnRUaW1lKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRIaXN0b3J5KCk6IHJlYWRvbmx5IEhpc3RvcnlTYW1wbGVbXSB7XG4gICAgcmV0dXJuIHRoaXMuaGlzdG9yeTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBDaXJjdWl0U25hcHNob3Qge1xuICAgIGNvbnN0IGNOb21pbmFsID0gdGhpcy5nZXROb21pbmFsQ2FwYWNpdGFuY2VVRigpO1xuICAgIGNvbnN0IGNFZmYgPSB0aGlzLmdldEVmZmVjdGl2ZUNhcGFjaXRhbmNlVUYoKTtcbiAgICBjb25zdCBjRmFyYWRzID0gY0VmZiAqIDFlLTY7XG4gICAgY29uc3QgdGF1U2VjID0gdGhpcy5nZXRUYXVTZWNvbmRzKCk7XG4gICAgY29uc3QgY2hhcmdlUmF0aW8gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB0aGlzLnZvbHRhZ2VWIC8gU1VQUExZX1ZPTFRBR0VfVikpO1xuICAgIGNvbnN0IGNoYXJnZU1DID0gY0VmZiAqIHRoaXMudm9sdGFnZVYgKiAxZS0zOyAvLyB1RiAqIFYgPSB1QyAtPiAqIDFlLTMgPSBtQ1xuICAgIGNvbnN0IGVuZXJneUogPSAwLjUgKiBjRmFyYWRzICogdGhpcy52b2x0YWdlViAqIHRoaXMudm9sdGFnZVY7XG4gICAgY29uc3QgbWF4RW5lcmd5SiA9IDAuNSAqIGNGYXJhZHMgKiBTVVBQTFlfVk9MVEFHRV9WICogU1VQUExZX1ZPTFRBR0VfVjtcbiAgICBjb25zdCB3ZWF0aGVyID0gV0VBVEhFUlNbdGhpcy53ZWF0aGVySWRdO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHBsYXRlQXJlYUNtMjogdGhpcy5wbGF0ZUFyZWFDbTIsXG4gICAgICBkaWVsZWN0cmljSWQ6IHRoaXMuZGllbGVjdHJpY0lkLFxuICAgICAgcmVzaXN0YW5jZUtPaG06IHRoaXMucmVzaXN0YW5jZUtPaG0sXG4gICAgICBjYXBhY2l0YW5jZVVGOiBjRWZmLFxuICAgICAgbm9taW5hbENhcGFjaXRhbmNlVUY6IGNOb21pbmFsLFxuICAgICAgdGF1U2VjLFxuICAgICAgc3VwcGx5Vm9sdGFnZVY6IFNVUFBMWV9WT0xUQUdFX1YsXG4gICAgICB2b2x0YWdlVjogdGhpcy52b2x0YWdlVixcbiAgICAgIGNoYXJnZVJhdGlvLFxuICAgICAgY2hhcmdlTUMsXG4gICAgICBlbmVyZ3lKLFxuICAgICAgbWF4RW5lcmd5SixcbiAgICAgIGxlYWthZ2VSYXRlOiB0aGlzLmdldExlYWthZ2VSYXRlKCksXG4gICAgICBkaWVsZWN0cmljRHJpZnRQY3Q6IHRoaXMuZ2V0RGllbGVjdHJpY0RyaWZ0RnJhY3Rpb24oKSAqIDEwMCxcbiAgICAgIGlzU3Bhcmtpbmc6IHRoaXMuZnVzZUJ1cm5vdXRTZWMgPD0gMCAmJiBjaGFyZ2VSYXRpbyA+PSAwLjc4LFxuICAgICAgaXNEaXNjaGFyZ2luZzogdGhpcy5kaXNjaGFyZ2VWaXN1YWxUaW1lciA+IDAsXG4gICAgICBmdXNlQnVybm91dFNlYzogdGhpcy5mdXNlQnVybm91dFNlYyxcbiAgICAgIHBvbGFyaXplck9uOiB0aGlzLnBvbGFyaXplck9uLFxuICAgICAgd2VhdGhlcklkOiB0aGlzLndlYXRoZXJJZCxcbiAgICAgIGh1bWlkaXR5UGN0OiB3ZWF0aGVyLmh1bWlkaXR5UGN0LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N0YXJsaWdodF9mbGFzaF9yaWdfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RSZW5vd246IDAsXG4gIGRpc2NvdmVyZWRJZHM6IFtdLFxuICBjYXB0dXJlQ291bnRzOiB7fSxcbiAgdW5sb2NrZWRKb3VybmFsSWRzOiBbXSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgbWVtRmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5mdW5jdGlvbiBsb2NhbFJlYWQoa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3KSByZXR1cm4gSlNPTi5wYXJzZShyYXcpO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1GYWxsYmFjay5nZXQoa2V5KTtcbiAgICBpZiAobWVtKSByZXR1cm4gSlNPTi5wYXJzZShtZW0pO1xuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5mdW5jdGlvbiBsb2NhbFdyaXRlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICBtZW1GYWxsYmFjay5zZXQoa2V5LCBzZXJpYWxpemVkKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBjb3VudHM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7fTtcbiAgaWYgKG9iai5jYXB0dXJlQ291bnRzICYmIHR5cGVvZiBvYmouY2FwdHVyZUNvdW50cyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmouY2FwdHVyZUNvdW50cyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh0eXBlb2YgdiA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHYpICYmIHYgPj0gMCkge1xuICAgICAgICBjb3VudHNba10gPSBNYXRoLmZsb29yKHYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiB0eXBlb2Ygb2JqLmhpZ2hTY29yZSA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmouaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RSZW5vd246IHR5cGVvZiBvYmouYmVzdFJlbm93biA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0UmVub3duKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLmJlc3RSZW5vd24pKSA6IDAsXG4gICAgZGlzY292ZXJlZElkczogQXJyYXkuaXNBcnJheShvYmouZGlzY292ZXJlZElkcykgPyBvYmouZGlzY292ZXJlZElkcy5maWx0ZXIoKHgpOiB4IGlzIHN0cmluZyA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpIDogW10sXG4gICAgY2FwdHVyZUNvdW50czogY291bnRzLFxuICAgIHVubG9ja2VkSm91cm5hbElkczogQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRKb3VybmFsSWRzKSA/IG9iai51bmxvY2tlZEpvdXJuYWxJZHMuZmlsdGVyKCh4KTogeCBpcyBzdHJpbmcgPT4gdHlwZW9mIHggPT09ICdzdHJpbmcnKSA6IFtdLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8dW5rbm93bj4oU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKGxvYWRlZCkgcmV0dXJuIHNhbml0aXplU2F2ZShsb2FkZWQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHNhbml0aXplU2F2ZShsb2NhbFJlYWQoU0FWRV9LRVkpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKS5jYXRjaCgoKSA9PiB7XG4gICAgICBsb2NhbFdyaXRlKFNBVkVfS0VZLCBjbGVhbik7XG4gICAgfSk7XG4gIH0gZWxzZSB7XG4gICAgbG9jYWxXcml0ZShTQVZFX0tFWSwgY2xlYW4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNhdmU6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHsgW1NBVkVfS0VZXTogc2FuaXRpemVTYXZlKGdldFNhdmUoKSkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBESUVMRUNUUklDUywgU1BFQ0lNRU5TLCBTUEVDSU1FTl9NQVAsIFdFQVRIRVJTLCBXRUFUSEVSX0NZQ0xFIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB0eXBlIHsgQ2FwYWNpdG9yQ2lyY3VpdCB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgdHlwZSB7IEFjdGl2ZVRhcmdldCwgQ2FwdHVyZUZlZWRiYWNrLCBDaXJjdWl0U25hcHNob3QsIFNwZWNpbWVuU3BlYyB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3RhckRvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNZXRlb3JTdHJlYWsge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUYXJnZXRWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByZXRpY2xlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYmFyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJhckZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvbkNhcHR1cmVGZWVkYmFjazogKGZiOiBDYXB0dXJlRmVlZGJhY2spID0+IHZvaWQ7XG4gIG9uTWV0ZW9yU2hvd2VyQ2hhbmdlOiAoYWN0aXZlOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblNwYXJrU291bmQ6ICgpID0+IHZvaWQ7XG4gIG9uU3RhdGVUaWNrOiAoc25hcDogQ2lyY3VpdFNuYXBzaG90LCBwcmltYXJ5VGFyZ2V0OiBBY3RpdmVUYXJnZXQgfCBudWxsLCB0aW1lU2VjOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3JrYmVuY2hTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2lyY3VpdCE6IENhcGFjaXRvckNpcmN1aXQ7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogU2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBuaWdodFNreUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmtiZW5jaEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNreUZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsYXJlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgcG9sYXJpemVyVGludCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYmVuY2hSaWdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BhcmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhc2hPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB2aWV3ZmluZGVyRnJhbWVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBzdGFyczogU3RhckRvdFtdID0gW107XG4gIHByaXZhdGUgbWV0ZW9yczogTWV0ZW9yU3RyZWFrW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVUYXJnZXRzOiBBY3RpdmVUYXJnZXRbXSA9IFtdO1xuICBwcml2YXRlIHRhcmdldFZpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgVGFyZ2V0VmlzdWFsPigpO1xuICBwcml2YXRlIG5leHRUYXJnZXRVaWQgPSAxO1xuXG4gIHB1YmxpYyBzY3JlZW5Nb2RlOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJyA9ICd0aXRsZSc7XG4gIHB1YmxpYyBwYXVzZWQgPSBmYWxzZTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHJlbm93biA9IDA7XG4gIHB1YmxpYyBjYXB0dXJlcyA9IDA7XG4gIHB1YmxpYyBtZXRlb3JTaG93ZXJBY3RpdmUgPSBmYWxzZTtcblxuICBwcml2YXRlIHNwYXduVGltZXIgPSAxLjA7XG4gIHByaXZhdGUgd2VhdGhlclRpbWVyID0gMjYuMDtcbiAgcHJpdmF0ZSB3ZWF0aGVySWR4ID0gMDtcbiAgcHJpdmF0ZSBtZXRlb3JDeWNsZVRpbWVyID0gMjIuMDtcbiAgcHJpdmF0ZSBtZXRlb3JEdXJhdGlvblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBtZXRlb3JDaGFpblJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgZmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgZmxhc2hDb2xvciA9IDB4ZmZmZmZmO1xuICBwcml2YXRlIHNjZW5lVGltZSA9IDA7XG4gIHByaXZhdGUgc3BhcmtBY2N1bSA9IDA7XG4gIHByaXZhdGUgaXNTY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3MgdXBkYXRlZCBvbiByZXNpemVcbiAgcHJpdmF0ZSBza3lSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgwLCAwLCAxMjgwLCA0MjApO1xuICBwcml2YXRlIGJlbmNoUmVjdCA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgNDIwLCAxMjgwLCAzMDApO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdXb3JrYmVuY2hTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGJpbmRFeHRlcm5hbChjaXJjdWl0OiBDYXBhY2l0b3JDaXJjdWl0LCBjYWxsYmFja3M6IFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5jaXJjdWl0ID0gY2lyY3VpdDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfbmlnaHRfc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uaWdodF9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ193b3JrYmVuY2gnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmtiZW5jaF9zdXJmYWNlLnBuZycpO1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiBTUEVDSU1FTlMpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZShzcGVjLnNwcml0ZUtleSwgc3BlYy5zcHJpdGVQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuaXNTY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmFjdGl2ZVRhcmdldHMgPSBbXTtcbiAgICB0aGlzLnRhcmdldFZpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLm1ldGVvcnMgPSBbXTtcbiAgICB0aGlzLnN0YXJzID0gW107XG4gICAgdGhpcy5zY2VuZVRpbWUgPSAwO1xuICAgIHRoaXMuZmxhc2hBbHBoYSA9IDA7XG5cbiAgICAvLyBTZWVkIHN0YXJmaWVsZFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIDAuNzIsXG4gICAgICAgIHI6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAxLjYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHNwZWVkOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi40LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5uaWdodFNreUJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JnX25pZ2h0X3NreScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5za3lGeEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5nbGFyZU92ZXJsYXkgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4OWVjOWZmLCAwLjE0KS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5wb2xhcml6ZXJUaW50ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDE2NDI1YiwgMC4wKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy52aWV3ZmluZGVyRnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMud29ya2JlbmNoQmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfd29ya2JlbmNoJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5iZW5jaFJpZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuc3BhcmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmZsYXNoT3ZlcmxheSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHhmZmZmZmYsIDApLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgzMCk7XG5cbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaXNTY2VuZVJlYWR5ID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICAvLyBTcGF3biBhbiBhbWJpZW50IHNjZW5pYyBzcGVjaW1lbiBvbiB0aXRsZSBzY3JlZW4gc28gdGhlIGxpdmUgd29ybGQgZmVlbHMgYWxpdmVcbiAgICB0aGlzLnNwYXduU3BlY2ltZW4oJ293bCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNTY2VuZVJlYWR5KSByZXR1cm47XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIGhlaWdodCk7XG5cbiAgICAvLyBTcGxpdCB2aWV3cG9ydDogdXBwZXIgfjU2JSBuaWdodC1za3kgdmlld2ZpbmRlciwgbG93ZXIgfjQ0JSB0b3AtZG93biB3b3JrYmVuY2hcbiAgICBjb25zdCBpc0NvbXBhY3QgPSBoIDwgNTAwO1xuICAgIGNvbnN0IHNreUggPSBNYXRoLnJvdW5kKGggKiAoaXNDb21wYWN0ID8gMC41MCA6IDAuNTYpKTtcbiAgICBjb25zdCBiZW5jaEggPSBoIC0gc2t5SDtcblxuICAgIHRoaXMuc2t5UmVjdC5zZXRUbygwLCAwLCB3LCBza3lIKTtcbiAgICB0aGlzLmJlbmNoUmVjdC5zZXRUbygwLCBza3lILCB3LCBiZW5jaEgpO1xuXG4gICAgLy8gQ292ZXItc2NhbGUgbmlnaHQgc2t5IGFuY2hvcmVkIHRvIGhvcml6b24gYm90dG9tIHNvIHBpbmUgcmlkZ2UgJiBvYnNlcnZhdG9yaWVzIHN0YXkgdmlzaWJsZVxuICAgIHRoaXMubmlnaHRTa3lCZy5zZXRPcmlnaW4oMC41LCAxLjApLnNldFBvc2l0aW9uKHcgKiAwLjUsIHNreUgpO1xuICAgIGNvbnN0IHNreVNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMubmlnaHRTa3lCZy53aWR0aCwgc2t5SCAvIHRoaXMubmlnaHRTa3lCZy5oZWlnaHQpO1xuICAgIHRoaXMubmlnaHRTa3lCZy5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSB3b3JrYmVuY2hcbiAgICB0aGlzLndvcmtiZW5jaEJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIHNreUggKyBiZW5jaEggKiAwLjUpO1xuICAgIGNvbnN0IGJlbmNoU2NhbGUgPSBNYXRoLm1heCh3IC8gdGhpcy53b3JrYmVuY2hCZy53aWR0aCwgYmVuY2hIIC8gdGhpcy53b3JrYmVuY2hCZy5oZWlnaHQpO1xuICAgIHRoaXMud29ya2JlbmNoQmcuc2V0U2NhbGUoYmVuY2hTY2FsZSk7XG5cbiAgICB0aGlzLmdsYXJlT3ZlcmxheS5zZXRQb3NpdGlvbigwLCAwKS5zZXRTaXplKHcsIHNreUgpO1xuICAgIHRoaXMucG9sYXJpemVyVGludC5zZXRQb3NpdGlvbigwLCAwKS5zZXRTaXplKHcsIHNreUgpO1xuICAgIHRoaXMuZmxhc2hPdmVybGF5LnNldFBvc2l0aW9uKDAsIDApLnNldFNpemUodywgc2t5SCk7XG5cbiAgICB0aGlzLmRyYXdWaWV3ZmluZGVyQ2hyb21lKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdWaWV3ZmluZGVyQ2hyb21lKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnZpZXdmaW5kZXJGcmFtZUdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgeyB3aWR0aDogdywgaGVpZ2h0OiBza3lIIH0gPSB0aGlzLnNreVJlY3Q7XG5cbiAgICAvLyBCcmFzcy1hbmQtb2JzaWRpYW4gZGl2aWRlciBiYXIgYmV0d2VlbiB2aWV3ZmluZGVyIGFuZCB3b3JrYmVuY2hcbiAgICBnLmZpbGxTdHlsZSgweDBiMTMyMCwgMSk7XG4gICAgZy5maWxsUmVjdCgwLCBza3lIIC0gNCwgdywgOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhjOTljNTIsIDAuNzgpO1xuICAgIGcubGluZUJldHdlZW4oMCwgc2t5SCwgdywgc2t5SCk7XG5cbiAgICAvLyBDYW1lcmEgdmlld2ZpbmRlciBjb3JuZXIgYnJhY2tldHNcbiAgICBjb25zdCBtID0gTWF0aC5taW4oMjgsIHcgKiAwLjAzKTtcbiAgICBjb25zdCB0b3BTYWZlID0gNTQ7XG4gICAgY29uc3QgYm90U2FmZSA9IHNreUggLSAxODtcbiAgICBjb25zdCBhcm0gPSAyMjtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDdlZjdkNCwgMC40NSk7XG4gICAgLy8gVG9wLWxlZnRcbiAgICBnLmxpbmVCZXR3ZWVuKG0sIHRvcFNhZmUsIG0gKyBhcm0sIHRvcFNhZmUpO1xuICAgIGcubGluZUJldHdlZW4obSwgdG9wU2FmZSwgbSwgdG9wU2FmZSArIGFybSk7XG4gICAgLy8gVG9wLXJpZ2h0XG4gICAgZy5saW5lQmV0d2Vlbih3IC0gbSwgdG9wU2FmZSwgdyAtIG0gLSBhcm0sIHRvcFNhZmUpO1xuICAgIGcubGluZUJldHdlZW4odyAtIG0sIHRvcFNhZmUsIHcgLSBtLCB0b3BTYWZlICsgYXJtKTtcbiAgICAvLyBCb3R0b20tbGVmdFxuICAgIGcubGluZUJldHdlZW4obSwgYm90U2FmZSwgbSArIGFybSwgYm90U2FmZSk7XG4gICAgZy5saW5lQmV0d2VlbihtLCBib3RTYWZlLCBtLCBib3RTYWZlIC0gYXJtKTtcbiAgICAvLyBCb3R0b20tcmlnaHRcbiAgICBnLmxpbmVCZXR3ZWVuKHcgLSBtLCBib3RTYWZlLCB3IC0gbSAtIGFybSwgYm90U2FmZSk7XG4gICAgZy5saW5lQmV0d2Vlbih3IC0gbSwgYm90U2FmZSwgdyAtIG0sIGJvdFNhZmUgLSBhcm0pO1xuXG4gICAgLy8gU3VidGxlIGNlbnRlciB2aWV3ZmluZGVyIGNyb3NzaGFpclxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRvcFNhZmUgKyAoYm90U2FmZSAtIHRvcFNhZmUpICogMC41O1xuICAgIGcubGluZVN0eWxlKDEsIDB4N2VmN2Q0LCAwLjIyKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIDI0KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gMzIsIGN5LCBjeCAtIDE0LCBjeSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCArIDE0LCBjeSwgY3ggKyAzMiwgY3kpO1xuICAgIGcubGluZUJldHdlZW4oY3gsIGN5IC0gMzIsIGN4LCBjeSAtIDE0KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4LCBjeSArIDE0LCBjeCwgY3kgKyAzMik7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yZW5vd24gPSAwO1xuICAgIHRoaXMuY2FwdHVyZXMgPSAwO1xuICAgIHRoaXMud2VhdGhlcklkeCA9IDA7XG4gICAgdGhpcy53ZWF0aGVyVGltZXIgPSAyNi4wO1xuICAgIHRoaXMubWV0ZW9yU2hvd2VyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5tZXRlb3JDeWNsZVRpbWVyID0gMTguMDtcbiAgICB0aGlzLm1ldGVvckR1cmF0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMubWV0ZW9yQ2hhaW5SZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuY2lyY3VpdC5yZXNldCh0cnVlKTtcbiAgICB0aGlzLmNsZWFyQWxsVGFyZ2V0cygpO1xuICAgIC8vIFNwYXduIGFuIGltbWVkaWF0ZSBhY2Nlc3NpYmxlIHRhcmdldCBzbyBnYW1lcGxheSBzdGFydHMgd2l0aCBhY3Rpb24gcmlnaHQgYXdheVxuICAgIHRoaXMuc3Bhd25TcGVjaW1lbignb3dsJyk7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMy41O1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbFRhcmdldHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2aXMgb2YgdGhpcy50YXJnZXRWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy50YXJnZXRWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVUYXJnZXRzID0gW107XG4gIH1cblxuICBwdWJsaWMgc3Bhd25TcGVjaW1lbihmb3JjZWRJZD86IHN0cmluZywgY2hhaW5JbmRleCA9IDApOiBBY3RpdmVUYXJnZXQge1xuICAgIGxldCBzcGVjOiBTcGVjaW1lblNwZWM7XG4gICAgaWYgKGZvcmNlZElkICYmIFNQRUNJTUVOX01BUFtmb3JjZWRJZF0pIHtcbiAgICAgIHNwZWMgPSBTUEVDSU1FTl9NQVBbZm9yY2VkSWRdO1xuICAgIH0gZWxzZSBpZiAodGhpcy5tZXRlb3JTaG93ZXJBY3RpdmUpIHtcbiAgICAgIHNwZWMgPSBTUEVDSU1FTl9NQVAubWV0ZW9yX2VsdmU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdlaWdodGVkIHNlbGVjdGlvbiBiYXNlZCBvbiB3ZWF0aGVyICYgcHJvZ3Jlc3Npb25cbiAgICAgIGNvbnN0IHBvb2w6IFNwZWNpbWVuU3BlY1tdID0gW1xuICAgICAgICBTUEVDSU1FTl9NQVAubW90aCxcbiAgICAgICAgU1BFQ0lNRU5fTUFQLm93bCxcbiAgICAgICAgU1BFQ0lNRU5fTUFQLmZveCxcbiAgICAgICAgU1BFQ0lNRU5fTUFQLnBsYXNtYV9ibHVlLFxuICAgICAgICBTUEVDSU1FTl9NQVAuc3ByaXRlX3JlZCxcbiAgICAgIF07XG4gICAgICBpZiAodGhpcy5jaXJjdWl0LndlYXRoZXJJZCA9PT0gJ3N0b3JtJykge1xuICAgICAgICBwb29sLnB1c2goU1BFQ0lNRU5fTUFQLnNwcml0ZV9yZWQsIFNQRUNJTUVOX01BUC5wbGFzbWFfYmx1ZSk7XG4gICAgICB9XG4gICAgICBzcGVjID0gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICAgIH1cblxuICAgIGxldCBub3JtWSA9IDAuNDU7XG4gICAgaWYgKHNwZWMuYWx0aXR1ZGVCYW5kID09PSAnaGlnaCcpIG5vcm1ZID0gMC4yMiArIE1hdGgucmFuZG9tKCkgKiAwLjE2O1xuICAgIGVsc2UgaWYgKHNwZWMuYWx0aXR1ZGVCYW5kID09PSAnbWlkJykgbm9ybVkgPSAwLjM2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjA7XG4gICAgZWxzZSBub3JtWSA9IDAuNjggKyBNYXRoLnJhbmRvbSgpICogMC4wODtcblxuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICBsZXQgbm9ybVggPSAwLjI0ICsgTWF0aC5yYW5kb20oKSAqIDAuNTI7XG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuXG4gICAgaWYgKHNwZWMubW90aW9uU3R5bGUgPT09ICdnbGlkZScpIHtcbiAgICAgIG5vcm1YID0gZnJvbUxlZnQgPyAwLjE2IDogMC44NDtcbiAgICAgIHZ4ID0gZnJvbUxlZnQgPyAwLjA4NSA6IC0wLjA4NTtcbiAgICB9IGVsc2UgaWYgKHNwZWMubW90aW9uU3R5bGUgPT09ICdmbHV0dGVyJykge1xuICAgICAgbm9ybVggPSAwLjI0ICsgTWF0aC5yYW5kb20oKSAqIDAuNTI7XG4gICAgICB2eCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMTE7XG4gICAgICB2eSA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDQ7XG4gICAgfSBlbHNlIGlmIChzcGVjLm1vdGlvblN0eWxlID09PSAncGVyY2gnKSB7XG4gICAgICBub3JtWCA9IDAuMjIgKyBNYXRoLnJhbmRvbSgpICogMC41NjtcbiAgICB9IGVsc2UgaWYgKHNwZWMubW90aW9uU3R5bGUgPT09ICdwdWxzZScpIHtcbiAgICAgIG5vcm1YID0gMC4yMCArIE1hdGgucmFuZG9tKCkgKiAwLjYwO1xuICAgICAgbm9ybVkgPSAwLjIyICsgTWF0aC5yYW5kb20oKSAqIDAuMjQ7XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0OiBBY3RpdmVUYXJnZXQgPSB7XG4gICAgICB1aWQ6IHRoaXMubmV4dFRhcmdldFVpZCsrLFxuICAgICAgc3BlYyxcbiAgICAgIG5vcm1YLFxuICAgICAgbm9ybVksXG4gICAgICB2eCxcbiAgICAgIHZ5LFxuICAgICAgYWdlOiAwLFxuICAgICAgbWF4QWdlOiBzcGVjLmR1cmF0aW9uU2VjLFxuICAgICAgY2FwdHVyZWQ6IGZhbHNlLFxuICAgICAgbWlzc2VkOiBmYWxzZSxcbiAgICAgIGZhZGVPdXQ6IDEsXG4gICAgICBjaGFpbkluZGV4LFxuICAgIH07XG5cbiAgICB0aGlzLmFjdGl2ZVRhcmdldHMucHVzaCh0YXJnZXQpO1xuICAgIHRoaXMuY3JlYXRlVGFyZ2V0VmlzdWFsKHRhcmdldCk7XG4gICAgcmV0dXJuIHRhcmdldDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGFyZ2V0VmlzdWFsKHRhcmdldDogQWN0aXZlVGFyZ2V0KTogdm9pZCB7XG4gICAgY29uc3QgcHggPSB0aGlzLnNreVJlY3QueCArIHRhcmdldC5ub3JtWCAqIHRoaXMuc2t5UmVjdC53aWR0aDtcbiAgICBjb25zdCBweSA9IHRoaXMuc2t5UmVjdC55ICsgdGFyZ2V0Lm5vcm1ZICogdGhpcy5za3lSZWN0LmhlaWdodDtcblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihweCwgcHkpLnNldERlcHRoKDgpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRhcmdldC5zcGVjLnNwcml0ZUtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIFVuaWZvcm0gc2NhbGUgdGFpbG9yZWQgdG8gdmlld2ZpbmRlciBoZWlnaHRcbiAgICBjb25zdCBkZXNpcmVkSCA9IE1hdGgubWF4KDU4LCBNYXRoLm1pbigxMTgsIHRoaXMuc2t5UmVjdC5oZWlnaHQgKiAwLjI4KSk7XG4gICAgY29uc3Qgc2NhbGUgPSBkZXNpcmVkSCAvIE1hdGgubWF4KDEsIHNwcml0ZS5oZWlnaHQpO1xuICAgIHNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG4gICAgaWYgKHRhcmdldC52eCA8IDAgJiYgKHRhcmdldC5zcGVjLmlkID09PSAnb3dsJyB8fCB0YXJnZXQuc3BlYy5pZCA9PT0gJ2ZveCcpKSB7XG4gICAgICBzcHJpdGUuc2V0RmxpcFgodHJ1ZSk7XG4gICAgfVxuXG4gICAgY29uc3QgcmV0aWNsZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgbGFiZWxUZXh0ID0gdGFyZ2V0LnNwZWMucmVxdWlyZXNQb2xhcml6ZXJcbiAgICAgID8gYCR7dGFyZ2V0LnNwZWMubmFtZX0gXHUwMEI3ICR7dGFyZ2V0LnNwZWMuZW5lcmd5UmVxdWlyZWRKfUogW1FVQVJUWl1gXG4gICAgICA6IGAke3RhcmdldC5zcGVjLm5hbWV9IFx1MDBCNyAke3RhcmdldC5zcGVjLmVuZXJneVJlcXVpcmVkSn1KYDtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCBkZXNpcmVkSCAqIDAuNSArIDEwLCBsYWJlbFRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2VNb25vXCIsIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlOGY3ZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDgsIDE4LCAzMiwgMC43OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICBjb25zdCBiYXJXID0gNzI7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgZGVzaXJlZEggKiAwLjUgKyAzMCwgYmFyVywgNCwgMHgwYjE2MjYsIDAuODUpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgtYmFyVyAqIDAuNSwgZGVzaXJlZEggKiAwLjUgKyAzMCwgYmFyVywgNCwgMHg1MmYyYjgsIDAuOTUpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCByZXRpY2xlLCBsYWJlbCwgYmFyQmcsIGJhckZpbGxdKTtcbiAgICB0aGlzLnRhcmdldFZpc3VhbHMuc2V0KHRhcmdldC51aWQsIHsgY29udGFpbmVyLCBzcHJpdGUsIHJldGljbGUsIGxhYmVsLCBiYXJCZywgYmFyRmlsbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRQcmltYXJ5VGFyZ2V0KCk6IEFjdGl2ZVRhcmdldCB8IG51bGwge1xuICAgIGNvbnN0IGxpdmUgPSB0aGlzLmFjdGl2ZVRhcmdldHMuZmlsdGVyKCh0KSA9PiAhdC5jYXB0dXJlZCAmJiAhdC5taXNzZWQpO1xuICAgIGlmIChsaXZlLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG4gICAgLy8gUHJpb3JpdGl6ZSBoaWdoZXN0LXVyZ2VuY3kgKGNsb3Nlc3QgdG8gZXhwaXJpbmcpXG4gICAgbGl2ZS5zb3J0KChhLCBiKSA9PiBhLm1heEFnZSAtIGEuYWdlIC0gKGIubWF4QWdlIC0gYi5hZ2UpKTtcbiAgICByZXR1cm4gbGl2ZVswXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRBY3RpdmVUYXJnZXRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZVRhcmdldHMuZmlsdGVyKCh0KSA9PiAhdC5jYXB0dXJlZCAmJiAhdC5taXNzZWQpLmxlbmd0aDtcbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0Q2FwdHVyZShpc092ZXJyaWRlOiBib29sZWFuKTogQ2FwdHVyZUZlZWRiYWNrIHtcbiAgICBjb25zdCByZXMgPSBpc092ZXJyaWRlID8gdGhpcy5jaXJjdWl0LmZpcmVNYW51YWxPdmVycmlkZSgpIDogdGhpcy5jaXJjdWl0LmZpcmVGbGFzaCgpO1xuICAgIGlmIChyZXMuYmxvY2tlZEJ5QnVybm91dCkge1xuICAgICAgY29uc3QgZmI6IENhcHR1cmVGZWVkYmFjayA9IHtcbiAgICAgICAgb3V0Y29tZTogJ2Z1c2VfYmxhY2tvdXQnLFxuICAgICAgICB0aXRsZTogJ0ZVU0UgQlVSTk9VVCBCTEFDS09VVCcsXG4gICAgICAgIGRldGFpbDogYFdhaXQgJHt0aGlzLmNpcmN1aXQuZnVzZUJ1cm5vdXRTZWMudG9GaXhlZCgxKX1zIGZvciB0aGVybWFsIGZ1c2UgcmVzZXQuYCxcbiAgICAgICAgZW5lcmd5RGVsaXZlcmVkSjogMCxcbiAgICAgICAgZW5lcmd5UmVxdWlyZWRKOiAwLFxuICAgICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgICByZW5vd25EZWx0YTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNhcHR1cmVGZWVkYmFjayhmYik7XG4gICAgICByZXR1cm4gZmI7XG4gICAgfVxuXG4gICAgY29uc3QgZW5lcmd5ID0gcmVzLmVuZXJneUo7XG4gICAgLy8gVmlzdWFsIGNhbWVyYSBmbGFzaCBidXJzdCBwcm9wb3J0aW9uYWwgdG8gZGVsaXZlcmVkIGVuZXJneVxuICAgIHRoaXMuZmxhc2hDb2xvciA9IGlzT3ZlcnJpZGUgPyAweGZmZTRhOCA6IDB4ZWVmOWZmO1xuICAgIHRoaXMuZmxhc2hBbHBoYSA9IE1hdGgubWluKDAuOTUsIDAuMTggKyBNYXRoLm1pbigxLCBlbmVyZ3kgLyA3MCkgKiAwLjc3KTtcblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0UHJpbWFyeVRhcmdldCgpO1xuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBjb25zdCBmYjogQ2FwdHVyZUZlZWRiYWNrID0ge1xuICAgICAgICBvdXRjb21lOiAnbm9fdGFyZ2V0JyxcbiAgICAgICAgdGl0bGU6ICdFTVBUWSBTS1kgRVhQT1NVUkUnLFxuICAgICAgICBkZXRhaWw6IGBEaXNjaGFyZ2VkICR7ZW5lcmd5LnRvRml4ZWQoMSl9IEogXHUyMDE0IHdhaXQgZm9yIGEgc3ViamVjdCBpbiB0aGUgdmlld2ZpbmRlci5gLFxuICAgICAgICBlbmVyZ3lEZWxpdmVyZWRKOiBlbmVyZ3ksXG4gICAgICAgIGVuZXJneVJlcXVpcmVkSjogMCxcbiAgICAgICAgc2NvcmVEZWx0YTogMCxcbiAgICAgICAgcmVub3duRGVsdGE6IDAsXG4gICAgICB9O1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DYXB0dXJlRmVlZGJhY2soZmIpO1xuICAgICAgcmV0dXJuIGZiO1xuICAgIH1cblxuICAgIGlmICh0YXJnZXQuc3BlYy5yZXF1aXJlc1BvbGFyaXplciAmJiAhdGhpcy5jaXJjdWl0LnBvbGFyaXplck9uKSB7XG4gICAgICBjb25zdCBmYjogQ2FwdHVyZUZlZWRiYWNrID0ge1xuICAgICAgICBvdXRjb21lOiAnZ2xhcmVfYmxvY2tlZCcsXG4gICAgICAgIHRpdGxlOiAnQVRNT1NQSEVSSUMgR0xBUkUgV0FTSEVEIE9VVCcsXG4gICAgICAgIGRldGFpbDogYCR7dGFyZ2V0LnNwZWMubmFtZX0gcmVxdWlyZXMgdGhlIFBvbGFyaXplZCBRdWFydHogRmlsdGVyIE9OIWAsXG4gICAgICAgIGVuZXJneURlbGl2ZXJlZEo6IGVuZXJneSxcbiAgICAgICAgZW5lcmd5UmVxdWlyZWRKOiB0YXJnZXQuc3BlYy5lbmVyZ3lSZXF1aXJlZEosXG4gICAgICAgIHNwZWNpbWVuSWQ6IHRhcmdldC5zcGVjLmlkLFxuICAgICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgICByZW5vd25EZWx0YTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNhcHR1cmVGZWVkYmFjayhmYik7XG4gICAgICByZXR1cm4gZmI7XG4gICAgfVxuXG4gICAgaWYgKGVuZXJneSA8IHRhcmdldC5zcGVjLmVuZXJneVJlcXVpcmVkSikge1xuICAgICAgY29uc3QgZmI6IENhcHR1cmVGZWVkYmFjayA9IHtcbiAgICAgICAgb3V0Y29tZTogJ3VuZGVyZXhwb3NlZCcsXG4gICAgICAgIHRpdGxlOiAnVU5ERVJFWFBPU0VEIFx1MjAxNCBESU0gRkxBU0gnLFxuICAgICAgICBkZXRhaWw6IGBEZWxpdmVyZWQgJHtlbmVyZ3kudG9GaXhlZCgxKX0gSiA8ICR7dGFyZ2V0LnNwZWMuZW5lcmd5UmVxdWlyZWRKfSBKIG5lZWRlZC4gSW5jcmVhc2UgQyAoQXJlYS9cdTAzQkEpIG9yIGxldCBcdTAzQzQ9UkMgY2hhcmdlIWAsXG4gICAgICAgIGVuZXJneURlbGl2ZXJlZEo6IGVuZXJneSxcbiAgICAgICAgZW5lcmd5UmVxdWlyZWRKOiB0YXJnZXQuc3BlYy5lbmVyZ3lSZXF1aXJlZEosXG4gICAgICAgIHNwZWNpbWVuSWQ6IHRhcmdldC5zcGVjLmlkLFxuICAgICAgICBzY29yZURlbHRhOiAwLFxuICAgICAgICByZW5vd25EZWx0YTogMCxcbiAgICAgIH07XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNhcHR1cmVGZWVkYmFjayhmYik7XG4gICAgICByZXR1cm4gZmI7XG4gICAgfVxuXG4gICAgLy8gU3VjY2Vzc2Z1bCBDYXB0dXJlIVxuICAgIHRhcmdldC5jYXB0dXJlZCA9IHRydWU7XG4gICAgY29uc3QgdGltaW5nQm9udXMgPSBNYXRoLnJvdW5kKCgodGFyZ2V0Lm1heEFnZSAtIHRhcmdldC5hZ2UpIC8gdGFyZ2V0Lm1heEFnZSkgKiA1MCk7XG4gICAgY29uc3Qgc2NvcmVEZWx0YSA9IHRhcmdldC5zcGVjLnNjb3JlVmFsdWUgKyB0aW1pbmdCb251cztcbiAgICBjb25zdCByZW5vd25EZWx0YSA9IHRhcmdldC5zcGVjLnJlbm93blZhbHVlO1xuICAgIHRoaXMuc2NvcmUgKz0gc2NvcmVEZWx0YTtcbiAgICB0aGlzLnJlbm93biArPSByZW5vd25EZWx0YTtcbiAgICB0aGlzLmNhcHR1cmVzICs9IDE7XG5cbiAgICBjb25zdCBmYjogQ2FwdHVyZUZlZWRiYWNrID0ge1xuICAgICAgb3V0Y29tZTogaXNPdmVycmlkZSA/ICdvdmVycmlkZV9jYXB0dXJlJyA6ICdjYXB0dXJlJyxcbiAgICAgIHRpdGxlOiBpc092ZXJyaWRlID8gYE9WRVJSSURFIENBUFRVUkU6ICR7dGFyZ2V0LnNwZWMubmFtZS50b1VwcGVyQ2FzZSgpfSFgIDogYENBUFRVUkVEOiAke3RhcmdldC5zcGVjLm5hbWUudG9VcHBlckNhc2UoKX0hYCxcbiAgICAgIGRldGFpbDogaXNPdmVycmlkZVxuICAgICAgICA/IGBFbWVyZ2VuY3kgMTIwIEogYnVyc3Qgc3VjY2VlZGVkIFx1MjAxNCBmdXNlIGJsb3duIGZvciA0LjVzISAoKyR7c2NvcmVEZWx0YX0gcHRzKWBcbiAgICAgICAgOiBgQ3Jpc3AgJHtlbmVyZ3kudG9GaXhlZCgxKX0gSiBleHBvc3VyZSEgKCske3Njb3JlRGVsdGF9IHB0cyBcdTAwQjcgKyR7cmVub3duRGVsdGF9IFJlbm93bilgLFxuICAgICAgZW5lcmd5RGVsaXZlcmVkSjogZW5lcmd5LFxuICAgICAgZW5lcmd5UmVxdWlyZWRKOiB0YXJnZXQuc3BlYy5lbmVyZ3lSZXF1aXJlZEosXG4gICAgICBzcGVjaW1lbklkOiB0YXJnZXQuc3BlYy5pZCxcbiAgICAgIHNjb3JlRGVsdGEsXG4gICAgICByZW5vd25EZWx0YSxcbiAgICB9O1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2FwdHVyZUZlZWRiYWNrKGZiKTtcbiAgICByZXR1cm4gZmI7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc1NjZW5lUmVhZHkgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCBkdCkpO1xuICAgIHRoaXMuc2NlbmVUaW1lICs9IHNhZmVEdDtcblxuICAgIHRoaXMuY2lyY3VpdC5zdGVwKHNhZmVEdCk7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuY2lyY3VpdC5nZXRTbmFwc2hvdCgpO1xuXG4gICAgaWYgKHRoaXMuZmxhc2hBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZmxhc2hBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hBbHBoYSAtIHNhZmVEdCAqIDIuOCk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciAmIE1ldGVvciBTaG93ZXIgcHJvZ3Jlc3Npb24gZHVyaW5nIGFjdGl2ZSBnYW1lcGxheVxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy53ZWF0aGVyVGltZXIgLT0gc2FmZUR0O1xuICAgICAgaWYgKHRoaXMud2VhdGhlclRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy53ZWF0aGVySWR4ID0gKHRoaXMud2VhdGhlcklkeCArIDEpICUgV0VBVEhFUl9DWUNMRS5sZW5ndGg7XG4gICAgICAgIHRoaXMuY2lyY3VpdC5zZXRXZWF0aGVyKFdFQVRIRVJfQ1lDTEVbdGhpcy53ZWF0aGVySWR4XSk7XG4gICAgICAgIHRoaXMud2VhdGhlclRpbWVyID0gMjguMDtcbiAgICAgIH1cblxuICAgICAgaWYgKCF0aGlzLm1ldGVvclNob3dlckFjdGl2ZSkge1xuICAgICAgICB0aGlzLm1ldGVvckN5Y2xlVGltZXIgLT0gc2FmZUR0O1xuICAgICAgICBpZiAodGhpcy5tZXRlb3JDeWNsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLm1ldGVvclNob3dlckFjdGl2ZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tZXRlb3JEdXJhdGlvblRpbWVyID0gMTUuMDtcbiAgICAgICAgICB0aGlzLm1ldGVvckNoYWluUmVtYWluaW5nID0gMztcbiAgICAgICAgICB0aGlzLnNwYXduVGltZXIgPSAwLjY7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25NZXRlb3JTaG93ZXJDaGFuZ2UodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubWV0ZW9yRHVyYXRpb25UaW1lciAtPSBzYWZlRHQ7XG4gICAgICAgIC8vIFNwYXduIGZhbGxpbmcgbWV0ZW9yIHN0cmVha3NcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCBzYWZlRHQgKiAzLjgpIHtcbiAgICAgICAgICB0aGlzLm1ldGVvcnMucHVzaCh7XG4gICAgICAgICAgICB4OiAwLjEgKyBNYXRoLnJhbmRvbSgpICogMC44NSxcbiAgICAgICAgICAgIHk6IC0wLjA1LFxuICAgICAgICAgICAgdng6IC0wLjI1IC0gTWF0aC5yYW5kb20oKSAqIDAuMixcbiAgICAgICAgICAgIHZ5OiAwLjQyICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLm1ldGVvckR1cmF0aW9uVGltZXIgPD0gMCkge1xuICAgICAgICAgIHRoaXMubWV0ZW9yU2hvd2VyQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5tZXRlb3JDeWNsZVRpbWVyID0gMjguMDtcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbk1ldGVvclNob3dlckNoYW5nZShmYWxzZSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gU3Bhd24gdGFyZ2V0c1xuICAgICAgdGhpcy5zcGF3blRpbWVyIC09IHNhZmVEdDtcbiAgICAgIGNvbnN0IGxpdmVDb3VudCA9IHRoaXMuZ2V0QWN0aXZlVGFyZ2V0Q291bnQoKTtcbiAgICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiBsaXZlQ291bnQgPCAyKSB7XG4gICAgICAgIGlmICh0aGlzLm1ldGVvclNob3dlckFjdGl2ZSAmJiB0aGlzLm1ldGVvckNoYWluUmVtYWluaW5nID4gMCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGVjaW1lbignbWV0ZW9yX2VsdmUnLCA0IC0gdGhpcy5tZXRlb3JDaGFpblJlbWFpbmluZyk7XG4gICAgICAgICAgdGhpcy5tZXRlb3JDaGFpblJlbWFpbmluZyAtPSAxO1xuICAgICAgICAgIC8vIFJhcGlkIGNoYWluLXJlYWN0aW9uIHNwYWNpbmcgcHVuaXNoZXMgb3ZlcnNpemVkIHJlc2lzdG9ycyFcbiAgICAgICAgICB0aGlzLnNwYXduVGltZXIgPSAyLjY7XG4gICAgICAgIH0gZWxzZSBpZiAobGl2ZUNvdW50ID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blNwZWNpbWVuKCk7XG4gICAgICAgICAgdGhpcy5zcGF3blRpbWVyID0gNC4yO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IDIuODtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBLZWVwIDEgYW1iaWVudCB0YXJnZXQgZ2VudGx5IGRyaWZ0aW5nIG9uIHRpdGxlIHNjcmVlblxuICAgICAgaWYgKHRoaXMuZ2V0QWN0aXZlVGFyZ2V0Q291bnQoKSA9PT0gMCkge1xuICAgICAgICB0aGlzLnNwYXduU3BlY2ltZW4oJ293bCcpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBtZXRlb3JzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWV0ZW9ycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbSA9IHRoaXMubWV0ZW9yc1tpXTtcbiAgICAgIG0ubGlmZSArPSBzYWZlRHQ7XG4gICAgICBtLnggKz0gbS52eCAqIHNhZmVEdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogc2FmZUR0O1xuICAgICAgaWYgKG0ubGlmZSA+PSBtLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5tZXRlb3JzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYWN0aXZlIHRhcmdldHNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5hY3RpdmVUYXJnZXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hY3RpdmVUYXJnZXRzW2ldO1xuICAgICAgaWYgKCF0LmNhcHR1cmVkICYmICF0Lm1pc3NlZCkge1xuICAgICAgICB0LmFnZSArPSBzYWZlRHQ7XG4gICAgICAgIHQubm9ybVggKz0gdC52eCAqIHNhZmVEdDtcbiAgICAgICAgdC5ub3JtWSArPSB0LnZ5ICogc2FmZUR0O1xuICAgICAgICBpZiAodC5ub3JtWCA8IDAuMTQgfHwgdC5ub3JtWCA+IDAuODYpIHQudnggKj0gLTE7XG4gICAgICAgIGlmICh0Lm5vcm1ZIDwgMC4xNiB8fCB0Lm5vcm1ZID4gMC43NikgdC52eSAqPSAtMTtcbiAgICAgICAgaWYgKHQuYWdlID49IHQubWF4QWdlKSB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICAgICAgdC5hZ2UgPSAwO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0Lm1pc3NlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0LmZhZGVPdXQgPSBNYXRoLm1heCgwLCB0LmZhZGVPdXQgLSBzYWZlRHQgKiAyLjQpO1xuICAgICAgICBpZiAodC5mYWRlT3V0IDw9IDApIHtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnRhcmdldFZpc3VhbHMuZ2V0KHQudWlkKTtcbiAgICAgICAgICBpZiAodmlzKSB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnRhcmdldFZpc3VhbHMuZGVsZXRlKHQudWlkKTtcbiAgICAgICAgICB0aGlzLmFjdGl2ZVRhcmdldHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNUYXJnZXRWaXN1YWwodCwgc25hcCk7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHNreSBlZmZlY3RzLCB3b3JrYmVuY2ggc2NoZW1hdGljLCBzcGFya3MsIGFuZCBvdmVybGF5c1xuICAgIHRoaXMucmVuZGVyU2t5Rngoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJXb3JrYmVuY2hSaWcoc25hcCk7XG4gICAgdGhpcy5yZW5kZXJTcGFya3Moc25hcCwgc2FmZUR0KTtcblxuICAgIGNvbnN0IHdlYXRoZXIgPSBXRUFUSEVSU1tzbmFwLndlYXRoZXJJZF07XG4gICAgdGhpcy5nbGFyZU92ZXJsYXkuc2V0QWxwaGEoc25hcC5wb2xhcml6ZXJPbiA/IHdlYXRoZXIuZ2xhcmVBbHBoYSAqIDAuMTQgOiB3ZWF0aGVyLmdsYXJlQWxwaGEpO1xuICAgIHRoaXMucG9sYXJpemVyVGludC5zZXRBbHBoYShzbmFwLnBvbGFyaXplck9uID8gMC4xOCA6IDAuMCk7XG4gICAgdGhpcy5mbGFzaE92ZXJsYXkuc2V0RmlsbFN0eWxlKHRoaXMuZmxhc2hDb2xvciwgdGhpcy5mbGFzaEFscGhhKTtcblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhdGVUaWNrKHNuYXAsIHRoaXMuZ2V0UHJpbWFyeVRhcmdldCgpLCB0aGlzLnNjZW5lVGltZSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNUYXJnZXRWaXN1YWwodDogQWN0aXZlVGFyZ2V0LCBzbmFwOiBDaXJjdWl0U25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCB2aXMgPSB0aGlzLnRhcmdldFZpc3VhbHMuZ2V0KHQudWlkKTtcbiAgICBpZiAoIXZpcykgcmV0dXJuO1xuXG4gICAgY29uc3QgYm9iID1cbiAgICAgIHQuc3BlYy5tb3Rpb25TdHlsZSA9PT0gJ2ZsdXR0ZXInXG4gICAgICAgID8gTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiA3ICsgdC51aWQpICogOVxuICAgICAgICA6IHQuc3BlYy5tb3Rpb25TdHlsZSA9PT0gJ2dsaWRlJ1xuICAgICAgICAgID8gTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiAzLjIgKyB0LnVpZCkgKiA1XG4gICAgICAgICAgOiAwO1xuXG4gICAgY29uc3QgcHggPSB0aGlzLnNreVJlY3QueCArIHQubm9ybVggKiB0aGlzLnNreVJlY3Qud2lkdGg7XG4gICAgY29uc3QgcHkgPSB0aGlzLnNreVJlY3QueSArIHQubm9ybVkgKiB0aGlzLnNreVJlY3QuaGVpZ2h0ICsgYm9iO1xuICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocHgsIHB5KTtcblxuICAgIC8vIEZhaW50IHBsYXNtYSBmaWxhbWVudHMgYXJlIGRpbW1lZCBieSBnbGFyZSB1bmxlc3MgUG9sYXJpemVkIFF1YXJ0eiBGaWx0ZXIgaXMgT04hXG4gICAgY29uc3QgZ2xhcmVPYnNjdXJlZCA9IHQuc3BlYy5yZXF1aXJlc1BvbGFyaXplciAmJiAhc25hcC5wb2xhcml6ZXJPbjtcbiAgICBjb25zdCBwdWxzZUFscGhhID1cbiAgICAgIHQuc3BlYy5tb3Rpb25TdHlsZSA9PT0gJ2ZsaWNrZXInXG4gICAgICAgID8gMC43OCArIE1hdGguc2luKHRoaXMuc2NlbmVUaW1lICogMTgpICogMC4xOFxuICAgICAgICA6IHQuc3BlYy5tb3Rpb25TdHlsZSA9PT0gJ3B1bHNlJ1xuICAgICAgICAgID8gMC44NSArIE1hdGguc2luKHRoaXMuc2NlbmVUaW1lICogOCkgKiAwLjE1XG4gICAgICAgICAgOiAxLjA7XG5cbiAgICBjb25zdCBiYXNlQWxwaGEgPSBnbGFyZU9ic2N1cmVkID8gMC4yNCA6IHB1bHNlQWxwaGE7XG4gICAgdmlzLnNwcml0ZS5zZXRBbHBoYShiYXNlQWxwaGEgKiB0LmZhZGVPdXQpO1xuICAgIHZpcy5jb250YWluZXIuc2V0QWxwaGEodC5mYWRlT3V0KTtcblxuICAgIC8vIEZsaXAgaG9yaXpvbnRhbGx5IGlmIGJvdW5jaW5nIGJhY2tcbiAgICBpZiAodC5zcGVjLmlkID09PSAnb3dsJyB8fCB0LnNwZWMuaWQgPT09ICdmb3gnKSB7XG4gICAgICB2aXMuc3ByaXRlLnNldEZsaXBYKHQudnggPCAwKTtcbiAgICB9XG5cbiAgICAvLyBUYXJnZXQgcmV0aWNsZSBjb2xvciByZWZsZWN0cyByZWFkaW5lc3MgKGVuZXJneSBtZXQgKyBwb2xhcml6ZXIgbWV0KVxuICAgIGNvbnN0IGVuZXJneVJlYWR5ID0gc25hcC5lbmVyZ3lKID49IHQuc3BlYy5lbmVyZ3lSZXF1aXJlZEo7XG4gICAgY29uc3QgZnVsbHlSZWFkeSA9IGVuZXJneVJlYWR5ICYmICFnbGFyZU9ic2N1cmVkICYmIHNuYXAuZnVzZUJ1cm5vdXRTZWMgPD0gMDtcbiAgICBjb25zdCByZXRpY2xlQ29sb3IgPSB0LmNhcHR1cmVkID8gMHg1MmYyYjggOiBmdWxseVJlYWR5ID8gMHg1MmYyYjggOiBnbGFyZU9ic2N1cmVkID8gMHg2NmQ5ZmYgOiAweGZmYjg0ZDtcblxuICAgIGNvbnN0IHIgPSBNYXRoLm1heCgzMiwgdmlzLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC41Mik7XG4gICAgdmlzLnJldGljbGUuY2xlYXIoKTtcbiAgICB2aXMucmV0aWNsZS5saW5lU3R5bGUoMiwgcmV0aWNsZUNvbG9yLCB0LmNhcHR1cmVkID8gMC45NSA6IDAuNzIpO1xuICAgIGNvbnN0IGFyYyA9IDEyO1xuICAgIHZpcy5yZXRpY2xlLmxpbmVCZXR3ZWVuKC1yLCAtciwgLXIgKyBhcmMsIC1yKTtcbiAgICB2aXMucmV0aWNsZS5saW5lQmV0d2VlbigtciwgLXIsIC1yLCAtciArIGFyYyk7XG4gICAgdmlzLnJldGljbGUubGluZUJldHdlZW4ociwgLXIsIHIgLSBhcmMsIC1yKTtcbiAgICB2aXMucmV0aWNsZS5saW5lQmV0d2VlbihyLCAtciwgciwgLXIgKyBhcmMpO1xuICAgIHZpcy5yZXRpY2xlLmxpbmVCZXR3ZWVuKC1yLCByLCAtciArIGFyYywgcik7XG4gICAgdmlzLnJldGljbGUubGluZUJldHdlZW4oLXIsIHIsIC1yLCByIC0gYXJjKTtcbiAgICB2aXMucmV0aWNsZS5saW5lQmV0d2VlbihyLCByLCByIC0gYXJjLCByKTtcbiAgICB2aXMucmV0aWNsZS5saW5lQmV0d2VlbihyLCByLCByLCByIC0gYXJjKTtcblxuICAgIC8vIFJlbWFpbmluZyB0aW1lIGJhclxuICAgIGNvbnN0IHJlbWFpbiA9IE1hdGgubWF4KDAsIDEgLSB0LmFnZSAvIHQubWF4QWdlKTtcbiAgICB2aXMuYmFyRmlsbC5zZXRTY2FsZShyZW1haW4sIDEpO1xuICAgIHZpcy5iYXJGaWxsLnNldEZpbGxTdHlsZShyZW1haW4gPCAwLjI4ID8gMHhmZjZiNmIgOiByZXRpY2xlQ29sb3IsIDAuOTUpO1xuICAgIHZpcy5sYWJlbC5zZXRUZXh0KFxuICAgICAgZ2xhcmVPYnNjdXJlZFxuICAgICAgICA/IGBHTEFSRSBPQlNDVVJFRCBcdTAwQjcgRU5BQkxFIFFVQVJUWiBGSUxURVJgXG4gICAgICAgIDogYCR7dC5zcGVjLm5hbWV9IFx1MDBCNyAke3Quc3BlYy5lbmVyZ3lSZXF1aXJlZEp9SmBcbiAgICApO1xuICAgIHZpcy5sYWJlbC5zZXRDb2xvcihmdWxseVJlYWR5ID8gJyM3ZWY3ZDQnIDogZ2xhcmVPYnNjdXJlZCA/ICcjN2ZkOGZmJyA6ICcjZmZkMjg1Jyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNreUZ4KHNuYXA6IENpcmN1aXRTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnNreUZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB7IHdpZHRoOiB3LCBoZWlnaHQ6IHNreUggfSA9IHRoaXMuc2t5UmVjdDtcblxuICAgIC8vIFR3aW5rbGluZyBzdGFyc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zY2VuZVRpbWUgKiBzLnNwZWVkICsgcy5waGFzZSkpO1xuICAgICAgZy5maWxsU3R5bGUoMHhkOGVjZmYsIGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCAqIHcsIHMueSAqIHNreUgsIHMucik7XG4gICAgfVxuXG4gICAgLy8gTWV0ZW9yIHNob3dlciBzdHJlYWtzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubWV0ZW9ycykge1xuICAgICAgY29uc3QgYSA9IDEgLSBtLmxpZmUgLyBtLm1heExpZmU7XG4gICAgICBjb25zdCBzeCA9IG0ueCAqIHc7XG4gICAgICBjb25zdCBzeSA9IG0ueSAqIHNreUg7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZkMjg1LCBhICogMC45KTtcbiAgICAgIGcubGluZUJldHdlZW4oc3gsIHN5LCBzeCAtIG0udnggKiB3ICogMC4xNCwgc3kgLSBtLnZ5ICogc2t5SCAqIDAuMTQpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBzeSwgMi4yKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcmFpbi9odW1pZGl0eSBtaXN0IHN0cmVha3MgZHVyaW5nIHN0b3JtXG4gICAgaWYgKHNuYXAud2VhdGhlcklkID09PSAnc3Rvcm0nKSB7XG4gICAgICBnLmxpbmVTdHlsZSgxLCAweDg5YjhlNiwgMC4xNCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnggPSAoKGkgKiA4MyArIHRoaXMuc2NlbmVUaW1lICogMTkwKSAlICh3ICsgNjApKSAtIDMwO1xuICAgICAgICBjb25zdCByeSA9ICgoaSAqIDU3ICsgdGhpcy5zY2VuZVRpbWUgKiAzNDApICUgc2t5SCk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocngsIHJ5LCByeCAtIDgsIHJ5ICsgMTgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyV29ya2JlbmNoUmlnKHNuYXA6IENpcmN1aXRTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmJlbmNoUmlnR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB7IHgsIHksIHdpZHRoOiB3LCBoZWlnaHQ6IGggfSA9IHRoaXMuYmVuY2hSZWN0O1xuICAgIGNvbnN0IGRpZWwgPSBESUVMRUNUUklDU1tzbmFwLmRpZWxlY3RyaWNJZF07XG5cbiAgICAvLyBEcmF3IHRvcC1kb3duIHBhcmFsbGVsLXBsYXRlIGNhcGFjaXRvciBzY2hlbWF0aWMgY2VudGVyZWQgYmVoaW5kIHRoZSB3b3JrYmVuY2ggY29uc29sZVxuICAgIGNvbnN0IGN4ID0geCArIHcgKiAwLjU7XG4gICAgY29uc3QgY3kgPSB5ICsgaCAqIDAuMjA7XG4gICAgY29uc3QgcGxhdGVXID0gTWF0aC5taW4odyAqIDAuMjIsIDYyICsgc25hcC5wbGF0ZUFyZWFDbTIgKiAxMyk7XG4gICAgY29uc3QgcGxhdGVIID0gOTtcbiAgICBjb25zdCBnYXAgPSAxNjtcblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIGNoYXJnZSBoYWxvIHVuZGVyIGNhcGFjaXRvciBwbGF0ZXNcbiAgICBpZiAoc25hcC5jaGFyZ2VSYXRpbyA+IDAuMDUgJiYgc25hcC5mdXNlQnVybm91dFNlYyA8PSAwKSB7XG4gICAgICBnLmZpbGxTdHlsZShkaWVsLmNvbG9ySW50LCAwLjEwICsgc25hcC5jaGFyZ2VSYXRpbyAqIDAuMTgpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBwbGF0ZVcgKiAwLjU4LCBjeSAtIGdhcCAtIDEwLCBwbGF0ZVcgKiAxLjE2LCBnYXAgKiAyICsgMjAsIDEwKTtcbiAgICB9XG5cbiAgICAvLyBEaWVsZWN0cmljIHNsYWIgYmV0d2VlbiBwbGF0ZXNcbiAgICBjb25zdCBzbGFiQWxwaGEgPSBzbmFwLmRpZWxlY3RyaWNJZCA9PT0gJ2FpcicgPyAwLjE2IDogMC40NTtcbiAgICBnLmZpbGxTdHlsZShkaWVsLmNvbG9ySW50LCBzbGFiQWxwaGEpO1xuICAgIGcuZmlsbFJlY3QoY3ggLSBwbGF0ZVcgKiAwLjQ4LCBjeSAtIGdhcCAqIDAuNSwgcGxhdGVXICogMC45NiwgZ2FwKTtcblxuICAgIC8vIFRvcCAmIGJvdHRvbSBtZXRhbGxpYyBjYXBhY2l0b3IgcGxhdGVzXG4gICAgY29uc3QgcGxhdGVDb2xvciA9IHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwID8gMHg2YjNhM2EgOiAweGM5OWM1MjtcbiAgICBnLmZpbGxTdHlsZShwbGF0ZUNvbG9yLCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBsYXRlVyAqIDAuNSwgY3kgLSBnYXAgKiAwLjUgLSBwbGF0ZUgsIHBsYXRlVywgcGxhdGVILCAzKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBsYXRlVyAqIDAuNSwgY3kgKyBnYXAgKiAwLjUsIHBsYXRlVywgcGxhdGVILCAzKTtcblxuICAgIC8vIEdsb3dpbmcgY29wcGVyIGJ1cyBiYXJzIGxlYWRpbmcgbGVmdC9yaWdodCBhY3Jvc3Mgd29ya2JlbmNoXG4gICAgY29uc3Qgd2lyZUNvbG9yID0gc25hcC5mdXNlQnVybm91dFNlYyA+IDAgPyAweGZmNTU1NSA6IGRpZWwuY29sb3JJbnQ7XG4gICAgZy5saW5lU3R5bGUoMiwgd2lyZUNvbG9yLCAwLjQgKyBzbmFwLmNoYXJnZVJhdGlvICogMC41NSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCAtIHBsYXRlVyAqIDAuNSAtIDYwLCBjeSwgY3ggLSBwbGF0ZVcgKiAwLjUsIGN5KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgcGxhdGVXICogMC41LCBjeSwgY3ggKyBwbGF0ZVcgKiAwLjUgKyA2MCwgY3kpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTcGFya3Moc25hcDogQ2lyY3VpdFNuYXBzaG90LCBkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuc3BhcmtHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHsgeCwgeSwgd2lkdGg6IHcsIGhlaWdodDogaCB9ID0gdGhpcy5iZW5jaFJlY3Q7XG5cbiAgICAvLyBTcGFyayBhcmNpbmcgc3RhdGljIHNob2NrcyBkYW5jZSBhY3Jvc3Mgd29ya2JlbmNoIGVkZ2VzIGFzIGNoYXJnZSBwZWFrcyFcbiAgICBpZiAoc25hcC5pc1NwYXJraW5nKSB7XG4gICAgICB0aGlzLnNwYXJrQWNjdW0gKz0gZHQ7XG4gICAgICBjb25zdCBpbnRlbnNpdHkgPSAoc25hcC5jaGFyZ2VSYXRpbyAtIDAuNzgpIC8gMC4yMjtcbiAgICAgIGNvbnN0IGFyY0NvdW50ID0gMiArIE1hdGguZmxvb3IoaW50ZW5zaXR5ICogNCk7XG4gICAgICBjb25zdCBkaWVsID0gRElFTEVDVFJJQ1Nbc25hcC5kaWVsZWN0cmljSWRdO1xuXG4gICAgICBpZiAodGhpcy5zcGFya0FjY3VtID4gMC4zNSkge1xuICAgICAgICB0aGlzLnNwYXJrQWNjdW0gPSAwO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNwYXJrU291bmQoKTtcbiAgICAgIH1cblxuICAgICAgZm9yIChsZXQgYSA9IDA7IGEgPCBhcmNDb3VudDsgYSsrKSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBhcmNzIGFsb25nIHRvcCBiZW5jaCBlZGdlIGFuZCBsZWZ0L3JpZ2h0IGVkZ2VzXG4gICAgICAgIGNvbnN0IGVkZ2UgPSBhICUgMztcbiAgICAgICAgbGV0IHN4OiBudW1iZXI7XG4gICAgICAgIGxldCBzeTogbnVtYmVyO1xuICAgICAgICBsZXQgZXg6IG51bWJlcjtcbiAgICAgICAgbGV0IGV5OiBudW1iZXI7XG4gICAgICAgIGlmIChlZGdlID09PSAwKSB7XG4gICAgICAgICAgc3ggPSB4ICsgdyAqICgwLjIgKyBNYXRoLnJhbmRvbSgpICogMC42KTtcbiAgICAgICAgICBzeSA9IHkgKyAzO1xuICAgICAgICAgIGV4ID0gc3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MDtcbiAgICAgICAgICBleSA9IHkgKyAxOCArIE1hdGgucmFuZG9tKCkgKiAyNDtcbiAgICAgICAgfSBlbHNlIGlmIChlZGdlID09PSAxKSB7XG4gICAgICAgICAgc3ggPSB4ICsgNjtcbiAgICAgICAgICBzeSA9IHkgKyBoICogKDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC42NSk7XG4gICAgICAgICAgZXggPSB4ICsgMjggKyBNYXRoLnJhbmRvbSgpICogMjY7XG4gICAgICAgICAgZXkgPSBzeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDU1O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHN4ID0geCArIHcgLSA2O1xuICAgICAgICAgIHN5ID0geSArIGggKiAoMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjY1KTtcbiAgICAgICAgICBleCA9IHggKyB3IC0gMjggLSBNYXRoLnJhbmRvbSgpICogMjY7XG4gICAgICAgICAgZXkgPSBzeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDU1O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmFkaW5nIGFyY3Mgd2hlbiBodW1pZGl0eSBsZWFrYWdlIGlzIGhpZ2hcbiAgICAgICAgY29uc3QgbGVha0ZhZGUgPSBzbmFwLmxlYWthZ2VSYXRlID4gMC4xID8gMC40NSArIDAuNTUgKiBNYXRoLnJhbmRvbSgpIDogMC45MjtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgZGllbC5jb2xvckludCwgbGVha0ZhZGUpO1xuICAgICAgICB0aGlzLmRyYXdKYWdnZWRCb2x0KGcsIHN4LCBzeSwgZXgsIGV5LCA1KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMSwgMHhmZmZmZmYsIGxlYWtGYWRlICogMC44NSk7XG4gICAgICAgIHRoaXMuZHJhd0phZ2dlZEJvbHQoZywgc3gsIHN5LCBleCwgZXksIDUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc25hcC5mdXNlQnVybm91dFNlYyA+IDApIHtcbiAgICAgIC8vIFJlZCBidXJub3V0IHNwYXJrcyBhdCB0b3Agb2YgYmVuY2ggZHVyaW5nIGZ1c2UgYmxhY2tvdXRcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZmY1NTU1LCAwLjc1KTtcbiAgICAgIGNvbnN0IGN4ID0geCArIHcgKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IHkgKyAyMDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIHRoaXMuZHJhd0phZ2dlZEJvbHQoXG4gICAgICAgICAgZyxcbiAgICAgICAgICBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQwLFxuICAgICAgICAgIGN5LFxuICAgICAgICAgIGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOTUsXG4gICAgICAgICAgY3kgKyAxNCArIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgICA0XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SmFnZ2VkQm9sdChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICBzZWdtZW50czogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDAsIHkwKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgIGNvbnN0IGYgPSBpIC8gc2VnbWVudHM7XG4gICAgICBjb25zdCBqeCA9IHgwICsgKHgxIC0geDApICogZiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0O1xuICAgICAgY29uc3QgankgPSB5MCArICh5MSAtIHkwKSAqIGYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNDtcbiAgICAgIGcubGluZVRvKGp4LCBqeSk7XG4gICAgfVxuICAgIGcubGluZVRvKHgxLCB5MSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBESUVMRUNUUklDUywgU1VQUExZX1ZPTFRBR0VfViB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7IENhcGFjaXRvckNpcmN1aXQgfSBmcm9tICcuL3BoeXNpY3MnO1xuaW1wb3J0IHR5cGUgeyBBY3RpdmVUYXJnZXQsIENpcmN1aXRTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgT3NjaWxsb3Njb3BlUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ09zY2lsbG9zY29wZSAyRCBjb250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKFxuICAgIGNpcmN1aXQ6IENhcGFjaXRvckNpcmN1aXQsXG4gICAgc25hcDogQ2lyY3VpdFNuYXBzaG90LFxuICAgIHByaW1hcnlUYXJnZXQ6IEFjdGl2ZVRhcmdldCB8IG51bGwsXG4gICAgdGltZVNlYzogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMTIwLCBNYXRoLnJvdW5kKHJlY3Qud2lkdGgpKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoNjQsIE1hdGgucm91bmQocmVjdC5oZWlnaHQpKTtcbiAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5yb3VuZCh3ICogZHByKTtcbiAgICBjb25zdCB0YXJnZXRIID0gTWF0aC5yb3VuZChoICogZHByKTtcbiAgICBpZiAodGhpcy5jYW52YXMud2lkdGggIT09IHRhcmdldFcgfHwgdGhpcy5jYW52YXMuaGVpZ2h0ICE9PSB0YXJnZXRIKSB7XG4gICAgICB0aGlzLmNhbnZhcy53aWR0aCA9IHRhcmdldFc7XG4gICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgIH1cblxuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKGRwciwgZHByKTtcblxuICAgIC8vIEJhY2tncm91bmQgQ1JUIHBob3NwaG9yIGRhcmsgc2xhdGVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMwNzExMWMnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBvc2NpbGxvc2NvcGUgZ3JpZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDcyLCAxNjgsIDIxMiwgMC4xNCknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGNvbnN0IGNvbHMgPSA2O1xuICAgIGNvbnN0IHJvd3MgPSA0O1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgY29sczsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gKHcgLyBjb2xzKSAqIGk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHgsIDApO1xuICAgICAgY3R4LmxpbmVUbyh4LCBoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaiA9IDE7IGogPCByb3dzOyBqKyspIHtcbiAgICAgIGNvbnN0IHkgPSAoaCAvIHJvd3MpICogajtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgeSk7XG4gICAgICBjdHgubGluZVRvKHcsIHkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IHBhZEwgPSA4O1xuICAgIGNvbnN0IHBhZFIgPSA4O1xuICAgIGNvbnN0IHBhZFQgPSAxNDtcbiAgICBjb25zdCBwYWRCID0gMTQ7XG4gICAgY29uc3QgcGxvdFcgPSB3IC0gcGFkTCAtIHBhZFI7XG4gICAgY29uc3QgcGxvdEggPSBoIC0gcGFkVCAtIHBhZEI7XG5cbiAgICAvLyBUaGVvcmV0aWNhbCBleHBvbmVudGlhbCBjdXJ2ZSBwcmV2aWV3OiBWKHQpL1YwID0gMSAtIGVeKC10L3RhdSkgYWNyb3NzIDZzIHdpbmRvd1xuICAgIGNvbnN0IHdpbmRvd1NlYyA9IDYuMDtcbiAgICBjb25zdCB0YXUgPSBNYXRoLm1heCgwLjA1LCBzbmFwLnRhdVNlYyk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgxMzAsIDE5NSwgMjU1LCAwLjMyKSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDQ4OyBpKyspIHtcbiAgICAgIGNvbnN0IGZyYWMgPSBpIC8gNDg7XG4gICAgICBjb25zdCB0ID0gZnJhYyAqIHdpbmRvd1NlYztcbiAgICAgIGNvbnN0IHlWYWwgPSAxIC0gTWF0aC5leHAoLXQgLyB0YXUpO1xuICAgICAgY29uc3QgcHggPSBwYWRMICsgZnJhYyAqIHBsb3RXO1xuICAgICAgY29uc3QgcHkgPSBwYWRUICsgKDEgLSB5VmFsKSAqIHBsb3RIO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgIH1cbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIE1hcmsgMSp0YXUgKDYzLjIlIFYwKSBpZiBpbnNpZGUgNnMgd2luZG93XG4gICAgaWYgKHRhdSA8PSB3aW5kb3dTZWMpIHtcbiAgICAgIGNvbnN0IHRhdVggPSBwYWRMICsgKHRhdSAvIHdpbmRvd1NlYykgKiBwbG90VztcbiAgICAgIGNvbnN0IHRhdVkgPSBwYWRUICsgKDEgLSAwLjYzMikgKiBwbG90SDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDI1NSwgMTg0LCA3NywgMC40NSknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRhdVgsIHBhZFQgKyBwbG90SCk7XG4gICAgICBjdHgubGluZVRvKHRhdVgsIHRhdVkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmI4NGQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyh0YXVYLCB0YXVZLCAyLjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMDAsIDExMCwgMC45KSc7XG4gICAgICBjdHguZmlsbFRleHQoJzFcdTAzQzQnLCBNYXRoLm1pbih3IC0gMTgsIHRhdVggKyAzKSwgTWF0aC5tYXgoMTAsIHRhdVkgLSAzKSk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IEVuZXJneSBUaHJlc2hvbGQgbGluZSBtYXBwZWQgdG8gcmVxdWlyZWQgdm9sdGFnZSByYXRpbzogVl9yZXEgPSBzcXJ0KDIqRV9yZXEgLyBDKSAvIFYwXG4gICAgaWYgKHByaW1hcnlUYXJnZXQgJiYgIXByaW1hcnlUYXJnZXQuY2FwdHVyZWQpIHtcbiAgICAgIGNvbnN0IGNGYXJhZHMgPSBzbmFwLmNhcGFjaXRhbmNlVUYgKiAxZS02O1xuICAgICAgY29uc3QgdlJlcSA9IE1hdGguc3FydCgoMiAqIHByaW1hcnlUYXJnZXQuc3BlYy5lbmVyZ3lSZXF1aXJlZEopIC8gTWF0aC5tYXgoMWUtOSwgY0ZhcmFkcykpO1xuICAgICAgY29uc3QgcmVxUmF0aW8gPSB2UmVxIC8gU1VQUExZX1ZPTFRBR0VfVjtcbiAgICAgIGlmIChyZXFSYXRpbyA8PSAxLjApIHtcbiAgICAgICAgY29uc3QgdHkgPSBwYWRUICsgKDEgLSByZXFSYXRpbykgKiBwbG90SDtcbiAgICAgICAgY29uc3QgbWV0ID0gc25hcC5lbmVyZ3lKID49IHByaW1hcnlUYXJnZXQuc3BlYy5lbmVyZ3lSZXF1aXJlZEo7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgM10pO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtZXQgPyAncmdiYSg4MiwgMjQyLCAxODQsIDAuODUpJyA6ICdyZ2JhKDI1NSwgMTA3LCAxMDcsIDAuODUpJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHBhZEwsIHR5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhwYWRMICsgcGxvdFcsIHR5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAgIGN0eC5mb250ID0gJ2JvbGQgOXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBtZXQgPyAnIzUyZjJiOCcgOiAnI2ZmN2I3Yic7XG4gICAgICAgIGN0eC5maWxsVGV4dChcbiAgICAgICAgICBgUkVRICR7cHJpbWFyeVRhcmdldC5zcGVjLmVuZXJneVJlcXVpcmVkSn1KYCxcbiAgICAgICAgICBwYWRMICsgMyxcbiAgICAgICAgICBNYXRoLm1heCgxMCwgdHkgLSAzKVxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVW5kZXJzaXplZCBjYXBhY2l0b3Igd2FybmluZyBvbiBncmFwaCFcbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCA5cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY2YjZiJztcbiAgICAgICAgY3R4LmZpbGxUZXh0KFxuICAgICAgICAgIGBDQVAgVE9PIFNNQUxMIChNQVggJHtzbmFwLm1heEVuZXJneUoudG9GaXhlZCgwKX1KIDwgJHtwcmltYXJ5VGFyZ2V0LnNwZWMuZW5lcmd5UmVxdWlyZWRKfUopYCxcbiAgICAgICAgICBwYWRMICsgMyxcbiAgICAgICAgICBwYWRUICsgOVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIExpdmUgZXhwb25lbnRpYWwgaGlzdG9yeSB0cmFjZVxuICAgIGNvbnN0IGhpc3RvcnkgPSBjaXJjdWl0LmdldEhpc3RvcnkoKTtcbiAgICBpZiAoaGlzdG9yeS5sZW5ndGggPiAxKSB7XG4gICAgICBjb25zdCBkaWVsID0gRElFTEVDVFJJQ1Nbc25hcC5kaWVsZWN0cmljSWRdO1xuICAgICAgY29uc3QgdHJhY2VDb2xvciA9IHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwID8gJyNmZjU1NTUnIDogZGllbC5jb2xvckhleDtcblxuICAgICAgLy8gQXJlYSB1bmRlciBjdXJ2ZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXN0b3J5Lmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gcGFkTCArIChpIC8gKGhpc3RvcnkubGVuZ3RoIC0gMSkpICogcGxvdFc7XG4gICAgICAgIGNvbnN0IHB5ID0gcGFkVCArICgxIC0gaGlzdG9yeVtpXS5jaGFyZ2VSYXRpbykgKiBwbG90SDtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHgubGluZVRvKHBhZEwgKyBwbG90VywgcGFkVCArIHBsb3RIKTtcbiAgICAgIGN0eC5saW5lVG8ocGFkTCwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcGFkVCwgMCwgcGFkVCArIHBsb3RIKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwID8gJ3JnYmEoMjU1LCA3MCwgNzAsIDAuMzApJyA6ICdyZ2JhKDgyLCAyNDIsIDE4NCwgMC4yOCknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgyLCAyNDIsIDE4NCwgMC4wKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAvLyBHbG93aW5nIHRyYWNlIGxpbmVcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSB0cmFjZUNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSA3O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gdHJhY2VDb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBoaXN0b3J5Lmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gcGFkTCArIChpIC8gKGhpc3RvcnkubGVuZ3RoIC0gMSkpICogcGxvdFc7XG4gICAgICAgIC8vIFN1YnRsZSBzdGF0aWMgaml0dGVyIGR1cmluZyBoaWdoIGh1bWlkaXR5IGxlYWthZ2VcbiAgICAgICAgY29uc3Qgaml0dGVyID1cbiAgICAgICAgICBzbmFwLmxlYWthZ2VSYXRlID4gMC4wOFxuICAgICAgICAgICAgPyBNYXRoLnNpbih0aW1lU2VjICogMzcgKyBpICogMi4xKSAqIE1hdGgubWluKDIuMiwgc25hcC5sZWFrYWdlUmF0ZSAqIDcpXG4gICAgICAgICAgICA6IDA7XG4gICAgICAgIGNvbnN0IHB5ID0gcGFkVCArICgxIC0gaGlzdG9yeVtpXS5jaGFyZ2VSYXRpbykgKiBwbG90SCArIGppdHRlcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBMaXZlIHBob3NwaG9yIGRvdCBhdCByaWdodG1vc3QgcG9pbnRcbiAgICAgIGNvbnN0IGxhc3QgPSBoaXN0b3J5W2hpc3RvcnkubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBkb3RYID0gcGFkTCArIHBsb3RXO1xuICAgICAgY29uc3QgZG90WSA9IHBhZFQgKyAoMSAtIGxhc3QuY2hhcmdlUmF0aW8pICogcGxvdEg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhkb3RYLCBkb3RZLCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIFN0YXRpYyBpbnRlcmZlcmVuY2Ugc2NhbmxpbmVzIHdoZW4gaHVtaWRpdHkgY2F1c2VzIGRpZWxlY3RyaWMgbGVha2FnZVxuICAgIGlmIChzbmFwLmxlYWthZ2VSYXRlID4gMC4wOCkge1xuICAgICAgY29uc3QgaW50ZW5zaXR5ID0gTWF0aC5taW4oMSwgc25hcC5sZWFrYWdlUmF0ZSAqIDMuNSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNTUsIDEzMCwgOTAsICR7MC4xOCAqIGludGVuc2l0eX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCA1OyBzKyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSAoKHRpbWVTZWMgKiA4MCArIHMgKiAyOSkgJSBoKTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDAsIHN5KTtcbiAgICAgICAgY3R4LmxpbmVUbyh3LCBzeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCb3R0b20gY29ybmVyIGZvcm11bGEgbGFiZWxcbiAgICBjdHguZm9udCA9ICdib2xkIDlweCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNzUsIDIxNSwgMjQwLCAwLjcyKSc7XG4gICAgY3R4LmZpbGxUZXh0KCdWKHQpPVZcdTIwODAoMS1lXHUyMDdCXHUxRDU3L1x1MUQ0MCknLCBwYWRMLCBoIC0gNCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwID8gJyNmZjZiNmInIDogJyM3ZWY3ZDQnO1xuICAgIGNvbnN0IHJpZ2h0TGFiZWwgPVxuICAgICAgc25hcC5mdXNlQnVybm91dFNlYyA+IDBcbiAgICAgICAgPyBgRlVTRSBCTE9XTiAke3NuYXAuZnVzZUJ1cm5vdXRTZWMudG9GaXhlZCgxKX1zYFxuICAgICAgICA6IGAke01hdGgucm91bmQoc25hcC5jaGFyZ2VSYXRpbyAqIDEwMCl9JSBDSEdgO1xuICAgIGNvbnN0IG0gPSBjdHgubWVhc3VyZVRleHQocmlnaHRMYWJlbCk7XG4gICAgY3R4LmZpbGxUZXh0KHJpZ2h0TGFiZWwsIHcgLSBwYWRSIC0gbS53aWR0aCwgaCAtIDQpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERJRUxFQ1RSSUNTLCBESUVMRUNUUklDX0xJU1QsIEpPVVJOQUxfQ09WRVJTLCBTUEVDSU1FTlMsIFNQRUNJTUVOX01BUCwgV0VBVEhFUlMgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE9zY2lsbG9zY29wZVJlbmRlcmVyIH0gZnJvbSAnLi9vc2NpbGxvc2NvcGUnO1xuaW1wb3J0IHR5cGUgeyBDYXBhY2l0b3JDaXJjdWl0IH0gZnJvbSAnLi9waHlzaWNzJztcbmltcG9ydCB0eXBlIHsgQWN0aXZlVGFyZ2V0LCBDYXB0dXJlRmVlZGJhY2ssIENpcmN1aXRTbmFwc2hvdCwgRGllbGVjdHJpY0lkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQWN0aW9ucyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRyaWdnZXJGbGFzaDogKCkgPT4gdm9pZDtcbiAgb25UcmlnZ2VyT3ZlcnJpZGU6ICgpID0+IHZvaWQ7XG4gIG9uU2F2ZUNoYW5nZWQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3JrYmVuY2hVSSB7XG4gIHByaXZhdGUgY2lyY3VpdDogQ2FwYWNpdG9yQ2lyY3VpdDtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhO1xuICBwcml2YXRlIGFjdGlvbnM6IFVJQWN0aW9ucztcbiAgcHJpdmF0ZSBvc2M6IE9zY2lsbG9zY29wZVJlbmRlcmVyO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVWYWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlbm93blZhbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2VhdGhlckJhZGdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtZXRlb3JCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVG9hc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRGV0YWlsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGFyZWFTbGlkZXI6IEhUTUxJbnB1dEVsZW1lbnQ7XG4gIHByaXZhdGUgYXJlYVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlc1NsaWRlcjogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZXNSZWFkb3V0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWVsQnV0dG9uczogTWFwPERpZWxlY3RyaWNJZCwgSFRNTEJ1dHRvbkVsZW1lbnQ+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHBvbGFyaXplckJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmxhc2hCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG92ZXJyaWRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNhcFJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhdVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJnZVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVuZXJneVJlYWRvdXQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJnZUJhckZpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJnZUJhclN0YXRpYzogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBndWlkZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgam91cm5hbEJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbENsb3NlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIGNpcmN1aXQ6IENhcGFjaXRvckNpcmN1aXQsXG4gICAgYXVkaW86IEF1ZGlvTWFuYWdlcixcbiAgICBzYXZlOiBTYXZlRGF0YSxcbiAgICBhY3Rpb25zOiBVSUFjdGlvbnNcbiAgKSB7XG4gICAgdGhpcy5jaXJjdWl0ID0gY2lyY3VpdDtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zYXZlID0gc2F2ZTtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJlcSgndGl0bGUtb3ZlcmxheScpO1xuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLnJlcSgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5zY29yZVZhbCA9IHRoaXMucmVxKCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLnJlbm93blZhbCA9IHRoaXMucmVxKCdodWQtcmVub3duJyk7XG4gICAgdGhpcy53ZWF0aGVyQmFkZ2UgPSB0aGlzLnJlcSgnaHVkLXdlYXRoZXInKTtcbiAgICB0aGlzLm1ldGVvckJhbm5lciA9IHRoaXMucmVxKCdtZXRlb3ItYmFubmVyJyk7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0ID0gdGhpcy5yZXEoJ2ZlZWRiYWNrLXRvYXN0Jyk7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlID0gdGhpcy5yZXEoJ2ZlZWRiYWNrLXRpdGxlJyk7XG4gICAgdGhpcy5mZWVkYmFja0RldGFpbCA9IHRoaXMucmVxKCdmZWVkYmFjay1kZXRhaWwnKTtcblxuICAgIHRoaXMuYXJlYVNsaWRlciA9IHRoaXMucmVxKCdzbGlkZXItYXJlYScpIGFzIEhUTUxJbnB1dEVsZW1lbnQ7XG4gICAgdGhpcy5hcmVhUmVhZG91dCA9IHRoaXMucmVxKCd2YWwtYXJlYScpO1xuICAgIHRoaXMucmVzU2xpZGVyID0gdGhpcy5yZXEoJ3NsaWRlci1yZXMnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgIHRoaXMucmVzUmVhZG91dCA9IHRoaXMucmVxKCd2YWwtcmVzJyk7XG4gICAgdGhpcy5wb2xhcml6ZXJCdG4gPSB0aGlzLnJlcSgnYnRuLXBvbGFyaXplcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZmxhc2hCdG4gPSB0aGlzLnJlcSgnYnRuLWZsYXNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5vdmVycmlkZUJ0biA9IHRoaXMucmVxKCdidG4tb3ZlcnJpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY2FwUmVhZG91dCA9IHRoaXMucmVxKCdyZWFkb3V0LWMnKTtcbiAgICB0aGlzLnRhdVJlYWRvdXQgPSB0aGlzLnJlcSgncmVhZG91dC10YXUnKTtcbiAgICB0aGlzLmNoYXJnZVJlYWRvdXQgPSB0aGlzLnJlcSgncmVhZG91dC1xJyk7XG4gICAgdGhpcy5lbmVyZ3lSZWFkb3V0ID0gdGhpcy5yZXEoJ3JlYWRvdXQtZScpO1xuICAgIHRoaXMuY2hhcmdlQmFyRmlsbCA9IHRoaXMucmVxKCdjaGFyZ2UtYmFyLWZpbGwnKTtcbiAgICB0aGlzLmNoYXJnZUJhclN0YXRpYyA9IHRoaXMucmVxKCdjaGFyZ2UtYmFyLXN0YXRpYycpO1xuXG4gICAgdGhpcy5ndWlkZUJ0biA9IHRoaXMucmVxKCdidG4tZ3VpZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmpvdXJuYWxCdG4gPSB0aGlzLnJlcSgnYnRuLWpvdXJuYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnJlcSgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AgPSB0aGlzLnJlcSgnbW9kYWwtYmFja2Ryb3AnKTtcbiAgICB0aGlzLm1vZGFsVGl0bGUgPSB0aGlzLnJlcSgnbW9kYWwtdGl0bGUnKTtcbiAgICB0aGlzLm1vZGFsQm9keSA9IHRoaXMucmVxKCdtb2RhbC1ib2R5Jyk7XG4gICAgdGhpcy5tb2RhbENsb3NlQnRuID0gdGhpcy5yZXEoJ2J0bi1tb2RhbC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgY29uc3Qgb3NjQ2FudmFzID0gdGhpcy5yZXEoJ29zY2lsbG9zY29wZS1jYW52YXMnKSBhcyBIVE1MQ2FudmFzRWxlbWVudDtcbiAgICB0aGlzLm9zYyA9IG5ldyBPc2NpbGxvc2NvcGVSZW5kZXJlcihvc2NDYW52YXMpO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIERJRUxFQ1RSSUNfTElTVCkge1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5yZXEoYGJ0bi1kaWVsLSR7ZC5pZH1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICAgIHRoaXMuZGllbEJ1dHRvbnMuc2V0KGQuaWQsIGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy51cGRhdGVDb250cm9sQ29weSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXEoaWQ6IHN0cmluZyk6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgcmV0dXJuIGVsO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmxhc2gtc2hvcnRjdXQtaGludCcpO1xuICAgIGlmIChoaW50KSB7XG4gICAgICBoaW50LnRleHRDb250ZW50ID0gaXNUb3VjaCA/ICdUQVAnIDogJ1NQQUNFJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgdW5sb2NrQXVkaW8gPSAoKSA9PiB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja0F1ZGlvLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tBdWRpbywgeyBvbmNlOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC42KTtcbiAgICAgIHRoaXMuaGlkZVRpdGxlT3ZlcmxheSgpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmFyZWFTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5jaXJjdWl0LnNldFBsYXRlQXJlYShwYXJzZUZsb2F0KHRoaXMuYXJlYVNsaWRlci52YWx1ZSkpO1xuICAgICAgdGhpcy5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICAgIH0pO1xuICAgIHRoaXMuYXJlYVNsaWRlci5hZGRFdmVudExpc3RlbmVyKCdjaGFuZ2UnLCAoKSA9PiB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC40NSkpO1xuXG4gICAgdGhpcy5yZXNTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5jaXJjdWl0LnNldFJlc2lzdGFuY2UocGFyc2VGbG9hdCh0aGlzLnJlc1NsaWRlci52YWx1ZSkpO1xuICAgICAgdGhpcy5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICAgIH0pO1xuICAgIHRoaXMucmVzU2xpZGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NoYW5nZScsICgpID0+IHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjQ1KSk7XG5cbiAgICBmb3IgKGNvbnN0IFtpZCwgYnRuXSBvZiB0aGlzLmRpZWxCdXR0b25zLmVudHJpZXMoKSkge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41NSk7XG4gICAgICAgIHRoaXMuY2lyY3VpdC5zZXREaWVsZWN0cmljKGlkKTtcbiAgICAgICAgdGhpcy5zeW5jQ29udHJvbHNGcm9tQ2lyY3VpdCgpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5wb2xhcml6ZXJCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNTUpO1xuICAgICAgdGhpcy5jaXJjdWl0LnNldFBvbGFyaXplcighdGhpcy5jaXJjdWl0LnBvbGFyaXplck9uKTtcbiAgICAgIHRoaXMuc3luY0NvbnRyb2xzRnJvbUNpcmN1aXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZmxhc2hCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVHJpZ2dlckZsYXNoKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm92ZXJyaWRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblRyaWdnZXJPdmVycmlkZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ndWlkZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMub3BlbkZpZWxkR3VpZGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuam91cm5hbEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMub3BlbkpvdXJuYWxDb3ZlcnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBjb25zdCBuZXh0ID0gIXRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgICAgIHRoaXMuc2F2ZS5tdXRlZCA9IG5leHQ7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVMYWJlbCgpO1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU2F2ZUNoYW5nZWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubW9kYWxDbG9zZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjQ1KTtcbiAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5tb2RhbEJhY2tkcm9wKSB7XG4gICAgICAgIHRoaXMuY2xvc2VNb2RhbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygndmlzaWJsZScpKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRCdG4uY2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5jb2RlID09PSAnRXNjYXBlJyAmJiB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdvcGVuJykpIHtcbiAgICAgICAgdGhpcy5jbG9zZU1vZGFsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmNvbnRhaW5zKCdvcGVuJykpIHJldHVybjtcblxuICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblRyaWdnZXJGbGFzaCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlGJykge1xuICAgICAgICB0aGlzLnBvbGFyaXplckJ0bi5jbGljaygpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlPJykge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25UcmlnZ2VyT3ZlcnJpZGUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRGlnaXQxJykge1xuICAgICAgICB0aGlzLmNpcmN1aXQuc2V0RGllbGVjdHJpYygnYWlyJyk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnN5bmNDb250cm9sc0Zyb21DaXJjdWl0KCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MicpIHtcbiAgICAgICAgdGhpcy5jaXJjdWl0LnNldERpZWxlY3RyaWMoJ2dsYXNzJyk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnN5bmNDb250cm9sc0Zyb21DaXJjdWl0KCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0RpZ2l0MycpIHtcbiAgICAgICAgdGhpcy5jaXJjdWl0LnNldERpZWxlY3RyaWMoJ2NlcmFtaWMnKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycsIDAuNSk7XG4gICAgICAgIHRoaXMuc3luY0NvbnRyb2xzRnJvbUNpcmN1aXQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LnJlbW92ZSgnb24tdGl0bGUnKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0QXR0cmlidXRlKCdhcmlhLWhpZGRlbicsICd0cnVlJyk7XG4gIH1cblxuICBwdWJsaWMgc3luY0NvbnRyb2xzRnJvbUNpcmN1aXQoKTogdm9pZCB7XG4gICAgdGhpcy5hcmVhU2xpZGVyLnZhbHVlID0gdGhpcy5jaXJjdWl0LnBsYXRlQXJlYUNtMi50b0ZpeGVkKDEpO1xuICAgIHRoaXMuYXJlYVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHt0aGlzLmNpcmN1aXQucGxhdGVBcmVhQ20yLnRvRml4ZWQoMSl9IGNtXHUwMEIyYDtcblxuICAgIHRoaXMucmVzU2xpZGVyLnZhbHVlID0gdGhpcy5jaXJjdWl0LnJlc2lzdGFuY2VLT2htLnRvRml4ZWQoMSk7XG4gICAgdGhpcy5yZXNSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7dGhpcy5jaXJjdWl0LnJlc2lzdGFuY2VLT2htLnRvRml4ZWQoMSl9IGtcdTAzQTlgO1xuXG4gICAgZm9yIChjb25zdCBbaWQsIGJ0bl0gb2YgdGhpcy5kaWVsQnV0dG9ucy5lbnRyaWVzKCkpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpZCA9PT0gdGhpcy5jaXJjdWl0LmRpZWxlY3RyaWNJZCk7XG4gICAgfVxuXG4gICAgdGhpcy5wb2xhcml6ZXJCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgdGhpcy5jaXJjdWl0LnBvbGFyaXplck9uKTtcbiAgICB0aGlzLnBvbGFyaXplckJ0bi50ZXh0Q29udGVudCA9IHRoaXMuY2lyY3VpdC5wb2xhcml6ZXJPbiA/ICdRVUFSVFogRklMVEVSOiBPTicgOiAnUVVBUlRaIEZJTFRFUjogT0ZGJztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ0FVRElPOiBPRkYnIDogJ0FVRElPOiBPTic7XG4gIH1cblxuICBwdWJsaWMgc2V0TWV0ZW9yU2hvd2VyQmFubmVyKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWV0ZW9yQmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBhY3RpdmUpO1xuICB9XG5cbiAgcHVibGljIHNob3dGZWVkYmFjayhmYjogQ2FwdHVyZUZlZWRiYWNrKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gZmIudGl0bGU7XG4gICAgdGhpcy5mZWVkYmFja0RldGFpbC50ZXh0Q29udGVudCA9IGZiLmRldGFpbDtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLXRvYXN0IHZpc2libGUgJyArIGZiLm91dGNvbWU7XG5cbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuZmVlZGJhY2tUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMzIwMCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyRnJhbWUoXG4gICAgc25hcDogQ2lyY3VpdFNuYXBzaG90LFxuICAgIHByaW1hcnlUYXJnZXQ6IEFjdGl2ZVRhcmdldCB8IG51bGwsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICByZW5vd246IG51bWJlcixcbiAgICB0aW1lU2VjOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZVZhbC50ZXh0Q29udGVudCA9IGAke3Njb3JlfWA7XG4gICAgdGhpcy5yZW5vd25WYWwudGV4dENvbnRlbnQgPSBgJHtyZW5vd259YDtcblxuICAgIGNvbnN0IHdlYXRoZXIgPSBXRUFUSEVSU1tzbmFwLndlYXRoZXJJZF07XG4gICAgY29uc3QgZHJpZnRTdHIgPVxuICAgICAgTWF0aC5hYnMoc25hcC5kaWVsZWN0cmljRHJpZnRQY3QpID49IDEuNVxuICAgICAgICA/IGAgXHUwMEI3IERSSUZUICR7c25hcC5kaWVsZWN0cmljRHJpZnRQY3QgPiAwID8gJysnIDogJyd9JHtzbmFwLmRpZWxlY3RyaWNEcmlmdFBjdC50b0ZpeGVkKDApfSVgXG4gICAgICAgIDogJyc7XG4gICAgdGhpcy53ZWF0aGVyQmFkZ2UudGV4dENvbnRlbnQgPSBgJHt3ZWF0aGVyLm5hbWUudG9VcHBlckNhc2UoKX0gXHUwMEI3ICR7c25hcC5odW1pZGl0eVBjdH0lIFJIJHtkcmlmdFN0cn1gO1xuICAgIHRoaXMud2VhdGhlckJhZGdlLnN0eWxlLmJvcmRlckNvbG9yID0gd2VhdGhlci5iYWRnZUNvbG9yO1xuICAgIHRoaXMud2VhdGhlckJhZGdlLnN0eWxlLmNvbG9yID0gd2VhdGhlci5iYWRnZUNvbG9yO1xuXG4gICAgdGhpcy5jYXBSZWFkb3V0LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzbmFwLmNhcGFjaXRhbmNlVUYpfSBcdTAwQjVGYDtcbiAgICB0aGlzLnRhdVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRhdVNlYy50b0ZpeGVkKDIpfSBzYDtcbiAgICB0aGlzLmNoYXJnZVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNoYXJnZU1DLnRvRml4ZWQoMCl9IG1DYDtcbiAgICB0aGlzLmVuZXJneVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHtzbmFwLmVuZXJneUoudG9GaXhlZCgxKX0gSmA7XG5cbiAgICAvLyBDaGFyZ2UgYmFyICYgbGVha2FnZSBpbnRlcmZlcmVuY2VcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNuYXAuY2hhcmdlUmF0aW8gKiAxMDApO1xuICAgIHRoaXMuY2hhcmdlQmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICBjb25zdCBkaWVsID0gRElFTEVDVFJJQ1Nbc25hcC5kaWVsZWN0cmljSWRdO1xuICAgIHRoaXMuY2hhcmdlQmFyRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIHNuYXAuZnVzZUJ1cm5vdXRTZWMgPiAwXG4gICAgICAgID8gJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzhiMjAyMCwgI2ZmNTU1NSknXG4gICAgICAgIDogYGxpbmVhci1ncmFkaWVudCg5MGRlZywgIzFiNzg5NSwgJHtkaWVsLmNvbG9ySGV4fSlgO1xuICAgIHRoaXMuY2hhcmdlQmFyU3RhdGljLnN0eWxlLm9wYWNpdHkgPSBzbmFwLmxlYWthZ2VSYXRlID4gMC4wOCA/IGAke01hdGgubWluKDAuODUsIHNuYXAubGVha2FnZVJhdGUgKiAzLjIpfWAgOiAnMCc7XG5cbiAgICAvLyBCdXR0b24gc3RhdGVzXG4gICAgY29uc3QgYnVybmVkID0gc25hcC5mdXNlQnVybm91dFNlYyA+IDA7XG4gICAgdGhpcy5mbGFzaEJ0bi5kaXNhYmxlZCA9IGJ1cm5lZDtcbiAgICB0aGlzLm92ZXJyaWRlQnRuLmRpc2FibGVkID0gYnVybmVkO1xuICAgIGlmIChidXJuZWQpIHtcbiAgICAgIHRoaXMub3ZlcnJpZGVCdG4udGV4dENvbnRlbnQgPSBgRlVTRSBSRVNFVCAke3NuYXAuZnVzZUJ1cm5vdXRTZWMudG9GaXhlZCgxKX1zYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdmVycmlkZUJ0bi50ZXh0Q29udGVudCA9ICdCTE9XIEZVU0UgKDEyMEopJztcbiAgICB9XG5cbiAgICBjb25zdCByZWFkeUZvclRhcmdldCA9XG4gICAgICAhYnVybmVkICYmXG4gICAgICBwcmltYXJ5VGFyZ2V0ICE9PSBudWxsICYmXG4gICAgICBzbmFwLmVuZXJneUogPj0gcHJpbWFyeVRhcmdldC5zcGVjLmVuZXJneVJlcXVpcmVkSiAmJlxuICAgICAgKCFwcmltYXJ5VGFyZ2V0LnNwZWMucmVxdWlyZXNQb2xhcml6ZXIgfHwgc25hcC5wb2xhcml6ZXJPbik7XG4gICAgdGhpcy5mbGFzaEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeS1wdWxzZScsIHJlYWR5Rm9yVGFyZ2V0KTtcblxuICAgIHRoaXMuZ3VpZGVCdG4udGV4dENvbnRlbnQgPSBgRklFTEQgR1VJREUgKCR7dGhpcy5zYXZlLmRpc2NvdmVyZWRJZHMubGVuZ3RofS8ke1NQRUNJTUVOUy5sZW5ndGh9KWA7XG4gICAgdGhpcy5qb3VybmFsQnRuLnRleHRDb250ZW50ID0gYEpPVVJOQUxTICgke3RoaXMuc2F2ZS51bmxvY2tlZEpvdXJuYWxJZHMubGVuZ3RofS8ke0pPVVJOQUxfQ09WRVJTLmxlbmd0aH0pYDtcblxuICAgIHRoaXMub3NjLnJlbmRlcih0aGlzLmNpcmN1aXQsIHNuYXAsIHByaW1hcnlUYXJnZXQsIHRpbWVTZWMpO1xuICB9XG5cbiAgcHVibGljIG9wZW5GaWVsZEd1aWRlKCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdOT0NUVVJOQUwgRklFTEQgR1VJREUgJiBTUEVDSU1FTiBTS0VUQ0hFUyc7XG4gICAgdGhpcy5tb2RhbEJvZHkuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBjb25zdCBncmlkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZ3JpZC5jbGFzc05hbWUgPSAnZ3VpZGUtZ3JpZCc7XG5cbiAgICBmb3IgKGNvbnN0IHNwZWMgb2YgU1BFQ0lNRU5TKSB7XG4gICAgICBjb25zdCBkaXNjb3ZlcmVkID0gdGhpcy5zYXZlLmRpc2NvdmVyZWRJZHMuaW5jbHVkZXMoc3BlYy5pZCk7XG4gICAgICBjb25zdCBjb3VudCA9IHRoaXMuc2F2ZS5jYXB0dXJlQ291bnRzW3NwZWMuaWRdIHx8IDA7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9ICdndWlkZS1jYXJkJyArIChkaXNjb3ZlcmVkID8gJyB1bmxvY2tlZCcgOiAnIGxvY2tlZCcpO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImd1aWRlLXRodW1iXCI+XG4gICAgICAgICAgPGltZyBzcmM9XCIke3NwZWMuc3ByaXRlUGF0aH1cIiBhbHQ9XCIke3NwZWMubmFtZX1cIiBjbGFzcz1cIiR7ZGlzY292ZXJlZCA/ICcnIDogJ3NpbGhvdWV0dGUnfVwiIC8+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiZ3VpZGUtaW5mb1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1oZWFkXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWRlLW5hbWVcIj4ke2Rpc2NvdmVyZWQgPyBzcGVjLm5hbWUgOiAnVU5ESVNDT1ZFUkVEIFNQRUNJTUVOJ308L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImd1aWRlLXRhZ1wiPiR7c3BlYy5lbmVyZ3lSZXF1aXJlZEp9IEoke3NwZWMucmVxdWlyZXNQb2xhcml6ZXIgPyAnIFx1MDBCNyBRVUFSVFonIDogJyd9PC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJndWlkZS1zY2lcIj4ke2Rpc2NvdmVyZWQgPyBzcGVjLnNjaWVudGlmaWNOYW1lICsgYCBcdTAwQjcgQ2FwdHVyZWQgXHUwMEQ3JHtjb3VudH1gIDogJ0NhcHR1cmUgaW4gbmlnaHQgdmlld2ZpbmRlciB0byB1bmxvY2sgc2tldGNoICYgbm90ZXMnfTwvZGl2PlxuICAgICAgICAgIDxwIGNsYXNzPVwiZ3VpZGUtbm90ZXNcIj4ke2Rpc2NvdmVyZWQgPyBzcGVjLmZpZWxkTm90ZXMgOiBzcGVjLnBoeXNpY3NUaXB9PC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgIGA7XG4gICAgICBncmlkLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMubW9kYWxCb2R5LmFwcGVuZENoaWxkKGdyaWQpO1xuICAgIHRoaXMubW9kYWxCYWNrZHJvcC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkpvdXJuYWxDb3ZlcnMoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ1NDSUVOVElGSUMgSk9VUk5BTCBDT1ZFUlMgXHUwMEI3IEdMT0JBTCBCUk9BRENBU1QgUkVOT1dOJztcbiAgICB0aGlzLm1vZGFsQm9keS5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGdyaWQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBncmlkLmNsYXNzTmFtZSA9ICdqb3VybmFsLWdyaWQnO1xuXG4gICAgZm9yIChjb25zdCBjb3ZlciBvZiBKT1VSTkFMX0NPVkVSUykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRKb3VybmFsSWRzLmluY2x1ZGVzKGNvdmVyLmlkKTtcbiAgICAgIGNvbnN0IHNwZWMgPSBTUEVDSU1FTl9NQVBbY292ZXIuZmVhdHVyZWRTcGVjaW1lbklkXTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2pvdXJuYWwtY2FyZCcgKyAodW5sb2NrZWQgPyAnIHVubG9ja2VkJyA6ICcgbG9ja2VkJyk7XG4gICAgICBjYXJkLnN0eWxlLmJvcmRlckNvbG9yID0gdW5sb2NrZWQgPyBjb3Zlci5hY2NlbnRDb2xvciA6ICdyZ2JhKDEzMCwgMTcwLCAyMDAsIDAuMjIpJztcblxuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJqb3VybmFsLW1hc3RcIiBzdHlsZT1cImNvbG9yOiR7dW5sb2NrZWQgPyBjb3Zlci5hY2NlbnRDb2xvciA6ICcjN2E5NWFkJ31cIj5cbiAgICAgICAgICA8c3Bhbj4ke2NvdmVyLnB1YmxpY2F0aW9ufTwvc3Bhbj5cbiAgICAgICAgICA8c3Bhbj4ke2NvdmVyLmlzc3VlTnVtYmVyfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJqb3VybmFsLWFydFwiPlxuICAgICAgICAgIDxpbWcgc3JjPVwiJHtzcGVjLnNwcml0ZVBhdGh9XCIgYWx0PVwiJHtjb3Zlci5oZWFkbGluZX1cIiBjbGFzcz1cIiR7dW5sb2NrZWQgPyAnJyA6ICdzaWxob3VldHRlJ31cIiAvPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImpvdXJuYWwtaGVhZGxpbmVcIj4ke3VubG9ja2VkID8gY292ZXIuaGVhZGxpbmUgOiBgTE9DS0VEIFx1MDBCNyAke2NvdmVyLnJlbm93blRocmVzaG9sZH0gUkVOT1dOYH08L2Rpdj5cbiAgICAgICAgPHAgY2xhc3M9XCJqb3VybmFsLXN1YlwiPiR7dW5sb2NrZWQgPyBjb3Zlci5zdWJoZWFkbGluZSA6ICdFYXJuIGJyb2FkY2FzdCByZW5vd24gZnJvbSBzdWNjZXNzZnVsIG5pZ2h0LXNreSBjYXB0dXJlcyB0byBlYXJuIHRoaXMgZnJvbnQgY292ZXIuJ308L3A+XG4gICAgICBgO1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGFsQm9keS5hcHBlbmRDaGlsZChncmlkKTtcbiAgICB0aGlzLm1vZGFsQmFja2Ryb3AuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuICB9XG5cbiAgcHVibGljIGNsb3NlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNVbkIsTUFBTSxXQUFvQztBQUFBLElBQ3hDLE9BQU87QUFBQSxJQUNQLGVBQWU7QUFBQSxJQUNmLFdBQVc7QUFBQSxJQUNYLE9BQU87QUFBQSxJQUNQLFdBQVc7QUFBQSxJQUNYLGVBQWU7QUFBQSxJQUNmLGdCQUFnQjtBQUFBLElBQ2hCLGNBQWM7QUFBQSxFQUNoQjtBQUVPLE1BQU0sZUFBTixNQUFtQjtBQUFBLElBQ2hCLE1BQTJCO0FBQUEsSUFDM0IsVUFBVSxvQkFBSSxJQUEwQjtBQUFBLElBQ3hDLE1BQStCO0FBQUEsSUFDL0IsV0FBa0M7QUFBQSxJQUNsQyxZQUE2QjtBQUFBLElBQzdCLFdBQVc7QUFBQSxJQUNYLFFBQVE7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
