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

  // ../tmp/pf-build-phaser-shim-ruGMPr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ruGMPr/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/OrbitalScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var OrbitalAudio = class {
    ctx = null;
    bgm = null;
    unlocked = false;
    muted = false;
    bgmVolume = 0.34;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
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
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/orbital_bgm.mp3");
        this.bgm.loop = true;
        this.bgm.volume = this.muted ? 0 : this.bgmVolume;
      }
      this.unlocked = true;
      if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        this.bgm.volume = this.muted ? 0 : this.bgmVolume;
        if (this.muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    getContext() {
      if (this.muted) return null;
      if (!this.ctx) return null;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      return this.ctx;
    }
    /** Deep hydraulic push-off thump + crisp contact click, scaled by target mass */
    playPush(targetKind) {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      if (targetKind === "wrench" || targetKind === "toss") {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.exponentialRampToValueAtTime(620, now + 0.09);
        gain.gain.setValueAtTime(0.16, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
        const ping = ctx.createOscillator();
        const pGain = ctx.createGain();
        ping.type = "sine";
        ping.frequency.setValueAtTime(2150, now);
        ping.frequency.exponentialRampToValueAtTime(1650, now + 0.07);
        pGain.gain.setValueAtTime(0.08, now);
        pGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
        ping.connect(pGain);
        pGain.connect(ctx.destination);
        ping.start(now);
        ping.stop(now + 0.09);
        return;
      }
      const isHeavy = targetKind === "satellite";
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(isHeavy ? 145 : 185, now);
      sub.frequency.exponentialRampToValueAtTime(isHeavy ? 42 : 64, now + (isHeavy ? 0.24 : 0.17));
      subGain.gain.setValueAtTime(isHeavy ? 0.34 : 0.24, now);
      subGain.gain.exponentialRampToValueAtTime(1e-3, now + (isHeavy ? 0.26 : 0.19));
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.28);
      const clank = ctx.createOscillator();
      const clankGain = ctx.createGain();
      clank.type = "triangle";
      clank.frequency.setValueAtTime(isHeavy ? 310 : 480, now);
      clank.frequency.exponentialRampToValueAtTime(isHeavy ? 180 : 280, now + 0.12);
      clankGain.gain.setValueAtTime(0.14, now);
      clankGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      clank.connect(clankGain);
      clankGain.connect(ctx.destination);
      clank.start(now);
      clank.stop(now + 0.14);
    }
    /** Elastic twangy ricochet off a drifting solar panel */
    playSolarBounce() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(850, now);
      filter.Q.setValueAtTime(3.2, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.27);
    }
    /** Urgent pulsing debris shower warning beep */
    playDebrisWarning() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const start = now + i * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(880, start);
        osc.frequency.setValueAtTime(660, start + 0.05);
        gain.gain.setValueAtTime(0.075, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.11);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.12);
      }
    }
    /** Meteoroid impact on cover or astronaut suit */
    playMeteorHit(hitAstronaut) {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.22);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(hitAstronaut ? 700 : 1200, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(hitAstronaut ? 0.32 : 0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now);
      if (hitAstronaut) {
        const alarm = ctx.createOscillator();
        const aGain = ctx.createGain();
        alarm.type = "sawtooth";
        alarm.frequency.setValueAtTime(340, now);
        alarm.frequency.linearRampToValueAtTime(160, now + 0.28);
        aGain.gain.setValueAtTime(0.16, now);
        aGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.29);
        alarm.connect(aGain);
        aGain.connect(ctx.destination);
        alarm.start(now);
        alarm.stop(now + 0.3);
      }
    }
    /** Pressurized airlock depressurization hiss + mechanical latch */
    playAirlockDepressurize() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const latch = ctx.createOscillator();
      const lGain = ctx.createGain();
      latch.type = "triangle";
      latch.frequency.setValueAtTime(190, now);
      latch.frequency.exponentialRampToValueAtTime(75, now + 0.15);
      lGain.gain.setValueAtTime(0.28, now);
      lGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      latch.connect(lGain);
      lGain.connect(ctx.destination);
      latch.start(now);
      latch.stop(now + 0.17);
      const dur = 1.25;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const t = i / bufferSize;
        const env = Math.min(1, t * 12) * Math.pow(1 - t, 1.4);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const hiss = ctx.createBufferSource();
      hiss.buffer = buffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(2800, now + 0.08);
      bp.frequency.exponentialRampToValueAtTime(900, now + dur);
      bp.Q.setValueAtTime(1.4, now);
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.28, now + 0.06);
      hGain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      hiss.connect(bp);
      bp.connect(hGain);
      hGain.connect(ctx.destination);
      hiss.start(now + 0.06);
    }
    /** Bright sci-fi harmonic victory chime */
    playVictoryChime() {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.16, start);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    }
    /** Crisp UI click for mass pack toggle & buttons */
    playUiClick(pitch = 620) {
      const ctx = this.getContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.3, now + 0.045);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }
  };

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "LEVEL 1: FIRST PUSH",
      subtitle: "Equal & Opposite Forces",
      hintDesktop: "Aim at a crate or satellite and CLICK / SPACE to push away. Aim in open space to toss a wrench.",
      hintTouch: "Drag to aim at an object, then release to push away. Aim into open space to toss a wrench.",
      worldWidth: 1680,
      worldHeight: 820,
      spawn: { x: 250, y: 420 },
      airlock: { x: 1460, y: 390, radius: 74 },
      props: [
        // Nearby crate to the left of astronaut so pushing LEFT launches astronaut RIGHT toward satellite
        { kind: "crate", x: 155, y: 435, massKg: 120, radius: 42, displaySize: 88, angularVelocity: 0.08 },
        // Floating wrench right next to spawn for optional experiment
        { kind: "wrench", x: 345, y: 315, massKg: 12, radius: 22, displaySize: 64, angularVelocity: 0.45 },
        // Mid-course heavy satellite — pushing off it rockets the astronaut right to the airlock!
        { kind: "satellite", x: 740, y: 460, massKg: 420, radius: 66, displaySize: 154, angularVelocity: -0.04 },
        // Extra crate and wrench along the upper route
        { kind: "crate", x: 1090, y: 290, massKg: 120, radius: 42, displaySize: 88, angularVelocity: -0.07 },
        { kind: "wrench", x: 1180, y: 500, massKg: 12, radius: 22, displaySize: 64, angularVelocity: -0.35 }
      ],
      solarPanels: [],
      debris: {
        enabled: false,
        intervalSec: 99,
        firstWaveDelaySec: 99,
        warningDurationSec: 2.5,
        meteorCount: 0,
        meteorSpeed: 0,
        directions: ["top"]
      },
      parPushes: 3
    },
    {
      id: 2,
      title: "LEVEL 2: MASS & RECOIL",
      subtitle: "Adjust Your Cargo Pack (1 / 2 / 3)",
      hintDesktop: "Switch Mass Pack (1=Light, 2=Std, 3=Heavy) to control recoil speed (\u0394v = J / m).",
      hintTouch: "Tap LIGHT / STD / HEAVY on top bar to change your mass and recoil speed.",
      worldWidth: 1960,
      worldHeight: 860,
      spawn: { x: 260, y: 560 },
      airlock: { x: 1730, y: 250, radius: 74 },
      props: [
        // Heavy satellite below-left of spawn: Light pack rockets astronaut diagonally up-right!
        { kind: "satellite", x: 170, y: 635, massKg: 420, radius: 66, displaySize: 154, angularVelocity: 0.03 },
        // Floating wrench near mid-left
        { kind: "wrench", x: 540, y: 420, massKg: 12, radius: 22, displaySize: 64, angularVelocity: 0.5 },
        // Mid-upper cargo crate to redirect across the gap
        { kind: "crate", x: 760, y: 255, massKg: 120, radius: 42, displaySize: 88, angularVelocity: 0.09 },
        // Mid-lower heavy satellite for slingshot
        { kind: "satellite", x: 1090, y: 580, massKg: 420, radius: 66, displaySize: 154, angularVelocity: -0.04 },
        // Final docking crate near airlock (Heavy pack helps make a gentle precision nudge!)
        { kind: "crate", x: 1410, y: 390, massKg: 120, radius: 42, displaySize: 88, angularVelocity: -0.06 },
        { kind: "wrench", x: 1470, y: 185, massKg: 12, radius: 22, displaySize: 64, angularVelocity: -0.4 }
      ],
      solarPanels: [
        // One gentle stationary/slowly rotating solar panel in the middle to navigate around
        {
          x: 960,
          y: 350,
          width: 175,
          height: 46,
          angleDeg: -22,
          angularVelocity: 0.14,
          patrolAmpX: 0,
          patrolAmpY: 36,
          patrolSpeed: 0.8,
          patrolPhase: 0
        }
      ],
      debris: {
        enabled: false,
        intervalSec: 99,
        firstWaveDelaySec: 99,
        warningDurationSec: 2.5,
        meteorCount: 0,
        meteorSpeed: 0,
        directions: ["top"]
      },
      parPushes: 4
    },
    {
      id: 3,
      title: "LEVEL 3: DEBRIS SHOWER",
      subtitle: "Take Cover Behind Heavy Satellites",
      hintDesktop: "Red edge arrows warn of meteoroid waves! Hide behind satellites & crates, and avoid solar panels.",
      hintTouch: "Watch red border arrows for meteoroids! Shelter behind satellites and dodge solar panels.",
      worldWidth: 2100,
      worldHeight: 880,
      spawn: { x: 250, y: 450 },
      airlock: { x: 1860, y: 420, radius: 74 },
      props: [
        { kind: "satellite", x: 155, y: 470, massKg: 420, radius: 66, displaySize: 154, angularVelocity: 0.03 },
        { kind: "crate", x: 560, y: 280, massKg: 120, radius: 42, displaySize: 88, angularVelocity: 0.08 },
        // Big cover satellite in the center-left
        { kind: "satellite", x: 780, y: 485, massKg: 420, radius: 66, displaySize: 154, angularVelocity: -0.03 },
        { kind: "wrench", x: 1030, y: 310, massKg: 12, radius: 22, displaySize: 64, angularVelocity: 0.55 },
        // Second cover satellite center-right
        { kind: "satellite", x: 1310, y: 340, massKg: 420, radius: 66, displaySize: 154, angularVelocity: 0.04 },
        { kind: "crate", x: 1520, y: 580, massKg: 120, radius: 42, displaySize: 88, angularVelocity: -0.09 },
        { kind: "wrench", x: 1620, y: 320, massKg: 12, radius: 22, displaySize: 64, angularVelocity: -0.4 }
      ],
      solarPanels: [
        {
          x: 540,
          y: 590,
          width: 185,
          height: 46,
          angleDeg: 18,
          angularVelocity: 0.22,
          patrolAmpX: 30,
          patrolAmpY: 45,
          patrolSpeed: 0.9,
          patrolPhase: 0.5
        },
        {
          x: 1120,
          y: 540,
          width: 185,
          height: 46,
          angleDeg: -28,
          angularVelocity: -0.25,
          patrolAmpX: 25,
          patrolAmpY: 60,
          patrolSpeed: 1,
          patrolPhase: 2.1
        }
      ],
      debris: {
        enabled: true,
        intervalSec: 9,
        firstWaveDelaySec: 4.5,
        warningDurationSec: 2.6,
        meteorCount: 4,
        meteorSpeed: 370,
        directions: ["top", "right"]
      },
      parPushes: 5
    },
    {
      id: 4,
      title: "LEVEL 4: ORBITAL GAUNTLET",
      subtitle: "Master Zero-G Momentum",
      hintDesktop: "Combine mass packs, satellite slingshots, and debris cover to reach the station airlock!",
      hintTouch: "Use satellites for slingshots & cover, switch mass packs for precision, and reach the airlock!",
      worldWidth: 2360,
      worldHeight: 920,
      spawn: { x: 240, y: 620 },
      airlock: { x: 2130, y: 260, radius: 74 },
      props: [
        { kind: "satellite", x: 145, y: 660, massKg: 420, radius: 66, displaySize: 154, angularVelocity: 0.03 },
        { kind: "crate", x: 520, y: 400, massKg: 120, radius: 42, displaySize: 88, angularVelocity: 0.1 },
        { kind: "satellite", x: 840, y: 265, massKg: 420, radius: 66, displaySize: 154, angularVelocity: -0.03 },
        { kind: "wrench", x: 1090, y: 450, massKg: 12, radius: 22, displaySize: 64, angularVelocity: 0.6 },
        { kind: "crate", x: 1250, y: 650, massKg: 120, radius: 42, displaySize: 88, angularVelocity: -0.08 },
        { kind: "satellite", x: 1540, y: 440, massKg: 420, radius: 66, displaySize: 154, angularVelocity: 0.04 },
        { kind: "crate", x: 1820, y: 240, massKg: 120, radius: 42, displaySize: 88, angularVelocity: 0.07 },
        { kind: "wrench", x: 1880, y: 500, massKg: 12, radius: 22, displaySize: 64, angularVelocity: -0.5 }
      ],
      solarPanels: [
        {
          x: 640,
          y: 620,
          width: 190,
          height: 46,
          angleDeg: -24,
          angularVelocity: 0.28,
          patrolAmpX: 35,
          patrolAmpY: 55,
          patrolSpeed: 1.05,
          patrolPhase: 0
        },
        {
          x: 1180,
          y: 350,
          width: 190,
          height: 46,
          angleDeg: 22,
          angularVelocity: -0.32,
          patrolAmpX: 40,
          patrolAmpY: 65,
          patrolSpeed: 1.15,
          patrolPhase: 1.7
        },
        {
          x: 1740,
          y: 590,
          width: 190,
          height: 46,
          angleDeg: -16,
          angularVelocity: 0.25,
          patrolAmpX: 30,
          patrolAmpY: 70,
          patrolSpeed: 1.1,
          patrolPhase: 3.2
        }
      ],
      debris: {
        enabled: true,
        intervalSec: 7.5,
        firstWaveDelaySec: 3.5,
        warningDurationSec: 2.5,
        meteorCount: 5,
        meteorSpeed: 410,
        directions: ["top", "right", "top"]
      },
      parPushes: 6
    }
  ];

  // src/types.ts
  var MASS_PACKS = {
    light: {
      id: "light",
      label: "LIGHT",
      shortLabel: "60 kg",
      massKg: 60,
      color: 3729663,
      hex: "#38e8ff",
      description: "High recoil"
    },
    standard: {
      id: "standard",
      label: "STD",
      shortLabel: "100 kg",
      massKg: 100,
      color: 16762967,
      hex: "#ffc857",
      description: "Balanced"
    },
    heavy: {
      id: "heavy",
      label: "HEAVY",
      shortLabel: "180 kg",
      massKg: 180,
      color: 16743226,
      hex: "#ff7b3a",
      description: "Low recoil"
    }
  };
  var MASS_PACK_ORDER = ["light", "standard", "heavy"];

  // src/physics.ts
  var REACH_SURFACE_DISTANCE = 135;
  var MAX_SPEED = 520;
  var TOSS_WRENCH_MASS = 12;
  var TOSS_COOLDOWN_SEC = 0.28;
  function getPushImpulse(kind) {
    switch (kind) {
      case "satellite":
        return 27e3;
      // Heavy anchor -> huge recoil on astronaut, tiny nudge on 420kg satellite
      case "crate":
        return 19e3;
      // Medium crate -> balanced action-reaction split
      case "wrench":
        return 5600;
      // Tiny floating wrench -> small nudge on astronaut, fast launch on wrench
      case "toss":
        return 5200;
    }
  }
  var OrbitalPhysicsWorld = class {
    level;
    astronaut;
    props = [];
    solarPanels = [];
    meteoroids = [];
    warnings = [];
    forcePairs = [];
    massPack = "standard";
    pushes = 0;
    lives = 3;
    maxLives = 3;
    elapsedSec = 0;
    pushCooldownSec = 0;
    invulnerableSec = 0;
    airlockTriggered = false;
    debrisTimerSec = 0;
    debrisWaveIndex = 0;
    nextEntityId = 1;
    events;
    constructor(level, events, initialMassPack = "standard") {
      this.level = level;
      this.events = events;
      this.massPack = initialMassPack;
      this.astronaut = {
        id: "astronaut",
        kind: "astronaut",
        x: level.spawn.x,
        y: level.spawn.y,
        vx: 0,
        vy: 0,
        massKg: MASS_PACKS[initialMassPack].massKg,
        radius: 28,
        angle: 0,
        angularVelocity: 0
      };
      for (const p of level.props) {
        this.props.push({
          id: `prop_${this.nextEntityId++}`,
          kind: p.kind,
          x: p.x,
          y: p.y,
          vx: p.vx ?? 0,
          vy: p.vy ?? 0,
          massKg: p.massKg,
          radius: p.radius,
          angle: p.kind === "satellite" ? this.nextEntityId % 2 === 0 ? 0.08 : -0.08 : this.nextEntityId * 0.7 % (Math.PI * 2),
          angularVelocity: p.angularVelocity ?? 0.05
        });
      }
      for (const sp of level.solarPanels) {
        this.solarPanels.push({
          id: `panel_${this.nextEntityId++}`,
          baseX: sp.x,
          baseY: sp.y,
          x: sp.x,
          y: sp.y,
          halfW: sp.width * 0.5,
          halfH: sp.height * 0.5,
          angle: sp.angleDeg * Math.PI / 180,
          angularVelocity: sp.angularVelocity,
          patrolAmpX: sp.patrolAmpX ?? 0,
          patrolAmpY: sp.patrolAmpY ?? 0,
          patrolSpeed: sp.patrolSpeed ?? 0,
          patrolPhase: sp.patrolPhase ?? 0,
          time: 0
        });
      }
      this.debrisTimerSec = level.debris.enabled ? level.debris.firstWaveDelaySec : 9999;
    }
    setMassPack(pack) {
      this.massPack = pack;
      this.astronaut.massKg = MASS_PACKS[pack].massKg;
    }
    /** Find best reachable floating object aligned with aim point, or null to toss a tool-belt wrench */
    findTargetObject(aimWorldX, aimWorldY) {
      const ax = this.astronaut.x;
      const ay = this.astronaut.y;
      const aimDx = aimWorldX - ax;
      const aimDy = aimWorldY - ay;
      const aimLen = Math.hypot(aimDx, aimDy);
      const aimNx = aimLen > 1 ? aimDx / aimLen : 1;
      const aimNy = aimLen > 1 ? aimDy / aimLen : 0;
      let best = null;
      let bestScore = -Infinity;
      for (const obj of this.props) {
        if (obj.isTossedWrench) continue;
        const dx = obj.x - ax;
        const dy = obj.y - ay;
        const dist = Math.hypot(dx, dy);
        const surfaceDist = dist - this.astronaut.radius - obj.radius;
        if (surfaceDist > REACH_SURFACE_DISTANCE) continue;
        const nx = dist > 1e-3 ? dx / dist : 1;
        const ny = dist > 1e-3 ? dy / dist : 0;
        const align = nx * aimNx + ny * aimNy;
        const pointerDist = Math.hypot(aimWorldX - obj.x, aimWorldY - obj.y);
        const directHover = pointerDist <= obj.radius + 36;
        if (align < 0.42 && !directHover) continue;
        const score = align * 120 - surfaceDist * 0.45 + (directHover ? 90 : 0);
        if (score > bestScore) {
          bestScore = score;
          best = obj;
        }
      }
      return best;
    }
    /** Execute a Newton's 3rd Law push off a reachable object OR toss a tool-belt wrench */
    performPush(aimWorldX, aimWorldY) {
      if (this.pushCooldownSec > 0 || this.airlockTriggered) {
        return {
          success: false,
          targetKind: "toss",
          contactX: this.astronaut.x,
          contactY: this.astronaut.y,
          actionNx: 1,
          actionNy: 0,
          impulse: 0,
          astroDv: 0,
          objDv: 0
        };
      }
      const target = this.findTargetObject(aimWorldX, aimWorldY);
      this.pushCooldownSec = TOSS_COOLDOWN_SEC;
      this.pushes++;
      if (target && target.kind !== "astronaut") {
        const targetKind = target.kind;
        const dx2 = target.x - this.astronaut.x;
        const dy2 = target.y - this.astronaut.y;
        const dist2 = Math.max(1, Math.hypot(dx2, dy2));
        const nx2 = dx2 / dist2;
        const ny2 = dy2 / dist2;
        const J2 = getPushImpulse(targetKind);
        const astroDv2 = J2 / this.astronaut.massKg;
        const objDv = J2 / target.massKg;
        this.astronaut.vx -= nx2 * astroDv2;
        this.astronaut.vy -= ny2 * astroDv2;
        target.vx += nx2 * objDv;
        target.vy += ny2 * objDv;
        target.angularVelocity += (Math.random() - 0.5) * (targetKind === "wrench" ? 4.5 : 1.2);
        this.clampVelocity(this.astronaut);
        this.clampVelocity(target);
        const contactX2 = this.astronaut.x + nx2 * (this.astronaut.radius + Math.max(8, (dist2 - this.astronaut.radius - target.radius) * 0.5));
        const contactY2 = this.astronaut.y + ny2 * (this.astronaut.radius + Math.max(8, (dist2 - this.astronaut.radius - target.radius) * 0.5));
        const label = targetKind === "satellite" ? "SATELLITE 420kg" : targetKind === "crate" ? "CRATE 120kg" : "WRENCH 12kg";
        this.forcePairs.push({
          x: contactX2,
          y: contactY2,
          nx: nx2,
          ny: ny2,
          impulse: J2,
          astroDv: astroDv2,
          objDv,
          objLabel: label,
          age: 0,
          duration: 1.15
        });
        return {
          success: true,
          targetKind,
          contactX: contactX2,
          contactY: contactY2,
          actionNx: nx2,
          actionNy: ny2,
          impulse: J2,
          astroDv: astroDv2,
          objDv
        };
      }
      const dx = aimWorldX - this.astronaut.x;
      const dy = aimWorldY - this.astronaut.y;
      const dist = Math.hypot(dx, dy);
      const nx = dist > 1 ? dx / dist : 1;
      const ny = dist > 1 ? dy / dist : 0;
      const J = getPushImpulse("toss");
      const astroDv = J / this.astronaut.massKg;
      const wrenchDv = J / TOSS_WRENCH_MASS;
      this.astronaut.vx -= nx * astroDv;
      this.astronaut.vy -= ny * astroDv;
      this.clampVelocity(this.astronaut);
      const contactX = this.astronaut.x + nx * (this.astronaut.radius + 14);
      const contactY = this.astronaut.y + ny * (this.astronaut.radius + 14);
      const tossed = {
        id: `tossed_${this.nextEntityId++}`,
        kind: "wrench",
        x: contactX,
        y: contactY,
        vx: this.astronaut.vx + nx * wrenchDv,
        vy: this.astronaut.vy + ny * wrenchDv,
        massKg: TOSS_WRENCH_MASS,
        radius: 18,
        angle: Math.atan2(ny, nx),
        angularVelocity: 9.5,
        isTossedWrench: true,
        lifeSec: 4
      };
      this.props.push(tossed);
      this.forcePairs.push({
        x: contactX,
        y: contactY,
        nx,
        ny,
        impulse: J,
        astroDv,
        objDv: wrenchDv,
        objLabel: "WRENCH 12kg",
        age: 0,
        duration: 1
      });
      return {
        success: true,
        targetKind: "toss",
        contactX,
        contactY,
        actionNx: nx,
        actionNy: ny,
        impulse: J,
        astroDv,
        objDv: wrenchDv,
        spawnedWrench: tossed
      };
    }
    step(dt) {
      this.elapsedSec += dt;
      if (this.pushCooldownSec > 0) this.pushCooldownSec = Math.max(0, this.pushCooldownSec - dt);
      if (this.invulnerableSec > 0) this.invulnerableSec = Math.max(0, this.invulnerableSec - dt);
      for (let i = this.forcePairs.length - 1; i >= 0; i--) {
        this.forcePairs[i].age += dt;
        if (this.forcePairs[i].age >= this.forcePairs[i].duration) {
          this.forcePairs.splice(i, 1);
        }
      }
      for (const sp of this.solarPanels) {
        sp.time += dt;
        sp.angle += sp.angularVelocity * dt;
        sp.x = sp.baseX + Math.sin(sp.time * sp.patrolSpeed + sp.patrolPhase) * sp.patrolAmpX;
        sp.y = sp.baseY + Math.cos(sp.time * sp.patrolSpeed + sp.patrolPhase) * sp.patrolAmpY;
      }
      const bodies = [this.astronaut, ...this.props];
      for (const b of bodies) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const damp = Math.pow(0.9985, dt * 60);
        b.vx *= damp;
        b.vy *= damp;
        b.angle += b.angularVelocity * dt;
        if (b.isTossedWrench && b.lifeSec !== void 0) {
          b.lifeSec -= dt;
        }
        const margin = b.radius + 18;
        if (b.x < margin) {
          b.x = margin;
          if (b.vx < 0) b.vx = -b.vx * 0.72;
        } else if (b.x > this.level.worldWidth - margin) {
          b.x = this.level.worldWidth - margin;
          if (b.vx > 0) b.vx = -b.vx * 0.72;
        }
        if (b.y < margin) {
          b.y = margin;
          if (b.vy < 0) b.vy = -b.vy * 0.72;
        } else if (b.y > this.level.worldHeight - margin) {
          b.y = this.level.worldHeight - margin;
          if (b.vy > 0) b.vy = -b.vy * 0.72;
        }
      }
      for (let i = this.props.length - 1; i >= 0; i--) {
        const p = this.props[i];
        if (p.isTossedWrench && (p.lifeSec ?? 0) <= 0) {
          this.props.splice(i, 1);
        }
      }
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          if (a.isTossedWrench || b.isTossedWrench) continue;
          this.resolveCircleCollision(a, b);
        }
      }
      for (const sp of this.solarPanels) {
        this.resolveSolarPanelCollision(this.astronaut, sp, true);
        for (const p of this.props) {
          if (!p.isTossedWrench) {
            this.resolveSolarPanelCollision(p, sp, false);
          }
        }
      }
      if (this.level.debris.enabled && !this.airlockTriggered) {
        this.updateDebris(dt);
      }
      if (!this.airlockTriggered) {
        const distToAirlock = Math.hypot(
          this.astronaut.x - this.level.airlock.x,
          this.astronaut.y - this.level.airlock.y
        );
        if (distToAirlock <= this.level.airlock.radius + this.astronaut.radius * 0.55) {
          this.airlockTriggered = true;
          this.events.onAirlockReached();
        }
      }
    }
    resolveCircleCollision(a, b) {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const minDist = a.radius + b.radius;
      if (dist <= 1e-4 || dist >= minDist) return;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = minDist - dist;
      const invMa = 1 / a.massKg;
      const invMb = 1 / b.massKg;
      const invSum = invMa + invMb;
      a.x -= nx * overlap * (invMa / invSum);
      a.y -= ny * overlap * (invMa / invSum);
      b.x += nx * overlap * (invMb / invSum);
      b.y += ny * overlap * (invMb / invSum);
      const rvx = b.vx - a.vx;
      const rvy = b.vy - a.vy;
      const velAlongNormal = rvx * nx + rvy * ny;
      if (velAlongNormal > 0) return;
      const restitution = 0.72;
      const j = -(1 + restitution) * velAlongNormal / invSum;
      a.vx -= j * invMa * nx;
      a.vy -= j * invMa * ny;
      b.vx += j * invMb * nx;
      b.vy += j * invMb * ny;
      const impactSpeed = Math.abs(velAlongNormal);
      if (impactSpeed > 45) {
        this.events.onPropCollision(a.x + nx * a.radius, a.y + ny * a.radius, Math.min(1, impactSpeed / 260));
      }
    }
    resolveSolarPanelCollision(body, panel, isAstronaut) {
      const cos = Math.cos(-panel.angle);
      const sin = Math.sin(-panel.angle);
      const relX = body.x - panel.x;
      const relY = body.y - panel.y;
      const localX = relX * cos - relY * sin;
      const localY = relX * sin + relY * cos;
      const clampedX = Math.max(-panel.halfW, Math.min(panel.halfW, localX));
      const clampedY = Math.max(-panel.halfH, Math.min(panel.halfH, localY));
      const diffX = localX - clampedX;
      const diffY = localY - clampedY;
      const distSq = diffX * diffX + diffY * diffY;
      if (distSq >= body.radius * body.radius) return;
      let localNx = 0;
      let localNy = 0;
      let penetration = 0;
      if (distSq > 1e-4) {
        const dist = Math.sqrt(distSq);
        localNx = diffX / dist;
        localNy = diffY / dist;
        penetration = body.radius - dist;
      } else {
        const overlapX = panel.halfW - Math.abs(localX);
        const overlapY = panel.halfH - Math.abs(localY);
        if (overlapX < overlapY) {
          localNx = localX >= 0 ? 1 : -1;
          penetration = overlapX + body.radius;
        } else {
          localNy = localY >= 0 ? 1 : -1;
          penetration = overlapY + body.radius;
        }
      }
      const wCos = Math.cos(panel.angle);
      const wSin = Math.sin(panel.angle);
      const nx = localNx * wCos - localNy * wSin;
      const ny = localNx * wSin + localNy * wCos;
      body.x += nx * (penetration + 1.5);
      body.y += ny * (penetration + 1.5);
      const vn = body.vx * nx + body.vy * ny;
      if (vn < 0) {
        const bounceFactor = isAstronaut ? 1.32 : 1.05;
        const minKick = isAstronaut ? 185 : 80;
        const impulseSpeed = Math.max(minKick, -vn * (1 + bounceFactor));
        const tangentX = -ny;
        const tangentY = nx;
        const spinKick = panel.angularVelocity * 110;
        body.vx += nx * impulseSpeed + tangentX * spinKick;
        body.vy += ny * impulseSpeed + tangentY * spinKick;
        this.clampVelocity(body);
        if (isAstronaut) {
          this.events.onSolarBounce(body.x - nx * body.radius, body.y - ny * body.radius, nx, ny, impulseSpeed);
        }
      }
    }
    updateDebris(dt) {
      const cfg = this.level.debris;
      this.debrisTimerSec -= dt;
      if (this.debrisTimerSec <= 0) {
        this.debrisTimerSec = cfg.intervalSec;
        const edge = cfg.directions[this.debrisWaveIndex % cfg.directions.length];
        this.debrisWaveIndex++;
        const newWarnings = [];
        for (let i = 0; i < cfg.meteorCount; i++) {
          const frac = (i + 0.5) / cfg.meteorCount;
          let worldX = 0;
          let worldY = 0;
          let dirX = 0;
          let dirY = 1;
          if (edge === "top") {
            worldX = 280 + frac * (this.level.worldWidth - 520) + (Math.random() - 0.5) * 90;
            worldY = 16;
            dirX = -0.18 + (Math.random() - 0.5) * 0.14;
            dirY = 1;
          } else if (edge === "right") {
            worldX = this.level.worldWidth - 16;
            worldY = 140 + frac * (this.level.worldHeight - 280) + (Math.random() - 0.5) * 60;
            dirX = -1;
            dirY = (Math.random() - 0.5) * 0.22;
          } else {
            worldX = 16;
            worldY = 140 + frac * (this.level.worldHeight - 280) + (Math.random() - 0.5) * 60;
            dirX = 1;
            dirY = (Math.random() - 0.5) * 0.22;
          }
          const len = Math.hypot(dirX, dirY);
          newWarnings.push({
            id: `warn_${this.nextEntityId++}`,
            edge,
            worldX,
            worldY,
            dirX: dirX / len,
            dirY: dirY / len,
            timeLeft: cfg.warningDurationSec,
            totalTime: cfg.warningDurationSec,
            spawned: false
          });
        }
        this.warnings.push(...newWarnings);
        this.events.onDebrisWarningStart(newWarnings);
      }
      for (let i = this.warnings.length - 1; i >= 0; i--) {
        const w = this.warnings[i];
        w.timeLeft -= dt;
        if (w.timeLeft <= 0) {
          this.meteoroids.push({
            id: `meteor_${this.nextEntityId++}`,
            x: w.worldX - w.dirX * 36,
            y: w.worldY - w.dirY * 36,
            vx: w.dirX * cfg.meteorSpeed,
            vy: w.dirY * cfg.meteorSpeed,
            radius: 17,
            angle: Math.random() * Math.PI * 2,
            angularVelocity: (Math.random() - 0.5) * 7,
            active: true
          });
          this.warnings.splice(i, 1);
        }
      }
      for (let i = this.meteoroids.length - 1; i >= 0; i--) {
        const m = this.meteoroids[i];
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.angle += m.angularVelocity * dt;
        if (m.x < -120 || m.x > this.level.worldWidth + 120 || m.y < -120 || m.y > this.level.worldHeight + 120) {
          this.meteoroids.splice(i, 1);
          continue;
        }
        let blocked = false;
        for (const p of this.props) {
          if (p.kind === "wrench") continue;
          const dist = Math.hypot(m.x - p.x, m.y - p.y);
          if (dist <= m.radius + p.radius) {
            p.vx += m.vx * 18 / p.massKg;
            p.vy += m.vy * 18 / p.massKg;
            this.events.onMeteorHitCover(m.x, m.y);
            this.meteoroids.splice(i, 1);
            blocked = true;
            break;
          }
        }
        if (blocked) continue;
        const distAstro = Math.hypot(m.x - this.astronaut.x, m.y - this.astronaut.y);
        if (distAstro <= m.radius + this.astronaut.radius * 0.9) {
          if (this.invulnerableSec <= 0) {
            this.lives = Math.max(0, this.lives - 1);
            this.invulnerableSec = 1.1;
            this.astronaut.vx += m.vx * 0.52;
            this.astronaut.vy += m.vy * 0.52;
            this.clampVelocity(this.astronaut);
            this.events.onMeteorHitAstronaut(m.x, m.y, this.lives);
          }
          this.meteoroids.splice(i, 1);
        }
      }
    }
    clampVelocity(b) {
      const speed = Math.hypot(b.vx, b.vy);
      if (speed > MAX_SPEED) {
        const s = MAX_SPEED / speed;
        b.vx *= s;
        b.vy *= s;
      }
    }
  };

  // src/platform.ts
  var memoryStore = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "orbital_recoil_escape_v1";
  var DEFAULT_SAVE = {
    unlockedLevel: 0,
    bestPushes: {},
    muted: false
  };
  function readLocalFallback(key) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
    }
    return memoryStore.get(key) ?? null;
  }
  function writeLocalFallback(key, value) {
    memoryStore.set(key, value);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      let raw = null;
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        raw = await Promise.race([
          pfStorage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 500))
        ]);
      } else {
        raw = readLocalFallback(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_SAVE, bestPushes: {} };
      const parsed = JSON.parse(raw);
      return {
        unlockedLevel: typeof parsed.unlockedLevel === "number" ? parsed.unlockedLevel : 0,
        bestPushes: parsed.bestPushes && typeof parsed.bestPushes === "object" ? parsed.bestPushes : {},
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE, bestPushes: {} };
    }
  }
  function persistSaveData(data) {
    const serialized = JSON.stringify(data);
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      pfStorage.set(STORAGE_KEY, serialized).catch(() => {
        writeLocalFallback(STORAGE_KEY, serialized);
      });
    } else {
      writeLocalFallback(STORAGE_KEY, serialized);
    }
  }
  function isCoarsePointer() {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(pointer: coarse)").matches;
  }
  function pulseHaptic(ms) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/scenes/OrbitalScene.ts
  var FONT_FAMILY = "ChakraPetch, monospace";
  var OrbitalScene = class extends import_phaser.default.Scene {
    audio;
    world;
    screen = "title";
    levelIndex = 0;
    score = 0;
    paused = false;
    saveData = { unlockedLevel: 0, bestPushes: {}, muted: false };
    massPack = "standard";
    // Cameras & world container
    uiCam;
    worldContainer;
    // Background & world layers
    bgImage;
    starGraphics;
    stars = [];
    worldDecorGfx;
    aimGfx;
    fxGfx;
    screenWarningGfx;
    // Entity sprites
    astronautSprite;
    airlockSprite;
    airlockLabel;
    propSprites = /* @__PURE__ */ new Map();
    propLabels = /* @__PURE__ */ new Map();
    panelSprites = /* @__PURE__ */ new Map();
    meteorSprites = /* @__PURE__ */ new Map();
    // Particles & callouts
    sparks = [];
    callouts = [];
    // Aiming state
    aimWorldX = 400;
    aimWorldY = 400;
    pointerDown = false;
    isTouchDragging = false;
    pointerDownScreenX = 0;
    pointerDownScreenY = 0;
    // Depressurization sequence state
    depressurizeTimer = 0;
    depressurizeDuration = 1.4;
    ventEmitAccum = 0;
    // HUD & overlays (rendered on dedicated 1:1 uiCam)
    hudContainer;
    hudBgBar;
    hudLevelText;
    hudStatsText;
    hudHintText;
    hudDebrisBanner;
    massButtons = [];
    restartBtnBg;
    restartBtnTxt;
    muteBtnBg;
    muteBtnTxt;
    titleContainer;
    modalContainer;
    // Fixed-timestep accumulator
    simAccum = 0;
    resizeHandler;
    resizeDebounceReady = false;
    constructor() {
      super({ key: "OrbitalScene" });
    }
    preload() {
      this.load.image("earth_orbit_bg", "assets/backgrounds/earth_orbit_bg.png");
      this.load.image("astronaut", "assets/sprites/astronaut.png");
      this.load.image("wrench", "assets/sprites/wrench.png");
      this.load.image("cargo_crate", "assets/sprites/cargo_crate.png");
      this.load.image("satellite", "assets/sprites/satellite.png");
      this.load.image("solar_panel", "assets/sprites/solar_panel.png");
      this.load.image("airlock", "assets/sprites/airlock.png");
      this.load.image("meteoroid", "assets/sprites/meteoroid.png");
    }
    create() {
      this.paused = false;
      this.screen = "title";
      this.sparks = [];
      this.callouts = [];
      this.propSprites.clear();
      this.propLabels.clear();
      this.panelSprites.clear();
      this.meteorSprites.clear();
      this.astronautSprite = void 0;
      this.airlockSprite = void 0;
      this.airlockLabel = void 0;
      this.hudLevelText = void 0;
      this.hudStatsText = void 0;
      this.hudHintText = void 0;
      this.hudDebrisBanner = void 0;
      this.muteBtnTxt = void 0;
      if (!this.audio) {
        this.audio = new OrbitalAudio(false);
      }
      loadSaveData().then((data) => {
        this.saveData = data;
        if (this.audio) {
          this.audio.setMuted(data.muted);
          this.updateMuteButtonLabel();
        }
      });
      this.uiCam = this.cameras.add(0, 0, this.scale.width, this.scale.height, false, "uiCam");
      this.uiCam.setScroll(0, 0);
      this.bgImage = this.add.image(this.scale.width * 0.5, this.scale.height * 0.5, "earth_orbit_bg").setScrollFactor(0).setDepth(-30);
      this.stars = [];
      for (let i = 0; i < 85; i++) {
        this.stars.push({
          x: Math.random(),
          y: Math.random() * 0.72,
          size: 1 + Math.random() * 1.8,
          alpha: 0.25 + Math.random() * 0.6,
          twinkleSpeed: 1.2 + Math.random() * 2.4,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.starGraphics = this.add.graphics().setScrollFactor(0).setDepth(-25);
      this.worldDecorGfx = this.add.graphics().setDepth(-5);
      this.aimGfx = this.add.graphics().setDepth(25);
      this.fxGfx = this.add.graphics().setDepth(35);
      this.screenWarningGfx = this.add.graphics().setDepth(55);
      this.createHud();
      this.createTitleOverlay();
      this.modalContainer = this.add.container(0, 0).setDepth(90).setVisible(false);
      this.buildLevelWorld(0);
      this.cameras.main.ignore([this.screenWarningGfx, this.hudContainer, this.titleContainer, this.modalContainer]);
      this.uiCam.ignore([this.bgImage, this.starGraphics, this.worldDecorGfx, this.aimGfx, this.fxGfx]);
      this.bindInputs();
      this.resizeDebounceReady = true;
      this.layoutViewport(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        if (!this.resizeDebounceReady || !this.scene.isActive()) return;
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        this.resizeDebounceReady = false;
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearWorldSprites();
      });
      this.setScreen("title");
    }
    clearWorldSprites() {
      this.propSprites.forEach((s) => s.destroy());
      this.propSprites.clear();
      this.propLabels.forEach((t) => t.destroy());
      this.propLabels.clear();
      this.panelSprites.forEach((s) => s.destroy());
      this.panelSprites.clear();
      this.meteorSprites.forEach((s) => s.destroy());
      this.meteorSprites.clear();
      this.callouts.forEach((c) => c.text.destroy());
      this.callouts = [];
      this.sparks = [];
      if (this.astronautSprite) {
        this.astronautSprite.destroy();
      }
      if (this.airlockSprite) {
        this.airlockSprite.destroy();
      }
      if (this.airlockLabel) {
        this.airlockLabel.destroy();
      }
    }
    startLevel(index) {
      this.audio.unlock();
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.levelIndex = clamped;
      this.buildLevelWorld(clamped);
      this.setScreen("playing");
      this.layoutViewport(this.scale.width, this.scale.height);
    }
    restartLevel() {
      this.startLevel(this.levelIndex);
    }
    setMassPack(pack) {
      this.massPack = pack;
      if (this.world) {
        this.world.setMassPack(pack);
      }
      this.updateMassButtonsVisual();
      this.audio?.playUiClick(pack === "light" ? 760 : pack === "standard" ? 580 : 420);
    }
    addWorldObject(obj) {
      if (this.uiCam) {
        this.uiCam.ignore(obj);
      }
      return obj;
    }
    buildLevelWorld(index) {
      this.clearWorldSprites();
      const level = LEVELS[index];
      this.world = new OrbitalPhysicsWorld(
        level,
        {
          onSolarBounce: (x, y, _nx, _ny, speed) => {
            this.audio.playSolarBounce();
            this.spawnSparkBurst(x, y, 18, 16755251, 240);
            this.cameras.main.shake(150, Math.min(0.012, speed / 3e4));
            this.spawnCallout(x, y - 24, "RICOCHET!", "#ffaa33");
            pulseHaptic(22);
          },
          onPropCollision: (x, y, intensity) => {
            this.spawnSparkBurst(x, y, Math.ceil(6 + intensity * 8), 9169407, 140);
          },
          onDebrisWarningStart: () => {
            this.audio.playDebrisWarning();
          },
          onMeteorHitCover: (x, y) => {
            this.audio.playMeteorHit(false);
            this.spawnSparkBurst(x, y, 16, 16742212, 210);
            this.spawnCallout(x, y - 20, "COVER BLOCKED!", "#38e8ff");
          },
          onMeteorHitAstronaut: (x, y, remainingLives) => {
            this.audio.playMeteorHit(true);
            this.spawnSparkBurst(x, y, 26, 16729173, 290);
            this.cameras.main.shake(220, 0.014);
            this.spawnCallout(x, y - 28, "HULL HIT!", "#ff5566");
            pulseHaptic(45);
            if (remainingLives <= 0) {
              this.setScreen("gameover");
            }
          },
          onAirlockReached: () => {
            this.beginAirlockDepressurization();
          }
        },
        this.massPack
      );
      this.cameras.main.setBounds(0, 0, level.worldWidth, level.worldHeight);
      this.cameras.main.centerOn(level.spawn.x + 140, level.spawn.y);
      this.airlockSprite = this.addWorldObject(
        this.add.image(level.airlock.x, level.airlock.y, "airlock").setOrigin(0.5, 0.68).setDisplaySize(230, 230).setDepth(6)
      );
      this.airlockLabel = this.addWorldObject(
        this.add.text(level.airlock.x, level.airlock.y + 84, "AIRLOCK GOAL", {
          fontFamily: FONT_FAMILY,
          fontSize: "14px",
          fontStyle: "bold",
          color: "#5dffb0",
          stroke: "#041218",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(12).setVisible(this.screen !== "title")
      );
      for (const p of this.world.props) {
        this.createPropVisual(p);
      }
      for (const sp of this.world.solarPanels) {
        const img = this.addWorldObject(
          this.add.image(sp.x, sp.y, "solar_panel").setOrigin(0.5, 0.5).setDisplaySize(sp.halfW * 2.55, sp.halfH * 2.3).setRotation(sp.angle).setDepth(11)
        );
        this.panelSprites.set(sp.id, img);
      }
      this.astronautSprite = this.addWorldObject(
        this.add.image(this.world.astronaut.x, this.world.astronaut.y, "astronaut").setOrigin(0.5, 0.5).setDisplaySize(80, 80).setDepth(18)
      );
      const firstProp = this.world.props[0];
      if (firstProp) {
        this.aimWorldX = firstProp.x;
        this.aimWorldY = firstProp.y;
      } else {
        this.aimWorldX = level.spawn.x - 100;
        this.aimWorldY = level.spawn.y;
      }
      this.depressurizeTimer = 0;
      this.updateHudTexts();
    }
    createPropVisual(p) {
      const texKey = p.kind === "crate" ? "cargo_crate" : p.kind === "satellite" ? "satellite" : "wrench";
      const img = this.addWorldObject(this.add.image(p.x, p.y, texKey).setOrigin(0.5, 0.5).setDepth(10));
      if (p.kind === "satellite") {
        img.setDisplaySize(230, 115);
      } else if (p.kind === "crate") {
        img.setDisplaySize(86, 86);
      } else {
        img.setDisplaySize(64, 32);
      }
      this.propSprites.set(p.id, img);
      if (!p.isTossedWrench) {
        const massText = this.addWorldObject(
          this.add.text(p.x, p.y + p.radius + 14, `${p.massKg} kg`, {
            fontFamily: FONT_FAMILY,
            fontSize: "12px",
            fontStyle: "bold",
            color: p.kind === "satellite" ? "#ffd369" : p.kind === "crate" ? "#cceeff" : "#ffaa66",
            stroke: "#050b16",
            strokeThickness: 4
          }).setOrigin(0.5).setDepth(12).setVisible(this.screen !== "title")
        );
        this.propLabels.set(p.id, massText);
      }
    }
    beginAirlockDepressurization() {
      this.screen = "depressurizing";
      this.depressurizeTimer = 0;
      this.ventEmitAccum = 0;
      this.world.astronaut.vx = 0;
      this.world.astronaut.vy = 0;
      this.audio.playAirlockDepressurize();
      this.spawnCallout(this.world.level.airlock.x, this.world.level.airlock.y - 68, "DEPRESSURIZING...", "#5dffb0");
      pulseHaptic(30);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(70);
      this.hudBgBar = this.add.graphics();
      this.hudContainer.add(this.hudBgBar);
      this.hudLevelText = this.add.text(18, 12, "LEVEL 1: FIRST PUSH", {
        fontFamily: FONT_FAMILY,
        fontSize: "17px",
        fontStyle: "bold",
        color: "#eaf7ff"
      });
      this.hudStatsText = this.add.text(18, 34, "SUIT: \u25CF\u25CF\u25CF  \u2022  PUSHES: 0", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        color: "#8fd8ff"
      });
      this.hudDebrisBanner = this.add.text(0, 0, "\u26A0 DEBRIS SHOWER INCOMING \u2014 TAKE COVER!", {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        fontStyle: "bold",
        color: "#ff6b57",
        backgroundColor: "#2a090d",
        padding: { x: 14, y: 6 }
      }).setOrigin(0.5).setVisible(false);
      this.hudHintText = this.add.text(0, 0, "", {
        fontFamily: FONT_FAMILY,
        fontSize: "14px",
        color: "#d8f1ff",
        backgroundColor: "#071426cc",
        padding: { x: 14, y: 7 },
        align: "center"
      }).setOrigin(0.5);
      this.hudContainer.add([this.hudLevelText, this.hudStatsText, this.hudDebrisBanner, this.hudHintText]);
      this.massButtons = [];
      for (const id of MASS_PACK_ORDER) {
        const cfg = MASS_PACKS[id];
        const bg = this.add.rectangle(0, 0, 90, 42, 859958, 0.92).setStrokeStyle(2, cfg.color, 0.55).setScrollFactor(0).setInteractive({ useHandCursor: true });
        const label = this.add.text(0, 0, `${cfg.label}
${cfg.shortLabel}`, {
          fontFamily: FONT_FAMILY,
          fontSize: "12px",
          fontStyle: "bold",
          color: "#dceeff",
          align: "center",
          lineSpacing: 1
        }).setOrigin(0.5).setScrollFactor(0);
        bg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.unlock();
          this.setMassPack(id);
        });
        this.hudContainer.add([bg, label]);
        this.massButtons.push({ id, bg, label });
      }
      this.restartBtnBg = this.add.rectangle(0, 0, 72, 42, 1057853, 0.92).setStrokeStyle(1.5, 4957145, 0.7).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.restartBtnTxt = this.add.text(0, 0, "RETRY\n[R]", {
        fontFamily: FONT_FAMILY,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#d9f2ff",
        align: "center"
      }).setOrigin(0.5).setScrollFactor(0);
      this.restartBtnBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        this.audio.playUiClick(520);
        this.restartLevel();
      });
      this.muteBtnBg = this.add.rectangle(0, 0, 62, 42, 1057853, 0.92).setStrokeStyle(1.5, 4957145, 0.7).setScrollFactor(0).setInteractive({ useHandCursor: true });
      this.muteBtnTxt = this.add.text(0, 0, "SFX\nON", {
        fontFamily: FONT_FAMILY,
        fontSize: "11px",
        fontStyle: "bold",
        color: "#d9f2ff",
        align: "center"
      }).setOrigin(0.5).setScrollFactor(0);
      this.muteBtnBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteButtonLabel();
      });
      this.hudContainer.add([this.restartBtnBg, this.restartBtnTxt, this.muteBtnBg, this.muteBtnTxt]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.updateMassButtonsVisual();
      this.updateMuteButtonLabel();
    }
    createTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setScrollFactor(0).setDepth(85);
      const backdrop = this.add.rectangle(0, 0, 620, 390, 397604, 0.78).setStrokeStyle(2, 3729663, 0.65).setScrollFactor(0);
      const badge = this.add.text(0, -148, "NEWTON'S THIRD LAW \u2022 ACTION-REACTION PHYSICS", {
        fontFamily: FONT_FAMILY,
        fontSize: "13px",
        fontStyle: "bold",
        color: "#38e8ff",
        letterSpacing: 1.5
      }).setOrigin(0.5).setScrollFactor(0);
      const title = this.add.text(0, -96, "ORBITAL RECOIL ESCAPE", {
        fontFamily: FONT_FAMILY,
        fontSize: "42px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#08203a",
        strokeThickness: 6
      }).setOrigin(0.5).setScrollFactor(0);
      const desc = this.add.text(
        0,
        -24,
        "Your jetpack is empty! Push off floating wrenches, cargo crates,\nand heavy satellites to recoil back to the station airlock.\nEvery push creates an equal and opposite force pair (\u0394v = J / m).",
        {
          fontFamily: FONT_FAMILY,
          fontSize: "15px",
          color: "#c9e8ff",
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5).setScrollFactor(0);
      const startBg = this.add.rectangle(0, 68, 280, 56, 16743209, 1).setStrokeStyle(2.5, 16766888, 0.95).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const startTxt = this.add.text(0, 68, "LAUNCH SPACEWALK", {
        fontFamily: FONT_FAMILY,
        fontSize: "21px",
        fontStyle: "bold",
        color: "#08121f"
      }).setOrigin(0.5).setScrollFactor(0);
      startBg.on("pointerover", () => startBg.setFillStyle(16749645, 1));
      startBg.on("pointerout", () => startBg.setFillStyle(16743209, 1));
      startBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        this.audio.unlock();
        this.audio.playUiClick(700);
        this.startLevel(this.levelIndex);
      });
      const lvlLabel = this.add.text(0, 122, "SELECT SECTOR:", {
        fontFamily: FONT_FAMILY,
        fontSize: "12px",
        fontStyle: "bold",
        color: "#8ecae6"
      }).setOrigin(0.5).setScrollFactor(0);
      this.titleContainer.add([backdrop, badge, title, desc, startBg, startTxt, lvlLabel]);
      LEVELS.forEach((lvl, idx) => {
        const bx = -135 + idx * 90;
        const by = 156;
        const pill = this.add.rectangle(bx, by, 78, 36, 927042, 0.95).setStrokeStyle(1.5, 3729663, 0.65).setScrollFactor(0).setInteractive({ useHandCursor: true });
        const txt = this.add.text(bx, by, `LVL ${lvl.id}`, {
          fontFamily: FONT_FAMILY,
          fontSize: "14px",
          fontStyle: "bold",
          color: "#e6f6ff"
        }).setOrigin(0.5).setScrollFactor(0);
        pill.on("pointerover", () => pill.setFillStyle(1785707, 1));
        pill.on("pointerout", () => pill.setFillStyle(927042, 0.95));
        pill.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.unlock();
          this.audio.playUiClick(640 + idx * 50);
          this.startLevel(idx);
        });
        this.titleContainer.add([pill, txt]);
      });
      this.titleContainer.setScrollFactor(0, 0, true);
    }
    showEndModal(kind) {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const panelW = Math.min(500, w - 36);
      const panelH = kind === "victory" ? 310 : 260;
      const dimmer = this.add.rectangle(0, 0, w * 2, h * 2, 198674, 0.62).setInteractive();
      const card = this.add.rectangle(0, 0, panelW, panelH, 464169, 0.94).setStrokeStyle(2.5, kind === "victory" ? 6160304 : 16734822, 0.9);
      const header = this.add.text(0, -panelH * 0.5 + 42, kind === "victory" ? "AIRLOCK SEALED!" : "SUIT BREACH!", {
        fontFamily: FONT_FAMILY,
        fontSize: "34px",
        fontStyle: "bold",
        color: kind === "victory" ? "#5dffb0" : "#ff6b78"
      }).setOrigin(0.5);
      const level = LEVELS[this.levelIndex];
      const hasNext = this.levelIndex < LEVELS.length - 1;
      const stars = this.world.pushes <= level.parPushes ? "\u2605\u2605\u2605" : this.world.pushes <= level.parPushes + 3 ? "\u2605\u2605\u2606" : "\u2605\u2606\u2606";
      const bodyText = kind === "victory" ? `${level.title} Complete!
Pushes Used: ${this.world.pushes}  (Par: ${level.parPushes})   ${stars}
Time: ${this.world.elapsedSec.toFixed(1)}s` : `Struck by orbital debris in ${level.title}.
Take cover behind heavy satellites & cargo crates
when the red border arrows flash!`;
      const stats = this.add.text(0, -10, bodyText, {
        fontFamily: FONT_FAMILY,
        fontSize: "16px",
        color: "#d8f1ff",
        align: "center",
        lineSpacing: 7
      }).setOrigin(0.5);
      this.modalContainer.add([dimmer, card, header, stats]);
      const btnY = panelH * 0.5 - 56;
      if (kind === "victory" && hasNext) {
        const nextBg = this.add.rectangle(-92, btnY, 174, 48, 2937992, 1).setStrokeStyle(2, 12124125, 0.9).setInteractive({ useHandCursor: true });
        const nextTxt = this.add.text(-92, btnY, "NEXT LEVEL \u2192", {
          fontFamily: FONT_FAMILY,
          fontSize: "17px",
          fontStyle: "bold",
          color: "#061912"
        }).setOrigin(0.5);
        nextBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.playUiClick(720);
          this.startLevel(this.levelIndex + 1);
        });
        const retryBg = this.add.rectangle(98, btnY, 148, 48, 1058628, 1).setStrokeStyle(1.5, 3729663, 0.7).setInteractive({ useHandCursor: true });
        const retryTxt = this.add.text(98, btnY, "REPLAY", {
          fontFamily: FONT_FAMILY,
          fontSize: "16px",
          fontStyle: "bold",
          color: "#d8f1ff"
        }).setOrigin(0.5);
        retryBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.playUiClick(580);
          this.restartLevel();
        });
        this.modalContainer.add([nextBg, nextTxt, retryBg, retryTxt]);
      } else {
        const primaryBg = this.add.rectangle(-82, btnY, 170, 48, kind === "victory" ? 2937992 : 16743209, 1).setStrokeStyle(2, 16777215, 0.85).setInteractive({ useHandCursor: true });
        const primaryTxt = this.add.text(-82, btnY, kind === "victory" ? "PLAY AGAIN" : "RETRY LEVEL", {
          fontFamily: FONT_FAMILY,
          fontSize: "17px",
          fontStyle: "bold",
          color: "#08121f"
        }).setOrigin(0.5);
        primaryBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.playUiClick(660);
          this.startLevel(kind === "victory" ? 0 : this.levelIndex);
        });
        const menuBg = this.add.rectangle(96, btnY, 138, 48, 1058628, 1).setStrokeStyle(1.5, 3729663, 0.7).setInteractive({ useHandCursor: true });
        const menuTxt = this.add.text(96, btnY, "SECTORS", {
          fontFamily: FONT_FAMILY,
          fontSize: "16px",
          fontStyle: "bold",
          color: "#d8f1ff"
        }).setOrigin(0.5);
        menuBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation();
          this.audio.playUiClick(520);
          this.setScreen("title");
        });
        this.modalContainer.add([primaryBg, primaryTxt, menuBg, menuTxt]);
      }
      this.modalContainer.setPosition(w * 0.5, h * 0.5);
      this.modalContainer.setVisible(true);
      this.cameras.main.ignore(this.modalContainer);
    }
    setScreen(next) {
      this.screen = next;
      this.titleContainer.setVisible(next === "title");
      this.hudContainer.setVisible(next === "playing" || next === "depressurizing");
      const showWorldLabels = next !== "title";
      this.propLabels.forEach((lbl) => lbl.setVisible(showWorldLabels));
      if (this.airlockLabel) this.airlockLabel.setVisible(showWorldLabels);
      if (next === "victory" || next === "gameover") {
        if (next === "victory") {
          const level = LEVELS[this.levelIndex];
          const levelScore = Math.max(100, 500 - Math.max(0, this.world.pushes - level.parPushes) * 40);
          this.score += levelScore;
          this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
          const prevBest = this.saveData.bestPushes[this.levelIndex];
          if (prevBest === void 0 || this.world.pushes < prevBest) {
            this.saveData.bestPushes[this.levelIndex] = this.world.pushes;
          }
          persistSaveData(this.saveData);
          this.audio.playVictoryChime();
        }
        this.showEndModal(next);
      } else {
        this.modalContainer.setVisible(false);
      }
      this.updateHudTexts();
    }
    bindInputs() {
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.aimWorldX = wp.x;
        this.aimWorldY = wp.y;
        if (this.pointerDown && isCoarsePointer()) {
          const moved = Math.hypot(pointer.x - this.pointerDownScreenX, pointer.y - this.pointerDownScreenY);
          if (moved > 10) this.isTouchDragging = true;
        }
      });
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.audio.unlock();
        if (currentlyOver.length > 0) return;
        if (this.screen === "title") {
          this.audio.playUiClick(700);
          this.startLevel(this.levelIndex);
          return;
        }
        if (this.screen !== "playing") return;
        if (pointer.y < 68) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        this.aimWorldX = wp.x;
        this.aimWorldY = wp.y;
        this.pointerDown = true;
        this.isTouchDragging = false;
        this.pointerDownScreenX = pointer.x;
        this.pointerDownScreenY = pointer.y;
        if (!isCoarsePointer()) {
          this.triggerPush(this.aimWorldX, this.aimWorldY);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.pointerDown) return;
        this.pointerDown = false;
        if (this.screen !== "playing") return;
        if (isCoarsePointer()) {
          const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
          this.aimWorldX = wp.x;
          this.aimWorldY = wp.y;
          this.triggerPush(this.aimWorldX, this.aimWorldY);
        }
        this.isTouchDragging = false;
      });
      this.input.keyboard?.on("keydown", (ev) => {
        this.audio.unlock();
        if (this.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.audio.playUiClick(700);
          this.startLevel(this.levelIndex);
          return;
        }
        if ((this.screen === "victory" || this.screen === "gameover") && (ev.code === "Space" || ev.code === "Enter")) {
          if (this.screen === "victory" && this.levelIndex < LEVELS.length - 1) {
            this.startLevel(this.levelIndex + 1);
          } else {
            this.restartLevel();
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.code === "Space") {
          ev.preventDefault();
          this.triggerPush(this.aimWorldX, this.aimWorldY);
        } else if (ev.code === "Digit1") {
          this.setMassPack("light");
        } else if (ev.code === "Digit2") {
          this.setMassPack("standard");
        } else if (ev.code === "Digit3") {
          this.setMassPack("heavy");
        } else if (ev.code === "KeyR") {
          this.audio.playUiClick(520);
          this.restartLevel();
        } else if (ev.code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          persistSaveData(this.saveData);
          this.updateMuteButtonLabel();
        }
      });
    }
    triggerPush(aimX, aimY) {
      if (this.screen !== "playing" || !this.world) return false;
      const res = this.world.performPush(aimX, aimY);
      if (!res.success) return false;
      if (res.spawnedWrench) {
        this.createPropVisual(res.spawnedWrench);
      }
      this.audio.playPush(res.targetKind);
      const sparkCount = res.targetKind === "satellite" ? 24 : res.targetKind === "crate" ? 16 : 10;
      this.spawnSparkBurst(res.contactX, res.contactY, sparkCount, 3729663, 220);
      this.spawnSparkBurst(res.contactX, res.contactY, Math.ceil(sparkCount * 0.6), 16757575, 190);
      this.cameras.main.shake(110, Math.min(85e-4, res.astroDv / 45e3));
      pulseHaptic(res.targetKind === "satellite" ? 24 : 12);
      const aDv = Math.round(res.astroDv);
      const oDv = Math.round(res.objDv);
      this.spawnCallout(
        res.contactX,
        res.contactY - 34,
        `F = -F   |   YOU \u0394v ${aDv}  \u2022  OBJ \u0394v ${oDv}`,
        "#eaf9ff"
      );
      this.updateHudTexts();
      return true;
    }
    spawnSparkBurst(x, y, count, color, maxSpeed) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * maxSpeed;
        const life = 0.28 + Math.random() * 0.42;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life,
          maxLife: life,
          size: 2 + Math.random() * 3.2,
          color
        });
      }
    }
    spawnVentPlume(x, y) {
      for (let k = 0; k < 4; k++) {
        const baseAngle = k * (Math.PI * 0.5) + Math.PI * 0.25;
        const spread = (Math.random() - 0.5) * 0.45;
        const ang = baseAngle + spread;
        const spd = 110 + Math.random() * 140;
        const life = 0.45 + Math.random() * 0.4;
        this.sparks.push({
          x: x + Math.cos(baseAngle) * 44,
          y: y + Math.sin(baseAngle) * 44,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life,
          maxLife: life,
          size: 6 + Math.random() * 9,
          color: Math.random() > 0.35 ? 14285311 : 7077842,
          isVent: true
        });
      }
    }
    spawnCallout(x, y, message, color) {
      const text = this.addWorldObject(
        this.add.text(x, y, message, {
          fontFamily: FONT_FAMILY,
          fontSize: "13px",
          fontStyle: "bold",
          color,
          stroke: "#04101f",
          strokeThickness: 4
        }).setOrigin(0.5)
      );
      this.callouts.push({ text, vy: -34, age: 0, duration: 1.25 });
    }
    updateMassButtonsVisual() {
      for (const btn of this.massButtons) {
        const cfg = MASS_PACKS[btn.id];
        const active = btn.id === this.massPack;
        btn.bg.setFillStyle(active ? cfg.color : 859958, active ? 0.96 : 0.88);
        btn.bg.setStrokeStyle(active ? 2.5 : 1.5, cfg.color, active ? 1 : 0.55);
        btn.label.setColor(active ? "#06121f" : "#d2ebff");
      }
    }
    updateMuteButtonLabel() {
      if (!this.muteBtnTxt) return;
      const muted = this.audio?.isMuted() ?? false;
      this.muteBtnTxt.setText(muted ? "SFX\nOFF" : "SFX\nON");
      this.muteBtnBg.setStrokeStyle(1.5, muted ? 16739192 : 4957145, 0.8);
    }
    updateHudTexts() {
      if (!this.hudLevelText || !this.world) return;
      const lvl = this.world.level;
      this.hudLevelText.setText(lvl.title);
      const pips = "\u25CF".repeat(this.world.lives) + "\u25CB".repeat(Math.max(0, this.world.maxLives - this.world.lives));
      this.hudStatsText.setText(`SUIT ${pips}  \u2022  PUSHES: ${this.world.pushes}  \u2022  MASS: ${this.world.astronaut.massKg}kg`);
      const hint = isCoarsePointer() ? lvl.hintTouch : lvl.hintDesktop;
      this.hudHintText.setText(hint);
      this.hudHintText.setVisible(this.screen === "playing" && this.world.pushes < 3);
    }
    layoutViewport(width, height) {
      if (!this.bgImage || !this.hudContainer) return;
      if (this.uiCam) {
        this.uiCam.setViewport(0, 0, width, height);
        this.uiCam.setScroll(0, 0);
        this.uiCam.setZoom(1);
      }
      const baseZoom = Math.min(1, Math.max(0.62, Math.min(width / 1180, height / 680)));
      this.cameras.main.setZoom(baseZoom);
      const texW = Math.max(1, this.bgImage.width);
      const texH = Math.max(1, this.bgImage.height);
      const scaleX = width / texW;
      const scaleY = height / texH;
      const coverScale = Math.max(scaleX, scaleY) / baseZoom * 1.05;
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      const isNarrow = width < 860;
      const safeLeft = isNarrow ? 16 : 18;
      const safeRight = width - 14;
      this.hudBgBar.clear();
      this.hudBgBar.fillStyle(331810, 0.82);
      this.hudBgBar.fillRect(0, 0, width, 62);
      this.hudBgBar.lineStyle(1, 3729663, 0.28);
      this.hudBgBar.lineBetween(0, 62, width, 62);
      this.hudLevelText.setPosition(safeLeft, 10).setFontSize(isNarrow ? "14px" : "17px");
      this.hudStatsText.setPosition(safeLeft, 33).setFontSize(isNarrow ? "12px" : "13px");
      const muteW = isNarrow ? 50 : 60;
      const restartW = isNarrow ? 58 : 70;
      const packW = isNarrow ? 64 : 84;
      const gap = isNarrow ? 5 : 8;
      let cursorX = safeRight - muteW * 0.5;
      this.muteBtnBg.setPosition(cursorX, 31).setSize(muteW, 42);
      this.muteBtnTxt.setPosition(cursorX, 31);
      cursorX -= muteW * 0.5 + gap + restartW * 0.5;
      this.restartBtnBg.setPosition(cursorX, 31).setSize(restartW, 42);
      this.restartBtnTxt.setPosition(cursorX, 31);
      cursorX -= restartW * 0.5 + (isNarrow ? 8 : 14) + packW * 0.5;
      for (let i = this.massButtons.length - 1; i >= 0; i--) {
        const btn = this.massButtons[i];
        btn.bg.setPosition(cursorX, 31).setSize(packW, 42);
        btn.label.setPosition(cursorX, 31).setFontSize(isNarrow ? "10px" : "12px");
        cursorX -= packW + gap;
      }
      this.hudDebrisBanner.setPosition(width * 0.5, 86);
      this.hudHintText.setPosition(width * 0.5, height - 28).setWordWrapWidth(Math.max(280, width - 48)).setFontSize(isNarrow ? "12px" : "14px");
      const titleScale = Math.min(1, (width - 28) / 640, (height - 28) / 420);
      this.titleContainer.setPosition(width * 0.5, height * 0.5).setScale(titleScale);
      if (this.modalContainer.visible) {
        this.modalContainer.setPosition(width * 0.5, height * 0.5);
      }
    }
    /** Deterministic step called both by Phaser update() and window.game.sim(seconds) */
    stepSimulation(dt) {
      if (this.paused || !this.world) return;
      if (this.screen === "title") {
        for (const p of this.world.props) {
          p.angle += p.angularVelocity * dt;
        }
        this.world.astronaut.y = this.world.level.spawn.y + Math.sin(this.time.now * 18e-4) * 10;
        this.world.astronaut.angle = Math.sin(this.time.now * 12e-4) * 0.06;
      } else if (this.screen === "playing") {
        this.world.step(dt);
      } else if (this.screen === "depressurizing") {
        this.depressurizeTimer += dt;
        this.ventEmitAccum += dt;
        const ax = this.world.level.airlock.x;
        const ay = this.world.level.airlock.y;
        this.world.astronaut.x += (ax - this.world.astronaut.x) * Math.min(1, dt * 6);
        this.world.astronaut.y += (ay - this.world.astronaut.y) * Math.min(1, dt * 6);
        while (this.ventEmitAccum >= 0.055) {
          this.ventEmitAccum -= 0.055;
          this.spawnVentPlume(ax, ay);
        }
        if (this.depressurizeTimer >= this.depressurizeDuration) {
          this.setScreen("victory");
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.isVent) {
          s.vx *= 0.96;
          s.vy *= 0.96;
          s.size += dt * 14;
        } else {
          s.vx *= 0.97;
          s.vy *= 0.97;
        }
        s.life -= dt;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.callouts.length - 1; i >= 0; i--) {
        const c = this.callouts[i];
        c.age += dt;
        c.text.y += c.vy * dt;
        c.text.setAlpha(Math.max(0, 1 - c.age / c.duration));
        if (c.age >= c.duration) {
          c.text.destroy();
          this.callouts.splice(i, 1);
        }
      }
      if (this.screen === "playing" || this.screen === "depressurizing") {
        const cam = this.cameras.main;
        const targetX = this.world.astronaut.x + this.world.astronaut.vx * 0.25;
        const targetY = this.world.astronaut.y + this.world.astronaut.vy * 0.15;
        const lerp = Math.min(1, dt * 4.5);
        const cx = cam.scrollX + cam.width * 0.5;
        const cy = cam.scrollY + cam.height * 0.5;
        cam.centerOn(cx + (targetX - cx) * lerp, cy + (targetY - cy) * lerp);
      }
      this.syncVisuals();
    }
    update(_time, delta) {
      const clampedDelta = Math.min(0.05, delta / 1e3);
      this.simAccum += clampedDelta;
      const fixedDt = 1 / 60;
      while (this.simAccum >= fixedDt) {
        this.stepSimulation(fixedDt);
        this.simAccum -= fixedDt;
      }
      this.renderOverlayGraphics();
    }
    syncVisuals() {
      const astro = this.world.astronaut;
      this.astronautSprite.setPosition(astro.x, astro.y);
      const lookDx = this.aimWorldX - astro.x;
      if (Math.abs(lookDx) > 8 && this.screen === "playing") {
        this.astronautSprite.setFlipX(lookDx < 0);
      }
      const targetRot = import_phaser.default.Math.Clamp(astro.vx * 7e-4, -0.35, 0.35);
      this.astronautSprite.setRotation(this.screen === "title" ? astro.angle : targetRot);
      if (this.screen === "depressurizing") {
        const shrink = Math.max(0.25, 1 - this.depressurizeTimer / this.depressurizeDuration * 0.72);
        this.astronautSprite.setScale(80 / 256 * shrink);
      } else {
        this.astronautSprite.setDisplaySize(80, 80);
      }
      if (this.world.invulnerableSec > 0) {
        const flash = Math.floor(this.world.invulnerableSec * 14) % 2 === 0;
        this.astronautSprite.setAlpha(flash ? 0.45 : 1);
      } else {
        this.astronautSprite.setAlpha(1);
      }
      const activePropIds = /* @__PURE__ */ new Set();
      for (const p of this.world.props) {
        activePropIds.add(p.id);
        const img = this.propSprites.get(p.id);
        if (img) {
          img.setPosition(p.x, p.y).setRotation(p.angle);
        }
        const lbl = this.propLabels.get(p.id);
        if (lbl) {
          lbl.setPosition(p.x, p.y + p.radius + 14);
        }
      }
      for (const [id, img] of this.propSprites.entries()) {
        if (!activePropIds.has(id)) {
          img.destroy();
          this.propSprites.delete(id);
          this.propLabels.get(id)?.destroy();
          this.propLabels.delete(id);
        }
      }
      for (const sp of this.world.solarPanels) {
        const img = this.panelSprites.get(sp.id);
        if (img) {
          img.setPosition(sp.x, sp.y).setRotation(sp.angle);
        }
      }
      const activeMeteorIds = /* @__PURE__ */ new Set();
      for (const m of this.world.meteoroids) {
        activeMeteorIds.add(m.id);
        let img = this.meteorSprites.get(m.id);
        if (!img) {
          img = this.addWorldObject(
            this.add.image(m.x, m.y, "meteoroid").setOrigin(0.5, 0.62).setDisplaySize(44, 44)
          );
          this.meteorSprites.set(m.id, img);
        }
        img.setPosition(m.x, m.y).setRotation(m.angle);
      }
      for (const [id, img] of this.meteorSprites.entries()) {
        if (!activeMeteorIds.has(id)) {
          img.destroy();
          this.meteorSprites.delete(id);
        }
      }
      this.hudDebrisBanner.setVisible(this.screen === "playing" && this.world.warnings.length > 0);
    }
    renderOverlayGraphics() {
      const nowSec = this.time.now * 1e-3;
      this.starGraphics.clear();
      const vw = this.scale.width;
      const vh = this.scale.height;
      for (const st of this.stars) {
        const a = st.alpha * (0.65 + 0.35 * Math.sin(nowSec * st.twinkleSpeed + st.phase));
        this.starGraphics.fillStyle(14480639, a);
        this.starGraphics.fillCircle(st.x * vw, st.y * vh, st.size);
      }
      this.worldDecorGfx.clear();
      const lvl = this.world.level;
      this.worldDecorGfx.lineStyle(2, 3729663, 0.22);
      this.worldDecorGfx.strokeRect(14, 14, lvl.worldWidth - 28, lvl.worldHeight - 28);
      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 3.4);
      this.worldDecorGfx.lineStyle(3, 6160304, 0.3 + pulse * 0.35);
      this.worldDecorGfx.strokeCircle(lvl.airlock.x, lvl.airlock.y, lvl.airlock.radius + 8 + pulse * 10);
      this.worldDecorGfx.lineStyle(1.5, 6160304, 0.2);
      this.worldDecorGfx.strokeCircle(lvl.airlock.x, lvl.airlock.y, lvl.airlock.radius + 26);
      const packCfg = MASS_PACKS[this.massPack];
      this.worldDecorGfx.lineStyle(2, packCfg.color, 0.42);
      this.worldDecorGfx.strokeCircle(this.world.astronaut.x, this.world.astronaut.y, this.world.astronaut.radius + 7);
      this.aimGfx.clear();
      if (this.screen === "playing") {
        const astro = this.world.astronaut;
        const target = this.world.findTargetObject(this.aimWorldX, this.aimWorldY);
        this.aimGfx.lineStyle(1.5, 3729663, 0.16);
        this.aimGfx.strokeCircle(astro.x, astro.y, astro.radius + REACH_SURFACE_DISTANCE);
        for (const p of this.world.props) {
          if (p.isTossedWrench) continue;
          const dist = Math.hypot(p.x - astro.x, p.y - astro.y);
          if (dist - astro.radius - p.radius <= REACH_SURFACE_DISTANCE) {
            const isSelected = target && target.id === p.id;
            this.aimGfx.lineStyle(isSelected ? 3 : 1.5, isSelected ? 16754491 : 3729663, isSelected ? 0.92 : 0.36);
            this.aimGfx.strokeCircle(p.x, p.y, p.radius + (isSelected ? 10 : 6));
          }
        }
        let nx = 1;
        let ny = 0;
        let J = getPushImpulse("toss");
        let objMass = TOSS_WRENCH_MASS;
        let contactX = astro.x;
        let contactY = astro.y;
        if (target && target.kind !== "astronaut") {
          const dx = target.x - astro.x;
          const dy = target.y - astro.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          nx = dx / d;
          ny = dy / d;
          J = getPushImpulse(target.kind);
          objMass = target.massKg;
          contactX = astro.x + nx * (astro.radius + Math.max(8, (d - astro.radius - target.radius) * 0.5));
          contactY = astro.y + ny * (astro.radius + Math.max(8, (d - astro.radius - target.radius) * 0.5));
          this.aimGfx.lineStyle(2, 16754491, 0.55);
          this.aimGfx.lineBetween(astro.x, astro.y, target.x, target.y);
        } else {
          const dx = this.aimWorldX - astro.x;
          const dy = this.aimWorldY - astro.y;
          const d = Math.hypot(dx, dy);
          if (d > 1) {
            nx = dx / d;
            ny = dy / d;
          }
          contactX = astro.x + nx * (astro.radius + 14);
          contactY = astro.y + ny * (astro.radius + 14);
        }
        const arrowLen = 28 + J / 27e3 * 44;
        this.drawGlowArrow(this.aimGfx, contactX, contactY, nx, ny, arrowLen, 16752451, 0.72, 3);
        this.drawGlowArrow(this.aimGfx, contactX, contactY, -nx, -ny, arrowLen, 3729663, 0.72, 3);
        const astroDv = J / astro.massKg;
        const predVx = astro.vx - nx * astroDv;
        const predVy = astro.vy - ny * astroDv;
        const dots = 7;
        for (let i = 1; i <= dots; i++) {
          const t = i * 0.11;
          const px = astro.x + predVx * t;
          const py = astro.y + predVy * t;
          const alpha = 0.75 * (1 - i / (dots + 2));
          this.aimGfx.fillStyle(3729663, alpha);
          this.aimGfx.fillCircle(px, py, Math.max(2.2, 4.5 - i * 0.35));
        }
        if (target) {
          const objDv = J / objMass;
          const ox = target.x + (target.vx + nx * objDv) * 0.45;
          const oy = target.y + (target.vy + ny * objDv) * 0.45;
          this.aimGfx.lineStyle(2, 16752451, 0.42);
          this.aimGfx.lineBetween(target.x, target.y, ox, oy);
        }
      }
      this.fxGfx.clear();
      for (const fp of this.world.forcePairs) {
        const prog = fp.age / fp.duration;
        const alpha = Math.max(0, 1 - Math.pow(prog, 1.5));
        const pop = Math.min(1, prog * 8);
        const len = (36 + fp.impulse / 27e3 * 62) * (0.65 + 0.35 * pop);
        const sep = prog * 18;
        this.drawGlowArrow(
          this.fxGfx,
          fp.x + fp.nx * sep,
          fp.y + fp.ny * sep,
          fp.nx,
          fp.ny,
          len,
          16752451,
          alpha,
          5
        );
        this.drawGlowArrow(
          this.fxGfx,
          fp.x - fp.nx * sep,
          fp.y - fp.ny * sep,
          -fp.nx,
          -fp.ny,
          len,
          3729663,
          alpha,
          5
        );
      }
      for (const s of this.sparks) {
        const a = Math.max(0, s.life / s.maxLife);
        this.fxGfx.fillStyle(s.color, s.isVent ? a * 0.55 : a);
        this.fxGfx.fillCircle(s.x, s.y, s.size);
      }
      this.screenWarningGfx.clear();
      if (this.screen === "playing") {
        const cam = this.cameras.main;
        const flash = 0.5 + 0.5 * Math.sin(nowSec * 14);
        for (const w of this.world.warnings) {
          const sx = (w.worldX - cam.scrollX) * cam.zoom + cam.width * (1 - cam.zoom) * 0.5;
          const sy = (w.worldY - cam.scrollY) * cam.zoom + cam.height * (1 - cam.zoom) * 0.5;
          const clampedX = import_phaser.default.Math.Clamp(sx, 36, vw - 36);
          const clampedY = import_phaser.default.Math.Clamp(sy, 76, vh - 36);
          this.drawGlowArrow(
            this.screenWarningGfx,
            clampedX,
            clampedY,
            w.dirX,
            w.dirY,
            36,
            16729402,
            0.55 + flash * 0.45,
            6
          );
          this.screenWarningGfx.lineStyle(2, 16765286, 0.45 + flash * 0.45);
          this.screenWarningGfx.strokeCircle(clampedX, clampedY, 13 + flash * 4);
        }
        const ax = (lvl.airlock.x - cam.scrollX) * cam.zoom + cam.width * (1 - cam.zoom) * 0.5;
        const ay = (lvl.airlock.y - cam.scrollY) * cam.zoom + cam.height * (1 - cam.zoom) * 0.5;
        if (ax < 24 || ax > vw - 24 || ay < 70 || ay > vh - 24) {
          const dx = ax - vw * 0.5;
          const dy = ay - vh * 0.5;
          const len = Math.max(1, Math.hypot(dx, dy));
          const ux = dx / len;
          const uy = dy / len;
          const ex = import_phaser.default.Math.Clamp(vw * 0.5 + ux * (vw * 0.44), 40, vw - 40);
          const ey = import_phaser.default.Math.Clamp(vh * 0.5 + uy * (vh * 0.4), 84, vh - 46);
          this.drawGlowArrow(this.screenWarningGfx, ex - ux * 18, ey - uy * 18, ux, uy, 24, 6160304, 0.88, 4);
        }
      }
    }
    drawGlowArrow(gfx, x, y, nx, ny, length, color, alpha, thickness) {
      const ex = x + nx * length;
      const ey = y + ny * length;
      const headLen = Math.min(18, length * 0.38);
      const perpX = -ny;
      const perpY = nx;
      gfx.lineStyle(thickness + 5, color, alpha * 0.25);
      gfx.lineBetween(x, y, ex, ey);
      gfx.lineStyle(thickness, color, alpha);
      gfx.lineBetween(x, y, ex, ey);
      const bx = ex - nx * headLen;
      const by = ey - ny * headLen;
      gfx.fillStyle(color, alpha);
      gfx.fillTriangle(
        ex,
        ey,
        bx + perpX * (headLen * 0.55),
        by + perpY * (headLen * 0.55),
        bx - perpX * (headLen * 0.55),
        by - perpY * (headLen * 0.55)
      );
    }
    getStateSnapshot() {
      const astro = this.world?.astronaut ?? { x: 0, y: 0, vx: 0, vy: 0, massKg: 100 };
      const airlock = this.world?.level.airlock ?? { x: 0, y: 0 };
      const dist = Math.hypot(astro.x - airlock.x, astro.y - airlock.y);
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelTitle: LEVELS[this.levelIndex]?.title ?? "LEVEL 1",
        score: this.score,
        lives: this.world?.lives ?? 3,
        maxLives: this.world?.maxLives ?? 3,
        pushes: this.world?.pushes ?? 0,
        massPack: this.massPack,
        astronautMassKg: astro.massKg,
        player: {
          x: Math.round(astro.x),
          y: Math.round(astro.y),
          vx: Math.round(astro.vx),
          vy: Math.round(astro.vy),
          speed: Math.round(Math.hypot(astro.vx, astro.vy))
        },
        airlock: {
          x: airlock.x,
          y: airlock.y,
          distance: Math.round(dist)
        },
        muted: this.audio?.isMuted() ?? false
      };
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const orbitalScene = new OrbitalScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#060b18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [orbitalScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          orbitalScene.paused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          orbitalScene.paused = false;
        });
      }
    });
    const handle = {
      get state() {
        return orbitalScene.getStateSnapshot();
      },
      sim(seconds) {
        const fixedDt = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / fixedDt));
        for (let i = 0; i < steps; i++) {
          orbitalScene.stepSimulation(fixedDt);
        }
      },
      pause() {
        orbitalScene.paused = true;
      },
      resume() {
        orbitalScene.paused = false;
      },
      startLevel(index) {
        orbitalScene.startLevel(index);
      },
      setMassPack(pack) {
        orbitalScene.setMassPack(pack);
      },
      triggerPush(aimWorldX, aimWorldY) {
        return orbitalScene.triggerPush(aimWorldX, aimWorldY);
      },
      restart() {
        orbitalScene.restartLevel();
      }
    };
    window.game = handle;
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(bootGame).catch(bootGame);
  } else {
    bootGame();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXJ1R01Qci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JiaXRhbFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvcGh5c2ljcy50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT3JiaXRhbFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JiaXRhbFNjZW5lJztcbmltcG9ydCB7IEdhbWVIYW5kbGUsIE1hc3NQYWNrSWQgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gYm9vdEdhbWUoKTogdm9pZCB7XG4gIGNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpO1xuICBjb25zdCB3aWR0aCA9IGNvbnRhaW5lcj8uY2xpZW50V2lkdGggfHwgd2luZG93LmlubmVyV2lkdGggfHwgMTI4MDtcbiAgY29uc3QgaGVpZ2h0ID0gY29udGFpbmVyPy5jbGllbnRIZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMDtcblxuICBjb25zdCBvcmJpdGFsU2NlbmUgPSBuZXcgT3JiaXRhbFNjZW5lKCk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA2MGIxOCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW29yYml0YWxTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEd1YXJkIGFnYWluc3QgV2ViR0wgY29udGV4dCBsb3NzXG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBvcmJpdGFsU2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBvcmJpdGFsU2NlbmUucGF1c2VkID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gb3JiaXRhbFNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IGZpeGVkRHQgPSAxIC8gNjA7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIGZpeGVkRHQpKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBvcmJpdGFsU2NlbmUuc3RlcFNpbXVsYXRpb24oZml4ZWREdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIG9yYml0YWxTY2VuZS5wYXVzZWQgPSB0cnVlO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgb3JiaXRhbFNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuc3RhcnRMZXZlbChpbmRleCk7XG4gICAgfSxcbiAgICBzZXRNYXNzUGFjayhwYWNrOiBNYXNzUGFja0lkKSB7XG4gICAgICBvcmJpdGFsU2NlbmUuc2V0TWFzc1BhY2socGFjayk7XG4gICAgfSxcbiAgICB0cmlnZ2VyUHVzaChhaW1Xb3JsZFg6IG51bWJlciwgYWltV29ybGRZOiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBvcmJpdGFsU2NlbmUudHJpZ2dlclB1c2goYWltV29ybGRYLCBhaW1Xb3JsZFkpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIG9yYml0YWxTY2VuZS5yZXN0YXJ0TGV2ZWwoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG5pZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihib290R2FtZSkuY2F0Y2goYm9vdEdhbWUpO1xufSBlbHNlIHtcbiAgYm9vdEdhbWUoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBPcmJpdGFsQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgZ2V0UHVzaEltcHVsc2UsXG4gIE9yYml0YWxQaHlzaWNzV29ybGQsXG4gIFJFQUNIX1NVUkZBQ0VfRElTVEFOQ0UsXG4gIFRPU1NfV1JFTkNIX01BU1MsXG59IGZyb20gJy4uL3BoeXNpY3MnO1xuaW1wb3J0IHsgaXNDb2Fyc2VQb2ludGVyLCBsb2FkU2F2ZURhdGEsIHBlcnNpc3RTYXZlRGF0YSwgcHVsc2VIYXB0aWMsIFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIE1BU1NfUEFDS19PUkRFUixcbiAgTUFTU19QQUNLUyxcbiAgTWFzc1BhY2tJZCxcbiAgUGh5c2ljc0JvZHksXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgRk9OVF9GQU1JTFkgPSAnQ2hha3JhUGV0Y2gsIG1vbm9zcGFjZSc7XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGlzVmVudD86IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ0NhbGxvdXQge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTdGFyUG9pbnQge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICB0d2lua2xlU3BlZWQ6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE9yYml0YWxTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBhdWRpbyE6IE9yYml0YWxBdWRpbztcbiAgcHVibGljIHdvcmxkITogT3JiaXRhbFBoeXNpY3NXb3JsZDtcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBsZXZlbEluZGV4ID0gMDtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyB1bmxvY2tlZExldmVsOiAwLCBiZXN0UHVzaGVzOiB7fSwgbXV0ZWQ6IGZhbHNlIH07XG4gIHByaXZhdGUgbWFzc1BhY2s6IE1hc3NQYWNrSWQgPSAnc3RhbmRhcmQnO1xuXG4gIC8vIENhbWVyYXMgJiB3b3JsZCBjb250YWluZXJcbiAgcHJpdmF0ZSB1aUNhbSE6IFBoYXNlci5DYW1lcmFzLlNjZW5lMkQuQ2FtZXJhO1xuICBwcml2YXRlIHdvcmxkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBCYWNrZ3JvdW5kICYgd29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzdGFyR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhcnM6IFN0YXJQb2ludFtdID0gW107XG4gIHByaXZhdGUgd29ybGREZWNvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhaW1HZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NyZWVuV2FybmluZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBFbnRpdHkgc3ByaXRlc1xuICBwcml2YXRlIGFzdHJvbmF1dFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhaXJsb2NrU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFpcmxvY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb3BTcHJpdGVzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZT4oKTtcbiAgcHJpdmF0ZSBwcm9wTGFiZWxzID0gbmV3IE1hcDxzdHJpbmcsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PigpO1xuICBwcml2YXRlIHBhbmVsU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG4gIHByaXZhdGUgbWV0ZW9yU3ByaXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+KCk7XG5cbiAgLy8gUGFydGljbGVzICYgY2FsbG91dHNcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxvdXRzOiBGbG9hdGluZ0NhbGxvdXRbXSA9IFtdO1xuXG4gIC8vIEFpbWluZyBzdGF0ZVxuICBwcml2YXRlIGFpbVdvcmxkWCA9IDQwMDtcbiAgcHJpdmF0ZSBhaW1Xb3JsZFkgPSA0MDA7XG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RvdWNoRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blNjcmVlblggPSAwO1xuICBwcml2YXRlIHBvaW50ZXJEb3duU2NyZWVuWSA9IDA7XG5cbiAgLy8gRGVwcmVzc3VyaXphdGlvbiBzZXF1ZW5jZSBzdGF0ZVxuICBwcml2YXRlIGRlcHJlc3N1cml6ZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBkZXByZXNzdXJpemVEdXJhdGlvbiA9IDEuNDtcbiAgcHJpdmF0ZSB2ZW50RW1pdEFjY3VtID0gMDtcblxuICAvLyBIVUQgJiBvdmVybGF5cyAocmVuZGVyZWQgb24gZGVkaWNhdGVkIDE6MSB1aUNhbSlcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnQmFyITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZExldmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0YXRzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkRGVicmlzQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWFzc0J1dHRvbnM6IEFycmF5PHtcbiAgICBpZDogTWFzc1BhY2tJZDtcbiAgICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIH0+ID0gW107XG4gIHByaXZhdGUgcmVzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSByZXN0YXJ0QnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBtdXRlQnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0aXRsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kYWxDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEZpeGVkLXRpbWVzdGVwIGFjY3VtdWxhdG9yXG4gIHByaXZhdGUgc2ltQWNjdW0gPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgcmVzaXplRGVib3VuY2VSZWFkeSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnT3JiaXRhbFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZWFydGhfb3JiaXRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2VhcnRoX29yYml0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXN0cm9uYXV0JywgJ2Fzc2V0cy9zcHJpdGVzL2FzdHJvbmF1dC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dyZW5jaCcsICdhc3NldHMvc3ByaXRlcy93cmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJnb19jcmF0ZScsICdhc3NldHMvc3ByaXRlcy9jYXJnb19jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NhdGVsbGl0ZScsICdhc3NldHMvc3ByaXRlcy9zYXRlbGxpdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzb2xhcl9wYW5lbCcsICdhc3NldHMvc3ByaXRlcy9zb2xhcl9wYW5lbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FpcmxvY2snLCAnYXNzZXRzL3Nwcml0ZXMvYWlybG9jay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21ldGVvcm9pZCcsICdhc3NldHMvc3ByaXRlcy9tZXRlb3JvaWQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5jYWxsb3V0cyA9IFtdO1xuICAgIHRoaXMucHJvcFNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnByb3BMYWJlbHMuY2xlYXIoKTtcbiAgICB0aGlzLnBhbmVsU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMubWV0ZW9yU3ByaXRlcy5jbGVhcigpO1xuXG4gICAgLy8gQ2xlYXIgc3RhbGUgZGlzcGxheSBvYmplY3QgcmVmZXJlbmNlcyBmcm9tIGFueSBwcmlvciBzY2VuZS5yZXN0YXJ0KClcbiAgICB0aGlzLmFzdHJvbmF1dFNwcml0ZSA9IHVuZGVmaW5lZCBhcyB1bmtub3duIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICB0aGlzLmFpcmxvY2tTcHJpdGUgPSB1bmRlZmluZWQgYXMgdW5rbm93biBhcyBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gICAgdGhpcy5haXJsb2NrTGFiZWwgPSB1bmRlZmluZWQgYXMgdW5rbm93biBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB0aGlzLmh1ZExldmVsVGV4dCA9IHVuZGVmaW5lZCBhcyB1bmtub3duIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHRoaXMuaHVkU3RhdHNUZXh0ID0gdW5kZWZpbmVkIGFzIHVua25vd24gYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdGhpcy5odWRIaW50VGV4dCA9IHVuZGVmaW5lZCBhcyB1bmtub3duIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIHRoaXMuaHVkRGVicmlzQmFubmVyID0gdW5kZWZpbmVkIGFzIHVua25vd24gYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdGhpcy5tdXRlQnRuVHh0ID0gdW5kZWZpbmVkIGFzIHVua25vd24gYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICBpZiAoIXRoaXMuYXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8gPSBuZXcgT3JiaXRhbEF1ZGlvKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGRhdGEpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBkYXRhO1xuICAgICAgaWYgKHRoaXMuYXVkaW8pIHtcbiAgICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChkYXRhLm11dGVkKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uTGFiZWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERlZGljYXRlZCAxOjEgVUkgY2FtZXJhIChhbHdheXMgem9vbT0xLCBzY3JvbGw9MCkgbGF5ZXJlZCBvdmVyIG1haW4gd29ybGQgY2FtZXJhXG4gICAgdGhpcy51aUNhbSA9IHRoaXMuY2FtZXJhcy5hZGQoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQsIGZhbHNlLCAndWlDYW0nKTtcbiAgICB0aGlzLnVpQ2FtLnNldFNjcm9sbCgwLCAwKTtcblxuICAgIC8vIEJhY2tncm91bmQgJiBzdGFyZmllbGRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41LCAnZWFydGhfb3JiaXRfYmcnKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKC0zMCk7XG5cbiAgICAvLyBTdWJ0bGUgdHdpbmtsaW5nIHN0YXJzXG4gICAgdGhpcy5zdGFycyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODU7IGkrKykge1xuICAgICAgdGhpcy5zdGFycy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIDAuNzIsXG4gICAgICAgIHNpemU6IDEgKyBNYXRoLnJhbmRvbSgpICogMS44LFxuICAgICAgICBhbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjYsXG4gICAgICAgIHR3aW5rbGVTcGVlZDogMS4yICsgTWF0aC5yYW5kb20oKSAqIDIuNCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgICB0aGlzLnN0YXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKC0yNSk7XG5cbiAgICAvLyBXb3JsZCBncmFwaGljcyBsYXllcnMgZGlyZWN0bHkgb24gdGhlIHNjZW5lIChpZ25vcmVkIGJ5IHVpQ2FtKVxuICAgIHRoaXMud29ybGREZWNvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoLTUpO1xuICAgIHRoaXMuYWltR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzUpO1xuXG4gICAgdGhpcy5zY3JlZW5XYXJuaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1NSk7XG5cbiAgICAvLyBCdWlsZCBIVUQsIFRpdGxlLCBhbmQgTW9kYWwgY29udGFpbmVycyAocmVuZGVyZWQgc3RyaWN0bHkgb24gdWlDYW0pIEJFRk9SRSBidWlsZGluZyB3b3JsZFxuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDkwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgd29ybGQgKExldmVsIDEgbGl2ZSBiZWhpbmQgdGl0bGUgc2NyZWVuKVxuICAgIHRoaXMuYnVpbGRMZXZlbFdvcmxkKDApO1xuXG4gICAgLy8gU2VwYXJhdGUgY2FtZXJhcyBjbGVhbmx5OiBtYWluIHJlbmRlcnMgYmFja2Ryb3AgKyB3b3JsZDsgdWlDYW0gcmVuZGVycyBIVUQgKyBvdmVybGF5cyArIGJvcmRlciB3YXJuaW5nc1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLmlnbm9yZShbdGhpcy5zY3JlZW5XYXJuaW5nR2Z4LCB0aGlzLmh1ZENvbnRhaW5lciwgdGhpcy50aXRsZUNvbnRhaW5lciwgdGhpcy5tb2RhbENvbnRhaW5lcl0pO1xuICAgIHRoaXMudWlDYW0uaWdub3JlKFt0aGlzLmJnSW1hZ2UsIHRoaXMuc3RhckdyYXBoaWNzLCB0aGlzLndvcmxkRGVjb3JHZngsIHRoaXMuYWltR2Z4LCB0aGlzLmZ4R2Z4XSk7XG5cbiAgICAvLyBCaW5kIGlucHV0XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMucmVzaXplRGVib3VuY2VSZWFkeSA9IHRydWU7XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucmVzaXplRGVib3VuY2VSZWFkeSB8fCAhdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dFZpZXdwb3J0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXNpemVEZWJvdW5jZVJlYWR5ID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmNsZWFyV29ybGRTcHJpdGVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNldFNjcmVlbigndGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJXb3JsZFNwcml0ZXMoKTogdm9pZCB7XG4gICAgdGhpcy5wcm9wU3ByaXRlcy5mb3JFYWNoKChzKSA9PiBzLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5wcm9wU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMucHJvcExhYmVscy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5wcm9wTGFiZWxzLmNsZWFyKCk7XG4gICAgdGhpcy5wYW5lbFNwcml0ZXMuZm9yRWFjaCgocykgPT4gcy5kZXN0cm95KCkpO1xuICAgIHRoaXMucGFuZWxTcHJpdGVzLmNsZWFyKCk7XG4gICAgdGhpcy5tZXRlb3JTcHJpdGVzLmZvckVhY2goKHMpID0+IHMuZGVzdHJveSgpKTtcbiAgICB0aGlzLm1ldGVvclNwcml0ZXMuY2xlYXIoKTtcbiAgICB0aGlzLmNhbGxvdXRzLmZvckVhY2goKGMpID0+IGMudGV4dC5kZXN0cm95KCkpO1xuICAgIHRoaXMuY2FsbG91dHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIGlmICh0aGlzLmFzdHJvbmF1dFNwcml0ZSkge1xuICAgICAgdGhpcy5hc3Ryb25hdXRTcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5haXJsb2NrU3ByaXRlKSB7XG4gICAgICB0aGlzLmFpcmxvY2tTcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5haXJsb2NrTGFiZWwpIHtcbiAgICAgIHRoaXMuYWlybG9ja0xhYmVsLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLmJ1aWxkTGV2ZWxXb3JsZChjbGFtcGVkKTtcbiAgICB0aGlzLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHRoaXMubGF5b3V0Vmlld3BvcnQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNYXNzUGFjayhwYWNrOiBNYXNzUGFja0lkKTogdm9pZCB7XG4gICAgdGhpcy5tYXNzUGFjayA9IHBhY2s7XG4gICAgaWYgKHRoaXMud29ybGQpIHtcbiAgICAgIHRoaXMud29ybGQuc2V0TWFzc1BhY2socGFjayk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlTWFzc0J1dHRvbnNWaXN1YWwoKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5VWlDbGljayhwYWNrID09PSAnbGlnaHQnID8gNzYwIDogcGFjayA9PT0gJ3N0YW5kYXJkJyA/IDU4MCA6IDQyMCk7XG4gIH1cblxuICBwcml2YXRlIGFkZFdvcmxkT2JqZWN0PFQgZXh0ZW5kcyBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdD4ob2JqOiBUKTogVCB7XG4gICAgaWYgKHRoaXMudWlDYW0pIHtcbiAgICAgIHRoaXMudWlDYW0uaWdub3JlKG9iaik7XG4gICAgfVxuICAgIHJldHVybiBvYmo7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGV2ZWxXb3JsZChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhcldvcmxkU3ByaXRlcygpO1xuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW2luZGV4XTtcblxuICAgIHRoaXMud29ybGQgPSBuZXcgT3JiaXRhbFBoeXNpY3NXb3JsZChcbiAgICAgIGxldmVsLFxuICAgICAge1xuICAgICAgICBvblNvbGFyQm91bmNlOiAoeCwgeSwgX254LCBfbnksIHNwZWVkKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5U29sYXJCb3VuY2UoKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh4LCB5LCAxOCwgMHhmZmFhMzMsIDI0MCk7XG4gICAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCBNYXRoLm1pbigwLjAxMiwgc3BlZWQgLyAzMDAwMCkpO1xuICAgICAgICAgIHRoaXMuc3Bhd25DYWxsb3V0KHgsIHkgLSAyNCwgJ1JJQ09DSEVUIScsICcjZmZhYTMzJyk7XG4gICAgICAgICAgcHVsc2VIYXB0aWMoMjIpO1xuICAgICAgICB9LFxuICAgICAgICBvblByb3BDb2xsaXNpb246ICh4LCB5LCBpbnRlbnNpdHkpID0+IHtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh4LCB5LCBNYXRoLmNlaWwoNiArIGludGVuc2l0eSAqIDgpLCAweDhiZTlmZiwgMTQwKTtcbiAgICAgICAgfSxcbiAgICAgICAgb25EZWJyaXNXYXJuaW5nU3RhcnQ6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlEZWJyaXNXYXJuaW5nKCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uTWV0ZW9ySGl0Q292ZXI6ICh4LCB5KSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5TWV0ZW9ySGl0KGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh4LCB5LCAxNiwgMHhmZjc3NDQsIDIxMCk7XG4gICAgICAgICAgdGhpcy5zcGF3bkNhbGxvdXQoeCwgeSAtIDIwLCAnQ09WRVIgQkxPQ0tFRCEnLCAnIzM4ZThmZicpO1xuICAgICAgICB9LFxuICAgICAgICBvbk1ldGVvckhpdEFzdHJvbmF1dDogKHgsIHksIHJlbWFpbmluZ0xpdmVzKSA9PiB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5TWV0ZW9ySGl0KHRydWUpO1xuICAgICAgICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KHgsIHksIDI2LCAweGZmNDQ1NSwgMjkwKTtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDE0KTtcbiAgICAgICAgICB0aGlzLnNwYXduQ2FsbG91dCh4LCB5IC0gMjgsICdIVUxMIEhJVCEnLCAnI2ZmNTU2NicpO1xuICAgICAgICAgIHB1bHNlSGFwdGljKDQ1KTtcbiAgICAgICAgICBpZiAocmVtYWluaW5nTGl2ZXMgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5zZXRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICBvbkFpcmxvY2tSZWFjaGVkOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5iZWdpbkFpcmxvY2tEZXByZXNzdXJpemF0aW9uKCk7XG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgdGhpcy5tYXNzUGFja1xuICAgICk7XG5cbiAgICAvLyBDb25maWd1cmUgY2FtZXJhIHdvcmxkIGJvdW5kc1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJvdW5kcygwLCAwLCBsZXZlbC53b3JsZFdpZHRoLCBsZXZlbC53b3JsZEhlaWdodCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24obGV2ZWwuc3Bhd24ueCArIDE0MCwgbGV2ZWwuc3Bhd24ueSk7XG5cbiAgICAvLyBBaXJsb2NrIHNwcml0ZSAob3JpZ2luIFk9MC42OCBhbGlnbnMgY2lyY3VsYXIgZG9ja2luZyBoYXRjaCBmcm9tIDUxMng1MTIgYXNzZXQgbWV0YWRhdGEpXG4gICAgdGhpcy5haXJsb2NrU3ByaXRlID0gdGhpcy5hZGRXb3JsZE9iamVjdChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShsZXZlbC5haXJsb2NrLngsIGxldmVsLmFpcmxvY2sueSwgJ2FpcmxvY2snKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC42OClcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDIzMCwgMjMwKVxuICAgICAgICAuc2V0RGVwdGgoNilcbiAgICApO1xuXG4gICAgdGhpcy5haXJsb2NrTGFiZWwgPSB0aGlzLmFkZFdvcmxkT2JqZWN0KFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQobGV2ZWwuYWlybG9jay54LCBsZXZlbC5haXJsb2NrLnkgKyA4NCwgJ0FJUkxPQ0sgR09BTCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzVkZmZiMCcsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MTIxOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgICAuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJylcbiAgICApO1xuXG4gICAgLy8gQ3JlYXRlIHByb3Agc3ByaXRlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndvcmxkLnByb3BzKSB7XG4gICAgICB0aGlzLmNyZWF0ZVByb3BWaXN1YWwocCk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIHNvbGFyIHBhbmVsIHNwcml0ZXNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMud29ybGQuc29sYXJQYW5lbHMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkV29ybGRPYmplY3QoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLmltYWdlKHNwLngsIHNwLnksICdzb2xhcl9wYW5lbCcpXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0RGlzcGxheVNpemUoc3AuaGFsZlcgKiAyLjU1LCBzcC5oYWxmSCAqIDIuMylcbiAgICAgICAgICAuc2V0Um90YXRpb24oc3AuYW5nbGUpXG4gICAgICAgICAgLnNldERlcHRoKDExKVxuICAgICAgKTtcbiAgICAgIHRoaXMucGFuZWxTcHJpdGVzLnNldChzcC5pZCwgaW1nKTtcbiAgICB9XG5cbiAgICAvLyBBc3Ryb25hdXQgc3ByaXRlXG4gICAgdGhpcy5hc3Ryb25hdXRTcHJpdGUgPSB0aGlzLmFkZFdvcmxkT2JqZWN0KFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHRoaXMud29ybGQuYXN0cm9uYXV0LngsIHRoaXMud29ybGQuYXN0cm9uYXV0LnksICdhc3Ryb25hdXQnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGlzcGxheVNpemUoODAsIDgwKVxuICAgICAgICAuc2V0RGVwdGgoMTgpXG4gICAgKTtcblxuICAgIC8vIERlZmF1bHQgYWltIHRvd2FyZCB0aGUgbmVhcmVzdCBwcm9wIHNvIGtleWJvYXJkIFNwYWNlIHdvcmtzIGltbWVkaWF0ZWx5XG4gICAgY29uc3QgZmlyc3RQcm9wID0gdGhpcy53b3JsZC5wcm9wc1swXTtcbiAgICBpZiAoZmlyc3RQcm9wKSB7XG4gICAgICB0aGlzLmFpbVdvcmxkWCA9IGZpcnN0UHJvcC54O1xuICAgICAgdGhpcy5haW1Xb3JsZFkgPSBmaXJzdFByb3AueTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5haW1Xb3JsZFggPSBsZXZlbC5zcGF3bi54IC0gMTAwO1xuICAgICAgdGhpcy5haW1Xb3JsZFkgPSBsZXZlbC5zcGF3bi55O1xuICAgIH1cblxuICAgIHRoaXMuZGVwcmVzc3VyaXplVGltZXIgPSAwO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvcFZpc3VhbChwOiBQaHlzaWNzQm9keSk6IHZvaWQge1xuICAgIGNvbnN0IHRleEtleSA9IHAua2luZCA9PT0gJ2NyYXRlJyA/ICdjYXJnb19jcmF0ZScgOiBwLmtpbmQgPT09ICdzYXRlbGxpdGUnID8gJ3NhdGVsbGl0ZScgOiAnd3JlbmNoJztcbiAgICBjb25zdCBpbWcgPSB0aGlzLmFkZFdvcmxkT2JqZWN0KHRoaXMuYWRkLmltYWdlKHAueCwgcC55LCB0ZXhLZXkpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTApKTtcblxuICAgIGlmIChwLmtpbmQgPT09ICdzYXRlbGxpdGUnKSB7XG4gICAgICBpbWcuc2V0RGlzcGxheVNpemUoMjMwLCAxMTUpO1xuICAgIH0gZWxzZSBpZiAocC5raW5kID09PSAnY3JhdGUnKSB7XG4gICAgICBpbWcuc2V0RGlzcGxheVNpemUoODYsIDg2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgaW1nLnNldERpc3BsYXlTaXplKDY0LCAzMik7XG4gICAgfVxuICAgIHRoaXMucHJvcFNwcml0ZXMuc2V0KHAuaWQsIGltZyk7XG5cbiAgICBpZiAoIXAuaXNUb3NzZWRXcmVuY2gpIHtcbiAgICAgIGNvbnN0IG1hc3NUZXh0ID0gdGhpcy5hZGRXb3JsZE9iamVjdChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChwLngsIHAueSArIHAucmFkaXVzICsgMTQsIGAke3AubWFzc0tnfSBrZ2AsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6IHAua2luZCA9PT0gJ3NhdGVsbGl0ZScgPyAnI2ZmZDM2OScgOiBwLmtpbmQgPT09ICdjcmF0ZScgPyAnI2NjZWVmZicgOiAnI2ZmYWE2NicsXG4gICAgICAgICAgICBzdHJva2U6ICcjMDUwYjE2JyxcbiAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxMilcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJylcbiAgICAgICk7XG4gICAgICB0aGlzLnByb3BMYWJlbHMuc2V0KHAuaWQsIG1hc3NUZXh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJlZ2luQWlybG9ja0RlcHJlc3N1cml6YXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZGVwcmVzc3VyaXppbmcnO1xuICAgIHRoaXMuZGVwcmVzc3VyaXplVGltZXIgPSAwO1xuICAgIHRoaXMudmVudEVtaXRBY2N1bSA9IDA7XG4gICAgdGhpcy53b3JsZC5hc3Ryb25hdXQudnggPSAwO1xuICAgIHRoaXMud29ybGQuYXN0cm9uYXV0LnZ5ID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlBaXJsb2NrRGVwcmVzc3VyaXplKCk7XG4gICAgdGhpcy5zcGF3bkNhbGxvdXQodGhpcy53b3JsZC5sZXZlbC5haXJsb2NrLngsIHRoaXMud29ybGQubGV2ZWwuYWlybG9jay55IC0gNjgsICdERVBSRVNTVVJJWklORy4uLicsICcjNWRmZmIwJyk7XG4gICAgcHVsc2VIYXB0aWMoMzApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0U2Nyb2xsRmFjdG9yKDApLnNldERlcHRoKDcwKTtcblxuICAgIHRoaXMuaHVkQmdCYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmh1ZEJnQmFyKTtcblxuICAgIHRoaXMuaHVkTGV2ZWxUZXh0ID0gdGhpcy5hZGQudGV4dCgxOCwgMTIsICdMRVZFTCAxOiBGSVJTVCBQVVNIJywge1xuICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNlYWY3ZmYnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWRTdGF0c1RleHQgPSB0aGlzLmFkZC50ZXh0KDE4LCAzNCwgJ1NVSVQ6IFx1MjVDRlx1MjVDRlx1MjVDRiAgXHUyMDIyICBQVVNIRVM6IDAnLCB7XG4gICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyM4ZmQ4ZmYnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWREZWJyaXNCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjZBMCBERUJSSVMgU0hPV0VSIElOQ09NSU5HIFx1MjAxNCBUQUtFIENPVkVSIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZjZiNTcnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmEwOTBkJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5odWRIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZDhmMWZmJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTQyNmNjJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNyB9LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFt0aGlzLmh1ZExldmVsVGV4dCwgdGhpcy5odWRTdGF0c1RleHQsIHRoaXMuaHVkRGVicmlzQmFubmVyLCB0aGlzLmh1ZEhpbnRUZXh0XSk7XG5cbiAgICAvLyBNYXNzIHBhY2sgc2VsZWN0b3IgYnV0dG9ucyAoTElHSFQgLyBTVEQgLyBIRUFWWSlcbiAgICB0aGlzLm1hc3NCdXR0b25zID0gW107XG4gICAgZm9yIChjb25zdCBpZCBvZiBNQVNTX1BBQ0tfT1JERVIpIHtcbiAgICAgIGNvbnN0IGNmZyA9IE1BU1NfUEFDS1NbaWRdO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIDkwLCA0MiwgMHgwZDFmMzYsIDAuOTIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCBjZmcuY29sb3IsIDAuNTUpXG4gICAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7Y2ZnLmxhYmVsfVxcbiR7Y2ZnLnNob3J0TGFiZWx9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZGNlZWZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDEsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApO1xuXG4gICAgICBiZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICAgIHRoaXMuc2V0TWFzc1BhY2soaWQpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgICB0aGlzLm1hc3NCdXR0b25zLnB1c2goeyBpZCwgYmcsIGxhYmVsIH0pO1xuICAgIH1cblxuICAgIC8vIFJlc3RhcnQgYnV0dG9uXG4gICAgdGhpcy5yZXN0YXJ0QnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA3MiwgNDIsIDB4MTAyNDNkLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg0YmEzZDksIDAuNylcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5yZXN0YXJ0QnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRVRSWVxcbltSXScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNkOWYyZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApO1xuICAgIHRoaXMucmVzdGFydEJ0bkJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljayg1MjApO1xuICAgICAgdGhpcy5yZXN0YXJ0TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA2MiwgNDIsIDB4MTAyNDNkLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg0YmEzZDksIDAuNylcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlhcXG5PTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNkOWYyZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApO1xuICAgIHRoaXMubXV0ZUJ0bkJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbkxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW3RoaXMucmVzdGFydEJ0bkJnLCB0aGlzLnJlc3RhcnRCdG5UeHQsIHRoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UeHRdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVNYXNzQnV0dG9uc1Zpc3VhbCgpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbkxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFNjcm9sbEZhY3RvcigwKS5zZXREZXB0aCg4NSk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA2MjAsIDM5MCwgMHgwNjExMjQsIDAuNzgpLnNldFN0cm9rZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjY1KS5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTQ4LCBcIk5FV1RPTidTIFRISVJEIExBVyBcdTIwMjIgQUNUSU9OLVJFQUNUSU9OIFBIWVNJQ1NcIiwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThmZicsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEuNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtOTYsICdPUkJJVEFMIFJFQ09JTCBFU0NBUEUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzA4MjAzYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtMjQsXG4gICAgICAgICdZb3VyIGpldHBhY2sgaXMgZW1wdHkhIFB1c2ggb2ZmIGZsb2F0aW5nIHdyZW5jaGVzLCBjYXJnbyBjcmF0ZXMsXFxuYW5kIGhlYXZ5IHNhdGVsbGl0ZXMgdG8gcmVjb2lsIGJhY2sgdG8gdGhlIHN0YXRpb24gYWlybG9jay5cXG5FdmVyeSBwdXNoIGNyZWF0ZXMgYW4gZXF1YWwgYW5kIG9wcG9zaXRlIGZvcmNlIHBhaXIgKFx1MDM5NHYgPSBKIC8gbSkuJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjYzllOGZmJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDUsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBXG4gICAgY29uc3Qgc3RhcnRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDY4LCAyODAsIDU2LCAweGZmN2IyOSwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmZkN2E4LCAwLjk1KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBzdGFydFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA2OCwgJ0xBVU5DSCBTUEFDRVdBTEsnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMDgxMjFmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICBzdGFydEJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHN0YXJ0Qmcuc2V0RmlsbFN0eWxlKDB4ZmY5NDRkLCAxKSk7XG4gICAgc3RhcnRCZy5vbigncG9pbnRlcm91dCcsICgpID0+IHN0YXJ0Qmcuc2V0RmlsbFN0eWxlKDB4ZmY3YjI5LCAxKSk7XG4gICAgc3RhcnRCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soNzAwKTtcbiAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgIH0pO1xuXG4gICAgLy8gTGV2ZWwgc2VsZWN0b3Igcm93XG4gICAgY29uc3QgbHZsTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIyLCAnU0VMRUNUIFNFQ1RPUjonLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjOGVjYWU2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCk7XG5cbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLmFkZChbYmFja2Ryb3AsIGJhZGdlLCB0aXRsZSwgZGVzYywgc3RhcnRCZywgc3RhcnRUeHQsIGx2bExhYmVsXSk7XG5cbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gLTEzNSArIGlkeCAqIDkwO1xuICAgICAgY29uc3QgYnkgPSAxNTY7XG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShieCwgYnksIDc4LCAzNiwgMHgwZTI1NDIsIDAuOTUpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4MzhlOGZmLCAwLjY1KVxuICAgICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgYnksIGBMVkwgJHtsdmwuaWR9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZTZmNmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMCk7XG4gICAgICBwaWxsLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHBpbGwuc2V0RmlsbFN0eWxlKDB4MWIzZjZiLCAxKSk7XG4gICAgICBwaWxsLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gcGlsbC5zZXRGaWxsU3R5bGUoMHgwZTI1NDIsIDAuOTUpKTtcbiAgICAgIHBpbGwub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKDY0MCArIGlkeCAqIDUwKTtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKGlkeCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtwaWxsLCB0eHRdKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwoa2luZDogJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJyk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKDUwMCwgdyAtIDM2KTtcbiAgICBjb25zdCBwYW5lbEggPSBraW5kID09PSAndmljdG9yeScgPyAzMTAgOiAyNjA7XG5cbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgdyAqIDIsIGggKiAyLCAweDAzMDgxMiwgMC42Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgcGFuZWxXLCBwYW5lbEgsIDB4MDcxNTI5LCAwLjk0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwga2luZCA9PT0gJ3ZpY3RvcnknID8gMHg1ZGZmYjAgOiAweGZmNWE2NiwgMC45KTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtcGFuZWxIICogMC41ICsgNDIsIGtpbmQgPT09ICd2aWN0b3J5JyA/ICdBSVJMT0NLIFNFQUxFRCEnIDogJ1NVSVQgQlJFQUNIIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogRk9OVF9GQU1JTFksXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjoga2luZCA9PT0gJ3ZpY3RvcnknID8gJyM1ZGZmYjAnIDogJyNmZjZiNzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMubGV2ZWxJbmRleCA8IExFVkVMUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IHN0YXJzID0gdGhpcy53b3JsZC5wdXNoZXMgPD0gbGV2ZWwucGFyUHVzaGVzID8gJ1x1MjYwNVx1MjYwNVx1MjYwNScgOiB0aGlzLndvcmxkLnB1c2hlcyA8PSBsZXZlbC5wYXJQdXNoZXMgKyAzID8gJ1x1MjYwNVx1MjYwNVx1MjYwNicgOiAnXHUyNjA1XHUyNjA2XHUyNjA2JztcblxuICAgIGNvbnN0IGJvZHlUZXh0ID1cbiAgICAgIGtpbmQgPT09ICd2aWN0b3J5J1xuICAgICAgICA/IGAke2xldmVsLnRpdGxlfSBDb21wbGV0ZSFcXG5QdXNoZXMgVXNlZDogJHt0aGlzLndvcmxkLnB1c2hlc30gIChQYXI6ICR7bGV2ZWwucGFyUHVzaGVzfSkgICAke3N0YXJzfVxcblRpbWU6ICR7dGhpcy53b3JsZC5lbGFwc2VkU2VjLnRvRml4ZWQoMSl9c2BcbiAgICAgICAgOiBgU3RydWNrIGJ5IG9yYml0YWwgZGVicmlzIGluICR7bGV2ZWwudGl0bGV9LlxcblRha2UgY292ZXIgYmVoaW5kIGhlYXZ5IHNhdGVsbGl0ZXMgJiBjYXJnbyBjcmF0ZXNcXG53aGVuIHRoZSByZWQgYm9yZGVyIGFycm93cyBmbGFzaCFgO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCBib2R5VGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZDhmMWZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbZGltbWVyLCBjYXJkLCBoZWFkZXIsIHN0YXRzXSk7XG5cbiAgICBjb25zdCBidG5ZID0gcGFuZWxIICogMC41IC0gNTY7XG4gICAgaWYgKGtpbmQgPT09ICd2aWN0b3J5JyAmJiBoYXNOZXh0KSB7XG4gICAgICBjb25zdCBuZXh0QmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKC05MiwgYnRuWSwgMTc0LCA0OCwgMHgyY2Q0ODgsIDEpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGI4ZmZkZCwgMC45KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29uc3QgbmV4dFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC05MiwgYnRuWSwgJ05FWFQgTEVWRUwgXHUyMTkyJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMDYxOTEyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgbmV4dEJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlDbGljayg3MjApO1xuICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgICB9KTtcblxuICAgICAgY29uc3QgcmV0cnlCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoOTgsIGJ0blksIDE0OCwgNDgsIDB4MTAyNzQ0LCAxKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDM4ZThmZiwgMC43KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29uc3QgcmV0cnlUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCg5OCwgYnRuWSwgJ1JFUExBWScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Q4ZjFmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHJldHJ5Qmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKDU4MCk7XG4gICAgICAgIHRoaXMucmVzdGFydExldmVsKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW25leHRCZywgbmV4dFR4dCwgcmV0cnlCZywgcmV0cnlUeHRdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcHJpbWFyeUJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgtODIsIGJ0blksIDE3MCwgNDgsIGtpbmQgPT09ICd2aWN0b3J5JyA/IDB4MmNkNDg4IDogMHhmZjdiMjksIDEpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGZmZmZmZiwgMC44NSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHByaW1hcnlUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtODIsIGJ0blksIGtpbmQgPT09ICd2aWN0b3J5JyA/ICdQTEFZIEFHQUlOJyA6ICdSRVRSWSBMRVZFTCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzA4MTIxZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHByaW1hcnlCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soNjYwKTtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKGtpbmQgPT09ICd2aWN0b3J5JyA/IDAgOiB0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IG1lbnVCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoOTYsIGJ0blksIDEzOCwgNDgsIDB4MTAyNzQ0LCAxKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDM4ZThmZiwgMC43KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29uc3QgbWVudVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDk2LCBidG5ZLCAnU0VDVE9SUycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiBGT05UX0ZBTUlMWSxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Q4ZjFmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIG1lbnVCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soNTIwKTtcbiAgICAgICAgdGhpcy5zZXRTY3JlZW4oJ3RpdGxlJyk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW3ByaW1hcnlCZywgcHJpbWFyeVR4dCwgbWVudUJnLCBtZW51VHh0XSk7XG4gICAgfVxuXG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKHRoaXMubW9kYWxDb250YWluZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTY3JlZW4obmV4dDogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFZpc2libGUobmV4dCA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZShuZXh0ID09PSAncGxheWluZycgfHwgbmV4dCA9PT0gJ2RlcHJlc3N1cml6aW5nJyk7XG4gICAgY29uc3Qgc2hvd1dvcmxkTGFiZWxzID0gbmV4dCAhPT0gJ3RpdGxlJztcbiAgICB0aGlzLnByb3BMYWJlbHMuZm9yRWFjaCgobGJsKSA9PiBsYmwuc2V0VmlzaWJsZShzaG93V29ybGRMYWJlbHMpKTtcbiAgICBpZiAodGhpcy5haXJsb2NrTGFiZWwpIHRoaXMuYWlybG9ja0xhYmVsLnNldFZpc2libGUoc2hvd1dvcmxkTGFiZWxzKTtcbiAgICBpZiAobmV4dCA9PT0gJ3ZpY3RvcnknIHx8IG5leHQgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChuZXh0ID09PSAndmljdG9yeScpIHtcbiAgICAgICAgY29uc3QgbGV2ZWwgPSBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgICAgY29uc3QgbGV2ZWxTY29yZSA9IE1hdGgubWF4KDEwMCwgNTAwIC0gTWF0aC5tYXgoMCwgdGhpcy53b3JsZC5wdXNoZXMgLSBsZXZlbC5wYXJQdXNoZXMpICogNDApO1xuICAgICAgICB0aGlzLnNjb3JlICs9IGxldmVsU2NvcmU7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCwgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMubGV2ZWxJbmRleCArIDEpKTtcbiAgICAgICAgY29uc3QgcHJldkJlc3QgPSB0aGlzLnNhdmVEYXRhLmJlc3RQdXNoZXNbdGhpcy5sZXZlbEluZGV4XTtcbiAgICAgICAgaWYgKHByZXZCZXN0ID09PSB1bmRlZmluZWQgfHwgdGhpcy53b3JsZC5wdXNoZXMgPCBwcmV2QmVzdCkge1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFB1c2hlc1t0aGlzLmxldmVsSW5kZXhdID0gdGhpcy53b3JsZC5wdXNoZXM7XG4gICAgICAgIH1cbiAgICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlWaWN0b3J5Q2hpbWUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2hvd0VuZE1vZGFsKG5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5haW1Xb3JsZFggPSB3cC54O1xuICAgICAgdGhpcy5haW1Xb3JsZFkgPSB3cC55O1xuICAgICAgaWYgKHRoaXMucG9pbnRlckRvd24gJiYgaXNDb2Fyc2VQb2ludGVyKCkpIHtcbiAgICAgICAgY29uc3QgbW92ZWQgPSBNYXRoLmh5cG90KHBvaW50ZXIueCAtIHRoaXMucG9pbnRlckRvd25TY3JlZW5YLCBwb2ludGVyLnkgLSB0aGlzLnBvaW50ZXJEb3duU2NyZWVuWSk7XG4gICAgICAgIGlmIChtb3ZlZCA+IDEwKSB0aGlzLmlzVG91Y2hEcmFnZ2luZyA9IHRydWU7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgY3VycmVudGx5T3ZlcjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmIChjdXJyZW50bHlPdmVyLmxlbmd0aCA+IDApIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKDcwMCk7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgLy8gSWdub3JlIGNsaWNrcyBvbiB0b3AgSFVEIHN0cmlwXG4gICAgICBpZiAocG9pbnRlci55IDwgNjgpIHJldHVybjtcblxuICAgICAgY29uc3Qgd3AgPSB0aGlzLmNhbWVyYXMubWFpbi5nZXRXb3JsZFBvaW50KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuYWltV29ybGRYID0gd3AueDtcbiAgICAgIHRoaXMuYWltV29ybGRZID0gd3AueTtcbiAgICAgIHRoaXMucG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgdGhpcy5pc1RvdWNoRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMucG9pbnRlckRvd25TY3JlZW5YID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5wb2ludGVyRG93blNjcmVlblkgPSBwb2ludGVyLnk7XG5cbiAgICAgIC8vIERlc2t0b3AgbW91c2U6IGltbWVkaWF0ZSBwdXNoIG9uIGNsaWNrIGZvciBzbmFwcHkgZmVlbFxuICAgICAgaWYgKCFpc0NvYXJzZVBvaW50ZXIoKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJQdXNoKHRoaXMuYWltV29ybGRYLCB0aGlzLmFpbVdvcmxkWSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5wb2ludGVyRG93bikgcmV0dXJuO1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIC8vIFRvdWNoIGRldmljZXM6IGFpbSB3aGlsZSBkcmFnZ2luZywgcHVzaCBvbiByZWxlYXNlIChvciB0YXAgZGlyZWN0bHkgb24gb2JqZWN0ISlcbiAgICAgIGlmIChpc0NvYXJzZVBvaW50ZXIoKSkge1xuICAgICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLmFpbVdvcmxkWCA9IHdwLng7XG4gICAgICAgIHRoaXMuYWltV29ybGRZID0gd3AueTtcbiAgICAgICAgdGhpcy50cmlnZ2VyUHVzaCh0aGlzLmFpbVdvcmxkWCwgdGhpcy5haW1Xb3JsZFkpO1xuICAgICAgfVxuICAgICAgdGhpcy5pc1RvdWNoRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpQ2xpY2soNzAwKTtcbiAgICAgICAgdGhpcy5zdGFydExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICgodGhpcy5zY3JlZW4gPT09ICd2aWN0b3J5JyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgJiYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndmljdG9yeScgJiYgdGhpcy5sZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZXN0YXJ0TGV2ZWwoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnRyaWdnZXJQdXNoKHRoaXMuYWltV29ybGRYLCB0aGlzLmFpbVdvcmxkWSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDEnKSB7XG4gICAgICAgIHRoaXMuc2V0TWFzc1BhY2soJ2xpZ2h0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDInKSB7XG4gICAgICAgIHRoaXMuc2V0TWFzc1BhY2soJ3N0YW5kYXJkJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDMnKSB7XG4gICAgICAgIHRoaXMuc2V0TWFzc1BhY2soJ2hlYXZ5Jyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKDUyMCk7XG4gICAgICAgIHRoaXMucmVzdGFydExldmVsKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uTGFiZWwoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyUHVzaChhaW1YOiBudW1iZXIsIGFpbVk6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLndvcmxkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgcmVzID0gdGhpcy53b3JsZC5wZXJmb3JtUHVzaChhaW1YLCBhaW1ZKTtcbiAgICBpZiAoIXJlcy5zdWNjZXNzKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAocmVzLnNwYXduZWRXcmVuY2gpIHtcbiAgICAgIHRoaXMuY3JlYXRlUHJvcFZpc3VhbChyZXMuc3Bhd25lZFdyZW5jaCk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5UHVzaChyZXMudGFyZ2V0S2luZCk7XG5cbiAgICAvLyBTcGFya2xpbmcgaW1wYWN0IHBhcnRpY2xlcyBhdCBjb250YWN0IHBvaW50XG4gICAgY29uc3Qgc3BhcmtDb3VudCA9IHJlcy50YXJnZXRLaW5kID09PSAnc2F0ZWxsaXRlJyA/IDI0IDogcmVzLnRhcmdldEtpbmQgPT09ICdjcmF0ZScgPyAxNiA6IDEwO1xuICAgIHRoaXMuc3Bhd25TcGFya0J1cnN0KHJlcy5jb250YWN0WCwgcmVzLmNvbnRhY3RZLCBzcGFya0NvdW50LCAweDM4ZThmZiwgMjIwKTtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChyZXMuY29udGFjdFgsIHJlcy5jb250YWN0WSwgTWF0aC5jZWlsKHNwYXJrQ291bnQgKiAwLjYpLCAweGZmYjM0NywgMTkwKTtcblxuICAgIC8vIENhbWVyYSBtaWNyby1zaGFrZSBwcm9wb3J0aW9uYWwgdG8gYXN0cm9uYXV0IHJlY29pbFxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDExMCwgTWF0aC5taW4oMC4wMDg1LCByZXMuYXN0cm9EdiAvIDQ1MDAwKSk7XG4gICAgcHVsc2VIYXB0aWMocmVzLnRhcmdldEtpbmQgPT09ICdzYXRlbGxpdGUnID8gMjQgOiAxMik7XG5cbiAgICAvLyBFZHVjYXRpb25hbCB0ZWxlbWV0cnkgcG9wdXAgc2hvd2luZyBlcXVhbCBmb3JjZSwgdW5lcXVhbCBcdTAzOTR2XG4gICAgY29uc3QgYUR2ID0gTWF0aC5yb3VuZChyZXMuYXN0cm9Edik7XG4gICAgY29uc3Qgb0R2ID0gTWF0aC5yb3VuZChyZXMub2JqRHYpO1xuICAgIHRoaXMuc3Bhd25DYWxsb3V0KFxuICAgICAgcmVzLmNvbnRhY3RYLFxuICAgICAgcmVzLmNvbnRhY3RZIC0gMzQsXG4gICAgICBgRiA9IC1GICAgfCAgIFlPVSBcdTAzOTR2ICR7YUR2fSAgXHUyMDIyICBPQkogXHUwMzk0diAke29Edn1gLFxuICAgICAgJyNlYWY5ZmYnXG4gICAgKTtcblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dHMoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya0J1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBtYXhTcGVlZDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0MCArIE1hdGgucmFuZG9tKCkgKiBtYXhTcGVlZDtcbiAgICAgIGNvbnN0IGxpZmUgPSAwLjI4ICsgTWF0aC5yYW5kb20oKSAqIDAuNDI7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlLFxuICAgICAgICBtYXhMaWZlOiBsaWZlLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuMixcbiAgICAgICAgY29sb3IsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduVmVudFBsdW1lKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gNCBwcmVzc3VyaXplZCB2ZW50cyBzcHJheWluZyB3aGl0ZS1jeWFuIG1pc3QgcmFkaWFsbHkgZnJvbSB0aGUgYWlybG9ja1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICBjb25zdCBiYXNlQW5nbGUgPSBrICogKE1hdGguUEkgKiAwLjUpICsgTWF0aC5QSSAqIDAuMjU7XG4gICAgICBjb25zdCBzcHJlYWQgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1O1xuICAgICAgY29uc3QgYW5nID0gYmFzZUFuZ2xlICsgc3ByZWFkO1xuICAgICAgY29uc3Qgc3BkID0gMTEwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IGxpZmUgPSAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYmFzZUFuZ2xlKSAqIDQ0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYmFzZUFuZ2xlKSAqIDQ0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmUsXG4gICAgICAgIG1heExpZmU6IGxpZmUsXG4gICAgICAgIHNpemU6IDYgKyBNYXRoLnJhbmRvbSgpICogOSxcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjM1ID8gMHhkOWY5ZmYgOiAweDZiZmZkMixcbiAgICAgICAgaXNWZW50OiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNhbGxvdXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1lc3NhZ2U6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFdvcmxkT2JqZWN0KFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQoeCwgeSwgbWVzc2FnZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6IEZPTlRfRkFNSUxZLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3IsXG4gICAgICAgICAgc3Ryb2tlOiAnIzA0MTAxZicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICApO1xuICAgIHRoaXMuY2FsbG91dHMucHVzaCh7IHRleHQsIHZ5OiAtMzQsIGFnZTogMCwgZHVyYXRpb246IDEuMjUgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU1hc3NCdXR0b25zVmlzdWFsKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMubWFzc0J1dHRvbnMpIHtcbiAgICAgIGNvbnN0IGNmZyA9IE1BU1NfUEFDS1NbYnRuLmlkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGJ0bi5pZCA9PT0gdGhpcy5tYXNzUGFjaztcbiAgICAgIGJ0bi5iZy5zZXRGaWxsU3R5bGUoYWN0aXZlID8gY2ZnLmNvbG9yIDogMHgwZDFmMzYsIGFjdGl2ZSA/IDAuOTYgOiAwLjg4KTtcbiAgICAgIGJ0bi5iZy5zZXRTdHJva2VTdHlsZShhY3RpdmUgPyAyLjUgOiAxLjUsIGNmZy5jb2xvciwgYWN0aXZlID8gMSA6IDAuNTUpO1xuICAgICAgYnRuLmxhYmVsLnNldENvbG9yKGFjdGl2ZSA/ICcjMDYxMjFmJyA6ICcjZDJlYmZmJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLm11dGVCdG5UeHQpIHJldHVybjtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8/LmlzTXV0ZWQoKSA/PyBmYWxzZTtcbiAgICB0aGlzLm11dGVCdG5UeHQuc2V0VGV4dChtdXRlZCA/ICdTRlhcXG5PRkYnIDogJ1NGWFxcbk9OJyk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc2V0U3Ryb2tlU3R5bGUoMS41LCBtdXRlZCA/IDB4ZmY2Yjc4IDogMHg0YmEzZDksIDAuOCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHRzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5odWRMZXZlbFRleHQgfHwgIXRoaXMud29ybGQpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLndvcmxkLmxldmVsO1xuICAgIHRoaXMuaHVkTGV2ZWxUZXh0LnNldFRleHQobHZsLnRpdGxlKTtcbiAgICBjb25zdCBwaXBzID0gJ1x1MjVDRicucmVwZWF0KHRoaXMud29ybGQubGl2ZXMpICsgJ1x1MjVDQicucmVwZWF0KE1hdGgubWF4KDAsIHRoaXMud29ybGQubWF4TGl2ZXMgLSB0aGlzLndvcmxkLmxpdmVzKSk7XG4gICAgdGhpcy5odWRTdGF0c1RleHQuc2V0VGV4dChgU1VJVCAke3BpcHN9ICBcdTIwMjIgIFBVU0hFUzogJHt0aGlzLndvcmxkLnB1c2hlc30gIFx1MjAyMiAgTUFTUzogJHt0aGlzLndvcmxkLmFzdHJvbmF1dC5tYXNzS2d9a2dgKTtcbiAgICBjb25zdCBoaW50ID0gaXNDb2Fyc2VQb2ludGVyKCkgPyBsdmwuaGludFRvdWNoIDogbHZsLmhpbnREZXNrdG9wO1xuICAgIHRoaXMuaHVkSGludFRleHQuc2V0VGV4dChoaW50KTtcbiAgICB0aGlzLmh1ZEhpbnRUZXh0LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLndvcmxkLnB1c2hlcyA8IDMpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8ICF0aGlzLmh1ZENvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMudWlDYW0pIHtcbiAgICAgIHRoaXMudWlDYW0uc2V0Vmlld3BvcnQoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG4gICAgICB0aGlzLnVpQ2FtLnNldFNjcm9sbCgwLCAwKTtcbiAgICAgIHRoaXMudWlDYW0uc2V0Wm9vbSgxKTtcbiAgICB9XG5cbiAgICAvLyBDYW1lcmEgem9vbSBzbyBzbWFsbGVyIHNjcmVlbnMgc3RpbGwgc2VlIGdlbmVyb3VzIHNwYWNld2FsayBjb250ZXh0XG4gICAgY29uc3QgYmFzZVpvb20gPSBNYXRoLm1pbigxLCBNYXRoLm1heCgwLjYyLCBNYXRoLm1pbih3aWR0aCAvIDExODAsIGhlaWdodCAvIDY4MCkpKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKGJhc2Vab29tKTtcblxuICAgIC8vIENvdmVyLXNjYWxlIEVhcnRoIGhvcml6b24gYmFja2dyb3VuZCAodXNpbmcgYWN0dWFsIHRleHR1cmUgZGltZW5zaW9ucyAmIGNvbXBlbnNhdGluZyBmb3IgbWFpbiBjYW1lcmEgem9vbSlcbiAgICBjb25zdCB0ZXhXID0gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLndpZHRoKTtcbiAgICBjb25zdCB0ZXhIID0gTWF0aC5tYXgoMSwgdGhpcy5iZ0ltYWdlLmhlaWdodCk7XG4gICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0ZXhXO1xuICAgIGNvbnN0IHNjYWxlWSA9IGhlaWdodCAvIHRleEg7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IChNYXRoLm1heChzY2FsZVgsIHNjYWxlWSkgLyBiYXNlWm9vbSkgKiAxLjA1O1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIC8vIEhVRCB0b3AgYmFyIGxheW91dFxuICAgIGNvbnN0IGlzTmFycm93ID0gd2lkdGggPCA4NjA7XG4gICAgY29uc3Qgc2FmZUxlZnQgPSBpc05hcnJvdyA/IDE2IDogMTg7XG4gICAgY29uc3Qgc2FmZVJpZ2h0ID0gd2lkdGggLSAxNDtcblxuICAgIHRoaXMuaHVkQmdCYXIuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJnQmFyLmZpbGxTdHlsZSgweDA1MTAyMiwgMC44Mik7XG4gICAgdGhpcy5odWRCZ0Jhci5maWxsUmVjdCgwLCAwLCB3aWR0aCwgNjIpO1xuICAgIHRoaXMuaHVkQmdCYXIubGluZVN0eWxlKDEsIDB4MzhlOGZmLCAwLjI4KTtcbiAgICB0aGlzLmh1ZEJnQmFyLmxpbmVCZXR3ZWVuKDAsIDYyLCB3aWR0aCwgNjIpO1xuXG4gICAgdGhpcy5odWRMZXZlbFRleHQuc2V0UG9zaXRpb24oc2FmZUxlZnQsIDEwKS5zZXRGb250U2l6ZShpc05hcnJvdyA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy5odWRTdGF0c1RleHQuc2V0UG9zaXRpb24oc2FmZUxlZnQsIDMzKS5zZXRGb250U2l6ZShpc05hcnJvdyA/ICcxMnB4JyA6ICcxM3B4Jyk7XG5cbiAgICAvLyBSaWdodC1hbGlnbmVkIHV0aWxpdHkgYnV0dG9uc1xuICAgIGNvbnN0IG11dGVXID0gaXNOYXJyb3cgPyA1MCA6IDYwO1xuICAgIGNvbnN0IHJlc3RhcnRXID0gaXNOYXJyb3cgPyA1OCA6IDcwO1xuICAgIGNvbnN0IHBhY2tXID0gaXNOYXJyb3cgPyA2NCA6IDg0O1xuICAgIGNvbnN0IGdhcCA9IGlzTmFycm93ID8gNSA6IDg7XG5cbiAgICBsZXQgY3Vyc29yWCA9IHNhZmVSaWdodCAtIG11dGVXICogMC41O1xuICAgIHRoaXMubXV0ZUJ0bkJnLnNldFBvc2l0aW9uKGN1cnNvclgsIDMxKS5zZXRTaXplKG11dGVXLCA0Mik7XG4gICAgdGhpcy5tdXRlQnRuVHh0LnNldFBvc2l0aW9uKGN1cnNvclgsIDMxKTtcblxuICAgIGN1cnNvclggLT0gbXV0ZVcgKiAwLjUgKyBnYXAgKyByZXN0YXJ0VyAqIDAuNTtcbiAgICB0aGlzLnJlc3RhcnRCdG5CZy5zZXRQb3NpdGlvbihjdXJzb3JYLCAzMSkuc2V0U2l6ZShyZXN0YXJ0VywgNDIpO1xuICAgIHRoaXMucmVzdGFydEJ0blR4dC5zZXRQb3NpdGlvbihjdXJzb3JYLCAzMSk7XG5cbiAgICAvLyBNYXNzIHBhY2sgYnV0dG9ucyBmcm9tIHJpZ2h0IHRvIGxlZnQgKEhFQVZZLCBTVEQsIExJR0hUKVxuICAgIGN1cnNvclggLT0gcmVzdGFydFcgKiAwLjUgKyAoaXNOYXJyb3cgPyA4IDogMTQpICsgcGFja1cgKiAwLjU7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWFzc0J1dHRvbnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMubWFzc0J1dHRvbnNbaV07XG4gICAgICBidG4uYmcuc2V0UG9zaXRpb24oY3Vyc29yWCwgMzEpLnNldFNpemUocGFja1csIDQyKTtcbiAgICAgIGJ0bi5sYWJlbC5zZXRQb3NpdGlvbihjdXJzb3JYLCAzMSkuc2V0Rm9udFNpemUoaXNOYXJyb3cgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgICAgY3Vyc29yWCAtPSBwYWNrVyArIGdhcDtcbiAgICB9XG5cbiAgICAvLyBEZWJyaXMgd2FybmluZyBiYW5uZXIgYmVsb3cgdG9wIEhVRCBiYXJcbiAgICB0aGlzLmh1ZERlYnJpc0Jhbm5lci5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgODYpO1xuXG4gICAgLy8gQm90dG9tIGhpbnQgYmFubmVyXG4gICAgdGhpcy5odWRIaW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgLSAyOClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKE1hdGgubWF4KDI4MCwgd2lkdGggLSA0OCkpXG4gICAgICAuc2V0Rm9udFNpemUoaXNOYXJyb3cgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgLy8gQ2VudGVyIHRpdGxlIG92ZXJsYXkgYW5kIHNjYWxlIGRvd24gZ3JhY2VmdWxseSBvbiBzbWFsbCBwaG9uZSB2aWV3cG9ydHNcbiAgICBjb25zdCB0aXRsZVNjYWxlID0gTWF0aC5taW4oMSwgKHdpZHRoIC0gMjgpIC8gNjQwLCAoaGVpZ2h0IC0gMjgpIC8gNDIwKTtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpLnNldFNjYWxlKHRpdGxlU2NhbGUpO1xuXG4gICAgaWYgKHRoaXMubW9kYWxDb250YWluZXIudmlzaWJsZSkge1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KTtcbiAgICB9XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBzdGVwIGNhbGxlZCBib3RoIGJ5IFBoYXNlciB1cGRhdGUoKSBhbmQgd2luZG93LmdhbWUuc2ltKHNlY29uZHMpICovXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8ICF0aGlzLndvcmxkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBhbWJpZW50IG9yYml0YWwgZHJpZnQgb24gdGhlIGxpdmUgdGl0bGUgYmFja2Ryb3BcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLndvcmxkLnByb3BzKSB7XG4gICAgICAgIHAuYW5nbGUgKz0gcC5hbmd1bGFyVmVsb2NpdHkgKiBkdDtcbiAgICAgIH1cbiAgICAgIHRoaXMud29ybGQuYXN0cm9uYXV0LnkgPSB0aGlzLndvcmxkLmxldmVsLnNwYXduLnkgKyBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDE4KSAqIDEwO1xuICAgICAgdGhpcy53b3JsZC5hc3Ryb25hdXQuYW5nbGUgPSBNYXRoLnNpbih0aGlzLnRpbWUubm93ICogMC4wMDEyKSAqIDAuMDY7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLndvcmxkLnN0ZXAoZHQpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdkZXByZXNzdXJpemluZycpIHtcbiAgICAgIHRoaXMuZGVwcmVzc3VyaXplVGltZXIgKz0gZHQ7XG4gICAgICB0aGlzLnZlbnRFbWl0QWNjdW0gKz0gZHQ7XG4gICAgICAvLyBQdWxsIGFzdHJvbmF1dCBzbW9vdGhseSBpbnRvIGFpcmxvY2sgaGF0Y2ggY2VudGVyXG4gICAgICBjb25zdCBheCA9IHRoaXMud29ybGQubGV2ZWwuYWlybG9jay54O1xuICAgICAgY29uc3QgYXkgPSB0aGlzLndvcmxkLmxldmVsLmFpcmxvY2sueTtcbiAgICAgIHRoaXMud29ybGQuYXN0cm9uYXV0LnggKz0gKGF4IC0gdGhpcy53b3JsZC5hc3Ryb25hdXQueCkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuICAgICAgdGhpcy53b3JsZC5hc3Ryb25hdXQueSArPSAoYXkgLSB0aGlzLndvcmxkLmFzdHJvbmF1dC55KSAqIE1hdGgubWluKDEsIGR0ICogNik7XG5cbiAgICAgIHdoaWxlICh0aGlzLnZlbnRFbWl0QWNjdW0gPj0gMC4wNTUpIHtcbiAgICAgICAgdGhpcy52ZW50RW1pdEFjY3VtIC09IDAuMDU1O1xuICAgICAgICB0aGlzLnNwYXduVmVudFBsdW1lKGF4LCBheSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmRlcHJlc3N1cml6ZVRpbWVyID49IHRoaXMuZGVwcmVzc3VyaXplRHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5zZXRTY3JlZW4oJ3ZpY3RvcnknKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIGlmIChzLmlzVmVudCkge1xuICAgICAgICBzLnZ4ICo9IDAuOTY7XG4gICAgICAgIHMudnkgKj0gMC45NjtcbiAgICAgICAgcy5zaXplICs9IGR0ICogMTQ7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLnZ4ICo9IDAuOTc7XG4gICAgICAgIHMudnkgKj0gMC45NztcbiAgICAgIH1cbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBjYWxsb3V0c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhbGxvdXRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jYWxsb3V0c1tpXTtcbiAgICAgIGMuYWdlICs9IGR0O1xuICAgICAgYy50ZXh0LnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy50ZXh0LnNldEFscGhhKE1hdGgubWF4KDAsIDEgLSBjLmFnZSAvIGMuZHVyYXRpb24pKTtcbiAgICAgIGlmIChjLmFnZSA+PSBjLmR1cmF0aW9uKSB7XG4gICAgICAgIGMudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2FsbG91dHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtb290aCBjYW1lcmEgZm9sbG93XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zY3JlZW4gPT09ICdkZXByZXNzdXJpemluZycpIHtcbiAgICAgIGNvbnN0IGNhbSA9IHRoaXMuY2FtZXJhcy5tYWluO1xuICAgICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMud29ybGQuYXN0cm9uYXV0LnggKyB0aGlzLndvcmxkLmFzdHJvbmF1dC52eCAqIDAuMjU7XG4gICAgICBjb25zdCB0YXJnZXRZID0gdGhpcy53b3JsZC5hc3Ryb25hdXQueSArIHRoaXMud29ybGQuYXN0cm9uYXV0LnZ5ICogMC4xNTtcbiAgICAgIGNvbnN0IGxlcnAgPSBNYXRoLm1pbigxLCBkdCAqIDQuNSk7XG4gICAgICBjb25zdCBjeCA9IGNhbS5zY3JvbGxYICsgY2FtLndpZHRoICogMC41O1xuICAgICAgY29uc3QgY3kgPSBjYW0uc2Nyb2xsWSArIGNhbS5oZWlnaHQgKiAwLjU7XG4gICAgICBjYW0uY2VudGVyT24oY3ggKyAodGFyZ2V0WCAtIGN4KSAqIGxlcnAsIGN5ICsgKHRhcmdldFkgLSBjeSkgKiBsZXJwKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRGVsdGEgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc2ltQWNjdW0gKz0gY2xhbXBlZERlbHRhO1xuICAgIGNvbnN0IGZpeGVkRHQgPSAxIC8gNjA7XG4gICAgd2hpbGUgKHRoaXMuc2ltQWNjdW0gPj0gZml4ZWREdCkge1xuICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihmaXhlZER0KTtcbiAgICAgIHRoaXMuc2ltQWNjdW0gLT0gZml4ZWREdDtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJPdmVybGF5R3JhcGhpY3MoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgYXN0cm8gPSB0aGlzLndvcmxkLmFzdHJvbmF1dDtcblxuICAgIC8vIEFzdHJvbmF1dCBzcHJpdGVcbiAgICB0aGlzLmFzdHJvbmF1dFNwcml0ZS5zZXRQb3NpdGlvbihhc3Ryby54LCBhc3Ryby55KTtcbiAgICBjb25zdCBsb29rRHggPSB0aGlzLmFpbVdvcmxkWCAtIGFzdHJvLng7XG4gICAgaWYgKE1hdGguYWJzKGxvb2tEeCkgPiA4ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuYXN0cm9uYXV0U3ByaXRlLnNldEZsaXBYKGxvb2tEeCA8IDApO1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRSb3QgPSBQaGFzZXIuTWF0aC5DbGFtcChhc3Ryby52eCAqIDAuMDAwNywgLTAuMzUsIDAuMzUpO1xuICAgIHRoaXMuYXN0cm9uYXV0U3ByaXRlLnNldFJvdGF0aW9uKHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gYXN0cm8uYW5nbGUgOiB0YXJnZXRSb3QpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZGVwcmVzc3VyaXppbmcnKSB7XG4gICAgICBjb25zdCBzaHJpbmsgPSBNYXRoLm1heCgwLjI1LCAxIC0gKHRoaXMuZGVwcmVzc3VyaXplVGltZXIgLyB0aGlzLmRlcHJlc3N1cml6ZUR1cmF0aW9uKSAqIDAuNzIpO1xuICAgICAgdGhpcy5hc3Ryb25hdXRTcHJpdGUuc2V0U2NhbGUoKDgwIC8gMjU2KSAqIHNocmluayk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXN0cm9uYXV0U3ByaXRlLnNldERpc3BsYXlTaXplKDgwLCA4MCk7XG4gICAgfVxuXG4gICAgLy8gSW52dWxuZXJhYmlsaXR5IGJsaW5rIGFmdGVyIG1ldGVvcm9pZCBoaXRcbiAgICBpZiAodGhpcy53b3JsZC5pbnZ1bG5lcmFibGVTZWMgPiAwKSB7XG4gICAgICBjb25zdCBmbGFzaCA9IE1hdGguZmxvb3IodGhpcy53b3JsZC5pbnZ1bG5lcmFibGVTZWMgKiAxNCkgJSAyID09PSAwO1xuICAgICAgdGhpcy5hc3Ryb25hdXRTcHJpdGUuc2V0QWxwaGEoZmxhc2ggPyAwLjQ1IDogMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXN0cm9uYXV0U3ByaXRlLnNldEFscGhhKDEpO1xuICAgIH1cblxuICAgIC8vIFN5bmMgcHJvcHNcbiAgICBjb25zdCBhY3RpdmVQcm9wSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMud29ybGQucHJvcHMpIHtcbiAgICAgIGFjdGl2ZVByb3BJZHMuYWRkKHAuaWQpO1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5wcm9wU3ByaXRlcy5nZXQocC5pZCk7XG4gICAgICBpZiAoaW1nKSB7XG4gICAgICAgIGltZy5zZXRQb3NpdGlvbihwLngsIHAueSkuc2V0Um90YXRpb24ocC5hbmdsZSk7XG4gICAgICB9XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLnByb3BMYWJlbHMuZ2V0KHAuaWQpO1xuICAgICAgaWYgKGxibCkge1xuICAgICAgICBsYmwuc2V0UG9zaXRpb24ocC54LCBwLnkgKyBwLnJhZGl1cyArIDE0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBbaWQsIGltZ10gb2YgdGhpcy5wcm9wU3ByaXRlcy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlUHJvcElkcy5oYXMoaWQpKSB7XG4gICAgICAgIGltZy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMucHJvcFNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgICAgdGhpcy5wcm9wTGFiZWxzLmdldChpZCk/LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5wcm9wTGFiZWxzLmRlbGV0ZShpZCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBzb2xhciBwYW5lbHNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMud29ybGQuc29sYXJQYW5lbHMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMucGFuZWxTcHJpdGVzLmdldChzcC5pZCk7XG4gICAgICBpZiAoaW1nKSB7XG4gICAgICAgIGltZy5zZXRQb3NpdGlvbihzcC54LCBzcC55KS5zZXRSb3RhdGlvbihzcC5hbmdsZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3luYyBtZXRlb3JvaWRzXG4gICAgY29uc3QgYWN0aXZlTWV0ZW9ySWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMud29ybGQubWV0ZW9yb2lkcykge1xuICAgICAgYWN0aXZlTWV0ZW9ySWRzLmFkZChtLmlkKTtcbiAgICAgIGxldCBpbWcgPSB0aGlzLm1ldGVvclNwcml0ZXMuZ2V0KG0uaWQpO1xuICAgICAgaWYgKCFpbWcpIHtcbiAgICAgICAgaW1nID0gdGhpcy5hZGRXb3JsZE9iamVjdChcbiAgICAgICAgICB0aGlzLmFkZC5pbWFnZShtLngsIG0ueSwgJ21ldGVvcm9pZCcpLnNldE9yaWdpbigwLjUsIDAuNjIpLnNldERpc3BsYXlTaXplKDQ0LCA0NClcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5tZXRlb3JTcHJpdGVzLnNldChtLmlkLCBpbWcpO1xuICAgICAgfVxuICAgICAgaW1nLnNldFBvc2l0aW9uKG0ueCwgbS55KS5zZXRSb3RhdGlvbihtLmFuZ2xlKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBbaWQsIGltZ10gb2YgdGhpcy5tZXRlb3JTcHJpdGVzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKCFhY3RpdmVNZXRlb3JJZHMuaGFzKGlkKSkge1xuICAgICAgICBpbWcuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm1ldGVvclNwcml0ZXMuZGVsZXRlKGlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEZWJyaXMgYmFubmVyIHZpc2liaWxpdHlcbiAgICB0aGlzLmh1ZERlYnJpc0Jhbm5lci5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgdGhpcy53b3JsZC53YXJuaW5ncy5sZW5ndGggPiAwKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyT3ZlcmxheUdyYXBoaWNzKCk6IHZvaWQge1xuICAgIGNvbnN0IG5vd1NlYyA9IHRoaXMudGltZS5ub3cgKiAwLjAwMTtcblxuICAgIC8vIDEuIFR3aW5rbGluZyBzdGFyZmllbGRcbiAgICB0aGlzLnN0YXJHcmFwaGljcy5jbGVhcigpO1xuICAgIGNvbnN0IHZ3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB2aCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3Qgc3Qgb2YgdGhpcy5zdGFycykge1xuICAgICAgY29uc3QgYSA9IHN0LmFscGhhICogKDAuNjUgKyAwLjM1ICogTWF0aC5zaW4obm93U2VjICogc3QudHdpbmtsZVNwZWVkICsgc3QucGhhc2UpKTtcbiAgICAgIHRoaXMuc3RhckdyYXBoaWNzLmZpbGxTdHlsZSgweGRjZjRmZiwgYSk7XG4gICAgICB0aGlzLnN0YXJHcmFwaGljcy5maWxsQ2lyY2xlKHN0LnggKiB2dywgc3QueSAqIHZoLCBzdC5zaXplKTtcbiAgICB9XG5cbiAgICAvLyAyLiBXb3JsZCB0ZXRoZXIgYm91bmRhcnkgKyBhaXJsb2NrIGJlYWNvbiBwdWxzZSArIG1hc3MgcGFjayBnbG93XG4gICAgdGhpcy53b3JsZERlY29yR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgbHZsID0gdGhpcy53b3JsZC5sZXZlbDtcbiAgICB0aGlzLndvcmxkRGVjb3JHZngubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjIyKTtcbiAgICB0aGlzLndvcmxkRGVjb3JHZnguc3Ryb2tlUmVjdCgxNCwgMTQsIGx2bC53b3JsZFdpZHRoIC0gMjgsIGx2bC53b3JsZEhlaWdodCAtIDI4KTtcblxuICAgIC8vIEFpcmxvY2sgcHVsc2luZyBkb2NraW5nIHJpbmdzXG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihub3dTZWMgKiAzLjQpO1xuICAgIHRoaXMud29ybGREZWNvckdmeC5saW5lU3R5bGUoMywgMHg1ZGZmYjAsIDAuMyArIHB1bHNlICogMC4zNSk7XG4gICAgdGhpcy53b3JsZERlY29yR2Z4LnN0cm9rZUNpcmNsZShsdmwuYWlybG9jay54LCBsdmwuYWlybG9jay55LCBsdmwuYWlybG9jay5yYWRpdXMgKyA4ICsgcHVsc2UgKiAxMCk7XG4gICAgdGhpcy53b3JsZERlY29yR2Z4LmxpbmVTdHlsZSgxLjUsIDB4NWRmZmIwLCAwLjIpO1xuICAgIHRoaXMud29ybGREZWNvckdmeC5zdHJva2VDaXJjbGUobHZsLmFpcmxvY2sueCwgbHZsLmFpcmxvY2sueSwgbHZsLmFpcmxvY2sucmFkaXVzICsgMjYpO1xuXG4gICAgLy8gTWFzcyBwYWNrIGJhZGdlIHJpbmcgYXJvdW5kIGFzdHJvbmF1dFxuICAgIGNvbnN0IHBhY2tDZmcgPSBNQVNTX1BBQ0tTW3RoaXMubWFzc1BhY2tdO1xuICAgIHRoaXMud29ybGREZWNvckdmeC5saW5lU3R5bGUoMiwgcGFja0NmZy5jb2xvciwgMC40Mik7XG4gICAgdGhpcy53b3JsZERlY29yR2Z4LnN0cm9rZUNpcmNsZSh0aGlzLndvcmxkLmFzdHJvbmF1dC54LCB0aGlzLndvcmxkLmFzdHJvbmF1dC55LCB0aGlzLndvcmxkLmFzdHJvbmF1dC5yYWRpdXMgKyA3KTtcblxuICAgIC8vIDMuIEFpbWluZyBpbmRpY2F0b3IgJiBOZXd0b24ncyAzcmQgTGF3IGFjdGlvbi1yZWFjdGlvbiBwcmV2aWV3XG4gICAgdGhpcy5haW1HZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYXN0cm8gPSB0aGlzLndvcmxkLmFzdHJvbmF1dDtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMud29ybGQuZmluZFRhcmdldE9iamVjdCh0aGlzLmFpbVdvcmxkWCwgdGhpcy5haW1Xb3JsZFkpO1xuXG4gICAgICAvLyBTdWJ0bGUgcmVhY2ggcmluZyBhcm91bmQgYXN0cm9uYXV0XG4gICAgICB0aGlzLmFpbUdmeC5saW5lU3R5bGUoMS41LCAweDM4ZThmZiwgMC4xNik7XG4gICAgICB0aGlzLmFpbUdmeC5zdHJva2VDaXJjbGUoYXN0cm8ueCwgYXN0cm8ueSwgYXN0cm8ucmFkaXVzICsgUkVBQ0hfU1VSRkFDRV9ESVNUQU5DRSk7XG5cbiAgICAgIC8vIEhpZ2hsaWdodCBhbGwgcmVhY2hhYmxlIG9iamVjdHMgZ2VudGx5XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy53b3JsZC5wcm9wcykge1xuICAgICAgICBpZiAocC5pc1Rvc3NlZFdyZW5jaCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHAueCAtIGFzdHJvLngsIHAueSAtIGFzdHJvLnkpO1xuICAgICAgICBpZiAoZGlzdCAtIGFzdHJvLnJhZGl1cyAtIHAucmFkaXVzIDw9IFJFQUNIX1NVUkZBQ0VfRElTVEFOQ0UpIHtcbiAgICAgICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGFyZ2V0ICYmIHRhcmdldC5pZCA9PT0gcC5pZDtcbiAgICAgICAgICB0aGlzLmFpbUdmeC5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDMgOiAxLjUsIGlzU2VsZWN0ZWQgPyAweGZmYTczYiA6IDB4MzhlOGZmLCBpc1NlbGVjdGVkID8gMC45MiA6IDAuMzYpO1xuICAgICAgICAgIHRoaXMuYWltR2Z4LnN0cm9rZUNpcmNsZShwLngsIHAueSwgcC5yYWRpdXMgKyAoaXNTZWxlY3RlZCA/IDEwIDogNikpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXB1dGUgYWN0aW9uLXJlYWN0aW9uIHByZXZpZXdcbiAgICAgIGxldCBueCA9IDE7XG4gICAgICBsZXQgbnkgPSAwO1xuICAgICAgbGV0IEogPSBnZXRQdXNoSW1wdWxzZSgndG9zcycpO1xuICAgICAgbGV0IG9iak1hc3MgPSBUT1NTX1dSRU5DSF9NQVNTO1xuICAgICAgbGV0IGNvbnRhY3RYID0gYXN0cm8ueDtcbiAgICAgIGxldCBjb250YWN0WSA9IGFzdHJvLnk7XG5cbiAgICAgIGlmICh0YXJnZXQgJiYgdGFyZ2V0LmtpbmQgIT09ICdhc3Ryb25hdXQnKSB7XG4gICAgICAgIGNvbnN0IGR4ID0gdGFyZ2V0LnggLSBhc3Ryby54O1xuICAgICAgICBjb25zdCBkeSA9IHRhcmdldC55IC0gYXN0cm8ueTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGgubWF4KDEsIE1hdGguaHlwb3QoZHgsIGR5KSk7XG4gICAgICAgIG54ID0gZHggLyBkO1xuICAgICAgICBueSA9IGR5IC8gZDtcbiAgICAgICAgSiA9IGdldFB1c2hJbXB1bHNlKHRhcmdldC5raW5kKTtcbiAgICAgICAgb2JqTWFzcyA9IHRhcmdldC5tYXNzS2c7XG4gICAgICAgIGNvbnRhY3RYID0gYXN0cm8ueCArIG54ICogKGFzdHJvLnJhZGl1cyArIE1hdGgubWF4KDgsIChkIC0gYXN0cm8ucmFkaXVzIC0gdGFyZ2V0LnJhZGl1cykgKiAwLjUpKTtcbiAgICAgICAgY29udGFjdFkgPSBhc3Ryby55ICsgbnkgKiAoYXN0cm8ucmFkaXVzICsgTWF0aC5tYXgoOCwgKGQgLSBhc3Ryby5yYWRpdXMgLSB0YXJnZXQucmFkaXVzKSAqIDAuNSkpO1xuXG4gICAgICAgIC8vIFRldGhlciBsaW5lIHRvIGxvY2tlZCB0YXJnZXRcbiAgICAgICAgdGhpcy5haW1HZngubGluZVN0eWxlKDIsIDB4ZmZhNzNiLCAwLjU1KTtcbiAgICAgICAgdGhpcy5haW1HZngubGluZUJldHdlZW4oYXN0cm8ueCwgYXN0cm8ueSwgdGFyZ2V0LngsIHRhcmdldC55KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGR4ID0gdGhpcy5haW1Xb3JsZFggLSBhc3Ryby54O1xuICAgICAgICBjb25zdCBkeSA9IHRoaXMuYWltV29ybGRZIC0gYXN0cm8ueTtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgICAgaWYgKGQgPiAxKSB7XG4gICAgICAgICAgbnggPSBkeCAvIGQ7XG4gICAgICAgICAgbnkgPSBkeSAvIGQ7XG4gICAgICAgIH1cbiAgICAgICAgY29udGFjdFggPSBhc3Ryby54ICsgbnggKiAoYXN0cm8ucmFkaXVzICsgMTQpO1xuICAgICAgICBjb250YWN0WSA9IGFzdHJvLnkgKyBueSAqIChhc3Ryby5yYWRpdXMgKyAxNCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFByZXZpZXcgZXF1YWwtbGVuZ3RoIGZvcmNlIHBhaXIgYXJyb3dzIChBY3Rpb24gPSBvcmFuZ2UsIFJlYWN0aW9uID0gY3lhbilcbiAgICAgIGNvbnN0IGFycm93TGVuID0gMjggKyAoSiAvIDI3MDAwKSAqIDQ0O1xuICAgICAgdGhpcy5kcmF3R2xvd0Fycm93KHRoaXMuYWltR2Z4LCBjb250YWN0WCwgY29udGFjdFksIG54LCBueSwgYXJyb3dMZW4sIDB4ZmY5ZjQzLCAwLjcyLCAzKTtcbiAgICAgIHRoaXMuZHJhd0dsb3dBcnJvdyh0aGlzLmFpbUdmeCwgY29udGFjdFgsIGNvbnRhY3RZLCAtbngsIC1ueSwgYXJyb3dMZW4sIDB4MzhlOGZmLCAwLjcyLCAzKTtcblxuICAgICAgLy8gUHJlZGljdGVkIHJlY29pbCB2ZWxvY2l0eSBkb3R0ZWQgdHJhamVjdG9yeSBmb3IgYXN0cm9uYXV0IChyZWZsZWN0cyBcdTAzOTR2ID0gSiAvIG1fYXN0cm8hKVxuICAgICAgY29uc3QgYXN0cm9EdiA9IEogLyBhc3Ryby5tYXNzS2c7XG4gICAgICBjb25zdCBwcmVkVnggPSBhc3Ryby52eCAtIG54ICogYXN0cm9EdjtcbiAgICAgIGNvbnN0IHByZWRWeSA9IGFzdHJvLnZ5IC0gbnkgKiBhc3Ryb0R2O1xuICAgICAgY29uc3QgZG90cyA9IDc7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBkb3RzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IGkgKiAwLjExO1xuICAgICAgICBjb25zdCBweCA9IGFzdHJvLnggKyBwcmVkVnggKiB0O1xuICAgICAgICBjb25zdCBweSA9IGFzdHJvLnkgKyBwcmVkVnkgKiB0O1xuICAgICAgICBjb25zdCBhbHBoYSA9IDAuNzUgKiAoMSAtIGkgLyAoZG90cyArIDIpKTtcbiAgICAgICAgdGhpcy5haW1HZnguZmlsbFN0eWxlKDB4MzhlOGZmLCBhbHBoYSk7XG4gICAgICAgIHRoaXMuYWltR2Z4LmZpbGxDaXJjbGUocHgsIHB5LCBNYXRoLm1heCgyLjIsIDQuNSAtIGkgKiAwLjM1KSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNtYWxsIHByZWRpY3RlZCBvYmplY3QgbW90aW9uIGRvdCBpZiBsb2NrZWQgb24gYW4gb2JqZWN0IChzaG93cyB0aW55IGJ1ZGdlIG9uIHNhdGVsbGl0ZSB2cyBiaWcgZmxpbmcgb24gd3JlbmNoISlcbiAgICAgIGlmICh0YXJnZXQpIHtcbiAgICAgICAgY29uc3Qgb2JqRHYgPSBKIC8gb2JqTWFzcztcbiAgICAgICAgY29uc3Qgb3ggPSB0YXJnZXQueCArICh0YXJnZXQudnggKyBueCAqIG9iakR2KSAqIDAuNDU7XG4gICAgICAgIGNvbnN0IG95ID0gdGFyZ2V0LnkgKyAodGFyZ2V0LnZ5ICsgbnkgKiBvYmpEdikgKiAwLjQ1O1xuICAgICAgICB0aGlzLmFpbUdmeC5saW5lU3R5bGUoMiwgMHhmZjlmNDMsIDAuNDIpO1xuICAgICAgICB0aGlzLmFpbUdmeC5saW5lQmV0d2Vlbih0YXJnZXQueCwgdGFyZ2V0LnksIG94LCBveSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gQWN0aXZlIEFjdGlvbi1SZWFjdGlvbiBGb3JjZSBQYWlyIGJ1cnN0cyArIHNwYXJrbGluZyBwYXJ0aWNsZXNcbiAgICB0aGlzLmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBmcCBvZiB0aGlzLndvcmxkLmZvcmNlUGFpcnMpIHtcbiAgICAgIGNvbnN0IHByb2cgPSBmcC5hZ2UgLyBmcC5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIE1hdGgucG93KHByb2csIDEuNSkpO1xuICAgICAgY29uc3QgcG9wID0gTWF0aC5taW4oMSwgcHJvZyAqIDgpO1xuICAgICAgY29uc3QgbGVuID0gKDM2ICsgKGZwLmltcHVsc2UgLyAyNzAwMCkgKiA2MikgKiAoMC42NSArIDAuMzUgKiBwb3ApO1xuICAgICAgY29uc3Qgc2VwID0gcHJvZyAqIDE4O1xuICAgICAgdGhpcy5kcmF3R2xvd0Fycm93KFxuICAgICAgICB0aGlzLmZ4R2Z4LFxuICAgICAgICBmcC54ICsgZnAubnggKiBzZXAsXG4gICAgICAgIGZwLnkgKyBmcC5ueSAqIHNlcCxcbiAgICAgICAgZnAubngsXG4gICAgICAgIGZwLm55LFxuICAgICAgICBsZW4sXG4gICAgICAgIDB4ZmY5ZjQzLFxuICAgICAgICBhbHBoYSxcbiAgICAgICAgNVxuICAgICAgKTtcbiAgICAgIHRoaXMuZHJhd0dsb3dBcnJvdyhcbiAgICAgICAgdGhpcy5meEdmeCxcbiAgICAgICAgZnAueCAtIGZwLm54ICogc2VwLFxuICAgICAgICBmcC55IC0gZnAubnkgKiBzZXAsXG4gICAgICAgIC1mcC5ueCxcbiAgICAgICAgLWZwLm55LFxuICAgICAgICBsZW4sXG4gICAgICAgIDB4MzhlOGZmLFxuICAgICAgICBhbHBoYSxcbiAgICAgICAgNVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocy5jb2xvciwgcy5pc1ZlbnQgPyBhICogMC41NSA6IGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUpO1xuICAgIH1cblxuICAgIC8vIDUuIFNjcmVlbi1ib3JkZXIgZ2xvd2luZyB3YXJuaW5nIGFycm93cyBmb3IgaW5jb21pbmcgZGVicmlzIHNob3dlcnMgKyBvZmYtc2NyZWVuIGFpcmxvY2sgcG9pbnRlclxuICAgIHRoaXMuc2NyZWVuV2FybmluZ0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICAgIGNvbnN0IGZsYXNoID0gMC41ICsgMC41ICogTWF0aC5zaW4obm93U2VjICogMTQpO1xuXG4gICAgICBmb3IgKGNvbnN0IHcgb2YgdGhpcy53b3JsZC53YXJuaW5ncykge1xuICAgICAgICAvLyBQcm9qZWN0IHdvcmxkIGVudHJ5IHBvaW50IGludG8gc2NyZWVuIHNwYWNlXG4gICAgICAgIGNvbnN0IHN4ID0gKHcud29ybGRYIC0gY2FtLnNjcm9sbFgpICogY2FtLnpvb20gKyBjYW0ud2lkdGggKiAoMSAtIGNhbS56b29tKSAqIDAuNTtcbiAgICAgICAgY29uc3Qgc3kgPSAody53b3JsZFkgLSBjYW0uc2Nyb2xsWSkgKiBjYW0uem9vbSArIGNhbS5oZWlnaHQgKiAoMSAtIGNhbS56b29tKSAqIDAuNTtcblxuICAgICAgICBjb25zdCBjbGFtcGVkWCA9IFBoYXNlci5NYXRoLkNsYW1wKHN4LCAzNiwgdncgLSAzNik7XG4gICAgICAgIGNvbnN0IGNsYW1wZWRZID0gUGhhc2VyLk1hdGguQ2xhbXAoc3ksIDc2LCB2aCAtIDM2KTtcblxuICAgICAgICAvLyBHbG93aW5nIHdhcm5pbmcgY2hldnJvbiBwb2ludGluZyBpbndhcmQgYWxvbmcgbWV0ZW9yb2lkIHZlbG9jaXR5XG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcnJvdyhcbiAgICAgICAgICB0aGlzLnNjcmVlbldhcm5pbmdHZngsXG4gICAgICAgICAgY2xhbXBlZFgsXG4gICAgICAgICAgY2xhbXBlZFksXG4gICAgICAgICAgdy5kaXJYLFxuICAgICAgICAgIHcuZGlyWSxcbiAgICAgICAgICAzNixcbiAgICAgICAgICAweGZmNDUzYSxcbiAgICAgICAgICAwLjU1ICsgZmxhc2ggKiAwLjQ1LFxuICAgICAgICAgIDZcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zY3JlZW5XYXJuaW5nR2Z4LmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC40NSArIGZsYXNoICogMC40NSk7XG4gICAgICAgIHRoaXMuc2NyZWVuV2FybmluZ0dmeC5zdHJva2VDaXJjbGUoY2xhbXBlZFgsIGNsYW1wZWRZLCAxMyArIGZsYXNoICogNCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBncmVlbiBhaXJsb2NrIGluZGljYXRvciBhcnJvdyBvbiBzY3JlZW4gZWRnZSBpZiBhaXJsb2NrIGlzIG9mZi1zY3JlZW5cbiAgICAgIGNvbnN0IGF4ID0gKGx2bC5haXJsb2NrLnggLSBjYW0uc2Nyb2xsWCkgKiBjYW0uem9vbSArIGNhbS53aWR0aCAqICgxIC0gY2FtLnpvb20pICogMC41O1xuICAgICAgY29uc3QgYXkgPSAobHZsLmFpcmxvY2sueSAtIGNhbS5zY3JvbGxZKSAqIGNhbS56b29tICsgY2FtLmhlaWdodCAqICgxIC0gY2FtLnpvb20pICogMC41O1xuICAgICAgaWYgKGF4IDwgMjQgfHwgYXggPiB2dyAtIDI0IHx8IGF5IDwgNzAgfHwgYXkgPiB2aCAtIDI0KSB7XG4gICAgICAgIGNvbnN0IGR4ID0gYXggLSB2dyAqIDAuNTtcbiAgICAgICAgY29uc3QgZHkgPSBheSAtIHZoICogMC41O1xuICAgICAgICBjb25zdCBsZW4gPSBNYXRoLm1heCgxLCBNYXRoLmh5cG90KGR4LCBkeSkpO1xuICAgICAgICBjb25zdCB1eCA9IGR4IC8gbGVuO1xuICAgICAgICBjb25zdCB1eSA9IGR5IC8gbGVuO1xuICAgICAgICBjb25zdCBleCA9IFBoYXNlci5NYXRoLkNsYW1wKHZ3ICogMC41ICsgdXggKiAodncgKiAwLjQ0KSwgNDAsIHZ3IC0gNDApO1xuICAgICAgICBjb25zdCBleSA9IFBoYXNlci5NYXRoLkNsYW1wKHZoICogMC41ICsgdXkgKiAodmggKiAwLjQpLCA4NCwgdmggLSA0Nik7XG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcnJvdyh0aGlzLnNjcmVlbldhcm5pbmdHZngsIGV4IC0gdXggKiAxOCwgZXkgLSB1eSAqIDE4LCB1eCwgdXksIDI0LCAweDVkZmZiMCwgMC44OCwgNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2xvd0Fycm93KFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgbng6IG51bWJlcixcbiAgICBueTogbnVtYmVyLFxuICAgIGxlbmd0aDogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICB0aGlja25lc3M6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBleCA9IHggKyBueCAqIGxlbmd0aDtcbiAgICBjb25zdCBleSA9IHkgKyBueSAqIGxlbmd0aDtcbiAgICBjb25zdCBoZWFkTGVuID0gTWF0aC5taW4oMTgsIGxlbmd0aCAqIDAuMzgpO1xuICAgIGNvbnN0IHBlcnBYID0gLW55O1xuICAgIGNvbnN0IHBlcnBZID0gbng7XG5cbiAgICAvLyBPdXRlciBzb2Z0IGdsb3dcbiAgICBnZngubGluZVN0eWxlKHRoaWNrbmVzcyArIDUsIGNvbG9yLCBhbHBoYSAqIDAuMjUpO1xuICAgIGdmeC5saW5lQmV0d2Vlbih4LCB5LCBleCwgZXkpO1xuXG4gICAgLy8gQ29yZSBicmlnaHQgc2hhZnRcbiAgICBnZngubGluZVN0eWxlKHRoaWNrbmVzcywgY29sb3IsIGFscGhhKTtcbiAgICBnZngubGluZUJldHdlZW4oeCwgeSwgZXgsIGV5KTtcblxuICAgIC8vIEFycm93aGVhZFxuICAgIGNvbnN0IGJ4ID0gZXggLSBueCAqIGhlYWRMZW47XG4gICAgY29uc3QgYnkgPSBleSAtIG55ICogaGVhZExlbjtcbiAgICBnZnguZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgZ2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgIGV4LFxuICAgICAgZXksXG4gICAgICBieCArIHBlcnBYICogKGhlYWRMZW4gKiAwLjU1KSxcbiAgICAgIGJ5ICsgcGVycFkgKiAoaGVhZExlbiAqIDAuNTUpLFxuICAgICAgYnggLSBwZXJwWCAqIChoZWFkTGVuICogMC41NSksXG4gICAgICBieSAtIHBlcnBZICogKGhlYWRMZW4gKiAwLjU1KVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYXN0cm8gPSB0aGlzLndvcmxkPy5hc3Ryb25hdXQgPz8geyB4OiAwLCB5OiAwLCB2eDogMCwgdnk6IDAsIG1hc3NLZzogMTAwIH07XG4gICAgY29uc3QgYWlybG9jayA9IHRoaXMud29ybGQ/LmxldmVsLmFpcmxvY2sgPz8geyB4OiAwLCB5OiAwIH07XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoYXN0cm8ueCAtIGFpcmxvY2sueCwgYXN0cm8ueSAtIGFpcmxvY2sueSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbFRpdGxlOiBMRVZFTFNbdGhpcy5sZXZlbEluZGV4XT8udGl0bGUgPz8gJ0xFVkVMIDEnLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy53b3JsZD8ubGl2ZXMgPz8gMyxcbiAgICAgIG1heExpdmVzOiB0aGlzLndvcmxkPy5tYXhMaXZlcyA/PyAzLFxuICAgICAgcHVzaGVzOiB0aGlzLndvcmxkPy5wdXNoZXMgPz8gMCxcbiAgICAgIG1hc3NQYWNrOiB0aGlzLm1hc3NQYWNrLFxuICAgICAgYXN0cm9uYXV0TWFzc0tnOiBhc3Ryby5tYXNzS2csXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZChhc3Ryby54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZChhc3Ryby55KSxcbiAgICAgICAgdng6IE1hdGgucm91bmQoYXN0cm8udngpLFxuICAgICAgICB2eTogTWF0aC5yb3VuZChhc3Ryby52eSksXG4gICAgICAgIHNwZWVkOiBNYXRoLnJvdW5kKE1hdGguaHlwb3QoYXN0cm8udngsIGFzdHJvLnZ5KSksXG4gICAgICB9LFxuICAgICAgYWlybG9jazoge1xuICAgICAgICB4OiBhaXJsb2NrLngsXG4gICAgICAgIHk6IGFpcmxvY2sueSxcbiAgICAgICAgZGlzdGFuY2U6IE1hdGgucm91bmQoZGlzdCksXG4gICAgICB9LFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8/LmlzTXV0ZWQoKSA/PyBmYWxzZSxcbiAgICB9O1xuICB9XG59XG4iLCAiZXhwb3J0IGNsYXNzIE9yYml0YWxBdWRpbyB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtVm9sdW1lID0gMC4zNDtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20gPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9vcmJpdGFsX2JnbS5tcDMnKTtcbiAgICAgIHRoaXMuYmdtLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ20udm9sdW1lID0gdGhpcy5tdXRlZCA/IDAgOiB0aGlzLmJnbVZvbHVtZTtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtLnBhdXNlZCkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGU7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSB0aGlzLm11dGVkID8gMCA6IHRoaXMuYmdtVm9sdW1lO1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmN0eDtcbiAgfVxuXG4gIC8qKiBEZWVwIGh5ZHJhdWxpYyBwdXNoLW9mZiB0aHVtcCArIGNyaXNwIGNvbnRhY3QgY2xpY2ssIHNjYWxlZCBieSB0YXJnZXQgbWFzcyAqL1xuICBwdWJsaWMgcGxheVB1c2godGFyZ2V0S2luZDogJ3dyZW5jaCcgfCAnY3JhdGUnIHwgJ3NhdGVsbGl0ZScgfCAndG9zcycpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmdldENvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGlmICh0YXJnZXRLaW5kID09PSAnd3JlbmNoJyB8fCB0YXJnZXRLaW5kID09PSAndG9zcycpIHtcbiAgICAgIC8vIE1ldGFsbGljIHdyZW5jaCBjbGluayArIGxpZ2h0IGdsb3ZlIGZsaWNrXG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExODAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjIwLCBub3cgKyAwLjA5KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xMyk7XG5cbiAgICAgIGNvbnN0IHBpbmcgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgcEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgcGluZy50eXBlID0gJ3NpbmUnO1xuICAgICAgcGluZy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjE1MCwgbm93KTtcbiAgICAgIHBpbmcuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTY1MCwgbm93ICsgMC4wNyk7XG4gICAgICBwR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDgsIG5vdyk7XG4gICAgICBwR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDgpO1xuICAgICAgcGluZy5jb25uZWN0KHBHYWluKTtcbiAgICAgIHBHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHBpbmcuc3RhcnQobm93KTtcbiAgICAgIHBpbmcuc3RvcChub3cgKyAwLjA5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpc0hlYXZ5ID0gdGFyZ2V0S2luZCA9PT0gJ3NhdGVsbGl0ZSc7XG4gICAgLy8gQmFzcyByZWNvaWwgdGh1bXBcbiAgICBjb25zdCBzdWIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHN1YkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHN1Yi50eXBlID0gJ3NpbmUnO1xuICAgIHN1Yi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoaXNIZWF2eSA/IDE0NSA6IDE4NSwgbm93KTtcbiAgICBzdWIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoaXNIZWF2eSA/IDQyIDogNjQsIG5vdyArIChpc0hlYXZ5ID8gMC4yNCA6IDAuMTcpKTtcbiAgICBzdWJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoaXNIZWF2eSA/IDAuMzQgOiAwLjI0LCBub3cpO1xuICAgIHN1YkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAoaXNIZWF2eSA/IDAuMjYgOiAwLjE5KSk7XG4gICAgc3ViLmNvbm5lY3Qoc3ViR2Fpbik7XG4gICAgc3ViR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgc3ViLnN0YXJ0KG5vdyk7XG4gICAgc3ViLnN0b3Aobm93ICsgMC4yOCk7XG5cbiAgICAvLyBNZXRhbGxpYyBodWxsIHJlc29uYW5jZVxuICAgIGNvbnN0IGNsYW5rID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBjbGFua0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNsYW5rLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNsYW5rLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShpc0hlYXZ5ID8gMzEwIDogNDgwLCBub3cpO1xuICAgIGNsYW5rLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGlzSGVhdnkgPyAxODAgOiAyODAsIG5vdyArIDAuMTIpO1xuICAgIGNsYW5rR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyk7XG4gICAgY2xhbmtHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMyk7XG4gICAgY2xhbmsuY29ubmVjdChjbGFua0dhaW4pO1xuICAgIGNsYW5rR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgY2xhbmsuc3RhcnQobm93KTtcbiAgICBjbGFuay5zdG9wKG5vdyArIDAuMTQpO1xuICB9XG5cbiAgLyoqIEVsYXN0aWMgdHdhbmd5IHJpY29jaGV0IG9mZiBhIGRyaWZ0aW5nIHNvbGFyIHBhbmVsICovXG4gIHB1YmxpYyBwbGF5U29sYXJCb3VuY2UoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjQwLCBub3cgKyAwLjA4KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTkwLCBub3cgKyAwLjI0KTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4NTAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMy4yLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjI3KTtcbiAgfVxuXG4gIC8qKiBVcmdlbnQgcHVsc2luZyBkZWJyaXMgc2hvd2VyIHdhcm5pbmcgYmVlcCAqL1xuICBwdWJsaWMgcGxheURlYnJpc1dhcm5pbmcoKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpICogMC4xNjtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NxdWFyZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDg4MCwgc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NjAsIHN0YXJ0ICsgMC4wNSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wNzUsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMTEpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICBvc2Muc3RvcChzdGFydCArIDAuMTIpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBNZXRlb3JvaWQgaW1wYWN0IG9uIGNvdmVyIG9yIGFzdHJvbmF1dCBzdWl0ICovXG4gIHB1YmxpYyBwbGF5TWV0ZW9ySGl0KGhpdEFzdHJvbmF1dDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuZ2V0Q29udGV4dCgpO1xuICAgIGlmICghY3R4KSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjIyKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZmZXJTaXplICogMC4zKSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoaGl0QXN0cm9uYXV0ID8gNzAwIDogMTIwMCwgbm93KTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShoaXRBc3Ryb25hdXQgPyAwLjMyIDogMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yMik7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcblxuICAgIGlmIChoaXRBc3Ryb25hdXQpIHtcbiAgICAgIGNvbnN0IGFsYXJtID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGFHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGFsYXJtLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgYWxhcm0uZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICAgIGFsYXJtLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNjAsIG5vdyArIDAuMjgpO1xuICAgICAgYUdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cpO1xuICAgICAgYUdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI5KTtcbiAgICAgIGFsYXJtLmNvbm5lY3QoYUdhaW4pO1xuICAgICAgYUdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgYWxhcm0uc3RhcnQobm93KTtcbiAgICAgIGFsYXJtLnN0b3Aobm93ICsgMC4zKTtcbiAgICB9XG4gIH1cblxuICAvKiogUHJlc3N1cml6ZWQgYWlybG9jayBkZXByZXNzdXJpemF0aW9uIGhpc3MgKyBtZWNoYW5pY2FsIGxhdGNoICovXG4gIHB1YmxpYyBwbGF5QWlybG9ja0RlcHJlc3N1cml6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmdldENvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIE1lY2hhbmljYWwgbGF0Y2ggY2x1bmtcbiAgICBjb25zdCBsYXRjaCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgbEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGxhdGNoLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGxhdGNoLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTAsIG5vdyk7XG4gICAgbGF0Y2guZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzUsIG5vdyArIDAuMTUpO1xuICAgIGxHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICBsR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTYpO1xuICAgIGxhdGNoLmNvbm5lY3QobEdhaW4pO1xuICAgIGxHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBsYXRjaC5zdGFydChub3cpO1xuICAgIGxhdGNoLnN0b3Aobm93ICsgMC4xNyk7XG5cbiAgICAvLyBQcmVzc3VyaXplZCBnYXMgdmVudGluZyBoaXNzIChiYW5kcGFzcy1zd2VwdCB3aGl0ZSBub2lzZSlcbiAgICBjb25zdCBkdXIgPSAxLjI1O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIGJ1ZmZlclNpemU7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLm1pbigxLCB0ICogMTIpICogTWF0aC5wb3coMSAtIHQsIDEuNCk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnY7XG4gICAgfVxuXG4gICAgY29uc3QgaGlzcyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBoaXNzLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGJwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGJwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGJwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyODAwLCBub3cgKyAwLjA4KTtcbiAgICBicC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg5MDAsIG5vdyArIGR1cik7XG4gICAgYnAuUS5zZXRWYWx1ZUF0VGltZSgxLjQsIG5vdyk7XG5cbiAgICBjb25zdCBoR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgaEdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cgKyAwLjA2KTtcbiAgICBoR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGR1cik7XG5cbiAgICBoaXNzLmNvbm5lY3QoYnApO1xuICAgIGJwLmNvbm5lY3QoaEdhaW4pO1xuICAgIGhHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBoaXNzLnN0YXJ0KG5vdyArIDAuMDYpO1xuICB9XG5cbiAgLyoqIEJyaWdodCBzY2ktZmkgaGFybW9uaWMgdmljdG9yeSBjaGltZSAqL1xuICBwdWJsaWMgcGxheVZpY3RvcnlDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmdldENvbnRleHQoKTtcbiAgICBpZiAoIWN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgc3RhcnQgPSBub3cgKyBpZHggKiAwLjExO1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBzdGFydCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBvc2Muc3RhcnQoc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aoc3RhcnQgKyAwLjQ2KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBVSSBjbGljayBmb3IgbWFzcyBwYWNrIHRvZ2dsZSAmIGJ1dHRvbnMgKi9cbiAgcHVibGljIHBsYXlVaUNsaWNrKHBpdGNoID0gNjIwKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5nZXRDb250ZXh0KCk7XG4gICAgaWYgKCFjdHgpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKHBpdGNoLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShwaXRjaCAqIDEuMywgbm93ICsgMC4wNDUpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjExLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA2KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA3KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsRGVmaW5pdGlvbiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIHRpdGxlOiAnTEVWRUwgMTogRklSU1QgUFVTSCcsXG4gICAgc3VidGl0bGU6ICdFcXVhbCAmIE9wcG9zaXRlIEZvcmNlcycsXG4gICAgaGludERlc2t0b3A6ICdBaW0gYXQgYSBjcmF0ZSBvciBzYXRlbGxpdGUgYW5kIENMSUNLIC8gU1BBQ0UgdG8gcHVzaCBhd2F5LiBBaW0gaW4gb3BlbiBzcGFjZSB0byB0b3NzIGEgd3JlbmNoLicsXG4gICAgaGludFRvdWNoOiAnRHJhZyB0byBhaW0gYXQgYW4gb2JqZWN0LCB0aGVuIHJlbGVhc2UgdG8gcHVzaCBhd2F5LiBBaW0gaW50byBvcGVuIHNwYWNlIHRvIHRvc3MgYSB3cmVuY2guJyxcbiAgICB3b3JsZFdpZHRoOiAxNjgwLFxuICAgIHdvcmxkSGVpZ2h0OiA4MjAsXG4gICAgc3Bhd246IHsgeDogMjUwLCB5OiA0MjAgfSxcbiAgICBhaXJsb2NrOiB7IHg6IDE0NjAsIHk6IDM5MCwgcmFkaXVzOiA3NCB9LFxuICAgIHByb3BzOiBbXG4gICAgICAvLyBOZWFyYnkgY3JhdGUgdG8gdGhlIGxlZnQgb2YgYXN0cm9uYXV0IHNvIHB1c2hpbmcgTEVGVCBsYXVuY2hlcyBhc3Ryb25hdXQgUklHSFQgdG93YXJkIHNhdGVsbGl0ZVxuICAgICAgeyBraW5kOiAnY3JhdGUnLCB4OiAxNTUsIHk6IDQzNSwgbWFzc0tnOiAxMjAsIHJhZGl1czogNDIsIGRpc3BsYXlTaXplOiA4OCwgYW5ndWxhclZlbG9jaXR5OiAwLjA4IH0sXG4gICAgICAvLyBGbG9hdGluZyB3cmVuY2ggcmlnaHQgbmV4dCB0byBzcGF3biBmb3Igb3B0aW9uYWwgZXhwZXJpbWVudFxuICAgICAgeyBraW5kOiAnd3JlbmNoJywgeDogMzQ1LCB5OiAzMTUsIG1hc3NLZzogMTIsIHJhZGl1czogMjIsIGRpc3BsYXlTaXplOiA2NCwgYW5ndWxhclZlbG9jaXR5OiAwLjQ1IH0sXG4gICAgICAvLyBNaWQtY291cnNlIGhlYXZ5IHNhdGVsbGl0ZSBcdTIwMTQgcHVzaGluZyBvZmYgaXQgcm9ja2V0cyB0aGUgYXN0cm9uYXV0IHJpZ2h0IHRvIHRoZSBhaXJsb2NrIVxuICAgICAgeyBraW5kOiAnc2F0ZWxsaXRlJywgeDogNzQwLCB5OiA0NjAsIG1hc3NLZzogNDIwLCByYWRpdXM6IDY2LCBkaXNwbGF5U2l6ZTogMTU0LCBhbmd1bGFyVmVsb2NpdHk6IC0wLjA0IH0sXG4gICAgICAvLyBFeHRyYSBjcmF0ZSBhbmQgd3JlbmNoIGFsb25nIHRoZSB1cHBlciByb3V0ZVxuICAgICAgeyBraW5kOiAnY3JhdGUnLCB4OiAxMDkwLCB5OiAyOTAsIG1hc3NLZzogMTIwLCByYWRpdXM6IDQyLCBkaXNwbGF5U2l6ZTogODgsIGFuZ3VsYXJWZWxvY2l0eTogLTAuMDcgfSxcbiAgICAgIHsga2luZDogJ3dyZW5jaCcsIHg6IDExODAsIHk6IDUwMCwgbWFzc0tnOiAxMiwgcmFkaXVzOiAyMiwgZGlzcGxheVNpemU6IDY0LCBhbmd1bGFyVmVsb2NpdHk6IC0wLjM1IH0sXG4gICAgXSxcbiAgICBzb2xhclBhbmVsczogW10sXG4gICAgZGVicmlzOiB7XG4gICAgICBlbmFibGVkOiBmYWxzZSxcbiAgICAgIGludGVydmFsU2VjOiA5OSxcbiAgICAgIGZpcnN0V2F2ZURlbGF5U2VjOiA5OSxcbiAgICAgIHdhcm5pbmdEdXJhdGlvblNlYzogMi41LFxuICAgICAgbWV0ZW9yQ291bnQ6IDAsXG4gICAgICBtZXRlb3JTcGVlZDogMCxcbiAgICAgIGRpcmVjdGlvbnM6IFsndG9wJ10sXG4gICAgfSxcbiAgICBwYXJQdXNoZXM6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0xFVkVMIDI6IE1BU1MgJiBSRUNPSUwnLFxuICAgIHN1YnRpdGxlOiAnQWRqdXN0IFlvdXIgQ2FyZ28gUGFjayAoMSAvIDIgLyAzKScsXG4gICAgaGludERlc2t0b3A6ICdTd2l0Y2ggTWFzcyBQYWNrICgxPUxpZ2h0LCAyPVN0ZCwgMz1IZWF2eSkgdG8gY29udHJvbCByZWNvaWwgc3BlZWQgKFx1MDM5NHYgPSBKIC8gbSkuJyxcbiAgICBoaW50VG91Y2g6ICdUYXAgTElHSFQgLyBTVEQgLyBIRUFWWSBvbiB0b3AgYmFyIHRvIGNoYW5nZSB5b3VyIG1hc3MgYW5kIHJlY29pbCBzcGVlZC4nLFxuICAgIHdvcmxkV2lkdGg6IDE5NjAsXG4gICAgd29ybGRIZWlnaHQ6IDg2MCxcbiAgICBzcGF3bjogeyB4OiAyNjAsIHk6IDU2MCB9LFxuICAgIGFpcmxvY2s6IHsgeDogMTczMCwgeTogMjUwLCByYWRpdXM6IDc0IH0sXG4gICAgcHJvcHM6IFtcbiAgICAgIC8vIEhlYXZ5IHNhdGVsbGl0ZSBiZWxvdy1sZWZ0IG9mIHNwYXduOiBMaWdodCBwYWNrIHJvY2tldHMgYXN0cm9uYXV0IGRpYWdvbmFsbHkgdXAtcmlnaHQhXG4gICAgICB7IGtpbmQ6ICdzYXRlbGxpdGUnLCB4OiAxNzAsIHk6IDYzNSwgbWFzc0tnOiA0MjAsIHJhZGl1czogNjYsIGRpc3BsYXlTaXplOiAxNTQsIGFuZ3VsYXJWZWxvY2l0eTogMC4wMyB9LFxuICAgICAgLy8gRmxvYXRpbmcgd3JlbmNoIG5lYXIgbWlkLWxlZnRcbiAgICAgIHsga2luZDogJ3dyZW5jaCcsIHg6IDU0MCwgeTogNDIwLCBtYXNzS2c6IDEyLCByYWRpdXM6IDIyLCBkaXNwbGF5U2l6ZTogNjQsIGFuZ3VsYXJWZWxvY2l0eTogMC41IH0sXG4gICAgICAvLyBNaWQtdXBwZXIgY2FyZ28gY3JhdGUgdG8gcmVkaXJlY3QgYWNyb3NzIHRoZSBnYXBcbiAgICAgIHsga2luZDogJ2NyYXRlJywgeDogNzYwLCB5OiAyNTUsIG1hc3NLZzogMTIwLCByYWRpdXM6IDQyLCBkaXNwbGF5U2l6ZTogODgsIGFuZ3VsYXJWZWxvY2l0eTogMC4wOSB9LFxuICAgICAgLy8gTWlkLWxvd2VyIGhlYXZ5IHNhdGVsbGl0ZSBmb3Igc2xpbmdzaG90XG4gICAgICB7IGtpbmQ6ICdzYXRlbGxpdGUnLCB4OiAxMDkwLCB5OiA1ODAsIG1hc3NLZzogNDIwLCByYWRpdXM6IDY2LCBkaXNwbGF5U2l6ZTogMTU0LCBhbmd1bGFyVmVsb2NpdHk6IC0wLjA0IH0sXG4gICAgICAvLyBGaW5hbCBkb2NraW5nIGNyYXRlIG5lYXIgYWlybG9jayAoSGVhdnkgcGFjayBoZWxwcyBtYWtlIGEgZ2VudGxlIHByZWNpc2lvbiBudWRnZSEpXG4gICAgICB7IGtpbmQ6ICdjcmF0ZScsIHg6IDE0MTAsIHk6IDM5MCwgbWFzc0tnOiAxMjAsIHJhZGl1czogNDIsIGRpc3BsYXlTaXplOiA4OCwgYW5ndWxhclZlbG9jaXR5OiAtMC4wNiB9LFxuICAgICAgeyBraW5kOiAnd3JlbmNoJywgeDogMTQ3MCwgeTogMTg1LCBtYXNzS2c6IDEyLCByYWRpdXM6IDIyLCBkaXNwbGF5U2l6ZTogNjQsIGFuZ3VsYXJWZWxvY2l0eTogLTAuNCB9LFxuICAgIF0sXG4gICAgc29sYXJQYW5lbHM6IFtcbiAgICAgIC8vIE9uZSBnZW50bGUgc3RhdGlvbmFyeS9zbG93bHkgcm90YXRpbmcgc29sYXIgcGFuZWwgaW4gdGhlIG1pZGRsZSB0byBuYXZpZ2F0ZSBhcm91bmRcbiAgICAgIHtcbiAgICAgICAgeDogOTYwLFxuICAgICAgICB5OiAzNTAsXG4gICAgICAgIHdpZHRoOiAxNzUsXG4gICAgICAgIGhlaWdodDogNDYsXG4gICAgICAgIGFuZ2xlRGVnOiAtMjIsXG4gICAgICAgIGFuZ3VsYXJWZWxvY2l0eTogMC4xNCxcbiAgICAgICAgcGF0cm9sQW1wWDogMCxcbiAgICAgICAgcGF0cm9sQW1wWTogMzYsXG4gICAgICAgIHBhdHJvbFNwZWVkOiAwLjgsXG4gICAgICAgIHBhdHJvbFBoYXNlOiAwLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRlYnJpczoge1xuICAgICAgZW5hYmxlZDogZmFsc2UsXG4gICAgICBpbnRlcnZhbFNlYzogOTksXG4gICAgICBmaXJzdFdhdmVEZWxheVNlYzogOTksXG4gICAgICB3YXJuaW5nRHVyYXRpb25TZWM6IDIuNSxcbiAgICAgIG1ldGVvckNvdW50OiAwLFxuICAgICAgbWV0ZW9yU3BlZWQ6IDAsXG4gICAgICBkaXJlY3Rpb25zOiBbJ3RvcCddLFxuICAgIH0sXG4gICAgcGFyUHVzaGVzOiA0LFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgdGl0bGU6ICdMRVZFTCAzOiBERUJSSVMgU0hPV0VSJyxcbiAgICBzdWJ0aXRsZTogJ1Rha2UgQ292ZXIgQmVoaW5kIEhlYXZ5IFNhdGVsbGl0ZXMnLFxuICAgIGhpbnREZXNrdG9wOiAnUmVkIGVkZ2UgYXJyb3dzIHdhcm4gb2YgbWV0ZW9yb2lkIHdhdmVzISBIaWRlIGJlaGluZCBzYXRlbGxpdGVzICYgY3JhdGVzLCBhbmQgYXZvaWQgc29sYXIgcGFuZWxzLicsXG4gICAgaGludFRvdWNoOiAnV2F0Y2ggcmVkIGJvcmRlciBhcnJvd3MgZm9yIG1ldGVvcm9pZHMhIFNoZWx0ZXIgYmVoaW5kIHNhdGVsbGl0ZXMgYW5kIGRvZGdlIHNvbGFyIHBhbmVscy4nLFxuICAgIHdvcmxkV2lkdGg6IDIxMDAsXG4gICAgd29ybGRIZWlnaHQ6IDg4MCxcbiAgICBzcGF3bjogeyB4OiAyNTAsIHk6IDQ1MCB9LFxuICAgIGFpcmxvY2s6IHsgeDogMTg2MCwgeTogNDIwLCByYWRpdXM6IDc0IH0sXG4gICAgcHJvcHM6IFtcbiAgICAgIHsga2luZDogJ3NhdGVsbGl0ZScsIHg6IDE1NSwgeTogNDcwLCBtYXNzS2c6IDQyMCwgcmFkaXVzOiA2NiwgZGlzcGxheVNpemU6IDE1NCwgYW5ndWxhclZlbG9jaXR5OiAwLjAzIH0sXG4gICAgICB7IGtpbmQ6ICdjcmF0ZScsIHg6IDU2MCwgeTogMjgwLCBtYXNzS2c6IDEyMCwgcmFkaXVzOiA0MiwgZGlzcGxheVNpemU6IDg4LCBhbmd1bGFyVmVsb2NpdHk6IDAuMDggfSxcbiAgICAgIC8vIEJpZyBjb3ZlciBzYXRlbGxpdGUgaW4gdGhlIGNlbnRlci1sZWZ0XG4gICAgICB7IGtpbmQ6ICdzYXRlbGxpdGUnLCB4OiA3ODAsIHk6IDQ4NSwgbWFzc0tnOiA0MjAsIHJhZGl1czogNjYsIGRpc3BsYXlTaXplOiAxNTQsIGFuZ3VsYXJWZWxvY2l0eTogLTAuMDMgfSxcbiAgICAgIHsga2luZDogJ3dyZW5jaCcsIHg6IDEwMzAsIHk6IDMxMCwgbWFzc0tnOiAxMiwgcmFkaXVzOiAyMiwgZGlzcGxheVNpemU6IDY0LCBhbmd1bGFyVmVsb2NpdHk6IDAuNTUgfSxcbiAgICAgIC8vIFNlY29uZCBjb3ZlciBzYXRlbGxpdGUgY2VudGVyLXJpZ2h0XG4gICAgICB7IGtpbmQ6ICdzYXRlbGxpdGUnLCB4OiAxMzEwLCB5OiAzNDAsIG1hc3NLZzogNDIwLCByYWRpdXM6IDY2LCBkaXNwbGF5U2l6ZTogMTU0LCBhbmd1bGFyVmVsb2NpdHk6IDAuMDQgfSxcbiAgICAgIHsga2luZDogJ2NyYXRlJywgeDogMTUyMCwgeTogNTgwLCBtYXNzS2c6IDEyMCwgcmFkaXVzOiA0MiwgZGlzcGxheVNpemU6IDg4LCBhbmd1bGFyVmVsb2NpdHk6IC0wLjA5IH0sXG4gICAgICB7IGtpbmQ6ICd3cmVuY2gnLCB4OiAxNjIwLCB5OiAzMjAsIG1hc3NLZzogMTIsIHJhZGl1czogMjIsIGRpc3BsYXlTaXplOiA2NCwgYW5ndWxhclZlbG9jaXR5OiAtMC40IH0sXG4gICAgXSxcbiAgICBzb2xhclBhbmVsczogW1xuICAgICAge1xuICAgICAgICB4OiA1NDAsXG4gICAgICAgIHk6IDU5MCxcbiAgICAgICAgd2lkdGg6IDE4NSxcbiAgICAgICAgaGVpZ2h0OiA0NixcbiAgICAgICAgYW5nbGVEZWc6IDE4LFxuICAgICAgICBhbmd1bGFyVmVsb2NpdHk6IDAuMjIsXG4gICAgICAgIHBhdHJvbEFtcFg6IDMwLFxuICAgICAgICBwYXRyb2xBbXBZOiA0NSxcbiAgICAgICAgcGF0cm9sU3BlZWQ6IDAuOSxcbiAgICAgICAgcGF0cm9sUGhhc2U6IDAuNSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IDExMjAsXG4gICAgICAgIHk6IDU0MCxcbiAgICAgICAgd2lkdGg6IDE4NSxcbiAgICAgICAgaGVpZ2h0OiA0NixcbiAgICAgICAgYW5nbGVEZWc6IC0yOCxcbiAgICAgICAgYW5ndWxhclZlbG9jaXR5OiAtMC4yNSxcbiAgICAgICAgcGF0cm9sQW1wWDogMjUsXG4gICAgICAgIHBhdHJvbEFtcFk6IDYwLFxuICAgICAgICBwYXRyb2xTcGVlZDogMS4wLFxuICAgICAgICBwYXRyb2xQaGFzZTogMi4xLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRlYnJpczoge1xuICAgICAgZW5hYmxlZDogdHJ1ZSxcbiAgICAgIGludGVydmFsU2VjOiA5LjAsXG4gICAgICBmaXJzdFdhdmVEZWxheVNlYzogNC41LFxuICAgICAgd2FybmluZ0R1cmF0aW9uU2VjOiAyLjYsXG4gICAgICBtZXRlb3JDb3VudDogNCxcbiAgICAgIG1ldGVvclNwZWVkOiAzNzAsXG4gICAgICBkaXJlY3Rpb25zOiBbJ3RvcCcsICdyaWdodCddLFxuICAgIH0sXG4gICAgcGFyUHVzaGVzOiA1LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdMRVZFTCA0OiBPUkJJVEFMIEdBVU5UTEVUJyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBaZXJvLUcgTW9tZW50dW0nLFxuICAgIGhpbnREZXNrdG9wOiAnQ29tYmluZSBtYXNzIHBhY2tzLCBzYXRlbGxpdGUgc2xpbmdzaG90cywgYW5kIGRlYnJpcyBjb3ZlciB0byByZWFjaCB0aGUgc3RhdGlvbiBhaXJsb2NrIScsXG4gICAgaGludFRvdWNoOiAnVXNlIHNhdGVsbGl0ZXMgZm9yIHNsaW5nc2hvdHMgJiBjb3Zlciwgc3dpdGNoIG1hc3MgcGFja3MgZm9yIHByZWNpc2lvbiwgYW5kIHJlYWNoIHRoZSBhaXJsb2NrIScsXG4gICAgd29ybGRXaWR0aDogMjM2MCxcbiAgICB3b3JsZEhlaWdodDogOTIwLFxuICAgIHNwYXduOiB7IHg6IDI0MCwgeTogNjIwIH0sXG4gICAgYWlybG9jazogeyB4OiAyMTMwLCB5OiAyNjAsIHJhZGl1czogNzQgfSxcbiAgICBwcm9wczogW1xuICAgICAgeyBraW5kOiAnc2F0ZWxsaXRlJywgeDogMTQ1LCB5OiA2NjAsIG1hc3NLZzogNDIwLCByYWRpdXM6IDY2LCBkaXNwbGF5U2l6ZTogMTU0LCBhbmd1bGFyVmVsb2NpdHk6IDAuMDMgfSxcbiAgICAgIHsga2luZDogJ2NyYXRlJywgeDogNTIwLCB5OiA0MDAsIG1hc3NLZzogMTIwLCByYWRpdXM6IDQyLCBkaXNwbGF5U2l6ZTogODgsIGFuZ3VsYXJWZWxvY2l0eTogMC4xIH0sXG4gICAgICB7IGtpbmQ6ICdzYXRlbGxpdGUnLCB4OiA4NDAsIHk6IDI2NSwgbWFzc0tnOiA0MjAsIHJhZGl1czogNjYsIGRpc3BsYXlTaXplOiAxNTQsIGFuZ3VsYXJWZWxvY2l0eTogLTAuMDMgfSxcbiAgICAgIHsga2luZDogJ3dyZW5jaCcsIHg6IDEwOTAsIHk6IDQ1MCwgbWFzc0tnOiAxMiwgcmFkaXVzOiAyMiwgZGlzcGxheVNpemU6IDY0LCBhbmd1bGFyVmVsb2NpdHk6IDAuNiB9LFxuICAgICAgeyBraW5kOiAnY3JhdGUnLCB4OiAxMjUwLCB5OiA2NTAsIG1hc3NLZzogMTIwLCByYWRpdXM6IDQyLCBkaXNwbGF5U2l6ZTogODgsIGFuZ3VsYXJWZWxvY2l0eTogLTAuMDggfSxcbiAgICAgIHsga2luZDogJ3NhdGVsbGl0ZScsIHg6IDE1NDAsIHk6IDQ0MCwgbWFzc0tnOiA0MjAsIHJhZGl1czogNjYsIGRpc3BsYXlTaXplOiAxNTQsIGFuZ3VsYXJWZWxvY2l0eTogMC4wNCB9LFxuICAgICAgeyBraW5kOiAnY3JhdGUnLCB4OiAxODIwLCB5OiAyNDAsIG1hc3NLZzogMTIwLCByYWRpdXM6IDQyLCBkaXNwbGF5U2l6ZTogODgsIGFuZ3VsYXJWZWxvY2l0eTogMC4wNyB9LFxuICAgICAgeyBraW5kOiAnd3JlbmNoJywgeDogMTg4MCwgeTogNTAwLCBtYXNzS2c6IDEyLCByYWRpdXM6IDIyLCBkaXNwbGF5U2l6ZTogNjQsIGFuZ3VsYXJWZWxvY2l0eTogLTAuNSB9LFxuICAgIF0sXG4gICAgc29sYXJQYW5lbHM6IFtcbiAgICAgIHtcbiAgICAgICAgeDogNjQwLFxuICAgICAgICB5OiA2MjAsXG4gICAgICAgIHdpZHRoOiAxOTAsXG4gICAgICAgIGhlaWdodDogNDYsXG4gICAgICAgIGFuZ2xlRGVnOiAtMjQsXG4gICAgICAgIGFuZ3VsYXJWZWxvY2l0eTogMC4yOCxcbiAgICAgICAgcGF0cm9sQW1wWDogMzUsXG4gICAgICAgIHBhdHJvbEFtcFk6IDU1LFxuICAgICAgICBwYXRyb2xTcGVlZDogMS4wNSxcbiAgICAgICAgcGF0cm9sUGhhc2U6IDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB4OiAxMTgwLFxuICAgICAgICB5OiAzNTAsXG4gICAgICAgIHdpZHRoOiAxOTAsXG4gICAgICAgIGhlaWdodDogNDYsXG4gICAgICAgIGFuZ2xlRGVnOiAyMixcbiAgICAgICAgYW5ndWxhclZlbG9jaXR5OiAtMC4zMixcbiAgICAgICAgcGF0cm9sQW1wWDogNDAsXG4gICAgICAgIHBhdHJvbEFtcFk6IDY1LFxuICAgICAgICBwYXRyb2xTcGVlZDogMS4xNSxcbiAgICAgICAgcGF0cm9sUGhhc2U6IDEuNyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHg6IDE3NDAsXG4gICAgICAgIHk6IDU5MCxcbiAgICAgICAgd2lkdGg6IDE5MCxcbiAgICAgICAgaGVpZ2h0OiA0NixcbiAgICAgICAgYW5nbGVEZWc6IC0xNixcbiAgICAgICAgYW5ndWxhclZlbG9jaXR5OiAwLjI1LFxuICAgICAgICBwYXRyb2xBbXBYOiAzMCxcbiAgICAgICAgcGF0cm9sQW1wWTogNzAsXG4gICAgICAgIHBhdHJvbFNwZWVkOiAxLjEsXG4gICAgICAgIHBhdHJvbFBoYXNlOiAzLjIsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGVicmlzOiB7XG4gICAgICBlbmFibGVkOiB0cnVlLFxuICAgICAgaW50ZXJ2YWxTZWM6IDcuNSxcbiAgICAgIGZpcnN0V2F2ZURlbGF5U2VjOiAzLjUsXG4gICAgICB3YXJuaW5nRHVyYXRpb25TZWM6IDIuNSxcbiAgICAgIG1ldGVvckNvdW50OiA1LFxuICAgICAgbWV0ZW9yU3BlZWQ6IDQxMCxcbiAgICAgIGRpcmVjdGlvbnM6IFsndG9wJywgJ3JpZ2h0JywgJ3RvcCddLFxuICAgIH0sXG4gICAgcGFyUHVzaGVzOiA2LFxuICB9LFxuXTtcbiIsICJleHBvcnQgdHlwZSBNYXNzUGFja0lkID0gJ2xpZ2h0JyB8ICdzdGFuZGFyZCcgfCAnaGVhdnknO1xuXG5leHBvcnQgaW50ZXJmYWNlIE1hc3NQYWNrQ29uZmlnIHtcbiAgaWQ6IE1hc3NQYWNrSWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIHNob3J0TGFiZWw6IHN0cmluZztcbiAgbWFzc0tnOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGhleDogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgTUFTU19QQUNLUzogUmVjb3JkPE1hc3NQYWNrSWQsIE1hc3NQYWNrQ29uZmlnPiA9IHtcbiAgbGlnaHQ6IHtcbiAgICBpZDogJ2xpZ2h0JyxcbiAgICBsYWJlbDogJ0xJR0hUJyxcbiAgICBzaG9ydExhYmVsOiAnNjAga2cnLFxuICAgIG1hc3NLZzogNjAsXG4gICAgY29sb3I6IDB4MzhlOGZmLFxuICAgIGhleDogJyMzOGU4ZmYnLFxuICAgIGRlc2NyaXB0aW9uOiAnSGlnaCByZWNvaWwnLFxuICB9LFxuICBzdGFuZGFyZDoge1xuICAgIGlkOiAnc3RhbmRhcmQnLFxuICAgIGxhYmVsOiAnU1REJyxcbiAgICBzaG9ydExhYmVsOiAnMTAwIGtnJyxcbiAgICBtYXNzS2c6IDEwMCxcbiAgICBjb2xvcjogMHhmZmM4NTcsXG4gICAgaGV4OiAnI2ZmYzg1NycsXG4gICAgZGVzY3JpcHRpb246ICdCYWxhbmNlZCcsXG4gIH0sXG4gIGhlYXZ5OiB7XG4gICAgaWQ6ICdoZWF2eScsXG4gICAgbGFiZWw6ICdIRUFWWScsXG4gICAgc2hvcnRMYWJlbDogJzE4MCBrZycsXG4gICAgbWFzc0tnOiAxODAsXG4gICAgY29sb3I6IDB4ZmY3YjNhLFxuICAgIGhleDogJyNmZjdiM2EnLFxuICAgIGRlc2NyaXB0aW9uOiAnTG93IHJlY29pbCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUFTU19QQUNLX09SREVSOiBNYXNzUGFja0lkW10gPSBbJ2xpZ2h0JywgJ3N0YW5kYXJkJywgJ2hlYXZ5J107XG5cbmV4cG9ydCB0eXBlIFByb3BLaW5kID0gJ3dyZW5jaCcgfCAnY3JhdGUnIHwgJ3NhdGVsbGl0ZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgUHJvcFNwZWMge1xuICBraW5kOiBQcm9wS2luZDtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4PzogbnVtYmVyO1xuICB2eT86IG51bWJlcjtcbiAgbWFzc0tnOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBkaXNwbGF5U2l6ZTogbnVtYmVyO1xuICBhbmd1bGFyVmVsb2NpdHk/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU29sYXJQYW5lbFNwZWMge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIGFuZ2xlRGVnOiBudW1iZXI7XG4gIGFuZ3VsYXJWZWxvY2l0eTogbnVtYmVyO1xuICBkcmlmdFZ4PzogbnVtYmVyO1xuICBkcmlmdFZ5PzogbnVtYmVyO1xuICBwYXRyb2xBbXBYPzogbnVtYmVyO1xuICBwYXRyb2xBbXBZPzogbnVtYmVyO1xuICBwYXRyb2xTcGVlZD86IG51bWJlcjtcbiAgcGF0cm9sUGhhc2U/OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGVicmlzU2hvd2VyQ29uZmlnIHtcbiAgZW5hYmxlZDogYm9vbGVhbjtcbiAgaW50ZXJ2YWxTZWM6IG51bWJlcjtcbiAgZmlyc3RXYXZlRGVsYXlTZWM6IG51bWJlcjtcbiAgd2FybmluZ0R1cmF0aW9uU2VjOiBudW1iZXI7XG4gIG1ldGVvckNvdW50OiBudW1iZXI7XG4gIG1ldGVvclNwZWVkOiBudW1iZXI7XG4gIGRpcmVjdGlvbnM6IEFycmF5PCd0b3AnIHwgJ3JpZ2h0JyB8ICdsZWZ0Jz47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGV2ZWxEZWZpbml0aW9uIHtcbiAgaWQ6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgaGludERlc2t0b3A6IHN0cmluZztcbiAgaGludFRvdWNoOiBzdHJpbmc7XG4gIHdvcmxkV2lkdGg6IG51bWJlcjtcbiAgd29ybGRIZWlnaHQ6IG51bWJlcjtcbiAgc3Bhd246IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbiAgYWlybG9jazogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgcmFkaXVzOiBudW1iZXIgfTtcbiAgcHJvcHM6IFByb3BTcGVjW107XG4gIHNvbGFyUGFuZWxzOiBTb2xhclBhbmVsU3BlY1tdO1xuICBkZWJyaXM6IERlYnJpc1Nob3dlckNvbmZpZztcbiAgcGFyUHVzaGVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGh5c2ljc0JvZHkge1xuICBpZDogc3RyaW5nO1xuICBraW5kOiAnYXN0cm9uYXV0JyB8IFByb3BLaW5kO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbWFzc0tnOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBhbmd1bGFyVmVsb2NpdHk6IG51bWJlcjtcbiAgaXNUb3NzZWRXcmVuY2g/OiBib29sZWFuO1xuICBsaWZlU2VjPzogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNvbGFyUGFuZWxCb2R5IHtcbiAgaWQ6IHN0cmluZztcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGhhbGZXOiBudW1iZXI7XG4gIGhhbGZIOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGFuZ3VsYXJWZWxvY2l0eTogbnVtYmVyO1xuICBwYXRyb2xBbXBYOiBudW1iZXI7XG4gIHBhdHJvbEFtcFk6IG51bWJlcjtcbiAgcGF0cm9sU3BlZWQ6IG51bWJlcjtcbiAgcGF0cm9sUGhhc2U6IG51bWJlcjtcbiAgdGltZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIE1ldGVvcm9pZEJvZHkge1xuICBpZDogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIGFuZ2xlOiBudW1iZXI7XG4gIGFuZ3VsYXJWZWxvY2l0eTogbnVtYmVyO1xuICBhY3RpdmU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGVicmlzV2FybmluZyB7XG4gIGlkOiBzdHJpbmc7XG4gIGVkZ2U6ICd0b3AnIHwgJ3JpZ2h0JyB8ICdsZWZ0JztcbiAgd29ybGRYOiBudW1iZXI7XG4gIHdvcmxkWTogbnVtYmVyO1xuICBkaXJYOiBudW1iZXI7XG4gIGRpclk6IG51bWJlcjtcbiAgdGltZUxlZnQ6IG51bWJlcjtcbiAgdG90YWxUaW1lOiBudW1iZXI7XG4gIHNwYXduZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRm9yY2VQYWlyVmlzdWFsIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIG54OiBudW1iZXI7IC8vIHVuaXQgdmVjdG9yIGZyb20gYXN0cm9uYXV0IHRvd2FyZCBvYmplY3QgKEFjdGlvbiBkaXJlY3Rpb24pXG4gIG55OiBudW1iZXI7XG4gIGltcHVsc2U6IG51bWJlcjtcbiAgYXN0cm9EdjogbnVtYmVyO1xuICBvYmpEdjogbnVtYmVyO1xuICBvYmpMYWJlbDogc3RyaW5nO1xuICBhZ2U6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnZGVwcmVzc3VyaXppbmcnIHwgJ3ZpY3RvcnknIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IGludGVyZmFjZSBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gIHNjcmVlbjogR2FtZVNjcmVlbjtcbiAgbGV2ZWxJbmRleDogbnVtYmVyO1xuICBsZXZlbFRpdGxlOiBzdHJpbmc7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIG1heExpdmVzOiBudW1iZXI7XG4gIHB1c2hlczogbnVtYmVyO1xuICBtYXNzUGFjazogTWFzc1BhY2tJZDtcbiAgYXN0cm9uYXV0TWFzc0tnOiBudW1iZXI7XG4gIHBsYXllcjoge1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIHNwZWVkOiBudW1iZXI7XG4gIH07XG4gIGFpcmxvY2s6IHtcbiAgICB4OiBudW1iZXI7XG4gICAgeTogbnVtYmVyO1xuICAgIGRpc3RhbmNlOiBudW1iZXI7XG4gIH07XG4gIG11dGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZDtcbiAgc2V0TWFzc1BhY2socGFjazogTWFzc1BhY2tJZCk6IHZvaWQ7XG4gIHRyaWdnZXJQdXNoKGFpbVdvcmxkWDogbnVtYmVyLCBhaW1Xb3JsZFk6IG51bWJlcik6IGJvb2xlYW47XG4gIHJlc3RhcnQoKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0PzogKGtleTogc3RyaW5nKSA9PiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXQ/OiAoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpID0+IFByb21pc2U8dm9pZD47XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHM/OiAoY29uZmlnOiB1bmtub3duKSA9PiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgRGVicmlzV2FybmluZyxcbiAgRm9yY2VQYWlyVmlzdWFsLFxuICBMZXZlbERlZmluaXRpb24sXG4gIE1BU1NfUEFDS1MsXG4gIE1hc3NQYWNrSWQsXG4gIE1ldGVvcm9pZEJvZHksXG4gIFBoeXNpY3NCb2R5LFxuICBQcm9wS2luZCxcbiAgU29sYXJQYW5lbEJvZHksXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkVBQ0hfU1VSRkFDRV9ESVNUQU5DRSA9IDEzNTsgLy8gTWF4IHN1cmZhY2UtdG8tc3VyZmFjZSByZWFjaCB0byBwdXNoIG9mZiBhIGZsb2F0aW5nIG9iamVjdFxuZXhwb3J0IGNvbnN0IE1BWF9TUEVFRCA9IDUyMDtcbmV4cG9ydCBjb25zdCBUT1NTX1dSRU5DSF9NQVNTID0gMTI7XG5leHBvcnQgY29uc3QgVE9TU19DT09MRE9XTl9TRUMgPSAwLjI4O1xuXG5leHBvcnQgaW50ZXJmYWNlIFB1c2hJbXB1bHNlUmVzdWx0IHtcbiAgc3VjY2VzczogYm9vbGVhbjtcbiAgdGFyZ2V0S2luZDogUHJvcEtpbmQgfCAndG9zcyc7XG4gIGNvbnRhY3RYOiBudW1iZXI7XG4gIGNvbnRhY3RZOiBudW1iZXI7XG4gIGFjdGlvbk54OiBudW1iZXI7XG4gIGFjdGlvbk55OiBudW1iZXI7XG4gIGltcHVsc2U6IG51bWJlcjtcbiAgYXN0cm9EdjogbnVtYmVyO1xuICBvYmpEdjogbnVtYmVyO1xuICBzcGF3bmVkV3JlbmNoPzogUGh5c2ljc0JvZHk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGh5c2ljc0V2ZW50cyB7XG4gIG9uU29sYXJCb3VuY2U6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgbng6IG51bWJlciwgbnk6IG51bWJlciwgc3BlZWQ6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Qcm9wQ29sbGlzaW9uOiAoeDogbnVtYmVyLCB5OiBudW1iZXIsIGludGVuc2l0eTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkRlYnJpc1dhcm5pbmdTdGFydDogKHdhcm5pbmdzOiBEZWJyaXNXYXJuaW5nW10pID0+IHZvaWQ7XG4gIG9uTWV0ZW9ySGl0Q292ZXI6ICh4OiBudW1iZXIsIHk6IG51bWJlcikgPT4gdm9pZDtcbiAgb25NZXRlb3JIaXRBc3Ryb25hdXQ6ICh4OiBudW1iZXIsIHk6IG51bWJlciwgcmVtYWluaW5nTGl2ZXM6IG51bWJlcikgPT4gdm9pZDtcbiAgb25BaXJsb2NrUmVhY2hlZDogKCkgPT4gdm9pZDtcbn1cblxuLyoqIEltcHVsc2UgbWFnbml0dWRlIChrZyAqIHB4L3MpIGdlbmVyYXRlZCB3aGVuIHB1c2hpbmcgb2ZmIGVhY2ggb2JqZWN0IHR5cGUgKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRQdXNoSW1wdWxzZShraW5kOiBQcm9wS2luZCB8ICd0b3NzJyk6IG51bWJlciB7XG4gIHN3aXRjaCAoa2luZCkge1xuICAgIGNhc2UgJ3NhdGVsbGl0ZSc6XG4gICAgICByZXR1cm4gMjcwMDA7IC8vIEhlYXZ5IGFuY2hvciAtPiBodWdlIHJlY29pbCBvbiBhc3Ryb25hdXQsIHRpbnkgbnVkZ2Ugb24gNDIwa2cgc2F0ZWxsaXRlXG4gICAgY2FzZSAnY3JhdGUnOlxuICAgICAgcmV0dXJuIDE5MDAwOyAvLyBNZWRpdW0gY3JhdGUgLT4gYmFsYW5jZWQgYWN0aW9uLXJlYWN0aW9uIHNwbGl0XG4gICAgY2FzZSAnd3JlbmNoJzpcbiAgICAgIHJldHVybiA1NjAwOyAvLyBUaW55IGZsb2F0aW5nIHdyZW5jaCAtPiBzbWFsbCBudWRnZSBvbiBhc3Ryb25hdXQsIGZhc3QgbGF1bmNoIG9uIHdyZW5jaFxuICAgIGNhc2UgJ3Rvc3MnOlxuICAgICAgcmV0dXJuIDUyMDA7IC8vIFRvc3NlZCB0b29sLWJlbHQgd3JlbmNoIC0+IHNtYWxsIGNvcnJlY3RpdmUgbnVkZ2VcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgT3JiaXRhbFBoeXNpY3NXb3JsZCB7XG4gIHB1YmxpYyBsZXZlbDogTGV2ZWxEZWZpbml0aW9uO1xuICBwdWJsaWMgYXN0cm9uYXV0OiBQaHlzaWNzQm9keTtcbiAgcHVibGljIHByb3BzOiBQaHlzaWNzQm9keVtdID0gW107XG4gIHB1YmxpYyBzb2xhclBhbmVsczogU29sYXJQYW5lbEJvZHlbXSA9IFtdO1xuICBwdWJsaWMgbWV0ZW9yb2lkczogTWV0ZW9yb2lkQm9keVtdID0gW107XG4gIHB1YmxpYyB3YXJuaW5nczogRGVicmlzV2FybmluZ1tdID0gW107XG4gIHB1YmxpYyBmb3JjZVBhaXJzOiBGb3JjZVBhaXJWaXN1YWxbXSA9IFtdO1xuXG4gIHB1YmxpYyBtYXNzUGFjazogTWFzc1BhY2tJZCA9ICdzdGFuZGFyZCc7XG4gIHB1YmxpYyBwdXNoZXMgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSAzO1xuICBwdWJsaWMgbWF4TGl2ZXMgPSAzO1xuICBwdWJsaWMgZWxhcHNlZFNlYyA9IDA7XG4gIHB1YmxpYyBwdXNoQ29vbGRvd25TZWMgPSAwO1xuICBwdWJsaWMgaW52dWxuZXJhYmxlU2VjID0gMDtcbiAgcHVibGljIGFpcmxvY2tUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGRlYnJpc1RpbWVyU2VjID0gMDtcbiAgcHJpdmF0ZSBkZWJyaXNXYXZlSW5kZXggPSAwO1xuICBwcml2YXRlIG5leHRFbnRpdHlJZCA9IDE7XG4gIHByaXZhdGUgZXZlbnRzOiBQaHlzaWNzRXZlbnRzO1xuXG4gIGNvbnN0cnVjdG9yKGxldmVsOiBMZXZlbERlZmluaXRpb24sIGV2ZW50czogUGh5c2ljc0V2ZW50cywgaW5pdGlhbE1hc3NQYWNrOiBNYXNzUGFja0lkID0gJ3N0YW5kYXJkJykge1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmV2ZW50cyA9IGV2ZW50cztcbiAgICB0aGlzLm1hc3NQYWNrID0gaW5pdGlhbE1hc3NQYWNrO1xuXG4gICAgdGhpcy5hc3Ryb25hdXQgPSB7XG4gICAgICBpZDogJ2FzdHJvbmF1dCcsXG4gICAgICBraW5kOiAnYXN0cm9uYXV0JyxcbiAgICAgIHg6IGxldmVsLnNwYXduLngsXG4gICAgICB5OiBsZXZlbC5zcGF3bi55LFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIG1hc3NLZzogTUFTU19QQUNLU1tpbml0aWFsTWFzc1BhY2tdLm1hc3NLZyxcbiAgICAgIHJhZGl1czogMjgsXG4gICAgICBhbmdsZTogMCxcbiAgICAgIGFuZ3VsYXJWZWxvY2l0eTogMCxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBwIG9mIGxldmVsLnByb3BzKSB7XG4gICAgICB0aGlzLnByb3BzLnB1c2goe1xuICAgICAgICBpZDogYHByb3BfJHt0aGlzLm5leHRFbnRpdHlJZCsrfWAsXG4gICAgICAgIGtpbmQ6IHAua2luZCxcbiAgICAgICAgeDogcC54LFxuICAgICAgICB5OiBwLnksXG4gICAgICAgIHZ4OiBwLnZ4ID8/IDAsXG4gICAgICAgIHZ5OiBwLnZ5ID8/IDAsXG4gICAgICAgIG1hc3NLZzogcC5tYXNzS2csXG4gICAgICAgIHJhZGl1czogcC5yYWRpdXMsXG4gICAgICAgIGFuZ2xlOiBwLmtpbmQgPT09ICdzYXRlbGxpdGUnID8gKHRoaXMubmV4dEVudGl0eUlkICUgMiA9PT0gMCA/IDAuMDggOiAtMC4wOCkgOiAodGhpcy5uZXh0RW50aXR5SWQgKiAwLjcpICUgKE1hdGguUEkgKiAyKSxcbiAgICAgICAgYW5ndWxhclZlbG9jaXR5OiBwLmFuZ3VsYXJWZWxvY2l0eSA/PyAwLjA1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBzcCBvZiBsZXZlbC5zb2xhclBhbmVscykge1xuICAgICAgdGhpcy5zb2xhclBhbmVscy5wdXNoKHtcbiAgICAgICAgaWQ6IGBwYW5lbF8ke3RoaXMubmV4dEVudGl0eUlkKyt9YCxcbiAgICAgICAgYmFzZVg6IHNwLngsXG4gICAgICAgIGJhc2VZOiBzcC55LFxuICAgICAgICB4OiBzcC54LFxuICAgICAgICB5OiBzcC55LFxuICAgICAgICBoYWxmVzogc3Aud2lkdGggKiAwLjUsXG4gICAgICAgIGhhbGZIOiBzcC5oZWlnaHQgKiAwLjUsXG4gICAgICAgIGFuZ2xlOiAoc3AuYW5nbGVEZWcgKiBNYXRoLlBJKSAvIDE4MCxcbiAgICAgICAgYW5ndWxhclZlbG9jaXR5OiBzcC5hbmd1bGFyVmVsb2NpdHksXG4gICAgICAgIHBhdHJvbEFtcFg6IHNwLnBhdHJvbEFtcFggPz8gMCxcbiAgICAgICAgcGF0cm9sQW1wWTogc3AucGF0cm9sQW1wWSA/PyAwLFxuICAgICAgICBwYXRyb2xTcGVlZDogc3AucGF0cm9sU3BlZWQgPz8gMCxcbiAgICAgICAgcGF0cm9sUGhhc2U6IHNwLnBhdHJvbFBoYXNlID8/IDAsXG4gICAgICAgIHRpbWU6IDAsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmRlYnJpc1RpbWVyU2VjID0gbGV2ZWwuZGVicmlzLmVuYWJsZWQgPyBsZXZlbC5kZWJyaXMuZmlyc3RXYXZlRGVsYXlTZWMgOiA5OTk5O1xuICB9XG5cbiAgcHVibGljIHNldE1hc3NQYWNrKHBhY2s6IE1hc3NQYWNrSWQpOiB2b2lkIHtcbiAgICB0aGlzLm1hc3NQYWNrID0gcGFjaztcbiAgICB0aGlzLmFzdHJvbmF1dC5tYXNzS2cgPSBNQVNTX1BBQ0tTW3BhY2tdLm1hc3NLZztcbiAgfVxuXG4gIC8qKiBGaW5kIGJlc3QgcmVhY2hhYmxlIGZsb2F0aW5nIG9iamVjdCBhbGlnbmVkIHdpdGggYWltIHBvaW50LCBvciBudWxsIHRvIHRvc3MgYSB0b29sLWJlbHQgd3JlbmNoICovXG4gIHB1YmxpYyBmaW5kVGFyZ2V0T2JqZWN0KGFpbVdvcmxkWDogbnVtYmVyLCBhaW1Xb3JsZFk6IG51bWJlcik6IFBoeXNpY3NCb2R5IHwgbnVsbCB7XG4gICAgY29uc3QgYXggPSB0aGlzLmFzdHJvbmF1dC54O1xuICAgIGNvbnN0IGF5ID0gdGhpcy5hc3Ryb25hdXQueTtcbiAgICBjb25zdCBhaW1EeCA9IGFpbVdvcmxkWCAtIGF4O1xuICAgIGNvbnN0IGFpbUR5ID0gYWltV29ybGRZIC0gYXk7XG4gICAgY29uc3QgYWltTGVuID0gTWF0aC5oeXBvdChhaW1EeCwgYWltRHkpO1xuICAgIGNvbnN0IGFpbU54ID0gYWltTGVuID4gMSA/IGFpbUR4IC8gYWltTGVuIDogMTtcbiAgICBjb25zdCBhaW1OeSA9IGFpbUxlbiA+IDEgPyBhaW1EeSAvIGFpbUxlbiA6IDA7XG5cbiAgICBsZXQgYmVzdDogUGh5c2ljc0JvZHkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdFNjb3JlID0gLUluZmluaXR5O1xuXG4gICAgZm9yIChjb25zdCBvYmogb2YgdGhpcy5wcm9wcykge1xuICAgICAgaWYgKG9iai5pc1Rvc3NlZFdyZW5jaCkgY29udGludWU7XG4gICAgICBjb25zdCBkeCA9IG9iai54IC0gYXg7XG4gICAgICBjb25zdCBkeSA9IG9iai55IC0gYXk7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3Qgc3VyZmFjZURpc3QgPSBkaXN0IC0gdGhpcy5hc3Ryb25hdXQucmFkaXVzIC0gb2JqLnJhZGl1cztcbiAgICAgIGlmIChzdXJmYWNlRGlzdCA+IFJFQUNIX1NVUkZBQ0VfRElTVEFOQ0UpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBueCA9IGRpc3QgPiAwLjAwMSA/IGR4IC8gZGlzdCA6IDE7XG4gICAgICBjb25zdCBueSA9IGRpc3QgPiAwLjAwMSA/IGR5IC8gZGlzdCA6IDA7XG4gICAgICBjb25zdCBhbGlnbiA9IG54ICogYWltTnggKyBueSAqIGFpbU55O1xuXG4gICAgICAvLyBBbHNvIGFsbG93IGRpcmVjdCBjbGljay9ob3ZlciBvbiB0aGUgb2JqZWN0IGV2ZW4gaWYgc2xpZ2h0bHkgb2ZmLWF4aXNcbiAgICAgIGNvbnN0IHBvaW50ZXJEaXN0ID0gTWF0aC5oeXBvdChhaW1Xb3JsZFggLSBvYmoueCwgYWltV29ybGRZIC0gb2JqLnkpO1xuICAgICAgY29uc3QgZGlyZWN0SG92ZXIgPSBwb2ludGVyRGlzdCA8PSBvYmoucmFkaXVzICsgMzY7XG5cbiAgICAgIGlmIChhbGlnbiA8IDAuNDIgJiYgIWRpcmVjdEhvdmVyKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc2NvcmUgPSBhbGlnbiAqIDEyMCAtIHN1cmZhY2VEaXN0ICogMC40NSArIChkaXJlY3RIb3ZlciA/IDkwIDogMCk7XG4gICAgICBpZiAoc2NvcmUgPiBiZXN0U2NvcmUpIHtcbiAgICAgICAgYmVzdFNjb3JlID0gc2NvcmU7XG4gICAgICAgIGJlc3QgPSBvYmo7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICAvKiogRXhlY3V0ZSBhIE5ld3RvbidzIDNyZCBMYXcgcHVzaCBvZmYgYSByZWFjaGFibGUgb2JqZWN0IE9SIHRvc3MgYSB0b29sLWJlbHQgd3JlbmNoICovXG4gIHB1YmxpYyBwZXJmb3JtUHVzaChhaW1Xb3JsZFg6IG51bWJlciwgYWltV29ybGRZOiBudW1iZXIpOiBQdXNoSW1wdWxzZVJlc3VsdCB7XG4gICAgaWYgKHRoaXMucHVzaENvb2xkb3duU2VjID4gMCB8fCB0aGlzLmFpcmxvY2tUcmlnZ2VyZWQpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN1Y2Nlc3M6IGZhbHNlLFxuICAgICAgICB0YXJnZXRLaW5kOiAndG9zcycsXG4gICAgICAgIGNvbnRhY3RYOiB0aGlzLmFzdHJvbmF1dC54LFxuICAgICAgICBjb250YWN0WTogdGhpcy5hc3Ryb25hdXQueSxcbiAgICAgICAgYWN0aW9uTng6IDEsXG4gICAgICAgIGFjdGlvbk55OiAwLFxuICAgICAgICBpbXB1bHNlOiAwLFxuICAgICAgICBhc3Ryb0R2OiAwLFxuICAgICAgICBvYmpEdjogMCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5maW5kVGFyZ2V0T2JqZWN0KGFpbVdvcmxkWCwgYWltV29ybGRZKTtcbiAgICB0aGlzLnB1c2hDb29sZG93blNlYyA9IFRPU1NfQ09PTERPV05fU0VDO1xuICAgIHRoaXMucHVzaGVzKys7XG5cbiAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5raW5kICE9PSAnYXN0cm9uYXV0Jykge1xuICAgICAgY29uc3QgdGFyZ2V0S2luZCA9IHRhcmdldC5raW5kO1xuICAgICAgY29uc3QgZHggPSB0YXJnZXQueCAtIHRoaXMuYXN0cm9uYXV0Lng7XG4gICAgICBjb25zdCBkeSA9IHRhcmdldC55IC0gdGhpcy5hc3Ryb25hdXQueTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLm1heCgxLCBNYXRoLmh5cG90KGR4LCBkeSkpO1xuICAgICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7IC8vIEFjdGlvbiBkaXJlY3Rpb246IGFzdHJvbmF1dCBwdXNoZXMgb2JqZWN0IGFsb25nICtuXG4gICAgICBjb25zdCBueSA9IGR5IC8gZGlzdDtcblxuICAgICAgY29uc3QgSiA9IGdldFB1c2hJbXB1bHNlKHRhcmdldEtpbmQpO1xuICAgICAgY29uc3QgYXN0cm9EdiA9IEogLyB0aGlzLmFzdHJvbmF1dC5tYXNzS2c7XG4gICAgICBjb25zdCBvYmpEdiA9IEogLyB0YXJnZXQubWFzc0tnO1xuXG4gICAgICAvLyBOZXd0b24ncyAzcmQgTGF3OiBFcXVhbCBhbmQgb3Bwb3NpdGUgaW1wdWxzZSFcbiAgICAgIHRoaXMuYXN0cm9uYXV0LnZ4IC09IG54ICogYXN0cm9EdjtcbiAgICAgIHRoaXMuYXN0cm9uYXV0LnZ5IC09IG55ICogYXN0cm9EdjtcbiAgICAgIHRhcmdldC52eCArPSBueCAqIG9iakR2O1xuICAgICAgdGFyZ2V0LnZ5ICs9IG55ICogb2JqRHY7XG4gICAgICB0YXJnZXQuYW5ndWxhclZlbG9jaXR5ICs9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqICh0YXJnZXRLaW5kID09PSAnd3JlbmNoJyA/IDQuNSA6IDEuMik7XG5cbiAgICAgIHRoaXMuY2xhbXBWZWxvY2l0eSh0aGlzLmFzdHJvbmF1dCk7XG4gICAgICB0aGlzLmNsYW1wVmVsb2NpdHkodGFyZ2V0KTtcblxuICAgICAgY29uc3QgY29udGFjdFggPSB0aGlzLmFzdHJvbmF1dC54ICsgbnggKiAodGhpcy5hc3Ryb25hdXQucmFkaXVzICsgTWF0aC5tYXgoOCwgKGRpc3QgLSB0aGlzLmFzdHJvbmF1dC5yYWRpdXMgLSB0YXJnZXQucmFkaXVzKSAqIDAuNSkpO1xuICAgICAgY29uc3QgY29udGFjdFkgPSB0aGlzLmFzdHJvbmF1dC55ICsgbnkgKiAodGhpcy5hc3Ryb25hdXQucmFkaXVzICsgTWF0aC5tYXgoOCwgKGRpc3QgLSB0aGlzLmFzdHJvbmF1dC5yYWRpdXMgLSB0YXJnZXQucmFkaXVzKSAqIDAuNSkpO1xuXG4gICAgICBjb25zdCBsYWJlbCA9IHRhcmdldEtpbmQgPT09ICdzYXRlbGxpdGUnID8gJ1NBVEVMTElURSA0MjBrZycgOiB0YXJnZXRLaW5kID09PSAnY3JhdGUnID8gJ0NSQVRFIDEyMGtnJyA6ICdXUkVOQ0ggMTJrZyc7XG4gICAgICB0aGlzLmZvcmNlUGFpcnMucHVzaCh7XG4gICAgICAgIHg6IGNvbnRhY3RYLFxuICAgICAgICB5OiBjb250YWN0WSxcbiAgICAgICAgbngsXG4gICAgICAgIG55LFxuICAgICAgICBpbXB1bHNlOiBKLFxuICAgICAgICBhc3Ryb0R2LFxuICAgICAgICBvYmpEdixcbiAgICAgICAgb2JqTGFiZWw6IGxhYmVsLFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAxLjE1LFxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN1Y2Nlc3M6IHRydWUsXG4gICAgICAgIHRhcmdldEtpbmQsXG4gICAgICAgIGNvbnRhY3RYLFxuICAgICAgICBjb250YWN0WSxcbiAgICAgICAgYWN0aW9uTng6IG54LFxuICAgICAgICBhY3Rpb25OeTogbnksXG4gICAgICAgIGltcHVsc2U6IEosXG4gICAgICAgIGFzdHJvRHYsXG4gICAgICAgIG9iakR2LFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBObyBvYmplY3QgaW4gcmVhY2ggYWxvbmcgYWltIGRpcmVjdGlvbiAtPiB0b3NzIGEgdGlueSBzcGFyZSB3cmVuY2ggZnJvbSB0aGUgdG9vbCBiZWx0IVxuICAgIGNvbnN0IGR4ID0gYWltV29ybGRYIC0gdGhpcy5hc3Ryb25hdXQueDtcbiAgICBjb25zdCBkeSA9IGFpbVdvcmxkWSAtIHRoaXMuYXN0cm9uYXV0Lnk7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICBjb25zdCBueCA9IGRpc3QgPiAxID8gZHggLyBkaXN0IDogMTtcbiAgICBjb25zdCBueSA9IGRpc3QgPiAxID8gZHkgLyBkaXN0IDogMDtcblxuICAgIGNvbnN0IEogPSBnZXRQdXNoSW1wdWxzZSgndG9zcycpO1xuICAgIGNvbnN0IGFzdHJvRHYgPSBKIC8gdGhpcy5hc3Ryb25hdXQubWFzc0tnO1xuICAgIGNvbnN0IHdyZW5jaER2ID0gSiAvIFRPU1NfV1JFTkNIX01BU1M7XG5cbiAgICB0aGlzLmFzdHJvbmF1dC52eCAtPSBueCAqIGFzdHJvRHY7XG4gICAgdGhpcy5hc3Ryb25hdXQudnkgLT0gbnkgKiBhc3Ryb0R2O1xuICAgIHRoaXMuY2xhbXBWZWxvY2l0eSh0aGlzLmFzdHJvbmF1dCk7XG5cbiAgICBjb25zdCBjb250YWN0WCA9IHRoaXMuYXN0cm9uYXV0LnggKyBueCAqICh0aGlzLmFzdHJvbmF1dC5yYWRpdXMgKyAxNCk7XG4gICAgY29uc3QgY29udGFjdFkgPSB0aGlzLmFzdHJvbmF1dC55ICsgbnkgKiAodGhpcy5hc3Ryb25hdXQucmFkaXVzICsgMTQpO1xuXG4gICAgY29uc3QgdG9zc2VkOiBQaHlzaWNzQm9keSA9IHtcbiAgICAgIGlkOiBgdG9zc2VkXyR7dGhpcy5uZXh0RW50aXR5SWQrK31gLFxuICAgICAga2luZDogJ3dyZW5jaCcsXG4gICAgICB4OiBjb250YWN0WCxcbiAgICAgIHk6IGNvbnRhY3RZLFxuICAgICAgdng6IHRoaXMuYXN0cm9uYXV0LnZ4ICsgbnggKiB3cmVuY2hEdixcbiAgICAgIHZ5OiB0aGlzLmFzdHJvbmF1dC52eSArIG55ICogd3JlbmNoRHYsXG4gICAgICBtYXNzS2c6IFRPU1NfV1JFTkNIX01BU1MsXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgYW5nbGU6IE1hdGguYXRhbjIobnksIG54KSxcbiAgICAgIGFuZ3VsYXJWZWxvY2l0eTogOS41LFxuICAgICAgaXNUb3NzZWRXcmVuY2g6IHRydWUsXG4gICAgICBsaWZlU2VjOiA0LjAsXG4gICAgfTtcbiAgICB0aGlzLnByb3BzLnB1c2godG9zc2VkKTtcblxuICAgIHRoaXMuZm9yY2VQYWlycy5wdXNoKHtcbiAgICAgIHg6IGNvbnRhY3RYLFxuICAgICAgeTogY29udGFjdFksXG4gICAgICBueCxcbiAgICAgIG55LFxuICAgICAgaW1wdWxzZTogSixcbiAgICAgIGFzdHJvRHYsXG4gICAgICBvYmpEdjogd3JlbmNoRHYsXG4gICAgICBvYmpMYWJlbDogJ1dSRU5DSCAxMmtnJyxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAxLjAsXG4gICAgfSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgc3VjY2VzczogdHJ1ZSxcbiAgICAgIHRhcmdldEtpbmQ6ICd0b3NzJyxcbiAgICAgIGNvbnRhY3RYLFxuICAgICAgY29udGFjdFksXG4gICAgICBhY3Rpb25OeDogbngsXG4gICAgICBhY3Rpb25OeTogbnksXG4gICAgICBpbXB1bHNlOiBKLFxuICAgICAgYXN0cm9EdixcbiAgICAgIG9iakR2OiB3cmVuY2hEdixcbiAgICAgIHNwYXduZWRXcmVuY2g6IHRvc3NlZCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdDtcbiAgICBpZiAodGhpcy5wdXNoQ29vbGRvd25TZWMgPiAwKSB0aGlzLnB1c2hDb29sZG93blNlYyA9IE1hdGgubWF4KDAsIHRoaXMucHVzaENvb2xkb3duU2VjIC0gZHQpO1xuICAgIGlmICh0aGlzLmludnVsbmVyYWJsZVNlYyA+IDApIHRoaXMuaW52dWxuZXJhYmxlU2VjID0gTWF0aC5tYXgoMCwgdGhpcy5pbnZ1bG5lcmFibGVTZWMgLSBkdCk7XG5cbiAgICAvLyBVcGRhdGUgZm9yY2UgcGFpciB2aXN1YWxzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZm9yY2VQYWlycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5mb3JjZVBhaXJzW2ldLmFnZSArPSBkdDtcbiAgICAgIGlmICh0aGlzLmZvcmNlUGFpcnNbaV0uYWdlID49IHRoaXMuZm9yY2VQYWlyc1tpXS5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLmZvcmNlUGFpcnMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkcmlmdGluZyBzb2xhciBwYW5lbHNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc29sYXJQYW5lbHMpIHtcbiAgICAgIHNwLnRpbWUgKz0gZHQ7XG4gICAgICBzcC5hbmdsZSArPSBzcC5hbmd1bGFyVmVsb2NpdHkgKiBkdDtcbiAgICAgIHNwLnggPSBzcC5iYXNlWCArIE1hdGguc2luKHNwLnRpbWUgKiBzcC5wYXRyb2xTcGVlZCArIHNwLnBhdHJvbFBoYXNlKSAqIHNwLnBhdHJvbEFtcFg7XG4gICAgICBzcC55ID0gc3AuYmFzZVkgKyBNYXRoLmNvcyhzcC50aW1lICogc3AucGF0cm9sU3BlZWQgKyBzcC5wYXRyb2xQaGFzZSkgKiBzcC5wYXRyb2xBbXBZO1xuICAgIH1cblxuICAgIC8vIEludGVncmF0ZSBhc3Ryb25hdXQgJiBwcm9wc1xuICAgIGNvbnN0IGJvZGllczogUGh5c2ljc0JvZHlbXSA9IFt0aGlzLmFzdHJvbmF1dCwgLi4udGhpcy5wcm9wc107XG4gICAgZm9yIChjb25zdCBiIG9mIGJvZGllcykge1xuICAgICAgYi54ICs9IGIudnggKiBkdDtcbiAgICAgIGIueSArPSBiLnZ5ICogZHQ7XG4gICAgICAvLyBNaWNybyB6ZXJvLWcgc3BhY2UtZHJhZyBzbyB0aW55IGRyaWZ0cyBmZWVsIGNvbnRyb2xsYWJsZSB3aXRob3V0IHZpb2xhdGluZyBtb21lbnR1bVxuICAgICAgY29uc3QgZGFtcCA9IE1hdGgucG93KDAuOTk4NSwgZHQgKiA2MCk7XG4gICAgICBiLnZ4ICo9IGRhbXA7XG4gICAgICBiLnZ5ICo9IGRhbXA7XG4gICAgICBiLmFuZ2xlICs9IGIuYW5ndWxhclZlbG9jaXR5ICogZHQ7XG5cbiAgICAgIGlmIChiLmlzVG9zc2VkV3JlbmNoICYmIGIubGlmZVNlYyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGIubGlmZVNlYyAtPSBkdDtcbiAgICAgIH1cblxuICAgICAgLy8gV29ybGQgb3JiaXRhbCB0ZXRoZXIgYm91bmRhcnkgY3VzaGlvblxuICAgICAgY29uc3QgbWFyZ2luID0gYi5yYWRpdXMgKyAxODtcbiAgICAgIGlmIChiLnggPCBtYXJnaW4pIHtcbiAgICAgICAgYi54ID0gbWFyZ2luO1xuICAgICAgICBpZiAoYi52eCA8IDApIGIudnggPSAtYi52eCAqIDAuNzI7XG4gICAgICB9IGVsc2UgaWYgKGIueCA+IHRoaXMubGV2ZWwud29ybGRXaWR0aCAtIG1hcmdpbikge1xuICAgICAgICBiLnggPSB0aGlzLmxldmVsLndvcmxkV2lkdGggLSBtYXJnaW47XG4gICAgICAgIGlmIChiLnZ4ID4gMCkgYi52eCA9IC1iLnZ4ICogMC43MjtcbiAgICAgIH1cbiAgICAgIGlmIChiLnkgPCBtYXJnaW4pIHtcbiAgICAgICAgYi55ID0gbWFyZ2luO1xuICAgICAgICBpZiAoYi52eSA8IDApIGIudnkgPSAtYi52eSAqIDAuNzI7XG4gICAgICB9IGVsc2UgaWYgKGIueSA+IHRoaXMubGV2ZWwud29ybGRIZWlnaHQgLSBtYXJnaW4pIHtcbiAgICAgICAgYi55ID0gdGhpcy5sZXZlbC53b3JsZEhlaWdodCAtIG1hcmdpbjtcbiAgICAgICAgaWYgKGIudnkgPiAwKSBiLnZ5ID0gLWIudnkgKiAwLjcyO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJlbW92ZSBleHBpcmVkIHRvc3NlZCB3cmVuY2hlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnByb3BzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wcm9wc1tpXTtcbiAgICAgIGlmIChwLmlzVG9zc2VkV3JlbmNoICYmIChwLmxpZmVTZWMgPz8gMCkgPD0gMCkge1xuICAgICAgICB0aGlzLnByb3BzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaXJjbGUtY2lyY2xlIGVsYXN0aWMgY29sbGlzaW9ucyAobW9tZW50dW0gY29uc2VydmVkISlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJvZGllcy5sZW5ndGg7IGkrKykge1xuICAgICAgZm9yIChsZXQgaiA9IGkgKyAxOyBqIDwgYm9kaWVzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBib2RpZXNbaV07XG4gICAgICAgIGNvbnN0IGIgPSBib2RpZXNbal07XG4gICAgICAgIGlmIChhLmlzVG9zc2VkV3JlbmNoIHx8IGIuaXNUb3NzZWRXcmVuY2gpIGNvbnRpbnVlO1xuICAgICAgICB0aGlzLnJlc29sdmVDaXJjbGVDb2xsaXNpb24oYSwgYik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU29sYXIgcGFuZWwgT0JCIHJpY29jaGV0IGNvbGxpc2lvbnNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc29sYXJQYW5lbHMpIHtcbiAgICAgIHRoaXMucmVzb2x2ZVNvbGFyUGFuZWxDb2xsaXNpb24odGhpcy5hc3Ryb25hdXQsIHNwLCB0cnVlKTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICAgIGlmICghcC5pc1Rvc3NlZFdyZW5jaCkge1xuICAgICAgICAgIHRoaXMucmVzb2x2ZVNvbGFyUGFuZWxDb2xsaXNpb24ocCwgc3AsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERlYnJpcyBzaG93ZXJzXG4gICAgaWYgKHRoaXMubGV2ZWwuZGVicmlzLmVuYWJsZWQgJiYgIXRoaXMuYWlybG9ja1RyaWdnZXJlZCkge1xuICAgICAgdGhpcy51cGRhdGVEZWJyaXMoZHQpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGFpcmxvY2sgZ29hbFxuICAgIGlmICghdGhpcy5haXJsb2NrVHJpZ2dlcmVkKSB7XG4gICAgICBjb25zdCBkaXN0VG9BaXJsb2NrID0gTWF0aC5oeXBvdChcbiAgICAgICAgdGhpcy5hc3Ryb25hdXQueCAtIHRoaXMubGV2ZWwuYWlybG9jay54LFxuICAgICAgICB0aGlzLmFzdHJvbmF1dC55IC0gdGhpcy5sZXZlbC5haXJsb2NrLnlcbiAgICAgICk7XG4gICAgICBpZiAoZGlzdFRvQWlybG9jayA8PSB0aGlzLmxldmVsLmFpcmxvY2sucmFkaXVzICsgdGhpcy5hc3Ryb25hdXQucmFkaXVzICogMC41NSkge1xuICAgICAgICB0aGlzLmFpcmxvY2tUcmlnZ2VyZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmV2ZW50cy5vbkFpcmxvY2tSZWFjaGVkKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlQ2lyY2xlQ29sbGlzaW9uKGE6IFBoeXNpY3NCb2R5LCBiOiBQaHlzaWNzQm9keSk6IHZvaWQge1xuICAgIGNvbnN0IGR4ID0gYi54IC0gYS54O1xuICAgIGNvbnN0IGR5ID0gYi55IC0gYS55O1xuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgY29uc3QgbWluRGlzdCA9IGEucmFkaXVzICsgYi5yYWRpdXM7XG4gICAgaWYgKGRpc3QgPD0gMC4wMDAxIHx8IGRpc3QgPj0gbWluRGlzdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbnggPSBkeCAvIGRpc3Q7XG4gICAgY29uc3QgbnkgPSBkeSAvIGRpc3Q7XG4gICAgY29uc3Qgb3ZlcmxhcCA9IG1pbkRpc3QgLSBkaXN0O1xuXG4gICAgY29uc3QgaW52TWEgPSAxIC8gYS5tYXNzS2c7XG4gICAgY29uc3QgaW52TWIgPSAxIC8gYi5tYXNzS2c7XG4gICAgY29uc3QgaW52U3VtID0gaW52TWEgKyBpbnZNYjtcblxuICAgIC8vIFBvc2l0aW9uYWwgc2VwYXJhdGlvbiB3ZWlnaHRlZCBieSBpbnZlcnNlIG1hc3NcbiAgICBhLnggLT0gbnggKiBvdmVybGFwICogKGludk1hIC8gaW52U3VtKTtcbiAgICBhLnkgLT0gbnkgKiBvdmVybGFwICogKGludk1hIC8gaW52U3VtKTtcbiAgICBiLnggKz0gbnggKiBvdmVybGFwICogKGludk1iIC8gaW52U3VtKTtcbiAgICBiLnkgKz0gbnkgKiBvdmVybGFwICogKGludk1iIC8gaW52U3VtKTtcblxuICAgIGNvbnN0IHJ2eCA9IGIudnggLSBhLnZ4O1xuICAgIGNvbnN0IHJ2eSA9IGIudnkgLSBhLnZ5O1xuICAgIGNvbnN0IHZlbEFsb25nTm9ybWFsID0gcnZ4ICogbnggKyBydnkgKiBueTtcbiAgICBpZiAodmVsQWxvbmdOb3JtYWwgPiAwKSByZXR1cm47XG5cbiAgICBjb25zdCByZXN0aXR1dGlvbiA9IDAuNzI7XG4gICAgY29uc3QgaiA9ICgtKDEgKyByZXN0aXR1dGlvbikgKiB2ZWxBbG9uZ05vcm1hbCkgLyBpbnZTdW07XG4gICAgYS52eCAtPSBqICogaW52TWEgKiBueDtcbiAgICBhLnZ5IC09IGogKiBpbnZNYSAqIG55O1xuICAgIGIudnggKz0gaiAqIGludk1iICogbng7XG4gICAgYi52eSArPSBqICogaW52TWIgKiBueTtcblxuICAgIGNvbnN0IGltcGFjdFNwZWVkID0gTWF0aC5hYnModmVsQWxvbmdOb3JtYWwpO1xuICAgIGlmIChpbXBhY3RTcGVlZCA+IDQ1KSB7XG4gICAgICB0aGlzLmV2ZW50cy5vblByb3BDb2xsaXNpb24oYS54ICsgbnggKiBhLnJhZGl1cywgYS55ICsgbnkgKiBhLnJhZGl1cywgTWF0aC5taW4oMSwgaW1wYWN0U3BlZWQgLyAyNjApKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVTb2xhclBhbmVsQ29sbGlzaW9uKGJvZHk6IFBoeXNpY3NCb2R5LCBwYW5lbDogU29sYXJQYW5lbEJvZHksIGlzQXN0cm9uYXV0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3MoLXBhbmVsLmFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbigtcGFuZWwuYW5nbGUpO1xuICAgIGNvbnN0IHJlbFggPSBib2R5LnggLSBwYW5lbC54O1xuICAgIGNvbnN0IHJlbFkgPSBib2R5LnkgLSBwYW5lbC55O1xuXG4gICAgY29uc3QgbG9jYWxYID0gcmVsWCAqIGNvcyAtIHJlbFkgKiBzaW47XG4gICAgY29uc3QgbG9jYWxZID0gcmVsWCAqIHNpbiArIHJlbFkgKiBjb3M7XG5cbiAgICBjb25zdCBjbGFtcGVkWCA9IE1hdGgubWF4KC1wYW5lbC5oYWxmVywgTWF0aC5taW4ocGFuZWwuaGFsZlcsIGxvY2FsWCkpO1xuICAgIGNvbnN0IGNsYW1wZWRZID0gTWF0aC5tYXgoLXBhbmVsLmhhbGZILCBNYXRoLm1pbihwYW5lbC5oYWxmSCwgbG9jYWxZKSk7XG5cbiAgICBjb25zdCBkaWZmWCA9IGxvY2FsWCAtIGNsYW1wZWRYO1xuICAgIGNvbnN0IGRpZmZZID0gbG9jYWxZIC0gY2xhbXBlZFk7XG4gICAgY29uc3QgZGlzdFNxID0gZGlmZlggKiBkaWZmWCArIGRpZmZZICogZGlmZlk7XG4gICAgaWYgKGRpc3RTcSA+PSBib2R5LnJhZGl1cyAqIGJvZHkucmFkaXVzKSByZXR1cm47XG5cbiAgICBsZXQgbG9jYWxOeCA9IDA7XG4gICAgbGV0IGxvY2FsTnkgPSAwO1xuICAgIGxldCBwZW5ldHJhdGlvbiA9IDA7XG5cbiAgICBpZiAoZGlzdFNxID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5zcXJ0KGRpc3RTcSk7XG4gICAgICBsb2NhbE54ID0gZGlmZlggLyBkaXN0O1xuICAgICAgbG9jYWxOeSA9IGRpZmZZIC8gZGlzdDtcbiAgICAgIHBlbmV0cmF0aW9uID0gYm9keS5yYWRpdXMgLSBkaXN0O1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDZW50ZXIgaXMgaW5zaWRlIGJveDsgcHVzaCBvdXQgYWxvbmcgc2hvcnRlc3QgYXhpc1xuICAgICAgY29uc3Qgb3ZlcmxhcFggPSBwYW5lbC5oYWxmVyAtIE1hdGguYWJzKGxvY2FsWCk7XG4gICAgICBjb25zdCBvdmVybGFwWSA9IHBhbmVsLmhhbGZIIC0gTWF0aC5hYnMobG9jYWxZKTtcbiAgICAgIGlmIChvdmVybGFwWCA8IG92ZXJsYXBZKSB7XG4gICAgICAgIGxvY2FsTnggPSBsb2NhbFggPj0gMCA/IDEgOiAtMTtcbiAgICAgICAgcGVuZXRyYXRpb24gPSBvdmVybGFwWCArIGJvZHkucmFkaXVzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbG9jYWxOeSA9IGxvY2FsWSA+PSAwID8gMSA6IC0xO1xuICAgICAgICBwZW5ldHJhdGlvbiA9IG92ZXJsYXBZICsgYm9keS5yYWRpdXM7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVHJhbnNmb3JtIG5vcm1hbCBiYWNrIHRvIHdvcmxkIHNwYWNlXG4gICAgY29uc3Qgd0NvcyA9IE1hdGguY29zKHBhbmVsLmFuZ2xlKTtcbiAgICBjb25zdCB3U2luID0gTWF0aC5zaW4ocGFuZWwuYW5nbGUpO1xuICAgIGNvbnN0IG54ID0gbG9jYWxOeCAqIHdDb3MgLSBsb2NhbE55ICogd1NpbjtcbiAgICBjb25zdCBueSA9IGxvY2FsTnggKiB3U2luICsgbG9jYWxOeSAqIHdDb3M7XG5cbiAgICBib2R5LnggKz0gbnggKiAocGVuZXRyYXRpb24gKyAxLjUpO1xuICAgIGJvZHkueSArPSBueSAqIChwZW5ldHJhdGlvbiArIDEuNSk7XG5cbiAgICBjb25zdCB2biA9IGJvZHkudnggKiBueCArIGJvZHkudnkgKiBueTtcbiAgICBpZiAodm4gPCAwKSB7XG4gICAgICAvLyBIaWdoLWVuZXJneSBib3VuY3kgcmljb2NoZXQgb2ZmIHNvbGFyIHBhbmVsIVxuICAgICAgY29uc3QgYm91bmNlRmFjdG9yID0gaXNBc3Ryb25hdXQgPyAxLjMyIDogMS4wNTtcbiAgICAgIGNvbnN0IG1pbktpY2sgPSBpc0FzdHJvbmF1dCA/IDE4NSA6IDgwO1xuICAgICAgY29uc3QgaW1wdWxzZVNwZWVkID0gTWF0aC5tYXgobWluS2ljaywgLXZuICogKDEgKyBib3VuY2VGYWN0b3IpKTtcbiAgICAgIC8vIEFkZCBzbGlnaHQgdW5wcmVkaWN0YWJsZSBhbmd1bGFyIGRlZmxlY3Rpb24gZnJvbSBwYW5lbCByb3RhdGlvblxuICAgICAgY29uc3QgdGFuZ2VudFggPSAtbnk7XG4gICAgICBjb25zdCB0YW5nZW50WSA9IG54O1xuICAgICAgY29uc3Qgc3BpbktpY2sgPSBwYW5lbC5hbmd1bGFyVmVsb2NpdHkgKiAxMTA7XG4gICAgICBib2R5LnZ4ICs9IG54ICogaW1wdWxzZVNwZWVkICsgdGFuZ2VudFggKiBzcGluS2ljaztcbiAgICAgIGJvZHkudnkgKz0gbnkgKiBpbXB1bHNlU3BlZWQgKyB0YW5nZW50WSAqIHNwaW5LaWNrO1xuICAgICAgdGhpcy5jbGFtcFZlbG9jaXR5KGJvZHkpO1xuXG4gICAgICBpZiAoaXNBc3Ryb25hdXQpIHtcbiAgICAgICAgdGhpcy5ldmVudHMub25Tb2xhckJvdW5jZShib2R5LnggLSBueCAqIGJvZHkucmFkaXVzLCBib2R5LnkgLSBueSAqIGJvZHkucmFkaXVzLCBueCwgbnksIGltcHVsc2VTcGVlZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZWJyaXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IHRoaXMubGV2ZWwuZGVicmlzO1xuICAgIHRoaXMuZGVicmlzVGltZXJTZWMgLT0gZHQ7XG5cbiAgICBpZiAodGhpcy5kZWJyaXNUaW1lclNlYyA8PSAwKSB7XG4gICAgICB0aGlzLmRlYnJpc1RpbWVyU2VjID0gY2ZnLmludGVydmFsU2VjO1xuICAgICAgY29uc3QgZWRnZSA9IGNmZy5kaXJlY3Rpb25zW3RoaXMuZGVicmlzV2F2ZUluZGV4ICUgY2ZnLmRpcmVjdGlvbnMubGVuZ3RoXTtcbiAgICAgIHRoaXMuZGVicmlzV2F2ZUluZGV4Kys7XG5cbiAgICAgIGNvbnN0IG5ld1dhcm5pbmdzOiBEZWJyaXNXYXJuaW5nW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY2ZnLm1ldGVvckNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgZnJhYyA9IChpICsgMC41KSAvIGNmZy5tZXRlb3JDb3VudDtcbiAgICAgICAgbGV0IHdvcmxkWCA9IDA7XG4gICAgICAgIGxldCB3b3JsZFkgPSAwO1xuICAgICAgICBsZXQgZGlyWCA9IDA7XG4gICAgICAgIGxldCBkaXJZID0gMTtcblxuICAgICAgICBpZiAoZWRnZSA9PT0gJ3RvcCcpIHtcbiAgICAgICAgICB3b3JsZFggPSAyODAgKyBmcmFjICogKHRoaXMubGV2ZWwud29ybGRXaWR0aCAtIDUyMCkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MDtcbiAgICAgICAgICB3b3JsZFkgPSAxNjtcbiAgICAgICAgICBkaXJYID0gLTAuMTggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjE0O1xuICAgICAgICAgIGRpclkgPSAxO1xuICAgICAgICB9IGVsc2UgaWYgKGVkZ2UgPT09ICdyaWdodCcpIHtcbiAgICAgICAgICB3b3JsZFggPSB0aGlzLmxldmVsLndvcmxkV2lkdGggLSAxNjtcbiAgICAgICAgICB3b3JsZFkgPSAxNDAgKyBmcmFjICogKHRoaXMubGV2ZWwud29ybGRIZWlnaHQgLSAyODApICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjA7XG4gICAgICAgICAgZGlyWCA9IC0xO1xuICAgICAgICAgIGRpclkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIyO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHdvcmxkWCA9IDE2O1xuICAgICAgICAgIHdvcmxkWSA9IDE0MCArIGZyYWMgKiAodGhpcy5sZXZlbC53b3JsZEhlaWdodCAtIDI4MCkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2MDtcbiAgICAgICAgICBkaXJYID0gMTtcbiAgICAgICAgICBkaXJZID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZGlyWCwgZGlyWSk7XG4gICAgICAgIG5ld1dhcm5pbmdzLnB1c2goe1xuICAgICAgICAgIGlkOiBgd2Fybl8ke3RoaXMubmV4dEVudGl0eUlkKyt9YCxcbiAgICAgICAgICBlZGdlLFxuICAgICAgICAgIHdvcmxkWCxcbiAgICAgICAgICB3b3JsZFksXG4gICAgICAgICAgZGlyWDogZGlyWCAvIGxlbixcbiAgICAgICAgICBkaXJZOiBkaXJZIC8gbGVuLFxuICAgICAgICAgIHRpbWVMZWZ0OiBjZmcud2FybmluZ0R1cmF0aW9uU2VjLFxuICAgICAgICAgIHRvdGFsVGltZTogY2ZnLndhcm5pbmdEdXJhdGlvblNlYyxcbiAgICAgICAgICBzcGF3bmVkOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMud2FybmluZ3MucHVzaCguLi5uZXdXYXJuaW5ncyk7XG4gICAgICB0aGlzLmV2ZW50cy5vbkRlYnJpc1dhcm5pbmdTdGFydChuZXdXYXJuaW5ncyk7XG4gICAgfVxuXG4gICAgLy8gQ291bnRkb3duIHdhcm5pbmdzIGFuZCBzcGF3biBtZXRlb3JvaWRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2FybmluZ3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLndhcm5pbmdzW2ldO1xuICAgICAgdy50aW1lTGVmdCAtPSBkdDtcbiAgICAgIGlmICh3LnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy5tZXRlb3JvaWRzLnB1c2goe1xuICAgICAgICAgIGlkOiBgbWV0ZW9yXyR7dGhpcy5uZXh0RW50aXR5SWQrK31gLFxuICAgICAgICAgIHg6IHcud29ybGRYIC0gdy5kaXJYICogMzYsXG4gICAgICAgICAgeTogdy53b3JsZFkgLSB3LmRpclkgKiAzNixcbiAgICAgICAgICB2eDogdy5kaXJYICogY2ZnLm1ldGVvclNwZWVkLFxuICAgICAgICAgIHZ5OiB3LmRpclkgKiBjZmcubWV0ZW9yU3BlZWQsXG4gICAgICAgICAgcmFkaXVzOiAxNyxcbiAgICAgICAgICBhbmdsZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgIGFuZ3VsYXJWZWxvY2l0eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNyxcbiAgICAgICAgICBhY3RpdmU6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLndhcm5pbmdzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNb3ZlIG1ldGVvcm9pZHMgJiBjaGVjayBjb2xsaXNpb25zIHdpdGggY292ZXIgKHNhdGVsbGl0ZXMvY3JhdGVzKSBhbmQgYXN0cm9uYXV0XG4gICAgZm9yIChsZXQgaSA9IHRoaXMubWV0ZW9yb2lkcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgbSA9IHRoaXMubWV0ZW9yb2lkc1tpXTtcbiAgICAgIG0ueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnkgKz0gbS52eSAqIGR0O1xuICAgICAgbS5hbmdsZSArPSBtLmFuZ3VsYXJWZWxvY2l0eSAqIGR0O1xuXG4gICAgICBpZiAoXG4gICAgICAgIG0ueCA8IC0xMjAgfHxcbiAgICAgICAgbS54ID4gdGhpcy5sZXZlbC53b3JsZFdpZHRoICsgMTIwIHx8XG4gICAgICAgIG0ueSA8IC0xMjAgfHxcbiAgICAgICAgbS55ID4gdGhpcy5sZXZlbC53b3JsZEhlaWdodCArIDEyMFxuICAgICAgKSB7XG4gICAgICAgIHRoaXMubWV0ZW9yb2lkcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBTYXRlbGxpdGVzIGFuZCBjYXJnbyBjcmF0ZXMgYWN0IGFzIHBoeXNpY2FsIGNvdmVyIVxuICAgICAgbGV0IGJsb2NrZWQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnByb3BzKSB7XG4gICAgICAgIGlmIChwLmtpbmQgPT09ICd3cmVuY2gnKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QobS54IC0gcC54LCBtLnkgLSBwLnkpO1xuICAgICAgICBpZiAoZGlzdCA8PSBtLnJhZGl1cyArIHAucmFkaXVzKSB7XG4gICAgICAgICAgLy8gU21hbGwgbnVkZ2UgdG8gY3JhdGUvc2F0ZWxsaXRlIG9uIGltcGFjdFxuICAgICAgICAgIHAudnggKz0gKG0udnggKiAxOCkgLyBwLm1hc3NLZztcbiAgICAgICAgICBwLnZ5ICs9IChtLnZ5ICogMTgpIC8gcC5tYXNzS2c7XG4gICAgICAgICAgdGhpcy5ldmVudHMub25NZXRlb3JIaXRDb3ZlcihtLngsIG0ueSk7XG4gICAgICAgICAgdGhpcy5tZXRlb3JvaWRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBibG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKGJsb2NrZWQpIGNvbnRpbnVlO1xuXG4gICAgICAvLyBDaGVjayBoaXQgb24gYXN0cm9uYXV0XG4gICAgICBjb25zdCBkaXN0QXN0cm8gPSBNYXRoLmh5cG90KG0ueCAtIHRoaXMuYXN0cm9uYXV0LngsIG0ueSAtIHRoaXMuYXN0cm9uYXV0LnkpO1xuICAgICAgaWYgKGRpc3RBc3RybyA8PSBtLnJhZGl1cyArIHRoaXMuYXN0cm9uYXV0LnJhZGl1cyAqIDAuOSkge1xuICAgICAgICBpZiAodGhpcy5pbnZ1bG5lcmFibGVTZWMgPD0gMCkge1xuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgdGhpcy5pbnZ1bG5lcmFibGVTZWMgPSAxLjE7XG4gICAgICAgICAgdGhpcy5hc3Ryb25hdXQudnggKz0gbS52eCAqIDAuNTI7XG4gICAgICAgICAgdGhpcy5hc3Ryb25hdXQudnkgKz0gbS52eSAqIDAuNTI7XG4gICAgICAgICAgdGhpcy5jbGFtcFZlbG9jaXR5KHRoaXMuYXN0cm9uYXV0KTtcbiAgICAgICAgICB0aGlzLmV2ZW50cy5vbk1ldGVvckhpdEFzdHJvbmF1dChtLngsIG0ueSwgdGhpcy5saXZlcyk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5tZXRlb3JvaWRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsYW1wVmVsb2NpdHkoYjogUGh5c2ljc0JvZHkpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVlZCA9IE1hdGguaHlwb3QoYi52eCwgYi52eSk7XG4gICAgaWYgKHNwZWVkID4gTUFYX1NQRUVEKSB7XG4gICAgICBjb25zdCBzID0gTUFYX1NQRUVEIC8gc3BlZWQ7XG4gICAgICBiLnZ4ICo9IHM7XG4gICAgICBiLnZ5ICo9IHM7XG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuY29uc3QgU1RPUkFHRV9LRVkgPSAnb3JiaXRhbF9yZWNvaWxfZXNjYXBlX3YxJztcblxuZXhwb3J0IGludGVyZmFjZSBTYXZlRGF0YSB7XG4gIHVubG9ja2VkTGV2ZWw6IG51bWJlcjtcbiAgYmVzdFB1c2hlczogUmVjb3JkPG51bWJlciwgbnVtYmVyPjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHVubG9ja2VkTGV2ZWw6IDAsXG4gIGJlc3RQdXNoZXM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubG9jYWxTdG9yYWdlKSB7XG4gICAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCB1c2UgaW4tbWVtb3J5IHN0b3JlXG4gIH1cbiAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IHZvaWQge1xuICBtZW1vcnlTdG9yZS5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5sb2NhbFN0b3JhZ2UpIHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IGluLW1lbW9yeSBzdG9yZSBhbHJlYWR5IHVwZGF0ZWRcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5nZXQpIHtcbiAgICAgIHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHBmU3RvcmFnZS5nZXQoU1RPUkFHRV9LRVkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA1MDApKSxcbiAgICAgIF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICByYXcgPSByZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSk7XG4gICAgfVxuICAgIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIGJlc3RQdXNoZXM6IHt9IH07XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICB1bmxvY2tlZExldmVsOiB0eXBlb2YgcGFyc2VkLnVubG9ja2VkTGV2ZWwgPT09ICdudW1iZXInID8gcGFyc2VkLnVubG9ja2VkTGV2ZWwgOiAwLFxuICAgICAgYmVzdFB1c2hlczogcGFyc2VkLmJlc3RQdXNoZXMgJiYgdHlwZW9mIHBhcnNlZC5iZXN0UHVzaGVzID09PSAnb2JqZWN0JyA/IHBhcnNlZC5iZXN0UHVzaGVzIDoge30sXG4gICAgICBtdXRlZDogQm9vbGVhbihwYXJzZWQubXV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgYmVzdFB1c2hlczoge30gfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChwZlN0b3JhZ2U/LnNldCkge1xuICAgIHBmU3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHNlcmlhbGl6ZWQpLmNhdGNoKCgpID0+IHtcbiAgICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gICAgfSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcgfHwgIXdpbmRvdy5tYXRjaE1lZGlhKSByZXR1cm4gZmFsc2U7XG4gIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcHVsc2VIYXB0aWMobXM6IG51bWJlcik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFVuc3VwcG9ydGVkXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDQVosTUFBTSxlQUFOLE1BQW1CO0FBQUEsSUFDaEIsTUFBMkI7QUFBQSxJQUMzQixNQUErQjtBQUFBLElBQy9CLFdBQVc7QUFBQSxJQUNYLFFBQVE7QUFBQSxJQUNSLFlBQVk7QUFBQSxJQUVwQixZQUFZLGVBQWUsT0FBTztBQUNoQyxXQUFLLFFBQVE7QUFBQSxJQUNmO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixjQUFNLFdBQVcsT0FBTyxnQkFBaUIsT0FBa0U7QUFDM0csWUFBSSxVQUFVO0FBQ1osZUFBSyxNQUFNLElBQUksU0FBUztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUNBLFVBQUksS0FBSyxPQUFPLEtBQUssSUFBSSxVQUFVLGFBQWE7QUFDOUMsYUFBSyxJQUFJLE9BQU8sRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUNsQztBQUNBLFVBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixhQUFLLE1BQU0sSUFBSSxNQUFNLDhCQUE4QjtBQUNuRCxhQUFLLElBQUksT0FBTztBQUNoQixhQUFLLElBQUksU0FBUyxLQUFLLFFBQVEsSUFBSSxLQUFLO0FBQUEsTUFDMUM7QUFDQSxXQUFLLFdBQVc7QUFDaEIsVUFBSSxDQUFDLEtBQUssU0FBUyxLQUFLLElBQUksUUFBUTtBQUNsQyxhQUFLLElBQUksS0FBSyxFQUFFLE1BQU0sTUFBTTtBQUFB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
