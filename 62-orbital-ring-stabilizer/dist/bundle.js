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

  // ../tmp/pf-build-phaser-shim-F8YXxi/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-F8YXxi/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    ui_click: "assets/audio/ui_click.wav",
    dock_chime: "assets/audio/dock_chime.wav",
    alarm_klaxon: "assets/audio/alarm_klaxon.wav",
    bulkhead_seal: "assets/audio/bulkhead_seal.wav",
    tether_snap: "assets/audio/tether_snap.wav",
    level_clear: "assets/audio/level_clear.wav"
  };
  var AudioManager = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    unlocked = false;
    muted = false;
    lastAlarmMs = 0;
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
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        void this.ctx.resume().catch(() => {
        });
        void this.preloadSfx();
      }
      this.bgm = new Audio("assets/audio/station_ambient.mp3");
      this.bgm.loop = true;
      this.bgm.volume = 0.28;
      if (!this.muted) {
        void this.bgm.play().catch(() => {
        });
      }
    }
    async preloadSfx() {
      if (!this.ctx) return;
      const entries = Object.entries(SFX_PATHS);
      await Promise.all(
        entries.map(async ([key, url]) => {
          try {
            const resp = await fetch(url);
            if (!resp.ok) return;
            const arr = await resp.arrayBuffer();
            if (this.ctx) {
              const decoded = await this.ctx.decodeAudioData(arr);
              this.buffers.set(key, decoded);
            }
          } catch {
          }
        })
      );
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        if (this.muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          void this.bgm.play().catch(() => {
          });
        }
      }
      return this.muted;
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        void this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    playAlarmPulse() {
      const now = performance.now();
      if (now - this.lastAlarmMs < 1150) return;
      this.lastAlarmMs = now;
      this.playSfx("alarm_klaxon", 0.45);
    }
  };

  // src/physics.ts
  var POD_MASS_KG = 1e3;
  var MIN_V = 4;
  var MAX_V = 55;
  var MIN_R = 15;
  var MAX_R = 110;
  var CRITICAL_AC = 21.5;
  var GAUGE_MAX_AC = 25;
  var MISSIONS = [
    {
      id: 1,
      code: "MISSION 01 // EARTH STANDARD",
      name: "Earth Artificial Gravity (9.8 m/s\xB2)",
      targetAc: 9.8,
      stabilizeSeconds: 11,
      shuttleInterval: 8.5,
      breachChance: 0.35
    },
    {
      id: 2,
      code: "MISSION 02 // LUNAR LAB",
      name: "Lunar Research Ring (1.6 m/s\xB2)",
      targetAc: 1.6,
      stabilizeSeconds: 10,
      shuttleInterval: 8,
      breachChance: 0.45
    },
    {
      id: 3,
      code: "MISSION 03 // MARTIAN HABITAT",
      name: "Mars Gravity Adaptation (3.7 m/s\xB2)",
      targetAc: 3.7,
      stabilizeSeconds: 11,
      shuttleInterval: 7.2,
      breachChance: 0.55
    },
    {
      id: 4,
      code: "MISSION 04 // HEAVY CENTRIFUGE",
      name: "1.5G Structural Test (14.7 m/s\xB2)",
      targetAc: 14.7,
      stabilizeSeconds: 12,
      shuttleInterval: 6.8,
      breachChance: 0.65
    },
    {
      id: 5,
      code: "MISSION 05 // PEAK TRAFFIC",
      name: "Earth Standard \u2014 Heavy Docking (9.8 m/s\xB2)",
      targetAc: 9.8,
      stabilizeSeconds: 14,
      shuttleInterval: 5.5,
      breachChance: 0.75
    }
  ];
  function getMissionForIndex(index) {
    if (index < MISSIONS.length) {
      return MISSIONS[index];
    }
    const cycleTargets = [9.8, 6.2, 12.5, 3.7, 15.2];
    const targetAc = cycleTargets[(index - MISSIONS.length) % cycleTargets.length];
    const tier = index + 1;
    return {
      id: tier,
      code: `MISSION ${String(tier).padStart(2, "0")} // ENDLESS OPS`,
      name: `Orbital Calibration (${targetAc.toFixed(1)} m/s\xB2)`,
      targetAc,
      stabilizeSeconds: 13,
      shuttleInterval: Math.max(4.2, 6.2 - (index - MISSIONS.length) * 0.25),
      breachChance: 0.8
    };
  }
  function getToleranceForSpeed(mult) {
    if (mult === 1) return 0.8;
    if (mult === 2) return 0.55;
    return 0.35;
  }
  function getDockingRateForSpeed(mult) {
    if (mult === 1) return 1;
    if (mult === 2) return 1.55;
    return 2.15;
  }
  function computeCentripetalAccel(v, r) {
    const safeR = Math.max(1, r);
    return v * v / safeR;
  }
  function computeAngularVelocity(v, r) {
    const safeR = Math.max(1, r);
    return v / safeR;
  }
  function computeTetherTensionKN(ac, massKg = POD_MASS_KG) {
    return massKg * ac / 1e3;
  }
  function classifyGravity(ac, targetAc, tolerance) {
    if (ac >= CRITICAL_AC) return "critical_high_g";
    if (ac > targetAc + tolerance) return "high_g";
    if (ac < targetAc - tolerance) return "low_g";
    return "nominal";
  }
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // src/hud.ts
  var HudController = class {
    hudLayer = document.getElementById("hud-layer");
    alarmFrame = document.getElementById("alarm-frame");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnMute = document.getElementById("btn-mute");
    btnTether = document.getElementById("btn-tether-action");
    sliderV = document.getElementById("slider-v");
    sliderR = document.getElementById("slider-r");
    valV = document.getElementById("val-v");
    valR = document.getElementById("val-r");
    missionCode = document.getElementById("hud-mission-code");
    missionName = document.getElementById("hud-mission-name");
    progressPct = document.getElementById("hud-progress-pct");
    progressFill = document.getElementById("hud-progress-fill");
    targetAcEl = document.getElementById("hud-target-ac");
    marginAcEl = document.getElementById("hud-margin-ac");
    acLiveEl = document.getElementById("hud-ac-live");
    eqVEl = document.getElementById("hud-eq-v");
    eqREl = document.getElementById("hud-eq-r");
    targetZoneEl = document.getElementById("hud-target-zone");
    acNeedleEl = document.getElementById("hud-ac-needle");
    gStateEl = document.getElementById("hud-g-state");
    scoreEl = document.getElementById("hud-score");
    pipsEl = document.getElementById("hud-integrity-pips");
    tensionEl = document.getElementById("hud-tension");
    alertBanner = document.getElementById("alert-banner");
    goScore = document.getElementById("go-score");
    goBest = document.getElementById("go-best");
    goMissions = document.getElementById("go-missions");
    goReason = document.getElementById("gameover-reason");
    controlsHint = document.getElementById("controls-hint");
    speedButtons = Array.from(
      document.querySelectorAll(".speed-btn")
    );
    scene;
    audio;
    isDraggingV = false;
    isDraggingR = false;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      if (window.matchMedia?.("(pointer: coarse)").matches) {
        this.controlsHint.textContent = "Drag sliders or tap +/\u2212 to tune v & r \u2022 Tap red hub hatches to seal";
      }
      this.bindControls();
      this.scene.bus.on("ready", () => {
        this.btnStart.disabled = false;
        this.btnStart.textContent = "LAUNCH FLIGHT DECK";
      });
      this.scene.bus.on("telemetry", (snap) => {
        this.render(snap);
      });
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        this.audio.unlock();
        this.scene.startGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.audio.unlock();
        this.scene.restartGame();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      this.sliderV.addEventListener("pointerdown", () => {
        this.audio.unlock();
        this.isDraggingV = true;
      });
      const endV = () => {
        this.isDraggingV = false;
      };
      this.sliderV.addEventListener("pointerup", endV);
      this.sliderV.addEventListener("pointercancel", endV);
      this.sliderV.addEventListener("input", () => {
        const nextV = parseFloat(this.sliderV.value);
        this.scene.setParams(nextV, this.scene.getTelemetry().r);
      });
      this.sliderR.addEventListener("pointerdown", () => {
        this.audio.unlock();
        this.isDraggingR = true;
      });
      const endR = () => {
        this.isDraggingR = false;
      };
      this.sliderR.addEventListener("pointerup", endR);
      this.sliderR.addEventListener("pointercancel", endR);
      this.sliderR.addEventListener("input", () => {
        const nextR = parseFloat(this.sliderR.value);
        this.scene.setParams(this.scene.getTelemetry().v, nextR);
      });
      document.getElementById("btn-v-minus")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click", 0.45);
        this.scene.adjustV(-0.5);
      });
      document.getElementById("btn-v-plus")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click", 0.45);
        this.scene.adjustV(0.5);
      });
      document.getElementById("btn-r-minus")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click", 0.45);
        this.scene.adjustR(-2);
      });
      document.getElementById("btn-r-plus")?.addEventListener("click", () => {
        this.audio.unlock();
        this.audio.playSfx("ui_click", 0.45);
        this.scene.adjustR(2);
      });
      for (const btn of this.speedButtons) {
        btn.addEventListener("click", () => {
          this.audio.unlock();
          const mult = Number(btn.dataset.speed);
          this.scene.setSpeedMultiplier(mult);
        });
      }
      this.btnTether.addEventListener("click", () => {
        this.audio.unlock();
        const snap = this.scene.getTelemetry();
        if (snap.detachedCount > 0) {
          this.scene.reconnectPods();
        } else {
          this.scene.cutTether();
        }
      });
    }
    render(snap) {
      this.titleOverlay.classList.toggle("hidden", snap.screen !== "title");
      this.gameoverOverlay.classList.toggle("hidden", snap.screen !== "gameover");
      this.hudLayer.classList.toggle("visible", snap.screen === "playing");
      this.alarmFrame.classList.toggle("alarm-active", snap.alarmActive);
      if (snap.screen === "gameover") {
        this.goScore.textContent = String(snap.score);
        this.goBest.textContent = String(snap.bestScore);
        this.goMissions.textContent = String(snap.missionsCleared);
        this.goReason.textContent = snap.gameoverReason || "Station integrity lost.";
        return;
      }
      this.missionCode.textContent = snap.missionCode;
      this.missionName.textContent = snap.missionName;
      const pct = Math.round(snap.progress * 100);
      this.progressPct.textContent = `${pct}%`;
      this.progressFill.style.width = `${pct}%`;
      this.targetAcEl.textContent = snap.targetAc.toFixed(2);
      this.marginAcEl.textContent = snap.tolerance.toFixed(2);
      this.acLiveEl.textContent = `${snap.ac.toFixed(2)} m/s\xB2`;
      this.acLiveEl.className = snap.gravityStatus === "nominal" ? "ac-val" : snap.gravityStatus === "critical_high_g" ? "ac-val danger" : "ac-val warn";
      this.eqVEl.textContent = snap.v.toFixed(1);
      this.eqREl.textContent = snap.r.toFixed(0);
      const lowPct = clamp((snap.targetAc - snap.tolerance) / GAUGE_MAX_AC * 100, 0, 100);
      const highPct = clamp((snap.targetAc + snap.tolerance) / GAUGE_MAX_AC * 100, 0, 100);
      this.targetZoneEl.style.left = `${lowPct}%`;
      this.targetZoneEl.style.width = `${Math.max(2, highPct - lowPct)}%`;
      const needlePct = clamp(snap.ac / GAUGE_MAX_AC * 100, 0, 100);
      this.acNeedleEl.style.left = `${needlePct}%`;
      const gVal = snap.ac / 9.8;
      const stateLabel = snap.gravityStatus === "nominal" ? `NOMINAL ${gVal.toFixed(2)} G` : snap.gravityStatus === "low_g" ? `LOW-G ${gVal.toFixed(2)} G` : `HIGH-G ${gVal.toFixed(2)} G`;
      this.gStateEl.textContent = stateLabel;
      this.scoreEl.textContent = String(snap.score);
      const pips = this.pipsEl.children;
      for (let i = 0; i < pips.length; i++) {
        pips[i].classList.toggle("lost", i >= snap.lives);
      }
      if (!this.isDraggingV) {
        this.sliderV.value = snap.v.toFixed(1);
      }
      if (!this.isDraggingR) {
        this.sliderR.value = snap.r.toFixed(0);
      }
      this.valV.textContent = `${snap.v.toFixed(1)} m/s`;
      this.valR.textContent = `${snap.r.toFixed(0)} m`;
      this.tensionEl.textContent = `${snap.tensionKN.toFixed(1)} kN`;
      for (const btn of this.speedButtons) {
        btn.classList.toggle("active", Number(btn.dataset.speed) === snap.speedMultiplier);
      }
      if (snap.detachedCount > 0) {
        this.btnTether.textContent = "RECONNECT PODS";
        this.btnTether.classList.add("recover");
      } else {
        this.btnTether.textContent = "CUT TETHER";
        this.btnTether.classList.remove("recover");
      }
      if (snap.alertText) {
        this.alertBanner.textContent = snap.alertText;
        this.alertBanner.className = `show ${snap.alertLevel || "info"}`;
      } else {
        this.alertBanner.className = "";
      }
    }
  };

  // src/scenes/StationScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadBestScore() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const val = await Promise.race([
          storage.get("high_score", 0),
          new Promise((resolve) => setTimeout(() => resolve(0), 600))
        ]);
        return typeof val === "number" && Number.isFinite(val) ? val : 0;
      } catch {
        return 0;
      }
    }
    const local = readLocalFallback("orbital_ring_high_score", 0);
    return typeof local === "number" && Number.isFinite(local) ? local : 0;
  }
  async function saveBestScore(score) {
    const clean = Math.max(0, Math.floor(score));
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set("high_score", clean);
        return;
      } catch {
      }
    }
    writeLocalFallback("orbital_ring_high_score", clean);
  }

  // src/scenes/StationScene.ts
  var POD_COUNT = 4;
  var MAX_LIVES = 3;
  var StationScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    // Screen & simulation state
    screenMode = "title";
    paused = false;
    missionIndex = 0;
    missionsCleared = 0;
    score = 0;
    bestScore = 0;
    lives = MAX_LIVES;
    speedMultiplier = 1;
    // Physics parameters
    v = 22.14;
    // m/s (sqrt(9.8 * 50) ≈ 22.14)
    r = 50;
    // m
    ringAngle = 0;
    stabilizeProgress = 0;
    // 0..1
    overloadTimer = 0;
    outOfBoundsTimer = 0;
    shuttleTimer = 4.2;
    breachTimer = 11;
    nextShuttleId = 1;
    simTime = 0;
    screenShake = 0;
    // Alert state
    alertText = "";
    alertLevel = "";
    alertHoldTimer = 0;
    gameoverReason = "";
    // Entities
    pods = [];
    bulkheads = [];
    shuttles = [];
    // Layout geometry
    cx = 640;
    cy = 360;
    maxRingPx = 220;
    minRingPx = 75;
    hubScale = 0.25;
    podScale = 0.22;
    bulkheadScale = 0.14;
    shuttleScale = 0.24;
    // Phaser Display Objects
    bgImage;
    gfx;
    hubSprite;
    podSprites = [];
    bulkheadSprites = [];
    bulkheadLabels = [];
    shuttleSprites = /* @__PURE__ */ new Map();
    acLabel;
    vLabel;
    tangentLabel;
    pinnedLabel;
    cursors;
    keys;
    telemetryAccum = 0;
    lastSnapshot;
    constructor() {
      super({ key: "StationScene" });
    }
    setAudioManager(audio) {
      this.audio = audio;
    }
    init() {
      this.screenMode = "title";
      this.paused = false;
      this.missionIndex = 0;
      this.missionsCleared = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.speedMultiplier = 1;
      this.v = 22.14;
      this.r = 50;
      this.ringAngle = 0;
      this.stabilizeProgress = 0;
      this.overloadTimer = 0;
      this.outOfBoundsTimer = 0;
      this.shuttleTimer = 4.2;
      this.breachTimer = 11;
      this.simTime = 0;
      this.screenShake = 0;
      this.alertText = "";
      this.alertLevel = "";
      this.alertHoldTimer = 0;
      this.gameoverReason = "";
      this.shuttles = [];
      this.shuttleSprites.clear();
      this.podSprites = [];
      this.bulkheadSprites = [];
      this.bulkheadLabels = [];
      this.pods = Array.from({ length: POD_COUNT }, (_, i) => ({
        index: i,
        baseAngle: i * Math.PI / 2,
        detached: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        rotation: 0,
        trail: []
      }));
      this.bulkheads = Array.from({ length: POD_COUNT }, (_, i) => ({
        index: i,
        baseAngle: i * Math.PI / 2 + Math.PI / 4,
        breached: false,
        breachTimer: 0
      }));
    }
    preload() {
      if (!this.textures.exists("space_backdrop")) {
        this.load.image("space_backdrop", "assets/backgrounds/space_backdrop.png");
      }
      if (!this.textures.exists("station_hub")) {
        this.load.image("station_hub", "assets/sprites/station_hub.png");
      }
      if (!this.textures.exists("hab_pod")) {
        this.load.image("hab_pod", "assets/sprites/hab_pod.png");
      }
      if (!this.textures.exists("docking_shuttle")) {
        this.load.image("docking_shuttle", "assets/sprites/docking_shuttle.png");
      }
      if (!this.textures.exists("bulkhead_panel")) {
        this.load.spritesheet("bulkhead_panel", "assets/sprites/bulkhead_panel_2x1.png", {
          frameWidth: 256,
          frameHeight: 256
        });
      }
    }
    create() {
      this.bgImage = this.add.image(0, 0, "space_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.gfx = this.add.graphics().setDepth(5);
      this.hubSprite = this.add.image(0, 0, "station_hub").setOrigin(0.5, 0.5).setDepth(10);
      for (let i = 0; i < POD_COUNT; i++) {
        const podImg = this.add.image(0, 0, "hab_pod").setOrigin(0.5, 0.5).setDepth(12);
        this.podSprites.push(podImg);
      }
      for (let i = 0; i < POD_COUNT; i++) {
        const bh = this.add.image(0, 0, "bulkhead_panel", 0).setOrigin(0.5, 0.5).setDepth(14).setInteractive({ useHandCursor: true });
        bh.on("pointerdown", () => {
          this.audio?.unlock();
          this.handleBulkheadClick(i);
        });
        this.bulkheadSprites.push(bh);
        const lbl = this.add.text(0, 0, "SEAL!", {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: "13px",
          fontStyle: "bold",
          color: "#ffe4e6",
          backgroundColor: "#9f1239",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5).setDepth(22).setVisible(false);
        this.bulkheadLabels.push(lbl);
      }
      this.acLabel = this.add.text(0, 0, "ac", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e0f2fe",
        backgroundColor: "rgba(7, 24, 58, 0.82)",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.vLabel = this.add.text(0, 0, "v", {
        fontFamily: '"Space Mono", monospace',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fef3c7",
        backgroundColor: "rgba(7, 24, 58, 0.82)",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5, 0.5).setDepth(20);
      this.tangentLabel = this.add.text(0, 0, "INERTIA: TANGENT PATH", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fef08a",
        backgroundColor: "rgba(120, 53, 15, 0.9)",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5, 0.5).setDepth(21).setVisible(false);
      this.pinnedLabel = this.add.text(0, 0, "HIGH-G: CREW PINNED", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffe4e6",
        backgroundColor: "rgba(136, 19, 55, 0.92)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(21).setVisible(false);
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = {
          W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          ONE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          TWO: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          THREE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.THREE),
          SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE)
        };
      }
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      void loadBestScore().then((best) => {
        this.bestScore = Math.max(this.bestScore, best);
        this.emitTelemetry();
      });
      this.syncVisuals();
      this.emitTelemetry();
      this.bus.emit("ready");
    }
    handleResize(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(240, gameSize.height);
      const topSafe = h < 480 ? 78 : w < 640 ? 150 : 108;
      const bottomSafe = h < 480 ? 72 : w < 640 ? 148 : 98;
      const availH = Math.max(150, h - topSafe - bottomSafe);
      const availW = Math.max(200, w - 40);
      const playDim = Math.min(availW, availH);
      this.cx = w * 0.5;
      this.cy = topSafe + availH * 0.5;
      this.maxRingPx = clamp(playDim * 0.42, 90, 260);
      this.minRingPx = clamp(playDim * 0.19, 52, 118);
      const hubDiameter = clamp(playDim * 0.24, 72, 146);
      this.hubScale = hubDiameter / 512;
      this.podScale = clamp(playDim * 0.115, 36, 68) / 256;
      this.bulkheadScale = clamp(hubDiameter * 0.29, 28, 46) / 256;
      this.shuttleScale = clamp(playDim * 0.125, 38, 72) / 256;
      if (this.bgImage) {
        this.bgImage.setPosition(this.cx, this.cy);
        const scaleX = w / 2048;
        const scaleY = h / 1024;
        this.bgImage.setScale(Math.max(scaleX, scaleY) * 1.04);
      }
      if (this.hubSprite) {
        this.hubSprite.setPosition(this.cx, this.cy).setScale(this.hubScale);
      }
      for (const p of this.podSprites) {
        p.setScale(this.podScale);
      }
      for (const b of this.bulkheadSprites) {
        b.setScale(this.bulkheadScale);
        const hitRadius = Math.max(145, 24 / Math.max(0.05, this.bulkheadScale));
        b.setInteractive(new import_phaser.default.Geom.Circle(128, 128, hitRadius), import_phaser.default.Geom.Circle.Contains);
      }
      for (const s of this.shuttleSprites.values()) {
        s.setScale(this.shuttleScale);
      }
    }
    startGame() {
      this.audio?.unlock();
      this.audio?.playSfx("ui_click", 0.6);
      this.resetRunState();
      this.screenMode = "playing";
      this.showAlert("MISSION 01 ACTIVE \u2014 MAINTAIN 9.8 m/s\xB2", "info", 2.8);
      this.emitTelemetry();
    }
    restartGame() {
      this.audio?.unlock();
      this.audio?.playSfx("ui_click", 0.6);
      this.resetRunState();
      this.screenMode = "playing";
      this.showAlert("STATION RELAUNCHED \u2014 STABILIZE RING", "info", 2.5);
      this.emitTelemetry();
    }
    resetRunState() {
      this.missionIndex = 0;
      this.missionsCleared = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.speedMultiplier = 1;
      this.v = 22.14;
      this.r = 50;
      this.stabilizeProgress = 0;
      this.overloadTimer = 0;
      this.outOfBoundsTimer = 0;
      this.shuttleTimer = 3.8;
      this.breachTimer = 10.5;
      this.gameoverReason = "";
      this.clearShuttles();
      for (const pod of this.pods) {
        pod.detached = false;
        pod.trail = [];
      }
      for (const bh of this.bulkheads) {
        bh.breached = false;
        bh.breachTimer = 0;
      }
    }
    clearShuttles() {
      this.shuttles = [];
      for (const spr of this.shuttleSprites.values()) {
        spr.destroy();
      }
      this.shuttleSprites.clear();
    }
    setParams(v, r) {
      this.v = clamp(Number.isFinite(v) ? v : this.v, MIN_V, MAX_V);
      this.r = clamp(Number.isFinite(r) ? r : this.r, MIN_R, MAX_R);
      this.emitTelemetry();
    }
    adjustV(delta) {
      this.setParams(this.v + delta, this.r);
    }
    adjustR(delta) {
      this.setParams(this.v, this.r + delta);
    }
    setSpeedMultiplier(mult) {
      this.speedMultiplier = mult;
      this.audio?.playSfx("ui_click", 0.5);
      const tol = getToleranceForSpeed(mult).toFixed(2);
      this.showAlert(`OPS SPEED ${mult}\xD7 \u2014 MARGIN \xB1${tol} m/s\xB2`, "info", 2);
      this.emitTelemetry();
    }
    cutTether(podIndex) {
      const attached = this.pods.filter((p) => !p.detached);
      if (attached.length === 0) return;
      const target = podIndex !== void 0 && !this.pods[podIndex]?.detached ? this.pods[podIndex] : attached[0];
      const ringPx = this.radiusToPixels(this.r);
      const theta = this.ringAngle + target.baseAngle;
      const omega = computeAngularVelocity(this.v, this.r);
      const pxSpeed = clamp(omega * ringPx * 1.45, 90, 320);
      target.detached = true;
      target.x = this.cx + Math.cos(theta) * ringPx;
      target.y = this.cy + Math.sin(theta) * ringPx;
      target.vx = -Math.sin(theta) * pxSpeed;
      target.vy = Math.cos(theta) * pxSpeed;
      target.rotation = theta;
      target.trail = [{ x: target.x, y: target.y }];
      this.screenShake = 8;
      this.audio?.playSfx("tether_snap", 0.75);
      this.showAlert("TETHER SNAPPED \u2014 POD FLYING ALONG TANGENT!", "danger", 3.4);
      this.emitTelemetry();
    }
    reconnectPods() {
      let reconnected = 0;
      for (const pod of this.pods) {
        if (pod.detached) {
          pod.detached = false;
          pod.trail = [];
          reconnected++;
        }
      }
      if (reconnected > 0) {
        this.audio?.playSfx("bulkhead_seal", 0.6);
        this.showAlert("MAG-TETHERS RECONNECTED \u2014 RESUME STABILIZATION", "info", 2.2);
        this.emitTelemetry();
      }
    }
    sealAllBulkheads() {
      for (let i = 0; i < this.bulkheads.length; i++) {
        if (this.bulkheads[i].breached) {
          this.handleBulkheadClick(i);
        }
      }
    }
    handleBulkheadClick(index) {
      const bh = this.bulkheads[index];
      if (!bh || !bh.breached) {
        this.audio?.playSfx("ui_click", 0.35);
        return;
      }
      bh.breached = false;
      bh.breachTimer = 0;
      this.score += 150 * this.speedMultiplier;
      this.updateBestScore();
      this.audio?.playSfx("bulkhead_seal", 0.75);
      this.showAlert(`BULKHEAD ${index + 1} SEALED (+${150 * this.speedMultiplier})`, "info", 2);
      this.emitTelemetry();
    }
    setPaused(p) {
      this.paused = p;
    }
    update(_time, deltaMs) {
      if (this.paused) return;
      const dt = Math.min(0.05, deltaMs / 1e3);
      this.pollRealtimeInputs(dt);
      this.stepSimulation(dt);
    }
    pollRealtimeInputs(dt) {
      if (this.screenMode !== "playing") return;
      const vRate = 12;
      const rRate = 28;
      let dv = 0;
      let dr = 0;
      if (this.cursors?.up.isDown || this.keys?.W.isDown) dv += vRate * dt;
      if (this.cursors?.down.isDown || this.keys?.S.isDown) dv -= vRate * dt;
      if (this.cursors?.right.isDown || this.keys?.D.isDown) dr += rRate * dt;
      if (this.cursors?.left.isDown || this.keys?.A.isDown) dr -= rRate * dt;
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys?.ONE)) this.setSpeedMultiplier(1);
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys?.TWO)) this.setSpeedMultiplier(2);
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys?.THREE)) this.setSpeedMultiplier(3);
      if (import_phaser.default.Input.Keyboard.JustDown(this.keys?.SPACE)) {
        const breached = this.bulkheads.findIndex((b) => b.breached);
        if (breached >= 0) this.handleBulkheadClick(breached);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const axX = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
        const axY = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
        dv += -axY * vRate * dt;
        dr += axX * rRate * dt;
      }
      if (dv !== 0 || dr !== 0) {
        this.v = clamp(this.v + dv, MIN_V, MAX_V);
        this.r = clamp(this.r + dr, MIN_R, MAX_R);
      }
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - dt * 28);
      }
      if (this.alertHoldTimer > 0) {
        this.alertHoldTimer = Math.max(0, this.alertHoldTimer - dt);
        if (this.alertHoldTimer === 0) {
          this.alertText = "";
          this.alertLevel = "";
        }
      }
      const omega = computeAngularVelocity(this.v, this.r);
      const visualOmega = clamp(omega * 1.35, 0.14, 3.8);
      this.ringAngle = (this.ringAngle + visualOmega * dt) % (Math.PI * 2);
      for (const pod of this.pods) {
        if (pod.detached) {
          pod.x += pod.vx * dt;
          pod.y += pod.vy * dt;
          pod.rotation += 0.65 * dt;
          const last = pod.trail[pod.trail.length - 1];
          if (!last || Math.hypot(pod.x - last.x, pod.y - last.y) > 8) {
            pod.trail.push({ x: pod.x, y: pod.y });
            if (pod.trail.length > 42) pod.trail.shift();
          }
        }
      }
      if (this.screenMode === "playing") {
        this.stepGameplay(dt);
      }
      this.syncVisuals();
      this.telemetryAccum += dt;
      if (this.telemetryAccum >= 0.05) {
        this.telemetryAccum = 0;
        this.emitTelemetry();
      }
    }
    stepGameplay(dt) {
      const mission = getMissionForIndex(this.missionIndex);
      const tolerance = getToleranceForSpeed(this.speedMultiplier);
      const ac = computeCentripetalAccel(this.v, this.r);
      const status = classifyGravity(ac, mission.targetAc, tolerance);
      const rate = getDockingRateForSpeed(this.speedMultiplier);
      const detachedCount = this.pods.filter((p) => p.detached).length;
      const breachedCount = this.bulkheads.filter((b) => b.breached).length;
      if (status === "nominal" && detachedCount === 0 && breachedCount === 0) {
        this.stabilizeProgress = Math.min(1, this.stabilizeProgress + dt * rate / mission.stabilizeSeconds);
        this.score += dt * 45 * this.speedMultiplier;
        this.overloadTimer = Math.max(0, this.overloadTimer - dt * 2);
        this.outOfBoundsTimer = Math.max(0, this.outOfBoundsTimer - dt * 1.5);
        if (this.stabilizeProgress >= 1) {
          this.completeMission();
          return;
        }
      } else {
        this.stabilizeProgress = Math.max(0, this.stabilizeProgress - dt * 0.035);
        if (status !== "nominal") {
          this.outOfBoundsTimer += dt;
          if (this.outOfBoundsTimer > 1) {
            this.audio?.playAlarmPulse();
          }
        }
      }
      if (status === "critical_high_g") {
        this.overloadTimer += dt;
        this.audio?.playAlarmPulse();
        if (this.overloadTimer >= 2.6 && detachedCount < POD_COUNT) {
          this.overloadTimer = 0;
          this.cutTether();
          this.damageStation("Tether snapped under critical centripetal load!");
          if (this.screenMode !== "playing") return;
        }
      } else {
        this.overloadTimer = Math.max(0, this.overloadTimer - dt);
      }
      for (const bh of this.bulkheads) {
        if (bh.breached) {
          bh.breachTimer += dt;
          this.audio?.playAlarmPulse();
          if (bh.breachTimer >= 11) {
            bh.breached = false;
            bh.breachTimer = 0;
            this.damageStation("Unsealed bulkhead breach depressurized hub sector!");
            if (this.screenMode !== "playing") return;
          }
        }
      }
      this.shuttleTimer -= dt * rate;
      if (this.shuttleTimer <= 0 && this.shuttles.length < 2) {
        this.spawnShuttle();
        this.shuttleTimer = mission.shuttleInterval;
      }
      this.breachTimer -= dt * (0.8 + 0.25 * this.speedMultiplier);
      if (this.breachTimer <= 0) {
        this.breachTimer = clamp(12.5 - this.missionIndex * 0.8, 7, 12.5);
        if (breachedCount < 2 && Math.random() < mission.breachChance) {
          this.triggerRandomBreach();
        }
      }
      this.updateShuttles(dt * rate);
    }
    completeMission() {
      this.missionsCleared++;
      const bonus = 500 * this.speedMultiplier;
      this.score += bonus;
      this.updateBestScore();
      this.missionIndex++;
      this.stabilizeProgress = 0;
      this.clearShuttles();
      this.reconnectPods();
      for (const bh of this.bulkheads) {
        bh.breached = false;
        bh.breachTimer = 0;
      }
      const next = getMissionForIndex(this.missionIndex);
      this.audio?.playSfx("level_clear", 0.75);
      this.showAlert(`MISSION CLEARED (+${bonus})! NEXT TARGET: ${next.targetAc.toFixed(1)} m/s\xB2`, "info", 3.4);
      this.emitTelemetry();
    }
    damageStation(reason) {
      this.lives = Math.max(0, this.lives - 1);
      this.screenShake = 10;
      if (this.lives <= 0) {
        this.screenMode = "gameover";
        this.gameoverReason = reason;
        this.updateBestScore();
        this.emitTelemetry();
      } else {
        this.showAlert(`${reason} (${this.lives} INTEGRITY LEFT)`, "danger", 3.2);
        this.emitTelemetry();
      }
    }
    triggerRandomBreach() {
      const sealed = this.bulkheads.filter((b) => !b.breached);
      if (sealed.length === 0) return;
      const pick = sealed[Math.floor(Math.random() * sealed.length)];
      pick.breached = true;
      pick.breachTimer = 0;
      this.audio?.playAlarmPulse();
      this.showAlert(`BREACH ON BULKHEAD ${pick.index + 1} \u2014 CLICK HATCH TO SEAL!`, "danger", 3.2);
      this.emitTelemetry();
    }
    spawnShuttle() {
      const attachedPods = this.pods.filter((p) => !p.detached);
      if (attachedPods.length === 0) return;
      const target = attachedPods[Math.floor(Math.random() * attachedPods.length)];
      const startAngle = Math.random() * Math.PI * 2;
      const startDist = Math.max(this.scale.width, this.scale.height) * 0.58;
      const vDir = Math.random() < 0.55 ? 1 : -1;
      const rDir = Math.random() < 0.5 ? 1 : -1;
      const deltaV = Number((vDir * (2.2 + Math.random() * 2.6)).toFixed(1));
      const deltaR = Math.round(rDir * (4 + Math.random() * 7));
      const shuttle = {
        id: this.nextShuttleId++,
        targetPodIndex: target.index,
        phase: "approaching",
        progress: 0,
        startAngle,
        startDist,
        x: this.cx + Math.cos(startAngle) * startDist,
        y: this.cy + Math.sin(startAngle) * startDist,
        rotation: startAngle + Math.PI,
        deltaV,
        deltaR,
        dwellTimer: 0
      };
      this.shuttles.push(shuttle);
      const spr = this.add.image(shuttle.x, shuttle.y, "docking_shuttle").setOrigin(0.5, 0.5).setScale(this.shuttleScale).setDepth(16);
      this.shuttleSprites.set(shuttle.id, spr);
      this.showAlert("INCOMING SHUTTLE \u2014 PREPARE TO REBALANCE v & r", "info", 2.2);
    }
    updateShuttles(dt) {
      const ringPx = this.radiusToPixels(this.r);
      for (let i = this.shuttles.length - 1; i >= 0; i--) {
        const s = this.shuttles[i];
        const pod = this.pods[s.targetPodIndex];
        const theta = this.ringAngle + pod.baseAngle;
        const dockRadius = ringPx + 30;
        const targetX = pod.detached ? pod.x : this.cx + Math.cos(theta) * dockRadius;
        const targetY = pod.detached ? pod.y : this.cy + Math.sin(theta) * dockRadius;
        if (s.phase === "approaching") {
          s.progress = Math.min(1, s.progress + dt * 0.36);
          const ease = 1 - Math.pow(1 - s.progress, 2);
          const startX = this.cx + Math.cos(s.startAngle) * s.startDist;
          const startY = this.cy + Math.sin(s.startAngle) * s.startDist;
          const prevX = s.x;
          const prevY = s.y;
          s.x = import_phaser.default.Math.Linear(startX, targetX, ease);
          s.y = import_phaser.default.Math.Linear(startY, targetY, ease);
          s.rotation = Math.atan2(s.y - prevY, s.x - prevX);
          if (s.progress >= 1) {
            s.phase = "docked";
            s.dwellTimer = 1.6;
            this.v = clamp(this.v + s.deltaV, MIN_V, MAX_V);
            this.r = clamp(this.r + s.deltaR, MIN_R, MAX_R);
            this.audio?.playSfx("dock_chime", 0.72);
            const vSign = s.deltaV >= 0 ? "+" : "";
            const rSign = s.deltaR >= 0 ? "+" : "";
            this.showAlert(
              `SHUTTLE DOCKED: v ${vSign}${s.deltaV.toFixed(1)} m/s, r ${rSign}${s.deltaR} m \u2014 REBALANCE!`,
              "warn",
              3.2
            );
            this.emitTelemetry();
          }
        } else if (s.phase === "docked") {
          s.x = targetX;
          s.y = targetY;
          s.rotation = theta + Math.PI;
          s.dwellTimer -= dt;
          if (s.dwellTimer <= 0) {
            s.phase = "departing";
            s.progress = 0;
            s.startAngle = theta;
          }
        } else {
          s.progress += dt * 0.55;
          const departDist = dockRadius + s.progress * 520;
          s.x = this.cx + Math.cos(s.startAngle) * departDist;
          s.y = this.cy + Math.sin(s.startAngle) * departDist;
          s.rotation = s.startAngle;
          if (s.progress >= 1.2) {
            const spr2 = this.shuttleSprites.get(s.id);
            if (spr2) spr2.destroy();
            this.shuttleSprites.delete(s.id);
            this.shuttles.splice(i, 1);
            continue;
          }
        }
        const spr = this.shuttleSprites.get(s.id);
        if (spr) {
          spr.setPosition(s.x, s.y).setRotation(s.rotation);
        }
      }
    }
    radiusToPixels(rMeters) {
      const t = clamp((rMeters - MIN_R) / (MAX_R - MIN_R), 0, 1);
      return import_phaser.default.Math.Linear(this.minRingPx, this.maxRingPx, t);
    }
    syncVisuals() {
      const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
      const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
      const ox = this.cx + shakeX;
      const oy = this.cy + shakeY;
      const ringPx = this.radiusToPixels(this.r);
      const mission = getMissionForIndex(this.missionIndex);
      const tol = getToleranceForSpeed(this.speedMultiplier);
      const ac = computeCentripetalAccel(this.v, this.r);
      const status = classifyGravity(ac, mission.targetAc, tol);
      this.hubSprite.setPosition(ox, oy).setRotation(this.ringAngle);
      this.gfx.clear();
      this.gfx.lineStyle(1, 3900150, 0.22);
      this.gfx.strokeCircle(ox, oy, this.minRingPx);
      this.gfx.strokeCircle(ox, oy, (this.minRingPx + this.maxRingPx) * 0.5);
      this.gfx.strokeCircle(ox, oy, this.maxRingPx);
      const ringColor = status === "critical_high_g" ? 16007006 : status === "high_g" ? 16478597 : status === "low_g" ? 16498468 : 3718648;
      this.gfx.lineStyle(2.5, ringColor, 0.55);
      this.gfx.strokeCircle(ox, oy, ringPx);
      for (const s of this.shuttles) {
        if (s.phase === "approaching") {
          const pod = this.pods[s.targetPodIndex];
          const theta = this.ringAngle + pod.baseAngle;
          const tx = ox + Math.cos(theta) * (ringPx + 30);
          const ty = oy + Math.sin(theta) * (ringPx + 30);
          this.drawDashedLine(s.x, s.y, tx, ty, 3718648, 0.65, 10, 7);
        }
      }
      const tetherColor = status === "critical_high_g" ? 16007006 : status === "high_g" ? 16096779 : 14742270;
      let anyDetachedPod = null;
      let firstAttachedPodPos = null;
      for (let i = 0; i < POD_COUNT; i++) {
        const pod = this.pods[i];
        const spr = this.podSprites[i];
        const theta = this.ringAngle + pod.baseAngle;
        if (!pod.detached) {
          const px = ox + Math.cos(theta) * ringPx;
          const py = oy + Math.sin(theta) * ringPx;
          pod.x = px;
          pod.y = py;
          pod.rotation = theta;
          const hubEdge = 170 * this.hubScale;
          const sx = ox + Math.cos(theta) * hubEdge;
          const sy = oy + Math.sin(theta) * hubEdge;
          this.gfx.lineStyle(7, tetherColor, 0.22);
          this.gfx.lineBetween(sx, sy, px, py);
          this.gfx.lineStyle(2.5, tetherColor, 0.95);
          this.gfx.lineBetween(sx, sy, px, py);
          spr.setPosition(px, py).setRotation(theta);
          if (status === "critical_high_g" || status === "high_g") {
            const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 12);
            spr.setTint(pulse > 0.4 ? 16622767 : 16007006);
          } else {
            spr.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
          const acLen = clamp(24 + ac * 4.4, 24, Math.max(40, ringPx - hubEdge - 8));
          const inX = -Math.cos(theta);
          const inY = -Math.sin(theta);
          const acStartX = px + inX * 20;
          const acStartY = py + inY * 20;
          const acEndX = acStartX + inX * acLen;
          const acEndY = acStartY + inY * acLen;
          this.drawGlowArrow(acStartX, acStartY, acEndX, acEndY, 3718648, 14742270);
          const vLen = clamp(24 + this.v * 2.1, 24, 115);
          const tanX = -Math.sin(theta);
          const tanY = Math.cos(theta);
          const vStartX = px + tanX * 18;
          const vStartY = py + tanY * 18;
          const vEndX = vStartX + tanX * vLen;
          const vEndY = vStartY + tanY * vLen;
          this.drawGlowArrow(vStartX, vStartY, vEndX, vEndY, 16498468, 16708551);
          if (!firstAttachedPodPos) {
            firstAttachedPodPos = { x: px, y: py, theta };
            this.acLabel.setPosition((acStartX + acEndX) * 0.5 + tanX * 14, (acStartY + acEndY) * 0.5 + tanY * 14).setText(`ac ${ac.toFixed(1)}`).setVisible(true);
            this.vLabel.setPosition(vEndX + tanX * 14, vEndY + tanY * 14).setText(`v ${this.v.toFixed(1)}`).setVisible(true);
          }
        } else {
          anyDetachedPod = pod;
          spr.setPosition(pod.x, pod.y).setRotation(pod.rotation).setTint(16638023);
          if (pod.trail.length >= 2) {
            for (let k = 1; k < pod.trail.length; k++) {
              const p0 = pod.trail[k - 1];
              const p1 = pod.trail[k];
              const alpha = k / pod.trail.length * 0.85;
              this.gfx.lineStyle(3, 16707722, alpha);
              this.gfx.lineBetween(p0.x, p0.y, p1.x, p1.y);
            }
          }
        }
      }
      if (!firstAttachedPodPos) {
        this.acLabel.setVisible(false);
        this.vLabel.setVisible(false);
      }
      if (anyDetachedPod) {
        const clampedX = clamp(anyDetachedPod.x, 110, this.scale.width - 110);
        const clampedY = clamp(anyDetachedPod.y - 34, 115, this.scale.height - 115);
        this.tangentLabel.setPosition(clampedX, clampedY).setVisible(true);
      } else {
        this.tangentLabel.setVisible(false);
      }
      if (status === "critical_high_g" || status === "high_g" && ac > mission.targetAc + 3) {
        this.pinnedLabel.setPosition(ox, oy - ringPx - 28).setVisible(true);
      } else {
        this.pinnedLabel.setVisible(false);
      }
      const bhDist = 112 * this.hubScale;
      for (let i = 0; i < POD_COUNT; i++) {
        const bh = this.bulkheads[i];
        const spr = this.bulkheadSprites[i];
        const lbl = this.bulkheadLabels[i];
        const ang = this.ringAngle + bh.baseAngle;
        const bx = ox + Math.cos(ang) * bhDist;
        const by = oy + Math.sin(ang) * bhDist;
        spr.setPosition(bx, by).setRotation(ang).setFrame(bh.breached ? 1 : 0);
        if (bh.breached) {
          const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 11);
          const beaconR = 20 + pulse * 10;
          this.gfx.lineStyle(3, 16007006, 0.9);
          this.gfx.strokeCircle(bx, by, beaconR);
          lbl.setPosition(bx, by - 26).setVisible(true);
        } else {
          lbl.setVisible(false);
        }
      }
    }
    drawGlowArrow(x1, y1, x2, y2, glowColor, coreColor) {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = 10;
      const h1x = x2 - headLen * Math.cos(angle - Math.PI / 6);
      const h1y = y2 - headLen * Math.sin(angle - Math.PI / 6);
      const h2x = x2 - headLen * Math.cos(angle + Math.PI / 6);
      const h2y = y2 - headLen * Math.sin(angle + Math.PI / 6);
      this.gfx.lineStyle(7, glowColor, 0.28);
      this.gfx.lineBetween(x1, y1, x2, y2);
      this.gfx.lineStyle(2.5, coreColor, 0.96);
      this.gfx.lineBetween(x1, y1, x2, y2);
      this.gfx.fillStyle(coreColor, 0.98);
      this.gfx.fillTriangle(x2, y2, h1x, h1y, h2x, h2y);
    }
    drawDashedLine(x1, y1, x2, y2, color, alpha, dashLen, gapLen) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 1) return;
      const dx = (x2 - x1) / dist;
      const dy = (y2 - y1) / dist;
      this.gfx.lineStyle(2, color, alpha);
      let pos = 0;
      while (pos < dist) {
        const end = Math.min(dist, pos + dashLen);
        this.gfx.lineBetween(x1 + dx * pos, y1 + dy * pos, x1 + dx * end, y1 + dy * end);
        pos += dashLen + gapLen;
      }
    }
    showAlert(text, level, duration = 2.5) {
      this.alertText = text;
      this.alertLevel = level;
      this.alertHoldTimer = duration;
    }
    updateBestScore() {
      const floored = Math.floor(this.score);
      if (floored > this.bestScore) {
        this.bestScore = floored;
        void saveBestScore(this.bestScore);
      }
    }
    getTelemetry() {
      const mission = getMissionForIndex(this.missionIndex);
      const tolerance = getToleranceForSpeed(this.speedMultiplier);
      const ac = computeCentripetalAccel(this.v, this.r);
      const tensionKN = computeTetherTensionKN(ac);
      const omega = computeAngularVelocity(this.v, this.r);
      const gravityStatus = classifyGravity(ac, mission.targetAc, tolerance);
      const detachedCount = this.pods.filter((p) => p.detached).length;
      const breachedCount = this.bulkheads.filter((b) => b.breached).length;
      const alarmActive = this.screenMode === "playing" && (gravityStatus === "critical_high_g" || gravityStatus !== "nominal" && this.outOfBoundsTimer > 0.7 || detachedCount > 0 || breachedCount > 0);
      let alertText = this.alertText;
      let alertLevel = this.alertLevel;
      if (!alertText && this.screenMode === "playing") {
        if (breachedCount > 0) {
          alertText = "HULL BREACH ACTIVE \u2014 CLICK FLASHING RED HATCH ON HUB!";
          alertLevel = "danger";
        } else if (detachedCount > 0) {
          alertText = "TETHER SNAPPED \u2014 CLICK RECONNECT PODS!";
          alertLevel = "danger";
        } else if (gravityStatus === "critical_high_g") {
          alertText = "CRITICAL HIGH-G OVERLOAD \u2014 REDUCE v OR INCREASE r!";
          alertLevel = "danger";
        } else if (gravityStatus === "high_g") {
          alertText = "HIGH-G WARNING: CREW PINNED \u2014 LOWER v OR EXTEND r";
          alertLevel = "warn";
        } else if (gravityStatus === "low_g") {
          alertText = "LOW-G WARNING: WEIGHTLESS DRIFT \u2014 RAISE v OR SHORTEN r";
          alertLevel = "warn";
        }
      }
      this.lastSnapshot = {
        screen: this.screenMode,
        missionIndex: this.missionIndex,
        missionCode: mission.code,
        missionName: mission.name,
        targetAc: mission.targetAc,
        tolerance,
        v: this.v,
        r: this.r,
        ac,
        tensionKN,
        omega,
        gravityStatus,
        speedMultiplier: this.speedMultiplier,
        progress: this.stabilizeProgress,
        score: Math.floor(this.score),
        bestScore: this.bestScore,
        lives: this.lives,
        maxLives: MAX_LIVES,
        missionsCleared: this.missionsCleared,
        detachedCount,
        breachedCount,
        alarmActive,
        alertText,
        alertLevel,
        gameoverReason: this.gameoverReason
      };
      return this.lastSnapshot;
    }
    emitTelemetry() {
      const snap = this.getTelemetry();
      this.bus.emit("telemetry", snap);
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = new AudioManager();
    const scene = new StationScene();
    scene.setAudioManager(audio);
    new HudController(scene, audio);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#061126",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [scene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const handle = {
      get state() {
        const snap = scene.getTelemetry();
        return {
          screen: snap.screen,
          score: snap.score,
          lives: snap.lives,
          v: Number(snap.v.toFixed(2)),
          r: Number(snap.r.toFixed(2)),
          ac: Number(snap.ac.toFixed(2)),
          targetAc: snap.targetAc,
          missionIndex: snap.missionIndex,
          missionsCleared: snap.missionsCleared,
          speedMultiplier: snap.speedMultiplier,
          detachedCount: snap.detachedCount,
          breachedCount: snap.breachedCount,
          player: {
            v: Number(snap.v.toFixed(2)),
            r: Number(snap.r.toFixed(2)),
            ac: Number(snap.ac.toFixed(2))
          }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      start() {
        scene.startGame();
      },
      restart() {
        scene.restartGame();
      },
      setParams(v, r) {
        scene.setParams(v, r);
      },
      setSpeedMultiplier(mult) {
        scene.setSpeedMultiplier(mult);
      },
      cutTether() {
        scene.cutTether();
      },
      reconnectPods() {
        scene.reconnectPods();
      },
      sealAllBulkheads() {
        scene.sealAllBulkheads();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUY4WVh4aS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BoeXNpY3MudHMiLCAiLi4vc3JjL2h1ZC50cyIsICIuLi9zcmMvc2NlbmVzL1N0YXRpb25TY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9odWQnO1xuaW1wb3J0IHsgU3RhdGlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3RhdGlvblNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgU3BlZWRNdWx0aXBsaWVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IGxvYWRpbmcgdGltZXMgb3V0XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiAgY29uc3Qgc2NlbmUgPSBuZXcgU3RhdGlvblNjZW5lKCk7XG4gIHNjZW5lLnNldEF1ZGlvTWFuYWdlcihhdWRpbyk7XG5cbiAgbmV3IEh1ZENvbnRyb2xsZXIoc2NlbmUsIGF1ZGlvKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwNjExMjYnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgY29uc3Qgc25hcCA9IHNjZW5lLmdldFRlbGVtZXRyeSgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBzbmFwLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHNuYXAuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzbmFwLmxpdmVzLFxuICAgICAgICB2OiBOdW1iZXIoc25hcC52LnRvRml4ZWQoMikpLFxuICAgICAgICByOiBOdW1iZXIoc25hcC5yLnRvRml4ZWQoMikpLFxuICAgICAgICBhYzogTnVtYmVyKHNuYXAuYWMudG9GaXhlZCgyKSksXG4gICAgICAgIHRhcmdldEFjOiBzbmFwLnRhcmdldEFjLFxuICAgICAgICBtaXNzaW9uSW5kZXg6IHNuYXAubWlzc2lvbkluZGV4LFxuICAgICAgICBtaXNzaW9uc0NsZWFyZWQ6IHNuYXAubWlzc2lvbnNDbGVhcmVkLFxuICAgICAgICBzcGVlZE11bHRpcGxpZXI6IHNuYXAuc3BlZWRNdWx0aXBsaWVyLFxuICAgICAgICBkZXRhY2hlZENvdW50OiBzbmFwLmRldGFjaGVkQ291bnQsXG4gICAgICAgIGJyZWFjaGVkQ291bnQ6IHNuYXAuYnJlYWNoZWRDb3VudCxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgdjogTnVtYmVyKHNuYXAudi50b0ZpeGVkKDIpKSxcbiAgICAgICAgICByOiBOdW1iZXIoc25hcC5yLnRvRml4ZWQoMikpLFxuICAgICAgICAgIGFjOiBOdW1iZXIoc25hcC5hYy50b0ZpeGVkKDIpKSxcbiAgICAgICAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNjZW5lLnJlc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzZXRQYXJhbXModjogbnVtYmVyLCByOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNldFBhcmFtcyh2LCByKTtcbiAgICB9LFxuICAgIHNldFNwZWVkTXVsdGlwbGllcihtdWx0OiBTcGVlZE11bHRpcGxpZXIpIHtcbiAgICAgIHNjZW5lLnNldFNwZWVkTXVsdGlwbGllcihtdWx0KTtcbiAgICB9LFxuICAgIGN1dFRldGhlcigpIHtcbiAgICAgIHNjZW5lLmN1dFRldGhlcigpO1xuICAgIH0sXG4gICAgcmVjb25uZWN0UG9kcygpIHtcbiAgICAgIHNjZW5lLnJlY29ubmVjdFBvZHMoKTtcbiAgICB9LFxuICAgIHNlYWxBbGxCdWxraGVhZHMoKSB7XG4gICAgICBzY2VuZS5zZWFsQWxsQnVsa2hlYWRzKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndWlfY2xpY2snXG4gIHwgJ2RvY2tfY2hpbWUnXG4gIHwgJ2FsYXJtX2tsYXhvbidcbiAgfCAnYnVsa2hlYWRfc2VhbCdcbiAgfCAndGV0aGVyX3NuYXAnXG4gIHwgJ2xldmVsX2NsZWFyJztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4S2V5LCBzdHJpbmc+ID0ge1xuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBkb2NrX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL2RvY2tfY2hpbWUud2F2JyxcbiAgYWxhcm1fa2xheG9uOiAnYXNzZXRzL2F1ZGlvL2FsYXJtX2tsYXhvbi53YXYnLFxuICBidWxraGVhZF9zZWFsOiAnYXNzZXRzL2F1ZGlvL2J1bGtoZWFkX3NlYWwud2F2JyxcbiAgdGV0aGVyX3NuYXA6ICdhc3NldHMvYXVkaW8vdGV0aGVyX3NuYXAud2F2JyxcbiAgbGV2ZWxfY2xlYXI6ICdhc3NldHMvYXVkaW8vbGV2ZWxfY2xlYXIud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4S2V5LCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ206IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEFsYXJtTXMgPSAwO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmN0eCAmJiB0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCB0aGlzLmN0eC5yZXN1bWUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJnbSAmJiB0aGlzLmJnbS5wYXVzZWQgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRTZngoKTtcbiAgICB9XG5cbiAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL3N0YXRpb25fYW1iaWVudC5tcDMnKTtcbiAgICB0aGlzLmJnbS5sb29wID0gdHJ1ZTtcbiAgICB0aGlzLmJnbS52b2x1bWUgPSAwLjI4O1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdm9pZCB0aGlzLmJnbS5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgQXJyYXk8W1NmeEtleSwgc3RyaW5nXT47XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBlbnRyaWVzLm1hcChhc3luYyAoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIGNvbnN0IHJlc3AgPSBhd2FpdCBmZXRjaCh1cmwpO1xuICAgICAgICAgIGlmICghcmVzcC5vaykgcmV0dXJuO1xuICAgICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlc3AuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgICBpZiAodGhpcy5jdHgpIHtcbiAgICAgICAgICAgIGNvbnN0IGRlY29kZWQgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgICAgIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBkZWNvZGVkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIElnbm9yZSBpbmRpdmlkdWFsIGF1ZGlvIGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgICAgICB9XG4gICAgICB9KSxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtKSB7XG4gICAgICBpZiAodGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHZvaWQgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KGtleSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBwbGF5YmFjayBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUFsYXJtUHVsc2UoKTogdm9pZCB7XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdEFsYXJtTXMgPCAxMTUwKSByZXR1cm47XG4gICAgdGhpcy5sYXN0QWxhcm1NcyA9IG5vdztcbiAgICB0aGlzLnBsYXlTZngoJ2FsYXJtX2tsYXhvbicsIDAuNDUpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHcmF2aXR5U3RhdHVzLCBNaXNzaW9uQ29uZmlnLCBTcGVlZE11bHRpcGxpZXIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFBPRF9NQVNTX0tHID0gMTAwMDsgLy8gMSBtZXRyaWMgdG9uIHBlciBwb2QgPT4gVCAoa04pID09IGFjIChtL3NeMilcbmV4cG9ydCBjb25zdCBNSU5fViA9IDQuMDtcbmV4cG9ydCBjb25zdCBNQVhfViA9IDU1LjA7XG5leHBvcnQgY29uc3QgTUlOX1IgPSAxNS4wO1xuZXhwb3J0IGNvbnN0IE1BWF9SID0gMTEwLjA7XG5leHBvcnQgY29uc3QgQ1JJVElDQUxfQUMgPSAyMS41OyAvLyBIaWdoLUcgb3ZlcmxvYWQgdGhyZXNob2xkIGxlYWRpbmcgdG8gdGV0aGVyIHNuYXBcbmV4cG9ydCBjb25zdCBHQVVHRV9NQVhfQUMgPSAyNS4wO1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25Db25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdNSVNTSU9OIDAxIC8vIEVBUlRIIFNUQU5EQVJEJyxcbiAgICBuYW1lOiAnRWFydGggQXJ0aWZpY2lhbCBHcmF2aXR5ICg5LjggbS9zXHUwMEIyKScsXG4gICAgdGFyZ2V0QWM6IDkuOCxcbiAgICBzdGFiaWxpemVTZWNvbmRzOiAxMSxcbiAgICBzaHV0dGxlSW50ZXJ2YWw6IDguNSxcbiAgICBicmVhY2hDaGFuY2U6IDAuMzUsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnTUlTU0lPTiAwMiAvLyBMVU5BUiBMQUInLFxuICAgIG5hbWU6ICdMdW5hciBSZXNlYXJjaCBSaW5nICgxLjYgbS9zXHUwMEIyKScsXG4gICAgdGFyZ2V0QWM6IDEuNixcbiAgICBzdGFiaWxpemVTZWNvbmRzOiAxMCxcbiAgICBzaHV0dGxlSW50ZXJ2YWw6IDguMCxcbiAgICBicmVhY2hDaGFuY2U6IDAuNDUsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnTUlTU0lPTiAwMyAvLyBNQVJUSUFOIEhBQklUQVQnLFxuICAgIG5hbWU6ICdNYXJzIEdyYXZpdHkgQWRhcHRhdGlvbiAoMy43IG0vc1x1MDBCMiknLFxuICAgIHRhcmdldEFjOiAzLjcsXG4gICAgc3RhYmlsaXplU2Vjb25kczogMTEsXG4gICAgc2h1dHRsZUludGVydmFsOiA3LjIsXG4gICAgYnJlYWNoQ2hhbmNlOiAwLjU1LFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ01JU1NJT04gMDQgLy8gSEVBVlkgQ0VOVFJJRlVHRScsXG4gICAgbmFtZTogJzEuNUcgU3RydWN0dXJhbCBUZXN0ICgxNC43IG0vc1x1MDBCMiknLFxuICAgIHRhcmdldEFjOiAxNC43LFxuICAgIHN0YWJpbGl6ZVNlY29uZHM6IDEyLFxuICAgIHNodXR0bGVJbnRlcnZhbDogNi44LFxuICAgIGJyZWFjaENoYW5jZTogMC42NSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdNSVNTSU9OIDA1IC8vIFBFQUsgVFJBRkZJQycsXG4gICAgbmFtZTogJ0VhcnRoIFN0YW5kYXJkIFx1MjAxNCBIZWF2eSBEb2NraW5nICg5LjggbS9zXHUwMEIyKScsXG4gICAgdGFyZ2V0QWM6IDkuOCxcbiAgICBzdGFiaWxpemVTZWNvbmRzOiAxNCxcbiAgICBzaHV0dGxlSW50ZXJ2YWw6IDUuNSxcbiAgICBicmVhY2hDaGFuY2U6IDAuNzUsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TWlzc2lvbkZvckluZGV4KGluZGV4OiBudW1iZXIpOiBNaXNzaW9uQ29uZmlnIHtcbiAgaWYgKGluZGV4IDwgTUlTU0lPTlMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIE1JU1NJT05TW2luZGV4XTtcbiAgfVxuICBjb25zdCBjeWNsZVRhcmdldHMgPSBbOS44LCA2LjIsIDEyLjUsIDMuNywgMTUuMl07XG4gIGNvbnN0IHRhcmdldEFjID0gY3ljbGVUYXJnZXRzWyhpbmRleCAtIE1JU1NJT05TLmxlbmd0aCkgJSBjeWNsZVRhcmdldHMubGVuZ3RoXTtcbiAgY29uc3QgdGllciA9IGluZGV4ICsgMTtcbiAgcmV0dXJuIHtcbiAgICBpZDogdGllcixcbiAgICBjb2RlOiBgTUlTU0lPTiAke1N0cmluZyh0aWVyKS5wYWRTdGFydCgyLCAnMCcpfSAvLyBFTkRMRVNTIE9QU2AsXG4gICAgbmFtZTogYE9yYml0YWwgQ2FsaWJyYXRpb24gKCR7dGFyZ2V0QWMudG9GaXhlZCgxKX0gbS9zXHUwMEIyKWAsXG4gICAgdGFyZ2V0QWMsXG4gICAgc3RhYmlsaXplU2Vjb25kczogMTMsXG4gICAgc2h1dHRsZUludGVydmFsOiBNYXRoLm1heCg0LjIsIDYuMiAtIChpbmRleCAtIE1JU1NJT05TLmxlbmd0aCkgKiAwLjI1KSxcbiAgICBicmVhY2hDaGFuY2U6IDAuOCxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRvbGVyYW5jZUZvclNwZWVkKG11bHQ6IFNwZWVkTXVsdGlwbGllcik6IG51bWJlciB7XG4gIGlmIChtdWx0ID09PSAxKSByZXR1cm4gMC44O1xuICBpZiAobXVsdCA9PT0gMikgcmV0dXJuIDAuNTU7XG4gIHJldHVybiAwLjM1O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RG9ja2luZ1JhdGVGb3JTcGVlZChtdWx0OiBTcGVlZE11bHRpcGxpZXIpOiBudW1iZXIge1xuICBpZiAobXVsdCA9PT0gMSkgcmV0dXJuIDEuMDtcbiAgaWYgKG11bHQgPT09IDIpIHJldHVybiAxLjU1O1xuICByZXR1cm4gMi4xNTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVDZW50cmlwZXRhbEFjY2VsKHY6IG51bWJlciwgcjogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3Qgc2FmZVIgPSBNYXRoLm1heCgxLCByKTtcbiAgcmV0dXJuICh2ICogdikgLyBzYWZlUjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVBbmd1bGFyVmVsb2NpdHkodjogbnVtYmVyLCByOiBudW1iZXIpOiBudW1iZXIge1xuICBjb25zdCBzYWZlUiA9IE1hdGgubWF4KDEsIHIpO1xuICByZXR1cm4gdiAvIHNhZmVSO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVRldGhlclRlbnNpb25LTihhYzogbnVtYmVyLCBtYXNzS2cgPSBQT0RfTUFTU19LRyk6IG51bWJlciB7XG4gIHJldHVybiAobWFzc0tnICogYWMpIC8gMTAwMDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNsYXNzaWZ5R3Jhdml0eShhYzogbnVtYmVyLCB0YXJnZXRBYzogbnVtYmVyLCB0b2xlcmFuY2U6IG51bWJlcik6IEdyYXZpdHlTdGF0dXMge1xuICBpZiAoYWMgPj0gQ1JJVElDQUxfQUMpIHJldHVybiAnY3JpdGljYWxfaGlnaF9nJztcbiAgaWYgKGFjID4gdGFyZ2V0QWMgKyB0b2xlcmFuY2UpIHJldHVybiAnaGlnaF9nJztcbiAgaWYgKGFjIDwgdGFyZ2V0QWMgLSB0b2xlcmFuY2UpIHJldHVybiAnbG93X2cnO1xuICByZXR1cm4gJ25vbWluYWwnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xhbXAodmFsOiBudW1iZXIsIG1pbjogbnVtYmVyLCBtYXg6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBNYXRoLm1heChtaW4sIE1hdGgubWluKG1heCwgdmFsKSk7XG59XG4iLCAiaW1wb3J0IHsgR0FVR0VfTUFYX0FDLCBjbGFtcCB9IGZyb20gJy4vcGh5c2ljcyc7XG5pbXBvcnQgdHlwZSB7IFNwZWVkTXVsdGlwbGllciwgVGVsZW1ldHJ5U25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU3RhdGlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3RhdGlvblNjZW5lJztcbmltcG9ydCB0eXBlIHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWxhcm1GcmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdhbGFybS1mcmFtZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVGV0aGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi10ZXRoZXItYWN0aW9uJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBzbGlkZXJWID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci12JykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzbGlkZXJSID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NsaWRlci1yJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2YWxWID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHZhbFIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXInKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBtaXNzaW9uQ29kZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWlzc2lvbi1jb2RlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IG1pc3Npb25OYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1taXNzaW9uLW5hbWUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJvZ3Jlc3NQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLXBjdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBwcm9ncmVzc0ZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLWZpbGwnKSE7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB0YXJnZXRBY0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJnZXQtYWMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFyZ2luQWNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbWFyZ2luLWFjJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGFjTGl2ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hYy1saXZlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVxVkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lcS12JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGVxUkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lcS1yJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHRhcmdldFpvbmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0LXpvbmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWNOZWVkbGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWMtbmVlZGxlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdTdGF0ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nLXN0YXRlJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGlwc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1pbnRlZ3JpdHktcGlwcycpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0ZW5zaW9uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRlbnNpb24nKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYWxlcnQtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnb0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBnb01pc3Npb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLW1pc3Npb25zJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGdvUmVhc29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXJlYXNvbicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtaGludCcpITtcblxuICBwcml2YXRlIHJlYWRvbmx5IHNwZWVkQnV0dG9ucyA9IEFycmF5LmZyb20oXG4gICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5zcGVlZC1idG4nKSxcbiAgKTtcblxuICBwcml2YXRlIHNjZW5lOiBTdGF0aW9uU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBpc0RyYWdnaW5nViA9IGZhbHNlO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdSID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFN0YXRpb25TY2VuZSwgYXVkaW86IEF1ZGlvTWFuYWdlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbCBoaW50XG4gICAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnQudGV4dENvbnRlbnQgPSAnRHJhZyBzbGlkZXJzIG9yIHRhcCArL1x1MjIxMiB0byB0dW5lIHYgJiByIFx1MjAyMiBUYXAgcmVkIGh1YiBoYXRjaGVzIHRvIHNlYWwnO1xuICAgIH1cblxuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigncmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ0xBVU5DSCBGTElHSFQgREVDSyc7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigndGVsZW1ldHJ5JywgKHNuYXA6IFRlbGVtZXRyeVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcihzbmFwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEUnIDogJ1NGWCc7XG4gICAgfSk7XG5cbiAgICAvLyBWZWxvY2l0eSBzbGlkZXJcbiAgICB0aGlzLnNsaWRlclYuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nViA9IHRydWU7XG4gICAgfSk7XG4gICAgY29uc3QgZW5kViA9ICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1YgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuc2xpZGVyVi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRWKTtcbiAgICB0aGlzLnNsaWRlclYuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIGVuZFYpO1xuICAgIHRoaXMuc2xpZGVyVi5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IG5leHRWID0gcGFyc2VGbG9hdCh0aGlzLnNsaWRlclYudmFsdWUpO1xuICAgICAgdGhpcy5zY2VuZS5zZXRQYXJhbXMobmV4dFYsIHRoaXMuc2NlbmUuZ2V0VGVsZW1ldHJ5KCkucik7XG4gICAgfSk7XG5cbiAgICAvLyBSYWRpdXMgc2xpZGVyXG4gICAgdGhpcy5zbGlkZXJSLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1IgPSB0cnVlO1xuICAgIH0pO1xuICAgIGNvbnN0IGVuZFIgPSAoKSA9PiB7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdSID0gZmFsc2U7XG4gICAgfTtcbiAgICB0aGlzLnNsaWRlclIuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZW5kUik7XG4gICAgdGhpcy5zbGlkZXJSLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmRSKTtcbiAgICB0aGlzLnNsaWRlclIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0UiA9IHBhcnNlRmxvYXQodGhpcy5zbGlkZXJSLnZhbHVlKTtcbiAgICAgIHRoaXMuc2NlbmUuc2V0UGFyYW1zKHRoaXMuc2NlbmUuZ2V0VGVsZW1ldHJ5KCkudiwgbmV4dFIpO1xuICAgIH0pO1xuXG4gICAgLy8gU3RlcCBidXR0b25zXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12LW1pbnVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHRoaXMuc2NlbmUuYWRqdXN0VigtMC41KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXYtcGx1cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnNjZW5lLmFkanVzdFYoMC41KTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXItbWludXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNDUpO1xuICAgICAgdGhpcy5zY2VuZS5hZGp1c3RSKC0yKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXItcGx1cycpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLnNjZW5lLmFkanVzdFIoMik7XG4gICAgfSk7XG5cbiAgICAvLyBTcGVlZCBtdWx0aXBsaWVyIGJ1dHRvbnNcbiAgICBmb3IgKGNvbnN0IGJ0biBvZiB0aGlzLnNwZWVkQnV0dG9ucykge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBjb25zdCBtdWx0ID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNwZWVkKSBhcyBTcGVlZE11bHRpcGxpZXI7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0U3BlZWRNdWx0aXBsaWVyKG11bHQpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3V0IHRldGhlciAvIHJlY29ubmVjdCBwb2RzIGJ1dHRvblxuICAgIHRoaXMuYnRuVGV0aGVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGNvbnN0IHNuYXAgPSB0aGlzLnNjZW5lLmdldFRlbGVtZXRyeSgpO1xuICAgICAgaWYgKHNuYXAuZGV0YWNoZWRDb3VudCA+IDApIHtcbiAgICAgICAgdGhpcy5zY2VuZS5yZWNvbm5lY3RQb2RzKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNjZW5lLmN1dFRldGhlcigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoc25hcDogVGVsZW1ldHJ5U25hcHNob3QpOiB2b2lkIHtcbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5hbGFybUZyYW1lLmNsYXNzTGlzdC50b2dnbGUoJ2FsYXJtLWFjdGl2ZScsIHNuYXAuYWxhcm1BY3RpdmUpO1xuXG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLmdvU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgICB0aGlzLmdvQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmJlc3RTY29yZSk7XG4gICAgICB0aGlzLmdvTWlzc2lvbnMudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5taXNzaW9uc0NsZWFyZWQpO1xuICAgICAgdGhpcy5nb1JlYXNvbi50ZXh0Q29udGVudCA9IHNuYXAuZ2FtZW92ZXJSZWFzb24gfHwgJ1N0YXRpb24gaW50ZWdyaXR5IGxvc3QuJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNaXNzaW9uICYgcHJvZ3Jlc3NcbiAgICB0aGlzLm1pc3Npb25Db2RlLnRleHRDb250ZW50ID0gc25hcC5taXNzaW9uQ29kZTtcbiAgICB0aGlzLm1pc3Npb25OYW1lLnRleHRDb250ZW50ID0gc25hcC5taXNzaW9uTmFtZTtcbiAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKHNuYXAucHJvZ3Jlc3MgKiAxMDApO1xuICAgIHRoaXMucHJvZ3Jlc3NQY3QudGV4dENvbnRlbnQgPSBgJHtwY3R9JWA7XG4gICAgdGhpcy5wcm9ncmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICAvLyBMaXZlIGZvcm11bGEgJiBncmF2aXR5IG1ldGVyXG4gICAgdGhpcy50YXJnZXRBY0VsLnRleHRDb250ZW50ID0gc25hcC50YXJnZXRBYy50b0ZpeGVkKDIpO1xuICAgIHRoaXMubWFyZ2luQWNFbC50ZXh0Q29udGVudCA9IHNuYXAudG9sZXJhbmNlLnRvRml4ZWQoMik7XG4gICAgdGhpcy5hY0xpdmVFbC50ZXh0Q29udGVudCA9IGAke3NuYXAuYWMudG9GaXhlZCgyKX0gbS9zXHUwMEIyYDtcbiAgICB0aGlzLmFjTGl2ZUVsLmNsYXNzTmFtZSA9XG4gICAgICBzbmFwLmdyYXZpdHlTdGF0dXMgPT09ICdub21pbmFsJ1xuICAgICAgICA/ICdhYy12YWwnXG4gICAgICAgIDogc25hcC5ncmF2aXR5U3RhdHVzID09PSAnY3JpdGljYWxfaGlnaF9nJ1xuICAgICAgICAgID8gJ2FjLXZhbCBkYW5nZXInXG4gICAgICAgICAgOiAnYWMtdmFsIHdhcm4nO1xuICAgIHRoaXMuZXFWRWwudGV4dENvbnRlbnQgPSBzbmFwLnYudG9GaXhlZCgxKTtcbiAgICB0aGlzLmVxUkVsLnRleHRDb250ZW50ID0gc25hcC5yLnRvRml4ZWQoMCk7XG5cbiAgICBjb25zdCBsb3dQY3QgPSBjbGFtcCgoKHNuYXAudGFyZ2V0QWMgLSBzbmFwLnRvbGVyYW5jZSkgLyBHQVVHRV9NQVhfQUMpICogMTAwLCAwLCAxMDApO1xuICAgIGNvbnN0IGhpZ2hQY3QgPSBjbGFtcCgoKHNuYXAudGFyZ2V0QWMgKyBzbmFwLnRvbGVyYW5jZSkgLyBHQVVHRV9NQVhfQUMpICogMTAwLCAwLCAxMDApO1xuICAgIHRoaXMudGFyZ2V0Wm9uZUVsLnN0eWxlLmxlZnQgPSBgJHtsb3dQY3R9JWA7XG4gICAgdGhpcy50YXJnZXRab25lRWwuc3R5bGUud2lkdGggPSBgJHtNYXRoLm1heCgyLCBoaWdoUGN0IC0gbG93UGN0KX0lYDtcblxuICAgIGNvbnN0IG5lZWRsZVBjdCA9IGNsYW1wKChzbmFwLmFjIC8gR0FVR0VfTUFYX0FDKSAqIDEwMCwgMCwgMTAwKTtcbiAgICB0aGlzLmFjTmVlZGxlRWwuc3R5bGUubGVmdCA9IGAke25lZWRsZVBjdH0lYDtcblxuICAgIGNvbnN0IGdWYWwgPSBzbmFwLmFjIC8gOS44O1xuICAgIGNvbnN0IHN0YXRlTGFiZWwgPVxuICAgICAgc25hcC5ncmF2aXR5U3RhdHVzID09PSAnbm9taW5hbCdcbiAgICAgICAgPyBgTk9NSU5BTCAke2dWYWwudG9GaXhlZCgyKX0gR2BcbiAgICAgICAgOiBzbmFwLmdyYXZpdHlTdGF0dXMgPT09ICdsb3dfZydcbiAgICAgICAgICA/IGBMT1ctRyAke2dWYWwudG9GaXhlZCgyKX0gR2BcbiAgICAgICAgICA6IGBISUdILUcgJHtnVmFsLnRvRml4ZWQoMil9IEdgO1xuICAgIHRoaXMuZ1N0YXRlRWwudGV4dENvbnRlbnQgPSBzdGF0ZUxhYmVsO1xuXG4gICAgLy8gU2NvcmUgJiBpbnRlZ3JpdHlcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgY29uc3QgcGlwcyA9IHRoaXMucGlwc0VsLmNoaWxkcmVuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGlwcy5sZW5ndGg7IGkrKykge1xuICAgICAgcGlwc1tpXS5jbGFzc0xpc3QudG9nZ2xlKCdsb3N0JywgaSA+PSBzbmFwLmxpdmVzKTtcbiAgICB9XG5cbiAgICAvLyBTbGlkZXJzICYgcmVhZG91dHNcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1YpIHtcbiAgICAgIHRoaXMuc2xpZGVyVi52YWx1ZSA9IHNuYXAudi50b0ZpeGVkKDEpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1IpIHtcbiAgICAgIHRoaXMuc2xpZGVyUi52YWx1ZSA9IHNuYXAuci50b0ZpeGVkKDApO1xuICAgIH1cbiAgICB0aGlzLnZhbFYudGV4dENvbnRlbnQgPSBgJHtzbmFwLnYudG9GaXhlZCgxKX0gbS9zYDtcbiAgICB0aGlzLnZhbFIudGV4dENvbnRlbnQgPSBgJHtzbmFwLnIudG9GaXhlZCgwKX0gbWA7XG4gICAgdGhpcy50ZW5zaW9uRWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRlbnNpb25LTi50b0ZpeGVkKDEpfSBrTmA7XG5cbiAgICAvLyBTcGVlZCBidXR0b25zXG4gICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5zcGVlZEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBOdW1iZXIoYnRuLmRhdGFzZXQuc3BlZWQpID09PSBzbmFwLnNwZWVkTXVsdGlwbGllcik7XG4gICAgfVxuXG4gICAgLy8gVGV0aGVyIGJ1dHRvbiBtb2RlXG4gICAgaWYgKHNuYXAuZGV0YWNoZWRDb3VudCA+IDApIHtcbiAgICAgIHRoaXMuYnRuVGV0aGVyLnRleHRDb250ZW50ID0gJ1JFQ09OTkVDVCBQT0RTJztcbiAgICAgIHRoaXMuYnRuVGV0aGVyLmNsYXNzTGlzdC5hZGQoJ3JlY292ZXInKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5UZXRoZXIudGV4dENvbnRlbnQgPSAnQ1VUIFRFVEhFUic7XG4gICAgICB0aGlzLmJ0blRldGhlci5jbGFzc0xpc3QucmVtb3ZlKCdyZWNvdmVyJyk7XG4gICAgfVxuXG4gICAgLy8gQWxlcnQgYmFubmVyXG4gICAgaWYgKHNuYXAuYWxlcnRUZXh0KSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLnRleHRDb250ZW50ID0gc25hcC5hbGVydFRleHQ7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTmFtZSA9IGBzaG93ICR7c25hcC5hbGVydExldmVsIHx8ICdpbmZvJ31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFsZXJ0QmFubmVyLmNsYXNzTmFtZSA9ICcnO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQge1xuICBDUklUSUNBTF9BQyxcbiAgTUFYX1IsXG4gIE1BWF9WLFxuICBNSU5fUixcbiAgTUlOX1YsXG4gIGNsYW1wLFxuICBjbGFzc2lmeUdyYXZpdHksXG4gIGNvbXB1dGVBbmd1bGFyVmVsb2NpdHksXG4gIGNvbXB1dGVDZW50cmlwZXRhbEFjY2VsLFxuICBjb21wdXRlVGV0aGVyVGVuc2lvbktOLFxuICBnZXREb2NraW5nUmF0ZUZvclNwZWVkLFxuICBnZXRNaXNzaW9uRm9ySW5kZXgsXG4gIGdldFRvbGVyYW5jZUZvclNwZWVkLFxufSBmcm9tICcuLi9waHlzaWNzJztcbmltcG9ydCB0eXBlIHtcbiAgQnVsa2hlYWRSdW50aW1lLFxuICBQb2RSdW50aW1lLFxuICBTY3JlZW5Nb2RlLFxuICBTaHV0dGxlUnVudGltZSxcbiAgU3BlZWRNdWx0aXBsaWVyLFxuICBUZWxlbWV0cnlTbmFwc2hvdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZEJlc3RTY29yZSwgc2F2ZUJlc3RTY29yZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuY29uc3QgUE9EX0NPVU5UID0gNDtcbmNvbnN0IE1BWF9MSVZFUyA9IDM7XG5cbmV4cG9ydCBjbGFzcyBTdGF0aW9uU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIC8vIFNjcmVlbiAmIHNpbXVsYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtaXNzaW9uSW5kZXggPSAwO1xuICBwcml2YXRlIG1pc3Npb25zQ2xlYXJlZCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSBNQVhfTElWRVM7XG4gIHByaXZhdGUgc3BlZWRNdWx0aXBsaWVyOiBTcGVlZE11bHRpcGxpZXIgPSAxO1xuXG4gIC8vIFBoeXNpY3MgcGFyYW1ldGVyc1xuICBwcml2YXRlIHYgPSAyMi4xNDsgLy8gbS9zIChzcXJ0KDkuOCAqIDUwKSBcdTIyNDggMjIuMTQpXG4gIHByaXZhdGUgciA9IDUwLjA7IC8vIG1cbiAgcHJpdmF0ZSByaW5nQW5nbGUgPSAwO1xuICBwcml2YXRlIHN0YWJpbGl6ZVByb2dyZXNzID0gMDsgLy8gMC4uMVxuICBwcml2YXRlIG92ZXJsb2FkVGltZXIgPSAwO1xuICBwcml2YXRlIG91dE9mQm91bmRzVGltZXIgPSAwO1xuICBwcml2YXRlIHNodXR0bGVUaW1lciA9IDQuMjtcbiAgcHJpdmF0ZSBicmVhY2hUaW1lciA9IDExLjA7XG4gIHByaXZhdGUgbmV4dFNodXR0bGVJZCA9IDE7XG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgc2NyZWVuU2hha2UgPSAwO1xuXG4gIC8vIEFsZXJ0IHN0YXRlXG4gIHByaXZhdGUgYWxlcnRUZXh0ID0gJyc7XG4gIHByaXZhdGUgYWxlcnRMZXZlbDogJ2luZm8nIHwgJ3dhcm4nIHwgJ2RhbmdlcicgfCAnJyA9ICcnO1xuICBwcml2YXRlIGFsZXJ0SG9sZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnYW1lb3ZlclJlYXNvbiA9ICcnO1xuXG4gIC8vIEVudGl0aWVzXG4gIHByaXZhdGUgcG9kczogUG9kUnVudGltZVtdID0gW107XG4gIHByaXZhdGUgYnVsa2hlYWRzOiBCdWxraGVhZFJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIHNodXR0bGVzOiBTaHV0dGxlUnVudGltZVtdID0gW107XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgY3ggPSA2NDA7XG4gIHByaXZhdGUgY3kgPSAzNjA7XG4gIHByaXZhdGUgbWF4UmluZ1B4ID0gMjIwO1xuICBwcml2YXRlIG1pblJpbmdQeCA9IDc1O1xuICBwcml2YXRlIGh1YlNjYWxlID0gMC4yNTtcbiAgcHJpdmF0ZSBwb2RTY2FsZSA9IDAuMjI7XG4gIHByaXZhdGUgYnVsa2hlYWRTY2FsZSA9IDAuMTQ7XG4gIHByaXZhdGUgc2h1dHRsZVNjYWxlID0gMC4yNDtcblxuICAvLyBQaGFzZXIgRGlzcGxheSBPYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHViU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBvZFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgYnVsa2hlYWRTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGJ1bGtoZWFkTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc2h1dHRsZVNwcml0ZXMgPSBuZXcgTWFwPG51bWJlciwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPigpO1xuICBwcml2YXRlIGFjTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB2TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0YW5nZW50TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaW5uZWRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlzPzoge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgUzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgT05FOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFRXTzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBUSFJFRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIHRlbGVtZXRyeUFjY3VtID0gMDtcbiAgcHJpdmF0ZSBsYXN0U25hcHNob3QhOiBUZWxlbWV0cnlTbmFwc2hvdDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N0YXRpb25TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0QXVkaW9NYW5hZ2VyKGF1ZGlvOiBBdWRpb01hbmFnZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMubWlzc2lvbnNDbGVhcmVkID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTUFYX0xJVkVTO1xuICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gMTtcbiAgICB0aGlzLnYgPSAyMi4xNDtcbiAgICB0aGlzLnIgPSA1MC4wO1xuICAgIHRoaXMucmluZ0FuZ2xlID0gMDtcbiAgICB0aGlzLnN0YWJpbGl6ZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSAwO1xuICAgIHRoaXMub3V0T2ZCb3VuZHNUaW1lciA9IDA7XG4gICAgdGhpcy5zaHV0dGxlVGltZXIgPSA0LjI7XG4gICAgdGhpcy5icmVhY2hUaW1lciA9IDExLjA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnNjcmVlblNoYWtlID0gMDtcbiAgICB0aGlzLmFsZXJ0VGV4dCA9ICcnO1xuICAgIHRoaXMuYWxlcnRMZXZlbCA9ICcnO1xuICAgIHRoaXMuYWxlcnRIb2xkVGltZXIgPSAwO1xuICAgIHRoaXMuZ2FtZW92ZXJSZWFzb24gPSAnJztcbiAgICB0aGlzLnNodXR0bGVzID0gW107XG4gICAgdGhpcy5zaHV0dGxlU3ByaXRlcy5jbGVhcigpO1xuICAgIHRoaXMucG9kU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuYnVsa2hlYWRTcHJpdGVzID0gW107XG4gICAgdGhpcy5idWxraGVhZExhYmVscyA9IFtdO1xuXG4gICAgdGhpcy5wb2RzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogUE9EX0NPVU5UIH0sIChfLCBpKSA9PiAoe1xuICAgICAgaW5kZXg6IGksXG4gICAgICBiYXNlQW5nbGU6IChpICogTWF0aC5QSSkgLyAyLFxuICAgICAgZGV0YWNoZWQ6IGZhbHNlLFxuICAgICAgeDogMCxcbiAgICAgIHk6IDAsXG4gICAgICB2eDogMCxcbiAgICAgIHZ5OiAwLFxuICAgICAgcm90YXRpb246IDAsXG4gICAgICB0cmFpbDogW10sXG4gICAgfSkpO1xuXG4gICAgdGhpcy5idWxraGVhZHMgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiBQT0RfQ09VTlQgfSwgKF8sIGkpID0+ICh7XG4gICAgICBpbmRleDogaSxcbiAgICAgIGJhc2VBbmdsZTogKGkgKiBNYXRoLlBJKSAvIDIgKyBNYXRoLlBJIC8gNCxcbiAgICAgIGJyZWFjaGVkOiBmYWxzZSxcbiAgICAgIGJyZWFjaFRpbWVyOiAwLFxuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYWNlX2JhY2tkcm9wJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnc3BhY2VfYmFja2Ryb3AnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlX2JhY2tkcm9wLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdGF0aW9uX2h1YicpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXRpb25faHViJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXRpb25faHViLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdoYWJfcG9kJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnaGFiX3BvZCcsICdhc3NldHMvc3ByaXRlcy9oYWJfcG9kLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkb2NraW5nX3NodXR0bGUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdkb2NraW5nX3NodXR0bGUnLCAnYXNzZXRzL3Nwcml0ZXMvZG9ja2luZ19zaHV0dGxlLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdidWxraGVhZF9wYW5lbCcpKSB7XG4gICAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2J1bGtoZWFkX3BhbmVsJywgJ2Fzc2V0cy9zcHJpdGVzL2J1bGtoZWFkX3BhbmVsXzJ4MS5wbmcnLCB7XG4gICAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NwYWNlX2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5odWJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RhdGlvbl9odWInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIDQgaGFiaXRhYmxlIHBvZHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFBPRF9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBwb2RJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaGFiX3BvZCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5wb2RTcHJpdGVzLnB1c2gocG9kSW1nKTtcbiAgICB9XG5cbiAgICAvLyA0IGludGVyYWN0aXZlIGJ1bGtoZWFkIG92ZXJyaWRlIHN3aXRjaGVzIG9uIHRoZSBjZW50cmFsIGh1YlxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgUE9EX0NPVU5UOyBpKyspIHtcbiAgICAgIGNvbnN0IGJoID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICdidWxraGVhZF9wYW5lbCcsIDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgYmgub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICAgICAgdGhpcy5oYW5kbGVCdWxraGVhZENsaWNrKGkpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmJ1bGtoZWFkU3ByaXRlcy5wdXNoKGJoKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1NFQUwhJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTRlNicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzlmMTIzOScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyMilcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5idWxraGVhZExhYmVscy5wdXNoKGxibCk7XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgdmVjdG9yICYgc3RhdGUgbGFiZWxzXG4gICAgdGhpcy5hY0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdhYycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAyNCwgNTgsIDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLnZMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAndicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmVmM2M3JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg3LCAyNCwgNTgsIDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCk7XG5cbiAgICB0aGlzLnRhbmdlbnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSU5FUlRJQTogVEFOR0VOVCBQQVRIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDEyMCwgNTMsIDE1LCAwLjkpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucGlubmVkTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hJR0gtRzogQ1JFVyBQSU5ORUQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTRlNicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTM2LCAxOSwgNTUsIDAuOTIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiAzIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlzID0ge1xuICAgICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIE9ORTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLk9ORSksXG4gICAgICAgIFRXTzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlRXTyksXG4gICAgICAgIFRIUkVFOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVEhSRUUpLFxuICAgICAgICBTUEFDRTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5oYW5kbGVSZXNpemUodGhpcy5zY2FsZS5nYW1lU2l6ZSk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBiZXN0IHNjb3JlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIHZvaWQgbG9hZEJlc3RTY29yZSgpLnRoZW4oKGJlc3QpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIGJlc3QpO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNWaXN1YWxzKCk7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5idXMuZW1pdCgncmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgZ2FtZVNpemUud2lkdGgpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIGdhbWVTaXplLmhlaWdodCk7XG5cbiAgICAvLyBSZXNlcnZlIHNhZmUgbWFyZ2lucyBmb3IgdG9wIEhVRCBhbmQgYm90dG9tIGNvbnRyb2wgZGVja1xuICAgIGNvbnN0IHRvcFNhZmUgPSBoIDwgNDgwID8gNzggOiB3IDwgNjQwID8gMTUwIDogMTA4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBoIDwgNDgwID8gNzIgOiB3IDwgNjQwID8gMTQ4IDogOTg7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTUwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDIwMCwgdyAtIDQwKTtcbiAgICBjb25zdCBwbGF5RGltID0gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEgpO1xuXG4gICAgdGhpcy5jeCA9IHcgKiAwLjU7XG4gICAgdGhpcy5jeSA9IHRvcFNhZmUgKyBhdmFpbEggKiAwLjU7XG5cbiAgICB0aGlzLm1heFJpbmdQeCA9IGNsYW1wKHBsYXlEaW0gKiAwLjQyLCA5MCwgMjYwKTtcbiAgICB0aGlzLm1pblJpbmdQeCA9IGNsYW1wKHBsYXlEaW0gKiAwLjE5LCA1MiwgMTE4KTtcblxuICAgIGNvbnN0IGh1YkRpYW1ldGVyID0gY2xhbXAocGxheURpbSAqIDAuMjQsIDcyLCAxNDYpO1xuICAgIHRoaXMuaHViU2NhbGUgPSBodWJEaWFtZXRlciAvIDUxMjtcbiAgICB0aGlzLnBvZFNjYWxlID0gY2xhbXAocGxheURpbSAqIDAuMTE1LCAzNiwgNjgpIC8gMjU2O1xuICAgIHRoaXMuYnVsa2hlYWRTY2FsZSA9IGNsYW1wKGh1YkRpYW1ldGVyICogMC4yOSwgMjgsIDQ2KSAvIDI1NjtcbiAgICB0aGlzLnNodXR0bGVTY2FsZSA9IGNsYW1wKHBsYXlEaW0gKiAwLjEyNSwgMzgsIDcyKSAvIDI1NjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgc2VhbWxlc3NseVxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KTtcbiAgICAgIGNvbnN0IHNjYWxlWCA9IHcgLyAyMDQ4O1xuICAgICAgY29uc3Qgc2NhbGVZID0gaCAvIDEwMjQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpICogMS4wNCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaHViU3ByaXRlKSB7XG4gICAgICB0aGlzLmh1YlNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmN4LCB0aGlzLmN5KS5zZXRTY2FsZSh0aGlzLmh1YlNjYWxlKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wb2RTcHJpdGVzKSB7XG4gICAgICBwLnNldFNjYWxlKHRoaXMucG9kU2NhbGUpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idWxraGVhZFNwcml0ZXMpIHtcbiAgICAgIGIuc2V0U2NhbGUodGhpcy5idWxraGVhZFNjYWxlKTtcbiAgICAgIC8vIEdlbmVyb3VzID49IDQ0cHggZWZmZWN0aXZlIHRhcCB0YXJnZXRcbiAgICAgIGNvbnN0IGhpdFJhZGl1cyA9IE1hdGgubWF4KDE0NSwgKDI0IC8gTWF0aC5tYXgoMC4wNSwgdGhpcy5idWxraGVhZFNjYWxlKSkpO1xuICAgICAgYi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKDEyOCwgMTI4LCBoaXRSYWRpdXMpLCBQaGFzZXIuR2VvbS5DaXJjbGUuQ29udGFpbnMpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaHV0dGxlU3ByaXRlcy52YWx1ZXMoKSkge1xuICAgICAgcy5zZXRTY2FsZSh0aGlzLnNodXR0bGVTY2FsZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNik7XG4gICAgdGhpcy5yZXNldFJ1blN0YXRlKCk7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2hvd0FsZXJ0KCdNSVNTSU9OIDAxIEFDVElWRSBcdTIwMTQgTUFJTlRBSU4gOS44IG0vc1x1MDBCMicsICdpbmZvJywgMi44KTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNik7XG4gICAgdGhpcy5yZXNldFJ1blN0YXRlKCk7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2hvd0FsZXJ0KCdTVEFUSU9OIFJFTEFVTkNIRUQgXHUyMDE0IFNUQUJJTElaRSBSSU5HJywgJ2luZm8nLCAyLjUpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFJ1blN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbkluZGV4ID0gMDtcbiAgICB0aGlzLm1pc3Npb25zQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLnNwZWVkTXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy52ID0gMjIuMTQ7XG4gICAgdGhpcy5yID0gNTAuMDtcbiAgICB0aGlzLnN0YWJpbGl6ZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSAwO1xuICAgIHRoaXMub3V0T2ZCb3VuZHNUaW1lciA9IDA7XG4gICAgdGhpcy5zaHV0dGxlVGltZXIgPSAzLjg7XG4gICAgdGhpcy5icmVhY2hUaW1lciA9IDEwLjU7XG4gICAgdGhpcy5nYW1lb3ZlclJlYXNvbiA9ICcnO1xuICAgIHRoaXMuY2xlYXJTaHV0dGxlcygpO1xuICAgIGZvciAoY29uc3QgcG9kIG9mIHRoaXMucG9kcykge1xuICAgICAgcG9kLmRldGFjaGVkID0gZmFsc2U7XG4gICAgICBwb2QudHJhaWwgPSBbXTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBiaCBvZiB0aGlzLmJ1bGtoZWFkcykge1xuICAgICAgYmguYnJlYWNoZWQgPSBmYWxzZTtcbiAgICAgIGJoLmJyZWFjaFRpbWVyID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU2h1dHRsZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zaHV0dGxlcyA9IFtdO1xuICAgIGZvciAoY29uc3Qgc3ByIG9mIHRoaXMuc2h1dHRsZVNwcml0ZXMudmFsdWVzKCkpIHtcbiAgICAgIHNwci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2h1dHRsZVNwcml0ZXMuY2xlYXIoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXJhbXModjogbnVtYmVyLCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnYgPSBjbGFtcChOdW1iZXIuaXNGaW5pdGUodikgPyB2IDogdGhpcy52LCBNSU5fViwgTUFYX1YpO1xuICAgIHRoaXMuciA9IGNsYW1wKE51bWJlci5pc0Zpbml0ZShyKSA/IHIgOiB0aGlzLnIsIE1JTl9SLCBNQVhfUik7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0VihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZXRQYXJhbXModGhpcy52ICsgZGVsdGEsIHRoaXMucik7XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0UihkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZXRQYXJhbXModGhpcy52LCB0aGlzLnIgKyBkZWx0YSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BlZWRNdWx0aXBsaWVyKG11bHQ6IFNwZWVkTXVsdGlwbGllcik6IHZvaWQge1xuICAgIHRoaXMuc3BlZWRNdWx0aXBsaWVyID0gbXVsdDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuNSk7XG4gICAgY29uc3QgdG9sID0gZ2V0VG9sZXJhbmNlRm9yU3BlZWQobXVsdCkudG9GaXhlZCgyKTtcbiAgICB0aGlzLnNob3dBbGVydChgT1BTIFNQRUVEICR7bXVsdH1cdTAwRDcgXHUyMDE0IE1BUkdJTiBcdTAwQjEke3RvbH0gbS9zXHUwMEIyYCwgJ2luZm8nLCAyLjApO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIGN1dFRldGhlcihwb2RJbmRleD86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGF0dGFjaGVkID0gdGhpcy5wb2RzLmZpbHRlcigocCkgPT4gIXAuZGV0YWNoZWQpO1xuICAgIGlmIChhdHRhY2hlZC5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPVxuICAgICAgcG9kSW5kZXggIT09IHVuZGVmaW5lZCAmJiAhdGhpcy5wb2RzW3BvZEluZGV4XT8uZGV0YWNoZWRcbiAgICAgICAgPyB0aGlzLnBvZHNbcG9kSW5kZXhdXG4gICAgICAgIDogYXR0YWNoZWRbMF07XG5cbiAgICBjb25zdCByaW5nUHggPSB0aGlzLnJhZGl1c1RvUGl4ZWxzKHRoaXMucik7XG4gICAgY29uc3QgdGhldGEgPSB0aGlzLnJpbmdBbmdsZSArIHRhcmdldC5iYXNlQW5nbGU7XG4gICAgY29uc3Qgb21lZ2EgPSBjb21wdXRlQW5ndWxhclZlbG9jaXR5KHRoaXMudiwgdGhpcy5yKTtcbiAgICAvLyBWaXN1YWwgdGFuZ2VudGlhbCBzcGVlZCBpbiBweC9zXG4gICAgY29uc3QgcHhTcGVlZCA9IGNsYW1wKG9tZWdhICogcmluZ1B4ICogMS40NSwgOTAsIDMyMCk7XG5cbiAgICB0YXJnZXQuZGV0YWNoZWQgPSB0cnVlO1xuICAgIHRhcmdldC54ID0gdGhpcy5jeCArIE1hdGguY29zKHRoZXRhKSAqIHJpbmdQeDtcbiAgICB0YXJnZXQueSA9IHRoaXMuY3kgKyBNYXRoLnNpbih0aGV0YSkgKiByaW5nUHg7XG4gICAgLy8gRXhhY3QgcGVycGVuZGljdWxhciB0YW5nZW50IHZlY3RvciAoLXNpbiBcdTAzQjgsIGNvcyBcdTAzQjgpIGZvciBjb3VudGVyLWNsb2Nrd2lzZSAvIGNsb2Nrd2lzZSByb3RhdGlvblxuICAgIHRhcmdldC52eCA9IC1NYXRoLnNpbih0aGV0YSkgKiBweFNwZWVkO1xuICAgIHRhcmdldC52eSA9IE1hdGguY29zKHRoZXRhKSAqIHB4U3BlZWQ7XG4gICAgdGFyZ2V0LnJvdGF0aW9uID0gdGhldGE7XG4gICAgdGFyZ2V0LnRyYWlsID0gW3sgeDogdGFyZ2V0LngsIHk6IHRhcmdldC55IH1dO1xuXG4gICAgdGhpcy5zY3JlZW5TaGFrZSA9IDg7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndGV0aGVyX3NuYXAnLCAwLjc1KTtcbiAgICB0aGlzLnNob3dBbGVydCgnVEVUSEVSIFNOQVBQRUQgXHUyMDE0IFBPRCBGTFlJTkcgQUxPTkcgVEFOR0VOVCEnLCAnZGFuZ2VyJywgMy40KTtcbiAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbm5lY3RQb2RzKCk6IHZvaWQge1xuICAgIGxldCByZWNvbm5lY3RlZCA9IDA7XG4gICAgZm9yIChjb25zdCBwb2Qgb2YgdGhpcy5wb2RzKSB7XG4gICAgICBpZiAocG9kLmRldGFjaGVkKSB7XG4gICAgICAgIHBvZC5kZXRhY2hlZCA9IGZhbHNlO1xuICAgICAgICBwb2QudHJhaWwgPSBbXTtcbiAgICAgICAgcmVjb25uZWN0ZWQrKztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHJlY29ubmVjdGVkID4gMCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnYnVsa2hlYWRfc2VhbCcsIDAuNik7XG4gICAgICB0aGlzLnNob3dBbGVydCgnTUFHLVRFVEhFUlMgUkVDT05ORUNURUQgXHUyMDE0IFJFU1VNRSBTVEFCSUxJWkFUSU9OJywgJ2luZm8nLCAyLjIpO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlYWxBbGxCdWxraGVhZHMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmJ1bGtoZWFkcy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuYnVsa2hlYWRzW2ldLmJyZWFjaGVkKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQnVsa2hlYWRDbGljayhpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJ1bGtoZWFkQ2xpY2soaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJoID0gdGhpcy5idWxraGVhZHNbaW5kZXhdO1xuICAgIGlmICghYmggfHwgIWJoLmJyZWFjaGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCd1aV9jbGljaycsIDAuMzUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBiaC5icmVhY2hlZCA9IGZhbHNlO1xuICAgIGJoLmJyZWFjaFRpbWVyID0gMDtcbiAgICB0aGlzLnNjb3JlICs9IDE1MCAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyO1xuICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnYnVsa2hlYWRfc2VhbCcsIDAuNzUpO1xuICAgIHRoaXMuc2hvd0FsZXJ0KGBCVUxLSEVBRCAke2luZGV4ICsgMX0gU0VBTEVEICgrJHsxNTAgKiB0aGlzLnNwZWVkTXVsdGlwbGllcn0pYCwgJ2luZm8nLCAyLjApO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhTXMgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxSZWFsdGltZUlucHV0cyhkdCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxSZWFsdGltZUlucHV0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCB2UmF0ZSA9IDEyLjA7IC8vIG0vcyBwZXIgc2VjXG4gICAgY29uc3QgclJhdGUgPSAyOC4wOyAvLyBtIHBlciBzZWNcbiAgICBsZXQgZHYgPSAwO1xuICAgIGxldCBkciA9IDA7XG5cbiAgICBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5XLmlzRG93bikgZHYgKz0gdlJhdGUgKiBkdDtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleXM/LlMuaXNEb3duKSBkdiAtPSB2UmF0ZSAqIGR0O1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXM/LkQuaXNEb3duKSBkciArPSByUmF0ZSAqIGR0O1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LmxlZnQuaXNEb3duIHx8IHRoaXMua2V5cz8uQS5pc0Rvd24pIGRyIC09IHJSYXRlICogZHQ7XG5cbiAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cz8uT05FISkpIHRoaXMuc2V0U3BlZWRNdWx0aXBsaWVyKDEpO1xuICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzPy5UV08hKSkgdGhpcy5zZXRTcGVlZE11bHRpcGxpZXIoMik7XG4gICAgaWYgKFBoYXNlci5JbnB1dC5LZXlib2FyZC5KdXN0RG93bih0aGlzLmtleXM/LlRIUkVFISkpIHRoaXMuc2V0U3BlZWRNdWx0aXBsaWVyKDMpO1xuICAgIGlmIChQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlzPy5TUEFDRSEpKSB7XG4gICAgICBjb25zdCBicmVhY2hlZCA9IHRoaXMuYnVsa2hlYWRzLmZpbmRJbmRleCgoYikgPT4gYi5icmVhY2hlZCk7XG4gICAgICBpZiAoYnJlYWNoZWQgPj0gMCkgdGhpcy5oYW5kbGVCdWxraGVhZENsaWNrKGJyZWFjaGVkKTtcbiAgICB9XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgaWYgKHBhZCkge1xuICAgICAgY29uc3QgYXhYID0gTWF0aC5hYnMocGFkLmF4ZXNbMF0gPz8gMCkgPiAwLjIgPyBwYWQuYXhlc1swXSA6IDA7XG4gICAgICBjb25zdCBheFkgPSBNYXRoLmFicyhwYWQuYXhlc1sxXSA/PyAwKSA+IDAuMiA/IHBhZC5heGVzWzFdIDogMDtcbiAgICAgIGR2ICs9IC1heFkgKiB2UmF0ZSAqIGR0O1xuICAgICAgZHIgKz0gYXhYICogclJhdGUgKiBkdDtcbiAgICB9XG5cbiAgICBpZiAoZHYgIT09IDAgfHwgZHIgIT09IDApIHtcbiAgICAgIHRoaXMudiA9IGNsYW1wKHRoaXMudiArIGR2LCBNSU5fViwgTUFYX1YpO1xuICAgICAgdGhpcy5yID0gY2xhbXAodGhpcy5yICsgZHIsIE1JTl9SLCBNQVhfUik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgaWYgKHRoaXMuc2NyZWVuU2hha2UgPiAwKSB7XG4gICAgICB0aGlzLnNjcmVlblNoYWtlID0gTWF0aC5tYXgoMCwgdGhpcy5zY3JlZW5TaGFrZSAtIGR0ICogMjgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5hbGVydEhvbGRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYWxlcnRIb2xkVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmFsZXJ0SG9sZFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYWxlcnRIb2xkVGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5hbGVydFRleHQgPSAnJztcbiAgICAgICAgdGhpcy5hbGVydExldmVsID0gJyc7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3Qgb21lZ2EgPSBjb21wdXRlQW5ndWxhclZlbG9jaXR5KHRoaXMudiwgdGhpcy5yKTtcbiAgICAvLyBLZWVwIHZpc3VhbCBhbmd1bGFyIHNwaW4gc21vb3RoIGFuZCBsZWdpYmxlXG4gICAgY29uc3QgdmlzdWFsT21lZ2EgPSBjbGFtcChvbWVnYSAqIDEuMzUsIDAuMTQsIDMuOCk7XG4gICAgdGhpcy5yaW5nQW5nbGUgPSAodGhpcy5yaW5nQW5nbGUgKyB2aXN1YWxPbWVnYSAqIGR0KSAlIChNYXRoLlBJICogMik7XG5cbiAgICAvLyBVcGRhdGUgZGV0YWNoZWQgcG9kcyBmbHlpbmcgb2ZmIGFsb25nIHRoZWlyIGV4YWN0IHRhbmdlbnQgbGluZSAoTmV3dG9uJ3MgMXN0IExhdylcbiAgICBmb3IgKGNvbnN0IHBvZCBvZiB0aGlzLnBvZHMpIHtcbiAgICAgIGlmIChwb2QuZGV0YWNoZWQpIHtcbiAgICAgICAgcG9kLnggKz0gcG9kLnZ4ICogZHQ7XG4gICAgICAgIHBvZC55ICs9IHBvZC52eSAqIGR0O1xuICAgICAgICBwb2Qucm90YXRpb24gKz0gMC42NSAqIGR0O1xuICAgICAgICBjb25zdCBsYXN0ID0gcG9kLnRyYWlsW3BvZC50cmFpbC5sZW5ndGggLSAxXTtcbiAgICAgICAgaWYgKCFsYXN0IHx8IE1hdGguaHlwb3QocG9kLnggLSBsYXN0LngsIHBvZC55IC0gbGFzdC55KSA+IDgpIHtcbiAgICAgICAgICBwb2QudHJhaWwucHVzaCh7IHg6IHBvZC54LCB5OiBwb2QueSB9KTtcbiAgICAgICAgICBpZiAocG9kLnRyYWlsLmxlbmd0aCA+IDQyKSBwb2QudHJhaWwuc2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGVwR2FtZXBsYXkoZHQpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1Zpc3VhbHMoKTtcblxuICAgIHRoaXMudGVsZW1ldHJ5QWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudGVsZW1ldHJ5QWNjdW0gPj0gMC4wNSkge1xuICAgICAgdGhpcy50ZWxlbWV0cnlBY2N1bSA9IDA7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBHYW1lcGxheShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWlzc2lvbiA9IGdldE1pc3Npb25Gb3JJbmRleCh0aGlzLm1pc3Npb25JbmRleCk7XG4gICAgY29uc3QgdG9sZXJhbmNlID0gZ2V0VG9sZXJhbmNlRm9yU3BlZWQodGhpcy5zcGVlZE11bHRpcGxpZXIpO1xuICAgIGNvbnN0IGFjID0gY29tcHV0ZUNlbnRyaXBldGFsQWNjZWwodGhpcy52LCB0aGlzLnIpO1xuICAgIGNvbnN0IHN0YXR1cyA9IGNsYXNzaWZ5R3Jhdml0eShhYywgbWlzc2lvbi50YXJnZXRBYywgdG9sZXJhbmNlKTtcbiAgICBjb25zdCByYXRlID0gZ2V0RG9ja2luZ1JhdGVGb3JTcGVlZCh0aGlzLnNwZWVkTXVsdGlwbGllcik7XG4gICAgY29uc3QgZGV0YWNoZWRDb3VudCA9IHRoaXMucG9kcy5maWx0ZXIoKHApID0+IHAuZGV0YWNoZWQpLmxlbmd0aDtcbiAgICBjb25zdCBicmVhY2hlZENvdW50ID0gdGhpcy5idWxraGVhZHMuZmlsdGVyKChiKSA9PiBiLmJyZWFjaGVkKS5sZW5ndGg7XG5cbiAgICAvLyAxLiBTdGFiaWxpemF0aW9uIHByb2dyZXNzIHdoZW4gaW4gbm9taW5hbCBncmF2aXR5IHdpdGggYWxsIHBvZHMgYXR0YWNoZWQgJiBzZWFsZWRcbiAgICBpZiAoc3RhdHVzID09PSAnbm9taW5hbCcgJiYgZGV0YWNoZWRDb3VudCA9PT0gMCAmJiBicmVhY2hlZENvdW50ID09PSAwKSB7XG4gICAgICB0aGlzLnN0YWJpbGl6ZVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5zdGFiaWxpemVQcm9ncmVzcyArIChkdCAqIHJhdGUpIC8gbWlzc2lvbi5zdGFiaWxpemVTZWNvbmRzKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gZHQgKiA0NSAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyO1xuICAgICAgdGhpcy5vdmVybG9hZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5vdmVybG9hZFRpbWVyIC0gZHQgKiAyLjApO1xuICAgICAgdGhpcy5vdXRPZkJvdW5kc1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5vdXRPZkJvdW5kc1RpbWVyIC0gZHQgKiAxLjUpO1xuXG4gICAgICBpZiAodGhpcy5zdGFiaWxpemVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVNaXNzaW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2xpZ2h0IGRlY2F5IHdoZW4gb3V0IG9mIGJvdW5kcyBvciBicmVhY2hlZFxuICAgICAgdGhpcy5zdGFiaWxpemVQcm9ncmVzcyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhYmlsaXplUHJvZ3Jlc3MgLSBkdCAqIDAuMDM1KTtcbiAgICAgIGlmIChzdGF0dXMgIT09ICdub21pbmFsJykge1xuICAgICAgICB0aGlzLm91dE9mQm91bmRzVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLm91dE9mQm91bmRzVGltZXIgPiAxLjApIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5QWxhcm1QdWxzZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gSGlnaC1HIGNyaXRpY2FsIG92ZXJsb2FkIC0+IFRldGhlciBzbmFwIVxuICAgIGlmIChzdGF0dXMgPT09ICdjcml0aWNhbF9oaWdoX2cnKSB7XG4gICAgICB0aGlzLm92ZXJsb2FkVGltZXIgKz0gZHQ7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5QWxhcm1QdWxzZSgpO1xuICAgICAgaWYgKHRoaXMub3ZlcmxvYWRUaW1lciA+PSAyLjYgJiYgZGV0YWNoZWRDb3VudCA8IFBPRF9DT1VOVCkge1xuICAgICAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmN1dFRldGhlcigpO1xuICAgICAgICB0aGlzLmRhbWFnZVN0YXRpb24oJ1RldGhlciBzbmFwcGVkIHVuZGVyIGNyaXRpY2FsIGNlbnRyaXBldGFsIGxvYWQhJyk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm92ZXJsb2FkVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLm92ZXJsb2FkVGltZXIgLSBkdCk7XG4gICAgfVxuXG4gICAgLy8gMy4gQnVsa2hlYWQgYnJlYWNoIHRpbWVyc1xuICAgIGZvciAoY29uc3QgYmggb2YgdGhpcy5idWxraGVhZHMpIHtcbiAgICAgIGlmIChiaC5icmVhY2hlZCkge1xuICAgICAgICBiaC5icmVhY2hUaW1lciArPSBkdDtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheUFsYXJtUHVsc2UoKTtcbiAgICAgICAgaWYgKGJoLmJyZWFjaFRpbWVyID49IDExLjApIHtcbiAgICAgICAgICBiaC5icmVhY2hlZCA9IGZhbHNlO1xuICAgICAgICAgIGJoLmJyZWFjaFRpbWVyID0gMDtcbiAgICAgICAgICB0aGlzLmRhbWFnZVN0YXRpb24oJ1Vuc2VhbGVkIGJ1bGtoZWFkIGJyZWFjaCBkZXByZXNzdXJpemVkIGh1YiBzZWN0b3IhJyk7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBTcGF3biBkb2NraW5nIHNodXR0bGVzXG4gICAgdGhpcy5zaHV0dGxlVGltZXIgLT0gZHQgKiByYXRlO1xuICAgIGlmICh0aGlzLnNodXR0bGVUaW1lciA8PSAwICYmIHRoaXMuc2h1dHRsZXMubGVuZ3RoIDwgMikge1xuICAgICAgdGhpcy5zcGF3blNodXR0bGUoKTtcbiAgICAgIHRoaXMuc2h1dHRsZVRpbWVyID0gbWlzc2lvbi5zaHV0dGxlSW50ZXJ2YWw7XG4gICAgfVxuXG4gICAgLy8gNS4gUGVyaW9kaWMgYnVsa2hlYWQgYnJlYWNoIGhhemFyZFxuICAgIHRoaXMuYnJlYWNoVGltZXIgLT0gZHQgKiAoMC44ICsgMC4yNSAqIHRoaXMuc3BlZWRNdWx0aXBsaWVyKTtcbiAgICBpZiAodGhpcy5icmVhY2hUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLmJyZWFjaFRpbWVyID0gY2xhbXAoMTIuNSAtIHRoaXMubWlzc2lvbkluZGV4ICogMC44LCA3LjAsIDEyLjUpO1xuICAgICAgaWYgKGJyZWFjaGVkQ291bnQgPCAyICYmIE1hdGgucmFuZG9tKCkgPCBtaXNzaW9uLmJyZWFjaENoYW5jZSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJSYW5kb21CcmVhY2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBBZHZhbmNlIGFjdGl2ZSBzaHV0dGxlc1xuICAgIHRoaXMudXBkYXRlU2h1dHRsZXMoZHQgKiByYXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVNaXNzaW9uKCk6IHZvaWQge1xuICAgIHRoaXMubWlzc2lvbnNDbGVhcmVkKys7XG4gICAgY29uc3QgYm9udXMgPSA1MDAgKiB0aGlzLnNwZWVkTXVsdGlwbGllcjtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG4gICAgdGhpcy5taXNzaW9uSW5kZXgrKztcbiAgICB0aGlzLnN0YWJpbGl6ZVByb2dyZXNzID0gMDtcbiAgICB0aGlzLmNsZWFyU2h1dHRsZXMoKTtcbiAgICB0aGlzLnJlY29ubmVjdFBvZHMoKTtcbiAgICBmb3IgKGNvbnN0IGJoIG9mIHRoaXMuYnVsa2hlYWRzKSB7XG4gICAgICBiaC5icmVhY2hlZCA9IGZhbHNlO1xuICAgICAgYmguYnJlYWNoVGltZXIgPSAwO1xuICAgIH1cbiAgICBjb25zdCBuZXh0ID0gZ2V0TWlzc2lvbkZvckluZGV4KHRoaXMubWlzc2lvbkluZGV4KTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdsZXZlbF9jbGVhcicsIDAuNzUpO1xuICAgIHRoaXMuc2hvd0FsZXJ0KGBNSVNTSU9OIENMRUFSRUQgKCske2JvbnVzfSkhIE5FWFQgVEFSR0VUOiAke25leHQudGFyZ2V0QWMudG9GaXhlZCgxKX0gbS9zXHUwMEIyYCwgJ2luZm8nLCAzLjQpO1xuICAgIHRoaXMuZW1pdFRlbGVtZXRyeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkYW1hZ2VTdGF0aW9uKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLnNjcmVlblNoYWtlID0gMTA7XG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW5Nb2RlID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZ2FtZW92ZXJSZWFzb24gPSByZWFzb247XG4gICAgICB0aGlzLnVwZGF0ZUJlc3RTY29yZSgpO1xuICAgICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd0FsZXJ0KGAke3JlYXNvbn0gKCR7dGhpcy5saXZlc30gSU5URUdSSVRZIExFRlQpYCwgJ2RhbmdlcicsIDMuMik7XG4gICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJSYW5kb21CcmVhY2goKTogdm9pZCB7XG4gICAgY29uc3Qgc2VhbGVkID0gdGhpcy5idWxraGVhZHMuZmlsdGVyKChiKSA9PiAhYi5icmVhY2hlZCk7XG4gICAgaWYgKHNlYWxlZC5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBwaWNrID0gc2VhbGVkW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHNlYWxlZC5sZW5ndGgpXTtcbiAgICBwaWNrLmJyZWFjaGVkID0gdHJ1ZTtcbiAgICBwaWNrLmJyZWFjaFRpbWVyID0gMDtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5QWxhcm1QdWxzZSgpO1xuICAgIHRoaXMuc2hvd0FsZXJ0KGBCUkVBQ0ggT04gQlVMS0hFQUQgJHtwaWNrLmluZGV4ICsgMX0gXHUyMDE0IENMSUNLIEhBVENIIFRPIFNFQUwhYCwgJ2RhbmdlcicsIDMuMik7XG4gICAgdGhpcy5lbWl0VGVsZW1ldHJ5KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU2h1dHRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhdHRhY2hlZFBvZHMgPSB0aGlzLnBvZHMuZmlsdGVyKChwKSA9PiAhcC5kZXRhY2hlZCk7XG4gICAgaWYgKGF0dGFjaGVkUG9kcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCB0YXJnZXQgPSBhdHRhY2hlZFBvZHNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXR0YWNoZWRQb2RzLmxlbmd0aCldO1xuICAgIGNvbnN0IHN0YXJ0QW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3Qgc3RhcnREaXN0ID0gTWF0aC5tYXgodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpICogMC41ODtcblxuICAgIC8vIFJlYWxpc3RpYyBtb21lbnR1bSAmIHRldGhlciBzaGlmdCBvbiBkb2NraW5nXG4gICAgY29uc3QgdkRpciA9IE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gMSA6IC0xO1xuICAgIGNvbnN0IHJEaXIgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xO1xuICAgIGNvbnN0IGRlbHRhViA9IE51bWJlcigodkRpciAqICgyLjIgKyBNYXRoLnJhbmRvbSgpICogMi42KSkudG9GaXhlZCgxKSk7XG4gICAgY29uc3QgZGVsdGFSID0gTWF0aC5yb3VuZChyRGlyICogKDQgKyBNYXRoLnJhbmRvbSgpICogNykpO1xuXG4gICAgY29uc3Qgc2h1dHRsZTogU2h1dHRsZVJ1bnRpbWUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0U2h1dHRsZUlkKyssXG4gICAgICB0YXJnZXRQb2RJbmRleDogdGFyZ2V0LmluZGV4LFxuICAgICAgcGhhc2U6ICdhcHByb2FjaGluZycsXG4gICAgICBwcm9ncmVzczogMCxcbiAgICAgIHN0YXJ0QW5nbGUsXG4gICAgICBzdGFydERpc3QsXG4gICAgICB4OiB0aGlzLmN4ICsgTWF0aC5jb3Moc3RhcnRBbmdsZSkgKiBzdGFydERpc3QsXG4gICAgICB5OiB0aGlzLmN5ICsgTWF0aC5zaW4oc3RhcnRBbmdsZSkgKiBzdGFydERpc3QsXG4gICAgICByb3RhdGlvbjogc3RhcnRBbmdsZSArIE1hdGguUEksXG4gICAgICBkZWx0YVYsXG4gICAgICBkZWx0YVIsXG4gICAgICBkd2VsbFRpbWVyOiAwLFxuICAgIH07XG4gICAgdGhpcy5zaHV0dGxlcy5wdXNoKHNodXR0bGUpO1xuXG4gICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzaHV0dGxlLngsIHNodXR0bGUueSwgJ2RvY2tpbmdfc2h1dHRsZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKHRoaXMuc2h1dHRsZVNjYWxlKVxuICAgICAgLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLnNodXR0bGVTcHJpdGVzLnNldChzaHV0dGxlLmlkLCBzcHIpO1xuXG4gICAgdGhpcy5zaG93QWxlcnQoJ0lOQ09NSU5HIFNIVVRUTEUgXHUyMDE0IFBSRVBBUkUgVE8gUkVCQUxBTkNFIHYgJiByJywgJ2luZm8nLCAyLjIpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTaHV0dGxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmluZ1B4ID0gdGhpcy5yYWRpdXNUb1BpeGVscyh0aGlzLnIpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2h1dHRsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNodXR0bGVzW2ldO1xuICAgICAgY29uc3QgcG9kID0gdGhpcy5wb2RzW3MudGFyZ2V0UG9kSW5kZXhdO1xuICAgICAgY29uc3QgdGhldGEgPSB0aGlzLnJpbmdBbmdsZSArIHBvZC5iYXNlQW5nbGU7XG4gICAgICBjb25zdCBkb2NrUmFkaXVzID0gcmluZ1B4ICsgMzA7XG4gICAgICBjb25zdCB0YXJnZXRYID0gcG9kLmRldGFjaGVkID8gcG9kLnggOiB0aGlzLmN4ICsgTWF0aC5jb3ModGhldGEpICogZG9ja1JhZGl1cztcbiAgICAgIGNvbnN0IHRhcmdldFkgPSBwb2QuZGV0YWNoZWQgPyBwb2QueSA6IHRoaXMuY3kgKyBNYXRoLnNpbih0aGV0YSkgKiBkb2NrUmFkaXVzO1xuXG4gICAgICBpZiAocy5waGFzZSA9PT0gJ2FwcHJvYWNoaW5nJykge1xuICAgICAgICBzLnByb2dyZXNzID0gTWF0aC5taW4oMSwgcy5wcm9ncmVzcyArIGR0ICogMC4zNik7XG4gICAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHMucHJvZ3Jlc3MsIDIpO1xuICAgICAgICBjb25zdCBzdGFydFggPSB0aGlzLmN4ICsgTWF0aC5jb3Mocy5zdGFydEFuZ2xlKSAqIHMuc3RhcnREaXN0O1xuICAgICAgICBjb25zdCBzdGFydFkgPSB0aGlzLmN5ICsgTWF0aC5zaW4ocy5zdGFydEFuZ2xlKSAqIHMuc3RhcnREaXN0O1xuICAgICAgICBjb25zdCBwcmV2WCA9IHMueDtcbiAgICAgICAgY29uc3QgcHJldlkgPSBzLnk7XG4gICAgICAgIHMueCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydFgsIHRhcmdldFgsIGVhc2UpO1xuICAgICAgICBzLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRZLCB0YXJnZXRZLCBlYXNlKTtcbiAgICAgICAgcy5yb3RhdGlvbiA9IE1hdGguYXRhbjIocy55IC0gcHJldlksIHMueCAtIHByZXZYKTtcblxuICAgICAgICBpZiAocy5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgcy5waGFzZSA9ICdkb2NrZWQnO1xuICAgICAgICAgIHMuZHdlbGxUaW1lciA9IDEuNjtcbiAgICAgICAgICAvLyBBcHBseSByZWFsaXN0aWMgdmVsb2NpdHkgYW5kIHJhZGl1cyBzaGlmdFxuICAgICAgICAgIHRoaXMudiA9IGNsYW1wKHRoaXMudiArIHMuZGVsdGFWLCBNSU5fViwgTUFYX1YpO1xuICAgICAgICAgIHRoaXMuciA9IGNsYW1wKHRoaXMuciArIHMuZGVsdGFSLCBNSU5fUiwgTUFYX1IpO1xuICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2RvY2tfY2hpbWUnLCAwLjcyKTtcbiAgICAgICAgICBjb25zdCB2U2lnbiA9IHMuZGVsdGFWID49IDAgPyAnKycgOiAnJztcbiAgICAgICAgICBjb25zdCByU2lnbiA9IHMuZGVsdGFSID49IDAgPyAnKycgOiAnJztcbiAgICAgICAgICB0aGlzLnNob3dBbGVydChcbiAgICAgICAgICAgIGBTSFVUVExFIERPQ0tFRDogdiAke3ZTaWdufSR7cy5kZWx0YVYudG9GaXhlZCgxKX0gbS9zLCByICR7clNpZ259JHtzLmRlbHRhUn0gbSBcdTIwMTQgUkVCQUxBTkNFIWAsXG4gICAgICAgICAgICAnd2FybicsXG4gICAgICAgICAgICAzLjIsXG4gICAgICAgICAgKTtcbiAgICAgICAgICB0aGlzLmVtaXRUZWxlbWV0cnkoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzLnBoYXNlID09PSAnZG9ja2VkJykge1xuICAgICAgICBzLnggPSB0YXJnZXRYO1xuICAgICAgICBzLnkgPSB0YXJnZXRZO1xuICAgICAgICBzLnJvdGF0aW9uID0gdGhldGEgKyBNYXRoLlBJOyAvLyBOb3NlIGRvY2tlZCBpbnRvIG91dGVyIHJpbVxuICAgICAgICBzLmR3ZWxsVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChzLmR3ZWxsVGltZXIgPD0gMCkge1xuICAgICAgICAgIHMucGhhc2UgPSAnZGVwYXJ0aW5nJztcbiAgICAgICAgICBzLnByb2dyZXNzID0gMDtcbiAgICAgICAgICBzLnN0YXJ0QW5nbGUgPSB0aGV0YTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcy5wcm9ncmVzcyArPSBkdCAqIDAuNTU7XG4gICAgICAgIGNvbnN0IGRlcGFydERpc3QgPSBkb2NrUmFkaXVzICsgcy5wcm9ncmVzcyAqIDUyMDtcbiAgICAgICAgcy54ID0gdGhpcy5jeCArIE1hdGguY29zKHMuc3RhcnRBbmdsZSkgKiBkZXBhcnREaXN0O1xuICAgICAgICBzLnkgPSB0aGlzLmN5ICsgTWF0aC5zaW4ocy5zdGFydEFuZ2xlKSAqIGRlcGFydERpc3Q7XG4gICAgICAgIHMucm90YXRpb24gPSBzLnN0YXJ0QW5nbGU7XG4gICAgICAgIGlmIChzLnByb2dyZXNzID49IDEuMikge1xuICAgICAgICAgIGNvbnN0IHNwciA9IHRoaXMuc2h1dHRsZVNwcml0ZXMuZ2V0KHMuaWQpO1xuICAgICAgICAgIGlmIChzcHIpIHNwci5kZXN0cm95KCk7XG4gICAgICAgICAgdGhpcy5zaHV0dGxlU3ByaXRlcy5kZWxldGUocy5pZCk7XG4gICAgICAgICAgdGhpcy5zaHV0dGxlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3ByID0gdGhpcy5zaHV0dGxlU3ByaXRlcy5nZXQocy5pZCk7XG4gICAgICBpZiAoc3ByKSB7XG4gICAgICAgIHNwci5zZXRQb3NpdGlvbihzLngsIHMueSkuc2V0Um90YXRpb24ocy5yb3RhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByYWRpdXNUb1BpeGVscyhyTWV0ZXJzOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHQgPSBjbGFtcCgock1ldGVycyAtIE1JTl9SKSAvIChNQVhfUiAtIE1JTl9SKSwgMCwgMSk7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLm1pblJpbmdQeCwgdGhpcy5tYXhSaW5nUHgsIHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBzaGFrZVggPSB0aGlzLnNjcmVlblNoYWtlID4gMCA/IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuc2NyZWVuU2hha2UgOiAwO1xuICAgIGNvbnN0IHNoYWtlWSA9IHRoaXMuc2NyZWVuU2hha2UgPiAwID8gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5zY3JlZW5TaGFrZSA6IDA7XG4gICAgY29uc3Qgb3ggPSB0aGlzLmN4ICsgc2hha2VYO1xuICAgIGNvbnN0IG95ID0gdGhpcy5jeSArIHNoYWtlWTtcblxuICAgIGNvbnN0IHJpbmdQeCA9IHRoaXMucmFkaXVzVG9QaXhlbHModGhpcy5yKTtcbiAgICBjb25zdCBtaXNzaW9uID0gZ2V0TWlzc2lvbkZvckluZGV4KHRoaXMubWlzc2lvbkluZGV4KTtcbiAgICBjb25zdCB0b2wgPSBnZXRUb2xlcmFuY2VGb3JTcGVlZCh0aGlzLnNwZWVkTXVsdGlwbGllcik7XG4gICAgY29uc3QgYWMgPSBjb21wdXRlQ2VudHJpcGV0YWxBY2NlbCh0aGlzLnYsIHRoaXMucik7XG4gICAgY29uc3Qgc3RhdHVzID0gY2xhc3NpZnlHcmF2aXR5KGFjLCBtaXNzaW9uLnRhcmdldEFjLCB0b2wpO1xuXG4gICAgdGhpcy5odWJTcHJpdGUuc2V0UG9zaXRpb24ob3gsIG95KS5zZXRSb3RhdGlvbih0aGlzLnJpbmdBbmdsZSk7XG5cbiAgICB0aGlzLmdmeC5jbGVhcigpO1xuXG4gICAgLy8gMS4gU3VidGxlIGJsdWVwcmludCBvcmJpdGFsIHJlZmVyZW5jZSByaW5nc1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgxLCAweDNiODJmNiwgMC4yMik7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKG94LCBveSwgdGhpcy5taW5SaW5nUHgpO1xuICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShveCwgb3ksICh0aGlzLm1pblJpbmdQeCArIHRoaXMubWF4UmluZ1B4KSAqIDAuNSk7XG4gICAgdGhpcy5nZnguc3Ryb2tlQ2lyY2xlKG94LCBveSwgdGhpcy5tYXhSaW5nUHgpO1xuXG4gICAgLy8gQWN0aXZlIG9yYml0YWwgcmluZyBjaXJjdW1mZXJlbmNlXG4gICAgY29uc3QgcmluZ0NvbG9yID1cbiAgICAgIHN0YXR1cyA9PT0gJ2NyaXRpY2FsX2hpZ2hfZydcbiAgICAgICAgPyAweGY0M2Y1ZVxuICAgICAgICA6IHN0YXR1cyA9PT0gJ2hpZ2hfZydcbiAgICAgICAgICA/IDB4ZmI3MTg1XG4gICAgICAgICAgOiBzdGF0dXMgPT09ICdsb3dfZydcbiAgICAgICAgICAgID8gMHhmYmJmMjRcbiAgICAgICAgICAgIDogMHgzOGJkZjg7XG4gICAgdGhpcy5nZngubGluZVN0eWxlKDIuNSwgcmluZ0NvbG9yLCAwLjU1KTtcbiAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUob3gsIG95LCByaW5nUHgpO1xuXG4gICAgLy8gMi4gU2h1dHRsZSBhcHByb2FjaCBsaW5lc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNodXR0bGVzKSB7XG4gICAgICBpZiAocy5waGFzZSA9PT0gJ2FwcHJvYWNoaW5nJykge1xuICAgICAgICBjb25zdCBwb2QgPSB0aGlzLnBvZHNbcy50YXJnZXRQb2RJbmRleF07XG4gICAgICAgIGNvbnN0IHRoZXRhID0gdGhpcy5yaW5nQW5nbGUgKyBwb2QuYmFzZUFuZ2xlO1xuICAgICAgICBjb25zdCB0eCA9IG94ICsgTWF0aC5jb3ModGhldGEpICogKHJpbmdQeCArIDMwKTtcbiAgICAgICAgY29uc3QgdHkgPSBveSArIE1hdGguc2luKHRoZXRhKSAqIChyaW5nUHggKyAzMCk7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUocy54LCBzLnksIHR4LCB0eSwgMHgzOGJkZjgsIDAuNjUsIDEwLCA3KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBUZXRoZXIgc3Bva2VzLCBwb2RzLCBhbmQgZ2xvd2luZyBwaHlzaWNzIHZlY3RvcnNcbiAgICBjb25zdCB0ZXRoZXJDb2xvciA9XG4gICAgICBzdGF0dXMgPT09ICdjcml0aWNhbF9oaWdoX2cnXG4gICAgICAgID8gMHhmNDNmNWVcbiAgICAgICAgOiBzdGF0dXMgPT09ICdoaWdoX2cnXG4gICAgICAgICAgPyAweGY1OWUwYlxuICAgICAgICAgIDogMHhlMGYyZmU7XG5cbiAgICBsZXQgYW55RGV0YWNoZWRQb2Q6IFBvZFJ1bnRpbWUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgZmlyc3RBdHRhY2hlZFBvZFBvczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdGhldGE6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFBPRF9DT1VOVDsgaSsrKSB7XG4gICAgICBjb25zdCBwb2QgPSB0aGlzLnBvZHNbaV07XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLnBvZFNwcml0ZXNbaV07XG4gICAgICBjb25zdCB0aGV0YSA9IHRoaXMucmluZ0FuZ2xlICsgcG9kLmJhc2VBbmdsZTtcblxuICAgICAgaWYgKCFwb2QuZGV0YWNoZWQpIHtcbiAgICAgICAgY29uc3QgcHggPSBveCArIE1hdGguY29zKHRoZXRhKSAqIHJpbmdQeDtcbiAgICAgICAgY29uc3QgcHkgPSBveSArIE1hdGguc2luKHRoZXRhKSAqIHJpbmdQeDtcbiAgICAgICAgcG9kLnggPSBweDtcbiAgICAgICAgcG9kLnkgPSBweTtcbiAgICAgICAgcG9kLnJvdGF0aW9uID0gdGhldGE7XG5cbiAgICAgICAgLy8gRHJhdyBzdHJ1Y3R1cmFsIHRldGhlciBzcG9rZSB3aXRoIHN1YnRsZSBnbG93XG4gICAgICAgIGNvbnN0IGh1YkVkZ2UgPSAxNzAgKiB0aGlzLmh1YlNjYWxlO1xuICAgICAgICBjb25zdCBzeCA9IG94ICsgTWF0aC5jb3ModGhldGEpICogaHViRWRnZTtcbiAgICAgICAgY29uc3Qgc3kgPSBveSArIE1hdGguc2luKHRoZXRhKSAqIGh1YkVkZ2U7XG5cbiAgICAgICAgdGhpcy5nZngubGluZVN0eWxlKDcsIHRldGhlckNvbG9yLCAwLjIyKTtcbiAgICAgICAgdGhpcy5nZngubGluZUJldHdlZW4oc3gsIHN5LCBweCwgcHkpO1xuICAgICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMi41LCB0ZXRoZXJDb2xvciwgMC45NSk7XG4gICAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHN4LCBzeSwgcHgsIHB5KTtcblxuICAgICAgICBzcHIuc2V0UG9zaXRpb24ocHgsIHB5KS5zZXRSb3RhdGlvbih0aGV0YSk7XG5cbiAgICAgICAgLy8gSGlnaC1HIHBpbm5pbmcgcmVkIHRpbnRcbiAgICAgICAgaWYgKHN0YXR1cyA9PT0gJ2NyaXRpY2FsX2hpZ2hfZycgfHwgc3RhdHVzID09PSAnaGlnaF9nJykge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMTIpO1xuICAgICAgICAgIHNwci5zZXRUaW50KHB1bHNlID4gMC40ID8gMHhmZGE0YWYgOiAweGY0M2Y1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc3ByLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRHJhdyBnbG93aW5nIENlbnRyaXBldGFsIEFjY2VsZXJhdGlvbiB2ZWN0b3IgKGFjKSBwb2ludGluZyBJTldBUkQgdG93YXJkIGh1YlxuICAgICAgICBjb25zdCBhY0xlbiA9IGNsYW1wKDI0ICsgYWMgKiA0LjQsIDI0LCBNYXRoLm1heCg0MCwgcmluZ1B4IC0gaHViRWRnZSAtIDgpKTtcbiAgICAgICAgY29uc3QgaW5YID0gLU1hdGguY29zKHRoZXRhKTtcbiAgICAgICAgY29uc3QgaW5ZID0gLU1hdGguc2luKHRoZXRhKTtcbiAgICAgICAgY29uc3QgYWNTdGFydFggPSBweCArIGluWCAqIDIwO1xuICAgICAgICBjb25zdCBhY1N0YXJ0WSA9IHB5ICsgaW5ZICogMjA7XG4gICAgICAgIGNvbnN0IGFjRW5kWCA9IGFjU3RhcnRYICsgaW5YICogYWNMZW47XG4gICAgICAgIGNvbnN0IGFjRW5kWSA9IGFjU3RhcnRZICsgaW5ZICogYWNMZW47XG4gICAgICAgIHRoaXMuZHJhd0dsb3dBcnJvdyhhY1N0YXJ0WCwgYWNTdGFydFksIGFjRW5kWCwgYWNFbmRZLCAweDM4YmRmOCwgMHhlMGYyZmUpO1xuXG4gICAgICAgIC8vIERyYXcgZ2xvd2luZyBUYW5nZW50aWFsIFZlbG9jaXR5IHZlY3RvciAodikgcG9pbnRpbmcgQUxPTkcgVEFOR0VOVFxuICAgICAgICBjb25zdCB2TGVuID0gY2xhbXAoMjQgKyB0aGlzLnYgKiAyLjEsIDI0LCAxMTUpO1xuICAgICAgICBjb25zdCB0YW5YID0gLU1hdGguc2luKHRoZXRhKTtcbiAgICAgICAgY29uc3QgdGFuWSA9IE1hdGguY29zKHRoZXRhKTtcbiAgICAgICAgY29uc3QgdlN0YXJ0WCA9IHB4ICsgdGFuWCAqIDE4O1xuICAgICAgICBjb25zdCB2U3RhcnRZID0gcHkgKyB0YW5ZICogMTg7XG4gICAgICAgIGNvbnN0IHZFbmRYID0gdlN0YXJ0WCArIHRhblggKiB2TGVuO1xuICAgICAgICBjb25zdCB2RW5kWSA9IHZTdGFydFkgKyB0YW5ZICogdkxlbjtcbiAgICAgICAgdGhpcy5kcmF3R2xvd0Fycm93KHZTdGFydFgsIHZTdGFydFksIHZFbmRYLCB2RW5kWSwgMHhmYmJmMjQsIDB4ZmVmM2M3KTtcblxuICAgICAgICBpZiAoIWZpcnN0QXR0YWNoZWRQb2RQb3MpIHtcbiAgICAgICAgICBmaXJzdEF0dGFjaGVkUG9kUG9zID0geyB4OiBweCwgeTogcHksIHRoZXRhIH07XG4gICAgICAgICAgdGhpcy5hY0xhYmVsXG4gICAgICAgICAgICAuc2V0UG9zaXRpb24oKGFjU3RhcnRYICsgYWNFbmRYKSAqIDAuNSArIHRhblggKiAxNCwgKGFjU3RhcnRZICsgYWNFbmRZKSAqIDAuNSArIHRhblkgKiAxNClcbiAgICAgICAgICAgIC5zZXRUZXh0KGBhYyAke2FjLnRvRml4ZWQoMSl9YClcbiAgICAgICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgIHRoaXMudkxhYmVsXG4gICAgICAgICAgICAuc2V0UG9zaXRpb24odkVuZFggKyB0YW5YICogMTQsIHZFbmRZICsgdGFuWSAqIDE0KVxuICAgICAgICAgICAgLnNldFRleHQoYHYgJHt0aGlzLnYudG9GaXhlZCgxKX1gKVxuICAgICAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERldGFjaGVkIHBvZDogc3RyYWlnaHQtbGluZSBpbmVydGlhbCB0YW5nZW50IHRyYWplY3RvcnlcbiAgICAgICAgYW55RGV0YWNoZWRQb2QgPSBwb2Q7XG4gICAgICAgIHNwci5zZXRQb3NpdGlvbihwb2QueCwgcG9kLnkpLnNldFJvdGF0aW9uKHBvZC5yb3RhdGlvbikuc2V0VGludCgweGZkZTA0Nyk7XG5cbiAgICAgICAgaWYgKHBvZC50cmFpbC5sZW5ndGggPj0gMikge1xuICAgICAgICAgIGZvciAobGV0IGsgPSAxOyBrIDwgcG9kLnRyYWlsLmxlbmd0aDsgaysrKSB7XG4gICAgICAgICAgICBjb25zdCBwMCA9IHBvZC50cmFpbFtrIC0gMV07XG4gICAgICAgICAgICBjb25zdCBwMSA9IHBvZC50cmFpbFtrXTtcbiAgICAgICAgICAgIGNvbnN0IGFscGhhID0gKGsgLyBwb2QudHJhaWwubGVuZ3RoKSAqIDAuODU7XG4gICAgICAgICAgICB0aGlzLmdmeC5saW5lU3R5bGUoMywgMHhmZWYwOGEsIGFscGhhKTtcbiAgICAgICAgICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHAwLngsIHAwLnksIHAxLngsIHAxLnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghZmlyc3RBdHRhY2hlZFBvZFBvcykge1xuICAgICAgdGhpcy5hY0xhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy52TGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgaWYgKGFueURldGFjaGVkUG9kKSB7XG4gICAgICBjb25zdCBjbGFtcGVkWCA9IGNsYW1wKGFueURldGFjaGVkUG9kLngsIDExMCwgdGhpcy5zY2FsZS53aWR0aCAtIDExMCk7XG4gICAgICBjb25zdCBjbGFtcGVkWSA9IGNsYW1wKGFueURldGFjaGVkUG9kLnkgLSAzNCwgMTE1LCB0aGlzLnNjYWxlLmhlaWdodCAtIDExNSk7XG4gICAgICB0aGlzLnRhbmdlbnRMYWJlbC5zZXRQb3NpdGlvbihjbGFtcGVkWCwgY2xhbXBlZFkpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGFuZ2VudExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIGlmIChzdGF0dXMgPT09ICdjcml0aWNhbF9oaWdoX2cnIHx8IChzdGF0dXMgPT09ICdoaWdoX2cnICYmIGFjID4gbWlzc2lvbi50YXJnZXRBYyArIDMuMCkpIHtcbiAgICAgIHRoaXMucGlubmVkTGFiZWwuc2V0UG9zaXRpb24ob3gsIG95IC0gcmluZ1B4IC0gMjgpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGlubmVkTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gSW50ZXJhY3RpdmUgYnVsa2hlYWQgcGFuZWxzIG1vdW50ZWQgYXJvdW5kIHRoZSBodWJcbiAgICBjb25zdCBiaERpc3QgPSAxMTIgKiB0aGlzLmh1YlNjYWxlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgUE9EX0NPVU5UOyBpKyspIHtcbiAgICAgIGNvbnN0IGJoID0gdGhpcy5idWxraGVhZHNbaV07XG4gICAgICBjb25zdCBzcHIgPSB0aGlzLmJ1bGtoZWFkU3ByaXRlc1tpXTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYnVsa2hlYWRMYWJlbHNbaV07XG4gICAgICBjb25zdCBhbmcgPSB0aGlzLnJpbmdBbmdsZSArIGJoLmJhc2VBbmdsZTtcbiAgICAgIGNvbnN0IGJ4ID0gb3ggKyBNYXRoLmNvcyhhbmcpICogYmhEaXN0O1xuICAgICAgY29uc3QgYnkgPSBveSArIE1hdGguc2luKGFuZykgKiBiaERpc3Q7XG5cbiAgICAgIHNwci5zZXRQb3NpdGlvbihieCwgYnkpLnNldFJvdGF0aW9uKGFuZykuc2V0RnJhbWUoYmguYnJlYWNoZWQgPyAxIDogMCk7XG5cbiAgICAgIGlmIChiaC5icmVhY2hlZCkge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDExKTtcbiAgICAgICAgY29uc3QgYmVhY29uUiA9IDIwICsgcHVsc2UgKiAxMDtcbiAgICAgICAgdGhpcy5nZngubGluZVN0eWxlKDMsIDB4ZjQzZjVlLCAwLjkpO1xuICAgICAgICB0aGlzLmdmeC5zdHJva2VDaXJjbGUoYngsIGJ5LCBiZWFjb25SKTtcbiAgICAgICAgbGJsLnNldFBvc2l0aW9uKGJ4LCBieSAtIDI2KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGJsLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dsb3dBcnJvdyhcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICAgIGdsb3dDb2xvcjogbnVtYmVyLFxuICAgIGNvcmVDb2xvcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoeTIgLSB5MSwgeDIgLSB4MSk7XG4gICAgY29uc3QgaGVhZExlbiA9IDEwO1xuICAgIGNvbnN0IGgxeCA9IHgyIC0gaGVhZExlbiAqIE1hdGguY29zKGFuZ2xlIC0gTWF0aC5QSSAvIDYpO1xuICAgIGNvbnN0IGgxeSA9IHkyIC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlIC0gTWF0aC5QSSAvIDYpO1xuICAgIGNvbnN0IGgyeCA9IHgyIC0gaGVhZExlbiAqIE1hdGguY29zKGFuZ2xlICsgTWF0aC5QSSAvIDYpO1xuICAgIGNvbnN0IGgyeSA9IHkyIC0gaGVhZExlbiAqIE1hdGguc2luKGFuZ2xlICsgTWF0aC5QSSAvIDYpO1xuXG4gICAgLy8gT3V0ZXIgZ2xvd1xuICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSg3LCBnbG93Q29sb3IsIDAuMjgpO1xuICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcblxuICAgIC8vIENvcmUgc2hhZnRcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMi41LCBjb3JlQ29sb3IsIDAuOTYpO1xuICAgIHRoaXMuZ2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcblxuICAgIC8vIEFycm93aGVhZFxuICAgIHRoaXMuZ2Z4LmZpbGxTdHlsZShjb3JlQ29sb3IsIDAuOTgpO1xuICAgIHRoaXMuZ2Z4LmZpbGxUcmlhbmdsZSh4MiwgeTIsIGgxeCwgaDF5LCBoMngsIGgyeSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRMaW5lKFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyLFxuICAgIGRhc2hMZW46IG51bWJlcixcbiAgICBnYXBMZW46IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeDIgLSB4MSwgeTIgLSB5MSk7XG4gICAgaWYgKGRpc3QgPCAxKSByZXR1cm47XG4gICAgY29uc3QgZHggPSAoeDIgLSB4MSkgLyBkaXN0O1xuICAgIGNvbnN0IGR5ID0gKHkyIC0geTEpIC8gZGlzdDtcbiAgICB0aGlzLmdmeC5saW5lU3R5bGUoMiwgY29sb3IsIGFscGhhKTtcbiAgICBsZXQgcG9zID0gMDtcbiAgICB3aGlsZSAocG9zIDwgZGlzdCkge1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4oZGlzdCwgcG9zICsgZGFzaExlbik7XG4gICAgICB0aGlzLmdmeC5saW5lQmV0d2Vlbih4MSArIGR4ICogcG9zLCB5MSArIGR5ICogcG9zLCB4MSArIGR4ICogZW5kLCB5MSArIGR5ICogZW5kKTtcbiAgICAgIHBvcyArPSBkYXNoTGVuICsgZ2FwTGVuO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0FsZXJ0KHRleHQ6IHN0cmluZywgbGV2ZWw6ICdpbmZvJyB8ICd3YXJuJyB8ICdkYW5nZXInLCBkdXJhdGlvbiA9IDIuNSk6IHZvaWQge1xuICAgIHRoaXMuYWxlcnRUZXh0ID0gdGV4dDtcbiAgICB0aGlzLmFsZXJ0TGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmFsZXJ0SG9sZFRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJlc3RTY29yZSgpOiB2b2lkIHtcbiAgICBjb25zdCBmbG9vcmVkID0gTWF0aC5mbG9vcih0aGlzLnNjb3JlKTtcbiAgICBpZiAoZmxvb3JlZCA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLmJlc3RTY29yZSA9IGZsb29yZWQ7XG4gICAgICB2b2lkIHNhdmVCZXN0U2NvcmUodGhpcy5iZXN0U2NvcmUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRUZWxlbWV0cnkoKTogVGVsZW1ldHJ5U25hcHNob3Qge1xuICAgIGNvbnN0IG1pc3Npb24gPSBnZXRNaXNzaW9uRm9ySW5kZXgodGhpcy5taXNzaW9uSW5kZXgpO1xuICAgIGNvbnN0IHRvbGVyYW5jZSA9IGdldFRvbGVyYW5jZUZvclNwZWVkKHRoaXMuc3BlZWRNdWx0aXBsaWVyKTtcbiAgICBjb25zdCBhYyA9IGNvbXB1dGVDZW50cmlwZXRhbEFjY2VsKHRoaXMudiwgdGhpcy5yKTtcbiAgICBjb25zdCB0ZW5zaW9uS04gPSBjb21wdXRlVGV0aGVyVGVuc2lvbktOKGFjKTtcbiAgICBjb25zdCBvbWVnYSA9IGNvbXB1dGVBbmd1bGFyVmVsb2NpdHkodGhpcy52LCB0aGlzLnIpO1xuICAgIGNvbnN0IGdyYXZpdHlTdGF0dXMgPSBjbGFzc2lmeUdyYXZpdHkoYWMsIG1pc3Npb24udGFyZ2V0QWMsIHRvbGVyYW5jZSk7XG4gICAgY29uc3QgZGV0YWNoZWRDb3VudCA9IHRoaXMucG9kcy5maWx0ZXIoKHApID0+IHAuZGV0YWNoZWQpLmxlbmd0aDtcbiAgICBjb25zdCBicmVhY2hlZENvdW50ID0gdGhpcy5idWxraGVhZHMuZmlsdGVyKChiKSA9PiBiLmJyZWFjaGVkKS5sZW5ndGg7XG4gICAgY29uc3QgYWxhcm1BY3RpdmUgPVxuICAgICAgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiZcbiAgICAgIChncmF2aXR5U3RhdHVzID09PSAnY3JpdGljYWxfaGlnaF9nJyB8fFxuICAgICAgICAoZ3Jhdml0eVN0YXR1cyAhPT0gJ25vbWluYWwnICYmIHRoaXMub3V0T2ZCb3VuZHNUaW1lciA+IDAuNykgfHxcbiAgICAgICAgZGV0YWNoZWRDb3VudCA+IDAgfHxcbiAgICAgICAgYnJlYWNoZWRDb3VudCA+IDApO1xuXG4gICAgbGV0IGFsZXJ0VGV4dCA9IHRoaXMuYWxlcnRUZXh0O1xuICAgIGxldCBhbGVydExldmVsID0gdGhpcy5hbGVydExldmVsO1xuICAgIGlmICghYWxlcnRUZXh0ICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAoYnJlYWNoZWRDb3VudCA+IDApIHtcbiAgICAgICAgYWxlcnRUZXh0ID0gJ0hVTEwgQlJFQUNIIEFDVElWRSBcdTIwMTQgQ0xJQ0sgRkxBU0hJTkcgUkVEIEhBVENIIE9OIEhVQiEnO1xuICAgICAgICBhbGVydExldmVsID0gJ2Rhbmdlcic7XG4gICAgICB9IGVsc2UgaWYgKGRldGFjaGVkQ291bnQgPiAwKSB7XG4gICAgICAgIGFsZXJ0VGV4dCA9ICdURVRIRVIgU05BUFBFRCBcdTIwMTQgQ0xJQ0sgUkVDT05ORUNUIFBPRFMhJztcbiAgICAgICAgYWxlcnRMZXZlbCA9ICdkYW5nZXInO1xuICAgICAgfSBlbHNlIGlmIChncmF2aXR5U3RhdHVzID09PSAnY3JpdGljYWxfaGlnaF9nJykge1xuICAgICAgICBhbGVydFRleHQgPSAnQ1JJVElDQUwgSElHSC1HIE9WRVJMT0FEIFx1MjAxNCBSRURVQ0UgdiBPUiBJTkNSRUFTRSByISc7XG4gICAgICAgIGFsZXJ0TGV2ZWwgPSAnZGFuZ2VyJztcbiAgICAgIH0gZWxzZSBpZiAoZ3Jhdml0eVN0YXR1cyA9PT0gJ2hpZ2hfZycpIHtcbiAgICAgICAgYWxlcnRUZXh0ID0gJ0hJR0gtRyBXQVJOSU5HOiBDUkVXIFBJTk5FRCBcdTIwMTQgTE9XRVIgdiBPUiBFWFRFTkQgcic7XG4gICAgICAgIGFsZXJ0TGV2ZWwgPSAnd2Fybic7XG4gICAgICB9IGVsc2UgaWYgKGdyYXZpdHlTdGF0dXMgPT09ICdsb3dfZycpIHtcbiAgICAgICAgYWxlcnRUZXh0ID0gJ0xPVy1HIFdBUk5JTkc6IFdFSUdIVExFU1MgRFJJRlQgXHUyMDE0IFJBSVNFIHYgT1IgU0hPUlRFTiByJztcbiAgICAgICAgYWxlcnRMZXZlbCA9ICd3YXJuJztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmxhc3RTbmFwc2hvdCA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5Nb2RlLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIG1pc3Npb25Db2RlOiBtaXNzaW9uLmNvZGUsXG4gICAgICBtaXNzaW9uTmFtZTogbWlzc2lvbi5uYW1lLFxuICAgICAgdGFyZ2V0QWM6IG1pc3Npb24udGFyZ2V0QWMsXG4gICAgICB0b2xlcmFuY2UsXG4gICAgICB2OiB0aGlzLnYsXG4gICAgICByOiB0aGlzLnIsXG4gICAgICBhYyxcbiAgICAgIHRlbnNpb25LTixcbiAgICAgIG9tZWdhLFxuICAgICAgZ3Jhdml0eVN0YXR1cyxcbiAgICAgIHNwZWVkTXVsdGlwbGllcjogdGhpcy5zcGVlZE11bHRpcGxpZXIsXG4gICAgICBwcm9ncmVzczogdGhpcy5zdGFiaWxpemVQcm9ncmVzcyxcbiAgICAgIHNjb3JlOiBNYXRoLmZsb29yKHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIG1pc3Npb25zQ2xlYXJlZDogdGhpcy5taXNzaW9uc0NsZWFyZWQsXG4gICAgICBkZXRhY2hlZENvdW50LFxuICAgICAgYnJlYWNoZWRDb3VudCxcbiAgICAgIGFsYXJtQWN0aXZlLFxuICAgICAgYWxlcnRUZXh0LFxuICAgICAgYWxlcnRMZXZlbCxcbiAgICAgIGdhbWVvdmVyUmVhc29uOiB0aGlzLmdhbWVvdmVyUmVhc29uLFxuICAgIH07XG4gICAgcmV0dXJuIHRoaXMubGFzdFNuYXBzaG90O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0VGVsZW1ldHJ5KCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFRlbGVtZXRyeSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3RlbGVtZXRyeScsIHNuYXApO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2s8VD4oa2V5OiBzdHJpbmcsIGZhbGxiYWNrOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyAhPT0gbnVsbCkgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lOiBpZ25vcmUgU2VjdXJpdHlFcnJvclxuICB9XG4gIHJldHVybiBtZW1vcnlGYWxsYmFjay5oYXMoa2V5KSA/IChtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSBhcyBUKSA6IGZhbGxiYWNrO1xufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2s8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogdm9pZCB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCBKU09OLnN0cmluZ2lmeSh2YWx1ZSkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lOiBpZ25vcmUgU2VjdXJpdHlFcnJvclxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkQmVzdFNjb3JlKCk6IFByb21pc2U8bnVtYmVyPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8bnVtYmVyPignaGlnaF9zY29yZScsIDApLFxuICAgICAgICBuZXcgUHJvbWlzZTxudW1iZXI+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUoMCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHZhbCkgPyB2YWwgOiAwO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIDA7XG4gICAgfVxuICB9XG4gIGNvbnN0IGxvY2FsID0gcmVhZExvY2FsRmFsbGJhY2s8bnVtYmVyPignb3JiaXRhbF9yaW5nX2hpZ2hfc2NvcmUnLCAwKTtcbiAgcmV0dXJuIHR5cGVvZiBsb2NhbCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKGxvY2FsKSA/IGxvY2FsIDogMDtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVCZXN0U2NvcmUoc2NvcmU6IG51bWJlcik6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc2NvcmUpKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldCgnaGlnaF9zY29yZScsIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxGYWxsYmFjaygnb3JiaXRhbF9yaW5nX2hpZ2hfc2NvcmUnLCBjbGVhbik7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FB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QUNaLEdBQUcsT0FBTyxLQUFLLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxVQUMzQixHQUFHLE9BQU8sS0FBSyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQUEsVUFDM0IsSUFBSSxPQUFPLEtBQUssR0FBRyxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQzdCLFVBQVUsS0FBSztBQUFBLFVBQ2YsY0FBYyxLQUFLO0FBQUEsVUFDbkIsaUJBQWlCLEtBQUs7QUFBQSxVQUN0QixpQkFBaUIsS0FBSztBQUFBLFVBQ3RCLGVBQWUsS0FBSztBQUFBLFVBQ3BCLGVBQWUsS0FBSztBQUFBLFVBQ3BCLFFBQVE7QUFBQSxZQUNOLEdBQUcsT0FBTyxLQUFLLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFBQSxZQUMzQixHQUFHLE9BQU8sS0FBSyxFQUFFLFFBQVEsQ0FBQyxDQUFDO0FBQUEsWUFDM0IsSUFBSSxPQUFPLEtBQUssR0FBRyxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQy9CO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsVUFBVTtBQUNSLGNBQU0sWUFBWTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxVQUFVLEdBQVcsR0FBVztBQUM5QixjQUFNLFVBQVUsR0FBRyxDQUFDO0FBQUEsTUFDdEI7QUFBQSxNQUNBLG1CQUFtQixNQUF1QjtBQUN4QyxjQUFNLG1CQUFtQixJQUFJO0FBQUEsTUFDL0I7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsZ0JBQWdCO0FBQ2QsY0FBTSxjQUFjO0FBQUEsTUFDdEI7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixjQUFNLGlCQUFpQjtBQUFBLE1BQ3pCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgInNwciIsICJQaGFzZXIiXQp9Cg==
