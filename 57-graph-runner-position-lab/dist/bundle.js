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

  // ../tmp/pf-build-phaser-shim-hNQxcj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-hNQxcj/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/LabScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var LabAudioEngine = class {
    ctx = null;
    masterGain = null;
    humOsc = null;
    humGain = null;
    humFilter = null;
    glitchGain = null;
    glitchSource = null;
    bgm = null;
    unlocked = false;
    muted = false;
    unlock() {
      if (this.unlocked) {
        if (this.ctx && this.ctx.state === "suspended") {
          void this.ctx.resume();
        }
        if (this.bgm && this.bgm.paused && !this.muted) {
          void this.bgm.play().catch(() => {
          });
        }
        return;
      }
      this.unlocked = true;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.7;
          this.masterGain.connect(this.ctx.destination);
          this.humOsc = this.ctx.createOscillator();
          this.humOsc.type = "sawtooth";
          this.humOsc.frequency.value = 80;
          this.humFilter = this.ctx.createBiquadFilter();
          this.humFilter.type = "lowpass";
          this.humFilter.frequency.value = 260;
          this.humFilter.Q.value = 3;
          this.humGain = this.ctx.createGain();
          this.humGain.gain.value = 0;
          this.humOsc.connect(this.humFilter);
          this.humFilter.connect(this.humGain);
          this.humGain.connect(this.masterGain);
          this.humOsc.start();
          const bufferSize = this.ctx.sampleRate * 1.5;
          const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
          const output = noiseBuffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            output[i] = (Math.random() * 2 - 1) * (i % 19 === 0 ? 1 : 0.45);
          }
          this.glitchSource = this.ctx.createBufferSource();
          this.glitchSource.buffer = noiseBuffer;
          this.glitchSource.loop = true;
          const glitchFilter = this.ctx.createBiquadFilter();
          glitchFilter.type = "bandpass";
          glitchFilter.frequency.value = 1400;
          glitchFilter.Q.value = 1.4;
          this.glitchGain = this.ctx.createGain();
          this.glitchGain.gain.value = 0;
          this.glitchSource.connect(glitchFilter);
          glitchFilter.connect(this.glitchGain);
          this.glitchGain.connect(this.masterGain);
          this.glitchSource.start();
        }
      } catch {
      }
      try {
        this.bgm = new Audio("assets/audio/bgm_lab.mp3");
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : 0.34;
        if (!this.muted) {
          void this.bgm.play().catch(() => {
          });
        }
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.03);
      }
      if (this.bgm) {
        this.bgm.volume = muted ? 0 : 0.34;
        if (muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          void this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    updateContinuous(speedAbs, boostActive, glitchIntensity, playing) {
      if (!this.ctx || !this.humOsc || !this.humGain || !this.humFilter || !this.glitchGain) return;
      const now = this.ctx.currentTime;
      if (!playing || this.muted) {
        this.humGain.gain.setTargetAtTime(0, now, 0.06);
        this.glitchGain.gain.setTargetAtTime(0, now, 0.05);
        return;
      }
      const targetFreq = speedAbs < 0.05 ? 65 : 90 + speedAbs * 36 + (boostActive ? 85 : 0);
      const targetFilter = speedAbs < 0.05 ? 180 : 320 + speedAbs * 110 + (boostActive ? 400 : 0);
      const targetGain = speedAbs < 0.05 ? 0.012 : Math.min(0.11, 0.03 + speedAbs * 0.015 + (boostActive ? 0.025 : 0));
      this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.05);
      this.humFilter.frequency.setTargetAtTime(targetFilter, now, 0.05);
      this.humGain.gain.setTargetAtTime(targetGain, now, 0.05);
      const targetGlitch = glitchIntensity > 0.05 ? Math.min(0.14, glitchIntensity * 0.14) : 0;
      this.glitchGain.gain.setTargetAtTime(targetGlitch, now, 0.04);
    }
    playClick(pitch = 620) {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.35, now + 0.045);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    playVertexPulse() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [880, 1318.5];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.045;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.32);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 0.34);
      });
    }
    playBoostPickup() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [587.33, 880, 1174.66];
      notes.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const start = now + idx * 0.04;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.14, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 0.24);
      });
    }
    playBoostActivate() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.26);
      const filter = this.ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(400, now);
      filter.frequency.exponentialRampToValueAtTime(2400, now + 0.26);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.34);
    }
    playClearanceFanfare() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5, 1174.66];
      chord.forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        const start = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.55);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    }
    playFailTone() {
      if (!this.ctx || !this.masterGain || this.muted) return;
      const now = this.ctx.currentTime;
      const notes = [320, 240, 175];
      notes.forEach((freq, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sawtooth";
        const start = now + i * 0.11;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(start);
        osc.stop(start + 0.22);
      });
    }
  };

  // src/layout.ts
  function computeLayout(width, height) {
    const compact = height < 500 || width < 860;
    const isCoarse = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    const padX = compact ? 10 : 18;
    const padTop = compact ? 6 : 10;
    const padBottom = compact ? 6 : 10;
    const gap = compact ? 6 : 10;
    const hudH = compact ? 38 : 48;
    const hudLeft = compact ? Math.max(padX, 12) : padX;
    const hud = {
      x: hudLeft,
      y: padTop,
      w: width - hudLeft - padX,
      h: hudH
    };
    const controlsH = compact ? Math.max(54, Math.min(68, Math.round(height * 0.165))) : Math.max(76, Math.min(92, Math.round(height * 0.13)));
    const controls = {
      x: padX,
      y: height - padBottom - controlsH,
      w: width - padX * 2,
      h: controlsH
    };
    const midTop = hud.y + hud.h + gap;
    const midBottom = controls.y - gap;
    const midAvail = Math.max(160, midBottom - midTop);
    const hallwayH = Math.max(compact ? 84 : 128, Math.min(compact ? 116 : 184, Math.round(midAvail * 0.31)));
    const hallway = {
      x: padX,
      y: midTop,
      w: width - padX * 2,
      h: hallwayH
    };
    const trackInset = compact ? 42 : 68;
    const trackLeft = hallway.x + trackInset;
    const trackRight = hallway.x + hallway.w - trackInset;
    const trackY = hallway.y + hallway.h - (compact ? 24 : 34);
    const graphOuterY = hallway.y + hallway.h + gap;
    const graphOuterH = Math.max(100, midBottom - graphOuterY);
    const graphOuter = {
      x: padX,
      y: graphOuterY,
      w: width - padX * 2,
      h: graphOuterH
    };
    const plotPadL = compact ? 48 : 66;
    const plotPadR = compact ? 18 : 28;
    const plotPadT = compact ? 22 : 30;
    const plotPadB = compact ? 28 : 38;
    const graphPlot = {
      x: graphOuter.x + plotPadL,
      y: graphOuter.y + plotPadT,
      w: Math.max(120, graphOuter.w - plotPadL - plotPadR),
      h: Math.max(60, graphOuter.h - plotPadT - plotPadB)
    };
    const btnCount = 6;
    const btnGap = compact ? 6 : 10;
    const totalGap = btnGap * (btnCount - 1);
    const btnW = (controls.w - totalGap) / btnCount;
    const buttonRects = [];
    for (let i = 0; i < btnCount; i++) {
      buttonRects.push({
        x: controls.x + i * (btnW + btnGap),
        y: controls.y,
        w: btnW,
        h: controls.h
      });
    }
    return {
      width,
      height,
      compact,
      isCoarse,
      hud,
      hallway,
      trackLeft,
      trackRight,
      trackY,
      graphOuter,
      graphPlot,
      controls,
      buttonRects
    };
  }

  // src/levels.ts
  var TRACK_MIN_M = 0;
  var TRACK_MAX_M = 20;
  var THROTTLE_SPEEDS = {
    [-2]: -4,
    [-1]: -2,
    [0]: 0,
    [1]: 2,
    [2]: 4
  };
  var BOOST_MULTIPLIER = 1.5;
  var BOOST_DURATION = 2.6;
  var LEVELS = [
    {
      id: 1,
      code: "CLR-01",
      title: "CALIBRATION RUN",
      subtitle: "Match constant velocity & full stops",
      duration: 12,
      tolerance: 1.7,
      startBoostCharges: 0,
      showSlopeHints: true,
      waypoints: [
        { t: 0, x: 2, hint: "FWD SLOW (+2 m/s)" },
        { t: 4, x: 10, hint: "HOLD STILL (0 m/s)" },
        { t: 7, x: 10, hint: "FWD SLOW (+2 m/s)" },
        { t: 10, x: 16, hint: "HOLD STILL (0 m/s)" },
        { t: 12, x: 16 }
      ],
      boostSpawns: []
    },
    {
      id: 2,
      code: "CLR-02",
      title: "RETURN VECTOR",
      subtitle: "Fast climb, hold steady, then reverse",
      duration: 14,
      tolerance: 1.6,
      startBoostCharges: 0,
      showSlopeHints: true,
      waypoints: [
        { t: 0, x: 2, hint: "FWD FAST (+4 m/s)" },
        { t: 3, x: 14, hint: "HOLD STILL (0 m/s)" },
        { t: 6, x: 14, hint: "REV SLOW (-2 m/s)" },
        { t: 11, x: 4, hint: "HOLD STILL (0 m/s)" },
        { t: 14, x: 4 }
      ],
      boostSpawns: []
    },
    {
      id: 3,
      code: "CLR-03",
      title: "DUAL-SPEED ASCENT",
      subtitle: "Sharp gear shifts & fast reversal",
      duration: 14,
      tolerance: 1.55,
      startBoostCharges: 1,
      showSlopeHints: true,
      waypoints: [
        { t: 0, x: 2, hint: "FWD SLOW (+2)" },
        { t: 4, x: 10, hint: "FWD FAST (+4)" },
        { t: 6, x: 18, hint: "HOLD (0)" },
        { t: 8, x: 18, hint: "REV FAST (-4)" },
        { t: 11, x: 6, hint: "FWD SLOW (+2)" },
        { t: 14, x: 12 }
      ],
      boostSpawns: [
        { id: "b3_1", x: 8, tStart: 1, tEnd: 6 }
      ]
    },
    {
      id: 4,
      code: "CLR-04",
      title: "OVERDRIVE SURGE",
      subtitle: "Use Throttle Boost for steep +6 m/s slope",
      duration: 15,
      tolerance: 1.55,
      startBoostCharges: 1,
      showSlopeHints: true,
      waypoints: [
        { t: 0, x: 2, hint: "FWD SLOW (+2)" },
        { t: 2, x: 6, hint: "BOOST + FAST (+6)" },
        { t: 4, x: 18, hint: "HOLD (0)" },
        { t: 6, x: 18, hint: "REV SLOW (-2)" },
        { t: 10, x: 10, hint: "REV FAST (-4)" },
        { t: 12, x: 2, hint: "FWD SLOW (+2)" },
        { t: 15, x: 8 }
      ],
      boostSpawns: [
        { id: "b4_1", x: 5, tStart: 0.2, tEnd: 3.5 }
      ]
    },
    {
      id: 5,
      code: "CLR-05",
      title: "SAWTOOTH SCANNER",
      subtitle: "Abrupt reversals & boosted climbs",
      duration: 16,
      tolerance: 1.5,
      startBoostCharges: 1,
      showSlopeHints: false,
      waypoints: [
        { t: 0, x: 2 },
        { t: 2, x: 10 },
        { t: 4, x: 2 },
        { t: 6, x: 2 },
        { t: 8.5, x: 17 },
        { t: 10.5, x: 17 },
        { t: 13.5, x: 5 },
        { t: 16, x: 10 }
      ],
      boostSpawns: [
        { id: "b5_1", x: 6, tStart: 0.5, tEnd: 4.5 },
        { id: "b5_2", x: 4, tStart: 4, tEnd: 8 }
      ]
    },
    {
      id: 6,
      code: "CLR-06",
      title: "OMEGA PROTOCOL",
      subtitle: "Master security clearance gauntlet",
      duration: 18,
      tolerance: 1.45,
      startBoostCharges: 1,
      showSlopeHints: false,
      waypoints: [
        { t: 0, x: 10 },
        { t: 2, x: 2 },
        { t: 4, x: 2 },
        { t: 6.5, x: 17 },
        { t: 8.5, x: 13 },
        { t: 10.5, x: 13 },
        { t: 13, x: 3 },
        { t: 15.5, x: 18 },
        { t: 18, x: 10 }
      ],
      boostSpawns: [
        { id: "b6_1", x: 4, tStart: 0.8, tEnd: 5 },
        { id: "b6_2", x: 6, tStart: 10.5, tEnd: 14.5 }
      ]
    }
  ];
  function evaluateTargetPosition(level, t) {
    const pts = level.waypoints;
    if (t <= pts[0].t) return pts[0].x;
    const last = pts[pts.length - 1];
    if (t >= last.t) return last.x;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (t >= a.t && t <= b.t) {
        const span = b.t - a.t;
        if (span <= 0) return b.x;
        const frac = (t - a.t) / span;
        return a.x + (b.x - a.x) * frac;
      }
    }
    return last.x;
  }
  function evaluateTargetVelocity(level, t) {
    const pts = level.waypoints;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (t >= a.t && t < b.t) {
        const span = b.t - a.t;
        return span > 0 ? (b.x - a.x) / span : 0;
      }
    }
    return 0;
  }
  function getSegmentIndex(level, t) {
    const pts = level.waypoints;
    for (let i = 0; i < pts.length - 1; i++) {
      if (t >= pts[i].t && t < pts[i + 1].t) return i;
    }
    return Math.max(0, pts.length - 2);
  }
  function getRankForAccuracy(accuracy) {
    if (accuracy >= 94) return { rank: "S", color: "#00f5ff" };
    if (accuracy >= 85) return { rank: "A", color: "#4ade80" };
    if (accuracy >= 72) return { rank: "B", color: "#facc15" };
    if (accuracy >= 60) return { rank: "C", color: "#fb923c" };
    return { rank: "F", color: "#f43f5e" };
  }

  // src/platform.ts
  var STORAGE_KEY = "graph_runner_progress_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    unlockedLevel: 1,
    highScore: 0,
    bestAccuracy: {},
    bestRank: {}
  };
  async function loadProgress() {
    try {
      const pf = window.pillowfort?.storage;
      if (pf) {
        const data = await Promise.race([
          pf.get(STORAGE_KEY, DEFAULT_PROGRESS),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        if (data && typeof data.unlockedLevel === "number") {
          return {
            ...DEFAULT_PROGRESS,
            ...data,
            bestAccuracy: { ...data.bestAccuracy || {} },
            bestRank: { ...data.bestRank || {} }
          };
        }
      }
    } catch {
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          bestAccuracy: { ...parsed.bestAccuracy || {} },
          bestRank: { ...parsed.bestRank || {} }
        };
      }
    } catch {
    }
    const mem = memoryFallback.get(STORAGE_KEY);
    return mem ? { ...DEFAULT_PROGRESS, ...mem } : { ...DEFAULT_PROGRESS };
  }
  async function saveProgress(progress) {
    memoryFallback.set(STORAGE_KEY, progress);
    try {
      const pf = window.pillowfort?.storage;
      if (pf) {
        await pf.set(STORAGE_KEY, progress);
        return;
      }
    } catch {
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
    }
  }

  // src/scenes/LabScene.ts
  var CONTROL_BUTTONS = [
    { id: "rev_fast", tier: -2, label: "<< REV FAST", shortLabel: "<< REV", speedText: "-4.0 m/s", keyHint: "1 / Q", accent: 3718648 },
    { id: "rev_slow", tier: -1, label: "< REV SLOW", shortLabel: "< REV", speedText: "-2.0 m/s", keyHint: "2 / A", accent: 2282478 },
    { id: "stop", tier: 0, label: "\u25A0 STOP / HOLD", shortLabel: "\u25A0 STOP", speedText: "0.0 m/s", keyHint: "3 / S", accent: 9741240 },
    { id: "fwd_slow", tier: 1, label: "FWD SLOW >", shortLabel: "FWD >", speedText: "+2.0 m/s", keyHint: "4 / D", accent: 2282478 },
    { id: "fwd_fast", tier: 2, label: "FWD FAST >>", shortLabel: "FAST >>", speedText: "+4.0 m/s", keyHint: "5 / E", accent: 62975 },
    { id: "boost", isBoost: true, label: "\u26A1 BOOST", shortLabel: "\u26A1 BOOST", speedText: "1.5\xD7 SPD", keyHint: "SPACE", accent: 16760331 }
  ];
  var LabScene = class extends import_phaser.default.Scene {
    audio = new LabAudioEngine();
    layout;
    progress = {
      unlockedLevel: 1,
      highScore: 0,
      bestAccuracy: {},
      bestRank: {}
    };
    // Game state
    screen = "title";
    levelIndex = 0;
    level = LEVELS[0];
    simTime = 0;
    score = 0;
    runScore = 0;
    lives = 3;
    droidX = 2;
    droidVel = 0;
    wheelAngle = 0;
    latchedTier = 0;
    activeTier = 0;
    boostCharges = 0;
    boostTimer = 0;
    glitchIntensity = 0;
    onTrack = true;
    currentDeviation = 0;
    totalSamples = 0;
    onTrackSamples = 0;
    accuracy = 100;
    vertexHits = 0;
    vertexTotal = 0;
    checkedVertices = /* @__PURE__ */ new Set();
    trace = [];
    ripples = [];
    callouts = [];
    activeBoostSpawns = [];
    sampleAccum = 0;
    titleAnimTime = 0;
    paused = false;
    prevGamepadBoost = false;
    // Input keys
    keys;
    wasDirectionalHeld = false;
    // Display objects
    bgTile;
    hallwayBgMaskGfx;
    leftEmitter;
    rightEmitter;
    droidSprite;
    boostSprites = /* @__PURE__ */ new Map();
    frameGfx;
    hallwayGfx;
    graphGfx;
    glitchGfx;
    controlsGfx;
    overlayGfx;
    // Dynamic text pools / HUD text
    hudLeftText;
    hudAccText;
    hudTimeText;
    hudBoostText;
    hudScoreText;
    hudMuteText;
    hudResetText;
    hudMuteRect = { x: 0, y: 0, w: 0, h: 0 };
    hudResetRect = { x: 0, y: 0, w: 0, h: 0 };
    droidTagText;
    warningText;
    graphTitleText;
    yAxisLabel;
    xAxisLabel;
    axisTickTexts = [];
    trackTickTexts = [];
    hintTexts = [];
    controlLabelTexts = [];
    controlSubTexts = [];
    calloutTexts = [];
    // Overlay UI elements (title & end-of-level modals)
    overlayContainer;
    overlayHitRects = [];
    resizeHandler;
    constructor() {
      super({ key: "LabScene" });
    }
    preload() {
      this.load.image("lab_hallway", "assets/backgrounds/lab_hallway.png");
      this.load.image("droid", "assets/sprites/droid.png");
      this.load.image("laser_emitter", "assets/sprites/laser_emitter.png");
      this.load.image("boost_cell", "assets/sprites/boost_cell.png");
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.titleAnimTime = 0;
      this.overlayHitRects = [];
      this.boostSprites.clear();
      this.axisTickTexts = [];
      this.trackTickTexts = [];
      this.hintTexts = [];
      this.controlLabelTexts = [];
      this.controlSubTexts = [];
      this.calloutTexts = [];
      this.layout = computeLayout(this.scale.width, this.scale.height);
      void loadProgress().then((p) => {
        this.progress = p;
        if (this.screen === "title") {
          this.rebuildOverlay();
        }
      });
      this.bgTile = this.add.tileSprite(0, 0, this.layout.hallway.w, this.layout.hallway.h, "lab_hallway");
      this.bgTile.setOrigin(0, 0).setDepth(1).setAlpha(0.75);
      this.hallwayBgMaskGfx = this.add.graphics().setDepth(0);
      this.frameGfx = this.add.graphics().setDepth(2);
      this.hallwayGfx = this.add.graphics().setDepth(5);
      this.leftEmitter = this.add.image(0, 0, "laser_emitter").setOrigin(0.5, 1).setDepth(6);
      this.rightEmitter = this.add.image(0, 0, "laser_emitter").setOrigin(0.5, 1).setDepth(6);
      this.droidSprite = this.add.image(0, 0, "droid").setOrigin(0.5, 0.94).setDepth(8);
      this.graphGfx = this.add.graphics().setDepth(10);
      this.glitchGfx = this.add.graphics().setDepth(14);
      this.controlsGfx = this.add.graphics().setDepth(16);
      this.hudLeftText = this.add.text(0, 0, "", { fontFamily: "ChakraPetch", fontSize: "18px", color: "#00f5ff" }).setDepth(18).setOrigin(0, 0.5);
      this.hudAccText = this.add.text(0, 0, "", { fontFamily: "SpaceMono", fontSize: "15px", fontStyle: "bold", color: "#e2f8ff" }).setDepth(18).setOrigin(0.5, 0.5);
      this.hudTimeText = this.add.text(0, 0, "", { fontFamily: "SpaceMono", fontSize: "15px", fontStyle: "bold", color: "#38bdf8" }).setDepth(18).setOrigin(0.5, 0.5);
      this.hudBoostText = this.add.text(0, 0, "", { fontFamily: "SpaceMono", fontSize: "14px", fontStyle: "bold", color: "#ffbe0b" }).setDepth(18).setOrigin(0.5, 0.5);
      this.hudScoreText = this.add.text(0, 0, "", { fontFamily: "SpaceMono", fontSize: "15px", fontStyle: "bold", color: "#ffbe0b" }).setDepth(18).setOrigin(1, 0.5);
      this.hudMuteText = this.add.text(0, 0, "SFX ON", { fontFamily: "SpaceMono", fontSize: "12px", fontStyle: "bold", color: "#00f5ff" }).setDepth(18).setOrigin(0.5, 0.5);
      this.hudResetText = this.add.text(0, 0, "RETRY", { fontFamily: "SpaceMono", fontSize: "12px", fontStyle: "bold", color: "#94a3b8" }).setDepth(18).setOrigin(0.5, 0.5);
      this.droidTagText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#00f5ff",
        backgroundColor: "#061121cc",
        padding: { x: 5, y: 2 }
      }).setDepth(11).setOrigin(0.5, 1);
      this.graphTitleText = this.add.text(0, 0, "OSCILLOSCOPE // POSITION-TIME GRAPH", {
        fontFamily: "ChakraPetch",
        fontSize: "13px",
        color: "#67e8f9"
      }).setDepth(12).setOrigin(0, 0.5);
      this.yAxisLabel = this.add.text(0, 0, "POS (m)", { fontFamily: "SpaceMono", fontSize: "11px", fontStyle: "bold", color: "#7dd3fc" }).setDepth(12).setOrigin(0.5, 0.5).setAngle(-90);
      this.xAxisLabel = this.add.text(0, 0, "TIME (s)", { fontFamily: "SpaceMono", fontSize: "11px", fontStyle: "bold", color: "#7dd3fc" }).setDepth(12).setOrigin(0.5, 0.5);
      this.warningText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch",
        fontSize: "16px",
        color: "#ff3b7f",
        backgroundColor: "#1a0614dd",
        padding: { x: 12, y: 5 }
      }).setDepth(15).setOrigin(0.5, 0.5).setVisible(false);
      for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
        const lbl = this.add.text(0, 0, CONTROL_BUTTONS[i].label, {
          fontFamily: "ChakraPetch",
          fontSize: "15px",
          color: "#e0f7ff"
        }).setDepth(18).setOrigin(0.5, 0.5);
        const sub = this.add.text(0, 0, "", {
          fontFamily: "SpaceMono",
          fontSize: "11px",
          color: "#7dd3fc"
        }).setDepth(18).setOrigin(0.5, 0.5);
        this.controlLabelTexts.push(lbl);
        this.controlSubTexts.push(sub);
      }
      for (let i = 0; i < 6; i++) {
        const ct = this.add.text(0, 0, "", {
          fontFamily: "ChakraPetch",
          fontSize: "16px",
          color: "#00f5ff",
          stroke: "#04101f",
          strokeThickness: 4
        }).setDepth(19).setOrigin(0.5, 0.5).setVisible(false);
        this.calloutTexts.push(ct);
      }
      this.overlayGfx = this.add.graphics().setDepth(25);
      this.overlayContainer = this.add.container(0, 0).setDepth(26);
      const kb = this.input.keyboard;
      if (kb) {
        this.keys = {
          left: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          up: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          w: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          s: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          q: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
          e: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          one: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          two: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          three: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.THREE),
          four: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.FOUR),
          five: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.FIVE),
          space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          shift: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
          enter: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
          r: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R),
          m: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M)
        };
        kb.on("keydown", (ev) => {
          this.audio.unlock();
          if (ev.repeat) return;
          const code = ev.code;
          if (code === "KeyM") {
            this.audio.toggleMute();
            this.audio.playClick(520);
            this.updateHudTexts();
            return;
          }
          if (this.screen === "title") {
            if (code === "Space" || code === "Enter") {
              this.startLevel(this.levelIndex);
            }
            return;
          }
          if (this.screen === "levelclear" || this.screen === "gameover") {
            if (code === "Space" || code === "Enter") {
              if (this.screen === "levelclear" && this.levelIndex < LEVELS.length - 1) {
                this.startLevel(this.levelIndex + 1);
              } else {
                this.startLevel(this.levelIndex);
              }
            } else if (code === "KeyR") {
              this.startLevel(this.levelIndex);
            }
            return;
          }
          if (code === "KeyR") {
            this.startLevel(this.levelIndex);
            return;
          }
          if (code === "Digit1" || code === "KeyQ") this.setLatchedTier(-2);
          else if (code === "Digit2") this.setLatchedTier(-1);
          else if (code === "Digit3" || code === "KeyS" || code === "ArrowDown") this.setLatchedTier(0);
          else if (code === "Digit4") this.setLatchedTier(1);
          else if (code === "Digit5" || code === "KeyE") this.setLatchedTier(2);
          else if (code === "Space" || code === "ShiftLeft" || code === "ShiftRight") {
            this.triggerBoost();
          }
        });
      }
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlock();
        const px = pointer.x;
        const py = pointer.y;
        if (this.hitRect(px, py, this.hudMuteRect)) {
          this.audio.toggleMute();
          this.audio.playClick(520);
          this.updateHudTexts();
          return;
        }
        if (this.screen === "playing" && this.hitRect(px, py, this.hudResetRect)) {
          this.audio.playClick(460);
          this.startLevel(this.levelIndex);
          return;
        }
        if (this.screen !== "playing") {
          for (const item of this.overlayHitRects) {
            if (this.hitRect(px, py, item.rect)) {
              this.audio.playClick(760);
              item.action();
              return;
            }
          }
          return;
        }
        for (let i = 0; i < this.layout.buttonRects.length; i++) {
          if (this.hitRect(px, py, this.layout.buttonRects[i])) {
            const spec = CONTROL_BUTTONS[i];
            if (spec.isBoost) {
              this.triggerBoost();
            } else if (spec.tier !== void 0) {
              this.setLatchedTier(spec.tier);
            }
            return;
          }
        }
      });
      this.resizeHandler = (gameSize) => {
        this.layout = computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
        this.rebuildOverlay();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.audio.updateContinuous(0, false, 0, false);
      });
      this.prepareLevel(0, false);
      this.applyLayout();
      this.rebuildOverlay();
      this.registerGameHandle();
    }
    registerGameHandle() {
      window.game = {
        state: this.buildSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.renderFrame();
          this.syncSnapshot();
        },
        pause: () => {
          this.paused = true;
          this.audio.updateContinuous(0, false, 0, false);
        },
        resume: () => {
          this.paused = false;
        },
        startLevel: (idx) => {
          this.startLevel(idx ?? this.levelIndex);
        },
        setThrottle: (tier) => {
          this.setLatchedTier(tier);
        },
        triggerBoost: () => {
          this.triggerBoost();
        }
      };
    }
    buildSnapshot() {
      return {
        screen: this.screen,
        score: Math.round(this.score + this.runScore),
        lives: this.lives,
        level: this.level.id,
        levelTitle: this.level.title,
        time: Number(this.simTime.toFixed(2)),
        duration: this.level.duration,
        accuracy: Number(this.accuracy.toFixed(1)),
        glitchIntensity: Number(this.glitchIntensity.toFixed(2)),
        vertexHits: this.vertexHits,
        vertexTotal: this.vertexTotal,
        muted: this.audio.muted,
        player: {
          x: Number(this.droidX.toFixed(2)),
          velocity: Number(this.droidVel.toFixed(2)),
          throttleTier: this.activeTier,
          boostCharges: this.boostCharges,
          boostTimer: Number(this.boostTimer.toFixed(2)),
          onTrack: this.onTrack,
          deviation: Number(this.currentDeviation.toFixed(2))
        }
      };
    }
    syncSnapshot() {
      if (window.game) {
        window.game.state = this.buildSnapshot();
      }
    }
    startLevel(index) {
      this.audio.unlock();
      const clamped = import_phaser.default.Math.Clamp(index, 0, LEVELS.length - 1);
      this.prepareLevel(clamped, true);
      this.screen = "playing";
      this.rebuildOverlay();
      this.applyLayout();
      this.syncSnapshot();
    }
    prepareLevel(index, isLiveRun) {
      this.levelIndex = index;
      this.level = LEVELS[index];
      this.simTime = 0;
      this.runScore = 0;
      this.droidX = this.level.waypoints[0].x;
      this.droidVel = 0;
      this.wheelAngle = 0;
      this.latchedTier = 0;
      this.activeTier = 0;
      this.boostCharges = this.level.startBoostCharges;
      this.boostTimer = 0;
      this.glitchIntensity = 0;
      this.onTrack = true;
      this.currentDeviation = 0;
      this.totalSamples = 0;
      this.onTrackSamples = 0;
      this.accuracy = 100;
      this.vertexHits = 0;
      this.vertexTotal = Math.max(0, this.level.waypoints.length - 2);
      this.checkedVertices.clear();
      this.trace = [{ t: 0, x: this.droidX, onTrack: true }];
      this.ripples = [];
      this.callouts = [];
      this.sampleAccum = 0;
      this.wasDirectionalHeld = false;
      this.boostSprites.forEach((spr) => spr.destroy());
      this.boostSprites.clear();
      this.activeBoostSpawns = this.level.boostSpawns.map((b) => ({ ...b, collected: false }));
      for (const spawn of this.activeBoostSpawns) {
        const spr = this.add.image(0, 0, "boost_cell").setOrigin(0.5, 0.5).setDepth(7).setVisible(false);
        this.boostSprites.set(spawn.id, spr);
      }
      if (isLiveRun) {
        this.spawnCallout(
          `${this.level.code}: ${this.level.title}`,
          this.layout.width * 0.5,
          this.layout.graphPlot.y + this.layout.graphPlot.h * 0.5,
          "#00f5ff"
        );
      }
      this.rebuildTickTexts();
    }
    setLatchedTier(tier) {
      if (this.latchedTier !== tier) {
        this.latchedTier = tier;
        const pitch = tier === 0 ? 420 : 540 + tier * 70;
        this.audio.playClick(pitch);
      }
    }
    triggerBoost() {
      if (this.screen !== "playing") return;
      if (this.boostCharges <= 0 || this.boostTimer > 0.15) return;
      this.boostCharges -= 1;
      this.boostTimer = BOOST_DURATION;
      this.audio.playBoostActivate();
      if (this.activeTier === 0 && this.latchedTier === 0) {
        const targetV = evaluateTargetVelocity(this.level, this.simTime);
        this.latchedTier = targetV < -0.5 ? -2 : 2;
      }
      this.spawnCallout("THROTTLE BOOST 1.5\xD7!", this.meterToX(this.droidX), this.layout.trackY - 46, "#ffbe0b");
    }
    spawnCallout(text, x, y, color) {
      this.callouts.push({ text, x, y, color, age: 0, maxAge: 1.15 });
      if (this.callouts.length > 6) {
        this.callouts.shift();
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, Math.max(1e-3, delta / 1e3));
      this.stepSimulation(dt);
      this.renderFrame();
      this.syncSnapshot();
    }
    stepSimulation(dt) {
      if (this.screen === "title") {
        this.titleAnimTime += dt;
        const previewT = this.titleAnimTime % this.level.duration;
        const prevX = this.droidX;
        this.droidX = evaluateTargetPosition(this.level, previewT);
        this.droidVel = (this.droidX - prevX) / Math.max(1e-3, dt);
        this.wheelAngle += this.droidVel * dt * 2.4;
        this.audio.updateContinuous(0, false, 0, false);
        return;
      }
      if (this.screen !== "playing") {
        this.audio.updateContinuous(0, false, 0, false);
        return;
      }
      this.pollInputs();
      if (this.boostTimer > 0) {
        this.boostTimer = Math.max(0, this.boostTimer - dt);
      }
      const baseSpeed = THROTTLE_SPEEDS[this.activeTier];
      const mult = this.boostTimer > 0 ? BOOST_MULTIPLIER : 1;
      this.droidVel = baseSpeed * mult;
      this.droidX = import_phaser.default.Math.Clamp(this.droidX + this.droidVel * dt, TRACK_MIN_M, TRACK_MAX_M);
      this.wheelAngle += this.droidVel * dt * 2.6;
      const prevTime = this.simTime;
      this.simTime = Math.min(this.level.duration, this.simTime + dt);
      const targetX = evaluateTargetPosition(this.level, this.simTime);
      this.currentDeviation = Math.abs(this.droidX - targetX);
      this.onTrack = this.currentDeviation <= this.level.tolerance;
      this.totalSamples += 1;
      if (this.onTrack) {
        this.onTrackSamples += 1;
        const precisionFactor = Math.max(0.3, 1 - this.currentDeviation / this.level.tolerance);
        this.runScore += 65 * precisionFactor * dt;
      }
      this.accuracy = this.totalSamples > 0 ? this.onTrackSamples / this.totalSamples * 100 : 100;
      const targetGlitch = this.onTrack ? 0 : import_phaser.default.Math.Clamp((this.currentDeviation - this.level.tolerance) / 2.2 + 0.35, 0.35, 1);
      this.glitchIntensity = import_phaser.default.Math.Linear(this.glitchIntensity, targetGlitch, Math.min(1, dt * 10));
      this.sampleAccum += dt;
      if (this.sampleAccum >= 0.032 || this.simTime >= this.level.duration) {
        this.sampleAccum = 0;
        this.trace.push({ t: this.simTime, x: this.droidX, onTrack: this.onTrack });
      }
      for (let i = 1; i < this.level.waypoints.length - 1; i++) {
        if (this.checkedVertices.has(i)) continue;
        const wp = this.level.waypoints[i];
        if (prevTime < wp.t && this.simTime >= wp.t) {
          this.checkedVertices.add(i);
          const err = Math.abs(this.droidX - wp.x);
          if (err <= this.level.tolerance * 1.1) {
            this.vertexHits += 1;
            const bonus = err <= this.level.tolerance * 0.5 ? 200 : 120;
            this.runScore += bonus;
            this.ripples.push({ t: wp.t, x: wp.x, age: 0, maxAge: 0.95 });
            this.audio.playVertexPulse();
            const vx = this.timeToX(wp.t);
            const vy = this.meterToGraphY(wp.x);
            this.spawnCallout(err <= this.level.tolerance * 0.5 ? `+${bonus} PERFECT SYNC` : `+${bonus} SYNC`, vx, vy - 18, "#00f5ff");
          }
        }
      }
      for (const spawn of this.activeBoostSpawns) {
        if (spawn.collected) continue;
        if (this.simTime >= spawn.tStart && this.simTime <= spawn.tEnd) {
          if (Math.abs(this.droidX - spawn.x) <= 1.25) {
            spawn.collected = true;
            this.boostCharges += 1;
            this.runScore += 100;
            this.audio.playBoostPickup();
            this.spawnCallout("+1 BOOST CELL", this.meterToX(spawn.x), this.layout.trackY - 44, "#ffbe0b");
          }
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].maxAge) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        this.callouts[i].age += dt;
        if (this.callouts[i].age >= this.callouts[i].maxAge) {
          this.callouts.splice(i, 1);
        }
      }
      this.audio.updateContinuous(Math.abs(this.droidVel), this.boostTimer > 0, this.glitchIntensity, true);
      if (this.simTime >= this.level.duration) {
        this.finishLevel();
      }
    }
    pollInputs() {
      let dirOverride = null;
      if (this.keys) {
        const leftHeld = this.keys.left.isDown || this.keys.a.isDown;
        const rightHeld = this.keys.right.isDown || this.keys.d.isDown;
        const fastMod = this.keys.up.isDown || this.keys.w.isDown;
        if (leftHeld && !rightHeld) {
          dirOverride = fastMod ? -2 : -1;
          this.wasDirectionalHeld = true;
        } else if (rightHeld && !leftHeld) {
          dirOverride = fastMod ? 2 : 1;
          this.wasDirectionalHeld = true;
        } else if (this.wasDirectionalHeld) {
          this.wasDirectionalHeld = false;
          this.latchedTier = 0;
        }
      }
      if (typeof navigator !== "undefined" && typeof navigator.getGamepads === "function") {
        const pads = navigator.getGamepads();
        const pad = pads && pads[0];
        if (pad) {
          const ax = pad.axes[0] ?? 0;
          if (Math.abs(ax) > 0.22) {
            if (ax < -0.72) dirOverride = -2;
            else if (ax < -0.22) dirOverride = -1;
            else if (ax > 0.72) dirOverride = 2;
            else if (ax > 0.22) dirOverride = 1;
          }
          const boostBtn = Boolean(pad.buttons[0]?.pressed || pad.buttons[7]?.pressed);
          if (boostBtn && !this.prevGamepadBoost) {
            this.triggerBoost();
          }
          this.prevGamepadBoost = boostBtn;
          if (pad.buttons[1]?.pressed) {
            this.latchedTier = 0;
            dirOverride = 0;
          }
        }
      }
      this.activeTier = dirOverride !== null ? dirOverride : this.latchedTier;
    }
    finishLevel() {
      const passed = this.accuracy >= 60;
      this.audio.updateContinuous(0, false, 0, false);
      if (passed) {
        const accBonus = Math.round(this.accuracy * 8);
        this.runScore += accBonus;
        this.score += Math.round(this.runScore);
        this.runScore = 0;
        this.screen = "levelclear";
        this.audio.playClearanceFanfare();
        const { rank } = getRankForAccuracy(this.accuracy);
        const nextUnlock = Math.min(LEVELS.length, this.level.id + 1);
        if (nextUnlock > this.progress.unlockedLevel) {
          this.progress.unlockedLevel = nextUnlock;
        }
        if (this.score > this.progress.highScore) {
          this.progress.highScore = this.score;
        }
        const prevBest = this.progress.bestAccuracy[this.level.id] ?? 0;
        if (this.accuracy > prevBest) {
          this.progress.bestAccuracy[this.level.id] = Number(this.accuracy.toFixed(1));
          this.progress.bestRank[this.level.id] = rank;
        }
        void saveProgress(this.progress);
      } else {
        this.lives = Math.max(0, this.lives - 1);
        this.screen = "gameover";
        this.audio.playFailTone();
      }
      this.rebuildOverlay();
      this.syncSnapshot();
    }
    // Coordinate transforms
    meterToX(m) {
      const frac = (m - TRACK_MIN_M) / (TRACK_MAX_M - TRACK_MIN_M);
      return this.layout.trackLeft + frac * (this.layout.trackRight - this.layout.trackLeft);
    }
    timeToX(t) {
      const frac = import_phaser.default.Math.Clamp(t / this.level.duration, 0, 1);
      return this.layout.graphPlot.x + frac * this.layout.graphPlot.w;
    }
    meterToGraphY(m) {
      const frac = import_phaser.default.Math.Clamp((m - TRACK_MIN_M) / (TRACK_MAX_M - TRACK_MIN_M), 0, 1);
      return this.layout.graphPlot.y + this.layout.graphPlot.h * (1 - frac);
    }
    hitRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    }
    applyLayout() {
      const L = this.layout;
      this.bgTile.setPosition(L.hallway.x, L.hallway.y);
      this.bgTile.setSize(L.hallway.w, L.hallway.h);
      const tileScale = L.hallway.h / 1024;
      this.bgTile.setTileScale(tileScale, tileScale);
      const emitterH = Math.min(L.hallway.h * 0.72, L.compact ? 64 : 108);
      const emitterScale = emitterH / 256;
      this.leftEmitter.setPosition(L.trackLeft - (L.compact ? 14 : 22), L.trackY + 4).setScale(emitterScale);
      this.rightEmitter.setPosition(L.trackRight + (L.compact ? 14 : 22), L.trackY + 4).setScale(emitterScale);
      const droidH = Math.min(L.hallway.h * 0.48, L.compact ? 46 : 74);
      const droidScale = droidH / 256;
      this.droidSprite.setScale(droidScale);
      const hudMidY = L.hud.y + L.hud.h * 0.5;
      const fsTitle = L.compact ? "14px" : "18px";
      const fsStat = L.compact ? "13px" : "15px";
      this.hudLeftText.setFontSize(fsTitle).setPosition(L.hud.x + 12, hudMidY);
      this.hudAccText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.34 : 0.39), hudMidY);
      this.hudTimeText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.51 : 0.54), hudMidY);
      this.hudBoostText.setFontSize(fsStat).setPosition(L.hud.x + L.hud.w * (L.compact ? 0.67 : 0.68), hudMidY);
      const btnW = L.compact ? 58 : 70;
      const btnH = L.compact ? 28 : 32;
      this.hudMuteRect = { x: L.hud.x + L.hud.w - btnW - 8, y: hudMidY - btnH * 0.5, w: btnW, h: btnH };
      this.hudResetRect = { x: this.hudMuteRect.x - btnW - 8, y: hudMidY - btnH * 0.5, w: btnW, h: btnH };
      this.hudMuteText.setPosition(this.hudMuteRect.x + btnW * 0.5, hudMidY);
      this.hudResetText.setPosition(this.hudResetRect.x + btnW * 0.5, hudMidY);
      this.hudScoreText.setFontSize(fsStat).setPosition(this.hudResetRect.x - 12, hudMidY);
      this.graphTitleText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.graphPlot.x, L.graphOuter.y + (L.compact ? 11 : 15));
      this.yAxisLabel.setFontSize(L.compact ? "10px" : "12px").setPosition(L.graphOuter.x + (L.compact ? 13 : 17), L.graphPlot.y + L.graphPlot.h * 0.5);
      this.xAxisLabel.setFontSize(L.compact ? "10px" : "12px").setPosition(L.graphPlot.x + L.graphPlot.w * 0.5, L.graphOuter.y + L.graphOuter.h - (L.compact ? 9 : 12));
      this.warningText.setPosition(L.graphPlot.x + L.graphPlot.w * 0.5, L.graphPlot.y + 24);
      for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
        const r = L.buttonRects[i];
        const spec = CONTROL_BUTTONS[i];
        const lbl = this.controlLabelTexts[i];
        const sub = this.controlSubTexts[i];
        lbl.setText(L.compact ? spec.shortLabel : spec.label).setFontSize(L.compact ? "13px" : "15px").setPosition(r.x + r.w * 0.5, r.y + r.h * 0.36);
        sub.setFontSize(L.compact ? "10px" : "11px").setPosition(r.x + r.w * 0.5, r.y + r.h * 0.72);
      }
      this.rebuildTickTexts();
      this.updateHudTexts();
    }
    rebuildTickTexts() {
      this.axisTickTexts.forEach((t) => t.destroy());
      this.trackTickTexts.forEach((t) => t.destroy());
      this.hintTexts.forEach((t) => t.destroy());
      this.axisTickTexts = [];
      this.trackTickTexts = [];
      this.hintTexts = [];
      const L = this.layout;
      const tickStyle = { fontFamily: "SpaceMono", fontSize: L.compact ? "10px" : "11px", color: "#7dd3fc" };
      const meterStep = L.width < 680 ? 5 : 2;
      for (let m = TRACK_MIN_M; m <= TRACK_MAX_M; m += meterStep) {
        const tx = this.meterToX(m);
        const t = this.add.text(tx, L.trackY + (L.compact ? 11 : 15), `${m}m`, tickStyle).setDepth(7).setOrigin(0.5, 0.5);
        this.trackTickTexts.push(t);
      }
      for (let m = 0; m <= 20; m += 5) {
        const ty = this.meterToGraphY(m);
        const t = this.add.text(L.graphPlot.x - 8, ty, `${m}`, tickStyle).setDepth(12).setOrigin(1, 0.5);
        this.axisTickTexts.push(t);
      }
      const timeStep = this.level.duration > 14 && L.compact ? 3 : 2;
      for (let s = 0; s <= this.level.duration; s += timeStep) {
        const tx = this.timeToX(s);
        const t = this.add.text(tx, L.graphPlot.y + L.graphPlot.h + (L.compact ? 9 : 12), `${s}s`, tickStyle).setDepth(12).setOrigin(0.5, 0.5);
        this.axisTickTexts.push(t);
      }
      if (this.level.showSlopeHints && !L.compact) {
        const pts = this.level.waypoints;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          if (!a.hint) continue;
          const mx = (this.timeToX(a.t) + this.timeToX(b.t)) * 0.5;
          const my = (this.meterToGraphY(a.x) + this.meterToGraphY(b.x)) * 0.5;
          const offsetY = b.x >= a.x ? -18 : 18;
          const ht = this.add.text(mx, import_phaser.default.Math.Clamp(my + offsetY, L.graphPlot.y + 14, L.graphPlot.y + L.graphPlot.h - 14), a.hint, {
            fontFamily: "SpaceMono",
            fontSize: "10px",
            fontStyle: "bold",
            color: a.hint.includes("BOOST") ? "#ffbe0b" : "#a5f3fc",
            backgroundColor: "#071426bb",
            padding: { x: 4, y: 2 }
          }).setDepth(12).setOrigin(0.5, 0.5);
          this.hintTexts.push(ht);
        }
      }
    }
    updateHudTexts() {
      const L = this.layout;
      const titleShort = L.compact ? `${this.level.code}` : `${this.level.code} // ${this.level.title}`;
      this.hudLeftText.setText(titleShort);
      const accColor = this.accuracy >= 85 ? "#00f5ff" : this.accuracy >= 65 ? "#facc15" : "#fb7185";
      this.hudAccText.setText(`ACC ${this.accuracy.toFixed(1)}%`).setColor(accColor);
      const rem = Math.max(0, this.level.duration - this.simTime);
      this.hudTimeText.setText(`TIME ${rem.toFixed(1)}s`);
      if (this.boostTimer > 0) {
        this.hudBoostText.setText(`\u26A1 ${this.boostTimer.toFixed(1)}s`).setColor("#ffbe0b");
      } else {
        this.hudBoostText.setText(L.compact ? `\u26A1\xD7${this.boostCharges}` : `BOOST \xD7${this.boostCharges}`).setColor(this.boostCharges > 0 ? "#ffbe0b" : "#64748b");
      }
      const totalScore = Math.round(this.score + this.runScore);
      this.hudScoreText.setText(L.compact ? `${totalScore}` : `SCORE ${totalScore}`);
      this.hudMuteText.setText(this.audio.muted ? "MUTED" : "AUDIO").setColor(this.audio.muted ? "#fb7185" : "#00f5ff");
      this.hudResetText.setVisible(this.screen === "playing");
    }
    renderFrame() {
      const L = this.layout;
      this.updateHudTexts();
      this.frameGfx.clear();
      this.frameGfx.fillStyle(594724, 0.94);
      this.frameGfx.fillRoundedRect(L.hud.x, L.hud.y, L.hud.w, L.hud.h, 6);
      this.frameGfx.lineStyle(1.5, 959977, 0.55);
      this.frameGfx.strokeRoundedRect(L.hud.x, L.hud.y, L.hud.w, L.hud.h, 6);
      this.frameGfx.fillStyle(991800, 0.95);
      this.frameGfx.fillRoundedRect(this.hudMuteRect.x, this.hudMuteRect.y, this.hudMuteRect.w, this.hudMuteRect.h, 4);
      this.frameGfx.lineStyle(1, this.audio.muted ? 16478597 : 62975, 0.7);
      this.frameGfx.strokeRoundedRect(this.hudMuteRect.x, this.hudMuteRect.y, this.hudMuteRect.w, this.hudMuteRect.h, 4);
      if (this.screen === "playing") {
        this.frameGfx.fillStyle(991800, 0.95);
        this.frameGfx.fillRoundedRect(this.hudResetRect.x, this.hudResetRect.y, this.hudResetRect.w, this.hudResetRect.h, 4);
        this.frameGfx.lineStyle(1, 6583435, 0.7);
        this.frameGfx.strokeRoundedRect(this.hudResetRect.x, this.hudResetRect.y, this.hudResetRect.w, this.hudResetRect.h, 4);
      }
      this.frameGfx.lineStyle(1.5, 62975, 0.5);
      this.frameGfx.strokeRoundedRect(L.hallway.x, L.hallway.y, L.hallway.w, L.hallway.h, 6);
      this.frameGfx.fillStyle(396568, 0.97);
      this.frameGfx.fillRoundedRect(L.graphOuter.x, L.graphOuter.y, L.graphOuter.w, L.graphOuter.h, 6);
      this.frameGfx.lineStyle(1.5, 62975, 0.55);
      this.frameGfx.strokeRoundedRect(L.graphOuter.x, L.graphOuter.y, L.graphOuter.w, L.graphOuter.h, 6);
      this.renderHallway();
      this.renderOscilloscope();
      this.renderGlitchOverlay();
      this.renderControls();
      this.renderCallouts();
    }
    renderHallway() {
      const L = this.layout;
      const g = this.hallwayGfx;
      g.clear();
      g.fillStyle(330775, 0.42);
      g.fillRect(L.hallway.x, L.hallway.y, L.hallway.w, L.hallway.h);
      g.lineStyle(3, 1981023, 0.95);
      g.lineBetween(L.trackLeft, L.trackY, L.trackRight, L.trackY);
      g.lineStyle(1.5, 62975, 0.8);
      g.lineBetween(L.trackLeft, L.trackY - 1, L.trackRight, L.trackY - 1);
      for (let m = TRACK_MIN_M; m <= TRACK_MAX_M; m++) {
        const tx = this.meterToX(m);
        const isMajor = m % 2 === 0;
        g.lineStyle(isMajor ? 2 : 1, 62975, isMajor ? 0.85 : 0.35);
        g.lineBetween(tx, L.trackY - (isMajor ? 7 : 4), tx, L.trackY + (isMajor ? 6 : 3));
      }
      const pulse = 0.65 + 0.35 * Math.sin(this.time.now * 8e-3);
      const beamTop = L.hallway.y + 8;
      const leftX = L.trackLeft;
      const rightX = L.trackRight;
      g.lineStyle(6, 62975, 0.18 * pulse);
      g.lineBetween(leftX, beamTop, leftX, L.trackY);
      g.lineBetween(rightX, beamTop, rightX, L.trackY);
      g.lineStyle(2, 6809849, 0.85 * pulse);
      g.lineBetween(leftX, beamTop, leftX, L.trackY);
      g.lineBetween(rightX, beamTop, rightX, L.trackY);
      const evalT = this.screen === "title" ? this.titleAnimTime % this.level.duration : this.simTime;
      const targetM = evaluateTargetPosition(this.level, evalT);
      const targetX = this.meterToX(targetM);
      g.lineStyle(2, 62975, 0.35);
      g.lineBetween(targetX, L.hallway.y + 10, targetX, L.trackY);
      g.fillStyle(62975, 0.85);
      g.fillTriangle(targetX, L.trackY - 12, targetX - 6, L.trackY - 2, targetX + 6, L.trackY - 2);
      const cellSize = L.compact ? 26 : 38;
      for (const spawn of this.activeBoostSpawns) {
        const spr = this.boostSprites.get(spawn.id);
        if (!spr) continue;
        const visible = this.screen === "playing" && !spawn.collected && this.simTime >= spawn.tStart && this.simTime <= spawn.tEnd;
        spr.setVisible(visible);
        if (visible) {
          const bx = this.meterToX(spawn.x);
          const bob = Math.sin(this.time.now * 7e-3 + spawn.x) * 4;
          const by = L.trackY - cellSize * 0.72 + bob;
          spr.setPosition(bx, by).setScale(cellSize / 256);
          g.fillStyle(16760331, 0.22);
          g.fillCircle(bx, by, cellSize * 0.58);
        }
      }
      const dx = this.meterToX(this.droidX);
      const dy = L.trackY;
      this.droidSprite.setPosition(dx, dy);
      const speedAbs = Math.abs(this.droidVel);
      if (speedAbs > 0.15) {
        const s = this.droidSprite.scaleX;
        const flameLen = (14 + speedAbs * 7.5 + (this.boostTimer > 0 ? 18 : 0)) * (L.compact ? 0.7 : 1);
        const flameH = (7 + speedAbs * 1.4) * (L.compact ? 0.7 : 1);
        const flameColor = this.boostTimer > 0 ? 16760331 : 62975;
        const flicker = 0.82 + 0.18 * Math.sin(this.time.now * 0.045);
        if (this.droidVel > 0) {
          const ex = dx - 165 * s;
          const ey = dy - 135 * s;
          g.fillStyle(flameColor, 0.35 * flicker);
          g.fillTriangle(ex, ey - flameH * 1.3, ex, ey + flameH * 1.3, ex - flameLen * 1.25 * flicker, ey);
          g.fillStyle(14745599, 0.9 * flicker);
          g.fillTriangle(ex, ey - flameH * 0.55, ex, ey + flameH * 0.55, ex - flameLen * 0.75 * flicker, ey);
        } else {
          const ex = dx + 140 * s;
          const ey = dy - 125 * s;
          g.fillStyle(3718648, 0.32 * flicker);
          g.fillTriangle(ex, ey - flameH * 1.1, ex, ey + flameH * 1.1, ex + flameLen * 1.1 * flicker, ey);
          g.fillStyle(14745599, 0.85 * flicker);
          g.fillTriangle(ex, ey - flameH * 0.5, ex, ey + flameH * 0.5, ex + flameLen * 0.65 * flicker, ey);
        }
      }
      const sc = this.droidSprite.scaleX;
      const wheelOffsets = [
        { ox: (150 - 256) * sc, oy: (205 - 240.6) * sc },
        { ox: (360 - 256) * sc, oy: (205 - 240.6) * sc }
      ];
      const rWheel = 26 * sc;
      g.lineStyle(2, 62975, 0.9);
      for (const w of wheelOffsets) {
        const wx = dx + w.ox;
        const wy = dy + w.oy;
        const cosA = Math.cos(this.wheelAngle);
        const sinA = Math.sin(this.wheelAngle);
        g.lineBetween(wx - cosA * rWheel, wy - sinA * rWheel, wx + cosA * rWheel, wy + sinA * rWheel);
        g.lineBetween(wx + sinA * rWheel, wy - cosA * rWheel, wx - sinA * rWheel, wy + cosA * rWheel);
      }
      const sign = this.droidVel > 0.05 ? "+" : "";
      this.droidTagText.setText(`${this.droidX.toFixed(1)}m | ${sign}${this.droidVel.toFixed(1)} m/s`).setColor(this.onTrack ? this.boostTimer > 0 ? "#ffbe0b" : "#00f5ff" : "#fb7185").setPosition(
        import_phaser.default.Math.Clamp(dx, L.hallway.x + 68, L.hallway.x + L.hallway.w - 68),
        dy - this.droidSprite.displayHeight - 6
      );
    }
    renderOscilloscope() {
      const L = this.layout;
      const p = L.graphPlot;
      const g = this.graphGfx;
      g.clear();
      g.fillStyle(264724, 0.96);
      g.fillRect(p.x, p.y, p.w, p.h);
      for (let m = 0; m <= 20; m += 2.5) {
        const y = this.meterToGraphY(m);
        const major = m % 5 === 0;
        g.lineStyle(1, 932444, major ? 0.65 : 0.28);
        g.lineBetween(p.x, y, p.x + p.w, y);
      }
      for (let s = 0; s <= this.level.duration; s += 1) {
        const x = this.timeToX(s);
        const major = s % 2 === 0;
        g.lineStyle(1, 932444, major ? 0.65 : 0.28);
        g.lineBetween(x, p.y, x, p.y + p.h);
      }
      g.lineStyle(1.5, 3718648, 0.75);
      g.lineBetween(p.x, p.y, p.x, p.y + p.h);
      g.lineBetween(p.x, p.y + p.h, p.x + p.w, p.y + p.h);
      const pts = this.level.waypoints;
      const tolPx = this.level.tolerance / (TRACK_MAX_M - TRACK_MIN_M) * p.h;
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = this.timeToX(pts[i].t);
        const y1 = this.meterToGraphY(pts[i].x);
        const x2 = this.timeToX(pts[i + 1].t);
        const y2 = this.meterToGraphY(pts[i + 1].x);
        const top1 = Math.max(p.y, y1 - tolPx);
        const bot1 = Math.min(p.y + p.h, y1 + tolPx);
        const top2 = Math.max(p.y, y2 - tolPx);
        const bot2 = Math.min(p.y + p.h, y2 + tolPx);
        g.fillStyle(62975, 0.085);
        g.beginPath();
        g.moveTo(x1, top1);
        g.lineTo(x2, top2);
        g.lineTo(x2, bot2);
        g.lineTo(x1, bot1);
        g.closePath();
        g.fillPath();
      }
      const activeSeg = this.screen === "playing" ? getSegmentIndex(this.level, this.simTime) : -1;
      for (let i = 0; i < pts.length - 1; i++) {
        const x1 = this.timeToX(pts[i].t);
        const y1 = this.meterToGraphY(pts[i].x);
        const x2 = this.timeToX(pts[i + 1].t);
        const y2 = this.meterToGraphY(pts[i + 1].x);
        const isCurrent = i === activeSeg;
        g.lineStyle(isCurrent ? 6 : 4, 959977, isCurrent ? 0.25 : 0.14);
        g.lineBetween(x1, y1, x2, y2);
        this.drawDashedLine(g, x1, y1, x2, y2, isCurrent ? 6809849 : 3718648, isCurrent ? 0.95 : 0.72, 10, 6);
      }
      for (let i = 0; i < pts.length; i++) {
        const vx = this.timeToX(pts[i].t);
        const vy = this.meterToGraphY(pts[i].x);
        const hit = this.checkedVertices.has(i);
        g.fillStyle(hit ? 62975 : 959977, hit ? 0.95 : 0.75);
        g.fillCircle(vx, vy, hit ? 5.5 : 4);
        g.lineStyle(1.5, 14745599, 0.85);
        g.strokeCircle(vx, vy, hit ? 5.5 : 4);
      }
      for (const rip of this.ripples) {
        const prog = rip.age / rip.maxAge;
        const rx = this.timeToX(rip.t);
        const ry = this.meterToGraphY(rip.x);
        const radius = 8 + prog * Math.min(p.w, p.h) * 0.55;
        const alpha = (1 - prog) * 0.85;
        g.lineStyle(3 * (1 - prog) + 1, 62975, alpha);
        g.strokeCircle(rx, ry, radius);
        g.lineStyle(1.5, 14745599, alpha * 0.65);
        g.strokeCircle(rx, ry, radius * 0.62);
      }
      if (this.screen !== "title" && this.trace.length > 1) {
        for (let i = 1; i < this.trace.length; i++) {
          const prev = this.trace[i - 1];
          const curr = this.trace[i];
          const x1 = this.timeToX(prev.t);
          const y1 = this.meterToGraphY(prev.x);
          const x2 = this.timeToX(curr.t);
          const y2 = this.meterToGraphY(curr.x);
          const beamColor = curr.onTrack ? 62975 : 16726911;
          const coreColor = curr.onTrack ? 14745599 : 16757708;
          g.lineStyle(7, beamColor, 0.24);
          g.lineBetween(x1, y1, x2, y2);
          g.lineStyle(3, beamColor, 0.95);
          g.lineBetween(x1, y1, x2, y2);
          g.lineStyle(1.2, coreColor, 0.95);
          g.lineBetween(x1, y1, x2, y2);
        }
        const curX = this.timeToX(this.simTime);
        const curY = this.meterToGraphY(this.droidX);
        g.lineStyle(1.5, this.onTrack ? 62975 : 16726911, 0.45);
        g.lineBetween(curX, p.y, curX, p.y + p.h);
        g.fillStyle(this.onTrack ? 62975 : 16726911, 0.3);
        g.fillCircle(curX, curY, 12);
        g.fillStyle(16777215, 1);
        g.fillCircle(curX, curY, 4.5);
      }
    }
    drawDashedLine(g, x1, y1, x2, y2, color, alpha, dashLen, gapLen) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.01) return;
      const ux = dx / dist;
      const uy = dy / dist;
      g.lineStyle(2, color, alpha);
      let d = 0;
      while (d < dist) {
        const segEnd = Math.min(dist, d + dashLen);
        g.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * segEnd, y1 + uy * segEnd);
        d += dashLen + gapLen;
      }
    }
    renderGlitchOverlay() {
      const g = this.glitchGfx;
      g.clear();
      if (this.screen !== "playing" || this.glitchIntensity < 0.06) {
        this.warningText.setVisible(false);
        return;
      }
      const p = this.layout.graphPlot;
      const intensity = this.glitchIntensity;
      g.lineStyle(3, 16726911, intensity * 0.85);
      g.strokeRect(p.x, p.y, p.w, p.h);
      const barCount = Math.floor(4 + intensity * 10);
      for (let i = 0; i < barCount; i++) {
        const by = p.y + Math.random() * p.h;
        const bh = 2 + Math.random() * (6 * intensity);
        const bx = p.x + Math.random() * (p.w * 0.25);
        const bw = p.w * (0.35 + Math.random() * 0.65);
        const col = i % 2 === 0 ? 16726911 : 62975;
        g.fillStyle(col, 0.14 * intensity);
        g.fillRect(bx, by, Math.min(bw, p.x + p.w - bx), bh);
      }
      g.fillStyle(16719446, 0.06 * intensity);
      g.fillRect(p.x, p.y, p.w, p.h);
      const targetX = evaluateTargetPosition(this.level, this.simTime);
      const dirHint = this.droidX < targetX ? "MOVE FORWARD \u25B6" : "\u25C0 REVERSE / SLOW";
      this.warningText.setText(`\u26A0 SIGNAL DEVIATION \u2014 ${dirHint}`).setAlpha(0.7 + 0.3 * Math.sin(this.time.now * 0.02)).setVisible(true);
    }
    renderControls() {
      const L = this.layout;
      const g = this.controlsGfx;
      g.clear();
      for (let i = 0; i < CONTROL_BUTTONS.length; i++) {
        const r = L.buttonRects[i];
        const spec = CONTROL_BUTTONS[i];
        const isActive = spec.isBoost ? this.boostTimer > 0 : this.activeTier === spec.tier;
        const boostReady = spec.isBoost && this.boostCharges > 0;
        const fillCol = isActive ? spec.accent : 726826;
        const fillAlpha = isActive ? 0.28 : 0.94;
        g.fillStyle(fillCol, fillAlpha);
        g.fillRoundedRect(r.x, r.y, r.w, r.h, 7);
        const borderCol = isActive ? spec.accent : boostReady ? 16760331 : 1981023;
        const borderW = isActive ? 2.5 : boostReady ? 2 : 1.5;
        g.lineStyle(borderW, borderCol, isActive || boostReady ? 0.95 : 0.8);
        g.strokeRoundedRect(r.x, r.y, r.w, r.h, 7);
        if (isActive) {
          g.fillStyle(spec.accent, 0.95);
          g.fillRoundedRect(r.x + 8, r.y + 4, r.w - 16, 3.5, 2);
        }
        if (spec.isBoost && this.boostTimer > 0) {
          const frac = this.boostTimer / BOOST_DURATION;
          g.fillStyle(16760331, 0.38);
          g.fillRoundedRect(r.x + 3, r.y + r.h - 9, (r.w - 6) * frac, 6, 3);
        }
        const lbl = this.controlLabelTexts[i];
        const sub = this.controlSubTexts[i];
        if (spec.isBoost) {
          lbl.setColor(this.boostTimer > 0 ? "#ffffff" : boostReady ? "#ffbe0b" : "#64748b");
          const subStr = this.boostTimer > 0 ? `ACTIVE ${this.boostTimer.toFixed(1)}s` : L.isCoarse ? `CHARGES: ${this.boostCharges}` : `\xD7${this.boostCharges} [${spec.keyHint}]`;
          sub.setText(subStr).setColor(boostReady || this.boostTimer > 0 ? "#fde68a" : "#475569");
        } else {
          lbl.setColor(isActive ? "#ffffff" : "#bae6fd");
          const subStr = L.isCoarse || L.compact ? spec.speedText : `${spec.speedText} [${spec.keyHint}]`;
          sub.setText(subStr).setColor(isActive ? "#e0ffff" : "#64748b");
        }
      }
    }
    renderCallouts() {
      for (let i = 0; i < this.calloutTexts.length; i++) {
        const ct = this.calloutTexts[i];
        const c = this.callouts[i];
        if (!c) {
          ct.setVisible(false);
          continue;
        }
        const prog = c.age / c.maxAge;
        ct.setText(c.text).setColor(c.color).setPosition(c.x, c.y - prog * 28).setAlpha(1 - prog * prog).setVisible(true);
      }
    }
    rebuildOverlay() {
      this.overlayGfx.clear();
      this.overlayContainer.removeAll(true);
      this.overlayHitRects = [];
      if (this.screen === "playing") return;
      const L = this.layout;
      const cx = L.width * 0.5;
      const cy = L.height * 0.5;
      this.overlayGfx.fillStyle(264724, 0.72);
      this.overlayGfx.fillRect(0, 0, L.width, L.height);
      const cardW = Math.min(L.width - 28, L.compact ? 560 : 640);
      const cardH = Math.min(L.height - 24, L.compact ? 310 : 410);
      const cardX = cx - cardW * 0.5;
      const cardY = cy - cardH * 0.5;
      this.overlayGfx.fillStyle(529188, 0.96);
      this.overlayGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 10);
      this.overlayGfx.lineStyle(2, 62975, 0.8);
      this.overlayGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 10);
      const bLen = 18;
      this.overlayGfx.lineStyle(3.5, 6809849, 1);
      this.overlayGfx.lineBetween(cardX - 2, cardY + bLen, cardX - 2, cardY - 2);
      this.overlayGfx.lineBetween(cardX - 2, cardY - 2, cardX + bLen, cardY - 2);
      this.overlayGfx.lineBetween(cardX + cardW - bLen, cardY - 2, cardX + cardW + 2, cardY - 2);
      this.overlayGfx.lineBetween(cardX + cardW + 2, cardY - 2, cardX + cardW + 2, cardY + bLen);
      this.overlayGfx.lineBetween(cardX - 2, cardY + cardH - bLen, cardX - 2, cardY + cardH + 2);
      this.overlayGfx.lineBetween(cardX - 2, cardY + cardH + 2, cardX + bLen, cardY + cardH + 2);
      this.overlayGfx.lineBetween(cardX + cardW - bLen, cardY + cardH + 2, cardX + cardW + 2, cardY + cardH + 2);
      this.overlayGfx.lineBetween(cardX + cardW + 2, cardY + cardH + 2, cardX + cardW + 2, cardY + cardH - bLen);
      if (this.screen === "title") {
        this.buildTitleModal(cardX, cardY, cardW, cardH);
      } else {
        this.buildResultModal(cardX, cardY, cardW, cardH);
      }
    }
    buildTitleModal(x, y, w, h) {
      const cx = x + w * 0.5;
      const compact = this.layout.compact;
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 26 : 38), "SECURITY SCANNER CALIBRATION", {
          fontFamily: "SpaceMono",
          fontSize: compact ? "11px" : "12px",
          fontStyle: "bold",
          color: "#38bdf8"
        }).setOrigin(0.5)
      );
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 56 : 78), "GRAPH RUNNER", {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "30px" : "44px",
          color: "#00f5ff"
        }).setOrigin(0.5)
      );
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 82 : 114), "POSITION-TIME LAB", {
          fontFamily: "SpaceMono",
          fontSize: compact ? "13px" : "16px",
          fontStyle: "bold",
          color: "#e0f7ff"
        }).setOrigin(0.5)
      );
      const rules = compact ? "UP SLOPE = FORWARD  \u2022  FLAT = STOP (0)  \u2022  DOWN = REVERSE" : "Pilot the wheeled droid along the 0m\u201320m laser hallway to match\nthe target Position-Time graph. Steep = Fast/Boost \u2022 Flat = Stop \u2022 Down = Reverse";
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 114 : 164), rules, {
          fontFamily: "SpaceMono",
          fontSize: compact ? "11px" : "13px",
          color: "#bae6fd",
          align: "center",
          lineSpacing: 4
        }).setOrigin(0.5)
      );
      const ctrlCopy = this.layout.isCoarse ? "TAP THROTTLE BUTTONS BELOW TO MATCH SLOPES" : "KEYS: A/D or ARROWS (+W/UP FAST) \u2022 1-5 GEARS \u2022 SPACE BOOST \u2022 OR CLICK DECK";
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 140 : 210), ctrlCopy, {
          fontFamily: "SpaceMono",
          fontSize: compact ? "10px" : "11px",
          color: "#7dd3fc",
          align: "center"
        }).setOrigin(0.5)
      );
      const pillY = y + (compact ? 182 : 264);
      const pillW = compact ? 74 : 84;
      const pillH = compact ? 36 : 42;
      const pillGap = compact ? 8 : 10;
      const totalW = LEVELS.length * pillW + (LEVELS.length - 1) * pillGap;
      const startX = cx - totalW * 0.5;
      for (let i = 0; i < LEVELS.length; i++) {
        const lv = LEVELS[i];
        const px = startX + i * (pillW + pillGap);
        const selected = i === this.levelIndex;
        const unlocked = lv.id <= this.progress.unlockedLevel;
        const bestRank = this.progress.bestRank[lv.id];
        const rect = { x: px, y: pillY - pillH * 0.5, w: pillW, h: pillH };
        this.overlayGfx.fillStyle(selected ? 62975 : unlocked ? 991800 : 594207, selected ? 0.25 : 0.92);
        this.overlayGfx.fillRoundedRect(rect.x, rect.y, rect.w, rect.h, 5);
        this.overlayGfx.lineStyle(selected ? 2 : 1.2, selected ? 62975 : unlocked ? 3718648 : 3359061, 0.9);
        this.overlayGfx.strokeRoundedRect(rect.x, rect.y, rect.w, rect.h, 5);
        const label = bestRank ? `${lv.code} [${bestRank}]` : lv.code;
        this.overlayContainer.add(
          this.add.text(px + pillW * 0.5, pillY, label, {
            fontFamily: "SpaceMono",
            fontSize: compact ? "10px" : "11px",
            fontStyle: "bold",
            color: selected ? "#ffffff" : unlocked ? "#7dd3fc" : "#475569"
          }).setOrigin(0.5)
        );
        this.overlayHitRects.push({
          rect,
          action: () => {
            this.prepareLevel(i, false);
            this.rebuildOverlay();
          }
        });
      }
      const btnW = compact ? 240 : 280;
      const btnH = compact ? 46 : 54;
      const btnRect = { x: cx - btnW * 0.5, y: y + h - btnH - (compact ? 18 : 26), w: btnW, h: btnH };
      this.overlayGfx.fillStyle(62975, 0.22);
      this.overlayGfx.fillRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 8);
      this.overlayGfx.lineStyle(2.5, 62975, 1);
      this.overlayGfx.strokeRoundedRect(btnRect.x, btnRect.y, btnRect.w, btnRect.h, 8);
      this.overlayContainer.add(
        this.add.text(cx, btnRect.y + btnRect.h * 0.5, `START ${this.level.code}`, {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "18px" : "22px",
          color: "#ffffff"
        }).setOrigin(0.5)
      );
      this.overlayHitRects.push({
        rect: btnRect,
        action: () => this.startLevel(this.levelIndex)
      });
    }
    buildResultModal(x, y, w, h) {
      const cx = x + w * 0.5;
      const compact = this.layout.compact;
      const cleared = this.screen === "levelclear";
      const { rank, color } = getRankForAccuracy(this.accuracy);
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 28 : 42), cleared ? "CLEARANCE UPGRADED" : "CALIBRATION FAILED", {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "26px" : "36px",
          color: cleared ? "#00f5ff" : "#fb7185"
        }).setOrigin(0.5)
      );
      this.overlayContainer.add(
        this.add.text(cx, y + (compact ? 56 : 78), `${this.level.code} \u2014 ${this.level.title}`, {
          fontFamily: "SpaceMono",
          fontSize: compact ? "12px" : "15px",
          fontStyle: "bold",
          color: "#bae6fd"
        }).setOrigin(0.5)
      );
      this.overlayContainer.add(
        this.add.text(cx - (compact ? 110 : 130), y + (compact ? 124 : 168), `RANK ${rank}`, {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "34px" : "48px",
          color
        }).setOrigin(0.5)
      );
      const statsLines = [
        `ACCURACY:     ${this.accuracy.toFixed(1)}%`,
        `VERTEX SYNC:  ${this.vertexHits} / ${this.vertexTotal}`,
        `TOTAL SCORE:  ${Math.round(this.score)}`,
        cleared ? `STATUS:       ACCESS GRANTED` : `STATUS:       NEED >= 60% ACC`
      ].join("\n");
      this.overlayContainer.add(
        this.add.text(cx + (compact ? 46 : 62), y + (compact ? 124 : 168), statsLines, {
          fontFamily: "SpaceMono",
          fontSize: compact ? "12px" : "15px",
          color: "#e0f7ff",
          lineSpacing: compact ? 5 : 8
        }).setOrigin(0.5)
      );
      const btnY = y + h - (compact ? 58 : 74);
      const btnH = compact ? 44 : 50;
      const primaryW = compact ? 200 : 230;
      const secW = compact ? 110 : 130;
      const gap = 14;
      const hasNext = cleared && this.levelIndex < LEVELS.length - 1;
      const totalBtnsW = primaryW + secW + gap;
      const leftX = cx - totalBtnsW * 0.5;
      const primaryRect = { x: leftX, y: btnY, w: primaryW, h: btnH };
      this.overlayGfx.fillStyle(cleared ? 62975 : 16478597, 0.24);
      this.overlayGfx.fillRoundedRect(primaryRect.x, primaryRect.y, primaryRect.w, primaryRect.h, 8);
      this.overlayGfx.lineStyle(2.2, cleared ? 62975 : 16478597, 1);
      this.overlayGfx.strokeRoundedRect(primaryRect.x, primaryRect.y, primaryRect.w, primaryRect.h, 8);
      this.overlayContainer.add(
        this.add.text(
          primaryRect.x + primaryRect.w * 0.5,
          primaryRect.y + primaryRect.h * 0.5,
          hasNext ? `NEXT: ${LEVELS[this.levelIndex + 1].code}` : cleared ? "PLAY AGAIN" : "RETRY SECTOR",
          { fontFamily: "ChakraPetch", fontSize: compact ? "16px" : "19px", color: "#ffffff" }
        ).setOrigin(0.5)
      );
      this.overlayHitRects.push({
        rect: primaryRect,
        action: () => {
          if (hasNext) {
            this.startLevel(this.levelIndex + 1);
          } else {
            this.startLevel(cleared ? 0 : this.levelIndex);
          }
        }
      });
      const secRect = { x: leftX + primaryW + gap, y: btnY, w: secW, h: btnH };
      this.overlayGfx.fillStyle(991800, 0.95);
      this.overlayGfx.fillRoundedRect(secRect.x, secRect.y, secRect.w, secRect.h, 8);
      this.overlayGfx.lineStyle(1.5, 3718648, 0.85);
      this.overlayGfx.strokeRoundedRect(secRect.x, secRect.y, secRect.w, secRect.h, 8);
      this.overlayContainer.add(
        this.add.text(secRect.x + secRect.w * 0.5, secRect.y + secRect.h * 0.5, "SECTORS", {
          fontFamily: "ChakraPetch",
          fontSize: compact ? "15px" : "18px",
          color: "#7dd3fc"
        }).setOrigin(0.5)
      );
      this.overlayHitRects.push({
        rect: secRect,
        action: () => {
          this.screen = "title";
          this.prepareLevel(this.levelIndex, false);
          this.rebuildOverlay();
          this.syncSnapshot();
        }
      });
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    try {
      if (document.fonts) {
        await Promise.race([
          Promise.all([
            document.fonts.load("700 32px ChakraPetch"),
            document.fonts.load("400 16px ChakraPetch"),
            document.fonts.load("400 16px SpaceMono"),
            document.fonts.load("700 16px SpaceMono"),
            document.fonts.ready
          ]),
          new Promise((resolve) => setTimeout(resolve, 800))
        ]);
      }
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#060d18",
      width: window.innerWidth,
      height: window.innerHeight,
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [LabScene]
    };
    new import_phaser2.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWhOUXhjai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTGFiU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9sYXlvdXQudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTGFiU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MYWJTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXMgeyBfcmVuZGVyT3B0aW9ucz86IHsgd3JhcEZyYW1lPzogYm9vbGVhbiB9IH0gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXMge1xuICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgZnJhbWU/OiB7XG4gICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM/OiBudW1iZXI7IHdyYXBUPzogbnVtYmVyIH0gfTtcbiAgICAgIHUwPzogbnVtYmVyO1xuICAgICAgdjA/OiBudW1iZXI7XG4gICAgICB1MT86IG51bWJlcjtcbiAgICAgIHYxPzogbnVtYmVyO1xuICAgIH07XG4gICAgdXZNYXRyaXg/OiB7IHF1YWQ6IG51bWJlcltdIH07XG4gIH0gfCB1bmRlZmluZWQ7XG5cbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgfHwgIXRleHR1cmVyLnJ1bikgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZj8udTAgPT09IDAgJiZcbiAgICAgIGY/LnYwID09PSAxICYmXG4gICAgICBmPy51MSA9PT0gMSAmJlxuICAgICAgZj8udjEgPT09IDA7XG4gICAgaWYgKHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucykge1xuICAgICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICB9XG4gICAgaWYgKGh3UmVwZWF0ICYmIHRoaXMudXZNYXRyaXgpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFYWdlcmx5IGxvYWQgb2ZmbGluZSBPRkwgZm9udHMgc28gQ2FudmFzIHRleHQgcmVuZGVycyB3aXRoIENoYWtyYVBldGNoICYgU3BhY2VNb25vXG4gIHRyeSB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzKSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLmFsbChbXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNzAwIDMycHggQ2hha3JhUGV0Y2gnKSxcbiAgICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc0MDAgMTZweCBDaGFrcmFQZXRjaCcpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxNnB4IFNwYWNlTW9ubycpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzcwMCAxNnB4IFNwYWNlTW9ubycpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBdKSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgODAwKSksXG4gICAgICBdKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBGb250RmFjZVNldCBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYwZDE4JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAgIGdhbWUuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0sXG4gICAgc2NlbmU6IFtMYWJTY2VuZV0sXG4gIH07XG5cbiAgbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IExhYkF1ZGlvRW5naW5lIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgY29tcHV0ZUxheW91dCwgTGFiTGF5b3V0LCBSZWN0IH0gZnJvbSAnLi4vbGF5b3V0JztcbmltcG9ydCB7XG4gIEJPT1NUX0RVUkFUSU9OLFxuICBCT09TVF9NVUxUSVBMSUVSLFxuICBldmFsdWF0ZVRhcmdldFBvc2l0aW9uLFxuICBldmFsdWF0ZVRhcmdldFZlbG9jaXR5LFxuICBnZXRSYW5rRm9yQWNjdXJhY3ksXG4gIGdldFNlZ21lbnRJbmRleCxcbiAgTEVWRUxTLFxuICBUSFJPVFRMRV9TUEVFRFMsXG4gIFRSQUNLX01BWF9NLFxuICBUUkFDS19NSU5fTSxcbn0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcywgc2F2ZVByb2dyZXNzIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQm9vc3RTcGF3bixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBTYXZlZFByb2dyZXNzLFxuICBTY3JlZW5TdGF0ZSxcbiAgVGhyb3R0bGVUaWVyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBUcmFjZVNhbXBsZSB7XG4gIHQ6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICBvblRyYWNrOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgUHVsc2VSaXBwbGUge1xuICB0OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdDYWxsb3V0IHtcbiAgdGV4dDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnV0dG9uU3BlYyB7XG4gIGlkOiBzdHJpbmc7XG4gIHRpZXI/OiBUaHJvdHRsZVRpZXI7XG4gIGlzQm9vc3Q/OiBib29sZWFuO1xuICBsYWJlbDogc3RyaW5nO1xuICBzaG9ydExhYmVsOiBzdHJpbmc7XG4gIHNwZWVkVGV4dDogc3RyaW5nO1xuICBrZXlIaW50OiBzdHJpbmc7XG4gIGFjY2VudDogbnVtYmVyO1xufVxuXG5jb25zdCBDT05UUk9MX0JVVFRPTlM6IEJ1dHRvblNwZWNbXSA9IFtcbiAgeyBpZDogJ3Jldl9mYXN0JywgdGllcjogLTIsIGxhYmVsOiAnPDwgUkVWIEZBU1QnLCBzaG9ydExhYmVsOiAnPDwgUkVWJywgc3BlZWRUZXh0OiAnLTQuMCBtL3MnLCBrZXlIaW50OiAnMSAvIFEnLCBhY2NlbnQ6IDB4MzhiZGY4IH0sXG4gIHsgaWQ6ICdyZXZfc2xvdycsIHRpZXI6IC0xLCBsYWJlbDogJzwgUkVWIFNMT1cnLCBzaG9ydExhYmVsOiAnPCBSRVYnLCBzcGVlZFRleHQ6ICctMi4wIG0vcycsIGtleUhpbnQ6ICcyIC8gQScsIGFjY2VudDogMHgyMmQzZWUgfSxcbiAgeyBpZDogJ3N0b3AnLCB0aWVyOiAwLCBsYWJlbDogJ1x1MjVBMCBTVE9QIC8gSE9MRCcsIHNob3J0TGFiZWw6ICdcdTI1QTAgU1RPUCcsIHNwZWVkVGV4dDogJzAuMCBtL3MnLCBrZXlIaW50OiAnMyAvIFMnLCBhY2NlbnQ6IDB4OTRhM2I4IH0sXG4gIHsgaWQ6ICdmd2Rfc2xvdycsIHRpZXI6IDEsIGxhYmVsOiAnRldEIFNMT1cgPicsIHNob3J0TGFiZWw6ICdGV0QgPicsIHNwZWVkVGV4dDogJysyLjAgbS9zJywga2V5SGludDogJzQgLyBEJywgYWNjZW50OiAweDIyZDNlZSB9LFxuICB7IGlkOiAnZndkX2Zhc3QnLCB0aWVyOiAyLCBsYWJlbDogJ0ZXRCBGQVNUID4+Jywgc2hvcnRMYWJlbDogJ0ZBU1QgPj4nLCBzcGVlZFRleHQ6ICcrNC4wIG0vcycsIGtleUhpbnQ6ICc1IC8gRScsIGFjY2VudDogMHgwMGY1ZmYgfSxcbiAgeyBpZDogJ2Jvb3N0JywgaXNCb29zdDogdHJ1ZSwgbGFiZWw6ICdcdTI2QTEgQk9PU1QnLCBzaG9ydExhYmVsOiAnXHUyNkExIEJPT1NUJywgc3BlZWRUZXh0OiAnMS41XHUwMEQ3IFNQRCcsIGtleUhpbnQ6ICdTUEFDRScsIGFjY2VudDogMHhmZmJlMGIgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBMYWJTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgTGFiQXVkaW9FbmdpbmUoKTtcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYWJMYXlvdXQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gICAgdW5sb2NrZWRMZXZlbDogMSxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgYmVzdEFjY3VyYWN5OiB7fSxcbiAgICBiZXN0UmFuazoge30sXG4gIH07XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsOiBMZXZlbENvbmZpZyA9IExFVkVMU1swXTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcnVuU2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBkcm9pZFggPSAyO1xuICBwcml2YXRlIGRyb2lkVmVsID0gMDtcbiAgcHJpdmF0ZSB3aGVlbEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBsYXRjaGVkVGllcjogVGhyb3R0bGVUaWVyID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVUaWVyOiBUaHJvdHRsZVRpZXIgPSAwO1xuICBwcml2YXRlIGJvb3N0Q2hhcmdlcyA9IDA7XG4gIHByaXZhdGUgYm9vc3RUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2xpdGNoSW50ZW5zaXR5ID0gMDtcbiAgcHJpdmF0ZSBvblRyYWNrID0gdHJ1ZTtcbiAgcHJpdmF0ZSBjdXJyZW50RGV2aWF0aW9uID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFNhbXBsZXMgPSAwO1xuICBwcml2YXRlIG9uVHJhY2tTYW1wbGVzID0gMDtcbiAgcHJpdmF0ZSBhY2N1cmFjeSA9IDEwMDtcbiAgcHJpdmF0ZSB2ZXJ0ZXhIaXRzID0gMDtcbiAgcHJpdmF0ZSB2ZXJ0ZXhUb3RhbCA9IDA7XG4gIHByaXZhdGUgY2hlY2tlZFZlcnRpY2VzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgdHJhY2U6IFRyYWNlU2FtcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSByaXBwbGVzOiBQdWxzZVJpcHBsZVtdID0gW107XG4gIHByaXZhdGUgY2FsbG91dHM6IEZsb2F0aW5nQ2FsbG91dFtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQm9vc3RTcGF3bnM6IEJvb3N0U3Bhd25bXSA9IFtdO1xuICBwcml2YXRlIHNhbXBsZUFjY3VtID0gMDtcbiAgcHJpdmF0ZSB0aXRsZUFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJvb3N0ID0gZmFsc2U7XG5cbiAgLy8gSW5wdXQga2V5c1xuICBwcml2YXRlIGtleXMhOiB7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB1cDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkb3duOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgcTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG9uZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB0d286IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgdGhyZWU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZm91cjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBmaXZlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNwYWNlOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNoaWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGVudGVyOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSB3YXNEaXJlY3Rpb25hbEhlbGQgPSBmYWxzZTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBoYWxsd2F5QmdNYXNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxlZnRFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0RW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkcm9pZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib29zdFNwcml0ZXM6IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4gPSBuZXcgTWFwKCk7XG5cbiAgcHJpdmF0ZSBmcmFtZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoYWxsd2F5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyYXBoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdsaXRjaEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb250cm9sc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIER5bmFtaWMgdGV4dCBwb29scyAvIEhVRCB0ZXh0XG4gIHByaXZhdGUgaHVkTGVmdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRBY2NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkVGltZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRCb29zdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRNdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFJlc2V0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZE11dGVSZWN0OiBSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAwLCBoOiAwIH07XG4gIHByaXZhdGUgaHVkUmVzZXRSZWN0OiBSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiAwLCBoOiAwIH07XG5cbiAgcHJpdmF0ZSBkcm9pZFRhZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3YXJuaW5nVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdyYXBoVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgeUF4aXNMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHhBeGlzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBheGlzVGlja1RleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdHJhY2tUaWNrVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBoaW50VGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBjb250cm9sTGFiZWxUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGNvbnRyb2xTdWJUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIC8vIE92ZXJsYXkgVUkgZWxlbWVudHMgKHRpdGxlICYgZW5kLW9mLWxldmVsIG1vZGFscylcbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVybGF5SGl0UmVjdHM6IEFycmF5PHsgcmVjdDogUmVjdDsgYWN0aW9uOiAoKSA9PiB2b2lkIH0+ID0gW107XG5cbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTGFiU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYWJfaGFsbHdheScsICdhc3NldHMvYmFja2dyb3VuZHMvbGFiX2hhbGx3YXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkcm9pZCcsICdhc3NldHMvc3ByaXRlcy9kcm9pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xhc2VyX2VtaXR0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvbGFzZXJfZW1pdHRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jvb3N0X2NlbGwnLCAnYXNzZXRzL3Nwcml0ZXMvYm9vc3RfY2VsbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy50aXRsZUFuaW1UaW1lID0gMDtcbiAgICB0aGlzLm92ZXJsYXlIaXRSZWN0cyA9IFtdO1xuICAgIHRoaXMuYm9vc3RTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5heGlzVGlja1RleHRzID0gW107XG4gICAgdGhpcy50cmFja1RpY2tUZXh0cyA9IFtdO1xuICAgIHRoaXMuaGludFRleHRzID0gW107XG4gICAgdGhpcy5jb250cm9sTGFiZWxUZXh0cyA9IFtdO1xuICAgIHRoaXMuY29udHJvbFN1YlRleHRzID0gW107XG4gICAgdGhpcy5jYWxsb3V0VGV4dHMgPSBbXTtcblxuICAgIHRoaXMubGF5b3V0ID0gY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBMb2FkIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIHZvaWQgbG9hZFByb2dyZXNzKCkudGhlbigocCkgPT4ge1xuICAgICAgdGhpcy5wcm9ncmVzcyA9IHA7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZCBoYWxsd2F5IGltYWdlIChtYXNrZWQgdG8gaGFsbHdheSBiYW5kKVxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLmxheW91dC5oYWxsd2F5LncsIHRoaXMubGF5b3V0LmhhbGx3YXkuaCwgJ2xhYl9oYWxsd2F5Jyk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDEpLnNldEFscGhhKDAuNzUpO1xuXG4gICAgdGhpcy5oYWxsd2F5QmdNYXNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEdyYXBoaWNzIGxheWVycyBpbiBjbGVhbiBkZXB0aCBvcmRlclxuICAgIHRoaXMuZnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuaGFsbHdheUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyBTcHJpdGVzIGluc2lkZSB0aGUgaGFsbHdheVxuICAgIHRoaXMubGVmdEVtaXR0ZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFzZXJfZW1pdHRlcicpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDYpO1xuICAgIHRoaXMucmlnaHRFbWl0dGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhc2VyX2VtaXR0ZXInKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmRyb2lkU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Ryb2lkJykuc2V0T3JpZ2luKDAuNSwgMC45NCkuc2V0RGVwdGgoOCk7XG5cbiAgICB0aGlzLmdyYXBoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5nbGl0Y2hHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmNvbnRyb2xzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG5cbiAgICAvLyBIVUQgVGV4dHNcbiAgICB0aGlzLmh1ZExlZnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsIGZvbnRTaXplOiAnMThweCcsIGNvbG9yOiAnIzAwZjVmZicgfSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZEFjY1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsIGZvbnRTaXplOiAnMTVweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNlMmY4ZmYnIH0pXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmh1ZFRpbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7IGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLCBmb250U2l6ZTogJzE1cHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjMzhiZGY4JyB9KVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5odWRCb29zdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHsgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsIGZvbnRTaXplOiAnMTRweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyNmZmJlMGInIH0pXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywgeyBmb250RmFtaWx5OiAnU3BhY2VNb25vJywgZm9udFNpemU6ICcxNXB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnI2ZmYmUwYicgfSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICB0aGlzLmh1ZE11dGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7IGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLCBmb250U2l6ZTogJzEycHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjMDBmNWZmJyB9KVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5odWRSZXNldFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JFVFJZJywgeyBmb250RmFtaWx5OiAnU3BhY2VNb25vJywgZm9udFNpemU6ICcxMnB4JywgZm9udFN0eWxlOiAnYm9sZCcsIGNvbG9yOiAnIzk0YTNiOCcgfSlcbiAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5kcm9pZFRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwMGY1ZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMDYxMTIxY2MnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICB0aGlzLmdyYXBoVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdPU0NJTExPU0NPUEUgLy8gUE9TSVRJT04tVElNRSBHUkFQSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNjdlOGY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnlBeGlzTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BPUyAobSknLCB7IGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLCBmb250U2l6ZTogJzExcHgnLCBmb250U3R5bGU6ICdib2xkJywgY29sb3I6ICcjN2RkM2ZjJyB9KVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbmdsZSgtOTApO1xuXG4gICAgdGhpcy54QXhpc0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUSU1FIChzKScsIHsgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsIGZvbnRTaXplOiAnMTFweCcsIGZvbnRTdHlsZTogJ2JvbGQnLCBjb2xvcjogJyM3ZGQzZmMnIH0pXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMud2FybmluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmYzYjdmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzFhMDYxNGRkJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMiwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgxNSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDb250cm9sIGJ1dHRvbiBsYWJlbHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENPTlRST0xfQlVUVE9OUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgQ09OVFJPTF9CVVRUT05TW2ldLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2UwZjdmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXREZXB0aCgxOClcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMuY29udHJvbExhYmVsVGV4dHMucHVzaChsYmwpO1xuICAgICAgdGhpcy5jb250cm9sU3ViVGV4dHMucHVzaChzdWIpO1xuICAgIH1cblxuICAgIC8vIENhbGxvdXQgdGV4dCBwb29sXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IGN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjMDBmNWZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjMDQxMDFmJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXREZXB0aCgxOSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jYWxsb3V0VGV4dHMucHVzaChjdCk7XG4gICAgfVxuXG4gICAgLy8gT3ZlcmxheSBsYXllciBmb3IgdGl0bGUgJiByZXN1bHRzXG4gICAgdGhpcy5vdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI2KTtcblxuICAgIC8vIEtleWJvYXJkIHNldHVwXG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmIChrYikge1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBsZWZ0OiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkxFRlQpLFxuICAgICAgICByaWdodDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICAgIHVwOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlVQKSxcbiAgICAgICAgZG93bjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5ET1dOKSxcbiAgICAgICAgYToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgICAgZDoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgdzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgczoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgcToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5RKSxcbiAgICAgICAgZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FKSxcbiAgICAgICAgb25lOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk9ORSksXG4gICAgICAgIHR3bzoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5UV08pLFxuICAgICAgICB0aHJlZToga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5USFJFRSksXG4gICAgICAgIGZvdXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRk9VUiksXG4gICAgICAgIGZpdmU6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRklWRSksXG4gICAgICAgIHNwYWNlOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgc2hpZnQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU0hJRlQpLFxuICAgICAgICBlbnRlcjoga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUiksXG4gICAgICAgIHI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUiksXG4gICAgICAgIG06IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSksXG4gICAgICB9O1xuXG4gICAgICBrYi5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAoZXYucmVwZWF0KSByZXR1cm47XG4gICAgICAgIGNvbnN0IGNvZGUgPSBldi5jb2RlO1xuXG4gICAgICAgIGlmIChjb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg1MjApO1xuICAgICAgICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBpZiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbGV2ZWxjbGVhcicgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICBpZiAoY29kZSA9PT0gJ1NwYWNlJyB8fCBjb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsZXZlbGNsZWFyJyAmJiB0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSkge1xuICAgICAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXlpbmcgc2hvcnRjdXRzXG4gICAgICAgIGlmIChjb2RlID09PSAnS2V5UicpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvZGUgPT09ICdEaWdpdDEnIHx8IGNvZGUgPT09ICdLZXlRJykgdGhpcy5zZXRMYXRjaGVkVGllcigtMik7XG4gICAgICAgIGVsc2UgaWYgKGNvZGUgPT09ICdEaWdpdDInKSB0aGlzLnNldExhdGNoZWRUaWVyKC0xKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0MycgfHwgY29kZSA9PT0gJ0tleVMnIHx8IGNvZGUgPT09ICdBcnJvd0Rvd24nKSB0aGlzLnNldExhdGNoZWRUaWVyKDApO1xuICAgICAgICBlbHNlIGlmIChjb2RlID09PSAnRGlnaXQ0JykgdGhpcy5zZXRMYXRjaGVkVGllcigxKTtcbiAgICAgICAgZWxzZSBpZiAoY29kZSA9PT0gJ0RpZ2l0NScgfHwgY29kZSA9PT0gJ0tleUUnKSB0aGlzLnNldExhdGNoZWRUaWVyKDIpO1xuICAgICAgICBlbHNlIGlmIChjb2RlID09PSAnU3BhY2UnIHx8IGNvZGUgPT09ICdTaGlmdExlZnQnIHx8IGNvZGUgPT09ICdTaGlmdFJpZ2h0Jykge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckJvb3N0KCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFBvaW50ZXIgaW5wdXQgZm9yIEhVRCBidXR0b25zLCB0aHJvdHRsZSBjb25zb2xlLCBhbmQgbW9kYWwgb3ZlcmxheXNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IHB4ID0gcG9pbnRlci54O1xuICAgICAgY29uc3QgcHkgPSBwb2ludGVyLnk7XG5cbiAgICAgIC8vIENoZWNrIEhVRCBNdXRlIC8gUmV0cnkgYnV0dG9uc1xuICAgICAgaWYgKHRoaXMuaGl0UmVjdChweCwgcHksIHRoaXMuaHVkTXV0ZVJlY3QpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg1MjApO1xuICAgICAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaGl0UmVjdChweCwgcHksIHRoaXMuaHVkUmVzZXRSZWN0KSkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg0NjApO1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBtb2RhbCBvdmVybGF5IGJ1dHRvbnMgZmlyc3RcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLm92ZXJsYXlIaXRSZWN0cykge1xuICAgICAgICAgIGlmICh0aGlzLmhpdFJlY3QocHgsIHB5LCBpdGVtLnJlY3QpKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayg3NjApO1xuICAgICAgICAgICAgaXRlbS5hY3Rpb24oKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayA2IHRocm90dGxlIGRlY2sgYnV0dG9uc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxheW91dC5idXR0b25SZWN0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAodGhpcy5oaXRSZWN0KHB4LCBweSwgdGhpcy5sYXlvdXQuYnV0dG9uUmVjdHNbaV0pKSB7XG4gICAgICAgICAgY29uc3Qgc3BlYyA9IENPTlRST0xfQlVUVE9OU1tpXTtcbiAgICAgICAgICBpZiAoc3BlYy5pc0Jvb3N0KSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJCb29zdCgpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc3BlYy50aWVyICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIHRoaXMuc2V0TGF0Y2hlZFRpZXIoc3BlYy50aWVyKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBoYW5kbGVyIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQgPSBjb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheSgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZUNvbnRpbnVvdXMoMCwgZmFsc2UsIDAsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEluaXRpYWxpemUgcHJldmlldyBzdGF0ZSBmb3IgTGV2ZWwgMSBvbiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnByZXBhcmVMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMucmVidWlsZE92ZXJsYXkoKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby51cGRhdGVDb250aW51b3VzKDAsIGZhbHNlLCAwLCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRMZXZlbDogKGlkeD86IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwoaWR4ID8/IHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICB9LFxuICAgICAgc2V0VGhyb3R0bGU6ICh0aWVyOiBUaHJvdHRsZVRpZXIpID0+IHtcbiAgICAgICAgdGhpcy5zZXRMYXRjaGVkVGllcih0aWVyKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyQm9vc3Q6ICgpID0+IHtcbiAgICAgICAgdGhpcy50cmlnZ2VyQm9vc3QoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogTWF0aC5yb3VuZCh0aGlzLnNjb3JlICsgdGhpcy5ydW5TY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGxldmVsOiB0aGlzLmxldmVsLmlkLFxuICAgICAgbGV2ZWxUaXRsZTogdGhpcy5sZXZlbC50aXRsZSxcbiAgICAgIHRpbWU6IE51bWJlcih0aGlzLnNpbVRpbWUudG9GaXhlZCgyKSksXG4gICAgICBkdXJhdGlvbjogdGhpcy5sZXZlbC5kdXJhdGlvbixcbiAgICAgIGFjY3VyYWN5OiBOdW1iZXIodGhpcy5hY2N1cmFjeS50b0ZpeGVkKDEpKSxcbiAgICAgIGdsaXRjaEludGVuc2l0eTogTnVtYmVyKHRoaXMuZ2xpdGNoSW50ZW5zaXR5LnRvRml4ZWQoMikpLFxuICAgICAgdmVydGV4SGl0czogdGhpcy52ZXJ0ZXhIaXRzLFxuICAgICAgdmVydGV4VG90YWw6IHRoaXMudmVydGV4VG90YWwsXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5tdXRlZCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBOdW1iZXIodGhpcy5kcm9pZFgudG9GaXhlZCgyKSksXG4gICAgICAgIHZlbG9jaXR5OiBOdW1iZXIodGhpcy5kcm9pZFZlbC50b0ZpeGVkKDIpKSxcbiAgICAgICAgdGhyb3R0bGVUaWVyOiB0aGlzLmFjdGl2ZVRpZXIsXG4gICAgICAgIGJvb3N0Q2hhcmdlczogdGhpcy5ib29zdENoYXJnZXMsXG4gICAgICAgIGJvb3N0VGltZXI6IE51bWJlcih0aGlzLmJvb3N0VGltZXIudG9GaXhlZCgyKSksXG4gICAgICAgIG9uVHJhY2s6IHRoaXMub25UcmFjayxcbiAgICAgICAgZGV2aWF0aW9uOiBOdW1iZXIodGhpcy5jdXJyZW50RGV2aWF0aW9uLnRvRml4ZWQoMikpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU25hcHNob3QoKTogdm9pZCB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHRoaXMuYnVpbGRTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMucHJlcGFyZUxldmVsKGNsYW1wZWQsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucmVidWlsZE92ZXJsYXkoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zeW5jU25hcHNob3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlcGFyZUxldmVsKGluZGV4OiBudW1iZXIsIGlzTGl2ZVJ1bjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGluZGV4O1xuICAgIHRoaXMubGV2ZWwgPSBMRVZFTFNbaW5kZXhdO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5ydW5TY29yZSA9IDA7XG4gICAgdGhpcy5kcm9pZFggPSB0aGlzLmxldmVsLndheXBvaW50c1swXS54O1xuICAgIHRoaXMuZHJvaWRWZWwgPSAwO1xuICAgIHRoaXMud2hlZWxBbmdsZSA9IDA7XG4gICAgdGhpcy5sYXRjaGVkVGllciA9IDA7XG4gICAgdGhpcy5hY3RpdmVUaWVyID0gMDtcbiAgICB0aGlzLmJvb3N0Q2hhcmdlcyA9IHRoaXMubGV2ZWwuc3RhcnRCb29zdENoYXJnZXM7XG4gICAgdGhpcy5ib29zdFRpbWVyID0gMDtcbiAgICB0aGlzLmdsaXRjaEludGVuc2l0eSA9IDA7XG4gICAgdGhpcy5vblRyYWNrID0gdHJ1ZTtcbiAgICB0aGlzLmN1cnJlbnREZXZpYXRpb24gPSAwO1xuICAgIHRoaXMudG90YWxTYW1wbGVzID0gMDtcbiAgICB0aGlzLm9uVHJhY2tTYW1wbGVzID0gMDtcbiAgICB0aGlzLmFjY3VyYWN5ID0gMTAwO1xuICAgIHRoaXMudmVydGV4SGl0cyA9IDA7XG4gICAgdGhpcy52ZXJ0ZXhUb3RhbCA9IE1hdGgubWF4KDAsIHRoaXMubGV2ZWwud2F5cG9pbnRzLmxlbmd0aCAtIDIpO1xuICAgIHRoaXMuY2hlY2tlZFZlcnRpY2VzLmNsZWFyKCk7XG4gICAgdGhpcy50cmFjZSA9IFt7IHQ6IDAsIHg6IHRoaXMuZHJvaWRYLCBvblRyYWNrOiB0cnVlIH1dO1xuICAgIHRoaXMucmlwcGxlcyA9IFtdO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnNhbXBsZUFjY3VtID0gMDtcbiAgICB0aGlzLndhc0RpcmVjdGlvbmFsSGVsZCA9IGZhbHNlO1xuXG4gICAgLy8gUmVzZXQgYm9vc3QgcGlja3VwIHNwYXduc1xuICAgIHRoaXMuYm9vc3RTcHJpdGVzLmZvckVhY2goKHNwcikgPT4gc3ByLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5ib29zdFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmFjdGl2ZUJvb3N0U3Bhd25zID0gdGhpcy5sZXZlbC5ib29zdFNwYXducy5tYXAoKGIpID0+ICh7IC4uLmIsIGNvbGxlY3RlZDogZmFsc2UgfSkpO1xuICAgIGZvciAoY29uc3Qgc3Bhd24gb2YgdGhpcy5hY3RpdmVCb29zdFNwYXducykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jvb3N0X2NlbGwnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDcpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5ib29zdFNwcml0ZXMuc2V0KHNwYXduLmlkLCBzcHIpO1xuICAgIH1cblxuICAgIGlmIChpc0xpdmVSdW4pIHtcbiAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KFxuICAgICAgICBgJHt0aGlzLmxldmVsLmNvZGV9OiAke3RoaXMubGV2ZWwudGl0bGV9YCxcbiAgICAgICAgdGhpcy5sYXlvdXQud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMubGF5b3V0LmdyYXBoUGxvdC55ICsgdGhpcy5sYXlvdXQuZ3JhcGhQbG90LmggKiAwLjUsXG4gICAgICAgICcjMDBmNWZmJyxcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMucmVidWlsZFRpY2tUZXh0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRMYXRjaGVkVGllcih0aWVyOiBUaHJvdHRsZVRpZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sYXRjaGVkVGllciAhPT0gdGllcikge1xuICAgICAgdGhpcy5sYXRjaGVkVGllciA9IHRpZXI7XG4gICAgICBjb25zdCBwaXRjaCA9IHRpZXIgPT09IDAgPyA0MjAgOiA1NDAgKyB0aWVyICogNzA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljayhwaXRjaCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQm9vc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5ib29zdENoYXJnZXMgPD0gMCB8fCB0aGlzLmJvb3N0VGltZXIgPiAwLjE1KSByZXR1cm47XG4gICAgdGhpcy5ib29zdENoYXJnZXMgLT0gMTtcbiAgICB0aGlzLmJvb3N0VGltZXIgPSBCT09TVF9EVVJBVElPTjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCb29zdEFjdGl2YXRlKCk7XG4gICAgLy8gSWYgY3VycmVudGx5IHN0b3BwZWQgd2hlbiBoaXR0aW5nIEJvb3N0LCBudWRnZSB0byBGb3J3YXJkIEZhc3QgYXV0b21hdGljYWxseSBmb3IgaW50dWl0aXZlIHN0ZWVwLWNsaW1iIGZlZWwhXG4gICAgaWYgKHRoaXMuYWN0aXZlVGllciA9PT0gMCAmJiB0aGlzLmxhdGNoZWRUaWVyID09PSAwKSB7XG4gICAgICBjb25zdCB0YXJnZXRWID0gZXZhbHVhdGVUYXJnZXRWZWxvY2l0eSh0aGlzLmxldmVsLCB0aGlzLnNpbVRpbWUpO1xuICAgICAgdGhpcy5sYXRjaGVkVGllciA9IHRhcmdldFYgPCAtMC41ID8gLTIgOiAyO1xuICAgIH1cbiAgICB0aGlzLnNwYXduQ2FsbG91dCgnVEhST1RUTEUgQk9PU1QgMS41XHUwMEQ3IScsIHRoaXMubWV0ZXJUb1godGhpcy5kcm9pZFgpLCB0aGlzLmxheW91dC50cmFja1kgLSA0NiwgJyNmZmJlMGInKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DYWxsb3V0KHRleHQ6IHN0cmluZywgeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxvdXRzLnB1c2goeyB0ZXh0LCB4LCB5LCBjb2xvciwgYWdlOiAwLCBtYXhBZ2U6IDEuMTUgfSk7XG4gICAgaWYgKHRoaXMuY2FsbG91dHMubGVuZ3RoID4gNikge1xuICAgICAgdGhpcy5jYWxsb3V0cy5zaGlmdCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIGRlbHRhIC8gMTAwMCkpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlQW5pbVRpbWUgKz0gZHQ7XG4gICAgICAvLyBHZW50bHkgYW5pbWF0ZSBkcm9pZCBvbiB0aXRsZSBzY3JlZW4gZm9sbG93aW5nIGxldmVsIDEgcHJldmlld1xuICAgICAgY29uc3QgcHJldmlld1QgPSB0aGlzLnRpdGxlQW5pbVRpbWUgJSB0aGlzLmxldmVsLmR1cmF0aW9uO1xuICAgICAgY29uc3QgcHJldlggPSB0aGlzLmRyb2lkWDtcbiAgICAgIHRoaXMuZHJvaWRYID0gZXZhbHVhdGVUYXJnZXRQb3NpdGlvbih0aGlzLmxldmVsLCBwcmV2aWV3VCk7XG4gICAgICB0aGlzLmRyb2lkVmVsID0gKHRoaXMuZHJvaWRYIC0gcHJldlgpIC8gTWF0aC5tYXgoMC4wMDEsIGR0KTtcbiAgICAgIHRoaXMud2hlZWxBbmdsZSArPSB0aGlzLmRyb2lkVmVsICogZHQgKiAyLjQ7XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZUNvbnRpbnVvdXMoMCwgZmFsc2UsIDAsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5hdWRpby51cGRhdGVDb250aW51b3VzKDAsIGZhbHNlLCAwLCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUmVhZCBjb250aW51b3VzIGtleWJvYXJkIC8gZ2FtZXBhZCBvdmVycmlkZVxuICAgIHRoaXMucG9sbElucHV0cygpO1xuXG4gICAgLy8gVXBkYXRlIGJvb3N0IHRpbWVyXG4gICAgaWYgKHRoaXMuYm9vc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYm9vc3RUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYm9vc3RUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBDb21wdXRlIHZlbG9jaXR5IGZyb20gYWN0aXZlIHRocm90dGxlIHRpZXIgKyBib29zdCBtdWx0aXBsaWVyXG4gICAgY29uc3QgYmFzZVNwZWVkID0gVEhST1RUTEVfU1BFRURTW3RoaXMuYWN0aXZlVGllcl07XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuYm9vc3RUaW1lciA+IDAgPyBCT09TVF9NVUxUSVBMSUVSIDogMS4wO1xuICAgIHRoaXMuZHJvaWRWZWwgPSBiYXNlU3BlZWQgKiBtdWx0O1xuXG4gICAgLy8gSW50ZWdyYXRlIGRyb2lkIHBvc2l0aW9uIGFsb25nIDBtLi4yMG0gbGFzZXIgaGFsbHdheVxuICAgIHRoaXMuZHJvaWRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5kcm9pZFggKyB0aGlzLmRyb2lkVmVsICogZHQsIFRSQUNLX01JTl9NLCBUUkFDS19NQVhfTSk7XG4gICAgdGhpcy53aGVlbEFuZ2xlICs9IHRoaXMuZHJvaWRWZWwgKiBkdCAqIDIuNjtcblxuICAgIC8vIEFkdmFuY2Ugb3NjaWxsb3Njb3BlIHRpbWVcbiAgICBjb25zdCBwcmV2VGltZSA9IHRoaXMuc2ltVGltZTtcbiAgICB0aGlzLnNpbVRpbWUgPSBNYXRoLm1pbih0aGlzLmxldmVsLmR1cmF0aW9uLCB0aGlzLnNpbVRpbWUgKyBkdCk7XG5cbiAgICAvLyBFdmFsdWF0ZSB0YXJnZXQgcG9zaXRpb24gJiBkZXZpYXRpb25cbiAgICBjb25zdCB0YXJnZXRYID0gZXZhbHVhdGVUYXJnZXRQb3NpdGlvbih0aGlzLmxldmVsLCB0aGlzLnNpbVRpbWUpO1xuICAgIHRoaXMuY3VycmVudERldmlhdGlvbiA9IE1hdGguYWJzKHRoaXMuZHJvaWRYIC0gdGFyZ2V0WCk7XG4gICAgdGhpcy5vblRyYWNrID0gdGhpcy5jdXJyZW50RGV2aWF0aW9uIDw9IHRoaXMubGV2ZWwudG9sZXJhbmNlO1xuXG4gICAgLy8gQWNjdXJhY3kgc2FtcGxpbmdcbiAgICB0aGlzLnRvdGFsU2FtcGxlcyArPSAxO1xuICAgIGlmICh0aGlzLm9uVHJhY2spIHtcbiAgICAgIHRoaXMub25UcmFja1NhbXBsZXMgKz0gMTtcbiAgICAgIGNvbnN0IHByZWNpc2lvbkZhY3RvciA9IE1hdGgubWF4KDAuMywgMSAtIHRoaXMuY3VycmVudERldmlhdGlvbiAvIHRoaXMubGV2ZWwudG9sZXJhbmNlKTtcbiAgICAgIHRoaXMucnVuU2NvcmUgKz0gNjUgKiBwcmVjaXNpb25GYWN0b3IgKiBkdDtcbiAgICB9XG4gICAgdGhpcy5hY2N1cmFjeSA9IHRoaXMudG90YWxTYW1wbGVzID4gMCA/ICh0aGlzLm9uVHJhY2tTYW1wbGVzIC8gdGhpcy50b3RhbFNhbXBsZXMpICogMTAwIDogMTAwO1xuXG4gICAgLy8gU21vb3RoIGdsaXRjaCBpbnRlcmZlcmVuY2UgaW50ZW5zaXR5XG4gICAgY29uc3QgdGFyZ2V0R2xpdGNoID0gdGhpcy5vblRyYWNrXG4gICAgICA/IDBcbiAgICAgIDogUGhhc2VyLk1hdGguQ2xhbXAoKHRoaXMuY3VycmVudERldmlhdGlvbiAtIHRoaXMubGV2ZWwudG9sZXJhbmNlKSAvIDIuMiArIDAuMzUsIDAuMzUsIDEuMCk7XG4gICAgdGhpcy5nbGl0Y2hJbnRlbnNpdHkgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5nbGl0Y2hJbnRlbnNpdHksIHRhcmdldEdsaXRjaCwgTWF0aC5taW4oMSwgZHQgKiAxMCkpO1xuXG4gICAgLy8gUmVjb3JkIHRyYWNlIHBvaW50cyBhdCB+MzAgSHogZm9yIHNtb290aCBvc2NpbGxvc2NvcGUgbGluZVxuICAgIHRoaXMuc2FtcGxlQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMuc2FtcGxlQWNjdW0gPj0gMC4wMzIgfHwgdGhpcy5zaW1UaW1lID49IHRoaXMubGV2ZWwuZHVyYXRpb24pIHtcbiAgICAgIHRoaXMuc2FtcGxlQWNjdW0gPSAwO1xuICAgICAgdGhpcy50cmFjZS5wdXNoKHsgdDogdGhpcy5zaW1UaW1lLCB4OiB0aGlzLmRyb2lkWCwgb25UcmFjazogdGhpcy5vblRyYWNrIH0pO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHNsb3BlIHRyYW5zaXRpb24gdmVydGljZXMgKGludGVyaW9yIHdheXBvaW50cyAxIC4uIGxlbmd0aC0yKVxuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy5sZXZlbC53YXlwb2ludHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5jaGVja2VkVmVydGljZXMuaGFzKGkpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5sZXZlbC53YXlwb2ludHNbaV07XG4gICAgICBpZiAocHJldlRpbWUgPCB3cC50ICYmIHRoaXMuc2ltVGltZSA+PSB3cC50KSB7XG4gICAgICAgIHRoaXMuY2hlY2tlZFZlcnRpY2VzLmFkZChpKTtcbiAgICAgICAgY29uc3QgZXJyID0gTWF0aC5hYnModGhpcy5kcm9pZFggLSB3cC54KTtcbiAgICAgICAgaWYgKGVyciA8PSB0aGlzLmxldmVsLnRvbGVyYW5jZSAqIDEuMSkge1xuICAgICAgICAgIHRoaXMudmVydGV4SGl0cyArPSAxO1xuICAgICAgICAgIGNvbnN0IGJvbnVzID0gZXJyIDw9IHRoaXMubGV2ZWwudG9sZXJhbmNlICogMC41ID8gMjAwIDogMTIwO1xuICAgICAgICAgIHRoaXMucnVuU2NvcmUgKz0gYm9udXM7XG4gICAgICAgICAgdGhpcy5yaXBwbGVzLnB1c2goeyB0OiB3cC50LCB4OiB3cC54LCBhZ2U6IDAsIG1heEFnZTogMC45NSB9KTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlWZXJ0ZXhQdWxzZSgpO1xuICAgICAgICAgIGNvbnN0IHZ4ID0gdGhpcy50aW1lVG9YKHdwLnQpO1xuICAgICAgICAgIGNvbnN0IHZ5ID0gdGhpcy5tZXRlclRvR3JhcGhZKHdwLngpO1xuICAgICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KGVyciA8PSB0aGlzLmxldmVsLnRvbGVyYW5jZSAqIDAuNSA/IGArJHtib251c30gUEVSRkVDVCBTWU5DYCA6IGArJHtib251c30gU1lOQ2AsIHZ4LCB2eSAtIDE4LCAnIzAwZjVmZicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgY29sbGVjdGlibGUgYm9vc3QgY2VsbHMgb24gdGhlIHRyYWNrXG4gICAgZm9yIChjb25zdCBzcGF3biBvZiB0aGlzLmFjdGl2ZUJvb3N0U3Bhd25zKSB7XG4gICAgICBpZiAoc3Bhd24uY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGlmICh0aGlzLnNpbVRpbWUgPj0gc3Bhd24udFN0YXJ0ICYmIHRoaXMuc2ltVGltZSA8PSBzcGF3bi50RW5kKSB7XG4gICAgICAgIGlmIChNYXRoLmFicyh0aGlzLmRyb2lkWCAtIHNwYXduLngpIDw9IDEuMjUpIHtcbiAgICAgICAgICBzcGF3bi5jb2xsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYm9vc3RDaGFyZ2VzICs9IDE7XG4gICAgICAgICAgdGhpcy5ydW5TY29yZSArPSAxMDA7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5Qm9vc3RQaWNrdXAoKTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCgnKzEgQk9PU1QgQ0VMTCcsIHRoaXMubWV0ZXJUb1goc3Bhd24ueCksIHRoaXMubGF5b3V0LnRyYWNrWSAtIDQ0LCAnI2ZmYmUwYicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHJpcHBsZXMgYW5kIGNhbGxvdXRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5yaXBwbGVzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLnJpcHBsZXNbaV0uYWdlID49IHRoaXMucmlwcGxlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2FsbG91dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMuY2FsbG91dHNbaV0uYWdlICs9IGR0O1xuICAgICAgaWYgKHRoaXMuY2FsbG91dHNbaV0uYWdlID49IHRoaXMuY2FsbG91dHNbaV0ubWF4QWdlKSB7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjb250aW51b3VzIHNjaS1maSBhdWRpbyAodGhyb3R0bGUgaHVtICsgZ2xpdGNoIHN0YXRpYylcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZUNvbnRpbnVvdXMoTWF0aC5hYnModGhpcy5kcm9pZFZlbCksIHRoaXMuYm9vc3RUaW1lciA+IDAsIHRoaXMuZ2xpdGNoSW50ZW5zaXR5LCB0cnVlKTtcblxuICAgIC8vIENoZWNrIGVuZCBvZiBzZXF1ZW5jZVxuICAgIGlmICh0aGlzLnNpbVRpbWUgPj0gdGhpcy5sZXZlbC5kdXJhdGlvbikge1xuICAgICAgdGhpcy5maW5pc2hMZXZlbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbElucHV0cygpOiB2b2lkIHtcbiAgICBsZXQgZGlyT3ZlcnJpZGU6IFRocm90dGxlVGllciB8IG51bGwgPSBudWxsO1xuXG4gICAgaWYgKHRoaXMua2V5cykge1xuICAgICAgY29uc3QgbGVmdEhlbGQgPSB0aGlzLmtleXMubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzLmEuaXNEb3duO1xuICAgICAgY29uc3QgcmlnaHRIZWxkID0gdGhpcy5rZXlzLnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXMuZC5pc0Rvd247XG4gICAgICBjb25zdCBmYXN0TW9kID0gdGhpcy5rZXlzLnVwLmlzRG93biB8fCB0aGlzLmtleXMudy5pc0Rvd247XG5cbiAgICAgIGlmIChsZWZ0SGVsZCAmJiAhcmlnaHRIZWxkKSB7XG4gICAgICAgIGRpck92ZXJyaWRlID0gZmFzdE1vZCA/IC0yIDogLTE7XG4gICAgICAgIHRoaXMud2FzRGlyZWN0aW9uYWxIZWxkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAocmlnaHRIZWxkICYmICFsZWZ0SGVsZCkge1xuICAgICAgICBkaXJPdmVycmlkZSA9IGZhc3RNb2QgPyAyIDogMTtcbiAgICAgICAgdGhpcy53YXNEaXJlY3Rpb25hbEhlbGQgPSB0cnVlO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLndhc0RpcmVjdGlvbmFsSGVsZCkge1xuICAgICAgICAvLyBSZWxlYXNpbmcgZGlyZWN0aW9uYWwgaG9sZCBjbGVhbmx5IHN0b3BzIHRoZSBkcm9pZCBmb3IgZWZmb3J0bGVzcyAwIG0vcyBmbGF0IHNlZ21lbnRzIVxuICAgICAgICB0aGlzLndhc0RpcmVjdGlvbmFsSGVsZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmxhdGNoZWRUaWVyID0gMDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgdHlwZW9mIG5hdmlnYXRvci5nZXRHYW1lcGFkcyA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBjb25zdCBheCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGlmIChNYXRoLmFicyhheCkgPiAwLjIyKSB7XG4gICAgICAgICAgaWYgKGF4IDwgLTAuNzIpIGRpck92ZXJyaWRlID0gLTI7XG4gICAgICAgICAgZWxzZSBpZiAoYXggPCAtMC4yMikgZGlyT3ZlcnJpZGUgPSAtMTtcbiAgICAgICAgICBlbHNlIGlmIChheCA+IDAuNzIpIGRpck92ZXJyaWRlID0gMjtcbiAgICAgICAgICBlbHNlIGlmIChheCA+IDAuMjIpIGRpck92ZXJyaWRlID0gMTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBib29zdEJ0biA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbN10/LnByZXNzZWQpO1xuICAgICAgICBpZiAoYm9vc3RCdG4gJiYgIXRoaXMucHJldkdhbWVwYWRCb29zdCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckJvb3N0KCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wcmV2R2FtZXBhZEJvb3N0ID0gYm9vc3RCdG47XG4gICAgICAgIGlmIChwYWQuYnV0dG9uc1sxXT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMubGF0Y2hlZFRpZXIgPSAwO1xuICAgICAgICAgIGRpck92ZXJyaWRlID0gMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlVGllciA9IGRpck92ZXJyaWRlICE9PSBudWxsID8gZGlyT3ZlcnJpZGUgOiB0aGlzLmxhdGNoZWRUaWVyO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hMZXZlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXNzZWQgPSB0aGlzLmFjY3VyYWN5ID49IDYwO1xuICAgIHRoaXMuYXVkaW8udXBkYXRlQ29udGludW91cygwLCBmYWxzZSwgMCwgZmFsc2UpO1xuXG4gICAgaWYgKHBhc3NlZCkge1xuICAgICAgY29uc3QgYWNjQm9udXMgPSBNYXRoLnJvdW5kKHRoaXMuYWNjdXJhY3kgKiA4KTtcbiAgICAgIHRoaXMucnVuU2NvcmUgKz0gYWNjQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IE1hdGgucm91bmQodGhpcy5ydW5TY29yZSk7XG4gICAgICB0aGlzLnJ1blNjb3JlID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2xldmVsY2xlYXInO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xlYXJhbmNlRmFuZmFyZSgpO1xuXG4gICAgICBjb25zdCB7IHJhbmsgfSA9IGdldFJhbmtGb3JBY2N1cmFjeSh0aGlzLmFjY3VyYWN5KTtcbiAgICAgIGNvbnN0IG5leHRVbmxvY2sgPSBNYXRoLm1pbihMRVZFTFMubGVuZ3RoLCB0aGlzLmxldmVsLmlkICsgMSk7XG4gICAgICBpZiAobmV4dFVubG9jayA+IHRoaXMucHJvZ3Jlc3MudW5sb2NrZWRMZXZlbCkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLnVubG9ja2VkTGV2ZWwgPSBuZXh0VW5sb2NrO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB9XG4gICAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMucHJvZ3Jlc3MuYmVzdEFjY3VyYWN5W3RoaXMubGV2ZWwuaWRdID8/IDA7XG4gICAgICBpZiAodGhpcy5hY2N1cmFjeSA+IHByZXZCZXN0KSB7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3MuYmVzdEFjY3VyYWN5W3RoaXMubGV2ZWwuaWRdID0gTnVtYmVyKHRoaXMuYWNjdXJhY3kudG9GaXhlZCgxKSk7XG4gICAgICAgIHRoaXMucHJvZ3Jlc3MuYmVzdFJhbmtbdGhpcy5sZXZlbC5pZF0gPSByYW5rO1xuICAgICAgfVxuICAgICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlGYWlsVG9uZSgpO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZE92ZXJsYXkoKTtcbiAgICB0aGlzLnN5bmNTbmFwc2hvdCgpO1xuICB9XG5cbiAgLy8gQ29vcmRpbmF0ZSB0cmFuc2Zvcm1zXG4gIHByaXZhdGUgbWV0ZXJUb1gobTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBmcmFjID0gKG0gLSBUUkFDS19NSU5fTSkgLyAoVFJBQ0tfTUFYX00gLSBUUkFDS19NSU5fTSk7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0LnRyYWNrTGVmdCArIGZyYWMgKiAodGhpcy5sYXlvdXQudHJhY2tSaWdodCAtIHRoaXMubGF5b3V0LnRyYWNrTGVmdCk7XG4gIH1cblxuICBwcml2YXRlIHRpbWVUb1godDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBmcmFjID0gUGhhc2VyLk1hdGguQ2xhbXAodCAvIHRoaXMubGV2ZWwuZHVyYXRpb24sIDAsIDEpO1xuICAgIHJldHVybiB0aGlzLmxheW91dC5ncmFwaFBsb3QueCArIGZyYWMgKiB0aGlzLmxheW91dC5ncmFwaFBsb3QudztcbiAgfVxuXG4gIHByaXZhdGUgbWV0ZXJUb0dyYXBoWShtOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGZyYWMgPSBQaGFzZXIuTWF0aC5DbGFtcCgobSAtIFRSQUNLX01JTl9NKSAvIChUUkFDS19NQVhfTSAtIFRSQUNLX01JTl9NKSwgMCwgMSk7XG4gICAgcmV0dXJuIHRoaXMubGF5b3V0LmdyYXBoUGxvdC55ICsgdGhpcy5sYXlvdXQuZ3JhcGhQbG90LmggKiAoMSAtIGZyYWMpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRSZWN0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIHI6IFJlY3QpOiBib29sZWFuIHtcbiAgICByZXR1cm4gcHggPj0gci54ICYmIHB4IDw9IHIueCArIHIudyAmJiBweSA+PSByLnkgJiYgcHkgPD0gci55ICsgci5oO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBQb3NpdGlvbiBoYWxsd2F5IGJhY2tncm91bmQgdGlsZVNwcml0ZVxuICAgIHRoaXMuYmdUaWxlLnNldFBvc2l0aW9uKEwuaGFsbHdheS54LCBMLmhhbGx3YXkueSk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZShMLmhhbGx3YXkudywgTC5oYWxsd2F5LmgpO1xuICAgIGNvbnN0IHRpbGVTY2FsZSA9IEwuaGFsbHdheS5oIC8gMTAyNDtcbiAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUodGlsZVNjYWxlLCB0aWxlU2NhbGUpO1xuXG4gICAgLy8gUG9zaXRpb24gbGFzZXIgZW1pdHRlcnMgYXQgMG0gYW5kIDIwbVxuICAgIGNvbnN0IGVtaXR0ZXJIID0gTWF0aC5taW4oTC5oYWxsd2F5LmggKiAwLjcyLCBMLmNvbXBhY3QgPyA2NCA6IDEwOCk7XG4gICAgY29uc3QgZW1pdHRlclNjYWxlID0gZW1pdHRlckggLyAyNTY7XG4gICAgdGhpcy5sZWZ0RW1pdHRlci5zZXRQb3NpdGlvbihMLnRyYWNrTGVmdCAtIChMLmNvbXBhY3QgPyAxNCA6IDIyKSwgTC50cmFja1kgKyA0KS5zZXRTY2FsZShlbWl0dGVyU2NhbGUpO1xuICAgIHRoaXMucmlnaHRFbWl0dGVyLnNldFBvc2l0aW9uKEwudHJhY2tSaWdodCArIChMLmNvbXBhY3QgPyAxNCA6IDIyKSwgTC50cmFja1kgKyA0KS5zZXRTY2FsZShlbWl0dGVyU2NhbGUpO1xuXG4gICAgLy8gU2NhbGUgZHJvaWQgY2xlYW5seSByZWxhdGl2ZSB0byBoYWxsd2F5IGhlaWdodFxuICAgIGNvbnN0IGRyb2lkSCA9IE1hdGgubWluKEwuaGFsbHdheS5oICogMC40OCwgTC5jb21wYWN0ID8gNDYgOiA3NCk7XG4gICAgY29uc3QgZHJvaWRTY2FsZSA9IGRyb2lkSCAvIDI1NjtcbiAgICB0aGlzLmRyb2lkU3ByaXRlLnNldFNjYWxlKGRyb2lkU2NhbGUpO1xuXG4gICAgLy8gSFVEIGxheW91dFxuICAgIGNvbnN0IGh1ZE1pZFkgPSBMLmh1ZC55ICsgTC5odWQuaCAqIDAuNTtcbiAgICBjb25zdCBmc1RpdGxlID0gTC5jb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnO1xuICAgIGNvbnN0IGZzU3RhdCA9IEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JztcblxuICAgIHRoaXMuaHVkTGVmdFRleHQuc2V0Rm9udFNpemUoZnNUaXRsZSkuc2V0UG9zaXRpb24oTC5odWQueCArIDEyLCBodWRNaWRZKTtcbiAgICB0aGlzLmh1ZEFjY1RleHQuc2V0Rm9udFNpemUoZnNTdGF0KS5zZXRQb3NpdGlvbihMLmh1ZC54ICsgTC5odWQudyAqIChMLmNvbXBhY3QgPyAwLjM0IDogMC4zOSksIGh1ZE1pZFkpO1xuICAgIHRoaXMuaHVkVGltZVRleHQuc2V0Rm9udFNpemUoZnNTdGF0KS5zZXRQb3NpdGlvbihMLmh1ZC54ICsgTC5odWQudyAqIChMLmNvbXBhY3QgPyAwLjUxIDogMC41NCksIGh1ZE1pZFkpO1xuICAgIHRoaXMuaHVkQm9vc3RUZXh0LnNldEZvbnRTaXplKGZzU3RhdCkuc2V0UG9zaXRpb24oTC5odWQueCArIEwuaHVkLncgKiAoTC5jb21wYWN0ID8gMC42NyA6IDAuNjgpLCBodWRNaWRZKTtcblxuICAgIGNvbnN0IGJ0blcgPSBMLmNvbXBhY3QgPyA1OCA6IDcwO1xuICAgIGNvbnN0IGJ0bkggPSBMLmNvbXBhY3QgPyAyOCA6IDMyO1xuICAgIHRoaXMuaHVkTXV0ZVJlY3QgPSB7IHg6IEwuaHVkLnggKyBMLmh1ZC53IC0gYnRuVyAtIDgsIHk6IGh1ZE1pZFkgLSBidG5IICogMC41LCB3OiBidG5XLCBoOiBidG5IIH07XG4gICAgdGhpcy5odWRSZXNldFJlY3QgPSB7IHg6IHRoaXMuaHVkTXV0ZVJlY3QueCAtIGJ0blcgLSA4LCB5OiBodWRNaWRZIC0gYnRuSCAqIDAuNSwgdzogYnRuVywgaDogYnRuSCB9O1xuXG4gICAgdGhpcy5odWRNdXRlVGV4dC5zZXRQb3NpdGlvbih0aGlzLmh1ZE11dGVSZWN0LnggKyBidG5XICogMC41LCBodWRNaWRZKTtcbiAgICB0aGlzLmh1ZFJlc2V0VGV4dC5zZXRQb3NpdGlvbih0aGlzLmh1ZFJlc2V0UmVjdC54ICsgYnRuVyAqIDAuNSwgaHVkTWlkWSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0Rm9udFNpemUoZnNTdGF0KS5zZXRQb3NpdGlvbih0aGlzLmh1ZFJlc2V0UmVjdC54IC0gMTIsIGh1ZE1pZFkpO1xuXG4gICAgLy8gR3JhcGggbGFiZWxzXG4gICAgdGhpcy5ncmFwaFRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLmdyYXBoUGxvdC54LCBMLmdyYXBoT3V0ZXIueSArIChMLmNvbXBhY3QgPyAxMSA6IDE1KSk7XG4gICAgdGhpcy55QXhpc0xhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ3JhcGhPdXRlci54ICsgKEwuY29tcGFjdCA/IDEzIDogMTcpLCBMLmdyYXBoUGxvdC55ICsgTC5ncmFwaFBsb3QuaCAqIDAuNSk7XG4gICAgdGhpcy54QXhpc0xhYmVsXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwuZ3JhcGhQbG90LnggKyBMLmdyYXBoUGxvdC53ICogMC41LCBMLmdyYXBoT3V0ZXIueSArIEwuZ3JhcGhPdXRlci5oIC0gKEwuY29tcGFjdCA/IDkgOiAxMikpO1xuXG4gICAgdGhpcy53YXJuaW5nVGV4dC5zZXRQb3NpdGlvbihMLmdyYXBoUGxvdC54ICsgTC5ncmFwaFBsb3QudyAqIDAuNSwgTC5ncmFwaFBsb3QueSArIDI0KTtcblxuICAgIC8vIENvbnRyb2wgZGVjayBidXR0b24gdGV4dCBwb3NpdGlvbnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IENPTlRST0xfQlVUVE9OUy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgciA9IEwuYnV0dG9uUmVjdHNbaV07XG4gICAgICBjb25zdCBzcGVjID0gQ09OVFJPTF9CVVRUT05TW2ldO1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5jb250cm9sTGFiZWxUZXh0c1tpXTtcbiAgICAgIGNvbnN0IHN1YiA9IHRoaXMuY29udHJvbFN1YlRleHRzW2ldO1xuICAgICAgbGJsXG4gICAgICAgIC5zZXRUZXh0KEwuY29tcGFjdCA/IHNwZWMuc2hvcnRMYWJlbCA6IHNwZWMubGFiZWwpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbihyLnggKyByLncgKiAwLjUsIHIueSArIHIuaCAqIDAuMzYpO1xuICAgICAgc3ViXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTBweCcgOiAnMTFweCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbihyLnggKyByLncgKiAwLjUsIHIueSArIHIuaCAqIDAuNzIpO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFRpY2tUZXh0cygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFRpY2tUZXh0cygpOiB2b2lkIHtcbiAgICB0aGlzLmF4aXNUaWNrVGV4dHMuZm9yRWFjaCgodCkgPT4gdC5kZXN0cm95KCkpO1xuICAgIHRoaXMudHJhY2tUaWNrVGV4dHMuZm9yRWFjaCgodCkgPT4gdC5kZXN0cm95KCkpO1xuICAgIHRoaXMuaGludFRleHRzLmZvckVhY2goKHQpID0+IHQuZGVzdHJveSgpKTtcbiAgICB0aGlzLmF4aXNUaWNrVGV4dHMgPSBbXTtcbiAgICB0aGlzLnRyYWNrVGlja1RleHRzID0gW107XG4gICAgdGhpcy5oaW50VGV4dHMgPSBbXTtcblxuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCB0aWNrU3R5bGUgPSB7IGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLCBmb250U2l6ZTogTC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLCBjb2xvcjogJyM3ZGQzZmMnIH07XG5cbiAgICAvLyBUcmFjayBtZXRlciBsYWJlbHMgKDBtIHRvIDIwbSlcbiAgICBjb25zdCBtZXRlclN0ZXAgPSBMLndpZHRoIDwgNjgwID8gNSA6IDI7XG4gICAgZm9yIChsZXQgbSA9IFRSQUNLX01JTl9NOyBtIDw9IFRSQUNLX01BWF9NOyBtICs9IG1ldGVyU3RlcCkge1xuICAgICAgY29uc3QgdHggPSB0aGlzLm1ldGVyVG9YKG0pO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQodHgsIEwudHJhY2tZICsgKEwuY29tcGFjdCA/IDExIDogMTUpLCBgJHttfW1gLCB0aWNrU3R5bGUpLnNldERlcHRoKDcpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICB0aGlzLnRyYWNrVGlja1RleHRzLnB1c2godCk7XG4gICAgfVxuXG4gICAgLy8gR3JhcGggWS1heGlzIHRpY2tzICgwLCA1LCAxMCwgMTUsIDIwKVxuICAgIGZvciAobGV0IG0gPSAwOyBtIDw9IDIwOyBtICs9IDUpIHtcbiAgICAgIGNvbnN0IHR5ID0gdGhpcy5tZXRlclRvR3JhcGhZKG0pO1xuICAgICAgY29uc3QgdCA9IHRoaXMuYWRkLnRleHQoTC5ncmFwaFBsb3QueCAtIDgsIHR5LCBgJHttfWAsIHRpY2tTdHlsZSkuc2V0RGVwdGgoMTIpLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgdGhpcy5heGlzVGlja1RleHRzLnB1c2godCk7XG4gICAgfVxuXG4gICAgLy8gR3JhcGggWC1heGlzIHRpY2tzIChldmVyeSAycylcbiAgICBjb25zdCB0aW1lU3RlcCA9IHRoaXMubGV2ZWwuZHVyYXRpb24gPiAxNCAmJiBMLmNvbXBhY3QgPyAzIDogMjtcbiAgICBmb3IgKGxldCBzID0gMDsgcyA8PSB0aGlzLmxldmVsLmR1cmF0aW9uOyBzICs9IHRpbWVTdGVwKSB7XG4gICAgICBjb25zdCB0eCA9IHRoaXMudGltZVRvWChzKTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KHR4LCBMLmdyYXBoUGxvdC55ICsgTC5ncmFwaFBsb3QuaCArIChMLmNvbXBhY3QgPyA5IDogMTIpLCBgJHtzfXNgLCB0aWNrU3R5bGUpLnNldERlcHRoKDEyKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy5heGlzVGlja1RleHRzLnB1c2godCk7XG4gICAgfVxuXG4gICAgLy8gU2VnbWVudCBzbG9wZSBoaW50cyBvbiBlYXJseSBsZXZlbHNcbiAgICBpZiAodGhpcy5sZXZlbC5zaG93U2xvcGVIaW50cyAmJiAhTC5jb21wYWN0KSB7XG4gICAgICBjb25zdCBwdHMgPSB0aGlzLmxldmVsLndheXBvaW50cztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgICAgICBjb25zdCBiID0gcHRzW2kgKyAxXTtcbiAgICAgICAgaWYgKCFhLmhpbnQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBteCA9ICh0aGlzLnRpbWVUb1goYS50KSArIHRoaXMudGltZVRvWChiLnQpKSAqIDAuNTtcbiAgICAgICAgY29uc3QgbXkgPSAodGhpcy5tZXRlclRvR3JhcGhZKGEueCkgKyB0aGlzLm1ldGVyVG9HcmFwaFkoYi54KSkgKiAwLjU7XG4gICAgICAgIGNvbnN0IG9mZnNldFkgPSBiLnggPj0gYS54ID8gLTE4IDogMTg7XG4gICAgICAgIGNvbnN0IGh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChteCwgUGhhc2VyLk1hdGguQ2xhbXAobXkgKyBvZmZzZXRZLCBMLmdyYXBoUGxvdC55ICsgMTQsIEwuZ3JhcGhQbG90LnkgKyBMLmdyYXBoUGxvdC5oIC0gMTQpLCBhLmhpbnQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6IGEuaGludC5pbmNsdWRlcygnQk9PU1QnKSA/ICcjZmZiZTBiJyA6ICcjYTVmM2ZjJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwNzE0MjZiYicsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgdGhpcy5oaW50VGV4dHMucHVzaChodCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0cygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgdGl0bGVTaG9ydCA9IEwuY29tcGFjdCA/IGAke3RoaXMubGV2ZWwuY29kZX1gIDogYCR7dGhpcy5sZXZlbC5jb2RlfSAvLyAke3RoaXMubGV2ZWwudGl0bGV9YDtcbiAgICB0aGlzLmh1ZExlZnRUZXh0LnNldFRleHQodGl0bGVTaG9ydCk7XG5cbiAgICBjb25zdCBhY2NDb2xvciA9IHRoaXMuYWNjdXJhY3kgPj0gODUgPyAnIzAwZjVmZicgOiB0aGlzLmFjY3VyYWN5ID49IDY1ID8gJyNmYWNjMTUnIDogJyNmYjcxODUnO1xuICAgIHRoaXMuaHVkQWNjVGV4dC5zZXRUZXh0KGBBQ0MgJHt0aGlzLmFjY3VyYWN5LnRvRml4ZWQoMSl9JWApLnNldENvbG9yKGFjY0NvbG9yKTtcblxuICAgIGNvbnN0IHJlbSA9IE1hdGgubWF4KDAsIHRoaXMubGV2ZWwuZHVyYXRpb24gLSB0aGlzLnNpbVRpbWUpO1xuICAgIHRoaXMuaHVkVGltZVRleHQuc2V0VGV4dChgVElNRSAke3JlbS50b0ZpeGVkKDEpfXNgKTtcblxuICAgIGlmICh0aGlzLmJvb3N0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmh1ZEJvb3N0VGV4dC5zZXRUZXh0KGBcdTI2QTEgJHt0aGlzLmJvb3N0VGltZXIudG9GaXhlZCgxKX1zYCkuc2V0Q29sb3IoJyNmZmJlMGInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRCb29zdFRleHRcbiAgICAgICAgLnNldFRleHQoTC5jb21wYWN0ID8gYFx1MjZBMVx1MDBENyR7dGhpcy5ib29zdENoYXJnZXN9YCA6IGBCT09TVCBcdTAwRDcke3RoaXMuYm9vc3RDaGFyZ2VzfWApXG4gICAgICAgIC5zZXRDb2xvcih0aGlzLmJvb3N0Q2hhcmdlcyA+IDAgPyAnI2ZmYmUwYicgOiAnIzY0NzQ4YicpO1xuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsU2NvcmUgPSBNYXRoLnJvdW5kKHRoaXMuc2NvcmUgKyB0aGlzLnJ1blNjb3JlKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KEwuY29tcGFjdCA/IGAke3RvdGFsU2NvcmV9YCA6IGBTQ09SRSAke3RvdGFsU2NvcmV9YCk7XG5cbiAgICB0aGlzLmh1ZE11dGVUZXh0LnNldFRleHQodGhpcy5hdWRpby5tdXRlZCA/ICdNVVRFRCcgOiAnQVVESU8nKS5zZXRDb2xvcih0aGlzLmF1ZGlvLm11dGVkID8gJyNmYjcxODUnIDogJyMwMGY1ZmYnKTtcbiAgICB0aGlzLmh1ZFJlc2V0VGV4dC5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuXG4gICAgLy8gMS4gRnJhbWUgJiBQYW5lbCBDaHJvbWVcbiAgICB0aGlzLmZyYW1lR2Z4LmNsZWFyKCk7XG4gICAgLy8gSFVEIGJhciBwbGF0ZVxuICAgIHRoaXMuZnJhbWVHZnguZmlsbFN0eWxlKDB4MDkxMzI0LCAwLjk0KTtcbiAgICB0aGlzLmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdChMLmh1ZC54LCBMLmh1ZC55LCBMLmh1ZC53LCBMLmh1ZC5oLCA2KTtcbiAgICB0aGlzLmZyYW1lR2Z4LmxpbmVTdHlsZSgxLjUsIDB4MGVhNWU5LCAwLjU1KTtcbiAgICB0aGlzLmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KEwuaHVkLngsIEwuaHVkLnksIEwuaHVkLncsIEwuaHVkLmgsIDYpO1xuXG4gICAgLy8gTXV0ZSAmIFJldHJ5IGJ1dHRvbiBib3hlc1xuICAgIHRoaXMuZnJhbWVHZnguZmlsbFN0eWxlKDB4MGYyMjM4LCAwLjk1KTtcbiAgICB0aGlzLmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdCh0aGlzLmh1ZE11dGVSZWN0LngsIHRoaXMuaHVkTXV0ZVJlY3QueSwgdGhpcy5odWRNdXRlUmVjdC53LCB0aGlzLmh1ZE11dGVSZWN0LmgsIDQpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDEsIHRoaXMuYXVkaW8ubXV0ZWQgPyAweGZiNzE4NSA6IDB4MDBmNWZmLCAwLjcpO1xuICAgIHRoaXMuZnJhbWVHZnguc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5odWRNdXRlUmVjdC54LCB0aGlzLmh1ZE11dGVSZWN0LnksIHRoaXMuaHVkTXV0ZVJlY3QudywgdGhpcy5odWRNdXRlUmVjdC5oLCA0KTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmZyYW1lR2Z4LmZpbGxTdHlsZSgweDBmMjIzOCwgMC45NSk7XG4gICAgICB0aGlzLmZyYW1lR2Z4LmZpbGxSb3VuZGVkUmVjdCh0aGlzLmh1ZFJlc2V0UmVjdC54LCB0aGlzLmh1ZFJlc2V0UmVjdC55LCB0aGlzLmh1ZFJlc2V0UmVjdC53LCB0aGlzLmh1ZFJlc2V0UmVjdC5oLCA0KTtcbiAgICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDEsIDB4NjQ3NDhiLCAwLjcpO1xuICAgICAgdGhpcy5mcmFtZUdmeC5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLmh1ZFJlc2V0UmVjdC54LCB0aGlzLmh1ZFJlc2V0UmVjdC55LCB0aGlzLmh1ZFJlc2V0UmVjdC53LCB0aGlzLmh1ZFJlc2V0UmVjdC5oLCA0KTtcbiAgICB9XG5cbiAgICAvLyBIYWxsd2F5IGJvcmRlclxuICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDEuNSwgMHgwMGY1ZmYsIDAuNSk7XG4gICAgdGhpcy5mcmFtZUdmeC5zdHJva2VSb3VuZGVkUmVjdChMLmhhbGx3YXkueCwgTC5oYWxsd2F5LnksIEwuaGFsbHdheS53LCBMLmhhbGx3YXkuaCwgNik7XG5cbiAgICAvLyBPc2NpbGxvc2NvcGUgb3V0ZXIgcGFuZWxcbiAgICB0aGlzLmZyYW1lR2Z4LmZpbGxTdHlsZSgweDA2MGQxOCwgMC45Nyk7XG4gICAgdGhpcy5mcmFtZUdmeC5maWxsUm91bmRlZFJlY3QoTC5ncmFwaE91dGVyLngsIEwuZ3JhcGhPdXRlci55LCBMLmdyYXBoT3V0ZXIudywgTC5ncmFwaE91dGVyLmgsIDYpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDEuNSwgMHgwMGY1ZmYsIDAuNTUpO1xuICAgIHRoaXMuZnJhbWVHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC5ncmFwaE91dGVyLngsIEwuZ3JhcGhPdXRlci55LCBMLmdyYXBoT3V0ZXIudywgTC5ncmFwaE91dGVyLmgsIDYpO1xuXG4gICAgLy8gMi4gSGFsbHdheSBUcmFjaywgTGFzZXIgQmFycmllcnMsIEdob3N0IFRhcmdldCAmIERyb2lkIEVmZmVjdHNcbiAgICB0aGlzLnJlbmRlckhhbGx3YXkoKTtcblxuICAgIC8vIDMuIE9zY2lsbG9zY29wZSBQb3NpdGlvbi1UaW1lIEdyYXBoXG4gICAgdGhpcy5yZW5kZXJPc2NpbGxvc2NvcGUoKTtcblxuICAgIC8vIDQuIEdsaXRjaCBJbnRlcmZlcmVuY2UgT3ZlcmxheVxuICAgIHRoaXMucmVuZGVyR2xpdGNoT3ZlcmxheSgpO1xuXG4gICAgLy8gNS4gSW50ZXJhY3RpdmUgVGhyb3R0bGUgQ29udHJvbCBEZWNrXG4gICAgdGhpcy5yZW5kZXJDb250cm9scygpO1xuXG4gICAgLy8gNi4gRmxvYXRpbmcgQ2FsbG91dHNcbiAgICB0aGlzLnJlbmRlckNhbGxvdXRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckhhbGx3YXkoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmhhbGx3YXlHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgZ3JhZGllbnQgdmVpbCBvdmVyIGhhbGx3YXkgYmFja2dyb3VuZCBzbyB0cmFjayAmIGRyb2lkIHBvcFxuICAgIGcuZmlsbFN0eWxlKDB4MDUwYzE3LCAwLjQyKTtcbiAgICBnLmZpbGxSZWN0KEwuaGFsbHdheS54LCBMLmhhbGx3YXkueSwgTC5oYWxsd2F5LncsIEwuaGFsbHdheS5oKTtcblxuICAgIC8vIE1ldGVyIHRyYWNrIHJhaWxcbiAgICBnLmxpbmVTdHlsZSgzLCAweDFlM2E1ZiwgMC45NSk7XG4gICAgZy5saW5lQmV0d2VlbihMLnRyYWNrTGVmdCwgTC50cmFja1ksIEwudHJhY2tSaWdodCwgTC50cmFja1kpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHgwMGY1ZmYsIDAuOCk7XG4gICAgZy5saW5lQmV0d2VlbihMLnRyYWNrTGVmdCwgTC50cmFja1kgLSAxLCBMLnRyYWNrUmlnaHQsIEwudHJhY2tZIC0gMSk7XG5cbiAgICAvLyBUaWNrIG1hcmtzICgwLi4yMG0pXG4gICAgZm9yIChsZXQgbSA9IFRSQUNLX01JTl9NOyBtIDw9IFRSQUNLX01BWF9NOyBtKyspIHtcbiAgICAgIGNvbnN0IHR4ID0gdGhpcy5tZXRlclRvWChtKTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSBtICUgMiA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKGlzTWFqb3IgPyAyIDogMSwgMHgwMGY1ZmYsIGlzTWFqb3IgPyAwLjg1IDogMC4zNSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHR4LCBMLnRyYWNrWSAtIChpc01ham9yID8gNyA6IDQpLCB0eCwgTC50cmFja1kgKyAoaXNNYWpvciA/IDYgOiAzKSk7XG4gICAgfVxuXG4gICAgLy8gR2xvd2luZyB2ZXJ0aWNhbCBsYXNlciBiYXJyaWVyIGJlYW1zIGF0IDBtIGFuZCAyMG1cbiAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA4KTtcbiAgICBjb25zdCBiZWFtVG9wID0gTC5oYWxsd2F5LnkgKyA4O1xuICAgIGNvbnN0IGxlZnRYID0gTC50cmFja0xlZnQ7XG4gICAgY29uc3QgcmlnaHRYID0gTC50cmFja1JpZ2h0O1xuICAgIGcubGluZVN0eWxlKDYsIDB4MDBmNWZmLCAwLjE4ICogcHVsc2UpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGJlYW1Ub3AsIGxlZnRYLCBMLnRyYWNrWSk7XG4gICAgZy5saW5lQmV0d2VlbihyaWdodFgsIGJlYW1Ub3AsIHJpZ2h0WCwgTC50cmFja1kpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NjdlOGY5LCAwLjg1ICogcHVsc2UpO1xuICAgIGcubGluZUJldHdlZW4obGVmdFgsIGJlYW1Ub3AsIGxlZnRYLCBMLnRyYWNrWSk7XG4gICAgZy5saW5lQmV0d2VlbihyaWdodFgsIGJlYW1Ub3AsIHJpZ2h0WCwgTC50cmFja1kpO1xuXG4gICAgLy8gVGFyZ2V0IGdob3N0IHNjYW5uZXIgcmV0aWNsZSBvbiB0aGUgdHJhY2tcbiAgICBjb25zdCBldmFsVCA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gdGhpcy50aXRsZUFuaW1UaW1lICUgdGhpcy5sZXZlbC5kdXJhdGlvbiA6IHRoaXMuc2ltVGltZTtcbiAgICBjb25zdCB0YXJnZXRNID0gZXZhbHVhdGVUYXJnZXRQb3NpdGlvbih0aGlzLmxldmVsLCBldmFsVCk7XG4gICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMubWV0ZXJUb1godGFyZ2V0TSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgwMGY1ZmYsIDAuMzUpO1xuICAgIGcubGluZUJldHdlZW4odGFyZ2V0WCwgTC5oYWxsd2F5LnkgKyAxMCwgdGFyZ2V0WCwgTC50cmFja1kpO1xuICAgIC8vIERpYW1vbmQgbWFya2VyIGF0IHJhaWxcbiAgICBnLmZpbGxTdHlsZSgweDAwZjVmZiwgMC44NSk7XG4gICAgZy5maWxsVHJpYW5nbGUodGFyZ2V0WCwgTC50cmFja1kgLSAxMiwgdGFyZ2V0WCAtIDYsIEwudHJhY2tZIC0gMiwgdGFyZ2V0WCArIDYsIEwudHJhY2tZIC0gMik7XG5cbiAgICAvLyBDb2xsZWN0aWJsZSBib29zdCBjZWxscyBvbiB0cmFja1xuICAgIGNvbnN0IGNlbGxTaXplID0gTC5jb21wYWN0ID8gMjYgOiAzODtcbiAgICBmb3IgKGNvbnN0IHNwYXduIG9mIHRoaXMuYWN0aXZlQm9vc3RTcGF3bnMpIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMuYm9vc3RTcHJpdGVzLmdldChzcGF3bi5pZCk7XG4gICAgICBpZiAoIXNwcikgY29udGludWU7XG4gICAgICBjb25zdCB2aXNpYmxlID1cbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgICAhc3Bhd24uY29sbGVjdGVkICYmXG4gICAgICAgIHRoaXMuc2ltVGltZSA+PSBzcGF3bi50U3RhcnQgJiZcbiAgICAgICAgdGhpcy5zaW1UaW1lIDw9IHNwYXduLnRFbmQ7XG4gICAgICBzcHIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICAgIGlmICh2aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IGJ4ID0gdGhpcy5tZXRlclRvWChzcGF3bi54KTtcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA3ICsgc3Bhd24ueCkgKiA0O1xuICAgICAgICBjb25zdCBieSA9IEwudHJhY2tZIC0gY2VsbFNpemUgKiAwLjcyICsgYm9iO1xuICAgICAgICBzcHIuc2V0UG9zaXRpb24oYngsIGJ5KS5zZXRTY2FsZShjZWxsU2l6ZSAvIDI1Nik7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZiZTBiLCAwLjIyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgY2VsbFNpemUgKiAwLjU4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBwbGF5ZXIgZHJvaWRcbiAgICBjb25zdCBkeCA9IHRoaXMubWV0ZXJUb1godGhpcy5kcm9pZFgpO1xuICAgIGNvbnN0IGR5ID0gTC50cmFja1k7XG4gICAgdGhpcy5kcm9pZFNwcml0ZS5zZXRQb3NpdGlvbihkeCwgZHkpO1xuXG4gICAgLy8gVGhydXN0ZXIgZmxhbWUgZ2xvdyBiZWhpbmQvZnJvbnQgb2YgZHJvaWQgcHJvcG9ydGlvbmFsIHRvIHZlbG9jaXR5XG4gICAgY29uc3Qgc3BlZWRBYnMgPSBNYXRoLmFicyh0aGlzLmRyb2lkVmVsKTtcbiAgICBpZiAoc3BlZWRBYnMgPiAwLjE1KSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5kcm9pZFNwcml0ZS5zY2FsZVg7XG4gICAgICBjb25zdCBmbGFtZUxlbiA9ICgxNCArIHNwZWVkQWJzICogNy41ICsgKHRoaXMuYm9vc3RUaW1lciA+IDAgPyAxOCA6IDApKSAqIChMLmNvbXBhY3QgPyAwLjcgOiAxKTtcbiAgICAgIGNvbnN0IGZsYW1lSCA9ICg3ICsgc3BlZWRBYnMgKiAxLjQpICogKEwuY29tcGFjdCA/IDAuNyA6IDEpO1xuICAgICAgY29uc3QgZmxhbWVDb2xvciA9IHRoaXMuYm9vc3RUaW1lciA+IDAgPyAweGZmYmUwYiA6IDB4MDBmNWZmO1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuODIgKyAwLjE4ICogTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDQ1KTtcblxuICAgICAgaWYgKHRoaXMuZHJvaWRWZWwgPiAwKSB7XG4gICAgICAgIC8vIFJlYXIgdGhydXN0ZXIgcG9pbnRpbmcgbGVmdFxuICAgICAgICBjb25zdCBleCA9IGR4IC0gMTY1ICogcztcbiAgICAgICAgY29uc3QgZXkgPSBkeSAtIDEzNSAqIHM7XG4gICAgICAgIGcuZmlsbFN0eWxlKGZsYW1lQ29sb3IsIDAuMzUgKiBmbGlja2VyKTtcbiAgICAgICAgZy5maWxsVHJpYW5nbGUoZXgsIGV5IC0gZmxhbWVIICogMS4zLCBleCwgZXkgKyBmbGFtZUggKiAxLjMsIGV4IC0gZmxhbWVMZW4gKiAxLjI1ICogZmxpY2tlciwgZXkpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweGUwZmZmZiwgMC45ICogZmxpY2tlcik7XG4gICAgICAgIGcuZmlsbFRyaWFuZ2xlKGV4LCBleSAtIGZsYW1lSCAqIDAuNTUsIGV4LCBleSArIGZsYW1lSCAqIDAuNTUsIGV4IC0gZmxhbWVMZW4gKiAwLjc1ICogZmxpY2tlciwgZXkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRnJvbnQgcmV0cm8tdGhydXN0ZXIgcG9pbnRpbmcgcmlnaHRcbiAgICAgICAgY29uc3QgZXggPSBkeCArIDE0MCAqIHM7XG4gICAgICAgIGNvbnN0IGV5ID0gZHkgLSAxMjUgKiBzO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDM4YmRmOCwgMC4zMiAqIGZsaWNrZXIpO1xuICAgICAgICBnLmZpbGxUcmlhbmdsZShleCwgZXkgLSBmbGFtZUggKiAxLjEsIGV4LCBleSArIGZsYW1lSCAqIDEuMSwgZXggKyBmbGFtZUxlbiAqIDEuMSAqIGZsaWNrZXIsIGV5KTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhlMGZmZmYsIDAuODUgKiBmbGlja2VyKTtcbiAgICAgICAgZy5maWxsVHJpYW5nbGUoZXgsIGV5IC0gZmxhbWVIICogMC41LCBleCwgZXkgKyBmbGFtZUggKiAwLjUsIGV4ICsgZmxhbWVMZW4gKiAwLjY1ICogZmxpY2tlciwgZXkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGVkIHNwaW5uaW5nIHdoZWVsIHNwb2tlIGdsaW50cyBvdmVybGFpZCBvbiB0aGUgZHJvaWQncyB0d2luIHdoZWVsc1xuICAgIGNvbnN0IHNjID0gdGhpcy5kcm9pZFNwcml0ZS5zY2FsZVg7XG4gICAgLy8gV2hlZWwgaHViIG9mZnNldHMgZnJvbSBwYXJ0cyBtZXRhZGF0YSAoNTEyeDI1NiBzcHJpdGUsIG9yaWdpbiAwLjUsIDAuOTQgLT4gY2VudGVyPSgyNTYsIDI0MC42KSlcbiAgICBjb25zdCB3aGVlbE9mZnNldHMgPSBbXG4gICAgICB7IG94OiAoMTUwIC0gMjU2KSAqIHNjLCBveTogKDIwNSAtIDI0MC42KSAqIHNjIH0sXG4gICAgICB7IG94OiAoMzYwIC0gMjU2KSAqIHNjLCBveTogKDIwNSAtIDI0MC42KSAqIHNjIH0sXG4gICAgXTtcbiAgICBjb25zdCByV2hlZWwgPSAyNiAqIHNjO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MDBmNWZmLCAwLjkpO1xuICAgIGZvciAoY29uc3QgdyBvZiB3aGVlbE9mZnNldHMpIHtcbiAgICAgIGNvbnN0IHd4ID0gZHggKyB3Lm94O1xuICAgICAgY29uc3Qgd3kgPSBkeSArIHcub3k7XG4gICAgICBjb25zdCBjb3NBID0gTWF0aC5jb3ModGhpcy53aGVlbEFuZ2xlKTtcbiAgICAgIGNvbnN0IHNpbkEgPSBNYXRoLnNpbih0aGlzLndoZWVsQW5nbGUpO1xuICAgICAgZy5saW5lQmV0d2Vlbih3eCAtIGNvc0EgKiByV2hlZWwsIHd5IC0gc2luQSAqIHJXaGVlbCwgd3ggKyBjb3NBICogcldoZWVsLCB3eSArIHNpbkEgKiByV2hlZWwpO1xuICAgICAgZy5saW5lQmV0d2Vlbih3eCArIHNpbkEgKiByV2hlZWwsIHd5IC0gY29zQSAqIHJXaGVlbCwgd3ggLSBzaW5BICogcldoZWVsLCB3eSArIGNvc0EgKiByV2hlZWwpO1xuICAgIH1cblxuICAgIC8vIERyb2lkIHRlbGVtZXRyeSB0YWdcbiAgICBjb25zdCBzaWduID0gdGhpcy5kcm9pZFZlbCA+IDAuMDUgPyAnKycgOiAnJztcbiAgICB0aGlzLmRyb2lkVGFnVGV4dFxuICAgICAgLnNldFRleHQoYCR7dGhpcy5kcm9pZFgudG9GaXhlZCgxKX1tIHwgJHtzaWdufSR7dGhpcy5kcm9pZFZlbC50b0ZpeGVkKDEpfSBtL3NgKVxuICAgICAgLnNldENvbG9yKHRoaXMub25UcmFjayA/ICh0aGlzLmJvb3N0VGltZXIgPiAwID8gJyNmZmJlMGInIDogJyMwMGY1ZmYnKSA6ICcjZmI3MTg1JylcbiAgICAgIC5zZXRQb3NpdGlvbihcbiAgICAgICAgUGhhc2VyLk1hdGguQ2xhbXAoZHgsIEwuaGFsbHdheS54ICsgNjgsIEwuaGFsbHdheS54ICsgTC5oYWxsd2F5LncgLSA2OCksXG4gICAgICAgIGR5IC0gdGhpcy5kcm9pZFNwcml0ZS5kaXNwbGF5SGVpZ2h0IC0gNixcbiAgICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlck9zY2lsbG9zY29wZSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgcCA9IEwuZ3JhcGhQbG90O1xuICAgIGNvbnN0IGcgPSB0aGlzLmdyYXBoR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFBsb3QgYmFja2Ryb3BcbiAgICBnLmZpbGxTdHlsZSgweDA0MGExNCwgMC45Nik7XG4gICAgZy5maWxsUmVjdChwLngsIHAueSwgcC53LCBwLmgpO1xuXG4gICAgLy8gU3VidGxlIHNjaWVudGlmaWMgZ3JpZGxpbmVzXG4gICAgZm9yIChsZXQgbSA9IDA7IG0gPD0gMjA7IG0gKz0gMi41KSB7XG4gICAgICBjb25zdCB5ID0gdGhpcy5tZXRlclRvR3JhcGhZKG0pO1xuICAgICAgY29uc3QgbWFqb3IgPSBtICUgNSA9PT0gMDtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4MGUzYTVjLCBtYWpvciA/IDAuNjUgOiAwLjI4KTtcbiAgICAgIGcubGluZUJldHdlZW4ocC54LCB5LCBwLnggKyBwLncsIHkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBzID0gMDsgcyA8PSB0aGlzLmxldmVsLmR1cmF0aW9uOyBzICs9IDEpIHtcbiAgICAgIGNvbnN0IHggPSB0aGlzLnRpbWVUb1gocyk7XG4gICAgICBjb25zdCBtYWpvciA9IHMgJSAyID09PSAwO1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHgwZTNhNWMsIG1ham9yID8gMC42NSA6IDAuMjgpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCBwLnksIHgsIHAueSArIHAuaCk7XG4gICAgfVxuXG4gICAgLy8gUGxvdCBheGVzIGJvcmRlclxuICAgIGcubGluZVN0eWxlKDEuNSwgMHgzOGJkZjgsIDAuNzUpO1xuICAgIGcubGluZUJldHdlZW4ocC54LCBwLnksIHAueCwgcC55ICsgcC5oKTtcbiAgICBnLmxpbmVCZXR3ZWVuKHAueCwgcC55ICsgcC5oLCBwLnggKyBwLncsIHAueSArIHAuaCk7XG5cbiAgICAvLyBUb2xlcmFuY2UgYmFuZCBhcm91bmQgdGFyZ2V0IGdyYXBoXG4gICAgY29uc3QgcHRzID0gdGhpcy5sZXZlbC53YXlwb2ludHM7XG4gICAgY29uc3QgdG9sUHggPSAodGhpcy5sZXZlbC50b2xlcmFuY2UgLyAoVFJBQ0tfTUFYX00gLSBUUkFDS19NSU5fTSkpICogcC5oO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLnRpbWVUb1gocHRzW2ldLnQpO1xuICAgICAgY29uc3QgeTEgPSB0aGlzLm1ldGVyVG9HcmFwaFkocHRzW2ldLngpO1xuICAgICAgY29uc3QgeDIgPSB0aGlzLnRpbWVUb1gocHRzW2kgKyAxXS50KTtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5tZXRlclRvR3JhcGhZKHB0c1tpICsgMV0ueCk7XG5cbiAgICAgIGNvbnN0IHRvcDEgPSBNYXRoLm1heChwLnksIHkxIC0gdG9sUHgpO1xuICAgICAgY29uc3QgYm90MSA9IE1hdGgubWluKHAueSArIHAuaCwgeTEgKyB0b2xQeCk7XG4gICAgICBjb25zdCB0b3AyID0gTWF0aC5tYXgocC55LCB5MiAtIHRvbFB4KTtcbiAgICAgIGNvbnN0IGJvdDIgPSBNYXRoLm1pbihwLnkgKyBwLmgsIHkyICsgdG9sUHgpO1xuXG4gICAgICBnLmZpbGxTdHlsZSgweDAwZjVmZiwgMC4wODUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgxLCB0b3AxKTtcbiAgICAgIGcubGluZVRvKHgyLCB0b3AyKTtcbiAgICAgIGcubGluZVRvKHgyLCBib3QyKTtcbiAgICAgIGcubGluZVRvKHgxLCBib3QxKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IHJlZmVyZW5jZSBjdXJ2ZSAoZGFzaGVkIGdsb3dpbmcgc2NpLWZpIGxpbmUpXG4gICAgY29uc3QgYWN0aXZlU2VnID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IGdldFNlZ21lbnRJbmRleCh0aGlzLmxldmVsLCB0aGlzLnNpbVRpbWUpIDogLTE7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCB4MSA9IHRoaXMudGltZVRvWChwdHNbaV0udCk7XG4gICAgICBjb25zdCB5MSA9IHRoaXMubWV0ZXJUb0dyYXBoWShwdHNbaV0ueCk7XG4gICAgICBjb25zdCB4MiA9IHRoaXMudGltZVRvWChwdHNbaSArIDFdLnQpO1xuICAgICAgY29uc3QgeTIgPSB0aGlzLm1ldGVyVG9HcmFwaFkocHRzW2kgKyAxXS54KTtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IGkgPT09IGFjdGl2ZVNlZztcblxuICAgICAgLy8gU29mdCBvdXRlciBnbG93XG4gICAgICBnLmxpbmVTdHlsZShpc0N1cnJlbnQgPyA2IDogNCwgMHgwZWE1ZTksIGlzQ3VycmVudCA/IDAuMjUgOiAwLjE0KTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuXG4gICAgICAvLyBEYXNoZWQgY29yZVxuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCB4MSwgeTEsIHgyLCB5MiwgaXNDdXJyZW50ID8gMHg2N2U4ZjkgOiAweDM4YmRmOCwgaXNDdXJyZW50ID8gMC45NSA6IDAuNzIsIDEwLCA2KTtcbiAgICB9XG5cbiAgICAvLyBTbG9wZSB0cmFuc2l0aW9uIHZlcnRleCBub2Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB2eCA9IHRoaXMudGltZVRvWChwdHNbaV0udCk7XG4gICAgICBjb25zdCB2eSA9IHRoaXMubWV0ZXJUb0dyYXBoWShwdHNbaV0ueCk7XG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmNoZWNrZWRWZXJ0aWNlcy5oYXMoaSk7XG4gICAgICBnLmZpbGxTdHlsZShoaXQgPyAweDAwZjVmZiA6IDB4MGVhNWU5LCBoaXQgPyAwLjk1IDogMC43NSk7XG4gICAgICBnLmZpbGxDaXJjbGUodngsIHZ5LCBoaXQgPyA1LjUgOiA0KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgMHhlMGZmZmYsIDAuODUpO1xuICAgICAgZy5zdHJva2VDaXJjbGUodngsIHZ5LCBoaXQgPyA1LjUgOiA0KTtcbiAgICB9XG5cbiAgICAvLyBFeHBhbmRpbmcgY3lhbiBwdWxzZSByaXBwbGVzIG9uIGFjY3VyYXRlIHNsb3BlIHRyYW5zaXRpb25zXG4gICAgZm9yIChjb25zdCByaXAgb2YgdGhpcy5yaXBwbGVzKSB7XG4gICAgICBjb25zdCBwcm9nID0gcmlwLmFnZSAvIHJpcC5tYXhBZ2U7XG4gICAgICBjb25zdCByeCA9IHRoaXMudGltZVRvWChyaXAudCk7XG4gICAgICBjb25zdCByeSA9IHRoaXMubWV0ZXJUb0dyYXBoWShyaXAueCk7XG4gICAgICBjb25zdCByYWRpdXMgPSA4ICsgcHJvZyAqIE1hdGgubWluKHAudywgcC5oKSAqIDAuNTU7XG4gICAgICBjb25zdCBhbHBoYSA9ICgxIC0gcHJvZykgKiAwLjg1O1xuICAgICAgZy5saW5lU3R5bGUoMyAqICgxIC0gcHJvZykgKyAxLCAweDAwZjVmZiwgYWxwaGEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUocngsIHJ5LCByYWRpdXMpO1xuICAgICAgZy5saW5lU3R5bGUoMS41LCAweGUwZmZmZiwgYWxwaGEgKiAwLjY1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHJ4LCByeSwgcmFkaXVzICogMC42Mik7XG4gICAgfVxuXG4gICAgLy8gTGl2ZSBtb3Rpb24gdHJhY2UgKG11bHRpLXBhc3MgbmVvbi1jeWFuIG9zY2lsbG9zY29wZSBiZWFtKVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJyAmJiB0aGlzLnRyYWNlLmxlbmd0aCA+IDEpIHtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy50cmFjZS5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBwcmV2ID0gdGhpcy50cmFjZVtpIC0gMV07XG4gICAgICAgIGNvbnN0IGN1cnIgPSB0aGlzLnRyYWNlW2ldO1xuICAgICAgICBjb25zdCB4MSA9IHRoaXMudGltZVRvWChwcmV2LnQpO1xuICAgICAgICBjb25zdCB5MSA9IHRoaXMubWV0ZXJUb0dyYXBoWShwcmV2LngpO1xuICAgICAgICBjb25zdCB4MiA9IHRoaXMudGltZVRvWChjdXJyLnQpO1xuICAgICAgICBjb25zdCB5MiA9IHRoaXMubWV0ZXJUb0dyYXBoWShjdXJyLngpO1xuXG4gICAgICAgIGNvbnN0IGJlYW1Db2xvciA9IGN1cnIub25UcmFjayA/IDB4MDBmNWZmIDogMHhmZjNiN2Y7XG4gICAgICAgIGNvbnN0IGNvcmVDb2xvciA9IGN1cnIub25UcmFjayA/IDB4ZTBmZmZmIDogMHhmZmIzY2M7XG5cbiAgICAgICAgZy5saW5lU3R5bGUoNywgYmVhbUNvbG9yLCAwLjI0KTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIGJlYW1Db2xvciwgMC45NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLjIsIGNvcmVDb2xvciwgMC45NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgfVxuXG4gICAgICAvLyBMaXZlIHZlcnRpY2FsIHNjYW5uZXIgc3dlZXAgYmVhbSAmIGdsb3dpbmcgY3Vyc29yIGRvdFxuICAgICAgY29uc3QgY3VyWCA9IHRoaXMudGltZVRvWCh0aGlzLnNpbVRpbWUpO1xuICAgICAgY29uc3QgY3VyWSA9IHRoaXMubWV0ZXJUb0dyYXBoWSh0aGlzLmRyb2lkWCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIHRoaXMub25UcmFjayA/IDB4MDBmNWZmIDogMHhmZjNiN2YsIDAuNDUpO1xuICAgICAgZy5saW5lQmV0d2VlbihjdXJYLCBwLnksIGN1clgsIHAueSArIHAuaCk7XG5cbiAgICAgIGcuZmlsbFN0eWxlKHRoaXMub25UcmFjayA/IDB4MDBmNWZmIDogMHhmZjNiN2YsIDAuMyk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3VyWCwgY3VyWSwgMTIpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN1clgsIGN1clksIDQuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXIsXG4gICAgZGFzaExlbjogbnVtYmVyLFxuICAgIGdhcExlbjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkeCA9IHgyIC0geDE7XG4gICAgY29uc3QgZHkgPSB5MiAtIHkxO1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgaWYgKGRpc3QgPCAwLjAxKSByZXR1cm47XG4gICAgY29uc3QgdXggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgdXkgPSBkeSAvIGRpc3Q7XG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIGFscGhhKTtcbiAgICBsZXQgZCA9IDA7XG4gICAgd2hpbGUgKGQgPCBkaXN0KSB7XG4gICAgICBjb25zdCBzZWdFbmQgPSBNYXRoLm1pbihkaXN0LCBkICsgZGFzaExlbik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgxICsgdXggKiBkLCB5MSArIHV5ICogZCwgeDEgKyB1eCAqIHNlZ0VuZCwgeTEgKyB1eSAqIHNlZ0VuZCk7XG4gICAgICBkICs9IGRhc2hMZW4gKyBnYXBMZW47XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHbGl0Y2hPdmVybGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmdsaXRjaEdmeDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmdsaXRjaEludGVuc2l0eSA8IDAuMDYpIHtcbiAgICAgIHRoaXMud2FybmluZ1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgcCA9IHRoaXMubGF5b3V0LmdyYXBoUGxvdDtcbiAgICBjb25zdCBpbnRlbnNpdHkgPSB0aGlzLmdsaXRjaEludGVuc2l0eTtcblxuICAgIC8vIFJlZC9tYWdlbnRhIHdhcm5pbmcgYm9yZGVyIGZsYXNoIGFyb3VuZCBvc2NpbGxvc2NvcGVcbiAgICBnLmxpbmVTdHlsZSgzLCAweGZmM2I3ZiwgaW50ZW5zaXR5ICogMC44NSk7XG4gICAgZy5zdHJva2VSZWN0KHAueCwgcC55LCBwLncsIHAuaCk7XG5cbiAgICAvLyBIb3Jpem9udGFsIGdsaXRjaCBzdGF0aWMgdGVhciBiYXJzXG4gICAgY29uc3QgYmFyQ291bnQgPSBNYXRoLmZsb29yKDQgKyBpbnRlbnNpdHkgKiAxMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBiYXJDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBieSA9IHAueSArIE1hdGgucmFuZG9tKCkgKiBwLmg7XG4gICAgICBjb25zdCBiaCA9IDIgKyBNYXRoLnJhbmRvbSgpICogKDYgKiBpbnRlbnNpdHkpO1xuICAgICAgY29uc3QgYnggPSBwLnggKyBNYXRoLnJhbmRvbSgpICogKHAudyAqIDAuMjUpO1xuICAgICAgY29uc3QgYncgPSBwLncgKiAoMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjY1KTtcbiAgICAgIGNvbnN0IGNvbCA9IGkgJSAyID09PSAwID8gMHhmZjNiN2YgOiAweDAwZjVmZjtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbCwgMC4xNCAqIGludGVuc2l0eSk7XG4gICAgICBnLmZpbGxSZWN0KGJ4LCBieSwgTWF0aC5taW4oYncsIHAueCArIHAudyAtIGJ4KSwgYmgpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBmdWxsLXBsb3Qgc3RhdGljIHdhc2hcbiAgICBnLmZpbGxTdHlsZSgweGZmMWU1NiwgMC4wNiAqIGludGVuc2l0eSk7XG4gICAgZy5maWxsUmVjdChwLngsIHAueSwgcC53LCBwLmgpO1xuXG4gICAgLy8gRGlyZWN0aW9uYWwgZ3VpZGFuY2UgaW4gd2FybmluZyBwaWxsXG4gICAgY29uc3QgdGFyZ2V0WCA9IGV2YWx1YXRlVGFyZ2V0UG9zaXRpb24odGhpcy5sZXZlbCwgdGhpcy5zaW1UaW1lKTtcbiAgICBjb25zdCBkaXJIaW50ID0gdGhpcy5kcm9pZFggPCB0YXJnZXRYID8gJ01PVkUgRk9SV0FSRCBcdTI1QjYnIDogJ1x1MjVDMCBSRVZFUlNFIC8gU0xPVyc7XG4gICAgdGhpcy53YXJuaW5nVGV4dFxuICAgICAgLnNldFRleHQoYFx1MjZBMCBTSUdOQUwgREVWSUFUSU9OIFx1MjAxNCAke2RpckhpbnR9YClcbiAgICAgIC5zZXRBbHBoYSgwLjcgKyAwLjMgKiBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMikpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ29udHJvbHMoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmNvbnRyb2xzR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgQ09OVFJPTF9CVVRUT05TLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCByID0gTC5idXR0b25SZWN0c1tpXTtcbiAgICAgIGNvbnN0IHNwZWMgPSBDT05UUk9MX0JVVFRPTlNbaV07XG5cbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gc3BlYy5pc0Jvb3N0ID8gdGhpcy5ib29zdFRpbWVyID4gMCA6IHRoaXMuYWN0aXZlVGllciA9PT0gc3BlYy50aWVyO1xuICAgICAgY29uc3QgYm9vc3RSZWFkeSA9IHNwZWMuaXNCb29zdCAmJiB0aGlzLmJvb3N0Q2hhcmdlcyA+IDA7XG5cbiAgICAgIC8vIEJhc2UgZmlsbFxuICAgICAgY29uc3QgZmlsbENvbCA9IGlzQWN0aXZlID8gc3BlYy5hY2NlbnQgOiAweDBiMTcyYTtcbiAgICAgIGNvbnN0IGZpbGxBbHBoYSA9IGlzQWN0aXZlID8gMC4yOCA6IDAuOTQ7XG4gICAgICBnLmZpbGxTdHlsZShmaWxsQ29sLCBmaWxsQWxwaGEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoci54LCByLnksIHIudywgci5oLCA3KTtcblxuICAgICAgLy8gQm9yZGVyXG4gICAgICBjb25zdCBib3JkZXJDb2wgPSBpc0FjdGl2ZSA/IHNwZWMuYWNjZW50IDogYm9vc3RSZWFkeSA/IDB4ZmZiZTBiIDogMHgxZTNhNWY7XG4gICAgICBjb25zdCBib3JkZXJXID0gaXNBY3RpdmUgPyAyLjUgOiBib29zdFJlYWR5ID8gMiA6IDEuNTtcbiAgICAgIGcubGluZVN0eWxlKGJvcmRlclcsIGJvcmRlckNvbCwgaXNBY3RpdmUgfHwgYm9vc3RSZWFkeSA/IDAuOTUgOiAwLjgpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChyLngsIHIueSwgci53LCByLmgsIDcpO1xuXG4gICAgICAvLyBUb3AgYWN0aXZlIGluZGljYXRvciBiYXJcbiAgICAgIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICBnLmZpbGxTdHlsZShzcGVjLmFjY2VudCwgMC45NSk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHIueCArIDgsIHIueSArIDQsIHIudyAtIDE2LCAzLjUsIDIpO1xuICAgICAgfVxuXG4gICAgICAvLyBCb29zdCBjb3VudGRvd24gYmFyIGlmIGFjdGl2ZVxuICAgICAgaWYgKHNwZWMuaXNCb29zdCAmJiB0aGlzLmJvb3N0VGltZXIgPiAwKSB7XG4gICAgICAgIGNvbnN0IGZyYWMgPSB0aGlzLmJvb3N0VGltZXIgLyBCT09TVF9EVVJBVElPTjtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmJlMGIsIDAuMzgpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChyLnggKyAzLCByLnkgKyByLmggLSA5LCAoci53IC0gNikgKiBmcmFjLCA2LCAzKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIGJ1dHRvbiB0ZXh0IGR5bmFtaWNhbGx5XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmNvbnRyb2xMYWJlbFRleHRzW2ldO1xuICAgICAgY29uc3Qgc3ViID0gdGhpcy5jb250cm9sU3ViVGV4dHNbaV07XG5cbiAgICAgIGlmIChzcGVjLmlzQm9vc3QpIHtcbiAgICAgICAgbGJsLnNldENvbG9yKHRoaXMuYm9vc3RUaW1lciA+IDAgPyAnI2ZmZmZmZicgOiBib29zdFJlYWR5ID8gJyNmZmJlMGInIDogJyM2NDc0OGInKTtcbiAgICAgICAgY29uc3Qgc3ViU3RyID1cbiAgICAgICAgICB0aGlzLmJvb3N0VGltZXIgPiAwXG4gICAgICAgICAgICA/IGBBQ1RJVkUgJHt0aGlzLmJvb3N0VGltZXIudG9GaXhlZCgxKX1zYFxuICAgICAgICAgICAgOiBMLmlzQ29hcnNlXG4gICAgICAgICAgICAgID8gYENIQVJHRVM6ICR7dGhpcy5ib29zdENoYXJnZXN9YFxuICAgICAgICAgICAgICA6IGBcdTAwRDcke3RoaXMuYm9vc3RDaGFyZ2VzfSBbJHtzcGVjLmtleUhpbnR9XWA7XG4gICAgICAgIHN1Yi5zZXRUZXh0KHN1YlN0cikuc2V0Q29sb3IoYm9vc3RSZWFkeSB8fCB0aGlzLmJvb3N0VGltZXIgPiAwID8gJyNmZGU2OGEnIDogJyM0NzU1NjknKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxibC5zZXRDb2xvcihpc0FjdGl2ZSA/ICcjZmZmZmZmJyA6ICcjYmFlNmZkJyk7XG4gICAgICAgIGNvbnN0IHN1YlN0ciA9IEwuaXNDb2Fyc2UgfHwgTC5jb21wYWN0ID8gc3BlYy5zcGVlZFRleHQgOiBgJHtzcGVjLnNwZWVkVGV4dH0gWyR7c3BlYy5rZXlIaW50fV1gO1xuICAgICAgICBzdWIuc2V0VGV4dChzdWJTdHIpLnNldENvbG9yKGlzQWN0aXZlID8gJyNlMGZmZmYnIDogJyM2NDc0OGInKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNhbGxvdXRzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jYWxsb3V0VGV4dHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGN0ID0gdGhpcy5jYWxsb3V0VGV4dHNbaV07XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGlmICghYykge1xuICAgICAgICBjdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBwcm9nID0gYy5hZ2UgLyBjLm1heEFnZTtcbiAgICAgIGN0LnNldFRleHQoYy50ZXh0KVxuICAgICAgICAuc2V0Q29sb3IoYy5jb2xvcilcbiAgICAgICAgLnNldFBvc2l0aW9uKGMueCwgYy55IC0gcHJvZyAqIDI4KVxuICAgICAgICAuc2V0QWxwaGEoMSAtIHByb2cgKiBwcm9nKVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheUdmeC5jbGVhcigpO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vdmVybGF5SGl0UmVjdHMgPSBbXTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3ggPSBMLndpZHRoICogMC41O1xuICAgIGNvbnN0IGN5ID0gTC5oZWlnaHQgKiAwLjU7XG5cbiAgICAvLyBTdWJ0bGUgZGFyayB2aWduZXR0ZSBiYWNrZHJvcCBvdmVyIGxpdmUgc2NlbmVcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKDB4MDQwYTE0LCAwLjcyKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFJlY3QoMCwgMCwgTC53aWR0aCwgTC5oZWlnaHQpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbihMLndpZHRoIC0gMjgsIEwuY29tcGFjdCA/IDU2MCA6IDY0MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihMLmhlaWdodCAtIDI0LCBMLmNvbXBhY3QgPyAzMTAgOiA0MTApO1xuICAgIGNvbnN0IGNhcmRYID0gY3ggLSBjYXJkVyAqIDAuNTtcbiAgICBjb25zdCBjYXJkWSA9IGN5IC0gY2FyZEggKiAwLjU7XG5cbiAgICAvLyBTY2ktZmkgY2FyZCBmcmFtZSB3aXRoIGdsb3dpbmcgY3lhbiBjb3JuZXIgYnJhY2tldHNcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKDB4MDgxMzI0LCAwLjk2KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAxMCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgyLCAweDAwZjVmZiwgMC44KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDEwKTtcblxuICAgIC8vIENvcm5lciBicmFja2V0c1xuICAgIGNvbnN0IGJMZW4gPSAxODtcbiAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKDMuNSwgMHg2N2U4ZjksIDEpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihjYXJkWCAtIDIsIGNhcmRZICsgYkxlbiwgY2FyZFggLSAyLCBjYXJkWSAtIDIpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihjYXJkWCAtIDIsIGNhcmRZIC0gMiwgY2FyZFggKyBiTGVuLCBjYXJkWSAtIDIpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihjYXJkWCArIGNhcmRXIC0gYkxlbiwgY2FyZFkgLSAyLCBjYXJkWCArIGNhcmRXICsgMiwgY2FyZFkgLSAyKTtcbiAgICB0aGlzLm92ZXJsYXlHZngubGluZUJldHdlZW4oY2FyZFggKyBjYXJkVyArIDIsIGNhcmRZIC0gMiwgY2FyZFggKyBjYXJkVyArIDIsIGNhcmRZICsgYkxlbik7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVCZXR3ZWVuKGNhcmRYIC0gMiwgY2FyZFkgKyBjYXJkSCAtIGJMZW4sIGNhcmRYIC0gMiwgY2FyZFkgKyBjYXJkSCArIDIpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihjYXJkWCAtIDIsIGNhcmRZICsgY2FyZEggKyAyLCBjYXJkWCArIGJMZW4sIGNhcmRZICsgY2FyZEggKyAyKTtcbiAgICB0aGlzLm92ZXJsYXlHZngubGluZUJldHdlZW4oY2FyZFggKyBjYXJkVyAtIGJMZW4sIGNhcmRZICsgY2FyZEggKyAyLCBjYXJkWCArIGNhcmRXICsgMiwgY2FyZFkgKyBjYXJkSCArIDIpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5saW5lQmV0d2VlbihjYXJkWCArIGNhcmRXICsgMiwgY2FyZFkgKyBjYXJkSCArIDIsIGNhcmRYICsgY2FyZFcgKyAyLCBjYXJkWSArIGNhcmRIIC0gYkxlbik7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYnVpbGRUaXRsZU1vZGFsKGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idWlsZFJlc3VsdE1vZGFsKGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRIKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVNb2RhbCh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHggKyB3ICogMC41O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLmxheW91dC5jb21wYWN0O1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCB5ICsgKGNvbXBhY3QgPyAyNiA6IDM4KSwgJ1NFQ1VSSVRZIFNDQU5ORVIgQ0FMSUJSQVRJT04nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMzhiZGY4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHkgKyAoY29tcGFjdCA/IDU2IDogNzgpLCAnR1JBUEggUlVOTkVSJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzBweCcgOiAnNDRweCcsXG4gICAgICAgICAgY29sb3I6ICcjMDBmNWZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHkgKyAoY29tcGFjdCA/IDgyIDogMTE0KSwgJ1BPU0lUSU9OLVRJTUUgTEFCJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2UwZjdmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgLy8gQ29uY2lzZSBwaHlzaWNzIHJ1bGVzIGxlZ2VuZFxuICAgIGNvbnN0IHJ1bGVzID0gY29tcGFjdFxuICAgICAgPyAnVVAgU0xPUEUgPSBGT1JXQVJEICBcdTIwMjIgIEZMQVQgPSBTVE9QICgwKSAgXHUyMDIyICBET1dOID0gUkVWRVJTRSdcbiAgICAgIDogJ1BpbG90IHRoZSB3aGVlbGVkIGRyb2lkIGFsb25nIHRoZSAwbVx1MjAxMzIwbSBsYXNlciBoYWxsd2F5IHRvIG1hdGNoXFxudGhlIHRhcmdldCBQb3NpdGlvbi1UaW1lIGdyYXBoLiBTdGVlcCA9IEZhc3QvQm9vc3QgXHUyMDIyIEZsYXQgPSBTdG9wIFx1MjAyMiBEb3duID0gUmV2ZXJzZSc7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCB5ICsgKGNvbXBhY3QgPyAxMTQgOiAxNjQpLCBydWxlcywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8nLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIC8vIENvbnRyb2wgcHJvbXB0IChkZXZpY2UtYXdhcmUpXG4gICAgY29uc3QgY3RybENvcHkgPSB0aGlzLmxheW91dC5pc0NvYXJzZVxuICAgICAgPyAnVEFQIFRIUk9UVExFIEJVVFRPTlMgQkVMT1cgVE8gTUFUQ0ggU0xPUEVTJ1xuICAgICAgOiAnS0VZUzogQS9EIG9yIEFSUk9XUyAoK1cvVVAgRkFTVCkgXHUyMDIyIDEtNSBHRUFSUyBcdTIwMjIgU1BBQ0UgQk9PU1QgXHUyMDIyIE9SIENMSUNLIERFQ0snO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgeSArIChjb21wYWN0ID8gMTQwIDogMjEwKSwgY3RybENvcHksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICAvLyBTZWN1cml0eSBDbGVhcmFuY2UgbGV2ZWwgc2VsZWN0b3IgcGlsbHNcbiAgICBjb25zdCBwaWxsWSA9IHkgKyAoY29tcGFjdCA/IDE4MiA6IDI2NCk7XG4gICAgY29uc3QgcGlsbFcgPSBjb21wYWN0ID8gNzQgOiA4NDtcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAzNiA6IDQyO1xuICAgIGNvbnN0IHBpbGxHYXAgPSBjb21wYWN0ID8gOCA6IDEwO1xuICAgIGNvbnN0IHRvdGFsVyA9IExFVkVMUy5sZW5ndGggKiBwaWxsVyArIChMRVZFTFMubGVuZ3RoIC0gMSkgKiBwaWxsR2FwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IGN4IC0gdG90YWxXICogMC41O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMRVZFTFMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGx2ID0gTEVWRUxTW2ldO1xuICAgICAgY29uc3QgcHggPSBzdGFydFggKyBpICogKHBpbGxXICsgcGlsbEdhcCk7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IGkgPT09IHRoaXMubGV2ZWxJbmRleDtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gbHYuaWQgPD0gdGhpcy5wcm9ncmVzcy51bmxvY2tlZExldmVsO1xuICAgICAgY29uc3QgYmVzdFJhbmsgPSB0aGlzLnByb2dyZXNzLmJlc3RSYW5rW2x2LmlkXTtcblxuICAgICAgY29uc3QgcmVjdDogUmVjdCA9IHsgeDogcHgsIHk6IHBpbGxZIC0gcGlsbEggKiAwLjUsIHc6IHBpbGxXLCBoOiBwaWxsSCB9O1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZShzZWxlY3RlZCA/IDB4MDBmNWZmIDogdW5sb2NrZWQgPyAweDBmMjIzOCA6IDB4MDkxMTFmLCBzZWxlY3RlZCA/IDAuMjUgOiAwLjkyKTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5maWxsUm91bmRlZFJlY3QocmVjdC54LCByZWN0LnksIHJlY3QudywgcmVjdC5oLCA1KTtcbiAgICAgIHRoaXMub3ZlcmxheUdmeC5saW5lU3R5bGUoc2VsZWN0ZWQgPyAyIDogMS4yLCBzZWxlY3RlZCA/IDB4MDBmNWZmIDogdW5sb2NrZWQgPyAweDM4YmRmOCA6IDB4MzM0MTU1LCAwLjkpO1xuICAgICAgdGhpcy5vdmVybGF5R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHJlY3QueCwgcmVjdC55LCByZWN0LncsIHJlY3QuaCwgNSk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gYmVzdFJhbmsgPyBgJHtsdi5jb2RlfSBbJHtiZXN0UmFua31dYCA6IGx2LmNvZGU7XG4gICAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHB4ICsgcGlsbFcgKiAwLjUsIHBpbGxZLCBsYWJlbCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6IHNlbGVjdGVkID8gJyNmZmZmZmYnIDogdW5sb2NrZWQgPyAnIzdkZDNmYycgOiAnIzQ3NTU2OScsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgICApO1xuXG4gICAgICB0aGlzLm92ZXJsYXlIaXRSZWN0cy5wdXNoKHtcbiAgICAgICAgcmVjdCxcbiAgICAgICAgYWN0aW9uOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5wcmVwYXJlTGV2ZWwoaSwgZmFsc2UpO1xuICAgICAgICAgIHRoaXMucmVidWlsZE92ZXJsYXkoKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMjQwIDogMjgwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDYgOiA1NDtcbiAgICBjb25zdCBidG5SZWN0OiBSZWN0ID0geyB4OiBjeCAtIGJ0blcgKiAwLjUsIHk6IHkgKyBoIC0gYnRuSCAtIChjb21wYWN0ID8gMTggOiAyNiksIHc6IGJ0blcsIGg6IGJ0bkggfTtcblxuICAgIHRoaXMub3ZlcmxheUdmeC5maWxsU3R5bGUoMHgwMGY1ZmYsIDAuMjIpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5maWxsUm91bmRlZFJlY3QoYnRuUmVjdC54LCBidG5SZWN0LnksIGJ0blJlY3QudywgYnRuUmVjdC5oLCA4KTtcbiAgICB0aGlzLm92ZXJsYXlHZngubGluZVN0eWxlKDIuNSwgMHgwMGY1ZmYsIDEpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5zdHJva2VSb3VuZGVkUmVjdChidG5SZWN0LngsIGJ0blJlY3QueSwgYnRuUmVjdC53LCBidG5SZWN0LmgsIDgpO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBidG5SZWN0LnkgKyBidG5SZWN0LmggKiAwLjUsIGBTVEFSVCAke3RoaXMubGV2ZWwuY29kZX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIHRoaXMub3ZlcmxheUhpdFJlY3RzLnB1c2goe1xuICAgICAgcmVjdDogYnRuUmVjdCxcbiAgICAgIGFjdGlvbjogKCkgPT4gdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUmVzdWx0TW9kYWwoeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB4ICsgdyAqIDAuNTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5sYXlvdXQuY29tcGFjdDtcbiAgICBjb25zdCBjbGVhcmVkID0gdGhpcy5zY3JlZW4gPT09ICdsZXZlbGNsZWFyJztcbiAgICBjb25zdCB7IHJhbmssIGNvbG9yIH0gPSBnZXRSYW5rRm9yQWNjdXJhY3kodGhpcy5hY2N1cmFjeSk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHkgKyAoY29tcGFjdCA/IDI4IDogNDIpLCBjbGVhcmVkID8gJ0NMRUFSQU5DRSBVUEdSQURFRCcgOiAnQ0FMSUJSQVRJT04gRkFJTEVEJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjZweCcgOiAnMzZweCcsXG4gICAgICAgICAgY29sb3I6IGNsZWFyZWQgPyAnIzAwZjVmZicgOiAnI2ZiNzE4NScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCB5ICsgKGNvbXBhY3QgPyA1NiA6IDc4KSwgYCR7dGhpcy5sZXZlbC5jb2RlfSBcdTIwMTQgJHt0aGlzLmxldmVsLnRpdGxlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIC8vIFJhbmsgYmFkZ2UgJiBzdGF0cyByZWFkb3V0XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4IC0gKGNvbXBhY3QgPyAxMTAgOiAxMzApLCB5ICsgKGNvbXBhY3QgPyAxMjQgOiAxNjgpLCBgUkFOSyAke3Jhbmt9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCcsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzRweCcgOiAnNDhweCcsXG4gICAgICAgICAgY29sb3IsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgY29uc3Qgc3RhdHNMaW5lcyA9IFtcbiAgICAgIGBBQ0NVUkFDWTogICAgICR7dGhpcy5hY2N1cmFjeS50b0ZpeGVkKDEpfSVgLFxuICAgICAgYFZFUlRFWCBTWU5DOiAgJHt0aGlzLnZlcnRleEhpdHN9IC8gJHt0aGlzLnZlcnRleFRvdGFsfWAsXG4gICAgICBgVE9UQUwgU0NPUkU6ICAke01hdGgucm91bmQodGhpcy5zY29yZSl9YCxcbiAgICAgIGNsZWFyZWQgPyBgU1RBVFVTOiAgICAgICBBQ0NFU1MgR1JBTlRFRGAgOiBgU1RBVFVTOiAgICAgICBORUVEID49IDYwJSBBQ0NgLFxuICAgIF0uam9pbignXFxuJyk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggKyAoY29tcGFjdCA/IDQ2IDogNjIpLCB5ICsgKGNvbXBhY3QgPyAxMjQgOiAxNjgpLCBzdGF0c0xpbmVzLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubycsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTBmN2ZmJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogY29tcGFjdCA/IDUgOiA4LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgY29uc3QgYnRuWSA9IHkgKyBoIC0gKGNvbXBhY3QgPyA1OCA6IDc0KTtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ0IDogNTA7XG4gICAgY29uc3QgcHJpbWFyeVcgPSBjb21wYWN0ID8gMjAwIDogMjMwO1xuICAgIGNvbnN0IHNlY1cgPSBjb21wYWN0ID8gMTEwIDogMTMwO1xuICAgIGNvbnN0IGdhcCA9IDE0O1xuXG4gICAgY29uc3QgaGFzTmV4dCA9IGNsZWFyZWQgJiYgdGhpcy5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgdG90YWxCdG5zVyA9IHByaW1hcnlXICsgc2VjVyArIGdhcDtcbiAgICBjb25zdCBsZWZ0WCA9IGN4IC0gdG90YWxCdG5zVyAqIDAuNTtcblxuICAgIC8vIFByaW1hcnkgYnV0dG9uOiBOZXh0IExldmVsIG9yIFJldHJ5XG4gICAgY29uc3QgcHJpbWFyeVJlY3Q6IFJlY3QgPSB7IHg6IGxlZnRYLCB5OiBidG5ZLCB3OiBwcmltYXJ5VywgaDogYnRuSCB9O1xuICAgIHRoaXMub3ZlcmxheUdmeC5maWxsU3R5bGUoY2xlYXJlZCA/IDB4MDBmNWZmIDogMHhmYjcxODUsIDAuMjQpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5maWxsUm91bmRlZFJlY3QocHJpbWFyeVJlY3QueCwgcHJpbWFyeVJlY3QueSwgcHJpbWFyeVJlY3QudywgcHJpbWFyeVJlY3QuaCwgOCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgyLjIsIGNsZWFyZWQgPyAweDAwZjVmZiA6IDB4ZmI3MTg1LCAxKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3QocHJpbWFyeVJlY3QueCwgcHJpbWFyeVJlY3QueSwgcHJpbWFyeVJlY3QudywgcHJpbWFyeVJlY3QuaCwgOCk7XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgcHJpbWFyeVJlY3QueCArIHByaW1hcnlSZWN0LncgKiAwLjUsXG4gICAgICAgICAgcHJpbWFyeVJlY3QueSArIHByaW1hcnlSZWN0LmggKiAwLjUsXG4gICAgICAgICAgaGFzTmV4dCA/IGBORVhUOiAke0xFVkVMU1t0aGlzLmxldmVsSW5kZXggKyAxXS5jb2RlfWAgOiBjbGVhcmVkID8gJ1BMQVkgQUdBSU4nIDogJ1JFVFJZIFNFQ1RPUicsXG4gICAgICAgICAgeyBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gnLCBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JywgY29sb3I6ICcjZmZmZmZmJyB9LFxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuXG4gICAgdGhpcy5vdmVybGF5SGl0UmVjdHMucHVzaCh7XG4gICAgICByZWN0OiBwcmltYXJ5UmVjdCxcbiAgICAgIGFjdGlvbjogKCkgPT4ge1xuICAgICAgICBpZiAoaGFzTmV4dCkge1xuICAgICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwoY2xlYXJlZCA/IDAgOiB0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gU2Vjb25kYXJ5IGJ1dHRvbjogTWVudSAvIExldmVsc1xuICAgIGNvbnN0IHNlY1JlY3Q6IFJlY3QgPSB7IHg6IGxlZnRYICsgcHJpbWFyeVcgKyBnYXAsIHk6IGJ0blksIHc6IHNlY1csIGg6IGJ0bkggfTtcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFN0eWxlKDB4MGYyMjM4LCAwLjk1KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguZmlsbFJvdW5kZWRSZWN0KHNlY1JlY3QueCwgc2VjUmVjdC55LCBzZWNSZWN0LncsIHNlY1JlY3QuaCwgOCk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgxLjUsIDB4MzhiZGY4LCAwLjg1KTtcbiAgICB0aGlzLm92ZXJsYXlHZnguc3Ryb2tlUm91bmRlZFJlY3Qoc2VjUmVjdC54LCBzZWNSZWN0LnksIHNlY1JlY3Qudywgc2VjUmVjdC5oLCA4KTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChzZWNSZWN0LnggKyBzZWNSZWN0LncgKiAwLjUsIHNlY1JlY3QueSArIHNlY1JlY3QuaCAqIDAuNSwgJ1NFQ1RPUlMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM3ZGQzZmMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgKTtcblxuICAgIHRoaXMub3ZlcmxheUhpdFJlY3RzLnB1c2goe1xuICAgICAgcmVjdDogc2VjUmVjdCxcbiAgICAgIGFjdGlvbjogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICAgIHRoaXMucHJlcGFyZUxldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgICAgICB0aGlzLnJlYnVpbGRPdmVybGF5KCk7XG4gICAgICAgIHRoaXMuc3luY1NuYXBzaG90KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG59XG4iLCAiZXhwb3J0IGNsYXNzIExhYkF1ZGlvRW5naW5lIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtT3NjOiBPc2NpbGxhdG9yTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaHVtRmlsdGVyOiBCaXF1YWRGaWx0ZXJOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ2xpdGNoR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnbGl0Y2hTb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbTogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiB0aGlzLmJnbS5wYXVzZWQgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB0aGlzLm1hc3RlckdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHRoaXMubWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gdGhpcy5tdXRlZCA/IDAgOiAwLjc7XG4gICAgICAgIHRoaXMubWFzdGVyR2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBDb250aW51b3VzIHRocm90dGxlIGh1bSBvc2NpbGxhdG9yXG4gICAgICAgIHRoaXMuaHVtT3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICB0aGlzLmh1bU9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgdGhpcy5odW1Pc2MuZnJlcXVlbmN5LnZhbHVlID0gODA7XG5cbiAgICAgICAgdGhpcy5odW1GaWx0ZXIgPSB0aGlzLmN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgdGhpcy5odW1GaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgICAgdGhpcy5odW1GaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMjYwO1xuICAgICAgICB0aGlzLmh1bUZpbHRlci5RLnZhbHVlID0gMy4wO1xuXG4gICAgICAgIHRoaXMuaHVtR2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgdGhpcy5odW1HYWluLmdhaW4udmFsdWUgPSAwO1xuXG4gICAgICAgIHRoaXMuaHVtT3NjLmNvbm5lY3QodGhpcy5odW1GaWx0ZXIpO1xuICAgICAgICB0aGlzLmh1bUZpbHRlci5jb25uZWN0KHRoaXMuaHVtR2Fpbik7XG4gICAgICAgIHRoaXMuaHVtR2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgICAgIHRoaXMuaHVtT3NjLnN0YXJ0KCk7XG5cbiAgICAgICAgLy8gQ29udGludW91cyBnbGl0Y2ggc3RhdGljIG5vaXNlIGxvb3AgKG11dGVkIHVudGlsIG9mZi10cmFjaylcbiAgICAgICAgY29uc3QgYnVmZmVyU2l6ZSA9IHRoaXMuY3R4LnNhbXBsZVJhdGUgKiAxLjU7XG4gICAgICAgIGNvbnN0IG5vaXNlQnVmZmVyID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIHRoaXMuY3R4LnNhbXBsZVJhdGUpO1xuICAgICAgICBjb25zdCBvdXRwdXQgPSBub2lzZUJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgICAgICBvdXRwdXRbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIChpICUgMTkgPT09IDAgPyAxIDogMC40NSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5nbGl0Y2hTb3VyY2UgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgdGhpcy5nbGl0Y2hTb3VyY2UuYnVmZmVyID0gbm9pc2VCdWZmZXI7XG4gICAgICAgIHRoaXMuZ2xpdGNoU291cmNlLmxvb3AgPSB0cnVlO1xuXG4gICAgICAgIGNvbnN0IGdsaXRjaEZpbHRlciA9IHRoaXMuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgICBnbGl0Y2hGaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICAgIGdsaXRjaEZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSAxNDAwO1xuICAgICAgICBnbGl0Y2hGaWx0ZXIuUS52YWx1ZSA9IDEuNDtcblxuICAgICAgICB0aGlzLmdsaXRjaEdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHRoaXMuZ2xpdGNoR2Fpbi5nYWluLnZhbHVlID0gMDtcblxuICAgICAgICB0aGlzLmdsaXRjaFNvdXJjZS5jb25uZWN0KGdsaXRjaEZpbHRlcik7XG4gICAgICAgIGdsaXRjaEZpbHRlci5jb25uZWN0KHRoaXMuZ2xpdGNoR2Fpbik7XG4gICAgICAgIHRoaXMuZ2xpdGNoR2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgICAgIHRoaXMuZ2xpdGNoU291cmNlLnN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fbGFiLm1wMycpO1xuICAgICAgdGhpcy5iZ20ubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IDAuMzQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZmFpbHVyZXNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMubWFzdGVyR2FpbiAmJiB0aGlzLmN0eCkge1xuICAgICAgdGhpcy5tYXN0ZXJHYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKG11dGVkID8gMCA6IDAuNywgdGhpcy5jdHguY3VycmVudFRpbWUsIDAuMDMpO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnZvbHVtZSA9IG11dGVkID8gMCA6IDAuMzQ7XG4gICAgICBpZiAobXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB2b2lkIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ29udGludW91cyhzcGVlZEFiczogbnVtYmVyLCBib29zdEFjdGl2ZTogYm9vbGVhbiwgZ2xpdGNoSW50ZW5zaXR5OiBudW1iZXIsIHBsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLmh1bU9zYyB8fCAhdGhpcy5odW1HYWluIHx8ICF0aGlzLmh1bUZpbHRlciB8fCAhdGhpcy5nbGl0Y2hHYWluKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG5cbiAgICBpZiAoIXBsYXlpbmcgfHwgdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKDAsIG5vdywgMC4wNik7XG4gICAgICB0aGlzLmdsaXRjaEdhaW4uZ2Fpbi5zZXRUYXJnZXRBdFRpbWUoMCwgbm93LCAwLjA1KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUaHJvdHRsZSBodW0gcHJvcG9ydGlvbmFsIHRvIHNwZWVkXG4gICAgY29uc3QgdGFyZ2V0RnJlcSA9IHNwZWVkQWJzIDwgMC4wNSA/IDY1IDogOTAgKyBzcGVlZEFicyAqIDM2ICsgKGJvb3N0QWN0aXZlID8gODUgOiAwKTtcbiAgICBjb25zdCB0YXJnZXRGaWx0ZXIgPSBzcGVlZEFicyA8IDAuMDUgPyAxODAgOiAzMjAgKyBzcGVlZEFicyAqIDExMCArIChib29zdEFjdGl2ZSA/IDQwMCA6IDApO1xuICAgIGNvbnN0IHRhcmdldEdhaW4gPSBzcGVlZEFicyA8IDAuMDUgPyAwLjAxMiA6IE1hdGgubWluKDAuMTEsIDAuMDMgKyBzcGVlZEFicyAqIDAuMDE1ICsgKGJvb3N0QWN0aXZlID8gMC4wMjUgOiAwKSk7XG5cbiAgICB0aGlzLmh1bU9zYy5mcmVxdWVuY3kuc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEZyZXEsIG5vdywgMC4wNSk7XG4gICAgdGhpcy5odW1GaWx0ZXIuZnJlcXVlbmN5LnNldFRhcmdldEF0VGltZSh0YXJnZXRGaWx0ZXIsIG5vdywgMC4wNSk7XG4gICAgdGhpcy5odW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldEdhaW4sIG5vdywgMC4wNSk7XG5cbiAgICAvLyBHbGl0Y2ggc3RhdGljIGJ1enogd2hlbiBvZmYtdHJhY2tcbiAgICBjb25zdCB0YXJnZXRHbGl0Y2ggPSBnbGl0Y2hJbnRlbnNpdHkgPiAwLjA1ID8gTWF0aC5taW4oMC4xNCwgZ2xpdGNoSW50ZW5zaXR5ICogMC4xNCkgOiAwO1xuICAgIHRoaXMuZ2xpdGNoR2Fpbi5nYWluLnNldFRhcmdldEF0VGltZSh0YXJnZXRHbGl0Y2gsIG5vdywgMC4wNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKHBpdGNoID0gNjIwKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShwaXRjaCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUocGl0Y2ggKiAxLjM1LCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNTUpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheVZlcnRleFB1bHNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbiB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbODgwLCAxMzE4LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBvc2MgPSB0aGlzLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGlkeCAqIDAuMDQ1O1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMzIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlCb29zdFBpY2t1cCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4gfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IHRoaXMuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzU4Ny4zMywgODgwLCAxMTc0LjY2XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbikgcmV0dXJuO1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgaWR4ICogMC4wNDtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMjIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5tYXN0ZXJHYWluKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuMjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlCb29zdEFjdGl2YXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbiB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gdGhpcy5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5MjAsIG5vdyArIDAuMjYpO1xuXG4gICAgY29uc3QgZmlsdGVyID0gdGhpcy5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNDAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNDAwLCBub3cgKyAwLjI2KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjMyKTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zNCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsZWFyYW5jZUZhbmZhcmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDExNzQuNjZdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGlmICghdGhpcy5jdHggfHwgIXRoaXMubWFzdGVyR2FpbikgcmV0dXJuO1xuICAgICAgY29uc3Qgb3NjID0gdGhpcy5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIGNvbnN0IHN0YXJ0ID0gbm93ICsgaSAqIDAuMDc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIHN0YXJ0ICsgMC4wMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjU1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFpbFRvbmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN0eCB8fCAhdGhpcy5tYXN0ZXJHYWluIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSB0aGlzLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFszMjAsIDI0MCwgMTc1XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY3R4IHx8ICF0aGlzLm1hc3RlckdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG9zYyA9IHRoaXMuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGkgKiAwLjExO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xMiwgc3RhcnQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0ICsgMC4yKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMubWFzdGVyR2Fpbik7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjIyKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImV4cG9ydCBpbnRlcmZhY2UgUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBMYWJMYXlvdXQge1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgaXNDb2Fyc2U6IGJvb2xlYW47XG4gIGh1ZDogUmVjdDtcbiAgaGFsbHdheTogUmVjdDtcbiAgdHJhY2tMZWZ0OiBudW1iZXI7XG4gIHRyYWNrUmlnaHQ6IG51bWJlcjtcbiAgdHJhY2tZOiBudW1iZXI7XG4gIGdyYXBoT3V0ZXI6IFJlY3Q7XG4gIGdyYXBoUGxvdDogUmVjdDtcbiAgY29udHJvbHM6IFJlY3Q7XG4gIGJ1dHRvblJlY3RzOiBSZWN0W107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogTGFiTGF5b3V0IHtcbiAgY29uc3QgY29tcGFjdCA9IGhlaWdodCA8IDUwMCB8fCB3aWR0aCA8IDg2MDtcbiAgY29uc3QgaXNDb2Fyc2UgPVxuICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgdHlwZW9mIHdpbmRvdy5tYXRjaE1lZGlhID09PSAnZnVuY3Rpb24nICYmXG4gICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDEwIDogMTg7XG4gIGNvbnN0IHBhZFRvcCA9IGNvbXBhY3QgPyA2IDogMTA7XG4gIGNvbnN0IHBhZEJvdHRvbSA9IGNvbXBhY3QgPyA2IDogMTA7XG4gIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG5cbiAgLy8gVG9wIEhVRCBiYXIgKGxlYXZlIGV4dHJhIGxlZnQgY2xlYXJhbmNlIG9uIG1vYmlsZS9jb21wYWN0IGZvciBob3N0IHBsYXkgbWVudSlcbiAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyAzOCA6IDQ4O1xuICBjb25zdCBodWRMZWZ0ID0gY29tcGFjdCA/IE1hdGgubWF4KHBhZFgsIDEyKSA6IHBhZFg7XG4gIGNvbnN0IGh1ZDogUmVjdCA9IHtcbiAgICB4OiBodWRMZWZ0LFxuICAgIHk6IHBhZFRvcCxcbiAgICB3OiB3aWR0aCAtIGh1ZExlZnQgLSBwYWRYLFxuICAgIGg6IGh1ZEgsXG4gIH07XG5cbiAgLy8gQm90dG9tIHRocm90dGxlIGNvbnRyb2wgZGVjayAoa2VlcCA+PSA0OHB4IHRhbGwgb24gbW9iaWxlIGZvciB0aHVtYiBjb21mb3J0KVxuICBjb25zdCBjb250cm9sc0ggPSBjb21wYWN0ID8gTWF0aC5tYXgoNTQsIE1hdGgubWluKDY4LCBNYXRoLnJvdW5kKGhlaWdodCAqIDAuMTY1KSkpIDogTWF0aC5tYXgoNzYsIE1hdGgubWluKDkyLCBNYXRoLnJvdW5kKGhlaWdodCAqIDAuMTMpKSk7XG4gIGNvbnN0IGNvbnRyb2xzOiBSZWN0ID0ge1xuICAgIHg6IHBhZFgsXG4gICAgeTogaGVpZ2h0IC0gcGFkQm90dG9tIC0gY29udHJvbHNILFxuICAgIHc6IHdpZHRoIC0gcGFkWCAqIDIsXG4gICAgaDogY29udHJvbHNILFxuICB9O1xuXG4gIC8vIFJlbWFpbmluZyB2ZXJ0aWNhbCBzcGFjZSBzcGxpdCBiZXR3ZWVuIDFEIExhc2VyIEhhbGx3YXkgKHRvcCkgYW5kIE9zY2lsbG9zY29wZSBHcmFwaCAobWFpbilcbiAgY29uc3QgbWlkVG9wID0gaHVkLnkgKyBodWQuaCArIGdhcDtcbiAgY29uc3QgbWlkQm90dG9tID0gY29udHJvbHMueSAtIGdhcDtcbiAgY29uc3QgbWlkQXZhaWwgPSBNYXRoLm1heCgxNjAsIG1pZEJvdHRvbSAtIG1pZFRvcCk7XG5cbiAgY29uc3QgaGFsbHdheUggPSBNYXRoLm1heChjb21wYWN0ID8gODQgOiAxMjgsIE1hdGgubWluKGNvbXBhY3QgPyAxMTYgOiAxODQsIE1hdGgucm91bmQobWlkQXZhaWwgKiAwLjMxKSkpO1xuICBjb25zdCBoYWxsd2F5OiBSZWN0ID0ge1xuICAgIHg6IHBhZFgsXG4gICAgeTogbWlkVG9wLFxuICAgIHc6IHdpZHRoIC0gcGFkWCAqIDIsXG4gICAgaDogaGFsbHdheUgsXG4gIH07XG5cbiAgY29uc3QgdHJhY2tJbnNldCA9IGNvbXBhY3QgPyA0MiA6IDY4O1xuICBjb25zdCB0cmFja0xlZnQgPSBoYWxsd2F5LnggKyB0cmFja0luc2V0O1xuICBjb25zdCB0cmFja1JpZ2h0ID0gaGFsbHdheS54ICsgaGFsbHdheS53IC0gdHJhY2tJbnNldDtcbiAgY29uc3QgdHJhY2tZID0gaGFsbHdheS55ICsgaGFsbHdheS5oIC0gKGNvbXBhY3QgPyAyNCA6IDM0KTtcblxuICBjb25zdCBncmFwaE91dGVyWSA9IGhhbGx3YXkueSArIGhhbGx3YXkuaCArIGdhcDtcbiAgY29uc3QgZ3JhcGhPdXRlckggPSBNYXRoLm1heCgxMDAsIG1pZEJvdHRvbSAtIGdyYXBoT3V0ZXJZKTtcbiAgY29uc3QgZ3JhcGhPdXRlcjogUmVjdCA9IHtcbiAgICB4OiBwYWRYLFxuICAgIHk6IGdyYXBoT3V0ZXJZLFxuICAgIHc6IHdpZHRoIC0gcGFkWCAqIDIsXG4gICAgaDogZ3JhcGhPdXRlckgsXG4gIH07XG5cbiAgLy8gSW5uZXIgb3NjaWxsb3Njb3BlIHBsb3QgYXJlYSAocm9vbSBmb3IgWS1heGlzIGxhYmVscyBvbiBsZWZ0IGFuZCBYLWF4aXMgbGFiZWxzIGF0IGJvdHRvbSlcbiAgY29uc3QgcGxvdFBhZEwgPSBjb21wYWN0ID8gNDggOiA2NjtcbiAgY29uc3QgcGxvdFBhZFIgPSBjb21wYWN0ID8gMTggOiAyODtcbiAgY29uc3QgcGxvdFBhZFQgPSBjb21wYWN0ID8gMjIgOiAzMDtcbiAgY29uc3QgcGxvdFBhZEIgPSBjb21wYWN0ID8gMjggOiAzODtcbiAgY29uc3QgZ3JhcGhQbG90OiBSZWN0ID0ge1xuICAgIHg6IGdyYXBoT3V0ZXIueCArIHBsb3RQYWRMLFxuICAgIHk6IGdyYXBoT3V0ZXIueSArIHBsb3RQYWRULFxuICAgIHc6IE1hdGgubWF4KDEyMCwgZ3JhcGhPdXRlci53IC0gcGxvdFBhZEwgLSBwbG90UGFkUiksXG4gICAgaDogTWF0aC5tYXgoNjAsIGdyYXBoT3V0ZXIuaCAtIHBsb3RQYWRUIC0gcGxvdFBhZEIpLFxuICB9O1xuXG4gIC8vIDYgaW50ZXJhY3RpdmUgdGhyb3R0bGUgYnV0dG9ucyBhY3Jvc3MgdGhlIGNvbnRyb2wgZGVja1xuICBjb25zdCBidG5Db3VudCA9IDY7XG4gIGNvbnN0IGJ0bkdhcCA9IGNvbXBhY3QgPyA2IDogMTA7XG4gIGNvbnN0IHRvdGFsR2FwID0gYnRuR2FwICogKGJ0bkNvdW50IC0gMSk7XG4gIGNvbnN0IGJ0blcgPSAoY29udHJvbHMudyAtIHRvdGFsR2FwKSAvIGJ0bkNvdW50O1xuICBjb25zdCBidXR0b25SZWN0czogUmVjdFtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgYnRuQ291bnQ7IGkrKykge1xuICAgIGJ1dHRvblJlY3RzLnB1c2goe1xuICAgICAgeDogY29udHJvbHMueCArIGkgKiAoYnRuVyArIGJ0bkdhcCksXG4gICAgICB5OiBjb250cm9scy55LFxuICAgICAgdzogYnRuVyxcbiAgICAgIGg6IGNvbnRyb2xzLmgsXG4gICAgfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHdpZHRoLFxuICAgIGhlaWdodCxcbiAgICBjb21wYWN0LFxuICAgIGlzQ29hcnNlLFxuICAgIGh1ZCxcbiAgICBoYWxsd2F5LFxuICAgIHRyYWNrTGVmdCxcbiAgICB0cmFja1JpZ2h0LFxuICAgIHRyYWNrWSxcbiAgICBncmFwaE91dGVyLFxuICAgIGdyYXBoUGxvdCxcbiAgICBjb250cm9scyxcbiAgICBidXR0b25SZWN0cyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVFJBQ0tfTUlOX00gPSAwO1xuZXhwb3J0IGNvbnN0IFRSQUNLX01BWF9NID0gMjA7XG5cbmV4cG9ydCBjb25zdCBUSFJPVFRMRV9TUEVFRFM6IFJlY29yZDwtMiB8IC0xIHwgMCB8IDEgfCAyLCBudW1iZXI+ID0ge1xuICBbLTJdOiAtNC4wLFxuICBbLTFdOiAtMi4wLFxuICBbMF06IDAuMCxcbiAgWzFdOiAyLjAsXG4gIFsyXTogNC4wLFxufTtcblxuZXhwb3J0IGNvbnN0IEJPT1NUX01VTFRJUExJRVIgPSAxLjU7IC8vIDQuMCAqIDEuNSA9IDYuMCBtL3MgZm9yIHN0ZWVwIGNsaW1icyFcbmV4cG9ydCBjb25zdCBCT09TVF9EVVJBVElPTiA9IDIuNjsgLy8gc2Vjb25kc1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ0NMUi0wMScsXG4gICAgdGl0bGU6ICdDQUxJQlJBVElPTiBSVU4nLFxuICAgIHN1YnRpdGxlOiAnTWF0Y2ggY29uc3RhbnQgdmVsb2NpdHkgJiBmdWxsIHN0b3BzJyxcbiAgICBkdXJhdGlvbjogMTIsXG4gICAgdG9sZXJhbmNlOiAxLjcsXG4gICAgc3RhcnRCb29zdENoYXJnZXM6IDAsXG4gICAgc2hvd1Nsb3BlSGludHM6IHRydWUsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICB7IHQ6IDAsIHg6IDIsIGhpbnQ6ICdGV0QgU0xPVyAoKzIgbS9zKScgfSxcbiAgICAgIHsgdDogNCwgeDogMTAsIGhpbnQ6ICdIT0xEIFNUSUxMICgwIG0vcyknIH0sXG4gICAgICB7IHQ6IDcsIHg6IDEwLCBoaW50OiAnRldEIFNMT1cgKCsyIG0vcyknIH0sXG4gICAgICB7IHQ6IDEwLCB4OiAxNiwgaGludDogJ0hPTEQgU1RJTEwgKDAgbS9zKScgfSxcbiAgICAgIHsgdDogMTIsIHg6IDE2IH0sXG4gICAgXSxcbiAgICBib29zdFNwYXduczogW10sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnQ0xSLTAyJyxcbiAgICB0aXRsZTogJ1JFVFVSTiBWRUNUT1InLFxuICAgIHN1YnRpdGxlOiAnRmFzdCBjbGltYiwgaG9sZCBzdGVhZHksIHRoZW4gcmV2ZXJzZScsXG4gICAgZHVyYXRpb246IDE0LFxuICAgIHRvbGVyYW5jZTogMS42LFxuICAgIHN0YXJ0Qm9vc3RDaGFyZ2VzOiAwLFxuICAgIHNob3dTbG9wZUhpbnRzOiB0cnVlLFxuICAgIHdheXBvaW50czogW1xuICAgICAgeyB0OiAwLCB4OiAyLCBoaW50OiAnRldEIEZBU1QgKCs0IG0vcyknIH0sXG4gICAgICB7IHQ6IDMsIHg6IDE0LCBoaW50OiAnSE9MRCBTVElMTCAoMCBtL3MpJyB9LFxuICAgICAgeyB0OiA2LCB4OiAxNCwgaGludDogJ1JFViBTTE9XICgtMiBtL3MpJyB9LFxuICAgICAgeyB0OiAxMSwgeDogNCwgaGludDogJ0hPTEQgU1RJTEwgKDAgbS9zKScgfSxcbiAgICAgIHsgdDogMTQsIHg6IDQgfSxcbiAgICBdLFxuICAgIGJvb3N0U3Bhd25zOiBbXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIGNvZGU6ICdDTFItMDMnLFxuICAgIHRpdGxlOiAnRFVBTC1TUEVFRCBBU0NFTlQnLFxuICAgIHN1YnRpdGxlOiAnU2hhcnAgZ2VhciBzaGlmdHMgJiBmYXN0IHJldmVyc2FsJyxcbiAgICBkdXJhdGlvbjogMTQsXG4gICAgdG9sZXJhbmNlOiAxLjU1LFxuICAgIHN0YXJ0Qm9vc3RDaGFyZ2VzOiAxLFxuICAgIHNob3dTbG9wZUhpbnRzOiB0cnVlLFxuICAgIHdheXBvaW50czogW1xuICAgICAgeyB0OiAwLCB4OiAyLCBoaW50OiAnRldEIFNMT1cgKCsyKScgfSxcbiAgICAgIHsgdDogNCwgeDogMTAsIGhpbnQ6ICdGV0QgRkFTVCAoKzQpJyB9LFxuICAgICAgeyB0OiA2LCB4OiAxOCwgaGludDogJ0hPTEQgKDApJyB9LFxuICAgICAgeyB0OiA4LCB4OiAxOCwgaGludDogJ1JFViBGQVNUICgtNCknIH0sXG4gICAgICB7IHQ6IDExLCB4OiA2LCBoaW50OiAnRldEIFNMT1cgKCsyKScgfSxcbiAgICAgIHsgdDogMTQsIHg6IDEyIH0sXG4gICAgXSxcbiAgICBib29zdFNwYXduczogW1xuICAgICAgeyBpZDogJ2IzXzEnLCB4OiA4LCB0U3RhcnQ6IDEuMCwgdEVuZDogNi4wIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdDTFItMDQnLFxuICAgIHRpdGxlOiAnT1ZFUkRSSVZFIFNVUkdFJyxcbiAgICBzdWJ0aXRsZTogJ1VzZSBUaHJvdHRsZSBCb29zdCBmb3Igc3RlZXAgKzYgbS9zIHNsb3BlJyxcbiAgICBkdXJhdGlvbjogMTUsXG4gICAgdG9sZXJhbmNlOiAxLjU1LFxuICAgIHN0YXJ0Qm9vc3RDaGFyZ2VzOiAxLFxuICAgIHNob3dTbG9wZUhpbnRzOiB0cnVlLFxuICAgIHdheXBvaW50czogW1xuICAgICAgeyB0OiAwLCB4OiAyLCBoaW50OiAnRldEIFNMT1cgKCsyKScgfSxcbiAgICAgIHsgdDogMiwgeDogNiwgaGludDogJ0JPT1NUICsgRkFTVCAoKzYpJyB9LFxuICAgICAgeyB0OiA0LCB4OiAxOCwgaGludDogJ0hPTEQgKDApJyB9LFxuICAgICAgeyB0OiA2LCB4OiAxOCwgaGludDogJ1JFViBTTE9XICgtMiknIH0sXG4gICAgICB7IHQ6IDEwLCB4OiAxMCwgaGludDogJ1JFViBGQVNUICgtNCknIH0sXG4gICAgICB7IHQ6IDEyLCB4OiAyLCBoaW50OiAnRldEIFNMT1cgKCsyKScgfSxcbiAgICAgIHsgdDogMTUsIHg6IDggfSxcbiAgICBdLFxuICAgIGJvb3N0U3Bhd25zOiBbXG4gICAgICB7IGlkOiAnYjRfMScsIHg6IDUsIHRTdGFydDogMC4yLCB0RW5kOiAzLjUgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgY29kZTogJ0NMUi0wNScsXG4gICAgdGl0bGU6ICdTQVdUT09USCBTQ0FOTkVSJyxcbiAgICBzdWJ0aXRsZTogJ0FicnVwdCByZXZlcnNhbHMgJiBib29zdGVkIGNsaW1icycsXG4gICAgZHVyYXRpb246IDE2LFxuICAgIHRvbGVyYW5jZTogMS41LFxuICAgIHN0YXJ0Qm9vc3RDaGFyZ2VzOiAxLFxuICAgIHNob3dTbG9wZUhpbnRzOiBmYWxzZSxcbiAgICB3YXlwb2ludHM6IFtcbiAgICAgIHsgdDogMCwgeDogMiB9LFxuICAgICAgeyB0OiAyLCB4OiAxMCB9LFxuICAgICAgeyB0OiA0LCB4OiAyIH0sXG4gICAgICB7IHQ6IDYsIHg6IDIgfSxcbiAgICAgIHsgdDogOC41LCB4OiAxNyB9LFxuICAgICAgeyB0OiAxMC41LCB4OiAxNyB9LFxuICAgICAgeyB0OiAxMy41LCB4OiA1IH0sXG4gICAgICB7IHQ6IDE2LCB4OiAxMCB9LFxuICAgIF0sXG4gICAgYm9vc3RTcGF3bnM6IFtcbiAgICAgIHsgaWQ6ICdiNV8xJywgeDogNiwgdFN0YXJ0OiAwLjUsIHRFbmQ6IDQuNSB9LFxuICAgICAgeyBpZDogJ2I1XzInLCB4OiA0LCB0U3RhcnQ6IDQuMCwgdEVuZDogOC4wIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdDTFItMDYnLFxuICAgIHRpdGxlOiAnT01FR0EgUFJPVE9DT0wnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIHNlY3VyaXR5IGNsZWFyYW5jZSBnYXVudGxldCcsXG4gICAgZHVyYXRpb246IDE4LFxuICAgIHRvbGVyYW5jZTogMS40NSxcbiAgICBzdGFydEJvb3N0Q2hhcmdlczogMSxcbiAgICBzaG93U2xvcGVIaW50czogZmFsc2UsXG4gICAgd2F5cG9pbnRzOiBbXG4gICAgICB7IHQ6IDAsIHg6IDEwIH0sXG4gICAgICB7IHQ6IDIsIHg6IDIgfSxcbiAgICAgIHsgdDogNCwgeDogMiB9LFxuICAgICAgeyB0OiA2LjUsIHg6IDE3IH0sXG4gICAgICB7IHQ6IDguNSwgeDogMTMgfSxcbiAgICAgIHsgdDogMTAuNSwgeDogMTMgfSxcbiAgICAgIHsgdDogMTMsIHg6IDMgfSxcbiAgICAgIHsgdDogMTUuNSwgeDogMTggfSxcbiAgICAgIHsgdDogMTgsIHg6IDEwIH0sXG4gICAgXSxcbiAgICBib29zdFNwYXduczogW1xuICAgICAgeyBpZDogJ2I2XzEnLCB4OiA0LCB0U3RhcnQ6IDAuOCwgdEVuZDogNS4wIH0sXG4gICAgICB7IGlkOiAnYjZfMicsIHg6IDYsIHRTdGFydDogMTAuNSwgdEVuZDogMTQuNSB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVUYXJnZXRQb3NpdGlvbihsZXZlbDogTGV2ZWxDb25maWcsIHQ6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IHB0cyA9IGxldmVsLndheXBvaW50cztcbiAgaWYgKHQgPD0gcHRzWzBdLnQpIHJldHVybiBwdHNbMF0ueDtcbiAgY29uc3QgbGFzdCA9IHB0c1twdHMubGVuZ3RoIC0gMV07XG4gIGlmICh0ID49IGxhc3QudCkgcmV0dXJuIGxhc3QueDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgIGNvbnN0IGIgPSBwdHNbaSArIDFdO1xuICAgIGlmICh0ID49IGEudCAmJiB0IDw9IGIudCkge1xuICAgICAgY29uc3Qgc3BhbiA9IGIudCAtIGEudDtcbiAgICAgIGlmIChzcGFuIDw9IDApIHJldHVybiBiLng7XG4gICAgICBjb25zdCBmcmFjID0gKHQgLSBhLnQpIC8gc3BhbjtcbiAgICAgIHJldHVybiBhLnggKyAoYi54IC0gYS54KSAqIGZyYWM7XG4gICAgfVxuICB9XG4gIHJldHVybiBsYXN0Lng7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVRhcmdldFZlbG9jaXR5KGxldmVsOiBMZXZlbENvbmZpZywgdDogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgcHRzID0gbGV2ZWwud2F5cG9pbnRzO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHB0cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICBjb25zdCBhID0gcHRzW2ldO1xuICAgIGNvbnN0IGIgPSBwdHNbaSArIDFdO1xuICAgIGlmICh0ID49IGEudCAmJiB0IDwgYi50KSB7XG4gICAgICBjb25zdCBzcGFuID0gYi50IC0gYS50O1xuICAgICAgcmV0dXJuIHNwYW4gPiAwID8gKGIueCAtIGEueCkgLyBzcGFuIDogMDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTZWdtZW50SW5kZXgobGV2ZWw6IExldmVsQ29uZmlnLCB0OiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBwdHMgPSBsZXZlbC53YXlwb2ludHM7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcHRzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGlmICh0ID49IHB0c1tpXS50ICYmIHQgPCBwdHNbaSArIDFdLnQpIHJldHVybiBpO1xuICB9XG4gIHJldHVybiBNYXRoLm1heCgwLCBwdHMubGVuZ3RoIC0gMik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYW5rRm9yQWNjdXJhY3koYWNjdXJhY3k6IG51bWJlcik6IHsgcmFuazogc3RyaW5nOyBjb2xvcjogc3RyaW5nIH0ge1xuICBpZiAoYWNjdXJhY3kgPj0gOTQpIHJldHVybiB7IHJhbms6ICdTJywgY29sb3I6ICcjMDBmNWZmJyB9O1xuICBpZiAoYWNjdXJhY3kgPj0gODUpIHJldHVybiB7IHJhbms6ICdBJywgY29sb3I6ICcjNGFkZTgwJyB9O1xuICBpZiAoYWNjdXJhY3kgPj0gNzIpIHJldHVybiB7IHJhbms6ICdCJywgY29sb3I6ICcjZmFjYzE1JyB9O1xuICBpZiAoYWNjdXJhY3kgPj0gNjApIHJldHVybiB7IHJhbms6ICdDJywgY29sb3I6ICcjZmI5MjNjJyB9O1xuICByZXR1cm4geyByYW5rOiAnRicsIGNvbG9yOiAnI2Y0M2Y1ZScgfTtcbn1cbiIsICJpbXBvcnQgeyBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ2dyYXBoX3J1bm5lcl9wcm9ncmVzc192MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5jb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlZFByb2dyZXNzID0ge1xuICB1bmxvY2tlZExldmVsOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RBY2N1cmFjeToge30sXG4gIGJlc3RSYW5rOiB7fSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGYpIHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBwZi5nZXQ8U2F2ZWRQcm9ncmVzcz4oU1RPUkFHRV9LRVksIERFRkFVTFRfUFJPR1JFU1MpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA4MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKGRhdGEgJiYgdHlwZW9mIGRhdGEudW5sb2NrZWRMZXZlbCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAuLi5ERUZBVUxUX1BST0dSRVNTLFxuICAgICAgICAgIC4uLmRhdGEsXG4gICAgICAgICAgYmVzdEFjY3VyYWN5OiB7IC4uLihkYXRhLmJlc3RBY2N1cmFjeSB8fCB7fSkgfSxcbiAgICAgICAgICBiZXN0UmFuazogeyAuLi4oZGF0YS5iZXN0UmFuayB8fCB7fSkgfSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGwgdGhyb3VnaCB0byBzYWZlIGxvY2FsIGZhbGxiYWNrXG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhdykge1xuICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFNhdmVkUHJvZ3Jlc3M7XG4gICAgICByZXR1cm4ge1xuICAgICAgICAuLi5ERUZBVUxUX1BST0dSRVNTLFxuICAgICAgICAuLi5wYXJzZWQsXG4gICAgICAgIGJlc3RBY2N1cmFjeTogeyAuLi4ocGFyc2VkLmJlc3RBY2N1cmFjeSB8fCB7fSkgfSxcbiAgICAgICAgYmVzdFJhbms6IHsgLi4uKHBhcnNlZC5iZXN0UmFuayB8fCB7fSkgfSxcbiAgICAgIH07XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCB1c2UgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cblxuICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpIGFzIFNhdmVkUHJvZ3Jlc3MgfCB1bmRlZmluZWQ7XG4gIHJldHVybiBtZW0gPyB7IC4uLkRFRkFVTFRfUFJPR1JFU1MsIC4uLm1lbSB9IDogeyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBwcm9ncmVzcyk7XG4gIHRyeSB7XG4gICAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGYpIHtcbiAgICAgIGF3YWl0IHBmLnNldChTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoXG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkocHJvZ3Jlc3MpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSBcdTIwMTQgYWxyZWFkeSBzdG9yZWQgaW4gbWVtb3J5RmFsbGJhY2tcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNBWixNQUFNLGlCQUFOLE1BQXFCO0FBQUEsSUFDbEIsTUFBMkI7QUFBQSxJQUMzQixhQUE4QjtBQUFBLElBQzlCLFNBQWdDO0FBQUEsSUFDaEMsVUFBMkI7QUFBQSxJQUMzQixZQUFxQztBQUFBLElBQ3JDLGFBQThCO0FBQUEsSUFDOUIsZUFBNkM7QUFBQSxJQUM3QyxNQUErQjtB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LE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDckQsSUFBSSxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxFQUFFO0FBQUEsVUFDL0MsTUFBTSxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDbkQsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsR0FBRyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxDQUFDO0FBQUEsVUFDN0MsS0FBSyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxHQUFHO0FBQUEsVUFDakQsS0FBSyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxHQUFHO0FBQUEsVUFDakQsT0FBTyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDckQsTUFBTSxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDbkQsTUFBTSxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxJQUFJO0FBQUEsVUFDbkQsT0FBTyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFDckQsT0FBTyxHQUFHLE9BQU8sY0FBQUEsUUFBTyxNQUFNLFNBQVMsU0FBUyxLQUFLO0FBQUEsVUFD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
