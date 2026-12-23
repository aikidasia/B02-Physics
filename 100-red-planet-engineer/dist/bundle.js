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

  // ../tmp/pf-build-phaser-shim-CylYDm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-CylYDm/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/MissionScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    ctx = null;
    bgm = null;
    buffers = /* @__PURE__ */ new Map();
    motorOsc = null;
    motorGain = null;
    motorFilter = null;
    unlocked = false;
    muted = false;
    loadingStarted = false;
    lastWarnTime = 0;
    isMuted() {
      return this.muted;
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          if (this.ctx.state === "suspended") {
            this.ctx.resume().catch(() => {
            });
          }
          this.setupMotorHum();
          if (!this.loadingStarted) {
            this.loadingStarted = true;
            this.loadSfxBuffers();
          }
        }
      } catch {
      }
      try {
        this.bgm = new Audio("assets/audio/mars_bgm.mp3");
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : 0.34;
        this.bgm.play().catch(() => {
        });
      } catch {
      }
    }
    setupMotorHum() {
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.value = 65;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        filter.Q.value = 2.5;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        this.motorOsc = osc;
        this.motorFilter = filter;
        this.motorGain = gain;
      } catch {
      }
    }
    async loadSfxBuffers() {
      if (!this.ctx) return;
      const files = {
        ui: "assets/audio/sfx_ui.wav",
        gear: "assets/audio/sfx_gear.wav",
        warn: "assets/audio/sfx_warn.wav",
        scan_lock: "assets/audio/sfx_scan_lock.wav",
        success: "assets/audio/sfx_success.wav",
        bump: "assets/audio/sfx_bump.wav"
      };
      for (const [name, url] of Object.entries(files)) {
        try {
          const res = await fetch(url);
          if (!res.ok) continue;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers.set(name, decoded);
        } catch {
        }
      }
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : 0.34;
      }
      if (this.motorGain && this.ctx) {
        this.motorGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(name, volume = 0.55) {
      if (this.muted || !this.ctx) return;
      if (name === "warn") {
        const now = performance.now();
        if (now - this.lastWarnTime < 2200) return;
        this.lastWarnTime = now;
      }
      const buf = this.buffers.get(name);
      if (!buf) return;
      try {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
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
    updateMotor(speedAbs, isLowGear, active) {
      if (!this.ctx || !this.motorOsc || !this.motorGain || !this.motorFilter) return;
      const now = this.ctx.currentTime;
      if (this.muted || !active || speedAbs < 3) {
        this.motorGain.gain.setTargetAtTime(0, now, 0.08);
        return;
      }
      const norm = Math.min(1, speedAbs / 140);
      const targetFreq = isLowGear ? 52 + norm * 65 : 74 + norm * 95;
      const targetFilter = isLowGear ? 160 + norm * 240 : 210 + norm * 320;
      const targetGain = 0.025 + norm * 0.045;
      this.motorOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.motorFilter.frequency.setTargetAtTime(targetFilter, now, 0.08);
      this.motorGain.gain.setTargetAtTime(targetGain, now, 0.08);
    }
  };

  // src/stages.ts
  var STAGES = [
    {
      id: 0,
      name: "Stage 1: Canyon Approach",
      shortName: "STG 1: CANYON APPROACH",
      lengthPx: 3e3,
      startX: 180,
      sampleRockX: 2740,
      boulders: [
        { x: 1120, radius: 22, scale: 0.24 },
        { x: 1960, radius: 26, scale: 0.28 }
      ],
      baseDust: 0.14,
      windShearMax: 0,
      dayTempC: 12,
      nightTempC: -42,
      dayCycleRate: 45e-4,
      startTimeOfDay: 0.22,
      targetMirrorDeg: 14,
      targetFocalPct: 68,
      hasThermalFaultEvent: false,
      briefing: "Test wheel torque on canyon slopes, monitor solar power, and focus the laser spectrometer on Target Rock #1."
    },
    {
      id: 1,
      name: "Stage 2: Freezing Night Basin",
      shortName: "STG 2: FREEZING NIGHT BASIN",
      lengthPx: 3400,
      startX: 180,
      sampleRockX: 3120,
      boulders: [
        { x: 960, radius: 24, scale: 0.26 },
        { x: 2280, radius: 28, scale: 0.3 }
      ],
      baseDust: 0.24,
      windShearMax: 45,
      dayTempC: -8,
      nightTempC: -88,
      dayCycleRate: 85e-4,
      startTimeOfDay: 0.56,
      // Dusk descending into freezing Martian night
      targetMirrorDeg: -18,
      targetFocalPct: 76,
      hasThermalFaultEvent: true,
      briefing: "Survive \u221288\xB0C night temperatures using thermal heaters. Prepare for emergency chassis tilt if heater bus faults!"
    },
    {
      id: 2,
      name: "Stage 3: Crater Ridge & Boulder Field",
      shortName: "STG 3: CRATER RIDGE",
      lengthPx: 3800,
      startX: 180,
      sampleRockX: 3500,
      boulders: [
        { x: 820, radius: 28, scale: 0.3 },
        { x: 1310, radius: 34, scale: 0.36 },
        { x: 1790, radius: 32, scale: 0.34 },
        { x: 2240, radius: 36, scale: 0.38 },
        { x: 2740, radius: 33, scale: 0.35 },
        { x: 3100, radius: 30, scale: 0.32 }
      ],
      baseDust: 0.42,
      windShearMax: 210,
      dayTempC: -18,
      nightTempC: -72,
      dayCycleRate: 55e-4,
      startTimeOfDay: 0.3,
      targetMirrorDeg: 22,
      targetFocalPct: 84,
      hasThermalFaultEvent: false,
      briefing: "Engage LOW GEAR to crawl steep crater ramps, clear the boulder field, and overcome high-altitude wind shear."
    }
  ];
  function getTerrainY(stageId, x) {
    const base = 520;
    const stg = STAGES[stageId] ?? STAGES[0];
    const sampleDist = Math.abs(x - stg.sampleRockX);
    const sampleFlat = sampleDist < 180 ? Math.max(0, 1 - sampleDist / 180) : 0;
    const startFlat = x < 280 ? Math.max(0, 1 - Math.max(0, x - 120) / 160) : 0;
    let rawY = base;
    if (stageId === 0) {
      rawY = base - x * 0.055 + Math.sin(x * 42e-4) * 38 + Math.sin(x * 95e-4 + 1.1) * 18 + Math.cos(x * 21e-4) * 24;
    } else if (stageId === 1) {
      const basin = Math.exp(-Math.pow((x - 1650) / 680, 2)) * 175;
      rawY = base - 40 + basin + Math.sin(x * 55e-4) * 32 + Math.sin(x * 0.012 + 0.5) * 14;
    } else {
      const ridgeClimb = -Math.max(0, x - 350) * 0.145;
      const steps = Math.sin(x * 68e-4) * 52 + Math.sin(x * 0.0155 + 0.7) * 22 + Math.cos(x * 34e-4) * 34;
      rawY = base + 90 + ridgeClimb + steps;
    }
    if (startFlat > 0) {
      const startTarget = base;
      rawY = rawY * (1 - startFlat) + startTarget * startFlat;
    }
    if (sampleFlat > 0) {
      const rockAnchor = getRawAnchorY(stageId, stg.sampleRockX);
      rawY = rawY * (1 - sampleFlat * 0.85) + rockAnchor * (sampleFlat * 0.85);
    }
    return rawY;
  }
  function getRawAnchorY(stageId, x) {
    const base = 520;
    if (stageId === 0) return base - x * 0.055;
    if (stageId === 1) return base - 40;
    return base + 90 - Math.max(0, x - 350) * 0.145;
  }
  function getTerrainSlopeRad(stageId, x) {
    const dx = 4;
    const y1 = getTerrainY(stageId, x - dx);
    const y2 = getTerrainY(stageId, x + dx);
    return Math.atan2(-(y2 - y1), 2 * dx);
  }

  // src/physics.ts
  var G_MARS = 3.72;
  var BASE_MASS_KG = 180;
  var CAP_MASS_KG = 35;
  var BASE_ENERGY_WH = 120;
  var CAP_ENERGY_WH = 65;
  var PX_PER_METER = 10;
  function createInitialRoverState(stage, upgrades) {
    const massKg = BASE_MASS_KG + upgrades.capacitorTier * CAP_MASS_KG;
    const maxEnergyWh = BASE_ENERGY_WH + upgrades.capacitorTier * CAP_ENERGY_WH;
    const startY = getTerrainY(stage.id, stage.startX);
    const slopeRad = getTerrainSlopeRad(stage.id, stage.startX);
    return {
      x: stage.startX,
      y: startY,
      vx: 0,
      wheelAngle: 0,
      slopeRad,
      slopeDeg: slopeRad * 180 / Math.PI,
      tiltDeg: 0,
      gear: "high",
      heaterOn: stage.id === 1,
      // Pre-warm in Stage 2
      energyWh: maxEnergyWh,
      maxEnergyWh,
      coreTempC: stage.id === 1 ? 8 : 18,
      ambientTempC: stage.dayTempC,
      solarWatts: 85,
      drawWatts: 12,
      netWatts: 73,
      massKg,
      slopeForceN: 0,
      driveForceN: 0,
      windForceN: 0,
      timeOfDay: stage.startTimeOfDay,
      sunElevDeg: 45,
      sunIntensity: 1,
      solarAlignPct: 80,
      dustLevel: stage.baseDust,
      windSpeedMs: 0,
      thermalFaultActive: false,
      thermalFaultResolved: false,
      thermalFaultCharge: 0,
      nearSampleRock: false,
      optics: {
        active: false,
        mirrorDeg: 0,
        focalPct: 45,
        convergencePct: 0,
        scanProgressPct: 0,
        completed: false
      },
      bumpTimer: 0,
      stageElapsed: 0
    };
  }
  function stepRoverPhysics(state, stage, upgrades, input, dt) {
    const events = {
      boulderBump: false,
      thermalFaultTriggered: false,
      thermalFaultCleared: false,
      scanCompleted: false,
      failReason: null
    };
    state.stageElapsed += dt;
    if (state.bumpTimer > 0) state.bumpTimer = Math.max(0, state.bumpTimer - dt);
    state.massKg = BASE_MASS_KG + upgrades.capacitorTier * CAP_MASS_KG;
    state.maxEnergyWh = BASE_ENERGY_WH + upgrades.capacitorTier * CAP_ENERGY_WH;
    if (stage.hasThermalFaultEvent && !state.thermalFaultResolved && !state.thermalFaultActive && state.x > 1320) {
      state.thermalFaultActive = true;
      state.heaterOn = false;
      state.thermalFaultCharge = 0;
      events.thermalFaultTriggered = true;
    }
    if (state.thermalFaultActive) {
      state.timeOfDay = 0.06;
      state.sunElevDeg = 20;
      state.sunIntensity = 0.72;
      state.ambientTempC = -86;
    } else {
      state.timeOfDay = (state.timeOfDay + stage.dayCycleRate * dt) % 1;
      const sunSin = Math.sin(state.timeOfDay * Math.PI * 2);
      state.sunElevDeg = sunSin * 82;
      state.sunIntensity = Math.max(0, Math.min(1, (sunSin + 0.08) / 0.85));
      const dayFactor = Math.max(0, Math.min(1, (sunSin + 0.25) / 1.25));
      state.ambientTempC = stage.nightTempC + (stage.dayTempC - stage.nightTempC) * dayFactor;
    }
    const gustWave = 0.55 + 0.45 * Math.sin(state.stageElapsed * 0.65 + state.x * 2e-3) * Math.cos(state.stageElapsed * 0.27);
    state.windForceN = stage.windShearMax * Math.max(0, gustWave);
    state.windSpeedMs = stage.windShearMax > 0 ? 6 + state.windForceN / Math.max(1, stage.windShearMax) * 26 : 2;
    state.dustLevel = Math.min(
      0.85,
      stage.baseDust + (stage.windShearMax > 0 ? state.windForceN / 220 * 0.28 : 0)
    );
    if (input.tiltDir !== 0) {
      state.tiltDeg = Math.max(-28, Math.min(28, state.tiltDeg + input.tiltDir * 36 * dt));
    }
    state.slopeRad = getTerrainSlopeRad(stage.id, state.x);
    state.slopeDeg = state.slopeRad * 180 / Math.PI;
    const isScanning = state.optics.active;
    const effectiveThrottle = isScanning || state.energyWh <= 0.1 ? 0 : input.throttle;
    const torqueMult = upgrades.torqueGearbox ? 1.18 : 1;
    const maxDriveForce = (state.gear === "low" ? 560 : 255) * torqueMult;
    const maxSpeedPx = state.gear === "low" ? 84 : 168;
    state.driveForceN = effectiveThrottle * maxDriveForce;
    state.slopeForceN = state.massKg * G_MARS * Math.sin(state.slopeRad);
    const rollingFrictionN = 0.085 * state.massKg * G_MARS * Math.cos(state.slopeRad);
    const vMeters = state.vx / PX_PER_METER;
    const frictionSign = Math.abs(vMeters) > 0.05 ? Math.sign(vMeters) : 0;
    let netForceN = state.driveForceN - state.slopeForceN - state.windForceN - frictionSign * rollingFrictionN;
    if (effectiveThrottle === 0 && Math.abs(vMeters) < 0.35) {
      const holdLimit = 220 + (state.gear === "low" ? 180 : 0);
      if (Math.abs(state.slopeForceN + state.windForceN) < holdLimit) {
        netForceN = 0;
        state.vx *= Math.pow(0.05, dt);
      }
    }
    const accelMs2 = netForceN / state.massKg * 3.2;
    state.vx += accelMs2 * PX_PER_METER * dt;
    if (effectiveThrottle === 0) {
      state.vx *= Math.pow(0.18, dt);
    }
    if (Math.abs(state.vx) > maxSpeedPx) {
      state.vx = Math.sign(state.vx) * (maxSpeedPx + (Math.abs(state.vx) - maxSpeedPx) * Math.pow(0.08, dt));
    }
    for (const b of stage.boulders) {
      const dist = Math.abs(state.x - b.x);
      if (dist < b.radius + 14) {
        if (state.gear === "high" && Math.abs(state.vx) > 62 && state.bumpTimer <= 0) {
          state.vx *= 0.25;
          state.bumpTimer = 0.7;
          state.energyWh = Math.max(0, state.energyWh - 2.2);
          events.boulderBump = true;
        } else if (state.gear === "high" && effectiveThrottle > 0) {
          state.vx = Math.min(state.vx, 28);
        } else if (state.gear === "low") {
          state.vx = Math.max(-52, Math.min(58, state.vx));
        }
      }
    }
    state.x += state.vx * dt;
    const minX = 95;
    const maxX = stage.sampleRockX - 88;
    if (state.x < minX) {
      state.x = minX;
      state.vx = Math.max(0, state.vx);
    } else if (state.x > maxX) {
      state.x = maxX;
      state.vx = Math.min(0, state.vx);
    }
    state.y = getTerrainY(stage.id, state.x);
    state.wheelAngle += state.vx * dt / 22;
    state.nearSampleRock = Math.abs(state.x - stage.sampleRockX) < 175;
    const panelPitchDeg = state.slopeDeg + state.tiltDeg;
    const incidenceRad = (state.sunElevDeg - panelPitchDeg) * Math.PI / 180;
    const rawAlign = state.sunIntensity > 0 ? Math.max(0, Math.sin(incidenceRad)) : 0;
    state.solarAlignPct = Math.round(rawAlign * 100);
    const maxSolarW = 145;
    const dustAtten = 1 - 0.62 * state.dustLevel;
    state.solarWatts = maxSolarW * rawAlign * state.sunIntensity * dustAtten;
    if (state.thermalFaultActive) {
      if (state.solarAlignPct >= 62) {
        state.thermalFaultCharge = Math.min(100, state.thermalFaultCharge + 30 * dt);
        if (state.thermalFaultCharge >= 100) {
          state.thermalFaultActive = false;
          state.thermalFaultResolved = true;
          state.heaterOn = true;
          state.coreTempC = Math.min(12, state.coreTempC + 18);
          state.energyWh = Math.min(state.maxEnergyWh, state.energyWh + 15);
          events.thermalFaultCleared = true;
        }
      } else {
        state.thermalFaultCharge = Math.max(0, state.thermalFaultCharge - 8 * dt);
      }
    }
    const avionicsW = 12;
    const driveW = Math.abs(effectiveThrottle) > 0 ? (state.gear === "low" ? 68 : 44) + Math.max(0, state.slopeForceN) * 0.08 : 0;
    const heaterW = state.heaterOn && !state.thermalFaultActive ? 54 : 0;
    const laserW = state.optics.active ? 55 : 0;
    state.drawWatts = avionicsW + driveW + heaterW + laserW;
    state.netWatts = state.solarWatts - state.drawWatts;
    const timeScaleHours = 1 / 42;
    state.energyWh = Math.max(
      0,
      Math.min(state.maxEnergyWh, state.energyWh + state.netWatts * timeScaleHours * dt)
    );
    const insulationFactor = upgrades.thermalInsulation ? 0.65 : 1;
    const heatLossRate = 0.042 * insulationFactor * (state.coreTempC - state.ambientTempC);
    const heaterGain = state.heaterOn && !state.thermalFaultActive && state.energyWh > 0 ? 5.6 : 0;
    const faultExtraCool = state.thermalFaultActive ? 1.8 : 0;
    const solarWarming = state.solarWatts * 0.012;
    state.coreTempC += (heaterGain + solarWarming - heatLossRate - faultExtraCool) * dt;
    state.coreTempC = Math.max(-90, Math.min(48, state.coreTempC));
    if (state.optics.active) {
      if (!state.nearSampleRock) {
        state.optics.active = false;
      } else {
        const mirrorErr = Math.abs(state.optics.mirrorDeg - stage.targetMirrorDeg);
        const focalErr = Math.abs(state.optics.focalPct - stage.targetFocalPct);
        const mirrorScore = Math.max(0, 1 - mirrorErr / 26);
        const focalScore = Math.max(0, 1 - focalErr / 42);
        state.optics.convergencePct = Math.round(mirrorScore * focalScore * 100);
        if (state.optics.convergencePct >= 88 && state.energyWh > 0.2) {
          state.optics.scanProgressPct = Math.min(100, state.optics.scanProgressPct + 42 * dt);
          if (state.optics.scanProgressPct >= 100 && !state.optics.completed) {
            state.optics.completed = true;
            state.optics.active = false;
            events.scanCompleted = true;
          }
        } else {
          state.optics.scanProgressPct = Math.max(0, state.optics.scanProgressPct - 8 * dt);
        }
      }
    }
    if (state.energyWh <= 0.01) {
      events.failReason = "BATTERY DEPLETED \u2014 Solar reserves exhausted. Balance motor torque, heater draw, and supercapacitor capacity.";
    } else if (state.coreTempC <= -48) {
      events.failReason = "THERMAL FREEZE \u2014 Core avionics froze below \u221248\xB0C. Run thermal heaters at night and tilt the chassis during dawn faults.";
    }
    return events;
  }

  // src/platform.ts
  var memStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "red_planet_engineer_save_v1";
  async function loadProgress() {
    const fallback = { bestScore: 0, highestStage: 0 };
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        const raw2 = await Promise.race([
          pfStorage.getItem(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw2) return { ...fallback, ...JSON.parse(raw2) };
        return fallback;
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...fallback, ...JSON.parse(raw) };
    } catch {
      const raw = memStore.get(STORAGE_KEY);
      if (raw) {
        try {
          return { ...fallback, ...JSON.parse(raw) };
        } catch {
          return fallback;
        }
      }
    }
    return fallback;
  }
  async function saveProgress(data) {
    const payload = JSON.stringify(data);
    memStore.set(STORAGE_KEY, payload);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage) {
        await pfStorage.setItem(STORAGE_KEY, payload);
        return;
      }
      window.localStorage.setItem(STORAGE_KEY, payload);
    } catch {
    }
  }

  // src/ui.ts
  var CommandDeckUI = class {
    cb;
    isCoarse;
    uiRoot = document.getElementById("ui-root");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    alertBanner = document.getElementById("alert-banner");
    opticsPanel = document.getElementById("optics-panel");
    titleOverlay = document.getElementById("title-overlay");
    bayOverlay = document.getElementById("bay-overlay");
    endOverlay = document.getElementById("end-overlay");
    valBattery = document.getElementById("val-battery");
    barBattery = document.getElementById("bar-battery");
    valTemp = document.getElementById("val-temp");
    barTemp = document.getElementById("bar-temp");
    valPower = document.getElementById("val-power");
    valSlope = document.getElementById("val-slope");
    valLoad = document.getElementById("val-load");
    valStage = document.getElementById("val-stage");
    barProgress = document.getElementById("bar-progress");
    btnRev = document.getElementById("btn-rev");
    btnFwd = document.getElementById("btn-fwd");
    btnGear = document.getElementById("btn-gear");
    btnHeater = document.getElementById("btn-heater");
    btnTiltDown = document.getElementById("btn-tilt-down");
    btnTiltUp = document.getElementById("btn-tilt-up");
    btnScan = document.getElementById("btn-scan");
    btnMute = document.getElementById("btn-mute");
    sliderMirror = document.getElementById("slider-mirror");
    sliderFocal = document.getElementById("slider-focal");
    valMirror = document.getElementById("val-mirror");
    valFocal = document.getElementById("val-focal");
    valFocus = document.getElementById("val-focus");
    barScan = document.getElementById("bar-scan");
    glitchTick = 0;
    constructor(cb) {
      this.cb = cb;
      this.isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.applyDeviceCopy();
      this.bindEvents();
    }
    applyDeviceCopy() {
      const hint = document.getElementById("title-controls-hint");
      if (this.isCoarse) {
        if (hint) {
          hint.textContent = "Touch Deck: Hold DRIVE/REV \xB7 Tap GEAR, HEATER, TILT, and SCAN";
        }
        const subRev = document.getElementById("sub-rev");
        const subFwd = document.getElementById("sub-fwd");
        const subGear = document.getElementById("sub-gear");
        const subTiltD = document.getElementById("sub-tilt-d");
        if (subRev) subRev.textContent = "HOLD";
        if (subFwd) subFwd.textContent = "HOLD";
        if (subGear) subGear.textContent = "TAP";
        if (subTiltD) subTiltD.textContent = "HOLD";
      }
    }
    bindHoldButton(btn, onDown, onUp) {
      const start = (e) => {
        e.preventDefault();
        btn.classList.add("pressed");
        onDown();
      };
      const end = (e) => {
        e.preventDefault();
        btn.classList.remove("pressed");
        onUp();
      };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", end);
      btn.addEventListener("pointerleave", end);
      btn.addEventListener("pointercancel", end);
    }
    bindEvents() {
      document.getElementById("btn-start")?.addEventListener("click", () => this.cb.onStartMission());
      document.getElementById("btn-deploy")?.addEventListener("click", () => this.cb.onDeployNextStage());
      document.getElementById("btn-retry-stage")?.addEventListener("click", () => this.cb.onRetryStage());
      document.getElementById("btn-restart-all")?.addEventListener("click", () => this.cb.onRestartAll());
      document.getElementById("btn-optics-close")?.addEventListener("click", () => this.cb.onToggleScan());
      this.bindHoldButton(this.btnRev, () => this.cb.onThrottleChange(-1), () => this.cb.onThrottleChange(0));
      this.bindHoldButton(this.btnFwd, () => this.cb.onThrottleChange(1), () => this.cb.onThrottleChange(0));
      this.bindHoldButton(this.btnTiltDown, () => this.cb.onTiltChange(-1), () => this.cb.onTiltChange(0));
      this.bindHoldButton(this.btnTiltUp, () => this.cb.onTiltChange(1), () => this.cb.onTiltChange(0));
      this.btnGear.addEventListener("click", () => this.cb.onToggleGear());
      this.btnHeater.addEventListener("click", () => this.cb.onToggleHeater());
      this.btnScan.addEventListener("click", () => this.cb.onToggleScan());
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      const syncOptics = () => {
        this.cb.onOpticsChange(parseFloat(this.sliderMirror.value), parseFloat(this.sliderFocal.value));
      };
      this.sliderMirror.addEventListener("input", syncOptics);
      this.sliderFocal.addEventListener("input", syncOptics);
    }
    setScreen(screen) {
      const playing = screen === "playing";
      this.hudTop.classList.toggle("visible", playing);
      this.hudBottom.classList.toggle("visible", playing);
      this.titleOverlay.classList.toggle("visible", screen === "title");
      this.bayOverlay.classList.toggle("visible", screen === "bay");
      this.endOverlay.classList.toggle("visible", screen === "gameover" || screen === "victory");
      if (!playing) {
        this.opticsPanel.classList.remove("visible");
        this.alertBanner.classList.remove("visible");
        this.uiRoot.classList.remove("low-power", "critical-power");
      }
    }
    setMutedLabel(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX";
    }
    syncOpticsSliders(mirrorDeg, focalPct) {
      this.sliderMirror.value = String(mirrorDeg);
      this.sliderFocal.value = String(focalPct);
    }
    updateHud(state, stage) {
      const battPct = Math.round(state.energyWh / state.maxEnergyWh * 100);
      const lowPower = battPct <= 25;
      const critPower = battPct <= 12;
      this.uiRoot.classList.toggle("low-power", lowPower);
      this.uiRoot.classList.toggle("critical-power", critPower);
      this.glitchTick++;
      const maybeGlitch = (txt) => {
        if (!lowPower) return txt;
        if (this.glitchTick % (critPower ? 5 : 13) === 0) {
          return txt.replace(/[0-9]/, (d) => parseInt(d, 10) % 2 === 0 ? "?" : "#");
        }
        return txt;
      };
      this.valBattery.textContent = maybeGlitch(`${battPct}% (${Math.round(state.energyWh)}Wh)`);
      this.valBattery.className = `mono-val ${battPct <= 20 ? "val-danger" : battPct <= 40 ? "val-warn" : ""}`;
      this.barBattery.style.width = `${Math.max(0, Math.min(100, battPct))}%`;
      this.barBattery.style.background = battPct <= 20 ? "#ff4757" : battPct <= 40 ? "#ffaa33" : "#38e8ff";
      const tempStr = `${state.coreTempC >= 0 ? "+" : ""}${Math.round(state.coreTempC)}\xB0C`;
      this.valTemp.textContent = maybeGlitch(tempStr);
      this.valTemp.className = `mono-val ${state.coreTempC <= -32 ? "val-danger" : state.coreTempC <= -15 ? "val-warn" : "val-ok"}`;
      const tempNorm = Math.max(0, Math.min(100, (state.coreTempC + 50) / 80 * 100));
      this.barTemp.style.width = `${tempNorm}%`;
      this.barTemp.style.background = state.coreTempC <= -32 ? "#ff4757" : state.coreTempC <= -15 ? "#ffaa33" : "#3ae374";
      const netSign = state.netWatts >= 0 ? "+" : "";
      this.valPower.textContent = maybeGlitch(
        `${Math.round(state.solarWatts)}W / ${netSign}${Math.round(state.netWatts)}W`
      );
      this.valPower.className = `mono-val ${state.netWatts < -35 ? "val-warn" : state.netWatts > 10 ? "val-ok" : ""}`;
      this.valSlope.textContent = maybeGlitch(`${state.slopeDeg >= 0 ? "+" : ""}${state.slopeDeg.toFixed(1)}\xB0`);
      this.valSlope.className = `mono-val ${Math.abs(state.slopeDeg) > 17 ? "val-warn" : ""}`;
      const windTxt = stage.windShearMax > 0 ? ` \xB7 ${Math.round(state.windSpeedMs)}m/s` : "";
      this.valLoad.textContent = maybeGlitch(`${state.massKg}kg${windTxt}`);
      this.valLoad.className = `mono-val ${state.windForceN > 130 ? "val-warn" : ""}`;
      this.valStage.textContent = stage.shortName;
      const prog = Math.max(
        0,
        Math.min(100, (state.x - stage.startX) / (stage.sampleRockX - 100 - stage.startX) * 100)
      );
      this.barProgress.style.width = `${prog}%`;
      this.btnGear.innerHTML = state.gear === "low" ? `LOW TORQUE<span class="sub">2.2\xD7 (${this.isCoarse ? "TAP" : "SHIFT"})</span>` : `HIGH SPEED<span class="sub">1.0\xD7 (${this.isCoarse ? "TAP" : "SHIFT"})</span>`;
      this.btnGear.classList.toggle("active-amber", state.gear === "low");
      this.btnHeater.innerHTML = state.thermalFaultActive ? `HEATER<span class="sub">FAULT!</span>` : `HEATER<span class="sub">${state.heaterOn ? "ON 54W" : "OFF"} (${this.isCoarse ? "TAP" : "H"})</span>`;
      this.btnHeater.classList.toggle("active-amber", state.heaterOn && !state.thermalFaultActive);
      const tiltTxt = `${state.tiltDeg >= 0 ? "+" : ""}${Math.round(state.tiltDeg)}\xB0`;
      this.btnTiltUp.innerHTML = `TILT +<span class="sub">${tiltTxt} (${this.isCoarse ? "HOLD" : "E"})</span>`;
      this.btnTiltDown.classList.toggle("active", state.tiltDeg < -8);
      this.btnTiltUp.classList.toggle("active", state.tiltDeg > 8);
      this.btnScan.disabled = !state.nearSampleRock;
      this.btnScan.classList.toggle("active-ok", state.nearSampleRock);
      this.btnScan.innerHTML = state.optics.active ? `SCANNING<span class="sub">${Math.round(state.optics.scanProgressPct)}%</span>` : state.nearSampleRock ? `SCAN READY<span class="sub">${this.isCoarse ? "TAP" : "PRESS F"}</span>` : `SCAN<span class="sub">APPROACH</span>`;
      this.opticsPanel.classList.toggle("visible", state.optics.active);
      if (state.optics.active) {
        this.valMirror.textContent = `${state.optics.mirrorDeg.toFixed(1)}\xB0`;
        this.valFocal.textContent = `${Math.round(state.optics.focalPct)}%`;
        this.valFocus.textContent = `${state.optics.convergencePct}%`;
        this.valFocus.className = `mono-val ${state.optics.convergencePct >= 88 ? "val-ok" : state.optics.convergencePct >= 60 ? "val-warn" : ""}`;
        this.barScan.style.width = `${state.optics.scanProgressPct}%`;
      }
      let alertText = "";
      let alertClass = "";
      if (state.thermalFaultActive) {
        alertText = `\u26A0 HEATER RELAY FAULT! HOLD TILT - (Q) TO CATCH DAWN RAYS \xB7 ALIGN ${state.solarAlignPct}% \xB7 REBOOT ${Math.round(state.thermalFaultCharge)}%`;
        alertClass = "danger";
      } else if (state.coreTempC <= -30) {
        alertText = `\u26A0 FREEZING CORE (${Math.round(state.coreTempC)}\xB0C) \u2014 ACTIVATE THERMAL HEATER (H)!`;
        alertClass = "danger";
      } else if (battPct <= 22) {
        alertText = `\u26A0 LOW POWER RESERVE (${battPct}%) \u2014 REDUCE DRAW OR ALIGN SOLAR ARRAY`;
        alertClass = "danger";
      } else if (state.nearSampleRock && !state.optics.active) {
        alertText = `\u25C6 TARGET MINERAL ROCK IN RANGE \u2014 ACTIVATE LASER SPECTROMETER (${this.isCoarse ? "TAP SCAN" : "PRESS F"})`;
        alertClass = "info";
      } else if (stage.windShearMax > 0 && state.windForceN > 135 && state.gear === "high") {
        alertText = `\u26A0 HIGH-ALTITUDE WIND SHEAR (${Math.round(state.windSpeedMs)} m/s) \u2014 ENGAGE LOW TORQUE GEAR`;
        alertClass = "";
      } else if (state.slopeDeg > 17 && state.gear === "high") {
        alertText = `\u25B2 STEEP SLOPE (+${state.slopeDeg.toFixed(0)}\xB0) \u2014 SWITCH TO LOW GEAR FOR HIGHER TORQUE`;
        alertClass = "";
      }
      if (alertText) {
        this.alertBanner.textContent = alertText;
        this.alertBanner.className = `holo-panel visible ${alertClass}`;
      } else {
        this.alertBanner.className = "holo-panel";
      }
    }
    showEngineeringBay(completedStageIndex, score, state, upgrades) {
      const nextStageNum = completedStageIndex + 2;
      const title = document.getElementById("bay-title");
      const scoreEl = document.getElementById("bay-score");
      const statsEl = document.getElementById("bay-stats");
      const upEl = document.getElementById("bay-upgrades");
      const deployBtn = document.getElementById("btn-deploy");
      if (title) title.textContent = `Stage ${completedStageIndex + 1} Complete \u2014 Engineering Bay`;
      if (scoreEl) scoreEl.textContent = `SCORE: ${score}`;
      if (statsEl) {
        statsEl.innerHTML = `
        <span>Battery Left: ${Math.round(state.energyWh / state.maxEnergyWh * 100)}%</span>
        <span>Core Temp: ${Math.round(state.coreTempC)}\xB0C</span>
        <span>Rover Mass: ${state.massKg} kg</span>
        <span>Capacity: ${state.maxEnergyWh} Wh</span>
      `;
      }
      if (deployBtn) deployBtn.textContent = `Deploy Stage ${nextStageNum}`;
      if (upEl) {
        upEl.innerHTML = "";
        const cards = [
          {
            id: "capacitor",
            title: `Supercapacitor Bank (Tier ${upgrades.capacitorTier}/2)`,
            desc: "High-capacity graphene capacitors store extra solar charge for freezing Martian nights.",
            tradeoff: "+65 Wh Capacity  |  +35 kg Mass (Higher mg sin \u03B8)",
            selected: upgrades.capacitorTier > completedStageIndex
          },
          {
            id: "insulation",
            title: "Aerogel Thermal Shielding",
            desc: "Cuts radiative heat loss by 35% during \u221288\xB0C crater basin nights.",
            tradeoff: "\u221235% Heat Loss  |  Zero Added Mass",
            selected: upgrades.thermalInsulation
          },
          {
            id: "gearbox",
            title: "Planetary Torque Gearbox",
            desc: "Boosts wheel drive torque by +18% for steep crater ridges, boulders, and wind shear.",
            tradeoff: "+18% Wheel Torque  |  Ideal for Stage 3",
            selected: upgrades.torqueGearbox
          }
        ];
        for (const c of cards) {
          const btn = document.createElement("button");
          btn.className = `upgrade-opt ${c.selected ? "selected" : ""}`;
          btn.innerHTML = `
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <span class="tradeoff-tag">${c.tradeoff}</span>
        `;
          btn.addEventListener("click", () => this.cb.onSelectUpgrade(c.id));
          upEl.appendChild(btn);
        }
      }
    }
    showEndScreen(victory, score, stageIndex, failReason, upgrades) {
      const eyebrow = document.getElementById("end-eyebrow");
      const title = document.getElementById("end-title");
      const desc = document.getElementById("end-desc");
      const stats = document.getElementById("end-stats");
      const retryBtn = document.getElementById("btn-retry-stage");
      if (victory) {
        if (eyebrow) eyebrow.textContent = "3-Stage Crater Capstone Accomplished";
        if (title) title.textContent = "Mission Success";
        if (desc) {
          desc.textContent = "All three Martian geological specimens analyzed! Your rover mastered coupled slope torque, solar budgeting, freezing night survival, and optical laser spectrometry.";
        }
        if (retryBtn) retryBtn.style.display = "none";
      } else {
        if (eyebrow) eyebrow.textContent = `Stage ${stageIndex + 1} Telemetry Lost`;
        if (title) title.textContent = "Mission Failed";
        if (desc) desc.textContent = failReason;
        if (retryBtn) {
          retryBtn.style.display = "inline-block";
          retryBtn.textContent = `Retry Stage ${stageIndex + 1}`;
        }
      }
      if (stats) {
        stats.innerHTML = `
        <span>Mission Score: ${score}</span>
        <span>Sector Reached: Stage ${stageIndex + 1} / 3</span>
        <span>Capacitors: Tier ${upgrades.capacitorTier}</span>
      `;
      }
    }
  };

  // src/scenes/MissionScene.ts
  var MissionScene = class extends import_phaser.default.Scene {
    screen = "title";
    stageIndex = 0;
    score = 0;
    bestScore = 0;
    failReason = "";
    upgrades = {
      capacitorTier: 0,
      thermalInsulation: false,
      torqueGearbox: false
    };
    roverState;
    audio = new AudioController();
    ui;
    isPaused = false;
    // Input state
    uiThrottle = 0;
    uiTilt = 0;
    keys;
    prevGamepadButtons = [];
    // Parallax & World Display Objects
    skyTile;
    farCliffsTile;
    midCanyonTile;
    skyFxGfx;
    sunGlowSprite;
    terrainChunks = [];
    boulderSprites = [];
    sampleRockSprite;
    sampleBeaconGfx;
    // Articulated Rover Display Objects
    suspensionGfx;
    chassisSprite;
    wheelSprites = [];
    laserGfx;
    particleGfx;
    dustParticles = [];
    // Stage-specific bay upgrade selection state
    bayUpgradePickMade = false;
    hudThrottleAccum = 0;
    constructor() {
      super({ key: "MissionScene" });
    }
    preload() {
      this.load.image("mars_sky", "assets/backgrounds/mars_sky.png");
      this.load.image("mars_far_cliffs", "assets/backgrounds/mars_far_cliffs.png");
      this.load.image("mars_mid_canyon", "assets/backgrounds/mars_mid_canyon.png");
      this.load.image("mars_regolith_tile", "assets/backgrounds/mars_regolith_tile.png");
      this.load.image("rover_chassis", "assets/sprites/rover_chassis.png");
      this.load.image("rover_wheel", "assets/sprites/rover_wheel.png");
      this.load.image("boulder_1", "assets/sprites/boulder_1.png");
      this.load.image("sample_rock", "assets/sprites/sample_rock.png");
    }
    create() {
      this.screen = "title";
      this.stageIndex = 0;
      this.score = 0;
      this.failReason = "";
      this.isPaused = false;
      this.upgrades = {
        capacitorTier: 0,
        thermalInsulation: false,
        torqueGearbox: false
      };
      loadProgress().then((p) => {
        this.bestScore = p.bestScore;
      });
      const w = this.scale.width;
      const h = this.scale.height;
      this.skyTile = this.add.tileSprite(0, 0, w, h, "mars_sky").setOrigin(0, 0).setScrollFactor(0).setDepth(0);
      this.skyFxGfx = this.add.graphics().setScrollFactor(0).setDepth(1);
      if (!this.textures.exists("sun_glow")) {
        const sunTex = this.textures.createCanvas("sun_glow", 256, 256);
        if (sunTex) {
          const ctx = sunTex.getContext();
          const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 128);
          grad.addColorStop(0, "rgba(255, 250, 230, 1)");
          grad.addColorStop(0.14, "rgba(255, 230, 175, 0.85)");
          grad.addColorStop(0.38, "rgba(255, 185, 110, 0.28)");
          grad.addColorStop(0.7, "rgba(235, 125, 65, 0.08)");
          grad.addColorStop(1, "rgba(235, 125, 65, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          sunTex.refresh();
        }
      }
      this.sunGlowSprite = this.add.image(w * 0.72, h * 0.2, "sun_glow").setScrollFactor(0).setDepth(1.5).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.farCliffsTile = this.add.tileSprite(0, 0, w, h, "mars_far_cliffs").setOrigin(0, 0).setScrollFactor(0).setDepth(2);
      this.midCanyonTile = this.add.tileSprite(0, 0, w, h, "mars_mid_canyon").setOrigin(0, 0).setScrollFactor(0).setDepth(3);
      this.sampleBeaconGfx = this.add.graphics().setDepth(11);
      this.suspensionGfx = this.add.graphics().setDepth(14);
      this.chassisSprite = this.add.image(0, 0, "rover_chassis").setDepth(15).setScale(0.32);
      this.chassisSprite.setOrigin(0.55, 0.82);
      this.wheelSprites = [0, 1, 2].map(
        () => this.add.image(0, 0, "rover_wheel").setDepth(16).setScale(0.145)
      );
      this.laserGfx = this.add.graphics().setDepth(18);
      this.particleGfx = this.add.graphics().setDepth(19);
      this.setupKeyboard();
      this.setupUI();
      this.loadStage(0);
      this.layoutViewport(w, h);
      const onResize = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
    }
    setupKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.keys = {
        left: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
        right: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
        a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        q: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
        e: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
        shift: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
        g: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.G),
        h: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.H),
        f: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.F),
        m: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M),
        enter: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
        space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
      };
      kb.on("keydown-SHIFT", () => this.toggleGear());
      kb.on("keydown-G", () => this.toggleGear());
      kb.on("keydown-H", () => this.toggleHeater());
      kb.on("keydown-F", () => this.toggleScan());
      kb.on("keydown-M", () => this.toggleMute());
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title") this.startMission();
      });
      kb.on("keydown-SPACE", () => {
        if (this.screen === "title") this.startMission();
      });
    }
    setupUI() {
      this.ui = new CommandDeckUI({
        onStartMission: () => this.startMission(),
        onThrottleChange: (dir) => {
          this.audio.unlock();
          this.uiThrottle = dir;
        },
        onTiltChange: (dir) => {
          this.audio.unlock();
          this.uiTilt = dir;
        },
        onToggleGear: () => this.toggleGear(),
        onToggleHeater: () => this.toggleHeater(),
        onToggleScan: () => this.toggleScan(),
        onOpticsChange: (mirrorDeg, focalPct) => {
          if (this.roverState && this.roverState.optics.active) {
            this.roverState.optics.mirrorDeg = mirrorDeg;
            this.roverState.optics.focalPct = focalPct;
          }
        },
        onToggleMute: () => this.toggleMute(),
        onSelectUpgrade: (id) => this.handleSelectUpgrade(id),
        onDeployNextStage: () => this.deployNextStage(),
        onRetryStage: () => this.retryCurrentStage(),
        onRestartAll: () => this.restartFullMission()
      });
      this.ui.setScreen("title");
    }
    startMission() {
      this.audio.unlock();
      this.audio.play("ui", 0.6);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
    }
    jumpToStage(idx) {
      const clamped = Math.max(0, Math.min(STAGES.length - 1, idx));
      this.loadStage(clamped);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
    }
    toggleGear() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      this.roverState.gear = this.roverState.gear === "high" ? "low" : "high";
      this.audio.play("gear", 0.55);
    }
    toggleHeater() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      if (this.roverState.thermalFaultActive) {
        this.audio.play("warn", 0.5);
        return;
      }
      this.roverState.heaterOn = !this.roverState.heaterOn;
      this.audio.play("ui", 0.5);
    }
    toggleScan() {
      if (this.screen !== "playing") return;
      this.audio.unlock();
      if (!this.roverState.nearSampleRock && !this.roverState.optics.active) return;
      this.roverState.optics.active = !this.roverState.optics.active;
      if (this.roverState.optics.active) {
        this.roverState.vx = 0;
        this.ui.syncOpticsSliders(this.roverState.optics.mirrorDeg, this.roverState.optics.focalPct);
        this.audio.play("scan_lock", 0.5);
      } else {
        this.audio.play("ui", 0.45);
      }
    }
    toggleMute() {
      this.audio.unlock();
      const m = this.audio.toggleMute();
      this.ui.setMutedLabel(m);
    }
    handleSelectUpgrade(id) {
      this.audio.unlock();
      this.audio.play("ui", 0.55);
      if (id === "capacitor") {
        const targetTier = Math.min(2, this.stageIndex + 1);
        this.upgrades.capacitorTier = this.upgrades.capacitorTier >= targetTier ? Math.max(0, targetTier - 1) : targetTier;
      } else if (id === "insulation") {
        this.upgrades.thermalInsulation = !this.upgrades.thermalInsulation;
      } else if (id === "gearbox") {
        this.upgrades.torqueGearbox = !this.upgrades.torqueGearbox;
      }
      this.bayUpgradePickMade = true;
      this.roverState.massKg = 180 + this.upgrades.capacitorTier * 35;
      this.roverState.maxEnergyWh = 120 + this.upgrades.capacitorTier * 65;
      this.ui.showEngineeringBay(this.stageIndex, this.score, this.roverState, this.upgrades);
    }
    deployNextStage() {
      this.audio.unlock();
      this.audio.play("gear", 0.6);
      const nextIdx = this.stageIndex + 1;
      if (nextIdx >= STAGES.length) {
        this.screen = "victory";
        this.ui.setScreen("victory");
        return;
      }
      this.loadStage(nextIdx);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
    }
    retryCurrentStage() {
      this.audio.unlock();
      this.audio.play("ui", 0.55);
      this.loadStage(this.stageIndex);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
    }
    restartFullMission() {
      this.audio.unlock();
      this.audio.play("ui", 0.55);
      this.score = 0;
      this.upgrades = {
        capacitorTier: 0,
        thermalInsulation: false,
        torqueGearbox: false
      };
      this.loadStage(0);
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.ui.updateHud(this.roverState, STAGES[this.stageIndex]);
    }
    loadStage(stageIdx) {
      this.stageIndex = stageIdx;
      const stage = STAGES[stageIdx];
      this.roverState = createInitialRoverState(stage, this.upgrades);
      this.failReason = "";
      this.dustParticles = [];
      this.bayUpgradePickMade = false;
      for (const c of this.terrainChunks) c.destroy();
      this.terrainChunks = [];
      for (const b of this.boulderSprites) b.destroy();
      this.boulderSprites = [];
      if (this.sampleRockSprite) this.sampleRockSprite.destroy();
      this.buildTexturedTerrain(stage.id, stage.lengthPx);
      for (const b of stage.boulders) {
        const by = getTerrainY(stage.id, b.x);
        const sp = this.add.image(b.x, by + 10, "boulder_1").setOrigin(0.5, 0.92).setScale(b.scale).setDepth(12);
        this.boulderSprites.push(sp);
      }
      const rockY = getTerrainY(stage.id, stage.sampleRockX);
      this.sampleRockSprite = this.add.image(stage.sampleRockX, rockY + 8, "sample_rock").setOrigin(0.5, 0.94).setScale(0.42).setDepth(12);
      this.cameras.main.setBounds(0, -320, stage.lengthPx + 240, 1280);
      this.cameras.main.centerOn(this.roverState.x + 120, this.roverState.y - 80);
      this.syncRoverVisuals();
    }
    /**
     * Renders the continuous procedural Martian slope terrain into 1024x1024 power-of-two
     * textured CanvasTextures filled with our seamless mars_regolith_tile raster art,
     * topped with a warm sunlit canyon rim highlight.
     */
    buildTexturedTerrain(stageId, lengthPx) {
      const chunkW = 1024;
      const chunkH = 1024;
      const topY = -120;
      const numChunks = Math.ceil((lengthPx + 400) / chunkW);
      const regolithTex = this.textures.get("mars_regolith_tile");
      const regolithImg = regolithTex.getSourceImage();
      for (let i = 0; i < numChunks; i++) {
        const key = `terrain_stg${stageId}_c${i}`;
        if (this.textures.exists(key)) {
          this.textures.remove(key);
        }
        const canvasTex = this.textures.createCanvas(key, chunkW, chunkH);
        if (!canvasTex) continue;
        const ctx = canvasTex.getContext();
        const startX = i * chunkW;
        ctx.clearRect(0, 0, chunkW, chunkH);
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, chunkH);
        for (let lx = 0; lx <= chunkW; lx += 8) {
          const wy = getTerrainY(stageId, startX + lx);
          ctx.lineTo(lx, wy - topY);
        }
        ctx.lineTo(chunkW, chunkH);
        ctx.closePath();
        const pat = ctx.createPattern(regolithImg, "repeat");
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fill();
        } else {
          ctx.fillStyle = "#8b3e22";
          ctx.fill();
        }
        const depthGrad = ctx.createLinearGradient(0, 420, 0, chunkH);
        depthGrad.addColorStop(0, "rgba(20, 12, 24, 0)");
        depthGrad.addColorStop(1, "rgba(10, 8, 18, 0.72)");
        ctx.fillStyle = depthGrad;
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        for (let lx = 0; lx <= chunkW; lx += 8) {
          const wy = getTerrainY(stageId, startX + lx) - topY;
          if (lx === 0) ctx.moveTo(lx, wy);
          else ctx.lineTo(lx, wy);
        }
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#e58e54";
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(255, 214, 165, 0.65)";
        ctx.stroke();
        canvasTex.refresh();
        const img = this.add.image(startX, topY, key).setOrigin(0, 0).setDepth(10);
        this.terrainChunks.push(img);
      }
    }
    layoutViewport(w, h) {
      if (!this.skyTile) return;
      const zoom = import_phaser.default.Math.Clamp(h / 660, 0.62, 1.18);
      this.cameras.main.setZoom(zoom);
      const viewW = w / zoom;
      const viewH = h / zoom;
      const left = (w - viewW) * 0.5;
      const top = (h - viewH) * 0.5;
      const skyScale = Math.max(viewH / 1024, viewW / 2048);
      this.skyTile.setPosition(left, top).setSize(viewW, viewH).setTileScale(skyScale, skyScale);
      const cliffScale = Math.max(viewH / 1024, 0.45);
      this.farCliffsTile.setPosition(left, top + viewH - 1024 * cliffScale * 1).setSize(viewW, 1024 * cliffScale).setTileScale(cliffScale, cliffScale);
      const midScale = Math.max(viewH / 1024, 0.48);
      this.midCanyonTile.setPosition(left, top + viewH - 1024 * midScale * 0.94).setSize(viewW, 1024 * midScale).setTileScale(midScale, midScale);
    }
    setPaused(p) {
      this.isPaused = p;
    }
    gatherInput() {
      let throttle = this.uiThrottle;
      let tiltDir = this.uiTilt;
      if (this.keys) {
        if (this.keys.right.isDown || this.keys.d.isDown) throttle = 1;
        else if (this.keys.left.isDown || this.keys.a.isDown) throttle = -1;
        if (this.keys.e.isDown) tiltDir = 1;
        else if (this.keys.q.isDown) tiltDir = -1;
      }
      try {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads[0];
        if (pad) {
          const ax0 = pad.axes[0] ?? 0;
          if (Math.abs(ax0) > 0.25) throttle = Math.sign(ax0);
          const ax3 = pad.axes[3] ?? 0;
          if (Math.abs(ax3) > 0.3) tiltDir = -Math.sign(ax3);
          const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
          const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
          if (justPressed(0)) {
            if (this.screen === "title") this.startMission();
            else this.toggleScan();
          }
          if (justPressed(1)) this.toggleHeater();
          if (justPressed(2) || justPressed(4) || justPressed(5)) this.toggleGear();
          this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
        }
      } catch {
      }
      return { throttle, tiltDir };
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      const stage = STAGES[this.stageIndex];
      if (this.screen === "title") {
        this.roverState.stageElapsed += dt;
        this.roverState.timeOfDay = (this.roverState.timeOfDay + 2e-3 * dt) % 1;
        this.updateAtmosphereAndParticles(dt, stage);
        this.renderLightingAndSun(stage);
        return;
      }
      if (this.screen !== "playing") return;
      const input = this.gatherInput();
      const events = stepRoverPhysics(this.roverState, stage, this.upgrades, input, dt);
      if (events.boulderBump) {
        this.audio.play("bump", 0.65);
        this.cameras.main.shake(180, 6e-3);
      }
      if (events.thermalFaultTriggered) {
        this.audio.play("warn", 0.7);
        this.cameras.main.flash(260, 255, 80, 50, false);
      }
      if (events.thermalFaultCleared) {
        this.audio.play("success", 0.65);
        this.cameras.main.flash(240, 80, 235, 255, false);
      }
      if (this.roverState.coreTempC <= -32 || this.roverState.energyWh / this.roverState.maxEnergyWh <= 0.16) {
        this.audio.play("warn", 0.45);
      }
      if (events.scanCompleted) {
        this.audio.play("success", 0.75);
        const stageBonus = 500 + Math.round(this.roverState.energyWh / this.roverState.maxEnergyWh * 300) + Math.max(0, Math.round((this.roverState.coreTempC + 50) * 4));
        this.score += stageBonus;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          saveProgress({ bestScore: this.bestScore, highestStage: this.stageIndex + 1 });
        }
        this.audio.updateMotor(0, false, false);
        if (this.stageIndex < STAGES.length - 1) {
          this.screen = "bay";
          this.ui.setScreen("bay");
          this.ui.showEngineeringBay(this.stageIndex, this.score, this.roverState, this.upgrades);
        } else {
          this.screen = "victory";
          this.ui.setScreen("victory");
          this.ui.showEndScreen(true, this.score, this.stageIndex, "", this.upgrades);
        }
        return;
      }
      if (events.failReason) {
        this.failReason = events.failReason;
        this.audio.play("warn", 0.75);
        this.audio.updateMotor(0, false, false);
        this.screen = "gameover";
        this.ui.setScreen("gameover");
        this.ui.showEndScreen(false, this.score, this.stageIndex, this.failReason, this.upgrades);
        return;
      }
      this.audio.updateMotor(Math.abs(this.roverState.vx), this.roverState.gear === "low", true);
      this.syncRoverVisuals();
      this.updateAtmosphereAndParticles(dt, stage);
      this.renderLightingAndSun(stage);
      this.renderLaserAndBeacon(stage);
      const targetCamX = this.roverState.x + 115;
      const targetCamY = this.roverState.y - 75;
      const cam = this.cameras.main;
      cam.scrollX = import_phaser.default.Math.Linear(cam.scrollX, targetCamX - cam.width / 2, Math.min(1, dt * 6));
      cam.scrollY = import_phaser.default.Math.Linear(cam.scrollY, targetCamY - cam.height / 2, Math.min(1, dt * 5));
      this.skyTile.tilePositionX = cam.scrollX * 0.04;
      this.farCliffsTile.tilePositionX = cam.scrollX * 0.16;
      this.midCanyonTile.tilePositionX = cam.scrollX * 0.38;
      this.hudThrottleAccum += dt;
      if (this.hudThrottleAccum >= 0.05) {
        this.hudThrottleAccum = 0;
        this.ui.updateHud(this.roverState, stage);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    syncRoverVisuals() {
      const st = this.roverState;
      const stageId = this.stageIndex;
      const wheelOffsets = [-42, 0, 42];
      const wheelPositions = [];
      for (let i = 0; i < 3; i++) {
        const wx = st.x + wheelOffsets[i];
        const wy = getTerrainY(stageId, wx) - 16;
        wheelPositions.push({ x: wx, y: wy });
        this.wheelSprites[i].setPosition(wx, wy).setRotation(st.wheelAngle);
      }
      const pitchRad = -(st.slopeRad + st.tiltDeg * Math.PI / 180);
      const bodyX = st.x;
      const bodyY = (wheelPositions[0].y + wheelPositions[2].y) * 0.5 - 18;
      this.chassisSprite.setPosition(bodyX, bodyY).setRotation(pitchRad);
      const g = this.suspensionGfx;
      g.clear();
      g.fillStyle(591373, 0.45);
      g.fillEllipse(st.x, st.y + 4, 128, 16);
      g.lineStyle(4, 8162976, 1);
      const hubX = bodyX + Math.sin(pitchRad) * 8;
      const hubY = bodyY - Math.cos(pitchRad) * 2;
      for (const wp of wheelPositions) {
        g.beginPath();
        g.moveTo(hubX, hubY);
        g.lineTo(wp.x, wp.y);
        g.strokePath();
      }
      g.lineStyle(2, 14215413, 0.8);
      g.beginPath();
      g.moveTo(wheelPositions[0].x, wheelPositions[0].y);
      g.lineTo(hubX, hubY - 4);
      g.lineTo(wheelPositions[2].x, wheelPositions[2].y);
      g.strokePath();
      if (st.heaterOn && !st.thermalFaultActive) {
        g.fillStyle(16747563, 0.45);
        g.fillCircle(bodyX - 8, bodyY - 8, 18);
      }
    }
    renderLightingAndSun(stage) {
      const st = this.roverState;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = this.cameras.main.zoom || 1;
      const viewW = w / zoom;
      const viewH = h / zoom;
      const left = (w - viewW) * 0.5;
      const top = (h - viewH) * 0.5;
      const nightFactor = 1 - st.sunIntensity;
      const r = Math.round(import_phaser.default.Math.Linear(255, 88, nightFactor));
      const g = Math.round(import_phaser.default.Math.Linear(232 - st.dustLevel * 40, 108, nightFactor));
      const b = Math.round(import_phaser.default.Math.Linear(220 - st.dustLevel * 75, 165, nightFactor));
      const skyTint = import_phaser.default.Display.Color.GetColor(r, g, b);
      this.skyTile.setTint(skyTint);
      this.farCliffsTile.setTint(skyTint);
      this.midCanyonTile.setTint(skyTint);
      for (const chunk of this.terrainChunks) chunk.setTint(skyTint);
      const fx = this.skyFxGfx;
      fx.clear();
      if (st.sunIntensity > 0.05) {
        const sunNormElev = import_phaser.default.Math.Clamp(st.sunElevDeg / 90, 0.05, 1);
        const sunX = left + (st.thermalFaultActive ? viewW * 0.86 : viewW * (0.85 - st.timeOfDay * 0.7));
        const sunY = top + viewH * (0.58 - sunNormElev * 0.46);
        this.sunGlowSprite.setVisible(true).setPosition(sunX, sunY).setScale(0.95 + st.sunIntensity * 0.45).setAlpha(0.85 * st.sunIntensity);
        if (st.thermalFaultActive) {
          fx.fillStyle(16766586, 0.14);
          for (let i = 0; i < 4; i++) {
            const offset = i * 75;
            fx.beginPath();
            fx.moveTo(sunX, sunY);
            fx.lineTo(left + viewW * 0.16 + offset, top + viewH);
            fx.lineTo(left + viewW * 0.32 + offset, top + viewH);
            fx.closePath();
            fx.fillPath();
          }
        }
      } else {
        this.sunGlowSprite.setVisible(false);
      }
      if (st.dustLevel > 0.2) {
        fx.fillStyle(14250806, (st.dustLevel - 0.15) * 0.24);
        fx.fillRect(left, top, viewW, viewH);
      }
      if (st.coreTempC < -18) {
        const frostAlpha = import_phaser.default.Math.Clamp((-st.coreTempC - 18) / 40, 0, 0.35);
        fx.lineStyle(18 / zoom, 5691647, frostAlpha);
        fx.strokeRect(left, top, viewW, viewH);
      }
    }
    renderLaserAndBeacon(stage) {
      const st = this.roverState;
      const bg = this.sampleBeaconGfx;
      bg.clear();
      const rockY = getTerrainY(stage.id, stage.sampleRockX) - 34;
      const pulse = 0.65 + 0.35 * Math.sin(st.stageElapsed * 4.5);
      bg.lineStyle(2, 3729663, 0.55 * pulse);
      bg.strokeCircle(stage.sampleRockX, rockY, 26 + pulse * 10);
      bg.lineStyle(1.5, 3729663, 0.35);
      bg.beginPath();
      bg.moveTo(stage.sampleRockX, rockY - 40);
      bg.lineTo(stage.sampleRockX, rockY - 120);
      bg.strokePath();
      const lg = this.laserGfx;
      lg.clear();
      if (!st.optics.active) return;
      const pitchRad = -(st.slopeRad + st.tiltDeg * Math.PI / 180);
      const mastX = this.chassisSprite.x + Math.cos(pitchRad) * 34 + Math.sin(pitchRad) * 36;
      const mastY = this.chassisSprite.y + Math.sin(pitchRad) * 34 - Math.cos(pitchRad) * 36;
      const targetX = stage.sampleRockX - 6;
      const targetY = rockY - 4;
      const angleErrRad = (st.optics.mirrorDeg - stage.targetMirrorDeg) * Math.PI / 180;
      const hitY = targetY + Math.tan(angleErrRad) * (targetX - mastX) * 0.55;
      const focusNorm = st.optics.convergencePct / 100;
      const beamColor = st.optics.convergencePct >= 88 ? 3859316 : 3729663;
      const spreadPx = Math.max(2, (1 - focusNorm) * 28);
      lg.fillStyle(beamColor, 0.22);
      lg.beginPath();
      lg.moveTo(mastX, mastY);
      lg.lineTo(targetX, hitY - spreadPx);
      lg.lineTo(targetX, hitY + spreadPx);
      lg.closePath();
      lg.fillPath();
      lg.lineStyle(Math.max(1.5, 4 - spreadPx * 0.08), beamColor, 0.92);
      lg.beginPath();
      lg.moveTo(mastX, mastY);
      lg.lineTo(targetX, hitY);
      lg.strokePath();
      lg.fillStyle(beamColor, 0.5 + focusNorm * 0.45);
      lg.fillCircle(targetX, hitY, 4 + spreadPx * 0.45);
      lg.fillStyle(16777215, 0.9);
      lg.fillCircle(targetX, hitY, 3);
    }
    updateAtmosphereAndParticles(dt, stage) {
      const st = this.roverState;
      if (Math.abs(st.vx) > 22 && Math.random() < 0.55) {
        this.dustParticles.push({
          x: st.x - Math.sign(st.vx) * 38 + (Math.random() - 0.5) * 16,
          y: st.y - 4,
          vx: -st.vx * 0.35 + (Math.random() - 0.5) * 20,
          vy: -14 - Math.random() * 24,
          size: 3 + Math.random() * 4,
          alpha: 0.65,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.35,
          color: 13200187
        });
      }
      const windSpawnChance = stage.windShearMax > 0 ? 0.65 : 0.16;
      if (Math.random() < windSpawnChance) {
        const cam = this.cameras.main;
        const sx = cam.scrollX + cam.width + 40;
        const sy = cam.scrollY + Math.random() * cam.height;
        const speed = stage.windShearMax > 0 ? -(280 + st.windForceN * 1.4) : -70;
        this.dustParticles.push({
          x: sx,
          y: sy,
          vx: speed,
          vy: 14 + Math.random() * 24,
          size: stage.windShearMax > 0 ? 2.5 : 2,
          alpha: stage.windShearMax > 0 ? 0.55 : 0.32,
          life: 0,
          maxLife: 1.8,
          color: st.sunIntensity < 0.3 ? 9230591 : 15902317
        });
      }
      const pg = this.particleGfx;
      pg.clear();
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const p = this.dustParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.dustParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const a = p.alpha * (1 - p.life / p.maxLife);
        pg.fillStyle(p.color, a);
        if (Math.abs(p.vx) > 150) {
          pg.fillRect(p.x, p.y, 26, p.size);
        } else {
          pg.fillCircle(p.x, p.y, p.size);
        }
      }
    }
    getSnapshot() {
      const st = this.roverState;
      return {
        screen: this.screen,
        stageIndex: this.stageIndex,
        score: this.score,
        lives: this.screen === "gameover" ? 0 : 1,
        failReason: this.failReason,
        player: {
          x: Math.round(st?.x ?? 0),
          y: Math.round(st?.y ?? 0),
          vx: Math.round(st?.vx ?? 0),
          batteryPct: st ? Math.round(st.energyWh / st.maxEnergyWh * 100) : 100,
          coreTempC: st ? Math.round(st.coreTempC) : 18,
          gear: st?.gear ?? "high",
          heaterOn: st?.heaterOn ?? false,
          tiltDeg: st ? Math.round(st.tiltDeg) : 0,
          scanPct: st ? Math.round(st.optics.scanProgressPct) : 0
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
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
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    const missionScene = new MissionScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#120d19",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [missionScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        return missionScene.getSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          missionScene.stepSimulation(step);
        }
      },
      pause() {
        missionScene.setPaused(true);
      },
      resume() {
        missionScene.setPaused(false);
      },
      startMission() {
        missionScene.startMission();
      },
      jumpToStage(stageIndex) {
        missionScene.jumpToStage(stageIndex);
      }
    };
    window.game = handle;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUN5bFlEbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWlzc2lvblNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3RhZ2VzLnRzIiwgIi4uL3NyYy9waHlzaWNzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTWlzc2lvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWlzc2lvblNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gdW5rbm93biB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zOiB7IHdyYXBGcmFtZTogYm9vbGVhbiB9IH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKSBhc1xuICAgIHwge1xuICAgICAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICAgICAgcnVuOiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgICBmcmFtZT86IHtcbiAgICAgICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH07XG4gICAgICAgICAgdTA6IG51bWJlcjtcbiAgICAgICAgICB2MDogbnVtYmVyO1xuICAgICAgICAgIHUxOiBudW1iZXI7XG4gICAgICAgICAgdjE6IG51bWJlcjtcbiAgICAgICAgfTtcbiAgICAgICAgdXZNYXRyaXg6IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHgsIGdvLCBlbCkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnRzIGNoZWNrIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBtaXNzaW9uU2NlbmUgPSBuZXcgTWlzc2lvblNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTIwZDE5JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWlzc2lvblNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gbWlzc2lvblNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgLyBzdGVwKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgbWlzc2lvblNjZW5lLnN0ZXBTaW11bGF0aW9uKHN0ZXApO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBtaXNzaW9uU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgbWlzc2lvblNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydE1pc3Npb24oKSB7XG4gICAgICBtaXNzaW9uU2NlbmUuc3RhcnRNaXNzaW9uKCk7XG4gICAgfSxcbiAgICBqdW1wVG9TdGFnZShzdGFnZUluZGV4OiBudW1iZXIpIHtcbiAgICAgIG1pc3Npb25TY2VuZS5qdW1wVG9TdGFnZShzdGFnZUluZGV4KTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9Db250cm9sbGVyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgY3JlYXRlSW5pdGlhbFJvdmVyU3RhdGUsIHN0ZXBSb3ZlclBoeXNpY3MgfSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgc2F2ZVByb2dyZXNzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgZ2V0VGVycmFpblksIFNUQUdFUyB9IGZyb20gJy4uL3N0YWdlcyc7XG5pbXBvcnQge1xuICBDb250cm9sSW5wdXQsXG4gIE1pc3Npb25TbmFwc2hvdCxcbiAgUm92ZXJQaHlzaWNzU3RhdGUsXG4gIFJvdmVyVXBncmFkZXMsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBDb21tYW5kRGVja1VJIH0gZnJvbSAnLi4vdWknO1xuXG5pbnRlcmZhY2UgRHVzdFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBNaXNzaW9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzdGFnZUluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGJlc3RTY29yZSA9IDA7XG4gIHB1YmxpYyBmYWlsUmVhc29uID0gJyc7XG4gIHB1YmxpYyB1cGdyYWRlczogUm92ZXJVcGdyYWRlcyA9IHtcbiAgICBjYXBhY2l0b3JUaWVyOiAwLFxuICAgIHRoZXJtYWxJbnN1bGF0aW9uOiBmYWxzZSxcbiAgICB0b3JxdWVHZWFyYm94OiBmYWxzZSxcbiAgfTtcbiAgcHVibGljIHJvdmVyU3RhdGUhOiBSb3ZlclBoeXNpY3NTdGF0ZTtcblxuICBwcml2YXRlIGF1ZGlvID0gbmV3IEF1ZGlvQ29udHJvbGxlcigpO1xuICBwcml2YXRlIHVpITogQ29tbWFuZERlY2tVSTtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgdWlUaHJvdHRsZSA9IDA7XG4gIHByaXZhdGUgdWlUaWx0ID0gMDtcbiAgcHJpdmF0ZSBrZXlzIToge1xuICAgIGxlZnQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcmlnaHQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzaGlmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBnOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGg6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBtOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGVudGVyOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICB9O1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gUGFyYWxsYXggJiBXb3JsZCBEaXNwbGF5IE9iamVjdHNcbiAgcHJpdmF0ZSBza3lUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZmFyQ2xpZmZzVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIG1pZENhbnlvblRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBza3lGeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdW5HbG93U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRlcnJhaW5DaHVua3M6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYm91bGRlclNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc2FtcGxlUm9ja1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzYW1wbGVCZWFjb25HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQXJ0aWN1bGF0ZWQgUm92ZXIgRGlzcGxheSBPYmplY3RzXG4gIHByaXZhdGUgc3VzcGVuc2lvbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaGFzc2lzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdoZWVsU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBsYXNlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXJ0aWNsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXN0UGFydGljbGVzOiBEdXN0UGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIFN0YWdlLXNwZWNpZmljIGJheSB1cGdyYWRlIHNlbGVjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGJheVVwZ3JhZGVQaWNrTWFkZSA9IGZhbHNlO1xuICBwcml2YXRlIGh1ZFRocm90dGxlQWNjdW0gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWlzc2lvblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFyc19za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL21hcnNfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFyc19mYXJfY2xpZmZzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tYXJzX2Zhcl9jbGlmZnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYXJzX21pZF9jYW55b24nLCAnYXNzZXRzL2JhY2tncm91bmRzL21hcnNfbWlkX2Nhbnlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcnNfcmVnb2xpdGhfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvbWFyc19yZWdvbGl0aF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm92ZXJfY2hhc3NpcycsICdhc3NldHMvc3ByaXRlcy9yb3Zlcl9jaGFzc2lzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm92ZXJfd2hlZWwnLCAnYXNzZXRzL3Nwcml0ZXMvcm92ZXJfd2hlZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3VsZGVyXzEnLCAnYXNzZXRzL3Nwcml0ZXMvYm91bGRlcl8xLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FtcGxlX3JvY2snLCAnYXNzZXRzL3Nwcml0ZXMvc2FtcGxlX3JvY2sucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnN0YWdlSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9ICcnO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVwZ3JhZGVzID0ge1xuICAgICAgY2FwYWNpdG9yVGllcjogMCxcbiAgICAgIHRoZXJtYWxJbnN1bGF0aW9uOiBmYWxzZSxcbiAgICAgIHRvcnF1ZUdlYXJib3g6IGZhbHNlLFxuICAgIH07XG5cbiAgICBsb2FkUHJvZ3Jlc3MoKS50aGVuKChwKSA9PiB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IHAuYmVzdFNjb3JlO1xuICAgIH0pO1xuXG4gICAgLy8gUGFyYWxsYXggYmFja2Ryb3AgbGF5ZXJzIChmaXhlZCB0byBjYW1lcmEgd2l0aCBzY3JvbGxGYWN0b3IgMCwgc2Nyb2xsZWQgdmlhIHRpbGVQb3NpdGlvblgpXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5za3lUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnbWFyc19za3knKS5zZXRPcmlnaW4oMCwgMCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuc2t5RnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCgxKTtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdW5fZ2xvdycpKSB7XG4gICAgICBjb25zdCBzdW5UZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc3VuX2dsb3cnLCAyNTYsIDI1Nik7XG4gICAgICBpZiAoc3VuVGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHN1blRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTI4LCAxMjgsIDYsIDEyOCwgMTI4LCAxMjgpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MCwgMjMwLCAxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjE0LCAncmdiYSgyNTUsIDIzMCwgMTc1LCAwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM4LCAncmdiYSgyNTUsIDE4NSwgMTEwLCAwLjI4KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDIzNSwgMTI1LCA2NSwgMC4wOCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjM1LCAxMjUsIDY1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDI1NiwgMjU2KTtcbiAgICAgICAgc3VuVGV4LnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zdW5HbG93U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3ICogMC43MiwgaCAqIDAuMiwgJ3N1bl9nbG93JylcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgxLjUpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgdGhpcy5mYXJDbGlmZnNUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdtYXJzX2Zhcl9jbGlmZnMnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKDIpO1xuICAgIHRoaXMubWlkQ2FueW9uVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB3LCBoLCAnbWFyc19taWRfY2FueW9uJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIHRoaXMuc2FtcGxlQmVhY29uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5zdXNwZW5zaW9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5jaGFzc2lzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JvdmVyX2NoYXNzaXMnKS5zZXREZXB0aCgxNSkuc2V0U2NhbGUoMC4zMik7XG4gICAgLy8gQWxpZ24gY2hhc3NpcyBvcmlnaW4gbmVhciBib3R0b20tY2VudGVyIG9mIGl0cyBib2R5IGJveCAocGFydHM6IGJvZHkgeDA6MTIyLi40NDYsIHkwOjE1Mi4uMjUyKVxuICAgIHRoaXMuY2hhc3Npc1Nwcml0ZS5zZXRPcmlnaW4oMC41NSwgMC44Mik7XG5cbiAgICB0aGlzLndoZWVsU3ByaXRlcyA9IFswLCAxLCAyXS5tYXAoKCkgPT5cbiAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsICdyb3Zlcl93aGVlbCcpLnNldERlcHRoKDE2KS5zZXRTY2FsZSgwLjE0NSlcbiAgICApO1xuXG4gICAgdGhpcy5sYXNlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMucGFydGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE5KTtcblxuICAgIHRoaXMuc2V0dXBLZXlib2FyZCgpO1xuICAgIHRoaXMuc2V0dXBVSSgpO1xuICAgIHRoaXMubG9hZFN0YWdlKDApO1xuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQodywgaCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcbiAgICB0aGlzLmtleXMgPSB7XG4gICAgICBsZWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgcmlnaHQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUklHSFQpLFxuICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIGQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICBxOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlEpLFxuICAgICAgZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgIHNoaWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNISUZUKSxcbiAgICAgIGc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRyksXG4gICAgICBoOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkgpLFxuICAgICAgZjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5GKSxcbiAgICAgIG06IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICBlbnRlcjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICBzcGFjZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgfTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVNISUZUJywgKCkgPT4gdGhpcy50b2dnbGVHZWFyKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUcnLCAoKSA9PiB0aGlzLnRvZ2dsZUdlYXIoKSk7XG4gICAga2Iub24oJ2tleWRvd24tSCcsICgpID0+IHRoaXMudG9nZ2xlSGVhdGVyKCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUYnLCAoKSA9PiB0aGlzLnRvZ2dsZVNjYW4oKSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpKTtcbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBVSSgpOiB2b2lkIHtcbiAgICB0aGlzLnVpID0gbmV3IENvbW1hbmREZWNrVUkoe1xuICAgICAgb25TdGFydE1pc3Npb246ICgpID0+IHRoaXMuc3RhcnRNaXNzaW9uKCksXG4gICAgICBvblRocm90dGxlQ2hhbmdlOiAoZGlyKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMudWlUaHJvdHRsZSA9IGRpcjtcbiAgICAgIH0sXG4gICAgICBvblRpbHRDaGFuZ2U6IChkaXIpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgICAgdGhpcy51aVRpbHQgPSBkaXI7XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVHZWFyOiAoKSA9PiB0aGlzLnRvZ2dsZUdlYXIoKSxcbiAgICAgIG9uVG9nZ2xlSGVhdGVyOiAoKSA9PiB0aGlzLnRvZ2dsZUhlYXRlcigpLFxuICAgICAgb25Ub2dnbGVTY2FuOiAoKSA9PiB0aGlzLnRvZ2dsZVNjYW4oKSxcbiAgICAgIG9uT3B0aWNzQ2hhbmdlOiAobWlycm9yRGVnLCBmb2NhbFBjdCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5yb3ZlclN0YXRlICYmIHRoaXMucm92ZXJTdGF0ZS5vcHRpY3MuYWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5yb3ZlclN0YXRlLm9wdGljcy5taXJyb3JEZWcgPSBtaXJyb3JEZWc7XG4gICAgICAgICAgdGhpcy5yb3ZlclN0YXRlLm9wdGljcy5mb2NhbFBjdCA9IGZvY2FsUGN0O1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uU2VsZWN0VXBncmFkZTogKGlkKSA9PiB0aGlzLmhhbmRsZVNlbGVjdFVwZ3JhZGUoaWQpLFxuICAgICAgb25EZXBsb3lOZXh0U3RhZ2U6ICgpID0+IHRoaXMuZGVwbG95TmV4dFN0YWdlKCksXG4gICAgICBvblJldHJ5U3RhZ2U6ICgpID0+IHRoaXMucmV0cnlDdXJyZW50U3RhZ2UoKSxcbiAgICAgIG9uUmVzdGFydEFsbDogKCkgPT4gdGhpcy5yZXN0YXJ0RnVsbE1pc3Npb24oKSxcbiAgICB9KTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigndGl0bGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpJywgMC42KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMucm92ZXJTdGF0ZSwgU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF0pO1xuICB9XG5cbiAgcHVibGljIGp1bXBUb1N0YWdlKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNUQUdFUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICB0aGlzLmxvYWRTdGFnZShjbGFtcGVkKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMucm92ZXJTdGF0ZSwgU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVHZWFyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnJvdmVyU3RhdGUuZ2VhciA9IHRoaXMucm92ZXJTdGF0ZS5nZWFyID09PSAnaGlnaCcgPyAnbG93JyA6ICdoaWdoJztcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dlYXInLCAwLjU1KTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlSGVhdGVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAodGhpcy5yb3ZlclN0YXRlLnRoZXJtYWxGYXVsdEFjdGl2ZSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd3YXJuJywgMC41KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5yb3ZlclN0YXRlLmhlYXRlck9uID0gIXRoaXMucm92ZXJTdGF0ZS5oZWF0ZXJPbjtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpJywgMC41KTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU2NhbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLnJvdmVyU3RhdGUubmVhclNhbXBsZVJvY2sgJiYgIXRoaXMucm92ZXJTdGF0ZS5vcHRpY3MuYWN0aXZlKSByZXR1cm47XG4gICAgdGhpcy5yb3ZlclN0YXRlLm9wdGljcy5hY3RpdmUgPSAhdGhpcy5yb3ZlclN0YXRlLm9wdGljcy5hY3RpdmU7XG4gICAgaWYgKHRoaXMucm92ZXJTdGF0ZS5vcHRpY3MuYWN0aXZlKSB7XG4gICAgICB0aGlzLnJvdmVyU3RhdGUudnggPSAwO1xuICAgICAgdGhpcy51aS5zeW5jT3B0aWNzU2xpZGVycyh0aGlzLnJvdmVyU3RhdGUub3B0aWNzLm1pcnJvckRlZywgdGhpcy5yb3ZlclN0YXRlLm9wdGljcy5mb2NhbFBjdCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NjYW5fbG9jaycsIDAuNSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndWknLCAwLjQ1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy51aS5zZXRNdXRlZExhYmVsKG0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTZWxlY3RVcGdyYWRlKGlkOiAnY2FwYWNpdG9yJyB8ICdpbnN1bGF0aW9uJyB8ICdnZWFyYm94Jyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1aScsIDAuNTUpO1xuICAgIGlmIChpZCA9PT0gJ2NhcGFjaXRvcicpIHtcbiAgICAgIGNvbnN0IHRhcmdldFRpZXIgPSBNYXRoLm1pbigyLCB0aGlzLnN0YWdlSW5kZXggKyAxKTtcbiAgICAgIHRoaXMudXBncmFkZXMuY2FwYWNpdG9yVGllciA9XG4gICAgICAgIHRoaXMudXBncmFkZXMuY2FwYWNpdG9yVGllciA+PSB0YXJnZXRUaWVyID8gTWF0aC5tYXgoMCwgdGFyZ2V0VGllciAtIDEpIDogdGFyZ2V0VGllcjtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnaW5zdWxhdGlvbicpIHtcbiAgICAgIHRoaXMudXBncmFkZXMudGhlcm1hbEluc3VsYXRpb24gPSAhdGhpcy51cGdyYWRlcy50aGVybWFsSW5zdWxhdGlvbjtcbiAgICB9IGVsc2UgaWYgKGlkID09PSAnZ2VhcmJveCcpIHtcbiAgICAgIHRoaXMudXBncmFkZXMudG9ycXVlR2VhcmJveCA9ICF0aGlzLnVwZ3JhZGVzLnRvcnF1ZUdlYXJib3g7XG4gICAgfVxuICAgIHRoaXMuYmF5VXBncmFkZVBpY2tNYWRlID0gdHJ1ZTtcbiAgICAvLyBQcmV2aWV3IHVwZGF0ZWQgbWFzcy9jYXBhY2l0eSBpbW1lZGlhdGVseSBpbiBiYXkgc3RhdHNcbiAgICB0aGlzLnJvdmVyU3RhdGUubWFzc0tnID0gMTgwICsgdGhpcy51cGdyYWRlcy5jYXBhY2l0b3JUaWVyICogMzU7XG4gICAgdGhpcy5yb3ZlclN0YXRlLm1heEVuZXJneVdoID0gMTIwICsgdGhpcy51cGdyYWRlcy5jYXBhY2l0b3JUaWVyICogNjU7XG4gICAgdGhpcy51aS5zaG93RW5naW5lZXJpbmdCYXkodGhpcy5zdGFnZUluZGV4LCB0aGlzLnNjb3JlLCB0aGlzLnJvdmVyU3RhdGUsIHRoaXMudXBncmFkZXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXBsb3lOZXh0U3RhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2dlYXInLCAwLjYpO1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLnN0YWdlSW5kZXggKyAxO1xuICAgIGlmIChuZXh0SWR4ID49IFNUQUdFUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ3ZpY3RvcnknKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sb2FkU3RhZ2UobmV4dElkeCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLnJvdmVyU3RhdGUsIFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0cnlDdXJyZW50U3RhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpJywgMC41NSk7XG4gICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZUluZGV4KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMucm92ZXJTdGF0ZSwgU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXN0YXJ0RnVsbE1pc3Npb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3VpJywgMC41NSk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy51cGdyYWRlcyA9IHtcbiAgICAgIGNhcGFjaXRvclRpZXI6IDAsXG4gICAgICB0aGVybWFsSW5zdWxhdGlvbjogZmFsc2UsXG4gICAgICB0b3JxdWVHZWFyYm94OiBmYWxzZSxcbiAgICB9O1xuICAgIHRoaXMubG9hZFN0YWdlKDApO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy51aS51cGRhdGVIdWQodGhpcy5yb3ZlclN0YXRlLCBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTdGFnZShzdGFnZUlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gc3RhZ2VJZHg7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbc3RhZ2VJZHhdO1xuICAgIHRoaXMucm92ZXJTdGF0ZSA9IGNyZWF0ZUluaXRpYWxSb3ZlclN0YXRlKHN0YWdlLCB0aGlzLnVwZ3JhZGVzKTtcbiAgICB0aGlzLmZhaWxSZWFzb24gPSAnJztcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmJheVVwZ3JhZGVQaWNrTWFkZSA9IGZhbHNlO1xuXG4gICAgLy8gRGVzdHJveSBvbGQgdGVycmFpbiBjaHVua3MgYW5kIGJvdWxkZXJzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMudGVycmFpbkNodW5rcykgYy5kZXN0cm95KCk7XG4gICAgdGhpcy50ZXJyYWluQ2h1bmtzID0gW107XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm91bGRlclNwcml0ZXMpIGIuZGVzdHJveSgpO1xuICAgIHRoaXMuYm91bGRlclNwcml0ZXMgPSBbXTtcbiAgICBpZiAodGhpcy5zYW1wbGVSb2NrU3ByaXRlKSB0aGlzLnNhbXBsZVJvY2tTcHJpdGUuZGVzdHJveSgpO1xuXG4gICAgdGhpcy5idWlsZFRleHR1cmVkVGVycmFpbihzdGFnZS5pZCwgc3RhZ2UubGVuZ3RoUHgpO1xuXG4gICAgLy8gUGxhY2UgYm91bGRlciBvYnN0YWNsZXMgZ3JvdW5kZWQgb24gdGhlIE1hcnRpYW4gdGVycmFpbiBjdXJ2ZVxuICAgIGZvciAoY29uc3QgYiBvZiBzdGFnZS5ib3VsZGVycykge1xuICAgICAgY29uc3QgYnkgPSBnZXRUZXJyYWluWShzdGFnZS5pZCwgYi54KTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGIueCwgYnkgKyAxMCwgJ2JvdWxkZXJfMScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjkyKVxuICAgICAgICAuc2V0U2NhbGUoYi5zY2FsZSlcbiAgICAgICAgLnNldERlcHRoKDEyKTtcbiAgICAgIHRoaXMuYm91bGRlclNwcml0ZXMucHVzaChzcCk7XG4gICAgfVxuXG4gICAgLy8gUGxhY2UgVGFyZ2V0IFNhbXBsZSBSb2NrIGF0IHRoZSBlbmQgb2YgdGhlIHN0YWdlXG4gICAgY29uc3Qgcm9ja1kgPSBnZXRUZXJyYWluWShzdGFnZS5pZCwgc3RhZ2Uuc2FtcGxlUm9ja1gpO1xuICAgIHRoaXMuc2FtcGxlUm9ja1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3RhZ2Uuc2FtcGxlUm9ja1gsIHJvY2tZICsgOCwgJ3NhbXBsZV9yb2NrJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk0KVxuICAgICAgLnNldFNjYWxlKDAuNDIpXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIC0zMjAsIHN0YWdlLmxlbmd0aFB4ICsgMjQwLCAxMjgwKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5jZW50ZXJPbih0aGlzLnJvdmVyU3RhdGUueCArIDEyMCwgdGhpcy5yb3ZlclN0YXRlLnkgLSA4MCk7XG4gICAgdGhpcy5zeW5jUm92ZXJWaXN1YWxzKCk7XG4gIH1cblxuICAvKipcbiAgICogUmVuZGVycyB0aGUgY29udGludW91cyBwcm9jZWR1cmFsIE1hcnRpYW4gc2xvcGUgdGVycmFpbiBpbnRvIDEwMjR4MTAyNCBwb3dlci1vZi10d29cbiAgICogdGV4dHVyZWQgQ2FudmFzVGV4dHVyZXMgZmlsbGVkIHdpdGggb3VyIHNlYW1sZXNzIG1hcnNfcmVnb2xpdGhfdGlsZSByYXN0ZXIgYXJ0LFxuICAgKiB0b3BwZWQgd2l0aCBhIHdhcm0gc3VubGl0IGNhbnlvbiByaW0gaGlnaGxpZ2h0LlxuICAgKi9cbiAgcHJpdmF0ZSBidWlsZFRleHR1cmVkVGVycmFpbihzdGFnZUlkOiBudW1iZXIsIGxlbmd0aFB4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjaHVua1cgPSAxMDI0O1xuICAgIGNvbnN0IGNodW5rSCA9IDEwMjQ7XG4gICAgY29uc3QgdG9wWSA9IC0xMjA7XG4gICAgY29uc3QgbnVtQ2h1bmtzID0gTWF0aC5jZWlsKChsZW5ndGhQeCArIDQwMCkgLyBjaHVua1cpO1xuXG4gICAgY29uc3QgcmVnb2xpdGhUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnbWFyc19yZWdvbGl0aF90aWxlJyk7XG4gICAgY29uc3QgcmVnb2xpdGhJbWcgPSByZWdvbGl0aFRleC5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbnVtQ2h1bmtzOyBpKyspIHtcbiAgICAgIGNvbnN0IGtleSA9IGB0ZXJyYWluX3N0ZyR7c3RhZ2VJZH1fYyR7aX1gO1xuICAgICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICAgICAgdGhpcy50ZXh0dXJlcy5yZW1vdmUoa2V5KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgY2h1bmtXLCBjaHVua0gpO1xuICAgICAgaWYgKCFjYW52YXNUZXgpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGkgKiBjaHVua1c7XG5cbiAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgY2h1bmtXLCBjaHVua0gpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgY2h1bmtIKTtcbiAgICAgIGZvciAobGV0IGx4ID0gMDsgbHggPD0gY2h1bmtXOyBseCArPSA4KSB7XG4gICAgICAgIGNvbnN0IHd5ID0gZ2V0VGVycmFpblkoc3RhZ2VJZCwgc3RhcnRYICsgbHgpO1xuICAgICAgICBjdHgubGluZVRvKGx4LCB3eSAtIHRvcFkpO1xuICAgICAgfVxuICAgICAgY3R4LmxpbmVUbyhjaHVua1csIGNodW5rSCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAgIC8vIEZpbGwgd2l0aCBzZWFtbGVzcyByZWdvbGl0aCByYXN0ZXIgdGV4dHVyZVxuICAgICAgY29uc3QgcGF0ID0gY3R4LmNyZWF0ZVBhdHRlcm4ocmVnb2xpdGhJbWcsICdyZXBlYXQnKTtcbiAgICAgIGlmIChwYXQpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IHBhdDtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhiM2UyMic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEFkZCBzdWJ0bGUgc3Vic3VyZmFjZSBkZXB0aCBncmFkaWVudCBmb3IgMi41RCBjYW55b24gcmljaG5lc3NcbiAgICAgIGNvbnN0IGRlcHRoR3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCA0MjAsIDAsIGNodW5rSCk7XG4gICAgICBkZXB0aEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIwLCAxMiwgMjQsIDApJyk7XG4gICAgICBkZXB0aEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEwLCA4LCAxOCwgMC43MiknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBkZXB0aEdyYWQ7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcblxuICAgICAgLy8gQ3Jpc3Agc3VubGl0IHRlcnJhY290dGEgcmltIGVkZ2UgYWxvbmcgdGhlIHdhbGthYmxlIE1hcnRpYW4gc3VyZmFjZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgbHggPSAwOyBseCA8PSBjaHVua1c7IGx4ICs9IDgpIHtcbiAgICAgICAgY29uc3Qgd3kgPSBnZXRUZXJyYWluWShzdGFnZUlkLCBzdGFydFggKyBseCkgLSB0b3BZO1xuICAgICAgICBpZiAobHggPT09IDApIGN0eC5tb3ZlVG8obHgsIHd5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKGx4LCB3eSk7XG4gICAgICB9XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTU4ZTU0JztcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDIxNCwgMTY1LCAwLjY1KSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2Uoc3RhcnRYLCB0b3BZLCBrZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgICAgLnNldERlcHRoKDEwKTtcbiAgICAgIHRoaXMudGVycmFpbkNodW5rcy5wdXNoKGltZyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5za3lUaWxlKSByZXR1cm47XG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgem9vbSBzbyB0aGUgcm92ZXIsIHNsb3BlLCBhbmQgc2t5IGZyYW1lIG5pY2VseSBvbiBkZXNrdG9wIGFuZCBsYW5kc2NhcGUgcGhvbmVzXG4gICAgY29uc3Qgem9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA2NjAsIDAuNjIsIDEuMTgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20oem9vbSk7XG5cbiAgICAvLyBBY2NvdW50IGZvciBjYW1lcmEgem9vbSBvbiBzY3JvbGxGYWN0b3IoMCkgbGF5ZXJzIHNvIHNreSAmIGNsaWZmcyBhbHdheXMgZmlsbCAxMDAlIGVkZ2UtdG8tZWRnZVxuICAgIGNvbnN0IHZpZXdXID0gdyAvIHpvb207XG4gICAgY29uc3Qgdmlld0ggPSBoIC8gem9vbTtcbiAgICBjb25zdCBsZWZ0ID0gKHcgLSB2aWV3VykgKiAwLjU7XG4gICAgY29uc3QgdG9wID0gKGggLSB2aWV3SCkgKiAwLjU7XG5cbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHZpZXdIIC8gMTAyNCwgdmlld1cgLyAyMDQ4KTtcbiAgICB0aGlzLnNreVRpbGUuc2V0UG9zaXRpb24obGVmdCwgdG9wKS5zZXRTaXplKHZpZXdXLCB2aWV3SCkuc2V0VGlsZVNjYWxlKHNreVNjYWxlLCBza3lTY2FsZSk7XG5cbiAgICBjb25zdCBjbGlmZlNjYWxlID0gTWF0aC5tYXgodmlld0ggLyAxMDI0LCAwLjQ1KTtcbiAgICB0aGlzLmZhckNsaWZmc1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0LCB0b3AgKyB2aWV3SCAtIDEwMjQgKiBjbGlmZlNjYWxlICogMS4wKVxuICAgICAgLnNldFNpemUodmlld1csIDEwMjQgKiBjbGlmZlNjYWxlKVxuICAgICAgLnNldFRpbGVTY2FsZShjbGlmZlNjYWxlLCBjbGlmZlNjYWxlKTtcblxuICAgIGNvbnN0IG1pZFNjYWxlID0gTWF0aC5tYXgodmlld0ggLyAxMDI0LCAwLjQ4KTtcbiAgICB0aGlzLm1pZENhbnlvblRpbGVcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0LCB0b3AgKyB2aWV3SCAtIDEwMjQgKiBtaWRTY2FsZSAqIDAuOTQpXG4gICAgICAuc2V0U2l6ZSh2aWV3VywgMTAyNCAqIG1pZFNjYWxlKVxuICAgICAgLnNldFRpbGVTY2FsZShtaWRTY2FsZSwgbWlkU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHA7XG4gIH1cblxuICBwcml2YXRlIGdhdGhlcklucHV0KCk6IENvbnRyb2xJbnB1dCB7XG4gICAgbGV0IHRocm90dGxlID0gdGhpcy51aVRocm90dGxlO1xuICAgIGxldCB0aWx0RGlyID0gdGhpcy51aVRpbHQ7XG5cbiAgICBpZiAodGhpcy5rZXlzKSB7XG4gICAgICBpZiAodGhpcy5rZXlzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuZC5pc0Rvd24pIHRocm90dGxlID0gMTtcbiAgICAgIGVsc2UgaWYgKHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd24pIHRocm90dGxlID0gLTE7XG5cbiAgICAgIGlmICh0aGlzLmtleXMuZS5pc0Rvd24pIHRpbHREaXIgPSAxO1xuICAgICAgZWxzZSBpZiAodGhpcy5rZXlzLnEuaXNEb3duKSB0aWx0RGlyID0gLTE7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICAgIGlmIChwYWQpIHtcbiAgICAgICAgY29uc3QgYXgwID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICAgICAgaWYgKE1hdGguYWJzKGF4MCkgPiAwLjI1KSB0aHJvdHRsZSA9IE1hdGguc2lnbihheDApO1xuICAgICAgICBjb25zdCBheDMgPSBwYWQuYXhlc1szXSA/PyAwO1xuICAgICAgICBpZiAoTWF0aC5hYnMoYXgzKSA+IDAuMykgdGlsdERpciA9IC1NYXRoLnNpZ24oYXgzKTtcblxuICAgICAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSkge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE1pc3Npb24oKTtcbiAgICAgICAgICBlbHNlIHRoaXMudG9nZ2xlU2NhbigpO1xuICAgICAgICB9XG4gICAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy50b2dnbGVIZWF0ZXIoKTtcbiAgICAgICAgaWYgKGp1c3RQcmVzc2VkKDIpIHx8IGp1c3RQcmVzc2VkKDQpIHx8IGp1c3RQcmVzc2VkKDUpKSB0aGlzLnRvZ2dsZUdlYXIoKTtcbiAgICAgICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYi5wcmVzc2VkKSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZ2FtZXBhZCBlcnJvcnNcbiAgICB9XG5cbiAgICByZXR1cm4geyB0aHJvdHRsZSwgdGlsdERpciB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBsaXZpbmcgTWFydGlhbiBhdG1vc3BoZXJlIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy5yb3ZlclN0YXRlLnN0YWdlRWxhcHNlZCArPSBkdDtcbiAgICAgIHRoaXMucm92ZXJTdGF0ZS50aW1lT2ZEYXkgPSAodGhpcy5yb3ZlclN0YXRlLnRpbWVPZkRheSArIDAuMDAyICogZHQpICUgMTtcbiAgICAgIHRoaXMudXBkYXRlQXRtb3NwaGVyZUFuZFBhcnRpY2xlcyhkdCwgc3RhZ2UpO1xuICAgICAgdGhpcy5yZW5kZXJMaWdodGluZ0FuZFN1bihzdGFnZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIGNvbnN0IGlucHV0ID0gdGhpcy5nYXRoZXJJbnB1dCgpO1xuICAgIGNvbnN0IGV2ZW50cyA9IHN0ZXBSb3ZlclBoeXNpY3ModGhpcy5yb3ZlclN0YXRlLCBzdGFnZSwgdGhpcy51cGdyYWRlcywgaW5wdXQsIGR0KTtcblxuICAgIGlmIChldmVudHMuYm91bGRlckJ1bXApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnYnVtcCcsIDAuNjUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNik7XG4gICAgfVxuICAgIGlmIChldmVudHMudGhlcm1hbEZhdWx0VHJpZ2dlcmVkKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dhcm4nLCAwLjcpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjYwLCAyNTUsIDgwLCA1MCwgZmFsc2UpO1xuICAgIH1cbiAgICBpZiAoZXZlbnRzLnRoZXJtYWxGYXVsdENsZWFyZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2VzcycsIDAuNjUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uZmxhc2goMjQwLCA4MCwgMjM1LCAyNTUsIGZhbHNlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucm92ZXJTdGF0ZS5jb3JlVGVtcEMgPD0gLTMyIHx8IHRoaXMucm92ZXJTdGF0ZS5lbmVyZ3lXaCAvIHRoaXMucm92ZXJTdGF0ZS5tYXhFbmVyZ3lXaCA8PSAwLjE2KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3dhcm4nLCAwLjQ1KTtcbiAgICB9XG5cbiAgICBpZiAoZXZlbnRzLnNjYW5Db21wbGV0ZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc3VjY2VzcycsIDAuNzUpO1xuICAgICAgY29uc3Qgc3RhZ2VCb251cyA9XG4gICAgICAgIDUwMCArXG4gICAgICAgIE1hdGgucm91bmQoKHRoaXMucm92ZXJTdGF0ZS5lbmVyZ3lXaCAvIHRoaXMucm92ZXJTdGF0ZS5tYXhFbmVyZ3lXaCkgKiAzMDApICtcbiAgICAgICAgTWF0aC5tYXgoMCwgTWF0aC5yb3VuZCgodGhpcy5yb3ZlclN0YXRlLmNvcmVUZW1wQyArIDUwKSAqIDQpKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gc3RhZ2VCb251cztcbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgICBzYXZlUHJvZ3Jlc3MoeyBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLCBoaWdoZXN0U3RhZ2U6IHRoaXMuc3RhZ2VJbmRleCArIDEgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1vdG9yKDAsIGZhbHNlLCBmYWxzZSk7XG5cbiAgICAgIGlmICh0aGlzLnN0YWdlSW5kZXggPCBTVEFHRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdiYXknO1xuICAgICAgICB0aGlzLnVpLnNldFNjcmVlbignYmF5Jyk7XG4gICAgICAgIHRoaXMudWkuc2hvd0VuZ2luZWVyaW5nQmF5KHRoaXMuc3RhZ2VJbmRleCwgdGhpcy5zY29yZSwgdGhpcy5yb3ZlclN0YXRlLCB0aGlzLnVwZ3JhZGVzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgICB0aGlzLnVpLnNldFNjcmVlbigndmljdG9yeScpO1xuICAgICAgICB0aGlzLnVpLnNob3dFbmRTY3JlZW4odHJ1ZSwgdGhpcy5zY29yZSwgdGhpcy5zdGFnZUluZGV4LCAnJywgdGhpcy51cGdyYWRlcyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGV2ZW50cy5mYWlsUmVhc29uKSB7XG4gICAgICB0aGlzLmZhaWxSZWFzb24gPSBldmVudHMuZmFpbFJlYXNvbjtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnd2FybicsIDAuNzUpO1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVNb3RvcigwLCBmYWxzZSwgZmFsc2UpO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy51aS5zZXRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgICB0aGlzLnVpLnNob3dFbmRTY3JlZW4oZmFsc2UsIHRoaXMuc2NvcmUsIHRoaXMuc3RhZ2VJbmRleCwgdGhpcy5mYWlsUmVhc29uLCB0aGlzLnVwZ3JhZGVzKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZU1vdG9yKE1hdGguYWJzKHRoaXMucm92ZXJTdGF0ZS52eCksIHRoaXMucm92ZXJTdGF0ZS5nZWFyID09PSAnbG93JywgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jUm92ZXJWaXN1YWxzKCk7XG4gICAgdGhpcy51cGRhdGVBdG1vc3BoZXJlQW5kUGFydGljbGVzKGR0LCBzdGFnZSk7XG4gICAgdGhpcy5yZW5kZXJMaWdodGluZ0FuZFN1bihzdGFnZSk7XG4gICAgdGhpcy5yZW5kZXJMYXNlckFuZEJlYWNvbihzdGFnZSk7XG5cbiAgICAvLyBTbW9vdGggY2FtZXJhIHRyYWNraW5nIHdpdGggZm9yd2FyZCBsZWFkXG4gICAgY29uc3QgdGFyZ2V0Q2FtWCA9IHRoaXMucm92ZXJTdGF0ZS54ICsgMTE1O1xuICAgIGNvbnN0IHRhcmdldENhbVkgPSB0aGlzLnJvdmVyU3RhdGUueSAtIDc1O1xuICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgIGNhbS5zY3JvbGxYID0gUGhhc2VyLk1hdGguTGluZWFyKGNhbS5zY3JvbGxYLCB0YXJnZXRDYW1YIC0gY2FtLndpZHRoIC8gMiwgTWF0aC5taW4oMSwgZHQgKiA2KSk7XG4gICAgY2FtLnNjcm9sbFkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY2FtLnNjcm9sbFksIHRhcmdldENhbVkgLSBjYW0uaGVpZ2h0IC8gMiwgTWF0aC5taW4oMSwgZHQgKiA1KSk7XG5cbiAgICAvLyBQYXJhbGxheCBzY3JvbGxpbmcgc3luY2hyb25pemVkIHRvIGNhbWVyYVxuICAgIHRoaXMuc2t5VGlsZS50aWxlUG9zaXRpb25YID0gY2FtLnNjcm9sbFggKiAwLjA0O1xuICAgIHRoaXMuZmFyQ2xpZmZzVGlsZS50aWxlUG9zaXRpb25YID0gY2FtLnNjcm9sbFggKiAwLjE2O1xuICAgIHRoaXMubWlkQ2FueW9uVGlsZS50aWxlUG9zaXRpb25YID0gY2FtLnNjcm9sbFggKiAwLjM4O1xuXG4gICAgdGhpcy5odWRUaHJvdHRsZUFjY3VtICs9IGR0O1xuICAgIGlmICh0aGlzLmh1ZFRocm90dGxlQWNjdW0gPj0gMC4wNSkge1xuICAgICAgdGhpcy5odWRUaHJvdHRsZUFjY3VtID0gMDtcbiAgICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMucm92ZXJTdGF0ZSwgc3RhZ2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1JvdmVyVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMucm92ZXJTdGF0ZTtcbiAgICBjb25zdCBzdGFnZUlkID0gdGhpcy5zdGFnZUluZGV4O1xuXG4gICAgLy8gMyBhcnRpY3VsYXRlZCB3aGVlbHMgY29uZm9ybWluZyB0byB0aGUgdGVycmFpbiBoZWlnaHRmaWVsZFxuICAgIGNvbnN0IHdoZWVsT2Zmc2V0cyA9IFstNDIsIDAsIDQyXTtcbiAgICBjb25zdCB3aGVlbFBvc2l0aW9uczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB3eCA9IHN0LnggKyB3aGVlbE9mZnNldHNbaV07XG4gICAgICBjb25zdCB3eSA9IGdldFRlcnJhaW5ZKHN0YWdlSWQsIHd4KSAtIDE2O1xuICAgICAgd2hlZWxQb3NpdGlvbnMucHVzaCh7IHg6IHd4LCB5OiB3eSB9KTtcbiAgICAgIHRoaXMud2hlZWxTcHJpdGVzW2ldLnNldFBvc2l0aW9uKHd4LCB3eSkuc2V0Um90YXRpb24oc3Qud2hlZWxBbmdsZSk7XG4gICAgfVxuXG4gICAgLy8gQ2hhc3NpcyBwaXRjaCA9IHRlcnJhaW4gc2xvcGUgKyBlbWVyZ2VuY3kgY2hhc3NpcyB0aWx0XG4gICAgLy8gSW4gUGhhc2VyLCBwb3NpdGl2ZSByb3RhdGlvbiBpcyBjbG9ja3dpc2UgKG5vc2UgZG93bikuIFVwaGlsbCBzbG9wZVJhZCA+IDAgaXMgbm9zZSB1cCAoLXJvdGF0aW9uKS5cbiAgICBjb25zdCBwaXRjaFJhZCA9IC0oc3Quc2xvcGVSYWQgKyAoc3QudGlsdERlZyAqIE1hdGguUEkpIC8gMTgwKTtcbiAgICBjb25zdCBib2R5WCA9IHN0Lng7XG4gICAgY29uc3QgYm9keVkgPSAod2hlZWxQb3NpdGlvbnNbMF0ueSArIHdoZWVsUG9zaXRpb25zWzJdLnkpICogMC41IC0gMTg7XG4gICAgdGhpcy5jaGFzc2lzU3ByaXRlLnNldFBvc2l0aW9uKGJvZHlYLCBib2R5WSkuc2V0Um90YXRpb24ocGl0Y2hSYWQpO1xuXG4gICAgLy8gRHJhdyB0aXRhbml1bSByb2NrZXItYm9naWUgc3VzcGVuc2lvbiBzdHJ1dHMgKyBzdWJ0bGUgZ3JvdW5kIHNoYWRvdyArIGhlYXRlci9zb2xhciBzdGF0dXMgZ2xvd1xuICAgIGNvbnN0IGcgPSB0aGlzLnN1c3BlbnNpb25HZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU29mdCBncm91bmQgc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgwOTA2MGQsIDAuNDUpO1xuICAgIGcuZmlsbEVsbGlwc2Uoc3QueCwgc3QueSArIDQsIDEyOCwgMTYpO1xuXG4gICAgLy8gUm9ja2VyLWJvZ2llIHN0cnV0cyBjb25uZWN0aW5nIGNoYXNzaXMgaHViIHRvIGVhY2ggd2hlZWxcbiAgICBnLmxpbmVTdHlsZSg0LCAweDdjOGVhMCwgMSk7XG4gICAgY29uc3QgaHViWCA9IGJvZHlYICsgTWF0aC5zaW4ocGl0Y2hSYWQpICogODtcbiAgICBjb25zdCBodWJZID0gYm9keVkgLSBNYXRoLmNvcyhwaXRjaFJhZCkgKiAyO1xuICAgIGZvciAoY29uc3Qgd3Agb2Ygd2hlZWxQb3NpdGlvbnMpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhodWJYLCBodWJZKTtcbiAgICAgIGcubGluZVRvKHdwLngsIHdwLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuICAgIGcubGluZVN0eWxlKDIsIDB4ZDhlOGY1LCAwLjgpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8od2hlZWxQb3NpdGlvbnNbMF0ueCwgd2hlZWxQb3NpdGlvbnNbMF0ueSk7XG4gICAgZy5saW5lVG8oaHViWCwgaHViWSAtIDQpO1xuICAgIGcubGluZVRvKHdoZWVsUG9zaXRpb25zWzJdLngsIHdoZWVsUG9zaXRpb25zWzJdLnkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSGVhdGVyIHRoZXJtYWwgZ2xvdyB1bmRlciBjaGFzc2lzIHdoZW4gT05cbiAgICBpZiAoc3QuaGVhdGVyT24gJiYgIXN0LnRoZXJtYWxGYXVsdEFjdGl2ZSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZjhjMmIsIDAuNDUpO1xuICAgICAgZy5maWxsQ2lyY2xlKGJvZHlYIC0gOCwgYm9keVkgLSA4LCAxOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMaWdodGluZ0FuZFN1bihzdGFnZTogKHR5cGVvZiBTVEFHRVMpW251bWJlcl0pOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMucm92ZXJTdGF0ZTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3Qgem9vbSA9IHRoaXMuY2FtZXJhcy5tYWluLnpvb20gfHwgMTtcbiAgICBjb25zdCB2aWV3VyA9IHcgLyB6b29tO1xuICAgIGNvbnN0IHZpZXdIID0gaCAvIHpvb207XG4gICAgY29uc3QgbGVmdCA9ICh3IC0gdmlld1cpICogMC41O1xuICAgIGNvbnN0IHRvcCA9IChoIC0gdmlld0gpICogMC41O1xuXG4gICAgLy8gVGludCBza3kgJiBwYXJhbGxheCBsYXllcnMgZHluYW1pY2FsbHkgZm9yIGRheSwgZHVzaywgZnJlZXppbmcgaW5kaWdvIG5pZ2h0LCBhbmQgZHVzdCBzdG9ybVxuICAgIGNvbnN0IG5pZ2h0RmFjdG9yID0gMSAtIHN0LnN1bkludGVuc2l0eTtcbiAgICBjb25zdCByID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMjU1LCA4OCwgbmlnaHRGYWN0b3IpKTtcbiAgICBjb25zdCBnID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMjMyIC0gc3QuZHVzdExldmVsICogNDAsIDEwOCwgbmlnaHRGYWN0b3IpKTtcbiAgICBjb25zdCBiID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5MaW5lYXIoMjIwIC0gc3QuZHVzdExldmVsICogNzUsIDE2NSwgbmlnaHRGYWN0b3IpKTtcbiAgICBjb25zdCBza3lUaW50ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuR2V0Q29sb3IociwgZywgYik7XG5cbiAgICB0aGlzLnNreVRpbGUuc2V0VGludChza3lUaW50KTtcbiAgICB0aGlzLmZhckNsaWZmc1RpbGUuc2V0VGludChza3lUaW50KTtcbiAgICB0aGlzLm1pZENhbnlvblRpbGUuc2V0VGludChza3lUaW50KTtcbiAgICBmb3IgKGNvbnN0IGNodW5rIG9mIHRoaXMudGVycmFpbkNodW5rcykgY2h1bmsuc2V0VGludChza3lUaW50KTtcblxuICAgIC8vIERyYXcgU3VuIGRpc2MgKyBkaXJlY3Rpb25hbCBsaWdodCBzaGFmdHMgKGNydWNpYWwgdmlzdWFsIGN1ZSBmb3IgU3RhZ2UgMiBFbWVyZ2VuY3kgQ2hhc3NpcyBUaWx0ISlcbiAgICBjb25zdCBmeCA9IHRoaXMuc2t5RnhHZng7XG4gICAgZnguY2xlYXIoKTtcblxuICAgIGlmIChzdC5zdW5JbnRlbnNpdHkgPiAwLjA1KSB7XG4gICAgICBjb25zdCBzdW5Ob3JtRWxldiA9IFBoYXNlci5NYXRoLkNsYW1wKHN0LnN1bkVsZXZEZWcgLyA5MCwgMC4wNSwgMSk7XG4gICAgICBjb25zdCBzdW5YID0gbGVmdCArIChzdC50aGVybWFsRmF1bHRBY3RpdmUgPyB2aWV3VyAqIDAuODYgOiB2aWV3VyAqICgwLjg1IC0gc3QudGltZU9mRGF5ICogMC43KSk7XG4gICAgICBjb25zdCBzdW5ZID0gdG9wICsgdmlld0ggKiAoMC41OCAtIHN1bk5vcm1FbGV2ICogMC40Nik7XG5cbiAgICAgIHRoaXMuc3VuR2xvd1Nwcml0ZVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0UG9zaXRpb24oc3VuWCwgc3VuWSlcbiAgICAgICAgLnNldFNjYWxlKDAuOTUgKyBzdC5zdW5JbnRlbnNpdHkgKiAwLjQ1KVxuICAgICAgICAuc2V0QWxwaGEoMC44NSAqIHN0LnN1bkludGVuc2l0eSk7XG5cbiAgICAgIC8vIFZpc2libGUgYW5nbGVkIG1vcm5pbmcgc3VubGlnaHQgcmF5cyBkdXJpbmcgU3RhZ2UgMiB0aGVybWFsIGZhdWx0XG4gICAgICBpZiAoc3QudGhlcm1hbEZhdWx0QWN0aXZlKSB7XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweGZmZDY3YSwgMC4xNCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gaSAqIDc1O1xuICAgICAgICAgIGZ4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGZ4Lm1vdmVUbyhzdW5YLCBzdW5ZKTtcbiAgICAgICAgICBmeC5saW5lVG8obGVmdCArIHZpZXdXICogMC4xNiArIG9mZnNldCwgdG9wICsgdmlld0gpO1xuICAgICAgICAgIGZ4LmxpbmVUbyhsZWZ0ICsgdmlld1cgKiAwLjMyICsgb2Zmc2V0LCB0b3AgKyB2aWV3SCk7XG4gICAgICAgICAgZnguY2xvc2VQYXRoKCk7XG4gICAgICAgICAgZnguZmlsbFBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bkdsb3dTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gQXRtb3NwaGVyaWMgZHVzdCBoYXplIG92ZXJsYXlcbiAgICBpZiAoc3QuZHVzdExldmVsID4gMC4yKSB7XG4gICAgICBmeC5maWxsU3R5bGUoMHhkOTczMzYsIChzdC5kdXN0TGV2ZWwgLSAwLjE1KSAqIDAuMjQpO1xuICAgICAgZnguZmlsbFJlY3QobGVmdCwgdG9wLCB2aWV3Vywgdmlld0gpO1xuICAgIH1cblxuICAgIC8vIEZyZWV6aW5nIG5pZ2h0IHZpZ25ldHRlXG4gICAgaWYgKHN0LmNvcmVUZW1wQyA8IC0xOCkge1xuICAgICAgY29uc3QgZnJvc3RBbHBoYSA9IFBoYXNlci5NYXRoLkNsYW1wKCgtc3QuY29yZVRlbXBDIC0gMTgpIC8gNDAsIDAsIDAuMzUpO1xuICAgICAgZngubGluZVN0eWxlKDE4IC8gem9vbSwgMHg1NmQ4ZmYsIGZyb3N0QWxwaGEpO1xuICAgICAgZnguc3Ryb2tlUmVjdChsZWZ0LCB0b3AsIHZpZXdXLCB2aWV3SCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMYXNlckFuZEJlYWNvbihzdGFnZTogKHR5cGVvZiBTVEFHRVMpW251bWJlcl0pOiB2b2lkIHtcbiAgICBjb25zdCBzdCA9IHRoaXMucm92ZXJTdGF0ZTtcbiAgICBjb25zdCBiZyA9IHRoaXMuc2FtcGxlQmVhY29uR2Z4O1xuICAgIGJnLmNsZWFyKCk7XG5cbiAgICAvLyBQdWxzaW5nIGhvbG9ncmFwaGljIHRhcmdldCByaW5nIG92ZXIgdGhlIFNhbXBsZSBSb2NrXG4gICAgY29uc3Qgcm9ja1kgPSBnZXRUZXJyYWluWShzdGFnZS5pZCwgc3RhZ2Uuc2FtcGxlUm9ja1gpIC0gMzQ7XG4gICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHN0LnN0YWdlRWxhcHNlZCAqIDQuNSk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjU1ICogcHVsc2UpO1xuICAgIGJnLnN0cm9rZUNpcmNsZShzdGFnZS5zYW1wbGVSb2NrWCwgcm9ja1ksIDI2ICsgcHVsc2UgKiAxMCk7XG4gICAgYmcubGluZVN0eWxlKDEuNSwgMHgzOGU4ZmYsIDAuMzUpO1xuICAgIGJnLmJlZ2luUGF0aCgpO1xuICAgIGJnLm1vdmVUbyhzdGFnZS5zYW1wbGVSb2NrWCwgcm9ja1kgLSA0MCk7XG4gICAgYmcubGluZVRvKHN0YWdlLnNhbXBsZVJvY2tYLCByb2NrWSAtIDEyMCk7XG4gICAgYmcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTGl2ZSBMYXNlciBTcGVjdHJvbWV0ZXIgT3B0aWNhbCBCZWFtXG4gICAgY29uc3QgbGcgPSB0aGlzLmxhc2VyR2Z4O1xuICAgIGxnLmNsZWFyKCk7XG4gICAgaWYgKCFzdC5vcHRpY3MuYWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCBwaXRjaFJhZCA9IC0oc3Quc2xvcGVSYWQgKyAoc3QudGlsdERlZyAqIE1hdGguUEkpIC8gMTgwKTtcbiAgICBjb25zdCBtYXN0WCA9IHRoaXMuY2hhc3Npc1Nwcml0ZS54ICsgTWF0aC5jb3MocGl0Y2hSYWQpICogMzQgKyBNYXRoLnNpbihwaXRjaFJhZCkgKiAzNjtcbiAgICBjb25zdCBtYXN0WSA9IHRoaXMuY2hhc3Npc1Nwcml0ZS55ICsgTWF0aC5zaW4ocGl0Y2hSYWQpICogMzQgLSBNYXRoLmNvcyhwaXRjaFJhZCkgKiAzNjtcblxuICAgIC8vIE1pcnJvciBvZmZzZXQgJiB0YXJnZXQgY3J5c3RhbCBwb2ludFxuICAgIGNvbnN0IHRhcmdldFggPSBzdGFnZS5zYW1wbGVSb2NrWCAtIDY7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHJvY2tZIC0gNDtcbiAgICBjb25zdCBhbmdsZUVyclJhZCA9ICgoc3Qub3B0aWNzLm1pcnJvckRlZyAtIHN0YWdlLnRhcmdldE1pcnJvckRlZykgKiBNYXRoLlBJKSAvIDE4MDtcbiAgICBjb25zdCBoaXRZID0gdGFyZ2V0WSArIE1hdGgudGFuKGFuZ2xlRXJyUmFkKSAqICh0YXJnZXRYIC0gbWFzdFgpICogMC41NTtcblxuICAgIGNvbnN0IGZvY3VzTm9ybSA9IHN0Lm9wdGljcy5jb252ZXJnZW5jZVBjdCAvIDEwMDtcbiAgICBjb25zdCBiZWFtQ29sb3IgPSBzdC5vcHRpY3MuY29udmVyZ2VuY2VQY3QgPj0gODggPyAweDNhZTM3NCA6IDB4MzhlOGZmO1xuICAgIGNvbnN0IHNwcmVhZFB4ID0gTWF0aC5tYXgoMiwgKDEgLSBmb2N1c05vcm0pICogMjgpO1xuXG4gICAgLy8gT3V0ZXIgb3B0aWNhbCBjb25lXG4gICAgbGcuZmlsbFN0eWxlKGJlYW1Db2xvciwgMC4yMik7XG4gICAgbGcuYmVnaW5QYXRoKCk7XG4gICAgbGcubW92ZVRvKG1hc3RYLCBtYXN0WSk7XG4gICAgbGcubGluZVRvKHRhcmdldFgsIGhpdFkgLSBzcHJlYWRQeCk7XG4gICAgbGcubGluZVRvKHRhcmdldFgsIGhpdFkgKyBzcHJlYWRQeCk7XG4gICAgbGcuY2xvc2VQYXRoKCk7XG4gICAgbGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIENvcmUgY29oZXJlbnQgbGFzZXIgYmVhbVxuICAgIGxnLmxpbmVTdHlsZShNYXRoLm1heCgxLjUsIDQgLSBzcHJlYWRQeCAqIDAuMDgpLCBiZWFtQ29sb3IsIDAuOTIpO1xuICAgIGxnLmJlZ2luUGF0aCgpO1xuICAgIGxnLm1vdmVUbyhtYXN0WCwgbWFzdFkpO1xuICAgIGxnLmxpbmVUbyh0YXJnZXRYLCBoaXRZKTtcbiAgICBsZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBGb2NhbCBzcG90IGdsb3cgb24gc2FtcGxlIHJvY2tcbiAgICBsZy5maWxsU3R5bGUoYmVhbUNvbG9yLCAwLjUgKyBmb2N1c05vcm0gKiAwLjQ1KTtcbiAgICBsZy5maWxsQ2lyY2xlKHRhcmdldFgsIGhpdFksIDQgKyBzcHJlYWRQeCAqIDAuNDUpO1xuICAgIGxnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICBsZy5maWxsQ2lyY2xlKHRhcmdldFgsIGhpdFksIDMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBdG1vc3BoZXJlQW5kUGFydGljbGVzKGR0OiBudW1iZXIsIHN0YWdlOiAodHlwZW9mIFNUQUdFUylbbnVtYmVyXSk6IHZvaWQge1xuICAgIGNvbnN0IHN0ID0gdGhpcy5yb3ZlclN0YXRlO1xuXG4gICAgLy8gV2hlZWwgcmVnb2xpdGggZHVzdCBwbHVtZXNcbiAgICBpZiAoTWF0aC5hYnMoc3QudngpID4gMjIgJiYgTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgIHRoaXMuZHVzdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogc3QueCAtIE1hdGguc2lnbihzdC52eCkgKiAzOCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE2LFxuICAgICAgICB5OiBzdC55IC0gNCxcbiAgICAgICAgdng6IC1zdC52eCAqIDAuMzUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgdnk6IC0xNCAtIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICBhbHBoYTogMC42NSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC42NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBjb2xvcjogMHhjOTZiM2IsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBXaW5kIHNoZWFyIHN0cmVha3MgaW4gU3RhZ2UgMyAob3IgYW1iaWVudCBNYXJ0aWFuIGR1c3QgbW90ZXMpXG4gICAgY29uc3Qgd2luZFNwYXduQ2hhbmNlID0gc3RhZ2Uud2luZFNoZWFyTWF4ID4gMCA/IDAuNjUgOiAwLjE2O1xuICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgd2luZFNwYXduQ2hhbmNlKSB7XG4gICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgIGNvbnN0IHN4ID0gY2FtLnNjcm9sbFggKyBjYW0ud2lkdGggKyA0MDtcbiAgICAgIGNvbnN0IHN5ID0gY2FtLnNjcm9sbFkgKyBNYXRoLnJhbmRvbSgpICogY2FtLmhlaWdodDtcbiAgICAgIGNvbnN0IHNwZWVkID0gc3RhZ2Uud2luZFNoZWFyTWF4ID4gMCA/IC0oMjgwICsgc3Qud2luZEZvcmNlTiAqIDEuNCkgOiAtNzA7XG4gICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IHN4LFxuICAgICAgICB5OiBzeSxcbiAgICAgICAgdng6IHNwZWVkLFxuICAgICAgICB2eTogMTQgKyBNYXRoLnJhbmRvbSgpICogMjQsXG4gICAgICAgIHNpemU6IHN0YWdlLndpbmRTaGVhck1heCA+IDAgPyAyLjUgOiAyLFxuICAgICAgICBhbHBoYTogc3RhZ2Uud2luZFNoZWFyTWF4ID4gMCA/IDAuNTUgOiAwLjMyLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjgsXG4gICAgICAgIGNvbG9yOiBzdC5zdW5JbnRlbnNpdHkgPCAwLjMgPyAweDhjZDhmZiA6IDB4ZjJhNjZkLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgcGcgPSB0aGlzLnBhcnRpY2xlR2Z4O1xuICAgIHBnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5kdXN0UGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5kdXN0UGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIGNvbnN0IGEgPSBwLmFscGhhICogKDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgcGcuZmlsbFN0eWxlKHAuY29sb3IsIGEpO1xuICAgICAgaWYgKE1hdGguYWJzKHAudngpID4gMTUwKSB7XG4gICAgICAgIHBnLmZpbGxSZWN0KHAueCwgcC55LCAyNiwgcC5zaXplKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IE1pc3Npb25TbmFwc2hvdCB7XG4gICAgY29uc3Qgc3QgPSB0aGlzLnJvdmVyU3RhdGU7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyA/IDAgOiAxLFxuICAgICAgZmFpbFJlYXNvbjogdGhpcy5mYWlsUmVhc29uLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoc3Q/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQoc3Q/LnkgPz8gMCksXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHN0Py52eCA/PyAwKSxcbiAgICAgICAgYmF0dGVyeVBjdDogc3QgPyBNYXRoLnJvdW5kKChzdC5lbmVyZ3lXaCAvIHN0Lm1heEVuZXJneVdoKSAqIDEwMCkgOiAxMDAsXG4gICAgICAgIGNvcmVUZW1wQzogc3QgPyBNYXRoLnJvdW5kKHN0LmNvcmVUZW1wQykgOiAxOCxcbiAgICAgICAgZ2Vhcjogc3Q/LmdlYXIgPz8gJ2hpZ2gnLFxuICAgICAgICBoZWF0ZXJPbjogc3Q/LmhlYXRlck9uID8/IGZhbHNlLFxuICAgICAgICB0aWx0RGVnOiBzdCA/IE1hdGgucm91bmQoc3QudGlsdERlZykgOiAwLFxuICAgICAgICBzY2FuUGN0OiBzdCA/IE1hdGgucm91bmQoc3Qub3B0aWNzLnNjYW5Qcm9ncmVzc1BjdCkgOiAwLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9ICd1aScgfCAnZ2VhcicgfCAnd2FybicgfCAnc2Nhbl9sb2NrJyB8ICdzdWNjZXNzJyB8ICdidW1wJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhOYW1lLCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBtb3Rvck9zYzogT3NjaWxsYXRvck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtb3RvckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbW90b3JGaWx0ZXI6IEJpcXVhZEZpbHRlck5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1N0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0V2FyblRpbWUgPSAwO1xuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zZXR1cE1vdG9ySHVtKCk7XG4gICAgICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMubG9hZGluZ1N0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMubG9hZFNmeEJ1ZmZlcnMoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYmdtID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vbWFyc19iZ20ubXAzJyk7XG4gICAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4zNDtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cE1vdG9ySHVtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZmlsdGVyID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuXG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnZhbHVlID0gNjU7XG5cbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS52YWx1ZSA9IDE4MDtcbiAgICAgIGZpbHRlci5RLnZhbHVlID0gMi41O1xuXG4gICAgICBnYWluLmdhaW4udmFsdWUgPSAwO1xuXG4gICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgb3NjLnN0YXJ0KCk7XG5cbiAgICAgIHRoaXMubW90b3JPc2MgPSBvc2M7XG4gICAgICB0aGlzLm1vdG9yRmlsdGVyID0gZmlsdGVyO1xuICAgICAgdGhpcy5tb3RvckdhaW4gPSBnYWluO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBsb2FkU2Z4QnVmZmVycygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZmlsZXM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICAgICAgdWk6ICdhc3NldHMvYXVkaW8vc2Z4X3VpLndhdicsXG4gICAgICBnZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nZWFyLndhdicsXG4gICAgICB3YXJuOiAnYXNzZXRzL2F1ZGlvL3NmeF93YXJuLndhdicsXG4gICAgICBzY2FuX2xvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3NjYW5fbG9jay53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgYnVtcDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVtcC53YXYnLFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IFtuYW1lLCB1cmxdIG9mIE9iamVjdC5lbnRyaWVzKGZpbGVzKSBhcyBbU2Z4TmFtZSwgc3RyaW5nXVtdKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaCh1cmwpO1xuICAgICAgICBpZiAoIXJlcy5vaykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICBjb25zdCBkZWNvZGVkID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgZGVjb2RlZCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gRmFsbGJhY2sgc2lsZW50bHkgaWYgb2ZmbGluZS9kZWNvZGVkIGZhaWxzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IHRoaXMubXV0ZWQgPyAwIDogMC4zNDtcbiAgICB9XG4gICAgaWYgKHRoaXMubW90b3JHYWluICYmIHRoaXMuY3R4KSB7XG4gICAgICB0aGlzLm1vdG9yR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSgwLCB0aGlzLmN0eC5jdXJyZW50VGltZSwgMC4wNSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjU1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKG5hbWUgPT09ICd3YXJuJykge1xuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0V2FyblRpbWUgPCAyMjAwKSByZXR1cm47XG4gICAgICB0aGlzLmxhc3RXYXJuVGltZSA9IG5vdztcbiAgICB9XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChuYW1lKTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVNb3RvcihzcGVlZEFiczogbnVtYmVyLCBpc0xvd0dlYXI6IGJvb2xlYW4sIGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubW90b3JPc2MgfHwgIXRoaXMubW90b3JHYWluIHx8ICF0aGlzLm1vdG9yRmlsdGVyKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIWFjdGl2ZSB8fCBzcGVlZEFicyA8IDMpIHtcbiAgICAgIHRoaXMubW90b3JHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wOCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IG5vcm0gPSBNYXRoLm1pbigxLCBzcGVlZEFicyAvIDE0MCk7XG4gICAgY29uc3QgdGFyZ2V0RnJlcSA9IGlzTG93R2VhciA/IDUyICsgbm9ybSAqIDY1IDogNzQgKyBub3JtICogOTU7XG4gICAgY29uc3QgdGFyZ2V0RmlsdGVyID0gaXNMb3dHZWFyID8gMTYwICsgbm9ybSAqIDI0MCA6IDIxMCArIG5vcm0gKiAzMjA7XG4gICAgY29uc3QgdGFyZ2V0R2FpbiA9IDAuMDI1ICsgbm9ybSAqIDAuMDQ1O1xuICAgIHRoaXMubW90b3JPc2MuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGcmVxLCBub3csIDAuMDgpO1xuICAgIHRoaXMubW90b3JGaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGaWx0ZXIsIG5vdywgMC4wOCk7XG4gICAgdGhpcy5tb3RvckdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUodGFyZ2V0R2Fpbiwgbm93LCAwLjA4KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFN0YWdlQ29uZmlnIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMCxcbiAgICBuYW1lOiAnU3RhZ2UgMTogQ2FueW9uIEFwcHJvYWNoJyxcbiAgICBzaG9ydE5hbWU6ICdTVEcgMTogQ0FOWU9OIEFQUFJPQUNIJyxcbiAgICBsZW5ndGhQeDogMzAwMCxcbiAgICBzdGFydFg6IDE4MCxcbiAgICBzYW1wbGVSb2NrWDogMjc0MCxcbiAgICBib3VsZGVyczogW1xuICAgICAgeyB4OiAxMTIwLCByYWRpdXM6IDIyLCBzY2FsZTogMC4yNCB9LFxuICAgICAgeyB4OiAxOTYwLCByYWRpdXM6IDI2LCBzY2FsZTogMC4yOCB9LFxuICAgIF0sXG4gICAgYmFzZUR1c3Q6IDAuMTQsXG4gICAgd2luZFNoZWFyTWF4OiAwLFxuICAgIGRheVRlbXBDOiAxMixcbiAgICBuaWdodFRlbXBDOiAtNDIsXG4gICAgZGF5Q3ljbGVSYXRlOiAwLjAwNDUsXG4gICAgc3RhcnRUaW1lT2ZEYXk6IDAuMjIsXG4gICAgdGFyZ2V0TWlycm9yRGVnOiAxNCxcbiAgICB0YXJnZXRGb2NhbFBjdDogNjgsXG4gICAgaGFzVGhlcm1hbEZhdWx0RXZlbnQ6IGZhbHNlLFxuICAgIGJyaWVmaW5nOiAnVGVzdCB3aGVlbCB0b3JxdWUgb24gY2FueW9uIHNsb3BlcywgbW9uaXRvciBzb2xhciBwb3dlciwgYW5kIGZvY3VzIHRoZSBsYXNlciBzcGVjdHJvbWV0ZXIgb24gVGFyZ2V0IFJvY2sgIzEuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdTdGFnZSAyOiBGcmVlemluZyBOaWdodCBCYXNpbicsXG4gICAgc2hvcnROYW1lOiAnU1RHIDI6IEZSRUVaSU5HIE5JR0hUIEJBU0lOJyxcbiAgICBsZW5ndGhQeDogMzQwMCxcbiAgICBzdGFydFg6IDE4MCxcbiAgICBzYW1wbGVSb2NrWDogMzEyMCxcbiAgICBib3VsZGVyczogW1xuICAgICAgeyB4OiA5NjAsIHJhZGl1czogMjQsIHNjYWxlOiAwLjI2IH0sXG4gICAgICB7IHg6IDIyODAsIHJhZGl1czogMjgsIHNjYWxlOiAwLjMwIH0sXG4gICAgXSxcbiAgICBiYXNlRHVzdDogMC4yNCxcbiAgICB3aW5kU2hlYXJNYXg6IDQ1LFxuICAgIGRheVRlbXBDOiAtOCxcbiAgICBuaWdodFRlbXBDOiAtODgsXG4gICAgZGF5Q3ljbGVSYXRlOiAwLjAwODUsXG4gICAgc3RhcnRUaW1lT2ZEYXk6IDAuNTYsIC8vIER1c2sgZGVzY2VuZGluZyBpbnRvIGZyZWV6aW5nIE1hcnRpYW4gbmlnaHRcbiAgICB0YXJnZXRNaXJyb3JEZWc6IC0xOCxcbiAgICB0YXJnZXRGb2NhbFBjdDogNzYsXG4gICAgaGFzVGhlcm1hbEZhdWx0RXZlbnQ6IHRydWUsXG4gICAgYnJpZWZpbmc6ICdTdXJ2aXZlIFx1MjIxMjg4XHUwMEIwQyBuaWdodCB0ZW1wZXJhdHVyZXMgdXNpbmcgdGhlcm1hbCBoZWF0ZXJzLiBQcmVwYXJlIGZvciBlbWVyZ2VuY3kgY2hhc3NpcyB0aWx0IGlmIGhlYXRlciBidXMgZmF1bHRzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnU3RhZ2UgMzogQ3JhdGVyIFJpZGdlICYgQm91bGRlciBGaWVsZCcsXG4gICAgc2hvcnROYW1lOiAnU1RHIDM6IENSQVRFUiBSSURHRScsXG4gICAgbGVuZ3RoUHg6IDM4MDAsXG4gICAgc3RhcnRYOiAxODAsXG4gICAgc2FtcGxlUm9ja1g6IDM1MDAsXG4gICAgYm91bGRlcnM6IFtcbiAgICAgIHsgeDogODIwLCByYWRpdXM6IDI4LCBzY2FsZTogMC4zMCB9LFxuICAgICAgeyB4OiAxMzEwLCByYWRpdXM6IDM0LCBzY2FsZTogMC4zNiB9LFxuICAgICAgeyB4OiAxNzkwLCByYWRpdXM6IDMyLCBzY2FsZTogMC4zNCB9LFxuICAgICAgeyB4OiAyMjQwLCByYWRpdXM6IDM2LCBzY2FsZTogMC4zOCB9LFxuICAgICAgeyB4OiAyNzQwLCByYWRpdXM6IDMzLCBzY2FsZTogMC4zNSB9LFxuICAgICAgeyB4OiAzMTAwLCByYWRpdXM6IDMwLCBzY2FsZTogMC4zMiB9LFxuICAgIF0sXG4gICAgYmFzZUR1c3Q6IDAuNDIsXG4gICAgd2luZFNoZWFyTWF4OiAyMTAsXG4gICAgZGF5VGVtcEM6IC0xOCxcbiAgICBuaWdodFRlbXBDOiAtNzIsXG4gICAgZGF5Q3ljbGVSYXRlOiAwLjAwNTUsXG4gICAgc3RhcnRUaW1lT2ZEYXk6IDAuMzAsXG4gICAgdGFyZ2V0TWlycm9yRGVnOiAyMixcbiAgICB0YXJnZXRGb2NhbFBjdDogODQsXG4gICAgaGFzVGhlcm1hbEZhdWx0RXZlbnQ6IGZhbHNlLFxuICAgIGJyaWVmaW5nOiAnRW5nYWdlIExPVyBHRUFSIHRvIGNyYXdsIHN0ZWVwIGNyYXRlciByYW1wcywgY2xlYXIgdGhlIGJvdWxkZXIgZmllbGQsIGFuZCBvdmVyY29tZSBoaWdoLWFsdGl0dWRlIHdpbmQgc2hlYXIuJyxcbiAgfSxcbl07XG5cbi8qKlxuICogRGV0ZXJtaW5pc3RpYyBjb250aW51b3VzIE1hcnRpYW4gdGVycmFpbiBoZWlnaHRmaWVsZCB5KHgpIGluIHdvcmxkIHBpeGVscy5cbiAqIExhcmdlciB5IGlzIGxvd2VyIG9uIHNjcmVlbiAoUGhhc2VyIHNjcmVlbiBjb29yZHMsIGJhc2VsaW5lIGFyb3VuZCA1MjApLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0VGVycmFpblkoc3RhZ2VJZDogbnVtYmVyLCB4OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBiYXNlID0gNTIwO1xuICAvLyBGbGF0IGxhdW5jaHBhZCBuZWFyIHN0YXJ0IGFuZCBmbGF0IHNjYW4gcGFkIG5lYXIgc2FtcGxlIHJvY2tcbiAgY29uc3Qgc3RnID0gU1RBR0VTW3N0YWdlSWRdID8/IFNUQUdFU1swXTtcbiAgY29uc3Qgc2FtcGxlRGlzdCA9IE1hdGguYWJzKHggLSBzdGcuc2FtcGxlUm9ja1gpO1xuICBjb25zdCBzYW1wbGVGbGF0ID0gc2FtcGxlRGlzdCA8IDE4MCA/IE1hdGgubWF4KDAsIDEgLSBzYW1wbGVEaXN0IC8gMTgwKSA6IDA7XG4gIGNvbnN0IHN0YXJ0RmxhdCA9IHggPCAyODAgPyBNYXRoLm1heCgwLCAxIC0gTWF0aC5tYXgoMCwgeCAtIDEyMCkgLyAxNjApIDogMDtcblxuICBsZXQgcmF3WSA9IGJhc2U7XG5cbiAgaWYgKHN0YWdlSWQgPT09IDApIHtcbiAgICAvLyBTdGFnZSAxOiBDYW55b24gQXBwcm9hY2ggXHUyMDE0IGdlbnRsZSByb2xsaW5nIGNhbnlvbiBzbG9wZXMgKHVwIHRvIH4xNiBkZWcpXG4gICAgcmF3WSA9XG4gICAgICBiYXNlIC1cbiAgICAgIHggKiAwLjA1NSArXG4gICAgICBNYXRoLnNpbih4ICogMC4wMDQyKSAqIDM4ICtcbiAgICAgIE1hdGguc2luKHggKiAwLjAwOTUgKyAxLjEpICogMTggK1xuICAgICAgTWF0aC5jb3MoeCAqIDAuMDAyMSkgKiAyNDtcbiAgfSBlbHNlIGlmIChzdGFnZUlkID09PSAxKSB7XG4gICAgLy8gU3RhZ2UgMjogRnJlZXppbmcgTmlnaHQgQmFzaW4gXHUyMDE0IGRlc2NlbmRzIGludG8gYSBkZWVwIGNyYXRlciBiYXNpbiB0aGVuIGNsaW1icyBvdXRcbiAgICBjb25zdCBiYXNpbiA9IE1hdGguZXhwKC1NYXRoLnBvdygoeCAtIDE2NTApIC8gNjgwLCAyKSkgKiAxNzU7XG4gICAgcmF3WSA9XG4gICAgICBiYXNlIC1cbiAgICAgIDQwICtcbiAgICAgIGJhc2luICtcbiAgICAgIE1hdGguc2luKHggKiAwLjAwNTUpICogMzIgK1xuICAgICAgTWF0aC5zaW4oeCAqIDAuMDEyICsgMC41KSAqIDE0O1xuICB9IGVsc2Uge1xuICAgIC8vIFN0YWdlIDM6IENyYXRlciBSaWRnZSAmIEJvdWxkZXIgRmllbGQgXHUyMDE0IHN0ZWVwIGFzY2VudHMgdXAgdG8gfjI2IGRlZ1xuICAgIGNvbnN0IHJpZGdlQ2xpbWIgPSAtTWF0aC5tYXgoMCwgeCAtIDM1MCkgKiAwLjE0NTtcbiAgICBjb25zdCBzdGVwcyA9XG4gICAgICBNYXRoLnNpbih4ICogMC4wMDY4KSAqIDUyICtcbiAgICAgIE1hdGguc2luKHggKiAwLjAxNTUgKyAwLjcpICogMjIgK1xuICAgICAgTWF0aC5jb3MoeCAqIDAuMDAzNCkgKiAzNDtcbiAgICByYXdZID0gYmFzZSArIDkwICsgcmlkZ2VDbGltYiArIHN0ZXBzO1xuICB9XG5cbiAgLy8gU21vb3RobHkgZmxhdHRlbiBsYXVuY2ggYXJlYSBhbmQgdGFyZ2V0IHJvY2sgcGFkXG4gIGlmIChzdGFydEZsYXQgPiAwKSB7XG4gICAgY29uc3Qgc3RhcnRUYXJnZXQgPSBiYXNlO1xuICAgIHJhd1kgPSByYXdZICogKDEgLSBzdGFydEZsYXQpICsgc3RhcnRUYXJnZXQgKiBzdGFydEZsYXQ7XG4gIH1cbiAgaWYgKHNhbXBsZUZsYXQgPiAwKSB7XG4gICAgY29uc3Qgcm9ja0FuY2hvciA9IGdldFJhd0FuY2hvclkoc3RhZ2VJZCwgc3RnLnNhbXBsZVJvY2tYKTtcbiAgICByYXdZID0gcmF3WSAqICgxIC0gc2FtcGxlRmxhdCAqIDAuODUpICsgcm9ja0FuY2hvciAqIChzYW1wbGVGbGF0ICogMC44NSk7XG4gIH1cblxuICByZXR1cm4gcmF3WTtcbn1cblxuZnVuY3Rpb24gZ2V0UmF3QW5jaG9yWShzdGFnZUlkOiBudW1iZXIsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGJhc2UgPSA1MjA7XG4gIGlmIChzdGFnZUlkID09PSAwKSByZXR1cm4gYmFzZSAtIHggKiAwLjA1NTtcbiAgaWYgKHN0YWdlSWQgPT09IDEpIHJldHVybiBiYXNlIC0gNDA7XG4gIHJldHVybiBiYXNlICsgOTAgLSBNYXRoLm1heCgwLCB4IC0gMzUwKSAqIDAuMTQ1O1xufVxuXG4vKipcbiAqIEFuYWx5dGljYWwgdGVycmFpbiBzbG9wZSBhbmdsZSB0aGV0YSBpbiByYWRpYW5zLlxuICogUG9zaXRpdmUgdGhldGEgbWVhbnMgVVBISUxMIHdoZW4gZHJpdmluZyByaWdodCAoZHkvZHggPCAwIGluIHNjcmVlbiBZKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFRlcnJhaW5TbG9wZVJhZChzdGFnZUlkOiBudW1iZXIsIHg6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGR4ID0gNDtcbiAgY29uc3QgeTEgPSBnZXRUZXJyYWluWShzdGFnZUlkLCB4IC0gZHgpO1xuICBjb25zdCB5MiA9IGdldFRlcnJhaW5ZKHN0YWdlSWQsIHggKyBkeCk7XG4gIC8vIFVwaGlsbCB0byB0aGUgcmlnaHQgbWVhbnMgeTIgPCB5MSA9PiAtKHkyIC0geTEpIC8gKDIqZHgpID4gMFxuICByZXR1cm4gTWF0aC5hdGFuMigtKHkyIC0geTEpLCAyICogZHgpO1xufVxuIiwgImltcG9ydCB7IGdldFRlcnJhaW5TbG9wZVJhZCwgZ2V0VGVycmFpblkgfSBmcm9tICcuL3N0YWdlcyc7XG5pbXBvcnQgeyBDb250cm9sSW5wdXQsIFJvdmVyUGh5c2ljc1N0YXRlLCBSb3ZlclVwZ3JhZGVzLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR19NQVJTID0gMy43MjsgLy8gbS9zXjJcbmV4cG9ydCBjb25zdCBCQVNFX01BU1NfS0cgPSAxODA7XG5leHBvcnQgY29uc3QgQ0FQX01BU1NfS0cgPSAzNTtcbmV4cG9ydCBjb25zdCBCQVNFX0VORVJHWV9XSCA9IDEyMDtcbmV4cG9ydCBjb25zdCBDQVBfRU5FUkdZX1dIID0gNjU7XG5leHBvcnQgY29uc3QgUFhfUEVSX01FVEVSID0gMTA7XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVJbml0aWFsUm92ZXJTdGF0ZShcbiAgc3RhZ2U6IFN0YWdlQ29uZmlnLFxuICB1cGdyYWRlczogUm92ZXJVcGdyYWRlc1xuKTogUm92ZXJQaHlzaWNzU3RhdGUge1xuICBjb25zdCBtYXNzS2cgPSBCQVNFX01BU1NfS0cgKyB1cGdyYWRlcy5jYXBhY2l0b3JUaWVyICogQ0FQX01BU1NfS0c7XG4gIGNvbnN0IG1heEVuZXJneVdoID0gQkFTRV9FTkVSR1lfV0ggKyB1cGdyYWRlcy5jYXBhY2l0b3JUaWVyICogQ0FQX0VORVJHWV9XSDtcbiAgY29uc3Qgc3RhcnRZID0gZ2V0VGVycmFpblkoc3RhZ2UuaWQsIHN0YWdlLnN0YXJ0WCk7XG4gIGNvbnN0IHNsb3BlUmFkID0gZ2V0VGVycmFpblNsb3BlUmFkKHN0YWdlLmlkLCBzdGFnZS5zdGFydFgpO1xuXG4gIHJldHVybiB7XG4gICAgeDogc3RhZ2Uuc3RhcnRYLFxuICAgIHk6IHN0YXJ0WSxcbiAgICB2eDogMCxcbiAgICB3aGVlbEFuZ2xlOiAwLFxuICAgIHNsb3BlUmFkLFxuICAgIHNsb3BlRGVnOiAoc2xvcGVSYWQgKiAxODApIC8gTWF0aC5QSSxcbiAgICB0aWx0RGVnOiAwLFxuICAgIGdlYXI6ICdoaWdoJyxcbiAgICBoZWF0ZXJPbjogc3RhZ2UuaWQgPT09IDEsIC8vIFByZS13YXJtIGluIFN0YWdlIDJcbiAgICBlbmVyZ3lXaDogbWF4RW5lcmd5V2gsXG4gICAgbWF4RW5lcmd5V2gsXG4gICAgY29yZVRlbXBDOiBzdGFnZS5pZCA9PT0gMSA/IDggOiAxOCxcbiAgICBhbWJpZW50VGVtcEM6IHN0YWdlLmRheVRlbXBDLFxuICAgIHNvbGFyV2F0dHM6IDg1LFxuICAgIGRyYXdXYXR0czogMTIsXG4gICAgbmV0V2F0dHM6IDczLFxuICAgIG1hc3NLZyxcbiAgICBzbG9wZUZvcmNlTjogMCxcbiAgICBkcml2ZUZvcmNlTjogMCxcbiAgICB3aW5kRm9yY2VOOiAwLFxuICAgIHRpbWVPZkRheTogc3RhZ2Uuc3RhcnRUaW1lT2ZEYXksXG4gICAgc3VuRWxldkRlZzogNDUsXG4gICAgc3VuSW50ZW5zaXR5OiAxLFxuICAgIHNvbGFyQWxpZ25QY3Q6IDgwLFxuICAgIGR1c3RMZXZlbDogc3RhZ2UuYmFzZUR1c3QsXG4gICAgd2luZFNwZWVkTXM6IDAsXG4gICAgdGhlcm1hbEZhdWx0QWN0aXZlOiBmYWxzZSxcbiAgICB0aGVybWFsRmF1bHRSZXNvbHZlZDogZmFsc2UsXG4gICAgdGhlcm1hbEZhdWx0Q2hhcmdlOiAwLFxuICAgIG5lYXJTYW1wbGVSb2NrOiBmYWxzZSxcbiAgICBvcHRpY3M6IHtcbiAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICBtaXJyb3JEZWc6IDAsXG4gICAgICBmb2NhbFBjdDogNDUsXG4gICAgICBjb252ZXJnZW5jZVBjdDogMCxcbiAgICAgIHNjYW5Qcm9ncmVzc1BjdDogMCxcbiAgICAgIGNvbXBsZXRlZDogZmFsc2UsXG4gICAgfSxcbiAgICBidW1wVGltZXI6IDAsXG4gICAgc3RhZ2VFbGFwc2VkOiAwLFxuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFBoeXNpY3NFdmVudHMge1xuICBib3VsZGVyQnVtcDogYm9vbGVhbjtcbiAgdGhlcm1hbEZhdWx0VHJpZ2dlcmVkOiBib29sZWFuO1xuICB0aGVybWFsRmF1bHRDbGVhcmVkOiBib29sZWFuO1xuICBzY2FuQ29tcGxldGVkOiBib29sZWFuO1xuICBmYWlsUmVhc29uOiBzdHJpbmcgfCBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3RlcFJvdmVyUGh5c2ljcyhcbiAgc3RhdGU6IFJvdmVyUGh5c2ljc1N0YXRlLFxuICBzdGFnZTogU3RhZ2VDb25maWcsXG4gIHVwZ3JhZGVzOiBSb3ZlclVwZ3JhZGVzLFxuICBpbnB1dDogQ29udHJvbElucHV0LFxuICBkdDogbnVtYmVyXG4pOiBQaHlzaWNzRXZlbnRzIHtcbiAgY29uc3QgZXZlbnRzOiBQaHlzaWNzRXZlbnRzID0ge1xuICAgIGJvdWxkZXJCdW1wOiBmYWxzZSxcbiAgICB0aGVybWFsRmF1bHRUcmlnZ2VyZWQ6IGZhbHNlLFxuICAgIHRoZXJtYWxGYXVsdENsZWFyZWQ6IGZhbHNlLFxuICAgIHNjYW5Db21wbGV0ZWQ6IGZhbHNlLFxuICAgIGZhaWxSZWFzb246IG51bGwsXG4gIH07XG5cbiAgc3RhdGUuc3RhZ2VFbGFwc2VkICs9IGR0O1xuICBpZiAoc3RhdGUuYnVtcFRpbWVyID4gMCkgc3RhdGUuYnVtcFRpbWVyID0gTWF0aC5tYXgoMCwgc3RhdGUuYnVtcFRpbWVyIC0gZHQpO1xuXG4gIC8vIDEuIE1hc3MgJiBFbmVyZ3kgQ2FwYWNpdHkgKENvdXBsZWQgd2l0aCBjYXBhY2l0b3IgdXBncmFkZXMpXG4gIHN0YXRlLm1hc3NLZyA9IEJBU0VfTUFTU19LRyArIHVwZ3JhZGVzLmNhcGFjaXRvclRpZXIgKiBDQVBfTUFTU19LRztcbiAgc3RhdGUubWF4RW5lcmd5V2ggPSBCQVNFX0VORVJHWV9XSCArIHVwZ3JhZGVzLmNhcGFjaXRvclRpZXIgKiBDQVBfRU5FUkdZX1dIO1xuXG4gIC8vIDIuIERheS1OaWdodCBDeWNsZSwgU3VuIEVsZXZhdGlvbiwgRHVzdCAmIFN0YWdlIDIgTWlkLU1pc3Npb24gVGhlcm1hbCBGYWlsdXJlXG4gIGlmIChcbiAgICBzdGFnZS5oYXNUaGVybWFsRmF1bHRFdmVudCAmJlxuICAgICFzdGF0ZS50aGVybWFsRmF1bHRSZXNvbHZlZCAmJlxuICAgICFzdGF0ZS50aGVybWFsRmF1bHRBY3RpdmUgJiZcbiAgICBzdGF0ZS54ID4gMTMyMFxuICApIHtcbiAgICBzdGF0ZS50aGVybWFsRmF1bHRBY3RpdmUgPSB0cnVlO1xuICAgIHN0YXRlLmhlYXRlck9uID0gZmFsc2U7IC8vIEhlYXRlciByZWxheSB0cmlwcyFcbiAgICBzdGF0ZS50aGVybWFsRmF1bHRDaGFyZ2UgPSAwO1xuICAgIGV2ZW50cy50aGVybWFsRmF1bHRUcmlnZ2VyZWQgPSB0cnVlO1xuICB9XG5cbiAgaWYgKHN0YXRlLnRoZXJtYWxGYXVsdEFjdGl2ZSkge1xuICAgIC8vIEhvbGQgYXQgZnJlZXppbmcgZWFybHkgZGF3biB3aXRoIHdlYWsgbG93LWFuZ2xlIGVhc3Rlcm4gc3VuYmVhbXMgKH4yMCBkZWcpXG4gICAgc3RhdGUudGltZU9mRGF5ID0gMC4wNjtcbiAgICBzdGF0ZS5zdW5FbGV2RGVnID0gMjA7XG4gICAgc3RhdGUuc3VuSW50ZW5zaXR5ID0gMC43MjtcbiAgICBzdGF0ZS5hbWJpZW50VGVtcEMgPSAtODY7XG4gIH0gZWxzZSB7XG4gICAgc3RhdGUudGltZU9mRGF5ID0gKHN0YXRlLnRpbWVPZkRheSArIHN0YWdlLmRheUN5Y2xlUmF0ZSAqIGR0KSAlIDE7XG4gICAgLy8gdGltZU9mRGF5OiAwID0gc3VucmlzZSwgMC4yNSA9IG5vb24sIDAuNSA9IHN1bnNldCwgMC43NSA9IG1pZG5pZ2h0XG4gICAgY29uc3Qgc3VuU2luID0gTWF0aC5zaW4oc3RhdGUudGltZU9mRGF5ICogTWF0aC5QSSAqIDIpO1xuICAgIHN0YXRlLnN1bkVsZXZEZWcgPSBzdW5TaW4gKiA4MjtcbiAgICBzdGF0ZS5zdW5JbnRlbnNpdHkgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAoc3VuU2luICsgMC4wOCkgLyAwLjg1KSk7XG4gICAgY29uc3QgZGF5RmFjdG9yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKHN1blNpbiArIDAuMjUpIC8gMS4yNSkpO1xuICAgIHN0YXRlLmFtYmllbnRUZW1wQyA9XG4gICAgICBzdGFnZS5uaWdodFRlbXBDICsgKHN0YWdlLmRheVRlbXBDIC0gc3RhZ2UubmlnaHRUZW1wQykgKiBkYXlGYWN0b3I7XG4gIH1cblxuICAvLyBEeW5hbWljIGR1c3QgJiBTdGFnZSAzIGhpZ2gtYWx0aXR1ZGUgd2luZCBzaGVhciBndXN0c1xuICBjb25zdCBndXN0V2F2ZSA9XG4gICAgMC41NSArXG4gICAgMC40NSAqIE1hdGguc2luKHN0YXRlLnN0YWdlRWxhcHNlZCAqIDAuNjUgKyBzdGF0ZS54ICogMC4wMDIpICpcbiAgICAgIE1hdGguY29zKHN0YXRlLnN0YWdlRWxhcHNlZCAqIDAuMjcpO1xuICBzdGF0ZS53aW5kRm9yY2VOID0gc3RhZ2Uud2luZFNoZWFyTWF4ICogTWF0aC5tYXgoMCwgZ3VzdFdhdmUpO1xuICBzdGF0ZS53aW5kU3BlZWRNcyA9XG4gICAgc3RhZ2Uud2luZFNoZWFyTWF4ID4gMCA/IDYgKyAoc3RhdGUud2luZEZvcmNlTiAvIE1hdGgubWF4KDEsIHN0YWdlLndpbmRTaGVhck1heCkpICogMjYgOiAyO1xuICBzdGF0ZS5kdXN0TGV2ZWwgPSBNYXRoLm1pbihcbiAgICAwLjg1LFxuICAgIHN0YWdlLmJhc2VEdXN0ICsgKHN0YWdlLndpbmRTaGVhck1heCA+IDAgPyAoc3RhdGUud2luZEZvcmNlTiAvIDIyMCkgKiAwLjI4IDogMClcbiAgKTtcblxuICAvLyAzLiBFbWVyZ2VuY3kgQ2hhc3NpcyBUaWx0IENvbnRyb2wgKC0yOC4uKzI4IGRlZylcbiAgaWYgKGlucHV0LnRpbHREaXIgIT09IDApIHtcbiAgICBzdGF0ZS50aWx0RGVnID0gTWF0aC5tYXgoLTI4LCBNYXRoLm1pbigyOCwgc3RhdGUudGlsdERlZyArIGlucHV0LnRpbHREaXIgKiAzNiAqIGR0KSk7XG4gIH1cblxuICAvLyA0LiBUZXJyYWluIFNsb3BlICYgQ291cGxlZCBLaW5lbWF0aWNzIC8gRm9yY2VzXG4gIHN0YXRlLnNsb3BlUmFkID0gZ2V0VGVycmFpblNsb3BlUmFkKHN0YWdlLmlkLCBzdGF0ZS54KTtcbiAgc3RhdGUuc2xvcGVEZWcgPSAoc3RhdGUuc2xvcGVSYWQgKiAxODApIC8gTWF0aC5QSTtcblxuICBjb25zdCBpc1NjYW5uaW5nID0gc3RhdGUub3B0aWNzLmFjdGl2ZTtcbiAgY29uc3QgZWZmZWN0aXZlVGhyb3R0bGUgPSBpc1NjYW5uaW5nIHx8IHN0YXRlLmVuZXJneVdoIDw9IDAuMSA/IDAgOiBpbnB1dC50aHJvdHRsZTtcblxuICBjb25zdCB0b3JxdWVNdWx0ID0gdXBncmFkZXMudG9ycXVlR2VhcmJveCA/IDEuMTggOiAxLjA7XG4gIGNvbnN0IG1heERyaXZlRm9yY2UgPSAoc3RhdGUuZ2VhciA9PT0gJ2xvdycgPyA1NjAgOiAyNTUpICogdG9ycXVlTXVsdDtcbiAgY29uc3QgbWF4U3BlZWRQeCA9IHN0YXRlLmdlYXIgPT09ICdsb3cnID8gODQgOiAxNjg7XG5cbiAgc3RhdGUuZHJpdmVGb3JjZU4gPSBlZmZlY3RpdmVUaHJvdHRsZSAqIG1heERyaXZlRm9yY2U7XG4gIHN0YXRlLnNsb3BlRm9yY2VOID0gc3RhdGUubWFzc0tnICogR19NQVJTICogTWF0aC5zaW4oc3RhdGUuc2xvcGVSYWQpO1xuXG4gIGNvbnN0IHJvbGxpbmdGcmljdGlvbk4gPSAwLjA4NSAqIHN0YXRlLm1hc3NLZyAqIEdfTUFSUyAqIE1hdGguY29zKHN0YXRlLnNsb3BlUmFkKTtcbiAgY29uc3Qgdk1ldGVycyA9IHN0YXRlLnZ4IC8gUFhfUEVSX01FVEVSO1xuICBjb25zdCBmcmljdGlvblNpZ24gPSBNYXRoLmFicyh2TWV0ZXJzKSA+IDAuMDUgPyBNYXRoLnNpZ24odk1ldGVycykgOiAwO1xuXG4gIC8vIE5ldCBmb3JjZSBhbG9uZyBzbG9wZTogRHJpdmUgLSBVcGhpbGwgR3Jhdml0eSAtIFdpbmQgU2hlYXIgSGVhZHdpbmQgLSBSb2xsaW5nIEZyaWN0aW9uXG4gIGxldCBuZXRGb3JjZU4gPVxuICAgIHN0YXRlLmRyaXZlRm9yY2VOIC1cbiAgICBzdGF0ZS5zbG9wZUZvcmNlTiAtXG4gICAgc3RhdGUud2luZEZvcmNlTiAtXG4gICAgZnJpY3Rpb25TaWduICogcm9sbGluZ0ZyaWN0aW9uTjtcblxuICAvLyBTdGF0aWMgZnJpY3Rpb24gaG9sZCB3aGVuIHBhcmtlZCBvbiBtb2RlcmF0ZSBzbG9wZXMgd2l0aCBubyB0aHJvdHRsZVxuICBpZiAoZWZmZWN0aXZlVGhyb3R0bGUgPT09IDAgJiYgTWF0aC5hYnModk1ldGVycykgPCAwLjM1KSB7XG4gICAgY29uc3QgaG9sZExpbWl0ID0gMjIwICsgKHN0YXRlLmdlYXIgPT09ICdsb3cnID8gMTgwIDogMCk7XG4gICAgaWYgKE1hdGguYWJzKHN0YXRlLnNsb3BlRm9yY2VOICsgc3RhdGUud2luZEZvcmNlTikgPCBob2xkTGltaXQpIHtcbiAgICAgIG5ldEZvcmNlTiA9IDA7XG4gICAgICBzdGF0ZS52eCAqPSBNYXRoLnBvdygwLjA1LCBkdCk7XG4gICAgfVxuICB9XG5cbiAgLy8gQWNjZWxlcmF0aW9uIGEgPSBGIC8gbSAoc2NhbGVkIHNsaWdodGx5IGZvciByZXNwb25zaXZlIGdhbWUgZmVlbClcbiAgY29uc3QgYWNjZWxNczIgPSAobmV0Rm9yY2VOIC8gc3RhdGUubWFzc0tnKSAqIDMuMjtcbiAgc3RhdGUudnggKz0gYWNjZWxNczIgKiBQWF9QRVJfTUVURVIgKiBkdDtcblxuICAvLyBTcGVlZCBnb3Zlcm5vciAvIGFlcm9keW5hbWljICYgZHJpdmV0cmFpbiBkYW1waW5nXG4gIGlmIChlZmZlY3RpdmVUaHJvdHRsZSA9PT0gMCkge1xuICAgIHN0YXRlLnZ4ICo9IE1hdGgucG93KDAuMTgsIGR0KTtcbiAgfVxuICBpZiAoTWF0aC5hYnMoc3RhdGUudngpID4gbWF4U3BlZWRQeCkge1xuICAgIHN0YXRlLnZ4ID0gTWF0aC5zaWduKHN0YXRlLnZ4KSAqIChtYXhTcGVlZFB4ICsgKE1hdGguYWJzKHN0YXRlLnZ4KSAtIG1heFNwZWVkUHgpICogTWF0aC5wb3coMC4wOCwgZHQpKTtcbiAgfVxuXG4gIC8vIEJvdWxkZXIgZmllbGQgcGh5c2ljczogSGlnaCBnZWFyIGF0IHNwZWVkIGJ1bXBzL3N0YWxsczsgTG93IGdlYXIgY3Jhd2xzIG92ZXIgY2xlYW5seVxuICBmb3IgKGNvbnN0IGIgb2Ygc3RhZ2UuYm91bGRlcnMpIHtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoc3RhdGUueCAtIGIueCk7XG4gICAgaWYgKGRpc3QgPCBiLnJhZGl1cyArIDE0KSB7XG4gICAgICBpZiAoc3RhdGUuZ2VhciA9PT0gJ2hpZ2gnICYmIE1hdGguYWJzKHN0YXRlLnZ4KSA+IDYyICYmIHN0YXRlLmJ1bXBUaW1lciA8PSAwKSB7XG4gICAgICAgIHN0YXRlLnZ4ICo9IDAuMjU7XG4gICAgICAgIHN0YXRlLmJ1bXBUaW1lciA9IDAuNztcbiAgICAgICAgc3RhdGUuZW5lcmd5V2ggPSBNYXRoLm1heCgwLCBzdGF0ZS5lbmVyZ3lXaCAtIDIuMik7XG4gICAgICAgIGV2ZW50cy5ib3VsZGVyQnVtcCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLmdlYXIgPT09ICdoaWdoJyAmJiBlZmZlY3RpdmVUaHJvdHRsZSA+IDApIHtcbiAgICAgICAgLy8gSGlnaCBnZWFyIHN0cnVnZ2xlcyB0byBjbGltYiBsYXJnZSBib3VsZGVyc1xuICAgICAgICBzdGF0ZS52eCA9IE1hdGgubWluKHN0YXRlLnZ4LCAyOCk7XG4gICAgICB9IGVsc2UgaWYgKHN0YXRlLmdlYXIgPT09ICdsb3cnKSB7XG4gICAgICAgIC8vIExvdyBnZWFyIGhpZ2ggdG9ycXVlIGNyYXdscyBzdGVhZGlseSBvdmVyIGJvdWxkZXJzXG4gICAgICAgIHN0YXRlLnZ4ID0gTWF0aC5tYXgoLTUyLCBNYXRoLm1pbig1OCwgc3RhdGUudngpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBJbnRlZ3JhdGUgcG9zaXRpb25cbiAgc3RhdGUueCArPSBzdGF0ZS52eCAqIGR0O1xuICBjb25zdCBtaW5YID0gOTU7XG4gIGNvbnN0IG1heFggPSBzdGFnZS5zYW1wbGVSb2NrWCAtIDg4O1xuICBpZiAoc3RhdGUueCA8IG1pblgpIHtcbiAgICBzdGF0ZS54ID0gbWluWDtcbiAgICBzdGF0ZS52eCA9IE1hdGgubWF4KDAsIHN0YXRlLnZ4KTtcbiAgfSBlbHNlIGlmIChzdGF0ZS54ID4gbWF4WCkge1xuICAgIHN0YXRlLnggPSBtYXhYO1xuICAgIHN0YXRlLnZ4ID0gTWF0aC5taW4oMCwgc3RhdGUudngpO1xuICB9XG5cbiAgc3RhdGUueSA9IGdldFRlcnJhaW5ZKHN0YWdlLmlkLCBzdGF0ZS54KTtcbiAgc3RhdGUud2hlZWxBbmdsZSArPSAoc3RhdGUudnggKiBkdCkgLyAyMjtcbiAgc3RhdGUubmVhclNhbXBsZVJvY2sgPSBNYXRoLmFicyhzdGF0ZS54IC0gc3RhZ2Uuc2FtcGxlUm9ja1gpIDwgMTc1O1xuXG4gIC8vIDUuIFNvbGFyLUNpcmN1aXQgUG93ZXIgQnVkZ2V0XG4gIC8vIFN1biBpcyB0byB0aGUgZWFzdCAoK1gpIGF0IGVsZXZhdGlvbiBzdW5FbGV2RGVnLlxuICAvLyBQYW5lbCBwaXRjaCBwc2kgPSBzbG9wZURlZyArIHRpbHREZWcgKHBvc2l0aXZlID0gbm9zZSB1cCwgbmVnYXRpdmUgPSBub3NlIGRvd24gdG93YXJkIGVhc3QgaG9yaXpvbilcbiAgLy8gSW5jaWRlbmNlIGFsaWdubWVudCA9IHNpbihzdW5FbGV2RGVnIC0gcHNpKVxuICBjb25zdCBwYW5lbFBpdGNoRGVnID0gc3RhdGUuc2xvcGVEZWcgKyBzdGF0ZS50aWx0RGVnO1xuICBjb25zdCBpbmNpZGVuY2VSYWQgPSAoKHN0YXRlLnN1bkVsZXZEZWcgLSBwYW5lbFBpdGNoRGVnKSAqIE1hdGguUEkpIC8gMTgwO1xuICBjb25zdCByYXdBbGlnbiA9IHN0YXRlLnN1bkludGVuc2l0eSA+IDAgPyBNYXRoLm1heCgwLCBNYXRoLnNpbihpbmNpZGVuY2VSYWQpKSA6IDA7XG4gIHN0YXRlLnNvbGFyQWxpZ25QY3QgPSBNYXRoLnJvdW5kKHJhd0FsaWduICogMTAwKTtcblxuICBjb25zdCBtYXhTb2xhclcgPSAxNDU7XG4gIGNvbnN0IGR1c3RBdHRlbiA9IDEgLSAwLjYyICogc3RhdGUuZHVzdExldmVsO1xuICBzdGF0ZS5zb2xhcldhdHRzID0gbWF4U29sYXJXICogcmF3QWxpZ24gKiBzdGF0ZS5zdW5JbnRlbnNpdHkgKiBkdXN0QXR0ZW47XG5cbiAgLy8gU3RhZ2UgMiBFbWVyZ2VuY3kgQ2hhc3NpcyBUaWx0IHJlY292ZXJ5IGR1cmluZyBUaGVybWFsIEZhaWx1cmVcbiAgaWYgKHN0YXRlLnRoZXJtYWxGYXVsdEFjdGl2ZSkge1xuICAgIC8vIFBsYXllciBuZWVkcyB0byB0aWx0IGNoYXNzaXMgbm9zZS1kb3duIHRvd2FyZCB0aGUgZWFzdGVybiBkYXduIHJheXMgKHNvbGFyQWxpZ25QY3QgPj0gNjIlKVxuICAgIGlmIChzdGF0ZS5zb2xhckFsaWduUGN0ID49IDYyKSB7XG4gICAgICBzdGF0ZS50aGVybWFsRmF1bHRDaGFyZ2UgPSBNYXRoLm1pbigxMDAsIHN0YXRlLnRoZXJtYWxGYXVsdENoYXJnZSArIDMwICogZHQpO1xuICAgICAgaWYgKHN0YXRlLnRoZXJtYWxGYXVsdENoYXJnZSA+PSAxMDApIHtcbiAgICAgICAgc3RhdGUudGhlcm1hbEZhdWx0QWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHN0YXRlLnRoZXJtYWxGYXVsdFJlc29sdmVkID0gdHJ1ZTtcbiAgICAgICAgc3RhdGUuaGVhdGVyT24gPSB0cnVlO1xuICAgICAgICBzdGF0ZS5jb3JlVGVtcEMgPSBNYXRoLm1pbigxMiwgc3RhdGUuY29yZVRlbXBDICsgMTgpO1xuICAgICAgICBzdGF0ZS5lbmVyZ3lXaCA9IE1hdGgubWluKHN0YXRlLm1heEVuZXJneVdoLCBzdGF0ZS5lbmVyZ3lXaCArIDE1KTtcbiAgICAgICAgZXZlbnRzLnRoZXJtYWxGYXVsdENsZWFyZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0ZS50aGVybWFsRmF1bHRDaGFyZ2UgPSBNYXRoLm1heCgwLCBzdGF0ZS50aGVybWFsRmF1bHRDaGFyZ2UgLSA4ICogZHQpO1xuICAgIH1cbiAgfVxuXG4gIC8vIFBvd2VyIERyYXdzIChXYXR0cylcbiAgY29uc3QgYXZpb25pY3NXID0gMTI7XG4gIGNvbnN0IGRyaXZlVyA9XG4gICAgTWF0aC5hYnMoZWZmZWN0aXZlVGhyb3R0bGUpID4gMFxuICAgICAgPyAoc3RhdGUuZ2VhciA9PT0gJ2xvdycgPyA2OCA6IDQ0KSArIE1hdGgubWF4KDAsIHN0YXRlLnNsb3BlRm9yY2VOKSAqIDAuMDhcbiAgICAgIDogMDtcbiAgY29uc3QgaGVhdGVyVyA9IHN0YXRlLmhlYXRlck9uICYmICFzdGF0ZS50aGVybWFsRmF1bHRBY3RpdmUgPyA1NCA6IDA7XG4gIGNvbnN0IGxhc2VyVyA9IHN0YXRlLm9wdGljcy5hY3RpdmUgPyA1NSA6IDA7XG5cbiAgc3RhdGUuZHJhd1dhdHRzID0gYXZpb25pY3NXICsgZHJpdmVXICsgaGVhdGVyVyArIGxhc2VyVztcbiAgc3RhdGUubmV0V2F0dHMgPSBzdGF0ZS5zb2xhcldhdHRzIC0gc3RhdGUuZHJhd1dhdHRzO1xuXG4gIC8vIEVuZXJneSBpbnRlZ3JhdGlvbiAoc2NhbGVkIHNvIDEgbWlzc2lvbiBtaW51dGUgZmVlbHMgbGlrZSBhIHJlYWwgbXVsdGktaG91ciBzb2wgdHJhdmVyc2UpXG4gIGNvbnN0IHRpbWVTY2FsZUhvdXJzID0gMSAvIDQyOyAvLyA0MnMgb2YgcmVhbCBwbGF5IFx1MjI0OCAxIHNpbXVsYXRlZCBob3VyIG9mIFdoIGRyYXdcbiAgc3RhdGUuZW5lcmd5V2ggPSBNYXRoLm1heChcbiAgICAwLFxuICAgIE1hdGgubWluKHN0YXRlLm1heEVuZXJneVdoLCBzdGF0ZS5lbmVyZ3lXaCArIHN0YXRlLm5ldFdhdHRzICogdGltZVNjYWxlSG91cnMgKiBkdClcbiAgKTtcblxuICAvLyA2LiBUaGVybWFsIENvbnRyb2wgRHluYW1pY3NcbiAgY29uc3QgaW5zdWxhdGlvbkZhY3RvciA9IHVwZ3JhZGVzLnRoZXJtYWxJbnN1bGF0aW9uID8gMC42NSA6IDEuMDtcbiAgY29uc3QgaGVhdExvc3NSYXRlID0gMC4wNDIgKiBpbnN1bGF0aW9uRmFjdG9yICogKHN0YXRlLmNvcmVUZW1wQyAtIHN0YXRlLmFtYmllbnRUZW1wQyk7XG4gIGNvbnN0IGhlYXRlckdhaW4gPSBzdGF0ZS5oZWF0ZXJPbiAmJiAhc3RhdGUudGhlcm1hbEZhdWx0QWN0aXZlICYmIHN0YXRlLmVuZXJneVdoID4gMCA/IDUuNiA6IDA7XG4gIGNvbnN0IGZhdWx0RXh0cmFDb29sID0gc3RhdGUudGhlcm1hbEZhdWx0QWN0aXZlID8gMS44IDogMDtcbiAgY29uc3Qgc29sYXJXYXJtaW5nID0gc3RhdGUuc29sYXJXYXR0cyAqIDAuMDEyO1xuICBzdGF0ZS5jb3JlVGVtcEMgKz0gKGhlYXRlckdhaW4gKyBzb2xhcldhcm1pbmcgLSBoZWF0TG9zc1JhdGUgLSBmYXVsdEV4dHJhQ29vbCkgKiBkdDtcbiAgc3RhdGUuY29yZVRlbXBDID0gTWF0aC5tYXgoLTkwLCBNYXRoLm1pbig0OCwgc3RhdGUuY29yZVRlbXBDKSk7XG5cbiAgLy8gNy4gT3B0aWNzICYgTGFzZXIgU3BlY3Ryb21ldGVyIENvbnZlcmdlbmNlXG4gIGlmIChzdGF0ZS5vcHRpY3MuYWN0aXZlKSB7XG4gICAgaWYgKCFzdGF0ZS5uZWFyU2FtcGxlUm9jaykge1xuICAgICAgc3RhdGUub3B0aWNzLmFjdGl2ZSA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtaXJyb3JFcnIgPSBNYXRoLmFicyhzdGF0ZS5vcHRpY3MubWlycm9yRGVnIC0gc3RhZ2UudGFyZ2V0TWlycm9yRGVnKTtcbiAgICAgIGNvbnN0IGZvY2FsRXJyID0gTWF0aC5hYnMoc3RhdGUub3B0aWNzLmZvY2FsUGN0IC0gc3RhZ2UudGFyZ2V0Rm9jYWxQY3QpO1xuICAgICAgY29uc3QgbWlycm9yU2NvcmUgPSBNYXRoLm1heCgwLCAxIC0gbWlycm9yRXJyIC8gMjYpO1xuICAgICAgY29uc3QgZm9jYWxTY29yZSA9IE1hdGgubWF4KDAsIDEgLSBmb2NhbEVyciAvIDQyKTtcbiAgICAgIHN0YXRlLm9wdGljcy5jb252ZXJnZW5jZVBjdCA9IE1hdGgucm91bmQobWlycm9yU2NvcmUgKiBmb2NhbFNjb3JlICogMTAwKTtcblxuICAgICAgaWYgKHN0YXRlLm9wdGljcy5jb252ZXJnZW5jZVBjdCA+PSA4OCAmJiBzdGF0ZS5lbmVyZ3lXaCA+IDAuMikge1xuICAgICAgICBzdGF0ZS5vcHRpY3Muc2NhblByb2dyZXNzUGN0ID0gTWF0aC5taW4oMTAwLCBzdGF0ZS5vcHRpY3Muc2NhblByb2dyZXNzUGN0ICsgNDIgKiBkdCk7XG4gICAgICAgIGlmIChzdGF0ZS5vcHRpY3Muc2NhblByb2dyZXNzUGN0ID49IDEwMCAmJiAhc3RhdGUub3B0aWNzLmNvbXBsZXRlZCkge1xuICAgICAgICAgIHN0YXRlLm9wdGljcy5jb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICAgIHN0YXRlLm9wdGljcy5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgICBldmVudHMuc2NhbkNvbXBsZXRlZCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXRlLm9wdGljcy5zY2FuUHJvZ3Jlc3NQY3QgPSBNYXRoLm1heCgwLCBzdGF0ZS5vcHRpY3Muc2NhblByb2dyZXNzUGN0IC0gOCAqIGR0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA4LiBGYWlsdXJlIENvbmRpdGlvbnNcbiAgaWYgKHN0YXRlLmVuZXJneVdoIDw9IDAuMDEpIHtcbiAgICBldmVudHMuZmFpbFJlYXNvbiA9ICdCQVRURVJZIERFUExFVEVEIFx1MjAxNCBTb2xhciByZXNlcnZlcyBleGhhdXN0ZWQuIEJhbGFuY2UgbW90b3IgdG9ycXVlLCBoZWF0ZXIgZHJhdywgYW5kIHN1cGVyY2FwYWNpdG9yIGNhcGFjaXR5Lic7XG4gIH0gZWxzZSBpZiAoc3RhdGUuY29yZVRlbXBDIDw9IC00OCkge1xuICAgIGV2ZW50cy5mYWlsUmVhc29uID0gJ1RIRVJNQUwgRlJFRVpFIFx1MjAxNCBDb3JlIGF2aW9uaWNzIGZyb3plIGJlbG93IFx1MjIxMjQ4XHUwMEIwQy4gUnVuIHRoZXJtYWwgaGVhdGVycyBhdCBuaWdodCBhbmQgdGlsdCB0aGUgY2hhc3NpcyBkdXJpbmcgZGF3biBmYXVsdHMuJztcbiAgfVxuXG4gIHJldHVybiBldmVudHM7XG59XG4iLCAiY29uc3QgbWVtU3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVkUHJvZ3Jlc3Mge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgaGlnaGVzdFN0YWdlOiBudW1iZXI7XG59XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3JlZF9wbGFuZXRfZW5naW5lZXJfc2F2ZV92MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IGZhbGxiYWNrOiBTYXZlZFByb2dyZXNzID0geyBiZXN0U2NvcmU6IDAsIGhpZ2hlc3RTdGFnZTogMCB9O1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcpIHJldHVybiB7IC4uLmZhbGxiYWNrLCAuLi5KU09OLnBhcnNlKHJhdykgfTtcbiAgICAgIHJldHVybiBmYWxsYmFjaztcbiAgICB9XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAocmF3KSByZXR1cm4geyAuLi5mYWxsYmFjaywgLi4uSlNPTi5wYXJzZShyYXcpIH07XG4gIH0gY2F0Y2gge1xuICAgIGNvbnN0IHJhdyA9IG1lbVN0b3JlLmdldChTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhdykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHsgLi4uZmFsbGJhY2ssIC4uLkpTT04ucGFyc2UocmF3KSB9O1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybiBmYWxsYmFjaztcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIGZhbGxiYWNrO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgcGF5bG9hZCA9IEpTT04uc3RyaW5naWZ5KGRhdGEpO1xuICBtZW1TdG9yZS5zZXQoU1RPUkFHRV9LRVksIHBheWxvYWQpO1xuICB0cnkge1xuICAgIGNvbnN0IHBmU3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICAgIGlmIChwZlN0b3JhZ2UpIHtcbiAgICAgIGF3YWl0IHBmU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBwYXlsb2FkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNUT1JBR0VfS0VZLCBwYXlsb2FkKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1TdG9yZVxuICB9XG59XG4iLCAiaW1wb3J0IHsgUm92ZXJQaHlzaWNzU3RhdGUsIFJvdmVyVXBncmFkZXMsIFNjcmVlblN0YXRlLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1pc3Npb246ICgpID0+IHZvaWQ7XG4gIG9uVGhyb3R0bGVDaGFuZ2U6IChkaXI6IG51bWJlcikgPT4gdm9pZDtcbiAgb25UaWx0Q2hhbmdlOiAoZGlyOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlR2VhcjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVIZWF0ZXI6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlU2NhbjogKCkgPT4gdm9pZDtcbiAgb25PcHRpY3NDaGFuZ2U6IChtaXJyb3JEZWc6IG51bWJlciwgZm9jYWxQY3Q6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFVwZ3JhZGU6ICh1cGdyYWRlSWQ6ICdjYXBhY2l0b3InIHwgJ2luc3VsYXRpb24nIHwgJ2dlYXJib3gnKSA9PiB2b2lkO1xuICBvbkRlcGxveU5leHRTdGFnZTogKCkgPT4gdm9pZDtcbiAgb25SZXRyeVN0YWdlOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRBbGw6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21tYW5kRGVja1VJIHtcbiAgcHJpdmF0ZSBjYjogVWlDYWxsYmFja3M7XG4gIHByaXZhdGUgaXNDb2Fyc2U6IGJvb2xlYW47XG5cbiAgcHJpdmF0ZSB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBhbGVydEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGVydC1iYW5uZXInKSE7XG4gIHByaXZhdGUgb3B0aWNzUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3B0aWNzLXBhbmVsJykhO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYmF5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXktb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbmRPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgdmFsQmF0dGVyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtYmF0dGVyeScpITtcbiAgcHJpdmF0ZSBiYXJCYXR0ZXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1iYXR0ZXJ5JykhO1xuICBwcml2YXRlIHZhbFRlbXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXRlbXAnKSE7XG4gIHByaXZhdGUgYmFyVGVtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItdGVtcCcpITtcbiAgcHJpdmF0ZSB2YWxQb3dlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtcG93ZXInKSE7XG4gIHByaXZhdGUgdmFsU2xvcGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXNsb3BlJykhO1xuICBwcml2YXRlIHZhbExvYWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWxvYWQnKSE7XG4gIHByaXZhdGUgdmFsU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXN0YWdlJykhO1xuICBwcml2YXRlIGJhclByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhci1wcm9ncmVzcycpITtcblxuICBwcml2YXRlIGJ0blJldiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV2JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRndkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1md2QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5HZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nZWFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGVhdGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oZWF0ZXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5UaWx0RG93biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGlsdC1kb3duJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVGlsdFVwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10aWx0LXVwJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2NhbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHNsaWRlck1pcnJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItbWlycm9yJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBzbGlkZXJGb2NhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbGlkZXItZm9jYWwnKSBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBwcml2YXRlIHZhbE1pcnJvciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtbWlycm9yJykhO1xuICBwcml2YXRlIHZhbEZvY2FsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1mb2NhbCcpITtcbiAgcHJpdmF0ZSB2YWxGb2N1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtZm9jdXMnKSE7XG4gIHByaXZhdGUgYmFyU2NhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXItc2NhbicpITtcblxuICBwcml2YXRlIGdsaXRjaFRpY2sgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNiOiBVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLmlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMuYXBwbHlEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBoaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2xzLWhpbnQnKTtcbiAgICBpZiAodGhpcy5pc0NvYXJzZSkge1xuICAgICAgaWYgKGhpbnQpIHtcbiAgICAgICAgaGludC50ZXh0Q29udGVudCA9ICdUb3VjaCBEZWNrOiBIb2xkIERSSVZFL1JFViBcdTAwQjcgVGFwIEdFQVIsIEhFQVRFUiwgVElMVCwgYW5kIFNDQU4nO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3ViUmV2ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Yi1yZXYnKTtcbiAgICAgIGNvbnN0IHN1YkZ3ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItZndkJyk7XG4gICAgICBjb25zdCBzdWJHZWFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1Yi1nZWFyJyk7XG4gICAgICBjb25zdCBzdWJUaWx0RCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdWItdGlsdC1kJyk7XG4gICAgICBpZiAoc3ViUmV2KSBzdWJSZXYudGV4dENvbnRlbnQgPSAnSE9MRCc7XG4gICAgICBpZiAoc3ViRndkKSBzdWJGd2QudGV4dENvbnRlbnQgPSAnSE9MRCc7XG4gICAgICBpZiAoc3ViR2Vhcikgc3ViR2Vhci50ZXh0Q29udGVudCA9ICdUQVAnO1xuICAgICAgaWYgKHN1YlRpbHREKSBzdWJUaWx0RC50ZXh0Q29udGVudCA9ICdIT0xEJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRIb2xkQnV0dG9uKGJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQsIG9uRG93bjogKCkgPT4gdm9pZCwgb25VcDogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgncHJlc3NlZCcpO1xuICAgICAgb25Eb3duKCk7XG4gICAgfTtcbiAgICBjb25zdCBlbmQgPSAoZTogRXZlbnQpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdwcmVzc2VkJyk7XG4gICAgICBvblVwKCk7XG4gICAgfTtcbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBzdGFydCk7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZCk7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsIGVuZCk7XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmQpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRNaXNzaW9uKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGVwbG95Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkRlcGxveU5leHRTdGFnZSgpKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LXN0YWdlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJldHJ5U3RhZ2UoKSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LWFsbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXN0YXJ0QWxsKCkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tb3B0aWNzLWNsb3NlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZVNjYW4oKSk7XG5cbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKHRoaXMuYnRuUmV2LCAoKSA9PiB0aGlzLmNiLm9uVGhyb3R0bGVDaGFuZ2UoLTEpLCAoKSA9PiB0aGlzLmNiLm9uVGhyb3R0bGVDaGFuZ2UoMCkpO1xuICAgIHRoaXMuYmluZEhvbGRCdXR0b24odGhpcy5idG5Gd2QsICgpID0+IHRoaXMuY2Iub25UaHJvdHRsZUNoYW5nZSgxKSwgKCkgPT4gdGhpcy5jYi5vblRocm90dGxlQ2hhbmdlKDApKTtcbiAgICB0aGlzLmJpbmRIb2xkQnV0dG9uKHRoaXMuYnRuVGlsdERvd24sICgpID0+IHRoaXMuY2Iub25UaWx0Q2hhbmdlKC0xKSwgKCkgPT4gdGhpcy5jYi5vblRpbHRDaGFuZ2UoMCkpO1xuICAgIHRoaXMuYmluZEhvbGRCdXR0b24odGhpcy5idG5UaWx0VXAsICgpID0+IHRoaXMuY2Iub25UaWx0Q2hhbmdlKDEpLCAoKSA9PiB0aGlzLmNiLm9uVGlsdENoYW5nZSgwKSk7XG5cbiAgICB0aGlzLmJ0bkdlYXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlR2VhcigpKTtcbiAgICB0aGlzLmJ0bkhlYXRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVIZWF0ZXIoKSk7XG4gICAgdGhpcy5idG5TY2FuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZVNjYW4oKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICBjb25zdCBzeW5jT3B0aWNzID0gKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vbk9wdGljc0NoYW5nZShwYXJzZUZsb2F0KHRoaXMuc2xpZGVyTWlycm9yLnZhbHVlKSwgcGFyc2VGbG9hdCh0aGlzLnNsaWRlckZvY2FsLnZhbHVlKSk7XG4gICAgfTtcbiAgICB0aGlzLnNsaWRlck1pcnJvci5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsIHN5bmNPcHRpY3MpO1xuICAgIHRoaXMuc2xpZGVyRm9jYWwuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCBzeW5jT3B0aWNzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHBsYXlpbmcgPSBzY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcGxheWluZyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHBsYXlpbmcpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuYmF5T3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2NyZWVuID09PSAnYmF5Jyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICdnYW1lb3ZlcicgfHwgc2NyZWVuID09PSAndmljdG9yeScpO1xuICAgIGlmICghcGxheWluZykge1xuICAgICAgdGhpcy5vcHRpY3NQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2xvdy1wb3dlcicsICdjcml0aWNhbC1wb3dlcicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZExhYmVsKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgfVxuXG4gIHB1YmxpYyBzeW5jT3B0aWNzU2xpZGVycyhtaXJyb3JEZWc6IG51bWJlciwgZm9jYWxQY3Q6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2xpZGVyTWlycm9yLnZhbHVlID0gU3RyaW5nKG1pcnJvckRlZyk7XG4gICAgdGhpcy5zbGlkZXJGb2NhbC52YWx1ZSA9IFN0cmluZyhmb2NhbFBjdCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSHVkKHN0YXRlOiBSb3ZlclBoeXNpY3NTdGF0ZSwgc3RhZ2U6IFN0YWdlQ29uZmlnKTogdm9pZCB7XG4gICAgY29uc3QgYmF0dFBjdCA9IE1hdGgucm91bmQoKHN0YXRlLmVuZXJneVdoIC8gc3RhdGUubWF4RW5lcmd5V2gpICogMTAwKTtcbiAgICBjb25zdCBsb3dQb3dlciA9IGJhdHRQY3QgPD0gMjU7XG4gICAgY29uc3QgY3JpdFBvd2VyID0gYmF0dFBjdCA8PSAxMjtcbiAgICB0aGlzLnVpUm9vdC5jbGFzc0xpc3QudG9nZ2xlKCdsb3ctcG93ZXInLCBsb3dQb3dlcik7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnY3JpdGljYWwtcG93ZXInLCBjcml0UG93ZXIpO1xuXG4gICAgLy8gU3VidGxlIGdsaXRjaGluZyBkaWdpdCBzdWJzdGl0dXRpb24gd2hlbiByZXNlcnZlIHBvd2VyIGZhZGVzXG4gICAgdGhpcy5nbGl0Y2hUaWNrKys7XG4gICAgY29uc3QgbWF5YmVHbGl0Y2ggPSAodHh0OiBzdHJpbmcpOiBzdHJpbmcgPT4ge1xuICAgICAgaWYgKCFsb3dQb3dlcikgcmV0dXJuIHR4dDtcbiAgICAgIGlmICgodGhpcy5nbGl0Y2hUaWNrICUgKGNyaXRQb3dlciA/IDUgOiAxMykpID09PSAwKSB7XG4gICAgICAgIHJldHVybiB0eHQucmVwbGFjZSgvWzAtOV0vLCAoZCkgPT4gKHBhcnNlSW50KGQsIDEwKSAlIDIgPT09IDAgPyAnPycgOiAnIycpKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB0eHQ7XG4gICAgfTtcblxuICAgIHRoaXMudmFsQmF0dGVyeS50ZXh0Q29udGVudCA9IG1heWJlR2xpdGNoKGAke2JhdHRQY3R9JSAoJHtNYXRoLnJvdW5kKHN0YXRlLmVuZXJneVdoKX1XaClgKTtcbiAgICB0aGlzLnZhbEJhdHRlcnkuY2xhc3NOYW1lID0gYG1vbm8tdmFsICR7YmF0dFBjdCA8PSAyMCA/ICd2YWwtZGFuZ2VyJyA6IGJhdHRQY3QgPD0gNDAgPyAndmFsLXdhcm4nIDogJyd9YDtcbiAgICB0aGlzLmJhckJhdHRlcnkuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIGJhdHRQY3QpKX0lYDtcbiAgICB0aGlzLmJhckJhdHRlcnkuc3R5bGUuYmFja2dyb3VuZCA9XG4gICAgICBiYXR0UGN0IDw9IDIwID8gJyNmZjQ3NTcnIDogYmF0dFBjdCA8PSA0MCA/ICcjZmZhYTMzJyA6ICcjMzhlOGZmJztcblxuICAgIGNvbnN0IHRlbXBTdHIgPSBgJHtzdGF0ZS5jb3JlVGVtcEMgPj0gMCA/ICcrJyA6ICcnfSR7TWF0aC5yb3VuZChzdGF0ZS5jb3JlVGVtcEMpfVx1MDBCMENgO1xuICAgIHRoaXMudmFsVGVtcC50ZXh0Q29udGVudCA9IG1heWJlR2xpdGNoKHRlbXBTdHIpO1xuICAgIHRoaXMudmFsVGVtcC5jbGFzc05hbWUgPSBgbW9uby12YWwgJHtcbiAgICAgIHN0YXRlLmNvcmVUZW1wQyA8PSAtMzIgPyAndmFsLWRhbmdlcicgOiBzdGF0ZS5jb3JlVGVtcEMgPD0gLTE1ID8gJ3ZhbC13YXJuJyA6ICd2YWwtb2snXG4gICAgfWA7XG4gICAgY29uc3QgdGVtcE5vcm0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICgoc3RhdGUuY29yZVRlbXBDICsgNTApIC8gODApICogMTAwKSk7XG4gICAgdGhpcy5iYXJUZW1wLnN0eWxlLndpZHRoID0gYCR7dGVtcE5vcm19JWA7XG4gICAgdGhpcy5iYXJUZW1wLnN0eWxlLmJhY2tncm91bmQgPVxuICAgICAgc3RhdGUuY29yZVRlbXBDIDw9IC0zMiA/ICcjZmY0NzU3JyA6IHN0YXRlLmNvcmVUZW1wQyA8PSAtMTUgPyAnI2ZmYWEzMycgOiAnIzNhZTM3NCc7XG5cbiAgICBjb25zdCBuZXRTaWduID0gc3RhdGUubmV0V2F0dHMgPj0gMCA/ICcrJyA6ICcnO1xuICAgIHRoaXMudmFsUG93ZXIudGV4dENvbnRlbnQgPSBtYXliZUdsaXRjaChcbiAgICAgIGAke01hdGgucm91bmQoc3RhdGUuc29sYXJXYXR0cyl9VyAvICR7bmV0U2lnbn0ke01hdGgucm91bmQoc3RhdGUubmV0V2F0dHMpfVdgXG4gICAgKTtcbiAgICB0aGlzLnZhbFBvd2VyLmNsYXNzTmFtZSA9IGBtb25vLXZhbCAke3N0YXRlLm5ldFdhdHRzIDwgLTM1ID8gJ3ZhbC13YXJuJyA6IHN0YXRlLm5ldFdhdHRzID4gMTAgPyAndmFsLW9rJyA6ICcnfWA7XG5cbiAgICB0aGlzLnZhbFNsb3BlLnRleHRDb250ZW50ID0gbWF5YmVHbGl0Y2goYCR7c3RhdGUuc2xvcGVEZWcgPj0gMCA/ICcrJyA6ICcnfSR7c3RhdGUuc2xvcGVEZWcudG9GaXhlZCgxKX1cdTAwQjBgKTtcbiAgICB0aGlzLnZhbFNsb3BlLmNsYXNzTmFtZSA9IGBtb25vLXZhbCAke01hdGguYWJzKHN0YXRlLnNsb3BlRGVnKSA+IDE3ID8gJ3ZhbC13YXJuJyA6ICcnfWA7XG5cbiAgICBjb25zdCB3aW5kVHh0ID0gc3RhZ2Uud2luZFNoZWFyTWF4ID4gMCA/IGAgXHUwMEI3ICR7TWF0aC5yb3VuZChzdGF0ZS53aW5kU3BlZWRNcyl9bS9zYCA6ICcnO1xuICAgIHRoaXMudmFsTG9hZC50ZXh0Q29udGVudCA9IG1heWJlR2xpdGNoKGAke3N0YXRlLm1hc3NLZ31rZyR7d2luZFR4dH1gKTtcbiAgICB0aGlzLnZhbExvYWQuY2xhc3NOYW1lID0gYG1vbm8tdmFsICR7c3RhdGUud2luZEZvcmNlTiA+IDEzMCA/ICd2YWwtd2FybicgOiAnJ31gO1xuXG4gICAgdGhpcy52YWxTdGFnZS50ZXh0Q29udGVudCA9IHN0YWdlLnNob3J0TmFtZTtcbiAgICBjb25zdCBwcm9nID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oMTAwLCAoKHN0YXRlLnggLSBzdGFnZS5zdGFydFgpIC8gKHN0YWdlLnNhbXBsZVJvY2tYIC0gMTAwIC0gc3RhZ2Uuc3RhcnRYKSkgKiAxMDApXG4gICAgKTtcbiAgICB0aGlzLmJhclByb2dyZXNzLnN0eWxlLndpZHRoID0gYCR7cHJvZ30lYDtcblxuICAgIC8vIENvbW1hbmQgRGVjayBCdXR0b24gU3RhdGVzXG4gICAgdGhpcy5idG5HZWFyLmlubmVySFRNTCA9XG4gICAgICBzdGF0ZS5nZWFyID09PSAnbG93J1xuICAgICAgICA/IGBMT1cgVE9SUVVFPHNwYW4gY2xhc3M9XCJzdWJcIj4yLjJcdTAwRDcgKCR7dGhpcy5pc0NvYXJzZSA/ICdUQVAnIDogJ1NISUZUJ30pPC9zcGFuPmBcbiAgICAgICAgOiBgSElHSCBTUEVFRDxzcGFuIGNsYXNzPVwic3ViXCI+MS4wXHUwMEQ3ICgke3RoaXMuaXNDb2Fyc2UgPyAnVEFQJyA6ICdTSElGVCd9KTwvc3Bhbj5gO1xuICAgIHRoaXMuYnRuR2Vhci5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtYW1iZXInLCBzdGF0ZS5nZWFyID09PSAnbG93Jyk7XG5cbiAgICB0aGlzLmJ0bkhlYXRlci5pbm5lckhUTUwgPSBzdGF0ZS50aGVybWFsRmF1bHRBY3RpdmVcbiAgICAgID8gYEhFQVRFUjxzcGFuIGNsYXNzPVwic3ViXCI+RkFVTFQhPC9zcGFuPmBcbiAgICAgIDogYEhFQVRFUjxzcGFuIGNsYXNzPVwic3ViXCI+JHtzdGF0ZS5oZWF0ZXJPbiA/ICdPTiA1NFcnIDogJ09GRid9ICgke3RoaXMuaXNDb2Fyc2UgPyAnVEFQJyA6ICdIJ30pPC9zcGFuPmA7XG4gICAgdGhpcy5idG5IZWF0ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLWFtYmVyJywgc3RhdGUuaGVhdGVyT24gJiYgIXN0YXRlLnRoZXJtYWxGYXVsdEFjdGl2ZSk7XG5cbiAgICBjb25zdCB0aWx0VHh0ID0gYCR7c3RhdGUudGlsdERlZyA+PSAwID8gJysnIDogJyd9JHtNYXRoLnJvdW5kKHN0YXRlLnRpbHREZWcpfVx1MDBCMGA7XG4gICAgdGhpcy5idG5UaWx0VXAuaW5uZXJIVE1MID0gYFRJTFQgKzxzcGFuIGNsYXNzPVwic3ViXCI+JHt0aWx0VHh0fSAoJHt0aGlzLmlzQ29hcnNlID8gJ0hPTEQnIDogJ0UnfSk8L3NwYW4+YDtcbiAgICB0aGlzLmJ0blRpbHREb3duLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLnRpbHREZWcgPCAtOCk7XG4gICAgdGhpcy5idG5UaWx0VXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUudGlsdERlZyA+IDgpO1xuXG4gICAgdGhpcy5idG5TY2FuLmRpc2FibGVkID0gIXN0YXRlLm5lYXJTYW1wbGVSb2NrO1xuICAgIHRoaXMuYnRuU2Nhbi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtb2snLCBzdGF0ZS5uZWFyU2FtcGxlUm9jayk7XG4gICAgdGhpcy5idG5TY2FuLmlubmVySFRNTCA9IHN0YXRlLm9wdGljcy5hY3RpdmVcbiAgICAgID8gYFNDQU5OSU5HPHNwYW4gY2xhc3M9XCJzdWJcIj4ke01hdGgucm91bmQoc3RhdGUub3B0aWNzLnNjYW5Qcm9ncmVzc1BjdCl9JTwvc3Bhbj5gXG4gICAgICA6IHN0YXRlLm5lYXJTYW1wbGVSb2NrXG4gICAgICA/IGBTQ0FOIFJFQURZPHNwYW4gY2xhc3M9XCJzdWJcIj4ke3RoaXMuaXNDb2Fyc2UgPyAnVEFQJyA6ICdQUkVTUyBGJ308L3NwYW4+YFxuICAgICAgOiBgU0NBTjxzcGFuIGNsYXNzPVwic3ViXCI+QVBQUk9BQ0g8L3NwYW4+YDtcblxuICAgIC8vIE9wdGljcyBQYW5lbFxuICAgIHRoaXMub3B0aWNzUGFuZWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHN0YXRlLm9wdGljcy5hY3RpdmUpO1xuICAgIGlmIChzdGF0ZS5vcHRpY3MuYWN0aXZlKSB7XG4gICAgICB0aGlzLnZhbE1pcnJvci50ZXh0Q29udGVudCA9IGAke3N0YXRlLm9wdGljcy5taXJyb3JEZWcudG9GaXhlZCgxKX1cdTAwQjBgO1xuICAgICAgdGhpcy52YWxGb2NhbC50ZXh0Q29udGVudCA9IGAke01hdGgucm91bmQoc3RhdGUub3B0aWNzLmZvY2FsUGN0KX0lYDtcbiAgICAgIHRoaXMudmFsRm9jdXMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5vcHRpY3MuY29udmVyZ2VuY2VQY3R9JWA7XG4gICAgICB0aGlzLnZhbEZvY3VzLmNsYXNzTmFtZSA9IGBtb25vLXZhbCAke1xuICAgICAgICBzdGF0ZS5vcHRpY3MuY29udmVyZ2VuY2VQY3QgPj0gODggPyAndmFsLW9rJyA6IHN0YXRlLm9wdGljcy5jb252ZXJnZW5jZVBjdCA+PSA2MCA/ICd2YWwtd2FybicgOiAnJ1xuICAgICAgfWA7XG4gICAgICB0aGlzLmJhclNjYW4uc3R5bGUud2lkdGggPSBgJHtzdGF0ZS5vcHRpY3Muc2NhblByb2dyZXNzUGN0fSVgO1xuICAgIH1cblxuICAgIC8vIENvbnRleHR1YWwgQWxlcnQgQmFubmVyXG4gICAgbGV0IGFsZXJ0VGV4dCA9ICcnO1xuICAgIGxldCBhbGVydENsYXNzID0gJyc7XG4gICAgaWYgKHN0YXRlLnRoZXJtYWxGYXVsdEFjdGl2ZSkge1xuICAgICAgYWxlcnRUZXh0ID0gYFx1MjZBMCBIRUFURVIgUkVMQVkgRkFVTFQhIEhPTEQgVElMVCAtIChRKSBUTyBDQVRDSCBEQVdOIFJBWVMgXHUwMEI3IEFMSUdOICR7c3RhdGUuc29sYXJBbGlnblBjdH0lIFx1MDBCNyBSRUJPT1QgJHtNYXRoLnJvdW5kKHN0YXRlLnRoZXJtYWxGYXVsdENoYXJnZSl9JWA7XG4gICAgICBhbGVydENsYXNzID0gJ2Rhbmdlcic7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5jb3JlVGVtcEMgPD0gLTMwKSB7XG4gICAgICBhbGVydFRleHQgPSBgXHUyNkEwIEZSRUVaSU5HIENPUkUgKCR7TWF0aC5yb3VuZChzdGF0ZS5jb3JlVGVtcEMpfVx1MDBCMEMpIFx1MjAxNCBBQ1RJVkFURSBUSEVSTUFMIEhFQVRFUiAoSCkhYDtcbiAgICAgIGFsZXJ0Q2xhc3MgPSAnZGFuZ2VyJztcbiAgICB9IGVsc2UgaWYgKGJhdHRQY3QgPD0gMjIpIHtcbiAgICAgIGFsZXJ0VGV4dCA9IGBcdTI2QTAgTE9XIFBPV0VSIFJFU0VSVkUgKCR7YmF0dFBjdH0lKSBcdTIwMTQgUkVEVUNFIERSQVcgT1IgQUxJR04gU09MQVIgQVJSQVlgO1xuICAgICAgYWxlcnRDbGFzcyA9ICdkYW5nZXInO1xuICAgIH0gZWxzZSBpZiAoc3RhdGUubmVhclNhbXBsZVJvY2sgJiYgIXN0YXRlLm9wdGljcy5hY3RpdmUpIHtcbiAgICAgIGFsZXJ0VGV4dCA9IGBcdTI1QzYgVEFSR0VUIE1JTkVSQUwgUk9DSyBJTiBSQU5HRSBcdTIwMTQgQUNUSVZBVEUgTEFTRVIgU1BFQ1RST01FVEVSICgke3RoaXMuaXNDb2Fyc2UgPyAnVEFQIFNDQU4nIDogJ1BSRVNTIEYnfSlgO1xuICAgICAgYWxlcnRDbGFzcyA9ICdpbmZvJztcbiAgICB9IGVsc2UgaWYgKHN0YWdlLndpbmRTaGVhck1heCA+IDAgJiYgc3RhdGUud2luZEZvcmNlTiA+IDEzNSAmJiBzdGF0ZS5nZWFyID09PSAnaGlnaCcpIHtcbiAgICAgIGFsZXJ0VGV4dCA9IGBcdTI2QTAgSElHSC1BTFRJVFVERSBXSU5EIFNIRUFSICgke01hdGgucm91bmQoc3RhdGUud2luZFNwZWVkTXMpfSBtL3MpIFx1MjAxNCBFTkdBR0UgTE9XIFRPUlFVRSBHRUFSYDtcbiAgICAgIGFsZXJ0Q2xhc3MgPSAnJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnNsb3BlRGVnID4gMTcgJiYgc3RhdGUuZ2VhciA9PT0gJ2hpZ2gnKSB7XG4gICAgICBhbGVydFRleHQgPSBgXHUyNUIyIFNURUVQIFNMT1BFICgrJHtzdGF0ZS5zbG9wZURlZy50b0ZpeGVkKDApfVx1MDBCMCkgXHUyMDE0IFNXSVRDSCBUTyBMT1cgR0VBUiBGT1IgSElHSEVSIFRPUlFVRWA7XG4gICAgICBhbGVydENsYXNzID0gJyc7XG4gICAgfVxuXG4gICAgaWYgKGFsZXJ0VGV4dCkge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci50ZXh0Q29udGVudCA9IGFsZXJ0VGV4dDtcbiAgICAgIHRoaXMuYWxlcnRCYW5uZXIuY2xhc3NOYW1lID0gYGhvbG8tcGFuZWwgdmlzaWJsZSAke2FsZXJ0Q2xhc3N9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGVydEJhbm5lci5jbGFzc05hbWUgPSAnaG9sby1wYW5lbCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dFbmdpbmVlcmluZ0JheShcbiAgICBjb21wbGV0ZWRTdGFnZUluZGV4OiBudW1iZXIsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBzdGF0ZTogUm92ZXJQaHlzaWNzU3RhdGUsXG4gICAgdXBncmFkZXM6IFJvdmVyVXBncmFkZXNcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dFN0YWdlTnVtID0gY29tcGxldGVkU3RhZ2VJbmRleCArIDI7XG4gICAgY29uc3QgdGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmF5LXRpdGxlJyk7XG4gICAgY29uc3Qgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdiYXktc2NvcmUnKTtcbiAgICBjb25zdCBzdGF0c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JheS1zdGF0cycpO1xuICAgIGNvbnN0IHVwRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmF5LXVwZ3JhZGVzJyk7XG4gICAgY29uc3QgZGVwbG95QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZXBsb3knKTtcblxuICAgIGlmICh0aXRsZSkgdGl0bGUudGV4dENvbnRlbnQgPSBgU3RhZ2UgJHtjb21wbGV0ZWRTdGFnZUluZGV4ICsgMX0gQ29tcGxldGUgXHUyMDE0IEVuZ2luZWVyaW5nIEJheWA7XG4gICAgaWYgKHNjb3JlRWwpIHNjb3JlRWwudGV4dENvbnRlbnQgPSBgU0NPUkU6ICR7c2NvcmV9YDtcbiAgICBpZiAoc3RhdHNFbCkge1xuICAgICAgc3RhdHNFbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuPkJhdHRlcnkgTGVmdDogJHtNYXRoLnJvdW5kKChzdGF0ZS5lbmVyZ3lXaCAvIHN0YXRlLm1heEVuZXJneVdoKSAqIDEwMCl9JTwvc3Bhbj5cbiAgICAgICAgPHNwYW4+Q29yZSBUZW1wOiAke01hdGgucm91bmQoc3RhdGUuY29yZVRlbXBDKX1cdTAwQjBDPC9zcGFuPlxuICAgICAgICA8c3Bhbj5Sb3ZlciBNYXNzOiAke3N0YXRlLm1hc3NLZ30ga2c8L3NwYW4+XG4gICAgICAgIDxzcGFuPkNhcGFjaXR5OiAke3N0YXRlLm1heEVuZXJneVdofSBXaDwvc3Bhbj5cbiAgICAgIGA7XG4gICAgfVxuICAgIGlmIChkZXBsb3lCdG4pIGRlcGxveUJ0bi50ZXh0Q29udGVudCA9IGBEZXBsb3kgU3RhZ2UgJHtuZXh0U3RhZ2VOdW19YDtcblxuICAgIGlmICh1cEVsKSB7XG4gICAgICB1cEVsLmlubmVySFRNTCA9ICcnO1xuICAgICAgY29uc3QgY2FyZHM6IEFycmF5PHtcbiAgICAgICAgaWQ6ICdjYXBhY2l0b3InIHwgJ2luc3VsYXRpb24nIHwgJ2dlYXJib3gnO1xuICAgICAgICB0aXRsZTogc3RyaW5nO1xuICAgICAgICBkZXNjOiBzdHJpbmc7XG4gICAgICAgIHRyYWRlb2ZmOiBzdHJpbmc7XG4gICAgICAgIHNlbGVjdGVkOiBib29sZWFuO1xuICAgICAgfT4gPSBbXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2NhcGFjaXRvcicsXG4gICAgICAgICAgdGl0bGU6IGBTdXBlcmNhcGFjaXRvciBCYW5rIChUaWVyICR7dXBncmFkZXMuY2FwYWNpdG9yVGllcn0vMilgLFxuICAgICAgICAgIGRlc2M6ICdIaWdoLWNhcGFjaXR5IGdyYXBoZW5lIGNhcGFjaXRvcnMgc3RvcmUgZXh0cmEgc29sYXIgY2hhcmdlIGZvciBmcmVlemluZyBNYXJ0aWFuIG5pZ2h0cy4nLFxuICAgICAgICAgIHRyYWRlb2ZmOiAnKzY1IFdoIENhcGFjaXR5ICB8ICArMzUga2cgTWFzcyAoSGlnaGVyIG1nIHNpbiBcdTAzQjgpJyxcbiAgICAgICAgICBzZWxlY3RlZDogdXBncmFkZXMuY2FwYWNpdG9yVGllciA+IGNvbXBsZXRlZFN0YWdlSW5kZXgsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBpZDogJ2luc3VsYXRpb24nLFxuICAgICAgICAgIHRpdGxlOiAnQWVyb2dlbCBUaGVybWFsIFNoaWVsZGluZycsXG4gICAgICAgICAgZGVzYzogJ0N1dHMgcmFkaWF0aXZlIGhlYXQgbG9zcyBieSAzNSUgZHVyaW5nIFx1MjIxMjg4XHUwMEIwQyBjcmF0ZXIgYmFzaW4gbmlnaHRzLicsXG4gICAgICAgICAgdHJhZGVvZmY6ICdcdTIyMTIzNSUgSGVhdCBMb3NzICB8ICBaZXJvIEFkZGVkIE1hc3MnLFxuICAgICAgICAgIHNlbGVjdGVkOiB1cGdyYWRlcy50aGVybWFsSW5zdWxhdGlvbixcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGlkOiAnZ2VhcmJveCcsXG4gICAgICAgICAgdGl0bGU6ICdQbGFuZXRhcnkgVG9ycXVlIEdlYXJib3gnLFxuICAgICAgICAgIGRlc2M6ICdCb29zdHMgd2hlZWwgZHJpdmUgdG9ycXVlIGJ5ICsxOCUgZm9yIHN0ZWVwIGNyYXRlciByaWRnZXMsIGJvdWxkZXJzLCBhbmQgd2luZCBzaGVhci4nLFxuICAgICAgICAgIHRyYWRlb2ZmOiAnKzE4JSBXaGVlbCBUb3JxdWUgIHwgIElkZWFsIGZvciBTdGFnZSAzJyxcbiAgICAgICAgICBzZWxlY3RlZDogdXBncmFkZXMudG9ycXVlR2VhcmJveCxcbiAgICAgICAgfSxcbiAgICAgIF07XG5cbiAgICAgIGZvciAoY29uc3QgYyBvZiBjYXJkcykge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9IGB1cGdyYWRlLW9wdCAke2Muc2VsZWN0ZWQgPyAnc2VsZWN0ZWQnIDogJyd9YDtcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8aDM+JHtjLnRpdGxlfTwvaDM+XG4gICAgICAgICAgPHA+JHtjLmRlc2N9PC9wPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidHJhZGVvZmYtdGFnXCI+JHtjLnRyYWRlb2ZmfTwvc3Bhbj5cbiAgICAgICAgYDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblNlbGVjdFVwZ3JhZGUoYy5pZCkpO1xuICAgICAgICB1cEVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dFbmRTY3JlZW4oXG4gICAgdmljdG9yeTogYm9vbGVhbixcbiAgICBzY29yZTogbnVtYmVyLFxuICAgIHN0YWdlSW5kZXg6IG51bWJlcixcbiAgICBmYWlsUmVhc29uOiBzdHJpbmcsXG4gICAgdXBncmFkZXM6IFJvdmVyVXBncmFkZXNcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZXllYnJvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtZXllYnJvdycpO1xuICAgIGNvbnN0IHRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VuZC10aXRsZScpO1xuICAgIGNvbnN0IGRlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5kLWRlc2MnKTtcbiAgICBjb25zdCBzdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdlbmQtc3RhdHMnKTtcbiAgICBjb25zdCByZXRyeUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnktc3RhZ2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgaWYgKGV5ZWJyb3cpIGV5ZWJyb3cudGV4dENvbnRlbnQgPSAnMy1TdGFnZSBDcmF0ZXIgQ2Fwc3RvbmUgQWNjb21wbGlzaGVkJztcbiAgICAgIGlmICh0aXRsZSkgdGl0bGUudGV4dENvbnRlbnQgPSAnTWlzc2lvbiBTdWNjZXNzJztcbiAgICAgIGlmIChkZXNjKSB7XG4gICAgICAgIGRlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdBbGwgdGhyZWUgTWFydGlhbiBnZW9sb2dpY2FsIHNwZWNpbWVucyBhbmFseXplZCEgWW91ciByb3ZlciBtYXN0ZXJlZCBjb3VwbGVkIHNsb3BlIHRvcnF1ZSwgc29sYXIgYnVkZ2V0aW5nLCBmcmVlemluZyBuaWdodCBzdXJ2aXZhbCwgYW5kIG9wdGljYWwgbGFzZXIgc3BlY3Ryb21ldHJ5Lic7XG4gICAgICB9XG4gICAgICBpZiAocmV0cnlCdG4pIHJldHJ5QnRuLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChleWVicm93KSBleWVicm93LnRleHRDb250ZW50ID0gYFN0YWdlICR7c3RhZ2VJbmRleCArIDF9IFRlbGVtZXRyeSBMb3N0YDtcbiAgICAgIGlmICh0aXRsZSkgdGl0bGUudGV4dENvbnRlbnQgPSAnTWlzc2lvbiBGYWlsZWQnO1xuICAgICAgaWYgKGRlc2MpIGRlc2MudGV4dENvbnRlbnQgPSBmYWlsUmVhc29uO1xuICAgICAgaWYgKHJldHJ5QnRuKSB7XG4gICAgICAgIHJldHJ5QnRuLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWJsb2NrJztcbiAgICAgICAgcmV0cnlCdG4udGV4dENvbnRlbnQgPSBgUmV0cnkgU3RhZ2UgJHtzdGFnZUluZGV4ICsgMX1gO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGF0cykge1xuICAgICAgc3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3Bhbj5NaXNzaW9uIFNjb3JlOiAke3Njb3JlfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4+U2VjdG9yIFJlYWNoZWQ6IFN0YWdlICR7c3RhZ2VJbmRleCArIDF9IC8gMzwvc3Bhbj5cbiAgICAgICAgPHNwYW4+Q2FwYWNpdG9yczogVGllciAke3VwZ3JhZGVzLmNhcGFjaXRvclRpZXJ9PC9zcGFuPlxuICAgICAgYDtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFBTSxrQkFBTixNQUFzQjtBQUFBLElBQ25CLE1BQTJCO0FBQUEsSUFDM0IsTUFBK0I7QUFBQSxJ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QUFBLElBQ25CLENBQUM7QUFFRCxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxhQUFhLFlBQVk7QUFBQSxNQUNsQztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLE9BQU8sSUFBSTtBQUNqQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsSUFBSSxDQUFDO0FBQ3BELGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5Qix1QkFBYSxlQUFlLElBQUk7QUFBQSxRQUNsQztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixxQkFBYSxVQUFVLElBQUk7QUFBQSxNQUM3QjtBQUFBLE1BQ0EsU0FBUztBQUNQLHFCQUFhLFVBQVUsS0FBSztBQUFBLE1BQzlCO0FBQUEsTUFDQSxlQUFlO0FBQ2IscUJBQWEsYUFBYTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxZQUFZLFlBQW9CO0FBQzlCLHFCQUFhLFlBQVksVUFBVTtBQUFBLE1BQ3JDO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJyYXciLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
